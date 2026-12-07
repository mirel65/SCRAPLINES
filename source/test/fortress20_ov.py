import asyncio, sys, json
from playwright.async_api import async_playwright
# Drumhold overview: the whole map at a fixed zoom (cam.z set directly, past the game's zoom clamp), then close-ups
FF = "(() => { let now = 0; window.requestAnimationFrame = cb => setTimeout(() => { now += 50; cb(now); }, 0); performance.now = () => now; })();"
async def gt(pg, secs):
    t0 = await pg.evaluate("() => window.__S().G.t")
    while await pg.evaluate("() => window.__S().G.t") < t0 + secs: await pg.wait_for_timeout(20)
async def main():
    url, tag = sys.argv[1], sys.argv[2]
    views = json.loads(sys.argv[3]) if len(sys.argv) > 3 else [[1200, 1500, 0.5]]
    W, H = (int(sys.argv[4]), int(sys.argv[5])) if len(sys.argv) > 5 else (1200, 1500)
    t_at = float(sys.argv[6]) if len(sys.argv) > 6 else 1
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []
        ctx = await b.new_context(viewport={'width': W, 'height': H}, device_scale_factor=1)
        pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        await pg.add_init_script(FF)
        await pg.goto('file://' + url); await pg.wait_for_selector('[data-act=intro]'); await pg.click('[data-act=intro]'); await pg.wait_for_timeout(500)
        await pg.evaluate("() => { const S = window.__S(), s = S.SAVE; s.stage = 2; s.squads = [{key:'ALPHA',type:'rifle'},{key:'DELTA',type:'marks'},{key:'ECHO',type:'breach'}]; S.fleetInit(); const c = { id: 990, kind: 'warhold' }; s.contracts.push(c); S.startMission(c, ['ALPHA','DELTA','ECHO'], 'mule'); }")
        await pg.wait_for_selector('#hud-top:not([hidden])', timeout=30000); await pg.wait_for_timeout(300)
        await gt(pg, t_at)
        await pg.evaluate("() => { for (const e of document.querySelectorAll('body *')) { if (e.tagName === 'CANVAS' || e.querySelector('canvas')) continue; const p = getComputedStyle(e).position; if (p === 'fixed' || p === 'absolute') e.style.visibility = 'hidden'; } }")
        for i, (x, y, z) in enumerate(views):
            await pg.evaluate("v => { const S = window.__S(); S.G.noFog = true; S.cam.x = v[0]; S.cam.y = v[1]; S.cam.z = v[2]; }", [x, y, z])
            await gt(pg, 0.15)
            await pg.evaluate("v => { const S = window.__S(); S.cam.x = v[0]; S.cam.y = v[1]; S.cam.z = v[2]; }", [x, y, z])
            await pg.wait_for_timeout(120)
            await pg.screenshot(path=f'shots/{tag}_{i}.png')
        await b.close(); print('ERRORS', errs or 'none')
asyncio.run(main())
