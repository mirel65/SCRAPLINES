# V31 base fork: Redwell's clipping check. At several level sets, every footprint, decor piece, gun, the wall line,
# the roads and the bluff are swept against each other. Prints CLEAN or the overlaps.
# Usage: python3 redwell31_clip.py $PWD/page31.html
import asyncio, sys, json
from playwright.async_api import async_playwright
SETS = {
  'lv1': {'cmd': 1, 'walls': 0, 'turrets': 0, 'pad': 1, 'hangar': 0, 'depot': 0, 'well': 0},
  'early': {'cmd': 1, 'walls': 0, 'turrets': 1, 'pad': 1, 'hangar': 1, 'depot': 1, 'well': 1},
  'mid': {'cmd': 2, 'walls': 1, 'turrets': 2, 'pad': 1, 'hangar': 1, 'depot': 1, 'well': 1},
  'mid2': {'cmd': 2, 'walls': 0, 'turrets': 2, 'pad': 2, 'hangar': 2, 'depot': 2, 'well': 1},
  'nowall': {'cmd': 3, 'walls': 0, 'turrets': 3, 'pad': 2, 'hangar': 2, 'depot': 2, 'well': 2},
  'berm3': {'cmd': 3, 'walls': 1, 'turrets': 3, 'pad': 2, 'hangar': 2, 'depot': 2, 'well': 2},
  'max': {'cmd': 3, 'walls': 2, 'turrets': 3, 'pad': 2, 'hangar': 2, 'depot': 2, 'well': 2},
}
JS = r"""L => {
  const out = [], items = [];
  const R = (n, x, y, w, h) => items.push({ n, t: 'r', x0: x - w / 2, y0: y - h / 2, x1: x + w / 2, y1: y + h / 2 });
  const C = (n, x, y, r) => items.push({ n, t: 'c', x, y, r });
  for (const f of rwFoot(L)) R(f.id, f.x, f.y, f.w, f.h);
  for (const d of rwDecor(L)) {
    const T = d.prop && PROP_T[d.prop];
    if (d.prop === 'truck') R('decor:' + d.k, d.x, d.y, 58, 23);
    else if (d.w) R('decor:' + d.k, d.x, d.y, d.w, d.h);
    else C('decor:' + d.k, d.x, d.y, d.r || (T && T.r) || 8);
  }
  const wall = rwLv('walls', L) > 0;
  for (const p of rwTurretSpots(L)) { if (p.wall) R('gun@wall', p.x, p.y, p.tower ? 46 : 38, p.tower ? 46 : 38); else C('gun', p.x, p.y, 15); }
  if (rwTeshStall()) R('stall', RW.STALL.x, RW.STALL.y + 4, 80, 50);
  // roads: the track inside the gate and the cross street
  const roads = [{ n: 'road:main', x0: 778, x1: 822, y0: 650, y1: 996 }, { n: 'road:street', x0: 468, x1: 1132, y0: 856, y1: 888 }];
  const ov = (a, b) => {
    if (a.t === 'r' && b.t === 'r') return a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;
    if (a.t === 'c' && b.t === 'c') return hyp(a.x - b.x, a.y - b.y) < a.r + b.r;
    const r = a.t === 'r' ? a : b, c = a.t === 'c' ? a : b, dx = Math.max(r.x0 - c.x, 0, c.x - r.x1), dy = Math.max(r.y0 - c.y, 0, c.y - r.y1); return hyp(dx, dy) < c.r;
  };
  const okPair = (a, b) => { const s = [a.n, b.n].sort().join('|'); return ['decor:bags|decor:flagpole'].includes(s); };
  for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) if (ov(items[i], items[j]) && !okPair(items[i], items[j])) out.push(items[i].n + ' x ' + items[j].n);
  for (const it of items) {
    if (it.n === 'pad' || it.n === 'pad2' || it.n === 'stall') { /* pads are flat: only buildings matter, checked above */ }
    for (const rd of roads) { const r = { t: 'r', x0: rd.x0, x1: rd.x1, y0: rd.y0, y1: rd.y1 }; if (ov(it, r) && it.n !== 'gun@wall') out.push(it.n + ' on ' + rd.n); }
    // the wall line (14 each side) only for things that are not on it
    if (wall && it.n !== 'gun@wall' && it.n !== 'stall') { const pts = it.t === 'c' ? [[it.x, it.y]] : [[it.x0, it.y0], [it.x1, it.y0], [it.x0, it.y1], [it.x1, it.y1], [(it.x0 + it.x1) / 2, it.y0], [it.x0, (it.y0 + it.y1) / 2]]; const r = it.t === 'c' ? it.r : 0; if (pts.some(([x, y]) => polyDist(x, y, RW_WALL) < 15 + r)) out.push(it.n + ' on the wall'); }
    // outside the perimeter (the stall belongs outside)
    if (it.n !== 'stall' && !it.n.startsWith('gun@')) { const pts = it.t === 'c' ? [[it.x, it.y]] : [[it.x0, it.y0], [it.x1, it.y0], [it.x0, it.y1], [it.x1, it.y1]]; if (pts.some(([x, y]) => !rwInside(x, y, 0))) out.push(it.n + ' outside the perimeter'); }
    // into the bluff
    { const pts = it.t === 'c' ? [[it.x, it.y]] : [[it.x0, it.y0], [it.x1, it.y0], [it.x0, it.y1], [it.x1, it.y1]]; const pad = it.t === 'c' ? it.r : 4; if (pts.some(([x, y]) => inRock([RW_BLUFF], x, y, pad))) out.push(it.n + ' in the bluff'); }
  }
  return [...new Set(out)];
}"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file://' + sys.argv[1]); await pg.wait_for_selector('[data-act=intro]'); await pg.click('[data-act=intro]'); await pg.wait_for_timeout(300)
        bad = 0
        for name, L in SETS.items():
            for rel in ['none', 'vassal']:
                await pg.evaluate("rel => window.__S().ev(`SAVE.desert.tesh.rel = '${rel}'`)", rel)
                res = await pg.evaluate("L => window.__S().ev(`(" + JS.replace('`', '\\`') + ")(${JSON.stringify(L)})`)", L)
                if res: bad += 1; print(name, rel, '->', res)
        print('CLEAN' if not bad else f'{bad} sets with overlaps', '| errors:', errs[:5] if errs else 'none')
        await b.close()
asyncio.run(main())
