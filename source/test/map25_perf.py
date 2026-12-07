import asyncio, sys
from playwright.async_api import async_playwright
from map25_shots import SETUP
# time the terrain paints (no fake clock here): the low-res sheet once, and the sharp view at phone and desktop sizes
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for vp, dpr in (((390, 844), 3), ((1280, 900), 1)):
            ctx = await b.new_context(viewport={'width': vp[0], 'height': vp[1]}, device_scale_factor=dpr); pg = await ctx.new_page()
            await pg.goto('file://' + sys.argv[1]); await pg.wait_for_selector('[data-act=intro]'); await pg.click('[data-act=intro]'); await pg.wait_for_timeout(300)
            await pg.evaluate(SETUP); await pg.wait_for_timeout(300); await pg.click('[data-tab=sites]'); await pg.wait_for_timeout(600)
            t = await pg.evaluate("""() => { const S = window.__S(); const t0 = Date.now(); S.ev('rgLo = null; rgLoCv()'); const t1 = Date.now(); for (let i = 0; i < 5; i++) S.ev('rgRenderHi(Math.min(2, devicePixelRatio))'); const t2 = Date.now(); for (let i = 0; i < 20; i++) S.ev('rgFrame()'); const t3 = Date.now(); S.ev('RV.s = rgSMin()'); const t4 = Date.now(); S.ev('rgRenderHi(Math.min(2, devicePixelRatio))'); return [t1 - t0, (t2 - t1) / 5, (t3 - t2) / 20, Date.now() - t4]; }""")
            print(vp, dpr, 'lo sheet %d ms, sharp view %.0f ms, frame %.1f ms, sharp whole sheet %d ms' % tuple(t))
        await b.close()
asyncio.run(main())
