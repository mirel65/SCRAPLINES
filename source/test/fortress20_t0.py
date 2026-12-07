import asyncio, sys
from playwright.async_api import async_playwright
FF = "(() => { let now = 0; window.requestAnimationFrame = cb => setTimeout(() => { now += 50; cb(now); }, 0); performance.now = () => now; })();"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []
        ctx = await b.new_context(viewport={'width':390,'height':844}, device_scale_factor=1, has_touch=True, is_mobile=True)
        pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.add_init_script(FF)
        await pg.goto('file://' + sys.argv[1]); await pg.wait_for_selector('[data-act=intro]'); await pg.click('[data-act=intro]'); await pg.wait_for_timeout(500)
        await pg.evaluate("() => { const S = window.__S(), s = S.SAVE; s.stage = 2; s.squads = [{key:'ALPHA',type:'rifle'},{key:'DELTA',type:'marks'},{key:'ECHO',type:'breach'}]; S.fleetInit(); const c = { id: 990, kind: 'warhold' }; s.contracts.push(c); S.startMission(c, ['ALPHA','DELTA','ECHO'], 'mule'); }")
        await pg.wait_for_selector('#hud-top:not([hidden])', timeout=30000)
        for i in range(12):
            print(await pg.evaluate("() => { const S = window.__S(), G = S.G; const L = {x:1200,y:2420}; const near = G.ents.filter(e => (e.kind === 'soldier' || e.kind === 'mech' || e.kind === 'pony' || e.kind === 'veh') && !e.dead && Math.hypot(e.x - L.x, e.y - L.y) < 170).map(e => e.kind + (e.squad ? ':' + e.squad.name + (e.squad.ally ? 'A' : '') : '')); return JSON.stringify({ t: G.t.toFixed(1), obj: G.obj, state: G.state, near: near.slice(0, 5) }); }"))
            await pg.wait_for_timeout(300)
        await b.close(); print('ERRORS', errs or 'none')
asyncio.run(main())
