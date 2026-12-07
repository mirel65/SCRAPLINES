import asyncio, sys
from playwright.async_api import async_playwright
# contact sheet of the Kethra art at 2 to 4 times scale: stone wall and towers, roof archer house, labourers, supply crate, kythite
JS = """() => { const S = window.__S(), cv = document.createElement('canvas'); cv.width = 2800; cv.height = 1160; Object.assign(cv.style, { position: 'fixed', left: 0, top: 0, width: '1400px', height: '580px', zIndex: 99999 }); document.body.appendChild(cv);
  const c = cv.getContext('2d'); c.scale(2, 2); const old = S.setCtx(c); c.fillStyle = '#3a372b'; c.fillRect(0, 0, 1400, 580);
  const U = -Math.PI / 2, lab = (t, x, y) => { c.fillStyle = '#e6dfcb'; c.font = '600 17px sans-serif'; c.textAlign = 'center'; c.fillText(t, x, y || 560); };
  const at = (x, y, sc, fn) => { c.save(); c.translate(x, y); c.scale(sc, sc); fn(); c.restore(); };
  S.ev(`(c, at, lab, U) => {
    // a run of rim wall with its gate and a tower
    const seg = (x, i, gate, hp) => ({ ax: x, ay: 0, bx: x + 120, by: 0, a: 0, L: 120, th: 11, i, gate, style: 'kstone', hp: hp || 1, maxHp: 1 });
    at(40, 140, 1.7, () => { drawWall(seg(0, 1, false)); drawWall(seg(120, 2, true)); drawWall(seg(240, 3, false, 0.3)); drawWall(seg(360, 4, false), true); drawNTower({ x: 120, y: 0, stone: true, hp: 1, maxHp: 1 }); drawNTower({ x: 240, y: 0, stone: true, hp: 1, maxHp: 1 }, true); });
    lab('Rim wall: block, gate, cracked, broken; stone towers', 420, 225);
    // houses (painted straight onto the sheet, as on the ground canvas)
    const H = KC_HOUSES.filter(h => h.stone && h.roof)[0], h2 = KC_HOUSES.filter(h => !h.stone)[0];
    at(120, 380, 2.6, () => { kHouse(c, Object.assign({}, H, { x: 0, y: 0, a: 0 })); }); lab('Roof with an archer post', 120, 470);
    at(290, 380, 2.6, () => { kHouse(c, Object.assign({}, h2, { x: 0, y: 0 })); }); lab('Thatched house', 290, 470);
    at(440, 380, 2.6, () => { kStall(c, { x: 0, y: 0, a: 0, col: '#8a5a32' }); kStall(c, { x: 26, y: 8, a: 0.4, col: '#4b6b4e' }); }); lab('Market stalls', 460, 470);
    // the crater floor
    at(640, 380, 1.5, () => { kCrystals(c, 0, 0, 1, 7); }); lab('Kythite outcrop', 640, 470);
    at(820, 380, 1.0, () => { kVein(c, [[-80, -30], [-20, 0], [40, -10], [90, 30]], 14, mulberry32(3)); }); lab('Vein', 820, 470);
    at(990, 380, 1.4, () => { kDig(c, 0, 0, 44, 0.3, mulberry32(5)); }); lab('Oskai dig', 990, 470);
    const G0 = G; at(1220, 110, 2.6, () => { G = { t: 3, ms: { drops: [{ x: 0, y: 0, t0: 0, taken: false }] } }; MISSIONS.city.drawExtra(); }); G = G0; lab('Supply drop', 1220, 210);
    // the crater mine: labourers with full and empty baskets, crouching, and a guard
    at(1180, 380, 4, () => { drawLabourer(-12, 0, U, 1, true, false); drawLabourer(0, 0, U, 2, false, false); drawLabourer(12, 0, U, 0, false, true); drawGuard(26, 0, U); });
    lab('Labourers: loaded, empty, crouching;', 1230, 470); lab('our guard', 1230, 492);
  }`)(c, at, lab, U);
  S.setCtx(old); }"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={'width':1400,'height':580}, device_scale_factor=2)
        pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file://' + sys.argv[1]); await pg.wait_for_selector('[data-act=intro]')
        await pg.evaluate(JS); await pg.wait_for_timeout(300)
        await pg.screenshot(path='shots/v20_city_sheet.png', clip={'x':0,'y':0,'width':1400,'height':580})
        print('errors', errs or 'none')
        await b.close()
asyncio.run(main())
