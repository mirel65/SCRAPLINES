// ================= shared helpers for the newer missions =================
function opsStart(DZ, face) {
  const f = face ?? -Math.PI / 2;
  spawnMech(DZ.x, DZ.y - 72, f); spawnSquads(CTX.team, DZ.x, DZ.y - 10, f);
  G.heal = { x: DZ.x, y: DZ.y, r: 170 }; exploreCircle(DZ.x, DZ.y, 300);
}
const groupLeft = gid => G.ents.filter(e => e.team === 'n' && !e.dead && !e.flee && e.group === gid).length + G.spawnQ.filter(q => q.gid === gid).length;
const foesWithin = (P, r0, r1) => G.ents.filter(e => isFoe(e) && hyp(e.x - P.x, e.y - P.y) < r1 && hyp(e.x - P.x, e.y - P.y) >= (r0 || 0)).length;
function nearestFriend(p) { let best = null, bd = 1e9; for (const e of G.ents) if ((e.kind === 'soldier' || e.kind === 'mech' || e.kind === 'pony') && !e.dead && !e.downed) { const d = hyp(e.x - p.x, e.y - p.y); if (d < bd) { bd = d; best = e; } } return best; }
function spawnCrew(names, x, y, civ) { return names.map((name, i) => add({ team: 'p', kind: 'crew', name, x: x + (i % 2 ? 12 : -12), y: y + Math.floor(i / 2) * 14, r: 6, hp: 45, maxHp: 45, face: Math.PI / 2, sight: 120, post: { x, y }, work: rr(0, 3), civ })); }
// crew walk behind the nearest of our units and climb aboard when they reach the lander
function crewFollow(crew, home, ms) {
  crew.forEach((c, i) => {
    if (c.dead) return;
    if (hyp(c.x - home.x, c.y - home.y) < 100) { c.dead = true; c.boarded = true; ms.saved = (ms.saved || 0) + 1; return; }
    const f = nearestFriend(c); if (!f) return;
    const a = (i / Math.max(1, crew.length)) * TAU, d = hyp(f.x - c.x, f.y - c.y);
    c.post = d > 40 ? { x: f.x + Math.cos(a) * 22, y: f.y + Math.sin(a) * 22 } : { x: c.x, y: c.y };
  });
}
const crewAlive = crew => crew.filter(c => !c.dead).length;
// beaconStep that only counts certain units (e.g. surveyors) as being on the point
function workStep(ms, P, R, dt, secs, who) {
  ms.beaconOn = who.some(e => !e.dead && hyp(e.x - P.x, e.y - P.y) < R);
  ms.contested = G.ents.some(e => isFoe(e) && hyp(e.x - P.x, e.y - P.y) < R + 45);
  if (ms.beaconOn && ms.contested && G.t - (ms.contT || -99) > 20) { ms.contT = G.t; sayKey('contested', {}, 2); }
  if (ms.beaconOn && !ms.contested) ms.beacon = Math.min(1, ms.beacon + dt / secs);
  return ms.beacon >= 1;
}
function edgeWave(list, gid, pts, target, delay) {
  G.groups[gid] = G.groups[gid] || { breakAt: 0.3, fleeTo: 'edge', label: 'reinforcements', n0: 0, broken: false };
  list.forEach((k, i) => { const p = pts[i % pts.length]; G.spawnQ.push({ at: G.t + (delay || 0) + i * 0.6, kind: k, gid, x: p[0] + rr(-40, 40), y: p[1] + rr(-20, 20), tx: target.x, ty: target.y }); });
  G.groups[gid].n0 += list.length;
}
const threatList = list => { const out = [...list], extra = Math.round(list.length * (G.threat - 1)); for (let i = 0; i < extra; i++) out.push(list[i % list.length] === 'beast' ? 'spear' : list[i % list.length]); return out; };

// ================= Rustgate: the Jackals' main base =================
const RG = { DZ: { x: 900, y: 2020 }, LANDER: { x: 1030, y: 2090 }, C: { x: 900, y: 640 }, R: 380, OUT: { x: 880, y: 1560 }, GAR: { x: 900, y: 400 }, CAMP: { x: 900, y: 640 }, FORD: { x: 900, y: 1060 } };
const RG_ROAD = [[900, 1990], [880, 1760], [930, 1520], [890, 1300], [900, 1080], [900, 990]];
const RG_SHACKS = [[700, 470, 52, 34, 0.2], [1110, 470, 50, 36, -0.2], [640, 700, 46, 34, 1.3], [1160, 700, 46, 34, -1.3], [760, 860, 50, 30, 0.1], [1040, 860, 50, 30, -0.1], [820, 520, 40, 30, 0.4]];
const RG_TOWERS = [Math.PI / 2 - 0.42, Math.PI / 2 + 0.42, 0.1, Math.PI - 0.1, -Math.PI / 4, -3 * Math.PI / 4];
function paintRustgate(g, shacks) {
  const s0 = ctx; ctx = g;
  g.fillStyle = 'rgba(54,48,36,.55)'; g.beginPath(); g.arc(RG.C.x, RG.C.y, RG.R + 60, 0, TAU); g.fill();
  shacks.forEach(([x, y, w, h, a], i) => shackAt(g, x, y, w, h, a, 31 + i * 7));
  for (const [x, y, a, c] of [[980, 560, 0.4, '#7a3a2a'], [1008, 574, 0.42, '#3f5a5a'], [780, 760, -0.3, '#5a5c55']]) prop(g, 'container', x, y, { a, col: c });
  garageAt(g, RG.GAR.x, RG.GAR.y);
  for (const [x, y] of [[700, 560], [1100, 560], [900, 790]]) { g.fillStyle = '#4a4a43'; g.fillRect(x - 30, y - 30, 60, 60); g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 1; g.strokeRect(x - 30, y - 30, 60, 60); hazard(g, x - 30, y + 26, 60, 4); }
  for (const [x, y, a, len] of [[860, 1500, 0.3, 60], [920, 1495, -0.3, 60], [820, 1080, 0.2, 50], [990, 1080, -0.2, 50], [820, 900, 0, 60], [990, 900, 0, 60]]) junkWall(g, x, y, a, len, (x * 7 + y) | 0);
  for (const [x, y] of [[620, 620], [632, 632], [1180, 610], [1168, 622], [960, 720]]) prop(g, 'drum', x, y);
  for (const [x, y] of [[760, 640], [772, 652], [1030, 650], [1018, 662]]) prop(g, 'crate', x, y);
  drawFirePit(g, 900, 650, 12); jackalFlag(g, 870, 600); jackalFlag(g, 930, 1050); jackalFlag(g, 860, 1530);
  for (const [x, y] of [[800, 600], [1000, 600], [900, 900], [880, 1540]]) prop(g, 'flood', x, y);
  prop(g, 'jeep', 950, 1580, { a: 1.2 });
  ctx = s0;
}
MISSIONS.jfort = {
  id: 'jfort', type: 'Assault',
  title: () => 'Storm Rustgate',
  lede: () => "Rustgate is Vasko's fortress and the biggest Jackal base in the region: a ring of scrap walls with gun towers, three Rook walkers inside and Teodor Vasko in a Goliath, a heavy walker bigger than Old Mule. Clear the outpost on the road, breach the wall, bring down the Rooks and the Goliath, and clear the base. Bullets wear down the scrap slowly; rockets, grenades and kicks are faster.",
  objectives: () => ['Clear the outpost on the road', 'Breach the Rustgate wall', 'Destroy the three Rooks', 'Bring down the Goliath', 'Clear Rustgate'],
  vars: () => ({}),
  lines: {
    start: [['DISPATCH', "Rustgate is the Jackals' main base. Scrap walls, gun towers, three Rooks and a heavy walker. Clear the outpost on the road first."]],
    o1: [['DISPATCH', 'Outpost is clear. The wall is ahead. Break the gate or open a hole.']],
    breach: [['{S}', 'The wall is open on the {DIR} side.']],
    o2: [['DISPATCH', 'Three Rooks inside the wall. One is walking, the other two are still parked. Bring them down.']],
    rookWake: [['DISPATCH', 'Another Rook is starting up.'], ['{S}', 'A parked Rook is moving.']],
    rookDown: [['{S}', 'One Rook down.'], ['MULE', 'Rook down.']],
    goliathOut: [['DISPATCH', 'Vasko is in the Goliath. It is coming out of the north shed.']],
    stun: [['{S}', 'It is stunned.']],
    goliathLow: [['MULE', 'The Goliath is losing plating.']],
    goliathDown: [['DISPATCH', 'The Goliath is down. Vasko did not get out this time. Clear the rest of Rustgate.']],
    win: [['DISPATCH', 'Rustgate is clear. The Jackals are finished in this region.']],
    lose: [['DISPATCH', 'Pull back to the lander.']],
  },
  map() {
    this.P = RG;
    const obst = [...RG_SHACKS.map(([x, y, w, h]) => [x, y, Math.max(w, h) / 2 - 3]), [RG.GAR.x - 34, RG.GAR.y - 20, 22], [RG.GAR.x, RG.GAR.y - 20, 22], [RG.GAR.x + 34, RG.GAR.y - 20, 22], [RG.LANDER.x, RG.LANDER.y, 50]];
    return { w: 1800, h: 2200, seed: 8811, treeN: 260, brushN: 60,
      clear: [[RG.DZ.x, RG.DZ.y, 255, 'soil'], [RG.C.x, RG.C.y, RG.R + 90, 'camp'], [RG.OUT.x, RG.OUT.y, 110, 'small']],
      roads: [{ pts: RG_ROAD, w: 40 }], trails: [[[1290, 640], [1500, 700], [1820, 680]], [[510, 640], [300, 600], [-20, 640]]],
      brushF: [[760, 1700, 48], [1040, 1640, 46], [700, 1380, 46], [1100, 1300, 50], [740, 1180, 44], [1080, 1150, 46], [560, 1200, 46], [1240, 1180, 44]],
      obst, block: obst.filter(o => o[2] > 14).map(([x, y, r]) => [x, y, r * 0.85]),
      covers: [[860, 1500], [920, 1495], [820, 1080], [990, 1080], [820, 900], [990, 900]].map(([x, y]) => ({ x, y, r: 26 })),
      paint: g => { paintDZ(g, RG.DZ, RG.LANDER, 'DZ-7', -0.35); paintRustgate(g, RG_SHACKS); } };
  },
  setup() {
    G.foe = 'jackals';
    G.ms = { rooks: [], goliath: null, gOut: false, lowSaid: false, stunT: -99, breachSaid: false, def: 0, def0: 1, tipT: 0 };
    opsStart(RG.DZ);
    addRing({ cx: RG.C.x, cy: RG.C.y, R: RG.R, team: 'n', style: 'jscrap', gates: [Math.PI / 2] });
    G.groups.towers = { breakAt: 0, fleeTo: 'edge', label: 'towers', n0: 0, broken: false };
    for (const a of RG_TOWERS) addTower(RG.C.x + Math.cos(a) * RG.R, RG.C.y + Math.sin(a) * RG.R, 'towers');
    group('outpost', { breakAt: 0.35, fleeTo: 'camp', label: 'outpost' }, [['outlaw', 860, 1530], ['outlaw', 920, 1525], ['outlaw', 890, 1580], ['gunner', 950, 1555], ['outlaw', 840, 1590], ['gunner', 820, 1545]]);
    group('road', { breakAt: 0.4, fleeTo: 'camp' }, [['outlaw', 840, 1190], ['outlaw', 960, 1210], ['gunner', 900, 1150]]);
    const yard = []; const rnd = mulberry32(88);
    for (let i = 0; i < 16; i++) { const a = rnd() * TAU, r = 60 + rnd() * 250; yard.push([i % 3 === 2 ? 'gunner' : 'outlaw', RG.C.x + Math.cos(a) * r, RG.C.y + Math.sin(a) * r]); }
    group('camp', { breakAt: 0.25, label: 'Rustgate' }, yard);
    G.groups.rooks = { breakAt: 0, fleeTo: 'edge', label: 'Rooks', n0: 3, broken: false };
    // one Rook is crewed and walking; the other two are parked until their pilots get aboard
    [[900, 790], [700, 560], [1100, 560]].forEach(([x, y], i) => G.ms.rooks.push(spawnNative('hopper', x, y, 'rooks', { face: Math.PI / 2, aim: Math.PI / 2, stay: true, parked: i > 0 })));
    G.ms.wakeT = 0;
    G.groups.goliath = { breakAt: 0, fleeTo: 'edge', label: 'Vasko', n0: 1, broken: false };
    G.ms.goliath = spawnNative('goliath', RG.GAR.x, RG.GAR.y + 50, 'goliath', { face: Math.PI / 2, aim: Math.PI / 2, stay: true, parked: true });
  },
  start() { for (const l of this.lines.start) sayLine(l, 2); },
  count() { return G.ents.filter(e => isFoe(e) && hyp(e.x - RG.C.x, e.y - RG.C.y) < RG.R + 40).length; },
  onWallDown(e) { if (e.team === 'n' && !G.ms.breachSaid) { G.ms.breachSaid = true; sayKey('breach', { DIR: compass(e.am) }, 3); } },
  update(dt) {
    const ms = G.ms, gl = ms.goliath, rooksDown = ms.rooks.filter(r => r.dead).length;
    if (ms.rooksSaid === undefined) ms.rooksSaid = 0;
    if (rooksDown > ms.rooksSaid) { ms.rooksSaid = rooksDown; if (rooksDown < 3) sayKey('rookDown', {}, 2); }
    // Vasko waits in the garage until his Rooks are mostly down, or until someone shoots the Goliath
    if (!ms.gOut && !gl.dead && (gl.hp < gl.maxHp || rooksDown >= 2 || G.obj >= 3)) {
      ms.gOut = true; ms.tipT = G.t + 6; gl.parked = false;
      { const u = nearestFriend(gl) || RG.FORD; alertNative(gl, u.x, u.y); }
      sayKey('goliathOut', {}, 3); sfx('horn');
    }
    if (ms.tipT && G.t > ms.tipT) { ms.tipT = 0; say('TIP', 'The Goliath is heavily armored. Rockets, grenades and Albatross bombs stun it briefly. Keep the squads spread out: its main gun hits an area.', 1); }
    if (!ms.lowSaid && !gl.dead && gl.hp < gl.maxHp * 0.35) { ms.lowSaid = true; sayKey('goliathLow', {}, 2); }
    // parked Rooks start up one at a time once we are through the wall, or at once if they are shot
    const parked = ms.rooks.filter(r => r.parked && !r.dead);
    for (const r of parked) if (r.hp < r.maxHp) { r.parked = false; alertNative(r, r.x, r.y + 100); }
    if (G.obj >= 2 && parked.length) {
      const active = ms.rooks.filter(r => !r.dead && !r.parked).length;
      if (!ms.wakeT) ms.wakeT = G.t + 30;
      if (!active || G.t >= ms.wakeT) { const r = parked[0]; r.parked = false; const u = nearestFriend(r) || RG.FORD; alertNative(r, u.x, u.y); ms.wakeT = G.t + 30; sayKey('rookWake', {}, 2); }
    }
    if (G.obj === 0 && groupLeft('outpost') === 0) completeObj();
    if (G.obj === 1 && G.rings[0].segs.some(s => s.dead)) completeObj();
    if (G.obj === 2 && rooksDown >= 3) completeObj();
    if (G.obj === 3 && gl.dead) completeObj();
    if (G.obj === 4) { ms.def = this.count(); if (ms.def === 0) endGame(true); }
  },
  onObj(i) { sayKey('o' + i, {}, 2); if (i === 4) G.ms.def0 = Math.max(1, this.count()); },
  onHopperStun() { if (G.t - G.ms.stunT > 9) { G.ms.stunT = G.t; sayKey('stun', {}, 2); } },
  onGoliathDown() { sayKey('goliathDown', {}, 3); },
  marker() {
    const ms = G.ms, gl = ms.goliath;
    switch (G.obj) {
      case 0: return { x: RG.OUT.x, y: RG.OUT.y, r: 110, label: 'OUTPOST' };
      case 1: return { x: RG.C.x, y: RG.C.y + RG.R, r: 70, label: 'GATE' };
      case 2: { const r = ms.rooks.find(x => !x.dead && x.seen) || ms.rooks.find(x => !x.dead); return r ? { x: r.x, y: r.y, r: 40, label: 'ROOK' } : null; }
      case 3: return gl.dead ? null : { x: gl.x, y: gl.y, r: 50, label: 'GOLIATH' };
      case 4: return { x: RG.C.x, y: RG.C.y, r: RG.R, label: 'RUSTGATE' };
    }
    return null;
  },
  sub() {
    const ms = G.ms, gl = ms.goliath;
    if (G.obj === 0) return { f: 0, txt: `${groupLeft('outpost')} at the outpost` };
    if (G.obj === 1) { const rg = G.rings[0], w = rg.segs.reduce((m, s) => s.dead ? m : Math.min(m, s.hp / s.maxHp), 1); return { f: w, txt: `weakest wall ${Math.round(w * 100)}%` }; }
    if (G.obj === 2) { const n = ms.rooks.filter(r => !r.dead).length; return { f: n / 3, txt: `${n} Rook${n === 1 ? '' : 's'} left` }; }
    if (G.obj === 3) return { f: Math.max(0, gl.hp) / gl.maxHp, txt: `Goliath ${Math.ceil(Math.max(0, gl.hp) / gl.maxHp * 100)}%${gl.stun > 0 ? ' · STUNNED' : ''}` };
    if (G.obj === 4) return { f: clamp(ms.def / ms.def0, 0, 1), txt: `${ms.def} Jackals left` };
    return null;
  },
  fail: () => false,
  ledger(win) { return [['Kestrel bounty on Rustgate', win ? 350000 : 0], ['Bounty', G.kills * 1000]]; },
  scout: () => [RG.OUT, RG.C],
};

// ================= the convoy: three Jackal trucks on the jungle road =================
const CV = { DZ: { x: 300, y: 1820 }, LANDER: { x: 430, y: 1890 }, RIDGE: { x: 560, y: 1040 } };
const CV_ROAD = [[-30, 250], [240, 330], [520, 520], [700, 760], [760, 1000], [880, 1220], [1080, 1420], [1260, 1560], [1425, 1630]];
MISSIONS.convoy = {
  id: 'convoy', type: 'Ambush',
  title: () => 'Stop the Jackal convoy',
  lede: () => `Three Jackal trucks are moving stolen ${RES[(CTX.c.cargo || JACKAL_CARGO[0]).res].name.toLowerCase()} south on the jungle road, with outlaws riding in the back and a Rook walking behind. Get to the ridge above the road before they pass, then stop at least two of the trucks. If two of them get away, the job is lost.`,
  objectives: () => ['Get to the ridge above the road', 'Stop the convoy', 'Recover the cargo'],
  vars: () => ({}),
  lines: {
    start: [['DISPATCH', 'The convoy leaves the north end of the road soon. Get up on the ridge.']],
    rolling: [['DISPATCH', 'The convoy is moving. Three trucks, a Rook behind them.']],
    o1: [['{S}', 'On the ridge. The road is below us.']],
    truckDown: [['{S}', 'Truck stopped.'], ['MULE', 'That truck is done.']],
    truckOut: [['DISPATCH', 'A truck got away.']],
    o2: [['DISPATCH', 'Convoy is stopped. Get to the wreck and recover the cargo.']],
    contested: [['{S}', 'Cannot get at the cargo with them shooting at us.']],
    win: [['DISPATCH', 'Cargo is loaded. Good work.']],
    lose: [['DISPATCH', 'Too many trucks got away. Pull back.']],
  },
  map() {
    return { w: 1400, h: 2000, seed: 9301 + (CTX.c.id % 5), treeN: 230, brushN: 55,
      clear: [[CV.DZ.x, CV.DZ.y, 240, 'soil'], [CV.RIDGE.x, CV.RIDGE.y, 60, 'small']],
      roads: [{ pts: CV_ROAD, w: 42 }], trails: [[[300, 1740], [380, 1500], [460, 1260], [540, 1080]]],
      brushF: [[600, 1000, 56], [500, 1100, 48], [900, 960, 46], [1000, 1260, 48], [620, 760, 46], [1180, 1440, 44], [800, 1400, 44]],
      obst: [[CV.LANDER.x, CV.LANDER.y, 50]], block: [[CV.LANDER.x, CV.LANDER.y, 40]],
      paint: g => { paintDZ(g, CV.DZ, CV.LANDER, 'DZ-5', -0.35); g.fillStyle = 'rgba(70,64,52,.5)'; g.beginPath(); g.ellipse(CV.RIDGE.x, CV.RIDGE.y, 90, 40, -0.4, 0, TAU); g.fill(); for (const [x, y] of [[520, 1060], [600, 1020], [580, 1070]]) drawBoulder(g, x, y, 12, (x + y) | 0); } };
  },
  setup() {
    G.foe = 'jackals';
    G.ms = { trucks: [], started: false, down: 0, out: 0, beacon: 0, wreck: null };
    opsStart(CV.DZ);
    G.groups.convoy = { breakAt: 0, fleeTo: 'edge', label: 'convoy', n0: 3, broken: false };
    G.groups.riders = { breakAt: 0.3, fleeTo: 'edge', label: 'riders', n0: 0, broken: false };
    group('ridge', { breakAt: 0.4 }, [['outlaw', 640, 980], ['outlaw', 610, 940], ['gunner', 660, 1010]]);
    group('south', { breakAt: 0.4 }, [['outlaw', 1100, 1400], ['outlaw', 1130, 1440], ['gunner', 1060, 1460]]);
  },
  startConvoy() {
    const ms = G.ms; ms.started = true;
    const cargo = { ore: 'ore', crude: 'tank', sand: 'ore', glass: 'box' }[(CTX.c.cargo || JACKAL_CARGO[0]).res] || 'box';
    ms.cargoKind = cargo; ms.next = [G.t, G.t + 4.5, G.t + 9];
    const route = CV_ROAD.map(([x, y]) => [x, y]);
    spawnNative('hopper', CV_ROAD[0][0] + 10, CV_ROAD[0][1] - 40, 'escort', { route, ri: 0, rdir: 1, routeEnd: { x: CV_ROAD[CV_ROAD.length - 1][0], y: CV_ROAD[CV_ROAD.length - 1][1] }, face: 0.2, aim: 0.2 });
    for (let i = 0; i < 4; i++) spawnNative('outlaw', CV_ROAD[0][0] + 10 + i * 12, CV_ROAD[0][1] + 30, 'escort', { route, ri: 0, rdir: 1 });
    G.groups.escort = { breakAt: 0.3, fleeTo: 'edge', label: 'escort', n0: 5, broken: false };
    sayKey('rolling', {}, 2);
  },
  start() { for (const l of this.lines.start) sayLine(l, 2); },
  update(dt) {
    const ms = G.ms;
    if (!ms.started && (G.obj > 0 || G.t > 45)) this.startConvoy();
    // the trucks leave the north end one after another
    while (ms.next && ms.next.length && G.t >= ms.next[0]) { ms.next.shift(); ms.trucks.push(spawnNative('jtruck', CV_ROAD[0][0], CV_ROAD[0][1], 'convoy', { path: CV_ROAD.slice(1), wi: 0, speed: 24, a: 0.3, face: 0.3, cargo: ms.cargoKind, men: 3, stay: true, alert: true })); }
    if (G.obj === 0 && anyUnitNear(CV.RIDGE, 120)) completeObj();
    if (G.obj <= 1 && ms.started && ms.trucks.length === 3 && ms.trucks.every(t => t.dead)) { if (G.obj === 0) completeObj(); if (ms.out >= 2) endGame(false); else completeObj(); }
    if (G.obj === 2) { const W = ms.wreck || CV.RIDGE; if (beaconStep(ms, W, 55, dt, 15)) endGame(true); }
  },
  onObj(i) { sayKey('o' + i, {}, 2); },
  onTruckDown(t) { G.ms.down++; G.ms.wreck = G.ms.wreck || { x: t.x, y: t.y }; sayKey('truckDown', {}, 2); },
  onTruckOut() { G.ms.out++; sayKey('truckOut', {}, 3); },
  marker() {
    const ms = G.ms;
    if (G.obj === 0) return { x: CV.RIDGE.x, y: CV.RIDGE.y, r: 80, label: 'RIDGE' };
    if (G.obj === 1) { const t = ms.trucks.find(x => !x.dead); return t ? { x: t.x, y: t.y, r: 40, label: 'TRUCK' } : null; }
    if (G.obj === 2 && ms.wreck) return { x: ms.wreck.x, y: ms.wreck.y, r: 55, label: 'CARGO', prog: ms.beacon };
    return null;
  },
  sub() {
    const ms = G.ms;
    if (G.obj === 1 || (G.obj === 0 && ms.started)) { const left = ms.trucks.filter(t => !t.dead).length; return { f: ms.down / 3, txt: `${ms.down} stopped · ${ms.out} got away · ${left} on the road` }; }
    if (G.obj === 2) return beaconSub(ms);
    return null;
  },
  fail: () => G.ms.out >= 2,
  ledger(win) { return [['Kestrel recovery fee', win ? CTX.c.pay : 0], ['Bounty', G.kills * 1000]]; },
  scout: () => [CV.RIDGE],
};

// ================= the prison camp: four Kestrel surveyors behind Jackal wire =================
const PR = { DZ: { x: 700, y: 1820 }, LANDER: { x: 830, y: 1890 }, CAMP: { x: 700, y: 430 }, CAGE: { x: 700, y: 410 }, R: 150, CAMPC: { x: 700, y: 430 } };
MISSIONS.prison = {
  id: 'prison', type: 'Rescue',
  title: () => 'Free the Kestrel surveyors',
  lede: () => 'The Jackals are holding four Kestrel surveyors in a wire-fenced camp in the hills. Get to the camp, break the surveyors out of the cages, and walk them back to the lander. Once they are out, the Jackals will come after them.',
  objectives: () => ['Reach the prison camp', 'Break the surveyors out', 'Get the surveyors to the lander'],
  vars: () => ({}),
  lines: {
    start: [['DISPATCH', 'Four Kestrel surveyors in the cages. Get them out and bring them home.']],
    o1: [['{S}', 'Eyes on the camp. Wire fence and a tower.']],
    o2: [['DISPATCH', 'They are out. Walk them to the lander and keep them alive.'], ['{S}', 'Stay behind us.']],
    chase: [['DISPATCH', 'Jackals coming down from the north after them.']],
    crewDown: [['DISPATCH', 'We lost one of the surveyors.']],
    contested: [['{S}', 'Cannot open the cages while they are shooting at us.']],
    win: [['DISPATCH', 'Surveyors are aboard. Good work.']],
    lose: [['DISPATCH', 'We lost them all. Pull back.']],
  },
  map() {
    this.P = { CAMP: PR.CAMP, FORD: { x: 700, y: 620 } };
    const huts = [[600, 360], [800, 360], [610, 500], [790, 500]];
    return { w: 1400, h: 2000, seed: 9550 + (CTX.c.id % 5), treeN: 220, brushN: 55,
      clear: [[PR.DZ.x, PR.DZ.y, 240, 'soil'], [PR.CAMP.x, PR.CAMP.y, 220, 'camp']],
      trails: [[[700, 1740], [660, 1460], [720, 1180], [680, 900], [700, 640]], [[700, 280], [720, 120], [700, -20]]],
      brushF: [[560, 1300, 48], [840, 1100, 48], [560, 900, 46], [860, 760, 44], [520, 640, 44], [900, 600, 44]],
      obst: [...huts.map(([x, y]) => [x, y, 20]), [PR.LANDER.x, PR.LANDER.y, 50]], block: huts.map(([x, y]) => [x, y, 17]),
      paint: g => {
        paintDZ(g, PR.DZ, PR.LANDER, 'DZ-6', -0.35);
        huts.forEach(([x, y], i) => shackAt(g, x, y, 40, 30, i * 0.3 - 0.4, 51 + i * 5));
        for (let i = 0; i < 3; i++) { const x = PR.CAGE.x - 34 + i * 34, y = PR.CAGE.y; g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(x - 12, y - 12, 28, 28); g.strokeStyle = '#3a3b36'; g.lineWidth = 2; g.strokeRect(x - 14, y - 14, 28, 28); g.lineWidth = 1; for (let k = -10; k <= 10; k += 5) { g.beginPath(); g.moveTo(x + k, y - 14); g.lineTo(x + k, y + 14); g.stroke(); } }
        drawFirePit(g, 700, 480, 9); jackalFlag(g, 660, 560); prop(g, 'flood', 640, 430); prop(g, 'flood', 760, 430);
      } };
  },
  setup() {
    G.foe = 'jackals';
    G.ms = { beacon: 0, crew: [], released: false, saved: 0 };
    opsStart(PR.DZ);
    addRing({ cx: PR.CAMP.x, cy: PR.CAMP.y, R: PR.R, team: 'n', style: 'wire', gates: [Math.PI / 2] });
    G.groups.towers = { breakAt: 0, fleeTo: 'edge', label: 'tower', n0: 0, broken: false };
    addTower(PR.CAMP.x + 120, PR.CAMP.y - 90, 'towers');
    group('camp', { breakAt: 0.3, label: 'guards' }, [['outlaw', 650, 400], ['outlaw', 750, 400], ['outlaw', 700, 470], ['gunner', 640, 470], ['outlaw', 760, 470], ['gunner', 700, 350]]);
    group('gate', { breakAt: 0.4, fleeTo: 'camp' }, [['outlaw', 670, 620], ['outlaw', 730, 620], ['outlaw', 700, 650]]);
    const route = [[680, 900], [720, 1180], [660, 1460]];
    group('patrol', { breakAt: 0.4, fleeTo: 'camp' }, [['outlaw', 680, 900, { route, ri: 0, rdir: 1 }], ['outlaw', 700, 920, { route, ri: 0, rdir: 1 }], ['gunner', 690, 940, { route, ri: 0, rdir: 1 }]]);
  },
  start() { for (const l of this.lines.start) sayLine(l, 2); },
  update(dt) {
    const ms = G.ms;
    if (G.obj === 0 && anyUnitNear(PR.CAMP, 230)) completeObj();
    if (G.obj === 1 && beaconStep(ms, PR.CAGE, 50, dt, 10)) completeObj();
    if (G.obj === 2) {
      crewFollow(ms.crew, PR.DZ, ms);
      if (!ms.chased && G.t - ms.relT > 8) { ms.chased = true; edgeWave(threatList(['outlaw', 'outlaw', 'outlaw', 'gunner', 'outlaw', 'gunner']), 'chase', [[600, -20], [800, -20]], PR.CAMP, 0); sayKey('chase', {}, 2); }
      if (crewAlive(ms.crew) === 0 && ms.saved > 0) endGame(true);
    }
  },
  onObj(i) {
    sayKey('o' + i, {}, 2);
    if (i === 2) { const ms = G.ms; ms.released = true; ms.relT = G.t; ms.crew = spawnCrew(['Ansel', 'Mbeki', 'Ortiz', 'Lund'], PR.CAGE.x, PR.CAGE.y + 20, true); }
  },
  onCrewDown() { sayKey('crewDown', {}, 2); },
  marker() {
    if (G.obj === 0) return { x: PR.CAMP.x, y: PR.CAMP.y, r: PR.R + 20, label: 'PRISON CAMP' };
    if (G.obj === 1) return { x: PR.CAGE.x, y: PR.CAGE.y, r: 50, label: 'CAGES', prog: G.ms.beacon };
    if (G.obj === 2) return { x: PR.DZ.x, y: PR.DZ.y, r: 100, label: 'LANDER' };
    return null;
  },
  sub() {
    const ms = G.ms;
    if (G.obj === 1) return beaconSub(ms);
    if (G.obj === 2) return { f: (crewAlive(ms.crew) + ms.saved) / 4, txt: `${ms.saved} aboard · ${crewAlive(ms.crew)} walking` };
    return null;
  },
  fail: () => G.ms.released && crewAlive(G.ms.crew) === 0 && G.ms.saved === 0,
  ledger(win) { return [['Kestrel fee', win ? 70000 : 0], ['Per surveyor', win ? G.ms.saved * 25000 : 0], ['Bounty', G.kills * 1000]]; },
  scout: () => [PR.CAMP],
};

// ================= the fuel depot: four tanks that feed every Jackal truck in the region =================
const DP = { DZ: { x: 700, y: 1820 }, LANDER: { x: 830, y: 1890 }, C: { x: 700, y: 450 } };
const DP_TANKS = [[590, 420], [700, 370], [810, 420], [660, 530]];
MISSIONS.depot = {
  id: 'depot', type: 'Sabotage',
  title: () => 'Blow the Jackal fuel depot',
  lede: () => 'Four fuel tanks feed every Jackal truck in the region. Destroy them: shoot them, or have a squad, a Pony or the walker stand next to a tank for a few seconds to plant a charge. When the last one goes up, get everyone back to the lander before the Jackals arrive.',
  objectives: () => ['Reach the depot', 'Destroy the four fuel tanks', 'Get back to the lander'],
  vars: () => ({}),
  lines: {
    start: [['DISPATCH', 'Four fuel tanks. Use charges or gunfire, then come straight back to the lander.']],
    o1: [['{S}', 'At the depot.']],
    planted: [['{S}', 'Charge set. Move away.'], ['{S}', 'Charge is on. Clear out.']],
    tankDown: [['DISPATCH', 'Tank is gone.']],
    o2: [['DISPATCH', 'All four tanks are burning. A Rook and trucks are coming from the north. Get back to the lander.']],
    win: [['DISPATCH', 'Everyone aboard. Good work.']],
    lose: [['DISPATCH', 'Pull back.']],
  },
  map() {
    this.P = { CAMP: DP.C, FORD: { x: 700, y: 640 } };
    const obst = [...DP_TANKS.map(([x, y]) => [x, y, 24]), [DP.LANDER.x, DP.LANDER.y, 50]];
    return { w: 1400, h: 2000, seed: 9700 + (CTX.c.id % 5), treeN: 220, brushN: 55,
      clear: [[DP.DZ.x, DP.DZ.y, 240, 'soil'], [DP.C.x, DP.C.y, 240, 'camp']],
      roads: [{ pts: [[700, -40], [700, 260], [720, 450], [700, 700], [640, 1000]], w: 38 }], trails: [[[700, 1740], [660, 1460], [700, 1200], [650, 1000]]],
      brushF: [[560, 1300, 48], [840, 1100, 48], [520, 880, 46], [880, 820, 44], [500, 650, 44], [920, 640, 44]],
      obst: [], block: [],
      covers: [[600, 620], [800, 620]].map(([x, y]) => ({ x, y, r: 26 })),
      paint: g => {
        paintDZ(g, DP.DZ, DP.LANDER, 'DZ-8', -0.35); const s0 = ctx; ctx = g;
        g.strokeStyle = '#3a3b36'; g.lineWidth = 4; g.beginPath(); for (let i = 0; i < DP_TANKS.length; i++) { const [x, y] = DP_TANKS[i]; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.closePath(); g.stroke();
        prop(g, 'truck', 840, 540, { a: -1.2, tk: 'fuel', s: 1.2 }); prop(g, 'truck', 560, 540, { a: -1.9, tk: 'fuel', s: 1.2 });
        junkWall(g, 600, 620, 0.1, 60, 7); junkWall(g, 800, 620, -0.1, 60, 9); jackalFlag(g, 700, 600); prop(g, 'flood', 640, 470); prop(g, 'flood', 760, 470);
        for (const [x, y] of [[500, 440], [512, 452], [900, 440], [888, 430]]) prop(g, 'drum', x, y);
        ctx = s0;
      } };
  },
  setup() {
    G.foe = 'jackals';
    G.ms = { tanks: [], left: 4, extracted: false };
    opsStart(DP.DZ);
    for (const [x, y] of DP_TANKS) { const e = add({ team: 'n', kind: 'jtank', fixed: true, x, y, r: 24, hp: 700, maxHp: 700, armor: ARMOR.jtank, sight: 0, group: 'tanks', charge: 0, plant: 0 }); obstacles.push({ x, y, r: 24, tankE: e }); blockers.push({ x, y, r: 20, ref: e, team: 'n' }); G.ms.tanks.push(e); }
    obstacles.push({ x: DP.LANDER.x, y: DP.LANDER.y, r: 50 });
    group('camp', { breakAt: 0.3, label: 'depot crew' }, [['outlaw', 640, 460], ['outlaw', 760, 460], ['gunner', 700, 600], ['outlaw', 560, 360], ['outlaw', 840, 360], ['gunner', 600, 600], ['outlaw', 800, 600], ['outlaw', 700, 300]]);
    group('road', { breakAt: 0.4, fleeTo: 'camp' }, [['outlaw', 660, 1000], ['outlaw', 630, 1030], ['gunner', 680, 1050]]);
  },
  start() { for (const l of this.lines.start) sayLine(l, 2); },
  update(dt) {
    const ms = G.ms;
    if (G.obj === 0 && anyUnitNear(DP.C, 230)) completeObj();
    for (const t of ms.tanks) {
      if (t.dead) continue;
      if (t.charge > 0) { t.charge -= dt; if (t.charge <= 0) kill(t); continue; }
      const near = G.ents.some(e => (e.kind === 'soldier' || e.kind === 'mech' || e.kind === 'pony') && !e.dead && !e.downed && hyp(e.x - t.x, e.y - t.y) < t.r + 22);
      t.plant = near ? t.plant + dt : Math.max(0, t.plant - dt * 0.5);
      if (t.plant >= 5) { t.charge = 4; sayKey('planted', {}, 2); sfx('clank', 0.8, t.x, t.y); }
    }
    if (G.obj === 2) {
      const units = G.ents.filter(e => (e.kind === 'soldier' || e.kind === 'mech' || e.kind === 'pony') && !e.dead);
      if (units.length && units.every(e => hyp(e.x - DP.DZ.x, e.y - DP.DZ.y) < 200 || e.downed)) endGame(true);
    }
  },
  onTankDown() {
    const ms = G.ms; ms.left = ms.tanks.filter(t => !t.dead).length; sayKey('tankDown', {}, 1);
    if (ms.left === 0 && G.obj <= 1) { if (G.obj === 0) completeObj(); completeObj(); }
  },
  onObj(i) {
    sayKey('o' + i, {}, 2);
    if (i === 2) { edgeWave(threatList(['outlaw', 'outlaw', 'outlaw', 'gunner', 'outlaw', 'gunner', 'outlaw']), 'reinf', [[620, -20], [780, -20]], DP.DZ, 4); G.groups.reinfR = { breakAt: 0, fleeTo: 'edge', label: 'Rook', n0: 1, broken: false }; G.spawnQ.push({ at: G.t + 8, kind: 'hopper', gid: 'reinfR', x: 700, y: -30, tx: DP.DZ.x, ty: DP.DZ.y }); }
  },
  drawExtra() {
    for (const t of G.ms.tanks) if (!t.dead) { ctx.save(); ctx.translate(t.x, t.y); drawJTank(t, false); ctx.restore(); if (t.hp < t.maxHp) bar(t.x, t.y - 34, 44, t.hp / t.maxHp, '#d9574c'); if (t.plant > 0 && t.charge <= 0) bar(t.x, t.y + 32, 44, t.plant / 5, '#dcb24e'); }
  },
  marker() {
    if (G.obj === 0) return { x: DP.C.x, y: DP.C.y, r: 200, label: 'DEPOT' };
    if (G.obj === 1) { let best = null, bd = 1e9; const f = G.mech && !G.mech.dead ? G.mech : nearestFriend(DP.C) || DP.C; for (const t of G.ms.tanks) if (!t.dead) { const d = hyp(t.x - f.x, t.y - f.y); if (d < bd) { bd = d; best = t; } } return best ? { x: best.x, y: best.y, r: 40, label: 'FUEL TANK', prog: best.plant / 5 } : null; }
    if (G.obj === 2) return { x: DP.DZ.x, y: DP.DZ.y, r: 200, label: 'LANDER' };
    return null;
  },
  sub() { const ms = G.ms; if (G.obj === 1) return { f: (4 - ms.left) / 4, txt: `${4 - ms.left} of 4 tanks destroyed` }; if (G.obj === 2) return { f: 0, txt: 'everyone within the lander circle' }; return null; },
  fail: () => false,
  ledger(win) { return [['Kestrel fee', win ? 130000 : 0], ['Bounty', G.kills * 1000]]; },
  scout: () => [DP.C],
};
