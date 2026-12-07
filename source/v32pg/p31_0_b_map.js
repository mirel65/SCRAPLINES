// ================= V31: the desert map kit =================
// desertSpec(o) returns an ordinary map spec with `desert: true`; renderGround, renderBrush and drawTree see the flag
// and paint sand, scrub and thorn trees instead of jungle. Red sandstone mesas are rock polygons (collision along the
// rim, like V19's rock bands); salt pans, glass flats, dry wadis and dune fields are painted ground.
//   o: { w, h, seed, mesas: [poly], salt: [poly], glass: [poly], wadis: [{ pts, w }], soft: [[x, y, r]] (slow sand),
//        dunes: 0..2 (density, default 1), wind: angle (default 0.25: from the west-north-west), stones, bones,
//        scrub (brush patches, default 14), brushF, thorns (dead thorn trees, default 10), clear, roads, trails,
//        obst, block, covers, noTree(x, y, r), mawNo(x, y) (where the Deepmaw cannot surface), paint(g, rnd), cave }
const DS_CLEAR = { soil: 'rgba(146,116,80,', pan: 'rgba(156,128,92,', camp: 'rgba(118,90,60,', ruin: 'rgba(128,112,92,', small: 'rgba(136,108,74,', quarry: 'rgba(120,100,84,', crash: 'rgba(84,66,48,', dark: 'rgba(96,72,48,' };
function desertSpec(o) {
  const mesas = o.mesas || [], salt = o.salt || [], glass = o.glass || [];
  const inMesa = (x, y, pad) => inRock(mesas, x, y, pad);
  const spec = Object.assign({}, o, {
    desert: true, w: o.w, h: o.h, seed: o.seed || 3101,
    treeN: o.thorns ?? 10, brushN: o.scrub ?? 14,
    clear: o.clear || [], roads: o.roads || [], trails: o.trails || [], streams: [],
    mesas, salt, glass, wadis: o.wadis || [], soft: o.soft || [],
    obst: [...(o.obst || []), ...(mesas.length ? rockObst(mesas) : [])],
    block: [...(o.block || []), ...(mesas.length ? rockObst(mesas, 60).map(([x, y, r]) => [x, y, r * 0.8]) : [])],
    covers: o.covers || [],
    noTree: (x, y, r) => inMesa(x, y, r + 14) || salt.some(p => inPoly(x, y, p)) || glass.some(p => inPoly(x, y, p)) || (o.noTree ? o.noTree(x, y, r) : false),
  });
  spec.mawOk = (x, y) => x > 30 && y > 30 && x < o.w - 30 && y < o.h - 30 && !inMesa(x, y, 24) && !(o.mawNo && o.mawNo(x, y));
  return spec;
}
// an irregular mesa outline around (cx, cy): n points, radii rx/ry, roughness 0..0.4
function dsMesaPoly(cx, cy, rx, ry, seed, n, rough) {
  const rnd = mulberry32(seed || 5), N = n || 16, k = rough ?? 0.22, out = [];
  for (let i = 0; i < N; i++) { const a = i / N * TAU, f = 1 + (rnd() - 0.5) * 2 * k; out.push([Math.round(cx + Math.cos(a) * rx * f), Math.round(cy + Math.sin(a) * ry * f)]); }
  return out;
}
const dsInMesa = (x, y, pad) => !!(SPEC && SPEC.mesas && inRock(SPEC.mesas, x, y, pad));
const dsMawOk = (x, y) => !SPEC || !SPEC.mawOk || SPEC.mawOk(x, y);

// ---------- painting ----------
function dsPathPts(g, pts, dx, dy) { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x + dx, y + dy) : g.moveTo(x + dx, y + dy)); }
function dsDunes(g, rnd, w, h, dens, wind, avoid) {
  const ca = Math.cos(wind), sa = Math.sin(wind), px = -sa, py = ca;    // crests run across the wind (along p), lee side downwind (+wind)
  const N = Math.round(w * h / 30000 * dens);
  g.lineCap = 'round'; g.lineJoin = 'round';
  for (let i = 0; i < N; i++) {
    const x0 = rnd() * w, y0 = rnd() * h; if (avoid(x0, y0)) continue;
    const L = 140 + rnd() * 380, ph = rnd() * 6, A = 10 + rnd() * 30, lam = 60 + rnd() * 110, pts = [];
    for (let s = -L / 2; s <= L / 2; s += 14) { const off = Math.sin(s / lam + ph) * A + Math.sin(s / (lam * 0.43) + ph * 2) * A * 0.3 + (s / L) * (s / L) * A * 2.2; const x = x0 + px * s + ca * off, y = y0 + py * s + sa * off; if (avoid(x, y)) { if (pts.length > 4) break; pts.length = 0; continue; } pts.push([x, y]); }
    if (pts.length < 5) continue;
    const grow = 0.6 + rnd() * 0.7;
    // windward: a broad lit slope; lee: a narrow dark slip face; then the crest line
    g.strokeStyle = 'rgba(232,192,138,.07)'; g.lineWidth = 64 * grow; dsPathPts(g, pts, -ca * 28 * grow, -sa * 28 * grow); g.stroke();
    g.strokeStyle = 'rgba(240,204,150,.08)'; g.lineWidth = 30 * grow; dsPathPts(g, pts, -ca * 12 * grow, -sa * 12 * grow); g.stroke();
    g.strokeStyle = 'rgba(58,36,18,.16)'; g.lineWidth = 34 * grow; dsPathPts(g, pts, ca * 17 * grow, sa * 17 * grow); g.stroke();
    g.strokeStyle = 'rgba(52,32,16,.2)'; g.lineWidth = 13 * grow; dsPathPts(g, pts, ca * 7 * grow, sa * 7 * grow); g.stroke();
    g.strokeStyle = 'rgba(252,226,182,.3)'; g.lineWidth = 1.3; dsPathPts(g, pts, 0, 0); g.stroke();
  }
}
function dsRipples(g, rnd, w, h, avoid, wind) {
  const ca = Math.cos(wind), sa = Math.sin(wind), px = -sa, py = ca, n = Math.round(w * h / 700);
  g.lineWidth = 1;
  for (let i = 0; i < n; i++) {
    const x = rnd() * w, y = rnd() * h; if (avoid(x, y)) continue;
    const L = 6 + rnd() * 16, bend = (rnd() - 0.5) * 5;
    g.strokeStyle = rnd() < 0.55 ? 'rgba(96,64,36,.2)' : 'rgba(236,200,150,.12)';
    g.beginPath(); g.moveTo(x - px * L, y - py * L); g.quadraticCurveTo(x + ca * bend, y + sa * bend, x + px * L, y + py * L); g.stroke();
  }
  // long wind streaks
  for (let i = 0; i < n / 30; i++) { const x = rnd() * w, y = rnd() * h, L = 40 + rnd() * 110; g.strokeStyle = 'rgba(244,214,166,.05)'; g.lineWidth = 2 + rnd() * 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + ca * L, y + sa * L); g.stroke(); }
}
function dsStone(g, x, y, r, rnd) {
  g.fillStyle = 'rgba(40,24,12,.35)'; g.beginPath(); g.ellipse(x + r * 0.5, y + r * 0.6, r * 1.1, r * 0.8, 0, 0, TAU); g.fill();
  g.fillStyle = ['#5d4836', '#6b5240', '#4f3d2e', '#73583f'][(rnd() * 4) | 0]; g.beginPath(); g.ellipse(x, y, r, r * (0.7 + rnd() * 0.3), rnd() * 3, 0, TAU); g.fill();
  g.fillStyle = 'rgba(214,186,146,.35)'; g.beginPath(); g.ellipse(x - r * 0.3, y - r * 0.3, r * 0.45, r * 0.3, 0, 0, TAU); g.fill();
}
// bleached bones: a rib cage and a skull (big beast) or a scatter (small)
function dsBones(g, x, y, s, a, rnd) {
  rnd = rnd || mulberry32((x * 7 + y) | 0);
  g.save(); g.translate(x, y); g.rotate(a || 0); g.scale(s || 1, s || 1);
  g.strokeStyle = 'rgba(40,26,14,.35)'; g.lineWidth = 3.2; g.lineCap = 'round';
  for (let i = 0; i < 6; i++) { const bx = -14 + i * 5.5; g.beginPath(); g.moveTo(bx + 1, 1); g.quadraticCurveTo(bx - 3, -9, bx + 2, -15); g.moveTo(bx + 1, 1); g.quadraticCurveTo(bx - 3, 11, bx + 2, 17); g.stroke(); }
  g.strokeStyle = '#ddd3bd'; g.lineWidth = 2;
  g.beginPath(); g.moveTo(-18, 0); g.lineTo(18, 0); g.stroke();
  for (let i = 0; i < 6; i++) { const bx = -15 + i * 5.5; g.beginPath(); g.moveTo(bx, 0); g.quadraticCurveTo(bx - 4, -10, bx + 1, -16 + rnd() * 3); g.moveTo(bx, 0); g.quadraticCurveTo(bx - 4, 10, bx + 1, 16 - rnd() * 3); g.stroke(); }
  g.fillStyle = '#e2d9c4'; g.beginPath(); g.ellipse(24, 0, 7, 5.5, 0, 0, TAU); g.fill();
  g.fillStyle = 'rgba(60,44,30,.8)'; g.beginPath(); g.arc(25, -2, 1.6, 0, TAU); g.arc(25, 2, 1.6, 0, TAU); g.fill();
  g.strokeStyle = '#d7ccb4'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(29, -3); g.quadraticCurveTo(36, -6, 37, -11); g.moveTo(29, 3); g.quadraticCurveTo(36, 6, 37, 11); g.stroke();
  g.restore();
}
function dsSalt(g, poly, rnd) {
  g.save(); g.fillStyle = 'rgba(70,50,30,.25)'; dsPathPts(g, poly, 4, 5); g.closePath(); g.fill();
  g.fillStyle = '#c4b8a0'; dsPathPts(g, poly, 0, 0); g.closePath(); g.fill(); g.clip();
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y] of poly) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  for (let i = 0; i < (x1 - x0) * (y1 - y0) / 900; i++) { g.fillStyle = rnd() < 0.5 ? 'rgba(222,214,196,.5)' : 'rgba(170,156,130,.35)'; g.beginPath(); g.ellipse(x0 + rnd() * (x1 - x0), y0 + rnd() * (y1 - y0), 6 + rnd() * 30, 4 + rnd() * 14, rnd() * 3, 0, TAU); g.fill(); }
  // the crust breaks into plates: a crack network
  g.strokeStyle = 'rgba(118,104,84,.55)'; g.lineWidth = 1.1;
  for (let y = y0; y < y1; y += 34) for (let x = x0 + ((y / 34) % 2) * 17; x < x1; x += 34) {
    const cx = x + (rnd() - 0.5) * 16, cy = y + (rnd() - 0.5) * 16; g.beginPath();
    for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + rnd() * 0.3, r = 15 + rnd() * 6; k ? g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r) : g.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); }
    g.closePath(); g.stroke();
  }
  g.restore();
  g.strokeStyle = 'rgba(232,224,206,.5)'; g.lineWidth = 2; dsPathPts(g, poly, 0, 0); g.closePath(); g.stroke();
}
function dsGlass(g, poly, rnd) {
  g.save(); g.fillStyle = '#3c4440'; dsPathPts(g, poly, 0, 0); g.closePath(); g.fill(); g.clip();
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y] of poly) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  const n = (x1 - x0) * (y1 - y0) / 1100;
  for (let i = 0; i < n; i++) { g.fillStyle = ['rgba(30,38,36,.6)', 'rgba(74,92,86,.45)', 'rgba(52,64,60,.5)', 'rgba(110,80,60,.3)'][i % 4]; g.beginPath(); g.ellipse(x0 + rnd() * (x1 - x0), y0 + rnd() * (y1 - y0), 8 + rnd() * 30, 5 + rnd() * 16, rnd() * 3, 0, TAU); g.fill(); }
  // fused sheets catch the light
  for (let i = 0; i < n / 3; i++) { const x = x0 + rnd() * (x1 - x0), y = y0 + rnd() * (y1 - y0), L = 6 + rnd() * 22; g.strokeStyle = rnd() < 0.6 ? 'rgba(170,220,206,.22)' : 'rgba(255,240,220,.18)'; g.lineWidth = 1 + rnd() * 1.6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + L, y - L * 0.35); g.stroke(); }
  g.strokeStyle = 'rgba(20,24,22,.5)'; g.lineWidth = 1; for (let i = 0; i < n / 5; i++) { const x = x0 + rnd() * (x1 - x0), y = y0 + rnd() * (y1 - y0); g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 4; k++) g.lineTo(x + (rnd() - 0.5) * 30, y + (rnd() - 0.5) * 30); g.stroke(); }
  g.restore();
  g.strokeStyle = 'rgba(30,22,14,.5)'; g.lineWidth = 5; dsPathPts(g, poly, 0, 0); g.closePath(); g.stroke();
  g.strokeStyle = 'rgba(150,120,90,.35)'; g.lineWidth = 1.4; dsPathPts(g, poly, -1, -1); g.closePath(); g.stroke();
}
function dsWadi(g, wd, rnd) {
  pathSmooth(g, wd.pts); g.strokeStyle = 'rgba(70,46,26,.28)'; g.lineWidth = wd.w + 22; g.stroke();
  g.strokeStyle = '#7a6247'; g.lineWidth = wd.w; g.stroke();
  g.strokeStyle = 'rgba(150,128,98,.5)'; g.lineWidth = wd.w * 0.45; g.stroke();
  for (let i = 0; i < wd.pts.length * 30; i++) {
    const k = 1 + (rnd() * (wd.pts.length - 1) | 0), t = rnd(), a = wd.pts[k - 1], b = wd.pts[k], nx = -(b[1] - a[1]), ny = b[0] - a[0], nl = hyp(nx, ny) || 1, off = (rnd() - 0.5) * wd.w * 0.9;
    const x = a[0] + (b[0] - a[0]) * t + nx / nl * off, y = a[1] + (b[1] - a[1]) * t + ny / nl * off;
    g.fillStyle = ['#5c4834', '#8d7558', '#6e583f', '#a08a6a'][i % 4]; g.beginPath(); g.ellipse(x, y, 1.2 + rnd() * 2.6, 1 + rnd() * 1.8, rnd() * 3, 0, TAU); g.fill();
  }
}
// a red sandstone mesa: a long cast shadow, the cliff face, a banded top, a lit rim and scree at the foot
function paintMesa(g, poly, seed) {
  const rnd = mulberry32(seed || 91);
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y] of poly) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  // scree and boulders around the foot
  for (let i = 0; i < poly.length; i++) {
    const [ax, ay] = poly[i], [bx, by] = poly[(i + 1) % poly.length], L = hyp(bx - ax, by - ay), nx = (by - ay) / L, ny = -(bx - ax) / L;
    for (let s = 0; s < L; s += 7) { const t = s / L, d = 4 + Math.pow(rnd(), 2) * 34, x = ax + (bx - ax) * t + nx * d, y = ay + (by - ay) * t + ny * d; if (inPoly(x, y, poly)) continue; g.fillStyle = rnd() < 0.5 ? 'rgba(122,64,40,.6)' : 'rgba(92,48,30,.6)'; g.beginPath(); g.arc(x, y, 0.8 + rnd() * 2.2, 0, TAU); g.fill(); }
  }
  g.fillStyle = 'rgba(34,16,8,.36)'; dsPathPts(g, poly, 22, 30); g.closePath(); g.fill();
  g.fillStyle = 'rgba(34,16,8,.2)'; dsPathPts(g, poly, 36, 48); g.closePath(); g.fill();
  g.fillStyle = '#4f2618'; dsPathPts(g, poly, 2, 14); g.closePath(); g.fill();
  // the face: vertical streaks on the south side
  g.save(); dsPathPts(g, poly, 2, 14); g.closePath(); g.clip();
  for (let x = x0; x < x1 + 4; x += 3) { g.strokeStyle = rnd() < 0.5 ? 'rgba(120,58,34,.5)' : 'rgba(40,18,10,.5)'; g.lineWidth = 1 + rnd() * 1.5; g.beginPath(); g.moveTo(x, y0); g.lineTo(x + rnd() * 2, y1 + 16); g.stroke(); }
  g.restore();
  g.fillStyle = '#8a4a30'; dsPathPts(g, poly, 0, 0); g.closePath(); g.fill();
  g.save(); dsPathPts(g, poly, 0, 0); g.closePath(); g.clip();
  const bands = ['#94533a', '#7d4029', '#a2633f', '#86492f', '#9b5a3c', '#73391f'];
  for (let y = y0 - 20, i = 0; y < y1 + 20; y += 7 + rnd() * 12, i++) {
    g.fillStyle = bands[i % bands.length]; g.beginPath(); g.moveTo(x0 - 10, y);
    for (let x = x0 - 10; x <= x1 + 10; x += 24) g.lineTo(x, y + Math.sin(x * 0.02 + i) * 4 + (rnd() - 0.5) * 3);
    g.lineTo(x1 + 10, y + 18); g.lineTo(x0 - 10, y + 18); g.closePath(); g.globalAlpha = 0.55; g.fill(); g.globalAlpha = 1;
  }
  const n = Math.min(1400, (x1 - x0) * (y1 - y0) / 700);
  for (let i = 0; i < n; i++) { const x = x0 + rnd() * (x1 - x0), y = y0 + rnd() * (y1 - y0); g.fillStyle = ['rgba(176,104,66,.3)', 'rgba(70,32,18,.28)', 'rgba(150,86,52,.25)'][i % 3]; g.beginPath(); g.ellipse(x, y, 3 + rnd() * 18, 2 + rnd() * 8, rnd() * 3, 0, TAU); g.fill(); }
  g.strokeStyle = 'rgba(46,20,10,.45)'; g.lineWidth = 1.2; for (let i = 0; i < n / 7; i++) { const x = x0 + rnd() * (x1 - x0), y = y0 + rnd() * (y1 - y0); g.beginPath(); g.moveTo(x, y); let a = rnd() * TAU, xx = x, yy = y; for (let k = 0; k < 3; k++) { a += (rnd() - 0.5) * 1.2; xx += Math.cos(a) * 9; yy += Math.sin(a) * 9; g.lineTo(xx, yy); } g.stroke(); }
  g.restore();
  g.lineWidth = 3; for (let i = 0; i < poly.length; i++) { const [ax, ay] = poly[i], [bx, by] = poly[(i + 1) % poly.length], nx = by - ay, ny = -(bx - ax); g.strokeStyle = nx + ny < 0 ? 'rgba(244,170,120,.45)' : 'rgba(40,16,8,.5)'; g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, by); g.stroke(); }
}
// ---------- ruins and props for desert maps (paint helpers: decals only, add collision in the spec) ----------
function dsRuinWall(g, x, y, len, a, seed) {
  const rnd = mulberry32(seed || 7); g.save(); g.translate(x, y); g.rotate(a || 0);
  g.fillStyle = 'rgba(40,24,12,.35)'; g.fillRect(-len / 2 + 3, -4, len, 12);
  for (let s = -len / 2; s < len / 2;) { const L = 6 + rnd() * 14; if (rnd() < 0.18) { s += L; continue; } const hgt = 6 + rnd() * 4; g.fillStyle = rnd() < 0.5 ? '#9a8064' : '#8a7058'; g.fillRect(s, -hgt / 2, Math.min(L, len / 2 - s) - 1, hgt); g.fillStyle = 'rgba(240,220,190,.22)'; g.fillRect(s, -hgt / 2, Math.min(L, len / 2 - s) - 1, 1.5); s += L; }
  for (let i = 0; i < len / 6; i++) { g.fillStyle = 'rgba(150,126,100,.7)'; g.fillRect((rnd() - 0.5) * len, 6 + rnd() * 10, 2 + rnd() * 3, 2); }
  g.restore();
}
const dsRuinObst = (x, y, len, a) => { const out = []; for (let s = -len / 2 + 6; s <= len / 2 - 6; s += 12) out.push([x + Math.cos(a || 0) * s, y + Math.sin(a || 0) * s, 6]); return out; };
// an old Kestrel well head: a cracked concrete pad, a pump frame, a valve wheel and the company stencil
function dsWellHead(g, x, y, s, rusty) {
  g.save(); g.translate(x, y); g.scale(s || 1, s || 1);
  g.fillStyle = 'rgba(30,18,10,.4)'; g.fillRect(-26, -20, 58, 50);
  g.fillStyle = '#8c8676'; g.fillRect(-28, -24, 56, 48); g.strokeStyle = 'rgba(40,36,30,.6)'; g.lineWidth = 1; g.strokeRect(-28, -24, 56, 48);
  g.strokeStyle = 'rgba(50,44,36,.5)'; g.beginPath(); g.moveTo(-28, 2); g.lineTo(-6, -4); g.lineTo(10, 24); g.moveTo(-6, -4); g.lineTo(28, -12); g.stroke();
  g.fillStyle = 'rgba(120,70,40,.45)'; g.beginPath(); g.ellipse(8, 10, 12, 6, 0.3, 0, TAU); g.fill();
  g.fillStyle = '#3a3a34'; g.beginPath(); g.arc(0, 0, 10, 0, TAU); g.fill(); g.fillStyle = '#1c1c18'; g.beginPath(); g.arc(0, 0, 6, 0, TAU); g.fill();
  g.strokeStyle = rusty ? '#8a4b2a' : '#6a6a60'; g.lineWidth = 3; g.beginPath(); g.moveTo(-16, -14); g.lineTo(0, -4); g.lineTo(16, -14); g.stroke();
  g.strokeStyle = rusty ? '#7a3e22' : '#5d5d55'; g.lineWidth = 2; g.beginPath(); g.arc(18, 12, 5, 0, TAU); g.moveTo(13, 12); g.lineTo(23, 12); g.moveTo(18, 7); g.lineTo(18, 17); g.stroke();
  g.fillStyle = 'rgba(40,36,30,.7)'; g.font = '700 6px "Barlow Condensed", sans-serif'; g.textAlign = 'center'; g.fillText('KESTREL', -12, 20);
  g.restore();
}
function dsPipe(g, pts, rusty) {
  for (let k = 1; k < pts.length; k++) { const [ax, ay] = pts[k - 1], [bx, by] = pts[k], L = hyp(bx - ax, by - ay), a = Math.atan2(by - ay, bx - ax); g.save(); g.translate(ax, ay); g.rotate(a);
    g.fillStyle = 'rgba(30,18,10,.35)'; g.fillRect(0, 2, L, 6);
    for (let s = 8; s < L; s += 40) { g.fillStyle = '#5a4634'; g.fillRect(s - 2, -6, 4, 12); }
    g.fillStyle = rusty === false ? '#77786e' : '#7d5538'; g.fillRect(0, -3, L, 6); g.fillStyle = 'rgba(255,220,180,.18)'; g.fillRect(0, -3, L, 1.5);
    for (let s = 0; s < L; s += 60) { g.fillStyle = '#5c3e2a'; g.fillRect(s - 1.5, -4, 3, 8); }
    g.restore(); }
}
// a hide tent on bone poles (Varr or Tesh camps): col is the hide colour
function dsTent(g, x, y, a, col, r) {
  const R = r || 14; g.save(); g.translate(x, y); g.rotate(a || 0);
  g.fillStyle = 'rgba(30,18,10,.4)'; g.beginPath(); g.ellipse(4, 5, R * 1.15, R * 0.9, 0, 0, TAU); g.fill();
  g.fillStyle = col || '#7a5c3c'; g.beginPath(); for (let i = 0; i < 6; i++) { const t = i / 6 * TAU; g.lineTo(Math.cos(t) * R, Math.sin(t) * R * 0.85); } g.closePath(); g.fill();
  g.strokeStyle = 'rgba(40,24,12,.55)'; g.lineWidth = 1; for (let i = 0; i < 6; i++) { const t = i / 6 * TAU; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(t) * R, Math.sin(t) * R * 0.85); g.stroke(); }
  g.fillStyle = 'rgba(255,230,190,.14)'; g.beginPath(); g.moveTo(0, 0); for (let i = 3; i <= 5; i++) { const t = i / 6 * TAU; g.lineTo(Math.cos(t) * R, Math.sin(t) * R * 0.85); } g.closePath(); g.fill();
  g.fillStyle = '#e0d4ba'; g.beginPath(); g.arc(0, 0, 2.2, 0, TAU); g.fill();
  g.restore();
}

// ---------- the ground ----------
function renderDesertGround() {
  const c = document.createElement('canvas'); c.width = MAP_W; c.height = MAP_H;
  const g = c.getContext('2d'), rnd = mulberry32(SPEC.seed + 11), wind = SPEC.wind ?? 0.25;
  const area = MAP_W * MAP_H / 2.8e6, mesas = SPEC.mesas || [], rockAt = (x, y) => mesas.length && inRock(mesas, x, y, 0);
  g.fillStyle = '#8b6943'; g.fillRect(0, 0, MAP_W, MAP_H);
  const sands = ['#94714a', '#86633e', '#9b7a51', '#7f5e3b', '#a1805a', '#8f6c45'];
  for (let i = 0; i < 2600 * area; i++) { g.globalAlpha = 0.25 + rnd() * 0.4; g.fillStyle = sands[i % sands.length]; const x = rnd() * MAP_W, y = rnd() * MAP_H, r = 20 + rnd() * 90; g.beginPath(); g.ellipse(x, y, r, r * (0.35 + rnd() * 0.4), wind + (rnd() - 0.5) * 0.6, 0, TAU); g.fill(); }
  g.globalAlpha = 1;
  // darker gravel patches (desert pavement)
  for (let i = 0; i < 60 * area; i++) { const x = rnd() * MAP_W, y = rnd() * MAP_H, r = 40 + rnd() * 120; const gr = g.createRadialGradient(x, y, r * 0.1, x, y, r); gr.addColorStop(0, 'rgba(96,70,46,.35)'); gr.addColorStop(1, 'rgba(96,70,46,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
  const salt = SPEC.salt || [], glass = SPEC.glass || [], flat = (x, y) => rockAt(x, y) || salt.some(p => inPoly(x, y, p)) || glass.some(p => inPoly(x, y, p));
  const offDune = (x, y) => flat(x, y) || (SPEC.clear || []).some(cl => hyp(x - cl[0], y - cl[1]) < cl[2] * 0.85) || (SPEC.roads || []).some(rd => polyDist(x, y, rd.pts) < rd.w / 2 + 10) || (SPEC.noDune && SPEC.noDune(x, y));
  if ((SPEC.dunes ?? 1) > 0) dsDunes(g, rnd, MAP_W, MAP_H, SPEC.dunes ?? 1, wind, offDune);
  dsRipples(g, rnd, MAP_W, MAP_H, flat, wind);
  for (const wd of SPEC.wadis || []) dsWadi(g, wd, rnd);
  for (const p of salt) dsSalt(g, p, rnd);
  for (const p of glass) dsGlass(g, p, rnd);
  for (const [x, y, r] of SPEC.soft || []) { const gr = g.createRadialGradient(x, y, r * 0.2, x, y, r); gr.addColorStop(0, 'rgba(210,170,118,.35)'); gr.addColorStop(1, 'rgba(210,170,118,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
  for (const [x, y, r, type] of SPEC.clear || []) {
    const col = DS_CLEAR[type] || DS_CLEAR.soil, R = r * 1.08;
    const gr = g.createRadialGradient(x, y, R * 0.15, x, y, R); gr.addColorStop(0, col + '.9)'); gr.addColorStop(0.6, col + '.65)'); gr.addColorStop(1, col + '0)');
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, R, 0, TAU); g.fill();
    for (let i = 0; i < Math.min(700, r * 3); i++) { const a = rnd() * TAU, d = Math.sqrt(rnd()) * r; g.fillStyle = rnd() < 0.5 ? 'rgba(178,150,110,.35)' : 'rgba(70,50,32,.3)'; g.fillRect(x + Math.cos(a) * d, y + Math.sin(a) * d, 1.5, 1.5); }
  }
  for (const rd of SPEC.roads || []) {
    pathSmooth(g, rd.pts); g.strokeStyle = 'rgba(80,56,34,.25)'; g.lineWidth = rd.w + 16; g.stroke();
    g.strokeStyle = 'rgba(170,140,100,.85)'; g.lineWidth = rd.w; g.stroke();
    g.strokeStyle = 'rgba(96,70,44,.45)'; g.lineWidth = Math.max(3, rd.w * 0.12);
    for (const off of [-0.28, 0.28]) { g.save(); g.translate(off * rd.w * 0.7, 0); pathSmooth(g, rd.pts); g.stroke(); g.restore(); }
  }
  for (const t of SPEC.trails || []) { pathSmooth(g, t); g.strokeStyle = 'rgba(176,146,106,.22)'; g.lineWidth = 26; g.stroke(); g.strokeStyle = 'rgba(184,154,112,.4)'; g.lineWidth = 11; g.stroke(); }
  // stones and bones
  for (let i = 0; i < (SPEC.stones ?? 260) * area; i++) { const x = rnd() * MAP_W, y = rnd() * MAP_H; if (flat(x, y)) continue; dsStone(g, x, y, 1.2 + Math.pow(rnd(), 3) * 7, rnd); }
  for (let i = 0; i < (SPEC.bones ?? 4) * area; i++) { const x = 80 + rnd() * (MAP_W - 160), y = 80 + rnd() * (MAP_H - 160); if (flat(x, y) || (SPEC.noTree && SPEC.noTree(x, y, 30)) || (SPEC.clear || []).some(cl => hyp(x - cl[0], y - cl[1]) < cl[2] + 40)) continue; dsBones(g, x, y, 0.8 + rnd() * 0.6, rnd() * TAU, rnd); }
  mesas.forEach((p, i) => paintMesa(g, p, SPEC.seed + i * 13));
  if (SPEC.paint) SPEC.paint(g, rnd);
  for (const t of trees) drawTree(g, t);
  // a warm haze at the map edges instead of the jungle's black
  const edge = (x0, y0, x1, y1) => { const lg = g.createLinearGradient(x0, y0, x1, y1); lg.addColorStop(0, 'rgba(36,22,12,.8)'); lg.addColorStop(1, 'rgba(36,22,12,0)'); g.fillStyle = lg; g.fillRect(0, 0, MAP_W, MAP_H); };
  edge(0, 0, 0, 140); edge(0, MAP_H, 0, MAP_H - 140); edge(0, 0, 140, 0); edge(MAP_W, 0, MAP_W - 140, 0);
  groundCv = c; gctx = g;
}
const _dsRenderGround = renderGround;
renderGround = function () { if (SPEC && SPEC.desert && !(SPEC.cave && !SPEC.cave.out)) { renderDesertGround(); return; } _dsRenderGround(); };
// scrub: low dry tufts and tumble bushes (still brush: it hides whoever lies in it)
const _dsRenderBrush = renderBrush;
renderBrush = function () {
  if (!SPEC || !SPEC.desert) { _dsRenderBrush(); return; }
  brushCv = document.createElement('canvas'); brushCv.width = MAP_W; brushCv.height = MAP_H;
  const g = brushCv.getContext('2d');
  for (const b of brush) {
    const rnd = mulberry32(b.s + 7);
    const gr = g.createRadialGradient(b.x + 4, b.y + 5, b.r * 0.2, b.x + 4, b.y + 5, b.r); gr.addColorStop(0, 'rgba(40,26,12,.35)'); gr.addColorStop(1, 'rgba(40,26,12,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(b.x + 4, b.y + 5, b.r, 0, TAU); g.fill();
    const tufts = Math.round(b.r * 0.55);
    for (let i = 0; i < tufts; i++) {
      const a = rnd() * TAU, d = Math.sqrt(rnd()) * b.r * 0.8, x = b.x + Math.cos(a) * d, y = b.y + Math.sin(a) * d, sz = 4 + rnd() * 6;
      g.fillStyle = 'rgba(40,26,12,.3)'; g.beginPath(); g.ellipse(x + 2, y + 2.5, sz, sz * 0.7, 0, 0, TAU); g.fill();
      const cols = ['#6f6a45', '#7f7a4e', '#5e5c3a', '#8a8158', '#6a5a3a'];
      g.lineWidth = 1.2; g.lineCap = 'round';
      for (let k = 0; k < 9; k++) { const fa = rnd() * TAU, L = sz * (0.6 + rnd() * 0.7); g.strokeStyle = cols[(k + i) % cols.length]; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(fa + 0.4) * L * 0.6, y + Math.sin(fa + 0.4) * L * 0.6, x + Math.cos(fa) * L, y + Math.sin(fa) * L); g.stroke(); }
      if (rnd() < 0.3) { g.fillStyle = 'rgba(214,190,120,.5)'; g.beginPath(); g.arc(x + (rnd() - 0.5) * sz, y + (rnd() - 0.5) * sz, 1.1, 0, TAU); g.fill(); }
    }
  }
};
// dead thorn trees instead of jungle trees
const _dsDrawTree = drawTree;
drawTree = function (g, t) {
  if (!SPEC || !SPEC.desert) { _dsDrawTree(g, t); return; }
  const rnd = mulberry32(t.s + 1), R = t.r * 0.95;
  g.fillStyle = 'rgba(36,20,10,.3)'; g.beginPath(); g.ellipse(t.x + 10, t.y + 12, R, R * 0.7, 0.3, 0, TAU); g.fill();
  g.lineCap = 'round';
  const n = 5 + (rnd() * 3 | 0);
  for (let i = 0; i < n; i++) {
    let a = i / n * TAU + rnd() * 0.6, x = t.x, y = t.y, w = 3.2;
    g.strokeStyle = i % 2 ? '#4a3626' : '#3c2c1f';
    for (let k = 0; k < 4; k++) { const L = R * (0.22 + rnd() * 0.12), nx = x + Math.cos(a) * L, ny = y + Math.sin(a) * L; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.lineTo(nx, ny); g.stroke();
      if (k > 0) { const ta = a + (rnd() < 0.5 ? 0.9 : -0.9); g.lineWidth = 1; g.beginPath(); g.moveTo(nx, ny); g.lineTo(nx + Math.cos(ta) * 6, ny + Math.sin(ta) * 6); g.stroke(); }
      x = nx; y = ny; a += (rnd() - 0.5) * 0.8; w *= 0.7; }
    if (rnd() < 0.6) { g.fillStyle = 'rgba(112,108,62,.55)'; for (let k = 0; k < 4; k++) { g.beginPath(); g.arc(x + (rnd() - 0.5) * 8, y + (rnd() - 0.5) * 8, 1.6 + rnd() * 1.6, 0, TAU); g.fill(); } }
  }
  g.fillStyle = '#2e2218'; g.beginPath(); g.arc(t.x, t.y, 4, 0, TAU); g.fill();
};
// soft sand slows everything a little (walkers less)
const _dsTerrain = terrainSpeed;
terrainSpeed = function (e) {
  const k = _dsTerrain(e);
  if (SPEC && SPEC.desert && SPEC.soft && SPEC.soft.length) for (const [x, y, r] of SPEC.soft) if (hyp(e.x - x, e.y - y) < r) return k * (e.kind === 'mech' ? 0.88 : e.kind === 'veh' ? 0.75 : 0.82);
  return k;
};

// ---------- Varr walls: red sandstone (rstone) and hide on bone frames (bone) ----------
WALL_KIT.rstone = { hp: 1600, gateHp: 2300, th: 12, armor: { bullet: 0.8, kick: 0.35, blast: 0 } };
WALL_KIT.bone = { hp: 520, gateHp: 850, th: 9, armor: { bullet: 0.5, kick: 0, blast: 0 } };
function dsWallBody(e, L, T, rnd) {
  if (e.style === 'rstone') {
    ctx.fillStyle = '#6e3a26'; ctx.fillRect(0, -T, L, 2 * T);
    for (const [y0, h] of [[-T, T], [0, T]]) for (let x = (y0 < 0 ? 0 : -6); x < L;) { const w = 9 + rnd() * 12, xx = Math.max(0, x), ww = Math.min(L, x + w) - xx; if (ww > 1) { ctx.fillStyle = ['#8a4a30', '#7b4029', '#96553a', '#844631'][(rnd() * 4) | 0]; ctx.fillRect(xx + 0.6, y0 + 0.6, ww - 1.2, h - 1.2); } x += w; }
    ctx.fillStyle = 'rgba(240,170,120,.25)'; ctx.fillRect(0, -T, L, 2);
    ctx.fillStyle = 'rgba(30,12,6,.3)'; ctx.fillRect(0, T - 3, L, 3);
    // hide banners hung on the outer face, and the odd skull
    for (let x = 18; x < L - 8; x += 46) { ctx.fillStyle = '#8e3a24'; ctx.fillRect(x, -T - 1, 6, 5); ctx.fillStyle = '#d9cdb0'; ctx.beginPath(); ctx.arc(x + 3, -T + 1, 1.4, 0, TAU); ctx.fill(); }
  } else {
    ctx.fillStyle = '#8a6c4a'; ctx.fillRect(0, -T * 0.6, L, T * 1.2);
    ctx.strokeStyle = 'rgba(60,40,22,.6)'; ctx.lineWidth = 0.8; for (let x = 4; x < L; x += 5) { ctx.beginPath(); ctx.moveTo(x, -T * 0.6); ctx.lineTo(x + 1, T * 0.6); ctx.stroke(); }
    ctx.fillStyle = 'rgba(255,230,190,.12)'; ctx.fillRect(0, -T * 0.6, L, 1.5);
    for (let x = 2, i = 0; x < L; x += 11, i++) { ctx.fillStyle = '#c9bc9e'; ctx.fillRect(x - 1.1, -T * 0.8, 2.2, T * 1.6); ctx.fillStyle = '#e2d8c0'; ctx.beginPath(); ctx.arc(x, -T * 0.8, 1.6, 0, TAU); ctx.arc(x, T * 0.8, 1.6, 0, TAU); ctx.fill(); if (i % 4 === 1) { ctx.beginPath(); ctx.ellipse(x, -T * 0.8 - 2, 2.2, 1.8, 0, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(50,36,24,.8)'; ctx.fillRect(x - 1.2, -T * 0.8 - 2.4, 0.9, 0.9); ctx.fillRect(x + 0.3, -T * 0.8 - 2.4, 0.9, 0.9); } }
  }
}
const _dsDrawWall = drawWall;
drawWall = function (e, dead) {
  if (e.style !== 'rstone' && e.style !== 'bone') { _dsDrawWall(e, dead); return; }
  if (e.buried) return;
  const L = e.L || hyp(e.bx - e.ax, e.by - e.ay), T = e.th, rnd = mulberry32(e.i * 31 + 7);
  ctx.save(); ctx.translate(e.ax, e.ay); ctx.rotate(e.a);
  if (dead) {
    const pal = e.style === 'rstone' ? ['#8a4a30', '#6e3a26', '#9b5a3c'] : ['#8a6c4a', '#ddd2ba', '#5e4630'];
    for (let x = 4; x < L - 2; x += 6) { ctx.fillStyle = pal[(rnd() * 3) | 0]; ctx.save(); ctx.translate(x + (rnd() - 0.5) * 4, (rnd() - 0.5) * T * 3); ctx.rotate(rnd() * 3); ctx.fillRect(-4, -2, 6 + rnd() * 6, 3 + rnd() * 3); ctx.restore(); }
    ctx.restore(); return;
  }
  ctx.fillStyle = 'rgba(30,14,6,.32)'; ctx.fillRect(-1, -T + 2, L + 2, 2 * T + 9);
  dsWallBody(e, L, T, rnd);
  if (e.gate) {
    const g0 = L * 0.12, gw = L * 0.76;
    ctx.fillStyle = '#4a3020'; ctx.fillRect(g0, -T - 1, gw, 2 * T + 2);
    ctx.strokeStyle = 'rgba(20,10,4,.6)'; ctx.lineWidth = 1.2; for (let x = g0 + 4; x < g0 + gw; x += 5) { ctx.beginPath(); ctx.moveTo(x, -T); ctx.lineTo(x, T); ctx.stroke(); }
    ctx.fillStyle = '#d9cdb0'; for (let x = g0 + 6; x < g0 + gw - 3; x += 9) { ctx.beginPath(); ctx.arc(x, -T * 0.4, 1, 0, TAU); ctx.arc(x, T * 0.4, 1, 0, TAU); ctx.fill(); }
    ctx.fillStyle = '#3a2416'; for (const x of [g0 - 3, g0 + gw - 3]) ctx.fillRect(x, -T - 3, 6, 2 * T + 6);
  }
  if (e.hp < e.maxHp * 0.5) { ctx.fillStyle = `rgba(20,8,4,${0.5 * (1 - e.hp / e.maxHp)})`; ctx.fillRect(0, -T, L, 2 * T); }
  ctx.restore();
};
// a squat red stone watchtower with a hide awning; dsTower(x, y, gid, extra) puts a Varr archer on it
function drawRTower(t, dead) {
  ctx.save(); ctx.translate(t.x, t.y);
  if (dead) { const rnd = mulberry32((t.x * 3 + t.y) | 0); for (let i = 0; i < 12; i++) { ctx.fillStyle = ['#8a4a30', '#6e3a26', '#9b5a3c'][i % 3]; ctx.beginPath(); ctx.ellipse((rnd() - 0.5) * 30, (rnd() - 0.5) * 30, 3 + rnd() * 4, 2 + rnd() * 3, rnd() * 3, 0, TAU); ctx.fill(); } ctx.restore(); return; }
  ctx.fillStyle = 'rgba(30,14,6,.4)'; ctx.beginPath(); ctx.ellipse(7, 9, 19, 16, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#7b4029'; ctx.beginPath(); ctx.arc(0, 0, 17, 0, TAU); ctx.fill();
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; ctx.fillStyle = i % 2 ? '#96553a' : '#8a4a30'; ctx.beginPath(); ctx.arc(Math.cos(a) * 14.5, Math.sin(a) * 14.5, 3.6, 0, TAU); ctx.fill(); }
  ctx.fillStyle = '#5a2c1c'; ctx.beginPath(); ctx.arc(0, 0, 11, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(142,58,36,.8)'; ctx.beginPath(); ctx.moveTo(-9, -9); ctx.lineTo(9, -9); ctx.lineTo(6, 2); ctx.lineTo(-6, 2); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(240,170,120,.25)'; ctx.beginPath(); ctx.arc(0, 0, 17, Math.PI * 1.05, Math.PI * 1.6); ctx.lineTo(0, 0); ctx.fill();
  ctx.restore();
}
const _dsDrawNTower = drawNTower;
drawNTower = function (t, dead) { if (t.rstone) { drawRTower(t, dead); return; } _dsDrawNTower(t, dead); };
function dsTower(x, y, gid, extra) { const t = addTower(x, y, gid, Object.assign({ varr: true }, extra || {})); t.rstone = true; t.hp = t.maxHp = 700; return t; }
