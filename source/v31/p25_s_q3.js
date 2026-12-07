// ================= Old Quarry 3: the human pit, reopened =================
// Kestrel cut the pit out of the foot of the ridge, drove an adit into the cliff behind it and went bust. The Oskai
// lived in the pit and the tunnels until we cleared them out; their shelters on the pit floor were burnt and are only
// black rings now. The fence wraps the pit rim and runs along the foot of the cliff. We sank a shaft beside the pit
// (the headframe), re-timbered the old adit and run ore tubs out of it on the old rails to a tipple, where the pressed
// Oskai sort it at a picking belt before it goes down the haul road in trucks. The old Kestrel buildings on the rim are
// patched up and back in use. The labour pen sits in the north-west corner under the cliff, with a tower at its gate.
const Q3L = { C: { x: 740, y: 830 }, P: { x: 740, y: 905 }, HEAD: { x: 660, y: 610 }, WIND: { x: 580, y: 520 }, PORTAL: { x: 835, y: 413 }, TIPPLE: { x: 940, y: 598 },
  PICK: { x: 1044, y: 556 }, COMP: { x: 1158, y: 572 }, OFFICE: { x: 1172, y: 640 }, TOWER: { x: 506, y: 598 }, BUNKS: { x: 1190, y: 930 }, MESS: { x: 1186, y: 1010 }, GEN: { x: 1166, y: 770 } };
// V26: the fence runs along the cliff foot, and the adit's rails come in through a gate that stands open
const Q3L_ADIT_A = Math.atan2(441 - 830, 794 - 740);
const q3Cliff = x => 410 + Math.sin(x * 0.0105 + 0.6) * 18 + Math.sin(x * 0.033) * 8;
const Q3L_FENCE = { cx: Q3L.C.x, cy: Q3L.C.y, n: 28, Rf: landFence(Q3L.C.x, Q3L.C.y, a => { const c = Math.abs(Math.cos(a)), s = Math.abs(Math.sin(a)); return 1 / ((c / 520) ** 3 + (s / 430) ** 3) ** (1 / 3); }, (x, y) => y < q3Cliff(x) + 14, { back: 4, rmin: 120 }), gates: [Math.PI / 2, Q3L_ADIT_A, Math.PI, 0] };
const Q3L_PEN = [[300, 560], [350, 510], [452, 482], [484, 542], [474, 652], [392, 694], [302, 652]];
const Q3L_HUTS = [[352, 572, 16], [414, 538, 15], [334, 628, 15], [430, 628, 16]];
const Q3L_ROAD = [[752, 1830], [744, 1500], [740, 1262]];
const Q3L_HAUL = [[740, 1262], [760, 1192], [900, 1170], [1060, 1140], [1110, 1000], [1110, 860], [1090, 732], [1040, 662], [1000, 640]];
const Q3L_TRUCK = [[752, 1830], [744, 1500], [740, 1262], [760, 1192], [900, 1170], [1060, 1140], [1110, 1000], [1110, 860], [1090, 732], [1040, 662], [1000, 636], [944, 626], [884, 640], [860, 676], [900, 700], [1000, 694], [1078, 740], [1104, 860], [1104, 1000], [1056, 1132], [900, 1162], [770, 1186], [734, 1262], [740, 1500], [746, 1830]];
const Q3L_RAIL = [[835, 420], [842, 480], [872, 548], [916, 588]];
const Q3L_RAMP = [[930, 1104], [880, 1076], [800, 1060], [700, 1050], [620, 1030], [600, 990], [640, 966]];
// the cliff behind the pit: rock to the top of the map, a lit lip along its foot
function q3PaintCliff(g) {
  g.fillStyle = 'rgba(0,0,0,.45)'; g.beginPath(); g.moveTo(0, 0); for (let x = 0; x <= 1500; x += 20) g.lineTo(x, q3Cliff(x) + 16); g.lineTo(1500, 0); g.closePath(); g.fill();
  g.fillStyle = '#24211c'; g.beginPath(); g.moveTo(0, 0); for (let x = 0; x <= 1500; x += 20) g.lineTo(x, q3Cliff(x)); g.lineTo(1500, 0); g.closePath(); g.fill();
  const rnd = mulberry32(5517);
  for (let i = 0; i < 1100; i++) { const x = rnd() * 1500, y = rnd() * q3Cliff(x); g.fillStyle = ['#2c2822', '#1c1915', '#332e26', '#29261f'][i % 4]; g.beginPath(); g.ellipse(x, y, 4 + rnd() * 22, 3 + rnd() * 12, rnd() * 3, 0, TAU); g.fill(); }
  // old bench cuts where Kestrel worked the ridge face before it went underground
  g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 2; for (const k of [40, 80]) { g.beginPath(); for (let x = 470; x <= 1110; x += 20) { const y = q3Cliff(x) - k - Math.abs(x - 790) * 0.08; x === 470 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke(); }
  g.strokeStyle = 'rgba(170,158,130,.18)'; g.lineWidth = 2; for (const k of [42, 82]) { g.beginPath(); for (let x = 470; x <= 1110; x += 20) { const y = q3Cliff(x) - k - Math.abs(x - 790) * 0.08 + 2; x === 470 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke(); }
  g.strokeStyle = 'rgba(170,158,130,.3)'; g.lineWidth = 3; g.beginPath(); for (let x = 0; x <= 1500; x += 20) x ? g.lineTo(x, q3Cliff(x) - 2) : g.moveTo(x, q3Cliff(x) - 2); g.stroke();
  // scree fans at the foot
  for (let i = 0; i < 260; i++) { const x = rnd() * 1500, y = q3Cliff(x) + 4 + rnd() * rnd() * 46; g.fillStyle = rnd() < 0.5 ? 'rgba(84,78,66,.6)' : 'rgba(40,36,30,.6)'; g.beginPath(); g.arc(x, y, 1.2 + rnd() * 2.6, 0, TAU); g.fill(); }
}
// the adit: Kestrel's concrete portal in the cliff foot, our new timber sets inside it, the rails coming out
function q3Portal(g, x, y, ruins) {
  g.fillStyle = '#080706'; g.beginPath(); g.ellipse(x, y - 6, 34, 22, 0, Math.PI, TAU); g.lineTo(x + 34, y + 4); g.lineTo(x - 34, y + 4); g.fill();
  g.fillStyle = '#4e4e48'; g.fillRect(x - 46, y - 34, 12, 40); g.fillRect(x + 34, y - 34, 12, 40); g.fillRect(x - 48, y - 40, 96, 12);
  g.fillStyle = 'rgba(120,70,30,.3)'; g.fillRect(x - 46, y - 30, 6, 30); g.fillRect(x + 38, y - 22, 5, 20);
  if (!ruins) { g.fillStyle = '#6b5434'; for (const dx of [-26, 26]) g.fillRect(x + dx - 3, y - 26, 6, 30); g.fillRect(x - 30, y - 30, 60, 6); g.fillStyle = 'rgba(230,190,100,.25)'; g.beginPath(); g.arc(x, y - 10, 9, 0, TAU); g.fill(); }
  else { g.strokeStyle = '#2a2016'; g.lineWidth = 4; g.beginPath(); g.moveTo(x - 26, y - 26); g.lineTo(x + 20, y + 2); g.stroke(); }
  g.fillStyle = 'rgba(200,190,160,.4)'; g.font = '8px "Saira Stencil One", Impact, sans-serif'; g.textAlign = 'center'; g.fillText('KESTREL · ADIT 3', x, y - 31);
}
// a rail line: sleepers and two rails
function q3Rails(g, pts, ruins) {
  g.save(); g.lineCap = 'butt';
  for (let i = 1; i < pts.length; i++) {
    const [ax, ay] = pts[i - 1], [bx, by] = pts[i], L = hyp(bx - ax, by - ay), a = Math.atan2(by - ay, bx - ax);
    g.save(); g.translate(ax, ay); g.rotate(a);
    g.fillStyle = ruins ? '#1e1812' : '#2a2016'; for (let k = 0; k < L; k += 10) g.fillRect(k, -12, 3.5, 24);
    g.restore();
  }
  for (const off of [-7, 7]) { g.strokeStyle = ruins ? '#3a3830' : '#7a776d'; g.lineWidth = 2; g.beginPath(); pts.forEach(([x, y], i) => { const j = Math.min(i, pts.length - 2), a = Math.atan2(pts[j + 1][1] - pts[j][1], pts[j + 1][0] - pts[j][0]), px = x - Math.sin(a) * off, py = y + Math.cos(a) * off; i ? g.lineTo(px, py) : g.moveTo(px, py); }); g.stroke(); }
  g.restore();
}
// the tipple: a raised ore bin on legs over the truck lane, the tubs tip into it from the rail end
function q3Tipple(g, x, y, ruins) {
  g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(x - 34, y - 18, 78, 50);
  g.fillStyle = '#2b2c28'; for (const [dx, dy] of [[-32, -20], [32, -20], [-32, 24], [32, 24]]) g.fillRect(x + dx - 3, y + dy - 3, 7, 7);
  g.fillStyle = ruins ? '#26251f' : '#55574f'; g.fillRect(x - 36, y - 22, 72, 30);
  g.fillStyle = ruins ? '#1d1c18' : '#3a3c36'; g.fillRect(x - 30, y - 16, 60, 18);
  if (!ruins) { g.fillStyle = '#6d6580'; for (let i = 0; i < 26; i++) { g.beginPath(); g.arc(x - 26 + (i * 13) % 52, y - 12 + (i * 7) % 12, 2 + (i % 3), 0, TAU); g.fill(); } }
  hazard(g, x - 36, y + 8, 72, 5);
  g.fillStyle = '#3a3b36'; for (const dx of [-16, 16]) g.fillRect(x + dx - 6, y + 8, 12, 12);
  g.fillStyle = 'rgba(220,178,78,.5)'; g.font = '8px "Saira Stencil One", Impact, sans-serif'; g.textAlign = 'center'; g.fillText('QUARRY 3', x, y - 25);
}
// a Kestrel building brought back into use: old rusted sheeting, fresh grey panels riveted over the holes
function q3Patched(g, x, y, w, h, a, label, ruins, seed) {
  paintHut(g, x, y, w, h, a, { col: '#4e5048', label, ruins, rust: true });
  if (ruins) return;
  const rnd = mulberry32(seed || 5);
  g.save(); g.translate(x, y); g.rotate(a || 0);
  for (let i = 0; i < 4; i++) { const px = -w / 2 + 6 + rnd() * (w - 22), py = -h / 2 + 4 + rnd() * (h - 16), pw = 10 + rnd() * 10, ph = 6 + rnd() * 8; g.fillStyle = '#6b6e66'; g.fillRect(px, py, pw, ph); g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(px, py, pw, 1.5); g.fillStyle = '#2b2c28'; for (const [qx, qy] of [[1, 1], [pw - 2, 1], [1, ph - 2], [pw - 2, ph - 2]]) g.fillRect(px + qx, py + qy, 1.2, 1.2); }
  g.fillStyle = 'rgba(200,190,160,.2)'; g.font = '6px "Saira Stencil One", Impact, sans-serif'; g.textAlign = 'center'; g.fillText('KESTREL MINING', 0, h / 2 - 4);
  g.restore();
}
// kythite showing in a bench face: violet streaks along the rock, crystal flecks, fresh pick marks where it is worked
function q3Seam(g, x, y, L, a, seed) {
  const rnd = mulberry32(seed);
  g.save(); g.translate(x, y); g.rotate(a); g.lineCap = 'round';
  for (let k = 0; k < 3; k++) { g.strokeStyle = k ? 'rgba(146,134,182,.5)' : 'rgba(92,82,122,.45)'; g.lineWidth = k ? 1.6 : 5; g.beginPath(); g.moveTo(0, (k - 1) * 3); for (let d = 10; d <= L; d += 10) g.lineTo(d, (k - 1) * 3 + (rnd() - 0.5) * 4); g.stroke(); }
  g.fillStyle = 'rgba(210,200,235,.55)'; for (let i = 0; i < L / 6; i++) { const px = rnd() * L, py = (rnd() - 0.5) * 8; g.beginPath(); g.moveTo(px - 1.5, py + 1.5); g.lineTo(px, py - 3); g.lineTo(px + 1.5, py + 1.5); g.fill(); }
  g.fillStyle = 'rgba(24,20,18,.6)'; for (let i = 0; i < L / 12; i++) g.fillRect(rnd() * L, 4 + rnd() * 4, 2, 2);
  g.restore();
}
// the pit: four benches stepping down to a flooded sump, lit along their north-west lips, scree on the faces
function q3PaintPit(g, ruins) {
  const P = Q3L.P, rnd = mulberry32(5519);
  const lv = [[560, 400, 40, '#423e36'], [452, 322, 34, '#3a3730'], [344, 244, 26, '#33302a'], [240, 172, 18, '#2c2a25']];
  // each step down: the bench floor, the shadow the lip above throws across its north-west side, the sunlit wall
  // faces on its south-east side, scree at the foot of each wall
  lv.forEach(([w, h, r, col], i) => {
    const x0 = P.x - w / 2, y0 = P.y - h / 2;
    g.fillStyle = col; rrect(g, x0, y0, w, h, r); g.fill();
    g.save(); rrect(g, x0, y0, w, h, r); g.clip();
    const d = i ? 16 : 22;
    let gr = g.createLinearGradient(0, y0, 0, y0 + d); gr.addColorStop(0, 'rgba(0,0,0,.55)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x0, y0, w, d);
    gr = g.createLinearGradient(x0, 0, x0 + d, 0); gr.addColorStop(0, 'rgba(0,0,0,.45)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x0, y0, d, h);
    gr = g.createLinearGradient(0, y0 + h, 0, y0 + h - d * 0.7); gr.addColorStop(0, 'rgba(190,176,140,.2)'); gr.addColorStop(1, 'rgba(190,176,140,0)'); g.fillStyle = gr; g.fillRect(x0, y0 + h - d, w, d);
    gr = g.createLinearGradient(x0 + w, 0, x0 + w - d * 0.7, 0); gr.addColorStop(0, 'rgba(190,176,140,.16)'); gr.addColorStop(1, 'rgba(190,176,140,0)'); g.fillStyle = gr; g.fillRect(x0 + w - d, y0, d, h);
    g.restore();
    g.strokeStyle = 'rgba(14,12,10,.6)'; g.lineWidth = 1.5; rrect(g, x0, y0, w, h, r); g.stroke();
    // scree along the foot of the wall and drill-hole rows on the bench
    const nx = lv[i + 1];
    for (let k = 0; k < w * 0.7; k++) { const x = x0 + 6 + rnd() * (w - 12), y = y0 + 6 + rnd() * (h - 12); if (nx && Math.abs(x - P.x) < nx[0] / 2 + 4 && Math.abs(y - P.y) < nx[1] / 2 + 4) continue; g.fillStyle = rnd() < 0.5 ? 'rgba(96,88,72,.55)' : 'rgba(24,21,18,.55)'; g.beginPath(); g.arc(x, y, 1 + rnd() * 2.4, 0, TAU); g.fill(); }
    if (i < 3) for (let k = 0; k < 8; k++) { const x = x0 + 30 + k * (w - 60) / 7, y = y0 + h + (lv[i + 1] ? -(h - lv[i + 1][1]) / 4 : 0); g.fillStyle = 'rgba(10,9,8,.6)'; g.beginPath(); g.arc(x, y - 6, 1.6, 0, TAU); g.fill(); }
  });
  // kythite showing in the north faces of the benches, worked in places
  for (const [x, y, L, a] of [[600, 716, 90, 0.05], [760, 758, 110, -0.04], [664, 800, 70, 0.08], [850, 798, 60, -0.1]]) q3Seam(g, x, y, L, a, (x + y) | 0);
  // the haul ramp, cut down across the benches from the south rim to the floor
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round'; pathSmooth(g, Q3L_RAMP); g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 34; g.stroke(); g.strokeStyle = '#57513f'; g.lineWidth = 28; g.stroke(); g.strokeStyle = 'rgba(30,26,20,.4)'; g.lineWidth = 3; g.setLineDash([10, 8]); g.stroke(); g.setLineDash([]); g.restore();
  // the flooded sump in the floor's low corner
  g.fillStyle = 'rgba(44,41,31,.9)'; g.beginPath(); g.ellipse(690, 950, 56, 28, 0.1, 0, TAU); g.fill();
  g.fillStyle = ruins ? '#1d201e' : '#1b2423'; g.beginPath(); g.ellipse(690, 950, 48, 22, 0.1, 0, TAU); g.fill();
  g.fillStyle = 'rgba(150,170,160,.1)'; g.beginPath(); g.ellipse(676, 944, 20, 6, 0.1, 0, TAU); g.fill();
  // what is left of the Oskai shelters on the floor: ash rings, a few charred truck panels
  for (const [x, y, r] of [[790, 870, 16], [660, 868, 14], [818, 952, 15]]) paintBurntHut(g, x, y, r, (x + y) | 0);
  for (const [x, y, a] of [[770, 896, 0.4], [646, 892, -0.3]]) { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = '#25231f'; g.fillRect(-11, -4, 22, 8); g.fillStyle = 'rgba(120,70,30,.3)'; g.fillRect(-7, -2, 6, 4); g.restore(); }
}
defSite('q3', {
  w: 1500, h: 1800, treeN: 190, brushN: 48,
  B: Q3L.C, fence: Q3L_FENCE,
  openGates: [Q3L_ADIT_A],
  struct: { x: Q3L.HEAD.x, y: Q3L.HEAD.y, r: 38, hp: 2100 },
  drawStruct(e) {
    const t = G ? G.t : 0;
    drawHeadframe(e.x, e.y, t, e.lv, e.dead);
    // the rope from the winding house to the head sheave
    if (!e.dead) { ctx.strokeStyle = 'rgba(200,200,190,.4)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(Q3L.WIND.x + 30, Q3L.WIND.y + 10); ctx.lineTo(e.x, e.y - 6); ctx.stroke(); }
    // level 3: a ventilation fan blowing air into the adit
    if (e.lv >= 3) { const fx = 905, fy = 452; ctx.fillStyle = '#4a4c45'; ctx.fillRect(fx - 18, fy - 18, 36, 36); ctx.save(); ctx.translate(fx, fy); ctx.rotate(e.dead ? 0 : t * 6); ctx.fillStyle = '#2b2c28'; ctx.beginPath(); ctx.arc(0, 0, 14, 0, TAU); ctx.fill(); ctx.fillStyle = '#6a6c63'; for (let k = 0; k < 5; k++) { ctx.rotate(TAU / 5); ctx.beginPath(); ctx.ellipse(7, 0, 7, 2.6, 0, 0, TAU); ctx.fill(); } ctx.restore(); }
  },
  turrets: [[820, 664], [300, 770], [1222, 752]],
  covers: [{ x: 650, y: 1194, a: Math.PI / 2 }, { x: 850, y: 1194, a: Math.PI / 2 }, { x: 278, y: 900, a: Math.PI }, { x: 470, y: 1000, a: Math.PI - 0.3 }],
  floods: [[560, 664], [940, 664], [500, 1160], [980, 1160], [1150, 700]],
  dirs: ['W', 'E', 'S'],
  // (N is only asked for by the retake's counter-attack: nothing comes over the cliff, so they come along its foot)
  edges: { W: [[-24, 720, 80], [-24, 920, 100]], E: [[1524, 720, 80], [1524, 960, 100]], S: [[600, 1824, 140], [900, 1824, 140]], N: [[-24, 560, 40], [1524, 560, 40]] },
  mech: [760, 664, Math.PI / 2], hold: [700, 690],
  retake: { dz: { x: 740, y: 1600 }, lander: { x: 860, y: 1660 }, mech: [740, 1525], squad: [740, 1580], road: { x: 744, y: 1390 }, wall: { x: 740, y: 1276 }, R: 450,
    ambush: [[['spear', 600, 1440], ['spear', 620, 1462], ['spear', 590, 1470], ['archer', 630, 1430]], [['spear', 900, 1450], ['archer', 920, 1470], ['archer', 890, 1480]]],
    occ: [[740, 900], [660, 860], [820, 880], [700, 760], [900, 660], [580, 620], [1100, 820], [500, 900], [980, 1060]], occA: [[560, 700], [1040, 760], [480, 1100], [1000, 1150], [860, 520]] },
  tour: { mech: [760, 664, Math.PI / 2], squad: [740, 1150], pts: [[740, 900], [560, 700], [940, 660], [1100, 900], [400, 900], [740, 1180], [1100, 600], [600, 1100]] },
  view: { x: 740, y: 820, w: 1120 },
  noTree: noTreeFence(Q3L_FENCE, 60, (x, y, r) => y - r < q3Cliff(x) + 34 || polyDist(x, y, Q3L_ROAD) < 30 + r),
  base(spec, mode, st) {
    spec.noTree = this.noTree;
    spec.roads.push({ pts: Q3L_ROAD, w: 36 });
    spec.trails.push([[222, 830], [100, 800], [-20, 840]], [[1258, 830], [1380, 860], [1520, 820]]);
    spec.brushF.push([200, 620, 46], [1290, 600, 44], [180, 1120, 46], [1320, 1120, 46], [520, 1400, 44], [980, 1420, 44], [260, 1500, 40], [1240, 1520, 40]);
    // the cliff is solid; the buildings, heaps and tanks are what you walk round
    for (let x = 20; x < 1500; x += 64) for (let y = 40; y < q3Cliff(x) - 26; y += 70) spec.obst.push([x, y, 42]);
    for (let x = 20; x < 1500; x += 50) spec.obst.push([x, q3Cliff(x) - 14, 26]);
    const lv = st.drill || 1;
    spec.obst.push([Q3L.WIND.x, Q3L.WIND.y, 26], [Q3L.TIPPLE.x, Q3L.TIPPLE.y - 8, 24], [Q3L.COMP.x, Q3L.COMP.y, 24], [Q3L.OFFICE.x, Q3L.OFFICE.y, 22], [Q3L.TOWER.x, Q3L.TOWER.y, 14],
      [Q3L.BUNKS.x, Q3L.BUNKS.y, 26], [Q3L.MESS.x, Q3L.MESS.y, 20], [Q3L.GEN.x, Q3L.GEN.y, 14], [356, 1060, 40], [300, 970, 30], [1142, 1096, 26]);
    if (lv >= 2) spec.obst.push([Q3L.PICK.x, Q3L.PICK.y, 26]);
    for (const [x, y, r] of Q3L_HUTS) { spec.obst.push([x, y, r + 2]); spec.block.push([x, y, r]); }
  },
  paint(g, st, ruins) {
    const lv = st.drill || 1, rnd = mulberry32(5512);
    paintClearing(g, Q3L_FENCE, { seed: 553, out: 90, stumps: 30, skip: (x, y) => y < q3Cliff(x) + 20 });
    // the rim: bare quarry rock and dust inside the wire
    g.fillStyle = 'rgba(70,66,56,.55)'; polyPath(g, fenceOutline(Q3L_FENCE, -14, 10, 5)); g.fill();
    q3PaintCliff(g);
    // the supply road in, the haul road round the rim, ruts where the trucks turn
    g.save(); g.lineCap = 'round'; g.lineJoin = 'round'; pathSmooth(g, Q3L_HAUL); g.strokeStyle = 'rgba(60,52,38,.45)'; g.lineWidth = 50; g.stroke(); g.strokeStyle = 'rgba(78,70,54,.9)'; g.lineWidth = 34; g.stroke(); g.restore();
    paintRuts(g, Q3L_HAUL, 30, 0.35); paintRuts(g, [[1000, 640], [944, 626], [884, 640], [860, 676], [900, 700], [1000, 694], [1078, 740]], 26, 0.32);
    q3PaintPit(g, ruins);
    // the adit and its rails to the tipple; the tipple over the truck lane
    q3Rails(g, Q3L_RAIL, ruins);
    q3Portal(g, Q3L.PORTAL.x, Q3L.PORTAL.y, ruins);
    q3Tipple(g, Q3L.TIPPLE.x, Q3L.TIPPLE.y, ruins);
    // the winding house and the patched-up Kestrel buildings
    q3Patched(g, Q3L.WIND.x, Q3L.WIND.y, 74, 48, 0.02, 'WINDING', ruins, 1);
    q3Patched(g, Q3L.COMP.x, Q3L.COMP.y, 66, 44, -0.03, 'COMPRESSOR', ruins, 2);
    q3Patched(g, Q3L.OFFICE.x, Q3L.OFFICE.y, 56, 40, 0.05, 'OFFICE', ruins, 3);
    if (!ruins) paintPipe(g, [[Q3L.COMP.x - 30, Q3L.COMP.y + 14], [1000, 500], [930, 476], [878, 450]], 4, { step: 40 });
    if (lv >= 3 && !ruins) { g.fillStyle = '#3a3b36'; g.fillRect(852, 444, 38, 10); g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(852, 452, 38, 3); }
    // the picking belt from the tipple (level 2): the ore is sorted by hand, the waste goes to the tailings
    if (lv >= 2 || ruins) { paintHut(g, Q3L.PICK.x, Q3L.PICK.y, 80, 38, 0.02, { col: '#55574d', label: 'PICKING', ruins }); conveyor(g, Q3L.TIPPLE.x + 36, Q3L.TIPPLE.y - 10, Q3L.PICK.x - 38, Q3L.PICK.y); }
    bbConeHeap(g, 1094, 624, 20, BBL_ORE, 551, { drop: lv >= 2 }); if (lv >= 3) bbConeHeap(g, 1060, 660, 14, BBL_ORE, 552);
    // tailings: grey waste rock in heaps on the west and south-east rims
    bbConeHeap(g, 356, 1060, 46, BBL_SPOIL, 553); bbConeHeap(g, 300, 970, 32, BBL_SPOIL, 554); bbConeHeap(g, 1142, 1096, 30, BBL_SPOIL, 555);
    if (lv >= 3) bbConeHeap(g, 430, 1140, 26, BBL_SPOIL, 556);
    // the labour pen in the north-west corner under the cliff: huts, a fire, water butts, the latrine trench
    paintGravel(g, Q3L_PEN, { col: 'rgba(54,46,34,.85)', seed: 557 });
    const hr = mulberry32(558);
    for (const [x, y, r] of Q3L_HUTS) { if (ruins) paintBurntHut(g, x, y, r); else drawHut(g, x, y, r, hr); }
    drawFirePit(g, 392, 596, 7);
    if (!ruins) { paintPots(g, 452, 580, 3, 9); for (const [x, y] of [[462, 612], [452, 626]]) { g.fillStyle = '#3d2f1f'; g.beginPath(); g.arc(x, y, 6, 0, TAU); g.fill(); g.fillStyle = '#1b2423'; g.beginPath(); g.arc(x, y, 4, 0, TAU); g.fill(); } }
    g.strokeStyle = 'rgba(30,24,16,.8)'; g.lineWidth = 6; g.beginPath(); g.moveTo(318, 668); g.lineTo(370, 680); g.stroke();
    paintWirePen(g, Q3L_PEN, 3);
    paintWatchtower(g, Q3L.TOWER.x, Q3L.TOWER.y, 1, ruins);
    paintSign(g, 534, 652, 'LABOUR CAMP · NO ENTRY', 0.1);
    paintFootpath(g, [[484, 600], [540, 640], [600, 700], [620, 760]], 9); paintFootpath(g, [[484, 590], [560, 590], [640, 600]], 8);
    // the company's corner on the east rim: bunks, the mess tent, the generator, water, radio
    paintHut(g, Q3L.BUNKS.x, Q3L.BUNKS.y, 40, 84, 0, { col: '#5f6152', label: 'BUNKS', lsize: 8, ruins, rust: true, door: 'l' });
    paintTent(g, Q3L.MESS.x, Q3L.MESS.y, 50, 40, Math.PI / 2, '#5a5a44', ruins);
    paintGen(g, Q3L.GEN.x, Q3L.GEN.y, Math.PI / 2, ruins); paintDrums(g, 1186, 724, 5, 559, '#5a5c46');
    withCtx(g, () => { waterTower(1144, 920); if (!ruins) drawProp({ k: 'loo', x: 1150, y: 980 }); });
    paintMast(g, 1214, 700, 28);
    // stores, the explosives bunker by the cliff, crates, the rim edge
    paintCrates(g, 1000, 520, 5, 560); paintCrates(g, 600, 470, 4, 561); paintDrums(g, 700, 470, 6, 562, '#6a5a3a');
    { const x = 1016, y = 456; g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x - 16, y - 10, 38, 26); g.fillStyle = '#4a4943'; rrect(g, x - 20, y - 14, 38, 26, 5); g.fill(); g.fillStyle = '#7a2a20'; g.fillRect(x - 6, y - 8, 10, 10); paintSign(g, x, y + 22, 'EXPLOSIVES', 0); }
    if (!ruins) withCtx(g, () => { drawProp({ k: 'pallets', x: 900, y: 520 }); drawProp({ k: 'reel', x: 690, y: 690 }); drawTruck(1146, 712, Math.PI / 2 + 0.1, 'flat'); });
    // the pump on the pit floor and its hose up the benches; the hand windlass on the north rim
    if (!ruins) { paintGen(g, 728, 960, 0.2); paintPipe(g, [[740, 954], [800, 880], [880, 780], [920, 712]], 2.5, { step: 50 }); }
    { const x = 746, y = 708; g.fillStyle = '#3a2e1e'; g.fillRect(x - 14, y - 4, 28, 8); g.fillStyle = '#2b2c28'; for (const dx of [-14, 14]) g.fillRect(x + dx - 3, y - 7, 6, 14); }
    // the south and west rims: Kestrel's old dozer rusting where it died, rusted tubs, timber sets waiting to go in
    { const x = 560, y = 1196; g.save(); g.translate(x, y); g.rotate(-0.2); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(-22, -14, 52, 34); g.fillStyle = '#1d1e1b'; g.fillRect(-26, -18, 50, 9); g.fillRect(-26, 9, 50, 9); g.fillStyle = ruins ? '#2a2620' : '#6a5a2c'; g.fillRect(-18, -11, 34, 22); g.fillStyle = 'rgba(120,70,30,.45)'; g.fillRect(-12, -8, 12, 10); g.fillStyle = '#4a4943'; g.fillRect(24, -20, 6, 40); g.restore(); }
    for (const [x, y, a] of [[478, 1180, 0.4], [500, 1206, -0.3], [330, 800, 1.1]]) { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(-7, -5, 18, 14); g.fillStyle = '#4a3e2c'; g.fillRect(-9, -7, 18, 14); g.fillStyle = 'rgba(120,70,30,.4)'; g.fillRect(-6, -4, 8, 8); g.restore(); }
    if (!ruins) withCtx(g, () => { drawProp({ k: 'lumber', x: 650, y: 1222 }); drawProp({ k: 'scrap', x: 344, y: 860 }); drawProp({ k: 'tarp', x: 900, y: 1214 }); });
    // signs
    paintSign(g, 820, 1290, 'OLD QUARRY 3 · SCRAPLINE MINING', 0);
    paintSign(g, 940, 1130, 'BLASTING · KEEP CLEAR', -0.1);
    if (ruins) for (let i = 0; i < 12; i++) paintBurntHut(g, 480 + rnd() * 700, 500 + rnd() * 600, 10 + rnd() * 16, 700 + i);
  },
  live(t, st) {
    drawSmokeWisp(392, 596, t, 0); drawSmokeWisp(Q3L.MESS.x, Q3L.MESS.y - 20, t, 0.4); drawPennant(1216, 698, t);
  },
  life: {
    threatR: 480, pen: [390, 600, 64], shelters: [[Q3L.BUNKS.x - 30, Q3L.BUNKS.y], [Q3L.WIND.x, Q3L.WIND.y + 30], [Q3L.OFFICE.x - 34, Q3L.OFFICE.y], [Q3L.COMP.x, Q3L.COMP.y + 28]],
    actors: [
      // the pen: an old woman at the fire, a man mending a basket, water carried in
      { k: 'oskai', at: [404, 606, Math.PI], act: 'cook' }, { k: 'oskai', at: [366, 600, 0.3], act: 'net' },
      { k: 'oskai', path: [[440, 640], [452, 620], [420, 590]], v: 12, carry: 'water', load: 'out', stops: { 0: [8, 'idle'], 2: [6, 'idle'] } },
      // in the pit: two picking at the seam on the bench, a pump man on the floor, three carrying ore up the ramp
      { k: 'oskai', at: [640, 752, -Math.PI / 2], act: 'dig' }, { k: 'oskai', at: [784, 780, -Math.PI / 2], act: 'dig' },
      { k: 'oskai', at: [708, 968, 0.2], act: 'pump' },
      { k: 'oskai', path: [[650, 960], [610, 1000], [640, 1034], [760, 1056], [880, 1076], [930, 1104], [1000, 1130], [1080, 1100], [1110, 1000], [1110, 760], [1100, 640]], v: 16, carry: 'ore', load: 'out', stops: { 0: [4, 'shovel'], 10: [3, 'idle'] } },
      { k: 'oskai', path: [[650, 960], [610, 1000], [640, 1034], [760, 1056], [880, 1076], [930, 1104], [1000, 1130], [1080, 1100], [1110, 1000], [1110, 760], [1100, 640]], v: 16, carry: 'ore', load: 'out', stops: { 0: [4, 'shovel'], 10: [3, 'idle'] }, ph: 0.5 },
      { k: 'oskai', path: [[800, 820], [760, 900], [700, 990], [640, 1034], [760, 1056], [880, 1076], [930, 1104]], v: 15, carry: 'basket', stops: { 0: [5, 'shovel'], 6: [4, 'idle'] }, ph: 0.3, lv: 2 },
      // the rail: two pushing ore tubs out of the adit to the tipple
      { k: 'oskai', path: Q3L_RAIL, v: 18, stops: { 0: [8, 'idle'], 3: [6, 'idle', 0.5] }, ph: 0.02 },
      { k: 'oskai', path: Q3L_RAIL, v: 18, stops: { 0: [8, 'idle'], 3: [6, 'idle', 0.5] }, ph: 0.52, lv: 2 },
      // the picking belt (level 2): sorting by hand, breaking the big lumps
      { k: 'oskai', at: [1000, 586, -Math.PI / 2], act: 'scrub', lv: 2 }, { k: 'oskai', at: [1030, 590, -Math.PI / 2], act: 'hammer', lv: 2 }, { k: 'oskai', at: [1060, 590, -Math.PI / 2], act: 'scrub', lv: 2 },
      // the company: winder at the winding house, the shaft mechanic, the tally man at the tipple, the compressor fitter, the cook
      { k: 'crew', at: [Q3L.WIND.x + 8, Q3L.WIND.y + 30, Math.PI / 2], act: 'wrench', col: '#5d6e7a', hat: '#c9c2ad', hideIn: true },
      { k: 'crew', at: [Q3L.HEAD.x + 40, Q3L.HEAD.y + 28, Math.PI], act: 'wrench', col: '#a0602c' },
      { k: 'crew', at: [958, 640, -Math.PI / 2], act: 'tally', col: '#8a5a2c' },
      { k: 'crew', at: [Q3L.COMP.x - 4, Q3L.COMP.y + 28, -Math.PI / 2], act: 'wrench', col: '#5d6e7a', hat: '#c9c2ad', hideIn: true },
      { k: 'crew', at: [Q3L.MESS.x - 30, Q3L.MESS.y, 0], act: 'cook', col: '#c9c2ad', hat: '#c9c2ad', hideIn: true },
      { k: 'crew', path: [[Q3L.OFFICE.x - 30, Q3L.OFFICE.y + 10], [1080, 700], [960, 700], [880, 700]], v: 18, stops: { 0: [10, 'tally', Math.PI], 3: [8, 'tally', Math.PI / 2] }, col: '#7d6a4e' },
      // guards: the pen tower, the pen gate, the north rim over the pit, the east rim, the south rim, one walking the rim
      { k: 'guard', at: [Q3L.TOWER.x, Q3L.TOWER.y, Math.PI], act: 'watch' },
      { k: 'guard', at: [500, 642, Math.PI - 0.4], act: 'watch' },
      { k: 'guard', at: [560, 702, Math.PI / 2], act: 'watch' },
      { k: 'guard', at: [1044, 760, Math.PI], act: 'watch' },
      { k: 'guard', at: [620, 1150, -Math.PI / 2], act: 'watch' },
      { k: 'guard', path: [[420, 760], [420, 1000], [520, 1160], [740, 1200], [980, 1180], [1060, 1000], [1040, 760]], v: 14, stops: { 0: [6, 'watch', Math.PI], 3: [6, 'watch', Math.PI / 2], 6: [6, 'watch', 0] } },
    ],
    vehicles: [
      { k: 'truck', tk: 'ore', path: Q3L_TRUCK, loop: true, v: 40, stops: { 11: [14] }, ph: 0.2 },
      { k: 'cart', carry: 'ore', path: Q3L_RAIL, v: 18, stops: { 0: [8], 3: [6] }, ph: 0.045, smooth: 0 },
      { k: 'cart', carry: 'ore', path: Q3L_RAIL, v: 18, stops: { 0: [8], 3: [6] }, ph: 0.545, smooth: 0, lv: 2 },
    ],
  },
});
