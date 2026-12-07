import asyncio, sys
from playwright.async_api import async_playwright
# V27: a founded base on a normal (non test-mode) save: every HQ tab, settings and the footer, checked for cheat UI.
#   python3 game27_tabs.py $PWD/page27.html
URL = 'file://' + sys.argv[1]
BAD = ['test mode', 'Unlimited', 'unlimited', 'Build everything', 'Strip back', 'Skip the landfall', 'Build free']
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []
        pg = await (await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)).new_page()
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(URL); await pg.wait_for_selector('[data-act=intro]'); await pg.click('[data-act=intro]'); await pg.wait_for_timeout(300)
        await pg.evaluate("() => { const S = window.__S(), s = S.SAVE; s.unlimited = false; s.stage = 2; s.garrison = [{key:'BRAVO',type:'rifle'},{key:'CHARLIE',type:'breach'}]; s.squads = [{key:'ALPHA',type:'rifle'}]; S.seedContracts(); S.openHQ(); }")
        await pg.wait_for_timeout(500); found = []
        for tab in ['contracts', 'base', 'sites', 'market', 'army']:
            await pg.click(f'[data-tab={tab}]'); await pg.wait_for_timeout(300)
            t = await pg.evaluate("() => document.body.innerText"); found += [(tab, w) for w in BAD if w in t]
            await pg.screenshot(path=f'shots/v27_game_founded_{tab}.png')
        await pg.click('#hq-settings'); await pg.wait_for_timeout(400)
        t = await pg.evaluate("() => document.body.innerText"); found += [('settings', w) for w in BAD if w in t]
        await pg.screenshot(path='shots/v27_game_settings_founded.png')
        print('CHEAT TEXT FOUND:', found or 'none'); await b.close(); print('ERRORS', errs or 'none')
asyncio.run(main())
