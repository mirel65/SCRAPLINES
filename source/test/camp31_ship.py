# V31 camp on the shipped page (no test hook): an old save without any desert data, and a sworn-Tesh save, both
# loaded from browser storage; the Sites tab and its Ember sheet, and a morning with tribute through the real UI.
import asyncio, os, json
from playwright.async_api import async_playwright
KEY = 'scrapline-v14-save'
async def make_saves(b):
    pg = await b.new_page()
    await pg.goto('file://' + os.path.abspath('page31.html')); await pg.wait_for_selector('[data-act=intro]'); await pg.click('[data-act=intro]'); await pg.wait_for_timeout(300)
    ev = lambda s: pg.evaluate("s => window.__S().ev(s)", s)
    await ev("(() => { SAVE.stage = 2; SAVE.day = 14; SAVE.credits = 400000; SAVE.unlimited = false; for (const id in BLD) SAVE.base[id] = Math.min(3, BLD[id].lv.length - 1); SAVE.building = []; seedContracts(); return 1; })()")
    old = json.loads(await ev("JSON.stringify(SAVE)"))
    old.pop('desert', None); old['stock'].pop('ember', None); old['market']['f'].pop('ember', None); old['market']['prev'].pop('ember', None)
    await ev("(() => { const d = SAVE.desert; for (const id of ['d_survey', 'd_landfall', 'd_water', 'd_maw', 'd_nests', 'd_oath', 'd_claim']) d.done[id] = 10; d.stage = 2; Object.assign(d.base, { cmd: 2, pad: 1, well: 1 }); d.tesh.rel = 'vassal'; d.tesh.aux = 2; d.tesh.loyalty = 66; d.claim = 1; SAVE.contracts = SAVE.contracts.filter(c => !/^d_/.test(c.kind)); return 1; })()")
    sworn = json.loads(await ev("JSON.stringify(SAVE)"))
    await pg.close()
    return old, sworn
async def run(b, save, tag, errs):
    ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True)
    await ctx.add_init_script("localStorage.setItem(%s, %s)" % (json.dumps(KEY), json.dumps(json.dumps(save))))
    pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(f'{tag}: {e}')); pg.on('console', lambda m: errs.append(f'{tag} console: {m.text}') if m.type == 'error' else None)
    await pg.goto('file://' + os.path.abspath('page31_ship.html')); await pg.wait_for_timeout(1500)
    if await pg.locator('[data-act=intro]').count() and await pg.locator('[data-act=intro]').is_visible(): await pg.click('[data-act=intro]'); await pg.wait_for_timeout(400)
    await pg.click('[data-tab=sites]'); await pg.wait_for_timeout(700)
    tog = await pg.locator('.em-tog').is_visible()
    out = {'toggle': tog}
    if tog:
        await pg.click('.em-tog [data-em=e]'); await pg.wait_for_timeout(900); await pg.screenshot(path=f'shots/v31_camp_ship_{tag}.png')
        out['panel'] = (await pg.locator('#hq-body').inner_text())[:160].replace('\n', ' | ')
    await pg.click('[data-tab=contracts]'); await pg.wait_for_timeout(200)
    if await pg.locator('[data-wait]').count():
        await pg.click('[data-wait]'); await pg.wait_for_timeout(150)
        if await pg.locator('[data-wait].armed').count(): await pg.click('[data-wait]')
        await pg.wait_for_selector('[data-act=hq]', timeout=8000)
        rep = (await pg.locator('#overlay').inner_text()).replace('\n', ' | ')
        out['report'] = 'Tesh tribute' in rep and 'Kiln Flats' in rep
        out['report_txt'] = rep[:300]
        await pg.screenshot(path=f'shots/v31_camp_ship_{tag}_report.png', full_page=False)
        await pg.click('[data-act=hq]'); await pg.wait_for_timeout(300)
    saved = await pg.evaluate("k => { const s = JSON.parse(localStorage.getItem(k)); return JSON.stringify({ desert: !!s.desert, stage: s.desert && s.desert.stage, rel: s.desert && s.desert.tesh.rel, ember: s.stock.ember }); }", KEY)
    out['saved'] = saved
    await ctx.close(); return out
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []
        old, sworn = await make_saves(b)
        print('old save has desert:', 'desert' in old)
        o = await run(b, old, 'old', errs); print('OLD', o)
        s = await run(b, sworn, 'sworn', errs); print('SWORN', {k: v for k, v in s.items() if k != 'report_txt'}); print('  report:', s.get('report_txt', '')[:300])
        ok = (not o['toggle']) and '"desert":true' in o['saved'] and s['toggle'] and s.get('report')
        print('RESULT', 'PASS' if ok and not errs else 'FAIL'); print('ERRORS', errs[:6] or 'none')
        await b.close()
asyncio.run(main())
