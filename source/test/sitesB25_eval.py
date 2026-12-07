import asyncio, sys, json
from playwright.async_api import async_playwright
# evaluate an expression inside the game (after boot) and print it as JSON: python3 sitesB25_eval.py page25.html 'expr'
async def main():
    url, expr = sys.argv[1], sys.argv[2]
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await (await b.new_context()).new_page()
        await pg.goto('file://' + url); await pg.wait_for_selector('[data-act=intro]')
        print(json.dumps(await pg.evaluate("e => window.__S().ev(e)", expr)))
        await b.close()
asyncio.run(main())
