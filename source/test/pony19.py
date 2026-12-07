import asyncio, sys
from playwright.async_api import async_playwright
FF = "(() => { let now = 0; window.requestAnimationFrame = cb => setTimeout(() => { now += 50; cb(now); }, 0); performance.now = () => now; })();"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []
        ctx = await b.new_context(viewport={'width':390,'height':844}, has_touch=True, is_mobile=True)
        pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.add_init_script(FF)
        await pg.goto('file://' + sys.argv[1]); await pg.wait_for_selector('[data-act=intro]'); await pg.click('[data-act=intro]'); await pg.wait_for_timeout(500)
        await pg.evaluate("() => { const S = window.__S(), s = S.SAVE; s.stage = 2; s.squads = [{key:'ALPHA',type:'rifle'},{key:'DELTA',type:'marks'}]; Object.assign(s.base, { cmd: 4, pad: 2, barracks: 4, hangar: 2, garage: 1 }); S.fleetInit(); s.ponies = [{ key: 'PONY1', ready: 0 }, { key: 'PONY2', ready: 0 }]; S.openHQ(); const c = { id: ++s.seq, kind: 'raid', site: 'q3' }; s.contracts.push(c); S.startMission(c, ['ALPHA', 'DELTA', 'PONY1', 'PONY2'], 'mule'); }")
        await pg.wait_for_selector('#hud-top:not([hidden])', timeout=30000); await pg.wait_for_timeout(500)
        print('before', await pg.evaluate("() => window.__S().G.ents.filter(e => e.kind === 'pony').length"))
        await pg.evaluate("() => window.__S().M.enterMine()"); await pg.wait_for_timeout(1500)
        print('after', await pg.evaluate("() => { const G = window.__S().G; return [G.ents.filter(e => e.kind === 'pony').length, G.squads.filter(s => s.pony).map(s => Math.round(s.members[0].x) + ',' + Math.round(s.members[0].y))]; }"))
        await b.close(); print('ERRORS', errs or 'none')
asyncio.run(main())
