// ---------- shared ----------
function drawBeacon(e) {
  ctx.save(); ctx.translate(e.x, e.y);
  ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.arc(3, 4, 17, 0, TAU); ctx.fill();
  for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; ctx.save(); ctx.translate(Math.cos(a) * 16, Math.sin(a) * 16); ctx.rotate(a + Math.PI / 2); ctx.fillStyle = i % 2 ? '#76664a' : '#8a7853'; rrect(ctx, -5.5, -3, 11, 6, 3); ctx.fill(); ctx.restore(); }
  ctx.strokeStyle = '#2b2c28'; ctx.lineWidth = 2; for (const a of [0.5, 2.6, 4.7]) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * 10, Math.sin(a) * 10); ctx.stroke(); }
  ctx.fillStyle = e.dead ? '#262722' : '#4c4e47'; ctx.fillRect(-4.5, -4.5, 9, 9); hazard(ctx, -4.5, 3, 9, 2);
  const on = !e.dead && Math.sin((G ? G.t : 0) * 5) > 0;
  if (on) glowAt(0, 0, 26, 0.3);
  ctx.fillStyle = on ? '#e8c870' : '#5a4a2a'; ctx.beginPath(); ctx.arc(0, 0, 2.4, 0, TAU); ctx.fill();
  ctx.restore();
}
const drawStruct = e => e.inst === 'beacon' ? drawBeacon(e) : e.L && e.L.drawStruct ? e.L.drawStruct(e) : (SITE_KITS[e.inst] || SITE_KITS.drill).draw(e);
// ---------- hold the claim: after a beacon goes in, the crew lands and the Oskai counterattack ----------
function holdBegin(P, o) {
  const ms = G.ms;
  ms.hold = { t0: G.t, T: o.T || 90, i: 0, waves: o.waves, P, hitT: -99, lowSaid: false, label: o.label || 'CLAIM' };
  ms.post = addStruct({ kind: 'rig', inst: 'beacon', x: P.x, y: P.y, r: 13, hp: o.hp || 1000, maxHp: o.hp || 1000, sight: 220, spin: 0, lv: 1 });
  sayKey('holdStart', {}, 3);
}
function holdStep() {
  const ms = G.ms, h = ms.hold; if (!h) return false;
  const el = G.t - h.t0;
  while (h.i < h.waves.length && el >= h.waves[h.i].at) {
    const w = h.waves[h.i]; h.i++;
    if (w.canoes && M.launchCanoes) M.launchCanoes('canoes' + h.i);
    else spawnWave(w, 'hold' + h.i, h.P);
    const dirs = [...new Set((w.dirs || []).map(d => DIR_NAME[d] || 'the tunnels'))];
    sayKey(h.i === h.waves.length ? 'holdLast' : w.canoes ? 'canoes' : 'holdWave', { DIR: joinList(dirs) || 'the river' }, 2); sfx('horn');
  }
  if (el >= h.T) { endGame(true); return true; }
  return false;
}
function holdHit(e) { const ms = G.ms, h = ms.hold; if (!h || e !== ms.post) return; if (G.t - h.hitT > 14) { h.hitT = G.t; sayKey('postHit', {}, 2); } if (!h.lowSaid && e.hp < e.maxHp * 0.45) { h.lowSaid = true; sayKey('postLow', {}, 3); } }
function holdSub() { const ms = G.ms, h = ms.hold, p = ms.post, f = clamp((G.t - h.t0) / h.T, 0, 1); return { f, txt: `digging in ${Math.floor(f * 100)}% · beacon ${Math.ceil(Math.max(0, p.hp) / p.maxHp * 100)}%` }; }
function holdMarker() { const h = G.ms.hold; return { x: h.P.x, y: h.P.y, r: 60, label: h.label, prog: clamp((G.t - h.t0) / h.T, 0, 1) }; }
const holdFail = () => !!(G.ms.post && G.ms.post.dead);
const compass = a => { const d = ((a * 180 / Math.PI) % 360 + 360) % 360; return d < 45 || d >= 315 ? 'east' : d < 135 ? 'south' : d < 225 ? 'west' : 'north'; };
const WAVE_LINES = [['RIG', 'Motion sensors tripping on the {DIR} side.'], ['{S}', 'Movement {DIR}. Lots of it.'], ['DISPATCH', 'Seismics picked up footfalls from the {DIR}. Here they come.']];
function makeWaves(dirs, base) {
  return base.map(w => ({ ...w, dirs: shuffle(dirs).slice(0, Math.min(dirs.length, w.n || 1)) }));
}
const SITE_WAVES = [{ at: 12, s: 6, a: 2, n: 1 }, { at: 60, s: 9, a: 5, n: 2 }, { at: 112, s: 11, a: 6, b: 1, n: 2 }, { at: 165, s: 12, a: 7, b: 1, n: 2 }, { at: 215, s: 16, a: 9, b: 2, n: 3 }];
function runWaves(target, prefix, mul, extraB) {
  const ms = G.ms, W5 = ms.waves;
  if (ms.waveI < W5.length && G.t >= W5[ms.waveI].at) {
    const w = W5[ms.waveI], ww = { ...w, s: w.s * (mul || 1), a: w.a * (mul || 1), b: (w.b || 0) + (extraB || 0) };
    spawnWave(ww, prefix + ms.waveI, target); ms.waveI++;
    if (ms.waveI === W5.length) sayKey('lastWave', {}, 2); else sayKey('wave', { DIR: joinList(w.dirs.map(d => DIR_NAME[d])) }, 2);
    sfx('horn');
  }
}

// ---------- site defence ----------
MISSIONS.defend = {
  id: 'defend', type: 'Defend',
  title: () => `Hold ${CTX.site.name}`,
  lede: () => { const st = INST[CTX.site.inst].struct; return CTX.c.foe === 'jackals' ? `Jackal outlaws are driving in to strip ${CTX.site.name} while the ${st} is mid-shift. They have rifles and a few machine guns, so keep the squads behind the sandbags. Hold until the shift ends.` : `The ${st} at ${CTX.site.name} is mid-shift and the noise has stirred up the jungle. Hold until the shift ends. If the ${st} falls, the site is wrecked or overrun.`; },
  objectives: () => [`Keep the ${INST[CTX.site.inst].struct} running until the shift ends`],
  HOLD: 260,
  vars: () => ({ SITE: CTX.site.name, RIG: INST[CTX.site.inst].struct }),
  lines: {
    start: [['DISPATCH', "{SITE}, Dispatch. The {RIG} is mid-shift and the Oskai are coming. Hold until it's done."], ['RIG', 'The {RIG} is running. The noise will bring them, so get comfortable.'], ['MULE', "Old Mule on station. She's grumbling, but she's here."]],
    wave: WAVE_LINES, lastWave: [['RIG', "That's a lot of noise from the jungle. This is the big one."]],
    depth1: [['RIG', 'Third of the way through the shift. Output looks clean.']], depth2: [['RIG', 'Two thirds. Running hot, but we are fine.']], depth3: [['RIG', 'Almost there, hold them!']],
    rigHit: [['RIG', "They're on the {RIG}! Get them off!"], ['RIG', "Something's chopping at the {RIG}!"]],
    rigLow: [['RIG', "The {RIG} is at half! I can't keep it running through this much longer!"]],
    turretLost: [['RIG', 'Lost a turret. That sector is open.']],
    wallHit: [['RIG', "They're cutting at the fence!"], ['{S}', 'Contacts on the wire!']],
    breach: [['RIG', 'They cut through the {DIR} side! They are inside the wire!']],
    win: [['RIG', 'Shift done. Output is out. Beautiful.'], ['DISPATCH', 'Nice work. {SITE} stays ours.']],
    lose: [['RIG', "The {RIG} is gone! Pull back, pull back!"]],
    ambient: [['RIG', 'Pressure steady. Keep it that way.'], ['BRAVO', 'I can feel that machine in my teeth.']],
  },
  map: () => siteSpec(CTX.site, CTX.st, 'defend'),
  edgeAt: d => siteEdge(G.ms && G.ms.L, d),
  setup() {
    const L = siteLay(CTX.site), B = L.B;
    G.ms = { L, waveI: 0, depthSaid: 0, rigHitT: -99, rigLowSaid: false, wallT: -99, waves: makeWaves(L.dirs, SITE_WAVES) };
    G.ms.rig = buildSite(CTX.site, CTX.st, 'defend');
    spawnMech(L.mech[0], L.mech[1], L.mech[2] ?? -Math.PI / 2);
    spawnSquads(CTX.team, L.hold[0], L.hold[1], -Math.PI / 2);
    G.heal = { x: B.x, y: B.y, r: L.healR };
    exploreCircle(B.x, B.y, L.exploreR);
    lifeStart(L);
  },
  start() { for (const l of (G.foe === 'jackals' ? FOE_LINES.jackals.defendStart : this.lines.start)) sayLine(l, 2); },
  update() {
    const ms = G.ms; runWaves(ms.L.target || ms.L.B, 'w', ms.L.waveMul ? ms.L.waveMul(CTX.st) : 1, 0); lifeTick(ms.L);
    const f = G.t / this.HOLD;
    if (ms.depthSaid < 3 && f > [0.33, 0.66, 0.91][ms.depthSaid]) { ms.depthSaid++; sayKey('depth' + ms.depthSaid, {}, 1); }
    if (G.t >= this.HOLD) endGame(true);
  },
  onHit(e) {
    const ms = G.ms;
    if (e.kind === 'wall' && G.t - ms.wallT > 22) { ms.wallT = G.t; sayKey('wallHit', {}, 1); }
    if (e !== ms.rig) return;
    if (G.t - ms.rigHitT > 15) { ms.rigHitT = G.t; sayKey('rigHit', {}, 2); }
    if (!ms.rigLowSaid && e.hp < e.maxHp * 0.5) { ms.rigLowSaid = true; sayKey('rigLow', {}, 3); }
  },
  onWallDown(e) { if (e.team === 'p') sayKey('breach', { DIR: compass(e.am) }, 2); },
  onStructLost(e) { if (e.kind === 'turret') sayKey('turretLost', {}, 2); },
  marker: () => { const r = G.ms.rig; return { x: r.x, y: r.y, r: r.r + 34, label: INST[CTX.site.inst].struct.toUpperCase() }; },
  drawExtra() { drawSiteLife(G.ms.L); },
  sub() { const f = clamp(G.t / this.HOLD, 0, 1); return { f, txt: `shift ${Math.floor(f * 100)}% · wave ${G.ms.waveI}/5` }; },
  fail: () => G.ms.rig.dead,
  ledger() { const r = G.ms.rig, rf = Math.max(0, r.hp) / r.maxHp; let fence = 0; for (const rg of G.rings) for (const s of rg.segs) if (s.dead) fence += 4000; return [['Bounty', G.kills * 1600], [`${INST[CTX.site.inst].name} repairs`, -Math.round((1 - rf) * 60000)], ['Fence repairs', -fence]]; },
  scout: () => [],
};

// ---------- main base ----------
const BASE_WAVES = [{ at: 12, s: 8, a: 3, n: 2 }, { at: 60, s: 11, a: 6, n: 2 }, { at: 110, s: 13, a: 7, b: 1, n: 3 }, { at: 160, s: 14, a: 8, b: 1, n: 2 }, { at: 200, s: 18, a: 10, b: 2, n: 4 }];
const WALL_REPAIR = { palisade: 6000, scrap: 12000, fortress: 20000 };
const BASE_POSTS = [[940, 930], [1050, 832], [940, 1000], [1180, 832], [952, 1066], [1050, 1074]];
// trucks that drive in through the gate, round the motor pool and back out (walk mode only)
// in base coordinates; they start and end off the top of the live map, however far the base has been shifted
function truckRoute() { const top = -60 - BOFF.y; return [[986, top], [986, 1150], [994, 1215], [938, 1262], [952, 1318], [1000, 1336], [1048, 1318], [1062, 1262], [1006, 1215], [1014, 1150], [1014, top]]; }
function truckPos(tr) {
  const P = tr.path; let d = tr.d;
  for (let i = 0; i < P.length - 1; i++) { const [ax, ay] = P[i], [bx, by] = P[i + 1], L = hyp(bx - ax, by - ay); if (d <= L) return { x: ax + (bx - ax) * d / L, y: ay + (by - ay) * d / L, a: Math.atan2(by - ay, bx - ax) }; d -= L; }
  const [ex, ey] = P[P.length - 1]; return { x: ex, y: ey, a: -Math.PI / 2 };
}
MISSIONS.base = {
  id: 'base', type: 'Defend',
  title: () => 'Hold Scrapline Main',
  lede: () => CTX.c.foe === 'jackals' ? 'Jackal trucks and two Rook walkers are coming for Scrapline Main. They have rifles and machine guns. Keep the command post standing.' : B_('walls') ? `A war band big enough to try the ${BLD.walls.lv[B_('walls')].n.toLowerCase()} is coming. They will hack at the wall until it gives. Keep the command post standing.` : 'A war band is coming for the main base itself. Every building can be burned, and if the command post falls the whole base pays for it.',
  objectives: () => ['Keep the command post standing'],
  HOLD: 240,
  lines: {
    start: [['DISPATCH', 'Main base, this is it. A war band is coming at us. Everyone on the line.'], ['MULE', 'Defending my own cave. Finally a fight I care about.'], ['BRAVO', 'Garrison is up. They are not getting into the mountain.']],
    wave: [['DISPATCH', 'Contacts on the {DIR} approach!'], ['{S}', 'Movement {DIR}! Here they come!']],
    lastWave: [['DISPATCH', 'Everything they have is coming at once. Hold!']],
    cmdHit: [['DISPATCH', "They're at the command post! I can hear them on the walls!"]],
    wallHit: [['DISPATCH', "They're at the wall and hacking at it."], ['{S}', 'Wall contact! They are trying to cut through!'], ['DISPATCH', 'The wall is holding. For now.']],
    breach: [['DISPATCH', 'Breach on the {DIR} wall! They are inside!'], ['{S}', 'The {DIR} wall is down! Plug that hole!']],
    bldLost: [['DISPATCH', "We lost the {BLD}. Somebody's paying for that."]],
    turretLost: [['DISPATCH', 'Turret down.']],
    win: [['DISPATCH', "They're pulling back. Scrapline Main holds."]],
    lose: [['DISPATCH', 'Command post is burning! Everyone fall back to the pad!']],
    ambient: [['DISPATCH', 'Never thought I would miss the quiet.']],
  },
  map: baseWorldSpec,
  edgeAt: baseEdgeAt,
  setup() {
    const B = bw(BASE_B.x, BASE_B.y);
    G.ms = { waveI: 0, cmdHitT: -99, wallT: -99, waves: baseWaves() };
    G.ms.blds = buildBase(BOFF); G.ms.cmd = G.ms.blds.find(b => b.type === 'cmd');
    { const p = bw(1000, 1150); spawnMech(p.x, p.y, -Math.PI / 2); }
    spawnSquads([...CTX.team, ...SAVE.garrison], 0, 0, -Math.PI / 2, BASE_POSTS.map(([x, y]) => [x + BOFF.x, y + BOFF.y]));
    G.squads.forEach((sq, i) => { if (i >= CTX.team.length) sq.garrison = true; });
    const med = G.ms.blds.find(b => b.type === 'med');
    G.heal = med ? { x: med.x, y: med.y, r: 180 } : { x: B.x, y: B.y - 80, r: 200 };
    const cb = clearBox(); exploreCircle(1000 + BOFF.x, (cb.y0 + 1100) / 2 + BOFF.y, hyp(cb.x1 - 1000, (1100 - cb.y0) / 2) + 120); exploreCircle(B.x, B.y + 200, 300);
  },
  start() { for (const l of (G.foe === 'jackals' ? FOE_LINES.jackals.baseStart : this.lines.start)) sayLine(l, 2); },
  update() { const k = baseWaveScale(); runWaves(bw(BASE_B.x, BASE_B.y), 'bw', k.mul, k.b); if (G.t >= baseHold() && G.ms.waveI >= G.ms.waves.length) endGame(true); },
  onHit(e) {
    const ms = G.ms;
    if (e === ms.cmd && G.t - ms.cmdHitT > 15) { ms.cmdHitT = G.t; sayKey('cmdHit', {}, 2); }
    if (e.kind === 'wall' && G.t - ms.wallT > 25) { ms.wallT = G.t; sayKey('wallHit', {}, 1); }
  },
  onWallDown(e) { if (e.team === 'p') sayKey('breach', { DIR: compass(e.am) }, 3); },
  onStructLost(e) { if (e.kind === 'bld') sayKey('bldLost', { BLD: e.name }, 2); else if (e.kind === 'turret') sayKey('turretLost', {}, 1); },
  marker: () => null,
  sub() { const c = G.ms.cmd; return { f: Math.max(0, c.hp) / c.maxHp, txt: `command post ${Math.ceil(Math.max(0, c.hp) / c.maxHp * 100)}% · ${fmt(Math.max(0, baseHold() - G.t))} left` }; },
  fail: () => G.ms.cmd.dead,
  ledger() {
    let rep = 0, wall = 0;
    for (const b of G.ms.blds) rep += b.dead ? 30000 : Math.round((1 - b.hp / b.maxHp) * 25000);
    for (const rg of G.rings) for (const s of rg.segs) if (!s.buried) wall += s.dead ? WALL_REPAIR[s.style] : Math.round((1 - s.hp / s.maxHp) * WALL_REPAIR[s.style] * 0.5);
    return [['Bounty', G.kills * Math.round(2000 / (1 + 0.35 * B_('walls')) / 100) * 100], ['Building repairs', -rep], ['Wall repairs', -wall]];
  },
  scout: () => [],
};

// ---------- retake (any site) ----------
const OCC = [[-60, -60], [60, -60], [-80, 0], [80, 0], [0, -90], [-40, 80], [40, 80], [-100, -80], [100, -80]];
const OCC_A = [[0, -140], [-120, -20], [120, -20], [-50, -160], [50, -160]];
MISSIONS.retake = {
  id: 'retake', type: 'Retake',
  title: () => `Retake ${CTX.site.name}`,
  lede: () => { const K = SITE_KITS[CTX.site.inst]; return `The Oskai took ${CTX.site.name} and they are living in our ${INST[CTX.site.inst].struct}.${K.always ? ' They closed the palisade behind them, so bring something that breaks logs.' : ''} Land at the bottom of the supply road, push up, clear them out and get it running again.`; },
  objectives: () => ['Push up the supply road', `Clear the Oskai out of ${CTX.site.name}`, `Restart the ${INST[CTX.site.inst].struct}`],
  vars: () => ({ SITE: CTX.site.name, RIG: INST[CTX.site.inst].struct }),
  lines: {
    start: [['DISPATCH', '{SITE} is in Oskai hands. Walk up the supply road, clear them out and get the {RIG} running again.'], ['{S}', 'Moving up the road. Watch the ditches.']],
    walls: [['MULE', "They shut the gate on us. Fine. I'll make a new one."]],
    o1: [['{S}', "Eyes on {SITE}. They've made themselves at home in our {RIG}."]],
    o2: [['DISPATCH', "Site's clear. Get someone on the {RIG} controls and restart it."]],
    counter: [['BRAVO', 'Here they come again!'], ['MULE', 'They want it back. Tough.']],
    contested: [['DISPATCH', "Can't restart with them crawling over it. Clear the {RIG}!"]],
    win: [['RIG', "It's running! {SITE} is back on the books."]],
    lose: [['DISPATCH', 'Pull back. {SITE} stays theirs for now.']],
  },
  map: () => siteSpec(CTX.site, CTX.st, 'ruins'),
  setup() {
    const L = siteLay(CTX.site), K = SITE_KITS[CTX.site.inst], RT = L.retake, B = RT.occC || L.B, t = CTX.site.tier, ctrl = { x: L.struct.x, y: L.struct.y };
    G.ms = { L, restart: 0, counter: false, contT: -99, rigOn: false, ctrl, wallSaid: false };
    buildSite(CTX.site, CTX.st, 'ruins');
    spawnMech(RT.mech[0], RT.mech[1], -Math.PI / 2);
    spawnSquads(CTX.team, RT.squad[0], RT.squad[1], -Math.PI / 2);
    G.heal = { x: RT.dz.x, y: RT.dz.y, r: 160 };
    exploreCircle(RT.dz.x, RT.dz.y, 300);
    const occ = [...(RT.occ || OCC.map(([x, y]) => [B.x + x, B.y + y])).map(([x, y]) => ['spear', x, y]), ...(RT.occA || OCC_A.map(([x, y]) => [B.x + x, B.y + y])).map(([x, y]) => ['archer', x, y])];
    if (t >= 2) occ.push(['beast', ...(RT.beast || [B.x, B.y + 120])]);
    if (t >= 3) occ.push(...(RT.extra || [['spear', B.x - 140, B.y + 60], ['spear', B.x + 140, B.y + 60], ['archer', B.x, B.y - 200]]));
    group('occ', { breakAt: 0.35, extra: K.always ? { keepRing: true } : {} }, occ);
    group('roadW', { breakAt: 0.34 }, RT.ambush[0]);
    group('roadE', { breakAt: 0.34 }, RT.ambush[1]);
    if (G.rings.length) for (const n of G.ents) if (n.team === 'n' && n.kind === 'archer' && n.group === 'occ') n.keep = G.rings[0];
  },
  start() { for (const l of this.lines.start) sayLine(l, 2); },
  count() { const B = G.ms.L.B, R = G.ms.L.retake.R; let n = 0; for (const e of G.ents) if (isFoe(e) && (e.group === 'occ' || hyp(e.x - B.x, e.y - B.y) < R)) n++; return n; },
  update(dt) {
    const ms = G.ms, RT = ms.L.retake;
    if (G.obj === 0 && anyUnitNear(RT.road, 130)) completeObj();
    if (G.rings.length && !ms.wallSaid && anyUnitNear(RT.wall, 140)) { ms.wallSaid = true; sayKey('walls', {}, 2); }
    if (G.obj === 1 && this.count() === 0) completeObj();
    if (G.obj === 2) {
      // (V25) only attackers on the controls' side of the fence contest them: one stuck outside the wire (under a scarp,
      // say) can't hold the restart forever
      const F = ms.L.fence, side = insideFence(F, ms.ctrl.x, ms.ctrl.y, 0);
      const on = anyUnitNear(ms.ctrl, 72), cont = G.ents.some(e => isFoe(e) && hyp(e.x - ms.ctrl.x, e.y - ms.ctrl.y) < 100 && insideFence(F, e.x, e.y, 0) === side);
      if (on && !ms.counter) { ms.counter = true; spawnWave({ dirs: ms.L.retake.counterDirs || ['N', 'E'], s: 7, a: 4, b: CTX.site.tier >= 2 ? 1 : 0 }, 'cw', ms.ctrl); sayKey('counter', {}, 2); sfx('horn'); }
      if (on && cont && G.t - ms.contT > 18) { ms.contT = G.t; sayKey('contested', {}, 2); }
      if (on && !cont) ms.restart = Math.min(1, ms.restart + dt / 25);
      if (ms.restart >= 1) { ms.rigOn = true; endGame(true); }
    }
  },
  onObj(i) { if (i === 1) sayKey('o1', {}, 2); if (i === 2) sayKey('o2', {}, 2); },
  drawExtra() { const c = G.ms.ctrl; drawStruct({ x: c.x, y: c.y, inst: CTX.site.inst, L: G.ms.L, lv: 1, dead: !G.ms.rigOn, spin: G.ms.rigOn ? G.t * 4 : 0.3 }); },
  marker() { const c = G.ms.ctrl, L = G.ms.L; return G.obj === 0 ? { x: L.retake.road.x, y: L.retake.road.y, r: 80, label: 'ROAD' } : G.obj === 1 ? { x: L.B.x, y: L.B.y, r: L.retake.R - 30, label: CTX.site.tag } : { x: c.x, y: c.y, r: 72, label: 'CONTROLS', prog: G.ms.restart }; },
  sub() { if (G.obj === 1) { const n = this.count(); return { f: clamp(n / 15, 0, 1), txt: `${n} still in the site` }; } if (G.obj === 2) return { f: G.ms.restart, txt: Math.floor(G.ms.restart * 100) + '% restarted' }; return null; },
  fail: () => false,
  ledger() { return [['Bounty', G.kills * 1600]]; },
  scout: () => [G.ms.L.B],
};

// ---------- free roam ----------
MISSIONS.tour = {
  id: 'tour', type: 'Free roam',
  title: () => CTX.site ? CTX.site.name : 'Scrapline Main',
  lede: () => '',
  objectives: () => ['Free roam. Pause to leave.'],
  vars: () => ({ SITE: CTX.site ? CTX.site.name : 'Scrapline Main' }),
  lines: {
    startBase: [['DISPATCH', 'Welcome home, Mule. Try not to step on anything expensive.'], ['MULE', 'Taking her for a walk. Stretch the knees.']],
    startSite: [['RIG', '{SITE} here. Come to admire the view?'], ['MULE', 'Just checking on the place.']],
    ambient: [['DISPATCH', 'Quartermaster says the coffee is gone again.'], ['RIG', 'Shift change in ten.'], ['ALPHA', 'Quiet day. I could get used to this.'], ['MULE', 'Never had a home this big. Still smells like diesel.'], ['DISPATCH', 'Albatross crew, your prop wash knocked over the laundry again.']],
  },
  map: () => { if (CTX.site) { BOFF = { x: 0, y: 0 }; return siteSpec(CTX.site, CTX.st, 'tour'); } return baseWorldSpec(); },
  edgeAt: d => CTX.site ? edgePoint(d) : baseEdgeAt(d),
  setup() {
    G.tour = true; G.noFog = true;
    const ms = G.ms = { workers: [], patrolT: 2, pts: [] };
    let B, wpos;
    if (CTX.site) {
      const L = ms.L = siteLay(CTX.site), T = L.tour; B = L.B; ms.rig = buildSite(CTX.site, CTX.st, 'tour');
      ms.pts.push(...T.pts.map(p => p.slice()));
      spawnMech(T.mech[0], T.mech[1], T.mech[2] ?? -Math.PI / 2);
      spawnSquads(CTX.team, T.squad[0], T.squad[1], -Math.PI / 2);
      wpos = T.workers; lifeStart(L);
    } else {
      B = BASE_B; ms.blds = buildBase(BOFF);
      ms.pts.push([1000, 1240], [900, 1290], [1100, 1290], [1300, 1270], [1380, 1340], [660, 1260], [690, 1330], [1000, 1460], [1180, 832], [940, 860], [1370, 900]);
      for (const id of ['mine', 'med', 'refinery', 'depot', 'quarters']) if (isBuilt(id)) { const [dx, dy] = BLD[id].at; ms.pts.push([B.x + dx, B.y + dy + 70]); }
      if (B_('hangar') >= 2) ms.pts.push([1490, 1440]); if (B_('barracks') >= 3) ms.pts.push([600, 1455]); if (B_('mine') >= 3) ms.pts.push([180, 1160], [104, 1314], [340, 850]);
      if (B_('armory')) ms.pts.push([410, 1240]); if (B_('armory') >= 2) ms.pts.push([336, 1470]); if (B_('power')) ms.pts.push([1620, 1250]); if (B_('power') >= 2) ms.pts.push([1700, 1420]); if (B_('training')) ms.pts.push([700, 620], [820, 650]);
      if (B_('walls')) { const w = wallBox(); ms.pts.push([w.x0 + 60, w.y0 + 60], [w.x1 - 60, w.y0 + 60], [880, w.y0 + 70], [1120, w.y0 + 70], [w.x0 + 60, (w.y0 + 900) / 2], [w.x1 - 60, (w.y0 + 900) / 2]); }
      const L = 2950 + 2 * BOFF.y; ms.trucks = [{ path: truckRoute(), d: 300 + BOFF.y, kind: 'box', wait: 0 }, { path: truckRoute(), d: 300 + BOFF.y + L / 2, kind: 'ore', wait: 0 }];
      // everything above was laid out in base coordinates: move the patrol points into the world
      ms.pts = ms.pts.map(([x, y]) => [x + BOFF.x, y + BOFF.y]);
      { const p = walkerBay(CTX.walker || 'mule'); spawnMech(p.x + BOFF.x, p.y + 6 + BOFF.y, p.face ?? -Math.PI / 2); }
      const all = [...CTX.team, ...SAVE.garrison];
      spawnSquads(all, 0, 0, -Math.PI / 2, all.map((_, i) => { const [x, y] = i < CTX.team.length ? [1056 + i * 46, 828] : BASE_POSTS[4 + (i - CTX.team.length) % 2]; return [x + BOFF.x, y + BOFF.y]; }));
      G.squads.forEach((sq, i) => { if (i >= CTX.team.length) sq.garrison = true; });
      wpos = [[910, 1260], [1090, 1250], [1300, 1340], [690, 1290], [940, 960], [1370, 900], ...yardCrewPosts()].map(([x, y]) => [x + BOFF.x, y + BOFF.y]);
    }
    wpos.forEach(([x, y], i) => ms.workers.push(add({ team: 'p', kind: 'crew', name: 'Worker', x: x + rr(-20, 20), y: y + rr(-20, 20), r: 6, hp: 35, maxHp: 35, face: rr(0, 6), sight: 0, post: { x, y }, work: rr(0, 3), civ: i % 3 === 2 })));
    G.heal = null;
  },
  start() { for (const l of this.lines[CTX.site ? 'startSite' : 'startBase']) sayLine(l, 1); },
  update(dt) {
    const ms = G.ms;
    if ((ms.patrolT -= dt) <= 0) { ms.patrolT = rr(9, 15); for (const sq of G.squads) if (!G.sel.has(sq) && !(G.mode === 'pilot' && G.follow)) { const p = pick(ms.pts); sq.order = { type: 'hold', x: p[0] + rr(-30, 30), y: p[1] + rr(-30, 30) }; } }
    for (const w of ms.workers) if (!w.dead && hyp(w.post.x - w.x, w.post.y - w.y) < 10 && Math.random() < dt * 0.2) { const p = pick(ms.pts); w.post = { x: p[0] + rr(-40, 40), y: p[1] + rr(-40, 40) }; }
    for (const b of ms.blds || []) if (b.type === 'refinery' && Math.random() < dt * 1.5) smoke(b.x - 56, b.y + 42, 6, 26, '70,72,66');
    for (const tr of ms.trucks || []) { const L = tr.path.reduce((a, p, i, P) => a + (i ? hyp(p[0] - P[i - 1][0], p[1] - P[i - 1][1]) : 0), 0); const p = truckPos(tr); if (tr.wait > 0) { tr.wait -= dt; continue; } tr.d += dt * (p.y > 1180 ? 26 : 46); if (Math.abs(p.y - 1336) < 3 && !tr.parked) { tr.parked = true; tr.wait = 6; } if (p.y < 1200) tr.parked = false; if (tr.d >= L) { tr.d = 0; tr.wait = rr(3, 8); tr.kind = pick(['box', 'ore', 'tank', 'flat']); } }
    if (ms.L) lifeTick(ms.L);
    if (CTX.site && CTX.site.inst === 'glass' && ms.rig && Math.random() < dt * 2) smoke(ms.rig.x + rr(-60, 60), ms.rig.y + rr(-30, 30), 5, 18, '170,196,190');
  },
  drawExtra() {
    for (const tr of G.ms.trucks || []) { const p = truckPos(tr); drawTruck(p.x + BOFF.x, p.y + BOFF.y, p.a, tr.kind); }
    if (G.ms.L) drawSiteLife(G.ms.L);
  },
  marker: () => null, sub: () => null, fail: () => false, ledger: () => [], scout: () => [],
};
