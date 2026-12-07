# V31 base fork: the Redwell view on the base screen at several levels, the tap panel, the build list, the main view
# unchanged, and the old-save path (no desert data) opening the Base tab. Usage: python3 redwell31_view.py $PWD/page31.html
import asyncio, sys, os
from playwright.async_api import async_playwright
URL = 'file://' + sys.argv[1]
SHIP = len(sys.argv) > 2 and sys.argv[2] == 'ship'
LEVELS = {
  'lv1': "{ cmd: 1, walls: 0, turrets: 0, pad: 1, hangar: 0, depot: 0, well: 0 }",
  'mid': "{ cmd: 2, walls: 1, turrets: 2, pad: 1, hangar: 1, depot: 1, well: 1 }",
  'max': "{ cmd: 3, walls: 2, turrets: 3, pad: 2, hangar: 2, depot: 2, well: 2 }",
  'nowall': "{ cmd: 3, walls: 0, turrets: 3, pad: 2, hangar: 2, depot: 2, well: 2 }",
}
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        pg = await ctx.new_page()
        pg.on('pageerror', lambda e: errs.append('pageerror: ' + str(e)))
        pg.on('console', lambda m: errs.append('console: ' + m.text) if m.type == 'error' else None)
        await pg.goto(URL)
        await pg.wait_for_selector('[data-act=intro]', timeout=20000)
        await pg.click('[data-act=intro]'); await pg.wait_for_timeout(500)
        if SHIP:
            # the shipped page: an old save without desert data, set straight into storage, then reload
            await pg.evaluate("""() => { const raw = localStorage.getItem('scrapline-v14-save'); const s = JSON.parse(raw); s.stage = 2; s.day = 9; s.base.cmd = 3; delete s.desert; if (s.stock) delete s.stock.ember; localStorage.setItem('scrapline-v14-save', JSON.stringify(s)); }""")
            await pg.reload(); await pg.wait_for_timeout(800)
            if await pg.locator('[data-act=intro]').count(): await pg.click('[data-act=intro]'); await pg.wait_for_timeout(400)
            if await pg.locator('[data-act=hq]').count(): await pg.click('[data-act=hq]'); await pg.wait_for_timeout(300)
            await pg.click('[data-tab=base]'); await pg.wait_for_timeout(700)
            sw = await pg.evaluate("() => !document.getElementById('hq-bsw')")
            print('SHIP old save: base tab ok, switcher hidden =', sw)
            await pg.screenshot(path='shots/v31_base_ship_oldsave.png')
            await b.close(); print('ERRORS:', errs[:10] if errs else 'none'); return
        S = "window.__S()"
        await pg.evaluate(f"() => {{ const S = {S}, s = S.SAVE; s.credits = 5e6; s.stage = 2; s.garrison = [{{key:'BRAVO',type:'rifle'}},{{key:'CHARLIE',type:'breach'}}]; s.squads = [{{key:'ALPHA',type:'rifle'}},{{key:'DELTA',type:'marks'}}]; s.day = 12; for (const id in S.BLD) s.base[id] = S.BLD[id].lv.length - 1; s.building = []; S.seedContracts(); S.openHQ(); }}")
        await pg.wait_for_timeout(400)
        # before founding: no switcher on the Base tab
        await pg.click('[data-tab=base]'); await pg.wait_for_timeout(600)
        print('before founding, switcher hidden =', await pg.evaluate("() => !document.getElementById('hq-bsw')"))
        await pg.screenshot(path='shots/v31_base_main_before.png')
        for name, lv in LEVELS.items():
            rel = 'vassal' if name == 'max' else 'friends' if name == 'mid' else 'none'
            await pg.evaluate(f"() => {S}.ev(`(() => {{ const d = SAVE.desert; d.stage = 2; d.done.d_survey = 1; d.done.d_landfall = 2; d.base = Object.assign(d.base, {lv}); d.tesh.rel = '{rel}'; d.tesh.aux = {2 if rel == 'vassal' else 0}; d.flags.base_day = 10; d.flags.base_q = []; writeSave(); rwOnView = true; rwSel = null; hqTab = 'base'; renderHQ(); drawHQView(); }})()`)")
            await pg.wait_for_timeout(900)
            await pg.evaluate("() => window.scrollTo(0, 0)")
            await pg.screenshot(path=f'shots/v31_base_rw_{name}.png')
            print(name, 'ok')
        # the build list
        await pg.evaluate("() => document.querySelector('#hq-body').scrollIntoView()")
        await pg.wait_for_timeout(200)
        await pg.screenshot(path='shots/v31_base_rw_list.png', full_page=True)
        # tap the depot in the picture: its panel opens
        await pg.evaluate(f"() => {S}.ev(`(() => {{ Object.assign(SAVE.desert.base, {LEVELS['mid']}); renderHQ(); drawHQView(); }})()`)")
        await pg.evaluate("() => window.scrollTo(0, 0)"); await pg.wait_for_timeout(500)
        box = await pg.locator('#hq-view').bounding_box()
        tap = await pg.evaluate(f"() => {S}.ev(`(() => {{ const V = RW.VIEW; return [(RW.DEPOT.x - (V.cx - V.w / 2)) / V.w, (RW.DEPOT.y - (V.cy - V.h / 2)) / V.h]; }})()`)")
        await pg.wait_for_timeout(400); box = await pg.locator('#hq-view').bounding_box()
        await pg.tap('#hq-view', position={'x': box['width'] * tap[0], 'y': box['height'] * tap[1]}); await pg.wait_for_timeout(400)
        print('tap ->', await pg.evaluate(f"() => {S}.ev('rwSel')"), '| panel:', (await pg.locator('#hq-bp').inner_text())[:160].replace('\n', ' | '))
        await pg.screenshot(path='shots/v31_base_rw_panel.png')
        # order an upgrade from the panel: it queues, the morning report finishes it
        before = await pg.evaluate(f"() => {S}.ev('JSON.stringify([SAVE.desert.base.depot, SAVE.desert.flags.base_q])')")
        await pg.click('#hq-bp [data-rwb]'); await pg.wait_for_timeout(300)
        mid = await pg.evaluate(f"() => {S}.ev('JSON.stringify([SAVE.desert.base.depot, SAVE.desert.flags.base_q])')")
        await pg.evaluate("() => window.scrollTo(0, 0)"); await pg.wait_for_timeout(300)
        await pg.screenshot(path='shots/v31_base_rw_queued.png')
        rep = await pg.evaluate(f"() => {S}.ev(`(() => {{ const r = advanceDay(); return JSON.stringify({{ ev: r.events.map(e => e.t), lines: r.lines.filter(l => /Redwell/.test(l[0])) }}); }})()`)")
        after = await pg.evaluate(f"() => {S}.ev('JSON.stringify([SAVE.desert.base.depot, SAVE.desert.flags.base_q])')")
        print('queue', before, '->', mid, '->', after); print('report', rep)
        # switch back: the main view is unchanged and the main panel works
        await pg.click('[data-bsw=main]'); await pg.wait_for_timeout(700)
        await pg.screenshot(path='shots/v31_base_main_after.png')
        print('walk button:', await pg.locator('#hq-walk').inner_text())
        await pg.click('[data-bsw=rw]'); await pg.wait_for_timeout(500)
        print('walk button (rw):', await pg.locator('#hq-walk').inner_text(), '| music view', await pg.evaluate(f"() => {S}.ev('DS_VIEW')"))
        await pg.click('[data-tab=contracts]'); await pg.wait_for_timeout(300)
        print('contracts tab: switcher hidden =', await pg.evaluate("() => !document.getElementById('hq-bsw')"), '| music view', await pg.evaluate(f"() => {S}.ev('DS_VIEW')"))
        await b.close(); print('ERRORS:', errs[:10] if errs else 'none')
asyncio.run(main())
