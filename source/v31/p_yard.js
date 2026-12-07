// ================= V22: the lived-in yard =================
// The user asked for "more stuff within the perimeter of the base, small buildings, random doodads". Three kinds:
// small buildings (a second gate booth, a radio shack, a canteen, sheds, latrines), crew life (camp fires with people
// round them, washing lines, a kickabout pitch, parked trucks) and clutter (containers, crate stacks, a fuel point
// with a pipe from the refinery, a scrap pile, floodlights, sandbags). Every piece is in base coordinates and shows up
// with the command post level that clears its ground (and the building it belongs to); each spot was checked against
// every road, path, building, plot, turret, tower and existing yard piece at every level (test/yard22_check.py).
// yardExtra()      the pieces that need collision: { k, x, y, obst: [[x, y, r]...], soft }
// paintYardExtra() paints them into the base ground (ctx === g); props become real objects in missions
// yardCrewPosts()  spots where crew loiter when you walk the base
const YD_SKIN = ['#c9a27e', '#8a6648', '#b98c68', '#6e4f38'], YD_CLOTH = ['#5a5a48', '#4d5560', '#6a5a40', '#5e4a3a', '#55604a'];
// every piece: k = kind, L = command post level it needs, need() = any other condition, foot = circles it occupies
// (for the checker), obst = collision circles (props are solid on their own and carry none), soft = units walk through
function ydItems() {
  const cmd = B_('cmd'), wb = wallBox(), walls = B_('walls') && wb, out = [];
  const I = (L, k, x, y, o) => { if (cmd >= L && (!o || !o.need || o.need())) out.push(Object.assign({ k, x, y, foot: [[x, y, 12]], obst: [] }, o || {})); };
  // ---- level 1: the crew's washing line by the tents
  I(1, 'laundry', 790, 948, { x2: 846, y2: 948, foot: [[804, 948, 8], [818, 948, 8], [832, 948, 8]], soft: true, crew: [[818, 966]] });
  // ---- level 2: a camp fire west of the huts, a radio shack, a truck parked east of the pad
  I(2, 'campfire', 596, 724, { foot: [[596, 724, 26]], obst: [[596, 724, 9]], seats: 3, crew: [[596, 758]] });   // V26: a step south-west, clear of the crew quarters' new plot
  // V26: the radio shack went west with the range (it stood under the range hut and still does)
  I(2, 'radio', 520, 728, { foot: [[520, 728, 22]], obst: [[512, 728, 14], [530, 728, 14]], crew: [[520, 752]] });
  I(2, 'truck', 1416, 842, { a: Math.PI / 2, tk: 'box', foot: [[1416, 824, 12], [1416, 860, 12]], crew: [[1357, 862]] });   // V24: stands upright beside the new link road
  // ---- level 3: a second gate booth for the out lane, the fuel point by the east cliff
  if (walls) I(3, 'booth', 1052, wb.y0 + 72, { foot: [[1052, wb.y0 + 72, 14]], obst: [[1052, wb.y0 + 72, 12]] });
  I(3, 'fuel', 1668, 860, { foot: [[1650, 860, 15], [1688, 860, 15], [1712, 854, 8]], crew: [[1680, 886]] });   // V25: moved down out of the east side turret's way
  if (B_('refinery')) I(3, 'pipe', 1606, 846, { x2: 1630, y2: 868, foot: [], soft: true });
  // ---- level 4: the firing step along the north wall: containers, crate stacks, floodlights, sandbags, a shed by the fuel point
  if (walls) {
    const yN = wb.y0 + 54;
    I(4, 'container', 790, yN, { col: '#5a5c55', foot: [[772, yN, 12], [790, yN, 12], [808, yN, 12]], crew: [[790, yN + 26]] });
    I(4, 'container', 1210, yN, { col: '#6b5a3e', foot: [[1192, yN, 12], [1210, yN, 12], [1228, yN, 12]], crew: [[1210, yN + 26]] });
    I(4, 'crates', 735, yN, { foot: [[735, yN, 17]] });
    I(4, 'crates', 1265, yN, { foot: [[1265, yN, 17]] });
    I(4, 'flood', 640, yN - 12, { foot: [[640, yN - 12, 7]] });
    I(4, 'flood', 1360, yN - 12, { foot: [[1360, yN - 12, 7]] });
    I(4, 'sandbags', 1400, yN, { foot: [[1400, yN, 17]], obst: [[1400, yN, 15]] });
  }
  I(4, 'shed', 1756, 816, { w: 34, h: 26, col: '#5c5f55', foot: [[1756, 816, 18]], obst: [[1756, 816, 15]] });
  // ---- level 5: the full compound. A canteen with tables in the north yard, a kickabout pitch by the main road,
  // people round the old camp fire, latrines, a washing line and a shed down the west side, a scrap pile in the
  // south-west corner, sandbags by the second tower
  I(5, 'canteen', 705, 455, { w: 118, h: 40, foot: [[665, 455, 21], [705, 455, 21], [745, 455, 21], [800, 474, 13], [846, 474, 13]], obst: [[663, 455, 19], [705, 455, 19], [747, 455, 19], [800, 474, 10], [846, 474, 10]], crew: [[705, 488], [822, 496]] });
  I(5, 'pitch', 1105, 480, { w: 126, h: 72, foot: [[1060, 465, 22], [1105, 465, 22], [1150, 465, 22], [1060, 497, 22], [1105, 497, 22], [1150, 497, 22]], soft: true });   // V27: no crew posts on the pitch (workers stood on it); the players are drawn live
  I(5, 'firecrew', 560, 500, { foot: [], soft: true, crew: [[560, 530]] });
  I(5, 'loo', 252, 505, { foot: [[252, 505, 12]] });   // V26: north, out of the line behind the range's berm
  I(5, 'laundry', 258, 638, { x2: 258, y2: 708, foot: [[258, 652, 8], [258, 673, 8], [258, 694, 8]], soft: true, crew: [[280, 676]] });
  I(5, 'shed', 256, 746, { w: 30, h: 26, col: '#6a5a40', vert: true, foot: [[256, 746, 17]], obst: [[256, 746, 14]] });
  I(5, 'scrap', 262, 828, { foot: [[262, 828, 20]], crew: [[296, 816]] });
  // V25: a guard booth inside each side gate, its barrier raised along the edge of the track (only the full compound
  // has the room: before that the turrets and towers stand there)
  if (walls) { const gy = gateY(); I(5, 'sbooth', wb.x0 + 60, gy - 42, { side: 1, foot: [[wb.x0 + 60, gy - 42, 15]], obst: [[wb.x0 + 60, gy - 42, 12]] }); I(5, 'sbooth', wb.x1 - 60, gy + 42, { side: -1, foot: [[wb.x1 - 60, gy + 42, 15]], obst: [[wb.x1 - 60, gy + 42, 12]] }); }
  if (walls) I(5, 'sandbags', 600, wb.y0 + 54, { foot: [[600, wb.y0 + 54, 17]], obst: [[600, wb.y0 + 54, 15]] });
  return out;
}
function yardExtra() { return ydItems().filter(d => d.obst && d.obst.length); }
function yardCrewPosts() { const out = []; for (const d of ydItems()) for (const p of d.crew || []) out.push(p); return out; }
// ---------- painting ----------
// a person seen from above: shadow, shoulders, head; sitting folk are a little rounder and lower
function ydFigure(x, y, a, i, sit) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(a);
  ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(1.5, 2, sit ? 5.5 : 5, sit ? 4.5 : 3.6, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = YD_CLOTH[i % YD_CLOTH.length]; ctx.beginPath(); ctx.ellipse(0, 0, sit ? 4.6 : 4.2, sit ? 3.8 : 2.8, 0, 0, TAU); ctx.fill();
  if (sit) { ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.fillRect(1, -2.4, 4, 4.8); }
  ctx.fillStyle = YD_SKIN[(i * 3 + 1) % YD_SKIN.length]; ctx.beginPath(); ctx.arc(-0.6, 0, 1.9, 0, TAU); ctx.fill();
  if (i % 3 === 0) { ctx.fillStyle = '#3e3a2c'; ctx.beginPath(); ctx.arc(-0.8, 0, 2, Math.PI * 0.6, Math.PI * 1.4); ctx.fill(); }
  ctx.restore();
}
function ydLaundry(d) {
  const { x, y, x2, y2 } = d, L = hyp(x2 - x, y2 - y), a = Math.atan2(y2 - y, x2 - x);
  ctx.save(); ctx.translate(x, y); ctx.rotate(a);
  ctx.fillStyle = 'rgba(0,0,0,.3)'; for (const px of [0, L]) { ctx.beginPath(); ctx.arc(px + 2, 3, 2.4, 0, TAU); ctx.fill(); }
  ctx.strokeStyle = 'rgba(200,196,180,.55)'; ctx.lineWidth = 0.7; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(L, 0); ctx.stroke();
  const cols = ['#8a8774', '#5d6a74', '#8a6a4a', '#a8a08a', '#6b7350', '#7a5a4a'];
  for (let k = 0, px = 5; px < L - 6; k++) { const w = 5 + (k * 7 % 4); ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.fillRect(px + 1.5, 1.5, w, 6); ctx.fillStyle = cols[(k + Math.round(x)) % cols.length]; ctx.fillRect(px, -0.5, w, 6 + (k % 2)); px += w + 2.5; }
  ctx.fillStyle = '#3a3426'; for (const px of [0, L]) { ctx.beginPath(); ctx.arc(px, 0, 1.8, 0, TAU); ctx.fill(); }
  ctx.restore();
}
function ydCampfire(x, y, n) {
  for (const a of [0.3, 2.4, 4.4]) { ctx.save(); ctx.translate(x + Math.cos(a) * 16, y + Math.sin(a) * 16); ctx.rotate(a + Math.PI / 2); ctx.fillStyle = 'rgba(0,0,0,.3)'; rrect(ctx, -8, -1, 18, 5, 2.5); ctx.fill(); ctx.fillStyle = '#5e4a2e'; rrect(ctx, -9, -2.5, 18, 5, 2.5); ctx.fill(); ctx.restore(); }
  const gr = ctx.createRadialGradient(x, y, 0, x, y, 24); gr.addColorStop(0, 'rgba(230,140,60,.3)'); gr.addColorStop(1, 'rgba(230,140,60,0)'); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(x, y, 24, 0, TAU); ctx.fill();
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; ctx.fillStyle = '#4a4943'; ctx.beginPath(); ctx.arc(x + Math.cos(a) * 6.5, y + Math.sin(a) * 6.5, 2.2, 0, TAU); ctx.fill(); }
  ctx.fillStyle = '#2a1a10'; ctx.beginPath(); ctx.arc(x, y, 4.5, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(220,120,60,.7)'; ctx.beginPath(); ctx.arc(x, y, 2.4, 0, TAU); ctx.fill();
  ydFireCrew(x, y, n);
}
// people on the log benches round a fire, facing it
function ydFireCrew(x, y, n) { [0.3, 2.4, 4.4].slice(0, n).forEach((a, i) => ydFigure(x + Math.cos(a) * 21, y + Math.sin(a) * 21, a + Math.PI, i + Math.round(x), true)); }
function ydRadio(x, y) {
  gable(x, y, 40, 28, '#5a5c52', false);
  ctx.fillStyle = '#1a1f20'; ctx.fillRect(x - 5, y + 13, 10, 2);
  mastAt(x + 30, y - 12, 20);
  ctx.strokeStyle = 'rgba(30,30,26,.8)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x + 18, y - 4); ctx.quadraticCurveTo(x + 26, y - 4, x + 30, y - 12); ctx.stroke();
  dishAt(x - 26, y - 6, 6);
  ctx.fillStyle = 'rgba(220,178,78,.5)'; ctx.font = '7px "Saira Stencil One", Impact, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('RADIO', x, y + 3);
}
function ydCanteen(d) {
  const { x, y, w, h } = d;
  quonset(x, y, w, h, '#5c5f55');
  stencilAt('CANTEEN', x, y + 5, 13, 'rgba(220,178,78,.5)');
  ctx.fillStyle = '#1d1e1b'; ctx.fillRect(x - 10, y + h / 2 - 2, 20, 4);   // the door, facing the yard
  stackAt(x + w / 2 - 14, y - 8, 4);
  // two picnic tables with benches, and a few people at them
  for (const [tx, ty] of [[800, 474], [846, 474]]) {
    ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.fillRect(tx - 10, ty - 5, 24, 13);
    ctx.fillStyle = '#5e4a2e'; ctx.fillRect(tx - 12, ty - 9, 24, 3); ctx.fillRect(tx - 12, ty + 6, 24, 3);
    ctx.fillStyle = '#6e5836'; ctx.fillRect(tx - 12, ty - 4, 24, 8); ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = 0.8; for (const k of [-6, 0, 6]) { ctx.beginPath(); ctx.moveTo(tx + k, ty - 4); ctx.lineTo(tx + k, ty + 4); ctx.stroke(); }
  }
  ydFigure(794, 465, Math.PI / 2, 1, true); ydFigure(806, 484, -Math.PI / 2, 2, true); ydFigure(852, 465, Math.PI / 2, 4, true);
}
function ydPitch(d) {
  const { x, y, w, h } = d, x0 = x - w / 2, y0 = y - h / 2;
  ctx.fillStyle = 'rgba(96,92,64,.35)'; rrect(ctx, x0 - 6, y0 - 6, w + 12, h + 12, 8); ctx.fill();
  ctx.strokeStyle = 'rgba(224,216,186,.42)'; ctx.lineWidth = 1.4; ctx.strokeRect(x0, y0, w, h);
  ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, y0 + h); ctx.stroke(); ctx.beginPath(); ctx.arc(x, y, 11, 0, TAU); ctx.stroke();
  for (const s of [-1, 1]) {
    const gx = x + s * w / 2; ctx.strokeRect(s < 0 ? gx : gx - 14, y - 16, 14, 32);
    // the goal: two posts and a net, made of scrap pipe
    ctx.strokeStyle = '#3a3b36'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(gx, y - 9); ctx.lineTo(gx + s * 5, y - 9); ctx.lineTo(gx + s * 5, y + 9); ctx.lineTo(gx, y + 9); ctx.stroke();
    ctx.strokeStyle = 'rgba(200,196,180,.35)'; ctx.lineWidth = 0.5; for (let k = -7; k <= 7; k += 3.5) { ctx.beginPath(); ctx.moveTo(gx, y + k); ctx.lineTo(gx + s * 5, y + k); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(224,216,186,.42)'; ctx.lineWidth = 1.4;
  }
  // a kickabout in progress. V27: in a mission the players are drawn live (drawBaseLive) so they can get out of the
  // way; only the HQ picture, which nobody walks across, gets them painted on the ground
  if (BASE_STILL) {
    for (const [px, py, a, sd, k] of [[-56, 0, 0, 0, 1], [-24, -12, 0.3, 0, 0], [-20, 14, -0.2, 0, 0], [6, 2, 0.1, 0, 0], [56, 0, Math.PI, 1, 1], [26, -8, Math.PI - 0.3, 1, 0], [22, 16, Math.PI + 0.2, 1, 0], [-4, 6, Math.PI, 1, 0]])
      drawKicker({ x: x + px, y: y + py, a, side: sd, role: k ? 'k' : 'f', moving: false, walk: 0, hx: x + px, hy: y + py });
    drawBall(x - 2, y + 3);
  }
}
// the fuel point: a concrete pad with hazard edges under a tank and a drum stack, and a pump with its hose
function ydFuel(g, d) {
  const { x, y } = d;
  ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.fillRect(x - 38, y - 18, 82, 38);
  ctx.fillStyle = '#4b4c46'; ctx.fillRect(x - 40, y - 20, 82, 38); hazard(ctx, x - 40, y - 20, 82, 3); hazard(ctx, x - 40, y + 15, 82, 3);
  ctx.fillStyle = '#3a3b36'; ctx.fillRect(x + 40, y - 12, 10, 14); ctx.fillStyle = '#7a3a2a'; ctx.fillRect(x + 42, y - 10, 6, 4);
  ctx.strokeStyle = '#26271f'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x + 45, y + 2); ctx.bezierCurveTo(x + 50, y + 16, x + 30, y + 22, x + 22, y + 16); ctx.stroke();
  prop(g, 'tank', x - 18, y, { r: 14 });
  prop(g, 'drums', x + 20, y);
}
function ydPipe(d) {
  const { x, y, x2, y2 } = d;
  for (const [o, col] of [[3, '#2f302b'], [0, '#6a6c63']]) { ctx.strokeStyle = col; ctx.lineWidth = 5 - o * 0.6; ctx.beginPath(); ctx.moveTo(x, y + o * 0.4); ctx.lineTo(x2, y2 + o * 0.4); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(255,255,255,.15)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x, y - 1.2); ctx.lineTo(x2, y2 - 1.2); ctx.stroke();
  for (let t = 0.25; t < 1; t += 0.5) { const px = x + (x2 - x) * t, py = y + (y2 - y) * t; ctx.fillStyle = '#3a3b36'; ctx.fillRect(px - 2, py - 4, 4, 8); }
}
function ydBooth(x, y) {
  // the out-lane gate booth: the left-hand twin of the one by the in lane, its barrier on the road side
  ctx.save(); ctx.translate(x, y); ctx.scale(-1, 1); drawProp({ k: 'guard', x: 0, y: 0 }); ctx.restore();
  ydFigure(x + 4, y + 14, -Math.PI / 2, 4, false);
}
// V25: the side-gate booth. side 1: west gate, booth north of the track; -1: east gate, booth south of it
function ydSideBooth(d) {
  const { x, y, side } = d, by = y + side * 29, dir = -side;   // by: the barrier, along the near edge of the track
  gable(x, y, 20, 28, '#5c5f55', true); ctx.fillStyle = '#1a1f20'; ctx.fillRect(x - 6, y + side * 13 - 1, 12, 2);
  ctx.fillStyle = '#3a3b36'; ctx.fillRect(x + dir * 6 - 4, by - 3, 8, 6);
  ctx.save(); ctx.beginPath(); ctx.rect(Math.min(x + dir * 8, x + dir * 52), by - 2, 44, 4); ctx.clip(); for (let k = 0; k < 6; k++) { ctx.fillStyle = k % 2 ? '#c4553e' : '#d8d0a6'; ctx.fillRect(Math.min(x + dir * 8, x + dir * 52) + k * 8, by - 2, 8, 4); } ctx.restore();
  ydFigure(x - dir * 16, y + side * 10, side > 0 ? Math.PI / 2 : -Math.PI / 2, 3, false);
}
function paintYardExtra(g) {
  for (const d of ydItems()) {
    switch (d.k) {
      case 'laundry': ydLaundry(d); for (const [cx, cy] of d.crew || []) ydFigure(cx, cy - 8, -Math.PI / 2, Math.round(cx), false); break;
      case 'campfire': ydCampfire(d.x, d.y, d.seats || 3); break;
      case 'firecrew': ydFireCrew(d.x, d.y, 3); break;
      case 'radio': ydRadio(d.x, d.y); break;
      case 'truck': prop(g, 'truck', d.x, d.y, { a: d.a, tk: d.tk }); break;
      case 'booth': ydBooth(d.x, d.y); break;
      case 'sbooth': ydSideBooth(d); break;
      case 'fuel': ydFuel(g, d); break;
      case 'pipe': ydPipe(d); break;
      case 'container': prop(g, 'container', d.x, d.y, { a: -Math.PI / 2, col: d.col }); break;
      case 'crates': case 'scrap': case 'loo': prop(g, d.k, d.x, d.y); break;
      case 'flood': prop(g, 'flood', d.x, d.y); break;
      case 'sandbags': drawProp({ k: 'sandpile', x: d.x, y: d.y }); break;
      case 'shed': gable(d.x, d.y, d.w, d.h, d.col, d.vert); ctx.fillStyle = '#1d1e1b'; if (d.vert) ctx.fillRect(d.x - d.w / 2 - 1, d.y - 4, 2, 8); else ctx.fillRect(d.x - 4, d.y + d.h / 2 - 1, 8, 2); break;
      case 'canteen': ydCanteen(d); break;
      case 'pitch': ydPitch(d); break;
    }
  }
}
