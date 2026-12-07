import asyncio, sys
from playwright.async_api import async_playwright
# the Hussard: V20 next to the three V21 candidate looks (A, B, C), standing, then walking / firing / turned / downed
JS = """(looks) => { const S = window.__S(), W = 1500, H = 1180, cv = document.createElement('canvas'); cv.width = W * 2; cv.height = H * 2; Object.assign(cv.style, { position: 'fixed', left: 0, top: 0, width: W + 'px', height: H + 'px', zIndex: 99999 }); document.body.appendChild(cv);
  const c = cv.getContext('2d'); c.scale(2, 2); const old = S.setCtx(c); c.fillStyle = '#3a372b'; c.fillRect(0, 0, W, H);
  const U = -Math.PI / 2, lab = (t, x, y, sz) => { c.fillStyle = '#e6dfcb'; c.font = `600 ${sz || 18}px sans-serif`; c.textAlign = 'center'; c.fillText(t, x, y); };
  const mech = (model, o) => Object.assign({ x: 0, y: 0, face: U, aim: U, legT: 0, moving: false, spin: 0, heat: 0, downed: false, model, side: 1, cd: 0, rockets: 2 }, o || {});
  const at = (x, y, sc, m, wreck) => { c.save(); c.translate(x, y); c.scale(sc, sc); S.drawMech(m, !!wreck); c.restore(); };
  const names = { V20: 'V20 (now)', A: 'A · Brick', B: 'B · Bulldog', C: 'C · Hunchback' };
  looks.forEach((L, i) => { const x = 190 + i * 375; S.ev(`HS_LOOK = '${L}'`); at(x, 260, 5, mech('hussard')); lab(names[L], x, 470, 22); });
  c.fillStyle = 'rgba(230,223,203,.15)'; c.fillRect(30, 510, W - 60, 2);
  // second row: each new look walking, firing hot, torso turned, knocked down, at 2.6x, and the Mule for scale
  const poses = [['walking', { moving: true, legT: 1.3 }], ['firing', { side: 1, cd: 0.36, heat: 85 }], ['turned', { aim: U + 0.6 }], ['down', { downed: true }]];
  looks.filter(L => L !== 'V20').forEach((L, r) => { S.ev(`HS_LOOK = '${L}'`); const y = 600 + r * 195; lab(names[L], 95, y + 6, 16);
    poses.forEach(([p, o], k) => { const x = 290 + k * 230; at(x, y, 2.6, mech('hussard', o)); if (r === 2) lab(p, x, y + 95, 14); }); });
  at(1310, 795, 2.6, mech('mule')); lab('Old Mule, same scale', 1310, 900, 14);
  S.ev(`HS_LOOK = 'A'`); S.setCtx(old); }"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={'width':1500,'height':1180}, device_scale_factor=2)
        pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file://' + sys.argv[1]); await pg.wait_for_selector('[data-act=intro]')
        await pg.evaluate(JS, ['V20', 'A', 'B', 'C']); await pg.wait_for_timeout(300)
        await pg.screenshot(path='shots/v21_hussard_looks.png', clip={'x':0,'y':0,'width':1500,'height':1180})
        print('errors', errs or 'none'); await b.close()
asyncio.run(main())
