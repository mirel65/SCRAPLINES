# V31 core: screenshots of the desert sandbox (d_test) and a creature gallery, at 390x844, stepping the game by hand.
# usage: python3 desert31_core.py page31.html   -> shots/v31_core_*.png
import asyncio, sys, os, json
from playwright.async_api import async_playwright
URL = 'file://' + os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else 'page31.html')
SEEDJS = "(() => { let s = 31; Math.random = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; })();"
ORD = """(() => { window.__ORD = () => { const mk = M.marker && M.marker(); if (!mk || !G.mech || G.mech.dead) return; const m = G.mech;
  G.mech.order = { type: 'hold', x: mk.x, y: mk.y + 70 }; G.squads.forEach((sq, i) => { sq.order = { type: 'hold', x: m.x + [-50, 50, -25, 25][i % 4], y: m.y + [40, 40, 85, 85][i % 4] }; }); }; return 1; })()"""
def step_js(n):
    return f"""(() => {{ G.state = 'play'; for (let i = 0; i < {n}; i++) {{ if (G.result) break; if (i % 10 === 0 && window.__ORD) window.__ORD(); update(0.05); }} if (!G.result) G.state = 'paused';
      return JSON.stringify({{ t: Math.round(G.t), obj: G.obj, n: G.ents.filter(e => e.team === 'n').length, storm: G.storm ? +G.storm.k.toFixed(2) : 0, maws: G.ds.maws.map(m => m.st + ':' + Math.round(m.hp)).join(','), lost: G.lost, ally: G.allyLost || 0, res: G.result }}); }})()"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        pg = await ctx.new_page()
        pg.on('pageerror', lambda e: errs.append('pageerror: ' + str(e)))
        pg.on('console', lambda m: errs.append('console: ' + m.text) if m.type == 'error' else None)
        await pg.add_init_script(SEEDJS)
        await pg.goto(URL); await pg.wait_for_selector('[data-act=intro]', timeout=20000)
        await pg.click('[data-act=intro]'); await pg.wait_for_timeout(500)
        ev = lambda src: pg.evaluate("s => window.__S().ev(s)", src)
        await ev("(() => { SAVE.stage = 2; SAVE.squads = [{key:'ALPHA',type:'rifle'},{key:'DELTA',type:'marks'},{key:'ECHO',type:'rifle'},{key:'FOXTROT',type:'breach'}]; for (const id in BLD) SAVE.base[id] = BLD[id].lv.length - 1; seedContracts(); refreshViews(true); return 1; })()")
        await ev("(() => { const c = { id: ++SAVE.seq, kind: 'd_test' }; SAVE.contracts.push(c); startMission(c, SAVE.squads.map(s => s.key), 'mule', null); return 1; })()")
        await pg.wait_for_selector('#hud-top:not([hidden])', timeout=20000); await pg.wait_for_timeout(700)
        await ev(ORD)
        await ev("(() => { G.state = 'paused'; return 1; })()")
        async def shot(name, focus=None, z=None):
            if focus: await ev(f"(() => {{ const f = {focus}; if (f) {{ cam.x = f.x; cam.y = f.y; clampCam(); }} {('setZoom(' + str(z) + ');') if z else ''} return 1; }})()")
            await pg.wait_for_timeout(250)
            await pg.screenshot(path=f'shots/v31_core_{name}.png'); print('shot', name)
        await shot('calm', "({ x: G.mech.x, y: G.mech.y - 40 })", "defaultZoom() * 0.9")
        print('A', await ev(step_js(260)))
        await shot('well', "({ x: G.mech.x, y: G.mech.y - 60 })", "defaultZoom()")
        # the Deepmaw: put it under the walker, moving, and watch it come up
        await ev("(() => { const mw = G.ds.maws[0]; mw.miss = 0; mw.rest = 0; mw.x = G.mech.x + 260; mw.y = G.mech.y; mw.st = 'under'; G.mech.order = { type: 'hold', x: G.mech.x - 200, y: G.mech.y }; return 1; })()")
        for i in range(40):
            r = json.loads(await ev("(() => { G.state = 'play'; for (let i = 0; i < 4; i++) update(0.05); G.state = 'paused'; return JSON.stringify({ st: G.ds.maws[0].st, t: G.ds.maws[0].t }); })()"))
            if r['st'] == 'warn' and r['t'] > 0.9: break
        await shot('maw_warn', "(() => { const mw = G.ds.maws[0]; return mw.spot || mw; })()", "defaultZoom() * 1.1")
        for i in range(12):
            r = json.loads(await ev("(() => { G.state = 'play'; for (let i = 0; i < 3; i++) update(0.05); G.state = 'paused'; return JSON.stringify({ st: G.ds.maws[0].st }); })()"))
            if r['st'] == 'up': break
        await ev("(() => { G.state = 'play'; for (let i = 0; i < 6; i++) update(0.05); G.state = 'paused'; return 1; })()")
        await shot('maw_up', "(() => { const mw = G.ds.maws[0]; return mw.ent || mw; })()", "defaultZoom() * 1.15")
        await ev("(() => { const mw = G.ds.maws[0]; mw.sleep = true; return 1; })()")
        print('B', await ev(step_js(300)))
        await shot('camp', "({ x: G.mech.x, y: G.mech.y - 80 })", "defaultZoom()")
        print('C', await ev(step_js(240)))
        await shot('storm', "({ x: G.mech.x, y: G.mech.y - 40 })", "defaultZoom()")
        print('D', await ev(step_js(900)))
        # the gallery: everything new, side by side, no fog
        await ev("""(() => { G.noFog = true; for (const e of G.ents) if (e.team === 'n') { e.dead = true; e.silent = true; } G.spawnQ = []; G.ds.maws.forEach(m => m.sleep = true); dsStorm(0, 0.5); G.storm.k = 0;
          const x0 = 1250, y0 = 1990; const put = (k, dx, dy, ex) => { const n = spawnNative(k, x0 + dx, y0 + dy, 'gal', Object.assign({ face: -Math.PI / 2, parked: true }, ex || {})); n.seen = true; return n; };
          G.groups.gal = { breakAt: 0, n0: 99 };
          put('spear', -120, 0); put('archer', -95, 0, { draw: 1 }); put('pot', -70, 0, { draw: 0.8 }); put('spear', -40, 0, { chief: true });
          put('skitter', -10, 0); put('skitter', 15, 0, { burrow: true }); put('spine', 70, 0, { wild: true }); put('spine', 140, 0, { rider: true });
          const sq1 = spawnTeshBand(x0 - 90, y0 + 70, { n: 3 }), sq2 = spawnTeshBand(x0 - 20, y0 + 70, { n: 3, sling: true }); for (const sq of [sq1, sq2]) { sq.members.forEach(s => s.face = -Math.PI / 2); allyGoal(sq, sq.members[0].x, sq.members[0].y, 'hold', 999); }
          const mw = spawnMaw(x0 + 110, y0 + 110, { sleep: true }); mw.spot = { x: x0 + 110, y: y0 + 110 }; dsSurface(mw); mw.ent.rise = 1; mw.upT = 999; mw.ent.seen = true;
          addRing({ cx: x0 - 160, cy: y0 + 170, R: 70, team: 'n', style: 'rstone', gates: [0] }); addRing({ cx: x0 - 10, cy: y0 + 230, R: 55, team: 'n', style: 'bone', gates: [Math.PI] });
          dsTower(x0 + 30, y0 + 160, 'gal'); dsSounder(x0 + 200, y0 + 190, { label: 'SOUNDER' });
          G.mech.x = x0 + 230; G.mech.y = y0 + 60; G.mech.order = { type: 'hold', x: G.mech.x, y: G.mech.y };
          for (const sq of G.squads) for (const s of sq.members) s.dead = true;
          return 1; })()""")
        await ev("(() => { G.state = 'play'; for (let i = 0; i < 4; i++) update(0.05); G.state = 'paused'; for (const e of G.ents) if (e.team === 'n' && !e.fixed) e.seen = true; return 1; })()")
        await pg.add_style_tag(content='#hud-top,#radio,#banner,#cmdbar,#cards,#btn-air,.hud-bot,#hud-bot{visibility:hidden!important}')
        await shot('gallery', "({ x: 1250, y: 2060 })", "defaultZoom() * 1.6")
        await shot('gallery_wide', "({ x: 1250, y: 2100 })", "defaultZoom() * 1.0")
        print('ERRORS:', errs[:10] if errs else 'none')
        await b.close()
asyncio.run(main())
