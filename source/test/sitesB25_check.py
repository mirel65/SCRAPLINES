import asyncio, sys, json
from playwright.async_api import async_playwright
# layout sanity for one site: every placed point against the fence, water and obstacles; turrets against gateways
#   python3 sitesB25_check.py page25.html <id>
JS = r"""
id => {
  const S = window.__S(); S.SAVE.sites[id] = { status: 'owned', drill: 3, turrets: 2, sandbags: 1, floods: 1, fence: 1 };
  const site = S.ev('siteDef')(id), L = S.ev('siteLay')(site), spec = S.ev('siteSpec')(site, S.SAVE.sites[id], 'tour');
  const F = L.fence, inF = (x, y, pad) => S.ev('insideFence')(F, x, y, pad || 0);
  const polyDist = S.ev('polyDist'), hyp = Math.hypot;
  const wet = (x, y) => spec.streams.some(s => polyDist(x, y, s.pts) < s.w / 2);
  const obst = (x, y, r) => spec.obst.filter(([ox, oy, or]) => hyp(ox - x, oy - y) < or + (r || 0)).length;
  const segs = S.ev('fencePoly')(F), gates = segs.filter(s => s.gate);
  const out = [];
  const chk = (tag, x, y, o) => { o = o || {}; const f = [];
    if (o.in !== false && !inF(x, y)) f.push('OUTSIDE fence');
    if (o.wet !== true && wet(x, y)) f.push('in water');
    const n = obst(x, y, o.r || 0); if (n && !o.okObst) f.push(`on ${n} obstacle(s)`);
    const g = gates.map(s => hyp(s.x - x, s.y - y)).reduce((a, b) => Math.min(a, b), 1e9); if (o.gate && g < o.gate) f.push(`${Math.round(g)}px from a gateway`);
    if (x < 0 || y < 0 || x > L.w || y > L.h) f.push('off map');
    if (f.length) out.push(`${tag} (${Math.round(x)},${Math.round(y)}): ${f.join(', ')}`); };
  L.turrets.forEach(([x, y], i) => chk('turret' + i, x, y, { gate: 90, r: 12 }));
  L.covers.forEach((c, i) => chk('cover' + i, c.x, c.y, { gate: 60 }));
  L.floods.forEach(([x, y], i) => chk('flood' + i, x, y, { okObst: true }));
  chk('mech', L.mech[0], L.mech[1], { r: 20 }); chk('hold', L.hold[0], L.hold[1], { r: 10 }); chk('struct', L.struct.x, L.struct.y, { okObst: true, wet: L.id === 'sm' || L.id === 'bb' });
  chk('tour.mech', L.tour.mech[0], L.tour.mech[1], { r: 20 }); chk('tour.squad', L.tour.squad[0], L.tour.squad[1], { r: 10 });
  L.tour.pts.forEach(([x, y], i) => chk('tour.pt' + i, x, y, { r: 10 }));
  const R = L.retake; for (const k of ['dz', 'road', 'wall']) chk('retake.' + k, R[k].x, R[k].y, { in: false, okObst: k === 'wall' });
  chk('retake.mech', R.mech[0], R.mech[1], { in: false, r: 20 }); chk('retake.squad', R.squad[0], R.squad[1], { in: false, r: 10 });
  (R.occ || []).forEach(([x, y], i) => chk('occ' + i, x, y, { r: 6 })); (R.occA || []).forEach(([x, y], i) => chk('occA' + i, x, y, { r: 6 }));
  for (const gp of R.ambush) gp.forEach(([k, x, y], i) => chk('ambush ' + k + i, x, y, { in: false, r: 6 }));
  for (const d in (L.edges || {})) L.edges[d].forEach(([x, y], i) => chk('edge ' + d + i, Math.max(1, Math.min(L.w - 1, x)), Math.max(1, Math.min(L.h - 1, y)), { in: false }));
  const life = L.life || {}; (life.actors || []).forEach((a, i) => { if (a.at) chk(`actor${i} ${a.k}`, a.at[0], a.at[1], { okObst: true, wet: true }); else a.path.forEach(([x, y], j) => { if (x < 0 || y < 0 || x > L.w || y > L.h) out.push(`actor${i} path pt ${j} off map`); }); });
  return { gates: gates.map(s => [Math.round(s.x), Math.round(s.y)]), n: segs.length, R: Math.round(F.R), problems: out };
}
"""
async def main():
    url, sid = sys.argv[1], sys.argv[2]
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await (await b.new_context()).new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file://' + url); await pg.wait_for_selector('[data-act=intro]')
        r = await pg.evaluate(JS, sid)
        print(sid, 'segments', r['n'], 'R', r['R'], 'gates at', r['gates'])
        for l in r['problems']: print('  ', l)
        print('ERRORS', errs or 'none'); await b.close()
asyncio.run(main())
