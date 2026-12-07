// ================= V31 mission: Into the Ember Sea (d_survey) =================
// Two survey trucks, three survey points across the Red Reach: the salt pan, the old Kestrel well, the foot of the north
// mesa. Varr riders come in from the east, an ambush waits in the well ruins, a war band camps under the mesa. The
// Deepmaw lives under the sand between the first two points: its first surfacing misses a truck (scripted), then it
// hunts whatever shakes the sand, and after a few passes it goes deep for good.
const MA_SV = { DZ: { x: 900, y: 2600 }, L: { x: 1030, y: 2670 }, SP: [{ x: 720, y: 1935 }, { x: 1062, y: 1332 }, { x: 912, y: 656 }],
  WELL: { x: 1112, y: 1334 }, CAMP: { x: 1360, y: 700 }, RIDE: { x: 1300, y: 2140 } };
const MA_SV_LEGS = [
  [[862, 2380], [850, 2240], [790, 2080], [720, 1935]],
  [[742, 1820], [820, 1662], [930, 1502], [1018, 1380], [1062, 1332]],
  [[1080, 1210], [1100, 1062], [1040, 902], [962, 762], [912, 656]],
];
const MA_SV_MESA = [dsMesaPoly(900, 330, 360, 190, 3101, 20, 0.2), dsMesaPoly(1490, 1760, 200, 150, 3102, 16, 0.24), dsMesaPoly(300, 1250, 140, 120, 3103, 14, 0.25)];
const MA_SV_SALT = [[[360, 1760], [600, 1700], [760, 1790], [790, 1960], [600, 2050], [380, 1990]]];
const MA_SV_RUIN = [[1158, 1268, 110, 0.2], [1196, 1384, 80, 1.5], [986, 1262, 70, -0.4], [1236, 1330, 60, 1.2]];
MISSIONS.d_survey = {
  id: 'd_survey', type: 'Survey', desert: true, maNav: true, P: { DZ: MA_SV.DZ },
  title: () => 'Into the Ember Sea',
  lede: () => 'Kestrel left a well station out in the Ember Sea forty years ago and never came back for it. Walk two survey trucks across the Red Reach to three survey points and keep them alive while the drills read the rock. The Varr ride these dunes in big bands. And the drivers swear something under the sand ate a truck last season.',
  objectives: () => ['Walk the survey trucks to the salt pan', 'Survey the old Kestrel well', 'Survey under the north mesa'],
  vars: () => ({ D: 'SURVEYOR' }),
  auxAt: () => ({ x: MA_SV.DZ.x - 140, y: MA_SV.DZ.y - 120 }),
  lines: {
    start: [['QUELL', 'Marta Quell, Ember Sea survey. Two trucks, three survey points. Walk them out and let the drills read the rock.'], ['SURVEYOR', 'Survey One and Two, rolling when you are. We do not drive alone out here.'], ['MULE', 'Sand to the horizon. Lovely.']],
    waiting: [['SURVEYOR', 'We are holding. Nobody near the trucks.'], ['SURVEYOR', 'Escort, where did you go? Trucks are stopped.']],
    threat: [['SURVEYOR', 'Varr on the trucks! Stopping!'], ['SURVEYOR', 'They are at the cab! Get them off us!']],
    rolling: [['SURVEYOR', 'Clear. Rolling.'], ['SURVEYOR', 'Moving again.']],
    drill: [['SURVEYOR', 'On the point. Mast up, drill down.'], ['SURVEYOR', 'Drill is turning. Keep them off us.']],
    o1: [['QUELL', 'First core is in. Salt over red rock. Next point is the old Kestrel well, north-east.']],
    riders: [['{S}', 'Riders! Coming in from the east on those armoured things!'], ['QUELL', 'Varr riders. They want the trucks. Do not let them reach the cabs.']],
    ambush: [['{S}', 'Veils in the ruins! Ambush!'], ['{S}', 'They were waiting in the walls!']],
    o2: [['QUELL', 'Well core is in. Somebody drilled here forty years ago and left in a hurry. Last point is under the north mesa.']],
    camp: [['QUELL', 'War camp east of the last point. Big one. Drill fast.']],
    svWave: [['QUELL', 'More of them coming over the dunes. Keep the drill turning.'], ['{S}', 'Second band on the crest! They heard the horns!']],
    mawMiss: [['SURVEYOR', 'The ground just opened beside us! What was that?'], ['QUELL', 'That is not in any survey. Get those trucks moving!'], ['MULE', 'It missed. I do not think it meant to.']],
    mawLeave: [['QUELL', 'Seismic lost it. It went deep, heading east. Good riddance.']],
    truckLost: [['SURVEYOR', 'Truck is burning! Crew is out, crew is out!']],
    contested: [['SURVEYOR', 'Can not drill with spears in my face. Clear them off!']],
    win: [['QUELL', 'Third core is in. Emberite under all of it. Redwell Station is worth rebuilding.'], ['QUELL', 'Load up. The dropship is on its way.']],
    lose: [['QUELL', 'The trucks are gone. Pull out, all of you.']],
    ambient: [['SURVEYOR', 'Forty years since anyone drove this track. It shows.'], ['QUELL', 'Every core we pull is worth more than the truck that pulls it.']],
  },
  map() {
    const S = MA_SV;
    return desertSpec({ w: 1800, h: 2800, seed: 31301 + (CTX.c.id % 3), mesas: MA_SV_MESA, salt: MA_SV_SALT, dunes: 1.3, wind: 0.3,
      wadis: [{ pts: [[1800, 1240], [1560, 1170], [1360, 1240], [1200, 1170]], w: 36 }, { pts: [[0, 2300], [220, 2240], [420, 2330], [560, 2280]], w: 30 }],
      soft: [[830, 1600, 110], [1160, 920, 90], [600, 2350, 100]],
      clear: [[S.DZ.x, S.DZ.y, 220, 'pan'], [S.WELL.x - 20, S.WELL.y, 150, 'ruin'], [S.CAMP.x, S.CAMP.y, 170, 'camp'], [S.SP[2].x, S.SP[2].y, 110, 'soil']],
      trails: [[[862, 2500], ...MA_SV_LEGS[0], ...MA_SV_LEGS[1], ...MA_SV_LEGS[2]]],
      roads: [{ pts: [[900, 2780], [900, 2560]], w: 30 }],
      obst: [[S.L.x, S.L.y, 50], [S.WELL.x, S.WELL.y, 22], ...MA_SV_RUIN.flatMap(([x, y, l, a]) => dsRuinObst(x, y, l, a))],
      block: [[S.L.x, S.L.y, 40]], covers: MA_SV_RUIN.map(([x, y]) => ({ x, y, r: 36 })),
      scrub: 18, thorns: 9, stones: 300, bones: 6,
      noTree: (x, y, r) => MA_SV_LEGS.flat().some(([px, py]) => hyp(x - px, y - py) < 60 + r) || hyp(x - S.CAMP.x, y - S.CAMP.y) < 200 + r || hyp(x - S.WELL.x, y - S.WELL.y) < 160 + r,
      mawNo: (x, y) => hyp(x - S.DZ.x, y - S.DZ.y) < 300,
      paint: g => {
        paintDZ(g, S.DZ, S.L, 'DZ-E3', -0.35);
        dsWellHead(g, S.WELL.x, S.WELL.y, 1, true);
        for (const [x, y, l, a] of MA_SV_RUIN) dsRuinWall(g, x, y, l, a, (x + y) | 0);
        dsPipe(g, [[S.WELL.x + 30, S.WELL.y], [1300, 1400], [1420, 1380]]);
        S.SP.forEach((p, i) => maStake(g, p.x + (i === 1 ? 50 : 40), p.y - 30, 'SURVEY ' + (i + 1)));
        for (const [dx, dy, a, c] of [[-80, -50, 0.3, '#6a4a30'], [70, -70, -0.4, '#5e4028'], [110, 50, 1.1, '#74543a'], [-70, 70, -1.2, '#62442c'], [0, -120, 0.2, '#6a4a30'], [-140, 10, 0.8, '#5a3e28']]) dsTent(g, S.CAMP.x + dx, S.CAMP.y + dy, a, c, 15);
        drawFirePit(g, S.CAMP.x, S.CAMP.y, 9);
        dsBones(g, 1210, 2060, 1.4, 0.5); dsBones(g, 560, 1580, 1.1, 2.1); dsBones(g, 1500, 1120, 1.6, 1.2);
        maSign(g, 930, 2470, 'REDWELL 31 KM');
      } });
  },
  setup() {
    const S = MA_SV, ms = G.ms = { leg: 0, sv: [0, 0, 0], sayT: {}, ridersGo: false, ambush: false, campSaid: false, waveGo: false, mawGone: false, drillSaid: -1, beacon: 0 };
    opsStart(S.DZ);
    ms.trucks = [maTruck('maSurvey', 'SURVEY ONE', 862, 2440, -Math.PI / 2, MA_SV_LEGS[0]), maTruck('maSurvey', 'SURVEY TWO', 862, 2520, -Math.PI / 2, maTrailLeg(MA_SV_LEGS[0], 78))];
    ms.trucks.forEach(t => { t.driving = false; });
    varrGroup('scouts', { breakAt: 0.4 }, [['spear', 470, 1880], ['spear', 500, 1912], ['archer', 448, 1924], ['archer', 520, 1860]]);
    varrGroup('riders', { breakAt: 0.3, label: 'riders' }, [['spine', S.RIDE.x, S.RIDE.y, { rider: true }], ['spine', S.RIDE.x + 60, S.RIDE.y - 70, { rider: true }], ['spear', S.RIDE.x - 40, S.RIDE.y + 30], ['spear', S.RIDE.x + 30, S.RIDE.y + 40]]);
    varrGroup('well', { breakAt: 0.34 }, [['spear', 1170, 1250], ['spear', 1206, 1336], ['spear', 1132, 1404], ['spear', 990, 1230], ['archer', 1236, 1292], ['archer', 1150, 1190], ['pot', 1184, 1182]]);
    varrGroup('band', { breakAt: 0.3, drums: true, label: 'war band' }, [['spear', S.CAMP.x - 60, S.CAMP.y], ['spear', S.CAMP.x + 60, S.CAMP.y + 20], ['spear', S.CAMP.x, S.CAMP.y + 70], ['spear', S.CAMP.x - 30, S.CAMP.y - 40],
      ['archer', S.CAMP.x - 100, S.CAMP.y - 60], ['archer', S.CAMP.x + 110, S.CAMP.y - 40], ['pot', S.CAMP.x - 20, S.CAMP.y - 90], ['pot', S.CAMP.x + 50, S.CAMP.y - 100], ['spine', S.CAMP.x + 10, S.CAMP.y - 20, { rider: true }]]);
    ms.maw = spawnMaw(840, 1690, { scriptMiss: true, hp: 4200, aggro: 0.6, roamR: 380, upT: 3.4, bite: 0.8 });
  },
  start() { for (const l of this.lines.start) sayLine(l, 2); },
  update(dt) {
    const S = MA_SV, ms = G.ms, alive = maTrucksLeft(ms.trucks);
    if (G.t > 4) for (const t of ms.trucks) t.driving = true;
    // the riders come for the trucks once the convoy is under way
    if (!ms.ridersGo && (G.t > 45 || alive.some(t => t.y < 2200))) { ms.ridersGo = true; const t = alive[0]; if (t) { alertGroup('riders', t.x, t.y); for (const n of G.ents) if (n.group === 'riders' && !n.dead) n.last = { x: t.x, y: t.y }; } sayKey('riders', {}, 2); }
    if (!ms.ambush && G.obj >= 1 && alive.some(t => hyp(t.x - S.WELL.x, t.y - S.WELL.y) < 330)) { ms.ambush = true; alertGroup('well', alive[0].x, alive[0].y); sayKey('ambush', {}, 2); }
    if (!ms.campSaid && G.obj >= 2 && alive.some(t => t.y < 1000)) { ms.campSaid = true; sayKey('camp', {}, 2); }
    // the survey at the current point: a truck that has arrived, the mast up, nothing hostile close
    const i = G.obj; if (i > 2) return;
    const P = S.SP[i], at = alive.filter(t => t.arrived && hyp(t.x - P.x, t.y - P.y) < 95);
    for (const t of alive) t.mast = clamp((t.mast || 0) + (at.includes(t) ? dt : -dt) * 0.8, 0, 1);
    if (at.length) {
      if (ms.drillSaid !== i) { ms.drillSaid = i; sayKey('drill', {}, 1); }
      ms.contested = G.ents.some(e => isFoe(e) && e.kind !== 'maw' && hyp(e.x - P.x, e.y - P.y) < 150);
      if (ms.contested && G.t - (ms.contT || -99) > 20) { ms.contT = G.t; sayKey('contested', {}, 2); }
      if (!ms.contested) ms.sv[i] = Math.min(1, ms.sv[i] + dt / [12, 14, 18][i]);
      if (i === 2 && ms.sv[2] > 0.05 && !G.groups.band.alerted) { G.groups.band.alerted = true; alertGroup('band', P.x, P.y); }
      if (i === 2 && ms.sv[2] > 0.3 && !ms.waveGo) { ms.waveGo = true; varrWave([[1760, 520], [1760, 860], [40, 720]], 10, { gid: 'svw', target: P, mix: { spear: 6, archer: 3, pot: 1 }, delay: 3 }); sayKey('svWave', {}, 2); }
      if (ms.sv[i] >= 1) completeObj();
    }
  },
  onObj(i) {
    const ms = G.ms;
    if (i <= 2) sayKey('o' + i, {}, 2);
    if (i <= 2) { const [a, b] = ms.trucks; maNextLeg(a, MA_SV_LEGS[i]); maNextLeg(b, maTrailLeg(MA_SV_LEGS[i], 78)); }
    if (i === 3) endGame(true);
    if (i >= 2) ms.mawGo = true;
  },
  onHauler(st) { const ms = G.ms, k = st === 'moving' ? 'rolling' : st; if (st === 'idle' || st === 'blocked' || G.t - (ms.sayT[k] || -99) < 14) return; ms.sayT[k] = G.t; sayKey(k, {}, st === 'threat' ? 2 : 1); },
  onStructLost(e) { if (e.kind === 'hauler') sayKey('truckLost', {}, 3); },
  // the scripted first surfacing is a warning: it comes up beside the truck, roars and goes back down without biting
  onMawSurface(mw, e, miss) { if (miss) { sayKey('mawMiss', {}, 3); mw.missUp = true; mw.upT = 2.2; } },
  onMawDive(mw) {
    const ms = G.ms;
    if (mw.missUp) { mw.missUp = false; mw.upT = 3.4; mw.rest = 9; return; }
    if ((mw.ups >= 2 || ms.mawGo) && !ms.mawGone) { ms.mawGone = true; dsG().maws = dsG().maws.filter(m => m !== mw); mw.st = 'dead'; sayKey('mawLeave', {}, 2); }
  },
  onMawFlee(mw) { const ms = G.ms; if (!ms.mawGone) { ms.mawGone = true; dsG().maws = dsG().maws.filter(m => m !== mw); mw.st = 'dead'; } },
  marker() {
    const S = MA_SV, ms = G.ms, i = G.obj; if (i > 2) return null;
    const lead = maLead(ms.trucks); if (lead && lead.state === 'waiting') return { x: lead.x, y: lead.y, r: 60, label: 'TRUCKS WAITING' };
    const P = S.SP[i];
    return { x: P.x, y: P.y, r: 90, label: ms.sv[i] > 0 ? 'DRILLING' : 'SURVEY ' + (i + 1), prog: ms.sv[i] };
  },
  sub() {
    const ms = G.ms, i = Math.min(2, G.obj), alive = maTrucksLeft(ms.trucks), lead = maLead(ms.trucks) || alive[0];
    if (!lead) return null;
    if (ms.sv[i] > 0 && ms.sv[i] < 1) return { f: ms.sv[i], txt: `drilling ${Math.floor(ms.sv[i] * 100)}%${ms.contested ? ' · contested' : ''} · ${alive.length} of 2 trucks` };
    const st = { moving: 'rolling', waiting: 'waiting for escort', threat: 'under attack', idle: 'starting up' }[lead.state] || 'on the point';
    const hp = alive.reduce((a, t) => a + Math.max(0, t.hp) / t.maxHp, 0) / 2;
    return { f: hp, txt: `trucks ${Math.round(hp * 100)}% · ${alive.length} of 2 · ${st}` };
  },
  fail: () => maTrucksLeft(G.ms.trucks).length === 0,
  ledger(win) { const n = maTrucksLeft(G.ms.trucks).length; return [['Contract', win ? 110000 : 0], ['Survey trucks home', win ? 10000 * n : 0]]; },
  scout: () => [MA_SV.SP[0], MA_SV.SP[1]],
};
dsReg('d_survey', { title: 'Into the Ember Sea', client: 'ember', type: 'SURVEY', tier: 2,
  blurb: 'Kestrel left a well station in the Ember Sea forty years ago and never came back for it. Walk two survey trucks out to three survey points so the drills can read the rock. The Varr ride those dunes in big bands, and the drivers say something under the sand eats trucks.',
  pay: '110,000 cr + 10,000 a truck', req: s => B_('cmd') >= 3 && s.day >= 6,
  winT: 'The survey is in: emberite under the Ember Sea, and an old well station worth rebuilding.', loseT: 'The survey convoy turned back. The job stays open.',
  onWin: () => { dsD().stage = Math.max(dsStage(), 1); } });
