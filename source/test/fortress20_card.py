import asyncio, sys
from playwright.async_api import async_playwright
# the Drumhold contract card on the board and its brief, at phone size
FF = "(() => { let now = 0; window.requestAnimationFrame = cb => setTimeout(() => { now += 50; cb(now); }, 0); performance.now = () => now; })();"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []
        ctx = await b.new_context(viewport={'width':390,'height':844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        await pg.add_init_script(FF)
        await pg.goto('file://' + sys.argv[1]); await pg.wait_for_selector('[data-act=intro]'); await pg.click('[data-act=intro]'); await pg.wait_for_timeout(500)
        await pg.evaluate("() => { const S = window.__S(), s = S.SAVE; s.stage = 2; s.garrison = [{key:'BRAVO',type:'rifle'},{key:'CHARLIE',type:'breach'}]; s.squads = [{key:'ALPHA',type:'rifle'},{key:'DELTA',type:'marks'},{key:'ECHO',type:'breach'}]; s.day = 12; s.base.cmd = 4; s.base.pad = 2; S.fleetInit(); S.refreshOffers(); S.openHQ(); }")
        await pg.click('[data-tab=contracts]'); await pg.wait_for_timeout(400)
        cid = await pg.evaluate("() => window.__S().SAVE.contracts.find(c => c.kind === 'warhold').id")
        await pg.evaluate("id => document.querySelector(`[data-c=\"${id}\"]`).closest('.contract').scrollIntoView({ block: 'center' })", cid); await pg.wait_for_timeout(300)
        await pg.screenshot(path='shots/v20_fortress_card.png')
        await pg.click(f'[data-c="{cid}"]'); await pg.wait_for_selector('[data-act=deploy]'); await pg.wait_for_timeout(300)
        await pg.screenshot(path='shots/v20_fortress_brief.png')
        await b.close(); print('ERRORS', errs or 'none')
asyncio.run(main())
