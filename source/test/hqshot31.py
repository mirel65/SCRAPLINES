import asyncio, sys
from playwright.async_api import async_playwright
# the HQ tabs at phone size: contracts (full page), sites, army, base
FF = "(() => { let now = 0; window.requestAnimationFrame = cb => setTimeout(() => { now += 50; cb(now); }, 0); performance.now = () => now; })();"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []
        ctx = await b.new_context(viewport={'width':390,'height':844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        await pg.add_init_script(FF)
        await pg.goto('file://' + sys.argv[1]); await pg.wait_for_selector('[data-act=intro]'); await pg.click('[data-act=intro]'); await pg.wait_for_timeout(500)
        await pg.evaluate("() => { const S = window.__S(), s = S.SAVE; s.stage = 2; s.garrison = [{key:'BRAVO',type:'rifle'},{key:'CHARLIE',type:'breach'}]; s.squads = [{key:'ALPHA',type:'rifle'},{key:'DELTA',type:'marks'}]; s.day = 9; S.fleetInit(); for (const id of ['r9','gw','cr']) s.sites[id] = { status: 'owned', drill: 2, turrets: 1, sandbags: 0, floods: 0, fence: 0 }; s.sites.sm.status = 'overrun'; S.refreshOffers(); S.openHQ(); }")
        tag = sys.argv[2] if len(sys.argv) > 2 else 'v31_hq'
        for tab in (sys.argv[3] if len(sys.argv) > 3 else 'sites,contracts').split(','):
            await pg.click(f'[data-tab={tab}]'); await pg.wait_for_timeout(500)
            await pg.screenshot(path=f'shots/{tag}_{tab}.png', full_page=(tab == 'contracts'))
        await b.close(); print('ERRORS', errs or 'none')
asyncio.run(main())
