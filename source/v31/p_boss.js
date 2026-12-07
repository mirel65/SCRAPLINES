// ================= the Bulwark: a heavy Jackal walker with a long autocannon (enemy boss) =================
// Ilka Dorn, Vasko's second, pilots it out of the salvage yard in the old quarry. It fires its gun in bursts of four.
NAT.bulwark = { r: 22, hp: 2400, run: 16, walk: 12, dmg: 50, rate: 2 };
ARMOR.bulwark = { bullet: 0.45, kick: 0.5, blast: 0.3, melee: 0.7 };
PGUN.bulwark = { range: 260, dmg: 24, spread: 0.04, pellets: 1, speed: 1000, len: 11, w: 2.6, snd: 'turret', noise: 480, type: 'shell', rate: 0.42, burst: 4, pause: [1.8, 2.4] };
JACKAL_KINDS.add('bulwark');
SPEAKERS.DORN = { tag: 'DORN', c: '#e07a5a' };
function updBulwark(n, t, tp, nr, dt, de, ang, run) {
  const W = PGUN.bulwark, los = !CAVE || caveLine(n.x, n.y, t.x, t.y, 1);
  n.kickCd = (n.kickCd || 0) - dt; n.shotT = (n.shotT || 0) - dt; n.burst = n.burst || 0; n.gunCd = (n.gunCd ?? 1) - dt;
  n.aim = turnTo(n.aim ?? n.face, ang, 1.6 * dt); n.moving = false;
  if (t.kind === 'wall') { if (de > 10) { moveDir(n, tp.x, tp.y, run, dt, true, nr); n.moving = true; } else if (n.kickCd <= 0) { n.kickCd = NAT.bulwark.rate; damage(t, NAT.bulwark.dmg * 1.5, 'melee', n); sfx('thud', 1, n.x, n.y); G.shake = Math.min(4, G.shake + 2); } return; }
  if (de > W.range * 0.8 || !los) { moveDir(n, tp.x, tp.y, run, dt, true, nr); n.moving = true; }
  else if (de > 120) { moveDir(n, tp.x, tp.y, run * 0.5, dt, true, nr); n.moving = true; }
  if (n.moving && Math.random() < dt * 4) smoke(n.x - Math.cos(n.face) * 20, n.y - Math.sin(n.face) * 20, 4, 14, '40,41,38');
  if (de < 30 && n.kickCd <= 0) { n.kickCd = NAT.bulwark.rate; damage(t, NAT.bulwark.dmg, 'melee', n); sfx('thud', 1, n.x, n.y); G.shake = Math.min(3, G.shake + 1); }
  if (!los) return;
  if (n.gunCd <= 0 && n.shotT <= 0 && de < W.range && Math.abs(angDiff(n.aim, ang)) < 0.1) {
    n.shotT = W.rate; const ca = Math.cos(n.aim), sa = Math.sin(n.aim), mx = n.x + ca * 54 - sa * 8, my = n.y + sa * 54 + ca * 8;
    jackalFire(n, t, W, mx, my); fx({ type: 'flash', x: mx, y: my, r: 8, life: 0.05, layer: 1 }); n.reveal = 3;
    if (++n.burst >= W.burst) { n.burst = 0; n.gunCd = rr(W.pause[0], W.pause[1]); }
  }
}
function killBulwark(e) {
  e.dead = true; G.kills++;
  explode(e.x, e.y, 46, 0);
  for (let i = 0; i < 16; i++) fx({ type: 'spark', x: e.x, y: e.y, vx: rr(-1, 1) * 240, vy: rr(-1, 1) * 240, drag: 0.08, life: rr(0.3, 0.7), c: '240,170,90', layer: 1 });
  G.wrecks.push({ kind: 'bulwark', x: e.x, y: e.y, face: e.face, aim: e.aim, walk: 0 });
  if (M.onBulwarkDown) M.onBulwarkDown(e);
  checkMorale(e.group);
}
function drawBulwark(n, wreck) {
  drawOx({ x: 0, y: 0, face: n.face || 0, aim: n.aim ?? n.face ?? 0, moving: !wreck, legT: (n.walk || 0) * 0.6, heat: 0, downed: false, mark: 'BW' }, wreck);
  if (!wreck && n.stun > 0 && Math.sin((G ? G.t : 0) * 40) > 0) { ctx.fillStyle = 'rgba(190,220,255,.2)'; ctx.beginPath(); ctx.arc(0, 0, 28, 0, TAU); ctx.fill(); }
}
KILL_SPECIAL.bulwark = e => killBulwark(e);
WRECK_DRAW.bulwark = (w, d) => drawBulwark(w, d);

// ---------- the contract: Dorn's salvage yard ----------
const BW = { DZ: { x: 700, y: 1820 }, LANDER: { x: 830, y: 1890 }, CHECK: { x: 705, y: 1240 }, YARD: { x: 700, y: 650 }, SHED: { x: 700, y: 430 }, CAMP: { x: 700, y: 650 }, FORD: { x: 700, y: 1000 } };
const BW_ROAD = [[700, 1760], [680, 1500], [715, 1250], [700, 1000], [700, 720], [700, 470], [700, -40]];
const BW_SHACKS = [[520, 560, 46, 34, 0.3], [880, 560, 50, 34, -0.25], [540, 760, 44, 32, -0.2], [870, 780, 46, 34, 0.2], [600, 860, 40, 30, 0.1]];
MISSIONS.bulwark = {
  id: 'bulwark', type: 'Assault',
  title: () => "Dorn's Bulwark",
  lede: () => "Ilka Dorn, Vasko's second, runs the Jackal salvage yard in the old quarry. She pilots the Bulwark, a heavy walker with a long autocannon that fires in bursts of four. Break the checkpoint on the road, find the yard, bring the Bulwark down and clear the yard. Rockets, cannon shells, grenades and bombs stun it for a moment.",
  objectives: () => ['Break the checkpoint', 'Find the salvage yard', 'Bring down the Bulwark', 'Clear the yard'],
  vars: () => ({}),
  lines: {
    start: [['DISPATCH', 'Dorn runs the salvage yard up this road. Her walker is the Bulwark. Break the checkpoint first.']],
    o1: [['DISPATCH', 'Checkpoint is down. The yard is up the road.']],
    o2: [['{S}', 'Eyes on the yard. The Bulwark is parked by the shed.']],
    out: [['DISPATCH', 'The Bulwark is moving.'], ['DORN', 'Everyone off the yard. I have this one.']],
    stun: [['{S}', 'It is stunned.']],
    low: [['MULE', 'Its plating is coming off.']],
    o3: [['DISPATCH', 'The Bulwark is down. Dorn got out and ran. Clear the yard.']],
    reinf: [['{S}', 'Trucks on the north road. More of them.']],
    win: [['DISPATCH', 'The yard is clear. Kestrel pays the bounty.']],
    lose: [['DISPATCH', 'Pull back to the lander.']],
  },
  map() {
    this.P = BW;
    const obst = [...BW_SHACKS.map(([x, y, w, h]) => [x, y, Math.max(w, h) / 2 - 3]), [BW.LANDER.x, BW.LANDER.y, 50]];
    return { w: 1400, h: 2000, seed: 7300 + (CTX.c.id % 5), treeN: 230, brushN: 55,
      clear: [[BW.DZ.x, BW.DZ.y, 240, 'soil'], [BW.YARD.x, BW.YARD.y, 300, 'camp'], [BW.CHECK.x, BW.CHECK.y, 110, 'small']],
      roads: [{ pts: BW_ROAD, w: 36 }],
      brushF: [[540, 1400, 48], [880, 1360, 46], [520, 1080, 46], [900, 1040, 48], [480, 900, 44], [940, 900, 44]],
      covers: [[650, 1300], [770, 1300], [640, 980], [770, 980]].map(([x, y]) => ({ x, y, r: 24 })),
      obst, block: obst.filter(o => o[2] > 14).map(([x, y, r]) => [x, y, r * 0.85]),
      paint: g => {
        paintDZ(g, BW.DZ, BW.LANDER, 'DZ-9', -0.35);
        const s0 = ctx; ctx = g;
        garageAt(g, BW.SHED.x, BW.SHED.y, 'DORN');
        BW_SHACKS.forEach(([x, y, w, h, a], i) => shackAt(g, x, y, w, h, a, 31 + i * 5));
        prop(g, 'container', 610, 650, { a: 0.2, col: '#7a3a2a' }); prop(g, 'container', 790, 690, { a: -0.3, col: '#3f5a5a' });
        for (const [x, y, a, len] of [[560, 470, 0.9, 90], [840, 470, -0.9, 90], [470, 680, 1.6, 120], [930, 690, 1.5, 120], [600, 910, 0.3, 90], [800, 910, -0.3, 90]]) junkWall(g, x, y, a, len, (x * 7 + y) | 0);
        junkWall(g, 640, 1235, 0.05, 80, 5); junkWall(g, 785, 1240, -0.05, 60, 9); prop(g, 'jeep', 780, 1275, { a: 2.6 });
        for (const [x, y] of [[640, 420], [760, 420]]) prop(g, 'tank', x, y, { r: 18 });
        for (const [x, y] of [[560, 640], [572, 652], [828, 600], [840, 612]]) prop(g, 'drum', x, y);
        for (const [x, y] of [[660, 760], [672, 772], [740, 560]]) prop(g, 'crate', x, y);
        jackalFlag(g, 735, 1215); jackalFlag(g, 655, 560); prop(g, 'flood', 620, 520); prop(g, 'flood', 780, 520); prop(g, 'flood', 700, 860);
        ctx = s0;
      } };
  },
  setup() {
    G.foe = 'jackals';
    G.ms = { bw: null, out: false, lowSaid: false, stunT: -99, reinf: false, def: 0, def0: 1, tipT: 0 };
    opsStart(BW.DZ);
    group('check', { breakAt: 0.4, fleeTo: 'camp', label: 'checkpoint' }, [['outlaw', 670, 1215], ['outlaw', 740, 1215], ['gunner', 705, 1195], ['outlaw', 650, 1245], ['outlaw', 760, 1250], ['gunner', 720, 1170]]);
    group('road', { breakAt: 0.4, fleeTo: 'camp' }, [['outlaw', 680, 990], ['outlaw', 730, 1000], ['gunner', 705, 960]]);
    const yard = [], rnd = mulberry32(73);
    for (let i = 0; i < 12; i++) { const a = rnd() * TAU, r = 70 + rnd() * 170; yard.push([i % 3 === 2 ? 'gunner' : 'outlaw', BW.YARD.x + Math.cos(a) * r, BW.YARD.y + Math.sin(a) * r]); }
    group('camp', { breakAt: 0.25, label: 'yard' }, yard);
    G.groups.boss = { breakAt: 0, fleeTo: 'edge', label: 'Dorn', n0: 1, broken: false };
    G.ms.bw = spawnNative('bulwark', BW.SHED.x, BW.SHED.y + 75, 'boss', { face: Math.PI / 2, aim: Math.PI / 2, stay: true, parked: true });
  },
  start() { for (const l of this.lines.start) sayLine(l, 2); },
  count() { return G.ents.filter(e => isFoe(e) && hyp(e.x - BW.YARD.x, e.y - BW.YARD.y) < 340).length; },
  update(dt) {
    const ms = G.ms, bw = ms.bw;
    if (!ms.out && !bw.dead && (bw.hp < bw.maxHp || G.obj >= 2 || anyUnitNear(bw, 300))) {
      ms.out = true; bw.parked = false; ms.tipT = G.t + 6;
      { const u = nearestFriend(bw) || BW.FORD; alertNative(bw, u.x, u.y); }
      sayKey('out', {}, 3); sfx('horn');
    }
    if (ms.tipT && G.t > ms.tipT) { ms.tipT = 0; say('TIP', 'The Bulwark fires in bursts of four, then pauses. Close in during the pause, and spread the squads out.', 1); }
    if (!ms.lowSaid && !bw.dead && bw.hp < bw.maxHp * 0.35) { ms.lowSaid = true; sayKey('low', {}, 2); }
    if (G.obj === 0 && groupLeft('check') === 0) completeObj();
    if (G.obj === 1 && (anyUnitNear(BW.YARD, 280) || ms.out)) completeObj();
    if (G.obj === 2 && bw.dead) completeObj();
    if (G.obj === 3) { ms.def = this.count(); if (ms.def === 0) endGame(true); }
  },
  onObj(i) {
    sayKey('o' + i, {}, 2);
    if (i === 2 && !G.ms.reinf) { G.ms.reinf = true; edgeWave(threatList(['outlaw', 'outlaw', 'gunner', 'outlaw']), 'reinf', [[700, -20]], BW.YARD, 10); }
    if (i === 3) G.ms.def0 = Math.max(1, this.count());
  },
  onHopperStun(e) { if (e === G.ms.bw && G.t - G.ms.stunT > 10) { G.ms.stunT = G.t; sayKey('stun', {}, 1); } },
  marker() {
    const ms = G.ms;
    switch (G.obj) {
      case 0: return { x: BW.CHECK.x, y: BW.CHECK.y, r: 90, label: 'CHECKPOINT' };
      case 1: return { x: BW.YARD.x, y: BW.YARD.y, r: 200, label: 'SALVAGE YARD' };
      case 2: return ms.bw.dead ? null : { x: ms.bw.x, y: ms.bw.y, r: 46, label: 'BULWARK' };
      case 3: return { x: BW.YARD.x, y: BW.YARD.y, r: 300, label: 'YARD' };
    }
    return null;
  },
  sub() {
    const ms = G.ms;
    if (G.obj === 0) { const n = groupLeft('check'); return { f: 0, txt: `${n} at the checkpoint` }; }
    if (G.obj === 2) return { f: clamp(ms.bw.hp / ms.bw.maxHp, 0, 1), txt: `Bulwark hull ${Math.ceil(clamp(ms.bw.hp / ms.bw.maxHp, 0, 1) * 100)}%` };
    if (G.obj === 3) return { f: clamp(ms.def / ms.def0, 0, 1), txt: `${ms.def} left in the yard` };
    return null;
  },
  fail: () => false,
  ledger(win) { return [['Bounty on Dorn', win ? 200000 : 0], ['Bounty', G.kills * 1000]]; },
  scout: () => [BW.CHECK, BW.YARD],
};
