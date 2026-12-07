import asyncio, sys, os, json
from playwright.async_api import async_playwright
# V26: order the walker (or a squad) from where it starts in a base walk to a target and print its track every second
FF = "(() => { let now = 0; window.requestAnimationFrame = cb => setTimeout(() => { now += 50; cb(now); }, 0); performance.now = () => now; })();"
async def main():
    url, model, tx, ty = sys.argv[1], sys.argv[2], float(sys.argv[3]), float(sys.argv[4]); base = os.environ.get('BASE')
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []
        ctx = await b.new_context(viewport={'width': 900, 'height': 640}); pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.add_init_script(FF); await pg.goto('file://' + url)
        await pg.wait_for_selector('[data-act=intro]'); await pg.click('[data-act=intro]'); await pg.wait_for_timeout(300)
        await pg.click('[data-skip]'); await pg.wait_for_selector('[data-act=hq]'); await pg.click('[data-act=hq]'); await pg.wait_for_timeout(300)
        await pg.evaluate("([b, m]) => { const S = window.__S(), s = S.SAVE; if (b) Object.assign(s.base, JSON.parse(b)); s.squads = [{key:'ALPHA',type:'rifle'}]; S.fleetInit && S.fleetInit(); for (const k in s.walkers) s.walkers[k].owned = true; S.ev(`defaultWalker = () => '${m}'`); }", [base, model])
        await pg.evaluate("() => window.__S().startTour(null)")
        await pg.wait_for_selector('#hud-top:not([hidden])', timeout=30000)
        o = await pg.evaluate("() => window.__S().ev('BOFF')")
        who = os.environ.get('WHO', 'mech')
        await pg.evaluate("([x, y, w]) => { const S = window.__S(); if (w === 'mech') S.G.mech.order = { type: 'hold', x, y }; else S.G.squads[0].members.forEach(s => s.order = { type: 'hold', x, y }); }", [tx + o['x'], ty + o['y'], who])
        t0 = await pg.evaluate("() => window.__S().G.t"); last = None
        while True:
            st = await pg.evaluate("w => { const S = window.__S(), m = w === 'mech' ? S.G.mech : S.G.squads[0].members[0]; return [m.x, m.y, S.G.t, m.model || 'sq']; }", who)
            x, y = st[0] - o['x'], st[1] - o['y']
            if last is None or st[2] - last >= 1: print(f't {st[2]-t0:5.1f}  {x:6.0f} {y:6.0f}  {st[3]}'); last = st[2]
            if ((x - tx) ** 2 + (y - ty) ** 2) ** 0.5 < 30: print('REACHED', round(st[2] - t0, 1)); break
            if st[2] - t0 > float(os.environ.get('T', 40)): print('NOT REACHED'); break
            await pg.wait_for_timeout(30)
        await b.close(); print('ERRORS', errs or 'none')
asyncio.run(main())
