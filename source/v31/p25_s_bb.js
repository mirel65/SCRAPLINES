// ================= Blackwater Bend: the dredge in the river bend =================
// The Blackwater loops round a gravel point heavy with black sand. The Oskai fishing village on the point was kept: its
// huts and stilt houses on the west bank are the labour camp now, wired off, with a tower at its gate. The company
// cut a lagoon into the bar for the dredge barge, pumps the slurry up into settling ponds, and digs the dried sand out
// by hand. The fence runs along the inner bank all the way round (it never stands in the water), with a boom gate where
// the lagoon meets the river, a road gate at the bridge on the east leg, and the old trail gate on the north side.
const BB = { C: { x: 835, y: 840 }, BARGE: { x: 796, y: 1050 }, BARGE2: { x: 985, y: 1222 }, PUMP: { x: 712, y: 1032 }, PEN: { x: 672, y: 680 }, BRIDGE: { x: 1118, y: 1076 },
  PILE: { x: 905, y: 790 }, SHED: { x: 1046, y: 786 }, CAMP: { x: 1012, y: 578 }, TOWER: { x: 818, y: 742 }, LONG: { x: 668, y: 640 } };
const BB_RIVER = [[-40, 470], [190, 510], [380, 620], [470, 800], [520, 990], [600, 1150], [750, 1240], [930, 1236], [1075, 1150], [1150, 990], [1195, 800], [1280, 640], [1450, 560], [1680, 540]];
const BB_LAGOON = [[760, 1048], [926, 1054]], BB_MOUTH = [[848, 1060], [852, 1150], [856, 1196]];
const BB_ROAD = [[1300, 1880], [1290, 1580], [1250, 1340], [1176, 1166], [1112, 1068], [1048, 990], [1010, 930]];
const bbWet = (x, y) => polyDist(x, y, BB_RIVER) < 97;
const BB_FENCE = { cx: BB.C.x, cy: BB.C.y, Rf: landFence(BB.C.x, BB.C.y, a => { const s = Math.sin(a); return s < 0 ? Math.min(420, 345 / Math.max(0.2, -s)) : 420; }, bbWet, { back: 6 }), gates: [Math.PI / 2 + 0.03, 0.64, -Math.PI / 2] };
const BB_HUTS = [[618, 590, 17], [700, 568, 16], [760, 610, 16], [598, 668, 15], [742, 690, 17], [640, 740, 16], [714, 770, 15]];
const BB_STILTS = [[620, 786, 16], [630, 842, 15]];   // V26: in off the wire
const BB_PEN = [[548, 548], [796, 532], [828, 724], [742, 812], [652, 880], [586, 878], [566, 760]];
const BB_FIRES = [[680, 712], [612, 622], [770, 660]];
const BB_PONDS = [[706, 936, 1], [822, 930, 1], [938, 936, 1], [1000, 652, 2]];
const BB_TRUCK = [[1312, 1900], [1300, 1600], [1262, 1350], [1180, 1170], [1118, 1076], [1046, 990], [1026, 930], [960, 878], [870, 872], [830, 800], [862, 726], [950, 722], [1002, 770], [1012, 850], [1034, 932], [1056, 998], [1124, 1084], [1176, 1190], [1240, 1360], [1282, 1600], [1290, 1900]];
const BB_SKIFF = [[852, 1076], [856, 1150], [880, 1236], [1000, 1214], [1090, 1140], [1150, 1000], [1180, 860], [1150, 990], [1060, 1170], [930, 1250], [860, 1230], [850, 1140]];
// V25 polish: a stockpile seen from above, lit from the top left: a rounded mound with a soft terminator through the
// crest, a lumpy outline, slump lines, grain (sand) or stones (ore, waste rock), a spilled toe and a cast shadow.
// o.drop puts the conveyor head over the crest; o.tarp throws a weighted tarp over one side; o.lump overrides how
// lumpy it is (0 smooth .. 1 rubble). Used by bb, sm and q3.
const BBL_SAND = ['#77737f', '#4a4752', '#1d1c22', '#3a3841'], BBL_ORE = ['#9a91b2', '#6a6380', '#322d42', '#57516a'], BBL_SPOIL = ['#7c7262', '#57503f', '#27221b', '#4a4235'];
// pal: [lit face, mid tone, shadow face, spill]
function bbMix(a, b, k) { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), A = p(a), B = p(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * k)).join(',')})`; }
function bbConeHeap(g, x, y, r, pal, seed, o) {
  o = o || {};
  const rnd = mulberry32(seed || 13), lump = o.lump ?? (pal === BBL_SPOIL ? 1 : pal === BBL_ORE ? 0.7 : 0.35), ry = r * 0.88, N = 60;
  const p1 = rnd() * TAU, p2 = rnd() * TAU, p3 = rnd() * TAU, rad = [];
  for (let i = 0; i < N; i++) { const a = i / N * TAU; rad.push(1 + lump * (0.08 * Math.sin(2 * a + p1) + 0.06 * Math.sin(3 * a + p2) + 0.04 * Math.sin(5 * a + p3)) + (rnd() - 0.5) * 0.035 * lump); }
  const edge = (i, k) => { const a = i / N * TAU, q = rad[((i % N) + N) % N] * (k || 1); return [x + Math.cos(a) * r * q, y + Math.sin(a) * ry * q]; };
  const outline = k => { g.beginPath(); for (let i = 0; i <= N; i++) { const [px, py] = edge(i, k); i ? g.lineTo(px, py) : g.moveTo(px, py); } g.closePath(); };
  // the shadow the heap throws (down and right) and the spilled apron round its foot
  g.fillStyle = 'rgba(0,0,0,.32)'; g.beginPath(); g.ellipse(x + r * 0.4, y + r * 0.42, r * 1.02, ry * 0.96, 0.35, 0, TAU); g.fill();
  g.globalAlpha = 0.5; g.fillStyle = pal[3]; outline(1.15); g.fill(); g.globalAlpha = 1;
  g.fillStyle = 'rgba(0,0,0,.12)'; for (let i = 0; i < r * 1.6; i++) { const a = rnd() * TAU, d = 1.0 + rnd() * 0.16; g.fillRect(x + Math.cos(a) * r * d, y + Math.sin(a) * ry * d, 1.3, 1.3); }
  // the mound: mid tone, lit on the top-left flank and in shadow on the bottom-right, with a soft terminator through the
  // crest (no facets: from above a loose pile reads as a rounded mound, not a cone)
  const ax = x - r * 0.08 + Math.sin(seed) * r * 0.08, ay = y - r * 0.1;
  g.save(); outline(1); g.clip();
  g.fillStyle = pal[1]; g.fillRect(x - r * 1.3, y - r * 1.3, r * 2.6, r * 2.6);
  let gr = g.createLinearGradient(ax - r * 0.8, ay - r * 0.8, ax + r * 0.8, ay + r * 0.8);
  gr.addColorStop(0, pal[0]); gr.addColorStop(0.36, bbMix(pal[0], pal[1], 0.55)); gr.addColorStop(0.5, pal[1]); gr.addColorStop(0.66, bbMix(pal[1], pal[2], 0.6)); gr.addColorStop(1, pal[2]);
  g.globalAlpha = 0.85; g.fillStyle = gr; g.fillRect(x - r * 1.3, y - r * 1.3, r * 2.6, r * 2.6); g.globalAlpha = 1;
  // the toe flattens out: darken toward the rim all round
  gr = g.createRadialGradient(ax, ay, r * 0.25, x, y, r * 1.05); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(0.75, 'rgba(0,0,0,.06)'); gr.addColorStop(1, 'rgba(0,0,0,.28)');
  g.fillStyle = gr; g.fillRect(x - r * 1.3, y - r * 1.3, r * 2.6, r * 2.6);
  // slump lines down the flanks, then the material itself: grain for sand, stones for ore and waste rock
  for (let i = 0; i < 14; i++) { const a = rnd() * TAU, f = (Math.cos(a + 2.36) + 1) / 2, d0 = 0.25 + rnd() * 0.2; g.strokeStyle = f > 0.55 ? `rgba(255,255,255,${0.04 + f * 0.05})` : `rgba(0,0,0,${0.08 + (1 - f) * 0.1})`; g.lineWidth = 0.8 + rnd() * 0.8; g.beginPath(); g.moveTo(ax + Math.cos(a) * r * d0, ay + Math.sin(a) * ry * d0); g.quadraticCurveTo(x + Math.cos(a + 0.1) * r * 0.6, y + Math.sin(a + 0.1) * ry * 0.6, x + Math.cos(a) * r * (0.8 + rnd() * 0.2), y + Math.sin(a) * ry * (0.8 + rnd() * 0.2)); g.stroke(); }
  for (let i = 0; i < r * r * 0.25; i++) { const a = rnd() * TAU, d = Math.sqrt(rnd()), lit = Math.cos(a + 2.36) > 0; g.fillStyle = lit ? 'rgba(255,255,255,.08)' : 'rgba(0,0,0,.12)'; g.fillRect(x + Math.cos(a) * r * d, y + Math.sin(a) * ry * d, 1.1, 1.1); }
  // black sand glints where the heavy grains catch the light
  if (pal === BBL_SAND) for (let i = 0; i < r * r * 0.05; i++) { const a = rnd() * TAU, d = Math.sqrt(rnd()) * 0.9, lit = Math.cos(a + 2.36) > -0.2; g.fillStyle = lit ? 'rgba(214,214,232,.4)' : 'rgba(170,170,190,.18)'; g.fillRect(x + Math.cos(a) * r * d, y + Math.sin(a) * ry * d, 1, 1); }
  if (lump > 0.5) {
    const n = Math.round(r * r * 0.035 * lump);
    for (let i = 0; i < n; i++) {
      const a = rnd() * TAU, d = Math.sqrt(rnd()) * 0.95, sx = x + Math.cos(a) * r * d, sy = y + Math.sin(a) * ry * d, s = 1.2 + rnd() * (pal === BBL_SPOIL ? 3.2 : 2.2) * (0.6 + d * 0.6);
      g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(sx + s * 0.35, sy + s * 0.35, s, s * 0.8, a, 0, TAU); g.fill();
      g.fillStyle = bbMix(pal[2], pal[0], 0.25 + rnd() * 0.5); g.beginPath(); g.ellipse(sx, sy, s, s * 0.8, a, 0, TAU); g.fill();
      g.fillStyle = 'rgba(255,255,255,.12)'; g.beginPath(); g.ellipse(sx - s * 0.3, sy - s * 0.3, s * 0.45, s * 0.35, a, 0, TAU); g.fill();
    }
  }
  g.restore();
  g.strokeStyle = 'rgba(0,0,0,.22)'; g.lineWidth = 1; outline(1); g.stroke();
  // where the load comes down: the conveyor head over the crest
  if (o.drop) { g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(ax + 3, ay - 2, 12, 9); g.fillStyle = '#3a3b36'; g.fillRect(ax - 1, ay - 6, 12, 9); g.fillStyle = '#1d1e1b'; g.fillRect(ax + 1, ay - 4, 8, 5); hazard(g, ax - 1, ay - 7, 12, 2.5); }
  if (o.tarp) {
    g.save(); g.translate(x + r * 0.3, y + r * 0.12); g.rotate(0.5);
    g.fillStyle = 'rgba(0,0,0,.3)'; rrect(g, -r * 0.5 + 3, -r * 0.55 + 4, r * 1.1, r * 1.0, 5); g.fill();
    g.fillStyle = '#4e5338'; rrect(g, -r * 0.55, -r * 0.6, r * 1.1, r * 1.0, 5); g.fill(); g.fillStyle = 'rgba(255,255,255,.07)'; rrect(g, -r * 0.55, -r * 0.6, r * 1.1, r * 0.35, 5); g.fill();
    g.strokeStyle = 'rgba(30,26,18,.6)'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(-r * 0.55, -r * 0.1); g.lineTo(r * 0.55, -r * 0.2); g.stroke();
    for (const [px, py] of [[-r * 0.55, -r * 0.6], [r * 0.55, -r * 0.6], [-r * 0.55, r * 0.4], [r * 0.55, r * 0.4]]) { g.fillStyle = '#76664a'; rrect(g, px - 4, py - 2.5, 8, 5, 2); g.fill(); }
    g.restore();
  }
}
function paintRiverBody(g, pts, w, seed, o) {
  o = o || {};
  const rnd = mulberry32(seed || 3);
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
  pathSmooth(g, pts); g.strokeStyle = 'rgba(40,36,27,.95)'; g.lineWidth = w + 30; g.stroke();
  g.strokeStyle = 'rgba(58,52,38,.85)'; g.lineWidth = w + 14; g.stroke();
  g.strokeStyle = '#1a2322'; g.lineWidth = w; g.stroke();
  g.strokeStyle = '#1e2928'; g.lineWidth = w * 0.62; g.stroke();
  g.strokeStyle = '#223030'; g.lineWidth = w * 0.26; g.stroke();
  if (!o.still) {
    g.strokeStyle = 'rgba(150,170,160,.08)'; g.lineWidth = 1;
    for (let i = 0; i < pts.length * 30; i++) { const k = 1 + (rnd() * (pts.length - 1) | 0), t = rnd(), a = pts[k - 1], b = pts[k], ang = Math.atan2(b[1] - a[1], b[0] - a[0]), off = (rnd() - 0.5) * w * 0.7, x = a[0] + (b[0] - a[0]) * t - Math.sin(ang) * off, y = a[1] + (b[1] - a[1]) * t + Math.cos(ang) * off; g.beginPath(); g.moveTo(x - Math.cos(ang) * 7, y - Math.sin(ang) * 7); g.lineTo(x + Math.cos(ang) * 7, y + Math.sin(ang) * 7); g.stroke(); }
  }
  g.restore();
}
defSite('bb', {
  w: 1680, h: 1880, treeN: 220, brushN: 50,
  B: BB.C, fence: BB_FENCE,
  struct: { x: BB.BARGE.x, y: BB.BARGE.y, r: 36, hp: 1900 },
  drawStruct(e) { const t = G ? G.t : 0; drawDredge(e.x, e.y, 0.03, t, e.dead); if (e.lv >= 3) drawDredge(BB.BARGE2.x, BB.BARGE2.y, -0.42, t + 1.3, e.dead); },
  turrets: [[772, 572], [1046, 866], [968, 1068]],
  covers: [{ x: 772, y: 548, a: -Math.PI / 2 - 0.2 }, { x: 905, y: 548, a: -Math.PI / 2 + 0.2 }, { x: 1004, y: 914, a: 0.5 }, { x: 1110, y: 650, a: -0.4 }, { x: 628, y: 918, a: Math.PI - 0.4 }],
  floods: [[730, 990], [940, 990], [1010, 700], [838, 1110], [944, 604]],
  dirs: ['N', 'W', 'E', 'S'],
  edges: { N: [[600, -24, 140], [835, -24, 160], [1080, -24, 140]], W: [[-24, 760, 120], [-24, 1060, 140]], E: [[1704, 800, 120], [1704, 1060, 140]], S: [[700, 1904, 140], [1000, 1904, 140]] },
  mech: [940, 700, -Math.PI / 2], hold: [860, 600], healR: 230,
  retake: { dz: { x: 1280, y: 1580 }, lander: { x: 1376, y: 1640 }, mech: [1280, 1505], squad: [1280, 1560], road: { x: 1196, y: 1210 }, wall: { x: 1120, y: 1080 }, R: 360,
    ambush: [[['spear', 1130, 1380], ['spear', 1150, 1400], ['spear', 1120, 1410], ['archer', 1158, 1366]], [['spear', 1400, 1360], ['archer', 1420, 1380], ['archer', 1392, 1392]]],
    occ: [[760, 980], [880, 980], [960, 880], [880, 760], [760, 760], [1000, 700], [700, 880], [950, 1000], [820, 860]], occA: [[835, 560], [620, 980], [1040, 920], [700, 620], [980, 600]] },
  tour: { mech: [880, 700, Math.PI / 2], squad: [800, 880], pts: [[880, 860], [700, 880], [820, 1000], [1000, 820], [1000, 620], [835, 560], [760, 720], [1040, 960], [640, 990]] },
  view: { x: 845, y: 838, w: 940 },
  noTree: noTreeFence(BB_FENCE, 50),
  base(spec, mode, st) {
    spec.noTree = this.noTree;
    spec.streams.push({ pts: BB_RIVER, w: 150, fords: [], bridges: [[BB.BRIDGE.x, BB.BRIDGE.y]] }, { pts: BB_LAGOON, w: 84, fords: [] }, { pts: BB_MOUTH, w: 40, fords: [] });
    spec.roads.push({ pts: BB_ROAD, w: 38 });
    spec.trails.push([[835, 480], [800, 300], [850, -20]], [[480, 520], [300, 300], [120, -20]]);
    spec.brushF.push([380, 1000, 48], [300, 760, 44], [1300, 900, 46], [1360, 1120, 44], [560, 1380, 50], [1000, 1420, 46], [760, 1500, 44], [1500, 1300, 40]);
        for (const [x, y, r] of [...BB_HUTS, ...BB_STILTS]) { spec.obst.push([x, y, r + 2]); spec.block.push([x, y, r]); }
    spec.obst.push([BB.LONG.x, BB.LONG.y, 30], [BB.PUMP.x, BB.PUMP.y, 20], [BB.SHED.x, BB.SHED.y, 24], [BB.CAMP.x + 22, BB.CAMP.y, 20], [BB.CAMP.x - 22, BB.CAMP.y, 20], [BB.TOWER.x, BB.TOWER.y, 14], [BB.PILE.x, BB.PILE.y, 28], [900, 600, 18]);
  },
  paint(g, st, ruins) {
    const lv = st.drill || 1, rnd = mulberry32(4411);
    paintClearing(g, BB_FENCE, { seed: 44, out: 70, stumps: 22, skip: bbWet });
    // the point bar: black sand and gravel the river dropped on the inside of the bend
    g.save(); polyPath(g, fenceOutline(BB_FENCE, -6, 0, 1)); g.clip();
    { const gr = g.createRadialGradient(850, 1100, 20, 850, 1100, 230); gr.addColorStop(0, 'rgba(34,32,36,.95)'); gr.addColorStop(0.6, 'rgba(44,41,42,.7)'); gr.addColorStop(1, 'rgba(50,46,40,0)'); g.fillStyle = gr; g.beginPath(); g.ellipse(850, 1090, 300, 150, 0, 0, TAU); g.fill(); }
    for (let i = 0; i < 900; i++) { const a = rnd() * TAU, d = Math.sqrt(rnd()), x = 850 + Math.cos(a) * d * 280, y = 1090 + Math.sin(a) * d * 130; g.fillStyle = rnd() < 0.5 ? 'rgba(20,20,24,.5)' : 'rgba(110,104,96,.3)'; g.fillRect(x, y, 1.6, 1.6); }
    g.restore();
    // the river itself, its banks and reeds, then the lagoon and its mouth
    paintRiverBody(g, BB_RIVER, 150, 5);
    paintBanks(g, { pts: BB_RIVER, w: 150 }, 45, (x, y) => polyDist(x, y, BB_ROAD) < 30);
    paintRiverBody(g, BB_LAGOON, 84, 6, { still: true }); paintRiverBody(g, BB_MOUTH, 40, 7);
    // the old village: huts and longhouse kept, stilt houses on the west bank, the pen wire round it all
    const hr = mulberry32(41);
    paintGravel(g, BB_PEN, { col: 'rgba(52,44,32,.8)', seed: 46 });
    // paths worn between the huts, out of the pen gate to the ponds, and down to the canoes
    for (const P of [[[668, 640], [618, 590]], [[668, 640], [700, 568]], [[668, 640], [760, 610]], [[668, 640], [598, 668]], [[668, 640], [742, 690], [800, 720]], [[668, 640], [640, 740], [600, 790]], [[640, 740], [714, 770]], [[600, 790], [600, 846], [586, 900]]]) paintFootpath(g, P, 9);
    paintFootpath(g, [[812, 724], [826, 800], [800, 860], [760, 896]], 11); paintFootpath(g, [[836, 870], [880, 832]], 9); paintFootpath(g, [[586, 880], [560, 900]], 8);
    if (!ruins) { paintGarden(g, 734, 652, 34, 26, 0.2, 31); paintGarden(g, 594, 618, 30, 22, -0.3, 32); paintGarden(g, 772, 572, 26, 20, 0.1, 33); }

    for (const [x, y, r] of BB_STILTS) { drawStilts(g, x, y, r, { x: 668, y: 720 }); if (ruins) paintBurntHut(g, x, y, r); else drawHut(g, x, y, r, hr); }
    for (const [x, y, r] of BB_HUTS) { if (ruins) paintBurntHut(g, x, y, r); else drawHut(g, x, y, r, hr); }
    if (ruins) paintBurntHut(g, BB.LONG.x, BB.LONG.y, 40); else drawLonghouse(g, BB.LONG.x, BB.LONG.y, 50, 26);
    for (const [x, y] of BB_FIRES) drawFirePit(g, x, y, 7);
    if (!ruins) { paintPots(g, 640, 600, 4, 1); paintPots(g, 770, 700, 3, 2); paintPots(g, 590, 690, 3, 3); paintFishMat(g, 700, 610, 0.3, 4); paintFishMat(g, 620, 770, -0.4, 5); paintFishMat(g, 740, 740, 1.2, 6); paintCarvedPost(g, 608, 640); paintCarvedPost(g, 728, 640); }
    if (!ruins) { for (const [x, y, a] of [[720, 540 + 6, 0.1], [580, 720, 1.4], [648, 812, 0.3]]) paintRack(g, x, y, a, (x + y) | 0); for (const [x, y, a] of [[548, 880, 1.2], [560, 930, 1.0], [534, 820, 1.5]]) drawCanoe(g, x, y, a); }
    paintWirePen(g, BB_PEN, 2);
    paintWatchtower(g, BB.TOWER.x, BB.TOWER.y, 1, ruins);
    paintSign(g, 826, 778, 'LABOUR CAMP · NO ENTRY', 0.1);
    // the works: lagoon jetty, pump house, settling ponds, the slurry pipe, black-sand piles, the bagging shed
    paintJetty(g, 902, 1000, 1.62, 34, 14);
    for (const [px, py] of [[690, 1046], [736, 1046], [690, 1020], [736, 1020]]) { g.fillStyle = '#2e2416'; g.beginPath(); g.arc(px, py, 3, 0, TAU); g.fill(); }
    paintHut(g, BB.PUMP.x, BB.PUMP.y, 50, 34, 0.04, { col: '#55574d', label: 'PUMP', ruins, rust: true });
    for (const [x, y, l] of BB_PONDS) if (l <= lv || ruins) paintPond(g, x, y, 108, 66, { water: l <= lv && !ruins ? '#2a2a2c' : '#262219', berm: '#4c4436', ruins: ruins || l > lv, sheen: 'rgba(150,150,170,.14)' });
    if (!ruins) {
      paintFloatLine(g, [[BB.BARGE.x - 38, BB.BARGE.y + 4], [752, 1066], [738, 1040]]);
      paintPipe(g, [[BB.PUMP.x, BB.PUMP.y - 18], [712, 980], [822, 976], [938, 980]], 5);
      if (lv >= 2) paintPipe(g, [[938, 980], [1060, 980], [1070, 700], [1040, 668]], 4, { step: 40 });
      if (lv >= 3) paintFloatLine(g, [[BB.BARGE2.x - 40, BB.BARGE2.y - 20], [900, 1196], [858, 1120], [830, 1084], [770, 1076], [740, 1050]]);
    }
    // V25 polish: the black sand stands in separate conical stockpiles (it used to be one dark blob)
    bbConeHeap(g, BB.PILE.x - 4, BB.PILE.y - 6, 26, BBL_SAND, 3);
    bbConeHeap(g, BB.PILE.x - 34, BB.PILE.y + 30, 17, BBL_SAND, 4);
    bbConeHeap(g, BB.PILE.x + 26, BB.PILE.y - 30, 13, BBL_SAND, 6, { tarp: !ruins });
    if (lv >= 2) bbConeHeap(g, BB.PILE.x + 34, BB.PILE.y + 26, 18, BBL_SAND, 5);
    // the feed hopper at the foot of the pile, where the conveyor to the bagging shed starts
    { const hx = BB.PILE.x + 30, hy = BB.PILE.y - 4; g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(hx - 6, hy - 5, 18, 16); g.fillStyle = '#4a4c45'; g.fillRect(hx - 9, hy - 9, 18, 16); g.fillStyle = '#1d1e1b'; g.fillRect(hx - 5, hy - 5, 10, 8); hazard(g, hx - 9, hy - 9, 18, 3); }
    paintHut(g, BB.SHED.x, BB.SHED.y, 64, 44, 0.05, { col: '#5a5c50', label: 'BAGGING', ruins });
    if (!ruins) { for (let i = 0; i < 10; i++) { const x = BB.SHED.x - 26 + (i % 5) * 11, y = BB.SHED.y + 34 + Math.floor(i / 5) * 8; g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(x - 3, y - 2, 11, 8); g.fillStyle = '#7d6f52'; rrect(g, x - 5, y - 4, 11, 7, 3); g.fill(); } }
    conveyor(g, BB.PILE.x + 30, BB.PILE.y - 6, BB.SHED.x - 30, BB.SHED.y - 2);
    // the company camp in the north-east: bunkhouse, mess, generator, radio, fuel
    paintGravel(g, [[946, 548], [1090, 552], [1110, 650], [1040, 700], [940, 640]], { col: 'rgba(76,70,56,.85)', seed: 47 });
    paintHut(g, BB.CAMP.x, BB.CAMP.y, 84, 38, 0, { col: '#5f6152', label: 'BUNKS', ruins, rust: true });
    if (!ruins) paintWashLine(g, 958, 626, 1010, 640, 48);
    paintFootpath(g, [[1000, 620], [960, 700], [930, 760]], 9); paintFootpath(g, [[860, 600], [860, 700], [848, 740]], 8);
    paintTent(g, 900, 600, 50, 34, 0.05, '#5a5a44', ruins);
    paintGen(g, 1086, 610, Math.PI / 2, ruins); paintDrums(g, 1090, 690, 6, 21, '#5a5c46');
    paintMast(g, 950, 540, 30);
    if (!ruins) withCtx(g, () => drawJeep(1100, 760, -1.5));
    paintCrates(g, 852, 650, 5, 22); paintCrates(g, 1076, 836, 3, 23);
    // the bridge on the east leg, and the road from it to the gate
    paintBridge(g, BB.BRIDGE.x, BB.BRIDGE.y, Math.atan2(990 - 1166, 1048 - 1176), 184, 38);
    paintRuts(g, [[1044, 990], [1010, 930], [990, 880], [960, 870]], 24, 0.4);
    paintSign(g, 1050, 1030, 'BLACKWATER · SCRAPLINE MINING', -0.9);
    paintStencil(g, 'BLACKWATER', 835, 1110, 13, 0, 'rgba(220,178,78,.32)');
  },
  live(t, st) {
    for (let i = 0; i < BB_FIRES.length; i++) drawSmokeWisp(BB_FIRES[i][0], BB_FIRES[i][1], t, i * 0.3);
    drawPennant(1052, 556, t);
    // the dredge cutter stirs the lagoon: slick rings drift off it
    for (let k = 0; k < 3; k++) { const r = 10 + ((t * 9 + k * 12) % 36); ctx.strokeStyle = `rgba(140,150,150,${0.18 * (1 - r / 46)})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(BB.BARGE.x + 82, BB.BARGE.y + 4, r * 1.3, r * 0.6, 0, 0, TAU); ctx.stroke(); }
  },
  life: {
    threatR: 470, pen: [BB.PEN.x, BB.PEN.y + 20, 70], shelters: [[BB.CAMP.x, BB.CAMP.y + 24], [BB.PUMP.x, BB.PUMP.y - 20]],
    actors: [
      // diggers in the drained pond and the gang carrying black sand to the pile
      { k: 'oskai', at: [690, 930, 0.2], act: 'shovel' }, { k: 'oskai', at: [720, 944, Math.PI + 0.3], act: 'shovel' },
      { k: 'oskai', at: [812, 926, -0.4], act: 'shovel' },
      { k: 'oskai', path: [[730, 900], [760, 884], [836, 870], [880, 832]], v: 15, carry: 'sand', load: 'out', stops: { 0: [3, 'idle'], 3: [3, 'idle', -1] } },
      { k: 'oskai', path: [[730, 900], [760, 884], [836, 870], [880, 832]], v: 15, carry: 'sand', load: 'out', stops: { 0: [3, 'idle'], 3: [3, 'idle', -1] }, ph: 0.33 },
      { k: 'oskai', path: [[730, 900], [760, 884], [836, 870], [880, 832]], v: 15, carry: 'sand', load: 'out', stops: { 0: [3, 'idle'], 3: [3, 'idle', -1] }, ph: 0.66 },
      { k: 'oskai', path: [[840, 900], [870, 880], [890, 838]], v: 15, carry: 'sand', load: 'out', stops: { 0: [3, 'shovel'], 2: [3, 'idle', -1.2] }, ph: 0.2, lv: 2 },
      // filling sacks at the bagging shed
      { k: 'oskai', at: [946, 770, 0], act: 'shovel' }, { k: 'oskai', path: [[1020, 812], [1026, 832], [1060, 838]], v: 12, carry: 'sack', load: 'out', stops: { 0: [5, 'idle'], 2: [3, 'idle'] } },
      // in the village: mending nets, the fire, fish carried up from the canoes
      { k: 'oskai', at: [628, 704, 0.4], act: 'net' }, { k: 'oskai', at: [646, 720, -2.4], act: 'net' },
      { k: 'oskai', at: [694, 712, Math.PI], act: 'cook' },
      { k: 'oskai', path: [[592, 884], [604, 850], [640, 760], [690, 700]], v: 14, carry: 'fish', load: 'out', stops: { 0: [6, 'idle'], 3: [5, 'idle'] } },
      // the company: dredge operator on the barge, the pump mechanic, the foreman with his tally board
      { k: 'crew', at: [BB.BARGE.x - 14, BB.BARGE.y + 2, 0], act: 'wrench', col: '#a0602c' },
      { k: 'crew', at: [BB.PUMP.x + 6, BB.PUMP.y - 26, Math.PI / 2], act: 'wrench', col: '#5d6e7a', hat: '#c9c2ad', hideIn: true },
      { k: 'crew', path: [[760, 890], [960, 890], [960, 1000], [760, 1000]], loop: true, v: 13, stops: { 0: [6, 'tally', 1.2], 2: [6, 'tally', -1.8] }, col: '#8a5a2c' },
      { k: 'crew', at: [1000, 606, Math.PI / 2], act: 'sit', col: '#7d6a4e', hat: '#6a6c63', hideIn: true },
      // guards: the pen tower, the pen gate, the sand gang, the bridge gate, and one walking the north wire
      { k: 'guard', at: [BB.TOWER.x, BB.TOWER.y, Math.PI + 0.6], act: 'watch' },
      { k: 'guard', at: [840, 760, Math.PI * 0.9], act: 'watch' },
      { k: 'guard', at: [800, 846, -0.6], act: 'watch' },
      { k: 'guard', at: [1030, 975, 0.6], act: 'watch' },
      { k: 'guard', path: [[600, 560], [835, 540], [1100, 580], [1120, 700]], v: 14, stops: { 1: [6, 'watch', -Math.PI / 2], 3: [5, 'watch', 0] } },
    ],
    vehicles: [
      { k: 'truck', tk: 'flat', path: BB_TRUCK, loop: true, v: 40, stops: { 12: [14] }, ph: 0.4 },
      { k: 'skiff', path: BB_SKIFF, loop: true, v: 30, stops: { 0: [10], 6: [8] }, smooth: 1 },
    ],
  },
});
