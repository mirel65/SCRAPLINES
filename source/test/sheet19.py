import asyncio, sys
from playwright.async_api import async_playwright
# contact sheets of the V19 art at 3 to 4 times scale, straight onto a fixed canvas
JS = """(mode) => { const S = window.__S(), cv = document.createElement('canvas'); cv.width = 2800; cv.height = 1160; Object.assign(cv.style, { position: 'fixed', left: 0, top: 0, width: '1400px', height: '580px', zIndex: 99999 }); document.body.appendChild(cv);
  const c = cv.getContext('2d'); c.scale(2, 2); const old = S.setCtx(c); c.fillStyle = '#3a372b'; c.fillRect(0, 0, 1400, 580);
  const U = -Math.PI / 2, lab = (t, x, y) => { c.fillStyle = '#e6dfcb'; c.font = '600 17px sans-serif'; c.textAlign = 'center'; c.fillText(t, x, y || 560); };
  const at = (x, y, sc, fn) => { c.save(); c.translate(x, y); c.scale(sc, sc); fn(); c.restore(); };
  if (mode === 'colony') {
    const H = (type, dead, a) => () => S.drawHab({ type, a: a || 0, id: 3 }, dead);
    at(170, 230, 2.4, H('lodge', false)); lab('Lodge', 170, 380);
    at(450, 230, 3.2, H('cabin', false)); lab('Cabin', 450, 380);
    at(690, 230, 3.2, H('dome', false)); lab('Greenhouse', 690, 380);
    at(920, 230, 3.4, H('tank', false)); lab('Water tower', 920, 380);
    at(1170, 230, 3.2, H('cabin', true)); lab('Burnt cabin', 1170, 380);
    at(300, 480, 1.6, H('lodge', true)); at(640, 480, 2, H('dome', true)); at(880, 480, 2, H('tank', true)); lab('Wrecks', 640, 565);
    c.save(); c.translate(1150, 470); c.scale(3.2, 3.2); S.drawHauler({ x: 0, y: 0, a: U, id: 9, cargo: 'venn' }, false); c.restore(); lab('Flatbed with the Venn crate', 1150, 565);
  } else if (mode === 'frd') {
    at(0, 0, 1, () => S.drawTransport(260, 250, U, 0, 1, 1)); lab('Division transport, ramp down', 260, 470);
    at(0, 0, 1, () => S.drawTransport(620, 250, U, 0.7, 0, 1)); lab('coming down', 620, 470);
    const cap = (x, y, o) => { at(x, y, 4, () => S.drawCaptive(Object.assign({ x: 0, y: 0, face: U, walk: 1, bind: 0 }, o))); };
    cap(860, 200, {}); lab('Kneeling', 860, 300);
    cap(1000, 200, { bind: 0.6 }); lab('Restraining', 1000, 300);
    cap(1140, 200, { bound: true }); lab('Restrained', 1140, 300);
    cap(1280, 200, { bound: true, walking: true, walk: 2 }); lab('Walked in', 1280, 300);
    at(1060, 450, 3.6, () => { c.save(); S.drawBeast({ face: U, walk: 1, lunge: 0, wild: false }); c.restore(); }); lab('Thornback, for scale', 1060, 560);
  } else {
    at(260, 270, 2.6, () => S.drawBull({ face: U, walk: 1, lunge: 0 }, false)); lab('Old Hollowtusk', 260, 560);
    at(620, 270, 2.6, () => S.drawBeast({ face: U, walk: 1, lunge: 0, wild: true })); lab('A Thornback, same scale', 620, 560);
    at(930, 200, 1.6, () => S.drawBull({ face: 0.4, walk: 0, tusks: true }, true)); lab('Carcass, tusks whole', 930, 380);
    at(930, 470, 1.6, () => S.drawBull({ face: 0.4, walk: 0, tusks: false }, true)); lab('Tusks shattered', 930, 565);
    at(1180, 160, 5, () => S.drawRelic(0, 0, 1, false)); lab('Starglass relic', 1180, 260);
    at(1180, 380, 5, () => S.drawVennCrate(0, 0, 1)); lab('Venn crate', 1180, 470);
  }
  S.setCtx(old); }"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for mode in ['colony', 'frd', 'venn']:
            ctx = await b.new_context(viewport={'width':1400,'height':580}, device_scale_factor=2)
            pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
            await pg.goto('file://' + sys.argv[1]); await pg.wait_for_selector('[data-act=intro]')
            await pg.evaluate(JS, mode); await pg.wait_for_timeout(300)
            await pg.screenshot(path=f'shots/v19_sheet_{mode}.png', clip={'x':0,'y':0,'width':1400,'height':580})
            print(mode, 'errors', errs or 'none')
            await ctx.close()
        await b.close()
asyncio.run(main())
