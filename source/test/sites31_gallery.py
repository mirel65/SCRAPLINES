import asyncio, sys, json
from playwright.async_api import async_playwright
# every site owned and upgraded to the max (drill 3, two extra turrets, sandbags, floodlights, wire fence), walked in
# tour mode and framed on the site's own fence (V31: each site has its own layout); one screenshot per site.
#   python3 sites31_gallery.py page31.html [max|fresh] [ids]   -> shots/v31_site_<state>_<id>.png
FF = "(() => { let now = 0; window.requestAnimationFrame = cb => setTimeout(() => { now += 50; cb(now); }, 0); performance.now = () => now; })();"
async def gt(pg, secs):
    t0 = await pg.evaluate("() => window.__S().G.t")
    while await pg.evaluate("() => window.__S().G.t") < t0 + secs: await pg.wait_for_timeout(20)
async def main():
    url = sys.argv[1]; W, H = 1000, 820
    state = sys.argv[2] if len(sys.argv) > 2 else 'max'
    ST = {'max': "{ status: 'owned', drill: 3, turrets: 2, sandbags: 1, floods: 1, fence: 1 }", 'fresh': "{ status: 'owned', drill: 1, turrets: 0, sandbags: 0, floods: 0, fence: 0 }"}[state]
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []
        ctx = await b.new_context(viewport={'width': W, 'height': H}, device_scale_factor=1)
        pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.add_init_script(FF)
        await pg.goto('file://' + url); await pg.wait_for_selector('[data-act=intro]'); await pg.click('[data-act=intro]'); await pg.wait_for_timeout(400)
        await pg.click('[data-skip]'); await pg.wait_for_selector('[data-act=hq]'); await pg.click('[data-act=hq]'); await pg.wait_for_timeout(400)
        ids = await pg.evaluate("() => { const S = window.__S(), s = S.SAVE; s.stage = 2; s.base.cmd = 5; s.squads = [{key:'ALPHA',type:'rifle'},{key:'DELTA',type:'marks'}]; for (const id in s.sites) s.sites[id] = " + ST + "; return Object.keys(s.sites); }")
        names = await pg.evaluate("() => Object.fromEntries(window.__S().ev('SITES').map(s => [s.id, s.name]))")
        out = []
        if len(sys.argv) > 3: ids = sys.argv[3].split(',')
        for sid in ids:
            await pg.evaluate("id => window.__S().startTour(id)", sid)
            await pg.wait_for_selector('#hud-top:not([hidden])', timeout=30000); await pg.wait_for_timeout(300); await gt(pg, 1.5)
            await pg.evaluate("() => { for (const id of ['hud-top','hud-bot','radio','minimap','banner']) { const e = document.getElementById(id); if (e) e.style.visibility = 'hidden'; } document.querySelectorAll('#hud-cmd, #hud-pilot, .hud, #radio, #banner').forEach(e => e.style.visibility = 'hidden'); }")
            await pg.evaluate("() => { const S = window.__S(), G = S.G, F = G.ms.L.fence; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (let k = 0; k < 72; k++) { const a = k / 72 * Math.PI * 2, r = F.Rf ? F.Rf(a) : F.R, x = F.cx + Math.cos(a) * r, y = F.cy + Math.sin(a) * r; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } S.ev('setZoom = z => { cam.z = z; }'); S.cam.x = (x0 + x1) / 2; S.cam.y = (y0 + y1) / 2; S.setZoom(Math.min(innerWidth / (x1 - x0 + 160), innerHeight / (y1 - y0 + 160))); }")
            await gt(pg, 0.3)
            await pg.screenshot(path=f'shots/v31_site_{state}_{sid}.png'); out.append((sid, names[sid]))
            await pg.evaluate("() => { document.querySelectorAll('#hud-cmd, #hud-pilot, .hud, #radio, #banner').forEach(e => e.style.visibility = ''); for (const id of ['hud-top','hud-bot','radio','minimap','banner']) { const e = document.getElementById(id); if (e) e.style.visibility = ''; } }")
            await pg.click('#btn-pause'); await pg.click('[data-act=leave]'); await pg.wait_for_selector('#hq:not([hidden])'); await pg.wait_for_timeout(300)
            print('shot', sid, names[sid])
        json.dump(out, open(f'shots/v31_sites_{state}.json', 'w'))
        await b.close(); print('ERRORS', errs or 'none')
asyncio.run(main())
