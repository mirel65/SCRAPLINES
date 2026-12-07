# V31 core: an old (V30) save loads in the shipped page and gets SAVE.desert; the story poster puts a desert job on the
# board of an established save (command post 3, day 6+) outside the cap and keeps it; a desert threat expires.
# usage: python3 desert31_save.py   (uses page31.html and page31_ship.html next to it)
import asyncio, json, os
from playwright.async_api import async_playwright
HERE = os.path.dirname(os.path.abspath(__file__))
async def boot(p, page, init=None):
    b = await p.chromium.launch(); errs = []
    ctx = await b.new_context(viewport={'width': 390, 'height': 844})
    pg = await ctx.new_page()
    pg.on('pageerror', lambda e: errs.append('pageerror: ' + str(e)))
    pg.on('console', lambda m: errs.append('console: ' + m.text) if m.type == 'error' else None)
    if init: await pg.add_init_script(init)
    await pg.goto('file://' + os.path.join(HERE, page)); await pg.wait_for_timeout(1200)
    return b, pg, errs
async def main():
    ok = True
    async with async_playwright() as p:
        # 1. an established save, made on the test page, then turned into a V30 save (no desert, no emberite)
        b, pg, errs = await boot(p, 'page31.html')
        await pg.click('[data-act=intro]'); await pg.wait_for_timeout(300)
        ev = lambda src: pg.evaluate("s => window.__S().ev(s)", src)
        old = await ev("(() => { SAVE.stage = 2; SAVE.unlimited = false; SAVE.day = 9; for (const id in BLD) SAVE.base[id] = Math.min(3, BLD[id].lv.length - 1); seedContracts(); const s = JSON.parse(JSON.stringify(SAVE)); delete s.desert; delete s.stock.ember; delete s.market.f.ember; delete s.market.prev.ember; return JSON.stringify(s); })()")
        # 2. the registry on the test page in shipped mode: a stub d_survey with the plan's requirement, and a stub threat
        r = await ev("""(() => {
          SAVE = JSON.parse(%s); desertFill();
          MISSIONS.d_survey = MISSIONS.d_test; dsReg('d_survey', { title: 'Into the Ember Sea', client: 'ember', type: 'ESCORT', blurb: 'stub', pay: '110,000 cr', req: s => B_('cmd') >= 3 && s.day >= 6 });
          MISSIONS.d_def = MISSIONS.d_test; let expired = 0; dsReg('d_def', { title: 'Hold Redwell', client: 'ember', type: 'DEFEND', threat: true, blurb: 'stub', pay: 'stub', expire: (c, rep) => { expired++; rep.events.push({ t: 'Redwell took a beating.', k: 'bad' }); rep.lines.push(['Redwell repairs', -20000]); } });
          const out = {};
          out.unl = SAVE.unlimited; out.cap = boardCap();
          advanceDay(); out.day1 = SAVE.contracts.map(c => c.kind);
          out.card = contractInfo(SAVE.contracts.find(c => c.kind === 'd_survey'));
          out.dl = deadlineText(SAVE.contracts.find(c => c.kind === 'd_survey'));
          SAVE.contracts.push({ id: nid(), kind: 'd_def', deadline: SAVE.day + 1 });
          const cr0 = SAVE.credits; advanceDay(); out.day2 = SAVE.contracts.map(c => c.kind); out.defDl = deadlineText(SAVE.contracts.find(c => c.kind === 'd_def') || {});
          advanceDay(); out.day3 = SAVE.contracts.map(c => c.kind); out.expired = expired; out.events = SAVE.report.events.map(e => e.t).filter(t => /Redwell/.test(t));
          out.lines = SAVE.report.lines.filter(l => /Redwell/.test(l[0]));
          out.res = RES_ORDER.slice(); SAVE.desert.stage = 1; desertFill(); out.res1 = RES_ORDER.slice();
          return JSON.stringify(out); })()""" % json.dumps(old))
        r = json.loads(r); print('REGISTRY', json.dumps(r)[:1400])
        if 'd_survey' not in r['day1'] or 'd_survey' not in r['day2']: ok = False; print('FAIL: d_survey not posted / not kept')
        if r['expired'] != 1 or 'd_def' in r['day3']: ok = False; print('FAIL: threat expiry')
        if 'ember' in r['res'] or 'ember' not in r['res1']: ok = False; print('FAIL: emberite visibility')
        print('ERRORS(test page):', errs[:6] if errs else 'none'); ok = ok and not errs
        await b.close()
        # 3. the shipped page: the V30 save in localStorage, boot, check what got written back
        init = "localStorage.setItem('scrapline-v14-save', %s);" % json.dumps(old)
        b, pg, errs = await boot(p, 'page31_ship.html', init)
        if await pg.locator('[data-act=intro]').count(): await pg.click('[data-act=intro]'); await pg.wait_for_timeout(300)
        await pg.click('[data-tab=contracts]'); await pg.wait_for_timeout(200)
        if await pg.locator('[data-wait]').count():
            await pg.click('[data-wait]'); await pg.wait_for_timeout(150)
            if await pg.locator('[data-wait].armed').count(): await pg.click('[data-wait]')
            await pg.wait_for_timeout(500)
            if await pg.locator('[data-act=hq]').count(): await pg.click('[data-act=hq]')
        saved = json.loads(await pg.evaluate("() => localStorage.getItem('scrapline-v14-save')"))
        d = saved.get('desert')
        print('SHIP: day', saved['day'], 'desert', json.dumps(d), 'ember stock', saved['stock'].get('ember'), 'market f', saved['market']['f'].get('ember'))
        board = await pg.locator('#hq-body').inner_text()
        print('SHIP board starts:', board[:200].replace('\n', ' | '))
        if not d or d.get('stage') != 0 or saved['stock'].get('ember') != 0: ok = False; print('FAIL: old save not filled')
        print('ERRORS(ship):', errs[:6] if errs else 'none'); ok = ok and not errs
        await b.close()
    print('RESULT', 'PASS' if ok else 'FAIL')
asyncio.run(main())
