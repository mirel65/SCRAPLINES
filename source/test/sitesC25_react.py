import asyncio, sys, json, os
from playwright.async_api import async_playwright
# sitesC25_react: as sites25_view.py, but waits until attackers are inside the site's threat radius. One site, walked in tour mode (or a mission), screenshotted at the given views. Fog off, HUD hidden, no zoom limits.
#   python3 sites25_view.py page25.html <site> <state: max|fresh|mid|ruins> <tag> '[[x, y, zoom], ...]' [mode: tour|defend|retake] [secs]
# GRID=1 draws a 50 px map grid over each view (for placing things). W/H env set the viewport (default 1000 x 820).
FF = "(() => { let now = 0; window.requestAnimationFrame = cb => setTimeout(() => { now += 50; cb(now); }, 0); performance.now = () => now; })();"
STATES = {'max': {'status': 'owned', 'drill': 3, 'turrets': 2, 'sandbags': 1, 'floods': 1, 'fence': 1},
          'mid': {'status': 'owned', 'drill': 2, 'turrets': 1, 'sandbags': 1, 'floods': 0, 'fence': 1},
          'fresh': {'status': 'owned', 'drill': 1, 'turrets': 0, 'sandbags': 0, 'floods': 0, 'fence': 0},
          'ruins': {'status': 'overrun', 'drill': 2, 'turrets': 1, 'sandbags': 1, 'floods': 1, 'fence': 1}}
async def gt(pg, secs):
    t0 = await pg.evaluate("() => window.__S().G.t")
    while await pg.evaluate("() => window.__S().G.t") < t0 + secs: await pg.wait_for_timeout(20)
async def main():
    url, sid, state, tag = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4]
    views = json.loads(sys.argv[5]) if len(sys.argv) > 5 else [[None, None, None]]
    mode = sys.argv[6] if len(sys.argv) > 6 else 'tour'
    secs = float(sys.argv[7]) if len(sys.argv) > 7 else 1.5
    W, H = int(os.environ.get('W', 1000)), int(os.environ.get('H', 820))
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []
        ctx = await b.new_context(viewport={'width': W, 'height': H}, device_scale_factor=1)
        pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        await pg.add_init_script(FF)
        await pg.goto('file://' + url); await pg.wait_for_selector('[data-act=intro]'); await pg.click('[data-act=intro]'); await pg.wait_for_timeout(400)
        await pg.click('[data-skip]'); await pg.wait_for_selector('[data-act=hq]'); await pg.click('[data-act=hq]'); await pg.wait_for_timeout(400)
        await pg.evaluate("([id, st]) => { const S = window.__S(), s = S.SAVE; s.stage = 2; s.base.cmd = 5; s.squads = [{key:'ALPHA',type:'rifle'},{key:'DELTA',type:'marks'}]; s.sites[id] = st; }", [sid, STATES[state]])
        if mode == 'tour':
            await pg.evaluate("id => window.__S().startTour(id)", sid)
        else:
            await pg.evaluate("([k, id]) => { const S = window.__S(); const c = { id: 990, kind: k, site: id, deadline: 99 }; S.SAVE.contracts.push(c); S.startMission(c, [{key:'ALPHA',type:'rifle'},{key:'DELTA',type:'marks'}], 'mule'); }", [mode, sid])
        await pg.wait_for_selector('#hud-top:not([hidden])', timeout=30000); await pg.wait_for_timeout(300); await gt(pg, secs)
        for _ in range(4000):
            th = await pg.evaluate("() => { const G = window.__S().G; return !!(G.ms && G.ms.life && G.ms.life.threat); }")
            if th: break
            await gt(pg, 1)
        await gt(pg, 6)
        print('threat at', await pg.evaluate("() => window.__S().G.t"))
        await pg.evaluate("() => { for (const id of ['hud-top','hud-bot','radio','minimap','banner']) { const e = document.getElementById(id); if (e) e.style.visibility = 'hidden'; } document.querySelectorAll('#hud-cmd, #hud-pilot, .hud, #radio, #banner').forEach(e => e.style.visibility = 'hidden'); }")
        await pg.evaluate("() => window.__S().ev('setZoom = z => { cam.z = z; }')")
        for i, (x, y, z) in enumerate(views):
            await pg.evaluate("v => { const S = window.__S(); S.G.noFog = true; const sp = S.getSpec(), L = S.G.ms.L; S.cam.x = v[0] ?? (L ? L.fence.cx : sp.w / 2); S.cam.y = v[1] ?? (L ? L.fence.cy : sp.h / 2); S.setZoom(v[2] ?? 0.9); }", [x, y, z])
            if os.environ.get('GRID'):
                await pg.evaluate("() => { const S = window.__S(), cv = document.createElement('canvas'), W = innerWidth, H = innerHeight; cv.width = W; cv.height = H; cv.id = 'gridov'; Object.assign(cv.style, { position: 'fixed', left: 0, top: 0, pointerEvents: 'none', zIndex: 9999 }); const g = cv.getContext('2d'); const c = S.cam, z = c.z; g.font = '11px monospace'; for (let bx = Math.floor((c.x - W / 2 / z) / 50) * 50; bx < c.x + W / 2 / z; bx += 50) { const sx = (bx - c.x) * z + W / 2; g.strokeStyle = bx % 100 ? 'rgba(255,255,0,.12)' : 'rgba(255,255,0,.35)'; g.beginPath(); g.moveTo(sx, 0); g.lineTo(sx, H); g.stroke(); if (bx % 100 === 0) { g.fillStyle = '#ff0'; g.fillText(bx, sx + 2, 12); } } for (let by = Math.floor((c.y - H / 2 / z) / 50) * 50; by < c.y + H / 2 / z; by += 50) { const sy = (by - c.y) * z + H / 2; g.strokeStyle = by % 100 ? 'rgba(255,255,0,.12)' : 'rgba(255,255,0,.35)'; g.beginPath(); g.moveTo(0, sy); g.lineTo(W, sy); g.stroke(); if (by % 100 === 0) { g.fillStyle = '#ff0'; g.fillText(by, 2, sy - 2); } } document.getElementById('gridov') && document.getElementById('gridov').remove(); document.body.appendChild(cv); }")
            await gt(pg, 0.3); await pg.screenshot(path=f'shots/{tag}_{i}.png')
        await b.close(); print('ERRORS', errs or 'none')
asyncio.run(main())
