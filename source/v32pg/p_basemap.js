// ================= V22: the base map grows with the walls =================
// Scrapline Main is laid out in the Kessel Spur's own 2000 x 1640 coordinates ("base coordinates"). Once the command
// post pushed the wall out to the map edges there was no jungle left beyond it, so attackers appeared at the wall.
// In the two missions fought at the base (Hold Scrapline Main and walking the base) the whole layout is now shifted
// into a bigger world with a belt of jungle at least BASE_MARGIN wide beyond the perimeter on the north, west and
// east. The base code keeps working in base coordinates; BOFF is where base (0, 0) sits in the world, and only the
// boundary converts: the map spec (baseWorldSpec), the structures (buildBase(BOFF)) and the missions' own points.
// The base tab's picture draws baseSpec() directly and never shifts. Beyond the wall a cleared strip (the kill zone)
// keeps a field of fire open, and the wall towers see across it.
let BOFF = { x: 0, y: 0 };
const BASE_MARGIN = 650, KILL_ZONE = 230;
const bw = (x, y) => ({ x: x + BOFF.x, y: y + BOFF.y });
function baseOffFor() { const b = perimBox(); return { x: Math.max(0, Math.round(BASE_MARGIN - b.x0)), y: Math.max(0, Math.round(BASE_MARGIN - b.y0)) }; }
// the cleared strip outside the perimeter (base coordinates): only once there is a real wall
function inKillZone(x, y, r) {
  const b = wallBox(); if (!b || !B_('walls')) return false;
  const dx = Math.max(b.x0 - x, 0, x - b.x1), dy = Math.max(b.y0 - y, 0);
  if (!dx && !dy) return false;
  return hyp(dx, dy) < KILL_ZONE + r * 0.5;
}
function baseWorldSpec() {
  const o = BOFF = baseOffFor(), X = o.x, Y = o.y, s = baseSpec(), c = s.cave, cl = c.cliff, cb = clearBox(), pb = perimBox();
  const P = ([x, y, ...r]) => [x + X, y + Y, ...r];
  const W = s.w + 2 * X, H = s.h + Y, cliffW = x => cl(x - X) + Y, area = (W * H) / (s.w * s.h);
  // path points: the base map's grid stops at its old edges, so the jungle belt gets its own, a little coarser
  const nodes = c.nodes.map(P);
  for (let row = 0, y = 70; y < H - 60; y += 140, row++) for (let x = 70 + (row % 2) * 70; x < W - 60; x += 140) {
    const bx = x - X, by = y - Y;
    if (bx > 30 && bx < 1970 && by > 30) continue;
    if (y > cliffW(x) - 34) continue;
    if (nodes.some(([ax, ay]) => hyp(ax - x, ay - y) < 50)) continue;
    nodes.push([x, y]);
  }
  // where beaten war bands run to: the new map edges, not the old ones
  const exits = [];
  for (let x = 160; x < W - 100; x += 300) exits.push([x, -60, 'edge']);
  for (const y of [Y + 160, Y + 420]) { exits.push([-60, y, 'edge']); exits.push([W + 60, y, 'edge']); }
  const cave = Object.assign({}, c, { cliff: cliffW, tubes: c.tubes.map(([ax, ay, bx, by, w]) => [ax + X, ay + Y, bx + X, by + Y, w]), rooms: c.rooms.map(P), rects: (c.rects || []).map(P), lamps: (c.lamps || []).map(P), nodes, exits });
  // trails from the gate and the two side yards out to the new edges
  const midY = (pb.y0 + 820) / 2 + Y;
  const trails = [[[1000 + X, pb.y0 + Y - 10], [992 + X, pb.y0 + Y - 260], [1004 + X, (pb.y0 + Y) * 0.4], [1000 + X, -20]],
    [[pb.x0 + X - 10, midY], [pb.x0 + X - 280, midY - 50], [(pb.x0 + X) * 0.35, midY - 140], [-20, midY - 170]],
    [[pb.x1 + X + 10, midY], [pb.x1 + X + 280, midY - 40], [W - (W - pb.x1 - X) * 0.35, midY - 120], [W + 20, midY - 160]]];
  return Object.assign({}, s, {
    w: W, h: H, treeN: Math.round((s.treeN || 300) * area * 1.05), brushN: Math.round((s.brushN || 50) * area),
    clear: (s.clear || []).map(P), roads: (s.roads || []).map(r => ({ ...r, pts: r.pts.map(P) })), trails, streams: (s.streams || []).map(r => ({ ...r, pts: r.pts.map(P) })),
    brushF: [...(s.brushF || []).filter(([x, y]) => !inKillZone(x, y, 0) && !(x > cb.x0 && x < cb.x1 && y > cb.y0)).map(P)],
    obst: (s.obst || []).map(P), block: (s.block || []).map(P), covers: (s.covers || []).map(v => ({ ...v, x: v.x + X, y: v.y + Y })), cave,
    noTree: (x, y, r) => s.noTree(x - X, y - Y, r) || inKillZone(x - X, y - Y, r),
    paint(g, rnd) {
      g.save(); g.translate(X, Y); SPUR_PAINT_OFF = o;
      try { paintKillZone(g); s.paint(g, rnd); } finally { SPUR_PAINT_OFF = null; g.restore(); }
    },
  });
}
// the field of fire outside the wall: trampled grass, stumps, slash piles and a few bits of wire (base coordinates)
function paintKillZone(g) {
  const b = wallBox(); if (!b || !B_('walls')) return;
  const rnd = mulberry32(4411), R = KILL_ZONE;
  // the cleared ground, fading into the treeline
  g.save(); g.beginPath(); g.moveTo(b.x0 - R - 40, spurCliff(b.x0 - R - 40) + 20);
  g.lineTo(b.x0 - R - 40, b.y0 - R - 40); g.lineTo(b.x1 + R + 40, b.y0 - R - 40); g.lineTo(b.x1 + R + 40, spurCliff(b.x1 + R + 40) + 20); g.closePath(); g.clip();
  for (let k = 4; k >= 0; k--) {
    const e = R * (0.55 + k * 0.12);
    g.fillStyle = `rgba(62,64,44,${[0.55, 0.38, 0.24, 0.14, 0.08][k]})`;
    rrect(g, b.x0 - e, b.y0 - e, b.x1 - b.x0 + 2 * e, 1400, e * 0.6); g.fill();
  }
  const outside = (x, y) => (x < b.x0 - 8 || x > b.x1 + 8 || y < b.y0 - 8) && y < spurCliff(x) - 10;
  const pt = () => { for (let i = 0; i < 30; i++) { const side = rnd(); let x, y; if (side < 0.5) { x = b.x0 - R + rnd() * (b.x1 - b.x0 + 2 * R); y = b.y0 - rnd() * R; } else { x = side < 0.75 ? b.x0 - rnd() * R : b.x1 + rnd() * R; y = b.y0 + rnd() * (spurCliff(x) - b.y0); } if (outside(x, y)) return [x, y]; } return null; };
  // flattened grass in streaks, then stumps and slash
  g.strokeStyle = 'rgba(90,96,60,.32)'; g.lineWidth = 1;
  for (let i = 0; i < 900; i++) { const p = pt(); if (!p) continue; const a = rnd() * TAU, l = 3 + rnd() * 6; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l); g.stroke(); }
  for (let i = 0; i < 60; i++) {
    const p = pt(); if (!p) continue; const [x, y] = p, r = 4 + rnd() * 5;
    g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.arc(x + 2, y + 3, r, 0, TAU); g.fill();
    g.fillStyle = '#5a4630'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
    g.strokeStyle = 'rgba(150,120,80,.55)'; g.lineWidth = 0.8; g.beginPath(); g.arc(x, y, r * 0.6, 0, TAU); g.stroke();
  }
  for (let i = 0; i < 16; i++) {
    const p = pt(); if (!p) continue; const [x, y] = p, a = rnd() * TAU;
    for (let k = 0; k < 6; k++) { const aa = a + rnd() - 0.5, l = 14 + rnd() * 16, ox = (rnd() - 0.5) * 12, oy = (rnd() - 0.5) * 12; g.strokeStyle = k % 2 ? '#3f3424' : '#4c3e2a'; g.lineWidth = 2 + rnd() * 2; g.beginPath(); g.moveTo(x + ox, y + oy); g.lineTo(x + ox + Math.cos(aa) * l, y + oy + Math.sin(aa) * l); g.stroke(); }
  }
  // a line of wire stakes 60 px out from the wall, broken where the trails come in
  g.fillStyle = '#2a2219'; g.strokeStyle = 'rgba(160,160,150,.22)'; g.lineWidth = 0.8;
  const stakes = []; for (let x = b.x0 - 60; x <= b.x1 + 60; x += 24) if (Math.abs(x - 1000) > 70) stakes.push([x, b.y0 - 60]);
  for (const x of [b.x0 - 60, b.x1 + 60]) for (let y = b.y0 - 36; y < spurCliff(x) - 30; y += 24) if (Math.abs(y - ((b.y0 + 820) / 2)) > 60) stakes.push([x, y]);
  for (const [x, y] of stakes) { g.beginPath(); g.arc(x, y, 2, 0, TAU); g.fill(); g.beginPath(); g.moveTo(x - 6, y - 5); g.lineTo(x + 6, y + 5); g.moveTo(x + 6, y - 5); g.lineTo(x - 6, y + 5); g.stroke(); }
  g.restore();
}
// where attackers come from: anywhere along the north edge, and down the west and east edges above the cliff
function baseEdgeAt(d) {
  const W = MAP_W, Y = BOFF.y;
  if (d === 'W') return { x: -24, y: rr(Y + 110, Y + 480), h: false };
  if (d === 'E') return { x: W + 24, y: rr(Y + 110, Y + 480), h: false };
  return { x: rr(260, W - 260), y: -24, h: true };
}
// ---------- attacks scale with the base (V22) ----------
// Up to the first wall and two turret levels this plays exactly as V21 (waves x1.35 per wall level, one extra
// Thornback per wall level). Past that, turret levels 3 and 4 and the last command post level make every wave
// bigger, a scrap or fortress wall brings Thornbacks to break it, the waves come from more sides at once, and a
// sixth and seventh wave land late. The cleared strip and the towers' longer sight make a full base very strong,
// so the top end needs this to still be a fight.
const baseHi = () => ({ w: B_('walls'), d: B_('defense'), c5: B_('cmd') >= 5 });
function baseWaveScale() {
  const { w, d, c5 } = baseHi();
  return { mul: 1 + 0.35 * w + 0.16 * Math.max(0, d - 2) + (c5 ? 0.2 : 0), b: w + (w >= 2 && d >= 3 ? 1 : 0) + (w >= 3 && d >= 4 ? 1 : 0) };
}
function baseWaves() {
  const { w, d } = baseHi(), W = BASE_WAVES.map(x => ({ ...x, n: Math.min(3, (x.n || 1) + (w >= 2 ? 1 : 0)) }));
  // the late waves are storms: most of the war band on one wall, with Thornbacks to break it, instead of spread thin
  // (sized so a full base peaks around 250 attackers alive at once: more than that is hard on phones)
  if (w >= 2 && d >= 3) W.push({ at: 232, s: 17, a: 9, b: 4, n: 1 });
  if (w >= 3 && d >= 4) W.push({ at: 262, s: 18, a: 9, b: 5, n: 2 });
  return makeWaves(['N', 'W', 'E'], W);
}
// time to hold: the extra waves need time to land, and the bigger map is a longer walk in
const baseHold = () => 240 + (baseWaves().length - 5) * 30 + (BOFF.x || BOFF.y ? 20 : 0);
