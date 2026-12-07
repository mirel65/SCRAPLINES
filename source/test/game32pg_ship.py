import asyncio, sys, json, os
from playwright.async_api import async_playwright
# PG-13 edition release checks on the shipped page (no test hook): no cheat UI anywhere on a fresh save, and an old
# test-mode save (unlimited: true) converts to a normal one on load.
#   python3 game32pg_ship.py $PWD/page32pg_ship.html $PWD/page32pg.html
SHIP, TESTP = 'file://' + sys.argv[1], 'file://' + sys.argv[2]
KEY = 'scraplines-pg13-save'
BAD = ['test mode', 'Unlimited', 'unlimited', 'Build everything', 'Strip back', 'Skip the landfall', 'Build free']
async def text(pg): return await pg.evaluate("() => document.body.innerText")
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'fonts' not in m.text else None)
        await pg.goto(SHIP); await pg.wait_for_selector('[data-act=intro]'); await pg.click('[data-act=intro]'); await pg.wait_for_timeout(600)
        found = []
        for tab in ['contracts', 'base', 'sites', 'market', 'army']:
            if await pg.locator(f'[data-tab={tab}]').count():
                await pg.click(f'[data-tab={tab}]'); await pg.wait_for_timeout(300)
                t = await text(pg); found += [(tab, w) for w in BAD if w in t]
                await pg.screenshot(path=f'shots/v32pg_game_fresh_{tab}.png', full_page=True)
        await pg.evaluate("() => window.scrollTo(0, document.body.scrollHeight)"); await pg.wait_for_timeout(200)
        await pg.screenshot(path='shots/v32pg_game_footer.png')
        foot = await pg.evaluate("() => { const f = document.querySelector('.hq-foot'); return f ? f.innerText : ''; }")
        print('FOOTER:', foot.replace('\n', ' | '))
        if await pg.locator('#hq-settings').count():
            await pg.locator('#hq-settings').first.click(); await pg.wait_for_timeout(400)
            t = await text(pg); found += [('settings', w) for w in BAD if w in t]
            await pg.screenshot(path='shots/v32pg_game_settings.png', full_page=True)
            for sel in ['[data-act=close]', '#set-close', '[data-act=hq]', '.ov-close']:
                if await pg.locator(sel).count(): await pg.locator(sel).first.click(); await pg.wait_for_timeout(300); break
        print('FRESH SAVE:', await pg.evaluate("k => { const s = JSON.parse(localStorage.getItem(k)); return JSON.stringify({ unlimited: s.unlimited, credits: s.credits, contracts: s.contracts.map(c => c.kind) }); }", KEY))
        print('CHEAT TEXT FOUND:', found or 'none')
        # an old save from the test-mode era: built up for free, unlimited on, a small balance, a crowded board
        ctx2 = await b.new_context(viewport={'width': 390, 'height': 844}); tp = await ctx2.new_page(); await tp.goto(TESTP); await tp.wait_for_selector('[data-act=intro]'); await tp.click('[data-act=intro]'); await tp.wait_for_timeout(400)
        old = await tp.evaluate("""() => { const S = window.__S(), s = S.SAVE; s.stage = 2; s.day = 9; s.credits = 31000; s.unlimited = true;
            s.base = Object.assign(s.base, { cmd: 3, barracks: 2, hangar: 1, mine: 2, pad: 1, walls: 1, defense: 2 });
            s.sites.r9 = { status: 'owned', drill: 2, turrets: 1, sandbags: 0, floods: 0, fence: 0 };
            s.garrison = [{ key: 'BRAVO', type: 'rifle' }]; s.squads = [{ key: 'ALPHA', type: 'rifle' }, { key: 'CHARLIE', type: 'breach' }];
            S.seedContracts(); return JSON.stringify(s); }""")
        await ctx2.close()
        o = json.loads(old); print('OLD SAVE: unlimited', o['unlimited'], 'credits', o['credits'], 'board', len(o['contracts']), [c['kind'] for c in o['contracts']])
        await pg.evaluate("([k, v]) => localStorage.setItem(k, v)", [KEY, old])
        await pg.reload(); await pg.wait_for_timeout(800)
        if await pg.locator('[data-act=intro]').count(): await pg.click('[data-act=intro]'); await pg.wait_for_timeout(400)
        if await pg.locator('[data-act=hq]').count(): await pg.click('[data-act=hq]'); await pg.wait_for_timeout(400)
        await pg.click('[data-tab=contracts]'); await pg.wait_for_timeout(300)
        cr = await pg.evaluate("() => (document.querySelector('#hq-cr') || {}).textContent")
        conv = json.loads(await pg.evaluate("k => localStorage.getItem(k)", KEY))
        print('CONVERTED: unlimited', conv['unlimited'], 'credits', conv['credits'], 'HQ shows', cr, 'board', len(conv['contracts']), [c['kind'] for c in conv['contracts']])
        t = await text(pg); print('CHEAT TEXT AFTER LOAD:', [w for w in BAD if w in t] or 'none')
        await pg.screenshot(path='shots/v32pg_game_converted.png', full_page=True)
        await b.close(); print('ERRORS', errs or 'none')
asyncio.run(main())
