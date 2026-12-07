import asyncio, sys, os, json
from playwright.async_api import async_playwright
# V26: dump the cave nav graph near a point and a nav path for the walker (base walk)
FF = "(() => { let now = 0; window.requestAnimationFrame = cb => setTimeout(() => { now += 50; cb(now); }, 0); performance.now = () => now; })();"
async def main():
    url, model, tx, ty = sys.argv[1], sys.argv[2], float(sys.argv[3]), float(sys.argv[4]); base = os.environ.get('BASE')
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []
        pg = await (await b.new_context(viewport={'width': 900, 'height': 640})).new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.add_init_script(FF); await pg.goto('file://' + url)
        await pg.wait_for_selector('[data-act=intro]'); await pg.click('[data-act=intro]'); await pg.wait_for_timeout(300)
        await pg.click('[data-skip]'); await pg.wait_for_selector('[data-act=hq]'); await pg.click('[data-act=hq]'); await pg.wait_for_timeout(300)
        await pg.evaluate("([b, m]) => { const S = window.__S(), s = S.SAVE; if (b) Object.assign(s.base, JSON.parse(b)); s.squads = [{key:'ALPHA',type:'rifle'}]; S.fleetInit && S.fleetInit(); for (const k in s.walkers) s.walkers[k].owned = true; S.ev(`defaultWalker = () => '${m}'`); }", [base, model])
        await pg.evaluate("() => window.__S().startTour(null)")
        await pg.wait_for_selector('#hud-top:not([hidden])', timeout=30000)
        r = await pg.evaluate("([tx, ty]) => { const S = window.__S(), o = S.ev('BOFF'), C = S.getCave(), m = S.G.mech, N = C.nodes;"
            "const near = (x, y, R) => N.map((n, i) => [i, Math.round(n[0] - o.x), Math.round(n[1] - o.y)]).filter(([i, x2, y2]) => Math.hypot(x2 - x, y2 - y) < R);"
            "const nodes = near(1500, 1330, 230); const ids = new Set(nodes.map(n => n[0]));"
            "const links = C.links.filter(L => ids.has(L.i) || ids.has(L.j)).map(L => [L.i, L.j, Math.round(L.w)]);"
            "const path = S.navPath(m, tx + o.x, ty + o.y).map(([x, y]) => [Math.round(x - o.x), Math.round(y - o.y)]);"
            "const clr = []; for (let x = 1440; x <= 1480; x += 5) clr.push([x, +S.caveClr(x + o.x, 1280 + o.y).toFixed(1)]);"
            "return { nodes, links, path, r: m.r, clr, fog: S.ev('FOG_C') }; }", [tx, ty])
        print(json.dumps(r)[:4000]); print('ERRORS', errs or 'none'); await b.close()
asyncio.run(main())
