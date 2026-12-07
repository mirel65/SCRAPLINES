// ---------- main base: Scrapline Main, in the bay under the Kessel Spur ----------
// The bay is cleared as a rectangle that grows with the command post. A straight main road runs from the gate
// in the north wall to the one entrance in the cliff; cross streets branch off it to everything else.
const BASE_B = SPUR_B;
const bldRadius = (id, lv) => (({ cmd: [0, 24, 26, 28, 30, 32], barracks: [24, 24, 26, 26, 28], hangar: [26, 28, 30], garage: [0, 26], wyard: [0, 22], mine: [0, 34, 36, 36], med: [0, 32, 40], refinery: [0, 58, 62], depot: [0, 56], quarters: [0, 46], armory: [0, 30, 32], power: [0, 34, 36], training: [0, 22, 24] })[id] || [])[lv] || 28;
const BASE_ENT = ['cmd', 'barracks', 'hangar', 'garage', 'wyard', 'mine', 'med', 'refinery', 'depot', 'quarters', 'armory', 'power', 'training'];
const OUTDOOR = ['mine', 'med', 'airship', 'garage', 'wyard', 'refinery', 'depot', 'quarters', 'training'];
const roomOf = id => [BASE_B.x + BLD[id].at[0], BASE_B.y + BLD[id].at[1]];
const WALL_STYLE = [null, 'palisade', 'scrap', 'fortress'];
const GATE_W = 92;
const ST1 = 900, ST2 = 780;
function wallPts() { const b = wallBox(); return [[b.x0, spurCliff(b.x0) + 34], [b.x0, b.y0], [b.x1, b.y0], [b.x1, spurCliff(b.x1) + 34]]; }
// V25: the two side trails come in through gates of their own, where they meet the side walls (the kill-zone wire
// already leaves a gap there). wallGate() lists all three gates; wallLineSegs() takes the list.
const gateY = () => (wallBox().y0 + 820) / 2;
const sideGates = () => { const b = wallBox(), y = gateY(); return [{ x: b.x0, y, w: GATE_W }, { x: b.x1, y, w: GATE_W }]; };
const wallGate = () => [{ x: 1000, y: wallBox().y0, w: GATE_W }, ...sideGates()];
const baseWallSegs = () => B_('walls') && wallBox() ? wallLineSegs(wallPts(), wallGate()) : [];
const perimBox = () => wallBox() || clearBox();
// V26: where the cross street ST2 starts in the west: at the kythite tipple once the deep mine is dug, else at the
// training ground's path (it moved west, see BLD.training), else short
const st2West = () => B_('mine') >= 3 ? KY_TRUCK[0] : B_('training') ? 530 : 650;
// V25: the dirt tracks from the side gates to the yard roads (base coordinates). At the full compound they meet the
// road round the inside of the wall; before that they run in, down to the cross street and along it to its end.
function gateTracks() {
  const wb = wallBox(); if (!B_('walls') || !wb) return [];
  const y = gateY();
  if (B_('cmd') >= 5) return [[[wb.x0 + 6, y], [wb.x0 + 104, y]], [[wb.x1 - 6, y], [wb.x1 - 104, y]]].map(t => bendPath(t, 30));
  const cb = clearBox(), wx = Math.max(cb.x0 + 60, st2West()), xe = B_('garage') ? GARAGE.x + 30 : B_('airship') ? 1410 : 1300;
  const xw = wb.x0 + (B_('training') ? 88 : 104), xr = B_('cmd') >= 4 ? wb.x1 - 60 : GARAGE.x + GARAGE.w / 2 + 25;   // V26: west, clear of the range's berm   // east: clear of the garage plot, built or not
  return [bendPath([[wb.x0 + 6, y], [xw, y], [xw, ST2], [wx - 8, ST2]], 34), bendPath([[wb.x1 - 6, y], [xr, y], [xr, ST2], [xe + 8, ST2]], 34)];
}
// a polyline with its corners rounded off by quadratic curves of about radius r
function bendPath(pts, r) {
  const out = [pts[0]];
  for (let i = 1; i < pts.length - 1; i++) {
    const [ax, ay] = pts[i - 1], [px, py] = pts[i], [bx, by] = pts[i + 1], La = hyp(px - ax, py - ay), Lb = hyp(bx - px, by - py), k = Math.min(r, La / 2, Lb / 2);
    const sx = px - (px - ax) / La * k, sy = py - (py - ay) / La * k, ex = px + (bx - px) / Lb * k, ey = py + (by - py) / Lb * k;
    for (let j = 0; j <= 6; j++) { const t = j / 6, u = 1 - t; out.push([u * u * sx + 2 * u * t * px + t * t * ex, u * u * sy + 2 * u * t * py + t * t * ey]); }
  }
  out.push(pts[pts.length - 1]); return out;
}
// ---------- V26: turrets on the wall ----------
// The user: "the turrets clip everywhere, maybe place them on the walls?", and picked a platform in the wall: a wider,
// raised section of the same wall, which runs straight through under it, with the gun on top. Once there is a wall
// every turret slot is on its line, clear of the gates and the towers, and the towers stand in the line too. Before
// that the turrets stand inside the yard, clear of buildings, roads and props (the rest of turretSpots).
// Each spot: x, y on the wall line and a, the wall's direction turned so the outside is on its left (local -y).
const onWall = () => !!(B_('walls') && wallBox());
function wallTurretSpots() {
  const b = wallBox(), gy = gateY(), mid = (b.x0 + 1000) / 2, midE = (b.x1 + 1000) / 2;
  const N = x => ({ x, y: b.y0, a: 0 }), Wt = y => ({ x: b.x0, y, a: -Math.PI / 2 }), Et = y => ({ x: b.x1, y, a: Math.PI / 2 });
  return [N(860), N(1140), N(b.x0 + 80), N(b.x1 - 76), Wt(Math.min(gy + 140, spurCliff(b.x0) - 26)), Et(Math.max(b.y0 + 56, gy - 100)), N(mid - 60), N(midE + 60)];
}
const turretPlats = () => onWall() ? wallTurretSpots().slice(0, [0, 2, 4, 6, 8][B_('defense')]) : [];
function towerPlats() {
  const b = wallBox(); if (!b) return [];
  return wallTowers().map(([x, y]) => ({ x, y, a: y !== b.y0 && x === b.x0 ? -Math.PI / 2 : y !== b.y0 && x === b.x1 ? Math.PI / 2 : 0, tower: true }));
}
// the platform: a raised deck in the wall's own material, the outer edge built up as a parapet, a gun ring in the
// middle (scorched and strewn with wreckage once its gun is gone)
function drawWallPlat(p, style, dead) {
  const big = p.tower, L = big ? 58 : 50, D = big ? 44 : 34, h = D / 2, l = L / 2;
  ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a || 0);
  ctx.fillStyle = 'rgba(0,0,0,.36)'; ctx.fillRect(-l + 4, -h + 5, L, D);
  if (style === 'palisade') {
    ctx.fillStyle = '#3f3324'; ctx.fillRect(-l, -h, L, D);
    for (let x = -l + 2, k = 0; x < l - 2; x += 5, k++) { ctx.fillStyle = k % 2 ? '#6b5537' : '#5e4a30'; ctx.fillRect(x, -h + 4, 4.4, D - 7); }
    ctx.fillStyle = 'rgba(255,240,200,.07)'; ctx.fillRect(-l + 2, -h + 4, L - 4, 2);
    for (let x = -l + 4; x < l - 1; x += 6.4) { ctx.fillStyle = '#5e4a30'; ctx.beginPath(); ctx.arc(x, -h + 2, 3, 0, TAU); ctx.fill(); ctx.fillStyle = '#8a7150'; ctx.beginPath(); ctx.moveTo(x - 2.2, -h + 1); ctx.lineTo(x, -h - 5); ctx.lineTo(x + 2.2, -h + 1); ctx.fill(); }
    for (const [x, y] of [[-l + 3, h - 3], [l - 3, h - 3]]) { ctx.fillStyle = '#3a2e1e'; ctx.beginPath(); ctx.arc(x, y, 3.6, 0, TAU); ctx.fill(); ctx.fillStyle = '#8a7150'; ctx.beginPath(); ctx.arc(x, y, 2, 0, TAU); ctx.fill(); }
  } else if (style === 'scrap') {
    ctx.fillStyle = '#4c4f48'; ctx.fillRect(-l, -h, L, D);
    for (let x = -l, k = 0; x < l; x += 12.5, k++) { ctx.fillStyle = k % 2 ? '#5d6057' : '#555850'; ctx.fillRect(x + 0.5, -h + 6, 11.5, D - 9); }
    ctx.fillStyle = 'rgba(120,70,30,.35)'; ctx.fillRect(-l + 6, -h + 10, 6, 4); ctx.fillRect(l - 14, h - 9, 7, 3);
    ctx.fillStyle = '#3c3e38'; ctx.fillRect(-l, -h, L, 6); ctx.fillStyle = 'rgba(255,255,255,.1)'; ctx.fillRect(-l, -h, L, 1.5);
    ctx.fillStyle = 'rgba(200,200,190,.35)'; for (let x = -l + 3; x < l; x += 6) { ctx.fillRect(x, -h + 7.5, 1, 1); ctx.fillRect(x, h - 4.5, 1, 1); }
    hazard(ctx, -l, h - 3, L, 3);
  } else {
    ctx.fillStyle = '#625f57'; ctx.fillRect(-l, -h, L, D);
    ctx.fillStyle = '#76736a'; ctx.fillRect(-l + 2, -h + 7, L - 4, D - 10);
    ctx.strokeStyle = 'rgba(0,0,0,.22)'; ctx.lineWidth = 1; for (let x = -l + 14; x < l - 4; x += 14) { ctx.beginPath(); ctx.moveTo(x, -h + 7); ctx.lineTo(x, h - 3); ctx.stroke(); }
    ctx.fillStyle = '#87847a'; ctx.fillRect(-l, -h - 3, L, 5); ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.fillRect(-l, -h - 3, L, 1.5);   // V27: a smooth parapet, no merlons
    ctx.fillStyle = '#4a4c45'; for (const sx of [-1, 1]) { ctx.fillRect(sx * l - (sx > 0 ? 5 : 0), -h, 5, D); }
    ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.fillRect(-l, h - 3, L, 3);
  }
  ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.beginPath(); ctx.arc(0, 1, big ? 20 : 14, 0, TAU); ctx.fill();
  ctx.strokeStyle = 'rgba(220,178,78,.4)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(0, 1, big ? 20 : 14, 0, TAU); ctx.stroke();
  if (dead) {
    const gr = ctx.createRadialGradient(0, 0, 0, 0, 0, 18); gr.addColorStop(0, 'rgba(8,7,5,.75)'); gr.addColorStop(1, 'rgba(8,7,5,0)'); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(0, 0, 18, 0, TAU); ctx.fill();
    const rnd = mulberry32((p.x * 3 + p.y) | 0); ctx.fillStyle = '#2b2c28'; for (let i = 0; i < 7; i++) { ctx.save(); ctx.translate((rnd() - 0.5) * 22, (rnd() - 0.5) * 16); ctx.rotate(rnd() * 3); ctx.fillRect(-3, -1, 5 + rnd() * 4, 2); ctx.restore(); }
  }
  ctx.restore();
}
// in the missions the platforms are drawn with the wall itself, after the last of its standing segments, so they sit on
// top of the whole wall and under the guns (the turrets are added after the wall); not on a segment that is down
const BT26_drawWall0 = drawWall;
drawWall = function (e, dead) {
  if (e.ring && e.ring.baseWall) drawBaseWallSeg(e, dead); else BT26_drawWall0(e, dead);
  const rg = e.ring; if (dead || !rg || !rg.plats) return;
  let last = null; for (let i = rg.segs.length - 1; i >= 0; i--) if (!rg.segs[i].dead && !rg.segs[i].buried) { last = rg.segs[i]; break; }
  if (e !== last) return;
  for (const p of rg.plats) if (!(p.seg && p.seg.dead)) drawWallPlat(p, e.style, p.ent && p.ent.dead);
};
// the HQ picture: the wall, its platforms, then the guns on them
function drawBaseDefencesStatic() {
  const wall = onWall(), st = WALL_STYLE[B_('walls')];
  if (wall) { const K = WALL_KIT[st]; for (const sg of wallLineSegs(wallPts(), wallGate())) drawBaseWallSeg(Object.assign({}, sg, { style: st, th: K.th, team: 'p', hp: 1, maxHp: 1 })); for (const p of [...turretPlats(), ...towerPlats()]) drawWallPlat(p, st, false); }
  for (const [tx, ty] of turretRing()) drawTurret({ x: tx, y: ty, aim: Math.atan2(ty - 900, tx - 1000) }, false);
  for (const [tx, ty] of wallTowers()) drawTurret({ x: tx, y: ty, aim: Math.atan2(ty - 900, tx - 1000), tower: true }, false);
}
function turretSpots() {
  if (onWall()) return wallTurretSpots().map(t => [t.x, t.y]);
  const b = perimBox(), ins = wallBox() ? 48 : 34, yN = b.y0 + ins;
  const side = x => b.y0 + (spurCliff(x) - b.y0) * 0.42;
  return [[880, yN + 12], [1120, yN + 12], [b.x0 + ins, yN], [b.x1 - ins + 12, yN], ...sideTurrets(b, ins, side), [928, 1072], [1078, 1090]];   // V26: NE a step east of the garage, the entrance pair clear of the path
}
// V25: the side turrets stood right where the side gates now are. With a wall box they move off the gate track: the
// west one below it, the east one above it from the scrap-wall level on (at level 3 there is no room above, next to
// the corner turret, so it goes below, between the track and the fuel point)
function sideTurrets(b, ins, side) {
  if (!wallBox()) return [[b.x0 + ins, side(b.x0 + ins)], [b.x1 - ins, side(b.x1 - ins)]];
  const gy = gateY(), xw = b.x0 + ins;
  return [[xw, Math.min(gy + 170, ST2 + 5, spurCliff(xw) - 70)], B_('cmd') >= 4 ? [b.x1 - ins, gy - 74] : [b.x1 - 36, Math.min(gy + 135, spurCliff(b.x1 - 36) - 70)]];
}
const turretRing = () => turretSpots().slice(0, [0, 2, 4, 6, 8][B_('defense')]);
function wallTowers() {
  const w = B_('walls'); if (w < 2 || !wallBox()) return [];
  // V26: in the wall line itself: either side of the main gate, on the two corners, beside each side gate
  const b = wallBox(), y = b.y0, out = [[1000 - 66, y], [1000 + 66, y], [b.x0, y], [b.x1, y], [b.x0, gateY() - 80], [b.x1, gateY() + 80]];
  if (w >= 3) out.push([(b.x0 + 1000) / 2 + 40, y], [(b.x1 + 1000) / 2 - 40, y]);
  return out;
}
// squads take cover by the turrets (V26: on the wall, at the foot of its platform), and either side of the entrance
function baseCovers() {
  if (B_('defense') < 2) return [];
  const tc = onWall() ? turretPlats().map(t => ({ x: t.x - Math.sin(t.a) * 44, y: t.y + Math.cos(t.a) * 44, r: 34 })) : turretRing().map(([x, y]) => ({ x, y, r: 34 }));
  return [...tc, { x: 928, y: 1036, r: 38 }, { x: 1074, y: 1064, r: 38 }];
}
// ---------- where the walkers, vehicles and Ponies sleep ----------
// V25: the Mech hangar is a square cave (SPUR_CAVES.hangarSq) with a blast door on its west wall onto the motor pool.
// V26: the bays stand side by side against the north wall, facing south (the user: "move spots 1 and 2 to the north of
// the room"), so the tunnels to the power plant (middle of the east wall) and the machine shop (south-east corner) are
// clear. A walker steps south out of its bay and walks west along its own lane to the blast door; a third bay at the
// west end of the north wall is only used when all three walkers sleep in the cave. Parked walkers are solid, so the
// one you take out never has to walk through another.
// Once the walker depot is built in the north yard (V20), Old Mule sleeps there and the deck holds the Jackrabbit and the Hussard.
// The vehicles have the two bays along the back wall of the Hangar outside, and the Ponies their room in its south-east corner.
const GARAGE = { x: 1575, y: 640, w: 200, h: 190 };
const GARAGE_BAYS = [[-48, -48], [48, -48]], PONY_SPOTS = [[46, 64], [76, 64]];
const DEPOT = { x: 1570, y: 494, w: 210, h: 88 }, DEPOT_BAY = { x: 1606, y: 494 };   // east end lined up with the Hangar below it
const muleOut = () => B_('wyard') >= 1;
const ownsWalker = id => !!(SAVE && SAVE.walkers && SAVE.walkers[id] && SAVE.walkers[id].owned);
const caveWalkers = () => ['mule', 'jackrabbit', 'hussard'].filter(id => ownsWalker(id) && !(id === 'mule' && muleOut()));
const twoWalkers = () => caveWalkers().length >= 2;
const MECH_HALL = { x: 1355, y: 1285, hw: 115, hh: 115, door: 1240 };
const hangarBayN = () => Math.max(2, Math.min(3, caveWalkers().length));
// [x, y, facing, lane y]: two bays, or three when all three walkers are home (bay 3 at the west end, nearest the door)
const HANGAR_BAYS2 = [[1322, 1222, Math.PI / 2, 1290], [1412, 1222, Math.PI / 2, 1320]];
const HANGAR_BAYS3 = [[1356, 1222, Math.PI / 2, 1298], [1433, 1222, Math.PI / 2, 1326], [1279, 1222, Math.PI / 2, 1272]];
const hangarBays = () => hangarBayN() >= 3 ? HANGAR_BAYS3 : HANGAR_BAYS2;
function walkerBay(model) {
  if (model === 'mule' && muleOut()) return { x: DEPOT_BAY.x, y: DEPOT_BAY.y, face: Math.PI };
  const cw = caveWalkers(), b = hangarBays()[Math.min(2, Math.max(0, cw.indexOf(model)))];
  return { x: b[0], y: b[1], face: b[2] };
}
function vehicleBay(model) { const b = GARAGE_BAYS[model === 'gun' ? 1 : 0]; return { x: GARAGE.x + b[0], y: GARAGE.y + b[1] }; }
// draw what is parked at one place ('garage' or 'cave'): everything we own that is not out on this mission
function drawParked(where) {
  if (!founded()) return;
  fleetInit();
  const inMission = ctx === worldCtx, out = inMission && G && G.mech && !G.mech.absent ? G.mech.model : null, outP = inMission && G ? G.squads.filter(s => s.pony).map(s => s.key) : [];
  const outV = inMission && G ? G.squads.filter(s => s.veh).map(s => s.model) : [], k = inMission ? 1 : 1.2;
  if (where === 'cave' || where === 'depot') {
    for (const id of where === 'cave' ? caveWalkers() : muleOut() && ownsWalker('mule') ? ['mule'] : []) {
      if (id === out) continue;
      const p = walkerBay(id), f = p.face, m = { x: 0, y: 0, face: f, aim: f, legT: 0, moving: false, spin: 0, heat: 0, downed: false, model: id };
      ctx.save(); ctx.translate(p.x, p.y); ctx.scale(k, k); drawMech(m, false); ctx.restore();
    }
    return;
  }
  if (!B_('garage')) return;
  for (const id of ['apc', 'gun']) {
    if (!SAVE.vehicles[id] || !SAVE.vehicles[id].owned || outV.includes(id)) continue;
    const p = vehicleBay(id); ctx.save(); ctx.translate(p.x, p.y); drawVehicle({ model: id, face: Math.PI / 2, aim: Math.PI / 2, t1: Math.PI / 2, t2: Math.PI / 2 }, false); ctx.restore();
  }
  SAVE.ponies.forEach((p, i) => { if (outP.includes(p.key)) return; const [dx, dy] = PONY_SPOTS[i % 2]; ctx.save(); ctx.translate(GARAGE.x + dx, GARAGE.y + dy); ctx.scale(k, k); drawPony({ face: Math.PI / 2, aim: Math.PI / 2, walk: 0, squad: { color: p.key === 'PONY2' ? '#9db4c4' : '#d8b25a' } }, false); ctx.restore(); });
}
// the Hangar's walls, as collision circles: the south wall has the big door and the Pony room door in it
function garageWalls() {
  const { x, y, w, h } = GARAGE, x0 = x - w / 2, x1 = x + w / 2, y0 = y - h / 2, y1 = y + h / 2, out = [];
  const run = (ax, ay, bx, by) => { const L = hyp(bx - ax, by - ay), n = Math.max(1, Math.round(L / 14)); for (let i = 0; i <= n; i++) out.push([ax + (bx - ax) * i / n, ay + (by - ay) * i / n, 8]); };
  run(x0, y0, x1, y0); run(x0, y0, x0, y1); run(x1, y0, x1, y1);
  run(x0, y1, x - 82, y1); run(x + 22, y1, x + 40, y1); run(x + 88, y1, x1, y1);   // big door x-82..x+22, Pony door x+40..x+88
  run(x + 30, y + 26, x1, y + 26); run(x + 30, y + 26, x + 30, y1);             // the Pony room's inner walls
  return out;
}
// the walker depot's walls, as collision circles: the whole west end is the door
function depotWalls() {
  const { x, y, w, h } = DEPOT, x0 = x - w / 2, x1 = x + w / 2, y0 = y - h / 2, y1 = y + h / 2, out = [];
  const run = (ax, ay, bx, by) => { const L = hyp(bx - ax, by - ay), n = Math.max(1, Math.round(L / 14)); for (let i = 0; i <= n; i++) out.push([ax + (bx - ax) * i / n, ay + (by - ay) * i / n, 8]); };
  run(x0 + 6, y0, x1, y0); run(x1, y0, x1, y1); run(x0 + 6, y1, x1, y1);
  out.push([x0 + 4, y0 + 4, 9], [x0 + 4, y1 - 4, 9]);   // the door posts
  return out;
}
// the pad sits against the east side of the main road, between the north yard and the foot of the cliff
const padRect = () => B_('pad') >= 2 ? { x: 1032, y: 858, w: 296, h: 170 } : { x: 1032, y: 858, w: 176, h: 170 };
function padLanders() { return B_('pad') >= 2 ? [[1124, 940, 0], [1260, 940, 0]] : [[1134, 942, -0.12]]; }
function baseParts() { const p = ['entrance', 'hall', 'hangarSq', 'barracks', 'cmd']; if (B_('hangar') >= 2) p.push('shopSq'); if (B_('barracks') >= 3) p.push('dorm'); if (B_('mine') >= 3) p.push('mine'); if (B_('armory')) p.push('armory'); if (B_('armory') >= 2) p.push('range'); if (B_('power')) p.push('power'); if (B_('power') >= 2) p.push('vent'); return p; }
// static outdoor pieces with their collision circles
function baseDecor() {
  const out = [], b = B_('barracks');
  if (b >= 1) out.push({ k: 'tent', x: 866, y: 1038, w: 46, h: 30, obst: [[866, 1038, 22]] }, { k: 'tent', x: 884, y: 988, w: 46, h: 30, obst: [[884, 988, 22]] });
  if (b >= 2) out.push({ k: 'hut', x: 720, y: 840, w: 130, h: 38, obst: [[675, 840, 20], [720, 840, 20], [765, 840, 20]] });
  if (b >= 4) out.push({ k: 'hut', x: 720, y: 720, w: 130, h: 38, obst: [[675, 720, 20], [720, 720, 20], [765, 720, 20]] });
  if (B_('airship')) {
    out.push({ k: 'airhangar', x: 1280, y: 600, w: 170, h: 80, obst: [[1220, 600, 38], [1280, 600, 38], [1340, 600, 38]] });
    out.push({ k: 'fueltruck', x: 1442, y: 640, w: 20, h: 58, obst: [[1442, 628, 12], [1442, 652, 12]] });
    for (let i = 0; i < B_('airship'); i++) { const [x, y] = [[1230, 702], [1360, 702]][i]; out.push({ k: 'tilt', x, y, w: 70, h: 70, obst: [[x, y, 24]] }); }
  }
  if (B_('mine') >= 3) out.push({ k: 'mineyard', x: 372, y: 828, w: 40, h: 34, obst: [[372, 828, 18], [298, 862, 13]] });
  if (founded()) out.push(...yardProps());
  return out;
}
const baseLamps = () => [[1000, 1226, 70], [880, 1292, 62], [1120, 1292, 62], [1300, 1232, 66], [1414, 1232, 60], [1300, 1342, 62], [1414, 1342, 60], [1222, 1285, 34], [655, 1272, 62], [655, 1342, 50], [772, 1294, 30], [1000, 1460, 56], [1000, 1392, 30],
  ...(B_('hangar') >= 2 ? [[1532, 1478, 52]] : []), ...(B_('barracks') >= 3 ? [[600, 1455, 50]] : []), ...(B_('mine') >= 3 ? [[172, 1168, 86], [98, 1318, 44], [262, 1006, 26], [326, 896, 36]] : []), ...(B_('garage') ? [[1575, 610, 90]] : []), ...(B_('wyard') ? [[1588, 494, 78], [1432, 494, 40]] : []),
  ...(B_('armory') ? [[400, 1215, 64], [520, 1244, 26]] : []), ...(B_('armory') >= 2 ? [[364, 1380, 24], [314, 1470, 40], [366, 1484, 40]] : []), ...(B_('power') ? [[1640, 1210, 72], [1505, 1262, 28]] : []), ...(B_('power') >= 2 ? [[1684, 1350, 24]] : [])];
function baseSpec() {
  const cb = clearBox(), obst = [], block = [], solid = [];
  for (const [x, y] of padLanders()) solid.push([x, y, 52]);
  for (const [x, y] of hangarBays()) solid.push([x, y, 26]);   // V25: no path node in a walker bay
  for (const d of baseDecor()) for (const [x, y, r] of d.obst) { solid.push([x, y, r + 4]); if (PROP_DECOR.has(d.k)) continue; obst.push([x, y, r]); if (d.k !== 'tent') block.push([x, y, r * 0.8]); }
  if (B_('garage')) for (const [x, y, r] of garageWalls()) { obst.push([x, y, r]); block.push([x, y, r * 0.8]); solid.push([x, y, r + 6]); }
  if (B_('wyard')) for (const [x, y, r] of depotWalls()) { obst.push([x, y, r]); block.push([x, y, r * 0.8]); solid.push([x, y, r + 6]); }
  for (const id of ['mine', 'med', 'refinery', 'depot', 'quarters', 'training']) if (B_(id)) { const [dx, dy] = bldCore(id); solid.push([BASE_B.x + dx, BASE_B.y + dy, bldRadius(id, B_(id)) + 6]); }
  // V22: the lived-in yard (p_yard.js): small buildings, crew corners and clutter, with their collision circles
  if (founded()) for (const d of yardExtra()) for (const [x, y, r] of d.obst || []) { solid.push([x, y, r + 4]); obst.push([x, y, r]); if (!d.soft) block.push([x, y, r * 0.8]); }
  return spurSpec({ seed: 2207, dev: true, parts: baseParts(), wallSegs: baseWallSegs(), solid, treeN: 300, brushN: 50,
    clear: [], obst, block, covers: baseCovers(), lamps: baseLamps(),
    noTree: (x, y, r) => x > cb.x0 - r - 18 && x < cb.x1 + r + 18 && y > cb.y0 - r - 18,
    trails: B_('walls') && wallBox() ? (() => { const b = wallBox(), y = gateY(); return [[[1000, b.y0 - 6], [990, 240], [1004, -20]], [[b.x0 - 6, y], [b.x0 - 120, y - 40], [-20, y - 150]], [[b.x1 + 6, y], [b.x1 + 120, y - 40], [2020, y - 150]]]; })()
      : [[[1000, cb.y0 + 12], [990, 240], [1004, -20]], [[cb.x0 + 12, (cb.y0 + 900) / 2], [300, 420], [-20, 300]], [[cb.x1 - 12, (cb.y0 + 900) / 2], [1700, 420], [2020, 320]]],
    brushF: [[90, 200, 46], [1910, 200, 44], [600, 110, 46], [1400, 120, 44], [1000, 50, 40]],
    paint: g => paintBase(g) });
}
// ---------- painting the bay ----------
function pathLine(g, pts, w, col, edge) {
  g.lineCap = 'round'; g.lineJoin = 'round';
  g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y));
  if (edge) { g.strokeStyle = edge; g.lineWidth = w + 6; g.stroke(); }
  g.strokeStyle = col; g.lineWidth = w; g.stroke();
}
function wobble(pts, amp, seed) {
  const rnd = mulberry32(seed || 5), out = [];
  for (let k = 0; k < pts.length - 1; k++) { const [ax, ay] = pts[k], [bx, by] = pts[k + 1], n = Math.max(2, Math.round(hyp(bx - ax, by - ay) / 18)); for (let i = 0; i < n; i++) { const t = i / n, nx = -(by - ay), ny = bx - ax, L = hyp(nx, ny) || 1, o = (rnd() - 0.5) * amp * (i && k + i ? 1 : 0); out.push([ax + (bx - ax) * t + nx / L * o, ay + (by - ay) * t + ny / L * o]); } }
  out.push(pts[pts.length - 1]); return out;
}
function road(g, pts, w, paved) {
  pathLine(g, pts, w, paved ? '#55554d' : '#5a5040', 'rgba(40,36,28,.55)');
  if (paved) { g.save(); g.setLineDash([14, 12]); pathLine(g, pts, 2, 'rgba(220,206,160,.35)'); g.restore(); }
  else { g.save(); g.globalAlpha = 0.35; for (const o of [-w * 0.26, w * 0.26]) { g.beginPath(); pts.forEach(([x, y], i) => { const [nx, ny] = i < pts.length - 1 ? [pts[i + 1][1] - y, x - pts[i + 1][0]] : [y - pts[i - 1][1], pts[i - 1][0] - x]; const L = hyp(nx, ny) || 1; i ? g.lineTo(x + nx / L * o, y + ny / L * o) : g.moveTo(x + nx / L * o, y + ny / L * o); }); g.strokeStyle = '#3a3226'; g.lineWidth = 3; g.stroke(); } g.restore(); }
}
const footpath = (g, pts, seed) => pathLine(g, wobble(pts, 7, seed), 6, 'rgba(92,80,58,.85)', 'rgba(40,34,24,.35)');
function sandbagNest(g, x, y, r, open) {
  const n = Math.round(TAU * r / 11);
  for (let i = 0; i < n; i++) {
    const a = i / n * TAU; if (open !== undefined && Math.abs(angDiff(a, open)) < 0.75) continue;
    g.save(); g.translate(x + Math.cos(a) * r, y + Math.sin(a) * r); g.rotate(a + Math.PI / 2);
    g.fillStyle = 'rgba(0,0,0,.32)'; rrect(g, -4.5, -2, 12, 7, 3); g.fill(); g.fillStyle = i % 2 ? '#8a7853' : '#76664a'; rrect(g, -6, -3.5, 12, 7, 3); g.fill(); g.restore();
  }
}
function sandbagLine(g, ax, ay, bx, by, rows) {
  const L = hyp(bx - ax, by - ay), a = Math.atan2(by - ay, bx - ax), n = Math.round(L / 11);
  for (let r = 0; r < (rows || 2); r++) for (let i = 0; i <= n - r; i++) {
    const t = (i + r * 0.5) / n, x = ax + (bx - ax) * t + Math.sin(a) * r * 7, y = ay + (by - ay) * t - Math.cos(a) * r * 7;
    g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = 'rgba(0,0,0,.3)'; rrect(g, -4.5, -2, 12, 7, 3); g.fill(); g.fillStyle = (i + r) % 2 ? '#8a7853' : '#76664a'; rrect(g, -6, -3.5, 12, 7, 3); g.fill(); g.restore();
  }
}
function paintBase(g) {
  const B = BASE_B, cb = clearBox(), wb = wallBox(), walls = B_('walls') && wb, top = walls ? wb.y0 - 4 : cb.y0 + 20, cmd = B_('cmd');
  // the cleared bay: packed earth with a soft edge into the jungle
  // ...but only down to the foot of the cliff: the mountain stays bare rock and the entrance stays a hole in it
  g.save(); g.beginPath(); g.moveTo(-20, -20); g.lineTo(MAP_W + 20, -20); for (let x = MAP_W + 20; x >= -20; x -= 10) g.lineTo(x, spurCliff(x) - 1); g.closePath(); g.clip();
  for (let k = 3; k >= 0; k--) { g.fillStyle = `rgba(54,48,36,${[0.92, 0.5, 0.28, 0.14][k]})`; rrect(g, cb.x0 - k * 14, cb.y0 - k * 14, cb.x1 - cb.x0 + k * 28, 1230 - cb.y0 + k * 14, 50 + k * 14); g.fill(); }
  const rnd = mulberry32(2207);
  for (let i = 0; i < (cb.x1 - cb.x0) * (1150 - cb.y0) / 260; i++) { const x = cb.x0 + rnd() * (cb.x1 - cb.x0), y = cb.y0 + rnd() * (1150 - cb.y0); g.fillStyle = rnd() < 0.5 ? 'rgba(98,86,62,.35)' : 'rgba(24,20,15,.32)'; g.fillRect(x, y, 1.5 + rnd() * 2, 1.5 + rnd() * 2); }
  for (let i = 0; i < 70; i++) { const x = cb.x0 + rnd() * (cb.x1 - cb.x0), y = cb.y0 + rnd() * (1080 - cb.y0); g.fillStyle = 'rgba(40,52,34,.35)'; g.beginPath(); g.ellipse(x, y, 8 + rnd() * 18, 5 + rnd() * 10, rnd() * 3, 0, TAU); g.fill(); }
  // scree and shadow along the foot of the cliff
  g.strokeStyle = 'rgba(12,11,8,.3)'; g.lineWidth = 30; g.beginPath(); for (let x = cb.x0 - 60; x <= cb.x1 + 60; x += 12) x > cb.x0 - 60 ? g.lineTo(x, spurCliff(x) - 4) : g.moveTo(x, spurCliff(x) - 4); g.stroke();
  for (let i = 0; i < 90; i++) { const x = cb.x0 + rnd() * (cb.x1 - cb.x0); if (Math.abs(x - 1000) < 80) continue; const y = spurCliff(x) - 3 - rnd() * rnd() * 22; g.fillStyle = rnd() < 0.5 ? '#4a4943' : '#3a3833'; g.beginPath(); g.ellipse(x, y, 1.5 + rnd() * 3.5, 1 + rnd() * 2.5, rnd() * 3, 0, TAU); g.fill(); }
  g.restore();
  // roads: the main road from the gate to the mountain, then the cross streets
  const paved = cmd >= 3, x0 = cb.x0 + 60, x1 = cb.x1 - 60;
  const tracks = gateTracks(); for (const t of tracks) road(g, t, 18, false);   // V25: in from the side gates
  // the road round the inside of the wall: down both sides to the cross street (V22: it used to run on into the rock), then in to meet it
  if (walls && cmd >= 5) { const xw = st2West(), xe = B_('garage') ? GARAGE.x + 30 : B_('airship') ? 1410 : 1300;
    road(g, [[xw, ST2], [wb.x0 + 104, ST2], [wb.x0 + 104, wb.y0 + 104], [wb.x1 - 104, wb.y0 + 104], [wb.x1 - 104, ST2], [xe, ST2]], 16, false); }
  // V24: a link from the cross street down to the refinery road, between the pad and the refinery (the user drew it in)
  const LINK_X = 1380; if (B_('refinery') && cmd >= 3) road(g, [[LINK_X, ST2], [LINK_X, 952]], 26, paved);
  road(g, [[Math.max(x0, B_('depot') ? 632 : 775), ST1], [1000, ST1]], 32, paved);
  const PR = padRect();
  if (B_('refinery')) road(g, [[PR.x + PR.w - 8, 952], [1560, 952]], 26, paved);
  if (B_('mine') >= 3) road(g, [[KY_TRUCK[0], ST2], [KY_TRUCK[0], KY_TRUCK[1] + 28]], 24, paved);
  if (cmd >= 3) road(g, [[Math.max(x0, st2West()), ST2], [B_('garage') ? GARAGE.x + 30 : B_('airship') ? 1410 : 1300, ST2]], 30, paved);
  if (B_('garage')) { g.fillStyle = paved ? '#55554d' : '#5a5040'; g.fillRect(GARAGE.x - 84, GARAGE.y + GARAGE.h / 2, 108, ST2 - GARAGE.y - GARAGE.h / 2); }
  if (B_('wyard')) paintDepotApron(g);
  // V24: short spurs are plain fills laid after the streets, so no road edge cuts across the junction (it used to leave a rounded patch)
  { const sf = paved ? '#55554d' : '#5a5040'; g.fillStyle = sf;
    if (B_('med')) g.fillRect(870 - 9, 880, 18, ST1 - 884);
    if (B_('airship')) { g.fillRect(1200, 655, 190, 30); if (cmd >= 3) g.fillRect(1295 - 14, 684, 28, ST2 - 684); }
    if (B_('refinery') && cmd >= 3) g.fillRect(LINK_X - 13, ST2, 26, 952 - ST2); }
  road(g, [[1000, Math.min(top, cb.y0 + 12) - 120], [1000, 1110]], 50, paved);
  // V25: where a gate track meets its street, fill the mouth again so the street's edge does not cut across it
  for (const t of tracks) { const [ex, ey] = t[t.length - 1], [px, py] = t[t.length - 2], L = hyp(ex - px, ey - py) || 1, ux = (ex - px) / L, uy = (ey - py) / L, k = cmd >= 5 ? 6 : 13; pathLine(g, [[ex - ux * (k + 12), ey - uy * (k + 12)], [ex - ux * (k - 3), ey - uy * (k - 3)]], 18, '#5a5040'); }
  { const m = SPUR_CAVES.entrance.tubes[0], mo = spurMouth(m); g.fillStyle = paved ? '#55554d' : '#5a5040'; g.fillRect(1000 - 50, 1080, 100, (mo ? mo.y : 1120) - 1072); }
  // footpaths between the tents, huts and doors
  if (B_('barracks') >= 1) { footpath(g, [[889, 1036], [940, 1034], [975, 1040]], 11); footpath(g, [[906, 988], [975, 985]], 12); footpath(g, [[866, 1021], [884, 1004]], 13); }
  if (B_('barracks') >= 2) footpath(g, [[720, 860], [720, ST1 - 16]], 14);
  if (B_('barracks') >= 4) footpath(g, [[720, 740], [720, ST2 - 15]], 15);
  if (B_('med')) footpath(g, [[925, 840], [975, 860]], 16);
  if (B_('mine')) footpath(g, [[700, 915], [700, ST1 + 16]], 17);
  footpath(g, [[976, 1100], [912, 1108], [880, 1124], [870, 1158]], 18);
  if (walls && cmd < 5 && !B_('training')) footpath(g, [[975, wb.y0 + 104], [wb.x0 + 104, wb.y0 + 104], [wb.x0 + 104, (B_('walls') ? gateY() : ST1 - 30) - 6]], 19);   // V25: it ends on the west gate track
  // V26: the range moved west and the crew quarters took its place (the lanes used to fire west across the yard at the
  // mess): the range hut's path runs down to the cross street, the mess's path out east to the main road
  if (B_('training')) footpath(g, [[560, 636], [558, 690], [558, 730], [560, ST2 - 14]], 21);
  if (cmd >= 2) footpath(g, [[1025, 822], [1052, 826]], 22);
  if (B_('quarters')) footpath(g, [[830, 606], [900, 600], [975, 606]], 20);
  // dropship pad
  const pl = B_('pad'), pw = PR.w, px = PR.x, py = PR.y, ph = PR.h;
  g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(px + 4, py + 5, pw, ph);
  g.fillStyle = pl === 0 ? '#4a4232' : '#3c3e36'; g.fillRect(px, py, pw, ph);
  if (pl > 0) { g.fillStyle = 'rgba(0,0,0,.35)'; for (let y = py + 6; y < py + ph; y += 8) for (let x = px + 6; x < px + pw - 4; x += 10) g.fillRect(x, y, 3, 2); hazard(g, px, py, pw, 5); }
  else { g.fillStyle = '#c87430'; for (const [x, y] of [[px, py], [px + pw, py], [px, py + ph], [px + pw, py + ph]]) { g.beginPath(); g.arc(x, y, 3, 0, TAU); g.fill(); } }
  g.fillStyle = 'rgba(220,178,78,.4)'; g.font = '16px "Saira Stencil One", Impact, sans-serif'; g.textAlign = pl >= 2 ? 'center' : 'left'; g.fillText('MAIN PAD', pl >= 2 ? px + pw / 2 : px + 8, py + ph - 6);
  for (const [x, y, a] of padLanders()) prop(g, 'lander', x, y, { a });
  // trucks parked at the rigs, the refinery and the depot
  const parkT = (id, dx, dy, a, tk) => { if (!B_(id)) return; const [cx0, cy0] = bldCore(id); prop(g, 'truck', B.x + cx0 + dx, B.y + cy0 + dy, { a, tk }); };
  parkT('mine', 4, 66, Math.PI, 'tank'); parkT('refinery', 14, 54, Math.PI, 'tank'); parkT('depot', 104, -8, 0, 'box');   // V24: clear of the rig pads and backed onto the dock, not the roof
  // inside the mountain
  const [cx, cy] = roomOf('cmd'), [bx, by] = roomOf('barracks');
  paintMotorPool(g, B_('motor'));
  paintNewCaves(g);
  paintMechHall(g);   // V25: the square Mech hangar's deck, bays and lanes
  if (cmd >= 2) { g.fillStyle = '#45443d'; g.beginPath(); g.arc(cx, cy, 58, 0, TAU); g.fill(); g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 1; for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(cx + k * 22, cy - 52); g.lineTo(cx + k * 22, cy + 52); g.stroke(); } }
  if (B_('barracks') >= 2) { g.fillStyle = '#3d3b34'; g.beginPath(); g.arc(bx, by, 76, 0, TAU); g.fill(); }
  if (B_('hangar') >= 2) paintMachineShop(g);   // V26
  if (B_('mine') >= 3) paintKythiteMine(g);
  // tents, huts, the air wing
  const s0 = ctx; ctx = g;
  for (const d of baseDecor()) {
    if (d.k === 'tent') canvasTent(d.x, d.y, d.w, d.h, '#5f5f48');
    else if (d.k === 'hut') { quonset(d.x, d.y, d.w, d.h, '#5c5f55'); ctx.fillStyle = '#2b2c28'; ctx.fillRect(d.x - 6, d.y + d.h / 2 - 2, 12, 4); }
    else if (d.k === 'airhangar') { quonset(d.x, d.y, d.w, d.h, '#5a5d55'); ctx.fillStyle = '#1d1e1b'; ctx.fillRect(d.x - 40, d.y + d.h / 2 - 3, 80, 5); stencilAt('AIR WING', d.x, d.y + 5, 14, 'rgba(220,178,78,.5)'); }
    else if (d.k === 'fueltruck') prop(g, 'truck', d.x, d.y, { a: Math.PI / 2, tk: 'fuel' });
    else if (d.k === 'tilt') prop(g, 'airship', d.x, d.y + 2, { a: -Math.PI / 2 });
    else if (!propDecor(g, d)) drawProp(d);
  }
  if (founded()) paintYardExtra(g);   // V22: p_yard.js
  if (founded()) paintQueuedWork(g);   // V23: tonight's building work on empty plots and the parts of the base that are not objects
  if (B_('airship')) for (const [x, y] of [[1230, 702], [1360, 702]]) { ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.arc(x + 3, y + 4, 44, 0, TAU); ctx.fill(); ctx.fillStyle = '#4c4c45'; ctx.beginPath(); ctx.arc(x, y, 44, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(220,178,78,.5)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(x, y, 38, 0, TAU); ctx.stroke(); stencilAt('H', x, y + 9, 24, 'rgba(220,206,160,.35)'); for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; ctx.fillStyle = '#c87430'; ctx.beginPath(); ctx.arc(x + Math.cos(a) * 41, y + Math.sin(a) * 41, 1.8, 0, TAU); ctx.fill(); } }
  // comms on the cliff top, the command tower above the entrance
  if (B_('comms') >= 1) { const [mx, my] = roomOf('comms'); mastAt(mx, my, B_('comms') >= 2 ? 30 : 24); if (B_('comms') >= 2) dishAt(mx - 34, my + 22, 15); }
  if (cmd >= 3) { const tx = 1120, ty = 1160; ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.fillRect(tx - 12, ty - 8, 34, 34); ctx.strokeStyle = '#7a7c73'; ctx.lineWidth = 2; ctx.strokeRect(tx - 15, ty - 15, 30, 30); ctx.beginPath(); ctx.moveTo(tx - 15, ty - 15); ctx.lineTo(tx + 15, ty + 15); ctx.moveTo(tx + 15, ty - 15); ctx.lineTo(tx - 15, ty + 15); ctx.stroke(); ctx.fillStyle = '#55574d'; ctx.fillRect(tx - 9, ty - 9, 18, 18); ctx.fillStyle = '#d8c66a'; ctx.beginPath(); ctx.arc(tx, ty, 2.5, 0, TAU); ctx.fill(); }
  if (cmd >= 5) { mastAt(1185, 1150, 22); ctx.fillStyle = '#7a3a2a'; ctx.fillRect(1185, 1140, 12, 7); }
  { const m = spurMouth(SPUR_CAVES.entrance.tubes[0]); if (m) { for (const s of [-1, 1]) { glowAt(1000 + s * 74, m.y - 10, 34, 0.2); ctx.fillStyle = '#2b2c28'; ctx.fillRect(1000 + s * 74 - 3, m.y - 14, 6, 6); ctx.fillStyle = '#e8d8a0'; ctx.fillRect(1000 + s * 74 - 1.5, m.y - 12.5, 3, 3); }
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) drawBoulder(g, 1000 + s * (96 + i * 22), m.y + 14 + (i % 2) * 8, 7 + (i % 3) * 3, 300 + i * 7 + (s > 0 ? 50 : 0));
    if (cmd >= 2) { ctx.fillStyle = '#3c3e38'; ctx.fillRect(950, m.y - 10, 100, 10); stencilAt('SCRAPLINE MAIN', 1000, m.y - 2, 8, 'rgba(220,178,78,.8)'); } } }
  ctx = s0;
  if (cmd >= 4) { const t = SPUR_CAVES.entrance.tubes[0], m = spurMouth(t); if (m) { g.save(); g.translate(m.x, m.y + 8); g.fillStyle = '#3c3e38'; g.fillRect(-t[4] / 2 - 4, -4, 10, 9); g.fillRect(t[4] / 2 - 6, -4, 10, 9); g.restore(); } }
  // a wire fence marks the edge of the bay until the real wall goes up
  if (cmd >= 2 && !walls) { g.fillStyle = '#2a2219'; const b = cb; const post = (x, y) => { g.beginPath(); g.arc(x, y, 2.2, 0, TAU); g.fill(); }; for (let x = b.x0 + 10; x <= b.x1 - 10; x += 22) if (Math.abs(x - 1000) > 40) post(x, b.y0 + 10); for (const x of [b.x0 + 10, b.x1 - 10]) for (let y = b.y0 + 10; y < spurCliff(x) - 4; y += 22) post(x, y); g.strokeStyle = 'rgba(150,150,140,.25)'; g.lineWidth = 0.8; g.strokeRect(b.x0 + 10, b.y0 + 10, b.x1 - b.x0 - 20, 1100 - b.y0); }
  // sandbag nests round every turret, and a pair of nests either side of the main entrance
  if (!onWall()) for (const [x, y] of turretRing()) sandbagNest(g, x, y, 22, Math.atan2(1120 - y, 1000 - x));   // V26: none round the wall platforms
  if (B_('defense') >= 2) { sandbagLine(g, 900, 1020, 952, 1052); sandbagLine(g, 1044, 1066, 1102, 1048); }
  if (B_('defense') >= 3) for (const [x, y] of [[960, 860], [1040, 860], [960, 700], [1040, 700], [968, 1046], [1040, 1060], ...(walls ? [[918, wb.y0 + 46], [1082, wb.y0 + 46]] : [])]) if (y > cb.y0 + 10) prop(g, 'flood', x, y);
}
// ---------- buildings ----------
function bShadow(x, y, w, h) { ctx.fillStyle = 'rgba(0,0,0,.38)'; ctx.fillRect(x + 6, y + 8, w, h); }
// a pitched metal roof seen from above: the north plane catches the light, ridge cap down the middle
function gable(x, y, w, h, col, vert) {
  const x0 = x - w / 2, y0 = y - h / 2;
  bShadow(x0, y0, w, h);
  ctx.fillStyle = '#26271f'; ctx.fillRect(x0 - 2, y0 - 2, w + 4, h + 4);
  const [a, b] = vert ? [[x0, y0, w / 2, h], [x, y0, w / 2, h]] : [[x0, y0, w, h / 2], [x0, y, w, h / 2]];
  ctx.fillStyle = col; ctx.fillRect(...a); ctx.fillRect(...b); ctx.fillStyle = 'rgba(0,0,0,.24)'; ctx.fillRect(...b);
  ctx.strokeStyle = 'rgba(0,0,0,.18)'; ctx.lineWidth = 1;
  if (vert) for (let k = y0 + 5; k < y0 + h; k += 5) { ctx.beginPath(); ctx.moveTo(x0, k); ctx.lineTo(x0 + w, k); ctx.stroke(); }
  else for (let k = x0 + 5; k < x0 + w; k += 5) { ctx.beginPath(); ctx.moveTo(k, y0); ctx.lineTo(k, y0 + h); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(230,220,190,.22)'; ctx.lineWidth = 2; ctx.beginPath(); if (vert) { ctx.moveTo(x, y0); ctx.lineTo(x, y0 + h); } else { ctx.moveTo(x0, y); ctx.lineTo(x0 + w, y); } ctx.stroke();
}
// a half-cylinder hut: shaded across the curve, ribbed along its length, doors in the ends
function quonset(x, y, w, h, col) {
  const vert = h > w, x0 = x - w / 2, y0 = y - h / 2;
  bShadow(x0, y0, w, h);
  const gr = vert ? ctx.createLinearGradient(x0, 0, x0 + w, 0) : ctx.createLinearGradient(0, y0, 0, y0 + h);
  gr.addColorStop(0, 'rgba(255,255,255,.04)'); gr.addColorStop(0.3, 'rgba(255,255,255,.16)'); gr.addColorStop(0.7, 'rgba(0,0,0,.12)'); gr.addColorStop(1, 'rgba(0,0,0,.34)');
  ctx.fillStyle = col; rrect(ctx, x0, y0, w, h, Math.min(w, h) * 0.18); ctx.fill(); ctx.fillStyle = gr; ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,.24)'; ctx.lineWidth = 1;
  if (vert) for (let k = y0 + 10; k < y0 + h - 4; k += 11) { ctx.beginPath(); ctx.moveTo(x0 + 2, k); ctx.lineTo(x0 + w - 2, k); ctx.stroke(); }
  else for (let k = x0 + 10; k < x0 + w - 4; k += 11) { ctx.beginPath(); ctx.moveTo(k, y0 + 2); ctx.lineTo(k, y0 + h - 2); ctx.stroke(); }
  ctx.fillStyle = '#2f302b'; if (vert) { ctx.fillRect(x0 + 2, y0, w - 4, 4); ctx.fillRect(x0 + 2, y0 + h - 4, w - 4, 4); } else { ctx.fillRect(x0, y0 + 2, 4, h - 4); ctx.fillRect(x0 + w - 4, y0 + 2, 4, h - 4); }
}
// a canvas tent: two sloped panels, ridge pole, guy ropes out to pegs
function canvasTent(x, y, w, h, col) {
  const x0 = x - w / 2, y0 = y - h / 2;
  ctx.strokeStyle = 'rgba(30,26,18,.6)'; ctx.lineWidth = 0.8;
  for (const [px, py, qx, qy] of [[x0, y0, x0 - 7, y0 - 6], [x0 + w, y0, x0 + w + 7, y0 - 6], [x0, y0 + h, x0 - 7, y0 + h + 6], [x0 + w, y0 + h, x0 + w + 7, y0 + h + 6], [x, y0, x, y0 - 8], [x, y0 + h, x, y0 + h + 8]]) { ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(qx, qy); ctx.stroke(); ctx.fillStyle = '#2a2219'; ctx.fillRect(qx - 1, qy - 1, 2, 2); }
  bShadow(x0, y0, w, h);
  ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x0, y0 + 2); ctx.lineTo(x0 + w, y0 + 2); ctx.lineTo(x0 + w + 2, y); ctx.lineTo(x0 - 2, y); ctx.closePath(); ctx.fill();
  ctx.fillStyle = col; ctx.globalAlpha = 0.72; ctx.beginPath(); ctx.moveTo(x0 - 2, y); ctx.lineTo(x0 + w + 2, y); ctx.lineTo(x0 + w, y0 + h - 2); ctx.lineTo(x0, y0 + h - 2); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1;
  ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.beginPath(); ctx.moveTo(x0 - 2, y); ctx.lineTo(x0 + w + 2, y); ctx.lineTo(x0 + w, y0 + h - 2); ctx.lineTo(x0, y0 + h - 2); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,.18)'; ctx.lineWidth = 1; for (let k = x0 + w / 4; k < x0 + w; k += w / 4) { ctx.beginPath(); ctx.moveTo(k, y0 + 2); ctx.lineTo(k, y0 + h - 2); ctx.stroke(); }
  ctx.strokeStyle = '#3a3426'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x0 - 2, y); ctx.lineTo(x0 + w + 2, y); ctx.stroke();
  ctx.fillStyle = '#2b2a22'; ctx.beginPath(); ctx.moveTo(x0 + w, y - 5); ctx.lineTo(x0 + w + 4, y); ctx.lineTo(x0 + w, y + 5); ctx.fill();
}
function redCross(x, y, s) { ctx.fillStyle = 'rgba(230,223,203,.75)'; ctx.fillRect(x - s * 1.6, y - s * 1.6, s * 3.2, s * 3.2); ctx.fillStyle = '#9a3f33'; ctx.fillRect(x - s / 2, y - s * 1.3, s, s * 2.6); ctx.fillRect(x - s * 1.3, y - s / 2, s * 2.6, s); }
function ventAt(x, y) { ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.fillRect(x - 2, y - 1, 10, 9); ctx.fillStyle = '#6a6c63'; ctx.fillRect(x - 4, y - 4, 9, 8); ctx.fillStyle = '#3a3b36'; ctx.fillRect(x - 3, y - 2, 7, 1.5); ctx.fillRect(x - 3, y + 1, 7, 1.5); }
// V25: the square Mech hangar's floor (ground canvas): deck plates wall to wall once it is built, a bay for each walker
// (V26: along the north wall), each with its number, a hazard edge on the side it walks out of and arrows down its own
// lane: south out of the bay, then west to the blast door
function paintMechHall(g) {
  const H = MECH_HALL, lv = B_('hangar'), x0 = H.x - H.hw, y0 = H.y - H.hh, w = 2 * H.hw, h = 2 * H.hh, n = hangarBayN(), s0 = ctx; ctx = g;
  if (lv >= 1) {
    g.save(); g.beginPath(); rrect(g, x0 + 3, y0 + 3, w - 6, h - 6, 12); g.clip();
    g.fillStyle = '#3e3f3a'; g.fillRect(x0, y0, w, h);
    g.strokeStyle = 'rgba(0,0,0,.34)'; g.lineWidth = 1;
    for (let x = x0 + 23; x < x0 + w; x += 23) { g.beginPath(); g.moveTo(x, y0); g.lineTo(x, y0 + h); g.stroke(); }
    for (let y = y0 + 23; y < y0 + h; y += 23) { g.beginPath(); g.moveTo(x0, y); g.lineTo(x0 + w, y); g.stroke(); }
    g.fillStyle = 'rgba(255,255,255,.05)'; for (let x = x0 + 23; x < x0 + w; x += 23) for (let y = y0 + 23; y < y0 + h; y += 23) g.fillRect(x - 1, y - 1, 2, 2);
    const rnd = mulberry32(1355); for (let i = 0; i < 9; i++) { g.fillStyle = `rgba(14,12,10,${0.18 + rnd() * 0.16})`; g.beginPath(); g.ellipse(x0 + 20 + rnd() * (w - 40), y0 + 20 + rnd() * (h - 40), 6 + rnd() * 12, 4 + rnd() * 7, rnd() * 3, 0, TAU); g.fill(); }
    hazard(g, x0 + 8, y0 + 4, w - 16, 4); hazard(g, x0 + 8, y0 + h - 8, w - 16, 4);
    g.restore();
  }
  hangarBays().forEach(([bx, by, f, ly], i) => {
    const fx = Math.cos(f), fy = Math.sin(f), S = n >= 3 ? 35 : 38;
    if (lv >= 1) { g.fillStyle = 'rgba(0,0,0,.16)'; g.fillRect(bx - S, by - S, 2 * S, 2 * S); g.strokeStyle = 'rgba(220,178,78,.6)'; g.lineWidth = 2.5; g.strokeRect(bx - S, by - S, 2 * S, 2 * S); }
    else { g.strokeStyle = 'rgba(200,190,160,.3)'; g.lineWidth = 2; g.setLineDash([6, 6]); g.strokeRect(bx - S, by - S, 2 * S, 2 * S); g.setLineDash([]); }
    // the open side faces the door
    if (lv >= 1) { if (Math.abs(fx) > 0.5) hazard(g, fx < 0 ? bx - S : bx + S - 4, by - S, 4, 2 * S); else hazard(g, bx - S, fy > 0 ? by + S - 4 : by - S, 2 * S, 4); }
    g.fillStyle = lv >= 1 ? 'rgba(220,178,78,.6)' : 'rgba(200,190,160,.35)'; g.font = '10px "Saira Stencil One", Impact, sans-serif'; g.textAlign = 'center'; g.fillText(String(i + 1), bx - fx * 24 + fy * 28, by - fy * 24 + fx * 28 + 4);
    // the lane: arrows south out of the bay, round the corner and west to the blast door
    if (lv >= 1) {
      g.strokeStyle = 'rgba(220,178,78,.28)'; g.lineWidth = 2.2;
      const arrows = (ax, ay, tx, ty, d0) => { const L = hyp(tx - ax, ty - ay), ux = (tx - ax) / L, uy = (ty - ay) / L; for (let d = d0; d < L - 4; d += 24) { const px = ax + ux * d, py = ay + uy * d; g.beginPath(); g.moveTo(px - ux * 6 - uy * 7, py - uy * 6 + ux * 7); g.lineTo(px, py); g.lineTo(px - ux * 6 + uy * 7, py - uy * 6 - ux * 7); g.stroke(); } };
      arrows(bx, by + S + 4, bx, ly, 8); arrows(bx - 4, ly, H.door + 22, ly, 14);
      g.strokeStyle = 'rgba(220,178,78,.16)'; g.lineWidth = 1; g.setLineDash([3, 5]); g.beginPath(); g.moveTo(bx, by + S + 2); g.lineTo(bx, ly); g.lineTo(H.door + 12, ly); g.stroke(); g.setLineDash([]);
    }
  });
  ctx = s0;
}
// ---------- V26: the machine shop off the hangar's south-east corner (Mech hangar level 2) ----------
// The user: "the machine shop looks bad". Same room, dressed as a working shop: a lathe and a drill press along the
// east side, a mill to the south-east, a welding bay behind screens to the south-west, parts racks and tool chests,
// a workbench with a vice, and a walker leg up on a stand in the middle; cable runs along the wall and a painted walkway
// in from the tunnel. Ground canvas (static); the weld spark, the turning chuck and the work light are drawn live
// (drawShopLive, from the hangar's own drawing).
const SHOP_C = [1532, 1478];
function shopAt(x, y, a, fn) { ctx.save(); ctx.translate(SHOP_C[0] + x, SHOP_C[1] + y); if (a) ctx.rotate(a); fn(); ctx.restore(); }
function paintMachineShop(g) {
  const [cx, cy] = SHOP_C, s0 = ctx; ctx = g;
  g.save(); g.beginPath(); g.arc(cx, cy, 53, 0, TAU); g.clip();
  g.fillStyle = '#3d3e39'; g.fillRect(cx - 56, cy - 56, 112, 112);
  g.strokeStyle = 'rgba(0,0,0,.32)'; g.lineWidth = 1;
  for (let k = -44; k <= 44; k += 22) { g.beginPath(); g.moveTo(cx + k, cy - 56); g.lineTo(cx + k, cy + 56); g.stroke(); g.beginPath(); g.moveTo(cx - 56, cy + k); g.lineTo(cx + 56, cy + k); g.stroke(); }
  g.fillStyle = 'rgba(255,255,255,.05)'; for (let x = -44; x <= 44; x += 22) for (let y = -44; y <= 44; y += 22) g.fillRect(cx + x - 1, cy + y - 1, 2, 2);
  const rnd = mulberry32(1532); for (let i = 0; i < 7; i++) { g.fillStyle = `rgba(12,10,8,${0.2 + rnd() * 0.15})`; g.beginPath(); g.ellipse(cx - 36 + rnd() * 72, cy - 36 + rnd() * 72, 4 + rnd() * 8, 3 + rnd() * 5, rnd() * 3, 0, TAU); g.fill(); }
  // the walkway in from the tunnel (north-west) to the stand
  g.strokeStyle = 'rgba(220,178,78,.34)'; g.lineWidth = 1.5; g.setLineDash([5, 4]);
  for (const o of [-10, 10]) { const px = -0.73 * o, py = 0.684 * o; g.beginPath(); g.moveTo(cx - 56 + px, cy - 54 + py); g.lineTo(cx - 20 + px, cy - 20 + py); g.stroke(); }
  g.setLineDash([]);
  // a hazard frame round the leg stand
  g.strokeStyle = 'rgba(220,178,78,.4)'; g.lineWidth = 1.2; g.strokeRect(cx - 18, cy - 20, 34, 30);
  g.restore();
  // cable runs round the wall from the tunnel
  g.strokeStyle = '#1d1e1b'; g.lineWidth = 2; for (const r of [49, 46]) { g.beginPath(); g.arc(cx, cy, r, -2.2, 0.35); g.stroke(); }
  // the lathe along the north-east wall: bed, headstock with its panel, chuck, tailstock, chip tray
  shopAt(26, -26, Math.PI / 4, () => {
    ctx.fillStyle = 'rgba(0,0,0,.38)'; ctx.fillRect(-20, -3, 44, 12);
    ctx.fillStyle = '#26271f'; ctx.fillRect(-18, 5, 38, 4); ctx.fillStyle = 'rgba(190,190,180,.55)'; for (let k = -15; k < 18; k += 4) ctx.fillRect(k, 6.5, 1.5, 1);
    ctx.fillStyle = '#5a5d55'; ctx.fillRect(-20, -4, 40, 8); ctx.fillStyle = 'rgba(255,255,255,.1)'; ctx.fillRect(-20, -4, 40, 2);
    ctx.fillStyle = '#4f5a52'; ctx.fillRect(-24, -8, 13, 16); ctx.fillStyle = '#dcb24e'; ctx.fillRect(-22, -6, 4, 3); ctx.fillStyle = '#9a3a22'; ctx.fillRect(-16, -6, 2, 2);
    ctx.fillStyle = '#8a8d84'; ctx.beginPath(); ctx.arc(-8, 0, 4.2, 0, TAU); ctx.fill();
    ctx.fillStyle = '#4f5a52'; ctx.fillRect(13, -5, 8, 10); ctx.fillStyle = '#2b2c28'; ctx.fillRect(9, -1, 4, 2);
  });
  // the drill press on the east wall: base, round table, column, head with the feed handles
  shopAt(42, 9, 0, () => {
    ctx.fillStyle = 'rgba(0,0,0,.38)'; ctx.fillRect(-5, -4, 14, 14);
    ctx.fillStyle = '#4a4c45'; ctx.fillRect(-7, -6, 14, 14);
    ctx.fillStyle = '#6a6c63'; ctx.beginPath(); ctx.arc(-1, 1, 5, 0, TAU); ctx.fill();
    ctx.fillStyle = '#4f5a52'; ctx.fillRect(1, -6, 7, 9); ctx.strokeStyle = '#9a3a22'; ctx.lineWidth = 1.2; for (const a of [0.4, 2.5, 4.6]) { ctx.beginPath(); ctx.moveTo(4.5, -1.5); ctx.lineTo(4.5 + Math.cos(a) * 6, -1.5 + Math.sin(a) * 6); ctx.stroke(); }
  });
  // the mill to the south-east: column body, the long table across it with its slots, a vice, the handwheels
  shopAt(26, 32, -0.5, () => {
    ctx.fillStyle = 'rgba(0,0,0,.38)'; ctx.fillRect(-7, -5, 18, 16);
    ctx.fillStyle = '#4f5a52'; ctx.fillRect(-9, -8, 17, 15); ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.fillRect(-9, -8, 17, 3);
    ctx.fillStyle = '#6a6c63'; ctx.fillRect(-15, 4, 30, 6); ctx.strokeStyle = 'rgba(0,0,0,.4)'; ctx.lineWidth = 0.8; for (const y of [6, 8]) { ctx.beginPath(); ctx.moveTo(-14, y); ctx.lineTo(14, y); ctx.stroke(); }
    ctx.fillStyle = '#2b2c28'; ctx.fillRect(-3, 4, 6, 6); for (const x of [-17, 17]) { ctx.strokeStyle = '#2b2c28'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(x, 7, 2.6, 0, TAU); ctx.stroke(); }
  });
  // the welding bay to the south-west: two scorched screens, the bench with a part clamped on it, the gas bottles
  shopAt(-26, 26, 0, () => {
    ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.fillRect(-9, -5, 20, 15);
    ctx.fillStyle = '#3a3b36'; ctx.fillRect(-10, -6, 18, 13); ctx.fillStyle = '#26271f'; ctx.fillRect(-10, -6, 18, 2);
    ctx.fillStyle = '#7b5530'; ctx.fillRect(-5, -2, 9, 5); ctx.fillStyle = 'rgba(30,24,18,.7)'; ctx.beginPath(); ctx.arc(2, 1, 2.6, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(176,72,40,.8)'; ctx.fillRect(-12, -11, 24, 3); ctx.fillRect(11, -11, 3, 20);
    ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.fillRect(-12, -8, 24, 1.2);
    for (const [x, y, c] of [[-8, 13, '#3f5a3a'], [-1, 15, '#8a3a2a']]) { ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.arc(x + 1.5, y + 1.5, 3.2, 0, TAU); ctx.fill(); ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, 3.2, 0, TAU); ctx.fill(); ctx.fillStyle = '#b8b2a0'; ctx.beginPath(); ctx.arc(x, y, 1.1, 0, TAU); ctx.fill(); }
    ctx.strokeStyle = '#1d1e1b'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-6, 12); ctx.quadraticCurveTo(-4, 4, 1, 2); ctx.stroke();
  });
  // a parts rack on the south wall, another on the west wall: shelves of plates, joints and actuators
  const rack = (x, y, a, w) => shopAt(x, y, a, () => {
    ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(-w / 2 + 2, -2, w, 9); ctx.fillStyle = '#3a3b36'; ctx.fillRect(-w / 2, -4, w, 8); ctx.strokeStyle = 'rgba(0,0,0,.4)'; ctx.lineWidth = 0.8; ctx.strokeRect(-w / 2, -4, w, 8);
    const rr2 = mulberry32((x * 7 + y) | 0); for (let k = -w / 2 + 2; k < w / 2 - 3; k += 5) { ctx.fillStyle = ['#6a6c63', '#7b5530', '#8a8d84', '#4f5a52', '#9a7430'][(rr2() * 5) | 0]; ctx.fillRect(k, -3 + rr2() * 2, 3.5, 3 + rr2() * 2); }
  });
  rack(-2, 45, 0, 32); rack(-46, -12, Math.PI / 2, 26);
  // tool chests by the west rack, a workbench with a vice on the north wall
  for (const [x, y] of [[-44, 9], [-40, 19]]) shopAt(x, y, 0, () => { ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(-3, -3, 9, 9); ctx.fillStyle = '#8a2e22'; ctx.fillRect(-4.5, -4.5, 9, 9); ctx.fillStyle = 'rgba(0,0,0,.35)'; for (const k of [-2, 0.5, 3]) ctx.fillRect(-4, k, 8, 0.8); ctx.fillStyle = '#c9c2ad'; ctx.fillRect(-1, -4, 2, 1); });
  shopAt(2, -44, 0, () => {
    ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(-11, -2, 26, 9); ctx.fillStyle = '#5a4630'; ctx.fillRect(-13, -4, 26, 8); ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.fillRect(-13, -4, 26, 2);
    ctx.fillStyle = '#2b2c28'; ctx.fillRect(4, -3, 6, 5); ctx.fillStyle = '#6a6c63'; ctx.fillRect(5, -5, 4, 2); ctx.fillStyle = '#8a8d84'; ctx.fillRect(-9, -2, 7, 2); ctx.fillRect(-7, 1, 3, 1.5);
  });
  // the leg on its stand: two posts and a beam, a walker leg hung from the hip, a jack under the foot
  shopAt(-1, -5, 0, () => {
    ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(-14, -11, 32, 6); ctx.fillRect(-2, -2, 12, 22);
    ctx.fillStyle = '#2b2c28'; for (const x of [-15, 13]) ctx.fillRect(x - 2.5, -14, 5, 5); ctx.fillStyle = '#4a4c45'; ctx.fillRect(-15, -13, 28, 3); hazard(ctx, -15, -13, 5, 3); hazard(ctx, 8, -13, 5, 3);
    ctx.fillStyle = '#3a3b36'; ctx.beginPath(); ctx.arc(-1, -8, 5, 0, TAU); ctx.fill(); ctx.strokeStyle = '#8a8d84'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(-1, -8, 3, 0, TAU); ctx.stroke();
    ctx.save(); ctx.translate(-1, -8); ctx.rotate(0.22); ctx.fillStyle = '#7b5530'; rrect(ctx, -3.5, 2, 7, 13, 2); ctx.fill(); ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(1.5, 2, 2, 13); ctx.restore();
    ctx.fillStyle = '#3a3b36'; ctx.beginPath(); ctx.arc(2, 7, 3.6, 0, TAU); ctx.fill();
    ctx.save(); ctx.translate(2, 7); ctx.rotate(-0.12); ctx.fillStyle = '#6b4a2a'; rrect(ctx, -3, 1, 6, 11, 2); ctx.fill(); ctx.strokeStyle = '#c9c2ad'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(3.5, -1); ctx.lineTo(3.5, 10); ctx.stroke(); ctx.restore();
    ctx.fillStyle = '#4a4c45'; ctx.beginPath(); ctx.moveTo(-3, 19); ctx.lineTo(9, 19); ctx.lineTo(7, 24); ctx.lineTo(-1, 24); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#9a7430'; ctx.fillRect(1, 24, 4, 3);
  });
  // the name painted on the floor along the walkway in
  ctx.save(); ctx.translate(cx - 33, cy - 31); ctx.rotate(Math.PI / 4); ctx.fillStyle = 'rgba(220,178,78,.5)'; ctx.font = '7px "Saira Stencil One", Impact, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('MACHINE SHOP', 0, 2.5); ctx.restore();
  ctx = s0;
}
// the live bits of the shop: a work light over the stand, the lathe's chuck turning, the weld flaring now and then
function drawShopLive(x, y, t) {
  ctx.save(); ctx.translate(x, y);
  glowAt(-1, -5, 40, 0.12);
  ctx.save(); ctx.translate(26, -26); ctx.rotate(Math.PI / 4); ctx.translate(-8, 0); ctx.rotate(t * 9); ctx.strokeStyle = '#3a3b36'; ctx.lineWidth = 1; for (let k = 0; k < 3; k++) { ctx.rotate(TAU / 3); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(3.6, 0); ctx.stroke(); } ctx.restore();
  const on = Math.sin(t * 2.1) > 0.15 && Math.sin(t * 17 + Math.sin(t * 5) * 3) > -0.5;
  if (on) {
    const wx = -25, wy = 27, gr = ctx.createRadialGradient(wx, wy, 0, wx, wy, 26); gr.addColorStop(0, 'rgba(190,220,255,.5)'); gr.addColorStop(0.3, 'rgba(150,190,255,.18)'); gr.addColorStop(1, 'rgba(150,190,255,0)');
    ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(wx, wy, 26, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(255,230,170,.85)'; ctx.lineWidth = 0.8; for (let k = 0; k < 5; k++) { const a = t * 13 + k * 1.3, L = 3 + ((k * 7 + Math.floor(t * 20)) % 5); ctx.beginPath(); ctx.moveTo(wx, wy); ctx.lineTo(wx + Math.cos(a) * L, wy + Math.sin(a) * L); ctx.stroke(); }
  }
  ctx.restore();
}
// ---------- V26: the gunsmith's workshop under the armory (armory level 2) ----------
// It used to be a firing tunnel; the user: "we already have a firing range outside, so anything else". A square room
// at the foot of the tunnel from the armory (SPUR_CAVES.range): benches with vices and a rifle stripped down on each,
// gun racks either side of the door, a parts cabinet, stacked ammunition, a test bench with a chronograph, lamps.
const GUN_C = [340, 1478, 62, 52];
function paintGunsmith(g) {
  const [cx, cy, hw, hh] = GUN_C, s0 = ctx; ctx = g;
  g.save(); g.beginPath(); rrect(g, cx - hw + 4, cy - hh + 4, 2 * hw - 8, 2 * hh - 8, 10); g.clip();
  g.fillStyle = '#3f3c35'; g.fillRect(cx - hw, cy - hh, 2 * hw, 2 * hh);
  // timber boards over the rock floor
  g.strokeStyle = 'rgba(0,0,0,.28)'; g.lineWidth = 1; for (let x = cx - hw + 10; x < cx + hw; x += 10) { g.beginPath(); g.moveTo(x, cy - hh); g.lineTo(x, cy + hh); g.stroke(); }
  const rnd = mulberry32(340); for (let x = cx - hw + 10; x < cx + hw; x += 10) { const y = cy - hh + rnd() * 2 * hh; g.beginPath(); g.moveTo(x - 10, y); g.lineTo(x, y); g.stroke(); }
  g.fillStyle = 'rgba(255,240,200,.04)'; for (let x = cx - hw + 10; x < cx + hw; x += 20) g.fillRect(x, cy - hh, 10, 2 * hh);
  for (let i = 0; i < 5; i++) { g.fillStyle = `rgba(12,10,8,${0.16 + rnd() * 0.12})`; g.beginPath(); g.ellipse(cx - 40 + rnd() * 80, cy - 30 + rnd() * 60, 4 + rnd() * 7, 3 + rnd() * 4, rnd() * 3, 0, TAU); g.fill(); }
  g.restore();
  // a bench along a wall: top, a vice at one end, a rifle stripped down on it (barrel, receiver, stock, small parts)
  const bench = (x, y, a, flip) => { ctx.save(); ctx.translate(x, y); ctx.rotate(a);
    ctx.fillStyle = 'rgba(0,0,0,.36)'; ctx.fillRect(-23, -5, 50, 15); ctx.fillStyle = '#5a4630'; ctx.fillRect(-25, -7, 50, 14); ctx.fillStyle = 'rgba(255,255,255,.07)'; ctx.fillRect(-25, -7, 50, 2);
    const vx = flip ? 17 : -21; ctx.fillStyle = '#2b2c28'; ctx.fillRect(vx, -6, 6, 6); ctx.fillStyle = '#6a6c63'; ctx.fillRect(vx - 1, -8, 8, 2); ctx.strokeStyle = '#8a8d84'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(vx + 3, 0); ctx.lineTo(vx + 3, 4); ctx.stroke();
    const d = flip ? -1 : 1; ctx.strokeStyle = '#1d1e1b'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-10 * d, -2); ctx.lineTo(14 * d, -2); ctx.stroke();
    ctx.fillStyle = '#2b2c28'; ctx.fillRect(d > 0 ? -12 : 4, 0, 8, 4); ctx.fillStyle = '#6b4a2a'; ctx.fillRect(d > 0 ? 6 : -16, 0, 10, 4);
    ctx.fillStyle = '#8a8d84'; for (const [px, py] of [[-4, 4], [-1, 3], [2, 5], [10, 4]]) ctx.fillRect(px * d, py, 2, 1.2);
    ctx.restore(); };
  bench(cx - hw + 12, cy - 4, Math.PI / 2, false); bench(cx + hw - 12, cy + 2, -Math.PI / 2, true);
  // gun racks either side of the door in the north wall: rifles stood in a row
  for (const sx of [-1, 1]) { const x = cx + sx * 34, y = cy - hh + 10; ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(x - 15, y - 2, 32, 9); ctx.fillStyle = '#4a3a26'; ctx.fillRect(x - 16, y - 4, 32, 7); ctx.strokeStyle = '#1d1e1b'; ctx.lineWidth = 1.3; for (let k = -13; k <= 13; k += 4) { ctx.beginPath(); ctx.moveTo(x + k, y - 3); ctx.lineTo(x + k, y + 3); ctx.stroke(); } ctx.fillStyle = '#6b4a2a'; for (let k = -13; k <= 13; k += 4) ctx.fillRect(x + k - 1, y + 2, 2, 2); }
  // the test bench in the middle: a rest with a rifle in it and a chronograph on a stand
  ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(cx - 12, cy - 6, 28, 16); ctx.fillStyle = '#4a4c45'; ctx.fillRect(cx - 14, cy - 8, 28, 14); ctx.fillStyle = '#2b2c28'; ctx.fillRect(cx - 10, cy - 3, 6, 4); ctx.strokeStyle = '#1d1e1b'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(cx - 12, cy - 1); ctx.lineTo(cx + 12, cy - 1); ctx.stroke(); ctx.fillStyle = '#6b4a2a'; ctx.fillRect(cx - 14, cy - 2.5, 6, 3); ctx.fillStyle = '#dcb24e'; ctx.fillRect(cx + 6, cy + 2, 5, 3);
  // a parts cabinet in the south-west corner, ammunition stacked in the south-east, a cleaning drum
  ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(cx - hw + 12, cy + hh - 24, 24, 16); ctx.fillStyle = '#5a5d55'; ctx.fillRect(cx - hw + 10, cy + hh - 26, 24, 16); ctx.fillStyle = 'rgba(0,0,0,.35)'; for (let k = 1; k < 4; k++) ctx.fillRect(cx - hw + 10, cy + hh - 26 + k * 4, 24, 0.8); ctx.fillStyle = '#c9c2ad'; for (let k = 0; k < 4; k++) ctx.fillRect(cx - hw + 21, cy + hh - 25 + k * 4, 3, 1);
  for (const [x, y] of [[cx + hw - 20, cy + hh - 18], [cx + hw - 32, cy + hh - 18], [cx + hw - 26, cy + hh - 27], [cx + hw - 20, cy + hh - 36]]) { ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(x - 3, y - 2, 11, 9); ctx.fillStyle = '#4e5039'; ctx.fillRect(x - 5, y - 4, 11, 8); ctx.fillStyle = 'rgba(220,178,78,.6)'; ctx.fillRect(x - 3, y - 1, 7, 1.2); }
  drumAt(cx + 22, cy - 22);
  ctx.fillStyle = 'rgba(220,178,78,.45)'; ctx.font = '9px "Saira Stencil One", Impact, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('GUNSMITH', cx, cy + hh - 12);
  ctx = s0;
}
// the motor pool: the hall inside the main entrance. Trucks back in here to unload, and later get worked on.
const HALL = { x0: 890, x1: 1110, y: 1285, r: 95 };
const hallWallY = (x, top) => { const dx = x < HALL.x0 ? HALL.x0 - x : x > HALL.x1 ? x - HALL.x1 : 0; const h = Math.sqrt(Math.max(0, HALL.r * HALL.r - dx * dx)); return top ? HALL.y - h : HALL.y + h; };
function paintMotorPool(g, lv) {
  const s = ctx; ctx = g;
  const cap = (r, col) => { g.fillStyle = col; g.beginPath(); g.arc(HALL.x0, HALL.y, r, Math.PI / 2, Math.PI * 1.5); g.lineTo(HALL.x1, HALL.y - r); g.arc(HALL.x1, HALL.y, r, -Math.PI / 2, Math.PI / 2); g.closePath(); g.fill(); };
  // tyre marks from the entrance, curving into the hall
  g.strokeStyle = 'rgba(16,13,10,.32)'; g.lineWidth = 2.2;
  for (const [ex, k] of [[1088, 1], [912, -1], [1140, 1], [860, -1]]) for (const o of [-9, 9]) { g.beginPath(); g.moveTo(1000 + o, 1120); g.bezierCurveTo(1000 + o, 1250, ex + o - k * 40, 1250, ex + o, 1330); g.stroke(); }
  if (lv >= 1) {
    cap(86, '#3b3a34'); g.strokeStyle = 'rgba(0,0,0,.28)'; g.lineWidth = 1;
    for (let x = 830; x <= 1170; x += 40) { g.beginPath(); g.moveTo(x, hallWallY(x, true) + 10); g.lineTo(x, hallWallY(x, false) - 10); g.stroke(); }
    // painted lane from the gate, and the four truck bays along the back wall
    g.fillStyle = 'rgba(220,178,78,.5)'; for (let y = 1200; y < 1262; y += 18) { g.beginPath(); g.moveTo(988, y); g.lineTo(1000, y + 9); g.lineTo(1012, y); g.lineTo(1012, y + 4); g.lineTo(1000, y + 13); g.lineTo(988, y + 4); g.closePath(); g.fill(); }
    [860, 912, 1088, 1140].forEach((cx, i) => {
      const yb = hallWallY(cx, false) - 4, yt = yb - 70;
      g.fillStyle = 'rgba(0,0,0,.14)'; g.fillRect(cx - 21, yt, 42, 70);
      g.strokeStyle = 'rgba(220,178,78,.62)'; g.lineWidth = 2; g.beginPath(); g.moveTo(cx - 23, yt); g.lineTo(cx - 23, yb); g.moveTo(cx + 23, yt); g.lineTo(cx + 23, yb); g.stroke();
      g.fillStyle = '#2b2c28'; g.fillRect(cx - 16, yb - 9, 9, 4); g.fillRect(cx + 7, yb - 9, 9, 4);
      g.fillStyle = 'rgba(10,9,7,.4)'; g.beginPath(); g.ellipse(cx + (i % 2 ? 4 : -5), yb - 30, 9, 6, 0.4, 0, TAU); g.fill();
      g.fillStyle = 'rgba(220,178,78,.5)'; g.font = '10px "Saira Stencil One", Impact, sans-serif'; g.textAlign = 'center'; g.fillText('B' + (i + 1), cx, yt + 12);
    });
    // unloaded freight on the west side, tyres by the barracks tunnel
    for (const [x, y] of [[836, 1236], [850, 1222], [850, 1238], [864, 1230]]) prop(g, 'crate', x, y);
    prop(g, 'orebox', 885, 1220);
    prop(g, 'tires', 813, 1259);
    stencilAt('MOTOR POOL', 1000, 1300, 15, 'rgba(220,178,78,.4)');
  } else {
    for (const [x, y] of [[850, 1240], [838, 1254], [862, 1256], [1150, 1246]]) prop(g, 'drum', x, y);
    prop(g, 'crate', 1160, 1230); prop(g, 'crate', 1172, 1242);
  }
  if (lv >= 2) {
    // vehicle workshop: a two-post lift, a repair pit and a fuel line
    const lx = 1146, ly = 1240;
    g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(lx - 22, ly - 14, 50, 34);
    g.strokeStyle = 'rgba(220,178,78,.55)'; g.lineWidth = 1.5; g.setLineDash([4, 3]); g.strokeRect(lx - 26, ly - 18, 52, 36); g.setLineDash([]);
    for (const sx of [-30, 30]) { g.fillStyle = '#4a4c45'; g.fillRect(lx + sx - 4, ly - 4, 8, 8); g.strokeStyle = '#9a7430'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(lx + sx, ly); g.lineTo(lx + sx * 0.4, ly - 12); g.moveTo(lx + sx, ly); g.lineTo(lx + sx * 0.4, ly + 12); g.stroke(); }
    g.fillStyle = '#121110'; g.fillRect(1066, 1200, 40, 16); hazard(g, 1066, 1197, 40, 3); hazard(g, 1066, 1216, 40, 3);
    for (const x of [910, 924]) { g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(x - 2, 1202, 10, 12); g.fillStyle = '#7a3a2a'; g.fillRect(x - 4, 1200, 9, 12); g.fillStyle = '#d8c66a'; g.fillRect(x - 2, 1202, 5, 3); }
    g.strokeStyle = '#1f201c'; g.lineWidth = 2; g.beginPath(); g.moveTo(917, 1212); g.quadraticCurveTo(930, 1240, 960, 1236); g.stroke();
    g.fillStyle = '#3c3d38'; g.fillRect(1176, 1220, 18, 12); g.fillStyle = '#6a6c63'; g.fillRect(1178, 1222, 14, 3);
    stencilAt('WORKSHOP', lx, ly + 32, 9, 'rgba(220,178,78,.45)');
    prop(g, 'truck', lx, ly - 2, { a: 0, tk: 'flat', s: 0.9 });
  }
  if (lv >= 1) { prop(g, 'truck', 912, hallWallY(912, false) - 36, { a: -Math.PI / 2, tk: 'box' }); prop(g, 'truck', 1140, hallWallY(1140, false) - 36, { a: -Math.PI / 2, tk: 'ore' }); if (lv >= 2) prop(g, 'truck', 860, hallWallY(860, false) - 36, { a: -Math.PI / 2, tk: 'tank' }); }
  ctx = s;
}
function bShadow(x, y, w, h) { ctx.fillStyle = 'rgba(0,0,0,.38)'; ctx.fillRect(x + 6, y + 8, w, h); }
function roofRect(x, y, w, h, col, n, vert) {
  bShadow(x, y, w, h); ctx.fillStyle = col; ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(0,0,0,.28)'; ctx.lineWidth = 1;
  for (let i = 1; i < n; i++) { ctx.beginPath(); if (vert) { ctx.moveTo(x + w * i / n, y); ctx.lineTo(x + w * i / n, y + h); } else { ctx.moveTo(x, y + h * i / n); ctx.lineTo(x + w, y + h * i / n); } ctx.stroke(); }
  ctx.strokeStyle = 'rgba(0,0,0,.45)'; ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
}
function tentAt(x, y, w, h, col) { bShadow(x - w / 2, y - h / 2, w, h); ctx.fillStyle = col; ctx.fillRect(x - w / 2, y - h / 2, w, h); ctx.fillStyle = 'rgba(255,255,255,.05)'; ctx.fillRect(x - w / 2, y - h / 2, w, h / 2); ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x - w / 2, y); ctx.lineTo(x + w / 2, y); ctx.stroke(); }
function stencilAt(txt, x, y, size, col) { ctx.fillStyle = col || 'rgba(220,178,78,.55)'; ctx.font = `${size}px "Saira Stencil One", Impact, sans-serif`; ctx.textAlign = 'center'; ctx.fillText(txt, x, y); }
function mastAt(x, y, len) { ctx.strokeStyle = 'rgba(40,40,36,.85)'; ctx.lineWidth = 1; for (const a of [0.6, 2.7, 4.8]) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len); ctx.stroke(); } ctx.fillStyle = '#2a2b27'; ctx.beginPath(); ctx.arc(x, y, 4.5, 0, TAU); ctx.fill(); }
function dishAt(x, y, r) { ctx.fillStyle = '#6a6c63'; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(x, y, r * 0.55, 0, TAU); ctx.moveTo(x - r, y); ctx.lineTo(x + r, y); ctx.moveTo(x, y - r); ctx.lineTo(x, y + r); ctx.stroke(); }
function stackAt(x, y, r) { ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.arc(x + 5, y + 6, r, 0, TAU); ctx.fill(); ctx.fillStyle = '#4a4c45'; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.fillStyle = '#141412'; ctx.beginPath(); ctx.arc(x, y, r * 0.55, 0, TAU); ctx.fill(); ctx.strokeStyle = '#c87430'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, r - 1, 0, TAU); ctx.stroke(); }
function cotAt(x, y, a) { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(-3, -8, 11, 21); ctx.fillStyle = '#4e5039'; ctx.fillRect(-5, -10, 10, 20); ctx.fillStyle = '#8a8470'; ctx.fillRect(-4, -9, 8, 5); ctx.restore(); }
function drumAt(x, y) { ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.arc(x + 2, y + 3, 5.5, 0, TAU); ctx.fill(); ctx.fillStyle = '#5a4630'; ctx.beginPath(); ctx.arc(x, y, 5.5, 0, TAU); ctx.fill(); ctx.strokeStyle = '#2e2416'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(x, y, 3.5, 0, TAU); ctx.stroke(); }
function glowAt(x, y, r, a) { const gr = ctx.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(230,190,100,${a || 0.14})`); gr.addColorStop(1, 'rgba(230,190,100,0)'); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); }
// ---------- vehicles ----------
const TRUCK_CAB = { box: '#8a5a2e', tank: '#5d6345', ore: '#7a6a3e', flat: '#5d6345', fuel: '#8a5a2e' };
// a six-wheel truck, front toward +x
function drawTruck(x, y, a, kind, s) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(a); if (s) ctx.scale(s, s);
  ctx.fillStyle = 'rgba(0,0,0,.35)'; rrect(ctx, -26, -7, 58, 21, 3); ctx.fill();
  ctx.fillStyle = '#161714'; for (const ax of [19, -7, -18]) { ctx.fillRect(ax - 4.5, -11.5, 9, 3.5); ctx.fillRect(ax - 4.5, 8, 9, 3.5); }
  ctx.fillStyle = '#2b2c28'; ctx.fillRect(-28, -3, 44, 6);
  switch (kind) {
    case 'box': ctx.fillStyle = '#6d6f66'; rrect(ctx, -29, -9.5, 38, 19, 2); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = 1; for (let k = -24; k < 8; k += 6) { ctx.beginPath(); ctx.moveTo(k, -9); ctx.lineTo(k, 9); ctx.stroke(); } ctx.fillStyle = 'rgba(220,178,78,.5)'; ctx.font = '6px "Saira Stencil One", Impact, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('SCRAPLINE', -10, 2.5); break;
    case 'tank': case 'fuel': { const gr = ctx.createLinearGradient(0, -9, 0, 9); gr.addColorStop(0, '#9a9d93'); gr.addColorStop(0.45, '#7d8077'); gr.addColorStop(1, '#4f524b'); ctx.fillStyle = gr; rrect(ctx, -29, -8.5, 38, 17, 8); ctx.fill(); if (kind === 'fuel') { ctx.fillStyle = '#9a3f33'; ctx.fillRect(-12, -8.5, 4, 17); } ctx.fillStyle = '#3a3b36'; ctx.beginPath(); ctx.arc(-10, 0, 2.5, 0, TAU); ctx.fill(); break; }
    case 'ore': ctx.fillStyle = '#5a4630'; rrect(ctx, -29, -9.5, 38, 19, 2); ctx.fill(); ctx.fillStyle = '#3a2e1e'; ctx.fillRect(-26, -7, 32, 14); ctx.fillStyle = '#6d6580'; ctx.beginPath(); ctx.ellipse(-10, 0, 13, 5.5, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#8a82a0'; for (const [px, py] of [[-14, -2], [-6, 1], [-11, 3], [-3, -2]]) ctx.fillRect(px, py, 2, 2); break;
    default: ctx.fillStyle = '#4a4c45'; ctx.fillRect(-29, -9.5, 38, 19); ctx.strokeStyle = 'rgba(0,0,0,.3)'; ctx.lineWidth = 1; ctx.strokeRect(-29, -9.5, 38, 19); for (const [px, py] of [[-22, -3], [-11, -3], [-16, 4]]) drawCrate(ctx, px, py);
  }
  ctx.fillStyle = TRUCK_CAB[kind] || '#5d6345'; rrect(ctx, 11, -9.5, 18, 19, 3); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.fillRect(12, -9, 9, 18);
  ctx.fillStyle = '#1a1f20'; ctx.fillRect(23, -8, 4, 16);
  ctx.fillStyle = '#2b2c28'; ctx.fillRect(18, -11.5, 2, 2); ctx.fillRect(18, 9.5, 2, 2);
  ctx.restore();
}
// the Albatross: a tiltrotor bomber. Nose toward +x, wing across, a rotor on each wingtip.
function drawAirship(x, y, a, s, parked) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(s || 1, s || 1);
  if (parked) { ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.save(); ctx.translate(5, 7); ctx.fillRect(-30, -6, 60, 12); ctx.fillRect(-6, -36, 14, 72); ctx.restore(); }
  ctx.fillStyle = '#3e423b'; ctx.fillRect(-34, -15, 8, 30); ctx.fillStyle = '#4a4e46'; ctx.fillRect(-36, -2, 10, 4);
  ctx.fillStyle = '#4f544b'; rrect(ctx, -32, -7, 58, 14, 6); ctx.fill();
  ctx.fillStyle = '#5c6157'; ctx.beginPath(); ctx.ellipse(26, 0, 9, 6.5, 0, -Math.PI / 2, Math.PI / 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.07)'; ctx.fillRect(-30, -6, 54, 4);
  ctx.fillStyle = '#1c2224'; ctx.beginPath(); ctx.ellipse(25, 0, 5, 4.5, 0, -Math.PI / 2, Math.PI / 2); ctx.fill(); ctx.fillRect(19, -4.5, 6, 9);
  ctx.fillStyle = '#464a42'; ctx.fillRect(-4, -36, 12, 72);
  ctx.fillStyle = 'rgba(255,255,255,.06)'; ctx.fillRect(-4, -36, 4, 72);
  hazard(ctx, -12, -2, 8, 4);
  for (const k of [-1, 1]) {
    ctx.fillStyle = '#3a3e37'; rrect(ctx, -8, k * 37 - 5, 22, 10, 4); ctx.fill();
    const hx = 10, hy = k * 37;
    if (parked) {
      ctx.strokeStyle = '#2a2c27'; ctx.lineWidth = 3; ctx.lineCap = 'round';
      for (let i = 0; i < 3; i++) { const b = i / 3 * TAU + 0.4 * k; ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(hx + Math.cos(b) * 24, hy + Math.sin(b) * 24); ctx.stroke(); }
      ctx.lineCap = 'butt';
    } else {
      ctx.fillStyle = 'rgba(200,205,195,.1)'; ctx.beginPath(); ctx.arc(hx, hy, 26, 0, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(200,205,195,.22)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(hx, hy, 26, 0, TAU); ctx.stroke();
      const sp = (G ? G.t : 0) * 22 * k;
      ctx.strokeStyle = 'rgba(40,42,38,.55)'; ctx.lineWidth = 2.5; for (let i = 0; i < 3; i++) { const b = sp + i / 3 * TAU; ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(hx + Math.cos(b) * 25, hy + Math.sin(b) * 25); ctx.stroke(); }
    }
    ctx.fillStyle = '#2b2d28'; ctx.beginPath(); ctx.arc(hx, hy, 3.5, 0, TAU); ctx.fill();
  }
  ctx.fillStyle = 'rgba(220,178,78,.5)'; ctx.font = '6.5px "Saira Stencil One", Impact, sans-serif'; ctx.textAlign = 'center'; ctx.save(); ctx.translate(2, 22); ctx.rotate(Math.PI / 2); ctx.fillText('ALBATROSS', 0, 2); ctx.restore();
  ctx.restore();
}
function drawBuilding(b) {
  const lv = b.lv, t = b.type, cave = BLD[t] && BLD[t].cave && t !== 'comms';
  // cave buildings draw their whole cavern; their hit point (core) sits at the back wall
  const ox = cave || BLD[t].core ? BLD[t].at[0] - bldCore(t)[0] : 0, oy = cave || BLD[t].core ? BLD[t].at[1] - bldCore(t)[1] : 0;
  ctx.save(); ctx.translate(b.x + ox, b.y + oy);
  switch (t) {
    case 'cmd': {
      glowAt(0, -6, 64, 0.12);
      if (lv <= 1) {
        ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(-26, 2, 36, 20); ctx.fillStyle = '#5a4a34'; ctx.fillRect(-30, -2, 36, 20);
        ctx.fillStyle = '#3c3d38'; ctx.fillRect(-26, 1, 13, 10); ctx.fillStyle = '#8a8470'; ctx.fillRect(-10, 2, 12, 9);
        ctx.strokeStyle = 'rgba(40,40,36,.9)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-20, 1); ctx.lineTo(-30, -26); ctx.stroke();
        for (const [x, y] of [[28, 6], [40, 18], [28, 20]]) drawCrate(ctx, x, y);
        ctx.fillStyle = '#4e5039'; for (const [x, y, a] of [[-42, 30, 0.5], [-24, 40, 0.2]]) { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.beginPath(); ctx.ellipse(0, 0, 12, 4.5, 0, 0, TAU); ctx.fill(); ctx.restore(); }
      } else {
        ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(-18, -6, 44, 30); ctx.fillStyle = '#4c4e45'; ctx.fillRect(-22, -10, 44, 30);
        ctx.fillStyle = '#8a8470'; ctx.fillRect(-18, -6, 36, 22); ctx.fillStyle = '#c4553e'; for (const [x, y] of [[-8, 0], [6, 8], [12, -2]]) ctx.fillRect(x, y, 2.5, 2.5);
        for (const deg of [-40, -140, 140, 40]) { const a = deg * Math.PI / 180, x = Math.cos(a) * 54, y = Math.sin(a) * 54; ctx.save(); ctx.translate(x, y); ctx.rotate(a + Math.PI / 2); ctx.fillStyle = '#2b2d28'; ctx.fillRect(-10, -5, 20, 10); ctx.fillStyle = '#7fa48a'; ctx.fillRect(-7, -3, 14, 3); ctx.restore(); }
        for (const [x, y] of [[44, 26], [-46, 24]]) drawCrate(ctx, x, y);
        stencilAt(lv >= 5 ? 'FORT SCRAPLINE' : lv >= 4 ? 'HQ' : lv >= 3 ? 'COMMAND' : 'OPS', 0, 46, lv >= 5 ? 9 : 12);
      }
      break; }
    case 'barracks': {
      glowAt(0, -10, 70, 0.1);
      for (const deg of (lv >= 1 ? [-160, -132, -104, -76, -48, 34, 60, 140, 166] : [-132, -104, -76, 34, 140, 166]).filter(d => !B_('armory') || Math.abs(d + 158) > 22)) { const a = deg * Math.PI / 180; cotAt(Math.cos(a) * 68, Math.sin(a) * 68, a + Math.PI / 2); }
      ctx.fillStyle = '#2a2b27'; ctx.beginPath(); ctx.arc(0, 8, 9, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(220,120,60,.5)'; ctx.beginPath(); ctx.arc(0, 8, 3.5, 0, TAU); ctx.fill();
      for (const [x, y] of [[-24, 26], [26, 30], [-30, -16]]) drawCrate(ctx, x, y);
      if (lv >= 3) { ctx.save(); ctx.translate(600 - 655, 1455 - 1300); for (let i = 0; i < 7; i++) { const a = -Math.PI * 0.2 + i / 6 * Math.PI * 1.6, R = 44; cotAt(Math.cos(a) * R, Math.sin(a) * R, a + Math.PI / 2); } ctx.restore(); }
      stencilAt('BARRACKS', 0, 50, 10);
      break; }
    case 'garage': drawGarage(lv); break;
    case 'wyard': drawWalkerDepot(lv); break;
    case 'hangar': {
      // V25: drawn round roomOf('hangar'); the square hall is offset from it
      const H = MECH_HALL, ox = H.x - 1345, oy = H.y - 1305, tt = G ? G.t : 0;
      glowAt(ox - 50, oy - 50, 90, 0.11); glowAt(ox + 60, oy + 50, 80, 0.1);
      // the blast door on the west wall: two leaves run back into the rock, posts with lamps, a hazard sill
      { const dx = ox - H.hw, dy = oy; ctx.fillStyle = '#2b2c28'; for (const s of [-1, 1]) { ctx.fillRect(dx - 6, dy + s * 58 - 7, 14, 14); ctx.fillStyle = '#4a4c45'; ctx.fillRect(dx - 10, dy + s * 70 - 12, 10, 24); ctx.fillStyle = '#2b2c28'; }
        if (lv >= 1) { hazard(ctx, dx + 2, dy - 52, 6, 104); for (const s of [-1, 1]) { glowAt(dx + 4, dy + s * 58, 26, 0.18); ctx.fillStyle = '#e8d8a0'; ctx.fillRect(dx - 1, dy + s * 58 - 1.5, 3, 3); } } }
      if (lv === 0) {
        // the bare cave: a tent and drums along the south wall, out of everyone's way
        tentAt(ox - 52, oy + 86, 46, 26, '#46483a');
        for (const [x, y] of [[-96, 82], [-84, 92], [-104, 94]]) drumAt(ox + x, oy + y);
        ctx.fillStyle = '#5a3a1e'; ctx.fillRect(ox + 4, oy + 84, 24, 12);
      } else {
        // the gantry crane: rails along the north and south walls (here, on the floor); its bridge and hoist ride above
        // everything, the walkers included (V27: drawHangarCrane, called after the units in a mission)
        ctx.fillStyle = '#4a4c45'; for (const y of [oy - H.hh + 10, oy + H.hh - 10]) ctx.fillRect(ox - H.hw + 30, y - 3, 2 * H.hw - 44, 6);
        // a parts rack, tool chests and a welding cart on the south wall (V26: the north wall is the bays')
        { const rx = ox - H.hw + 14, ry = oy + H.hh - 22; ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.fillRect(rx + 3, ry + 3, 50, 12); ctx.fillStyle = '#3a3b36'; ctx.fillRect(rx, ry, 50, 12); ctx.fillStyle = '#6a6c63'; for (let k = 0; k < 6; k++) ctx.fillRect(rx + 2 + k * 8.2, ry + 2, 6, 3); ctx.fillStyle = '#7b5530'; for (let k = 0; k < 5; k++) ctx.fillRect(rx + 4 + k * 9, ry + 7, 5, 3); }
        for (const [x, y] of [[-34, H.hh - 18], [-18, H.hh - 18]]) { ctx.fillStyle = '#5a3a1e'; ctx.fillRect(ox + x - 6, oy + y - 6, 13, 12); ctx.fillStyle = '#7a5a3a'; ctx.fillRect(ox + x - 5, oy + y - 5, 11, 3); }
        { const wx = ox + 12, wy = oy + H.hh - 20; ctx.fillStyle = '#3c3d38'; ctx.fillRect(wx - 7, wy - 6, 14, 12); ctx.fillStyle = '#7a3a2a'; ctx.beginPath(); ctx.arc(wx - 2, wy, 3.5, 0, TAU); ctx.arc(wx + 3, wy, 3.5, 0, TAU); ctx.fill(); }
        stencilAt('MECH HANGAR', ox - 44, oy + H.hh - 34, 11);
        if (lv >= 2) drawShopLive(SHOP_C[0] - 1345, SHOP_C[1] - 1305, tt);   // V26: the shop itself is painted on the ground
      }
      { const [hx, hy] = roomOf('hangar'); ctx.save(); ctx.translate(-hx, -hy); drawParked('cave'); ctx.restore(); }
      if (lv >= 1 && ctx !== worldCtx) drawHangarCrane(ox, oy, tt);   // the HQ picture: over the parked walkers (in a mission: drawOverUnits)
      break; }
    case 'mine': {
      ctx.fillStyle = 'rgba(40,34,24,.45)'; ctx.fillRect(-72, -56, 144, 112);
      ctx.save(); ctx.translate(26, -14); ctx.scale(0.9, 0.9); drawRig({ x: 0, y: 0, spin: G ? G.t * 3 : 0.4, dead: b.dead }); ctx.restore();
      if (lv >= 2) { ctx.save(); ctx.translate(-44, 18); ctx.scale(0.78, 0.78); drawRig({ x: 0, y: 0, spin: G ? G.t * 3 + 1 : 1.4, dead: b.dead }); ctx.restore(); }
      for (const [x, y, r] of [[58, 30, 13], [58, 2, 11], ...(lv >= 2 ? [[-58, -30, 12]] : [])]) drawTank(ctx, x, y, r);
      ctx.strokeStyle = '#2b2c28'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(26, -14); ctx.lineTo(58, 2); ctx.lineTo(58, 30); ctx.stroke();
      gable(-28, -40, 30, 22, '#5e6052');   // V24: the pump shed used to sit on the second rig's tank
      break; }
    case 'med':
      if (lv <= 1) { canvasTent(0, 0, 70, 44, '#6e6c58'); redCross(-14, -10, 4); }
      else { gable(-6, 0, 92, 54, '#6f6f64'); redCross(-6, -14, 5); ventAt(28, -14); ctx.fillStyle = '#2b2c28'; ctx.fillRect(-14, 25, 16, 4); canvasTent(52, 6, 26, 40, '#6e6c58'); }
      break;
    case 'refinery': {
      ctx.fillStyle = 'rgba(40,36,28,.4)'; ctx.fillRect(-82, -66, 164, 132);
      gable(-38, -28, 74, 58, '#5f5d52', true); ventAt(-52, -40); ventAt(-24, -12);
      for (const [x, y] of [[36, -34], [36, 22]]) { ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.arc(x + 6, y + 7, 22, 0, TAU); ctx.fill(); const gr = ctx.createRadialGradient(x - 7, y - 7, 3, x, y, 22); gr.addColorStop(0, '#9a9d93'); gr.addColorStop(1, '#55584f'); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(x, y, 22, 0, TAU); ctx.fill(); ctx.strokeStyle = '#2b2d28'; ctx.lineWidth = 2; ctx.stroke(); ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(x, y, 14, 0, TAU); ctx.stroke(); }
      ctx.strokeStyle = '#6a6c63'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, -28); ctx.lineTo(14, -34); ctx.moveTo(0, -10); ctx.lineTo(14, 22); ctx.moveTo(-38, 2); ctx.lineTo(-56, 40); ctx.stroke();
      stackAt(-56, 42, 11); if (lv >= 2) stackAt(-28, 46, 11);
      stencilAt('REFINERY', -38, -24, 10, 'rgba(220,178,78,.45)');
      break; }
    case 'depot': {
      ctx.fillStyle = 'rgba(40,36,28,.4)'; ctx.fillRect(-80, -60, 160, 120);
      gable(-14, -14, 112, 66, '#5a5d50'); ventAt(-46, -32); ventAt(18, -32);
      ctx.fillStyle = '#4a4a42'; ctx.fillRect(42, -40, 30, 56); hazard(ctx, 42, -40, 30, 4);
      for (const y of [-30, -6]) { ctx.fillStyle = '#2b2c28'; ctx.fillRect(40, y, 3, 18); }
      for (const [x, y] of [[-66, 30], [-54, 30], [-60, 42], [-40, 34], [-28, 34], [-34, 46], [24, 34], [36, 34]]) drawCrate(ctx, x, y);
      stencilAt('DEPOT', -14, -9, 12, 'rgba(220,178,78,.45)');
      break; }
    case 'quarters': {
      ctx.fillStyle = 'rgba(40,36,28,.3)'; ctx.fillRect(-108, -98, 216, 196);
      const p = (pts, sd) => { const s0 = ctx; footpath(s0, pts, sd); };
      p([[-70, -40], [-70, 40], [60, 40]], 31); p([[20, -40], [20, 40]], 32); p([[60, 40], [92, 26], [100, 6]], 33);
      for (const [x, y] of [[-70, -62], [20, -62]]) { gable(x, y, 72, 36, '#6a5f50'); ventAt(x + 20, y - 8); }
      gable(-70, 8, 72, 36, '#6a5f50'); ventAt(-50, 0);
      quonset(42, 6, 100, 42, '#5c5f55'); stencilAt('MESS', 42, 11, 11, 'rgba(220,178,78,.45)');
      for (let r = 0; r < 4; r++) { ctx.fillStyle = r % 2 ? 'rgba(52,72,40,.8)' : 'rgba(64,86,46,.75)'; ctx.fillRect(0, 54 + r * 9, 70, 5); }
      for (const [x, y] of [[-30, 68], [-14, 68]]) { ctx.fillStyle = '#5a4630'; ctx.fillRect(x - 7, y - 3, 14, 6); }
      break; }
    case 'armory': drawArmory(lv); break;
    case 'power': drawPower(lv); break;
    case 'training': drawTraining(lv); break;
  }
  if (!b.dead && founded() && bldQueued(t)) drawScaffold(scaffoldSize(t), t.length * 7 + lv);   // V23: being upgraded tonight
  ctx.restore();
  if (b.dead) { ctx.fillStyle = 'rgba(12,10,8,.6)'; ctx.beginPath(); ctx.arc(b.x, b.y, (b.r || 40) + 8, 0, TAU); ctx.fill(); }
}
// o: where base (0, 0) sits in the world (BOFF on the live base map; see p_basemap.js)
function buildBase(o) {
  const X = o ? o.x : 0, Y = o ? o.y : 0, B = { x: BASE_B.x + X, y: BASE_B.y + Y }, blds = [];
  for (const id of BASE_ENT) {
    if (!isBuilt(id)) continue;
    const lv = B_(id), [dx, dy] = bldCore(id), hp = id === 'cmd' ? 3000 + 600 * (lv - 1) : 900;
    blds.push(addStruct({ kind: 'bld', type: id, lv, x: B.x + dx, y: B.y + dy, r: bldRadius(id, lv), hp, maxHp: hp, sight: id === 'cmd' ? 200 : BLD[id].cave ? 170 : 150, name: BLD[id].name.toLowerCase() }));
  }
  // V26: the wall goes in before the guns, so a gun on its platform is drawn on top of the wall
  const rg = B_('walls') && wallBox() ? addWallLine(wallPts().map(([x, y]) => [x + X, y + Y]), { team: 'p', style: WALL_STYLE[B_('walls')], gate: wallGate().map(gt => ({ ...gt, x: gt.x + X, y: gt.y + Y })), cx: 1000 + X, cy: 900 + Y }) : null;
  if (rg) rg.baseWall = true;   // V27: drawn smooth-topped (drawBaseWallSeg)
  const fl = B_('defense') >= 3, tp = turretPlats(), tw = towerPlats(), plats = [];
  turretRing().forEach(([x, y], i) => { const e = addStruct({ kind: 'turret', x: x + X, y: y + Y, r: 12, hp: 300, maxHp: 300, sight: fl ? 260 : 200, aim: Math.atan2(y - 600, x - 1000), cd: 0, think: rr(0, 0.3), target: null }); if (tp[i]) plats.push({ ...tp[i], x: x + X, y: y + Y, ent: e }); });
  wallTowers().forEach(([x, y], i) => { const e = addStruct({ kind: 'turret', tower: true, x: x + X, y: y + Y, r: 16, hp: 700, maxHp: 700, sight: 380, aim: -Math.PI / 2, cd: 0, think: rr(0, 0.3), target: null }); if (tw[i]) plats.push({ ...tw[i], x: x + X, y: y + Y, ent: e }); });
  if (rg) { for (const p of plats) { let bs = null, bd = 1e9; for (const sg of rg.segs) { const d = segDist(p.x, p.y, sg.ax, sg.ay, sg.bx, sg.by); if (d < bd) { bd = d; bs = sg; } } p.seg = bs; } rg.plats = plats; }
  { const outW = CTX && CTX.walker !== undefined ? CTX.walker : 'mule'; for (const id of caveWalkers()) if (id !== outW) { const p = walkerBay(id); obstacles.push({ x: p.x + X, y: p.y + Y, r: 22 }); } }   // V25: parked walkers are solid
  return blds;
}
// ---------- yard clutter: each piece shows up with the command post level that clears its ground ----------
// positions were checked against every road, building, turret and the cliff at each level they exist
function yardProps() {
  const cmd = B_('cmd'), py = perimBox().y0, out = [];
  const P = (L, k, x, y, obst) => { if (cmd >= L) out.push({ k, x, y, obst: obst || [] }); };
  P(1, 'crates', 1132, 1074); P(1, 'drums', 814, 1000); P(1, 'gen', 1162, 1084, [[1162, 1084, 9]]); P(1, 'jeep', 1336, 826, [[1336, 826, 12]]); P(1, 'light', 960, 800);
  P(2, 'tires', 1412, 1016); P(2, 'loo', 812, 1050); P(2, 'pallets', 1376, 994); P(2, 'reel', 1440, 990);
  P(3, 'tower', 905, 705, [[905, 705, 17]]); P(3, 'guard', 948, py + 72, [[948, py + 72, 12]]); P(3, 'parked', 1112, 712, [[1094, 700, 12], [1094, 724, 12], [1130, 700, 12], [1130, 724, 12]]); P(3, 'sandpile', 1110, 610);
  P(4, 'lumber', 1735, 700, [[1721, 700, 14], [1749, 700, 14]]); P(4, 'scrap', 1722, 585, [[1722, 585, 22]]); P(4, 'crates', 330, 838); P(4, 'crates', 520, 985); P(4, 'tarp', 1735, 515, [[1735, 515, 16]]);
  P(5, 'tower', 1738, 452, [[1738, 452, 17]]);   /* V27: a step west, its shadow clear of the road */ P(5, 'tentS', 390, 488, [[390, 488, 18]]); P(5, 'tentS', 460, 488, [[460, 488, 18]]); if (B_('wyard')) { P(5, 'flatbed', 1222, 486, [[1208, 486, 12], [1236, 486, 12]]); P(5, 'crates', 1268, 532); }   /* V27: the crates off the Mule's footprints, by the truck */ else { P(5, 'flatbed', 1470, 495, [[1456, 495, 12], [1484, 495, 12]]); P(5, 'crates', 1300, 500); } P(5, 'fire', 560, 500);
  return out;
}
function drawJeep(x, y, a) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(a);
  ctx.fillStyle = 'rgba(0,0,0,.35)'; rrect(ctx, -13, -5, 32, 18, 3); ctx.fill();
  ctx.fillStyle = '#161714'; for (const ax of [-9, 9]) { ctx.fillRect(ax - 4, -10, 8, 3); ctx.fillRect(ax - 4, 7, 8, 3); }
  ctx.fillStyle = '#5d6345'; rrect(ctx, -16, -8, 32, 16, 3); ctx.fill();
  ctx.fillStyle = '#4c5238'; ctx.fillRect(5, -7, 10, 14);
  ctx.fillStyle = '#1a1f20'; ctx.fillRect(1, -7, 3, 14);
  ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.fillRect(-14, -6, 13, 12);
  ctx.fillStyle = '#1d1e1b'; ctx.beginPath(); ctx.arc(-17, 0, 4, 0, TAU); ctx.fill();
  ctx.restore();
}
function waterTower(x, y) {
  ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(x + 18, y + 22, 16, 14, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#2b2c28'; ctx.lineWidth = 2;
  for (const [dx, dy] of [[-12, -12], [12, -12], [-12, 12], [12, 12]]) { ctx.beginPath(); ctx.moveTo(x + dx, y + dy); ctx.lineTo(x + dx * 0.5, y + dy * 0.5); ctx.stroke(); ctx.fillStyle = '#2b2c28'; ctx.fillRect(x + dx - 2, y + dy - 2, 4, 4); }
  const gr = ctx.createRadialGradient(x - 5, y - 5, 2, x, y, 15); gr.addColorStop(0, '#8a8d84'); gr.addColorStop(1, '#4f524b');
  ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(x, y, 15, 0, TAU); ctx.fill(); ctx.strokeStyle = '#2b2d28'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.strokeStyle = 'rgba(0,0,0,.3)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(x, y, 9, 0, TAU); ctx.stroke();
  ctx.fillStyle = '#3a3b36'; ctx.fillRect(x - 2.5, y - 2.5, 5, 5);
}
function logPile(x, y, n, len) {
  for (let i = 0; i < n; i++) {
    const yy = y - (n - 1) * 3.5 + i * 7;
    ctx.fillStyle = 'rgba(0,0,0,.3)'; rrect(ctx, x - len / 2 + 3, yy - 2, len, 7, 3); ctx.fill();
    ctx.fillStyle = i % 2 ? '#6b5636' : '#5e4a2e'; rrect(ctx, x - len / 2, yy - 3.5, len, 7, 3.5); ctx.fill();
    ctx.fillStyle = '#8a7350'; ctx.beginPath(); ctx.arc(x + len / 2 - 3, yy, 3, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(60,44,24,.6)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.arc(x + len / 2 - 3, yy, 1.6, 0, TAU); ctx.stroke();
  }
}
function drawProp(d) {
  const { x, y } = d, rnd = mulberry32((x * 7 + y * 13) | 0);
  switch (d.k) {
    case 'crates': for (const [ox, oy] of [[-9, -4], [4, -6], [-3, 6], [11, 5], [-14, 8]]) drawCrate(ctx, x + ox, y + oy); break;
    case 'drums': for (const [ox, oy] of [[-6, -4], [5, -5], [0, 5], [-10, 6], [9, 6]]) drumAt(x + ox, y + oy); break;
    case 'gen': {
      ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(x - 9, y - 4, 22, 14); ctx.fillStyle = '#5d6345'; ctx.fillRect(x - 11, y - 7, 22, 14);
      ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 1; for (let k = -7; k <= -1; k += 2) { ctx.beginPath(); ctx.moveTo(x + k, y - 5); ctx.lineTo(x + k, y + 5); ctx.stroke(); }
      ctx.fillStyle = '#2b2c28'; ctx.beginPath(); ctx.arc(x + 6, y - 2, 2.5, 0, TAU); ctx.fill(); hazard(ctx, x + 3, y + 3, 7, 3);
      ctx.strokeStyle = '#1d1e1b'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x - 11, y + 2); ctx.bezierCurveTo(x - 24, y + 6, x - 30, y - 4, x - 46, y + 4); ctx.stroke();
      break; }
    case 'jeep': drawJeep(x, y, -Math.PI / 2); break;
    case 'light': floodAt(ctx, x, y); break;
    case 'tires': for (const [ox, oy] of [[-6, -3], [5, -4], [0, 5], [10, 4]]) { ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.arc(x + ox + 1.5, y + oy + 2, 6.5, 0, TAU); ctx.fill(); ctx.fillStyle = '#1d1e1b'; ctx.beginPath(); ctx.arc(x + ox, y + oy, 6.5, 0, TAU); ctx.fill(); ctx.fillStyle = '#3a3b36'; ctx.beginPath(); ctx.arc(x + ox, y + oy, 2.6, 0, TAU); ctx.fill(); } break;
    case 'loo': for (const ox of [-6, 6]) { ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(x + ox - 3, y - 2, 10, 10); ctx.fillStyle = '#4a5a66'; ctx.fillRect(x + ox - 5, y - 5, 10, 10); ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(x + ox - 5, y - 5, 10, 3); ctx.fillStyle = '#2b2c28'; ctx.fillRect(x + ox - 1, y - 1, 2, 2); } break;
    case 'pallets': {
      for (const [ox, oy, sacks] of [[-8, -3, 1], [9, 2, 0]]) {
        ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.fillRect(x + ox - 7, y + oy - 5, 16, 14); ctx.fillStyle = '#8a7350'; for (let k = -8; k <= 6; k += 4) ctx.fillRect(x + ox - 8, y + oy + k * 0.8 - 1, 16, 2.4);
        if (sacks) for (const [sx, sy] of [[-4, -3], [3, -3], [-4, 3], [3, 3]]) { ctx.fillStyle = '#a2967a'; rrect(ctx, x + ox + sx - 3.5, y + oy + sy - 2.5, 7, 5, 2); ctx.fill(); }
      }
      break; }
    case 'reel': { ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.arc(x + 2, y + 3, 8, 0, TAU); ctx.fill(); ctx.fillStyle = '#6b5636'; ctx.beginPath(); ctx.arc(x, y, 8, 0, TAU); ctx.fill(); ctx.fillStyle = '#1d1e1b'; ctx.beginPath(); ctx.arc(x, y, 5.5, 0, TAU); ctx.fill(); ctx.fillStyle = '#8a7350'; ctx.beginPath(); ctx.arc(x, y, 2, 0, TAU); ctx.fill(); break; }
    case 'tower': waterTower(x, y); break;
    case 'guard': {
      gable(x, y, 28, 20, '#5c5f55', true); ctx.fillStyle = '#1a1f20'; ctx.fillRect(x + 13, y - 6, 2, 12);
      // a boom barrier, raised, on the edge of the main road
      ctx.fillStyle = '#3a3b36'; ctx.fillRect(x + 20, y - 4, 6, 8);
      ctx.save(); ctx.beginPath(); ctx.rect(x + 21, y - 54, 4, 52); ctx.clip(); for (let k = 0; k < 7; k++) { ctx.fillStyle = k % 2 ? '#c4553e' : '#d8d0a6'; ctx.fillRect(x + 21, y - 54 + k * 8, 4, 8); } ctx.restore();
      break; }
    case 'parked': drawTruck(1094, 712, -Math.PI / 2, 'box'); drawTruck(1130, 712, -Math.PI / 2, 'tank'); break;
    case 'flatbed': drawTruck(x, y, 0, 'flat'); break;
    case 'sandpile': for (let r = 0; r < 3; r++) sandbagLine(ctx, x - 16 + r * 3, y - 6 + r * 6, x + 16 - r * 3, y - 6 + r * 6, 1); break;
    case 'lumber': logPile(x - 14, y, 3, 30); logPile(x + 15, y + 2, 2, 26); break;
    case 'scrap': {
      for (let i = 0; i < 14; i++) { const a = rnd() * TAU, d0 = rnd() * 18, px = x + Math.cos(a) * d0, pY = y + Math.sin(a) * d0 * 0.8, w = 6 + rnd() * 12, h = 3 + rnd() * 6; ctx.save(); ctx.translate(px, pY); ctx.rotate(rnd() * 3); ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.fillRect(-w / 2 + 2, -h / 2 + 2, w, h); ctx.fillStyle = ['#5a5c55', '#6b4a32', '#4a4c45', '#7a5a3a'][i % 4]; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.restore(); }
      ctx.fillStyle = '#3a3b36'; ctx.fillRect(x - 6, y - 5, 13, 10); ctx.fillStyle = '#2b2c28'; for (const ox of [-3, 1, 5]) ctx.fillRect(x + ox - 1, y - 4, 2, 8);
      for (const [ox, oy] of [[-20, 10], [-14, 14]]) { ctx.fillStyle = '#1d1e1b'; ctx.beginPath(); ctx.arc(x + ox, y + oy, 5, 0, TAU); ctx.fill(); }
      break; }
    case 'tarp': {
      ctx.fillStyle = 'rgba(0,0,0,.35)'; rrect(ctx, x - 17, y - 9, 40, 26, 6); ctx.fill();
      ctx.fillStyle = '#4e5338'; rrect(ctx, x - 20, y - 13, 40, 26, 7); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.06)'; rrect(ctx, x - 20, y - 13, 40, 11, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(30,26,18,.7)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x - 20, y - 13); ctx.lineTo(x + 20, y + 13); ctx.moveTo(x + 20, y - 13); ctx.lineTo(x - 20, y + 13); ctx.moveTo(x, y - 15); ctx.lineTo(x, y + 15); ctx.stroke();
      break; }
    case 'tentS': canvasTent(x, y, 44, 28, '#5f5f48'); break;
    case 'fire': {
      for (const a of [0.3, 2.4, 4.4]) { ctx.save(); ctx.translate(x + Math.cos(a) * 16, y + Math.sin(a) * 16); ctx.rotate(a + Math.PI / 2); ctx.fillStyle = '#5e4a2e'; rrect(ctx, -9, -2.5, 18, 5, 2.5); ctx.fill(); ctx.restore(); }
      const gr = ctx.createRadialGradient(x, y, 0, x, y, 22); gr.addColorStop(0, 'rgba(230,140,60,.28)'); gr.addColorStop(1, 'rgba(230,140,60,0)'); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(x, y, 22, 0, TAU); ctx.fill();
      for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; ctx.fillStyle = '#4a4943'; ctx.beginPath(); ctx.arc(x + Math.cos(a) * 6.5, y + Math.sin(a) * 6.5, 2.2, 0, TAU); ctx.fill(); }
      ctx.fillStyle = '#2a1a10'; ctx.beginPath(); ctx.arc(x, y, 4.5, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(220,120,60,.65)'; ctx.beginPath(); ctx.arc(x, y, 2.2, 0, TAU); ctx.fill();
      break; }
  }
}
// ---------- the training ground: firing lanes along the top, an assault course and drill square below ----------
function drawTraining(lv) {
  // origin is the middle of the 280 x 150 plot
  ctx.fillStyle = 'rgba(96,84,60,.35)'; ctx.fillRect(-140, -75, 280, 150);
  ctx.strokeStyle = 'rgba(40,34,24,.45)'; ctx.lineWidth = 1; ctx.strokeRect(-140, -75, 280, 150);
  // backstop berm at the west end
  ctx.fillStyle = '#3e3527'; rrect(ctx, -140, -72, 16, 70, 6); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.05)'; ctx.fillRect(-138, -70, 5, 66);
  // four lanes
  ctx.strokeStyle = 'rgba(220,206,160,.28)'; ctx.lineWidth = 1; ctx.setLineDash([5, 5]);
  for (let k = 0; k <= 4; k++) { const yy = -70 + k * 16; ctx.beginPath(); ctx.moveTo(-120, yy); ctx.lineTo(78, yy); ctx.stroke(); }
  ctx.setLineDash([]);
  for (let k = 0; k < 4; k++) {
    const yy = -62 + k * 16;
    ctx.fillStyle = '#2b2c28'; ctx.fillRect(-117, yy - 5, 2, 10);
    ctx.fillStyle = '#d8d0a6'; ctx.fillRect(-114, yy - 5, 4, 10); ctx.fillStyle = '#2b2c28'; ctx.fillRect(-113, yy - 1.5, 2, 3);
    for (const dx of [-60, -10]) { ctx.fillStyle = 'rgba(220,206,160,.4)'; ctx.fillRect(dx, yy - 0.5, 4, 1); }
  }
  // firing line: sandbags and a shade roof, range hut at the east end
  sandbagLine(ctx, 82, -70, 82, -6, 1);
  ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.fillRect(92, -66, 14, 62); ctx.fillStyle = '#5a5d50'; ctx.fillRect(88, -70, 14, 62); ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = 1; for (let k = -66; k < -8; k += 6) { ctx.beginPath(); ctx.moveTo(88, k); ctx.lineTo(102, k); ctx.stroke(); }
  gable(122, -28, 30, 34, '#5c5f55', true); stencilAt('RANGE', 122, -24, 8, 'rgba(220,178,78,.5)');
  footpath(ctx, [[122, -10], [122, 14], [140, 20]], 41);
  if (lv >= 2) {
    // assault course: log hurdles, a climbing wall, a tyre run, a crawl net
    for (const xx of [-118, -100, -82]) logPile(xx, 30, 1, 16);
    ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(-60, 18, 8, 32); ctx.fillStyle = '#6b5636'; ctx.fillRect(-64, 14, 8, 32); ctx.strokeStyle = 'rgba(40,28,14,.6)'; ctx.lineWidth = 1; for (let k = 18; k < 46; k += 5) { ctx.beginPath(); ctx.moveTo(-64, k); ctx.lineTo(-56, k); ctx.stroke(); }
    for (let i = 0; i < 5; i++) for (const s of [-5, 5]) { ctx.fillStyle = '#1d1e1b'; ctx.beginPath(); ctx.arc(-34 + i * 11, 32 + s, 4.6, 0, TAU); ctx.fill(); ctx.fillStyle = '#3a3b36'; ctx.beginPath(); ctx.arc(-34 + i * 11, 32 + s, 1.8, 0, TAU); ctx.fill(); }
    ctx.strokeStyle = 'rgba(70,64,48,.85)'; ctx.lineWidth = 1; for (let k = 0; k <= 8; k++) { ctx.beginPath(); ctx.moveTo(26 + k * 4, 16); ctx.lineTo(26 + k * 4, 50); ctx.stroke(); } for (let k = 0; k <= 8; k++) { ctx.beginPath(); ctx.moveTo(26, 16 + k * 4.25); ctx.lineTo(58, 16 + k * 4.25); ctx.stroke(); }
    footpath(ctx, [[-128, 58], [-20, 60], [70, 56]], 42);
    // drill square with a flag
    ctx.fillStyle = 'rgba(85,85,77,.75)'; ctx.fillRect(76, 8, 58, 56); ctx.strokeStyle = 'rgba(220,206,160,.3)'; ctx.lineWidth = 1; ctx.strokeRect(80, 12, 50, 48);
    ctx.fillStyle = '#2b2c28'; ctx.beginPath(); ctx.arc(105, 36, 2.5, 0, TAU); ctx.fill(); ctx.fillStyle = '#c87430'; ctx.fillRect(106, 26, 14, 9); ctx.fillStyle = '#1b0f05'; ctx.fillRect(110, 29, 5, 3);
    stencilAt('DRILL', 105, 56, 7, 'rgba(220,206,160,.3)');
  } else {
    for (const [xx, yy] of [[-90, 30], [-40, 40], [20, 26]]) { ctx.fillStyle = '#2b2c28'; ctx.fillRect(xx - 1, yy - 6, 2, 12); ctx.fillStyle = '#6b5636'; ctx.fillRect(xx - 5, yy - 8, 10, 4); }
    drawCrate(ctx, 96, 30); drawCrate(ctx, 108, 36);
  }
}
// ---------- inside the mountain: the armory gallery and the power plant ----------
const ARMORY_C = [400, 1215], POWER_C = [1640, 1210], VENT_C = [1712, 1446];
function paintNewCaves(g) {
  const s0 = ctx; ctx = g;
  if (B_('armory')) {
    const [x, y] = ARMORY_C;
    g.fillStyle = '#3f3e38'; g.beginPath(); g.arc(x, y, 62, 0, TAU); g.fill();
    g.strokeStyle = 'rgba(0,0,0,.28)'; g.lineWidth = 1; for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(x + k * 24, y - 58); g.lineTo(x + k * 24, y + 58); g.stroke(); }
    hazard(g, 520, 1228, 6, 34);
    if (B_('armory') >= 2) paintGunsmith(g);   // V26: the gunsmith's workshop (it was a firing tunnel)
  }
  if (B_('power')) {
    const [x, y] = POWER_C;
    g.fillStyle = '#3e3f3a'; g.beginPath(); g.arc(x, y, 72, 0, TAU); g.fill();
    g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 1; for (let k = x - 66; k <= x + 66; k += 22) { g.beginPath(); g.moveTo(k, y - 66); g.lineTo(k, y + 66); g.stroke(); } for (let k = y - 66; k <= y + 66; k += 22) { g.beginPath(); g.moveTo(x - 66, k); g.lineTo(x + 66, k); g.stroke(); }
    // cable runs along the tunnel back to the hangar and the main hall
    g.strokeStyle = '#1d1e1b'; g.lineWidth = 2.4; for (const o of [-16, -11]) { g.beginPath(); g.moveTo(x - 40, y + o + 20); g.lineTo(1566, 1232 + o); g.lineTo(1462, 1281 + o); g.lineTo(1462, 1176); g.stroke(); }   // V25: along the new tunnel, then up the hangar's east wall
    g.strokeStyle = 'rgba(220,178,78,.4)'; g.lineWidth = 1; g.beginPath(); g.moveTo(1566, 1248); g.lineTo(1468, 1294); g.stroke();
    if (B_('power') >= 2) {
      const [vx, vy] = VENT_C;
      g.fillStyle = '#3a3630'; g.beginPath(); g.arc(vx, vy, 48, 0, TAU); g.fill();
      // twin pipes from the hot rock up to the plant
      for (const o of [-7, 7]) { g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = 6; g.beginPath(); g.moveTo(vx + o + 2, vy - 10); g.lineTo(1666 + o + 2, 1290); g.lineTo(x + 30 + o + 2, y + 24); g.stroke(); g.strokeStyle = '#7d8077'; g.lineWidth = 4.5; g.beginPath(); g.moveTo(vx + o, vy - 12); g.lineTo(1666 + o, 1288); g.lineTo(x + 30 + o, y + 22); g.stroke(); }
    }
  }
  ctx = s0;
}
function drawArmory(lv) {
  glowAt(0, 0, 66, 0.12);
  // shell crates stacked round the north wall, rocket racks on the south
  for (const deg of [-150, -122, -94, -66, -38]) { const a = deg * Math.PI / 180; ctx.save(); ctx.translate(Math.cos(a) * 46, Math.sin(a) * 46); ctx.rotate(a + Math.PI / 2); for (const [ox, oy] of [[-7, 0], [3, 0], [-2, 7]]) { ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(ox - 3, oy - 2, 10, 7); ctx.fillStyle = '#4e5338'; ctx.fillRect(ox - 4.5, oy - 3, 9, 6); ctx.fillStyle = 'rgba(220,178,78,.55)'; ctx.fillRect(ox - 4.5, oy - 0.5, 9, 1); } ctx.restore(); }
  for (const deg of [42, 68, 94]) { const a = deg * Math.PI / 180; ctx.save(); ctx.translate(Math.cos(a) * 44, Math.sin(a) * 44); ctx.rotate(a + Math.PI / 2); ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(-14, -2, 30, 9); ctx.fillStyle = '#3a3b36'; ctx.fillRect(-16, -4, 30, 9); ctx.fillStyle = '#7d8077'; for (const oy of [-2, 1.5]) ctx.fillRect(-14, oy, 26, 2.2); ctx.fillStyle = '#9a3f33'; ctx.fillRect(10, -3, 3, 7); ctx.restore(); }
  if (lv >= 2) {
    // gun racks on the east wall and a gunsmith's bench in the middle
    for (const deg of [-14, 10, 150, 176]) { const a = deg * Math.PI / 180; ctx.save(); ctx.translate(Math.cos(a) * 50, Math.sin(a) * 50); ctx.rotate(a + Math.PI / 2); ctx.fillStyle = '#4a3a26'; ctx.fillRect(-14, -3, 28, 6); ctx.strokeStyle = '#1d1e1b'; ctx.lineWidth = 1.4; for (let k = -11; k <= 11; k += 4.4) { ctx.beginPath(); ctx.moveTo(k, -2); ctx.lineTo(k, 9); ctx.stroke(); } ctx.restore(); }
    ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(-12, -4, 30, 14); ctx.fillStyle = '#5a4630'; ctx.fillRect(-15, -7, 30, 14); ctx.fillStyle = '#2b2c28'; ctx.fillRect(-11, -4, 9, 3); ctx.fillRect(2, -1, 10, 2); ctx.fillStyle = '#7d8077'; ctx.fillRect(-10, 2, 6, 2);
    stencilAt('ARMORY', 0, 34, 10, 'rgba(220,178,78,.5)');
  } else { drawCrate(ctx, -8, 4); drawCrate(ctx, 6, 8); stencilAt('MAGAZINE', 0, 34, 9, 'rgba(220,178,78,.5)'); }
}
function drawPower(lv) {
  glowAt(0, 0, 76, 0.12);
  // three diesel sets: radiator grilles, exhaust stacks, a cable out of each
  for (const gy of [-34, -6, 22]) {
    ctx.fillStyle = 'rgba(0,0,0,.38)'; ctx.fillRect(-38, gy - 4, 42, 20); ctx.fillStyle = '#5d6345'; ctx.fillRect(-42, gy - 8, 42, 18);
    ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 1; for (let k = -39; k <= -29; k += 2.5) { ctx.beginPath(); ctx.moveTo(k, gy - 6); ctx.lineTo(k, gy + 8); ctx.stroke(); }
    ctx.fillStyle = '#2b2c28'; ctx.beginPath(); ctx.arc(-8, gy - 2, 3, 0, TAU); ctx.fill(); hazard(ctx, -22, gy + 4, 12, 3);
    ctx.fillStyle = 'rgba(220,206,160,.45)'; ctx.font = '6px "IBM Plex Mono", monospace'; ctx.textAlign = 'left'; ctx.fillText('G' + ((gy + 34) / 28 + 1), -40, gy - 1);
  }
  // switchgear on the east side
  ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(26, 22, 30, 18); ctx.fillStyle = '#4c4e45'; ctx.fillRect(22, 18, 30, 18);
  for (const [lx, ly, c] of [[27, 23, '#7fa48a'], [33, 23, '#7fa48a'], [39, 23, '#c87430'], [45, 23, '#7fa48a']]) { ctx.fillStyle = c; ctx.fillRect(lx, ly, 3, 3); }
  ctx.fillStyle = '#2b2c28'; ctx.fillRect(25, 29, 24, 4);
  if (lv >= 2) {
    // the turbine fed from the geothermal shaft
    ctx.fillStyle = 'rgba(0,0,0,.38)'; rrect(ctx, 18, -48, 38, 54, 12); ctx.fill();
    const gr = ctx.createLinearGradient(14, 0, 52, 0); gr.addColorStop(0, '#5a5c55'); gr.addColorStop(0.5, '#8a8d84'); gr.addColorStop(1, '#4a4c45'); ctx.fillStyle = gr; rrect(ctx, 14, -52, 38, 54, 12); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,.3)'; ctx.lineWidth = 1; for (let k = -44; k < 0; k += 7) { ctx.beginPath(); ctx.moveTo(16, k); ctx.lineTo(50, k); ctx.stroke(); }
    ctx.fillStyle = '#c87430'; ctx.fillRect(30, -56, 6, 4);
    // the vent chamber below: hot rock glowing through a crack
    const vx = VENT_C[0] - POWER_C[0], vy = VENT_C[1] - POWER_C[1], fl = 0.8 + 0.2 * Math.sin((G ? G.t : 0) * 2.2);
    const vg = ctx.createRadialGradient(vx, vy, 0, vx, vy, 40); vg.addColorStop(0, `rgba(240,120,40,${0.42 * fl})`); vg.addColorStop(0.5, `rgba(200,80,30,${0.16 * fl})`); vg.addColorStop(1, 'rgba(200,80,30,0)'); ctx.fillStyle = vg; ctx.beginPath(); ctx.arc(vx, vy, 40, 0, TAU); ctx.fill();
    ctx.strokeStyle = `rgba(255,170,80,${0.85 * fl})`; ctx.lineWidth = 2; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(vx - 20, vy + 6); ctx.lineTo(vx - 8, vy - 2); ctx.lineTo(vx - 2, vy + 4); ctx.lineTo(vx + 10, vy - 6); ctx.lineTo(vx + 22, vy + 2); ctx.stroke();
    ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(vx - 8, vy - 2); ctx.lineTo(vx - 12, vy - 12); ctx.moveTo(vx + 10, vy - 6); ctx.lineTo(vx + 14, vy + 10); ctx.stroke();
    for (const [ox, oy] of [[-26, -20], [24, -22]]) { ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.arc(vx + ox + 3, vy + oy + 4, 9, 0, TAU); ctx.fill(); ctx.fillStyle = '#6a6c63'; ctx.beginPath(); ctx.arc(vx + ox, vy + oy, 9, 0, TAU); ctx.fill(); ctx.strokeStyle = '#2b2d28'; ctx.lineWidth = 1.5; ctx.stroke(); }
    hazard(ctx, vx - 30, vy + 22, 60, 4);
    stencilAt('GEOTHERMAL', vx, vy + 40, 8, 'rgba(220,178,78,.5)');
    stencilAt('POWER PLANT', 0, 62, 10, 'rgba(220,178,78,.5)');
  } else {
    for (const [tx, ty] of [[34, -30], [36, -2]]) drawTank(ctx, tx, ty, 11);
    stencilAt('GENERATORS', 0, 62, 9, 'rgba(220,178,78,.5)');
  }
}

// ---------- the Hangar: a square shed east of the air wing. A translucent roof: covered, but you can see the vehicles inside ----------
function drawGarage(lv) {
  const { w, h } = GARAGE, x0 = -w / 2, y0 = -h / 2, x1 = w / 2, y1 = h / 2;
  bShadow(x0, y0, w, h);
  // concrete floor with expansion joints and oil stains
  ctx.fillStyle = '#4b4c46'; ctx.fillRect(x0, y0, w, h);
  ctx.strokeStyle = 'rgba(0,0,0,.22)'; ctx.lineWidth = 1;
  for (let x = x0 + 25; x < x1; x += 25) { ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, y1); ctx.stroke(); }
  for (let y = y0 + 25; y < y1; y += 25) { ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke(); }
  for (const [ox, oy, r] of [[-40, -20, 11], [52, -14, 8], [-8, 40, 9]]) { ctx.fillStyle = 'rgba(14,12,10,.32)'; ctx.beginPath(); ctx.ellipse(ox, oy, r, r * 0.7, 0.5, 0, TAU); ctx.fill(); }
  glowAt(0, -30, 120, 0.1);
  // the two walker bays along the north wall
  GARAGE_BAYS.forEach(([bx, by], i) => {
    ctx.fillStyle = 'rgba(0,0,0,.14)'; ctx.fillRect(bx - 38, by - 42, 76, 84);
    ctx.strokeStyle = 'rgba(220,178,78,.55)'; ctx.lineWidth = 2.5; ctx.strokeRect(bx - 38, by - 42, 76, 84); hazard(ctx, bx - 38, by + 38, 76, 4);
    ctx.fillStyle = 'rgba(220,178,78,.6)'; ctx.font = '8px "Saira Stencil One", Impact, sans-serif'; ctx.textAlign = 'left'; ctx.fillText(String(i + 1), bx - 34, by - 32);
  });
  // a parts rack on the west wall, tool chests by the east wall, a gantry rail over the bays
  ctx.fillStyle = '#3a3b36'; ctx.fillRect(x0 + 8, -10, 10, 60); ctx.fillStyle = '#6a6c63'; for (let y = -6; y < 48; y += 9) ctx.fillRect(x0 + 9, y, 8, 3);
  for (const [x, y] of [[x1 - 16, -2], [x1 - 16, 14]]) { ctx.fillStyle = '#5a3a1e'; ctx.fillRect(x - 6, y - 5, 12, 10); ctx.fillStyle = '#7a5a3a'; ctx.fillRect(x - 5, y - 4, 10, 3); }
  ctx.fillStyle = '#4a4c45'; ctx.fillRect(x0 + 6, y0 + 4, w - 12, 4);
  // the Pony room in the south-east corner: its own floor, two marked spots
  ctx.fillStyle = '#42433e'; ctx.fillRect(30, 26, x1 - 30, y1 - 26);
  PONY_SPOTS.forEach(([px, py]) => { ctx.strokeStyle = 'rgba(220,178,78,.4)'; ctx.lineWidth = 1.5; ctx.strokeRect(px - 13, py - 16, 26, 32); });
  stencilAt('PONIES', 61, 40, 8, 'rgba(220,178,78,.5)');
  // walls: outer walls with the big door and the Pony door in the south wall, inner walls round the Pony room
  ctx.fillStyle = '#3a3c36';
  ctx.fillRect(x0, y0, w, 7); ctx.fillRect(x0, y0, 7, h); ctx.fillRect(x1 - 7, y0, 7, h);
  ctx.fillRect(x0, y1 - 7, 18, 7); ctx.fillRect(22, y1 - 7, 18, 7); ctx.fillRect(88, y1 - 7, 12, 7);
  ctx.fillRect(30, 26, x1 - 30, 5); ctx.fillRect(30, 26, 5, y1 - 26);
  hazard(ctx, -82, y1 - 4, 104, 4); hazard(ctx, 40, y1 - 4, 48, 4);
  // what is parked here, under the roof
  ctx.save(); ctx.translate(-GARAGE.x, -GARAGE.y); drawParked('garage'); ctx.restore();
  // the roof: a steel frame with translucent panels, so the bays show through
  ctx.fillStyle = 'rgba(150,154,144,.16)'; ctx.fillRect(x0, y0, w, h);
  ctx.strokeStyle = 'rgba(255,255,255,.05)'; ctx.lineWidth = 1; for (let x = x0 + 4; x < x1; x += 6) { ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, y1); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(32,34,30,.65)'; ctx.lineWidth = 3; for (let y = y0 + 38; y < y1; y += 38) { ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke(); }
  ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, y0); ctx.lineTo(0, y1); ctx.stroke();
  ctx.strokeStyle = 'rgba(32,34,30,.35)'; ctx.lineWidth = 1.2; for (let y = y0; y < y1 - 1; y += 38) { ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(0, y + 38); ctx.lineTo(x1, y); ctx.stroke(); }
  ctx.strokeStyle = '#2a2b27'; ctx.lineWidth = 4; ctx.strokeRect(x0 + 2, y0 + 2, w - 4, h - 4);
  ctx.fillStyle = 'rgba(255,240,200,.05)'; for (const x of [-60, 40]) ctx.fillRect(x, y0 + 4, 20, h - 8);
  stencilAt('HANGAR', -30, y1 + 14, 12, 'rgba(220,178,78,.55)');
}
// ---------- Kythite 1: an adit into the west end of the mountain ----------
// Rails run from a tipple in the west yard, through a portal in the cliff, down the adit to a gallery on the vein.
// A short drift off the gallery leads to a second working stope.
const KY_TIPPLE = [372, 828], KY_TRUCK = [408, 820];
const kyRail = () => { const [a] = SPUR_CAVES.mine.tubes, [[mx, my]] = SPUR_CAVES.mine.rooms; return [[mx + 6, my - 16], [a[2], a[3]], [a[0], a[1]], [356, 850], [KY_TIPPLE[0], KY_TIPPLE[1] + 10]]; };
// violet crystal growing out of the wall of a round chamber, between angles a0 and a1
function kyCrystals(g, cx, cy, R, a0, a1, n, rnd) {
  for (let i = 0; i < n; i++) {
    const a = a0 + i / (n - 1) * (a1 - a0) + (rnd() - 0.5) * 0.08, r0 = R - 3 - rnd() * 10, len = 10 + rnd() * 18, w = 3 + rnd() * 4.5, ca = a + Math.PI + (rnd() - 0.5) * 0.8;
    const bx = cx + Math.cos(a) * r0, by = cy + Math.sin(a) * r0, tx = bx + Math.cos(ca) * len, ty = by + Math.sin(ca) * len, nx = -Math.sin(ca) * w, ny = Math.cos(ca) * w;
    g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.moveTo(bx + nx + 2, by + ny + 3); g.lineTo(tx + 2, ty + 3); g.lineTo(bx - nx + 2, by - ny + 3); g.closePath(); g.fill();
    g.fillStyle = ['#5b4482', '#6e55a0', '#7f66b8', '#4c3a6e', '#8a72c6'][i % 5]; g.beginPath(); g.moveTo(bx + nx, by + ny); g.lineTo(tx, ty); g.lineTo(bx - nx, by - ny); g.closePath(); g.fill();
    g.fillStyle = 'rgba(225,212,255,.38)'; g.beginPath(); g.moveTo(bx + nx * 0.4, by + ny * 0.4); g.lineTo(tx, ty); g.lineTo(bx, by); g.closePath(); g.fill();
  }
}
function kyFloor(g, cx, cy, R, fx, fy, rnd) {
  g.fillStyle = '#34312d'; g.fillRect(cx - R, cy - R, R * 2, R * 2);
  const d = g.createRadialGradient(fx, fy, 4, fx, fy, R * 1.1); d.addColorStop(0, 'rgba(120,90,160,.36)'); d.addColorStop(1, 'rgba(120,90,160,0)'); g.fillStyle = d; g.fillRect(cx - R, cy - R, R * 2, R * 2);
  for (let i = 0; i < R * 2.4; i++) { const a = rnd() * TAU, r = Math.sqrt(rnd()) * R; g.fillStyle = rnd() < 0.3 ? 'rgba(150,120,200,.35)' : 'rgba(20,18,16,.3)'; g.fillRect(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 1.5 + rnd() * 2, 1.5 + rnd() * 2); }
}
function kyTimbers(g, cx, cy, R, skip) {
  const n = Math.round(TAU * R / 34);
  for (let i = 0; i < n; i++) {
    const a = i / n * TAU; if (skip.some(s => Math.abs(angDiff(a, s)) < 0.38)) continue;
    g.save(); g.translate(cx + Math.cos(a) * (R - 7), cy + Math.sin(a) * (R - 7)); g.rotate(a);
    g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(-3, -6, 9, 15); g.fillStyle = '#6a4a2a'; g.fillRect(-5, -7, 9, 14); g.fillStyle = '#7d5a34'; g.fillRect(-5, -7, 9, 3); g.restore();
  }
}
function kyOre(g, x, y, r) {
  g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(x + 2, y + 3, r, r * 0.72, 0, 0, TAU); g.fill();
  g.fillStyle = '#5a4c72'; g.beginPath(); g.ellipse(x, y, r, r * 0.72, 0, 0, TAU); g.fill();
  g.fillStyle = '#6e5e8c'; g.beginPath(); g.ellipse(x - r * 0.15, y - r * 0.12, r * 0.65, r * 0.45, 0, 0, TAU); g.fill();
  g.fillStyle = 'rgba(210,190,250,.4)'; g.beginPath(); g.ellipse(x - r * 0.32, y - r * 0.28, r * 0.32, r * 0.2, 0, 0, TAU); g.fill();
}
function kyCart(g, x, y, a, full) {
  g.save(); g.translate(x, y); g.rotate(a);
  g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(-8, -6, 20, 15); g.fillStyle = '#4e4a40'; g.fillRect(-10, -8, 20, 15); g.strokeStyle = '#2b2a24'; g.lineWidth = 1; g.strokeRect(-10, -8, 20, 15);
  if (full) { g.fillStyle = '#6d58a0'; g.beginPath(); g.ellipse(0, -0.5, 8, 6, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(220,205,255,.4)'; g.beginPath(); g.ellipse(-2, -2.5, 3.5, 2.2, 0, 0, TAU); g.fill(); }
  g.restore();
}
// a tracked cutting rig with a drum cutter on the front, facing +x
function kyCutter(g, x, y, a, s) {
  g.save(); g.translate(x, y); g.rotate(a); g.scale(s || 1, s || 1);
  g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(-14, -11, 34, 26); g.fillStyle = '#2b2c28'; g.fillRect(-16, -13, 32, 6); g.fillRect(-16, 7, 32, 6);
  g.fillStyle = '#b07a2c'; g.fillRect(-14, -8, 26, 16); g.fillStyle = '#8a5e22'; g.fillRect(-14, 2, 26, 6); hazard(g, -14, -8, 8, 16);
  g.fillStyle = '#3a3b36'; g.fillRect(12, -3, 10, 6); g.fillStyle = '#6a6c63'; g.beginPath(); g.arc(25, 0, 8, 0, TAU); g.fill();
  g.strokeStyle = '#2b2c28'; g.lineWidth = 1.4; for (let k = 0; k < 6; k++) { const b = k / 6 * TAU; g.beginPath(); g.moveTo(25 + Math.cos(b) * 3, Math.sin(b) * 3); g.lineTo(25 + Math.cos(b + 0.6) * 8, Math.sin(b + 0.6) * 8); g.stroke(); }
  g.restore();
}
// a two-boom drill rig, facing +x
function kyDrill(g, x, y, a, s) {
  g.save(); g.translate(x, y); g.rotate(a); g.scale(s || 1, s || 1);
  g.fillStyle = 'rgba(0,0,0,.4)'; rrect(g, -15, -8, 30, 19, 3); g.fill();
  g.fillStyle = '#2b2c28'; for (const ax of [-9, 7]) { g.beginPath(); g.arc(ax, -9, 3.5, 0, TAU); g.arc(ax, 9, 3.5, 0, TAU); g.fill(); }
  g.fillStyle = '#c08a2e'; rrect(g, -16, -9, 26, 18, 3); g.fill(); g.fillStyle = '#3a3b36'; g.fillRect(-12, -6, 9, 12);
  g.strokeStyle = '#55574d'; g.lineWidth = 3; for (const o of [-5, 5]) { g.beginPath(); g.moveTo(8, o * 0.6); g.lineTo(28, o); g.stroke(); }
  g.strokeStyle = '#9a9d93'; g.lineWidth = 1.2; for (const o of [-5, 5]) { g.beginPath(); g.moveTo(26, o); g.lineTo(36, o); g.stroke(); }
  g.restore();
}
function kyRails(g, rail) {
  g.strokeStyle = '#2a2016'; g.lineWidth = 3;
  for (let k = 0; k < rail.length - 1; k++) { const [ax, ay] = rail[k], [bx, by] = rail[k + 1], L = hyp(bx - ax, by - ay), a = Math.atan2(by - ay, bx - ax); for (let d = 0; d < L; d += 9) { const x = ax + Math.cos(a) * d, y = ay + Math.sin(a) * d; g.beginPath(); g.moveTo(x - Math.sin(a) * 10, y + Math.cos(a) * 10); g.lineTo(x + Math.sin(a) * 10, y - Math.cos(a) * 10); g.stroke(); } }
  g.strokeStyle = '#7a776e'; g.lineWidth = 1.6;
  for (const o of [-6, 6]) { g.beginPath(); rail.forEach(([x, y], k) => { const [nx, ny] = rail[Math.min(k + 1, rail.length - 1)], [px, py] = rail[Math.max(k - 1, 0)], a = Math.atan2(ny - py, nx - px), X = x - Math.sin(a) * o, Y = y + Math.cos(a) * o; k ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.stroke(); }
}
function paintKythiteMine(g) {
  const [tA, tS] = SPUR_CAVES.mine.tubes, [[mx, my, R], [sx, sy, sr]] = SPUR_CAVES.mine.rooms, rnd = mulberry32(1470);
  const aIn = Math.atan2(tA[3] - my, tA[2] - mx), aSt = Math.atan2(tS[1] - my, tS[0] - mx), aSi = Math.atan2(tS[3] - sy, tS[2] - sx);
  // the gallery: the vein runs round its west wall
  g.save(); g.beginPath(); g.arc(mx, my, R - 2, 0, TAU); g.clip();
  kyFloor(g, mx, my, R, mx - 52, my + 6, rnd);
  kyCrystals(g, mx, my, R, 2.35, 4.25, 30, rnd);
  const glow = g.createRadialGradient(mx - 62, my - 4, 2, mx - 62, my - 4, 84); glow.addColorStop(0, 'rgba(170,140,230,.3)'); glow.addColorStop(1, 'rgba(170,140,230,0)'); g.fillStyle = glow; g.fillRect(mx - R, my - R, R * 2, R * 2);
  kyTimbers(g, mx, my, R, [aIn, aSt, 2.35, 2.75, 3.15, 3.55, 3.95]);
  g.restore();
  // the stope: crystal on every wall but the way in
  g.save(); g.beginPath(); g.arc(sx, sy, sr - 2, 0, TAU); g.clip();
  kyFloor(g, sx, sy, sr, sx - 10, sy + 14, rnd);
  kyCrystals(g, sx, sy, sr, aSi + 0.62, aSi + TAU - 0.62, 22, rnd);
  const g2 = g.createRadialGradient(sx, sy + 6, 2, sx, sy + 6, sr); g2.addColorStop(0, 'rgba(170,140,230,.22)'); g2.addColorStop(1, 'rgba(170,140,230,0)'); g.fillStyle = g2; g.fillRect(sx - sr, sy - sr, sr * 2, sr * 2);
  g.restore();
  // the drift between them: ore dust on the floor and a cart left by the stope
  g.save(); g.lineCap = 'round'; g.strokeStyle = 'rgba(120,90,160,.18)'; g.lineWidth = tS[4] - 16; g.beginPath(); g.moveTo(tS[0], tS[1]); g.lineTo(tS[2], tS[3]); g.stroke(); g.restore();
  // the rails, from the tipple outside down the adit to a loading point in the middle of the gallery
  const rail = kyRail(); kyRails(g, rail);
  g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(rail[0][0] - 9, rail[0][1] - 2, 20, 12); g.fillStyle = '#3c3e38'; g.fillRect(rail[0][0] - 11, rail[0][1] - 5, 20, 12); hazard(g, rail[0][0] - 11, rail[0][1] + 3, 20, 4);
  // a conveyor from the cutting rig at the face to the loading point
  { const ax = mx - 40, ay = my + 8, bx = rail[0][0] - 10, by = rail[0][1] + 2, L = hyp(bx - ax, by - ay); g.save(); g.translate(ax, ay); g.rotate(Math.atan2(by - ay, bx - ax));
    g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(2, -3, L, 12); g.fillStyle = '#4a4b45'; g.fillRect(0, -5, L, 10); g.fillStyle = '#2b2c28'; g.fillRect(0, -2, L, 4); g.fillStyle = '#6a6c63'; for (let x = 3; x < L; x += 6) g.fillRect(x - 1, -5, 2, 10); g.fillStyle = '#8a74c0'; for (let x = 5; x < L - 2; x += 10) { g.beginPath(); g.arc(x, 0, 2.2, 0, TAU); g.fill(); } g.restore(); }
  kyCutter(g, mx - 50, my + 12, Math.PI - 0.12, 1.1);
  kyDrill(g, mx - 42, my - 48, -2.5, 1);
  kyDrill(g, sx + 4, sy - 2, Math.PI * 0.75, 0.9);
  // carts: two full ones coming up the adit, one empty at the loading point, one by the stope
  const along = (k, f) => { const [ax, ay] = rail[k], [bx, by] = rail[k + 1]; return [ax + (bx - ax) * f, ay + (by - ay) * f, Math.atan2(by - ay, bx - ax)]; };
  for (const [k, f, full] of [[1, 0.28, true], [1, 0.52, true], [0, 0.55, false]]) { const [x, y, a] = along(k, f); kyCart(g, x, y, a, full); }
  kyCart(g, tS[2] + 10, tS[3] - 18, Math.atan2(tS[3] - tS[1], tS[2] - tS[0]), true);
  // loose ore, the site office and the generator on the east side
  for (const [x, y, r] of [[mx - 30, my + 40, 10], [mx - 20, my + 54, 7], [mx - 38, my - 22, 8], [mx - 62, my + 36, 6], [sx + 22, sy + 18, 8], [sx - 18, sy + 26, 6]]) kyOre(g, x, y, r);
  g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(mx + 44, my + 14, 28, 20); g.fillStyle = '#55574d'; g.fillRect(mx + 42, my + 11, 28, 20); g.fillStyle = '#3a3b36'; g.fillRect(mx + 45, my + 14, 9, 13); g.fillStyle = '#7d8a90'; g.fillRect(mx + 58, my + 14, 8, 5); g.fillStyle = '#c87430'; g.fillRect(mx + 58, my + 23, 5, 3);
  g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(mx + 30, my + 48, 24, 16); g.fillStyle = '#5d6345'; g.fillRect(mx + 28, my + 45, 24, 16); g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 1; for (let k = 2; k < 12; k += 3) { g.beginPath(); g.moveTo(mx + 28 + k, my + 47); g.lineTo(mx + 28 + k, my + 59); g.stroke(); } hazard(g, mx + 42, my + 54, 8, 4);
  g.strokeStyle = '#1d1e1b'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(mx + 40, my + 45); g.bezierCurveTo(mx + 44, my + 36, mx + 52, my + 40, mx + 54, my + 31); g.stroke();
  for (const [cx, cy] of [[mx + 60, my - 30], [mx + 70, my - 18], [mx + 62, my - 6], [mx + 74, my - 4]]) prop(g, 'crate', cx, cy);
  g.fillStyle = 'rgba(220,178,78,.55)'; g.font = '12px "Saira Stencil One", Impact, sans-serif'; g.textAlign = 'center'; g.fillText('KYTHITE 1', mx + 12, my + 78);
  paintKythiteYard(g);
}
// outside: the portal sign, the winch house, a heap of ore by the rails and the tipple that loads the trucks
function paintKythiteYard(g) {
  const s0 = ctx; ctx = g;
  const m = spurMouth(SPUR_CAVES.mine.tubes[0]);
  if (m) { g.save(); g.translate(m.x, m.y); g.rotate(m.a - Math.PI / 2); g.fillStyle = '#3c3e38'; g.fillRect(-34, 10, 68, 11); g.fillStyle = 'rgba(220,178,78,.85)'; g.font = '8px "Saira Stencil One", Impact, sans-serif'; g.textAlign = 'center'; g.fillText('KYTHITE 1', 0, 18.5); g.restore(); }
  kyOre(g, 352, 902, 13); kyOre(g, 366, 914, 8);
  gable(298, 862, 30, 22, '#5c5f55', true); ctx.fillStyle = '#2b2c28'; ctx.fillRect(311, 856, 4, 12);
  ctx.strokeStyle = '#1d1e1b'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(313, 866); ctx.quadraticCurveTo(326, 878, 334, 876); ctx.stroke();
  // the tipple: an ore bin up on legs over the end of the rails, with a chute out to the truck bay
  prop(g, 'truck', KY_TRUCK[0], KY_TRUCK[1], { a: -Math.PI / 2, tk: 'ore' });
  const [tx, ty] = KY_TIPPLE;
  ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(tx - 14, ty - 8, 38, 32);
  ctx.fillStyle = '#2b2c28'; for (const [ox, oy] of [[-16, -12], [14, -12], [-16, 12], [14, 12]]) ctx.fillRect(tx + ox, ty + oy, 4, 4);
  ctx.fillStyle = '#4c4e47'; ctx.fillRect(tx - 17, ty - 13, 34, 28); ctx.strokeStyle = '#26271f'; ctx.lineWidth = 2; ctx.strokeRect(tx - 17, ty - 13, 34, 28);
  ctx.fillStyle = '#2f2b26'; ctx.fillRect(tx - 13, ty - 9, 26, 20);
  ctx.fillStyle = '#6d58a0'; ctx.beginPath(); ctx.ellipse(tx - 1, ty + 1, 11, 8, 0, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(220,205,255,.38)'; ctx.beginPath(); ctx.ellipse(tx - 4, ty - 2, 5, 3, 0, 0, TAU); ctx.fill();
  hazard(ctx, tx - 17, ty - 13, 34, 4);
  ctx.fillStyle = '#5a5c55'; ctx.beginPath(); ctx.moveTo(tx + 17, ty - 5); ctx.lineTo(tx + 32, ty - 2); ctx.lineTo(tx + 32, ty + 6); ctx.lineTo(tx + 17, ty + 7); ctx.closePath(); ctx.fill();
  ctx = s0;
}

// ---------- V23: scaffolding and work crews where something is being built tonight ----------
// A built building that is being upgraded gets the scaffold drawn over it (drawBuilding); an empty plot, the wall,
// the turrets, the pad, the motor pool, comms and the air wing get it painted into the ground instead.
function scaffoldSize(id) {
  if (id === 'motor') return [130, 70];
  if (id === 'cmd') return [110, 90];
  if (id === 'walls') return [150, 40];
  const [w, h] = BLD[id].size; return [clamp(w * 0.8, 54, 170), clamp(h * 0.8, 44, 130)];
}
function drawScaffold([w, h], seed, slab) {
  const rnd = mulberry32(seed || 7), x0 = -w / 2, y0 = -h / 2, step = 20;
  ctx.save();
  // on an empty plot: the foundation going in, half poured, rebar showing on the rest, and a mixer
  if (slab) {
    ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.fillRect(x0 + 6, y0 + 7, w - 6, h - 6);
    ctx.fillStyle = '#4c4a42'; ctx.fillRect(x0 + 4, y0 + 4, w - 8, h - 8);
    const pw = (w - 8) * (0.4 + rnd() * 0.25);
    ctx.fillStyle = '#6b6c64'; ctx.fillRect(x0 + 4, y0 + 4, pw, h - 8);
    ctx.fillStyle = 'rgba(255,255,255,.06)'; ctx.fillRect(x0 + 4, y0 + 4, pw, 3);
    ctx.strokeStyle = 'rgba(140,90,60,.75)'; ctx.lineWidth = 0.8;
    for (let x = x0 + 8 + pw; x < x0 + w - 6; x += 6) { ctx.beginPath(); ctx.moveTo(x, y0 + 6); ctx.lineTo(x, y0 + h - 6); ctx.stroke(); }
    for (let y = y0 + 8; y < y0 + h - 6; y += 6) { ctx.beginPath(); ctx.moveTo(x0 + 6 + pw, y); ctx.lineTo(x0 + w - 6, y); ctx.stroke(); }
    ctx.strokeStyle = '#7a5c38'; ctx.lineWidth = 2; ctx.strokeRect(x0 + 4, y0 + 4, w - 8, h - 8);
    const mx = x0 + pw + 4, my = y0 + h - 16;
    ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(mx + 2, my + 3, 8, 6, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#c87430'; ctx.beginPath(); ctx.ellipse(mx, my, 7.5, 5.5, 0.5, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,.45)'; ctx.lineWidth = 1; for (const o of [-3, 0, 3]) { ctx.beginPath(); ctx.moveTo(mx + o - 2, my - 4); ctx.lineTo(mx + o + 2, my + 4); ctx.stroke(); }
  }
  // planks on the walkway along two sides
  ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.fillRect(x0 + 3, y0 + 4, w, 7); ctx.fillRect(x0 + 3, y0 + h - 3, w, 7);
  for (const y of [y0 - 3, y0 + h - 4]) for (let x = x0; x < x0 + w - 2; x += 13) { ctx.fillStyle = (x / 13 | 0) % 2 ? '#8a6a42' : '#7a5c38'; ctx.fillRect(x, y, 12, 7); }
  // the tube frame: two rows of standards with ledgers between them and the odd brace
  ctx.strokeStyle = 'rgba(176,178,168,.9)'; ctx.lineWidth = 1.3;
  for (const o of [-4, 4]) { ctx.strokeRect(x0 - o, y0 - o, w + 2 * o, h + 2 * o); }
  ctx.lineWidth = 1;
  for (let x = x0; x <= x0 + w + 0.1; x += w / Math.max(2, Math.round(w / step))) for (const [ya, yb] of [[y0 - 4, y0 + 4], [y0 + h - 4, y0 + h + 4]]) { ctx.beginPath(); ctx.moveTo(x, ya); ctx.lineTo(x, yb); ctx.stroke(); }
  for (let y = y0; y <= y0 + h + 0.1; y += h / Math.max(2, Math.round(h / step))) for (const [xa, xb] of [[x0 - 4, x0 + 4], [x0 + w - 4, x0 + w + 4]]) { ctx.beginPath(); ctx.moveTo(xa, y); ctx.lineTo(xb, y); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(176,178,168,.55)';
  for (let i = 0; i < 4; i++) { const t = rnd(); ctx.beginPath(); if (i % 2) { const x = x0 + t * (w - step); ctx.moveTo(x, y0 - 4); ctx.lineTo(x + step, y0 + 4); } else { const y = y0 + t * (h - step); ctx.moveTo(x0 + w - 4, y); ctx.lineTo(x0 + w + 4, y + step); } ctx.stroke(); }
  ctx.fillStyle = '#5d5f57'; for (const [x, y] of [[x0, y0], [x0 + w, y0], [x0, y0 + h], [x0 + w, y0 + h]]) ctx.fillRect(x - 2.5, y - 2.5, 5, 5);
  // a tarp over one corner, a pallet of blocks and a cable drum beside the frame
  ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(x0 + w - 22, y0 + 6, 26, 20); ctx.fillStyle = 'rgba(86,96,74,.88)'; ctx.fillRect(x0 + w - 24, y0 + 3, 26, 20);
  ctx.strokeStyle = 'rgba(30,34,24,.6)'; ctx.beginPath(); ctx.moveTo(x0 + w - 24, y0 + 3); ctx.lineTo(x0 + w + 2, y0 + 23); ctx.stroke();
  const px = x0 - 26, py = y0 + h * 0.55;
  ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.fillRect(px + 2, py + 3, 18, 14); ctx.fillStyle = '#6b5232'; ctx.fillRect(px, py, 18, 14);
  for (let i = 0; i < 6; i++) { ctx.fillStyle = i % 2 ? '#9a958a' : '#a8a397'; ctx.fillRect(px + 1.5 + (i % 3) * 5.5, py + 1.5 + (i / 3 | 0) * 6, 5, 5); }
  ctx.fillStyle = '#4a3a26'; ctx.beginPath(); ctx.arc(px + 8, py - 9, 6, 0, TAU); ctx.fill(); ctx.strokeStyle = '#2a2a24'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(px + 8, py - 9, 3.5, 0, TAU); ctx.stroke();
  // two of the crew in orange vests and white hats
  for (const [cx, cy] of [[x0 + w * (0.25 + rnd() * 0.2), y0 - 1], [x0 + w + 1, y0 + h * (0.45 + rnd() * 0.3)]]) {
    ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.arc(cx + 1.5, cy + 2, 4, 0, TAU); ctx.fill();
    ctx.fillStyle = '#d9772e'; ctx.beginPath(); ctx.ellipse(cx, cy, 4.2, 3.2, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#e8e2cc'; ctx.beginPath(); ctx.arc(cx, cy - 0.5, 2.1, 0, TAU); ctx.fill();
  }
  ctx.restore();
}
function paintQueuedWork(g) {
  const B = BASE_B, s0 = ctx; ctx = g;
  for (const q of SAVE.building || []) {
    if (BASE_ENT.includes(q.id) && isBuilt(q.id)) continue;   // drawn over the building itself
    // the wall: three work sites along the north run; turrets: one at each new turret spot; the rest: on the plot
    const N = [0, 2, 4, 6, 8], pts = q.id === 'walls' && wallBox() ? (() => { const b = wallBox(); return [[1000 - 150, b.y0 + 26], [1000 + 150, b.y0 + 26], [b.x0 + 120, b.y0 + 26]]; })()
      : q.id === 'defense' ? turretSpots().slice(N[B_('defense')], N[q.lv]) : [[B.x + bldAt(q.id)[0], B.y + bldAt(q.id)[1]]];
    const sz = q.id === 'defense' ? [46, 42] : scaffoldSize(q.id), slab = !B_(q.id) && !['walls', 'defense', 'comms', 'armory', 'power'].includes(q.id);
    pts.forEach(([x, y], i) => { ctx.save(); ctx.translate(x, y); drawScaffold(sz, 31 * i + q.id.length, slab); ctx.restore(); });
  }
  ctx = s0;
}
