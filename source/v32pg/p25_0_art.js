// ================= V25: site art kit =================
// Painting helpers for the site layouts. They all paint onto the canvas g they are given (the map's ground canvas
// at build time), in that site's map coordinates. `rnd` arguments are mulberry32 streams, so a site paints the same
// every time.
function withCtx(g, fn) { const s0 = ctx; ctx = g; try { fn(); } finally { ctx = s0; } }
const polyPath = (g, pts, close) => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); if (close !== false) g.closePath(); };
// a fence polygon pushed out (or in) by d, with a ragged edge: the cleared ground around a compound
function fenceOutline(F, d, rag, seed) {
  const rnd = mulberry32(seed || 7), out = [];
  for (let i = 0; i < 120; i++) { const a = i / 120 * TAU, r = fenceAt(F, a) + d + (rag ? (rnd() - 0.5) * rag + Math.sin(a * 7 + 1) * rag * 0.3 : 0); out.push([F.cx + Math.cos(a) * r, F.cy + Math.sin(a) * r]); }
  return out;
}
// the ground inside and just outside the fence: trampled earth, fading into the jungle; stumps and slash at the edge
function paintClearing(g, F, o) {
  o = o || {};
  const rnd = mulberry32(o.seed || 31), col = o.col || '58,52,40';
  for (const [d, al, rag] of [[o.out || 90, 0.35, 70], [(o.out || 90) * 0.55, 0.55, 50], [10, 0.9, 26], [-40, 1, 10]]) { g.fillStyle = `rgba(${col},${al})`; polyPath(g, fenceOutline(F, d, rag, (o.seed || 31) + d)); g.fill(); }
  // grit and trampled grass
  for (let i = 0; i < (o.grit ?? 2600); i++) {
    const a = rnd() * TAU, r = Math.sqrt(rnd()) * (fenceAt(F, a) + 60), x = F.cx + Math.cos(a) * r, y = F.cy + Math.sin(a) * r;
    g.fillStyle = rnd() < 0.5 ? 'rgba(100,88,66,.35)' : 'rgba(26,22,17,.35)'; g.fillRect(x, y, 1.5 + rnd() * 1.5, 1.5 + rnd() * 1.5);
  }
  // stumps and slash piles in the ring just outside the wire, where the jungle was pushed back
  for (let i = 0; i < (o.stumps ?? 34); i++) {
    const a = rnd() * TAU, r = fenceAt(F, a) + 20 + rnd() * ((o.out || 90) + 20), x = F.cx + Math.cos(a) * r, y = F.cy + Math.sin(a) * r;
    if (o.skip && o.skip(x, y)) continue;
    if (rnd() < 0.7) paintStump(g, x, y, 3.5 + rnd() * 4.5); else paintSlash(g, x, y, rnd);
  }
}
function paintStump(g, x, y, r) {
  g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.arc(x + 2, y + 3, r, 0, TAU); g.fill();
  g.fillStyle = '#5a4630'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
  g.strokeStyle = 'rgba(150,120,80,.5)'; g.lineWidth = 0.8; g.beginPath(); g.arc(x, y, r * 0.6, 0, TAU); g.stroke();
}
function paintSlash(g, x, y, rnd) {
  const a = rnd() * TAU;
  for (let k = 0; k < 6; k++) { const aa = a + rnd() - 0.5, l = 12 + rnd() * 14, ox = (rnd() - 0.5) * 10, oy = (rnd() - 0.5) * 10; g.strokeStyle = k % 2 ? '#3f3424' : '#4c3e2a'; g.lineWidth = 1.6 + rnd() * 2; g.beginPath(); g.moveTo(x + ox, y + oy); g.lineTo(x + ox + Math.cos(aa) * l, y + oy + Math.sin(aa) * l); g.stroke(); }
}
// trees stay outside the fence, with a ragged gap: use as a layout's noTree
function noTreeFence(F, pad, extra) { return (x, y, r) => { const a = Math.atan2(y - F.cy, x - F.cx); if (hyp(x - F.cx, y - F.cy) < fenceAt(F, a) + pad + r + Math.sin(a * 9 + 2) * 18) return true; return !!(extra && extra(x, y, r)); }; }
// ---------- ground surfaces ----------
// a concrete pad with slab joints, oil stains and a kerb. a: rotation.
function paintPad(g, x, y, w, h, o) {
  o = o || {};
  const rnd = mulberry32(o.seed || ((x * 3 + y) | 0));
  g.save(); g.translate(x, y); if (o.a) g.rotate(o.a);
  g.fillStyle = 'rgba(0,0,0,.35)'; rrect(g, -w / 2 + 4, -h / 2 + 5, w, h, 6); g.fill();
  g.fillStyle = o.ruins ? '#33342f' : (o.col || '#3c3d38'); rrect(g, -w / 2, -h / 2, w, h, 6); g.fill();
  g.strokeStyle = 'rgba(0,0,0,.28)'; g.lineWidth = 1; const sl = o.slab || 40;
  for (let k = -w / 2 + sl; k < w / 2; k += sl) { g.beginPath(); g.moveTo(k, -h / 2); g.lineTo(k, h / 2); g.stroke(); }
  for (let k = -h / 2 + sl; k < h / 2; k += sl) { g.beginPath(); g.moveTo(-w / 2, k); g.lineTo(w / 2, k); g.stroke(); }
  g.fillStyle = 'rgba(255,255,255,.035)'; for (let i = 0; i < w * h / 900; i++) g.fillRect(-w / 2 + rnd() * w, -h / 2 + rnd() * h, 2, 2);
  for (let i = 0; i < (o.stains ?? 10); i++) { g.fillStyle = `rgba(10,9,7,${0.12 + rnd() * 0.22})`; g.beginPath(); g.ellipse(-w / 2 + 10 + rnd() * (w - 20), -h / 2 + 10 + rnd() * (h - 20), 5 + rnd() * 16, 3 + rnd() * 9, rnd() * 3, 0, TAU); g.fill(); }
  g.strokeStyle = 'rgba(160,156,140,.18)'; g.lineWidth = 2; rrect(g, -w / 2 + 1, -h / 2 + 1, w - 2, h - 2, 6); g.stroke();
  if (o.hazard) { hazard(g, -w / 2 + 6, -h / 2 + 2, w - 12, 7); hazard(g, -w / 2 + 6, h / 2 - 9, w - 12, 7); }
  if (o.tag) { g.fillStyle = 'rgba(220,178,78,.45)'; g.font = `${o.tagSize || 20}px "Saira Stencil One", Impact, sans-serif`; g.textAlign = 'left'; g.fillText(o.tag, -w / 2 + 10, -h / 2 + (o.hazard ? 34 : 26)); }
  g.restore();
}
// loose gravel or packed earth, as a polygon
function paintGravel(g, pts, o) {
  o = o || {};
  const rnd = mulberry32(o.seed || 77);
  g.fillStyle = o.col || 'rgba(78,72,58,.9)'; polyPath(g, pts); g.fill();
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y] of pts) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  g.save(); polyPath(g, pts); g.clip();
  for (let i = 0; i < (x1 - x0) * (y1 - y0) / 60; i++) { g.fillStyle = rnd() < 0.5 ? 'rgba(120,110,88,.35)' : 'rgba(30,26,20,.32)'; g.fillRect(x0 + rnd() * (x1 - x0), y0 + rnd() * (y1 - y0), 1.4 + rnd() * 1.6, 1.4 + rnd() * 1.6); }
  g.restore();
}
// dark churned mud with standing water
function paintMud(g, x, y, rx, ry, seed) {
  const rnd = mulberry32(seed || 5);
  for (let i = 0; i < 9; i++) { g.fillStyle = `rgba(36,30,22,${0.25 + rnd() * 0.25})`; g.beginPath(); g.ellipse(x + (rnd() - 0.5) * rx, y + (rnd() - 0.5) * ry, rx * (0.35 + rnd() * 0.4), ry * (0.35 + rnd() * 0.4), rnd() * 3, 0, TAU); g.fill(); }
  for (let i = 0; i < 4; i++) { const px = x + (rnd() - 0.5) * rx, py = y + (rnd() - 0.5) * ry, r = 4 + rnd() * 9; g.fillStyle = 'rgba(70,82,80,.35)'; g.beginPath(); g.ellipse(px, py, r * 1.6, r, rnd() * 3, 0, TAU); g.fill(); g.fillStyle = 'rgba(170,190,180,.08)'; g.beginPath(); g.ellipse(px - 1, py - 1, r * 0.8, r * 0.4, 0, 0, TAU); g.fill(); }
}
// tyre ruts along a smoothed path
function paintRuts(g, pts, w, al) {
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
  pathSmooth(g, pts); g.strokeStyle = `rgba(70,60,44,${al ?? 0.55})`; g.lineWidth = w; g.stroke();
  for (const off of [-0.3, 0.3]) { g.save(); const a = Math.atan2(pts[pts.length - 1][1] - pts[0][1], pts[pts.length - 1][0] - pts[0][0]) + Math.PI / 2; g.translate(Math.cos(a) * off * w, Math.sin(a) * off * w); pathSmooth(g, pts); g.strokeStyle = 'rgba(32,27,20,.5)'; g.lineWidth = Math.max(2, w * 0.14); g.stroke(); g.restore(); }
  g.restore();
}
// ---------- buildings ----------
// a prefab hut: corrugated roof (ridge along its length), drip shadow, door and vents. o: { col, label, ruins, door: side }
function paintHut(g, x, y, w, h, a, o) {
  o = o || {};
  g.save(); g.translate(x, y); g.rotate(a || 0);
  g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(-w / 2 + 6, -h / 2 + 8, w, h);
  if (o.ruins) {
    const rnd = mulberry32((x * 5 + y) | 0);
    g.fillStyle = '#1e1d1a'; g.fillRect(-w / 2, -h / 2, w, h); g.strokeStyle = '#2e2c27'; g.lineWidth = 2; g.strokeRect(-w / 2, -h / 2, w, h);
    for (let i = 0; i < 8; i++) { g.fillStyle = rnd() < 0.5 ? '#3a3b36' : '#2a2b27'; g.save(); g.translate(-w / 2 + rnd() * w, -h / 2 + rnd() * h); g.rotate(rnd() * 3); g.fillRect(-7, -3, 10 + rnd() * 10, 5); g.restore(); }
    g.restore(); return;
  }
  const col = o.col || '#5a5d55';
  g.fillStyle = '#26271f'; g.fillRect(-w / 2 - 2, -h / 2 - 2, w + 4, h + 4);
  g.fillStyle = col; g.fillRect(-w / 2, -h / 2, w, h);
  g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(-w / 2, 0, w, h / 2);
  g.strokeStyle = 'rgba(0,0,0,.2)'; g.lineWidth = 1; for (let k = -w / 2 + 4; k < w / 2; k += 4) { g.beginPath(); g.moveTo(k, -h / 2); g.lineTo(k, h / 2); g.stroke(); }
  g.strokeStyle = 'rgba(230,220,190,.2)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-w / 2, 0); g.lineTo(w / 2, 0); g.stroke();
  if (o.rust) { const rnd = mulberry32((x + y * 3) | 0); for (let i = 0; i < 5; i++) { g.fillStyle = 'rgba(120,70,30,.28)'; g.beginPath(); g.ellipse(-w / 2 + rnd() * w, -h / 2 + rnd() * h, 3 + rnd() * 6, 2 + rnd() * 3, 0, 0, TAU); g.fill(); } }
  for (const vx of [-w * 0.25, w * 0.25]) { g.fillStyle = '#2f302b'; g.fillRect(vx - 3, -h / 2 + 3, 6, 4); }
  if (o.door !== false) { g.fillStyle = '#1d1e1b'; g.fillRect(o.door === 'l' ? -w / 2 - 3 : w / 2 - 1, -5, 4, 10); }
  if (o.label) { g.fillStyle = 'rgba(220,178,78,.55)'; g.font = `${o.lsize || 9}px "Saira Stencil One", Impact, sans-serif`; g.textAlign = 'center'; g.fillText(o.label, 0, -h / 4 + 3); }
  g.restore();
}
// a canvas tent with a ridge pole and guy ropes
function paintTent(g, x, y, w, h, a, col, ruins) {
  g.save(); g.translate(x, y); g.rotate(a || 0);
  g.fillStyle = 'rgba(0,0,0,.32)'; g.fillRect(-w / 2 + 4, -h / 2 + 6, w, h);
  if (ruins) { g.fillStyle = '#2a2721'; g.beginPath(); g.ellipse(0, 0, w / 2, h / 2, 0, 0, TAU); g.fill(); g.restore(); return; }
  g.strokeStyle = 'rgba(160,150,120,.35)'; g.lineWidth = 0.7; for (const [px, py] of [[-w / 2 - 7, -h / 2 - 5], [w / 2 + 7, -h / 2 - 5], [-w / 2 - 7, h / 2 + 5], [w / 2 + 7, h / 2 + 5]]) { g.beginPath(); g.moveTo(px * 0.8, py * 0.7); g.lineTo(px, py); g.stroke(); }
  g.fillStyle = col || '#5c5a44'; g.fillRect(-w / 2, -h / 2, w, h / 2); g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(-w / 2, 0, w, h / 2); g.fillStyle = col || '#5c5a44'; g.globalAlpha = 0.8; g.fillRect(-w / 2, 0, w, h / 2); g.globalAlpha = 1;
  g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(-w / 2, 0, w, h / 2);
  g.strokeStyle = '#3a3828'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-w / 2, 0); g.lineTo(w / 2, 0); g.stroke();
  g.restore();
}
// a vertical storage tank: shell, roof seams, a ladder, a stencil
function paintStoreTank(g, x, y, r, o) {
  o = o || {};
  g.fillStyle = 'rgba(0,0,0,.42)'; g.beginPath(); g.arc(x + 6, y + 8, r, 0, TAU); g.fill();
  if (o.ruins) { g.fillStyle = '#25241f'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.strokeStyle = '#3a3b36'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, r, 0.4, 4.6); g.stroke(); return; }
  const gr = g.createRadialGradient(x - r * 0.35, y - r * 0.35, 2, x, y, r); gr.addColorStop(0, o.light || '#9a9d93'); gr.addColorStop(1, o.dark || '#4f524b');
  g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.strokeStyle = '#2b2d28'; g.lineWidth = 2; g.stroke();
  g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = 1; for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; g.beginPath(); g.moveTo(x + Math.cos(a) * r * 0.2, y + Math.sin(a) * r * 0.2); g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); g.stroke(); }
  g.beginPath(); g.arc(x, y, r * 0.55, 0, TAU); g.stroke();
  g.fillStyle = '#3a3b36'; g.beginPath(); g.arc(x, y, r * 0.16, 0, TAU); g.fill();
  g.strokeStyle = '#2b2c28'; g.lineWidth = 1.2; g.beginPath(); g.arc(x, y, r + 1.5, 0.6, 1.2); g.stroke();
  if (o.band) { g.strokeStyle = o.band; g.lineWidth = 2; g.beginPath(); g.arc(x, y, r * 0.8, 0, TAU); g.stroke(); }
  if (o.label) { g.fillStyle = 'rgba(30,30,26,.75)'; g.font = `${Math.max(7, r * 0.42)}px "Saira Stencil One", Impact, sans-serif`; g.textAlign = 'center'; g.fillText(o.label, x, y + r * 0.62); }
}
// an earth bund round a tank farm (a low berm, darker inside)
function paintBund(g, x, y, w, h) {
  g.fillStyle = 'rgba(0,0,0,.3)'; rrect(g, x - w / 2 + 3, y - h / 2 + 4, w, h, 10); g.fill();
  g.fillStyle = '#5b5040'; rrect(g, x - w / 2, y - h / 2, w, h, 10); g.fill();
  g.fillStyle = '#3d3a32'; rrect(g, x - w / 2 + 9, y - h / 2 + 9, w - 18, h - 18, 6); g.fill();
  g.strokeStyle = 'rgba(160,140,110,.25)'; g.lineWidth = 1.5; rrect(g, x - w / 2 + 2, y - h / 2 + 2, w - 4, h - 4, 9); g.stroke();
}
// a pipe run on low supports, with flanges
function paintPipe(g, pts, w, o) {
  o = o || {};
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
  polyPath(g, pts, false); g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = w + 2; g.save(); g.translate(3, 4); g.stroke(); g.restore();
  g.strokeStyle = o.col || '#55574f'; g.lineWidth = w; g.stroke();
  g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = Math.max(1, w * 0.3); g.save(); g.translate(-w * 0.15, -w * 0.15); g.stroke(); g.restore();
  for (let i = 1; i < pts.length; i++) {
    const [ax, ay] = pts[i - 1], [bx, by] = pts[i], L = hyp(bx - ax, by - ay), a = Math.atan2(by - ay, bx - ax);
    for (let d = 18; d < L - 6; d += o.step || 34) { const px = ax + Math.cos(a) * d, py = ay + Math.sin(a) * d; g.save(); g.translate(px, py); g.rotate(a); g.fillStyle = '#2b2c28'; g.fillRect(-1.5, -w / 2 - 2, 3, w + 4); g.restore(); }
  }
  g.restore();
}
// floating pipeline: a hose on orange pontoons, lying on the water in a lazy curve
function paintFloatLine(g, pts) {
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
  pathSmooth(g, pts); g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 7; g.stroke(); g.strokeStyle = '#2b2c28'; g.lineWidth = 4.5; g.stroke();
  let acc = 0;
  for (let i = 1; i < pts.length; i++) { const [ax, ay] = pts[i - 1], [bx, by] = pts[i], L = hyp(bx - ax, by - ay); for (let d = (14 - acc % 14); d < L; d += 14) { const k = d / L, x = ax + (bx - ax) * k, y = ay + (by - ay) * k, a = Math.atan2(by - ay, bx - ax); g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = '#b8642a'; rrect(g, -3.5, -5.5, 7, 11, 3); g.fill(); g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(-3, -5, 2, 10); g.restore(); } acc += L; }
  g.restore();
}
// racks of drill pipe
function paintPipeRack(g, x, y, w, n, a) {
  g.save(); g.translate(x, y); g.rotate(a || 0);
  g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(-w / 2 + 3, -n * 3.2 + 4, w, n * 6.4);
  for (const sx of [-w / 2 + 8, 0, w / 2 - 8]) { g.fillStyle = '#4a3a26'; g.fillRect(sx - 3, -n * 3.2 - 4, 6, n * 6.4 + 8); }
  for (let i = 0; i < n; i++) { const yy = -n * 3.2 + 3.2 + i * 6.4; g.fillStyle = i % 2 ? '#5d5f58' : '#6a6c63'; g.fillRect(-w / 2, yy - 2.6, w, 5.2); g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(-w / 2, yy - 2.6, w, 1.2); g.fillStyle = '#2b2c28'; g.beginPath(); g.arc(w / 2, yy, 2.4, 0, TAU); g.fill(); }
  g.restore();
}
// stacks of crates and drums
function paintCrates(g, x, y, n, seed) { const rnd = mulberry32(seed || 3); for (let i = 0; i < n; i++) { const cx = x + (i % 3) * 14 - 14 + (rnd() - 0.5) * 3, cy = y + Math.floor(i / 3) * 14 + (rnd() - 0.5) * 3; drawCrate(g, cx, cy); } }
function paintDrums(g, x, y, n, seed, col) {
  const rnd = mulberry32(seed || 9);
  for (let i = 0; i < n; i++) {
    const dx = (i % 4) * 11 - 16 + (rnd() - 0.5) * 2, dy = Math.floor(i / 4) * 11 + (rnd() - 0.5) * 2, px = x + dx, py = y + dy;
    g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.arc(px + 2, py + 3, 5.5, 0, TAU); g.fill();
    g.fillStyle = rnd() < 0.15 ? '#7a3a2c' : col || '#4f5a46'; g.beginPath(); g.arc(px, py, 5.5, 0, TAU); g.fill();
    g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 1; g.beginPath(); g.arc(px, py, 3.6, 0, TAU); g.stroke();
    g.fillStyle = '#2b2c28'; g.beginPath(); g.arc(px + 2, py - 1.5, 1.1, 0, TAU); g.fill();
  }
}
// a stockpile heap (black sand, ore, spoil...) with its fall line
function paintHeap(g, x, y, rx, ry, col, seed) {
  const rnd = mulberry32(seed || 11), [c0, c1, c2] = col;
  g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(x + 6, y + 7, rx, ry, 0, 0, TAU); g.fill();
  const gr = g.createRadialGradient(x - rx * 0.3, y - ry * 0.35, 2, x, y, Math.max(rx, ry)); gr.addColorStop(0, c0); gr.addColorStop(0.6, c1); gr.addColorStop(1, c2);
  g.fillStyle = gr; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); g.fill();
  g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = 1; for (let i = 0; i < 9; i++) { const a = rnd() * TAU; g.beginPath(); g.moveTo(x + Math.cos(a) * rx * 0.2, y + Math.sin(a) * ry * 0.2); g.lineTo(x + Math.cos(a) * rx * 0.95, y + Math.sin(a) * ry * 0.95); g.stroke(); }
  for (let i = 0; i < rx * ry / 12; i++) { const a = rnd() * TAU, d = Math.sqrt(rnd()); g.fillStyle = rnd() < 0.5 ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.15)'; g.fillRect(x + Math.cos(a) * d * rx, y + Math.sin(a) * d * ry, 1.5, 1.5); }
}
const HEAP_SAND = ['#4a4752', '#2f2d35', '#1f1e24'], HEAP_SPOIL = ['#6a5d48', '#54493a', '#40372c'], HEAP_ORE = ['#8a82a0', '#625b72', '#423d4e'];
// a lined pit (drilling mud, a sump) or a settling pond
function paintPond(g, x, y, w, h, o) {
  o = o || {};
  g.fillStyle = 'rgba(0,0,0,.3)'; rrect(g, x - w / 2 + 3, y - h / 2 + 4, w, h, 10); g.fill();
  g.fillStyle = o.berm || '#5a4e3a'; rrect(g, x - w / 2, y - h / 2, w, h, 12); g.fill();
  g.fillStyle = o.ruins ? '#262219' : (o.water || '#2c2f2a'); rrect(g, x - w / 2 + 8, y - h / 2 + 8, w - 16, h - 16, 8); g.fill();
  if (!o.ruins) { g.strokeStyle = o.sheen || 'rgba(150,160,140,.12)'; g.lineWidth = 1; const rnd = mulberry32((x + y) | 0); for (let k = 0; k < 5; k++) { const yy = y - h / 2 + 14 + rnd() * (h - 28), xx = x - w / 2 + 14 + rnd() * (w - 50); g.beginPath(); g.moveTo(xx, yy); g.lineTo(xx + 20 + rnd() * 20, yy + (rnd() - 0.5) * 3); g.stroke(); } }
  if (o.liner) { g.strokeStyle = 'rgba(20,20,18,.8)'; g.lineWidth = 2; rrect(g, x - w / 2 + 7, y - h / 2 + 7, w - 14, h - 14, 8); g.stroke(); }
}
// a timber watchtower seen from above
function paintWatchtower(g, x, y, s, ruins) {
  s = s || 1;
  g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x - 10 * s, y - 8 * s, 30 * s, 30 * s);
  if (ruins) { g.fillStyle = '#2a2016'; for (let i = 0; i < 6; i++) g.fillRect(x - 14 + i * 4, y - 3 + (i % 2) * 5, 18, 3); return; }
  g.fillStyle = '#3d2f1f'; for (const [dx, dy] of [[-12, -12], [12, -12], [-12, 12], [12, 12]]) { g.beginPath(); g.arc(x + dx * s, y + dy * s, 3 * s, 0, TAU); g.fill(); }
  g.fillStyle = '#5a5d55'; g.fillRect(x - 13 * s, y - 13 * s, 26 * s, 26 * s); g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(x - 13 * s, y, 26 * s, 13 * s);
  g.strokeStyle = 'rgba(230,220,190,.2)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x - 13 * s, y); g.lineTo(x + 13 * s, y); g.stroke();
  g.strokeStyle = '#26271f'; g.lineWidth = 2; g.strokeRect(x - 13 * s, y - 13 * s, 26 * s, 26 * s);
}
// a radio mast with guy wires
function paintMast(g, x, y, r) {
  g.strokeStyle = 'rgba(180,180,170,.28)'; g.lineWidth = 0.8; for (let k = 0; k < 3; k++) { const a = k / 3 * TAU + 0.4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); g.stroke(); g.fillStyle = '#2b2c28'; g.fillRect(x + Math.cos(a) * r - 2, y + Math.sin(a) * r - 2, 4, 4); }
  g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(x + 4, y + 2, 22, 3);
  g.fillStyle = '#4a4c45'; g.fillRect(x - 4, y - 4, 8, 8); g.strokeStyle = '#8a6a2a'; g.lineWidth = 1; g.strokeRect(x - 4, y - 4, 8, 8); g.beginPath(); g.moveTo(x - 4, y - 4); g.lineTo(x + 4, y + 4); g.moveTo(x + 4, y - 4); g.lineTo(x - 4, y + 4); g.stroke();
  g.fillStyle = '#c84a3a'; g.beginPath(); g.arc(x, y, 1.6, 0, TAU); g.fill();
}
// a diesel generator skid
function paintGen(g, x, y, a, ruins) {
  g.save(); g.translate(x, y); g.rotate(a || 0);
  g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(-15, -8, 34, 20);
  g.fillStyle = ruins ? '#262722' : '#55603f'; g.fillRect(-17, -10, 34, 20); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(-17, 2, 34, 8);
  g.fillStyle = '#2b2c28'; for (let k = -12; k < 12; k += 4) g.fillRect(k, -8, 2, 8);
  g.fillStyle = '#1d1e1b'; g.beginPath(); g.arc(11, -4, 3, 0, TAU); g.fill();
  g.restore();
}
// a sign on two posts
function paintSign(g, x, y, txt, a) {
  g.save(); g.translate(x, y); g.rotate(a || 0);
  g.font = '7px "Saira Stencil One", Impact, sans-serif'; const w = g.measureText(txt).width + 8;
  g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(-w / 2 + 2, -4, w, 11); g.fillStyle = '#c9b88a'; g.fillRect(-w / 2, -6, w, 11);
  g.fillStyle = '#2b2416'; g.textAlign = 'center'; g.fillText(txt, 0, 2.5);
  g.restore();
}
// big stencilled letters on the ground (pad numbers, site tags)
function paintStencil(g, txt, x, y, size, a, col) { g.save(); g.translate(x, y); g.rotate(a || 0); g.fillStyle = col || 'rgba(220,178,78,.42)'; g.font = `${size}px "Saira Stencil One", Impact, sans-serif`; g.textAlign = 'center'; g.fillText(txt, 0, size * 0.35); g.restore(); }
// a wire pen painted on the ground (the labour camp fence): posts, three strands, a gate gap
function paintWirePen(g, pts, gateI) {
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    if (i === gateI) continue;
    const [ax, ay] = pts[i], [bx, by] = pts[(i + 1) % n], L = hyp(bx - ax, by - ay), a = Math.atan2(by - ay, bx - ax);
    g.save(); g.translate(ax, ay); g.rotate(a);
    g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 1; g.beginPath(); g.moveTo(2, 3); g.lineTo(L + 2, 3); g.stroke();
    g.strokeStyle = 'rgba(165,165,150,.6)'; g.lineWidth = 0.7; for (const yy of [-1.6, 0, 1.6]) { g.beginPath(); g.moveTo(0, yy); g.lineTo(L, yy); g.stroke(); }
    g.fillStyle = '#2b2c28'; for (let k = 0; k <= L; k += 18) g.fillRect(k - 1.5, -2.2, 3, 4.4);
    g.restore();
  }
  if (gateI !== undefined) { const [ax, ay] = pts[gateI], [bx, by] = pts[(gateI + 1) % n]; g.fillStyle = '#2b2c28'; g.fillRect(ax - 3, ay - 3, 6, 6); g.fillRect(bx - 3, by - 3, 6, 6); }
}
// sandbag nest: a crescent of bags facing a, centred on x, y (cover for the squads)
function drawSandbagNest(g, x, y, a, w) {
  w = w || 1;
  for (let row = 0; row < 2; row++) {
    const R = 26 * w - row * 8, n = Math.round((7 - row) * w), span = 1.5 - row * 0.15;
    for (let i = 0; i < n; i++) {
      const aa = a - span / 2 + span * (i / Math.max(1, n - 1)), bx = x + Math.cos(aa) * R - Math.cos(a) * 14 * w, by = y + Math.sin(aa) * R - Math.sin(a) * 14 * w;
      g.save(); g.translate(bx, by); g.rotate(aa + Math.PI / 2);
      g.fillStyle = 'rgba(0,0,0,.35)'; rrect(g, -6, -2.5, 15, 9, 4); g.fill();
      g.fillStyle = row ? '#8a7853' : '#76664a'; rrect(g, -7.5, -4.5, 15, 9, 4); g.fill();
      g.strokeStyle = 'rgba(40,30,18,.55)'; g.lineWidth = 1; g.beginPath(); g.moveTo(-5.5, 0); g.lineTo(5.5, 0); g.stroke();
      g.restore();
    }
  }
}
// ---------- the old village: huts burnt to rings of ash, or kept ----------
function paintBurntHut(g, x, y, r, seed) {
  const rnd = mulberry32(seed || ((x * 3 + y * 5) | 0));
  const gr = g.createRadialGradient(x, y, 0, x, y, r * 1.5); gr.addColorStop(0, 'rgba(14,12,10,.75)'); gr.addColorStop(0.7, 'rgba(24,20,16,.45)'); gr.addColorStop(1, 'rgba(24,20,16,0)');
  g.fillStyle = gr; g.beginPath(); g.arc(x, y, r * 1.5, 0, TAU); g.fill();
  g.strokeStyle = '#2a2016'; g.lineWidth = 2.2; for (let i = 0; i < 9; i++) { const a = rnd() * TAU, d = r * (0.3 + rnd() * 0.7); g.beginPath(); g.moveTo(x + Math.cos(a) * d, y + Math.sin(a) * d); g.lineTo(x + Math.cos(a + 0.5) * d * 0.6, y + Math.sin(a + 0.5) * d * 0.6); g.stroke(); }
  g.fillStyle = '#3a3026'; for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + rnd() * 0.4; g.beginPath(); g.arc(x + Math.cos(a) * r * 0.95, y + Math.sin(a) * r * 0.95, 1.8, 0, TAU); g.fill(); }
}
// reeds and rushes along a bank
function paintReeds(g, x, y, n, seed) {
  const rnd = mulberry32(seed || ((x + y * 7) | 0));
  for (let i = 0; i < n; i++) { const px = x + (rnd() - 0.5) * 30, py = y + (rnd() - 0.5) * 20, a = -Math.PI / 2 + (rnd() - 0.5) * 1.6, l = 6 + rnd() * 8; g.strokeStyle = rnd() < 0.5 ? '#3d4a2c' : '#4f5a34'; g.lineWidth = 1; g.beginPath(); g.moveTo(px, py); g.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l); g.stroke(); }
}
// river banks: muddy margins, gravel, reeds, a few rocks, along both sides of a stream polyline
function paintBanks(g, s, seed, skip) {
  const rnd = mulberry32(seed || 21), P = s.pts, w = s.w;
  let tot = 0; for (let i = 1; i < P.length; i++) tot += hyp(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]);
  for (let d = 0; d < tot; d += 9) {
    let acc = 0, x = P[0][0], y = P[0][1], a = 0;
    for (let i = 1; i < P.length; i++) { const L = hyp(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); if (acc + L >= d) { const k = (d - acc) / L; x = P[i - 1][0] + (P[i][0] - P[i - 1][0]) * k; y = P[i - 1][1] + (P[i][1] - P[i - 1][1]) * k; a = Math.atan2(P[i][1] - P[i - 1][1], P[i][0] - P[i - 1][0]); break; } acc += L; }
    for (const side of [-1, 1]) {
      const nx = -Math.sin(a) * side, ny = Math.cos(a) * side, off = w / 2 + 2 + rnd() * 14, bx = x + nx * off, by = y + ny * off;
      if (skip && skip(bx, by)) continue;
      g.fillStyle = rnd() < 0.5 ? 'rgba(52,46,34,.55)' : 'rgba(70,64,50,.4)'; g.beginPath(); g.ellipse(bx, by, 6 + rnd() * 6, 3 + rnd() * 3, a, 0, TAU); g.fill();
      if (rnd() < 0.18) paintReeds(g, bx + nx * 6, by + ny * 6, 6 + (rnd() * 6 | 0), (d * 7 + side) | 0);
      if (rnd() < 0.04) drawBoulder(g, bx + nx * 4, by + ny * 4, 5 + rnd() * 6, (d | 0) + side);
    }
  }
}
// a company bridge: steel girders and a plank deck with kerbs, across a stream at x, y along angle a
function paintBridge(g, x, y, a, L, w) {
  g.save(); g.translate(x, y); g.rotate(a);
  g.fillStyle = 'rgba(0,0,0,.42)'; g.fillRect(-L / 2 + 5, -w / 2 + 7, L, w);
  for (const px of [-L / 2 + 10, -L / 6, L / 6, L / 2 - 10]) for (const s of [-1, 1]) { g.fillStyle = '#2b2c28'; g.beginPath(); g.arc(px, s * (w / 2 - 2), 4, 0, TAU); g.fill(); }
  g.fillStyle = '#4f4231'; g.fillRect(-L / 2, -w / 2, L, w);
  g.strokeStyle = 'rgba(30,22,14,.7)'; g.lineWidth = 1.2; for (let k = -L / 2 + 5; k < L / 2; k += 6) { g.beginPath(); g.moveTo(k, -w / 2); g.lineTo(k, w / 2); g.stroke(); }
  g.fillStyle = '#4a4c45'; g.fillRect(-L / 2, -w / 2 - 3, L, 5); g.fillRect(-L / 2, w / 2 - 2, L, 5);
  g.fillStyle = 'rgba(255,255,255,.1)'; g.fillRect(-L / 2, -w / 2 - 3, L, 1.5);
  hazard(g, -L / 2 - 4, -w / 2 - 3, 8, w + 6); hazard(g, L / 2 - 4, -w / 2 - 3, 8, w + 6);
  g.restore();
}
// a timber jetty on piles out over the water from (x0, y0) toward angle a, L long
function paintJetty(g, x0, y0, a, L, w) {
  g.save(); g.translate(x0, y0); g.rotate(a);
  g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(4, -w / 2 + 6, L, w);
  g.fillStyle = '#2e2416'; for (let k = 8; k < L; k += 20) for (const s of [-1, 1]) { g.beginPath(); g.arc(k, s * (w / 2 + 1), 2.8, 0, TAU); g.fill(); }
  g.fillStyle = '#5a4a32'; g.fillRect(0, -w / 2, L, w);
  g.strokeStyle = 'rgba(30,22,14,.7)'; g.lineWidth = 1; for (let k = 4; k < L; k += 5) { g.beginPath(); g.moveTo(k, -w / 2); g.lineTo(k, w / 2); g.stroke(); }
  g.fillStyle = '#3a2e1e'; g.fillRect(L - 4, -w / 2 - 6, 4, w + 12);
  for (const s of [-1, 1]) { g.fillStyle = '#2b2c28'; g.beginPath(); g.arc(L - 10, s * (w / 2 - 3), 2, 0, TAU); g.fill(); }
  g.restore();
}
// a moored barge (static), for painting: hull, hatch covers
function paintMooredBarge(g, x, y, a, len, wid, o) {
  o = o || {};
  g.save(); g.translate(x, y); g.rotate(a);
  g.fillStyle = 'rgba(0,0,0,.35)'; rrect(g, -len / 2 + 4, -wid / 2 + 6, len, wid, 6); g.fill();
  g.fillStyle = o.ruins ? '#262722' : '#4c4f48'; rrect(g, -len / 2, -wid / 2, len, wid, 7); g.fill();
  g.fillStyle = o.ruins ? '#1d1e1b' : '#3a3c36'; for (let k = -len / 2 + 8; k < len / 2 - 12; k += 18) g.fillRect(k, -wid / 2 + 5, 14, wid - 10);
  if (o.load) { g.fillStyle = o.load; for (let k = -len / 2 + 8; k < len / 2 - 12; k += 18) { g.beginPath(); g.ellipse(k + 7, 0, 6, wid / 2 - 7, 0, 0, TAU); g.fill(); } }
  g.restore();
}
// a gas flare stack's foot (the flame is drawn live: drawFlare)
function paintFlareBase(g, x, y) {
  g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.arc(x + 5, y + 6, 14, 0, TAU); g.fill();
  const gr = g.createRadialGradient(x, y, 2, x, y, 40); gr.addColorStop(0, 'rgba(30,24,18,.6)'); gr.addColorStop(1, 'rgba(30,24,18,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, 40, 0, TAU); g.fill();
  g.fillStyle = '#3a3b36'; g.beginPath(); g.arc(x, y, 9, 0, TAU); g.fill(); g.strokeStyle = '#8a6a2a'; g.lineWidth = 1.2; for (let k = 0; k < 3; k++) { const a = k / 3 * TAU; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 16, y + Math.sin(a) * 16); g.stroke(); }
  g.fillStyle = '#1d1e1b'; g.beginPath(); g.arc(x, y, 4, 0, TAU); g.fill();
}
function drawFlare(x, y, t, s) {
  s = s || 1; const fl = 0.85 + Math.sin(t * 11) * 0.1 + Math.sin(t * 17.3) * 0.06;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const gr = ctx.createRadialGradient(x, y, 1, x, y, 46 * s * fl); gr.addColorStop(0, 'rgba(255,190,90,.38)'); gr.addColorStop(0.4, 'rgba(230,110,40,.14)'); gr.addColorStop(1, 'rgba(230,110,40,0)');
  ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(x, y, 46 * s * fl, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(255,230,160,.85)'; ctx.beginPath(); ctx.ellipse(x + 3 * s, y - 2 * s, 6 * s * fl, 4 * s, -0.5, 0, TAU); ctx.fill();
  ctx.restore();
}
// a trampled footpath (lighter, worn earth)
function paintFootpath(g, pts, w, col) {
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
  pathSmooth(g, pts); g.strokeStyle = col || 'rgba(96,84,62,.42)'; g.lineWidth = w || 10; g.stroke();
  g.strokeStyle = 'rgba(120,106,80,.22)'; g.lineWidth = (w || 10) * 0.45; g.stroke();
  g.restore();
}
// a village garden: furrowed rows with low green growth
function paintGarden(g, x, y, w, h, a, seed) {
  const rnd = mulberry32(seed || 13);
  g.save(); g.translate(x, y); g.rotate(a || 0);
  g.fillStyle = 'rgba(44,36,24,.85)'; rrect(g, -w / 2, -h / 2, w, h, 4); g.fill();
  for (let yy = -h / 2 + 4; yy < h / 2 - 2; yy += 6) { g.strokeStyle = 'rgba(70,58,38,.9)'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(-w / 2 + 3, yy); g.lineTo(w / 2 - 3, yy); g.stroke(); for (let xx = -w / 2 + 5; xx < w / 2 - 4; xx += 5 + rnd() * 3) { g.fillStyle = rnd() < 0.5 ? '#3f5a34' : '#4f6a3c'; g.beginPath(); g.arc(xx, yy + (rnd() - 0.5), 1.4 + rnd() * 1.4, 0, TAU); g.fill(); } }
  g.strokeStyle = 'rgba(90,70,44,.7)'; g.lineWidth = 1; rrect(g, -w / 2, -h / 2, w, h, 4); g.stroke();
  g.restore();
}
// clay pots and water jars by a hut
function paintPots(g, x, y, n, seed) { const rnd = mulberry32(seed || 17); for (let i = 0; i < n; i++) { const px = x + (rnd() - 0.5) * 16, py = y + (rnd() - 0.5) * 12, r = 2.6 + rnd() * 2; g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.arc(px + 1.5, py + 2, r, 0, TAU); g.fill(); g.fillStyle = rnd() < 0.5 ? '#8a5a36' : '#7a4e30'; g.beginPath(); g.arc(px, py, r, 0, TAU); g.fill(); g.fillStyle = '#2a1e14'; g.beginPath(); g.arc(px, py, r * 0.45, 0, TAU); g.fill(); } }
// a woven mat with fish laid out to dry
function paintFishMat(g, x, y, a, seed) {
  const rnd = mulberry32(seed || 19);
  g.save(); g.translate(x, y); g.rotate(a || 0);
  g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(-12, -7, 26, 16); g.fillStyle = '#7a6844'; g.fillRect(-13, -8, 26, 16);
  g.strokeStyle = 'rgba(40,30,18,.4)'; g.lineWidth = 0.7; for (let k = -11; k < 13; k += 3) { g.beginPath(); g.moveTo(k, -8); g.lineTo(k, 8); g.stroke(); }
  for (let i = 0; i < 6; i++) { g.fillStyle = rnd() < 0.5 ? '#9aa8a2' : '#7e8c86'; g.beginPath(); g.ellipse(-8 + (i % 3) * 8, -3 + Math.floor(i / 3) * 6, 3.4, 1.3, 0.2, 0, TAU); g.fill(); }
  g.restore();
}
// a washing line between two poles
function paintWashLine(g, ax, ay, bx, by, seed) {
  const rnd = mulberry32(seed || 23), cols = ['#8a8470', '#6a6c63', '#a0602c', '#5d6e7a', '#c9c2ad'];
  g.fillStyle = '#2b2c28'; g.fillRect(ax - 2, ay - 2, 4, 4); g.fillRect(bx - 2, by - 2, 4, 4);
  g.strokeStyle = 'rgba(190,180,160,.5)'; g.lineWidth = 0.7; g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, by); g.stroke();
  const L = hyp(bx - ax, by - ay), a = Math.atan2(by - ay, bx - ax);
  for (let d = 8; d < L - 6; d += 9 + rnd() * 5) { g.save(); g.translate(ax + Math.cos(a) * d, ay + Math.sin(a) * d); g.rotate(a); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(-2, 1, 6, 7); g.fillStyle = cols[(rnd() * cols.length) | 0]; g.fillRect(-3, -1, 6, 7); g.restore(); }
}
// a carved post (the village's own marker), no skulls
function paintCarvedPost(g, x, y) { g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.arc(x + 3, y + 4, 5, 0, TAU); g.fill(); g.fillStyle = '#5a4630'; g.beginPath(); g.arc(x, y, 5, 0, TAU); g.fill(); g.strokeStyle = '#c9a678'; g.lineWidth = 1.2; g.beginPath(); g.arc(x, y, 3, 0, TAU); g.stroke(); for (let k = 0; k < 4; k++) { const a = k / 4 * TAU + 0.4; g.fillStyle = '#d9c49a'; g.fillRect(x + Math.cos(a) * 6 - 1, y + Math.sin(a) * 6 - 1, 2, 2); } }
// live bits: a pennant on a pole, smoke rising off a fire
function drawPennant(x, y, t, col) {
  ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.arc(x + 2, y + 2, 2.6, 0, TAU); ctx.fill();
  ctx.fillStyle = '#2b2c28'; ctx.beginPath(); ctx.arc(x, y, 2.2, 0, TAU); ctx.fill();
  const w = Math.sin(t * 3.1) * 2.5, w2 = Math.sin(t * 3.1 + 1.4) * 3;
  ctx.fillStyle = col || '#c87430'; ctx.beginPath(); ctx.moveTo(x, y - 1.5); ctx.quadraticCurveTo(x + 9, y - 1 + w, x + 18, y + w2); ctx.quadraticCurveTo(x + 9, y + 3 + w, x, y + 4); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(30,20,10,.7)'; ctx.fillRect(x + 3, y + 0.5 + w * 0.3, 4, 1.4);
}
function drawSmokeWisp(x, y, t, k) {
  for (let i = 0; i < 4; i++) { const p = ((t * 0.22 + i / 4 + (k || 0)) % 1), r = 4 + p * 14; ctx.fillStyle = `rgba(150,146,134,${0.16 * (1 - p)})`; ctx.beginPath(); ctx.arc(x + p * 26 + Math.sin(t + i) * 3, y - p * 30, r, 0, TAU); ctx.fill(); }
}
