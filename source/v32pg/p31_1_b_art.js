// ================= V31: Redwell Station, the buildings' art =================
// Every Redwell building draws relative to its own centre, the same in the base screen picture and in a mission
// (where the buildings are 'bld' entities of type 'rw_<id>'; drawBuilding hands them here). Sun-bleached Kestrel
// prefabs, sandstone-rendered concrete, corrugated roofs, rust, shade cloth.
const RW_SIZE = { cmd: lv => lv >= 2 ? [150, 96] : [124, 74], well: () => [100, 96], plant: () => [170, 116], wtower: () => [50, 50], hangar: lv => lv >= 2 ? [190, 130] : [150, 110], depot: lv => lv >= 2 ? [170, 110] : [130, 90], bunk1: () => [110, 50], bunk2: () => [110, 50] };
function rwRibRoof(x, y, w, h, c0, c1, step, vert) {
  ctx.fillStyle = c0; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = c1; if (vert) for (let k = x + 2; k < x + w - 1; k += step) ctx.fillRect(k, y + 1, 1.4, h - 2); else for (let k = y + 2; k < y + h - 1; k += step) ctx.fillRect(x + 1, k, w - 2, 1.4);
  ctx.fillStyle = 'rgba(255,240,210,.12)'; ctx.fillRect(x, y, w, 2); ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.fillRect(x, y + h - 2, w, 2);
}
function rwAC(x, y) { ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(x - 6, y - 4, 15, 12); ctx.fillStyle = '#9a9688'; ctx.fillRect(x - 7, y - 6, 14, 12); ctx.strokeStyle = '#5c5a52'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(x - 2, y, 4, 0, TAU); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x - 6, y); ctx.lineTo(x + 2, y); ctx.moveTo(x - 2, y - 4); ctx.lineTo(x - 2, y + 4); ctx.stroke(); }
function rwStencil(t, x, y, px, col, a) { ctx.save(); ctx.translate(x, y); if (a) ctx.rotate(a); ctx.fillStyle = col || 'rgba(70,52,34,.55)'; ctx.font = `${px}px "Saira Stencil One", Impact, sans-serif`; ctx.textAlign = 'center'; ctx.fillText(t, 0, px * 0.35); ctx.restore(); }
function rwRubble(w, h, seed) {
  const rnd = mulberry32(seed || 9);
  const gr = ctx.createRadialGradient(0, 0, 4, 0, 0, Math.max(w, h) * 0.6); gr.addColorStop(0, 'rgba(14,10,8,.8)'); gr.addColorStop(1, 'rgba(14,10,8,0)');
  ctx.fillStyle = gr; ctx.beginPath(); ctx.ellipse(0, 0, w * 0.62, h * 0.62, 0, 0, TAU); ctx.fill();
  for (let i = 0; i < (w * h) / 220; i++) { ctx.save(); ctx.translate((rnd() - 0.5) * w, (rnd() - 0.5) * h); ctx.rotate(rnd() * 3); ctx.fillStyle = ['#3b352c', '#5a5346', '#2a2620', '#6e5a44', '#4a3a2a'][i % 5]; ctx.fillRect(-3, -2, 4 + rnd() * 12, 2 + rnd() * 5); ctx.restore(); }
  ctx.strokeStyle = 'rgba(30,26,20,.8)'; ctx.lineWidth = 2; for (let i = 0; i < 4; i++) { ctx.beginPath(); const x = (rnd() - 0.5) * w * 0.8, y = (rnd() - 0.5) * h * 0.8; ctx.moveTo(x, y); ctx.lineTo(x + (rnd() - 0.5) * 40, y + (rnd() - 0.5) * 30); ctx.stroke(); }
}
// ---------- command post ----------
function rwArtCmd(lv, dead) {
  const [w, h] = RW_SIZE.cmd(lv);
  if (dead) { rwRubble(w, h, 31); return; }
  ctx.fillStyle = 'rgba(20,12,6,.35)'; ctx.fillRect(-w / 2 + 6, -h / 2 + 8, w, h);
  if (lv === 1) {
    // the old Kestrel site office: two prefab modules, an awning on the yard side, AC boxes, a radio mast
    rwRibRoof(-58, -33, 56, 66, '#cdc2a4', 'rgba(120,110,88,.35)', 6, true); rwRibRoof(2, -33, 56, 66, '#c6ba9a', 'rgba(120,110,88,.35)', 6, true);
    ctx.fillStyle = '#8a8070'; ctx.fillRect(-2, -33, 4, 66);
    ctx.fillStyle = 'rgba(120,70,40,.35)'; ctx.fillRect(30, 10, 14, 6); ctx.fillRect(-50, 18, 8, 5);
    rwAC(-38, -16); rwAC(30, -18);
    rwStencil('KESTREL', -30, 18, 9); rwStencil('REDWELL', 30, 2, 9);
    for (let k = -50; k < 50; k += 10) { ctx.fillStyle = (k / 10) % 2 ? '#d8c8a0' : '#b5523a'; ctx.fillRect(k, -46, 10, 13); }
    ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.fillRect(-50, -36, 100, 3); ctx.fillStyle = '#3d3a32'; for (const px of [-50, 50]) { ctx.beginPath(); ctx.arc(px, -46, 2.4, 0, TAU); ctx.fill(); }
    ctx.fillStyle = '#4a4640'; ctx.fillRect(-7, -35, 14, 3);
    ctx.fillStyle = '#3a3a34'; ctx.beginPath(); ctx.arc(48, 22, 3.5, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(50,46,40,.7)'; ctx.lineWidth = 0.8; ctx.beginPath(); for (const [gx, gy] of [[60, 34], [36, 34], [60, 10]]) { ctx.moveTo(48, 22); ctx.lineTo(gx, gy); } ctx.stroke();
    ctx.strokeStyle = '#d8d0bc'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(48, 22); ctx.lineTo(30, 4); ctx.stroke();
    return;
  }
  // the blockhouse: rendered concrete, a parapet with firing slits, a roof hatch, a sandbagged corner, a dish
  ctx.fillStyle = '#a28f72'; ctx.fillRect(-75, -48, 150, 96);
  ctx.fillStyle = '#b4a384'; ctx.fillRect(-68, -41, 136, 82);
  ctx.fillStyle = 'rgba(80,64,44,.25)'; for (let i = 0; i < 26; i++) { const x = -66 + ((i * 47) % 130), y = -38 + ((i * 29) % 76); ctx.fillRect(x, y, 6 + (i % 4) * 3, 2); }
  ctx.fillStyle = 'rgba(255,240,210,.14)'; ctx.fillRect(-75, -48, 150, 3);
  ctx.fillStyle = '#2b241c'; for (let x = -60; x <= 60; x += 20) { ctx.fillRect(x - 4, -47, 8, 2.4); ctx.fillRect(x - 4, 44.6, 8, 2.4); } for (let y = -30; y <= 30; y += 20) { ctx.fillRect(-74, y - 4, 2.4, 8); ctx.fillRect(71.6, y - 4, 2.4, 8); }
  ctx.fillStyle = '#6e6656'; ctx.fillRect(-52, 6, 18, 18); ctx.strokeStyle = '#3f3a30'; ctx.lineWidth = 1; ctx.strokeRect(-52, 6, 18, 18); ctx.beginPath(); for (let y = 9; y < 24; y += 4) { ctx.moveTo(-50, y); ctx.lineTo(-36, y); } ctx.stroke();
  rwAC(-20, 26); rwAC(4, 26);
  ctx.save(); ctx.translate(40, 16); for (let k = 0; k < 12; k++) { const a = Math.PI + k / 11 * Math.PI * 1.1; ctx.fillStyle = k % 2 ? '#c2aa80' : '#b09670'; ctx.save(); ctx.translate(Math.cos(a) * 16, Math.sin(a) * 16); ctx.rotate(a + Math.PI / 2); ctx.beginPath(); ctx.ellipse(0, 0, 5, 3.2, 0, 0, TAU); ctx.fill(); ctx.restore(); } ctx.restore();
  // dish and mast
  ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(-34, -16, 15, 10, 0.4, 0, TAU); ctx.fill();
  const gr = ctx.createRadialGradient(-40, -24, 2, -38, -20, 14); gr.addColorStop(0, '#f0ebe0'); gr.addColorStop(1, '#a9a498'); ctx.fillStyle = gr; ctx.beginPath(); ctx.ellipse(-38, -20, 13, 10, 0.4, 0, TAU); ctx.fill(); ctx.strokeStyle = '#6e6a60'; ctx.lineWidth = 1; ctx.stroke();
  ctx.strokeStyle = '#4a4640'; ctx.beginPath(); ctx.moveTo(-38, -20); ctx.lineTo(-31, -27); ctx.stroke();
  ctx.fillStyle = '#3a3a34'; ctx.beginPath(); ctx.arc(52, -26, 3.5, 0, TAU); ctx.fill(); ctx.strokeStyle = '#d8d0bc'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(52, -26); ctx.lineTo(36, -44); ctx.stroke();
  rwStencil('REDWELL', 10, -12, 14, 'rgba(90,64,40,.5)');
  ctx.fillStyle = '#3a3128'; ctx.fillRect(-8, -50, 16, 4);
  if (lv >= 3) rwArtLookout(RW.LOOK.x - RW.CMD.x, RW.LOOK.y - RW.CMD.y);
}
// the lookout tower on the bluff (command post 3): a steel lattice, a deck with a rail, a hut and a flag
function rwArtLookout(ox, oy) {
  ctx.save(); ctx.translate(ox, oy);
  ctx.fillStyle = 'rgba(20,8,4,.4)'; ctx.beginPath(); ctx.moveTo(-14, 14); ctx.lineTo(14, 14); ctx.lineTo(44, 44); ctx.lineTo(16, 44); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#3e3c36'; ctx.lineWidth = 2.6; for (const [x, y] of [[-14, -14], [14, -14], [-14, 14], [14, 14]]) { ctx.beginPath(); ctx.moveTo(x * 1.25, y * 1.25); ctx.lineTo(x * 0.7, y * 0.7); ctx.stroke(); }
  ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-17, -17); ctx.lineTo(17, 17); ctx.moveTo(17, -17); ctx.lineTo(-17, 17); ctx.stroke();
  ctx.fillStyle = '#6a6458'; ctx.fillRect(-13, -13, 26, 26); ctx.strokeStyle = '#2e2c26'; ctx.lineWidth = 1.4; ctx.strokeRect(-13, -13, 26, 26);
  ctx.fillStyle = '#c4b89c'; ctx.fillRect(-8, -9, 16, 13); ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.fillRect(-8, 2, 16, 2);
  ctx.strokeStyle = '#d8d0bc'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(8, -9); ctx.lineTo(20, -26); ctx.stroke();
  ctx.fillStyle = '#c8553a'; ctx.fillRect(-12, -24, 12, 8); ctx.strokeStyle = '#3e3c36'; ctx.beginPath(); ctx.moveTo(-12, -24); ctx.lineTo(-12, -11); ctx.stroke();
  ctx.restore();
  // steps cut in the bluff up to it
  ctx.strokeStyle = 'rgba(200,150,110,.55)'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(60, 46); ctx.lineTo(80, 70); ctx.lineTo(70, 92); ctx.lineTo(ox - 12, oy - 18); ctx.stroke(); ctx.lineCap = 'butt';
  ctx.strokeStyle = 'rgba(60,24,12,.4)'; ctx.lineWidth = 1; for (let k = 0; k < 9; k++) { const t = k / 9, x = 70 + (ox - 82) * t, y = 92 + (oy - 110) * t; ctx.beginPath(); ctx.moveTo(x - 3, y); ctx.lineTo(x + 3, y); ctx.stroke(); }
}
// ---------- the well: headframe, pump house, pipework ----------
function rwArtWell(dead) {
  if (dead) { rwRubble(100, 96, 33); ctx.fillStyle = '#1c1c18'; ctx.beginPath(); ctx.arc(-14, 8, 8, 0, TAU); ctx.fill(); return; }
  ctx.fillStyle = 'rgba(20,12,6,.3)'; ctx.fillRect(-40, -32, 92, 84);
  ctx.fillStyle = '#9a9384'; ctx.fillRect(-38, -20, 50, 50); ctx.strokeStyle = 'rgba(50,44,36,.5)'; ctx.lineWidth = 1; ctx.strokeRect(-38, -20, 50, 50);
  ctx.fillStyle = '#3a3a34'; ctx.beginPath(); ctx.arc(-13, 5, 11, 0, TAU); ctx.fill(); ctx.fillStyle = '#16120e'; ctx.beginPath(); ctx.arc(-13, 5, 7, 0, TAU); ctx.fill();
  // pipework to the pump house and on to the trough and the tanks
  dsPipe(ctx, [[-13, 5], [22, 5], [22, -20]], false); dsPipe(ctx, [[-13, 5], [-13, 44], [-60, 44]], false);
  // the pump house: corrugated roof, a door, a gauge board
  rwRibRoof(10, -44, 38, 30, '#a9a596', 'rgba(70,66,56,.4)', 4, true);
  ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(10, -14, 38, 3);
  ctx.fillStyle = '#4a4640'; ctx.fillRect(22, -15, 12, 3); ctx.fillStyle = '#c8553a'; ctx.fillRect(40, -40, 5, 5);
  // the headframe over the well: four legs leaning in to a sheave deck (drawn with its height: the top sits up and left)
  ctx.strokeStyle = 'rgba(20,12,6,.3)'; ctx.lineWidth = 3; for (const [x, y] of [[-33, -15], [7, -15], [-33, 25], [7, 25]]) { ctx.beginPath(); ctx.moveTo(x + 8, y + 10); ctx.lineTo(-5 + 14, -3 + 14); ctx.stroke(); }
  ctx.strokeStyle = '#4c4a42'; ctx.lineWidth = 3; for (const [x, y] of [[-33, -15], [7, -15], [-33, 25], [7, 25]]) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(-19, -9); ctx.stroke(); }
  ctx.lineWidth = 1.2; ctx.strokeStyle = '#5c5a50'; ctx.beginPath(); ctx.moveTo(-26, -12); ctx.lineTo(0, -12); ctx.moveTo(-26, 8); ctx.lineTo(0, 8); ctx.stroke();
  ctx.fillStyle = '#6a665a'; ctx.fillRect(-26, -16, 14, 12); ctx.strokeStyle = '#2e2c26'; ctx.lineWidth = 1; ctx.strokeRect(-26, -16, 14, 12);
  ctx.strokeStyle = '#8a4b2a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(-19, -10, 5, 0, TAU); ctx.stroke();
  ctx.fillStyle = '#d6cdb6'; ctx.font = '700 6px "Barlow Condensed", sans-serif'; ctx.textAlign = 'center'; ctx.fillText('DEEP WELL 1', -13, 30);
}
// ---------- the water plant: two settling tanks, a filter house, a manifold ----------
function rwArtPlant(dead) {
  if (dead) { rwRubble(170, 116, 35); ctx.fillStyle = 'rgba(60,90,96,.5)'; ctx.beginPath(); ctx.ellipse(-30, 10, 60, 26, 0.2, 0, TAU); ctx.fill(); return; }
  ctx.fillStyle = 'rgba(20,12,6,.3)'; ctx.fillRect(-80, -50, 170, 116);
  for (const tx of [-52, 8]) {
    ctx.fillStyle = 'rgba(20,12,6,.3)'; ctx.beginPath(); ctx.arc(tx + 4, -6, 30, 0, TAU); ctx.fill();
    ctx.fillStyle = '#a49c8a'; ctx.beginPath(); ctx.arc(tx, -10, 29, 0, TAU); ctx.fill(); ctx.strokeStyle = '#6a6456'; ctx.lineWidth = 1.4; ctx.stroke();
    const gr = ctx.createRadialGradient(tx - 8, -18, 2, tx, -10, 24); gr.addColorStop(0, '#6fa3a6'); gr.addColorStop(1, '#3f6e74'); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(tx, -10, 23, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(220,245,245,.35)'; ctx.lineWidth = 1; for (const r of [8, 15]) { ctx.beginPath(); ctx.arc(tx + 3, -8, r, -2.2, -0.6); ctx.stroke(); }
    ctx.fillStyle = '#5d5a50'; ctx.fillRect(tx - 26, -12, 52, 4); ctx.fillStyle = '#8a8676'; ctx.fillRect(tx - 3, -14, 6, 8);
  }
  rwRibRoof(42, -30, 40, 64, '#c9bea2', 'rgba(110,100,80,.35)', 5, false);
  rwAC(62, 22); rwStencil('FILTER', 62, -10, 8, 'rgba(70,52,34,.55)', Math.PI / 2);
  dsPipe(ctx, [[-80, 40], [-52, 40], [-52, 19]], false); dsPipe(ctx, [[-52, 40], [8, 40], [8, 19]], false); dsPipe(ctx, [[8, 40], [42, 40]], false);
  for (const [vx, vy] of [[-30, 40], [24, 40]]) { ctx.fillStyle = '#c8553a'; ctx.beginPath(); ctx.arc(vx, vy, 3.4, 0, TAU); ctx.fill(); ctx.strokeStyle = '#5a2418'; ctx.lineWidth = 1; ctx.stroke(); }
  for (const [dx, dy] of [[-74, -40], [-64, -44]]) { ctx.fillStyle = '#3f5a7a'; ctx.beginPath(); ctx.arc(dx, dy, 5, 0, TAU); ctx.fill(); ctx.fillStyle = '#2a3c52'; ctx.beginPath(); ctx.arc(dx, dy, 2, 0, TAU); ctx.fill(); }
}
function rwArtWTower(dead) { ctx.save(); ctx.scale(1.4, 1.4); drawWaterTower(dead); ctx.restore(); if (!dead) rwStencil('RW', 0, 0, 9, 'rgba(240,236,220,.6)'); }
// ---------- the hangar: a shade frame (1), a steel shed with two bays (2), open to the south ----------
function rwArtHangar(lv, dead) {
  const [w, h] = RW_SIZE.hangar(lv);
  if (dead) { rwRubble(w, h, 37); return; }
  if (lv < 2) {
    ctx.strokeStyle = 'rgba(232,196,96,.65)'; ctx.lineWidth = 2; ctx.setLineDash([8, 5]); ctx.strokeRect(-34, -40, 68, 80); ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(232,196,96,.5)'; ctx.font = '12px "Saira Stencil One", Impact, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('WALKER', 0, 52);
    ctx.fillStyle = 'rgba(20,12,6,.28)'; ctx.fillRect(-w / 2 + 8, -h / 2 + 10, w, h * 0.42);
    // shade cloth over the back half (the walker's head and guns stay in the open)
    ctx.fillStyle = 'rgba(208,180,128,.82)'; ctx.fillRect(-w / 2, -h / 2, w, h * 0.42);
    ctx.fillStyle = 'rgba(181,82,58,.55)'; for (let x = -w / 2; x < w / 2; x += 24) ctx.fillRect(x, -h / 2, 12, h * 0.42);
    ctx.strokeStyle = 'rgba(90,70,44,.6)'; ctx.lineWidth = 1; ctx.strokeRect(-w / 2, -h / 2, w, h * 0.42);
    ctx.fillStyle = '#3a3a34'; for (const [px, py] of [[-w / 2, -h / 2], [w / 2, -h / 2], [-w / 2, h / 2], [w / 2, h / 2], [-w / 2, 0], [w / 2, 0]]) { ctx.fillRect(px - 3, py - 3, 6, 6); }
    ctx.strokeStyle = '#4c4a42'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-w / 2, 0); ctx.lineTo(-w / 2, h / 2); ctx.moveTo(w / 2, 0); ctx.lineTo(w / 2, h / 2); ctx.stroke();
    rwStencil('RW SHELTER', 0, -h / 2 + 22, 11, 'rgba(90,60,36,.6)');
    return;
  }
  // the shed: floor and bay markings, then the walls on three sides, a gantry beam, a bench, door rails on the open side
  ctx.fillStyle = '#8e8a7e'; ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.fillStyle = 'rgba(60,50,40,.25)'; for (let i = 0; i < 10; i++) { ctx.beginPath(); ctx.ellipse(-60 + (i * 37) % 130, -30 + (i * 23) % 80, 10, 4, 0.3, 0, TAU); ctx.fill(); }
  ctx.strokeStyle = 'rgba(232,196,96,.7)'; ctx.lineWidth = 2; ctx.setLineDash([8, 5]); ctx.strokeRect(-80, -44, 76, 96); ctx.strokeRect(18, -40, 66, 90); ctx.setLineDash([]);
  ctx.fillStyle = 'rgba(232,196,96,.55)'; ctx.font = '11px "Saira Stencil One", Impact, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('WALKER', -42, 46); ctx.fillText('VEHICLE', 51, 46);
  ctx.fillStyle = '#5a4a36'; ctx.fillRect(-60, -h / 2 + 9, 44, 9); ctx.fillStyle = '#7a3a2a'; ctx.fillRect(30, -h / 2 + 9, 16, 10); ctx.fillStyle = '#3a3a34'; ctx.fillRect(52, -h / 2 + 9, 20, 9);
  ctx.fillStyle = '#4d4f48'; ctx.fillRect(-w / 2, -h / 2, w, 8); ctx.fillRect(-w / 2, -h / 2, 7, h - 6); ctx.fillRect(w / 2 - 7, -h / 2, 7, h - 6);
  ctx.fillStyle = '#62655c'; for (let x = -w / 2; x < w / 2; x += 10) ctx.fillRect(x + 1, -h / 2 + 1, 7, 6); for (let y = -h / 2 + 10; y < h / 2 - 8; y += 10) { ctx.fillRect(-w / 2 + 1, y, 5, 7); ctx.fillRect(w / 2 - 6, y, 5, 7); }
  ctx.fillStyle = 'rgba(255,240,210,.12)'; ctx.fillRect(-w / 2, -h / 2, w, 1.5);
  ctx.fillStyle = '#2e2f2a'; ctx.fillRect(-w / 2, h / 2 - 4, w, 3); hazard(ctx, -w / 2, h / 2 - 7, 14, 3); hazard(ctx, w / 2 - 14, h / 2 - 7, 14, 3);
  ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.fillRect(-w / 2 + 7, -12, w - 14, 6); ctx.fillStyle = '#6e6b60'; ctx.fillRect(-w / 2 + 7, -15, w - 14, 5); ctx.fillStyle = '#c9a24a'; ctx.fillRect(-20, -17, 12, 9);
}
// ---------- the supply depot: a dump in the open (1), a prefab store with a dock (2) ----------
function rwArtDepot(lv, dead) {
  const [w, h] = RW_SIZE.depot(lv);
  if (dead) { rwRubble(w, h, 39); return; }
  if (lv < 2) {
    rwBagRow(ctx, -w / 2, h / 2 - 4, w, 0);
    ctx.fillStyle = 'rgba(20,12,6,.28)'; ctx.fillRect(-46, -38, 64, 44);
    ctx.fillStyle = '#8a7f5a'; ctx.beginPath(); ctx.moveTo(-50, -40); ctx.lineTo(14, -44); ctx.lineTo(16, 2); ctx.lineTo(-48, 6); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(50,40,24,.6)'; ctx.lineWidth = 1; ctx.stroke();
    ctx.strokeStyle = 'rgba(50,40,24,.4)'; ctx.beginPath(); ctx.moveTo(-50, -40); ctx.lineTo(16, 2); ctx.moveTo(14, -44); ctx.lineTo(-48, 6); ctx.stroke();
    for (const [cx, cy] of [[30, -30], [44, -30], [30, -16], [44, -16], [37, -23]]) drawCrateAt(cx, cy, 12);
    for (const [dx, dy, c] of [[-40, 18, '#7a3a2a'], [-30, 20, '#7a3a2a'], [-35, 28, '#4a5a3a'], [10, 22, '#4a5a3a'], [20, 20, '#7a3a2a']]) { ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.arc(dx + 1.5, dy + 2, 5, 0, TAU); ctx.fill(); ctx.fillStyle = c; ctx.beginPath(); ctx.arc(dx, dy, 5, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,.4)'; ctx.lineWidth = 0.8; ctx.stroke(); }
    return;
  }
  ctx.fillStyle = 'rgba(20,12,6,.3)'; ctx.fillRect(-w / 2 + 6, -h / 2 + 8, w, h);
  ctx.fillStyle = '#9d9280'; ctx.fillRect(-60, -h / 2, 120, 22); ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = 1; ctx.strokeRect(-60, -h / 2, 120, 22); hazard(ctx, -60, -h / 2, 120, 3);
  for (const [cx, cy] of [[-46, -44], [-34, -44], [36, -44], [46, -40]]) drawCrateAt(cx, cy, 11);
  ctx.fillStyle = '#d8a83a'; ctx.fillRect(-12, -50, 14, 10); ctx.fillStyle = '#3a3a34'; ctx.fillRect(-14, -52, 3, 14); ctx.fillRect(-16, -54, 3, 4);
  rwRibRoof(-w / 2, -h / 2 + 22, w, h - 22, '#bdb4a0', 'rgba(110,100,84,.35)', 7, true);
  rwAC(-50, 20); rwAC(50, 24); ctx.fillStyle = '#7d7868'; for (const vx of [-20, 0, 20]) { ctx.beginPath(); ctx.arc(vx, 14, 4, 0, TAU); ctx.fill(); }
  rwStencil('SUPPLY', 0, 38, 14, 'rgba(90,64,40,.5)');
}
// ---------- a crew bunkhouse ----------
function rwArtBunk(dead, n) {
  if (dead) { rwRubble(110, 50, 41 + n); return; }
  ctx.fillStyle = 'rgba(20,12,6,.3)'; ctx.fillRect(-50, -18, 110, 50);
  rwRibRoof(-55, -25, 110, 50, '#c4b89c', 'rgba(110,100,84,.35)', 6, true);
  rwAC(-36, 0); rwAC(36, 2);
  ctx.fillStyle = '#4a4640'; ctx.fillRect(-6, -27, 12, 3); ctx.fillStyle = '#7a6a54'; ctx.fillRect(-10, -32, 20, 5);
  rwStencil('BUNK ' + n, 0, 4, 10);
}
// ---------- the dispatcher: Redwell buildings are 'bld' entities of type 'rw_<id>' ----------
function drawRwBld(b) {
  const id = b.type.slice(3), lv = b.lv || 1, dead = !!b.dead;
  const hy = id === 'hangar' ? RW_SIZE.hangar(lv)[1] / 2 - 14 : 0;
  ctx.save(); ctx.translate(b.x, b.y + hy);
  if (id === 'cmd') rwArtCmd(lv, dead); else if (id === 'well') rwArtWell(dead); else if (id === 'plant') rwArtPlant(dead); else if (id === 'wtower') rwArtWTower(dead);
  else if (id === 'hangar') rwArtHangar(lv, dead); else if (id === 'depot') rwArtDepot(lv, dead); else if (id === 'bunk1') rwArtBunk(dead, 1); else if (id === 'bunk2') rwArtBunk(dead, 2);
  ctx.restore();
}
const _rwDrawBuilding = drawBuilding;
drawBuilding = function (b) { if (b.type && b.type.startsWith('rw_')) { drawRwBld(b); return; } _rwDrawBuilding(b); };
