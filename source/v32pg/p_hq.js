// ================= base screen =================
let hqTab = 'contracts', hqGround = null, regionCv = null, resetArm = 0, waitArm = 0, buildFx = null, hqSel = null;   // hqSel: the building whose panel is open (V23)
const previewCache = {};
function hqView() {
  const B = BASE_B, cb = founded() ? clearBox() : { x0: 640, x1: 1360, y0: 760 }, bot = B.y + 462;
  const half = Math.max(cb.x1 - 1000, founded() && (B_('armory') || B_('cmd') >= 3) ? 700 : 0, founded() && (B_('power') || B_('cmd') >= 4) ? 790 : 0) + 40;
  const h = Math.max(bot - (cb.y0 - 40), 2 * half / 1.3), w = h * 1.3;
  return { w, h, cx: 0, cy: bot - h / 2 - B.y };
}
function openHQ() {
  G = null; M = null; CTX = null; ov.hidden = true;
  for (const s of ['#hud-top', '#hud-cmd', '#hud-pilot', '#armhint', '#btn-air']) $(s).hidden = true;
  $('#radio').innerHTML = ''; radioQ = [];
  $('#hq').hidden = false;
  renderHQ();
  setTimeout(() => { buildHQGround(); drawHQView(); }, 30);
}
function buildHQGround() {
  buildMap(founded() ? baseSpec() : SAVE.stage ? lfCaveSpec() : lfValleySpec()); renderGround(); renderBrush();
  const B = BASE_B, v = hqView(), x0 = B.x + v.cx - v.w / 2, y0 = B.y + v.cy - v.h / 2;
  hqGround = document.createElement('canvas'); hqGround.width = 1300; hqGround.height = 1000;
  const g = hqGround.getContext('2d');
  g.drawImage(groundCv, x0, y0, v.w, v.h, 0, 0, 1300, 1000);
  g.globalAlpha = 0.94; g.drawImage(brushCv, x0, y0, v.w, v.h, 0, 0, 1300, 1000); g.globalAlpha = 1;
  groundCv = null; brushCv = null; gctx = null;
}
function drawPlot(id, k) {
  const B = BASE_B, [dx, dy] = bldAt(id), [w, h] = BLD[id].size, x = B.x + dx, y = B.y + dy;
  ctx.save(); ctx.setLineDash([10 * k, 8 * k]); ctx.strokeStyle = 'rgba(220,178,78,.6)'; ctx.lineWidth = 3 * k; ctx.strokeRect(x - w * 0.4, y - h * 0.4, w * 0.8, h * 0.8); ctx.setLineDash([]);
  ctx.fillStyle = 'rgba(220,178,78,.9)'; ctx.font = `600 ${20 * k}px "Barlow Condensed", "Arial Narrow", sans-serif`; ctx.textAlign = 'center';
  ctx.fillText('+ ' + BLD[id].name.toUpperCase(), x, y + 7 * k);
  ctx.restore();
}
function tagAt(txt, x, y, k) {
  ctx.font = `600 ${19 * k}px "IBM Plex Mono", monospace`; ctx.textAlign = 'center';
  const w = ctx.measureText(txt).width + 14 * k;
  ctx.fillStyle = 'rgba(8,11,10,.8)'; ctx.fillRect(x - w / 2, y - 15 * k, w, 22 * k);
  ctx.fillStyle = '#e6dfcb'; ctx.fillText(txt, x, y + 1 * k);
}
function drawRingStatic(cx, cy, R, style, team, buried, gate) {
  const geo = ringGeom(cx, cy, R, [gate ?? Math.PI / 2]), K = WALL_KIT[style];
  for (const s of geo.segs) if (!buried || !buried(s)) drawWall(Object.assign({}, s, { style, th: K.th, team, hp: 1, maxHp: 1 }));
}
function drawBuildFx(f) {
  const k = clamp((performance.now() - f.t0) / 1600, 0, 1), a = 1 - k;
  ctx.save(); ctx.translate(f.x, f.y);
  ctx.globalAlpha = a; ctx.strokeStyle = '#c9a24a'; ctx.lineWidth = 2;
  const hw = f.w / 2, hh = f.h / 2;
  for (let x = -hw; x <= hw + 0.1; x += f.w / 6) { ctx.beginPath(); ctx.moveTo(x, -hh); ctx.lineTo(x, hh); ctx.stroke(); }
  for (let y = -hh; y <= hh + 0.1; y += f.h / 4) { ctx.beginPath(); ctx.moveTo(-hw, y); ctx.lineTo(hw, y); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(-hw, -hh); ctx.lineTo(hw, hh); ctx.moveTo(hw, -hh); ctx.lineTo(-hw, hh); ctx.stroke();
  const rnd = mulberry32(((k * 24) | 0) + 3);
  for (let i = 0; i < 10; i++) { ctx.globalAlpha = a * 0.55; ctx.fillStyle = 'rgb(170,160,130)'; ctx.beginPath(); ctx.arc((rnd() - 0.5) * f.w * 1.2, (rnd() - 0.5) * f.h * 1.2, 6 + rnd() * 14 * (0.5 + k), 0, TAU); ctx.fill(); }
  for (let i = 0; i < 6; i++) { ctx.globalAlpha = a; ctx.fillStyle = '#ffe2a0'; ctx.fillRect((rnd() - 0.5) * f.w, (rnd() - 0.5) * f.h, 3, 3); }
  ctx.restore();
}
function startBuildFx(target, x, y, w, h) {
  buildFx = { target, x, y, w, h, t0: performance.now() };
  const step = () => {
    if (!buildFx || buildFx.target !== target) return;
    redrawTarget(target);
    if (performance.now() - buildFx.t0 < 1600) requestAnimationFrame(step); else { buildFx = null; redrawTarget(target); }
  };
  requestAnimationFrame(step);
}
function redrawTarget(target) {
  if (target === 'base') { drawHQView(); return; }
  const c = document.querySelector(`canvas[data-sv="${target}"]`); if (c) drawSitePreview(c, siteDef(target));
}
function drawSquadAt(s, x, y, ss, face) {
  const p = poolOf(s.key), sq = { color: p.color, weapon: TYPES[s.type].weapon };
  FORM.forEach(f => { ctx.save(); ctx.translate(x + f[0] * ss, y + f[1] * ss); ctx.scale(ss, ss); drawSoldier({ x: 0, y: 0, face: face ?? -Math.PI / 2, moving: false, walk: 0, squad: sq }); ctx.restore(); });
}
function drawBaseView(x, cw, chh) {
  if (!hqGround) return;
  x.drawImage(hqGround, 0, 0, cw, chh);
  const B = BASE_B, v = hqView(), sc = cw / v.w, k = v.w / 860, tk = Math.max(1, k * 0.85), ss = 1.5 * Math.max(1, k * 0.8);
  ctx = x; x.setTransform(sc, 0, 0, sc, -(B.x + v.cx - v.w / 2) * sc, -(B.y + v.cy - v.h / 2) * sc);
  if (!founded()) {
    if (SAVE.stage) { SAVE.squads.forEach((s, i) => drawSquadAt(s, 930 + i * 48, 1000, ss)); ctx.save(); ctx.translate(1000, 990); ctx.scale(1.25, 1.25); drawMech({ x: 0, y: 0, face: 1.6, aim: 1.4, legT: 0, moving: false, spin: 0, heat: 0, downed: false }, false); ctx.restore(); tagAt('CAVES: STILL THEIRS', 1000, 1300, tk); tagAt('FIRST CREW CAMP', 1000, 870, tk); }
    else { tagAt('OSKAI CAMP', 1000, 900, tk); tagAt('CAVES IN THE CLIFF', 1000, 1190, tk); }
    ctx = worldCtx; return;
  }
  if (B_('walls')) { const st = WALL_STYLE[B_('walls')], K = WALL_KIT[st]; for (const s of wallLineSegs(wallPts(), wallGate())) drawWall(Object.assign({}, s, { style: st, th: K.th, team: 'p', hp: 1, maxHp: 1 })); }
  for (const [tx, ty] of turretRing()) drawTurret({ x: tx, y: ty, aim: Math.atan2(ty - 900, tx - 1000) }, false);
  for (const [tx, ty] of wallTowers()) drawTurret({ x: tx, y: ty, aim: Math.atan2(ty - 900, tx - 1000), tower: true }, false);
  for (const id of BASE_ENT) if (isBuilt(id)) { const [dx, dy] = bldCore(id); drawBuilding({ type: id, lv: B_(id), x: B.x + dx, y: B.y + dy }); }
  for (const id of [...OUTDOOR, 'comms', 'armory', 'power']) if (!B_(id) && !bldQueued(id) && B_('cmd') >= BLD[id].plot) drawPlot(id, Math.max(1, k * 0.8));
  const [hx, hy] = roomOf('hangar');
  drawTruck(986, 940, -Math.PI / 2, 'flat'); drawTruck(1014, clearBox().y0 + 130, Math.PI / 2, 'box');
  SAVE.squads.forEach((s, i) => drawSquadAt(s, 1058 + i * 40, 830, ss));
  SAVE.garrison.forEach((s, i) => { const p = [[938, 1000], [1052, 1074]][i % 2]; drawSquadAt(s, p[0], p[1], ss, Math.PI / 2 * 3); });
  if (hqTab === 'base') {
    for (const id of ['cmd', 'motor', 'barracks', 'hangar', 'garage', 'wyard', 'pad', 'mine', 'comms', 'med', 'refinery', 'depot', 'quarters', 'armory', 'power', 'training']) if (isBuilt(id)) { const [dx, dy] = BLD[id].at, h = BLD[id].size[1]; tagAt(id === 'hangar' && B_(id) ? 'MECH HANGAR' : BLD[id].lv[id === 'mine' ? Math.min(2, B_(id)) : B_(id)].n.toUpperCase(), B.x + dx, B.y + dy + (id === 'pad' ? 0 : id === 'comms' ? 46 : id === 'motor' ? 52 : h * 0.42 + 18 * tk), tk); }
    if (B_('mine') >= 3) tagAt('KYTHITE MINE', 296, 986, tk);
    if (B_('walls')) tagAt(BLD.walls.lv[B_('walls')].n.toUpperCase() + ' · GATE', B.x, wallBox().y0 + 44 * tk, tk);
    else if (B_('cmd') >= 3 && !bldQueued('walls')) drawPlot('walls', tk);
    if (!B_('defense') && !bldQueued('defense')) drawPlot('defense', tk);
    for (const q of SAVE.building || []) { const [dx, dy] = bldAt(q.id), h = BLD[q.id].size[1]; tagAt('READY TOMORROW', B.x + dx, B.y + dy - Math.min(h, 130) * 0.42 - 6 * tk, tk); }
    if (hqSel) { const [dx, dy] = bldAt(hqSel), [w, h] = selBox(hqSel); ctx.save(); ctx.strokeStyle = 'rgba(232,196,96,.95)'; ctx.lineWidth = 3 * tk; ctx.setLineDash([12 * tk, 7 * tk]); ctx.strokeRect(B.x + dx - w / 2, B.y + dy - h / 2, w, h); ctx.restore(); }
  }
  if (buildFx && buildFx.target === 'base') drawBuildFx(buildFx);
  ctx = worldCtx;
}
// ---------- the region map (V25) ----------
// A survey sheet of the country around the Kessel Spur, RGN.W x RGN.H kilometres. SITES[].mx/my and MAIN_POS are
// kilometres on this sheet. Drag to pan, pinch or wheel to zoom, tap a site to open its card.
// The terrain is painted once at low resolution (used while dragging) and again at screen resolution for the
// current view once the map stops moving. Routes, markers, labels, grid references and the scale bar are drawn on
// top every frame at a constant screen size.
const RGN = { W: 150, H: 182, LO: 7, SMAX: 14 };
const RV = { cx: null, cy: null, s: null, sel: null, fw: 0, fh: 0, anim: null, hint: true, edge: [] };   // centre (km), scale (CSS px per km)
let rgLo = null, rgHi = null, rgHiT = 0, RGF = null;
function rgBlob(cx, cy, rx, ry, rot, seed, k, n) {
  const r = mulberry32(seed), ph = [r() * TAU, r() * TAU, r() * TAU, r() * TAU], out = [], N = n || 56;
  for (let i = 0; i < N; i++) {
    const a = i / N * TAU, w = 1 + Math.sin(a * 2 + ph[0]) * 0.07 + Math.sin(a * 3 + ph[1] + k * 1.7) * 0.07 + Math.sin(a * 5 + ph[2]) * 0.045 + Math.sin(a * 9 + ph[3] + k) * 0.02;
    const x = Math.cos(a) * rx * k * w, y = Math.sin(a) * ry * k * w;
    out.push([cx + x * Math.cos(rot) - y * Math.sin(rot), cy + x * Math.sin(rot) + y * Math.cos(rot)]);
  }
  return out;
}
function rgClosed(g, pts) {
  const n = pts.length, m = i => [(pts[i % n][0] + pts[(i + 1) % n][0]) / 2, (pts[i % n][1] + pts[(i + 1) % n][1]) / 2];
  g.beginPath(); const s = m(0); g.moveTo(s[0], s[1]);
  for (let i = 1; i <= n; i++) { const p = pts[i % n], q = m(i); g.quadraticCurveTo(p[0], p[1], q[0], q[1]); }
  g.closePath();
}
function rgSpline(pts, k) {
  const out = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let j = 0; j < k; j++) { const t = j / k, t2 = t * t, t3 = t2 * t; out.push([0, 1].map(d => 0.5 * (2 * p1[d] + (p2[d] - p0[d]) * t + (2 * p0[d] - 5 * p1[d] + 4 * p2[d] - p3[d]) * t2 + (3 * p1[d] - p0[d] - 3 * p2[d] + p3[d]) * t3))); }
  }
  out.push(pts[pts.length - 1].slice()); return out;
}
function rgLine(g, pts) { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); }
// the country itself: built once, in kilometres
function rgFeat() {
  if (RGF) return RGF;
  const F = RGF = {}, rnd = mulberry32(25017);
  // the west coast: sea west of coast(y), an estuary where the Blackwater meets it below Saltmarsh Cut
  F.coast = y => 12.5 + Math.sin(y * 0.052 + 0.7) * 4.2 + Math.sin(y * 0.16 + 2) * 1.8 + Math.max(0, 1 - Math.abs(y - 122) / 7) * 6.5;
  F.flat = y => y < 70 ? 0.6 : 0.6 + Math.min(1, (y - 70) / 20) * 1.6;              // tidal flats between the sea and the shore
  F.marshW = y => y < 80 ? 0 : Math.min(1, (y - 80) / 14) * (15 + Math.sin(y * 0.11) * 4);   // the west marsh behind the shore
  F.inSea = (x, y) => x < F.coast(y) - F.flat(y);
  F.inMarsh = (x, y) => x >= F.coast(y) && x < F.coast(y) + F.marshW(y);
  // rivers (km), widest downstream
  F.rivers = [
    { w0: 0.5, w1: 1.35, pts: rgSpline([[57, -3], [53, 12], [48, 26], [43, 40], [39, 51], [36.3, 60.3], [37, 66], [41, 72], [46, 78], [51, 85], [55, 91], [54, 98], [49, 102.5], [42, 102.5], [37, 98.5], [35, 93.5], [31, 94.5], [28.5, 101], [27, 109], [25.6, 116], [22, 121], [16, 123], [6, 124]], 8) },
    { w0: 0.42, w1: 1.1, pts: rgSpline([[99, -3], [97, 14], [97.5, 26], [95.5, 40], [93.5, 54], [95, 66], [99.5, 75], [102, 85], [103.5, 95], [107, 104], [114, 108.5], [123, 110.5], [133, 112], [143, 116], [154, 118]], 8) },
    { w0: 0.16, w1: 0.38, pts: rgSpline([[73.5, 108.5], [67, 106.5], [61, 104], [57, 101], [54.6, 98.6]], 8) },
    { w0: 0.14, w1: 0.32, pts: rgSpline([[60, 61], [55, 67], [50, 72], [46.5, 77.5]], 8) },
    { w0: 0.12, w1: 0.28, pts: rgSpline([[20, 66], [22.5, 76], [26, 86], [31, 94.3]], 8) },
    { w0: 0.12, w1: 0.3, pts: rgSpline([[84, 38], [88, 47], [91, 54], [93.6, 56]], 8) },
  ];
  // high ground: nested contour blobs
  F.hills = [
    { c: [80, 123.5], rx: 45, ry: 9.5, rot: -0.05, lv: 6, seed: 11, cliff: [55, 104] },   // the Kessel Spur, a cliff on its north face
    { c: [52, 51], rx: 13, ry: 9, rot: 0.35, lv: 4, seed: 12 },                            // Thornback hills
    { c: [80, 74], rx: 4.6, ry: 15, rot: 0.18, lv: 3, seed: 13 },                          // the ridge at Ridge 9
    { c: [62, 85], rx: 8.5, ry: 3.6, rot: -0.45, lv: 2, seed: 14 },                        // the burnt ridge
    { c: [76, 7], rx: 90, ry: 15, rot: 0.02, lv: 5, seed: 15 },                            // the northern highlands
    { c: [34, 24], rx: 12, ry: 8, rot: -0.3, lv: 4, seed: 16 }, { c: [130, 20], rx: 16, ry: 10, rot: 0.2, lv: 5, seed: 17 }, { c: [143, 50], rx: 8, ry: 13, rot: 0, lv: 3, seed: 18 },
    { c: [62, 152], rx: 20, ry: 8, rot: 0.15, lv: 3, seed: 19 }, { c: [138, 158], rx: 16, ry: 8, rot: -0.2, lv: 3, seed: 20 }, { c: [94, 161], rx: 10, ry: 6, rot: 0.4, lv: 2, seed: 21 },
    { c: [118, 64], rx: 6, ry: 4, rot: 0.6, lv: 2, seed: 22 }, { c: [66, 34], rx: 7, ry: 5, rot: -0.2, lv: 3, seed: 23 },
  ];
  for (const h of F.hills) h.rings = Array.from({ length: h.lv }, (_, i) => rgBlob(h.c[0], h.c[1], h.rx, h.ry, h.rot, h.seed, 1 - i / h.lv * 0.82, 64));
  // escarpments: the east scarp (Deephollow sits at its foot) and the Glassfall scarp (the Blackwater falls over it)
  F.scarpE = y => 129 + Math.sin(y * 0.21) * 2.4 + Math.sin(y * 0.55 + 1) * 1.1 - Math.max(0, 1 - Math.abs(y - 97) / 6) * 2.4;
  F.scarpG = x => 59.4 + Math.sin(x * 0.35) * 0.9 + Math.sin(x * 0.9) * 0.35;
  F.crater = { x: 106, y: 33, r: 7.2 };
  F.quarry = { x: 108, y: 82 };
  F.sink = { x: 118, y: 139, r: 12.5 };
  // scattered things, seeded once
  const land = (x, y) => !F.inSea(x, y) && !F.inMarsh(x, y);
  F.trees = []; for (let i = 0; i < 9500; i++) { const x = rnd() * RGN.W, y = rnd() * RGN.H; if (!land(x, y) || hyp(x - F.crater.x, y - F.crater.y) < F.crater.r + 0.6) continue; F.trees.push([x, y, 0.35 + rnd() * 1.25, rnd() * 3, (rnd() * 4) | 0, 0.45 + rnd() * 0.45]); }
  F.reeds = []; for (let i = 0; i < 2600; i++) { const y = 80 + rnd() * 92, x = F.coast(y) + rnd() * F.marshW(y); if (F.marshW(y) > 0.5) F.reeds.push([x, y, rnd()]); }
  F.pools = []; for (let i = 0; i < 150; i++) { const y = 84 + rnd() * 88, x = F.coast(y) + 0.5 + rnd() * Math.max(0, F.marshW(y) - 1); if (F.marshW(y) > 2) F.pools.push([x, y, 0.25 + rnd() * 1.1, 0.15 + rnd() * 0.5, rnd() * 3]); }
  F.waves = []; for (let i = 0; i < 260; i++) { const y = rnd() * RGN.H, x = rnd() * (F.coast(y) - F.flat(y) - 1); if (x > 0.5) F.waves.push([x, y, 0.6 + rnd() * 1.4]); }
  F.holes = []; for (let i = 0; i < 400 && F.holes.length < 52; i++) { const a = rnd() * TAU, d = Math.sqrt(rnd()) * F.sink.r, x = F.sink.x + Math.cos(a) * d * 1.25, y = F.sink.y + Math.sin(a) * d * 0.8; if (y < 132 && x < 124) continue; if (F.holes.some(([hx, hy, hr]) => hyp(hx - x, hy - y) < hr + 1)) continue; F.holes.push([x, y, 0.3 + rnd() * 0.9, rnd() < 0.3]); }
  F.city = []; for (let i = 0; i < 300; i++) { const a = rnd() * TAU, r = 3.1 + rnd() * 3.1; F.city.push([F.crater.x + Math.cos(a) * r, F.crater.y + Math.sin(a) * r, a, 0.16 + rnd() * 0.22, rnd() < 0.18]); }
  F.burnt = []; for (let i = 0; i < 260; i++) { const a = rnd() * TAU, d = Math.sqrt(rnd()), x = 62 + Math.cos(a) * d * 10, y = 85 + Math.sin(a) * d * 4.6; F.burnt.push([x, y, rnd()]); }
  F.glints = []; for (let i = 0; i < 18; i++) F.glints.push([33.6 + rnd() * 5.4, F.scarpG(36) - 0.5 + rnd() * 1.1, rnd()]);
  // Oskai footpaths between the old villages, and the old Kestrel road to the open cut
  F.trails = [
    [[36.5, 62.5], [42, 56], [50, 54], [54, 54]], [[54, 54], [64, 60], [74, 68], [79, 77]], [[79, 77], [86, 62], [93, 48], [100, 38], [106, 33]],
    [[45, 95], [41, 84], [38, 72], [36.5, 62.5]], [[45, 95], [36, 104], [30, 112], [25, 118]], [[124, 97], [116, 92], [108, 82]], [[124, 97], [126, 110], [124, 124], [117, 139]],
    [[54, 54], [58, 70], [61, 85]], [[106, 33], [116, 46], [118, 60], [112, 72], [108, 82]],
  ].map(p => rgSpline(p, 6));
  F.road = rgSpline([[75, 112], [70, 102], [65, 93], [61, 85]], 6);   // the old Kestrel haul road
  // the survey reaches about this far from what we have walked; beyond it the sheet is guesswork
  F.seen = [[MAIN_POS.mx, MAIN_POS.my, 34], ...SITES.map(s => [s.mx, s.my, 22]), [60, 90, 24], [95, 100, 22]];
  F.names = [
    { t: 'KESSEL SPUR', x: 98, y: 125.5, big: 1 }, { t: 'NORTHERN HIGHLANDS', x: 76, y: 11, big: 1 }, { t: 'WEST MARSH', x: 25, y: 140, big: 1 },
    { t: 'WESTERN SHALLOWS', x: 5.2, y: 70, rot: -Math.PI / 2, big: 1 }, { t: 'EAST SCARP', x: 136, y: 84, rot: Math.PI / 2 },
    { t: 'BLACKWATER', x: 46.5, y: 75.5, rot: 0.85 }, { t: 'THORNBACK HILLS', x: 50, y: 42.5 }, { t: 'SINKHOLE FIELD', x: 119, y: 152.5 },
    { t: 'KETHRA CRATER', x: 106, y: 43.5 }, { t: 'BURNT RIDGE', x: 64, y: 91 }, { t: 'GLASSFALL SCARP', x: 22, y: 56 }, { t: 'TIDAL FLATS', x: 13, y: 104, rot: -1.35 },
    { t: 'UNSURVEYED', x: 132, y: 162, fog: 1 }, { t: 'UNSURVEYED', x: 20, y: 8, fog: 1 }, { t: 'UNSURVEYED', x: 140, y: 30, fog: 1 }, { t: 'UNSURVEYED', x: 70, y: 166, fog: 1 },
  ];
  return F;
}
// paint the terrain into g, whose transform maps kilometres to pixels; k = kilometres per device pixel, bb = [x0, y0, x1, y1] to cull against
function rgPaint(g, k, bb) {
  const F = rgFeat(), inb = (x, y, r) => x + r > bb[0] && x - r < bb[2] && y + r > bb[1] && y - r < bb[3], hw = v => Math.max(v, k);
  g.fillStyle = '#121a15'; g.fillRect(0, 0, RGN.W, RGN.H);
  // the lowlands along the rivers sit darker under the canopy
  g.lineCap = 'round'; g.lineJoin = 'round';
  for (const r of F.rivers) { rgLine(g, r.pts); g.strokeStyle = 'rgba(6,10,8,.32)'; g.lineWidth = 3 + r.w1 * 3; g.stroke(); }
  // the canopy
  const greens = ['#17221a', '#0f1611', '#1b271d', '#141d16'];
  for (const [x, y, r, a, c, al] of F.trees) { if (!inb(x, y, r)) continue; g.globalAlpha = al; g.fillStyle = greens[c]; g.beginPath(); g.ellipse(x, y, r, r * 0.72, a, 0, TAU); g.fill(); }
  g.globalAlpha = 1;
  // high ground: each contour a little lighter, index contours a little stronger
  for (const h of F.hills) {
    if (!inb(h.c[0], h.c[1], Math.max(h.rx, h.ry) * 1.2)) continue;
    h.rings.forEach((pts, i) => { rgClosed(g, pts); g.fillStyle = `rgba(92,90,74,${0.07 + i * 0.012})`; g.fill(); g.strokeStyle = i % 2 ? 'rgba(200,190,160,.09)' : 'rgba(200,190,160,.16)'; g.lineWidth = hw(k * (i % 2 ? 1 : 1.4)); g.stroke(); });
    if (h.cliff) {   // the Spur's north face: hachures running down off the outer contour
      g.strokeStyle = 'rgba(10,9,7,.5)'; g.lineWidth = hw(0.12);
      const north = h.rings[0].filter(q => q[1] < h.c[1]).sort((a, b) => a[0] - b[0]);
      for (let x = h.cliff[0]; x < h.cliff[1]; x += 0.6) {
        const i = north.findIndex(q => q[0] >= x); if (i < 1) continue;
        const a = north[i - 1], b = north[i], y = a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0] || 1), l = 0.8 + ((x * 7.7) % 1) * 0.6;
        g.beginPath(); g.moveTo(x, y + 0.35); g.lineTo(x + 0.08, y - l); g.stroke();
      }
    }
  }
  // the east scarp: a plateau with a cliff along its west edge
  if (bb[2] > 118) {
    g.beginPath(); g.moveTo(RGN.W + 1, 50); for (let y = 50; y <= 124; y += 1) g.lineTo(F.scarpE(y) + (y < 56 ? (56 - y) * 1.2 : y > 118 ? (y - 118) * 1.4 : 0), y); g.lineTo(RGN.W + 1, 124); g.closePath();
    g.fillStyle = 'rgba(96,92,76,.2)'; g.fill(); g.strokeStyle = 'rgba(200,190,160,.18)'; g.lineWidth = hw(k * 1.4); g.stroke();
    g.strokeStyle = 'rgba(10,9,7,.55)'; g.lineWidth = hw(0.14);
    for (let y = 56; y <= 118; y += 0.55) { const x = F.scarpE(y); g.beginPath(); g.moveTo(x, y); g.lineTo(x - 1.2, y + 0.15); g.stroke(); }
  }
  // the Glassfall scarp: the Blackwater drops over it
  if (bb[0] < 56 && bb[1] < 64) {
    g.beginPath(); g.moveTo(15, 44); for (let x = 15; x <= 55; x += 1) g.lineTo(x, F.scarpG(x)); g.lineTo(55, 44); g.closePath();
    const gr = g.createLinearGradient(0, 60, 0, 44); gr.addColorStop(0, 'rgba(96,92,76,.22)'); gr.addColorStop(1, 'rgba(96,92,76,0)'); g.fillStyle = gr; g.fill();
    g.strokeStyle = 'rgba(10,9,7,.55)'; g.lineWidth = hw(0.13);
    for (let x = 17; x <= 53; x += 0.5) { const y = F.scarpG(x); g.beginPath(); g.moveTo(x, y); g.lineTo(x + 0.1, y + 1.1); g.stroke(); }
    g.strokeStyle = 'rgba(200,190,160,.2)'; g.lineWidth = hw(k * 1.4); g.beginPath(); for (let x = 17; x <= 53; x += 1) x === 17 ? g.moveTo(x, F.scarpG(x)) : g.lineTo(x, F.scarpG(x)); g.stroke();
  }
  // the burnt ridge around the old Kestrel cut
  if (inb(62, 85, 12)) {
    rgClosed(g, rgBlob(62, 85, 10.5, 5, -0.45, 31, 1, 48)); g.fillStyle = 'rgba(58,50,42,.55)'; g.fill();
    for (const [x, y, v] of F.burnt) { g.fillStyle = v < 0.5 ? 'rgba(8,7,6,.6)' : 'rgba(90,80,66,.35)'; g.beginPath(); g.arc(x, y, 0.12 + v * 0.22, 0, TAU); g.fill(); }
    g.strokeStyle = 'rgba(90,80,66,.6)'; g.lineWidth = hw(0.16); for (let i = 0; i < 3; i++) { rgClosed(g, rgBlob(61.4, 85.3, 2.2 - i * 0.6, 1.4 - i * 0.38, -0.45, 32, 1, 24)); g.fillStyle = ['#3a362f', '#33302a', '#2c2924'][i]; g.fill(); g.stroke(); }
  }
  // Old Quarry 3: a stepped pit and spoil heaps
  if (inb(F.quarry.x, F.quarry.y, 5)) {
    const Q = F.quarry;
    for (let i = 0; i < 3; i++) { rgClosed(g, rgBlob(Q.x, Q.y, 2.4 - i * 0.7, 1.7 - i * 0.48, 0.3, 41, 1, 28)); g.fillStyle = ['#3d3b34', '#34322c', '#2a2824'][i]; g.fill(); g.strokeStyle = 'rgba(170,160,135,.22)'; g.lineWidth = hw(0.08); g.stroke(); }
    for (const [dx, dy, r] of [[3.4, -0.6, 0.8], [3.1, 1.2, 0.6], [-3.2, 1.4, 0.7]]) { g.fillStyle = '#3a3830'; g.beginPath(); g.ellipse(Q.x + dx, Q.y + dy, r, r * 0.7, 0.4, 0, TAU); g.fill(); }
  }
  // the sinkhole field south-east of the Spur, some of them sweating crude
  if (inb(F.sink.x, F.sink.y, F.sink.r * 1.4)) {
    for (const [x, y, r, oil] of F.holes) {
      g.fillStyle = 'rgba(80,74,58,.35)'; g.beginPath(); g.arc(x, y, r * 1.35, 0, TAU); g.fill();
      g.fillStyle = oil ? '#0b0910' : '#070908'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
      if (oil) { g.strokeStyle = 'rgba(120,96,150,.45)'; g.lineWidth = hw(0.08); g.beginPath(); g.arc(x - r * 0.2, y - r * 0.2, r * 0.55, 0.4, 2.6); g.stroke(); }
    }
  }
  // Kethra: a crater city in terraces round a violet floor
  if (inb(F.crater.x, F.crater.y, 14)) {
    const C = F.crater;
    for (const [r, a] of [[C.r + 4.2, 0.1], [C.r + 2.4, 0.16]]) { rgClosed(g, rgBlob(C.x, C.y, r, r * 0.94, 0, 51 + r, 1, 48)); g.strokeStyle = `rgba(200,190,160,${a})`; g.lineWidth = hw(k * 1.2); g.stroke(); }
    g.fillStyle = '#3c382f'; g.beginPath(); g.arc(C.x, C.y, C.r + 0.9, 0, TAU); g.fill();
    for (let i = 0; i < 5; i++) { const r = C.r - i * 1.05; g.fillStyle = ['#2f2c25', '#2b2822', '#27241f', '#23201c', '#201d1a'][i]; g.beginPath(); g.arc(C.x, C.y, r, 0, TAU); g.fill(); g.strokeStyle = 'rgba(170,160,135,.18)'; g.lineWidth = hw(0.06); g.stroke(); }
    for (const [x, y, a, s] of F.city) { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = '#4a4536'; g.fillRect(-s, -s * 0.7, s * 2, s * 1.4); g.restore(); }
    g.fillStyle = '#3a3148'; g.beginPath(); g.arc(C.x, C.y, 2.2, 0, TAU); g.fill();
    g.fillStyle = 'rgba(160,130,220,.55)'; for (let i = 0; i < 12; i++) { const a = i * 2.4, d = 0.4 + (i % 4) * 0.42; g.beginPath(); g.arc(C.x + Math.cos(a) * d, C.y + Math.sin(a) * d, 0.12, 0, TAU); g.fill(); }
    for (const [x, y, , , lit] of F.city) if (lit) { const gr = g.createRadialGradient(x, y, 0, x, y, 0.5); gr.addColorStop(0, 'rgba(240,180,90,.42)'); gr.addColorStop(1, 'rgba(240,180,90,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, 0.5, 0, TAU); g.fill(); }
  }
  // Deephollow: a hollow at the foot of the east scarp
  if (inb(124, 97, 4)) { g.fillStyle = 'rgba(6,7,6,.6)'; g.beginPath(); g.ellipse(124.2, 97, 2, 1.6, 0.3, 0, TAU); g.fill(); g.strokeStyle = 'rgba(170,160,135,.22)'; g.lineWidth = hw(0.1); g.stroke(); }
  // the west marsh: reed beds and standing pools behind the tidal flats
  if (bb[0] < 45 && bb[3] > 78) {
    g.beginPath(); g.moveTo(F.coast(78), 78); for (let y = 78; y <= RGN.H + 1; y += 1) g.lineTo(F.coast(y) + F.marshW(y), y); for (let y = RGN.H + 1; y >= 78; y -= 1) g.lineTo(F.coast(y) - 0.2, y); g.closePath();
    g.fillStyle = 'rgba(30,40,34,.92)'; g.fill();
    for (const [x, y, rx, ry, a] of F.pools) { if (!inb(x, y, rx)) continue; g.fillStyle = '#16211f'; g.beginPath(); g.ellipse(x, y, rx, ry, a, 0, TAU); g.fill(); }
    g.strokeStyle = 'rgba(120,130,96,.35)'; g.lineWidth = hw(0.07);
    for (const [x, y, v] of F.reeds) { if (!inb(x, y, 1)) continue; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 0.1, y - 0.45 - v * 0.3); g.moveTo(x + 0.2, y); g.lineTo(x + 0.3, y - 0.35 - v * 0.2); g.stroke(); }
  }
  // the sea, the tidal flats and the shore
  if (bb[0] < 30) {
    g.beginPath(); g.moveTo(-1, -1); for (let y = -1; y <= RGN.H + 1; y += 1) g.lineTo(F.coast(y), y); g.lineTo(-1, RGN.H + 1); g.closePath(); g.fillStyle = '#2a2b24'; g.fill();
    g.fillStyle = 'rgba(150,140,110,.18)'; for (let y = 60; y < RGN.H; y += 0.9) for (let k2 = 0; k2 < 2; k2++) { const x = F.coast(y) - F.flat(y) * ((y * 7.3 + k2 * 3.1) % 1); g.fillRect(x, y + k2 * 0.4, 0.12, 0.12); }
  }
  // rivers: dark banks, then water, widening downstream
  for (const r of F.rivers) {
    const n = r.pts.length;
    for (const [col, pad, mn] of [['rgba(26,24,19,.95)', 0.5, 3], ['#22393a', 0, 1.6], ['rgba(130,165,160,.16)', -0.6, 0]]) {
      g.strokeStyle = col;
      for (let i = 0; i < n - 1; i += 6) { const t = i / (n - 1), w = r.w0 + (r.w1 - r.w0) * t; g.lineWidth = Math.max(pad < 0 ? w * 0.25 : w + pad, k * mn * (r.w1 > 1 ? 1 : 0.7)); rgLine(g, r.pts.slice(i, Math.min(n, i + 7))); g.stroke(); }
    }
  }
  if (bb[0] < 30) {
    g.beginPath(); g.moveTo(-1, -1); for (let y = -1; y <= RGN.H + 1; y += 1) g.lineTo(F.coast(y) - F.flat(y), y); g.lineTo(-1, RGN.H + 1); g.closePath(); g.fillStyle = '#0a1519'; g.fill();
    for (const d of [2.5, 6, 11]) { g.beginPath(); for (let y = -1; y <= RGN.H + 1; y += 2) { const x = F.coast(y) - F.flat(y) - d - Math.sin(y * 0.09 + d) * d * 0.25; y < 0 ? g.moveTo(x, y) : g.lineTo(x, y); } g.strokeStyle = 'rgba(120,160,170,.14)'; g.lineWidth = hw(k * 1.2); g.stroke(); }
    g.strokeStyle = 'rgba(150,170,160,.12)'; g.lineWidth = hw(0.08); for (const [x, y, l] of F.waves) { g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y - 0.25, x + l, y); g.stroke(); }
    g.beginPath(); for (let y = -1; y <= RGN.H + 1; y += 1) { const x = F.coast(y) - F.flat(y); y < 0 ? g.moveTo(x, y) : g.lineTo(x, y); } g.strokeStyle = 'rgba(190,205,190,.36)'; g.lineWidth = hw(k * 1.5); g.stroke();
  }
  // Glassfall: white water over the shelf, the pool at its foot, starglass glinting in the rock
  if (inb(36.4, 61, 3)) {
    g.fillStyle = '#26403f'; g.beginPath(); g.ellipse(36.7, 62.2, 1.1, 0.85, 0.2, 0, TAU); g.fill();
    g.strokeStyle = 'rgba(220,230,220,.6)'; g.lineWidth = hw(0.07); for (let i = 0; i < 6; i++) { const x = 35.9 + i * 0.16; g.beginPath(); g.moveTo(x, 59.9); g.lineTo(x + 0.05, 61.2); g.stroke(); }
    for (const [x, y, v] of F.glints) { g.fillStyle = `rgba(143,210,200,${0.45 + v * 0.4})`; g.beginPath(); g.moveTo(x, y - 0.22); g.lineTo(x + 0.12, y); g.lineTo(x, y + 0.22); g.lineTo(x - 0.12, y); g.fill(); }
  }
  // Blackwater Bend's stilt village sits on the inside of the bend
  if (inb(45, 95, 3)) { g.fillStyle = 'rgba(80,70,52,.7)'; for (let i = 0; i < 14; i++) { const a = i * 2.39, d = 0.5 + (i % 5) * 0.32; g.fillRect(45 + Math.cos(a) * d * 1.3 - 0.13, 95.3 + Math.sin(a) * d - 0.1, 0.26, 0.2); } }
  // footpaths and the old haul road
  g.setLineDash([0.01, 0.6]); g.lineCap = 'round'; g.strokeStyle = 'rgba(206,186,140,.34)'; g.lineWidth = hw(0.17);
  for (const p of F.trails) { rgLine(g, p); g.stroke(); }
  g.setLineDash([]); g.strokeStyle = 'rgba(120,108,86,.45)'; g.lineWidth = hw(0.22); rgLine(g, F.road); g.stroke();
  // clearings round every claim and round Scrapline Main
  for (const [x, y, r] of [[MAIN_POS.mx, MAIN_POS.my, 2.6], ...SITES.map(s => [s.mx, s.my, 1.7])]) { if (!inb(x, y, r)) continue; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(84,80,62,.55)'); gr.addColorStop(1, 'rgba(84,80,62,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
  // what nobody has walked yet: the sheet fades out
  g.drawImage(rgFog(), 0, 0, RGN.W, RGN.H);
}
let rgFogCv = null;
function rgFog() {
  if (rgFogCv) return rgFogCv;
  const F = rgFeat(), K = 2, c = document.createElement('canvas'); c.width = RGN.W * K; c.height = RGN.H * K;
  const g = c.getContext('2d'); g.fillStyle = 'rgba(7,9,8,.66)'; g.fillRect(0, 0, c.width, c.height);
  g.globalCompositeOperation = 'destination-out';
  for (const [x, y, r] of F.seen) { const gr = g.createRadialGradient(x * K, y * K, r * K * 0.45, x * K, y * K, r * K); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x * K, y * K, r * K, 0, TAU); g.fill(); }
  return (rgFogCv = c);
}
function rgLoCv() {
  if (rgLo) return rgLo;
  const c = document.createElement('canvas'); c.width = RGN.W * RGN.LO; c.height = RGN.H * RGN.LO;
  const g = c.getContext('2d'); g.setTransform(RGN.LO, 0, 0, RGN.LO, 0, 0); rgPaint(g, 1 / RGN.LO, [-5, -5, RGN.W + 5, RGN.H + 5]);
  return (rgLo = c);
}
// the current view at full resolution, with a margin so short drags stay sharp
function rgRenderHi(dpr) {
  const m = 1.4, S = RV.s * dpr, w = Math.min(2600, Math.ceil(RV.fw * dpr * m)), h = Math.min(2600, Math.ceil(RV.fh * dpr * m));
  const x0 = RV.cx - w / 2 / S, y0 = RV.cy - h / 2 / S;
  const c = rgHi && rgHi.cv.width === w && rgHi.cv.height === h ? rgHi.cv : document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); g.setTransform(S, 0, 0, S, -x0 * S, -y0 * S);
  rgPaint(g, 1 / S, [x0, y0, x0 + w / S, y0 + h / S]);
  rgHi = { cv: c, x0, y0, S };
}
// ---------- view: default, clamp, fit ----------
const rgSMin = () => Math.min(RV.fw / RGN.W, RV.fh / RGN.H);
function rvClamp() {
  RV.s = clamp(RV.s, rgSMin(), RGN.SMAX);
  const hw = RV.fw / 2 / RV.s, hh = RV.fh / 2 / RV.s;
  RV.cx = hw * 2 >= RGN.W ? RGN.W / 2 : clamp(RV.cx, hw, RGN.W - hw);
  RV.cy = hh * 2 >= RGN.H ? RGN.H / 2 : clamp(RV.cy, hh, RGN.H - hh);
}
function rvHome() { const s = Math.max(rgSMin(), RV.fw / 70); return { s, cx: MAIN_POS.mx + 1, cy: MAIN_POS.my - RV.fh / s * 0.22 }; }
function rvAll() {   // every site in view, kept clear of the buttons in the bottom corner
  const xs = [MAIN_POS.mx, ...SITES.map(s => s.mx)], ys = [MAIN_POS.my, ...SITES.map(s => s.my)];
  const x0 = Math.min(...xs) - 9, x1 = Math.max(...xs) + 13, y0 = Math.min(...ys) - 7, y1 = Math.max(...ys) + 11, padB = 104;
  const s = Math.min(RV.fw / (x1 - x0), (RV.fh - padB) / (y1 - y0));
  return { s, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 + padB / 2 / s };
}
function rvGo(to) {
  if (RM || !RV.fw) { Object.assign(RV, to); rvClamp(); rgFrame(); rgSettle(); return; }
  RV.anim = { a: { cx: RV.cx, cy: RV.cy, s: RV.s }, b: to, t0: performance.now(), T: 320 };
  const step = now => {
    const A = RV.anim; if (!A) return;
    const t = clamp((now - A.t0) / A.T, 0, 1), e = t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2, ls = Math.log(A.a.s) + (Math.log(A.b.s) - Math.log(A.a.s)) * e;
    RV.s = Math.exp(ls); RV.cx = A.a.cx + (A.b.cx - A.a.cx) * e; RV.cy = A.a.cy + (A.b.cy - A.a.cy) * e; rvClamp(); rgFrame();
    if (t < 1) requestAnimationFrame(step); else { RV.anim = null; rgSettle(); }
  };
  requestAnimationFrame(step);
}
// ---------- drawing ----------
const rgCv = () => $('#hq-view');
function rgFrame() {
  if (hqTab !== 'sites' || $('#hq').hidden) return;
  const c = rgCv(), r = c.getBoundingClientRect(); if (!r.width || !c.width) return;
  const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); drawRegion(g, c.width, c.height, c.width / r.width, true);
}
function rgSettle() { clearTimeout(rgHiT); rgHiT = setTimeout(() => { if (hqTab !== 'sites' || $('#hq').hidden) return; const c = rgCv(), r = c.getBoundingClientRect(); if (!r.width) return; rgRenderHi(c.width / r.width); rgFrame(); }, 140); }
function drawRegion(g, w, h, dpr, live) {
  const u = dpr, fw = w / dpr, fh = h / dpr;
  if (RV.fw !== fw || RV.fh !== fh) { const first = RV.s == null; RV.fw = fw; RV.fh = fh; if (first) Object.assign(RV, rvHome()); }
  rvClamp();
  const S = RV.s * dpr, X = x => (x - RV.cx) * S + w / 2, Y = y => (y - RV.cy) * S + h / 2;
  // terrain: the sharp copy if it still matches this view closely enough, else repaint it (or, mid-drag, use the soft copy)
  const hiOk = rgHi && rgHi.S / S > 0.62 && rgHi.S / S < 1.6, hiCovers = hiOk && rgHi.x0 <= RV.cx - fw / 2 / RV.s && rgHi.y0 <= RV.cy - fh / 2 / RV.s && rgHi.x0 + rgHi.cv.width / rgHi.S >= RV.cx + fw / 2 / RV.s && rgHi.y0 + rgHi.cv.height / rgHi.S >= RV.cy + fh / 2 / RV.s;
  if (!live && (!hiCovers || Math.abs(rgHi.S / S - 1) > 0.01)) rgRenderHi(dpr);
  g.fillStyle = '#0b0f0d'; g.fillRect(0, 0, w, h);
  g.imageSmoothingEnabled = true;
  if (live && !(rgHi && rgHi.S === S && hiCovers)) g.drawImage(rgLoCv(), X(0), Y(0), RGN.W * S, RGN.H * S);
  if (rgHi && rgHi.S / S > 0.62 && rgHi.S / S < 1.6) g.drawImage(rgHi.cv, X(rgHi.x0), Y(rgHi.y0), rgHi.cv.width * S / rgHi.S, rgHi.cv.height * S / rgHi.S);
  // the 10 km survey grid, lettered across the top and numbered down the side
  const step = RV.s * 10 >= 26 ? 10 : 20, gx0 = Math.max(0, Math.floor((RV.cx - fw / 2 / RV.s) / step) * step), gy0 = Math.max(0, Math.floor((RV.cy - fh / 2 / RV.s) / step) * step);
  g.strokeStyle = 'rgba(220,204,170,.07)'; g.lineWidth = u;
  for (let x = gx0; x <= RGN.W; x += step) { const sx = Math.round(X(x)) + 0.5; if (sx > w) break; g.beginPath(); g.moveTo(sx, 0); g.lineTo(sx, h); g.stroke(); }
  for (let y = gy0; y <= RGN.H; y += step) { const sy = Math.round(Y(y)) + 0.5; if (sy > h) break; g.beginPath(); g.moveTo(0, sy); g.lineTo(w, sy); g.stroke(); }
  g.font = `500 ${8.5 * u}px "IBM Plex Mono", monospace`; g.fillStyle = 'rgba(220,204,170,.38)'; g.textAlign = 'center';
  for (let x = gx0; x < RGN.W; x += step) { const sx = X(x + step / 2); if (sx < 14 * u || sx > w - 44 * u) continue; g.fillText(step === 10 ? 'ABCDEFGHIJKLMNO'[x / 10] : 'ABCDEFGHIJKLMNO'[x / 10] + '–' + 'ABCDEFGHIJKLMNO'[x / 10 + 1], sx, 11 * u); }
  g.textAlign = 'left';
  for (let y = gy0; y < RGN.H; y += step) { const sy = Y(y + step / 2); if (sy < 20 * u || sy > h - 34 * u) continue; g.fillText(String(y / 10 + 1), 4 * u, sy + 3 * u); }
  // supply routes out of Scrapline Main: solid to what we hold, dashed to what we do not
  const P = s => [X(s.mx), Y(s.my)], [bx, by] = P(MAIN_POS);
  for (const s of SITES) {
    const st = SAVE.sites[s.id], [x, y] = P(s);
    g.save(); g.strokeStyle = st.status === 'owned' ? 'rgba(201,177,79,.62)' : 'rgba(220,204,170,.2)'; g.lineWidth = 2 * u; if (st.status !== 'owned') g.setLineDash([5 * u, 6 * u]);
    g.beginPath(); g.moveTo(bx, by); g.quadraticCurveTo((bx + x) / 2 + (y - by) * 0.12, (by + y) / 2 - (x - bx) * 0.12, x, y); g.stroke(); g.restore();
  }
  // V28: a supply truck on each route to a site we hold, small and slow: out and back, a pause at each end
  { const now = performance.now() / 1000;
    for (const s of SITES) {
      if (SAVE.sites[s.id].status !== 'owned') continue;
      const [x, y] = P(s), cx = (bx + x) / 2 + (y - by) * 0.12, cy = (by + y) / 2 - (x - bx) * 0.12;
      const km = hyp(s.mx - MAIN_POS.mx, s.my - MAIN_POS.my), T = 2 * km / 0.45 + 16, ph = (now / T + (s.seed % 97) / 97) % 1;
      const q = ph < 0.5 ? ph * 2 : 2 - ph * 2, t = clamp((q - 0.06) / 0.88, 0, 1);   // 6% of each leg parked at either end
      if (t <= 0 || t >= 1) continue;
      const it = 1 - t, px = it * it * bx + 2 * it * t * cx + t * t * x, py = it * it * by + 2 * it * t * cy + t * t * y;
      if (px < -10 || py < -10 || px > w + 10 || py > h + 10) continue;
      let a = Math.atan2(2 * it * (cy - by) + 2 * t * (y - cy), 2 * it * (cx - bx) + 2 * t * (x - cx)); if (ph >= 0.5) a += Math.PI;
      g.save(); g.translate(px, py); g.rotate(a);
      g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(-5 * u, -2.6 * u, 10 * u, 5.2 * u);
      g.fillStyle = '#6f6a52'; g.fillRect(-4.2 * u, -1.9 * u, 6 * u, 3.8 * u);
      if (ph >= 0.5) { g.fillStyle = RES[s.res].col; g.fillRect(-3.6 * u, -1.3 * u, 4.8 * u, 2.6 * u); }   // coming home loaded
      g.fillStyle = '#e6dfcb'; g.fillRect(2.2 * u, -1.9 * u, 2.4 * u, 3.8 * u);
      g.restore();
    }
  }
  // labels: Main first, then threatened, held and open sites, then place names; anything that cannot find a clear spot loses its second line, then its label
  const fT = `700 ${12 * u}px "Barlow Condensed", "Arial Narrow", sans-serif`, fS = `500 ${9.5 * u}px "IBM Plex Mono", monospace`;
  const inV = (x, y, m) => x > -m && x < w + m && y > -m && y < h + m;
  const avoid = [[w - 40 * u, 0, w, 44 * u], [w - 98 * u, h - 122 * u, w, h - 36 * u], [0, h - 34 * u, 190 * u, h], [w - 120 * u, h - 36 * u, w, h]], placed = avoid.slice();   // compass, map buttons, caption, scale bar
  for (const s of SITES) { const [x, y] = P(s); if (inV(x, y, 20)) placed.push([x - 10 * u, y - 14 * u, x + 16 * u, y + 10 * u]); }
  g.font = fT; { const tw = g.measureText('SCRAPLINE MAIN').width; placed.push([bx - 11 * u, by - 12 * u, bx + 18 * u + tw, by + 17 * u]); }
  const hit = b => placed.some(q => b[0] < q[2] && b[2] > q[0] && b[1] < q[3] && b[3] > q[1]);
  const spot = (txt, sub, x, y) => {
    // nearest spots first: under or over the marker with both lines, then the name alone, then nudged sideways
    const tries = [];
    for (const near of [true, false]) for (const sb of sub ? [sub, null] : [null]) tries.push([near, sb]);
    for (const [near, sb] of tries) {
      g.font = fT; let W = g.measureText(txt).width; if (sb) { g.font = fS; W = Math.max(W, g.measureText(sb).width); }
      for (const [dx, dy] of near ? [[0, 24], [0, -26], [W / 2 / u + 16, 4], [-W / 2 / u - 14, 4]] : [[W * 0.4 / u, 24], [-W * 0.4 / u, 24], [W * 0.4 / u, -26], [-W * 0.4 / u, -26], [0, 40]]) {
        const lx = clamp(x + dx * u, W / 2 + 4 * u, w - W / 2 - 4 * u), ty = y + dy * u, b = [lx - W / 2 - 2 * u, ty - 11 * u, lx + W / 2 + 2 * u, ty + (sb ? 15 : 3) * u];
        if (!hit(b)) { placed.push(b); return [lx, ty, sb]; }
      }
    }
    return null;
  };
  const label = (txt, sub, lx, y, col) => {
    g.textAlign = 'center';
    g.font = fT; g.fillStyle = 'rgba(0,0,0,.75)'; g.fillText(txt, lx + u, y + u); g.fillStyle = col; g.fillText(txt, lx, y);
    if (sub) { g.font = fS; g.fillStyle = 'rgba(0,0,0,.75)'; g.fillText(sub, lx + u, y + 12 * u + u); g.fillStyle = '#b8b2a0'; g.fillText(sub, lx, y + 12 * u); }
  };
  const info = SITES.map(s => {
    const st = SAVE.sites[s.id], locked = st.status === 'unclaimed' && B_('cmd') < s.req, threat = SAVE.contracts.some(c => c.kind === 'defend' && c.site === s.id);
    return { s, st, locked, threat, pri: threat ? 0 : st.status === 'owned' || st.status === 'damaged' ? 1 : st.status === 'overrun' ? 1 : locked ? 3 : 2 };
  }).sort((a, b) => a.pri - b.pri);
  const offs = [];
  for (const { s, st, locked, threat } of info) {
    const [x, y] = P(s);
    if (!inV(x, y, -6 * u)) { offs.push({ s, st, locked, threat }); continue; }
    const col = { owned: '#dcb24e', damaged: '#c87430', overrun: '#d9574c', unclaimed: '#979c90' }[st.status];
    if (RV.sel === s.id) { g.save(); g.strokeStyle = 'rgba(232,223,203,.85)'; g.lineWidth = 1.5 * u; g.setLineDash([4 * u, 3 * u]); g.beginPath(); g.arc(x, y, 20 * u, 0, TAU); g.stroke(); g.restore(); }
    if (threat) { g.strokeStyle = 'rgba(217,87,76,.85)'; g.lineWidth = 2 * u; g.beginPath(); g.arc(x, y, 16 * u, 0, TAU); g.stroke(); }
    g.save(); g.translate(x, y); g.rotate(Math.PI / 4); g.globalAlpha = locked ? 0.5 : 1;
    if (st.status === 'owned' || st.status === 'damaged') { g.fillStyle = col; g.fillRect(-6 * u, -6 * u, 12 * u, 12 * u); g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = u; g.strokeRect(-6 * u, -6 * u, 12 * u, 12 * u); }
    else { g.fillStyle = 'rgba(10,12,11,.6)'; g.fillRect(-6 * u, -6 * u, 12 * u, 12 * u); g.strokeStyle = col; g.lineWidth = 2 * u; g.strokeRect(-6 * u, -6 * u, 12 * u, 12 * u); if (st.status === 'overrun') { g.beginPath(); g.moveTo(-4 * u, 0); g.lineTo(4 * u, 0); g.moveTo(0, -4 * u); g.lineTo(0, 4 * u); g.stroke(); } }
    g.restore();
    g.fillStyle = RES[s.res].col; g.beginPath(); g.arc(x + 11 * u, y - 9 * u, 3 * u, 0, TAU); g.fill();
    const sub = threat ? 'UNDER THREAT' : locked ? 'LOCKED' : st.status === 'owned' ? `${qty(s.res, siteOutN(s, st))}/night`.toUpperCase() : st.status === 'unclaimed' ? RES[s.res].short.toUpperCase() : st.status.toUpperCase();
    const p = spot(s.name.toUpperCase(), sub, x, y);
    if (p) label(s.name.toUpperCase(), p[2], p[0], p[1], threat ? '#e8877e' : locked ? '#8a8e84' : '#e6dfcb');
  }
  // Scrapline Main
  const baseThreat = SAVE.contracts.some(c => c.kind === 'base');
  if (inV(bx, by, 30 * u)) {
    if (baseThreat) { g.strokeStyle = 'rgba(217,87,76,.85)'; g.lineWidth = 2 * u; g.beginPath(); g.arc(bx, by, 20 * u, 0, TAU); g.stroke(); }
    g.fillStyle = '#c87430'; g.fillRect(bx - 9 * u, by - 9 * u, 18 * u, 18 * u); g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = u; g.strokeRect(bx - 9 * u, by - 9 * u, 18 * u, 18 * u);
    g.fillStyle = '#1b0f05'; g.font = `400 ${10 * u}px "Saira Stencil One", Impact, sans-serif`; g.textAlign = 'center'; g.fillText('S', bx, by + 3.5 * u);
    g.textAlign = 'left'; g.font = fT; g.fillStyle = 'rgba(0,0,0,.75)'; g.fillText('SCRAPLINE MAIN', bx + 16 * u + u, by + 2 * u); g.fillStyle = baseThreat ? '#e8877e' : '#e6dfcb'; g.fillText('SCRAPLINE MAIN', bx + 16 * u, by + 1 * u);
    g.font = fS; g.fillStyle = '#b8b2a0'; g.fillText(baseThreat ? 'UNDER THREAT' : founded() ? BLD.cmd.lv[B_('cmd')].n.toUpperCase() : 'LANDFALL', bx + 16 * u, by + 13 * u);
  }
  // place names, quiet, wherever they fit (clear of the grid references too)
  const F = rgFeat(); placed.push([0, 0, w, 16 * u], [0, 0, 18 * u, h]);
  for (const n of F.names) {
    if (!n.big && RV.s < 3.2) continue;
    const x = X(n.x), y = Y(n.y); if (!inV(x, y, 60 * u)) continue;
    g.font = `italic 500 ${(n.big ? 10.5 : 9) * u}px "IBM Plex Mono", monospace`; const tw = g.measureText(n.t).width;
    if (!n.rot) { const b = [x - tw / 2 - 3 * u, y - 9 * u, x + tw / 2 + 3 * u, y + 3 * u]; if (hit(b)) continue; placed.push(b); }
    g.save(); g.translate(x, y); if (n.rot) g.rotate(n.rot); g.textAlign = 'center'; g.fillStyle = n.fog ? 'rgba(200,190,160,.26)' : 'rgba(206,196,166,.4)'; g.fillText(n.t, 0, 0); g.restore();
  }
  // sites off the edge of the view: a pointer on the frame, tap it to go there
  RV.edge = [];
  if (!inV(bx, by, -6 * u)) offs.unshift({ s: { id: 'main', name: 'Scrapline Main', mx: MAIN_POS.mx, my: MAIN_POS.my }, st: { status: 'main' }, locked: false, threat: baseThreat });
  const taken = [];
  for (const { s, st, locked, threat } of offs) {
    const [x, y] = P(s), cx = w / 2, cy = h / 2, dx = x - cx, dy = y - cy, ins = 16 * u, kx = (w / 2 - ins) / Math.abs(dx || 1e-6), ky = (h / 2 - ins) / Math.abs(dy || 1e-6), k = Math.min(kx, ky);
    let ex = cx + dx * k, ey = cy + dy * k; const a = Math.atan2(dy, dx);
    const side = Math.abs(ex - ins) < 2 * u || Math.abs(ex - (w - ins)) < 2 * u;
    for (let k2 = 0; k2 < 8; k2++) {   // clear of the buttons, the caption, the scale bar and each other
      for (const q of avoid) if (ex > q[0] - 10 * u && ex < q[2] + 10 * u && ey > q[1] - 10 * u && ey < q[3] + 10 * u) { if (side) ey = q[1] - 12 * u; else ex = ex < w / 2 ? q[2] + 12 * u : q[0] - 12 * u; }
      const o = taken.find(([tx, ty]) => hyp(tx - ex, ty - ey) < 21 * u); if (!o) break;
      if (side) ey = clamp(ey + (ey > h / 2 ? -22 : 22) * u, ins, h - ins); else ex = clamp(ex + (ex > w / 2 ? -22 : 22) * u, ins, w - ins);   // slide towards the middle of the edge
    }
    taken.push([ex, ey]);
    const col = s.id === 'main' ? '#c87430' : threat ? '#d9574c' : { owned: '#dcb24e', damaged: '#c87430', overrun: '#d9574c', unclaimed: '#979c90' }[st.status];
    g.save(); g.translate(ex, ey); g.rotate(a); g.globalAlpha = locked ? 0.55 : 0.95; g.fillStyle = 'rgba(8,11,10,.7)'; g.beginPath(); g.arc(0, 0, 9 * u, 0, TAU); g.fill();
    g.fillStyle = col; g.beginPath(); g.moveTo(6 * u, 0); g.lineTo(-3 * u, -5 * u); g.lineTo(-1 * u, 0); g.lineTo(-3 * u, 5 * u); g.closePath(); g.fill(); g.restore();
    RV.edge.push({ id: s.id, x: ex / u, y: ey / u });
    g.font = `600 ${8.5 * u}px "IBM Plex Mono", monospace`; const t = s.name.toUpperCase(), tw = g.measureText(t).width;
    const lx = clamp(ex - Math.cos(a) * (tw / 2 + 14 * u), tw / 2 + 4 * u, w - tw / 2 - 4 * u), ly = clamp(ey - Math.sin(a) * 16 * u + 3 * u, 12 * u, h - 6 * u), b = [lx - tw / 2 - 2 * u, ly - 9 * u, lx + tw / 2 + 2 * u, ly + 3 * u];
    if (!hit(b)) { placed.push(b); g.textAlign = 'center'; g.fillStyle = 'rgba(0,0,0,.7)'; g.fillText(t, lx + u, ly + u); g.fillStyle = threat ? '#e8877e' : 'rgba(220,212,190,.8)'; g.fillText(t, lx, ly); }
  }
  // compass
  g.save(); g.translate(w - 22 * u, 24 * u); g.fillStyle = 'rgba(230,223,203,.6)'; g.beginPath(); g.moveTo(0, -11 * u); g.lineTo(5 * u, 5 * u); g.lineTo(0, 2 * u); g.lineTo(-5 * u, 5 * u); g.fill();
  g.font = `600 ${9 * u}px "IBM Plex Mono", monospace`; g.textAlign = 'center'; g.fillText('N', 0, 17 * u); g.restore();
  // scale bar
  { const L = [1, 2, 5, 10, 20, 50].find(v => v * RV.s >= 46) || 50, pw = L * RV.s * u, x1 = w - 12 * u, x0 = x1 - pw, y0 = h - 16 * u;
    g.fillStyle = 'rgba(8,11,10,.72)'; g.fillRect(x0 - 6 * u, y0 - 15 * u, pw + 12 * u, 24 * u);
    for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? 'rgba(20,24,22,1)' : 'rgba(230,223,203,.8)'; g.fillRect(x0 + pw * i / 4, y0, pw / 4, 4 * u); }
    g.strokeStyle = 'rgba(230,223,203,.8)'; g.lineWidth = u; g.strokeRect(x0, y0, pw, 4 * u);
    g.font = `500 ${8.5 * u}px "IBM Plex Mono", monospace`; g.fillStyle = 'rgba(230,223,203,.85)'; g.textAlign = 'left'; g.fillText('0', x0 - 2 * u, y0 - 4 * u); g.textAlign = 'right'; g.fillText(`${L} KM`, x1 + 2 * u, y0 - 4 * u); }
  // how to use it, until the first drag
  if (RV.hint) { g.font = `600 ${9.5 * u}px "IBM Plex Mono", monospace`; g.textAlign = 'center'; const t = 'DRAG TO MOVE · PINCH TO ZOOM', tw = g.measureText(t).width, hx = Math.min(w / 2, w - 106 * u - tw / 2); g.fillStyle = 'rgba(8,11,10,.78)'; g.fillRect(hx - tw / 2 - 8 * u, h - 62 * u, tw + 16 * u, 20 * u); g.fillStyle = 'rgba(230,223,203,.88)'; g.fillText(t, hx, h - 48 * u); }
}
// ---------- input: drag, pinch, wheel, tap ----------
const rgPtr = new Map(); let rgG = null, rgMoved = false;
function rgBaseline() {
  const pts = [...rgPtr.values()], c = rgCv().getBoundingClientRect();
  const mx = pts.reduce((a, p) => a + p.x, 0) / pts.length - c.left, my = pts.reduce((a, p) => a + p.y, 0) / pts.length - c.top;
  rgG = { n: pts.length, mx, my, d: pts.length > 1 ? hyp(pts[0].x - pts[1].x, pts[0].y - pts[1].y) : 0, cx: RV.cx, cy: RV.cy, s: RV.s };
}
let rgRaf = 0;
const rgLive = () => { if (!rgRaf) rgRaf = requestAnimationFrame(() => { rgRaf = 0; rgFrame(); }); };
// V28: keep the convoys rolling while the map is on screen: 4 frames a second, nothing while hidden or being dragged
setInterval(() => { if (SAVE && hqTab === 'sites' && !document.hidden && !rgPtr.size && !RV.anim && SITES.some(s => SAVE.sites[s.id] && SAVE.sites[s.id].status === 'owned')) rgFrame(); }, 250);
rgCv().addEventListener('pointerdown', e => {
  if (hqTab !== 'sites') return;
  RV.anim = null; rgCv().setPointerCapture(e.pointerId); rgPtr.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY });
  if (rgPtr.size === 1) rgMoved = false; else rgMoved = true;
  rgBaseline();
});
rgCv().addEventListener('pointermove', e => {
  const p = rgPtr.get(e.pointerId); if (!p || hqTab !== 'sites') return;
  p.x = e.clientX; p.y = e.clientY;
  if (!rgMoved && hyp(p.x - p.x0, p.y - p.y0) < 7) return;
  if (!rgMoved) { rgMoved = true; rgBaseline(); p.x = e.clientX; p.y = e.clientY; }
  const pts = [...rgPtr.values()], c = rgCv().getBoundingClientRect(), mx = pts.reduce((a, q) => a + q.x, 0) / pts.length - c.left, my = pts.reduce((a, q) => a + q.y, 0) / pts.length - c.top;
  let s = rgG.s; if (pts.length > 1 && rgG.d > 10) s = rgG.s * hyp(pts[0].x - pts[1].x, pts[0].y - pts[1].y) / rgG.d;
  RV.s = clamp(s, rgSMin(), RGN.SMAX);
  // the kilometre under the gesture's first centre stays under its current centre
  const kx = rgG.cx + (rgG.mx - RV.fw / 2) / rgG.s, ky = rgG.cy + (rgG.my - RV.fh / 2) / rgG.s;
  RV.cx = kx - (mx - RV.fw / 2) / RV.s; RV.cy = ky - (my - RV.fh / 2) / RV.s;
  if (RV.hint) RV.hint = false;
  rgLive();
});
function rgUp(e) {
  if (!rgPtr.has(e.pointerId)) return;
  const p = rgPtr.get(e.pointerId); rgPtr.delete(e.pointerId);
  if (rgPtr.size) { rgBaseline(); return; }
  if (rgMoved) { rgSettle(); return; }
  if (e.type !== 'pointerup') return;
  const c = rgCv().getBoundingClientRect(); rgTap(p.x - c.left, p.y - c.top);
}
rgCv().addEventListener('pointerup', rgUp); rgCv().addEventListener('pointercancel', rgUp);
rgCv().addEventListener('wheel', e => {
  if (hqTab !== 'sites') return; e.preventDefault(); RV.anim = null;
  const c = rgCv().getBoundingClientRect(), mx = e.clientX - c.left, my = e.clientY - c.top, kx = RV.cx + (mx - RV.fw / 2) / RV.s, ky = RV.cy + (my - RV.fh / 2) / RV.s;
  RV.s = clamp(RV.s * Math.exp(-clamp(e.deltaY, -120, 120) * 0.0022), rgSMin(), RGN.SMAX);
  RV.cx = kx - (mx - RV.fw / 2) / RV.s; RV.cy = ky - (my - RV.fh / 2) / RV.s; RV.hint = false;
  rgLive(); rgSettle();
}, { passive: false });
function rgTap(px, py) {
  let best = null, bd = 24;
  for (const s of SITES) { const d = hyp((s.mx - RV.cx) * RV.s + RV.fw / 2 - px, (s.my - RV.cy) * RV.s + RV.fh / 2 - py); if (d < bd) { bd = d; best = s; } }
  if (!best) { const e = RV.edge.find(q => hyp(q.x - px, q.y - py) < 18); if (e) { sfx('ui'); if (e.id === 'main') { rvGo(rvHome()); return; } RV.sel = e.id; const s = siteDef(e.id); rvGo({ s: Math.max(RV.s, RV.fw / 70), cx: s.mx, cy: s.my }); } return; }
  RV.sel = best.id; rgFrame(); sfx('ui');
  const row = document.getElementById('s-' + best.id); if (!row) return;
  row.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'center' });
  row.classList.remove('flash'); void row.offsetWidth; row.classList.add('flash');
}
// the map buttons: zoom in, zoom out, back to Scrapline Main, everything
const rgCtl = (() => {
  const d = document.createElement('div'); d.id = 'rg-ctl'; d.className = 'rg-ctl'; d.hidden = true;
  d.innerHTML = '<button data-rg="in" aria-label="Zoom in">+</button><button data-rg="out" aria-label="Zoom out">−</button><button data-rg="home" aria-label="Back to Scrapline Main">Main</button><button data-rg="all" aria-label="Show every site">All</button>';
  rgCv().closest('figure').appendChild(d);
  d.addEventListener('click', e => {
    const b = e.target.closest('button[data-rg]'); if (!b) return; e.stopPropagation(); sfx('ui'); RV.hint = false;
    const k = b.dataset.rg;
    if (k === 'in' || k === 'out') rvGo({ s: clamp(RV.s * (k === 'in' ? 1.6 : 1 / 1.6), rgSMin(), RGN.SMAX), cx: RV.cx, cy: RV.cy });
    else rvGo(k === 'home' ? rvHome() : rvAll());
  });
  return d;
})();
function drawHQView() {
  const c = $('#hq-view'); if ($('#hq').hidden) return;
  c.closest('figure').classList.toggle('sites', hqTab === 'sites');   // V24: a taller frame for the sites map
  const r = c.getBoundingClientRect(); if (!r.width) return;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  c.width = Math.round(r.width * dpr); c.height = Math.round(r.height * dpr);
  const x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0);
  if (hqTab === 'sites') drawRegion(x, c.width, c.height, dpr); else drawBaseView(x, c.width, c.height);
  rgCtl.hidden = hqTab !== 'sites';
  $('#hq-walk').hidden = hqTab === 'sites' || !founded(); $('#hq-cap').classList.toggle('low', hqTab === 'sites');
}
// ---------- site previews ----------
const previewKey = st => [st.status, st.drill, st.turrets, st.sandbags, st.floods, st.fence].join(',');
function sitePreviewGround(site, st) {
  const key = previewKey(st), pc = previewCache[site.id];
  if (pc && pc.key === key) return pc;
  buildMap(siteSpec(site, st, st.status === 'overrun' ? 'ruins' : 'tour')); renderGround(); renderBrush();
  const cv = document.createElement('canvas'); cv.width = 700; cv.height = 538;
  const g = cv.getContext('2d'), x0 = KIT_B.x - 350, y0 = KIT_B.y - 270 + (site.inst === 'dredge' ? 50 : site.inst === 'mine' ? -95 : 0);
  g.drawImage(groundCv, x0, y0, 700, 538, 0, 0, 700, 538); g.globalAlpha = 0.94; g.drawImage(brushCv, x0, y0, 700, 538, 0, 0, 700, 538); g.globalAlpha = 1;
  groundCv = null; brushCv = null; gctx = null;
  return (previewCache[site.id] = { key, cv, x0, y0 });
}
function drawSitePreview(canvas, site) {
  const st = SAVE.sites[site.id], r = canvas.getBoundingClientRect(); if (!r.width) return;
  const dpr = Math.min(2, window.devicePixelRatio || 1); canvas.width = Math.round(r.width * dpr); canvas.height = Math.round(r.height * dpr);
  const x = canvas.getContext('2d'), pc = sitePreviewGround(site, st);
  x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(pc.cv, 0, 0, canvas.width, canvas.height);
  const sc = canvas.width / 700; ctx = x; x.setTransform(sc, 0, 0, sc, -pc.x0 * sc, -pc.y0 * sc);
  const K = SITE_KITS[site.inst], B = KIT_B, ruins = st.status === 'overrun', rg = siteRing(site, st, ruins);
  if (rg) drawRingStatic(B.x, B.y, rg.R, rg.style, rg.team);
  if (ruins) for (const [dx, dy] of K.turrets) drawTurret({ x: B.x + dx, y: B.y + dy, aim: 1 }, true);
  else for (let i = 0; i < 1 + (st.turrets || 0); i++) drawTurret({ x: B.x + K.turrets[i][0], y: B.y + K.turrets[i][1], aim: -Math.PI / 2 + i * 0.9 }, false);
  drawStruct({ x: B.x + K.struct.dx, y: B.y + K.struct.dy, inst: site.inst, lv: ruins ? 1 : st.drill, dead: ruins || st.status === 'damaged', spin: 0.6 });
  if (buildFx && buildFx.target === site.id) drawBuildFx(buildFx);
  ctx = worldCtx;
}
function pumpPreviews() {
  const list = [...document.querySelectorAll('canvas[data-sv]')];
  let i = 0;
  const next = () => { if (hqTab !== 'sites' || i >= list.length) return; const c = list[i++]; if (c.isConnected) drawSitePreview(c, siteDef(c.dataset.sv)); setTimeout(next, 16); };
  next();
}
const pips = (n, on) => `<div class="pips">${Array.from({ length: n }, (_, i) => `<i class="${i < on ? 'on' : ''}"></i>`).join('')}</div>`;
const dots = t => `${'▮'.repeat(t)}${'▯'.repeat(3 - t)}`;
function buyBtn(attr, cost, lockTxt, mats) {
  if (lockTxt) return `<button class="u-buy" disabled>Locked</button>`;
  const q = matQuote(mats), total = cost + q.extra;
  const sub = mats ? `<small>${q.short.length ? `buys ${q.short.map(([r, n]) => qty(r, n)).join(', ')}` : `+ ${matText(mats)}`}</small>` : '';
  return `<button class="u-buy" ${attr} ${canPay(total) ? '' : 'disabled'}>${SAVE.unlimited ? 'Build free' : money(total)}${SAVE.unlimited ? `<small>${money(total)}</small>` : sub}</button>`;
}
const MAXED = '<button class="u-buy max" disabled>Maxed</button>';
const QUEUED = '<button class="u-buy queued" disabled>Building<small>ready tomorrow</small></button>';
const resDot = r => `<i class="rdot" style="background:${RES[r].col}"></i>`;
function siteSummary(s, st) { const t = 1 + (st.turrets || 0), K = SITE_KITS[s.inst]; return `${t} turret${t > 1 ? 's' : ''}${st.sandbags ? ' · sandbags' : ''}${st.floods ? ' · floodlights' : ''}${K.always ? (st.fence ? ' · scrap-plated palisade' : ' · the old palisade') : st.fence ? ' · wire fence' : ''}`; }
function renderYard() {
  const y = $('#hq-yard'); if (!y) return; y.hidden = !founded();
  y.innerHTML = RES_ORDER.map(r => `<span class="${SAVE.stock[r] ? '' : 'none'}"><small>${resDot(r)}${RES[r].short}</small><b>${SAVE.stock[r].toLocaleString('en-US')} ${RES[r].unit}</b></span>`).join('');
}
function renderHQ() {
  $('#hq-cr').textContent = SAVE.unlimited ? 'Unlimited' : money(SAVE.credits); $('#hq-cr').classList.toggle('neg', !SAVE.unlimited && SAVE.credits < 0);
  $('#hq-day').textContent = founded() ? `Day ${SAVE.day} · Oskai ${pct(threatNow())}` : 'Landfall';
  renderYard();
  const owned = SITES.filter(s => SAVE.sites[s.id].status === 'owned').length;
  $('#hq-cap').textContent = hqTab === 'sites' ? `${owned} of ${SITES.length} sites producing` : !founded() ? (SAVE.stage ? 'The valley is ours. The caves are not.' : 'The valley under the Kessel Spur') : hqTab === 'base' ? 'Tap a building to manage it' : `${['', 'Cave post', 'Ops bunker', 'Command tower', 'Compound HQ', 'Fort Scrapline'][B_('cmd')]} · ${SAVE.squads.length} out · ${SAVE.garrison.length} on guard`;
  for (const b of document.querySelectorAll('#hq-tabs button')) b.classList.toggle('on', b.dataset.tab === hqTab);
  renderBP();
  const body = $('#hq-body');
  if (hqTab === 'contracts') {
    const order = { landfall: -1, base: 0, defend: 0, retake: 1, raid: 2, escort: 3, mayday: 4 };
    const cs = [...SAVE.contracts].sort((a, b) => (order[a.kind] ?? 5) - (order[b.kind] ?? 5) || (a.deadline || 0) - (b.deadline || 0));   // V27: threats first, then claims, then the rest
    const due = cs.filter(c => (c.kind === 'defend' || c.kind === 'base') && c.deadline <= SAVE.day);
    const card = c => { const i = contractInfo(c), dl = deadlineText(c); return `<article class="contract${i.urgent ? ' urgent' : ''}"><div class="c-top"><span class="c-type ${i.cls}">${i.type}</span><span class="c-dl${i.urgent ? (c.deadline <= SAVE.day ? ' late' : ' soon') : ''}">${dl}</span></div><h3>${i.title}</h3><p>${i.blurb}</p><p class="c-pay">${i.pay}</p><div class="c-meta"><span>Difficulty ${dots(i.tier)}</span><span class="c-cl"><i style="background:${clientCol(i.client)}"></i>${i.client}</span></div><button class="c-go" data-c="${c.id}" ${i.locked ? 'disabled' : ''}>${i.locked || 'Open brief'}</button></article>`; };
    if (!founded()) { body.innerHTML = `<p class="tab-note">${SAVE.stage ? 'Part two of the landfall. No days pass until the Spur is ours.' : 'First, a place to live. No days pass until the Spur is ours.'}</p>` + cs.map(card).join('') + (window.__TEST && SAVE.unlimited ? '<button class="ghost" data-skip>Skip the landfall (test mode)</button>' : ''); return; }
    const out = nightlyOutput(), sv = stockValue();
    body.innerHTML = `<p class="tab-note">Each contract takes the day. Payouts land after ammunition, death benefits and repairs.${SAVE.unlimited ? '' : ` ${boardCap()} jobs on the board a day. More come in as the command post grows and we hold more sites.`} A defence can also be left to a detachment: it does not take the day, and whoever goes is out until tomorrow.</p>` + cs.map(card).join('') +
      `<div class="daybar"><p>Overnight: ${out.length ? `the sites put ${joinList(Object.entries(out.reduce((a, o) => (a[o.res] = (a[o.res] || 0) + o.n, a), {})).map(([r, n]) => qty(r, n)))} into the yard` : 'nothing comes in'}, wages and upkeep cost ${money(upkeep())}.${(SAVE.building || []).length ? ` The crews finish ${joinList(SAVE.building.map(q => BLD[q.id].lv[q.lv].n.toLowerCase()))} tonight.` : ''}${sv ? ` The yard holds ${money(sv)} of goods. <b class="ok">Sell on the Market tab.</b>` : ''}${due.length ? ` <b class="warn">${joinList(due.map(c => c.kind === 'base' ? 'Scrapline Main' : siteDef(c.site).name))} will be hit if nobody goes.</b>` : ''}</p><button data-wait>Wait a day</button></div>`;
  } else if (hqTab === 'base') {
    if (!founded()) { body.innerHTML = `<p class="tab-note">Scrapline Main does not exist yet. The landfall contracts take the valley and the caves under the Spur. Then we build.</p>`; return; }
    const nq = (SAVE.building || []).length;
    body.innerHTML = `<p class="tab-note">One main entrance: everything inside the mountain opens off the motor pool behind it. Each command post upgrade clears more of the bay and pushes the wall out into the jungle. Chance the Oskai try the main base: <b class="${baseDeter() > 0.6 ? 'warn' : ''}">${baseThreatText()}</b>.</p><p class="tab-note">Building takes the night: pay now and the crews have it finished by the morning report. Several jobs can go up at once.${nq ? ` <b class="ok">${nq} under construction.</b>` : ''}</p>` + BLD_ORDER.map(id => {
      const b = BLD[id], lv = B_(id), cur = b.lv[lv], nx = bldNext(id), base = id === 'cmd' ? 1 : 0, q = bldQueued(id);
      const plotLocked = B_('cmd') < b.plot;
      const mats = nx.m ? ` Needs ${matText(nx.m)}.` : '';
      const desc = q ? `<b class="now">${cur.n}.</b> <b class="ok">Building ${b.lv[q.lv].n.toLowerCase()} tonight.</b> Ready at the morning report.` : nx.max ? `<b class="now">${cur.n}.</b> ${cur.d} Fully built.` : `<b class="now">${cur.n}.</b> Next: ${nx.n}. ${nx.d}${mats}${nx.locked ? ` <span class="lock">${nx.locked}.</span>` : ''}`;
      return `<div class="upg${q ? ' building' : ''}" id="b-${id}"><div><h4>${b.name}</h4><p>${plotLocked ? `<span class="lock">The jungle still covers this plot. ${nx.locked}.</span>` : desc}</p>${pips(b.lv.length - 1 - base, lv - base)}</div>${q ? QUEUED : nx.max ? MAXED : buyBtn(`data-bld="${id}"`, nx.c, nx.locked, nx.m)}</div>`;
    }).join('') + (window.__TEST && SAVE.unlimited ? '<div class="btn-col"><button class="ghost" data-maxall>Build everything (test mode)</button><button class="ghost" data-strip>Strip back to day one (test mode)</button></div>' : '');
  } else if (hqTab === 'sites') {
    body.innerHTML = `<p class="tab-note">Every site we hold fills the yard each night. Upgrades help it hold when nobody comes to defend it. Each site digs something different.</p>` + SITES.map(s => {
      const st = SAVE.sites[s.id], I = INST[s.inst], K = SITE_KITS[s.inst], threat = SAVE.contracts.find(c => c.kind === 'defend' && c.site === s.id), locked = st.status === 'unclaimed' && B_('cmd') < s.req;
      const chip = `<span class="chip ${st.status}">${st.status}</span>${threat ? ' <span class="chip attack">threat</span>' : ''}`;
      const view = st.status === 'unclaimed' ? '' : `<canvas class="site-view" data-sv="${s.id}" aria-label="${s.name}"></canvas>`;
      let inner = '';
      if (st.status === 'owned') {
        inner = `<p>${I.name}, level ${st.drill} · ${siteSummary(s, st)} · ${resDot(s.res)}${qty(s.res, siteOutN(s, st))} a night, about ${money(siteOutN(s, st) * priceOf(s.res))} at today's price.</p><button class="ghost walk-site" data-walk="${s.id}">Walk around ${s.name}</button>` + SITE_UP.map(u => {
          const lv = u.f === 'drill' ? st.drill - 1 : st[u.f] || 0, max = u.f === 'drill' ? 2 : u.max, cost = u.f === 'drill' ? u.cost[st.drill + 1] : u.cost[lv];
          const name = u.f === 'drill' ? I.up : u.f === 'fence' && K.always ? 'Scrap plating' : u.name;
          const desc = u.f === 'drill' ? `${I.updesc} Next level: ${qty(s.res, s.out[Math.min(3, st.drill + 1)])} a night.` : u.f === 'fence' && K.always ? 'Bolt hull plate over the old Oskai palisade. Nearly three times as tough.' : u.desc;
          return `<div class="up-row"><div><h4>${name}</h4><p>${desc}</p>${pips(max, lv)}</div>${lv >= max ? MAXED : buyBtn(`data-sup="${s.id}:${u.f}"`, cost)}</div>`;
        }).join('');
      } else if (st.status === 'damaged') inner = `<p>The ${I.struct} is wrecked and sends nothing home until it is repaired. ${siteSummary(s, st)}.</p><button class="ghost walk-site" data-walk="${s.id}">Walk around ${s.name}</button><div class="up-row"><div><h4>Repair the ${I.struct}</h4><p>Back to full output tomorrow night.</p></div>${buyBtn(`data-repair="${s.id}"`, siteRepairCost(st))}</div>`;
      else if (st.status === 'overrun') inner = `<p>The Oskai hold it. Every upgrade there is gone. A retake contract is on the board.</p>`;
      else inner = `<p class="recon">Recon: ${s.recon}</p><p>${resDot(s.res)}${RES[s.res].name}. ${locked ? `Needs the ${BLD.cmd.lv[s.req].n.toLowerCase()} before we can file a claim.` : founded() ? `A claim contract is on the board. Win it and hold it, and we build ${aOr(I.name.toLowerCase())} here.` : 'Claims open once Scrapline Main is set up.'}</p>`;
      return `<article class="site" id="s-${s.id}"><div class="site-top"><h3>${s.name}</h3><span>${chip}</span></div><p class="c-meta"><span>Difficulty ${dots(s.tier)}</span><span>${st.status === 'unclaimed' ? RES[s.res].short + ' claim' : I.name}</span></p>${view}${inner}</article>`;
    }).join('');
    setTimeout(pumpPreviews, 20);
  } else if (hqTab === 'market') {
    const out = nightlyOutput(), mk = SAVE.market;
    let h = `<p class="tab-note">Kestrel Mining buys everything we dig. Prices move every night: sell now, or sit on it and hope. Walls and hull plate need kythite, and Kestrel charges a third more to sell it back to us.</p>`;
    h += RES_ORDER.map(r => {
      const R = RES[r], n = SAVE.stock[r], p = priceOf(r), ch = mk.f[r] / mk.prev[r] - 1, per = out.filter(o => o.res === r).reduce((a, o) => a + o.n, 0);
      const trend = Math.abs(ch) < 0.005 ? '' : ` <b class="${ch > 0 ? 'up' : 'dn'}">${ch > 0 ? '▲' : '▼'} ${Math.round(Math.abs(ch) * 100)}%</b>`;
      return `<div class="upg mk"><div><h4>${resDot(r)}${R.name}</h4><p>${money(p)}/${R.unit}${trend}${R.refine && B_('refinery') ? ` · refined +${25 * B_('refinery')}%` : ''}</p><p class="sub">${n.toLocaleString('en-US')} ${R.unit} in the yard · ${per ? `+${qty(r, per)} a night` : 'nothing produces it yet'}</p><p class="sub">${R.blurb}</p></div><button class="u-buy" data-sell="${r}" ${n ? '' : 'disabled'}>Sell all<small>${money(n * p)}</small></button></div>`;
    }).join('');
    if (mk.order) { const o = mk.order, n = Math.min(o.qty, SAVE.stock[o.res]); h += `<div class="upg order"><div><h4>Kestrel buy order</h4><p>${resDot(o.res)}Up to ${qty(o.res, o.qty)} at ${money(o.price)}/${RES[o.res].unit}, today only. Market is ${money(priceOf(o.res))}.</p></div><button class="u-buy" data-fill ${n ? '' : 'disabled'}>Fill${n ? `<small>${money(n * o.price)}</small>` : '<small>none in yard</small>'}</button></div>`; }
    h += `<p class="tab-note">Yard worth ${money(stockValue())} at today's prices.</p>`;
    body.innerHTML = h;
  } else if (hqTab === 'army') {
    const cap = squadCap(), full = SAVE.squads.length >= cap, nextKey = SQUAD_POOL.find(p => !p.special && !SAVE.squads.some(s => s.key === p.key) && !SAVE.garrison.some(s => s.key === p.key));
    const row = s => { if (s.key === 'MARREN') return marrenRow(s); const p = poolOf(s.key), ty = TYPES[s.type]; return `<div class="crew-row"><b style="color:${p.color}">${p.name.toUpperCase()}</b><span>${ty.label}, led by ${p.lead}. ${ty.hp + 15 * up('armor')} health each, ${2 + up('nades')} grenades.${s.type === 'breach' ? ' Breaching charges wreck walls.' : ''}</span></div>`; };
    let h = `<h2 class="sec-h">Field squads · ${SAVE.squads.length} of ${founded() ? cap : SAVE.squads.length} beds · dropship carries ${founded() ? deployCap() : SAVE.squads.length}</h2><div class="list" style="gap:0">` + SAVE.squads.map(row).join('') + '</div>';
    if (SAVE.garrison.length) h += `<h2 class="sec-h">Garrison · Scrapline Main</h2><div class="list" style="gap:0">${SAVE.garrison.map(row).join('')}</div><p class="tab-note">The garrison never flies out. It fights in every defence of the main base and holds the caves when nobody else is home.</p>`;
    if (!founded()) h += `<p class="tab-note">Hiring opens once Scrapline Main has barracks.</p>`;
    else if (full || !nextKey) h += `<p class="tab-note">The barracks are full. Build more beds on the Base tab.</p>`;
    else h += Object.entries(TYPES).filter(([, t]) => !t.special).map(([k, t]) => { const lock = t.req && B_('barracks') < t.req ? `Needs the ${BLD.barracks.lv[t.req].n.toLowerCase()}` : ''; return `<div class="upg"><div><h4>Hire ${nextKey.name} · ${t.label}</h4><p>${t.blurb} Led by ${nextKey.lead}.${lock ? ` <span class="lock">${lock}.</span>` : ''}</p></div>${buyBtn(`data-hire="${k}"`, hireCost(t), lock)}</div>`; }).join('');
    const upRows = tab => UPG.filter(u => u.tab === tab).map(u => {
      const lv = up(u.id), max = u.cost.length, req = u.req[lv], lock = lv < max && !reqOk(req) ? reqText(req) : '', m = u.mats && u.mats[lv];
      return `<div class="upg"><div><h4>${u.name}</h4><p>${u.desc}${m ? ` Needs ${matText(m)}.` : ''}${lock ? ` <span class="lock">${lock}.</span>` : ''}</p>${pips(max, lv)}</div>${lv >= max ? MAXED : buyBtn(`data-buy="${u.id}"`, u.cost[lv], lock, m)}</div>`;
    }).join('');
    h += fleetHTML() + `<h2 class="sec-h">Walker upgrades · ${B_('hangar') ? BLD.hangar.lv[B_('hangar')].n.toLowerCase() : 'no hangar yet'}</h2>${upRows('mech')}<h2 class="sec-h">Training</h2>${upRows('train')}`;
    body.innerHTML = h;
  }
}
function refreshViews(ground) { renderHQ(); if (ground) buildHQGround(); drawHQView(); }
$('#hq-tabs').addEventListener('click', e => { const b = e.target.closest('button[data-tab]'); if (!b) return; hqTab = b.dataset.tab; if (hqTab !== 'base') hqSel = null; renderHQ(); drawHQView(); sfx('ui'); });
$('#hq-walk').addEventListener('click', e => { e.stopPropagation(); audioInit(); sfx('ui'); startTour(null); });
$('#hq-view').addEventListener('click', e => {
  const c = e.currentTarget, r = c.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
  let target = null;
  if (hqTab === 'sites') return;   // V25: the region map handles its own taps (see rgTap)
  if (founded()) {
    // V23: a tap on a building or plot opens its panel under the picture (and switches to the Base tab)
    const v = hqView(), wx = (px - 0.5) * v.w + v.cx, wy = (py - 0.5) * v.h + v.cy;
    let bd = 1e9, id = null;
    for (const k of BLD_ORDER) { if (!bldTappable(k)) continue; const [dx, dy] = bldAt(k), [w, h] = selBox(k); if (Math.abs(wx - dx) < w / 2 + 16 && Math.abs(wy - dy) < h / 2 + 16) { const d = hyp(wx - dx, wy - dy); if (d < bd) { bd = d; id = k; } } }
    hqSel = id; if (id) { hqTab = 'base'; sfx('ui'); }
    renderHQ(); drawHQView();
    if (id) bpEl.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'nearest' });
    return;
  }
  if (!target) return;
  sfx('ui');
  const row = document.getElementById(target); if (!row) return;
  row.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'center' });
  row.classList.remove('flash'); void row.offsetWidth; row.classList.add('flash');
});
$('#hq-body').addEventListener('click', e => {
  audioInit();
  const t = e.target.closest('button'); if (!t || t.disabled) return;
  const d = t.dataset;
  if (d.c) { const c = SAVE.contracts.find(x => String(x.id) === d.c); if (c) showBrief(c); return; }
  if (d.walk) { sfx('ui'); startTour(d.walk); return; }
  if (t.hasAttribute('data-wait')) {
    const due = SAVE.contracts.some(c => (c.kind === 'defend' || c.kind === 'base') && c.deadline <= SAVE.day);
    if (due && Date.now() - waitArm > 4000) { waitArm = Date.now(); t.textContent = 'Tap again'; t.classList.add('armed'); setTimeout(() => { t.textContent = 'Wait a day'; t.classList.remove('armed'); }, 4000); return; }
    waitArm = 0; sfx('ui'); showDayReport(advanceDay()); return;
  }
  if (d.sell) { if (sellRes(d.sell)) { writeSave(); sfx('clank', 0.5); renderHQ(); } return; }
  if (t.hasAttribute('data-fill')) { if (fillOrder()) { writeSave(); sfx('clank', 0.5); renderHQ(); } return; }
  const spend = pay;
  if (!window.__TEST && (t.hasAttribute('data-skip') || t.hasAttribute('data-maxall') || t.hasAttribute('data-strip'))) return;
  if (t.hasAttribute('data-skip')) { SAVE.stage = 2; SAVE.garrison = SAVE.squads.filter(s => s.key === 'BRAVO' || s.key === 'CHARLIE'); SAVE.squads = SAVE.squads.filter(s => !SAVE.garrison.includes(s)); seedContracts(); writeSave(); refreshViews(true); showFounded(); return; }
  if (t.hasAttribute('data-maxall')) { for (const id in BLD) SAVE.base[id] = BLD[id].lv.length - 1; SAVE.building = []; writeSave(); sfx('clank', 0.6); hqTab = 'base'; refreshViews(true); startBuildFx('base', BASE_B.x, BASE_B.y - 180, 1300, 1000); return; }
  if (t.hasAttribute('data-strip')) { SAVE.base = newSave().base; SAVE.building = []; writeSave(); sfx('clank', 0.6); refreshViews(true); return; }
  if (d.bld) { orderBuild(d.bld); return; }
  if (d.sup) {
    const [sid, f] = d.sup.split(':'), st = SAVE.sites[sid], u = SITE_UP.find(x => x.f === f), site = siteDef(sid), K = SITE_KITS[site.inst], B = KIT_B;
    const cost = f === 'drill' ? u.cost[st.drill + 1] : u.cost[st[f] || 0];
    if (cost === undefined || !spend(cost)) return;
    st[f] = (st[f] || 0) + 1; writeSave(); sfx('clank', 0.6); renderHQ();
    const at = f === 'turrets' ? [B.x + K.turrets[st.turrets][0], B.y + K.turrets[st.turrets][1], 60, 60] : f === 'drill' ? [B.x + K.struct.dx, B.y + K.struct.dy, 150, 120] : [B.x, B.y, 420, 360];
    startBuildFx(sid, ...at);
    return;
  }
  if (d.repair) { const st = SAVE.sites[d.repair], K = SITE_KITS[siteDef(d.repair).inst]; if (st.status !== 'damaged' || !spend(siteRepairCost(st))) return; st.status = 'owned'; writeSave(); sfx('clank', 0.6); renderHQ(); startBuildFx(d.repair, KIT_B.x + K.struct.dx, KIT_B.y + K.struct.dy, 140, 120); return; }
  if (d.hire) {
    const ty = TYPES[d.hire], nk = SQUAD_POOL.find(p => !p.special && !SAVE.squads.some(s => s.key === p.key) && !SAVE.garrison.some(s => s.key === p.key));
    if (!nk || SAVE.squads.length >= squadCap() || (ty.req && B_('barracks') < ty.req) || !spend(hireCost(ty))) return;
    SAVE.squads.push({ key: nk.key, type: d.hire }); writeSave(); sfx('clank', 0.6); refreshViews(false); return;
  }
  if (fleetBuy(d, t)) return;
  if (d.buy) {
    const u = UPG.find(x => x.id === d.buy), lv = up(u.id);
    if (lv >= u.cost.length || !reqOk(u.req[lv]) || !payFor(u.cost[lv], u.mats && u.mats[lv])) return;
    SAVE.up[u.id] = lv + 1; writeSave(); sfx('clank', 0.6); refreshViews(false);
  }
});
$('#hq-reset').addEventListener('click', e => {
  const b = e.currentTarget;
  if (Date.now() - resetArm > 4000) { resetArm = Date.now(); b.textContent = 'Tap again to wipe'; b.classList.add('armed'); setTimeout(() => { b.textContent = 'Reset save'; b.classList.remove('armed'); }, 4000); return; }
  resetArm = 0; SAVE = newSave(); seedLandfall(); for (const k in previewCache) delete previewCache[k]; b.textContent = 'Reset save'; b.classList.remove('armed'); hqTab = 'contracts'; refreshViews(true); showIntro();
});

// ---------- V23: building panel and the overnight queue ----------
// Paying queues the job (queueBuild in p_save.js); scaffolding goes up on the plot and the level rises at the next
// morning report.
function orderBuild(id) {
  if (!queueBuild(id)) return false;
  sfx('clank', 0.6); refreshViews(true);
  const B = BASE_B, [dx, dy] = bldAt(id), [w, h] = selBox(id);
  startBuildFx('base', B.x + dx, B.y + dy, w, h);
  return true;
}
// the box a building answers taps in, and is outlined with, in the base picture (base offsets)
function selBox(id) {
  if (id === 'walls') return [200, 70];
  if (id === 'cmd') return [150, 130];
  if (id === 'motor') return [260, 150];
  const [w, h] = BLD[id].size; return [Math.min(w, 300), Math.min(h, 200)];
}
const bldTappable = id => id === 'walls' ? B_('walls') > 0 || B_('cmd') >= 3 : id === 'defense' || isBuilt(id) || B_('cmd') >= BLD[id].plot;
const bpEl = (() => { const d = document.createElement('div'); d.id = 'hq-bp'; d.className = 'bpanel'; d.hidden = true; $('#hq-view').closest('figure').after(d); return d; })();
function renderBP() {
  const id = hqSel;
  if (!id || hqTab !== 'base' || !founded()) { bpEl.hidden = true; bpEl.innerHTML = ''; return; }
  const b = BLD[id], lv = B_(id), cur = b.lv[lv], nx = bldNext(id), q = bldQueued(id), base = id === 'cmd' ? 1 : 0, plotLocked = B_('cmd') < b.plot;
  const mats = nx.m ? ` Needs ${matText(nx.m)}.` : '';
  let body;
  if (plotLocked) body = `<p><span class="lock">The jungle still covers this plot. ${nx.locked}.</span></p>`;
  else if (q) body = `<p class="bp-now"><b>${cur.n}.</b> ${cur.d}</p><p class="bp-next"><b class="ok">Building ${b.lv[q.lv].n.toLowerCase()} tonight.</b> ${b.lv[q.lv].d}</p><div class="bp-act">${QUEUED}<button class="ghost bp-list" data-bp="list">Show in list</button></div>`;
  else if (nx.max) body = `<p class="bp-now"><b>${cur.n}.</b> ${cur.d}</p><p class="bp-next">Fully built.</p><div class="bp-act">${MAXED}<button class="ghost bp-list" data-bp="list">Show in list</button></div>`;
  else body = `<p class="bp-now"><b>${cur.n}.</b> ${cur.d}</p><p class="bp-next">Next: <b>${nx.n}.</b> ${nx.d}${mats}${nx.locked ? ` <span class="lock">${nx.locked}.</span>` : ''}</p><div class="bp-act">${buyBtn(`data-bld="${id}"`, nx.c, nx.locked, nx.m)}<button class="ghost bp-list" data-bp="list">Show in list</button></div><p class="bp-note">Work starts tonight. Ready at the morning report.</p>`;
  bpEl.innerHTML = `<div class="bp-top"><div><p class="eyebrow">${q ? 'Under construction' : plotLocked ? 'Plot' : 'Scrapline Main'}</p><h3>${b.name}</h3>${plotLocked ? '' : pips(b.lv.length - 1 - base, lv - base)}</div><button class="bp-x" data-bp="close" aria-label="Close">×</button></div>${body}`;
  bpEl.hidden = false;
}
bpEl.addEventListener('click', e => {
  audioInit();
  const t = e.target.closest('button'); if (!t || t.disabled) return;
  const d = t.dataset;
  if (d.bp === 'close') { hqSel = null; sfx('ui'); renderBP(); drawHQView(); return; }
  if (d.bp === 'list') { const id = hqSel, row = document.getElementById('b-' + id); sfx('ui'); if (row) { row.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'center' }); row.classList.remove('flash'); void row.offsetWidth; row.classList.add('flash'); } return; }
  if (d.bld) orderBuild(d.bld);
});
