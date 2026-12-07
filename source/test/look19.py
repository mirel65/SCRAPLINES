import asyncio, sys
from playwright.async_api import async_playwright
# in-mission screenshots of the V19 missions, fog off and the HUD hidden, so the maps and art can be judged
FF = "(() => { let now = 0; window.requestAnimationFrame = cb => setTimeout(() => { now += 50; cb(now); }, 0); performance.now = () => now; })();"
P = 'shots/v19_'
async def gt(pg, secs):
    t0 = await pg.evaluate("() => window.__S().G.t")
    while await pg.evaluate("() => window.__S().G.t") < t0 + secs: await pg.wait_for_timeout(20)
async def start(pg, kind, extra='{}'):
    await pg.evaluate("() => { for (const el of document.querySelectorAll('#app > *')) el.style.visibility = ''; window.__S().openHQ(); }"); await pg.wait_for_timeout(200)
    await pg.evaluate(f"() => {{ const S = window.__S(); const c = Object.assign({{ id: ++S.SAVE.seq, kind: '{kind}' }}, {extra}); S.SAVE.contracts.push(c); S.startMission(c, ['ALPHA', 'DELTA', 'ECHO', 'FOXTROT'], 'mule'); }}")
    await pg.wait_for_selector('#hud-top:not([hidden])', timeout=30000); await pg.wait_for_timeout(400)
    await pg.evaluate("() => { window.__S().G.noFog = true; }")
async def view(pg, x, y, z, name, hud=False, secs=0.3):
    await pg.evaluate(f"() => {{ const S = window.__S(); S.cam.x = {x}; S.cam.y = {y}; S.setZoom(S.defaultZoom() * {z}); for (const el of document.querySelectorAll('#app > *')) if (el.tagName !== 'CANVAS') el.style.visibility = {'\"\"' if hud else '\"hidden\"'}; }}")
    await gt(pg, secs); await pg.screenshot(path=P + name + '.png')
async def main():
    which = sys.argv[2].split(',') if len(sys.argv) > 2 else ['homestead', 'cull', 'captives', 'trophy', 'relics', 'heist']
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []
        ctx = await b.new_context(viewport={'width':390,'height':844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.add_init_script(FF)
        await pg.goto('file://' + sys.argv[1]); await pg.wait_for_selector('[data-act=intro]'); await pg.click('[data-act=intro]'); await pg.wait_for_timeout(500)
        await pg.evaluate("() => { const S = window.__S(), s = S.SAVE; s.stage = 2; s.garrison = [{key:'BRAVO',type:'rifle'},{key:'CHARLIE',type:'breach'}]; s.squads = [{key:'ALPHA',type:'rifle'},{key:'DELTA',type:'marks'},{key:'ECHO',type:'rifle'},{key:'FOXTROT',type:'breach'}]; s.day = 10; Object.assign(s.base, { cmd: 4, pad: 2, barracks: 4, hangar: 2, garage: 1 }); S.openHQ(); }")
        if 'board' in which:
            await pg.click('[data-tab=contracts]'); await pg.wait_for_timeout(300)
            await pg.evaluate("() => { const S = window.__S(); S.refreshOffers(); S.openHQ(); }"); await pg.click('[data-tab=contracts]'); await pg.wait_for_timeout(300)
            for i, k in enumerate(['homestead', 'cull', 'trophy']):
                el = pg.locator(f'.contract:has(h3:text-matches("{["Hold", "Survey Area", "Hollowtusk"][i]}"))').first
                if await el.count(): await el.scroll_into_view_if_needed(); await pg.wait_for_timeout(200); await pg.screenshot(path=P + f'board{i}.png')
        if 'homestead' in which:
            await start(pg, 'homestead', "{ pay: 90000, place: \"Brannock's Reach\" }")
            await view(pg, 800, 900, 0.62, 'homestead_wide')
            await view(pg, 800, 860, 1.5, 'homestead_close')
            await pg.evaluate("() => { const G = window.__S().G; G.ms.habs[1].hp = 1; for (const e of G.ents) if (e.team === 'n' && !e.dead) { e.x = 800 + (Math.random() - 0.5) * 300; e.y = 640 + Math.random() * 60; e.alert = true; } window.__S().damage(G.ms.habs[1], 50, 'melee', null); }")
            await view(pg, 800, 820, 1.0, 'homestead_attack', True, 2.5)
        if 'cull' in which:
            await start(pg, 'cull')
            await view(pg, 1000, 1100, 0.55, 'cull_village')
            await view(pg, 520, 700, 0.75, 'cull_camp')
            await view(pg, 1000, 2250, 0.55, 'cull_line', True)
        if 'captives' in which:
            await start(pg, 'captives')
            await view(pg, 900, 860, 0.6, 'captives_camp')
            await pg.evaluate("""() => { const S = window.__S(), G = S.G, C = S.GF.C; let k = 0; for (const e of G.ents) if (e.team === 'n' && !e.dead && !e.perch && (e.kind === 'spear' || e.kind === 'archer') && Math.hypot(e.x - C.x, e.y - C.y) < 200 && k < 7) { S.makeCaptive(e); e.x = C.x - 120 + k * 34; e.y = C.y + 130 + (k % 2) * 16; e.bound = k < 4; if (k === 4) e.bind = 0.6; k++; } for (const e of G.ents) if (e.team === 'n' && !e.perch) e.dead = true; G.ms.ship = { x: S.GF.LZ.x, y: S.GF.LZ.y - 30, a: -Math.PI / 2, h: 0, state: 'shot', ramp: 1 }; }""")
            await view(pg, 900, 900, 1.25, 'captives_transport', False, 0.2)
        if 'trophy' in which:
            await start(pg, 'trophy')
            await pg.evaluate("() => { const G = window.__S().G, b = G.ms.bull; b.seen = true; b.reveal = 99; }")
            await view(pg, 1450, 1920, 1.3, 'trophy_bull')
            await view(pg, 1100, 560, 0.7, 'trophy_wallow')
            await view(pg, 1000, 2100, 0.5, 'trophy_fen')
        if 'relics' in which:
            await start(pg, 'relics')
            await view(pg, 900, 480, 0.85, 'relics_shrine')
            await view(pg, 900, 1300, 0.5, 'relics_gorge')
        if 'heist' in which:
            await start(pg, 'heist')
            await view(pg, 900, 800, 0.6, 'heist_yard')
            await view(pg, 1500, 760, 0.8, 'heist_exit')
        await b.close(); print('ERRORS', errs or 'none')
asyncio.run(main())
