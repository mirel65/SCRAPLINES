// ================= V21: Open the pass (a joint op with the Colonial Engineers) =================
// The Colonial Authority wants a road through the High Notch, the pass to the eastern valleys, and the Oskai hold it.
// We go up the valley with an engineer detachment (Chief Engineer Halloran, four sappers, an escort squad and their
// truck, all AI allies from p_allies.js). Their job is the road: they blast the rockfall that chokes the valley, rebuild
// the rope bridge the Oskai cut over the gorge, and blow the plug of piled rock out of the saddle at the top. Our job is
// to keep the Oskai off them while they work. If the sappers all fall, our people pack the charges themselves, slower.
// Phases: take the lower stockade; cover the rockfall; hold the gorge while the bridge goes back up; storm the summit
// camp; hold the saddle until the charge goes off.
SPEAKERS.PSENG = { tag: 'HALLORAN', c: '#d6a35c' };
const PS = {
  DZ: { x: 900, y: 2640 }, LANDER: { x: 1045, y: 2710 }, SGATE: { x: 900, y: 2100 }, SC: { x: 900, y: 600 }, SR: 1500,
  W1: { x: 900, y: 1852 }, ROCK1: { x: 900, y: 1780 }, W2: { x: 900, y: 1198 }, GORGE: 1135, BRIDGE: { x: 900, y: 1135 },
  CAMP: { x: 900, y: 660 }, DRUM: { x: 1010, y: 520 }, W3: { x: 900, y: 305 }, PLUG: { x: 900, y: 222 },
  GULLY: [[565, 1925], [1250, 1940]], EAST: [[1265, 1455], [1245, 1530]], WEST: [[560, 1440], [575, 1380]], RIDGE: [[430, 370], [1370, 370]],
};
// the valley between two rock masses: wide at the drop zone, pinched at the rockfall, a bowl at the top, the saddle at the head
const PS_ROCK = [
  [[-40, -40], [820, -40], [815, 120], [800, 232], [700, 284], [520, 252], [360, 300], [300, 450], [290, 700], [320, 900], [400, 1020], [420, 1110], [425, 1170], [440, 1300], [470, 1450], [520, 1600], [620, 1700], [700, 1745], [705, 1792], [620, 1860], [480, 1950], [390, 2080], [320, 2250], [240, 2450], [170, 2650], [120, 2840], [-40, 2840]],
  [[1840, -40], [980, -40], [985, 120], [1000, 232], [1100, 284], [1280, 252], [1440, 300], [1500, 450], [1510, 700], [1480, 900], [1400, 1020], [1380, 1110], [1375, 1170], [1360, 1300], [1330, 1450], [1280, 1600], [1180, 1700], [1100, 1745], [1095, 1792], [1180, 1860], [1320, 1950], [1410, 2080], [1480, 2250], [1560, 2450], [1630, 2650], [1680, 2840], [1840, 2840]],
];
// boulders on the switchbacks, so the road has something to wind round
const PS_SPURS = [[640, 1560, 30], [1150, 1500, 26], [700, 1380, 24], [1120, 1300, 28], [560, 1240, 22], [1240, 1210, 20], [380, 640, 26], [1420, 760, 24]];
const PS_ROAD = [[900, 2720], [905, 2400], [900, 2100], [884, 1960], [900, 1835], [900, 1735], [860, 1660], [1010, 1590], [800, 1500], [1000, 1410], [830, 1320], [900, 1230], [900, 1040], [905, 860], [900, 660], [900, 430], [900, 250], [900, -30]];
const PS_HUTS = (() => {
  const o = [], rnd = mulberry32(2121);
  for (let i = 0; i < 80 && o.length < 15; i++) {
    const a = rnd() * TAU, r = 140 + rnd() * 130, x = PS.CAMP.x + Math.cos(a) * r * 1.25, y = PS.CAMP.y + Math.sin(a) * r * 0.8;
    if (Math.abs(x - 900) < 75 || hyp(x - PS.DRUM.x, y - PS.DRUM.y) < 90 || inRock(PS_ROCK, x, y, 40)) continue;
    if (!o.some(([px, py]) => hyp(px - x, py - y) < 58)) o.push([x, y]);
  }
  return o;
})();
const PS_TOWERS = [[650, 2045], [1150, 2045], [545, 1520], [1262, 1425], [470, 965], [1325, 925]];
const psInStock = (x, y) => y > 1880 && y < 2320;
const psNorth = y => y < PS.GORGE - 22;                          // the far side of the gorge
// the nearest of our own units (allies are not ours here: the marker should lead from where the player is)
const psNearestOurs = P => { let b = null, bd = 1e9; for (const e of G.ents) if ((e.kind === 'soldier' || e.kind === 'mech' || e.kind === 'pony' || e.kind === 'veh') && !e.dead && !e.downed && !e.absent && !(e.squad && e.squad.ally)) { const d = hyp(e.x - P.x, e.y - P.y); if (d < bd) { bd = d; b = e; } } return b; };
MISSIONS.pass = {
  id: 'pass', type: 'Joint op',
  title: () => 'Open the pass',
  lede: () => 'The Colonial Authority wants a road through the High Notch to the eastern valleys, and the Oskai hold the pass. Chief Engineer Halloran and her sappers build the road; we keep the Oskai off them. Take the stockade across the valley floor, cover the engineers while they blast the rockfall, hold the gorge while they put the rope bridge back up, storm the camp on the summit, and hold the saddle until their last charge blows the pass open. The engineers fight on their own. If they all fall, our people will have to pack the charges.',
  objectives: () => ['Take the lower stockade', 'Cover the engineers clearing the rockfall', 'Hold the gorge while the engineers rebuild the bridge', 'Storm the summit camp', 'Hold the saddle until the charge goes off'],
  vars: () => ({ SITE: 'the High Notch' }),
  lines: null,
  _lines: {
    start: [['PELL', 'Scrapline, Pell. The Authority wants a road through the High Notch to the eastern valleys. Halloran builds it. You keep the Oskai off her.'], ['PSENG', 'Halloran, Colonial Engineers. Four sappers, one truck and a great deal of explosive. I would like to come home with all three.'], ['ALLY', 'Sergeant Oduya, escort. We walk with the engineers. You walk in front of us.']],
    o1: [['PSENG', 'That rockfall is the most interesting thing on this road. Give me forty seconds and it won\'t be.'], ['DISPATCH', 'Keep the gullies covered. Anything that comes down them is coming for the sappers.']],
    gully: [['{S}', 'Movement in the {DIR} gully!'], ['ALLY', 'Oskai coming down the rocks on the {DIR} side!'], ['{S}', 'They are dropping out of the gullies!']],
    drill: [['PSENG', 'Drilling. Do not stand on the red flags.'], ['PSENG', 'Charges going in.'], ['PSENG', 'Halfway. Keep them off my people.']],
    contested: [['PSENG', 'I cannot work with spears in my back.'], ['PSENG', 'Clear them off the face, please.'], ['{S}', 'They are on the engineers!']],
    fire: [['PSENG', 'Fire in the hole.'], ['PSENG', 'Clear the cut. Fire in the hole.']],
    rockGone: [['PSENG', 'Road is open to the switchbacks. Truck follows on.'], ['MULE', 'That was a lot of rock. Nice.']],
    gate: [['PSENG', 'My truck does not fit through a gap in a fence. Opening the gate.']],
    o2: [['DISPATCH', 'The Oskai cut the rope bridge at the gorge. Clear this side and get the engineers to it.'], ['PSENG', 'Rope, planks and an hour of my life. I will settle for a minute.']],
    bridgeWork: [['PSENG', 'On the bridge. Stringing the first rope.'], ['{S}', 'They are lining up on the far side! Bows!']],
    bridgeDone: [['PSENG', 'Bridge will take your walker. Probably. Go first and prove me right.'], ['ALLY', 'Bridge is up! Across, across!']],
    o3: [['DISPATCH', 'The camp on the summit holds the pass. Clear it.'], ['ALLY', 'Up the bowl. Watch the towers on the shoulders.']],
    o4: [['PSENG', 'That plug in the saddle is the last thing between this valley and the east. I am going to make a door.'], ['DISPATCH', 'Hold the saddle until the charge is set. Watch the ridges.']],
    ridge: [['{S}', 'They are coming over the {DIR} ridge!'], ['ALLY', 'Contacts on the ridge line, {DIR} side!'], ['MULE', 'Company on the {DIR} ridge.']],
    plant: [['PSENG', 'Charge is packed. Everybody off the saddle, this one is big. Six seconds.'], ['DISPATCH', 'Get clear of the plug!']],
    engDown: [['PSENG', 'Lost a sapper. Keep them off us.'], ['ALLY', 'Engineer down!'], ['PSENG', 'I am a sapper short. Work goes slower.']],
    engGone: [['DISPATCH', 'The engineers are down. The charges are on the truck. Our people will have to place them.'], ['{S}', 'Never packed a charge in my life. Here goes.']],
    truckLow: [['PSENG', 'My truck is on fire. That truck is full of explosives. Do something.']],
    truckLost: [['PSENG', 'There goes the truck. We carry everything by hand from here. It will be slower.']],
    win: [['PSENG', 'Road is open. Somebody write down that I was right about the charge.'], ['PELL', 'The eastern valleys, for the first time. The Authority is grateful. Formally.'], ['DISPATCH', 'Pull everybody back to the lander. Nice work up there.']],
    lose: [['PSENG', 'Pull back. The pass will still be here.'], ['DISPATCH', 'Fall back to the lander.']],
    ambient: [['PSENG', 'Grade is eight percent on the switchbacks. Survey said six. Survey lied.'], ['ALLY', 'Thin air up here. Keep your water.'], ['{S}', 'Nice view. Shame about everything that wants to kill us in it.'], ['MULE', 'Uphill all the way. My knees hate this job.'], ['PSENG', 'If anyone sees a red flag, it means I have plans for that rock.']],
  },
  map() {
    this.P = PS;
    const obst = [...rockObst(PS_ROCK), ...PS_SPURS.map(([x, y, r]) => [x, y, r]), ...PS_HUTS.map(([x, y]) => [x, y, 17]), [PS.DRUM.x, PS.DRUM.y, 22], [PS.LANDER.x, PS.LANDER.y, 50], ...psGorgeCircles()];
    return { w: 1800, h: 2800, seed: 2121, treeN: 95, brushN: 60,
      clear: [[PS.DZ.x, PS.DZ.y, 260, 'soil'], [900, 2220, 300, 'soil'], [900, 1870, 140, 'small'], [PS.CAMP.x, PS.CAMP.y, 330, 'camp'], [900, 300, 150, 'quarry'], [900, 1190, 120, 'small'], [900, 1060, 120, 'small']],
      roads: [{ pts: PS_ROAD, w: 30 }],
      trails: [[[PS.RIDGE[0][0], PS.RIDGE[0][1]], [560, 500], [760, 600]], [[PS.RIDGE[1][0], PS.RIDGE[1][1]], [1240, 500], [1040, 600]]],
      brushF: [[520, 2400, 50], [1280, 2400, 50], [600, 2150, 44], [1200, 2180, 44], [560, 1350, 40], [1240, 1560, 40], [520, 820, 40], [1300, 820, 40]],
      noTree: (x, y, r) => inRock(PS_ROCK, x, y, r + 10) || Math.abs(y - PS.GORGE) < 60 + r || hyp(x - PS.CAMP.x, y - PS.CAMP.y) < 300 + r || y < 330 + r || (y > 1700 && y < 1900 && Math.abs(x - 900) < 260),
      obst, block: [...rockObst(PS_ROCK).map(([x, y, r]) => [x, y, r * 0.9]), ...PS_SPURS.map(([x, y, r]) => [x, y, r * 0.9]), [PS.LANDER.x, PS.LANDER.y, 40], ...PS_HUTS.map(([x, y]) => [x, y, 15])],
      paint(g) { paintPass(g); } };
  },
  setup() {
    const ms = G.ms = { beacon: 0, contested: false, beaconOn: false, fuse: -1, rock1: false, bridge: false, plug: false, waves: {}, engSaid: false, truckSaid: false, def: 0, def0: 1, workers: null, endT: -1 };
    SPEAKERS.ALLY = { tag: 'SGT. ODUYA', c: '#9fb4c2' }; SPEAKERS.PSENG = { tag: 'HALLORAN', c: '#d6a35c' }; this.lines = this._lines;
    opsStart(PS.DZ);
    // the rockfall, the cut bridge and the plug in the saddle: tagged obstacles that the engineers' work removes
    for (const [x, y, r] of psRockfall()) obstacles.push({ x, y, r, psRock: 1 });
    for (let y = PS.GORGE - 26; y <= PS.GORGE + 26; y += 13) for (let x = 868; x <= 932; x += 16) obstacles.push({ x, y, r: 12, psBridge: 1 });
    for (const [x, y, r] of psPlug()) obstacles.push({ x, y, r, psPlug: 1 });
    // the stockade: a palisade arc across the valley floor, the gate on the road. The rest of the ring is buried in the rock.
    this.stock = addRing({ cx: PS.SC.x, cy: PS.SC.y, R: PS.SR, team: 'n', style: 'vahlen', gates: [Math.PI / 2], hpMul: 0.9, n: 160,
      buried: s => s.x < 0 || s.x > 1800 || s.y < 0 || s.y > 2800 || inRock(PS_ROCK, s.x, s.y, 0) });
    G.groups.towers = { breakAt: 0, fleeTo: 'edge', label: 'towers', n0: 0, broken: false };
    this.towers = PS_TOWERS.map(([x, y]) => addTower(x, y, 'towers'));
    const rnd = mulberry32(21), near = (P, n, kinds, r0, r1, sx, sy) => Array.from({ length: n }, (_, i) => { const a = rnd() * TAU, r = r0 + rnd() * (r1 - r0); return [kinds[i % kinds.length], P.x + Math.cos(a) * r * (sx || 1), P.y + Math.sin(a) * r * (sy || 1)]; });
    // behind the stockade
    const st = near({ x: 900, y: 1990 }, 10, ['spear', 'spear', 'spear', 'archer'], 20, 170, 1.5, 0.35);
    for (const dx of [-170, -60, 60, 170]) st.push(['archer', 900 + dx, 2030, { keep: this.stock }]);
    group('stock', { breakAt: 0.3, label: 'stockade' }, st);
    // the switchbacks below the gorge, with a Thornback that grazes up there
    group('near', { breakAt: 0.35, label: 'war band', extra: { den: { x: 900, y: 1350, r: 330 } } }, [...near({ x: 900, y: 1330 }, 11, ['spear', 'spear', 'archer'], 30, 190, 1.4, 0.7), ['beast', 760, 1450]]);
    // across the gorge: they can't cross while the bridge is down, so they shoot
    group('far', { breakAt: 0.3, label: 'war band', extra: { den: { x: 900, y: 1010, r: 210 } } }, [...near({ x: 900, y: 1010 }, 6, ['spear'], 20, 150, 1.6, 0.3), ...near({ x: 900, y: 1060 }, 4, ['archer'], 40, 180, 1.6, 0.15)]);
    // the summit camp and its drummers
    group('summit', { breakAt: 0.3, drums: true, label: 'summit camp', extra: { den: { x: 900, y: 640, r: 360 } } }, [...near(PS.CAMP, 13, ['spear', 'spear', 'spear', 'archer'], 40, 260, 1.2, 0.8), ['beast', 760, 700]]);
    group('drummers', { breakAt: 0.2, label: 'drummers', extra: { den: { x: 900, y: 600, r: 380 } } }, near(PS.DRUM, 4, ['spear', 'spear', 'archer'], 30, 60));
    // the engineer detachment: Halloran's sappers, an escort squad and the truck
    this.eng = spawnAllySquad({ name: 'Halloran\'s team', lead: 'Halloran', x: 860, y: 2470, uni: ['#5d6458', '#6b4f2e', '#d08a2a'], color: '#d6a35c', hp: 100 });
    this.esc = spawnAllySquad({ name: 'Oduya\'s squad', lead: 'Oduya', x: 960, y: 2420, uni: 'colonial', color: '#9fb4c2', hp: 65 });
    this.truck = addStruct({ kind: 'hauler', type: 'psTruck', eng: true, name: 'ENGINEERS', x: 960, y: 2600, r: 22, a: -Math.PI / 2, hp: 1100, maxHp: 1100, sight: 150, armor: { arrow: 0.5, spear: 0.6, melee: 0.6, beast: 0.45 },
      psPath: [[955, 2520], [915, 2330]], path: [], wi: 0, driving: false, state: 'idle', speed: 0, wheel: 0, arrived: false, disabled: false });
    this.allies0 = allyMen();
  },
  start() { for (const l of this.lines.start) sayLine(l, 2); },
  // who does the work: the sappers while any live, our own people (at half pace) once they are gone
  workers() {
    const e = this.eng.members.filter(s => !s.dead);
    if (e.length) return { who: e, rate: 1 };
    return { who: G.ents.filter(u => (u.kind === 'soldier' || u.kind === 'mech') && !u.dead && !(u.squad && u.squad.ally)), rate: 0.5 };
  },
  work(P, dt, secs, foeTest) {
    const ms = G.ms, W = this.workers();
    ms.beaconOn = W.who.some(e => hyp(e.x - P.x, e.y - P.y) < 70);
    ms.contested = G.ents.some(e => isFoe(e) && hyp(e.x - P.x, e.y - P.y) < 118 && (!foeTest || foeTest(e)));
    if (ms.beaconOn && ms.contested && G.t - (ms.contT || -99) > 18) { ms.contT = G.t; sayKey('contested', {}, 2); }
    const truckOk = this.truck && !this.truck.dead;
    if (ms.beaconOn && !ms.contested) {
      const f0 = ms.beacon; ms.beacon = Math.min(1, ms.beacon + dt / secs * W.rate * (truckOk ? 1 : 0.7));
      if (f0 < 0.5 && ms.beacon >= 0.5) sayKey('drill', {}, 1);
      if (Math.random() < dt * 6) { const s = pick(W.who), a = rr(0, TAU); fx({ type: 'spark', x: s.x + Math.cos(s.face || 0) * 8, y: s.y + Math.sin(s.face || 0) * 8, vx: Math.cos(a) * 50, vy: Math.sin(a) * 50, drag: 0.1, life: 0.2, c: '250,220,150', layer: 1 }); }
    }
    return ms.beacon >= 1;
  },
  // the escort and the truck get through the stockade by the nearest hole; the gorge only by the bridge
  via(sq, x, y, mode, r) {
    if (!alive(sq)) return;
    const c = squadCenter(sq), rg = this.stock;
    const inC = hyp(c.x - rg.cx, c.y - rg.cy) < rg.R, inG = hyp(x - rg.cx, y - rg.cy) < rg.R;
    if (inC !== inG) {
      let gap = null, gd = 1e9; for (const s of rg.segs) if (s.dead && !s.buried) { const d = hyp(s.x - c.x, s.y - c.y); if (d < gd) { gd = d; gap = s; } }
      if (!gap) { allyGoal(sq, 900, 2250, 'push', 60); return; }
      const dx = (gap.x - rg.cx) / rg.R, dy = (gap.y - rg.cy) / rg.R, outP = { x: gap.x + dx * 70, y: gap.y + dy * 70 }, inP = { x: gap.x - dx * 80, y: gap.y - dy * 80 };
      const from = inC ? inP : outP, to = inC ? outP : inP;
      if (hyp(c.x - from.x, c.y - from.y) > 60) allyGoal(sq, from.x, from.y, 'push', 40); else allyGoal(sq, to.x, to.y, 'push', 30);
      return;
    }
    const sN = psNorth(c.y), gN = psNorth(y);
    if (sN !== gN && G.ms.bridge) {
      const a = { x: 900, y: PS.GORGE + 62 }, b = { x: 900, y: PS.GORGE - 62 }, from = sN ? b : a, to = sN ? a : b;
      if (Math.abs(c.x - 900) > 26 || Math.abs(c.y - PS.GORGE) > 70) { allyGoal(sq, from.x, from.y, 'push', 22); return; }
      allyGoal(sq, to.x, to.y, 'push', 22); return;
    }
    allyGoal(sq, x, y, mode || 'push', r || 50);
  },
  steer() {
    const ms = G.ms, o = G.obj, E = this.eng, S = this.esc;
    if (E) E.psWork = false;
    const workAt = P => { if (!alive(E)) return; E.psWork = true; const c = squadCenter(E); E.order = hyp(c.x - P.x, c.y - P.y) > 150 ? { type: 'hold', x: c.x + (P.x - c.x) * Math.min(1, 120 / hyp(c.x - P.x, c.y - P.y)), y: c.y + (P.y - c.y) * Math.min(1, 120 / hyp(c.x - P.x, c.y - P.y)) } : { type: 'hold', x: P.x, y: P.y + 6 }; };
    const breach = this.stock.segs.some(s => s.dead && !s.buried);
    if (o === 0) { this.via(E, 880, 2420, 'hold', 50); if (breach) this.via(S, 900, 1990, 'push', 60); else this.via(S, 900, 2340, 'hold', 50); }
    else if (o === 1) { workAt(PS.W1); this.via(S, 830, 1900, 'hold', 40); }
    else if (o === 2) {
      const nearClear = G.ents.filter(e => isFoe(e) && !psNorth(e.y) && e.y < 1720 && hyp(e.x - PS.W2.x, e.y - PS.W2.y) < 340).length <= 2;
      if (ms.bridgeGo || nearClear) { ms.bridgeGo = true; workAt(PS.W2); this.via(S, 835, 1255, 'hold', 40); }
      else { this.via(E, 900, 1765, 'hold', 50); this.via(S, 900, 1715, 'hold', 50); }
    }
    else if (o === 3) { this.via(S, 900, 1060, 'hold', 50); this.via(E, 900, 1215, 'hold', 40); }
    else { if (ms.fuse > 0 || ms.plug) this.via(E, 900, 520, 'hold', 40); else workAt(PS.W3); this.via(S, 840, 405, 'hold', 50); }
    for (const sq of [S, E]) if (alive(sq)) { if (sq.psWork) sq.aiT = 1e9; else this.think(sq); }
  },
  truckTo(pts) { const h = this.truck; if (!h || h.dead) return; h.psPath = pts; h.wi = 0; h.arrived = false; },
  // the truck rolls on whenever no spear is at its doors and someone friendly is within shouting distance
  drive(dt) {
    const h = this.truck; if (!h || h.dead || h.arrived || !h.psPath || !h.psPath.length) return;
    const wp = h.psPath[h.wi], threat = nativesNear(h, 90);
    const friends = G.ents.some(e => (e.kind === 'soldier' || e.kind === 'mech' || e.kind === 'pony' || e.kind === 'veh') && !e.dead && !e.downed && hyp(e.x - h.x, e.y - h.y) < 420);
    h.state = threat ? 'threat' : friends ? 'moving' : 'waiting';
    h.speed += clamp((h.state === 'moving' ? 20 * terrainSpeed(h) : 0) - h.speed, -24 * dt, 8 * dt);
    if (h.speed > 0.1) { h.a = turnTo(h.a, Math.atan2(wp[1] - h.y, wp[0] - h.x), 1.1 * dt); h.x += Math.cos(h.a) * h.speed * dt; h.y += Math.sin(h.a) * h.speed * dt; h.wheel += h.speed * dt; }
    if (hyp(wp[0] - h.x, wp[1] - h.y) < 22) { h.wi++; if (h.wi >= h.psPath.length) { h.arrived = true; h.speed = 0; } }
  },
  // the allies' brain, after allyThink: but only foes we can actually shoot (towers and their perched archers never
  // pin a squad down), and nobody tries to close in on Oskai across the gorge while the bridge is out
  think(sq) {
    sq.aiT = 1e9;
    const c = squadCenter(sq), g = sq.goal || { x: c.x, y: c.y, mode: 'hold', r: 50 }, range = (G.weap[sq.weapon] || G.weap.rifle).range;
    let foe = null, fd = 1e9;
    for (const e of G.ents) if (isFoe(e)) { const d = hyp(e.x - c.x, e.y - c.y); if (d < fd) { fd = d; foe = e; } }
    const gd = hyp(g.x - c.x, g.y - c.y), reach = foe && (G.ms.bridge || psNorth(foe.y) === psNorth(c.y));
    if (foe && fd < range * 0.85 && (g.mode === 'push' || gd < (g.r || 50) + 220)) { sq.order = { type: 'hold', x: c.x, y: c.y }; return; }
    if (foe && reach && g.mode === 'push' && fd < range * 1.7) { const k = Math.min(fd - range * 0.6, 50) / fd; sq.order = { type: 'hold', x: c.x + (foe.x - c.x) * k, y: c.y + (foe.y - c.y) * k }; return; }
    if (gd > (g.r || 50)) { const k = Math.min(gd, 90) / gd; sq.order = { type: 'hold', x: c.x + (g.x - c.x) * k, y: c.y + (g.y - c.y) * k }; return; }
    sq.order = { type: 'hold', x: g.x, y: g.y };
  },
  count(test, gids) { return G.ents.filter(e => isFoe(e) && e.kind !== 'tower' && test(e)).length + G.spawnQ.filter(q => (gids || []).includes(q.gid)).length; },
  update(dt) {
    const ms = G.ms;
    if ((ms.steerT = (ms.steerT || 0) - dt) <= 0) { ms.steerT = 0.6; this.steer(); }
    this.drive(dt);
    if (!ms.engGone && this.eng.members.every(s => s.dead)) { ms.engGone = true; sayKey('engGone', {}, 3); }
    const h = this.truck; if (h && h.dead && !ms.truckSaid) { ms.truckSaid = true; sayKey('truckLost', {}, 2); }
    if (h && !h.dead && h.hp < h.maxHp * 0.35 && !ms.truckLow) { ms.truckLow = true; sayKey('truckLow', {}, 2); }
    if (G.obj === 0) {
      ms.def = this.count(e => e.group === 'stock' || psInStock(e.x, e.y), ['stock']);
      if (this.stock.segs.some(s => s.dead && !s.buried) && ms.def <= 2) completeObj();
    }
    if (G.obj === 1) {
      const el = G.t - ms.o1T;
      if (el > 3 && !ms.waves.g1) { ms.waves.g1 = true; edgeWave(threatList(['spear', 'spear', 'spear', 'spear', 'archer', 'archer']), 'gully1', [PS.GULLY[0]], PS.W1, 0); sayKey('gully', { DIR: 'west' }, 2); }
      if (el > 17 && !ms.waves.g2) { ms.waves.g2 = true; edgeWave(threatList(['spear', 'spear', 'spear', 'spear', 'spear', 'archer']), 'gully2', [PS.GULLY[1]], PS.W1, 0); sayKey('gully', { DIR: 'east' }, 2); }
      if (el > 31 && !ms.waves.g3) { ms.waves.g3 = true; edgeWave(threatList(['spear', 'spear', 'spear', 'archer']), 'gully3', [PS.GULLY[0], PS.GULLY[1]], PS.W1, 0); sayKey('gully', { DIR: 'west' }, 1); }
      if (ms.fuse < 0 && this.work(PS.W1, dt, 40, e => e.y > PS.ROCK1.y + 20)) { ms.fuse = 3; sayKey('fire', {}, 3); }
      if (ms.fuse > 0) { ms.fuse -= dt; if (ms.fuse <= 0) { ms.fuse = -1; this.blast(PS.ROCK1, 'psRock', 90); ms.rock1 = true; sayKey('rockGone', {}, 2); completeObj(); } }
    }
    if (G.obj === 2) {
      if (ms.bridgeGo && !ms.waves.e1 && ms.beacon > 0.15) { ms.waves.e1 = true; sayKey('bridgeWork', {}, 2); }
      if (ms.bridgeGo && !ms.waves.e2 && ms.beacon > 0.35) { ms.waves.e2 = true; edgeWave(threatList(['spear', 'spear', 'spear', 'spear', 'archer', 'archer']), 'east', PS.EAST, PS.W2, 0); sayKey('gully', { DIR: 'east' }, 2); }
      if (ms.bridgeGo && !ms.waves.e3 && ms.beacon > 0.7) { ms.waves.e3 = true; edgeWave(threatList(['spear', 'spear', 'spear', 'spear', 'archer']), 'west', PS.WEST, PS.W2, 0); sayKey('gully', { DIR: 'west' }, 2); }
      // across the gorge does not count: they cannot reach the bridge until it is back up
      if (this.work(PS.W2, dt, 50, e => !psNorth(e.y))) { ms.bridge = true; obstacles = obstacles.filter(o => !o.psBridge); sayKey('bridgeDone', {}, 3); sfx('clank', 1, PS.BRIDGE.x, PS.BRIDGE.y); completeObj(); }
    }
    if (G.obj === 3) {
      ms.def = this.count(e => psNorth(e.y) && e.y > 330, ['summit', 'drummers', 'far']);
      if (ms.def <= 2) completeObj();
    }
    if (G.obj === 4) {
      const el = G.t - ms.o4T;
      if (el > 5 && !ms.waves.r1) { ms.waves.r1 = true; edgeWave(threatList(['spear', 'spear', 'spear', 'spear', 'spear', 'archer', 'archer']), 'ridge1', [PS.RIDGE[0]], PS.W3, 0); sayKey('ridge', { DIR: 'west' }, 2); }
      if (el > 20 && !ms.waves.r2) { ms.waves.r2 = true; edgeWave(threatList(['spear', 'spear', 'spear', 'spear', 'archer', 'archer']), 'ridge2', [PS.RIDGE[1]], PS.W3, 0); sayKey('ridge', { DIR: 'east' }, 2); }
      if (el > 34 && !ms.waves.r3) { ms.waves.r3 = true; edgeWave(threatList(['spear', 'spear', 'spear', 'archer']), 'ridge3', PS.RIDGE, PS.W3, 0); sayKey('ridge', { DIR: 'west' }, 1); }
      if (ms.fuse < 0 && !ms.plug && this.work(PS.W3, dt, 45)) { ms.fuse = 6; sayKey('plant', {}, 3); ms.steerT = 0; }
      if (ms.fuse > 0) { ms.fuse -= dt; if (ms.fuse <= 0) { ms.fuse = -1; ms.plug = true; this.blast(PS.PLUG, 'psPlug', 130, true); ms.endT = G.t + 3; } }
      if (ms.plug && ms.endT > 0 && G.t >= ms.endT) endGame(true);
    }
  },
  // a charge goes off: the rock it held comes apart, the obstacles with that tag go, and anything Oskai nearby is hurt
  blast(P, tag, R, big) {
    obstacles = obstacles.filter(o => !o[tag]);
    explode(P.x, P.y, R, big ? 160 : 60, 1);
    for (let i = 0; i < (big ? 18 : 10); i++) smoke(P.x + rr(-R * 0.7, R * 0.7), P.y + rr(-R * 0.4, R * 0.4), rr(10, 18), rr(24, 40), '96,90,78');
    for (let i = 0; i < (big ? 24 : 12); i++) fx({ type: 'spark', x: P.x, y: P.y, vx: rr(-1, 1) * 260, vy: rr(-1, 1) * 260, drag: 0.05, life: rr(0.3, 0.7), c: '240,190,120', layer: 1 });
    G.shake = Math.min(big ? 9 : 6, G.shake + (big ? 8 : 5)); sfx('boom', 1, P.x, P.y); if (big) sfx('boom', 1, P.x + 30, P.y);
  },
  onObj(i) {
    const ms = G.ms; ms['o' + i + 'T'] = G.t; ms.beacon = 0; ms.contested = false; ms.beaconOn = false;
    sayKey('o' + i, {}, 2);
    if (i === 1) {
      // the truck goes through the gate: if we broke in somewhere else, the engineers open the gate for it
      const gate = this.stock.segs.find(s => s.gate);
      if (gate && !gate.dead) { sayKey('gate', {}, 2); explode(gate.x, gate.y, 50, 0, 1); damage(gate, gate.hp + 1, 'blast', null); }
      this.truckTo([[905, 2200], [900, 2100], [886, 1990], [900, 1940]]);
    }
    if (i === 2) this.truckTo([[900, 1830], [900, 1740], [870, 1660], [990, 1590], [820, 1500], [985, 1415], [880, 1335]]);
    if (i === 3) { this.truckTo([[900, 1240], [900, 1060], [900, 960]]); ms.def0 = Math.max(1, this.count(e => psNorth(e.y) && e.y > 330, ['summit', 'drummers', 'far'])); }
    if (i === 4) this.truckTo([[905, 860], [900, 640], [900, 455]]);
  },
  // when a lead falls the next one takes the radio; when a whole squad is gone its voice leaves the mission's lines
  onAllyDown(e) {
    const ms = G.ms, sq = e.squad, live = sq.members.filter(s => !s.dead);
    if (sq === this.eng) {
      if (live.length && e.name === sq.lead) { sq.lead = live[0].name; SPEAKERS.PSENG = { tag: 'SAPPER ' + live[0].name.toUpperCase(), c: '#d6a35c' }; }
      if (!live.length) this.mute('PSENG');
      else if (G.allyDownT !== G.t && G.t - (ms.engDownT || -99) > 6) { ms.engDownT = G.t; sayKey('engDown', {}, 2); }
    }
    if (sq === this.esc) {
      if (live.length && e.name === sq.lead) { sq.lead = live[0].name; SPEAKERS.ALLY = { tag: 'CPL. ' + live[0].name.toUpperCase(), c: '#9fb4c2' }; }
      if (!live.length) this.mute('ALLY');
    }
  },
  mute(who) { this.lines = Object.fromEntries(Object.entries(this.lines).map(([k, v]) => [k, v.filter(l => l[0] !== who)])); },
  onHauler() {},
  marker() {
    const ms = G.ms;
    const nearestFoe = (test, P) => { const f = G.mech && !G.mech.dead && !G.mech.absent ? G.mech : psNearestOurs(P) || P; let b = null, bd = 1e9; for (const e of G.ents) if (isFoe(e) && e.kind !== 'tower' && test(e)) { const d = hyp(e.x - f.x, e.y - f.y); if (d < bd) { bd = d; b = e; } } return b; };
    switch (G.obj) {
      case 0: {
        if (!this.stock.segs.some(s => s.dead && !s.buried)) return { x: PS.SGATE.x, y: PS.SGATE.y, r: 90, label: 'STOCKADE' };
        const b = nearestFoe(e => psInStock(e.x, e.y), PS.SGATE); if (b) return b.seen ? { x: b.x, y: b.y, r: 26, label: 'DEFENDERS' } : { x: b.x, y: b.y, r: 110, label: 'DEFENDERS', search: true };
        return { x: 900, y: 2050, r: 150, label: 'STOCKADE' };
      }
      case 1: return { x: PS.W1.x, y: PS.W1.y, r: 70, label: ms.fuse > 0 ? 'FIRE IN THE HOLE' : 'ROCKFALL', prog: ms.beacon };
      case 2: {
        if (!ms.bridgeGo) { const b = nearestFoe(e => !psNorth(e.y) && hyp(e.x - PS.W2.x, e.y - PS.W2.y) < 300, PS.W2); if (b) return b.seen ? { x: b.x, y: b.y, r: 26, label: 'BRIDGEHEAD' } : { x: b.x, y: b.y, r: 110, label: 'BRIDGEHEAD', search: true }; }
        return { x: PS.W2.x, y: PS.W2.y, r: 70, label: 'BRIDGE', prog: ms.beacon };
      }
      case 3: {
        if (ms.def <= 8) { const b = nearestFoe(e => psNorth(e.y) && e.y > 330, PS.CAMP); if (b) return b.seen ? { x: b.x, y: b.y, r: 26, label: 'SUMMIT CAMP' } : { x: b.x, y: b.y, r: 110, label: 'SUMMIT CAMP', search: true }; }
        return { x: PS.CAMP.x, y: PS.CAMP.y, r: 220, label: 'SUMMIT CAMP' };
      }
      case 4: return { x: PS.W3.x, y: PS.W3.y, r: 70, label: ms.fuse > 0 ? 'GET CLEAR' : 'SADDLE', prog: ms.plug ? 1 : ms.beacon };
    }
    return null;
  },
  sub() {
    const ms = G.ms, eng = this.eng.members.filter(s => !s.dead).length, who = eng ? `${eng} sappers` : 'our people packing charges';
    if (G.obj === 0) { const w = this.stock.segs.reduce((m, s) => s.dead || s.buried ? m : Math.min(m, s.hp / s.maxHp), 1); return { f: this.stock.segs.some(s => s.dead && !s.buried) ? 1 - Math.min(1, ms.def / 12) : w, txt: this.stock.segs.some(s => s.dead && !s.buried) ? `${ms.def} defenders left` : `stockade ${Math.round(w * 100)}%` }; }
    if (G.obj === 1 || G.obj === 4) return { f: ms.beacon, txt: ms.plug ? 'the pass is open' : ms.fuse > 0 ? `charge blows in ${Math.ceil(ms.fuse)}` : `${ms.contested ? 'contested' : ms.beaconOn ? 'drilling ' + Math.floor(ms.beacon * 100) + '%' : 'no one at the face'} · ${who}` };
    if (G.obj === 2) return { f: ms.beacon, txt: !ms.bridgeGo ? `clear the bridgehead · ${who}` : `${ms.contested ? 'contested' : ms.beaconOn ? 'bridge ' + Math.floor(ms.beacon * 100) + '%' : 'no one on the bridge'} · ${who}` };
    if (G.obj === 3) return { f: clamp(ms.def / ms.def0, 0, 1), txt: `${ms.def} left on the summit` };
    return null;
  },
  fail: () => false,
  engAlive() { return this.eng ? this.eng.members.filter(s => !s.dead).length : 0; },
  ledger(win) { return [['Colonial Authority contract', win ? 190000 : 0], ['All four sappers home', win && this.engAlive() === 4 ? 40000 : 0], ['Bounty', G.kills * 500]]; },
  endStat() { return `<div><dt>Sappers</dt><dd>${this.engAlive()} of 4</dd></div><div><dt>Colonial losses</dt><dd>${G.allyLost || 0} of ${this.allies0 || 8}</dd></div>`; },
  scout: () => [PS.SGATE, PS.ROCK1, PS.BRIDGE],
  drawExtra() { drawPassLive(); },
};
// ---------- the contract ----------
CINFO.pass = c => ({ type: 'ENGINEERS · JOINT OP', cls: 'colony', title: 'Open the pass', blurb: 'The Colonial Authority is driving a road through the High Notch to the eastern valleys, and the Oskai hold the pass. Go up with Chief Engineer Halloran\'s sappers and keep the Oskai off them while they blast the rockfall, rebuild the cut bridge and blow the plug out of the saddle.', pay: '190,000 cr + 40,000 cr if all four sappers come home + 500 cr a kill', client: 'Colonial Authority', tier: 3 });
OFFERS.push((add, U) => { if (U || (founded() && SAVE.day >= 7 && Math.random() < 0.2)) add('pass', { today: true }); });
RESULTS.pass = win => win
  ? (MISSIONS.pass.eng && !MISSIONS.pass.engAlive()
    ? { t: 'The High Notch is open. Halloran\'s sappers did not come home, so our own people packed the last charges. The Authority\'s road goes through to the eastern valleys.', k: 'good' }
    : { t: 'The High Notch is open. Halloran\'s sappers blew the saddle and the Authority\'s road goes through to the eastern valleys.', k: 'good' })
  : { t: 'The pass is still shut. Halloran says the rock will keep.', k: 'bad' };

// ---------- geometry ----------
// the gorge across the valley: three rows of circles from wall to wall, broken only where the bridge stands
function psGorgeCircles() {
  const out = [];
  for (const dy of [-22, 0, 22]) for (let x = 380; x <= 1420; x += 22) if (Math.abs(x - 900) > 40) out.push([x, PS.GORGE + dy, 14]);
  return out;
}
// the piles as drawn: each collision circle becomes a couple of jumbled boulders, with rubble spilled in front
function psPile(circles, seed, spill) {
  const rnd = mulberry32(seed), out = [];
  for (const [x, y, r] of circles) for (let k = 0; k < 2; k++) out.push([x + (rnd() - 0.5) * 22, y + (rnd() - 0.5) * 18, r * (0.65 + rnd() * 0.5), (rnd() * 1e6) | 0]);
  const x0 = circles[0][0], x1 = circles[circles.length - 1][0];
  for (let i = 0; i < 22; i++) out.push([x0 + rnd() * (x1 - x0), circles[0][1] + (rnd() < 0.5 ? -1 : 1) * (26 + rnd() * spill), 4 + rnd() * 7, (rnd() * 1e6) | 0]);
  return out.sort((a, b) => a[1] - b[1]);
}
let PS_FALL = null, PS_PLUGD = null;
function psRockfall() { const out = []; for (const [dy, x0] of [[-12, 702], [16, 712]]) for (let x = x0; x <= 1100; x += 30) out.push([x, PS.ROCK1.y + dy, 24]); return out; }
function psPlug() { const out = []; for (const [dy, x0] of [[-18, 790], [14, 800]]) for (let x = x0; x <= 1010; x += 30) out.push([x, PS.PLUG.y + dy, 25]); return out; }

// ---------- art ----------
function paintPass(g) {
  const rnd = mulberry32(2121);
  // scree and grass on the climb: lighter, stonier ground the higher it goes
  for (let i = 0; i < 1600; i++) { const x = rnd() * 1800, y = rnd() * 2800; if (inRock(PS_ROCK, x, y, 0)) continue; const k = 1 - y / 2800; g.fillStyle = rnd() < 0.5 ? `rgba(110,104,88,${0.12 + k * 0.18})` : `rgba(40,36,28,${0.1 + k * 0.1})`; g.fillRect(x, y, 3 + rnd() * 6, 2 + rnd() * 4); }
  // contour lines on the switchback slope
  g.strokeStyle = 'rgba(30,26,20,.28)'; g.lineWidth = 1.4;
  for (let y = 1260; y < 1700; y += 34) { g.beginPath(); for (let x = 440; x <= 1360; x += 20) { const yy = y + Math.sin(x * 0.012 + y) * 6; x === 440 ? g.moveTo(x, yy) : g.lineTo(x, yy); } g.stroke(); }
  // the gorge: a dark cut with lit rims and strata, painted before the rock so the rock masses cap its ends
  g.save(); g.beginPath(); g.moveTo(300, PS.GORGE - 30);
  for (let x = 300; x <= 1500; x += 20) g.lineTo(x, PS.GORGE - 30 + Math.sin(x * 0.03) * 4);
  for (let x = 1500; x >= 300; x -= 20) g.lineTo(x, PS.GORGE + 30 + Math.sin(x * 0.027 + 1) * 4);
  g.closePath(); const gg = g.createLinearGradient(0, PS.GORGE - 30, 0, PS.GORGE + 30); gg.addColorStop(0, '#2a261f'); gg.addColorStop(0.35, '#0c0b09'); gg.addColorStop(0.7, '#070605'); gg.addColorStop(1, '#1d1a15');
  g.fillStyle = gg; g.fill(); g.clip();
  g.strokeStyle = 'rgba(90,80,64,.25)'; g.lineWidth = 1; for (let k = 0; k < 40; k++) { const x = 300 + rnd() * 1200, y = PS.GORGE - 26 + rnd() * 52; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 10 + rnd() * 30, y + rnd() * 3); g.stroke(); }
  g.restore();
  g.strokeStyle = 'rgba(190,176,148,.32)'; g.lineWidth = 2.4; g.beginPath(); for (let x = 300; x <= 1500; x += 20) { const y = PS.GORGE - 31 + Math.sin(x * 0.03) * 4; x === 300 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke();
  g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = 3; g.beginPath(); for (let x = 300; x <= 1500; x += 20) { const y = PS.GORGE + 31 + Math.sin(x * 0.027 + 1) * 4; x === 300 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke();
  for (const [i, p] of PS_ROCK.entries()) paintRock(g, p, 2121 + i * 7);
  // gully mouths in the rock walls where the Oskai come down, and the ridge trails over the bowl
  for (const [x, y] of [...PS.GULLY, ...PS.EAST, ...PS.RIDGE]) { const a = x < 900 ? Math.PI : 0; const gr = g.createRadialGradient(x, y, 4, x, y, 60); gr.addColorStop(0, 'rgba(8,7,5,.75)'); gr.addColorStop(1, 'rgba(8,7,5,0)'); g.fillStyle = gr; g.beginPath(); g.ellipse(x + Math.cos(a) * 30, y, 60, 26, 0, 0, TAU); g.fill(); }
  for (const [x, y, r] of PS_SPURS) drawBoulder(g, x, y, r, (x * 7 + y) | 0);
  // the engineers' survey: red-flagged stakes along the line of the road
  for (let i = 1; i < PS_ROAD.length - 1; i++) { const [x0, y0] = PS_ROAD[i], [x1, y1] = PS_ROAD[i + 1]; for (let t = 0; t < 1; t += 0.5) { const x = x0 + (x1 - x0) * t + 22, y = y0 + (y1 - y0) * t; g.strokeStyle = '#3b2f22'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - 9); g.stroke(); g.fillStyle = '#c4462e'; g.beginPath(); g.moveTo(x, y - 9); g.lineTo(x + 6, y - 7); g.lineTo(x, y - 5); g.fill(); } }
  // the summit camp: huts round a trodden yard, fire pits, the drum platform under the saddle
  for (const [x, y] of PS_HUTS) drawHut(g, x, y, 17, rnd);
  for (const [x, y] of [[800, 700], [1010, 610], [880, 780]]) drawFirePit(g, x, y, 7);
  g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.arc(PS.DRUM.x + 3, PS.DRUM.y + 4, 34, 0, TAU); g.fill();
  g.fillStyle = '#4a4033'; g.beginPath(); g.arc(PS.DRUM.x, PS.DRUM.y, 32, 0, TAU); g.fill();
  g.fillStyle = '#5c5144'; for (let k = 0; k < 14; k++) { const a = k / 14 * TAU; g.beginPath(); g.arc(PS.DRUM.x + Math.cos(a) * 30, PS.DRUM.y + Math.sin(a) * 30, 5, 0, TAU); g.fill(); }
  g.fillStyle = '#6b4a2c'; g.beginPath(); g.arc(PS.DRUM.x, PS.DRUM.y, 17, 0, TAU); g.fill(); g.fillStyle = '#c9a678'; g.beginPath(); g.arc(PS.DRUM.x, PS.DRUM.y, 13, 0, TAU); g.fill();
  g.strokeStyle = '#5a3c22'; g.lineWidth = 1.2; for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; g.beginPath(); g.moveTo(PS.DRUM.x + Math.cos(a) * 13, PS.DRUM.y + Math.sin(a) * 13); g.lineTo(PS.DRUM.x + Math.cos(a) * 17, PS.DRUM.y + Math.sin(a) * 17); g.stroke(); }
  // the saddle: worn ground under the plug, the road running on north through the notch
  g.fillStyle = 'rgba(80,74,62,.4)'; g.fillRect(830, -10, 140, 250);
  paintDZ(g, PS.DZ, PS.LANDER, 'DZ-23', -0.35);
  g.fillStyle = 'rgba(220,178,78,.4)'; g.font = '14px "Saira Stencil One", Impact, sans-serif'; g.textAlign = 'center'; g.fillText('HIGH NOTCH', 900, 120);
}
// what changes as the engineers work: the rockfall, the bridge, the plug, and their truck
function drawPassLive() {
  const ms = G.ms, m = M;
  // the rockfall across the neck, or what is left of it pushed against the walls
  PS_FALL = PS_FALL || psPile(psRockfall(), 77, 34); PS_PLUGD = PS_PLUGD || psPile(psPlug(), 91, 28);
  if (!ms.rock1) { for (const [x, y, r, sd] of PS_FALL) drawBoulder(ctx, x, y, r + 3, sd); if (G.obj === 1 && ms.beacon > 0) psCharges(PS.ROCK1, 5, ms.beacon); }
  else for (const [x, y, r] of [[730, 1800, 14], [1070, 1790, 13], [760, 1745, 11], [1050, 1740, 12], [940, 1770, 7], [860, 1795, 6]]) drawBoulder(ctx, x, y, r, (x + y) | 0);
  // the rope bridge: two anchor posts each side; cut, it is a pair of ragged stubs hanging into the gorge
  const B = PS.BRIDGE, y0 = B.y - 34, y1 = B.y + 34;
  ctx.fillStyle = '#3e3022'; for (const x of [872, 928]) for (const y of [y0 - 4, y1 + 4]) { ctx.beginPath(); ctx.arc(x, y, 3.4, 0, TAU); ctx.fill(); }
  const built = ms.bridge ? 1 : G.obj === 2 && ms.bridgeGo ? ms.beacon : 0;
  ctx.strokeStyle = '#7a6448'; ctx.lineWidth = 1.4;
  if (ms.bridge) { for (const x of [873, 927]) { ctx.beginPath(); ctx.moveTo(x, y0 - 4); ctx.lineTo(x, y1 + 4); ctx.stroke(); } }
  // planks: from the near side out, as far as the work has got; the far stub stays a stub until it is joined
  const plank = (y, ok) => { ctx.fillStyle = ok ? '#6a5236' : '#4e3c28'; ctx.fillRect(875, y - 2, 50, 4); ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 0.6; ctx.strokeRect(875, y - 2, 50, 4); };
  for (let y = y1; y >= y0; y -= 5.5) { const f = (y1 - y) / (y1 - y0); if (ms.bridge || f <= built || f < 0.16 || f > 0.86) plank(y, ms.bridge || f <= built); }
  if (!ms.bridge) { ctx.strokeStyle = 'rgba(120,98,70,.7)'; ctx.lineWidth = 1; for (const x of [874, 926]) { ctx.beginPath(); ctx.moveTo(x, y0 + 6); ctx.quadraticCurveTo(x + 3, B.y - 12, x - 2, B.y - 2); ctx.moveTo(x, y1 - 6); ctx.quadraticCurveTo(x - 3, B.y + 12, x + 2, B.y + 2); ctx.stroke(); } }
  // the plug of piled rock and stakes in the saddle, and after the blast the crater it leaves
  if (!ms.plug) {
    for (const [x, y, r, sd] of PS_PLUGD) drawBoulder(ctx, x, y, r + 3, sd);
    ctx.strokeStyle = '#6f5a3e'; ctx.lineWidth = 2; for (let x = 800; x <= 1000; x += 16) { ctx.beginPath(); ctx.moveTo(x, PS.PLUG.y + 30); ctx.lineTo(x + 3, PS.PLUG.y + 42); ctx.stroke(); }
    if (G.obj === 4 && ms.beacon > 0) psCharges({ x: PS.PLUG.x, y: PS.PLUG.y + 28 }, 7, ms.beacon);
  } else { const gr = ctx.createRadialGradient(PS.PLUG.x, PS.PLUG.y, 10, PS.PLUG.x, PS.PLUG.y, 110); gr.addColorStop(0, 'rgba(12,10,8,.6)'); gr.addColorStop(1, 'rgba(12,10,8,0)'); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(PS.PLUG.x, PS.PLUG.y, 110, 0, TAU); ctx.fill(); for (const [x, y, r] of [[760, 260, 14], [1050, 250, 12], [820, 180, 9], [990, 170, 10], [700, 320, 8], [1110, 300, 9]]) drawBoulder(ctx, x, y, r, (x * 2 + y) | 0); }
}
// red-capped charges along a rock face, blinking once they are wired
function psCharges(P, n, f) {
  const k = Math.ceil(n * f);
  for (let i = 0; i < k; i++) { const x = P.x - (n - 1) * 16 + i * 32, y = P.y + (i % 2 ? 4 : -4); ctx.fillStyle = '#7a2a1c'; rrect(ctx, x - 3, y - 2, 6, 4, 1); ctx.fill(); ctx.fillStyle = (G.t * 3 + i) % 2 < 1 ? '#ff5a3a' : '#5a1a10'; ctx.beginPath(); ctx.arc(x, y - 3, 1.2, 0, TAU); ctx.fill(); }
  if (k > 1) { ctx.strokeStyle = 'rgba(30,24,16,.7)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(P.x - (n - 1) * 16, P.y); ctx.lineTo(P.x - (n - 1) * 16 + (k - 1) * 32, P.y); ctx.stroke(); }
}
// the engineers' truck: Colonial blue-grey, a dozer blade on the nose, a small crane and crates of explosive on the bed
function drawPsTruck(h, wreck) {
  const dn = wreck || h.dead;
  ctx.save(); ctx.translate(h.x, h.y); ctx.rotate(h.a || 0);
  ctx.fillStyle = 'rgba(0,0,0,.4)'; rrect(ctx, -32, -12, 74, 30, 6); ctx.fill();
  ctx.fillStyle = '#141412'; for (const wx of [-22, -8, 20]) for (const s of [-1, 1]) { ctx.save(); ctx.translate(wx, s * 13); rrect(ctx, -6, -3.5, 12, 7, 2); ctx.fill(); ctx.restore(); }
  ctx.fillStyle = '#2c2d29'; rrect(ctx, -32, -11, 64, 22, 3); ctx.fill();
  // the bed: a flat deck with crates of charges and a coil of cable
  ctx.fillStyle = dn ? '#26272a' : '#56626a'; rrect(ctx, -33, -13, 42, 26, 3); ctx.fill();
  if (!dn) { for (const [x, y] of [[-27, -7], [-27, 3], [-17, -7]]) { ctx.fillStyle = '#7a2a1c'; ctx.fillRect(x, y, 9, 7); ctx.fillStyle = '#d6a35c'; ctx.fillRect(x + 1, y + 2.6, 7, 1.6); } ctx.strokeStyle = '#2b2b26'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(-11, 5, 5, 0, TAU); ctx.stroke(); }
  // the crane: a short boom over the bed
  ctx.strokeStyle = dn ? '#2a2a26' : '#d6a35c'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(4, -6); ctx.lineTo(-20, 4); ctx.stroke(); ctx.fillStyle = dn ? '#222' : '#3d3f3a'; ctx.beginPath(); ctx.arc(4, -6, 3.5, 0, TAU); ctx.fill();
  hazard(ctx, -33, -13, 4, 26);
  // the cab and the blade
  ctx.fillStyle = dn ? '#2a2b2c' : '#6b7880'; rrect(ctx, 11, -12, 21, 24, 4); ctx.fill();
  ctx.fillStyle = '#15191a'; rrect(ctx, 24, -9, 6, 18, 2); ctx.fill();
  ctx.fillStyle = dn ? '#1d1d1b' : '#3c3d38'; ctx.fillRect(32, -15, 3, 30); ctx.fillStyle = dn ? '#2a2620' : '#c9a24a'; ctx.beginPath(); ctx.moveTo(35, -16); ctx.lineTo(40, -14); ctx.lineTo(40, 14); ctx.lineTo(35, 16); ctx.closePath(); ctx.fill();
  if (!dn) hazard(ctx, 36, -14, 3, 28);
  if (!dn) { ctx.fillStyle = (G && G.t * 2 % 1 < 0.5) ? '#ff9a3a' : '#7a3a10'; ctx.beginPath(); ctx.arc(16, 0, 2.2, 0, TAU); ctx.fill(); }
  ctx.restore();
}
// once the bridge is back up, anything crossing the gorge goes by the bridge: to its near end, then over
const _psRoute = routePoint;
routePoint = function (e, tx, ty) {
  if (M && M.id === 'pass' && G.ms && G.ms.bridge) {
    const a = e.y < PS.GORGE, b = ty < PS.GORGE;
    if (a !== b && Math.abs(e.y - PS.GORGE) < 420) {
      if (Math.abs(e.x - 900) < 22 && Math.abs(e.y - PS.GORGE) < 66) return { x: 900, y: PS.GORGE + (a ? 64 : -64) };
      return { x: 900, y: PS.GORGE + (a ? -60 : 60) };
    }
  }
  return _psRoute(e, tx, ty);
};
const _psDrawHauler = drawHauler;
drawHauler = function (h, wreck) { if (h.eng || h.type === 'psTruck') drawPsTruck(h, wreck); else _psDrawHauler(h, wreck); };
