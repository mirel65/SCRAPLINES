import asyncio, sys, os
from playwright.async_api import async_playwright
# base25_gatepass: walk the base and send the walker and a squad out through each side gate to the jungle and back in.
FF = "(() => { let now = 0; window.requestAnimationFrame = cb => setTimeout(() => { now += 50; cb(now); }, 0); performance.now = () => now; })();"
async def main():
    url = sys.argv[1]; base = os.environ.get('BASE')
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []
        ctx = await b.new_context(viewport={'width': 900, 'height': 640}, device_scale_factor=1)
        pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.add_init_script(FF); await pg.goto('file://' + url)
        await pg.wait_for_selector('[data-act=intro]'); await pg.click('[data-act=intro]'); await pg.wait_for_timeout(300)
        await pg.click('[data-skip]'); await pg.wait_for_selector('[data-act=hq]'); await pg.click('[data-act=hq]'); await pg.wait_for_timeout(300)
        await pg.evaluate("b => { const S = window.__S(), s = S.SAVE; Object.assign(s.base, JSON.parse(b)); s.squads = [{key:'ALPHA',type:'rifle'}]; S.fleetInit && S.fleetInit(); }", base)
        await pg.evaluate("() => window.__S().startTour(null)")
        await pg.wait_for_selector('#hud-top:not([hidden])', timeout=30000)
        g = await pg.evaluate("() => { const S = window.__S(), o = S.ev('BOFF'), b = S.ev('wallBox()'), y = S.ev('gateY()'); return { o, x0: b.x0, x1: b.x1, y }; }")
        o, y = g['o'], g['y']
        for side, xw, sx in (('W', g['x0'], 1), ('E', g['x1'], -1)):
            inside, outside = (xw + sx * 150, y + 40), (xw - sx * 170, y - 30)
            await pg.evaluate("([x, y]) => { const S = window.__S(), m = S.G.mech, sq = S.G.squads[0]; m.x = x; m.y = y; m.order = { type: 'hold', x, y }; sq.members.forEach((s, i) => { s.x = x + 30 + (i % 2) * 10; s.y = y + 30 + i * 6; }); S.G.sel.add(sq); }", [inside[0] + o['x'], inside[1] + o['y']])
            for name, (tx, ty) in ((side + ' out', outside), (side + ' in', inside)):
                await pg.evaluate("([x, y]) => { const S = window.__S(); S.G.mech.order = { type: 'hold', x, y }; S.G.squads[0].order = { type: 'hold', x: x + 30, y: y + 30 }; }", [tx + o['x'], ty + o['y']])
                t0 = await pg.evaluate("() => window.__S().G.t"); res = None
                while True:
                    st = await pg.evaluate("([x, y]) => { const S = window.__S(), m = S.G.mech, sq = S.G.squads[0], ms = sq.members.filter(s => !s.dead); const cx = ms.reduce((a, s) => a + s.x, 0) / ms.length, cy = ms.reduce((a, s) => a + s.y, 0) / ms.length; return [Math.hypot(m.x - x, m.y - y), Math.hypot(cx - x - 30, cy - y - 30), S.G.t]; }", [tx + o['x'], ty + o['y']])
                    if st[0] < 40 and st[1] < 50: res = f'both arrived in {st[2] - t0:.0f}s'; break
                    if st[2] - t0 > 60: res = f'TIMEOUT mech {st[0]:.0f} px off, squad {st[1]:.0f} px off'; break
                    await pg.wait_for_timeout(40)
                print(f'{name:6} {res}')
        await b.close(); print('ERRORS', errs or 'none')
asyncio.run(main())
