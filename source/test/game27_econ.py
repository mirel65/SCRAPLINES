import asyncio, sys, time, json, os
from playwright.async_api import async_playwright
# V27: real credits from a fresh save. A bot plays the landfall, then each day takes the best contract on the board it
# knows how to play, sells the yard, and builds what it can afford while keeping a reserve. Prints the curve.
#   SEED=3 python3 game27_econ.py $PWD/page27.html [days]
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'run27.py')).read()
src = src[:src.index('async def main')]
src = src.replace('''        await pg.evaluate("c => { const S = window.__S(); c.id = ++S.SAVE.seq; S.SAVE.contracts.push(c); S.renderHQ(); }", c)
        await pg.click('[data-tab=contracts]'); await pg.wait_for_timeout(100)
        cid = await pg.evaluate("() => window.__S().SAVE.seq")''', '''        if c.get('id'): await pg.click('[data-tab=contracts]'); await pg.wait_for_timeout(100); cid = c['id']
        else:
            await pg.evaluate("c => { const S = window.__S(); c.id = ++S.SAVE.seq; S.SAVE.contracts.push(c); S.renderHQ(); }", c)
            await pg.click('[data-tab=contracts]'); await pg.wait_for_timeout(100)
            cid = await pg.evaluate("() => window.__S().SAVE.seq")''')
assert "c.get('id')" in src
exec(src)
DAYS = int(sys.argv[2]) if len(sys.argv) > 2 else 10
# what the bot plays, best first (kinds it handles reliably), and what it builds, in order
PLAY = ['base', 'defend', 'retake', 'raid', 'escort', 'mayday', 'homestead', 'hunt', 'survey', 'relief', 'cull', 'wagons', 'castaways']
BUILD = ['barracks', 'cmd', 'hangar', 'mine', 'pad', 'med', 'comms', 'defense', 'walls', 'quarters', 'refinery', 'depot', 'armory', 'power', 'airship', 'training', 'garage', 'motor']
STATE = "() => { const S = window.__S(), s = S.SAVE; return { day: s.day, cr: Math.round(s.credits), cmd: s.base.cmd, held: S.ev('sitesHeld()'), cap: S.ev('boardCap()'), board: s.contracts.map(c => c.kind + (c.site ? ':' + c.site : '')), stage: s.stage, squads: s.squads.length, gar: s.garrison.length, base: JSON.stringify(s.base), upkeep: S.ev('upkeep()') }; }"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1, has_touch=True, is_mobile=True)
        pg = await ctx.new_page()
        pg.on('pageerror', lambda e: errs.append('pageerror: ' + str(e)))
        pg.on('console', lambda m: errs.append('console: ' + m.text) if m.type == 'error' else None)
        await pg.add_init_script(FF)
        import glob
        for bf in sorted(glob.glob(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'bot_*.js'))): await pg.add_init_script(open(bf).read())
        if os.environ.get('SEED'): await pg.add_init_script("(() => { let s = %s; Math.random = () => { s = (s * 16807) %% 2147483647; return (s - 1) / 2147483646; }; })();" % os.environ['SEED'])
        await pg.goto(URL); await pg.wait_for_selector('[data-act=intro]', timeout=20000)
        await pg.click('[data-act=intro]'); await pg.wait_for_timeout(600)
        await pg.evaluate("() => { window.__S().SAVE.unlimited = false; window.__S().renderHQ(); }")   # a real game: no test mode
        curve = []
        for k in range(2):
            st = await pg.evaluate(STATE); print('LANDFALL', k + 1, 'credits', st['cr'])
            await run_contract(pg, {'kind': 'landfall'}, errs)
        st = await pg.evaluate(STATE); print('FOUNDED' if st['stage'] >= 2 else 'NOT FOUNDED', st)
        for d in range(DAYS):
            st = await pg.evaluate(STATE)
            offers = [x for x in st['board'] if x.split(':')[0] not in ('defend', 'base', 'retake')]
            cs = await pg.evaluate("() => window.__S().SAVE.contracts.map(c => ({ id: c.id, kind: c.kind, site: c.site || null }))")
            pick = None
            for kind in PLAY:
                cand = [c for c in cs if c['kind'] == kind]
                if cand: pick = cand[0]; break
            row = dict(day=st['day'], credits=st['cr'], cmd=st['cmd'], held=st['held'], cap=st['cap'], offers=len(offers), threats=len(st['board']) - len(offers), upkeep=st['upkeep'], squads=f"{st['squads']}+{st['gar']}")
            if pick:
                c = {'kind': pick['kind'], 'id': pick['id']}
                if pick['site']: c['site'] = pick['site']
                await pg.evaluate("() => { const S = window.__S().SAVE; for (const k in S.walkers) S.walkers[k].ready = Math.min(S.walkers[k].ready || 0, S.day); }")
                t0 = time.time(); await run_contract(pg, c, errs)
                if await pg.locator('#hud-top:not([hidden])').count():   # the bot got stuck: abandon the mission
                    await pg.click('#btn-pause'); await pg.click('[data-act=leave]'); await pg.wait_for_timeout(500)
                    for sel in ['[data-act=home]', '[data-act=hq]']:
                        if await pg.locator(sel).count(): await pg.click(sel); await pg.wait_for_timeout(300)
                    row['took'] = pick['kind'] + (':' + pick['site'] if pick['site'] else '') + ' ABANDONED'
                else: row['took'] = pick['kind'] + (':' + pick['site'] if pick['site'] else '')
            else:
                await pg.click('[data-tab=contracts]'); await pg.click('[data-wait]'); await pg.wait_for_timeout(100)
                if await pg.locator('[data-wait].armed').count(): await pg.click('[data-wait]')
                await pg.wait_for_selector('[data-act=hq]'); await pg.click('[data-act=hq]'); row['took'] = 'waited'
            # sell the yard (keep ore for walls), then build what we can afford above a reserve of three nights' upkeep
            sold = await pg.evaluate("() => { const S = window.__S(); let v = 0; for (const r of ['crude', 'sand', 'glass']) v += S.ev(`sellRes('${r}')`); if (S.SAVE.stock.ore > 60) { const keep = S.SAVE.stock.ore; S.SAVE.stock.ore = keep - 60; v += S.ev(`sellRes('ore')`) ; S.SAVE.stock.ore = 60; } return Math.round(v); }")
            built = await pg.evaluate("""(order) => { const S = window.__S(), s = S.SAVE, out = []; const reserve = 3 * S.ev('upkeep()') + 20000;
                for (const id of order) { const nx = S.ev(`bldNext('${id}')`); if (nx.max || nx.locked || S.ev(`bldQueued('${id}')`)) continue; const q = S.ev(`matQuote(${JSON.stringify(nx.m || {})})`), cost = nx.c + q.extra; if (s.credits - cost < reserve) continue; const lv = S.ev(`queueBuild('${id}')`); if (lv) out.push(id + ' ' + lv + ' (' + cost + ')'); }
                S.writeSave && S.writeSave(); S.renderHQ(); return out; }""", BUILD)
            row['sold'] = sold; row['built'] = built
            st2 = await pg.evaluate(STATE); row['after'] = st2['cr']
            curve.append(row); print('DAY', json.dumps(row))
        print('CURVE')
        for r in curve: print(f"day {r['day']:>2} | {r['credits']:>9,} cr | cmd {r['cmd']} | sites {r['held']} | board {r['offers']}+{r['threats']} (cap {r['cap']}) | {r['took']} | sold {r['sold']:,} | built {', '.join(r['built']) or '-'} | after {r['after']:,}")
        await b.close(); print('ERRORS:', errs[:12] if errs else 'none')
asyncio.run(main())
