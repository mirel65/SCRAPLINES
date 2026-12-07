// ================= the Jackrabbit: our second walker =================
// Two arm machine guns that fire like the Mule's cannons, and a cannon on top in place of the rocket rack.
// Built on the Wedge layout: a hull as broad as the Mule's, a blunt nose, slate gray, the cannon a little off the centerline.
// The arms stand clear of the hull on shoulder joints, wider apart than the Mule's, each with a long twin-barrel gun pod.
LINES.cannonShot = [['MULE', 'Cannon, firing.'], ['MULE', 'Shot out.'], ['MULE', 'Main gun firing.']];
const JR_PAL = { a: '#6f7d87', b: '#56636c', c: '#38424a', arm: '#3f474d', armL: '#59636a', leg: '#3a4045', foot: '#2b3034', acc: '#c9a24a' };
const JR_GUN_Y = -5;   // the cannon sits this far left of the centerline
const JR_ARM = { x: 32, y: 25 };   // arm-gun muzzles: the bores in the front of each pod, this far ahead of the hull centre and out to each side
function drawJackrabbit(m, wreck) {
  const dn = wreck || m.downed, P = JR_PAL, dk = (c, w) => dn ? w : c;
  ctx.save(); ctx.translate(m.x, m.y);
  shadow(5, 7, 30, 22);
  // legs: struts and long feet under the hull
  ctx.save(); ctx.rotate(m.face || 0);
  const st = m.moving ? Math.sin(m.legT || 0) * 7 : 0;
  for (const s of [-1, 1]) {
    const fo = st * s;
    ctx.strokeStyle = dk(P.leg, '#22211b'); ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, s * 6); ctx.lineTo(fo * 0.6, s * 14); ctx.stroke();
    ctx.fillStyle = dk(P.foot, '#1d1c17'); rrect(ctx, fo - 10, s * 15 - 5, 20, 10, 3); ctx.fill();
    ctx.fillStyle = dk('#202326', '#151410'); rrect(ctx, fo + 9, s * 15 - 3.5, 4.5, 7, 1.5); ctx.fill();
  }
  ctx.restore();
  ctx.save(); ctx.rotate(m.aim || 0);
  // the arms: held out from the hull on shoulder joints, a long gun pod on each forearm, twin barrels
  const AY = JR_ARM.y, heatA = !dn && m.heat > 50 ? Math.min(0.8, (m.heat - 50) / 70) : 0;
  for (const s of [-1, 1]) {
    const y = s * AY, kick = m.side === s ? Math.max(0, (m.cd || 0) * 6) : 0;
    // upper arm: a strut from the shoulder out to the elbow
    ctx.fillStyle = dn ? '#1e1d18' : P.leg; ctx.beginPath(); ctx.moveTo(-6, s * 10); ctx.lineTo(2, s * 10); ctx.lineTo(4, s * (AY - 3)); ctx.lineTo(-8, s * (AY - 3)); ctx.closePath(); ctx.fill();
    ctx.fillStyle = dn ? '#22211b' : '#2c3236'; rrect(ctx, -10, y - 5, 10, 10, 2.5); ctx.fill();
    ctx.save(); ctx.translate(-kick, 0);
    jrArmGun(m, y, s, dn, heatA, m.gunStyle ?? 1);
    ctx.restore();
  }
  // hull: as broad as the Mule's, the sides tapering in to a blunt, flat nose
  ctx.beginPath(); ctx.moveTo(-19, -12.5); ctx.lineTo(4, -13); ctx.lineTo(22, -8.5); ctx.lineTo(29, -4.5); ctx.lineTo(29, 4.5); ctx.lineTo(22, 8.5); ctx.lineTo(4, 13); ctx.lineTo(-19, 12.5); ctx.lineTo(-23, 0); ctx.closePath();
  const g = ctx.createLinearGradient(-20, -13, 30, 13);
  if (dn) { g.addColorStop(0, '#2c2a22'); g.addColorStop(1, '#16150f'); } else { g.addColorStop(0, P.a); g.addColorStop(0.6, P.b); g.addColorStop(1, P.c); }
  ctx.fillStyle = g; ctx.fill();
  ctx.strokeStyle = 'rgba(10,14,18,.45)'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(4, -13); ctx.lineTo(4, 13); ctx.moveTo(-10, -12.7); ctx.lineTo(-10, 12.7); ctx.moveTo(16, -10); ctx.lineTo(26, -5.5); ctx.moveTo(16, 10); ctx.lineTo(26, 5.5); ctx.stroke();
  if (!dn) { ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.beginPath(); ctx.moveTo(-17, -11.5); ctx.lineTo(4, -12); ctx.lineTo(21, -7.5); ctx.lineTo(4, -5); ctx.lineTo(-17, -4.5); ctx.closePath(); ctx.fill(); ctx.fillStyle = P.acc; ctx.fillRect(-21, 3, 6, 2.2); }
  // shoulder joints on the hull sides, where the arms hang
  for (const s of [-1, 1]) { ctx.fillStyle = dn ? '#1a1a16' : '#262c30'; ctx.beginPath(); ctx.arc(-3, s * 12.5, 5.2, 0, TAU); ctx.fill(); ctx.fillStyle = dn ? '#2a2822' : P.b; ctx.beginPath(); ctx.arc(-3, s * 12.5, 3.4, 0, TAU); ctx.fill(); if (!dn) { ctx.fillStyle = 'rgba(255,255,255,.16)'; ctx.beginPath(); ctx.arc(-4, s * 12.5 - 1, 1.4, 0, TAU); ctx.fill(); } }
  // vision slit in the nose, a hatch on the right of the deck
  ctx.fillStyle = dn ? '#121313' : '#141819'; rrect(ctx, 20, 0.5, 7.5, 3.6, 1.2); ctx.fill();
  ctx.fillStyle = dn ? '#1d1e1c' : '#2a3035'; ctx.beginPath(); ctx.arc(-13, 5.5, 3, 0, TAU); ctx.fill();
  // the cannon: low turret left of center, a long barrel that narrows toward the muzzle
  const kick = Math.max(0, m.cKick || 0) * 6, gy = JR_GUN_Y;
  ctx.fillStyle = dn ? '#1d1e1c' : P.c; rrect(ctx, -10, gy - 5.5, 17, 11, 3); ctx.fill();
  ctx.fillStyle = dn ? '#1f201d' : '#3a3e3d'; rrect(ctx, 4 - kick, gy - 3.2, 11, 6.4, 1.6); ctx.fill();
  ctx.fillStyle = dn ? '#232421' : '#4a4e4c'; ctx.beginPath(); ctx.moveTo(14 - kick, gy - 2.5); ctx.lineTo(49 - kick, gy - 1.1); ctx.lineTo(49 - kick, gy + 1.1); ctx.lineTo(14 - kick, gy + 2.5); ctx.closePath(); ctx.fill();
  if (!dn) { ctx.strokeStyle = 'rgba(255,255,255,.14)'; ctx.lineWidth = 0.7; ctx.beginPath(); ctx.moveTo(15 - kick, gy - 1.6); ctx.lineTo(48 - kick, gy - 0.7); ctx.stroke(); }
  ctx.fillStyle = '#121312'; ctx.fillRect(48.4 - kick, gy - 0.5, 0.8, 1);
  ctx.fillStyle = dn ? '#1d1e1c' : '#2a3035'; ctx.beginPath(); ctx.arc(-2, gy, 3.4, 0, TAU); ctx.fill();
  if (!dn) { ctx.fillStyle = 'rgba(207,197,118,.5)'; ctx.beginPath(); ctx.arc(28, -6, 0.9, 0, TAU); ctx.fill(); }
  ctx.restore(); ctx.restore();
}
// ---------- the cannon: one heavy shell, aimed by hand ----------
function fireCannon(tx, ty) {
  const m = G.mech; if (!m || m.dead || m.downed || m.rockets <= 0 || m.salvo) return false;
  const d = hyp(tx - m.x, ty - m.y), R = 360;
  if (d > R) { tx = m.x + (tx - m.x) / d * R; ty = m.y + (ty - m.y) / d * R; }
  if (CAVE) { const c = caveClampTarget(m.x, m.y, tx, ty); tx = c.x; ty = c.y; }
  m.salvo = { n: 1, t: 0.3, tx, ty, cannon: true }; m.rockets--;
  fx({ type: 'mark', x: tx, y: ty, c: 'rocket', life: 0.8 }); sayKey('cannonShot', {}, 1);
  return true;
}
function launchShell(m) {
  const s = m.salvo, a = Math.atan2(s.ty - m.y, s.tx - m.x);
  const x = m.x + Math.cos(a) * 49 - Math.sin(a) * JR_GUN_Y, y = m.y + Math.sin(a) * 49 + Math.cos(a) * JR_GUN_Y;
  m.aim = a; m.cKick = 1;
  G.projs.push({ kind: 'cshell', x, y, sx: x, sy: y, tx: s.tx, ty: s.ty, t: 0, T: Math.max(0.12, hyp(s.tx - x, s.ty - y) / 950) });
  fx({ type: 'flash', x, y, r: 12, life: 0.07, layer: 1 }); smoke(x, y, 7, 20, '90,88,80');
  G.rocketsFired++; noise(m.x, m.y, 620); sfx('boom', 0.7, x, y); G.shake = Math.min(4, G.shake + 1.2);
}
function cshellLand(p) { explode(p.x, p.y, p.R || 54, p.D || 190, p.W || 3); scorch(p.x, p.y, (p.R || 54) * 0.56); G.shake = Math.min(5, G.shake + 2); }
function drawCShell(p) {
  const a = Math.atan2(p.ty - p.sy, p.tx - p.sx);
  ctx.strokeStyle = 'rgba(255,214,150,.55)'; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(p.x - Math.cos(a) * 20, p.y - Math.sin(a) * 20); ctx.lineTo(p.x, p.y); ctx.stroke();
  ctx.fillStyle = '#ffe2ae'; ctx.beginPath(); ctx.arc(p.x, p.y, 3, 0, TAU); ctx.fill();
}
// the gun on each forearm. Style 1 (bare pods) is the one in the game; 0 and 2-3 are the other looks we tried:
// 0 twin barrels in a collar, 1 bare pods (no barrels, the bores flush with the front), 2 one long barrel in a cooling jacket, 3 chunky armored gun boxes with stubby barrels
function jrArmGun(m, y, s, dn, heatA, gs) {
  const P = JR_PAL, hot = () => `rgba(220,${Math.max(50, 130 - m.heat) | 0},40,${heatA})`;
  const podGrad = (h) => { const pg = ctx.createLinearGradient(0, y - h * s, 0, y + h * s); if (dn) { pg.addColorStop(0, '#2a2822'); pg.addColorStop(1, '#16150f'); } else { pg.addColorStop(0, P.a); pg.addColorStop(0.55, P.b); pg.addColorStop(1, P.c); } return pg; };
  if (gs >= 4) { jrArmSketch(m, y, s, dn, heatA, gs); return; }
  if (gs === 3) {
    // a chunky armored box, an angled shroud at the front, a short barrel recessed in it, an ammo belt back to the hull
    ctx.strokeStyle = dn ? '#2a2822' : '#8a6a2e'; ctx.lineWidth = 2.2; ctx.setLineDash([1.6, 1.2]); ctx.beginPath(); ctx.moveTo(-8, y - s * 2); ctx.quadraticCurveTo(-14, y - s * 6, -12, s * 10); ctx.stroke(); ctx.setLineDash([]);
    ctx.beginPath(); ctx.moveTo(-9, y - 6.8); ctx.lineTo(19, y - 6.8); ctx.lineTo(27, y - 4.2); ctx.lineTo(27, y + 4.2); ctx.lineTo(19, y + 6.8); ctx.lineTo(-9, y + 6.8); ctx.closePath();
    ctx.fillStyle = podGrad(6.8); ctx.fill(); ctx.strokeStyle = 'rgba(10,14,18,.55)'; ctx.lineWidth = 0.9; ctx.stroke();
    ctx.fillStyle = dn ? '#1d1c18' : '#3e474e'; ctx.beginPath(); ctx.moveTo(19, y - 6.8); ctx.lineTo(27, y - 4.2); ctx.lineTo(27, y + 4.2); ctx.lineTo(19, y + 6.8); ctx.closePath(); ctx.fill();
    if (!dn) hazard(ctx, 2, y - 6.8, 9, 2.6);
    ctx.strokeStyle = dn ? 'rgba(0,0,0,.3)' : 'rgba(18,22,26,.6)'; ctx.lineWidth = 1; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(-5 + k * 2.6, y + 1); ctx.lineTo(-5 + k * 2.6, y + 5.5); ctx.stroke(); }
    ctx.fillStyle = dn ? '#232421' : '#2a2c2a'; ctx.fillRect(26, y - 1.7, 8, 3.4); if (heatA) { ctx.fillStyle = hot(); ctx.fillRect(27, y - 1.7, 6, 3.4); }
    ctx.fillStyle = '#121312'; ctx.beginPath(); ctx.arc(34, y, 1, 0, TAU); ctx.fill();
    return;
  }
  // the forearm pod: long and flat, chamfered at the front, a vent grille and a yellow band
  ctx.beginPath(); ctx.moveTo(-6, y - 5.6); ctx.lineTo(25, y - 5.6); ctx.lineTo(31, y - 3); ctx.lineTo(31, y + 3); ctx.lineTo(25, y + 5.6); ctx.lineTo(-6, y + 5.6); ctx.closePath();
  ctx.fillStyle = podGrad(5.6); ctx.fill(); ctx.strokeStyle = 'rgba(10,14,18,.5)'; ctx.lineWidth = 0.9; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(8, y - 5.6); ctx.lineTo(8, y + 5.6); ctx.moveTo(22, y - 5.6); ctx.lineTo(22, y + 5.6); ctx.stroke();
  ctx.strokeStyle = dn ? 'rgba(0,0,0,.3)' : 'rgba(18,22,26,.6)'; ctx.lineWidth = 1; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(-2 + k * 3, y - 3); ctx.lineTo(-2 + k * 3, y + 3); ctx.stroke(); }
  if (!dn) { ctx.fillStyle = P.acc; ctx.fillRect(13, y - 5.6, 2.4, 11.2); }
  if (gs === 1) {
    // bare: no collar, no barrels, just the two bores in the flat front of the pod
    for (const o of [-1.6, 1.6]) { if (heatA) { ctx.fillStyle = hot(); ctx.beginPath(); ctx.arc(30.4, y + o, 1.8, 0, TAU); ctx.fill(); } ctx.fillStyle = '#121312'; ctx.beginPath(); ctx.arc(30.6, y + o, 1, 0, TAU); ctx.fill(); }
  } else if (gs === 2) {
    // one long barrel per arm in a perforated cooling jacket, a small flash hider on the end
    ctx.fillStyle = dn ? '#1e1f1c' : '#33383b'; rrect(ctx, 29, y - 3, 5, 6, 1.2); ctx.fill();
    ctx.fillStyle = dn ? '#232421' : '#30353a'; ctx.fillRect(33, y - 1.9, 14, 3.8); if (heatA) { ctx.fillStyle = hot(); ctx.fillRect(34, y - 1.9, 12, 3.8); }
    ctx.fillStyle = '#16191b'; for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.arc(35 + k * 2.6, y, 0.7, 0, TAU); ctx.fill(); }
    ctx.fillStyle = dn ? '#232421' : '#2a2c2a'; ctx.fillRect(47, y - 0.9, 8, 1.8);
    ctx.fillStyle = dn ? '#1a1a17' : '#25272a'; ctx.fillRect(54.5, y - 1.3, 2.2, 2.6); ctx.fillStyle = '#121312'; ctx.fillRect(56.2, y - 0.5, 0.6, 1);
  } else {
    // twin barrels in a collar, side by side
    ctx.fillStyle = dn ? '#1e1f1c' : '#33383b'; rrect(ctx, 29, y - 4, 5, 8, 1.4); ctx.fill();
    for (const o of [-2, 2]) {
      ctx.fillStyle = dn ? '#232421' : '#2a2c2a'; ctx.fillRect(33, y + o - 1.1, 12, 2.2);
      if (heatA) { ctx.fillStyle = hot(); ctx.fillRect(34, y + o - 1.1, 10, 2.2); }
      ctx.fillStyle = '#121312'; ctx.fillRect(44.2, y + o - 0.6, 0.9, 1.2);
    }
  }
}
// sketches based on the bare pods (style 1): 4 twin rings, 5 one big bore, 6 Marauder-style tube and laser, 7 three bores, 8 round nose, 9 muzzle plate
function jrArmSketch(m, y, s, dn, heatA, gs) {
  const P = JR_PAL, hot = () => `rgba(220,${Math.max(50, 130 - m.heat) | 0},40,${heatA})`;
  const ring = (cx, cy, r) => {
    ctx.fillStyle = dn ? '#1e1f1c' : '#3a4146'; ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.fill();
    ctx.strokeStyle = dn ? '#2a2822' : '#7f8b93'; ctx.lineWidth = Math.max(0.6, r * 0.28); ctx.beginPath(); ctx.arc(cx, cy, r - ctx.lineWidth / 2, 0, TAU); ctx.stroke();
    if (heatA) { ctx.fillStyle = hot(); ctx.beginPath(); ctx.arc(cx, cy, r * 0.72, 0, TAU); ctx.fill(); }
    ctx.fillStyle = '#0d0e0f'; ctx.beginPath(); ctx.arc(cx, cy, r * 0.5, 0, TAU); ctx.fill();
  };
  const podPath = front => {
    ctx.beginPath(); ctx.moveTo(-6, y - 5.6);
    if (front === 'round') { ctx.lineTo(24, y - 5.6); ctx.arc(24, y, 5.6, -Math.PI / 2, Math.PI / 2); }
    else if (front === 'flat') { ctx.lineTo(31, y - 5.6); ctx.lineTo(31, y + 5.6); }
    else { ctx.lineTo(25, y - 5.6); ctx.lineTo(31, y - 3); ctx.lineTo(31, y + 3); ctx.lineTo(25, y + 5.6); }
    ctx.lineTo(-6, y + 5.6); ctx.closePath();
  };
  const pod = front => {
    podPath(front); const pg = ctx.createLinearGradient(0, y - 5.6 * s, 0, y + 5.6 * s);
    if (dn) { pg.addColorStop(0, '#2a2822'); pg.addColorStop(1, '#16150f'); } else { pg.addColorStop(0, P.a); pg.addColorStop(0.55, P.b); pg.addColorStop(1, P.c); }
    ctx.fillStyle = pg; ctx.fill(); ctx.strokeStyle = 'rgba(10,14,18,.5)'; ctx.lineWidth = 0.9; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(8, y - 5.6); ctx.lineTo(8, y + 5.6); ctx.stroke();
    ctx.strokeStyle = dn ? 'rgba(0,0,0,.3)' : 'rgba(18,22,26,.6)'; ctx.lineWidth = 1; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(-2 + k * 3, y - 3); ctx.lineTo(-2 + k * 3, y + 3); ctx.stroke(); }
    if (!dn) { ctx.fillStyle = P.acc; ctx.fillRect(13, y - 5.6, 2.4, 11.2); }
  };
  if (gs === 4) { pod(); for (const o of [-2.4, 2.4]) ring(30.4, y + o, 2.3); }
  else if (gs === 5) { pod('flat'); ring(31, y, 4.2); }
  else if (gs === 6) {
    // Marauder-style: a fat tube along the outer side ending in a big round mouth, a small laser along the inner side
    pod('flat');
    const oy = y + s * 1.4, iy = y - s * 3.6;
    ctx.fillStyle = dn ? '#232421' : '#4a535a'; ctx.fillRect(22, oy - 3.6, 15, 7.2);
    ctx.fillStyle = dn ? 'rgba(0,0,0,0)' : 'rgba(255,255,255,.1)'; ctx.fillRect(22, oy - 3.6 * s - (s > 0 ? 0 : 0), 15, 1.4);
    ctx.strokeStyle = 'rgba(10,14,18,.55)'; ctx.lineWidth = 0.8; ctx.strokeRect(22, oy - 3.6, 15, 7.2); ctx.beginPath(); ctx.moveTo(30, oy - 3.6); ctx.lineTo(30, oy + 3.6); ctx.stroke();
    ctx.fillStyle = dn ? '#1e1f1c' : '#3a4146'; ctx.beginPath(); ctx.ellipse(37, oy, 2, 3.8, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = dn ? '#2a2822' : '#7f8b93'; ctx.lineWidth = 0.9; ctx.stroke();
    if (heatA) { ctx.fillStyle = hot(); ctx.beginPath(); ctx.ellipse(37, oy, 1.4, 2.8, 0, 0, TAU); ctx.fill(); }
    ctx.fillStyle = '#0d0e0f'; ctx.beginPath(); ctx.ellipse(37.2, oy, 1, 2.1, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = dn ? '#232421' : '#2c3134'; ctx.fillRect(28, iy - 0.9, 8, 1.8); ring(36, iy, 1.3);
  }
  else if (gs === 7) { pod('flat'); ring(31, y - 2.8, 1.8); ring(31, y + 2.8, 1.8); ring(29, y, 1.8); }
  else if (gs === 8) { pod('round'); for (const o of [-2.2, 2.2]) ring(27.6, y + o, 1.9); }
  else if (gs === 9) {
    pod('flat');
    ctx.fillStyle = dn ? '#1d1c18' : '#2f363b'; rrect(ctx, 26, y - 5.6, 6, 11.2, 1.2); ctx.fill();
    ctx.fillStyle = dn ? '#2a2822' : '#8a949a'; for (const o of [-4.4, 4.4]) for (const bx of [27.4, 30.6]) { ctx.beginPath(); ctx.arc(bx, y + o, 0.55, 0, TAU); ctx.fill(); }
    for (const o of [-2, 2]) ring(31.5, y + o, 1.9);
  }
}
// in pilot mode the cannon button arms the gun; the next tap on the ground picks where the shell lands
const isJR = () => !!(G && G.mech && G.mech.model === 'jackrabbit');
function pilotCannonTap(sx, sy) { const w = s2w(sx, sy); fireRockets(w.x, w.y); G.armed = null; updateHUD(); }
