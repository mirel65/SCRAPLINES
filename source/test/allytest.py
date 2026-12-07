import asyncio, sys
from playwright.async_api import async_playwright
# smoke test for the allied forces: a defend mission with two Colonial squads and an allied Bison next to ours
FF = "(() => { let now = 0; window.requestAnimationFrame = cb => setTimeout(() => { now += 50; cb(now); }, 0); performance.now = () => now; })();"
async def gt(pg, secs):
    t0 = await pg.evaluate("() => window.__S().G.t")
    while await pg.evaluate("() => window.__S().G.t") < t0 + secs: await pg.wait_for_timeout(20)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []
        ctx = await b.new_context(viewport={'width':390,'height':844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        await pg.add_init_script(FF)
        await pg.goto('file://' + sys.argv[1]); await pg.wait_for_selector('[data-act=intro]'); await pg.click('[data-act=intro]'); await pg.wait_for_timeout(500)
        await pg.evaluate("() => { const S = window.__S(), s = S.SAVE; s.stage = 2; s.squads = [{key:'ALPHA',type:'rifle'},{key:'DELTA',type:'marks'}]; S.fleetInit(); const c = { id: 991, kind: 'defend', site: 's7', deadline: 99 }; s.contracts.push(c); S.startMission(c, ['ALPHA','DELTA'], 'mule'); }")
        await pg.wait_for_selector('#hud-top:not([hidden])', timeout=30000)
        await pg.evaluate("""() => { const S = window.__S(); S.ev(`
          SPEAKERS.ALLY.tag = 'LT. MARSH';
          const a = spawnAllySquad({ name: 'Colonial 1', x: 600, y: 900, color: '#9fb4c2' });
          const b = spawnAllySquad({ name: 'Colonial 2', x: 800, y: 900, color: '#9fb4c2', weapon: 'allymg' });
          const v = spawnAllyVehicle({ name: 'Colonial APC', x: 700, y: 1000, paint: '#9fb4c2' });
          allyGoal(a, 560, 700, 'push'); allyGoal(b, 860, 700, 'push'); allyGoal(v, 700, 760, 'hold');
        `); }""")
        for i in range(6):
            await gt(pg, 15)
            print(await pg.evaluate("() => { const S = window.__S(), G = S.G; return JSON.stringify({ t: Math.round(G.t), n: G.ents.filter(e => e.team === 'n').length, kills: G.kills, lost: G.lost, allyLost: G.allyLost || 0, allies: G.allies.map(q => q.name + ':' + q.members.filter(s => !s.dead).length + '@' + Math.round(S.ev('squadCenter')(q).x) + ',' + Math.round(S.ev('squadCenter')(q).y)) }); }"))
            if i == 2: await pg.screenshot(path='shots/v20_allies.png')
        await b.close(); print('ERRORS', errs or 'none')
asyncio.run(main())
