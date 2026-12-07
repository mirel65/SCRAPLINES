// ================= V31: the Varr and the desert beasts =================
// Varr: in a desert mission (M.desert) every spear and archer is a Varr (drawn veiled, a little lighter: 85% hp);
// 'beast' (a Thornback) becomes a spineback. New kinds: 'pot' (pot-thrower), 'skitter' (sandskitter), 'spine'
// (spineback; rider: true carries a Varr chief), 'maw' (the Deepmaw while it is above the sand; spawnMaw makes one).
NAT.pot = { r: 7, hp: 40, run: 58, walk: 26, dmg: 0, rate: 0 };
NAT.skitter = { r: 6, hp: 28, run: 92, walk: 40, dmg: 9, rate: 0.75 };
NAT.spine = { r: 17, hp: 520, run: 44, walk: 20, dmg: 34, rate: 1.6 };
NAT.maw = { r: 30, hp: 4200, run: 0, walk: 0, dmg: 0, rate: 0 };
REC_NATIVE.pot = 'Pot-throwers'; REC_NATIVE.skitter = 'Sandskitters'; REC_NATIVE.spine = 'Spinebacks'; REC_NATIVE.maw = 'Deepmaws';
ARMOR.mech.fire = 0.5; ARMOR.mech.maw = 0;
const DS_VARR_HP = 0.85, DS_VARR_MUL = 1.6;
const dsDesertNow = () => !!(M && M.desert);
const _dsSpawnNative = spawnNative;
spawnNative = function (kind, x, y, group, extra) {
  extra = extra || {};
  if (dsDesertNow() && kind === 'beast' && !extra.thornback) kind = 'spine';
  const n = _dsSpawnNative(kind, x, y, group, extra);
  if (dsDesertNow() && (kind === 'spear' || kind === 'archer' || kind === 'pot') && !extra.notVarr) { n.varr = true; if (extra.hp === undefined) { n.hp = n.maxHp = Math.round(n.maxHp * DS_VARR_HP); } }
  if (kind === 'pot') { n.pot = true; n.varr = true; }
  if (kind === 'skitter') { n.mass = 1; if (n.burrow === undefined) n.burrow = !n.alert; n.idleT = 0; }
  if (kind === 'spine') { n.mass = 9; n.barW = 40; n.mmS = 7; n.charge = 0; n.recover = 0; n.cwind = 0; n.hitSet = null; if (n.rider) { n.hp = n.maxHp = n.maxHp + 160; } }
  return n;
};
// hold waves and edge waves in the desert come in larger numbers (M.varrMul, default 1.6)
const _dsSpawnWave = spawnWave;
spawnWave = function (w, gid, target) {
  if (dsDesertNow()) { const k = M.varrMul ?? DS_VARR_MUL; w = Object.assign({}, w, { s: Math.round(w.s * k), a: Math.round((w.a || 0) * k) }); }
  _dsSpawnWave(w, gid, target);
};
// varrGroup(id, opts, list): group() with the list grown by opts.mul (default M.varrMul or 1.6). Entries as group():
// [kind, x, y, extra]; kinds may be 'spear', 'archer', 'pot', 'skitter', 'spine', 'beast' (= spine).
function varrGroup(id, opts, list) {
  const k = (opts && opts.mul) ?? (M && M.varrMul) ?? DS_VARR_MUL, out = [...list];
  const extra = Math.round(list.length * (k - 1));
  for (let i = 0; i < extra; i++) { const [kd, x, y, ex] = list[i % list.length]; out.push([kd === 'spine' || kd === 'beast' ? 'spear' : kd, x + rr(-22, 22), y + rr(-22, 22), ex]); }
  group(id, opts || {}, out);
  return G.groups[id];
}
// varrWave(pts, n, opts): n attackers from the points ([[x, y], ...]) at target (opts.target, default the map centre),
// queued like edgeWave. opts: { gid, mix: { spear, archer, pot, skitter, spine } weights, delay, ex (extra fields),
// mul (default 1: n is already the desert count), threat (true: scaled by G.threat like threatList) }
function varrWave(pts, n, opts) {
  opts = opts || {};
  const gid = opts.gid || 'vw' + Math.round(G.t * 10), mix = opts.mix || { spear: 6, archer: 3, pot: 1 }, tgt = opts.target || { x: MAP_W / 2, y: MAP_H / 2 };
  let N = Math.round(n * (opts.mul || 1) * (opts.threat === false ? 1 : G.threat) * (opts.force === false ? 1 : Math.max(0.6, G.force)));
  const kinds = Object.keys(mix), tot = kinds.reduce((a, k) => a + mix[k], 0), list = [];
  for (let i = 0; i < N; i++) { let r = Math.random() * tot, k = kinds[0]; for (const kk of kinds) { r -= mix[kk]; if (r <= 0) { k = kk; break; } } list.push(k); }
  G.groups[gid] = G.groups[gid] || { breakAt: opts.breakAt ?? 0.3, fleeTo: 'edge', label: opts.label || 'Varr', n0: 0, broken: false };
  list.forEach((k, i) => { const p = pts[i % pts.length]; G.spawnQ.push({ at: G.t + (opts.delay || 0) + i * 0.45, kind: k, gid, x: p[0] + rr(-40, 40), y: p[1] + rr(-30, 30), tx: tgt.x, ty: tgt.y, ex: opts.ex || null }); });
  G.groups[gid].n0 += list.length;
  return gid;
}

// ---------- behaviour ----------
function dsFlee(n, dt, run) {
  moveDir(n, n.fleeTo.x, n.fleeTo.y, run * 1.05, dt);
  if (!n.fs) n.fs = { x: n.x, y: n.y, t: G.t }; else if (G.t - n.fs.t > 5) { if (!n.seen && hyp(n.x - n.fs.x, n.y - n.fs.y) < 14) { n.dead = true; G.fled++; return; } n.fs = { x: n.x, y: n.y, t: G.t }; }
  if (n.x < -40 || n.x > MAP_W + 40 || n.y < -40 || n.y > MAP_H + 40) { n.dead = true; G.fled++; }
}
function dsIdle(n, dt, walk) {
  if (n.alert && n.last) {
    if (hyp(n.last.x - n.x, n.last.y - n.y) > 24) moveDir(n, n.last.x, n.last.y, walk * 1.6, dt);
    else if ((n.lingerT += dt) > 9 && !n.stay) { n.last = null; n.lingerT = 0; n.alert = false; }
    return;
  }
  if (n.route) {
    const p = n.route[n.ri];
    if (hyp(p[0] - n.x, p[1] - n.y) < 10) { n.ri += n.rdir; if (n.ri < 0 || n.ri >= n.route.length) { n.rdir = -n.rdir; n.ri += 2 * n.rdir; } } else moveDir(n, p[0], p[1], walk, dt);
    return;
  }
  if (hyp(n.home.x - n.x, n.home.y - n.y) > 14) { moveDir(n, n.home.x, n.home.y, walk, dt); return; }
  if ((n.lookT -= dt) <= 0) { n.lookT = rr(3, 8); n.lookA = n.face + rr(-1.2, 1.2); }
  if (n.lookA !== null && n.lookA !== undefined) n.face = turnTo(n.face, n.lookA, 0.8 * dt);
}
function unburrow(n) {
  if (!n.burrow) return; n.burrow = false; n.reveal = 2; n.idleT = 0;
  for (let i = 0; i < 5; i++) fx({ type: 'puff', x: n.x + rr(-8, 8), y: n.y + rr(-8, 8), r: rr(4, 7), c: '186,146,98', life: 0.7, vx: rr(-30, 30), vy: rr(-30, 30), drag: 0.1 });
  sfx('skitter', 0.8, n.x, n.y);
}
function updSkitter(n, dt) {
  const D = NAT.skitter;
  n.cd -= dt; n.reveal -= dt; n.lunge = Math.max(0, n.lunge - dt * 3);
  if (n.stun > 0) return void stunTick(n, dt);
  if (n.flee) { n.burrow = false; n.inBrush = false; dsFlee(n, dt, D.run); return; }
  if (n.burrow) {
    n.inBrush = true; n.moving = false;
    if ((n.think -= dt) <= 0) { n.think = 0.4; let near = false; for (const e of G.ents) if (e.team === 'p' && !e.dead && !e.fixed && hyp(e.x - n.x, e.y - n.y) < 130) { near = true; break; } if (near || n.alert) { unburrow(n); if (!n.alert) alertNative(n, n.x, n.y); } }
    return;
  }
  n.inBrush = false;
  if ((n.think -= dt) <= 0) { n.think = 0.25 + Math.random() * 0.2; nativeThink(n); }
  const t = n.target;
  if (n.leap > 0) {
    n.leap -= dt; n.x += Math.cos(n.la) * 190 * dt; n.y += Math.sin(n.la) * 190 * dt; n.walk += dt * 30;
    if (t && !t.dead && !n.bit && hitDist(t, n.x, n.y) - n.r < 3) { n.bit = true; damage(t, D.dmg, t.kind === 'mech' ? 'beast' : 'melee', n); sfx('stab', 0.6, n.x, n.y); }
    return;
  }
  if (t && !t.dead && !t.downed) {
    n.idleT = 0;
    const de = hitDist(t, n.x, n.y) - n.r, ang = Math.atan2(t.y - n.y, t.x - n.x);
    if (de > 34) moveDir(n, t.x + Math.cos(n.id * 1.7) * 12, t.y + Math.sin(n.id * 1.7) * 12, D.run, dt, true);
    else if (n.cd <= 0) { n.leap = 0.2; n.la = ang; n.bit = false; n.cd = D.rate * rr(0.8, 1.4); n.lunge = 1; n.reveal = 2; }
    else { const sa = ang + (n.id % 2 ? 1.4 : -1.4); moveDir(n, n.x + Math.cos(sa) * 30, n.y + Math.sin(sa) * 30, D.run * 0.6, dt, false); n.face = turnTo(n.face, ang, 8 * dt); }
    return;
  }
  dsIdle(n, dt, D.walk);
  if (!n.alert && (n.idleT += dt) > 9 && hyp(n.home.x - n.x, n.home.y - n.y) < 30) { n.burrow = true; n.idleT = 0; }
}
function updSpine(n, dt) {
  const D = NAT.spine;
  n.cd -= dt; n.reveal -= dt; n.lunge = Math.max(0, n.lunge - dt * 3);
  if (n.stun > 0) return void stunTick(n, dt);
  if (n.flee) { dsFlee(n, dt, D.run); return; }
  if (n.charge > 0) {
    n.charge -= dt; n.csp = Math.min(150, (n.csp || 40) + 260 * dt);
    const nx = n.x + Math.cos(n.ca) * n.csp * dt, ny = n.y + Math.sin(n.ca) * n.csp * dt;
    if (dsInMesa(nx, ny, n.r) || nx < 10 || ny < 10 || nx > MAP_W - 10 || ny > MAP_H - 10) { n.charge = 0; }
    else { n.x = nx; n.y = ny; n.walk += dt * 16; }
    n.face = n.ca; n.reveal = 2;
    for (const e of G.ents) {
      if (e.team !== 'p' || e.dead || e.downed || (n.hitSet && n.hitSet.has(e))) continue;
      if (hitDist(e, n.x, n.y) > n.r + 3) continue;
      (n.hitSet || (n.hitSet = new Set())).add(e);
      const big = e.kind === 'mech' || e.kind === 'veh' || e.fixed;
      damage(e, e.kind === 'mech' ? 58 : e.kind === 'veh' ? 70 : e.fixed ? 80 : e.kind === 'pony' ? 40 : 30, 'beast', n);
      if (!big && !e.dead) { e.x += Math.cos(n.ca) * 26; e.y += Math.sin(n.ca) * 26; }
      if (big) { n.charge = 0; G.shake = Math.min(5, G.shake + 3); sfx('thud', 1, n.x, n.y); }
    }
    if (n.charge <= 0) { n.recover = 1.5; n.csp = 0; n.hitSet = null; }
    return;
  }
  if (n.recover > 0) { n.recover -= dt; return; }
  if (n.cwind > 0) { n.cwind -= dt; const t = n.target; if (t && !t.dead) n.face = turnTo(n.face, Math.atan2(t.y - n.y, t.x - n.x), 4 * dt); if (n.cwind <= 0) { n.charge = 1.3; n.ca = n.face; n.csp = 40; n.hitSet = new Set(); } return; }
  if ((n.think -= dt) <= 0) { n.think = 0.35 + Math.random() * 0.2; nativeThink(n); }
  const t = n.target;
  if (t && !t.dead && !t.downed) {
    const de = hitDist(t, n.x, n.y) - n.r, ang = Math.atan2(t.y - n.y, t.x - n.x);
    if (de > 70 && de < 240 && n.cd <= 0) { n.cwind = 0.7; n.cd = rr(3.5, 5); for (let i = 0; i < 4; i++) fx({ type: 'puff', x: n.x - Math.cos(n.face) * 14 + rr(-6, 6), y: n.y - Math.sin(n.face) * 14 + rr(-6, 6), r: rr(5, 8), c: '170,130,86', life: 0.8, vx: rr(-20, 20), vy: rr(-20, 20), drag: 0.1 }); if (!dsG().said.spineCharge && n.seen) { dsG().said.spineCharge = 1; } return; }
    if (de > 6) moveDir(n, t.x, t.y, de < 120 ? D.run : D.walk * 1.6, dt, true);
    else { n.face = turnTo(n.face, ang, 3 * dt); if (n.cd <= 0) { n.cd = D.rate; n.lunge = 1; damage(t, D.dmg, 'beast', n); if (t.kind !== 'mech' && !t.fixed && !t.dead) { t.x += Math.cos(ang) * 14; t.y += Math.sin(ang) * 14; } sfx('thud', 0.8, n.x, n.y); } }
    return;
  }
  dsIdle(n, dt, D.walk);
}
const _dsUpdNative = updNative;
updNative = function (n, dt) {
  if (n.kind === 'skitter') { updSkitter(n, dt); return; }
  if (n.kind === 'spine') { updSpine(n, dt); return; }
  if (n.kind === 'maw') { updMawEnt(n, dt); return; }
  if (n.kind === 'pot') { n.kind = 'archer'; try { _dsUpdNative(n, dt); } finally { n.kind = 'pot'; } return; }
  _dsUpdNative(n, dt);
};
// pot-throwers use the archers' brain; when they let fly, it is a burning pot
const _dsLoose = loose;
loose = function (n, t, kind) { if (n.pot) { lobPot(n, t); return; } _dsLoose(n, t, kind); };
function lobPot(n, t) {
  const d = hyp(t.x - n.x, t.y - n.y), err = 6 + 0.12 * d, ea = rr(0, TAU), er = Math.sqrt(Math.random()) * err;
  const tx = t.x + (t.vx || 0) * 0.5 + Math.cos(ea) * er, ty = t.y + (t.vy || 0) * 0.5 + Math.sin(ea) * er;
  G.projs.push({ kind: 'pot', sx: n.x, sy: n.y, x: n.x, y: n.y, tx, ty, t: 0, T: Math.max(0.5, hyp(tx - n.x, ty - n.y) / 150), src: n });
  sfx('throw', 1, n.x, n.y); n.reveal = 2;
  const D = dsG(); if (D && !D.said.pots) { D.said.pots = 1; sayKey('pots', { S: nearestSquadKey(t) }, 2); }
}
function potBurst(x, y, src) {
  for (const e of G.ents) {
    if (e.team !== 'p' || e.dead || e.downed || hitDist(e, x, y) > 26) continue;
    damage(e, e.kind === 'mech' ? 18 : e.kind === 'veh' ? 14 : e.kind === 'soldier' || e.kind === 'crew' ? 15 : e.kind === 'pony' ? 14 : 20, 'fire', src); // oil splashes off walker plate; it is the men who burn
  }
  const D = dsG(); if (D) D.fires.push({ x, y, r: 24, t: 6, t0: 6, tick: 0 });
  burnAt(x, y, 4);
  fx({ type: 'flash', x, y, r: 22, life: 0.25, layer: 1 });
  for (let i = 0; i < 6; i++) fx({ type: 'puff', x: x + rr(-10, 10), y: y + rr(-10, 10), r: rr(4, 8), c: '60,44,30', life: 1.1, vx: rr(-24, 24), vy: rr(-24, 24), drag: 0.1 });
  sfx('crack', 1, x, y);
}
// Tesh sling stones fly the same way (p31_0_e_tesh.js makes them)
const _dsUpdProjs = updProjs;
updProjs = function (dt) {
  for (const p of G.projs) {
    if (p.kind !== 'pot' && p.kind !== 'sling') continue;
    p.t += dt; const k = Math.min(1, p.t / p.T); p.x = p.sx + (p.tx - p.sx) * k; p.y = p.sy + (p.ty - p.sy) * k;
    if (k < 1) continue;
    p.done = true;
    if (p.kind === 'pot') potBurst(p.x, p.y, p.src);
    else if (p.tg && !p.tg.dead && hitDist(p.tg, p.x, p.y) < 9) damage(p.tg, p.dmg || 15, 'melee', p.src);
  }
  _dsUpdProjs(dt);
};
const _dsDrawProjs = drawProjs;
drawProjs = function () {
  _dsDrawProjs();
  for (const p of G.projs) {
    if (p.kind !== 'pot' && p.kind !== 'sling') continue;
    const k = Math.min(1, p.t / p.T), h = Math.sin(Math.PI * k) * (p.kind === 'pot' ? 30 : 10);
    ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(p.x, p.y, 2.4, 1.6, 0, 0, TAU); ctx.fill();
    if (p.kind === 'pot') { ctx.fillStyle = '#9a5a34'; ctx.beginPath(); ctx.arc(p.x, p.y - h, 2.8, 0, TAU); ctx.fill(); ctx.fillStyle = `rgba(255,${150 + Math.random() * 60 | 0},60,.9)`; ctx.beginPath(); ctx.arc(p.x + 0.8, p.y - h - 2.6, 1.6 + Math.random(), 0, TAU); ctx.fill(); }
    else { ctx.fillStyle = '#b8ab92'; ctx.beginPath(); ctx.arc(p.x, p.y - h, 1.4, 0, TAU); ctx.fill(); }
  }
};

// ---------- the Deepmaw ----------
// spawnMaw(x, y, o) -> a controller in G.ds.maws. Under the sand it is not an entity: it moves toward the strongest
// vibration (walkers and vehicles on the move, sounders; soldiers barely; anything standing still not at all),
// warns with a ring of moving sand for 1.6 s, then surfaces as a 'maw' entity, bites, thrashes for o.upT (4.2 s),
// and dives. It goes deep (flees) after losing o.fleeFrac (0.18) of its hull in one surfacing. Hull is kept between
// surfacings. o: { hp 4200, aggro 1 (listening range x), speed 72, upT 4.2, fleeFrac 0.18, bite 1 (damage x),
// scriptMiss (the first surfacing misses on purpose), sleep (true: lies still until dsMawWake), roamR 500, group }.
// Mission hooks: M.onMawSurface(mw, e, miss), M.onMawBite(mw, victims), M.onMawDive(mw), M.onMawFlee(mw), M.onMawDown(mw, e).
function spawnMaw(x, y, o) {
  o = o || {};
  const D = dsG(), hp = o.hp || NAT.maw.hp;
  const mw = { x, y, home: { x, y }, hp, maxHp: hp, st: 'under', t: 0, rest: o.rest ?? 2, aggro: o.aggro ?? 1, miss: o.scriptMiss ? 1 : 0, ent: null, trail: [],
    tgt: null, spot: null, hp0: hp, fleeFrac: o.fleeFrac ?? 0.18, upT: o.upT ?? 4.2, speed: o.speed ?? 72, bite: o.bite ?? 1, group: o.group || 'maw', sleep: !!o.sleep,
    roam: null, roamT: 0, rumbleT: 0, thinkT: 0, ups: 0, name: o.name || 'Deepmaw' };
  D.maws.push(mw);
  if (!G.groups[mw.group]) G.groups[mw.group] = { breakAt: 0, fleeTo: 'edge', label: 'Deepmaw', n0: 1, broken: false };
  return mw;
}
const dsMawWake = mw => { if (mw) mw.sleep = false; };
// how hard each of our things shakes the sand
function dsVibes() {
  const out = [];
  for (const e of G.ents) {
    if (e.team !== 'p' || e.dead || e.downed) continue;
    let v = 0;
    if (e.kind === 'mech') v = e.moving ? 1 : e.firing ? 0.2 : 0;
    else if (e.kind === 'veh') v = e.moving || hyp(e.vx || 0, e.vy || 0) > 4 ? 0.85 : 0;
    else if (e.kind === 'hauler') v = (e.speed || 0) > 1 ? 0.9 : 0;
    else if (e.kind === 'pony') v = e.moving || hyp(e.vx || 0, e.vy || 0) > 4 ? 0.45 : 0;
    else if (e.kind === 'soldier') v = e.moving || hyp(e.vx || 0, e.vy || 0) > 8 ? 0.08 : 0;
    if (v) out.push({ x: e.x, y: e.y, v, e });
  }
  for (const s of dsG().sounders) if (s.on && !s.dead) out.push({ x: s.x, y: s.y, v: s.str, s });
  return out;
}
function dsMawStep(mw, tx, ty, sp, dt) {
  const d = hyp(tx - mw.x, ty - mw.y); if (d < 1) return;
  let a = Math.atan2(ty - mw.y, tx - mw.x); const st = Math.min(d, sp * dt);
  for (const da of [0, 0.6, -0.6, 1.2, -1.2, 2]) { const nx = mw.x + Math.cos(a + da) * st, ny = mw.y + Math.sin(a + da) * st; if (dsMawOk(nx, ny)) { mw.x = nx; mw.y = ny; mw.a = a + da; return; } }
}
function dsMawBite(mw, x, y, k) {
  const victims = [];
  for (const e of G.ents) {
    if (e.team !== 'p' || e.dead || e.downed || e.kind === 'wall' || e.kind === 'tower') continue;
    const d = hitDist(e, x, y);
    if (e.kind === 'soldier' || e.kind === 'crew') {
      if (k >= 1 && d < 18) { victims.push(e); const sq = e.squad; damage(e, 999, 'maw', null); for (let i = G.fx.length - 1; i >= 0 && i > G.fx.length - 6; i--) if (G.fx[i].type === 'corpse' && hyp(G.fx[i].x - e.x, G.fx[i].y - e.y) < 2) G.fx.splice(i, 1); if (sq && !sq.ally) sayKey('mawEat', { SQ: sq.name, NAME: e.name || '' }, 3); }
      else if (d < (k >= 1 ? 44 : 20)) { damage(e, k >= 1 ? 20 : 34, 'maw', null); if (!e.dead) { const a = Math.atan2(e.y - y, e.x - x); e.x += Math.cos(a) * 22; e.y += Math.sin(a) * 22; } }
      continue;
    }
    if (d > 26 * k) continue;
    victims.push(e);
    const dm = (e.kind === 'mech' ? 170 : e.kind === 'veh' ? 220 : e.kind === 'pony' ? 130 : e.kind === 'hauler' ? 260 : e.fixed ? 60 : 120) * mw.bite * (k < 1 ? 0.5 : 1);
    damage(e, dm, 'maw', null);
  }
  G.shake = Math.min(8, G.shake + 5);
  if (M.onMawBite && victims.length) M.onMawBite(mw, victims);
  return victims;
}
function dsSurface(mw) {
  const sp = mw.spot, miss = mw.miss > 0;
  mw.st = 'up'; mw.t = 0; mw.ups++; mw.hp0 = mw.hp;
  const tg = mw.tgt && mw.tgt.e;
  const e = add({ team: 'n', kind: 'maw', x: sp.x, y: sp.y, r: 30, hp: mw.hp, maxHp: mw.maxHp, face: tg ? Math.atan2(tg.y - sp.y, tg.x - sp.x) : rr(0, TAU), group: mw.group, mw, rise: 0, dive: 0,
    mass: 60, barW: 80, mmS: 12, armor: { bullet: 0.35, kick: 0.5, melee: 0.5, arrow: 1, blast: -0.4, shell: -0.3, fire: 0.6 }, alert: true, home: { x: sp.x, y: sp.y }, cd: 1.2, think: 0, walk: 0, lunge: 1,
    reveal: 4, flee: false, javelin: false, windup: 0, draw: 0, pause: 0, stay: true, lookA: null, inBrush: false, brushT: 99, seen: false, target: null, last: null, lingerT: 0, wary: false, noMorale: true });
  mw.ent = e;
  for (let i = 0; i < 16; i++) { const a = rr(0, TAU), r = rr(10, 40); fx({ type: 'puff', x: sp.x + Math.cos(a) * r, y: sp.y + Math.sin(a) * r, r: rr(6, 12), c: '176,136,90', life: rr(0.8, 1.6), vx: Math.cos(a) * rr(30, 90), vy: Math.sin(a) * rr(30, 90), drag: 0.08 }); }
  scorch(sp.x, sp.y, 26);
  sfx('roar', 1, sp.x, sp.y); sfx('boom', 0.5, sp.x, sp.y);
  const victims = miss ? [] : dsMawBite(mw, sp.x, sp.y, 1);
  if (miss) { mw.miss--; G.shake = Math.min(8, G.shake + 4); }
  const D = dsG();
  if (cellVisible(sp.x, sp.y) && !D.said.mawUp) { D.said.mawUp = 1; sayKey('mawUp', { S: tg ? nearestSquadKey(tg) : 'DISPATCH' }, 3); }
  if (M.onMawSurface) M.onMawSurface(mw, e, miss, victims);
}
function dsMawDive(mw, flee) {
  const e = mw.ent;
  if (e && !e.dead) { mw.hp = e.hp; e.dead = true; e.silent = true; }
  mw.ent = null; mw.st = flee ? 'flee' : 'under'; mw.t = 0; mw.rest = flee ? 0 : rr(4, 8); mw.tgt = null;
  for (let i = 0; i < 10; i++) { const a = rr(0, TAU), r = rr(8, 30); fx({ type: 'puff', x: mw.x + Math.cos(a) * r, y: mw.y + Math.sin(a) * r, r: rr(6, 10), c: '176,136,90', life: rr(0.7, 1.3), vx: Math.cos(a) * 40, vy: Math.sin(a) * 40, drag: 0.08 }); }
  if (flee) { const n = nearestFriend(mw); mw.fleeA = n ? Math.atan2(mw.y - n.y, mw.x - n.x) : rr(0, TAU); sayKey('mawFlee', { S: 'DISPATCH' }, 2); if (M.onMawFlee) M.onMawFlee(mw); }
  else { if (cellVisible(mw.x, mw.y) && G.t - (dsG().goneT || -99) > 30) { dsG().goneT = G.t; sayKey('mawGone', {}, 1); } if (M.onMawDive) M.onMawDive(mw); }
}
function updMawEnt(n, dt) {
  const mw = n.mw; n.reveal = 3;
  n.rise = Math.min(1, n.rise + dt / 0.35); n.lunge = Math.max(0, n.lunge - dt * 2);
  if (n.dive > 0) return;
  let near = null, nd = 1e9; for (const e of G.ents) if (e.team === 'p' && !e.dead && !e.downed && !e.fixed) { const d = hitDist(e, n.x, n.y); if (d < nd) { nd = d; near = e; } }
  if (near) n.face = turnTo(n.face, Math.atan2(near.y - n.y, near.x - n.x), 2.5 * dt);
  if ((n.cd -= dt) <= 0) { n.cd = 1.3; if (near && nd < 34 && !(mw && mw.missUp)) { n.lunge = 1; dsMawBite(mw, n.x + Math.cos(n.face) * 22, n.y + Math.sin(n.face) * 22, 0.7); sfx('roar', 0.6, n.x, n.y); } }
}
KILL_SPECIAL.maw = e => {
  e.dead = true; e.hp = 0; G.kills++;
  const mw = e.mw; if (mw) { mw.st = 'dead'; mw.hp = 0; mw.ent = null; }
  fx({ type: 'corpse', kind: 'maw', x: e.x, y: e.y, a: e.face || 0, life: 1e9, layer: 0 });
  for (let i = 0; i < 14; i++) fx({ type: 'puff', x: e.x + rr(-30, 30), y: e.y + rr(-30, 30), r: rr(8, 14), c: '150,110,72', life: rr(1, 2), vx: rr(-30, 30), vy: rr(-30, 30), drag: 0.08 });
  G.shake = Math.min(9, G.shake + 6); sfx('roar', 1, e.x, e.y); sfx('thud', 1, e.x, e.y);
  sayKey('mawDown', {}, 3);
  if (M.onMawDown) M.onMawDown(mw, e);
};
function dsTickMaws(dt) {
  const D = dsG(), live = G.state === 'play' && !G.result;
  if ((D.vibT -= dt) <= 0) { D.vibT = 0.4; D.vibes = dsVibes(); }
  for (const mw of D.maws) {
    if (mw.st === 'dead') continue;
    mw.t += dt;
    if (mw.st === 'up') {
      const e = mw.ent; if (!e || e.dead) { if (mw.st === 'up') dsMawDive(mw, false); continue; }
      mw.hp = e.hp; mw.x = e.x; mw.y = e.y;
      if (mw.hp0 - e.hp > mw.fleeFrac * mw.maxHp) { e.dive = 0.6; mw.st = 'diving'; mw.t = 0; mw.fleeing = true; continue; }
      if (mw.t > mw.upT) { e.dive = 0.6; mw.st = 'diving'; mw.t = 0; mw.fleeing = false; }
      continue;
    }
    if (mw.st === 'diving') { const e = mw.ent; if (e && !e.dead) { e.dive = Math.max(0.001, e.dive - dt); mw.hp = e.hp; } if (mw.t > 0.6) dsMawDive(mw, mw.fleeing); continue; }
    if (mw.st === 'warn') {
      if (mw.t > 1.6) { dsSurface(mw); continue; }
      if ((mw.rumbleT -= dt) <= 0) { mw.rumbleT = 0.5; sfx('rumble', 1, mw.spot.x, mw.spot.y); }
      for (const e of G.ents) if ((e.kind === 'soldier') && e.team === 'p' && !e.dead && !e.dodge && hyp(e.x - mw.spot.x, e.y - mw.spot.y) < 46 && Math.random() < 0.75) e.dodge = { a: Math.atan2(e.y - mw.spot.y, e.x - mw.spot.x), t: 0.9 };
      if (hyp(cam.x - mw.spot.x, cam.y - mw.spot.y) < 500) G.shake = Math.max(G.shake, 1.6);
      continue;
    }
    // under the sand
    mw.trail.push([mw.x, mw.y, G.t]); while (mw.trail.length && G.t - mw.trail[0][2] > 3) mw.trail.shift();
    if (!live || mw.sleep) continue;
    if (mw.st === 'flee') { dsMawStep(mw, mw.x + Math.cos(mw.fleeA) * 100, mw.y + Math.sin(mw.fleeA) * 100, mw.speed * 1.2, dt); if (mw.t > 22) { mw.st = 'under'; mw.t = 0; mw.rest = 3; } continue; }
    if (mw.rest > 0) { mw.rest -= dt; continue; }
    if ((mw.thinkT -= dt) <= 0) {
      mw.thinkT = 0.4; let best = null, bs = 0.05; const R = 1100 * mw.aggro;
      for (const s of D.vibes || []) { const d = hyp(s.x - mw.x, s.y - mw.y); if (d > R) continue; const sc = s.v * (1 - d / R); if (sc > bs) { bs = sc; best = s; } }
      mw.tgt = best;
    }
    const tg = mw.tgt;
    if (tg) {
      const tx = tg.e ? tg.e.x : tg.x, ty = tg.e ? tg.e.y : tg.y, d = hyp(tx - mw.x, ty - mw.y);
      if (d < 46) {
        let sx = tx + (tg.e ? (tg.e.vx || 0) * 0.9 : 0), sy = ty + (tg.e ? (tg.e.vy || 0) * 0.9 : 0);
        if (mw.miss > 0) { const a = Math.atan2(ty - mw.y, tx - mw.x) + Math.PI / 2; sx = tx + Math.cos(a) * 75; sy = ty + Math.sin(a) * 75; }
        if (!dsMawOk(sx, sy)) { sx = mw.x; sy = mw.y; }
        if (dsMawOk(sx, sy)) { mw.st = 'warn'; mw.t = 0; mw.spot = { x: sx, y: sy }; mw.x = sx; mw.y = sy; mw.rumbleT = 0; if (cellVisible(sx, sy)) sayKey('mawWarn', { S: tg.e ? nearestSquadKey(tg.e) : 'DISPATCH' }, 2); if (tg.s) { tg.s.dead = !!tg.s.breakable; if (tg.s.dead && M.onSounderLost) M.onSounderLost(tg.s); } continue; }
      }
      dsMawStep(mw, tx, ty, mw.speed * (0.8 + 0.4 * mw.aggro), dt);
    } else {
      if (!mw.roam || (mw.roamT -= dt) <= 0 || hyp(mw.roam.x - mw.x, mw.roam.y - mw.y) < 20) { mw.roamT = rr(6, 10); const a = rr(0, TAU), r = rr(0, 1) * (mw.roamR || 500); mw.roam = { x: clamp(mw.home.x + Math.cos(a) * r, 40, MAP_W - 40), y: clamp(mw.home.y + Math.sin(a) * r, 40, MAP_H - 40) }; }
      dsMawStep(mw, mw.roam.x, mw.roam.y, 36, dt);
    }
    // the rumble, when it is near something of ours
    const nf = nearestFriend(mw);
    if (nf && hyp(nf.x - mw.x, nf.y - mw.y) < 520) {
      if ((mw.rumbleT -= dt) <= 0) { mw.rumbleT = 2.4; sfx('rumble', 0.7, mw.x, mw.y); }
      if (!D.said.rumble) { D.said.rumble = 1; sayKey('mawRumble', { S: nearestSquadKey(nf) }, 2); }
    }
  }
  // soldiers who felt the ground move jump clear
  for (const e of G.ents) if (e.dodge) { if (e.dead || (e.dodge.t -= dt) <= 0) { e.dodge = null; continue; } e.x += Math.cos(e.dodge.a) * 80 * dt; e.y += Math.sin(e.dodge.a) * 80 * dt; }
}
// ---------- sounders: a tripod with a hammering weight. The Deepmaw homes on them. ----------
// dsSounder(x, y, o) -> { x, y, on, str, breakable }  o: { on (true), str (1.6), breakable (true: the maw smashes it), label }
function dsSounder(x, y, o) { o = o || {}; const s = { x, y, on: o.on ?? true, str: o.str ?? 1.6, breakable: o.breakable ?? true, label: o.label || '', dead: false, ph: rr(0, 1) }; dsG().sounders.push(s); return s; }
// ---------- burning oil ----------
function dsTickFires(dt) {
  const D = dsG();
  for (const f of D.fires) {
    f.t -= dt;
    if ((f.tick -= dt) <= 0) { f.tick = 0.5; for (const e of G.ents) if (e.team === 'p' && !e.dead && !e.fixed && (e.kind === 'soldier' || e.kind === 'crew' || e.kind === 'pony') && hyp(e.x - f.x, e.y - f.y) < f.r) damage(e, 3, 'fire', null); }
    if (Math.random() < dt * 3) smoke(f.x + rr(-8, 8), f.y + rr(-8, 8), 5, 18, '48,38,30');
  }
  D.fires = D.fires.filter(f => f.t > 0);
}
// first sightings get a line
function dsTickSightings() {
  const D = dsG();
  for (const e of G.ents) {
    if (e.team !== 'n' || e.dead || !e.seen) continue;
    if (e.kind === 'skitter' && !e.burrow && !D.said.skitter) { D.said.skitter = 1; sayKey('skitters', { S: nearestSquadKey(e) }, 2); }
    if (e.kind === 'spine' && !D.said.spine) { D.said.spine = 1; sayKey(e.rider ? 'rider' : 'spine', { S: nearestSquadKey(e) }, 2); }
  }
}
// ---------- ground-layer drawing (after the mission's drawExtra, under the units) ----------
function dsDrawGround() {
  const D = G && G.ds; if (!D) return;
  for (const f of D.fires) {
    if (f.x < V.x0 - 40 || f.x > V.x1 + 40 || f.y < V.y0 - 40 || f.y > V.y1 + 40) continue;
    const k = clamp(f.t / f.t0, 0, 1);
    ctx.fillStyle = 'rgba(30,18,10,.35)'; ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, TAU); ctx.fill();
    for (let i = 0; i < 6; i++) { const a = i * 1.1 + G.t * 3, r = f.r * 0.5 * (0.5 + 0.5 * Math.sin(G.t * 9 + i)); ctx.fillStyle = `rgba(255,${120 + i * 15},40,${0.5 * k})`; ctx.beginPath(); ctx.arc(f.x + Math.cos(a) * r, f.y + Math.sin(a) * r, 4 + 3 * Math.sin(G.t * 11 + i * 2), 0, TAU); ctx.fill(); }
  }
  for (const s of D.sounders) {
    if (s.x < V.x0 - 40 || s.x > V.x1 + 40 || s.y < V.y0 - 40 || s.y > V.y1 + 40) continue;
    const ph = (G.t * 0.85 + s.ph) % 1, hit = s.on && !s.dead && ph < 0.12;
    if (s.on && !s.dead) { ctx.strokeStyle = `rgba(240,200,140,${0.5 * (1 - ph)})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(s.x, s.y, 10 + ph * 46, 0, TAU); ctx.stroke(); }
    ctx.fillStyle = 'rgba(30,18,10,.4)'; ctx.beginPath(); ctx.ellipse(s.x + 4, s.y + 5, 13, 9, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = s.dead ? '#3a3a34' : '#5d5f56'; ctx.lineWidth = 2.4; for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + 0.5; ctx.beginPath(); ctx.moveTo(s.x + Math.cos(a) * 13, s.y + Math.sin(a) * 13); ctx.lineTo(s.x, s.y - 4); ctx.stroke(); }
    if (!s.dead) { ctx.fillStyle = '#8a8c80'; ctx.fillRect(s.x - 4, s.y - (hit ? 2 : 9), 8, 6); ctx.fillStyle = '#dcb24e'; ctx.fillRect(s.x - 4, s.y - (hit ? 2 : 9), 8, 1.5); }
    else { ctx.fillStyle = '#3a3a34'; ctx.fillRect(s.x - 6, s.y + 2, 9, 4); }
    if (s.label && !s.dead) { ctx.fillStyle = 'rgba(232,212,170,.9)'; ctx.font = '600 9px "IBM Plex Mono", monospace'; ctx.textAlign = 'center'; ctx.fillText(s.label, s.x, s.y + 22); }
  }
  for (const mw of D.maws) {
    if (mw.st === 'dead' || mw.st === 'up' || mw.st === 'diving') continue;
    if (mw.st === 'warn') {
      const sp = mw.spot; if (!cellVisible(sp.x, sp.y)) continue;
      const k = clamp(mw.t / 1.6, 0, 1);
      for (let i = 0; i < 3; i++) { const r = 18 + ((G.t * 50 + i * 16) % 46); ctx.strokeStyle = `rgba(214,170,112,${0.5 * (1 - r / 64) + 0.2 * k})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(sp.x, sp.y, r, 0, TAU); ctx.stroke(); }
      ctx.fillStyle = `rgba(60,36,18,${0.25 + 0.35 * k})`; ctx.beginPath(); ctx.arc(sp.x, sp.y, 14 + 18 * k, 0, TAU); ctx.fill();
      ctx.strokeStyle = `rgba(232,90,60,${0.6 * k})`; ctx.setLineDash([5, 5]); ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(sp.x, sp.y, 44, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
      continue;
    }
    // the moving hump of sand and its wake
    for (const [x, y, t] of mw.trail) { if (!cellVisible(x, y)) continue; const a = 1 - (G.t - t) / 3; ctx.fillStyle = `rgba(70,44,22,${0.12 * a})`; ctx.beginPath(); ctx.arc(x, y, 12 + 6 * (1 - a), 0, TAU); ctx.fill(); }
    if (!cellVisible(mw.x, mw.y)) continue;
    const a0 = mw.a || 0;
    ctx.save(); ctx.translate(mw.x, mw.y); ctx.rotate(a0);
    ctx.fillStyle = 'rgba(214,174,118,.55)'; ctx.beginPath(); ctx.ellipse(4, 0, 20, 13, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(70,44,22,.35)'; ctx.beginPath(); ctx.ellipse(-2, 4, 18, 10, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(236,204,150,.55)'; ctx.lineWidth = 1.5; for (const r of [24, 32]) { ctx.beginPath(); ctx.arc(-r * 0.5, 0, r, -0.9, 0.9); ctx.stroke(); }
    ctx.restore();
  }
}

// ---------- drawing ----------
function drawVarrBody(chief) {
  ctx.fillStyle = '#35241a'; ctx.beginPath(); ctx.moveTo(-1.5, -5.5); ctx.quadraticCurveTo(-8.5, -4, -9, 0); ctx.quadraticCurveTo(-8.5, 4, -1.5, 5.5); ctx.closePath(); ctx.fill();
  ctx.fillStyle = chief ? '#7d3a22' : '#5c3e29'; ctx.beginPath(); ctx.ellipse(0, 0, 4.6, 6.4, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = chief ? '#e0c070' : '#c04c26'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-2.6, -4.8); ctx.lineTo(2.2, 4.9); ctx.stroke();
  ctx.fillStyle = '#e0d6bd'; for (const [x, y] of [[-0.6, -5.6], [1.4, -5.2], [-0.4, 5.6]]) { ctx.beginPath(); ctx.arc(x, y, 0.75, 0, TAU); ctx.fill(); }
  ctx.fillStyle = '#2a211d'; ctx.beginPath(); ctx.arc(0.8, 0, 3.6, 0, TAU); ctx.fill();
  ctx.fillStyle = '#141012'; ctx.beginPath(); ctx.ellipse(3.3, 0, 1.6, 2.4, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = 'rgba(236,196,136,.8)'; ctx.lineWidth = 0.6; ctx.beginPath(); ctx.moveTo(3.5, -1.3); ctx.lineTo(3.5, 1.3); ctx.stroke();
  if (chief) { ctx.fillStyle = '#ebe2cc'; for (let i = -2; i <= 2; i++) { const a = Math.PI + i * 0.45, bx = 0.8 + Math.cos(a) * 3.2, by = Math.sin(a) * 3.2; ctx.beginPath(); ctx.moveTo(bx - 1, by); ctx.lineTo(0.8 + Math.cos(a) * 6.6, Math.sin(a) * 6.6); ctx.lineTo(bx + 1, by + 0.6); ctx.fill(); } }
}
function drawVarr(n) {
  if (n.chief) ctx.scale(1.25, 1.25);
  shadow(1.5, 2.5, 7, 6); ctx.rotate(n.face);
  const st = Math.sin((n.walk || 0) * 1.3) * 2.2;
  ctx.fillStyle = '#3a2717'; ctx.fillRect(-2 + st, -4.5, 4.5, 2.6); ctx.fillRect(-2 - st, 1.9, 4.5, 2.6);
  if (n.kind === 'spear') {
    const l = n.lunge * 7 - (n.windup > 0 ? 6 : 0);
    ctx.strokeStyle = '#6e5232'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-9 + l, 3.5); ctx.lineTo(16 + l, 3.5); ctx.stroke();
    ctx.fillStyle = '#e4dac2'; ctx.beginPath(); ctx.moveTo(16 + l, 1.7); ctx.lineTo(22.5 + l, 3.5); ctx.lineTo(16 + l, 5.3); ctx.fill();
    ctx.fillStyle = '#a3421f'; ctx.fillRect(13 + l, 3.9, 1.4, 2.6);
  } else if (n.kind === 'archer') {
    const pull = clamp(n.draw / 1.4, 0, 1) * 4;
    ctx.strokeStyle = '#3e2c1e'; ctx.lineWidth = 1.9; ctx.beginPath(); ctx.arc(1, 0, 8.5, -1.05, 1.05); ctx.stroke();
    ctx.strokeStyle = '#d8ccb0'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(1, 0, 8.5, -1.05, -0.8); ctx.moveTo(1 + Math.cos(0.8) * 8.5, Math.sin(0.8) * 8.5); ctx.arc(1, 0, 8.5, 0.8, 1.05); ctx.stroke();
    const ex = 1 + Math.cos(1.05) * 8.5, ey = Math.sin(1.05) * 8.5;
    ctx.strokeStyle = 'rgba(220,210,180,.65)'; ctx.lineWidth = 0.6; ctx.beginPath(); ctx.moveTo(ex, -ey); ctx.lineTo(ex - pull, 0); ctx.lineTo(ex, ey); ctx.stroke();
    if (n.draw > 0) { ctx.strokeStyle = '#bfa77e'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(ex - pull, 0); ctx.lineTo(ex - pull + 12, 0); ctx.stroke(); }
    ctx.fillStyle = '#5a3a22'; rrect(ctx, -7.5, -5.5, 3, 7, 1); ctx.fill();
  } else if (n.kind === 'pot') {
    const sw = clamp(n.draw / 1.4, 0, 1);
    for (const [x, y] of [[-6.5, -3.2], [-6.8, 1.2]]) { ctx.fillStyle = '#8a5030'; ctx.beginPath(); ctx.arc(x, y, 2, 0, TAU); ctx.fill(); }
    const px = 6 - sw * 9, py = 4.5 + sw * 1.5;
    ctx.strokeStyle = '#6e5232'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(2, 3.5); ctx.lineTo(px, py); ctx.stroke();
    ctx.fillStyle = '#a3603a'; ctx.beginPath(); ctx.arc(px, py, 2.6, 0, TAU); ctx.fill(); ctx.fillStyle = '#6e3a20'; ctx.fillRect(px - 1.2, py - 3, 2.4, 1.2);
    ctx.fillStyle = `rgba(255,${160 + (Math.sin(G.t * 20 + n.id) * 40 | 0)},60,.9)`; ctx.beginPath(); ctx.arc(px, py - 3.4, 1.5, 0, TAU); ctx.fill();
  }
  drawVarrBody(!!n.chief);
}
function drawSkitter(n) {
  if (n.burrow) {
    ctx.fillStyle = 'rgba(70,44,22,.35)'; ctx.beginPath(); ctx.ellipse(1, 1.5, 7, 5, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#a78256'; ctx.beginPath(); ctx.ellipse(0, 0, 6.5, 4.5, n.face, 0, TAU); ctx.fill();
    ctx.fillStyle = '#2a1c12'; ctx.rotate(n.face); for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(3.5, s * 1.6, 0.9, 0, TAU); ctx.fill(); }
    return;
  }
  shadow(1, 2, 6, 4.5); ctx.rotate(n.face);
  const g = n.walk * 2.2, hop = n.leap > 0 ? 1.2 : 1;
  ctx.scale(hop, hop);
  ctx.strokeStyle = '#5a3a20'; ctx.lineWidth = 1;
  for (const [lx, s, ph] of [[3, 1, 0], [0, 1, 2], [-3, 1, 4], [3, -1, 1], [0, -1, 3], [-3, -1, 5]]) { const w = Math.sin(g + ph) * 2; ctx.beginPath(); ctx.moveTo(lx, s * 2); ctx.lineTo(lx + w + 1.5, s * 6); ctx.lineTo(lx + w + 3, s * 6.5); ctx.stroke(); }
  ctx.strokeStyle = '#7a5230'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-4, 0); ctx.quadraticCurveTo(-8, Math.sin(g) * 2, -10, Math.sin(g * 1.3) * 3); ctx.stroke();
  ctx.fillStyle = '#b5793e'; ctx.beginPath(); ctx.ellipse(0, 0, 5.2, 3.4, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#7a4a26'; for (const x of [-2.6, 0, 2.4]) ctx.fillRect(x - 0.5, -3, 1, 6);
  ctx.fillStyle = '#9a6234'; ctx.beginPath(); ctx.ellipse(5.4, 0, 2.4, 2.1, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#2e1c10'; ctx.lineWidth = 0.9; const o = n.lunge * 1.6; ctx.beginPath(); ctx.moveTo(7, -1); ctx.lineTo(9 + o, -2.2 - o); ctx.moveTo(7, 1); ctx.lineTo(9 + o, 2.2 + o); ctx.stroke();
  ctx.fillStyle = '#1e140c'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(6, s * 1.2, 0.6, 0, TAU); ctx.fill(); }
}
function drawSpine(n, dead) {
  if (!dead) shadow(4, 6, 24, 16);
  ctx.rotate(n.face || 0);
  const g = (n.walk || 0) * 0.9, wind = n.cwind > 0 ? Math.sin(G.t * 30) * 1.2 : 0;
  ctx.translate(wind, 0);
  if (!dead) { ctx.fillStyle = '#3e2e20'; [[11, 1, 0], [-9, 1, 2], [11, -1, 1], [-9, -1, 3]].forEach(([lx, s, ph]) => { ctx.beginPath(); ctx.ellipse(lx + Math.sin(g + ph * Math.PI / 2) * 4, s * 12.5, 4.6, 3.4, 0, 0, TAU); ctx.fill(); }); }
  ctx.strokeStyle = '#5c4430'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-17, 0); ctx.quadraticCurveTo(-24, Math.sin(g) * 3, -28, Math.sin(g * 1.3) * 4); ctx.stroke();
  ctx.fillStyle = '#7a5c3c'; ctx.beginPath(); ctx.arc(-29, Math.sin(g * 1.3) * 4, 4.2, 0, TAU); ctx.fill();
  ctx.fillStyle = '#6d5236'; ctx.beginPath(); ctx.ellipse(0, 0, 20, 13, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#8f7048'; for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.ellipse(i * 5, 0, 4.2, 11.5, 0, 0, TAU); ctx.fill(); }
  ctx.strokeStyle = 'rgba(40,26,14,.5)'; ctx.lineWidth = 0.9; for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.ellipse(i * 5, 0, 4.2, 11.5, 0, -1.2, 1.2); ctx.stroke(); }
  ctx.fillStyle = dead ? '#b8ae98' : '#ddd1b6'; for (let i = -3; i <= 3; i++) { const x = i * 5, s = i % 2 ? 1 : -1, L = dead ? 4 : 8 + (i % 2 ? 2 : 0); ctx.beginPath(); ctx.moveTo(x - 1.8, s * 1.5); ctx.lineTo(x + 0.5, s * (1.5 + L)); ctx.lineTo(x + 1.8, s * 1.5); ctx.fill(); }
  const hx = 21 + (n.lunge || 0) * 5 + (n.charge > 0 ? 3 : 0);
  ctx.fillStyle = '#5a4430'; ctx.beginPath(); ctx.moveTo(hx - 6, -8); ctx.lineTo(hx + 8, -5); ctx.lineTo(hx + 10, 0); ctx.lineTo(hx + 8, 5); ctx.lineTo(hx - 6, 8); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#a3906c'; ctx.beginPath(); ctx.moveTo(hx - 2, -6); ctx.lineTo(hx + 9, -2.4); ctx.lineTo(hx + 9, 2.4); ctx.lineTo(hx - 2, 6); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#1e140c'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(hx + 2, s * 5.6, 1, 0, TAU); ctx.fill(); }
  if (n.rider && !dead) { ctx.save(); ctx.translate(-2, 0); ctx.scale(0.95, 0.95); ctx.strokeStyle = '#6e5232'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-6, 4); ctx.lineTo(19, 5); ctx.stroke(); ctx.fillStyle = '#e4dac2'; ctx.beginPath(); ctx.moveTo(19, 3.4); ctx.lineTo(24, 5); ctx.lineTo(19, 6.6); ctx.fill(); drawVarrBody(true); ctx.restore(); }
}
// the Deepmaw above the sand: an armoured head that splits into four jaws, a ring of churned sand around it
function drawMaw(n) {
  const rise = n.dive > 0 ? n.dive / 0.6 : clamp(n.rise, 0, 1), s = 0.45 + 0.55 * rise, open = 0.35 + 0.35 * Math.sin(G.t * 3.2) + n.lunge * 0.5;
  ctx.fillStyle = 'rgba(70,44,22,.45)'; ctx.beginPath(); ctx.arc(0, 0, 50 * s, 0, TAU); ctx.fill();
  for (let i = 0; i < 18; i++) { const a = i / 18 * TAU + G.t * 0.4, r = 42 * s + Math.sin(G.t * 5 + i) * 3; ctx.fillStyle = i % 2 ? 'rgba(196,156,104,.8)' : 'rgba(160,120,78,.8)'; ctx.beginPath(); ctx.ellipse(Math.cos(a) * r, Math.sin(a) * r, 8 * s, 5 * s, a, 0, TAU); ctx.fill(); }
  ctx.rotate(n.face || 0); ctx.scale(s, s);
  // body segments trailing back into the sand
  for (let i = 3; i >= 1; i--) { ctx.fillStyle = i % 2 ? '#4a3222' : '#56392a'; ctx.beginPath(); ctx.ellipse(-14 - i * 9, 0, 22 - i * 2, 20 - i * 2, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(20,10,6,.5)'; ctx.lineWidth = 1.4; ctx.stroke(); }
  ctx.fillStyle = '#5e4130'; ctx.beginPath(); ctx.arc(0, 0, 26, 0, TAU); ctx.fill();
  ctx.fillStyle = '#1a0d08'; ctx.beginPath(); ctx.arc(4, 0, 12 + open * 8, 0, TAU); ctx.fill();
  ctx.fillStyle = '#e8dcc0'; for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, r = 10 + open * 7; ctx.beginPath(); ctx.moveTo(4 + Math.cos(a) * r, Math.sin(a) * r); ctx.lineTo(4 + Math.cos(a + 0.12) * (r - 4), Math.sin(a + 0.12) * (r - 4)); ctx.lineTo(4 + Math.cos(a + 0.24) * r, Math.sin(a + 0.24) * r); ctx.fill(); }
  ctx.fillStyle = '#b02a1c'; ctx.beginPath(); ctx.arc(4, 0, 4 + open * 2, 0, TAU); ctx.fill();
  // four jaws, hinged at the rim, opening outward
  for (const ja of [-0.78, 0.78, -2.36, 2.36]) {
    ctx.save(); ctx.rotate(ja); ctx.translate(14, 0); ctx.rotate((ja > 0 ? 1 : -1) * open * 0.45);
    ctx.fillStyle = '#7a5640'; ctx.beginPath(); ctx.moveTo(-6, -9); ctx.quadraticCurveTo(14, -10, 24, -2); ctx.lineTo(24, 2); ctx.quadraticCurveTo(14, 10, -6, 9); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(30,16,8,.6)'; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.fillStyle = '#9a7454'; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.ellipse(2 + k * 7, 0, 3, 6 - k, 0, 0, TAU); ctx.fill(); }
    ctx.fillStyle = '#efe4cc'; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(2 + k * 5, 7); ctx.lineTo(4 + k * 5, 11); ctx.lineTo(6 + k * 5, 7); ctx.fill(); }
    ctx.restore();
  }
  ctx.strokeStyle = '#2e1c12'; ctx.lineWidth = 1.6; for (const s2 of [-1, 1]) { ctx.beginPath(); ctx.moveTo(-6, s2 * 22); ctx.quadraticCurveTo(-18, s2 * (34 + Math.sin(G.t * 4) * 4), -30, s2 * 30); ctx.stroke(); }
}
const _dsDrawNative = drawNative;
drawNative = function (n) {
  const k = n.kind;
  if (k === 'skitter' || k === 'spine' || k === 'maw') { ctx.save(); ctx.translate(n.x, n.y); if (k === 'skitter') drawSkitter(n); else if (k === 'spine') drawSpine(n, false); else drawMaw(n); ctx.restore(); return; }
  if ((k === 'pot' || ((k === 'spear' || k === 'archer') && (n.varr || (SPEC && SPEC.desert && !n.notVarr)))) && !n.wet) { ctx.save(); ctx.translate(n.x, n.y); drawVarr(n); ctx.restore(); return; }
  _dsDrawNative(n);
};
const _dsDrawCorpse = drawCorpse;
drawCorpse = function (f) {
  const k = f.kind, desert = SPEC && SPEC.desert;
  if (k === 'maw') {
    ctx.translate(f.x, f.y); ctx.rotate(f.a);
    ctx.fillStyle = 'rgba(80,20,12,.45)'; ctx.beginPath(); ctx.ellipse(6, 4, 46, 34, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(160,120,78,.7)'; ctx.beginPath(); ctx.ellipse(-26, 0, 30, 26, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#4a3222'; ctx.beginPath(); ctx.ellipse(-8, 0, 24, 22, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#5e4130'; ctx.beginPath(); ctx.arc(6, 0, 22, 0, TAU); ctx.fill();
    for (const ja of [-0.9, 0.9, -2.4, 2.4]) { ctx.save(); ctx.rotate(ja); ctx.translate(16, 0); ctx.rotate(ja > 0 ? 0.5 : -0.5); ctx.fillStyle = '#6e4c38'; ctx.beginPath(); ctx.moveTo(-4, -8); ctx.quadraticCurveTo(14, -8, 24, 0); ctx.quadraticCurveTo(14, 8, -4, 8); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#d8ccb0'; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(2 + i * 5, 6); ctx.lineTo(4 + i * 5, 9); ctx.lineTo(6 + i * 5, 6); ctx.fill(); } ctx.restore(); }
    ctx.fillStyle = '#1a0d08'; ctx.beginPath(); ctx.arc(8, 0, 10, 0, TAU); ctx.fill();
    return;
  }
  if (k === 'spine') { ctx.translate(f.x, f.y); ctx.fillStyle = 'rgba(80,20,12,.35)'; ctx.beginPath(); ctx.ellipse(-2, 3, 22, 13, f.a, 0, TAU); ctx.fill(); drawSpine({ face: f.a, walk: 0 }, true); return; }
  if (k === 'skitter') {
    ctx.translate(f.x, f.y); ctx.rotate(f.a);
    ctx.strokeStyle = '#5a3a20'; ctx.lineWidth = 1; for (const s of [-1, 1]) for (const lx of [-3, 0, 3]) { ctx.beginPath(); ctx.moveTo(lx, s * 2); ctx.lineTo(lx + 1, s * 4); ctx.lineTo(lx - 1, s * 5); ctx.stroke(); }
    ctx.fillStyle = '#8a5a30'; ctx.beginPath(); ctx.ellipse(0, 0, 5, 3.2, 0, 0, TAU); ctx.fill(); return;
  }
  if (k === 'tesh') {
    ctx.translate(f.x, f.y); ctx.rotate(f.a);
    ctx.fillStyle = 'rgba(70,18,16,.4)'; ctx.beginPath(); ctx.ellipse(-2, -2, 6, 4, 0.5, 0, TAU); ctx.fill();
    ctx.fillStyle = '#2f3a6b'; ctx.beginPath(); ctx.ellipse(0, 0, 6, 4.5, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#8d6a48'; ctx.beginPath(); ctx.arc(6, 0, 3.2, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#6e5232'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(-12, 6); ctx.lineTo(16, 9); ctx.stroke(); return;
  }
  if (desert && (k === 'spear' || k === 'archer' || k === 'pot')) {
    ctx.translate(f.x, f.y); ctx.rotate(f.a);
    ctx.fillStyle = 'rgba(70,18,16,.4)'; ctx.beginPath(); ctx.ellipse(-3, -2, 6, 4, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#5f4430'; ctx.beginPath(); ctx.ellipse(0, 0, 6, 4.5, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#a3421f'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-3, -3); ctx.lineTo(3, 3); ctx.stroke();
    ctx.fillStyle = '#3d312b'; ctx.beginPath(); ctx.arc(6, 0, 3.3, 0, TAU); ctx.fill();
    if (k === 'pot') { ctx.fillStyle = '#8a5030'; for (const [x, y] of [[-9, 4], [-7, 7], [-11, 7]]) { ctx.beginPath(); ctx.arc(x, y, 1.4, 0, TAU); ctx.fill(); } }
    else { ctx.strokeStyle = '#6f5436'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(-10, 6); ctx.lineTo(14, 9); ctx.stroke(); }
    return;
  }
  _dsDrawCorpse(f);
};
// a spineback's rider climbs down when it falls, and fights on
KILL_SPECIAL.spine = e => {
  e.dead = true; e.hp = 0; G.kills++;
  fx({ type: 'corpse', kind: 'spine', x: e.x, y: e.y, a: e.face || 0, life: 40, layer: 0 });
  if (e.rider) { const c = spawnNative('spear', e.x + 10, e.y + 6, e.group, { chief: true, hp: 150, r: 8, varr: true, alert: true, last: e.last || { x: e.x, y: e.y } }); c.maxHp = 150; if (M.onRiderDown) M.onRiderDown(e, c); }
  checkMorale(e.group);
};

// V31 merge tuning: the Varr come in bands half again the jungle size, so each blow on walker plate counts for less.
// (In bot runs a walker charging a Sand Gate war band went from full hull to scrap in ten seconds.)
const _dsDamage = damage;
damage = function (e, amt, type, src) { if (e && e.kind === 'mech' && src && (src.varr || src.kind === 'spine')) amt *= 0.6; return _dsDamage.call(this, e, amt, type, src); };
