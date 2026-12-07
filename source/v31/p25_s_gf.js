// ================= Glassfall: the shrine town under the falls =================
// The river comes over the scarp in a single fall into a round pool, and the rock on either side of the plunge is a
// shelf of starglass. The Oskai shrine town on the pool's south shore was kept: its huts, its shrine house, its cairns
// and the stepping stones out to the rock under the falls are the labour camp now, wired off, with a tower at its
// gate. The company works the shelf: a saw gantry on the east face (the west face from level 2), the glass carried
// down the boardwalk to the sorting shed on the east shore, washed in the pool and crated for the trucks. The
// palisade runs along the foot of the scarp and round the town; it crosses water twice, both times at a water gate:
// at the foot of the falls, and where the river leaves the compound in the west. The road comes in over a bridge.
const GFL = { C: { x: 860, y: 640 }, POOL: { x: 850, y: 430 }, EF: { x: 1075, y: 352 }, WF: { x: 606, y: 336 }, TOWN: { x: 860, y: 790 }, SHRINE: { x: 862, y: 772 },
  SORT: { x: 1190, y: 586 }, CAMP: { x: 1150, y: 852 }, GEN: { x: 1196, y: 456 }, BRIDGE: { x: 846, y: 1626 }, FOOT: { x: 640, y: 574 }, ISLET: { x: 850, y: 352 } };
// the scarp: one band of rock across the top of the map, its lip lowest where the river comes over
const GFL_ROCK = [[[170, -40], [1530, -40], [1530, 60], [1470, 150], [1360, 212], [1220, 248], [1110, 262], [1010, 268], [930, 262], [880, 268], [820, 268], [770, 262], [690, 258], [580, 250], [470, 214], [360, 160], [260, 90], [190, 30]]];
const GFL_RIVER = [[700, 500], [600, 586], [512, 676], [438, 752], [374, 842], [350, 980], [340, 1180], [400, 1400], [600, 1550], [860, 1622], [1120, 1690], [1390, 1800], [1740, 1870]];
const GFL_ROAD = [[780, 2020], [790, 1840], [830, 1700], [846, 1626], [870, 1480], [920, 1300], [962, 1160], [969, 1046]];
const gflRock = (x, y) => inPoly(x, y, GFL_ROCK[0]);
const gflWet = (x, y) => polyDist(x, y, GFL_RIVER) < 44 || hyp((x - GFL.POOL.x) / 172, (y - GFL.POOL.y) / 122) < 1;
// the wall stops at the foot of the scarp, and goes round the town at a respectful distance; three gates: the road,
// the water gate where the river leaves, and the water gate at the foot of the falls
// V26: the wall takes in both starglass faces whole (it used to run over the west one), and its 24 segments are laid
// so that every gate is a whole straight segment centred where it is needed: the west door at the end of the west
// trail, the water gate under the falls, the water gate where the river leaves (the river is led straight through it),
// and the road gate
const gflBump = (a, c, w, h) => h * Math.exp(-Math.pow(angDiff(a, c) / w, 2));
const GFL_FENCE = { cx: GFL.C.x, cy: GFL.C.y, n: 24, Rf: landFence(GFL.C.x, GFL.C.y, a => { const c = Math.cos(a), s = Math.sin(a); return 1 / Math.sqrt((c / 446) ** 2 + (s / 424) ** 2) + gflBump(a, -2.36, 0.4, 170) + gflBump(a, -0.74, 0.3, 100); }, (x, y) => gflRock(x, y + 8), { back: 6, rmin: 140, smooth: 1 }),
  gates: [Math.PI, Math.PI * 1.5, Math.PI - Math.PI / 12, Math.PI * 5 / 12] };
const GFL_PEN = [[652, 604], [810, 588], [890, 588], [1040, 592], [1090, 676], [1090, 730], [1080, 860], [1020, 960], [860, 1000], [700, 966], [640, 870], [622, 720]];
// the huts stand well apart (a walker can get between them), clear of the lane down to the pool and the east gate
const GFL_HUTS = (() => { const o = [], rnd = mulberry32(9419); for (let i = 0; i < 400 && o.length < 13; i++) { const a = rnd() * TAU, r = 96 + rnd() * 118, x = GFL.TOWN.x + Math.cos(a) * r * 1.14, y = GFL.TOWN.y + 14 + Math.sin(a) * r * 0.8; if (Math.abs(angDiff(a, -Math.PI / 2)) < 0.36 || Math.abs(angDiff(a, 0)) < 0.3 || o.some(([px, py]) => hyp(px - x, py - y) < 86) || hyp(x - GFL.SHRINE.x, y - GFL.SHRINE.y) < 96) continue; o.push([x, y, 15 + rnd() * 3]); } return o; })();
const GFL_FIRES = [[748, 812], [980, 760], [860, 900]];
const GFL_CAIRNS = [[808, 640], [912, 650], [770, 700], [952, 706]];
const GFL_STONES = [[850, 538], [842, 512], [856, 488], [846, 462], [858, 436], [848, 410], [854, 384]];
const GFL_TRUCK = [[810, 2040], [800, 1820], [836, 1690], [846, 1626], [876, 1480], [926, 1300], [964, 1160], [970, 1050], [1030, 1012], [1140, 990], [1220, 940], [1250, 820], [1256, 700], [1230, 640], [1176, 636], [1136, 680], [1150, 760], [1196, 900], [1110, 980], [1030, 1030], [978, 1060], [958, 1160], [906, 1300], [858, 1480], [826, 1640], [786, 1820], [776, 2040]];
const GFL_CABLE = [[1232, 338], [1250, 540]];
function gflRiverBody(g, pts, w, seed) {
  const rnd = mulberry32(seed || 3);
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
  pathSmooth(g, pts); g.strokeStyle = 'rgba(40,36,27,.95)'; g.lineWidth = w + 26; g.stroke();
  g.strokeStyle = 'rgba(58,52,38,.85)'; g.lineWidth = w + 12; g.stroke();
  g.strokeStyle = '#1a2322'; g.lineWidth = w; g.stroke(); g.strokeStyle = '#1e2928'; g.lineWidth = w * 0.6; g.stroke(); g.strokeStyle = '#223232'; g.lineWidth = w * 0.24; g.stroke();
  g.strokeStyle = 'rgba(150,170,160,.09)'; g.lineWidth = 1;
  for (let i = 0; i < pts.length * 30; i++) { const k = 1 + (rnd() * (pts.length - 1) | 0), t = rnd(), a = pts[k - 1], b = pts[k], ang = Math.atan2(b[1] - a[1], b[0] - a[0]), off = (rnd() - 0.5) * w * 0.7, x = a[0] + (b[0] - a[0]) * t - Math.sin(ang) * off, y = a[1] + (b[1] - a[1]) * t + Math.cos(ang) * off; g.beginPath(); g.moveTo(x - Math.cos(ang) * 7, y - Math.sin(ang) * 7); g.lineTo(x + Math.cos(ang) * 7, y + Math.sin(ang) * 7); g.stroke(); }
  g.restore();
}
// the falls: the river runs in a cut channel across the top of the scarp and drops off the lip into the pool
function gflFalls(g) {
  g.save(); g.lineCap = 'round';
  g.strokeStyle = 'rgba(14,12,10,.8)'; g.lineWidth = 78; g.beginPath(); g.moveTo(850, -40); g.lineTo(848, 120); g.lineTo(850, 262); g.stroke();
  g.strokeStyle = '#1d2726'; g.lineWidth = 56; g.stroke(); g.strokeStyle = '#26332f'; g.lineWidth = 30; g.stroke();
  const rnd = mulberry32(9420);
  g.strokeStyle = 'rgba(180,200,194,.22)'; g.lineWidth = 1.2; for (let i = 0; i < 70; i++) { const x = 826 + rnd() * 48, y = -30 + rnd() * 280; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd() - 0.5) * 2, y + 10 + rnd() * 14); g.stroke(); }
  // the plunge
  g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(820, 256, 68, 80);
  const gr = g.createLinearGradient(0, 250, 0, 340); gr.addColorStop(0, '#4c5f5b'); gr.addColorStop(0.5, '#8ea29d'); gr.addColorStop(1, '#c4d4ce');
  g.fillStyle = gr; g.beginPath(); g.moveTo(818, 252); g.lineTo(882, 252); g.lineTo(892, 338); g.lineTo(808, 338); g.closePath(); g.fill();
  for (let i = 0; i < 50; i++) { const x = 812 + rnd() * 76, y0 = 254 + rnd() * 50, L = 10 + rnd() * 30; g.strokeStyle = `rgba(232,240,236,${0.2 + rnd() * 0.35})`; g.lineWidth = 1 + rnd() * 2; g.beginPath(); g.moveTo(x, y0); g.lineTo(x + (x - 850) * 0.08, y0 + L); g.stroke(); }
  for (let i = 0; i < 30; i++) { const a = rnd() * TAU, d = rnd() * 64; g.fillStyle = `rgba(220,232,228,${0.06 + rnd() * 0.1})`; g.beginPath(); g.ellipse(850 + Math.cos(a) * d * 1.3, 350 + Math.sin(a) * d * 0.5, 12 + rnd() * 18, 7 + rnd() * 9, 0, 0, TAU); g.fill(); }
  g.restore();
}
function gflPool(g, ruins) {
  const P = GFL.POOL;
  g.fillStyle = 'rgba(44,41,31,.95)'; g.beginPath(); g.ellipse(P.x, P.y + 4, 186, 132, 0, 0, TAU); g.fill();
  g.fillStyle = '#1b2423'; g.beginPath(); g.ellipse(P.x, P.y, 172, 120, 0, 0, TAU); g.fill();
  g.fillStyle = '#152020'; g.beginPath(); g.ellipse(P.x, P.y - 24, 104, 64, 0, 0, TAU); g.fill();
  const r2 = mulberry32(5); g.fillStyle = '#4a463c'; for (let i = 0; i < 80; i++) { const a = r2() * TAU; g.beginPath(); g.arc(P.x + Math.cos(a) * (178 + r2() * 10), P.y + 4 + Math.sin(a) * (126 + r2() * 8), 2 + r2() * 3, 0, TAU); g.fill(); }
  g.strokeStyle = 'rgba(200,215,210,.1)'; g.lineWidth = 1.2; for (let i = 0; i < 6; i++) { g.beginPath(); g.ellipse(P.x, P.y - 70 + i * 7, 40 + i * 24, 14 + i * 9, 0, 0.2, Math.PI - 0.2); g.stroke(); }
  // glass glints where the shelf runs under the water
  g.fillStyle = 'rgba(150,210,198,.25)'; for (let i = 0; i < 60; i++) { const a = r2() * TAU, d = Math.sqrt(r2()); g.fillRect(P.x + Math.cos(a) * d * 150, P.y - 40 + Math.sin(a) * d * 50, 1.5, 1.5); }
}
// a starglass face in the cliff foot: the rock above it, cut steps where the saw has been, glass glinting
function gflFace(g, x, y, s, mined, seed) {
  g.save(); g.beginPath(); g.rect(x - 200 * s, y - 230 * s, 400 * s, 400 * s); g.clip();
  paintOutcrop(g, x, y, s, { mined, seed });
  g.restore();
  if (mined) { g.strokeStyle = 'rgba(170,220,208,.35)'; g.lineWidth = 1.4; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(x - 70 * s + k * 34 * s, y + 40 * s); g.lineTo(x - 70 * s + k * 34 * s, y + 70 * s); g.stroke(); } }
}
function gflRails(g, x, y, half, ruins) {
  for (const s of [-1, 1]) {
    g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x - half, y + s * 46 - 1, half * 2 + 4, 8);
    g.fillStyle = '#3a2e1e'; for (let k = -half + 4; k < half; k += 13) g.fillRect(x + k, y + s * 46 - 7, 5, 14);
    g.fillStyle = ruins ? '#262722' : '#2b2c28'; g.fillRect(x - half, y + s * 46 - 3, half * 2, 6); g.fillStyle = ruins ? '#33342e' : '#6a6c63'; g.fillRect(x - half, y + s * 46 - 1.5, half * 2, 3);
  }
  g.fillStyle = '#4a4c45'; for (const k of [-half - 8, half]) for (const s of [-1, 1]) g.fillRect(x + k, y + s * 46 - 7, 10, 14);
}
// a boardwalk on piles: the glass comes down off the shelf on it
function gflBoardwalk(g, pts, w) {
  g.save(); g.lineCap = 'butt'; g.lineJoin = 'round';
  polyPath(g, pts, false); g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = w + 4; g.save(); g.translate(4, 5); g.stroke(); g.restore();
  g.strokeStyle = '#4f4231'; g.lineWidth = w; g.stroke();
  for (let i = 1; i < pts.length; i++) { const [ax, ay] = pts[i - 1], [bx, by] = pts[i], L = hyp(bx - ax, by - ay), a = Math.atan2(by - ay, bx - ax); for (let d = 0; d < L; d += 5) { const px = ax + Math.cos(a) * d, py = ay + Math.sin(a) * d; g.strokeStyle = 'rgba(30,22,14,.6)'; g.lineWidth = 1; g.beginPath(); g.moveTo(px - Math.sin(a) * w / 2, py + Math.cos(a) * w / 2); g.lineTo(px + Math.sin(a) * w / 2, py - Math.cos(a) * w / 2); g.stroke(); } }
  g.restore();
}
// the camp wire: posts and three strands, with a gap at each gate
function gflPen(g, pts, gates) {
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    if (gates.includes(i)) { for (const [x, y] of [pts[i], pts[(i + 1) % n]]) { g.fillStyle = '#2b2c28'; g.fillRect(x - 3, y - 3, 6, 6); } continue; }
    const [ax, ay] = pts[i], [bx, by] = pts[(i + 1) % n], L = hyp(bx - ax, by - ay), a = Math.atan2(by - ay, bx - ax);
    g.save(); g.translate(ax, ay); g.rotate(a);
    g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 1; g.beginPath(); g.moveTo(2, 3); g.lineTo(L + 2, 3); g.stroke();
    g.strokeStyle = 'rgba(165,165,150,.6)'; g.lineWidth = 0.7; for (const yy of [-1.6, 0, 1.6]) { g.beginPath(); g.moveTo(0, yy); g.lineTo(L, yy); g.stroke(); }
    g.fillStyle = '#2b2c28'; for (let k = 0; k <= L; k += 18) g.fillRect(k - 1.5, -2.2, 3, 4.4);
    g.restore();
  }
}
// a spirit pole: a carved post with a shard of starglass bound to the top (kept: we didn't take these down)
function gflPole(g, x, y) { g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.arc(x + 3, y + 4, 4.5, 0, TAU); g.fill(); g.fillStyle = '#3a2f20'; g.beginPath(); g.arc(x, y, 4, 0, TAU); g.fill(); g.fillStyle = '#9fd6c9'; g.save(); g.translate(x, y); g.rotate(0.6); g.fillRect(-1.6, -8, 3.2, 8); g.restore(); }
// the wash trough at the shore: planks out into the water, glass laid on mats to dry
function gflWash(g, x, y, a) {
  g.save(); g.translate(x, y); g.rotate(a);
  g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(-3, -9, 40, 22); g.fillStyle = '#5a4a32'; g.fillRect(-6, -11, 40, 22);
  g.strokeStyle = 'rgba(30,22,14,.7)'; g.lineWidth = 1; for (let k = -4; k < 34; k += 5) { g.beginPath(); g.moveTo(k, -11); g.lineTo(k, 11); g.stroke(); }
  g.restore();
  paintFishMat(g, x - 22, y + 10, a + 0.2, (x | 0) + 3);
  g.fillStyle = '#7fb0a6'; for (let i = 0; i < 6; i++) g.fillRect(x - 32 + i * 4.5, y + 6 + (i % 2) * 5, 3.5, 2);
}
function gflDrawStruct(e) {
  const t = G ? G.t : 0, lv = e.lv || 1;
  drawGlassRig(e.x, e.y, t, 1, e.dead);
  if (lv >= 2) drawGlassRig(GFL.WF.x, GFL.WF.y, t + 2.1, 1, e.dead);
  if (lv >= 3) {
    // the core drill, set into the face behind the falls' spray
    const x = GFL.EF.x + 78, y = GFL.EF.y - 8;
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(-16, -12, 38, 38);
    ctx.strokeStyle = e.dead ? '#3a2a18' : '#8a6a2a'; ctx.lineWidth = 2.4;
    for (const [cx, cy] of [[-18, -18], [18, -18], [-18, 18], [18, 18]]) { ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx * 0.3, cy * 0.3); ctx.stroke(); }
    ctx.lineWidth = 1.2; ctx.strokeRect(-18, -18, 36, 36); ctx.beginPath(); ctx.moveTo(-18, -18); ctx.lineTo(18, 18); ctx.moveTo(18, -18); ctx.lineTo(-18, 18); ctx.stroke();
    ctx.save(); ctx.rotate(e.dead ? 0 : t * 1.6); ctx.fillStyle = '#3c3d38'; ctx.fillRect(-7, -7, 14, 14); ctx.fillStyle = '#8fbcb2'; ctx.fillRect(-3, -3, 6, 6); ctx.restore();
    ctx.restore();
  }
}
// Starglass carried by hand (also used by Thornback Rise): a basket of cut shards, or one slab held in both arms.
const GFL_carry0 = lifeCarry;
lifeCarry = function (c) {
  if (c === 'glass') {
    ctx.fillStyle = '#5a4630'; ctx.beginPath(); ctx.ellipse(-6.5, 0, 5, 5.6, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(30,22,14,.75)'; ctx.lineWidth = 0.8; for (let k = -4; k <= 4; k += 2.6) { ctx.beginPath(); ctx.moveTo(-11, k); ctx.lineTo(-2.5, k); ctx.stroke(); }
    for (const [dx, dy, a] of [[-8, -1.5, 0.4], [-5, 2, -0.6], [-6.5, -3, 1.2], [-9, 2.4, -0.2]]) { ctx.save(); ctx.translate(dx, dy); ctx.rotate(a); ctx.fillStyle = '#7fb0a6'; ctx.fillRect(-2.2, -1, 4.4, 2); ctx.fillStyle = 'rgba(230,250,244,.8)'; ctx.fillRect(-2.2, -1, 4.4, 0.7); ctx.restore(); }
    return;
  }
  if (c === 'slab') { ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.fillRect(4, -7, 8, 16); ctx.fillStyle = '#4d7672'; ctx.fillRect(3, -8, 7, 16); ctx.fillStyle = '#9fd6c9'; ctx.fillRect(3, -8, 7, 2.4); return; }
  GFL_carry0(c);
};
defSite('gf', {
  w: 1700, h: 2040, treeN: 240, brushN: 50,
  B: GFL.C, fence: GFL_FENCE,
  waterGates: [Math.PI * 1.5, Math.PI - Math.PI / 12],
  // V26: on the wall, the guns stand where the fighting is: both corners of the shelf (the installation) and the east side
  wallTurrets: [-0.6, -2.45, 0.35],
  struct: { x: GFL.EF.x, y: GFL.EF.y, r: 46, hp: 2600 },
  drawStruct: gflDrawStruct,
  turrets: [[1172, 448], [560, 760], [1214, 980]],
  covers: [{ x: 904, y: 1000, a: 1.31 + 0.3 }, { x: 1036, y: 990, a: 1.31 - 0.3 }, { x: 1272, y: 720, a: 0.05 }, { x: 586, y: 468, a: Math.PI + 0.3 }, { x: 1250, y: 520, a: -0.3 }],
  floods: [[640, 436], [1150, 410], [742, 1004], [960, 1040], [1262, 780]],
  dirs: ['N', 'W', 'E', 'S'],
  edges: { N: [[90, -24, 50], [1620, -24, 50]], W: [[-24, 640, 140], [-24, 1000, 140]], E: [[1724, 640, 140], [1724, 1000, 140]], S: [[700, 2064, 120], [1100, 2064, 120]] },
  mech: [1080, 930, -Math.PI / 2], hold: [1110, 470], healR: 230,
  retake: { counterDirs: ['W', 'E'], dz: { x: 770, y: 1850 }, lander: { x: 866, y: 1910 }, mech: [770, 1775], squad: [770, 1830], road: { x: 930, y: 1290 }, wall: { x: 968, y: 1070 }, R: 380,
    ambush: [[['spear', 700, 1460], ['spear', 718, 1482], ['spear', 690, 1490], ['archer', 726, 1450]], [['spear', 1000, 1420], ['archer', 1020, 1436], ['archer', 994, 1448]]],
    occ: [[1020, 400], [1130, 420], [980, 560], [1180, 640], [760, 640], [960, 640], [700, 860], [1000, 900], [860, 960]], occA: [[640, 420], [1240, 520], [860, 1000], [1060, 980], [700, 980]] },
  tour: { mech: [1060, 960, -Math.PI / 2], squad: [1110, 930], pts: [[1080, 440], [1200, 640], [1176, 900], [860, 570], [640, 440], [600, 640], [1000, 1000], [760, 1000], [1240, 520]] },
  view: { x: 870, y: 640, w: 1040 },
  noTree: (x, y, r) => noTreeFence(GFL_FENCE, 70)(x, y, r) || inRock(GFL_ROCK, x, y, r + 12) || polyDist(x, y, GFL_ROAD) < 30 + r,
  base(spec, mode, st) {
    spec.noTree = this.noTree;
    spec.streams.push({ pts: GFL_RIVER, w: 84, fords: [], bridges: [[GFL.BRIDGE.x, GFL.BRIDGE.y], [GFL.FOOT.x, GFL.FOOT.y]] }, { pts: [[770, 430], [930, 430]], w: 220, fords: [] }, { pts: [[850, 262], [850, 330]], w: 48, fords: [] });
    spec.roads.push({ pts: GFL_ROAD, w: 40 });
    spec.trails.push([[1306, 660], [1500, 640], [1724, 680]], [[424, 640], [330, 641], [220, 614], [-20, 646]]);
    spec.brushF.push([380, 1060, 46], [1380, 1100, 46], [560, 1340, 44], [1100, 1400, 46], [1460, 1500, 42], [260, 1600, 44], [1420, 360, 40]);
    spec.obst.push(...rockObst(GFL_ROCK));
    for (const [x, y, r] of GFL_HUTS) { spec.obst.push([x, y, r + 2]); spec.block.push([x, y, r]); }
    spec.obst.push([GFL.SHRINE.x, GFL.SHRINE.y, 30], [GFL.SORT.x - 18, GFL.SORT.y, 24], [GFL.SORT.x + 22, GFL.SORT.y, 24], [GFL.CAMP.x - 20, GFL.CAMP.y, 20], [GFL.CAMP.x + 20, GFL.CAMP.y, 20], [GFL.GEN.x, GFL.GEN.y, 14], [1072, 640, 14]);
  },
  paint(g, st, ruins) {
    const lv = st.drill || 1, rnd = mulberry32(9419), P = GFL.POOL;
    paintClearing(g, GFL_FENCE, { seed: 94, out: 70, stumps: 26, skip: (x, y) => gflWet(x, y) || gflRock(x, y) });
    // the river out of the pool, round the west side and away under the road bridge; the plunge pool; the scarp
    gflRiverBody(g, GFL_RIVER, 84, 9);
    paintBanks(g, { pts: GFL_RIVER, w: 84 }, 95, (x, y) => polyDist(x, y, GFL_ROAD) < 30 || gflRock(x, y));
    gflPool(g, ruins);
    // the wet shelf at the foot of the scarp, on both sides of the plunge
    g.fillStyle = 'rgba(42,46,44,.92)'; polyPath(g, [[520, 250], [700, 262], [850, 272], [1000, 268], [1230, 250], [1250, 330], [1186, 420], [1050, 420], [1010, 360], [700, 360], [640, 412], [540, 380]]); g.fill();
    g.fillStyle = 'rgba(150,200,190,.08)'; for (let i = 0; i < 400; i++) g.fillRect(540 + rnd() * 690, 262 + rnd() * 140, 1.5, 1.5);
    paintRock(g, GFL_ROCK[0], 9419);
    gflFace(g, GFL.EF.x, GFL.EF.y - 24, 0.66, !ruins, 9421); gflFace(g, GFL.WF.x, GFL.WF.y - 24, 0.54, !ruins && lv >= 2, 9422);
    gflFalls(g);
    gflRails(g, GFL.EF.x, GFL.EF.y, 128, ruins); if (lv >= 2 || ruins) gflRails(g, GFL.WF.x + 2, GFL.WF.y, 104, ruins || lv < 2);
    // the islet under the falls with its shrine cairn, and the stepping stones out to it
    for (const [x, y] of GFL_STONES) { g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(x + 2, y + 3, 9, 6, 0, 0, TAU); g.fill(); g.fillStyle = '#58554a'; g.beginPath(); g.ellipse(x, y, 9, 6, 0.3, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.08)'; g.beginPath(); g.ellipse(x - 2, y - 2, 4, 2, 0, 0, TAU); g.fill(); }
    g.fillStyle = '#48453c'; g.beginPath(); g.ellipse(GFL.ISLET.x, GFL.ISLET.y, 26, 15, 0, 0, TAU); g.fill(); paintCairn(g, GFL.ISLET.x, GFL.ISLET.y - 2, 41);
    // the town: kept. Paths between the huts, the shrine house, cairns down to the water, spirit poles on the shore
    paintGravel(g, GFL_PEN, { col: 'rgba(54,46,34,.8)', seed: 95 });
    { const ring = []; for (let i = 0; i <= 24; i++) { const a = i / 24 * TAU; ring.push([GFL.SHRINE.x + Math.cos(a) * 112, GFL.SHRINE.y + 14 + Math.sin(a) * 78]); } paintFootpath(g, ring, 12, 'rgba(96,84,60,.4)');
      for (const [x, y] of GFL_HUTS) { const a = Math.atan2(y - GFL.SHRINE.y - 14, x - GFL.SHRINE.x), rx = GFL.SHRINE.x + Math.cos(a) * 112, ry = GFL.SHRINE.y + 14 + Math.sin(a) * 78; paintFootpath(g, [[rx, ry], [(rx + x) / 2 + 6, (ry + y) / 2 - 4], [x, y]], 7, 'rgba(92,80,58,.34)'); }
      paintFootpath(g, [[1080, 704], [1000, 720], [960, 740]], 10, 'rgba(96,84,60,.4)'); }
    paintFootpath(g, [[860, 740], [850, 640], [850, 560]], 14, 'rgba(100,88,64,.45)');
    if (!ruins) { paintGarden(g, 700, 900, 40, 26, 0.3, 91); paintGarden(g, 1010, 890, 34, 24, -0.4, 92); paintGarden(g, 960, 960, 30, 20, 0.1, 93); }
    const hr = mulberry32(94);
    for (const [x, y, r] of GFL_HUTS) drawHut(g, x, y, r, hr);
    drawLonghouse(g, GFL.SHRINE.x, GFL.SHRINE.y, 62, 32);
    for (const [x, y] of GFL_FIRES) drawFirePit(g, x, y, 8);
    GFL_CAIRNS.forEach(([x, y], i) => paintCairn(g, x, y, 60 + i));
    for (const [x, y] of [[760, 566], [800, 556], [906, 556], [946, 566], [700, 590], [1004, 584]]) gflPole(g, x, y);
    if (!ruins) { paintPots(g, 920, 800, 4, 6); paintPots(g, 770, 760, 3, 7); for (const [x, y, a] of [[720, 700, 0.6], [1000, 700, -0.4], [800, 950, 0.1], [940, 660, 0.2], [690, 820, 1.4]]) paintRack(g, x, y, a, (x + y) | 0);
      // lean-tos and woodpiles between the huts, the communal fire ring by the shrine house
      for (const [x, y, a] of [[740, 660, 0.4], [990, 640, -0.5], [660, 760, 1.5], [1040, 820, -1.3], [760, 930, 0.2]]) drawLeanTo(g, x, y, a);
      withCtx(g, () => { logPile(830, 660, 3, 26); logPile(1010, 760, 2, 22); logPile(700, 880, 3, 24); });
      paintGarden(g, 1040, 900, 30, 20, 0.5, 89); paintGarden(g, 680, 700, 28, 20, -0.2, 88); paintFishMat(g, 980, 840, 0.4, 87); paintFishMat(g, 740, 850, -0.5, 86); }
    gflPen(g, GFL_PEN, [1, 4]);
    paintWatchtower(g, 1104, 646, 1, ruins);
    paintSign(g, 1104, 612, 'LABOUR CAMP · NO ENTRY', 0);
    // the river inside the wall: a plank footbridge over it below the pool
    paintFootpath(g, [[404, 640], [470, 626], [540, 580], [600, 538]], 14, 'rgba(96,84,60,.5)');   // V26: the west trail comes in through the west door to the footbridge
    paintBridge(g, GFL.FOOT.x, GFL.FOOT.y, Math.atan2(586 - 500, 600 - 700) + Math.PI / 2, 110, 18);
    // the works on the east shore: the boardwalk down off the shelf, the wash planks, the sorting shed, crates
    gflBoardwalk(g, [[1120, 412], [1130, 470], [1160, 530], [1172, 560]], 22);
    if (!ruins) { gflWash(g, 1018, 498, -0.5); gflWash(g, 1038, 534, -0.3); }
    paintGravel(g, [[1110, 540], [1290, 530], [1300, 680], [1190, 700], [1110, 650]], { col: 'rgba(72,68,56,.85)', seed: 96 });
    paintHut(g, GFL.SORT.x, GFL.SORT.y, 84, 46, 0.05, { col: '#585b50', label: 'SORTING', ruins, rust: true });
    for (let i = 0; i < 3 + lv * 2; i++) { const x = 1238 + (i % 3) * 14, y = 630 + Math.floor(i / 3) * 14; if (ruins) drawCrate(g, x + rnd() * 9, y + rnd() * 9); else glassCrate(g, x, y); }
    if (!ruins && lv >= 2) { g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(1138, 628, 34, 16); g.fillStyle = '#5a4a32'; g.fillRect(1134, 624, 34, 16); for (let i = 0; i < 6; i++) { g.fillStyle = '#7fb0a6'; g.fillRect(1137 + i * 5, 627 + (i % 2) * 6, 3.5, 2); } }
    paintGen(g, GFL.GEN.x, GFL.GEN.y, Math.PI / 2, ruins); if (lv >= 2) paintGen(g, GFL.GEN.x + 28, GFL.GEN.y + 4, Math.PI / 2, ruins);
    if (!ruins) { g.strokeStyle = '#1b1c18'; g.lineWidth = 2; g.beginPath(); g.moveTo(GFL.GEN.x - 6, GFL.GEN.y - 16); g.quadraticCurveTo(1220, 380, GFL.EF.x + 140, GFL.EF.y); g.stroke(); }
    paintDrums(g, 1212, 494, 4, 97, '#5a5c46');
    // the cableway from the face down to the shed (level 2): two pylons and the rope
    if (lv >= 2 || ruins) { for (const [x, y] of GFL_CABLE) { g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x - 6, y - 4, 16, 16); g.fillStyle = ruins ? '#2a2016' : '#4a3a26'; g.fillRect(x - 8, y - 8, 16, 16); g.strokeStyle = '#2e2416'; g.lineWidth = 1.4; g.strokeRect(x - 8, y - 8, 16, 16); g.beginPath(); g.moveTo(x - 8, y - 8); g.lineTo(x + 8, y + 8); g.stroke(); } if (!ruins) { g.strokeStyle = 'rgba(30,30,26,.9)'; g.lineWidth = 1.2; for (const s of [-3, 3]) { g.beginPath(); g.moveTo(GFL_CABLE[0][0] + s, GFL_CABLE[0][1]); g.lineTo(GFL_CABLE[1][0] + s, GFL_CABLE[1][1]); g.stroke(); } } }
    // the company camp in the south-east
    paintGravel(g, [[1110, 820], [1270, 812], [1290, 960], [1150, 980], [1100, 920]], { col: 'rgba(70,66,52,.8)', seed: 98 });
    paintHut(g, GFL.CAMP.x, GFL.CAMP.y, 84, 38, 0, { col: '#5f6152', label: 'BUNKS', ruins, rust: true });
    paintTent(g, 1128, 914, 56, 38, 0.06, '#5a5a44', ruins);
    paintMast(g, 1270, 860, 30);
    if (!ruins) { paintWashLine(g, 1126, 930, 1176, 952, 99); withCtx(g, () => drawJeep(1080, 1000, 0.2)); }
    paintCrates(g, 1150, 990, 4, 99); paintDrums(g, 1268, 990, 4, 100);
    // the road: in over the bridge, up to the south gate, and round to the shed
    paintBridge(g, GFL.BRIDGE.x, GFL.BRIDGE.y, Math.atan2(1500 - 1700, 860 - 830), 150, 40);
    paintRuts(g, [[1018, 1050], [1060, 1010], [1140, 995], [1220, 940], [1250, 820], [1250, 690]], 28, 0.36);
    paintSign(g, 1110, 1096, 'GLASSFALL · SCRAPLINE MINING', 0);
    paintStencil(g, 'GLASSFALL', 1200, 532, 12, 0, 'rgba(220,178,78,.38)');
    if (ruins) for (let i = 0; i < 10; i++) paintBurntHut(g, 1100 + rnd() * 180, 440 + rnd() * 500, 10 + rnd() * 14, 800 + i);
  },
  live(t, st, still) {
    // the falls never stop: white streaks running down the plunge, spray drifting over the pool
    for (let i = 0; i < 9; i++) { const k = ((t * 1.3 + i / 9) % 1), x = 816 + ((i * 37) % 68); ctx.strokeStyle = `rgba(240,246,244,${0.35 * (1 - k)})`; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x, 254 + k * 70); ctx.lineTo(x + (x - 850) * 0.06, 266 + k * 70); ctx.stroke(); }
    for (let i = 0; i < 4; i++) { const k = ((t * 0.18 + i / 4) % 1); ctx.fillStyle = `rgba(220,232,228,${0.1 * (1 - k)})`; ctx.beginPath(); ctx.ellipse(850 + Math.sin(t * 0.3 + i) * 30, 350 + k * 40, 30 + k * 30, 12 + k * 10, 0, 0, TAU); ctx.fill(); }
    for (let i = 0; i < GFL_FIRES.length; i++) drawSmokeWisp(GFL_FIRES[i][0], GFL_FIRES[i][1], t, i * 0.3);
    drawPennant(1268, 858, t);
    // cable buckets riding down the rope to the shed (level 2)
    if ((st && st.drill >= 2) && !(G && G.ms && G.ms.life && G.ms.life.threat && !still)) { const [a, b] = GFL_CABLE; for (let i = 0; i < 3; i++) { const k = ((t * 0.07 + i / 3) % 1), x = a[0] + (b[0] - a[0]) * k, y = a[1] + (b[1] - a[1]) * k; ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.fillRect(x - 3, y + 2, 10, 8); ctx.fillStyle = '#5a4630'; ctx.fillRect(x - 5, y - 4, 10, 9); ctx.fillStyle = '#7fb0a6'; ctx.fillRect(x - 3, y - 3, 6, 3); } }
  },
  life: {
    threatR: 480, pen: [GFL.TOWN.x, GFL.TOWN.y + 20, 90], shelters: [[GFL.CAMP.x, GFL.CAMP.y + 24], [GFL.SORT.x, GFL.SORT.y + 28]],
    actors: [
      // on the east face, under the gantry: chiselling the blocks free
      { k: 'oskai', at: [1014, 336, -0.4], act: 'hammer' }, { k: 'oskai', at: [1134, 372, -2.6], act: 'hammer' }, { k: 'oskai', at: [1066, 404, -1.6], act: 'hammer', lv: 2 },
      // carrying the cut glass down the boardwalk to the shed
      { k: 'oskai', path: [[1100, 400], [1124, 452], [1158, 526], [1180, 566]], v: 13, carry: 'glass', load: 'out', stops: { 0: [4, 'idle', -1.6], 3: [4, 'idle', Math.PI / 2] } },
      { k: 'oskai', path: [[1100, 400], [1124, 452], [1158, 526], [1180, 566]], v: 13, carry: 'glass', load: 'out', stops: { 0: [4, 'idle', -1.6], 3: [4, 'idle', Math.PI / 2] }, ph: 0.5 },
      // washing glass at the planks on the east shore, and sorting it at the tables
      { k: 'oskai', at: [1004, 486, Math.PI - 0.5], act: 'wash' }, { k: 'oskai', at: [1026, 524, Math.PI - 0.3], act: 'wash' },
      { k: 'oskai', path: [[1180, 566], [1110, 520], [1040, 516]], v: 12, carry: 'glass', load: 'back', stops: { 0: [5, 'idle'], 2: [5, 'wash', Math.PI] }, ph: 0.3 },
      { k: 'oskai', at: [1150, 620, -Math.PI / 2], act: 'wash', lv: 2 },
      // the west face (level 2), and the long carry round the pool shore to the shed
      { k: 'oskai', at: [556, 322, -0.3], act: 'hammer', lv: 2 }, { k: 'oskai', at: [654, 352, -2.4], act: 'hammer', lv: 2 },
      { k: 'oskai', path: [[630, 400], [650, 470], [700, 556], [850, 566], [1000, 580], [1150, 600]], v: 15, carry: 'glass', load: 'out', stops: { 0: [4, 'idle', -1.6], 5: [4, 'idle', 0] }, lv: 2 },
      // the town: the shrine keeper, the cook, two resting, water up from the pool, a gardener
      { k: 'oskai', at: [GFL.SHRINE.x - 4, GFL.SHRINE.y - 40, -Math.PI / 2], act: 'idle' },
      { k: 'oskai', at: [GFL_FIRES[1][0] + 12, GFL_FIRES[1][1], Math.PI], act: 'cook' },
      { k: 'oskai', at: [GFL_FIRES[0][0] - 12, GFL_FIRES[0][1] + 4, 0], act: 'sit' }, { k: 'oskai', at: [GFL_FIRES[2][0] + 10, GFL_FIRES[2][1] - 10, 2.2], act: 'sit' },
      { k: 'oskai', path: [[860, 740], [850, 640], [850, 556]], v: 14, carry: 'water', load: 'back', stops: { 0: [6, 'idle'], 2: [5, 'idle', -Math.PI / 2] } },
      { k: 'oskai', at: [704, 896, 0.3], act: 'dig' },
      // the company: a cutter at each gantry, the cableway hand, the foreman at the shed, the mechanic, the cook
      { k: 'crew', at: [GFL.EF.x + 150, GFL.EF.y - 6, Math.PI], act: 'wrench', col: '#a0602c' },
      { k: 'crew', at: [GFL.WF.x - 124, GFL.WF.y + 6, 0], act: 'tally', col: '#7d6a4e', lv: 2 },
      { k: 'crew', path: [[1140, 560], [1290, 560], [1270, 660]], v: 12, stops: { 0: [6, 'tally', 2.6], 2: [6, 'tally', Math.PI] }, col: '#8a5a2c' },
      { k: 'crew', at: [GFL.GEN.x, GFL.GEN.y + 20, -Math.PI / 2], act: 'wrench', col: '#5d6e7a', hat: '#c9c2ad' },
      { k: 'crew', at: [1214, 930, Math.PI], act: 'cook', col: '#c9c2ad', hat: '#c9c2ad', hideIn: true },
      { k: 'crew', at: [1160, 316, Math.PI / 2], act: 'idle', col: '#a0602c', lv: 2 },
      // guards: the camp gate tower, the camp gate, the footbridge, the shelf, the road bridge, one walking the wall
      { k: 'guard', at: [1104, 646, Math.PI], act: 'watch' },
      { k: 'guard', at: [1060, 700, Math.PI], act: 'watch' },
      { k: 'guard', at: [668, 560, Math.PI * 0.8], act: 'watch' },
      { k: 'guard', at: [1000, 420, -2.2], act: 'watch' },
      { k: 'guard', at: [880, 1600, Math.PI / 2], act: 'watch' },
      { k: 'guard', path: [[600, 960], [860, 1030], [1140, 1000], [1280, 760], [1260, 480]], v: 14, stops: { 1: [6, 'watch', Math.PI / 2], 3: [5, 'watch', 0], 4: [5, 'watch', -0.6] } },
    ],
    vehicles: [{ k: 'truck', tk: 'box', path: GFL_TRUCK, loop: true, v: 42, stops: { 13: [14] }, ph: 0.25 }],
  },
});
