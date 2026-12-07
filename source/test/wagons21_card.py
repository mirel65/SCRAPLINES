import asyncio, sys
from playwright.async_api import async_playwright
# the V21 settler convoy card on the contract board (test mode offers it every day), and its brief
FF = "(() => { let now = 0; window.requestAnimationFrame = cb => setTimeout(() => { now += 50; cb(now); }, 0); performance.now = () => now; })();"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []
        ctx = await b.new_context(viewport={'width':390,'height':844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        await pg.add_init_script(FF)
        await pg.goto('file://' + sys.argv[1]); await pg.wait_for_selector('[data-act=intro]'); await pg.click('[data-act=intro]'); await pg.wait_for_timeout(500)
        await pg.evaluate("() => { const S = window.__S(), s = S.SAVE; s.stage = 2; s.garrison = [{key:'BRAVO',type:'rifle'},{key:'CHARLIE',type:'breach'}]; s.squads = [{key:'ALPHA',type:'rifle'},{key:'DELTA',type:'marks'}]; s.day = 9; s.unlimited = true; S.fleetInit(); S.refreshOffers(); S.openHQ(); }")
        await pg.click('[data-tab=contracts]'); await pg.wait_for_timeout(400)
        kinds = await pg.evaluate("() => window.__S().SAVE.contracts.map(c => c.kind).join(',')"); print('BOARD', kinds)
        for k in ['wagons']:
            cid = await pg.evaluate(f"() => (window.__S().SAVE.contracts.find(c => c.kind === '{k}') || {{}}).id")
            if not cid: print('MISSING', k); continue
            el = pg.locator(f'[data-c="{cid}"]').locator('xpath=ancestor::article[1]')
            await el.scroll_into_view_if_needed(); await el.screenshot(path=f'shots/v21_wagons_card.png')
        cid = await pg.evaluate("() => window.__S().SAVE.contracts.find(c => c.kind === 'wagons').id")
        await pg.click(f'[data-c="{cid}"]'); await pg.wait_for_selector('[data-act=deploy]'); await pg.wait_for_timeout(300)
        await pg.screenshot(path='shots/v21_wagons_brief.png')
        await b.close(); print('ERRORS', errs or 'none')
asyncio.run(main())
