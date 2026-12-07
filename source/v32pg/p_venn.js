// ================= the Black Market: work that comes through a fence, paid in cash =================
// (internal ids still say venn: the VENN speaker is whichever fence posted the job, see fenceSpeak)
function fenceSpeak() { const f = fenceOf(CTX && CTX.c); SPEAKERS.VENN.tag = f.tag; return f; }

// ---------- Old Hollowtusk: a Thornback bull older than the colony ----------
NAT.bull = { r: 30, hp: 5200, run: 40, walk: 18, dmg: 40, rate: 2.3 };
ARMOR.bull = { bullet: 0.35, kick: 0.4, blast: 0.15, melee: 0.6, gun: 0.35, shell: 0.2, beast: 0.5 };
// it fights like a Thornback that has learned: it charges anything that hurts it, gores what is close,
// and when it is badly hurt it runs for the next wallow it knows and licks its wounds there
function updBull(n, dt) {
  const D = NAT.bull;
  n.chargeCd = (n.chargeCd || 3) - dt;
  if (n.retreat) {
    const R = n.retreat; moveDir(n, R.x, R.y, D.run * 1.3, dt); n.moving = true;
    if (hyp(R.x - n.x, R.y - n.y) < 70) { n.retreat = null; n.home = { x: R.x, y: R.y }; n.hp = Math.min(n.maxHp, n.hp + n.maxHp * 0.06); n.alert = false; n.target = null; n.last = null; n.route = R.route; n.ri = 0; n.lingerT = 0; }
    return;
  }
  if (n.charge > 0) {
    n.charge -= dt; n.moving = true;
    moveDir(n, n.x + Math.cos(n.chargeA) * 200, n.y + Math.sin(n.chargeA) * 200, 118, dt);
    const hx = n.x + Math.cos(n.face) * (n.r + 8), hy = n.y + Math.sin(n.face) * (n.r + 8);
    for (const e of G.ents) {
      if (e.team !== 'p' || e.dead || e.downed || e.kind === 'wall' || hitDist(e, hx, hy) > 12) continue;
      damage(e, 45, 'beast', n); n.charge = 0;
      if (!e.fixed && !e.dead) { const a = Math.atan2(e.y - n.y, e.x - n.x), k = e.kind === 'mech' || e.kind === 'veh' ? 14 : 44; e.x += Math.cos(a) * k; e.y += Math.sin(a) * k; }
      G.shake = Math.min(5, G.shake + 3); sfx('thud', 1, n.x, n.y); break;
    }
    if (Math.random() < dt * 14) fx({ type: 'puff', x: n.x - Math.cos(n.face) * 20 + rr(-10, 10), y: n.y - Math.sin(n.face) * 20 + rr(-10, 10), r: rr(5, 9), c: '90,78,60', life: 0.8, vx: rr(-20, 20), vy: rr(-20, 20), drag: 0.1 });
    return;
  }
  if ((n.think -= dt) <= 0) { n.think = 0.4; nativeThink(n); }
  const t = n.target;
  n.moving = false;
  if (t && !t.dead && !t.downed) {
    const de = hitDist(t, n.x, n.y) - n.r, ang = Math.atan2(t.y - n.y, t.x - n.x);
    if (de > 70 && de < 230 && n.chargeCd <= 0 && t.kind !== 'wall') { n.charge = 1.7; n.chargeA = ang; n.face = ang; n.chargeCd = rr(7, 10); n.reveal = 3; sfx('thud', 0.8, n.x, n.y); if (M.onBullCharge) M.onBullCharge(n); return; }
    if (de > 8) { moveDir(n, t.x, t.y, de < 140 ? D.run * 1.3 : D.run, dt); n.moving = true; }
    else { n.face = turnTo(n.face, ang, 2.5 * dt); if (n.cd <= 0) { n.cd = D.rate; n.lunge = 1; bullGore(n); } }
    return;
  }
  if (n.alert && n.last) { if (hyp(n.last.x - n.x, n.last.y - n.y) > 30) { moveDir(n, n.last.x, n.last.y, D.run * 0.7, dt); n.moving = true; } else if ((n.lingerT += dt) > 12) { n.alert = false; n.last = null; } return; }
  if (n.route) { const p = n.route[n.ri]; if (hyp(p[0] - n.x, p[1] - n.y) < 24) n.ri = (n.ri + 1) % n.route.length; else { moveDir(n, p[0], p[1], D.walk, dt); n.moving = true; } }
}
function bullGore(n) {
  const px = n.x + Math.cos(n.face) * 34, py = n.y + Math.sin(n.face) * 34;
  for (const e of G.ents) {
    if (e.team !== 'p' || e.dead || e.downed) continue;
    if (hitDist(e, px, py) < 24) { damage(e, NAT.bull.dmg, 'beast', n); if (!e.fixed && e.kind !== 'mech' && !e.dead) { const a = Math.atan2(e.y - n.y, e.x - n.x); e.x += Math.cos(a) * 30; e.y += Math.sin(a) * 30; } }
  }
  for (let i = 0; i < 6; i++) fx({ type: 'puff', x: px + rr(-16, 16), y: py + rr(-16, 16), r: rr(6, 10), c: '90,78,60', life: 0.9, vx: rr(-24, 24), vy: rr(-24, 24), drag: 0.1 });
  n.reveal = 3; G.shake = Math.min(5, G.shake + 3); sfx('thud', 1, n.x, n.y);
}
KILL_SPECIAL.bull = e => {
  e.dead = true; G.kills++;
  G.wrecks.push({ kind: 'bull', x: e.x, y: e.y, face: e.face, walk: 0, tusks: e.lastHit !== 'blast' });
  for (let i = 0; i < 10; i++) fx({ type: 'puff', x: e.x + rr(-30, 30), y: e.y + rr(-30, 30), r: rr(8, 14), c: '90,78,60', life: 1.2, vx: rr(-20, 20), vy: rr(-20, 20), drag: 0.1 });
  G.shake = Math.min(6, G.shake + 4); sfx('thud', 1, e.x, e.y);
  checkMorale(e.group);
  if (M.onBullDown) M.onBullDown(e);
};
WRECK_DRAW.bull = (w) => drawBull(w, true);
// a huge old Thornback: pale scarred hide, two rows of bone spikes, moss in the folds, and the tusks
function drawBull(n, dead) {
  const s = 1;
  shadow(8, 10, 44 * s, 28 * s); ctx.save(); ctx.rotate(n.face || 0);
  const g = (n.walk || 0) * 0.6, lu = n.lunge || 0;
  const hide = dead ? '#3c3940' : '#615c69', hide2 = dead ? '#2f2c33' : '#4d4855', bone = dead ? '#9a9384' : '#ddd5c0';
  if (!dead) { ctx.fillStyle = '#25222a'; [[24, 1, 0], [-20, 1, 2], [24, -1, 1], [-20, -1, 3]].forEach(([lx, sd, ph]) => { ctx.beginPath(); ctx.ellipse(lx + Math.sin(g + ph * Math.PI / 2) * 7, sd * 24, 9, 6.5, 0, 0, TAU); ctx.fill(); }); }
  else { ctx.fillStyle = '#25222a'; for (const [lx, sd, a] of [[22, 1, 0.5], [-18, 1, 0.8], [26, -1, -0.4], [-22, -1, -0.9]]) { ctx.save(); ctx.translate(lx, sd * 22); ctx.rotate(a); ctx.beginPath(); ctx.ellipse(0, sd * 6, 7, 11, 0, 0, TAU); ctx.fill(); ctx.restore(); } }
  // tail
  ctx.strokeStyle = hide2; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-36, 0); ctx.quadraticCurveTo(-52, Math.sin(g) * 6, -62, Math.sin(g * 1.3) * (dead ? 2 : 10)); ctx.stroke(); ctx.lineCap = 'butt';
  // body
  ctx.fillStyle = hide; ctx.beginPath(); ctx.ellipse(0, 0, 42, 25, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = hide2; ctx.beginPath(); ctx.ellipse(-4, 6, 38, 17, 0, 0, Math.PI); ctx.fill();
  ctx.fillStyle = 'rgba(230,224,210,.10)'; ctx.beginPath(); ctx.ellipse(-6, -9, 30, 10, -0.1, 0, TAU); ctx.fill();
  // moss and old scars
  ctx.fillStyle = dead ? 'rgba(60,70,50,.5)' : 'rgba(78,96,58,.75)'; for (const [x, y, r] of [[-22, -12, 7], [-8, 14, 6], [14, -16, 5], [-30, 8, 5]]) { ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.6, 0.4, 0, TAU); ctx.fill(); }
  ctx.strokeStyle = 'rgba(220,210,190,.35)'; ctx.lineWidth = 1.2; for (const [x, y, a, L] of [[-4, -15, 0.3, 14], [10, 12, -0.5, 12], [-18, 2, 1.2, 10], [22, -6, 0.8, 9]]) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L); ctx.stroke(); }
  // the spine: two rows of bone spikes
  ctx.fillStyle = dead ? bone : '#c9c0a8'; for (let i = -5; i <= 5; i++) { const x = i * 6.5, sd = i % 2 ? 1 : -1, h = 10 - Math.abs(i) * 0.9; ctx.beginPath(); ctx.moveTo(x - 4, sd * 2); ctx.lineTo(x + 1.5, sd * (2 + h)); ctx.lineTo(x + 4, sd * 2); ctx.fill(); }
  ctx.fillStyle = 'rgba(0,0,0,.25)'; for (let i = -5; i <= 5; i++) { const x = i * 6.5, sd = i % 2 ? 1 : -1; ctx.beginPath(); ctx.moveTo(x + 1.5, sd * 4); ctx.lineTo(x + 4, sd * 2); ctx.lineTo(x + 1, sd * 2); ctx.fill(); }
  // broken spear shafts from people who tried before
  if (!dead) { ctx.strokeStyle = '#6f5436'; ctx.lineWidth = 1.4; for (const [x, y, a] of [[-14, -18, -2.2], [8, 18, 2], [24, -10, -1.2]]) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * 11, y + Math.sin(a) * 11); ctx.stroke(); } }
  // head and tusks
  const hx = 42 + lu * 8;
  ctx.fillStyle = hide2; ctx.beginPath(); ctx.ellipse(hx - 4, 0, 18, 16, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = hide; ctx.beginPath(); ctx.ellipse(hx, 0, 15, 13, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = bone; ctx.beginPath(); ctx.ellipse(hx + 2, 0, 8, 5, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#1c1a1f'; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.arc(hx + 8, sd * 8, 1.8, 0, TAU); ctx.fill(); }
  const intact = !dead || n.tusks !== false;
  ctx.strokeStyle = bone; ctx.lineCap = 'round';
  for (const sd of [-1, 1]) {
    ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(hx + 4, sd * 9);
    if (intact) { ctx.quadraticCurveTo(hx + 12, sd * 26, hx + 28, sd * 26); ctx.stroke(); ctx.lineWidth = 3.4; ctx.beginPath(); ctx.moveTo(hx + 27, sd * 26); ctx.quadraticCurveTo(hx + 40, sd * 26, hx + 45, sd * 17); ctx.stroke(); ctx.strokeStyle = 'rgba(80,70,56,.45)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(hx + 10, sd * 18); ctx.quadraticCurveTo(hx + 16, sd * 25, hx + 28, sd * 24); ctx.stroke(); ctx.strokeStyle = bone; }
    else { ctx.quadraticCurveTo(hx + 9, sd * 17, hx + 14, sd * 19); ctx.stroke(); }
  }
  ctx.lineCap = 'butt';
  if (dead && !intact) { ctx.fillStyle = bone; for (let i = 0; i < 9; i++) { const a = i * 0.7, d = 20 + (i * 7) % 18; ctx.fillRect(hx + Math.cos(a) * d, Math.sin(a) * d, 3, 1.6); } }
  ctx.restore();
}

const TK = { DZ: { x: 1000, y: 2650 }, LANDER: { x: 1130, y: 2720 }, TRAIL: { x: 1260, y: 2250 }, CAMP: { x: 420, y: 2050 }, FORD: { x: 900, y: 1700 } };
const TK_W = [
  { x: 1450, y: 1900, route: [[1380, 1850], [1520, 1860], [1530, 1980], [1390, 1990]] },
  { x: 540, y: 1300, route: [[470, 1250], [610, 1240], [620, 1360], [480, 1370]] },
  { x: 1150, y: 520, route: [[1080, 470], [1230, 470], [1240, 580], [1090, 590]] },
];
const TK_STREAMS = [
  { pts: [[-40, 2280], [300, 2240], [640, 2320], [900, 2260], [1200, 2330], [1500, 2260], [1800, 2300], [2040, 2260]], w: 70, fords: [[900, 2260], [1500, 2260]] },
  { pts: [[-40, 1640], [380, 1700], [760, 1660], [1000, 1720], [1300, 1640], [1700, 1700], [2040, 1660]], w: 90, fords: [[1000, 1720], [380, 1700]] },
  { pts: [[-40, 960], [320, 900], [700, 980], [1000, 900], [1350, 980], [1700, 920], [2040, 960]], w: 80, fords: [[700, 980], [1350, 980]] },
];
function paintWallow(g, x, y, r, seed, offerings) {
  const rnd = mulberry32(seed);
  g.fillStyle = 'rgba(46,38,26,.75)'; g.beginPath(); g.ellipse(x, y, r, r * 0.7, 0.2, 0, TAU); g.fill();
  g.fillStyle = 'rgba(60,70,62,.55)'; g.beginPath(); g.ellipse(x + 8, y + 4, r * 0.55, r * 0.35, 0.2, 0, TAU); g.fill();
  g.strokeStyle = 'rgba(20,16,10,.5)'; g.lineWidth = 2; for (let i = 0; i < 14; i++) { const a = rnd() * TAU, d = r * (0.5 + rnd() * 0.5); g.beginPath(); g.ellipse(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.7, 6, 4, a, 0, TAU); g.stroke(); }
  if (offerings) { for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, sx = x + Math.cos(a) * (r + 24), sy = y + Math.sin(a) * (r + 24) * 0.75; g.fillStyle = '#5a5850'; g.fillRect(sx - 4, sy - 5, 8, 10); g.fillStyle = '#d6cfba'; g.beginPath(); g.arc(sx, sy - 9, 2.5, 0, TAU); g.fill(); } }
}
MISSIONS.trophy = {
  id: 'trophy', type: 'Hunt',
  title: () => 'Old Hollowtusk',
  lede: () => 'A Thornback bull older than the colony and twice the size of any we have seen, living in the Saltfen. The Oskai leave offerings at its wallows. A collector off-world wants the tusks, and the Black Market wants the money. Find its trail, bring it down, and hold the carcass while the fence\'s cutters take the tusks. If an explosion finishes it, the tusks shatter and the price halves.',
  objectives: () => ['Find the trail in the fen', 'Bring down Old Hollowtusk', 'Hold the carcass while the cutters work'],
  vars: () => ({ FENCE: fenceOf(CTX.c).name }),
  lines: {
    start: [['VENN', 'Scrapline. {FENCE}. You do not need to know who I work for, so I will not waste your time.'], ['VENN', 'Old Hollowtusk. Big bull, older than your colony. My buyer wants the tusks in one piece. Do not blow it up.']],
    o1: [['{S}', 'Tracks. Every one of them is as big as a hatch.'], ['MULE', 'Whatever made those is not small.']],
    seen: [['{S}', 'There it is. That is not a Thornback. That is a building with legs.'], ['MULE', 'I see it. I wish I did not.']],
    charge: [['{S}', 'It is charging! Scatter!'], ['MULE', 'Brace, brace!'], ['{S}', 'Here it comes!']],
    run: [['{S}', 'It is breaking off! Running for the {DIR} wallow!'], ['VENN', 'It is hurt. It goes where it feels safe. Follow it.']],
    o2: [['VENN', 'Beautiful. My cutters are coming in. Keep the locals off them.'], ['{S}', 'It is down. I did not think it could die.']],
    tusksOk: [['VENN', 'Both tusks whole. You can work for me again.']],
    tusksBroken: [['VENN', 'You blew the tusks to splinters. Half price. I am not a charity.']],
    drumsTusk: [['{S}', 'Drums. They know their beast is dead.'], ['DISPATCH', 'Oskai coming from everywhere. Hold the carcass.']],
    contested: [['CUTTER', 'Get them off me! I cannot cut with spears in my back!']],
    win: [['CUTTER', 'Tusks are off and crated. We are gone.'], ['VENN', 'Pleasure. The money is already in your account. Do not look for where it came from.']],
    lose: [['VENN', 'You lost my animal. Do not call me.']],
    ambient: [['VENN', 'If anyone asks, you were shooting game for the pot.'], ['CHARLIE', 'Why do I feel like the bad guys in this story?'], ['MULE', 'Mud up to my knees. Lovely.']],
  },
  map() {
    this.P = TK;
    return { w: 2000, h: 2800, seed: 3131 + (CTX.c.id % 5), treeN: 230, brushN: 140,
      clear: [[TK.DZ.x, TK.DZ.y, 250, 'soil'], ...TK_W.map(w => [w.x, w.y, 170, 'small']), [TK.CAMP.x, TK.CAMP.y, 90, 'small']],
      trails: [[[1000, 2570], [1100, 2400], [1260, 2250], [1400, 2050]], [[1300, 1850], [1000, 1720], [700, 1500], [560, 1350]], [[620, 1220], [800, 960], [1000, 760], [1120, 580]]],
      streams: TK_STREAMS,
      brushF: [[1250, 2100, 60], [1650, 2050, 56], [700, 1900, 60], [300, 1500, 56], [800, 1300, 56], [1500, 1350, 60], [400, 700, 56], [1500, 700, 56], [900, 400, 50]],
      obst: [[TK.LANDER.x, TK.LANDER.y, 50]], block: [[TK.LANDER.x, TK.LANDER.y, 40]],
      paint(g) {
        TK_W.forEach((w, i) => paintWallow(g, w.x, w.y, 110, 31 + i, i === 2));
        const W = TK_W[0]; g.fillStyle = 'rgba(20,16,10,.45)'; for (let i = 0; i < 9; i++) { const k = i / 8, x = TK.TRAIL.x + (W.x - TK.TRAIL.x) * k + Math.sin(i * 1.7) * 10, y = TK.TRAIL.y + (W.y - TK.TRAIL.y) * k; g.beginPath(); g.ellipse(x, y, 9, 6, 0.6, 0, TAU); g.fill(); }
        drawLeanTo(g, TK.CAMP.x, TK.CAMP.y, 0.4); drawLeanTo(g, TK.CAMP.x + 30, TK.CAMP.y + 20, -0.3); drawFirePit(g, TK.CAMP.x + 10, TK.CAMP.y + 40, 7);
        for (const [x, y, a] of [[TK.CAMP.x + 60, TK.CAMP.y + 120, 0.2], [TK.CAMP.x + 90, TK.CAMP.y + 130, 0.5]]) drawCanoe(g, x, y, a);
        paintDZ(g, TK.DZ, TK.LANDER, 'DZ-16', -0.35);
      } };
  },
  setup() {
    G.ms = { stage: 0, seen: false, tusks: true, beacon: 0, contested: false, beaconOn: false, cutters: [], waveI: 0, tK: 0, chargeT: -99 };
    opsStart(TK.DZ);
    G.groups.tusk = { breakAt: 0, fleeTo: 'edge', label: 'Hollowtusk', n0: 1, broken: false };
    const W = TK_W[0];
    G.ms.bull = spawnNative('bull', W.x, W.y, 'tusk', { wild: true, stay: true, route: W.route, ri: 0, rdir: 1, face: 2 });
    group('fishers', { breakAt: 0.4 }, [['spear', 400, 2030], ['spear', 430, 2060], ['archer', 380, 2070], ['archer', 450, 2020]]);
    group('reedsW', { breakAt: 0.4, extra: { wary: true } }, [['archer', 640, 1200], ['archer', 660, 1230], ['spear', 620, 1250], ['spear', 680, 1190]]);
    group('keepers', { breakAt: 0.35, label: 'keepers' }, [['spear', 1080, 400], ['spear', 1230, 400], ['spear', 1290, 540], ['archer', 1020, 520], ['archer', 1200, 640], ['spear', 1150, 380]]);
    group('ford', { breakAt: 0.4 }, [['spear', 980, 1760], ['spear', 1010, 1780], ['archer', 960, 1790]]);
  },
  start() { fenceSpeak(); for (const l of this.lines.start) sayLine(l, 2); },
  onBullCharge() { if (G.t - G.ms.chargeT > 14) { G.ms.chargeT = G.t; sayKey('charge', {}, 2); } },
  onBullDown(e) { const ms = G.ms; ms.tusks = e.lastHit !== 'blast'; ms.carcass = { x: e.x, y: e.y }; if (G.obj === 0) completeObj(); completeObj(); },
  update(dt) {
    const ms = G.ms, b = ms.bull;
    if (!b.dead) {
      if (!ms.seen && b.seen) { ms.seen = true; sayKey('seen', {}, 2); say('TIP', 'Old Hollowtusk shrugs off rifle fire and charges anything that hurts it. If an explosion finishes it, the tusks shatter and the fence pays half.', 1); }
      const f = b.hp / b.maxHp;
      if (!b.retreat && ms.stage < 2 && f < (ms.stage ? 0.33 : 0.66)) { ms.stage++; const W = TK_W[ms.stage]; b.retreat = W; b.target = null; b.charge = 0; sayKey('run', { DIR: compass(Math.atan2(W.y - b.y, W.x - b.x)) }, 3); }
    }
    if (G.obj === 0 && (anyUnitNear(TK.TRAIL, 150) || b.seen)) completeObj();
    if (G.obj === 2) {
      if (!ms.cutters.length && G.t > ms.tK + 6) { const C0 = ms.carcass; ms.cutters = [['Sallis', -26, 30], ['Doyle', 30, 26]].map(([name, dx, dy]) => add({ team: 'p', kind: 'crew', name, x: C0.x + dx, y: C0.y + dy, r: 6, hp: 45, maxHp: 45, face: 0, sight: 120, post: { x: C0.x + dx * 0.7, y: C0.y + dy * 0.7 }, work: rr(0, 3), civ: true, col: '#4a3a44' })); smoke(C0.x, C0.y + 30, 10, 26); sfx('prop'); }
      const W = [{ at: 4, n: 7 }, { at: 24, n: 9 }, { at: 44, n: 11 }];
      if (ms.waveI < W.length && G.t - ms.tK >= W[ms.waveI].at) {
        const w = W[ms.waveI], C0 = ms.carcass, list = threatList(Array.from({ length: w.n }, (_, i) => i % 3 === 2 ? 'archer' : 'spear'));
        const pts = [[C0.x, -20], [-20, C0.y], [MAP_W + 20, C0.y], [C0.x, MAP_H + 20]].sort((p, q) => hyp(p[0] - C0.x, p[1] - C0.y) - hyp(q[0] - C0.x, q[1] - C0.y)).slice(0, 2);
        edgeWave(list.filter(() => Math.random() < G.force + 0.25), 'tw' + ms.waveI, pts, C0, 2); ms.waveI++; if (ms.waveI === 1) { sayKey('drumsTusk', {}, 3); sfx('drums'); } else sfx('horn');
      }
      if (ms.cutters.length) {
        const live = ms.cutters.filter(c => !c.dead), who = live.length ? live : G.ents.filter(e => e.kind === 'soldier' && !e.dead);
        if (workStep(ms, ms.carcass, 70, dt, live.length ? 40 : 80, who)) endGame(true);
      }
    }
  },
  onObj(i) {
    const ms = G.ms;
    if (i === 1) sayKey('o1', {}, 2);
    if (i === 2) { ms.tK = G.t; sayKey('o2', {}, 3); sayKey(ms.tusks ? 'tusksOk' : 'tusksBroken', {}, 2); }
  },
  onCrewDown() {},
  marker() {
    const ms = G.ms, b = ms.bull;
    if (G.obj === 0) return { x: TK.TRAIL.x, y: TK.TRAIL.y, r: 120, label: 'TRACKS' };
    if (G.obj === 1) { if (b.seen || b.retreat) return { x: b.x, y: b.y, r: 50, label: 'HOLLOWTUSK' }; const h = b.home || TK_W[0]; return { x: h.x, y: h.y, r: 200, label: 'WALLOW', search: true }; }
    if (G.obj === 2 && ms.carcass) return { x: ms.carcass.x, y: ms.carcass.y, r: 70, label: 'CARCASS', prog: ms.beacon };
    return null;
  },
  sub() {
    const ms = G.ms, b = ms.bull;
    if (G.obj === 1) return { f: Math.max(0, b.hp) / b.maxHp, txt: `Hollowtusk ${Math.ceil(Math.max(0, b.hp) / b.maxHp * 100)}%${b.retreat ? ' · running' : ''}` };
    if (G.obj === 2) return { f: ms.beacon, txt: ms.contested ? 'cutters under attack' : ms.beaconOn ? `cutting ${Math.floor(ms.beacon * 100)}%` : ms.cutters.length ? 'no one at the carcass' : 'cutters inbound' };
    return null;
  },
  fail: () => false,
  ledger(win) { return [['Cash, tusks ' + (G.ms.tusks ? 'whole' : 'shattered'), win ? (G.ms.tusks ? 280000 : 140000) : 0]]; },
  scout: () => [TK.TRAIL, TK_W[0]],
};

// ---------- the gorge shrine: three starglass relics ----------
const RS = { DZ: { x: 900, y: 2450 }, LANDER: { x: 1030, y: 2520 }, SH: { x: 900, y: 420 }, STEPS: { x: 900, y: 760 }, POOL: { x: 760, y: 1500 } };
const RS_ALT = [{ x: 735, y: 470 }, { x: 900, y: 330 }, { x: 1065, y: 470 }];
const RS_ROCK = [
  [[-40, -40], [650, -40], [620, 200], [560, 500], [500, 800], [440, 1100], [400, 1400], [320, 1800], [280, 2200], [220, 2640], [-40, 2640]],
  [[1840, -40], [1150, -40], [1180, 200], [1240, 500], [1300, 800], [1360, 1100], [1400, 1400], [1480, 1800], [1520, 2200], [1580, 2640], [1840, 2640]],
  [[600, -40], [1200, -40], [1180, 160], [900, 120], [620, 160]],
];
const RS_GULLY = [[555, 640], [1245, 640], [470, 1250], [1375, 1250], [360, 1900], [1500, 1900]];
function drawRelic(x, y, t, lifted) {
  if (!lifted) glowAt(x, y, 30, 0.18 + 0.06 * Math.sin(t * 3));
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(3, 4, 7, 5, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#4a3a2a'; ctx.beginPath(); ctx.ellipse(0, 0, 7, 5.5, 0, 0, TAU); ctx.fill();
  const hex = (r, col) => { ctx.fillStyle = col; ctx.beginPath(); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + 0.5; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r * 1.25 - 2); } ctx.closePath(); ctx.fill(); };
  hex(5.5, '#4d7672'); hex(3.6, '#a5cfc5'); hex(1.6, '#eaf8f3');
  ctx.strokeStyle = '#d6cfba'; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(-5, -1); ctx.lineTo(5, -3); ctx.moveTo(-5, 2); ctx.lineTo(5, 0); ctx.stroke();
  ctx.fillStyle = '#9a3a2a'; ctx.fillRect(4, -5, 2.2, 4);
  ctx.restore();
}
function paintShrine(g) {
  const P = RS.SH;
  // flagstones under the cliff
  g.fillStyle = 'rgba(40,36,30,.9)'; g.beginPath(); g.ellipse(P.x, P.y + 30, 240, 170, 0, 0, TAU); g.fill();
  // paving in courses, the stones worn and uneven
  const rnd = mulberry32(919);
  for (let row = 0, y = P.y + 30 - 166; y < P.y + 30 + 166; y += 15, row++) {
    for (let x = P.x - 240 + (row % 2) * 11; x < P.x + 240; ) {
      const w = 16 + rnd() * 12, cx = x + w / 2, cy = y + 7;
      const e = ((cx - P.x) / 236) ** 2 + ((cy - P.y - 30) / 166) ** 2;
      if (e < 1 && !(e > 0.7 && rnd() < 0.35) && rnd() > 0.04) { const k = rnd(); g.fillStyle = k < 0.3 ? '#423f36' : k < 0.7 ? '#3b3830' : '#35322b'; g.fillRect(x + 1, y + 1, w - 2, 13); g.fillStyle = 'rgba(220,210,180,.035)'; g.fillRect(x + 1, y + 1, w - 2, 2.5); }
      x += w;
    }
  }
  // dirt and moss creeping over the stones
  for (let i = 0; i < 26; i++) { const a = rnd() * TAU, d = Math.sqrt(rnd()) * 210; g.fillStyle = rnd() < 0.5 ? 'rgba(48,42,32,.55)' : 'rgba(58,70,46,.4)'; g.beginPath(); g.ellipse(P.x + Math.cos(a) * d, P.y + 30 + Math.sin(a) * d * 0.7, 10 + rnd() * 22, 6 + rnd() * 12, rnd() * 3, 0, TAU); g.fill(); }
  paintStones(g, P.x, P.y + 40, 200, 14, 919);
  // the altars: cut stone, carved faces, offering bowls
  for (const A of RS_ALT) {
    g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(A.x - 28 + 7, A.y - 20 + 9, 56, 40);
    g.fillStyle = '#4a463d'; g.fillRect(A.x - 31, A.y - 23, 62, 46);
    g.fillStyle = '#5c584e'; g.fillRect(A.x - 28, A.y - 20, 56, 40); g.fillStyle = '#6e695d'; g.fillRect(A.x - 28, A.y - 20, 56, 9);
    g.strokeStyle = 'rgba(20,18,14,.55)'; g.lineWidth = 1.2; for (let k = -21; k <= 21; k += 7) { g.beginPath(); g.moveTo(A.x + k, A.y - 9); g.lineTo(A.x + k + 3, A.y + 18); g.stroke(); }
    g.fillStyle = 'rgba(140,200,190,.35)'; for (const k of [-1, 1]) g.fillRect(A.x + k * 22 - 2, A.y + 10, 4, 4);
    for (const s of [-1, 1]) { g.fillStyle = '#4a3a2a'; g.beginPath(); g.arc(A.x + s * 38, A.y + 22, 5.5, 0, TAU); g.fill(); g.fillStyle = '#8a3a22'; g.beginPath(); g.arc(A.x + s * 38, A.y + 22, 2.8, 0, TAU); g.fill(); }
  }
  // two great carved heads at the foot of the plaza
  for (const s of [-1, 1]) { const x = P.x + s * 150, y = P.y + 170; g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.ellipse(x + 7, y + 9, 26, 20, 0, 0, TAU); g.fill(); g.fillStyle = '#56534a'; g.beginPath(); g.ellipse(x, y, 26, 20, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(220,210,180,.12)'; g.beginPath(); g.ellipse(x - 6, y - 7, 16, 9, 0, 0, TAU); g.fill(); g.fillStyle = '#2e2b25'; for (const k of [-1, 1]) { g.beginPath(); g.ellipse(x + k * 8, y - 2, 4, 2.5, 0, 0, TAU); g.fill(); } g.fillRect(x - 7, y + 8, 14, 3); g.fillStyle = 'rgba(140,200,190,.5)'; for (const k of [-1, 1]) { g.beginPath(); g.arc(x + k * 8, y - 2, 1.2, 0, TAU); g.fill(); } }
  // gullies down the gorge sides, where the war bands come down
  for (const [x, y] of RS_GULLY) { g.fillStyle = 'rgba(14,12,9,.55)'; g.beginPath(); g.ellipse(x, y, 36, 20, x < 900 ? 0.5 : -0.5, 0, TAU); g.fill(); g.fillStyle = 'rgba(60,54,44,.6)'; for (let k = 0; k < 6; k++) { g.beginPath(); g.arc(x + rr(-24, 24), y + rr(-12, 12), 3 + rr(0, 3), 0, TAU); g.fill(); } }
}
MISSIONS.relics = {
  id: 'relics', type: 'Heist',
  title: () => 'The gorge shrine',
  lede: () => 'An Oskai shrine at the head of a narrow gorge, older than the people who keep it: three altars cut into the rock, each with a starglass relic. A buyer on the Black Market collects that sort of thing. Walk up the gorge, lift all three (a squad has to stand at the altar), and carry them down to the lander. The moment the first one moves, the drums start and war bands come down the gullies. If a carrier squad is wiped out, the relic drops where they fell.',
  objectives: () => ['Reach the shrine', 'Lift the three relics', 'Carry the relics to the lander'],
  vars: () => ({ FENCE: fenceOf(CTX.c).name }),
  lines: {
    start: [['VENN', '{FENCE}. Three relics, three altars. My buyer wants all of them.'], ['VENN', 'Once the first one moves, they will know. Do not stop to admire anything.']],
    o1: [['{S}', 'At the shrine. Carved rock everywhere. It is beautiful, honestly.'], ['MULE', 'Feels like a church in here.']],
    lifted: [['{SQ}', 'Relic is ours. Heavier than it looks.'], ['{SQ}', 'Got it. It is warm.'], ['{SQ}', 'Lifted. Moving.']],
    drumsShrine: [['{S}', 'Drums from every ridge. They know.'], ['VENN', 'That would be your cue to hurry.']],
    dropped: [['DISPATCH', '{SQ} is down. The relic is on the ground.']],
    picked: [['{SQ}', 'Picked up the relic.']],
    o2: [['VENN', 'All three. Now bring them to me.'], ['DISPATCH', 'Back down the gorge to the lander. Move.']],
    gully: [['{S}', 'War band coming down the {DIR} gully!'], ['{S}', 'More of them on the {DIR} side!']],
    home: [['DISPATCH', 'Relic is aboard.']],
    contested: [['{S}', 'Cannot lift it with them on us!']],
    win: [['VENN', 'All three, intact. My buyer will weep. Pleasure doing business.'], ['DISPATCH', 'Lander is up. Nobody talk about this.']],
    lose: [['VENN', 'Leave them. Run.']],
    ambient: [['ALPHA', 'Feels wrong, taking this stuff.'], ['VENN', 'Feelings are not on the invoice.'], ['{S}', 'Water dripping somewhere. Sounds like voices.']],
  },
  map() {
    return { w: 1800, h: 2600, seed: 919 + (CTX.c.id % 5), treeN: 170, brushN: 60,
      clear: [[RS.DZ.x, RS.DZ.y, 250, 'soil'], [RS.SH.x, RS.SH.y + 30, 260, 'quarry'], [RS.POOL.x, RS.POOL.y, 90, 'small'], ...RS_GULLY.map(([x, y]) => [x, y, 70, 'small'])],
      trails: [[[900, 2370], [880, 2100], [960, 1800], [880, 1500], [930, 1200], [900, 900], [900, 640]]],
      streams: [{ pts: [[760, 1480], [860, 1640], [820, 1880], [960, 2120], [1000, 2380]], w: 34, fords: [[880, 1500], [900, 2050]] }],
      brushF: [[640, 1300, 46], [1150, 1350, 46], [600, 1700, 46], [1200, 1700, 46], [720, 900, 44], [1080, 950, 44]],
      noTree: (x, y, r) => inRock(RS_ROCK, x, y, r + 10),
      obst: [...rockObst(RS_ROCK), ...RS_ALT.map(A => [A.x, A.y, 24]), [RS.SH.x - 150, RS.SH.y + 170, 24], [RS.SH.x + 150, RS.SH.y + 170, 24], [RS.LANDER.x, RS.LANDER.y, 50]],
      block: [...RS_ALT.map(A => [A.x, A.y, 18]), [RS.SH.x - 150, RS.SH.y + 170, 22], [RS.SH.x + 150, RS.SH.y + 170, 22], [RS.LANDER.x, RS.LANDER.y, 40]],
      paint(g) { for (const [i, p] of RS_ROCK.entries()) paintRock(g, p, 919 + i); paintShrine(g); drawFirePit(g, RS.POOL.x + 60, RS.POOL.y - 30, 7); drawLeanTo(g, RS.POOL.x + 40, RS.POOL.y - 60, 0.4); paintDZ(g, RS.DZ, RS.LANDER, 'DZ-17', -0.35); } };
  },
  setup() {
    G.ms = { relics: RS_ALT.map((A, i) => ({ i, x: A.x, y: A.y - 6, state: 'altar', lift: 0, sq: null })), first: false, waveI: 0, waveT: 0, home: 0, contested: false, contT: -99 };
    opsStart(RS.DZ);
    const P = RS.SH, keep = [];
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, r = 120 + (i % 3) * 40; keep.push(['spear', P.x + Math.cos(a) * r, P.y + 40 + Math.sin(a) * r * 0.7]); }
    for (let i = 0; i < 4; i++) keep.push(['archer', P.x - 180 + i * 120, P.y + 200]);
    group('keepers', { breakAt: 0.3, label: 'keepers' }, keep);
    group('steps', { breakAt: 0.4 }, [['spear', 870, 760], ['spear', 930, 760], ['archer', 900, 720], ['spear', 900, 800], ['archer', 860, 720]]);
    group('pool', { breakAt: 0.4 }, [['spear', 740, 1480], ['spear', 780, 1520], ['archer', 720, 1530], ['spear', 800, 1470], ['archer', 760, 1440]]);
    group('gullyW', { breakAt: 0.4, extra: { wary: true } }, [['archer', 500, 1250], ['archer', 520, 1280], ['spear', 540, 1240]]);
    group('gullyE', { breakAt: 0.4, extra: { wary: true } }, [['archer', 1320, 640], ['archer', 1300, 670], ['spear', 1290, 620]]);
  },
  start() { fenceSpeak(); for (const l of this.lines.start) sayLine(l, 2); },
  update(dt) {
    const ms = G.ms;
    if (G.obj === 0 && anyUnitNear(RS.SH, 280)) completeObj();
    for (const R of ms.relics) {
      if (R.state === 'altar') {
        const near = G.ents.find(e => e.kind === 'soldier' && !e.dead && hyp(e.x - R.x, e.y - R.y) < 44), hot = G.ents.some(e => isFoe(e) && hyp(e.x - R.x, e.y - R.y) < 110);
        if (near && hot && G.t - ms.contT > 18) { ms.contT = G.t; sayKey('contested', {}, 2); }
        if (near && !hot) { R.lift = Math.min(1, R.lift + dt / 6); if (R.lift >= 1) { R.state = 'carried'; R.sq = near.squad; sayKey('lifted', { SQ: R.sq.name }, 2); sfx('clank', 0.6, R.x, R.y); if (!ms.first) this.wake(); } }
        else R.lift = Math.max(0, R.lift - dt * 0.2);
      } else if (R.state === 'carried') {
        if (!alive(R.sq)) { R.state = 'ground'; sayKey('dropped', { SQ: R.sq.name }, 3); R.sq = null; }
        else { const c = squadCenter(R.sq); R.x = c.x; R.y = c.y; if (hyp(c.x - RS.DZ.x, c.y - RS.DZ.y) < 140) { R.state = 'home'; ms.home++; sayKey('home', {}, 2); } }
      } else if (R.state === 'ground') {
        const s = G.ents.find(e => e.kind === 'soldier' && !e.dead && hyp(e.x - R.x, e.y - R.y) < 24);
        if (s) { R.state = 'carried'; R.sq = s.squad; sayKey('picked', { SQ: R.sq.name }, 2); }
      }
    }
    if (ms.first && ms.waveI < 9 && G.t >= ms.waveT) {
      ms.waveT = G.t + 24; const pts = shuffle(RS_GULLY.slice()).slice(0, 2), base = ['spear', 'spear', 'spear', 'spear', 'archer', 'archer'];
      if (ms.waveI % 3 === 2) base.push('beast');
      const tgt = nearestFriend(RS.SH) || RS.SH;
      edgeWave(threatList(base).filter(k => k === 'beast' || Math.random() < G.force + 0.3), 'gw' + ms.waveI, pts, tgt, 1);
      sayKey('gully', { DIR: joinList([...new Set(pts.map(p => p[0] < 900 ? 'west' : 'east'))]) }, 2); sfx('horn'); ms.waveI++;
    }
    if (G.obj === 1 && ms.relics.every(R => R.state !== 'altar')) completeObj();
    if (G.obj === 2 && ms.relics.every(R => R.state === 'home')) endGame(true);
  },
  wake() {
    const ms = G.ms; ms.first = true; ms.waveT = G.t + 8;
    for (const gid of ['keepers', 'steps', 'gullyW', 'gullyE']) alertGroup(gid, RS.SH.x, RS.SH.y + 100);
    sayKey('drumsShrine', {}, 3); sfx('drums');
  },
  onObj(i) { if (i === 1) sayKey('o1', {}, 2); if (i === 2) sayKey('o2', {}, 2); },
  drawExtra() {
    for (const R of G.ms.relics) {
      if (R.state === 'altar' || R.state === 'ground') { drawRelic(R.x, R.y, G.t, false); if (R.lift > 0 && R.state === 'altar') { ctx.strokeStyle = 'rgba(220,178,78,.9)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(R.x, R.y, 16, -Math.PI / 2, -Math.PI / 2 + TAU * R.lift); ctx.stroke(); } }
      else if (R.state === 'carried') { glowAt(R.x, R.y - 26, 18, 0.25); drawRelic(R.x, R.y - 26, G.t, true); }
    }
  },
  marker() {
    const ms = G.ms;
    if (G.obj === 0) return { x: RS.SH.x, y: RS.SH.y + 60, r: 200, label: 'SHRINE' };
    const gr = ms.relics.find(R => R.state === 'ground'); if (gr) return { x: gr.x, y: gr.y, r: 26, label: 'DROPPED RELIC' };
    if (G.obj === 1) { const f = nearestFriend(RS.SH) || RS.SH; let b = null, bd = 1e9; for (const R of ms.relics) if (R.state === 'altar') { const d = hyp(R.x - f.x, R.y - f.y); if (d < bd) { bd = d; b = R; } } if (b) return { x: b.x, y: b.y, r: 30, label: 'ALTAR', prog: b.lift }; }
    return { x: RS.DZ.x, y: RS.DZ.y, r: 140, label: 'LANDER' };
  },
  sub() {
    const ms = G.ms, st = k => ms.relics.filter(R => R.state === k).length;
    if (G.obj === 0) return null;
    return { f: (3 - st('altar')) / 3, txt: `${3 - st('altar')} lifted · ${st('carried')} carried · ${st('ground')} on the ground · ${ms.home} aboard` };
  },
  fail: () => false,
  ledger(win) { return [['Cash, per relic', G.ms.home * 90000], ['All three', win ? 30000 : 0]]; },
  scout: () => [RS.STEPS, RS.SH],
};

// ---------- Cutwater yard: river Jackals took a black-market crate ----------
const CW = { DZ: { x: 700, y: 2250 }, LANDER: { x: 830, y: 2320 }, Y: { x: 900, y: 780 }, GATE: { x: 900, y: 1080 }, TRUCK: { x: 1010, y: 830 }, CAMP: { x: 900, y: 760 }, FORD: { x: 900, y: 1150 }, ROOK: { x: 610, y: 500 } };
const CW_RIVER = [[-40, 1440], [300, 1490], [700, 1450], [1100, 1490], [1500, 1430], [1840, 1470]];
const CW_ROAD = [[700, 2170], [720, 1900], [780, 1650], [800, 1460], [860, 1250], [900, 1080], [920, 900]];
const CW_EXIT = [[1100, 800], [1260, 780], [1450, 740], [1650, 720], [1830, 700]];
const CW_SEARCH = [{ x: 720, y: 690, a: 0.15 }, { x: 1080, y: 620, a: -0.4 }, { x: 790, y: 930, a: 1.45 }];
const CW_SHACKS = [[640, 820, 50, 34, 0.15], [1160, 900, 54, 34, -0.1], [960, 560, 60, 34, 0.05], [1180, 700, 44, 32, 1.4], [600, 600, 46, 30, -0.3]];
const CW_WALLS = [[740, 1050, 0.1, 70], [1060, 1050, -0.1, 70], [560, 920, 1.3, 64], [1240, 960, -1.3, 64], [560, 700, 1.5, 60], [820, 470, 0.05, 70], [1060, 470, -0.05, 70], [1560, 660, 0.1, 56], [1580, 800, -0.1, 56]];
const CW_BLOCK = { x: 1590, y: 728 };
MISSIONS.heist = {
  id: 'heist', type: 'Recovery',
  title: () => 'Take back the sealed crate',
  lede: () => 'The Cutwater crew are river Jackals who work the barges on the Blackwater. They hijacked a black-market truck and kept one sealed crate. It is in one of three marked containers in their yard. Get into the yard, search the containers, load the crate onto their flatbed and drive it out on the east road. They carry rifles, and a Rook is parked in the yard.',
  objectives: () => ['Get into Cutwater yard', 'Find the crate in the containers', 'Get the flatbed running', 'Drive the crate out on the east road'],
  vars: () => ({ D: 'DRIVER', FENCE: fenceOf(CTX.c).name }),
  lines: {
    start: [['VENN', '{FENCE}. The Cutwater crew took a truck of mine on the river road, and they kept one crate.'], ['VENN', 'Black, sealed, my buyer\'s mark. Do not open it. I will know.']],
    o1: [['{S}', 'Inside the yard. Containers everywhere.'], ['DISPATCH', 'Three of them are marked. One has her crate.']],
    empty: [['{S}', 'Nothing. Engine parts.'], ['{S}', 'Empty. Just tyres.'], ['{S}', 'Kestrel drill bits. Not our problem.']],
    o2: [['{S}', 'Found it. Black crate, a seal with a V on it.'], ['VENN', 'That is mine. Get it on wheels.']],
    alarm: [['JACKAL', 'Cutwater, Cutwater, they are in the yard! Everybody back!'], ['{S}', 'They are calling for help on an open channel.']],
    rook: [['DISPATCH', 'The Rook in the yard is starting up.']],
    o3: [['DRIVER', 'Flatbed is running and the crate is strapped down. Which way?'], ['DISPATCH', 'East road, out of the yard. Escort it.']],
    reinf: [['{S}', 'More of them coming down the north road!'], ['DISPATCH', 'Jackal boats on the river. They are landing men.']],
    contested: [['{S}', 'Cannot work on the truck with them shooting at us.']],
    waiting: [['{D}', 'I am not driving out alone. Stay with the truck.']],
    rolling: [['{D}', 'Clear. Rolling.'], ['{D}', 'Moving again.']],
    haulerLow: [['{D}', 'Engine is smoking! I will not last much more!']],
    win: [['DRIVER', 'Out of the yard and clear.'], ['VENN', 'My crate, untouched. I knew you were professionals.']],
    lose: [['VENN', 'You burned my crate. We will discuss this another time.']],
    ambient: [['ECHO', 'Anyone else hear something ticking in that crate?'], ['VENN', 'Nobody heard anything.']],
  },
  map() {
    this.P = CW;
    const sobst = []; for (const S of CW_SEARCH) for (const k of [-12, 12]) sobst.push([S.x + Math.cos(S.a + Math.PI / 2) * k, S.y + Math.sin(S.a + Math.PI / 2) * k, 12]);
    const obst = [...CW_SHACKS.map(([x, y, w, h]) => [x, y, Math.max(w, h) / 2 - 3]), ...sobst, [CW.LANDER.x, CW.LANDER.y, 50]];
    return { w: 1800, h: 2400, seed: 5150 + (CTX.c.id % 5), treeN: 260, brushN: 60,
      clear: [[CW.DZ.x, CW.DZ.y, 250, 'soil'], [CW.Y.x, CW.Y.y, 400, 'camp'], [1200, 1380, 100, 'small'], [CW_BLOCK.x, CW_BLOCK.y, 110, 'small']],
      roads: [{ pts: CW_ROAD, w: 40 }, { pts: [[920, 900], ...CW_EXIT], w: 38 }, { pts: [[880, 520], [860, 250], [880, -40]], w: 30 }],
      streams: [{ pts: CW_RIVER, w: 120, bridges: [[800, 1460]], fords: [[1500, 1430]] }],
      brushF: [[560, 1250, 50], [1250, 1200, 50], [500, 1700, 48], [1100, 1700, 48], [400, 500, 46], [1400, 500, 46]],
      obst, block: obst.filter(o => o[2] > 11).map(([x, y, r]) => [x, y, r * 0.85]),
      covers: CW_WALLS.map(([x, y]) => ({ x, y, r: 26 })),
      paint: g => {
        paintDZ(g, CW.DZ, CW.LANDER, 'DZ-18', -0.35);
        const s0 = ctx; ctx = g;
        CW_SHACKS.forEach(([x, y, w, h, a], i) => shackAt(g, x, y, w, h, a, 61 + i * 7));
        for (const [x, y, a, len] of CW_WALLS) junkWall(g, x, y, a, len, (x * 5 + y) | 0);
        CW_SEARCH.forEach((S, i) => { containerAt(g, S.x, S.y, S.a, ['#3f5a5a', '#7a3a2a', '#5a5c55'][i]); g.fillStyle = 'rgba(230,223,203,.8)'; g.save(); g.translate(S.x, S.y); g.rotate(S.a); g.fillRect(-4, -20, 8, 8); g.restore(); });
        // the barge dock on the river
        g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(1166, 1356, 90, 40); g.fillStyle = '#4f4231'; g.fillRect(1160, 1350, 90, 40); g.strokeStyle = 'rgba(30,22,14,.7)'; g.lineWidth = 1; for (let x = 1164; x < 1250; x += 6) { g.beginPath(); g.moveTo(x, 1350); g.lineTo(x, 1390); g.stroke(); }
        g.fillStyle = '#3a3b36'; g.fillRect(1180, 1400, 70, 26); g.fillStyle = '#5a5c55'; g.fillRect(1186, 1404, 58, 18); jackalFlag(g, 1250, 1350);
        for (const [x, y, a, c] of [[1020, 500, 0.2, '#5a5c55'], [1046, 512, 0.25, '#4f6460']]) prop(g, 'container', x, y, { a, col: c });
        for (const [x, y] of [[680, 760], [692, 772], [1130, 820], [1118, 808]]) prop(g, 'drum', x, y);
        for (const [x, y] of [[840, 640], [852, 652], [1000, 980], [1012, 968]]) prop(g, 'crate', x, y);
        prop(g, 'tires', 760, 560); prop(g, 'scrap', 1180, 560); prop(g, 'flood', 820, 720); prop(g, 'flood', 1000, 700); prop(g, 'jeep', 860, 1120, { a: 1.5 });
        // a checkpoint on the east road: a jeep and a junk barricade, with a gap the truck can squeeze through
        prop(g, 'jeep', CW_BLOCK.x + 30, CW_BLOCK.y - 44, { a: 1.3 }); jackalFlag(g, CW_BLOCK.x - 10, CW_BLOCK.y - 70); prop(g, 'drums', CW_BLOCK.x + 50, CW_BLOCK.y + 60);
        drawFirePit(g, 900, 760, 10); jackalFlag(g, 870, 700); jackalFlag(g, 940, 1060);
        stencilAt('CUTWATER', 900, 1000, 18, 'rgba(226,214,184,.35)');
        ctx = s0;
      } };
  },
  setup() {
    G.foe = 'jackals';
    G.ms = { searched: [false, false, false], search: [0, 0, 0], crateAt: Math.floor(Math.random() * 3), found: -1, beacon: 0, contested: false, beaconOn: false, hauler: null, alarm: false, reinf: false, rookOut: false, lowSaid: false, sayT: {} };
    opsStart(CW.DZ);
    obstacles.push({ x: CW.TRUCK.x, y: CW.TRUCK.y, r: 22, parkT: true });
    G.groups.towers = { breakAt: 0, fleeTo: 'edge', label: 'towers', n0: 0, broken: false };
    addTower(780, 1080, 'towers'); addTower(1020, 1080, 'towers');
    group('bridge', { breakAt: 0.4, fleeTo: 'camp' }, [['outlaw', 780, 1380], ['outlaw', 830, 1390], ['gunner', 800, 1350]]);
    group('dock', { breakAt: 0.4, fleeTo: 'camp' }, [['outlaw', 1180, 1330], ['outlaw', 1220, 1320], ['outlaw', 1200, 1300], ['gunner', 1240, 1340]]);
    group('gate', { breakAt: 0.4, fleeTo: 'camp' }, [['outlaw', 860, 1110], ['outlaw', 940, 1110], ['gunner', 900, 1140], ['outlaw', 900, 1170]]);
    const yard = []; const rnd = mulberry32(51);
    for (let i = 0; i < 14; i++) { const a = rnd() * TAU, r = 60 + rnd() * 250; yard.push([i % 3 === 2 ? 'gunner' : 'outlaw', CW.Y.x + Math.cos(a) * r, CW.Y.y + Math.sin(a) * r * 0.8]); }
    group('camp', { breakAt: 0.3, label: 'Cutwater crew' }, yard);
    group('exit', { breakAt: 0.4, label: 'checkpoint' }, [['outlaw', CW_BLOCK.x - 20, CW_BLOCK.y - 30], ['outlaw', CW_BLOCK.x + 10, CW_BLOCK.y + 34], ['gunner', CW_BLOCK.x + 30, CW_BLOCK.y], ['outlaw', CW_BLOCK.x - 30, CW_BLOCK.y + 20], ['outlaw', CW_BLOCK.x + 40, CW_BLOCK.y - 20]]);
    G.groups.rook = { breakAt: 0, fleeTo: 'edge', label: 'Rook', n0: 1, broken: false };
    G.ms.rook = spawnNative('hopper', CW.ROOK.x, CW.ROOK.y, 'rook', { face: 0.6, aim: 0.6, stay: true, parked: true });
  },
  start() { fenceSpeak(); for (const l of this.lines.start) sayLine(l, 2); },
  update(dt) {
    const ms = G.ms, r = ms.rook;
    if (!ms.rookOut && !r.dead && (r.hp < r.maxHp || ms.found >= 0 || (ms.alarm && G.t > ms.alarmT + 25))) { ms.rookOut = true; r.parked = false; const u = nearestFriend(r) || CW.Y; alertNative(r, u.x, u.y); sayKey('rook', {}, 2); sfx('horn'); }
    if (G.obj === 0 && anyUnitNear(CW.Y, 230)) completeObj();
    if (G.obj === 1) {
      CW_SEARCH.forEach((S, i) => {
        if (ms.searched[i]) return;
        const on = G.ents.some(e => (e.kind === 'soldier' || e.kind === 'pony' || e.kind === 'mech' || e.kind === 'veh') && !e.dead && !e.downed && hyp(e.x - S.x, e.y - S.y) < 44), hot = G.ents.some(e => isFoe(e) && !e.parked && hyp(e.x - S.x, e.y - S.y) < 80);
        if (on && !hot) { ms.search[i] = Math.min(1, ms.search[i] + dt / 4); if (ms.search[i] >= 1) { ms.searched[i] = true; sfx('clank', 0.7, S.x, S.y); if (i === ms.crateAt || ms.searched.filter(Boolean).length === 3) { ms.found = i; completeObj(); } else sayKey('empty', {}, 2); } }
      });
    }
    if (G.obj === 2 && beaconStep(ms, CW.TRUCK, 55, dt, 14)) {
      obstacles = obstacles.filter(o => !o.parkT);
      ms.hauler = addStruct({ kind: 'hauler', x: CW.TRUCK.x, y: CW.TRUCK.y, r: 22, a: -0.1, hp: 1500, maxHp: 1500, sight: 150, path: CW_EXIT.slice(), wi: 0, driving: true, state: 'idle', speed: 0, wheel: 0, arrived: false, disabled: false, name: 'VENN CRATE', cargo: 'venn', id: 9 });
      completeObj();
    }
    if (G.obj === 3 && ms.hauler.arrived) endGame(true);
  },
  onObj(i) {
    const ms = G.ms;
    sayKey('o' + i, {}, 2);
    if (i === 1 && !ms.alarm) { ms.alarm = true; ms.alarmT = G.t; sayKey('alarm', {}, 2); alertGroup('camp', CW.Y.x, CW.Y.y + 150); }
    if (i === 3) { edgeWave(threatList(['outlaw', 'outlaw', 'outlaw', 'gunner', 'outlaw', 'gunner', 'outlaw']), 'reinf', [[880, 380], [860, 300]], CW_EXIT[1], 3); edgeWave(threatList(['outlaw', 'outlaw', 'gunner', 'outlaw']), 'boats', [[1200, 1330], [1240, 1340]], CW_EXIT[2], 12); sayKey('reinf', {}, 2); }
  },
  onHauler(st) { const ms = G.ms, k = st === 'moving' ? 'rolling' : st; if (st === 'idle' || G.t - (ms.sayT[k] || -99) < 14) return; ms.sayT[k] = G.t; sayKey(k, {}, st === 'threat' ? 2 : 1); },
  onHit(e) { if (e.kind === 'hauler' && !G.ms.lowSaid && e.hp < e.maxHp * 0.35) { G.ms.lowSaid = true; sayKey('haulerLow', {}, 3); } },
  onHopperStun() {},
  drawExtra() {
    const ms = G.ms;
    if (!ms.hauler) drawHauler({ x: CW.TRUCK.x, y: CW.TRUCK.y, a: -0.1, id: 9, cargo: ms.found >= 0 ? 'venn' : 'empty' }, false);
    if (G.obj === 1) CW_SEARCH.forEach((S, i) => { if (!ms.searched[i] && ms.search[i] > 0) bar(S.x, S.y + 30, 40, ms.search[i], '#dcb24e'); });
    if (ms.found >= 0 && G.obj === 2) { const S = CW_SEARCH[ms.found]; drawVennCrate(S.x + Math.cos(S.a) * 34, S.y + Math.sin(S.a) * 34, 1, S.a); }
  },
  marker() {
    const ms = G.ms;
    if (G.obj === 0) return { x: CW.Y.x, y: CW.Y.y + 120, r: 200, label: 'CUTWATER YARD' };
    if (G.obj === 1) { const f = nearestFriend(CW.Y) || CW.Y; let b = -1, bd = 1e9; CW_SEARCH.forEach((S, i) => { if (ms.searched[i]) return; const d = hyp(S.x - f.x, S.y - f.y); if (d < bd) { bd = d; b = i; } }); if (b >= 0) return { x: CW_SEARCH[b].x, y: CW_SEARCH[b].y, r: 40, label: 'CONTAINER', prog: ms.search[b] }; }
    if (G.obj === 2) return { x: CW.TRUCK.x, y: CW.TRUCK.y, r: 55, label: 'FLATBED', prog: ms.beacon };
    if (G.obj === 3) return { x: CW_EXIT[CW_EXIT.length - 1][0] - 30, y: CW_EXIT[CW_EXIT.length - 1][1], r: 80, label: 'EAST ROAD' };
    return null;
  },
  sub() {
    const ms = G.ms;
    if (G.obj === 1) return { f: ms.searched.filter(Boolean).length / 3, txt: `${ms.searched.filter(Boolean).length} of 3 containers searched` };
    if (G.obj === 2) return beaconSub(ms);
    if (G.obj === 3) { const h = ms.hauler, st = { moving: 'rolling', waiting: 'waiting for escort', threat: 'under fire', idle: 'starting up' }[h.state] || ''; return { f: Math.max(0, h.hp) / h.maxHp, txt: `flatbed ${Math.ceil(Math.max(0, h.hp) / h.maxHp * 100)}% · ${st}` }; }
    return null;
  },
  fail: () => !!(G.ms.hauler && G.ms.hauler.dead),
  ledger(win) { return [['Cash', win ? 240000 : 0], ['Bounty', G.kills * 1000]]; },
  scout: () => [CW.GATE, CW.Y, CW_BLOCK],
};
