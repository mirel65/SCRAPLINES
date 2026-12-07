import asyncio, sys
from playwright.async_api import async_playwright
# in-mission looks at the Hussard: walking out of the depot (tour), cannons firing, a heavy rocket salvo landing
FF = "(() => { let now = 0; window.requestAnimationFrame = cb => setTimeout(() => { now += 50; cb(now); }, 0); performance.now = () => now; })();"
async def gt(pg, secs):
    t0 = await pg.evaluate("() => window.__S().G.t")
    while await pg.evaluate("() => window.__S().G.t") < t0 + secs: await pg.wait_for_timeout(15)
SETUP = "() => { const S = window.__S(), s = S.SAVE; s.stage = 2; Object.assign(s.base, { cmd: 5, motor: 2, walls: 3, barracks: 4, hangar: 2, mine: 3, med: 2, comms: 2, defense: 4, refinery: 2, depot: 1, quarters: 1, airship: 2, armory: 2, power: 2, training: 2, garage: 1, pad: 2, wyard: 1 }); s.squads = [{key:'ALPHA',type:'rifle'},{key:'DELTA',type:'marks'}]; S.fleetInit(); for (const k in s.walkers) s.walkers[k].owned = true; }"
HIDE = "() => { for (const id of ['hud-top','hud-bot','radio','hud-cmd','btn-air','armhint']) { const e = document.getElementById(id); if (e) e.style.visibility = 'hidden'; } document.querySelectorAll('#radio, .radio').forEach(e => e.style.visibility = 'hidden'); }"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []
        ctx = await b.new_context(viewport={'width':390,'height':844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        await pg.add_init_script(FF)
        await pg.goto('file://' + sys.argv[1]); await pg.wait_for_selector('[data-act=intro]'); await pg.click('[data-act=intro]'); await pg.wait_for_timeout(400)
        await pg.evaluate(SETUP)
        # 1. a tour of the base with Old Mule: it starts in the depot and walks out the door to the main road
        await pg.evaluate("() => { const S = window.__S(); S.ev(`CTX = null`); S.startTour(null); }")
        await pg.wait_for_selector('#hud-top:not([hidden])', timeout=30000)
        await pg.evaluate("() => { const S = window.__S(); S.ev(\"CTX.walker = 'mule'\"); }")
        print('tour walker', await pg.evaluate("() => { const G = window.__S().G; return [G.mech.model, Math.round(G.mech.x), Math.round(G.mech.y)]; }"))
        await pg.evaluate("() => { const S = window.__S(), G = S.G; G.noFog = true; G.mech.order = { type: 'hold', x: 1040, y: 520 }; S.cam.x = 1450; S.cam.y = 520; S.setZoom(S.defaultZoom() * 1.0); }")
        await pg.evaluate(HIDE)
        for i in range(4):
            await gt(pg, 6)
            print('mule at', await pg.evaluate("() => { const m = window.__S().G.mech; return [Math.round(m.x), Math.round(m.y)]; }"))
            if i == 0: await pg.screenshot(path='shots/v20_hussard_depot_walkout.png')
        await pg.evaluate("() => { const S = window.__S(); S.ev(`G.state = 'over'`); }")
        await b.close()
        # 2. the Hussard in a fight
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={'width':390,'height':844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        await pg.add_init_script(FF)
        await pg.goto('file://' + sys.argv[1]); await pg.wait_for_selector('[data-act=intro]'); await pg.click('[data-act=intro]'); await pg.wait_for_timeout(400)
        await pg.evaluate(SETUP)
        await pg.evaluate("() => { const S = window.__S(); const c = { id: 993, kind: 'raid', site: 'r9' }; S.SAVE.contracts.push(c); S.startMission(c, ['ALPHA','DELTA'], 'hussard'); }")
        await pg.wait_for_selector('#hud-top:not([hidden])', timeout=30000)
        await gt(pg, 5)
        # a war band coming at the Hussard across open ground, the squads behind it
        await pg.evaluate("""() => { const S = window.__S(), G = S.G; G.noFog = true;
          const m = G.mech; for (const e of G.ents) if (e.team === 'n' && !e.fixed && Math.hypot(e.x - m.x, e.y - m.y) < 600) e.dead = true;
          m.face = m.aim = -Math.PI / 2; m.order = { type: 'hold', x: m.x, y: m.y };
          G.squads.forEach((q, i) => { for (const s of q.members) { s.x = m.x - 70 + i * 140 + (s.slot % 2) * 12; s.y = m.y + 60 + Math.floor(s.slot / 2) * 12; } q.order = { type: 'hold', x: m.x - 70 + i * 140, y: m.y + 60 }; q.hold = true; });
          const list = []; for (let i = 0; i < 14; i++) list.push([i % 5 === 0 ? 'archer' : 'spear', m.x - 90 + (i % 7) * 30, m.y - 300 - Math.floor(i / 7) * 34]);
          S.ev('group')('hx', { breakAt: 0 }, list);
          for (const e of G.ents) if (e.group === 'hx') { e.alert = true; e.last = { x: m.x, y: m.y }; e.target = m; }
          window.__M = m; S.cam.x = m.x; S.cam.y = m.y - 130; S.setZoom(S.defaultZoom() * 1.2); }""")
        print('hx', await pg.evaluate("() => { const G = window.__S().G, m = G.mech; return [Math.round(m.x), Math.round(m.y), G.ents.filter(e => e.group === 'hx').map(e => Math.round(e.x) + ',' + Math.round(e.y)).join(' ')]; }"))
        await pg.evaluate(HIDE)
        shots = 0
        for i in range(300):
            await gt(pg, 0.05)
            st = await pg.evaluate("() => { const G = window.__S().G, m = G.mech; window.__S().cam.x = m.x; window.__S().cam.y = m.y - 130; const r = [G.bullets.filter(b => b.boom).length, Math.round(m.heat), m.ammo, G.ents.filter(e => e.team === 'n').length, G.fx.filter(f => f.type === 'boom' && f.r < 20).length]; if (r[0] >= 1 && r[4] >= 1) G.state = 'paused'; return r; }")
            if st[0] >= 1 and st[4] >= 1 and shots < 2:
                await pg.wait_for_timeout(150); await pg.screenshot(path=f'shots/v20_hussard_cannons_{shots}.png'); shots += 1
                await pg.evaluate("() => { window.__S().G.state = 'play'; }"); await gt(pg, 0.6)
            if shots >= 2: break
        print('firing state', st)
        tgt = await pg.evaluate("""() => { const S = window.__S(), G = S.G, m = G.mech; m.hold = true;
          const list = []; for (let i = 0; i < 12; i++) list.push([i % 4 === 0 ? 'archer' : 'spear', m.x - 60 + (i % 4) * 34 + (i > 7 ? 15 : 0), m.y - 230 - Math.floor(i / 4) * 30]);
          S.ev('group')('hy', { breakAt: 0 }, list);
          for (const e of G.ents) if (e.group === 'hy') { e.alert = true; e.last = { x: m.x, y: m.y }; }
          const tx = m.x, ty = m.y - 250; S.fireRockets(tx, ty); return [Math.round(tx), Math.round(ty), list.length]; }""")
        print('salvo at', tgt)
        k0 = await pg.evaluate("() => window.__S().G.kills")
        n = 0
        for i in range(40):
            await gt(pg, 0.05)
            booms = await pg.evaluate(f"() => {{ const S = window.__S(); S.cam.x = {tgt[0] if tgt else 0}; S.cam.y = {tgt[1] if tgt else 0} + 90; const k = S.G.fx.filter(f => f.type === 'boom' && f.r >= 70).length; if (k >= 2) S.G.state = 'paused'; return k; }}")
            if booms >= 2 and n < 2:
                await pg.wait_for_timeout(150); await pg.screenshot(path=f'shots/v20_hussard_salvo_{n}.png'); n += 1
                await pg.evaluate("() => { window.__S().G.state = 'play'; }"); await gt(pg, 0.15)
        await gt(pg, 2)
        print('kills from salvo window', await pg.evaluate("() => window.__S().G.kills") - k0)
        await b.close(); print('ERRORS', errs or 'none')
asyncio.run(main())
