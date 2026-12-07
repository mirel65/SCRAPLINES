// ================= V25: every site has its own layout =================
// Until V24 every claim used one of six shared kits (p_kits.js) on the same 1400 x 1600 map, with the compound at
// KIT_B and a round fence of radius 300. Now each site registers its own layout with defSite(id, def) in its own
// file, p25_s_<id>.js. A layout says where everything is, in that site's own map coordinates: the map size, the
// compound centre, the installation, turret slots, sandbag nests, floodlights, the fence (which can follow the land:
// see landFence and ovalFence), the gates, the start and hold points of each mission, the attack directions, and how
// to paint the ground. The installation itself is still drawn by its kit in SITE_KITS (with its upgrade levels),
// unless the layout brings its own drawStruct.
// A def with kit: true (and nothing else) is the V24 look, laid out exactly as before: see layFromKit.
const SITE_LAY = {}, SITE_LAY_R = {};
function defSite(id, def) { SITE_LAY[id] = def; delete SITE_LAY_R[id]; }
function siteLay(site) {
  if (SITE_LAY_R[site.id]) return SITE_LAY_R[site.id];
  const def = SITE_LAY[site.id] || { kit: true };
  const L = def.kit ? layFromKit(site, def) : Object.assign({}, def);
  L.id = site.id; L.site = site; L.kitK = SITE_KITS[site.inst];
  L.seed = L.seed || site.seed; L.treeN = L.treeN ?? 175; L.brushN = L.brushN ?? 48;
  L.healR = L.healR || 210; L.exploreR = L.exploreR || 440;
  L.fence = Object.assign({ cx: L.B.x, cy: L.B.y, R: 300, gates: [Math.PI / 2] }, L.fence || {});
  if (L.fence.Rf && !L.fence.R) { let s = 0; for (let k = 0; k < 36; k++) s += L.fence.Rf(k / 36 * TAU); L.fence.R = s / 36; }
  L.mech = L.mech || [L.B.x, L.B.y - 96, -Math.PI / 2]; L.hold = L.hold || [L.B.x, L.B.y - 220];
  L.tour = Object.assign({ mech: [L.B.x, L.B.y + 150, -Math.PI / 2], squad: [L.B.x, L.B.y + 230], pts: ringPts(L.B, 200, 8), workers: [] }, L.tour || {});
  L.retake = Object.assign({ R: 330, label: 'DZ-6' }, L.retake || {});
  L.view = Object.assign({ x: L.B.x, y: L.B.y, w: 700 }, L.view || {});
  L.covers = (L.covers || []).map(c => c.arc || L.kit ? c : nestClear(L.fence, c)); L.floods = (L.floods || []).map(p => L.kit ? p : poleClear(L.fence, p));   // V26: no nest or pole on the wire
  if (L.life) L.lifeR = lifeResolve(L.life, L);
  return (SITE_LAY_R[site.id] = L);
}
const ringPts = (B, R, n) => Array.from({ length: n }, (_, i) => [B.x + Math.cos(i / n * TAU) * R, B.y + Math.sin(i / n * TAU) * R]);
// where a wave comes in from: a layout's edges[d] is a list of [x, y, jitter] to pick from (default: the map edge)
function siteEdge(L, d) {
  const E = L && L.edges && L.edges[d];
  if (!E || !E.length) return edgePoint(d);
  const [x, y, j] = pick(E); return { x, y, j: j ?? 60 };
}
// ---------- the V24 kits as layouts (the look every site had before V25) ----------
function layFromKit(site, def) {
  const K = SITE_KITS[site.inst], B = KIT_B, abs = ([dx, dy]) => [B.x + dx, B.y + dy];
  const MP = K.mech || [0, -96], HP = K.hold || [0, -220];
  return Object.assign({
    w: 1400, h: 1600, B,
    struct: { x: B.x + K.struct.dx, y: B.y + K.struct.dy, r: K.struct.r, hp: K.struct.hp },
    turrets: K.turrets.map(abs),
    covers: sandbagCovers(B, K.sbR, K.sbAngs).map(c => ({ x: c.x, y: c.y, r: c.r, a: c.a, arc: { B, a: c.a, R0: K.sbR + 14 } })),
    floods: K.floods.map(abs), fence: { cx: B.x, cy: B.y, R: 300, gates: [Math.PI / 2] }, dirs: K.dirs,
    mech: [B.x + MP[0], B.y + MP[1], -Math.PI / 2], hold: [B.x + HP[0], B.y + HP[1]],
    retake: { dz: { x: 700, y: 1470 }, lander: { x: 790, y: 1530 }, mech: [700, 1395], squad: [700, 1450], road: { x: 700, y: 1150 }, wall: { x: 700, y: 1160 },
      ambush: [[['spear', 548, 1290], ['spear', 566, 1310], ['spear', 540, 1312], ['archer', 572, 1280]], [['spear', 870, 1300], ['archer', 890, 1316], ['archer', 866, 1324]]] },
    tour: { workers: [[B.x - 60, B.y + 60], [B.x + 60, B.y + 60], [B.x + 120, B.y - 40], [B.x - 120, B.y - 40]] },
    view: { x: B.x, y: B.y - 1 + (site.inst === 'dredge' ? 50 : site.inst === 'mine' ? -95 : 0), w: 700 },
    base(spec, mode) {
      spec.clear.push([B.x, B.y, 330, 'soil']);
      spec.roads.push({ pts: [[700, 960], [690, 1250], [712, 1640]], w: 40 });
      spec.trails.push([[700, 520], [660, 260], [690, -20]], [[370, 860], [170, 800], [-20, 880]], [[1030, 860], [1240, 930], [1420, 890]]);
      spec.brushF.push([560, 420, 48], [860, 440, 44], [300, 690, 46], [300, 1030, 44], [1100, 690, 46], [1100, 1040, 46], [560, 1300, 44], [880, 1310, 42]);
      if (K.terrain) K.terrain(spec, mode);
    },
    paint(g, st, ruins) { K.paint(g, B, st, ruins, site); },
  }, def, { kit: true });
}
// ---------- fences that follow the land ----------
// landFence: walk out from the centre at 96 angles until blocked(x, y) says the fence can't stand there (water, a
// cliff, a pit edge) or rmax is reached; the fence goes `back` px short of that. rmax may be a number or a function
// of the angle. Smoothing only ever pulls the line inwards, so it never steps into what blocked it.
function landFence(cx, cy, rmax, blocked, o) {
  o = o || {};
  const N = 96, tab = new Float32Array(N), step = 5, rmin = o.rmin || 110, back = o.back ?? 8;
  for (let i = 0; i < N; i++) {
    const a = i / N * TAU, ca = Math.cos(a), sa = Math.sin(a), Rm = typeof rmax === 'function' ? rmax(a) : rmax;
    let r = rmin; while (r < Rm && !blocked(cx + ca * r, cy + sa * r)) r += step;
    tab[i] = Math.max(rmin, Math.min(r, Rm) - (r < Rm ? back : 0));
  }
  for (let pass = 0; pass < (o.smooth ?? 2); pass++) { const c = Float32Array.from(tab); for (let i = 0; i < N; i++) tab[i] = Math.min(c[i], (c[(i + N - 1) % N] + 2 * c[i] + c[(i + 1) % N]) / 4); }
  return tabFn(tab);
}
function tabFn(tab) { const N = tab.length; return a => { const f = (((a / TAU) % 1) + 1) % 1 * N, i = Math.floor(f), k = f - i; return tab[i % N] * (1 - k) + tab[(i + 1) % N] * k; }; }
// ovalFence: an ellipse rx by ry, with a few gentle bumps [[k, amp, phase], ...] (amp as a fraction of the radius)
function ovalFence(rx, ry, bumps) {
  const N = 96, tab = new Float32Array(N);
  for (let i = 0; i < N; i++) { const a = i / N * TAU, c = Math.cos(a), s = Math.sin(a); let r = 1 / Math.sqrt((c / rx) ** 2 + (s / ry) ** 2); for (const [k, amp, ph] of bumps || []) r *= 1 + amp * Math.cos(k * a + (ph || 0)); tab[i] = r; }
  return tabFn(tab);
}
// the fence polygon itself (same vertices as the ring will get), for painting a cleared strip or the fence line
function fencePoly(F) { return ringGeom(F.cx, F.cy, F.R, F.gates, F.n, F.Rf).segs; }
function fenceAt(F, a) { return F.Rf ? F.Rf(a) : F.R; }
const insideFence = (F, x, y, pad) => hyp(x - F.cx, y - F.cy) < fenceAt(F, Math.atan2(y - F.cy, x - F.cx)) - (pad || 0);
// ---------- the HQ picture of a site: fence, turrets, the installation, and a still of the people at work ----------
function drawSiteStatic(site, st) {
  const L = siteLay(site), ruins = st.status === 'overrun', rg = siteRing(site, st, ruins), F = L.fence;
  const TP = siteTurretPos(L, st, ruins), nT = 1 + (st.turrets || 0);
  if (rg) { const K = WALL_KIT[rg.style], segs = ringGeom(F.cx, F.cy, F.R, F.gates, F.n, F.Rf).segs; const fake = { cx: F.cx, cy: F.cy };
    if (!ruins) siteMarkOpen(segs, L, segs.length);
    for (const s of segs) { const t = !ruins && TP.slice(0, nT).find(q => q.seg === s.i); drawWall(Object.assign({}, s, { style: rg.style, th: K.th, team: rg.team, hp: 1, maxHp: 1, outSide: siteOutSide(fake, s) }, t && t.plat ? { sitePlat: t.plat } : {})); } }
  if (ruins) for (const [x, y] of L.turrets) drawTurret({ x, y, aim: 1 }, true);
  else for (let i = 0; i < nT; i++) drawTurret({ x: TP[i].x, y: TP[i].y, aim: TP[i].plat ? Math.atan2(TP[i].y - F.cy, TP[i].x - F.cx) : -Math.PI / 2 + i * 0.9 }, false);
  drawStruct({ x: L.struct.x, y: L.struct.y, inst: site.inst, L, lv: ruins ? 1 : st.drill, dead: ruins || st.status === 'damaged', spin: 0.6 });
  if (!ruins && L.lifeR) drawLifeAt(L, 37, false, st);
  if (!ruins && L.live) L.live(37, st, true);
}
// V25 (from the sitesA pass): plug the slots a walker can wedge into between obstacles, and between obstacles and the
// fence away from the gates; siteSpec runs it for every site (Ridge 9, Gallow Wells and Cinder Ridge call it themselves)
function saPlug(spec, F, from) {
  const obs = spec.obst.slice(from || 0).filter(([x, y]) => insideFence(F, x, y, 0)), add = [];
  for (let i = 0; i < obs.length; i++) for (let j = i + 1; j < obs.length; j++) {
    const [ax, ay, ar] = obs[i], [bx, by, br] = obs[j], d = Math.hypot(bx - ax, by - ay), gap = d - ar - br;
    if (gap <= 2 || gap >= 48) continue;
    const t = (ar + gap / 2) / d; add.push([ax + (bx - ax) * t, ay + (by - ay) * t, gap / 2 + 4]);
  }
  // and the slots between those things and the fence (away from the gates)
  const gates = (F.gates || []).map(g => [F.cx + Math.cos(g) * fenceAt(F, g), F.cy + Math.sin(g) * fenceAt(F, g)]);
  const ring = []; for (let k = 0; k < 360; k++) { const a = k / 360 * TAU, R = fenceAt(F, a); ring.push([F.cx + Math.cos(a) * R, F.cy + Math.sin(a) * R]); }
  for (const [x, y, r] of obs) {
    let best = null, bd = 1e9; for (const p of ring) { const d = Math.hypot(p[0] - x, p[1] - y); if (d < bd) { bd = d; best = p; } }
    const gap = bd - r - 8;   // (the wall is ~8 px thick each side of its line)
    if (gap <= 0 || gap >= 54) continue;
    const t = (r + gap / 2) / bd, px = x + (best[0] - x) * t, py = y + (best[1] - y) * t;
    if (gates.some(([gx, gy]) => Math.hypot(gx - px, gy - py) < 110)) continue;
    add.push([px, py, gap / 2 + 6]);
  }
  // one more pass over everything, plugs included: slots left between two plugs, or a plug and a building
  const all = [...obs, ...add], more = [];
  for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) {
    const [ax, ay, ar] = all[i], [bx, by, br] = all[j], d = Math.hypot(bx - ax, by - ay), gap = d - ar - br;
    if (gap <= 8 || gap >= 48) continue;
    const t = (ar + gap / 2) / d, mx = ax + (bx - ax) * t, my = ay + (by - ay) * t;
    if (all.some((o, k) => k !== i && k !== j && Math.hypot(o[0] - mx, o[1] - my) < o[2] + gap / 2 - 1)) continue;
    more.push([mx, my, gap / 2 + 4]);
  }
  // and the holes left inside a triangle of three such things: fill them, so a cluster is one convex-ish block a walker
  // slides round instead of a cup it walks into
  const C = [...all, ...more], near = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]) - p[2] - q[2] < 48, fill = [];
  for (let i = 0; i < C.length; i++) for (let j = i + 1; j < C.length; j++) { if (!near(C[i], C[j])) continue; for (let k = j + 1; k < C.length; k++) {
    if (!near(C[i], C[k]) || !near(C[j], C[k])) continue;
    const cx = (C[i][0] + C[j][0] + C[k][0]) / 3, cy = (C[i][1] + C[j][1] + C[k][1]) / 3;
    const r = Math.min(...[C[i], C[j], C[k]].map(o => Math.hypot(o[0] - cx, o[1] - cy) - o[2]));
    if (r > 4 && !C.some(o => Math.hypot(o[0] - cx, o[1] - cy) < o[2])) fill.push([cx, cy, r + 6]);
  } }
  spec.obst.push(...add, ...more, ...fill);
}
// ---------- V26: turrets on the wall ----------
// Once a site has its wall (the fence upgrade, or the palisade a glass site always has), every turret stands on the wall
// line as a platform in the wall: a wider, raised section with the gun on top, the wall running straight through under
// it. The platform belongs to the wall segment (it stays when the gun is knocked out, and goes when the wall is cut).
// Before the wall is built the turrets stand inside at L.turrets. A layout can name the wall angles itself
// (wallTurrets: [a0, a1, a2]); by default each turret takes the wall segment nearest its inside slot's bearing from the
// fence centre, never a gate or a segment beside one, and never next to another turret.
function siteTurretPos(L, st, ruins) {
  const rg = siteRing(L.site, st, ruins), inside = L.turrets.map(([x, y]) => ({ x, y }));
  if (!rg || rg.team !== 'p') return inside;
  const F = L.fence, geo = ringGeom(F.cx, F.cy, F.R, F.gates, F.n, F.Rf), n = geo.n, segs = geo.segs;
  const bad = new Set(); segs.forEach((s, i) => { if (s.gate) for (const k of [-1, 0, 1]) bad.add((i + k + n) % n); });
  const used = new Set(), out = [];
  const want = L.wallTurrets || L.turrets.map(([x, y]) => Math.atan2(y - F.cy, x - F.cx));
  for (const a of want) {
    let best = -1, bd = 1e9;
    segs.forEach((s, i) => { if (bad.has(i) || used.has(i) || (L.noTurretSeg && L.noTurretSeg(s))) return; const d = Math.abs(angDiff(s.am, a)); if (d < bd) { bd = d; best = i; } });
    if (best < 0) { out.push(inside[out.length]); continue; }
    const s = segs[best]; for (const k of [-1, 0, 1]) used.add((best + k + n) % n);
    out.push({ x: s.x, y: s.y, seg: best, plat: { a: s.a, style: rg.style } });
  }
  return out;
}
// the raised gun platform, drawn over its wall segment (in the segment's own frame: x along the wall from ax, y across)
function drawSitePlat(e) {
  const L = e.L || hyp(e.bx - e.ax, e.by - e.ay), T = e.th || 6, st = e.style === 'jscrap' ? 'scrap' : e.style, w = 48, h = Math.max(28, 2 * T + 18), x0 = L / 2 - w / 2;
  ctx.save(); ctx.translate(e.ax, e.ay); ctx.rotate(e.a);
  ctx.fillStyle = 'rgba(0,0,0,.42)'; ctx.fillRect(x0 + 5, -h / 2 + 7, w, h);
  if (st === 'palisade' || st === 'vahlen') {
    ctx.fillStyle = '#4a3a26'; ctx.fillRect(x0, -h / 2, w, h);
    for (let k = 0; k < 6; k++) { ctx.fillStyle = k % 2 ? '#6b5537' : '#5e4a30'; ctx.fillRect(x0 + 2 + k * 7.6, -h / 2 + 2, 6.6, h - 4); }
    ctx.strokeStyle = 'rgba(30,22,14,.7)'; ctx.lineWidth = 1; ctx.strokeRect(x0 + 0.5, -h / 2 + 0.5, w - 1, h - 1);
    ctx.fillStyle = '#3a2e1e'; for (const [px, py] of [[x0 + 3, -h / 2 + 3], [x0 + w - 3, -h / 2 + 3], [x0 + 3, h / 2 - 3], [x0 + w - 3, h / 2 - 3]]) { ctx.beginPath(); ctx.arc(px, py, 3.4, 0, TAU); ctx.fill(); }
  } else if (st === 'scrap' || st === 'fortress') {
    ctx.fillStyle = st === 'fortress' ? '#77756b' : '#585b52'; ctx.fillRect(x0, -h / 2, w, h);
    ctx.fillStyle = 'rgba(120,70,30,.3)'; ctx.fillRect(x0 + 6, -h / 2 + 4, 10, 6); ctx.fillRect(x0 + w - 18, h / 2 - 9, 12, 5);
    ctx.fillStyle = 'rgba(255,255,255,.1)'; ctx.fillRect(x0, -h / 2, w, 2);
    ctx.fillStyle = '#2f312c'; for (let k = 0; k < 5; k++) { ctx.fillRect(x0 + 4 + k * 10, -h / 2 + 1.5, 2, 2); ctx.fillRect(x0 + 4 + k * 10, h / 2 - 3.5, 2, 2); }
    ctx.strokeStyle = 'rgba(0,0,0,.4)'; ctx.lineWidth = 1.2; ctx.strokeRect(x0 + 0.5, -h / 2 + 0.5, w - 1, h - 1);
  } else {
    // wire: a steel gun deck on four legs bridging the wire, sandbags along its outer lip
    ctx.fillStyle = '#2b2c28'; for (const [px, py] of [[x0 + 2, -h / 2 + 2], [x0 + w - 6, -h / 2 + 2], [x0 + 2, h / 2 - 6], [x0 + w - 6, h / 2 - 6]]) ctx.fillRect(px, py, 4, 4);
    ctx.fillStyle = '#4c4f48'; ctx.fillRect(x0 + 3, -h / 2 + 3, w - 6, h - 6);
    ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 1; for (let k = 1; k < 4; k++) { ctx.beginPath(); ctx.moveTo(x0 + 3 + k * (w - 6) / 4, -h / 2 + 3); ctx.lineTo(x0 + 3 + k * (w - 6) / 4, h / 2 - 3); ctx.stroke(); }
    hazard(ctx, x0 + 3, -h / 2 + 3, w - 6, 3);
  }
  // the outer lip (the side away from the fence centre): a row of bags or a parapet
  const out = e.outSide || 1;
  ctx.fillStyle = st === 'wire' ? '#76664a' : st === 'palisade' ? '#7d6546' : '#6d6f66';
  for (let k = 0; k < 5; k++) { ctx.save(); ctx.translate(x0 + 6 + k * 9, out * (h / 2 - 3)); ctx.fillStyle = k % 2 ? (st === 'wire' ? '#8a7853' : st === 'palisade' ? '#8a7150' : '#7a7c72') : ctx.fillStyle; rrect(ctx, -4.5, -3, 9, 6, 2.5); ctx.fill(); ctx.restore(); }
  ctx.restore();
}
// (the base fork wraps drawWall too, as BT26_drawWall0 in p_base.js, for base walls only: the two chain)
const drawWall_v25 = drawWall;
drawWall = function (e, dead) {
  if (e.openGate && e.gate && !dead && !e.dead && !e.buried) { drawOpenGate(e); return; }
  if (e.waterGate && e.gate && !dead && !e.dead && !e.buried) { drawWaterGate(e); return; }
  drawWall_v25(e, dead); if (e.sitePlat && !dead && !e.dead && !e.buried) drawSitePlat(e);
};
// a gate left standing open: the two leaves swung back inside, the posts, the gap (Old Quarry 3's adit gate)
function drawOpenGate(e) {
  const L = e.L || hyp(e.bx - e.ax, e.by - e.ay), T = e.th || 6, st = e.style === 'jscrap' ? 'scrap' : e.style, g0 = L * 0.12, gw = L * 0.76, inn = -(e.outSide || 1), lw = gw / 2 - 2;
  ctx.save(); ctx.translate(e.ax, e.ay); ctx.rotate(e.a);
  // the wall either side of the opening, as the plain style would draw it
  const side = (x0, x1) => { if (x1 - x0 < 2) return; drawWall_v25(Object.assign({}, e, { ax: 0, ay: 0, bx: x1 - x0, by: 0, L: x1 - x0, a: 0, gate: false, openGate: false, sitePlat: null, hp: e.maxHp || 1, maxHp: e.maxHp || 1 })); };
  ctx.save(); side(0, g0); ctx.restore(); ctx.save(); ctx.translate(g0 + gw, 0); side(g0 + gw, L); ctx.restore();
  // ruts through the opening
  ctx.fillStyle = 'rgba(40,34,24,.35)'; ctx.fillRect(g0 + 4, -T - 4, gw - 8, 2 * T + 8);
  const col = st === 'palisade' || st === 'vahlen' ? ['#5e4a30', '#3a2e1e'] : st === 'wire' ? ['rgba(150,150,140,.75)', '#2b2c28'] : ['#585b52', '#2f312c'];
  for (const [hx, dir] of [[g0, 1], [g0 + gw, -1]]) {
    ctx.save(); ctx.translate(hx, 0); ctx.rotate(inn * Math.PI / 2 * 0.86 * dir);
    ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.fillRect(dir > 0 ? 3 : -lw + 3, -1, lw, 6);
    if (st === 'wire') { ctx.strokeStyle = col[1]; ctx.lineWidth = 2; ctx.strokeRect(dir > 0 ? 0 : -lw, -2.5, lw, 5); ctx.strokeStyle = col[0]; ctx.lineWidth = 0.7; for (let k = 4; k < lw; k += 4) { const x = dir > 0 ? k : -k; ctx.beginPath(); ctx.moveTo(x, -2.5); ctx.lineTo(x, 2.5); ctx.stroke(); } }
    else { ctx.fillStyle = col[0]; ctx.fillRect(dir > 0 ? 0 : -lw, -T * 0.55, lw, T * 1.1); ctx.strokeStyle = col[1]; ctx.lineWidth = 1; ctx.strokeRect(dir > 0 ? 0 : -lw, -T * 0.55, lw, T * 1.1); }
    ctx.restore();
  }
  ctx.fillStyle = st === 'vahlen' || st === 'vstone' ? '#2a2016' : '#2b2c28'; for (const x of [g0 - 3, g0 + gw - 3]) ctx.fillRect(x, -T - 3, 6, 2 * T + 6);
  ctx.restore();
}
// a water gate: the wall either side, two posts, and an iron grille across the water instead of a door
function drawWaterGate(e) {
  const L = e.L || hyp(e.bx - e.ax, e.by - e.ay), T = e.th || 6, g0 = L * 0.12, gw = L * 0.76;
  ctx.save(); ctx.translate(e.ax, e.ay); ctx.rotate(e.a);
  const side = (x0, x1) => { if (x1 - x0 < 2) return; drawWall_v25(Object.assign({}, e, { ax: 0, ay: 0, bx: x1 - x0, by: 0, L: x1 - x0, a: 0, gate: false, waterGate: false, sitePlat: null, hp: e.maxHp || 1, maxHp: e.maxHp || 1 })); };
  ctx.save(); side(0, g0); ctx.restore(); ctx.save(); ctx.translate(g0 + gw, 0); side(g0 + gw, L); ctx.restore();
  ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.fillRect(g0 + 2, 2, gw - 4, 4);
  ctx.fillStyle = '#2b2c28'; ctx.fillRect(g0, -2.5, gw, 5);
  ctx.fillStyle = '#4a4c45'; for (let x = g0 + 6; x < g0 + gw - 3; x += 7) ctx.fillRect(x - 1.2, -T * 0.6, 2.4, T * 1.2);
  ctx.fillStyle = 'rgba(150,170,160,.18)'; for (let x = g0 + 9; x < g0 + gw - 3; x += 14) { ctx.beginPath(); ctx.ellipse(x, T * 0.9, 4, 1.4, 0, 0, TAU); ctx.fill(); }
  ctx.fillStyle = '#2b2c28'; for (const x of [g0 - 3, g0 + gw - 3]) ctx.fillRect(x, -T - 3, 6, 2 * T + 6);
  ctx.restore();
}
// mark the gates a layout leaves standing open (openGates: [angles])
function siteMarkOpen(segs, L, n) {
  const hit = (s, list) => list && list.some(a => Math.abs(angDiff(s.am, a)) < Math.PI / n + 1e-6);
  for (const s of segs) { if (!s.gate) continue; if (hit(s, L.openGates)) s.openGate = true; if (hit(s, L.waterGates)) s.waterGate = true; }
}
// mark the wall segments that carry a turret (the mission's ring, after addRing)
function siteMarkPlats(rg, TP) {
  if (!rg) return;
  for (const t of TP) if (t.plat && rg.segs[t.seg]) { const s = rg.segs[t.seg]; s.sitePlat = t.plat; s.outSide = siteOutSide(rg, s); }
}
// which side of a segment (in its own frame) faces away from the ring centre: +1 or -1
function siteOutSide(rg, s) { const nx = -Math.sin(s.a), ny = Math.cos(s.a); return ((s.x - rg.cx) * nx + (s.y - rg.cy) * ny) > 0 ? 1 : -1; }
// how far (x, y) is inside the wall line: the distance to the nearest of the ring's straight segments (negative outside)
const FENCE_POLY = new WeakMap();
function fenceClr(F, x, y) {
  let P = FENCE_POLY.get(F); if (!P) { P = fencePoly(F); FENCE_POLY.set(F, P); }
  let d = 1e9; for (const s of P) d = Math.min(d, segDist(x, y, s.ax, s.ay, s.bx, s.by));
  return insideFence(F, x, y, 0) ? d : -d;
}
// a sandbag nest whose bags come within `gap` px of the fence line is pulled straight in towards the fence centre
function nestClear(F, c, gap) {
  gap = gap ?? 16; const w = c.w || 1;
  let { x, y } = c;
  for (let it = 0; it < 6; it++) {
    let worst = 1e9;
    for (let row = 0; row < 2; row++) { const R = 26 * w - row * 8, n = Math.round((7 - row) * w), span = 1.5 - row * 0.15;
      for (let i = 0; i < n; i++) { const aa = c.a - span / 2 + span * (i / Math.max(1, n - 1)), bx = x + Math.cos(aa) * R - Math.cos(c.a) * 14 * w, by = y + Math.sin(aa) * R - Math.sin(c.a) * 14 * w;
        const clr = fenceClr(F, bx, by) - 7; if (clr < worst) worst = clr; } }
    if (worst >= gap) break;
    const a = Math.atan2(y - F.cy, x - F.cx), d = gap - worst + 1; x -= Math.cos(a) * d; y -= Math.sin(a) * d;
  }
  return Object.assign({}, c, { x, y });
}
// a floodlight pole that stands within `gap` px of the fence line, or in a gateway, is moved in towards the centre
function poleClear(F, p, gap) {
  gap = gap ?? 16; let [x, y] = p;
  const gates = (F.gates || []).map(g => [F.cx + Math.cos(g) * fenceAt(F, g), F.cy + Math.sin(g) * fenceAt(F, g)]);
  for (let it = 0; it < 8; it++) {
    const a = Math.atan2(y - F.cy, x - F.cx), clr = fenceClr(F, x, y) - 6, nearG = gates.some(([gx, gy]) => hyp(gx - x, gy - y) < 70);
    if (clr >= gap && !nearG) break;
    const d = Math.max(gap - clr, nearG ? 20 : 0) + 1; x -= Math.cos(a) * d; y -= Math.sin(a) * d;
  }
  return [x, y];
}
// V28: plug the slots between a few late-placed things (floodlight poles, turrets, the installation) and everything
// else inside the fence, and between them and the wire away from the gates. Pairwise only, so it stays cheap.
function plugExtra(spec, F, items) {
  const obs = spec.obst.filter(([x, y]) => insideFence(F, x, y, 0)), add = [];
  const gates = (F.gates || []).map(g => [F.cx + Math.cos(g) * fenceAt(F, g), F.cy + Math.sin(g) * fenceAt(F, g)]);
  for (const [ax, ay, ar] of items) {
    for (const [bx, by, br] of [...obs, ...items]) {
      if (bx === ax && by === ay) continue;
      const d = Math.hypot(bx - ax, by - ay), gap = d - ar - br; if (gap <= 2 || gap >= 48) continue;
      const t = (ar + gap / 2) / d; add.push([ax + (bx - ax) * t, ay + (by - ay) * t, gap / 2 + 4]);
    }
    let bd = 1e9, best = null;
    for (let k = 0; k < 180; k++) { const a = k / 180 * TAU, R = fenceAt(F, a), px = F.cx + Math.cos(a) * R, py = F.cy + Math.sin(a) * R, d = Math.hypot(px - ax, py - ay); if (d < bd) { bd = d; best = [px, py]; } }
    const gap = bd - ar - 8;
    if (gap > 0 && gap < 54 && !gates.some(([gx, gy]) => Math.hypot(gx - best[0], gy - best[1]) < 110)) { const t = (ar + gap / 2) / bd; add.push([ax + (best[0] - ax) * t, ay + (best[1] - ay) * t, gap / 2 + 6]); }
  }
  spec.obst.push(...items, ...add);
}
