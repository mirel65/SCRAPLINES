import asyncio, sys, os, json
from playwright.async_api import async_playwright
# base26_hq: the HQ Base tab's picture at phone size for a given base (BASE env, JSON) and owned walkers (WALKERS env)
FF = "(() => { let now = 0; window.requestAnimationFrame = cb => setTimeout(() => { now += 50; cb(now); }, 0); performance.now = () => now; })();"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=3, has_touch=True, is_mobile=True)
        pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.add_init_script(FF)
        await pg.goto('file://' + sys.argv[1]); await pg.wait_for_selector('[data-act=intro]'); await pg.click('[data-act=intro]'); await pg.wait_for_timeout(400)
        base = os.environ.get('BASE') or '{"cmd":5,"motor":2,"walls":3,"barracks":4,"hangar":2,"mine":3,"med":2,"comms":2,"defense":4,"refinery":2,"depot":1,"quarters":1,"airship":2,"armory":2,"power":2,"training":2,"garage":1,"pad":2,"wyard":1}'
        wk = (os.environ.get('WALKERS') or 'mule,jackrabbit,hussard').split(',')
        await pg.evaluate("([b, wk]) => { const S = window.__S(), s = S.SAVE; s.stage = 2; s.base = JSON.parse(b); s.squads = [{key:'ALPHA',type:'rifle'}]; s.garrison = []; s.day = 9; S.fleetInit(); for (const k in s.walkers) s.walkers[k].owned = wk.includes(k); S.refreshOffers(); S.openHQ(); }", [base, wk])
        await pg.click('[data-tab=base]'); await pg.wait_for_timeout(600)
        el = await pg.query_selector('#hq-view'); await el.screenshot(path=f'shots/{sys.argv[2]}.png')
        await b.close(); print('ERRORS', errs or 'none')
asyncio.run(main())
