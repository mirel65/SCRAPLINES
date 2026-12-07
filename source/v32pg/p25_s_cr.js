// ================= Cinder Ridge: the old Kestrel cut, burnt country =================
// Kestrel cut kythite out of this ridge until the fire went through, then pulled out; a Jackal crew moved into the cut
// and was pushed off it. The forest round it is dead and grey, ash over everything. The fence runs round the rim of the
// cut, bulging south-east to take in the crusher and the ore pile; the haul road switchbacks up from the south gate,
// the old north track leaves by the north gate past the Jackals' burnt gun truck. Kestrel's crusher runs again with its
// old sign left up, and the Jackal tags on everything have been painted out under our stencil; their sandbag lines are
// still on the benches. No village was ever here: company crews work it, and our own people stand guard.
// (sitesA) close the pockets between the solid things inside a fence: two obstacles closer than a walker is wide
// (40 px) but not touching make a slot it wedges into; a plug circle in the gap makes them one block it slides round.
// (sitesA) a turret slot pushed out against the fence (so no slot is left between it and the wire), and a point d
// px further in from p towards the fence centre (a floodlight pole standing against its turret)
const saHug = (F, p, inset) => { const a = Math.atan2(p[1] - F.cy, p[0] - F.cx), r = fenceAt(F, a) - inset; return [F.cx + Math.cos(a) * r, F.cy + Math.sin(a) * r]; };
const saIn = (F, p, d) => { const a = Math.atan2(p[1] - F.cy, p[0] - F.cx), r = Math.hypot(p[0] - F.cx, p[1] - F.cy) - d; return [F.cx + Math.cos(a) * r, F.cy + Math.sin(a) * r]; };
const CRL = { C: { x: 840, y: 770 }, PIT: { x: 800, y: 680 }, CRUSH: { x: 870, y: 962 }, HEAP: { x: 1050, y: 1058 }, BUNKS: { x: 1150, y: 700 }, MESS: { x: 1186, y: 790 },
  SHOP: { x: 1180, y: 616 }, GEN: { x: 1086, y: 914 }, WRECK: { x: 610, y: 330 }, NGATE: { x: 720, y: 442 } };
const CRL_F = { cx: CRL.C.x, cy: CRL.C.y, Rf: ovalFence(432, 372, [[1, 0.06, -0.8], [3, 0.022, 1.1], [5, 0.014, 0.4]]), gates: [Math.PI / 2, -Math.PI / 2 - 0.35] };
// the old benches of the cut (Kestrel's), and our fresh cuts below them by level
const CRL_BENCH = [[282, 202], [232, 166], [182, 128], [132, 92]], CRL_NEW = [[90, 62], [56, 38]];
const CRL_ROAD = [[870, 1824], [826, 1640], [920, 1500], [820, 1380], [890, 1260], [846, 1170], [850, 1080]];
const CRL_NROAD = [[CRL.NGATE.x, CRL.NGATE.y], [640, 300], [580, 160], [600, -40]];
const CRL_RAMP = [[1072, 872], [1010, 820], [980, 760], [930, 700], [870, 672]];
const CRL_HAUL = [[870, 672], [930, 700], [984, 762], [1012, 822], [1068, 872], [1030, 912], [960, 908], [985, 945], [1050, 940], [1076, 884], [1018, 826], [990, 766], [936, 708], [876, 690], [846, 716], [820, 690]];
const CRL_TRUCK = [[884, 1830], [840, 1640], [930, 1500], [830, 1380], [900, 1260], [858, 1170], [900, 1110], [990, 1100], [1030, 1112], [990, 1130], [900, 1130], [850, 1170], [884, 1260], [812, 1380], [912, 1500], [816, 1640], [858, 1830]];
const CRL_JUNK = [[620, 560, 1], [980, 560, 1], [560, 720, 1], [1040, 690, 0], [700, 840, 0], [910, 860, 0]];
defSite('cr', {
  w: 1700, h: 1800, treeN: 190, brushN: 14,
  B: CRL.C, fence: CRL_F,
  struct: { x: 790, y: 690, r: 34, hp: 2000 },
  drawStruct(e) {
    const t = G ? G.t : 0;
    drawExcavator(e.x, e.y, e.dead ? 0.6 : Math.sin(t * 0.45) * 0.9 - 0.3, e.dead);
    if (e.lv >= 3) drawExcavator(668, 640, e.dead ? -2 : Math.sin(t * 0.37 + 2) * 0.8 + 2.6, e.dead);
  },
  turrets: [saHug(CRL_F, [860, 458], 26), [462, 660], saHug(CRL_F, [1230, 880], 26)],
  covers: [{ x: 776, y: 1126, a: Math.PI / 2 + 0.25 }, { x: 912, y: 1126, a: Math.PI / 2 - 0.25 }, { x: 640, y: 470, a: -Math.PI / 2 - 0.5 }, { x: 810, y: 446, a: -Math.PI / 2 }, { x: 1250, y: 760, a: 0.05 }, { x: 448, y: 800, a: Math.PI }],
  floods: [saIn(CRL_F, saHug(CRL_F, [860, 458], 26), 18), saIn(CRL_F, [462, 660], 18), saIn(CRL_F, saHug(CRL_F, [1230, 880], 26), 18), [870, 915]],   // (poles against the turrets and the crusher: none in the gateways or lanes)
  dirs: ['N', 'W', 'E', 'S'],
  edges: { N: [[560, -24, 130], [1080, -24, 130]], W: [[-24, 700, 130], [-24, 1080, 120]], E: [[1724, 700, 130], [1724, 1080, 120]], S: [[600, 1824, 120], [1120, 1824, 120]] },
  mech: [860, 1080, -Math.PI / 2], hold: [780, 470], healR: 240, exploreR: 520,
  retake: { dz: { x: 836, y: 1600 }, lander: { x: 936, y: 1652 }, mech: [836, 1530], squad: [836, 1580], road: { x: 860, y: 1290 }, wall: { x: 846, y: 1170 }, R: 440,
    ambush: [[['spear', 700, 1340], ['spear', 722, 1362], ['spear', 694, 1370], ['archer', 728, 1328]], [['spear', 1000, 1360], ['archer', 1022, 1376], ['archer', 994, 1388]]],
    occ: [[790, 640], [720, 700], [880, 720], [760, 800], [900, 620], [640, 600], [1000, 640], [960, 900], [1140, 760]], occA: [[860, 470], [560, 700], [1230, 690], [640, 860], [1050, 980]], beast: [800, 720] },
  tour: { mech: [880, 1080, -Math.PI / 2], squad: [810, 1090], pts: [[860, 1040], [760, 780], [1000, 840], [1160, 760], [1100, 620], [560, 720], [640, 520], [880, 500], [1000, 1060]] },
  view: { x: 846, y: 770, w: 1080 },
  noTree: noTreeFence(CRL_F, 56, (x, y, r) => hyp(x - CRL.WRECK.x, y - CRL.WRECK.y) < 56 + r || hyp(x - 666, y - 384) < 30 + r),
  base(spec, mode, st) {
    spec.noTree = this.noTree; spec.burnt = true;
    spec.roads.push({ pts: CRL_ROAD, w: 40 }, { pts: CRL_NROAD, w: 30 });
    spec.trails.push([[430, 800], [240, 760], [-20, 800]], [[1260, 820], [1450, 860], [1720, 830]]);
    spec.brushF.push([380, 1260, 38], [1300, 1300, 38], [300, 520, 34], [1360, 460, 34]);
    const o0 = spec.obst.length;
    spec.obst.push([CRL.CRUSH.x, CRL.CRUSH.y, 42], [CRL.HEAP.x, CRL.HEAP.y, 28], [CRL.BUNKS.x - 22, CRL.BUNKS.y, 20], [CRL.BUNKS.x, CRL.BUNKS.y, 20], [CRL.BUNKS.x + 22, CRL.BUNKS.y, 20], [CRL.MESS.x, CRL.MESS.y, 22], [CRL.SHOP.x, CRL.SHOP.y, 26], [CRL.GEN.x, CRL.GEN.y, 15], [CRL.WRECK.x, CRL.WRECK.y, 26]);
    spec.block.push([CRL.CRUSH.x, CRL.CRUSH.y, 38], [CRL.WRECK.x, CRL.WRECK.y, 22]);
    // the dead trunks the fire dropped across the slopes
    for (const [x, y, r] of [[420, 420, 26], [1280, 420, 26], [360, 1080, 24], [1320, 1100, 24], [1100, 300, 22]]) { spec.obst.push([x, y, r]); spec.block.push([x, y, r - 4]); }
    saPlug(spec, CRL_F, o0);
  },
  paint(g, st, ruins) {
    const lv = st.drill || 1, rnd = mulberry32(8803), W = 1700, H = 1800;
    // ash over everything, darker where the fire was hottest; charred logs and a few embers still in the litter
    g.fillStyle = 'rgba(62,59,52,.55)'; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 760; i++) { const x = rnd() * W, y = rnd() * H, r = 14 + rnd() * 50; g.fillStyle = rnd() < 0.6 ? 'rgba(84,80,72,.1)' : 'rgba(12,11,10,.13)'; g.beginPath(); g.ellipse(x, y, r, r * (0.5 + rnd() * 0.4), rnd() * 3, 0, TAU); g.fill(); }
    g.lineCap = 'round'; for (let i = 0; i < 90; i++) { const x = rnd() * W, y = rnd() * H, a = rnd() * TAU, L = 18 + rnd() * 30; if (insideFence(CRL_F, x, y, -40)) continue; g.strokeStyle = '#1f1d19'; g.lineWidth = 5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L); g.stroke(); g.strokeStyle = 'rgba(160,150,130,.15)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L); g.stroke(); }
    for (const [x, y, r] of [[420, 420, 26], [1280, 420, 26], [360, 1080, 24], [1320, 1100, 24], [1100, 300, 22]]) { g.strokeStyle = '#191714'; g.lineWidth = 9; const a = (x + y) * 0.01; g.beginPath(); g.moveTo(x - Math.cos(a) * r * 1.6, y - Math.sin(a) * r * 1.6); g.lineTo(x + Math.cos(a) * r * 1.6, y + Math.sin(a) * r * 1.6); g.stroke(); g.strokeStyle = 'rgba(150,140,120,.18)'; g.lineWidth = 2; g.stroke(); }
    g.lineCap = 'butt';
    // the haul road and the north track, re-laid over the ash
    for (const [pts, w] of [[CRL_ROAD, 40], [CRL_NROAD, 30]]) { pathSmooth(g, pts); g.strokeStyle = 'rgba(60,52,38,.45)'; g.lineWidth = w + 16; g.stroke(); g.strokeStyle = 'rgba(78,70,54,.95)'; g.lineWidth = w; g.stroke(); g.strokeStyle = 'rgba(40,34,26,.5)'; g.lineWidth = Math.max(3, w * 0.12); for (const off of [-0.28, 0.28]) { g.save(); g.translate(off * w * 0.7, 0); pathSmooth(g, pts); g.stroke(); g.restore(); } }
    // the ridge top: the ground falls away all round the rim, steepest on the west and north; the roads cut down through the break
    { const F = CRL_F, ledge = (a, d) => { const r = fenceAt(F, a) + d + Math.sin(a * 7 + 1) * 10 + Math.sin(a * 13) * 5; return [F.cx + Math.cos(a) * r, F.cy + Math.sin(a) * r]; };
      const cut = a => Math.abs(angDiff(a, Math.PI / 2)) < 0.12 || Math.abs(angDiff(a, -Math.PI / 2 - 0.35)) < 0.11;
      for (let i = 0; i < 180; i++) { const a = i / 180 * TAU; if (cut(a)) continue; const [x0, y0] = ledge(a, 110), [x1, y1] = ledge(a, 240), gr = g.createLinearGradient(x0, y0, x1, y1); gr.addColorStop(0, 'rgba(14,13,11,.42)'); gr.addColorStop(1, 'rgba(14,13,11,0)'); g.strokeStyle = gr; g.lineWidth = 14; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); }
      for (const [col, d, w] of [['rgba(12,11,9,.7)', 112, 3], ['rgba(170,160,135,.2)', 106, 2]]) { g.strokeStyle = col; g.lineWidth = w; let on = false; g.beginPath(); for (let i = 0; i <= 240; i++) { const a = i / 240 * TAU; if (cut(a)) { on = false; continue; } const [x, y] = ledge(a, d); on ? g.lineTo(x, y) : g.moveTo(x, y); on = true; } g.stroke(); }
      for (let i = 0; i < 90; i++) { const a = rnd() * TAU; if (cut(a)) continue; const [x, y] = ledge(a, 112), [ox, oy] = [Math.cos(a), Math.sin(a)]; g.fillStyle = 'rgba(12,11,9,.55)'; g.beginPath(); g.moveTo(x - oy * 8, y + ox * 8); g.lineTo(x + oy * 8, y - ox * 8); g.lineTo(x + ox * (12 + rnd() * 20), y + oy * (12 + rnd() * 20)); g.closePath(); g.fill(); } }
    paintClearing(g, CRL_F, { seed: 88, out: 70, stumps: 30, grit: 1800, col: '66,62,54' });
    // ---- the cut: Kestrel's benches stepping down, our fresh cuts below them, the seam on the floor
    const P = CRL.PIT, benchPts = (rx, ry, seed) => { const r2 = mulberry32(seed), out = []; for (let k = 0; k < 90; k++) { const a = k / 90 * TAU, j = 1 + (r2() - 0.5) * 0.025 + Math.sin(a * 3 + seed) * 0.035 + Math.sin(a * 7 + seed * 2) * 0.015; out.push([P.x + Math.cos(a) * rx * j, P.y + Math.sin(a) * ry * j]); } return out; };
    { const gr = g.createRadialGradient(P.x, P.y, 200, P.x, P.y, 330); gr.addColorStop(0, 'rgba(40,38,34,.8)'); gr.addColorStop(1, 'rgba(40,38,34,0)'); g.fillStyle = gr; g.beginPath(); g.ellipse(P.x, P.y, 330, 250, 0, 0, TAU); g.fill(); }
    const benches = [...CRL_BENCH, ...CRL_NEW.slice(0, lv >= 3 ? 2 : lv >= 2 ? 1 : 0)];
    benches.forEach(([rx, ry], i) => {
      const pts = benchPts(rx, ry, 31 + i * 7), fresh = i >= CRL_BENCH.length;
      g.fillStyle = 'rgba(0,0,0,.4)'; polyPath(g, pts.map(([x, y]) => [x + 6, y + 11])); g.fill();
      g.fillStyle = fresh ? ['#3a3a40', '#33333a'][i - CRL_BENCH.length] : ['#3f3c35', '#393630', '#34312b', '#2e2b26'][i]; polyPath(g, pts); g.fill();
      g.strokeStyle = fresh ? 'rgba(190,184,200,.3)' : 'rgba(160,150,128,.18)'; g.lineWidth = 2; polyPath(g, pts.map(([x, y]) => [x, y - 1])); g.stroke();
      const r2 = mulberry32(77 + i); for (let k = 0; k < 90; k++) { const [px, py] = pts[(r2() * pts.length) | 0], a = Math.atan2(py - P.y, px - P.x), d = 2 + r2() * 12; g.fillStyle = r2() < 0.5 ? '#4a463d' : '#2a2823'; g.beginPath(); g.arc(px - Math.cos(a) * d, py - Math.sin(a) * d, 1.2 + r2() * 2.2, 0, TAU); g.fill(); }
    });
    g.strokeStyle = 'rgba(110,98,140,.45)'; g.lineWidth = 2.5; g.lineCap = 'round'; for (const [a0, a1, k] of [[2.4, 3.0, 0.62], [3.6, 4.3, 0.8], [0.3, 0.9, 0.7], [5.0, 5.5, 0.55]]) { g.beginPath(); for (let a = a0; a <= a1; a += 0.05) { const x = P.x + Math.cos(a) * 270 * k, y = P.y + Math.sin(a) * 196 * k; a === a0 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke(); } g.lineCap = 'butt';
    paintSeam(g, P.x - 10, P.y + 4, 1.1); if (lv >= 2) paintSeam(g, P.x + 54, P.y - 28, 0.7);
    // water in the sump at the bottom, the pump and its line up the benches
    g.fillStyle = 'rgba(28,38,38,.85)'; g.beginPath(); g.ellipse(P.x - 70, P.y + 30, 24, 11, 0.2, 0, TAU); g.fill();
    if (!ruins) paintPipe(g, [[P.x - 52, P.y + 30], [P.x - 120, P.y + 120], [P.x - 140, P.y + 210], [P.x - 150, P.y + 280]], 2.5);
    // the ramp: switchbacking down the east wall from the rim to the floor
    g.lineCap = 'round'; g.lineJoin = 'round';
    pathSmooth(g, CRL_RAMP); g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 46; g.stroke(); pathSmooth(g, CRL_RAMP); g.strokeStyle = '#3e382d'; g.lineWidth = 38; g.stroke();
    for (const o of [-9, 9]) { g.save(); g.translate(o * 0.6, -o * 0.6); pathSmooth(g, CRL_RAMP); g.strokeStyle = 'rgba(20,16,12,.45)'; g.lineWidth = 3; g.stroke(); g.restore(); }
    // a safety berm along the ramp's open edge
    g.save(); g.translate(-22, 14); pathSmooth(g, CRL_RAMP.slice(1)); g.strokeStyle = 'rgba(96,88,72,.7)'; g.lineWidth = 6; g.setLineDash([10, 4]); g.stroke(); g.setLineDash([]); g.restore();
    g.lineCap = 'butt'; g.lineJoin = 'miter';
    // the Jackals' sandbag lines along the benches, left where they were (they still make good cover)
    for (const [x, y, k] of CRL_JUNK) { const a = Math.atan2(y - P.y, x - P.x) + Math.PI / 2; if (ruins || k) junkWall(g, x, y, a, 58, (x * 3 + y) | 0); else { junkWall(g, x, y, a, 30, (x * 3 + y) | 0); } }
    // ---- Kestrel's crusher, running again: their sign left up, the Jackal tags painted out under ours
    paintCrusher(g, CRL.CRUSH.x, CRL.CRUSH.y);
    { const x = CRL.CRUSH.x, y = CRL.CRUSH.y; g.strokeStyle = 'rgba(190,60,40,.55)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x - 40, y - 20); g.lineTo(x - 30, y - 30); g.lineTo(x - 22, y - 18); g.lineTo(x - 12, y - 30); g.stroke();
      g.fillStyle = 'rgba(78,80,74,.95)'; g.fillRect(x + 6, y + 18, 34, 13); g.fillStyle = 'rgba(220,178,78,.6)'; g.font = '8px "Saira Stencil One", Impact, sans-serif'; g.textAlign = 'center'; g.fillText('SCRAPLINE', x + 23, y + 27.5); }
    if (lv >= 2) { conveyor(g, CRL.CRUSH.x - 40, CRL.CRUSH.y - 20, P.x - 210, P.y + 150); paintOreHeap(g, P.x - 240, P.y + 182, 26, 12); }
    if (lv >= 3) paintOreHeap(g, CRL.HEAP.x + 30, CRL.HEAP.y + 34, 18, 13);
    // the dump point over the crusher, and the truck stand
    g.fillStyle = 'rgba(30,28,24,.8)'; g.fillRect(CRL.CRUSH.x + 34, CRL.CRUSH.y - 66, 54, 22); hazard(g, CRL.CRUSH.x + 34, CRL.CRUSH.y - 66, 54, 4);
    paintRuts(g, [[1066, 872], [1030, 920], [960, 914]], 22, 0.4);
    paintGravel(g, [[790, 1150], [800, 1080], [920, 1060], [1000, 1080], [1060, 1110], [1020, 1140], [900, 1150]], { col: 'rgba(80,74,60,.8)', seed: 89 });
    paintRuts(g, [[846, 1170], [900, 1112], [990, 1102], [1030, 1112]], 24, 0.35);
    // ---- the camp on the east rim: a bunkhouse, the mess, the shop in a Jackal shack we patched, generator, radio, water
    paintGravel(g, [[1100, 580], [1240, 600], [1260, 760], [1230, 840], [1110, 830], [1090, 700]], { col: 'rgba(78,72,58,.8)', seed: 90 });
    paintHut(g, CRL.BUNKS.x, CRL.BUNKS.y, 86, 36, 0.02, { col: '#5f6152', label: 'BUNKS', ruins, rust: true });
    paintTent(g, CRL.MESS.x, CRL.MESS.y, 58, 38, -0.04, '#5a5a44', ruins);
    shackAt(g, CRL.SHOP.x, CRL.SHOP.y, 64, 40, 0.06, 61);
    if (!ruins) { g.fillStyle = 'rgba(78,80,74,.95)'; g.fillRect(CRL.SHOP.x - 22, CRL.SHOP.y - 8, 44, 13); g.fillStyle = 'rgba(220,178,78,.6)'; g.font = '8px "Saira Stencil One", Impact, sans-serif'; g.textAlign = 'center'; g.fillText('SHOP', CRL.SHOP.x, CRL.SHOP.y + 1.5); }
    shackAt(g, 1108, 900, 46, 30, 0.4, 67); paintBurntHut(g, 1108, 900, 20, 67);
    paintGen(g, CRL.GEN.x, CRL.GEN.y, 0, ruins); paintGen(g, CRL.GEN.x + 4, CRL.GEN.y + 28, 0.04, ruins || lv < 2); paintDrums(g, CRL.GEN.x - 40, CRL.GEN.y - 8, 6, 91, '#5a5c46');
    paintMast(g, 1236, 650, 30);
    if (!ruins) { withCtx(g, () => { waterTower(1240, 840); drawTruck(1196, 540, -0.2, 'box'); }); paintWashLine(g, 1120, 744, 1190, 750, 92); }
    { const x = CRL.GEN.x, y = CRL.GEN.y; g.strokeStyle = '#1b1c18'; g.lineWidth = 2; g.beginPath(); g.moveTo(x - 10, y - 8); g.quadraticCurveTo(980, 960, CRL.CRUSH.x + 44, CRL.CRUSH.y - 10); g.stroke(); }
    paintCrates(g, 1140, 620, 5, 93); paintCrates(g, 700, 1080, 4, 94); paintDrums(g, 990, 1140, 5, 95, '#6a5a3a');
    withCtx(g, () => { drawProp({ k: 'tires', x: 1230, y: 610 }); drawProp({ k: 'scrap', x: 1060, y: 580 }); drawProp({ k: 'pallets', x: 760, y: 1090 }); });
    paintFootpath(g, [[1150, 730], [1100, 820], [1060, 870]], 9); paintFootpath(g, [[1180, 640], [1120, 560], [1000, 520], [860, 500]], 8);
    // ---- the Jackals' leftovers past the north gate: their gun truck, burnt out where it was stopped, a torn flag
    withCtx(g, () => { ctx.save(); ctx.translate(CRL.WRECK.x, CRL.WRECK.y); drawJTruck({ a: 2.1, cargo: 'box' }, true); ctx.restore(); });
    { const gr = g.createRadialGradient(CRL.WRECK.x, CRL.WRECK.y, 4, CRL.WRECK.x, CRL.WRECK.y, 44); gr.addColorStop(0, 'rgba(10,9,7,.75)'); gr.addColorStop(1, 'rgba(10,9,7,0)'); g.fillStyle = gr; g.beginPath(); g.arc(CRL.WRECK.x, CRL.WRECK.y, 44, 0, TAU); g.fill(); g.fillStyle = 'rgba(150,70,40,.3)'; g.beginPath(); g.ellipse(CRL.WRECK.x + 6, CRL.WRECK.y - 4, 10, 5, 2.1, 0, TAU); g.fill(); }
    jackalFlag(g, 666, 384); g.fillStyle = 'rgba(62,59,52,.55)'; g.fillRect(676, 380, 12, 14);
    junkWall(g, 660, 360, 0.6, 50, 71);
    // tags on the old Kestrel conveyor stand by the gate, painted over grey and stencilled
    g.fillStyle = 'rgba(78,80,74,.9)'; g.fillRect(944, 1150, 46, 14); g.strokeStyle = 'rgba(190,60,40,.5)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(990, 1152); g.lineTo(1000, 1144); g.lineTo(1006, 1160); g.stroke();
    // signs
    paintSign(g, 930, 1190, 'CINDER RIDGE · SCRAPLINE MINING'); paintSign(g, 1012, 962, 'HAUL TRUCKS HAVE RIGHT OF WAY', -0.6); paintSign(g, 860, 470, 'BENCH EDGE · STAY BACK');
    paintStencil(g, 'CINDER', P.x + 150, P.y + 222, 15, 0, 'rgba(220,178,78,.3)');
    if (ruins) for (let i = 0; i < 12; i++) paintBurntHut(g, 600 + rnd() * 600, 520 + rnd() * 560, 10 + rnd() * 14, 700 + i);
  },
  live(t, st, still) {
    drawPennant(1234, 648, t); drawSmokeWisp(CRL.MESS.x + 24, CRL.MESS.y - 8, t, 0.2);
    // embers still smoking in the dead wood, and dust off the crusher
    drawSmokeWisp(420, 420, t, 0.7); drawSmokeWisp(1320, 1100, t, 1.3);
    if (!still && st && st.status !== 'overrun') { const x = CRL.CRUSH.x, y = CRL.CRUSH.y; for (let k = 0; k < 3; k++) { const f = (t * 0.4 + k / 3) % 1; ctx.fillStyle = `rgba(150,145,135,${0.15 * (1 - f)})`; ctx.beginPath(); ctx.arc(x + f * 30, y - 12 - f * 26, 8 + f * 18, 0, TAU); ctx.fill(); } }
  },
  life: {
    threatR: 470, shelters: [[CRL.BUNKS.x, CRL.BUNKS.y + 26], [CRL.SHOP.x, CRL.SHOP.y + 24], [CRL.MESS.x, CRL.MESS.y - 22]],
    actors: [
      // the pit: the spotter by the excavator, the surveyor walking the benches with his staff
      { k: 'crew', at: [836, 720, -2.2], act: 'tally', col: '#a0602c', hide: [880, 990] },
      { k: 'crew', path: [[600, 600], [800, 520], [1000, 600], [1020, 740], [600, 760]], loop: true, v: 13, stops: { 1: [6, 'tally', Math.PI / 2], 3: [6, 'tally', Math.PI] }, col: '#8a5a2c' },
      { k: 'crew', at: [640, 700, 0.4], act: 'dig', col: '#7d6a4e', lv: 2 },
      // the crusher: the operator on the deck, the fitter welding Kestrel's old belt, the greaser
      { k: 'crew', at: [CRL.CRUSH.x - 50, CRL.CRUSH.y + 10, 0], act: 'wrench', col: '#5d6e7a', hat: '#c9c2ad' },
      { k: 'crew', at: [CRL.CRUSH.x + 80, CRL.CRUSH.y + 30, -2.6], act: 'weld', col: '#5d6e7a', hat: '#c9c2ad' },
      { k: 'crew', path: [[CRL.CRUSH.x - 30, CRL.CRUSH.y + 50], [CRL.CRUSH.x + 60, CRL.CRUSH.y + 60], [CRL.HEAP.x - 50, CRL.HEAP.y - 10]], v: 14, stops: { 0: [5, 'wrench', -Math.PI / 2], 2: [5, 'wrench', 0] }, col: '#a0602c' },
      // the camp: two in the shop on the truck, the cook, one off shift
      { k: 'crew', at: [1190, 560, Math.PI / 2], act: 'wrench', col: '#5d6e7a', hat: '#c9c2ad', hideIn: true }, { k: 'crew', at: [1170, 528, 0.6], act: 'hammer', col: '#7d6a4e', hideIn: true },
      { k: 'crew', at: [CRL.MESS.x + 26, CRL.MESS.y - 6, Math.PI], act: 'cook', col: '#c9c2ad', hat: '#c9c2ad', hideIn: true },
      { k: 'crew', at: [CRL.MESS.x - 34, CRL.MESS.y + 4, 0], act: 'sit', col: '#7d6a4e', hat: '#6a6c63', hideIn: true },
      { k: 'crew', at: [CRL.GEN.x, CRL.GEN.y + 18, -Math.PI / 2], act: 'wrench', col: '#5d6e7a', hat: '#c9c2ad', lv: 2 },
      // guards: both gates, the crusher deck, one walking the rim
      { k: 'guard', at: [804, 1130, Math.PI / 2], act: 'watch' },
      { k: 'guard', at: [CRL.NGATE.x + 26, CRL.NGATE.y + 40, -Math.PI / 2 - 0.4], act: 'watch' },
      { k: 'guard', at: [CRL.CRUSH.x - 20, CRL.CRUSH.y - 30, Math.PI / 2], act: 'watch' },
      { k: 'guard', path: [[520, 760], [560, 560], [720, 470], [980, 480], [1150, 560], [1240, 760]], v: 14, stops: { 2: [6, 'watch', -Math.PI / 2], 5: [5, 'watch', 0] } },
    ],
    vehicles: [
      { k: 'truck', tk: 'ore', path: CRL_HAUL, loop: true, v: 32, stops: { 6: [8], 14: [10] }, ph: 0.2, smooth: 1 },
      { k: 'truck', tk: 'ore', path: CRL_TRUCK, loop: true, v: 42, stops: { 8: [14] }, ph: 0.55 },
      { k: 'truck', tk: 'tank', path: [[860, 1110], [1000, 1040], [1100, 880], [1112, 700], [1070, 570]], v: 24, stops: { 0: [10], 4: [8] }, ph: 0.3, lv: 2 },
    ],
  },
});
