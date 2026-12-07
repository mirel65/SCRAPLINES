import asyncio, sys, json
from playwright.async_api import async_playwright
# V31: send a detachment to a defence. A mid save with four defences and an escort on the board:
#   s7 (Oskai, tier 1): Old Mule + Alpha          -> expect no losses
#   bb (Oskai, tier 2): Delta + Echo              -> expect 1-2 men lost
#   oc (Jackals, tier 3): Foxtrot alone           -> the site wrecked or lost
#   base (Oskai): the Jackrabbit, with the garrison on the walls
# then play the escort the same day with what is left (the Hussard), finish it, fly home, and check the day moved on
# and everyone is back. Prints the estimates, the after-action cards and the ledgers.   python3 defend31_check.py $PWD/page31.html
SETUP = """() => { const S = window.__S(), s = S.SAVE; s.unlimited = false; s.credits = 500000; s.stage = 2; s.day = 8;
  Object.assign(s.base, { cmd: 3, motor: 2, walls: 1, pad: 2, barracks: 3, hangar: 2, mine: 2, med: 1, comms: 1, defense: 2, airship: 0, garage: 1 });
  s.squads = [{ key: 'ALPHA', type: 'rifle' }, { key: 'DELTA', type: 'marks' }, { key: 'ECHO', type: 'rifle' }, { key: 'FOXTROT', type: 'breach' }];
  s.garrison = [{ key: 'BRAVO', type: 'rifle' }, { key: 'CHARLIE', type: 'breach' }];
  S.fleetInit(); s.walkers.jackrabbit = { owned: true, ready: 0 }; s.walkers.hussard = { owned: true, ready: 0 };
  for (const id of ['s7', 'bb', 'oc']) s.sites[id] = { status: 'owned', drill: 2, turrets: 1, sandbags: 1, floods: 0, fence: 0 };
  s.contracts = [{ id: 901, kind: 'defend', site: 's7', deadline: 9 }, { id: 902, kind: 'defend', site: 'bb', deadline: 9 }, { id: 903, kind: 'defend', site: 'oc', foe: 'jackals', deadline: 9 },
    { id: 904, kind: 'base', deadline: 9 }, { id: 905, kind: 'escort', site: 's7', pay: 80000 }];
  S.openHQ(); }"""
async def brief(pg, cid, sel, shot=None):
    await pg.click('[data-tab=contracts]'); await pg.wait_for_timeout(150)
    await pg.click(f'[data-c="{cid}"]'); await pg.wait_for_selector('#team'); await pg.wait_for_timeout(150)
    await pg.evaluate("s => window.__S().ev(s)", sel + '; renderTeam()'); await pg.wait_for_timeout(120)
    est = await pg.locator('#disp-b small').inner_text()
    if shot:
        await pg.screenshot(path=f'shots/v31_defend_{shot}.png', full_page=True)
        await pg.locator('#disp-b').scroll_into_view_if_needed(); await pg.wait_for_timeout(150); await pg.screenshot(path=f'shots/v31_defend_{shot}_buttons.png')
    return est
async def go(pg, tag):
    await pg.click('#disp-b'); await pg.wait_for_selector('.sheet h1'); await pg.wait_for_timeout(150)
    txt = (await pg.locator('#overlay').inner_text()).replace('\n', ' | ')
    print(f'AFTER {tag} |', txt[:900])
    await pg.screenshot(path=f'shots/v31_defend_after_{tag}.png', full_page=True)
    await pg.click('[data-act=hq]'); await pg.wait_for_timeout(200)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        await pg.add_init_script("(() => { let s = 2929; Math.random = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; })();")
        await pg.goto('file://' + sys.argv[1]); await pg.wait_for_selector('[data-act=intro]'); await pg.click('[data-act=intro]'); await pg.wait_for_timeout(400)
        await pg.click('[data-skip]'); await pg.wait_for_selector('[data-act=hq]'); await pg.click('[data-act=hq]'); await pg.wait_for_timeout(500)
        await pg.evaluate(SETUP); await pg.wait_for_timeout(400)
        cr0 = await pg.evaluate("() => window.__S().SAVE.credits")
        # 1. Site 7: walker + a squad
        print('EST s7 mule+alpha:', await brief(pg, 901, "teamSel = ['ALPHA']; walkerSel = 'mule'; vehSel = null", 'brief'))
        print('EST s7 nothing   :', await pg.evaluate("() => window.__S().ev(\"dispatchText(briefC, { walker: null, squads: [], ponies: [], veh: null })\")"))
        await go(pg, 's7')
        # 2. Blackwater: two squads, no walker (the picker should grey out Old Mule and Alpha)
        est = await brief(pg, 902, "teamSel = ['DELTA', 'ECHO']; walkerSel = null; vehSel = null", 'picker')
        print('EST bb delta+echo:', est)
        print('PICKER |', (await pg.locator('#team').inner_text()).replace('\n', ' / ')[:500])
        print('MULE usable:', await pg.evaluate("() => window.__S().ev('walkerUsable(\"mule\")')"), '| ALPHA selectable:', await pg.evaluate("() => !window.__S().ev('isSick(\"ALPHA\")')"))
        await go(pg, 'bb')
        # 3. Kethra (Jackals, tier 3): one squad alone
        print('EST oc foxtrot   :', await brief(pg, 903, "teamSel = ['FOXTROT']; walkerSel = null; vehSel = null"))
        await go(pg, 'oc')
        # 4. the base: the Jackrabbit, with the garrison
        print('EST base jr      :', await brief(pg, 904, "teamSel = []; walkerSel = 'jackrabbit'; vehSel = null"))
        await go(pg, 'base')
        await pg.screenshot(path='shots/v31_defend_board.png', full_page=True)
        st = await pg.evaluate("() => { const s = window.__S().SAVE; return { day: s.day, credits: s.credits, board: s.contracts.map(c => c.kind + ':' + (c.site || '')), out: s.squads.map(q => q.key + '@' + q.outDay), walkers: Object.fromEntries(Object.entries(s.walkers).map(([k, w]) => [k, [w.outDay, w.ready]])), sites: Object.fromEntries(['s7','bb','oc'].map(i => [i, s.sites[i].status])), fallen: (s.stats.fallen || []).slice(-6), disp: s.stats.disp }; }")
        print('AFTER 4 DETACHMENTS', json.dumps(st)); print('CREDITS', cr0, '->', st['credits'])
        # 5. the escort, played the same day with what is left
        await pg.click('[data-tab=contracts]'); await pg.click('[data-c="905"]'); await pg.wait_for_selector('#team'); await pg.wait_for_timeout(150)
        print('ESCORT PICKER |', (await pg.locator('#team').inner_text()).replace('\n', ' / ')[:400], '| default walker', await pg.evaluate("() => window.__S().ev('walkerSel')"), '| team', await pg.evaluate("() => window.__S().ev('JSON.stringify(teamSel)')"))
        await pg.click('[data-act=deploy]'); await pg.wait_for_selector('#hud-top:not([hidden])', timeout=30000); await pg.wait_for_timeout(1500)
        await pg.evaluate("() => window.__S().endGame(true)"); await pg.wait_for_selector('[data-act=home]', timeout=20000); await pg.wait_for_timeout(300)
        await pg.click('[data-act=home]'); await pg.wait_for_selector('[data-act=hq]'); await pg.wait_for_timeout(200)
        await pg.click('[data-act=hq]'); await pg.wait_for_timeout(300)
        st2 = await pg.evaluate("() => { const s = window.__S().SAVE, S = window.__S(); return { day: s.day, mule: S.ev('walkerUsable(\"mule\")'), jr: S.ev('walkerUsable(\"jackrabbit\")'), alphaFree: !S.ev('isSick(\"ALPHA\")'), board: s.contracts.map(c => c.kind + ':' + (c.site || '')) }; }")
        print('NEXT DAY', json.dumps(st2))
        await b.close(); print('ERRORS', errs or 'none')
asyncio.run(main())
