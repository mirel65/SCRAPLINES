# V31 missions B: Hold Kiln Flats off the field. "Send a detachment" from the brief, the expiry of an ignored attack,
# and the morning attack roll. Usage: python3 missB31_disp.py $PWD/page31.html
import asyncio, sys, json
from playwright.async_api import async_playwright
URL = 'file://' + sys.argv[1]
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        pg = await ctx.new_page()
        pg.on('pageerror', lambda e: errs.append('pageerror: ' + str(e)))
        pg.on('console', lambda m: errs.append('console: ' + m.text) if m.type == 'error' else None)
        await pg.goto(URL); await pg.wait_for_selector('[data-act=intro]', timeout=20000)
        await pg.click('[data-act=intro]'); await pg.wait_for_timeout(500)
        await pg.evaluate("""() => { const S = window.__S().SAVE; S.credits = 600000; S.base = { cmd: 3, motor: 2, walls: 1, pad: 2, barracks: 3, hangar: 2, mine: 2, med: 1, comms: 1, defense: 2, refinery: 0, depot: 0, quarters: 0, airship: 1 }; S.stage = 2;
          S.garrison = [{key:'BRAVO',type:'rifle'},{key:'CHARLIE',type:'breach'}]; S.squads = [{key:'ALPHA',type:'rifle'},{key:'DELTA',type:'marks'},{key:'ECHO',type:'breach'}]; S.day = 12; window.__S().openHQ(); }""")
        await pg.evaluate("() => window.__S().ev(`(() => { const d = newDesert(); for (const id of ['d_survey','d_landfall','d_water','d_claim']) d.done[id] = 10; d.stage = 2; d.base.cmd = 1; d.base.pad = 1; d.tesh.rel = 'vassal'; d.tesh.aux = 2; d.claim = 1; d.flags.mB_claimDay = 10; SAVE.desert = d; desertFill(); refreshViews(true); })()`)")
        results = {}
        for label, pickW, sq in [('walker+2', True, 2), ('2 squads', False, 2), ('1 squad', False, 1)]:
            await pg.evaluate("() => { const S = window.__S(); const s = S.SAVE; for (const k in s.walkers) { s.walkers[k].outDay = 0; s.walkers[k].ready = 0; } s.squads.forEach(q => q.outDay = 0); s.desert.claim = 1; s.contracts = s.contracts.filter(c => c.kind !== 'd_cdef'); s.contracts.push({ id: ++s.seq, kind: 'd_cdef', deadline: s.day + 1 }); S.renderHQ(); }")
            await pg.click('[data-tab=contracts]'); await pg.wait_for_timeout(150)
            cid = await pg.evaluate("() => window.__S().SAVE.seq")
            card = await pg.locator(f'[data-c="{cid}"]').inner_text()
            await pg.click(f'[data-c="{cid}"]'); await pg.wait_for_selector('#disp-b')
            if not pickW and await pg.locator('[data-wk=""]').count(): await pg.click('[data-wk=""]'); await pg.wait_for_timeout(80)
            on = await pg.evaluate("() => [...document.querySelectorAll('#team .tm.on')].map(e => e.dataset.tm)")
            keys = await pg.evaluate("() => window.__S().SAVE.squads.map(s => s.key)")
            want = keys[:sq]
            for k in keys:
                sel = k in (on or [])
                if (k in want) != sel and await pg.locator(f'[data-tm="{k}"]').count(): await pg.click(f'[data-tm="{k}"]'); await pg.wait_for_timeout(60)
            est = await pg.locator('#disp-b small').inner_text()
            if label == 'walker+2': await pg.screenshot(path='shots/v31_missB_cdef_brief.png')
            c0 = await pg.evaluate("() => window.__S().SAVE.credits")
            await pg.click('#disp-b'); await pg.wait_for_selector('[data-act=hq]')
            txt = (await pg.locator('#overlay').inner_text()).replace('\n', ' | ')
            if label == 'walker+2': await pg.screenshot(path='shots/v31_missB_cdef_disp.png')
            st = await pg.evaluate("() => JSON.stringify([window.__S().SAVE.desert.claim, window.__S().SAVE.credits, window.__S().SAVE.contracts.filter(c => c.kind === 'd_cdef').length])")
            print(f'== DISPATCH {label}: card [{card[:160]}]\n   estimate: {est}\n   result: {txt[:520]}\n   claim/credits/left: {st} (credits before {c0})')
            await pg.click('[data-act=hq]'); await pg.wait_for_timeout(150)
        # an ignored attack: the deadline passes overnight
        r = await pg.evaluate("""() => window.__S().ev(`(() => { SAVE.unlimited = false; SAVE.desert.claim = 1; SAVE.contracts = SAVE.contracts.filter(c => c.kind !== 'd_cdef'); SAVE.contracts.push({ id: nid(), kind: 'd_cdef', deadline: SAVE.day - 1 });
          const c0 = SAVE.credits, rep = advanceDay(); return JSON.stringify({ claim: SAVE.desert.claim, events: rep.events.map(e => e.t).filter(t => /Kiln/.test(t)), lines: rep.lines.filter(l => /Kiln/.test(l[0])) }); })()`)""")
        print('== EXPIRE', r)
        # the attack roll: 300 mornings with the claim held, count how often Hold Kiln Flats is posted
        r = await pg.evaluate("""() => window.__S().ev(`(() => { let n = 0, n2 = 0; const u0 = SAVE.unlimited; SAVE.unlimited = false; for (let i = 0; i < 300; i++) { SAVE.desert.claim = 1; SAVE.desert.flags.vashkar = i >= 150; SAVE.contracts = SAVE.contracts.filter(c => c.kind !== 'd_cdef'); advanceDay(); if (SAVE.contracts.some(c => c.kind === 'd_cdef')) { if (i < 150) n++; else n2++; } } SAVE.unlimited = u0; return JSON.stringify({ before: (n / 150).toFixed(3), afterVashkar: (n2 / 150).toFixed(3) }); })()`)""")
        print('== ROLL', r)
        print('ERRORS:', errs[:8] if errs else 'none')
        await b.close()
asyncio.run(main())
