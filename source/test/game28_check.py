import asyncio, sys, json
from playwright.async_api import async_playwright
# V28: the labour camp morning events (each option, and a default), their effect on the next night's yard, and the
# supply trucks on the region map.   python3 game28_check.py $PWD/page28.html
SETUP = """() => { const S = window.__S(), s = S.SAVE; s.unlimited = false; s.credits = 400000; s.stage = 2; s.day = 8;
  Object.assign(s.base, { cmd: 4, motor: 2, walls: 2, pad: 2, barracks: 3, hangar: 2, mine: 2, med: 1, comms: 1, defense: 2, airship: 1 });
  for (const id of ['s7', 'bb', 'oc', 'r9', 'gw']) s.sites[id] = { status: 'owned', drill: 2, turrets: 1, sandbags: 1, floods: 1, fence: 1 };
  s.contracts = s.contracts.filter(c => c.kind !== 'landfall'); S.openHQ(); }"""
async def day(pg):
    await pg.evaluate("() => { const s = window.__S().SAVE; s.contracts = s.contracts.filter(c => !['defend', 'base', 'retake'].includes(c.kind)); for (const id in s.sites) if (s.sites[id].status === 'damaged') s.sites[id].status = 'owned'; window.__S().renderHQ(); }")
    await pg.click('[data-tab=contracts]'); await pg.wait_for_timeout(150); await pg.click('[data-wait]'); await pg.wait_for_timeout(120)
    if await pg.locator('[data-wait].armed').count(): await pg.click('[data-wait]')
    try: await pg.wait_for_selector('[data-act=hq]', timeout=8000)
    except Exception:
        await pg.screenshot(path='shots/v28_game_stuck.png'); print('STUCK |', (await pg.locator('#overlay').inner_text()).replace('\n', ' / ')[:600]); raise
async def yard(pg):
    return await pg.evaluate("() => JSON.stringify(window.__S().SAVE.report.yard)")
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        await pg.goto('file://' + sys.argv[1]); await pg.wait_for_selector('[data-act=intro]'); await pg.click('[data-act=intro]'); await pg.wait_for_timeout(400)
        await pg.click('[data-skip]'); await pg.wait_for_selector('[data-act=hq]'); await pg.click('[data-act=hq]'); await pg.wait_for_timeout(600)
        await pg.evaluate(SETUP); await pg.wait_for_timeout(400)
        # the map: three shots 6 s apart
        await pg.click('[data-tab=sites]'); await pg.wait_for_timeout(800)
        el = pg.locator('#hq-view')
        for i in range(3):
            await el.screenshot(path=f'shots/v28_game_map_{i}.png'); await pg.wait_for_timeout(6000)
        # the events: first option, second option, and the default
        for ev, opt in [('escape', 0), ('escape', 1), ('sitdown', 0), ('sitdown', 1), ('sitdown', None), ('penfever', 0), ('penfever', 1)]:
            await pg.evaluate("e => { window.__S().SAVE.flags.forceEv = e; }", ev)
            await day(pg)
            dev = await pg.locator('.dev').inner_text() if await pg.locator('.dev').count() else 'NO EVENT'
            print('EV', ev, '|', dev.replace('\n', ' / ')[:330])
            if opt == 0: await pg.locator('.dev').scroll_into_view_if_needed(); await pg.screenshot(path=f'shots/v28_game_ev_{ev}.png')
            if opt is not None:
                await pg.locator('[data-ev]').nth(opt).click(); await pg.wait_for_timeout(200)
                print('   CHOSE', opt, '|', (await pg.locator('.dev-res').inner_text())[:240], '| camp', await pg.evaluate("() => JSON.stringify(window.__S().SAVE.flags.camp)"))
            await pg.click('[data-act=hq]'); await pg.wait_for_timeout(200)
            if opt is None: print('   DEFAULT |', await pg.evaluate("() => JSON.stringify(window.__S().SAVE.report.dev.res)"), '| camp', await pg.evaluate("() => JSON.stringify(window.__S().SAVE.flags.camp)"))
            await pg.evaluate("() => { window.__S().SAVE.flags.forceEv = 'chute'; }"); await day(pg)
            print('   NEXT NIGHT yard', await yard(pg)); await pg.click('[data-act=hq]'); await pg.wait_for_timeout(150)
        await b.close(); print('ERRORS', errs or 'none')
asyncio.run(main())
