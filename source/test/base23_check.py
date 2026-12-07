import asyncio, sys, json
from playwright.async_api import async_playwright
# V23 base piece: tap panel, overnight building (queue, scaffolding, morning finish), morning events
FF = "(() => { let now = 0; window.requestAnimationFrame = cb => setTimeout(() => { now += 50; cb(now); }, 0); performance.now = () => now; })();"
MID = "() => { const S = window.__S(), s = S.SAVE; s.credits = 900000; s.unlimited = false; s.base = Object.assign(s.base, { cmd: 3, motor: 2, walls: 1, pad: 2, barracks: 3, hangar: 2, mine: 2, med: 1, comms: 1, defense: 2, airship: 1 }); s.stage = 2; s.day = 9; s.garrison = [{key:'BRAVO',type:'rifle'},{key:'CHARLIE',type:'breach'}]; s.squads = [{key:'ALPHA',type:'rifle'},{key:'DELTA',type:'marks'}]; s.stock.crude = 200; s.stock.ore = 40; S.fleetInit(); S.seedContracts(); S.openHQ(); }"
# screen point of a building in the base picture
PT = """id => { const S = window.__S(), v = S.ev('hqView()'), at = S.ev(`bldAt('${id}')`), r = document.getElementById('hq-view').getBoundingClientRect();
  return { x: r.left + ((at[0] - v.cx) / v.w + 0.5) * r.width, y: r.top + ((at[1] - v.cy) / v.h + 0.5) * r.height }; }"""
async def tap(pg, id):
    await pg.evaluate("() => { window.scrollTo(0, 0); const h = document.getElementById('hq'); if (h) h.scrollTop = 0; }"); await pg.wait_for_timeout(80)
    p = await pg.evaluate(PT, id); await pg.mouse.click(p['x'], p['y']); await pg.wait_for_timeout(250)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []
        ctx = await b.new_context(viewport={'width':390,'height':844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        await pg.add_init_script(FF); await pg.add_init_script("(() => { let s = 4242; Math.random = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; })();")
        await pg.goto('file://' + sys.argv[1]); await pg.wait_for_selector('[data-act=intro]'); await pg.click('[data-act=intro]'); await pg.wait_for_timeout(400)
        await pg.evaluate(MID); await pg.wait_for_timeout(500)
        await pg.click('[data-tab=base]'); await pg.wait_for_timeout(300)
        # 1. tap panels
        for id in ['barracks', 'garage', 'defense', 'comms']:
            await tap(pg, id)
            sel = await pg.evaluate("() => window.__S().ev('hqSel')"); print('TAP', id, '->', sel, '| panel:', (await pg.locator('#hq-bp').inner_text()).replace('\n', ' / ')[:200])
            await pg.locator('#hq-bp').scroll_into_view_if_needed(); await pg.screenshot(path=f'shots/v23_base_panel_{id}.png')
        # 2. queue from the panel (barracks, garage) and from the list (mine, defense)
        before = await pg.evaluate("() => JSON.stringify([window.__S().SAVE.base.barracks, window.__S().SAVE.base.garage, window.__S().SAVE.base.mine, window.__S().SAVE.base.defense, window.__S().SAVE.credits])")
        for id in ['barracks', 'garage']:
            await tap(pg, id); await pg.click('#hq-bp [data-bld]'); await pg.wait_for_timeout(400)
        for id in ['mine', 'defense']:
            await pg.click(f'#hq-body [data-bld={id}]'); await pg.wait_for_timeout(400)
        st = await pg.evaluate("() => JSON.stringify([window.__S().SAVE.building, window.__S().SAVE.base.barracks, window.__S().SAVE.base.garage, window.__S().SAVE.base.mine, window.__S().SAVE.base.defense, window.__S().SAVE.credits])")
        print('BEFORE', before); print('QUEUED', st)
        print('AGAIN disabled:', await pg.locator('#hq-body [data-bld=mine]').count() == 0, '| card:', (await pg.locator('#b-mine').inner_text()).replace('\n', ' / ')[:160])
        await tap(pg, 'garage'); await pg.wait_for_timeout(1800)
        await pg.evaluate("() => { window.scrollTo(0, 0); const h = document.getElementById('hq'); if (h) h.scrollTop = 0; }"); await pg.wait_for_timeout(200)
        await pg.screenshot(path='shots/v23_base_queued_view.png')
        await pg.locator('#hq-bp').scroll_into_view_if_needed(); await pg.screenshot(path='shots/v23_base_queued_panel.png')
        # 3. walk the base with the work going on
        await pg.evaluate("() => window.__S().startTour(null)"); await pg.wait_for_selector('#hud-top:not([hidden])', timeout=30000); await pg.wait_for_timeout(1500)
        for id, z in [['garage', 1.3], ['barracks', 1.2], ['defense', 1.4]]:
            await pg.evaluate("a => { const S = window.__S(), o = S.ev('BOFF'), at = S.ev(`bldAt('${a[0]}')`), B = S.ev('BASE_B'); S.cam.x = B.x + at[0] + o.x; S.cam.y = B.y + at[1] + o.y; S.setZoom(a[1]); }", [id, z]); await pg.wait_for_timeout(500)
            await pg.screenshot(path=f'shots/v23_base_walk_{id}.png')
        await pg.evaluate("() => window.__S().openHQ()"); await pg.wait_for_timeout(500)
        # 4. a day passes: the queue finishes
        await pg.click('[data-tab=contracts]'); await pg.wait_for_timeout(200)
        print('DAYBAR', (await pg.locator('.daybar').inner_text()).replace('\n', ' ')[:300])
        await pg.click('[data-wait]'); await pg.wait_for_timeout(100)
        if await pg.locator('[data-wait].armed').count(): await pg.click('[data-wait]')
        await pg.wait_for_selector('[data-act=hq]'); rep = (await pg.locator('#overlay').inner_text()).replace('\n', ' | ')
        print('REPORT', rep[:500]); await pg.screenshot(path='shots/v23_base_report_finish.png')
        await pg.click('[data-act=hq]'); await pg.wait_for_timeout(300)
        print('AFTER', await pg.evaluate("() => JSON.stringify([window.__S().SAVE.building, window.__S().SAVE.base.barracks, window.__S().SAVE.base.garage, window.__S().SAVE.base.mine, window.__S().SAVE.base.defense])"))
        # 5. every morning event once
        for ev in ['chute', 'power', 'fever', 'trader', 'patrol', 'inspect', 'thorn', 'storm', 'deserter', 'volunteers', 'thief', 'spike', 'gift']:
            await pg.evaluate("e => { window.__S().SAVE.flags.forceEv = e; }", ev)
            await pg.click('[data-tab=contracts]'); await pg.wait_for_timeout(150); await pg.click('[data-wait]'); await pg.wait_for_timeout(100)
            if await pg.locator('[data-wait].armed').count(): await pg.click('[data-wait]')
            await pg.wait_for_selector('[data-act=hq]')
            dev = await pg.locator('.dev').inner_text() if await pg.locator('.dev').count() else 'NO EVENT'
            print('EV', ev, '|', dev.replace('\n', ' / ')[:260])
            if ev in ('trader', 'patrol', 'fever', 'deserter', 'volunteers', 'storm'): await pg.locator('.dev').scroll_into_view_if_needed(); await pg.screenshot(path=f'shots/v23_base_ev_{ev}.png')
            if ev in ('trader', 'volunteers'):
                cr0 = await pg.evaluate("() => [window.__S().SAVE.credits, JSON.stringify(window.__S().SAVE.stock), window.__S().SAVE.squads.length]")
                await pg.click('[data-ev]:first-of-type'); await pg.wait_for_timeout(200)
                cr1 = await pg.evaluate("() => [window.__S().SAVE.credits, JSON.stringify(window.__S().SAVE.stock), window.__S().SAVE.squads.length]")
                print('   CHOSE first option', cr0, '->', cr1, '|', (await pg.locator('.dev-res').inner_text()))
                await pg.locator('.dev').scroll_into_view_if_needed(); await pg.screenshot(path=f'shots/v23_base_ev_{ev}_done.png')
            if ev == 'patrol':
                cr0 = await pg.evaluate("() => window.__S().SAVE.credits")
                await pg.click('[data-act=hq]'); await pg.wait_for_timeout(300)
                print('   DEFAULT on board open', cr0, '->', await pg.evaluate("() => [window.__S().SAVE.credits, window.__S().SAVE.dayEvent]"), '|', await pg.evaluate("() => JSON.stringify(window.__S().SAVE.report.dev.res)"))
                continue
            if ev == 'fever':
                await pg.click('[data-act=hq]'); await pg.wait_for_timeout(300)
                c = await pg.evaluate("() => window.__S().SAVE.contracts.find(c => c.kind === 'hunt' || c.kind === 'escort' || c.kind === 'raid').id")
                await pg.click(f'[data-c="{c}"]'); await pg.wait_for_selector('[data-act=deploy]'); await pg.wait_for_timeout(200)
                print('   SICK', await pg.evaluate("() => JSON.stringify(window.__S().SAVE.sick)"), '| team:', (await pg.locator('#team').inner_text()).replace('\n', ' / ')[:200])
                await pg.locator('#team').scroll_into_view_if_needed(); await pg.screenshot(path='shots/v23_base_ev_fever_team.png')
                await pg.click('[data-act=back]'); await pg.wait_for_timeout(200); continue
            await pg.click('[data-act=hq]'); await pg.wait_for_timeout(300)
        # 6. max: panels on a few buildings
        await pg.evaluate("() => { const s = window.__S().SAVE; s.unlimited = true; }"); await pg.click('[data-tab=base]'); await pg.wait_for_timeout(200)
        await pg.click('[data-maxall]'); await pg.wait_for_timeout(2200)
        for id in ['cmd', 'hangar', 'wyard', 'walls']:
            await pg.evaluate("() => { window.scrollTo(0, 0); const h = document.getElementById('hq'); if (h) h.scrollTop = 0; }"); await tap(pg, id)
            print('MAXTAP', id, '->', await pg.evaluate("() => window.__S().ev('hqSel')"), '|', (await pg.locator('#hq-bp').inner_text()).replace('\n', ' / ')[:160])
            if id in ('cmd', 'wyard'): await pg.evaluate("() => { window.scrollTo(0, 0); const h = document.getElementById('hq'); if (h) h.scrollTop = 0; }"); await pg.screenshot(path=f'shots/v23_base_max_{id}.png')
        await b.close(); print('ERRORS', errs or 'none')
asyncio.run(main())
