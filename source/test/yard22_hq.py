import asyncio, sys, json
from playwright.async_api import async_playwright
from yard22_lib import LEVELS
# the base tab's picture (it paints baseSpec() unshifted) at the given levels
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []
        ctx = await b.new_context(viewport={'width':390,'height':844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file://' + sys.argv[1]); await pg.wait_for_selector('[data-act=intro]'); await pg.click('[data-act=intro]'); await pg.wait_for_timeout(500)
        for L in sys.argv[2].split(','):
            await pg.evaluate("b => { const S = window.__S(), s = S.SAVE; s.stage = 2; s.base = JSON.parse(b); s.garrison = [{key:'BRAVO',type:'rifle'}]; s.squads = [{key:'ALPHA',type:'rifle'}]; s.day = 9; S.fleetInit(); for (const k in s.walkers) s.walkers[k].owned = true; S.openHQ(); }", json.dumps(LEVELS[L]))
            await pg.click('[data-tab=sites]'); await pg.wait_for_timeout(200); await pg.click('[data-tab=base]'); await pg.wait_for_timeout(600)
            await pg.screenshot(path=f'shots/v22_yard_hq_{L}.png', clip={'x': 0, 'y': 0, 'width': 390, 'height': 480})
        print('ERRORS', errs or 'none'); await b.close()
asyncio.run(main())
