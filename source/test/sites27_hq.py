import asyncio, sys, json
from playwright.async_api import async_playwright
# The HQ Sites tab at phone size: every site's preview picture (canvas[data-sv]) at a given state, one shot each,
# plus a contact sheet of them.  python3 sites27_hq.py page27.html <state: max|fresh|ruins> [ids]
FF = "(() => { let now = 0; window.requestAnimationFrame = cb => setTimeout(() => { now += 50; cb(now); }, 0); performance.now = () => now; })();"
STATES = {'max': {'status': 'owned', 'drill': 3, 'turrets': 2, 'sandbags': 1, 'floods': 1, 'fence': 1},
          'fresh': {'status': 'owned', 'drill': 1, 'turrets': 0, 'sandbags': 0, 'floods': 0, 'fence': 0},
          'ruins': {'status': 'overrun', 'drill': 2, 'turrets': 1, 'sandbags': 1, 'floods': 1, 'fence': 1}}
async def main():
    url, state = sys.argv[1], sys.argv[2]
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        await pg.add_init_script(FF)
        await pg.goto('file://' + url); await pg.wait_for_selector('[data-act=intro]'); await pg.click('[data-act=intro]'); await pg.wait_for_timeout(400)
        await pg.click('[data-skip]'); await pg.wait_for_selector('[data-act=hq]'); await pg.click('[data-act=hq]'); await pg.wait_for_timeout(400)
        ids = sys.argv[3].split(',') if len(sys.argv) > 3 else await pg.evaluate("() => window.__S().ev('SITES').map(s => s.id)")
        await pg.evaluate("([ids, st]) => { const S = window.__S(), s = S.SAVE; s.stage = 2; s.base.cmd = 5; for (const id of ids) s.sites[id] = Object.assign({}, st); S.renderHQ(); }", [ids, STATES[state]])
        await pg.click('[data-tab=sites]'); await pg.wait_for_timeout(600)
        for sid in ids:
            el = await pg.query_selector(f'canvas[data-sv="{sid}"]')
            if not el: print('no preview', sid); continue
            await el.scroll_into_view_if_needed(); await pg.wait_for_timeout(250)
            await pg.evaluate("id => { const S = window.__S(); S.ev('drawSitePreview')(document.querySelector(`canvas[data-sv=\"${id}\"]`), S.ev('siteDef')(id)); }", sid)
            await el.screenshot(path=f'shots/v27_sites_hq_{state}_{sid}.png'); print('shot', sid)
        await b.close(); print('ERRORS', errs or 'none')
asyncio.run(main())
