import asyncio, sys, json
from playwright.async_api import async_playwright
# whole-map overview and close-ups of Kethra (or any contract given as JSON): big viewport, fog off, HUD hidden
FF = "(() => { let now = 0; window.requestAnimationFrame = cb => setTimeout(() => { now += 50; cb(now); }, 0); performance.now = () => now; })();"
async def gt(pg, secs):
    t0 = await pg.evaluate("() => window.__S().G.t")
    while await pg.evaluate("() => window.__S().G.t") < t0 + secs: await pg.wait_for_timeout(20)
async def main():
    url, tag, contract = sys.argv[1], sys.argv[2], json.loads(sys.argv[3])
    W, H = int(sys.argv[4]), int(sys.argv[5])
    views = json.loads(sys.argv[6]) if len(sys.argv) > 6 else [[None, None, None]]
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []
        ctx = await b.new_context(viewport={'width':W,'height':H}, device_scale_factor=1)
        pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        await pg.add_init_script(FF)
        await pg.goto('file://' + url); await pg.wait_for_selector('[data-act=intro]'); await pg.click('[data-act=intro]'); await pg.wait_for_timeout(500)
        await pg.evaluate("() => { const S = window.__S(), s = S.SAVE; s.stage = 2; s.base.cmd = 5; s.squads = [{key:'ALPHA',type:'rifle'},{key:'DELTA',type:'marks'},{key:'ECHO',type:'rifle'}]; S.fleetInit(); for (const id of Object.keys(s.sites)) if (id !== 'oc') s.sites[id] = { status: 'owned', drill: 2, turrets: 1, sandbags: 0, floods: 0, fence: 0 }; }")
        if contract.get('own'): await pg.evaluate("o => { const s = window.__S().SAVE; s.sites[o.site] = { status: 'owned', drill: o.own, turrets: 2, sandbags: 1, floods: 1, fence: 0 }; }", contract)
        if contract['kind'] == 'tour':
            await pg.evaluate("c => window.__S().startTour(c.site)", contract)
        else:
            await pg.evaluate("c => { const S = window.__S(); c.id = 990; S.SAVE.contracts.push(c); S.startMission(c, ['ALPHA','DELTA','ECHO'], 'mule'); }", contract)
        try: await pg.wait_for_selector('#hud-top:not([hidden])', timeout=30000)
        except Exception: print('ERRORS', errs); await b.close(); return
        await pg.wait_for_timeout(500); await gt(pg, 1)
        await gt(pg, 5)
        await pg.evaluate("() => { document.querySelectorAll('#app > *').forEach(el => { if (el.tagName !== 'CANVAS') el.style.visibility = 'hidden'; }); }")
        for i, (x, y, z) in enumerate(views):
            await pg.evaluate("v => { const S = window.__S(); S.G.noFog = true; const sp = S.getSpec(); S.cam.x = v[0] ?? sp.w / 2; S.cam.y = v[1] ?? sp.h / 2; if (v[2]) S.setZoom(v[2]); else S.ev(`cam.z = Math.min(innerWidth / SPEC.w, innerHeight / SPEC.h)`); }", [x, y, z])
            await gt(pg, 0.3); await pg.screenshot(path=f'shots/{tag}_{i}.png')
        print('ENTS', await pg.evaluate("() => { const G = window.__S().G; return JSON.stringify({ n: G.ents.filter(e => e.team === 'n' && !e.fixed).length, towers: G.ents.filter(e => e.kind === 'tower').length, walls: G.ents.filter(e => e.kind === 'wall').length, obst: window.__S().getObst().length }); }"))
        await b.close(); print('ERRORS', errs or 'none')
asyncio.run(main())
