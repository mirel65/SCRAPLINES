import asyncio, sys, json
from playwright.async_api import async_playwright
# close-ups in one site capture: python3 sites20_look.py page.html site '[[obj, secs, x, y, zoomMul, hud], ...]'
# each view fast-forwards to objective obj (completeObj), lets secs of game time pass, then shoots around (x, y)
FF = "(() => { let now = 0; window.requestAnimationFrame = cb => setTimeout(() => { now += 50; cb(now); }, 0); performance.now = () => now; })();"
async def gt(pg, secs):
    t0 = await pg.evaluate("() => window.__S().G.t")
    for _ in range(4000):
        if await pg.evaluate("() => window.__S().G.t") >= t0 + secs or await pg.evaluate("() => !!window.__S().G.result"): break
        await pg.wait_for_timeout(20)
async def main():
    url, site, views = sys.argv[1], sys.argv[2], json.loads(sys.argv[3])
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        await pg.add_init_script(FF)
        await pg.goto('file://' + url); await pg.wait_for_selector('[data-act=intro]'); await pg.click('[data-act=intro]'); await pg.wait_for_timeout(400)
        await pg.evaluate("s => { const S = window.__S(), v = S.SAVE; v.stage = 2; v.squads = [{key:'ALPHA',type:'rifle'},{key:'DELTA',type:'marks'},{key:'ECHO',type:'breach'}]; S.fleetInit(); v.base.cmd = 5; v.base.pad = 2; const c = { id: 990, kind: 'raid', site: s }; v.contracts.push(c); S.startMission(c, ['ALPHA','DELTA','ECHO'], 'mule'); }", site)
        await pg.wait_for_selector('#hud-top:not([hidden])', timeout=30000); await pg.wait_for_timeout(300)
        await pg.evaluate("() => { window.__S().G.noFog = true; }")
        for i, (obj, secs, x, y, z, hud) in enumerate(views):
            await pg.evaluate("o => { const S = window.__S(), G = S.G; while (G.obj < o && !G.result) S.ev('completeObj()'); }", obj)
            # in hold phases, park the team on the beacon and make them invulnerable so the waves can be watched
            await pg.evaluate("() => { const S = window.__S(), G = S.G, h = G.ms.hold; window.__GOD = true; if (h) { for (const sq of G.squads) { sq.order = { type: 'hold', x: h.P.x + 40, y: h.P.y + 30 }; for (const s of sq.members) { s.x = h.P.x + 40 + Math.random() * 40; s.y = h.P.y + 30 + Math.random() * 40; } } if (G.mech && !G.mech.dead) { G.mech.x = h.P.x - 50; G.mech.y = h.P.y + 40; G.mech.order = { type: 'hold', x: G.mech.x, y: G.mech.y }; } } }")
            for _ in range(int(secs)):
                await pg.evaluate("() => { const G = window.__S().G; for (const e of G.ents) if (e.team === 'p' && !e.dead) { e.hp = e.maxHp; } }")
                await gt(pg, 1)
            await pg.evaluate("v => { const S = window.__S(); S.cam.x = v[0]; S.cam.y = v[1]; S.setZoom(S.defaultZoom() * v[2]); for (const el of document.querySelectorAll('#app > *')) if (el.tagName !== 'CANVAS') el.style.visibility = v[3] ? '' : 'hidden'; }", [x, y, z, hud])
            await gt(pg, 0.2); await pg.screenshot(path=f'shots/v20_sites_{site}_{i}.png')
        await b.close(); print('ERRORS', errs or 'none')
asyncio.run(main())
