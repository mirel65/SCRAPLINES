import asyncio, sys, json
from playwright.async_api import async_playwright
FF = "(() => { let now = 0; window.requestAnimationFrame = cb => setTimeout(() => { now += 50; cb(now); }, 0); performance.now = () => now; })();"
async def gt(pg, secs):
    t0 = await pg.evaluate("() => window.__S().G.t")
    while await pg.evaluate("() => window.__S().G.t") < t0 + secs: await pg.wait_for_timeout(20)
async def main():
    url, tag, base = sys.argv[1], sys.argv[2], sys.argv[3]
    views = json.loads(sys.argv[4])
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []
        ctx = await b.new_context(viewport={'width':390,'height':844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.add_init_script(FF)
        await pg.goto('file://' + url); await pg.wait_for_selector('[data-act=intro]'); await pg.click('[data-act=intro]'); await pg.wait_for_timeout(500)
        await pg.click('[data-skip]'); await pg.wait_for_selector('[data-act=hq]'); await pg.click('[data-act=hq]'); await pg.wait_for_timeout(600)
        await pg.evaluate("b => { const S = window.__S(), s = S.SAVE; Object.assign(s.base, JSON.parse(b)); s.squads = [{key:'ALPHA',type:'rifle'},{key:'DELTA',type:'marks'}]; S.fleetInit && S.fleetInit(); if (s.walkers) { for (const k in s.walkers) s.walkers[k].owned = true; } s.ponies = [{ key: 'PONY1', ready: 0 }, { key: 'PONY2', ready: 0 }]; S.openHQ(); }", base)
        await pg.evaluate("() => window.__S().startTour(null)")
        await pg.wait_for_selector('#hud-top:not([hidden])', timeout=30000); await pg.wait_for_timeout(800); await gt(pg, 5)
        for i, (x, y, z) in enumerate(views):
            await pg.evaluate(f"() => {{ const S = window.__S(); S.G.noFog = true; S.cam.x = {x}; S.cam.y = {y}; S.setZoom(S.defaultZoom() * {z}); }}")
            await gt(pg, 0.3); await pg.evaluate("() => { for (const el of document.querySelectorAll('#app > *')) if (!el.querySelector('canvas') && el.tagName !== 'CANVAS') el.style.visibility = 'hidden'; }"); await pg.screenshot(path=f'shots/{tag}_{i}.png', clip={'x':0,'y':0,'width':390,'height':560})
        await b.close(); print('ERRORS', errs or 'none')
asyncio.run(main())
