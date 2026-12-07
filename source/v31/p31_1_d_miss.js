// ================= V31: Redwell Station, the missions and the nightly hooks =================
// d_landfall (found the station), d_def (Hold Redwell, a repeatable threat: played or sent a detachment), rtour (walk
// the station), the overnight building queue, water sales and upkeep in the morning report, the Varr attack roll,
// and Redwell's rebates on Ember Sea jobs (the hangar on walker and vehicle repairs, the depot on ammunition).

// ---------- the overnight queue (SAVE.desert.flags.base_q) ----------
const rwQ = () => { const F = dsD().flags; if (!Array.isArray(F.base_q)) F.base_q = []; return F.base_q; };
const rwQueued = id => rwQ().find(q => q.id === id);
function rwNext(id) {
  const b = RW_BLD[id], cur = rwLv(id), nx = b.lv[cur + 1];
  if (!nx) return { max: true };
  const need = nx.cmd || 1;
  return { lv: cur + 1, n: nx.n, d: nx.d, c: nx.c, m: nx.m, locked: !dsFounded() ? 'Found Redwell first' : rwLv('cmd') < need ? `Needs the ${RW_BLD.cmd.lv[need].n.toLowerCase()}` : '' };
}
function rwQueue(id) {
  const nx = rwNext(id); if (nx.max || nx.locked || rwQueued(id) || !payFor(nx.c, nx.m)) return 0;
  rwQ().push({ id, lv: nx.lv, day: SAVE.day }); writeSave();
  return nx.lv;
}
const _rwFinishBuilding = finishBuilding;
finishBuilding = function (rep) {
  _rwFinishBuilding(rep);
  if (!dsFounded()) return;
  const q = rwQ(); if (!q.length) return;
  for (const j of q) dsD().base[j.id] = Math.max(rwLv(j.id), j.lv);
  rep.events.push({ t: `Finished overnight at Redwell: ${joinList(q.map(j => RW_BLD[j.id].lv[j.lv].n))}.`, k: 'good' });
  dsD().flags.base_q = [];
};
// ---------- money: water sales and upkeep ----------
const rwWater = () => Math.round([0, 6000, 15000][rwLv('well')] * (rwLv('pad') >= 2 ? 1.5 : 1) * (dsD().flags.camp_dry ? 0.5 : 1));
const rwUpkeep = () => rwLv('depot') >= 2 ? 3500 : 5000;
// the chance the Varr try the station tonight (none on the day it was founded)
function rwThreatP() {
  const F = dsD().flags, d0 = F.base_day ?? SAVE.day - 1;
  if (!dsFounded() || SAVE.day <= d0) return 0;
  return Math.min(0.34, 0.14 + 0.005 * (SAVE.day - d0)) * (F.vashkar ? 0.5 : 1);
}
const RW_ATTACK_T = [
  'War horns in the dunes west of Redwell. A Varr band is coming for the station.',
  'Quell reports Varr scouts on the bluff road. They want the well.',
  'Smoke signals north of Redwell. The Varr are gathering for the station.',
];
const _rwAdvance = advanceDay;
advanceDay = function () {
  const rep = _rwAdvance();
  if (!dsFounded()) return rep;
  const ls = [];
  const inc = rwWater(); if (inc) ls.push(['Redwell water sales', inc]);
  ls.push(['Redwell upkeep', -rwUpkeep()]);
  const add = ls.reduce((a, l) => a + l[1], 0);
  rep.lines.push(...ls); rep.net += add; SAVE.credits += add;
  // the Varr attack roll (the threat stays on the board until its deadline; ignored, rwExpire runs)
  const p = rwThreatP();
  if (p && !SAVE.contracts.some(c => c.kind === 'd_def') && Math.random() < p) {
    SAVE.contracts.push({ id: nid(), kind: 'd_def', deadline: SAVE.day + 1 + (rwLv('cmd') >= 3 ? 1 : 0) });
    rep.events.push({ t: pick(RW_ATTACK_T), k: 'warn' });
  }
  writeSave();
  return rep;
};
// what the Varr burn when they get in: a gun, the depot or the hangar (a level each)
function rwDamage(n) {
  const hit = [];
  for (let i = 0; i < n; i++) {
    const opts = ['turrets', 'depot', 'hangar'].filter(id => rwLv(id) > 0 && !hit.includes(id));
    if (!opts.length) break;
    const id = pick(opts); dsD().base[id]--; hit.push(id);
  }
  return hit.map(id => id === 'turrets' ? 'a gun' : id === 'depot' ? 'the supply depot' : 'the hangar');
}
function rwExpire(c, rep) {
  const hit = rwDamage(1);
  rep.events.push({ t: `Nobody went to Redwell. The Varr came over the ${rwLv('walls') ? 'wall' : 'dunes'} in the night and burned ${hit.length ? joinList(hit) : 'the stores'}.`, k: 'bad' });
  rep.lines.push(['Redwell repairs', rwLv('walls') >= 2 ? -20000 : -30000]);
}
// ---------- Redwell's rebates on Ember Sea jobs ----------
const _rwLedger = computeLedger;
computeLedger = function () {
  const r = _rwLedger();
  if (!M || !M.desert || G.tour || !dsFounded()) return r;
  const line = k => r.lines.find(l => l[0] === k), mr = line('Mech repairs'), vr = line('Vehicle repairs'), am = line('Ammunition');
  const hk = [0, 0.25, 0.4][rwLv('hangar')], ak = [0, 0.25, 0.4][rwLv('depot')];
  let back = 0;
  if (hk && mr && mr[1] < 0) back += Math.round(-mr[1] * hk / 100) * 100;
  if (rwLv('hangar') >= 2 && vr && vr[1] < 0) back += Math.round(-vr[1] * 0.4 / 100) * 100;
  if (back) r.lines.push(['Redwell hangar', back]);
  if (ak && am && am[1] < 0) { const a = Math.round(-am[1] * ak / 100) * 100; if (a) r.lines.push(['Redwell supplies', a]); }
  r.net = r.lines.reduce((s, l) => s + l[1], 0);
  return r;
};

// the Tesh bands standing in Redwell's garrison: the camp fork's ready bands when it is loaded, else the vassal bands
const rwAuxBands = () => !dsVassal() ? 0 : Math.min(3, window.DS_CAMP && window.DS_CAMP.auxAvail ? window.DS_CAMP.auxAvail() : dsTesh().aux || 0);
// ---------- founding ----------
function rwFound() {
  const D = dsD(); D.stage = Math.max(D.stage, 2);
  D.base.cmd = Math.max(1, D.base.cmd); D.base.pad = Math.max(1, D.base.pad);
  D.flags.base_day = SAVE.day; if (D.tesh.rel === 'none') D.tesh.rel = 'contact'; dsResSync();
}

// ---------- Redwell landfall ----------
MISSIONS.d_landfall = {
  id: 'd_landfall', type: 'Landfall', desert: true,
  title: () => 'Redwell landfall',
  lede: () => 'The old Kestrel well station at Redwell sits empty under a red bluff, and the Varr have moved into its ruins. Land north of it, drive them out, then hold the well while the engineers put up a command post. After that the station is ours.',
  objectives: () => ['Reach the ruins of Redwell', 'Drive the Varr out of the station', 'Hold while the engineers raise the command post'],
  vars: () => ({}),
  lines: {
    start: [['QUELL', 'Quell, on the lander. That is Redwell under the bluff. Twelve years since anyone pumped that well.'], ['MULE', 'And now somebody lives in it.'], ['QUELL', 'Varr squatters. Move them on and my engineers do the rest.']],
    o1: [['QUELL', 'You are at the old wall. The yard is full of their tents. Clear it.'], ['{S}', 'Bone fence across the gate. Charming.']],
    o2: [['QUELL', 'Station is clear. Engineers, go. Prefab first, radio second, coffee third.'], ['ENGINEER', 'Setting the beacon on the old slab. Keep them off us.']],
    holdStart: [['ENGINEER', 'Beacon is up. Twenty minutes for the frame, if nobody shoots at us.'], ['QUELL', 'Somebody will. Hold the yard.']],
    holdWave: [['QUELL', 'Horns. They are coming back from the {DIR}.'], ['{S}', 'More veils, {DIR} side!']],
    holdLast: [['QUELL', 'This is the whole band. Hold them off the engineers.'], ['ENGINEER', 'Roof is going on. Almost there!']],
    postHit: [['ENGINEER', 'They are on the frame! Get them off!']],
    postLow: [['ENGINEER', 'Half the frame is down. One more push and we start again.']],
    win: [['QUELL', 'Command post is up and the radio works. Welcome to Redwell Station.'], ['MULE', 'Home number two. It is very orange.']],
    lose: [['QUELL', 'The frame is gone. Pull the engineers out. We try again another day.']],
  },
  map: () => rwSpec('ruin', newDesert().base),
  edgeAt: rwEdgeAt, edgeFlee: rwFleeEdge,
  auxAt: () => ({ x: RW.DZ.x - 130, y: RW.DZ.y + 50 }),
  setup() {
    const ms = G.ms = {};
    opsStart(RW.DZ, Math.PI / 2);
    ms.eng = spawnCrew(['Halvorsen', 'Abeni', 'Petrakis', 'Moss'], RW.DZ.x - 110, RW.DZ.y + 20, false);
    const W = RW.WELL;
    varrGroup('ruin', { breakAt: 0.3, label: 'squatters', drums: true }, [['spear', W.x - 60, W.y - 70], ['spear', W.x + 50, W.y - 90], ['spear', W.x - 120, W.y + 20], ['spear', W.x + 130, W.y - 10],
      ['archer', W.x - 30, W.y - 150], ['archer', W.x + 90, W.y + 80], ['pot', W.x - 160, W.y - 80], ['spine', W.x + 230, W.y - 190]]);
    varrGroup('gate', { breakAt: 0.4, label: 'lookouts' }, [['spear', 770, 612], ['spear', 840, 608], ['archer', 700, 596], ['archer', 900, 596]]);
    group('sk', { breakAt: 0, label: 'skitters' }, Array.from({ length: 7 }, (_, i) => ['skitter', 330 + Math.cos(i * 0.9) * rr(20, 60), 520 + Math.sin(i * 1.3) * rr(20, 50)]));
  },
  start() { for (const l of this.lines.start) sayLine(l, 2); },
  update(dt) {
    const ms = G.ms;
    if (G.obj === 0 && anyUnitNear(RW.GATE, 190)) completeObj();
    if (G.obj === 1 && groupLeft('ruin') + groupLeft('gate') <= 2) completeObj();
    if (G.obj === 2) holdStep();
    // the engineers wait by the lander until the yard is clear, then work round the beacon
    if (G.obj === 2 && ms.eng) ms.eng.forEach((c, i) => { if (!c.dead && !c.sent) { c.sent = true; c.post = { x: 800 + [-46, 46, -30, 30][i], y: 1236 + [10, 10, 44, 44][i] }; } });
  },
  onObj(i) {
    sayKey('o' + i, {}, 2);
    if (i === 2) holdBegin({ x: 800, y: 1236 }, { T: 95, hp: 1400, label: 'COMMAND POST', waves: makeWaves(['N', 'W', 'E'], [{ at: 10, s: 3, a: 2, n: 1 }, { at: 40, s: 4, a: 2, n: 2 }, { at: 70, s: 6, a: 3, n: 2 }]) });
  },
  onHit(e) { holdHit(e); },
  drawExtra() {
    const h = G.ms.hold; if (!h) return;
    // the prefab going up on the old slab as the hold runs
    const f = clamp((G.t - h.t0) / h.T, 0, 1), x = 800, y = 1264;
    ctx.save(); ctx.translate(x, y);
    ctx.strokeStyle = '#6a665a'; ctx.lineWidth = 2; for (let k = -56; k <= 56; k += 28) { ctx.beginPath(); ctx.moveTo(k, -33); ctx.lineTo(k, 33); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(-58, -33); ctx.lineTo(58, -33); ctx.moveTo(-58, 33); ctx.lineTo(58, 33); ctx.stroke();
    const n = Math.floor(f * 8); for (let i = 0; i < n; i++) { ctx.fillStyle = i % 2 ? '#cdc2a4' : '#c6ba9a'; ctx.fillRect(-58 + (i % 4) * 29, i < 4 ? -33 : 0, 28, 33); }
    ctx.restore();
  },
  marker() {
    if (G.obj === 0) return { x: RW.GATE.x, y: RW.GATE.y + 20, r: 170, label: 'REDWELL' };
    if (G.obj === 1) { const left = G.ents.filter(e => isFoe(e) && (e.group === 'ruin' || e.group === 'gate')); if (left.length) { const cx = left.reduce((a, e) => a + e.x, 0) / left.length, cy = left.reduce((a, e) => a + e.y, 0) / left.length; return { x: cx, y: cy, r: 160, label: 'SQUATTERS' }; } return { x: 800, y: 1000, r: 200, label: 'THE STATION' }; }
    if (G.obj === 2 && G.ms.hold) return holdMarker();
    return null;
  },
  sub() { if (G.obj === 1) { const n = groupLeft('ruin') + groupLeft('gate'); return { f: clamp(n / Math.max(1, G.groups.ruin.n0 + G.groups.gate.n0), 0, 1), txt: `${n} Varr in the station` }; } if (G.obj === 2 && G.ms.hold) return holdSub(); return null; },
  fail: () => G.obj === 2 && holdFail(),
  ledger(win) { const eng = (G.ms.eng || []).filter(c => !c.dead).length; return [['Contract', win ? 60000 : 0], ['Bounty', G.kills * 500], ['Engineers home safe', win ? eng * 4000 : 0]]; },
  scout: () => [RW.WELL, RW.GATE],
};
dsReg('d_landfall', { title: 'Redwell landfall', client: 'ember', type: 'LANDFALL', tier: 2,
  blurb: 'The survey found an old Kestrel well station at the foot of a red bluff. The Varr are living in the ruins. Clear them out and hold the well while the engineers put up a command post: Redwell becomes our second base.',
  pay: '60,000 cr + a second base', req: dsAfter('d_survey'), noRetry: false,
  winT: 'Redwell Station is ours: a command post, a landing pad and a dry well at the foot of the bluff. Build it up from the Base tab.',
  loseT: 'The engineers pulled out of Redwell. The landfall is still on the board.',
  onWin: () => rwFound() });

// ---------- Hold Redwell ----------
const RW_WAVES = [{ at: 10, s: 5, a: 2, n: 1 }, { at: 55, s: 6, a: 3, n: 2 }, { at: 105, s: 8, a: 4, b: 1, n: 2 }, { at: 155, s: 9, a: 5, b: 1, n: 2 }, { at: 205, s: 11, a: 6, b: 1, n: 3 }];
// a new station with no wall draws smaller bands; every wall and gun level brings bigger ones (the most at a full station)
function rwWaveScale() { const w = rwLv('walls'), t = rwLv('turrets'), c = rwLv('cmd'); return { mul: 0.7 + 0.3 * w + 0.1 * t + 0.1 * Math.max(0, c - 1), b: w }; }
const RW_HOLD = 245;
// the bounty a Varr, less behind a wall (as at Scrapline Main)
const rwBounty = () => Math.round(1500 / (1 + 0.35 * rwLv('walls')) / 100) * 100;
let rwLostHit = [];
// the levels a defence is played at (a test page can offer it before the station exists: then a bare post)
const rwPlayL = () => dsFounded() ? rwL() : Object.assign({}, rwL(), { cmd: Math.max(1, rwL().cmd), pad: Math.max(1, rwL().pad) });
MISSIONS.d_def = {
  id: 'd_def', type: 'Defend', desert: true, redwell: true, noAux: true,
  title: () => 'Hold Redwell',
  lede: () => rwLv('walls') ? `A Varr war band is coming for Redwell. They will try the ${RW_BLD.walls.lv[rwLv('walls')].n.toLowerCase()} with fire pots and spears. Keep the command post standing.` : 'A Varr war band is coming for Redwell, and there is no wall to stop them. Hold the yard and keep the command post standing.',
  objectives: () => ['Keep the Redwell command post standing'],
  vars: () => ({}),
  lines: {
    start: [['QUELL', 'Redwell to everyone. Horns in the dunes, a lot of them. They want the well.'], ['MULE', 'Then they can queue for it like everybody else.']],
    startTesh: [['KADDO', 'The Tesh stand with Redwell. We hold the gate.']],
    wave: [['QUELL', 'Movement on the {DIR} dunes!'], ['{S}', 'Veils, {DIR} side! Here they come!'], ['QUELL', 'Horns from the {DIR}. Another band.']],
    lastWave: [['QUELL', 'That is every horn in the Ember Sea. Hold!']],
    cmdHit: [['QUELL', 'They are at my door! Get them off the post!']],
    wallHit: [['QUELL', 'They are digging at the wall.'], ['{S}', 'Contact on the wall! They are pulling the bags off!']],
    breach: [['QUELL', 'They are through the {DIR} wall! Plug it!']],
    bldLost: [['QUELL', "We lost the {BLD}. That comes out of somebody's pay."]],
    turretLost: [['QUELL', 'Gun down.']],
    win: [['QUELL', 'They are going back over the dunes. Redwell holds.']],
    lose: [['QUELL', 'The post is burning! Everyone to the pad!']],
    ambient: [['QUELL', 'Keep the water tanks out of the line of fire, please.'], ['QUELL', 'If they break a pipe, I am docking it from your pay.']],
  },
  map: () => rwSpec('base', rwPlayL()),
  edgeAt: rwEdgeAt, edgeFlee: rwFleeEdge,
  setup() {
    const ms = G.ms = { waveI: 0, cmdHitT: -99, wallT: -99, waves: makeWaves(['N', 'W', 'E'], RW_WAVES), xw: 0 };
    const R = buildRedwell(rwPlayL()); ms.blds = R.blds; ms.cmd = R.cmd;
    const wb = rwWalkerBay(); spawnMech(wb.x, wb.y + 36, -Math.PI / 2);
    spawnSquads(CTX.team, 0, 0, -Math.PI / 2, RW_POSTS);
    ms.tesh = [];
    if (rwAuxBands() > 0) {
      dsAllyVoice('KADDO');
      for (let i = 0; i < rwAuxBands(); i++) {
        const p = [[800, 720], [560, 840], [1080, 820]][i];
        const sq = spawnTeshBand(p[0], p[1], { n: 5, sling: i === 1, name: i === 0 ? "Kaddo's spears" : i === 1 ? 'Tesh slingers' : 'Tesh spears', lead: i === 0 ? 'Kaddo' : undefined });
        allyGoal(sq, p[0], p[1], 'hold', 170); ms.tesh.push(sq);
      }
    }
    G.heal = { x: RW.WELL.x, y: RW.WELL.y + 60, r: 170 };
    exploreCircle(830, 990, 560);
  },
  start() { for (const l of this.lines.start) sayLine(l, 2); if (G.ms.tesh.length) for (const l of this.lines.startTesh) sayLine(l, 1); },
  update() {
    const ms = G.ms, k = rwWaveScale(), i0 = ms.waveI;
    runWaves(RW.CMD, 'rw', k.mul, k.b);
    // extras with the waves: pot-throwers from the second wave, a skitter pack some days, a chief on a spineback last
    if (ms.waveI > i0) {
      const w = ms.waveI;
      if (w >= 2) varrWave([[rr(300, 1300), -20]], 2 + Math.floor(w / 2), { gid: 'rwp' + w, mix: { pot: 1 }, target: RW.CMD, delay: 3 });
      if (w === 3 && (SAVE.day + (CTX.c.id || 0)) % 2 === 0) varrWave([[-20, rr(400, 900)]], 7, { gid: 'rwsk', mix: { skitter: 1 }, target: RW.CMD, threat: false, ex: { alert: true }, breakAt: 0 });
      if (w === RW_WAVES.length && (rwLv('walls') || SAVE.day - (dsD().flags.base_day || 0) >= 5)) varrWave([[rr(500, 1100), -20]], 1, { gid: 'rwrider', mix: { spine: 1 }, target: RW.CMD, threat: false, force: false, ex: { rider: true }, delay: 6 });
    }
    if (G.t >= RW_HOLD && ms.waveI >= ms.waves.length) endGame(true);
  },
  onHit(e) {
    const ms = G.ms;
    if (e === ms.cmd && G.t - ms.cmdHitT > 15) { ms.cmdHitT = G.t; sayKey('cmdHit', {}, 2); }
    if (e.kind === 'wall' && e.team === 'p' && G.t - ms.wallT > 25) { ms.wallT = G.t; sayKey('wallHit', {}, 1); }
  },
  onWallDown(e) { if (e.team === 'p') sayKey('breach', { DIR: compass(Math.atan2(e.y - 1000, e.x - 800)) }, 3); },
  onStructLost(e) { if (e.kind === 'bld') sayKey('bldLost', { BLD: e.name }, 2); else if (e.kind === 'turret') sayKey('turretLost', {}, 1); },
  marker: () => null,
  sub() { const c = G.ms.cmd; return { f: Math.max(0, c.hp) / c.maxHp, txt: `command post ${Math.ceil(Math.max(0, c.hp) / c.maxHp * 100)}% · ${fmt(Math.max(0, RW_HOLD - G.t))} left` }; },
  fail: () => G.ms.cmd.dead,
  ledger() {
    let rep = 0, wall = 0;
    for (const b of G.ms.blds) rep += b.dead ? 22000 : Math.round((1 - b.hp / b.maxHp) * 18000);
    for (const rg of G.rings) if (rg.team === 'p') for (const s of rg.segs) if (!s.buried) wall += s.dead ? WALL_REPAIR[s.style] || 0 : Math.round((1 - s.hp / s.maxHp) * (WALL_REPAIR[s.style] || 0) * 0.5);
    return [['Bounty', G.kills * rwBounty()], ['Building repairs', -rep], ['Wall repairs', -wall]];
  },
  scout: () => [],
};
dsReg('d_def', { title: 'Hold Redwell', client: 'ember', type: 'DEFEND', tier: 2, threat: true,
  blurb: () => `A Varr war band is coming for Redwell Station${rwLv('walls') ? '' : ', and there is no wall yet'}. ${dsVassal() && dsTesh().aux ? 'The Tesh will stand with us. ' : ''}Hold the command post, or send a detachment.`,
  pay: () => `${money(rwBounty())} a kill, repairs off the top`, locked: () => dsFounded() ? '' : 'Found Redwell first',
  expire: rwExpire,
  onLose: () => { rwLostHit = rwDamage(1); },
  result: win => win ? { t: 'Redwell held. The Varr went back over the dunes.', k: 'good' } : { t: `The Varr broke into Redwell and burned ${rwLostHit.length ? joinList(rwLostHit) : 'the stores'} before the lander came back.`, k: 'bad' } });

// ---------- detachments at Redwell (V29) ----------
// strength: the units sent, plus Redwell's wall and guns and the Tesh auxiliaries; threat like the main base's, scaled
// by Redwell's own wave scaling. Bands and Records as everywhere else.
const _rwDispStrength = dispStrength;
dispStrength = function (c, sel) {
  if (!c || c.kind !== 'd_def') return _rwDispStrength(c, sel);
  const sm = dispSquadMul(), parts = { walker: 0, squads: 0, ponies: 0, vehicles: 0, turrets: 0, tesh: 0 };
  if (sel.walker) parts.walker = dispWalkerVal(sel.walker);
  for (const k of sel.squads) { const s = SAVE.squads.find(x => x.key === k); parts.squads += (DISP_SQUAD[s.type] || 1) * sm; }
  for (const k of sel.ponies) { const p = SAVE.ponies.find(x => x.key === k); parts.ponies += 0.9 * repairCond(p) * (1 + 0.08 * up('plating')); }
  if (sel.veh) parts.vehicles = (DISP_VEH[sel.veh] || 2) * repairCond(SAVE.vehicles[sel.veh]);
  parts.turrets = [0, 2.5, 5][rwLv('walls')] + [0, 1.6, 3, 4][rwLv('turrets')];
  parts.tesh = window.DS_CAMP && window.DS_CAMP.auxStrength ? window.DS_CAMP.auxStrength() : dsVassal() ? 1.5 * Math.min(3, dsTesh().aux || 0) : 0;
  return { total: Object.values(parts).reduce((a, b) => a + b, 0), parts };
};
const _rwDispThreat = dispThreat;
dispThreat = function (c) {
  if (!c || c.kind !== 'd_def') return _rwDispThreat(c);
  const tm = 1 + 0.5 * (threatNow() - 1);
  return 6.2 * tm * rwWaveScale().mul * (dsD().flags.vashkar ? 0.8 : 1);
};
const _rwDispatchText = dispatchText;
dispatchText = function (c, sel) {
  if (!c || c.kind !== 'd_def' || dispEmpty(sel)) return _rwDispatchText(c, sel);
  const r = dispStrength(c, sel).total / dispThreat(c), b = dispBand(r);
  const t = { none: 'Expect no losses.', one: 'Expect a man lost at most.', few: r < 0.6 ? 'Expect two men lost.' : 'Expect a man or two lost.', wreck: 'Risky: expect losses, and the Varr will burn something.', fall: 'Too few: the Varr will get into the station.' }[b];
  return `${t} It settles now and the day goes on.`;
};
const _rwDispatchResolve = dispatchResolve;
dispatchResolve = function (c, sel) {
  if (!c || c.kind !== 'd_def') return _rwDispatchResolve(c, sel);
  fleetInit();
  const S = dispStrength(c, sel), T = dispThreat(c);
  const r = S.total / T * (0.9 + 0.2 * Math.random()), band = dispBand(r), bi = ['none', 'one', 'few', 'wreck', 'fall'].indexOf(band);
  const lost = band === 'none' ? 0 : band === 'one' ? (Math.random() < 0.5 ? 0 : 1) : band === 'few' ? (r < 0.6 ? 2 : 1) : band === 'wreck' ? 2 + (Math.random() < 0.5 ? 1 : 0) : 3 + Math.floor(Math.random() * 3);
  const names = shuffle(NAMES), fallen = [], per = {};
  for (let i = 0; i < Math.min(lost, sel.squads.length * 3); i++) {
    const open = sel.squads.filter(k => (per[k] || 0) < 3); if (!open.length) break;
    const k = pick(open); per[k] = (per[k] || 0) + 1; fallen.push({ n: names[i % names.length], sq: poolOf(k).name });
  }
  const dmg = [[0, 0.06], [0.05, 0.15], [0.15, 0.35], [0.3, 0.55], [0.5, 0.85]][bi], roll = () => dmg[0] + (dmg[1] - dmg[0]) * Math.random();
  const notes = [], note = (name, days, rec, how) => { if (days === 7) notes.push(`${name} was ${how} and is in the shop for a week, until day ${rec.ready}.`); else if (days) notes.push(`${name} is in the shop for ${daysText(days)}. It can still deploy before then, with less hull.`); };
  let mechRep = 0, vehRep = 0, ponyRep = 0, hull = null;
  const hm = (B_('hangar') >= 2 ? 0.5 : 1) * (1 - [0, 0.25, 0.4][rwLv('hangar')]);
  if (sel.walker) { const w = SAVE.walkers[sel.walker], f0 = repairCond(w), knocked = bi >= 4 && Math.random() < 0.35, f = knocked ? 0 : clamp(f0 - roll(), 0.05, 1); hull = f; mechRep = Math.round((Math.max(0, f0 - f) * 50000 + (knocked ? 15000 : 0)) * hm / 100) * 100; note(WALKERS[sel.walker].name, sendToShop(w, f, knocked), w, 'knocked down'); }
  if (sel.veh) { const v = SAVE.vehicles[sel.veh], f0 = repairCond(v), f = clamp(f0 - roll(), 0.05, 1); vehRep = Math.round(Math.max(0, f0 - f) * 400 * (rwLv('hangar') >= 2 ? 0.6 : 1)) * 100; note(VEHICLES[sel.veh].name, sendToShop(v, f, false), v, 'wrecked'); }
  for (const k of sel.ponies) { const p = SAVE.ponies.find(x => x.key === k), f0 = repairCond(p), f = clamp(f0 - roll(), 0.05, 1); ponyRep += Math.round(Math.max(0, f0 - f) * 150) * 100; note(k === 'PONY2' ? 'Pony 2' : 'Pony 1', sendToShop(p, f, false), p, 'destroyed'); }
  const day = SAVE.day;
  if (sel.walker) SAVE.walkers[sel.walker].outDay = day;
  if (sel.veh) SAVE.vehicles[sel.veh].outDay = day;
  for (const k of sel.squads) SAVE.squads.find(s => s.key === k).outDay = day;
  for (const k of sel.ponies) SAVE.ponies.find(p => p.key === k).outDay = day;
  const tm = 1 + 0.5 * (threatNow() - 1), held = bi <= 2;
  const kills = Math.round(120 * rwWaveScale().mul * tm * [0.9, 0.9, 0.85, 0.6, 0.35][bi] * (0.9 + 0.2 * Math.random()));
  const aux = rwAuxBands(), teshLost = aux ? [0, 0, 1, 2, 4][bi] + (bi >= 2 && Math.random() < 0.5 ? 1 : 0) : 0;
  if (teshLost) dsTesh().lost = (dsTesh().lost || 0) + teshLost;
  let out;
  const tl = teshLost ? ` The Tesh lost ${teshLost} warrior${teshLost > 1 ? 's' : ''}.` : aux ? ' The Tesh held the gate beside them.' : '';
  if (held) out = { t: 'Redwell held. The Varr went back over the dunes.' + tl, k: 'good' };
  else if (band === 'wreck') { const hit = rwDamage(1); out = { t: `Redwell held, just. The Varr burned ${hit.length ? joinList(hit) : 'the stores'} before they were driven off.` + tl, k: 'warn' }; }
  else { const hit = rwDamage(2); out = { t: `The Varr got into Redwell for a night and burned ${hit.length ? joinList(hit) : 'the stores'}. Quell held the command post with the crew.` + tl, k: 'bad' }; }
  const dep = 1 - [0, 0.25, 0.4][rwLv('depot')];
  const ammo = Math.round(((sel.walker ? 3000 : 0) + sel.squads.length * 600 + (sel.veh ? 1500 : 0) + sel.ponies.length * 800) * dep);
  const lines = [['Bounty, half rate', Math.round(kills * rwBounty() * 0.5)], ['Ammunition', -ammo], ['Death benefits', -Math.round(fallen.length * 12000 * (B_('med') ? 0.5 : 1))]];
  if (mechRep) lines.push(['Mech repairs', -mechRep]);
  if (vehRep) lines.push(['Vehicle repairs', -vehRep]);
  if (ponyRep) lines.push(['Pony repairs', -ponyRep]);
  if (band === 'wreck') lines.push(['Redwell repairs', -20000]); else if (band === 'fall') lines.push(['Redwell repairs', -45000]);
  const net = lines.reduce((a, l) => a + l[1], 0);
  SAVE.credits += net;
  SAVE.contracts = SAVE.contracts.filter(x => x.id !== c.id);
  SAVE.stats.runs++; if (held || band === 'wreck') SAVE.stats.wins++; SAVE.stats.kills += kills;
  try {
    const R = recStats(), title = 'Redwell (detachment)';
    const fam = R.fam[recFamOf('d_def')] || (R.fam[recFamOf('d_def')] = { won: 0, lost: 0, aborted: 0 });
    if (held || band === 'wreck') fam.won++; else { fam.lost++; R.lost++; }
    let left = kills; [['spear', 0.62], ['archer', 0.28], ['pot', 0.1]].forEach(([kd, f], i, a) => { const n = i === a.length - 1 ? left : Math.round(kills * f); left -= n; if (n > 0) recAdd(R.kn, kd, n); });
    const P = S.parts, sum = S.total || 1; let lb = kills;
    [['walker', P.walker], ['squads', P.squads], ['vehicles', P.vehicles], ['ponies', P.ponies], ['turrets', P.turrets + P.tesh]].forEach(([k, v], i, a) => { const n = i === a.length - 1 ? lb : Math.round(kills * v / sum); lb -= n; if (n > 0) recAdd(R.by, k, n); });
    for (const f of fallen) R.fallen.push({ n: f.n, sq: f.sq, m: title, d: SAVE.day });
    for (const [, v] of lines) if (v > 0) R.earned += v; else R.costs -= v;
    if (sel.walker) recAdd(R.outings, sel.walker);
    R.disp = (R.disp || 0) + 1; R.lastCr = SAVE.credits;
  } catch (err) { console.warn('records', err); }
  writeSave();
  return { c, site: { name: 'Redwell Station' }, sel, band, held, kills, fallen, men: sel.squads.length * 4, hull, lines, net, out, notes, jk: false };
};

// ---------- walk the station ----------
const RW_WALK = [[800, 720], [700, 900], [900, 900], [560, 860], [1040, 860], [800, 1150], [640, 1120], [960, 1180], [520, 1060], [1120, 1000], [800, 990]];
MISSIONS.rtour = {
  id: 'rtour', type: 'Free roam', desert: true, redwell: true, noHeat: true, noAux: true,
  title: () => 'Redwell Station',
  lede: () => '',
  objectives: () => ['Free roam. Pause to leave.'],
  vars: () => ({}),
  lines: {
    start: [['QUELL', 'Welcome to Redwell. Mind the water lines, they are older than you are.'], ['MULE', 'Sand in the knees already. Lovely.']],
    ambient: [['QUELL', 'Pump pressure is steady. Somebody tell the Tesh the price has not changed.'], ['QUELL', 'Whoever left the hangar door open, the sand thanks you.'], ['MULE', 'Hot enough to fry an egg on my hull. Do not try it.'], ['ALPHA', 'You can see forever from the bluff. It is all orange.']],
  },
  map: () => rwSpec('base'),
  edgeAt: rwEdgeAt,
  setup() {
    G.tour = true; G.noFog = true;
    const ms = G.ms = { workers: [], patrolT: 2, pts: RW_WALK.map(p => p.slice()) };
    const R = buildRedwell(); ms.blds = R.blds;
    const wb = rwWalkerBay(); spawnMech(wb.x, wb.y, wb.face);
    spawnSquads(CTX.team, 0, 0, -Math.PI / 2, CTX.team.map((_, i) => RW_POSTS[i % RW_POSTS.length]));
    const wpos = [[760, 1210], [870, 1110], [704, 1170], [600, 1240], [1000, 820], [560, 1030], [980, 1140], [880, 760]].filter(([x, y]) => rwLv('cmd') >= 2 || hyp(x - 600, y - 1240) > 30);
    wpos.forEach(([x, y], i) => ms.workers.push(add({ team: 'p', kind: 'crew', name: 'Worker', x: x + rr(-14, 14), y: y + rr(-14, 14), r: 6, hp: 35, maxHp: 35, face: rr(0, 6), sight: 0, post: { x, y }, work: rr(0, 3), civ: i % 3 === 2 })));
    dsAllyVoice('TESH');
    if (rwTeshStall()) { const sq = spawnTeshBand(RW.STALL.x - 6, RW.STALL.y + 26, { n: 2, name: 'Water traders', lead: 'Oro', sling: true }); allyGoal(sq, RW.STALL.x - 6, RW.STALL.y + 26, 'hold', 12); }
    if (rwAuxBands() > 0) { const sq = spawnTeshBand(760, 712, { n: 5, name: "Kaddo's spears", lead: 'Kaddo' }); allyGoal(sq, 760, 712, 'hold', 30); }
    G.heal = null;
  },
  start() { for (const l of this.lines.start) sayLine(l, 1); },
  update(dt) {
    const ms = G.ms;
    if ((ms.patrolT -= dt) <= 0) { ms.patrolT = rr(9, 15); for (const sq of G.squads) if (!G.sel.has(sq) && !(G.mode === 'pilot' && G.follow)) { const p = pick(ms.pts); sq.order = { type: 'hold', x: p[0] + rr(-30, 30), y: p[1] + rr(-30, 30) }; } }
    for (const w of ms.workers) if (!w.dead && hyp(w.post.x - w.x, w.post.y - w.y) < 10 && Math.random() < dt * 0.2) { const p = pick(ms.pts); w.post = { x: p[0] + rr(-40, 40), y: p[1] + rr(-40, 40) }; }
    if (rwLv('well') && Math.random() < dt * 0.8) smoke(RW.WELL.x + 30, RW.WELL.y - 32, 4, 12, '220,214,200');
  },
  marker: () => null, sub: () => null, fail: () => false, ledger: () => [], scout: () => [],
};
function startRwTour() {
  ov.innerHTML = '<div class="loading">Flying out to Redwell…</div>'; ov.hidden = false;
  CTX = { c: { kind: 'rtour', id: 0 }, site: null, st: null, team: SAVE.squads.slice(0, 4), walker: defaultWalker() || 'mule' };
  setTimeout(() => {
    newGame(MISSIONS.rtour);
    $('#hq').hidden = true; $('#hud-top').hidden = false; setModeDom('cmd'); resize();
    el.title.textContent = M.title();
    buildCards(); measure(); G.state = 'play'; ov.hidden = true;
    banner('Free roam', M.title()); M.start(); updateHUD();
  }, 40);
}
