// ================= V20 random jobs (3/3): Glory Hill, the settlement of the Travel Biblers =================
// V21: the user wanted space Mormons, not a monastic order and nothing kooky: the Church of the New Saint for God's
// Ever-Expanding Glory, the "Travel Biblers" to everyone else. Pioneer settlers: a white temple on a walled hill, a
// meeting house, a storehouse, a clinic, rows of family houses, big families, casseroles, no coffee and no swearing.
// Their Elders keep rifles (AI allies in white shirts, ALLY_UNI.saints), but the war band is already through the wall in
// two places when we land. We are hired: break through to the gate, clear the square, hold the walls beside the Elders,
// then break the war band when it comes all at once. (Internal ids from V20 stay: sanctum, dawn, church, infirm, ...)
CLIENTS.dawn = { name: 'The Travel Biblers', c: '#d9cfa8' };
SPEAKERS.PRIORESS = { tag: 'BISHOP HALVEY', c: '#e2d8b4' };
Object.assign(HAB_T, {
  church:  { r: 50, hp: 2800, name: 'temple' },
  infirm:  { r: 30, hp: 1000, name: 'clinic' },
  granary: { r: 28, hp: 900, name: 'storehouse' },
  dorm:    { r: 34, hp: 1000, name: 'family houses' },
  refect:  { r: 30, hp: 900, name: 'meeting house' },
});
const DW = { A: { x: 900, y: 820 }, R: 310, DZ: { x: 900, y: 2420 }, LANDER: { x: 1030, y: 2490 }, GATE: { x: 900, y: 1130 }, CHURCH: { x: 900, y: 690 } };
const DW_HABS = [['church', 0, -130, 0], ['infirm', -205, -50, 0], ['granary', 200, -50, 0], ['dorm', -175, 150, 0], ['refect', 175, 150, 0]];
const DW_POSTS = [[-250, 0, 'West wall'], [180, -175, 'North-east wall'], [0, 270, 'Gatehouse'], [0, -40, 'Temple steps']];
const DW_WAVES = [{ at: 10, s: 7, a: 3, dirs: ['W'] }, { at: 50, s: 8, a: 4, b: 1, dirs: ['N', 'E'] }, { at: 95, s: 8, a: 4, b: 1, dirs: ['W', 'N'] }, { at: 135, s: 9, a: 5, b: 1, dirs: ['E', 'W'] }];
const DW_TOWN = ['church', 'infirm', 'granary', 'dorm', 'refect'];
// ---------- the settlement's buildings (centred on 0,0) ----------
// light roofs: two shades either side of a ridge line, with shingle or seam lines
function lightRoof(x0, y0, w, h, ridgeV, c1, c2, edge) {
  ctx.fillStyle = edge || '#2a2720'; ctx.fillRect(x0 - 1.5, y0 - 1.5, w + 3, h + 3);
  if (ridgeV) { ctx.fillStyle = c1; ctx.fillRect(x0, y0, w / 2, h); ctx.fillStyle = c2; ctx.fillRect(x0 + w / 2, y0, w / 2, h); }
  else { ctx.fillStyle = c1; ctx.fillRect(x0, y0, w, h / 2); ctx.fillStyle = c2; ctx.fillRect(x0, y0 + h / 2, w, h / 2); }
  ctx.strokeStyle = 'rgba(0,0,0,.12)'; ctx.lineWidth = 0.7;
  if (ridgeV) for (let y = y0 + 3; y < y0 + h; y += 3.2) { ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x0 + w, y); ctx.stroke(); }
  else for (let x = x0 + 3; x < x0 + w; x += 3.2) { ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, y0 + h); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(255,255,255,.3)'; ctx.lineWidth = 1.2; ctx.beginPath(); if (ridgeV) { ctx.moveTo(x0 + w / 2, y0); ctx.lineTo(x0 + w / 2, y0 + h); } else { ctx.moveTo(x0, y0 + h / 2); ctx.lineTo(x0 + w, y0 + h / 2); } ctx.stroke();
}
// a spire seen from above: a square base with a four-sided point
function spire(x, y, s, gold) {
  ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.fillRect(x - s + 5, y - s + 7, s * 2, s * 2);
  ctx.fillStyle = '#ece6d4'; ctx.beginPath(); ctx.moveTo(x - s, y - s); ctx.lineTo(x, y); ctx.lineTo(x + s, y - s); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#d2cbb6'; ctx.beginPath(); ctx.moveTo(x + s, y - s); ctx.lineTo(x, y); ctx.lineTo(x + s, y + s); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#b8b19c'; ctx.beginPath(); ctx.moveTo(x - s, y + s); ctx.lineTo(x, y); ctx.lineTo(x + s, y + s); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c6bfaa'; ctx.beginPath(); ctx.moveTo(x - s, y - s); ctx.lineTo(x, y); ctx.lineTo(x - s, y + s); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(60,54,40,.5)'; ctx.lineWidth = 0.8; ctx.strokeRect(x - s, y - s, s * 2, s * 2);
  if (gold) { ctx.fillStyle = '#e0b84a'; ctx.beginPath(); ctx.arc(x, y, 2.6, 0, TAU); ctx.fill(); ctx.strokeStyle = '#8a6a1e'; ctx.lineWidth = 0.7; ctx.stroke(); ctx.fillStyle = 'rgba(255,240,180,.8)'; ctx.beginPath(); ctx.arc(x - 0.8, y - 0.8, 0.9, 0, TAU); ctx.fill(); }
}
// the Church's mark: a beehive, for industry (a domed hive of stacked bands with a little door)
function dawnMark(x, y, s, col) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = col; ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 0.5;
  for (let i = 0; i < 4; i++) { const w = 7 - i * 1.4, yy = 3 - i * 2.1; ctx.beginPath(); ctx.ellipse(0, yy, w, 1.2, 0, 0, TAU); ctx.fill(); ctx.stroke(); }
  ctx.beginPath(); ctx.arc(0, -5.6, 1.6, Math.PI, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.beginPath(); ctx.arc(0, 3.6, 1.2, Math.PI, TAU); ctx.fill();
  ctx.restore();
}
function drawAbbey(e, dead) {
  const t = e.type; ctx.save(); ctx.rotate(e.a || 0);
  const shadowR = (x0, y0, w, h) => { ctx.fillStyle = 'rgba(0,0,0,.42)'; ctx.fillRect(x0 + 7, y0 + 9, w, h); };
  if (t === 'church') {
    if (dead) { ruin(150, 60, 91); ruin(46, 100, 92); ctx.restore(); return; }
    // the temple: a long white hall, a tower of three spires at each end, the tallest at the east with the gold herald on it
    shadowR(-78, -28, 156, 56);
    ctx.fillStyle = '#f0ebdd'; ctx.fillRect(-78, -28, 156, 56); ctx.strokeStyle = '#5e5848'; ctx.lineWidth = 1.4; ctx.strokeRect(-78, -28, 156, 56);
    lightRoof(-62, -22, 124, 44, false, '#ddd6c3', '#c3bba5', '#8e8672');
    ctx.fillStyle = 'rgba(60,70,80,.55)'; for (let x = -56; x <= 56; x += 14) for (const s of [-1, 1]) ctx.fillRect(x - 1.5, s * 27 - 1.5, 3, 3);
    for (const [x, y, s, g] of [[-70, 0, 9, false], [-70, -18, 6, false], [-70, 18, 6, false], [72, 0, 11, true], [72, -19, 6.5, false], [72, 19, 6.5, false]]) spire(x, y, s, g);
    dawnMark(0, 0, 1.5, 'rgba(206,170,80,.75)');
  } else if (t === 'infirm') {
    if (dead) { ruin(70, 46, 93); ctx.restore(); return; }
    // the clinic: white clapboard, a grey roof, the red cross on a white board
    shadowR(-35, -23, 70, 46); lightRoof(-35, -23, 70, 46, false, '#9a9d9a', '#7f8380', '#4a4b47');
    ctx.fillStyle = '#ece6d6'; ctx.fillRect(-8, -8, 16, 16); ctx.fillStyle = '#b9433a'; ctx.fillRect(-2.5, -6, 5, 12); ctx.fillRect(-6, -2.5, 12, 5);
    ctx.fillStyle = '#b3aea0'; ctx.fillRect(24, -20, 6, 6);
  } else if (t === 'granary') {
    if (dead) { ruin(64, 50, 94); ctx.restore(); return; }
    // the storehouse: a long shed and a painted silo with the beehive on its cap
    shadowR(-30, -18, 40, 36); lightRoof(-30, -18, 38, 36, true, '#8f6a4a', '#7a5a3e', '#3a2c20');
    ctx.fillStyle = 'rgba(0,0,0,.42)'; ctx.beginPath(); ctx.arc(26, 7, 20, 0, TAU); ctx.fill();
    const gr = ctx.createRadialGradient(17, -5, 3, 20, 0, 20); gr.addColorStop(0, '#ece6d6'); gr.addColorStop(1, '#a8a291');
    ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(20, 0, 19, 0, TAU); ctx.fill(); ctx.strokeStyle = '#5e5848'; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.strokeStyle = 'rgba(0,0,0,.15)'; ctx.lineWidth = 0.8; for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; ctx.beginPath(); ctx.moveTo(20 + Math.cos(a) * 6, Math.sin(a) * 6); ctx.lineTo(20 + Math.cos(a) * 19, Math.sin(a) * 19); ctx.stroke(); }
    dawnMark(20, 0, 1.05, 'rgba(196,150,60,.85)');
  } else if (t === 'dorm') {
    const w = 88, h = 40;
    if (dead) { ruin(w, h, 95); ctx.restore(); return; }
    // family houses: four little houses in a row, each with its own roof colour and a garden patch behind
    for (let i = 0; i < 4; i++) {
      const x = -w / 2 + i * 22;
      ctx.fillStyle = 'rgba(90,110,60,.6)'; ctx.fillRect(x + 1, h / 2 - 7, 20, 7);
      shadowR(x + 2, -h / 2, 18, h - 9);
      lightRoof(x + 2, -h / 2, 18, h - 9, true, ['#8a5a44', '#5f6a50', '#6e6a62', '#7a5a3a'][i], ['#734a38', '#4f5a42', '#5b5852', '#654a30'][i], '#2a2620');
      ctx.fillStyle = '#d8d2c0'; ctx.fillRect(x + 9.5, -h / 2 - 1.5, 3, 3);
    }
  } else if (t === 'refect') {
    const w = 72, h = 46;
    if (dead) { ruin(w, h, 96); ctx.restore(); return; }
    // the meeting house: red brick under a dark roof, a white steeple at the front with a little spire
    shadowR(-w / 2, -h / 2, w, h); lightRoof(-w / 2, -h / 2, w, h, false, '#5a5550', '#48443f', '#2a2620');
    ctx.fillStyle = '#9a4a36'; ctx.fillRect(-w / 2, -h / 2, w, 3); ctx.fillRect(-w / 2, h / 2 - 3, w, 3);
    spire(-w / 2 - 6, 0, 8, false);
  }
  ctx.restore();
}
const _wreckHab2 = WRECK_DRAW.hab;
WRECK_DRAW.hab = (w, d) => { if (DW_TOWN.includes(w.type)) { drawAbbey(w, true); return; } _wreckHab2(w, d); };
// ---------- the hill, the garth, the fields, the orchard and the burial ground ----------
function paintDawnwatch(g) {
  const A = DW.A, rnd = mulberry32(7212);
  // the hill: a broad rise of pale rock and thin soil under the walls
  const gr = g.createRadialGradient(A.x, A.y, 120, A.x, A.y, 560); gr.addColorStop(0, 'rgba(86,80,64,.6)'); gr.addColorStop(0.6, 'rgba(76,70,56,.38)'); gr.addColorStop(1, 'rgba(76,70,56,0)');
  g.fillStyle = gr; g.beginPath(); g.arc(A.x, A.y, 560, 0, TAU); g.fill();
  g.strokeStyle = 'rgba(30,26,20,.32)'; g.lineWidth = 1.3; for (let i = 0; i < 200; i++) { const a = rnd() * TAU, r0 = DW.R + 60 + rnd() * 150; g.beginPath(); g.moveTo(A.x + Math.cos(a) * r0, A.y + Math.sin(a) * r0); g.lineTo(A.x + Math.cos(a) * (r0 + 8 + rnd() * 10), A.y + Math.sin(a) * (r0 + 8 + rnd() * 10)); g.stroke(); }
  // flagstones inside the walls
  g.fillStyle = 'rgba(96,90,76,.55)'; g.beginPath(); g.arc(A.x, A.y, DW.R - 6, 0, TAU); g.fill();
  for (let i = 0; i < 900; i++) { const a = rnd() * TAU, d = Math.sqrt(rnd()) * (DW.R - 14); g.fillStyle = rnd() < 0.5 ? 'rgba(120,112,94,.28)' : 'rgba(40,36,28,.22)'; g.fillRect(A.x + Math.cos(a) * d, A.y + Math.sin(a) * d, 9 + rnd() * 8, 6 + rnd() * 5); }
  // the square: a covered walk round a lawn with vegetable beds and a well
  const Gx = A.x, Gy = A.y + 40, S = 150;
  g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(Gx - S / 2 + 4, Gy - S / 2 + 6, S, S);
  g.fillStyle = '#6a655a'; g.fillRect(Gx - S / 2, Gy - S / 2, S, S); g.fillStyle = '#56603e'; g.fillRect(Gx - S / 2 + 18, Gy - S / 2 + 18, S - 36, S - 36);
  g.fillStyle = '#4b4f53'; for (let k = 0; k < 4; k++) { const L = S, n = 8; for (let i = 0; i <= n; i++) { const t = i / n * L - L / 2; const [x, y] = [[Gx + t, Gy - S / 2 + 9], [Gx + t, Gy + S / 2 - 9], [Gx - S / 2 + 9, Gy + t], [Gx + S / 2 - 9, Gy + t]][k]; g.beginPath(); g.arc(x, y, 2.6, 0, TAU); g.fill(); } }
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { if ((i === 1 || i === 2) && (j === 1 || j === 2)) continue; g.fillStyle = ['#5e7e44', '#4f6d3a', '#6d7a44'][(i + j) % 3]; g.fillRect(Gx - 48 + i * 26, Gy - 48 + j * 26, 18, 18); }
  g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.arc(Gx + 2, Gy + 3, 13, 0, TAU); g.fill(); g.fillStyle = '#7c776a'; g.beginPath(); g.arc(Gx, Gy, 12, 0, TAU); g.fill(); g.fillStyle = '#1b2423'; g.beginPath(); g.arc(Gx, Gy, 7, 0, TAU); g.fill();
  // the gatehouse path and the paved way up to the church door
  g.fillStyle = 'rgba(120,112,94,.4)'; g.fillRect(A.x - 16, A.y + 115, 32, 200); g.fillRect(A.x - 16, A.y - 80, 32, 46);
  // terraced fields down the south slope, cut across the road
  for (let k = 0; k < 6; k++) {
    const y = A.y + 420 + k * 46, x0 = A.x - 520 + k * 20, x1 = A.x + 520 - k * 20;
    for (const [a, b] of [[x0, A.x - 40], [A.x + 40, x1]]) {
      g.fillStyle = 'rgba(66,58,40,.8)'; g.fillRect(a, y, b - a, 34);
      g.fillStyle = ['#5d6b38', '#7a7a3e', '#55703c'][k % 3]; for (let x = a + 3; x < b - 3; x += 6 + rnd() * 2) g.fillRect(x, y + 4 + rnd() * 2, 3.4, 26);
      g.strokeStyle = 'rgba(40,34,24,.7)'; g.lineWidth = 2; g.beginPath(); g.moveTo(a, y + 35); g.lineTo(b, y + 35); g.stroke();
    }
  }
  // the orchard on the east shoulder: rows of small trees
  for (let i = 0; i < 6; i++) for (let j = 0; j < 7; j++) { const x = A.x + 420 + i * 34 + (j % 2) * 10, y = A.y - 170 + j * 40; g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.arc(x + 3, y + 4, 10, 0, TAU); g.fill(); g.fillStyle = ['#3f5a32', '#4f6d3a'][(i + j) % 2]; g.beginPath(); g.arc(x, y, 10, 0, TAU); g.fill(); g.fillStyle = 'rgba(190,150,70,.6)'; for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(x + rr(-6, 6), y + rr(-6, 6), 1.4, 0, TAU); g.fill(); } }
  // the burial ground on the west shoulder: rows of plain stones, a low wall round it
  const Bx = A.x - 560, By = A.y - 120;
  g.strokeStyle = '#6a655a'; g.lineWidth = 4; g.strokeRect(Bx - 70, By - 90, 140, 200);
  for (let i = 0; i < 5; i++) for (let j = 0; j < 7; j++) { const x = Bx - 52 + i * 26, y = By - 70 + j * 26; g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x + 2, y + 2, 9, 5); g.fillStyle = '#8a8478'; g.fillRect(x, y, 9, 5); }
  g.fillStyle = 'rgba(226,200,140,.35)'; g.font = '10px "Saira Stencil One", Impact, sans-serif'; g.textAlign = 'center'; g.fillText('REST', Bx, By + 128);
  // the beehive on both gateposts, and the settlement's name cut into the gate stone
  const s0 = ctx; ctx = g; dawnMark(DW.GATE.x - 70, DW.GATE.y + 40, 2, 'rgba(226,200,140,.5)'); dawnMark(DW.GATE.x + 70, DW.GATE.y + 40, 2, 'rgba(226,200,140,.5)'); ctx = s0;
  stencilG(g, 'GLORY HILL', DW.GATE.x, DW.GATE.y + 70, 14, 'rgba(220,210,170,.6)');
}
MISSIONS.sanctum = {
  id: 'sanctum', type: 'Defend', HOLD: 160,
  title: () => 'Relieve Glory Hill',
  lede: () => 'Glory Hill belongs to the Church of the New Saint for God\'s Ever-Expanding Glory, the Travel Biblers to everyone else: a walled hill with a white temple, a meeting house, a storehouse, a clinic and three hundred settlers, most of them children. Their Elders keep rifles, but an Oskai war band has broken the wall in two places and is massing for the last push. The Bishop has hired us. Break through to the gate, break the assault on the breaches, hold the walls beside the Elders, and break the war band when it comes all at once. If the temple falls, so does the contract.',
  objectives: () => ['Break through to the gate', 'Break the assault on the breaches', 'Hold the walls with the Elders', 'Break the great war band'],
  vars: () => ({}),
  lines: {
    start: [['PRIORESS', 'Scrapline, this is Bishop Orrin Halvey of Glory Hill, the Church of the New Saint for God\'s Ever-Expanding Glory. Most folks call us the Travel Biblers. The wall is open in two places and they are massing below the breaches.'], ['PRIORESS', 'We will pay what you ask. Please come quickly. There are a lot of children up here.'], ['DISPATCH', 'Contract accepted. Wheels down at the foot of the hill.']],
    climb: [['{S}', 'A temple with walls like that. Somebody expected trouble.'], ['ALLY', 'Elder Teague, captain of the guard. We are down to our last clips. They will come the moment they see you.']],
    o1: [['ALLY', 'Contractors at the gate! Open it, open it!'], ['PRIORESS', 'Thank you for coming, brothers and sisters. Mind the clinic. There are wounded in it.']],
    assault: [['ALLY', 'Here they come! Both breaches!'], ['PRIORESS', 'They have seen you. Elders, now.']],
    o2: [['PRIORESS', 'The breaches are ours again. They will come back with more. Brother Teague, two to a breach.'], ['ALLY', 'Elders to the walls! Two to a breach!']],
    wave: [['{S}', 'More of them, coming up the {DIR} slope!'], ['ALLY', 'Movement on the {DIR} wall!'], ['PRIORESS', 'They are coming from the {DIR}. Hold fast, all of you.']],
    o3: [['DISPATCH', 'Drums from every side of the hill. This is the whole band.'], ['PRIORESS', 'Then we stand together. Sister Lund, start the choir. Loud.']],
    churchHit: [['PRIORESS', 'They are at the temple doors!'], ['ALLY', 'The temple! Get them off the temple!']],
    habHit: [['ALLY', 'They are at the {HAB}!'], ['PRIORESS', 'The {HAB}. Please.']],
    habLost: [['PRIORESS', 'The {HAB} is burning. We built it once, we can build it again. We are good at building.']],
    allyDown: [['ALLY', 'Elder down! Close the gap!'], ['ALLY', 'We lost a brother at the wall!'], ['ALLY', 'Sister down! Keep firing!']],
    allySquadGone: [['PRIORESS', 'The {SQ} guard is gone. Every one of them.']],
    breach: [['ALLY', 'They have opened the {DIR} wall!']],
    win: [['PRIORESS', 'They are leaving the hill. Thank you, all of you. There will be casseroles.'], ['ALLY', 'Somebody tell the choir they can stop now.']],
    lose: [['PRIORESS', 'The temple is burning. Take your people and go. God keep you.']],
    ambient: [['PRIORESS', 'Eleven children, and every one of them wants a ride in your walker.'], ['ALLY', 'No coffee, no swearing and no retreat. Mostly no swearing.'], ['{S}', 'Never fought next to missionaries before.'], ['ALLY', 'Sister Lund says you will all have casserole after this. Casserole is not optional.'], ['{S}', 'Oh my heck. Now they have me saying it.']],
  },
  map() {
    const A = DW.A;
    return { w: 1800, h: 2600, seed: 7212 + (CTX.c.id % 5), treeN: 280, brushN: 60,
      clear: [[DW.DZ.x, DW.DZ.y, 250, 'soil'], [A.x, A.y, 470, 'soil'], [A.x, A.y + 560, 430, 'soil'], [A.x + 520, A.y - 40, 200, 'soil'], [A.x - 560, A.y - 120, 180, 'soil']],
      roads: [{ pts: [[900, 2340], [880, 2000], [930, 1700], [890, 1420], [900, 1180]], w: 34 }],
      trails: [[[600, 820], [380, 760], [-20, 800]], [[1100, 560], [1300, 360], [1500, -20]], [[900, 500], [880, 250], [900, -20]]],
      brushF: [[480, 1800, 50], [1320, 1800, 50], [360, 1500, 46], [1440, 1500, 46], [300, 300, 46], [1500, 260, 46], [700, 2150, 44], [1100, 2150, 44]],
      obst: [[DW.LANDER.x, DW.LANDER.y, 50], [A.x, A.y + 40, 13]], block: [[DW.LANDER.x, DW.LANDER.y, 40]],
      // no trees on the terraces, in the orchard rows or in the burial ground
      noTree: (x, y, r) => (Math.abs(x - A.x) < 560 + r && y > A.y + 400 - r && y < A.y + 720 + r) || (x > A.x + 390 - r && x < A.x + 660 + r && y > A.y - 200 - r && y < A.y + 110 + r) || (Math.abs(x - (A.x - 560)) < 90 + r && y > A.y - 230 - r && y < A.y + 30 + r),
      covers: [{ x: A.x - DW.R + 40, y: A.y, r: 60 }, { x: A.x + 205, y: A.y - 205, r: 60 }, { x: DW.GATE.x, y: DW.GATE.y - 40, r: 60 }],
      paint: g => { paintDZ(g, DW.DZ, DW.LANDER, 'DZ-21', -0.35); paintDawnwatch(g); prop(g, 'crates', A.x + 120, A.y + 230); prop(g, 'logs', A.x - 120, A.y + 240); prop(g, 'pallets', A.x + 250, A.y + 30); prop(g, 'medbox', A.x - 150, A.y - 10); } };
  },
  setup() {
    const A = DW.A, ms = G.ms = { habs: [], waveI: 0, t1: 0, t2: 0, t3: 0, habT: -99, churchT: -99, climbed: false, wardens: [] };
    SPEAKERS.ALLY = { tag: 'ELDER TEAGUE', c: '#d8d3c3' };
    opsStart(DW.DZ);
    this.ring = addRing({ cx: A.x, cy: A.y, R: DW.R, team: 'p', style: 'fortress', gates: [Math.PI / 2], hpMul: 0.45 });
    // the wall is already open in two places: the west and the north-east
    for (const a of [Math.PI, -Math.PI / 4]) { const s = ringAt(this.ring, a); if (s && !s.gate) killWall(s); }
    for (const [t, dx, dy, a] of DW_HABS) ms.habs.push(addHab(t, A.x + dx, A.y + dy, a));
    ms.church = ms.habs[0];
    habFoot(ms.church, [[-52, 0, 26], [52, 0, 26], [74, 0, 22], [0, -40, 20], [0, 40, 20], [-88, 0, 20]]);
    habFoot(ms.habs.find(h => h.type === 'dorm'), [[-30, 0, 20], [30, 0, 20]]);
    // four squads of Elders at their posts; the gatehouse squad carries the settlement's one machine gun
    ms.wardens = DW_POSTS.map(([dx, dy, name], i) => spawnAllySquad({ key: 'DAWN' + i, name, lead: ['Teague', 'Sorensen', 'Lund', 'Wilcox'][i], x: A.x + dx, y: A.y + dy, uni: 'saints', color: '#d9cfa8', hp: 75, weapon: i === 2 ? 'allymg' : 'ally', face: Math.atan2(dy, dx) }));
    // the Elders are down to their last clips and keep their heads down until we reach the gate
    ms.wardens.forEach((sq, i) => { allyGoal(sq, A.x + DW_POSTS[i][0], A.y + DW_POSTS[i][1], 'hold', 34); sq.hold = true; });
    exploreCircle(A.x, A.y, DW.R + 60);
    // the war band: massed below both breaches and on the north slope, waiting for the last push, and across the road below the gate
    group('west', { breakAt: 0.3, label: 'war band' }, [['spear', 240, 760], ['spear', 220, 800], ['archer', 200, 740], ['spear', 260, 830], ['archer', 190, 790], ['beast', 170, 860], ['spear', 250, 720]]);
    group('ne', { breakAt: 0.3, label: 'war band' }, [['spear', 1390, 330], ['spear', 1420, 360], ['archer', 1440, 310], ['spear', 1370, 300], ['archer', 1450, 380], ['spear', 1400, 280]]);
    group('north', { breakAt: 0.3, label: 'war band' }, [['spear', 880, 230], ['spear', 920, 240], ['archer', 900, 200], ['spear', 860, 260], ['archer', 940, 210]]);
    group('gate', { breakAt: 0.35, label: 'war band' }, [['spear', 870, 1330], ['spear', 930, 1340], ['spear', 900, 1360], ['archer', 860, 1390], ['archer', 950, 1390], ['spear', 840, 1310], ['spear', 960, 1310], ['archer', 900, 1410]]);
    group('slope', { breakAt: 0.4 }, [['spear', 880, 1720], ['archer', 920, 1740], ['spear', 860, 1700]]);
  },
  start() { for (const l of this.lines.start) sayLine(l, 2); },
  band() { return G.ents.filter(isFoe).length + G.spawnQ.length; },
  // the fight that matters is on the hill: stragglers out in the trees do not hold the contract up
  near(r) { const A = DW.A; return G.ents.filter(e => isFoe(e) && hyp(e.x - A.x, e.y - A.y) < (r || DW.R + 260)); },
  nearestLeft(r) { const A = DW.A, left = this.near(r); let b = null, bd = 1e9; for (const e of left) { const d = hyp(e.x - A.x, e.y - A.y); if (d < bd) { bd = d; b = e; } } return { left, b }; },
  inside() { const A = DW.A; return G.ents.filter(e => isFoe(e) && hyp(e.x - A.x, e.y - A.y) < DW.R - 10).length; },
  wardensAlive() { return G.allies.reduce((a, sq) => a + sq.members.filter(s => !s.dead).length, 0); },
  update(dt) {
    const ms = G.ms, A = DW.A;
    if (!ms.climbed && oursNear({ x: 900, y: 1600 }, 260)) { ms.climbed = true; sayKey('climb', {}, 2); }
    for (const h of ms.habs) if (!h.dead && h.hp < h.maxHp * 0.55 && Math.random() < dt * 2) smoke(h.x + rr(-h.r, h.r) * 0.6, h.y + rr(-h.r, h.r) * 0.6, 8, 22);
    if (G.obj === 0 && oursNear(DW.GATE, 170)) completeObj();
    if (G.obj === 1 && G.t > ms.t1 + 12 && this.inside() <= 1 && this.near().length <= 2) completeObj();
    if (G.obj === 2) {
      const el = G.t - ms.t2;
      if (ms.waveI < DW_WAVES.length && el >= DW_WAVES[ms.waveI].at) { const w = DW_WAVES[ms.waveI]; spawnWave(w, 'dw' + ms.waveI, DW.CHURCH); ms.waveI++; sayKey('wave', { DIR: joinList(w.dirs.map(d => DIR_NAME[d])) }, 2); sfx('horn'); }
      if (el >= this.HOLD) completeObj();
    }
    if (G.obj === 3 && G.t > ms.t3 + 14 && !G.spawnQ.length && (this.near(DW.R + 420).length <= 2 || (G.t > ms.t3 + 100 && this.near(DW.R + 420).length <= 5))) endGame(true);
  },
  onObj(i) {
    const ms = G.ms, A = DW.A;
    if (i === 1) {
      ms.t1 = G.t; sayKey('o1', {}, 2); sayKey('assault', {}, 2); sfx('drums');
      for (const sq of ms.wardens) sq.hold = false;
      alertGroup('west', A.x - DW.R, A.y); alertGroup('ne', A.x + 220, A.y - 220); alertGroup('north', DW.CHURCH.x, DW.CHURCH.y); alertGroup('gate', DW.GATE.x, DW.GATE.y);
    }
    if (i === 2) { ms.t2 = G.t; sayKey('o2', {}, 2); ms.wardens.forEach((sq, k) => allyGoal(sq, A.x + DW_POSTS[k][0], A.y + DW_POSTS[k][1], 'hold', 34)); }
    if (i === 3) {
      ms.t3 = G.t; sayKey('o3', {}, 3); sfx('drums');
      spawnWave({ s: 12, a: 6, b: 3, dirs: ['N', 'W', 'E'] }, 'great', DW.CHURCH);
      for (const n of G.ents) if (isFoe(n)) { n.wary = false; alertNative(n, DW.CHURCH.x + rr(-80, 80), DW.CHURCH.y + rr(-40, 80)); }
    }
  },
  onHit(e) {
    const ms = G.ms;
    if (e === ms.church && G.t - ms.churchT > 16) { ms.churchT = G.t; sayKey('churchHit', {}, 2); }
    else if (e.kind === 'hab' && G.t - ms.habT > 16) { ms.habT = G.t; sayKey('habHit', { HAB: e.label }, 2); }
  },
  onWallDown(e) { if (e.team === 'p' && G.state === 'play') sayKey('breach', { DIR: compass(e.am) }, 2); },
  onStructLost(e) { if (e.kind === 'hab') { dropHab(e); sayKey('habLost', { HAB: e.label }, 2); } },
  marker() {
    const A = DW.A;
    if (G.obj === 0) return { x: DW.GATE.x, y: DW.GATE.y, r: 110, label: 'GATE' };
    if (G.obj === 1) {
      // anything already inside the walls is the first job: point at the one nearest the church
      if (G.t > G.ms.t1 + 12) { let bi = null, bd = 1e9; for (const e of this.near(DW.R - 10)) { const d = hyp(e.x - DW.CHURCH.x, e.y - DW.CHURCH.y); if (d < bd) { bd = d; bi = e; } } if (bi) return { x: bi.x, y: bi.y, r: 50, label: 'INSIDE THE WALLS' }; }
      const { left, b } = this.nearestLeft(); if (b && left.length <= 4 && G.t > G.ms.t1 + 12) return { x: b.x, y: b.y, r: 50, label: 'WAR BAND' }; return { x: A.x, y: A.y + 40, r: DW.R - 40, label: 'BREACHES' };
    }
    if (G.obj === 2) return { x: DW.CHURCH.x, y: DW.CHURCH.y, r: 90, label: 'TEMPLE', prog: clamp((G.t - G.ms.t2) / this.HOLD, 0, 1) };
    const { left, b } = this.nearestLeft(DW.R + 420); if (b && left.length <= 4 && G.t > G.ms.t3 + 14) return { x: b.x, y: b.y, r: 50, label: 'WAR BAND' };
    return { x: A.x, y: A.y, r: DW.R, label: 'GLORY HILL' };
  },
  sub() {
    const ms = G.ms, w = this.wardensAlive(), c = ms.church;
    if (G.obj === 1) { const n = this.near().length; return { f: c.hp / c.maxHp, txt: `${n} in the assault · ${this.inside()} inside · ${w} Elders` }; }
    if (G.obj === 2) { const f = clamp((G.t - ms.t2) / this.HOLD, 0, 1); return { f, txt: `holding ${Math.floor(f * 100)}% · ${w} Elders · temple ${Math.ceil(Math.max(0, c.hp) / c.maxHp * 100)}%` }; }
    if (G.obj === 3) { const left = this.near(DW.R + 420).length + G.spawnQ.length; return { f: clamp(left / 24, 0, 1), txt: `${left} in the war band · ${w} Elders` }; }
    return { f: c.hp / c.maxHp, txt: `temple ${Math.ceil(Math.max(0, c.hp) / c.maxHp * 100)}% · ${w} Elders fighting` };
  },
  fail: () => G.ms.church.dead,
  drawExtra() { for (const h of G.ms.habs) if (!h.dead) { ctx.save(); ctx.translate(h.x, h.y); drawAbbey(h, false); ctx.restore(); } },
  ledger(win) { const ms = G.ms, w = this.wardensAlive(), b = ms.habs.filter(h => !h.dead).length; return [['The Church\'s fee', win ? CTX.c.pay || 170000 : 0], ['Elders alive', win ? w * 5000 : 0], ['Buildings standing', win ? b * 6000 : 0]]; },
  endStat(ms) { return `<div><dt>Elders</dt><dd>${this.wardensAlive()} of 16</dd></div>`; },
  scout: () => [DW.A],
};
CINFO.sanctum = c => ({ type: 'DEFEND · HIRE', cls: 'dawn', title: 'Relieve Glory Hill', blurb: 'Glory Hill, the Travel Biblers\' walled settlement, is about to be overrun. The war band has opened the wall in two places and is massing for the last push, and the Elders are down to their last clips. The Bishop is hiring. Break through, break the assault and hold the walls with the Elders.', pay: `${money(c.pay || 170000)} + 5,000 cr per Elder + 6,000 cr per building standing`, client: CLIENTS.dawn.name, tier: 3 });
RESULTS.sanctum = win => {
  const w = MISSIONS.sanctum.wardensAlive(), b = (G.ms.habs || []).filter(h => !h.dead).length;
  return win ? { t: `Glory Hill held. ${w} of 16 Elders and ${b} of 5 buildings came through, and the choir sang until dark. The Bishop paid in full and sent casseroles for the lander.`, k: 'good' } : { t: 'Glory Hill fell. The Travel Biblers who are left will pack up and travel on, as their name says.', k: 'bad' };
};
OFFERS.push((add, U) => { if (!founded()) return; if (U || (SAVE.day >= 6 && Math.random() < 0.22)) add('sanctum', { pay: 150000 + Math.min(60000, SAVE.day * 3000), today: true }); });
