import asyncio, sys
from playwright.async_api import async_playwright
# three more Hussard looks (D, E, F) next to A, standing big; then each one walking / firing / turned / rockets spent / down,
# and a row at the size it is on screen in a mission
JS = """(looks) => { const S = window.__S(), W = 1700, H = 1240, cv = document.createElement('canvas'); cv.width = W * 2; cv.height = H * 2; Object.assign(cv.style, { position: 'fixed', left: 0, top: 0, width: W + 'px', height: H + 'px', zIndex: 99999 }); document.body.appendChild(cv);
  const c = cv.getContext('2d'); c.scale(2, 2); const old = S.setCtx(c); c.fillStyle = '#3a372b'; c.fillRect(0, 0, W, H);
  const U = -Math.PI / 2, lab = (t, x, y, sz) => { c.fillStyle = '#e6dfcb'; c.font = `600 ${sz || 18}px sans-serif`; c.textAlign = 'center'; c.fillText(t, x, y); };
  const mech = (model, o) => Object.assign({ x: 0, y: 0, face: U, aim: U, legT: 0, moving: false, spin: 0, heat: 0, downed: false, model, side: 1, cd: 0, rockets: 2 }, o || {});
  const at = (x, y, sc, m, wreck) => { c.save(); c.translate(x, y); c.scale(sc, sc); S.drawMech(m, !!wreck); c.restore(); };
  const names = { A: 'A · Brick (V21)', D: 'D · Brick II', E: 'E · Cuirassier', F: 'F · Dragoon' };
  looks.forEach((L, i) => { const x = 215 + i * 425; window.HS_SET(L); at(x, 250, 5, mech('hussard')); lab(names[L], x, 470, 22); });
  c.fillStyle = 'rgba(230,223,203,.15)'; c.fillRect(30, 505, W - 60, 2);
  const poses = [['walking', { moving: true, legT: 1.3 }], ['other foot', { moving: true, legT: -1.3 }], ['firing', { side: 1, cd: 0.36, heat: 85 }], ['turned', { aim: U + 0.6 }], ['rockets spent', { rockets: 0 }], ['down', { downed: true }]];
  looks.filter(L => L !== 'A').forEach((L, r) => { window.HS_SET(L); const y = 600 + r * 185; lab(names[L], 105, y + 6, 16);
    poses.forEach(([p, o], k) => { const x = 300 + k * 205; at(x, y, 2.4, mech('hussard', o)); if (r === 2) lab(p, x, y + 92, 14); });
    at(1560, y, 1, mech('hussard', { moving: true, legT: 1.3 })); });
  lab('game size', 1560, 600 + 2 * 185 + 92, 14);
  window.HS_SET('A'); S.setCtx(old); }"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={'width':1700,'height':1240}, device_scale_factor=2)
        pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file://' + sys.argv[1]); await pg.wait_for_selector('[data-act=intro]')
        await pg.evaluate("src => window.__S().ev(src)", open('hussard21_more.js').read())
        await pg.evaluate("() => { window.HS_SET = L => window.__S().ev(`HS_LOOK = '${L}'`); }")
        await pg.evaluate(JS, ['A', 'D', 'E', 'F']); await pg.wait_for_timeout(300)
        await pg.screenshot(path='shots/v21_hussard_more.png', clip={'x':0,'y':0,'width':1700,'height':1240})
        print('errors', errs or 'none'); await b.close()
asyncio.run(main())
