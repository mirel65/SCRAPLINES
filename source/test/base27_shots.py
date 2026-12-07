import asyncio, sys, os, json
from playwright.async_api import async_playwright
# base27_shots: the V27 base views for the before/after sheet. Run against a page and a tag prefix:
#   python3 base27_shots.py page.html v27_base_after       (or the V26 page with v27_base_before)
# views (base coordinates): fortress wall top, scrap wall top, the depot footprints at L5 and L4, the pitch (still and with
# a walker walking onto it), the water tower, the hangar crane over a walker
FF = "(() => { let now = 0; window.requestAnimationFrame = cb => setTimeout(() => { now += 50; cb(now); }, 0); performance.now = () => now; })();"
L5 = '{"cmd":5,"motor":2,"walls":3,"barracks":4,"hangar":2,"mine":3,"med":2,"comms":2,"defense":4,"refinery":2,"depot":1,"quarters":1,"airship":2,"armory":2,"power":2,"training":2,"garage":1,"pad":2,"wyard":1}'
L4 = '{"cmd":4,"motor":2,"walls":2,"barracks":4,"hangar":2,"mine":3,"med":2,"comms":2,"defense":4,"refinery":1,"depot":1,"quarters":0,"airship":2,"armory":2,"power":1,"training":2,"garage":1,"pad":2,"wyard":1}'
async def gt(pg, secs):
    t0 = await pg.evaluate("() => window.__S().G.t")
    while await pg.evaluate("() => window.__S().G.t") < t0 + secs: await pg.wait_for_timeout(20)
async def tour(b, url, base, walker):
    ctx = await b.new_context(viewport={'width': 640, 'height': 480}, device_scale_factor=2)
    pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    await pg.add_init_script(FF); await pg.goto('file://' + url)
    await pg.wait_for_selector('[data-act=intro]'); await pg.click('[data-act=intro]'); await pg.wait_for_timeout(300)
    await pg.click('[data-skip]'); await pg.wait_for_selector('[data-act=hq]'); await pg.click('[data-act=hq]'); await pg.wait_for_timeout(300)
    await pg.evaluate("([b, m]) => { const S = window.__S(), s = S.SAVE; Object.assign(s.base, JSON.parse(b)); s.squads = [{key:'ALPHA',type:'rifle'}]; S.fleetInit && S.fleetInit(); for (const k in s.walkers) s.walkers[k].owned = true; S.ev(`defaultWalker = () => '${m}'`); }", [base, walker])
    await pg.evaluate("() => window.__S().startTour(null)")
    await pg.wait_for_selector('#hud-top:not([hidden])', timeout=30000); await gt(pg, 6)
    await pg.evaluate("() => { document.querySelectorAll('.hud, #hud-top, #hud-bot, #radio, .radio, #minimap, #bottom, #squadbar, .squads, #btn-air, #orders, .orders, #banner, #hud-cmd, #cards, #hud-pilot, #armhint').forEach(e => e.style.visibility = 'hidden'); const S = window.__S(); S.ev('setZoom = z => { cam.z = z; }'); S.G.noFog = true; S.ev('centerOn = () => {}'); }")
    return ctx, pg, errs
async def view(pg, x, y, z, path):
    await pg.evaluate("v => { const S = window.__S(), o = S.ev('BOFF'); S.cam.x = v[0] + o.x; S.cam.y = v[1] + o.y; S.setZoom(v[2]); S.G.follow = false; }", [x, y, z])
    await gt(pg, 0.2); await pg.screenshot(path=path)
async def main():
    url, tag = sys.argv[1], sys.argv[2]; out = []
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx, pg, errs = await tour(b, url, L5, 'jackrabbit')
        await view(pg, 1000, 300, 2.2, f'shots/{tag}_fortress.png')
        await view(pg, 1330, 470, 1.7, f'shots/{tag}_track5.png')
        await view(pg, 1105, 480, 2.6, f'shots/{tag}_pitch.png')
        await view(pg, 1770, 460, 2.4, f'shots/{tag}_tower.png')
        # the walker walks onto the pitch: the players scatter
        await pg.evaluate("() => { const S = window.__S(), o = S.ev('BOFF'), m = S.G.mech; m.x = 1105 + o.x; m.y = 610 + o.y; m.order = { type: 'hold', x: 1105 + o.x, y: 480 + o.y }; }")
        await gt(pg, 2.2); await view(pg, 1105, 500, 2.4, f'shots/{tag}_pitch_walk1.png')
        await gt(pg, 1.6); await view(pg, 1105, 500, 2.4, f'shots/{tag}_pitch_walk2.png')
        # the crane over the walker: park the Jackrabbit under the bridge's run, wait for the bridge to pass over it
        await pg.evaluate("() => { const S = window.__S(), o = S.ev('BOFF'), m = S.G.mech, H = S.ev('MECH_HALL'); m.x = H.x + 18 + o.x; m.y = H.y + 20 + o.y; m.order = { type: 'hold', x: m.x, y: m.y }; m.face = m.aim = Math.PI; }")
        tt = await pg.evaluate("() => window.__S().G.t")
        # the bridge is at x = 18 + sin(t*0.16)*62 off centre: wait for it to be near 0 (the walker's x)
        import math
        k = math.ceil(tt * 0.16 / math.pi); target = k * math.pi / 0.16
        await gt(pg, max(0.1, target - tt)); await view(pg, 1355, 1285, 2.6, f'shots/{tag}_crane.png')
        await ctx.close()
        ctx, pg, errs2 = await tour(b, url, L4, 'mule')
        await view(pg, 1200, 470, 1.4, f'shots/{tag}_track4.png')
        await view(pg, 760, 410, 2.4, f'shots/{tag}_scrap.png')
        await ctx.close()
        await b.close(); print('ERRORS', (errs + errs2) or 'none')
asyncio.run(main())
