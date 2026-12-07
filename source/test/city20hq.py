import asyncio, sys
from playwright.async_api import async_playwright
# the HQ: the Storm Kethra contract card (site unclaimed), then the Kethra site card with its preview (site owned)
FF = "(() => { let now = 0; window.requestAnimationFrame = cb => setTimeout(() => { now += 50; cb(now); }, 0); performance.now = () => now; })();"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []
        ctx = await b.new_context(viewport={'width':390,'height':844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        await pg.add_init_script(FF)
        await pg.goto('file://' + sys.argv[1]); await pg.wait_for_selector('[data-act=intro]'); await pg.click('[data-act=intro]'); await pg.wait_for_timeout(500)
        await pg.evaluate("() => { const S = window.__S(), s = S.SAVE; s.stage = 2; s.base.cmd = 4; s.garrison = [{key:'BRAVO',type:'rifle'},{key:'CHARLIE',type:'breach'}]; s.squads = [{key:'ALPHA',type:'rifle'},{key:'DELTA',type:'marks'}]; s.day = 9; S.fleetInit(); S.refreshOffers(); S.openHQ(); }")
        await pg.click('[data-tab=contracts]'); await pg.wait_for_timeout(400)
        await pg.evaluate("() => { const c = window.__S().SAVE.contracts.find(c => c.kind === 'raid' && c.site === 'oc'); document.querySelector(`[data-c=\"${c.id}\"]`).closest('.contract').scrollIntoView({ block: 'center' }); }"); await pg.wait_for_timeout(300)
        await pg.screenshot(path='shots/v20_city_card.png')
        await pg.evaluate("() => { const S = window.__S(), s = S.SAVE; s.sites.oc = { status: 'owned', drill: 2, turrets: 1, sandbags: 1, floods: 0, fence: 0 }; S.openHQ(); }")
        await pg.click('[data-tab=sites]'); await pg.wait_for_timeout(300)
        await pg.evaluate("() => document.getElementById('s-oc').scrollIntoView({ block: 'start' })"); await pg.wait_for_timeout(2500)
        await pg.screenshot(path='shots/v20_city_sitecard.png')
        await b.close(); print('ERRORS', errs or 'none')
asyncio.run(main())
