import asyncio, sys, json
from playwright.async_api import async_playwright
FF = "(() => { let now = 0; window.requestAnimationFrame = cb => setTimeout(() => { now += 50; cb(now); }, 0); performance.now = () => now; })();"
async def gt(pg, secs):
    t0 = await pg.evaluate("() => window.__S().G.t")
    while await pg.evaluate("() => window.__S().G.t") < t0 + secs: await pg.wait_for_timeout(15)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []
        ctx = await b.new_context(viewport={'width':390,'height':844}, device_scale_factor=1, has_touch=True, is_mobile=True)
        pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.add_init_script(FF)
        await pg.goto('file://' + sys.argv[1]); await pg.wait_for_selector('[data-act=intro]'); await pg.click('[data-act=intro]'); await pg.wait_for_timeout(500)
        await pg.click('[data-skip]'); await pg.wait_for_selector('[data-act=hq]'); await pg.click('[data-act=hq]'); await pg.wait_for_timeout(600)
        for veh in ['apc', 'gun']:
            await pg.evaluate("() => { const S = window.__S(), s = S.SAVE; Object.assign(s.base, { cmd: 4, garage: 1, hangar: 2, pad: 2, barracks: 3 }); s.squads = [{key:'ALPHA',type:'rifle'}]; S.fleetInit(); s.vehicles = { apc: { owned: true, ready: 0 }, gun: { owned: true, ready: 0 } }; S.openHQ(); }")
            await pg.evaluate("v => { const S = window.__S(), c = { id: ++S.SAVE.seq, kind: 'hunt', pay: 1 }; S.SAVE.contracts.push(c); S.startMission(c, ['ALPHA'], 'mule', v); }", veh)
            await pg.wait_for_selector('#hud-top:not([hidden])', timeout=30000); await gt(pg, 0.3)
            for name, dx, dy in [('ahead', 0, -200), ('behind-close', 0, 90), ('side-close', 80, 0), ('behind-far', 30, 260)]:
                r = await pg.evaluate(f"() => {{ const G = window.__S().G, q = G.squads.find(s => s.veh), v = q.members[0]; const c = Math.cos(v.face), s = Math.sin(v.face); const tx = v.x + c * (-1 * ({dy})) - s * ({dx}), ty = v.y + s * (-1 * ({dy})) + c * ({dx}); q.order = {{ type: 'hold', x: tx, y: ty }}; window.__tg = [tx, ty]; window.__p0 = [v.x, v.y, v.face]; return [Math.round(v.x), Math.round(v.y), +v.face.toFixed(2)]; }}")
                ts = []
                for i in range(16):
                    await gt(pg, 1)
                    d = await pg.evaluate("() => { const v = window.__S().G.squads.find(s => s.veh).members[0]; return Math.round(Math.hypot(v.x - window.__tg[0], v.y - window.__tg[1])); }")
                    ts.append(d)
                    if d <= 14: break
                print(veh, name, 'start', r, 'dist per s', ts)
            await pg.evaluate("() => { window.__S().endGame(false); }"); await pg.wait_for_timeout(300)
            await pg.evaluate("() => window.__S().openHQ()"); await pg.wait_for_timeout(300)
        await b.close(); print('ERRORS', errs or 'none')
asyncio.run(main())
