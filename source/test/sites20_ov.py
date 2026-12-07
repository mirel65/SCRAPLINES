import asyncio, sys, json
from playwright.async_api import async_playwright
# whole-map overviews of the V20 site captures: python3 sites20_ov.py page.html gw,sm [W H] [obj]
# obj > 0 fast-forwards objectives with completeObj so later phases (beacons, hold) can be looked at
FF = "(() => { let now = 0; window.requestAnimationFrame = cb => setTimeout(() => { now += 50; cb(now); }, 0); performance.now = () => now; })();"
async def gt(pg, secs):
    t0 = await pg.evaluate("() => window.__S().G.t")
    while await pg.evaluate("() => window.__S().G.t") < t0 + secs: await pg.wait_for_timeout(20)
async def one(p, url, site, W, H, errs):
    ctx = await p.new_context(viewport={'width': W, 'height': H}, device_scale_factor=1)
    pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(site + ': ' + str(e))); pg.on('console', lambda m: errs.append(site + ': ' + m.text) if m.type == 'error' else None)
    await pg.add_init_script(FF)
    await pg.goto('file://' + url); await pg.wait_for_selector('[data-act=intro]'); await pg.click('[data-act=intro]'); await pg.wait_for_timeout(400)
    await pg.evaluate("s => { const S = window.__S(), v = S.SAVE; v.stage = 2; v.squads = [{key:'ALPHA',type:'rifle'},{key:'DELTA',type:'marks'}]; S.fleetInit(); v.base.cmd = 5; const c = { id: 990, kind: 'raid', site: s }; v.contracts.push(c); S.startMission(c, ['ALPHA','DELTA'], 'mule'); }", site)
    await pg.wait_for_selector('#hud-top:not([hidden])', timeout=30000); await pg.wait_for_timeout(300); await gt(pg, 1)
    await pg.evaluate("() => { for (const el of document.querySelectorAll('#app > *')) if (el.tagName !== 'CANVAS') el.style.visibility = 'hidden'; }")
    await pg.evaluate("() => { const S = window.__S(); S.G.noFog = true; const sp = S.getSpec(); S.cam.x = sp.w / 2; S.cam.y = sp.h / 2; S.cam.z = Math.min(innerWidth / sp.w, innerHeight / sp.h); }")
    await gt(pg, 0.3); await pg.screenshot(path=f'shots/v20_sites_ov_{site}.png')
    await ctx.close()
async def main():
    url, sites = sys.argv[1], sys.argv[2].split(',')
    W, H = (int(sys.argv[3]), int(sys.argv[4])) if len(sys.argv) > 4 else (900, 1240)
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []
        for s in sites: await one(b, url, s, W, H, errs)
        await b.close(); print('ERRORS', errs or 'none')
asyncio.run(main())
