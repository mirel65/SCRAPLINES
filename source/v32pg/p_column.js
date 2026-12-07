// ================= V21: Relief column, a joint op with the Colonial Authority (random job) =================
// Kell's Ford, a Colonial settlement at a river crossing, has been under siege for nine days. The Oskai host is dug in all
// round it: camps on the road, a ring of stakes and brush walls with a gate across the road, archers behind wicker screens,
// a Thornback pen, and a war camp on the far bank of the ford. We march WITH a Colonial relief column (three rifle sections,
// a gun section, an APC, a mortar section and two trucks), on its own AI goals (p_allies.js).
// Phases: form up, break the camps on the road, break the road gate in the siege line, link up with the defenders,
// hold the gap while the trucks load the wounded and the families, then get the trucks out down the road.
// The trucks are 'hauler' entities (so the natives go for them and the engine knows how to hit them), but this file drives
// them itself (driving: false keeps updHauler out of it) and draws them (the drawHauler wrapper below).
SPEAKERS.VOSS = { tag: 'CONST. VOSS', c: '#cdb98a' };
SPEAKERS.CLTRUCK = { tag: 'CPL. ODDIE', c: '#b5b98e' };
const CL = {
  F: { x: 900, y: 760 }, RS: 215, RO: 425,
  DZ: { x: 900, y: 2600 }, LANDER: { x: 1060, y: 2665 }, LINE: { x: 900, y: 2290 }, HQ: { x: 700, y: 2470 },
  LINK: { x: 900, y: 1020 }, RGATE: { x: 900, y: 1185 },
  CAMPW: { x: 640, y: 1730 }, CAMPE: { x: 1170, y: 1650 }, PEN: { x: 1410, y: 1520 }, PICKET: { x: 900, y: 1960 },
  NCAMP: { x: 900, y: 120 }, FORD: { x: 900, y: 290 }, EXIT: { x: 900, y: 2790 },
};
const CL_RIVER = [[-40, 245], [300, 272], [620, 300], [900, 290], [1180, 302], [1500, 272], [1840, 250]];
const CL_ROAD = [[900, 2830], [888, 2600], [910, 2350], [895, 2100], [905, 1850], [893, 1600], [902, 1380], [900, 1185], [900, 975]];
const CL_NROAD = [[900, 545], [900, 420], [900, 290], [905, 170], [900, -30]];
const CL_MORTARS = [[640, 2330], [1160, 2330]];
// inside the stockade: [type, dx, dy, a] from the centre of the town
const CL_HABS = [['clblock', 0, -55, 0], ['clinic', -128, -20, 0], ['depot', 124, -30, 0], ['cabin', -140, 72, 0.35], ['cabin', 142, 74, -0.35], ['tank', -58, -150, 0]];
const CL_CIVS = ['Maren', 'Ezra', 'Linnea', 'Hal', 'Sefa', 'Wren', 'Old Pim', 'Cato', 'Beatrix', 'Teodor', 'Agnes', 'Ottilie'];
// where the civilians shelter: in the lee of the blockhouse, on both sides of it
const CL_SHELTER = Array.from({ length: 12 }, (_, i) => [(i % 2 ? 1 : -1) * (52 + ((i >> 1) % 2) * 13), -88 + (i >> 2) * 22 + ((i >> 1) % 2) * 9]);
// truck runs: up from the start line to the staging point, into the yard and round to park facing the gate, and out
const CL_STAGE = [[[895, 2100], [905, 1850], [896, 1660]], [[905, 2150], [905, 1900], [900, 1770]]];
const CL_IN = [[[902, 1380], [900, 1185], [900, 1050], [900, 965], [902, 890], [880, 830], [846, 818], [824, 850], [836, 905]],
  [[902, 1380], [900, 1185], [900, 1050], [900, 965], [898, 890], [920, 830], [954, 818], [976, 850], [964, 905]]];
const CL_OUT = [[[852, 950], [900, 990], [900, 1185], [902, 1380], [893, 1600], [905, 1850], [895, 2100], [910, 2350], [888, 2600], [900, 2830]],
  [[948, 950], [900, 995], [900, 1185], [902, 1380], [893, 1600], [905, 1850], [895, 2100], [910, 2350], [888, 2600], [900, 2830]]];
const CL_BOARD = 5.5;   // seconds a truck takes to get one more person up over the tailgate
const CL_HOLEA = Math.PI + 0.35;   // where the west band pulls the stockade down during the hold
const CL_AMB = [{ x: 770, y: 2070 }, { x: 1040, y: 2330 }];   // where the ambushes lie up on the road out
const CL_HUTS = (() => {
  const o = [], rnd = mulberry32(2121), F = CL.F, ok = (x, y, r) => !o.some(([px, py]) => hyp(px - x, py - y) < r);
  // the belt camps between the siege line and the stockade: west, east, and either side of the road
  for (const [a0, n] of [[Math.PI, 5], [0, 5], [Math.PI / 2 - 0.55, 3], [Math.PI / 2 + 0.55, 3]]) for (let i = 0, k = 0; i < 40 && k < n; i++) {
    const a = a0 + (rnd() * 0.84 - 0.42) * (n > 3 ? 1 : 0.5), r = 300 + rnd() * 40, x = F.x + Math.cos(a) * r, y = F.y + Math.sin(a) * r;
    if (Math.abs(x - F.x) < 90 && y > F.y) continue; if (ok(x, y, 44)) { o.push([x, y]); k++; }
  }
  // the camps on the road south, and the war camp across the ford
  for (const [P, n, rx, ry] of [[CL.CAMPW, 6, 120, 80], [CL.CAMPE, 6, 120, 80], [CL.NCAMP, 7, 230, 50]]) for (let i = 0, k = 0; i < 50 && k < n; i++) {
    const x = P.x + (rnd() * 2 - 1) * rx, y = P.y + (rnd() * 2 - 1) * ry;
    if (Math.abs(x - 900) < 60) continue; if (ok(x, y, 46)) { o.push([x, y]); k++; }
  }
  return o;
})();
Object.assign(HAB_T, { clblock: { r: 40, hp: 2600, name: 'blockhouse' } });
const clIn = (x, y, R) => hyp(x - CL.F.x, y - CL.F.y) < R;
// our own units (never the allies) within r of a point
const clOurs = (P, r) => G.ents.some(e => isOurs(e) && hyp(e.x - P.x, e.y - P.y) < r);
MISSIONS.column = {
  id: 'column', type: 'Relief',
  title: () => 'Relief column',
  lede: () => 'Kell\'s Ford is a Colonial Authority settlement at a river crossing: a log-and-plate blockhouse, a scrap stockade, a clinic and a depot. An Oskai host has had it under siege for nine days, with camps on the road, a ring of stakes and brush walls round the town, archers behind wicker screens and a Thornback pen. Twenty people are left inside: eight militia, and twelve wounded, children and old folk. The Authority is sending a relief column, Captain Whitlock with three sections of the Fourth Colonial Rifles, an APC, a mortar section and two trucks, and we go with it. They fight on their own; you command our people. Break the camps on the road, break through the siege line, link up with the defenders, hold the gap while the trucks load, and get the trucks out.',
  objectives: () => ['Form up with the relief column', 'Break the siege camps on the road', 'Break through the siege line', 'Link up with Kell\'s Ford', 'Hold the gap while the trucks load', 'Get the trucks out'],
  vars: () => ({ SITE: 'Kell\'s Ford' }),
  lines: {
    start: [['PELL', 'Scrapline, Pell. Kell\'s Ford has been under siege for nine days, and its radio went quiet this morning. The Authority is sending a relief column, and you are going with it.'], ['ALLY', 'Captain Whitlock, Fourth Colonial Rifles. Three sections, a mortar and two empty trucks. Form on my line and we go up the road together.'], ['VOSS', '...anyone on this channel, this is Kell\'s Ford. We are still here. Nine clips left and the well is still sweet.']],
    o1: [['ALLY', 'Column, advance. Hold on, Kell\'s Ford, the column is coming.'], ['VOSS', 'Whitlock? Is that you? Tell me that is you.'], ['ALLY', 'It is me, Hanne. Keep your heads down a little longer.']],
    volley: [['BATTERY', 'Rounds on the way.'], ['BATTERY', 'Splash, over.'], ['BATTERY', 'Mortars firing.']],
    walkFire: [['BATTERY', 'Walking the fire up the road ahead of you. Stay behind it.']],
    o2: [['ALLY', 'The camps are broken. Next is their siege line, and they have barred the road with a gate of logs.'], ['VOSS', 'We can hear your guns from here. Everybody in the blockhouse is cheering.'], ['{S}', 'Stakes, brush, archers on platforms. They have been busy.']],
    gateVolley: [['ALLY', 'Mortars, the gate on the road. Fire for effect.'], ['BATTERY', 'Road gate, fire for effect. Rounds on the way.']],
    checkFire: [['BATTERY', 'Check fire, check fire. Your people are on the gate.']],
    dry: [['BATTERY', 'That is the last of the bombs. Mortars are dry.'], ['ALLY', 'Mortars are out. Scrapline, finish that gate.']],
    wrongHole: [['ALLY', 'That is a hole, but my trucks need the road. Get the road gate down.']],
    o3: [['ALLY', 'The gate is down! Through, through! Kell\'s Ford, the column is coming!'], ['VOSS', 'We see you! Mind the ditch on your left, they dug it last week.'], ['{S}', 'They are coming out of the ring at us!']],
    contested: [['VOSS', 'They are thick round our gate. Clear them off and we open up.'], ['ALLY', 'Clear the ground in front of their gate!']],
    o4: [['VOSS', 'Open the gate! Constable Voss, Kell\'s Ford. Nine days. I could kiss your walker.'], ['ALLY', 'Trucks, up the road and in. Load them fast, we are not stopping for tea.'], ['VOSS', 'Wounded first, then the families. The militia walks.']],
    truckIn: [['CLTRUCK', 'Truck One coming through the gate. Mind your feet.']],
    board: [['VOSS', '{NAME} is aboard.'], ['VOSS', 'Up you go, {NAME}. Hold on to something.'], ['CLTRUCK', 'Another one in the back. Squeeze up.'], ['{S}', 'That is another one on the truck.']],
    horns: [['VOSS', 'Horns across the river! They are coming over the ford!'], ['{S}', 'Movement at the ford. A lot of it.']],
    waveW: [['ALLY', 'Contact west! They are coming along the siege line!'], ['{S}', 'More of them, west side!']],
    waveE: [['{S}', 'Thornback, east side!'], ['ALLY', 'Beast on the east flank! APC, get on it!']],
    waveN: [['VOSS', 'Another lot over the ford! How many of them are there?'], ['{S}', 'North side again!']],
    truckHit: [['CLTRUCK', 'They are on the truck!'], ['CLTRUCK', 'Spears through the canvas! Get them off us!'], ['VOSS', 'They are going for the trucks!']],
    truckLow: [['CLTRUCK', 'Engine is smoking! I have people in the back!']],
    truckStop: [['CLTRUCK', 'Natives on the road! I am stopping!'], ['CLTRUCK', 'Road is blocked, I am stopping!']],
    truckWait: [['CLTRUCK', 'Where is my escort? I am not driving out there alone.']],
    truckDown: [['ALLY', '{T} is burning! Get those people out!'], ['VOSS', '{T}! No, no, no.']],
    bail: [['VOSS', 'They got out of the truck. They are on foot now. Get them down the road!']],
    civDown: [['VOSS', 'They got {NAME}.'], ['VOSS', '{NAME} is down. Oh no.']],
    milDown: [['VOSS', 'They got one of mine.'], ['VOSS', 'Militia down!']],
    habHit: [['VOSS', 'They are on the {HAB}!'], ['VOSS', 'Get them off the {HAB}!']],
    habLost: [['VOSS', 'The {HAB} is burning. Nine days we kept it standing.']],
    hole: [['VOSS', 'They pulled the west wall down with ropes! They are in the yard!'], ['{S}', 'West side of the stockade is down! They are inside!']],
    wallDown: [['VOSS', 'They are through the stockade on the {DIR} side!']],
    o5: [['ALLY', 'Everyone is aboard. Trucks, go. Column, fall in round them.'], ['VOSS', 'Last one out shuts the gate. That is me. Feels strange.'], ['CLTRUCK', 'Rolling. Nobody gets in front of me.']],
    ambush: [['{S}', 'Ambush! In the brush by the road!'], ['ALLY', 'Ambush, ambush! Both sides of the road!'], ['CLTRUCK', 'They are in the trees! They were waiting for us!']],
    chase: [['{S}', 'They are coming after the trucks!'], ['ALLY', 'They want the trucks. Keep them off!']],
    truckOut: [['CLTRUCK', '{T} is clear of the valley. Forty minutes to Fort Ambry.'], ['CLTRUCK', '{T} is out. Everyone in the back is still breathing.']],
    allyDown: [['ALLY', 'Man down!'], ['ALLY', 'Casualty! Keep moving!'], ['ALLY', 'We lost one. Push on.']],
    allyVehDown: [['ALLY', 'We lost {SQ}! The crew is out.']],
    win: [['ALLY', 'Column is clear. Kell\'s Ford is relieved. Thank your people for me, Scrapline.'], ['VOSS', 'Nine days. I am going to sleep for a week.'], ['PELL', 'The Authority pays for every head on those trucks. I am told that is generous.']],
    lose: [['ALLY', 'It is over. Fall back to the start line, everybody back!'], ['PELL', 'Kell\'s Ford is lost. Pull your people out.']],
    ambient: [['ALLY', 'Keep the trucks in the middle. Nobody gets ahead of the trucks.'], ['VOSS', 'We ate the seed corn on day six. Do not tell the Authority.'], ['{S}', 'Feels good to be the cavalry for once.'], ['MULE', 'Big guns behind me and a truck to look after. I could get used to it.'], ['BATTERY', 'Mortars standing by.'], ['CLTRUCK', 'Engine is warm. Just say when.']],
  },
  map() {
    const F = CL.F, obst = [...CL_HUTS.map(([x, y]) => [x, y, 17]), [CL.LANDER.x, CL.LANDER.y, 50], [CL.HQ.x, CL.HQ.y, 34]];
    return { w: 1800, h: 2800, seed: 2121, treeN: 300, brushN: 70,
      clear: [[CL.DZ.x, CL.DZ.y, 250, 'soil'], [900, 2340, 330, 'soil'], [CL.CAMPW.x, CL.CAMPW.y, 190, 'camp'], [CL.CAMPE.x, CL.CAMPE.y, 190, 'camp'], [CL.PEN.x, CL.PEN.y, 110, 'small'], [CL.PICKET.x, CL.PICKET.y, 120, 'soil'],
        [F.x, F.y, CL.RO + 70, 'camp'], [CL.NCAMP.x, CL.NCAMP.y, 260, 'camp'], [900, 1400, 200, 'soil']],
      roads: [{ pts: CL_ROAD, w: 34 }, { pts: CL_NROAD, w: 28 }],
      trails: [[[905, 1700], [780, 1720], [640, 1730]], [[900, 1650], [1040, 1650], [1170, 1650]], [[1170, 1650], [1300, 1580], [1410, 1520]], [[900, 1800], [700, 1900], [520, 2050]]],
      streams: [{ pts: CL_RIVER, w: 120, fords: [[CL.FORD.x, CL.FORD.y]] }],
      brushF: [[520, 2240, 56], [1280, 2240, 56], [770, 2070, 54], [1040, 2330, 54], [1110, 2020, 46], [430, 1600, 50], [1420, 1780, 46], [330, 1100, 50], [1480, 1120, 50], [560, 470, 44], [1250, 470, 44]],
      noTree: (x, y, r) => clIn(x, y, CL.RO + 70 + r) || (y < 330 && y > 200),
      obst, block: obst.filter(o => o[2] < 60).map(([x, y, r]) => [x, y, r * 0.9]),
      paint(g) { clPaint(g); } };
  },
  setup() {
    const F = CL.F, ms = G.ms = { trucks: [], civs: [], shells: [], tube: [-9, -9], volT: 4, walk: 0, volleys: 0, gateShots: 0, checkSaid: false, drySaid: false, holeSaid: false,
      link: 0, contested: false, boardT: [-99, -99], boarded: 0, saved: 0, walkers: [], waves: {}, hitT: -99, habT: -99, milT: -99, boardSaid: -99, outSaid: false, steerT: 0 };
    SPEAKERS.ALLY = { tag: 'CAPT. WHITLOCK', c: '#9fb4c2' };
    opsStart(CL.DZ);
    // the siege line: stakes and logs all round the town from bank to bank, with a gate across the road and sally gates
    // east and west. The river side was never walled ('buried' segments: nothing there, but routes still go round by the gates,
    // so an order to the road gate walks straight at it instead of off round the north end of the ring).
    this.siege = addRing({ cx: F.x, cy: F.y, R: CL.RO, team: 'n', style: 'vahlen', gates: [Math.PI / 2, 0, Math.PI], buried: s => s.y < 400 });
    this.rgate = this.siege.segs.find(s => s.gate && s.y > F.y);
    // Kell's Ford's own stockade: scrap panels on posts, patched for nine days
    this.stock = addRing({ cx: F.x, cy: F.y, R: CL.RS, team: 'p', style: 'scrap', gates: [Math.PI / 2], hpMul: 0.9 });
    this.sgate = this.stock.segs.find(s => s.gate);
    ms.habs = CL_HABS.map(([t, dx, dy, a]) => addHab(t, F.x + dx, F.y + dy, a));
    ms.block = ms.habs[0];
    G.groups.towers = { breakAt: 0, fleeTo: 'edge', label: 'towers', n0: 0, broken: false };
    for (const a of [Math.PI / 2 - 0.36, Math.PI / 2 + 0.36, Math.PI / 2 - 0.82, Math.PI / 2 + 0.82, Math.PI / 2 - 1.3, Math.PI / 2 + 1.3]) addTower(F.x + Math.cos(a) * CL.RO, F.y + Math.sin(a) * CL.RO, 'towers');
    const rnd = mulberry32(21), near = (P, n, kinds, r0, r1, ex) => Array.from({ length: n }, (_, i) => { const a = rnd() * TAU, r = r0 + rnd() * (r1 - r0); return [kinds[i % kinds.length], P.x + Math.cos(a) * r, P.y + Math.sin(a) * r * 0.8, ex]; });
    const arc = (a0, da, n, kinds, r0, r1) => Array.from({ length: n }, (_, i) => { const a = a0 + (n > 1 ? i / (n - 1) - 0.5 : 0) * 2 * da, r = r0 + rnd() * (r1 - r0), k = kinds[i % kinds.length]; return [k, F.x + Math.cos(a) * r, F.y + Math.sin(a) * r, k === 'archer' ? { keep: this.siege } : undefined]; });
    // the road: a picket, two camps and the Thornback pen
    group('picket', { breakAt: 0.3, label: 'picket' }, near(CL.PICKET, 4, ['spear', 'spear', 'archer'], 10, 60));
    group('campW', { breakAt: 0.3, label: 'siege camp' }, near(CL.CAMPW, 11, ['spear', 'spear', 'archer'], 20, 120));
    group('campE', { breakAt: 0.3, label: 'siege camp' }, near(CL.CAMPE, 11, ['spear', 'spear', 'archer'], 20, 120));
    group('pen', { breakAt: 0, label: 'Thornback pen' }, [['beast', CL.PEN.x, CL.PEN.y], ['spear', CL.PEN.x - 70, CL.PEN.y + 40], ['spear', CL.PEN.x - 50, CL.PEN.y + 70]]);
    // the siege belt, inside the line, facing the stockade: quiet until the line is broken (or someone shoots at them)
    group('beltS', { breakAt: 0.25, label: 'siege line' }, arc(Math.PI / 2, 0.55, 10, ['spear', 'spear', 'archer'], 365, 398));
    group('beltW', { breakAt: 0.25, label: 'siege line' }, arc(Math.PI, 0.5, 8, ['spear', 'spear', 'spear', 'archer'], 365, 398));
    group('beltE', { breakAt: 0.25, label: 'siege line' }, arc(0, 0.5, 8, ['spear', 'spear', 'spear', 'archer'], 365, 398));
    // the war camp across the ford
    group('ncamp', { breakAt: 0.3, label: 'war camp', drums: true }, near(CL.NCAMP, 10, ['spear', 'spear', 'archer'], 20, 170));
    // the belt is dug in: it does not move until the line is broken, someone walks up to it, or it gets hurt
    for (const e of G.ents) if (e.team === 'n' && (e.group || '').startsWith('belt') && !e.perch) { e.face = Math.atan2(F.y - e.y, F.x - e.x); e.parked = true; e.clDug = true; }
    // Kell's Ford: twelve civilians in the lee of the blockhouse, eight militia on what is left of their ammunition
    ms.civs = CL_CIVS.map((name, i) => { const p = CL_SHELTER[i]; return add({ team: 'p', kind: 'crew', name, x: F.x + p[0], y: F.y + p[1], r: 6, hp: i % 4 === 1 ? 28 : 40, maxHp: 45, face: rr(0, TAU), sight: 110, post: { x: F.x + p[0], y: F.y + p[1] }, work: rr(0, 3), civ: true, truck: i % 2, col: ['#6f7d4e', '#7a6a4e', '#5d6e7a', '#8a5a4a'][i % 4] }); });
    ms.civ0 = ms.civs.length;
    const mil = (key, name, lead, x, y, face) => { const sq = spawnAllySquad({ key, name, lead, x, y, uni: 'militia', color: '#cdb98a', hp: 40, face }); sq.hold = true; sq.kf = true; allyGoal(sq, x, y, 'hold', 24); return sq; };
    ms.mil = [mil('KFGATE', 'Gate watch', 'Haskell', F.x, F.y + 165, Math.PI / 2), mil('KFNORTH', 'North wall', 'Ingrid', F.x + 10, F.y - 168, -Math.PI / 2)];
    // the relief column on the start line, the trucks behind it
    const A = (name, x, y, o) => spawnAllySquad(Object.assign({ name, x, y, color: '#9fb4c2', uni: 'colonial', hp: 55 }, o || {}));
    this.rifles = [A('Rifles 1', 760, 2330), A('Rifles 2', 1040, 2330), A('Rifles 3', 900, 2300)];
    this.guns = A('Rifles Guns', 900, 2380, { weapon: 'allymg' });
    this.apc = spawnAllyVehicle({ name: 'Dogged', x: 900, y: 2230, paint: '#9fb4c2' });
    this.col0 = this.rifles.length * 4 + 4 + 1;
    // behind the stockade nobody outside can see who is where: until the gate opens, the town is hidden from the Oskai
    for (const x of [...ms.civs, ...ms.habs, ...ms.mil.flatMap(q => q.members)]) x.hidden = true;
    ms.trucks = [['Truck One', 868, 2420], ['Truck Two', 936, 2480]].map(([name, x, y], k) => addStruct({ kind: 'hauler', type: 'cltruck', name, k, x, y, r: 22, a: -Math.PI / 2, hp: 1200, maxHp: 1200, sight: 150,
      path: CL_STAGE[k], wi: 0, driving: false, go: false, state: 'idle', speed: 0, wheel: 0, arrived: false, pax: 0, paxN: [], out: false, slow: false }));
    exploreCircle(F.x, F.y, 250);
  },
  start() { for (const l of this.lines.start) sayLine(l, 2); },
  // wake a dug-in part of the siege belt and send it at a point
  wake(gid, x, y) { for (const n of G.ents) if (n.group === gid && n.clDug) { n.clDug = false; n.parked = false; } alertGroup(gid, x, y); },
  // a dug-in group wakes when one of its own is hurt, or when one of ours or the column's walks up to it
  checkBelt() {
    for (const gid of ['beltS', 'beltW', 'beltE']) {
      const mem = G.ents.filter(n => n.group === gid && n.clDug && !n.dead); if (!mem.length) continue;
      const hurt = mem.some(n => n.hp < n.maxHp), close = mem.find(n => G.ents.some(e => e.team === 'p' && !e.dead && !e.hidden && (e.kind === 'soldier' || e.kind === 'mech' || e.kind === 'veh' || e.kind === 'pony') && hyp(e.x - n.x, e.y - n.y) < 200));
      if (hurt || close) { const c = close || mem[0]; this.wake(gid, c.x + rr(-40, 40), c.y + rr(-40, 40)); }
    }
  },
  // ---------- counts ----------
  campsLeft() { return G.ents.filter(e => isFoe(e) && !clIn(e.x, e.y, CL.RO + 40) && e.y > 1250 && e.group !== 'ncamp').length; },
  gateFoes() { return G.ents.filter(e => isFoe(e) && hyp(e.x - CL.LINK.x, e.y - CL.LINK.y) < 170); },
  civsLeft() { return G.ms.civs.filter(c => !c.dead).length; },
  milAlive() { return G.ms.mil.reduce((a, q) => a + q.members.filter(s => !s.dead).length, 0); },
  colLost() { return [...this.rifles, this.guns, this.apc].reduce((a, q) => a + q.members.filter(s => s.dead).length, 0); },
  liveTrucks() { return G.ms.trucks.filter(t => !t.dead && !t.out); },
  paxAboard() { return this.liveTrucks().reduce((a, t) => a + t.pax, 0); },
  // ---------- the mortar section ----------
  volley(targets, o) {
    const ms = G.ms; o = o || {};
    targets.forEach((t, i) => { const sp = o.spread ?? 24; ms.shells.push({ x: t.x + rr(-sp, sp), y: t.y + rr(-sp, sp), at: G.t + 2.4 + i * 0.4 + rr(0, 0.2), R: o.R || 44, D: o.D || 100, W: o.W || 1.6, marked: false }); ms.tube[i % 2] = G.t + i * 0.4; });
    for (const [x, y] of CL_MORTARS) sfx('boom', 0.25, x, y);
    ms.volleys++;
  },
  updShells() {
    const ms = G.ms;
    for (const s of ms.shells) {
      if (!s.marked && G.t >= s.at - 1.1) { s.marked = true; fx({ type: 'mark', x: s.x, y: s.y, c: 'rocket', life: 1.1 }); }
      if (G.t >= s.at) { s.done = true; explode(s.x, s.y, s.R, s.D, s.W); scorch(s.x, s.y, s.R * 0.6); }
    }
    ms.shells = ms.shells.filter(s => !s.done);
  },
  // nobody of ours, the column's or the town's within r of a point (the mortars never fire close to friends)
  safe(P, r) { return !G.ents.some(e => e.team === 'p' && !e.dead && !e.fixed && hyp(e.x - P.x, e.y - P.y) < r) && !G.ms.trucks.some(t => !t.dead && hyp(t.x - P.x, t.y - P.y) < r); },
  // ---------- the trucks ----------
  drive(h, dt) {
    if (h.dead || h.out) return;
    if (!h.go || h.arrived) { h.speed = Math.max(0, h.speed - 40 * dt); return; }
    const ms = G.ms, wp = h.path[h.wi];
    const threat = G.ents.some(e => isFoe(e) && hitDist(h, e.x, e.y) < 60);
    const escort = h.free || G.ents.some(e => (e.kind === 'soldier' || e.kind === 'mech' || e.kind === 'pony' || e.kind === 'veh') && !e.dead && !e.downed && hyp(e.x - h.x, e.y - h.y) < 240);
    const queue = ms.trucks.some(o => o !== h && !o.dead && !o.out && !o.arrived && hyp(o.x - h.x, o.y - h.y) < 92 && Math.cos(Math.atan2(o.y - h.y, o.x - h.x) - h.a) > 0.5 && o.k < h.k);
    const st = threat ? 'threat' : !escort ? 'waiting' : queue ? 'queue' : 'moving';
    if (st !== h.state) { const prev = h.state; h.state = st; this.onTruck(h, st, prev); }
    const want = Math.atan2(wp[1] - h.y, wp[0] - h.x), off = Math.abs(angDiff(h.a, want));
    // on the way out the trucks keep to the pace of the riflemen walking beside them
    const walkers = G.obj === 5 && !G.ents.some(e => e.kind === 'soldier' && !e.dead && e.squad && e.squad.ally && !e.squad.kf && hyp(e.x - h.x, e.y - h.y) < 170);
    const vmax = (h.slow ? 20 : 32) * (off > 1 ? 0.35 : off > 0.5 ? 0.7 : 1) * (walkers ? 0.6 : 1);
    const target = st === 'moving' ? vmax * terrainSpeed(h) : 0;
    h.speed += clamp(target - h.speed, -40 * dt, 12 * dt);
    if (h.speed > 0.1) {
      h.a = turnTo(h.a, want, (h.slow ? 1.5 : 0.9) * dt);
      h.x += Math.cos(h.a) * h.speed * dt; h.y += Math.sin(h.a) * h.speed * dt; h.wheel += h.speed * dt;
    }
    if (hyp(wp[0] - h.x, wp[1] - h.y) < 16) { h.wi++; if (h.wi >= h.path.length) { h.arrived = true; } }
    if (h.wi >= 4 && G.obj === 4) h.slow = true;
  },
  run(h, path, free) { h.path = path; h.wi = 0; h.go = true; h.arrived = false; h.slow = false; h.free = !!free; },
  onTruck(h, st, prev) {
    const ms = G.ms;
    if (st === 'threat' && G.t - (ms.stopT || -99) > 20) { ms.stopT = G.t; sayKey('truckStop', {}, 2); }
    if (st === 'waiting' && prev === 'moving' && G.t - (ms.waitT || -99) > 30) { ms.waitT = G.t; sayKey('truckWait', {}, 1); }
  },
  tailgate(h) { return { x: h.x - Math.cos(h.a) * 42, y: h.y - Math.sin(h.a) * 42 }; },
  // people out of a burning truck: they get down and go on foot
  bail(h) {
    const ms = G.ms; if (!h.pax) return;
    const names = h.paxN.splice(0), live = this.liveTrucks();
    names.forEach((name, i) => {
      const c = add({ team: 'p', kind: 'crew', name, x: h.x + rr(-24, 24), y: h.y + rr(-24, 24), r: 6, hp: 22, maxHp: 45, face: rr(0, TAU), sight: 110, post: { x: h.x, y: h.y }, work: 0, civ: true, truck: live.length ? live[0].k : 0, col: ['#6f7d4e', '#7a6a4e', '#5d6e7a', '#8a5a4a'][i % 4] });
      ms.civs.push(c); if (G.obj >= 5) ms.walkers.push(c);
    });
    ms.boarded -= h.pax; h.pax = 0;
    sayKey('bail', {}, 2);
  },
  // the civilians: shelter until the trucks are parked, then walk to their truck's tailgate and get helped up, one at a time
  civStep(dt) {
    const ms = G.ms, F = CL.F, live = this.liveTrucks();
    ms.civs.forEach((c, i) => {
      if (c.dead) return;
      if (ms.walkers.includes(c)) {
        if (hyp(c.x - CL.EXIT.x, c.y - CL.EXIT.y) < 130) { c.dead = true; c.boarded = true; ms.saved++; return; }
        const f = nearestFriend(c); if (!f) return;
        const a = i * 1.7, d = hyp(f.x - c.x, f.y - c.y);
        c.post = d > 40 ? { x: f.x + Math.cos(a) * 22, y: f.y + Math.sin(a) * 22 } : { x: c.x, y: c.y };
        return;
      }
      let h = ms.trucks[c.truck]; if (!h || h.dead) { h = live[0]; if (h) c.truck = h.k; }
      if (G.obj !== 4 || !h || !h.arrived) { const p = CL_SHELTER[i % CL_SHELTER.length]; c.post = { x: F.x + p[0], y: F.y + p[1] }; return; }
      const tg = this.tailgate(h), q = ms.civs.filter(o => !o.dead && o.truck === h.k && !ms.walkers.includes(o)).indexOf(c);
      const back = { x: tg.x - Math.cos(h.a) * q * 13 + (q % 2 ? 6 : -6), y: tg.y - Math.sin(h.a) * q * 13 };
      c.post = q === 0 ? tg : back;
      const hot = G.ents.some(e => isFoe(e) && hyp(e.x - h.x, e.y - h.y) < 80);
      if (q === 0 && hyp(c.x - tg.x, c.y - tg.y) < 20 && !hot && G.t - ms.boardT[h.k] > CL_BOARD) {
        ms.boardT[h.k] = G.t; c.dead = true; c.boarded = true; h.pax++; h.paxN.push(c.name); ms.boarded++;
        if (G.t - ms.boardSaid > 14) { ms.boardSaid = G.t; sayKey('board', { NAME: c.name }, 1); }
      }
    });
  },
  // ---------- the column ----------
  // allies go through a hole in a ring when their goal is on the other side of it
  via(sq, x, y, mode, r) {
    if (!alive(sq)) return;
    const c = squadCenter(sq);
    for (const rg of [this.siege, this.stock]) {
      const inC = hyp(c.x - rg.cx, c.y - rg.cy) < rg.R, inG = hyp(x - rg.cx, y - rg.cy) < rg.R;
      if (inC === inG) continue;
      let gap = null, gd = 1e9; for (const s of rg.segs) if ((s.dead && !s.buried) || (s.gate && rg.team === 'p')) { const d = hyp(s.x - c.x, s.y - c.y) + Math.abs(s.y - (rg.cy + rg.R)) * 0.6; if (d < gd) { gd = d; gap = s; } }
      if (!gap) { allyGoal(sq, rg.cx, rg.cy + rg.R + 110, 'push', 70); return; }
      const dx = (gap.x - rg.cx) / rg.R, dy = (gap.y - rg.cy) / rg.R;
      const outP = { x: gap.x + dx * 70, y: gap.y + dy * 70 }, inP = { x: gap.x - dx * 80, y: gap.y - dy * 80 };
      const from = inC ? inP : outP, to = inC ? outP : inP;
      if (hyp(c.x - from.x, c.y - from.y) > 60) allyGoal(sq, from.x, from.y, 'push', 40);
      else allyGoal(sq, to.x, to.y, 'push', 30);
      return;
    }
    allyGoal(sq, x, y, mode || 'push', r || 60);
  },
  steer() {
    const o = G.obj, R = this.rifles, gun = this.guns, apc = this.apc, ms = G.ms, set = (sq, x, y, m, r) => this.via(sq, x, y, m, r);
    if (o === 0) { R.forEach((q, i) => set(q, [760, 1040, 900][i], [2280, 2280, 2250][i], 'hold', 50)); set(gun, 900, 2330, 'hold'); set(apc, 900, 2200, 'hold'); }
    else if (o === 1) {
      const pen = G.ents.some(e => e.group === 'pen' && isFoe(e));
      set(R[0], CL.CAMPW.x, CL.CAMPW.y + 40, 'push', 80); set(R[1], CL.CAMPE.x, CL.CAMPE.y + 40, 'push', 80); set(R[2], 900, 1820, 'push', 70); set(gun, 900, 1950, 'push');
      set(apc, pen ? CL.PEN.x - 60 : 900, pen ? CL.PEN.y + 70 : 1760, 'push', 60);
    } else if (o === 2) { R.forEach((q, i) => set(q, [770, 1030, 900][i], [1340, 1340, 1380][i], 'hold', 50)); set(gun, 900, 1430, 'hold'); set(apc, 900, 1320, 'hold'); }   // they hold short of the gate so the mortars can work
    else if (o === 3) { R.forEach((q, i) => set(q, [790, 1010, 900][i], [1090, 1090, 1110][i], 'push', 50)); set(gun, 900, 1220, 'push'); set(apc, 900, 1290, 'push'); }
    else if (o === 4) { R.forEach((q, i) => set(q, [795, 1005, 900][i], [1080, 1080, 1240][i], 'hold', 40)); set(gun, 900, 1110, 'hold', 40); set(apc, 900, 1320, 'hold'); }
    else {
      const live = this.liveTrucks();
      if (live.length) {
        const L = live.reduce((a, t) => t.y > a.y ? t : a), T = live.reduce((a, t) => t.y < a.y ? t : a);
        // the sections walk beside the trucks and shoot as they go; the APC (slower than a truck) brings up the rear
        set(R[0], L.x - 60, L.y + 30, 'hold', 40); set(R[1], L.x + 60, L.y + 30, 'hold', 40); set(R[2], T.x - 55, T.y - 60, 'hold', 40); set(gun, T.x + 55, T.y - 70, 'hold', 40); set(apc, T.x, T.y - 160, 'hold', 60);
        ms.mil.forEach((q, i) => set(q, T.x + (i ? 35 : -35), T.y - 115, 'hold', 40));
      } else { const P = CL.EXIT; [...R, gun, apc, ...ms.mil].forEach((q, i) => set(q, P.x + (i % 3 - 1) * 70, P.y - 120 - (i >> 1) * 40, 'push', 60)); }
    }
    if (o === 4) { allyGoal(ms.mil[0], CL.F.x - 45, CL.F.y + 150, 'hold', 30); allyGoal(ms.mil[1], CL.F.x + 10, CL.F.y - 168, 'hold', 30); }
  },
  // ---------- the run of the mission ----------
  update(dt) {
    const ms = G.ms, o = G.obj, F = CL.F;
    this.updShells();
    if ((ms.steerT -= dt) <= 0) { ms.steerT = 0.6; this.steer(); }
    for (const t of ms.trucks) this.drive(t, dt);
    this.civStep(dt);
    // nine days of fire arrows: the north end of the yard still smoulders
    if (Math.random() < dt * 1.2) smoke(F.x + 58 + rr(-14, 14), F.y - 158 + rr(-8, 8), 7, 20, '70,66,58');
    for (const h of ms.habs) if (!h.dead && h.hp < h.maxHp * 0.55 && Math.random() < dt * 2) smoke(h.x + rr(-h.r, h.r) * 0.6, h.y + rr(-h.r, h.r) * 0.6, 8, 22);
    for (const t of ms.trucks) if (!t.dead && !t.out && t.hp < t.maxHp * 0.4 && Math.random() < dt * 3) smoke(t.x + Math.cos(t.a) * 22, t.y + Math.sin(t.a) * 22, 5, 18, '50,50,46');
    if ((ms.beltT = (ms.beltT || 0) - dt) <= 0) { ms.beltT = 0.5; this.checkBelt(); }
    if (o === 0 && clOurs(CL.LINE, 170)) completeObj();
    if (o === 1) {
      ms.def = this.campsLeft();
      // the mortars walk their fire up the road ahead of the column, never onto our people
      if ((ms.volT -= dt) <= 0 && ms.walk < 3) {
        ms.volT = 13; const camps = [CL.PICKET, CL.CAMPW, CL.CAMPE].filter(P => this.safe(P, 240) && G.ents.some(e => isFoe(e) && hyp(e.x - P.x, e.y - P.y) < 140));
        if (camps.length) { const P = pick(camps); this.volley(Array.from({ length: 4 }, () => ({ x: P.x + rr(-80, 80), y: P.y + rr(-60, 60) })), { D: 60, R: 42, spread: 0 }); ms.walk++; if (ms.walk === 1) sayKey('walkFire', {}, 1); }
      }
      if (G.t - ms.o1T > 15 && ms.def <= 2) completeObj();
    }
    if (o === 2) {
      const g = this.rgate, el = G.t - ms.o2T;
      // the mortars: one volley on the towers by the road, then everything they have left on the gate. It is not quite enough.
      if (ms.volT > 0 && (ms.volT -= dt) <= 0) {
        if (ms.volleys < 99 && !ms.towerShot) { ms.towerShot = true; ms.volT = 11; const tw = G.ents.filter(e => e.kind === 'tower' && !e.dead && e.y > F.y + 200 && this.safe(e, 120)); if (tw.length) { this.volley(Array.from({ length: 4 }, () => pick(tw)), { D: 90, W: 1.5 }); sayKey('volley', {}, 1); } }
        else if (!g.dead && ms.gateShots < 2) {
          if (this.safe(g, 100)) { if (!ms.gateShots) sayKey('gateVolley', {}, 2); this.volley(Array(4).fill(g), { W: 1, D: 100, spread: 14 }); ms.gateShots++; ms.volT = 12; }
          else { if (!ms.checkSaid) { ms.checkSaid = true; sayKey('checkFire', {}, 2); } ms.volT = 6; ms.skip = (ms.skip || 0) + 1; if (ms.skip > 4) ms.gateShots = 2; }
        } else if (!ms.drySaid && !g.dead) { ms.drySaid = true; sayKey('dry', {}, 2); }
      }
      if (el > 3 && !ms.beltWoke && (g.hp < g.maxHp * 0.6 || el > 45)) { ms.beltWoke = true; this.wake('beltS', CL.RGATE.x, CL.RGATE.y + 120); }
      if (g.dead) completeObj();
    }
    if (o === 3) {
      ms.contested = this.gateFoes().length > 0;
      const on = clOurs(CL.LINK, 120);
      if (on && ms.contested && G.t - (ms.contT || -99) > 20) { ms.contT = G.t; sayKey('contested', {}, 2); }
      if (on && !ms.contested) ms.link = Math.min(1, ms.link + dt / 4);
      if (ms.link >= 1) completeObj();
    }
    if (o === 4) {
      const el = G.t - ms.o4T, W = ms.waves;
      if (!W.n1 && el > 6) { W.n1 = true; alertGroup('ncamp', F.x, F.y + 230); sfx('horn'); sayKey('horns', {}, 2); }
      if (!W.w && el > 24) { W.w = true; edgeWave(threatList(['spear', 'spear', 'spear', 'spear', 'spear', 'spear', 'archer', 'archer']), 'w4w', [[-20, 640], [-20, 720]], { x: F.x - 110, y: F.y - 40 }, 0); sayKey('waveW', {}, 2); }
      // the west band brings ropes and hooks: when it gets to the stockade it pulls a stretch of it down and comes into the yard
      if (W.w && !W.hole) { const s = ringAt(this.stock, CL_HOLEA); if (s.dead || el > 40 || G.ents.some(n => n.group === 'w4w' && !n.dead && hyp(n.x - s.x, n.y - s.y) < 150)) { W.hole = true; if (!s.dead) { this.holeSeg = s; killWall(s); sayKey('hole', {}, 3); } } }
      if (!W.e && el > 42) { W.e = true; edgeWave(['beast', 'beast', ...threatList(['spear', 'spear', 'spear', 'spear', 'archer', 'archer'])], 'w4e', [[1820, 1020], [1820, 1100]], { x: 900, y: 900 }, 0); sayKey('waveE', {}, 2); sfx('horn'); }
      if (!W.n2 && el > 62) { W.n2 = true; edgeWave(threatList(['spear', 'spear', 'spear', 'spear', 'spear', 'spear', 'archer', 'archer']), 'w4n', [[880, -20], [920, -20]], { x: 900, y: 900 }, 0); sayKey('waveN', {}, 2); }
      if (!ms.inSaid && ms.trucks.some(t => !t.dead && t.wi >= 3)) { ms.inSaid = true; sayKey('truckIn', {}, 1); }
      if (this.civsLeft() === 0 && ms.boarded > 0 && this.liveTrucks().every(t => t.arrived)) completeObj();
    }
    if (o === 5) {
      const el = G.t - ms.o5T, W = ms.waves;
      if (!W.c1 && el > 10) { W.c1 = true; edgeWave(threatList(['spear', 'spear', 'spear', 'spear', 'archer', 'archer']), 'w5w', [[-20, 1760], [-20, 1860]], { x: 900, y: 1800 }, 0); sayKey('chase', {}, 2); }
      if (!W.c2 && el > 22) { W.c2 = true; edgeWave(['beast', ...threatList(['spear', 'spear', 'spear'])], 'w5e', [[1820, 1940], [1820, 2020]], { x: 900, y: 2000 }, 0); sfx('horn'); }
      for (const gid of ['amb1', 'amb2']) {
        const mem = G.ents.filter(n => n.group === gid && n.clLie && !n.dead); if (!mem.length) continue;
        const near = mem.some(n => n.hp < n.maxHp || ms.trucks.some(t => !t.dead && !t.out && hyp(t.x - n.x, t.y - n.y) < 210) || G.ents.some(e => e.team === 'p' && !e.dead && (e.kind === 'soldier' || e.kind === 'mech' || e.kind === 'veh') && hyp(e.x - n.x, e.y - n.y) < 110));
        if (near) { const t = this.liveTrucks()[0] || CL.EXIT; for (const n of mem) { n.clLie = false; n.parked = false; } alertGroup(gid, t.x, t.y); sayKey('ambush', {}, 3); sfx('horn'); }
      }
      for (const t of ms.trucks) if (!t.dead && !t.out && t.y > CL.EXIT.y - 20) {
        t.out = true; t.dead = true; ms.saved += t.pax; ms.outN = (ms.outN || 0) + 1;
        sayKey('truckOut', { T: t.name }, 2);
      }
      const walking = ms.walkers.filter(c => !c.dead).length;
      if (!this.liveTrucks().length && !walking && ms.outN && !ms.endT) ms.endT = G.t + 2;
      if (ms.endT && G.t >= ms.endT) endGame(true);
    }
  },
  onObj(i) {
    const ms = G.ms; ms['o' + i + 'T'] = G.t; ms.volT = 3;
    sayKey('o' + i, {}, 2);
    if (i === 2) {
      // the trucks come up behind the column to the foot of the siege line
      ms.trucks.forEach(t => this.run(t, CL_STAGE[t.k], true));
    }
    if (i === 3) {
      // the ring is open: everything inside it wakes up and comes for the breach
      for (const gid of ['beltS', 'beltW', 'beltE']) this.wake(gid, CL.RGATE.x + rr(-60, 60), CL.RGATE.y - 40);
    }
    if (i === 4) {
      // Voss opens the gate; the militia stop counting rounds; the trucks come in
      const g = this.sgate;
      if (g && !g.dead) { g.dead = true; g.hp = 0; g.open = true; obstacles = obstacles.filter(o => o.wallE !== g); blockers = blockers.filter(o => o.ref !== g); }
      for (const q of ms.mil) q.hold = false;
      for (const x of [...ms.civs, ...ms.habs, ...ms.mil.flatMap(q => q.members)]) x.hidden = false;
      ms.trucks.forEach(t => { if (!t.dead) this.run(t, CL_IN[t.k], true); });
    }
    if (i === 5) {
      ms.trucks.forEach(t => { if (!t.dead) this.run(t, CL_OUT[t.k]); });
      for (const n of G.ents) if (isFoe(n) && (clIn(n.x, n.y, CL.RO + 200) || n.group === 'ncamp')) alertNative(n, CL.RGATE.x, CL.RGATE.y + 200);
      // two bands lying up in the brush beside the road out, waiting for the trucks
      const rnd = mulberry32(55), lie = (P, list) => list.map(k => [k, P.x + (rnd() * 2 - 1) * 40, P.y + (rnd() * 2 - 1) * 40]);
      group('amb1', { breakAt: 0.3, label: 'ambush' }, lie(CL_AMB[0], ['spear', 'spear', 'spear', 'spear', 'spear', 'archer', 'archer']));
      group('amb2', { breakAt: 0.3, label: 'ambush' }, lie(CL_AMB[1], ['spear', 'spear', 'spear', 'spear', 'archer']));
      spawnNative('beast', CL_AMB[1].x + 30, CL_AMB[1].y + 30, 'amb2'); G.groups.amb2.n0++;
      for (const n of G.ents) if ((n.group === 'amb1' || n.group === 'amb2') && !n.dead) { n.parked = true; n.clLie = true; n.face = Math.atan2(2000 - n.y, 900 - n.x); }
    }
  },
  onWallDown(e) {
    const ms = G.ms;
    if (e.ring === this.siege && e !== this.rgate && G.obj <= 2 && !ms.holeSaid) { ms.holeSaid = true; sayKey('wrongHole', {}, 2); }
    if (e.ring === this.stock && !e.open && e !== this.holeSeg && G.t - (ms.wallT || -99) > 20) { ms.wallT = G.t; sayKey('wallDown', { DIR: compass(e.am) }, 2); }
  },
  onHit(e) {
    const ms = G.ms;
    if (e.kind === 'hauler') {
      if (G.t - ms.hitT > 16) { ms.hitT = G.t; sayKey('truckHit', {}, 2); }
      if (!e.lowSaid && e.hp < e.maxHp * 0.35) { e.lowSaid = true; sayKey('truckLow', {}, 3); }
    } else if (e.kind === 'hab' && G.t - ms.habT > 18) { ms.habT = G.t; sayKey('habHit', { HAB: e.label }, 2); }
  },
  onStructLost(e) {
    if (e.kind === 'hab') { dropHab(e); sayKey('habLost', { HAB: e.label }, 2); }
    if (e.kind === 'hauler') { sayKey('truckDown', { T: e.name }, 3); this.bail(e); }
  },
  onCrewDown(c) { if (c.civ) sayKey('civDown', { NAME: c.name }, 2); },
  onAllyDown(e) { const ms = G.ms; if (e.squad && e.squad.kf && G.t - ms.milT > 15) { ms.milT = G.t; sayKey('milDown', {}, 2); } },
  marker() {
    const ms = G.ms, o = G.obj;
    const nearestFoe = (test, P) => { const f = G.mech && !G.mech.dead && !G.mech.absent ? G.mech : nearestFriend(P) || P; let b = null, bd = 1e9; for (const e of G.ents) if (isFoe(e) && test(e)) { const d = hyp(e.x - f.x, e.y - f.y); if (d < bd) { bd = d; b = e; } } return b; };
    if (o === 0) return { x: CL.LINE.x, y: CL.LINE.y, r: 120, label: 'START LINE' };
    if (o === 1) {
      if ((ms.def ?? 99) <= 6) { const b = nearestFoe(e => !clIn(e.x, e.y, CL.RO + 40) && e.y > 1250 && e.group !== 'ncamp', CL.CAMPW); if (b) return b.seen ? { x: b.x, y: b.y, r: 26, label: 'SIEGE CAMP' } : { x: b.x, y: b.y, r: 110, label: 'SIEGE CAMP', search: true }; }
      const P = [CL.PICKET, CL.CAMPW, CL.CAMPE, CL.PEN].map(P => [P, G.ents.filter(e => isFoe(e) && hyp(e.x - P.x, e.y - P.y) < 200).length]).sort((a, b) => b[1] - a[1])[0][0];
      return { x: P.x, y: P.y, r: 160, label: 'SIEGE CAMPS' };
    }
    if (o === 2) { const g = this.rgate; return { x: g.x, y: g.y, r: 70, label: 'ROAD GATE' }; }
    if (o === 3) { const b = nearestFoe(e => hyp(e.x - CL.LINK.x, e.y - CL.LINK.y) < 170, CL.LINK); if (b) return b.seen ? { x: b.x, y: b.y, r: 26, label: 'AT THE GATE' } : { x: b.x, y: b.y, r: 90, label: 'AT THE GATE', search: true }; return { x: CL.LINK.x, y: CL.LINK.y, r: 80, label: 'KELL\'S FORD', prog: ms.link || undefined }; }
    if (o === 4) { const b = nearestFoe(e => clIn(e.x, e.y, CL.RS - 10), CL.F); if (b) return { x: b.x, y: b.y, r: 28, label: 'IN THE YARD' }; return { x: CL.LINK.x, y: CL.LINK.y - 20, r: 110, label: 'THE GAP', prog: ms.boarded / Math.max(1, ms.civ0) }; }
    if (o === 5) {
      const live = this.liveTrucks();
      if (live.length) { const L = live.reduce((a, t) => t.y > a.y ? t : a); return { x: L.x, y: L.y, r: 60, label: 'TRUCKS' }; }
      const w = ms.walkers.find(c => !c.dead); if (w) return { x: w.x, y: w.y, r: 50, label: 'ON FOOT' };
      return { x: CL.EXIT.x, y: CL.EXIT.y - 60, r: 90, label: 'ROAD OUT' };
    }
    return null;
  },
  sub() {
    const ms = G.ms, o = G.obj, th = () => this.liveTrucks().map(t => Math.ceil(Math.max(0, t.hp) / t.maxHp * 100) + '%').join(' · ') || 'none';
    if (o === 1) return { f: clamp((ms.def ?? 0) / 30, 0, 1), txt: `${ms.def ?? '?'} left in the siege camps` };
    if (o === 2) { const g = this.rgate, p = Math.round(Math.max(0, g.hp) / g.maxHp * 100); return { f: Math.max(0, g.hp) / g.maxHp, txt: `road gate ${p}% · ${ms.drySaid ? 'mortars dry' : ms.gateShots ? 'mortars on the gate' : 'mortars ranging'}` }; }
    if (o === 3) { const n = this.gateFoes().length; return { f: ms.link, txt: n ? `${n} Oskai at the gate` : `link-up ${Math.round(ms.link * 100)}%` }; }
    if (o === 4) return { f: ms.boarded / Math.max(1, ms.civ0), txt: `${ms.boarded} of ${this.civsLeft() + ms.boarded} aboard · trucks ${th()}` };
    if (o === 5) return { f: this.liveTrucks().reduce((a, t) => a + Math.max(0, t.hp) / t.maxHp, 0) / 2, txt: `trucks ${th()} · ${this.paxAboard()} aboard · ${ms.saved} out` };
    return null;
  },
  fail() { const ms = G.ms; return ms.trucks.every(t => t.dead && !t.out) || (G.obj >= 1 && this.civsLeft() + this.paxAboard() + ms.saved === 0); },
  ledger(win) { const ms = G.ms; return [['Colonial Authority fee', win ? CTX.c.pay || 140000 : 0], ['Civilians brought out', win ? ms.saved * 6000 : 0], ['Defenders alive', win ? this.milAlive() * 4000 : 0]]; },
  endStat(ms) { return `<div><dt>Civilians out</dt><dd>${ms.saved || 0} of ${ms.civ0 || 12}</dd></div><div><dt>Defenders</dt><dd>${this.milAlive()} of 8</dd></div><div><dt>Colonial losses</dt><dd>${this.colLost()} of ${this.col0 || 17}</dd></div>`; },
  scout: () => [CL.CAMPW, CL.RGATE, CL.F],
  drawExtra() { clDrawLive(this); },
};

// ---------- the contract ----------
CINFO.column = c => ({ type: 'RELIEF · JOINT OP', cls: 'colony', title: 'Relief column', blurb: 'Kell\'s Ford, a Colonial settlement at a river crossing, has been under siege for nine days. The Authority is sending a relief column of troopers, an APC, a mortar section and two trucks, and wants us with it. Break the siege camps on the road, break through the siege line, link up with the defenders, hold the gap while the wounded and the families board, and get the trucks out.', pay: `${money(c.pay || 140000)} + 6,000 cr per civilian out + 4,000 cr per defender`, client: 'Colonial Authority', tier: 2 });
RESULTS.column = win => {
  const ms = G.ms || {}, m = MISSIONS.column, n = ms.saved || 0, d = ms.mil ? m.milAlive() : 0;
  return win ? { t: `Kell's Ford is relieved. ${n} of the 12 civilians came out on the trucks, with ${d} of the 8 militia walking beside them. Captain Whitlock says the Fourth Rifles owe Scrapline a drink.`, k: 'good' } : { t: 'The relief column turned back. Kell\'s Ford is still under siege, if anyone is left inside.', k: 'bad' };
};
OFFERS.push((add, U) => { if (!founded()) return; if (U || (SAVE.day >= 6 && Math.random() < 0.25)) add('column', { pay: 130000 + Math.min(50000, SAVE.day * 3000), today: true }); });

// ---------- art ----------
// the Colonial trucks: six-wheel Authority trucks with an open bed and benches, a canvas half-cover with a medic panel
const clDrawHauler0 = drawHauler;
drawHauler = function (h, wreck) { if (h.type === 'cltruck') clDrawTruck(h, wreck); else clDrawHauler0(h, wreck); };
function clDrawTruck(h, wreck) {
  const dn = wreck || h.dead;
  ctx.save(); ctx.translate(h.x, h.y); ctx.rotate(h.a || 0);
  ctx.fillStyle = 'rgba(0,0,0,.4)'; rrect(ctx, -34, -11, 76, 30, 6); ctx.fill();
  ctx.fillStyle = '#141412';
  for (const wx of [-26, -12, 22]) for (const s of [-1, 1]) { ctx.save(); ctx.translate(wx, s * 14); ctx.fillStyle = '#141412'; rrect(ctx, -6, -3.5, 12, 7, 2); ctx.fill(); ctx.fillStyle = 'rgba(80,80,74,.5)'; for (let k = -4; k < 6; k += 3) ctx.fillRect(k + ((h.wheel || 0) % 3), -3.5, 1, 7); ctx.restore(); }
  ctx.fillStyle = '#2c2d29'; rrect(ctx, -37, -12, 74, 24, 3); ctx.fill();
  // the bed
  ctx.fillStyle = dn ? '#24221e' : '#4b5154'; rrect(ctx, -38, -14, 48, 28, 2); ctx.fill();
  ctx.fillStyle = dn ? '#1c1a17' : '#3a3f42'; ctx.fillRect(-35, -11, 42, 22);
  ctx.strokeStyle = dn ? '#2e2a24' : '#5d6a70'; ctx.lineWidth = 2; ctx.strokeRect(-37, -13, 46, 26);
  if (!dn) {
    // benches along the sides, and whoever is aboard
    ctx.fillStyle = '#5a4a36'; ctx.fillRect(-34, -11, 30, 3.5); ctx.fillRect(-34, 7.5, 30, 3.5);
    const cols = ['#6f7d4e', '#7a6a4e', '#5d6e7a', '#8a5a4a'];
    for (let i = 0; i < Math.min(h.pax || 0, 12); i++) {
      const x = -30 + (i >> 1) * 5.2, y = (i % 2 ? 1 : -1) * 6.5;
      ctx.fillStyle = cols[i % 4]; ctx.beginPath(); ctx.ellipse(x, y, 2.6, 3.6, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#d6c8aa'; ctx.beginPath(); ctx.arc(x + 0.4, y * 0.86, 2, 0, TAU); ctx.fill();
    }
    // canvas over the front of the bed, on hoops, with the medic panel
    ctx.fillStyle = '#6c705c'; rrect(ctx, -6, -14, 16, 28, 2); ctx.fill();
    ctx.strokeStyle = 'rgba(30,32,26,.55)'; ctx.lineWidth = 1; for (const x of [-3, 2, 7]) { ctx.beginPath(); ctx.moveTo(x, -14); ctx.lineTo(x, 14); ctx.stroke(); }
    ctx.fillStyle = '#e2dccb'; ctx.fillRect(-2, -6, 10, 12); ctx.fillStyle = '#b8402f'; ctx.fillRect(1.8, -4.5, 2.4, 9); ctx.fillRect(-0.5, -1.2, 7, 2.4);
    // tailgate step
    ctx.fillStyle = '#2b2c28'; ctx.fillRect(-41, -8, 4, 16);
  } else { ctx.fillStyle = 'rgba(10,8,6,.55)'; ctx.beginPath(); ctx.ellipse(-12, 0, 20, 10, 0, 0, TAU); ctx.fill(); }
  // the cab: Authority blue-grey with a white band, a roof hatch and the truck's number
  ctx.fillStyle = dn ? '#26241f' : '#55626b'; rrect(ctx, 12, -13, 25, 26, 4); ctx.fill();
  if (!dn) {
    ctx.fillStyle = 'rgba(255,255,255,.1)'; ctx.fillRect(13, -12, 11, 24);
    ctx.fillStyle = '#d8d2bc'; ctx.fillRect(14, -13, 3, 26);
    ctx.fillStyle = '#16202a'; rrect(ctx, 30, -10, 6, 20, 2); ctx.fill();
    ctx.fillStyle = '#3d474e'; rrect(ctx, 19, -5, 8, 10, 2); ctx.fill();
    ctx.fillStyle = 'rgba(230,223,203,.8)'; ctx.font = '9px "Saira Stencil One", Impact, sans-serif'; ctx.textAlign = 'center'; ctx.save(); ctx.translate(23, 0); ctx.rotate(Math.PI / 2); ctx.fillText(h.k ? '2' : '1', 0, 3); ctx.restore();
    ctx.fillStyle = '#d8d0a0'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(37, s * 9, 1.5, 0, TAU); ctx.fill(); }
    // hazard lamps when it is stopped with people about
    if (h.go && h.state !== 'moving' && !h.arrived && Math.sin(G.t * 9) > 0) { ctx.fillStyle = 'rgba(240,170,60,.95)'; for (const [x, y] of [[36, -12], [36, 12], [-38, -13], [-38, 13]]) { ctx.beginPath(); ctx.arc(x, y, 2, 0, TAU); ctx.fill(); } }
  }
  ctx.restore();
}
// the blockhouse: a log lower storey, a plated upper storey with a pyramid roof, firing slits, a radio mast
function clDrawBlock(e, dead) {
  ctx.save(); ctx.rotate(e.a || 0);
  if (dead) { ruin(84, 84, 211); ctx.restore(); return; }
  ctx.fillStyle = 'rgba(0,0,0,.42)'; ctx.fillRect(-32, -30, 78, 78);
  // the log storey shows as a rim under the overhang, log ends at the corners
  ctx.fillStyle = '#3f3125'; ctx.fillRect(-40, -40, 80, 80);
  ctx.strokeStyle = 'rgba(20,14,8,.6)'; ctx.lineWidth = 1; for (let k = -38; k < 40; k += 5) { ctx.beginPath(); ctx.moveTo(k, -40); ctx.lineTo(k, -34); ctx.moveTo(k, 34); ctx.lineTo(k, 40); ctx.moveTo(-40, k); ctx.lineTo(-34, k); ctx.moveTo(34, k); ctx.lineTo(40, k); ctx.stroke(); }
  ctx.fillStyle = '#7a6448'; for (const [x, y] of [[-38, -38], [38, -38], [-38, 38], [38, 38]]) { ctx.beginPath(); ctx.arc(x, y, 3.4, 0, TAU); ctx.fill(); }
  // the plated upper storey: a pyramid roof in four faces, light from the top left
  const R = 33;
  for (const [a, col] of [[-Math.PI / 2, '#7f8782'], [Math.PI, '#727a75'], [0, '#5c625e'], [Math.PI / 2, '#4f5551']]) {
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a - Math.PI / 4) * R * 1.414, Math.sin(a - Math.PI / 4) * R * 1.414); ctx.lineTo(Math.cos(a + Math.PI / 4) * R * 1.414, Math.sin(a + Math.PI / 4) * R * 1.414); ctx.closePath(); ctx.fill();
  }
  ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = 1;
  for (let k = -R + 5; k < R; k += 5.5) { ctx.beginPath(); ctx.moveTo(k, -R); ctx.lineTo(k * 0.15, -4); ctx.moveTo(k, R); ctx.lineTo(k * 0.15, 4); ctx.moveTo(-R, k); ctx.lineTo(-4, k * 0.15); ctx.moveTo(R, k); ctx.lineTo(4, k * 0.15); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(230,230,220,.22)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(-R, -R); ctx.lineTo(R, R); ctx.moveTo(R, -R); ctx.lineTo(-R, R); ctx.stroke();
  ctx.strokeStyle = '#2b2d2a'; ctx.lineWidth = 2; ctx.strokeRect(-R, -R, 2 * R, 2 * R);
  // the Authority band, the firing slits in the overhang
  ctx.fillStyle = '#4f6a78'; ctx.fillRect(-R, -R, 2 * R, 3.5);
  ctx.fillStyle = '#121414'; for (let k = -24; k <= 24; k += 12) { ctx.fillRect(k - 3, -R - 1, 6, 2); ctx.fillRect(k - 3, R - 1, 6, 2); ctx.fillRect(-R - 1, k - 3, 2, 6); ctx.fillRect(R - 1, k - 3, 2, 6); }
  // a roof hatch and the radio mast with its guy wires
  ctx.fillStyle = '#3a3f3c'; ctx.fillRect(-14, -16, 10, 10); ctx.strokeStyle = '#232523'; ctx.lineWidth = 1; ctx.strokeRect(-14, -16, 10, 10);
  ctx.strokeStyle = 'rgba(30,30,28,.75)'; ctx.lineWidth = 0.8; for (const [x, y] of [[-R, -R], [R, -R], [R, R]]) { ctx.beginPath(); ctx.moveTo(14, -12); ctx.lineTo(x * 0.92, y * 0.92); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(14, -12); ctx.lineTo(44, 18); ctx.stroke();
  ctx.fillStyle = '#9aa29c'; ctx.beginPath(); ctx.arc(14, -12, 3, 0, TAU); ctx.fill(); ctx.fillStyle = Math.sin(G.t * 3) > 0 ? '#d24a35' : '#5a2a20'; ctx.beginPath(); ctx.arc(14, -12, 1.4, 0, TAU); ctx.fill();
  // nine days of fire arrows: scorch on the plates, shafts stuck in the logs
  const r = mulberry32(77);
  for (let i = 0; i < 6; i++) { ctx.fillStyle = 'rgba(14,12,10,.32)'; ctx.beginPath(); ctx.ellipse(-26 + r() * 52, -26 + r() * 52, 4 + r() * 7, 3 + r() * 4, r() * 3, 0, TAU); ctx.fill(); }
  ctx.strokeStyle = '#6b5638'; ctx.lineWidth = 1; for (let i = 0; i < 14; i++) { const s = (r() * 4) | 0, t = -30 + r() * 60, [x, y] = [[t, -38], [38, t], [t, 38], [-38, t]][s], a = [-Math.PI / 2, 0, Math.PI / 2, Math.PI][s] + rr(-0.5, 0.5); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * 8, y + Math.sin(a) * 8); ctx.stroke(); }
  ctx.fillStyle = 'rgba(230,223,203,.55)'; ctx.font = '8px "Saira Stencil One", Impact, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('KELL\'S FORD', 0, 24);
  ctx.restore();
}
const clWreckHab0 = WRECK_DRAW.hab;
WRECK_DRAW.hab = (w, d) => { if (w.type === 'clblock') { clDrawBlock(w, true); return; } clWreckHab0(w, d); };
// what moves: the town's buildings (habs are drawn by the mission), the mortars firing, the gate standing open
function clDrawLive(m) {
  const ms = G.ms;
  for (const h of ms.habs || []) if (!h.dead) { ctx.save(); ctx.translate(h.x, h.y); if (h.type === 'clblock') clDrawBlock(h, false); else if (['clinic', 'depot'].includes(h.type)) drawTownHab(h, false); else drawHab(h, false); ctx.restore(); }
  CL_MORTARS.forEach(([x, y], i) => {
    ctx.save(); ctx.translate(x, y);
    const k = G.t - ms.tube[i], a = -Math.PI / 2 + (x < 900 ? 0.25 : -0.25);
    ctx.rotate(a); ctx.fillStyle = '#3a3d38'; rrect(ctx, -3, -4, 22, 8, 2); ctx.fill(); ctx.fillStyle = '#1b1c19'; ctx.beginPath(); ctx.arc(19, 0, 3, 0, TAU); ctx.fill();
    ctx.fillStyle = '#4c504a'; ctx.fillRect(-6, -7, 6, 14);
    if (k >= 0 && k < 0.18) { ctx.fillStyle = `rgba(255,214,150,${0.9 - k * 4})`; ctx.beginPath(); ctx.arc(24, 0, 8 - k * 20, 0, TAU); ctx.fill(); }
    ctx.restore();
    if (k >= 0 && k < 0.05) smoke(x + rr(-6, 6), y - 18, 6, 18, '120,118,110');
  });
  // the stockade gate, swung open on its hinges once Voss lets us in
  const g = m.sgate;
  if (g && g.open) {
    const L = hyp(g.bx - g.ax, g.by - g.ay) / 2, inA = Math.atan2(CL.F.y - g.y, CL.F.x - g.x);
    for (const [hx, hy] of [[g.ax, g.ay], [g.bx, g.by]]) {
      const a0 = Math.atan2(g.y - hy, g.x - hx), a = a0 + angDiff(a0, inA) * 0.8;
      ctx.save(); ctx.translate(hx, hy); ctx.rotate(a);
      ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(3, -3, L, 13);
      ctx.fillStyle = '#5a5c55'; ctx.fillRect(0, -6, L - 2, 12); ctx.fillStyle = '#4c4e48'; ctx.fillRect(0, 0, L - 2, 6); ctx.fillStyle = '#6b4a32'; ctx.fillRect(L * 0.3, -6, L * 0.18, 12);
      hazard(ctx, L - 12, -6, 10, 12);
      ctx.strokeStyle = 'rgba(0,0,0,.45)'; ctx.lineWidth = 1; ctx.strokeRect(0, -6, L - 2, 12);
      ctx.fillStyle = '#2b2c28'; ctx.beginPath(); ctx.arc(0, 0, 3.5, 0, TAU); ctx.fill();
      ctx.restore();
    }
  }
}
// ---------- the ground ----------
function clPaint(g) {
  const F = CL.F, rnd = mulberry32(2122);
  // the siege belt: trampled ground, cold fire pits, their huts and lean-tos
  g.fillStyle = 'rgba(70,58,40,.35)'; g.beginPath(); g.arc(F.x, F.y, CL.RO + 30, 0, TAU); g.fill();
  // the yard of Kell's Ford: packed earth, duckboards, a well, a row of fresh graves, a burnt-out shed
  g.fillStyle = 'rgba(104,92,70,.7)'; g.beginPath(); g.arc(F.x, F.y, CL.RS - 6, 0, TAU); g.fill();
  for (let i = 0; i < 260; i++) { const a = rnd() * TAU, d = Math.sqrt(rnd()) * (CL.RS - 12); g.fillStyle = ['rgba(120,108,84,.4)', 'rgba(84,74,56,.4)', 'rgba(70,62,48,.35)'][i % 3]; g.beginPath(); g.arc(F.x + Math.cos(a) * d, F.y + Math.sin(a) * d, 2 + rnd() * 5, 0, TAU); g.fill(); }
  g.fillStyle = 'rgba(60,50,36,.3)'; g.beginPath(); g.ellipse(F.x, F.y + 115, 105, 62, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(60,50,36,.45)'; g.fillRect(F.x - 12, F.y + 120, 24, CL.RS - 120);
  for (const [x0, y0, x1, y1] of [[-30, -10, -30, 60], [30, -10, 30, 60], [-110, 20, -60, 50]]) { g.save(); const a = Math.atan2(y1 - y0, x1 - x0), L = hyp(x1 - x0, y1 - y0); g.translate(F.x + x0, F.y + y0); g.rotate(a); for (let k = 0; k < L; k += 6) { g.fillStyle = k % 12 ? '#5e4c34' : '#6b573c'; g.fillRect(k, -5, 5, 10); } g.restore(); }
  // the well
  g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.arc(F.x + 64, F.y + 14, 11, 0, TAU); g.fill(); g.fillStyle = '#6b655a'; g.beginPath(); g.arc(F.x + 62, F.y + 12, 10, 0, TAU); g.fill(); g.fillStyle = '#1c2224'; g.beginPath(); g.arc(F.x + 62, F.y + 12, 6, 0, TAU); g.fill();
  g.strokeStyle = '#3d2f1f'; g.lineWidth = 2; g.beginPath(); g.moveTo(F.x + 50, F.y + 12); g.lineTo(F.x + 74, F.y + 12); g.stroke();
  // the graves
  for (let i = 0; i < 4; i++) { const x = F.x + 82 + i * 17, y = F.y - 118 - i * 4; g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(x - 5, y - 9, 12, 22); g.fillStyle = '#5c4a34'; rrect(g, x - 6, y - 11, 12, 22, 4); g.fill(); g.fillStyle = '#c9c2ac'; g.fillRect(x - 1, y - 16, 2, 9); g.fillRect(x - 4, y - 13, 8, 2); }
  // the burnt shed in the north corner
  g.save(); g.translate(F.x + 58, F.y - 158); g.rotate(0.25); g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(-17, -11, 38, 26); g.fillStyle = '#1e1c17'; g.fillRect(-20, -14, 38, 26);
  g.fillStyle = '#2c2a23'; for (let i = 0; i < 9; i++) { g.save(); g.translate(-16 + rnd() * 32, -10 + rnd() * 20); g.rotate(rnd() * 3); g.fillRect(-6, -2, 10 + rnd() * 8, 4); g.restore(); } g.restore();
  // a washing line, crates and drums by the depot, a flag on the blockhouse yard
  g.strokeStyle = 'rgba(200,196,180,.35)'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(F.x - 150, F.y + 20); g.lineTo(F.x - 92, F.y + 46); g.stroke();
  for (let i = 0; i < 5; i++) { g.fillStyle = ['#8a8a7a', '#6f7d4e', '#b9b2a0', '#5d6e7a', '#8a5a4a'][i]; g.fillRect(F.x - 145 + i * 11, F.y + 22 + i * 4.8, 6, 7); }
  prop(g, 'drums', F.x + 160, F.y + 10); prop(g, 'crate', F.x + 92, F.y + 26); prop(g, 'crate', F.x + 104, F.y + 36); prop(g, 'crates', F.x - 70, F.y - 140);
  g.strokeStyle = '#c8c2ae'; g.lineWidth = 2; g.beginPath(); g.moveTo(F.x - 46, F.y - 2); g.lineTo(F.x - 46, F.y - 34); g.stroke(); g.fillStyle = '#c9b878'; g.fillRect(F.x - 46, F.y - 34, 20, 12); g.fillStyle = '#55626b'; g.fillRect(F.x - 46, F.y - 30, 20, 3);
  // fire arrows stuck all over the yard
  g.strokeStyle = 'rgba(107,86,56,.85)'; g.lineWidth = 1;
  for (let i = 0; i < 70; i++) { const a = rnd() * TAU, d = 40 + rnd() * (CL.RS - 50), x = F.x + Math.cos(a) * d, y = F.y + Math.sin(a) * d, b = a + Math.PI + rr(-0.6, 0.6); g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(b) * 7, y + Math.sin(b) * 7); g.stroke(); if (i % 3 === 0) { g.fillStyle = 'rgba(20,16,12,.35)'; g.beginPath(); g.arc(x, y, 3, 0, TAU); g.fill(); } }
  // the siege works: a ditch outside the line, a band of stakes beyond it, brush walls piled against the logs.
  // The road is left open to the gate; the river side was never walled.
  for (let a = 0; a < TAU; a += 0.0045) {
    const x = F.x + Math.cos(a) * (CL.RO + 26), y = F.y + Math.sin(a) * (CL.RO + 26); if (y < 410) continue;
    g.fillStyle = 'rgba(24,20,14,.42)'; g.beginPath(); g.arc(x, y, 8, 0, TAU); g.fill();
    if (Math.abs(x - 900) < 50 && y > F.y) continue;
    if (rnd() < 0.08) { const bx = F.x + Math.cos(a) * (CL.RO - 16), by = F.y + Math.sin(a) * (CL.RO - 16); g.fillStyle = 'rgba(52,40,26,.85)'; g.beginPath(); g.ellipse(bx, by, 14, 8, a + Math.PI / 2, 0, TAU); g.fill(); g.strokeStyle = 'rgba(110,88,56,.6)'; g.lineWidth = 1; for (let k = 0; k < 6; k++) { const c = a + Math.PI / 2 + rr(-1, 1); g.beginPath(); g.moveTo(bx, by); g.lineTo(bx + Math.cos(c) * 13, by + Math.sin(c) * 13); g.stroke(); } }
    if (rnd() > 0.5) continue;
    const d = CL.RO + 52 + rnd() * 46, sx = F.x + Math.cos(a) * d, sy = F.y + Math.sin(a) * d, sa = a + rr(-0.3, 0.3);
    g.strokeStyle = '#5e4a30'; g.lineWidth = 2; g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx + Math.cos(sa) * 9, sy + Math.sin(sa) * 9); g.stroke();
  }
  // wicker screens for the archers, just inside the line, and the belt camps' huts and fires
  for (let a = Math.PI / 2 - 1.5; a < Math.PI / 2 + 1.5; a += 0.27) {
    if (Math.abs(angDiff(a, Math.PI / 2)) < 0.12) continue;
    const r = CL.RO - 34, x = F.x + Math.cos(a) * r, y = F.y + Math.sin(a) * r;
    g.save(); g.translate(x, y); g.rotate(a + Math.PI / 2); g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(-13, 2, 28, 6); g.fillStyle = '#6b5638'; g.fillRect(-14, -3, 28, 6);
    g.strokeStyle = 'rgba(40,30,18,.7)'; g.lineWidth = 1; for (let k = -12; k < 14; k += 3) { g.beginPath(); g.moveTo(k, -3); g.lineTo(k + 1.5, 3); g.stroke(); } g.restore();
  }
  const hr = mulberry32(23); for (const [x, y] of CL_HUTS) drawHut(g, x, y, 17, hr);
  for (const [x, y] of [[560, 700], [1240, 820], [740, 1090], [1060, 1090], [600, 1760], [700, 1680], [1130, 1620], [1230, 1690], [840, 110], [980, 140]]) drawFirePit(g, x, y, 9);
  for (const [x, y, a] of [[530, 820, 1.2], [1270, 690, -1.3], [720, 1140, 0.5], [1080, 1130, -0.4], [700, 1800, 0.3], [1100, 1720, -0.2], [760, 60, 0.1], [1040, 60, -0.2]]) drawLeanTo(g, x, y, a);
  // the Thornback pen: a ring of posts round churned ground, bones by the gate
  const P = CL.PEN; g.fillStyle = 'rgba(40,32,22,.55)'; g.beginPath(); g.arc(P.x, P.y, 62, 0, TAU); g.fill(); g.fillStyle = '#2a2219'; for (let i = 0; i < 28; i++) { const a = i / 28 * TAU; if (Math.abs(angDiff(a, Math.PI * 0.75)) < 0.2) continue; g.beginPath(); g.arc(P.x + Math.cos(a) * 66, P.y + Math.sin(a) * 66, 3, 0, TAU); g.fill(); }
  g.fillStyle = '#d8ccb0'; for (const [dx, dy] of [[-50, 60], [-58, 52], [-44, 70]]) { g.save(); g.translate(P.x + dx, P.y + dy); g.rotate(dx * 0.1); g.fillRect(-5, -1, 10, 2); g.restore(); }
  // the war camp across the ford: canoes drawn up on the bank
  for (const [x, y, a] of [[780, 205, 0.2], [810, 215, 0.1], [1010, 210, -0.15]]) { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(2, 3, 26, 5, 0, 0, TAU); g.fill(); g.fillStyle = '#4e3a26'; g.beginPath(); g.ellipse(0, 0, 26, 5, 0, 0, TAU); g.fill(); g.fillStyle = '#2e2216'; g.beginPath(); g.ellipse(0, 0, 21, 3, 0, 0, TAU); g.fill(); g.restore(); }
  // a road sign outside the siege line, full of arrows
  g.save(); g.translate(970, 1430); g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(-28, -5, 64, 18); g.fillStyle = '#3d3a2e'; g.fillRect(-32, -9, 64, 18); stencilG(g, 'KELL\'S FORD', 0, 4, 9, 'rgba(220,210,170,.75)');
  g.strokeStyle = '#6b5638'; g.lineWidth = 1; for (const [x, y, a] of [[-20, -6, -2], [6, -8, -1.4], [22, 4, -0.6]]) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 8, y + Math.sin(a) * 8); g.stroke(); } g.restore();
  // the column's start line: the field HQ, the mortar pits, the supply trucks, the colours
  for (const [x, y] of CL_MORTARS) drawMortarPit(g, x, y);
  const H = CL.HQ; g.save(); g.translate(H.x, H.y); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(-28, -18, 64, 44); g.fillStyle = '#4b5444'; g.fillRect(-32, -22, 64, 44); g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 1; g.beginPath(); g.moveTo(-32, 0); g.lineTo(32, 0); g.stroke(); g.fillStyle = '#3c4437'; g.fillRect(-32, -22, 64, 6); g.restore();
  g.strokeStyle = '#c8c2ae'; g.lineWidth = 2; g.beginPath(); g.moveTo(H.x + 42, H.y - 10); g.lineTo(H.x + 42, H.y - 44); g.stroke(); g.fillStyle = '#c9b878'; g.fillRect(H.x + 42, H.y - 44, 22, 13); g.fillStyle = '#55626b'; g.fillRect(H.x + 42, H.y - 39, 22, 3);
  for (const [x, y] of [[600, 2380], [614, 2396], [1200, 2380], [1186, 2396]]) prop(g, 'crate', x, y);
  prop(g, 'truck', 1240, 2470, { a: -1.3, tk: 'box' });
  stencilG(g, '4TH COLONIAL RIFLES', H.x, H.y + 40, 11, 'rgba(201,184,120,.6)'); stencilG(g, 'START LINE', 1240, CL.LINE.y - 8, 12, 'rgba(201,184,120,.5)');
  g.strokeStyle = 'rgba(201,184,120,.35)'; g.lineWidth = 1.5; g.setLineDash([10, 8]); g.beginPath(); g.moveTo(420, CL.LINE.y); g.lineTo(1380, CL.LINE.y); g.stroke(); g.setLineDash([]);
  paintDZ(g, CL.DZ, CL.LANDER, 'DZ-21', -0.3);
}
