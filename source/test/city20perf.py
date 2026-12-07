import asyncio, sys, json
from playwright.async_api import async_playwright
# frame cost on Kethra: time 100 updates and 30 renders of the full mission at phone size (real wall clock)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []
        ctx = await b.new_context(viewport={'width':390,'height':844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file://' + sys.argv[1]); await pg.wait_for_selector('[data-act=intro]'); await pg.click('[data-act=intro]'); await pg.wait_for_timeout(500)
        c = json.loads(sys.argv[2]) if len(sys.argv) > 2 else {"kind": "raid", "site": "oc"}
        await pg.evaluate("c => { const S = window.__S(), s = S.SAVE; s.stage = 2; s.base.cmd = 5; s.day = 12; s.squads = [{key:'ALPHA',type:'rifle'},{key:'DELTA',type:'marks'},{key:'ECHO',type:'rifle'},{key:'FOXTROT',type:'breach'}]; S.fleetInit(); c.id = 990; s.contracts.push(c); S.startMission(c, ['ALPHA','DELTA','ECHO','FOXTROT'], 'mule'); }", c)
        await pg.wait_for_selector('#hud-top:not([hidden])', timeout=30000); await pg.wait_for_timeout(1500)
        r = await pg.evaluate("""() => { const S = window.__S(); return S.ev(`(() => {
          G.state = 'play'; for (const e of G.ents) if (e.team === 'n' && !e.fixed) alertNative(e, G.mech.x, G.mech.y);
          let t0 = Date.now(); for (let i = 0; i < 100; i++) update(0.05); const up = (Date.now() - t0) / 100;
          t0 = Date.now(); for (let i = 0; i < 30; i++) render(); const dr = (Date.now() - t0) / 30;
          const prof = {};
          const tm = (k, f) => { const t1 = Date.now(); for (let i = 0; i < 20; i++) f(); prof[k] = (Date.now() - t1) / 20; };
          const w0 = drawWall; drawWall = () => {}; tm('noWalls', render); drawWall = w0;
          const n0 = drawNative; drawNative = () => {}; tm('noNatives', render); drawNative = n0;
          tm('again', render);
          return { update_ms: up, render_ms: dr, ents: G.ents.length, obst: obstacles.length, prof };
        })()`); }""")
        print('PERF', r)
        await b.close(); print('ERRORS', errs or 'none')
asyncio.run(main())
