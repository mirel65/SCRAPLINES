// Sandbox: three more Hussard looks (D, E, F), each grown from look A. Loaded on top of a V21 page by
// hussard21_more.py; nothing here is in the game until one is picked.
// What A got wrong: the toes read as dark crowns, the pods show no rockets, the hull is a plain box with nothing
// to say which way is front. All three fix those: real boots that step out past the hull, a cockpit head,
// rocket noses poking out of the pod faces (gone once the rockets are spent), and a slight sway while walking.
HS_LOOKS.D = HS_LOOKS.A; HS_LOOKS.E = HS_LOOKS.A; HS_LOOKS.F = HS_LOOKS.A;
// boots for a two-legged stance: thigh and shin down to an ankle joint, then a heel block, a foot plate and a
// split toe cap in lighter armor. rest = how far forward the feet stand at rest
function hsBoots(m, dn, P, hipY, footY, L, rest) {
  const dk = (c, w) => dn ? w : c, st = m.moving ? Math.sin(m.legT || 0) * 11 : 0;
  for (const s of [-1, 1]) {
    const fo = st * s + rest, fy = s * footY, kx = fo * 0.5 + 2, ky = s * (hipY + footY) / 2 * 1.1;
    ctx.strokeStyle = dk(P.leg, '#22211b'); ctx.lineWidth = 6.5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-2, s * hipY); ctx.lineTo(kx, ky); ctx.lineTo(fo - 3, fy); ctx.stroke(); ctx.lineCap = 'butt';
    // sole and heel
    ctx.fillStyle = 'rgba(0,0,0,.35)'; rrect(ctx, fo - L * 0.5 + 1, fy - 4.6, L, 10.4, 3.5); ctx.fill();
    ctx.fillStyle = dk(P.foot, '#1d1c17'); rrect(ctx, fo - L * 0.5, fy - 5.2, L, 10.4, 3.5); ctx.fill();
    ctx.fillStyle = dk(P.c, '#191814'); rrect(ctx, fo - L * 0.5 - 1.5, fy - 3.6, 6, 7.2, 1.6); ctx.fill();
    // the toe cap: two broad toes in lighter plate, split down the middle
    const tx = fo + L * 0.08, tl = L * 0.44;
    for (const t of [-1, 1]) {
      const y0 = fy + (t < 0 ? -4.8 : 0.3), h = 4.5;
      ctx.fillStyle = dk(P.b, '#22211b'); ctx.beginPath(); ctx.moveTo(tx, y0); ctx.lineTo(tx + tl - 2, y0); ctx.quadraticCurveTo(tx + tl + 1.5, y0 + h / 2, tx + tl - 2, y0 + h); ctx.lineTo(tx, y0 + h); ctx.closePath(); ctx.fill();
      if (!dn) { ctx.fillStyle = 'rgba(255,255,255,.1)'; ctx.fillRect(tx + 1, y0 + 0.6, tl - 4, 1.1); }
    }
    // ankle joint with a hazard-striped guard on the knee above it
    ctx.fillStyle = dk(P.joint, '#151410'); ctx.beginPath(); ctx.arc(fo - 3, fy, 3.4, 0, TAU); ctx.fill();
    ctx.strokeStyle = dk(P.b, '#22211b'); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(fo - 3, fy, 3.4, 0, TAU); ctx.stroke();
    ctx.fillStyle = dk(P.b, '#1e1d18'); rrect(ctx, kx - 4.5, ky - 4, 9, 8, 2.4); ctx.fill();
    if (!dn) hzBand(kx + 0.5, ky - 4, 3.2, 8);
  }
}
// a forward-facing rocket box: an armored lid with a hinge line and bolts, a hazard frame round the front face, and
// one rocket nose per tube column poking out of it (steel body, red warhead) while the rack is loaded
function hsRack(dn, P, x0, cy, len, w, cols, loaded, o) {
  o = o || {}; const face = o.face || 4.2, nose = o.nose || 3.6, y0 = cy - w / 2, fx = x0 + len - face;
  ctx.fillStyle = 'rgba(0,0,0,.34)'; rrect(ctx, x0 + 2, y0 + 3, len, w, 2.2); ctx.fill();
  ctx.fillStyle = dn ? '#1f1e19' : P.pod; rrect(ctx, x0, y0, len, w, 2.2); ctx.fill();
  // the lid, lighter toward the front where it catches the light, and its seams
  const lg = ctx.createLinearGradient(x0, 0, fx, 0);
  if (dn) { lg.addColorStop(0, '#1f1e19'); lg.addColorStop(1, '#262520'); } else { lg.addColorStop(0, P.pod); lg.addColorStop(1, P.podHi); }
  ctx.fillStyle = lg; rrect(ctx, x0 + 1.4, y0 + 1.4, len - face - 2, w - 2.8, 1.4); ctx.fill();
  ctx.strokeStyle = dn ? 'rgba(0,0,0,.4)' : 'rgba(14,16,8,.55)'; ctx.lineWidth = 0.8;
  const hx = x0 + (len - face) * 0.34; ctx.beginPath(); ctx.moveTo(hx, y0 + 1.4); ctx.lineTo(hx, y0 + w - 1.4); ctx.stroke();
  if (o.ribs) for (let j = 1; j < cols; j++) { const yy = y0 + w * j / cols; ctx.beginPath(); ctx.moveTo(hx + 1.5, yy); ctx.lineTo(fx - 1, yy); ctx.stroke(); }
  if (!dn) { ctx.fillStyle = 'rgba(255,255,255,.09)'; ctx.fillRect(hx + 1, y0 + 1.8, fx - hx - 2.5, 1.2); }
  ctx.fillStyle = dn ? '#151410' : P.joint; for (const by of [y0 + 2.6, y0 + w - 2.6]) { ctx.beginPath(); ctx.arc(x0 + 3, by, 0.8, 0, TAU); ctx.fill(); }
  if (o.stripe && !dn) hzBand(x0 + 1.4, o.stripe > 0 ? y0 + w - 3.2 : y0 + 1, hx - x0 - 2, 2.2);
  // the face: hazard frame, dark panel, a tube mouth per column
  if (!dn) hzBand(fx, y0, face, w); else { ctx.fillStyle = '#18170f'; ctx.fillRect(fx, y0, face, w); }
  ctx.fillStyle = dn ? '#121210' : '#1b1f12'; ctx.fillRect(fx + 1, y0 + 1, face - 1.6, w - 2);
  const cw = (w - 2) / cols, r = Math.min(cw * 0.36, 2.6);
  for (let j = 0; j < cols; j++) {
    const ey = y0 + 1 + cw * (j + 0.5);
    ctx.fillStyle = '#070805'; ctx.beginPath(); ctx.ellipse(fx + face * 0.55, ey, Math.max(0.8, face * 0.28), r, 0, 0, TAU); ctx.fill();
    if (!loaded) continue;
    const bx = fx + face * 0.5;
    ctx.fillStyle = '#77745d'; ctx.beginPath(); ctx.moveTo(bx, ey - r); ctx.lineTo(bx + nose * 0.45, ey - r); ctx.quadraticCurveTo(bx + nose, ey - r * 0.7, bx + nose, ey); ctx.quadraticCurveTo(bx + nose, ey + r * 0.7, bx + nose * 0.45, ey + r); ctx.lineTo(bx, ey + r); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#9a3d2b'; ctx.beginPath(); ctx.ellipse(bx + nose * 0.78, ey, nose * 0.24, r * 0.62, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.22)'; ctx.fillRect(bx + 0.4, ey - r * 0.75, nose * 0.5, Math.max(0.5, r * 0.3));
  }
}
// two white chevrons pointing forward, painted on the back plate (shows which way the walker faces at a glance)
function hsChevrons(x, w, dn) { if (dn) return; ctx.strokeStyle = 'rgba(225,222,200,.5)'; ctx.lineWidth = 1.3; for (const d of [0, 3.2]) { ctx.beginPath(); ctx.moveTo(x + d, -w); ctx.lineTo(x + d + 2.6, 0); ctx.lineTo(x + d, w); ctx.stroke(); } }
// the back pack: power unit with two exhaust stacks and a whip antenna
function hsPack(dn, P, x, w) {
  ctx.fillStyle = dn ? '#1a1915' : P.c; rrect(ctx, x, -w, 7, w * 2, 2); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 0.7; for (let k = -w + 2.5; k < w - 1; k += 2.2) { ctx.beginPath(); ctx.moveTo(x + 1.2, k); ctx.lineTo(x + 4, k); ctx.stroke(); }
  for (const s of [-1, 1]) { ctx.fillStyle = dn ? '#121210' : '#191b12'; ctx.beginPath(); ctx.arc(x + 4.6, s * (w - 2.6), 2, 0, TAU); ctx.fill(); ctx.strokeStyle = dn ? '#22211b' : P.b; ctx.lineWidth = 0.9; ctx.stroke(); }
  ctx.strokeStyle = dn ? '#2a2a26' : '#262a1a'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(x + 2, -w + 1); ctx.lineTo(x - 6, -w - 3); ctx.stroke();
  if (!dn) { ctx.fillStyle = '#7a3d2e'; ctx.beginPath(); ctx.arc(x - 6, -w - 3, 0.7, 0, TAU); ctx.fill(); }
}
// a cockpit visor: dark slit with a cold glass sheen
function hsVisor(dn, x, y, w, h) {
  ctx.fillStyle = dn ? '#121313' : '#10130d'; rrect(ctx, x, y, w, h, 1); ctx.fill();
  if (!dn) { const g = ctx.createLinearGradient(x, y, x + w, y + h); g.addColorStop(0, 'rgba(150,200,190,.15)'); g.addColorStop(0.5, 'rgba(170,215,205,.42)'); g.addColorStop(1, 'rgba(120,170,160,.12)'); ctx.fillStyle = g; rrect(ctx, x + 0.5, y + 0.6, w - 1, h - 1.2, 0.8); ctx.fill(); }
}
function drawHussardMore(m, wreck, look) {
  const dn = wreck || m.downed, P = HS_LOOKS.A, dk = (c, w) => dn ? w : c, plate = up('plating'), loaded = !dn && (m.rockets ?? 1) > 0;
  const sway = m.moving && !dn ? Math.sin(m.legT || 0) * 1.1 : 0;
  ctx.save(); ctx.translate(m.x, m.y);
  shadow(4, 6, 28, 25);
  ctx.save(); ctx.rotate(m.face || 0); hsBoots(m, dn, P, 8.5, look === 'F' ? 12.5 : 11.5, 21, 11.5); ctx.restore();
  ctx.save(); ctx.rotate(m.aim || 0); ctx.translate(0, sway);
  if (look === 'D') {
    // D, "Brick II": A's square shoulders and rocket boxes, but the chest steps in at the front so the knees and boots
    // show beside a proper cockpit head; the boxes show their rockets; a power pack and chevrons on the back
    hsArms(m, dn, P, -4);
    hsPack(dn, P, -21, 8.5);
    hsHull(P, dn, [[-14, -15.5], [5, -15.5], [8, -9], [8, 9], [5, 15.5], [-14, 15.5], [-16.5, 9], [-16.5, -9]]);
    ctx.strokeStyle = 'rgba(12,14,6,.5)'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(-5, -15); ctx.lineTo(-5, 15); ctx.stroke();
    if (plate && !dn) { ctx.fillStyle = 'rgba(64,70,42,.9)'; ctx.fillRect(-15.5, -7, 3.5, 14); }
    hsChevrons(-13, 4.5, dn);
    // the head: a raised armored block that juts past the chest, visor across its front
    ctx.fillStyle = 'rgba(0,0,0,.3)'; rrect(ctx, -2, -6.5, 19, 14.5, 3); ctx.fill();
    ctx.fillStyle = dk(P.hatch, '#24231d'); rrect(ctx, -3, -7.5, 19, 15, 3); ctx.fill();
    ctx.fillStyle = dk(P.b, '#1e1d18'); rrect(ctx, -1, -5.5, 10, 11, 1.6); ctx.fill();
    if (!dn) { ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(-2, -6.9, 16, 1.6); }
    hsVisor(dn, 11.5, -5.5, 3.6, 11);
    if (!dn) { ctx.fillStyle = '#e0a23a'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(14.5, s * 6.4, 0.8, 0, TAU); ctx.fill(); } }
    for (const s of [-1, 1]) hsRack(dn, P, -12, s * 18.5, 22, 12.5, 3, loaded, { stripe: s });
  } else if (look === 'E') {
    // E, "Cuirassier": a breastplate with a prow down the middle and a chevron visor; round armored pauldrons over
    // the shoulders; each rocket box is slung along the outside of its gun arm, so arm and launcher aim as one
    hsArms(m, dn, P, -3);
    for (const s of [-1, 1]) {
      // the launcher hangs off the forearm: a bracket, then the box beside the barrel
      ctx.fillStyle = dk(P.joint, '#151410'); ctx.fillRect(-2, s * 25.5 - 1.5, 8, 3);
      hsRack(dn, P, -6, s * 28, 22, 9.5, 2, loaded, { face: 4, nose: 3.8, stripe: s });
    }
    hsPack(dn, P, -21, 8);
    hsHull(P, dn, [[-14, -14], [3, -15], [10, -10], [17, 0], [10, 10], [3, 15], [-14, 14], [-16.5, 8], [-16.5, -8]]);
    // light falls on the left plate and the right plate sits in shade, so the prow reads as a ridge
    ctx.fillStyle = dn ? 'rgba(0,0,0,.12)' : 'rgba(0,0,0,.2)'; ctx.beginPath(); ctx.moveTo(-14, 0); ctx.lineTo(17, 0); ctx.lineTo(10, 10); ctx.lineTo(3, 15); ctx.lineTo(-14, 14); ctx.lineTo(-16.5, 8); ctx.closePath(); ctx.fill();
    if (!dn) { ctx.fillStyle = 'rgba(255,255,255,.07)'; ctx.beginPath(); ctx.moveTo(-12, -1); ctx.lineTo(15, -1); ctx.lineTo(9.5, -9); ctx.lineTo(2.5, -13.5); ctx.lineTo(-12, -12.5); ctx.closePath(); ctx.fill(); }
    ctx.strokeStyle = dk('#7a8350', '#2c2a22'); ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(-9, 0); ctx.lineTo(17, 0); ctx.stroke();
    if (plate && !dn) { ctx.fillStyle = 'rgba(64,70,42,.9)'; ctx.fillRect(-15.5, -6, 3.5, 12); }
    hsChevrons(-12, 4, dn);
    // chevron visor across the prow
    ctx.strokeStyle = dn ? '#121313' : '#10130d'; ctx.lineWidth = 2.6; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(7.5, -6.5); ctx.lineTo(12.6, 0); ctx.lineTo(7.5, 6.5); ctx.stroke();
    if (!dn) { ctx.strokeStyle = 'rgba(170,215,205,.45)'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(7.9, -5.6); ctx.lineTo(12.2, 0); ctx.lineTo(7.9, 5.6); ctx.stroke(); }
    ctx.lineJoin = 'miter';
    // pauldrons: round caps over the arm roots, lit from the front left
    for (const s of [-1, 1]) {
      // three overlapping lames, the front one on top, each a little smaller and further back showing as a crescent
      ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(-4, s * 17.5 + 1.5, 10, 7, 0, 0, TAU); ctx.fill();
      [[-8.5, 7.5, 5.6, P.c], [-5.5, 8.5, 6.4, P.b], [-1.5, 8.6, 6.8, null]].forEach(([cx, rx, ry, col]) => {
        let f = dn ? '#1d1c17' : col;
        if (!col) { const g = ctx.createRadialGradient(cx + 1, s * 16 - 2, 1, cx, s * 16.5, 9); if (dn) { g.addColorStop(0, '#2a2822'); g.addColorStop(1, '#16150f'); } else { g.addColorStop(0, P.hatch); g.addColorStop(0.65, P.b); g.addColorStop(1, P.c); } f = g; }
        ctx.fillStyle = f; ctx.beginPath(); ctx.ellipse(cx, s * 16.5, rx, ry, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(12,14,6,.55)'; ctx.lineWidth = 0.8; ctx.stroke();
      });
      if (!dn) { ctx.strokeStyle = 'rgba(255,255,255,.14)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(-1.5, s * 16.5, 7.4, 5.6, 0, s > 0 ? -1.9 : 0.5, s > 0 ? -0.5 : 1.9); ctx.stroke(); }
      ctx.fillStyle = dn ? '#151410' : P.joint; ctx.beginPath(); ctx.arc(3.5, s * 16.5, 1, 0, TAU); ctx.fill();
    }
  } else {
    // F, "Dragoon": a narrow torso between two big launcher shoulders, like a boxer's guard; the cannons come out
    // from under the launchers; an armored dome head with a slit visor sits well forward between them
    hsArms(m, dn, P, -1);
    hsPack(dn, P, -20, 7.5);
    hsHull(P, dn, [[-14, -11], [6, -11], [11, -7], [11, 7], [6, 11], [-14, 11], [-16, 6], [-16, -6]]);
    if (plate && !dn) { ctx.fillStyle = 'rgba(64,70,42,.9)'; ctx.fillRect(-15, -5, 3, 10); }
    hsChevrons(-12.5, 3.6, dn);
    // the dome head
    const hg = ctx.createRadialGradient(6, -2.5, 1, 7, 0, 8.5);
    if (dn) { hg.addColorStop(0, '#2a2822'); hg.addColorStop(1, '#16150f'); } else { hg.addColorStop(0, P.hatch); hg.addColorStop(0.65, P.b); hg.addColorStop(1, P.c); }
    ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(8, 1.2, 8, 7.4, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = hg; ctx.beginPath(); ctx.ellipse(7, 0, 8, 7.4, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(12,14,6,.55)'; ctx.lineWidth = 0.9; ctx.stroke();
    ctx.strokeStyle = dn ? '#121313' : '#10130d'; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.ellipse(7, 0, 6.2, 5.8, 0, -0.95, 0.95); ctx.stroke();
    if (!dn) { ctx.strokeStyle = 'rgba(170,215,205,.45)'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.ellipse(7, 0, 6.2, 5.8, 0, -0.8, 0.8); ctx.stroke(); }
    ctx.fillStyle = dk(P.c, '#191814'); rrect(ctx, -2, -1.1, 10.5, 2.2, 1); ctx.fill();
    if (!dn) { ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(-1, -1.1, 8.5, 0.7); }
    ctx.strokeStyle = 'rgba(12,14,6,.45)'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(1, -7); ctx.quadraticCurveTo(-1.5, 0, 1, 7); ctx.stroke();
    // the launcher shoulders: deep boxes over the arm roots, two big rockets each
    for (const s of [-1, 1]) hsRack(dn, P, -15, s * 19.5, 27, 15, 2, loaded, { face: 5, nose: 4.4, stripe: s, ribs: true });
  }
  ctx.restore(); ctx.restore();
}
drawHussard = function (m, wreck) {
  if (HS_LOOK === 'V20') drawHussardV20(m, wreck);
  else if ('DEF'.includes(HS_LOOK)) drawHussardMore(m, wreck, HS_LOOK);
  else drawHussardLook(m, wreck, HS_LOOK);
};
