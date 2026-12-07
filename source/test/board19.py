import asyncio, sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []
        ctx = await b.new_context(viewport={'width':390,'height':844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file://' + sys.argv[1]); await pg.wait_for_selector('[data-act=intro]'); await pg.click('[data-act=intro]'); await pg.wait_for_timeout(500)
        await pg.evaluate("() => { const S = window.__S(), s = S.SAVE; s.stage = 2; s.garrison = [{key:'BRAVO',type:'rifle'},{key:'CHARLIE',type:'breach'}]; s.squads = [{key:'ALPHA',type:'rifle'},{key:'DELTA',type:'marks'},{key:'ECHO',type:'rifle'},{key:'FOXTROT',type:'breach'}]; s.day = 10; Object.assign(s.base, { cmd: 4, pad: 2, barracks: 4, hangar: 2 }); s.contracts = []; S.refreshOffers(); s.contracts = s.contracts.filter(c => ['homestead','cull','captives','trophy','relics','heist','escort','jackals'].includes(c.kind)); S.openHQ(); }")
        await pg.click('[data-tab=contracts]'); await pg.wait_for_timeout(400)
        n = await pg.locator('.contract').count(); print('cards', n)
        for i in range(0, n, 2):
            await pg.locator('.contract').nth(i).scroll_into_view_if_needed(); await pg.evaluate("i => document.querySelectorAll('.contract')[i].scrollIntoView({ block: 'start' })", i); await pg.wait_for_timeout(200)
            await pg.screenshot(path=f'shots/v19_board{i // 2}.png')
        cid = await pg.evaluate("() => window.__S().SAVE.contracts.find(c => c.kind === 'captives').id")
        await pg.click(f'[data-c="{cid}"]'); await pg.wait_for_selector('[data-act=deploy]'); await pg.wait_for_timeout(300)
        await pg.screenshot(path='shots/v19_brief.png')
        await b.close(); print('ERRORS', errs or 'none')
asyncio.run(main())
