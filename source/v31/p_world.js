// ================= walls, towers & caves =================
// Rings are circular walls built from chord segments. Our rings: natives must hack through, our gate lets our units pass.
// Oskai rings: their gate lets natives pass, our bullets stop on the logs, and only explosions, kicks and grenades break them.
const WALL_KIT = {
  wire:     { hp: 260,  gateHp: 260,  th: 5,  armor: { arrow: 1, spear: 0.8, melee: 0.35, beast: 0.1 } },
  palisade: { hp: 450,  gateHp: 650,  th: 9,  armor: { arrow: 1, spear: 0.75, melee: 0.45, beast: 0.2 } },
  scrap:    { hp: 1300, gateHp: 1700, th: 10, armor: { arrow: 1, spear: 0.85, melee: 0.55, beast: 0.3 } },
  fortress: { hp: 2600, gateHp: 3400, th: 12, armor: { arrow: 1, spear: 0.9, melee: 0.65, beast: 0.4 } },
  vahlen:   { hp: 650,  gateHp: 1100, th: 9,  armor: { bullet: 0.85, kick: 0, blast: 0 } },
};
let CAVE = null;
// V25: a ring can also follow the land. Rf(a) gives its radius at each angle (a star-shaped closed polygon around cx, cy):
// the vertices still sit at uniform angles, so ringAt() keeps working, and every chord stays between its two rays.
function ringGeom(cx, cy, R, gates, n, Rf) {
  if (!n) { let per = TAU * R; if (Rf) { per = 0; for (let k = 0; k < 72; k++) { const a1 = k / 72 * TAU, a2 = (k + 1) / 72 * TAU, r1 = Rf(a1), r2 = Rf(a2); per += hyp(Math.cos(a2) * r2 - Math.cos(a1) * r1, Math.sin(a2) * r2 - Math.sin(a1) * r1); } } n = Math.max(10, Math.round(per / 125)); }
  const g0 = gates && gates.length ? gates[0] : Math.PI / 2, a0 = g0 - Math.PI / n, out = [];
  for (let i = 0; i < n; i++) {
    const a1 = a0 + i / n * TAU, a2 = a0 + (i + 1) / n * TAU, am = (a1 + a2) / 2, r1 = Rf ? Rf(a1) : R, r2 = Rf ? Rf(a2) : R;
    const ax = cx + Math.cos(a1) * r1, ay = cy + Math.sin(a1) * r1, bx = cx + Math.cos(a2) * r2, by = cy + Math.sin(a2) * r2;
    out.push({ i, ax, ay, bx, by, x: (ax + bx) / 2, y: (ay + by) / 2, a: Math.atan2(by - ay, bx - ax), am, gate: (gates || []).some(g => Math.abs(angDiff(am, g)) < Math.PI / n) });
  }
  return { n, a0, segs: out };
}
function addRing(o) {
  const K = WALL_KIT[o.style], geo = ringGeom(o.cx, o.cy, o.R, o.gates, o.n, o.Rf);
  const rg = { id: G.rings.length, cx: o.cx, cy: o.cy, R: o.R, Rf: o.Rf || null, team: o.team, style: o.style, n: geo.n, a0: geo.a0, segs: [] };
  G.rings.push(rg);
  for (const s of geo.segs) {
    if (o.buried && o.buried(s)) { rg.segs.push(Object.assign({}, s, { buried: true, dead: false, gate: false, team: o.team, kind: 'wall', style: o.style, ring: rg, hp: 1, maxHp: 1 })); continue; }
    const hp = Math.round((s.gate ? K.gateHp : K.hp) * (o.hpMul || 1));
    const e = add(Object.assign({}, s, { team: o.team, kind: 'wall', fixed: true, style: o.style, ring: rg, r: hyp(s.bx - s.ax, s.by - s.ay) / 2, th: K.th, hp, maxHp: hp, armor: K.armor, sight: 0 }));
    rg.segs.push(e);
    const L = hyp(s.bx - s.ax, s.by - s.ay), m = Math.max(2, Math.ceil(L / (K.th * 1.3)));
    for (let k = 0; k <= m; k++) {
      const t = k / m, x = s.ax + (s.bx - s.ax) * t, y = s.ay + (s.by - s.ay) * t;
      obstacles.push({ x, y, r: K.th, wallE: e, pass: s.gate ? o.team : null });
      if (o.team === 'n') blockers.push({ x, y, r: K.th, ref: e });
    }
  }
  if (CAVE) for (const L of CAVE.links) L.cross = null;
  return rg;
}
// straight wall runs (the main base perimeter). Same wall entities as rings; the gate is one segment of the run.
function wallLineSegs(pts, gate) {
  const out = []; let i = 0;
  for (let k = 0; k < pts.length - 1; k++) {
    const [ax, ay] = pts[k], [bx, by] = pts[k + 1], L = hyp(bx - ax, by - ay);
    let cuts = [0, 1];
    if (gate && Math.abs(ay - by) < 1 && Math.abs(ay - gate.y) < 1 && gate.x > Math.min(ax, bx) && gate.x < Math.max(ax, bx)) { const t0 = (gate.x - gate.w / 2 - ax) / (bx - ax), t1 = (gate.x + gate.w / 2 - ax) / (bx - ax); cuts = [0, Math.min(t0, t1), Math.max(t0, t1), 1]; }
    for (let c = 0; c < cuts.length - 1; c++) {
      const g = cuts.length === 4 && c === 1, n = g ? 1 : Math.max(1, Math.round((cuts[c + 1] - cuts[c]) * L / 105));
      for (let j = 0; j < n; j++) {
        const t0 = cuts[c] + (cuts[c + 1] - cuts[c]) * j / n, t1 = cuts[c] + (cuts[c + 1] - cuts[c]) * (j + 1) / n;
        const sx = ax + (bx - ax) * t0, sy = ay + (by - ay) * t0, ex = ax + (bx - ax) * t1, ey = ay + (by - ay) * t1;
        out.push({ i: i++, ax: sx, ay: sy, bx: ex, by: ey, x: (sx + ex) / 2, y: (sy + ey) / 2, a: Math.atan2(ey - sy, ex - sx), L: hyp(ex - sx, ey - sy), gate: g });
      }
    }
  }
  return out;
}
function addWallLine(pts, o) {
  const K = WALL_KIT[o.style], rg = { id: G.rings.length, poly: true, cx: o.cx, cy: o.cy, R: 0, n: 0, team: o.team, style: o.style, segs: [] };
  G.rings.push(rg);
  for (const s of wallLineSegs(pts, o.gate)) {
    const hp = Math.round((s.gate ? K.gateHp : K.hp) * (o.hpMul || 1));
    const e = add(Object.assign({}, s, { team: o.team, kind: 'wall', fixed: true, style: o.style, ring: rg, r: s.L / 2, th: K.th, hp, maxHp: hp, armor: K.armor, sight: 0, am: Math.atan2(s.y - o.cy, s.x - o.cx) }));
    rg.segs.push(e);
    const m = Math.max(2, Math.ceil(s.L / (K.th * 1.3)));
    for (let k = 0; k <= m; k++) { const t = k / m; obstacles.push({ x: s.ax + (s.bx - s.ax) * t, y: s.ay + (s.by - s.ay) * t, r: K.th, wallE: e, pass: s.gate ? o.team : null }); }
  }
  if (CAVE) for (const L of CAVE.links) L.cross = null;
  return rg;
}
const segX = (ax, ay, bx, by, cx, cy, dx, dy) => { const d = (bx - ax) * (dy - cy) - (by - ay) * (dx - cx); if (Math.abs(d) < 1e-9) return false; const t = ((cx - ax) * (dy - cy) - (cy - ay) * (dx - cx)) / d, u = ((cx - ax) * (by - ay) - (cy - ay) * (bx - ax)) / d; return t >= 0 && t <= 1 && u >= 0 && u <= 1; };
function ringCross(rg, ax, ay, bx, by) {
  if (!rg.poly) return ringHits(rg, ax, ay, bx, by).map(a => ringAt(rg, a));
  const out = []; for (const s of rg.segs) if (segX(ax, ay, bx, by, s.ax, s.ay, s.bx, s.by)) out.push(s); return out;
}
function ringAt(rg, a) { const k = Math.floor((((a - rg.a0) % TAU) + TAU) % TAU / TAU * rg.n); return rg.segs[clamp(k, 0, rg.n - 1)]; }
const passable = (seg, team) => seg.dead || (seg.gate && seg.team === team);
// where a ring's wall crosses the ray from its centre at angle a (V25: land-following rings are not circles)
function ringR(rg, a) {
  if (!rg.Rf) return rg.R;
  const s = ringAt(rg, a), dx = Math.cos(a), dy = Math.sin(a), ex = s.bx - s.ax, ey = s.by - s.ay, den = dx * ey - dy * ex;
  if (Math.abs(den) < 1e-9) return rg.R;
  const t = ((s.ax - rg.cx) * ey - (s.ay - rg.cy) * ex) / den;
  return t > 0 ? t : rg.R;
}
function ringHits(rg, ax, ay, bx, by) {
  if (rg.Rf) {
    const out = [];
    for (const s of rg.segs) {
      const d = (bx - ax) * (s.by - s.ay) - (by - ay) * (s.bx - s.ax); if (Math.abs(d) < 1e-9) continue;
      const t = ((s.ax - ax) * (s.by - s.ay) - (s.ay - ay) * (s.bx - s.ax)) / d, u = ((s.ax - ax) * (by - ay) - (s.ay - ay) * (bx - ax)) / d;
      if (t >= 0 && t <= 1 && u >= 0 && u <= 1) out.push(Math.atan2(ay + (by - ay) * t - rg.cy, ax + (bx - ax) * t - rg.cx));
    }
    return out;
  }
  const dx = bx - ax, dy = by - ay, fx = ax - rg.cx, fy = ay - rg.cy, A = dx * dx + dy * dy;
  if (A < 1e-6) return [];
  const B = 2 * (fx * dx + fy * dy), C = fx * fx + fy * fy - rg.R * rg.R, D = B * B - 4 * A * C;
  if (D < 0) return [];
  const s = Math.sqrt(D), out = [];
  for (const t of [(-B - s) / (2 * A), (-B + s) / (2 * A)]) if (t >= 0 && t <= 1) out.push(Math.atan2(ay + dy * t - rg.cy, ax + dx * t - rg.cx));
  return out;
}
function ringRoute(e, tx, ty) {
  for (const rg of G.rings) {
    if (rg.poly) { const blocked = ringCross(rg, e.x, e.y, tx, ty).find(s => !passable(s, e.team)); if (!blocked) continue; if (rg.segs.some(s => s.dead)) return null; return { wall: blocked }; }
    const hits = ringHits(rg, e.x, e.y, tx, ty);
    if (!hits.length) continue;
    let blocked = hits.map(a => ringAt(rg, a)).find(sg => !passable(sg, e.team));
    if (!blocked) continue;
    if (blocked.buried) { let bb = null, b2 = 1e9; for (const sg of rg.segs) if (!sg.buried && !sg.dead) { const d = hyp(sg.x - e.x, sg.y - e.y); if (d < b2) { b2 = d; bb = sg; } } if (!bb) continue; blocked = bb; }
    const ea = Math.atan2(e.y - rg.cy, e.x - rg.cx), inside = hyp(e.x - rg.cx, e.y - rg.cy) < ringR(rg, ea);
    const tIn = hyp(tx - rg.cx, ty - rg.cy) < ringR(rg, Math.atan2(ty - rg.cy, tx - rg.cx));
    // V25: through your own wall, take the gate that makes the shortest walk (in to the gate, out of it to the target)
    const own = rg.team === e.team;
    let best = null, bd = 1e9;
    for (const sg of rg.segs) if (passable(sg, e.team)) {
      let d;
      if (own) { const gR = ringR(rg, sg.am), c = Math.cos(sg.am), sn = Math.sin(sg.am), ix = rg.cx + c * (gR - 46), iy = rg.cy + sn * (gR - 46), ox = rg.cx + c * (gR + 46), oy = rg.cy + sn * (gR + 46); d = inside ? hyp(e.x - ix, e.y - iy) + hyp(tx - ox, ty - oy) : hyp(e.x - ox, e.y - oy) + hyp(tx - ix, ty - iy); }
      else d = Math.abs(angDiff(ea, sg.am)) + Math.abs(angDiff(Math.atan2(ty - rg.cy, tx - rg.cx), sg.am)) * 0.5;
      if (d < bd) { bd = d; best = sg; }
    }
    if (!best || (!inside && !tIn)) {
      if (!best && inside !== tIn) return { wall: blocked };
      const dir = angDiff(ea, Math.atan2(ty - rg.cy, tx - rg.cx)) > 0 ? 1 : -1, na = ea + dir * 0.45, rr0 = inside ? ringR(rg, na) - 50 : ringR(rg, na) + 60;
      return { x: rg.cx + Math.cos(na) * rr0, y: rg.cy + Math.sin(na) * rr0 };
    }
    const gR = ringR(rg, best.am), inner = { x: rg.cx + Math.cos(best.am) * (gR - 46), y: rg.cy + Math.sin(best.am) * (gR - 46) };
    const outer = { x: rg.cx + Math.cos(best.am) * (gR + 46), y: rg.cy + Math.sin(best.am) * (gR + 46) };
    const here = inside ? inner : outer;
    // in the gateway itself: keep going through (a walker turns too slowly to flip between the two sides)
    if (hyp(e.x - here.x, e.y - here.y) < 30 || segDist(e.x, e.y, best.ax, best.ay, best.bx, best.by) < 44) return inside ? outer : inner;
    if (Math.abs(angDiff(ea, best.am)) > 0.9 && !(own && inside)) { const dir = angDiff(ea, best.am) > 0 ? 1 : -1, na = ea + dir * 0.6, rr0 = inside ? ringR(rg, na) - 55 : ringR(rg, na) + 55; return { x: rg.cx + Math.cos(na) * rr0, y: rg.cy + Math.sin(na) * rr0 }; }
    return here;
  }
  return null;
}
function occluded(sx, sy, n) {
  if (n.perch) return false;
  for (const rg of G.rings) { if (rg.team !== 'n' || rg.poly) continue; for (const a of ringHits(rg, sx, sy, n.x, n.y)) if (!ringAt(rg, a).dead) return true; }
  return false;
}
function wallPoint(w, p) {
  const dx = w.bx - w.ax, dy = w.by - w.ay, l2 = dx * dx + dy * dy, t = clamp(((p.x - w.ax) * dx + (p.y - w.ay) * dy) / l2, 0.08, 0.92);
  return { x: w.ax + dx * t, y: w.ay + dy * t };
}
function killWall(e) {
  e.dead = true; e.hp = 0;
  obstacles = obstacles.filter(o => o.wallE !== e); blockers = blockers.filter(o => o.ref !== e);
  const L = hyp(e.bx - e.ax, e.by - e.ay);
  for (let k = 0; k < 8; k++) { const t = rr(0.05, 0.95), x = e.ax + (e.bx - e.ax) * t, y = e.ay + (e.by - e.ay) * t; smoke(x, y, rr(8, 14), rr(18, 30), '70,62,48'); fx({ type: 'spark', x, y, vx: rr(-1, 1) * 140, vy: rr(-1, 1) * 140, drag: 0.08, life: rr(0.3, 0.6), c: '230,190,130', layer: 1 }); }
  G.wrecks.push({ kind: 'wall', style: e.style, ax: e.ax, ay: e.ay, bx: e.bx, by: e.by, a: e.a, i: e.i, th: e.th, x: e.x, y: e.y, team: e.team, L });
  G.shake = Math.min(4, G.shake + 2); sfx('boom', 0.8, e.x, e.y); sfx('thud', 1, e.x, e.y);
  if (M && M.onWallDown) M.onWallDown(e);
}
function addTower(x, y, gid, extra) {
  const t = add({ team: 'n', kind: 'tower', fixed: true, x, y, r: 14, hp: 450, maxHp: 450, armor: ARMOR.tower });
  obstacles.push({ x, y, r: 14, towerE: t }); blockers.push({ x, y, r: 6, ref: t });
  t.archer = spawnNative('archer', x, y, gid, Object.assign({ perch: true, onTower: t, stay: true }, extra || {}));
  return t;
}
function killTower(t) {
  t.dead = true; t.hp = 0; obstacles = obstacles.filter(o => o.towerE !== t); blockers = blockers.filter(o => o.ref !== t);
  for (let k = 0; k < 6; k++) smoke(t.x + rr(-10, 10), t.y + rr(-10, 10), 9, 22, '70,62,48');
  G.wrecks.push({ kind: 'tower', x: t.x, y: t.y, a: rr(0, 3) }); sfx('thud', 1, t.x, t.y);
  if (t.archer && !t.archer.dead) { t.archer.perch = false; t.archer.onTower = null; damage(t.archer, 999, 'blast', null); }
}
// ---------- drawing ----------
function drawWall(e, dead) {
  if (e.buried) return;
  const L = e.L || hyp(e.bx - e.ax, e.by - e.ay), T = e.th, rnd = mulberry32(e.i * 31 + 7);
  ctx.save(); ctx.translate(e.ax, e.ay); ctx.rotate(e.a);
  if (dead) {
    const pal = e.style === 'vahlen' || e.style === 'palisade' ? ['#4a3a26', '#5a4630', '#2e2416'] : e.style === 'wire' ? ['#3a3b36', '#2b2c28', '#55574f'] : ['#5a5c55', '#6d6b62', '#3c3d38'];
    for (let x = 4; x < L - 2; x += 7) { ctx.fillStyle = pal[(rnd() * 3) | 0]; ctx.save(); ctx.translate(x + rr(-2, 2), (rnd() - 0.5) * T * 3); ctx.rotate(rnd() * 3); ctx.fillRect(-4, -2, 8 + rnd() * 6, 3 + rnd() * 2); ctx.restore(); }
    ctx.restore(); return;
  }
  ctx.fillStyle = 'rgba(0,0,0,.32)'; ctx.fillRect(-1, -T - 2, L + 2, 2 * T + 9);
  const st = e.style;
  if (st === 'vahlen' || st === 'palisade') {
    const nat = st === 'vahlen';
    if (!nat) { ctx.fillStyle = '#3f3324'; ctx.fillRect(0, T * 0.2, L, T * 0.9); }
    for (let x = 3; x < L - 1; x += 6.4) {
      const r = T * (0.5 + rnd() * 0.12);
      ctx.fillStyle = nat ? (rnd() < 0.5 ? '#4f3d27' : '#5a4630') : (rnd() < 0.5 ? '#6b5537' : '#5e4a30');
      ctx.beginPath(); ctx.arc(x, 0, r, 0, TAU); ctx.fill();
      ctx.fillStyle = nat ? '#7d6546' : '#8a7150'; ctx.beginPath(); ctx.moveTo(x - r * 0.7, -r * 0.4); ctx.lineTo(x, -T - (nat ? 4 : 2)); ctx.lineTo(x + r * 0.7, -r * 0.4); ctx.fill();
    }
    ctx.strokeStyle = nat ? '#2e2416' : '#3a2e1e'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(0, T * 0.15); ctx.lineTo(L, T * 0.15); ctx.stroke();
    if (nat) { ctx.fillStyle = 'rgba(200,190,160,.55)'; for (let x = 12; x < L; x += 34) { ctx.beginPath(); ctx.arc(x, -T * 0.2, 1.6, 0, TAU); ctx.fill(); } }
  } else if (st === 'scrap') {
    for (let x = 0; x < L; x += 16) { ctx.fillStyle = rnd() < 0.5 ? '#50534b' : '#5d6057'; ctx.fillRect(x, -T, Math.min(15.5, L - x), 2 * T); ctx.fillStyle = 'rgba(120,70,30,.35)'; if (rnd() < 0.5) ctx.fillRect(x + rnd() * 10, -T + rnd() * T, 4, 3); ctx.fillStyle = '#2f302b'; ctx.fillRect(x + 2, -T + 2, 1.5, 1.5); ctx.fillRect(x + 2, T - 3.5, 1.5, 1.5); }
    ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.fillRect(0, -T, L, 2);
  } else if (st === 'fortress') {
    ctx.fillStyle = '#6d6b62'; ctx.fillRect(0, -T, L, 2 * T);
    ctx.fillStyle = '#7d7b71'; for (let x = 2; x < L - 6; x += 14) ctx.fillRect(x, -T - 5, 8, 6);
    ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.fillRect(0, T * 0.25, L, T * 0.75);
    ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = 1; for (let x = 30; x < L; x += 30) { ctx.beginPath(); ctx.moveTo(x, -T); ctx.lineTo(x, T); ctx.stroke(); }
  } else if (st === 'wire') {
    ctx.strokeStyle = 'rgba(160,160,148,.6)'; ctx.lineWidth = 0.8;
    for (const y of [-2.2, 0, 2.2]) { ctx.beginPath(); ctx.moveTo(0, y); ctx.quadraticCurveTo(L / 2, y + 1.5, L, y); ctx.stroke(); }
    ctx.fillStyle = '#2b2c28'; for (let x = 0; x <= L; x += 22) ctx.fillRect(x - 2, -2.5, 4, 5);
  }
  if (e.gate) {
    const g0 = L * 0.12, gw = L * 0.76, our = e.team === 'p';
    ctx.fillStyle = st === 'vahlen' ? '#3a2c1c' : st === 'wire' ? 'rgba(60,62,56,.9)' : st === 'palisade' ? '#4a3b28' : '#3c3e38';
    ctx.fillRect(g0, -T - 1, gw, 2 * T + 2);
    if (our && st !== 'wire') hazard(ctx, g0, T - 3, gw, 4);
    ctx.strokeStyle = 'rgba(0,0,0,.45)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(g0 + gw / 2, -T); ctx.lineTo(g0 + gw / 2, T); ctx.stroke();
    ctx.fillStyle = st === 'vahlen' ? '#2a2016' : '#2b2c28'; for (const x of [g0 - 3, g0 + gw - 3]) ctx.fillRect(x, -T - 3, 6, 2 * T + 6);
  }
  if (e.hp < e.maxHp * 0.5) { ctx.fillStyle = `rgba(12,10,8,${0.5 * (1 - e.hp / e.maxHp)})`; ctx.fillRect(0, -T, L, 2 * T); }
  ctx.restore();
}
function drawNTower(t, dead) {
  ctx.save(); ctx.translate(t.x, t.y);
  if (dead) { ctx.rotate(t.a || 0); ctx.fillStyle = '#3d2f1f'; for (let i = 0; i < 6; i++) ctx.fillRect(-14 + i * 4, -3 + (i % 2) * 5, 18, 3); ctx.restore(); return; }
  ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(-10, -8, 30, 30);
  ctx.fillStyle = '#3d2f1f'; for (const [x, y] of [[-12, -12], [12, -12], [-12, 12], [12, 12]]) { ctx.beginPath(); ctx.arc(x, y, 3.2, 0, TAU); ctx.fill(); }
  ctx.fillStyle = '#5a4630'; ctx.fillRect(-13, -13, 26, 26);
  ctx.strokeStyle = 'rgba(30,22,14,.7)'; ctx.lineWidth = 1; for (let x = -9; x < 13; x += 5) { ctx.beginPath(); ctx.moveTo(x, -13); ctx.lineTo(x, 13); ctx.stroke(); }
  ctx.strokeStyle = '#2e2416'; ctx.lineWidth = 2; ctx.strokeRect(-13, -13, 26, 26);
  if (t.hp < t.maxHp * 0.5) { ctx.fillStyle = 'rgba(10,8,6,.4)'; ctx.fillRect(-13, -13, 26, 26); }
  ctx.restore();
}
// ---------- caves ----------
const caveClr = (x, y) => { const cx = Math.floor(x / FOG_C), cy = Math.floor(y / FOG_C); if (cx < 0 || cy < 0 || cx >= FW || cy >= FH) return CAVE.out && y < SPEC.cave.cliff(x) - 20 ? 60 : -99; return CAVE.clr[cy * FW + cx]; };
// clearance at a point: how far it is to rock. cave.out maps are open jungle north of a cliff line, with tunnels into the rock.
function shapeClr(c, x, y) {
  let best = c.out ? c.cliff(x) - y : -99;
  for (const t of c.tubes) { const v = t[4] / 2 - segDist(x, y, t[0], t[1], t[2], t[3]); if (v > best) best = v; }
  for (const r of c.rooms) { const v = r[2] - hyp(x - r[0], y - r[1]); if (v > best) best = v; }
  return best;
}
function buildCave() {
  const c = SPEC.cave; CAVE = null; if (!c) return;
  const clr = new Float32Array(FW * FH);
  for (let cy = 0; cy < FH; cy++) for (let cx = 0; cx < FW; cx++) clr[cy * FW + cx] = shapeClr(c, (cx + 0.5) * FOG_C, (cy + 0.5) * FOG_C);
  CAVE = { clr, nodes: c.nodes, links: [], out: !!c.out };
  const N = c.nodes;
  const linkOf = (i, j) => {
    const a = N[i], b = N[j], d = hyp(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(d / 10)); let m = 1e9;
    for (let k = 0; k <= n; k++) m = Math.min(m, caveClr(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n));
    return { i, j, w: m + 5, d };
  };
  if (c.links === 'auto') { const LR = c.linkR || 280; for (let i = 0; i < N.length; i++) for (let j = i + 1; j < N.length; j++) { if (hyp(N[j][0] - N[i][0], N[j][1] - N[i][1]) > LR) continue; const L = linkOf(i, j); if (L.w >= 12) CAVE.links.push(L); } }
  else CAVE.links = c.links.map(([i, j]) => linkOf(i, j));
  CAVE.adj = N.map(() => []); for (const L of CAVE.links) { CAVE.adj[L.i].push(L); CAVE.adj[L.j].push(L); }
}
function ringClear(team, ax, ay, bx, by) { for (const rg of G.rings) for (const s of ringCross(rg, ax, ay, bx, by)) if (!passable(s, team)) return false; return true; }
const navLine = (e, ax, ay, bx, by) => caveLine(ax, ay, bx, by, e.r) && (!G.rings.length || ringClear(e.team, ax, ay, bx, by));
function linkPass(L, team) {
  if (!L.cross) { const a = CAVE.nodes[L.i], b = CAVE.nodes[L.j]; L.cross = []; for (const rg of G.rings) L.cross.push(...ringCross(rg, a[0], a[1], b[0], b[1])); }
  for (const s of L.cross) if (!passable(s, team)) return false;
  return true;
}
function caveLine(ax, ay, bx, by, r) {
  const d = hyp(bx - ax, by - ay), n = Math.max(1, Math.ceil(d / 8)), need = r - 6;
  for (let k = 1; k <= n; k++) { const t = k / n; if (caveClr(ax + (bx - ax) * t, ay + (by - ay) * t) < need) return false; }
  return true;
}
function navPath(e, tx, ty) {
  const N = CAVE.nodes, n = N.length, need = e.r + 2, dist = new Float64Array(n).fill(1e9), prev = new Int32Array(n).fill(-1), done = new Uint8Array(n), rings = G.rings.length;
  const seed = lim => { let any = false; for (let i = 0; i < n; i++) { const d = hyp(N[i][0] - e.x, N[i][1] - e.y); if (d < lim && navLine(e, e.x, e.y, N[i][0], N[i][1])) { dist[i] = d; any = true; } } return any; };
  if (!seed(420)) seed(1e9);
  for (;;) {
    let u = -1, bd = 1e9; for (let i = 0; i < n; i++) if (!done[i] && dist[i] < bd) { bd = dist[i]; u = i; }
    if (u < 0) break; done[u] = 1;
    for (const L of CAVE.adj[u]) { if (L.w < need) continue; const v = L.i === u ? L.j : L.i; if (done[v]) continue; if (rings && !linkPass(L, e.team)) continue; const nd = dist[u] + L.d; if (nd < dist[v]) { dist[v] = nd; prev[v] = u; } }
  }
  let g = -1, gb = 1e9, tail = [[tx, ty]];
  for (const lim of [420, 1e9]) { for (let i = 0; i < n; i++) { if (dist[i] >= 1e9) continue; const dt = hyp(N[i][0] - tx, N[i][1] - ty); if (dt < lim && dist[i] + dt < gb && navLine(e, N[i][0], N[i][1], tx, ty)) { gb = dist[i] + dt; g = i; } } if (g >= 0) break; }
  if (g < 0) { tail = []; for (let i = 0; i < n; i++) { if (dist[i] >= 1e9) continue; const dt = hyp(N[i][0] - tx, N[i][1] - ty); if (dt < gb) { gb = dt; g = i; } } }
  if (g < 0) return [];
  const path = []; for (let u = g; u >= 0; u = prev[u]) path.unshift([N[u][0], N[u][1]]);
  return path.concat(tail);
}
function navPoint(e, tx, ty) {
  if (navLine(e, e.x, e.y, tx, ty)) { e.nav = null; return null; }
  const key = Math.round(tx / 30) + ':' + Math.round(ty / 30);
  if (!e.nav || e.nav.key !== key || G.t - e.nav.t > 1.5) e.nav = { key, t: G.t, wp: navPath(e, tx, ty) };
  const wp = e.nav.wp;
  while (wp.length && hyp(wp[0][0] - e.x, wp[0][1] - e.y) < 16) wp.shift();
  while (wp.length > 1 && navLine(e, e.x, e.y, wp[1][0], wp[1][1])) wp.shift();
  return wp.length ? { x: wp[0][0], y: wp[0][1] } : null;
}
function caveConstrain(e) {
  const c = SPEC.cave; let best = null, bv = -1e9;
  if (c.out) { const v = c.cliff(e.x) - e.y - e.r; bv = v; best = 'out'; }
  for (const t of c.tubes) { if (t[4] / 2 < e.r + 2) continue; const v = t[4] / 2 - e.r - segDist(e.x, e.y, t[0], t[1], t[2], t[3]); if (v > bv) { bv = v; best = t; } }
  for (const r of c.rooms) { if (r[2] < e.r + 2) continue; const v = r[2] - e.r - hyp(e.x - r[0], e.y - r[1]); if (v > bv) { bv = v; best = r; } }
  if (!best || bv >= 0) return;
  if (best === 'out') { e.y = c.cliff(e.x) - e.r; return; }
  let px, py, lim;
  if (best.length >= 5) { const [ax, ay, bx, by, w] = best, dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy, t = clamp(((e.x - ax) * dx + (e.y - ay) * dy) / l2, 0, 1); px = ax + dx * t; py = ay + dy * t; lim = w / 2 - e.r; }
  else { px = best[0]; py = best[1]; lim = best[2] - e.r; }
  const vx = e.x - px, vy = e.y - py, d = hyp(vx, vy) || 1;
  e.x = px + vx / d * lim; e.y = py + vy / d * lim;
}
function castVision(x, y, R) {
  if (CAVE.out && caveClr(x, y) > R * 1.4) { markCircle(vis, x, y, R, explored); return; }
  const N = Math.ceil(R / 1.5);
  for (let i = 0; i < N; i++) {
    const a = i / N * TAU, dx = Math.cos(a), dy = Math.sin(a);
    for (let d = 0; d <= R; d += 6) {
      const cx = Math.floor((x + dx * d) / FOG_C), cy = Math.floor((y + dy * d) / FOG_C);
      if (cx < 0 || cy < 0 || cx >= FW || cy >= FH) break;
      const k = cy * FW + cx; vis[k] = 1; explored[k] = 1;
      if (CAVE.clr[k] < 0) break;
    }
  }
}
function caveRayT(x, y, dx, dy, maxT) { for (let t = 4; t <= maxT; t += 5) if (caveClr(x + dx * t, y + dy * t) < 0) return t; return Infinity; }
function caveClampTarget(sx, sy, tx, ty) {
  const d = hyp(tx - sx, ty - sy), n = Math.max(1, Math.ceil(d / 6)); let lx = sx, ly = sy;
  for (let k = 1; k <= n; k++) { const x = sx + (tx - sx) * k / n, y = sy + (ty - sy) * k / n; if (caveClr(x, y) < 2) break; lx = x; ly = y; }
  return { x: lx, y: ly };
}
function routePoint(e, tx, ty) {
  if (CAVE) return navPoint(e, tx, ty);
  if (G.rings.length) { const r = ringRoute(e, tx, ty); return r && !r.wall ? r : null; }
  return null;
}
function renderCave() {
  const c = document.createElement('canvas'); c.width = MAP_W; c.height = MAP_H;
  const g = c.getContext('2d'), rnd = mulberry32(SPEC.seed + 11), cv = SPEC.cave, area = MAP_W * MAP_H / 2.8e6;
  g.fillStyle = '#100e0b'; g.fillRect(0, 0, MAP_W, MAP_H);
  for (let i = 0; i < 2600 * area; i++) { g.globalAlpha = 0.35 + rnd() * 0.45; g.fillStyle = ['#1c1913', '#14110d', '#231f18', '#0b0907'][i % 4]; const x = rnd() * MAP_W, y = rnd() * MAP_H, r = 4 + rnd() * 30; g.beginPath(); g.ellipse(x, y, r, r * (0.5 + rnd() * 0.5), rnd() * 3, 0, TAU); g.fill(); }
  g.globalAlpha = 1; g.lineCap = 'round'; g.lineJoin = 'round';
  const carve = (pad, col) => { g.strokeStyle = col; g.fillStyle = col; for (const t of cv.tubes) { g.lineWidth = Math.max(2, t[4] + pad); g.beginPath(); g.moveTo(t[0], t[1]); g.lineTo(t[2], t[3]); g.stroke(); } for (const r of cv.rooms) { g.beginPath(); g.arc(r[0], r[1], Math.max(2, r[2] + pad / 2), 0, TAU); g.fill(); } };
  carve(16, '#29241c'); carve(2, "#383126"); carve(-14, '#433a2d');
  for (let i = 0; i < 12000 * area; i++) { const x = rnd() * MAP_W, y = rnd() * MAP_H, v = caveClr(x, y); if (v < 1) continue; g.fillStyle = v < 9 ? (rnd() < 0.6 ? 'rgba(24,20,15,.7)' : 'rgba(96,84,64,.5)') : (rnd() < 0.5 ? 'rgba(92,80,60,.42)' : 'rgba(22,18,13,.4)'); const s = v < 9 ? 2 + rnd() * 4 : 1.2 + rnd() * 2; g.fillRect(x, y, s, s); }
  for (const t of cv.tubes) {
    const [ax, ay, bx, by, w, fl] = t, L = hyp(bx - ax, by - ay), a = Math.atan2(by - ay, bx - ax);
    g.save(); g.translate(ax, ay); g.rotate(a);
    if (fl === 'rail') {
      g.fillStyle = '#2a2016'; for (let x = 0; x < L; x += 11) g.fillRect(x, -13, 3.5, 26);
      g.strokeStyle = '#6d6a62'; g.lineWidth = 2; for (const y of [-8, 8]) { g.beginPath(); g.moveTo(0, y); g.lineTo(L, y); g.stroke(); }
    }
    const step = w >= 60 ? 64 : 80, off = w / 2 - 4;
    for (let x = 24; x < L - 10; x += step) {
      g.fillStyle = '#4a3a26'; g.fillRect(x - 3.5, -off - 3.5, 7, 7); g.fillRect(x - 3.5, off - 3.5, 7, 7);
      g.strokeStyle = 'rgba(74,58,38,.35)'; g.lineWidth = 4; g.beginPath(); g.moveTo(x, -off); g.lineTo(x, off); g.stroke();
    }
    g.restore();
  }
  for (const [x, y] of cv.lamps || []) { const gr = g.createRadialGradient(x, y, 0, x, y, 70); gr.addColorStop(0, 'rgba(230,190,100,.22)'); gr.addColorStop(1, 'rgba(230,190,100,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, 70, 0, TAU); g.fill(); g.fillStyle = '#e8c870'; g.beginPath(); g.arc(x, y, 2.2, 0, TAU); g.fill(); }
  if (SPEC.paint) SPEC.paint(g, rnd);
  groundCv = c; gctx = g;
}

const inWater = (x, y) => (SPEC.streams || []).some(s => polyDist(x, y, s.pts) < s.w / 2);
const isExplored = (x, y) => { const cx = Math.floor(x / FOG_C), cy = Math.floor(y / FOG_C); return cx >= 0 && cy >= 0 && cx < FW && cy < FH && explored[cy * FW + cx] === 1; };
function keepPoint(rg, t) { const a = Math.atan2(t.y - rg.cy, t.x - rg.cx), R = ringR(rg, a); return { x: rg.cx + Math.cos(a) * (R - 30), y: rg.cy + Math.sin(a) * (R - 30) }; }
