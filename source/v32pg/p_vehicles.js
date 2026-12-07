// ================= vehicles: the Bison gun truck and the Nomad tank destroyer =================
// One vehicle can go on a mission, on top of the walker and the dropship slots. They sleep in the Hangar's two back bays.
// You order a vehicle like a squad: it has its own card. The Bison is big, slow and tough, and its two turrets each pick
// their own target; the Nomad is light and quick, its cannon picks the best target in reach and a light gun on its roof handles the rest.
const VEHICLES = {
  apc: { name: 'Bison', tag: 'BISON', col: '#c8a24e', lead: 'Kade', hp: 440, speed: 30, turn: 0.7, r: 20, cost: 180000, mats: {},
    blurb: 'A big armored truck on four huge wheels: slow, and slow to turn, but it takes a beating. Two machine-gun turrets, one in the nose and one on the roof, each picking its own target.' },
  gun: { name: 'Nomad', tag: 'NOMAD', col: '#93a8b2', lead: 'Brandt', hp: 290, speed: 44, turn: 0.9, r: 15, cost: 240000, mats: { ore: 20 },
    blurb: 'A light, quick eight-wheeler with a thin skin and a cannon in a turret. The cannon picks the best target in reach and breaks walls and Rooks; a light machine gun on the roof covers it while it reloads.' },
};
const VEH_IDS = ['apc', 'gun'];
const VEH_ARMOR = { arrow: 0.75, spear: 0.55, melee: 0.45, beast: 0.25, gun: 0.5, shell: 0.15 };
const VEH_RELOAD = 3.2;
SPEAKERS.BISON = { tag: 'BISON', c: '#c8a24e' }; SPEAKERS.NOMAD = { tag: 'NOMAD', c: '#93a8b2' };
LINES.vehDown = [['DISPATCH', 'The {SQ} is burning. The crew got out.'], ['DISPATCH', 'We lost the {SQ}. Crew bailed out, they are fine.']];
LINES.vehShot = [['NOMAD', 'On the way.'], ['NOMAD', 'Gun up. Firing.'], ['NOMAD', 'Shot out.']];
// missions where vehicles can't go: the fighting is underground
MISSIONS.spur.noVehicles = true; MISSIONS.mine.noVehicles = true; MISSIONS.landfall.noVehicles = true;
const vehBanned = c => !!c && (c.kind === 'landfall' || !!(MISSIONS[missionFor(c)] || {}).noVehicles);
const vehUsable = id => { fleetInit(); const v = SAVE.vehicles[id]; return !!v && v.owned && canDeploy(v); };
const vehHull = id => Math.round(VEHICLES[id].hp * (1 + 0.15 * up('plating')));
function defaultVehicle(c) { if (vehBanned(c)) return null; const ids = VEH_IDS.filter(vehUsable); return ids.find(id => !inShop(SAVE.vehicles[id])) || ids[0] || null; }
let vehSel = null;

// ---------- in a mission ----------
// a clear spot near (x, y) for something of radius r: off obstacles, inside the map, out of the rock
function freeSpot(x, y, r) {
  const ok = (px, py) => px > r && py > r && px < MAP_W - r && py < MAP_H - r && (!CAVE || caveClr(px, py) >= r + 2)
    && !obstacles.some(o => hyp(o.x - px, o.y - py) < o.r + r + 3) && !G.ents.some(e => !e.dead && !e.fixed && e.r && hyp(e.x - px, e.y - py) < e.r + r + 2);
  if (ok(x, y)) return { x, y };
  for (let d = 12; d < 260; d += 12) for (let k = 0; k < 16; k++) { const a = k / 16 * TAU, px = x + Math.cos(a) * d, py = y + Math.sin(a) * d; if (ok(px, py)) return { x: px, y: py }; }
  return { x, y };
}
function makeVehicle(model, x, y, face) {
  const V = VEHICLES[model], rec = SAVE.vehicles[model], hp = vehHull(model);
  const cond = rec && CTX && CTX.c && CTX.c.kind !== 'tour' ? repairCond(rec) : 1, hp1 = Math.max(1, Math.round(hp * cond));
  const sq = { key: 'VEH', name: V.name, lead: V.lead, color: V.col, weapon: 'veh', type: 'veh', veh: true, model, members: [], order: { type: 'hold', x, y }, frags: 0, hold: false };
  sq.members.push(add({ team: 'p', kind: 'veh', model, squad: sq, slot: 0, name: V.name, x, y, r: V.r, hp: hp1, hp0: hp1, maxHp: hp, face, aim: face, t1: face, t2: face,
    cd1: rr(0, 0.3), cd2: rr(0, 0.3), tg1: null, tg2: null, think: 0, cd: 1.5, mgA: face, mgCd: 0, mgT: null, kick: 0, side1: 1, side2: 1, wheel: 0, moving: false,
    inBrush: false, brushT: 0, sight: 235, armor: VEH_ARMOR }));
  return sq;
}
// called at the end of spawnSquads: the vehicle comes in behind the team that was just placed
function spawnVehicle(team, cx, cy, face, pos) {
  if (!CTX || !CTX.vehicle || G.vehSpawned || !team.some(t => CTX.team.includes(t))) return;
  G.vehSpawned = true;
  let x, y;
  if (pos && pos[0]) { x = pos[0][0] + 50; y = pos[0][1] + 20; }
  else { const rot = face + Math.PI / 2, c = Math.cos(rot), s = Math.sin(rot); x = cx - 100 * s; y = cy + 100 * c; }
  const p = freeSpot(x, y, VEHICLES[CTX.vehicle].r);
  G.squads.push(makeVehicle(CTX.vehicle, p.x, p.y, face));
}
// wheels: a hull can't spin on the spot. It turns slowly and only while it rolls, slows for sharp turns,
// and backs up toward the goal when the goal is behind it and close.
function driveTo(s, tx, ty, spd, dt) {
  const w = routePoint(s, tx, ty); if (w) { tx = w.x; ty = w.y; }
  const st = steer(s, tx, ty); if (!st) return;
  const want = Math.atan2(st.y, st.x), d = Math.abs(angDiff(s.face, want)), back = d > 2.1 && hyp(tx - s.x, ty - s.y) < 150;
  const f = back ? 0.45 : d > 1.2 ? 0.45 : Math.max(0.45, Math.cos(d)), step = Math.min(spd * terrainSpeed(s) * f * dt, st.d);
  s.face = turnTo(s.face, back ? want + Math.PI : want, VEHICLES[s.model].turn * dt * Math.min(1, step / (spd * dt * 0.3 + 1e-6)));
  const sg = back ? -1 : 1; s.x += Math.cos(s.face) * step * sg; s.y += Math.sin(s.face) * step * sg; s.wheel += step * sg; s.moving = true;
}
const vehLocal = (s, lx, ly) => { const c = Math.cos(s.face), n = Math.sin(s.face); return { x: s.x + lx * c - ly * n, y: s.y + lx * n + ly * c }; };
// foes a gun at p can engage: seen, in range, not hidden behind rock
function vehFoes(p, range, arcOk) {
  const out = [];
  for (const e of G.ents) {
    if (e.team !== 'n' || e.dead || e.flee || !visible(e) || (e.fixed && e.kind !== 'tower')) continue;
    const d = hitDist(e, p.x, p.y); if (d > range) continue;
    if (CAVE && !caveLine(p.x, p.y, e.x, e.y, 1)) continue;
    if (arcOk && !arcOk(Math.atan2(e.y - p.y, e.x - p.x))) continue;
    out.push({ e, d });
  }
  return out.sort((a, b) => a.d - b.d);
}
const ordTarget = (sq, p, range) => { const o = sq.order; if (o.type !== 'attack' || !o.target || o.target.dead) return null; const t = o.target; return visible(t) && hitDist(t, p.x, p.y) < range ? t : null; };
const aimPt = (t, s) => t.kind === 'wall' ? wallPoint(t, s) : t;
function vehGun(s, sq, key, mount, wp, dt, arcOk, avoid) {
  const p = vehLocal(s, mount[0], mount[1]), tk = 'tg' + key, ak = 't' + key, ck = 'cd' + key, sk = 'side' + key;
  s[ck] -= dt;
  let t = s[tk];
  if (s.think <= 0) {
    t = sq.hold && sq.order.type !== 'attack' ? null : ordTarget(sq, p, wp.range);
    if (t && arcOk && !arcOk(Math.atan2(t.y - p.y, t.x - p.x))) t = null;
    if (!t) { const list = vehFoes(p, wp.range, arcOk); t = (list.find(o => o.e !== avoid) || list[0] || {}).e || null; if (sq.hold && sq.order.type !== 'attack') t = null; }
    s[tk] = t;
  }
  if (t && (t.dead || t.flee)) { t = null; s[tk] = null; }
  if (t) {
    const tp = aimPt(t, p), a = t.fixed ? Math.atan2(tp.y - p.y, tp.x - p.x) : aimLead(p, t, wp.speed);
    s[ak] = turnTo(s[ak], a, 2.8 * dt);
    if (s[ck] <= 0 && Math.abs(angDiff(s[ak], a)) < 0.1) {
      s[ck] = wp.rate; s[sk] = -s[sk]; G.vehRounds = (G.vehRounds || 0) + 1;
      const ca = Math.cos(s[ak]), sa = Math.sin(s[ak]);
      fireWeapon(s, p.x + ca * 15 - sa * 1.6 * s[sk], p.y + sa * 15 + ca * 1.6 * s[sk], s[ak], wp, s.moving ? 1.5 : 1);
    }
  } else s[ak] = turnTo(s[ak], s.face, 1 * dt);
  return t;
}
function updVehicle(s, sq, dt) {
  const V = VEHICLES[s.model], o = sq.order, main = s.model === 'gun' ? G.weap.vcan : G.weap.apc;
  s.think -= dt; s.kick = Math.max(0, s.kick - dt * 3); s.moving = false;
  if ((s.brushT -= dt) <= 0) { s.brushT = 0.3; s.inBrush = inBrush(s.x, s.y); }
  let gx, gy;
  if (o.type === 'attack') {
    const tg = o.target;
    if (!tg || tg.dead || tg.flee) sq.order = { type: 'hold', x: s.x, y: s.y };
    else if (hitDist(tg, s.x, s.y) > main.range * 0.8 || !visible(tg)) { const tp = aimPt(tg, s); gx = tp.x; gy = tp.y; }
  } else { gx = o.x; gy = o.y; }
  if (gx !== undefined && hyp(gx - s.x, gy - s.y) > 12) driveTo(s, gx, gy, V.speed, dt);
  if (s.moving && Math.random() < dt * 2.5) smoke(s.x - Math.cos(s.face) * (V.r + 12), s.y - Math.sin(s.face) * (V.r + 12), 2.5, 9, '50,50,46');
  if (s.model === 'apc') {
    // nose gun: front-left mount, can swing a little past square either side; roof gun: all the way round
    const nose = a => Math.abs(angDiff(s.face, a)) < 1.95;
    const t1 = vehGun(s, sq, '1', [31, -9], G.weap.apc, dt, nose, null);
    vehGun(s, sq, '2', [-18, 3], G.weap.apc, dt, null, t1);
  } else {
    // the cannon: turret on the hull centre, slow to swing, one heavy shell every few seconds
    const p = vehLocal(s, -3, 0);
    s.cd -= dt;
    if (s.think <= 0) s.tg1 = sq.hold && o.type !== 'attack' ? null : cannonPick(s, sq, p);
    let t = s.tg1; if (t && (t.dead || t.flee)) t = s.tg1 = null;
    if (t) {
      const tp = aimPt(t, p), a = Math.atan2(tp.y - p.y, tp.x - p.x);
      s.aim = turnTo(s.aim, a, 1.3 * dt);
      if (s.cd <= 0 && Math.abs(angDiff(s.aim, a)) < 0.05) cannonFire(s, p, tp);
    } else s.aim = turnTo(s.aim, s.face, 0.8 * dt);
    // roof gun on the turret
    s.mgCd -= dt;
    const mp = vehLocal(s, -6, -5);
    if (s.think <= 0) { const list = sq.hold && o.type !== 'attack' ? [] : vehFoes(mp, G.weap.vmg.range); s.mgT = list.length ? list[0].e : null; }
    const m = s.mgT && !s.mgT.dead && !s.mgT.flee ? s.mgT : null;
    if (m) {
      const a = aimLead(mp, m, G.weap.vmg.speed); s.mgA = turnTo(s.mgA, a, 3.5 * dt);
      if (s.mgCd <= 0 && Math.abs(angDiff(s.mgA, a)) < 0.12) { s.mgCd = G.weap.vmg.rate; G.vehRounds = (G.vehRounds || 0) + 1; fireWeapon(s, mp.x + Math.cos(s.mgA) * 10, mp.y + Math.sin(s.mgA) * 10, s.mgA, G.weap.vmg, s.moving ? 1.5 : 1); }
    } else s.mgA = turnTo(s.mgA, s.aim, 3 * dt);
  }
  if (s.think <= 0) s.think = 0.3;
}
// the Nomad's cannon goes for big things and bunches: heavy enemies, walls it was told to break, groups standing close together
function cannonPick(s, sq, p) {
  const R = G.weap.vcan.range, ot = ordTarget(sq, p, R); if (ot) return ot;
  let best = null, bs = 0;
  for (const { e, d } of vehFoes(p, R)) {
    if (d < 45) continue;
    let sc = e.maxHp >= 300 ? 3 : 1;
    for (const o of G.ents) if (o !== e && o.team === 'n' && !o.dead && !o.fixed && hyp(o.x - e.x, o.y - e.y) < 46) sc += 0.6;
    sc -= d / R * 0.4;
    if (sc > bs) { bs = sc; best = e; }
  }
  return best;
}
function cannonFire(s, p, tp) {
  s.cd = VEH_RELOAD; s.kick = 1; G.vehShells = (G.vehShells || 0) + 1;
  const a = s.aim, x = p.x + Math.cos(a) * 40, y = p.y + Math.sin(a) * 40;
  G.projs.push({ kind: 'cshell', x, y, sx: x, sy: y, tx: tp.x + rr(-6, 6), ty: tp.y + rr(-6, 6), t: 0, T: Math.max(0.1, hyp(tp.x - x, tp.y - y) / 1000), R: 46, D: 165, W: 2.6 });
  fx({ type: 'flash', x, y, r: 13, life: 0.08, layer: 1 }); smoke(x, y, 8, 22, '92,90,82'); smoke(x - Math.cos(a) * 10, y - Math.sin(a) * 10, 6, 16, '92,90,82');
  noise(s.x, s.y, 640); sfx('boom', 0.75, x, y); G.shake = Math.min(4, G.shake + 1);
  if (Math.random() < 0.3) sayKey('vehShot', {}, 1);
}
function killVehicle(e) {
  e.dead = true; e.hp = 0;
  explode(e.x, e.y, 34, 0);
  G.wrecks.push({ kind: 'veh', model: e.model, x: e.x, y: e.y, face: e.face, aim: e.aim, t1: e.t1, t2: e.t2, mgA: e.mgA });
  burnAt(e.x, e.y, 24);
  G.sel.delete(e.squad); sayKey('vehDown', { SQ: e.squad.name }, 2);
}
KILL_SPECIAL.veh = e => killVehicle(e);
WRECK_DRAW.veh = (w, d) => drawVehicle(w, d);

// ---------- art (top-down, nose toward +x) ----------
function drawVehicle(s, wreck) { if (s.model === 'gun') drawNomad(s, wreck); else drawBisonApc(s, wreck); }
function vehShadow(face, len, wid) { ctx.save(); ctx.translate(2.5, 3.5); ctx.rotate(face); ctx.fillStyle = 'rgba(0,0,0,.32)'; rrect(ctx, -len / 2 + 1, -wid / 2 + 1, len - 2, wid - 2, 9); ctx.fill(); ctx.restore(); }
// the Bison: a big, smooth armored truck on four huge wheels. A blocky front with one small window on the right,
// a twin gun in the front-left corner and a twin gun on the roof toward the back.
function drawBisonApc(s, wreck) {
  const dk = (c, w) => wreck ? w : c, f = s.face || 0;
  vehShadow(f, 86, 50);
  ctx.save(); ctx.rotate(f);
  // four big tyres, smooth, rounded across their width
  for (const x of [-25, 25]) for (const k of [-1, 1]) {
    const y = k * 19.5;
    ctx.fillStyle = dk('#191a18', '#10100e'); rrect(ctx, x - 14, y - 5.5, 28, 11, 5.5); ctx.fill();
    if (!wreck) { const tg = ctx.createLinearGradient(0, y - 5.5, 0, y + 5.5); tg.addColorStop(0, 'rgba(255,255,255,0)'); tg.addColorStop(0.5, 'rgba(255,255,255,.09)'); tg.addColorStop(1, 'rgba(0,0,0,.2)'); ctx.fillStyle = tg; rrect(ctx, x - 13, y - 5, 26, 10, 5); ctx.fill(); }
    ctx.fillStyle = dk('#3d4143', '#1c1b18'); ctx.beginPath(); ctx.ellipse(x, y + k * 3.6, 6, 1.6, 0, 0, TAU); ctx.fill();
  }
  // the body: one smooth rounded box, wheel arches bulging over the tyres
  const g = ctx.createLinearGradient(0, -17, 0, 17);
  if (wreck) { g.addColorStop(0, '#2a2925'); g.addColorStop(1, '#141310'); } else { g.addColorStop(0, '#8a8e8f'); g.addColorStop(0.35, '#6c7072'); g.addColorStop(1, '#43474a'); }
  ctx.fillStyle = g; rrect(ctx, -41, -17, 83, 34, 7); ctx.fill();
  for (const x of [-25, 25]) for (const k of [-1, 1]) { ctx.beginPath(); ctx.ellipse(x, k * 15.5, 16, 3.6, 0, 0, TAU); ctx.fill(); }
  ctx.strokeStyle = 'rgba(12,14,15,.5)'; ctx.lineWidth = 1; rrect(ctx, -41, -17, 83, 34, 7); ctx.stroke();
  if (!wreck) { ctx.fillStyle = 'rgba(255,255,255,.07)'; rrect(ctx, -38, -15, 76, 9, 5); ctx.fill(); }
  // the blocky front: a square armored nose, flat at the front, one small window on the right
  ctx.fillStyle = dk('#5a5e60', '#1d1c19'); rrect(ctx, 26, -16, 15, 32, 3); ctx.fill();
  ctx.strokeStyle = 'rgba(12,14,15,.45)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(26, -16); ctx.lineTo(26, 16); ctx.stroke();
  ctx.fillStyle = dk('#16191b', '#0d0d0c'); rrect(ctx, 31, 5, 7, 7, 1.5); ctx.fill();
  if (!wreck) { ctx.fillStyle = 'rgba(140,180,200,.22)'; ctx.fillRect(32, 6, 2, 5); ctx.fillStyle = '#f2e6b8'; ctx.fillRect(40.5, -13, 1.8, 4); ctx.fillRect(40.5, 9, 1.8, 4); }
  // a smooth roof with one seam, a hatch, the rear grille and lights
  ctx.strokeStyle = 'rgba(15,17,18,.35)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(-6, -15); ctx.lineTo(-6, 15); ctx.stroke();
  ctx.fillStyle = dk('#55595b', '#1d1c19'); ctx.beginPath(); ctx.arc(8, 6, 4, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(12,14,15,.4)'; ctx.stroke();
  ctx.fillStyle = dk('#2b2e30', '#161614'); rrect(ctx, -40, -9, 5, 18, 1.5); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,.45)'; ctx.lineWidth = 0.8; for (let y = -7; y <= 7; y += 2.4) { ctx.beginPath(); ctx.moveTo(-40, y); ctx.lineTo(-35, y); ctx.stroke(); }
  if (!wreck) { ctx.fillStyle = '#b23a2c'; ctx.fillRect(-41.5, -14, 2, 4); ctx.fillRect(-41.5, 10, 2, 4); }
  // nose gun: a ball mount in the front-left corner of the nose, twin short barrels
  ctx.save(); ctx.translate(31, -9); ctx.rotate((s.t1 ?? f) - f);
  ctx.fillStyle = dk('#33373a', '#191917'); ctx.beginPath(); ctx.arc(0, 0, 5, 0, TAU); ctx.fill();
  ctx.fillStyle = dk('#202325', '#121211'); for (const o of [-1.7, 1.7]) ctx.fillRect(3, o - 0.85, 13, 1.7);
  ctx.fillStyle = dk('#555a5c', '#232220'); ctx.beginPath(); ctx.arc(-1, -1, 1.7, 0, TAU); ctx.fill();
  ctx.restore();
  // roof gun: a squat box turret toward the back, twin barrels
  ctx.save(); ctx.translate(-18, 3); ctx.rotate((s.t2 ?? f) - f);
  ctx.fillStyle = 'rgba(0,0,0,.3)'; rrect(ctx, -7, -5, 17, 13, 3); ctx.fill();
  ctx.fillStyle = dk('#4a4e50', '#1e1d1a'); rrect(ctx, -8.5, -6.5, 17, 13, 3.5); ctx.fill(); ctx.strokeStyle = 'rgba(10,12,13,.5)'; ctx.lineWidth = 0.8; ctx.stroke();
  ctx.fillStyle = dk('#232628', '#131312'); for (const o of [-2, 2]) ctx.fillRect(7, o - 0.9, 14, 1.8);
  ctx.fillStyle = dk('#2a2d2f', '#161614'); ctx.fillRect(19, -3.3, 2.6, 6.6);
  ctx.restore();
  ctx.restore();
}
// the Nomad: a light eight-wheeler in gray digital camo, small rugged wheels, a compact turret with a slim cannon
const NOMAD_CAMO = (() => { const r = mulberry32(808), out = []; for (let i = 0; i < 50; i++) out.push([-30 + r() * 62, -12 + r() * 24, 3 + (r() * 3 | 0) * 2, 2 + (r() * 2 | 0) * 2, r() < 0.5 ? 0 : 1]); return out; })();
function drawNomad(s, wreck) {
  const dk = (c, w) => wreck ? w : c, f = s.face || 0;
  vehShadow(f, 64, 34);
  ctx.save(); ctx.rotate(f);
  const roll = (s.wheel || 0) * 0.5;
  for (const x of [-21, -7, 7, 21]) for (const k of [-1, 1]) {
    ctx.fillStyle = dk('#1b1c1a', '#121210'); rrect(ctx, x - 6, k * 13.5 - 3.5, 12, 7, 3); ctx.fill();
    if (!wreck) { ctx.strokeStyle = 'rgba(80,80,74,.6)'; ctx.lineWidth = 1; for (let i = 0; i < 3; i++) { const tx = x - 5 + ((roll + i * 4) % 10); ctx.beginPath(); ctx.moveTo(tx, k * 13.5 - 3); ctx.lineTo(tx, k * 13.5 + 3); ctx.stroke(); } }
  }
  const hull = () => { ctx.beginPath(); ctx.moveTo(-30, -11.5); ctx.lineTo(18, -12.5); ctx.lineTo(26, -9.5); ctx.lineTo(32, -5); ctx.lineTo(32, 5); ctx.lineTo(26, 9.5); ctx.lineTo(18, 12.5); ctx.lineTo(-30, 11.5); ctx.closePath(); };
  hull(); const g = ctx.createLinearGradient(0, -13, 0, 13);
  if (wreck) { g.addColorStop(0, '#2b2a26'); g.addColorStop(1, '#151411'); } else { g.addColorStop(0, '#8c9294'); g.addColorStop(0.5, '#737a7c'); g.addColorStop(1, '#565c5e'); }
  ctx.fillStyle = g; ctx.fill();
  if (!wreck) { ctx.save(); hull(); ctx.clip(); for (const [x, y, w, h, c] of NOMAD_CAMO) { ctx.fillStyle = c ? 'rgba(48,54,58,.32)' : 'rgba(205,212,214,.22)'; ctx.fillRect(x, y, w, h); } ctx.restore(); }
  hull(); ctx.strokeStyle = 'rgba(12,14,15,.55)'; ctx.lineWidth = 1; ctx.stroke();
  ctx.strokeStyle = 'rgba(15,17,18,.4)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(18, -12.5); ctx.lineTo(18, 12.5); ctx.moveTo(-23, -11); ctx.lineTo(-23, 11); ctx.moveTo(18, -6); ctx.lineTo(28, -3.5); ctx.moveTo(18, 6); ctx.lineTo(28, 3.5); ctx.stroke();
  ctx.fillStyle = dk('#3a3f41', '#1a1917'); rrect(ctx, 20, -3.5, 6, 7, 1.5); ctx.fill(); ctx.fillStyle = dk('#1c2022', '#0e0e0d'); ctx.fillRect(23.5, -2, 1.8, 4);
  ctx.fillStyle = dk('#25292b', '#121211'); for (const x of [-17, -13, -9]) for (const k of [-1, 1]) { ctx.beginPath(); ctx.arc(x, k * 9.5, 1, 0, TAU); ctx.fill(); }
  if (!wreck) { ctx.fillStyle = '#d2392b'; ctx.fillRect(28.5, -9, 1.8, 3.4); ctx.fillRect(28.5, 5.6, 1.8, 3.4); ctx.fillRect(-30.5, -10, 1.5, 3.4); ctx.fillRect(-30.5, 6.6, 1.5, 3.4); }
  // the turret: compact and angular, swinging on its own
  ctx.save(); ctx.translate(-3, 0); ctx.rotate((s.aim ?? f) - f); ctx.scale(0.82, 0.82);
  const kick = (s.kick || 0) * 4;
  ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.moveTo(-16, -9); ctx.lineTo(10, -10); ctx.lineTo(18, -5); ctx.lineTo(18, 9); ctx.lineTo(10, 13); ctx.lineTo(-16, 12); ctx.closePath(); ctx.fill();
  const tur = () => { ctx.beginPath(); ctx.moveTo(-18, -11); ctx.lineTo(8, -12); ctx.lineTo(16, -7); ctx.lineTo(16, 7); ctx.lineTo(8, 12); ctx.lineTo(-18, 11); ctx.lineTo(-21, 0); ctx.closePath(); };
  tur(); const tg = ctx.createLinearGradient(0, -12, 0, 12);
  if (wreck) { tg.addColorStop(0, '#2c2b27'); tg.addColorStop(1, '#161511'); } else { tg.addColorStop(0, '#9aa0a2'); tg.addColorStop(0.5, '#7d8486'); tg.addColorStop(1, '#5d6466'); }
  ctx.fillStyle = tg; ctx.fill();
  if (!wreck) { ctx.save(); tur(); ctx.clip(); for (const [x, y, w, h, c] of NOMAD_CAMO.slice(0, 24)) { ctx.fillStyle = c ? 'rgba(48,54,58,.3)' : 'rgba(205,212,214,.2)'; ctx.fillRect(x * 0.6, y * 0.9, w, h); } ctx.restore(); }
  tur(); ctx.strokeStyle = 'rgba(12,14,15,.6)'; ctx.lineWidth = 1; ctx.stroke();
  ctx.strokeStyle = 'rgba(15,17,18,.4)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(8, -12); ctx.lineTo(8, 12); ctx.moveTo(-10, -11.4); ctx.lineTo(-10, 11.4); ctx.stroke();
  // the cannon: a small mantlet, a slim barrel, a brake only a touch wider than the barrel
  ctx.fillStyle = dk('#4e5456', '#1f1e1b'); rrect(ctx, 14 - kick, -3.2, 7, 6.4, 1.4); ctx.fill();
  ctx.fillStyle = dk('#5f6567', '#22211e'); ctx.fillRect(20 - kick, -1.4, 23, 2.8);
  ctx.fillStyle = dk('rgba(255,255,255,.12)', 'rgba(0,0,0,0)'); ctx.fillRect(21 - kick, -1.1, 21, 0.8);
  ctx.fillStyle = dk('#464c4e', '#1a1917'); rrect(ctx, 43 - kick, -2, 5, 4, 0.8); ctx.fill();
  ctx.fillStyle = dk('#16191a', '#0d0d0c'); ctx.fillRect(45 - kick, -2, 0.9, 4); ctx.fillRect(47.6 - kick, -0.7, 0.6, 1.4);
  // sight block, red lamps, the roof gun
  ctx.fillStyle = dk('#2f3436', '#151513'); rrect(ctx, -4, 4, 9, 5, 1.2); ctx.fill(); ctx.fillStyle = dk('#9fd0e0', '#1a1a18'); ctx.fillRect(3, 5, 1.6, 3);
  if (!wreck) { ctx.fillStyle = '#e04434'; ctx.beginPath(); ctx.arc(-14, -8, 1, 0, TAU); ctx.arc(-14, 8, 1, 0, TAU); ctx.fill(); }
  ctx.save(); ctx.translate(-4, -6); ctx.rotate((s.mgA ?? s.aim ?? f) - (s.aim ?? f));
  ctx.fillStyle = dk('#3a3f41', '#1a1917'); rrect(ctx, -3.5, -2.8, 8, 5.6, 1.2); ctx.fill(); ctx.fillStyle = dk('#1e2123', '#111110'); ctx.fillRect(4, -0.7, 9, 1.4);
  ctx.restore();
  ctx.restore();
  ctx.restore();
}
// ---------- the army tab and the brief ----------
function vehicleHTML() {
  fleetInit();
  const own = VEH_IDS.filter(id => SAVE.vehicles[id].owned);
  let h = `<h2 class="sec-h">Vehicles · one deploys per mission</h2>`;
  if (own.length) h += `<div class="list" style="gap:0">${own.map(id => `<div class="crew-row"><b style="color:${VEHICLES[id].col}">${VEHICLES[id].name.toUpperCase()}</b><span>${id === 'gun' ? 'Cannon and a roof gun' : 'Two machine-gun turrets'}, ${vehHull(id)} hull. ${shopText(SAVE.vehicles[id]).replace('Knocked down', 'Destroyed')}</span></div>`).join('')}</div>`;
  for (const id of VEH_IDS) if (!SAVE.vehicles[id].owned) {
    const V = VEHICLES[id], lock = !founded() ? 'Take the Spur first' : !B_('garage') ? reqText(['garage', 1]) : '';
    h += `<div class="upg"><div><h4>Buy the ${V.name}</h4><p>${V.blurb} It goes in its own slot, on top of the walker and the dropship. No vehicles in tunnel fights.${lock ? ` <span class="lock">${lock}.</span>` : ''}</p></div>${buyBtn(`data-vehicle="${id}"`, V.cost, lock, Object.keys(V.mats).length ? V.mats : undefined)}</div>`;
  }
  return h;
}
function vehicleBuy(d) {
  fleetInit();
  const id = d.vehicle, V = VEHICLES[id]; if (!V || SAVE.vehicles[id].owned || !founded() || !B_('garage') || !payFor(V.cost, V.mats)) return true;
  SAVE.vehicles[id] = { owned: true, ready: 0 }; writeSave(); sfx('clank', 0.6); refreshViews(false); return true;
}
function vehicleButtons(c) {
  fleetInit();
  const own = VEH_IDS.filter(id => SAVE.vehicles[id].owned); if (!own.length || !c || c.kind === 'landfall') return '';
  if (vehBanned(c)) return `<p class="tab-note" style="grid-column:1/-1;margin:0 0 2px">No vehicles on this one: the fighting is in tunnels.</p>`;
  return own.map(id => { const v = SAVE.vehicles[id], ok = vehUsable(id), on = vehSel === id; return `<button class="tm${on ? ' on' : ''}" data-veh="${id}" ${ok ? '' : 'disabled'}><b><i style="background:${VEHICLES[id].col}"></i>${VEHICLES[id].name}</b><small>${!inShop(v) ? (id === 'gun' ? 'Vehicle · cannon' : 'Vehicle · twin guns') : ok ? `In the shop · ${hullPct(repairCond(v))}` : `Wrecked · day ${v.ready}`}</small></button>`; }).join('')
    + `<button class="tm${vehSel ? '' : ' on'}" data-veh=""><b><i style="background:#555"></i>No vehicle</b><small>Stays in the hangar</small></button>`;
}
// after the mission: shop days and repair bills
function vehicleAfter(note) {
  for (const sq of G.squads) if (sq.veh) {
    const s0 = sq.members[0], r = SAVE.vehicles[sq.model]; if (!r) continue;
    note(sq.name, sendToShop(r, s0.dead ? 0 : Math.max(0, s0.hp) / s0.maxHp, s0.dead), r, 'destroyed');
  }
}
function vehicleRepairs() { return G.squads.filter(s => s.veh).reduce((a, s) => { const p = s.members[0]; return a + (p.dead ? 45000 : Math.round(Math.max(0, (p.hp0 ?? p.maxHp) - Math.max(0, p.hp)) / p.maxHp * 24000)); }, 0); }
