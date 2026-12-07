import asyncio, sys, json
from playwright.async_api import async_playwright
FF = "(() => { let now = 0; window.requestAnimationFrame = cb => setTimeout(() => { now += 50; cb(now); }, 0); performance.now = () => now; })();"
async def main():
    url, sid, kind, secs, expr = sys.argv[1], sys.argv[2], sys.argv[3], float(sys.argv[4]), sys.argv[5]
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []
        pg = await (await b.new_context(viewport={'width': 900, 'height': 700})).new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.add_init_script(FF)
        await pg.goto('file://' + url); await pg.click('[data-act=intro]'); await pg.wait_for_timeout(300)
        await pg.click('[data-skip]'); await pg.click('[data-act=hq]'); await pg.wait_for_timeout(300)
        await pg.evaluate("([id, k]) => { const S = window.__S(); S.SAVE.squads = [{key:'ALPHA',type:'rifle'},{key:'DELTA',type:'marks'}]; S.SAVE.sites[id] = { status: k === 'retake' ? 'overrun' : 'owned', drill: 3, turrets: 2, sandbags: 1, floods: 1, fence: 1 }; const c = { id: 990, kind: k, site: id, deadline: 99 }; S.SAVE.contracts.push(c); S.startMission(c, [{key:'ALPHA',type:'rifle'},{key:'DELTA',type:'marks'}], 'mule'); }", [sid, kind])
        await pg.wait_for_selector('#hud-top:not([hidden])', timeout=30000)
        t0 = await pg.evaluate("() => window.__S().G.t")
        while await pg.evaluate("() => window.__S().G.t") < t0 + secs: await pg.wait_for_timeout(30)
        print(await pg.evaluate("e => window.__S().ev(e)", expr)); print('ERRORS', errs or 'none'); await b.close()
asyncio.run(main())
