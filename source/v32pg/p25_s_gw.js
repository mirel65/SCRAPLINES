// ================= Gallow Wells: the rig on the main seep =================
// Crude sweats up through a field of sinkholes south-east of the Spur. The Oskai hunting camp that sat on the best of
// it was levelled: its hide-tent rings and drying frames are ash on the north trail past the wire, and the hunters'
// skull post lies where it was knocked down. The rig stands on the main seep in the middle; the fence winds out
// between the sinkholes round it (it never stands on a rim), with gates on the road in from the south and on the old
// hunting trail north. On the smaller seeps the pressed Oskai skim crude by hand into buckets and drums; pump jacks
// replace them seep by seep as the claim grows. Pipes run over the field to a bunded tank farm and the tanker rack,
// and the gas goes to a flare out past the north-east wire. The survivors live in hide tents in a wire pen in the
// west under a tower; company hands run the rig and the tanks.
const GWL = { C: { x: 850, y: 800 }, RIG: { x: 850, y: 776 }, PAD: { x: 850, y: 786 }, BUND: { x: 1066, y: 676 }, RACK: { x: 1052, y: 878 }, FLARE: { x: 1300, y: 418 },
  PEN: { x: 572, y: 640 }, TOWER: { x: 664, y: 568 }, SUMP: { x: 640, y: 996 }, BUNKS: { x: 742, y: 1090 }, MESS: { x: 704, y: 1030 }, GEN: { x: 990, y: 560 }, SKIM: { x: 612, y: 872 } };
// the sinkholes that shape the fence (x, y, r, oil), and the rest of the field outside it
// (the last number is how far the wire keeps off that rim: wide enough for a walker to pass outside, except in the
// west, where the pen and the west turret need the room)
const GWL_RIM = [[1276, 806, 60, 1, 64], [1206, 466, 56, 0, 64], [566, 446, 62, 1, 42], [418, 806, 58, 0, 42], [560, 1132, 64, 1, 64], [1164, 1110, 56, 0, 64]];
const GWL_FIELD = [[300, 1310, 50, 1], [1360, 1360, 60, 0], [600, 1490, 46, 1], [1120, 1510, 52, 0], [230, 640, 44, 0], [1480, 930, 48, 1], [340, 250, 42, 1], [1430, 200, 46, 0], [170, 1010, 40, 1], [1520, 1620, 42, 0], [1030, 1690, 36, 1], [420, 1660, 40, 0], [1560, 560, 38, 1], [700, 160, 36, 0], [130, 1500, 38, 1]];
const gwlHole = (x, y, pad) => GWL_RIM.some(([hx, hy, r, , p]) => hyp(x - hx, y - hy) < r + (pad === undefined ? p : pad));
const GWL_F = { cx: GWL.C.x, cy: GWL.C.y, Rf: landFence(GWL.C.x, GWL.C.y, a => 1 / Math.sqrt((Math.cos(a) / 452) ** 2 + (Math.sin(a) / 404) ** 2), (x, y) => gwlHole(x, y), { back: 4, rmin: 200 }), gates: [Math.PI / 2, -Math.PI / 2 + 0.001], n: 24 };   // (an even panel count, so the north gate sits square on the trail; with an odd count a gate exactly opposite the first is lost)
// the smaller seeps: [x, y, r, pump jack from level (0 = hand-skimmed always)]
const GWL_SEEPS = [[690, 690, 14, 2], [1004, 1004, 13, 2], [740, 540, 12, 3], [GWL.SKIM.x, GWL.SKIM.y, 15, 0]];
const GWL_TANKS = [[1066, 626, 1], [1066, 660, 1], [1066, 694, 2], [1066, 728, 3]];   // skid tanks lying in rows across the bund (centre x, y, from level)
const GWL_TENTS = [[540, 606, 0.4, 1.0], [604, 600, -0.3, 0.95], [532, 672, 1.2, 0.95], [606, 690, 2.4, 1.0]];
const GWL_PENP = [[490, 576], [600, 552], [650, 600], [646, 708], [584, 734], [500, 708]];
const GWL_ROAD = [[870, 1824], [842, 1660], [900, 1500], [866, 1340], [850, 1240], [850, 1130]];
const GWL_TRUCK = [[884, 1830], [856, 1660], [910, 1500], [872, 1340], [852, 1240], [858, 1150], [930, 1080], [990, 980], [1016, 910], [1052, 886], [1100, 900], [1108, 960], [1046, 1030], [944, 1090], [866, 1160], [846, 1240], [862, 1340], [892, 1500], [834, 1660], [858, 1830]];
function gwlJack(x, y, a, t, dead) {
  // a pump jack: the nodding beam over the wellhead (the base is painted on the ground)
  ctx.save(); ctx.translate(x, y); ctx.rotate(a);
  const k = dead ? 0.2 : Math.sin(t * 2.1);
  ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(-20 + 4, -3 + 5, 42, 8);
  ctx.fillStyle = dead ? '#2a2620' : '#7a5a26'; ctx.save(); ctx.translate(0, 0); ctx.rotate(k * 0.18); rrect(ctx, -22, -3, 40, 6, 2); ctx.fill();
  ctx.fillStyle = dead ? '#2b2c28' : '#4a4c45'; ctx.beginPath(); ctx.arc(-22, 0, 5, 0, TAU); ctx.fill();   // the horse head
  ctx.restore();
  ctx.fillStyle = '#2b2c28'; ctx.fillRect(-3, -6, 6, 12);
  ctx.save(); ctx.translate(16, 0); ctx.rotate(dead ? 0 : t * 2.1); ctx.fillStyle = dead ? '#262722' : '#55574f'; ctx.fillRect(-2, -7, 4, 14); ctx.restore();
  ctx.restore();
}
// the main seep is an oil-filled sinkhole: the rig stands on a deck of timber mats laid over two steel beams across it
function gwlDeck(g, lv, ruins) {
  const P = GWL.PAD, r2 = mulberry32(7310);
  // the oil pool, showing round the deck: black, glossy, ringed with ooze and a trampled tar rim
  const blob = (rx, ry, j, seed) => { const r3 = mulberry32(seed), out = []; for (let k = 0; k < 40; k++) { const a = k / 40 * TAU, f = 1 + (r3() - 0.5) * j + Math.sin(a * 3 + seed) * j * 0.6; out.push([P.x + Math.cos(a) * rx * f, P.y + Math.sin(a) * ry * f]); } return out; };
  g.fillStyle = 'rgba(14,12,9,.35)'; polyPath(g, blob(190, 150, 0.12, 11)); g.fill();
  g.fillStyle = '#2a2219'; polyPath(g, blob(150, 112, 0.1, 12)); g.fill();
  g.fillStyle = '#0c0b09'; polyPath(g, blob(136, 100, 0.08, 13)); g.fill();
  g.lineWidth = 2; for (const [k, col] of [[0.86, 'rgba(120,96,160,.16)'], [0.7, 'rgba(90,150,140,.13)'], [0.55, 'rgba(160,130,80,.1)']]) { g.strokeStyle = col; polyPath(g, blob(136 * k, 100 * k, 0.1, 20 + k * 10)); g.stroke(); }
  for (let i = 0; i < 14; i++) { const a = r2() * TAU, x = P.x + Math.cos(a) * (128 + r2() * 26), y = P.y + Math.sin(a) * (94 + r2() * 20); g.fillStyle = 'rgba(10,9,7,.6)'; g.beginPath(); g.ellipse(x, y, 5 + r2() * 9, 3 + r2() * 5, a, 0, TAU); g.fill(); }
  // the two steel beams under the deck, their ends bedded in the rim
  for (const dx of [-62, 62]) { g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(P.x + dx - 7 + 4, P.y - 116 + 6, 14, 232); g.fillStyle = ruins ? '#25261f' : '#3b3d38'; g.fillRect(P.x + dx - 8, P.y - 118, 16, 236); g.fillStyle = ruins ? '#1d1e1b' : '#55574f'; g.fillRect(P.x + dx - 8, P.y - 118, 16, 3); g.fillRect(P.x + dx - 8, P.y + 115, 16, 3); g.fillStyle = '#2b2c28'; g.fillRect(P.x + dx - 1.5, P.y - 118, 3, 236); }
  // the mats: heavy planks across the beams, some newer than others, gaps between
  const W = 214, H = 150, x0 = P.x - W / 2, y0 = P.y - H / 2;
  g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(x0 + 6, y0 + 9, W, H);
  for (let y = 0, i = 0; y < H; y += 12.5, i++) {
    if (ruins && r2() < 0.28) continue;
    const c = ruins ? ['#1f1a14', '#2a2219', '#16130f'][i % 3] : ['#5c4a31', '#52422c', '#5a4a30', '#4b3d29', '#615036'][(i * 7 + (i >> 1)) % 5];
    g.fillStyle = c; g.fillRect(x0, y0 + y, W, 11.5);
    g.fillStyle = 'rgba(0,0,0,.18)'; for (let k = 0; k < 5; k++) g.fillRect(x0 + r2() * W, y0 + y + 2 + r2() * 7, 10 + r2() * 30, 1);
    g.fillStyle = 'rgba(12,10,8,.55)'; for (const dx of [-62, 62]) { g.beginPath(); g.arc(P.x + dx - 4, y0 + y + 6, 1.4, 0, TAU); g.arc(P.x + dx + 4, y0 + y + 6, 1.4, 0, TAU); g.fill(); }
  }
  g.fillStyle = 'rgba(10,9,7,.45)'; for (let i = 0; i < 9; i++) { g.beginPath(); g.ellipse(x0 + 20 + r2() * (W - 40), y0 + 14 + r2() * (H - 28), 8 + r2() * 16, 4 + r2() * 8, r2() * 3, 0, TAU); g.fill(); }
  if (!ruins) { hazard(g, x0, y0, 8, H); hazard(g, x0 + W - 8, y0, 8, H); }
  // handrail posts round the edge, the cellar under the rotary, a steel plate with the well's stencil
  g.fillStyle = ruins ? '#1d1e1b' : '#8a6a2a'; for (let x = x0 + 14; x < x0 + W - 6; x += 26) { g.fillRect(x, y0 - 2, 3, 3); g.fillRect(x, y0 + H - 1, 3, 3); }
  g.fillStyle = '#0b0a08'; g.fillRect(GWL.RIG.x - 34, GWL.RIG.y - 34, 68, 68); g.strokeStyle = ruins ? '#2a2620' : '#6a6c63'; g.lineWidth = 1.2; for (let k = -30; k <= 30; k += 6) { g.beginPath(); g.moveTo(GWL.RIG.x + k, GWL.RIG.y - 34); g.lineTo(GWL.RIG.x + k, GWL.RIG.y + 34); g.stroke(); }
  g.fillStyle = ruins ? '#262722' : '#4a4c45'; g.fillRect(x0 + 14, y0 + 10, 70, 20); g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = 1; g.strokeRect(x0 + 14, y0 + 10, 70, 20);
  paintStencil(g, 'GALLOW 1', x0 + 49, y0 + 25, 11, 0, ruins ? 'rgba(160,140,100,.25)' : 'rgba(220,178,78,.55)');
  // the doghouse on the deck: the driller's shack
  g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(x0 + W - 66 + 5, y0 + H - 40 + 6, 48, 30); g.fillStyle = ruins ? '#2a2b26' : '#6b6e60'; g.fillRect(x0 + W - 66, y0 + H - 40, 48, 30); g.fillStyle = ruins ? '#1f201c' : '#585b4f'; g.fillRect(x0 + W - 66, y0 + H - 40, 48, 6); if (!ruins) { g.fillStyle = 'rgba(230,200,120,.55)'; g.fillRect(x0 + W - 60, y0 + H - 30, 8, 6); }
}
// a horizontal crude tank on skids (centre x, y): body, end caps, bands, saddles, the walkway on top
function gwlSkid(g, x, y, ruins) {
  const L = 128, R = 13;
  g.fillStyle = 'rgba(0,0,0,.42)'; rrect(g, x - L / 2 + 5, y - R + 7, L, R * 2, R); g.fill();
  g.fillStyle = '#2b2c28'; for (const dx of [-42, 0, 42]) g.fillRect(x + dx - 4, y - R - 3, 8, R * 2 + 6);
  if (ruins) { g.fillStyle = '#25241f'; rrect(g, x - L / 2, y - R, L * 0.55, R * 2, R); g.fill(); rrect(g, x + L * 0.1, y - R, L * 0.4, R * 2, R); g.fill(); g.strokeStyle = '#3a3b36'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x - 4, y - R); g.lineTo(x + 6, y + R); g.stroke(); return; }
  const gr = g.createLinearGradient(0, y - R, 0, y + R); gr.addColorStop(0, '#a5a89d'); gr.addColorStop(0.4, '#8a8d83'); gr.addColorStop(1, '#4d5049'); g.fillStyle = gr; rrect(g, x - L / 2, y - R, L, R * 2, R); g.fill();
  g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 1; for (const dx of [-38, -12, 12, 38]) { g.beginPath(); g.moveTo(x + dx, y - R + 1); g.lineTo(x + dx, y + R - 1); g.stroke(); }
  g.fillStyle = '#8a6a2a'; g.fillRect(x - L / 2 + 10, y - R + 1, 5, R * 2 - 2); g.fillRect(x + L / 2 - 15, y - R + 1, 5, R * 2 - 2);
  g.fillStyle = 'rgba(30,30,28,.6)'; g.fillRect(x - L / 2 + 18, y - 2, L - 36, 3);
  g.fillStyle = 'rgba(40,36,28,.55)'; g.font = '8px "Saira Stencil One", Impact, sans-serif'; g.textAlign = 'center'; g.fillText('CRUDE', x + 26, y + 7);
  g.fillStyle = '#2b2c28'; g.beginPath(); g.arc(x - 30, y - 4, 3, 0, TAU); g.fill();
}
defSite('gw', {
  w: 1700, h: 1800, treeN: 240, brushN: 50,
  B: GWL.C, fence: GWL_F,
  struct: { x: GWL.RIG.x, y: GWL.RIG.y, r: 40, hp: 2000 },
  turrets: [saHug(GWL_F, [760, 470], 26), [520, 830], saHug(GWL_F, [1180, 918], 26)],
  covers: [{ x: 790, y: 1150, a: Math.PI / 2 + 0.25 }, { x: 912, y: 1150, a: Math.PI / 2 - 0.25 }, { x: 790, y: 452, a: -Math.PI / 2 - 0.25 }, { x: 912, y: 452, a: -Math.PI / 2 + 0.25 }, { x: 1206, y: 640, a: -0.3 }, { x: 488, y: 930, a: Math.PI - 0.3 }],
  floods: [saIn(GWL_F, saHug(GWL_F, [760, 470], 26), 18), saIn(GWL_F, [520, 830], 18), saIn(GWL_F, saHug(GWL_F, [1180, 918], 26), 18), [940, 900]],   // (poles against the turrets: none in the lanes)
  dirs: ['N', 'W', 'E', 'S'],
  edges: { N: [[560, -24, 130], [1100, -24, 130]], W: [[-24, 820, 140], [-24, 1180, 110]], E: [[1724, 760, 130], [1724, 1180, 110]], S: [[640, 1824, 120], [1160, 1824, 120]] },
  mech: [850, 930, -Math.PI / 2], hold: [800, 610], healR: 230, exploreR: 500,
  retake: { dz: { x: 856, y: 1590 }, lander: { x: 960, y: 1640 }, mech: [856, 1520], squad: [856, 1572], road: { x: 852, y: 1252 }, wall: { x: 850, y: 1210 }, R: 440,
    ambush: [[['spear', 720, 1320], ['spear', 740, 1342], ['spear', 712, 1350], ['archer', 746, 1308]], [['spear', 1010, 1330], ['archer', 1032, 1346], ['archer', 1004, 1358]]],
    occ: [[780, 700], [920, 700], [760, 860], [940, 860], [850, 620], [690, 800], [1010, 800], [600, 910], [1050, 980]], occA: [[850, 500], [560, 860], [1150, 880], [700, 560], [1000, 520]], beast: [850, 1000] },
  tour: { mech: [870, 1000, -Math.PI / 2], squad: [820, 1040], pts: [[850, 960], [700, 760], [1000, 760], [1090, 900], [620, 920], [800, 1120], [850, 560], [940, 600], [700, 620]] },
  view: { x: 850, y: 800, w: 1060 },
  noTree: noTreeFence(GWL_F, 60, (x, y, r) => hyp(x - GWL.FLARE.x, y - GWL.FLARE.y) < 90 + r || [...GWL_RIM, ...GWL_FIELD].some(([hx, hy, hr]) => hyp(x - hx, y - hy) < hr + r + 16) || hyp(x - 860, y - 280) < 150 + r),
  base(spec, mode, st) {
    spec.noTree = this.noTree;
    spec.roads.push({ pts: GWL_ROAD, w: 38 });
    spec.trails.push([[850, 400], [830, 280], [870, 120], [840, -20]], [[480, 900], [300, 920], [120, 860], [-20, 880]], [[1240, 950], [1400, 1040], [1720, 1000]]);
    spec.brushF.push([330, 1150, 44], [1300, 1180, 44], [500, 1350, 46], [1200, 1330, 44], [380, 520, 40], [1320, 640, 40], [700, 1600, 44], [1260, 1700, 40]);
    for (const [x, y, r] of [...GWL_RIM, ...GWL_FIELD]) spec.obst.push([x, y, r * 0.8]);   // (the hole, not its rim stones: a walker fits between a rim and the wire)
    const lv = st.drill || 1;
    const o0 = spec.obst.length;
    for (const [x, y, l] of GWL_TANKS) if (l <= lv) for (const dx of [-48, -24, 0, 24, 48]) { spec.obst.push([x + dx, y, 16]); spec.block.push([x + dx, y, 14]); }
    spec.obst.push([GWL.SUMP.x, GWL.SUMP.y, 32], [GWL.BUNKS.x - 20, GWL.BUNKS.y, 20], [GWL.BUNKS.x + 22, GWL.BUNKS.y, 20], [GWL.MESS.x, GWL.MESS.y, 22], [GWL.GEN.x, GWL.GEN.y, 16], [GWL.TOWER.x, GWL.TOWER.y, 13], [1012, 878, 7], [1092, 878, 7]);
    for (const [x, y, , l] of GWL_SEEPS) if (l && l <= lv) spec.obst.push([x, y, 16]);
    if (mode !== 'ruins') for (const [x, y] of GWL_TENTS) { spec.obst.push([x, y, 16]); spec.block.push([x, y, 13]); }
    saPlug(spec, GWL_F, o0);
  },
  paint(g, st, ruins) {
    const lv = st.drill || 1, rnd = mulberry32(7302);
    // the whole field is stained: crude sweats out of the ground between the holes
    for (let i = 0; i < 90; i++) { const r2 = mulberry32(900 + i), x = r2() * 1700, y = 150 + r2() * 1600, r = 20 + r2() * 60; g.fillStyle = 'rgba(16,14,10,.16)'; g.beginPath(); g.ellipse(x, y, r, r * 0.6, r2() * 3, 0, TAU); g.fill(); }
    paintClearing(g, GWL_F, { seed: 73, out: 90, stumps: 26, skip: (x, y) => gwlHole(x, y, 10), col: '56,50,40' });
    // the sinkholes (the fence keeps off every rim), the seeps outside, and the stains crude leaves running downhill from them
    [...GWL_RIM, ...GWL_FIELD].forEach(([x, y, r, oil], i) => paintSinkhole(g, x, y, r, 7302 + i * 13, !!oil));
    for (const [x, y, r] of [[300, 1060, 13], [1380, 1120, 14], [520, 1260, 12], [1250, 1420, 15], [460, 300, 12], [1180, 300, 13], [760, 1420, 11]]) paintSeep(g, x, y, r, (x + y) | 0);
    // the old hunting camp on the north trail, burnt: tent rings, racks charred to stumps, fire pits, the skull post lying where it fell
    for (const [x, y, r] of [[770, 250, 17], [850, 220, 16], [930, 262, 17], [810, 320, 15], [700, 300, 16], [980, 330, 15]]) paintBurntHut(g, x, y, r, (x * 3 + y) | 0);
    for (const [x, y, a] of [[740, 350, 0.3], [990, 220, -0.4]]) { g.save(); g.translate(x, y); g.rotate(a); g.strokeStyle = '#211a12'; g.lineWidth = 3; g.beginPath(); g.moveTo(-21, 2); g.lineTo(6, -1); g.stroke(); g.fillStyle = '#1e1811'; g.beginPath(); g.arc(-20, 0, 3, 0, TAU); g.arc(20, 0, 3, 0, TAU); g.fill(); g.restore(); }
    for (const [x, y] of [[860, 270], [760, 300]]) drawFirePit(g, x, y, 8);
    paintSkullPost(g, 898, 330, 2.3); g.fillStyle = 'rgba(20,16,12,.35)'; g.beginPath(); g.ellipse(906, 334, 14, 8, 2.3, 0, TAU); g.fill();
    paintFootpath(g, [[700, 300], [770, 250], [850, 220], [930, 262], [980, 330]], 8, 'rgba(84,72,52,.5)');
    // ---- inside the wire
    // the yard from the south gate up to the pad, and the tanker lane round to the rack
    paintGravel(g, [[790, 1180], [780, 1060], [740, 960], [770, 880], [930, 880], [1060, 930], [1090, 1010], [990, 1080], [910, 1180]], { col: 'rgba(78,72,58,.85)', seed: 74 });
    paintRuts(g, [[858, 1200], [866, 1120], [930, 1060], [990, 970], [1014, 904]], 26, 0.4); paintRuts(g, [[1000, 890], [950, 970], [900, 1070], [848, 1200]], 24, 0.3);
    paintMud(g, 960, 1030, 46, 18, 5); paintMud(g, 820, 1110, 30, 12, 6);
    // the main seep: an oil-filled sinkhole, and the rig's deck of timber mats laid over it on two beams
    gwlDeck(g, lv, ruins);
    g.strokeStyle = 'rgba(220,178,78,.35)'; g.lineWidth = 2; g.setLineDash([8, 6]); g.beginPath(); g.arc(GWL.RIG.x, GWL.RIG.y, 64, 0, TAU); g.stroke(); g.setLineDash([]);
    paintPipeRack(g, 668, 800, 54, 4 + lv * 2, Math.PI / 2 + 0.05);
    for (const [y, l] of [[736, 1], [772, 2]]) if (l <= lv || ruins) { g.save(); g.translate(924, y); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(-14, -10, 34, 26); g.fillStyle = ruins ? '#262722' : '#55574f'; g.fillRect(-16, -12, 32, 24); g.fillStyle = ruins ? '#1d1e1b' : '#2c2e2a'; g.fillRect(-12, -8, 24, 16); g.restore(); }
    // the smaller seeps: a pump jack on a concrete footing once the claim is that far along; until then skim pits, boards and buckets
    for (const [x, y, r, l] of GWL_SEEPS) {
      paintSeep(g, x, y, r + 6, (x * 7 + y) | 0);
      if (l && l <= lv) { g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x - 26, y - 12, 56, 28); g.fillStyle = ruins ? '#2e2f2a' : '#45463f'; g.fillRect(x - 28, y - 14, 56, 28); hazard(g, x - 28, y - 14, 56, 4); g.fillStyle = '#1d1e1b'; g.beginPath(); g.arc(x - 18, y, 5, 0, TAU); g.fill(); }
      else { g.strokeStyle = '#4a3a26'; g.lineWidth = 3; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(x - r - 8, y + s * (r * 0.5)); g.lineTo(x + r + 8, y + s * (r * 0.5)); g.stroke(); } if (!ruins) for (let k = 0; k < 4; k++) { g.fillStyle = '#2b2c28'; g.beginPath(); g.arc(x - r - 14 + k * 9, y + r + 10, 3.4, 0, TAU); g.fill(); g.fillStyle = '#0b0a08'; g.beginPath(); g.arc(x - r - 14 + k * 9, y + r + 10, 2, 0, TAU); g.fill(); } }
    }
    // duckboards over the oily mud: the pen to the skim pits, and on to the jacks
    for (const P of [[[640, 700], [626, 790], [GWL.SKIM.x + 4, GWL.SKIM.y - 24]], [[650, 620], [700, 600], [736, 562]], [[GWL.SKIM.x + 26, GWL.SKIM.y + 10], [660, 930], [690, 940]]]) {
      for (let i = 0; i < P.length - 1; i++) { const [ax, ay] = P[i], [bx, by] = P[i + 1], L = hyp(bx - ax, by - ay), a = Math.atan2(by - ay, bx - ax); g.save(); g.translate(ax, ay); g.rotate(a); g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(2, -5, L, 12); for (let k = 0; k < L; k += 7) { g.fillStyle = (k / 7) % 3 ? '#5a4a32' : '#4f4029'; g.fillRect(k, -6, 5.5, 12); } g.restore(); }
    }
    // the skim drums: what the gangs fill, stacked by the lane for the truck
    paintDrums(g, 700, 940, 9, 76, '#2f2c26'); paintDrums(g, 980, 1080, 6, 77, '#2f2c26');
    // flowlines over the field: jacks to the manifold by the pad, the manifold to the tanks, the tanks to the rack, the gas to the flare
    if (!ruins) {
      for (const [x, y, , l] of GWL_SEEPS) if (l && l <= lv) paintPipe(g, [[x + 10, y], [x + 10, (y + 786) / 2], [x < 850 ? 742 : 958, 786]], 3.5, { step: 36 });
      paintPipe(g, [[958, 742], [990, 742], [990, 694], [1000, 694]], 5); paintPipe(g, [[1066, 750], [1066, 860], [1052, 866]], 4.5);
      paintPipe(g, [[1120, 610], [1180, 560], [1240, 490], [GWL.FLARE.x - 8, GWL.FLARE.y + 8]], 3, { step: 44 });
    }
    // the inner sinkhole: the waste pit, railed off, with a plank stage for tipping
    paintSinkhole(g, GWL.SUMP.x, GWL.SUMP.y, 32, 731, true);
    g.strokeStyle = '#5a4a32'; g.lineWidth = 2; g.beginPath(); for (let k = 0; k <= 24; k++) { const a = k / 24 * TAU; const x = GWL.SUMP.x + Math.cos(a) * 46, y = GWL.SUMP.y + Math.sin(a) * 42; k ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
    g.fillStyle = '#3d2f1f'; for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; g.beginPath(); g.arc(GWL.SUMP.x + Math.cos(a) * 46, GWL.SUMP.y + Math.sin(a) * 42, 2.6, 0, TAU); g.fill(); }
    g.save(); g.translate(GWL.SUMP.x + 40, GWL.SUMP.y - 30); g.rotate(-0.7); g.fillStyle = '#4f4231'; g.fillRect(-6, -24, 12, 30); g.strokeStyle = 'rgba(30,22,14,.7)'; g.lineWidth = 1; for (let y = -22; y < 6; y += 5) { g.beginPath(); g.moveTo(-6, y); g.lineTo(6, y); g.stroke(); } g.restore();
    // the tank farm in its earth bund, the manifold, the tanker rack
    paintBund(g, GWL.BUND.x - 4, GWL.BUND.y - 3, 160, 140);
    for (const [x, y, l] of GWL_TANKS) if (l <= lv || ruins) gwlSkid(g, x, y, ruins || l > lv);
    { const R0 = GWL.RACK; g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(R0.x - 46, R0.y - 8, 98, 18); g.fillStyle = '#4a4c45'; g.fillRect(R0.x - 48, R0.y - 11, 96, 14); hazard(g, R0.x - 48, R0.y - 11, 8, 14); hazard(g, R0.x + 40, R0.y - 11, 8, 14); g.fillStyle = '#2b2c28'; for (const dx of [-40, 40]) g.fillRect(R0.x + dx - 4, R0.y - 15, 8, 22); }
    // the generator and the radio, by the tanks
    paintGen(g, GWL.GEN.x, GWL.GEN.y, 0, ruins); paintGen(g, GWL.GEN.x - 40, GWL.GEN.y + 6, 0.06, ruins || lv < 2);
    paintDrums(g, GWL.GEN.x + 36, GWL.GEN.y - 10, 6, 78, '#5a5c46'); paintMast(g, 1116, 552, 30);
    // the flare out past the north-east wire
    paintFlareBase(g, GWL.FLARE.x, GWL.FLARE.y);
    // ---- the labour pen in the west: wire, hide tents they were allowed to keep, the tower, a fire, the water drums
    paintGravel(g, GWL_PENP, { col: 'rgba(54,46,34,.85)', seed: 79 });
    for (const P of [[[574, 646], [540, 606]], [[574, 646], [604, 600]], [[574, 646], [532, 672]], [[574, 646], [606, 690]], [[574, 646], [646, 650], [700, 650], [760, 690]], [[646, 650], [640, 760], [GWL.SKIM.x, GWL.SKIM.y]]]) paintFootpath(g, P, 8);
    for (const [x, y, a, s] of GWL_TENTS) if (ruins) paintBurntHut(g, x, y, 15 * s); else paintHideTent(g, x, y, a, s);
    drawFirePit(g, 574, 646, 7);
    if (!ruins) { paintPots(g, 590, 660, 3, 8); paintDrums(g, 512, 700, 2, 80, '#4a5a5a'); for (const [x, y, a] of [[504, 640, 1.4]]) paintRack(g, x, y, a, 9); }
    paintWirePen(g, GWL_PENP, 2);
    paintWatchtower(g, GWL.TOWER.x, GWL.TOWER.y, 1, ruins);
    paintSign(g, 676, 730, 'LABOUR CAMP · NO ENTRY', 0);
    // ---- the company camp by the south gate: bunkhouse, mess tent, a water tower, the jeep
    paintGravel(g, [[606, 1010], [790, 1030], [800, 1140], [660, 1130], [600, 1080]], { col: 'rgba(76,70,56,.8)', seed: 81 });
    paintHut(g, GWL.BUNKS.x, GWL.BUNKS.y, 86, 36, -0.04, { col: '#5f6152', label: 'BUNKS', ruins, rust: true });
    paintTent(g, GWL.MESS.x, GWL.MESS.y, 56, 38, 0.86, '#5a5a44', ruins);
    if (!ruins) { withCtx(g, () => { waterTower(790, 1162); drawJeep(720, 1150, 0.1); }); paintWashLine(g, 772, 1124, 816, 1132, 82); }
    paintCrates(g, 960, 1110, 5, 83); paintCrates(g, 700, 830, 4, 84);
    withCtx(g, () => { drawProp({ k: 'tires', x: 1110, y: 990 }); drawProp({ k: 'reel', x: 960, y: 620 }); drawProp({ k: 'pallets', x: 760, y: 1000 }); });
    paintFootpath(g, [[742, 1070], [790, 990], [820, 900]], 9); paintFootpath(g, [[930, 700], [990, 640], [990, 590]], 8);
    // signs
    paintSign(g, 912, 1222, 'GALLOW WELLS · SCRAPLINE MINING'); paintSign(g, 1066, 770, 'NO NAKED FLAMES'); paintSign(g, GWL.SUMP.x, GWL.SUMP.y - 54, 'KEEP BACK · SOFT RIM');
    paintStencil(g, 'WELL 1', 850, 930, 11, 0, 'rgba(201,184,138,.45)');
    if (ruins) for (let i = 0; i < 12; i++) paintBurntHut(g, 620 + rnd() * 460, 600 + rnd() * 480, 10 + rnd() * 14, 600 + i);
  },
  live(t, st, still) {
    drawFlare(GWL.FLARE.x, GWL.FLARE.y, t, 1.1); drawPennant(1114, 550, t); drawSmokeWisp(574, 646, t, 0); drawSmokeWisp(GWL.MESS.x + 22, GWL.MESS.y - 8, t, 0.4);
    const lv = (st && st.drill) || 1, dead = st && st.status === 'overrun';
    for (const [x, y, , l] of GWL_SEEPS) if (l && l <= lv) gwlJack(x - 4, y, 0, t + x * 0.01, dead);
  },
  life: {
    threatR: 470, pen: [574, 650, 54], shelters: [[GWL.BUNKS.x, GWL.BUNKS.y + 26], [GWL.MESS.x, GWL.MESS.y - 22], [1000, 600]],
    actors: [
      // skimmers at the hand-worked seeps, and the bucket line to the drums
      { k: 'oskai', at: [GWL.SKIM.x - 22, GWL.SKIM.y - 6, 0], act: 'scrub' }, { k: 'oskai', at: [GWL.SKIM.x + 20, GWL.SKIM.y + 8, Math.PI], act: 'scrub' },
      ...[0, 0.5].map(ph => ({ k: 'oskai', path: [[GWL.SKIM.x, GWL.SKIM.y + 26], [650, 920], [690, 936]], v: 13, carry: 'water', load: 'out', stops: { 0: [4, 'idle'], 2: [4, 'idle'] }, ph })),
      { k: 'oskai', at: [744, 562, Math.PI * 0.6], act: 'scrub', hide: [560, 700] }, { k: 'oskai', at: [690, 714, -1.2], act: 'scrub' },
      { k: 'oskai', at: [1020, 1020, Math.PI], act: 'scrub' },
      // the pipe gang: lengths carried out from the rack by the pad to where the next flowline goes in
      ...[0, 0.5].map(ph => ({ k: 'oskai', path: [[706, 760], [730, 660], [710, 600]], v: 12, carry: 'pipe', load: 'out', stops: { 0: [5, 'idle'], 2: [4, 'idle'] }, ph, lv: 2 })),
      // in the pen: scraping a hide, the fire
      { k: 'oskai', at: [530, 640, 0.3], act: 'scrub' }, { k: 'oskai', at: [586, 652, Math.PI], act: 'cook' },
      // the company: the driller, the roughneck walking the pad, the gauger at the tanks, the loader at the rack
      { k: 'crew', at: [812, 812, -0.8], act: 'wrench', col: '#a0602c' },
      { k: 'crew', path: [[780, 720], [920, 720], [920, 850], [780, 850]], loop: true, v: 16, stops: { 0: [3, 'tally'], 2: [4, 'wrench', 3.4] }, col: '#8a5a2c' },
      { k: 'crew', path: [[990, 610], [1140, 610], [1140, 750], [990, 750]], loop: true, v: 14, stops: { 1: [5, 'tally', 2.4], 3: [5, 'tally', -0.8] }, col: '#8a5a2c' },
      { k: 'crew', at: [1052, 900, Math.PI / 2], act: 'idle', col: '#a0602c' },
      { k: 'crew', at: [GWL.GEN.x, GWL.GEN.y + 18, -Math.PI / 2], act: 'wrench', col: '#5d6e7a', hat: '#c9c2ad', lv: 2 },
      { k: 'crew', at: [GWL.MESS.x + 26, GWL.MESS.y - 6, Math.PI], act: 'cook', col: '#c9c2ad', hat: '#c9c2ad', hideIn: true },
      { k: 'crew', at: [700, 1080, 0.4], act: 'sit', col: '#7d6a4e', hat: '#6a6c63', hideIn: true },
      // guards: the pen tower, the pen gate, one over the skimmers, the north gate, one walking the wire
      { k: 'guard', at: [GWL.TOWER.x, GWL.TOWER.y, Math.PI * 0.8], act: 'watch' },
      { k: 'guard', at: [664, 650, Math.PI], act: 'watch' },
      { k: 'guard', at: [668, 860, Math.PI], act: 'watch' },
      { k: 'guard', at: [820, 440, -Math.PI / 2], act: 'watch' },
      { k: 'guard', path: [[960, 470], [1160, 640], [1180, 880], [1060, 1110], [900, 1160]], v: 15, stops: { 1: [6, 'watch', -0.4], 4: [5, 'watch', Math.PI / 2] } },
    ],
    vehicles: [
      { k: 'truck', tk: 'tank', path: GWL_TRUCK, loop: true, v: 42, stops: { 9: [14] }, ph: 0.2 },
      { k: 'truck', tk: 'tank', path: GWL_TRUCK, loop: true, v: 42, stops: { 9: [14] }, ph: 0.7, lv: 3 },
    ],
  },
});
