import asyncio, sys, json, os, re, glob
from playwright.async_api import async_playwright
# in-mission shots of the relief column (Kell's Ford): runs the bot (run21.py's BOT + bot_column.js) on a max-ish team and
# takes a shot at given moments: [obj, seconds into that objective, camera x|'truck'|'mech', y, zoom, tag]
FF = "(() => { let now = 0; window.requestAnimationFrame = cb => setTimeout(() => { now += 50; cb(now); }, 0); performance.now = () => now; })();"
HERE = os.path.dirname(os.path.abspath(__file__))
BOT = re.search(r'BOT = """(.*?)"""', open(os.path.join(HERE, 'run21.py')).read(), re.S).group(1)
SHOTS = [[1, 9, 900, 1930, 0.95, 'advance'], [2, 26, 900, 1290, 1.15, 'gate'], [3, 6, 900, 1080, 1.1, 'breach'], [4, 34, 900, 930, 1.35, 'load'], [4, 47, 790, 800, 1.25, 'hole'], [4, 62, 900, 980, 1.1, 'hold'], [5, 22, 'truck', 0, 1.15, 'out'], [5, 36, 'truck', 0, 1.1, 'ambush']]
async def main():
    url = sys.argv[1]; tag = sys.argv[2] if len(sys.argv) > 2 else 'v21_column'; W, H = 1000, 1150
    if len(sys.argv) > 3: globals()['SHOTS'] = json.loads(sys.argv[3])
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []
        ctx = await b.new_context(viewport={'width': W, 'height': H}, device_scale_factor=1)
        pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        await pg.add_init_script(FF)
        for bf in sorted(glob.glob(os.path.join(HERE, 'bot_*.js'))): await pg.add_init_script(open(bf).read())
        if os.environ.get('SEED'): await pg.add_init_script("(() => { let s = %s; Math.random = () => { s = (s * 16807) %% 2147483647; return (s - 1) / 2147483646; }; })();" % os.environ['SEED'])
        await pg.goto('file://' + url); await pg.wait_for_selector('[data-act=intro]'); await pg.click('[data-act=intro]'); await pg.wait_for_timeout(500)
        await pg.click('[data-skip]'); await pg.wait_for_selector('[data-act=hq]'); await pg.click('[data-act=hq]'); await pg.wait_for_timeout(600)
        await pg.evaluate("""() => { const S = window.__S(), s = S.SAVE; Object.assign(s.base, { cmd: 5, barracks: 4, hangar: 2, med: 2, armory: 2, training: 2 }); s.day = 12;
          const c = { id: 990, kind: 'column', pay: 160000 }; s.contracts.push(c);
          S.startMission(c, [{key:'ALPHA',type:'rifle'},{key:'DELTA',type:'marks'},{key:'ECHO',type:'rifle'},{key:'FOXTROT',type:'breach'}], 'mule'); }""")
        await pg.wait_for_selector('#hud-top:not([hidden])', timeout=30000); await pg.wait_for_timeout(300)
        done = set(); last = None
        for i in range(2400):
            r = await pg.evaluate(BOT)
            if r and r['obj'] != last: print(f"{r['t']}s obj{r['obj']} {json.dumps(r)[:200]}"); last = r['obj']
            st = await pg.evaluate("() => { const G = window.__S().G; return G ? { obj: G.obj, t: G.t, o: G.ms['o' + G.obj + 'T'] ?? 0, res: G.result } : null; }")
            if not st or st['res']: break
            for k, (o, dt, x, y, z, nm) in enumerate(SHOTS):
                if k in done or st['obj'] != o or st['t'] - st['o'] < dt: continue
                done.add(k)
                await pg.evaluate("v => { const S = window.__S(), G = S.G; let x = v[0], y = v[1]; if (x === 'truck') { const t = G.ms.trucks.filter(t => !t.dead && !t.out).sort((a, b) => b.y - a.y)[0] || G.mech; x = t.x; y = t.y - 40; } else if (x === 'mech') { x = G.mech.x; y = G.mech.y; } S.cam.x = x; S.cam.y = y; S.setZoom(v[2]); }", [x, y, z])
                await pg.wait_for_timeout(120)
                await pg.screenshot(path=f'shots/{tag}_{nm}.png'); print('SHOT', nm, round(st['t']))
            await pg.wait_for_timeout(60)
        print('END', await pg.evaluate("() => window.__S().G && window.__S().G.result"))
        await b.close(); print('ERRORS', errs[:8] or 'none')
asyncio.run(main())
