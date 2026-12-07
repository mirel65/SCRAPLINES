// ================= V31: the Tesh, allied desert Oskai =================
// Tesh bands are V20 allies (team 'p' soldiers in G.allies: no orders, losses are theirs) with their own brain and
// look: spear bands charge whatever comes near, sling bands keep their distance and throw. Steer them like any
// allies with allyGoal(sq, x, y, 'push' | 'hold', r). spawnTeshBand(x, y, o) -> the squad.
//   o: { n (5), sling (false), name ("Kaddo's spears"), lead ('Kaddo'), hp (60), face, key }
ALLY_UNI.tesh = ['#2f3a6b', '#b2853d', '#8d6a48'];
const TESH_NAMES = ['Oro', 'Senna', 'Haddu', 'Mirr', 'Tal', 'Yeso', 'Kesh', 'Anu', 'Doran', 'Ibbe', 'Ruu', 'Pell', 'Sarai', 'Teo', 'Ulan', 'Vash'];
const TESH_FORM = [[0, 0], [-15, -9], [15, -9], [-15, 10], [15, 10], [0, 19], [0, -18], [-28, 0], [28, 0]];
const _dsBuildWeapons = buildWeapons;
buildWeapons = function () {
  const w = _dsBuildWeapons();
  w.teshspear = { range: 26, cd: [0.9, 1.3], dmg: 20, spread: 0, pellets: 1, speed: 400, len: 0.1, w: 0.1, snd: 'stab', noise: 120 };
  w.teshsling = { range: 175, cd: [2.0, 2.8], dmg: 15, spread: 0.05, pellets: 1, speed: 260, len: 0.1, w: 0.1, snd: 'throw', noise: 150 };
  return w;
};
function spawnTeshBand(x, y, o) {
  o = o || {};
  const n = o.n || 5, sling = !!o.sling, names = shuffle(TESH_NAMES);
  const sq = spawnAllySquad({ x, y, n, hp: o.hp || 60, name: o.name || (sling ? 'Tesh slingers' : 'Tesh spears'), lead: o.lead || names[0], color: '#8f9ee0', uni: 'tesh', weapon: sling ? 'teshsling' : 'teshspear', face: o.face, key: o.key });
  sq.tesh = true; sq.sling = sling;
  sq.members.forEach((s, i) => { s.slot = i % TESH_FORM.length; s.name = i === 0 ? sq.lead : names[(i + 1) % names.length]; s.lunge = 0; s.tesh = true; });
  return sq;
}
function teshThink(sq) {
  const c = squadCenter(sq), g = sq.goal || { x: c.x, y: c.y, mode: 'hold', r: 50 };
  let foe = null, fd = 1e9;
  for (const e of G.ents) { if (e.team !== 'n' || e.dead || e.flee || e.perch || e.fixed || e.kind === 'maw' || (e.kind === 'skitter' && e.burrow)) continue; const d = hyp(e.x - c.x, e.y - c.y); if (d < fd) { fd = d; foe = e; } }
  const gd = hyp(g.x - c.x, g.y - c.y), reach = sq.sling ? 175 : 220;
  if (foe && fd < reach && (g.mode === 'push' || hyp(foe.x - g.x, foe.y - g.y) < (g.r || 50) + 220)) { sq.foe = foe; sq.order = { type: 'hold', x: c.x, y: c.y }; return; }
  sq.foe = null;
  if (gd > (g.r || 50)) { const k = Math.min(gd, 110) / gd; sq.order = { type: 'hold', x: c.x + (g.x - c.x) * k, y: c.y + (g.y - c.y) * k }; return; }
  sq.order = { type: 'hold', x: g.x, y: g.y };
}
function updTesh(s, sq, dt) {
  s.cd -= dt; s.lunge = Math.max(0, (s.lunge || 0) - dt * 3); s.moving = false;
  if ((s.brushT -= dt) <= 0) { s.brushT = 0.3; s.inBrush = inBrush(s.x, s.y); }
  if ((s.think -= dt) <= 0) { s.think = 0.3; s.target = pickTarget(s, sq.sling ? 175 : sq.foe ? 230 : 110, sq.foe && !sq.foe.dead ? sq.foe : null); }
  const t = s.target && !s.target.dead && !s.target.flee && visible(s.target) ? s.target : null;
  if (t && !sq.sling) {
    const de = hitDist(t, s.x, s.y) - s.r, a = Math.atan2(t.y - s.y, t.x - s.x);
    if (de > 5) { moveDir(s, t.x - Math.cos(a) * 4, t.y - Math.sin(a) * 4, 58, dt, true); s.moving = true; }
    else { s.face = turnTo(s.face, a, 8 * dt); if (s.cd <= 0) { s.cd = rr(0.9, 1.3); s.lunge = 1; damage(t, 20, 'melee', s); sfx('stab', 0.7, s.x, s.y); } }
    return;
  }
  if (t && sq.sling) {
    const d = hyp(t.x - s.x, t.y - s.y), a = Math.atan2(t.y - s.y, t.x - s.x);
    if (d < 70) { moveDir(s, s.x - Math.cos(a) * 40, s.y - Math.sin(a) * 40, 52, dt, false); s.moving = true; }
    s.face = turnTo(s.face, a, 6 * dt);
    if (s.cd <= 0 && Math.abs(angDiff(s.face, a)) < 0.2) { s.cd = rr(2.0, 2.8); s.lunge = 1; const T = Math.max(0.25, d / 300); G.projs.push({ kind: 'sling', sx: s.x, sy: s.y, x: s.x, y: s.y, tx: t.x + (t.vx || 0) * T, ty: t.y + (t.vy || 0) * T, t: 0, T, tg: t, dmg: 15, src: s }); sfx('throw', 0.7, s.x, s.y); }
    return;
  }
  const o = sq.order, f = TESH_FORM[s.slot || 0], gx = o.x + f[0], gy = o.y + f[1];
  if (hyp(gx - s.x, gy - s.y) > 3) { moveDir(s, gx, gy, 52, dt, true); s.moving = true; }
}
const _dsUpdAllySquad = updAllySquad;
updAllySquad = function (sq, dt) {
  if (!sq.tesh) { _dsUpdAllySquad(sq, dt); return; }
  if (!alive(sq)) return;
  if ((sq.aiT -= dt) <= 0) { sq.aiT = rr(0.4, 0.6); teshThink(sq); }
  for (const s of sq.members) if (!s.dead) updTesh(s, sq, dt);
};
const _dsAllyDown = allyDown;
allyDown = function (e) {
  const n0 = G.fx.length, tesh = e.squad && e.squad.tesh, t0 = G.allyDownT;
  if (tesh) G.allyDownT = G.t; // the Tesh have their own line, not the Colonial "Trooper down!"
  _dsAllyDown(e);
  if (tesh && !e.squad.members.every(m => m.dead) && G.t - (t0 || -99) > 12) sayKey('teshDown', { SQ: e.squad.name }, 1);
  else if (tesh) G.allyDownT = t0 === undefined ? G.allyDownT : t0;
  if (tesh) { const D = dsG(); if (D) D.teshLost++; for (let i = G.fx.length - 1; i >= n0; i--) if (G.fx[i].type === 'corpse') { G.fx[i].kind = 'tesh'; break; } }
};
const teshAlive = () => (G.allies || []).filter(sq => sq.tesh).reduce((a, sq) => a + sq.members.filter(s => !s.dead).length, 0);
function drawTesh(s) {
  const sq = s.squad;
  ctx.save(); ctx.translate(s.x, s.y); shadow(1.5, 2.5, 7, 6); ctx.rotate(s.face);
  const st = s.moving ? Math.sin((s.walk || 0) * 1.3) * 2.2 : 0;
  ctx.fillStyle = '#3a2a1c'; ctx.fillRect(-2 + st, -4.5, 4.5, 2.6); ctx.fillRect(-2 - st, 1.9, 4.5, 2.6);
  if (!sq.sling) {
    const l = (s.lunge || 0) * 8;
    ctx.strokeStyle = '#7a5c38'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-11 + l, 3.6); ctx.lineTo(19 + l, 3.6); ctx.stroke();
    ctx.fillStyle = '#c9c3b2'; ctx.beginPath(); ctx.moveTo(19 + l, 2); ctx.lineTo(25 + l, 3.6); ctx.lineTo(19 + l, 5.2); ctx.fill();
    ctx.fillStyle = '#3f4f9a'; ctx.fillRect(15 + l, 3.9, 1.6, 2.8);
  } else {
    const sw = (s.lunge || 0);
    ctx.strokeStyle = '#8a6a44'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(2, 3.5); ctx.quadraticCurveTo(6 - sw * 10, 9, 8 - sw * 14, 4 - sw * 2); ctx.stroke();
    ctx.fillStyle = '#a39a86'; ctx.beginPath(); ctx.arc(8 - sw * 14, 4 - sw * 2, 1.3, 0, TAU); ctx.fill();
    ctx.fillStyle = '#6a5034'; rrect(ctx, -7, -5, 3, 6, 1); ctx.fill();
  }
  // an indigo cloak over ochre wraps, a bare head with a headband and ochre paint
  ctx.fillStyle = '#26305a'; ctx.beginPath(); ctx.moveTo(-1, -5.8); ctx.quadraticCurveTo(-9, -4.5, -9.4, 0); ctx.quadraticCurveTo(-9, 4.5, -1, 5.8); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#b2853d'; ctx.beginPath(); ctx.ellipse(0, 0, 4.5, 6.2, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#2f3a6b'; ctx.beginPath(); ctx.ellipse(-1, 0, 3.2, 6, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#8d6a48'; ctx.beginPath(); ctx.arc(0.8, 0, 3.4, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#3f4f9a'; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.arc(0.8, 0, 3.4, Math.PI * 0.6, Math.PI * 1.4); ctx.stroke();
  ctx.fillStyle = '#d8a048'; ctx.fillRect(3, -1.6, 1, 3.2);
  if (s.slot === 0) { ctx.fillStyle = '#e6dcc4'; ctx.beginPath(); ctx.arc(-1.6, -2.6, 0.9, 0, TAU); ctx.arc(-1.6, 2.6, 0.9, 0, TAU); ctx.fill(); }
  ctx.restore();
}
const _dsDrawSoldier = drawSoldier;
drawSoldier = function (s) { if (s.squad && s.squad.tesh) { drawTesh(s); return; } _dsDrawSoldier(s); };
