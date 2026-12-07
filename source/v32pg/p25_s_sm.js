// ================= Saltmarsh Cut: the black-sand dredge on the tidal cut =================
// A tidal cut runs east-west through the west marsh. The Jackals worked its black sand from the north bank with stolen
// Kestrel pumps; we threw them off it and kept the bank. The compound sits on firm ground above the mud flats and the
// fence runs along the top of the flats (it never stands in the water or the soft mud). The dredge barge works a pond
// cut into the sandy bank, behind a floating boom gate; at full strength a second barge works the bar out in the cut.
// A pontoon bridge carries the supply road over the cut from the marsh to the bridge gate. No natives were ever here:
// company crews do the work. What the Jackals left: a burnt barge shed, their skiffs hauled out on the bank, and their
// tags on the containers, painted over with ours.
const SML = { C: { x: 860, y: 700 }, BARGE: { x: 720, y: 798 }, BARGE2: { x: 440, y: 1020 }, PUMP: { x: 862, y: 748 }, BRIDGE: { x: 1120, y: 1010 },
  SHED: { x: 1010, y: 560 }, PILE: { x: 905, y: 566 }, CAMP: { x: 1136, y: 492 }, MESS: { x: 1180, y: 552 }, BSHED: { x: 950, y: 812 }, BURNT: { x: 1040, y: 832 },
  TOWER: { x: 566, y: 500 }, GEN: { x: 1062, y: 470 }, BAR: { x: 430, y: 1022 } };
const SML_CUT = [[-40, 1032], [240, 1014], [520, 1022], [780, 1006], [1040, 1016], [1300, 996], [1560, 1010], [1740, 1000]];
const SML_POND = [[630, 795], [782, 800]], SML_MOUTH = [[705, 846], [705, 948]];
const SML_ROAD = [[1150, 1830], [1146, 1600], [1126, 1380], [1120, 1200], [1120, 1010], [1120, 880], [1100, 822], [1046, 772], [990, 742]];
const smlWet = (x, y) => polyDist(x, y, SML_CUT) < 128;
const smlWater = (x, y) => polyDist(x, y, SML_CUT) < 82 || polyDist(x, y, SML_POND) < 54 || polyDist(x, y, SML_MOUTH) < 28;
const SML_FENCE = { cx: SML.C.x, cy: SML.C.y, Rf: landFence(SML.C.x, SML.C.y, a => { const c = Math.cos(a), s = Math.sin(a); return 1 / Math.sqrt((c / 480) ** 2 + (s / 360) ** 2); }, smlWet, { back: 8, rmin: 120 }), gates: [0.59, -Math.PI / 2, Math.PI + 0.1] };
const SML_PONDS = [[540, 560, 1], [660, 560, 1], [780, 560, 1], [540, 672, 2]];
const SML_TANKS = [[1206, 640, 1], [1268, 700, 1], [1206, 724, 3]];
const SML_POOLS = [[380, 1300, 80, 34], [620, 1420, 96, 40], [300, 1580, 70, 30], [880, 1330, 60, 26], [1350, 1400, 100, 42], [1520, 1250, 70, 30], [960, 1600, 80, 32], [560, 1700, 64, 26], [1440, 1660, 76, 30], [220, 1220, 60, 24], [740, 1240, 44, 20], [1580, 1520, 54, 24]];
const SML_CREEKS = [[[620, 1382], [600, 1300], [560, 1210], [580, 1150]], [[1350, 1360], [1380, 1260], [1400, 1150]], [[300, 1552], [270, 1400], [250, 1250], [270, 1150]], [[880, 1306], [860, 1220], [870, 1150]], [[1520, 1222], [1540, 1150]]];
const SML_TRUCK = [[1160, 1830], [1150, 1600], [1130, 1380], [1124, 1200], [1122, 1010], [1122, 884], [1104, 826], [1064, 776], [1052, 700], [1046, 646], [1000, 690], [1030, 760], [1098, 830], [1116, 884], [1116, 1010], [1118, 1200], [1124, 1380], [1144, 1600], [1150, 1830]];
const SML_SKIFF = [[792, 764], [804, 792], [770, 826], [714, 846], [706, 900], [700, 968], [620, 1004], [520, 1030], [360, 1034], [470, 1010], [620, 994], [698, 950], [708, 880], [740, 840], [790, 800]];
const SML_SKIFF2 = [[1740, 994], [1560, 1004], [1400, 990], [1200, 1004]];
const smlMarsh = (x, y) => y > 1110 && y < 1790;
// ---------- Saltmarsh art ----------
// the cut at low water: the channel winds between wide grey-brown mud flats (wider on the marsh side), with tide
// lines, runnels, a few mud banks showing in the channel, and reeds where the flats meet firm ground
function smlCutSamples() {
  const P = SML_CUT, out = []; let acc = 0;
  for (let i = 1; i < P.length; i++) {
    const [ax, ay] = P[i - 1], [bx, by] = P[i], L = hyp(bx - ax, by - ay), tx = (bx - ax) / L, ty = (by - ay) / L;
    for (let d = 0; d < L; d += 10) out.push({ x: ax + tx * d, y: ay + ty * d, nx: -ty, ny: tx, s: acc + d });
    acc += L;
  }
  return out;
}
const smlNz = (s, k) => Math.sin(s * 0.011 + k) * 0.6 + Math.sin(s * 0.027 + k * 2.1) * 0.3 + Math.sin(s * 0.061 + k * 3.7) * 0.1;
function smlBand(S, f0, f1) { const L = S.map(p => [p.x + p.nx * f0(p), p.y + p.ny * f0(p)]), R = S.map(p => [p.x + p.nx * f1(p), p.y + p.ny * f1(p)]).reverse(); return L.concat(R); }
function smlPaintCut(g) {
  const rnd = mulberry32(3319), S = smlCutSamples();
  // offsets: negative is the north (compound) bank, positive the marsh side
  const wN = p => -(80 + smlNz(p.s, 1) * 7), wS = p => 80 + smlNz(p.s, 2) * 7;
  const fN = p => -(118 + smlNz(p.s, 3) * 10), fS = p => 168 + smlNz(p.s, 4) * 34;
  g.fillStyle = 'rgba(44,40,30,.55)'; polyPath(g, smlBand(S, p => fN(p) - 22, p => fS(p) + 26)); g.fill();
  g.fillStyle = '#3d382b'; polyPath(g, smlBand(S, fN, fS)); g.fill();
  // the flats get wetter and darker toward the water; the tide lines are left by each ebb
  g.fillStyle = '#353126'; polyPath(g, smlBand(S, p => fN(p) * 0.86 + wN(p) * 0.14, p => fS(p) * 0.7 + wS(p) * 0.3)); g.fill();
  g.fillStyle = '#2d2a22'; polyPath(g, smlBand(S, p => wN(p) - 12, p => wS(p) + 16)); g.fill();
  g.lineWidth = 1.2;
  for (const [side, k, al] of [[-1, 0.82, 0.2], [1, 0.82, 0.2], [1, 0.62, 0.16], [1, 0.42, 0.14], [-1, 0.55, 0.14]]) {
    g.strokeStyle = `rgba(178,168,136,${al})`; g.setLineDash([18, 7]); g.beginPath();
    S.forEach((p, i) => { const o = side < 0 ? fN(p) * k + wN(p) * (1 - k) : fS(p) * k + wS(p) * (1 - k), px = p.x + p.nx * o, py = p.y + p.ny * o; i ? g.lineTo(px, py) : g.moveTo(px, py); }); g.stroke();
  }
  g.setLineDash([]);
  // mud texture: pocks, worm casts, shell grit
  for (let i = 0; i < 3200; i++) {
    const p = S[(rnd() * S.length) | 0], side = rnd() < 0.35 ? -1 : 1, o = side < 0 ? wN(p) + (fN(p) - wN(p)) * rnd() : wS(p) + (fS(p) - wS(p)) * rnd(), x = p.x + p.nx * o + (rnd() - 0.5) * 8, y = p.y + p.ny * o;
    g.fillStyle = rnd() < 0.5 ? 'rgba(22,20,16,.4)' : rnd() < 0.8 ? 'rgba(110,100,78,.25)' : 'rgba(190,184,160,.25)'; g.fillRect(x, y, 1.3 + rnd() * 1.6, 1.2 + rnd() * 1.2);
  }
  // runnels draining across the flats into the channel
  g.lineCap = 'round';
  for (let i = 0; i < 46; i++) {
    const p = S[(rnd() * S.length) | 0], side = rnd() < 0.35 ? -1 : 1; if (Math.abs(p.x - SML.BRIDGE.x) < 40 || Math.abs(p.x - 705) < 50) continue;
    let o = side < 0 ? fN(p) * 0.9 : fS(p) * 0.92, x = p.x + p.nx * o, y = p.y + p.ny * o; const end = side < 0 ? wN(p) : wS(p);
    g.strokeStyle = 'rgba(26,32,30,.75)'; g.lineWidth = 1.6 + rnd() * 1.6; g.beginPath(); g.moveTo(x, y);
    const n = 6; for (let k = 1; k <= n; k++) { const oo = o + (end - o) * k / n; x = p.x + p.nx * oo + Math.sin(k * 1.7 + i) * 6; y = p.y + p.ny * oo; g.lineTo(x, y); }
    g.stroke();
  }
  // the water
  g.fillStyle = '#1c2422'; polyPath(g, smlBand(S, wN, wS)); g.fill();
  g.fillStyle = '#1f2927'; polyPath(g, smlBand(S, p => wN(p) * 0.62, p => wS(p) * 0.62)); g.fill();
  g.fillStyle = '#222e2c'; polyPath(g, smlBand(S, p => -26 + smlNz(p.s, 5) * 8, p => 22 + smlNz(p.s, 6) * 8)); g.fill();
  // a wet sheen along the water's edge
  g.lineWidth = 2;
  for (const side of [-1, 1]) { g.strokeStyle = 'rgba(150,165,150,.13)'; g.beginPath(); S.forEach((p, i) => { const o = side < 0 ? wN(p) - 2 : wS(p) + 2, px = p.x + p.nx * o, py = p.y + p.ny * o; i ? g.lineTo(px, py) : g.moveTo(px, py); }); g.stroke(); }
  // mud banks showing at low water
  for (const [sx, o, l, w] of [[300, 40, 70, 12], [980, -36, 60, 10], [1440, 30, 90, 14], [1640, -30, 50, 9]]) {
    const p = S.reduce((b, q) => Math.abs(q.x - sx) < Math.abs(b.x - sx) ? q : b, S[0]), cx = p.x + p.nx * o, cy = p.y + p.ny * o, a = Math.atan2(p.nx, -p.ny);
    g.fillStyle = 'rgba(150,165,150,.1)'; g.beginPath(); g.ellipse(cx, cy, l + 6, w + 4, a, 0, TAU); g.fill();
    g.fillStyle = '#2f2b22'; g.beginPath(); g.ellipse(cx, cy, l, w, a, 0, TAU); g.fill();
    g.fillStyle = '#3a3529'; g.beginPath(); g.ellipse(cx - 2, cy - 1, l * 0.7, w * 0.5, a, 0, TAU); g.fill();
  }
  // ripples
  g.strokeStyle = 'rgba(150,170,160,.09)'; g.lineWidth = 1;
  for (let i = 0; i < 300; i++) { const p = S[(rnd() * S.length) | 0], o = (rnd() - 0.5) * 130, x = p.x + p.nx * o, y = p.y + p.ny * o; g.beginPath(); g.moveTo(x - 7, y); g.quadraticCurveTo(x, y - 1.5, x + 7, y); g.stroke(); }
  // reeds where the flats meet the marsh grass (the compound bank was cleared)
  S.forEach((p, i) => {
    if (i % 2) return;
    for (const side of [-1, 1]) {
      const o = side < 0 ? fN(p) - 8 : fS(p) + 6, x = p.x + p.nx * o, y = p.y + p.ny * o;
      if (side < 0 && insideFence(SML_FENCE, x, y, -30)) continue; if (Math.abs(x - SML.BRIDGE.x) < 40) continue;
      if (rnd() < (side < 0 ? 0.5 : 0.85)) paintReeds(g, x + (rnd() - 0.5) * 14, y, 7 + (rnd() * 9 | 0), (p.s * 3 + side) | 0);
    }
  });
}
// the marsh south of the cut: an olive cast, standing pools, creeks draining to the cut, reed tufts and tussocks
function smlPaintMarsh(g) {
  const rnd = mulberry32(3321);
  { const gr = g.createLinearGradient(0, 1100, 0, 1800); gr.addColorStop(0, 'rgba(60,66,40,0)'); gr.addColorStop(0.1, 'rgba(60,66,40,.34)'); gr.addColorStop(1, 'rgba(60,66,40,.28)'); g.fillStyle = gr; g.fillRect(0, 1100, 1700, 700); }
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
  for (const c of SML_CREEKS) { pathSmooth(g, c); g.strokeStyle = 'rgba(44,41,31,.85)'; g.lineWidth = 16; g.stroke(); g.strokeStyle = '#1b2423'; g.lineWidth = 8; g.stroke(); }
  g.restore();
  for (const [x, y, rx, ry] of SML_POOLS) {
    g.fillStyle = 'rgba(44,41,31,.8)'; g.beginPath(); g.ellipse(x, y, rx + 12, ry + 9, 0.1, 0, TAU); g.fill();
    g.fillStyle = '#1c2524'; g.beginPath(); g.ellipse(x, y, rx, ry, 0.1, 0, TAU); g.fill();
    g.fillStyle = 'rgba(150,170,160,.08)'; g.beginPath(); g.ellipse(x - rx * 0.3, y - ry * 0.3, rx * 0.4, ry * 0.15, 0.1, 0, TAU); g.fill();
    for (let k = 0; k < 5; k++) { const a = rnd() * TAU; paintReeds(g, x + Math.cos(a) * (rx + 8), y + Math.sin(a) * (ry + 6), 6, (x + k * 13) | 0); }
  }
  g.lineWidth = 1.2;
  for (let i = 0; i < 2400; i++) {
    const x = rnd() * 1700, y = 1150 + rnd() * 640; if (polyDist(x, y, SML_ROAD) < 30) continue;
    g.strokeStyle = rnd() < 0.5 ? 'rgba(118,122,70,.5)' : 'rgba(80,88,52,.55)'; g.lineWidth = 1 + rnd(); const L = 6 + rnd() * 8;
    for (let k = 0; k < 4; k++) { const a = -Math.PI / 2 + (rnd() - 0.5) * 1.1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L); g.stroke(); }
  }
}
// a pontoon bridge: a plank deck on rows of rusty floats, chained, with ramps down onto the flats at each end
function smlPontoonBridge(g, x, y0, y1, ruins) {
  const w = 40, L = y1 - y0;
  g.save(); g.translate(x, y0);
  g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(-w / 2 + 6, 6, w, L);
  // floats under the water span
  for (let y = 60; y < L - 60; y += 22) for (const s of [-1, 1]) { g.fillStyle = ruins ? '#2a2620' : '#6a4a2e'; rrect(g, s * (w / 2 + 3) - 7, y - 8, 14, 17, 5); g.fill(); g.fillStyle = 'rgba(255,255,255,.1)'; g.fillRect(s * (w / 2 + 3) - 5, y - 7, 3, 14); }
  // deck
  g.fillStyle = ruins ? '#2a241b' : '#55462f'; g.fillRect(-w / 2, 0, w, L);
  g.strokeStyle = 'rgba(30,22,14,.75)'; g.lineWidth = 1.1; for (let y = 4; y < L; y += 6) { g.beginPath(); g.moveTo(-w / 2, y); g.lineTo(w / 2, y); g.stroke(); }
  // section joints and chains, kerbs
  g.strokeStyle = '#1d1e1b'; g.lineWidth = 2.4; for (let y = 64; y < L - 50; y += 44) { g.beginPath(); g.moveTo(-w / 2 - 2, y); g.lineTo(w / 2 + 2, y); g.stroke(); }
  g.fillStyle = '#3a3b36'; g.fillRect(-w / 2 - 2, 0, 4, L); g.fillRect(w / 2 - 2, 0, 4, L);
  // ramps at the ends
  for (const [yy, d] of [[0, 1], [L, -1]]) { g.fillStyle = ruins ? '#262219' : '#4a4c45'; g.fillRect(-w / 2 - 2, yy - (d < 0 ? 26 : 0), w + 4, 26); g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 1; for (let k = 4; k < 26; k += 4) { g.beginPath(); g.moveTo(-w / 2, yy + d * k); g.lineTo(w / 2, yy + d * k); g.stroke(); } hazard(g, -w / 2 - 2, yy - (d < 0 ? 4 : 0), w + 4, 4); }
  g.restore();
}
// a floating boom across the pond mouth (the water gate): a row of orange buoys on a cable between two piled heads
function smlBoom(g, ax, ay, bx, by, ruins) {
  const L = hyp(bx - ax, by - ay), a = Math.atan2(by - ay, bx - ax);
  g.save(); g.translate(ax, ay); g.rotate(a);
  g.strokeStyle = '#1d1e1b'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(L / 2, 6, L, 0); g.stroke();
  if (!ruins) for (let k = 8; k < L - 4; k += 11) { const yy = Math.sin(k / L * Math.PI) * 4.5; g.fillStyle = '#c8682a'; g.beginPath(); g.ellipse(k, yy, 4.5, 3.2, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.22)'; g.fillRect(k - 3, yy - 2.5, 2, 2); }
  for (const xx of [0, L]) { g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.arc(xx + 3, 4, 8, 0, TAU); g.fill(); g.fillStyle = '#3d2f1f'; for (const [dx, dy] of [[-4, -4], [4, -4], [-4, 4], [4, 4]]) { g.beginPath(); g.arc(xx + dx, dy, 3, 0, TAU); g.fill(); } g.fillStyle = '#5a4a32'; g.fillRect(xx - 6, -6, 12, 12); }
  g.restore();
}
// a store tank up on a pile platform (the bank floods at spring tides)
function smlStiltTank(g, x, y, r, o) {
  o = o || {};
  g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x - r - 4, y - r + 2, r * 2 + 16, r * 2 + 12);
  g.fillStyle = '#2e2416'; for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, -1.15], [0, 1.15], [-1.15, 0], [1.15, 0]]) { g.beginPath(); g.arc(x + dx * (r + 2), y + dy * (r + 2), 3.4, 0, TAU); g.fill(); }
  g.fillStyle = o.ruins ? '#2a241b' : '#55462f'; g.fillRect(x - r - 5, y - r - 5, r * 2 + 10, r * 2 + 10);
  g.strokeStyle = 'rgba(30,22,14,.7)'; g.lineWidth = 1; for (let k = -r - 5; k < r + 5; k += 5) { g.beginPath(); g.moveTo(x + k, y - r - 5); g.lineTo(x + k, y + r + 5); g.stroke(); }
  paintStoreTank(g, x, y, r, { ruins: o.ruins, band: '#8a6a2a', label: o.label, light: '#8e9187', dark: '#474a43' });
  // the ladder up from the boardwalk
  if (!o.ruins) { g.strokeStyle = '#6a6c63'; g.lineWidth = 1.2; for (const s of [-3, 3]) { g.beginPath(); g.moveTo(x + r + 5, y + s); g.lineTo(x + r + 18, y + s); g.stroke(); } for (let k = r + 7; k < r + 18; k += 3) { g.beginPath(); g.moveTo(x + k, y - 3); g.lineTo(x + k, y + 3); g.stroke(); } }
}
// a boardwalk on piles over the soft ground: pairs of piles, a plank deck, a hand-line on one side
function smlCatwalk(g, pts, w, ruins) {
  w = w || 14;
  for (let i = 1; i < pts.length; i++) {
    const [ax, ay] = pts[i - 1], [bx, by] = pts[i], L = hyp(bx - ax, by - ay), a = Math.atan2(by - ay, bx - ax);
    g.save(); g.translate(ax, ay); g.rotate(a);
    g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(3, -w / 2 + 5, L, w);
    g.fillStyle = '#2e2416'; for (let k = 6; k < L; k += 22) for (const s of [-1, 1]) { g.beginPath(); g.arc(k, s * (w / 2 + 1.5), 2.6, 0, TAU); g.fill(); }
    g.fillStyle = ruins ? '#2a241b' : '#5a4a32'; g.fillRect(-1, -w / 2, L + 2, w);
    g.strokeStyle = 'rgba(30,22,14,.7)'; g.lineWidth = 1; for (let k = 3; k < L; k += 5) { g.beginPath(); g.moveTo(k, -w / 2); g.lineTo(k, w / 2); g.stroke(); }
    if (!ruins) { g.strokeStyle = 'rgba(190,180,150,.35)'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(0, -w / 2 - 1); g.lineTo(L, -w / 2 - 1); g.stroke(); }
    g.restore();
  }
}
// a Jackal skiff hauled out and turned over on the bank
function smlSkiffHauled(g, x, y, a, burnt) {
  g.save(); g.translate(x, y); g.rotate(a);
  g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(4, 5, 22, 8.5, 0, 0, TAU); g.fill();
  g.fillStyle = burnt ? '#2a2a26' : '#5c625e'; g.beginPath(); g.moveTo(20, 0); g.quadraticCurveTo(11, -8.5, -15, -8); g.lineTo(-16, 8); g.quadraticCurveTo(11, 8.5, 20, 0); g.fill();
  g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = 1; g.beginPath(); g.moveTo(19, 0); g.lineTo(-15, 0); g.stroke();
  if (!burnt) { g.fillStyle = '#7a2a20'; g.fillRect(-8, -6, 5, 4); g.fillStyle = 'rgba(30,30,26,.7)'; g.fillRect(-9, -7, 8, 6); g.fillStyle = 'rgba(220,178,78,.5)'; g.font = '4px "Saira Stencil One", Impact, sans-serif'; g.textAlign = 'center'; g.fillText('SCR', -5, -2.5); }
  for (const s of [-1, 1]) { g.fillStyle = '#4a3a26'; g.fillRect(-6 + s * 8, -11, 3, 22); }
  g.restore();
}
// a shipping container with a Jackal skull tag painted over by our grey and our stencil
function smlTaggedBox(g, x, y, a, col) {
  g.save(); g.translate(x, y); g.rotate(a);
  g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(-27, -9, 60, 24);
  g.fillStyle = col; g.fillRect(-30, -12, 60, 24);
  g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 1; for (let k = -27; k < 30; k += 4) { g.beginPath(); g.moveTo(k, -12); g.lineTo(k, 12); g.stroke(); }
  // what's left of their red skull, under a square of our grey
  g.fillStyle = 'rgba(160,50,36,.7)'; g.beginPath(); g.arc(-4, 0, 9, 0, TAU); g.fill();
  g.fillStyle = '#5a5c55'; g.fillRect(-12, -9, 26, 18); g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(-12, -9, 26, 3);
  g.fillStyle = 'rgba(220,178,78,.6)'; g.font = '5px "Saira Stencil One", Impact, sans-serif'; g.textAlign = 'center'; g.fillText('SCRAPLINE', 1, 2);
  g.restore();
}
// the old Jackal barge shed, burnt out: a scorched slab, a few blackened posts, roof sheets fallen in
function smlBurntShed(g, x, y, w, h, a, seed) {
  const rnd = mulberry32(seed || 7);
  g.save(); g.translate(x, y); g.rotate(a);
  const gr = g.createRadialGradient(0, 0, 4, 0, 0, w * 0.7); gr.addColorStop(0, 'rgba(12,10,8,.75)'); gr.addColorStop(1, 'rgba(12,10,8,0)'); g.fillStyle = gr; g.beginPath(); g.ellipse(0, 0, w * 0.7, h * 0.9, 0, 0, TAU); g.fill();
  g.fillStyle = '#211f1b'; g.fillRect(-w / 2, -h / 2, w, h);
  for (let i = 0; i < 9; i++) { g.save(); g.translate(-w / 2 + rnd() * w, -h / 2 + rnd() * h); g.rotate(rnd() * 3); g.fillStyle = rnd() < 0.5 ? '#3a3b36' : '#2a2b27'; g.fillRect(-9, -3, 14 + rnd() * 12, 5); g.restore(); }
  g.fillStyle = '#16120e'; for (const [px, py] of [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, -1], [0, 1]]) { g.beginPath(); g.arc(px * w / 2, py * h / 2, 3, 0, TAU); g.fill(); }
  g.restore();
}
defSite('sm', {
  w: 1700, h: 1800, treeN: 170, brushN: 64,
  B: SML.C, fence: SML_FENCE,
  struct: { x: SML.BARGE.x, y: SML.BARGE.y, r: 36, hp: 1900 },
  drawStruct(e) { const t = G ? G.t : 0; drawDredge(e.x, e.y, Math.PI, t, e.dead); if (e.lv >= 3) drawDredge(SML.BARGE2.x, SML.BARGE2.y, -0.06, t + 1.3, e.dead); },
  // slot 0 (always built) covers the dredge pond and the boom from the bank; then the west gate, then the east side and the bridge gate
  turrets: [[826, 858], [468, 688], [1262, 800]],
  covers: [{ x: 694, y: 412, a: -Math.PI / 2 - 0.3 }, { x: 1004, y: 404, a: -Math.PI / 2 + 0.3 }, { x: 462, y: 612, a: Math.PI }, { x: 1290, y: 600, a: 0 }, { x: 866, y: 874, a: Math.PI / 2 }],
  floods: [[612, 470], [1000, 470], [500, 768], [1196, 800], [770, 900]],
  dirs: ['N', 'W', 'E', 'S'],
  edges: { N: [[600, -24, 140], [870, -24, 160], [1150, -24, 140]], W: [[-24, 560, 110], [-24, 760, 90]], E: [[1724, 560, 110], [1724, 760, 90]], S: [[600, 1824, 160], [1000, 1824, 160], [1400, 1824, 140]] },
  mech: [900, 680, -Math.PI / 2], hold: [860, 520], healR: 230,
  retake: { dz: { x: 1146, y: 1576 }, lander: { x: 1250, y: 1636 }, mech: [1146, 1500], squad: [1146, 1552], road: { x: 1122, y: 1250 }, wall: { x: 1120, y: 900 }, R: 420,
    ambush: [[['spear', 1000, 1380], ['spear', 1020, 1404], ['spear', 990, 1410], ['archer', 1030, 1370]], [['spear', 1260, 1330], ['archer', 1280, 1350], ['archer', 1250, 1360]]],
    occ: [[700, 640], [860, 620], [980, 700], [900, 500], [620, 690], [1060, 560], [800, 700], [1150, 620], [1010, 770]], occA: [[860, 420], [540, 480], [1230, 600], [1010, 870], [560, 800]] },
  tour: { mech: [920, 720, -Math.PI / 2], squad: [880, 660], pts: [[860, 600], [600, 470], [1000, 470], [1150, 600], [1060, 760], [520, 720], [760, 680], [1080, 700]] },
  view: { x: 870, y: 690, w: 1040 },
  noTree: noTreeFence(SML_FENCE, 50, (x, y, r) => polyDist(x, y, SML_CUT) < 215 + r || (smlMarsh(x, y) && ((x * 7 + y * 3) | 0) % 97 > 7) || SML_POOLS.some(([px, py, rx, ry]) => hyp((x - px) / (rx + r + 10), (y - py) / (ry + r + 10)) < 1)),
  base(spec, mode, st) {
    spec.noTree = this.noTree;
    spec.streams.push({ pts: SML_CUT, w: 160, fords: [], bridges: [[SML.BRIDGE.x, SML.BRIDGE.y]] }, { pts: SML_POND, w: 104, fords: [] }, { pts: SML_MOUTH, w: 54, fords: [] });
    spec.roads.push({ pts: SML_ROAD, w: 36 });
    spec.trails.push([[860, 352], [836, 160], [880, -20]], [[386, 740], [200, 700], [-20, 730]], [[1330, 640], [1500, 600], [1720, 630]]);
    spec.brushF.push([330, 420, 46], [1400, 420, 46], [240, 820, 44], [1480, 820, 44], [700, 220, 42], [1080, 230, 42], [420, 1240, 50], [1300, 1260, 46], [820, 1480, 44], [1500, 1560, 44]);
    const lv = st.drill || 1;
    for (const [x, y, l] of SML_TANKS) if (l <= lv) { spec.obst.push([x, y, 30]); spec.block.push([x, y, 26]); }
    spec.obst.push([SML.SHED.x, SML.SHED.y, 30], [SML.PILE.x, SML.PILE.y, 24], [SML.CAMP.x, SML.CAMP.y, 26], [SML.PUMP.x, SML.PUMP.y, 20], [SML.BSHED.x, SML.BSHED.y, 30], [SML.TOWER.x, SML.TOWER.y, 14], [SML.GEN.x, SML.GEN.y, 14], [SML.MESS.x, SML.MESS.y, 22], [1162, 572, 14]);
  },
  paint(g, st, ruins) {
    const lv = st.drill || 1;
    smlPaintMarsh(g);
    paintClearing(g, SML_FENCE, { seed: 331, out: 80, stumps: 26, skip: (x, y) => polyDist(x, y, SML_CUT) < 150 });
    smlPaintCut(g);
    // firm ground inside: the yard by the bridge gate, packed sand and shell, churned by the trucks
    paintGravel(g, [[972, 700], [1030, 620], [1100, 600], [1150, 680], [1130, 800], [1150, 870], [1090, 874], [1040, 800]], { col: 'rgba(80,74,60,.9)', seed: 332 });
    paintRuts(g, [[1120, 900], [1104, 830], [1060, 778], [1050, 700], [1046, 640]], 28, 0.42);
    paintRuts(g, [[1046, 646], [1000, 690], [1030, 760], [1098, 830]], 22, 0.35);
    paintMud(g, 1080, 850, 50, 22, 9); paintMud(g, 610, 720, 40, 18, 10); paintMud(g, 860, 850, 60, 20, 11);
    // the dredge pond cut into the sandy bank, and its mouth through the flats to the cut
    g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
    for (const [P, w] of [[SML_POND, 104], [SML_MOUTH, 54]]) { polyPath(g, P, false); g.strokeStyle = 'rgba(44,38,28,.95)'; g.lineWidth = w + 26; g.stroke(); }
    for (const [P, w] of [[SML_POND, 104], [SML_MOUTH, 54]]) { polyPath(g, P, false); g.strokeStyle = '#3e372b'; g.lineWidth = w + 12; g.stroke(); }
    for (const [P, w] of [[SML_POND, 104], [SML_MOUTH, 54]]) { polyPath(g, P, false); g.strokeStyle = ruins ? '#1f1d18' : '#1a2220'; g.lineWidth = w; g.stroke(); }
    polyPath(g, SML_POND, false); g.strokeStyle = ruins ? '#24211b' : '#1e2725'; g.lineWidth = 60; g.stroke();
    g.restore();
    // the working face on the pond's west end: wet black sand slumping into the water
    for (let i = 0; i < 160; i++) { const a = Math.PI / 2 + (i / 160) * Math.PI, r = 52 + (i % 7), x = SML_POND[0][0] + Math.cos(a) * r, y = SML_POND[0][1] + Math.sin(a) * r; g.fillStyle = i % 3 ? 'rgba(30,29,34,.7)' : 'rgba(80,78,88,.45)'; g.fillRect(x - 2, y - 2, 3, 3); }
    // the wharf along the pond's north edge, and the pump house on its east end
    paintWharf(g, 640, 790, 724, 20);
    paintHut(g, SML.PUMP.x, SML.PUMP.y, 50, 36, 0, { col: '#55574d', label: 'PUMP', ruins, rust: true });
    if (!ruins) paintFloatLine(g, [[SML.BARGE.x + 40, SML.BARGE.y], [790, 790], [826, 772], [838, 760]]);
    // settling ponds on the bank: the slurry settles, the water runs back to the cut, the sand is dug out dry
    for (const [x, y, l] of SML_PONDS) if (l <= lv || ruins) paintPond(g, x, y, 108, 70, { water: l <= lv && !ruins ? (x === 540 && y === 560 ? '#2e2c30' : '#2a2a2c') : '#262219', berm: '#4c4436', ruins: ruins || l > lv, sheen: 'rgba(150,150,170,.14)' });
    if (!ruins) {
      // pond 1 is drained: dried black sand being dug out, a plank ramp down into it
      g.fillStyle = 'rgba(40,38,44,.9)'; rrect(g, 494, 532, 92, 56, 7); g.fill();
      for (let i = 0; i < 90; i++) { g.fillStyle = i % 2 ? 'rgba(90,88,100,.35)' : 'rgba(18,17,20,.5)'; g.fillRect(496 + (i * 37) % 88, 534 + (i * 23) % 52, 2, 2); }
      g.fillStyle = '#5a4a32'; g.fillRect(578, 552, 18, 10); g.strokeStyle = 'rgba(30,22,14,.7)'; g.lineWidth = 1; for (let k = 580; k < 596; k += 4) { g.beginPath(); g.moveTo(k, 552); g.lineTo(k, 562); g.stroke(); }
      // the slurry header along the ponds, with drop pipes
      paintPipe(g, [[862, 728], [862, 610], [480, 610]], 5);
      for (const x of [540, 660, 780]) paintPipe(g, [[x, 610], [x, 594]], 3.5);
      if (lv >= 2) paintPipe(g, [[480, 610], [480, 672], [494, 672]], 4, { step: 40 });
      // the overflow ditch back to the cut
      g.strokeStyle = '#1b2321'; g.lineWidth = 5; g.beginPath(); g.moveTo(600, 676); g.quadraticCurveTo(596, 720, 610, 744); g.stroke();
    }
    // catwalks on piles over the soft bank inside the wire, from the pond mouth to the bridge gate, and between the ponds
    smlCatwalk(g, [[760, 862], [900, 866], [1040, 870], [1090, 860]], 14, ruins);
    smlCatwalk(g, [[600, 600], [600, 520]], 10, ruins); smlCatwalk(g, [[720, 600], [720, 520]], 10, ruins);
    // the floating boom across the pond mouth
    smlBoom(g, 676, 878, 736, 878, ruins);
    // the black sand: dried heaps by the bagging shed, the conveyor up into it, sacks on pallets
    bbConeHeap(g, SML.PILE.x, SML.PILE.y, 24, BBL_SAND, 61, { drop: true });
    bbConeHeap(g, SML.PILE.x - 30, SML.PILE.y + 32, 17, BBL_SAND, 62);
    if (lv >= 2) bbConeHeap(g, SML.PILE.x + 10, SML.PILE.y - 44, 15, BBL_SAND, 63, { tarp: true });
    paintHut(g, SML.SHED.x, SML.SHED.y, 72, 46, 0.03, { col: '#5a5c50', label: 'BAGGING', ruins });
    conveyor(g, SML.PILE.x + 22, SML.PILE.y - 4, SML.SHED.x - 34, SML.SHED.y - 2);
    if (!ruins) withCtx(g, () => { drawProp({ k: 'pallets', x: 1058, y: 616 }); drawProp({ k: 'pallets', x: 1090, y: 600 }); });
    // the fuel tanks on their pile platforms, the bund wall and the fuel line to the pump house
    for (const [x, y, l] of SML_TANKS) if (l <= lv || ruins) smlStiltTank(g, x, y, 24, { ruins: ruins || l > lv, label: 'FUEL' });
    if (!ruins) paintPipe(g, [[1182, 640], [1100, 700], [960, 720], [886, 742]], 3, { step: 40 });
    paintSign(g, 1236, 760, 'FUEL · NO NAKED FLAMES', -0.04);
    // the barge sheds: ours, rebuilt on the Jackals' slab, and theirs, still burnt out
    paintHut(g, SML.BSHED.x, SML.BSHED.y, 92, 50, -0.05, { col: '#5f6152', label: 'BARGE SHED', ruins, rust: true, door: 'l' });
    if (!ruins) { g.fillStyle = 'rgba(200,196,170,.18)'; g.fillRect(SML.BSHED.x - 20, SML.BSHED.y - 25, 16, 22); g.fillRect(SML.BSHED.x + 18, SML.BSHED.y - 25, 12, 22); }
    smlBurntShed(g, SML.BURNT.x, SML.BURNT.y, 70, 40, 0.06, 77);
    smlSkiffHauled(g, 870, 820, 0.3, ruins); smlSkiffHauled(g, 840, 836, 0.4, true);
    // the camp: a bunkhouse up on piles, the mess tent, the generator, water, the radio mast, the latrine
    smlStiltTank(g, 1222, 508, 14, { ruins });
    for (const [dx, dy] of [[-48, -24], [48, -24], [-48, 24], [48, 24], [0, -24], [0, 24]]) { g.fillStyle = '#2e2416'; g.beginPath(); g.arc(SML.CAMP.x + dx + 4, SML.CAMP.y + dy + 4, 3.4, 0, TAU); g.fill(); }
    paintHut(g, SML.CAMP.x, SML.CAMP.y, 96, 42, 0, { col: '#5f6152', label: 'BUNKS', ruins, rust: true });
    paintTent(g, SML.MESS.x, SML.MESS.y, 60, 40, 0.04, '#5a5a44', ruins);
    if (!ruins) for (const [x, y] of [[1124, 552], [1136, 578]]) { g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(x - 12, y - 3, 28, 9); g.fillStyle = '#5a4a32'; g.fillRect(x - 14, y - 5, 28, 8); }
    paintGen(g, SML.GEN.x, SML.GEN.y, 0, ruins); paintDrums(g, SML.GEN.x - 44, SML.GEN.y + 6, 6, 331, '#5a5c46');
    paintMast(g, 1270, 540, 30);
    if (!ruins) withCtx(g, () => { drawProp({ k: 'loo', x: 1250, y: 610 }); drawJeep(1180, 620, 2.6); });
    if (!ruins) paintWashLine(g, 1106, 506, 1150, 512, 333);
    // the Jackals' containers, their skull painted over with our grey and stencil
    smlTaggedBox(g, 1164, 580, 1.45, '#3f5a5a'); smlTaggedBox(g, 980, 650, 0.05, '#7a3a2a');
    // the watchtower over the north-west corner, crates and drums
    paintWatchtower(g, SML.TOWER.x, SML.TOWER.y, 1, ruins);
    paintCrates(g, 960, 690, 5, 334); paintCrates(g, 826, 652, 4, 335); paintDrums(g, 912, 760, 5, 336, '#6a5a3a'); paintDrums(g, 646, 690, 4, 337);
    // the north yard: the workshop where the skiffs and pumps get fixed, a skiff up on trestles, spare pontoons and
    // floating-line sections, timber for the catwalks
    withCtx(g, () => { quonset(722, 448, 124, 50, ruins ? '#33342e' : '#5a5d55'); if (!ruins) { drawProp({ k: 'lumber', x: 906, y: 452 }); drawProp({ k: 'tires', x: 642, y: 486 }); } });
    paintStencil(g, 'WORKSHOP', 722, 450, 10, 0, 'rgba(220,178,78,.45)');
    if (!ruins) { for (const dx of [-12, 12]) { g.fillStyle = '#3a2e1e'; g.fillRect(812 + dx - 2, 460, 4, 22); } smlSkiffHauled(g, 812, 470, 0, false); }
    for (let r0 = 0; r0 < 2; r0++) for (let k = 0; k < 5; k++) { const px = 600 + k * 15 + r0 * 7, py = 420 + r0 * 16; g.fillStyle = 'rgba(0,0,0,.3)'; rrect(g, px - 5, py - 4, 14, 13, 4); g.fill(); g.fillStyle = ruins ? '#2a2620' : '#6a4a2e'; rrect(g, px - 7, py - 7, 14, 13, 4); g.fill(); g.fillStyle = 'rgba(255,255,255,.1)'; g.fillRect(px - 5, py - 6, 3, 10); }
    if (!ruins) for (let k = 0; k < 4; k++) { g.fillStyle = 'rgba(0,0,0,.3)'; rrect(g, 958 + 3, 404 + k * 9 + 3, 46, 7, 3); g.fill(); g.fillStyle = '#2b2c28'; rrect(g, 958, 404 + k * 9, 46, 7, 3); g.fill(); for (let j = 0; j < 4; j++) { g.fillStyle = '#b8642a'; rrect(g, 962 + j * 11, 403 + k * 9, 6, 9, 2); g.fill(); } }
    // bagged sand on pallets by the bank, waiting for the truck, and the A-frame for lifting skiffs out
    if (!ruins) withCtx(g, () => { drawProp({ k: 'pallets', x: 1170, y: 828 }); drawProp({ k: 'pallets', x: 1204, y: 846 }); });
    { const x = 1236, y = 832; g.strokeStyle = ruins ? '#2a2016' : '#5a4630'; g.lineWidth = 4; g.beginPath(); g.moveTo(x - 16, y - 12); g.lineTo(x + 4, y + 22); g.moveTo(x + 16, y - 12); g.lineTo(x + 4, y + 22); g.moveTo(x - 16, y - 12); g.lineTo(x + 16, y - 12); g.stroke(); if (!ruins) { g.strokeStyle = 'rgba(190,180,150,.5)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y - 12); g.lineTo(x + 4, y + 24); g.stroke(); } }
    // the dewatering pump between the ponds and the pond, its hose to the overflow ditch
    paintGen(g, 620, 706, 0.1, ruins); if (!ruins) withCtx(g, () => drawProp({ k: 'drums', x: 668, y: 620 }));
    // footpaths
    paintFootpath(g, [[1110, 500], [1060, 530], [1020, 590]], 9); paintFootpath(g, [[860, 640], [880, 600], [900, 590]], 8); paintFootpath(g, [[780, 680], [820, 700], [860, 724]], 8);
    paintFootpath(g, [[600, 520], [600, 470], [660, 440], [860, 400]], 9); paintFootpath(g, [[500, 520], [560, 470]], 7);
    // the sand bar out in the cut, with its marker poles, and the pontoon bridge
    paintSandBar(g, SML.BAR.x, SML.BAR.y, 110, 28, 3318);
    if (!ruins && lv >= 3) paintFloatLine(g, [[SML.BARGE2.x + 44, SML.BARGE2.y - 6], [560, 1000], [660, 984], [700, 950], [705, 880], [700, 840], [690, 820]]);
    smlPontoonBridge(g, SML.BRIDGE.x, 872, 1150, ruins);
    paintSign(g, 1188, 1176, 'SALTMARSH CUT · SCRAPLINE MINING', -0.02);
    paintSign(g, 760, 902, 'BOOM GATE', 0);
    if (ruins) { const rnd = mulberry32(3399); for (let i = 0; i < 12; i++) paintBurntHut(g, 540 + rnd() * 700, 440 + rnd() * 380, 10 + rnd() * 14, 600 + i); }
  },
  live(t, st) {
    drawSmokeWisp(SML.MESS.x + 26, SML.MESS.y - 8, t, 0); drawPennant(1272, 538, t);
    // the cutter stirs the pond: slick rings drift off it; the boom buoys bob
    for (let k = 0; k < 3; k++) { const r = 10 + ((t * 9 + k * 12) % 34); ctx.strokeStyle = `rgba(140,150,150,${0.18 * (1 - r / 44)})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(SML.BARGE.x - 82, SML.BARGE.y, r * 1.2, r * 0.7, 0, 0, TAU); ctx.stroke(); }
    if ((st && st.drill || 1) >= 3) for (let k = 0; k < 3; k++) { const r = 10 + ((t * 8 + k * 12) % 34); ctx.strokeStyle = `rgba(140,150,150,${0.16 * (1 - r / 44)})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(SML.BARGE2.x + 80, SML.BARGE2.y, r * 1.3, r * 0.6, 0, 0, TAU); ctx.stroke(); }
  },
  life: {
    threatR: 470, shelters: [[SML.CAMP.x, SML.CAMP.y + 30], [SML.BSHED.x - 50, SML.BSHED.y], [SML.SHED.x, SML.SHED.y + 28], [SML.PUMP.x - 30, SML.PUMP.y]],
    actors: [
      // on the barge: the dredgemaster at the winch, a deckhand minding the ladder
      { k: 'crew', at: [SML.BARGE.x + 14, SML.BARGE.y + 2, Math.PI], act: 'wrench', col: '#a0602c' },
      { k: 'crew', at: [SML.BARGE.x - 24, SML.BARGE.y - 18, Math.PI / 2], act: 'rope', col: '#7d6a4e', hat: '#c9c2ad' },
      { k: 'crew', at: [SML.PUMP.x - 8, SML.PUMP.y - 26, Math.PI / 2], act: 'wrench', col: '#5d6e7a', hat: '#c9c2ad', hideIn: true },
      // the sand gang: two digging out the drained pond, two barrowing sand to the heap, one feeding the conveyor
      { k: 'crew', at: [520, 552, 0.3], act: 'shovel', col: '#8a5a2c' }, { k: 'crew', at: [556, 566, Math.PI - 0.4], act: 'shovel', col: '#7d6a4e' },
      { k: 'crew', path: [[586, 556], [600, 600], [700, 618], [860, 606], [884, 588]], v: 16, carry: 'sand', load: 'out', stops: { 0: [3, 'idle'], 4: [3, 'idle', 0] }, col: '#a0602c' },
      { k: 'crew', path: [[586, 556], [600, 600], [700, 618], [860, 606], [884, 588]], v: 16, carry: 'sand', load: 'out', stops: { 0: [3, 'idle'], 4: [3, 'idle', 0] }, ph: 0.5, col: '#8a5a2c' },
      { k: 'crew', at: [930, 600, -2.2], act: 'shovel', col: '#a0602c', lv: 2 },
      // bagging: one filling sacks inside, one stacking them on the pallets
      { k: 'crew', path: [[1046, 584], [1060, 606], [1080, 600]], v: 12, carry: 'sack', load: 'out', stops: { 0: [5, 'idle'], 2: [3, 'idle'] }, col: '#7d6a4e' },
      // the foreman walking the ponds with his board
      { k: 'crew', path: [[480, 520], [840, 520], [840, 620], [480, 620]], loop: true, v: 13, stops: { 0: [6, 'tally', 1.2], 2: [6, 'tally', -1.8] }, col: '#8a5a2c' },
      // the barge shed: a welder patching a hull plate, a hand coiling line on the wharf
      { k: 'crew', at: [SML.BSHED.x - 6, SML.BSHED.y + 32, -Math.PI / 2], act: 'weld', col: '#5d6e7a', hat: '#c9c2ad' },
      { k: 'crew', at: [690, 718, Math.PI / 2], act: 'rope', col: '#a0602c' },
      { k: 'crew', path: [[770, 862], [900, 866], [1040, 870], [1088, 860]], v: 15, stops: { 0: [8, 'idle', Math.PI / 2], 3: [6, 'tally', Math.PI / 2] }, col: '#8a5a2c' },
      // the tank farm gauger
      { k: 'crew', path: [[1160, 620], [1250, 640], [1300, 700], [1250, 760], [1170, 740]], loop: true, v: 12, stops: { 1: [5, 'tally'], 3: [5, 'tally'] }, col: '#5d6e7a', hat: '#c9c2ad', lv: 1 },
      // camp: the cook, two at the table, a mechanic under the jeep
      { k: 'crew', at: [SML.MESS.x + 24, SML.MESS.y - 6, Math.PI], act: 'cook', col: '#c9c2ad', hat: '#c9c2ad', hideIn: true },
      { k: 'crew', at: [1124, 546, Math.PI / 2], act: 'sit', col: '#7d6a4e', hat: '#6a6c63' }, { k: 'crew', at: [1138, 584, -Math.PI / 2], act: 'sit', col: '#5d6e7a', hat: '#6a6c63' },
      { k: 'crew', at: [1170, 640, -0.5], act: 'wrench', col: '#a0602c', hideIn: true },
      // guards: the north gate, the bridge gate, the boom, the tower, one walking the wire
      { k: 'guard', at: [826, 384, -Math.PI / 2], act: 'watch' },
      { k: 'guard', at: [1084, 856, Math.PI / 2 - 0.4], act: 'watch' },
      { k: 'guard', at: [654, 858, Math.PI / 2 + 0.3], act: 'watch' },
      { k: 'guard', at: [SML.TOWER.x, SML.TOWER.y, -2.4], act: 'watch' },
      { k: 'guard', path: [[470, 640], [560, 450], [860, 380], [1150, 420], [1300, 560], [1290, 760]], v: 14, stops: { 2: [6, 'watch', -Math.PI / 2], 5: [6, 'watch', 0.3] } },
    ],
    vehicles: [
      { k: 'truck', tk: 'flat', path: SML_TRUCK, loop: true, v: 40, stops: { 9: [14] }, ph: 0.3 },
      { k: 'skiff', path: SML_SKIFF, loop: true, v: 28, stops: { 0: [12], 8: [8] }, smooth: 1 },
      { k: 'skiff', path: SML_SKIFF2, v: 24, stops: { 0: [6], 3: [10] }, smooth: 1, ph: 0.4 },
    ],
  },
});
