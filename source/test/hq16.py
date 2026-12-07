import asyncio, sys, json
from playwright.async_api import async_playwright
FF = "(() => { let now = 0; window.requestAnimationFrame = cb => setTimeout(() => { now += 50; cb(now); }, 0); performance.now = () => now; })();"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []
        ctx = await b.new_context(viewport={'width':390,'height':844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.add_init_script(FF)
        await pg.goto('file://' + sys.argv[1]); await pg.wait_for_selector('[data-act=intro]'); await pg.click('[data-act=intro]'); await pg.wait_for_timeout(500)
        await pg.click('[data-skip]'); await pg.wait_for_selector('[data-act=hq]'); await pg.click('[data-act=hq]'); await pg.wait_for_timeout(600)
        for i, base in enumerate(json.loads(sys.argv[2])):
            await pg.evaluate("b => { const S = window.__S(), s = S.SAVE; Object.assign(s.base, b); s.squads = [{key:'ALPHA',type:'rifle'},{key:'DELTA',type:'marks'},{key:'ECHO',type:'breach'}]; S.fleetInit(); s.walkers.jackrabbit.owned = !!b.garage; s.ponies = b.garage ? [{ key: 'PONY1', ready: 0 }, { key: 'PONY2', ready: 0 }] : []; S.buildHQGround && S.buildHQGround(); S.openHQ(); }", base)
            await pg.click('[data-tab=base]'); await pg.wait_for_timeout(700)
            await pg.evaluate("() => { for (const el of document.querySelectorAll('*')) if (el.scrollTop) el.scrollTop = 0; window.scrollTo(0, 0); }"); await pg.wait_for_timeout(300)
            await pg.screenshot(path=f'shots/hq16_{i}.png')
        await b.close(); print('ERRORS', errs or 'none')
asyncio.run(main())
