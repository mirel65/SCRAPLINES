import asyncio, sys, json
from playwright.async_api import async_playwright
# every site owned and upgraded to the max (drill 3, two extra turrets, sandbags, floodlights, wire fence), walked in
# tour mode and framed on the site's compound; one screenshot per site
FF = "(() => { let now = 0; window.requestAnimationFrame = cb => setTimeout(() => { now += 50; cb(now); }, 0); performance.now = () => now; })();"
async def gt(pg, secs):
    t0 = await pg.evaluate("() => window.__S().G.t")
    while await pg.evaluate("() => window.__S().G.t") < t0 + secs: await pg.wait_for_timeout(20)
async def main():
    url = sys.argv[1]; W, H = 1000, 820
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []
        ctx = await b.new_context(viewport={'width': W, 'height': H}, device_scale_factor=1)
        pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.add_init_script(FF)
        await pg.goto('file://' + url); await pg.wait_for_selector('[data-act=intro]'); await pg.click('[data-act=intro]'); await pg.wait_for_timeout(400)
        await pg.click('[data-skip]'); await pg.wait_for_selector('[data-act=hq]'); await pg.click('[data-act=hq]'); await pg.wait_for_timeout(400)
        ids = await pg.evaluate("() => { const S = window.__S(), s = S.SAVE; s.stage = 2; s.base.cmd = 5; s.squads = [{key:'ALPHA',type:'rifle'},{key:'DELTA',type:'marks'}]; for (const id in s.sites) s.sites[id] = { status: 'owned', drill: 3, turrets: 2, sandbags: 1, floods: 1, fence: 1 }; return Object.keys(s.sites); }")
        names = await pg.evaluate("() => Object.fromEntries(window.__S().ev('SITES').map(s => [s.id, s.name]))")
        out = []
        for sid in ids:
            await pg.evaluate("id => window.__S().startTour(id)", sid)
            await pg.wait_for_selector('#hud-top:not([hidden])', timeout=30000); await pg.wait_for_timeout(300); await gt(pg, 1.5)
            await pg.evaluate("() => { for (const id of ['hud-top','hud-bot','radio','minimap','banner']) { const e = document.getElementById(id); if (e) e.style.visibility = 'hidden'; } document.querySelectorAll('#hud-cmd, #hud-pilot, .hud, #radio, #banner').forEach(e => e.style.visibility = 'hidden'); }")
            await pg.evaluate("() => { const S = window.__S(), G = S.G, r = G.ms.rig, rg = (G.rings || []).find(q => q.team === 'p'), c = rg && rg.cx ? { x: rg.cx, y: rg.cy } : r; S.ev('setZoom = z => { cam.z = z; }'); S.cam.x = c.x; S.cam.y = c.y + 10; S.setZoom(0.9); }")
            await gt(pg, 0.3)
            await pg.screenshot(path=f'shots/v24_site_{sid}.png'); out.append((sid, names[sid]))
            await pg.evaluate("() => { document.querySelectorAll('#hud-cmd, #hud-pilot, .hud, #radio, #banner').forEach(e => e.style.visibility = ''); for (const id of ['hud-top','hud-bot','radio','minimap','banner']) { const e = document.getElementById(id); if (e) e.style.visibility = ''; } }")
            await pg.click('#btn-pause'); await pg.click('[data-act=leave]'); await pg.wait_for_selector('#hq:not([hidden])'); await pg.wait_for_timeout(300)
            print('shot', sid, names[sid])
        json.dump(out, open('shots/v24_sites.json', 'w'))
        await b.close(); print('ERRORS', errs or 'none')
asyncio.run(main())
