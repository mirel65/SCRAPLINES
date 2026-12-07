// ================= V31 missions B: Kiln Flats (d_claim) and Hold Kiln Flats (d_cdef) =================
// Kiln Flats is a crusted pan between two red mesas where emberite vents break the ground. The Varr keep a war camp
// behind a bone palisade on the north side and drive spinebacks to graze the flats. d_claim takes it: cross the flats,
// break the camp, hold the vents while Redwell's crew sets the first rig (desert.claim = 1). d_cdef is the repeatable
// defence once the rig runs (an attack roll each morning; ignored = the rig is wrecked, desert.claim = 2), and it
// takes V29 detachments.
SPEAKERS.DUSA = { tag: 'DUSA', c: '#d4a66a' };     // Ilse Dusa, the Kiln Flats rig foreman
const KF = { DZ: { x: 860, y: 2170 }, L: { x: 990, y: 2240 }, V: { x: 905, y: 1062 }, CAMP: { x: 900, y: 600 }, R: 225, LZ: { x: 1110, y: 1230 } };
const KF_MESA = [dsMesaPoly(250, 1350, 190, 260, 4101, 16, 0.22), dsMesaPoly(1570, 880, 200, 290, 4103, 18, 0.2), dsMesaPoly(1340, 1830, 110, 90, 4107, 12, 0.25)];
const KF_VENTS = [
  [[740, 1010], [790, 1050], [850, 1040], [900, 1075], [950, 1070]],
  [[960, 1120], [1010, 1095], [1060, 1120], [1100, 1100]],
  [[800, 1150], [850, 1170], [880, 1220], [930, 1240]],
  [[940, 990], [985, 960], [1030, 975]],
  [[700, 1120], [730, 1160], [760, 1170]],
];
const KF_TENTS = [[-110, -60, 0.3], [90, -90, -0.4], [120, 40, 1.1], [-120, 50, -1.2], [-20, -130, 0.2], [30, 120, 0.8]];
const KF_TURRETS = [[770, 960], [1045, 950]];
const KF_ROAD = [[860, 2120], [850, 1900], [880, 1650], [870, 1420], [895, 1200]];
// the map: mode 'claim' (the Varr camp stands, the vents are raw) or 'cdef' (the camp is a burnt ring, the rig runs)
function kfSpec(mode) {
  const C = KF.CAMP, cdef = mode === 'cdef';
  return desertSpec({ w: 1800, h: 2400, seed: 31401 + (CTX.c.id % 3), mesas: KF_MESA, dunes: 0.9, wind: 0.3,
    wadis: [{ pts: [[440, 1520], [600, 1610], [760, 1710], [880, 1860]], w: 34 }],
    soft: [[620, 1820, 120], [1180, 1520, 110], [560, 760, 100]],
    clear: [[KF.DZ.x, KF.DZ.y, 220, 'pan'], [KF.V.x, KF.V.y + 40, 260, 'quarry'], [C.x, C.y, 250, 'camp'], [KF.LZ.x, KF.LZ.y, 90, 'pan']],
    roads: cdef ? [{ pts: KF_ROAD, w: 30 }] : [], trails: cdef ? [] : [KF_ROAD.slice(), [[C.x, C.y + 230], [905, 900]]],
    obst: [[KF.L.x, KF.L.y, 50], ...(cdef ? [[1150, 1040, 22], [655, 1080, 16]] : [])], block: [[KF.L.x, KF.L.y, 40]],
    covers: cdef ? sandbagCovers(KF.V, 165, [-90, -140, -40, 180, 0, 115]).map(s => ({ x: s.x, y: s.y, r: s.r })) : [],
    thorns: 8, scrub: 12, bones: 6,
    noTree: (x, y, r) => hyp(x - C.x, y - C.y) < 280 + r || hyp(x - KF.V.x, y - KF.V.y) < 300 + r,
    noDune: (x, y) => hyp(x - KF.V.x, y - KF.V.y) < 320,
    mawNo: (x, y) => cdef && hyp(x - KF.V.x, y - KF.V.y) < 260,
    paint: (g, rnd) => {
      paintDZ(g, KF.DZ, KF.L, 'DZ-K1', -0.35);
      mbPaintVents(g, KF_VENTS, rnd);
      if (!cdef) {
        for (const [dx, dy, a] of KF_TENTS) dsTent(g, C.x + dx, C.y + dy, a, ['#7a5c3c', '#6e4e34', '#84603e'][Math.abs(dx) % 3], 15);
        drawFirePit(g, C.x, C.y, 10); drawFirePit(g, C.x + 60, C.y + 150, 7);
        // drying racks of hide and a bone pile by the gate
        for (const [x, y, a] of [[C.x - 60, C.y + 170, 0.2], [C.x + 150, C.y - 20, 1.4]]) { g.save(); g.translate(x, y); g.rotate(a); g.strokeStyle = '#d8ccb4'; g.lineWidth = 2; g.beginPath(); g.moveTo(-14, 0); g.lineTo(14, 0); g.stroke(); g.fillStyle = '#7a5a3a'; g.fillRect(-12, 1, 10, 9); g.fillStyle = '#6a4a2e'; g.fillRect(2, 1, 10, 8); g.restore(); }
        dsBones(g, C.x + 60, C.y + 240, 1.2, 0.4, rnd); dsBones(g, 1240, 1500, 1, 2.1, rnd);
      } else {
        // the burnt ring of the old camp, cut up for firewood
        g.strokeStyle = 'rgba(30,20,14,.5)'; g.lineWidth = 10; g.setLineDash([18, 22]); g.beginPath(); g.arc(C.x, C.y, KF.R, 0, TAU); g.stroke(); g.setLineDash([]);
        for (let i = 0; i < 14; i++) { const a = rnd() * TAU, r = KF.R + rr(-8, 8); g.fillStyle = 'rgba(20,14,10,.55)'; g.beginPath(); g.ellipse(C.x + Math.cos(a) * r, C.y + Math.sin(a) * r, 14, 6, a, 0, TAU); g.fill(); g.strokeStyle = '#cfc3aa'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(C.x + Math.cos(a) * r - 6, C.y + Math.sin(a) * r); g.lineTo(C.x + Math.cos(a) * r + 7, C.y + Math.sin(a) * r + 3); g.stroke(); }
        // the claim: sandbag nests, a crew container, a floodlight mast, the claim board, a fuel bladder
        for (const s of sandbagCovers(KF.V, 165, [-90, -140, -40, 180, 0, 115])) drawSandbagArc(g, KF.V, s.a, 165);
        g.save(); g.translate(1150, 1040); g.rotate(0.15); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(-20, -9, 46, 24); g.fillStyle = '#8a5a34'; g.fillRect(-23, -12, 46, 24); g.fillStyle = 'rgba(0,0,0,.18)'; for (let x = -20; x < 22; x += 5) g.fillRect(x, -12, 2, 24); g.fillStyle = '#2a1a10'; g.font = '7px "Saira Stencil One", Impact, sans-serif'; g.textAlign = 'center'; g.fillText('REDWELL', 0, 3); g.restore();
        g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.arc(658, 1084, 9, 0, TAU); g.fill(); g.fillStyle = '#3a3a36'; g.beginPath(); g.arc(655, 1080, 7, 0, TAU); g.fill(); g.fillStyle = '#e8e0b0'; g.beginPath(); g.arc(655, 1080, 3, 0, TAU); g.fill();
        g.fillStyle = 'rgba(40,40,40,.5)'; g.beginPath(); g.ellipse(1000, 1210, 22, 13, 0.2, 0, TAU); g.fill(); g.fillStyle = '#3e3e36'; g.beginPath(); g.ellipse(998, 1207, 20, 11, 0.2, 0, TAU); g.fill();
        mbSign(g, 840, 1290, 'KILN FLATS', 'CLAIM KF-1 · REDWELL', '#c9a06a');
        dsBones(g, C.x - 30, C.y + 40, 1, 0.9, rnd);
      }
      mbSign(g, 760, 1960, cdef ? 'KF-1 ↑ 900 M' : 'SURVEY · KF', cdef ? 'HAUL ROAD' : 'EMBERITE SHOWS N', '#c9a06a');
    } });
}
function kfEdge(d) {
  return d === 'N' ? { x: rr(620, 1180), y: -24, h: true } : d === 'E' ? { x: 1824, y: rr(1240, 1560), h: false } : d === 'W' ? { x: -24, y: rr(720, 1020), h: false } : { x: rr(700, 1100), y: 2424, h: true };
}
const kfLeft = gid => G.ents.filter(e => e.team === 'n' && !e.dead && !e.flee && !e.perch && e.group === gid).length + G.spawnQ.filter(q => q.gid === gid).length;

// ---------- d_claim: Kiln Flats ----------
MISSIONS.d_claim = {
  id: 'd_claim', type: 'Claim', desert: true, P: { DZ: KF.DZ },
  title: () => 'Kiln Flats',
  lede: () => 'Emberite vents break the ground on Kiln Flats, between two red mesas. The Varr keep a war camp behind a bone palisade on the north side and graze spinebacks on the flats. Cross the flats, break the camp, then hold the vents while Redwell\'s crew sets the first rig.',
  objectives: () => ['Cross the flats to the vents', 'Break the Varr camp', 'Hold the vents while the crew sets the rig'],
  vars: () => ({}),
  lines: {
    start: [['QUELL', 'Kiln Flats. The red cracks are the vents; that is the money. The Varr camp is north of them, behind bones and hide.'], ['QUELL', 'Spinebacks graze the flats. Leave them be if you can. They do not stay polite.']],
    o1: [['{S}', 'Vents are ours. The ground is warm through my boots.'], ['QUELL', 'Good. Now the camp. As long as it stands, no crew of mine sets foot out there.']],
    o2: [['{S}', 'Camp is broken. They are running north.'], ['QUELL', 'Crew is lifting now. Plant the beacon on the main vent and keep them off it.']],
    holdStart: [['DUSA', 'Dusa, rig crew. We are down by the vents. Ninety seconds and the first rig is turning.'], ['QUELL', 'Beacon is live. Hold the vents.']],
    holdWave: [['{S}', 'Varr from the {DIR}! A lot of them!'], ['DUSA', 'Movement {DIR}. They want their flats back.'], ['{S}', 'Horns {DIR}. Here they come.']],
    holdLast: [['QUELL', 'That is the big one. Everything they have left.'], ['{S}', 'Here comes the whole tribe!']],
    postHit: [['DUSA', 'They are on the beacon! Get them off!'], ['DUSA', 'Something is chopping at my beacon!']],
    postLow: [['DUSA', 'Beacon is failing! I cannot set a rig on a dead beacon!']],
    win: [['DUSA', 'Rig is turning. Kiln Flats is Redwell ground.'], ['QUELL', 'Well done. The first loads go out tomorrow.']],
    lose: [['QUELL', 'Pull out. Back to the lander. We try the flats another day.']],
  },
  map: () => kfSpec('claim'),
  edgeAt: d => kfEdge(d),
  setup() {
    const ms = G.ms = { beacon: 0, crew: [], tilt: null };
    opsStart(KF.DZ);
    dsAllyVoice('KADDO');
    const C = KF.CAMP, V = KF.V;
    addRing({ cx: C.x, cy: C.y, R: KF.R, team: 'n', style: 'bone', gates: [Math.PI / 2, -Math.PI / 2] });
    for (const a of [Math.PI / 2 - 0.34, Math.PI / 2 + 0.34]) dsTower(C.x + Math.cos(a) * (KF.R + 6), C.y + Math.sin(a) * (KF.R + 6), 'camp');
    varrGroup('vents', { breakAt: 0.35, label: 'pickets' }, [['spear', V.x - 50, V.y + 40], ['spear', V.x + 40, V.y + 60], ['spear', V.x + 90, V.y - 10], ['archer', V.x - 90, V.y - 30], ['archer', V.x + 20, V.y - 70], ['pot', V.x - 10, V.y + 10]]);
    varrGroup('camp', { breakAt: 0.3, drums: true, label: 'war camp', mul: 1.4 }, [['spear', C.x - 60, C.y + 20], ['spear', C.x + 60, C.y + 30], ['spear', C.x, C.y + 90], ['spear', C.x - 110, C.y - 20], ['spear', C.x + 120, C.y - 10], ['spear', C.x - 30, C.y - 70],
      ['archer', C.x - 90, C.y - 80], ['archer', C.x + 100, C.y - 70], ['archer', C.x + 20, C.y - 150], ['pot', C.x - 40, C.y + 140], ['pot', C.x + 50, C.y - 120], ['spine', C.x + 10, C.y - 20, { rider: true }]]);
    group('herd', { breakAt: 0, label: 'spinebacks' }, [['spine', 600, 1440, { wild: true, route: [[600, 1440], [520, 1620], [700, 1560]], ri: 0, rdir: 1 }], ['spine', 1230, 1380, { wild: true, route: [[1230, 1380], [1320, 1560], [1120, 1600]], ri: 0, rdir: 1 }]]);
    finalizeGroups();
  },
  start() { for (const l of this.lines.start) sayLine(l, 2); },
  auxAt: () => ({ x: KF.DZ.x, y: KF.DZ.y - 140 }),
  // Tesh auxiliaries (camp fork): the vents, then the camp, then the rig site
  auxGoal: () => G.obj === 0 ? { x: KF.V.x, y: KF.V.y + 90, mode: 'push', r: 90 } : G.obj === 1 ? { x: KF.CAMP.x, y: KF.CAMP.y + 160, mode: 'push', r: 90 } : { x: KF.V.x, y: KF.V.y + 70, mode: 'hold', r: 110 },
  update(dt) {
    const ms = G.ms;
    for (const c of ms.crew) if (!c.dead) c.work += dt;
    if (G.obj === 0 && anyUnitNear(KF.V, 170) && kfLeft('vents') <= 2) completeObj();
    if (G.obj === 1 && kfLeft('camp') <= 3) completeObj();
    if (G.obj === 2) holdStep();
  },
  onObj(i) {
    sayKey('o' + i, {}, 2);
    if (i === 2) {
      const ms = G.ms;
      holdBegin({ x: KF.V.x, y: KF.V.y }, { T: 90, label: 'RIG SITE', hp: 1100, waves: [{ at: 8, s: 5, a: 3, dirs: ['N'] }, { at: 36, s: 6, a: 3, b: 1, dirs: ['E', 'W'] }, { at: 64, s: 8, a: 4, b: 1, dirs: ['N', 'E'] }] });
      ms.tilt = { x: KF.LZ.x, y: KF.LZ.y, a: -2.6, h: 1, t0: G.t };
      ms.crew = spawnCrew(['Dusa', 'Pike', 'Amar'], KF.LZ.x - 30, KF.LZ.y - 30);
      ms.crew.forEach((c, k) => { c.post = { x: KF.V.x + [-30, 34, 6][k], y: KF.V.y + [30, 26, 46][k] }; c.col = '#b8834a'; });
    }
  },
  onHit(e) { holdHit(e); },
  marker() {
    if (G.obj === 0) return { x: KF.V.x, y: KF.V.y, r: 150, label: 'EMBERITE VENTS' };
    if (G.obj === 1) return { x: KF.CAMP.x, y: KF.CAMP.y, r: 200, label: 'VARR CAMP' };
    if (G.obj === 2 && G.ms.hold) return holdMarker();
    return null;
  },
  sub() {
    if (G.obj === 0) { const n = kfLeft('vents'); return { f: n ? 0.3 : 1, txt: n ? `${n} Varr at the vents` : 'vents clear' }; }
    if (G.obj === 1) { const n = kfLeft('camp'), n0 = Math.max(1, G.groups.camp.n0); return { f: clamp(1 - n / n0, 0, 1), txt: `${n} in the camp` }; }
    if (G.obj === 2 && G.ms.hold) return holdSub();
    return null;
  },
  drawExtra() {
    mbDrawVents(KF_VENTS, 1);
    const ms = G.ms, tl = ms.tilt;
    if (tl) { const k = clamp((G.t - tl.t0) / 6, 0, 1); tl.h = 1 - k; mbDrawTilt(tl.x, tl.y, tl.a, tl.h, G.t, false); }
  },
  fail: () => holdFail(),
  ledger() { const p = G.ms.post, rf = p ? Math.max(0, p.hp) / p.maxHp : 1; const out = [['Claim grant', 120000]]; if (rf < 1) out.push(['Beacon repairs', -Math.round((1 - rf) * 8000 / 100) * 100]); return out; },
  scout: () => [KF.V, KF.CAMP],
};
dsReg('d_claim', { title: 'Kiln Flats', client: 'ember', type: 'CLAIM', tier: 2,
  blurb: 'Emberite vents between two red mesas, held by a Varr war camp behind a bone palisade. Break the camp and hold the vents while our crew sets the first rig. Kiln Flats then ships emberite every night.',
  pay: '120,000 cr + the claim', req: dsAfter('d_landfall'),
  onWin: () => { dsD().claim = 1; dsD().flags.mB_claimDay = SAVE.day; },
  winT: 'Kiln Flats is ours. The first emberite rig is turning, and the claim ships every night from now on.',
  loseT: 'We could not hold the vents. Kiln Flats stays on the board.' });

// ---------- d_cdef: Hold Kiln Flats (repeatable) ----------
const CD_WAVES = [{ at: 10, n: 10, dirs: ['N'] }, { at: 55, n: 15, dirs: ['N', 'W'] }, { at: 105, n: 18, dirs: ['E', 'N'], spine: 1 }, { at: 155, n: 21, dirs: ['W', 'E'], spine: 1 }, { at: 200, n: 27, dirs: ['N', 'E', 'W'], spine: 2, rider: 1 }];
MISSIONS.d_cdef = {
  id: 'd_cdef', type: 'Defend', desert: true, P: { DZ: KF.V }, HOLD: 230,
  title: () => 'Hold Kiln Flats',
  lede: () => `The Varr are coming for the rig at Kiln Flats. Two turrets, sandbag nests and Dusa's crew. Keep the rig turning until the shift is out.${dsD().claim === 2 ? ' The rig was hit last time and is running patched.' : ''}`,
  objectives: () => ['Keep the emberite rig running until the shift ends'],
  vars: () => ({}),
  lines: {
    start: [['DUSA', 'Dusa at Kiln Flats. Horns to the north since dawn. Glad you came.'], ['QUELL', 'Hold the rig until the shift is out. Varr numbers, so dig in.']],
    wave: [['{S}', 'Varr from the {DIR}!'], ['DUSA', 'Movement {DIR}. Lots of veils.'], ['{S}', 'Horns {DIR}. Here they come.']],
    lastWave: [['DUSA', 'That is everything they have. Hold!']],
    depth1: [['DUSA', 'A third of the shift out. The hopper is filling nicely.']], depth2: [['DUSA', 'Two thirds. Keep them off my rig.']], depth3: [['DUSA', 'Almost there!']],
    rigHit: [['DUSA', 'They are on the rig! Get them off!'], ['DUSA', 'Something is hacking at the pump house!']],
    rigLow: [['DUSA', 'The rig is at half! I cannot keep it turning through this!']],
    turretLost: [['DUSA', 'Lost a turret. That side is open.']],
    win: [['DUSA', 'Shift is out. The rig is turning. Thank you.'], ['QUELL', 'Kiln Flats holds. Good work.']],
    lose: [['DUSA', 'The rig is gone! Everybody back!']],
  },
  map: () => kfSpec('cdef'),
  edgeAt: d => kfEdge(d),
  setup() {
    const ms = G.ms = { waveI: 0, depthSaid: 0, rigHitT: -99, rigLowSaid: false };
    const V = KF.V, damaged = dsD().claim === 2;
    ms.rig = addStruct({ kind: 'rig', inst: 'ember', x: V.x, y: V.y, r: 28, hp: damaged ? 1150 : 1600, maxHp: 1600, sight: 210, spin: 0, lv: 1 });
    for (const [x, y] of KF_TURRETS) addStruct({ kind: 'turret', x, y, r: 12, hp: 300, maxHp: 300, sight: 220, aim: -Math.PI / 2, cd: 0, think: rr(0, 0.3), target: null });
    ms.crew = spawnCrew(['Dusa', 'Pike', 'Amar'], V.x + 10, V.y + 60);
    ms.crew.forEach((c, k) => { c.col = '#b8834a'; c.post = { x: V.x + [-36, 40, 8][k], y: V.y + [34, 30, 54][k] }; });
    spawnMech(V.x, V.y - 120, -Math.PI / 2);
    spawnSquads(CTX.team, V.x, V.y + 110, -Math.PI / 2);
    G.heal = { x: V.x, y: V.y + 60, r: 200 };
    exploreCircle(V.x, V.y, 420);
    dsAllyVoice('KADDO');
  },
  start() { for (const l of this.lines.start) sayLine(l, 2); },
  auxAt: () => ({ x: KF.V.x, y: KF.V.y + 150 }),
  auxGoal: (sq, i) => ({ x: KF.V.x + [-120, 120, 0][i % 3], y: KF.V.y + [40, 40, 140][i % 3], mode: 'hold', r: 110 }),
  update(dt) {
    const ms = G.ms, W = CD_WAVES;
    for (const c of ms.crew) if (!c.dead) c.work += dt;
    if (ms.waveI < W.length && G.t >= W[ms.waveI].at) {
      const w = W[ms.waveI], pts = w.dirs.map(d => { const p = kfEdge(d); return [p.x, p.y]; });
      varrWave(pts, w.n, { gid: 'cd' + ms.waveI, target: KF.V, mix: { spear: 6, archer: 3, pot: 1.2, skitter: ms.waveI >= 1 ? 1 : 0 } });
      if (w.spine) varrWave(pts, w.spine, { gid: 'cds' + ms.waveI, target: KF.V, mix: { spine: 1 }, threat: false, delay: 3, ex: w.rider ? { rider: true } : null });
      ms.waveI++;
      if (ms.waveI === W.length) sayKey('lastWave', {}, 2); else sayKey('wave', { DIR: joinList([...new Set(w.dirs.map(d => DIR_NAME[d]))]) }, 2);
      sfx('vhorn');
    }
    const f = G.t / this.HOLD;
    if (ms.depthSaid < 3 && f > [0.33, 0.66, 0.91][ms.depthSaid]) { ms.depthSaid++; sayKey('depth' + ms.depthSaid, {}, 1); }
    if (G.t >= this.HOLD) endGame(true);
  },
  onHit(e) {
    const ms = G.ms; if (e !== ms.rig) return;
    if (G.t - ms.rigHitT > 15) { ms.rigHitT = G.t; sayKey('rigHit', {}, 2); }
    if (!ms.rigLowSaid && e.hp < e.maxHp * 0.5) { ms.rigLowSaid = true; sayKey('rigLow', {}, 3); }
  },
  onStructLost(e) { if (e.kind === 'turret') sayKey('turretLost', {}, 2); },
  marker: () => { const r = G.ms.rig; return { x: r.x, y: r.y, r: r.r + 34, label: 'EMBERITE RIG' }; },
  sub() { const f = clamp(G.t / this.HOLD, 0, 1); return { f, txt: `shift ${Math.floor(f * 100)}% · wave ${G.ms.waveI}/${CD_WAVES.length}` }; },
  drawExtra() { mbDrawVents(KF_VENTS, 2); },
  fail: () => G.ms.rig.dead,
  ledger() { const r = G.ms.rig, rf = Math.max(0, r.hp) / r.maxHp; const out = [['Bounty', G.kills * 1200]]; if (rf < 1) out.push(['Rig repairs', -Math.round((1 - rf) * 50000 / 100) * 100]); return out; },
  scout: () => [],
};
dsReg('d_cdef', { threat: true, title: 'Hold Kiln Flats', client: 'ember', type: 'DEFEND', tier: 2,
  blurb: c => `A Varr war band is coming for the emberite rig at Kiln Flats. Hold the rig until the shift is out, or send a detachment.${dsD().claim === 2 ? ' The rig is running patched after the last raid.' : ''}`,
  pay: 'Bounty 1,200 cr a kill',
  onWin: () => { dsD().claim = 1; },
  onLose: () => { if (dsD().claim) dsD().claim = 2; },
  winT: 'Kiln Flats held. The rig never stopped turning.',
  loseT: 'The Varr wrecked the rig at Kiln Flats. It runs at half until we hold the claim again.',
  expire(c, rep) {
    if (!dsD().claim) return;
    dsD().claim = 2;
    rep.events.push({ t: 'Nobody went to Kiln Flats. The Varr wrecked the rig; it runs at half until we hold the claim again.', k: 'bad' });
    rep.lines.push(['Kiln Flats rig damage', -15000]);
  } });

// ---------- the attack roll: from the morning after the claim, about 12% a day (halved after Vashkar Hold) ----------
const _mbAdvance = advanceDay;
advanceDay = function () {
  const rep = _mbAdvance();
  try {
    const D = dsD();
    if (D.claim > 0 && founded() && SAVE.day > (D.flags.mB_claimDay || D.done.d_claim || 0) && !SAVE.contracts.some(c => c.kind === 'd_cdef')) {
      const days = SAVE.day - (D.flags.mB_claimDay || D.done.d_claim || 0);
      const p = Math.min(0.16, 0.12 + 0.01 * Math.floor(days / 10)) * (D.flags.vashkar ? 0.5 : 1) * (D.claim === 2 ? 1.3 : 1);
      if (Math.random() < p) {
        SAVE.contracts.push({ id: nid(), kind: 'd_cdef', deadline: SAVE.day + 1 });
        rep.events.push({ t: 'Varr war bands are gathering near Kiln Flats. Hold the claim by tomorrow or the rig goes down.', k: 'bad' });
        writeSave();
      }
    }
  } catch (err) { console.warn('kiln roll', err); }
  return rep;
};

// ---------- V29 detachments for Hold Kiln Flats ----------
// strength: what went + the claim's two turrets and sandbag nests (1.5, x0.6 while patched) + 0.6 a Tesh auxiliary
// band (vassals). threat: a site's 3.6 x the Oskai level, x1.4 for Varr numbers, x0.8 after Vashkar Hold. Same bands
// as sites: a walker and two squads lose nobody, two squads lose a man or so, one squad loses one or two.
function mbDispUnits(sel) {
  const sm = dispSquadMul(), parts = { walker: 0, squads: 0, ponies: 0, vehicles: 0, turrets: 0 };
  if (sel.walker) parts.walker = dispWalkerVal(sel.walker);
  for (const k of sel.squads) { const s = SAVE.squads.find(x => x.key === k); parts.squads += (DISP_SQUAD[s.type] || 1) * sm; }
  for (const k of sel.ponies) { const p = SAVE.ponies.find(x => x.key === k); parts.ponies += 0.9 * repairCond(p) * (1 + 0.08 * up('plating')); }
  if (sel.veh) parts.vehicles = (DISP_VEH[sel.veh] || 2) * repairCond(SAVE.vehicles[sel.veh]);
  return parts;
}
const _mbDispStrength = dispStrength;
dispStrength = function (c, sel) {
  if (!c || c.kind !== 'd_cdef') return _mbDispStrength(c, sel);
  const parts = mbDispUnits(sel), T = dsTesh();
  parts.turrets = (0.6 * 2 + 0.3) * (dsD().claim === 2 ? 0.6 : 1);
  // Tesh auxiliaries hold the claim beside whoever went (the camp fork's figure when it is there)
  if (T.rel === 'vassal') parts.tesh = typeof window !== 'undefined' && window.DS_CAMP && window.DS_CAMP.auxStrength ? window.DS_CAMP.auxStrength() : 0.6 * (T.aux || 0);
  return { total: Object.values(parts).reduce((a, b) => a + b, 0), parts };
};
const _mbDispThreat = dispThreat;
dispThreat = function (c) {
  if (!c || c.kind !== 'd_cdef') return _mbDispThreat(c);
  const tm = 1 + 0.5 * (threatNow() - 1);
  return 3.6 * tm * 1.4 * (dsD().flags.vashkar ? 0.8 : 1);
};
const _mbDispatchText = dispatchText;
dispatchText = function (c, sel) {
  if (!c || c.kind !== 'd_cdef') return _mbDispatchText(c, sel);
  if (dispEmpty(sel)) return 'Pick who goes. It settles now and the day goes on.';
  const r = dispStrength(c, sel).total / dispThreat(c), b = dispBand(r);
  const t = { none: 'Expect no losses.', one: 'Expect a man lost at most.', few: r < 0.6 ? 'Expect two men lost.' : 'Expect a man or two lost.', wreck: 'Risky: expect losses, and the rig may be wrecked.', fall: 'Too few: the Varr will likely wreck the rig.' }[b];
  return `${t} It settles now and the day goes on.`;
};
const _mbDispatchResolve = dispatchResolve;
dispatchResolve = function (c, sel) {
  if (!c || c.kind !== 'd_cdef') return _mbDispatchResolve(c, sel);
  fleetInit();
  const S = dispStrength(c, sel), T = dispThreat(c), D = dsD();
  const r = S.total / T * (0.9 + 0.2 * Math.random()), band = dispBand(r), bi = ['none', 'one', 'few', 'wreck', 'fall'].indexOf(band);
  const lost = band === 'none' ? 0 : band === 'one' ? (Math.random() < 0.5 ? 0 : 1) : band === 'few' ? (r < 0.6 ? 2 : 1) : band === 'wreck' ? 2 + (Math.random() < 0.5 ? 1 : 0) : 3 + Math.floor(Math.random() * 3);
  const pool = sel.squads.map(k => ({ key: k })), names = shuffle(NAMES), fallen = [], per = {};
  for (let i = 0; i < Math.min(lost, pool.length * 3); i++) { const open = pool.filter(p => (per[p.key] || 0) < 3); if (!open.length) break; const p = pick(open); per[p.key] = (per[p.key] || 0) + 1; fallen.push({ n: names[i % names.length], sq: poolOf(p.key).name }); }
  const roll = () => { const [a, b] = [[0, 0.06], [0.05, 0.15], [0.15, 0.35], [0.3, 0.55], [0.5, 0.85]][bi]; return a + (b - a) * Math.random(); };
  const notes = [], note = (name, days, rec, how) => { if (days === 7) notes.push(`${name} was ${how} and is in the shop for a week, until day ${rec.ready}.`); else if (days) notes.push(`${name} is in the shop for ${daysText(days)}. It can still deploy before then, with less hull.`); };
  let mechRep = 0, vehRep = 0, ponyRep = 0, hull = null; const hm = B_('hangar') >= 2 ? 0.5 : 1;
  if (sel.walker) { const w = SAVE.walkers[sel.walker], f0 = repairCond(w), knocked = bi >= 4 && Math.random() < 0.35, f = knocked ? 0 : clamp(f0 - roll(), 0.05, 1); hull = f; mechRep = Math.round((Math.max(0, f0 - f) * 50000 + (knocked ? 15000 : 0)) * hm / 100) * 100; note(WALKERS[sel.walker].name, sendToShop(w, f, knocked), w, 'knocked down'); }
  if (sel.veh) { const v = SAVE.vehicles[sel.veh], f0 = repairCond(v), f = clamp(f0 - roll(), 0.05, 1); vehRep = Math.round(Math.max(0, f0 - f) * 400) * 100; note(VEHICLES[sel.veh].name, sendToShop(v, f, false), v, 'wrecked'); }
  for (const k of sel.ponies) { const p = SAVE.ponies.find(x => x.key === k), f0 = repairCond(p), f = clamp(f0 - roll(), 0.05, 1); ponyRep += Math.round(Math.max(0, f0 - f) * 150) * 100; note(k === 'PONY2' ? 'Pony 2' : 'Pony 1', sendToShop(p, f, false), p, 'destroyed'); }
  const day = SAVE.day;
  if (sel.walker) SAVE.walkers[sel.walker].outDay = day;
  if (sel.veh) SAVE.vehicles[sel.veh].outDay = day;
  for (const k of sel.squads) SAVE.squads.find(s => s.key === k).outDay = day;
  for (const k of sel.ponies) SAVE.ponies.find(p => p.key === k).outDay = day;
  const tm = 1 + 0.5 * (threatNow() - 1), held = bi <= 2;
  const kills = Math.round(75 * tm * [0.9, 0.9, 0.85, 0.6, 0.35][bi] * (0.9 + 0.2 * Math.random()));
  let out;
  if (held) { D.claim = 1; out = { t: 'Kiln Flats held. The Varr left their dead on the crust and went back over the dunes.', k: 'good' }; }
  else if (band === 'wreck') { D.claim = 2; out = { t: 'Kiln Flats held, just. The rig was wrecked in the fighting and runs at half until we hold the claim again.', k: 'warn' }; }
  else { D.claim = 2; out = { t: 'Kiln Flats fell. The Varr burned the pump house and drove the crew into the mesas. The rig runs at half until we hold the claim again.', k: 'bad' }; }
  const dep = B_('depot') ? 0.5 : 1;
  const ammo = Math.round(((sel.walker ? 3000 : 0) + sel.squads.length * 600 + (sel.veh ? 1500 : 0) + sel.ponies.length * 800) * dep);
  const lines = [['Bounty, half rate', Math.round(kills * 1200 * 0.5)], ['Ammunition', -ammo], ['Death benefits', -Math.round(fallen.length * 12000 * (B_('med') ? 0.5 : 1))]];
  if (mechRep) lines.push(['Mech repairs', -mechRep]);
  if (vehRep) lines.push(['Vehicle repairs', -vehRep]);
  if (ponyRep) lines.push(['Pony repairs', -ponyRep]);
  if (band === 'wreck' || band === 'fall') lines.push(['Rig repairs', band === 'fall' ? -30000 : -15000]);
  const net = lines.reduce((a, l) => a + l[1], 0);
  SAVE.credits += net;
  SAVE.contracts = SAVE.contracts.filter(x => x.id !== c.id);
  SAVE.stats.runs++; if (held || band === 'wreck') SAVE.stats.wins++; SAVE.stats.kills += kills;
  try {
    const R = recStats(), title = 'Kiln Flats (detachment)', fam = R.fam[recFamOf('defend')] || (R.fam[recFamOf('defend')] = { won: 0, lost: 0, aborted: 0 });
    if (held || band === 'wreck') fam.won++; else { fam.lost++; R.lost++; }
    const split = [['spear', 0.62], ['archer', 0.26], ['pot', 0.08], ['spine', 0.04]];
    let left = kills; split.forEach(([kd, f], i) => { const n = i === split.length - 1 ? left : Math.round(kills * f); left -= n; if (n > 0) recAdd(R.kn, kd, n); });
    const P = S.parts, sum = S.total || 1; let lb = kills;
    [['walker', P.walker], ['squads', P.squads], ['vehicles', P.vehicles], ['ponies', P.ponies], ['turrets', P.turrets + (P.tesh || 0)]].forEach(([k, v], i, a) => { const n = i === a.length - 1 ? lb : Math.round(kills * v / sum); lb -= n; if (n > 0) recAdd(R.by, k, n); });
    for (const f of fallen) R.fallen.push({ n: f.n, sq: f.sq, m: title, d: SAVE.day });
    for (const [, v] of lines) if (v > 0) R.earned += v; else R.costs -= v;
    if (sel.walker) recAdd(R.outings, sel.walker);
    R.disp = (R.disp || 0) + 1; R.lastCr = SAVE.credits;
  } catch (err) { console.warn('records', err); }
  writeSave();
  return { c, site: { name: 'Kiln Flats' }, sel, band, held, kills, fallen, men: sel.squads.length * 4, hull, lines, net, out, notes, jk: false };
};
