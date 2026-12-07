import asyncio, sys
from playwright.async_api import async_playwright
# Marren squad: the army card, then the squad and the Hussard (look A) in a mission
FF = "(() => { let now = 0; window.requestAnimationFrame = cb => setTimeout(() => { now += 50; cb(now); }, 0); performance.now = () => now; })();"
async def gt(pg, secs):
    t0 = await pg.evaluate("() => window.__S().G.t")
    while await pg.evaluate("() => window.__S().G.t") < t0 + secs: await pg.wait_for_timeout(20)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []
        ctx = await b.new_context(viewport={'width':390,'height':844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        await pg.add_init_script(FF)
        await pg.goto('file://' + sys.argv[1]); await pg.wait_for_selector('[data-act=intro]'); await pg.click('[data-act=intro]'); await pg.wait_for_timeout(500)
        await pg.evaluate("() => { const S = window.__S(), s = S.SAVE; s.stage = 2; s.garrison = [{key:'BRAVO',type:'rifle'},{key:'CHARLIE',type:'breach'}]; s.squads = [{key:'ALPHA',type:'rifle'},{key:'DELTA',type:'marks'},{key:'MARREN',type:'rifle'}]; Object.assign(s.base, { cmd: 5, barracks: 4, hangar: 2, wyard: 1, pad: 2, garage: 1 }); S.fleetInit(); for (const k in s.walkers) s.walkers[k].owned = true; S.openHQ(); }")
        await pg.click('[data-tab=army]'); await pg.wait_for_timeout(500)
        await pg.screenshot(path='shots/v21_marren_army.png')
        print('types', await pg.evaluate("() => JSON.stringify(window.__S().SAVE.squads)"))
        await pg.evaluate("() => { const S = window.__S(); const c = { id: 992, kind: 'raid', site: 'gw' }; S.SAVE.contracts.push(c); S.startMission(c, ['MARREN','ALPHA'], 'hussard'); }")
        await pg.wait_for_selector('#hud-top:not([hidden])', timeout=30000)
        await pg.evaluate("() => { const G = window.__S().G; for (const sq of G.squads) sq.order = { type: 'hold', x: 800, y: 1500 }; G.mech.order = { type: 'hold', x: 800, y: 1400 }; }")
        await gt(pg, 25)
        await pg.evaluate("() => { const S = window.__S(), G = S.G, sq = G.squads.find(q => q.key === 'MARREN'); const c = S.ev('squadCenter')(sq); S.cam.x = c.x; S.cam.y = c.y; S.setZoom(S.defaultZoom() * 1.8); }")
        await gt(pg, 0.3); await pg.screenshot(path='shots/v21_marren_field.png')
        await pg.evaluate("() => { const S = window.__S(), m = S.G.mech; S.cam.x = m.x; S.cam.y = m.y; S.setZoom(S.defaultZoom() * 1.8); }")
        await gt(pg, 0.3); await pg.screenshot(path='shots/v21_hussard_field.png')
        await b.close(); print('ERRORS', errs or 'none')
asyncio.run(main())
