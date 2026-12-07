import asyncio, sys, json
from playwright.async_api import async_playwright
# A save code made in the ORIGINAL edition (Scrapline 2.0) is pasted into the PG-13 edition's Settings and loaded:
# it must load, and come out clean (no Research Division or shrine jobs, no "taken alive" record), under the PG-13 save
# key, leaving the original edition's save key alone.
#   python3 pg_import32pg.py $PWD/page31.html $PWD/page32pg_ship.html
ORIG, PG = 'file://' + sys.argv[1], 'file://' + sys.argv[2]
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True)
        pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append('orig: ' + str(e)))
        await pg.goto(ORIG); await pg.wait_for_selector('[data-act=intro]'); await pg.click('[data-act=intro]'); await pg.wait_for_timeout(500)
        await pg.evaluate("""() => { const S = window.__S(), s = S.SAVE; s.credits = 900000; s.stage = 2; s.day = 14; s.unlimited = false;
          s.sites.bb.status = 'owned'; s.sites.bb.drill = 2; s.sites.r9.status = 'owned'; s.sites.r9.drill = 1;
          s.flags.camp = { bb: { k: 0.5, until: s.day + 2 } };
          const nid = () => ++s.seq;
          s.contracts = [{ id: nid(), kind: 'cull' }, { id: nid(), kind: 'captives' }, { id: nid(), kind: 'relics', fence: 1, anon: true }, { id: nid(), kind: 'trophy', fence: 2, anon: false }, { id: nid(), kind: 'escort', site: 'bb', pay: 60000 }, { id: nid(), kind: 'hunt' }];
          s.stats = s.stats || {}; s.stats.taken = 6; }""")
        code = await pg.evaluate("() => window.__S().ev('makeSaveCode()')")
        await pg.evaluate('() => window.__S().ev("writeSave()")'); orig0 = await pg.evaluate("() => localStorage.getItem('scrapline-v14-save')")
        print('CODE', code[:16] + '…', len(code), 'chars')
        await pg.close()
        pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append('pg13: ' + str(e)))
        await pg.goto(PG); await pg.wait_for_selector('[data-act=intro]'); await pg.click('[data-act=intro]'); await pg.wait_for_timeout(500)
        await pg.locator('#hq-settings').first.click(); await pg.wait_for_timeout(300)
        await pg.click('[data-set=load]'); await pg.fill('#set-paste', code); await pg.click('[data-set=check]'); await pg.wait_for_timeout(600)
        print('CHECK MSG', (await pg.evaluate("() => (document.querySelector('#set-load-msg') || {}).innerText || ''")).replace('\n', ' | ')[:200])
        await pg.click('[data-set=replace]'); await pg.wait_for_timeout(1200)
        keys = await pg.evaluate("() => Object.keys(localStorage)")
        orig1 = await pg.evaluate("() => localStorage.getItem('scrapline-v14-save')")
        print('ORIGINAL EDITION SAVE UNTOUCHED', orig0 == orig1)
        s = json.loads(await pg.evaluate("() => localStorage.getItem('scraplines-pg13-save')"))
        print('KEYS', keys)
        print('LOADED day', s['day'], 'credits', s['credits'], 'contracts', [c['kind'] for c in s['contracts']], 'taken', (s.get('stats') or {}).get('taken'), 'camp', s['flags'].get('camp'))
        await pg.click('[data-tab=contracts]'); await pg.wait_for_timeout(500)
        t = await pg.evaluate("() => document.body.innerText")
        bad = [w for w in ['Live specimens', 'Survey Area 14', 'gorge shrine', 'Research Division', 'tusks', 'collector', 'Taken alive'] if w in t]
        print('BOARD TEXT BAD', bad or 'none'); print('HOLLOWTUSK CARD', 'RELOCATION' in t and 'Colonial wardens' in t)
        await pg.screenshot(path='shots/v32pg_import_board.png', full_page=True)
        ok = not bad and orig0 == orig1 and all(c['kind'] not in ('cull', 'captives', 'relics') for c in s['contracts']) and not (s.get('stats') or {}).get('taken')
        print('ERRORS', errs or 'none'); print('RESULT', 'PASS' if ok and not errs else 'FAIL')
        await b.close()
asyncio.run(main())
