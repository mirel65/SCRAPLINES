import asyncio, sys, json
from playwright.async_api import async_playwright
# whole-map overview of a mission with the HUD hidden and fog off: cam.z is set directly so the map fits the viewport
# usage: jobs20ov.py page.html tag kind W H [secs] [views JSON [[x,y,z],...]]
FF = "(() => { let now = 0; window.requestAnimationFrame = cb => setTimeout(() => { now += 50; cb(now); }, 0); performance.now = () => now; })();"
async def gt(pg, secs):
    t0 = await pg.evaluate("() => window.__S().G.t")
    while await pg.evaluate("() => window.__S().G.t") < t0 + secs: await pg.wait_for_timeout(20)
async def main():
    url, tag, kind = sys.argv[1], sys.argv[2], sys.argv[3]
    W, H = int(sys.argv[4]), int(sys.argv[5])
    secs = float(sys.argv[6]) if len(sys.argv) > 6 else 2
    views = json.loads(sys.argv[7]) if len(sys.argv) > 7 else None
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []
        ctx = await b.new_context(viewport={'width':W,'height':H}, device_scale_factor=1)
        pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        await pg.add_init_script(FF)
        await pg.goto('file://' + url); await pg.wait_for_selector('[data-act=intro]'); await pg.click('[data-act=intro]'); await pg.wait_for_timeout(500)
        await pg.evaluate("() => { const S = window.__S(), s = S.SAVE; s.stage = 2; s.squads = [{key:'ALPHA',type:'rifle'},{key:'DELTA',type:'marks'}]; S.fleetInit(); }")
        await pg.evaluate("k => { const S = window.__S(); const c = { id: 990, kind: k }; S.SAVE.contracts.push(c); S.startMission(c, ['ALPHA','DELTA'], 'mule'); }", kind)
        await pg.wait_for_selector('#hud-top:not([hidden])', timeout=30000); await pg.wait_for_timeout(300)
        await pg.evaluate("() => { window.__S().G.noFog = true; }")
        await gt(pg, secs)
        await pg.evaluate("() => { for (const id of ['hud-top','hud-cmd','hud-pilot','cards','radio','banner','armhint','btn-air','minimap']) { const e = document.getElementById(id); if (e) e.style.visibility = 'hidden'; } }")
        if not views: views = [[None, None, None]]
        for i, v in enumerate(views):
            await pg.evaluate("v => { const S = window.__S(), sp = S.getSpec(); S.cam.x = v[0] ?? sp.w / 2; S.cam.y = v[1] ?? sp.h / 2; S.cam.z = v[2] ?? Math.min(innerWidth / sp.w, innerHeight / sp.h); }", v)
            await pg.wait_for_timeout(150); await pg.evaluate("() => { const S = window.__S(); S.cam.z = S.cam.z; }")
            await gt(pg, 0.2)
            await pg.screenshot(path=f'shots/{tag}_{i}.png')
        await b.close(); print('ERRORS', errs or 'none')
asyncio.run(main())
