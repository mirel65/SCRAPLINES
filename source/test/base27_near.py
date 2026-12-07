import asyncio, sys, os, json
from playwright.async_api import async_playwright
# base27_near: start the base walk with one walker and list what is near it (obstacles, structs, units) after N seconds
FF = "(() => { let now = 0; window.requestAnimationFrame = cb => setTimeout(() => { now += 50; cb(now); }, 0); performance.now = () => now; })();"
L5 = '{"cmd":5,"motor":2,"walls":3,"barracks":4,"hangar":2,"mine":3,"med":2,"comms":2,"defense":4,"refinery":2,"depot":1,"quarters":1,"airship":2,"armory":2,"power":2,"training":2,"garage":1,"pad":2,"wyard":1}'
async def main():
    url, model = sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else 'mule'
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await (await b.new_context(viewport={'width': 900, 'height': 640})).new_page()
        await pg.add_init_script(FF); await pg.goto('file://' + url)
        await pg.wait_for_selector('[data-act=intro]'); await pg.click('[data-act=intro]'); await pg.wait_for_timeout(300)
        await pg.click('[data-skip]'); await pg.wait_for_selector('[data-act=hq]'); await pg.click('[data-act=hq]'); await pg.wait_for_timeout(300)
        await pg.evaluate("([b, m]) => { const S = window.__S(), s = S.SAVE; Object.assign(s.base, JSON.parse(b)); s.squads = [{key:'ALPHA',type:'rifle'}]; S.fleetInit && S.fleetInit(); for (const k in s.walkers) s.walkers[k].owned = true; S.ev(`defaultWalker = () => '${m}'`); }", [os.environ.get('BASE') or L5, model])
        await pg.evaluate("() => window.__S().startTour(null)")
        await pg.wait_for_selector('#hud-top:not([hidden])', timeout=30000); await pg.wait_for_timeout(1500)
        r = await pg.evaluate("""() => { const S = window.__S(), m = S.G.mech, o = S.ev('BOFF'), near = (x, y, R) => Math.hypot(x - m.x, y - m.y) < R;
          return { boff: o, m: [m.x - o.x, m.y - o.y, m.r, m.face], order: [m.order.x - o.x, m.order.y - o.y],
            obst: S.ev('obstacles').filter(q => near(q.x, q.y, 80)).map(q => [Math.round(q.x - o.x), Math.round(q.y - o.y), q.r, q.wallE ? 'wall' : q.towerE ? 'tower' : q.prop ? 'prop' : q.ref ? 'ref' : '']),
            ents: S.G.ents.filter(e => e !== m && !e.dead && near(e.x, e.y, 90)).map(e => [e.kind, e.type || e.k || e.model || '', Math.round(e.x - o.x), Math.round(e.y - o.y), e.r]) }; }""")
        print(json.dumps(r)); await b.close()
asyncio.run(main())
