// ================= V20: the Hussard, our third walker =================
// The fastest walker we field, built from the user's photo: olive-drab armor, a boxy torso with a cockpit hatch at the
// front and vents down the flanks, a box rocket pod on each shoulder (twelve tubes, yellow-and-black hazard trim),
// an autocannon on each forearm with twin bores, chunky legs with striped knees and splayed feet.
// Guns: the arm cannons fire one shell at a time from alternate arms; each shell bursts where it stops (hcan in buildWeapons).
// Rockets: the Mule's salvo of four, but each rocket hits twice as wide and twice as hard (HS_ROCKET; the Mule's are 40 / 70).
// It lives in the Mech hangar beside the Jackrabbit; Old Mule moved out to the walker depot in the north yard to make room.
const HS_PAL = { a: '#757b4b', b: '#5f6539', c: '#41462a', leg: '#4b4f33', foot: '#373a25', joint: '#2a2d1e', hatch: '#868c5a' };
const HS_ARM = { x: 33, y: 21 };                // cannon muzzles: the end of each forearm barrel, ahead of the hull centre and out to each side
const HS_POD = { x: 10, y: 18.5 };                 // rocket pods: their front face, and how far out from the centreline each one sits
const HS_ROCKET = { R: 80, D: 140 };            // each rocket's blast: twice the Mule's radius and twice its damage
// fine yellow-and-black stripes for small trim (the shared hazard() stripes are too coarse at walker scale)
function hzBand(x, y, w, h) {
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  ctx.fillStyle = '#1c1708'; ctx.fillRect(x, y, w, h); ctx.fillStyle = '#d4ad3c';
  for (let i = -h - 4; i < w + h; i += 3.4) { ctx.beginPath(); ctx.moveTo(x + i, y + h); ctx.lineTo(x + i + 1.7, y + h); ctx.lineTo(x + i + 1.7 + h, y); ctx.lineTo(x + i + h, y); ctx.closePath(); ctx.fill(); }
  ctx.restore();
}
function drawHussardV20(m, wreck) {
  const dn = wreck || m.downed, P = HS_PAL, dk = (c, w) => dn ? w : c;
  ctx.save(); ctx.translate(m.x, m.y);
  shadow(5, 7, 31, 23);
  // legs: a thick thigh, a striped knee block, a broad foot splayed into three toes and a heel spur
  ctx.save(); ctx.rotate(m.face || 0);
  const st = m.moving ? Math.sin(m.legT || 0) * 8 : 0;
  for (const s of [-1, 1]) {
    const fo = st * s, kx = fo * 0.45 + 2, ky = s * 15, fy = s * 19;
    ctx.strokeStyle = dk(P.leg, '#22211b'); ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-2, s * 7); ctx.lineTo(kx, ky); ctx.lineTo(fo, fy); ctx.stroke(); ctx.lineCap = 'butt';
    // the foot: a broad plate, three toes forward, a spur behind
    ctx.fillStyle = dk(P.foot, '#1d1c17'); rrect(ctx, fo - 9, fy - 6, 17, 12, 3); ctx.fill();
    ctx.fillStyle = dk('#2b2d1f', '#151410');
    for (const ty of [-4.2, 0, 4.2]) { ctx.beginPath(); ctx.moveTo(fo + 7, fy + ty - 2); ctx.lineTo(fo + 13, fy + ty * 1.25 - 1.2); ctx.lineTo(fo + 13, fy + ty * 1.25 + 1.2); ctx.lineTo(fo + 7, fy + ty + 2); ctx.closePath(); ctx.fill(); }
    rrect(ctx, fo - 13, fy - 2, 5, 4, 1.2); ctx.fill();
    // the knee: a plated block with a hazard band across it
    ctx.fillStyle = dk(P.b, '#1e1d18'); rrect(ctx, kx - 5, ky - 4.5, 10, 9, 2.4); ctx.fill();
    if (!dn) hzBand(kx - 1, ky - 4.5, 4, 9);
  }
  ctx.restore();
  ctx.save(); ctx.rotate(m.aim || 0);
  const heatA = !dn && m.heat > 50 ? Math.min(0.8, (m.heat - 50) / 70) : 0, plate = up('plating');
  // the arms: a short upper arm out from each shoulder, a long cannon housing on the forearm, twin bores at the muzzle
  for (const s of [-1, 1]) {
    const y = s * HS_ARM.y, kick = !dn && m.side === s ? Math.max(0, (m.cd || 0) / 0.38) * 3.5 : 0;
    ctx.fillStyle = dk(P.leg, '#1e1d18'); ctx.beginPath(); ctx.moveTo(-7, s * 9); ctx.lineTo(1, s * 9); ctx.lineTo(3, s * (HS_ARM.y - 3)); ctx.lineTo(-9, s * (HS_ARM.y - 3)); ctx.closePath(); ctx.fill();
    ctx.save(); ctx.translate(-kick, 0);
    // the forearm housing: chamfered at the front, plated, a hazard band near the elbow
    ctx.beginPath(); ctx.moveTo(-8, y - 5.6); ctx.lineTo(17, y - 5.6); ctx.lineTo(22, y - 4); ctx.lineTo(22, y + 4); ctx.lineTo(17, y + 5.6); ctx.lineTo(-8, y + 5.6); ctx.closePath();
    const hg = ctx.createLinearGradient(0, y - 5.6 * s, 0, y + 5.6 * s);
    if (dn) { hg.addColorStop(0, '#2a2822'); hg.addColorStop(1, '#16150f'); } else { hg.addColorStop(0, P.a); hg.addColorStop(0.55, P.b); hg.addColorStop(1, P.c); }
    ctx.fillStyle = hg; ctx.fill(); ctx.strokeStyle = 'rgba(14,16,8,.5)'; ctx.lineWidth = 0.9; ctx.stroke();
    if (!dn) { ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.fillRect(-6, y - 5, 22, 2.2); }
    ctx.strokeStyle = dn ? 'rgba(0,0,0,.3)' : 'rgba(20,22,12,.55)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(8, y - 5.6); ctx.lineTo(8, y + 5.6); ctx.stroke();
    // the barrel: a heavy twin-bore tube with a collar, the two bores side by side at the muzzle
    ctx.fillStyle = dk('#3a3d30', '#1f201b'); rrect(ctx, 21, y - 3.6, 4, 7.2, 1.2); ctx.fill();
    ctx.fillStyle = dk('#4c5040', '#232421'); rrect(ctx, 24, y - 3, 11, 6, 1.4); ctx.fill();
    if (!dn) { ctx.strokeStyle = 'rgba(255,255,255,.12)'; ctx.lineWidth = 0.7; ctx.beginPath(); ctx.moveTo(25, y - 2.1); ctx.lineTo(34, y - 2.1); ctx.stroke(); }
    ctx.strokeStyle = dn ? 'rgba(0,0,0,.4)' : 'rgba(16,18,10,.7)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(24.5, y); ctx.lineTo(35, y); ctx.stroke();
    if (heatA) { ctx.fillStyle = `rgba(220,${Math.max(50, 130 - m.heat) | 0},40,${heatA})`; rrect(ctx, 26, y - 2.6, 8, 5.2, 1.2); ctx.fill(); }
    ctx.fillStyle = dk('#2c2e24', '#191915'); rrect(ctx, 34.5, y - 3.3, 2.6, 6.6, 0.8); ctx.fill();
    ctx.fillStyle = '#0f100c'; for (const o of [-1.6, 1.6]) { ctx.beginPath(); ctx.arc(36.6, y + o, 1, 0, TAU); ctx.fill(); }
    ctx.restore();
  }
  // the torso: boxy and squared off, broadest at the shoulders, a blunt chin under the cockpit
  ctx.beginPath(); ctx.moveTo(-19, -12.5); ctx.lineTo(9, -13.5); ctx.lineTo(19, -10.5); ctx.lineTo(27, -6.5); ctx.lineTo(27, 6.5); ctx.lineTo(19, 10.5); ctx.lineTo(9, 13.5); ctx.lineTo(-19, 12.5); ctx.lineTo(-22, 6); ctx.lineTo(-22, -6); ctx.closePath();
  const g = ctx.createLinearGradient(-20, -13, 28, 13);
  if (dn) { g.addColorStop(0, '#2c2a22'); g.addColorStop(1, '#16150f'); } else { g.addColorStop(0, P.a); g.addColorStop(0.6, P.b); g.addColorStop(1, P.c); }
  ctx.fillStyle = g; ctx.fill();
  ctx.strokeStyle = 'rgba(14,16,8,.5)'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(9, -13.5); ctx.lineTo(9, 13.5); ctx.moveTo(-8, -13); ctx.lineTo(-8, 13); ctx.moveTo(19, -10.5); ctx.lineTo(19, 10.5); ctx.stroke();
  if (plate && !dn) { ctx.fillStyle = 'rgba(70,74,46,.85)'; ctx.fillRect(-20, -11, 6, 22); if (plate >= 2) { ctx.fillRect(10, -12.5, 8, 3); ctx.fillRect(10, 9.5, 8, 3); } }
  // vents down each flank, a radiator block at the back
  ctx.strokeStyle = dn ? 'rgba(0,0,0,.35)' : 'rgba(18,20,10,.7)'; ctx.lineWidth = 1;
  for (const s of [-1, 1]) for (let k = 0; k < 4; k++) { const x = -5 + k * 3; ctx.beginPath(); ctx.moveTo(x, s * 9.5); ctx.lineTo(x + 1.6, s * 12.3); ctx.stroke(); }
  ctx.fillStyle = dk('#34381f', '#1a1915'); ctx.fillRect(-21, -5, 5, 10);
  ctx.strokeStyle = 'rgba(0,0,0,.4)'; for (let k = -4; k <= 4; k += 2) { ctx.beginPath(); ctx.moveTo(-21, k); ctx.lineTo(-16, k); ctx.stroke(); }
  // the cockpit hatch at the front: a raised plate with a vision slit across the chin
  ctx.fillStyle = dk(P.hatch, '#24231d'); rrect(ctx, 10.5, -6, 13, 12, 2); ctx.fill();
  ctx.strokeStyle = 'rgba(14,16,8,.55)'; ctx.lineWidth = 0.8; ctx.strokeRect(12, -4.5, 10, 9);
  ctx.fillStyle = dn ? '#121313' : '#15180f'; rrect(ctx, 22.5, -4, 4, 8, 1.2); ctx.fill();
  if (!dn) { ctx.fillStyle = 'rgba(160,200,190,.25)'; ctx.fillRect(23.3, -3, 1.4, 6); ctx.fillStyle = 'rgba(255,255,255,.1)'; ctx.fillRect(11, -5.5, 12, 2); }
  // the rocket pods: a box on each shoulder, a hazard border, twelve tube mouths in three rows of four
  for (const s of [-1, 1]) {
    const cy = s * HS_POD.y, x0 = HS_POD.x - 25, w = 25, h = 16, y0 = cy - h / 2;
    ctx.fillStyle = 'rgba(0,0,0,.32)'; rrect(ctx, x0 + 2, y0 + 2.5, w, h, 2); ctx.fill();
    ctx.fillStyle = dk('#4f5432', '#1f1e19'); rrect(ctx, x0, y0, w, h, 2.2); ctx.fill();
    if (!dn) { hzBand(x0, y0, w, 2.3); hzBand(x0, y0 + h - 2.3, w, 2.3); hzBand(x0 + w - 2.4, y0, 2.4, h); hzBand(x0, y0, 2, h); }
    ctx.fillStyle = dk('#3b3f26', '#1a1915'); rrect(ctx, x0 + 2.6, y0 + 2.9, w - 5.6, h - 5.8, 1.2); ctx.fill();
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) {
      const tx = x0 + 5.4 + i * 4.8, ty = y0 + 4.6 + j * 3.4;
      ctx.fillStyle = dn ? '#0e0e0c' : '#121409'; ctx.beginPath(); ctx.arc(tx, ty, 1.35, 0, TAU); ctx.fill();
      if (!dn && m.rockets > 0) { ctx.fillStyle = 'rgba(205,190,150,.4)'; ctx.beginPath(); ctx.arc(tx + 0.35, ty - 0.35, 0.5, 0, TAU); ctx.fill(); }
    }
  }
  // shoulder pivots between pods and hull, an antenna whip off the back
  for (const s of [-1, 1]) { ctx.fillStyle = dn ? '#1a1a16' : P.joint; ctx.beginPath(); ctx.arc(-3, s * 6.5, 2.4, 0, TAU); ctx.fill(); }
  ctx.strokeStyle = dn ? '#2a2a26' : '#2c2f1f'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(-17, -9); ctx.lineTo(-30, -15); ctx.stroke();
  if (!dn) { ctx.fillStyle = 'rgba(207,197,118,.6)'; ctx.beginPath(); ctx.arc(25.5, 8, 0.9, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.arc(25.5, -8, 0.9, 0, TAU); ctx.fill(); }
  ctx.restore(); ctx.restore();
}
// a cannon shell bursts where it stops: a small blast that hurts everything not ours, with a quick flash and a few sparks
function shellBurst(b) {
  const [R, D] = b.boom;
  for (const e of G.ents) {
    if (e.dead || e.team === 'p' || e.downed) continue;
    const d = hitDist(e, b.x, b.y);
    if (d < R) damage(e, D * (1 - 0.5 * clamp(d / R, 0, 1)), 'blast', null);
  }
  fx({ type: 'boom', x: b.x, y: b.y, r: R, life: 0.22, layer: 1 });
  for (let i = 0; i < 3; i++) fx({ type: 'spark', x: b.x, y: b.y, vx: rr(-1, 1) * 120, vy: rr(-1, 1) * 120, drag: 0.08, life: rr(0.12, 0.25), c: '240,200,140', layer: 1 });
  if (Math.random() < 0.5) smoke(b.x, b.y, rr(4, 7), rr(10, 16));
  if (Math.random() < 0.4) scorch(b.x, b.y, 6);
}
// ---------- the walker depot: a steel shed in the north yard where Old Mule sleeps (BLD.wyard) ----------
// Long and low, east to west, the whole west end a door onto a concrete apron. A gantry crane runs on rails along
// both long walls over the bay. The roof is translucent panels on a steel frame, like the Hangar, so the Mule shows through.
function drawWalkerDepot(lv) {
  const { w, h } = DEPOT, x0 = -w / 2, y0 = -h / 2, x1 = w / 2, y1 = h / 2, bx = DEPOT_BAY.x - DEPOT.x, tt = G ? G.t : 0;
  bShadow(x0, y0, w, h);
  ctx.fillStyle = '#4a4b45'; ctx.fillRect(x0, y0, w, h);
  ctx.strokeStyle = 'rgba(0,0,0,.22)'; ctx.lineWidth = 1;
  for (let x = x0 + 26; x < x1; x += 26) { ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, y1); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(x0, 0); ctx.lineTo(x1, 0); ctx.stroke();
  for (const [ox, oy, r] of [[bx - 6, 10, 12], [bx + 20, -12, 8], [-58, 14, 7], [-30, -18, 6]]) { ctx.fillStyle = 'rgba(14,12,10,.32)'; ctx.beginPath(); ctx.ellipse(ox, oy, r, r * 0.7, 0.4, 0, TAU); ctx.fill(); }
  glowAt(bx, 0, 90, 0.1);
  // the bay: yellow lines round the walker's spot, hazard across its front, "1" stenciled in the corner
  ctx.strokeStyle = 'rgba(220,178,78,.55)'; ctx.lineWidth = 2.5; ctx.strokeRect(bx - 42, -36, 84, 72); hazard(ctx, bx - 42, -36, 4, 72);
  ctx.fillStyle = 'rgba(220,178,78,.6)'; ctx.font = '9px "Saira Stencil One", Impact, sans-serif'; ctx.textAlign = 'left'; ctx.fillText('MULE', bx + 14, -26);
  // the east end: a work platform with railings, parts racks, a coolant tank, spare armor plates against the wall
  ctx.fillStyle = '#3c3d37'; ctx.fillRect(x1 - 22, y0 + 8, 16, h - 16); ctx.strokeStyle = 'rgba(200,190,160,.3)'; ctx.lineWidth = 1; ctx.strokeRect(x1 - 22, y0 + 8, 16, h - 16);
  ctx.fillStyle = '#5a5c52'; for (let y = y0 + 12; y < y1 - 10; y += 6) ctx.fillRect(x1 - 20, y, 12, 1.2);
  ctx.fillStyle = '#3a3b36'; ctx.fillRect(-64, y0 + 8, 34, 9); ctx.fillStyle = '#6a6c63'; for (let x = -62; x < -32; x += 7) ctx.fillRect(x, y0 + 10, 5, 5);
  ctx.fillStyle = '#4c5038'; for (let k = 0; k < 3; k++) { ctx.save(); ctx.translate(-58 + k * 9, y1 - 12); ctx.rotate(-0.15); ctx.fillRect(-3.5, -6, 7, 12); ctx.restore(); }
  ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.arc(-24 + 2, y1 - 13 + 2, 8, 0, TAU); ctx.fill(); ctx.fillStyle = '#5d6a6a'; ctx.beginPath(); ctx.arc(-24, y1 - 13, 8, 0, TAU); ctx.fill(); ctx.fillStyle = '#7a8888'; ctx.beginPath(); ctx.arc(-25.5, y1 - 14.5, 3.5, 0, TAU); ctx.fill();
  for (const [x, y] of [[-84, -24], [-84, 26]]) drawCrate(ctx, x, y);
  // the walker on its bay, if it is home
  ctx.save(); ctx.translate(-DEPOT.x, -DEPOT.y); drawParked('depot'); ctx.restore();
  // gantry rails on both long walls, the bridge across the bay drifting slowly, a trolley and a hook line
  ctx.fillStyle = '#4a4c45'; ctx.fillRect(x0 + 4, y0 + 3, w - 8, 4); ctx.fillRect(x0 + 4, y1 - 7, w - 8, 4);
  const gx = bx - 6 + Math.sin(tt * 0.15) * 26;
  ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.fillRect(gx - 4, y0 + 6, 9, h - 10);
  ctx.fillStyle = '#9a7430'; ctx.fillRect(gx - 5, y0 + 2, 10, h - 4); hazard(ctx, gx - 5, y0 + 2, 10, 9); hazard(ctx, gx - 5, y1 - 11, 10, 9);
  ctx.fillStyle = '#3c3d38'; ctx.fillRect(gx - 7, -7, 14, 14); ctx.strokeStyle = 'rgba(200,200,190,.4)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(gx, 7); ctx.lineTo(gx + 2, 15); ctx.stroke();
  // walls: north, south and east, the west end open; door posts and a rolled shutter drum over the opening
  ctx.fillStyle = '#3a3c36'; ctx.fillRect(x0, y0, w, 7); ctx.fillRect(x0, y1 - 7, w, 7); ctx.fillRect(x1 - 7, y0, 7, h);
  ctx.fillStyle = '#2e302b'; ctx.fillRect(x0 - 2, y0, 9, 12); ctx.fillRect(x0 - 2, y1 - 12, 9, 12);
  ctx.fillStyle = '#55574e'; ctx.fillRect(x0 + 1, y0 + 10, 5, h - 20); ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 1; for (let y = y0 + 12; y < y1 - 10; y += 4) { ctx.beginPath(); ctx.moveTo(x0 + 1, y); ctx.lineTo(x0 + 6, y); ctx.stroke(); }
  // the roof: a steel frame with translucent panels
  ctx.fillStyle = 'rgba(150,154,144,.16)'; ctx.fillRect(x0 + 7, y0, w - 7, h);
  ctx.strokeStyle = 'rgba(255,255,255,.05)'; ctx.lineWidth = 1; for (let x = x0 + 10; x < x1; x += 6) { ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, y1); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(32,34,30,.65)'; ctx.lineWidth = 3; for (let x = x0 + 46; x < x1 - 6; x += 46) { ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, y1); ctx.stroke(); }
  ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x0 + 7, 0); ctx.lineTo(x1, 0); ctx.stroke();
  stencilAt('WALKER DEPOT', -38, 4, 10);
}
// the apron in front of the depot door, painted onto the ground: concrete slabs, a hazard line at the door, worn foot tracks
function paintDepotApron(g) {
  const x0 = DEPOT.x - DEPOT.w / 2, y0 = DEPOT.y - DEPOT.h / 2, ax = x0 - 62;
  g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(ax + 3, y0 + 7, 64, DEPOT.h - 6);
  g.fillStyle = '#56564e'; g.fillRect(ax, y0 + 4, 64, DEPOT.h - 8);
  g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 1; for (let x = ax + 16; x < x0; x += 16) { g.beginPath(); g.moveTo(x, y0 + 4); g.lineTo(x, y0 + DEPOT.h - 4); g.stroke(); }
  g.beginPath(); g.moveTo(ax, DEPOT.y); g.lineTo(x0, DEPOT.y); g.stroke();
  hazard(g, x0 - 5, y0 + 4, 4, DEPOT.h - 8);
  // where the Mule has walked in and out: paired foot scuffs from the apron west, then turning south to the cross street
  const rnd = mulberry32(3301);
  const track = [[ax - 4, DEPOT.y], [ax - 60, DEPOT.y + 4], [ax - 110, DEPOT.y + 20]];
  for (let k = 0; k < track.length - 1; k++) {
    const [px, py] = track[k], [qx, qy] = track[k + 1], L = hyp(qx - px, qy - py), n = Math.round(L / 14), a = Math.atan2(qy - py, qx - px);
    for (let i = 0; i < n; i++) { const t = i / n, x = px + (qx - px) * t, y = py + (qy - py) * t, s = i % 2 ? 1 : -1; g.save(); g.translate(x - Math.sin(a) * 9 * s, y + Math.cos(a) * 9 * s); g.rotate(a); g.fillStyle = `rgba(30,26,20,${0.35 - k * 0.1 + rnd() * 0.05})`; rrect(g, -6, -3.5, 12, 7, 2); g.fill(); g.restore(); }
  }
}
// ---------- V21: three candidate looks after the user's notes on V20 ----------
// "Much less long, more a bipedal shape than a walker; the rocket launchers face forward; a darker green."
// The arm cannons stay as they were. Every look is short front to back and wide at the shoulders, with the legs and
// feet showing past the hull, and pods whose tubes point forward (their mouths are on the front face, not on top).
let HS_LOOK = 'D';   // V22: the user's pick, "D with the legs and rocket launchers of A"
const HS_LOOKS = {
  A: { a: '#5b6338', b: '#475030', c: '#2f3620', leg: '#394026', foot: '#2a301c', joint: '#1f2416', hatch: '#6b7445', pod: '#414a2a', podHi: '#525c35' },
  B: { a: '#4f5b3c', b: '#3f4a30', c: '#2a3320', leg: '#353e29', foot: '#262d1d', joint: '#1c2216', hatch: '#5f6b48', pod: '#38422c', podHi: '#485439' },
  D: { a: '#5b6338', b: '#475030', c: '#2f3620', leg: '#394026', foot: '#2a301c', joint: '#1f2416', hatch: '#6b7445', pod: '#414a2a', podHi: '#525c35' },
  C: { a: '#555a34', b: '#43482a', c: '#2d311c', leg: '#363a24', foot: '#282b1a', joint: '#1d2014', hatch: '#666b40', pod: '#3c4126', podHi: '#4e5431' },
};
function drawHussard(m, wreck) { if (HS_LOOK === 'V20') drawHussardV20(m, wreck); else drawHussardLook(m, wreck, HS_LOOK); }
// the forearm cannons, exactly as in V20, moved back by ox so the shorter body keeps them in proportion
function hsArms(m, dn, P, ox) {
  const dk = (c, w) => dn ? w : c, heatA = !dn && m.heat > 50 ? Math.min(0.8, (m.heat - 50) / 70) : 0;
  for (const s of [-1, 1]) {
    const y = s * HS_ARM.y, kick = !dn && m.side === s ? Math.max(0, (m.cd || 0) / 0.38) * 3.5 : 0;
    ctx.fillStyle = dk(P.leg, '#1e1d18'); ctx.beginPath(); ctx.moveTo(-7 + ox, s * 11); ctx.lineTo(1 + ox, s * 11); ctx.lineTo(3 + ox, s * (HS_ARM.y - 3)); ctx.lineTo(-9 + ox, s * (HS_ARM.y - 3)); ctx.closePath(); ctx.fill();
    ctx.save(); ctx.translate(ox - kick, 0);
    ctx.beginPath(); ctx.moveTo(-8, y - 5.6); ctx.lineTo(17, y - 5.6); ctx.lineTo(22, y - 4); ctx.lineTo(22, y + 4); ctx.lineTo(17, y + 5.6); ctx.lineTo(-8, y + 5.6); ctx.closePath();
    const hg = ctx.createLinearGradient(0, y - 5.6 * s, 0, y + 5.6 * s);
    if (dn) { hg.addColorStop(0, '#2a2822'); hg.addColorStop(1, '#16150f'); } else { hg.addColorStop(0, P.a); hg.addColorStop(0.55, P.b); hg.addColorStop(1, P.c); }
    ctx.fillStyle = hg; ctx.fill(); ctx.strokeStyle = 'rgba(14,16,8,.5)'; ctx.lineWidth = 0.9; ctx.stroke();
    if (!dn) { ctx.fillStyle = 'rgba(255,255,255,.07)'; ctx.fillRect(-6, y - 5, 22, 2.2); }
    ctx.strokeStyle = dn ? 'rgba(0,0,0,.3)' : 'rgba(20,22,12,.55)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(8, y - 5.6); ctx.lineTo(8, y + 5.6); ctx.stroke();
    ctx.fillStyle = dk('#363a2c', '#1f201b'); rrect(ctx, 21, y - 3.6, 4, 7.2, 1.2); ctx.fill();
    ctx.fillStyle = dk('#474b3b', '#232421'); rrect(ctx, 24, y - 3, 11, 6, 1.4); ctx.fill();
    if (!dn) { ctx.strokeStyle = 'rgba(255,255,255,.12)'; ctx.lineWidth = 0.7; ctx.beginPath(); ctx.moveTo(25, y - 2.1); ctx.lineTo(34, y - 2.1); ctx.stroke(); }
    ctx.strokeStyle = dn ? 'rgba(0,0,0,.4)' : 'rgba(16,18,10,.7)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(24.5, y); ctx.lineTo(35, y); ctx.stroke();
    if (heatA) { ctx.fillStyle = `rgba(220,${Math.max(50, 130 - m.heat) | 0},40,${heatA})`; rrect(ctx, 26, y - 2.6, 8, 5.2, 1.2); ctx.fill(); }
    ctx.fillStyle = dk('#2a2c22', '#191915'); rrect(ctx, 34.5, y - 3.3, 2.6, 6.6, 0.8); ctx.fill();
    ctx.fillStyle = '#0f100c'; for (const o of [-1.6, 1.6]) { ctx.beginPath(); ctx.arc(36.6, y + o, 1, 0, TAU); ctx.fill(); }
    ctx.restore();
  }
}
// legs for an upright two-legged stance: hips under the hull, the stride carries the feet out in front and behind
function hsLegs(m, dn, P, hipY, footY, footL) {
  const dk = (c, w) => dn ? w : c, st = m.moving ? Math.sin(m.legT || 0) * 11 : 0;
  for (const s of [-1, 1]) {
    const fo = st * s + 6, kx = fo * 0.55 + 4, ky = s * (hipY + footY) / 2 * 1.08, fy = s * footY;
    ctx.strokeStyle = dk(P.leg, '#22211b'); ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-1, s * hipY); ctx.lineTo(kx, ky); ctx.lineTo(fo, fy); ctx.stroke(); ctx.lineCap = 'butt';
    ctx.fillStyle = dk(P.foot, '#1d1c17'); rrect(ctx, fo - footL * 0.45, fy - 5.5, footL, 11, 3); ctx.fill();
    ctx.fillStyle = dk('#22261a', '#151410');
    for (const ty of [-3.8, 0, 3.8]) { const x = fo + footL * 0.55; ctx.beginPath(); ctx.moveTo(x - 1, fy + ty - 1.8); ctx.lineTo(x + 4.5, fy + ty * 1.2 - 1.1); ctx.lineTo(x + 4.5, fy + ty * 1.2 + 1.1); ctx.lineTo(x - 1, fy + ty + 1.8); ctx.closePath(); ctx.fill(); }
    rrect(ctx, fo - footL * 0.45 - 4, fy - 2, 5, 4, 1.2); ctx.fill();
    ctx.fillStyle = dk(P.b, '#1e1d18'); rrect(ctx, kx - 5, ky - 4.5, 10, 9, 2.4); ctx.fill();
    if (!dn) hzBand(kx + 0.5, ky - 4.5, 3.6, 9);
  }
}
// a rocket pod seen from above with its tubes pointing forward: the top plate, the tube bodies showing as ridges
// running forward, and the front face tipped toward us just enough to see the mouths inside a hazard frame
function hsPod(dn, P, x0, cy, len, w, rows, cols, face, ang) {
  const dk = (c, q) => dn ? q : c, y0 = cy - w / 2;
  ctx.save(); if (ang) { ctx.translate(x0 + len / 2, cy); ctx.rotate(ang); ctx.translate(-(x0 + len / 2), -cy); }
  ctx.fillStyle = 'rgba(0,0,0,.34)'; rrect(ctx, x0 + 2, y0 + 3, len, w, 2); ctx.fill();
  ctx.fillStyle = dk(P.pod, '#1f1e19'); rrect(ctx, x0, y0, len, w, 2); ctx.fill();
  // the tube bodies along the top
  const tw = (w - 3) / cols;
  for (let j = 0; j < cols; j++) {
    const ty = y0 + 1.5 + j * tw;
    ctx.fillStyle = dk(P.podHi, '#24231e'); rrect(ctx, x0 + 2, ty + 0.4, len - 2 - face, tw - 0.8, tw * 0.45); ctx.fill();
    if (!dn) { ctx.fillStyle = 'rgba(255,255,255,.09)'; ctx.fillRect(x0 + 3, ty + 0.9, len - 4 - face, Math.max(0.6, tw * 0.22)); }
  }
  // hazard stripe across the back of the pod
  if (!dn) hzBand(x0, y0, 2.6, w);
  // the front face: a hazard frame round a dark panel with the tube mouths
  const fx = x0 + len - face;
  if (!dn) hzBand(fx, y0, face, w); else { ctx.fillStyle = '#18170f'; ctx.fillRect(fx, y0, face, w); }
  ctx.fillStyle = dk('#202414', '#121210'); ctx.fillRect(fx + 1.1, y0 + 1.1, face - 2.2, w - 2.2);
  const mw = (w - 3) / cols, mh = (face - 2.6) / rows;
  for (let j = 0; j < cols; j++) for (let i = 0; i < rows; i++) {
    const ex = fx + 1.3 + mh * (i + 0.5), ey = y0 + 1.5 + mw * (j + 0.5), rx = Math.max(0.6, mh * 0.4), ry = Math.max(0.7, mw * 0.38);
    if (!dn) { ctx.fillStyle = 'rgba(150,150,120,.35)'; ctx.beginPath(); ctx.ellipse(ex, ey, rx + 0.45, ry + 0.45, 0, 0, TAU); ctx.fill(); }
    ctx.fillStyle = dn ? '#0b0b09' : '#070805'; ctx.beginPath(); ctx.ellipse(ex, ey, rx, ry, 0, 0, TAU); ctx.fill();
  }
  ctx.restore();
}
// V22 (look D): two white chevrons on the back plate pointing forward, the power pack with its exhaust stacks and
// whip antenna, and the cockpit visor
function hsChevrons(x, w, dn) { if (dn) return; ctx.strokeStyle = 'rgba(225,222,200,.5)'; ctx.lineWidth = 1.3; for (const d of [0, 3.2]) { ctx.beginPath(); ctx.moveTo(x + d, -w); ctx.lineTo(x + d + 2.6, 0); ctx.lineTo(x + d, w); ctx.stroke(); } }
function hsPack(dn, P, x, w) {
  ctx.fillStyle = dn ? '#1a1915' : P.c; rrect(ctx, x, -w, 7, w * 2, 2); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 0.7; for (let k = -w + 2.5; k < w - 1; k += 2.2) { ctx.beginPath(); ctx.moveTo(x + 1.2, k); ctx.lineTo(x + 4, k); ctx.stroke(); }
  for (const s of [-1, 1]) { ctx.fillStyle = dn ? '#121210' : '#191b12'; ctx.beginPath(); ctx.arc(x + 4.6, s * (w - 2.6), 2, 0, TAU); ctx.fill(); ctx.strokeStyle = dn ? '#22211b' : P.b; ctx.lineWidth = 0.9; ctx.stroke(); }
  ctx.strokeStyle = dn ? '#2a2a26' : '#262a1a'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(x + 2, -w + 1); ctx.lineTo(x - 6, -w - 3); ctx.stroke();
  if (!dn) { ctx.fillStyle = '#7a3d2e'; ctx.beginPath(); ctx.arc(x - 6, -w - 3, 0.7, 0, TAU); ctx.fill(); }
}
function hsVisor(dn, x, y, w, h) {
  ctx.fillStyle = dn ? '#121313' : '#10130d'; rrect(ctx, x, y, w, h, 1); ctx.fill();
  if (!dn) { const g = ctx.createLinearGradient(x, y, x + w, y + h); g.addColorStop(0, 'rgba(150,200,190,.15)'); g.addColorStop(0.5, 'rgba(170,215,205,.42)'); g.addColorStop(1, 'rgba(120,170,160,.12)'); ctx.fillStyle = g; rrect(ctx, x + 0.5, y + 0.6, w - 1, h - 1.2, 0.8); ctx.fill(); }
}
function hsHull(P, dn, pts) {
  ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath();
  const g = ctx.createLinearGradient(-16, -18, 16, 18);
  if (dn) { g.addColorStop(0, '#2c2a22'); g.addColorStop(1, '#16150f'); } else { g.addColorStop(0, P.a); g.addColorStop(0.6, P.b); g.addColorStop(1, P.c); }
  ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = 'rgba(12,14,6,.55)'; ctx.lineWidth = 0.9; ctx.stroke();
}
function drawHussardLook(m, wreck, look) {
  const dn = wreck || m.downed, P = HS_LOOKS[look] || HS_LOOKS.A, dk = (c, w) => dn ? w : c, plate = up('plating');
  ctx.save(); ctx.translate(m.x, m.y);
  shadow(4, 6, 28, 25);
  ctx.save(); ctx.rotate(m.face || 0);
  hsLegs(m, dn, P, 9, look === 'C' ? 13 : 12.5, look === 'B' ? 21 : 22);
  ctx.restore();
  ctx.save(); ctx.rotate(m.aim || 0);
  if (look === 'D') {
    // D: the chest steps in at the front beside a raised cockpit head with a visor, a power pack and chevrons on the
    // back, the body swaying a little with each step; A's legs and A's forward-facing rocket pods
    if (m.moving && !dn) ctx.translate(0, Math.sin(m.legT || 0) * 1.1);
    hsArms(m, dn, P, -4);
    hsPack(dn, P, -21, 8.5);
    hsHull(P, dn, [[-14, -15.5], [5, -15.5], [8, -9], [8, 9], [5, 15.5], [-14, 15.5], [-16.5, 9], [-16.5, -9]]);
    ctx.strokeStyle = 'rgba(12,14,6,.5)'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(-5, -15); ctx.lineTo(-5, 15); ctx.stroke();
    if (plate && !dn) { ctx.fillStyle = 'rgba(64,70,42,.9)'; ctx.fillRect(-15.5, -7, 3.5, 14); }
    hsChevrons(-13, 4.5, dn);
    ctx.fillStyle = 'rgba(0,0,0,.3)'; rrect(ctx, -2, -6.5, 19, 14.5, 3); ctx.fill();
    ctx.fillStyle = dk(P.hatch, '#24231d'); rrect(ctx, -3, -7.5, 19, 15, 3); ctx.fill();
    ctx.fillStyle = dk(P.b, '#1e1d18'); rrect(ctx, -1, -5.5, 10, 11, 1.6); ctx.fill();
    if (!dn) { ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(-2, -6.9, 16, 1.6); }
    hsVisor(dn, 11.5, -5.5, 3.6, 11);
    if (!dn) { ctx.fillStyle = '#e0a23a'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(14.5, s * 6.4, 0.8, 0, TAU); ctx.fill(); } }
    for (const s of [-1, 1]) hsPod(dn, P, -12, s * 18.5, 22, 12.5, 2, 3, 5.4);
    ctx.restore(); ctx.restore(); return;
  } else if (look === 'A') {
    // A, "Brick": a square-shouldered box, the cockpit plate across the front with a wide vision slit;
    // the pods sit right on the shoulders over the arm roots, tubes running forward to a framed face
    hsArms(m, dn, P, -4);
    hsHull(P, dn, [[-13, -15], [9, -16], [14, -11], [14, 11], [9, 16], [-13, 15], [-15, 9], [-15, -9]]);
    ctx.strokeStyle = 'rgba(12,14,6,.5)'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(-3, -15.5); ctx.lineTo(-3, 15.5); ctx.stroke();
    if (plate && !dn) { ctx.fillStyle = 'rgba(64,70,42,.9)'; ctx.fillRect(-14, -8, 4, 16); }
    ctx.fillStyle = dk(P.hatch, '#24231d'); rrect(ctx, 0, -8, 12, 16, 2); ctx.fill();
    ctx.strokeStyle = 'rgba(12,14,6,.55)'; ctx.lineWidth = 0.8; ctx.strokeRect(1.5, -6.5, 9, 13);
    ctx.fillStyle = dn ? '#121313' : '#141710'; rrect(ctx, 11.5, -6.5, 3.2, 13, 1); ctx.fill();
    if (!dn) { ctx.fillStyle = 'rgba(160,200,190,.26)'; ctx.fillRect(12.2, -5.5, 1.2, 11); ctx.fillStyle = 'rgba(255,255,255,.1)'; ctx.fillRect(0.6, -7.4, 10.8, 1.8); }
    ctx.fillStyle = dk('#2c3220', '#1a1915'); ctx.fillRect(-15, -5, 3.5, 10);
    for (const s of [-1, 1]) hsPod(dn, P, -12, s * 18.5, 22, 12.5, 2, 3, 5.4);
  } else if (look === 'B') {
    // B, "Bulldog": a broad, rounded hull with a glass canopy bubble at the front; the pods ride higher and further
    // back, toed out a touch, with deeper faces of 2 x 4 tubes
    hsArms(m, dn, P, -5);
    hsHull(P, dn, [[-12, -17], [5, -18], [12, -13], [15, -6], [15, 6], [12, 13], [5, 18], [-12, 17], [-16, 10], [-16, -10]]);
    ctx.strokeStyle = 'rgba(12,14,6,.45)'; ctx.lineWidth = 0.9; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(-14, s * 7); ctx.lineTo(6, s * 8); ctx.stroke(); }
    if (plate && !dn) { ctx.fillStyle = 'rgba(58,66,44,.9)'; ctx.fillRect(-15, -7, 4, 14); }
    ctx.fillStyle = dk('#20251a', '#141411'); ctx.beginPath(); ctx.ellipse(8, 0, 6.8, 7.6, 0, 0, TAU); ctx.fill();
    if (!dn) { const cg = ctx.createRadialGradient(9.5, -2.5, 0.5, 8, 0, 7.6); cg.addColorStop(0, 'rgba(170,205,195,.55)'); cg.addColorStop(0.5, 'rgba(70,95,90,.4)'); cg.addColorStop(1, 'rgba(20,28,24,.2)'); ctx.fillStyle = cg; ctx.beginPath(); ctx.ellipse(8, 0, 6, 6.8, 0, 0, TAU); ctx.fill(); }
    ctx.strokeStyle = dk(P.hatch, '#24231d'); ctx.lineWidth = 1.6; ctx.beginPath(); ctx.ellipse(8, 0, 6.8, 7.6, 0, 0, TAU); ctx.stroke();
    ctx.fillStyle = dk('#2a3020', '#1a1915'); rrect(ctx, -16, -4.5, 4, 9, 1); ctx.fill();
    for (const s of [-1, 1]) hsPod(dn, P, -17, s * 17.5, 21, 13, 2, 4, 6, s * 0.1);
  } else {
    // C, "Hunchback": a short hull under a big armored back hump; the two pods ride high on the hump side by side,
    // long and slim, reaching forward over the shoulders like a pair of shoulder-fired launchers
    hsArms(m, dn, P, -3);
    hsHull(P, dn, [[-14, -15], [8, -15.5], [14, -9], [14, 9], [8, 15.5], [-14, 15], [-17, 7], [-17, -7]]);
    ctx.fillStyle = dk(P.hatch, '#24231d'); ctx.beginPath(); ctx.moveTo(6, -9); ctx.lineTo(13, -6); ctx.lineTo(13, 6); ctx.lineTo(6, 9); ctx.closePath(); ctx.fill();
    ctx.fillStyle = dn ? '#121313' : '#141710'; rrect(ctx, 11.5, -5, 2.6, 10, 1); ctx.fill();
    if (!dn) { ctx.fillStyle = 'rgba(160,200,190,.25)'; ctx.fillRect(12.1, -4.2, 1.1, 8.4); }
    // the hump: a raised dome over the back, darker at the edges
    const hg = ctx.createRadialGradient(-6, -3, 2, -5, 0, 15); if (dn) { hg.addColorStop(0, '#2a2822'); hg.addColorStop(1, '#16150f'); } else { hg.addColorStop(0, P.a); hg.addColorStop(1, P.c); }
    ctx.fillStyle = hg; ctx.beginPath(); ctx.ellipse(-5, 0, 11, 13.5, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(12,14,6,.5)'; ctx.lineWidth = 0.9; ctx.stroke();
    if (plate && !dn) { ctx.fillStyle = 'rgba(60,64,40,.9)'; ctx.fillRect(-16.5, -6, 3.5, 12); }
    for (const s of [-1, 1]) hsPod(dn, P, -16, s * 6.8, 30, 10.5, 2, 3, 5.6);
    for (const s of [-1, 1]) { ctx.fillStyle = dn ? '#1a1a16' : P.joint; ctx.beginPath(); ctx.arc(0, s * 13.2, 2.2, 0, TAU); ctx.fill(); }
  }
  ctx.strokeStyle = dn ? '#2a2a26' : '#262a1a'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(-13, -10); ctx.lineTo(-24, -15); ctx.stroke();
  ctx.restore(); ctx.restore();
}
