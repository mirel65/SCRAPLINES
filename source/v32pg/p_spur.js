// ---------- the Kessel Spur: a mountain on the south side, a jungle bay under it, caves inside it ----------
// Scrapline Main sits in this bay. The landfall missions are fought here before the base exists.
const SPUR_B = { x: 1000, y: 1120 };
// V22: past the old map corners (|d| > 1000) the cliff no longer climbs: it tops out as a shoulder about 220 px
// further out and falls back south, so the bigger base map has jungle down the west and east sides too
function spurCliff(x) { const d = x - 1000, e = Math.abs(d) - 1000; return (e <= 0 ? 1120 - 0.00042 * d * d : 700 - 0.84 * e + 0.0019 * e * e) + 12 * Math.sin(x * 0.013) + 6 * Math.sin(x * 0.041 + 1); }
// in world coordinates: the live map's own cliff (the base map is shifted, see p_basemap.js)
const inMountain = (x, y) => y > (SPEC && SPEC.cave && SPEC.cave.cliff ? SPEC.cave.cliff(x) : spurCliff(x)) + 2;
// set while a shifted map paints in base coordinates, so the rock reaches the new west and east edges
let SPUR_PAINT_OFF = null;
// tubes [ax, ay, bx, by, width], rooms [x, y, r], rects [x, y, half width, half height, corner r] (V25: dug-out square caves)
const SPUR_CAVES = {
  entrance: { tubes: [[1000, 1086, 1000, 1205, 124]], rooms: [] },
  hall:     { tubes: [[890, 1285, 1110, 1285, 190]], rooms: [] },
  hangar:   { tubes: [[1175, 1295, 1255, 1305, 104]], rooms: [[1345, 1305, 112]] },
  barracks: { tubes: [[815, 1290, 728, 1298, 40]], rooms: [[655, 1300, 86]] },
  cmd:      { tubes: [[1000, 1360, 1000, 1415, 62]], rooms: [[1000, 1468, 66]] },
  shop:     { tubes: [[1400, 1385, 1460, 1420, 58]], rooms: [[1490, 1440, 58]] },
  dorm:     { tubes: [[630, 1375, 610, 1410, 44]], rooms: [[600, 1455, 56]] },
  mine:     { tubes: [[338, 872, 198, 1120, 56], [148, 1240, 112, 1286, 40]], rooms: [[172, 1168, 92], [98, 1318, 50]] },   // Kythite 1: its own adit in the west face
  deepX:    { tubes: [[1000, 1468, 840, 1580, 42], [1000, 1468, 1160, 1585, 42]], rooms: [[822, 1595, 34], [1178, 1600, 34]] },
  westG:    { tubes: [[655, 1300, 560, 1395, 40]], rooms: [[548, 1408, 44]] },
  mouth:    { tubes: [[1000, 1086, 1000, 1150, 110]], rooms: [] },
  // later digs: the armory west of the barracks with the gunsmith's workshop below it (V26: it was a firing tunnel), the
  // power plant east of the hangar with a geothermal shaft
  armory:   { tubes: [[592, 1270, 466, 1224, 48]], rooms: [[400, 1215, 72]] },
  range:    { tubes: [[386, 1272, 352, 1436, 34]], rooms: [], rects: [[340, 1478, 62, 52, 12]] },
  power:    { tubes: [[1452, 1285, 1566, 1232, 56]], rooms: [[1640, 1210, 80]] },   // V25: from the middle of the square hangar's east wall, between its two bays
  // V25: the base's Mech hangar, dug out square from the old east cave (the landfall map keeps the natural cave), with a
  // blast door onto the motor pool, and the machine shop moved off its south-east corner
  hangarSq: { tubes: [[1180, 1285, 1250, 1285, 110]], rooms: [], rects: [[1355, 1285, 115, 115, 14]] },
  shopSq:   { tubes: [[1445, 1388, 1505, 1452, 58]], rooms: [[1532, 1478, 58]] },
  vent:     { tubes: [[1664, 1282, 1702, 1402, 40]], rooms: [[1712, 1446, 54]] },
};
const SPUR_EDGES = [[260, -60], [620, -60], [1000, -60], [1380, -60], [1740, -60], [-60, 230], [-60, 520], [2060, 230], [2060, 520]];
function spurEdgeAt(d) {
  if (d === 'W') return { x: -24, y: rr(170, 520), h: false };
  if (d === 'E') return { x: MAP_W + 24, y: rr(170, 520), h: false };
  return { x: rr(380, 1620), y: -24, h: true };
}
function spurNodes(c, o) {
  const out = [], B = SPUR_B, R = o.ringR || 0, solid = o.solid || [];
  const push = (x, y) => { if (shapeClr(c, x, y) < 14) return; if (solid.some(([sx, sy, sr]) => hyp(x - sx, y - sy) < sr + 18)) return; if (out.some(([ax, ay]) => hyp(ax - x, ay - y) < 26)) return; out.push([x, y]); };
  for (const r of c.rooms) push(r[0], r[1]);
  for (const q of c.rects || []) { push(q[0], q[1]); for (const sx of [-1, 0, 1]) for (const sy of [-1, 0, 1]) if (sx || sy) push(q[0] + sx * (q[2] - 42), q[1] + sy * (q[3] - 42)); }
  for (const t of c.tubes) {
    push(t[2], t[3]);
    if (t[1] < spurCliff(t[0]) + 12) { push(t[0], t[1]); const a = Math.atan2(t[3] - t[1], t[2] - t[0]); push(t[0] - Math.cos(a) * 60, t[1] - Math.sin(a) * 60); }
    else push(t[0], t[1]);
    const L = hyp(t[2] - t[0], t[3] - t[1]); if (L > 150) push((t[0] + t[2]) / 2, (t[1] + t[3]) / 2);
  }
  for (const s of o.wallSegs || []) { const L = hyp(s.bx - s.ax, s.by - s.ay) || 1; let nx = -(s.by - s.ay) / L, ny = (s.bx - s.ax) / L; if (hyp(s.x + nx * 10 - B.x, s.y + ny * 10 - (B.y - 200)) > hyp(s.x - B.x, s.y - (B.y - 200))) { nx = -nx; ny = -ny; } for (const k of [56, -60]) { const x = s.x + nx * k, y = s.y + ny * k; if (y < spurCliff(x) - 26) push(x, y); } }
  if (R) {
    const n = Math.max(10, Math.round(TAU * R / 125)), g0 = -Math.PI / 2, a0 = g0 - Math.PI / n;
    for (let i = 0; i < n; i++) { const am = a0 + (i + 0.5) / n * TAU; for (const rr0 of [R - 55, R + 58]) { const x = B.x + Math.cos(am) * rr0, y = B.y + Math.sin(am) * rr0; if (y < spurCliff(x) - 26) push(x, y); } }
  }
  for (let row = 0, y = 70; y < 1220; y += 128, row++) for (let x = 70 + (row % 2) * 64; x < 1960; x += 128) {
    if (y > spurCliff(x) - 34) continue;
    if (R && Math.abs(hyp(x - B.x, y - B.y) - R) < 52) continue;
    if ((o.wallSegs || []).some(s => segDist(x, y, s.ax, s.ay, s.bx, s.by) < 50)) continue;
    push(x, y);
  }
  return out;
}
function spurSpec(o) {
  const tubes = [], rooms = [], rects = [];
  for (const p of o.parts) { tubes.push(...SPUR_CAVES[p].tubes); rooms.push(...SPUR_CAVES[p].rooms); rects.push(...(SPUR_CAVES[p].rects || [])); }
  const cave = { out: true, cliff: spurCliff, tubes, rooms, rects, exits: o.exits || SPUR_EDGES.map(([x, y]) => [x, y, 'edge']), lamps: o.lamps || [], links: 'auto', linkR: 290, dev: !!o.dev };
  cave.nodes = spurNodes(cave, o);
  return { w: 2000, h: 1640, seed: o.seed, treeN: o.treeN ?? 300, brushN: o.brushN ?? 60,
    clear: o.clear || [], roads: o.roads || [], trails: o.trails || [], streams: o.streams || [], brushF: o.brushF || [],
    obst: o.obst || [], block: o.block || [], covers: o.covers || [], cave,
    noTree: (x, y, r) => y + r * 0.5 > spurCliff(x) - 14 || !!(o.noTree && o.noTree(x, y, r)),
    paint(g, rnd) { if (o.under) o.under(g, rnd); paintSpurRock(g, cave, o); if (o.paint) o.paint(g, rnd); } };
}
const spurMouth = t => { for (let k = 0; k <= 40; k++) { const x = t[0] + (t[2] - t[0]) * k / 40, y = t[1] + (t[3] - t[1]) * k / 40; if (y > spurCliff(x)) return { x, y, a: Math.atan2(t[3] - t[1], t[2] - t[0]) }; } return null; };
function paintSpurRock(g, c, o) {
  const OX = SPUR_PAINT_OFF ? SPUR_PAINT_OFF.x : 0, XA = -10 - OX, XB = MAP_W - OX + 12, W = XB - XA, H = MAP_H, cl = c.cliff, rnd = mulberry32((o.seed || 1) + 77), dev = !!o.dev;
  const rx = () => XA + rnd() * W;
  const rockPath = () => { g.beginPath(); g.moveTo(XA, cl(XA)); for (let x = XA + 10; x <= XB; x += 12) g.lineTo(x, cl(x)); g.lineTo(XB + 10, H + 10); g.lineTo(XA, H + 10); g.closePath(); };
  const edgeLine = off => { g.beginPath(); for (let x = XA; x <= XB; x += 12) x > XA ? g.lineTo(x, cl(x) + off) : g.moveTo(x, cl(x) + off); };
  // trampled dark ground at the foot of the cliff
  g.save(); g.strokeStyle = 'rgba(10,12,9,.32)'; g.lineWidth = 46; edgeLine(-12); g.stroke(); g.restore();
  rockPath(); g.fillStyle = '#2a2620'; g.fill();
  g.save(); rockPath(); g.clip();
  for (let i = 0; i < 80 * W / 2022; i++) { const x = rx(), y = cl(x) + 40 + rnd() * (H - cl(x)), r = 60 + rnd() * 170, lt = rnd() < 0.5; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, lt ? 'rgba(78,71,58,.3)' : 'rgba(10,9,7,.34)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
  for (let i = 0; i < 3000 * W / 2022; i++) { const x = rx(), y0 = cl(x), y = y0 + rnd() * (H - y0); g.globalAlpha = 0.45 + rnd() * 0.45; g.fillStyle = ['#353027', '#201d18', '#3c362d', '#29251f'][i % 4]; g.beginPath(); g.ellipse(x, y, 3 + rnd() * 18, 2 + rnd() * 9, rnd() * 3, 0, TAU); g.fill(); }
  g.globalAlpha = 1; g.lineWidth = 1.4;
  for (let k = 1; k < 16; k++) {
    const off = k * 34 + rnd() * 12; g.strokeStyle = k % 3 ? 'rgba(12,11,9,.36)' : 'rgba(96,88,72,.16)'; g.beginPath(); let on = false;
    for (let x = XA; x <= XB; x += 14) { const y = cl(x) + off + Math.sin(x * 0.006 + k * 1.7) * 14; if (rnd() < 0.06) { on = false; continue; } if (on) g.lineTo(x, y); else { g.moveTo(x, y); on = true; } }
    g.stroke();
  }
  for (let i = 0; i < 340 * W / 2022; i++) { const x = rx(), y = cl(x) + 16 + rnd() * rnd() * 220; g.fillStyle = rnd() < 0.5 ? 'rgba(24,34,23,.78)' : 'rgba(32,42,29,.62)'; g.beginPath(); g.arc(x, y, 2.5 + rnd() * 7, 0, TAU); g.fill(); }
  for (let i = 0; i < 26 * W / 2022; i++) { const x = rx(), y = cl(x) + 60 + rnd() * (H - cl(x) - 60); drawBoulder(g, x, y, 8 + rnd() * 12, (x * 3 + y) | 0); }
  g.strokeStyle = 'rgba(102,94,77,.55)'; g.lineWidth = 10; edgeLine(5); g.stroke();
  g.strokeStyle = 'rgba(156,146,122,.34)'; g.lineWidth = 2; edgeLine(1); g.stroke();
  // carve the caverns: dark lip, floor, lighter middle
  g.lineCap = 'round'; g.lineJoin = 'round';
  const carve = (pad, col) => { g.strokeStyle = col; g.fillStyle = col; for (const t of c.tubes) { g.lineWidth = Math.max(2, t[4] + pad); g.beginPath(); g.moveTo(t[0], t[1]); g.lineTo(t[2], t[3]); g.stroke(); } for (const r of c.rooms) { g.beginPath(); g.arc(r[0], r[1], Math.max(2, r[2] + pad / 2), 0, TAU); g.fill(); } for (const q of c.rects || []) { g.beginPath(); rrect(g, q[0] - q[2] - pad / 2, q[1] - q[3] - pad / 2, 2 * q[2] + pad, 2 * q[3] + pad, Math.max(2, q[4] + pad / 2)); g.fill(); } };
  carve(18, '#12100c'); carve(4, dev ? '#2f2a22' : '#2b261f'); carve(-14, dev ? '#3a352c' : '#342e25');
  const inner = Object.assign({}, c, { out: false });
  for (let i = 0; i < 5200; i++) { const x = rnd() * 2000, y = cl(x) + rnd() * (H - cl(x)); const v = shapeClr(inner, x, y); if (v < 1) continue; g.fillStyle = v < 10 ? (rnd() < 0.6 ? 'rgba(20,17,13,.7)' : 'rgba(96,84,64,.45)') : (rnd() < 0.5 ? 'rgba(92,80,60,.36)' : 'rgba(20,17,12,.38)'); const s = v < 10 ? 2 + rnd() * 4 : 1.2 + rnd() * 2; g.fillRect(x, y, s, s); }
  for (const t of c.tubes) {
    const [ax, ay, bx, by, w] = t, L = hyp(bx - ax, by - ay), a = Math.atan2(by - ay, bx - ax);
    g.save(); g.translate(ax, ay); g.rotate(a);
    const step = w >= 70 ? 60 : 78, off = w / 2 - 4;
    for (let x = 28; x < L - 12; x += step) {
      if (w > 150 || !(ay + Math.sin(a) * x > cl(ax + Math.cos(a) * x) + 2)) continue;
      if (dev) { g.strokeStyle = 'rgba(110,112,104,.42)'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, -off); g.lineTo(x, off); g.stroke(); g.fillStyle = '#5a5c55'; g.fillRect(x - 3, -off - 3, 6, 6); g.fillRect(x - 3, off - 3, 6, 6); }
      else { g.fillStyle = '#4a3a26'; g.fillRect(x - 3.5, -off - 3.5, 7, 7); g.fillRect(x - 3.5, off - 3.5, 7, 7); g.strokeStyle = 'rgba(74,58,38,.32)'; g.lineWidth = 4; g.beginPath(); g.moveTo(x, -off); g.lineTo(x, off); g.stroke(); }
    }
    g.restore();
  }
  g.restore();
  // portal mouths
  for (const t of c.tubes) {
    if (t[1] > cl(t[0]) + 12) continue;
    const m = spurMouth(t); if (!m) continue;
    const hw = t[4] / 2;
    g.save(); g.translate(m.x, m.y); g.rotate(m.a - Math.PI / 2);
    if (dev) {
      g.fillStyle = '#4c4e47'; g.fillRect(-hw - 10, -6, 12, 18); g.fillRect(hw - 2, -6, 12, 18);
      g.fillStyle = '#5d5f57'; g.fillRect(-hw - 12, -8, t[4] + 24, 7); hazard(g, -hw, 2, t[4], 4);
    } else for (const s of [-1, 1]) drawBoulder(g, s * (hw + 8), -2, 9 + rnd() * 5, (m.x * 7 + s * 13) | 0);
    g.restore();
  }
  for (const [x, y, r] of c.lamps || []) { const R = r || 70, gr = g.createRadialGradient(x, y, 0, x, y, R); gr.addColorStop(0, 'rgba(230,190,100,.22)'); gr.addColorStop(1, 'rgba(230,190,100,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, R, 0, TAU); g.fill(); g.fillStyle = '#e8c870'; g.beginPath(); g.arc(x, y, 2.2, 0, TAU); g.fill(); }
}
// V25: clearance inside a rounded rectangle [x, y, half w, half h, corner r]: distance to its edge, negative outside
function rectClr(q, x, y) { const [cx, cy, hw, hh, rc] = q, qx = Math.abs(x - cx) - (hw - rc), qy = Math.abs(y - cy) - (hh - rc); return rc - (hyp(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0)); }
function paintRubble(g, x, y, w, seed) {
  const rnd = mulberry32(seed || 9);
  for (let i = 0; i < 16; i++) { const a = rnd() * TAU, d = rnd() * w * 0.45; drawBoulder(g, x + Math.cos(a) * d, y + Math.sin(a) * d * 0.6, 5 + rnd() * 9, (seed || 9) + i * 17); }
}
