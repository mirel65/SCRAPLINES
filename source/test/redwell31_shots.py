# V31 base fork: screenshots of Redwell's missions in action (the landfall's fight in the ruins and the hold, Hold
# Redwell at a full station with the Tesh). Fast-forwarded like run31; the camera is put on the action.
# Usage: SEED=7 python3 redwell31_shots.py $PWD/page31.html
import asyncio, sys, os
from playwright.async_api import async_playwright
FF = "(() => { let now = 0; window.requestAnimationFrame = cb => setTimeout(() => { now += 50; cb(now); }, 0); performance.now = () => now; })();"
async def run(pg, kind, shots, ev):
    await ev(f"(() => {{ const c = {{ id: nid(), kind: '{kind}', deadline: SAVE.day + 1 }}; SAVE.contracts.push(c); startMission(c, SAVE.squads.slice(0, 4).map(s => s.key), 'mule', null); }})()")
    try: await pg.wait_for_selector('#hud-top:not([hidden])', timeout=30000)
    except Exception as e: print('START FAILED', kind, await pg.evaluate("() => document.querySelector('#overlay') && document.querySelector('#overlay').innerText.slice(0, 300)")); raise
    await ev("G.noFog = true")
    taken = set()
    for i in range(900):
        st = await ev("JSON.stringify(G ? { t: G.t, obj: G.obj, state: G.state } : null)")
        if st == 'null': break
        import json; s = json.loads(st)
        if s['state'] != 'play' and s['state'] != 'paused': break
        # a light bot: everyone to the marker (or the hold point)
        await ev("(() => { const mk = M.marker && M.marker(); const P = mk || { x: 800, y: 960 }; const m = G.mech; if (m && !m.dead) m.order = { type: 'hold', x: P.x, y: P.y + 30 }; G.squads.forEach((sq, i) => { sq.order = { type: 'hold', x: P.x + [-50, 50, -25, 25][i % 4], y: P.y + [40, 40, 80, 80][i % 4] }; }); for (const e of G.ents) if (e.team === 'p' && (e.kind === 'soldier' || e.kind === 'mech')) e.hp = Math.max(e.hp, e.maxHp * 0.6); })()")
        for (t, name, cx, cy, z) in shots:
            if name not in taken and s['t'] >= t:
                await ev(f"(() => {{ setZoom({z}); centerOn({{ x: {cx}, y: {cy} }}); }})()"); await pg.wait_for_timeout(250)
                await pg.screenshot(path=f'shots/{name}.png'); taken.add(name); print('shot', name, 'at', round(s['t']), 'obj', s['obj'])
        if len(taken) == len(shots): break
        await pg.wait_for_timeout(120)
    await ev("(() => { if (G && !G.result) endGame(true); })()")
    await pg.wait_for_selector('[data-act=home]', state='attached', timeout=20000); await pg.evaluate("() => document.querySelector('[data-act=home]').click()")
    for _ in range(40):
        if await pg.locator('#hq:not([hidden])').count() and not await pg.locator('[data-act=hq]').count(): break
        if await pg.locator('[data-act=hq]').count(): await pg.evaluate("() => document.querySelector('[data-act=hq]').click()")
        await pg.wait_for_timeout(250)
    await pg.wait_for_selector('#hq:not([hidden])')
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        pg = await ctx.new_page()
        pg.on('pageerror', lambda e: (errs.append('pageerror: ' + str(e)), print('PAGEERROR', str(e)[:300])))
        await pg.add_init_script(FF)
        if os.environ.get('SEED'): await pg.add_init_script("(() => { let s = %s; Math.random = () => { s = (s * 16807) %% 2147483647; return (s - 1) / 2147483646; }; })();" % os.environ['SEED'])
        await pg.goto('file://' + sys.argv[1]); await pg.wait_for_selector('[data-act=intro]'); await pg.click('[data-act=intro]'); await pg.wait_for_timeout(400)
        ev = lambda src: pg.evaluate("s => window.__S().ev(s)", src)
        await ev("(() => { const s = SAVE; s.credits = 5e6; s.stage = 2; s.day = 14; s.squads = [{key:'ALPHA',type:'rifle'},{key:'DELTA',type:'marks'},{key:'ECHO',type:'rifle'},{key:'FOXTROT',type:'breach'}]; s.garrison = [{key:'BRAVO',type:'rifle'}]; for (const id in BLD) s.base[id] = BLD[id].lv.length - 1; seedContracts(); const d = SAVE.desert; d.stage = 1; d.done.d_survey = 1; writeSave(); openHQ(); })()")
        await pg.wait_for_timeout(400)
        if os.environ.get('SKIPLF') is None: await run(pg, 'd_landfall', [(6, 'v31_base_landfall_ruins', 800, 760, 0.9), (60, 'v31_base_landfall_hold', 800, 1120, 0.85)], ev)
        else: await ev("(() => { rwFound(); writeSave(); })()")
        await ev("(() => { const d = SAVE.desert; Object.assign(d.base, { cmd: 3, walls: 2, turrets: 3, pad: 2, hangar: 2, depot: 2, well: 2 }); d.tesh.rel = 'vassal'; d.tesh.aux = 2; for (const k in SAVE.walkers) SAVE.walkers[k].ready = 0; writeSave(); })()")
        await run(pg, 'd_def', [(70, 'v31_base_def_wall', 800, 720, 0.8), (165, 'v31_base_def_fight', 760, 760, 0.85)], ev)
        await b.close(); print('ERRORS:', errs[:10] if errs else 'none')
async def safe():
    try: await main()
    except Exception as e: print('FAILED', str(e)[:300])
asyncio.run(safe())
