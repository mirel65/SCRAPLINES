// ================= missions =================
const MISSIONS = {};
const aOr = w => (/^[aeiou]/i.test(w) ? 'an ' : 'a ') + w;
const isFoe = e => e.team === 'n' && !e.dead && !e.flee && !e.fixed && !e.perch;
function sandbagCovers(B, R, angs) { R = R || 168; return (angs || [-90, -140, -40, 180, 0, 115]).map(deg => { const a = deg * Math.PI / 180; return { a, x: B.x + Math.cos(a) * R, y: B.y + Math.sin(a) * R, r: 40, R }; }); }
function drawSandbagArc(g, B, a, R0) {
  R0 = R0 || 182;
  for (let row = 0; row < 2; row++) {
    const R = R0 - row * 9, n = 8 - row, span = (0.52 - row * 0.06) * 182 / R0;
    for (let i = 0; i < n; i++) {
      const aa = a - span / 2 + span * (i / (n - 1));
      g.save(); g.translate(B.x + Math.cos(aa) * R, B.y + Math.sin(aa) * R); g.rotate(aa + Math.PI / 2);
      g.fillStyle = 'rgba(0,0,0,.35)'; rrect(g, -6, -2.5, 15, 9, 4); g.fill();
      g.fillStyle = row ? '#8a7853' : '#76664a'; rrect(g, -7.5, -4.5, 15, 9, 4); g.fill();
      g.strokeStyle = 'rgba(40,30,18,.55)'; g.lineWidth = 1; g.beginPath(); g.moveTo(-5.5, 0); g.lineTo(5.5, 0); g.stroke();
      g.restore();
    }
  }
}
function floodAt(g, x, y) {
  const gr = g.createRadialGradient(x, y, 2, x, y, 70); gr.addColorStop(0, 'rgba(230,220,180,.10)'); gr.addColorStop(1, 'rgba(230,220,180,0)');
  g.fillStyle = gr; g.beginPath(); g.arc(x, y, 70, 0, TAU); g.fill();
  g.fillStyle = '#2b2c28'; g.beginPath(); g.arc(x, y, 4, 0, TAU); g.fill(); g.fillStyle = '#d8d0a6'; g.beginPath(); g.arc(x, y, 1.8, 0, TAU); g.fill();
}
function drawBoulder(g, x, y, r, seed) {
  const rnd = mulberry32(seed || (x * 7 + y) | 0), pts = [];
  for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, rr0 = r * (0.78 + rnd() * 0.3); pts.push([x + Math.cos(a) * rr0, y + Math.sin(a) * rr0 * 0.86]); }
  g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); pts.forEach(([px, py], i) => i ? g.lineTo(px + 6, py + 8) : g.moveTo(px + 6, py + 8)); g.fill();
  g.fillStyle = '#4a4943'; g.beginPath(); pts.forEach(([px, py], i) => i ? g.lineTo(px, py) : g.moveTo(px, py)); g.closePath(); g.fill();
  g.fillStyle = 'rgba(255,255,255,.07)'; g.beginPath(); g.ellipse(x - r * 0.2, y - r * 0.25, r * 0.5, r * 0.3, -0.4, 0, TAU); g.fill();
  g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x - r * 0.4, y + r * 0.1); g.lineTo(x + r * 0.1, y - r * 0.05); g.lineTo(x + r * 0.3, y + r * 0.3); g.stroke();
}
function conveyor(g, ax, ay, bx, by) {
  const L = hyp(bx - ax, by - ay), a = Math.atan2(by - ay, bx - ax);
  g.save(); g.translate(ax, ay); g.rotate(a);
  g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(3, -3, L, 12);
  g.fillStyle = '#3a3b36'; g.fillRect(0, -6, L, 12); g.fillStyle = '#23241f'; g.fillRect(0, -3, L, 6);
  g.fillStyle = '#5a5c55'; for (let x = 4; x < L; x += 9) g.fillRect(x, -6, 2, 12);
  g.fillStyle = '#2b2c28'; for (let x = 16; x < L - 8; x += 40) { g.fillRect(x, -10, 3, 3); g.fillRect(x, 7, 3, 3); }
  g.restore();
}
function stockpile(g, x, y, r) {
  const gr = g.createRadialGradient(x - r * 0.25, y - r * 0.25, 2, x, y, r); gr.addColorStop(0, '#7d7690'); gr.addColorStop(0.7, '#5c566a'); gr.addColorStop(1, 'rgba(60,56,70,0)');
  g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(x + 5, y + 6, r, r * 0.8, 0, 0, TAU); g.fill();
  g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
}
function roofG(g, x, y, w, h, col, n, label) {
  g.fillStyle = 'rgba(0,0,0,.38)'; g.fillRect(x + 6, y + 8, w, h); g.fillStyle = col; g.fillRect(x, y, w, h);
  g.strokeStyle = 'rgba(0,0,0,.28)'; g.lineWidth = 1; for (let i = 1; i < n; i++) { g.beginPath(); g.moveTo(x + w * i / n, y); g.lineTo(x + w * i / n, y + h); g.stroke(); }
  g.strokeStyle = 'rgba(0,0,0,.45)'; g.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  if (label) { g.fillStyle = 'rgba(220,178,78,.55)'; g.font = '11px "Saira Stencil One", Impact, sans-serif'; g.textAlign = 'center'; g.fillText(label, x + w / 2, y + h / 2 + 4); }
}

// ---------- site kits ----------
const KIT_B = { x: 700, y: 860 };
const TURRET_SLOTS = [[0, -140], [-150, 40], [150, 40]];
function paintOutpost(g, B, o) {
  g.save(); g.translate(B.x, B.y);
  g.fillStyle = 'rgba(0,0,0,.35)'; rrect(g, -114, -95, 236, 200, 8); g.fill();
  g.fillStyle = o.ruins ? '#33342f' : '#3a3b36'; rrect(g, -118, -100, 236, 200, 8); g.fill();
  g.strokeStyle = 'rgba(0,0,0,.28)'; g.lineWidth = 1;
  for (let x = -78; x < 118; x += 40) { g.beginPath(); g.moveTo(x, -100); g.lineTo(x, 100); g.stroke(); }
  for (let y = -60; y < 100; y += 40) { g.beginPath(); g.moveTo(-118, y); g.lineTo(118, y); g.stroke(); }
  const rnd = mulberry32(17);
  for (let i = 0; i < 14; i++) { g.fillStyle = `rgba(12,10,8,${0.12 + rnd() * 0.2})`; g.beginPath(); g.ellipse(-100 + rnd() * 200, -85 + rnd() * 170, 6 + rnd() * 18, 4 + rnd() * 10, rnd() * 3, 0, TAU); g.fill(); }
  hazard(g, -110, -100, 220, 9); hazard(g, -110, 91, 220, 9);
  g.fillStyle = 'rgba(220,178,78,.5)'; g.font = '22px "Saira Stencil One", Impact, sans-serif'; g.textAlign = 'left'; g.fillText(o.tag, -108, -68);
  g.strokeStyle = '#4a4b45'; g.lineWidth = 5; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 30, 26); g.lineTo(s * 70, 52); g.stroke(); }
  g.restore();
  prop(g, 'tank', B.x - 82, B.y + 60, { r: 17 }); prop(g, 'tank', B.x + 82, B.y + 60, { r: 17 });
  for (const [x, y] of [[96, -78], [84, -64], [-98, 30]]) prop(g, 'crate', B.x + x, B.y + y);
  for (const [x, y, a] of [[-215, 70, 0.2], [-200, 120, 0.1], [210, 100, -0.2]]) { g.save(); g.translate(B.x + x, B.y + y); g.rotate(a); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(-20, -11, 44, 26); g.fillStyle = o.ruins ? '#33342a' : '#4b4d38'; g.fillRect(-22, -13, 44, 26); g.restore(); }
  if (o.lv >= 2) {
    for (const dy of [-80, -42]) prop(g, 'tank', B.x - 172, B.y + dy, { r: 12 });
    g.strokeStyle = '#2b2c28'; g.lineWidth = 3; g.beginPath(); g.moveTo(B.x - 160, B.y - 60); g.lineTo(B.x - 40, B.y - 20); g.stroke();
    g.fillStyle = '#3a3b36'; g.fillRect(B.x - 200, B.y - 104, 22, 70);
  }
}
function drawDerrick(x, y) {
  ctx.save(); ctx.translate(x, y);
  ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 3; ctx.strokeRect(-26, -22, 56, 56);
  ctx.strokeStyle = '#8a6a2a'; ctx.lineWidth = 2.4;
  for (const [cx, cy] of [[-30, -30], [30, -30], [-30, 30], [30, 30]]) { ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx * 0.25, cy * 0.25); ctx.stroke(); }
  ctx.lineWidth = 1.2; ctx.strokeRect(-30, -30, 60, 60); ctx.strokeRect(-19, -19, 38, 38);
  ctx.beginPath(); ctx.moveTo(-30, -30); ctx.lineTo(-19, -19); ctx.moveTo(30, -30); ctx.lineTo(19, -19); ctx.moveTo(-30, 30); ctx.lineTo(-19, 19); ctx.moveTo(30, 30); ctx.lineTo(19, 19);
  ctx.moveTo(-30, -30); ctx.lineTo(30, 30); ctx.moveTo(30, -30); ctx.lineTo(-30, 30); ctx.stroke();
  ctx.fillStyle = '#3c3d38'; ctx.fillRect(-8, -8, 16, 16); ctx.fillStyle = '#c87430'; ctx.fillRect(-3, -3, 6, 6);
  ctx.restore();
}
function drawExcavator(x, y, sw, dead) {
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.beginPath(); ctx.ellipse(6, 8, 36, 28, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = dead ? '#1a1a17' : '#2a2a26'; rrect(ctx, -28, -26, 56, 12, 3); ctx.fill(); rrect(ctx, -28, 14, 56, 12, 3); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,.45)'; ctx.lineWidth = 1; for (let k = -24; k < 28; k += 6) { ctx.beginPath(); ctx.moveTo(k, -26); ctx.lineTo(k, -14); ctx.moveTo(k, 14); ctx.lineTo(k, 26); ctx.stroke(); }
  ctx.rotate(sw);
  ctx.fillStyle = dead ? '#3a2e1c' : '#b8862a'; rrect(ctx, -22, -17, 38, 34, 4); ctx.fill();
  ctx.fillStyle = dead ? '#2a2016' : '#8f6a22'; ctx.fillRect(-22, -17, 11, 34);
  ctx.fillStyle = '#1d2224'; rrect(ctx, 4, -15, 11, 12, 2); ctx.fill();
  ctx.lineCap = 'round'; ctx.strokeStyle = dead ? '#3a2e1c' : '#a87a24'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(14, 5); ctx.lineTo(50, 7); ctx.stroke();
  ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(50, 7); ctx.lineTo(64, 2); ctx.stroke(); ctx.lineCap = 'butt';
  ctx.fillStyle = dead ? '#1f1f1c' : '#3c3d38'; rrect(ctx, 62, -6, 12, 15, 2); ctx.fill();
  ctx.fillStyle = '#6a6c63'; for (let k = 0; k < 4; k++) ctx.fillRect(73, -5 + k * 3.6, 3, 2);
  if (!dead) { ctx.fillStyle = 'rgba(220,178,78,.45)'; ctx.font = '7px "Saira Stencil One", Impact, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('SCRAPLINE', -3, 3); }
  ctx.restore();
}
function drawDredge(x, y, a, t, dead) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(a);
  if (!dead) for (let k = 0; k < 3; k++) { const r = 44 + ((t * 12 + k * 14) % 42); ctx.strokeStyle = `rgba(150,170,160,${(1 - (r - 44) / 42) * 0.22})`; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.ellipse(6, 0, r, r * 0.6, 0, 0, TAU); ctx.stroke(); }
  ctx.fillStyle = 'rgba(0,0,0,.35)'; rrect(ctx, -34, -20, 78, 48, 5); ctx.fill();
  ctx.fillStyle = dead ? '#262722' : '#4c4f48'; rrect(ctx, -40, -25, 76, 50, 6); ctx.fill();
  hazard(ctx, -40, -25, 76, 4); hazard(ctx, -40, 21, 76, 4);
  ctx.fillStyle = dead ? '#1d1e1b' : '#6d6e66'; ctx.fillRect(-30, -15, 24, 22); ctx.fillStyle = '#1d2224'; ctx.fillRect(-27, -12, 18, 6);
  ctx.strokeStyle = dead ? '#3a2e1c' : '#7d6a2c'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(30, -9); ctx.lineTo(74, -4); ctx.moveTo(30, 9); ctx.lineTo(74, 4); ctx.stroke();
  ctx.save(); ctx.translate(78, 0); ctx.rotate(dead ? 0 : t * 4); ctx.fillStyle = '#3c3d38'; ctx.beginPath(); ctx.arc(0, 0, 8, 0, TAU); ctx.fill(); ctx.fillStyle = '#6a6c63'; for (let k = 0; k < 6; k++) { ctx.rotate(TAU / 6); ctx.fillRect(6, -1.5, 5, 3); } ctx.restore();
  ctx.fillStyle = '#2b2c28'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(-38, s * 18, 4.5, 0, TAU); ctx.fill(); }
  ctx.restore();
}
function drawHeadframe(x, y, t, lv, dead) {
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.fillRect(-22, -20, 58, 58);
  ctx.fillStyle = dead ? '#1d1d1a' : '#4a4c45'; ctx.fillRect(-28, -28, 56, 56);
  ctx.fillStyle = '#0e0e0d'; ctx.fillRect(-11, -11, 22, 22);
  ctx.strokeStyle = dead ? '#3a2a18' : '#8a5a26'; ctx.lineWidth = 4.5;
  for (const [cx, cy] of [[-26, -26], [26, -26], [-26, 26], [26, 26]]) { ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx * 0.2, cy * 0.2 - 4); ctx.stroke(); }
  ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(0, -4); ctx.lineTo(42, 40); ctx.moveTo(8, -4); ctx.lineTo(48, 32); ctx.stroke();
  const wheel = (wx, wy, r) => { ctx.save(); ctx.translate(wx, wy); ctx.rotate(dead ? 0.4 : t * 2.2); ctx.strokeStyle = dead ? '#2a2a26' : '#c9c2ad'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke(); ctx.lineWidth = 1.2; for (let k = 0; k < 4; k++) { ctx.rotate(Math.PI / 4); ctx.beginPath(); ctx.moveTo(-r, 0); ctx.lineTo(r, 0); ctx.stroke(); } ctx.restore(); };
  wheel(0, -6, 11); if (lv >= 3) wheel(0, 12, 9);
  ctx.strokeStyle = 'rgba(200,200,190,.4)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(44, 38); ctx.stroke();
  ctx.restore();
}
// ---------- starglass ----------
function paintOutcrop(g, x, y, s, o) {
  o = o || {};
  const rnd = mulberry32(o.seed || 314);
  g.save(); g.translate(x, y); g.scale(s, s);
  const gr = g.createRadialGradient(0, 0, 10, 0, 0, 175); gr.addColorStop(0, 'rgba(150,210,198,.2)'); gr.addColorStop(0.5, 'rgba(150,210,198,.07)'); gr.addColorStop(1, 'rgba(150,210,198,0)'); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 175, 0, TAU); g.fill();
  const mound = []; for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, r = 62 + rnd() * 18; mound.push([Math.cos(a) * r * 1.15, Math.sin(a) * r * 0.9]); }
  const poly = (pts, dx, dy) => { g.beginPath(); pts.forEach(([px, py], i) => i ? g.lineTo(px + dx, py + dy) : g.moveTo(px + dx, py + dy)); g.closePath(); };
  g.fillStyle = 'rgba(0,0,0,.38)'; poly(mound, 9, 11); g.fill();
  g.fillStyle = '#3d3c36'; poly(mound, 0, 0); g.fill();
  g.fillStyle = 'rgba(255,255,255,.05)'; g.beginPath(); g.ellipse(-16, -16, 46, 26, 0.3, 0, TAU); g.fill();
  for (let i = 0; i < 40; i++) { const a = rnd() * TAU, d = 70 + rnd() * 60; g.fillStyle = `rgba(170,220,208,${0.18 + rnd() * 0.3})`; g.fillRect(Math.cos(a) * d * 1.1, Math.sin(a) * d * 0.85, 1.5 + rnd() * 2, 1.5 + rnd() * 2); }
  const prism = (a, d, L, w, cut) => {
    g.save(); g.rotate(a); g.translate(d, 0);
    const tipL = cut ? L : L + w * 0.55;
    const out = [[0, -w / 2], [L, -w / 2], [tipL, 0], [L, w / 2], [0, w / 2], [-w * 0.25, 0]];
    g.fillStyle = 'rgba(0,0,0,.34)'; poly(out, 6, 8); g.fill();
    g.fillStyle = '#34504d'; poly(out, 0, 0); g.fill();
    g.fillStyle = '#5c8781'; g.beginPath(); g.moveTo(-w * 0.25, 0); g.lineTo(0, -w / 2); g.lineTo(L, -w / 2); g.lineTo(tipL, 0); g.closePath(); g.fill();
    g.fillStyle = 'rgba(178,222,212,.55)'; g.beginPath(); g.moveTo(0, -w / 2); g.lineTo(L, -w / 2); g.lineTo(L, -w / 2 + w * 0.18); g.lineTo(0, -w / 2 + w * 0.18); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(214,240,232,.5)'; g.lineWidth = 0.9; g.beginPath(); g.moveTo(0, 0); g.lineTo(tipL, 0); g.stroke();
    if (cut) { g.fillStyle = '#aed6cc'; g.fillRect(L - 3, -w / 2, 3.5, w); g.fillStyle = 'rgba(236,252,247,.75)'; g.fillRect(L - 2, -w / 4, 2, w / 2); }
    else { g.fillStyle = '#d8f0ea'; g.beginPath(); g.moveTo(L, -w * 0.12); g.lineTo(tipL, 0); g.lineTo(L, w * 0.12); g.closePath(); g.fill(); }
    g.restore();
  };
  const list = [];
  for (let i = 0; i < 26; i++) { const a = rnd() * TAU, big = i < 9; list.push({ a, d: big ? rnd() * 12 : 14 + rnd() * 34, L: big ? 46 + rnd() * 34 : 14 + rnd() * 24, w: big ? 13 + rnd() * 7 : 6 + rnd() * 6, cut: o.mined && rnd() < 0.42 }); }
  list.sort((p, q) => q.d - p.d || q.L - p.L);
  for (const p of list) prism(p.a, p.d, p.cut ? p.L * 0.6 : p.L, p.w, p.cut);
  for (let i = 0; i < 7; i++) {
    const a = rnd() * TAU, d = rnd() * 22, r = 6 + rnd() * 6, cx = Math.cos(a) * d, cy = Math.sin(a) * d;
    const hex = (k, dx, dy) => { g.beginPath(); for (let n = 0; n < 6; n++) { const aa = n / 6 * TAU + 0.3; g.lineTo(cx + dx + Math.cos(aa) * r * k, cy + dy + Math.sin(aa) * r * k); } g.closePath(); };
    g.fillStyle = 'rgba(0,0,0,.3)'; hex(1, 4, 5); g.fill();
    g.fillStyle = '#4d7672'; hex(1, 0, 0); g.fill();
    g.fillStyle = '#a5cfc5'; hex(0.62, 0, 0); g.fill();
    g.fillStyle = '#e4f6f1'; hex(0.25, 0, 0); g.fill();
  }
  if (o.shrine) {
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + 0.2, sx = Math.cos(a) * 104, sy = Math.sin(a) * 82; g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(sx - 3, sy - 1, 10, 10); g.fillStyle = '#5a5850'; g.fillRect(sx - 5, sy - 4, 10, 10); g.fillStyle = 'rgba(200,190,160,.5)'; g.fillRect(sx - 3, sy - 2, 2, 2); }
    g.strokeStyle = 'rgba(200,190,160,.18)'; g.lineWidth = 1.5; g.setLineDash([3, 5]); g.beginPath(); g.ellipse(0, 0, 104, 82, 0, 0, TAU); g.stroke(); g.setLineDash([]);
    for (let i = 0; i < 9; i++) { const a = rnd() * TAU, d = 84 + rnd() * 10; g.fillStyle = '#6a4a2c'; g.beginPath(); g.arc(Math.cos(a) * d, Math.sin(a) * d * 0.8, 2.4, 0, TAU); g.fill(); }
  }
  g.restore();
}
function glassCrate(g, x, y) { drawCrate(g, x, y); g.fillStyle = '#8fbcb2'; g.fillRect(x - 6.5, y - 1, 13, 2); }
function drawGlassRig(x, y, t, lv, dead) {
  ctx.save(); ctx.translate(x, y);
  const gantry = (horiz, k) => {
    ctx.save(); if (!horiz) ctx.rotate(Math.PI / 2);
    const px = dead ? -40 : Math.sin(t * 0.32 + k) * 92;
    ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(px - 2, -52, 16, 108);
    ctx.fillStyle = dead ? '#3a2e1c' : '#9a7430'; ctx.fillRect(px - 6, -54, 12, 108);
    hazard(ctx, px - 6, -54, 12, 6); hazard(ctx, px - 6, 48, 12, 6);
    const cy = dead ? 0 : Math.sin(t * 0.9 + k * 2) * 22;
    ctx.fillStyle = dead ? '#262722' : '#4c4f48'; rrect(ctx, px - 13, cy - 13, 26, 26, 4); ctx.fill();
    ctx.save(); ctx.translate(px + 15, cy); ctx.rotate(dead ? 0 : t * 9);
    ctx.fillStyle = '#6a6c63'; ctx.beginPath(); ctx.arc(0, 0, 9, 0, TAU); ctx.fill(); ctx.fillStyle = '#2b2c28'; ctx.beginPath(); ctx.arc(0, 0, 3, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#a3a59c'; ctx.lineWidth = 1.2; for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 9, Math.sin(a) * 9); ctx.lineTo(Math.cos(a + 0.25) * 11, Math.sin(a + 0.25) * 11); ctx.stroke(); }
    ctx.restore();
    if (!dead) { for (let i = 0; i < 5; i++) { const a = t * 3 + i * 1.7, r = 4 + ((t * 30 + i * 9) % 14); ctx.fillStyle = `rgba(200,236,228,${0.16 * (1 - r / 18)})`; ctx.beginPath(); ctx.arc(px + 22 + Math.cos(a) * r * 0.6, cy + Math.sin(a) * r * 0.8, 2 + r * 0.18, 0, TAU); ctx.fill(); } }
    ctx.restore();
  };
  gantry(true, 0); if (lv >= 2) gantry(false, 2.1);
  if (lv >= 3) {
    ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(-16, -12, 38, 38);
    ctx.strokeStyle = dead ? '#3a2a18' : '#8a6a2a'; ctx.lineWidth = 2.4;
    for (const [cx, cy] of [[-18, -18], [18, -18], [-18, 18], [18, 18]]) { ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx * 0.3, cy * 0.3); ctx.stroke(); }
    ctx.lineWidth = 1.2; ctx.strokeRect(-18, -18, 36, 36); ctx.beginPath(); ctx.moveTo(-18, -18); ctx.lineTo(18, 18); ctx.moveTo(18, -18); ctx.lineTo(-18, 18); ctx.stroke();
    ctx.save(); ctx.rotate(dead ? 0 : t * 1.6); ctx.fillStyle = '#3c3d38'; ctx.fillRect(-7, -7, 14, 14); ctx.fillStyle = '#8fbcb2'; ctx.fillRect(-3, -3, 6, 6); ctx.restore();
  }
  ctx.restore();
}
const CUT_ROCKS = [[420, 600, 34], [980, 560, 30], [1090, 1070, 36], [320, 1080, 30], [560, 380, 26], [880, 330, 28], [1190, 760, 26], [240, 700, 26], [1010, 860, 22], [380, 860, 20]];
const DREDGE_RIVER = [[-40, 1190], [260, 1130], [520, 1080], [700, 1060], [900, 1050], [1150, 980], [1440, 960]];
function cliffEdgeY(x) { return 520 + Math.sin(x * 0.013) * 14 + Math.sin(x * 0.041) * 7; }
const SITE_KITS = {
  drill: {
    struct: { dx: 0, dy: 0, r: 40, hp: 2000 }, turrets: TURRET_SLOTS, sbR: 168, floods: [[-128, -110], [128, -110], [-128, 110], [128, 110]], dirs: ['N', 'W', 'E', 'S'],
    paint(g, B, st, ruins, site) { paintOutpost(g, B, { tag: site.tag, ruins, lv: ruins ? 1 : st.drill }); },
    draw(e) { drawRig(e); if (e.lv >= 3) drawDerrick(e.x, e.y); },
  },
  cut: {
    struct: { dx: -30, dy: 20, r: 34, hp: 2000 }, turrets: [[0, -175], [-220, -20], [220, -40]], sbR: 190, floods: [[-175, -140], [175, -140], [-175, 140], [175, 140]], dirs: ['N', 'W', 'E', 'S'],
    terrain(spec) { spec.obst.push(...CUT_ROCKS.map(([x, y, r]) => [x, y, r * 0.85])); spec.block.push(...CUT_ROCKS.map(([x, y, r]) => [x, y, r * 0.7])); spec.treeN = 140; spec.clear[0][3] = 'quarry'; },
    paint(g, B, st, ruins) {
      for (const [x, y, r] of CUT_ROCKS) drawBoulder(g, x, y, r);
      for (let i = 0; i < 4; i++) { const w = 320 - i * 60, h = 236 - i * 46; g.fillStyle = ['#4a4840', '#433f37', '#3b372f', '#33302a'][i]; rrect(g, B.x - w / 2, B.y - h / 2 + 14, w, h, 30 - i * 5); g.fill(); g.strokeStyle = 'rgba(160,150,128,.22)'; g.lineWidth = 2; g.stroke(); }
      g.lineCap = 'round'; g.strokeStyle = ruins ? '#3e3a48' : '#625b72'; g.lineWidth = 4;
      for (const k of [-1, 1]) { g.beginPath(); g.moveTo(B.x - 60, B.y + 20 + k * 18); g.quadraticCurveTo(B.x, B.y + k * 30, B.x + 70, B.y + 30 + k * 12); g.stroke(); }
      g.fillStyle = '#7e778d'; for (let i = 0; i < 18; i++) { const x = B.x - 60 + i * 7.5, y = B.y + 20 + Math.sin(i) * 14; g.beginPath(); g.moveTo(x - 2.5, y + 2); g.lineTo(x, y - 4); g.lineTo(x + 2.5, y + 2); g.fill(); }
      g.strokeStyle = 'rgba(120,108,86,.4)'; g.lineWidth = 24; g.beginPath(); g.moveTo(B.x + 70, B.y + 70); g.lineTo(B.x + 175, B.y + 125); g.stroke(); g.lineCap = 'butt';
      conveyor(g, B.x + 40, B.y - 30, B.x + 205, B.y + 105);
      g.fillStyle = '#3a3b36'; g.fillRect(B.x + 196, B.y + 96, 34, 30); g.fillStyle = '#1b1c19'; g.fillRect(B.x + 203, B.y + 103, 20, 16);
      stockpile(g, B.x + 250, B.y + 55, 30);
      if (st.drill >= 2) { conveyor(g, B.x - 90, B.y - 10, B.x - 240, B.y + 100); stockpile(g, B.x - 262, B.y + 52, 28); }
    },
    draw(e) { const sw = e.dead ? 0.6 : Math.sin(G ? G.t * 0.45 : 0.4) * 0.9 - 0.3; drawExcavator(e.x, e.y, sw, e.dead); if (e.lv >= 3) drawExcavator(e.x + 110, e.y - 50, e.dead ? -2 : Math.sin((G ? G.t : 0) * 0.37 + 2) * 0.8 + 2.6, e.dead); },
  },
  dredge: {
    struct: { dx: 190, dy: 186, r: 36, hp: 1900 }, hold: [110, 30], mech: [70, 95], turrets: [[-210, -150], [125, 108], [-235, 85]], sbR: 205, sbAngs: [-90, -140, -40, 180, 0], floods: [[-215, -175], [215, -175], [-130, 110], [100, 105]], dirs: ['N', 'W', 'E', 'S'],
    terrain(spec) { spec.streams.push({ pts: DREDGE_RIVER, w: 150, fords: [[470, 1090]], bridges: [[697, 1060]] }); spec.brushF.push([400, 1170, 46], [1000, 1080, 46], [260, 1060, 40]); },
    paint(g, B, st, ruins) {
      const ponds = [[-150, -55], [-5, -85], [140, -55]]; if (st.drill >= 2) ponds.push([-160, 50]);
      for (const [dx, dy] of ponds) {
        const x = B.x + dx, y = B.y + dy;
        g.fillStyle = 'rgba(0,0,0,.3)'; rrect(g, x - 50, y - 34, 108, 76, 10); g.fill();
        g.fillStyle = '#5a4e3a'; rrect(g, x - 56, y - 40, 112, 80, 12); g.fill();
        g.fillStyle = ruins ? '#262219' : '#3a3628'; rrect(g, x - 46, y - 30, 92, 60, 9); g.fill();
        g.strokeStyle = 'rgba(150,160,140,.12)'; g.lineWidth = 1; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(x - 30 + k * 8, y - 12 + k * 7); g.lineTo(x + 10 + k * 8, y - 12 + k * 7); g.stroke(); }
      }
      g.strokeStyle = '#4a3e2c'; g.lineWidth = 7; g.beginPath(); g.moveTo(B.x - 205, B.y - 55); for (let k = 0; k < 6; k++) g.lineTo(B.x - 230 - (k % 2) * 18, B.y - 20 + k * 22); g.stroke();
      roofG(g, B.x - 10, B.y + 26, 64, 44, ruins ? '#33342e' : '#55574d', 5, 'PUMP');
      const D = { x: B.x + 190, y: B.y + 186 };
      g.strokeStyle = '#2b2c28'; g.lineWidth = 6; g.setLineDash([16, 4]); g.beginPath(); g.moveTo(D.x - 40, D.y - 4); g.quadraticCurveTo(B.x + 110, B.y + 120, B.x + 54, B.y + 50); g.stroke(); g.setLineDash([]);
      g.fillStyle = '#c87430'; for (let k = 0; k < 4; k++) { g.beginPath(); g.arc(D.x - 50 - k * 22, D.y - 10 - k * 14, 3, 0, TAU); g.fill(); }
      g.fillStyle = '#4f4231'; g.save(); g.translate(B.x + 90, B.y + 170); g.rotate(-0.3); g.fillRect(-10, -40, 20, 70); g.strokeStyle = 'rgba(30,22,14,.7)'; g.lineWidth = 1; for (let y = -38; y < 30; y += 6) { g.beginPath(); g.moveTo(-10, y); g.lineTo(10, y); g.stroke(); } g.restore();
      for (const [x, y, a] of [[B.x - 280, B.y + 210, 0.3], [B.x + 330, B.y + 150, -0.2]]) { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = '#3e3022'; g.beginPath(); g.ellipse(0, 0, 22, 6, 0, 0, TAU); g.fill(); g.restore(); }
    },
    draw(e) { const a = -0.15; drawDredge(e.x, e.y, a, G ? G.t : 0, e.dead); if (e.lv >= 3) drawDredge(e.x - 330, e.y + 40, a + 0.1, (G ? G.t : 0) + 1.3, e.dead); },
  },
  mine: {
    struct: { dx: -150, dy: -165, r: 38, hp: 2100 }, turrets: [[-245, 40], [245, 0], [0, 175]], sbR: 195, sbAngs: [-140, -40, 180, 0, 115], floods: [[-195, -140], [195, -140], [-195, 140], [195, 140]], dirs: ['W', 'E', 'S'],
    terrain(spec) {
      spec.noTree = (x, y, r) => y - r < cliffEdgeY(x) + 30;
      spec.trails = spec.trails.slice(1);
      for (let x = 20; x < 1400; x += 64) for (let y = 40; y < 500; y += 70) if (y < cliffEdgeY(x) - 30 && Math.abs(x - 700) > 40) spec.obst.push([x, y, 42]);
      spec.obst.push([630, 500, 30], [770, 500, 30]);
    },
    paint(g, B, st, ruins) { paintCliff(g, 700, ruins); paintMineYard(g, B, st, ruins); },
    draw(e) {
      drawHeadframe(e.x, e.y, G ? G.t : 0, e.lv, e.dead);
      if (!e.dead && G) { const k = (Math.sin(G.t * 0.25) + 1) / 2, x = 700 + (740 - 700) * k, y = 545 + (800 - 545) * k; ctx.save(); ctx.translate(x, y); ctx.rotate(Math.atan2(255, 40)); ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(-7, -9, 18, 20); ctx.fillStyle = '#5a4630'; ctx.fillRect(-9, -11, 18, 20); ctx.fillStyle = '#6d6580'; ctx.fillRect(-6, -8, 12, 14); ctx.restore(); }
      if (e.lv >= 3) { const fx0 = KIT_B.x + 175, fy0 = KIT_B.y - 175; ctx.fillStyle = '#4a4c45'; ctx.fillRect(fx0 - 22, fy0 - 22, 44, 44); ctx.save(); ctx.translate(fx0, fy0); ctx.rotate(e.dead ? 0 : (G ? G.t * 6 : 0)); ctx.fillStyle = '#2b2c28'; ctx.beginPath(); ctx.arc(0, 0, 17, 0, TAU); ctx.fill(); ctx.fillStyle = '#6a6c63'; for (let k = 0; k < 5; k++) { ctx.rotate(TAU / 5); ctx.beginPath(); ctx.ellipse(8, 0, 8, 3, 0, 0, TAU); ctx.fill(); } ctx.restore(); }
    },
  },
  glass: {
    struct: { dx: 0, dy: -10, r: 46, hp: 2600 }, turrets: [[0, -205], [-205, 95], [205, 95]], sbR: 170, floods: [[-170, -150], [170, -150], [-170, 150], [170, 150]], dirs: ['N', 'W', 'E', 'S'], always: 'palisade',
    terrain(spec) { spec.clear[0] = [KIT_B.x, KIT_B.y, 400, 'camp']; spec.treeN = 165; },
    paint(g, B, st, ruins, site) {
      paintRise(g, B, 300);
      for (const [dx, dy] of [[-205, -125], [-232, 30], [188, -158], [236, 22], [-118, 196], [128, 204], [-40, -220]]) {
        const x = B.x + dx, y = B.y + dy; g.fillStyle = 'rgba(14,12,9,.5)'; g.beginPath(); g.arc(x, y, 20, 0, TAU); g.fill();
        g.strokeStyle = '#3a2f20'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, 15, 0.4, 5.2); g.stroke(); g.fillStyle = '#4a4943'; for (let k = 0; k < 4; k++) g.fillRect(x - 8 + k * 5, y - 2 + (k % 2) * 4, 4, 3);
      }
      const P = { x: B.x, y: B.y - 10 };
      for (let i = 0; i < 3; i++) { const w = 330 - i * 66, h = 250 - i * 52; g.fillStyle = ['#46433a', '#3f3c34', '#37342e'][i]; rrect(g, P.x - w / 2, P.y - h / 2, w, h, 44 - i * 9); g.fill(); g.strokeStyle = 'rgba(170,160,135,.2)'; g.lineWidth = 2; g.stroke(); }
      g.fillStyle = '#433f36'; g.beginPath(); g.moveTo(P.x + 40, P.y + 70); g.lineTo(P.x + 92, P.y + 70); g.lineTo(P.x + 120, P.y + 160); g.lineTo(P.x + 72, P.y + 160); g.closePath(); g.fill();
      paintOutcrop(g, P.x, P.y, 1.08, { mined: !ruins, seed: 6613 });
      const rails = (horiz) => { g.save(); g.translate(P.x, P.y); if (!horiz) g.rotate(Math.PI / 2); g.fillStyle = '#2b2c28'; for (const s of [-1, 1]) { g.fillRect(-150, s * 46 - 3, 300, 6); g.fillStyle = '#6a6c63'; g.fillRect(-150, s * 46 - 1.5, 300, 3); g.fillStyle = '#2b2c28'; } g.fillStyle = '#4a4c45'; for (const x of [-158, 150]) for (const s of [-1, 1]) g.fillRect(x, s * 46 - 7, 10, 14); g.restore(); };
      rails(true); if (st.drill >= 2) rails(false);
      roofG(g, B.x + 112, B.y + 92, 74, 48, ruins ? '#33342e' : '#55574d', 6, 'SORTING');
      for (const [dx, dy] of [[94, 160], [110, 162], [126, 160], [102, 176], [118, 176], [200, 110], [200, 126]]) prop(g, 'glass', B.x + dx, B.y + dy);
      g.fillStyle = ruins ? '#262722' : '#4a4c45'; g.fillRect(B.x - 196, B.y + 70, 40, 30); prop(g, 'tank', B.x - 140, B.y + 88, { r: 13 });
      g.strokeStyle = '#1f201c'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(B.x - 160, B.y + 80); g.quadraticCurveTo(B.x - 120, B.y + 30, P.x - 150, P.y + 40); g.stroke();
      if (st.drill >= 2) for (const [dx, dy] of [[-120, -140], [-104, -140], [-112, -126]]) prop(g, 'glass', B.x + dx, B.y + dy);
      g.fillStyle = 'rgba(220,178,78,.42)'; g.font = '17px "Saira Stencil One", Impact, sans-serif'; g.textAlign = 'left'; g.fillText(site ? site.tag : 'THORNBACK', P.x - 152, P.y - 96);   // V24: Glassfall used to say THORNBACK too
    },
    draw(e) { drawGlassRig(e.x, e.y, G ? G.t : 0, e.lv, e.dead); },
  },
};
function paintRise(g, B, R) {
  const gr = g.createRadialGradient(B.x, B.y, R * 0.3, B.x, B.y, R + 120); gr.addColorStop(0, 'rgba(74,70,56,.55)'); gr.addColorStop(0.75, 'rgba(66,62,50,.35)'); gr.addColorStop(1, 'rgba(66,62,50,0)');
  g.fillStyle = gr; g.beginPath(); g.arc(B.x, B.y, R + 120, 0, TAU); g.fill();
  g.strokeStyle = 'rgba(20,18,14,.35)'; g.lineWidth = 1.4; const rnd = mulberry32(99);
  for (let i = 0; i < 160; i++) { const a = rnd() * TAU, r0 = R + 40 + rnd() * 50; g.beginPath(); g.moveTo(B.x + Math.cos(a) * r0, B.y + Math.sin(a) * r0); g.lineTo(B.x + Math.cos(a) * (r0 + 10 + rnd() * 8), B.y + Math.sin(a) * (r0 + 10 + rnd() * 8)); g.stroke(); }
}
function paintCliff(g, px, ruins) {
  g.fillStyle = '#24211c'; g.beginPath(); g.moveTo(0, 0);
  for (let x = 0; x <= 1400; x += 20) g.lineTo(x, cliffEdgeY(x)); g.lineTo(1400, 0); g.closePath(); g.fill();
  const rnd = mulberry32(5150);
  for (let i = 0; i < 900; i++) { const x = rnd() * 1400, y = rnd() * cliffEdgeY(x); g.fillStyle = ['#2c2822', '#1c1915', '#332e26'][i % 3]; g.beginPath(); g.ellipse(x, y, 4 + rnd() * 22, 3 + rnd() * 12, rnd() * 3, 0, TAU); g.fill(); }
  g.strokeStyle = 'rgba(170,158,130,.28)'; g.lineWidth = 3; g.beginPath(); for (let x = 0; x <= 1400; x += 20) x ? g.lineTo(x, cliffEdgeY(x) - 2) : g.moveTo(x, cliffEdgeY(x) - 2); g.stroke();
  g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); for (let x = 0; x <= 1400; x += 20) x ? g.lineTo(x, cliffEdgeY(x) + 12) : g.moveTo(x, cliffEdgeY(x) + 12); for (let x = 1400; x >= 0; x -= 20) g.lineTo(x, cliffEdgeY(x)); g.fill();
  const py = cliffEdgeY(px);
  g.fillStyle = '#080706'; g.beginPath(); g.ellipse(px, py - 6, 36, 22, 0, Math.PI, TAU); g.lineTo(px + 36, py + 4); g.lineTo(px - 36, py + 4); g.fill();
  g.fillStyle = ruins ? '#2e2416' : '#5a4630'; g.fillRect(px - 42, py - 30, 8, 36); g.fillRect(px + 34, py - 30, 8, 36); g.fillRect(px - 44, py - 34, 88, 9);
  g.fillStyle = 'rgba(220,178,78,.4)'; g.font = '10px "Saira Stencil One", Impact, sans-serif'; g.textAlign = 'center'; g.fillText('ADIT 3', px, py - 27);
}
function paintMineYard(g, B, st, ruins) {
  const py = cliffEdgeY(700);
  g.fillStyle = '#2a2016'; for (let y = py; y < B.y - 40; y += 11) { const k = (y - py) / (B.y - 40 - py), x = 700 + 40 * k; g.fillRect(x - 13, y, 26, 3.5); }
  g.strokeStyle = '#6d6a62'; g.lineWidth = 2; for (const s of [-8, 8]) { g.beginPath(); g.moveTo(700 + s, py); g.lineTo(740 + s, B.y - 40); g.stroke(); }
  for (let i = 0; i < 3; i++) { const w = 220 - i * 50, h = 150 - i * 34; g.fillStyle = ['rgba(60,58,50,.6)', 'rgba(54,51,44,.7)', 'rgba(48,45,39,.8)'][i]; rrect(g, B.x - w / 2, B.y + 60 - h / 2, w, h, 20); g.fill(); }
  for (let k = 0; k < (st.drill >= 2 ? 2 : 1); k++) { const x = B.x + 30 + k * 70, y = B.y - 70; g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x + 4, y + 5, 54, 40); g.fillStyle = ruins ? '#33342e' : '#5a4e3a'; g.fillRect(x, y, 54, 40); g.fillStyle = '#6d6580'; g.fillRect(x + 6, y + 6, 42, 28); g.strokeStyle = '#2b2c28'; g.lineWidth = 2; g.strokeRect(x, y, 54, 40); }
  roofG(g, B.x - 110, B.y - 140, 70, 48, ruins ? '#33342e' : '#575a4c', 6, 'HOIST');
  if (st.drill >= 2) { roofG(g, B.x + 130, B.y - 120, 60, 40, ruins ? '#33342e' : '#4f5144', 5, 'AIR'); prop(g, 'tank', B.x + 205, B.y - 95, { r: 12 }); }
  for (const [x, y] of [[B.x + 140, B.y - 40], [B.x + 152, B.y - 28], [B.x - 220, B.y + 30]]) prop(g, 'crate', x, y);
}
function kitCovers(K, B) { return sandbagCovers(B, K.sbR, K.sbAngs); }
// V25: the map, the fence and the installation come from the site's own layout (siteLay, p25_0_sites.js)
function siteSpec(site, st, mode) {
  const L = siteLay(site), ruins = mode === 'ruins', lv = ruins ? 1 : st.drill || 1, sst = Object.assign({}, st, { drill: lv });
  const spec = { w: L.w, h: L.h, seed: L.seed, treeN: L.treeN, brushN: L.brushN, clear: [], roads: [], trails: [], brushF: [], obst: [], block: [], covers: [], streams: [] };
  if (ruins) { const R = L.retake; spec.clear.push([R.dz.x, R.dz.y, 150, 'soil']); spec.obst.push([R.lander.x, R.lander.y, 50]); spec.block.push([R.lander.x, R.lander.y, 40]); }
  const n0 = spec.obst.length;
  L.base(spec, mode, sst);
  if (!['r9', 'gw', 'cr'].includes(site.id) && L.fence) saPlug(spec, L.fence, n0);
  // V28: the floodlight poles, the turrets and the installation are placed later (by the props and buildSite), so plug
  // the slots between them and the buildings or the wire here too (a pairwise pass, cheap: no triangle fill)
  if (mode !== 'ruins' && L.fence) {
    const items = [];
    if (st.floods) for (const [x, y] of L.floods) items.push([x, y, 6]);
    const TP = siteTurretPos(L, st, false); for (let i = 0; i < Math.min(TP.length, 1 + (st.turrets || 0)); i++) items.push([TP[i].x, TP[i].y, 13]);
    items.push([L.struct.x, L.struct.y, L.struct.r]);
    plugExtra(spec, L.fence, items);
  }
  const sb = !ruins && st.sandbags, fl = !ruins && st.floods;
  if (sb) spec.covers = L.covers.map(c => ({ x: c.x, y: c.y, r: c.r || 40, a: c.a }));
  spec.paint = g => {
    L.paint(g, sst, ruins, mode);
    if (sb) for (const c of L.covers) { if (c.arc) drawSandbagArc(g, c.arc.B, c.arc.a, c.arc.R0); else drawSandbagNest(g, c.x, c.y, c.a, c.w); }
    if (fl) for (const [x, y] of L.floods) prop(g, 'flood', x, y);
    if (ruins) {
      const rnd = mulberry32(site.seed), B = L.B;
      for (let i = 0; i < 9; i++) { const x = B.x + (rnd() - 0.5) * 300, y = B.y + (rnd() - 0.5) * 260, r = 14 + rnd() * 20; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(8,7,5,.55)'); gr.addColorStop(1, 'rgba(8,7,5,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
      paintDZ(g, L.retake.dz, L.retake.lander, L.retake.label, L.retake.landerRot);
    }
  };
  return spec;
}
// the wall style a site has today (the shape comes from the layout's fence)
function siteRing(site, st, ruins) {
  const K = SITE_KITS[site.inst];
  if (K.always) return ruins ? { team: 'n', style: 'vahlen', R: 300 } : { team: 'p', style: st.fence ? 'scrap' : 'palisade', R: 300 };
  if (!ruins && st.fence) return { team: 'p', style: 'wire', R: 300 };
  return null;
}
function buildSite(site, st, mode) {
  const L = siteLay(site), ruins = mode === 'ruins', F = L.fence;
  const rg = siteRing(site, st, ruins);
  const ring = rg ? addRing({ cx: F.cx, cy: F.cy, R: F.R, Rf: F.Rf, n: F.n, team: rg.team, style: rg.style, gates: F.gates }) : null;
  const TP = siteTurretPos(L, st, ruins);   // V26: on the wall once there is one, inside before
  if (!ruins) siteMarkPlats(ring, TP.slice(0, 1 + (st.turrets || 0)));
  if (ring && !ruins) { siteMarkOpen(ring.segs, L, ring.n); for (const s of ring.segs) if (s.openGate || s.waterGate) s.outSide = siteOutSide(ring, s); }
  if (ruins) {
    for (const [x, y] of L.turrets) G.wrecks.push({ kind: 'turret', x, y, aim: rr(0, 6) });
    obstacles.push({ x: L.struct.x, y: L.struct.y, r: L.struct.r });
    return null;
  }
  const floods = st.floods, hp = L.struct.hp * (st.status === 'damaged' ? 0.65 : 1);
  const s = addStruct({ kind: 'rig', inst: site.inst, L, lv: st.drill || 1, x: L.struct.x, y: L.struct.y, r: L.struct.r, hp, maxHp: L.struct.hp, sight: floods ? 380 : 260, spin: 0 });
  for (let i = 0; i < 1 + (st.turrets || 0); i++) addStruct({ kind: 'turret', x: TP[i].x, y: TP[i].y, r: 12, hp: 300, maxHp: 300, sight: (floods ? 260 : 200) + (TP[i].plat ? 20 : 0), aim: TP[i].plat ? Math.atan2(TP[i].y - F.cy, TP[i].x - F.cx) : -Math.PI / 2, cd: 0, think: rr(0, 0.3), target: null });
  return s;
}

