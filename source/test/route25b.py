import asyncio, sys, json
from playwright.async_api import async_playwright
FF = "(() => { let now = 0; window.requestAnimationFrame = cb => setTimeout(() => { now += 50; cb(now); }, 0); performance.now = () => now; })();"
async def main():
    url, sid, x, y = sys.argv[1], sys.argv[2], float(sys.argv[3]), float(sys.argv[4])
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []
        pg = await (await b.new_context(viewport={'width': 900, 'height': 700})).new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.add_init_script(FF)
        await pg.goto('file://' + url); await pg.click('[data-act=intro]'); await pg.wait_for_timeout(300)
        await pg.click('[data-skip]'); await pg.click('[data-act=hq]'); await pg.wait_for_timeout(300)
        await pg.evaluate("id => { const S = window.__S(); S.SAVE.sites[id] = { status: 'owned', drill: 3, turrets: 2, sandbags: 1, floods: 1, fence: 1 }; S.startTour(id); }", sid)
        await pg.wait_for_selector('#hud-top:not([hidden])', timeout=30000)
        for i in range(int(__import__("os").environ.get("N", 16))):
            await pg.evaluate("([x, y]) => { const G = window.__S().G; G.mech.order = { type: 'hold', x, y }; }", [x, y])
            t0 = await pg.evaluate("() => window.__S().G.t")
            while await pg.evaluate("() => window.__S().G.t") < t0 + 2.5: await pg.wait_for_timeout(20)
            print(await pg.evaluate("([x, y]) => { const S = window.__S(), G = S.G, m = G.mech, r = S.ev('ringRoute')(m, x, y), rg = G.rings[0]; return JSON.stringify({ m: [m.x | 0, m.y | 0], route: r && (r.wall ? 'WALL' : [r.x | 0, r.y | 0]), inside: Math.hypot(m.x - rg.cx, m.y - rg.cy) < S.ev('ringR')(rg, Math.atan2(m.y - rg.cy, m.x - rg.cx)), ord: m.order.type, mode: G.mode }); }", [x, y]))
        print('ERRORS', errs or 'none'); await b.close()
asyncio.run(main())
