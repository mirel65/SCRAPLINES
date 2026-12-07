import asyncio, sys, json
from playwright.async_api import async_playwright
# evaluate expressions inside a site tour (max upgrades): python3 sitesA25_dbg.py page25.html <id> 'expr' ['expr2' ...]
FF = "(() => { let now = 0; window.requestAnimationFrame = cb => setTimeout(() => { now += 50; cb(now); }, 0); performance.now = () => now; })();"
async def main():
    url, sid = sys.argv[1], sys.argv[2]
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []
        pg = await (await b.new_context(viewport={'width': 900, 'height': 700})).new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.add_init_script(FF)
        await pg.goto('file://' + url); await pg.click('[data-act=intro]'); await pg.wait_for_timeout(300)
        await pg.click('[data-skip]'); await pg.click('[data-act=hq]'); await pg.wait_for_timeout(300)
        await pg.evaluate("id => { const S = window.__S(); S.SAVE.sites[id] = { status: 'owned', drill: 3, turrets: 2, sandbags: 1, floods: 1, fence: 1 }; S.startTour(id); }", sid)
        await pg.wait_for_selector('#hud-top:not([hidden])', timeout=30000)
        for e in sys.argv[3:]:
            r = await pg.evaluate("e => { try { return JSON.stringify(window.__S().ev(e)); } catch (x) { return 'ERR ' + x; } }", e)
            print(e[:60], '=>', r)
        print('ERRORS', errs or 'none'); await b.close()
asyncio.run(main())
