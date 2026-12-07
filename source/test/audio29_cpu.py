import asyncio, sys
from playwright.async_api import async_playwright
# V29: what the audio tick costs on the main thread (HQ, then a site defence), over ~8 s each
EV = "src => window.__S().ev(src)"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
        pg = await (await b.new_context(viewport={'width': 390, 'height': 844})).new_page()
        await pg.goto('file://' + sys.argv[1]); await pg.wait_for_selector('[data-act=intro]'); await pg.click('[data-act=intro]'); await pg.wait_for_timeout(500)
        await pg.click('[data-skip]'); await pg.wait_for_selector('[data-act=hq]'); await pg.click('[data-act=hq]'); await pg.wait_for_timeout(1500)
        await pg.evaluate(EV, "(window.__T = [], window.__t0 = auTick, auTick = function () { const t = performance.now(); window.__t0(); window.__T.push(performance.now() - t); }, 0)")
        await pg.wait_for_timeout(8000); print('HQ     ', await pg.evaluate(EV, "(() => { const T = window.__T.splice(0); return 'ticks ' + T.length + ', mean ' + (T.reduce((a, b) => a + b, 0) / T.length).toFixed(3) + ' ms, max ' + Math.max(...T).toFixed(2) + ' ms'; })()"))
        await pg.evaluate("() => { const S = window.__S(); const c = { id: 991, kind: 'defend', site: 's7', deadline: 99 }; S.SAVE.contracts.push(c); S.startMission(c, [{key:'ALPHA',type:'rifle'}], 'mule'); }")
        await pg.wait_for_selector('#hud-top:not([hidden])', timeout=30000); await pg.evaluate(EV, "(window.__T.splice(0), AU.want = 'assault', 0)")
        await pg.wait_for_timeout(8000); print('DEFEND ', await pg.evaluate(EV, "(() => { const T = window.__T.splice(0); return 'ticks ' + T.length + ', mean ' + (T.reduce((a, b) => a + b, 0) / T.length).toFixed(3) + ' ms, max ' + Math.max(...T).toFixed(2) + ' ms'; })()"))
        await b.close()
asyncio.run(main())
