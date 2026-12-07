// ================= Site 7: the first claim =================
// A company drill pad cut out of the jungle: the rig on its concrete, the mud pumps and the pipe rack beside it, a
// lined sump, a bunded tank farm with a loading rack for the tankers, a gas flare out past the north-east wire, and
// the crew camp by the gate. No village was ever here; company hands work it, and a few of ours stand guard.
const S7 = { C: { x: 760, y: 800 }, PAD: { x: 760, y: 755 }, RIG: { x: 760, y: 748 }, BUND: { x: 1000, y: 712 }, SUMP: { x: 520, y: 760 }, GANTRY: { x: 990, y: 880 },
  FLARE: { x: 1135, y: 470 }, GATE_S: { x: 760, y: 1100 }, CAMP: { x: 590, y: 940 }, MESS: { x: 690, y: 1010 }, GEN: { x: 880, y: 575 }, RACK: { x: 556, y: 642 } };
const S7_FENCE = { cx: S7.C.x, cy: S7.C.y, Rf: ovalFence(378, 316, [[3, 0.035, 0.6], [5, 0.02, 2.1], [2, 0.03, 1.4]]), gates: [Math.PI / 2, -Math.PI / 2] };
const S7_ROAD = [[752, 1690], [744, 1420], [760, 1230], [760, 1100], [760, 985]];
const S7_TANKS = [[962, 680, 1], [1038, 746, 1], [1038, 676, 2], [962, 750, 3]];
const S7_TRUCK = [[790, 1720], [778, 1400], [772, 1180], [774, 1060], [800, 990], [880, 950], [960, 905], [1040, 900], [1060, 940], [1000, 985], [890, 1000], [800, 1040], [748, 1110], [740, 1300], [748, 1720]];
defSite('s7', {
  w: 1520, h: 1700, treeN: 205, brushN: 52,
  B: S7.C, fence: S7_FENCE,
  struct: { x: S7.RIG.x, y: S7.RIG.y, r: 40, hp: 2000 },
  turrets: [[760, 540], [445, 840], [1078, 880]],
  covers: [{ x: 672, y: 1064, a: Math.PI / 2 + 0.25 }, { x: 850, y: 1064, a: Math.PI / 2 - 0.25 }, { x: 448, y: 710, a: Math.PI + 0.15 }, { x: 1080, y: 600, a: -0.5 }, { x: 640, y: 545, a: -Math.PI / 2 - 0.3 }],
  floods: [[612, 640], [908, 640], [612, 872], [908, 872], [760, 1078]],
  dirs: ['N', 'W', 'E', 'S'],
  mech: [760, 905, -Math.PI / 2], hold: [700, 600],
  retake: { dz: { x: 752, y: 1480 }, lander: { x: 846, y: 1540 }, mech: [752, 1405], squad: [752, 1460], road: { x: 758, y: 1200 }, wall: { x: 760, y: 1170 },
    ambush: [[['spear', 600, 1300], ['spear', 618, 1322], ['spear', 590, 1328], ['archer', 626, 1290]], [['spear', 900, 1310], ['archer', 920, 1326], ['archer', 896, 1336]]],
    occ: [[700, 690], [820, 690], [660, 760], [860, 760], [760, 655], [700, 840], [820, 840], [620, 640], [900, 640]], occA: [[760, 560], [520, 880], [1000, 880], [600, 560], [930, 560]] },
  tour: { mech: [760, 960, -Math.PI / 2], squad: [700, 1010], pts: [[760, 900], [640, 700], [880, 700], [1000, 860], [560, 940], [700, 1000], [760, 560], [470, 800], [1060, 760]] },
  view: { x: 770, y: 790, w: 860 },
  noTree: noTreeFence(S7_FENCE, 60, (x, y, r) => hyp(x - S7.FLARE.x, y - S7.FLARE.y) < 80 + r),
  base(spec, mode, st) {
    spec.noTree = this.noTree;
    spec.roads.push({ pts: S7_ROAD, w: 40 });
    spec.trails.push([[760, 500], [728, 300], [770, -20]], [[400, 800], [190, 770], [-20, 820]], [[1122, 820], [1300, 860], [1540, 830]]);
    spec.brushF.push([420, 420, 48], [1150, 360, 44], [300, 980, 46], [1230, 1080, 46], [560, 1300, 44], [960, 1330, 42], [330, 600, 40]);
    // what you walk around: the tanks, the huts, the rack, the gantry legs
    const lv = st.drill || 1;
    for (const [x, y, l] of S7_TANKS) if (l <= lv) { spec.obst.push([x, y, 27]); spec.block.push([x, y, 24]); }
    spec.obst.push([585, 912, 22], [585, 972, 22], [S7.RACK.x, S7.RACK.y, 26], [882, 700, 16], [882, 742, 16], [S7.GEN.x, S7.GEN.y, 16], [946, 868, 7], [1034, 868, 7], [494, 962, 10]);
  },
  paint(g, st, ruins) {
    const rnd = mulberry32(7001), lv = st.drill || 1;
    paintClearing(g, S7_FENCE, { seed: 71, out: 100 });
    // the yard between the gate and the pad: packed gravel, churned by the tankers
    paintGravel(g, [[700, 1100], [690, 990], [640, 900], [700, 870], [1060, 860], [1095, 935], [1040, 1010], [860, 1030], [820, 1100]], { seed: 72 });
    paintRuts(g, [[760, 1150], [770, 1040], [830, 990], [960, 925], [1050, 915]], 30, 0.4);
    paintRuts(g, [[1050, 950], [990, 990], [870, 1005], [780, 1060], [752, 1150]], 26, 0.35);
    paintMud(g, 950, 1000, 60, 26, 3); paintMud(g, 690, 1060, 40, 18, 4);
    // the sump: drilling mud and cuttings in a lined pit, with the overflow trench
    paintPond(g, S7.SUMP.x, S7.SUMP.y, 120, 92, { water: '#1d1b17', berm: '#4e4434', liner: true, sheen: 'rgba(120,120,140,.16)', ruins });
    g.strokeStyle = '#2a2620'; g.lineWidth = 6; g.beginPath(); g.moveTo(580, 750); g.lineTo(640, 745); g.stroke();
    paintPipe(g, [[640, 760], [580, 762]], 4);
    // the pad
    paintPad(g, S7.PAD.x, S7.PAD.y, 284, 216, { seed: 73, hazard: true, tag: 'SITE 07', tagSize: 22, ruins });
    g.strokeStyle = 'rgba(220,178,78,.35)'; g.lineWidth = 2; g.setLineDash([8, 6]); g.beginPath(); g.arc(S7.RIG.x, S7.RIG.y, 66, 0, TAU); g.stroke(); g.setLineDash([]);
    // mud tanks and pumps on the pad's east side, the rack of drill pipe on its west side
    for (const [y, l] of [[700, 1], [742, 2]]) if (l <= lv || ruins) { g.save(); g.translate(882, y); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(-24, -12, 52, 28); g.fillStyle = ruins ? '#262722' : '#55574f'; g.fillRect(-26, -15, 52, 30); g.fillStyle = ruins ? '#1d1e1b' : '#2c2e2a'; g.fillRect(-21, -10, 42, 20); g.strokeStyle = '#3a3b36'; g.lineWidth = 2; g.beginPath(); g.moveTo(-21, 0); g.lineTo(21, 0); g.stroke(); g.restore(); }
    if (!ruins) paintPipe(g, [[856, 700], [800, 730]], 4), paintPipe(g, [[856, 742], [800, 756]], 3.5);
    paintPipeRack(g, S7.RACK.x, S7.RACK.y, 76, 6 + lv * 2, -0.08);
    paintPipeRack(g, S7.RACK.x + 72, S7.RACK.y - 40, 60, 4, -0.05);
    // the tank farm: an earth bund, the tanks, the manifold, and the pipe in from the rig
    paintBund(g, S7.BUND.x - 8, S7.BUND.y + 6, 178, 158);
    for (const [x, y, l] of S7_TANKS) if (l <= lv || ruins) paintStoreTank(g, x, y, 27, { ruins: ruins || l > lv, band: '#8a6a2a', label: 'CRUDE' });
    if (!ruins) { paintPipe(g, [[902, 718], [930, 718], [1000, 718], [1000, 798]], 5); paintPipe(g, [[1000, 798], [1000, 852]], 4); }
    // the loading rack over the tanker lane
    { const G0 = S7.GANTRY; g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(G0.x - 48, G0.y - 8, 100, 18); g.fillStyle = '#4a4c45'; g.fillRect(G0.x - 50, G0.y - 11, 100, 14); hazard(g, G0.x - 50, G0.y - 11, 8, 14); hazard(g, G0.x + 42, G0.y - 11, 8, 14); g.fillStyle = '#2b2c28'; for (const dx of [-44, 44]) g.fillRect(G0.x + dx - 4, G0.y - 15, 8, 22); g.strokeStyle = '#6a6c63'; g.lineWidth = 2; g.beginPath(); g.moveTo(G0.x, G0.y - 4); g.lineTo(G0.x - 6, G0.y + 14); g.stroke(); }
    // the generator, its fuel and the cable to the pad
    paintGen(g, S7.GEN.x, S7.GEN.y, 0, ruins); paintGen(g, S7.GEN.x - 44, S7.GEN.y + 4, 0.05, ruins || lv < 2);
    paintDrums(g, S7.GEN.x + 40, S7.GEN.y - 14, 7, 5, '#5a5c46');
    g.strokeStyle = '#1b1c18'; g.lineWidth = 2; g.beginPath(); g.moveTo(S7.GEN.x - 10, S7.GEN.y + 10); g.quadraticCurveTo(830, 620, 812, 660); g.stroke();
    // the crew camp: two bunkhouses, the mess tent and its tables, a latrine, a water tank, the radio mast
    paintHut(g, 585, 912, 92, 40, 0, { col: '#5f6152', label: 'BUNKS 1', rust: true, ruins });
    paintHut(g, 585, 972, 92, 40, 0, { col: '#5a5c50', label: 'BUNKS 2', ruins, door: 'l' });
    paintTent(g, S7.MESS.x, S7.MESS.y, 66, 44, 0.02, '#5a5a44', ruins);
    if (!ruins) for (const [x, y] of [[632, 1010], [648, 1036]]) { g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(x - 12, y - 3, 28, 9); g.fillStyle = '#5a4a32'; g.fillRect(x - 14, y - 5, 28, 8); }
    paintHut(g, 494, 962, 18, 18, 0, { col: '#4f5a46', ruins, door: false });
    withCtx(g, () => waterTower(522, 1040));
    paintMast(g, 470, 900, 34);
    // the jeep and the parked water bowser by the camp, crates and pallets everywhere a crew leaves them
    if (!ruins) { withCtx(g, () => { drawJeep(660, 950, -0.1); drawTruck(912, 1030, 0.12, 'tank'); }); }
    paintCrates(g, 950, 610, 6, 11); paintCrates(g, 690, 905, 4, 12); paintCrates(g, 1070, 1000, 5, 13);
    paintDrums(g, 525, 830, 6, 14); paintDrums(g, 920, 830, 5, 15, '#6a5a3a');
    withCtx(g, () => { drawProp({ k: 'tires', x: 1095, y: 960 }); drawProp({ k: 'pallets', x: 640, y: 860 }); drawProp({ k: 'reel', x: 905, y: 610 }); });
    // the flare stack out past the north-east wire, and the pipe that feeds it
    paintFlareBase(g, S7.FLARE.x, S7.FLARE.y);
    if (!ruins) paintPipe(g, [[1000, 626], [1060, 560], [S7.FLARE.x - 8, S7.FLARE.y + 8]], 3, { step: 40 });
    // footpaths: camp to pad, pad to the tank farm, the gate guard's beat
    paintFootpath(g, [[634, 940], [690, 930], [730, 880], [752, 862]], 10); paintFootpath(g, [[902, 700], [930, 690], [920, 640]], 8); paintFootpath(g, [[700, 1060], [760, 1080], [820, 1060]], 8);
    if (!ruins) paintWashLine(g, 520, 935, 548, 1000, 71);
    // signs
    paintSign(g, 846, 1156, 'SITE 7 · SCRAPLINE MINING'); paintSign(g, 1000, 800, 'NO NAKED FLAMES'); paintSign(g, 760, 870, 'HARD HATS PAST HERE');
    paintStencil(g, 'EST. DAY 1', 610, 1062, 9, 0, 'rgba(201,184,138,.5)');
    // the burnt-out look when the Oskai have had it
    if (ruins) for (let i = 0; i < 14; i++) paintBurntHut(g, 600 + rnd() * 380, 620 + rnd() * 420, 10 + rnd() * 16, 300 + i);
  },
  live(t, st) { drawFlare(S7.FLARE.x, S7.FLARE.y, t, 1); drawPennant(468, 898, t); drawSmokeWisp(S7.MESS.x + 30, S7.MESS.y - 10, t, 0); },
  life: {
    threatR: 440, shelters: [[634, 912], [634, 972], [494, 962]],
    actors: [
      // rig floor: the driller at the controls, a roughneck walking the pad, two carrying pipe from the rack
      { k: 'crew', at: [706, 796, -0.75], act: 'wrench', col: '#a0602c' },
      { k: 'crew', path: [[690, 680], [836, 680], [836, 828], [690, 828]], loop: true, v: 16, stops: { 0: [3, 'tally'], 2: [4, 'wrench', 3.6] }, col: '#8a5a2c' },
      { k: 'crew', path: [[590, 660], [650, 690], [720, 726]], v: 18, carry: 'pipe', load: 'out', stops: { 0: [4, 'idle', -2.6], 2: [3, 'idle', 0.6] }, col: '#a0602c' },
      { k: 'crew', path: [[588, 676], [650, 712], [716, 744]], v: 18, carry: 'pipe', load: 'out', stops: { 0: [4, 'idle', -2.6], 2: [3, 'idle', 0.6] }, ph: 0.5, col: '#7d6a4e' },
      { k: 'crew', at: [906, 724, Math.PI], act: 'weld', col: '#5d6e7a', hat: '#c9c2ad' },
      { k: 'crew', at: [S7.GEN.x, S7.GEN.y + 18, -Math.PI / 2], act: 'wrench', col: '#5d6e7a', hat: '#c9c2ad', lv: 2 },
      // the gauger round the tank farm and the loader at the rack
      { k: 'crew', path: [[904, 630], [1100, 630], [1100, 800], [904, 800]], loop: true, v: 14, stops: { 1: [5, 'tally', 2.4], 3: [5, 'tally', -0.8] }, col: '#8a5a2c' },
      { k: 'crew', at: [1000, 862, Math.PI / 2], act: 'idle', col: '#a0602c' },
      // camp: the cook, two at the tables, one walking up to the pad and back
      { k: 'crew', at: [S7.MESS.x + 26, S7.MESS.y - 8, Math.PI], act: 'cook', col: '#c9c2ad', hat: '#c9c2ad', hideIn: true },
      { k: 'crew', at: [636, 1004, -Math.PI / 2], act: 'sit', col: '#7d6a4e', hat: '#6a6c63' },
      { k: 'crew', at: [650, 1042, Math.PI / 2], act: 'sit', col: '#5d6e7a', hat: '#6a6c63' },
      { k: 'crew', path: [[634, 930], [690, 930], [730, 880], [752, 858]], v: 20, stops: { 0: [8, 'idle'], 3: [6, 'tally', -Math.PI / 2] }, col: '#a0602c' },
      // guards: the gate, the north wire, and one walking the fence
      { k: 'guard', at: [724, 1068, Math.PI / 2], act: 'watch' },
      { k: 'guard', at: [796, 560, -Math.PI / 2], act: 'watch' },
      { k: 'guard', path: [[470, 700], [600, 560], [900, 560], [1050, 640], [1090, 800], [1040, 1010], [880, 1060], [640, 1060], [470, 930]], loop: true, v: 15, stops: { 2: [6, 'watch', -Math.PI / 2], 5: [5, 'watch', 0.6] } },
    ],
    vehicles: [{ k: 'truck', tk: 'tank', path: S7_TRUCK, loop: true, v: 44, stops: { 7: [12] }, ph: 0.15 }],
  },
});
