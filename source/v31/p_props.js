// ================= props: the trucks, crates, drums, tanks and the rest are real objects =================
// Map paint code calls prop(g, type, x, y, opts) wherever it used to paint one of these. During a mission the call is
// collected and the thing becomes an object: it blocks movement and bullets, gives infantry cover, can be shot to pieces,
// and anything with fuel in it goes up in a fireball. Dropships and parked aircraft are solid but can't be destroyed.
// Anywhere else (the base overview, site previews) the prop is simply painted where it stands.
let PROP_SINK = null;
const PROP_T = {
  crate:   { r: 7, hp: 45, cover: 1 },
  glass:   { r: 7, hp: 45, cover: 1 },
  crates:  { r: 16, hp: 140, cover: 1 },
  drum:    { r: 6, hp: 28, boom: [30, 55] },
  drums:   { r: 14, hp: 90, boom: [46, 95], cover: 1 },
  truck:   { len: 58, wid: 23, hp: 300, cover: 1 },
  jeep:    { len: 32, wid: 18, hp: 170, boom: [26, 40], cover: 1 },
  tank:    { hp: 220 },
  gen:     { r: 11, hp: 90, boom: [24, 40] },
  flood:   { r: 5, hp: 30 },
  logs:    { r: 11, hp: 110, cover: 1 },
  lumber:  { r: 14, hp: 160, cover: 1, two: 15 },
  pallets: { r: 14, hp: 70, cover: 1 },
  tires:   { r: 13, hp: 140, cover: 1 },
  reel:    { r: 8, hp: 70 },
  scrap:   { r: 19, hp: 220, cover: 1 },
  tarp:    { r: 18, hp: 90, cover: 1 },
  loo:     { r: 11, hp: 60 },
  tower:   { r: 16, hp: 260 },
  orebox:  { r: 11, hp: 80, cover: 1 },
  medbox:  { r: 17, hp: 90, cover: 1 },
  container: { len: 46, wid: 22, hp: 520, cover: 1, ax: Math.PI / 2 },
  lander:  { len: 112, wid: 40, hp: Infinity },
  airship: { r: 24, hp: Infinity },
};
const FUEL_TRUCK = { fuel: 1, tank: 1 };
function prop(g, pt, x, y, o) {
  const p = Object.assign({ pt, x, y }, o || {});
  if (PROP_SINK) { if (SPUR_PAINT_OFF) { p.x += SPUR_PAINT_OFF.x; p.y += SPUR_PAINT_OFF.y; } PROP_SINK.push(p); return; }   // V22: a shifted base map paints in base coordinates
  const s0 = ctx; ctx = g; drawPropShape(p); ctx = s0;
}
// collision circles for a prop: long things get a row of circles along their axis
function propCircles(p) {
  const T = PROP_T[p.pt], s = p.s || 1;
  if (p.pt === 'tank') return [[p.x, p.y, p.r || 14]];
  if (p.pt === 'lander') { const a = (p.a ?? -0.35) + Math.PI / 2; return [[p.x, p.y, 46], [p.x + Math.cos(a) * 52, p.y + Math.sin(a) * 52, 20], [p.x - Math.cos(a) * 50, p.y - Math.sin(a) * 50, 20]]; }
  if (T.len) {
    const L = T.len * s, W = T.wid * s, a = (p.a || 0) + (T.ax || 0), n = Math.max(2, Math.round(L / W)), out = [];
    for (let i = 0; i < n; i++) { const t = (i / (n - 1) - 0.5) * (L - W); out.push([p.x + Math.cos(a) * t, p.y + Math.sin(a) * t, W / 2]); }
    return out;
  }
  if (T.two) return [[p.x - T.two, p.y, T.r], [p.x + T.two, p.y + 2, T.r]];
  return [[p.x, p.y, T.r]];
}
function propBoom(e) {
  const T = PROP_T[e.pt];
  if (e.pt === 'tank') return [(e.r || 14) * 2.6 + 18, 150];
  if (e.pt === 'truck' && FUEL_TRUCK[e.tk]) return [58 * (e.s || 1), 130];
  return T.boom || null;
}
function spawnProps(list) {
  for (const p of list || []) {
    const T = PROP_T[p.pt]; if (!T) continue;
    const circ = propCircles(p), s = p.s || 1, solidOnly = T.hp === Infinity;
    const r = p.pt === 'tank' ? (p.r || 14) : T.len ? Math.max(T.wid * s / 2, T.len * s / 3) : T.two ? T.r + T.two * 0.6 : T.r;
    const e = add(Object.assign({ team: 'x', kind: 'prop', fixed: true, r, hp: T.hp * (T.hp === Infinity ? 1 : s), maxHp: T.hp * (T.hp === Infinity ? 1 : s) }, p));
    for (const [x, y, cr] of circ) { obstacles.push({ x, y, r: cr, propE: e }); blockers.push({ x, y, r: cr * 0.9, ref: solidOnly ? null : e, propE: e }); }
    if (T.cover) covers.push({ x: p.x, y: p.y, r: r + 16, propE: e });
  }
}
function killProp(e) {
  e.dead = true; e.hp = 0;
  obstacles = obstacles.filter(o => o.propE !== e); blockers = blockers.filter(o => o.propE !== e); covers = covers.filter(c => c.propE !== e);
  const boom = propBoom(e);
  G.wrecks.push(Object.assign({}, e, { kind: 'prop', dead: true }));
  if (boom) { explode(e.x, e.y, boom[0], boom[1], 1.5); burnAt(e.x, e.y, e.pt === 'tank' || e.pt === 'truck' ? 30 : 14); }
  else {
    for (let i = 0; i < 7; i++) fx({ type: 'spark', x: e.x, y: e.y, vx: rr(-1, 1) * 120, vy: rr(-1, 1) * 120, drag: 0.08, life: rr(0.2, 0.4), c: '200,170,120', layer: 1 });
    for (let i = 0; i < 3; i++) smoke(e.x + rr(-6, 6), e.y + rr(-6, 6), 5, 14, '92,84,70');
    sfx('thud', 0.6, e.x, e.y);
    if (e.pt === 'truck' || e.pt === 'jeep') burnAt(e.x, e.y, 22);
  }
}
KILL_SPECIAL.prop = e => killProp(e);
WRECK_DRAW.prop = w => { ctx.translate(-w.x, -w.y); drawPropWreck(w); };
// fires left burning in wrecks: smoke and a flicker for a while
function burnAt(x, y, secs) { (G.burns = G.burns || []).push({ x, y, t: secs }); }
function updBurns(dt) {
  if (!G.burns || !G.burns.length) return;
  for (const b of G.burns) {
    b.t -= dt;
    if (Math.random() < dt * 5) smoke(b.x + rr(-8, 8), b.y + rr(-8, 8), rr(6, 10), rr(18, 30), '38,36,32');
    if (Math.random() < dt * 4) fx({ type: 'flash', x: b.x + rr(-6, 6), y: b.y + rr(-6, 6), r: rr(4, 7), life: 0.12, layer: 1 });
  }
  G.burns = G.burns.filter(b => b.t > 0);
}
// ---------- drawing ----------
function drawPropShape(p) {
  const { x, y } = p;
  switch (p.pt) {
    case 'crate': drawCrate(ctx, x, y); break;
    case 'glass': glassCrate(ctx, x, y); break;
    case 'drum': drumAt(x, y); break;
    case 'truck': drawTruck(x, y, p.a || 0, p.tk || 'box', p.s); break;
    case 'jeep': drawJeep(x, y, p.a || 0); break;
    case 'tank': drawTank(ctx, x, y, p.r || 14); break;
    case 'flood': floodAt(ctx, x, y); break;
    case 'logs': logPile(x, y, p.n || 1, p.len || 16); break;
    case 'lander': drawLander(ctx, { x, y }, p.a); break;
    case 'airship': drawAirship(x, y, p.a ?? -Math.PI / 2, 1, true); break;
    case 'medbox': ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(x - 14, y - 11, 36, 30); ctx.fillStyle = '#4b4d38'; ctx.fillRect(x - 18, y - 15, 36, 30); ctx.fillStyle = 'rgba(230,223,203,.55)'; ctx.font = '600 8px "IBM Plex Mono", monospace'; ctx.textAlign = 'center'; ctx.fillText('MED', x, y + 3); break;
    case 'container': containerAt(ctx, x, y, p.a || 0, p.col || '#5a5c55'); break;
    case 'orebox': ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.fillRect(x - 9, y - 8, 22, 20); ctx.fillStyle = '#5a4630'; ctx.fillRect(x - 11, y - 10, 22, 20); ctx.fillStyle = '#6d6580'; ctx.fillRect(x - 8, y - 7, 16, 14); ctx.fillStyle = 'rgba(200,190,230,.35)'; ctx.fillRect(x - 6, y - 5, 5, 3); break;
    default: drawProp({ k: p.pt === 'flood' ? 'light' : p.pt, x, y });
  }
}
function drawPropE(e) { drawPropShape(e); }
// base yard decor that is a prop now (the rest, like the guard hut and the sandbag pile, stays painted)
const PROP_DECOR = new Set(['crates', 'drums', 'gen', 'jeep', 'light', 'tires', 'loo', 'pallets', 'reel', 'tower', 'parked', 'flatbed', 'lumber', 'scrap', 'tarp', 'fueltruck', 'tilt']);
function propDecor(g, d) {
  const { x, y } = d;
  switch (d.k) {
    case 'jeep': prop(g, 'jeep', x, y, { a: -Math.PI / 2 }); return true;
    case 'light': prop(g, 'flood', x, y); return true;
    case 'parked': prop(g, 'truck', 1094, 712, { a: -Math.PI / 2, tk: 'box' }); prop(g, 'truck', 1130, 712, { a: -Math.PI / 2, tk: 'tank' }); return true;
    case 'flatbed': prop(g, 'truck', x, y, { a: 0, tk: 'flat' }); return true;
    case 'crates': case 'drums': case 'gen': case 'tires': case 'loo': case 'pallets': case 'reel': case 'tower': case 'lumber': case 'scrap': case 'tarp': prop(g, d.k, x, y); return true;
  }
  return false;
}
// what is left: charred hulls, splinters, flattened drums
function drawPropWreck(w) {
  const rnd = mulberry32((w.x * 13 + w.y * 7) | 0), T = PROP_T[w.pt] || {};
  const bits = (n, R, cols, sz) => { for (let i = 0; i < n; i++) { const a = rnd() * TAU, d = rnd() * R; ctx.save(); ctx.translate(w.x + Math.cos(a) * d, w.y + Math.sin(a) * d); ctx.rotate(rnd() * 3); ctx.fillStyle = cols[i % cols.length]; ctx.fillRect(-sz * (0.5 + rnd()), -sz * 0.25, sz * (1 + rnd() * 1.5), sz * 0.5); ctx.restore(); } };
  if (w.pt === 'truck' || w.pt === 'jeep') {
    const s = w.pt === 'jeep' ? 0.6 : (w.s || 1);
    ctx.save(); ctx.translate(w.x, w.y); ctx.rotate(w.a || 0); ctx.scale(s, s);
    ctx.fillStyle = 'rgba(0,0,0,.3)'; rrect(ctx, -26, -7, 58, 21, 3); ctx.fill();
    ctx.fillStyle = '#0f0f0d'; for (const ax of [19, -7, -18]) { ctx.fillRect(ax - 4.5, -11.5, 9, 3.5); ctx.fillRect(ax - 4.5, 8, 9, 3.5); }
    ctx.fillStyle = '#1e1d19'; rrect(ctx, -29, -9.5, 40, 19, 2); ctx.fill();
    ctx.fillStyle = '#16150f'; rrect(ctx, 11, -9.5, 18, 19, 3); ctx.fill();
    ctx.strokeStyle = 'rgba(70,58,44,.5)'; ctx.lineWidth = 1; for (let k = -24; k < 8; k += 6) { ctx.beginPath(); ctx.moveTo(k, -9); ctx.lineTo(k + 2, 9); ctx.stroke(); }
    ctx.fillStyle = 'rgba(200,90,30,.45)'; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(-24 + rnd() * 46, -6 + rnd() * 12, 1 + rnd(), 0, TAU); ctx.fill(); }
    ctx.restore(); return;
  }
  if (w.pt === 'tank') {
    const r = w.r || 14; ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.arc(w.x + 3, w.y + 4, r, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#1d1c18'; ctx.lineWidth = 3; ctx.beginPath(); for (let i = 0; i <= 14; i++) { const a = i / 14 * TAU, rr0 = r * (0.75 + rnd() * 0.3); i ? ctx.lineTo(w.x + Math.cos(a) * rr0, w.y + Math.sin(a) * rr0) : ctx.moveTo(w.x + Math.cos(a) * rr0, w.y + Math.sin(a) * rr0); } ctx.stroke();
    bits(8, r * 1.4, ['#2a2924', '#3a3933', '#1a1916'], 4); return;
  }
  if (w.pt === 'drum' || w.pt === 'drums') { const n = w.pt === 'drums' ? 5 : 1; for (let i = 0; i < n; i++) { const a = rnd() * TAU, d = n > 1 ? rnd() * 12 : 0; ctx.fillStyle = '#1d1a14'; ctx.beginPath(); ctx.ellipse(w.x + Math.cos(a) * d, w.y + Math.sin(a) * d, 6.5, 4, rnd() * 3, 0, TAU); ctx.fill(); } return; }
  if (w.pt === 'lander' || w.pt === 'airship') return;
  const wood = ['crate', 'glass', 'crates', 'pallets', 'logs', 'lumber', 'tarp'].includes(w.pt);
  bits(wood ? 10 : 8, (w.r || T.r || 10) * 1.1, wood ? ['#4a3c25', '#3a2e1c', '#5c4a2e'] : ['#2b2b27', '#3d3e39', '#1e1e1b'], wood ? 4 : 3.5);
}
