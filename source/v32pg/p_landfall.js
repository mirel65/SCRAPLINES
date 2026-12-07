// ---------- landfall: taking the valley and the caves that become Scrapline Main ----------
const LF = { DZ: { x: 1000, y: 250 }, LANDER: { x: 1135, y: 186 }, FOOT: { x: 1000, y: 770 }, CAMP: { x: 1000, y: 985 }, MOUTH: { x: 1000, y: 1066 }, PEN: { x: 1172, y: 1004 }, LOOK: { x: 680, y: 650 }, HUNT: { x: 1370, y: 700 }, FORD: { x: 1000, y: 584 } };
const LF_HUTS = [[892, 960], [1092, 948], [930, 1040], [1068, 1040], [842, 1022], [1010, 905], [1150, 952]];
const LF_STREAM = [[-40, 520], [300, 556], [620, 540], [1000, 584], [1380, 545], [1700, 568], [2040, 528]];
function lfValleySpec() {
  return spurSpec({ seed: 3301, parts: ['mouth'], treeN: 340, brushN: 64,
    clear: [[LF.DZ.x, LF.DZ.y, 240, 'soil'], [LF.CAMP.x, LF.CAMP.y, 225, 'camp'], [LF.LOOK.x, LF.LOOK.y, 62, 'small'], [LF.HUNT.x, LF.HUNT.y, 70, 'small'], [LF.PEN.x, LF.PEN.y, 50, 'small']],
    trails: [[[1000, 330], [985, 470], [1000, 584], [1012, 700], [1000, 860]], [[1000, 860], [760, 690], [420, 560], [-20, 470]], [[1012, 700], [1370, 700], [2020, 640]]],
    streams: [{ pts: LF_STREAM, w: 46, fords: [[LF.FORD.x, LF.FORD.y]] }],
    brushF: [[880, 640, 48], [1130, 660, 46], [760, 840, 44], [1240, 840, 46], [600, 760, 44], [1420, 820, 42], [1000, 470, 40]],
    obst: [...LF_HUTS.map(([x, y]) => [x, y, 18]), [LF.LANDER.x, LF.LANDER.y, 50]], block: [...LF_HUTS.map(([x, y]) => [x, y, 16]), [LF.LANDER.x, LF.LANDER.y, 40]],
    solid: LF_HUTS.map(([x, y]) => [x, y, 18]),
    paint(g) {
      paintDZ(g, LF.DZ, LF.LANDER, 'DZ-1', 0.35);
      const hr = mulberry32(31); for (const [x, y] of LF_HUTS) drawHut(g, x, y, 18, hr);
      for (const [x, y] of [[1000, 990], [905, 900], [1110, 1060]]) drawFirePit(g, x, y, 9);
      g.strokeStyle = '#3d3020'; g.lineWidth = 1.5; for (const [x, y] of [[960, 900], [1040, 1080], [870, 1080]]) { g.beginPath(); g.moveTo(x - 18, y); g.lineTo(x + 18, y); g.stroke(); g.fillStyle = '#5a4a36'; for (let i = -14; i <= 14; i += 6) g.fillRect(x + i - 1.5, y, 3, 7); }
      g.fillStyle = '#2a2219'; for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; g.beginPath(); g.arc(LF.PEN.x + Math.cos(a) * 40, LF.PEN.y + Math.sin(a) * 34, 2.4, 0, TAU); g.fill(); }
      drawLeanTo(g, LF.LOOK.x - 10, LF.LOOK.y - 16, 0.3); drawFirePit(g, LF.LOOK.x + 16, LF.LOOK.y + 10, 6);
      drawLeanTo(g, LF.HUNT.x - 24, LF.HUNT.y - 10, -0.6); drawLeanTo(g, LF.HUNT.x + 22, LF.HUNT.y - 20, 0.5); drawFirePit(g, LF.HUNT.x, LF.HUNT.y + 8, 7);
      for (const t of SPUR_CAVES.mouth.tubes) paintRubble(g, t[2], t[3] + 6, t[4] * 0.9, (t[0] | 0) + 3);
    } });
}
const SPUR_CAVE_PARTS = ['entrance', 'hall', 'hangar', 'barracks', 'cmd', 'deepX', 'westG', 'shop'];
const SC = { CENTRAL: { x: 1000, y: 1285 }, GREAT: { x: 1345, y: 1305 }, POCKET: { x: 1490, y: 1440 }, WEST: { x: 655, y: 1300 }, SIDE: { x: 548, y: 1408 }, DEEP: { x: 1000, y: 1468 }, CHARGE: { x: 1000, y: 1424 }, LANDER: { x: 1180, y: 870 }, CAMP: { x: 1000, y: 960 } };
const SC_EXITS = [[822, 1595], [1178, 1600]];
const inHall = e => Math.abs(e.x - 1000) < 210 && Math.abs(e.y - 1285) < 100;
const countHall = () => { let n = 0; for (const e of G.ents) if (isFoe(e) && inHall(e)) n++; return n; };
function lfCaveSpec() {
  return spurSpec({ seed: 3302, parts: SPUR_CAVE_PARTS, treeN: 320, brushN: 60,
    exits: [...SPUR_EDGES.map(([x, y]) => [x, y, 'edge']), ...SC_EXITS.map(([x, y]) => [x, y, 'cave'])],
    lamps: [[1000, 1285, 50], [1345, 1305, 54], [655, 1300, 40], [1000, 1468, 46]],
    clear: [[SC.CAMP.x, SC.CAMP.y, 250, 'camp'], [LF.DZ.x, LF.DZ.y, 200, 'soil']],
    trails: [[[1000, 250], [985, 470], [1000, 584], [1012, 700], [1000, 860]], [[1000, 860], [760, 690], [420, 560], [-20, 470]]],
    streams: [{ pts: LF_STREAM, w: 46, fords: [[LF.FORD.x, LF.FORD.y]] }],
    obst: [[SC.LANDER.x, SC.LANDER.y, 50]], block: [[SC.LANDER.x, SC.LANDER.y, 40]],
    solid: [[SC.LANDER.x, SC.LANDER.y, 56]],
    paint(g) {
      prop(g, 'lander', SC.LANDER.x, SC.LANDER.y, { a: 0.25 });
      const s = ctx; ctx = g; for (const [x, y] of [[860, 960], [910, 1010], [1110, 1010]]) tentAt(x, y, 48, 30, '#4b4d38'); ctx = s;
      for (const [x, y] of [[880, 905], [894, 905], [905, 922], [1060, 930], [1074, 930], [1067, 944]]) prop(g, 'crate', x, y);
      drawBeaconG(g, LF.MOUTH.x, LF.MOUTH.y - 6);
      for (const [x, y] of [[1000, 1290], [1360, 1320], [655, 1312]]) drawFirePit(g, x, y, 8);
      g.fillStyle = 'rgba(200,190,160,.35)'; const rnd = mulberry32(8); for (let i = 0; i < 40; i++) { const r = pick([[1345, 1305, 95], [1000, 1468, 56], [655, 1300, 70], [1000, 1285, 80]]), a = rnd() * TAU, d = rnd() * r[2]; g.fillRect(r[0] + Math.cos(a) * d, r[1] + Math.sin(a) * d, 2.5, 1.2); }
      for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; g.fillStyle = '#4a4943'; g.beginPath(); g.arc(SC.DEEP.x + Math.cos(a) * 52, SC.DEEP.y + Math.sin(a) * 40, 5, 0, TAU); g.fill(); }
      for (let i = 0; i < 30; i++) { const a = rnd() * TAU, d = 20 + rnd() * 50; g.fillStyle = `rgba(130,190,170,${0.12 + rnd() * 0.2})`; g.beginPath(); g.arc(SC.DEEP.x + Math.cos(a) * d, SC.DEEP.y + Math.sin(a) * d * 0.8, 1.5 + rnd() * 2, 0, TAU); g.fill(); }
    } });
}
function drawBeaconG(g, x, y) { const s = ctx; ctx = g; drawBeacon({ x, y, dead: true }); ctx = s; }
MISSIONS.landfall = {
  id: 'landfall', type: 'Landfall',
  title: () => 'Landfall',
  lede: () => 'The valley under the Kessel Spur. The survey drone found caves in the cliff big enough to hide a whole base, and an Oskai hunting camp sitting in front of them. Walk down from the drop zone, clear the camp, plant our claim at the cave mouth and hold it until the first crew lands.',
  objectives: () => ['Cross the creek and push down to the Spur', 'Clear the Oskai camp under the cliff', 'Plant the claim beacon at the cave mouth', 'Hold the valley until the first crew lands'],
  vars: () => ({ SITE: 'the Spur' }),
  P: LF,
  lines: {
    start: [['DISPATCH', 'Landfall, landfall. Valley floor under the Kessel Spur. Three squads, one mech and every credit we have.'], ['MULE', "Old girl's awake. Let's go buy a mountain."], ['ALPHA', 'Spread out. Bravo left, Charlie right. Watch the creek.']],
    o1: [['{S}', 'Eyes on the cliff. Caves in the rock face, and an Oskai camp right in front of them.'], ['DISPATCH', "That's our front door. Clear the camp."]],
    o2: [['DISPATCH', 'Camp is clear. Plant the beacon at the cave mouth.']],
    contested: [['DISPATCH', 'Uplink stalled. Get them away from the cave mouth!']],
    win: [['ENGINEER', 'Dropships on the ground. Tents going up.'], ['DISPATCH', 'Welcome to Scrapline Main. Population: us.']],
    lose: [['DISPATCH', 'Pull back to the lander. We will try the valley again.']],
    ambient: [['BRAVO', 'So this is home. Smells like a swamp.'], ['CHARLIE', 'Big rock. I like a big rock at my back.'], ['MULE', 'If those caves are dry, I am sleeping in one.']],
  },
  map: lfValleySpec,
  edgeAt: spurEdgeAt,
  setup() {
    G.ms = { beacon: 0, contested: false, beaconOn: false };
    spawnMech(LF.DZ.x, LF.DZ.y + 72, Math.PI / 2);
    spawnSquads(CTX.team, LF.DZ.x, LF.DZ.y + 10, Math.PI / 2);
    G.heal = { x: LF.DZ.x, y: LF.DZ.y, r: 170 };
    exploreCircle(LF.DZ.x, LF.DZ.y, 300);
    group('look', { breakAt: 0.5, fleeTo: 'camp', label: 'lookouts' }, [['spear', 668, 640], ['spear', 700, 664], ['spear', 650, 668], ['archer', 690, 628], ['archer', 716, 648]]);
    group('ford', { breakAt: 0.34, fleeTo: 'camp' }, [['spear', 980, 650], ['spear', 1010, 668], ['spear', 960, 672], ['spear', 1030, 646], ['archer', 1000, 640]]);
    group('hunt', { breakAt: 0.4 }, [['archer', 1356, 688], ['archer', 1388, 712], ['archer', 1360, 726], ['archer', 1394, 684], ['spear', 1374, 742], ['spear', 1340, 706]]);
    const camp = []; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, r = 60 + (i % 3) * 40; camp.push(['spear', LF.CAMP.x + Math.cos(a) * r, LF.CAMP.y + Math.sin(a) * r * 0.7]); }
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + 0.3; camp.push(['archer', LF.CAMP.x + Math.cos(a) * 170, LF.CAMP.y + Math.sin(a) * 90]); }
    camp.push(['beast', LF.PEN.x, LF.PEN.y]);
    group('camp', { breakAt: 0.38, drums: true, label: 'camp' }, camp);
  },
  start() { for (const l of this.lines.start) sayLine(l, 2); },
  count() { let n = 0; for (const e of G.ents) if (isFoe(e) && (e.group === 'camp' || hyp(e.x - LF.CAMP.x, e.y - LF.CAMP.y) < 230)) n++; return n; },
  update(dt) {
    const ms = G.ms;
    if (G.obj === 0 && anyUnitNear(LF.FOOT, 120)) completeObj();
    if (G.obj === 1) { ms.def = this.count(); if (ms.def === 0) completeObj(); }
    if (G.obj === 2 && beaconStep(ms, LF.MOUTH, 50, dt, 30)) completeObj();
    if (G.obj === 3) holdStep();
  },
  onObj(i) {
    if (i === 1) { sayKey('o1', {}, 2); G.ms.def0 = Math.max(1, this.count()); }
    if (i === 2) sayKey('o2', {}, 2);
    if (i === 3) holdBegin(LF.MOUTH, { T: 100, hp: 1000, label: 'CLAIM', waves: [{ at: 8, s: 7, a: 3, dirs: ['N', 'W'] }, { at: 40, s: 8, a: 4, b: 1, dirs: ['E', 'N'] }, { at: 72, s: 10, a: 5, dirs: ['N', 'W', 'E'] }] });
  },
  onHit: holdHit,
  marker() {
    switch (G.obj) {
      case 0: return { x: LF.FOOT.x, y: LF.FOOT.y, r: 90, label: 'THE SPUR' };
      case 1: return { x: LF.CAMP.x, y: LF.CAMP.y, r: 220, label: 'CAMP' };
      case 2: return { x: LF.MOUTH.x, y: LF.MOUTH.y, r: 50, label: 'CAVE MOUTH', prog: G.ms.beacon };
      case 3: return holdMarker();
    }
    return null;
  },
  sub() { const ms = G.ms; if (G.obj === 1) return { f: clamp((ms.def ?? 1) / (ms.def0 || 1), 0, 1), txt: `${ms.def ?? '?'} in the camp` }; if (G.obj === 2) return beaconSub(ms); if (G.obj === 3) return holdSub(); return null; },
  fail: holdFail,
  ledger(win) { return [['Founding grant', win ? 80000 : 0]]; },
  scout: () => [LF.FORD, LF.CAMP],
};
MISSIONS.spur = {
  id: 'spur', type: 'Landfall',
  title: () => 'Into the Spur',
  lede: () => 'The caves under the cliff will be our base. One mouth opens into a big entrance cavern that trucks can drive into, with a great cavern for Old Mule to the east, galleries for bunks to the west and a deep junction for the command post. The Oskai use them as a winter den. Clear them out cavern by cavern, then hold the deep junction while the engineers blow the tunnels behind it. The west galleries are too tight for the Mule.',
  objectives: () => ['Clear the entrance cavern', 'Clear the great cavern', 'Clear the west galleries', 'Clear the deep junction', 'Hold the junction while the engineers rig the charges'],
  vars: () => ({ SITE: 'the Spur' }),
  lines: {
    start: [['DISPATCH', 'Morning, Spur. The camp is up. Now the caves. Entrance cavern first, then the big one in the east.'], ['MULE', 'Lights on. Let me see my new bedroom.'], ['CHARLIE', 'West tunnels are tight. Mule will not fit. Those are ours.']],
    o1: [['{S}', 'Entrance cavern clear. Flat floor, high ceiling. You could park trucks in here.'], ['DISPATCH', 'Great cavern is east. Bigger nest in there.']],
    o2: [['MULE', 'Now this is a hangar. Room for me and a crane.'], ['DISPATCH', 'West galleries next. Squads only.']],
    o3: [['{S}', 'West galleries clear. Cold, but it will take bunks.'], ['DISPATCH', 'Last one. The deep junction behind the entrance cavern. Command post goes there.']],
    o4: [['ENGINEER', 'Junction is clear. Rigging charges on the deep tunnels. Give me a minute and keep them off me.']],
    contested: [['ENGINEER', 'I cannot work with them on top of me!']],
    win: [['ENGINEER', 'Fire in the hole!'], ['DISPATCH', 'Deep tunnel is sealed. The Spur is ours. Welcome home, everyone.']],
    lose: [['DISPATCH', 'Everyone out of the caves. Regroup at the camp.']],
    ambient: [['BRAVO', 'Bones. Lots of bones down here.'], ['MULE', 'Mind the ceiling. Mind the ceiling.'], ['CHARLIE', 'There is something glowing on the walls. Fungus, I think. I hope.']],
  },
  map: lfCaveSpec,
  edgeAt(d) { if (d !== 'T') return spurEdgeAt(d); const p = pick(SC_EXITS); return { x: p[0], y: p[1], j: 10 }; },
  setup() {
    G.ms = {};
    spawnMech(1000, 1000, Math.PI / 2);
    spawnSquads(CTX.team, 1000, 935, Math.PI / 2);
    G.heal = { x: SC.CAMP.x, y: SC.CAMP.y, r: 180 };
    exploreCircle(SC.CAMP.x, SC.CAMP.y, 300);
    const ring = (C, n, r0, kind, k) => Array.from({ length: n }, (_, i) => { const a = i / n * TAU + (k || 0); return [kind, C.x + Math.cos(a) * r0 * (0.5 + (i % 2) * 0.5), C.y + Math.sin(a) * r0 * (0.5 + (i % 2) * 0.5)]; });
    const den = (C, r) => ({ den: { x: C.x, y: C.y, r } });
    group('mouth', { breakAt: 0.3, extra: den(SC.CENTRAL, 200) }, [['spear', 900, 1270], ['spear', 930, 1310], ['spear', 1060, 1300], ['spear', 1110, 1270], ['spear', 1000, 1330], ['archer', 860, 1300], ['archer', 1140, 1300]]);
    group('great', { breakAt: 0.3, drums: true, label: 'den', extra: den(SC.GREAT, 160) }, [...ring(SC.GREAT, 8, 86, 'spear'), ...ring(SC.GREAT, 3, 70, 'archer', 0.4), ['beast', SC.GREAT.x + 20, SC.GREAT.y + 40]]);
    group('west', { breakAt: 0.3, extra: den({ x: 615, y: 1345 }, 165) }, [...ring(SC.WEST, 3, 50, 'spear'), ...ring(SC.WEST, 2, 56, 'archer', 0.5), ...ring(SC.SIDE, 2, 22, 'archer'), ['spear', SC.SIDE.x, SC.SIDE.y]]);
    group('deep', { breakAt: 0.3, label: 'deep den', extra: den(SC.DEEP, 120) }, [...ring(SC.DEEP, 6, 56, 'spear'), ...ring(SC.DEEP, 3, 50, 'archer', 0.6)]);
  },
  start() { for (const l of this.lines.start) sayLine(l, 2); },
  update() {
    if (G.obj === 0 && countHall() === 0) completeObj();
    if (G.obj === 1 && countNear(SC.GREAT, 150) === 0) completeObj();
    if (G.obj === 2 && countNear(SC.WEST, 110) + countNear(SC.SIDE, 70) === 0) completeObj();
    if (G.obj === 3 && countNear(SC.DEEP, 120) === 0) completeObj();
    if (G.obj === 4 && holdStep()) this.collapse();
  },
  collapse() { for (const t of SPUR_CAVES.deepX.tubes) { const x = t[0] + (t[2] - t[0]) * 0.6, y = t[1] + (t[3] - t[1]) * 0.6; explode(x, y, 60, 200, 1); } G.shake = 4; },
  onObj(i) {
    if (i >= 1 && i <= 4) sayKey('o' + i, {}, 2);
    if (i === 4) holdBegin(SC.CHARGE, { T: 80, hp: 1300, label: 'CHARGES', waves: [{ at: 6, s: 6, a: 2, dirs: ['T'] }, { at: 30, s: 7, a: 3, dirs: ['T', 'T'] }, { at: 55, s: 8, a: 3, dirs: ['T', 'T'] }] });
  },
  onHit: holdHit,
  marker() {
    switch (G.obj) {
      case 0: return { x: SC.CENTRAL.x, y: SC.CENTRAL.y, r: 120, label: 'ENTRANCE CAVERN' };
      case 1: return { x: SC.GREAT.x, y: SC.GREAT.y, r: 125, label: 'GREAT CAVERN' };
      case 2: return { x: SC.WEST.x, y: SC.WEST.y, r: 95, label: 'WEST GALLERIES' };
      case 3: return { x: SC.DEEP.x, y: SC.DEEP.y, r: 88, label: 'DEEP JUNCTION' };
      case 4: return holdMarker();
    }
    return null;
  },
  sub() {
    if (G.obj === 0) { const n = countHall(); return { f: clamp(n / 8, 0, 1), txt: `${n} in the cavern` }; }
    if (G.obj === 1) { const n = countNear(SC.GREAT, 150); return { f: clamp(n / 12, 0, 1), txt: `${n} in the cavern` }; }
    if (G.obj === 2) { const n = countNear(SC.WEST, 110) + countNear(SC.SIDE, 70); return { f: clamp(n / 10, 0, 1), txt: `${n} in the galleries` }; }
    if (G.obj === 3) { const n = countNear(SC.DEEP, 120); return { f: clamp(n / 11, 0, 1), txt: `${n} in the junction` }; }
    if (G.obj === 4) return holdSub();
    return null;
  },
  fail: holdFail,
  ledger(win) { return [['Survey bonus', win ? 60000 : 0]]; },
  scout: () => [SC.CENTRAL, SC.GREAT],
};
