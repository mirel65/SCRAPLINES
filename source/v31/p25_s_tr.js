// ================= Thornback Rise: the stronghold, levelled =================
// The walled Oskai stronghold on the rise is gone: the temple hall over the starglass is a burnt ring of post holes,
// the carved posts that stood round the crystal lie where they fell, and the old village is rings of ash. What is left
// is the outcrop, the palisade along the brow of the rise (ours now, scrap plate once the fence is upgraded) and the
// old watchtowers on it, where our guards stand. Saw gantries run across the starglass on rails; the cut glass goes
// to the sorting shed by the south gate, the slabs out on sledges. The Thornback corral on the east side is wired
// over and kept as the labour pen for the Oskai who work the outcrop.
const TRL = { C: { x: 760, y: 770 }, P: { x: 760, y: 720 }, TEMPLE: { x: 760, y: 528 }, PEN: { x: 990, y: 770 }, SHED: { x: 930, y: 930 }, SLABS: { x: 640, y: 905 },
  CAMP: { x: 548, y: 902 }, MESS: { x: 590, y: 990 }, GEN: { x: 590, y: 812 }, TANK: { x: 488, y: 980 }, DUST: { x: 560, y: 690 } };
const TRL_FENCE = { cx: TRL.C.x, cy: TRL.C.y, Rf: ovalFence(352, 322, [[3, 0.05, 0.4], [5, 0.025, 1.9], [2, 0.035, 2.6], [7, 0.012, 0.3]]), gates: [Math.PI / 2, -Math.PI / 2] };
const TRL_ROAD = [[752, 1780], [742, 1520], [772, 1320], [760, 1180], [760, 1060]];
// the old Oskai towers on the wall: just inside it, flanking the gates and on the shoulders of the rise
const TRL_TOWERS = [Math.PI / 2 - 0.34, Math.PI / 2 + 0.34, 0.06, Math.PI - 0.06, -Math.PI / 2 + 0.56, -Math.PI / 2 - 0.56].map(a => { const r = fenceAt(TRL_FENCE, a) - 46; return [TRL.C.x + Math.cos(a) * r, TRL.C.y + Math.sin(a) * r]; });
// the burnt village: hut rings where the stronghold's houses stood (some under our buildings now)
const TRL_ASH = [[520, 600, 17], [585, 558, 16], [655, 600, 15], [880, 575, 16], [940, 625, 17], [470, 752, 15], [505, 820, 16], [1005, 600, 15], [870, 1035, 15], [610, 1050, 14], [700, 610, 14], [1055, 900, 14]];
const TRL_PEN = (() => { const o = []; for (let i = 0; i < 14; i++) { const a = i / 14 * TAU + Math.PI + 0.22; o.push([TRL.PEN.x + Math.cos(a) * 74, TRL.PEN.y + Math.sin(a) * 70]); } return o; })();
const TRL_PEN_HUTS = [[1012, 732, 15], [1030, 800, 14], [968, 812, 13]];
const TRL_TRUCK = [[790, 1800], [778, 1520], [770, 1320], [768, 1160], [772, 1080], [800, 1010], [870, 985], [930, 985], [992, 992], [1040, 1020], [1000, 1050], [900, 1045], [820, 1060], [756, 1110], [748, 1300], [752, 1800]];
// the starglass slabs go out on a sledge: three Oskai on the rope, one of ours walking beside it
const TRL_SLED = lifeResolve({ vehicles: [{ k: 'sled', path: [[690, 790], [672, 846], [640, 880], [640, 905]], v: 9, stops: { 0: [12], 3: [10] } }] }, {}).vehicles[0];
function trlRails(g, P, vert, ruins) {
  g.save(); g.translate(P.x, P.y); if (vert) g.rotate(Math.PI / 2);
  for (const s of [-1, 1]) {
    g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(-150, s * 46 - 1, 304, 8);
    g.fillStyle = '#3a2e1e'; for (let x = -146; x < 150; x += 13) g.fillRect(x, s * 46 - 7, 5, 14);
    g.fillStyle = ruins ? '#262722' : '#2b2c28'; g.fillRect(-150, s * 46 - 3, 300, 6); g.fillStyle = ruins ? '#33342e' : '#6a6c63'; g.fillRect(-150, s * 46 - 1.5, 300, 3);
  }
  g.fillStyle = '#4a4c45'; for (const x of [-158, 150]) for (const s of [-1, 1]) g.fillRect(x, s * 46 - 7, 10, 14);
  if (!ruins) for (const x of [-160, 160]) { g.fillStyle = '#c8b24e'; g.fillRect(x - 2, -50, 4, 100); hazard(g, x - 4, -54, 8, 8); }
  g.restore();
}
// the burnt temple hall: a ring of post stumps round a charred floor, the roof beams fallen across it
function trlTemple(g, x, y, w, h) {
  const rnd = mulberry32(6631);
  const gr = g.createRadialGradient(x, y, 4, x, y, w * 1.25); gr.addColorStop(0, 'rgba(10,9,7,.8)'); gr.addColorStop(0.6, 'rgba(22,19,15,.6)'); gr.addColorStop(1, 'rgba(22,19,15,0)');
  g.fillStyle = gr; g.beginPath(); g.ellipse(x, y, w * 1.25, h * 1.5, 0, 0, TAU); g.fill();
  g.fillStyle = '#1c1915'; g.beginPath(); g.ellipse(x, y, w, h, 0, 0, TAU); g.fill();
  for (let i = 0; i < 26; i++) { const a = i / 26 * TAU, px = x + Math.cos(a) * w * 0.97, py = y + Math.sin(a) * h * 0.97; g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.arc(px + 1.5, py + 2, 3.4, 0, TAU); g.fill(); g.fillStyle = rnd() < 0.3 ? '#3a2c1c' : '#241c13'; g.beginPath(); g.arc(px, py, 3, 0, TAU); g.fill(); }
  g.lineCap = 'round';
  for (let i = 0; i < 9; i++) { const a = (rnd() - 0.5) * 0.9 + (i % 2 ? Math.PI / 2 : 0), L = 26 + rnd() * 40, cx = x + (rnd() - 0.5) * w * 1.2, cy = y + (rnd() - 0.5) * h; g.strokeStyle = rnd() < 0.5 ? '#2a1f14' : '#3a2a1a'; g.lineWidth = 3 + rnd() * 3; g.beginPath(); g.moveTo(cx - Math.cos(a) * L / 2, cy - Math.sin(a) * L / 2); g.lineTo(cx + Math.cos(a) * L / 2, cy + Math.sin(a) * L / 2); g.stroke(); }
  g.lineCap = 'butt';
  g.fillStyle = 'rgba(150,140,120,.18)'; for (let i = 0; i < 60; i++) { const a = rnd() * TAU, d = Math.sqrt(rnd()); g.fillRect(x + Math.cos(a) * d * w, y + Math.sin(a) * d * h, 2, 1.5); }
  // the ridge pole's two end posts, still standing, charred
  for (const s of [-1, 1]) { g.fillStyle = '#2a1f14'; g.beginPath(); g.arc(x + s * w * 0.86, y, 5, 0, TAU); g.fill(); g.fillStyle = 'rgba(200,190,160,.3)'; g.beginPath(); g.arc(x + s * w * 0.86, y, 2, 0, TAU); g.fill(); }
}
// a carved post that stood round the starglass, lying where it was pulled down
function trlFallenPost(g, x, y, a, L) {
  g.save(); g.translate(x, y); g.rotate(a);
  g.fillStyle = 'rgba(0,0,0,.35)'; rrect(g, -L / 2 + 3, -3, L, 10, 4); g.fill();
  g.fillStyle = '#5a4630'; rrect(g, -L / 2, -5, L, 10, 5); g.fill();
  g.fillStyle = '#3a2c1c'; g.beginPath(); g.arc(-L / 2 + 2, 0, 5.5, 0, TAU); g.fill();
  g.strokeStyle = '#c9a678'; g.lineWidth = 1.2; for (let k = -L / 2 + 10; k < L / 2 - 4; k += 7) { g.beginPath(); g.moveTo(k, -4); g.lineTo(k + 3, 0); g.lineTo(k, 4); g.stroke(); }
  g.fillStyle = '#d9c49a'; g.fillRect(L / 2 - 6, -2, 4, 4);
  g.restore();
}
// cut starglass slabs laid on timber dunnage, waiting for the sledge
function trlSlabs(g, x, y, n, a, seed) {
  const rnd = mulberry32(seed || 5);
  g.save(); g.translate(x, y); g.rotate(a || 0);
  g.fillStyle = '#4a3a26'; for (const dy of [-10, 10]) g.fillRect(-n * 9 - 6, dy - 2, n * 18 + 12, 4);
  for (let i = 0; i < n; i++) {
    const sx = -n * 9 + i * 18 + 9, w = 13 + rnd() * 3, h = 24 + rnd() * 6;
    g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(sx - w / 2 + 3, -h / 2 + 4, w, h);
    g.fillStyle = '#4d7672'; g.fillRect(sx - w / 2, -h / 2, w, h);
    g.fillStyle = '#7fb0a6'; g.fillRect(sx - w / 2, -h / 2, w, 4);
    g.fillStyle = 'rgba(220,245,238,.5)'; g.fillRect(sx - w / 2 + 2, -h / 2 + 6, 2, h - 9);
    g.strokeStyle = 'rgba(20,40,38,.6)'; g.lineWidth = 0.8; g.strokeRect(sx - w / 2, -h / 2, w, h);
  }
  g.restore();
}
// a heap of glass dust and chips swept off the cuts: lumpy, grey, glinting
function trlDust(g, x, y, r, seed) {
  const rnd = mulberry32(seed || 3);
  g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(x + 5, y + 6, r * 1.1, r * 0.8, 0, 0, TAU); g.fill();
  for (let k = 0; k < 6; k++) { const a = rnd() * TAU, d = rnd() * r * 0.4, rr0 = r * (0.5 + rnd() * 0.35); g.fillStyle = ['#585f5c', '#4e5553', '#626a66'][k % 3]; g.beginPath(); g.ellipse(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.7, rr0, rr0 * 0.75, rnd() * 3, 0, TAU); g.fill(); }
  g.strokeStyle = 'rgba(20,24,22,.35)'; g.lineWidth = 1; for (let i = 0; i < 10; i++) { const a = rnd() * TAU; g.beginPath(); g.moveTo(x + Math.cos(a) * r * 0.25, y + Math.sin(a) * r * 0.2); g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.75); g.stroke(); }
  for (let i = 0; i < r * 3; i++) { const a = rnd() * TAU, d = Math.sqrt(rnd()) * r * 0.9; g.fillStyle = rnd() < 0.3 ? 'rgba(170,220,208,.55)' : 'rgba(130,140,136,.4)'; g.fillRect(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.75, 1.4, 1.4); }
}
// a sorting table under an awning: glass laid out by grade
function trlTable(g, x, y, a) {
  g.save(); g.translate(x, y); g.rotate(a || 0);
  g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(-17, -6, 38, 18); g.fillStyle = '#5a4a32'; g.fillRect(-19, -8, 38, 16);
  const rnd = mulberry32((x + y) | 0); for (let i = 0; i < 7; i++) { g.fillStyle = rnd() < 0.5 ? '#7fb0a6' : '#a5cfc5'; g.save(); g.translate(-14 + i * 4.6, (rnd() - 0.5) * 8); g.rotate(rnd() * 3); g.fillRect(-2, -1, 4 + rnd() * 3, 2); g.restore(); }
  g.restore();
}
// the sledge: runners, a cradle and two slabs, dragged on a rope
function trlDrawSled(x, y, a, t, moving, haul) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(a);
  ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.fillRect(-14, -9, 32, 22);
  ctx.fillStyle = '#3a2e1e'; ctx.fillRect(-16, -11, 34, 4); ctx.fillRect(-16, 7, 34, 4);
  ctx.fillStyle = '#5a4630'; ctx.fillRect(-12, -8, 26, 16);
  ctx.fillStyle = '#4d7672'; ctx.fillRect(-9, -6, 9, 12); ctx.fillRect(2, -6, 9, 12); ctx.fillStyle = '#9fd6c9'; ctx.fillRect(-9, -6, 9, 2); ctx.fillRect(2, -6, 9, 2);
  if (haul) { ctx.strokeStyle = 'rgba(170,150,110,.8)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(17, 0); ctx.lineTo(44, -6); ctx.moveTo(17, 0); ctx.lineTo(46, 7); ctx.stroke(); }
  ctx.restore();
}
function trlSledLive(t, still) {
  const S = !still && G && G.ms && G.ms.life, th = S && S.threat, tv = S ? (th ? S.tT - S.off : t - S.off) : t;
  const p = lifePos(TRL_SLED, tv), x = p.x, y = p.y, a = p.mv ? p.a : Math.PI / 2 + 0.6, mv = p.mv && !th;
  trlDrawSled(x, y, a, t, mv, !th);
  const ca = Math.cos(a), sa = Math.sin(a);
  if (th) { for (let k = 0; k < 3; k++) drawOskaiWorker(x + Math.cos(a + 1.3 + k * 0.9) * 26, y + Math.sin(a + 1.3 + k * 0.9) * 26, a + Math.PI, 0, null, null, t + k, true); return; }
  for (let k = 0; k < 3; k++) { const d = 30 + k * 13, s = k === 1 ? 7 : -7; drawOskaiWorker(x + ca * d - sa * s, y + sa * d + ca * s, a, mv ? t * 4.4 + k * 1.3 : 0, null, mv ? null : 'idle', t + k, false); }
  drawSentry(x - sa * 30 + ca * 6, y + ca * 30 + sa * 6, a, mv ? t * 4.6 : 0, 'watch');
}
defSite('tr', {
  w: 1520, h: 1780, treeN: 230, brushN: 52,
  B: TRL.C, fence: TRL_FENCE,
  struct: { x: TRL.P.x, y: TRL.P.y, r: 46, hp: 2600 },
  turrets: [[662, 578], [470, 892], [1066, 908]],
  covers: [{ x: 700, y: 1052, a: Math.PI / 2 + 0.25 }, { x: 822, y: 1052, a: Math.PI / 2 - 0.25 }, { x: 448, y: 700, a: Math.PI + 0.1 }, { x: 1092, y: 640, a: -0.25 }, { x: 860, y: 486, a: -Math.PI / 2 + 0.3 }],
  floods: [[604, 640], [916, 640], [640, 790], [916, 806], [760, 1046]],
  dirs: ['N', 'W', 'E', 'S'],
  mech: [760, 975, -Math.PI / 2], hold: [690, 610],
  retake: { dz: { x: 752, y: 1490 }, lander: { x: 846, y: 1550 }, mech: [752, 1415], squad: [752, 1470], road: { x: 762, y: 1180 }, wall: { x: 760, y: 1110 }, R: 360,
    ambush: [[['spear', 610, 1300], ['spear', 628, 1322], ['spear', 598, 1330], ['archer', 636, 1290]], [['spear', 900, 1310], ['archer', 920, 1326], ['archer', 894, 1338]]],
    occ: [[700, 640], [820, 640], [640, 760], [880, 760], [760, 820], [560, 700], [960, 860], [700, 960], [840, 920]], occA: [...TRL_TOWERS.slice(0, 4), [990, 770]] },
  tour: { mech: [760, 990, -Math.PI / 2], squad: [700, 1020], pts: [[760, 960], [600, 640], [900, 640], [990, 770], [560, 900], [930, 990], [760, 540], [470, 760], [1060, 900]] },
  view: { x: 768, y: 770, w: 900 },
  noTree: noTreeFence(TRL_FENCE, 120),
  base(spec, mode, st) {
    spec.noTree = this.noTree;
    spec.roads.push({ pts: TRL_ROAD, w: 40 });
    spec.trails.push([[760, 448], [722, 260], [770, -20]], [[408, 770], [200, 720], [-20, 790]], [[1112, 790], [1300, 840], [1540, 800]]);
    spec.brushF.push([380, 420, 48], [1150, 400, 44], [300, 1060, 46], [1240, 1100, 46], [560, 1330, 44], [960, 1340, 42], [300, 620, 40], [1230, 620, 42]);
    // what you walk round: the sorting shed, the camp, the pen huts, the generator, the water tank
    spec.obst.push([TRL.SHED.x - 20, TRL.SHED.y, 24], [TRL.SHED.x + 20, TRL.SHED.y, 24], [TRL.CAMP.x - 22, TRL.CAMP.y, 20], [TRL.CAMP.x + 22, TRL.CAMP.y, 20], [TRL.GEN.x, TRL.GEN.y, 14], [TRL.TANK.x, TRL.TANK.y, 16]);
    for (const [x, y, r] of TRL_PEN_HUTS) { spec.obst.push([x, y, r + 2]); spec.block.push([x, y, r]); }
    for (const [x, y] of TRL_TOWERS) spec.obst.push([x, y, 13]);
  },
  paint(g, st, ruins) {
    const lv = st.drill || 1, rnd = mulberry32(6613), P = TRL.P;
    // the rise: the slope falls away beyond the wall in steps (contours), with scree and erosion runnels
    for (const [d, col, rag] of [[300, 'rgba(36,36,27,.3)', 90], [230, 'rgba(44,43,32,.42)', 76], [165, 'rgba(52,50,38,.55)', 60], [105, 'rgba(60,57,43,.7)', 44]]) { g.fillStyle = col; polyPath(g, fenceOutline(TRL_FENCE, d, rag, 660 + d)); g.fill(); }
    g.lineWidth = 1.2; for (const [d, al] of [[70, 0.2], [130, 0.16], [195, 0.12], [262, 0.09]]) { g.strokeStyle = `rgba(190,176,140,${al})`; g.setLineDash([10, 7]); polyPath(g, fenceOutline(TRL_FENCE, d, 26, 990 + d)); g.stroke(); } g.setLineDash([]);
    g.strokeStyle = 'rgba(22,20,15,.45)'; g.lineWidth = 1.4;
    for (let i = 0; i < 900; i++) { const a = rnd() * TAU, r0 = fenceAt(TRL_FENCE, a) + 26 + rnd() * 250, x = TRL.C.x + Math.cos(a) * r0, y = TRL.C.y + Math.sin(a) * r0, L = 6 + rnd() * 12; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L); g.stroke(); }
    for (let i = 0; i < 30; i++) { const a = rnd() * TAU, r0 = fenceAt(TRL_FENCE, a) + 40 + rnd() * 190; if (Math.abs(angDiff(a, Math.PI / 2)) < 0.18) continue; drawBoulder(g, TRL.C.x + Math.cos(a) * r0, TRL.C.y + Math.sin(a) * r0, 6 + rnd() * 10, 900 + i); }
    paintClearing(g, TRL_FENCE, { seed: 66, out: 60, col: '64,60,46', stumps: 26 });
    { const gr = g.createRadialGradient(TRL.C.x, TRL.C.y - 30, 40, TRL.C.x, TRL.C.y, 360); gr.addColorStop(0, 'rgba(120,110,84,.22)'); gr.addColorStop(1, 'rgba(120,110,84,0)'); g.fillStyle = gr; polyPath(g, fenceOutline(TRL_FENCE, -6, 0, 1)); g.fill(); }
    // the old village: hut rings and the temple hall, burnt; paths still worn between them
    for (const P2 of [[[520, 600], [585, 558], [655, 600], [700, 610]], [[470, 752], [505, 820], [548, 860]], [[880, 575], [940, 625], [1005, 600]]]) paintFootpath(g, P2, 9, 'rgba(70,62,46,.4)');
    for (const [x, y, r] of TRL_ASH) paintBurntHut(g, x, y, r, (x * 3 + y) | 0);
    trlTemple(g, TRL.TEMPLE.x, TRL.TEMPLE.y, 72, 34);
    // the starglass: the crater of cuttings round it, the rails the saw gantries run on
    g.fillStyle = 'rgba(36,38,36,.7)'; g.beginPath(); g.ellipse(P.x, P.y, 196, 150, 0, 0, TAU); g.fill();
    g.fillStyle = 'rgba(140,170,160,.07)'; for (let i = 0; i < 500; i++) { const a = rnd() * TAU, d = Math.sqrt(rnd()); g.fillRect(P.x + Math.cos(a) * d * 196, P.y + Math.sin(a) * d * 150, 1.6, 1.6); }
    paintOutcrop(g, P.x, P.y, 1.06, { mined: !ruins, seed: 6613 });
    trlRails(g, P, false, ruins); if (lv >= 2 || ruins) trlRails(g, P, true, ruins || lv < 2);
    // the carved posts that ringed the crystal: four still stand, the rest were pulled down
    for (let i = 0; i < 11; i++) { const a = i / 11 * TAU + 0.15, x = P.x + Math.cos(a) * 222, y = P.y + Math.sin(a) * 172; if (Math.abs(Math.sin(a)) < 0.25 || Math.abs(Math.cos(a)) < 0.2) continue; if (i % 3 === 0) paintCarvedPost(g, x, y); else trlFallenPost(g, x + Math.cos(a) * 14, y + Math.sin(a) * 14, a + 0.4 * (i % 2 ? 1 : -1), 34); }
    // glass dust swept off the cuts: pale heaps west of the outcrop
    trlDust(g, TRL.DUST.x, TRL.DUST.y, 30, 4); if (lv >= 2) trlDust(g, TRL.DUST.x + 30, TRL.DUST.y + 44, 22, 5);
    // the slab yard and the sledge track from the outcrop
    paintFootpath(g, [[690, 790], [672, 846], [640, 880], [640, 905]], 22, 'rgba(40,40,36,.45)');
    paintGravel(g, [[574, 870], [712, 870], [720, 946], [574, 948]], { col: 'rgba(66,64,54,.85)', seed: 67 });
    trlSlabs(g, TRL.SLABS.x - 30, TRL.SLABS.y + 10, 3, 0.05, 1); if (lv >= 2 || ruins) trlSlabs(g, TRL.SLABS.x + 40, TRL.SLABS.y + 20, 2, -0.08, 2); if (lv >= 3) trlSlabs(g, TRL.SLABS.x - 26, TRL.SLABS.y - 30 + 60, 3, 0.02, 3);
    // the sorting shed by the south gate: tables of graded glass, crates stencilled for the dropship, the truck dock
    paintGravel(g, [[840, 880], [1030, 880], [1060, 1010], [900, 1040], [800, 1010]], { col: 'rgba(72,68,56,.85)', seed: 68 });
    paintRuts(g, [[768, 1110], [790, 1020], [870, 990], [990, 995], [1040, 1020]], 28, 0.4);
    paintHut(g, TRL.SHED.x, TRL.SHED.y, 88, 50, 0.03, { col: '#585b50', label: 'SORTING', ruins, rust: true });
    if (!ruins) { trlTable(g, 872, 966, 0.1); trlTable(g, 912, 970, -0.05); if (lv >= 2) trlTable(g, 1000, 900, 1.5); }
    for (let i = 0; i < 3 + lv * 2; i++) { const x = 990 + (i % 3) * 14, y = 940 + Math.floor(i / 3) * 14; if (ruins) drawCrate(g, x + rnd() * 8, y + rnd() * 8); else glassCrate(g, x, y); }
    if (lv >= 3) for (let i = 0; i < 4; i++) glassCrate(g, 860 + (i % 2) * 14, 875 + Math.floor(i / 2) * 14);
    paintCrates(g, 1040, 1000, 3, 21);
    // cutting water: a tank on a stand and the hose to the gantries (lv2), the generators for the saws
    withCtx(g, () => waterTower(TRL.TANK.x, TRL.TANK.y));
    if (!ruins && lv >= 2) paintPipe(g, [[TRL.TANK.x + 14, TRL.TANK.y - 10], [560, 940], [600, 820], [P.x - 150, P.y + 50]], 3, { step: 40, col: '#3e4a44' });
    paintGen(g, TRL.GEN.x, TRL.GEN.y, -0.2, ruins); if (lv >= 2) paintGen(g, TRL.GEN.x + 4, TRL.GEN.y + 28, -0.2, ruins);
    if (!ruins) { g.strokeStyle = '#1b1c18'; g.lineWidth = 2; g.beginPath(); g.moveTo(TRL.GEN.x + 12, TRL.GEN.y - 8); g.quadraticCurveTo(640, 790, P.x - 158, P.y - 8); g.stroke(); }
    paintDrums(g, TRL.GEN.x - 40, TRL.GEN.y - 14, 5, 61, '#5a5c46');
    // the company camp inside the south-west wall
    paintGravel(g, [[480, 860], [620, 858], [640, 1020], [500, 1030], [460, 960]], { col: 'rgba(70,66,52,.8)', seed: 69 });
    paintHut(g, TRL.CAMP.x, TRL.CAMP.y, 86, 38, 0, { col: '#5f6152', label: 'BUNKS', ruins, rust: true });
    paintTent(g, TRL.MESS.x, TRL.MESS.y, 60, 40, 0.04, '#5a5a44', ruins);
    if (!ruins) for (const [x, y] of [[548, 990], [556, 1016]]) { g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(x - 12, y - 3, 28, 9); g.fillStyle = '#5a4a32'; g.fillRect(x - 14, y - 5, 28, 8); }
    paintMast(g, 520, 850, 30);
    if (!ruins) { paintWashLine(g, 500, 945, 500, 1000, 62); withCtx(g, () => drawJeep(680, 1010, -0.3)); }
    paintCrates(g, 520, 790, 4, 22); paintDrums(g, 470, 1005, 4, 63);
    // the slab yard's stencil, painted after the camp's gravel so the camp doesn't cover its first letters
    paintStencil(g, 'THORNBACK', TRL.SLABS.x + 14, TRL.SLABS.y - 26, 11, 0, 'rgba(220,178,78,.4)');
    // the old corral, wired over: the labour pen. Huts, lean-tos, a fire, the water trough; the charred rails of the corral still round it
    g.fillStyle = 'rgba(70,58,38,.55)'; g.beginPath(); g.ellipse(TRL.PEN.x, TRL.PEN.y, 74, 70, 0, 0, TAU); g.fill();
    for (let i = 0; i < 30; i++) { const a = i / 30 * TAU; g.fillStyle = '#231b12'; g.beginPath(); g.arc(TRL.PEN.x + Math.cos(a) * 82, TRL.PEN.y + Math.sin(a) * 78, 3, 0, TAU); g.fill(); }
    const hr = mulberry32(67);
    for (const [x, y, r] of TRL_PEN_HUTS) { if (ruins) paintBurntHut(g, x, y, r); else drawHut(g, x, y, r, hr); }
    if (!ruins) { drawLeanTo(g, 960, 724, 0.5); drawLeanTo(g, 1050, 760, 1.6); g.fillStyle = '#3e3626'; g.beginPath(); g.ellipse(1000, 836, 16, 7, 0.2, 0, TAU); g.fill(); g.fillStyle = 'rgba(70,90,90,.6)'; g.beginPath(); g.ellipse(1000, 835, 12, 4.5, 0.2, 0, TAU); g.fill(); paintPots(g, 990, 742, 4, 7); }
    drawFirePit(g, 994, 772, 8);
    paintWirePen(g, TRL_PEN, 13);
    paintSign(g, 992, 682, 'LABOUR PEN · NO ENTRY', 0.05);
    // the old Oskai watchtowers on the wall: ours now
    for (const [x, y] of TRL_TOWERS) paintWatchtower(g, x, y, 0.9, ruins);
    // the south gate: the road in, the sign
    paintSign(g, 846, 1132, 'THORNBACK RISE · SCRAPLINE MINING', 0);
    paintStencil(g, 'NO OPEN FLAME', 860, 840, 8, 0, 'rgba(201,184,138,.45)');
    if (ruins) for (let i = 0; i < 12; i++) paintBurntHut(g, 560 + rnd() * 420, 820 + rnd() * 220, 10 + rnd() * 14, 700 + i);
  },
  live(t, st, still) {
    drawSmokeWisp(994, 772, t, 0); drawSmokeWisp(TRL.MESS.x + 24, TRL.MESS.y - 8, t, 0.4);
    drawPennant(518, 848, t);
    trlSledLive(still ? 20 : t, still);
  },
  life: {
    threatR: 460, pen: [TRL.PEN.x, TRL.PEN.y, 56], shelters: [[TRL.CAMP.x, TRL.CAMP.y + 24], [TRL.SHED.x, TRL.SHED.y + 30]],
    actors: [
      // on the starglass: chiselling cut blocks loose under the gantries, sweeping the dust off the cuts
      { k: 'oskai', at: [692, 742, 0.3], act: 'hammer' }, { k: 'oskai', at: [818, 700, Math.PI - 0.2], act: 'hammer' }, { k: 'oskai', at: [744, 668, 1.4], act: 'hammer', lv: 2 },
      { k: 'oskai', path: [[650, 690], [700, 650], [760, 640]], v: 7, stops: { 0: [6, 'scrub'], 2: [6, 'scrub', Math.PI / 2] } },
      { k: 'oskai', path: [[860, 760], [826, 800], [780, 808]], v: 7, stops: { 0: [6, 'scrub'], 2: [6, 'scrub', -Math.PI / 2] }, ph: 0.4 },
      // carrying cut glass in baskets down to the sorting tables
      { k: 'oskai', path: [[800, 780], [840, 850], [872, 950]], v: 14, carry: 'glass', load: 'out', stops: { 0: [4, 'idle', -1.6], 2: [4, 'idle', Math.PI / 2] } },
      { k: 'oskai', path: [[800, 780], [840, 850], [872, 950]], v: 14, carry: 'glass', load: 'out', stops: { 0: [4, 'idle', -1.6], 2: [4, 'idle', Math.PI / 2] }, ph: 0.34 },
      { k: 'oskai', path: [[800, 780], [840, 850], [912, 954]], v: 14, carry: 'glass', load: 'out', stops: { 0: [4, 'idle', -1.6], 2: [4, 'idle', Math.PI / 2] }, ph: 0.67, lv: 2 },
      // at the sorting tables, and fetching water for the saws
      { k: 'oskai', at: [872, 980, -Math.PI / 2], act: 'wash' }, { k: 'oskai', at: [914, 984, -Math.PI / 2], act: 'wash' },
      { k: 'oskai', path: [[TRL.TANK.x + 18, TRL.TANK.y - 8], [540, 920], [620, 870], [650, 790]], v: 13, carry: 'water', load: 'back', stops: { 0: [5, 'idle'], 3: [5, 'idle'] } },
      // in the pen: the cook at the fire, two resting off shift
      { k: 'oskai', at: [1006, 778, Math.PI], act: 'cook' }, { k: 'oskai', at: [966, 760, 0.4], act: 'sit' }, { k: 'oskai', at: [1020, 752, 2.4], act: 'sit' },
      // the company: a cutter at each gantry's controls, the foreman at the tables, the saw mechanic, the cook
      { k: 'crew', at: [TRL.P.x - 170, 714, 0], act: 'wrench', col: '#a0602c' },
      { k: 'crew', at: [TRL.P.x + 170, 726, Math.PI], act: 'tally', col: '#7d6a4e', lv: 2 },
      { k: 'crew', path: [[840, 1000], [960, 1000], [1000, 930]], v: 12, stops: { 0: [6, 'tally', -1.2], 2: [6, 'tally', Math.PI] }, col: '#8a5a2c' },
      { k: 'crew', at: [TRL.GEN.x - 4, TRL.GEN.y + 18, -Math.PI / 2], act: 'wrench', col: '#5d6e7a', hat: '#c9c2ad' },
      { k: 'crew', at: [TRL.MESS.x + 22, TRL.MESS.y - 8, Math.PI], act: 'cook', col: '#c9c2ad', hat: '#c9c2ad', hideIn: true },
      { k: 'crew', path: [[560, 930], [620, 900], [700, 820], [740, 790]], v: 18, stops: { 0: [8, 'idle'], 3: [6, 'tally', -Math.PI / 2] }, col: '#a0602c' },
      // guards: four on the old towers, one at the pen gate, one over the gang on the starglass, one walking the wall
      { k: 'guard', at: [TRL_TOWERS[0][0], TRL_TOWERS[0][1], Math.PI / 2], act: 'watch' },
      { k: 'guard', at: [TRL_TOWERS[2][0], TRL_TOWERS[2][1], 0], act: 'watch' },
      { k: 'guard', at: [TRL_TOWERS[3][0], TRL_TOWERS[3][1], Math.PI], act: 'watch' },
      { k: 'guard', at: [TRL_TOWERS[4][0], TRL_TOWERS[4][1], -Math.PI / 2], act: 'watch' },
      { k: 'guard', at: [906, 770, Math.PI], act: 'watch' },
      { k: 'guard', at: [646, 790, -0.6], act: 'watch' },
      { k: 'guard', path: [[470, 640], [620, 500], [900, 500], [1060, 620], [1080, 880], [940, 1050]], v: 14, stops: { 1: [6, 'watch', -Math.PI / 2], 3: [5, 'watch', 0], 5: [5, 'watch', Math.PI / 2] } },
    ],
    vehicles: [{ k: 'truck', tk: 'box', path: TRL_TRUCK, loop: true, v: 42, stops: { 7: [14] }, ph: 0.2 }],
  },
});
