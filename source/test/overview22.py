import asyncio, sys, json, os
from playwright.async_api import async_playwright
# whole-map overview of a mission or the base: big viewport, fog off, HUD hidden
FF = "(() => { let now = 0; window.requestAnimationFrame = cb => setTimeout(() => { now += 50; cb(now); }, 0); performance.now = () => now; })();"
async def gt(pg, secs):
    t0 = await pg.evaluate("() => window.__S().G.t")
    while await pg.evaluate("() => window.__S().G.t") < t0 + secs: await pg.wait_for_timeout(20)
async def main():
    url, tag = sys.argv[1], sys.argv[2]
    kind = sys.argv[3] if len(sys.argv) > 3 else 'base'
    W, H = int(sys.argv[4]) if len(sys.argv) > 4 else 1400, int(sys.argv[5]) if len(sys.argv) > 5 else 1200
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []
        ctx = await b.new_context(viewport={'width':W,'height':H}, device_scale_factor=1)
        pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        await pg.add_init_script(FF)
        await pg.goto('file://' + url); await pg.wait_for_selector('[data-act=intro]'); await pg.click('[data-act=intro]'); await pg.wait_for_timeout(500)
        await pg.click('[data-skip]'); await pg.wait_for_selector('[data-act=hq]'); await pg.click('[data-act=hq]'); await pg.wait_for_timeout(600)
        base = os.environ.get('BASE') or '{"cmd":5,"motor":2,"walls":3,"barracks":4,"hangar":2,"mine":3,"med":2,"comms":2,"defense":4,"refinery":2,"depot":1,"quarters":1,"airship":2,"armory":2,"power":2,"training":2,"garage":1,"pad":2,"wyard":1}'
        await pg.evaluate("b => { const S = window.__S(), s = S.SAVE; Object.assign(s.base, JSON.parse(b)); s.squads = [{key:'ALPHA',type:'rifle'},{key:'DELTA',type:'marks'}]; S.fleetInit && S.fleetInit(); for (const k in s.walkers) s.walkers[k].owned = true; s.ponies = [{ key: 'PONY1', ready: 0 }, { key: 'PONY2', ready: 0 }]; for (const k in (s.vehicles || {})) s.vehicles[k].owned = true; }", base)
        if kind == 'base':
            await pg.evaluate("() => window.__S().startTour(null)")
        elif kind == 'defbase':
            await pg.evaluate("() => { const S = window.__S(); const c = { id: 990, kind: 'base' }; S.SAVE.contracts.push(c); S.startMission(c, [{key:'ALPHA',type:'rifle'},{key:'DELTA',type:'marks'}], 'mule'); }")
        else:
            await pg.evaluate("k => { const S = window.__S(); const c = { id: 990, kind: k }; S.SAVE.contracts.push(c); S.startMission(c, [{key:'ALPHA',type:'rifle'},{key:'DELTA',type:'marks'}], 'mule'); }", kind)
        await pg.wait_for_selector('#hud-top:not([hidden])', timeout=30000); await pg.wait_for_timeout(500); await gt(pg, 2)
        await pg.evaluate("() => { for (const id of ['hud-top','hud-bot','radio','minimap']) { const e = document.getElementById(id); if (e) e.style.visibility = 'hidden'; } document.querySelectorAll('.hud, #hud-top, #hud-bot, #radio, .radio').forEach(e => e.style.visibility = 'hidden'); }")
        await pg.evaluate("() => window.__S().ev('setZoom = z => { cam.z = z; }')")   # no zoom limits: whole-map views
        views = json.loads(sys.argv[6]) if len(sys.argv) > 6 else [[None, None, None]]
        for i, (x, y, z) in enumerate(views):
            await pg.evaluate("v => { const S = window.__S(); S.G.noFog = true; const sp = S.getSpec(); S.cam.x = v[0] ?? sp.w / 2; S.cam.y = v[1] ?? sp.h / 2; S.setZoom(v[2] ?? Math.min(innerWidth / sp.w, innerHeight / sp.h)); }", [x, y, z])
            await gt(pg, 0.3); await pg.screenshot(path=f'shots/{tag}_{i}.png')
        await b.close(); print('ERRORS', errs or 'none')
asyncio.run(main())
