import asyncio, sys
from playwright.async_api import async_playwright
# the black-market missions talk through the fence named on the contract card
FF = "(() => { let now = 0; window.requestAnimationFrame = cb => setTimeout(() => { now += 50; cb(now); }, 0); performance.now = () => now; })();"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []
        ctx = await b.new_context(viewport={'width':390,'height':844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.add_init_script(FF)
        await pg.goto('file://' + sys.argv[1]); await pg.wait_for_selector('[data-act=intro]'); await pg.click('[data-act=intro]'); await pg.wait_for_timeout(500)
        await pg.evaluate("() => { const S = window.__S(), s = S.SAVE; s.stage = 2; s.squads = [{key:'ALPHA',type:'rifle'},{key:'DELTA',type:'marks'}]; S.fleetInit(); s.contracts = []; s.contracts.push({ id: 801, kind: 'trophy', fence: 1, anon: true }, { id: 802, kind: 'relics', fence: 2, anon: false }, { id: 803, kind: 'heist', fence: 0, anon: true }); S.openHQ(); }")
        await pg.click('[data-tab=contracts]'); await pg.wait_for_timeout(400)
        await pg.screenshot(path='shots/v20_market_cards.png', full_page=True)
        await pg.click('[data-c="801"]'); await pg.wait_for_selector('[data-act=deploy]'); await pg.click('[data-act=deploy]'); await pg.wait_for_selector('#hud-top:not([hidden])', timeout=20000)
        await pg.wait_for_timeout(2500)
        print(await pg.evaluate("() => [...document.querySelectorAll('#radio .rl')].map(d => d.textContent)"))
        await pg.screenshot(path='shots/v20_market_radio.png')
        await b.close(); print('ERRORS', errs or 'none')
asyncio.run(main())
