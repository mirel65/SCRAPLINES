// ================= V21 joint op: the settler convoy =================
// The Colonial Authority sends four trucks of settler families out to found a new homestead, with Sergeant Dunmore's
// troopers and a Colonial APC as escort, and us. One long road north through Oskai country: a ford, the ridge road under
// a cliff band, a village the road runs straight through, a tree across the road, and the claim at the far end, where
// the trucks circle up and unload while we hold. Fail if fewer than two trucks are left.
// The trucks are 'hauler' entities with type 'wagon' (the natives go for them first, they show on the minimap and get a
// name bar); wgUpdWagon drives them nose to tail instead of updHauler, and wgDrawWagon draws them.
SPEAKERS.BRASK = { tag: 'BRASK', c: '#d6be8c' };     // Wagonmaster Odile Brask, who runs the column
SPEAKERS.WGFAM = { tag: 'SETTLER', c: '#cbc3a6' };   // whoever is shouting from the trucks
const WG_HP = 850;
const WG_HUNT = new Set(['ford', 'brush', 'ridgeW', 'perch', 'vil', 'vilB', 'log', 'cw']);   // war bands that send some of their people at the trucks
const WG_PLACES = ['New Ardmore', 'Sorrel Flats', 'Kettle Ridge', 'Hope Junction'];
const WG = { DZ: { x: 610, y: 2640 }, LANDER: { x: 470, y: 2700 }, YARD: { x: 1000, y: 2590 }, FORD: { x: 862, y: 2160 }, RIDGE: { x: 1330, y: 1350 }, VIL: { x: 800, y: 1020 }, LOG: { x: 640, y: 760 }, CLAIM: { x: 900, y: 360 }, N: 4 };
const WG_ROAD = [[905, 2790], [905, 2600], [898, 2470], [872, 2310], [862, 2160], [880, 2020], [960, 1895], [1110, 1775], [1250, 1665], [1330, 1520], [1335, 1350], [1220, 1200], [1010, 1095], [800, 1020], [655, 905], [628, 790], [665, 690], [760, 585], [858, 480]];
const WG_RIVER = [[-40, 2120], [300, 2190], [600, 2148], [862, 2160], [1150, 2118], [1500, 2186], [1840, 2140]];
// the circle at the claim: four slots round a ring, each truck rolling in tangent to it so the noses point round the circle
const WG_RING = { x: 900, y: 380, r: 100 };
const WG_SLOTS = [-Math.PI / 6, -5 * Math.PI / 6, Math.PI / 6, 5 * Math.PI / 6].map(th => {
  const x = WG_RING.x + Math.cos(th) * WG_RING.r, y = WG_RING.y + Math.sin(th) * WG_RING.r, right = Math.cos(th) > 0;
  const hx = right ? Math.sin(th) : -Math.sin(th), hy = right ? -Math.cos(th) : Math.cos(th);
  return { x, y, a: Math.atan2(hy, hx), ax: x - hx * 70, ay: y - hy * 70 };
});
// the cliff band east of the ridge road, and a spur of rock west of the log
const WG_ROCK = [
  [[1395, 1880], [1460, 1760], [1430, 1640], [1440, 1500], [1425, 1390], [1450, 1260], [1520, 1180], [1620, 1150], [1840, 1140], [1840, 1940], [1600, 1980], [1480, 1950]],
  [[380, 620], [470, 660], [520, 760], [500, 860], [420, 900], [330, 860], [300, 740]],
];
const WG_PERCH = [[1458, 1690], [1472, 1530], [1462, 1400]];   // archers on the cliff lip over the ridge road
const WG_HUTS = [[650, 1000], [700, 1085], [760, 900], [880, 940], [935, 1145], [590, 1080], [990, 990], [850, 1160], [740, 1170]];
// ---------- the settler truck: a six-wheeled flatbed with a canvas tilt over hoops, the family's life roped on behind ----------
const WG_CANVAS = ['#cfc6a6', '#c2b591', '#d6cdb0', '#bfb699'];
function wgDrawWagon(h, wreck) {
  const dn = wreck || h.dead, n = (h.num || 1) - 1, rnd = mulberry32(31 + n * 7);
  ctx.save(); ctx.translate(h.x, h.y); ctx.rotate(h.a || 0);
  ctx.fillStyle = 'rgba(0,0,0,.42)'; rrect(ctx, -30, -11, 68, 29, 6); ctx.fill();
  // wheels: three axles, the back two doubled up under the bed
  ctx.fillStyle = '#141412';
  for (const wx of [-22, -10, 21]) for (const s of [-1, 1]) { ctx.save(); ctx.translate(wx, s * 12.5); rrect(ctx, -5.5, -3.4, 11, 6.8, 2); ctx.fill(); if (!dn && h.speed > 0.5) { ctx.strokeStyle = 'rgba(80,80,72,.6)'; ctx.lineWidth = 0.8; const k = ((h.wheel || 0) * 0.6) % 5; for (let x = -5 + k; x < 5.5; x += 5) { ctx.beginPath(); ctx.moveTo(x, -3.4); ctx.lineTo(x, 3.4); ctx.stroke(); } } ctx.restore(); }
  ctx.fillStyle = '#2a2b26'; rrect(ctx, -32, -10.5, 64, 21, 3); ctx.fill();
  // the cab: Colonial sand, a split windscreen, roof lamps and a bull bar
  ctx.fillStyle = dn ? '#2a2620' : '#a38f5c'; rrect(ctx, 13, -11.5, 19, 23, 4); ctx.fill();
  if (!dn) { ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(14, -10.5, 16, 3); }
  ctx.fillStyle = '#161a1b'; rrect(ctx, 25, -9, 5.5, 18, 1.8); ctx.fill();
  if (!dn) { ctx.fillStyle = 'rgba(150,190,190,.28)'; ctx.fillRect(25.8, -8, 1.4, 7); ctx.fillRect(25.8, 1, 1.4, 7); ctx.fillStyle = '#e8dfb0'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(31.5, s * 8.5, 1.4, 0, TAU); ctx.fill(); } }
  ctx.strokeStyle = dn ? '#1d1c18' : '#3b3a33'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(33.5, -9); ctx.lineTo(35, -9); ctx.lineTo(35, 9); ctx.lineTo(33.5, 9); ctx.stroke();
  // the tilt: canvas stretched over hoops, panels alternately lit, a number stencilled on top
  if (dn) {
    ctx.fillStyle = '#1e1c17'; rrect(ctx, -30, -12, 41, 24, 3); ctx.fill();
    ctx.strokeStyle = '#3a3428'; ctx.lineWidth = 1.6; for (let x = -26; x <= 8; x += 7) { ctx.beginPath(); ctx.moveTo(x, -12); ctx.quadraticCurveTo(x + 2, 0, x, 12); ctx.stroke(); }
    ctx.fillStyle = 'rgba(12,10,8,.6)'; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(-24 + rnd() * 34, (rnd() - 0.5) * 18, 2 + rnd() * 4, 0, TAU); ctx.fill(); }
  } else {
    const cv = WG_CANVAS[n % WG_CANVAS.length];
    ctx.fillStyle = cv; rrect(ctx, -30, -12.5, 41, 25, 5); ctx.fill();
    for (let i = 0; i < 6; i++) { const x = -29 + i * 6.7; ctx.fillStyle = i % 2 ? 'rgba(0,0,0,.07)' : 'rgba(255,255,255,.08)'; ctx.fillRect(x, -12.2, 6.7, 24.4); }
    ctx.strokeStyle = 'rgba(70,60,40,.55)'; ctx.lineWidth = 1; for (let x = -23; x <= 7; x += 7.5) { ctx.beginPath(); ctx.moveTo(x, -12.5); ctx.lineTo(x, 12.5); ctx.stroke(); }
    ctx.fillStyle = 'rgba(255,255,255,.14)'; ctx.fillRect(-28, -11.5, 37, 3);
    if (h.burn > 0) { const k = G.t * 9; for (let i = 0; i < 5; i++) { const x = -24 + i * 7.5, f = 0.6 + 0.4 * Math.sin(k + i * 1.7); ctx.fillStyle = 'rgba(30,22,14,.55)'; ctx.beginPath(); ctx.ellipse(x, Math.sin(i * 2.1) * 5, 5, 6, 0, 0, TAU); ctx.fill(); ctx.fillStyle = `rgba(240,${120 + 60 * f | 0},40,${0.55 + 0.35 * f})`; ctx.beginPath(); ctx.ellipse(x, Math.sin(i * 2.1) * 5, 3 * f + 1, 4 * f + 1, 0, 0, TAU); ctx.fill(); } }
    ctx.fillStyle = 'rgba(60,52,34,.5)'; ctx.font = '700 9px "Saira Stencil One", Impact, sans-serif'; ctx.textAlign = 'center'; ctx.save(); ctx.rotate(Math.PI / 2); ctx.fillText(String(h.num || 1), 0, 13); ctx.restore();
  }
  // the family's life, roped on behind the tilt: a water barrel, a chair, a bundle
  ctx.fillStyle = dn ? '#1b1a16' : '#3e4a52'; ctx.beginPath(); ctx.arc(-33, -6, 4, 0, TAU); ctx.fill();
  if (!dn) { ctx.fillStyle = '#6a5233'; ctx.fillRect(-37, 1, 6, 7); ctx.strokeStyle = '#4a3a24'; ctx.lineWidth = 1; ctx.strokeRect(-37, 1, 6, 7); ctx.fillStyle = '#8a7a5a'; ctx.beginPath(); ctx.ellipse(-34, 9.5, 3, 2, 0.3, 0, TAU); ctx.fill(); }
  ctx.restore();
}
// trucks that are 'hauler' entities with type 'wagon' draw as settler trucks, everything else as before
const _wgDrawHauler = drawHauler;
drawHauler = function (h, wreck) { if (h.type === 'wagon') wgDrawWagon(h, wreck); else _wgDrawHauler(h, wreck); };
// ---------- driving the column ----------
// The column is escorted when one of OUR units is within 260 of a truck (the Colonial escort alone is not enough for
// Brask); the word passes down the column from truck to truck while they are close together. A truck rolls when it is
// escorted, nothing hostile is within 100 of it, the road ahead is clear, the truck in front is not on its bumper and the
// truck behind has not dropped back (the column keeps together). Otherwise it stops.
const wgOurs = e => (e.kind === 'mech' || e.kind === 'pony' || ((e.kind === 'soldier' || e.kind === 'veh') && e.squad && !e.squad.ally)) && !e.dead && !e.downed;
function wgColumn() {
  const ms = G.ms; if (ms.colT === G.t) return; ms.colT = G.t;
  const col = ms.trucks.filter(t => !t.dead && !t.arrived), ours = G.ents.filter(wgOurs);
  for (const t of col) t.esc = ours.some(e => hyp(e.x - t.x, e.y - t.y) < 260);
  const link = (a, b) => hyp(a.x - b.x, a.y - b.y) < 170;
  for (let i = 1; i < col.length; i++) if (col[i - 1].esc && link(col[i - 1], col[i])) col[i].esc = true;
  for (let i = col.length - 2; i >= 0; i--) if (col[i + 1].esc && link(col[i + 1], col[i])) col[i].esc = true;
  col.forEach((t, i) => { t.ahead = col[i - 1] || null; t.behind = col[i + 1] || null; });
}
function wgUpdWagon(h, dt) {
  if (h.arrived) { h.speed = 0; h.a = turnTo(h.a, h.slotA, 0.5 * dt); return; }
  wgColumn();
  const ms = G.ms, wp = h.path[h.wi], log = ms.log, ahead = h.ahead, behind = h.behind;
  const blocked = log && !log.cleared && hyp(h.x - log.x, h.y - log.y) < 95;
  const threat = nativesNear(h, 100);
  const queued = ahead && hyp(ahead.x - h.x, ahead.y - h.y) < 80, gap = behind && hyp(behind.x - h.x, behind.y - h.y) > 230;
  const st = !ms.go ? 'idle' : blocked ? 'blocked' : threat ? 'threat' : !h.esc ? 'waiting' : queued ? 'queued' : gap ? 'gap' : 'moving';
  if (st !== h.state) { const prev = h.state; h.state = st; wgOnState(h, st, prev); }
  const target = st === 'moving' ? 17 * terrainSpeed(h) : 0;
  h.speed += clamp(target - h.speed, -28 * dt, 8 * dt);
  if (h.speed > 0.1) {
    h.a = turnTo(h.a, Math.atan2(wp[1] - h.y, wp[0] - h.x), 0.95 * dt);
    h.x += Math.cos(h.a) * h.speed * dt; h.y += Math.sin(h.a) * h.speed * dt; h.wheel += h.speed * dt;
  }
  if (hyp(wp[0] - h.x, wp[1] - h.y) < (h.wi === h.path.length - 1 ? 9 : 22)) { h.wi++; if (h.wi >= h.path.length) { h.arrived = true; h.speed = 0; if (M.onWagonIn) M.onWagonIn(h); } }
}
const _wgUpdHauler = updHauler;
updHauler = function (h, dt) { if (h.type === 'wagon') wgUpdWagon(h, dt); else _wgUpdHauler(h, dt); };
// radio for the column comes from the lead truck only, and not too often
function wgOnState(h, st, prev) {
  const ms = G.ms; if (!ms.trucks || st === 'idle' || st === 'queued' || st === 'gap') return;
  const lead = ms.trucks.find(t => !t.dead && !t.arrived); if (h !== lead && st !== 'threat') return;
  const k = st === 'moving' ? 'rolling' : st; if (G.t - (ms.sayT[k] || -99) < 16) return; ms.sayT[k] = G.t;
  sayKey(k, { N: h.num }, st === 'threat' ? 2 : 1);
}
// ---------- the map: paint ----------
function wgPaintYard(g) {
  const Y = WG.YARD;
  // a Colonial waystation: a gravel pad, a prefab hut, a fuel bowser, a flag and a fence of steel posts
  g.fillStyle = 'rgba(88,82,66,.6)'; rrect(g, Y.x - 40, Y.y - 130, 180, 230, 14); g.fill();
  g.strokeStyle = '#2d2b25'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(Y.x + 150, Y.y - 140); g.lineTo(Y.x + 150, Y.y + 110); g.lineTo(Y.x - 50, Y.y + 110); g.stroke();
  g.fillStyle = '#2d2b25'; for (let i = 0; i <= 10; i++) { g.beginPath(); g.arc(Y.x + 150, Y.y - 140 + i * 25, 2.6, 0, TAU); g.fill(); } for (let i = 0; i <= 8; i++) { g.beginPath(); g.arc(Y.x + 150 - i * 25, Y.y + 110, 2.6, 0, TAU); g.fill(); }
  roofG(g, Y.x + 90, Y.y - 70, 56, 34, '#5d6a5c', 5, 'C-A');
  g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(Y.x + 80, Y.y + 24, 22, 44); g.fillStyle = '#6e6a5c'; rrect(g, Y.x + 76, Y.y + 20, 22, 44, 5); g.fill(); g.fillStyle = '#c87430'; g.fillRect(Y.x + 76, Y.y + 38, 22, 4);
  g.strokeStyle = '#6a6a62'; g.lineWidth = 2; g.beginPath(); g.moveTo(Y.x + 40, Y.y - 110); g.lineTo(Y.x + 40, Y.y - 150); g.stroke(); g.fillStyle = '#c9b878'; g.fillRect(Y.x + 40, Y.y - 150, 18, 11); g.fillStyle = '#5d6a5c'; g.fillRect(Y.x + 40, Y.y - 146, 18, 3);
  for (const [x, y] of [[Y.x + 120, Y.y - 20], [Y.x + 132, Y.y - 6], [Y.x + 118, Y.y + 80]]) prop(g, 'crate', x, y);
  g.fillStyle = 'rgba(220,178,78,.4)'; g.font = '15px "Saira Stencil One", Impact, sans-serif'; g.textAlign = 'center'; g.fillText('COLONIAL WAYSTATION · ROAD 4', Y.x + 40, Y.y + 140);
}
function wgPaintClaim(g, place) {
  const C0 = WG.CLAIM, rnd = mulberry32(4402);
  // the surveyed plot: pegged lines and orange tags on stakes, a Colonial flag, a sign with the new name
  g.strokeStyle = 'rgba(214,160,72,.32)'; g.lineWidth = 1.2; g.setLineDash([6, 6]);
  for (const [x0, y0, w, h] of [[C0.x - 240, C0.y - 150, 150, 120], [C0.x + 90, C0.y - 150, 150, 120], [C0.x - 240, C0.y + 30, 150, 110], [C0.x + 90, C0.y + 30, 150, 110]]) g.strokeRect(x0, y0, w, h);
  g.setLineDash([]);
  for (let i = 0; i < 26; i++) { const a = rnd() * TAU, d = 160 + rnd() * 100, x = C0.x + Math.cos(a) * d, y = C0.y + Math.sin(a) * d * 0.8; g.fillStyle = '#4a3a24'; g.fillRect(x - 1, y - 1, 2.4, 2.4); g.fillStyle = '#d27a2c'; g.fillRect(x + 1, y - 3, 3, 2); }
  g.strokeStyle = '#6a6a62'; g.lineWidth = 2; g.beginPath(); g.moveTo(C0.x, C0.y); g.lineTo(C0.x, C0.y - 40); g.stroke(); g.fillStyle = '#c9b878'; g.fillRect(C0.x, C0.y - 40, 20, 12); g.fillStyle = '#5d6a5c'; g.fillRect(C0.x, C0.y - 36, 20, 3);
  g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(C0.x - 40, C0.y + 168, 84, 18); g.fillStyle = '#5a4a33'; g.fillRect(C0.x - 42, C0.y + 164, 84, 18); g.fillStyle = '#e0d4b0'; g.font = '700 10px "Barlow Condensed", "Arial Narrow", sans-serif'; g.textAlign = 'center'; g.fillText(place.toUpperCase(), C0.x, C0.y + 177);
  drawFirePit(g, C0.x - 30, C0.y + 40, 8);
  for (let i = 0; i < 18; i++) {
    const a = rnd() * TAU, d = 150 + rnd() * 120, x = C0.x + Math.cos(a) * d, y = C0.y + Math.sin(a) * d * 0.85, r = 4 + rnd() * 4;
    if (hyp(x - C0.x, (y - C0.y) * 1.6) < 120) continue;
    g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.arc(x + 2, y + 2, r, 0, TAU); g.fill();
    g.fillStyle = '#6b5638'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.strokeStyle = 'rgba(60,44,26,.8)'; g.lineWidth = 0.8; g.beginPath(); g.arc(x, y, r * 0.55, 0, TAU); g.stroke();
  }
  const tx = C0.x + 170, ty = C0.y - 60; g.strokeStyle = '#3a3428'; g.lineWidth = 1.6; for (const a of [0.5, 2.6, 4.7]) { g.beginPath(); g.moveTo(tx, ty); g.lineTo(tx + Math.cos(a) * 10, ty + Math.sin(a) * 10); g.stroke(); } g.fillStyle = '#c9b878'; g.fillRect(tx - 3, ty - 3, 6, 6);
  g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(C0.x - 196, C0.y + 74, 46, 16); for (let i = 0; i < 5; i++) { g.fillStyle = i % 2 ? '#7a6444' : '#6c573a'; g.fillRect(C0.x - 200, C0.y + 70 + i * 3, 46, 3); }
}
function wgPaintVillage(g) {
  const V = WG.VIL, hr = mulberry32(1010);
  for (const [x, y] of WG_HUTS) drawHut(g, x, y, 18, hr);
  for (const [x, y] of [[V.x - 40, V.y + 10], [V.x + 70, V.y - 40]]) drawFirePit(g, x, y, 8);
  for (const [x, y, a] of [[V.x - 150, V.y - 20, 0.4], [V.x + 160, V.y + 30, -0.3], [V.x + 30, V.y + 120, 0.2]]) paintRack(g, x, y, a, 7 + (x | 0) % 5);
  for (const [x, y, a] of [[V.x - 110, V.y + 110, 0.3], [V.x + 120, V.y - 120, -0.6]]) drawLeanTo(g, x, y, a);
  for (const [x, y, a] of [[1070, 1060, 0.3], [1100, 1140, -0.2], [600, 870, 2.4], [690, 820, 2.9]]) paintSkullPost(g, x, y, a);
  // the road cuts straight through: wheel ruts and a broken fence of stakes either side where the colonists drove through it
  g.fillStyle = '#3a2f20'; for (let i = 0; i < 14; i++) { const x = V.x - 200 + i * 7, y = V.y - 120 + i * 9; g.fillRect(x, y, 3, 3); g.fillRect(x + 120, y + 60, 3, 3); }
}
// ---------- the mission ----------
MISSIONS.wagons = {
  id: 'wagons', type: 'Escort',
  title: () => 'Settler convoy',
  lede: () => `Four trucks of settler families are going north to found ${CTX.c.place || WG_PLACES[0]}. The Colonial Authority sends Sergeant Dunmore's squad and an APC; we go too. The road crosses a ford, climbs a ridge under a cliff, runs straight through an Oskai village and ends at the claim, where the trucks circle up and unload. The trucks only move when our guns are with them and the road is clear. Lose more than two and the column turns back.`,
  objectives: () => ['Get the trucks across the ford', 'Take the column up the ridge road', 'Push through the village', 'Bring the trucks to the claim', 'Hold the circle while the families unload'],
  vars: () => ({ PLACE: CTX.c.place || WG_PLACES[0] }),
  HOLD: 75,
  lines: {
    start: [['DISPATCH', 'Colonial convoy for {PLACE}. Four trucks of families, one Colonial squad, one APC, and us. Nobody gets left on the road.'], ['BRASK', "Odile Brask, wagonmaster. My trucks stop when there's trouble and roll when your guns are with them. Keep up."], ['ALLY', "Sergeant Dunmore, Second Colonial Rifles. My people walk with the trucks, yours clear the road. That's the job."]],
    rolling: [['BRASK', "Column's moving."], ['BRASK', 'Rolling again. Stay tight.'], ['BRASK', 'All right. Wheels turning.']],
    waiting: [['BRASK', "I'm not taking families up this road without your guns. Come back to the trucks."], ['BRASK', "Column's holding. We need you with us."]],
    threat: [['BRASK', 'Contact at truck {N}! Column, stop!'], ['WGFAM', "They're at our truck! Get the children down!"], ['BRASK', 'Natives on the road! Everybody halt!']],
    blocked: [['BRASK', "Tree across the road. We can't go round it."]],
    truckHit: [['WGFAM', "They're hitting our truck!"], ['BRASK', "Truck {N}'s taking spears!"], ['WGFAM', 'Arrows in the canvas! Heads down!']],
    truckFire: [['BRASK', "Truck {N}'s canvas is alight! Get someone on it!"], ['WGFAM', 'Fire! Fire in the back of the truck!'], ['BRASK', 'Fire arrows on truck {N}! Beat it out!']],
    fireOut: [['WGFAM', "It's out. It's out. Oh, the quilts."], ['BRASK', 'Fire on truck {N} is out.']],
    truckLow: [['BRASK', "Truck {N} is smoking. She won't take much more!"]],
    truckLost: [['BRASK', 'We lost truck {N}! Get them onto the next one!'], ['WGFAM', 'Our truck! Everything we own was on that truck!']],
    fordAmb: [['ALLY', 'Archers on the far bank!'], ['{S}', 'They waited till the trucks were in the water!']],
    o1: [['BRASK', 'All across. Wet boots, nothing worse.'], ['ALLY', 'Everyone across. Ridge road next. Watch the rocks on the right.']],
    ridgeAmb: [['{S}', 'Archers up on the rocks!'], ['ALLY', 'Spears coming out of the trees on the left!']],
    ridgeBeast: [['MULE', "Thornback coming down the slope at the trucks. I've got it."], ['{S}', 'Thornback! Keep it off the trucks!']],
    o2: [['BRASK', "Top of the ridge. The village is next. I've been through it twice, empty both times."], ['ALLY', "Top of the ridge. There's a village on the road ahead, and it won't be empty."]],
    vilFlank: [['BRASK', "They're coming at the back of the column!"], ['ALLY', 'Flankers on the tail trucks!'], ['WGFAM', "Behind us! They're behind us!"]],
    vil: [['{S}', 'Village ahead. Huts both sides of the road.'], ['WGFAM', 'Why does the road go right through their houses?']],
    o3: [['BRASK', 'Through the village. One more stretch to the claim.'], ['ALLY', 'Good work. Keep them moving.']],
    logSeen: [['MULE', "Tree across the road ahead. I'll move it."]],
    logAmbush: [['{S}', 'Ambush at the tree!'], ['ALLY', "That tree didn't fall on its own. Contact both sides!"]],
    logClear: [['MULE', "Tree's off the road."], ['BRASK', "Road's clear. Thank you. Rolling."]],
    o4: [['BRASK', 'Trucks in a circle! Families inside it, crates out, quick as you like.'], ['DISPATCH', "They'll come. Hold the circle until the trucks are empty."]],
    wave: [['ALLY', 'Movement in the trees, {DIR}!'], ['{S}', 'Here they come, {DIR} side!'], ['DISPATCH', 'War band coming in from the {DIR}.']],
    unloadHalf: [['BRASK', 'Half the trucks are empty. Stoves, seed, the school bell. Keep them off us.'], ['WGFAM', "We're sleeping here tonight. Here!"]],
    dunmoreDown: [['ALLY', "Dunmore's down. This is Okafor. I have the escort."], ['ALLY', 'Sergeant Dunmore is dead. Okafor here. We keep going.']],
    allyDown: [['ALLY', 'Trooper down!'], ['ALLY', 'Man down! Keep the trucks covered!']],
    win: [['BRASK', "Last crate's off. {PLACE} has houses tomorrow. Tents tonight, but houses tomorrow."], ['ALLY', "Good work, Scrapline. I'd ride with you again."], ['WGFAM', 'Thank you. All of you. Thank you.']],
    lose: [['BRASK', "Too many trucks gone. Turn the column round. We're going home."]],
    ambient: [['WGFAM', 'Mama, is that the walker from the posters?'], ['ALLY', "Eleven years in the Rifles and I've never seen a road this bad."], ['BRASK', "Thirty-one people on four trucks. Don't count them out loud."], ['WGFAM', 'We brought apple seeds from home. Real ones.'], ['MULE', 'Slowest escort job on the planet. I love it.']],
  },
  edgeAt(d) { return d === 'N' ? { x: rr(500, 1300), y: -24, h: true } : d === 'E' ? { x: MAP_W + 24, y: rr(160, 700), h: false } : d === 'W' ? { x: -24, y: rr(160, 700), h: false } : edgePoint(d); },
  map() {
    const place = CTX.c.place || WG_PLACES[0];
    return { w: 1800, h: 2800, seed: 2121 + (CTX.c.id % 5), treeN: 330, brushN: 84,
      clear: [[WG.YARD.x, WG.YARD.y, 250, 'soil'], [WG.DZ.x - 40, WG.DZ.y, 190, 'soil'], [WG.VIL.x, WG.VIL.y, 240, 'camp'], [WG.CLAIM.x, WG.CLAIM.y, 300, 'soil'], [WG.FORD.x, WG.FORD.y - 110, 90, 'small'], [WG.RIDGE.x - 40, WG.RIDGE.y + 60, 110, 'small']],
      roads: [{ pts: WG_ROAD.concat([[WG.CLAIM.x, WG.CLAIM.y]]), w: 40 }],
      trails: [[[WG.VIL.x - 120, WG.VIL.y + 30], [430, 1120], [-20, 1180]], [[WG.VIL.x + 150, WG.VIL.y - 40], [1300, 900], [1820, 840]], [[WG.CLAIM.x - 120, WG.CLAIM.y - 160], [700, 80], [640, -20]]],
      streams: [{ pts: WG_RIVER, w: 96, fords: [[WG.FORD.x, WG.FORD.y]] }],
      brushF: [[760, 2040, 56], [980, 2030, 52], [1120, 1520, 56], [1000, 1782, 40], [1092, 1888, 38], [1180, 1700, 50], [1010, 1380, 48], [560, 800, 50], [760, 700, 46], [700, 2380, 44], [1120, 2300, 48], [600, 520, 48], [1220, 560, 48]],
      noTree: (x, y, r) => inRock(WG_ROCK, x, y, r + 10),
      obst: [...rockObst(WG_ROCK), ...WG_HUTS.map(([x, y]) => [x, y, 17]), [WG.LANDER.x, WG.LANDER.y, 50]],
      block: [...WG_HUTS.map(([x, y]) => [x, y, 15]), [WG.LANDER.x, WG.LANDER.y, 40]],
      paint(g) {
        for (const [i, p] of WG_ROCK.entries()) paintRock(g, p, 2121 + i);
        paintDZ(g, WG.DZ, WG.LANDER, 'DZ-31', -0.4);
        wgPaintYard(g); wgPaintVillage(g); wgPaintClaim(g, place);
        // ford stones across the shallows
        g.fillStyle = 'rgba(120,112,94,.5)'; const rnd = mulberry32(2160); for (let i = 0; i < 26; i++) { g.beginPath(); g.ellipse(WG.FORD.x + (rnd() - 0.5) * 80, WG.FORD.y + (rnd() - 0.5) * 70, 4 + rnd() * 5, 3 + rnd() * 3, rnd() * 3, 0, TAU); g.fill(); }
        // a Colonial road marker at the ridge foot, and one shot full of arrows by the village
        for (const [x, y, txt] of [[1180, 1840, 'ROAD 4 · KM 6'], [1080, 1180, 'ROAD 4 · KM 9']]) { g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x - 2, y - 2, 8, 22); g.fillStyle = '#c9b878'; g.fillRect(x - 4, y - 4, 8, 22); g.fillStyle = 'rgba(220,178,78,.4)'; g.font = '9px "IBM Plex Mono", monospace'; g.textAlign = 'left'; g.fillText(txt, x + 8, y + 8); }
      } };
  },
  setup() {
    const ms = G.ms = { trucks: [], go: false, sayT: {}, hitT: {}, low: {}, beacon: 0, beaconOn: false, contested: false, unloadT: -1, waveI: 0, halfSaid: false, logSeen: false, sprung: false, fordSprung: false, ridgeSprung: false, beastSprung: false, vilSaid: false, settlers: [] };
    SPEAKERS.ALLY = { tag: 'SGT. DUNMORE', c: '#9fb4c2' };
    // the trucks, nose to tail on the road out of the waystation; each one finishes in its own slot in the circle
    for (let i = 0; i < WG.N; i++) {
      const y = 2470 + i * 68, x = 905 + (i % 2 ? -2 : 2), first = WG_ROAD.findIndex(p => p[1] < y - 5), S = WG_SLOTS[i];
      const path = WG_ROAD.slice(first, -1).concat([[S.ax, S.ay], [S.x, S.y]]);
      const t = addStruct({ kind: 'hauler', type: 'wagon', num: i + 1, x, y, r: 22, a: -Math.PI / 2, hp: WG_HP, maxHp: WG_HP, sight: 150, path, base: first, wi: 0, driving: true, state: 'idle', speed: 0, wheel: 0, arrived: false, disabled: false, name: `TRUCK ${i + 1}`, slotA: S.a });
      ms.trucks.push(t);
    }
    opsStart(WG.DZ, -Math.PI / 2);
    G.heal = { x: WG.YARD.x - 80, y: WG.YARD.y, r: 200 };
    exploreCircle(WG.YARD.x, WG.YARD.y - 80, 360);
    // the Colonial escort: Dunmore's squad at the head of the column, a second squad at the tail, the APC in the middle
    ms.escort = [
      spawnAllySquad({ key: 'DUNMORE', name: "Dunmore's squad", lead: 'Dunmore', x: 950, y: 2390, uni: 'colonial', color: '#9fb4c2', hp: 70 }),
      spawnAllySquad({ key: 'RIFLES2', name: "Okafor's squad", lead: 'Okafor', x: 860, y: 2740, uni: 'colonial', color: '#9fb4c2', hp: 55, weapon: 'allymg' }),
      spawnAllyVehicle({ key: 'CAPC', model: 'apc', name: 'Colonial APC', x: 1000, y: 2655, paint: '#9fb4c2', hp: 420 }),
    ];
    // the log across the road below the claim, with its ambush
    const la = Math.atan2(WG_ROAD[16][1] - WG_ROAD[15][1], WG_ROAD[16][0] - WG_ROAD[15][0]) + Math.PI / 2;
    ms.log = { x: WG.LOG.x, y: WG.LOG.y, a: la, cleared: false, prog: 0 };
    for (const k of [-24, 0, 24]) obstacles.push({ x: ms.log.x + Math.cos(la) * k, y: ms.log.y + Math.sin(la) * k, r: 9, log: true });
    // the war bands along the road
    group('ford', { breakAt: 0.35 }, [['archer', 780, 2045], ['archer', 960, 2030], ['archer', 1000, 2055], ['spear', 740, 2080], ['spear', 720, 2060], ['spear', 1010, 2090], ['spear', 1040, 2070], ['spear', 860, 1990], ['spear', 700, 2100], ['archer', 1060, 2020], ['spear', 1070, 2100]]);
    group('ridgeW', { breakAt: 0.35 }, [['spear', 1100, 1520], ['spear', 1080, 1550], ['spear', 1120, 1580], ['spear', 1060, 1500], ['archer', 1090, 1600], ['archer', 1140, 1480], ['spear', 1150, 1540], ['spear', 1040, 1530], ['archer', 1160, 1620]]);
    for (const [x, y] of WG_PERCH) spawnNative('archer', x, y, 'perch', { perch: true, stay: true });
    group('ridgeB', { breakAt: 1 }, [['beast', 1180, 1260]]);
    group('vil', { breakAt: 0.3, label: 'villagers' }, [['spear', 760, 960], ['spear', 820, 990], ['spear', 860, 1040], ['spear', 740, 1060], ['archer', 700, 1010], ['archer', 900, 1000], ['archer', 830, 1110], ['spear', 680, 1120], ['spear', 950, 1060], ['archer', 640, 960]]);
    group('vilB', { breakAt: 0.4 }, [['spear', 640, 1190], ['spear', 615, 1215], ['archer', 600, 1170], ['spear', 1010, 1160], ['spear', 1040, 1185], ['archer', 1060, 1150], ['spear', 590, 1240], ['spear', 1070, 1210], ['spear', 660, 1160]]);
    group('log', { breakAt: 0.34 }, [['spear', 760, 740], ['spear', 780, 770], ['spear', 750, 790], ['archer', 790, 720], ['spear', 540, 700], ['archer', 560, 670], ['spear', 800, 720], ['spear', 520, 730]]);
    group('brush', { breakAt: 0.4 }, [['archer', 1000, 1780], ['archer', 1020, 1770], ['spear', 985, 1795], ['spear', 1090, 1885], ['archer', 1105, 1880], ['spear', 1075, 1900]]);
    finalizeGroups();
  },
  start() { for (const l of this.lines.start) sayLine(l, 2); },
  lead() { return G.ms.trucks.find(t => !t.dead && !t.arrived); },
  live() { return G.ms.trucks.filter(t => !t.dead); },
  near(r) { return G.ents.filter(e => isFoe(e) && hyp(e.x - WG.CLAIM.x, e.y - WG.CLAIM.y) < (r || 600)).length + G.spawnQ.length; },
  update(dt) {
    const ms = G.ms, lead = this.lead(), live = this.live();
    if (!ms.go && G.t > 5) ms.go = true;
    // the Colonial escort keeps with the column: Dunmore ahead of the lead truck, the second squad at the tail, the APC in the middle
    if ((ms.escT = (ms.escT || 0) - dt) <= 0) {
      ms.escT = 1;
      if (G.obj < 4 && lead) {
        const tail = live.filter(t => !t.arrived).pop() || lead, mid = live[Math.floor(live.length / 2)] || lead, la = lead.a;
        allyGoal(ms.escort[0], lead.x + Math.cos(la) * 80, lead.y + Math.sin(la) * 80, 'hold', 40);
        allyGoal(ms.escort[1], tail.x - Math.cos(tail.a) * 70, tail.y - Math.sin(tail.a) * 70, 'hold', 40);
        allyGoal(ms.escort[2], mid.x + Math.cos(mid.a + Math.PI / 2) * 72, mid.y + Math.sin(mid.a + Math.PI / 2) * 72, 'hold', 50);
      } else {
        const C0 = WG.CLAIM;
        allyGoal(ms.escort[0], C0.x - 150, C0.y - 40, 'hold', 40); allyGoal(ms.escort[1], C0.x + 150, C0.y + 40, 'hold', 40); allyGoal(ms.escort[2], C0.x, C0.y + 160, 'hold', 50);
      }
    }
    // ambushes spring as the column reaches them
    if (lead && !ms.fordSprung && lead.y < 2240) { ms.fordSprung = true; alertGroup('ford', lead.x, lead.y); sayKey('fordAmb', {}, 2); }
    const tail = live.filter(t => !t.arrived).pop(), mid = live.filter(t => !t.arrived)[1] || lead;
    if (lead && !ms.ridgeSprung && lead.y < 1760) { ms.ridgeSprung = true; alertGroup('ridgeW', mid.x, mid.y); for (const e of G.ents) if (e.group === 'perch') { e.wary = false; alertNative(e, lead.x, lead.y); } sayKey('ridgeAmb', {}, 2); }
    if (lead && !ms.beastSprung && lead.y < 1500) { ms.beastSprung = true; alertGroup('ridgeB', lead.x, lead.y); sayKey('ridgeBeast', {}, 2); }
    if (lead && !ms.vilSaid && lead.y < 1260) { ms.vilSaid = true; sayKey('vil', {}, 1); }
    if (lead && !ms.vilFlank && lead.y < 1090) { ms.vilFlank = true; alertGroup('vilB', tail.x, tail.y); sayKey('vilFlank', {}, 2); }
    // a burning truck loses hull until the fire burns out; our people next to it beat it out four times as fast
    for (const t of live) if (t.burn > 0) {
      const out = G.ents.some(e => e.kind !== 'mech' && (wgOurs(e) || e.kind === 'crew') && hyp(e.x - t.x, e.y - t.y) < 46);
      t.burn -= dt * (out ? 4 : 1); t.burnAcc = (t.burnAcc || 0) + 9 * dt;
      if (t.burnAcc >= 4) { damage(t, t.burnAcc, 'fire'); t.burnAcc = 0; }
      if (Math.random() < dt * 7) smoke(t.x - Math.cos(t.a) * 12 + rr(-10, 10), t.y - Math.sin(t.a) * 12 + rr(-10, 10), 6, 18);
      if (t.burn <= 0 && !t.dead) sayKey('fireOut', { N: t.num }, 1);
    }
    // about half of each war band goes for the trucks rather than the guns round them
    for (const n of G.ents) {
      if (n.team !== 'n' || n.dead || n.flee || n.wgH === false) continue;
      if (n.wgH === undefined) { n.wgH = WG_HUNT.has(String(n.group).replace(/\d+$/, '')) && Math.random() < 0.6; if (!n.wgH) continue; }
      if (!n.alert || (n.target && n.target.type === 'wagon' && !n.target.dead)) continue;
      let b = null, bd = n.perch ? 260 : 230; for (const t of live) { const d = hyp(t.x - n.x, t.y - n.y); if (d < bd) { bd = d; b = t; } }
      if (b) { n.target = b; n.last = { x: b.x, y: b.y }; }
    }
    const log = ms.log;
    if (!ms.logSeen && cellVisible(log.x, log.y)) { ms.logSeen = true; sayKey('logSeen', {}, 2); }
    if (!log.cleared) {
      const m = G.mech, mechNear = m && !m.dead && !m.downed && hyp(m.x - log.x, m.y - log.y) < 52;
      const sold = G.ents.some(e => e.kind === 'soldier' && !e.dead && hyp(e.x - log.x, e.y - log.y) < 46), pony = G.ents.some(e => e.kind === 'pony' && !e.dead && hyp(e.x - log.x, e.y - log.y) < 50);
      const rate = mechNear ? 1 / 7 : pony ? 1 / 14 : sold ? 1 / 22 : 0;
      if (!ms.sprung && (rate || anyUnitNear(log, 110))) { ms.sprung = true; alertGroup('log', log.x, log.y); sayKey('logAmbush', {}, 3); }
      if (rate) log.prog = Math.min(1, log.prog + rate * dt);
      if (log.prog >= 1) { log.cleared = true; obstacles = obstacles.filter(o => !o.log); sfx('thud'); sayKey('logClear', {}, 2); }
    }
    // objectives follow the lead truck up the road
    const at = lead ? lead.base + lead.wi : 99;   // the road point the lead truck is heading for
    if (G.obj === 0 && at >= 6) completeObj();
    if (G.obj === 1 && at >= 11) completeObj();
    if (G.obj === 2 && at >= 15) completeObj();
    if (G.obj === 3 && live.length && live.every(t => t.arrived)) completeObj();
    if (G.obj === 4) {
      const C0 = WG.CLAIM;
      if (ms.unloadT < 0) { ms.unloadT = G.t; this.spawnSettlers(); }
      beaconStep(ms, C0, 230, dt, this.HOLD);
      const el = G.t - ms.unloadT, waves = [{ at: 6, s: 10, a: 5, dirs: ['N', 'E'] }, { at: 28, s: 10, a: 6, b: 1, dirs: ['W', 'N'] }, { at: 50, s: 12, a: 7, b: 1, dirs: ['E', 'W', 'N'] }];
      if (ms.waveI < waves.length && el >= waves[ms.waveI].at) { const w = waves[ms.waveI]; spawnWave(w, 'cw' + ms.waveI, C0); ms.waveI++; sayKey('wave', { DIR: joinList(w.dirs.map(d => DIR_NAME[d])) }, 2); sfx('horn'); }
      if (!ms.halfSaid && ms.beacon >= 0.5) { ms.halfSaid = true; sayKey('unloadHalf', {}, 2); }
      this.settlerWork(dt);
      if (ms.beacon >= 1 && ms.waveI >= waves.length && (this.near() <= 2 || (el > this.HOLD + 60 && this.near() <= 5))) endGame(true);
    }
  },
  // the families climb down and carry the loads into the circle while we hold
  spawnSettlers() {
    const ms = G.ms, names = shuffle(['Ada', 'Bram', 'Cora', 'Dov', 'Esme', 'Finn', 'Greta', 'Hollis']).slice(0, 6), live = this.live();
    ms.pile = { x: WG.CLAIM.x + 20, y: WG.CLAIM.y + 30 };
    ms.settlers = names.map((name, i) => { const t = live[i % live.length]; const c = spawnCrew([name], t.x, t.y, true)[0]; c.col = ['#7a6a52', '#5d6e7a', '#8a5a4a', '#6a7a5a'][i % 4]; c.truck = t; c.leg = i % 2; return c; });
  },
  settlerWork(dt) {
    const ms = G.ms;
    for (const c of ms.settlers) {
      if (c.dead) continue;
      const t = c.truck && !c.truck.dead ? c.truck : this.live()[0]; if (!t) continue;
      const rear = { x: t.x - Math.cos(t.a) * 36, y: t.y - Math.sin(t.a) * 36 };
      const P = c.leg ? ms.pile : rear;
      // crouch by the pile when the war band is close
      if (nativesNear(c, 120)) { c.post = { x: ms.pile.x + (c.id % 3 - 1) * 10, y: ms.pile.y + 8 }; continue; }
      c.post = { x: P.x + (c.id % 3 - 1) * 8, y: P.y + ((c.id >> 1) % 3 - 1) * 8 };
      if (hyp(c.x - P.x, c.y - P.y) < 14) c.leg = 1 - c.leg;
    }
  },
  onObj(i) { if (i === 1) sayKey('o1', {}, 2); if (i === 2) sayKey('o2', {}, 2); if (i === 3) sayKey('o3', {}, 2); if (i === 4) { sayKey('o4', {}, 3); sfx('horn'); } },
  onHit(e, type) {
    if (e.kind !== 'hauler' || e.type !== 'wagon') return;
    const ms = G.ms;
    // the Oskai wrap their arrows in pitch-rag: now and then one sets a canvas alight
    if (type === 'arrow' && !(e.burn > 0) && Math.random() < 0.2) { e.burn = 12; sayKey('truckFire', { N: e.num }, 3); }
    else if (type !== 'fire' && G.t - (ms.hitT.any || -99) > 14) { ms.hitT.any = G.t; sayKey('truckHit', { N: e.num }, 2); }
    if (!ms.low[e.num] && e.hp > 0 && e.hp < e.maxHp * 0.35) { ms.low[e.num] = true; sayKey('truckLow', { N: e.num }, 3); }
  },
  onStructLost(e) { if (e.type === 'wagon') { sayKey('truckLost', { N: e.num }, 3); for (const c of G.ms.settlers) if (c.truck === e) c.truck = null; } },
  // when Dunmore falls the escort's voice passes to Corporal Okafor of the second squad, then to the APC crew
  onAllyDown(e) {
    const ms = G.ms, ok = ms.escort[1].members[0];
    if (e === ms.escort[0].members[0] && !ms.dunmoreDown) { ms.dunmoreDown = true; if (!ok.dead) { SPEAKERS.ALLY = { tag: 'CPL. OKAFOR', c: '#9fb4c2' }; sayKey('dunmoreDown', {}, 3); } else SPEAKERS.ALLY = { tag: 'COLONIAL APC', c: '#9fb4c2' }; }
    else if (e === ok && ms.dunmoreDown) SPEAKERS.ALLY = { tag: 'COLONIAL APC', c: '#9fb4c2' };
  },
  drawExtra() {
    const ms = G.ms;
    if (G.obj >= 4 && ms.pile) { const n = Math.floor(ms.beacon * 9); for (let i = 0; i < n; i++) { const x = ms.pile.x - 16 + (i % 3) * 13, y = ms.pile.y - 8 + Math.floor(i / 3) * 13; drawCrate(ctx, x, y); } }
  },
  marker() {
    const ms = G.ms, lead = this.lead();
    if (G.obj === 4) return { x: WG.CLAIM.x, y: WG.CLAIM.y, r: 230, label: 'THE CIRCLE', prog: ms.beacon };
    if (!ms.log.cleared && lead && hyp(lead.x - ms.log.x, lead.y - ms.log.y) < 320) return { x: ms.log.x, y: ms.log.y, r: 52, label: 'FALLEN TREE', prog: ms.log.prog };
    if (G.obj === 2) { // the village: when only a few are left near the road, point at the nearest one
      const foes = G.ents.filter(e => isFoe(e) && hyp(e.x - WG.VIL.x, e.y - WG.VIL.y) < 360);
      if (lead && foes.length && foes.length <= 4) { let b = foes[0], bd = 1e9; for (const e of foes) { const d = hyp(e.x - lead.x, e.y - lead.y); if (d < bd) { bd = d; b = e; } } return { x: b.x, y: b.y, r: 50, label: 'VILLAGERS' }; }
    }
    if (lead) return { x: lead.x, y: lead.y, r: 70, label: 'COLUMN' };
    return { x: WG.CLAIM.x, y: WG.CLAIM.y, r: 120, label: 'CLAIM' };
  },
  sub() {
    const ms = G.ms, live = this.live(), lead = this.lead();
    if (G.obj === 4) return { f: ms.beacon, txt: `${ms.contested ? 'contested' : ms.beaconOn ? 'unloading ' + Math.floor(ms.beacon * 100) + '%' : 'no one at the circle'} · ${live.length} trucks` };
    if (!ms.log.cleared && ms.log.prog > 0) return { f: ms.log.prog, txt: 'shifting tree ' + Math.floor(ms.log.prog * 100) + '%' };
    const st = lead ? ({ moving: 'rolling', waiting: 'waiting for escort', threat: 'under attack', blocked: 'road blocked', queued: 'rolling', gap: 'closing up', idle: 'starting up' }[lead.state] || '') : '';
    const hp = live.reduce((a, t) => a + Math.max(0, t.hp), 0) / (WG.N * WG_HP);
    return { f: hp, txt: `${live.length} of ${WG.N} trucks · ${st}` };
  },
  fail: () => G.ms.trucks.filter(t => !t.dead).length < 2,
  delivered() { return G.ms.trucks.filter(t => !t.dead && t.arrived).length; },
  ledger(win) { const n = win ? this.delivered() : 0; return [['Colonial Authority fee', win ? (CTX.c.pay || 90000) : 0], ['Per truck delivered', n * 30000]]; },
  endStat(ms) { return `<div><dt>Trucks</dt><dd>${this.delivered()} of ${WG.N}</dd></div>`; },
  scout: () => [WG.FORD, WG.RIDGE, WG.VIL, WG.LOG],
};
CINFO.wagons = c => ({ type: 'ESCORT · JOINT OP', cls: 'colony', title: 'Settler convoy', blurb: `Four trucks of settler families are heading north to found ${c.place || WG_PLACES[0]}. The Colonial Authority sends a squad and an APC, and us. A ford, a ridge road under a cliff, an Oskai village on the road, and a long hold while they unload.`, pay: `${money(c.pay || 90000)} + 30,000 cr per truck delivered`, client: 'Colonial Authority', tier: 2 });
RESULTS.wagons = (win, c) => {
  const pl = c.place || WG_PLACES[0], n = MISSIONS.wagons.delivered();
  return win ? { t: `${pl} is on the map. ${n} of ${WG.N} trucks made it, and the families were pitching tents inside the circle before we lifted off.`, k: 'good' } : { t: `The convoy for ${pl} turned back. The Authority will try again with more guns.`, k: 'bad' };
};
OFFERS.push((add, U) => { if (U || (founded() && SAVE.day >= 4 && Math.random() < 0.3)) add('wagons', { pay: 90000 + Math.min(40000, SAVE.day * 2500), place: pick(WG_PLACES), today: true }); });
