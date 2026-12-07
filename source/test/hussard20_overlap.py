import asyncio, sys, json
from playwright.async_api import async_playwright
JS = r"""(lv) => {
  const S = window.__S(), s = S.SAVE; s.stage = 2;
  const caps = { cmd: lv, motor: 2, walls: lv >= 3 ? 3 : 0, pad: 2, barracks: Math.min(4, lv + 1), hangar: 2, mine: 3, med: 2, comms: 2, defense: 4, refinery: lv >= 4 ? 2 : 0, depot: lv >= 4 ? 1 : 0, quarters: lv >= 5 ? 1 : 0, airship: lv >= 3 ? 2 : 0, armory: 2, power: 2, training: lv >= 4 ? 2 : 0, garage: lv >= 3 ? 1 : 0 };
  caps.wyard = lv >= 4 ? 1 : 0; caps.garage = lv >= 3 ? 1 : 0; Object.assign(s.base, caps); S.fleetInit(); s.walkers.hussard.owned = lv >= 4;
  const items = [], B = { x: 1000, y: 1120 };
  const rect = (n, x0, y0, x1, y1) => items.push({ n, t: 'r', x0, y0, x1, y1 });
  const circ = (n, x, y, r) => items.push({ n, t: 'c', x, y, r });
  for (const id of ['mine', 'med', 'refinery', 'depot', 'quarters', 'training', 'garage', 'wyard']) if (S.B_(id)) { const b = S.BLD[id], [dx, dy] = b.at, [w, h] = b.size; rect('bld:' + id, B.x + dx - w / 2, B.y + dy - h / 2, B.x + dx + w / 2, B.y + dy + h / 2); }
  if (S.B_('wyard')) rect('apron:wyard', 1403, 454, 1465, 534);
  const pl = S.B_('pad'), pw = pl >= 2 ? 296 : 176; rect('pad', 1032, 858, 1032 + pw, 1028); if (S.B_('refinery')) rect('road:refinery', 1032 + pw - 8, 939, 1560, 965); if (S.B_('mine') >= 3) rect('road:minespur', 396, 765, 420, 848);
  for (const d of S.baseDecor()) { if (!d.obst || !d.obst.length) { circ('prop:' + d.k + '@' + d.x + ',' + d.y, d.x, d.y, 14); continue; } d.obst.forEach(([x, y, r]) => circ('decor:' + d.k + '@' + Math.round(d.x) + ',' + Math.round(d.y), x, y, r)); }
  for (const [x, y] of [[1124, 940], [1260, 940]]) circ('lander', x, y, 1);
  S.turretRing().forEach(([x, y]) => circ('turret@' + Math.round(x) + ',' + Math.round(y), x, y, 24));
  S.wallTowers().forEach(([x, y]) => circ('tower@' + Math.round(x) + ',' + Math.round(y), x, y, 16));
  const cb = S.clearBox(), wb = S.wallBox();
  rect('road:ST1', S.B_('depot') ? 632 : 775, 884, 1000, 916);
  if (lv >= 3) rect('road:ST2', S.B_('mine') >= 3 ? 408 : S.B_('quarters') ? 530 : 650, 765, S.B_('garage') ? 1605 : 1410, 795);
  rect('road:main', 975, (wb ? wb.y0 : cb.y0) - 10, 1025, 1110);
  if (wb) { rect('wall:N', wb.x0, wb.y0 - 8, wb.x1, wb.y0 + 8); rect('wall:W', wb.x0 - 8, wb.y0, wb.x0 + 8, 1000); rect('wall:E', wb.x1 - 8, wb.y0, wb.x1 + 8, 1000); }
  const hit = (a, b) => {
    if (a.t === 'r' && b.t === 'r') return a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;
    if (a.t === 'c' && b.t === 'c') return Math.hypot(a.x - b.x, a.y - b.y) < a.r + b.r;
    const [r, c] = a.t === 'r' ? [a, b] : [b, a]; const nx = Math.max(r.x0, Math.min(c.x, r.x1)), ny = Math.max(r.y0, Math.min(c.y, r.y1)); return Math.hypot(nx - c.x, ny - c.y) < c.r;
  };
  const out = [];
  for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) {
    const a = items[i], b = items[j]; if (a.n.split('@')[0] === b.n.split('@')[0] && a.n.startsWith('decor')) continue;
    if (a.n.startsWith('wall') && b.n.startsWith('wall')) continue;
    if ((a.n.startsWith('road') && b.n.startsWith('road'))) continue;
    if (hit(a, b)) out.push(a.n + '  x  ' + b.n);
  }
  return { cb, wb, out };
}"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page()
        await pg.goto('file://' + sys.argv[1]); await pg.wait_for_selector('[data-act=intro]')
        for lv in [3, 4, 5]:
            r = await pg.evaluate(JS, lv)
            print('CMD', lv, r['cb'], r['wb']); [print('   ', o) for o in r['out']]
        await b.close()
asyncio.run(main())
