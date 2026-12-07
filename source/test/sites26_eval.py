import asyncio, sys, json
from playwright.async_api import async_playwright
# evaluate a JS expression inside the game (after boot):  python3 sites26_eval.py page26.html "expr"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await (await b.new_context()).new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.add_init_script("(() => { let now = 0; window.requestAnimationFrame = cb => setTimeout(() => { now += 50; cb(now); }, 0); performance.now = () => now; })();")
        await pg.goto('file://' + sys.argv[1]); await pg.wait_for_timeout(1500)
        if errs: print('PAGE ERRORS', errs)
        src = open(sys.argv[2][1:]).read() if sys.argv[2].startswith("@") else sys.argv[2]
        r = await pg.evaluate("src => { const v = window.__S().ev(src); return JSON.stringify(v); }", src)
        print(r); print('ERRORS', errs or 'none'); await b.close()
asyncio.run(main())
