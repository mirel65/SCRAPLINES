import asyncio, sys, json
from playwright.async_api import async_playwright
# walk our walker out of a site's fence to a point and back in, through the gates of a land-following ring
FF = "(() => { let now = 0; window.requestAnimationFrame = cb => setTimeout(() => { now += 50; cb(now); }, 0); performance.now = () => now; })();"
async def main():
    url, sid, pts = sys.argv[1], sys.argv[2], json.loads(sys.argv[3])
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []
        pg = await (await b.new_context(viewport={'width': 900, 'height': 700})).new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.add_init_script(FF)
        await pg.goto('file://' + url); await pg.click('[data-act=intro]'); await pg.wait_for_timeout(300)
        await pg.click('[data-skip]'); await pg.click('[data-act=hq]'); await pg.wait_for_timeout(300)
        await pg.evaluate("id => { const S = window.__S(); S.SAVE.sites[id] = { status: 'owned', drill: 3, turrets: 2, sandbags: 1, floods: 1, fence: 1 }; S.startTour(id); }", sid)
        await pg.wait_for_selector('#hud-top:not([hidden])', timeout=30000)
        for (x, y) in pts:
            await pg.evaluate("([x, y]) => { const G = window.__S().G; G.mech.order = { type: 'hold', x, y }; G.squads.forEach(sq => sq.order = { type: 'hold', x: x + 40, y: y + 40 }); }", [x, y])
            t0 = await pg.evaluate("() => window.__S().G.t")
            while await pg.evaluate("() => window.__S().G.t") < t0 + float(__import__("os").environ.get("WAIT", 45)): await pg.wait_for_timeout(30)
            r = await pg.evaluate("() => { const G = window.__S().G, m = G.mech; return [Math.round(m.x), Math.round(m.y), G.squads.map(sq => sq.members.filter(s => !s.dead).map(s => [Math.round(s.x), Math.round(s.y)])[0])]; }")
            print('to', (x, y), 'mech at', r[0], r[1], 'squads', r[2])
        print('ERRORS', errs or 'none'); await b.close()
asyncio.run(main())
