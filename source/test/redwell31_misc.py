# V31 base fork: detachments at Redwell (button, estimate, bands at three strengths), an ignored attack expiring,
# the attack roll, the rebates on an Ember Sea job's ledger, and the walk (rtour) with screenshots.
# Usage: python3 redwell31_misc.py $PWD/page31.html
import asyncio, sys, json
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        pg = await ctx.new_page()
        pg.on('pageerror', lambda e: errs.append('pageerror: ' + str(e)))
        pg.on('console', lambda m: errs.append('console: ' + m.text) if m.type == 'error' else None)
        await pg.add_init_script("(() => { let s = 5; Math.random = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; })();")
        await pg.goto('file://' + sys.argv[1]); await pg.wait_for_selector('[data-act=intro]'); await pg.click('[data-act=intro]'); await pg.wait_for_timeout(400)
        ev = lambda src: pg.evaluate("s => window.__S().ev(s)", src)
        await ev("(() => { const s = SAVE; s.credits = 5e6; s.stage = 2; s.day = 14; s.squads = [{key:'ALPHA',type:'rifle'},{key:'DELTA',type:'marks'},{key:'ECHO',type:'rifle'},{key:'FOXTROT',type:'breach'}]; s.garrison = [{key:'BRAVO',type:'rifle'}]; for (const id in BLD) s.base[id] = BLD[id].lv.length - 1; seedContracts(); const d = SAVE.desert; d.stage = 2; d.done.d_survey = 1; d.done.d_landfall = 2; d.flags.base_day = 4; writeSave(); openHQ(); })()")
        await pg.wait_for_timeout(500)
        # 1. the detachment button and its estimate on the brief
        await ev("(() => { SAVE.contracts = SAVE.contracts.filter(c => c.kind !== 'd_def'); SAVE.contracts.push({ id: nid(), kind: 'd_def', deadline: SAVE.day + 1 }); renderHQ(); })()")
        await pg.click('[data-tab=contracts]'); await pg.wait_for_timeout(200)
        cid = await ev("SAVE.contracts.find(c => c.kind === 'd_def').id")
        await pg.click(f'[data-c="{cid}"]'); await pg.wait_for_selector('[data-act=deploy]')
        has = await pg.locator('#disp-b').count()
        est = (await pg.locator('#disp-b small').inner_text()) if has else ''
        print('detachment button:', bool(has), '| estimate:', est)
        await pg.screenshot(path='shots/v31_base_def_brief.png')
        await pg.click('#disp-b'); await pg.wait_for_selector('[data-act=hq]', timeout=5000)
        txt = (await pg.locator('#overlay').inner_text()).replace('\n', ' | ')
        print('DISPATCH (fresh Redwell, full team):', txt[:420])
        await pg.screenshot(path='shots/v31_base_def_dispatch.png')
        await pg.click('[data-act=hq]'); await pg.wait_for_timeout(300)
        # 2. bands at three strengths, settled on paper
        for name, lv, rel, sel in [
            ('bare station, 2 squads', "{ cmd: 1, walls: 0, turrets: 0, pad: 1, hangar: 0, depot: 0, well: 0 }", 'none', "{ walker: null, squads: ['ALPHA', 'ECHO'], ponies: [], veh: null }"),
            ('mid station, 1 squad', "{ cmd: 2, walls: 1, turrets: 2, pad: 1, hangar: 1, depot: 1, well: 1 }", 'friends', "{ walker: null, squads: ['ALPHA'], ponies: [], veh: null }"),
            ('full station + Tesh, walker + squad', "{ cmd: 3, walls: 2, turrets: 3, pad: 2, hangar: 2, depot: 2, well: 2 }", 'vassal', "{ walker: 'mule', squads: ['DELTA'], ponies: [], veh: null }")]:
            r = await ev(f"(() => {{ const d = SAVE.desert; Object.assign(d.base, {lv}); d.tesh.rel = '{rel}'; d.tesh.aux = {2 if rel == 'vassal' else 0}; for (const s of SAVE.squads) s.outDay = 0; for (const k in SAVE.walkers) {{ SAVE.walkers[k].outDay = 0; SAVE.walkers[k].ready = 0; }} const c = {{ id: nid(), kind: 'd_def', deadline: SAVE.day + 1 }}; SAVE.contracts.push(c); const sel = {sel}; const S = dispStrength(c, sel), T = dispThreat(c); const est = dispatchText(c, sel); const o = dispatchResolve(c, sel); return JSON.stringify({{ S: Math.round(S.total * 10) / 10, T: Math.round(T * 10) / 10, est, band: o.band, out: o.out.t, fallen: o.fallen.length, net: o.net, base: SAVE.desert.base, tlost: SAVE.desert.tesh.lost }}); }})()")
            print('BAND', name, '->', r)
        # 3. an ignored attack expires; the attack roll posts threats over days
        r = await ev("(() => { Object.assign(SAVE.desert.base, { cmd: 2, walls: 1, turrets: 2, pad: 1, hangar: 1, depot: 1, well: 1 }); SAVE.contracts = SAVE.contracts.filter(c => c.kind !== 'd_def'); SAVE.unlimited = false; SAVE.contracts.push({ id: nid(), kind: 'd_def', deadline: SAVE.day }); const rep = advanceDay(); SAVE.unlimited = true; return JSON.stringify({ ev: rep.events.map(e => e.t).filter(t => /Redwell|Varr/.test(t)), lines: rep.lines.filter(l => /Redwell/.test(l[0])), base: SAVE.desert.base }); })()")
        print('EXPIRE', r)
        r = await ev("(() => { SAVE.unlimited = false; let posted = 0; const n = 40; for (let i = 0; i < n; i++) { SAVE.contracts = SAVE.contracts.filter(c => c.kind !== 'd_def'); advanceDay(); if (SAVE.contracts.some(c => c.kind === 'd_def')) posted++; } const p = rwThreatP(); SAVE.unlimited = true; return JSON.stringify({ posted, of: n, pNow: Math.round(p * 100) / 100, day: SAVE.day }); })()")
        print('ROLL', r)
        # 4. the rebates on a desert job's ledger
        r = await ev("(() => { Object.assign(SAVE.desert.base, { hangar: 2, depot: 2 }); const M0 = M, G0 = G; M = { desert: true, ledger: () => [['Contract', 100000]] }; G = { result: 'win', mech: { maxHp: 450, hp0: 450, hp: 225, reboots: 1, dead: false }, rounds: 200, rocketsFired: 2, nades: 3, lost: 1, tour: false, bombs: 0, squads: [], ents: [], allies: [] }; CTX = CTX || { c: { kind: 'd_x' } }; let out; try { out = computeLedger(); } finally { M = M0; G = G0; } return JSON.stringify(out.lines); })()")
        print('LEDGER', r)
        # 5. the walk
        await ev("(() => { Object.assign(SAVE.desert.base, { cmd: 3, walls: 2, turrets: 3, pad: 2, hangar: 2, depot: 2, well: 2 }); SAVE.desert.tesh.rel = 'vassal'; SAVE.desert.tesh.aux = 2; rwOnView = true; hqTab = 'base'; openHQ(); })()")
        await pg.wait_for_timeout(600)
        await pg.click('#hq-walk'); await pg.wait_for_selector('#hud-top:not([hidden])', timeout=30000); await pg.wait_for_timeout(2500)
        info = await ev("JSON.stringify({ id: M.id, ents: G.ents.length, blds: G.ents.filter(e => e.kind === 'bld').map(e => e.type), allies: (G.allies || []).length, walls: G.rings.length, turrets: G.ents.filter(e => e.kind === 'turret').length })")
        print('WALK', info)
        await ev("(() => { setZoom(0.85); centerOn({ x: 800, y: 980 }); })()"); await pg.wait_for_timeout(600)
        await pg.screenshot(path='shots/v31_base_walk.png')
        await ev("(() => { centerOn({ x: 880, y: 700 }); })()"); await pg.wait_for_timeout(500)
        await pg.screenshot(path='shots/v31_base_walk_gate.png')
        await pg.click('#btn-pause'); await pg.click('[data-act=leave]'); await pg.wait_for_selector('#hq:not([hidden])')
        print('back at HQ, Base tab shows Redwell =', await ev("rwActive()"))
        await b.close(); print('ERRORS:', errs[:10] if errs else 'none')
asyncio.run(main())
