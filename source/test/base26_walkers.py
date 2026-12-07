import asyncio, sys, os, json
from playwright.async_api import async_playwright
# base26_walkers: walk the base with each walker in turn and order it out of the Mech hangar to the motor pool, then out
# of the mountain. Reports how close it came to each parked walker (centre to centre) and whether it got out.
# BASE env: base levels (JSON). The walker depot decides whether Old Mule sleeps in the hangar.
FF = "(() => { let now = 0; window.requestAnimationFrame = cb => setTimeout(() => { now += 50; cb(now); }, 0); performance.now = () => now; })();"
async def run(pg, base, model, tag):
    await pg.wait_for_selector('[data-act=intro]'); await pg.click('[data-act=intro]'); await pg.wait_for_timeout(300)
    await pg.click('[data-skip]'); await pg.wait_for_selector('[data-act=hq]'); await pg.click('[data-act=hq]'); await pg.wait_for_timeout(300)
    await pg.evaluate("([b, m]) => { const S = window.__S(), s = S.SAVE; Object.assign(s.base, JSON.parse(b)); s.squads = [{key:'ALPHA',type:'rifle'}]; S.fleetInit && S.fleetInit(); for (const k in s.walkers) s.walkers[k].owned = true; S.ev(`defaultWalker = () => '${m}'`); }", [base, model])
    await pg.evaluate("() => window.__S().startTour(null)")
    await pg.wait_for_selector('#hud-top:not([hidden])', timeout=30000)
    info = await pg.evaluate("() => { const S = window.__S(), o = S.ev('BOFF'), m = S.G.mech, cw = S.ev('caveWalkers()'); return { o, start: [m.x - o.x, m.y - o.y], parked: cw.filter(id => id !== m.model).map(id => { const p = S.walkerBay(id); return [id, p.x, p.y]; }) }; }")
    o = info['o']; mind = {p[0]: 1e9 for p in info['parked']}; reached = []
    for k, (tx, ty) in enumerate(json.loads(os.environ.get('TARGETS') or '[[1000, 1285], [1000, 1000]]')):   # V26: TARGETS env, e.g. the power plant and the shop
        await pg.evaluate("([x, y]) => { const S = window.__S(); S.G.mech.order = { type: 'hold', x, y }; }", [tx + o['x'], ty + o['y']])
        t0 = await pg.evaluate("() => window.__S().G.t"); ok = False
        while True:
            st = await pg.evaluate("() => { const S = window.__S(), m = S.G.mech; return [m.x, m.y, S.G.t]; }")
            x, y = st[0] - o['x'], st[1] - o['y']
            for (pid, px, py) in info['parked']: mind[pid] = min(mind[pid], ((x - px) ** 2 + (y - py) ** 2) ** 0.5)
            if ((x - tx) ** 2 + (y - ty) ** 2) ** 0.5 < 30: ok = True; break
            if st[2] - t0 > 70: break
            if k == 0 and st[2] - t0 > 1.2 and st[2] - t0 < 1.4: await pg.screenshot(path=f'shots/{tag}.png')
            await pg.wait_for_timeout(30)
        reached.append((ok, round(st[2] - t0, 1)))
    return info['start'], {k: round(v) for k, v in mind.items()}, reached
async def main():
    url = sys.argv[1]; base = os.environ.get('BASE'); models = (os.environ.get('MODELS') or 'mule,jackrabbit,hussard').split(',')
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []
        for m in models:
            ctx = await b.new_context(viewport={'width': 900, 'height': 640}, device_scale_factor=1)
            pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
            await pg.add_init_script(FF); await pg.goto('file://' + url)
            await pg.evaluate("() => { try { window.__S().ev('setZoom = z => { cam.z = z; }'); } catch (e) {} }")
            r = await run(pg, base, m, f'v26_base_walk_{m}_{os.environ.get("TAG", "x")}')
            await ctx.close()
            print(m, 'starts at', [round(v) for v in r[0]], '| closest to parked', r[1], '| to motor pool, out of the mountain', r[2])
        await b.close(); print('ERRORS', errs or 'none')
asyncio.run(main())
