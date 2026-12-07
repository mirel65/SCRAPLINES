import asyncio, sys
from playwright.async_api import async_playwright
# contact sheet of the V20 random-job art at 2-4x, drawn straight onto a fixed canvas with setCtx
JS = r"""() => { const S = window.__S(), ev = S.ev, cv = document.createElement('canvas'); cv.width = 2400; cv.height = 1700;
  Object.assign(cv.style, { position: 'fixed', left: 0, top: 0, width: '1200px', height: '850px', zIndex: 99 }); document.body.appendChild(cv);
  const c = cv.getContext('2d'); c.fillStyle = '#3a372b'; c.fillRect(0, 0, 2400, 1700);
  const old = S.setCtx(c);
  const lab = (t, x, y) => { c.fillStyle = 'rgba(230,223,203,.85)'; c.font = '600 22px "Barlow Condensed", sans-serif'; c.textAlign = 'center'; c.fillText(t, x, y); };
  const head = (t, y) => { c.fillStyle = '#dcb24e'; c.font = '700 26px "Barlow Condensed", sans-serif'; c.textAlign = 'left'; c.fillText(t, 30, y); };
  const at = (x, y, k, f) => { c.save(); c.translate(x, y); c.scale(k, k); f(); c.restore(); };
  // row 1: the Colonial town
  head('HOLD THE TOWN · Colonial Authority', 40);
  const hab = (type, id) => ({ type, a: 0, id: id || 7 });
  at(220, 170, 2.2, () => ev('drawTownHab')(hab('hall'), false)); lab('Meeting hall', 220, 300);
  at(520, 170, 2.6, () => ev('drawTownHab')(hab('chapel'), false)); lab('Chapel', 520, 300);
  at(760, 170, 2.6, () => ev('drawTownHab')(hab('clinic'), false)); lab('Clinic', 760, 300);
  at(990, 170, 2.6, () => ev('drawTownHab')(hab('shop', 3), false)); lab('Workshop', 990, 300);
  at(1250, 170, 2.4, () => ev('drawTownHab')(hab('depot'), false)); lab('Supply depot', 1250, 300);
  at(1600, 170, 2.2, () => ev('paintShuttle')(c, 0, 0, 0)); lab('Colony shuttle', 1600, 300);
  at(1950, 170, 2.2, () => ev('drawTownHab')(hab('hall'), true)); lab('Burnt hall', 1950, 300);
  // row 2: Dawnwatch
  head('RELIEVE DAWNWATCH · Order of the Long Dawn', 400);
  at(330, 560, 2.2, () => ev('drawAbbey')(hab('church'), false)); lab('Church and bell tower', 330, 700);
  at(720, 560, 2.6, () => ev('drawAbbey')(hab('infirm'), false)); lab('Infirmary', 720, 700);
  at(980, 560, 2.6, () => ev('drawAbbey')(hab('granary'), false)); lab('Granary', 980, 700);
  at(1260, 560, 2.4, () => ev('drawAbbey')(hab('dorm'), false)); lab('Dormitory', 1260, 700);
  at(1540, 560, 2.6, () => ev('drawAbbey')(hab('refect'), false)); lab('Refectory', 1540, 700);
  at(1800, 560, 6, () => ev('dawnMark')(0, 0, 1, 'rgba(226,200,140,.9)')); lab("The Order's mark", 1800, 700);
  at(2120, 560, 2.2, () => ev('drawAbbey')(hab('church'), true)); lab('Burnt church', 2120, 700);
  // row 3: the distress call
  head('DISTRESS CALL · Treaty of Marren', 800);
  at(330, 1000, 2.2, () => ev('paintBarge')(c, 0, 0, -0.1)); lab('The Saltjack, aground', 330, 1150);
  at(860, 1000, 1.6, () => ev('paintRelay')(c, { x: 0, y: 40 })); lab('Kestrel Relay 6 and the barricade', 860, 1150);
  // row 4: people, 5x
  head('PEOPLE · same scale as ours', 1230);
  const sq = (uni, weapon, color) => ({ uni, weapon: weapon || 'rifle', color: color || '#c98a45' });
  const man = (x, label, s) => { at(x, 1380, 5, () => ev('drawSoldier')(Object.assign({ x: 0, y: 0, face: -Math.PI / 2, moving: false, walk: 0 }, { squad: s }))); lab(label, x, 1480); };
  man(200, 'Our rifleman', sq(null, 'rifle', '#c98a45'));
  man(450, 'Jackal castaway', sq(ev('JACKAL_UNI'), 'ally', '#c4664e'));
  man(700, 'Marren squad', sq(ev('poolOf')('MARREN').uni, 'rifle', '#c4664e'));
  man(950, 'Town militia', sq(ev('ALLY_UNI').militia, 'ally', '#b9a77a'));
  man(1200, 'Dawnwatch warden', sq(ev('ALLY_UNI').order, 'allymg', '#b9a3c4'));
  man(1450, 'Colonial trooper', sq(ev('ALLY_UNI').colonial, 'ally', '#9fb4c2'));
  S.setCtx(old); return true; }"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []
        ctx = await b.new_context(viewport={'width':1200,'height':850}, device_scale_factor=2)
        pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file://' + sys.argv[1]); await pg.wait_for_selector('[data-act=intro]'); await pg.wait_for_timeout(800)
        await pg.evaluate("() => { const S = window.__S(), s = S.SAVE; s.stage = 2; s.squads = [{key:'ALPHA',type:'rifle'}]; S.fleetInit(); const c = { id: 990, kind: 'outpost' }; s.contracts.push(c); S.startMission(c, ['ALPHA'], 'mule'); }")
        await pg.wait_for_selector('#hud-top:not([hidden])', timeout=30000); await pg.wait_for_timeout(500)
        await pg.evaluate("() => { window.__S().G.state = 'paused'; }")
        await pg.evaluate(JS); await pg.wait_for_timeout(300)
        await pg.screenshot(path='shots/v20_jobs_sheet.png', clip={'x': 0, 'y': 0, 'width': 1200, 'height': 760})
        await b.close(); print('ERRORS', errs or 'none')
asyncio.run(main())
