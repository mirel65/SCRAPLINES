# V31 hold fork: screenshots of The broken causeway and Storm Vashkar Hold at 390x844, staged by hand through the test hook.
# usage: python3 hold31_shots.py page31.html
import asyncio, sys, os, json
from playwright.async_api import async_playwright
URL = 'file://' + os.path.abspath(sys.argv[1])
FF = "(() => { let now = 0; window.requestAnimationFrame = cb => setTimeout(() => { now += 50; cb(now); }, 0); performance.now = () => now; })();"
SEED = "(() => { let s = 11; Math.random = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; })();"

async def start(pg, kind):
    await pg.evaluate("k => { const S = window.__S(); const c = { kind: k, id: ++S.SAVE.seq }; S.SAVE.contracts.push(c); S.renderHQ(); }", kind)
    await pg.click('[data-tab=contracts]'); await pg.wait_for_timeout(100)
    cid = await pg.evaluate("() => window.__S().SAVE.seq")
    await pg.click(f'[data-c="{cid}"]'); await pg.wait_for_selector('[data-act=deploy]')
    await pg.click('[data-act=deploy]'); await pg.wait_for_selector('#hud-top:not([hidden])', timeout=30000)
    await pg.wait_for_timeout(400)

async def run(pg, secs):
    # let the game run for secs of game time (the fast-forward clock: 50 ms a frame)
    t0 = await pg.evaluate("() => window.__S().G.t")
    for _ in range(4000):
        t = await pg.evaluate("() => window.__S().G.t")
        if t - t0 >= secs: break
        await pg.wait_for_timeout(40)

async def shot(pg, name, x, y, z=None, fog=False):
    await pg.evaluate("([x, y, z, fog]) => { const S = window.__S(); S.G.noFog = !fog; S.cam.x = x; S.cam.y = y; if (z) S.setZoom(z); S.G.follow = null; S.ev('G.camLock = true'); }", [x, y, z, fog])
    await pg.wait_for_timeout(350)
    await pg.screenshot(path=f'shots/v31_hold_{name}.png'); print('shot', name)

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        pg = await ctx.new_page()
        pg.on('pageerror', lambda e: errs.append('pageerror: ' + str(e)))
        pg.on('console', lambda m: errs.append('console: ' + m.text) if m.type == 'error' else None)
        await pg.add_init_script(FF); await pg.add_init_script(SEED)
        await pg.goto(URL); await pg.wait_for_selector('[data-act=intro]', timeout=20000)
        await pg.click('[data-act=intro]'); await pg.wait_for_timeout(500)
        await pg.evaluate("() => { const S = window.__S(), s = S.SAVE; s.credits = 5e6; s.stage = 2; s.garrison = []; for (const id in S.BLD) s.base[id] = S.BLD[id].lv.length - 1; s.building = []; S.refreshViews(true); }")
        await pg.evaluate("() => { const S = window.__S(), D = S.ev('dsD()'); D.stage = 2; D.base = { cmd: 3, walls: 2, turrets: 3, pad: 2, hangar: 2, depot: 2, well: 2 }; D.tesh.rel = 'vassal'; D.tesh.aux = 2; }")
        which = sys.argv[2] if len(sys.argv) > 2 else 'both'
        if which in ('both', 'causeway'):
            await start(pg, 'd_causeway')
            await shot(pg, 'causeway_start', 900, 2300, 0.9)
            await run(pg, 20)
            await shot(pg, 'causeway_sink', 893, 1450, 1.0)
            await shot(pg, 'causeway_far', 900, 520, 0.8)
            await pg.evaluate("() => { const { G, M } = window.__S(); G.ms.towers.forEach(t => t.dead || window.__S().damage(t, 9999, 'blast', null)); G.ms.workA = 0.6; }")
            await run(pg, 2)
            await pg.evaluate("() => { const { G, M } = window.__S(); while (G.obj < 2) window.__S().ev('completeObj()'); G.ms.workA = 0.6; }")
            await run(pg, 3)
            await shot(pg, 'causeway_span', 893, 1470, 1.3)
            if which == 'both':
                await pg.evaluate("() => { try { localStorage.clear(); } catch (_) {} }")
                await pg.goto(URL); await pg.wait_for_selector('[data-act=intro]', timeout=20000); await pg.click('[data-act=intro]'); await pg.wait_for_timeout(500)
            await pg.evaluate("() => { const S = window.__S(), s = S.SAVE; s.credits = 5e6; s.stage = 2; s.garrison = []; for (const id in S.BLD) s.base[id] = S.BLD[id].lv.length - 1; s.building = []; S.refreshViews(true); }")
            await pg.evaluate("() => { const S = window.__S(), D = S.ev('dsD()'); D.stage = 2; D.base = { cmd: 3, walls: 2, turrets: 3, pad: 2, hangar: 2, depot: 2, well: 2 }; D.tesh.rel = 'vassal'; D.tesh.aux = 2; }")
        if which in ('both', 'hold'):
            await start(pg, 'd_hold')
            print('START', await pg.evaluate("() => { const { G } = window.__S(); return JSON.stringify({ n: G.ents.filter(e => e.team === 'n' && !e.dead && !e.fixed).length, tesh: window.__S().ev('teshAlive()') }); }"))
            await shot(pg, 'pan_start', 1200, 520, 0.85)
            await run(pg, 30)
            await shot(pg, 'pan_crossing', 1200, 1250, 0.75)
            await shot(pg, 'rim', 1200, 1820, 0.6)
            await shot(pg, 'gate', 1200, 1960, 1.0)
            await shot(pg, 'ramp', 1200, 2300, 0.9)
            await shot(pg, 'terraces', 1200, 2630, 0.85)
            await shot(pg, 'galleries', 1200, 2880, 0.75)
            await shot(pg, 'hall', 1200, 3140, 0.9)
        print('ERRORS:', errs[:10] if errs else 'none')
        await b.close()
asyncio.run(main())
