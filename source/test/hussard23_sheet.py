import asyncio, sys
from playwright.async_api import async_playwright
# the V22 Hussard (look D: D's body with A's legs and rocket pods) next to V21's look A, then in its poses
JS = """() => { const S = window.__S(), W = 1500, H = 760, cv = document.createElement('canvas'); cv.width = W * 2; cv.height = H * 2; Object.assign(cv.style, { position: 'fixed', left: 0, top: 0, width: W + 'px', height: H + 'px', zIndex: 99999 }); document.body.appendChild(cv);
  const c = cv.getContext('2d'); c.scale(2, 2); const old = S.setCtx(c); c.fillStyle = '#3a372b'; c.fillRect(0, 0, W, H);
  const U = -Math.PI / 2, lab = (t, x, y, sz) => { c.fillStyle = '#e6dfcb'; c.font = `600 ${sz || 18}px sans-serif`; c.textAlign = 'center'; c.fillText(t, x, y); };
  const mech = (model, o) => Object.assign({ x: 0, y: 0, face: U, aim: U, legT: 0, moving: false, spin: 0, heat: 0, downed: false, model, side: 1, cd: 0, rockets: 2 }, o || {});
  const at = (x, y, sc, m) => { c.save(); c.translate(x, y); c.scale(sc, sc); S.drawMech(m, false); c.restore(); };
  S.ev(`HS_LOOK = 'A'`); at(260, 230, 4.6, mech('hussard')); lab('V21: look A', 260, 430, 20);
  S.ev(`HS_LOOK = 'D'`); at(720, 230, 4.6, mech('hussard')); lab('V22: D body, A legs and pods', 720, 430, 20);
  at(1180, 230, 2.6, mech('mule')); lab('Old Mule, smaller scale', 1180, 430, 16);
  c.fillStyle = 'rgba(230,223,203,.15)'; c.fillRect(30, 460, W - 60, 2);
  const poses = [['walking', { moving: true, legT: 1.3 }], ['other foot', { moving: true, legT: -1.3 }], ['firing', { side: 1, cd: 0.36, heat: 85 }], ['turned', { aim: U + 0.6 }], ['down', { downed: true }]];
  poses.forEach(([p, o], k) => { const x = 140 + k * 230; at(x, 590, 2.4, mech('hussard', o)); lab(p, x, 690, 14); });
  at(1340, 590, 1, mech('hussard', { moving: true, legT: 1.3 })); lab('game size', 1340, 690, 14);
  S.setCtx(old); }"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={'width':1500,'height':760}, device_scale_factor=2)
        pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file://' + sys.argv[1]); await pg.wait_for_selector('[data-act=intro]')
        await pg.evaluate(JS); await pg.wait_for_timeout(300)
        await pg.screenshot(path='shots/v23_hussard.png', clip={'x':0,'y':0,'width':1500,'height':760})
        print('errors', errs or 'none'); await b.close()
asyncio.run(main())
