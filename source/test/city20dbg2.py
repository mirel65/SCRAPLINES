import asyncio, sys, json
from playwright.async_api import async_playwright
# put the walker where the bot got stuck on the lower terrace and watch where routing sends it
FF = "(() => { let now = 0; window.requestAnimationFrame = cb => setTimeout(() => { now += 50; cb(now); }, 0); performance.now = () => now; })();"
async def gt(pg, secs):
    t0 = await pg.evaluate("() => window.__S().G.t")
    while await pg.evaluate("() => window.__S().G.t") < t0 + secs: await pg.wait_for_timeout(20)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []
        ctx = await b.new_context(viewport={'width':390,'height':844}, device_scale_factor=2)
        pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.add_init_script(FF)
        await pg.goto('file://' + sys.argv[1]); await pg.wait_for_selector('[data-act=intro]'); await pg.click('[data-act=intro]'); await pg.wait_for_timeout(500)
        await pg.evaluate("() => { const S = window.__S(), s = S.SAVE; s.stage = 2; s.base.cmd = 5; s.squads = [{key:'ALPHA',type:'rifle'}]; S.fleetInit(); const c = { id: 990, kind: 'raid', site: 'oc' }; s.contracts.push(c); S.startMission(c, ['ALPHA'], 'mule'); }")
        await pg.wait_for_selector('#hud-top:not([hidden])', timeout=30000); await gt(pg, 1)
        print(await pg.evaluate("""() => { const S = window.__S(); return S.ev(`(() => {
          for (const e of G.ents) if (e.team === 'n' && !e.fixed) e.dead = true;
          G.mech.x = 681; G.mech.y = 1185; G.obj = 3; const seg = MISSIONS.city.inner.segs.filter(s => !s.gate).sort((a, b) => hyp(a.x - 1200, a.y - 1720) - hyp(b.x - 1200, b.y - 1720))[0];
          G.mech.order = { type: 'attack', target: seg }; const out = [];
          for (let i = 0; i < 400; i++) { update(0.05); if (i % 40 === 0) { const r = routePoint(G.mech, seg.x, seg.y); out.push([Math.round(G.mech.x), Math.round(G.mech.y), r ? [Math.round(r.x), Math.round(r.y), !!r.wall] : null].join(':')); } }
          return JSON.stringify({ seg: [Math.round(seg.x), Math.round(seg.y)], out });
        })()`); }"""))
        await b.close(); print('ERRORS', errs or 'none')
asyncio.run(main())
