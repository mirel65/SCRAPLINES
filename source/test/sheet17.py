import asyncio, sys
from playwright.async_api import async_playwright
JS = """(mode) => { const S = window.__S(), cv = document.createElement('canvas'); cv.width = 2400; cv.height = 1040; Object.assign(cv.style, { position: 'fixed', left: 0, top: 0, width: '1200px', height: '520px', zIndex: 99999 }); document.body.appendChild(cv);
  const c = cv.getContext('2d'); c.scale(2, 2); const old = S.setCtx(c); c.fillStyle = '#3a372b'; c.fillRect(0, 0, 1200, 520);
  const draw = (fn, x, sc) => { c.save(); c.translate(x, 245); c.scale(sc, sc); fn(); c.restore(); };
  const U = -Math.PI / 2;
  c.fillStyle = '#e6dfcb'; c.font = '600 22px sans-serif'; c.textAlign = 'center';
  if (mode === 'veh') {
    draw(() => S.drawMech({ x: 0, y: 0, face: U, aim: U, moving: false, legT: 0, heat: 0, spin: 0.4, model: 'mule' }, false), 150, 3.2);
    draw(() => S.drawVehicle({ model: 'apc', face: U, aim: U, t1: U - 0.4, t2: U + 0.6, wheel: 3 }, false), 450, 3.2);
    draw(() => S.drawVehicle({ model: 'gun', face: U, aim: U + 0.25, mgA: U - 0.6, wheel: 3 }, false), 760, 3.2);
    draw(() => S.drawVehicle({ model: 'apc', face: -1.2, aim: -1.2, t1: -1.5, t2: -0.4, wheel: 3 }, false), 985, 1.4);
    draw(() => S.drawVehicle({ model: 'gun', face: -1.9, aim: -1.4, mgA: -2.4, wheel: 3 }, false), 1120, 1.4);
    c.fillStyle = '#e6dfcb'; c.fillText('Old Mule', 150, 490); c.fillText('Bison', 450, 490); c.fillText('Nomad', 760, 490); c.fillText('both, same scale', 1060, 490);
  } else {
    const m = st => ({ x: 0, y: 0, face: U, aim: U, moving: false, legT: 0, heat: 0, spin: 0.4, model: 'jackrabbit', gunStyle: st });
    ['Now', 'A · Bare pods', 'B · Long barrels', 'C · Gun boxes'].forEach((t, i) => { draw(() => S.drawJackrabbit(m(i), false), 150 + i * 300, 3.4); c.fillStyle = '#e6dfcb'; c.fillText(t, 150 + i * 300, 490); });
  }
  S.setCtx(old); }"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for mode, out in [('veh', sys.argv[2]), ('jr', sys.argv[3])]:
            ctx = await b.new_context(viewport={'width':1200,'height':520}, device_scale_factor=2)
            pg = await ctx.new_page()
            await pg.goto('file://' + sys.argv[1]); await pg.wait_for_selector('[data-act=intro]')
            await pg.evaluate(JS, mode); await pg.wait_for_timeout(200)
            await pg.screenshot(path=out, clip={'x':0,'y':0,'width':1200,'height':520})
            await ctx.close()
        await b.close()
asyncio.run(main())
