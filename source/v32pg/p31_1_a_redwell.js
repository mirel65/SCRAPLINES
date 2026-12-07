// ================= V31: Redwell Station, the second base =================
// An old Kestrel well station at the foot of a red bluff in the Ember Sea. Small: seven building slots, one gate.
// Levels live in SAVE.desert.base (dsRB); the overnight queue in SAVE.desert.flags.base_q. The map is 1600 x 1800:
// the bluff wraps the south and the east, the dunes and the sand track lie to the north and the west.
// This file: the buildings' data and layout, the map spec, the ground paint, the mission entities and the two
// Redwell wall styles. p31_1_b_art.js draws the buildings, p31_1_c_hq.js the base screen, p31_1_d_miss.js the
// landfall, the defence, the walk, detachments and the nightly hooks.

const RW = { W: 1600, H: 1800, GATE: { x: 800, y: 650 }, WELL: { x: 800, y: 1058 }, CMD: { x: 800, y: 1264 },
  PAD: { x: 1035, y: 762 }, PAD2: { x: 1212, y: 884 }, HANGAR: { x: 565, y: 762 }, DEPOT: { x: 562, y: 986 },
  PLANT: { x: 1010, y: 1066 }, WTOWER: { x: 1182, y: 1040 }, BUNK1: { x: 600, y: 1184 }, BUNK2: { x: 1012, y: 1236 },
  STALL: { x: 905, y: 596 }, DZ: { x: 800, y: 300 }, LANDER: { x: 936, y: 372 }, LOOK: { x: 905, y: 1392 },
  VIEW: { cx: 872, cy: 966, w: 1222, h: 940 } };
// the bluff: one rock outline round the south and east of the station (and off the map edges)
const RW_BLUFF = [[1640, 330], [1530, 360], [1452, 430], [1398, 520], [1362, 630], [1340, 720], [1334, 830], [1322, 940], [1300, 1040], [1262, 1132],
  [1200, 1214], [1110, 1290], [990, 1338], [860, 1366], [740, 1372], [620, 1362], [520, 1384], [430, 1420], [330, 1462], [220, 1490], [100, 1500],
  [-40, 1508], [-40, 1840], [1640, 1840]];
// the perimeter: from the bluff in the south-west, up the west side, along the north with the gate, and down to the bluff
const RW_WALL = [[418, 1425], [418, 650], [1140, 650], [1338, 762]];
const RW_GATE = [{ x: 800, y: 650, w: 92 }];
const RW_ORDER = ['cmd', 'walls', 'turrets', 'pad', 'hangar', 'depot', 'well'];
const RW_BLD = {
  cmd: { name: 'Command post', base: 1, lv: [null,
    { n: 'Station office', d: 'The old Kestrel site office, patched up and powered again. A radio, a desk and a map of the dunes.' },
    { n: 'Blockhouse', c: 90000, d: 'A squat concrete blockhouse with firing slits and a bunkhouse for the crew. Opens the berm, two more guns, the double pad and the second level of the hangar and the depot.' },
    { n: 'Redwell command', c: 180000, m: { ember: 12 }, cmd: 2, d: 'A lookout tower on the bluff and a second bunkhouse. Varr war bands are spotted a day earlier. Opens the redstone wall, the floodlit guns and the water plant.' }] },
  walls: { name: 'Perimeter', base: 0, lv: [
    { n: 'Fallen wall', d: 'Stubs of the old Kestrel wall. Anything walks straight in.' },
    { n: 'Sand berm', c: 55000, cmd: 2, d: 'An earth berm topped with sandbags, from the bluff round to the bluff, with a gate on the track. The guns move up onto it.' },
    { n: 'Redstone wall', c: 150000, m: { ore: 16 }, cmd: 3, d: 'Red stone cut from the bluff, faced with hull plate. Nearly three times as tough as the berm. With the floodlit guns, towers go up on the corners.' }] },
  turrets: { name: 'Guns', base: 0, lv: [
    { n: 'No guns', d: 'Nothing covers the track but the crew.' },
    { n: 'Gate guns', c: 45000, d: 'Two auto-turrets covering the gate and the track.' },
    { n: 'Four guns', c: 80000, cmd: 2, d: 'Two more turrets, on the west side and the north-east.' },
    { n: 'Floodlit guns', c: 110000, m: { ember: 6 }, cmd: 3, d: 'A fifth gun and floodlights: every turret sees further in the dark and the dust.' }] },
  pad: { name: 'Landing pad', base: 1, lv: [null,
    { n: 'Landing pad', d: 'One lander on a swept concrete pad. Everything comes in and goes out this way.' },
    { n: 'Double pad', c: 70000, cmd: 2, d: 'A second pad and a fuel bowser. Water flies out to the company camps every night: half as much again in water sales.' }] },
  hangar: { name: 'Hangar', base: 0, lv: [
    { n: 'No hangar', d: 'Walkers stand in the sun on the pad.' },
    { n: 'Walker shelter', c: 60000, d: 'A shade frame over one walker bay. Walker repairs after Ember Sea jobs cost a quarter less.' },
    { n: 'Small hangar', c: 120000, cmd: 2, d: 'A steel shed with a walker bay and a vehicle bay. Walker and vehicle repairs after Ember Sea jobs cost 40% less.' }] },
  depot: { name: 'Supply depot', base: 0, lv: [
    { n: 'No depot', d: 'Every round for the Ember Sea comes the long way from Scrapline Main.' },
    { n: 'Supply dump', c: 40000, d: 'Crates, drums and a tarp. Ammunition on Ember Sea jobs costs a quarter less.' },
    { n: 'Supply depot', c: 90000, cmd: 2, d: 'A prefab store with a loading dock. Ammunition on Ember Sea jobs costs 40% less, and Redwell upkeep drops.' }] },
  well: { name: 'Deep well', base: 0, lv: [
    { n: 'Old well head', d: 'The deep well, capped and dry since Kestrel left. The pumps are scrap.' },
    { n: 'Pump house', c: 50000, d: 'New pumps on the deep well. Caravans and the Tesh pay for water: about 6,000 a night.' },
    { n: 'Water plant', c: 140000, m: { ember: 8 }, cmd: 3, d: 'Settling tanks, a filter house and a water tower. About 15,000 a night in water sales.' }] },
};
const RW_WALL_STYLE = [null, 'berm', 'rscrap'];
const rwL = () => dsD().base;
const rwLv = (id, L) => (L || rwL())[id] || 0;

// ---------- footprints (centre, size) at the given levels; the clipping check and the tap boxes use them ----------
function rwFoot(L) {
  const v = id => rwLv(id, L), out = [];
  const F = (id, P, w, h, solid) => out.push({ id, x: P.x, y: P.y, w, h, solid: solid !== false });
  if (v('cmd')) F('cmd', RW.CMD, v('cmd') >= 2 ? 150 : 124, v('cmd') >= 2 ? 96 : 74);
  F('well', RW.WELL, v('well') ? 100 : 70, v('well') ? 96 : 70);
  if (v('well') >= 2) { F('plant', RW.PLANT, 170, 116); F('wtower', RW.WTOWER, 50, 50); }
  if (v('pad')) F('pad', RW.PAD, 160, 130, false);
  if (v('pad') >= 2) F('pad2', RW.PAD2, 140, 120, false);
  if (v('hangar')) F('hangar', RW.HANGAR, v('hangar') >= 2 ? 190 : 150, v('hangar') >= 2 ? 130 : 110, false);
  if (v('depot')) F('depot', RW.DEPOT, v('depot') >= 2 ? 170 : 130, v('depot') >= 2 ? 110 : 90);
  if (v('cmd') >= 2) F('bunk1', RW.BUNK1, 110, 50);
  if (v('cmd') >= 3) F('bunk2', RW.BUNK2, 110, 50);
  return out;
}
// the box a building answers taps in (and is outlined with) on the base screen
function rwSelBox(id, L) {
  const f = rwFoot(L).find(o => o.id === id);
  if (id === 'walls') return { x: 800, y: 650, w: 240, h: 60 };
  if (id === 'turrets') return { x: 800, y: rwLv('walls', L) ? 650 : 705, w: 260, h: 70 };
  if (id === 'pad' && !f) return { x: RW.PAD.x, y: RW.PAD.y, w: 160, h: 130 };
  if (id === 'well' && rwLv('well', L) >= 2) return { x: 900, y: 1062, w: 300, h: 130 };
  if (f) return f;
  const P = { cmd: RW.CMD, hangar: RW.HANGAR, depot: RW.DEPOT, well: RW.WELL, pad: RW.PAD }[id];
  return { x: P.x, y: P.y, w: { hangar: 150, depot: 130, well: 80, cmd: 124, pad: 160 }[id], h: { hangar: 110, depot: 90, well: 80, cmd: 74, pad: 130 }[id] };
}
// ---------- decor: the lived-in station (k, x, y, size, collision circles). Every spot is checked by redwell31_clip.py ----------
function rwDecor(L) {
  const v = id => rwLv(id, L), out = [], D = (k, x, y, o) => out.push(Object.assign({ k, x, y, obst: [] }, o || {}));
  const cmd = v('cmd');
  if (cmd) {
    D('shade', 652, 1276, { w: 70, h: 48, obst: [[640, 1276, 12], [668, 1280, 12]] });   // a shade sail over the crew's table
    D('gen', 904, 1300, { prop: 'gen', r: 11, obst: [] });
    D('ant', 718, 1220, { r: 6, obst: [[718, 1220, 5]] });                                 // a whip antenna off the office
    D('bags', 800, 1196, { w: 90, h: 14, a: 0, obst: [] });                                // sandbags in front of the post
  }
  if (v('well')) { D('tank', 704, 1102, { r: 16, obst: [[704, 1102, 16]] }); D('tank', 704, 1140, { r: 13, obst: [[704, 1140, 13]] }); D('trough', 864, 1124, { w: 36, h: 12, obst: [[856, 1124, 7], [872, 1124, 7]] }); }
  if (v('well') >= 1 && cmd) D('truck', 914, 1172, { prop: 'truck', tk: 'tank', a: 0, obst: [] });
  if (v('pad')) { D('crates', 934, 812, { prop: 'crates', r: 16 }); D('drums', 1134, 728, { prop: 'drums', r: 14 }); }
  if (v('pad') >= 2) D('fuel', 1212, 962, { prop: 'truck', tk: 'fuel', a: 0 });
  if (v('depot')) { D('crates', 676, 1004, { prop: 'crates', r: 16 }); D('pallets', 676, 958, { prop: 'pallets', r: 14 }); }
  if (cmd >= 2) { D('line', 600, 1232, { w: 90, h: 4, obst: [] }); D('loo', 474, 1130, { prop: 'loo', r: 11 }); D('loo', 474, 1158, { prop: 'loo', r: 11 }); }
  if (cmd >= 3) { D('crates', 1110, 1180, { prop: 'crates', r: 16 }); D('flagpole', 760, 1196, { r: 4, obst: [[760, 1196, 4]] }); }
  if (v('turrets') >= 3) for (const p of rwTurretSpots(L)) if (!p.tower) D('flood', p.fl[0], p.fl[1], { prop: 'flood', r: 5 });
  return out;
}
// ---------- the guns: inside the station until there is a wall, then on platforms in the wall ----------
// spots: { x, y, a (wall angle), wall, tower }
function rwTurretSpots(L) {
  const t = rwLv('turrets', L), w = rwLv('walls', L), out = [];
  if (!t) return out;
  if (w) {
    const pts = [[700, 650, 0, 676, 680], [900, 650, 0, 924, 680], [418, 930, Math.PI / 2, 446, 960], [1239, 706, 0.517, 1224, 734], [560, 650, 0, 584, 680]];
    for (let i = 0; i < [0, 2, 4, 5][t]; i++) out.push({ x: pts[i][0], y: pts[i][1], a: pts[i][2], wall: true, fl: [pts[i][3], pts[i][4]] });
    if (w >= 2 && t >= 3) out.push({ x: 418, y: 650, a: 0, wall: true, tower: true }, { x: 1140, y: 650, a: 0, wall: true, tower: true });
  } else {
    const pts = [[712, 704, 688, 730], [888, 704, 912, 730], [466, 910, 494, 900], [1112, 958, 1112, 986], [690, 1180, 664, 1160]];
    for (let i = 0; i < [0, 2, 4, 5][t]; i++) out.push({ x: pts[i][0], y: pts[i][1], a: 0, wall: false, fl: [pts[i][2], pts[i][3]] });
  }
  return out;
}
// inside the perimeter (pad: how far outside still counts)
function rwInside(x, y, pad) {
  pad = pad || 0;
  if (x < 418 - pad || y < 650 - pad || y > 1440) return false;
  const side = ((x - 1140) * 112 - (y - 650) * 198) / hyp(198, 112);   // the north-east diagonal: negative is inside
  return side < pad;
}
const RW_POSTS = [[720, 760], [880, 760], [520, 880], [1100, 880], [800, 950], [640, 1080]];   // where squads stand in a defence
// ---------- the map ----------
// mode: 'base' (the station as built), 'ruin' (before the landfall: the old station with the Varr in it)
function rwRectObst(x, y, w, h, out) { const r = Math.min(w, h) / 2; for (let dx = -w / 2 + r; dx <= w / 2 - r + 0.1; dx += r * 1.2) out.push([x + dx, y, r]); for (let dy = -h / 2 + r; dy <= h / 2 - r + 0.1; dy += r * 1.2) out.push([x - w / 2 + r, y + dy, r * 0.9], [x + w / 2 - r, y + dy, r * 0.9]); return out; }
function rwSpec(mode, L) {
  L = L || rwL();
  const ruin = mode === 'ruin', obst = [], block = [], covers = [];
  if (!ruin) {
    for (const f of rwFoot(L)) {
      if (f.id === 'hangar') {   // walls only on three sides: the bays open to the south
        const hw = f.w / 2, hh = f.h / 2;
        for (let x = -hw + 8; x <= hw - 8; x += 12) obst.push([f.x + x, f.y - hh + 6, 7]);
        if (rwLv('hangar', L) >= 2) for (let y = -hh + 8; y <= hh - 14; y += 12) obst.push([f.x - hw + 6, f.y + y, 7], [f.x + hw - 6, f.y + y, 7]);
        else for (const [px, py] of [[-hw + 6, hh - 6], [hw - 6, hh - 6], [-hw + 6, 0], [hw - 6, 0]]) obst.push([f.x + px, f.y + py, 6]);
        continue;
      }
      if (f.id === 'pad' || f.id === 'pad2') continue;
      if (f.id === 'wtower') { obst.push([f.x, f.y, 22]); block.push([f.x, f.y, 18]); continue; }
      rwRectObst(f.x, f.y, f.w - 6, f.h - 6, obst); block.push([f.x, f.y, Math.min(f.w, f.h) / 2 - 4]);
    }
    for (const d of rwDecor(L)) for (const o of d.obst) obst.push(o);
    if (rwLv('pad', L)) { obst.push([RW.PAD.x, RW.PAD.y, 46]); block.push([RW.PAD.x, RW.PAD.y, 38]); }
    covers.push({ x: RW.CMD.x, y: RW.CMD.y - 70, r: 30 }, { x: 760, y: 700, r: 22 }, { x: 840, y: 700, r: 22 });
  } else {
    for (const r of RW_RUINS) for (const o of dsRuinObst(r[0], r[1], r[2], r[3])) obst.push(o);
    obst.push([RW.WELL.x, RW.WELL.y, 26], [RW.LANDER.x, RW.LANDER.y, 50]); block.push([RW.LANDER.x, RW.LANDER.y, 40]);
    for (const [x, y] of RW_RUIN_SLABS) covers.push({ x, y, r: 26 });
  }
  const trackPts = [[786, -40], [770, 160], [790, 380], [800, 560], [800, 640]];
  const spec = desertSpec({ w: RW.W, h: RW.H, seed: ruin ? 31121 : 31111, mesas: [RW_BLUFF], dunes: 1.15, wind: 0.25,
    clear: ruin ? [[800, 1000, 300, 'ruin'], [RW.DZ.x, RW.DZ.y, 170, 'pan']] : [[800, 990, 320, 'soil'], [RW.STALL.x, RW.STALL.y, 60, 'small']],
    roads: [{ pts: trackPts, w: 40 }], trails: [[[420, 640], [240, 520], [-30, 470]], [[1140, 640], [1330, 470], [1640, 420]]],
    soft: [[300, 300, 140], [1240, 260, 120], [140, 1100, 110]],
    obst, block, covers, scrub: 12, thorns: 8, stones: 220, bones: 5,
    noTree: (x, y, r) => rwInside(x, y, r + 50) || polyDist(x, y, trackPts) < r + 40 || hyp(x - RW.DZ.x, y - RW.DZ.y) < 200 + r,
    noDune: (x, y) => rwInside(x, y, 90) || polyDist(x, y, trackPts) < 60,
    mawNo: (x, y) => rwInside(x, y, 150),
    paint: g => rwPaint(g, mode, L) });
  spec.redwell = mode;
  return spec;
}
// edges the Varr come in from: the north, the west, and the strip of the east edge north of the bluff
function rwEdgeAt(d) {
  if (d === 'W') return { x: -24, y: rr(300, 1200), h: false };
  if (d === 'E') return { x: RW.W + 24, y: rr(110, 300), h: false };
  return { x: rr(160, RW.W - 260), y: -24, h: true };
}
// fleeing Varr run for the open edges, never into the bluff
function rwFleeEdge(e) {
  const o = [[e.x, -80, e.y], [-80, e.y, e.x], [RW.W + 80, Math.min(e.y, 250), RW.W - e.x + Math.max(0, e.y - 300)]].sort((a, b) => a[2] - b[2])[0];
  return { x: o[0], y: o[1] };
}
const _rwNearestEdge = nearestEdge;
nearestEdge = function (e) { if (M && M.edgeFlee && !(CAVE && SPEC.cave && SPEC.cave.exits)) return M.edgeFlee(e); return _rwNearestEdge(e); };

// ---------- the ruins (the landfall map, and the stubs of the old wall before the berm goes up) ----------
const RW_RUINS = [[418, 1180, 150, Math.PI / 2], [418, 870, 120, Math.PI / 2], [418, 700, 70, Math.PI / 2], [520, 650, 150, 0], [690, 650, 90, 0], [930, 650, 110, 0], [1080, 650, 90, 0], [1200, 684, 90, 0.517], [1300, 740, 50, 0.517]];
const RW_RUIN_SLABS = [[RW.CMD.x, RW.CMD.y], [RW.DEPOT.x, RW.DEPOT.y], [RW.HANGAR.x, RW.HANGAR.y], [RW.PAD.x, RW.PAD.y]];

// ---------- painting the ground ----------
function rwPaint(g, mode, L) {
  const ruin = mode === 'ruin', rnd = mulberry32(ruin ? 7 : 11), v = id => rwLv(id, L);
  // the yard inside the line of the wall: hard-packed caliche, wheel ruts, oil
  g.save(); g.beginPath(); g.moveTo(418, 1430); g.lineTo(418, 650); g.lineTo(1140, 650); g.lineTo(1338, 762); g.lineTo(1338, 1430); g.closePath(); g.clip();
  g.fillStyle = ruin ? 'rgba(150,120,86,.42)' : 'rgba(170,140,100,.5)'; g.fillRect(400, 640, 960, 800);
  for (let i = 0; i < 900; i++) { const x = 420 + rnd() * 920, y = 652 + rnd() * 760; g.fillStyle = rnd() < 0.5 ? 'rgba(196,166,122,.35)' : 'rgba(104,80,54,.25)'; g.fillRect(x, y, 1.6, 1.6); }
  if (!ruin) for (let i = 0; i < 14; i++) { const x = 460 + rnd() * 840, y = 690 + rnd() * 600; const gr = g.createRadialGradient(x, y, 1, x, y, 10 + rnd() * 16); gr.addColorStop(0, 'rgba(40,30,22,.28)'); gr.addColorStop(1, 'rgba(40,30,22,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, 26, 0, TAU); g.fill(); }
  g.restore();
  // the bluff's foot seen from the station: a lit rim and a band of fallen rock along it
  g.save(); g.beginPath(); RW_BLUFF.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.clip();
  for (let i = 7; i < 18; i++) { const [ax, ay] = RW_BLUFF[i], [bx, by] = RW_BLUFF[i + 1]; for (let s = 0; s < 1; s += 0.02) { const x = ax + (bx - ax) * s, y = ay + (by - ay) * s; g.fillStyle = rnd() < 0.5 ? 'rgba(60,24,12,.5)' : 'rgba(150,80,50,.4)'; g.fillRect(x + rnd() * 8, y + 4 + rnd() * 22, 2 + rnd() * 3, 6 + rnd() * 12); } }
  g.restore();
  // roads in the station: the track through the gate to the well yard, the cross street, an apron round the well
  if (!ruin) {
    const road = (pts, w) => { g.strokeStyle = 'rgba(90,68,44,.3)'; g.lineWidth = w + 10; g.lineCap = 'round'; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); g.strokeStyle = '#a88a62'; g.lineWidth = w; g.stroke(); g.strokeStyle = 'rgba(80,60,40,.35)'; g.lineWidth = 2; for (const o of [-w * 0.22, w * 0.22]) { g.save(); g.translate(pts[0][1] === pts[1][1] ? 0 : o, pts[0][1] === pts[1][1] ? o : 0); g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); g.restore(); } g.lineCap = 'butt'; };
    road([[800, 640], [800, 996]], 44); road([[468, 872], [1132, 872]], 32);
    g.fillStyle = '#a3865e'; rrect(g, 668, 996, 264, 216, 26); g.fill(); g.strokeStyle = 'rgba(80,60,40,.25)'; g.lineWidth = 2; g.stroke();
    if (v('pad')) { g.fillStyle = '#a3865e'; g.fillRect(990, 826, 90, 32); }
    if (v('pad') >= 2) { g.fillStyle = '#a3865e'; g.fillRect(1126, 858, 20, 28); }
    if (v('hangar')) { g.fillStyle = '#a3865e'; g.fillRect(500, 828, 130, 28); }
    if (v('depot')) { g.fillStyle = '#a3865e'; g.fillRect(510, 886, 104, v('depot') >= 2 ? 46 : 56); }
    // concrete slabs under every building
    for (const f of rwFoot(L)) {
      if (f.id === 'pad' || f.id === 'pad2' || f.id === 'wtower') continue;
      g.fillStyle = 'rgba(30,20,12,.25)'; g.fillRect(f.x - f.w / 2 + 4, f.y - f.h / 2 + 6, f.w + 4, f.h + 4);
      g.fillStyle = f.id === 'well' && !v('well') ? 'rgba(130,116,96,.6)' : '#9d9280'; g.fillRect(f.x - f.w / 2 - 4, f.y - f.h / 2 - 4, f.w + 8, f.h + 8);
      g.strokeStyle = 'rgba(60,50,40,.35)'; g.lineWidth = 1; g.strokeRect(f.x - f.w / 2 - 4, f.y - f.h / 2 - 4, f.w + 8, f.h + 8);
    }
    for (const P of v('pad') >= 2 ? [[RW.PAD, 160, 130], [RW.PAD2, 140, 120]] : v('pad') ? [[RW.PAD, 160, 130]] : []) rwPaintPad(g, P[0], P[1], P[2], P[0] === RW.PAD2 ? 'RW-2' : 'RW-1');
    // the old wall's stubs while there is no wall yet
    if (!v('walls')) for (const r of RW_RUINS) dsRuinWall(g, r[0], r[1], r[2], r[3], (r[0] * 3 + r[1]) | 0);
    // the old well head, dry, until the pumps go in
    if (!v('well')) { dsWellHead(g, RW.WELL.x, RW.WELL.y, 1.15, true); rwFallenFrame(g, RW.WELL.x + 40, RW.WELL.y + 34, 0.5); }
    if (v('pad')) prop(g, 'lander', RW.PAD.x - 4, RW.PAD.y + 2, { a: -0.08 });
    for (const d of rwDecor(L)) {
      if (d.prop) { prop(g, d.prop, d.x, d.y, { a: d.a, tk: d.tk }); continue; }
      if (d.k === 'tank') { const s0 = ctx; ctx = g; rwWaterTank(d.x, d.y, d.r); ctx = s0; }
      else if (d.k === 'shade') rwShade(g, d.x, d.y, d.w, d.h);
      else if (d.k === 'trough') { g.fillStyle = 'rgba(30,20,12,.3)'; g.fillRect(d.x - 18, d.y - 4, 38, 13); g.fillStyle = '#6d6a60'; g.fillRect(d.x - 18, d.y - 6, 36, 12); g.fillStyle = '#4b7e84'; g.fillRect(d.x - 15, d.y - 3.5, 30, 7); g.fillStyle = 'rgba(230,250,250,.35)'; g.fillRect(d.x - 12, d.y - 3, 10, 1.5); }
      else if (d.k === 'bags') rwBagRow(g, d.x - d.w / 2, d.y, d.w, 0);
      else if (d.k === 'line') { g.strokeStyle = 'rgba(40,30,20,.6)'; g.lineWidth = 1; g.beginPath(); g.moveTo(d.x - 45, d.y); g.lineTo(d.x + 45, d.y); g.stroke(); const cols = ['#c9c0a8', '#7f8f6a', '#b5523a', '#d8cfb6', '#6f7f8a']; for (let i = 0; i < 9; i++) { g.fillStyle = cols[i % cols.length]; g.fillRect(d.x - 40 + i * 9.5, d.y, 6, 7 + (i % 3) * 2); } }
      else if (d.k === 'ant') { g.fillStyle = 'rgba(30,20,12,.4)'; g.beginPath(); g.arc(d.x + 3, d.y + 3, 4, 0, TAU); g.fill(); g.fillStyle = '#4a4a42'; g.beginPath(); g.arc(d.x, d.y, 3.2, 0, TAU); g.fill(); g.strokeStyle = 'rgba(40,36,30,.6)'; g.beginPath(); g.moveTo(d.x, d.y); g.lineTo(d.x + 40, d.y + 26); g.stroke(); }
      else if (d.k === 'flagpole') { g.fillStyle = 'rgba(30,20,12,.4)'; g.beginPath(); g.ellipse(d.x + 16, d.y + 10, 14, 3, 0.5, 0, TAU); g.fill(); g.fillStyle = '#c9c4b4'; g.beginPath(); g.arc(d.x, d.y, 3, 0, TAU); g.fill(); g.fillStyle = '#c8553a'; g.fillRect(d.x + 2, d.y - 2, 18, 11); g.fillStyle = '#e6dfcb'; g.font = '700 7px "Barlow Condensed", sans-serif'; g.textAlign = 'center'; g.fillText('RW', d.x + 11, d.y + 6); }
    }
    // the Tesh water-trader's stall outside the gate, once the Tesh are friends
    if (rwTeshStall()) rwPaintStall(g, RW.STALL.x, RW.STALL.y);
    // tyre tracks out of the gate
    g.strokeStyle = 'rgba(90,66,42,.25)'; g.lineWidth = 3; for (const o of [-9, 9]) { g.beginPath(); g.moveTo(800 + o, 640); g.bezierCurveTo(800 + o, 560, 780 + o, 420, 770 + o, 160); g.stroke(); }
  } else {
    // the landfall: the old station in ruins, Varr tents in its yard
    for (const r of RW_RUINS) dsRuinWall(g, r[0], r[1], r[2], r[3], (r[0] * 3 + r[1]) | 0);
    for (const [x, y] of RW_RUIN_SLABS) { g.fillStyle = 'rgba(120,108,90,.55)'; g.fillRect(x - 60, y - 40, 120, 80); g.strokeStyle = 'rgba(50,40,30,.4)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x - 60, y - 10); g.lineTo(x - 10, y + 4); g.lineTo(x + 20, y + 40); g.moveTo(x - 10, y + 4); g.lineTo(x + 60, y - 22); g.stroke(); for (let i = 0; i < 18; i++) { g.fillStyle = rnd() < 0.5 ? '#8a7c66' : '#6e6252'; g.fillRect(x - 60 + rnd() * 120, y - 40 + rnd() * 80, 3 + rnd() * 7, 2 + rnd() * 5); } }
    dsWellHead(g, RW.WELL.x, RW.WELL.y, 1.15, true); rwFallenFrame(g, RW.WELL.x + 40, RW.WELL.y + 34, 0.5);
    dsPipe(g, [[RW.WELL.x + 34, RW.WELL.y], [960, 1040], [1120, 1010]], true);
    { const s0 = ctx; ctx = g; drawTruck(RW.PAD.x + 20, RW.PAD.y - 10, 2.4, 'tank'); ctx = s0; }
    g.fillStyle = 'rgba(12,10,8,.55)'; g.beginPath(); g.ellipse(RW.PAD.x + 20, RW.PAD.y - 10, 40, 24, 2.4, 0, TAU); g.fill();
    for (const [dx, dy, a, c] of [[-150, -60, 0.3, '#7a5c3c'], [-60, -140, -0.4, '#6e4e34'], [110, -110, 1.1, '#84603e'], [160, 40, -1.2, '#6a4a30'], [-170, 80, 0.2, '#7a5c3c'], [40, 150, 0.8, '#6e4e34'], [-260, -200, 0.4, '#84603e']]) dsTent(g, RW.WELL.x + dx, RW.WELL.y + dy, a, c, 16);
    drawFirePit(g, RW.WELL.x - 60, RW.WELL.y - 40, 9); drawFirePit(g, RW.WELL.x + 70, RW.WELL.y + 90, 8);
    for (const [x, y, a] of [[740, 600, 0], [860, 600, 0]]) dsBones(g, x, y, 1.2, a);
    // a bone fence across the old gate
    g.strokeStyle = '#d9ccb0'; g.lineWidth = 3; for (let x = 756; x <= 846; x += 9) { g.beginPath(); g.moveTo(x, 662); g.lineTo(x + 3, 640); g.stroke(); }
    g.strokeStyle = '#7a5c3c'; g.lineWidth = 2; g.beginPath(); g.moveTo(752, 652); g.lineTo(850, 652); g.stroke();
    paintDZ(g, RW.DZ, RW.LANDER, 'DZ-E2', -0.35);
  }
}
// a swept concrete pad with its markings
function rwPaintPad(g, P, w, h, label) {
  g.save(); g.translate(P.x, P.y);
  g.fillStyle = 'rgba(30,20,12,.3)'; g.fillRect(-w / 2 + 5, -h / 2 + 6, w, h);
  g.fillStyle = '#8f8b7e'; g.fillRect(-w / 2, -h / 2, w, h);
  g.strokeStyle = 'rgba(0,0,0,.2)'; g.lineWidth = 1; for (let x = -w / 2 + 32; x < w / 2; x += 32) { g.beginPath(); g.moveTo(x, -h / 2); g.lineTo(x, h / 2); g.stroke(); } for (let y = -h / 2 + 32; y < h / 2; y += 32) { g.beginPath(); g.moveTo(-w / 2, y); g.lineTo(w / 2, y); g.stroke(); }
  g.fillStyle = 'rgba(190,150,100,.35)'; for (let i = 0; i < 6; i++) { g.beginPath(); g.ellipse(-w / 2 + (i * 37) % w, -h / 2 + (i * 53) % h, 16, 5, 0.3, 0, TAU); g.fill(); }
  g.strokeStyle = 'rgba(232,200,96,.75)'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, Math.min(w, h) * 0.36, 0, TAU); g.stroke();
  g.fillStyle = 'rgba(232,200,96,.75)'; g.fillRect(-14, -16, 6, 32); g.fillRect(8, -16, 6, 32); g.fillRect(-8, -3, 16, 6);
  hazard(g, -w / 2, h / 2 - 5, w, 5);
  g.fillStyle = 'rgba(232,200,96,.55)'; g.font = '13px "Saira Stencil One", Impact, sans-serif'; g.textAlign = 'left'; g.fillText(label, -w / 2 + 6, -h / 2 + 16);
  g.restore();
}
// the old headframe lying where it fell
function rwFallenFrame(g, x, y, a) {
  g.save(); g.translate(x, y); g.rotate(a);
  g.fillStyle = 'rgba(30,18,10,.35)'; g.fillRect(-4, 2, 76, 10);
  g.strokeStyle = '#7a4a2c'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, 0); g.lineTo(72, -6); g.moveTo(0, 8); g.lineTo(72, 10); g.stroke();
  g.lineWidth = 1.6; for (let s = 6; s < 70; s += 12) { g.beginPath(); g.moveTo(s, -0.5 * s / 12); g.lineTo(s + 10, 9); g.stroke(); }
  g.strokeStyle = '#5c3a22'; g.lineWidth = 2; g.beginPath(); g.arc(74, 2, 8, 0, TAU); g.stroke();
  g.restore();
}
// a row of sandbags (x0, y: the row's start and centre line, a: angle)
function rwBagRow(g, x0, y, len, a) {
  g.save(); g.translate(x0, y); g.rotate(a || 0);
  for (let k = 0; k < len / 10; k++) for (const r of [0, 1]) { const x = k * 10 + (r ? 5 : 0); if (x > len - 6) continue; g.fillStyle = 'rgba(30,20,12,.3)'; g.beginPath(); g.ellipse(x + 6, r * 6 + 2, 5.5, 3.6, 0, 0, TAU); g.fill(); g.fillStyle = (k + r) % 2 ? '#b8a07a' : '#a88f68'; g.beginPath(); g.ellipse(x + 5, r * 6 - 1, 5.4, 3.5, 0, 0, TAU); g.fill(); g.strokeStyle = 'rgba(70,54,34,.5)'; g.lineWidth = 0.7; g.stroke(); }
  g.restore();
}
// a shade sail on four poles over a table and stools
function rwShade(g, x, y, w, h) {
  g.save(); g.translate(x, y);
  g.fillStyle = '#7a6a50'; g.fillRect(-14, -8, 28, 16); g.fillStyle = '#5c4f3a'; for (const [sx, sy] of [[-20, -4], [-20, 6], [20, -4], [20, 6]]) { g.beginPath(); g.arc(sx, sy, 3, 0, TAU); g.fill(); }
  g.fillStyle = 'rgba(30,20,12,.25)'; g.beginPath(); g.moveTo(-w / 2 + 10, -h / 2 + 12); g.lineTo(w / 2 + 10, -h / 2 + 4); g.lineTo(w / 2 + 6, h / 2 + 12); g.lineTo(-w / 2 + 4, h / 2 + 6); g.closePath(); g.fill();
  g.fillStyle = 'rgba(214,190,140,.78)'; g.beginPath(); g.moveTo(-w / 2, -h / 2 + 4); g.lineTo(w / 2, -h / 2 - 2); g.lineTo(w / 2 - 4, h / 2); g.lineTo(-w / 2 - 2, h / 2 - 4); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(120,90,50,.6)'; g.lineWidth = 1; g.stroke();
  g.strokeStyle = 'rgba(160,120,70,.35)'; g.beginPath(); g.moveTo(-w / 2, -h / 2 + 4); g.lineTo(w / 2 - 4, h / 2); g.moveTo(w / 2, -h / 2 - 2); g.lineTo(-w / 2 - 2, h / 2 - 4); g.stroke();
  g.fillStyle = '#3d3a32'; for (const [px, py] of [[-w / 2, -h / 2 + 4], [w / 2, -h / 2 - 2], [w / 2 - 4, h / 2], [-w / 2 - 2, h / 2 - 4]]) { g.beginPath(); g.arc(px, py, 2.4, 0, TAU); g.fill(); }
  g.restore();
}
// a squat water tank (the station's own: sun-bleached steel, a hatch and a ladder)
function rwWaterTank(x, y, r) {
  ctx.fillStyle = 'rgba(30,20,12,.35)'; ctx.beginPath(); ctx.arc(x + 4, y + 5, r, 0, TAU); ctx.fill();
  const gr = ctx.createRadialGradient(x - r * 0.35, y - r * 0.35, 2, x, y, r); gr.addColorStop(0, '#d2cbb8'); gr.addColorStop(1, '#8e8774');
  ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.strokeStyle = '#5d5748'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.strokeStyle = 'rgba(90,84,70,.5)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(x, y, r * 0.62, 0, TAU); ctx.stroke();
  ctx.fillStyle = '#4b4a42'; ctx.beginPath(); ctx.arc(x + r * 0.2, y - r * 0.15, r * 0.22, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(120,70,40,.4)'; ctx.fillRect(x - r * 0.9, y + r * 0.1, 3, r * 0.5);
}
// the Tesh water-trader's stall: an indigo hide awning on bone poles, clay jars, rolled rugs and water skins
const rwTeshStall = () => ['friends', 'vassal'].includes(dsTesh().rel);
function rwPaintStall(g, x, y) {
  g.save(); g.translate(x, y);
  g.fillStyle = 'rgba(30,20,12,.3)'; g.beginPath(); g.ellipse(6, 8, 40, 20, 0, 0, TAU); g.fill();
  for (const [jx, jy, r] of [[-26, 14, 6], [-16, 18, 5], [-30, 2, 5], [24, 16, 6], [32, 6, 5]]) { g.fillStyle = '#9a5a36'; g.beginPath(); g.arc(jx, jy, r, 0, TAU); g.fill(); g.fillStyle = '#5c3420'; g.beginPath(); g.arc(jx, jy, r * 0.45, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,220,180,.2)'; g.beginPath(); g.arc(jx - r * 0.3, jy - r * 0.3, r * 0.35, 0, TAU); g.fill(); }
  for (const [rx, ry, c] of [[-6, 20, '#a9473a'], [8, 22, '#3f4f8a']]) { g.fillStyle = c; rrect(g, rx - 8, ry - 3, 16, 6, 3); g.fill(); }
  g.fillStyle = '#2f3a6e'; g.beginPath(); g.moveTo(-36, -16); g.lineTo(36, -20); g.lineTo(38, 4); g.lineTo(-34, 8); g.closePath(); g.fill();
  g.fillStyle = 'rgba(200,170,110,.5)'; for (let k = -30; k < 34; k += 8) g.fillRect(k, -14 - k * 0.05, 3, 20);
  g.strokeStyle = '#1e2548'; g.lineWidth = 1; g.stroke();
  g.fillStyle = '#e6dcc4'; for (const [px, py] of [[-36, -16], [36, -20], [38, 4], [-34, 8]]) { g.beginPath(); g.arc(px, py, 2.4, 0, TAU); g.fill(); }
  for (const [sx, sy] of [[-12, -8], [-2, -9], [8, -10]]) { g.fillStyle = '#6e4a2c'; g.beginPath(); g.ellipse(sx, sy, 3.5, 5, 0.2, 0, TAU); g.fill(); }
  g.restore();
}

// ---------- the walls: two Redwell styles ----------
WALL_KIT.berm = { hp: 700, gateHp: 950, th: 11, armor: { arrow: 1, spear: 0.85, melee: 0.5, beast: 0.25, gun: 0.6, shell: 0.25 } };
WALL_KIT.rscrap = { hp: 1700, gateHp: 2200, th: 12, armor: { arrow: 1, spear: 0.9, melee: 0.62, beast: 0.35, gun: 0.8, shell: 0.5 } };
WALL_REPAIR.berm = 5000; WALL_REPAIR.rscrap = 14000;
// a berm segment: an earth mound, sandbags along its crest (local +y is the inside of the station)
function rwDrawBerm(e, dead) {
  const L = e.L || hyp(e.bx - e.ax, e.by - e.ay), T = 13, rnd = mulberry32(e.i * 17 + 3), f = dead ? 0 : clamp(e.hp / (e.maxHp || 1), 0, 1);
  ctx.save(); ctx.translate(e.ax, e.ay); ctx.rotate(e.a);
  if (e.buried) { ctx.restore(); return; }
  const gr = ctx.createLinearGradient(0, -T - 4, 0, T + 4); gr.addColorStop(0, '#6e5236'); gr.addColorStop(0.45, '#9a7a52'); gr.addColorStop(1, '#8a6c46');
  ctx.fillStyle = 'rgba(30,20,12,.3)'; ctx.fillRect(-2, -T - 6, L + 4, 2 * T + 12);
  ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(-2, -T - 3); for (let x = 0; x <= L; x += 12) ctx.lineTo(x, -T - 3 + Math.sin(x * 0.11 + e.i) * 1.6); ctx.lineTo(L + 2, T + 3); for (let x = L; x >= 0; x -= 12) ctx.lineTo(x, T + 3 + Math.sin(x * 0.13) * 1.6); ctx.closePath(); ctx.fill();
  for (let i = 0; i < L / 5; i++) { ctx.fillStyle = rnd() < 0.5 ? 'rgba(60,44,28,.3)' : 'rgba(200,170,120,.25)'; ctx.fillRect(rnd() * L, -T + rnd() * 2 * T, 2, 1.5); }
  if (dead) {
    ctx.fillStyle = 'rgba(40,28,18,.5)'; ctx.fillRect(L * 0.2, -T, L * 0.6, 2 * T);
    for (let i = 0; i < 6; i++) { ctx.fillStyle = '#a88f68'; ctx.beginPath(); ctx.ellipse(rnd() * L, (rnd() - 0.5) * 2 * T, 5, 3.2, rnd() * 3, 0, TAU); ctx.fill(); }
    ctx.restore(); return;
  }
  if (e.gate) {
    // timber gate posts and a pole barrier, scrap-sheet leaves behind it
    ctx.fillStyle = '#7a6a54'; ctx.fillRect(6, -6, L - 12, 12); ctx.fillStyle = '#5d6057'; ctx.fillRect(10, -4, L / 2 - 12, 8); ctx.fillRect(L / 2 + 2, -4, L / 2 - 12, 8);
    ctx.strokeStyle = 'rgba(0,0,0,.3)'; ctx.lineWidth = 1; for (let x = 16; x < L - 10; x += 8) { ctx.beginPath(); ctx.moveTo(x, -4); ctx.lineTo(x, 4); ctx.stroke(); }
    for (const px of [2, L - 2]) { ctx.fillStyle = '#4a3a26'; ctx.fillRect(px - 5, -9, 10, 18); ctx.fillStyle = '#6b5537'; ctx.fillRect(px - 3.5, -7.5, 7, 15); }
    ctx.save(); ctx.translate(0, -10); hazard(ctx, 4, -2, L - 8, 4); ctx.restore();
    ctx.restore(); return;
  }
  // the bag line: two staggered rows on the crest, thinned out as the berm is hacked down
  const keep = 0.35 + 0.65 * f;
  for (let k = 0; k < L / 10; k++) for (const r of [0, 1]) {
    if (rnd() > keep) continue;
    const x = k * 10 + (r ? 5 : 0) + 3; if (x > L - 4) continue;
    ctx.fillStyle = 'rgba(30,20,12,.28)'; ctx.beginPath(); ctx.ellipse(x + 1.5, -4 + r * 6 + 2.5, 5.6, 3.6, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = (k + r) % 2 ? '#c2aa80' : '#b09670'; ctx.beginPath(); ctx.ellipse(x, -4 + r * 6, 5.4, 3.4, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(80,62,38,.55)'; ctx.lineWidth = 0.7; ctx.stroke();
  }
  ctx.restore();
}
// a redstone segment: dressed red sandstone blocks, plates of hull steel bolted on in patches, a flat coping
function rwDrawRscrap(e, dead) {
  const L = e.L || hyp(e.bx - e.ax, e.by - e.ay), T = 12, rnd = mulberry32(e.i * 23 + 5), f = dead ? 0 : clamp(e.hp / (e.maxHp || 1), 0, 1);
  ctx.save(); ctx.translate(e.ax, e.ay); ctx.rotate(e.a);
  if (e.buried) { ctx.restore(); return; }
  ctx.fillStyle = 'rgba(20,10,6,.34)'; ctx.fillRect(-1, -T - 2, L + 2, 2 * T + 9);
  if (dead) {
    for (let i = 0; i < L / 4; i++) { ctx.fillStyle = rnd() < 0.5 ? '#8a4a30' : '#6e3a24'; ctx.fillRect(rnd() * L, (rnd() - 0.5) * 2.4 * T, 3 + rnd() * 8, 3 + rnd() * 6); }
    for (let i = 0; i < 4; i++) { ctx.fillStyle = '#4c4f48'; ctx.save(); ctx.translate(rnd() * L, (rnd() - 0.5) * 2 * T); ctx.rotate(rnd() * 3); ctx.fillRect(-6, -2, 12, 4); ctx.restore(); }
    ctx.restore(); return;
  }
  const blocks = ['#9a5a3c', '#8e5034', '#a3633f', '#86492f', '#955638'];
  for (let x = 0, row = 0; x < L; row++) { const w = 12 + rnd() * 10; for (let r = 0; r < 2; r++) { ctx.fillStyle = blocks[(row + r * 2) % blocks.length]; ctx.fillRect(x + (r ? -4 : 0), -T + r * T, Math.min(w, L - x), T); } x += w; ctx.fillStyle = 'rgba(40,16,8,.4)'; ctx.fillRect(x - 1, -T, 1.2, 2 * T); }
  ctx.fillStyle = 'rgba(40,16,8,.35)'; ctx.fillRect(0, -0.6, L, 1.2);
  for (let i = 0; i < L / 60; i++) { const x = rnd() * (L - 26); ctx.fillStyle = '#5d6057'; ctx.fillRect(x, -T + 2, 22 + rnd() * 10, T * 0.9); ctx.fillStyle = 'rgba(120,70,30,.4)'; ctx.fillRect(x + 4, -T + 5, 5, 3); ctx.fillStyle = '#2f302b'; for (const px of [x + 2, x + 18]) { ctx.fillRect(px, -T + 3.5, 1.6, 1.6); ctx.fillRect(px, -T + T * 0.9 - 1, 1.6, 1.6); } }
  ctx.fillStyle = '#b2704a'; ctx.fillRect(0, -T - 1.5, L, 4); ctx.fillStyle = 'rgba(255,220,180,.18)'; ctx.fillRect(0, -T - 1.5, L, 1.2);
  if (f < 0.6) { ctx.fillStyle = 'rgba(30,12,6,.5)'; for (let i = 0; i < (1 - f) * 8; i++) { const x = rnd() * L; ctx.beginPath(); ctx.moveTo(x, -T); ctx.lineTo(x + 4, -T + 7); ctx.lineTo(x - 3, -T + 12); ctx.lineTo(x - 5, -T + 4); ctx.fill(); } }
  if (e.gate) {
    ctx.fillStyle = '#3e403a'; ctx.fillRect(8, -8, L - 16, 16); ctx.fillStyle = '#50534b'; ctx.fillRect(10, -6, L / 2 - 12, 12); ctx.fillRect(L / 2 + 2, -6, L / 2 - 12, 12);
    ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 1; for (let x = 16; x < L - 10; x += 7) { ctx.beginPath(); ctx.moveTo(x, -6); ctx.lineTo(x, 6); ctx.stroke(); }
    hazard(ctx, 10, -8, L - 20, 3);
    for (const px of [4, L - 4]) { ctx.fillStyle = '#7d4029'; ctx.fillRect(px - 8, -T - 4, 16, 2 * T + 8); ctx.fillStyle = '#b2704a'; ctx.fillRect(px - 8, -T - 4, 16, 4); }
  }
  ctx.restore();
}
// a gun platform in the wall (berm: a ring of bags on packed earth; redstone: a stone deck with a steel ring)
function rwDrawPlat(p, style, dead) {
  const big = p.tower, S = big ? 46 : 38;
  ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a || 0);
  ctx.fillStyle = 'rgba(20,10,6,.35)'; ctx.fillRect(-S / 2 + 4, -S / 2 + 5, S, S);
  if (style === 'rscrap') {
    ctx.fillStyle = '#8e5034'; ctx.fillRect(-S / 2, -S / 2, S, S); ctx.fillStyle = '#a3633f'; ctx.fillRect(-S / 2 + 3, -S / 2 + 3, S - 6, S - 6);
    ctx.strokeStyle = 'rgba(40,16,8,.4)'; ctx.lineWidth = 1; for (let k = -S / 2 + 10; k < S / 2; k += 10) { ctx.beginPath(); ctx.moveTo(k, -S / 2 + 3); ctx.lineTo(k, S / 2 - 3); ctx.stroke(); }
    ctx.fillStyle = '#b2704a'; ctx.fillRect(-S / 2, -S / 2 - 2, S, 4);
  } else {
    ctx.fillStyle = '#8a6c46'; ctx.beginPath(); ctx.arc(0, 0, S / 2 + 2, 0, TAU); ctx.fill();
    for (let k = 0; k < 14; k++) { const a = k / 14 * TAU; ctx.fillStyle = k % 2 ? '#c2aa80' : '#b09670'; ctx.save(); ctx.translate(Math.cos(a) * S * 0.46, Math.sin(a) * S * 0.46); ctx.rotate(a + Math.PI / 2); ctx.beginPath(); ctx.ellipse(0, 0, 5.4, 3.4, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(80,62,38,.55)'; ctx.lineWidth = 0.7; ctx.stroke(); ctx.restore(); }
  }
  ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.beginPath(); ctx.arc(0, 1, big ? 18 : 13, 0, TAU); ctx.fill();
  ctx.strokeStyle = 'rgba(220,178,78,.4)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(0, 1, big ? 18 : 13, 0, TAU); ctx.stroke();
  if (dead) { const gr = ctx.createRadialGradient(0, 0, 0, 0, 0, 16); gr.addColorStop(0, 'rgba(8,7,5,.75)'); gr.addColorStop(1, 'rgba(8,7,5,0)'); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(0, 0, 16, 0, TAU); ctx.fill(); }
  ctx.restore();
}
const _rwDrawWall = drawWall;
drawWall = function (e, dead) {
  if (e.style === 'berm') rwDrawBerm(e, dead); else if (e.style === 'rscrap') rwDrawRscrap(e, dead); else { _rwDrawWall(e, dead); return; }
  const rg = e.ring; if (dead || !rg || !rg.rwPlats) return;
  let last = null; for (let i = rg.segs.length - 1; i >= 0; i--) if (!rg.segs[i].dead && !rg.segs[i].buried) { last = rg.segs[i]; break; }
  if (e !== last) return;
  for (const p of rg.rwPlats) if (!(p.seg && p.seg.dead)) rwDrawPlat(p, e.style, p.ent && p.ent.dead);
};

// ---------- the station in a mission: buildings, the wall and the guns as entities ----------
const RW_HP = { cmd: lv => 1800 + 500 * (lv - 1), well: () => 900, plant: () => 800, wtower: () => 420, hangar: () => 900, depot: () => 800, bunk1: () => 500, bunk2: () => 500 };
const RW_NAME = { cmd: 'command post', well: 'pump house', plant: 'water plant', wtower: 'water tower', hangar: 'hangar', depot: 'supply depot', bunk1: 'bunkhouse', bunk2: 'bunkhouse' };
function buildRedwell(L) {
  L = L || rwL();
  const blds = [];
  for (const f of rwFoot(L)) {
    if (!RW_HP[f.id] || (f.id === 'well' && !rwLv('well', L))) continue;
    const lv = f.id === 'cmd' ? rwLv('cmd', L) : f.id === 'hangar' ? rwLv('hangar', L) : f.id === 'depot' ? rwLv('depot', L) : 1, hp = RW_HP[f.id](lv);
    // the hangar's hit point is its back wall (its bays stay open); everything else is solid
    const y = f.id === 'hangar' ? f.y - f.h / 2 + 14 : f.y, r = f.id === 'hangar' ? 16 : f.id === 'wtower' ? 20 : Math.min(f.w, f.h) / 2 - 6;
    blds.push(addStruct({ kind: 'bld', type: 'rw_' + f.id, lv, x: f.x, y, r, hp, maxHp: hp, sight: f.id === 'cmd' ? 220 : 160, name: RW_NAME[f.id], rwW: f.w, rwH: f.h, rwY: f.y }));
  }
  const wl = rwLv('walls', L), rg = wl ? addWallLine(RW_WALL, { team: 'p', style: RW_WALL_STYLE[wl], gate: RW_GATE, cx: 800, cy: 1000 }) : null;
  const fl = rwLv('turrets', L) >= 3, plats = [];
  for (const p of rwTurretSpots(L)) {
    const e = addStruct({ kind: 'turret', tower: !!p.tower, x: p.x, y: p.y, r: p.tower ? 16 : 12, hp: p.tower ? 700 : 300, maxHp: p.tower ? 700 : 300, sight: p.tower ? 380 : fl ? 270 : 210, aim: -Math.PI / 2, cd: 0, think: rr(0, 0.3), target: null });
    if (rg && p.wall) { let bs = null, bd = 1e9; for (const sg of rg.segs) { const d = segDist(p.x, p.y, sg.ax, sg.ay, sg.bx, sg.by); if (d < bd) { bd = d; bs = sg; } } plats.push({ x: p.x, y: p.y, a: p.a, tower: p.tower, seg: bs, ent: e }); }
  }
  if (rg) rg.rwPlats = plats;
  return { blds, rg, cmd: blds.find(b => b.type === 'rw_cmd') };
}
// the walker's bay at Redwell (the hangar, else beside the pad)
function rwWalkerBay(L) { return rwLv('hangar', L) ? { x: RW.HANGAR.x - (rwLv('hangar', L) >= 2 ? 42 : 0), y: RW.HANGAR.y + 6, face: Math.PI / 2 } : { x: 900, y: 790, face: Math.PI / 2 }; }
function rwVehicleBay(L) { return rwLv('hangar', L) >= 2 ? { x: RW.HANGAR.x + 52, y: RW.HANGAR.y + 10, face: Math.PI / 2 } : { x: 700, y: 920, face: -Math.PI / 2 }; }
