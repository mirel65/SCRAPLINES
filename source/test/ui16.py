import asyncio, sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []
        ctx = await b.new_context(viewport={'width':390,'height':844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file://' + sys.argv[1]); await pg.wait_for_selector('[data-act=intro]'); await pg.click('[data-act=intro]'); await pg.wait_for_timeout(500)
        await pg.click('[data-skip]'); await pg.wait_for_selector('[data-act=hq]'); await pg.click('[data-act=hq]'); await pg.wait_for_timeout(600)
        await pg.evaluate("() => { const S = window.__S(), s = S.SAVE; Object.assign(s.base, { cmd: 4, garage: 1, hangar: 2, pad: 2, barracks: 3 }); s.squads = [{key:'ALPHA',type:'rifle'},{key:'DELTA',type:'marks'},{key:'ECHO',type:'breach'}]; S.fleetInit(); s.vehicles = { apc: { owned: true, ready: 0 }, gun: { owned: false, ready: 0 } }; s.walkers.jackrabbit = { owned: true, ready: 0 }; S.openHQ(); }")
        await pg.click('[data-tab=army]'); await pg.wait_for_timeout(300)
        await pg.locator('text=Vehicles · one deploys per mission').scroll_into_view_if_needed(); await pg.wait_for_timeout(200)
        await pg.screenshot(path='shots/v16_army_veh.png')
        # a brief with the vehicle picker, then a banned one
        for kind, site, name in [('hunt', None, 'v16_brief'), ('raid', 'q3', 'v16_brief_ban')]:
            await pg.evaluate("([k, s]) => { const S = window.__S(), c = { id: ++S.SAVE.seq, kind: k, pay: 100000 }; if (s) c.site = s; S.SAVE.contracts.push(c); S.showBrief(c); }", [kind, site])
            await pg.wait_for_selector('[data-act=deploy]'); await pg.wait_for_timeout(200)
            await pg.locator('#team').scroll_into_view_if_needed(); await pg.wait_for_timeout(200)
            await pg.screenshot(path=f'shots/{name}.png')
            await pg.click('[data-act=back]'); await pg.wait_for_timeout(200)
        await b.close(); print('ERRORS', errs or 'none')
asyncio.run(main())
