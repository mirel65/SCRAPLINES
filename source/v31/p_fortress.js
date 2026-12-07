// ================= V20: the Drumhold, the Oskai war fortress (endgame, with the Colonial Authority) =================
// Every raid on our sites and the colony's homesteads for two years was called from this hill: war bands mustered in the
// camps below it, and the war drums in its yard carried the call down every valley. The Colonial Authority finally goes on
// the offensive and we go in with them: a column of troopers and APCs (AI allies, p_allies.js) and a mortar battery.
// Phases: form up on the start line, break the outer works, clear the war camps, blow the gate, silence the drums,
// take the council hall, break the last stand.
SPEAKERS.LANCER = { tag: 'LANCER 2', c: '#8fa6b8' };
SPEAKERS.BATTERY = { tag: 'BATTERY', c: '#b9c2c7' };
SPEAKERS.SAPPER = { tag: 'SAPPER', c: '#c9a26a' };
const DRH = {
  DZ: { x: 1200, y: 2790 }, LANDER: { x: 1345, y: 2862 }, LINE: { x: 1200, y: 2420 }, C: { x: 1200, y: 950 }, RF: 430, RO: 1100,
  OGATE: { x: 1200, y: 2050 }, FGATE: { x: 1200, y: 1380 }, NGATE: { x: 1200, y: 520 },
  CAMPW: { x: 700, y: 1700 }, CAMPE: { x: 1700, y: 1700 }, MUSTER: { x: 1200, y: 1640 },
  HALL: { x: 1200, y: 862 }, DOOR: { x: 1200, y: 960 }, HQ: { x: 990, y: 2700 },
  PENS: [[540, 1420], [1860, 1420]],
};
const DRH_ROCK = [
  [[-40, -40], [1110, -40], [1100, 120], [1060, 290], [900, 395], [700, 430], [560, 560], [500, 800], [470, 1100], [420, 1400], [380, 1650], [330, 1900], [260, 2150], [180, 2400], [60, 2600], [-40, 2660]],
  [[2440, -40], [1290, -40], [1300, 120], [1340, 290], [1500, 395], [1700, 430], [1840, 560], [1900, 800], [1930, 1100], [1980, 1400], [2020, 1650], [2070, 1900], [2140, 2150], [2220, 2400], [2340, 2600], [2440, 2660]],
];
const DH_DRUMS = [{ x: 925, y: 1060 }, { x: 1475, y: 1060 }, { x: 1200, y: 1215 }];   // the great drum stands at the head of the processional way
const DH_MORTARS = [[830, 2650], [870, 2725], [1530, 2725], [1570, 2650]];
const DH_FT = [Math.PI / 2 - 0.3, Math.PI / 2 + 0.3, 0, Math.PI, -Math.PI / 4, -3 * Math.PI / 4, Math.PI / 4, 3 * Math.PI / 4, -Math.PI / 2 - 0.3, -Math.PI / 2 + 0.3];
const DH_OT = [Math.PI / 2 - 0.13, Math.PI / 2 + 0.13, Math.PI / 2 - 0.36, Math.PI / 2 + 0.36, Math.PI / 2 - 0.6, Math.PI / 2 + 0.6];
// huts inside the hold (along the wall) and in the war camps outside it
const DRH_HUTS = (() => {
  const o = [], rnd = mulberry32(2020), ok = (x, y, r) => !o.some(([px, py]) => hyp(px - x, py - y) < r) && !DH_DRUMS.some(d => hyp(d.x - x, d.y - y) < 70);
  for (let i = 0; i < 60 && o.length < 22; i++) { const a = rnd() * TAU, r = 300 + rnd() * 70, x = DRH.C.x + Math.cos(a) * r, y = DRH.C.y + Math.sin(a) * r;
    if (Math.abs(angDiff(a, Math.PI / 2)) < 0.3 || Math.abs(angDiff(a, -Math.PI / 2)) < 0.3 || (Math.abs(x - DRH.HALL.x) < 170 && Math.abs(y - DRH.HALL.y) < 110)) continue; if (ok(x, y, 46)) o.push([x, y]); }
  for (const P of [DRH.CAMPW, DRH.CAMPE]) for (let i = 0; i < 30; i++) { const a = rnd() * TAU, r = 60 + rnd() * 90, x = P.x + Math.cos(a) * r, y = P.y + Math.sin(a) * r * 0.8; if (ok(x, y, 44)) o.push([x, y]); }
  return o;
})();
const dhOurNear = (P, r) => G.ents.some(e => (e.kind === 'soldier' || e.kind === 'mech' || e.kind === 'pony' || e.kind === 'veh') && !e.dead && !e.downed && !(e.squad && e.squad.ally) && hyp(e.x - P.x, e.y - P.y) < r);
const dhInOuter = (x, y) => hyp(x - DRH.C.x, y - DRH.C.y) < DRH.RO - 20;
const dhInFort = (x, y) => hyp(x - DRH.C.x, y - DRH.C.y) < DRH.RF - 12;
// the war-camp belt: inside the outer works, outside the hold, and south of it (bands still coming down the north pass don't count yet)
const dhInCamps = (x, y) => dhInOuter(x, y) && !dhInFort(x, y) && y > DRH.C.y + 200;
MISSIONS.warhold = {
  id: 'warhold', type: 'Assault',
  title: () => 'Break the Drumhold',
  lede: () => 'The Drumhold is the Oskai war fortress on the hill at the head of this valley. For two years every raid on our sites and the Authority\'s homesteads was planned in its council hall, mustered in the war camps below it, and called down every valley by its war drums. The Colonial Authority is finally going on the offensive, and we go in with them: a column of troopers, two APCs and a mortar battery. They fight on their own; you command our people. Break the outer works, clear the war camps, get the sappers to the gate, silence the drums, take the council hall and finish the last stand.',
  objectives: () => ['Form up on the start line with the Colonial column', 'Break the outer works', 'Clear the war camps', 'Blow the gate of the Drumhold', 'Silence the three war drums', 'Take the council hall', 'Break the last stand'],
  vars: () => ({ SITE: 'the Drumhold' }),
  lines: {
    start: [['PELL', 'Scrapline, Pell. Two years of raids on our homesteads and your sites, all of them planned on that hill. Today the Authority goes to them.'], ['ALLY', 'Major Calloway, Second Colonial Rifles. You have the walker, we have the boots. Form on our line and we go in together.'], ['DISPATCH', 'Every drum we ever heard at night came out of the Drumhold. For once we are the ones knocking.']],
    o1: [['ALLY', 'Column, advance. Battery, open on the outer works.'], ['BATTERY', 'Battery copies. Shot, over.'], ['{S}', 'First time I have ever walked toward the drums instead of away from them.']],
    volley: [['BATTERY', 'Rounds on the way.'], ['BATTERY', 'Splash, over.'], ['BATTERY', 'Adjusting fire. Rounds on the way.'], ['BATTERY', 'Fire for effect.']],
    gateVolley: [['ALLY', 'Battery, the gate in the outer works. Fire for effect.'], ['BATTERY', 'Gate target, fire for effect. Rounds on the way.']],
    breachOuter: [['ALLY', 'The outer works are open! Lancers, through the gap!'], ['{S}', 'Wall is down on the {DIR} side. Going through.']],
    o2: [['ALLY', 'Clear the war camps. Nothing gets back up the hill.'], ['DISPATCH', 'That is where they muster the raiding parties. Burn it out.']],
    walkFire: [['BATTERY', 'Walking the fire ahead of you. Stay behind it.']],
    reinf: [['{S}', 'More of them coming down from the hold!'], ['ALLY', 'Reinforcements out of the hold. Hold the line and let them come.']],
    o3: [['ALLY', 'Sappers, up! Get a charge on that gate. Everyone else, keep their heads down.'], ['SAPPER', 'Sappers moving. Cover us.']],
    sapperAt: [['SAPPER', 'At the gate. Setting the charge.']],
    sapperPlant: [['SAPPER', 'Charge set! Fire in the hole!']],
    sapperDown: [['ALLY', 'We lost the sappers. Battery, gate target, fire for effect.'], ['BATTERY', 'Gate target. Rounds on the way.']],
    breachFort: [['ALLY', 'The gate is down! Into the hold!'], ['{S}', 'We are through the wall of the Drumhold!']],
    o4: [['DISPATCH', 'Three war drums in the yard. That is how they call the strikes. Silence them.'], ['ALLY', 'Lancers, take the drums. Cut the skins and break the frames.']],
    drumDown: [['{S}', 'That drum is done.'], ['LANCER', 'Drum silenced.'], ['ALLY', 'One less voice in the valley.']],
    o5: [['ALLY', 'The council hall. Every raid on this valley was planned on that floor. Take it.'], ['DISPATCH', 'Plant the beacon in the hall door.']],
    contested: [['ALLY', 'Clear the doorway first!'], ['{S}', 'Too many of them at the door.']],
    o6: [['{S}', 'They are massing behind the hall. Everything they have left. The one on the big Thornback is their war chief.'], ['ALLY', 'This is their last stand. Bring down the chief and the rest will break.']],
    charge: [['{S}', 'Horns! Here they come, round both ends of the hall!'], ['ALLY', 'Spread out! Do not let the beast catch you bunched up!']],
    chiefDown: [['{S}', 'The war chief is down! They are breaking!'], ['ALLY', 'Their chief is dead and they are running. Let them go. The hold is ours.']],
    allyDown: [['LANCER', 'Man down!'], ['LANCER', 'Trooper down, keep moving!'], ['ALLY', 'Casualty. Push on.']],
    allyVehDown: [['ALLY', 'We lost {SQ}! The crew is out.'], ['LANCER', '{SQ} is burning!']],
    win: [['ALLY', 'Colours on the hall. The Drumhold is ours.'], ['PELL', 'For the first time since landfall, nobody in this valley will hear drums tonight.'], ['DISPATCH', 'Mark the day, people. We went to them.']],
    lose: [['ALLY', 'Fall back to the start line! Everybody back!'], ['DISPATCH', 'Pull out. We will go again.']],
    ambient: [['LANCER', 'Never seen the Authority put this many boots in one place.'], ['{S}', 'Feels good to be the ones knocking for once.'], ['ALLY', 'Keep your spacing. We waited too long for this to bunch up now.'], ['MULE', 'Big guns behind me for once. I could get used to it.'], ['BATTERY', 'Battery standing by. Say the word.']],
  },
  map() {
    this.P = DRH;
    const obst = [...rockObst(DRH_ROCK), ...DRH_HUTS.map(([x, y]) => [x, y, 17]), ...DH_DRUMS.map(d => [d.x, d.y, 15]), [DRH.LANDER.x, DRH.LANDER.y, 50], [DRH.HQ.x, DRH.HQ.y, 34]];
    return { w: 2400, h: 3000, seed: 2020, treeN: 360, brushN: 90,
      clear: [[DRH.DZ.x, DRH.DZ.y, 270, 'soil'], [1200, 2600, 380, 'soil'], [850, 2660, 120, 'soil'], [1550, 2660, 120, 'soil'], [800, 2540, 70, 'small'], [1610, 2540, 70, 'small'], [DRH.C.x, DRH.C.y, DRH.RF + 90, 'camp'], [DRH.CAMPW.x, DRH.CAMPW.y, 190, 'camp'], [DRH.CAMPE.x, DRH.CAMPE.y, 190, 'camp'], [DRH.MUSTER.x, DRH.MUSTER.y, 210, 'camp'],
        [1200, 2120, 300, 'soil'], [700, 2000, 200, 'soil'], [1700, 2000, 200, 'soil'], [DRH.PENS[0][0], DRH.PENS[0][1], 90, 'small'], [DRH.PENS[1][0], DRH.PENS[1][1], 90, 'small'], [1200, 1450, 160, 'soil']],
      roads: [{ pts: [[1200, 2730], [1185, 2520], [1210, 2300], [1200, 2050], [1195, 1830], [1205, 1640], [1200, 1380]], w: 34 }],
      trails: [[[1200, 1640], [980, 1680], [800, 1700]], [[1200, 1640], [1420, 1680], [1600, 1700]], [[700, 1700], [600, 1560], [540, 1420]], [[1700, 1700], [1800, 1560], [1860, 1420]], [[1200, 520], [1190, 300], [1200, -20]]],
      brushF: [[640, 2380, 56], [1760, 2380, 56], [900, 2260, 48], [1500, 2260, 48], [520, 1960, 46], [1880, 1960, 46], [950, 1880, 44], [1450, 1880, 44], [640, 1250, 44], [1760, 1250, 44]],
      noTree: (x, y, r) => inRock(DRH_ROCK, x, y, r + 10) || hyp(x - DRH.C.x, y - DRH.C.y) < DRH.RF + 60 || Math.abs(hyp(x - DRH.C.x, y - DRH.C.y) - DRH.RO) < 70,
      obst, block: [...obst.filter(o => o[2] < 60).map(([x, y, r]) => [x, y, r * 0.9]), ...dhHallCircles().map(([x, y, r]) => [x, y, r * 0.9])],
      paint(g) { paintDrumhold(g); } };
  },
  setup() {
    const ms = G.ms = { beacon: 0, contested: false, beaconOn: false, def: 0, def0: 1, shells: [], volleys: 0, volT: 6, tube: [-9, -9, -9, -9], plant: 0, fuse: -1, sapSaid: false, sapLost: false, gateCall: -1,
      drums: DH_DRUMS.map(d => ({ x: d.x, y: d.y, f: 0, done: false })), drumsDone: 0, reinf2: false, reinf4: false, chief: null, chiefSaid: false, walk: 0 };
    SPEAKERS.ALLY = { tag: 'MAJ. CALLOWAY', c: '#9fb4c2' };
    // the council hall stops us, but the Oskai know its doors: they walk through it and come out the other side
    for (const [x, y, r] of dhHallCircles()) obstacles.push({ x, y, r, pass: 'n' });
    opsStart(DRH.DZ);
    // the outer works: a palisade arc across the valley from cliff to cliff. The same ring runs on through the rock and off the map, where it is buried.
    this.outer = addRing({ cx: DRH.C.x, cy: DRH.C.y, R: DRH.RO, team: 'n', style: 'vahlen', gates: [Math.PI / 2], hpMul: 1.15,
      buried: s => (s.ay < 0 || inRock(DRH_ROCK, s.ax, s.ay, 0)) && (s.by < 0 || inRock(DRH_ROCK, s.bx, s.by, 0)) });
    // the hold: dry-stone walls with stakes, a gatehouse to the south and a postern to the north
    this.fort = addRing({ cx: DRH.C.x, cy: DRH.C.y, R: DRH.RF, team: 'n', style: 'vstone', gates: [Math.PI / 2, -Math.PI / 2] });
    G.groups.towers = { breakAt: 0, fleeTo: 'edge', label: 'towers', n0: 0, broken: false };
    for (const a of DH_OT) addTower(DRH.C.x + Math.cos(a) * DRH.RO, DRH.C.y + Math.sin(a) * DRH.RO, 'towers');
    this.ftowers = DH_FT.map(a => { const t = addTower(DRH.C.x + Math.cos(a) * DRH.RF, DRH.C.y + Math.sin(a) * DRH.RF, 'towers'); t.stone = true; t.hp = t.maxHp = 650; return t; });
    const rnd = mulberry32(20), near = (P, n, kinds, r0, r1, ex) => Array.from({ length: n }, (_, i) => { const a = rnd() * TAU, r = r0 + rnd() * (r1 - r0); return [kinds[i % kinds.length], P.x + Math.cos(a) * r, P.y + Math.sin(a) * r * 0.85, ex]; });
    // the garrison of the outer works, just inside the palisade
    const works = []; for (let i = 0; i < 16; i++) { const a = Math.PI / 2 + (i / 15 - 0.5) * 1.15, r = DRH.RO - 60 - rnd() * 40; works.push([i % 3 === 2 ? 'archer' : 'spear', DRH.C.x + Math.cos(a) * r, DRH.C.y + Math.sin(a) * r, i % 3 === 2 ? { keep: this.outer } : undefined]); }
    group('works', { breakAt: 0.3, label: 'outer works' }, works);
    group('campW', { breakAt: 0.3, label: 'war camp' }, [...near(DRH.CAMPW, 13, ['spear', 'spear', 'spear', 'archer'], 30, 150), ['beast', DRH.PENS[0][0], DRH.PENS[0][1]]]);
    group('campE', { breakAt: 0.3, label: 'war camp' }, [...near(DRH.CAMPE, 13, ['spear', 'spear', 'spear', 'archer'], 30, 150), ['beast', DRH.PENS[1][0], DRH.PENS[1][1]]]);
    group('muster', { breakAt: 0.3, drums: true, label: 'war band' }, near(DRH.MUSTER, 15, ['spear', 'spear', 'archer'], 20, 170));
    // inside the hold
    const hold = near(DRH.C, 14, ['spear'], 120, 330);
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + 0.2; hold.push(['archer', DRH.C.x + Math.cos(a) * (DRH.RF - 40), DRH.C.y + Math.sin(a) * (DRH.RF - 40), { keep: this.fort }]); }
    group('hold', { breakAt: 0.25, label: 'garrison' }, hold);
    group('drummers', { breakAt: 0.2, label: 'drummers' }, DH_DRUMS.flatMap(d => near(d, 4, ['spear', 'spear', 'spear', 'archer'], 30, 60)));
    group('hall', { breakAt: 0.2, label: 'hall guard' }, [...near({ x: DRH.HALL.x, y: DRH.HALL.y + 40 }, 8, ['spear'], 90, 150), ['archer', DRH.HALL.x - 150, DRH.HALL.y + 30], ['archer', DRH.HALL.x + 150, DRH.HALL.y + 30]]);
    // the Colonial column, on the start line
    const A = (name, x, y, o) => spawnAllySquad(Object.assign({ name, x, y, color: '#9fb4c2', uni: 'colonial', hp: 55 }, o || {}));
    this.lancers = [A('Lancer 1', 960, 2560), A('Lancer 2', 1440, 2560), A('Lancer 3', 1200, 2600)];
    this.guns = A('Lancer Guns', 1080, 2650, { weapon: 'allymg' });
    this.sappers = A('Sappers', 1320, 2660, { color: '#c9a26a', hp: 80 });
    this.apcs = [spawnAllyVehicle({ name: 'Ironside', x: 1030, y: 2470, paint: '#9fb4c2' }), spawnAllyVehicle({ name: 'Steadfast', x: 1370, y: 2470, paint: '#9fb4c2' })];
    this.allies0 = allyMen() + this.apcs.length;
  },
  start() { for (const l of this.lines.start) sayLine(l, 2); },
  // foes in the war-camp belt: inside the outer works, outside the hold
  countCamps() { return G.ents.filter(e => isFoe(e) && dhInCamps(e.x, e.y) && e.kind !== 'tower').length + G.spawnQ.filter(q => q.gid === 'reinf2').length; },
  lastLeft() { return G.ents.filter(e => isFoe(e) && (dhInFort(e.x, e.y) || e.group === 'last' || e.group === 'lastw')).length + G.spawnQ.filter(q => q.gid === 'last' || q.gid === 'lastw').length; },
  onWallDown(e) {
    const ms = G.ms;
    if (e.ring === this.outer && !ms.outerSaid) { ms.outerSaid = true; sayKey('breachOuter', { DIR: compass(e.am) }, 3); }
    if (e.ring === this.fort && !ms.fortSaid) { ms.fortSaid = true; sayKey('breachFort', {}, 3); }
  },
  onDrums() { if (M !== this) return; for (const n of G.ents) if (isFoe(n) && dhInOuter(n.x, n.y) && !dhInFort(n.x, n.y)) alertNative(n, DRH.MUSTER.x + rr(-120, 120), DRH.MUSTER.y + rr(0, 260)); },
  // the battery: a queue of shells with their impact time; a mark shows where each will land just before it does
  volley(targets, o) {
    const ms = G.ms; o = o || {};
    targets.forEach((t, i) => { const at = G.t + 2.2 + i * 0.32 + rr(0, 0.2), sp = o.spread ?? 26; ms.shells.push({ x: t.x + rr(-sp, sp), y: t.y + rr(-sp, sp), at, R: o.R || 46, D: o.D || 110, W: o.W || 1.6, marked: false }); ms.tube[i % 4] = G.t + i * 0.32; });
    for (const [x, y] of DH_MORTARS) sfx('boom', 0.25, x, y);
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
  // allies go through a hole in a ring when their goal is on the other side of it
  via(sq, x, y, mode, r) {
    if (!alive(sq)) return;
    const c = squadCenter(sq);
    for (const rg of [this.outer, this.fort]) {
      const inC = hyp(c.x - rg.cx, c.y - rg.cy) < rg.R, inG = hyp(x - rg.cx, y - rg.cy) < rg.R;
      if (inC === inG) continue;
      let gap = null, gd = 1e9; for (const s of rg.segs) if (s.dead && !s.buried) { const d = hyp(s.x - c.x, s.y - c.y); if (d < gd) { gd = d; gap = s; } }
      if (!gap) { allyGoal(sq, rg.cx + Math.cos(Math.PI / 2) * (rg.R + 110), rg.cy + Math.sin(Math.PI / 2) * (rg.R + 110), 'push', 70); return; }
      const k = inC ? -1 : 1, dx = (gap.x - rg.cx) / rg.R, dy = (gap.y - rg.cy) / rg.R;
      const outP = { x: gap.x + dx * 70, y: gap.y + dy * 70 }, inP = { x: gap.x - dx * 80, y: gap.y - dy * 80 };
      const from = k > 0 ? outP : inP;
      if (hyp(c.x - from.x, c.y - from.y) > 60) allyGoal(sq, from.x, from.y, 'push', 40);
      else allyGoal(sq, (k > 0 ? inP : outP).x, (k > 0 ? inP : outP).y, 'push', 30);
      return;
    }
    allyGoal(sq, x, y, mode || 'push', r || 60);
  },
  steerAllies() {
    const L = this.lancers, o = G.obj, ms = G.ms, apc = this.apcs, sap = this.sappers;
    const set = (sq, x, y, m, r) => this.via(sq, x, y, m, r);
    if (o === 0) { L.forEach((q, i) => set(q, [980, 1420, 1200][i], [2470, 2470, 2440][i], 'hold', 50)); set(this.guns, 1090, 2520, 'hold'); set(sap, 1300, 2560, 'hold'); apc.forEach((q, i) => set(q, [1060, 1340][i], [2420, 2420][i], 'hold')); }
    else if (o === 1) { L.forEach((q, i) => set(q, [1010, 1390, 1200][i], [2170, 2170, 2200][i], 'push', 50)); set(this.guns, 1200, 2280, 'hold'); set(sap, 1250, 2420, 'hold'); apc.forEach((q, i) => set(q, [1070, 1330][i], [2230, 2230][i], 'push')); }
    else if (o === 2) { set(L[0], DRH.CAMPW.x, DRH.CAMPW.y, 'push', 90); set(L[1], DRH.CAMPE.x, DRH.CAMPE.y, 'push', 90); set(L[2], DRH.MUSTER.x, DRH.MUSTER.y + 60, 'push', 90); set(this.guns, 1200, 1860, 'push'); set(sap, 1200, 2000, 'hold', 60); apc.forEach((q, i) => set(q, [1000, 1400][i], [1820, 1820][i], 'push')); }
    else if (o === 3) {
      L.forEach((q, i) => set(q, [1010, 1390, 1200][i], [1520, 1520, 1560][i], 'push', 50)); set(this.guns, 1200, 1620, 'hold'); apc.forEach((q, i) => set(q, [1090, 1310][i], [1560, 1560][i], 'push'));
      // the sappers ignore the fight and run for the gate
      if (alive(sap)) { sap.aiT = 1e9; const g = ms.plant > 0 || hyp(squadCenter(sap).x - DRH.FGATE.x, squadCenter(sap).y - DRH.FGATE.y) < 120 ? { x: DRH.FGATE.x, y: DRH.FGATE.y + 30 } : { x: DRH.FGATE.x + (squadCenter(sap).x - DRH.FGATE.x) * 0.6, y: DRH.FGATE.y + 30 + (squadCenter(sap).y - DRH.FGATE.y - 30) * 0.6 }; sap.order = { type: 'hold', x: g.x, y: g.y }; }
    }
    else if (o === 4) { if (alive(sap)) sap.aiT = Math.min(sap.aiT, 0.5); const open = ms.drums.filter(d => !d.done); L.forEach((q, i) => { const d = open.length ? open[i % open.length] : DRH.C; set(q, d.x, d.y + 20, 'push', 40); }); set(this.guns, 1200, 1180, 'push'); set(sap, 1200, 1250, 'hold'); apc.forEach((q, i) => set(q, [1120, 1280][i], [1460, 1460][i], 'hold')); }
    else { if (alive(sap)) sap.aiT = Math.min(sap.aiT, 0.5); L.forEach((q, i) => set(q, [1060, 1340, 1200][i], [990, 990, o === 6 ? 760 : 1060][i], 'push', 50)); set(this.guns, 1200, 1120, 'push'); set(sap, 1200, 1200, 'hold'); apc.forEach((q, i) => set(q, [1120, 1280][i], [1460, 1460][i], 'hold')); }
  },
  update(dt) {
    const ms = G.ms;
    this.updShells();
    if ((ms.steerT = (ms.steerT || 0) - dt) <= 0) { ms.steerT = 0.6; this.steerAllies(); }
    // broken bands fall back up the hill and out through the north postern, not into the cliffs
    for (const e of G.ents) if (e.team === 'n' && e.flee && !e.dhFlee && !e.dead) { e.dhFlee = true; e.fleeCamp = false; e.fleeTo = { x: 1200 + rr(-40, 40), y: -80 }; }
    if (G.obj === 0 && dhOurNear(DRH.LINE, 170)) completeObj();
    if (G.obj === 1) {
      if ((ms.volT -= dt) <= 0) {
        ms.volT = 10;
        const gate = this.outer.segs.find(s => s.gate);
        if (G.t - ms.o1T > 50 && gate && !gate.dead && ms.gateCall < 0) { ms.gateCall = G.t; sayKey('gateVolley', {}, 2); this.volley(Array(8).fill(gate), { W: 3, spread: 18 }); }
        else { const tg = [...G.ents.filter(e => e.kind === 'tower' && !e.dead && !e.stone && hyp(e.x - DRH.C.x, e.y - DRH.C.y) > DRH.RO - 40), ...this.outer.segs.filter(s => !s.dead && !s.buried && Math.abs(s.x - 1200) < 520)]; if (tg.length) { this.volley(Array.from({ length: 5 }, () => pick(tg)), { D: 75, W: 0.8, R: 42 }); if (ms.volleys % 2 === 1) sayKey('volley', {}, 1); } }
      }
      if (this.outer.segs.some(s => s.dead && !s.buried)) completeObj();
    }
    if (G.obj === 2) {
      ms.def = this.countCamps();
      // the battery walks its fire through the camps ahead of the column, never onto our people
      if ((ms.volT -= dt) <= 0 && ms.walk < 2) {
        ms.volT = 12; const camps = [DRH.CAMPW, DRH.CAMPE, DRH.MUSTER].filter(P => !G.ents.some(e => e.team === 'p' && !e.dead && (e.kind === 'soldier' || e.kind === 'mech' || e.kind === 'veh') && hyp(e.x - P.x, e.y - P.y) < 260));
        if (camps.length) { const P = pick(camps); this.volley(Array.from({ length: 5 }, () => ({ x: P.x + rr(-90, 90), y: P.y + rr(-70, 70) })), { D: 60, R: 42, spread: 0 }); ms.walk++; if (ms.walk === 1) sayKey('walkFire', {}, 1); }
      }
      if (!ms.reinf2 && G.t - ms.o2T > 25) { ms.reinf2 = true; edgeWave(threatList(['spear', 'spear', 'spear', 'spear', 'spear', 'archer', 'archer', 'archer']).filter(() => Math.random() < Math.max(0.6, G.force)), 'reinf2', [[1170, -20], [1230, -20]], DRH.MUSTER, 2); sayKey('reinf', {}, 2); sfx('horn'); }
      if (ms.def <= 3 && (ms.reinf2 && !G.spawnQ.some(q => q.gid === 'reinf2'))) completeObj();
    }
    if (G.obj === 3) {
      const gate = this.fort.segs.find(s => s.gate && s.y > DRH.C.y), sap = this.sappers;
      if (gate && !gate.dead) {
        const near = alive(sap) && sap.members.some(s => !s.dead && hyp(s.x - DRH.FGATE.x, s.y - (DRH.FGATE.y + 30)) < 75);
        if (near && ms.fuse < 0) { if (!ms.sapSaid) { ms.sapSaid = true; sayKey('sapperAt', {}, 2); } ms.plant = Math.min(1, ms.plant + dt / 10); if (ms.plant >= 1) { ms.fuse = 5; sayKey('sapperPlant', {}, 3); } }
        if (ms.fuse > 0) { ms.fuse -= dt; if (ms.fuse <= 0) { explode(gate.x, gate.y + 8, 70, 160, 1); damage(gate, gate.hp + 1, 'blast', null); G.shake = 6; } }
        if (!alive(sap) && ms.fuse < 0 && !ms.sapLost) { ms.sapLost = true; ms.gateCall = G.t + 14; sayKey('sapperDown', {}, 3); }
        if (ms.sapLost && ms.gateCall > 0 && G.t >= ms.gateCall) { ms.gateCall = -1; this.volley(Array(9).fill(gate), { W: 3.2, spread: 14, D: 120 }); }
      }
      // the battery keeps the stone towers busy while the sappers run in
      if ((ms.volT -= dt) <= 0) { ms.volT = 14; const tw = this.ftowers.filter(t => !t.dead && t.y > DRH.C.y + 100); if (tw.length) this.volley(Array.from({ length: 4 }, () => pick(tw)), { D: 90, W: 2 }); }
      if (this.fort.segs.some(s => s.dead)) completeObj();
    }
    if (G.obj === 4) {
      for (const d of ms.drums) {
        if (d.done) continue;
        const on = G.ents.some(e => (e.kind === 'soldier' || e.kind === 'mech' || e.kind === 'pony' || e.kind === 'veh') && !e.dead && !e.downed && hyp(e.x - d.x, e.y - d.y) < 60);
        const hot = G.ents.some(e => isFoe(e) && hyp(e.x - d.x, e.y - d.y) < 85);
        if (on && !hot) d.f = Math.min(1, d.f + dt / 6);
        if (d.f >= 1) { d.done = true; ms.drumsDone++; sayKey('drumDown', {}, 2); sfx('thud', 1, d.x, d.y); for (let i = 0; i < 8; i++) fx({ type: 'puff', x: d.x + rr(-14, 14), y: d.y + rr(-14, 14), r: rr(4, 8), c: '120,100,70', life: 0.9, vx: rr(-30, 30), vy: rr(-30, 30), drag: 0.1 }); }
      }
      if (!ms.reinf4 && G.t - ms.o4T > 20) { ms.reinf4 = true; edgeWave(threatList(['spear', 'spear', 'spear', 'spear', 'archer', 'archer']), 'reinf4', [[1180, -20], [1220, -20]], DRH.C, 2); sayKey('reinf', {}, 2); sfx('horn'); }
      if (ms.drumsDone >= 3) completeObj();
    }
    if (G.obj === 5 && beaconStep(ms, DRH.DOOR, 70, dt, 32)) completeObj();
    if (G.obj === 6) {
      // when the war chief falls, what is left of the hold breaks and runs for the north postern
      if (ms.chief && ms.chief.dead && !ms.chiefSaid) { ms.chiefSaid = true; sayKey('chiefDown', {}, 3); for (const gid in G.groups) if (gid !== 'towers') breakGroup(gid, true); }
      if (ms.chargeT && G.t >= ms.chargeT) { ms.chargeT = 0; sfx('horn'); sayKey('charge', {}, 3); for (const e of G.ents) if (e.group === 'last' && !e.dead) { e.wary = false; alertNative(e, DRH.DOOR.x + rr(-60, 60), DRH.DOOR.y); } }
      if (G.t - ms.o6T > 4 && this.lastLeft() === 0) endGame(true);
    }
  },
  onObj(i) {
    const ms = G.ms; ms['o' + i + 'T'] = G.t; ms.volT = 2;
    sayKey('o' + i, {}, 2);
    if (i === 2) ms.def0 = Math.max(1, this.countCamps());
    if (i === 6) {
      // the war chief rides out of the hall on the biggest Thornback in the hold, and the last of them come over the north wall
      // they mass in the north yard behind the hall first, so there is a moment to spread out before they come
      // in two bands either side of the hall: the war chief's on the west, his shield-bearers on the east, archers along the north wall
      const W = { x: 905, y: 720 }, E = { x: 1495, y: 720 }, list = [];
      for (let k = 0; k < 3; k++) list.push(['spear', W.x + rr(-50, 50), W.y + rr(-40, 40)]);
      for (let k = 0; k < 2; k++) list.push(['spear', E.x + rr(-50, 50), E.y + rr(-40, 40)]);
      for (let k = 0; k < 4; k++) list.push(['archer', DRH.NGATE.x + [-260, -130, 130, 260][k], DRH.NGATE.y + 120]);
      group('last', { breakAt: 0, label: 'last stand' }, list);
      // the chief is spawned on his own, so the threat extras that group() adds never copy his hide and his hit points
      ms.chief = spawnNative('beast', W.x, W.y - 20, 'last', { hp: 900, maxHp: 900, chief: true }); G.groups.last.n0++; ms.chargeT = G.t + 8;
      for (const e of G.ents) if (e.group === 'last') { e.face = Math.PI / 2; e.wary = true; }
      edgeWave(threatList(['spear', 'spear', 'spear', 'archer', 'archer']).filter(() => Math.random() < Math.max(0.6, G.force)), 'lastw', [[1180, -20], [1220, -20]], DRH.DOOR, 14);
      G.groups.lastw.breakAt = 0; ms.last0 = Math.max(1, this.lastLeft());
      sfx('horn');
    }
  },
  marker() {
    const ms = G.ms;
    const nearestFoe = (test, P) => { const f = G.mech && !G.mech.dead && !G.mech.absent ? G.mech : nearestFriend(P) || P; let b = null, bd = 1e9; for (const e of G.ents) if (isFoe(e) && e.kind !== 'tower' && test(e)) { const d = hyp(e.x - f.x, e.y - f.y); if (d < bd) { bd = d; b = e; } } return b; };
    switch (G.obj) {
      case 0: return { x: DRH.LINE.x, y: DRH.LINE.y, r: 120, label: 'START LINE' };
      case 1: return { x: DRH.OGATE.x, y: DRH.OGATE.y, r: 90, label: 'OUTER WORKS' };
      case 2: {
        if (ms.def <= 10) { const b = nearestFoe(e => dhInCamps(e.x, e.y), DRH.MUSTER); if (b) return b.seen ? { x: b.x, y: b.y, r: 26, label: 'WAR BAND' } : { x: b.x, y: b.y, r: 110, label: 'WAR BAND', search: true }; }
        const P = [DRH.CAMPW, DRH.MUSTER, DRH.CAMPE].map(P => [P, G.ents.filter(e => isFoe(e) && hyp(e.x - P.x, e.y - P.y) < 260).length]).sort((a, b) => b[1] - a[1])[0][0];
        return { x: P.x, y: P.y, r: 170, label: 'WAR CAMPS' };
      }
      case 3: return { x: DRH.FGATE.x, y: DRH.FGATE.y, r: 80, label: 'GATE', prog: ms.plant > 0 ? ms.plant : undefined };
      case 4: {
        // the next drum: the one nearest our own people, kept until it is silenced so the marker does not flicker
        if (!ms.drumTgt || ms.drumTgt.done) { const ours = [G.mech, ...G.squads.flatMap(q => q.members)].filter(e => e && !e.dead && !e.absent), f = ours.length ? ours[0] : DRH.C; ms.drumTgt = ms.drums.filter(x => !x.done).sort((a, b) => hyp(a.x - f.x, a.y - f.y) - hyp(b.x - f.x, b.y - f.y))[0] || null; }
        const d = ms.drumTgt || DRH.C; return { x: d.x, y: d.y, r: 50, label: 'WAR DRUM', prog: d.f || undefined };
      }
      case 5: return { x: DRH.DOOR.x, y: DRH.DOOR.y, r: 70, label: 'COUNCIL HALL', prog: ms.beacon };
      case 6: { if (ms.chief && !ms.chief.dead && ms.chief.seen) return { x: ms.chief.x, y: ms.chief.y, r: 34, label: 'WAR CHIEF' }; const b = nearestFoe(e => dhInFort(e.x, e.y) || e.group === 'last' || e.group === 'lastw', DRH.C); if (b) return b.seen ? { x: b.x, y: b.y, r: 28, label: b.chief ? 'WAR CHIEF' : 'LAST STAND' } : { x: b.x, y: b.y, r: 110, label: 'LAST STAND', search: true }; return { x: DRH.C.x, y: DRH.C.y, r: 200, label: 'THE HOLD', search: true }; }
    }
    return null;
  },
  sub() {
    const ms = G.ms, weak = rg => rg.segs.reduce((m, s) => s.dead || s.buried ? m : Math.min(m, s.hp / s.maxHp), 1);
    if (G.obj === 1) { const w = weak(this.outer); return { f: w, txt: `weakest stretch ${Math.round(w * 100)}% · battery firing` }; }
    if (G.obj === 2) return { f: clamp(ms.def / ms.def0, 0, 1), txt: `${ms.def} left in the war camps` };
    if (G.obj === 3) { const g = this.fort.segs.find(s => s.gate && s.y > DRH.C.y), sap = this.sappers; const st = ms.fuse > 0 ? `charge blows in ${Math.ceil(ms.fuse)}` : ms.plant > 0 ? `charge ${Math.floor(ms.plant * 100)}%` : alive(sap) ? `sappers: ${sap.members.filter(s => !s.dead).length} on their way` : ms.gateCall > 0 ? 'battery on the gate' : 'sappers lost'; return { f: g ? g.hp / g.maxHp : 0, txt: `gate ${g ? Math.round(Math.max(0, g.hp) / g.maxHp * 100) : 0}% · ${st}` }; }
    if (G.obj === 4) return { f: ms.drumsDone / 3, txt: `${ms.drumsDone} of 3 drums silenced` };
    if (G.obj === 5) return beaconSub(ms);
    if (G.obj === 6) { const n = this.lastLeft(); return { f: clamp(n / Math.max(1, ms.last0 || n), 0, 1), txt: `${n} still fighting${ms.chief && !ms.chief.dead ? ' · the war chief rides' : ''}` }; }
    return null;
  },
  fail: () => false,
  ledger(win) { return [['Colonial Authority contract', win ? 420000 : 0], ['Bounty', G.kills * 600]]; },
  endStat(ms) { const n0 = this.allies0 || 1, lost = G.allyLost || 0; return `<div><dt>Colonial losses</dt><dd>${lost} of ${n0}</dd></div><div><dt>Drums silenced</dt><dd>${ms.drumsDone || 0} of 3</dd></div>`; },
  scout: () => [DRH.OGATE, DRH.MUSTER, DRH.C],
  drawExtra() { drawDrumholdLive(this); },
};
// the council hall as collision circles: a long hall on a stone plinth, the door to the south
function dhHallCircles() { const out = []; for (let x = -140; x <= 140; x += 35) out.push([DRH.HALL.x + x, DRH.HALL.y - 6, 38]); return out; }

// ---------- the contract ----------
CINFO.warhold = c => {
  const lk = !SAVE.unlimited && B_('cmd') < 4 ? 'Needs the ' + BLD.cmd.lv[4].n.toLowerCase() : '';
  return { type: 'ASSAULT', cls: 'colony', title: 'Break the Drumhold', blurb: 'Every raid on our sites and the colony\'s homesteads was planned in the Oskai war fortress at the head of the valley. The Colonial Authority is finally going on the offensive with troopers, APCs and a mortar battery, and we go in with them. Break the outer works, blow the gate, silence the war drums and take the council hall. After this the raids drop by half.', pay: '420,000 cr + 600 cr a kill', client: 'Colonial Authority', tier: 3, locked: lk, big: true };
};
OFFERS.push((add, U, F) => { if (!F.warhold && (U || ((F.great || SAVE.day >= 12) && SAVE.day >= 8))) add('warhold'); });
RESULTS.warhold = (win, c) => {
  if (win) { SAVE.flags.warhold = true; return { t: 'The Drumhold has fallen and its war drums are silent. The Colonial Authority paid in full, and with nobody left to call the raids, the Oskai will hit our sites and Scrapline Main half as often.', k: 'good' }; }
  SAVE.contracts.push(c); return { t: 'The Drumhold still stands. Major Calloway says the Authority will go again when we do.', k: 'bad' };
};

// ---------- art ----------
// the stone wall of the hold: two courses of dry stone, a log walkway on the inside and stakes on the outer face (local -y)
function stoneWallBody(L, T, rnd, e) {
  ctx.fillStyle = '#3e3a32'; ctx.fillRect(0, -T, L, 2 * T);
  for (const row of [0, 1]) {
    let x = row ? -4 : 0;
    while (x < L) { const w = 8 + rnd() * 11, x0 = Math.max(0, x), x1 = Math.min(L, x + w); if (x1 - x0 > 2) { ctx.fillStyle = ['#6b655a', '#5d584e', '#746d60', '#555046', '#665f52'][(rnd() * 5) | 0]; rrect(ctx, x0 + 0.7, row ? 0.6 : -T + 0.6, x1 - x0 - 1.4, T - 1.2, 2); ctx.fill(); } x += w; }
  }
  ctx.fillStyle = 'rgba(232,222,192,.14)'; ctx.fillRect(0, -T, L, 1.8);
  ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.fillRect(0, T - 2.4, L, 2.4);
  ctx.fillStyle = '#4f3d27'; ctx.fillRect(0, T * 0.45, L, 2.6);
  ctx.fillStyle = '#2e2416'; for (let x = 10; x < L - 4; x += 22) ctx.fillRect(x, T * 0.45 - 1.4, 2.4, 5.4);
  for (let x = 5; x < L - 3; x += 8.5) { ctx.fillStyle = rnd() < 0.5 ? '#7d6546' : '#6f5a3e'; ctx.beginPath(); ctx.moveTo(x - 2.1, -T + 1.5); ctx.lineTo(x + 0.8, -T - 7.5); ctx.lineTo(x + 2.1, -T + 1.5); ctx.fill(); }
  if (rnd() < 0.6) { ctx.fillStyle = 'rgba(140,200,190,.45)'; ctx.fillRect(L * (0.2 + rnd() * 0.6), -T * 0.5, 2.2, 2.2); }
  if (rnd() < 0.5) { ctx.fillStyle = 'rgba(214,204,176,.6)'; const x = L * (0.15 + rnd() * 0.7); ctx.beginPath(); ctx.arc(x, -T - 3, 1.8, 0, TAU); ctx.fill(); }
}
// a stone tower of the hold: a round dry-stone drum with a timber fighting platform on top
function drawStoneTower(t, dead) {
  ctx.save(); ctx.translate(t.x, t.y);
  if (dead) { ctx.rotate(t.a || 0); const r = mulberry32(((t.x * 7 + t.y) | 0) + 3); for (let i = 0; i < 14; i++) { ctx.fillStyle = ['#5d584e', '#6b655a', '#4f3d27'][i % 3]; ctx.beginPath(); ctx.ellipse(-16 + r() * 32, -14 + r() * 28, 3 + r() * 4, 2 + r() * 3, r() * 3, 0, TAU); ctx.fill(); } ctx.restore(); return; }
  ctx.fillStyle = 'rgba(0,0,0,.38)'; ctx.beginPath(); ctx.arc(6, 8, 20, 0, TAU); ctx.fill();
  ctx.fillStyle = '#4a463d'; ctx.beginPath(); ctx.arc(0, 0, 19, 0, TAU); ctx.fill();
  const r = mulberry32(((t.x * 13 + t.y) | 0) + 1);
  for (let i = 0; i < 16; i++) { const a = i / 16 * TAU + r() * 0.1; ctx.fillStyle = ['#6b655a', '#5d584e', '#746d60'][i % 3]; ctx.save(); ctx.rotate(a); rrect(ctx, 12, -3.4, 7, 6.8, 1.6); ctx.fill(); ctx.restore(); }
  ctx.fillStyle = '#5a4630'; ctx.fillRect(-11, -11, 22, 22);
  ctx.strokeStyle = 'rgba(30,22,14,.7)'; ctx.lineWidth = 1; for (let x = -7; x < 11; x += 4.5) { ctx.beginPath(); ctx.moveTo(x, -11); ctx.lineTo(x, 11); ctx.stroke(); }
  ctx.strokeStyle = '#2e2416'; ctx.lineWidth = 2; ctx.strokeRect(-11, -11, 22, 22);
  ctx.fillStyle = '#7d6546'; for (const [x, y] of [[-11, -11], [11, -11], [-11, 11], [11, 11]]) { ctx.beginPath(); ctx.arc(x, y, 2.4, 0, TAU); ctx.fill(); }
  if (t.hp < t.maxHp * 0.5) { ctx.fillStyle = 'rgba(10,8,6,.42)'; ctx.beginPath(); ctx.arc(0, 0, 19, 0, TAU); ctx.fill(); }
  ctx.restore();
}
// a war drum on its frame: a hide skin over a hollow log, lashed to four posts, bone pegs around the rim
function drawWarDrum(x, y, beat, done) {
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.beginPath(); ctx.ellipse(5, 7, 22, 18, 0, 0, TAU); ctx.fill();
  if (done) ctx.rotate(0.5);
  ctx.fillStyle = '#3d2f1f'; for (const [px, py] of [[-17, -17], [17, -17], [-17, 17], [17, 17]]) { ctx.beginPath(); ctx.arc(px, py, 3.4, 0, TAU); ctx.fill(); }
  ctx.strokeStyle = '#2e2416'; ctx.lineWidth = 2.4; ctx.strokeRect(-17, -17, 34, 34);
  ctx.fillStyle = '#5a4630'; ctx.beginPath(); ctx.arc(0, 0, 15, 0, TAU); ctx.fill();
  const s = done ? 1 : 1 + beat * 0.06;
  ctx.fillStyle = done ? '#6e5c44' : '#b49a72'; ctx.beginPath(); ctx.arc(0, 0, 12 * s, 0, TAU); ctx.fill();
  ctx.strokeStyle = 'rgba(90,60,40,.6)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(0, 0, 8 * s, 0, TAU); ctx.stroke();
  ctx.fillStyle = '#e0d6bc'; for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; ctx.beginPath(); ctx.arc(Math.cos(a) * 13.6, Math.sin(a) * 13.6, 1.3, 0, TAU); ctx.fill(); }
  ctx.fillStyle = '#9a3a2a'; ctx.fillRect(-1.5, -12 * s, 3, 4); ctx.fillRect(-1.5, 8 * s, 3, 4);
  if (done) { ctx.strokeStyle = '#1c150e'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(-9, -6); ctx.lineTo(8, 7); ctx.moveTo(-7, 8); ctx.lineTo(9, -4); ctx.stroke(); }
  ctx.restore();
}
// what moves on the map: the drums beating, the mortars firing, the war chief's banner, our colours on the hall at the end
function drawDrumholdLive(m) {
  const ms = G.ms;
  for (const d of ms.drums || []) { const beat = Math.max(0, Math.sin(G.t * 9 + d.x)) ** 6; drawWarDrum(d.x, d.y, beat, d.done); }
  DH_MORTARS.forEach(([x, y], i) => {
    ctx.save(); ctx.translate(x, y);
    const k = G.t - ms.tube[i], a = -Math.PI / 2 + (x < 1200 ? 0.25 : -0.25);
    ctx.rotate(a); ctx.fillStyle = '#3a3d38'; rrect(ctx, -3, -4, 22, 8, 2); ctx.fill(); ctx.fillStyle = '#1b1c19'; ctx.beginPath(); ctx.arc(19, 0, 3, 0, TAU); ctx.fill();
    ctx.fillStyle = '#4c504a'; ctx.fillRect(-6, -7, 6, 14);
    if (k >= 0 && k < 0.18) { ctx.fillStyle = `rgba(255,214,150,${0.9 - k * 4})`; ctx.beginPath(); ctx.arc(24, 0, 8 - k * 20, 0, TAU); ctx.fill(); }
    ctx.restore();
    if (k >= 0 && k < 0.05) smoke(x + rr(-6, 6), y - 18, 6, 18, '120,118,110');
  });
  const c = ms.chief;
  if (c && !c.dead && c.seen) { ctx.save(); ctx.translate(c.x - 8, c.y - 6); ctx.strokeStyle = '#2e2416'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -34); ctx.stroke(); ctx.fillStyle = '#9a3a2a'; ctx.beginPath(); ctx.moveTo(0, -34); ctx.lineTo(16 + Math.sin(G.t * 3) * 2, -30); ctx.lineTo(0, -22); ctx.fill(); ctx.fillStyle = '#e0d6bc'; ctx.beginPath(); ctx.arc(5, -29, 1.8, 0, TAU); ctx.fill(); ctx.restore(); }
  if (G.obj === 3 && ms.plant > 0 && ms.fuse !== 0) { const on = ms.fuse > 0 ? Math.sin(G.t * 18) > 0 : Math.sin(G.t * 5) > 0; if (on) { ctx.fillStyle = 'rgba(230,80,50,.9)'; ctx.beginPath(); ctx.arc(DRH.FGATE.x, DRH.FGATE.y + 16, 3, 0, TAU); ctx.fill(); } }
  if (G.result === 'win') { ctx.save(); ctx.translate(DRH.DOOR.x + 30, DRH.DOOR.y - 20); ctx.strokeStyle = '#d6d0bc'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -40); ctx.stroke(); ctx.fillStyle = '#c9b878'; ctx.fillRect(0, -40, 22 + Math.sin(G.t * 4) * 2, 13); ctx.fillStyle = '#55626b'; ctx.fillRect(0, -35, 22 + Math.sin(G.t * 4) * 2, 3); ctx.restore(); }
}
// the council hall: a long timber hall on a dry-stone plinth, carved end posts, smoke holes, war standards by the door
function drawCouncilHall(g, x, y) {
  g.save(); g.translate(x, y);
  g.fillStyle = 'rgba(0,0,0,.45)'; rrect(g, -168, -54, 344, 128, 22); g.fill();
  g.fillStyle = '#5a564c'; rrect(g, -176, -62, 352, 128, 20); g.fill();
  const r = mulberry32(862); for (let i = 0; i < 90; i++) { const px = -170 + r() * 340, py = -56 + r() * 116; if (Math.abs(px) < 150 && Math.abs(py) < 40) continue; g.fillStyle = ['#6b655a', '#5d584e', '#746d60'][i % 3]; rrect(g, px, py, 7 + r() * 7, 5 + r() * 4, 1.5); g.fill(); }
  g.fillStyle = '#4d3d29'; rrect(g, -150, -42, 300, 84, 10); g.fill();
  g.strokeStyle = 'rgba(30,22,14,.55)'; g.lineWidth = 1.2; for (let i = -146; i < 148; i += 5) { g.beginPath(); g.moveTo(i, -42); g.lineTo(i + 2, -3); g.moveTo(i + 2, 3); g.lineTo(i, 42); g.stroke(); }
  g.fillStyle = 'rgba(255,240,200,.07)'; g.fillRect(-150, -42, 300, 38);
  g.strokeStyle = '#2e2416'; g.lineWidth = 4; g.beginPath(); g.moveTo(-156, 0); g.lineTo(156, 0); g.stroke();
  for (const sx of [-90, 0, 90]) { g.fillStyle = '#1a140d'; g.beginPath(); g.ellipse(sx, 0, 9, 6, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(160,90,40,.35)'; g.beginPath(); g.arc(sx, 0, 3, 0, TAU); g.fill(); }
  for (const s of [-1, 1]) { g.fillStyle = '#3d2f1f'; g.beginPath(); g.arc(s * 158, 0, 9, 0, TAU); g.fill(); g.fillStyle = '#d8ccb0'; for (const dy of [-18, 18]) { g.beginPath(); g.moveTo(s * 152, dy); g.lineTo(s * 172, dy * 1.3); g.lineTo(s * 152, dy + 4); g.fill(); } }
  g.fillStyle = '#2b2116'; g.fillRect(-26, 40, 52, 22); g.fillStyle = '#5a564c'; g.fillRect(-34, 62, 68, 10);
  for (const s of [-1, 1]) { g.fillStyle = '#2e2416'; g.fillRect(s * 52 - 2, 50, 4, 28); g.fillStyle = s < 0 ? '#9a3a2a' : '#b07a2e'; g.beginPath(); g.moveTo(s * 52, 50); g.lineTo(s * 52 + s * 18, 54); g.lineTo(s * 52 + s * 14, 66); g.lineTo(s * 52, 62); g.fill(); g.fillStyle = '#e0d6bc'; g.beginPath(); g.arc(s * 52, 48, 3, 0, TAU); g.fill(); }
  g.restore();
}
function drawMortarPit(g, x, y) {
  g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.arc(x + 3, y + 4, 27, 0, TAU); g.fill();
  g.fillStyle = '#4a4434'; g.beginPath(); g.arc(x, y, 26, 0, TAU); g.fill(); g.fillStyle = '#2f2c24'; g.beginPath(); g.arc(x, y, 17, 0, TAU); g.fill();
  for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; g.fillStyle = i % 2 ? '#8a7d5c' : '#7a6e50'; g.save(); g.translate(x + Math.cos(a) * 22, y + Math.sin(a) * 22); g.rotate(a + Math.PI / 2); rrect(g, -5, -3.5, 10, 7, 2.5); g.fill(); g.restore(); }
  g.fillStyle = '#5a5c55'; for (const [dx, dy] of [[-30, 14], [-30, 22], [-22, 18]]) g.fillRect(x + dx - 4, y + dy - 3, 8, 6);
}
function paintDrumhold(g) {
  for (const [i, p] of DRH_ROCK.entries()) paintRock(g, p, 2020 + i);
  const C = DRH.C;
  // the hill under the hold, the paved yard inside it
  paintRise(g, C, DRH.RF + 60);
  g.fillStyle = 'rgba(78,72,60,.55)'; g.beginPath(); g.arc(C.x, C.y, DRH.RF - 6, 0, TAU); g.fill();
  const r = mulberry32(2021);
  for (let i = 0; i < 520; i++) { const a = r() * TAU, d = Math.sqrt(r()) * (DRH.RF - 14), x = C.x + Math.cos(a) * d, y = C.y + Math.sin(a) * d; g.fillStyle = ['rgba(104,98,84,.55)', 'rgba(90,85,72,.5)', 'rgba(70,66,56,.5)'][i % 3]; rrect(g, x, y, 8 + r() * 10, 6 + r() * 7, 2); g.fill(); }
  // a processional way from the gate to the hall door, lined with standing stones
  g.fillStyle = 'rgba(96,90,76,.8)'; g.fillRect(C.x - 26, DRH.DOOR.y, 52, DRH.FGATE.y - DRH.DOOR.y);
  for (let y = DRH.DOOR.y + 40; y < DRH.FGATE.y - 30; y += 60) for (const s of [-1, 1]) { g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(C.x + s * 44 - 4, y + 3, 10, 12); g.fillStyle = '#5a5850'; g.fillRect(C.x + s * 44 - 5, y, 10, 12); g.fillStyle = 'rgba(140,200,190,.35)'; g.fillRect(C.x + s * 44 - 1, y + 3, 2, 2); }
  drawCouncilHall(g, DRH.HALL.x, DRH.HALL.y);
  const hr = mulberry32(22); for (const [x, y] of DRH_HUTS) drawHut(g, x, y, 17, hr);
  for (const [x, y] of [[1030, 1220], [1370, 1220], [1000, 760], [1400, 760], [1200, 700]]) drawFirePit(g, x, y, 10);
  // weapon racks and firewood in the yard
  for (const [x, y, a] of [[1060, 1300, 0.2], [1340, 1300, -0.2], [890, 940, 1.4], [1510, 940, -1.4]]) { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = '#3d2f1f'; g.fillRect(-26, -2, 52, 4); g.strokeStyle = '#8a7150'; g.lineWidth = 1.4; for (let k = -22; k <= 22; k += 5) { g.beginPath(); g.moveTo(k, -9); g.lineTo(k + 2, 8); g.stroke(); } g.fillStyle = '#c9b8a0'; for (let k = -22; k <= 22; k += 5) { g.beginPath(); g.moveTo(k - 1, -9); g.lineTo(k, -13); g.lineTo(k + 1, -9); g.fill(); } g.restore(); }
  // the war camps below the hold: huts, lean-tos, racks, fire pits, and the muster ground with its stones
  paintStones(g, DRH.MUSTER.x, DRH.MUSTER.y, 120, 12, 2022);
  for (const P of [DRH.CAMPW, DRH.CAMPE, DRH.MUSTER]) for (let i = 0; i < 3; i++) drawFirePit(g, P.x + [-50, 60, 0][i], P.y + [20, -30, 70][i], 9);
  for (const [x, y, a] of [[620, 1780, 0.4], [790, 1620, -0.3], [1610, 1780, -0.4], [1790, 1620, 0.3], [1060, 1720, 0.2], [1340, 1720, -0.2]]) drawLeanTo(g, x, y, a);
  for (const [px, py] of DRH.PENS) { g.fillStyle = 'rgba(40,32,22,.5)'; g.beginPath(); g.arc(px, py, 58, 0, TAU); g.fill(); g.fillStyle = '#2a2219'; for (let i = 0; i < 26; i++) { const a = i / 26 * TAU; g.beginPath(); g.arc(px + Math.cos(a) * 62, py + Math.sin(a) * 62, 3, 0, TAU); g.fill(); } }
  // in front of the outer works: a ditch and a band of sharpened stakes, with the road left open to the gate
  const rd = mulberry32(2023);
  for (let a = Math.PI / 2 - 0.75; a < Math.PI / 2 + 0.75; a += 0.004) {
    const x = C.x + Math.cos(a) * (DRH.RO + 40), y = C.y + Math.sin(a) * (DRH.RO + 40); if (inRock(DRH_ROCK, x, y, 20)) continue;
    g.fillStyle = 'rgba(24,20,14,.42)'; g.beginPath(); g.arc(x, y, 9, 0, TAU); g.fill();
    if (Math.abs(x - 1200) < 60 || rd() > 0.45) continue;
    const d = DRH.RO + 66 + rd() * 50, sx = C.x + Math.cos(a) * d, sy = C.y + Math.sin(a) * d, sa = a + rr(-0.3, 0.3);
    g.strokeStyle = '#5e4a30'; g.lineWidth = 2; g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx + Math.cos(sa) * 9, sy + Math.sin(sa) * 9); g.stroke();
  }
  // the Colonial column's start line: the field HQ, the battery, supply trucks, the flag
  for (const [x, y] of DH_MORTARS) drawMortarPit(g, x, y);
  g.save(); g.translate(DRH.HQ.x, DRH.HQ.y); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(-28, -18, 64, 44); g.fillStyle = '#4b5444'; g.fillRect(-32, -22, 64, 44); g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 1; g.beginPath(); g.moveTo(-32, 0); g.lineTo(32, 0); g.stroke(); g.fillStyle = '#3c4437'; g.fillRect(-32, -22, 64, 6); g.restore();
  g.strokeStyle = '#c8c2ae'; g.lineWidth = 2; g.beginPath(); g.moveTo(DRH.HQ.x + 42, DRH.HQ.y - 10); g.lineTo(DRH.HQ.x + 42, DRH.HQ.y - 44); g.stroke(); g.fillStyle = '#c9b878'; g.fillRect(DRH.HQ.x + 42, DRH.HQ.y - 44, 22, 13); g.fillStyle = '#55626b'; g.fillRect(DRH.HQ.x + 42, DRH.HQ.y - 39, 22, 3);
  for (const [x, y] of [[930, 2610], [945, 2626], [1470, 2610], [1455, 2626], [1600, 2600]]) prop(g, 'crate', x, y);
  prop(g, 'truck', 1610, 2540, { a: -1.2, tk: 'box' }); prop(g, 'truck', 800, 2540, { a: -1.9, tk: 'box' });
  const s0 = ctx; ctx = g; stencilAt('2ND COLONIAL RIFLES', DRH.HQ.x, DRH.HQ.y + 40, 11, 'rgba(201,184,120,.6)'); stencilAt('START LINE', DRH.LINE.x + 330, DRH.LINE.y - 8, 12, 'rgba(201,184,120,.5)'); ctx = s0;
  g.strokeStyle = 'rgba(201,184,120,.35)'; g.lineWidth = 1.5; g.setLineDash([10, 8]); g.beginPath(); g.moveTo(420, DRH.LINE.y); g.lineTo(1980, DRH.LINE.y); g.stroke(); g.setLineDash([]);
  paintDZ(g, DRH.DZ, DRH.LANDER, 'DZ-20', -0.3);
}
