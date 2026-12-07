import asyncio, sys
from playwright.async_api import async_playwright
FF = "(() => { let now = 0; window.requestAnimationFrame = cb => setTimeout(() => { now += 50; cb(now); }, 0); performance.now = () => now; })();"
async def gt(pg, secs):
    t0 = await pg.evaluate("() => window.__S().G.t")
    while await pg.evaluate("() => window.__S().G.t") < t0 + secs: await pg.wait_for_timeout(20)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []
        pg = await b.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.add_init_script(FF)
        await pg.goto('file://' + sys.argv[1]); await pg.wait_for_selector('[data-act=intro]'); await pg.click('[data-act=intro]'); await pg.wait_for_timeout(500)
        await pg.click('[data-skip]'); await pg.wait_for_selector('[data-act=hq]'); await pg.click('[data-act=hq]'); await pg.wait_for_timeout(500)
        await pg.evaluate("() => { const S = window.__S(), s = S.SAVE; Object.assign(s.base, { cmd: 4, garage: 1, airship: 1, walls: 2, hangar: 2, mine: 3, depot: 1, refinery: 1, pad: 2 }); S.fleetInit(); s.walkers.mule.ready = 0; S.openHQ(); S.startTour(null); }")
        await pg.wait_for_selector('#hud-top:not([hidden])', timeout=30000); await gt(pg, 0.5)
        for (x, y), secs in [((430, 860), 0), ((180, 1160), 30), ((104, 1310), 15), ((1180, 820), 60)]:
            if secs == 0:
                await pg.evaluate(f"() => {{ const G = window.__S().G, m = G.mech; m.x = {x}; m.y = {y}; const sq = G.squads[0]; sq.members.forEach((s, i) => {{ s.x = {x} + 20 + i * 8; s.y = {y} - 30; }}); }}"); continue
            await pg.evaluate(f"() => {{ const G = window.__S().G, m = G.mech; m.order = {{ type: 'hold', x: {x}, y: {y} }}; const sq = G.squads[0]; sq.order = {{ type: 'hold', x: {x} + 20, y: {y} + 10 }}; }}")
            await gt(pg, secs)
            print('to', (x, y), await pg.evaluate("() => { const G = window.__S().G, m = G.mech, s = G.squads[0].members.filter(u => !u.dead); return [[Math.round(m.x), Math.round(m.y)], s.map(u => [Math.round(u.x), Math.round(u.y)]).slice(0, 2)]; }"))
        await b.close(); print('ERRORS', errs or 'none')
asyncio.run(main())
