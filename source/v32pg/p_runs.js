// ---------- escort ----------
const E = { MINE: { x: 760, y: 200 }, HOME: { x: 700, y: 2090 }, BRIDGE: { x: 720, y: 1150 }, LOG: { x: 825, y: 1330 } };
const E_ROAD = [[760, 250], [730, 430], [610, 620], [560, 860], [640, 1060], [720, 1150], [800, 1240], [850, 1420], [790, 1650], [700, 1860], [700, 2080]];
const E_STREAM = [[-40, 1130], [300, 1170], [560, 1140], [720, 1150], [900, 1180], [1150, 1130], [1440, 1160]];
function paintQuarry(g, tag) {
  const Q = E.MINE, rnd = mulberry32(31);
  g.fillStyle = 'rgba(30,28,24,.5)'; g.beginPath(); g.ellipse(Q.x - 80, Q.y - 40, 90, 50, 0.3, 0, TAU); g.fill();
  g.strokeStyle = 'rgba(20,18,16,.5)'; g.lineWidth = 1; for (let i = 0; i < 5; i++) { g.beginPath(); g.ellipse(Q.x - 80, Q.y - 40, 90 - i * 15, 50 - i * 9, 0.3, 0, TAU); g.stroke(); }
  for (const [x, y, r] of [[640, 170, 26], [880, 190, 22]]) { g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.arc(x + 4, y + 5, r, 0, TAU); g.fill(); g.fillStyle = '#4c4b45'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); for (let i = 0; i < 16; i++) { const a = rnd() * TAU, d = rnd() * r * 0.8; g.fillStyle = rnd() < 0.3 ? '#6d6580' : '#5c5b54'; g.beginPath(); g.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, 2 + rnd() * 3, 0, TAU); g.fill(); } }
  g.save(); g.translate(Q.x + 100, Q.y - 80); g.rotate(0.4); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(-18, -12, 40, 28); g.fillStyle = '#7d6a2c'; g.fillRect(-20, -14, 40, 28); g.strokeStyle = '#3a3a34'; g.lineWidth = 5; g.beginPath(); g.moveTo(10, 0); g.lineTo(46, -10); g.stroke(); g.restore();
  for (const [x, y] of [[700, 120], [714, 120], [830, 280]]) prop(g, 'crate', x, y);
  g.fillStyle = 'rgba(220,178,78,.4)'; g.font = '18px "Saira Stencil One", Impact, sans-serif'; g.textAlign = 'center'; g.fillText(tag, Q.x, Q.y + 110);
}
function paintGate(g) {
  const H0 = E.HOME;
  g.strokeStyle = '#2d2b25'; g.lineWidth = 3;
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(H0.x + s * 40, H0.y - 40); g.lineTo(H0.x + s * 180, H0.y - 20); g.stroke(); for (let i = 0; i <= 7; i++) { const t = i / 7; g.fillStyle = '#2d2b25'; g.beginPath(); g.arc(H0.x + s * (40 + 140 * t), H0.y - 40 + 20 * t, 3, 0, TAU); g.fill(); } }
  for (const s of [-1, 1]) { g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(H0.x + s * 44 - 8, H0.y - 50, 18, 18); g.fillStyle = '#4b4d38'; g.fillRect(H0.x + s * 44 - 10, H0.y - 52, 18, 18); }
  hazard(g, H0.x - 34, H0.y - 44, 68, 6);
  g.fillStyle = 'rgba(220,178,78,.45)'; g.font = '16px "Saira Stencil One", Impact, sans-serif'; g.textAlign = 'center'; g.fillText('SCRAPLINE MAIN · SOUTH GATE', H0.x, H0.y + 30);
}
MISSIONS.escort = {
  id: 'escort', type: 'Escort',
  title: () => CTX.site ? `Ore run from ${CTX.site.name}` : 'Kestrel freight run',
  lede: () => (CTX.site ? `${CTX.site.name}'s ${RES[CTX.site.res].name.toLowerCase()} has to reach Scrapline Main by road. Bessie is loaded to the roof. The road crosses the river and runs through Oskai hunting ground.` : 'Kestrel Mining is paying us to walk one of their haulers through the jungle to our gate. The road crosses the river and runs through Oskai hunting ground.') + (CTX.c.foe === 'jackals' ? ' Word is the Jackals have been hitting haulers on this road, and they shoot back.' : ''),
  objectives: () => ['Escort the hauler to the river bridge', 'Clear the fallen tree off the road', 'Bring the hauler home'],
  vars: () => ({ D: CTX.site ? 'BESSIE' : 'DRIVER', SRC: CTX.site ? CTX.site.name : 'the Kestrel depot' }),
  lines: {
    start: [['DISPATCH', "Hauler's loaded at {SRC}. Walk it home. It doesn't move without cover."], ['{D}', "Driver here. I go as fast as the slowest gun, and that's the mech."], ['MULE', 'Heard that.']],
    waiting: [['{D}', "I'm not rolling alone out here. Come back to the truck."], ['{D}', "Where'd everybody go? I'm holding."]],
    threat: [['{D}', "Natives by the truck! I'm stopping!"], ['{D}', "They're at the cab! Get them off!"]],
    rolling: [['{D}', 'Clear. Rolling.'], ['{D}', 'Moving again.']],
    blocked: [['{D}', "Tree down across the road. I can't get round it."]],
    o1: [['{D}', "Over the bridge. Planks held. I didn't breathe the whole way."], ['DISPATCH', 'Bridge is behind you. Halfway home.']],
    logSeen: [['MULE', "Tree across the road ahead. I'll shift it. Loader work is what she was built for."]],
    logAmbush: [['CHARLIE', "Ambush! That tree didn't fall on its own!"], ['ALPHA', "It's a trap! Contact on both sides!"]],
    o2: [['MULE', "Tree's off the road. You're clear."], ['{D}', 'Thanks, Mule. Rolling.']],
    haulerHit: [['{D}', "They're hitting the truck!"], ['{D}', 'Cab is taking spears!']],
    haulerLow: [['{D}', "Engine's smoking! I won't last much more!"]],
    home: [['DISPATCH', 'Gate has eyes on you. Bring her in.']],
    win: [['{D}', 'Inside the gate! Somebody buy me a drink.'], ['DISPATCH', 'Ore is home. Good run.']],
    lose: [['{D}', "She's burning! I'm out, I'm out!"]],
    ambient: [['{D}', 'A full load, two hundred litres of fuel and me. Great.'], ['MULE', 'You talk this much on every run?']],
  },
  map() {
    return { w: 1400, h: 2200, seed: 5150 + (CTX.c.id % 7), treeN: 210, brushN: 48,
      clear: [[E.MINE.x, E.MINE.y, 210, 'quarry'], [E.HOME.x, E.HOME.y, 160, 'soil']],
      roads: [{ pts: E_ROAD, w: 44 }], streams: [{ pts: E_STREAM, w: 50, bridges: [[720, 1150]] }],
      brushF: [[500, 760, 52], [700, 960, 38], [935, 1330, 50], [735, 1300, 38], [885, 1620, 48], [620, 1790, 42], [455, 560, 44], [1010, 900, 46], [330, 1300, 46]],
      obst: [[640, 170, 26], [880, 190, 22]], block: [[640, 170, 24], [880, 190, 20]],
      paint: g => { paintQuarry(g, CTX.site ? CTX.site.tag : 'KESTREL DEPOT'); paintGate(g); } };
  },
  setup() {
    const la = Math.atan2(180, 50) + Math.PI / 2;
    const log = { x: E.LOG.x, y: E.LOG.y, a: la, cleared: false, prog: 0 };
    G.ms = { log, sprung: false, logSeen: false, homeSaid: false, hitT: -99, lowSaid: false, sayT: {} };
    for (const k of [-24, 0, 24]) obstacles.push({ x: log.x + Math.cos(la) * k, y: log.y + Math.sin(la) * k, r: 9, log: true });
    G.ms.hauler = addStruct({ kind: 'hauler', x: 760, y: 262, r: 22, a: Math.PI / 2, hp: 1400, maxHp: 1400, armor: B_('motor') >= 2 && CTX.site ? { arrow: 0.8, spear: 0.6, melee: 0.47, beast: 0.33, gun: 0.73, shell: 0.53 } : undefined, sight: 150, path: E_ROAD.slice(1), wi: 0, driving: false, state: 'idle', speed: 0, wheel: 0, arrived: false, disabled: false, name: CTX.site ? 'BESSIE' : 'KESTREL 4' });
    spawnMech(712, 330, Math.PI / 2);
    spawnSquads(CTX.team, 0, 0, Math.PI / 2, [[680, 290], [835, 300], [770, 395], [640, 360]]);
    G.heal = { x: E.MINE.x, y: E.MINE.y, r: 170 };
    exploreCircle(E.MINE.x, E.MINE.y + 40, 330);
    group('ambA', { breakAt: 0.34 }, [['spear', 488, 748], ['spear', 512, 776], ['spear', 476, 778], ['archer', 520, 742], ['archer', 498, 800]]);
    group('hunt', { breakAt: 0.4 }, [['archer', 1010, 890], ['spear', 1000, 915], ['spear', 1030, 900]]);
    group('log', { breakAt: 0.34 }, [['spear', 925, 1318], ['spear', 946, 1342], ['spear', 920, 1352], ['archer', 952, 1312], ['spear', 728, 1292], ['spear', 744, 1312]]);
    group('ambC', { breakAt: 0.34 }, [['spear', 876, 1608], ['spear', 896, 1630], ['spear', 870, 1640], ['archer', 900, 1600], ['archer', 884, 1652], ['beast', 980, 1710]]);
    group('gate', { breakAt: 0.34 }, [['spear', 610, 1780], ['spear', 628, 1800], ['archer', 640, 1770]]);
  },
  start() { for (const l of this.lines.start) sayLine(l, 2); },
  update(dt) {
    const ms = G.ms, h = ms.hauler, log = ms.log;
    if (!h.driving && G.t > 5) h.driving = true;
    if (G.obj === 0 && h.wi > 4) completeObj();
    if (!ms.logSeen && cellVisible(log.x, log.y)) { ms.logSeen = true; sayKey('logSeen', {}, 2); }
    if (!log.cleared) {
      const m = G.mech, mechNear = m && !m.dead && !m.downed && hyp(m.x - log.x, m.y - log.y) < 52;
      const sold = G.ents.some(e => e.kind === 'soldier' && !e.dead && hyp(e.x - log.x, e.y - log.y) < 46), pony = G.ents.some(e => e.kind === 'pony' && !e.dead && hyp(e.x - log.x, e.y - log.y) < 50);
      const rate = mechNear ? 1 / 7 : pony ? 1 / 14 : sold ? 1 / 25 : 0;
      if (!ms.sprung && (rate || anyUnitNear(log, 100))) { ms.sprung = true; alertGroup('log', log.x, log.y); sayKey('logAmbush', {}, 3); }
      if (rate) log.prog = Math.min(1, log.prog + rate * dt);
      if (log.prog >= 1) { log.cleared = true; obstacles = obstacles.filter(o => !o.log); sfx('thud'); }
    }
    if (G.obj === 1 && log.cleared) completeObj();
    if (!ms.homeSaid && h.wi >= h.path.length - 2) { ms.homeSaid = true; sayKey('home', {}, 2); }
    if (G.obj === 2 && h.arrived) endGame(true);
  },
  onObj(i) { if (i === 1) sayKey('o1', {}, 2); if (i === 2) sayKey('o2', {}, 2); },
  onHauler(st) { const ms = G.ms, k = st === 'moving' ? 'rolling' : st; if (st === 'idle' || G.t - (ms.sayT[k] || -99) < 14) return; ms.sayT[k] = G.t; sayKey(k, {}, st === 'threat' ? 2 : 1); },
  onHit(e) {
    if (e.kind !== 'hauler') return;
    if (G.t - G.ms.hitT > 16) { G.ms.hitT = G.t; sayKey('haulerHit', {}, 2); }
    if (!G.ms.lowSaid && e.hp < e.maxHp * 0.35) { G.ms.lowSaid = true; sayKey('haulerLow', {}, 3); }
  },
  marker() {
    const ms = G.ms;
    switch (G.obj) {
      case 0: return { x: E.BRIDGE.x, y: E.BRIDGE.y, r: 60, label: 'BRIDGE' };
      case 1: return { x: ms.log.x, y: ms.log.y, r: 52, label: 'FALLEN TREE', prog: ms.log.prog };
      case 2: return { x: E.HOME.x, y: E.HOME.y, r: 80, label: 'GATE' };
    }
    return null;
  },
  sub() {
    const ms = G.ms, h = ms.hauler;
    if (G.obj === 1 && ms.log.prog > 0 && !ms.log.cleared) return { f: ms.log.prog, txt: 'shifting tree ' + Math.floor(ms.log.prog * 100) + '%' };
    const st = { moving: 'rolling', waiting: 'waiting for escort', threat: 'under attack', blocked: 'road blocked', idle: 'starting up' }[h.state] || '';
    return { f: Math.max(0, h.hp) / h.maxHp, txt: `hauler ${Math.ceil(Math.max(0, h.hp) / h.maxHp * 100)}% · ${st}` };
  },
  fail: () => G.ms.hauler.dead,
  ledger(win) { const h = G.ms.hauler; return [['Contract', win ? Math.round(CTX.c.pay * (B_('motor') ? 1.2 : 1)) : 0], ['Cargo bonus', win ? Math.round(30000 * Math.max(0, h.hp) / h.maxHp) : 0]]; },
  scout: () => [E.BRIDGE, E.LOG],
};

// ---------- recover ----------
const C = { DZ: { x: 700, y: 1820 }, WRECK: { x: 980, y: 430 }, LANDER: { x: 830, y: 1890 }, FORD: { x: 665, y: 1140 } };
const C_TRACK = [[960, 470], [915, 650], [780, 820], [700, 1040], [665, 1140], [640, 1250], [655, 1460], [700, 1680], [700, 1770]];
const C_STREAM = [[-40, 1150], [260, 1120], [520, 1170], [665, 1140], [880, 1100], [1100, 1160], [1440, 1120]];
function paintCrash(g) {
  const Wk = C.WRECK, rnd = mulberry32(44);
  g.save(); g.translate(Wk.x, Wk.y); g.rotate(2.3 + Math.PI);
  g.fillStyle = 'rgba(16,13,10,.55)'; g.fillRect(10, -16, 150, 32);
  g.strokeStyle = 'rgba(12,10,8,.6)'; g.lineWidth = 5; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(14, s * 12); g.lineTo(170, s * 12 + rr(-6, 6)); g.stroke(); }
  g.restore();
  for (let i = 0; i < 8; i++) { const a = rnd() * TAU, d = 120 + rnd() * 40, x = Wk.x + Math.cos(a) * d, y = Wk.y + Math.sin(a) * d; g.fillStyle = '#4a3a28'; g.beginPath(); g.arc(x, y, 5 + rnd() * 4, 0, TAU); g.fill(); g.strokeStyle = '#3a2a1a'; g.lineWidth = 4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a + 1.4) * 30, y + Math.sin(a + 1.4) * 30); g.stroke(); }
  for (const [x, y] of [[-40, 30], [-28, 38]]) prop(g, 'crate', Wk.x + x, Wk.y + y);
}
MISSIONS.recover = {
  id: 'recover', type: 'Rescue',
  title: () => 'Mayday',
  lede() {
    if (CTX.c.variant === 'colony') return 'A Colonial Authority supply truck for the eastern homesteads went down north-east of our drop zone with three settlers aboard. The Authority pays a rescue fee per head. Get there, hold while they patch the truck, and bring them out.';
    return CTX.c.variant === 'ours'
      ? 'Bessie Two, one of ours, lost an axle and went down deep in the jungle north-east of the drop zone. Jansen and two hands are alive and the Oskai are circling. Get there, hold while they patch it, and bring everyone home.'
      : 'A Kestrel Mining hauler went down north-east of our drop zone. Not our people, but Kestrel is paying a rescue bounty per head. Get there, hold while the crew patches the truck, and bring them out.';
  },
  objectives: () => ['Reach the downed hauler', 'Hold while the crew patches the hauler', 'Escort the hauler to the drop zone'],
  lines: {
    startOurs: [['DISPATCH', 'Mayday from Bessie Two. She went down north-east of the drop zone. Crew of three, alive for now.'], ['JANSEN', "Jansen here. Axle's cracked and they're circling us. Please hurry."], ['MULE', "Hang on, Jansen. Mule's coming. Slowly, but coming."]],
    startCiv: [['DISPATCH', "Distress call from a Kestrel Mining hauler. Not ours, but they're paying a rescue bounty."], ['FERRO', 'This is Lucía Ferro, Kestrel. We crashed. There are natives in the trees.'], ['DISPATCH', 'The bounty is per head, so bring them all back.']],
    reachOurs: [['JANSEN', 'I see you! Oh, thank god.'], ['ALPHA', "We're at the wreck. Get to work on that axle."]],
    startColony: [['PELL', 'Scrapline, Colonial Authority. A supply truck for the eastern homesteads is down in the jungle. Three of our people. The Authority will pay a rescue fee.'], ['RUSK', 'Rusk here, Colonial supply. We hit something and lost an axle. They are in the trees.']],
    reachColony: [['RUSK', 'The Authority actually sent someone. I owe you a drink.'], ['ALPHA', "We're at the wreck. Get that truck fixed."]],
    reachCiv: [['FERRO', 'Scrapline! Never thought I would be happy to see your logo.'], ['ALPHA', "We're at the wreck. Get that truck fixed."]],
    repair: [['{C}', "Sixty seconds and she'll roll. Keep them off us."]],
    half: [['{C}', "Halfway. Don't let them near the jacks."]],
    stall: [['{C}', "They're on us! We can't work like this!"]],
    wave: [['ALPHA', 'More coming from the {DIR}!'], ['BRAVO', 'Contact {DIR}! Here they come again!']],
    done: [['{C}', "She's running! Everybody in, we're leaving."]],
    crewDown: [['{C}', "{NAME}'s down! No, no, no."], ['ALPHA', 'We lost one of the crew. {NAME}.']],
    win: [['{C}', 'Drop zone! We made it.'], ['DISPATCH', 'Lander has them. Good work.']],
    lose: [['DISPATCH', 'We lost the hauler. Pulling out.']],
    ambient: [['{C}', 'Is it always this loud out here?'], ['MULE', 'Bit of advice: next time, crash closer to the road.']],
  },
  map() {
    return { w: 1400, h: 2000, seed: 3303, treeN: 200, brushN: 50,
      clear: [[C.DZ.x, C.DZ.y, 255, 'soil'], [C.WRECK.x, C.WRECK.y, 150, 'crash']],
      roads: [{ pts: C_TRACK, w: 26 }], streams: [{ pts: C_STREAM, w: 44, fords: [[665, 1140]] }],
      brushF: [[880, 650, 44], [620, 900, 44], [560, 1290, 46], [770, 1550, 42], [1090, 560, 46], [1120, 330, 44], [850, 320, 40]],
      obst: [[C.LANDER.x, C.LANDER.y, 50]], block: [[C.LANDER.x, C.LANDER.y, 40]],
      paint: g => { paintDZ(g, C.DZ, C.LANDER, 'DZ-4'); paintCrash(g); } };
  },
  setup() {
    const ours = CTX.c.variant === 'ours', colony = CTX.c.variant === 'colony', Wk = C.WRECK;
    G.ms = { ours, colony, repair: 0, holdT: 0, waveI: 0, rescued: 0, crew: [], halfSaid: false, stallT: -99, CK: ours ? 'JANSEN' : colony ? 'RUSK' : 'FERRO' };
    const h = G.ms.hauler = addStruct({ kind: 'hauler', x: Wk.x - 5, y: Wk.y - 5, r: 22, a: 2.3, hp: 1400 * 0.55, maxHp: 1400, sight: 150, path: C_TRACK, wi: 0, driving: false, state: 'idle', speed: 0, wheel: 0, arrived: false, disabled: true, name: ours ? 'BESSIE 2' : colony ? 'COLONY 3' : 'KESTREL 6' });
    const names = ours ? ['Jansen', 'Ito', 'Ruiz'] : colony ? ['Rusk', 'Amadi', 'Bell'] : ['Ferro', 'Abara', 'Novak'];
    [[-30, 24], [26, 30], [-4, -36]].forEach(([dx, dy], i) => G.ms.crew.push(add({ team: 'p', kind: 'crew', name: names[i], x: h.x + dx, y: h.y + dy, r: 6, hp: 35, maxHp: 35, face: 0, sight: 110, post: { x: h.x + dx, y: h.y + dy }, work: rr(0, 3), civ: !ours })));
    spawnMech(C.DZ.x, C.DZ.y - 72, -Math.PI / 2);
    spawnSquads(CTX.team, C.DZ.x, C.DZ.y - 10, -Math.PI / 2);
    G.heal = { x: C.DZ.x, y: C.DZ.y, r: 170 };
    exploreCircle(C.DZ.x, C.DZ.y, 300);
    group('wreck', { breakAt: 0.4, extra: { wary: true } }, [['spear', 890, 400], ['spear', 1060, 380], ['spear', 960, 540], ['archer', 900, 480], ['archer', 1070, 470]]);
    group('trail', { breakAt: 0.34 }, [['spear', 610, 890], ['spear', 632, 910], ['spear', 600, 914], ['archer', 628, 880]]);
    group('river', { breakAt: 0.34 }, [['spear', 548, 1280], ['spear', 566, 1300], ['spear', 540, 1304], ['archer', 572, 1270], ['archer', 556, 1318]]);
    group('ne', { breakAt: 0.4, extra: { wary: true } }, [['archer', 1140, 300], ['archer', 1120, 325], ['spear', 1150, 330]]);
  },
  start() { for (const l of this.lines[G.ms.ours ? 'startOurs' : G.ms.colony ? 'startColony' : 'startCiv']) sayLine(l, 2); },
  vars() { return { C: G.ms.CK }; },
  update(dt) {
    const ms = G.ms, h = ms.hauler;
    if (G.obj === 0 && anyUnitNear(C.WRECK, 150)) completeObj();
    if (G.obj === 1) {
      ms.holdT += dt;
      const WV = [{ at: 8, dirs: ['N'], s: 5, a: 2 }, { at: 30, dirs: ['E'], s: 6, a: 3, b: 1 }, { at: 50, dirs: ['N', 'E'], s: 4, a: 2 }];
      if (ms.waveI < WV.length && ms.holdT >= WV[ms.waveI].at) { const w = WV[ms.waveI]; spawnWave(w, 'rw' + ms.waveI, C.WRECK); ms.waveI++; sayKey('wave', { DIR: joinList(w.dirs.map(d => DIR_NAME[d])) }, 2); sfx('horn'); }
      const crewAlive = ms.crew.some(c => !c.dead), contested = nativesNear(h, 90);
      const helper = G.ents.some(e => e.kind === 'soldier' && !e.dead && hitDist(h, e.x, e.y) < 40);
      const rate = contested ? 0 : crewAlive ? 1 / 60 : helper ? 1 / 120 : 0;
      if (contested && G.t - ms.stallT > 18) { ms.stallT = G.t; sayKey('stall', {}, 2); }
      ms.repair = Math.min(1, ms.repair + rate * dt);
      if (!ms.halfSaid && ms.repair > 0.5) { ms.halfSaid = true; sayKey('half', {}, 1); }
      if (ms.repair >= 1) { for (const c of ms.crew) if (!c.dead) { c.dead = true; c.boarded = true; ms.rescued++; } h.disabled = false; h.driving = true; h.wi = 0; completeObj(); }
    }
    if (G.obj === 2 && h.arrived) endGame(true);
  },
  onObj(i) { if (i === 1) { sayKey(G.ms.ours ? 'reachOurs' : G.ms.colony ? 'reachColony' : 'reachCiv', {}, 2); sayKey('repair', {}, 2); } if (i === 2) sayKey('done', {}, 2); },
  onCrewDown(c) { sayKey('crewDown', { NAME: c.name }, 2); },
  marker() {
    switch (G.obj) {
      case 0: return { x: C.WRECK.x, y: C.WRECK.y, r: 80, label: 'DOWNED HAULER' };
      case 1: return { x: G.ms.hauler.x, y: G.ms.hauler.y, r: 70, label: 'REPAIRS', prog: G.ms.repair };
      case 2: return { x: C.DZ.x, y: C.DZ.y, r: 90, label: 'DROP ZONE' };
    }
    return null;
  },
  sub() {
    const ms = G.ms, h = ms.hauler;
    if (G.obj === 1) return { f: ms.repair, txt: nativesNear(h, 90) ? 'stalled' : Math.floor(ms.repair * 100) + '% repaired' };
    if (G.obj === 2) return { f: Math.max(0, h.hp) / h.maxHp, txt: `hauler ${Math.ceil(Math.max(0, h.hp) / h.maxHp * 100)}% · ${ms.rescued} aboard` };
    return null;
  },
  fail: () => G.ms.hauler.dead,
  ledger(win) { const ms = G.ms; if (ms.colony) return [['Colonial rescue fee', win ? 80000 : 0], ['Per settler', win ? ms.rescued * 18000 : 0]]; return ms.ours ? [['Contract', win ? 160000 : 0], ['Crew recovered', win ? ms.rescued * 10000 : 0]] : [['Salvage fee', win ? 90000 : 0], ['Rescue bounty', win ? ms.rescued * 20000 : 0]]; },
  scout: () => [C.WRECK],
};

// ---------- airship ----------
function callAirship(tx, ty) {
  if (!G.airRuns || G.airship) return false;
  if (CAVE && CAVE.out && inMountain(tx, ty)) { fx({ type: 'mark', x: tx, y: ty, c: 'rocket', life: 0.6 }); return false; }
  G.airRuns--; G.bombs++;
  const a = -Math.PI / 2 + rr(-0.25, 0.25);
  G.airship = { x: tx - Math.cos(a) * 900, y: ty - Math.sin(a) * 900, a, tx, ty, sp: 330, dropped: 0 };
  fx({ type: 'mark', x: tx, y: ty, c: 'rocket', life: 1.2 });
  sayKey('airIn', {}, 3); sfx('prop');
  return true;
}
function updAirship(dt) {
  const s = G.airship; if (!s) return;
  s.x += Math.cos(s.a) * s.sp * dt; s.y += Math.sin(s.a) * s.sp * dt;
  const along = (s.x - s.tx) * Math.cos(s.a) + (s.y - s.ty) * Math.sin(s.a);
  if (s.dropped < 6 && along > -110 + s.dropped * 44) { G.projs.push({ kind: 'bomb', x: s.x + rr(-8, 8), y: s.y + rr(-8, 8), t: 0, T: 0.75 }); s.dropped++; if (s.dropped === 1) sfx('prop'); }
  if (along > 1100) { G.airship = null; sayKey('airDone', {}, 1); }
}
