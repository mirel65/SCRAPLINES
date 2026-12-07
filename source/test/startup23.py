import asyncio, sys, json
from playwright.async_api import async_playwright
# V23 walker start-ups: deploy each walker with window.__STARTUP = true, check the mission stays frozen while the panel
# is up, drive the sequence by clicking (the Mule's crank is a held press), provoke a Mule stall and a Jackrabbit fault,
# and screenshot each panel. Usage: python3 startup23.py page23.html [mission kind, default hunt]
KIND = sys.argv[2] if len(sys.argv) > 2 else 'hunt'
SETUP = """() => { const S = window.__S(), s = S.SAVE; s.credits = 5e6; s.stage = 2; s.day = 9; s.unlimited = true;
  s.squads = [{key:'ALPHA',type:'rifle'},{key:'DELTA',type:'marks'}]; s.garrison = [{key:'BRAVO',type:'rifle'}]; S.fleetInit();
  for (const k of ['mule','jackrabbit','hussard']) if (s.walkers[k]) s.walkers[k].owned = true; S.openHQ(); }"""
START = """([kind, wk]) => { window.__STARTUP = true; const S = window.__S(); const c = { id: 900 + Math.floor(Math.random() * 99), kind }; S.SAVE.contracts.push(c); S.startMission(c, [{key:'ALPHA',type:'rifle'},{key:'DELTA',type:'marks'}], wk); }"""
ST = "() => { const G = window.__S().G; return { state: G.state, t: G.t, su: !!document.getElementById('su'), msg: (document.getElementById('su-msg') || {}).textContent || '', hint: [...document.querySelectorAll('#su .hint')].map(b => b.dataset.su), on: [...document.querySelectorAll('#su [data-su].on')].map(b => b.dataset.su), lamps: Object.fromEntries([...document.querySelectorAll('#su .su-lamp')].map(l => [l.dataset.l, l.dataset.s || ''])) }; }"
async def st(pg): return await pg.evaluate(ST)
async def click(pg, k): await pg.click(f'#su [data-su="{k}"]'); await pg.wait_for_timeout(140)
async def hold(pg, k, secs):
    b = await pg.locator(f'#su [data-su="{k}"]').bounding_box(); await pg.mouse.move(b['x'] + b['width'] / 2, b['y'] + b['height'] / 2)
    await pg.mouse.down(); await pg.wait_for_timeout(int(secs * 1000)); await pg.mouse.up(); await pg.wait_for_timeout(150)
async def gone(pg, ms=3000):
    for _ in range(ms // 100):
        if not await pg.evaluate("() => !!document.getElementById('su')"): return True
        await pg.wait_for_timeout(100)
    return False
async def main():
    ok = True
    def check(cond, what):
        nonlocal ok
        print(('  ok  ' if cond else '  FAIL ') + what); ok = ok and bool(cond)
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True)
        pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        await pg.goto('file://' + sys.argv[1]); await pg.wait_for_selector('[data-act=intro]'); await pg.click('[data-act=intro]'); await pg.wait_for_timeout(400)
        await pg.evaluate(SETUP); await pg.wait_for_timeout(300)
        # ---- Old Mule
        print('MULE'); await pg.evaluate(START, [KIND, 'mule']); await pg.wait_for_selector('#su.in'); await pg.wait_for_timeout(700)
        s0 = await st(pg); check(s0['state'] == 'startup' and s0['t'] == 0, f"frozen at open: {s0['state']} t={s0['t']}")
        await pg.screenshot(path='shots/v23_startup_mule_cold.png')
        await click(pg, 'pump1'); await pg.wait_for_timeout(250); s = await st(pg)
        check('stall' in s['msg'].lower() or 'from the top' in s['msg'].lower(), 'pump 1 before the battery stalls: ' + s['msg'])
        await pg.screenshot(path='shots/v23_startup_mule_stall.png'); await pg.wait_for_timeout(900); s = await st(pg)
        check(s['hint'] == ['battery'] and not s['on'], f"after the stall: back to the start, battery glows {s['hint']} {s['on']}")
        for k in ['battery', 'pump1', 'pump2', 'hyd', 'gyro']: await click(pg, k)
        await hold(pg, 'ignition', 0.5); s = await st(pg); check('ignition' not in s['on'] and 'hold' in s['msg'].lower(), 'letting go of the crank early does not start her: ' + s['msg'])
        await pg.wait_for_timeout(300); await pg.screenshot(path='shots/v23_startup_mule_mid.png')
        s = await st(pg); check(s['t'] == 0, f"still frozen mid-sequence (t={s['t']})")
        await hold(pg, 'ignition', 1.75); s = await st(pg); check('ignition' in s['on'] and s['lamps'].get('eng') == 'green', 'held crank catches: ' + s['msg'])
        await click(pg, 'guns'); await click(pg, 'drive'); await pg.wait_for_timeout(250); await pg.screenshot(path='shots/v23_startup_mule_up.png')
        check(await gone(pg), 'panel slides away'); await pg.wait_for_timeout(1500); s = await st(pg)
        check(s['state'] == 'play' and s['t'] > 0.5, f"mission running after: {s['state']} t={s['t']:.2f}")
        banner = await pg.evaluate("() => document.body.innerText.includes(window.__S().M.objectives()[0])"); check(banner, 'mission banner / objective shown after start-up')
        # ---- Jackrabbit
        print('JACKRABBIT'); await pg.evaluate(START, [KIND, 'jackrabbit']); await pg.wait_for_selector('#su.in'); await pg.wait_for_timeout(700)
        await pg.screenshot(path='shots/v23_startup_jr_cold.png')
        await click(pg, 'start'); await pg.wait_for_timeout(200); s = await st(pg); check('fault' in s['msg'].lower(), 'START first is a sequence fault: ' + s['msg']); await pg.wait_for_timeout(650)
        await click(pg, 'master'); await click(pg, 'fuel'); await click(pg, 'start'); await pg.wait_for_timeout(300); await pg.screenshot(path='shots/v23_startup_jr_mid.png'); await pg.wait_for_timeout(700)
        s = await st(pg); check(s['t'] == 0 and s['state'] == 'startup', 'frozen during the Jackrabbit start')
        await click(pg, 'weapons'); check(await gone(pg), 'Jackrabbit panel slides away'); await pg.wait_for_timeout(1000); s = await st(pg); check(s['state'] == 'play' and s['t'] > 0.3, f"running: t={s['t']:.2f}")
        # ---- Hussard
        print('HUSSARD'); await pg.evaluate(START, [KIND, 'hussard']); await pg.wait_for_selector('#su.in'); await pg.wait_for_timeout(700)
        await pg.screenshot(path='shots/v23_startup_hs_cold.png')
        await click(pg, 'key'); await pg.wait_for_timeout(1000); await pg.screenshot(path='shots/v23_startup_hs_checks.png')
        check(await gone(pg, 4000), 'Hussard runs its checks and goes'); await pg.wait_for_timeout(800); s = await st(pg); check(s['state'] == 'play' and s['t'] > 0.2, f"running: t={s['t']:.2f}")
        # ---- no walker: straight in
        print('NO WALKER'); await pg.evaluate(START, [KIND, '']); await pg.wait_for_timeout(900); s = await st(pg)
        check(not s['su'] and s['state'] != 'startup', f"no walker, no panel (the mission itself may end without a walker): {s['su']} {s['state']} {s['msg']}")
        # ---- the walk-the-base tour never shows it
        print('TOUR'); await pg.evaluate("() => window.__S().startTour(null)"); await pg.wait_for_timeout(1500); s = await st(pg); check(not s['su'] and s['state'] == 'play', 'tour: no panel')
        await b.close()
        check(not errs, 'page errors: ' + json.dumps(errs[:3]))
    print('RESULT', 'PASS' if ok else 'FAIL')
asyncio.run(main())
