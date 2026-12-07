import asyncio, sys, json
from playwright.async_api import async_playwright
# the base screen with and without the walker depot, and the army tab with the Hussard
FF = "(() => { let now = 0; window.requestAnimationFrame = cb => setTimeout(() => { now += 50; cb(now); }, 0); performance.now = () => now; })();"
CASES = [
  ('plot', {"cmd":4,"motor":2,"walls":2,"barracks":3,"hangar":2,"mine":2,"med":2,"comms":1,"defense":3,"refinery":1,"depot":0,"airship":1,"armory":1,"power":1,"training":1,"garage":1,"pad":2,"wyard":0}, False),
  ('c4', {"cmd":4,"motor":2,"walls":2,"barracks":3,"hangar":2,"mine":2,"med":2,"comms":1,"defense":3,"refinery":1,"depot":0,"airship":1,"armory":1,"power":1,"training":1,"garage":1,"pad":2,"wyard":1}, True),
  ('c5', {"cmd":5,"motor":2,"walls":3,"barracks":4,"hangar":2,"mine":3,"med":2,"comms":2,"defense":4,"refinery":2,"depot":1,"quarters":1,"airship":2,"armory":2,"power":2,"training":2,"garage":1,"pad":2,"wyard":1}, True),
]
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []
        ctx = await b.new_context(viewport={'width':390,'height':844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        await pg.add_init_script(FF)
        await pg.goto('file://' + sys.argv[1]); await pg.wait_for_selector('[data-act=intro]'); await pg.click('[data-act=intro]'); await pg.wait_for_timeout(500)
        await pg.click('[data-skip]'); await pg.wait_for_selector('[data-act=hq]'); await pg.click('[data-act=hq]'); await pg.wait_for_timeout(500)
        for tag, base, hus in CASES:
            await pg.evaluate("a => { const S = window.__S(), s = S.SAVE; s.stage = 2; Object.assign(s.base, a[0]); s.unlimited = false; s.credits = 2e6; s.stock.ore = 200; S.fleetInit(); s.walkers.jackrabbit.owned = true; s.walkers.hussard.owned = a[1]; s.squads = [{key:'ALPHA',type:'rifle'},{key:'DELTA',type:'marks'}]; S.openHQ(); }", [base, hus])
            await pg.click('[data-tab=base]'); await pg.wait_for_timeout(700)
            await pg.evaluate("() => { for (const el of document.querySelectorAll('*')) if (el.scrollTop) el.scrollTop = 0; window.scrollTo(0, 0); }"); await pg.wait_for_timeout(200)
            await pg.screenshot(path=f'shots/v20_hussard_hq_{tag}.png')
            await pg.click('[data-tab=army]'); await pg.wait_for_timeout(400)
            await pg.evaluate("() => { const h = [...document.querySelectorAll('.sec-h')].find(e => e.textContent.startsWith('Walkers')); if (h) h.scrollIntoView({ block: 'start' }); }"); await pg.wait_for_timeout(300)
            await pg.screenshot(path=f'shots/v20_hussard_army_{tag}.png')
        await b.close(); print('ERRORS', errs or 'none')
asyncio.run(main())
