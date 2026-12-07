# V31 missions B: screenshots of the five missions at their best moments (phone, 390x844 at 2x).
# Usage: python3 missB31_shots.py $PWD/page31.html   -> shots/v31_missB_*.png
import asyncio, sys
from playwright.async_api import async_playwright
URL = 'file://' + sys.argv[1]
FF = "(() => { let now = 0; window.requestAnimationFrame = cb => setTimeout(() => { now += 50; cb(now); }, 0); performance.now = () => now; })();"
TP = """(a) => { const S = window.__S(), G = S.G; const [x, y] = a; if (G.mech && !G.mech.dead) { G.mech.x = x; G.mech.y = y; G.mech.order = { type: 'hold', x, y }; }
  G.squads.forEach((sq, i) => { sq.members.forEach((m, j) => { if (!m.dead) { m.x = x + [-50, 50, -30, 30][i % 4] + (j % 2) * 10; m.y = y + 60 + Math.floor(j / 2) * 10; } }); sq.order = { type: 'hold', x: x + [-50, 50, -30, 30][i % 4], y: y + 60 }; });
  (G.allies || []).forEach((sq, i) => sq.members.forEach((m, j) => { if (!m.dead) { m.x = x + 90 + (j % 3) * 12; m.y = y + 40 + Math.floor(j / 3) * 12; } })); }"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        pg = await ctx.new_page()
        pg.on('pageerror', lambda e: errs.append('pageerror: ' + str(e)))
        pg.on('console', lambda m: errs.append('console: ' + m.text) if m.type == 'error' else None)
        await pg.add_init_script(FF)
        await pg.add_init_script("(() => { let s = 5; Math.random = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; })();")
        await pg.goto(URL); await pg.wait_for_selector('[data-act=intro]', timeout=20000)
        await pg.click('[data-act=intro]'); await pg.wait_for_timeout(500)
        await pg.evaluate("""() => { const S = window.__S().SAVE; S.credits = 600000; S.base = { cmd: 4, motor: 2, walls: 2, pad: 2, barracks: 3, hangar: 2, mine: 2, med: 1, comms: 1, defense: 2, refinery: 0, depot: 1, quarters: 0, airship: 1 }; S.stage = 2;
          S.garrison = [{key:'BRAVO',type:'rifle'},{key:'CHARLIE',type:'breach'}]; S.squads = [{key:'ALPHA',type:'rifle'},{key:'DELTA',type:'marks'},{key:'ECHO',type:'breach'}]; S.day = 14; window.__S().openHQ(); }""")
        await pg.evaluate("() => window.__S().ev(`(() => { const d = newDesert(); for (const id of ['d_survey','d_landfall','d_water','d_maw','d_nests','d_oath','d_claim']) d.done[id] = 10; d.stage = 2; Object.assign(d.base, { cmd: 2, pad: 1 }); d.tesh.rel = 'vassal'; d.tesh.aux = 2; d.claim = 1; SAVE.desert = d; desertFill(); refreshViews(true); })()`)")
        async def start(kind):
            await pg.evaluate("k => { const S = window.__S(); const s = S.SAVE; for (const w in s.walkers) { s.walkers[w].ready = 0; s.walkers[w].outDay = 0; } s.squads.forEach(q => q.outDay = 0); s.contracts.push({ id: ++s.seq, kind: k, deadline: s.day + 1 }); S.renderHQ(); }", kind)
            await pg.click('[data-tab=contracts]'); await pg.wait_for_timeout(120)
            cid = await pg.evaluate("() => window.__S().SAVE.seq")
            await pg.click(f'[data-c="{cid}"]'); await pg.wait_for_selector('[data-act=deploy]')
            await pg.click('[data-act=deploy]'); await pg.wait_for_selector('#hud-top:not([hidden])', timeout=30000)
            await pg.evaluate("() => { window.__S().G.noFog = true; }")
        async def until(cond, cap=60000):
            t = 0
            while t < cap:
                if await pg.evaluate(f"() => {{ const S = window.__S(), G = S.G, M = S.M; return !!({cond}); }}"): return True
                await pg.wait_for_timeout(100); t += 100
            return False
        async def cam(x, y, z=None):
            await pg.evaluate("a => { const S = window.__S(); S.cam.x = a[0]; S.cam.y = a[1]; if (a[2]) S.setZoom(a[2]); S.G.follow = null; }", [x, y, z])
        async def shot(name):
            await pg.evaluate("() => { const r = document.getElementById('radio'); if (r) r.style.opacity = '1'; }")
            await pg.screenshot(path=f'shots/v31_missB_{name}.png'); print('shot', name)
        async def leave():
            await pg.evaluate("() => { const S = window.__S(); S.endGame(false); }")
            await pg.wait_for_selector('[data-act=home]', timeout=30000); await pg.click('[data-act=home]'); await pg.wait_for_timeout(400)
            if await pg.locator('[data-act=hq]').count(): await pg.click('[data-act=hq]')
            await pg.wait_for_selector('#hq:not([hidden])'); await pg.wait_for_timeout(300)
        # ---- Kiln Flats: the vents, then the camp, then the crew landing during the hold
        import os
        if not os.environ.get('SKIPCLAIM'):
          await start('d_claim')
          await until('G.t > 2'); await cam(905, 1010); await pg.wait_for_timeout(300); await shot('claim_vents')
          await cam(900, 660); await pg.wait_for_timeout(300); await shot('claim_camp')
          await pg.evaluate("() => { const S = window.__S(), G = S.G; for (const e of G.ents) if (e.team === 'n' && (e.group === 'vents' || e.group === 'camp') && !e.dead) { e.dead = true; } }")
          await pg.evaluate(TP, [905, 1150])
          await until('G.obj >= 2', 20000); await until('G.ms.tilt && G.t - G.ms.tilt.t0 > 7', 20000)
          await cam(990, 1120); await pg.wait_for_timeout(300); await shot('claim_hold')
          await leave()
        # ---- Hold Kiln Flats: the rig, turrets and sandbags under the second wave
        await start('d_cdef')
        await until('G.t > 66', 90000); await cam(905, 1000); await pg.wait_for_timeout(200); await shot('cdef_rig')
        await leave()
        # ---- Through the storm: the fork choice in the sand, then the Deepmaw on the dune road
        await start('d_storm')
        # skip the first leg: the haulers queued at the fork, the escort beside them
        await pg.evaluate("() => { const G = window.__S().G; G.ms.trucks.forEach((t, i) => { t.x = 1000; t.y = 1880 + i * 90; t.wi = t.path.length; }); }")
        await pg.evaluate(TP, [1000, 1990])
        await until('G.obj >= 1', 90000); await pg.wait_for_timeout(600)
        await cam(1000, 1830); await pg.wait_for_timeout(300); await shot('storm_fork')
        await pg.evaluate("() => { const S = window.__S(), M = S.M, G = S.G; M.pick('dunes'); const mw = G.ms.maw; const L = M.lead(); mw.x = L.x - 260; mw.y = L.y - 120; mw.sleep = false; mw.aggro = 2; }")
        await pg.evaluate(TP, [930, 1760])
        await until("G.ms.maw.st === 'up'", 40000); await pg.wait_for_timeout(250)
        await pg.evaluate("() => { const S = window.__S(), mw = S.G.ms.maw; S.cam.x = mw.x; S.cam.y = mw.y + 40; }")
        await shot('storm_maw')
        await leave()
        # ---- Sand Gate: the camp and the pen, then the tents burning and the captives walking out
        await start('d_raid')
        await until('G.t > 2'); await cam(900, 900); await pg.wait_for_timeout(300); await shot('raid_camp')
        await pg.evaluate("() => { const S = window.__S(), G = S.G; for (const e of G.ents) if (e.team === 'n' && !e.dead && (e.group === 'camp' || e.kind === 'tower' || e.group === 'south')) e.dead = true; const rg = G.rings.find(r => r.team === 'n'); const s = rg.segs[Math.floor(rg.segs.length / 4)]; S.ev('kill')(s); }")
        await pg.evaluate(TP, [900, 1000])
        await until('G.obj >= 1', 20000)
        await pg.evaluate("() => { const S = window.__S(), G = S.G; for (const t of G.ms.stores) if (!t.dead && t.type !== 'tent') S.ev('kill')(t); }")
        await pg.wait_for_timeout(400)
        await pg.evaluate("() => { const S = window.__S(), G = S.G; for (const t of G.ms.stores) if (!t.dead) S.ev('kill')(t); }")
        await until('G.obj >= 2', 20000)
        await pg.evaluate("() => { const S = window.__S(), G = S.G; G.ms.cut = 1; }")
        await until('G.obj >= 3', 20000)
        await pg.evaluate(TP, [965, 1160])
        await pg.wait_for_timeout(2500); await cam(950, 1060); await shot('raid_free')
        await leave()
        # ---- The Glass Pan: holding the wreck, then the lift coming down
        await start('d_rescue')
        await pg.evaluate(TP, [990, 930])
        await until('G.obj >= 1', 20000); await until('G.ms.hold > 34', 60000)
        await cam(960, 860); await pg.wait_for_timeout(200); await shot('rescue_hold')
        await pg.evaluate("() => { window.__S().G.ms.hold = 100; }")
        await until('G.obj >= 2', 10000); await until('G.ms.lift && G.ms.lift.h < 0.12', 20000); await pg.wait_for_timeout(1200)
        await cam(1080, 940); await shot('rescue_lift')
        await leave()
        print('ERRORS:', errs[:8] if errs else 'none')
        await b.close()
asyncio.run(main())
