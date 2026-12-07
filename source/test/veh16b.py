import asyncio, sys, json
from playwright.async_api import async_playwright
FF = "(() => { let now = 0; window.requestAnimationFrame = cb => setTimeout(() => { now += 50; cb(now); }, 0); performance.now = () => now; })();"
async def gt(pg, secs):
    t0 = await pg.evaluate("() => window.__S().G.t")
    while await pg.evaluate("() => window.__S().G.t") < t0 + secs: await pg.wait_for_timeout(15)
HIDE = "() => { for (const el of document.querySelectorAll('#app > *')) if (!el.querySelector('canvas') && el.tagName !== 'CANVAS') el.style.visibility = 'hidden'; }"
SHOW = "() => { for (const el of document.querySelectorAll('#app > *')) el.style.visibility = ''; }"
async def main():
    url, kind, veh, tx, ty, name = sys.argv[1], sys.argv[2], sys.argv[3], float(sys.argv[4]), float(sys.argv[5]), sys.argv[6]
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []
        ctx = await b.new_context(viewport={'width':390,'height':844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.add_init_script(FF)
        await pg.goto('file://' + url); await pg.wait_for_selector('[data-act=intro]'); await pg.click('[data-act=intro]'); await pg.wait_for_timeout(500)
        await pg.click('[data-skip]'); await pg.wait_for_selector('[data-act=hq]'); await pg.click('[data-act=hq]'); await pg.wait_for_timeout(600)
        await pg.evaluate("() => { const S = window.__S(), s = S.SAVE; Object.assign(s.base, { cmd: 4, garage: 1, hangar: 2, pad: 2, barracks: 3 }); s.squads = [{key:'ALPHA',type:'rifle'},{key:'DELTA',type:'marks'},{key:'ECHO',type:'breach'}]; S.fleetInit(); s.vehicles = { apc: { owned: true, ready: 0 }, gun: { owned: true, ready: 0 } }; S.openHQ(); }")
        c = {'kind': kind, 'pay': 100000}
        if kind == 'jackals': c['cargo'] = {'res': 'ore', 'n': 20}
        if kind in ('defend', 'raid', 'retake'): c['site'] = 's7'
        if kind == 'defend': c['deadline'] = 99
        await pg.evaluate("([c, v]) => { const S = window.__S(); c.id = ++S.SAVE.seq; S.SAVE.contracts.push(c); S.startMission(c, S.SAVE.squads.map(s => s.key), 'mule', v); }", [c, veh])
        await pg.wait_for_selector('#hud-top:not([hidden])', timeout=30000); await gt(pg, 0.5)
        st = await pg.evaluate("() => { const G = window.__S().G, q = G.squads.find(s => s.veh); if (!q) return null; const v = q.members[0]; return [q.name, Math.round(v.x), Math.round(v.y), v.hp, G.ents.filter(e => e.kind === 'prop').length]; }")
        print('spawn', st)
        await pg.evaluate(f"() => {{ const G = window.__S().G, q = G.squads.find(s => s.veh); q.order = {{ type: 'hold', x: {tx}, y: {ty} }}; window.__trk = []; }}")
        for i in range(12):
            await gt(pg, 3)
            pos = await pg.evaluate("() => { const G = window.__S().G, q = G.squads.find(s => s.veh), v = q.members[0]; return [Math.round(v.x), Math.round(v.y), Math.round(v.hp), v.dead, G.vehRounds || 0, G.vehShells || 0, G.ents.filter(e => e.kind === 'prop' && e.dead).length]; }")
            print('t', (i + 1) * 3, pos)
            if i in (3, 7, 11):
                await pg.evaluate("() => { const S = window.__S(), G = S.G, v = G.squads.find(s => s.veh).members[0]; G.noFog = true; S.cam.x = v.x; S.cam.y = v.y; S.setZoom(S.defaultZoom() * 1.3); }")
                await gt(pg, 0.05); await pg.evaluate(HIDE); await pg.screenshot(path=f'shots/{name}_{i}.png', clip={'x':0,'y':60,'width':390,'height':600}); await pg.evaluate(SHOW)
        await b.close(); print('ERRORS', errs or 'none')
asyncio.run(main())
