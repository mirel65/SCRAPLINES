// ================= V31 (game 2.0): the Ember Sea survey sheet =================
// Once the Ember Sea has been surveyed (SAVE.desert.stage >= 1) the Sites tab gets a sheet toggle: Kessel Basin |
// Ember Sea. The Ember Sea is its own painted survey sheet, EMN.W x EMN.H km, drawn with the V25 machinery: the
// gestures, buttons, grid, scale bar and settle logic of the Kessel sheet all run unchanged on whichever sheet is
// showing. Switching stashes one sheet's view (RV) and restores the other's, and swaps RGN's size, so rvClamp,
// rgSMin and the grid follow; drawRegion, rgRenderHi, rgTap, rvHome and rvAll are wrapped to hand the Ember sheet
// to its own painter. Markers come from the campaign (SAVE.desert: done, claim, tesh) and the board. Tapping one
// shows a short note in the frame. The Kessel sheet gets an edge pointer to the Ember Sea once it is known.
const EMN = { W: 220, H: 160 };
const EMB = { on: false, k: null, e: null, ptr: null, edge: [], dims: null, tog: null, note: null };   // on: the Ember sheet is up; k, e: stashed views; dims: the Kessel sheet's size
let emLo = null, emHi = null, EMF = null, emFogCv = null, emKey = '';
const EM_PLACES = [
  { id: 'rw', name: 'Redwell', mx: 66, my: 96, jobs: ['d_landfall', 'd_def'] },
  { id: 'hr', name: 'Hollow Rock', mx: 100, my: 66, jobs: ['d_water'] },
  { id: 'iw', name: "Isha's Well", mx: 121, my: 100, jobs: ['d_oath'] },
  { id: 'kf', name: 'Kiln Flats', mx: 42, my: 122, jobs: ['d_claim', 'd_cdef', 'd_storm'] },
  { id: 'so', name: 'The Sounding', mx: 92, my: 129, jobs: ['d_maw'] },
  { id: 'wa', name: 'The Warrens', mx: 137, my: 50, jobs: ['d_nests'] },
  { id: 'sg', name: 'Sand Gate', mx: 160, my: 80, jobs: ['d_raid'] },
  { id: 'gp', name: 'The Glass Pan', mx: 80, my: 30, jobs: ['d_rescue'] },
  { id: 'cw', name: 'The Causeway', mx: 176, my: 113, jobs: ['d_causeway'] },
  { id: 'vh', name: 'Vashkar Hold', mx: 205, my: 106, jobs: ['d_hold'] },
];
const emPlace = id => EM_PLACES.find(p => p.id === id);
// what the company knows about a place: st (unknown, known, ours, ally, cold, enemy, damaged, cleared), a short
// line for the marker, a note for the tap, and the job on the board there, if any
function emState(p) {
  const D = dsD(), t = D.tesh, done = id => !!D.done[id];
  const job = SAVE.contracts.find(c => p.jobs.includes(c.kind)) || null, threat = !!job && !!(DS_REG[job.kind] && DS_REG[job.kind].threat);
  let known = false, st = 'known', sub = '', note = '';
  switch (p.id) {
    case 'rw': known = true;
      if (dsFounded()) { st = 'ours'; sub = 'OUR SECOND BASE'; note = 'Our second base, built round a deep Kestrel well at the foot of the Red Bluffs. Small, and a long way from home.'; }
      else { sub = 'RUINED WELL STATION'; note = 'An old Kestrel well station at the foot of the Red Bluffs, abandoned years ago. The well is still good.'; }
      break;
    case 'hr': known = done('d_survey') || t.rel !== 'none';
      st = t.rel === 'friends' || t.rel === 'vassal' ? 'ally' : t.rel === 'broken' ? 'cold' : 'known';
      sub = { none: 'TESH CAMP', contact: 'TESH · MET', friends: 'TESH · FRIENDS', vassal: 'TESH · SWORN TO US', broken: 'TESH · OATH BROKEN' }[t.rel] || 'TESH CAMP';
      note = 'A Tesh camp in a hollow of wind-cut rock: water-sellers, herders and Kaddo\'s spears.' + (t.rel === 'vassal' ? ' They are sworn to Redwell.' : t.rel === 'broken' ? ' They have taken back their oath.' : t.rel === 'friends' ? ' They trade with Redwell.' : '');
      break;
    case 'iw': known = done('d_water') || t.rel === 'friends' || t.rel === 'vassal' || t.rel === 'broken';
      st = t.rel === 'vassal' ? 'ally' : t.rel === 'broken' ? 'cold' : 'known'; sub = t.rel === 'vassal' ? 'OATH WELL' : 'TESH WELL';
      note = 'The Tesh well where oaths are sworn. Mother Isha keeps it.';
      break;
    case 'kf': known = dsFounded() || D.claim > 0;
      if (D.claim === 1) { st = 'ours'; sub = `${qty('ember', EMC_KILN)}/night`.toUpperCase(); note = 'Our emberite claim: vents in black rock where the crystal grows in red crusts. Hot underfoot.'; }
      else if (D.claim === 2) { st = 'damaged'; sub = 'DAMAGED'; note = 'Our emberite claim, knocked about by the Varr. It digs at half until the vent heads are repaired.'; }
      else { st = done('d_claim') ? 'known' : 'enemy'; sub = 'VARR HELD · EMBERITE'; note = 'Vents in black rock where emberite grows in red crusts. The Varr and their spinebacks hold it.'; }
      break;
    case 'so': known = done('d_water') || done('d_maw');
      st = done('d_maw') ? 'cleared' : 'enemy'; sub = done('d_maw') ? 'QUIET NOW' : 'DEEPMAW';
      note = done('d_maw') ? 'The Deepmaw is gone from the Sounding. The Tesh herd through it again.' : 'A basin of soft sand that rings like a drum under your feet. The Deepmaw hunts here.';
      break;
    case 'wa': known = done('d_water') || done('d_nests');
      st = done('d_nests') ? 'cleared' : 'enemy'; sub = done('d_nests') ? 'CLEARED' : 'SKITTER NESTS';
      note = done('d_nests') ? 'Cleared. The Tesh hunters say the burrows are quiet.' : 'Badlands of wind-cut gullies, riddled with sandskitter burrows.';
      break;
    case 'sg': known = done('d_oath') || done('d_raid');
      st = done('d_raid') ? 'cleared' : 'enemy'; sub = done('d_raid') ? 'BURNED' : 'VARR WAR CAMP';
      note = done('d_raid') ? 'Burned. The Varr have not come back to it.' : 'The Varr war camp: hide tents and a bone palisade in a hollow of the dunes.';
      break;
    case 'gp': known = done('d_survey');
      st = done('d_rescue') ? 'cleared' : 'known'; sub = done('d_rescue') ? 'CREW BROUGHT OUT' : 'GLASS FLATS';
      note = 'Sand fused into glass, mile after mile of it. Nothing grows and nothing hides, except underneath.';
      break;
    case 'cw': known = done('d_raid') || done('d_storm') || done('d_causeway');
      st = done('d_causeway') ? 'ours' : 'enemy'; sub = done('d_causeway') ? 'BRIDGED' : 'VARR WATCH TOWERS';
      note = done('d_causeway') ? 'Bridged and ours. The road to Vashkar Hold is open.' : 'An old stone causeway over the Salt Pan, the only firm road to Vashkar. The Varr hold it.';
      break;
    case 'vh': known = done('d_oath') || done('d_hold');
      st = done('d_hold') ? 'ours' : 'enemy'; sub = done('d_hold') ? 'TAKEN' : 'UL-SARRAK';
      note = done('d_hold') ? 'Taken. The Varr war bands are broken and their hold is ours.' : 'The Varr hold, cut into a rock mesa above the Salt Pan. Ul-Sarrak rules from inside it.';
      break;
  }
  if (threat) sub = 'UNDER THREAT'; else if (job) sub = 'JOB ON THE BOARD';
  return { shown: known || !!job, st, sub, note, job, threat };
}
const EM_COL = { ours: '#dcb24e', ally: '#8f9ee0', cold: '#7b7f9a', enemy: '#d9574c', damaged: '#c87430', cleared: '#979c90', known: '#c8b48a' };
// ---------- the country, in kilometres, built once ----------
function emFeat() {
  if (EMF) return EMF;
  const F = EMF = {}, rnd = mulberry32(31207);
  F.mesas = [
    { c: [52, 92], rx: 7.5, ry: 15, rot: 0.15, lv: 5, seed: 41 },     // the Red Bluffs, Redwell at their foot
    { c: [206, 104], rx: 9, ry: 7.5, rot: -0.3, lv: 6, seed: 42, hold: 1 },   // Vashkar mesa
    { c: [118, 26], rx: 6, ry: 4, rot: 0.4, lv: 4, seed: 43 }, { c: [182, 46], rx: 8, ry: 5, rot: -0.2, lv: 4, seed: 44 },
    { c: [30, 58], rx: 7, ry: 5.5, rot: 0.6, lv: 4, seed: 45 }, { c: [150, 134], rx: 6.5, ry: 4.5, rot: 0.1, lv: 3, seed: 46 },
    { c: [112, 146], rx: 4.5, ry: 3, rot: -0.5, lv: 3, seed: 47 }, { c: [70, 58], rx: 3.4, ry: 2.4, rot: 0.3, lv: 3, seed: 48 },
    { c: [196, 140], rx: 5, ry: 3.5, rot: 0.8, lv: 3, seed: 49 }, { c: [14, 112], rx: 6, ry: 8, rot: 0.2, lv: 4, seed: 50 },
    { c: [101, 64.5], rx: 2.7, ry: 2.1, rot: 0.2, lv: 3, seed: 51, hollow: 1 },   // Hollow Rock
  ];
  for (const m of F.mesas) m.rings = Array.from({ length: m.lv }, (_, i) => rgBlob(m.c[0], m.c[1], m.rx, m.ry, m.rot, m.seed, 1 - i / m.lv * 0.7, 56));
  F.salt = rgBlob(181, 117, 22, 13, -0.08, 61, 1, 64);
  F.glass = rgBlob(81, 31, 15, 8.5, 0.12, 62, 1, 56);
  F.kiln = rgBlob(42, 122, 7.5, 5, 0.3, 63, 1, 40);
  F.sound = [1, 0.72, 0.46, 0.22].map((k, i) => rgBlob(92, 129, 9, 7, 0.2, 64 + i, k, 48));
  F.warren = rgBlob(137, 50, 11, 7.5, -0.2, 65, 1, 48);
  F.inPoly = (poly, x, y) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
  const inMesa = (x, y) => F.mesas.some(m => F.inPoly(m.rings[0], x, y));
  const flat = (x, y) => F.inPoly(F.salt, x, y) || F.inPoly(F.glass, x, y) || F.inPoly(F.kiln, x, y) || inMesa(x, y);
  // broad tone: the dune sea is lighter and redder in the middle, darker toward the edges
  F.tone = [];
  for (let i = 0; i < 70; i++) { const x = rnd() * EMN.W, y = rnd() * EMN.H; F.tone.push([x, y, 8 + rnd() * 20, rnd() < 0.6 ? `rgba(${130 + (rnd() * 40) | 0},${72 + (rnd() * 22) | 0},${38 + (rnd() * 14) | 0},${(0.2 + rnd() * 0.18).toFixed(2)})` : `rgba(20,11,6,${(0.16 + rnd() * 0.18).toFixed(2)})`]); }
  // barchan dunes: crescents with their horns downwind (the wind blows from the east-north-east)
  F.dunes = [];
  for (let i = 0; i < 6000 && F.dunes.length < 1500; i++) {
    const x = rnd() * EMN.W, y = rnd() * EMN.H; if (flat(x, y) || hyp(x - 66, y - 96) < 4 || hyp(x - 92, y - 129) < 9) continue;
    const field = 0.55 + 0.45 * Math.sin(x * 0.045 + 1.3) * Math.sin(y * 0.06 + 0.4);   // denser fields and bare gravel between them
    if (rnd() > field) continue;
    F.dunes.push([x, y, 0.45 + rnd() * rnd() * 2.2, Math.PI + 0.32 + (rnd() - 0.5) * 0.4, rnd()]);
  }
  // long ridges (seif dunes) across the deep sand to the south-east
  F.seifs = [];
  for (let i = 0; i < 70; i++) { const x0 = 60 + rnd() * 160, y0 = 40 + rnd() * 120, L = 8 + rnd() * 20, pts = []; for (let k = 0; k <= 6; k++) { const t = k / 6; pts.push([x0 - L * t * 0.95, y0 - L * t * 0.3 + Math.sin(t * 5 + i) * 0.8]); } if (!pts.some(([x, y]) => flat(x, y))) F.seifs.push(rgSpline(pts, 5)); }
  // dry river beds that run when it rains, once in ten years
  F.wadis = [
    [[8, 14], [22, 30], [34, 46], [42, 64], [52, 78]], [[146, 6], [138, 24], [128, 44], [124, 70], [122, 96]], [[104, 156], [98, 142], [93, 132]],
    [[218, 72], [204, 80], [190, 92], [184, 104]], [[60, 156], [54, 140], [44, 128]],
  ].map(p => rgSpline(p, 6));
  F.cracks = []; for (let i = 0; i < 520; i++) { const a = rnd() * TAU, d = Math.sqrt(rnd()), x = 181 + Math.cos(a) * d * 21, y = 117 + Math.sin(a) * d * 12; if (!F.inPoly(F.salt, x, y)) continue; const b = rnd() * TAU, l = 0.5 + rnd() * 1.4; F.cracks.push([x, y, x + Math.cos(b) * l, y + Math.sin(b) * l]); }
  F.glints = []; for (let i = 0; i < 160; i++) { const x = 66 + rnd() * 30, y = 23 + rnd() * 16; if (F.inPoly(F.glass, x, y)) F.glints.push([x, y, 0.1 + rnd() * 0.25]); }
  F.vents = []; for (let i = 0; i < 46; i++) { const x = 35 + rnd() * 14, y = 117 + rnd() * 10; if (F.inPoly(F.kiln, x, y)) F.vents.push([x, y, 0.2 + rnd() * 0.5]); }
  F.gullies = []; for (let i = 0; i < 140; i++) { const x = 127 + rnd() * 20, y = 43 + rnd() * 14; if (!F.inPoly(F.warren, x, y)) continue; const a = rnd() * TAU, pts = [[x, y]]; for (let k = 0; k < 3; k++) { const p = pts[pts.length - 1]; pts.push([p[0] + Math.cos(a + (rnd() - 0.5) * 1.6) * 0.9, p[1] + Math.sin(a + (rnd() - 0.5) * 1.6) * 0.9]); } F.gullies.push(pts); }
  F.stones = []; for (let i = 0; i < 900; i++) { const x = rnd() * EMN.W, y = rnd() * EMN.H; if (!flat(x, y)) F.stones.push([x, y, 0.06 + rnd() * 0.14]); }
  F.causeway = rgSpline([[158, 115.5], [168, 114], [178, 112.5], [188, 110], [197, 107.5]], 4);
  F.names = [
    { t: 'THE EMBER SEA', x: 150, y: 150, big: 1 }, { t: 'RED BLUFFS', x: 46, y: 74, big: 1 }, { t: 'SALT PAN', x: 182, y: 132, big: 1 },
    { t: 'DEEP DUNES', x: 112, y: 112 }, { t: 'WIND GAP', x: 160, y: 24 }, { t: 'BLACK ROCK', x: 30, y: 136 }, { t: 'THE CRESCENTS', x: 96, y: 86 },
    { t: 'UNSURVEYED', x: 206, y: 20, fog: 1 }, { t: 'UNSURVEYED', x: 20, y: 22, fog: 1 }, { t: 'UNSURVEYED', x: 200, y: 152, fog: 1 }, { t: 'UNSURVEYED', x: 22, y: 152, fog: 1 },
  ];
  return F;
}
// the survey reaches what has been walked: Redwell's country once surveyed, each place as it becomes known
function emSeen() {
  const s = [[66, 96, 34], [80, 60, 20]];
  for (const p of EM_PLACES) { const e = emState(p); if (e.shown) s.push([p.mx, p.my, e.st === 'cleared' || e.st === 'ours' ? 24 : 19]); }
  return s;
}
function emCheckKey() {
  const k = emSeen().map(a => a.join(':')).join('|');
  if (k !== emKey) { emKey = k; emFogCv = null; emLo = null; emHi = null; }
}
function emFog() {
  if (emFogCv) return emFogCv;
  const K = 2, c = document.createElement('canvas'); c.width = EMN.W * K; c.height = EMN.H * K;
  const g = c.getContext('2d'); g.fillStyle = 'rgba(9,6,4,.68)'; g.fillRect(0, 0, c.width, c.height);
  g.globalCompositeOperation = 'destination-out';
  for (const [x, y, r] of emSeen()) { const gr = g.createRadialGradient(x * K, y * K, r * K * 0.45, x * K, y * K, r * K); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x * K, y * K, r * K, 0, TAU); g.fill(); }
  return (emFogCv = c);
}
// paint the terrain into g (kilometres -> pixels); k = kilometres per device pixel, bb = the box to cull against
function emPaint(g, k, bb) {
  const F = emFeat(), inb = (x, y, r) => x + r > bb[0] && x - r < bb[2] && y + r > bb[1] && y - r < bb[3], hw = v => Math.max(v, k);
  g.fillStyle = '#3b2617'; g.fillRect(0, 0, EMN.W, EMN.H);
  for (const [x, y, r, c] of F.tone) { if (!inb(x, y, r)) continue; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, c); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
  g.lineCap = 'round'; g.lineJoin = 'round';
  // gravel and stones between the dune fields
  g.fillStyle = 'rgba(24,14,8,.5)'; for (const [x, y, r] of F.stones) { if (inb(x, y, r)) { g.beginPath(); g.arc(x, y, hw(r), 0, TAU); g.fill(); } }
  // dry river beds
  for (const p of F.wadis) { rgLine(g, p); g.strokeStyle = 'rgba(16,9,5,.55)'; g.lineWidth = hw(1.1); g.stroke(); g.strokeStyle = 'rgba(176,128,84,.22)'; g.lineWidth = hw(0.3); g.stroke(); }
  // the salt pan: pale crust, cracked plates
  rgClosed(g, F.salt); g.fillStyle = '#76695a'; g.fill(); g.strokeStyle = 'rgba(214,200,176,.28)'; g.lineWidth = hw(0.5); g.stroke();
  g.strokeStyle = 'rgba(46,36,26,.5)'; g.lineWidth = hw(0.07); g.beginPath(); for (const [x0, y0, x1, y1] of F.cracks) { if (inb(x0, y0, 2)) { g.moveTo(x0, y0); g.lineTo(x1, y1); } } g.stroke();
  // the glass pan: fused sand, grey-green, glinting
  rgClosed(g, F.glass); g.fillStyle = '#48504a'; g.fill(); g.strokeStyle = 'rgba(160,190,180,.25)'; g.lineWidth = hw(0.35); g.stroke();
  g.fillStyle = 'rgba(214,236,228,.55)'; for (const [x, y, r] of F.glints) { if (inb(x, y, r)) { g.beginPath(); g.arc(x, y, hw(r * 0.5), 0, TAU); g.fill(); } }
  // Kiln Flats: black rock and glowing vents
  rgClosed(g, F.kiln); g.fillStyle = '#1a1210'; g.fill(); g.strokeStyle = 'rgba(120,60,40,.4)'; g.lineWidth = hw(0.3); g.stroke();
  for (const [x, y, r] of F.vents) { if (!inb(x, y, r * 2)) continue; const gr = g.createRadialGradient(x, y, 0, x, y, r * 2); gr.addColorStop(0, 'rgba(240,110,60,.9)'); gr.addColorStop(0.35, 'rgba(200,70,40,.45)'); gr.addColorStop(1, 'rgba(200,70,40,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r * 2, 0, TAU); g.fill(); }
  // the Sounding: a basin of soft sand, darker toward the middle
  F.sound.forEach((ring, i) => { rgClosed(g, ring); g.fillStyle = `rgba(${40 - i * 6},${24 - i * 3},${14 - i * 2},${0.25 + i * 0.08})`; g.fill(); g.strokeStyle = 'rgba(190,140,96,.16)'; g.lineWidth = hw(0.12); g.stroke(); });
  // the dunes: a lit windward back, a dark slip face inside the horns, a bright crest
  for (const [x, y, s, a, l] of F.dunes) {
    if (!inb(x, y, s * 1.4)) continue;
    const cx = x + Math.cos(a) * s * 0.3, cy = y + Math.sin(a) * s * 0.3, a0 = a + Math.PI - 1.25, a1 = a + Math.PI + 1.25;
    g.beginPath(); g.arc(cx, cy, s * 1.25, a0, a1); g.strokeStyle = `rgba(200,136,84,${(0.05 + l * 0.06).toFixed(3)})`; g.lineWidth = hw(s * 0.5); g.stroke();
    g.beginPath(); g.arc(cx, cy, s, a0, a1); g.closePath(); g.fillStyle = 'rgba(14,7,3,.2)'; g.fill();
    g.beginPath(); g.arc(cx, cy, s, a0 + 0.25, a1 - 0.25); g.strokeStyle = `rgba(226,166,108,${(0.12 + l * 0.14).toFixed(3)})`; g.lineWidth = hw(s * 0.07); g.stroke();
  }
  for (const p of F.seifs) { if (!inb(p[0][0] - 10, p[0][1], 26)) continue; g.save(); g.translate(0.4, 0.35); rgLine(g, p); g.strokeStyle = 'rgba(12,6,3,.3)'; g.lineWidth = hw(1.1); g.stroke(); g.restore(); rgLine(g, p); g.strokeStyle = 'rgba(214,152,96,.22)'; g.lineWidth = hw(0.6); g.stroke(); rgLine(g, p); g.strokeStyle = 'rgba(240,190,130,.2)'; g.lineWidth = hw(0.14); g.stroke(); }
  // the Warrens: wind-cut gullies
  rgClosed(g, F.warren); g.fillStyle = 'rgba(66,34,20,.55)'; g.fill();
  g.strokeStyle = 'rgba(14,7,4,.6)'; g.lineWidth = hw(0.22); for (const p of F.gullies) { if (inb(p[0][0], p[0][1], 3)) { rgLine(g, p); g.stroke(); } }
  // the mesas: a cast shadow to the south-west, red terraces, a lit rim
  const reds = ['#4c2116', '#5c291b', '#6b3220', '#793b26', '#86462d', '#93522f'];
  for (const m of F.mesas) {
    if (!inb(m.c[0], m.c[1], Math.max(m.rx, m.ry) + 3)) continue;
    g.save(); g.translate(-0.9, 1.1); rgClosed(g, m.rings[0]); g.fillStyle = 'rgba(8,4,2,.5)'; g.fill(); g.restore();
    m.rings.forEach((ring, i) => { rgClosed(g, ring); g.fillStyle = reds[Math.min(reds.length - 1, i)]; g.fill(); g.strokeStyle = 'rgba(18,7,3,.4)'; g.lineWidth = hw(0.1); g.stroke(); });
    g.save(); g.translate(0.18, -0.2); rgClosed(g, m.rings[m.rings.length - 1]); g.strokeStyle = 'rgba(244,182,128,.32)'; g.lineWidth = hw(0.16); g.stroke(); g.restore();
    if (m.hollow) { const gr = g.createRadialGradient(m.c[0], m.c[1], 0, m.c[0], m.c[1], m.rx * 0.6); gr.addColorStop(0, 'rgba(26,12,6,.95)'); gr.addColorStop(1, 'rgba(26,12,6,0)'); g.fillStyle = gr; g.beginPath(); g.arc(m.c[0], m.c[1], m.rx * 0.6, 0, TAU); g.fill(); }
    if (m.hold) {   // the hold: galleries cut into the mesa's west face, a ramp up from the pan
      g.fillStyle = 'rgba(10,4,2,.85)'; for (let i = 0; i < 7; i++) { const y = m.c[1] - 3.8 + i * 1.2, x = m.c[0] - m.rx * 0.82 + Math.abs(i - 3) * 0.35; g.fillRect(x, y, hw(0.55), hw(0.35)); }
      g.strokeStyle = 'rgba(200,150,110,.4)'; g.lineWidth = hw(0.18); rgLine(g, [[m.c[0] - m.rx - 2.5, m.c[1] + 3], [m.c[0] - m.rx * 0.6, m.c[1] + 1.6], [m.c[0] - m.rx * 0.9, m.c[1] - 0.2], [m.c[0] - m.rx * 0.55, m.c[1] - 1.6]]); g.stroke();
    }
  }
  // the old stone causeway over the salt pan, with its broken span
  rgLine(g, F.causeway); g.strokeStyle = 'rgba(30,22,16,.6)'; g.lineWidth = hw(0.9); g.stroke(); g.strokeStyle = '#a7967a'; g.lineWidth = hw(0.45); g.setLineDash([hw(1.4), hw(0.5)]); g.stroke(); g.setLineDash([]);
  // Redwell: a cleared pad at the bluff foot
  { const gr = g.createRadialGradient(66, 96, 0, 66, 96, 3); gr.addColorStop(0, 'rgba(70,52,38,.6)'); gr.addColorStop(1, 'rgba(70,52,38,0)'); g.fillStyle = gr; g.beginPath(); g.arc(66, 96, 3, 0, TAU); g.fill(); }
  // what nobody has walked yet: the sheet fades out
  g.drawImage(emFog(), 0, 0, EMN.W, EMN.H);
}
function emLoCv() {
  if (emLo) return emLo;
  const L = 7, c = document.createElement('canvas'); c.width = EMN.W * L; c.height = EMN.H * L;
  const g = c.getContext('2d'); g.setTransform(L, 0, 0, L, 0, 0); emPaint(g, 1 / L, [-5, -5, EMN.W + 5, EMN.H + 5]);
  return (emLo = c);
}
function emRenderHi(dpr) {
  emCheckKey();
  const m = 1.4, S = RV.s * dpr, w = Math.min(2600, Math.ceil(RV.fw * dpr * m)), h = Math.min(2600, Math.ceil(RV.fh * dpr * m));
  const x0 = RV.cx - w / 2 / S, y0 = RV.cy - h / 2 / S;
  const c = emHi && emHi.cv.width === w && emHi.cv.height === h ? emHi.cv : document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); g.setTransform(S, 0, 0, S, -x0 * S, -y0 * S);
  emPaint(g, 1 / S, [x0, y0, x0 + w / S, y0 + h / S]);
  emHi = { cv: c, x0, y0, S };
}
function emHome() { const s = Math.max(Math.min(RV.fw / EMN.W, RV.fh / EMN.H), RV.fw / 80); return { s, cx: 72, cy: 92 - RV.fh / s * 0.12 }; }
function emAll() {
  const ps = EM_PLACES.filter(p => emState(p).shown), xs = ps.map(p => p.mx), ys = ps.map(p => p.my);
  if (!ps.length) return emHome();
  const x0 = Math.min(...xs) - 10, x1 = Math.max(...xs) + 14, y0 = Math.min(...ys) - 8, y1 = Math.max(...ys) + 12, padB = 104;
  const s = Math.min(RV.fw / (x1 - x0), (RV.fh - padB) / (y1 - y0));
  return { s, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 + padB / 2 / s };
}
// ---------- drawing the Ember sheet ----------
function drawEmber(g, w, h, dpr, live) {
  const u = dpr, fw = w / dpr, fh = h / dpr;
  if (RV.fw !== fw || RV.fh !== fh || RV.s == null) { RV.fw = fw; RV.fh = fh; if (RV.s == null) Object.assign(RV, emHome()); }
  rvClamp(); emCheckKey();
  const S = RV.s * dpr, X = x => (x - RV.cx) * S + w / 2, Y = y => (y - RV.cy) * S + h / 2;
  const hiOk = emHi && emHi.S / S > 0.62 && emHi.S / S < 1.6, hiCovers = hiOk && emHi.x0 <= RV.cx - fw / 2 / RV.s && emHi.y0 <= RV.cy - fh / 2 / RV.s && emHi.x0 + emHi.cv.width / emHi.S >= RV.cx + fw / 2 / RV.s && emHi.y0 + emHi.cv.height / emHi.S >= RV.cy + fh / 2 / RV.s;
  if (!live && (!hiCovers || Math.abs(emHi.S / S - 1) > 0.01)) emRenderHi(dpr);
  g.fillStyle = '#0f0906'; g.fillRect(0, 0, w, h); g.imageSmoothingEnabled = true;
  if (live && !(emHi && emHi.S === S && hiCovers)) g.drawImage(emLoCv(), X(0), Y(0), EMN.W * S, EMN.H * S);
  if (emHi && emHi.S / S > 0.62 && emHi.S / S < 1.6) g.drawImage(emHi.cv, X(emHi.x0), Y(emHi.y0), emHi.cv.width * S / emHi.S, emHi.cv.height * S / emHi.S);
  // the 10 km grid
  const step = RV.s * 10 >= 26 ? 10 : 20, gx0 = Math.max(0, Math.floor((RV.cx - fw / 2 / RV.s) / step) * step), gy0 = Math.max(0, Math.floor((RV.cy - fh / 2 / RV.s) / step) * step), L = 'ABCDEFGHIJKLMNOPQRSTUVW';
  g.strokeStyle = 'rgba(236,200,160,.07)'; g.lineWidth = u;
  for (let x = gx0; x <= EMN.W; x += step) { const sx = Math.round(X(x)) + 0.5; if (sx > w) break; g.beginPath(); g.moveTo(sx, 0); g.lineTo(sx, h); g.stroke(); }
  for (let y = gy0; y <= EMN.H; y += step) { const sy = Math.round(Y(y)) + 0.5; if (sy > h) break; g.beginPath(); g.moveTo(0, sy); g.lineTo(w, sy); g.stroke(); }
  g.font = `500 ${8.5 * u}px "IBM Plex Mono", monospace`; g.fillStyle = 'rgba(236,206,170,.38)'; g.textAlign = 'center';
  for (let x = gx0; x < EMN.W; x += step) { const sx = X(x + step / 2); if (sx < 14 * u || sx > w - 44 * u) continue; g.fillText(step === 10 ? L[x / 10] : L[x / 10] + '–' + L[x / 10 + 1], sx, 11 * u); }
  g.textAlign = 'left';
  for (let y = gy0; y < EMN.H; y += step) { const sy = Y(y + step / 2); if (sy < 44 * u || sy > h - 34 * u) continue; g.fillText(String(y / 10 + 1), 4 * u, sy + 3 * u); }
  const D = dsD(), t = D.tesh, P = p => [X(p.mx), Y(p.my)], rw = emPlace('rw'), [rx, ry] = P(rw), now = performance.now() / 1000;
  const info = EM_PLACES.map(p => Object.assign({ p }, emState(p))).filter(e => e.shown);
  // the dropship lane home, off the west edge
  { const ex = X(0), ey = Y(70); g.save(); g.strokeStyle = 'rgba(230,200,150,.3)'; g.lineWidth = 1.5 * u; g.setLineDash([3 * u, 6 * u]); g.beginPath(); g.moveTo(rx, ry); g.quadraticCurveTo((rx + ex) / 2, (ry + ey) / 2 - 18 * u, ex, ey); g.stroke(); g.restore(); }
  // routes out of Redwell: solid to what we hold or trade with, dashed to the rest we know of
  const route = (q, col, dash) => { const [x, y] = P(q); g.save(); g.strokeStyle = col; g.lineWidth = 2 * u; if (dash) g.setLineDash([5 * u, 6 * u]); g.beginPath(); g.moveTo(rx, ry); g.quadraticCurveTo((rx + x) / 2 + (y - ry) * 0.12, (ry + y) / 2 - (x - rx) * 0.12, x, y); g.stroke(); g.restore(); };
  if (dsFounded()) {
    for (const e of info) {
      if (e.p.id === 'rw') continue;
      const held = e.st === 'ours' || e.st === 'damaged', ally = e.st === 'ally';
      route(e.p, held ? 'rgba(220,178,78,.62)' : ally ? 'rgba(143,158,224,.55)' : 'rgba(236,206,170,.18)', !held && !ally);
    }
  }
  // life on the sheet, small and slow: the Tesh water caravan, the emberite hauler, dust on the wind, war bands, the dropship
  const along = (q, ph, km, sp) => { const [x, y] = P(q), cx = (rx + x) / 2 + (y - ry) * 0.12, cy = (ry + y) / 2 - (x - rx) * 0.12, qq = ph < 0.5 ? ph * 2 : 2 - ph * 2, tt = clamp((qq - 0.06) / 0.88, 0, 1), it = 1 - tt;
    return { x: it * it * rx + 2 * it * tt * cx + tt * tt * x, y: it * it * ry + 2 * it * tt * cy + tt * tt * y, a: Math.atan2(2 * it * (cy - ry) + 2 * tt * (y - cy), 2 * it * (cx - rx) + 2 * tt * (x - cx)) + (ph >= 0.5 ? Math.PI : 0), end: tt <= 0 || tt >= 1, back: ph >= 0.5 }; };
  if (dsFounded() && (t.rel === 'friends' || t.rel === 'vassal')) {
    const hr = emPlace('hr'), km = hyp(hr.mx - rw.mx, hr.my - rw.my), T = 2 * km / 0.32 + 24;
    for (let i = 0; i < 5; i++) { const ph = ((now / T + 0.31) % 1 + 1 - i * 0.004) % 1, q = along(hr, ph); if (q.end) continue; g.fillStyle = 'rgba(0,0,0,.5)'; g.beginPath(); g.arc(q.x + 0.6 * u, q.y + 0.8 * u, 2.1 * u, 0, TAU); g.fill(); g.fillStyle = i === 0 ? '#8f9ee0' : '#c09a62'; g.beginPath(); g.arc(q.x, q.y, (i === 0 ? 1.7 : 2) * u, 0, TAU); g.fill(); }
  }
  if (dsFounded() && D.claim === 1) {
    const kf = emPlace('kf'), km = hyp(kf.mx - rw.mx, kf.my - rw.my), T = 2 * km / 0.45 + 16, q = along(kf, (now / T + 0.57) % 1);
    if (!q.end) { g.save(); g.translate(q.x, q.y); g.rotate(q.a); g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(-5 * u, -2.6 * u, 10 * u, 5.2 * u); g.fillStyle = '#6f5c48'; g.fillRect(-4.2 * u, -1.9 * u, 6 * u, 3.8 * u); if (q.back) { g.fillStyle = RES.ember.col; g.fillRect(-3.6 * u, -1.3 * u, 4.8 * u, 2.6 * u); } g.fillStyle = '#e6dfcb'; g.fillRect(2.2 * u, -1.9 * u, 2.4 * u, 3.8 * u); g.restore(); }
  }
  for (let i = 0; i < 6; i++) {   // dust on the east wind
    const yk = 18 + i * 25 + Math.sin(i * 2.1) * 8, xk = ((150 + i * 53 - now * 0.35) % (EMN.W + 60) + EMN.W + 60) % (EMN.W + 60) - 30, x = X(xk), y = Y(yk), r = (5 + (i % 3) * 2.5) * S;
    if (x < -r || x > w + r || y < -r || y > h + r) continue;
    const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(214,160,106,.1)'); gr.addColorStop(1, 'rgba(214,160,106,0)'); g.fillStyle = gr; g.beginPath(); g.ellipse(x, y, r * 1.6, r * 0.7, -0.12, 0, TAU); g.fill();
  }
  for (const id of ['sg', 'vh']) {   // Varr war bands milling round their camps
    const e = info.find(q => q.p.id === id); if (!e || e.st !== 'enemy') continue;
    const [x, y] = P(e.p);
    for (let i = 0; i < 7; i++) { const a = now * 0.045 * (i % 2 ? 1 : -1) + i * 0.9, d = (2.2 + Math.sin(now * 0.07 + i) * 0.7) * S; g.fillStyle = 'rgba(0,0,0,.5)'; g.beginPath(); g.arc(x + Math.cos(a) * d + 0.6 * u, y + Math.sin(a) * d * 0.8 + 0.8 * u, 1.8 * u, 0, TAU); g.fill(); g.fillStyle = '#c4533f'; g.beginPath(); g.arc(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.8, 1.5 * u, 0, TAU); g.fill(); }
  }
  if (dsFounded()) {   // the supply dropship from Scrapline Main, now and then
    const ph = (now % 90) / 90;
    if (ph < 0.2) { const k = ph / 0.2, e = k * k * (3 - 2 * k), x = X(-4) + (rx - X(-4)) * e, y = Y(70) + (ry - Y(70)) * e - Math.sin(e * Math.PI) * 18 * u, a = Math.atan2(ry - Y(70), rx - X(-4));
      g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.moveTo(9 * u, 4 * u); g.lineTo(-5 * u, 0); g.lineTo(-5 * u, 8 * u); g.fill();
      g.fillStyle = '#d6cfbd'; g.beginPath(); g.moveTo(6 * u, 0); g.lineTo(-5 * u, -4 * u); g.lineTo(-3 * u, 0); g.lineTo(-5 * u, 4 * u); g.closePath(); g.fill();
      if ((now * 2) % 1 < 0.5) { g.fillStyle = '#ff6a4a'; g.beginPath(); g.arc(-4 * u, 0, 1.2 * u, 0, TAU); g.fill(); } g.restore(); }
  }
  // markers and labels
  const fT = `700 ${12 * u}px "Barlow Condensed", "Arial Narrow", sans-serif`, fS = `500 ${9.5 * u}px "IBM Plex Mono", monospace`;
  const inV = (x, y, m) => x > -m && x < w + m && y > -m && y < h + m;
  const avoid = [[0, 0, 214 * u, 42 * u], [0, 44 * u, 16 * u, h - 34 * u], [w - 40 * u, 0, w, 44 * u], [w - 98 * u, h - 122 * u, w, h - 36 * u], [0, h - 34 * u, 190 * u, h], [w - 120 * u, h - 36 * u, w, h]], placed = avoid.slice();
  for (const e of info) { const [x, y] = P(e.p); if (inV(x, y, 20)) placed.push([x - 10 * u, y - 12 * u, x + 12 * u, y + 10 * u]); }
  const hit = b => placed.some(q => b[0] < q[2] && b[2] > q[0] && b[1] < q[3] && b[3] > q[1]);
  const spot = (txt, sub, x, y) => {
    for (const sb of sub ? [sub, null] : [null]) {
      g.font = fT; let W = g.measureText(txt).width; if (sb) { g.font = fS; W = Math.max(W, g.measureText(sb).width); }
      for (const [dx, dy] of [[0, 24], [0, -24], [W / 2 / u + 16, 4], [-W / 2 / u - 14, 4], [W * 0.4 / u, 24], [-W * 0.4 / u, 24], [W * 0.4 / u, -24], [-W * 0.4 / u, -24], [0, 40], [0, -40], [-W / 2 / u - 14, -14], [-W / 2 / u - 14, 22]]) {
        const lx = clamp(x + dx * u, W / 2 + 4 * u, w - W / 2 - 4 * u), ty = y + dy * u, b = [lx - W / 2 - 2 * u, ty - 11 * u, lx + W / 2 + 2 * u, ty + (sb ? 15 : 3) * u];
        if (!hit(b)) { placed.push(b); return [lx, ty, sb]; }
      }
    }
    return null;
  };
  const label = (txt, sub, lx, y, col) => {
    g.textAlign = 'center'; g.font = fT; g.fillStyle = 'rgba(0,0,0,.75)'; g.fillText(txt, lx + u, y + u); g.fillStyle = col; g.fillText(txt, lx, y);
    if (sub) { g.font = fS; g.fillStyle = 'rgba(0,0,0,.75)'; g.fillText(sub, lx + u, y + 13 * u); g.fillStyle = '#c4b49c'; g.fillText(sub, lx, y + 12 * u); }
  };
  const pri = e => e.threat ? 0 : e.p.id === 'rw' ? 1 : e.job ? 2 : e.p.id === 'vh' ? 2.5 : e.st === 'ours' || e.st === 'ally' ? 3 : 4;
  const offs = [];
  for (const e of info.slice().sort((a, b) => pri(a) - pri(b))) {
    const [x, y] = P(e.p), col = EM_COL[e.st] || '#c8b48a';
    if (!inV(x, y, -6 * u)) { offs.push(e); continue; }
    if (RV.sel === e.p.id) { g.save(); g.strokeStyle = 'rgba(240,226,200,.85)'; g.lineWidth = 1.5 * u; g.setLineDash([4 * u, 3 * u]); g.beginPath(); g.arc(x, y, 20 * u, 0, TAU); g.stroke(); g.restore(); }
    if (e.threat) { g.strokeStyle = 'rgba(217,87,76,.85)'; g.lineWidth = 2 * u; g.beginPath(); g.arc(x, y, 16 * u, 0, TAU); g.stroke(); }
    else if (e.job) { const k = 0.5 + 0.5 * Math.sin(now * 3); g.strokeStyle = `rgba(232,166,78,${(0.45 + k * 0.45).toFixed(2)})`; g.lineWidth = 2 * u; g.beginPath(); g.arc(x, y, (14 + k * 3) * u, 0, TAU); g.stroke(); }
    if (e.p.id === 'rw' && dsFounded()) {
      g.fillStyle = '#c86a3a'; g.fillRect(x - 9 * u, y - 9 * u, 18 * u, 18 * u); g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = u; g.strokeRect(x - 9 * u, y - 9 * u, 18 * u, 18 * u);
      g.fillStyle = '#1b0f05'; g.font = `400 ${10 * u}px "Saira Stencil One", Impact, sans-serif`; g.textAlign = 'center'; g.fillText('R', x, y + 3.5 * u);
    } else if (e.st === 'ally' || e.st === 'cold' || e.p.id === 'hr' || e.p.id === 'iw') {   // the Tesh: a ring with a dot
      g.fillStyle = 'rgba(10,8,6,.7)'; g.beginPath(); g.arc(x, y, 7 * u, 0, TAU); g.fill(); g.strokeStyle = col; g.lineWidth = 2 * u; g.stroke();
      g.fillStyle = col; g.beginPath(); g.arc(x, y, 2.6 * u, 0, TAU); g.fill();
    } else {
      g.save(); g.translate(x, y); g.rotate(Math.PI / 4);
      if (e.st === 'ours' || e.st === 'damaged') { g.fillStyle = col; g.fillRect(-6 * u, -6 * u, 12 * u, 12 * u); g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = u; g.strokeRect(-6 * u, -6 * u, 12 * u, 12 * u); }
      else { g.fillStyle = 'rgba(12,8,6,.62)'; g.fillRect(-6 * u, -6 * u, 12 * u, 12 * u); g.strokeStyle = col; g.lineWidth = 2 * u; g.strokeRect(-6 * u, -6 * u, 12 * u, 12 * u); if (e.st === 'enemy') { g.beginPath(); g.moveTo(-4 * u, 0); g.lineTo(4 * u, 0); g.moveTo(0, -4 * u); g.lineTo(0, 4 * u); g.stroke(); } }
      g.restore();
      if (e.p.id === 'kf') { g.fillStyle = RES.ember.col; g.beginPath(); g.arc(x + 11 * u, y - 9 * u, 3 * u, 0, TAU); g.fill(); }
    }
    const nm = e.p.id === 'rw' && !dsFounded() ? 'OLD WELL STATION' : e.p.name.toUpperCase(), sp = spot(nm, e.sub, x, y);
    if (sp) label(nm, sp[2], sp[0], sp[1], e.threat ? '#e8877e' : e.p.id === 'rw' ? '#f0e6d2' : '#e6dcc8');
  }
  // quiet place names
  const F = emFeat(); placed.push([0, 0, w, 16 * u], [0, 0, 18 * u, h]);
  for (const n of F.names) {
    if (!n.big && RV.s < 3.2) continue;
    const x = X(n.x), y = Y(n.y); if (!inV(x, y, 60 * u)) continue;
    g.font = `italic 500 ${(n.big ? 10.5 : 9) * u}px "IBM Plex Mono", monospace`; const tw = g.measureText(n.t).width, b = [x - tw / 2 - 3 * u, y - 9 * u, x + tw / 2 + 3 * u, y + 3 * u];
    if (hit(b)) continue; placed.push(b);
    g.textAlign = 'center'; g.fillStyle = n.fog ? 'rgba(220,190,150,.26)' : 'rgba(236,206,166,.42)'; g.fillText(n.t, x, y);
  }
  { const x = Math.max(8 * u, X(0) + 8 * u), y = Y(70) + 14 * u; if (inV(x, y, 0) && x < w * 0.6) { g.font = `600 ${8.5 * u}px "IBM Plex Mono", monospace`; g.textAlign = 'left'; const tt = '‹ SCRAPLINE MAIN · 640 KM', tw = g.measureText(tt).width, b = [x - 2 * u, y - 9 * u, x + tw + 2 * u, y + 3 * u]; if (!hit(b)) { placed.push(b); g.fillStyle = 'rgba(0,0,0,.7)'; g.fillText(tt, x + u, y + u); g.fillStyle = 'rgba(236,214,180,.75)'; g.fillText(tt, x, y); } } }
  // places off the edge of the view: a pointer on the frame, tap it to go there
  EMB.edge = []; const taken = [];
  for (const e of offs) {
    const [x, y] = P(e.p), cx = w / 2, cy = h / 2, dx = x - cx, dy = y - cy, ins = 16 * u, k = Math.min((w / 2 - ins) / Math.abs(dx || 1e-6), (h / 2 - ins) / Math.abs(dy || 1e-6));
    let ex = cx + dx * k, ey = cy + dy * k; const a = Math.atan2(dy, dx), side = Math.abs(ex - ins) < 2 * u || Math.abs(ex - (w - ins)) < 2 * u;
    for (let k2 = 0; k2 < 8; k2++) {
      for (const q of avoid) if (ex > q[0] - 10 * u && ex < q[2] + 10 * u && ey > q[1] - 10 * u && ey < q[3] + 10 * u) { if (side) ey = ey < h / 2 ? q[3] + 12 * u : q[1] - 12 * u; else ex = ex < w / 2 ? q[2] + 12 * u : q[0] - 12 * u; }
      if (!taken.some(([tx, ty]) => hyp(tx - ex, ty - ey) < 21 * u)) break;
      if (side) ey = clamp(ey + (ey > h / 2 ? -22 : 22) * u, ins, h - ins); else ex = clamp(ex + (ex > w / 2 ? -22 : 22) * u, ins, w - ins);
    }
    taken.push([ex, ey]);
    const col = e.threat ? '#d9574c' : EM_COL[e.st] || '#c8b48a';
    g.save(); g.translate(ex, ey); g.rotate(a); g.globalAlpha = 0.95; g.fillStyle = 'rgba(10,7,5,.72)'; g.beginPath(); g.arc(0, 0, 9 * u, 0, TAU); g.fill();
    g.fillStyle = col; g.beginPath(); g.moveTo(6 * u, 0); g.lineTo(-3 * u, -5 * u); g.lineTo(-1 * u, 0); g.lineTo(-3 * u, 5 * u); g.closePath(); g.fill(); g.restore();
    EMB.edge.push({ id: e.p.id, x: ex / u, y: ey / u });
    g.font = `600 ${8.5 * u}px "IBM Plex Mono", monospace`; const tn = (e.p.id === 'rw' && !dsFounded() ? 'Old well station' : e.p.name).toUpperCase(), tw = g.measureText(tn).width;
    const lx = clamp(ex - Math.cos(a) * (tw / 2 + 14 * u), tw / 2 + 4 * u, w - tw / 2 - 4 * u), ly = clamp(ey - Math.sin(a) * 16 * u + 3 * u, 12 * u, h - 6 * u), lb = [lx - tw / 2 - 2 * u, ly - 9 * u, lx + tw / 2 + 2 * u, ly + 3 * u];
    if (!hit(lb)) { placed.push(lb); g.textAlign = 'center'; g.fillStyle = 'rgba(0,0,0,.7)'; g.fillText(tn, lx + u, ly + u); g.fillStyle = e.threat ? '#e8877e' : 'rgba(236,222,196,.8)'; g.fillText(tn, lx, ly); }
  }
  // compass, scale bar, hint
  g.save(); g.translate(w - 22 * u, 24 * u); g.fillStyle = 'rgba(240,226,203,.6)'; g.beginPath(); g.moveTo(0, -11 * u); g.lineTo(5 * u, 5 * u); g.lineTo(0, 2 * u); g.lineTo(-5 * u, 5 * u); g.fill();
  g.font = `600 ${9 * u}px "IBM Plex Mono", monospace`; g.textAlign = 'center'; g.fillText('N', 0, 17 * u); g.restore();
  { const Lk = [1, 2, 5, 10, 20, 50].find(v => v * RV.s >= 46) || 50, pw = Lk * RV.s * u, x1 = w - 12 * u, x0 = x1 - pw, y0 = h - 16 * u;
    g.fillStyle = 'rgba(12,8,6,.72)'; g.fillRect(x0 - 6 * u, y0 - 15 * u, pw + 12 * u, 24 * u);
    for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? 'rgba(24,18,14,1)' : 'rgba(240,226,203,.8)'; g.fillRect(x0 + pw * i / 4, y0, pw / 4, 4 * u); }
    g.strokeStyle = 'rgba(240,226,203,.8)'; g.lineWidth = u; g.strokeRect(x0, y0, pw, 4 * u);
    g.font = `500 ${8.5 * u}px "IBM Plex Mono", monospace`; g.fillStyle = 'rgba(240,226,203,.85)'; g.textAlign = 'left'; g.fillText('0', x0 - 2 * u, y0 - 4 * u); g.textAlign = 'right'; g.fillText(`${Lk} KM`, x1 + 2 * u, y0 - 4 * u); }
  if (RV.hint) { g.font = `600 ${9.5 * u}px "IBM Plex Mono", monospace`; g.textAlign = 'center'; const tt = 'DRAG TO MOVE · PINCH TO ZOOM', tw = g.measureText(tt).width, hx = Math.min(w / 2, w - 106 * u - tw / 2); g.fillStyle = 'rgba(12,8,6,.78)'; g.fillRect(hx - tw / 2 - 8 * u, h - 62 * u, tw + 16 * u, 20 * u); g.fillStyle = 'rgba(240,226,203,.88)'; g.fillText(tt, hx, h - 48 * u); }
}
// the Kessel sheet: a pointer on the east edge to the Ember Sea, once it has been surveyed
function emKesselPointer(g, w, h, dpr) {
  const u = dpr, t = 'EMBER SEA · 640 KM';
  g.font = `600 ${9 * u}px "IBM Plex Mono", monospace`; const tw = g.measureText(t).width, bw = tw + 30 * u, bh = 22 * u, x1 = w - 6 * u, x0 = x1 - bw, y0 = Math.round(50 * u);   // under the compass, clear of the map buttons
  g.fillStyle = 'rgba(12,8,6,.82)'; g.strokeStyle = 'rgba(200,85,58,.75)'; g.lineWidth = u; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1 - 8 * u, y0); g.lineTo(x1, y0 + bh / 2); g.lineTo(x1 - 8 * u, y0 + bh); g.lineTo(x0, y0 + bh); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = RES.ember.col; g.beginPath(); g.arc(x0 + 9 * u, y0 + bh / 2, 3 * u, 0, TAU); g.fill();
  g.textAlign = 'left'; g.fillStyle = 'rgba(240,226,203,.92)'; g.fillText(t, x0 + 17 * u, y0 + bh / 2 + 3.2 * u);
  EMB.ptr = [x0 / u - 4, y0 / u - 6, x1 / u + 4, (y0 + bh) / u + 6];
}
// ---------- the toggle, the note, taps ----------
// built on first use: p_hq.js (RGN, rgCv, the frame) loads after this file
function emUI() {
  if (EMB.tog) return EMB;
  const fig = rgCv().closest('figure');
  const d = EMB.tog = document.createElement('div'); d.className = 'em-tog'; d.hidden = true;
  d.innerHTML = '<button data-em="k" aria-pressed="true">Kessel Basin</button><button data-em="e" aria-pressed="false">Ember Sea</button>';
  fig.appendChild(d);
  d.addEventListener('click', e => { const b = e.target.closest('button[data-em]'); if (!b) return; e.stopPropagation(); sfx('ui'); emSheet(b.dataset.em === 'e'); });
  const n = EMB.note = document.createElement('div'); n.className = 'em-note'; n.hidden = true;
  fig.appendChild(n);
  n.addEventListener('click', e => { e.stopPropagation(); n.hidden = true; });
  return EMB;
}
function emToggleSync() {
  const show = !!SAVE && !!SAVE.desert && hqTab === 'sites' && !$('#hq').hidden && dsStage() >= 1, { tog, note } = emUI();
  tog.hidden = !show; if (!show) note.hidden = true;
  for (const b of tog.children) { const on = (b.dataset.em === 'e') === EMB.on; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }
  const home = document.querySelector('#rg-ctl [data-rg=home]');
  if (home) { home.textContent = EMB.on ? 'Base' : 'Main'; home.setAttribute('aria-label', EMB.on ? 'Back to Redwell' : 'Back to Scrapline Main'); }
}
function emSheet(on, quiet) {
  if (EMB.on === on) return;
  const keep = { cx: RV.cx, cy: RV.cy, s: RV.s, sel: RV.sel };
  if (!EMB.dims) EMB.dims = { W: RGN.W, H: RGN.H };
  if (on) { EMB.k = keep; RGN.W = EMN.W; RGN.H = EMN.H; Object.assign(RV, EMB.e || { cx: null, cy: null, s: null, sel: null }); }
  else { EMB.e = keep; RGN.W = EMB.dims.W; RGN.H = EMB.dims.H; Object.assign(RV, EMB.k || { cx: null, cy: null, s: null, sel: null }); }
  EMB.on = on; RV.anim = null; emUI().note.hidden = true;
  if (!on && RV.s == null && RV.fw) Object.assign(RV, rvHome());
  emToggleSync();
  if (!quiet) { renderHQ(); drawHQView(); }
}
function emShowNote(p) {
  const e = emState(p), stTxt = e.threat ? 'Under threat' : { ours: 'Ours', ally: 'Allies', cold: 'Turned away from us', enemy: 'Hostile', damaged: 'Ours, damaged', cleared: 'Cleared', known: 'Surveyed' }[e.st] || '';
  const nm = p.id === 'rw' && !dsFounded() ? 'Old well station' : p.name;
  const emNote = emUI().note;
  emNote.innerHTML = `<b>${nm}</b><span class="st">${stTxt}${e.job ? ` · ${contractInfo(e.job).title}` : ''}</span><p>${e.note}</p>`;
  emNote.hidden = false;
}
function emTap(px, py) {
  let best = null, bd = 24;
  for (const p of EM_PLACES) { if (!emState(p).shown) continue; const d = hyp((p.mx - RV.cx) * RV.s + RV.fw / 2 - px, (p.my - RV.cy) * RV.s + RV.fh / 2 - py); if (d < bd) { bd = d; best = p; } }
  if (!best) {
    const e = EMB.edge.find(q => hyp(q.x - px, q.y - py) < 18);
    if (e) { sfx('ui'); const p = emPlace(e.id); RV.sel = e.id; rvGo({ s: Math.max(RV.s, RV.fw / 70), cx: p.mx, cy: p.my }); emShowNote(p); return; }
    const nt = emUI().note; if (!nt.hidden || RV.sel) { nt.hidden = true; RV.sel = null; rgFrame(); }
    return;
  }
  RV.sel = best.id; rgFrame(); sfx('ui'); emShowNote(best);
  const row = document.getElementById('em-' + best.id); if (!row) return;
  row.classList.remove('flash'); void row.offsetWidth; row.classList.add('flash');
}
// ---------- hooks into the V25 sheet ----------
const _emDraw0 = drawRegion;
drawRegion = function (g, w, h, dpr, live) {
  if (EMB.on && !(SAVE && SAVE.desert && dsStage() >= 1)) emSheet(false, true);
  if (EMB.on) { drawEmber(g, w, h, dpr, live); return; }
  _emDraw0(g, w, h, dpr, live);
  EMB.ptr = null;
  if (SAVE && SAVE.desert && dsStage() >= 1) emKesselPointer(g, w, h, dpr);
};
const _emHi0 = rgRenderHi;
rgRenderHi = function (dpr) { if (EMB.on) emRenderHi(dpr); else _emHi0(dpr); };
const _emHome0 = rvHome;
rvHome = function () { return EMB.on ? emHome() : _emHome0(); };
const _emAll0 = rvAll;
rvAll = function () { return EMB.on ? emAll() : _emAll0(); };
const _emTap0 = rgTap;
rgTap = function (px, py) {
  if (EMB.on) { emTap(px, py); return; }
  const b = EMB.ptr; if (b && px >= b[0] && px <= b[2] && py >= b[1] && py <= b[3]) { sfx('ui'); emSheet(true); return; }
  _emTap0(px, py);
};
const _emView0 = drawHQView;
drawHQView = function () { _emView0(); try { emToggleSync(); } catch (_) { /* the base screen must draw */ } };
// keep the caravans moving while the Ember sheet is up (the V28 timer covers it when a jungle site is held)
setInterval(() => { if (EMB.on && SAVE && hqTab === 'sites' && !document.hidden && !$('#hq').hidden && !rgPtr.size && !RV.anim && !SITES.some(s => SAVE.sites[s.id] && SAVE.sites[s.id].status === 'owned')) rgFrame(); }, 250);
