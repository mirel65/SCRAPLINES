import asyncio, sys, json, os
from playwright.async_api import async_playwright
# base26_trucks: walk the base, follow the motor pool trucks; frames of a truck turning, backing into B3, and leaving.
# Also checks every 0.25 s that the two trucks never come closer than 64 px and never leave the cave floor inside.
FF = "(() => { let now = 0; window.requestAnimationFrame = cb => setTimeout(() => { now += 50; cb(now); }, 0); performance.now = () => now; })();"
async def main():
    url = sys.argv[1]
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []
        ctx = await b.new_context(viewport={'width': 900, 'height': 640}, device_scale_factor=1)
        pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.add_init_script(FF)
        await pg.goto('file://' + url); await pg.wait_for_selector('[data-act=intro]'); await pg.click('[data-act=intro]'); await pg.wait_for_timeout(400)
        await pg.click('[data-skip]'); await pg.wait_for_selector('[data-act=hq]'); await pg.click('[data-act=hq]'); await pg.wait_for_timeout(400)
        base = os.environ.get('BASE') or '{"cmd":5,"motor":2,"walls":3,"barracks":4,"hangar":2,"mine":3,"med":2,"comms":2,"defense":4,"refinery":2,"depot":1,"quarters":1,"airship":2,"armory":2,"power":2,"training":2,"garage":1,"pad":2,"wyard":1}'
        await pg.evaluate("b => { const S = window.__S(), s = S.SAVE; Object.assign(s.base, JSON.parse(b)); s.squads = [{key:'ALPHA',type:'rifle'}]; S.fleetInit && S.fleetInit(); }", base)
        await pg.evaluate("() => window.__S().startTour(null)")
        await pg.wait_for_selector('#hud-top:not([hidden])', timeout=30000)
        await pg.evaluate("() => { document.querySelectorAll('#hud-top, #radio, #minimap, #cards, #team, #btn-rockets, #btn-hold, #btn-frag, #btn-pause, #btn-pilot, #banner').forEach(e => e.style.visibility = 'hidden'); }")
        await pg.evaluate("() => window.__S().ev('setZoom = z => { cam.z = z; }')")
        S = "window.__S()"
        # fast-forward: put truck 0 just above the hall entrance
        await pg.evaluate(f"() => {{ const S = {S}, ms = S.G.ms, P = ms.trucks[0].path; ms.trucks[0].d = P.hall[0] - 160; ms.trucks[0].si = 0; ms.trucks[0].wait = 0; ms.trucks[1].d = P.hall[1] + 300; ms.trucks[1].si = P.stops.length; }}")
        mind, offc, shots, t0 = 1e9, 0, 0, await pg.evaluate(f"() => {S}.G.t")
        marks = [float(v) for v in os.environ.get('MARKS', '6,10,14,17,20,23,26,29,32,35,38,41,44,47,50').split(',')]
        log = []
        while True:
            t = await pg.evaluate(f"() => {S}.G.t") - t0
            st = await pg.evaluate(f"() => {{ const S = {S}, o = S.ev('BOFF'); return S.G.ms.trucks.map(tr => {{ const p = S.ev('truckPos')(tr); return {{ x: p.x, y: p.y, a: p.a, d: tr.d, w: tr.wait, clr: S.caveClr(p.x + o.x, p.y + o.y) }}; }}); }}")
            d = ((st[0]['x'] - st[1]['x']) ** 2 + (st[0]['y'] - st[1]['y']) ** 2) ** 0.5; mind = min(mind, d)
            for s in st:
                if s['y'] > 1210 and s['clr'] < 11: offc += 1
            log.append((round(t, 2), round(st[0]['x']), round(st[0]['y']), round(st[0]['a'], 2), round(st[0]['w'], 1)))
            if shots < len(marks) and t >= marks[shots]:
                await pg.evaluate(f"() => {{ const S = {S}, o = S.ev('BOFF'); S.cam.x = 1030 + o.x; S.cam.y = 1268 + o.y; S.setZoom(2.0); }}")
                await pg.wait_for_timeout(60); await pg.screenshot(path=f'shots/v26_base_truck_{shots}.png'); shots += 1
            if t > 56: break
            await pg.wait_for_timeout(40)
        json.dump(log, open('shots/v26_base_trucklog.json', 'w'))
        print('min truck distance', round(mind), '| samples off the cave floor', offc, '| ERRORS', errs or 'none')
        await b.close()
asyncio.run(main())
