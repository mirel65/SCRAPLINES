import asyncio, sys
from playwright.async_api import async_playwright
JS = """() => { const S = window.__S(), cv = document.createElement('canvas'); cv.width = 2400; cv.height = 1800; Object.assign(cv.style, { position: 'fixed', left: 0, top: 0, width: '1200px', height: '900px', zIndex: 99999 }); document.body.appendChild(cv);
  const c = cv.getContext('2d'); c.scale(2, 2); const old = S.setCtx(c); c.fillStyle = '#3a372b'; c.fillRect(0, 0, 1200, 900);
  const U = -Math.PI / 2, m = st => ({ x: 0, y: 0, face: U, aim: U, moving: false, legT: 0, heat: 0, spin: 0.4, model: 'jackrabbit', gunStyle: st });
  const list = [[1, 'A · Bare pods (last time)'], [4, 'A1 · Twin rings'], [5, 'A2 · One big bore'], [6, 'A3 · Marauder tube + laser'], [7, 'A4 · Three bores'], [8, 'A5 · Round nose'], [9, 'A6 · Muzzle plate'], [6, 'A3 up close']];
  list.forEach(([st, t], i) => { const x = 150 + (i % 4) * 300, y = i < 4 ? 210 : 640, sc = i === 7 ? 4.3 : 3.1; c.save(); c.translate(x, y + (i === 7 ? 50 : 0)); c.scale(sc, sc); S.drawJackrabbit(m(st), false); c.restore(); c.fillStyle = '#e6dfcb'; c.font = '600 20px sans-serif'; c.textAlign = 'center'; c.fillText(t, x, i < 4 ? 410 : 860); });
  S.setCtx(old); }"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); ctx = await b.new_context(viewport={'width':1200,'height':900}, device_scale_factor=2); pg = await ctx.new_page()
        await pg.goto('file://' + sys.argv[1]); await pg.wait_for_selector('[data-act=intro]')
        await pg.evaluate(JS); await pg.wait_for_timeout(200)
        await pg.screenshot(path=sys.argv[2], clip={'x':0,'y':0,'width':1200,'height':900}); await b.close()
asyncio.run(main())
