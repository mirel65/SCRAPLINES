// ================= V20: Kethra, the Oskai city in the crater =================
// The biggest Oskai city on Hesper is built in terraces down into a crater, and the crater floor is the richest
// kythite anyone has surveyed. Storming it is the capture mission for site 'oc' (contract {kind: 'raid', site: 'oc'}):
// break the stone wall on the rim, fight across the upper terrace, break the lower wall, take the floor and hold it.
// Afterwards the site kit 'deep' is the crater mine, worked by the Oskai who stayed, under our guards.
const KC = { C: { x: 1200, y: 1250 }, RO: 870, RT: 680, RI: 470, RF: 420, RIM: 965, RS1: 775, RS2: 575,
  DZ: { x: 1200, y: 2960 }, LANDER: { x: 1345, y: 3035 }, FOOT: { x: 1200, y: 2275 } };
const kDeg = d => d * Math.PI / 180;
const kAt = (deg, R) => ({ x: KC.C.x + Math.cos(kDeg(deg)) * R, y: KC.C.y + Math.sin(kDeg(deg)) * R });
const kAng = (x, y) => (Math.atan2(y - KC.C.y, x - KC.C.x) * 180 / Math.PI + 360) % 360;
const kRad = (x, y) => hyp(x - KC.C.x, y - KC.C.y);
const kInArc = (a, arc) => { const [a0, a1] = arc; a = ((a - a0) % 360 + 360) % 360; return a <= a1 - a0; };
// streets: six radial avenues from the rim to the floor, and a ring street on each terrace (broken where a district sits)
const KC_RAD = [90, 270, 30, 150, 210, 330];
const KC_RING1 = [[205, 335], [35, 145]];       // upper terrace ring street, not through the pens (west) or the market (east)
const KC_RING2 = [[292, 548], [218, 250]];      // lower terrace ring street, not through the shrine (north) or the hall (west)
const KC_MARKET = kAt(0, KC.RS1), KC_PENS = [kAt(171, 772), kAt(190, 772)], KC_SHRINE = kAt(270, KC.RS2), KC_HALL = kAt(203, KC.RS2), KC_DRUMS = kAt(338, KC.RS2);
const KC_GATE_S = kAt(90, KC.RO), KC_GATE_N = kAt(270, KC.RO);
const KC_GALL = [0, 45, 135, 180, 225, 270, 315];   // gallery mouths in the inner face (not at 90: the Great Stair comes down there)
const KC_HEAPS = [kAt(20, 250), kAt(160, 270), kAt(250, 240)];
const KC_FIELDS = (() => {   // terraced farm plots on the slope below the gate
  const o = [], rnd = mulberry32(1777);
  for (let row = 0; row < 5; row++) for (let side = -1; side <= 1; side += 2) for (let k = 0; k < 3; k++) {
    const w = 96 + rnd() * 30, h = 58 + rnd() * 14, x = 1200 + side * (78 + k * 128 + w / 2 + rnd() * 10), y = 2300 + row * 78 + rnd() * 8;
    if (x - w / 2 < 760 || x + w / 2 > 1640) continue;
    o.push({ x, y, w, h, a: (rnd() - 0.5) * 0.12, crop: rnd() < 0.35 ? 'gold' : rnd() < 0.5 ? 'dark' : 'green' });
  }
  return o;
})();
const KC_FARMS = [[848, 2290, 17], [1550, 2310, 18], [830, 2620, 16], [1575, 2600, 17]];
function kStreetClear(x, y, pad) {
  const a = kAng(x, y), R = kRad(x, y);
  for (const d of KC_RAD) { const ra = kDeg(d), ux = Math.cos(ra), uy = Math.sin(ra), px = x - KC.C.x, py = y - KC.C.y; if (px * ux + py * uy > 0 && Math.abs(-px * uy + py * ux) < 26 + pad) return false; }
  if (R > KC.RT && KC_RING1.some(arc => kInArc(a, arc)) && Math.abs(R - KC.RS1) < 22 + pad) return false;
  if (R < KC.RT && R > KC.RI && KC_RING2.some(arc => kInArc(a, arc)) && Math.abs(R - KC.RS2) < 22 + pad) return false;
  return true;
}
// houses: round thatched huts on the upper terrace, flat-roofed stone houses (some with archers on the roof) lower down
const KC_HOUSES = (() => {
  const out = [], rnd = mulberry32(17771);
  const keepOut = [[KC_MARKET, 125], [KC_PENS[0], 78], [KC_PENS[1], 78], [KC_SHRINE, 135], [KC_HALL, 95], [KC_DRUMS, 70], [KC_GATE_S, 120], [KC_GATE_N, 100]];
  const tryAdd = (R0, R1, stoneP, n) => {
    for (let i = 0, made = 0; i < n * 40 && made < n; i++) {
      const R = R0 + rnd() * (R1 - R0), a = rnd() * 360, p = kAt(a, R), stone = rnd() < stoneP;
      const w = stone ? 36 + rnd() * 18 : 0, h = stone ? 24 + rnd() * 8 : 0, r = stone ? Math.max(w, h) / 2 : 15 + rnd() * 4;
      if (R + r > (R0 > KC.RT ? KC.RO - 22 : KC.RT - 20) || R - r < (R0 > KC.RT ? KC.RT + 8 : KC.RI + 26)) continue;
      if (!kStreetClear(p.x, p.y, r + 4)) continue;
      if (keepOut.some(([q, kr]) => hyp(p.x - q.x, p.y - q.y) < kr + r)) continue;
      if (out.some(o => hyp(o.x - p.x, o.y - p.y) < o.r + r + 13)) continue;
      out.push({ x: p.x, y: p.y, r, stone, w, h, a: kDeg(a) + Math.PI / 2 + (rnd() - 0.5) * 0.2, seed: (rnd() * 1e5) | 0, roof: false });
      made++;
    }
  };
  tryAdd(KC.RT + 10, KC.RO - 20, 0.3, 120);
  tryAdd(KC.RI + 30, KC.RT - 20, 0.75, 80);
  // the biggest stone houses get archers on their roofs
  const big = out.filter(o => o.stone).sort((p, q) => q.w * q.h - p.w * p.h);
  const pick = (list, n) => { const sel = []; for (const o of list) { if (sel.length >= n) break; if (sel.some(s => hyp(s.x - o.x, s.y - o.y) < 260)) continue; sel.push(o); } return sel; };
  for (const o of pick(big.filter(o => kRad(o.x, o.y) > KC.RT), 3)) o.roof = true;
  for (const o of pick(big.filter(o => kRad(o.x, o.y) < KC.RT), 2)) o.roof = true;
  return out;
})();
const KC_STALLS = (() => { const o = []; for (let i = 0; i < 11; i++) { const a = i / 11 * TAU + 0.2, r = i % 2 ? 72 : 96; if (Math.abs(angDiff(a, Math.PI)) < 0.45) continue; o.push({ x: KC_MARKET.x + Math.cos(a) * r, y: KC_MARKET.y + Math.sin(a) * r, a: a + Math.PI / 2, col: ['#8a5a32', '#4b6b4e', '#7a6a3a', '#6a3e2e'][i % 4] }); } return o; })();

// ---------- the Oskai stone wall and towers (kstone): dressed stone on the crater rim ----------
WALL_KIT.kstone = { hp: 1300, gateHp: 1900, th: 11, armor: { bullet: 0.6, kick: 0.1, blast: 0 } };   // stone: bullets chip it, explosions and kicks do the work
function drawKStoneWall(e, dead) {
  if (e.buried) return;
  const L = e.L || hyp(e.bx - e.ax, e.by - e.ay), T = e.th, rnd = mulberry32(e.i * 37 + 11);
  ctx.save(); ctx.translate(e.ax, e.ay); ctx.rotate(e.a);
  if (dead) {
    for (let x = 3; x < L - 2; x += 6) { ctx.fillStyle = ['#5a5244', '#6a604f', '#433d32'][(rnd() * 3) | 0]; ctx.save(); ctx.translate(x + rr(-2, 2), (rnd() - 0.5) * T * 3.2); ctx.rotate(rnd() * 3); ctx.fillRect(-4, -3, 7 + rnd() * 6, 5 + rnd() * 3); ctx.restore(); }
    ctx.restore(); return;
  }
  ctx.fillStyle = 'rgba(0,0,0,.36)'; ctx.fillRect(-1, -T, L + 2, 2 * T + 9);
  ctx.fillStyle = '#4b4438'; ctx.fillRect(0, -T, L, 2 * T);
  // big fitted blocks in two courses, a walkway between them
  for (const [y0, hh] of [[-T, T * 0.82], [T * 0.18, T * 0.82]]) {
    let x = 0;
    while (x < L) { const bw = Math.min(L - x, 9 + rnd() * 9); ctx.fillStyle = ['#625a49', '#5a5242', '#6b624f', '#574f40'][(rnd() * 4) | 0]; ctx.fillRect(x + 0.6, y0 + 0.6, bw - 1.2, hh - 1.2); x += bw; }
  }
  ctx.fillStyle = '#3a342a'; ctx.fillRect(0, -T * 0.18, L, T * 0.36);
  ctx.fillStyle = 'rgba(255,240,210,.09)'; ctx.fillRect(0, -T, L, 1.6);
  // merlons on the outer edge, bone studs on the inner
  ctx.fillStyle = '#6f6653'; for (let x = 3; x < L - 4; x += 12) ctx.fillRect(x, T - 3, 6, 4);
  ctx.fillStyle = 'rgba(214,204,176,.6)'; for (let x = 10; x < L; x += 26) { ctx.beginPath(); ctx.arc(x, -T * 0.55, 1.5, 0, TAU); ctx.fill(); }
  if (e.gate) {
    const g0 = L * 0.12, gw = L * 0.76;
    ctx.fillStyle = '#3a2c1c'; ctx.fillRect(g0, -T - 1, gw, 2 * T + 2);
    ctx.strokeStyle = 'rgba(20,14,8,.7)'; ctx.lineWidth = 1; for (let x = g0 + 4; x < g0 + gw; x += 5) { ctx.beginPath(); ctx.moveTo(x, -T); ctx.lineTo(x, T); ctx.stroke(); }
    ctx.strokeStyle = '#6f6653'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(g0 + gw / 2, -T); ctx.lineTo(g0 + gw / 2, T); ctx.stroke();
    ctx.fillStyle = '#5f5645'; for (const x of [g0 - 5, g0 + gw - 3]) ctx.fillRect(x, -T - 4, 8, 2 * T + 8);
    ctx.fillStyle = 'rgba(214,204,176,.7)'; for (const x of [g0 - 1, g0 + gw + 1]) { ctx.beginPath(); ctx.arc(x, 0, 2, 0, TAU); ctx.fill(); }
  }
  if (e.hp < e.maxHp * 0.5) { ctx.fillStyle = `rgba(12,10,8,${0.5 * (1 - e.hp / e.maxHp)})`; ctx.fillRect(0, -T, L, 2 * T); }
  ctx.restore();
}
function drawKStoneTower(t, dead) {
  ctx.save(); ctx.translate(t.x, t.y);
  if (dead) { const rnd = mulberry32(t.x | 0); for (let i = 0; i < 9; i++) { ctx.fillStyle = ['#5a5244', '#6a604f', '#433d32'][i % 3]; const a = rnd() * TAU, d = 4 + rnd() * 12; ctx.fillRect(Math.cos(a) * d - 3, Math.sin(a) * d - 3, 6 + rnd() * 4, 5); } ctx.restore(); return; }
  ctx.fillStyle = 'rgba(0,0,0,.38)'; ctx.beginPath(); ctx.arc(6, 8, 18, 0, TAU); ctx.fill();
  ctx.fillStyle = '#5a5242'; ctx.beginPath(); ctx.arc(0, 0, 17, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#3a342a'; ctx.lineWidth = 1;
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 11, Math.sin(a) * 11); ctx.lineTo(Math.cos(a) * 17, Math.sin(a) * 17); ctx.stroke(); }
  ctx.fillStyle = '#6b624f'; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + 0.2; ctx.fillRect(Math.cos(a) * 15 - 2.5, Math.sin(a) * 15 - 2.5, 5, 5); }
  ctx.fillStyle = '#4f3d27'; ctx.beginPath(); ctx.arc(0, 0, 10.5, 0, TAU); ctx.fill();
  ctx.strokeStyle = 'rgba(30,22,14,.7)'; for (let x = -9; x < 10; x += 3.5) { const hh = Math.sqrt(Math.max(0, 110 - x * x)); ctx.beginPath(); ctx.moveTo(x, -hh); ctx.lineTo(x, hh); ctx.stroke(); }
  ctx.fillStyle = 'rgba(214,204,176,.55)'; ctx.beginPath(); ctx.arc(-12, -8, 1.8, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.arc(12, -8, 1.8, 0, TAU); ctx.fill();
  if (t.hp < t.maxHp * 0.5) { ctx.fillStyle = 'rgba(10,8,6,.4)'; ctx.beginPath(); ctx.arc(0, 0, 17, 0, TAU); ctx.fill(); }
  ctx.restore();
}
// drawWall and drawNTower live in p_world.js; the city's stone style is handled here and everything else passes through
const _kDrawWall = drawWall, _kDrawNTower = drawNTower;
drawWall = function (e, dead) { if (e.style === 'kstone') drawKStoneWall(e, dead); else _kDrawWall(e, dead); };
drawNTower = function (t, dead) { if (t.kstone) drawKStoneTower(t, dead); else _kDrawNTower(t, dead); };

// ---------- painting the crater ----------
function kRing(g, R0, R1) { g.beginPath(); g.arc(KC.C.x, KC.C.y, R1, 0, TAU); g.arc(KC.C.x, KC.C.y, R0, 0, TAU, true); }
// a terrace step: a retaining wall face that is lit on the south side of the bowl (facing the light) and dark on the north
function kStep(g, R, depth, rnd) {
  const C = KC.C;
  for (let i = 0; i < 180; i++) {
    const a0 = i / 180 * TAU, a1 = (i + 1.05) / 180 * TAU, lit = (Math.sin(a0 - 0.6) + 1) / 2;
    const c = Math.round(44 + lit * 40), c2 = Math.round(38 + lit * 34);
    g.fillStyle = `rgb(${c},${Math.round(c * 0.92)},${Math.round(c * 0.76)})`;
    g.beginPath(); g.arc(C.x, C.y, R, a0, a1); g.arc(C.x, C.y, R - depth, a1, a0, true); g.closePath(); g.fill();
    // block joints
    g.strokeStyle = `rgba(${c2 - 20},${c2 - 24},${c2 - 30},.8)`; g.lineWidth = 1;
    const am = (a0 + a1) / 2; g.beginPath(); g.moveTo(C.x + Math.cos(am) * R, C.y + Math.sin(am) * R); g.lineTo(C.x + Math.cos(am) * (R - depth), C.y + Math.sin(am) * (R - depth)); g.stroke();
  }
  g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 2; g.beginPath(); g.arc(C.x, C.y, R - depth, 0, TAU); g.stroke();
  g.strokeStyle = 'rgba(190,176,146,.25)'; g.lineWidth = 1.5; g.beginPath(); g.arc(C.x, C.y, R, 0, TAU); g.stroke();
  // the step throws a shadow onto the terrace below it, deepest on the north side of the bowl
  for (let i = 0; i < 90; i++) {
    const a0 = i / 90 * TAU, a1 = (i + 1.05) / 90 * TAU, k = Math.max(0, -Math.sin((a0 + a1) / 2 - 0.6)), w = 8 + 26 * k;
    const gr = g.createRadialGradient(C.x, C.y, R - depth - w, C.x, C.y, R - depth); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, `rgba(0,0,0,${0.12 + 0.3 * k})`);
    g.fillStyle = gr; g.beginPath(); g.arc(C.x, C.y, R - depth, a0, a1); g.arc(C.x, C.y, R - depth - w, a1, a0, true); g.closePath(); g.fill();
  }
}
function kGround(g, R0, R1, base, n, seed) {
  const rnd = mulberry32(seed), C = KC.C;
  g.fillStyle = base; kRing(g, R0, R1); g.fill('evenodd');
  g.save(); kRing(g, R0, R1); g.clip('evenodd');
  for (let i = 0; i < n; i++) { const a = rnd() * TAU, r = R0 + rnd() * (R1 - R0), x = C.x + Math.cos(a) * r, y = C.y + Math.sin(a) * r; g.fillStyle = ['rgba(30,26,20,.35)', 'rgba(96,86,66,.22)', 'rgba(52,46,36,.4)', 'rgba(70,62,46,.3)'][i % 4]; g.beginPath(); g.ellipse(x, y, 4 + rnd() * 18, 3 + rnd() * 9, rnd() * 3, 0, TAU); g.fill(); }
  g.restore();
}
function kStreets(g) {
  const C = KC.C;
  const slab = (draw, w) => { g.strokeStyle = 'rgba(40,34,26,.55)'; g.lineWidth = w + 8; draw(); g.stroke(); g.strokeStyle = '#5b5343'; g.lineWidth = w; draw(); g.stroke(); g.strokeStyle = 'rgba(30,26,20,.35)'; g.lineWidth = 1; g.setLineDash([2, 9]); g.lineWidth = w - 6; draw(); g.stroke(); g.setLineDash([]); };
  g.lineCap = 'butt';
  for (const [R, arcs] of [[KC.RS1, KC_RING1], [KC.RS2, KC_RING2]]) for (const [a0, a1] of arcs) slab(() => { g.beginPath(); g.arc(C.x, C.y, R, kDeg(a0), kDeg(a1)); }, 40);
  for (const d of KC_RAD) { const r0 = d === 90 || d === 270 ? KC.RF - 10 : KC.RI + 8, r1 = KC.RO - (d === 90 || d === 270 ? 0 : 12), A = kAt(d, r0), B = kAt(d, r1); slab(() => { g.beginPath(); g.moveTo(A.x, A.y); g.lineTo(B.x, B.y); }, d === 90 ? 52 : 44); }
  // stairs where the avenues cross the terrace steps (and down the inner face on the Great Stair)
  for (const d of KC_RAD) {
    const a = kDeg(d), ux = Math.cos(a), uy = Math.sin(a), w = d === 90 ? 26 : 22;
    const steps = (R0, R1, n) => { for (let k = 0; k <= n; k++) { const R = R0 + (R1 - R0) * k / n, x = C.x + ux * R, y = C.y + uy * R; g.strokeStyle = k % 2 ? 'rgba(30,26,20,.75)' : 'rgba(150,138,112,.5)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x - uy * w, y + ux * w); g.lineTo(x + uy * w, y - ux * w); g.stroke(); } };
    steps(KC.RT - 22, KC.RT + 2, 8);
    if (d === 90 || d === 270) steps(KC.RF - 8, KC.RI + 4, 14);
  }
}
function kHouse(g, o) {
  const rnd = mulberry32(o.seed);
  if (!o.stone) { drawHut(g, o.x, o.y, o.r, rnd); if (rnd() < 0.5) { g.fillStyle = 'rgba(214,204,176,.5)'; g.beginPath(); g.arc(o.x + o.r * 0.55, o.y - o.r * 0.55, 1.6, 0, TAU); g.fill(); } return; }
  const { w, h } = o;
  g.save(); g.translate(o.x + 5, o.y + 7); g.rotate(o.a); g.fillStyle = 'rgba(0,0,0,.42)'; rrect(g, -w / 2, -h / 2, w, h, 4); g.fill(); g.restore();
  g.save(); g.translate(o.x, o.y); g.rotate(o.a);
  g.fillStyle = '#5c5343'; rrect(g, -w / 2, -h / 2, w, h, 4); g.fill();
  g.fillStyle = rnd() < 0.5 ? '#6d624c' : '#675c47'; rrect(g, -w / 2 + 3, -h / 2 + 3, w - 6, h - 6, 3); g.fill();
  g.strokeStyle = 'rgba(40,34,24,.35)'; g.lineWidth = 1; for (let x = -w / 2 + 7; x < w / 2 - 4; x += 4) { g.beginPath(); g.moveTo(x, -h / 2 + 4); g.lineTo(x, h / 2 - 4); g.stroke(); }
  g.fillStyle = 'rgba(255,240,210,.08)'; g.fillRect(-w / 2 + 3, -h / 2 + 3, w - 6, 2);
  g.fillStyle = '#2a241b'; g.fillRect(-w / 2 + 6 + rnd() * (w - 22), -h / 2 + 5, 8, 7);   // roof hatch
  for (let k = 0; k < 3; k++) { g.fillStyle = ['#7a5a3a', '#8a6a42', '#5a4a36'][k]; g.beginPath(); g.arc(w / 2 - 8 - k * 6, h / 2 - 7, 2.6, 0, TAU); g.fill(); }   // pots
  if (o.roof) { g.strokeStyle = '#3a2f20'; g.lineWidth = 2.2; g.strokeRect(-w / 2 + 2, -h / 2 + 2, w - 4, h - 4); g.fillStyle = '#4b6b4e'; g.fillRect(-w / 2 - 1, -h / 2 + 4, 3, 10); g.fillStyle = 'rgba(214,204,176,.6)'; g.fillRect(-w / 2 - 1, -h / 2 + 3, 3, 2); }
  g.restore();
}
function kStall(g, s) {
  g.save(); g.translate(s.x + 3, s.y + 4); g.rotate(s.a); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(-11, -7, 22, 14); g.restore();
  g.save(); g.translate(s.x, s.y); g.rotate(s.a);
  g.fillStyle = s.col; g.fillRect(-11, -7, 22, 14);
  g.fillStyle = 'rgba(255,240,210,.12)'; for (let x = -9; x < 11; x += 6) g.fillRect(x, -7, 3, 14);
  g.strokeStyle = 'rgba(20,16,10,.5)'; g.lineWidth = 1; g.strokeRect(-11, -7, 22, 14);
  g.restore();
  g.fillStyle = '#4a3a26'; for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(s.x + Math.cos(s.a + 1.57) * 16 + (k - 1) * 5, s.y + Math.sin(s.a + 1.57) * 16, 2.4, 0, TAU); g.fill(); }
}
function kPen(g, p, rnd) {
  g.fillStyle = 'rgba(70,60,38,.55)'; g.beginPath(); g.arc(p.x, p.y, 50, 0, TAU); g.fill();
  for (let i = 0; i < 40; i++) { const a = rnd() * TAU, d = Math.sqrt(rnd()) * 46; g.strokeStyle = 'rgba(160,140,90,.35)'; g.lineWidth = 1; g.beginPath(); g.moveTo(p.x + Math.cos(a) * d, p.y + Math.sin(a) * d); g.lineTo(p.x + Math.cos(a) * d + rr(-5, 5), p.y + Math.sin(a) * d + rr(-5, 5)); g.stroke(); }
  g.fillStyle = '#2a2219'; for (let i = 0; i < 30; i++) { const a = i / 30 * TAU; if (Math.abs(angDiff(a, Math.atan2(KC.C.y - p.y, KC.C.x - p.x))) < 0.2) continue; g.beginPath(); g.arc(p.x + Math.cos(a) * 54, p.y + Math.sin(a) * 54, 3.2, 0, TAU); g.fill(); }
  g.fillStyle = 'rgba(214,204,176,.5)'; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + 0.3; g.beginPath(); g.arc(p.x + Math.cos(a) * 54, p.y + Math.sin(a) * 54, 1.4, 0, TAU); g.fill(); }
  g.fillStyle = '#3e3626'; g.beginPath(); g.ellipse(p.x + 18, p.y - 12, 14, 8, 0.4, 0, TAU); g.fill();   // trough
}
function kDrumStand(g, x, y) {
  g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.arc(x + 5, y + 7, 34, 0, TAU); g.fill();
  g.fillStyle = '#4f3d27'; g.beginPath(); g.arc(x, y, 33, 0, TAU); g.fill();
  g.strokeStyle = 'rgba(30,22,14,.7)'; g.lineWidth = 1; for (let k = -30; k < 32; k += 5) { const hh = Math.sqrt(Math.max(0, 33 * 33 - k * k)); g.beginPath(); g.moveTo(x + k, y - hh); g.lineTo(x + k, y + hh); g.stroke(); }
  for (const [dx, dy, r] of [[-12, -6, 9], [10, -9, 7], [4, 11, 10], [-14, 13, 6]]) { g.fillStyle = '#6a5034'; g.beginPath(); g.arc(x + dx, y + dy, r, 0, TAU); g.fill(); g.fillStyle = '#c9b68e'; g.beginPath(); g.arc(x + dx, y + dy, r - 2.2, 0, TAU); g.fill(); g.fillStyle = 'rgba(80,60,40,.4)'; g.beginPath(); g.arc(x + dx - 1, y + dy - 1, (r - 2.2) * 0.5, 0, TAU); g.fill(); }
}
// kythite in the open: violet prisms breaking out of the crater floor
function kCrystals(g, x, y, s, seed) {
  const rnd = mulberry32(seed);
  const gr = g.createRadialGradient(x, y, 4, x, y, 70 * s); gr.addColorStop(0, 'rgba(160,140,210,.22)'); gr.addColorStop(1, 'rgba(160,140,210,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, 70 * s, 0, TAU); g.fill();
  const list = []; for (let i = 0; i < 14; i++) list.push({ a: rnd() * TAU, d: rnd() * 18 * s, L: (12 + rnd() * 26) * s, w: (5 + rnd() * 6) * s });
  list.sort((p, q) => q.d - p.d);
  for (const p of list) {
    g.save(); g.translate(x, y); g.rotate(p.a); g.translate(p.d, 0);
    const out = [[0, -p.w / 2], [p.L, -p.w / 2], [p.L + p.w * 0.6, 0], [p.L, p.w / 2], [0, p.w / 2]];
    const poly = (dx, dy) => { g.beginPath(); out.forEach(([px, py], i) => i ? g.lineTo(px + dx, py + dy) : g.moveTo(px + dx, py + dy)); g.closePath(); };
    g.fillStyle = 'rgba(0,0,0,.35)'; poly(5, 6); g.fill();
    g.fillStyle = '#4c4260'; poly(0, 0); g.fill();
    g.fillStyle = '#7d70a0'; g.beginPath(); g.moveTo(0, -p.w / 2); g.lineTo(p.L, -p.w / 2); g.lineTo(p.L + p.w * 0.6, 0); g.lineTo(0, 0); g.closePath(); g.fill();
    g.fillStyle = 'rgba(214,204,246,.55)'; g.fillRect(0, -p.w / 2, p.L, Math.max(1, p.w * 0.16));
    g.restore();
  }
}
// a kythite vein: a jagged fissure in the rock with violet crystal packed into it, thinning out towards its ends
function kVein(g, pts, w, rnd) {
  const fine = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, ay] = pts[i], [bx, by] = pts[i + 1], L = hyp(bx - ax, by - ay), n = Math.max(1, Math.round(L / 9));
    const nx = -(by - ay) / L, ny = (bx - ax) / L;
    for (let k = 0; k < n; k++) { const t = k / n, j = k ? (rnd() - 0.5) * w * 0.5 : 0; fine.push([ax + (bx - ax) * t + nx * j, ay + (by - ay) * t + ny * j]); }
  }
  fine.push(pts[pts.length - 1]);
  const N = fine.length; if (N < 2) return;
  const L = [], R = [];
  for (let i = 0; i < N; i++) {
    const p = fine[Math.max(0, i - 1)], q = fine[Math.min(N - 1, i + 1)], dl = hyp(q[0] - p[0], q[1] - p[1]) || 1, nx = -(q[1] - p[1]) / dl, ny = (q[0] - p[0]) / dl;
    const hw = w * 0.5 * Math.pow(Math.sin(Math.PI * (i + 0.5) / N), 0.6) * (0.75 + rnd() * 0.5), sh = (rnd() - 0.5) * w * 0.35;
    L.push([fine[i][0] + nx * (hw + sh), fine[i][1] + ny * (hw + sh)]); R.push([fine[i][0] - nx * (hw - sh), fine[i][1] - ny * (hw - sh)]);
  }
  const shape = () => { g.beginPath(); L.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); for (let i = N - 1; i >= 0; i--) g.lineTo(R[i][0], R[i][1]); g.closePath(); };
  g.lineJoin = 'round';
  g.strokeStyle = 'rgba(14,11,18,.8)'; g.lineWidth = 5; shape(); g.stroke();
  g.fillStyle = '#4b4262'; shape(); g.fill();
  g.strokeStyle = 'rgba(170,158,215,.7)'; g.lineWidth = 1.4; g.beginPath(); L.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke();
  g.fillStyle = '#6a5e8c'; for (let i = 1; i < N - 1; i++) if (rnd() < 0.5) { const [x, y] = fine[i]; g.beginPath(); g.moveTo(x - 2, y + 1.5); g.lineTo(x + rr(-1, 1), y - 2.5 - rnd() * 2); g.lineTo(x + 2, y + 1.5); g.fill(); }
  for (let i = 1; i < N - 1; i++) if (rnd() < 0.12) { const [x, y] = fine[i], an = rnd() * TAU, ln = 4 + rnd() * w * 0.6; g.fillStyle = '#7d70a0'; g.beginPath(); g.moveTo(x + Math.cos(an + 1.6) * 1.8, y + Math.sin(an + 1.6) * 1.8); g.lineTo(x + Math.cos(an) * ln, y + Math.sin(an) * ln); g.lineTo(x + Math.cos(an - 1.6) * 1.8, y + Math.sin(an - 1.6) * 1.8); g.fill(); }
  g.lineJoin = 'miter';
}
function kSeams(g, rnd, R0, n) {
  const C = KC.C;
  for (let i = 0; i < (n || 9); i++) {
    let a = rnd() * TAU, r = (R0 ? 0 : 30) + rnd() * 40, x = C.x + Math.cos(a) * r, y = C.y + Math.sin(a) * r;
    const pts = [[x, y]]; for (let k = 0; k < 7; k++) { a += (rnd() - 0.5) * 0.9; const st = 26 + rnd() * 26; x += Math.cos(a) * st; y += Math.sin(a) * st; if (kRad(x, y) > (R0 || KC.RF - 34)) break; pts.push([x, y]); }
    if (pts.length > 1) kVein(g, pts, 7 + rnd() * 6, rnd);
  }
}
// an Oskai dig: a ragged pit with a stepped side, worked down to the violet
function kDig(g, x, y, r, a, rnd) {
  const poly = k => { const o = []; for (let i = 0; i < 11; i++) { const aa = i / 11 * TAU, rr0 = r * k * (0.8 + rnd() * 0.3); o.push([Math.cos(aa) * rr0, Math.sin(aa) * rr0 * 0.7]); } return o; };
  const fill = (pts, col, dx, dy) => { g.fillStyle = col; g.beginPath(); pts.forEach(([px, py], i) => i ? g.lineTo(px + dx, py + dy) : g.moveTo(px + dx, py + dy)); g.closePath(); g.fill(); };
  g.save(); g.translate(x, y); g.rotate(a);
  const o = poly(1), m = poly(0.66), b = poly(0.36);
  fill(o, 'rgba(110,98,78,.35)', -2, -2);
  fill(o, '#2a2620', 0, 0);
  fill(m, '#221f1a', 3, 3);
  fill(b, '#3a3350', 5, 5);
  g.fillStyle = '#7d70a0'; for (let k = 0; k < 9; k++) { const aa = rnd() * TAU, d = rnd() * r * 0.28; g.beginPath(); g.arc(5 + Math.cos(aa) * d, 5 + Math.sin(aa) * d * 0.6, 1.3 + rnd() * 1.5, 0, TAU); g.fill(); }
  g.strokeStyle = '#4a3a26'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(r * 0.9, -4); g.lineTo(r * 0.35, -3); g.moveTo(r * 0.9, 4); g.lineTo(r * 0.35, 3); g.stroke();
  g.lineWidth = 1.2; for (let k = 0; k < 4; k++) { const xx = r * 0.42 + k * r * 0.12; g.beginPath(); g.moveTo(xx, -3.5); g.lineTo(xx, 3.5); g.stroke(); }
  g.restore();
  for (let k = 0; k < 3; k++) { const bx = x + Math.cos(a + 2.2 + k * 0.45) * (r + 9), by = y + Math.sin(a + 2.2 + k * 0.45) * (r * 0.75 + 9); g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.arc(bx + 2, by + 2, 4.5, 0, TAU); g.fill(); g.fillStyle = '#5a4630'; g.beginPath(); g.arc(bx, by, 4.5, 0, TAU); g.fill(); g.fillStyle = '#6d6386'; g.beginPath(); g.arc(bx, by, 2.8, 0, TAU); g.fill(); }
}
// an old Oskai gallery: a dark arch cut into the inner face, a bone-hung lintel, spoil spilling onto the floor
function kGallery(g, deg) {
  const a = kDeg(deg), C = KC.C, R = KC.RF + 14, x = C.x + Math.cos(a) * R, y = C.y + Math.sin(a) * R;
  g.save(); g.translate(x, y); g.rotate(a + Math.PI / 2);
  g.fillStyle = 'rgba(70,62,50,.55)'; g.beginPath(); g.ellipse(0, 22, 30, 14, 0, 0, TAU); g.fill();
  g.fillStyle = '#0a0907'; g.beginPath(); g.ellipse(0, 4, 20, 15, 0, Math.PI, TAU); g.lineTo(20, 12); g.lineTo(-20, 12); g.closePath(); g.fill();
  g.fillStyle = '#4a3a26'; g.fillRect(-24, -12, 7, 26); g.fillRect(17, -12, 7, 26); g.fillRect(-26, -15, 52, 7);
  g.fillStyle = 'rgba(214,204,176,.7)'; for (const k of [-16, -6, 4, 14]) { g.beginPath(); g.arc(k, -8, 1.7, 0, TAU); g.fill(); }
  g.fillStyle = 'rgba(150,130,200,.35)'; g.beginPath(); g.arc(0, 2, 5, 0, TAU); g.fill();
  g.restore();
}
function kField(g, f) {
  g.save(); g.translate(f.x, f.y); g.rotate(f.a);
  g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(-f.w / 2 + 2, -f.h / 2 + 3, f.w, f.h);
  g.fillStyle = '#3e3626'; g.fillRect(-f.w / 2, -f.h / 2, f.w, f.h);
  const col = f.crop === 'gold' ? '#7d7140' : f.crop === 'dark' ? '#2f4128' : '#3e5531';
  g.strokeStyle = col; g.lineWidth = 3.4; for (let y = -f.h / 2 + 5; y < f.h / 2 - 2; y += 6.5) { g.beginPath(); g.moveTo(-f.w / 2 + 4, y); g.lineTo(f.w / 2 - 4, y); g.stroke(); }
  g.strokeStyle = 'rgba(28,24,16,.6)'; g.lineWidth = 2; g.strokeRect(-f.w / 2, -f.h / 2, f.w, f.h);
  g.restore();
}
function paintKethra(g) {
  const C = KC.C, rnd = mulberry32(5150);
  // the rim: a broad rock lip, dark on the outside where it drops back into the jungle
  const rim = g.createRadialGradient(C.x, C.y, KC.RO - 10, C.x, C.y, KC.RIM + 70); rim.addColorStop(0, '#4a4436'); rim.addColorStop(0.5, '#3b362b'); rim.addColorStop(0.82, 'rgba(36,38,30,.95)'); rim.addColorStop(1, 'rgba(26,33,25,0)');
  g.fillStyle = rim; g.beginPath(); g.arc(C.x, C.y, KC.RIM + 70, 0, TAU); g.fill();
  for (let i = 0; i < 520; i++) { const a = rnd() * TAU, r = KC.RO + 10 + rnd() * (KC.RIM - KC.RO + 20), x = C.x + Math.cos(a) * r, y = C.y + Math.sin(a) * r; g.fillStyle = ['#2c2822', '#4f4839', '#36312a'][i % 3]; g.beginPath(); g.ellipse(x, y, 3 + rnd() * 12, 2 + rnd() * 6, rnd() * 3, 0, TAU); g.fill(); }
  // terraces, darker the deeper they go
  kGround(g, KC.RT, KC.RO, '#4d4535', 1500, 31);
  kGround(g, KC.RI, KC.RT - 24, '#40392c', 1000, 32);
  kGround(g, KC.RF, KC.RI, '#2c2720', 500, 33);
  kGround(g, 0, KC.RF - 16, '#34302b', 900, 34);
  kStep(g, KC.RT, 24, rnd);
  kStep(g, KC.RF, 16, rnd);
  // the floor glitters: kythite grit everywhere the Oskai have dug
  for (let i = 0; i < 1400; i++) { const a = rnd() * TAU, r = Math.sqrt(rnd()) * (KC.RF - 24), x = C.x + Math.cos(a) * r, y = C.y + Math.sin(a) * r; g.fillStyle = i % 3 ? 'rgba(125,112,160,.35)' : 'rgba(190,178,230,.3)'; g.fillRect(x, y, 1.5 + rnd() * 2, 1.5 + rnd() * 2); }
  // the inner face: bare rock down to the floor, with the galleries in it
  g.save(); kRing(g, KC.RF, KC.RI); g.clip('evenodd');
  for (let i = 0; i < 700; i++) { const a = rnd() * TAU, r = KC.RF + rnd() * (KC.RI - KC.RF), x = C.x + Math.cos(a) * r, y = C.y + Math.sin(a) * r; g.fillStyle = ['#24201a', '#3a342a', '#1c1915'][i % 3]; g.beginPath(); g.ellipse(x, y, 2 + rnd() * 8, 2 + rnd() * 4, a, 0, TAU); g.fill(); }
  g.restore();
  // shade: the rim throws the north-west of the bowl into shadow
  const sh = g.createLinearGradient(C.x - KC.RO, C.y - KC.RO, C.x + KC.RO * 0.4, C.y + KC.RO * 0.4); sh.addColorStop(0, 'rgba(0,0,0,.3)'); sh.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = sh; g.beginPath(); g.arc(C.x, C.y, KC.RO, 0, TAU); g.fill();
  kStreets(g);
  // the crater floor: kythite seams, crystal outcrops, the old diggings
  kSeams(g, mulberry32(99), 0, 11);
  const dr = mulberry32(42);
  for (const [deg, R, r] of [[330, 160, 48], [120, 200, 42], [200, 130, 38], [40, 300, 44], [280, 320, 40]]) { const p = kAt(deg, R); kDig(g, p.x, p.y, r, kDeg(deg) + 1.2, dr); }
  for (const [deg, R, s, sd] of [[60, 150, 0.9, 1], [130, 300, 0.8, 2], [300, 200, 1, 3], [215, 330, 0.75, 4], [10, 330, 0.7, 5], [255, 80, 0.6, 6]]) { const p = kAt(deg, R); kCrystals(g, p.x, p.y, s, sd); }
  for (const p of KC_HEAPS) { g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.arc(p.x + 5, p.y + 6, 24, 0, TAU); g.fill(); g.fillStyle = '#4e4660'; g.beginPath(); g.arc(p.x, p.y, 24, 0, TAU); g.fill(); g.fillStyle = '#6d6386'; for (let k = 0; k < 14; k++) { const a = rnd() * TAU, d = rnd() * 18; g.beginPath(); g.arc(p.x + Math.cos(a) * d, p.y + Math.sin(a) * d, 2.5 + rnd() * 3, 0, TAU); g.fill(); } }
  for (const deg of [100, 340, 190]) { const p = kAt(deg, 120); g.save(); g.translate(p.x, p.y); g.rotate(kDeg(deg)); g.strokeStyle = '#4a3a26'; g.lineWidth = 3; g.strokeRect(-16, -16, 32, 32); g.beginPath(); g.moveTo(-16, -16); g.lineTo(16, 16); g.moveTo(16, -16); g.lineTo(-16, 16); g.stroke(); g.fillStyle = '#0d0b09'; g.beginPath(); g.arc(0, 0, 9, 0, TAU); g.fill(); g.restore(); }   // Oskai shaft frames
  for (const d of KC_GALL) kGallery(g, d);
  // the districts
  const hr = mulberry32(77);
  for (const o of KC_HOUSES) kHouse(g, o);
  g.fillStyle = '#58503f'; g.beginPath(); g.arc(KC_MARKET.x, KC_MARKET.y, 112, 0, TAU); g.fill();
  g.strokeStyle = 'rgba(30,26,20,.35)'; g.lineWidth = 1; for (let r = 30; r < 112; r += 22) { g.beginPath(); g.arc(KC_MARKET.x, KC_MARKET.y, r, 0, TAU); g.stroke(); }
  for (const s of KC_STALLS) kStall(g, s);
  drawFirePit(g, KC_MARKET.x - 10, KC_MARKET.y + 6, 12);
  for (const p of KC_PENS) kPen(g, p, hr);
  paintOutcrop(g, KC_SHRINE.x, KC_SHRINE.y, 0.45, { seed: 1777, shrine: true });
  g.save(); g.translate(KC_HALL.x, KC_HALL.y); g.rotate(kDeg(203) + Math.PI / 2); drawLonghouse(g, 0, 0, 76, 36); g.restore();
  kDrumStand(g, KC_DRUMS.x, KC_DRUMS.y);
  for (const [deg, R] of [[60, 770], [120, 790], [240, 760], [300, 790], [50, 600], [130, 610], [250, 540], [10, 530]]) { const p = kAt(deg, R); if (kStreetClear(p.x, p.y, 14) && !KC_HOUSES.some(o => hyp(o.x - p.x, o.y - p.y) < o.r + 16)) drawFirePit(g, p.x, p.y, 9); }
  // outside the wall: the farms on the slope below the gate
  for (const f of KC_FIELDS) kField(g, f);
  for (const [x, y, r] of KC_FARMS) drawHut(g, x, y, r, hr);
  g.strokeStyle = 'rgba(27,36,35,.8)'; g.lineWidth = 4; for (const x of [1135, 1265]) { g.beginPath(); g.moveTo(x, 2250); g.lineTo(x + (x < 1200 ? -10 : 10), 2690); g.stroke(); }   // irrigation ditches along the road
  drawLeanTo(g, 1290, 2640, 0.2);
  paintDZ(g, KC.DZ, KC.LANDER, 'DZ-14');
}
function kethraObst() {
  const o = [];
  for (const h of KC_HOUSES) {
    if (!h.stone) { o.push([h.x, h.y, h.r * 0.92]); continue; }
    const ux = Math.cos(h.a), uy = Math.sin(h.a), k = Math.max(0, h.w / 2 - h.h / 2);
    if (k < 6) o.push([h.x, h.y, h.w / 2]);
    else o.push([h.x + ux * k * 0.6, h.y + uy * k * 0.6, h.h / 2 + 3], [h.x - ux * k * 0.6, h.y - uy * k * 0.6, h.h / 2 + 3]);
  }
  for (const s of KC_STALLS) o.push([s.x, s.y, 9]);
  for (const p of KC_HEAPS) o.push([p.x, p.y, 22]);
  o.push([KC_HALL.x, KC_HALL.y, 34], [KC_HALL.x + Math.cos(kDeg(203) + Math.PI / 2) * 44, KC_HALL.y + Math.sin(kDeg(203) + Math.PI / 2) * 44, 26], [KC_HALL.x - Math.cos(kDeg(203) + Math.PI / 2) * 44, KC_HALL.y - Math.sin(kDeg(203) + Math.PI / 2) * 44, 26]);
  o.push([KC_DRUMS.x, KC_DRUMS.y, 31], [KC_SHRINE.x, KC_SHRINE.y, 32]);
  for (const [x, y, r] of KC_FARMS) o.push([x, y, r * 0.9]);
  o.push([KC.LANDER.x, KC.LANDER.y, 50]);
  return o;
}

// ---------- the mission ----------
MISSIONS.city = {
  id: 'city', type: 'Assault',
  title: () => 'Storm Kethra',
  lede: () => 'Kethra is the biggest Oskai city on Hesper, built in terraces down into a crater, and the crater floor is the richest kythite anyone has surveyed. A stone wall runs round the rim with towers on it. Inside, the upper terrace is houses, a market and the Thornback pens, and the lower terrace has the great hall and the shrine. A second wall at the foot of the terraces guards the stair down to the floor. Archers stand on the flat roofs. Break the rim wall, clear the terraces quarter by quarter, break the lower wall, take the floor and hold it while the crew lands. Whoever stays when it is over will work the mine.',
  objectives: () => ['Reach the foot of the crater wall', 'Breach the rim wall', 'Clear the terraces', 'Breach the lower wall', 'Take the crater floor', 'Hold the floor until the crew lands'],
  vars: () => ({ SITE: 'Kethra' }),
  lines: {
    start: [['DISPATCH', 'Kethra. The biggest city on Hesper, sitting on the biggest kythite seam anyone has ever seen. We take it street by street.'], ['MULE', 'That is a lot of wall.']],
    o1: [['{S}', 'At the foot of the crater wall. The gate is shut and the towers are manned.'], ['{S}', 'Crater wall ahead. Stone, not logs. This is going to take a while.']],
    breach: [['{S}', 'The wall is down on the {DIR} side!'], ['{S}', 'Breach on the {DIR} side. We are through!']],
    o2: [['DISPATCH', 'We are over the rim. The whole upper terrace is coming for you. Keep together.'], ['{S}', 'Here they come, every house at once!']],
    o3: [['DISPATCH', 'The terraces are ours. The lower wall is next, then the floor.'], ['{S}', 'Terrace is quiet. I can see the floor from here. It is all violet.']],
    o4: [['DISPATCH', 'The lower wall is open. Get down the stair and plant the beacon on the seam.'], ['{S}', 'Look at that floor. You could pave Scrapline Main with what is lying around down there.']],
    galleries: [['{S}', 'They are coming out of the galleries! The rock is full of holes!'], ['DISPATCH', 'Contacts all round the inner face. They had the galleries full.']],
    roofs: [['{S}', 'Archers on the roofs! Flat roofs, both sides of the street.'], ['MULE', 'Rooftops. I can see three of them from here.']],
    pens: [['{S}', 'Thornbacks out of the pens, west side!']],
    contested: [['DISPATCH', 'Clear the floor first. They are still on the seam.']],
    holdStart: [['ENGINEER', 'Beacon is live on the seam. Give us time to dig in.']],
    holdWave: [['{S}', 'More of them out of the {DIR} galleries!'], ['DISPATCH', 'Movement in the {DIR} galleries.'], ['{S}', 'They keep coming out of the {DIR} side of the rock!']],
    holdLast: [['DISPATCH', 'That is the last of them in the galleries. Hold on.'], ['{S}', 'Last push, out of the {DIR} galleries!']],
    reinf: [['{S}', 'Drums on the floor. Whatever is down there is coming up the stair.'], ['DISPATCH', 'Movement behind the lower wall. They are coming up to meet you.']],
    supply: [['DISPATCH', 'Supply drop going in behind you. Ammunition for the walker, grenades for the squads.'], ['DISPATCH', 'Kestrel tiltrotor overhead. Crate on the green smoke.']],
    supplyTaken: [['MULE', 'Fresh drums. That is better.'], ['MULE', 'Loaded up. Rockets too.']],
    win: [['ENGINEER', 'We are down and the hoists are going up. Kethra is ours.'], ['DISPATCH', 'The ones who stayed will work the seam. Kestrel wants numbers by morning.']],
    lose: [['DISPATCH', 'Fall back to the lander. Kethra holds.']],
    ambient: [['{S}', 'Market stalls. They were selling here this morning.'], ['MULE', 'Mind the rooftops. They like to shoot from up there.'], ['{S}', 'Whole city, and you can smell the bread. Strange day.'], ['DISPATCH', 'Kestrel surveyors are already asking about the floor. Keep moving.']],
  },
  map() {
    this.P = KC;
    const obst = kethraObst();
    return { w: 2400, h: 3200, seed: 1777, treeN: 210, brushN: 60,
      clear: [[KC.DZ.x, KC.DZ.y, 250, 'soil'], [1200, 2470, 300, 'camp']],
      roads: [{ pts: [[1200, 2150], [1195, 2400], [1212, 2660], [1200, 2900]], w: 46 }],
      trails: [[[KC_GATE_N.x, KC_GATE_N.y - 40], [1180, 120], [1200, -20]], [[KC.C.x - KC.RIM + 10, KC.C.y + 60], [120, 1300], [-20, 1280]], [[KC.C.x + KC.RIM - 10, KC.C.y - 60], [2280, 1190], [2420, 1210]]],
      streams: [{ pts: [[-40, 2700], [420, 2735], [800, 2700], [1200, 2725], [1600, 2695], [2000, 2735], [2440, 2705]], w: 64, bridges: [[1205, 2723]], fords: [[640, 2717], [1760, 2712]] }],
      brushF: [[1010, 2850, 46], [1420, 2860, 46], [760, 2560, 44], [1660, 2540, 44], [600, 2300, 44], [1800, 2290, 44]],
      noTree: (x, y, r) => kRad(x, y) < KC.RIM + 40 + r || (y > 2230 && y < 2690 && Math.abs(x - 1200) < 480 + r),
      obst, block: obst.map(([x, y, r]) => [x, y, r * 0.85]),
      paint: g => paintKethra(g) };
  },
  setup() {
    const C = KC.C;
    G.ms = { beacon: 0, contested: false, beaconOn: false, breachSaid: false, innerSaid: false, def: 0, def0: 1, reinf: false, roofSaid: false, pensSaid: false, queue: [], awake: [], wakeT: 0, galOut: false, floorT: 0, drops: [] };
    opsStart(KC.DZ);
    this.outer = addRing({ cx: C.x, cy: C.y, R: KC.RO, team: 'n', style: 'kstone', gates: [Math.PI / 2, -Math.PI / 2] });
    this.inner = addRing({ cx: C.x, cy: C.y, R: KC.RI, team: 'n', style: 'kstone', gates: [Math.PI / 2, -Math.PI / 2], hpMul: 0.9 });
    G.groups.towers = { breakAt: 0, fleeTo: 'edge', label: 'towers', n0: 0, broken: false };
    for (const d of [62, 118, 20, 160, 215, 325, 245, 295]) { const p = kAt(d, KC.RO); addTower(p.x, p.y, 'towers').kstone = true; }
    for (const d of [225, 315]) { const p = kAt(d, KC.RI); addTower(p.x, p.y, 'towers').kstone = true; }
    G.groups.roofs = { breakAt: 0, fleeTo: 'edge', label: 'roof archers', n0: 0, broken: false };
    for (const h of KC_HOUSES) if (h.roof) spawnNative('archer', h.x, h.y, 'roofs', { perch: true, stay: true, roof: true });
    const rnd = mulberry32(11), near = (P, n, kind, spread, ex) => { const o = []; for (let i = 0; i < n; i++) { for (let k = 0; k < 30; k++) { const a = rnd() * TAU, d = rnd() * spread, x = P.x + Math.cos(a) * d, y = P.y + Math.sin(a) * d; if (obstacles.some(q => hyp(q.x - x, q.y - y) < q.r + 8)) continue; o.push([kind, x, y, ex]); break; } } return o; };
    // outside: farmers in the fields, a watch at the bridge, the gate guard
    group('fields', { breakAt: 0.4, label: 'farmers' }, [...near({ x: 960, y: 2420 }, 3, 'spear', 70), ...near({ x: 1450, y: 2440 }, 3, 'spear', 70), ...near({ x: 1450, y: 2440 }, 1, 'archer', 60)]);
    group('watch', { breakAt: 0.4 }, [...near({ x: 1150, y: 2650 }, 3, 'spear', 40), ...near({ x: 1260, y: 2640 }, 2, 'archer', 30)]);
    addTower(1300, 2652, 'watch');
    group('gate', { breakAt: 0.35, drums: true, label: 'gate guard' }, [...near({ x: 1200, y: 2205 }, 5, 'spear', 60), ...near({ x: 1200, y: 2185 }, 3, 'archer', 70)]);
    // the upper terrace: the gate district, the market, the pens, the north quarter
    const g1 = kAt(90, 790), gM = KC_MARKET, gP = kAt(181, 772), gN = kAt(270, 780), gW = kAt(235, 775), gE = kAt(305, 775);
    group('upGate', { breakAt: 0.35, drums: true, label: 'gate district' }, [...near(g1, 5, 'spear', 60), ...near(g1, 2, 'archer', 70)]);
    group('market', { breakAt: 0.35, label: 'market' }, [...near(gM, 4, 'spear', 60), ...near(gM, 2, 'archer', 50)]);
    group('pens', { breakAt: 0.35, label: 'pen keepers' }, [...near(gP, 3, 'spear', 40), ...near(gP, 1, 'archer', 40), ['beast', KC_PENS[0].x, KC_PENS[0].y], ['beast', KC_PENS[1].x, KC_PENS[1].y]]);
    group('upNorth', { breakAt: 0.35, label: 'north quarter' }, [...near(gN, 4, 'spear', 60), ...near(gN, 2, 'archer', 50)]);
    group('upWest', { breakAt: 0.35 }, [...near(gW, 3, 'spear', 50), ...near(gW, 1, 'archer', 40)]);
    group('upEast', { breakAt: 0.35 }, [...near(gE, 3, 'spear', 50), ...near(gE, 1, 'archer', 40)]);
    // the lower terrace: the stair head, the hall, the shrine
    const l1 = kAt(90, 575), lH = kAt(218, 575), lS = kAt(255, 560);
    group('lowStair', { breakAt: 0.35, label: 'stair guard' }, [...near(l1, 4, 'spear', 50), ...near(kAt(80, 540), 2, 'archer', 30, { keep: this.inner })]);
    group('hall', { breakAt: 0.35, label: 'hall guard' }, [...near(lH, 3, 'spear', 50), ...near(lH, 2, 'archer', 40), ['beast', lH.x + 40, lH.y + 30]]);
    group('shrine', { breakAt: 0.35, label: 'shrine guard' }, [...near(lS, 3, 'spear', 50), ...near(lS, 1, 'archer', 40)]);
    // the floor, and the galleries full of fighters who wait for the drums
    group('floor', { breakAt: 0.3, label: 'floor guard' }, [...near(C, 6, 'spear', 170), ...near(C, 3, 'archer', 200), ['beast', C.x - 120, C.y - 60], ['beast', C.x + 110, C.y + 80]]);
    const gal = []; KC_GALL.forEach((d, i) => { if (d === 270 || d === 0 || d === 180 || d === 45 || d === 135 || d === 225 || d === 315) { const p = kAt(d, KC.RF - 12); gal.push([i % 3 === 1 ? 'archer' : 'spear', p.x, p.y]); } });
    group('galleries', { breakAt: 0.3, label: 'gallery fighters' }, gal);
  },
  start() { for (const l of this.lines.start) sayLine(l, 2); },
  // the terraces: everything between the two walls that can still fight
  countBand() { return G.ents.filter(e => isFoe(e) && kRad(e.x, e.y) > KC.RI + 12 && kRad(e.x, e.y) < KC.RO + 40).length + G.spawnQ.filter(q => q.gid === 'reinf').length; },
  nearestBand() {
    const sq = G.squads.find(alive), ref = G.mech && !G.mech.dead && !G.mech.absent ? G.mech : sq ? squadCenter(sq) : KC.FOOT;
    let best = null, bd = 1e9;
    for (const e of G.ents) if (isFoe(e) && kRad(e.x, e.y) > KC.RI + 12 && kRad(e.x, e.y) < KC.RO + 40) { const d = hyp(e.x - ref.x, e.y - ref.y); if (d < bd) { bd = d; best = e; } }
    return best;
  },
  onWallDown(e) {
    const ms = G.ms;
    if (e.ring === this.inner) { if (!ms.innerSaid) { ms.innerSaid = true; sayKey('breach', { DIR: compass(e.am) }, 3); } }
    else if (e.ring === this.outer && !ms.breachSaid) { ms.breachSaid = true; sayKey('breach', { DIR: compass(e.am) }, 3); }
  },
  update(dt) {
    const ms = G.ms, C = KC.C;
    if (G.obj === 0 && anyUnitNear(KC.FOOT, 160)) completeObj();
    if (G.obj === 1 && this.outer.segs.some(s => s.dead)) completeObj();
    if (G.obj === 2) {
      ms.def = this.countBand();
      // the quarters come for us one after another: the next one when the last is nearly beaten, or after a while anyway
      const busy = ms.awake.reduce((a, gid) => a + groupLeft(gid), 0);
      if (ms.queue.length && (busy <= 2 || G.t - ms.wakeT > 40)) this.wakeNext();
      if (ms.def <= Math.max(3, Math.round(ms.def0 * 0.08))) completeObj();
    }
    if (G.obj === 4 && !ms.galOut && (ms.beacon > 0.25 || G.t - ms.floorT > 22)) { ms.galOut = true; const p = KC.C; alertGroup('galleries', p.x, p.y); sayKey('galleries', {}, 3); sfx('drums'); }
    if (G.obj === 3 && this.inner.segs.some(s => s.dead)) completeObj();
    if (G.obj === 4 && beaconStep(ms, C, 70, dt, 40)) completeObj();
    if (G.obj === 5) holdStep();
    this.supplyStep();
    // a word about the roofs the first time a roof archer is seen, and the pens when a Thornback comes out
    if (!ms.roofSaid && G.ents.some(e => e.roof && e.seen && !e.dead)) { ms.roofSaid = true; sayKey('roofs', {}, 2); say('TIP', 'Archers on the flat roofs are hard to hit with rifles. Rockets, grenades and cannon shells bring them down.', 1); }
    if (!ms.pensSaid && G.ents.some(e => e.kind === 'beast' && e.group === 'pens' && e.alert && e.seen)) { ms.pensSaid = true; sayKey('pens', {}, 2); }
  },
  onObj(i) {
    const ms = G.ms, C = KC.C, here = () => { const m = G.mech && !G.mech.dead && !G.mech.absent ? G.mech : squadCenter(G.squads.find(alive) || G.squads[0]); return { x: m.x, y: m.y }; };
    if (i <= 4) sayKey('o' + i, {}, 2);
    if (i === 2) {
      // the city rises, one quarter at a time, starting with the gate district
      ms.queue = ['upGate', 'upWest', 'upEast', 'market', 'pens', 'upNorth', 'hall', 'shrine']; ms.awake = [];
      this.wakeNext(); sfx('drums'); ms.def0 = Math.max(1, this.countBand());
      const b = this.outer.segs.find(s => s.dead) || { am: Math.PI / 2 }; this.dropSupply(C.x + Math.cos(b.am) * (KC.RO - 95), C.y + Math.sin(b.am) * (KC.RO - 95));
    }
    if (i === 3) {
      // the floor guard hears the fighting and comes up the Great Stair to meet us at the lower wall
      alertGroup('floor', kAt(90, KC.RI + 40).x, kAt(90, KC.RI + 40).y); sayKey('reinf', {}, 2); sfx('drums');
      const s = kAt(90, KC.RS2 + 10); this.dropSupply(s.x, s.y);
    }
    if (i === 4) {
      const p = here();
      alertGroup('floor', C.x, C.y + 120); alertGroup('lowStair', p.x, p.y); ms.floorT = G.t;

    }
    if (i === 5) holdBegin(C, { T: 110, hp: 1600, label: 'CRATER FLOOR', waves: [{ at: 10, s: 6, a: 3, dirs: ['N', 'W'] }, { at: 45, s: 7, a: 3, b: 1, dirs: ['E', 'S'] }, { at: 80, s: 8, a: 4, b: 1, dirs: ['N', 'E', 'W'] }] });
  },
  // a supply drop: a Kestrel tiltrotor kicks a crate out over our people. The walker refills from it, squads take grenades.
  dropSupply(x, y) {
    let p = { x, y }; for (let k = 0; k < 30 && obstacles.some(q => hyp(q.x - p.x, q.y - p.y) < q.r + 24); k++) p = { x: x + rr(-70, 70), y: y + rr(-70, 70) };
    G.ms.drops.push({ x: p.x, y: p.y, t0: G.t, taken: false }); sayKey('supply', {}, 2); sfx('rocket', 0.5, p.x, p.y);
  },
  supplyStep() {
    for (const d of G.ms.drops) {
      if (d.taken || G.t - d.t0 < 2.4) continue;
      const m = G.mech;
      if (m && !m.dead && !m.absent && !m.downed && hyp(m.x - d.x, m.y - d.y) < 50) {
        d.taken = true; const add = 200; m.ammo += add; m.ammo0 += add; m.rockets += 2; m.over = false; m.heat = 0;
        for (const sq of G.squads) if (alive(sq) && !sq.veh && !sq.pony && hyp(squadCenter(sq).x - d.x, squadCenter(sq).y - d.y) < 220) sq.frags += 1;
        floatText(m, '+200 ROUNDS +2 SALVOS', '#8ab86e'); sfx('clank', 0.8, d.x, d.y); sayKey('supplyTaken', {}, 1);
      }
    }
  },
  drawExtra() {
    for (const d of G.ms.drops || []) {
      if (d.taken) continue;
      const k = clamp((G.t - d.t0) / 2.4, 0, 1), s = 1 + (1 - k) * 1.4;
      ctx.save(); ctx.translate(d.x, d.y);
      if (k < 1) { ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.arc(0, 0, 8 + k * 8, 0, TAU); ctx.fill(); ctx.translate(-30 * (1 - k), -60 * (1 - k)); ctx.scale(s, s); ctx.fillStyle = 'rgba(200,190,160,.7)'; ctx.beginPath(); ctx.arc(0, -4, 12, Math.PI, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(200,190,160,.6)'; ctx.lineWidth = 0.6; ctx.beginPath(); ctx.moveTo(-12, -4); ctx.lineTo(0, 6); ctx.lineTo(12, -4); ctx.stroke(); }
      else { const a = 0.25 + 0.2 * Math.sin(G.t * 5); ctx.fillStyle = `rgba(138,184,110,${a})`; ctx.beginPath(); ctx.arc(0, 0, 26, 0, TAU); ctx.fill(); if (Math.random() < 0.3) smoke(d.x + 10, d.y - 6, 3, 14, '120,170,100'); }
      ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.fillRect(-7, -5, 18, 16);
      ctx.fillStyle = '#4a4c45'; ctx.fillRect(-9, -8, 18, 16); hazard(ctx, -9, 4, 18, 4);
      ctx.strokeStyle = '#2b2c28'; ctx.lineWidth = 1; ctx.strokeRect(-9, -8, 18, 16);
      ctx.restore();
    }
  },
  // wake the nearest quarter of the upper terrace that is still asleep, and send it at our people
  wakeNext() {
    const ms = G.ms, sq = G.squads.find(alive), P = G.mech && !G.mech.dead && !G.mech.absent ? G.mech : sq ? squadCenter(sq) : KC.FOOT;
    let best = null, bd = 1e9;
    for (const gid of ms.queue) { if (ms.awake.length === 0 && gid !== 'upGate') continue; const list = G.ents.filter(e => e.group === gid && !e.dead); if (!list.length) continue; const d = hyp(list[0].x - P.x, list[0].y - P.y); if (d < bd) { bd = d; best = gid; } }
    if (!best) best = ms.queue[0];
    ms.queue = ms.queue.filter(g => g !== best); ms.awake.push(best); ms.wakeT = G.t;
    alertGroup(best, P.x + rr(-50, 50), P.y + rr(-50, 50));
  },
  // hold waves come out of the galleries in the inner face
  edgeAt(d) { const deg = { N: 270, E: 0, W: 180, S: 135 }[d] ?? 225; const p = kAt(deg, KC.RF - 18); return { x: p.x, y: p.y, j: 18 }; },
  onHit: holdHit,
  marker() {
    const C = KC.C;
    switch (G.obj) {
      case 0: return { x: KC.FOOT.x, y: KC.FOOT.y, r: 100, label: 'KETHRA' };
      case 1: return { x: KC_GATE_S.x, y: KC_GATE_S.y, r: 90, label: 'RIM WALL' };
      case 2: { const n = this.nearestBand(); return n ? { x: n.x, y: n.y, r: 70, label: 'TERRACES', search: G.ms.def <= 8 } : { x: kAt(90, 760).x, y: kAt(90, 760).y, r: 120, label: 'TERRACES' }; }
      case 3: return { x: kAt(90, KC.RI).x, y: kAt(90, KC.RI).y, r: 80, label: 'LOWER WALL' };
      case 4: return { x: C.x, y: C.y, r: 70, label: 'CRATER FLOOR', prog: G.ms.beacon };
      case 5: return holdMarker();
    }
    return null;
  },
  sub() {
    const ms = G.ms, weak = rg => rg.segs.reduce((m, s) => s.dead ? m : Math.min(m, s.hp / s.maxHp), 1);
    if (G.obj === 1) { const w = weak(this.outer); return { f: w, txt: `weakest rim wall ${Math.round(w * 100)}%` }; }
    if (G.obj === 2) return { f: clamp(ms.def / ms.def0, 0, 1), txt: `${ms.def} still fighting on the terraces` };
    if (G.obj === 3) { const w = weak(this.inner); return { f: w, txt: `weakest lower wall ${Math.round(w * 100)}%` }; }
    if (G.obj === 4) return beaconSub(ms);
    if (G.obj === 5) return holdSub();
    return null;
  },
  fail: holdFail,
  ledger(win) { return [['Claim grant', win ? CTX.site.grant : 0]]; },
  scout: () => [KC.FOOT, KC_GATE_S, KC.C],
};
RESULTS.city = (win, c, s) => {
  if (!win) return { t: 'Kethra still holds the crater. The claim stays open.', k: 'bad' };
  SAVE.sites[c.site] = freshSite(); SAVE.flags.kethra = true;
  return { t: `Kethra has fallen. The Oskai who stayed are cutting kythite in the crater for us now, under our guards: ${qty(s.res, s.out[1])} a night from tonight.`, k: 'good' };
};
siteDef('oc').claim = () => ({ type: 'ASSAULT', title: 'Storm Kethra', blurb: 'The biggest Oskai city on Hesper, built in terraces down into a crater that sits on the richest kythite on the survey. Break the rim wall, fight down through the terraces quarter by quarter and take the crater floor. The Oskai who stay will work the mine.', client: 'Oskai city', big: true });
INST.deep = { name: 'Crater mine', struct: 'pit head', up: 'Galleries', updesc: 'Put more Oskai crews into the old galleries, then sink a shaft through the crater floor.' };

// ---------- the crater mine (site kit 'deep'): Kethra after the fall ----------
// An open pit on the crater floor, a pit head with a hoist, and Oskai labourers carrying ore up the ramp to the
// stockpile while two of our guards watch from the rim. They stop and crouch when a fight comes close.
const KD = { pit: { x: 0, y: 30 }, pile: { x: 210, y: 60 }, camp: { x: -250, y: 50 } };
const KD_PATH = [[-30, 70], [20, 40], [70, 0], [130, -20], [180, 10], [205, 50], [180, 80], [120, 60], [60, 30], [0, 60]];
function kdPoint(t) {
  const P = KD_PATH, n = P.length, seg = [], tot = (() => { let s = 0; for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n], L = hyp(b[0] - a[0], b[1] - a[1]); seg.push(L); s += L; } return s; })();
  let d = ((t % 1) + 1) % 1 * tot;
  for (let i = 0; i < n; i++) { if (d <= seg[i]) { const a = P[i], b = P[(i + 1) % n], k = d / seg[i]; return { x: a[0] + (b[0] - a[0]) * k, y: a[1] + (b[1] - a[1]) * k, a: Math.atan2(b[1] - a[1], b[0] - a[0]), up: i < 5 }; } d -= seg[i]; }
  return { x: P[0][0], y: P[0][1], a: 0, up: true };
}
function drawLabourer(x, y, a, walk, load, crouch) {
  ctx.save(); ctx.translate(x, y); shadow(1.5, 2.5, 7.5, 6); ctx.rotate(a);
  if (!crouch) { const st = Math.sin(walk * 1.1) * 2.2; ctx.fillStyle = '#382819'; ctx.fillRect(-2 + st, -4.6, 4.5, 2.6); ctx.fillRect(-2 - st, 2, 4.5, 2.6); }
  // a wicker basket on the back, full of violet ore on the way up the ramp
  ctx.fillStyle = '#5a4630'; ctx.beginPath(); ctx.ellipse(-6.5, 0, 5, 5.6, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = 'rgba(30,22,14,.75)'; ctx.lineWidth = 0.8; for (let k = -4; k <= 4; k += 2.6) { ctx.beginPath(); ctx.moveTo(-11, k); ctx.lineTo(-2.5, k); ctx.stroke(); }
  if (load) { ctx.fillStyle = '#7d70a0'; for (const [dx, dy, r] of [[-7.5, -1.5, 2], [-5.5, 1.8, 1.8], [-8, 2, 1.5], [-5, -2.2, 1.4]]) { ctx.beginPath(); ctx.arc(dx, dy, r, 0, TAU); ctx.fill(); } }
  if (crouch) ctx.scale(0.88, 0.88);
  drawNativeBody();
  ctx.restore();
}
function drawGuard(x, y, a) {
  ctx.save(); ctx.translate(x, y); shadow(1.5, 2.5, 6.5, 5.5); ctx.rotate(a);
  ctx.strokeStyle = '#131410'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(1, 2.5); ctx.lineTo(12.5, 2.5); ctx.stroke();
  ctx.fillStyle = '#66624a'; ctx.beginPath(); ctx.ellipse(0, 0, 4.4, 5.8, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#474532'; rrect(ctx, -5.6, -3, 3, 6, 1); ctx.fill();
  ctx.fillStyle = '#4b5037'; ctx.beginPath(); ctx.arc(0.6, 0, 3.4, 0, TAU); ctx.fill();
  ctx.fillStyle = '#dcb24e'; ctx.fillRect(-0.3, -3.3, 1.8, 6.6);
  ctx.restore();
}
SITE_KITS.deep = {
  struct: { dx: 150, dy: -70, r: 38, hp: 2300 }, turrets: [[0, -205], [-215, 150], [235, 160]], sbR: 215, sbAngs: [-90, -140, -40, 180, 0, 115], floods: [[-200, -160], [200, -160], [-200, 170], [220, 170]], dirs: ['N', 'W', 'E', 'S'],
  terrain(spec) { spec.clear[0] = [KIT_B.x, KIT_B.y, 360, 'quarry']; spec.treeN = 150; spec.obst.push([KIT_B.x - 103, KIT_B.y - 105, 28], [KIT_B.x + KD.camp.x, KIT_B.y + KD.camp.y - 40, 20], [KIT_B.x + KD.camp.x + 40, KIT_B.y + KD.camp.y + 10, 18], [KIT_B.x + KD.pile.x + 30, KIT_B.y + KD.pile.y + 10, 24]); spec.block.push([KIT_B.x + KD.pile.x + 30, KIT_B.y + KD.pile.y + 10, 20]); },
  paint(g, B, st, ruins) {
    const P = { x: B.x + KD.pit.x, y: B.y + KD.pit.y }, rnd = mulberry32(1778);
    // the pit: benches stepping down to a violet floor
    for (let i = 0; i < 4; i++) { const w = 330 - i * 70, h = 230 - i * 50; g.fillStyle = ['#46413a', '#3f3a33', '#38332d', '#302c27'][i]; rrect(g, P.x - w / 2, P.y - h / 2, w, h, 40 - i * 7); g.fill(); g.strokeStyle = i % 2 ? 'rgba(160,150,128,.2)' : 'rgba(0,0,0,.35)'; g.lineWidth = 2; g.stroke(); }
    g.save(); rrect(g, P.x - 60, P.y - 45, 120, 90, 14); g.clip(); for (const [ax, ay, bx, by] of [[-55, -20, 50, 25], [-30, 40, 40, -38], [-50, 10, 10, -40]]) kVein(g, [[P.x + ax, P.y + ay], [P.x + (ax + bx) / 2 + 8, P.y + (ay + by) / 2 - 6], [P.x + bx, P.y + by]], 9, rnd); g.restore();
    for (const [dx, dy, s] of [[-20, -10, 0.45], [25, 15, 0.38], [-35, 25, 0.3]]) kCrystals(g, P.x + dx, P.y + dy, s, 40 + dx);
    // the ramp from the pit floor up to the stockpile
    g.strokeStyle = 'rgba(92,82,64,.8)'; g.lineWidth = 26; g.lineCap = 'round'; g.beginPath(); g.moveTo(B.x + KD_PATH[0][0], B.y + KD_PATH[0][1]); for (const [x, y] of KD_PATH.slice(1, 6)) g.lineTo(B.x + x, B.y + y); g.stroke(); g.lineCap = 'butt';
    // the stockpile: a violet heap on a log floor
    const S = { x: B.x + KD.pile.x + 30, y: B.y + KD.pile.y + 10 };
    g.fillStyle = '#4a3a26'; g.fillRect(S.x - 40, S.y - 28, 80, 56); g.strokeStyle = 'rgba(30,22,14,.7)'; g.lineWidth = 1; for (let x = S.x - 38; x < S.x + 40; x += 6) { g.beginPath(); g.moveTo(x, S.y - 28); g.lineTo(x, S.y + 28); g.stroke(); }
    g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(S.x + 5, S.y + 5, 30, 20, 0, 0, TAU); g.fill();
    g.fillStyle = '#4e4660'; g.beginPath(); g.ellipse(S.x, S.y, 30, 20, 0, 0, TAU); g.fill(); g.fillStyle = '#6d6386'; for (let k = 0; k < 20; k++) { const a = rnd() * TAU, d = Math.sqrt(rnd()) * 20; g.beginPath(); g.arc(S.x + Math.cos(a) * d * 1.4, S.y + Math.sin(a) * d, 2 + rnd() * 3, 0, TAU); g.fill(); }
    if (st.drill >= 2) { conveyor(g, B.x + 160, B.y - 40, S.x - 10, S.y - 26); stockpile(g, S.x + 70, S.y - 30, 22); }
    // the labour camp: Oskai huts inside a wire pen, our guard post at its gate
    const K = { x: B.x + KD.camp.x, y: B.y + KD.camp.y };
    g.strokeStyle = 'rgba(160,160,148,.5)'; g.lineWidth = 1; g.setLineDash([5, 3]); rrect(g, K.x - 85, K.y - 95, 170, 180, 8); g.stroke(); g.setLineDash([]);
    g.fillStyle = '#2b2c28'; for (let k = 0; k < 14; k++) { const t = k / 14, x = k < 4 ? K.x - 85 + t * 4 * 170 : k < 7 ? K.x + 85 : k < 11 ? K.x + 85 - (k - 7) / 4 * 170 : K.x - 85; const y = k < 4 ? K.y - 95 : k < 7 ? K.y - 95 + (k - 4) / 3 * 180 : k < 11 ? K.y + 85 : K.y + 85 - (k - 11) / 3 * 180; g.fillRect(x - 2, y - 2, 4, 4); }
    const hr = mulberry32(5);
    for (const [dx, dy] of [[0, -40], [40, 10], [-40, 20], [-10, 55]]) drawHut(g, K.x + dx, K.y + dy, dx === 0 && dy === -40 ? 20 : 18, hr);
    drawFirePit(g, K.x + 20, K.y - 5, 8);
    g.fillStyle = '#3e3a2e'; g.fillRect(K.x + 78, K.y - 18, 22, 36); hazard(g, K.x + 78, K.y + 14, 22, 4);
    roofG(g, B.x - 135, B.y - 125, 64, 40, ruins ? '#33342e' : '#55574d', 5, 'TALLY');
    g.fillStyle = 'rgba(220,178,78,.42)'; g.font = '17px "Saira Stencil One", Impact, sans-serif'; g.textAlign = 'left'; g.fillText('KETHRA DEEPS', P.x + 34, P.y + 156);
  },
  // V25: Kethra has its own layout (p25_s_oc.js), which draws the pit head and puts the labourers, crews and guards in
  // the site life system. This kit draw is only the fallback for a layout without its own drawStruct.
  draw(e) { drawHeadframe(e.x, e.y, G ? G.t : 0, e.lv, e.dead); },
};
