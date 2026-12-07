import asyncio, sys
from playwright.async_api import async_playwright
# contact sheet of the Drumhold art at 2.5 to 4 times scale: stone wall and gate, stone tower, war drums, the council hall, the battery, Colonial troopers
JS = """() => { const S = window.__S(), ev = S.ev, cv = document.createElement('canvas'); cv.width = 2800; cv.height = 1300; Object.assign(cv.style, { position: 'fixed', left: 0, top: 0, width: '1400px', height: '650px', zIndex: 99999 }); document.body.appendChild(cv);
  const c = cv.getContext('2d'); c.scale(2, 2); const old = S.setCtx(c); c.fillStyle = '#3a372b'; c.fillRect(0, 0, 1400, 650);
  const lab = (t, x, y) => { c.fillStyle = '#e6dfcb'; c.font = '600 16px sans-serif'; c.textAlign = 'center'; c.fillText(t, x, y); };
  const at = (x, y, sc, fn) => { c.save(); c.translate(x, y); c.scale(sc, sc); fn(); c.restore(); };
  const wall = (gate, i, hp) => ev('drawWall')({ style: 'vstone', ax: -60, ay: 0, bx: 60, by: 0, a: 0, L: 120, th: 12, i, gate, team: 'n', hp: hp || 1, maxHp: 1 }, false);
  at(130, 120, 2.2, () => { c.save(); c.translate(-60, 0); c.restore(); wall(false, 3); }); lab('Stone wall (outside up)', 130, 190);
  at(420, 120, 2.2, () => wall(true, 4)); lab('Gate', 420, 190);
  at(700, 120, 2.2, () => wall(false, 5, 0.3)); lab('Battered', 700, 190);
  at(950, 120, 2.2, () => ev('drawWall')({ style: 'vstone', ax: -60, ay: 0, bx: 60, by: 0, a: 0, L: 120, th: 12, i: 6, x: 0, y: 0 }, true)); lab('Breached', 950, 190);
  at(1180, 110, 3, () => ev('drawNTower')({ x: 0, y: 0, stone: true, hp: 1, maxHp: 1 })); at(1310, 110, 3, () => ev('drawNTower')({ x: 0, y: 0, stone: true, a: 0.6 }, true)); lab('Stone tower / rubble', 1245, 190);
  at(110, 300, 3.2, () => ev('drawWarDrum')(0, 0, 0.6, false)); lab('War drum', 110, 390);
  at(260, 300, 3.2, () => ev('drawWarDrum')(0, 0, 0, true)); lab('Silenced', 260, 390);
  at(620, 300, 1.4, () => ev('drawCouncilHall')(c, 0, 0)); lab('Council hall', 620, 410);
  at(960, 300, 2.4, () => { ev('drawMortarPit')(c, 0, 0); c.save(); c.rotate(-Math.PI / 2 + 0.25); c.fillStyle = '#3a3d38'; ev('rrect')(c, -3, -4, 22, 8, 2); c.fill(); c.fillStyle = '#4c504a'; c.fillRect(-6, -7, 6, 14); c.restore(); }); lab('Mortar pit', 960, 400);
  const sq = { weapon: 'ally', color: '#9fb4c2', uni: ev('ALLY_UNI').colonial };
  at(1150, 300, 4, () => { for (const [x, y] of [[-11, -9], [11, -9], [-11, 9], [11, 9]]) ev('drawSoldier')({ x, y, face: -Math.PI / 2, moving: false, walk: 0, squad: sq }); }); lab('Colonial troopers', 1150, 400);
  at(1300, 300, 4, () => { for (const [x, y] of [[-11, -9], [11, -9], [-11, 9], [11, 9]]) ev('drawSoldier')({ x, y, face: -Math.PI / 2, moving: false, walk: 0, squad: { weapon: 'rifle', color: '#c98a45' } }); }); lab('Ours', 1300, 400);
  at(200, 540, 2.6, () => { ev('drawBeast')({ face: -Math.PI / 2, walk: 1, lunge: 0 }); }); lab('War chief on his Thornback', 200, 635);
  at(200, 540, 2.6, () => { c.save(); c.translate(-8, -6); c.strokeStyle = '#2e2416'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -34); c.stroke(); c.fillStyle = '#9a3a2a'; c.beginPath(); c.moveTo(0, -34); c.lineTo(16, -30); c.lineTo(0, -22); c.fill(); c.restore(); });
  at(560, 540, 2.4, () => { ev('drawVehicle')({ model: 'apc', face: -Math.PI / 2, aim: -Math.PI / 2, t1: -Math.PI / 2, t2: -Math.PI / 2 }, false); c.save(); c.rotate(-Math.PI / 2); c.fillStyle = '#9fb4c2'; c.fillRect(-6, -4, 12, 8); c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = 1; c.strokeRect(-6, -4, 12, 8); c.restore(); }); lab('Colonial APC', 560, 635);
  S.setCtx(old); }"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={'width':1400,'height':650}, device_scale_factor=2)
        pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file://' + sys.argv[1]); await pg.wait_for_selector('[data-act=intro]')
        await pg.evaluate(JS); await pg.wait_for_timeout(300)
        await pg.screenshot(path='shots/v20_fortress_sheet.png', clip={'x':0,'y':0,'width':1400,'height':650})
        print('errors', errs or 'none')
        await b.close()
asyncio.run(main())
