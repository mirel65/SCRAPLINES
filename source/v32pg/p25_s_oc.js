// ================= Kethra: the crater mine under the city =================
// The city was kept. Its terraces still ring the crater: the houses, the market, the hall and the shrine, the stairs
// and the avenues, with the scars of the assault on them (burnt houses by the south gate, the breaches in the rim
// wall, the lower wall pulled down). The company works the crater floor: an open pit with benches where the Oskai
// diggings were, a pit head over their old shaft, the stockpile on their old ore heap, and the old galleries in the
// inner face opened up one by one. A sector of the lower terrace by the Great Stair is wired off as the labour camp,
// with a guard post at its gates; the Oskai who stayed carry ore up and down the stairs all day. When the fence is
// bought it runs along the line of the old lower wall, with a gate at the head of each stair. The road comes in
// through the south gate and down the avenue to the loading bin at the head of the Great Stair.
const OCL = { C: { x: 1100, y: 1100 }, PIT: { x: 960, y: 1118 }, HEAD: { x: 1214, y: 1058 }, PILE: { x: 1330, y: 1180 }, TALLY: { x: 1190, y: 1352 },
  BUNKS: { x: 990, y: 1350 }, GEN: { x: 1300, y: 994 }, BIN: { x: 1146, y: 1618 }, OFF: { x: -100, y: -150 } };
const oclAt = (deg, R) => ({ x: OCL.C.x + Math.cos(deg * Math.PI / 180) * R, y: OCL.C.y + Math.sin(deg * Math.PI / 180) * R });
const oclXY = (deg, R) => { const p = oclAt(deg, R); return [p.x, p.y]; };
const OCL_FR = 480;   // the fence: along the old lower wall, at the top of the inner face
const OCL_FENCE = { cx: OCL.C.x, cy: OCL.C.y, Rf: ovalFence(OCL_FR, OCL_FR, [[6, 0.006, 0.4], [9, 0.004, 1.3]]), gates: [Math.PI / 2, -Math.PI / 2] };
// the labour camp: the stretch of the lower terrace between the Great Stair and the hall, wired off
const OCL_CAMP_A = [112, 160];
const OCL_CAMP = (() => { const o = [], [a0, a1] = OCL_CAMP_A; for (let k = 0; k <= 8; k++) o.push(oclXY(a0 + (a1 - a0) * k / 8, 492)); for (let k = 8; k >= 0; k--) o.push(oclXY(a0 + (a1 - a0) * k / 8, 664)); return o; })();
// the galleries we have opened: one at the start, two more at drill level 2
const OCL_GALL = [[0, 1], [315, 2], [45, 2]];
const OCL_HAUL = [[1004, 1150], [1060, 1120], [1120, 1112], [1200, 1132], [1286, 1162]];
const OCL_STAIR = [[1300, 1214], [1200, 1300], [1120, 1420], [1110, 1520], [1112, 1580], [1140, 1608]];
const OCL_TRUCK = [[1100, 2440], [1096, 2200], [1100, 1980], [1100, 1820], [1100, 1700], [1130, 1650], [1176, 1640], [1168, 1680], [1120, 1700], [1104, 1820], [1104, 1980], [1104, 2200], [1108, 2440]];
const OCL_CARTS = lifeResolve({ vehicles: [
  { k: 'cart', path: OCL_HAUL, v: 16, stops: { 0: [8], 4: [8] }, smooth: 0 },
  { k: 'cart', path: OCL_HAUL, v: 16, stops: { 0: [8], 4: [8] }, smooth: 0, ph: 0.5 },
] }, {}).vehicles;
// the city is the raid map's, moved so its crater sits at OCL.C
function oclCity(g, ruins) {
  g.save(); g.translate(OCL.OFF.x, OCL.OFF.y); paintKethra(g);
  // the assault's scars: burnt houses along the way in from the south gate and round the breaches
  const rnd = mulberry32(17790);
  for (const h of KC_HOUSES) { const a = kAng(h.x, h.y); if ((a > 60 && a < 125 && rnd() < 0.5) || (a > 200 && a < 240 && rnd() < 0.4) || rnd() < 0.08 || (ruins && rnd() < 0.3)) paintBurntHut(g, h.x, h.y, (h.r || 16) * 1.1, (h.x * 3 + h.y) | 0); }
  g.restore();
}
// the rim wall: still standing round most of the crater, broken where we came through; the lower wall pulled down
function oclWalls(g) {
  const rnd = mulberry32(17791), C = OCL.C;
  const breach = a => { const d = (a * 180 / Math.PI + 360) % 360; return (d > 100 && d < 112) || (d > 226 && d < 236) || (d > 58 && d < 64); };
  withCtx(g, () => {
    for (const s of ringGeom(C.x, C.y, 870, [Math.PI / 2, -Math.PI / 2]).segs) drawKStoneWall(Object.assign({}, s, { L: hyp(s.bx - s.ax, s.by - s.ay), th: 11, hp: 1, maxHp: 1 }), breach(s.am));
    for (const s of ringGeom(C.x, C.y, 470, [Math.PI / 2, -Math.PI / 2]).segs) if (!s.gate) drawKStoneWall(Object.assign({}, s, { L: hyp(s.bx - s.ax, s.by - s.ay), th: 9, hp: 1, maxHp: 1 }), rnd() < 0.8);
    for (const d of [62, 118, 20, 160, 215, 325, 245, 295]) { const p = oclAt(d, 870); drawKStoneTower({ x: p.x, y: p.y, hp: 1, maxHp: 1 }, d === 118 || d === 245); }
  });
}
// the company pit: benches stepping down through the old diggings to a violet floor
function oclPit(g, lv, ruins) {
  const P = OCL.PIT, rnd = mulberry32(1778);
  for (let i = 0; i < 4 + (lv >= 2 ? 1 : 0); i++) { const w = 330 - i * 62, h = 236 - i * 46; g.fillStyle = ['#4a453c', '#433e35', '#3c372f', '#35302a', '#2f2a25'][i]; rrect(g, P.x - w / 2, P.y - h / 2, w, h, 40 - i * 6); g.fill(); g.strokeStyle = i % 2 ? 'rgba(170,160,135,.22)' : 'rgba(0,0,0,.4)'; g.lineWidth = 2; g.stroke(); }
  g.save(); rrect(g, P.x - 70, P.y - 50, 140, 100, 14); g.clip(); for (const [ax, ay, bx, by] of [[-60, -20, 60, 25], [-30, 40, 40, -45], [-55, 10, 10, -45]]) kVein(g, [[P.x + ax, P.y + ay], [P.x + (ax + bx) / 2 + 8, P.y + (ay + by) / 2 - 6], [P.x + bx, P.y + by]], 9, rnd); g.restore();
  for (const [dx, dy, s] of [[-20, -10, 0.45], [25, 15, 0.38], [-35, 25, 0.3]]) kCrystals(g, P.x + dx, P.y + dy, s, 40 + dx);
  // the bench ramp spiralling down the east side, and the haul road out of it to the stockpile
  g.strokeStyle = 'rgba(96,86,66,.85)'; g.lineWidth = 24; g.lineCap = 'round'; pathSmooth(g, [[P.x + 40, P.y + 20], [P.x + 110, P.y + 40], [P.x + 150, P.y - 10]]); g.stroke();
  paintRuts(g, [[P.x + 150, P.y - 10], ...OCL_HAUL.slice(1)], 30, 0.5);
  if (!ruins) { for (let i = 0; i < OCL_HAUL.length - 1; i++) { const [ax, ay] = OCL_HAUL[i], [bx, by] = OCL_HAUL[i + 1]; g.strokeStyle = 'rgba(30,24,16,.5)'; g.lineWidth = 1.2; for (const s of [-6, 6]) { const a = Math.atan2(by - ay, bx - ax), nx = -Math.sin(a) * s, ny = Math.cos(a) * s; g.beginPath(); g.moveTo(ax + nx, ay + ny); g.lineTo(bx + nx, by + ny); g.stroke(); } } }
}
// an old gallery opened up: timber sets in the arch, a lamp, a plank way out over the spoil
function oclGallery(g, deg, ruins) {
  const a = deg * Math.PI / 180, R = 436, x = OCL.C.x + Math.cos(a) * R, y = OCL.C.y + Math.sin(a) * R;
  g.save(); g.translate(x, y); g.rotate(a + Math.PI / 2);
  g.fillStyle = ruins ? '#2a2016' : '#5a4630'; g.fillRect(-23, -16, 6, 30); g.fillRect(17, -16, 6, 30); g.fillRect(-25, -19, 50, 6);
  g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(-12, 14, 28, 40);
  g.fillStyle = '#4f4231'; g.fillRect(-10, 12, 20, 40); g.strokeStyle = 'rgba(30,22,14,.7)'; g.lineWidth = 1; for (let k = 14; k < 52; k += 5) { g.beginPath(); g.moveTo(-10, k); g.lineTo(10, k); g.stroke(); }
  g.restore();
  if (!ruins) { const gr = g.createRadialGradient(x, y, 0, x, y, 46); gr.addColorStop(0, 'rgba(230,190,100,.22)'); gr.addColorStop(1, 'rgba(230,190,100,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, 46, 0, TAU); g.fill(); }
  paintHeap(g, x - Math.cos(a) * 64 + Math.sin(a) * 30, y - Math.sin(a) * 64 - Math.cos(a) * 30, 20, 14, HEAP_SPOIL, deg);
}
function oclStructDraw(e) {
  const t = G ? G.t : 0;
  drawHeadframe(e.x, e.y, t, e.lv, e.dead);
  if (e.lv >= 3) {
    // the new shaft through the crater floor: a concrete collar and a second, bigger wheel beside the old pit head
    const x = e.x - 6, y = e.y - 104;
    ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.fillRect(x - 24, y - 20, 56, 54);
    ctx.fillStyle = e.dead ? '#262722' : '#55574f'; ctx.fillRect(x - 28, y - 26, 56, 52); ctx.fillStyle = '#0d0c0a'; ctx.fillRect(x - 13, y - 13, 26, 26); hazard(ctx, x - 28, y - 26, 56, 5);
    ctx.save(); ctx.translate(x, y - 4); ctx.rotate(e.dead ? 0.3 : -t * 1.8); ctx.strokeStyle = e.dead ? '#2a2a26' : '#c9c2ad'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.arc(0, 0, 14, 0, TAU); ctx.stroke(); ctx.lineWidth = 1.3; for (let k = 0; k < 5; k++) { ctx.rotate(TAU / 10); ctx.beginPath(); ctx.moveTo(-14, 0); ctx.lineTo(14, 0); ctx.stroke(); } ctx.restore();
  }
}
// ore carts on the haul road, each pushed by one of the Oskai
function oclCartsLive(t, still) {
  const S = !still && G && G.ms && G.ms.life, th = S && S.threat, tv = S ? (th ? S.tT - S.off : t - S.off) : t;
  OCL_CARTS.forEach((v, i) => {
    const p = lifePos(v, tv), a = p.mv ? p.a : (p.i === 0 ? 0.2 : Math.PI + 0.2), full = p.seg < 2 ? p.i !== 0 || p.mv : false;
    drawHandCart(p.x, p.y, a, p.mv ? (p.seg < 4 && Math.cos(p.a) > 0 ? 'ore' : null) : (Math.cos(a) > 0 ? 'ore' : null));
    const bx = p.x - Math.cos(a) * 20, by = p.y - Math.sin(a) * 20;
    if (th) drawOskaiWorker(bx + 8, by + 10, a + Math.PI, 0, null, null, t + i, true);
    else drawOskaiWorker(bx, by, a, p.mv ? t * 4.6 + i : 0, null, p.mv ? null : 'idle', t + i, false);
    void full;
  });
}
defSite('oc', {
  w: 2200, h: 2440, treeN: 170, brushN: 46,
  B: OCL.C, fence: OCL_FENCE,
  struct: { x: OCL.HEAD.x, y: OCL.HEAD.y, r: 38, hp: 2300 },
  drawStruct: oclStructDraw,
  turrets: [oclXY(212, 400), oclXY(328, 400), oclXY(146, 400)],
  covers: [{ ...oclAt(78, 452), a: Math.PI / 2 - 0.2 }, { ...oclAt(102, 452), a: Math.PI / 2 + 0.2 }, { ...oclAt(262, 452), a: -Math.PI / 2 - 0.2 }, { ...oclAt(30, 452), a: 0.52 }, { ...oclAt(210, 452), a: Math.PI + 0.52 }],
  floods: [oclXY(45, 400), oclXY(135, 380), oclXY(225, 380), oclXY(315, 400), [1100, 1260]],
  dirs: ['N', 'W', 'E', 'S'],
  edges: { N: [[...oclXY(270, 1010), 50]], W: [[...oclXY(210, 1010), 50], [...oclXY(150, 1010), 50]], E: [[...oclXY(330, 1010), 50], [...oclXY(30, 1010), 50]], S: [[...oclXY(90, 1030), 50]] },
  mech: [1180, 1260, -Math.PI / 2], hold: [1100, 880], healR: 260, exploreR: 560,
  retake: { dz: { x: 1100, y: 2130 }, lander: { x: 1196, y: 2190 }, mech: [1100, 2060], squad: [1100, 2110], road: { x: 1100, y: 1840 }, wall: { x: 1100, y: 1600 }, R: 470,
    ambush: [[['spear', ...oclXY(103, 775)], ['spear', ...oclXY(106, 778)], ['spear', ...oclXY(109, 772)], ['archer', ...oclXY(112, 776)]], [['spear', ...oclXY(77, 775)], ['archer', ...oclXY(74, 778)], ['archer', ...oclXY(70, 772)]]],
    occ: [[960, 1120], [1060, 1060], [1214, 1150], [1330, 1180], [1100, 950], [880, 1000], [1250, 900], [1000, 1300], [1190, 1330]], occA: [oclXY(300, 450), oclXY(240, 450), oclXY(0, 450), oclXY(180, 450), oclXY(60, 450)], occC: OCL.C, beast: [1020, 1220] },
  tour: { mech: [1100, 1470, -Math.PI / 2], squad: [1040, 1450], pts: [[1100, 1100], [960, 1120], [1300, 1150], [1250, 960], [1100, 1560], [1100, 650], [1380, 900], [820, 1300], [1150, 1350], [880, 900]] },
  view: { x: 1100, y: 1110, w: 1100 },
  noTree: (x, y, r) => hyp(x - OCL.C.x, y - OCL.C.y) < 1005 + r || (y > 2070 && Math.abs(x - 1100) < 480 + r),
  base(spec, mode, st) {
    spec.noTree = this.noTree;
    spec.roads.push({ pts: [[1100, 2460], [1095, 2200], [1100, 1990]], w: 46 });
    spec.trails.push([[1100, 210], [1080, 80], [1100, -20]], [[OCL.C.x - 955, OCL.C.y + 60], [20, 1180], [-20, 1170]], [[OCL.C.x + 955, OCL.C.y - 60], [2180, 1050], [2220, 1060]]);
    spec.brushF.push([620, 2250, 46], [1580, 2260, 46], [300, 1900, 44], [1900, 1900, 44], [260, 300, 40], [1940, 300, 40]);
    // the houses, stalls and old heaps of the city, where they stand on this map (not where our pit is now)
    const pitBox = (x, y) => Math.abs(x - OCL.PIT.x) < 175 && Math.abs(y - OCL.PIT.y) < 130;
    for (const [x0, y0, r] of kethraObst()) { const x = x0 + OCL.OFF.x, y = y0 + OCL.OFF.y; if (x < -30 || y < -30 || x > 2230 || y > 2470 || pitBox(x, y) || hyp(x - OCL.PILE.x, y - OCL.PILE.y) < 50) continue; spec.obst.push([x, y, r]); spec.block.push([x, y, r * 0.85]); }
    spec.obst.push([880, 900, 16], [1360, 860, 18], [1160, 976, 14], [770, 1010, 34], [790, 1222, 26]); if ((st.drill || 1) >= 3) spec.obst.push([OCL.HEAD.x - 6, OCL.HEAD.y - 104, 28]);
    spec.obst.push([OCL.TALLY.x, OCL.TALLY.y, 24], [OCL.BUNKS.x - 20, OCL.BUNKS.y, 20], [OCL.BUNKS.x + 20, OCL.BUNKS.y, 20], [OCL.GEN.x, OCL.GEN.y, 14], [OCL.PILE.x, OCL.PILE.y, 30], [OCL.BIN.x + 18, OCL.BIN.y + 4, 14]);
  },
  paint(g, st, ruins) {
    const lv = st.drill || 1, rnd = mulberry32(1777);
    oclCity(g, ruins);
    oclWalls(g);
    // the floor works
    oclPit(g, lv, ruins);
    for (const [d, l] of OCL_GALL) if (l <= lv || ruins) oclGallery(g, d, ruins || l > lv);
    // gallery rails to the stockpile
    for (const [d, l] of OCL_GALL) if (l <= lv || ruins) { const p = oclAt(d, 404), q = { x: OCL.PILE.x + 40, y: OCL.PILE.y + (p.y < OCL.PILE.y - 60 ? -30 : p.y > OCL.PILE.y + 60 ? 30 : 0) }; oclRail(g, p.x, p.y, q.x, q.y, ruins || l > lv); }
    // the stockpile on the Oskai's old heap, the pit head's conveyor feeding it
    { const S = OCL.PILE; g.fillStyle = '#4a3a26'; g.fillRect(S.x - 46, S.y - 32, 92, 64); g.strokeStyle = 'rgba(30,22,14,.7)'; g.lineWidth = 1; for (let x = S.x - 44; x < S.x + 46; x += 6) { g.beginPath(); g.moveTo(x, S.y - 32); g.lineTo(x, S.y + 32); g.stroke(); }
      paintHeap(g, S.x, S.y, 36, 24, HEAP_ORE, 6); if (lv >= 2) paintHeap(g, S.x + 50, S.y - 40, 24, 16, HEAP_ORE, 7); if (lv >= 3) paintHeap(g, S.x - 20, S.y + 52, 26, 17, HEAP_ORE, 8); }
    if (!ruins) conveyor(g, OCL.HEAD.x + 30, OCL.HEAD.y + 20, OCL.PILE.x - 20, OCL.PILE.y - 26);
    // the pit head's power: generators, a fuel stack, the cable
    paintGen(g, OCL.GEN.x, OCL.GEN.y, -0.3, ruins); if (lv >= 2) paintGen(g, OCL.GEN.x + 30, OCL.GEN.y + 14, -0.3, ruins);
    paintDrums(g, OCL.GEN.x + 26, OCL.GEN.y - 34, 6, 171, '#5a5c46');
    // up the Great Stair: the carry path, and at level 2 an inclined belt to the loading bin at its head
    paintFootpath(g, OCL_STAIR, 16, 'rgba(96,86,66,.4)');
    if (lv >= 2 && !ruins) conveyor(g, 1130, 1470, 1140, 1600);
    { const B = OCL.BIN; g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(B.x + 4, B.y - 12, 34, 30); g.fillStyle = ruins ? '#262722' : '#4a4c45'; g.fillRect(B.x, B.y - 16, 34, 30); g.fillStyle = '#1b1c19'; g.fillRect(B.x + 6, B.y - 10, 22, 18); g.fillStyle = '#6d6580'; if (!ruins) for (let k = 0; k < 6; k++) { g.beginPath(); g.arc(B.x + 10 + (k % 3) * 7, B.y - 4 + Math.floor(k / 3) * 7, 2.6, 0, TAU); g.fill(); } hazard(g, B.x, B.y + 12, 34, 4); }
    // the spoil dump west of the pit, the dewatering pump and its hoses, the water tank, the powder bunker
    paintHeap(g, 770, 1010, 52, 38, HEAP_SPOIL, 11); paintHeap(g, 790, 1222, 40, 28, HEAP_SPOIL, 12); if (lv >= 2) paintHeap(g, 734, 1110, 34, 26, HEAP_SPOIL, 13);
    paintRuts(g, [[812, 1060], [840, 1100], [880, 1118]], 22, 0.35);
    if (!ruins) { paintPipe(g, [[960, 1120], [1010, 1060], [1080, 1000], [1150, 980]], 3, { step: 40, col: '#3e4a44' }); paintGen(g, 1160, 976, 0, false); }
    withCtx(g, () => waterTower(880, 900));
    { const x = 1360, y = 860; g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(x - 14, y - 10, 36, 30); g.fillStyle = ruins ? '#262722' : '#4f5144'; rrect(g, x - 18, y - 14, 36, 28, 4); g.fill(); g.fillStyle = '#7a3a2c'; g.fillRect(x - 18, y - 2, 36, 4); g.fillStyle = '#1d1e1b'; g.fillRect(x + 14, y - 6, 4, 12);
      g.strokeStyle = 'rgba(165,165,150,.5)'; g.lineWidth = 0.7; g.setLineDash([3, 3]); g.beginPath(); g.arc(x, y, 34, 0, TAU); g.stroke(); g.setLineDash([]); }
    // the labour camp's ground: swept earth, washing, a latrine trench, its own fire
    { g.save(); polyPath(g, OCL_CAMP); g.clip(); g.fillStyle = 'rgba(92,74,44,.4)'; g.fillRect(0, 0, 2200, 2440); const r2 = mulberry32(1792); for (let i = 0; i < 260; i++) { const p = oclAt(OCL_CAMP_A[0] + r2() * (OCL_CAMP_A[1] - OCL_CAMP_A[0]), 495 + r2() * 165); g.fillStyle = r2() < 0.5 ? 'rgba(120,104,76,.3)' : 'rgba(30,24,16,.3)'; g.fillRect(p.x, p.y, 2, 2); } g.restore();
      if (!ruins) { const a = oclAt(130, 530), b = oclAt(144, 530); paintWashLine(g, a.x, a.y, b.x, b.y, 1793); const c = oclAt(152, 640), d = oclAt(158, 610); g.strokeStyle = 'rgba(24,20,14,.7)'; g.lineWidth = 5; g.beginPath(); g.moveTo(c.x, c.y); g.lineTo(d.x, d.y); g.stroke(); } }
    // the tally shed and the floor camp by the stair foot
    paintGravel(g, [[900, 1290], [1250, 1300], [1240, 1420], [1100, 1470], [930, 1420]], { col: 'rgba(66,60,48,.75)', seed: 172 });
    paintHut(g, OCL.TALLY.x, OCL.TALLY.y, 64, 40, 0.02, { col: '#55574d', label: 'TALLY', ruins, rust: true });
    if (!ruins) { g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(OCL.TALLY.x - 60, OCL.TALLY.y + 26, 40, 10); g.fillStyle = '#5a4a32'; g.fillRect(OCL.TALLY.x - 62, OCL.TALLY.y + 22, 40, 10); }
    paintHut(g, OCL.BUNKS.x, OCL.BUNKS.y, 84, 38, 0, { col: '#5f6152', label: 'BUNKS', ruins, rust: true });
    paintTent(g, 920, 1408, 56, 38, 0.05, '#5a5a44', ruins);
    paintMast(g, 1250, 1420, 30);
    if (!ruins) paintWashLine(g, 940, 1380, 990, 1392, 173);
    paintCrates(g, 1270, 1300, 5, 174); paintDrums(g, 880, 1330, 4, 175);
    paintStencil(g, 'KETHRA DEEPS', OCL.PIT.x, OCL.PIT.y + 152, 17, 0, 'rgba(220,178,78,.42)');
    // the labour camp on the lower terrace: wire round the sector, gates on the ring street, a guard post
    { const n = OCL_CAMP.length; for (let i = 0; i < n; i++) {
      const [ax, ay] = OCL_CAMP[i], [bx, by] = OCL_CAMP[(i + 1) % n], L = hyp(bx - ax, by - ay), a = Math.atan2(by - ay, bx - ax);
      if (i === 8 || i === 17) {
        // the two radial sides: a gate where the ring street crosses
        for (const [k0, k1] of [[0, 0.4], [0.6, 1]]) { const x0 = ax + (bx - ax) * k0, y0 = ay + (by - ay) * k0, x1 = ax + (bx - ax) * k1, y1 = ay + (by - ay) * k1; oclWire(g, x0, y0, x1, y1); }
        g.fillStyle = '#2b2c28'; for (const k of [0.4, 0.6]) g.fillRect(ax + (bx - ax) * k - 4, ay + (by - ay) * k - 4, 8, 8);
        { const x0 = ax + (bx - ax) * 0.4, y0 = ay + (by - ay) * 0.4, x1 = ax + (bx - ax) * 0.6, y1 = ay + (by - ay) * 0.6; g.strokeStyle = '#c8b24e'; g.lineWidth = 2; g.setLineDash([4, 3]); g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.setLineDash([]); }
        continue;
      }
      oclWire(g, ax, ay, bx, by); void L; void a;
    } }
    { const p = oclAt(OCL_CAMP_A[0] - 5, 575); paintWatchtower(g, p.x, p.y, 0.9, ruins); const q = oclAt(OCL_CAMP_A[0] + 4, 420); paintSign(g, q.x + 6, q.y + 18, 'LABOUR CAMP · NO ENTRY', 0.3); }
    // the south gate yard: the road sign
    paintSign(g, 1190, 1990, 'KETHRA · SCRAPLINE MINING', 0);
    if (ruins) for (let i = 0; i < 12; i++) paintBurntHut(g, 900 + rnd() * 460, 980 + rnd() * 420, 10 + rnd() * 14, 900 + i);
  },
  live(t, st, still) {
    for (const [d, R, k] of [[136, 600, 0], [20, 760, 0.3], [250, 560, 0.6]]) { const p = oclAt(d, R); drawSmokeWisp(p.x, p.y, t, k); }
    drawPennant(1248, 1418, t);
    // lamps in the open galleries flicker
    const lv = (st && st.drill) || 1;
    for (const [d, l] of OCL_GALL) if (l <= lv) { const p = oclAt(d, 436), f = 0.12 + 0.05 * Math.sin(t * 7 + d); glowAt(p.x, p.y, 26, f); }
    oclCartsLive(still ? 30 : t, still);
  },
  life: {
    threatR: 620, pen: [...oclXY(136, 578), 60], shelters: [[OCL.BUNKS.x, OCL.BUNKS.y + 24], [OCL.TALLY.x, OCL.TALLY.y + 26]],
    actors: [
      // the pit: digging the benches
      { k: 'oskai', at: [880, 1060, 0.4], act: 'shovel' }, { k: 'oskai', at: [1010, 1180, -2.4], act: 'dig' }, { k: 'oskai', at: [930, 1170, -0.6], act: 'shovel' }, { k: 'oskai', at: [990, 1060, 2.2], act: 'dig', lv: 2 },
      // baskets up out of the pit to the stockpile
      { k: 'oskai', path: [[960, 1120], [1000, 1138], [1070, 1158], [1110, 1110], [1200, 1132], [1300, 1160]], v: 15, carry: 'ore', load: 'out', stops: { 0: [4, 'idle'], 5: [3, 'idle', 0] } },
      { k: 'oskai', path: [[960, 1120], [1000, 1138], [1070, 1158], [1110, 1110], [1200, 1132], [1300, 1160]], v: 15, carry: 'ore', load: 'out', stops: { 0: [4, 'idle'], 5: [3, 'idle', 0] }, ph: 0.5 },
      // out of the galleries with full baskets
      { k: 'oskai', path: [[...oclXY(0, 420)], [1460, 1130], [1370, 1170]], v: 14, carry: 'ore', load: 'back', stops: { 0: [7, 'idle', 0], 2: [3, 'idle', Math.PI] } },
      { k: 'oskai', path: [[...oclXY(0, 420)], [1460, 1130], [1370, 1170]], v: 14, carry: 'ore', load: 'back', stops: { 0: [7, 'idle', 0], 2: [3, 'idle', Math.PI] }, ph: 0.5 },
      { k: 'oskai', path: [[...oclXY(315, 420)], [1340, 920], [1340, 1140]], v: 14, carry: 'ore', load: 'back', stops: { 0: [7, 'idle', -0.8], 2: [3, 'idle', Math.PI / 2] }, lv: 2 },
      { k: 'oskai', path: [[...oclXY(45, 420)], [1360, 1260], [1350, 1210]], v: 14, carry: 'ore', load: 'back', stops: { 0: [7, 'idle', 0.8], 2: [3, 'idle', -Math.PI / 2] }, lv: 2 },
      // shovelling at the stockpile
      { k: 'oskai', at: [1290, 1210, -0.3], act: 'shovel' }, { k: 'oskai', at: [1366, 1150, 2.8], act: 'shovel' },
      // up the Great Stair to the bin with ore, and back down
      { k: 'oskai', path: OCL_STAIR, v: 13, carry: 'ore', load: 'out', stops: { 0: [3, 'idle'], 5: [3, 'idle', 0] } },
      { k: 'oskai', path: OCL_STAIR, v: 13, carry: 'ore', load: 'out', stops: { 0: [3, 'idle'], 5: [3, 'idle', 0] }, ph: 0.33 },
      { k: 'oskai', path: OCL_STAIR, v: 13, carry: 'ore', load: 'out', stops: { 0: [3, 'idle'], 5: [3, 'idle', 0] }, ph: 0.66 },
      // the old diggings on the floor: still scraping crystal out of them
      { k: 'oskai', at: [...oclXY(330, 166).map((v, i) => v + [10, -6][i]), 2.6], act: 'dig' }, { k: 'oskai', at: [...oclXY(120, 210), -1.2], act: 'dig' },
      // waiting at the tally with their baskets
      { k: 'oskai', at: [OCL.TALLY.x - 70, OCL.TALLY.y + 44, -0.4], act: 'idle', carry: 'ore' }, { k: 'oskai', at: [OCL.TALLY.x - 52, OCL.TALLY.y + 54, -0.6], act: 'idle', carry: 'ore' },
      // the camp on the terrace: the cook, two resting, water down from the cistern
      { k: 'oskai', at: [...oclXY(136, 600), Math.PI], act: 'cook' }, { k: 'oskai', at: [...oclXY(128, 560), 0.4], act: 'sit' }, { k: 'oskai', at: [...oclXY(146, 620), 2.6], act: 'sit' },
      { k: 'oskai', path: [oclXY(113, 575), oclXY(100, 575), oclXY(92, 520), oclXY(90, 470)], v: 13, carry: 'water', load: 'out', stops: { 0: [6, 'idle'], 3: [5, 'idle', -Math.PI / 2] } },
      // the company: the hoist man, the tally clerk, the mechanic, the bin hand, the cook, a surveyor on the floor
      { k: 'crew', at: [OCL.HEAD.x + 40, OCL.HEAD.y - 34, Math.PI * 0.8], act: 'wrench', col: '#a0602c' },
      { k: 'crew', at: [OCL.TALLY.x - 42, OCL.TALLY.y + 30, Math.PI], act: 'tally', col: '#7d6a4e' },
      { k: 'crew', at: [OCL.GEN.x - 4, OCL.GEN.y + 18, -Math.PI / 2], act: 'wrench', col: '#5d6e7a', hat: '#c9c2ad' },
      { k: 'crew', at: [OCL.BIN.x - 18, OCL.BIN.y - 4, 0], act: 'tally', col: '#8a5a2c' },
      { k: 'crew', at: [944, 1396, 0], act: 'cook', col: '#c9c2ad', hat: '#c9c2ad', hideIn: true },
      { k: 'crew', path: [[880, 900], [1100, 840], [1300, 900], [1100, 1000]], loop: true, v: 12, stops: { 1: [8, 'tally', -Math.PI / 2], 2: [6, 'tally', 0] }, col: '#a0602c' },
      // guards: the head of each stair, the camp post and its gate, over the pit, on the terraces, the south gate
      { k: 'guard', at: [1100, 1596, Math.PI / 2], act: 'watch' },
      { k: 'guard', at: [1100, 610, -Math.PI / 2], act: 'watch' },
      { k: 'guard', at: [...oclXY(OCL_CAMP_A[0] - 5, 575), Math.PI * 0.7], act: 'watch' },
      { k: 'guard', at: [...oclXY(OCL_CAMP_A[0] - 4, 600), Math.PI * 0.6], act: 'watch' },
      { k: 'guard', at: [1080, 990, Math.PI / 2], act: 'watch' },
      { k: 'guard', path: [oclXY(30, 575), oclXY(0, 575), oclXY(330, 575), oclXY(300, 575)], v: 14, stops: { 0: [6, 'watch', 0.5], 3: [6, 'watch', -1] } },
      { k: 'guard', path: [oclXY(250, 575), oclXY(222, 575)], v: 12, stops: { 0: [6, 'watch', -2], 1: [6, 'watch', Math.PI] } },
      { k: 'guard', at: [1060, 1960, Math.PI / 2], act: 'watch' },
    ],
    vehicles: [{ k: 'truck', tk: 'ore', path: OCL_TRUCK, loop: true, v: 40, stops: { 6: [16] }, ph: 0.1 }],
  },
});
// a narrow-gauge rail out of a gallery: sleepers and two rails
function oclRail(g, ax, ay, bx, by, dead) {
  const L = hyp(bx - ax, by - ay), a = Math.atan2(by - ay, bx - ax);
  g.save(); g.translate(ax, ay); g.rotate(a);
  g.fillStyle = dead ? '#231b12' : '#2e2416'; for (let x = 0; x < L; x += 11) g.fillRect(x, -9, 3.5, 18);
  g.strokeStyle = dead ? '#3a3830' : '#6d6a62'; g.lineWidth = 2; for (const y of [-5, 5]) { g.beginPath(); g.moveTo(0, y); g.lineTo(L, y); g.stroke(); }
  g.restore();
}
function oclWire(g, ax, ay, bx, by) {
  const L = hyp(bx - ax, by - ay), a = Math.atan2(by - ay, bx - ax);
  g.save(); g.translate(ax, ay); g.rotate(a);
  g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 1; g.beginPath(); g.moveTo(2, 3); g.lineTo(L + 2, 3); g.stroke();
  g.strokeStyle = 'rgba(185,185,170,.75)'; g.lineWidth = 0.9; for (const yy of [-2, 0, 2]) { g.beginPath(); g.moveTo(0, yy); g.lineTo(L, yy); g.stroke(); }
  g.fillStyle = '#2b2c28'; for (let k = 0; k <= L; k += 16) g.fillRect(k - 2, -2.6, 4, 5.2);
  g.restore();
}
