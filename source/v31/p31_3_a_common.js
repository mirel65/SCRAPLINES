// ================= V31 missions A: shared pieces (survey and water trucks, burrows, the Tesh well, desert decals) =================
// Five story missions live in p31_3_b..f: d_survey, d_water, d_maw, d_nests, d_oath. Everything here is prefixed ma.
// ---------- trucks: a survey truck (folded drill mast, dish) and a water tanker, both in Redwell sand paint ----------
function maDrawTruck(h, wreck) {
  const dn = wreck || h.dead, water = h.type === 'maWater';
  ctx.save(); ctx.translate(h.x, h.y); ctx.rotate(h.a || 0);
  ctx.fillStyle = 'rgba(40,20,8,.38)'; rrect(ctx, -31, -11, 72, 30, 7); ctx.fill();
  ctx.fillStyle = '#18140f';
  for (const wx of [-22, -9, 21]) for (const s of [-1, 1]) { rrect(ctx, wx - 6, s * 13 - 3.5, 12, 7, 2.5); ctx.fill(); }
  ctx.fillStyle = '#2e2a24'; rrect(ctx, -32, -11, 64, 22, 3); ctx.fill();
  if (water) {
    const g = ctx.createLinearGradient(0, -12, 0, 12);
    g.addColorStop(0, dn ? '#3a342c' : '#e2d7bd'); g.addColorStop(0.45, dn ? '#2c2822' : '#bcae8f'); g.addColorStop(1, dn ? '#221e1a' : '#7a6c55');
    ctx.fillStyle = g; rrect(ctx, -34, -11.5, 45, 23, 10); ctx.fill();
    ctx.strokeStyle = dn ? 'rgba(0,0,0,.3)' : 'rgba(70,58,40,.55)'; ctx.lineWidth = 1.2;
    for (const x of [-24, -12, 0]) { ctx.beginPath(); ctx.moveTo(x, -11); ctx.lineTo(x, 11); ctx.stroke(); }
    if (!dn) { ctx.fillStyle = '#3d6f8a'; ctx.fillRect(-34, -2, 45, 4); ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.fillRect(-34, -2, 45, 1); }
    ctx.fillStyle = dn ? '#1e1c18' : '#8c8270'; ctx.beginPath(); ctx.arc(-6, 0, 4.2, 0, TAU); ctx.fill();
    ctx.fillStyle = dn ? '#151310' : '#4f4a40'; ctx.beginPath(); ctx.arc(-6, 0, 2.2, 0, TAU); ctx.fill();
    // the hose reel at the back
    ctx.fillStyle = '#26231e'; ctx.beginPath(); ctx.arc(-31, 0, 5, 0, TAU); ctx.fill(); ctx.strokeStyle = '#4b6a54'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(-31, 0, 3.5, 0, TAU); ctx.stroke();
  } else {
    ctx.fillStyle = dn ? '#2a2620' : '#9a7448'; rrect(ctx, -34, -12, 45, 24, 3); ctx.fill();
    ctx.strokeStyle = dn ? 'rgba(0,0,0,.25)' : 'rgba(60,40,20,.5)'; ctx.lineWidth = 1; for (let x = -30; x < 10; x += 6) { ctx.beginPath(); ctx.moveTo(x, -11); ctx.lineTo(x, 11); ctx.stroke(); }
    // the drill mast: folded along the bed, raised (a lattice tower seen from above) while surveying
    const up = clamp(h.mast || 0, 0, 1);
    ctx.save(); ctx.translate(-26, 0); ctx.rotate(-up * 0.15);
    const L = 40 - up * 28;
    ctx.fillStyle = dn ? '#2c2822' : '#c9a24a'; ctx.fillRect(0, -3.5, L, 7);
    ctx.strokeStyle = dn ? 'rgba(0,0,0,.4)' : '#7a5f24'; ctx.lineWidth = 0.8; for (let x = 2; x < L; x += 5) { ctx.beginPath(); ctx.moveTo(x, -3.5); ctx.lineTo(x + 5, 3.5); ctx.moveTo(x, 3.5); ctx.lineTo(x + 5, -3.5); ctx.stroke(); }
    if (up > 0.6 && !dn) { ctx.fillStyle = '#e0c060'; ctx.beginPath(); ctx.arc(L * 0.5, 0, 6, 0, TAU); ctx.fill(); ctx.fillStyle = '#5a4520'; ctx.beginPath(); ctx.arc(L * 0.5, 0, 2.5, 0, TAU); ctx.fill(); }
    ctx.restore();
    // the dish and a crate
    ctx.fillStyle = dn ? '#2a2723' : '#d7d1c0'; ctx.beginPath(); ctx.ellipse(4, -6, 5, 4, 0.4, 0, TAU); ctx.fill();
    ctx.strokeStyle = dn ? '#1a1815' : '#77705f'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(4, -6); ctx.lineTo(7, -9); ctx.stroke();
    ctx.fillStyle = dn ? '#262019' : '#6e5636'; ctx.fillRect(0, 2, 9, 8);
  }
  hazard(ctx, -34, -12, 3.5, 24);
  ctx.fillStyle = dn ? '#2a2620' : '#c48a4a'; rrect(ctx, 12, -12, 21, 24, 4); ctx.fill();
  ctx.fillStyle = dn ? '#1c1a16' : '#a56f36'; ctx.fillRect(13, -12, 3, 24);
  ctx.fillStyle = '#15191a'; rrect(ctx, 25, -9, 6, 18, 2); ctx.fill();
  if (!dn) {
    ctx.fillStyle = 'rgba(200,230,240,.25)'; ctx.fillRect(26, -8, 2, 16);
    ctx.fillStyle = '#d8d0a0'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(33, s * 8, 1.4, 0, TAU); ctx.fill(); }
    ctx.fillStyle = h.state === 'threat' || h.state === 'waiting' ? `rgba(240,150,60,${0.5 + 0.5 * Math.sin(G.t * 8)})` : 'rgba(240,150,60,.35)';
    ctx.beginPath(); ctx.arc(19, -9, 1.6, 0, TAU); ctx.arc(19, 9, 1.6, 0, TAU); ctx.fill();
  }
  ctx.restore();
}
const _maDrawHauler = drawHauler;
drawHauler = function (h, wreck) { if (h.type === 'maSurvey' || h.type === 'maWater') maDrawTruck(h, wreck); else _maDrawHauler(h, wreck); };
// a truck that drives legs: path is the current leg; at its end it waits for maNextLeg()
function maTruck(type, name, x, y, a, leg, hp) {
  return addStruct({ kind: 'hauler', type, name, x, y, r: 22, a, hp: hp || 1300, maxHp: hp || 1300, sight: 160, armor: { arrow: 0.6, spear: 0.5, melee: 0.4, beast: 0.3, fire: 0.3 },
    path: leg.slice(), wi: 0, driving: true, state: 'idle', speed: 0, wheel: 0, arrived: false, disabled: false, mast: 0 });
}
function maNextLeg(h, leg) { if (!h || h.dead) return; h.path = leg.slice(); h.wi = 0; h.arrived = false; }
// the same leg for a truck following behind: the last point is pulled back along the final stretch
function maTrailLeg(leg, back) {
  const out = leg.map(p => p.slice()), n = out.length;
  if (n < 2) return out;
  const [ax, ay] = out[n - 2], [bx, by] = out[n - 1], L = hyp(bx - ax, by - ay) || 1, k = Math.min(back, L - 4) / L;
  out[n - 1] = [bx - (bx - ax) * k, by - (by - ay) * k];
  return out;
}
const maTrucksLeft = list => list.filter(t => t && !t.dead);
// the lead truck still moving: what the escort bot follows
const maLead = list => maTrucksLeft(list).find(t => !t.arrived) || null;

// ---------- burrows: a sandskitter nest in the ground. Fixed, team 'n', not auto-targeted: burn it by standing on it, or
// blow it up (grenades, rockets, kicks). While it lives it sends out a few skitters now and then. ----------
ARMOR.maNest = { bullet: 0.9, gun: 0.9, arrow: 1, spear: 1, melee: 0.8, kick: 0, blast: -0.3, shell: 0.2, fire: 0.3 };
function maNest(x, y, gid, o) {
  o = o || {};
  const e = add({ team: 'n', kind: 'maNest', x, y, r: 18, hp: o.hp || 520, maxHp: o.hp || 520, fixed: true, group: gid, seen: true, reveal: 0, burn: 0, burning: 0, popT: rr(6, 14), face: 0, sight: 0, seed: (x * 7 + y * 13) | 0, nm: o.nm || '' });
  obstacles.push({ x, y, r: 12, maNest: e.id });
  return e;
}
KILL_SPECIAL.maNest = e => {
  e.dead = true; e.hp = 0;
  obstacles = obstacles.filter(o => o.maNest !== e.id);
  for (let i = 0; i < 14; i++) { const a = rr(0, TAU), r = rr(6, 26); fx({ type: 'puff', x: e.x + Math.cos(a) * r, y: e.y + Math.sin(a) * r, r: rr(6, 12), c: '170,130,86', life: rr(0.8, 1.6), vx: Math.cos(a) * rr(20, 70), vy: Math.sin(a) * rr(20, 70), drag: 0.08 }); }
  for (let i = 0; i < 6; i++) smoke(e.x + rr(-10, 10), e.y + rr(-10, 10), rr(8, 12), rr(18, 28));
  fx({ type: 'boom', x: e.x, y: e.y, r: 34, life: 0.5, layer: 1 }); scorch(e.x, e.y, 30); sfx('crack', 1, e.x, e.y); sfx('thud', 0.8, e.x, e.y);
  G.wrecks.push({ kind: 'maNest', x: e.x, y: e.y, r: e.r, seed: e.seed });
  if (M.onNestDown) M.onNestDown(e);
};
WRECK_DRAW.maNest = w => {
  const rnd = mulberry32(w.seed || 3);
  ctx.fillStyle = 'rgba(30,18,10,.5)'; ctx.beginPath(); ctx.ellipse(0, 0, 20, 16, 0.3, 0, TAU); ctx.fill();
  ctx.fillStyle = '#6e5238'; for (let i = 0; i < 7; i++) { const a = rnd() * TAU, r = 8 + rnd() * 10; ctx.beginPath(); ctx.arc(Math.cos(a) * r, Math.sin(a) * r, 3 + rnd() * 3, 0, TAU); ctx.fill(); }
  ctx.fillStyle = 'rgba(20,12,6,.6)'; ctx.beginPath(); ctx.ellipse(0, 0, 8, 6, 0.3, 0, TAU); ctx.fill();
};
function maDrawNest(e) {
  const rnd = mulberry32(e.seed || 5);
  ctx.save(); ctx.translate(e.x, e.y);
  // the raised mound, its dark mouth, chitin and bones round it
  const g = ctx.createRadialGradient(-4, -4, 2, 0, 0, 26);
  g.addColorStop(0, '#c49a66'); g.addColorStop(0.6, '#9c744a'); g.addColorStop(1, 'rgba(120,86,52,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, 0, 27, 22, 0.3, 0, TAU); ctx.fill();
  for (let i = 0; i < 5; i++) { const a = rnd() * TAU, r = 10 + rnd() * 6; ctx.fillStyle = 'rgba(60,36,18,.55)'; ctx.beginPath(); ctx.ellipse(Math.cos(a) * r, Math.sin(a) * r, 4, 2.5, a, 0, TAU); ctx.fill(); }
  ctx.fillStyle = '#1b120a'; ctx.beginPath(); ctx.ellipse(0, 0, 9, 7, 0.3, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.beginPath(); ctx.ellipse(1, 1, 5, 4, 0.3, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#e4d8bc'; ctx.lineWidth = 1.3;
  for (let i = 0; i < 3; i++) { const a = rnd() * TAU, r = 16 + rnd() * 8; ctx.beginPath(); ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r); ctx.lineTo(Math.cos(a) * r + Math.cos(a + 1.4) * 7, Math.sin(a) * r + Math.sin(a + 1.4) * 7); ctx.stroke(); }
  ctx.fillStyle = '#8c5a2c'; for (let i = 0; i < 4; i++) { const a = rnd() * TAU, r = 13 + rnd() * 9; ctx.beginPath(); ctx.ellipse(Math.cos(a) * r, Math.sin(a) * r, 3, 1.6, a, 0, TAU); ctx.fill(); }
  // being burned: flames in the mouth, a progress ring
  if (e.burning > 0) {
    for (let i = 0; i < 5; i++) { const a = G.t * 5 + i * 1.3, r = 3 + (i % 3) * 2; ctx.fillStyle = `rgba(${240},${120 + i * 20},${40},${0.55 + 0.3 * Math.sin(G.t * 9 + i)})`; ctx.beginPath(); ctx.arc(Math.cos(a) * r, Math.sin(a) * r - 2, 3.5 + Math.sin(G.t * 7 + i) * 1.2, 0, TAU); ctx.fill(); }
  }
  if (e.burn > 0 && e.burn < 1) { ctx.strokeStyle = 'rgba(240,150,60,.9)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(0, 0, 24, -Math.PI / 2, -Math.PI / 2 + e.burn * TAU); ctx.stroke(); }
  ctx.restore();
  if (e.hp < e.maxHp) { const f = Math.max(0, e.hp) / e.maxHp; ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.fillRect(e.x - 16, e.y - 30, 32, 3); ctx.fillStyle = '#d9574c'; ctx.fillRect(e.x - 16, e.y - 30, 32 * f, 3); }
}
const _maDrawNative = drawNative;
drawNative = function (n) { if (n.kind === 'maNest') { maDrawNest(n); return; } _maDrawNative(n); };
// stand on a burrow (a soldier or the walker within 36) for secs with no awake skitter close by: it burns and caves in
function maNestStep(e, dt, secs) {
  if (e.dead) return;
  const ours = G.ents.some(u => (u.kind === 'soldier' || u.kind === 'mech' || u.kind === 'pony') && u.team === 'p' && !u.dead && !u.downed && !(u.squad && u.squad.ally) && hyp(u.x - e.x, u.y - e.y) < 38);
  const hot = G.ents.some(n => n.kind === 'skitter' && !n.dead && !n.burrow && !n.flee && hyp(n.x - e.x, n.y - e.y) < 90);
  if (ours && !hot) { e.burn = Math.min(1, e.burn + dt / secs); e.burning = 1; } else e.burning = Math.max(0, e.burning - dt);
  if (e.burn >= 1) { for (let i = 0; i < 6; i++) fx({ type: 'spark', x: e.x, y: e.y, vx: rr(-1, 1) * 120, vy: rr(-1, 1) * 120, drag: 0.08, life: rr(0.3, 0.6), c: '250,170,80', layer: 1 }); kill(e); }
}
// a burrow sends out a few skitters while it lives (pack of n, awake, at whoever is nearest)
function maNestPop(e, dt, gid, cap) {
  if (e.dead || (e.popT -= dt) > 0) return;
  e.popT = rr(16, 24);
  const live = G.ents.filter(n => n.kind === 'skitter' && !n.dead && n.group === gid).length;
  if (live >= cap) return;
  const f = nearestFriend(e); if (!f || hyp(f.x - e.x, f.y - e.y) > 600) return;
  const n = Math.min(3, cap - live);
  for (let i = 0; i < n; i++) { const s = spawnNative('skitter', e.x + rr(-10, 10), e.y + rr(-10, 10), gid, { alert: true, burrow: false }); s.last = { x: f.x, y: f.y }; s.target = f; }
  if (G.groups[gid]) G.groups[gid].n0 += n;
  sfx('skitter', 0.8, e.x, e.y);
}

// ---------- the Tesh well: a stone well ring with a winch. Ours (team 'p', fixed): the Varr will try to foul it ----------
function maWell(x, y, hp) {
  const e = add({ team: 'p', kind: 'maWell', x, y, r: 24, hp, maxHp: hp, fixed: true, sight: 200 });
  obstacles.push({ x, y, r: 24, maWell: true });
  return e;
}
WRECK_DRAW.maWell = w => {
  ctx.fillStyle = '#5a4a3a'; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; ctx.beginPath(); ctx.arc(Math.cos(a) * 21, Math.sin(a) * 21, 5, 0, TAU); ctx.fill(); }
  ctx.fillStyle = '#140e08'; ctx.beginPath(); ctx.arc(0, 0, 14, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#2a1e14'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-22, 6); ctx.lineTo(18, -12); ctx.stroke();
};
function maDrawWell(e) {
  ctx.save(); ctx.translate(e.x, e.y);
  ctx.fillStyle = 'rgba(30,18,10,.45)'; ctx.beginPath(); ctx.arc(3, 4, 28, 0, TAU); ctx.fill();
  for (let i = 0; i < 14; i++) { const a = i / 14 * TAU + 0.1; ctx.fillStyle = i % 2 ? '#a89276' : '#968066'; ctx.beginPath(); ctx.ellipse(Math.cos(a) * 21, Math.sin(a) * 21, 6, 4.5, a, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(255,240,210,.18)'; ctx.beginPath(); ctx.ellipse(Math.cos(a) * 21 - 1, Math.sin(a) * 21 - 1, 4, 2.5, a, 0, TAU); ctx.fill(); }
  const wg = ctx.createRadialGradient(0, 0, 2, 0, 0, 15); wg.addColorStop(0, '#0e2a33'); wg.addColorStop(0.7, '#1d4a55'); wg.addColorStop(1, '#2a2218');
  ctx.fillStyle = wg; ctx.beginPath(); ctx.arc(0, 0, 15, 0, TAU); ctx.fill();
  ctx.strokeStyle = `rgba(160,220,230,${0.25 + 0.15 * Math.sin(G.t * 1.7)})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(-3, -2, 6, 0.4, 2.2); ctx.stroke();
  // the winch frame: two bone-and-timber posts and a crossbar with a rope and bucket
  ctx.fillStyle = '#4a3624'; ctx.fillRect(-26, -3, 6, 6); ctx.fillRect(20, -3, 6, 6);
  ctx.fillStyle = '#6a4e32'; ctx.fillRect(-23, -1.8, 46, 3.6); ctx.fillStyle = '#d8c9a8'; ctx.fillRect(-4, -2.5, 8, 5);
  ctx.strokeStyle = '#8a7a5a'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 6); ctx.stroke(); ctx.fillStyle = '#5c4630'; ctx.beginPath(); ctx.arc(0, 7, 2.5, 0, TAU); ctx.fill();
  ctx.restore();
  if (e.hp < e.maxHp) { const f = Math.max(0, e.hp) / e.maxHp; ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.fillRect(e.x - 22, e.y - 38, 44, 4); ctx.fillStyle = f > 0.4 ? '#8fc0a8' : '#d9574c'; ctx.fillRect(e.x - 22, e.y - 38, 44 * f, 4); }
}

// ---------- ground decals ----------
// a hide awning on bone poles (col: the hide), a stone cistern (fill level drawn live), a cairn with a cloth, survey stakes,
// a stone pen, a charge field (buried charges with marker flags), a sign post
function maAwning(g, x, y, w, h, a, col) {
  g.save(); g.translate(x, y); g.rotate(a || 0);
  g.fillStyle = 'rgba(30,18,10,.38)'; g.fillRect(-w / 2 + 6, -h / 2 + 7, w, h);
  g.fillStyle = col || '#6e4a2e'; g.beginPath(); g.moveTo(-w / 2, -h / 2); g.quadraticCurveTo(0, -h / 2 + 5, w / 2, -h / 2); g.lineTo(w / 2, h / 2); g.quadraticCurveTo(0, h / 2 + 5, -w / 2, h / 2); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(40,24,12,.5)'; g.lineWidth = 1; for (let k = -w / 2 + 8; k < w / 2; k += 9) { g.beginPath(); g.moveTo(k, -h / 2 + 2); g.lineTo(k, h / 2 + 2); g.stroke(); }
  g.fillStyle = 'rgba(255,230,190,.12)'; g.fillRect(-w / 2, -h / 2, w, h * 0.35);
  g.fillStyle = '#e4d6b8'; for (const [px, py] of [[-w / 2, -h / 2], [w / 2, -h / 2], [-w / 2, h / 2], [w / 2, h / 2]]) { g.beginPath(); g.arc(px, py, 2.4, 0, TAU); g.fill(); }
  g.restore();
}
function maCistern(g, x, y, r) {
  g.fillStyle = 'rgba(30,18,10,.4)'; g.beginPath(); g.arc(x + 4, y + 5, r + 6, 0, TAU); g.fill();
  const rnd = mulberry32((x + y) | 0);
  for (let i = 0; i < 22; i++) { const a = i / 22 * TAU; g.fillStyle = rnd() < 0.5 ? '#9e8a70' : '#8a765e'; g.beginPath(); g.ellipse(x + Math.cos(a) * r, y + Math.sin(a) * r, 7, 5, a, 0, TAU); g.fill(); }
  g.fillStyle = '#3a2c1e'; g.beginPath(); g.arc(x, y, r - 5, 0, TAU); g.fill();
  g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.arc(x + 3, y + 3, r - 7, 0, TAU); g.fill();
}
function maCairn(g, x, y, col) {
  g.fillStyle = 'rgba(30,18,10,.4)'; g.beginPath(); g.ellipse(x + 5, y + 6, 16, 11, 0, 0, TAU); g.fill();
  for (const [dx, dy, r, c] of [[-6, 4, 7, '#8e7a62'], [6, 3, 6.5, '#9a866c'], [0, -2, 6, '#a8947a'], [-2, -7, 4.5, '#b4a086'], [1, -11, 3, '#c2ae94']]) { g.fillStyle = c; g.beginPath(); g.arc(x + dx, y + dy, r, 0, TAU); g.fill(); }
  g.strokeStyle = col || '#2f3a6b'; g.lineWidth = 3; g.beginPath(); g.moveTo(x + 2, y - 10); g.quadraticCurveTo(x + 12, y - 12, x + 18, y - 4); g.stroke();
}
function maStake(g, x, y, lab) {
  g.fillStyle = 'rgba(30,18,10,.35)'; g.beginPath(); g.arc(x + 2, y + 3, 5, 0, TAU); g.fill();
  g.fillStyle = '#e8e0cc'; g.fillRect(x - 2, y - 2, 4, 4); g.fillStyle = '#d65a2a'; g.fillRect(x - 2, y - 2, 4, 1.5);
  g.strokeStyle = 'rgba(214,90,42,.55)'; g.setLineDash([4, 4]); g.lineWidth = 1.2; g.beginPath(); g.arc(x, y, 46, 0, TAU); g.stroke(); g.setLineDash([]);
  if (lab) { g.fillStyle = 'rgba(60,30,14,.75)'; g.font = '700 9px "Barlow Condensed", sans-serif'; g.textAlign = 'center'; g.fillText(lab, x, y - 52); }
}
function maPen(g, x, y, rx, ry, seed) {
  const rnd = mulberry32(seed || 9);
  g.fillStyle = 'rgba(110,84,56,.35)'; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); g.fill();
  for (let i = 0; i < 40; i++) { const a = i / 40 * TAU; if (i > 36) continue; const px = x + Math.cos(a) * rx, py = y + Math.sin(a) * ry; g.fillStyle = rnd() < 0.5 ? '#8e7a60' : '#7a664e'; g.beginPath(); g.arc(px, py, 3 + rnd() * 2, 0, TAU); g.fill(); }
  g.fillStyle = 'rgba(70,50,30,.35)'; for (let i = 0; i < 30; i++) { g.beginPath(); g.arc(x + (rnd() - 0.5) * rx * 1.6, y + (rnd() - 0.5) * ry * 1.6, 1.4, 0, TAU); g.fill(); }
}
function maChargeField(g, x, y, r, seed) {
  const rnd = mulberry32(seed || 11);
  g.strokeStyle = 'rgba(120,60,30,.35)'; g.lineWidth = 1; g.setLineDash([2, 5]); g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke(); g.setLineDash([]);
  for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + rnd() * 0.3, d = r * (0.35 + rnd() * 0.55), px = x + Math.cos(a) * d, py = y + Math.sin(a) * d;
    g.fillStyle = 'rgba(90,60,36,.55)'; g.beginPath(); g.ellipse(px, py, 7, 5, a, 0, TAU); g.fill();
    g.strokeStyle = '#3a2a1a'; g.lineWidth = 1; g.beginPath(); g.moveTo(px, py); g.lineTo(px + 3, py - 9); g.stroke();
    g.fillStyle = '#2f3a6b'; g.beginPath(); g.moveTo(px + 3, py - 9); g.lineTo(px + 9, py - 7); g.lineTo(px + 3, py - 5); g.fill(); }
  // the firing line from the field to the edge
  g.strokeStyle = 'rgba(40,24,12,.5)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + r * 0.8, y + r * 0.2, x + r * 1.3, y + r * 0.5); g.stroke();
}
function maSign(g, x, y, txt) {
  g.fillStyle = 'rgba(30,18,10,.4)'; g.fillRect(x - 15, y + 2, 34, 6);
  g.fillStyle = '#4a3624'; g.fillRect(x - 13, y - 2, 3, 8); g.fillRect(x + 11, y - 2, 3, 8);
  g.fillStyle = '#c8a46a'; g.fillRect(x - 17, y - 9, 34, 9); g.strokeStyle = '#6a4a2a'; g.lineWidth = 1; g.strokeRect(x - 17, y - 9, 34, 9);
  g.fillStyle = '#5a3418'; g.font = '700 7px "Barlow Condensed", sans-serif'; g.textAlign = 'center'; g.fillText(txt, x, y - 2.2);
}
// dune goats in a herd: purely for looks, drawn live (they mill about their pen and bolt when anything comes close)
function maHerd(cx, cy, n, rx, ry, seed) { const rnd = mulberry32(seed || 21); return Array.from({ length: n }, () => ({ x: cx + (rnd() - 0.5) * rx * 1.6, y: cy + (rnd() - 0.5) * ry * 1.6, a: rnd() * TAU, cx, cy, rx, ry, t: rnd() * 5, c: ['#d8c6a4', '#6e5440', '#bca07a', '#8a6a4a'][Math.floor(rnd() * 4)], dead: false })); }
function maHerdStep(herd, dt) {
  for (const h of herd) {
    if (h.dead) continue;
    h.t -= dt;
    let fx0 = 0, fy0 = 0;
    for (const e of G.ents) if (!e.dead && (e.team === 'n' || e.kind === 'mech') && !e.fixed && hyp(e.x - h.x, e.y - h.y) < 70) { fx0 += h.x - e.x; fy0 += h.y - e.y; }
    if (fx0 || fy0) { const a = Math.atan2(fy0, fx0); h.a = a; h.x += Math.cos(a) * 50 * dt; h.y += Math.sin(a) * 50 * dt; }
    else if (h.t < 0) { h.t = rr(2, 6); h.a = Math.atan2(h.cy + rr(-h.ry, h.ry) - h.y, h.cx + rr(-h.rx, h.rx) - h.x); h.go = rr(0.6, 1.6); }
    else if (h.go > 0) { h.go -= dt; h.x += Math.cos(h.a) * 12 * dt; h.y += Math.sin(h.a) * 12 * dt; }
    h.x = clamp(h.x, 20, MAP_W - 20); h.y = clamp(h.y, 20, MAP_H - 20);
  }
}
function maHerdDraw(herd) {
  for (const h of herd) {
    if (h.dead || h.x < V.x0 - 20 || h.x > V.x1 + 20 || h.y < V.y0 - 20 || h.y > V.y1 + 20) continue;
    ctx.save(); ctx.translate(h.x, h.y); ctx.rotate(h.a);
    ctx.fillStyle = 'rgba(30,18,10,.3)'; ctx.beginPath(); ctx.ellipse(2, 2, 7, 4.5, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = h.c; ctx.beginPath(); ctx.ellipse(0, 0, 6.5, 4, 0, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(6.5, 0, 2.8, 2.2, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#3a2a1a'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(7, -1.5); ctx.lineTo(5, -4); ctx.moveTo(7, 1.5); ctx.lineTo(5, 4); ctx.stroke();
    ctx.restore();
  }
}
// a Tesh band's goal follows something (a truck, the walker): call every so often
function maFollow(sq, e, off, r) { if (!sq || !e || e.dead) return; const a = (e.a ?? e.face ?? 0) + (off || 0); allyGoal(sq, e.x + Math.cos(a) * 60, e.y + Math.sin(a) * 60, 'push', r || 70); }
// a C-shaped rock rim (a hollow open on one side): centre, outer and inner radius, the opening's angle and half-width
function maHollowPoly(cx, cy, R1, R0, open, half, seed) {
  const rnd = mulberry32(seed || 13), out = [], inn = [], N = 26, a0 = open + half, a1 = open + TAU - half;
  for (let i = 0; i <= N; i++) { const a = a0 + (a1 - a0) * i / N; out.push([Math.round(cx + Math.cos(a) * R1 * (1 + (rnd() - 0.5) * 0.12)), Math.round(cy + Math.sin(a) * R1 * (1 + (rnd() - 0.5) * 0.12))]); }
  for (let i = N; i >= 0; i--) { const a = a0 + (a1 - a0) * i / N; inn.push([Math.round(cx + Math.cos(a) * R0 * (1 + (rnd() - 0.5) * 0.1)), Math.round(cy + Math.sin(a) * R0 * (1 + (rnd() - 0.5) * 0.1))]); }
  return [...out, ...inn];
}
// our own units near a point (anyUnitNear also counts the Tesh, who run ahead and would finish objectives for us)
const maOursNear = (p, r) => G.ents.some(e => (e.kind === 'soldier' || e.kind === 'mech' || e.kind === 'pony' || e.kind === 'veh') && !e.dead && !e.downed && !(e.squad && e.squad.ally) && hyp(e.x - p.x, e.y - p.y) < r);
// how many of the Tesh in a mission are dead (for ledgers and lines)
const maTeshLost = () => (G.ds ? G.ds.teshLost : 0);

// ---------- getting round the rock: a coarse nav grid for maps with mesas (missions with M.maNav) ----------
// moveDir, mechGoTo and driveTo all ask routePoint for a waypoint. On these maps, when the straight line to the goal
// crosses rock, we answer with the next corner of an A* path over a 32 px grid (cells within 48 px of rock are shut).
function maNavBuild() {
  const C = 32, W = Math.ceil(MAP_W / C), H = Math.ceil(MAP_H / C), g = new Uint8Array(W * H), pad = 48;
  const boxes = SPEC.mesas.map(p => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y] of p) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); } return [x0 - pad, y0 - pad, x1 + pad, y1 + pad]; });
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const x = (i + 0.5) * C, y = (j + 0.5) * C;
    for (let k = 0; k < boxes.length; k++) { const b = boxes[k]; if (x < b[0] || x > b[2] || y < b[1] || y > b[3]) continue; if (inRock([SPEC.mesas[k]], x, y, pad)) { g[j * W + i] = 1; break; } }
  }
  return { C, W, H, g };
}
const maNavCell = (N, x, y) => { const i = clamp(Math.floor(x / N.C), 0, N.W - 1), j = clamp(Math.floor(y / N.C), 0, N.H - 1); return j * N.W + i; };
function maNavClear(N, ax, ay, bx, by) {
  const d = hyp(bx - ax, by - ay), n = Math.ceil(d / 14);
  for (let k = 1; k < n; k++) { const t = k / n; if (N.g[maNavCell(N, ax + (bx - ax) * t, ay + (by - ay) * t)]) return false; }
  return true;
}
function maNavFree(N, c) {
  if (!N.g[c]) return c;
  const ci = c % N.W, cj = (c / N.W) | 0;
  for (let r = 1; r < 8; r++) for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) { const i = ci + di, j = cj + dj; if (i < 0 || j < 0 || i >= N.W || j >= N.H) continue; const k = j * N.W + i; if (!N.g[k]) return k; }
  return c;
}
function maNavPath(N, ax, ay, bx, by) {
  const s = maNavFree(N, maNavCell(N, ax, ay)), t = maNavFree(N, maNavCell(N, bx, by)), W = N.W, n = N.g.length;
  const gs = new Float32Array(n).fill(1e9), from = new Int32Array(n).fill(-1), shut = new Uint8Array(n), heap = [];
  const hx = t % W, hy = (t / W) | 0, h = k => { const dx = Math.abs(k % W - hx), dy = Math.abs(((k / W) | 0) - hy); return dx + dy - 0.59 * Math.min(dx, dy); };
  const push = (f, k) => { heap.push([f, k]); let i = heap.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
  const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } } return top; };
  gs[s] = 0; push(h(s), s);
  let found = false, iter = 0;
  while (heap.length && iter++ < 9000) {
    const [, k] = pop(); if (shut[k]) continue; shut[k] = 1;
    if (k === t) { found = true; break; }
    const ki = k % W, kj = (k / W) | 0;
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
      if (!di && !dj) continue; const i = ki + di, j = kj + dj; if (i < 0 || j < 0 || i >= W || j >= N.H) continue;
      const q = j * W + i; if (N.g[q] || shut[q]) continue;
      if (di && dj && (N.g[kj * W + i] || N.g[j * W + ki])) continue;
      const ng = gs[k] + (di && dj ? 1.414 : 1); if (ng < gs[q]) { gs[q] = ng; from[q] = k; push(ng + h(q), q); }
    }
  }
  if (!found) return null;
  const cells = []; for (let k = t; k !== -1; k = from[k]) cells.push(k); cells.reverse();
  const pts = cells.map(k => [(k % W + 0.5) * N.C, (((k / W) | 0) + 0.5) * N.C]); pts.push([bx, by]);
  // pull the string: keep only the corners
  const out = []; let cx = ax, cy = ay, i = 0;
  while (i < pts.length) { let j = pts.length - 1; while (j > i && !maNavClear(N, cx, cy, pts[j][0], pts[j][1])) j--; out.push(pts[j]); [cx, cy] = pts[j]; i = j + 1; }
  return out;
}
function maNavPoint(e, tx, ty) {
  const N = G.maNav || (G.maNav = maNavBuild());
  let q = e.maQ;
  if (!q || G.t - q.t > 0.6 || hyp(q.tx - tx, q.ty - ty) > 24) q = e.maQ = { t: G.t, tx, ty, ok: maNavClear(N, e.x, e.y, tx, ty) };
  if (q.ok) { e.maP = null; return null; }
  let c = e.maP;
  if (!c || hyp(c.tx - tx, c.ty - ty) > 48 || G.t - c.t > 5) c = e.maP = { tx, ty, t: G.t, i: 0, pts: maNavPath(N, e.x, e.y, tx, ty) };
  if (!c.pts || !c.pts.length) return null;
  for (let n = 0; n < 2 && c.i + 1 < c.pts.length && (hyp(c.pts[c.i][0] - e.x, c.pts[c.i][1] - e.y) < 26 || maNavClear(N, e.x, e.y, c.pts[c.i + 1][0], c.pts[c.i + 1][1])); n++) c.i++;
  const p = c.pts[c.i]; return { x: p[0], y: p[1] };
}
const _maRoute = routePoint;
routePoint = function (e, tx, ty) {
  if (M && M.maNav && !CAVE && SPEC && SPEC.mesas && SPEC.mesas.length && !(e.kind === 'wall' || e.fixed)) { const w = maNavPoint(e, tx, ty); if (w) return w; }
  return _maRoute(e, tx, ty);
};
