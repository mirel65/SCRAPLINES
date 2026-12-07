import asyncio, sys, json
from playwright.async_api import async_playwright
# where does the walker go from a start point to a target in a site tour (max upgrades)?
#   python3 sitesA25_stuck.py page25.html <id> '[sx, sy]' '[tx, ty]' [secs]
FF = "(() => { let now = 0; window.requestAnimationFrame = cb => setTimeout(() => { now += 50; cb(now); }, 0); performance.now = () => now; })();"
async def main():
    url, sid, s0, t0 = sys.argv[1], sys.argv[2], json.loads(sys.argv[3]), json.loads(sys.argv[4])
    secs = float(sys.argv[5]) if len(sys.argv) > 5 else 30
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []
        pg = await (await b.new_context(viewport={'width': 900, 'height': 700})).new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.add_init_script(FF)
        await pg.goto('file://' + url); await pg.click('[data-act=intro]'); await pg.wait_for_timeout(300)
        await pg.click('[data-skip]'); await pg.click('[data-act=hq]'); await pg.wait_for_timeout(300)
        await pg.evaluate("id => { const S = window.__S(); S.SAVE.sites[id] = { status: 'owned', drill: 3, turrets: 2, sandbags: 1, floods: 1, fence: 1 }; S.startTour(id); }", sid)
        await pg.wait_for_selector('#hud-top:not([hidden])', timeout=30000)
        await pg.evaluate("([s, t]) => { const G = window.__S().G, m = G.mech; m.x = s[0]; m.y = s[1]; m.order = { type: 'hold', x: t[0], y: t[1] }; }", [s0, t0])
        for k in range(int(secs / 3)):
            ts = await pg.evaluate("() => window.__S().G.t")
            while await pg.evaluate("() => window.__S().G.t") < ts + 3: await pg.wait_for_timeout(20)
            r = await pg.evaluate("""t => { const S = window.__S(), G = S.G, m = G.mech; const rp = S.ev('routePoint')(m, t[0], t[1]); const rr = S.ev('ringRoute')(m, t[0], t[1]); return [Math.round(m.x), Math.round(m.y), S.ev('insideFence')(S.ev('siteLay(CTX.site)').fence, m.x, m.y, 0) ? 'IN' : 'out', rp && [Math.round(rp.x), Math.round(rp.y)], rr && (rr.wall ? 'WALL' : [Math.round(rr.x), Math.round(rr.y)])]; }""", t0)
            print(k * 3 + 3, r)
        print('ERRORS', errs or 'none'); await b.close()
asyncio.run(main())
