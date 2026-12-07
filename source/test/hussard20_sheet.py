import asyncio, sys
from playwright.async_api import async_playwright
# contact sheet: the Hussard beside Old Mule and the Jackrabbit at the same scale, then the Hussard in its states
JS = """(mode) => { const S = window.__S(), cv = document.createElement('canvas'); cv.width = 2800; cv.height = 1160; Object.assign(cv.style, { position: 'fixed', left: 0, top: 0, width: '1400px', height: '580px', zIndex: 99999 }); document.body.appendChild(cv);
  const c = cv.getContext('2d'); c.scale(2, 2); const old = S.setCtx(c); c.fillStyle = '#3a372b'; c.fillRect(0, 0, 1400, 580);
  const U = -Math.PI / 2, lab = (t, x, y) => { c.fillStyle = '#e6dfcb'; c.font = '600 17px sans-serif'; c.textAlign = 'center'; c.fillText(t, x, y); };
  const mech = (model, o) => Object.assign({ x: 0, y: 0, face: U, aim: U, legT: 0, moving: false, spin: 0, heat: 0, downed: false, model, side: 1, cd: 0, rockets: 2 }, o || {});
  const at = (x, y, sc, m, wreck) => { c.save(); c.translate(x, y); c.scale(sc, sc); S.drawMech(m, !!wreck); c.restore(); };
  if (mode === 'side') {
    at(230, 300, 4.2, mech('mule')); lab('Old Mule', 230, 520);
    at(700, 300, 4.2, mech('jackrabbit')); lab('Jackrabbit', 700, 520);
    at(1170, 300, 4.2, mech('hussard')); lab('Hussard', 1170, 520);
  } else {
    at(150, 250, 3, mech('hussard', { moving: true, legT: 1.2 })); lab('Walking', 150, 470);
    at(420, 250, 3, mech('hussard', { side: 1, cd: 0.36, heat: 85 })); lab('Firing, hot barrels', 420, 470);
    at(690, 250, 3, mech('hussard', { aim: U + 0.7 })); lab('Torso turned', 690, 470);
    at(960, 250, 3, mech('hussard', { downed: true })); lab('Knocked down', 960, 470);
    at(1230, 250, 3, mech('hussard', { face: 0.4, aim: 0.9 }), true); lab('Wreck', 1230, 470);
  }
  S.setCtx(old); }"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for mode in ['side', 'states']:
            ctx = await b.new_context(viewport={'width':1400,'height':580}, device_scale_factor=2)
            pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
            await pg.goto('file://' + sys.argv[1]); await pg.wait_for_selector('[data-act=intro]')
            await pg.evaluate(JS, mode); await pg.wait_for_timeout(300)
            await pg.screenshot(path=f'shots/v20_hussard_sheet_{mode}.png', clip={'x':0,'y':0,'width':1400,'height':580})
            print(mode, 'errors', errs or 'none')
            await ctx.close()
        await b.close()
asyncio.run(main())
