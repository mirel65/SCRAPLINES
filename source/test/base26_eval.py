import asyncio, sys, json
from playwright.async_api import async_playwright
from yard22_lib import LEVELS, SETUP
# evaluate JS expressions (inside the game) at yard levels: python3 base26_eval.py page26.html L3,L4 'expr' ['expr2'...]
async def main():
    page, lvls, exprs = sys.argv[1], sys.argv[2].split(','), sys.argv[3:]
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await (await b.new_context()).new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file://' + page); await pg.wait_for_selector('[data-act=intro]')
        for L in lvls:
            lv = LEVELS[L] if L in LEVELS else json.loads(L)
            await pg.evaluate(SETUP, json.dumps(lv))
            for e in exprs:
                r = await pg.evaluate("e => { try { return JSON.stringify(window.__S().ev(e)); } catch (x) { return 'ERR ' + x; } }", e)
                print(L, '|', e[:60], '=>', r[:1500])
        print('ERRORS', errs or 'none'); await b.close()
asyncio.run(main())
