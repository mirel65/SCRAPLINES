# V31 core: the board with a desert card, the brief note, the yard and market with emberite (390x844)
import asyncio, os
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2)
        pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file://' + os.path.abspath('page31.html')); await pg.wait_for_selector('[data-act=intro]'); await pg.click('[data-act=intro]')
        ev = lambda s: pg.evaluate("s => window.__S().ev(s)", s)
        await ev("(() => { SAVE.stage = 2; SAVE.day = 8; for (const id in BLD) SAVE.base[id] = Math.min(3, BLD[id].lv.length - 1); seedContracts(); SAVE.desert.stage = 1; SAVE.stock.ember = 24; desertFill(); refreshOffers(); refreshViews(true); return 1; })()")
        await pg.click('[data-tab=contracts]'); await pg.wait_for_timeout(300)
        el = pg.locator('[data-c]').filter(has=pg.locator('xpath=..')).first
        await pg.evaluate("() => { const b = [...document.querySelectorAll('article.contract')].find(a => /EMBER SEA/.test(a.textContent)); if (b) b.scrollIntoView(); }")
        await pg.wait_for_timeout(200); await pg.screenshot(path='shots/v31_core_board.png')
        cid = await ev("SAVE.contracts.find(c => c.kind === 'd_test').id")
        await pg.click(f'[data-c="{cid}"]'); await pg.wait_for_selector('[data-act=deploy]'); await pg.wait_for_timeout(200)
        await pg.evaluate("() => { const n = document.querySelector('.ds-note'); if (n) n.scrollIntoView({ block: 'center' }); }"); await pg.wait_for_timeout(150)
        await pg.screenshot(path='shots/v31_core_brief.png')
        await pg.click('[data-act=back]'); await pg.wait_for_timeout(200)
        await pg.click('[data-tab=market]'); await pg.wait_for_timeout(300); await pg.screenshot(path='shots/v31_core_market.png')
        print('ERRORS', errs or 'none'); await b.close()
asyncio.run(main())
