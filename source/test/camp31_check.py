# V31 camp: the Ember Sea sheet at each stage, the Tesh panel, tribute, every desert event and choice, the loyalty
# break and the amends, Tesh auxiliaries in the brief and in a mission (390x844). Usage: SEED=5 python3 camp31_check.py
import asyncio, os, json
from playwright.async_api import async_playwright
SEED = os.environ.get('SEED', '5')
DST = """n => { const d = newDesert(); const S = [[], ['d_survey'], ['d_survey', 'd_landfall'], ['d_survey', 'd_landfall', 'd_water', 'd_claim'], ['d_survey', 'd_landfall', 'd_water', 'd_maw', 'd_nests', 'd_oath', 'd_claim', 'd_storm', 'd_raid', 'd_rescue', 'd_causeway']][n];
  for (const id of S) d.done[id] = Math.max(1, SAVE.day - 1); d.stage = n >= 2 ? 2 : n; if (n >= 2) Object.assign(d.base, { cmd: 1, pad: 1 });
  if (n >= 3) { d.tesh.rel = 'friends'; d.tesh.aux = 1; d.claim = 1; } if (n >= 4) { d.tesh.rel = 'vassal'; d.tesh.aux = 2; d.tesh.loyalty = 70; Object.assign(d.base, { cmd: 3, walls: 2, turrets: 3, pad: 2, hangar: 2, depot: 2, well: 2 }); }
  SAVE.desert = d; desertFill(); writeSave(); refreshViews(true); return d.stage; }"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []; fails = []
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True)
        pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append('console: ' + m.text) if m.type == 'error' else None)
        await pg.add_init_script("(() => { let s = %s; Math.random = () => { s = (s * 16807) %% 2147483647; return (s - 1) / 2147483646; }; })();" % SEED)
        await pg.goto('file://' + os.path.abspath('page31.html')); await pg.wait_for_selector('[data-act=intro]'); await pg.click('[data-act=intro]'); await pg.wait_for_timeout(400)
        ev = lambda s: pg.evaluate("s => window.__S().ev(s)", s)
        dst = lambda n: pg.evaluate("([src, n]) => window.__S().ev('(' + src + ')(' + n + ')')", [DST, n])
        def check(cond, what):
            print(('ok   ' if cond else 'FAIL ') + what)
            if not cond: fails.append(what)
        await ev("(() => { SAVE.stage = 2; SAVE.day = 12; SAVE.credits = 2e6; SAVE.unlimited = false; for (const id in BLD) SAVE.base[id] = Math.min(3, BLD[id].lv.length - 1); SAVE.building = []; SAVE.squads = [{key:'ALPHA',type:'rifle'},{key:'BRAVO',type:'rifle'},{key:'CHARLIE',type:'breach'}]; seedContracts(); refreshViews(true); return 1; })()")
        # ---- the sheet at each stage ----
        await dst(0); await pg.click('[data-tab=sites]'); await pg.wait_for_timeout(500)
        check(await pg.locator('.em-tog').is_hidden(), 'stage 0: no sheet toggle')
        await dst(1); await pg.click('[data-tab=contracts]'); await pg.click('[data-tab=sites]'); await pg.wait_for_timeout(600)
        check(await pg.locator('.em-tog').is_visible(), 'stage 1: the toggle shows')
        await pg.screenshot(path='shots/v31_camp_kessel_pointer.png')
        ptr = await ev("EMB.ptr")
        check(bool(ptr), 'Kessel sheet: Ember Sea pointer drawn')
        if ptr:   # tap the pointer: it switches sheets
            box = await pg.locator('#hq-view').bounding_box()
            await pg.mouse.click(box['x'] + (ptr[0] + ptr[2]) / 2, box['y'] + (ptr[1] + ptr[3]) / 2); await pg.wait_for_timeout(700)
            check(await ev("EMB.on"), 'tapping the pointer opens the Ember sheet')
        await pg.wait_for_timeout(400); await pg.screenshot(path='shots/v31_camp_sheet_s1.png')
        for n in (2, 3, 4):
            await dst(n); await pg.click('[data-tab=contracts]'); await pg.click('[data-tab=sites]'); await pg.wait_for_timeout(800)
            await pg.screenshot(path=f'shots/v31_camp_sheet_s{n}.png')
            print('  stage', n, 'shown:', await ev("EM_PLACES.filter(p => emState(p).shown).map(p => p.id + ':' + emState(p).st).join(' ')"))
        # the All button, then tap Vashkar Hold for its note
        await pg.click('#rg-ctl [data-rg=all]'); await pg.wait_for_timeout(900)
        await pg.screenshot(path='shots/v31_camp_sheet_all.png')
        xy = await ev("(() => { const p = emPlace('vh'); return [(p.mx - RV.cx) * RV.s + RV.fw / 2, (p.my - RV.cy) * RV.s + RV.fh / 2]; })()")
        box = await pg.locator('#hq-view').bounding_box()
        await pg.mouse.click(box['x'] + xy[0], box['y'] + xy[1]); await pg.wait_for_timeout(500)
        check(await pg.locator('.em-note').is_visible(), 'tap Vashkar Hold: the note shows')
        await pg.screenshot(path='shots/v31_camp_note.png')
        await pg.evaluate("() => document.getElementById('em-tesh').scrollIntoView({ block: 'start' })"); await pg.wait_for_timeout(300)
        await pg.screenshot(path='shots/v31_camp_panel.png')
        # back to Kessel and again: views kept
        await pg.click('.em-tog [data-em=k]'); await pg.wait_for_timeout(400)
        check(not await ev("EMB.on") and await ev("RGN.W") == 150, 'Kessel sheet back, sizes restored')
        await pg.click('.em-tog [data-em=e]'); await pg.wait_for_timeout(400)
        check(await ev("EMB.on") and await ev("RGN.W") == 220, 'Ember sheet again')
        # drag on the Ember sheet
        await pg.mouse.move(box['x'] + 200, box['y'] + 250); await pg.mouse.down(); await pg.mouse.move(box['x'] + 120, box['y'] + 200, steps=6); await pg.mouse.up(); await pg.wait_for_timeout(400)
        await pg.click('[data-tab=base]'); await pg.wait_for_timeout(300); check(await pg.locator('.em-tog').is_hidden(), 'base tab: toggle hidden')
        await pg.click('[data-tab=sites]'); await pg.wait_for_timeout(300)
        # ---- tribute and Kiln Flats over several mornings ----
        await dst(4)
        r = json.loads(await ev("(() => { const out = []; for (let i = 0; i < 4; i++) { const e0 = SAVE.stock.ember; SAVE.flags.forceEv = null; const rep = advanceDay(); SAVE.dayEvent && resolveDayEvent(null); out.push({ d: SAVE.day, yard: rep.yard.filter(y => y[1] === 'ember'), loy: SAVE.desert.tesh.loyalty, de: SAVE.stock.ember - e0, ev: rep.events.map(e => e.t.slice(0, 50)) }); } return JSON.stringify(out); })()"))
        for x in r: print('  morning', x)
        check(all(any(y[0] == 'Tesh tribute' for y in x['yard']) for x in r), 'tribute every morning as vassals')
        check(all(any(y[0] == 'Kiln Flats' for y in x['yard']) for x in r), 'Kiln Flats digs every night')
        check(r[-1]['loy'] >= 70, 'loyalty grows with the water plant (well 2)')
        # damaged claim: half, and the repair button
        await ev("(() => { SAVE.desert.claim = 2; refreshViews(); return 1; })()")
        n = await ev("nightlyOutput().find(o => /^Kiln/.test(o.label)).n"); check(n == 5, f'damaged claim digs half ({n})')
        await pg.click('[data-tab=contracts]'); await pg.click('[data-tab=sites]'); await pg.wait_for_timeout(300)
        await pg.click('[data-emfix]'); await pg.wait_for_timeout(200); check(await ev("SAVE.desert.claim") == 1, 'repair the vent heads')
        # ---- every desert event, every choice ----
        evs = ['ds_gift', 'ds_rifles', 'ds_envoy', 'ds_pumps', 'ds_dispute', 'ds_scouts']
        for eid in evs:
            opts = json.loads(await ev(f"(() => {{ SAVE.flags.forceEv = '{eid}'; const rep = advanceDay(); return JSON.stringify(rep.dev ? (rep.dev.opts || []).map(o => o.id) : null); }})()"))
            dev = await ev("SAVE.report.dev ? SAVE.report.dev.id + ': ' + SAVE.report.dev.t.slice(0, 70) : 'none'")
            check(dev.startswith(eid), f'{eid} fires: {dev}')
            if opts:
                for o in opts:
                    res = await ev(f"(() => {{ const l0 = SAVE.desert.tesh.loyalty, c0 = SAVE.credits; SAVE.dayEvent = {{ id: '{eid}', data: {{}}, def: '{opts[-1]}' }}; const r = resolveDayEvent('{o}'); return '{o}: ' + (r ? r.t.slice(0, 60) : 'null') + ' | loy ' + l0 + '->' + SAVE.desert.tesh.loyalty + ' cr ' + (SAVE.credits - c0); }})()")
                    print('   ', res)
                    await ev("(() => { delete SAVE.desert.flags.camp_rifles; delete SAVE.desert.flags.camp_scouts; return 1; })()")
        dry = await ev("(() => { SAVE.desert.flags.camp_dry = SAVE.day + 1; const rep = advanceDay(); return rep.yard.filter(y => y[0] === 'Tesh tribute').length + ':' + rep.events.map(e => e.t.slice(0, 30)).join('/'); })()")
        check(dry.startswith('0:'), f'no tribute while the pumps are buried ({dry[:60]})')
        await ev("(() => { delete SAVE.desert.flags.camp_dry; return 1; })()")
        # ---- the break and the amends ----
        br = await ev("(() => { SAVE.flags.forceEv = null; SAVE.desert.tesh.loyalty = 9; SAVE.desert.base.well = 0; const rep = advanceDay(); return SAVE.desert.tesh.rel + ' | ' + rep.events.map(e => e.t.slice(0, 40)).join(' / '); })()")
        check(br.startswith('broken'), f'loyalty under 10 breaks the oath ({br[:90]})')
        await ev("(() => { SAVE.dayEvent && resolveDayEvent(null); advanceDay(); SAVE.dayEvent && resolveDayEvent(null); return 1; })()")
        am = await ev("(() => { const rep = advanceDay(); return rep.dev ? rep.dev.id : 'none'; })()")
        check(am == 'ds_amends', f'the amends offer comes ({am})')
        await pg.click('[data-tab=contracts]'); await pg.wait_for_timeout(200)
        fix = await ev("(() => { const r = resolveDayEvent('amends'); return SAVE.desert.tesh.rel + ' aux ' + SAVE.desert.tesh.aux + ' loy ' + SAVE.desert.tesh.loyalty + ' | ' + (r ? r.t.slice(0, 60) : ''); })()")
        check(fix.startswith('vassal'), f'amends restore the oath ({fix})')
        await ev("(() => { SAVE.desert.base.well = 2; SAVE.desert.tesh.loyalty = 70; return 1; })()")
        # ---- the brief: Tesh auxiliaries, and the bands in a mission ----
        await ev("(() => { SAVE.desert.flags.camp_scouts = 1; SAVE.contracts.push({ id: ++SAVE.seq, kind: 'd_test' }); renderHQ(); return 1; })()")
        await pg.click('[data-tab=contracts]'); await pg.wait_for_timeout(200)
        cid = await ev("SAVE.contracts.find(c => c.kind === 'd_test').id")
        await pg.click(f'[data-c="{cid}"]'); await pg.wait_for_selector('[data-act=deploy]'); await pg.wait_for_timeout(200)
        na = await pg.locator('[data-aux]').count(); check(na == 2, f'brief shows {na} Tesh bands')
        await pg.evaluate("() => document.querySelector('[data-aux]').scrollIntoView({ block: 'center' })"); await pg.wait_for_timeout(150)
        await pg.screenshot(path='shots/v31_camp_brief.png')
        await pg.click('[data-aux="1"]'); await pg.wait_for_timeout(100)
        check(await pg.locator('[data-aux].on').count() == 1, 'toggle off the second band')
        await pg.click('[data-aux="1"]'); await pg.wait_for_timeout(100)
        check(await pg.locator('[data-aux].on').count() == 2, 'and back on')
        await pg.click('[data-act=deploy]'); await pg.wait_for_selector('#hud-top:not([hidden])', timeout=20000); await pg.wait_for_timeout(500)
        bands = await ev("(G.dsAux || []).map(sq => sq.name + ' ' + sq.members.length).join(', ')")
        check(bands.count('Tesh') == 3, f'bands in the mission: {bands}')
        for i in range(60):
            await pg.evaluate("() => { const { G } = window.__S(); if (G && G.state === 'startup') return; }")
            await pg.wait_for_timeout(250)
        st = await ev("G.state + ' t' + Math.round(G.t) + ' bands at ' + G.dsAux.map(sq => { const c = squadCenter(sq); return Math.round(hyp(c.x - G.mech.x, c.y - G.mech.y)); }).join('/') + ' tesh alive ' + teshAlive()")
        print('  mission:', st)
        await pg.screenshot(path='shots/v31_camp_aux.png')
        # win it on paper: the result settles loyalty and the Records
        res = await ev("(() => { const l0 = SAVE.desert.tesh.loyalty; G.ds.teshLost = 3; G.dsTF = [{ n: 'Oro', sq: 'Tesh spears' }, { n: 'Mirr', sq: 'Tesh spears' }, { n: 'Kesh', sq: 'Tesh spears' }]; G.dsAux[0].members.slice(0, 3).forEach(s => s.dead = true); G.dsKv = { spear: 5, pot: 1 }; const r = applyResult(true); return 'loy ' + l0 + '->' + SAVE.desert.tesh.loyalty + ' rest ' + JSON.stringify(SAVE.desert.tesh.auxRest) + ' | ' + JSON.stringify(SAVE.desert.flags.camp_rec).slice(0, 200); })()")
        print('  settle:', res)
        check('"n":1' in res, 'a mauled band rests until tomorrow')
        check(await ev("emcAuxAvail()") == 1, 'one band ready for the rest of the day')
        await ev("(() => { G.state = 'ending'; openHQ(); return 1; })()"); await pg.wait_for_timeout(300)
        for tab in ('kills', 'fallen', 'money', 'overview'):
            html = await ev(f"(() => {{ recTab = '{tab}'; return recPage(recStats()); }})()")
            check('Ember Sea' in html or 'Tesh' in html, f'Records {tab}: has the Ember Sea')
        await ev("(() => { recTab = 'fallen'; openRecords(); return 1; })()"); await pg.wait_for_timeout(300)
        await pg.screenshot(path='shots/v31_camp_records.png')
        print('ERRORS', errs[:8] if errs else 'none'); print('FAILS', fails or 'none')
        await b.close()
asyncio.run(main())
