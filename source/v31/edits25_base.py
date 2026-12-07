# V25 base fork: side gates in the main base wall, a square mech hangar in the east cave, trucks that drive smooth
# arcs and back into the motor pool. Part files: p_base.js, p_basemap.js, p_spur.js, p_yard.js. This file only holds
# the edits to other part files (p_world.js, p_missions.js).

# ---- p_world.js: a wall run can carry any number of gates (an object or an array), on runs of any direction ----
E('''    let cuts = [0, 1];
    if (gate && Math.abs(ay - by) < 1 && Math.abs(ay - gate.y) < 1 && gate.x > Math.min(ax, bx) && gate.x < Math.max(ax, bx)) { const t0 = (gate.x - gate.w / 2 - ax) / (bx - ax), t1 = (gate.x + gate.w / 2 - ax) / (bx - ax); cuts = [0, Math.min(t0, t1), Math.max(t0, t1), 1]; }
    for (let c = 0; c < cuts.length - 1; c++) {
      const g = cuts.length === 4 && c === 1, n = g ? 1 : Math.max(1, Math.round((cuts[c + 1] - cuts[c]) * L / 105));''', '''    // V25: gates may sit on any run (the base has one in the north wall and one in each side wall)
    const cuts = [0], gt = [];
    for (const q of (Array.isArray(gate) ? gate : gate ? [gate] : []).map(q => { const t = ((q.x - ax) * (bx - ax) + (q.y - ay) * (by - ay)) / (L * L), off = segDist(q.x, q.y, ax, ay, bx, by); return { t, h: q.w / 2 / L, off }; }).filter(q => q.off < 1 && q.t > q.h && q.t < 1 - q.h).sort((p, q) => p.t - q.t)) { cuts.push(q.t - q.h, q.t + q.h); gt[cuts.length - 2] = true; }
    cuts.push(1);
    for (let c = 0; c < cuts.length - 1; c++) {
      const g = !!gt[c], n = g ? 1 : Math.max(1, Math.round((cuts[c + 1] - cuts[c]) * L / 105));''')

# ---- p_world.js: rectangular cave rooms (the square Mech hangar): clearance and keeping units inside ----
E('''  for (const r of c.rooms) { const v = r[2] - hyp(x - r[0], y - r[1]); if (v > best) best = v; }
  return best;''', '''  for (const r of c.rooms) { const v = r[2] - hyp(x - r[0], y - r[1]); if (v > best) best = v; }
  for (const q of c.rects || []) { const v = rectClr(q, x, y); if (v > best) best = v; }
  return best;''')
E('''  for (const r of c.rooms) { if (r[2] < e.r + 2) continue; const v = r[2] - e.r - hyp(e.x - r[0], e.y - r[1]); if (v > bv) { bv = v; best = r; } }
  if (!best || bv >= 0) return;
  if (best === 'out') { e.y = c.cliff(e.x) - e.r; return; }''', '''  for (const r of c.rooms) { if (r[2] < e.r + 2) continue; const v = r[2] - e.r - hyp(e.x - r[0], e.y - r[1]); if (v > bv) { bv = v; best = r; } }
  for (const q of c.rects || []) { if (Math.min(q[2], q[3]) < e.r + 2) continue; const v = rectClr(q, e.x, e.y) - e.r; if (v > bv) { bv = v; best = { rect: q }; } }
  if (!best || bv >= 0) return;
  if (best === 'out') { e.y = c.cliff(e.x) - e.r; return; }
  if (best.rect) { const [cx, cy, hw, hh, rc] = best.rect, ir = Math.max(0, rc - e.r), ax = hw - e.r - ir, ay = hh - e.r - ir, px = cx + clamp(e.x - cx, -ax, ax), py = cy + clamp(e.y - cy, -ay, ay), vx = e.x - px, vy = e.y - py, d = hyp(vx, vy); if (d > ir) { e.x = px + (d ? vx / d * ir : 0); e.y = py + (d ? vy / d * ir : 0); } return; }''')

# ---- p_missions.js: the motor pool trucks (walk mode at the base) ----
E('''// trucks that drive in through the gate, round the motor pool and back out (walk mode only)
// in base coordinates; they start and end off the top of the live map, however far the base has been shifted
function truckRoute() { const top = -60 - BOFF.y; return [[986, top], [986, 1150], [994, 1215], [938, 1262], [952, 1318], [1000, 1336], [1048, 1318], [1062, 1262], [1006, 1215], [1014, 1150], [1014, top]]; }
function truckPos(tr) {
  const P = tr.path; let d = tr.d;
  for (let i = 0; i < P.length - 1; i++) { const [ax, ay] = P[i], [bx, by] = P[i + 1], L = hyp(bx - ax, by - ay); if (d <= L) return { x: ax + (bx - ax) * d / L, y: ay + (by - ay) * d / L, a: Math.atan2(by - ay, bx - ax) }; d -= L; }
  const [ex, ey] = P[P.length - 1]; return { x: ex, y: ey, a: -Math.PI / 2 };
}''', '''// trucks that drive in through the gate, unload in the motor pool and drive back out (walk mode only).
// V25: the path is built from straights, arcs and a curve and sampled every few px, so a truck turns along it instead
// of snapping round at corners: in down the main road, swing west across the hall, stop, reverse in an arc into the
// free bay (B3) with the nose out, unload, pull out and go up the out lane. One truck in the hall at a time; the next
// waits in the entrance. In base coordinates; it starts and ends off the top of the live map, however far the base has
// been shifted. Points are [x, y, reversing, speed, wait, distance, heading]; a joint keeps the way it was reached.
function truckRoute() {
  const top = -60 - BOFF.y, P = [];
  const put = (x, y, rev, v) => { const q = P[P.length - 1]; if (q && hyp(q[0] - x, q[1] - y) < 0.5) { q[3] = v; return; } P.push([x, y, rev, v, 0]); };
  const line = (ax, ay, bx, by, rev, v) => { const n = Math.max(1, Math.ceil(hyp(bx - ax, by - ay) / 5)); for (let i = 0; i <= n; i++) put(ax + (bx - ax) * i / n, ay + (by - ay) * i / n, rev, v); };
  const arc = (cx, cy, r, a0, a1, rev, v) => { const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * r / 5)); for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; put(cx + Math.cos(a) * r, cy + Math.sin(a) * r, rev, v); } };
  const bez = (p0, p1, p2, p3, rev, v) => { for (let i = 0; i <= 24; i++) { const t = i / 24, u = 1 - t, k = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t]; put(k[0] * p0[0] + k[1] * p1[0] + k[2] * p2[0] + k[3] * p3[0], k[0] * p0[1] + k[1] * p1[1] + k[2] * p2[1] + k[3] * p3[1], rev, v); } };
  const stop = s => { P[P.length - 1][4] = s; };
  line(986, top, 986, 1080, 0, 46); line(986, 1080, 986, 1196, 0, 26);
  arc(920, 1196, 66, 0, Math.PI / 2, 0, 18);                    // heading south, turning west across the hall
  line(920, 1262, 912, 1262, 0, 10); stop(1.2);                  // stop, into reverse
  line(912, 1262, 1018, 1262, 1, 16);
  arc(1018, 1332, 70, -Math.PI / 2, 0, 1, 12);                  // backing east, the tail swinging south into B3
  line(1088, 1332, 1088, 1346, 1, 6); stop(6);                  // unloading, nose out
  line(1088, 1346, 1088, 1300, 0, 14);
  bez([1088, 1300], [1088, 1248], [1014, 1250], [1014, 1196], 0, 18);
  line(1014, 1196, 1014, 1080, 0, 26); line(1014, 1080, 1014, top, 0, 46);
  let d = 0; P.forEach((q, i) => { if (i) d += hyp(q[0] - P[i - 1][0], q[1] - P[i - 1][1]); q[5] = d; });
  // the heading at each point: the mean of the two segments it joins, turned round where the truck is reversing
  const seg = i => { const a = P[i], b = P[i + 1]; return Math.atan2(b[1] - a[1], b[0] - a[0]) + (b[2] ? Math.PI : 0); };
  P.forEach((q, i) => { const h0 = seg(Math.max(0, i - 1)), h1 = seg(Math.min(P.length - 2, i)); q[6] = h0 + angDiff(h0, h1) / 2; });
  P.stops = P.filter(q => q[4] > 0).map(q => ({ d: q[5], s: q[4] }));
  P.hall = [P.find(q => q[1] >= 1120)[5], P.filter(q => q[1] >= 1120).pop()[5]];
  return P;
}
function truckIdx(P, d) { let lo = 0, hi = P.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (P[m][5] <= d) lo = m; else hi = m; } return lo; }
function truckPos(tr) {
  const P = tr.path, i = truckIdx(P, tr.d), a = P[i], b = P[Math.min(P.length - 1, i + 1)], t = b[5] > a[5] ? clamp((tr.d - a[5]) / (b[5] - a[5]), 0, 1) : 0;
  return { x: a[0] + (b[0] - a[0]) * t, y: a[1] + (b[1] - a[1]) * t, a: a[6] + angDiff(a[6], b[6]) * t };
}
function truckFleet() {
  const P = truckRoute(), at = d => ({ path: P, d, wait: 0, v: 0, si: P.stops.filter(s => s.d <= d).length });
  return [Object.assign(at(300 + BOFF.y), { kind: 'box' }), Object.assign(at(P.hall[1] + 40), { kind: 'ore' })];
}
// speed eases toward the path's speed; it slows for the next stop, for the truck ahead, and at the top of the
// entrance while the other truck is still in the hall
function truckTick(trs, dt) {
  for (const tr of trs) {
    const P = tr.path, L = P[P.length - 1][5];
    if (tr.wait > 0) { tr.wait -= dt; tr.v = 0; continue; }
    let lim = tr.si < P.stops.length ? P.stops[tr.si].d : Infinity;
    for (const o of trs) { if (o === tr) continue; if (o.d > tr.d) lim = Math.min(lim, o.d - 90); if (tr.d <= P.hall[0] && o.d > P.hall[0] && o.d < P.hall[1]) lim = Math.min(lim, P.hall[0]); }
    const q = P[truckIdx(P, tr.d)], tgt = Math.max(0, Math.min(q[3], lim < Infinity ? 2 + (lim - tr.d) * 0.7 : 99));
    tr.v += (tgt - tr.v) * Math.min(1, dt * 1.8);
    tr.d = Math.min(tr.d + Math.max(0, tr.v) * dt, Math.max(tr.d, lim));
    if (tr.si < P.stops.length && tr.d >= P.stops[tr.si].d - 0.05) { tr.d = P.stops[tr.si].d; tr.wait = P.stops[tr.si].s; tr.si++; tr.v = 0; }
    if (tr.d >= L) { tr.d = 0; tr.si = 0; tr.v = 0; tr.wait = rr(3, 8); tr.kind = pick(['box', 'ore', 'tank', 'flat']); }
  }
}''')
E('''      const L = 2950 + 2 * BOFF.y; ms.trucks = [{ path: truckRoute(), d: 300 + BOFF.y, kind: 'box', wait: 0 }, { path: truckRoute(), d: 300 + BOFF.y + L / 2, kind: 'ore', wait: 0 }];''',
  '''      ms.trucks = truckFleet();''')
E('''    for (const tr of ms.trucks || []) { const L = tr.path.reduce((a, p, i, P) => a + (i ? hyp(p[0] - P[i - 1][0], p[1] - P[i - 1][1]) : 0), 0); const p = truckPos(tr); if (tr.wait > 0) { tr.wait -= dt; continue; } tr.d += dt * (p.y > 1180 ? 26 : 46); if (Math.abs(p.y - 1336) < 3 && !tr.parked) { tr.parked = true; tr.wait = 6; } if (p.y < 1200) tr.parked = false; if (tr.d >= L) { tr.d = 0; tr.wait = rr(3, 8); tr.kind = pick(['box', 'ore', 'tank', 'flat']); } }''',
  '''    truckTick(ms.trucks || [], dt);''')
