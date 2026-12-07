import asyncio, sys, json, math
from playwright.async_api import async_playwright
# V26 clip sweep: records the footprint of every piece the site painters draw (huts, tents, tanks, generators, towers,
# longhouses, sheds, barges, heaps, sandbag nests, ponds, pads, bunds, props) by wrapping the painting helpers, then
# checks each against the fence line (anything straddling or touching the wall) and solid pieces against each other.
#   python3 sites26_clip.py page26.html [max|fresh] [ids]     (prints a report; JSON in shots/v26_sites_clip_<state>.json)
FF = "(() => { let now = 0; window.requestAnimationFrame = cb => setTimeout(() => { now += 50; cb(now); }, 0); performance.now = () => now; })();"
WRAP = r"""
() => {
  const S = window.__S(); window.__REC = []; window.__GRP = 0;
  const T = (g, x, y) => { const m = g.getTransform(); return [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f]; };
  const ang = g => { const m = g.getTransform(); return Math.atan2(m.b, m.a); };
  const R = o => window.__REC.push(o);
  const rect = (k, cls, g, cx, cy, w, h, a) => { const [x, y] = T(g, cx, cy); R({ k, cls, s: 'r', x, y, w, h, a: (a || 0) + ang(g) }); };
  const circ = (k, cls, g, cx, cy, r) => { const [x, y] = T(g, cx, cy); R({ k, cls, s: 'c', x, y, r }); };
  const recs = {
    paintHut: A => rect('hut', 'solid', A[0], A[1], A[2], A[3], A[4], A[5]),
    paintTent: A => rect('tent', 'solid', A[0], A[1], A[2], A[3], A[4], A[5]),
    paintStoreTank: A => circ('tank', 'solid', A[0], A[1], A[2], A[3]),
    paintGen: A => rect('gen', 'solid', A[0], A[1], A[2], 34, 20, A[3]),
    paintWatchtower: A => rect('tower', 'solid', A[0], A[1] + 2 * (A[3] || 1), A[2] + 2 * (A[3] || 1), 26 * (A[3] || 1), 26 * (A[3] || 1), 0),
    drawHut: A => circ('vhut', 'solid', A[0], A[1], A[2], A[3]),
    drawLonghouse: A => rect('longhouse', 'solid', A[0], A[1], A[2], A[3] * 2, A[4] * 2, 0),
    roofG: A => rect('shed', 'solid', A[0], A[1] + A[3] / 2, A[2] + A[4] / 2, A[3], A[4], 0),
    paintMooredBarge: A => rect('barge', 'float', A[0], A[1], A[2], A[4], A[5], A[3]),
    paintHeap: A => rect('heap', 'heap', A[0], A[1], A[2], A[3] * 2, A[4] * 2, 0),
    paintPond: A => rect('pond', 'pond', A[0], A[1], A[2], A[3], A[4], 0),
    paintPad: A => rect('pad', 'ground', A[0], A[1], A[2], A[3], A[4], (A[5] || {}).a || 0),
    paintBund: A => rect('bund', 'ground', A[0], A[1], A[2], A[3], A[4], 0),
    paintFlareBase: A => circ('flare', 'solid', A[0], A[1], A[2], 12),
    drawLeanTo: A => rect('leanto', 'solid', A[0], A[1], A[2], 28, 18, A[3]),
    paintSign: A => { const g = A[0]; g.save(); g.font = '7px "Saira Stencil One", Impact, sans-serif'; const w = g.measureText(A[3]).width + 8; g.restore(); rect('sign', 'sign', g, A[1], A[2] - 0.5, w, 11, A[4] || 0); },
    prop: A => { const o = A[4] || {}; if (A[1] === 'tank') circ('ptank', 'solid', A[0], A[2], A[3], o.r || 14); else if (A[1] === 'flood') circ('flood', 'pole', A[0], A[2], A[3], 6); else if (A[1] === 'crate') circ('crate', 'small', A[0], A[2], A[3], 8); },
    drawSandbagNest: A => { const g = A[0], x = A[1], y = A[2], a = A[3], w = A[4] || 1, grp = ++window.__GRP;
      for (let row = 0; row < 2; row++) { const Rr = 26 * w - row * 8, n = Math.round((7 - row) * w), span = 1.5 - row * 0.15;
        for (let i = 0; i < n; i++) { const aa = a - span / 2 + span * (i / Math.max(1, n - 1)); const [bx, by] = T(g, x + Math.cos(aa) * Rr - Math.cos(a) * 14 * w, y + Math.sin(aa) * Rr - Math.sin(a) * 14 * w); R({ k: 'bag', cls: 'bag', s: 'c', x: bx, y: by, r: 7, grp }); } } },
    drawSandbagArc: A => { const g = A[0], B = A[1], a = A[2], R0 = A[3] || 182, grp = ++window.__GRP;
      for (let row = 0; row < 2; row++) { const Rr = R0 - row * 9, n = 8 - row, span = (0.52 - row * 0.06) * 182 / R0;
        for (let i = 0; i < n; i++) { const aa = a - span / 2 + span * (i / (n - 1)); const [bx, by] = T(g, B.x + Math.cos(aa) * Rr, B.y + Math.sin(aa) * Rr); R({ k: 'bag', cls: 'bag', s: 'c', x: bx, y: by, r: 7, grp }); } } },
  };
  try { recs.bbConeHeap = A => circ('cone', 'heap', A[0], A[1], A[2], A[3]); S.ev('bbConeHeap'); } catch (e) { delete recs.bbConeHeap; }
  for (const [name, fn] of Object.entries(recs)) {
    window['__rec_' + name] = fn;
    S.ev(`${name} = (function (f) { return function (...A) { try { if (window.__RECON) window.__rec_${name}(A); } catch (e) {} return f.apply(this, A); }; })(${name})`);
  }
  return Object.keys(recs);
}
"""
GRAB = r"""
() => {
  const S = window.__S(), L = S.ev('siteLay(CTX.site)'), F = L.fence, st = S.ev('CTX.st');
  const ring = S.ev('siteRing(CTX.site, CTX.st, false)');
  const geo = S.ev('ringGeom')(F.cx, F.cy, F.R, F.gates, F.n, F.Rf);
  const tp = S.ev('typeof siteTurretPos === "function"') ? S.ev('siteTurretPos')(L, st, false) : L.turrets.map(([x, y]) => ({ x, y }));
  const nT = 1 + (st.turrets || 0);
  return { segs: geo.segs.map(s => ({ ax: s.ax, ay: s.ay, bx: s.bx, by: s.by, gate: s.gate })), ring: ring ? ring.style : null,
    struct: L.struct, turrets: tp.slice(0, nT), floods: st.floods ? L.floods : [], rec: window.__REC.slice() };
}
"""
def pts_of(f):
    if f['s'] == 'c':
        return [(f['x'] + math.cos(k / 16 * 6.2832) * f['r'], f['y'] + math.sin(k / 16 * 6.2832) * f['r']) for k in range(16)] + [(f['x'], f['y'])]
    ca, sa, w, h = math.cos(f['a']), math.sin(f['a']), f['w'] / 2, f['h'] / 2
    out = []
    for u in (-1, -0.5, 0, 0.5, 1):
        for v in (-1, -0.5, 0, 0.5, 1):
            if abs(u) == 1 or abs(v) == 1 or (u == 0 and v == 0): out.append((f['x'] + ca * u * w - sa * v * h, f['y'] + sa * u * w + ca * v * h))
    return out
def inside(f, p, m=2):
    if f['s'] == 'c': return math.hypot(p[0] - f['x'], p[1] - f['y']) < f['r'] - m
    ca, sa = math.cos(f['a']), math.sin(f['a']); dx, dy = p[0] - f['x'], p[1] - f['y']
    u, v = dx * ca + dy * sa, -dx * sa + dy * ca
    return abs(u) < f['w'] / 2 - m and abs(v) < f['h'] / 2 - m
def segdist(p, s):
    ax, ay, bx, by = s['ax'], s['ay'], s['bx'], s['by']; dx, dy = bx - ax, by - ay; l2 = dx * dx + dy * dy
    t = max(0, min(1, ((p[0] - ax) * dx + (p[1] - ay) * dy) / l2)); return math.hypot(p[0] - ax - dx * t, p[1] - ay - dy * t), t
def side(p, s):   # >0 inside (segments run counter-clockwise around the centre? use the cross product sign consistently)
    return (s['bx'] - s['ax']) * (p[1] - s['ay']) - (s['by'] - s['ay']) * (p[0] - s['ax'])
def analyse(d, band=11):
    segs = d['segs']; out = {'fence': [], 'pairs': []}
    feats = list(d['rec'])
    feats.append({'k': 'struct', 'cls': 'solid', 's': 'c', 'x': d['struct']['x'], 'y': d['struct']['y'], 'r': d['struct']['r']})
    for i, t in enumerate(d['turrets']):
        if t.get('plat'): feats.append({'k': f'turret{i}', 'cls': 'turret', 's': 'r', 'x': t['x'], 'y': t['y'], 'w': 46, 'h': 30, 'a': t['plat']['a']})
        else: feats.append({'k': f'turret{i}', 'cls': 'turret', 's': 'c', 'x': t['x'], 'y': t['y'], 'r': 13})
    for i, (x, y) in enumerate(d['floods']): feats.append({'k': f'flood{i}', 'cls': 'pole', 's': 'c', 'x': x, 'y': y, 'r': 6})
    if d['ring']:
        for f in feats:
            if f['cls'] == 'turret' and f['s'] == 'r': continue
            P = pts_of(f); best = None
            for p in P:
                for s in segs:
                    dd, t = segdist(p, s)
                    if best is None or dd < best[0]: best = (dd, s, t)
            if best[0] < band + (0 if f['cls'] != 'bag' else 0):
                s = best[1]; mx, my = s['ax'] + (s['bx'] - s['ax']) * best[2], s['ay'] + (s['by'] - s['ay']) * best[2]
                if f['k'] in ('pad',) and best[0] > 4: continue
                out['fence'].append((f['k'], round(f['x']), round(f['y']), round(best[0], 1), 'GATE' if s['gate'] else '', round(mx), round(my)))
    SOL = {'solid', 'bag', 'turret', 'pond', 'heap', 'float', 'pole', 'sign'}
    sol = [f for f in feats if f['cls'] in SOL]
    for i in range(len(sol)):
        for j in range(i + 1, len(sol)):
            a, b = sol[i], sol[j]
            if a.get('grp') and a.get('grp') == b.get('grp'): continue
            cl = {a['cls'], b['cls']}
            if cl <= {'heap'} or cl == {'pond', 'float'} or cl == {'pond', 'heap'} or cl == {'pole'} : continue
            if 'pole' in cl and not (cl & {'bag', 'solid', 'turret'}): continue
            if 'sign' in cl and not (cl & {'turret', 'bag', 'sign'}): continue
            if math.hypot(a['x'] - b['x'], a['y'] - b['y']) > 400: continue
            if any(inside(b, p, 3) for p in pts_of(a)) or any(inside(a, p, 3) for p in pts_of(b)):
                out['pairs'].append((a['k'], round(a['x']), round(a['y']), b['k'], round(b['x']), round(b['y'])))
    # several bags of one nest hitting one thing count once
    seen, pr = set(), []
    for p in out['pairs']:
        key = (p[0], p[3], p[4], p[5]) if p[0] == 'bag' else (p[3], p[0], p[1], p[2]) if p[3] == 'bag' else p
        if key in seen: continue
        seen.add(key); pr.append(p)
    out['pairs'] = pr
    seen, fz = set(), []
    for p in out['fence']:
        key = (p[0], p[5] // 30, p[6] // 30)
        if key in seen: continue
        seen.add(key); fz.append(p)
    out['fence'] = fz
    return out
async def main():
    url = sys.argv[1]; state = sys.argv[2] if len(sys.argv) > 2 else 'max'
    ST = {'max': "{ status: 'owned', drill: 3, turrets: 2, sandbags: 1, floods: 1, fence: 1 }", 'fresh': "{ status: 'owned', drill: 1, turrets: 0, sandbags: 0, floods: 0, fence: 0 }", 'mid': "{ status: 'owned', drill: 2, turrets: 1, sandbags: 1, floods: 0, fence: 0 }", 'nofence': "{ status: 'owned', drill: 3, turrets: 2, sandbags: 1, floods: 1, fence: 0 }"}[state]
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []
        ctx = await b.new_context(viewport={'width': 900, 'height': 700}, device_scale_factor=1)
        pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.add_init_script(FF)
        await pg.goto('file://' + url); await pg.wait_for_selector('[data-act=intro]'); await pg.click('[data-act=intro]'); await pg.wait_for_timeout(300)
        await pg.click('[data-skip]'); await pg.wait_for_selector('[data-act=hq]'); await pg.click('[data-act=hq]'); await pg.wait_for_timeout(300)
        ids = await pg.evaluate("() => { const S = window.__S(), s = S.SAVE; s.stage = 2; s.base.cmd = 5; s.squads = [{key:'ALPHA',type:'rifle'}]; for (const id in s.sites) s.sites[id] = " + ST + "; return Object.keys(s.sites); }")
        if len(sys.argv) > 3: ids = sys.argv[3].split(',')
        print('wrapped', await pg.evaluate(WRAP))
        res = {}
        for sid in ids:
            await pg.evaluate("() => { window.__REC = []; window.__RECON = true; }")
            await pg.evaluate("id => window.__S().startTour(id)", sid)
            await pg.wait_for_selector('#hud-top:not([hidden])', timeout=30000); await pg.wait_for_timeout(200)
            await pg.evaluate("() => { window.__RECON = false; }")
            d = await pg.evaluate(GRAB)
            r = analyse(d); res[sid] = {'n': len(d['rec']), 'ring': d['ring'], **r}
            print(f"== {sid} {state} ring={d['ring']} pieces={len(d['rec'])}  fence-clips={len(r['fence'])}  overlaps={len(r['pairs'])}")
            for f in r['fence']: print('   FENCE', f)
            for f in r['pairs']: print('   OVER ', f)
            await pg.click('#btn-pause'); await pg.click('[data-act=leave]'); await pg.wait_for_selector('#hq:not([hidden])'); await pg.wait_for_timeout(200)
        json.dump(res, open(f'shots/v26_sites_clip_{state}.json', 'w'))
        await b.close(); print('ERRORS', errs or 'none')
asyncio.run(main())
