// ================= Deephollow: the village in the sinkhole, and the seam in its cliff =================
// The sinkhole village was kept. Its huts, longhouse and spring on the west and middle of the hollow floor are the
// labour camp now, wired off, with a tower at the pen gate. The company took the north and east of the floor: the old
// caves in the cliff are adits with timber sets (one more opened with each shaft level), a scaffold climbs the seam
// between them, a shaft is sunk at the foot of the cliff (the headframe), and the ore goes into bins for the trucks
// that come down the regraded ramp. The fence runs round the foot of the hollow's walls (the rock is the real wall),
// with gates at the ramp, the goat path and each adit. Guards stand on the ledges round the rim, up ladders.
const DHL = { H: { x: 900, y: 860 }, HEAD: { x: 1000, y: 652 }, WIND: { x: 1112, y: 690 }, BINS: { x: 846, y: 634 }, LONG: { x: 880, y: 880 }, POOL: { x: 620, y: 960 },
  TOWER: { x: 990, y: 990 }, BUNKS: { x: 1186, y: 818 }, MESS: { x: 1212, y: 904 }, GEN: { x: 1244, y: 966 }, SCAF: { x: 988, y: 588 } };
const dhlRim = a => { const [x, y] = dhIn(a, 1); return hyp(x - DH.H.x, y - DH.H.y); };
const DHL_FENCE = { cx: DH.H.x, cy: DH.H.y, n: 20, Rf: landFence(DH.H.x, DH.H.y, a => dhlRim(a) + 4, (x, y) => inRock(DH_ROCK, x, y), { back: 10, rmin: 150 }), gates: [Math.PI / 2, Math.PI, ...DH_CAVES.map(c => c.a)] };
const DHL_PEN = [[590, 700], [700, 650], [860, 690], [960, 800], [960, 940], [880, 1060], [760, 1120], [640, 1090], [575, 990], [570, 820]];
const DHL_HUTS = [[797, 704, 18], [665, 822, 17], [681, 1004, 18], [661, 757, 16], [803, 1008, 17], [578, 872, 16], [745, 1076, 17], [736, 905, 17]];
const DHL_CLEARED = [[1006, 778], [910, 758], [1136, 946], [1165, 869], [1236, 877], [1076, 1036]];
const DHL_ROAD = [[900, 1800], [900, 1560], [900, 1360], [900, 1200]];
const DHL_TRUCK = [[904, 1830], [904, 1560], [904, 1360], [904, 1196], [960, 1112], [1020, 1000], [1032, 862], [1010, 764], [940, 704], [880, 676], [928, 744], [1040, 820], [1046, 900], [1026, 1010], [966, 1120], [896, 1196], [896, 1360], [896, 1560], [896, 1830]];
const DHL_ORE1 = [[731, 596], [770, 610], [820, 624]], DHL_ORE2 = [[908, 572], [880, 604], [860, 618]];
// an old cave mouth made into an adit: timber sets inside it, a light, rails out; or boarded up until it is opened
function dhlAdit(g, c, open, label, ruins) {
  g.save(); g.translate(c.x, c.y); g.rotate(c.a + Math.PI / 2);
  g.fillStyle = 'rgba(0,0,0,.5)'; g.beginPath(); g.ellipse(0, 6, 40, 28, 0, Math.PI, TAU); g.lineTo(40, 14); g.lineTo(-40, 14); g.fill();
  g.fillStyle = '#060505'; g.beginPath(); g.ellipse(0, 8, 32, 24, 0, Math.PI, TAU); g.lineTo(32, 10); g.lineTo(-32, 10); g.closePath(); g.fill();
  if (open && !ruins) {
    g.fillStyle = '#6b5434'; for (const dx of [-24, 24]) g.fillRect(dx - 3, -14, 6, 26); g.fillRect(-28, -18, 56, 6);
    g.fillStyle = '#5a4630'; for (const dx of [-16, 16]) g.fillRect(dx - 2, -24, 4, 12);
    g.fillStyle = 'rgba(230,190,100,.28)'; g.beginPath(); g.arc(0, -6, 10, 0, TAU); g.fill(); g.fillStyle = '#e8c870'; g.beginPath(); g.arc(0, -6, 2, 0, TAU); g.fill();
  } else {
    g.fillStyle = ruins ? '#2a2016' : '#4a3a26'; for (let k = 0; k < 4; k++) { g.save(); g.translate(0, -12 + k * 6); g.rotate((k % 2 ? -1 : 1) * 0.06); g.fillRect(-30, -2.5, 60, 5); g.restore(); }
    if (!ruins) { g.strokeStyle = 'rgba(200,190,160,.5)'; g.lineWidth = 1; g.beginPath(); g.moveTo(-10, -14); g.lineTo(10, 6); g.moveTo(10, -14); g.lineTo(-10, 6); g.stroke(); }
  }
  g.restore();
  g.fillStyle = 'rgba(220,178,78,.45)'; g.font = '8px "Saira Stencil One", Impact, sans-serif'; g.textAlign = 'center'; g.fillText(label, c.x - Math.cos(c.a) * 40, c.y - Math.sin(c.a) * 40 + 3);
}
// a ladder up the rock to a rim ledge, and the sentry post on the ledge (sandbags, a lamp)
function dhlLadder(g, x0, y0, x1, y1) {
  const L = hyp(x1 - x0, y1 - y0), a = Math.atan2(y1 - y0, x1 - x0);
  g.save(); g.translate(x0, y0); g.rotate(a);
  g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(3, -3, L, 12);
  g.strokeStyle = '#6b5434'; g.lineWidth = 2; for (const s of [-4, 4]) { g.beginPath(); g.moveTo(0, s); g.lineTo(L, s); g.stroke(); }
  g.lineWidth = 1.4; for (let k = 4; k < L; k += 6) { g.beginPath(); g.moveTo(k, -4); g.lineTo(k, 4); g.stroke(); }
  g.restore();
}
function dhlPost(g, x, y, ruins) {
  for (let i = 0; i < 7; i++) { const a = -2.4 + i * 0.8; g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(x + Math.cos(a) * 14 + 1, y + Math.sin(a) * 14 + 2, 6, 4, a, 0, TAU); g.fill(); g.fillStyle = ruins ? '#3a3226' : '#76664a'; g.beginPath(); g.ellipse(x + Math.cos(a) * 14, y + Math.sin(a) * 14, 6, 4, a + Math.PI / 2, 0, TAU); g.fill(); }
}
// the ore bins at the foot of the cliff: a timber bin with chutes over the truck stand
function dhlBins(g, x, y, ruins) {
  g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(x - 30, y - 14, 70, 40);
  g.fillStyle = '#3d2f1f'; for (const [dx, dy] of [[-30, -16], [30, -16], [-30, 18], [30, 18]]) g.fillRect(x + dx - 3, y + dy - 3, 7, 7);
  g.fillStyle = ruins ? '#2a2016' : '#5a4630'; g.fillRect(x - 34, y - 18, 68, 30);
  g.strokeStyle = 'rgba(30,22,14,.7)'; g.lineWidth = 1; for (let k = -30; k < 34; k += 6) { g.beginPath(); g.moveTo(x + k, y - 18); g.lineTo(x + k, y + 12); g.stroke(); }
  g.fillStyle = ruins ? '#1d1812' : '#2e2416'; g.fillRect(x - 28, y - 13, 56, 18);
  if (!ruins) { g.fillStyle = '#6d6580'; for (let i = 0; i < 24; i++) { g.beginPath(); g.arc(x - 24 + (i * 11) % 48, y - 10 + (i * 7) % 12, 1.8 + (i % 3), 0, TAU); g.fill(); } }
  g.fillStyle = '#3a3b36'; for (const dx of [-14, 14]) g.fillRect(x + dx - 6, y + 12, 12, 10);
  g.fillStyle = 'rgba(220,178,78,.5)'; g.font = '8px "Saira Stencil One", Impact, sans-serif'; g.textAlign = 'center'; g.fillText('ORE', x, y - 21);
}
// the scaffold up the seam: a timber platform against the cliff with ladders, picks hung on it
function dhlScaffold(g, x, y, lv, ruins) {
  const w = lv >= 2 ? 86 : 60;
  g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x - w / 2 + 4, y - 10, w, 26);
  g.fillStyle = '#3d2f1f'; for (let k = -w / 2; k <= w / 2; k += 20) { g.fillRect(x + k - 2, y - 12, 4, 26); }
  g.fillStyle = ruins ? '#2a241b' : '#5a4a32'; g.fillRect(x - w / 2, y - 8, w, 12);
  g.strokeStyle = 'rgba(30,22,14,.7)'; g.lineWidth = 1; for (let k = -w / 2 + 3; k < w / 2; k += 5) { g.beginPath(); g.moveTo(x + k, y - 8); g.lineTo(x + k, y + 4); g.stroke(); }
  g.strokeStyle = '#3d2f1f'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x - w / 2, y - 12); g.lineTo(x + w / 2, y + 14); g.moveTo(x + w / 2, y - 12); g.lineTo(x - w / 2, y + 14); g.stroke();
  dhlLadder(g, x - w / 2 + 8, y + 30, x - w / 2 + 8, y + 2);
}
defSite('dh', {
  w: 1800, h: 1800, treeN: 200, brushN: 44,
  B: DH.H, fence: DHL_FENCE,
  // war bands go for the works on the company side of the floor, not the village in the middle
  target: { x: 1010, y: 850 },
  struct: { x: DHL.HEAD.x, y: DHL.HEAD.y, r: 38, hp: 2200 },
  drawStruct(e) {
    const t = G ? G.t : 0;
    drawHeadframe(e.x, e.y, t, e.lv, e.dead);
    if (!e.dead) { ctx.strokeStyle = 'rgba(200,200,190,.4)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(DHL.WIND.x - 30, DHL.WIND.y - 6); ctx.lineTo(e.x, e.y - 6); ctx.stroke(); }
  },
  // the only ways down are the ramp and the goat path: one turret on the ramp, then one each side of the goat-path gate
  turrets: [[1000, 1062], [556, 1004], [560, 745]],
  covers: [{ x: 840, y: 1134, a: Math.PI / 2 }, { x: 966, y: 1146, a: Math.PI / 2 }, { x: 566, y: 790, a: Math.PI + 0.2 }, { x: 566, y: 936, a: Math.PI - 0.2 }],
  floods: [[836, 1156], [1012, 1128], [560, 862], [1000, 724], [820, 650]],
  dirs: ['W', 'S'],
  // the war band pours down into a small hollow and fights at arm's length: smaller bands until the wire is up
  waveMul: st => st.fence ? 0.85 : 0.6,
  // (N and E are only asked for by the retake's counter-attack: the only ways down are the goat path and the ramp)
  edges: { W: [[150, 864, 30]], S: [[900, 1600, 50]], N: [[150, 864, 30]], E: [[900, 1600, 50]] },
  mech: [1000, 760, -Math.PI / 2], hold: [900, 1080], healR: 240, exploreR: 520,
  retake: { dz: { x: 900, y: 1640 }, lander: { x: 1020, y: 1700 }, mech: [900, 1565], squad: [900, 1620], road: { x: 900, y: 1420 }, wall: { x: 900, y: 1224 }, R: 430,
    ambush: [[['spear', 760, 1480], ['spear', 780, 1500], ['spear', 750, 1510], ['archer', 790, 1470]], [['spear', 1040, 1490], ['archer', 1060, 1510], ['archer', 1030, 1520]]],
    occ: [[900, 980], [800, 900], [1000, 900], [720, 860], [1100, 800], [950, 720], [760, 1040], [1050, 1050], [640, 900]], occA: [[960, 620], [600, 760], [1250, 870], [850, 1100], [720, 640]] },
  tour: { mech: [1000, 760, Math.PI / 2], squad: [900, 1080], pts: [[900, 980], [780, 870], [1000, 900], [860, 690], [1150, 900], [1100, 1050], [620, 860], [950, 1140], [1150, 720]] },
  view: { x: 900, y: 860, w: 1100 },
  noTree: (x, y, r) => inRock(DH_ROCK, x, y, r + 12) || hyp((x - DH.H.x) / (DH.RX1 + r + 20), (y - DH.H.y) / (DH.RY1 + r + 20)) < 1 || polyDist(x, y, DHL_ROAD) < 34 + r || hyp(x - 900, y - 1380) < 120 + r,
  base(spec, mode, st) {
    spec.noTree = this.noTree;
    spec.roads.push({ pts: DHL_ROAD, w: 36 });
    spec.trails.push([[120, 900], [250, 880], [400, 866], [490, 862]]);
    spec.brushF.push([700, 1700, 46], [1120, 1600, 46], [560, 1400, 44], [1260, 1400, 44], [400, 1180, 40], [1400, 1160, 40], [220, 1300, 40], [1560, 1300, 40]);
    spec.obst.push(...rockObst(DH_ROCK));
    const lv = st.drill || 1;
    // the huts are low: you walk round them but see over them (only the longhouse blocks a shot)
    for (const [x, y, r] of DHL_HUTS) spec.obst.push([x, y, r + 2]);
    spec.obst.push([DHL.LONG.x, DHL.LONG.y, 34], [DHL.WIND.x, DHL.WIND.y, 26], [DHL.BINS.x, DHL.BINS.y, 24], [DHL.TOWER.x, DHL.TOWER.y, 14], [DHL.BUNKS.x, DHL.BUNKS.y, 28], [DHL.MESS.x, DHL.MESS.y, 22], [DHL.GEN.x, DHL.GEN.y, 14], [1150, 1006, 16]);
    spec.block.push([DHL.LONG.x, DHL.LONG.y, 30]);
    void lv;
  },
  paint(g, st, ruins) {
    const lv = st.drill || 1, rnd = mulberry32(6125), H = DH.H;
    // the plateau round the hollow, trampled where the road and the goat path come in
    { const gr = g.createRadialGradient(900, 1390, 20, 900, 1390, 170); gr.addColorStop(0, 'rgba(70,62,46,.8)'); gr.addColorStop(1, 'rgba(70,62,46,0)'); g.fillStyle = gr; g.beginPath(); g.arc(900, 1390, 170, 0, TAU); g.fill(); }
    // the floor of the hollow: beaten earth, darker toward the cliff, in the cliff's shadow along the north
    { const gr = g.createRadialGradient(H.x, H.y + 80, 60, H.x, H.y, 470); gr.addColorStop(0, 'rgba(70,60,44,.85)'); gr.addColorStop(1, 'rgba(26,23,18,.9)'); g.fillStyle = gr; g.beginPath(); g.ellipse(H.x, H.y, DH.RX1 + 30, DH.RY1 + 30, 0, 0, TAU); g.fill(); }
    for (let i = 0; i < 1800; i++) { const a = rnd() * TAU, d = Math.sqrt(rnd()), x = H.x + Math.cos(a) * d * DH.RX1, y = H.y + Math.sin(a) * d * DH.RY1; g.fillStyle = rnd() < 0.5 ? 'rgba(110,96,70,.3)' : 'rgba(20,17,13,.35)'; g.fillRect(x, y, 1.5 + rnd() * 1.4, 1.5 + rnd() * 1.4); }
    g.fillStyle = 'rgba(0,0,0,.32)'; g.beginPath(); g.ellipse(H.x, H.y - DH.RY1 + 50, DH.RX1 * 0.82, 80, 0, 0, TAU); g.fill();
    // the company's side of the floor: gravel, ruts where the trucks turn
    paintGravel(g, [[960, 700], [1100, 640], [1230, 720], [1290, 840], [1270, 1000], [1180, 1080], [1060, 1130], [990, 1060], [1000, 900]], { col: 'rgba(76,70,56,.75)', seed: 6126 });
    paintRuts(g, [[904, 1196], [960, 1112], [1020, 1000], [1032, 862], [1010, 764], [940, 704], [880, 676]], 28, 0.4);
    paintRuts(g, [[880, 676], [928, 744], [1040, 820], [1046, 900], [1026, 1010]], 24, 0.32);
    // the rock round the hollow, the kythite veins in the cliff, the seam
    for (const [i, p] of DH_ROCK.entries()) paintRock(g, p, 6124 + i * 3);
    // the depth of the hollow: the north-west walls throw their shadow across the floor, the south-east walls catch the light
    { const fl = []; for (let i = 0; i < 96; i++) fl.push(dhIn(i / 96 * TAU, 1));
      g.save(); polyPath(g, fl); g.clip();
      g.save(); g.translate(20, 26); polyPath(g, fl); g.strokeStyle = 'rgba(0,0,0,.42)'; g.lineWidth = 70; g.stroke(); g.restore();
      g.save(); g.translate(10, 13); polyPath(g, fl); g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 30; g.stroke(); g.restore();
      g.save(); g.translate(-12, -14); polyPath(g, fl); g.strokeStyle = 'rgba(200,180,140,.1)'; g.lineWidth = 34; g.stroke(); g.restore();
      g.restore();
      g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineWidth = 3; polyPath(g, fl); g.stroke(); }
    g.lineCap = 'round'; g.lineJoin = 'round';
    const vein = (x, y, a, L, w, seed, depth) => {
      const r2 = mulberry32(seed), pts = [[x, y]];
      for (let k = 0; k < 6; k++) { a += (r2() - 0.5) * 0.5; a += (Math.abs(Math.cos(a)) < 0.5 ? (Math.cos(a) < 0 ? -0.15 : 0.15) : 0); x += Math.cos(a) * L / 6; y += Math.sin(a) * L / 6; pts.push([x, y]); }
      g.strokeStyle = 'rgba(92,82,122,.26)'; g.lineWidth = w + 3; polyPath(g, pts, false); g.stroke();
      g.strokeStyle = 'rgba(146,134,182,.44)'; g.lineWidth = Math.max(1, w * 0.4); polyPath(g, pts, false); g.stroke();
      g.fillStyle = 'rgba(210,200,235,.4)'; for (const [px, py] of pts) if (r2() < 0.5) g.fillRect(px - 1, py - 1, 2, 2);
      if (depth < 1) { const [bx, by] = pts[2 + (r2() * 3 | 0)]; vein(bx, by, a + (r2() < 0.5 ? -0.9 : 0.9), L * 0.55, w * 0.6, seed + 17, depth + 1); }
    };
    [[-2.85, 130, 5], [-2.45, 110, 4], [-0.55, 140, 5], [-0.25, 120, 4], [-1.95, 80, 3], [-1.15, 90, 3]].forEach(([a, L, w], i) => vein(DH.SEAM.x + Math.cos(a) * 20, DH.SEAM.y - 12 + Math.sin(a) * 10, a, L, w, 400 + i * 31, 0));
    g.lineJoin = 'miter'; g.lineCap = 'butt';
    paintSeam(g, DH.SEAM.x, DH.SEAM.y + 6, 0.9);
    // worked faces: fresh pale rock where the seam has been cut back
    if (!ruins) { g.fillStyle = 'rgba(150,140,170,.22)'; g.beginPath(); g.ellipse(DH.SEAM.x, DH.SEAM.y + 4, 30 + lv * 8, 9, 0.05, 0, TAU); g.fill(); }
    // the adits: one more opened with each shaft level; the rails from the first two to the ore bins
    DH_CAVES.forEach((c, i) => dhlAdit(g, c, i === 0 || (i === 1 && lv >= 2) || (i === 2 && lv >= 3), `ADIT ${i + 1}`, ruins));
    q3Rails(g, DHL_ORE1, ruins); if (lv >= 2) q3Rails(g, DHL_ORE2, ruins);
    dhlScaffold(g, DHL.SCAF.x, DHL.SCAF.y + 4, lv, ruins);
    dhlBins(g, DHL.BINS.x, DHL.BINS.y, ruins);
    // the winding house and the timber for the adits
    paintHut(g, DHL.WIND.x, DHL.WIND.y, 70, 46, 0.1, { col: '#55574d', label: 'WINDING', ruins, rust: true });
    if (!ruins) withCtx(g, () => { drawProp({ k: 'lumber', x: 1060, y: 1104 }); drawProp({ k: 'lumber', x: 1100, y: 1080 }); drawProp({ k: 'reel', x: 1062, y: 740 }); });
    // the ramp, regraded for trucks, with log kerbs; the goat path, with plank steps down into the hollow
    g.fillStyle = 'rgba(80,70,52,.95)'; g.beginPath(); g.moveTo(836, 1362); g.lineTo(964, 1362); g.lineTo(976, 1150); g.lineTo(824, 1150); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(28,22,16,.4)'; g.lineWidth = 2; for (const off of [-22, 22]) { g.beginPath(); g.moveTo(900 + off, 1360); g.lineTo(900 + off * 1.05, 1152); g.stroke(); }
    g.fillStyle = ruins ? '#2a2016' : '#5a4630'; for (let y = 1160; y < 1356; y += 18) { g.fillRect(826 + (y - 1150) * 0.06, y, 10, 14); g.fillRect(964 - (y - 1150) * 0.06, y, 10, 14); }
    for (let x = 360; x < 488; x += 11) { g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(x + 2, 846, 7, 32); g.fillStyle = ruins ? '#2a241b' : '#5a4a32'; g.fillRect(x, 844, 7, 32); }
    // ladders up to the ledges round the rim, a sandbagged post on each
    for (const i of [0, 3, 4, 5]) { const [px, py] = DH_PERCH[i], a = Math.atan2(py - DH.H.y, px - DH.H.x), [fx, fy] = dhIn(a, 0.95); dhlLadder(g, fx, fy, px - Math.cos(a) * 8, py - Math.sin(a) * 8); dhlPost(g, px, py, ruins); }
    // the village: huts, the longhouse (the camp hall now), fires, racks, gardens, carved posts
    paintGravel(g, DHL_PEN, { col: 'rgba(52,44,32,.55)', seed: 6127 });
    // the spring pool in the west, where the village draws its water
    g.fillStyle = 'rgba(44,41,31,.9)'; g.beginPath(); g.ellipse(DHL.POOL.x, DHL.POOL.y, 54, 36, 0.3, 0, TAU); g.fill();
    g.fillStyle = '#1c2524'; g.beginPath(); g.ellipse(DHL.POOL.x, DHL.POOL.y, 46, 30, 0.3, 0, TAU); g.fill();
    g.fillStyle = 'rgba(150,170,160,.1)'; g.beginPath(); g.ellipse(DHL.POOL.x - 12, DHL.POOL.y - 8, 18, 6, 0.3, 0, TAU); g.fill();
    for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; paintReeds(g, DHL.POOL.x + Math.cos(a) * 50, DHL.POOL.y + Math.sin(a) * 34, 5, 600 + k); }
    for (const P of [[[880, 880], [797, 704]], [[880, 880], [665, 822]], [[880, 880], [681, 1004]], [[880, 880], [803, 1008]], [[880, 880], [736, 905]], [[736, 905], [578, 872]], [[681, 1004], [745, 1076]], [[665, 822], [661, 757]], [[640, 930], [700, 960]]]) paintFootpath(g, P, 9);
    paintFootpath(g, [[960, 900], [990, 960]], 10); paintFootpath(g, [[700, 650], [731, 600]], 8);
    if (!ruins) { paintGarden(g, 724, 760, 34, 24, 0.2, 61); paintGarden(g, 612, 1040, 30, 22, -0.3, 62); paintGarden(g, 840, 1060, 30, 20, 0.1, 63); }
    const hr = mulberry32(6128);
    for (const [x, y, r] of DHL_HUTS) { if (ruins) paintBurntHut(g, x, y, r); else drawHut(g, x, y, r, hr); }
    if (ruins) paintBurntHut(g, DHL.LONG.x, DHL.LONG.y, 40); else drawLonghouse(g, DHL.LONG.x, DHL.LONG.y, 56, 30);
    for (const [x, y] of [[740, 832], [700, 948], [820, 940]]) drawFirePit(g, x, y, 7);
    if (!ruins) { [[640, 700, 0.3], [780, 1062, -0.2], [600, 940, 1.4]].forEach(([x, y, a], i) => paintRack(g, x, y, a, 70 + i)); paintPots(g, 760, 860, 4, 64); paintPots(g, 650, 990, 3, 65); paintCarvedPost(g, 840, 836); paintCarvedPost(g, 920, 836); }
    // the huts the company pulled down on its side of the floor
    for (const [x, y] of DHL_CLEARED) paintBurntHut(g, x, y, 15, (x + y) | 0);
    paintWirePen(g, DHL_PEN, 4);
    paintWatchtower(g, DHL.TOWER.x, DHL.TOWER.y, 1, ruins);
    paintSign(g, 1006, 940, 'LABOUR CAMP · NO ENTRY', -0.2);
    // the company camp on the east of the floor
    paintHut(g, DHL.BUNKS.x, DHL.BUNKS.y, 92, 40, -0.05, { col: '#5f6152', label: 'BUNKS', ruins, rust: true });
    paintTent(g, DHL.MESS.x, DHL.MESS.y, 56, 40, 0.06, '#5a5a44', ruins);
    if (!ruins) for (const [x, y] of [[1160, 900], [1168, 926]]) { g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(x - 12, y - 3, 28, 9); g.fillStyle = '#5a4a32'; g.fillRect(x - 14, y - 5, 28, 8); }
    paintGen(g, DHL.GEN.x, DHL.GEN.y, 0.3, ruins); paintDrums(g, 1196, 1010, 5, 6129, '#5a5c46');
    withCtx(g, () => { waterTower(1150, 1006); if (!ruins) drawProp({ k: 'loo', x: 1120, y: 1060 }); });
    paintMast(g, 1262, 790, 28);
    paintCrates(g, 1080, 960, 5, 6130); paintCrates(g, 780, 640, 3, 6131); paintDrums(g, 1150, 740, 4, 6132, '#6a5a3a');
    // signs
    paintSign(g, 990, 1410, 'DEEPHOLLOW · SCRAPLINE MINING', 0);
    if (ruins) for (let i = 0; i < 10; i++) paintBurntHut(g, 980 + rnd() * 260, 680 + rnd() * 360, 10 + rnd() * 14, 800 + i);
  },
  live(t, st) {
    drawSmokeWisp(740, 832, t, 0); drawSmokeWisp(700, 948, t, 0.3); drawSmokeWisp(DHL.MESS.x + 20, DHL.MESS.y - 12, t, 0.6);
    drawPennant(1264, 788, t);
  },
  life: {
    threatR: 500, pen: [760, 900, 110], shelters: [[DHL.BUNKS.x - 50, DHL.BUNKS.y], [DHL.WIND.x - 40, DHL.WIND.y], [DHL.MESS.x, DHL.MESS.y + 24]],
    actors: [
      // the village: the fire, an elder, washing at the spring, a garden, water carried up to the longhouse
      { k: 'oskai', at: [752, 840, Math.PI], act: 'cook' }, { k: 'oskai', at: [724, 818, 0.6], act: 'sit' },
      { k: 'oskai', at: [604, 936, 0.4], act: 'wash' }, { k: 'oskai', at: [636, 990, -1.2], act: 'wash' },
      { k: 'oskai', at: [716, 752, 0.2], act: 'dig' }, { k: 'oskai', at: [688, 946, -0.4], act: 'net' },
      { k: 'oskai', path: [[650, 960], [700, 930], [790, 900], [840, 890]], v: 13, carry: 'water', load: 'back', stops: { 0: [6, 'idle'], 3: [5, 'idle'] } },
      // the works: ore carried out of the adits to the bins, two cutting at the seam on the scaffold, timber carried to the adits
      { k: 'oskai', path: DHL_ORE1, v: 15, carry: 'ore', load: 'out', stops: { 0: [4, 'idle'], 2: [3, 'idle', -Math.PI / 2] } },
      { k: 'oskai', path: DHL_ORE1, v: 15, carry: 'ore', load: 'out', stops: { 0: [4, 'idle'], 2: [3, 'idle', -Math.PI / 2] }, ph: 0.5 },
      { k: 'oskai', path: DHL_ORE2, v: 14, carry: 'ore', load: 'out', stops: { 0: [4, 'idle'], 2: [3, 'idle', Math.PI] }, lv: 2 },
      { k: 'oskai', at: [972, 584, -Math.PI / 2], act: 'dig' }, { k: 'oskai', at: [1004, 586, -Math.PI / 2], act: 'dig' }, { k: 'oskai', at: [1030, 588, -Math.PI / 2], act: 'dig', lv: 2 },
      { k: 'oskai', path: [[1060, 1100], [1030, 980], [1020, 860], [960, 720], [860, 660], [760, 604]], v: 14, carry: 'logs', load: 'out', stops: { 0: [6, 'idle'], 5: [4, 'idle'] } },
      { k: 'oskai', path: [[1100, 1080], [1040, 980], [1030, 860], [1060, 700], [1084, 600]], v: 14, carry: 'logs', load: 'out', stops: { 0: [6, 'idle'], 4: [4, 'idle'] }, ph: 0.4, lv: 3 },
      // the company: winder, shaft fitter, the tally man at the bins, the cook, two at the table, the generator
      { k: 'crew', at: [DHL.WIND.x - 6, DHL.WIND.y + 30, -Math.PI / 2], act: 'wrench', col: '#5d6e7a', hat: '#c9c2ad', hideIn: true },
      { k: 'crew', at: [DHL.HEAD.x + 42, DHL.HEAD.y + 30, Math.PI], act: 'wrench', col: '#a0602c' },
      { k: 'crew', at: [DHL.BINS.x + 4, DHL.BINS.y + 36, -Math.PI / 2], act: 'tally', col: '#8a5a2c' },
      { k: 'crew', at: [DHL.MESS.x + 24, DHL.MESS.y - 6, Math.PI], act: 'cook', col: '#c9c2ad', hat: '#c9c2ad', hideIn: true },
      { k: 'crew', at: [1160, 894, Math.PI / 2], act: 'sit', col: '#7d6a4e', hat: '#6a6c63' }, { k: 'crew', at: [1170, 934, -Math.PI / 2], act: 'sit', col: '#5d6e7a', hat: '#6a6c63' },
      { k: 'crew', at: [DHL.GEN.x - 20, DHL.GEN.y + 2, 0], act: 'wrench', col: '#a0602c', hideIn: true },
      // guards: the rim ledges, the pen tower and gate, the ramp, one walking the floor
      { k: 'guard', at: [DH_PERCH[0][0], DH_PERCH[0][1], -2.2], act: 'watch' },
      { k: 'guard', at: [DH_PERCH[3][0], DH_PERCH[3][1], -0.6], act: 'watch' },
      { k: 'guard', at: [DH_PERCH[4][0], DH_PERCH[4][1], 0.7], act: 'watch' },
      { k: 'guard', at: [DH_PERCH[5][0], DH_PERCH[5][1], 2.4], act: 'watch' },
      { k: 'guard', at: [DHL.TOWER.x, DHL.TOWER.y, Math.PI + 0.4], act: 'watch' },
      { k: 'guard', at: [972, 900, Math.PI], act: 'watch' },
      { k: 'guard', at: [930, 1170, Math.PI / 2], act: 'watch' },
      { k: 'guard', path: [[560, 760], [700, 640], [960, 700], [1200, 760], [1250, 960], [1060, 1120], [900, 1150], [580, 1060]], v: 14, stops: { 2: [6, 'watch', -Math.PI / 2], 6: [6, 'watch', Math.PI / 2] } },
    ],
    vehicles: [{ k: 'truck', tk: 'ore', path: DHL_TRUCK, loop: true, v: 38, stops: { 9: [14] }, ph: 0.25 }],
  },
});
// V25 (sitesB): the retake mission's counter-attack came in from the plain map edges, which at Deephollow and Old
// Quarry 3 are solid rock. Let it use the layout's edges like the defence does (siteEdge falls back to the map edge
// for any direction a layout doesn't list, so sites without edges behave as before).
if (MISSIONS.retake && !MISSIONS.retake.edgeAt) MISSIONS.retake.edgeAt = d => siteEdge(G.ms && G.ms.L, d);
