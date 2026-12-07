import asyncio, sys, json
from playwright.async_api import async_playwright
# layout sanity for one site (max upgrades, tour): start/hold/patrol/retake points sitting on obstacles,
# and narrow gaps between obstacles inside the fence (pockets a 40 px walker can wedge into).
#   python3 sitesA25_check.py page25.html <id> [state=max|fresh]
FF = "(() => { let now = 0; window.requestAnimationFrame = cb => setTimeout(() => { now += 50; cb(now); }, 0); performance.now = () => now; })();"
ST = {'max': {'status': 'owned', 'drill': 3, 'turrets': 2, 'sandbags': 1, 'floods': 1, 'fence': 1}, 'fresh': {'status': 'owned', 'drill': 1, 'turrets': 0, 'sandbags': 0, 'floods': 0, 'fence': 0}}
JS = r"""
() => {
  const S = window.__S(), L = S.ev('siteLay(CTX.site)'), obs = S.ev('obstacles').filter(o => !o.wallE), out = { onObst: [], gaps: [] };
  const F = L.fence, inside = (x, y) => S.ev('insideFence')(F, x, y, -10);
  const pts = [];
  const add = (tag, p) => { if (p) pts.push([tag, p.x ?? p[0], p.y ?? p[1]]); };
  add('mech', L.mech); add('hold', L.hold); add('struct', L.struct);
  (L.turrets || []).forEach((p, i) => add('turret' + i, p)); (L.floods || []).forEach((p, i) => add('flood' + i, p)); (L.covers || []).forEach((p, i) => add('cover' + i, p));
  if (L.tour) { add('tour.mech', L.tour.mech); add('tour.squad', L.tour.squad); (L.tour.pts || []).forEach((p, i) => add('tour.pt' + i, p)); }
  const R = L.retake; if (R) { add('rt.dz', R.dz); add('rt.mech', R.mech); add('rt.squad', R.squad); add('rt.road', R.road); add('rt.wall', R.wall); (R.occ || []).forEach((p, i) => add('rt.occ' + i, p)); (R.occA || []).forEach((p, i) => add('rt.occA' + i, p)); (R.ambush || []).flat().forEach((p, i) => add('rt.amb' + i, [p[1], p[2]])); }
  for (const [tag, x, y] of pts) {
    if (/turret|flood|struct/.test(tag)) continue;
    for (const o of obs) { const d = Math.hypot(o.x - x, o.y - y); if (d < o.r + 8) out.onObst.push([tag, Math.round(x), Math.round(y), 'obst', Math.round(o.x), Math.round(o.y), o.r]); }
    for (const [t2, x2, y2] of pts) if (/turret|struct/.test(t2) && Math.hypot(x2 - x, y2 - y) < 30) out.onObst.push([tag, Math.round(x), Math.round(y), t2]);
  }
  const big = obs.filter(o => o.r >= 4 && inside(o.x, o.y));
  for (let i = 0; i < big.length; i++) for (let j = i + 1; j < big.length; j++) {
    const a = big[i], b = big[j], gap = Math.hypot(a.x - b.x, a.y - b.y) - a.r - b.r;
    if (!(gap > 8 && gap < 46)) continue;
    const d = Math.hypot(b.x - a.x, b.y - a.y), t = (a.r + gap / 2) / d, mx = a.x + (b.x - a.x) * t, my = a.y + (b.y - a.y) * t;
    if (big.some(o => o !== a && o !== b && Math.hypot(o.x - mx, o.y - my) < o.r + gap / 2 - 1)) continue;   // something else closes it
    out.gaps.push([Math.round(a.x), Math.round(a.y), a.r, Math.round(b.x), Math.round(b.y), b.r, Math.round(gap)]);
  }
  const walls = S.ev('obstacles').filter(o => o.wallE && !o.pass);
  out.wallGaps = [];
  for (const a of big) { let best = null; for (const w of walls) { const gap = Math.hypot(a.x - w.x, a.y - w.y) - a.r - w.r; if (!best || gap < best) best = gap; } if (best !== null && best > 8 && best < 46 && !big.some(o => o !== a && Math.hypot(o.x - a.x, o.y - a.y) < o.r + a.r + 2 && Math.hypot(o.x - F.cx, o.y - F.cy) > Math.hypot(a.x - F.cx, a.y - F.cy))) out.wallGaps.push([Math.round(a.x), Math.round(a.y), a.r, Math.round(best)]); }
  return out;
}
"""
async def main():
    url, sid = sys.argv[1], sys.argv[2]; st = ST[sys.argv[3] if len(sys.argv) > 3 else 'max']
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []
        pg = await (await b.new_context(viewport={'width': 900, 'height': 700})).new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.add_init_script(FF)
        await pg.goto('file://' + url); await pg.click('[data-act=intro]'); await pg.wait_for_timeout(300)
        await pg.click('[data-skip]'); await pg.click('[data-act=hq]'); await pg.wait_for_timeout(300)
        await pg.evaluate("([id, st]) => { const S = window.__S(); S.SAVE.sites[id] = st; S.startTour(id); }", [sid, st])
        await pg.wait_for_selector('#hud-top:not([hidden])', timeout=30000)
        r = await pg.evaluate(JS)
        print(sid, 'ON OBSTACLE:'); [print('  ', x) for x in r['onObst']]
        print(sid, 'NARROW GAPS (3-46 px) inside the fence:'); [print('  ', x) for x in r['gaps']]
        print(sid, 'NARROW GAPS to the fence:'); [print('  ', x) for x in r['wallGaps']]
        print('ERRORS', errs or 'none'); await b.close()
asyncio.run(main())
