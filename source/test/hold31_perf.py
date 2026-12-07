# V31 hold fork: frame cost of Storm Vashkar Hold and The broken causeway in phone mode (real wall clock).
# usage: python3 hold31_perf.py page31.html
import asyncio, sys, json, os
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file://' + os.path.abspath(sys.argv[1])); await pg.wait_for_selector('[data-act=intro]'); await pg.click('[data-act=intro]'); await pg.wait_for_timeout(500)
        for kind in ['d_hold', 'd_causeway']:
            await pg.evaluate("k => { const S = window.__S(), s = S.SAVE; s.stage = 2; for (const id in S.BLD) s.base[id] = S.BLD[id].lv.length - 1; s.day = 12; s.squads = [{key:'ALPHA',type:'rifle'},{key:'DELTA',type:'marks'},{key:'ECHO',type:'rifle'},{key:'FOXTROT',type:'breach'}]; S.fleetInit(); S.ev('SET.perf = true'); const c = { kind: k, id: ++s.seq }; s.contracts.push(c); S.renderHQ(); }", kind)
            await pg.click('[data-tab=contracts]'); cid = await pg.evaluate("() => window.__S().SAVE.seq"); await pg.click(f'[data-c="{cid}"]'); await pg.click('[data-act=deploy]')
            await pg.wait_for_selector('#hud-top:not([hidden])', timeout=30000); await pg.wait_for_timeout(1500)
            for stage in (['pan', 'galleries', 'hall'] if kind == 'd_hold' else ['anchor']):
                r = await pg.evaluate("st => window.__S().ev(`(() => { const st = '${st}';" + """
                  G.state = 'play';
                  if (st === 'pan') { for (const e of G.ents) if (e.team === 'n' && !e.fixed && !vkInHold(e.x, e.y)) alertNative(e, G.mech.x, G.mech.y); cam.x = 1200; cam.y = 900; }
                  if (st === 'galleries') { for (const sq of G.squads) for (const s of sq.members) { s.x = 1200 + rr(-60, 60); s.y = 2620 + rr(-30, 30); } G.mech.x = 1200; G.mech.y = 2600; for (const e of G.ents) if (e.team === 'n' && !e.fixed && vkInHold(e.x, e.y)) alertNative(e, 1200, 2620); cam.x = 1200; cam.y = 2700; }
                  if (st === 'hall') { G.obj = 6; G.ms.o6T = G.t; G.ms.waveI = 0; for (let i = 0; i < 5; i++) varrWave(VK.DEEP, 12, { gid: 'pf' + i, target: VK.HALL }); for (const q of G.spawnQ) q.at = G.t; G.mech.x = 1200; G.mech.y = 3110; cam.x = 1200; cam.y = 3110; for (let i = 0; i < 20; i++) update(0.05); }
                  if (st === 'anchor') { cam.x = 893; cam.y = 1500; for (const e of G.ents) if (e.team === 'n' && !e.fixed) alertNative(e, 893, 1500); }
                  for (let i = 0; i < 40; i++) update(0.05);
                  let t0 = performance.now(); for (let i = 0; i < 100; i++) update(0.05); const up = (performance.now() - t0) / 100;
                  t0 = performance.now(); for (let i = 0; i < 30; i++) render(); const dr = (performance.now() - t0) / 30;
                  let n = 0; for (const e of G.ents) if (e.team === 'n' && !e.dead && !e.fixed) n++;
                  return { st, update_ms: +up.toFixed(2), render_ms: +dr.toFixed(2), varr: n, tesh: teshAlive(), ents: G.ents.length };
                })()`)""", stage)
                print(kind, 'PERF', r)
            await pg.evaluate("() => { const S = window.__S(); S.ev('G.state = \"ending\"'); }")
            await pg.goto('file://' + os.path.abspath(sys.argv[1]))
            try: await pg.wait_for_selector('[data-act=intro]', timeout=4000); await pg.click('[data-act=intro]')
            except Exception: pass
            await pg.wait_for_timeout(600)
        await b.close(); print('ERRORS', errs or 'none')
asyncio.run(main())
