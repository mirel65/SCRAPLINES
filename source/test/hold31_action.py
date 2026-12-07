# V31 hold fork: action screenshots from bot runs (the bot in run31.py plus bot_d5.js), camera on the walker, fog on.
# usage: python3 hold31_action.py page31.html d_hold|d_causeway [walker]
import asyncio, sys, os, re, glob
from playwright.async_api import async_playwright
HERE = os.path.dirname(os.path.abspath(__file__))
src = open(os.path.join(HERE, 'run31.py')).read()
BOT = re.search(r'BOT = """(.*?)"""', src, re.S).group(1)
FF = "(() => { let now = 0; window.requestAnimationFrame = cb => setTimeout(() => { now += 50; cb(now); }, 0); performance.now = () => now; })();"
SEED = "(() => { let s = 7; Math.random = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; })();"
KIND = sys.argv[2]; WK = sys.argv[3] if len(sys.argv) > 3 else 'hussard'; GATE = len(sys.argv) > 4 and sys.argv[4] == 'gate'
SHOTS = {'d_hold': [(0, 40, 'pan_fight'), (1, 12, 'gate_breach'), (2, 22, 'ramp_fight'), (3, 30, 'gallery_fight'), (5, 4, 'sarrak'), (6, 35, 'hall_hold')],
         'gate': [(1, 14, 'gate_breach')],
         'd_causeway': [(1, 20, 'causeway_towers'), (2, 30, 'causeway_anchor'), (4, 6, 'causeway_sortie')]}['gate' if GATE else KIND]
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.add_init_script(FF); await pg.add_init_script(SEED)
        for bf in sorted(glob.glob(os.path.join(HERE, 'bot_*.js'))): await pg.add_init_script(open(bf).read())
        await pg.goto('file://' + os.path.abspath(sys.argv[1])); await pg.wait_for_selector('[data-act=intro]'); await pg.click('[data-act=intro]'); await pg.wait_for_timeout(500)
        await pg.evaluate("() => { const S = window.__S(), s = S.SAVE; s.credits = 5e6; s.stage = 2; s.day = 12; s.garrison = []; s.squads = [{key:'ALPHA',type:'rifle'},{key:'DELTA',type:'marks'},{key:'ECHO',type:'rifle'},{key:'FOXTROT',type:'breach'}]; for (const id in S.BLD) s.base[id] = S.BLD[id].lv.length - 1; s.building = []; S.fleetInit(); S.refreshViews(true); const D = S.ev('dsD()'); D.stage = 2; D.base = { cmd: 3, walls: 2, turrets: 3, pad: 2, hangar: 2, depot: 2, well: 2 }; D.tesh.rel = 'vassal'; D.tesh.aux = 2; }")
        if WK == 'hussard':
            await pg.click('[data-tab=army]'); await pg.wait_for_timeout(200)
            if await pg.locator('[data-walker=hussard]:not([disabled])').count(): await pg.click('[data-walker=hussard]'); await pg.wait_for_timeout(200)
        await pg.evaluate("k => { const S = window.__S(); const c = { kind: k, id: ++S.SAVE.seq }; S.SAVE.contracts.push(c); S.renderHQ(); }", KIND)
        await pg.click('[data-tab=contracts]'); await pg.wait_for_timeout(100)
        cid = await pg.evaluate("() => window.__S().SAVE.seq"); await pg.click(f'[data-c="{cid}"]'); await pg.wait_for_selector('[data-act=deploy]')
        if WK != 'mule' and await pg.locator(f'[data-wk="{WK}"]').count(): await pg.click(f'[data-wk="{WK}"]'); await pg.wait_for_timeout(100)
        await pg.click('[data-act=deploy]'); await pg.wait_for_selector('#hud-top:not([hidden])', timeout=30000); await pg.wait_for_timeout(300)
        objT = {}; done = set()
        for i in range(2400):
            if GATE: await pg.evaluate("() => { const S = window.__S(), { G } = S; if (G && G.ms && G.ms.throwers && G.obj === 0 && G.t > 1) G.ms.throwers.forEach(t => t.dead || S.damage(t, 1e5, 'blast', null)); }")
            r = await pg.evaluate(BOT)
            if GATE and 'gate_breach' in done: break
            st = await pg.evaluate("() => { const { G } = window.__S(); return G && G.ms ? [G.obj, G.t] : null; }")
            if st:
                o, t = st
                if o not in objT: objT[o] = t
                for (so, dt, name) in SHOTS:
                    if name not in done and o == so and t - objT[o] >= dt:
                        await pg.evaluate("() => { const { G, cam } = window.__S(); const m = G.mech && !G.mech.dead ? G.mech : (G.squads.find(q => q.members.some(s => !s.dead)) || {}).members?.find(s => !s.dead); if (m) { cam.x = m.x; cam.y = m.y + 40; } }")
                        await pg.wait_for_timeout(250); await pg.screenshot(path=os.path.join(HERE, f'shots/v31_hold_{name}.png')); done.add(name); print('shot', name, round(t))
            if await pg.locator('[data-act=home]').count(): break
            if r is None and await pg.locator('#hq:not([hidden])').count(): break
            await pg.wait_for_timeout(200)
        end = (await pg.locator('#overlay').inner_text()).replace('\n', ' | ')[:300] if await pg.locator('[data-act=home]').count() else 'NO END'
        print('OBJ', {k: round(v) for k, v in objT.items()}); print('END', end); print('ERRORS', errs or 'none')
        await b.close()
asyncio.run(main())
