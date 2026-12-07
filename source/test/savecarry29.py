import asyncio, sys, json
from playwright.async_api import async_playwright
# A save made in an older version (V27 / V28 shipped pages) carried into V29 with a save code through the Settings UI,
# plus a plain localStorage carry-over on the same origin.   python3 savecarry29.py old_ship.html new_ship.html
async def main():
    old, new = sys.argv[1], sys.argv[2]
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []
        ctx = await b.new_context(viewport={'width': 390, 'height': 844})
        pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
        # 1. play the old version: landfall skipped via a stored save would need the hook, so build the save by hand
        await pg.goto('file://' + old); await pg.wait_for_selector('[data-act=intro]'); await pg.wait_for_timeout(300)
        code = await pg.evaluate("""async () => {
          const k = 'scrapline-v14-save', s = JSON.parse(localStorage.getItem(k) || 'null');
          return s ? 'HAS' : 'NONE'; }""")
        print('old page first run save:', code)
        await b.close()
    # 2. use the test pages (with the hook) to make a mid-game save in the old build and carry it
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}); pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file://' + sys.argv[3]); await pg.wait_for_selector('[data-act=intro]'); await pg.click('[data-act=intro]'); await pg.wait_for_timeout(300)
        await pg.click('[data-skip]'); await pg.wait_for_selector('[data-act=hq]'); await pg.click('[data-act=hq]'); await pg.wait_for_timeout(400)
        code = await pg.evaluate("""async () => { const S = window.__S(), s = S.SAVE; s.unlimited = false; s.credits = 321000; s.day = 14;
          Object.assign(s.base, { cmd: 4, walls: 2, defense: 2, barracks: 3, hangar: 2 });
          for (const id of ['s7', 'bb', 'oc']) s.sites[id] = { status: 'owned', drill: 2, turrets: 1, sandbags: 1, floods: 1, fence: 1 };
          s.flags = s.flags || {}; s.flags.camp = { oc: { k: 0.75, until: 16 } };
          s.contracts.push({ id: 991, kind: 'defend', site: 'bb', deadline: 15 });
          localStorage.setItem('scrapline-v14-save', JSON.stringify(s)); return await S.ev('makeSaveCode()'); }""")
        print('code from old build:', code[:24], '...', len(code), 'chars')
        await b.close()
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}); pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file://' + new); await pg.wait_for_selector('[data-act=intro]'); await pg.click('[data-act=intro]'); await pg.wait_for_timeout(500)
        # the fresh new version shows the landfall; open settings from the HQ footer/header
        if await pg.locator('[data-act=hq]').count(): await pg.click('[data-act=hq]'); await pg.wait_for_timeout(300)
        sel = await pg.evaluate("() => [...document.querySelectorAll('button')].filter(b => /settings/i.test(b.textContent) && b.offsetParent).map(b => b.outerHTML.slice(0, 80))")
        print('settings buttons:', sel)
        await pg.locator('button:has-text("Settings")').first.click(); await pg.wait_for_timeout(300)
        await pg.click('[data-set=load]'); await pg.fill('#set-paste', code); await pg.click('[data-set=check]'); await pg.wait_for_timeout(500)
        print('check:', await pg.locator('#set-load-msg').inner_text())
        await pg.click('[data-set=replace]'); await pg.wait_for_timeout(800)
        st = await pg.evaluate("() => { const s = JSON.parse(localStorage.getItem('scrapline-v14-save')); return { day: s.day, credits: s.credits, unlimited: s.unlimited, cmd: s.base.cmd, sites: Object.keys(s.sites).filter(k => s.sites[k].status === 'owned'), camp: s.flags && s.flags.camp, contracts: s.contracts.map(c => c.kind + ':' + (c.site || '')) }; }")
        print('new build save after load:', json.dumps(st))
        await pg.screenshot(path='shots/v29_savecarry.png')
        txt = (await pg.locator('body').inner_text())[:400].replace('\n', ' | '); print('screen:', txt)
        await b.close(); print('ERRORS', errs or 'none')
asyncio.run(main())
