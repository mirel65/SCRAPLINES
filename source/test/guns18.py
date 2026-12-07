import asyncio, sys
from playwright.async_api import async_playwright
FF = "(() => { let now = 0; window.requestAnimationFrame = cb => setTimeout(() => { now += 50; cb(now); }, 0); performance.now = () => now; })();"
async def gt(pg, secs):
    t0 = await pg.evaluate("() => window.__S().G.t")
    while await pg.evaluate("() => window.__S().G.t") < t0 + secs: await pg.wait_for_timeout(20)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []
        ctx = await b.new_context(viewport={'width':390,'height':844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.add_init_script(FF)
        await pg.goto('file://' + sys.argv[1]); await pg.wait_for_selector('[data-act=intro]'); await pg.click('[data-act=intro]'); await pg.wait_for_timeout(500)
        await pg.click('[data-skip]'); await pg.wait_for_selector('[data-act=hq]'); await pg.click('[data-act=hq]'); await pg.wait_for_timeout(600)
        await pg.evaluate("() => { const S = window.__S(), s = S.SAVE; s.base.garage = 1; s.base.cmd = 3; S.fleetInit(); s.walkers.jackrabbit = { owned: true, ready: 0 }; const c = { id: ++s.seq, kind: 'hunt' }; s.contracts.push(c); S.startMission(c, ['ALPHA'], 'jackrabbit'); }")
        await pg.wait_for_selector('#hud-top:not([hidden])', timeout=20000); await gt(pg, 0.5)
        await pg.evaluate("""() => { const S = window.__S(), G = S.G, m = G.mech; G.noFog = true; const n = G.ents.find(e => e.team === 'n' && !e.dead);
          n.x = m.x + 260; n.y = m.y - 30; n.speed = 0; n.parked = true; n.alert = true; window.__T = n; m.order = { type: 'attack', target: n }; window.__offs = []; const patch = arr => { arr.push = function (o) { if (o.type === 'flash' && o.r < 10) { const dx = o.x - m.x, dy = o.y - m.y, ca = Math.cos(m.aim), sa = Math.sin(m.aim); window.__offs.push([Math.round(dx * ca + dy * sa), Math.round(-dx * sa + dy * ca)]); } return Array.prototype.push.call(this, o); }; return arr; }; let _fx = patch(G.fx); Object.defineProperty(G, 'fx', { configurable: true, get() { return _fx; }, set(v) { _fx = patch(v); } });
          S.cam.x = m.x + 40; S.cam.y = m.y; S.setZoom(S.defaultZoom() * 2.6); }""")
        for i in range(30):
            await gt(pg, 0.05)
            await pg.evaluate("""() => { const G = window.__S().G, m = G.mech; window.__T.hp = window.__T.maxHp; }""")
            if i in (12, 13): await pg.screenshot(path=f'shots/v15_guns{i}.png')
        print('dbg', await pg.evaluate("() => { const G = window.__S().G, m = G.mech, n = window.__T; return [n.kind, Math.round(n.x - m.x), Math.round(n.y - m.y), n.dead, m.order && m.order.type, m.ammo, G.bullets.length, G.rounds, m.cd, G.mode]; }"))
        print('offsets', await pg.evaluate("() => window.__offs.slice(0, 12)"))
        await b.close(); print('ERRORS', errs or 'none')
asyncio.run(main())
