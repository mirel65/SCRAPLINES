// ================= V20 random jobs (2/3): hold a Colonial town against a Jackal raid =================
// Bigger than a homestead: a small Authority town on a main street, with a meeting hall, a chapel, a clinic, workshops
// and the supply depot the Jackals came for. Their trucks come up the roads and unload gunmen at the edge of town; the
// town's own militia holds the street barricades beside us (AI allies). The buildings are 'hab' entities like the
// homestead's, with their own art here (TOWN_DRAW).
SPEAKERS.REEVE = { tag: 'REEVE DALEY', c: '#cdbf8a' };
const TOWNS = ["Carrow's Landing", 'Port Ilse', 'Fenwick Station', 'Halden Cross'];
Object.assign(HAB_T, {
  hall:   { r: 46, hp: 2400, name: 'meeting hall' },
  chapel: { r: 26, hp: 800, name: 'chapel' },
  clinic: { r: 26, hp: 800, name: 'clinic' },
  shop:   { r: 26, hp: 900, name: 'workshop' },
  depot:  { r: 34, hp: 1400, name: 'supply depot' },
});
const TW = { T: { x: 900, y: 860 }, DZ: { x: 900, y: 2160 }, LANDER: { x: 1030, y: 2230 }, PAD: { x: 900, y: 520 }, BW: { x: 430, y: 878 }, BE: { x: 1370, y: 864 } };
const TW_HABS = [['hall', 0, -96, 0], ['chapel', -250, -110, 0], ['clinic', 250, -110, 0], ['shop', -250, 120, 0], ['shop', 245, 124, 0], ['depot', 0, 150, 0],
  ['cabin', -430, -60, 0.15], ['cabin', -420, 150, -0.1], ['cabin', 430, -70, -0.15], ['cabin', 420, 150, 0.1], ['dome', -110, 300, 0], ['tank', 140, -250, 0]];
const TW_MAIN = [[-20, 880], [300, 878], [600, 872], [900, 870], [1200, 866], [1500, 862], [1820, 858]];
const TW_NORTH = [[900, 820], [900, 500], [880, 250], [900, -30]];
const TW_SOUTH = [[900, 930], [900, 1300], [880, 1700], [900, 2080]];
// truck runs: in along a road, stop at the edge of town, unload
const TW_RUNS = {
  W: { path: [[-40, 882], [240, 879], [330, 879]], a: 0 },
  E: { path: [[1840, 858], [1560, 861], [1470, 862]], a: Math.PI },
  N: { path: [[900, -40], [890, 200], [895, 330]], a: Math.PI / 2 },
};
const TW_WAVES = [{ at: 6, trucks: ['W'], foot: { s: 4, a: 3, dirs: ['W'] } }, { at: 55, trucks: ['E', 'E'], foot: { s: 4, a: 3, dirs: ['N'] } }, { at: 105, trucks: ['W', 'E'], foot: { s: 5, a: 4, dirs: ['W', 'E'] } }, { at: 160, trucks: ['N', 'W', 'E'], foot: { s: 5, a: 4, dirs: ['N', 'E'] } }];
const TW_NAMES = ['Daley', 'Okafor', 'Ruth', 'Marek', 'Ines', 'Tomlin', 'Abebe', 'Sela', 'Corwin', 'Petra', 'Haas', 'Yusra', 'Benno', 'Lio'];
// when the shooting starts the colonists crouch behind the meeting hall, on the side away from the main street
const TW_HIDE = (() => { const o = []; for (let i = 0; i < 14; i++) o.push([-40 + (i % 7) * 17, -156 - Math.floor(i / 7) * 15]); return o; })();
// extra collision for the long buildings: one circle is not enough for a hall or a nave (cleared with the building by dropHab)
function habFoot(e, pts) { for (const [dx, dy, r] of pts) { const c = Math.cos(e.a || 0), s = Math.sin(e.a || 0), x = e.x + dx * c - dy * s, y = e.y + dx * s + dy * c; obstacles.push({ x, y, r, habE: e }); blockers.push({ x, y, r: r * 0.85, ref: e, team: 'p' }); } }
// ---------- town buildings (centred on 0,0) ----------
function drawTownHab(e, dead) {
  const t = e.type; ctx.save(); ctx.rotate(e.a || 0);
  if (t === 'hall') drawHall(dead);
  else if (t === 'chapel') drawChapelSmall(dead);
  else if (t === 'clinic') { drawPrefab(58, 40, false, dead, 41); if (!dead) { ctx.fillStyle = '#e6dfcb'; ctx.fillRect(-9, -7, 14, 14); ctx.fillStyle = '#c0453a'; ctx.fillRect(-4.5, -5, 4, 10); ctx.fillRect(-7, -2.5, 9, 5); } }
  else if (t === 'shop') drawWorkshop(dead, e.id || 3);
  else if (t === 'depot') drawSupplyDepot(dead);
  ctx.restore();
}
const _wreckHab = WRECK_DRAW.hab;
WRECK_DRAW.hab = (w, d) => { if (['hall', 'chapel', 'clinic', 'shop', 'depot'].includes(w.type)) { drawTownHab(w, true); return; } _wreckHab(w, d); };
function ruin(w, h, seed) {
  const rnd = mulberry32(seed), x0 = -w / 2, y0 = -h / 2;
  ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.fillRect(x0 + 6, y0 + 8, w, h);
  ctx.fillStyle = '#1e1c17'; ctx.fillRect(x0, y0, w, h);
  ctx.fillStyle = '#2c2a23'; for (let i = 0; i < w * h / 260; i++) { ctx.save(); ctx.translate(x0 + rnd() * w, y0 + rnd() * h); ctx.rotate(rnd() * 3); ctx.fillRect(-7, -3, 10 + rnd() * 12, 5); ctx.restore(); }
  ctx.strokeStyle = '#3a372e'; ctx.lineWidth = 2; ctx.strokeRect(x0 + 1, y0 + 1, w - 2, h - 2);
  ctx.fillStyle = 'rgba(10,8,6,.55)'; ctx.beginPath(); ctx.ellipse(0, 0, w * 0.32, h * 0.36, 0, 0, TAU); ctx.fill();
}
function drawHall(dead) {
  const w = 132, h = 76, x0 = -w / 2, y0 = -h / 2;
  if (dead) { ruin(w, h, 88); return; }
  ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.fillRect(x0 + 7, y0 + 9, w, h + 12);
  ctx.fillStyle = '#24231d'; ctx.fillRect(x0 - 2, y0 - 2, w + 4, h + 4);
  // a long hall in two pitches with a clerestory down the ridge
  ctx.fillStyle = '#a49b7c'; ctx.fillRect(x0, y0, w, h / 2); ctx.fillStyle = '#857d62'; ctx.fillRect(x0, 0, w, h / 2);
  ctx.strokeStyle = 'rgba(0,0,0,.17)'; ctx.lineWidth = 1; for (let x = x0 + 3; x < x0 + w; x += 3.2) { ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, y0 + h); ctx.stroke(); }
  ctx.fillStyle = '#5d6a6f'; ctx.fillRect(x0 + 10, -5, w - 20, 10); ctx.fillStyle = 'rgba(190,210,215,.45)'; for (let x = x0 + 14; x < x0 + w - 12; x += 9) ctx.fillRect(x, -3.5, 6, 7);
  ctx.strokeStyle = 'rgba(255,255,255,.16)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x0, -6); ctx.lineTo(x0 + w, -6); ctx.stroke();
  // Authority bands at both ends, a porch on the street side, the town siren on its pole
  for (const bx of [x0 + 2, x0 + w - 7]) { ctx.fillStyle = '#4f6a78'; ctx.fillRect(bx, y0, 5, h); }
  ctx.fillStyle = '#4a3e2c'; ctx.fillRect(x0 + 14, y0 + h, w - 28, 11); ctx.strokeStyle = 'rgba(30,22,14,.6)'; ctx.lineWidth = 0.8; for (let x = x0 + 15; x < x0 + w - 14; x += 4) { ctx.beginPath(); ctx.moveTo(x, y0 + h); ctx.lineTo(x, y0 + h + 11); ctx.stroke(); }
  ctx.fillStyle = '#2e2416'; for (let x = x0 + 16; x < x0 + w - 14; x += 18) ctx.fillRect(x, y0 + h + 8, 3, 3);
  ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.arc(x0 + 26, y0 + 14, 8, 0, TAU); ctx.fill();
  ctx.fillStyle = '#4a4c45'; ctx.beginPath(); ctx.arc(x0 + 24, y0 + 12, 7, 0, TAU); ctx.fill(); ctx.fillStyle = '#c87430'; ctx.beginPath(); ctx.arc(x0 + 24, y0 + 12, 3.4, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(x0 + w - 40, y0 + 6, 26, 14); ctx.fillStyle = '#1f2a33'; ctx.fillRect(x0 + w - 42, y0 + 4, 26, 14);
  ctx.fillStyle = 'rgba(30,40,46,.85)'; ctx.font = '10px "Saira Stencil One", Impact, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('MEETING HALL', 0, h / 4 + 5);
}
function drawChapelSmall(dead) {
  const w = 62, h = 40, x0 = -w / 2, y0 = -h / 2;
  if (dead) { ruin(w + 14, h, 77); return; }
  ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.fillRect(x0 + 6, y0 + 8, w + 14, h);
  ctx.fillStyle = '#24231d'; ctx.fillRect(x0 - 2, y0 - 2, w + 4, h + 4);
  ctx.fillStyle = '#b3a98a'; ctx.fillRect(x0, y0, w, h / 2); ctx.fillStyle = '#958c70'; ctx.fillRect(x0, 0, w, h / 2);
  ctx.strokeStyle = 'rgba(0,0,0,.16)'; ctx.lineWidth = 1; for (let x = x0 + 3; x < x0 + w; x += 3.2) { ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, y0 + h); ctx.stroke(); }
  // the steeple: a square tower at the west end with a small cross on its cap
  ctx.fillStyle = '#7d765f'; ctx.fillRect(x0 - 14, -10, 18, 20); ctx.strokeStyle = '#3a372e'; ctx.lineWidth = 1.2; ctx.strokeRect(x0 - 14, -10, 18, 20);
  ctx.fillStyle = '#5a5444'; ctx.beginPath(); ctx.moveTo(x0 - 14, -10); ctx.lineTo(x0 - 5, -1); ctx.lineTo(x0 + 4, -10); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e6dfcb'; ctx.fillRect(x0 - 6, -6, 2, 10); ctx.fillRect(x0 - 9, -3, 8, 2);
  ctx.fillStyle = 'rgba(190,210,215,.35)'; for (let x = x0 + 12; x < x0 + w - 6; x += 12) { ctx.fillRect(x, y0 + 3, 4, 6); ctx.fillRect(x, h / 2 - 9, 4, 6); }
}
function drawWorkshop(dead, seed) {
  const w = 60, h = 44, x0 = -w / 2, y0 = -h / 2;
  if (dead) { ruin(w, h, seed + 5); return; }
  ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.fillRect(x0 + 6, y0 + 8, w, h);
  ctx.fillStyle = '#5c5f57'; ctx.fillRect(x0, y0, w, h); ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.fillRect(x0, 0, w, h / 2);
  ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = 1; for (let y = y0 + 4; y < y0 + h; y += 4) { ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x0 + w, y); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(230,220,190,.2)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, y0); ctx.lineTo(0, y0 + h); ctx.stroke();
  ctx.fillStyle = '#2b2c28'; ctx.fillRect(x0 + 12, y0 + h - 2, 22, 4); hazard(ctx, x0 + 12, y0 + h + 2, 22, 3);
  ctx.fillStyle = 'rgba(120,58,30,.3)'; ctx.fillRect(x0 + 40, y0 + 6, 10, 8);
  ctx.fillStyle = '#3a3b36'; ctx.beginPath(); ctx.arc(x0 + 8, y0 + 8, 4, 0, TAU); ctx.fill();
}
function drawSupplyDepot(dead) {
  if (dead) { ruin(84, 60, 66); return; }
  const s0 = ctx;
  quonset(-14, 0, 58, 54, '#5d6158');
  ctx.fillStyle = 'rgba(30,40,46,.8)'; ctx.font = '8px "Saira Stencil One", Impact, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('C·A STORES', -14, 3);
  for (const [x, y, c] of [[30, -16, '#4f6a78'], [30, 6, '#6b5537'], [30, 26, '#4f6a78']]) { ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(x - 8, y - 6, 22, 16); ctx.fillStyle = c; ctx.fillRect(x - 10, y - 8, 22, 16); ctx.strokeStyle = 'rgba(0,0,0,.4)'; ctx.lineWidth = 1; ctx.strokeRect(x - 10, y - 8, 22, 16); }
  ctx = s0;
}
// the colony's own shuttle: a stubby Authority lifter with a delta wing, parked nose east
function paintShuttle(g, x, y, a) {
  g.save(); g.translate(x, y); g.rotate(a);
  g.fillStyle = 'rgba(0,0,0,.42)'; g.beginPath(); g.moveTo(56, 8); g.lineTo(-30, 46); g.lineTo(-48, 46); g.lineTo(-40, 8); g.lineTo(-40, -2); g.lineTo(-48, -32); g.lineTo(-30, -32); g.closePath(); g.fill();
  // delta wing
  g.fillStyle = '#5d6a70'; g.beginPath(); g.moveTo(30, 0); g.lineTo(-34, 38); g.lineTo(-46, 38); g.lineTo(-38, 0); g.lineTo(-46, -38); g.lineTo(-34, -38); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 1; g.stroke();
  g.fillStyle = '#4f6a78'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(-30, s * 30); g.lineTo(-42, s * 34); g.lineTo(-44, s * 38); g.lineTo(-34, s * 38); g.closePath(); g.fill(); }
  // fuselage
  const gr = g.createLinearGradient(0, -12, 0, 12); gr.addColorStop(0, '#b3b5ad'); gr.addColorStop(0.5, '#93968e'); gr.addColorStop(1, '#6c6f68');
  g.fillStyle = gr; g.beginPath(); g.moveTo(54, 0); g.quadraticCurveTo(50, -11, 30, -12); g.lineTo(-44, -10); g.lineTo(-48, 0); g.lineTo(-44, 10); g.lineTo(30, 12); g.quadraticCurveTo(50, 11, 54, 0); g.fill();
  g.strokeStyle = '#2b2d28'; g.lineWidth = 1.2; g.stroke();
  g.fillStyle = '#1c2a33'; g.beginPath(); g.moveTo(50, 0); g.quadraticCurveTo(46, -7, 36, -7); g.lineTo(36, 7); g.quadraticCurveTo(46, 7, 50, 0); g.fill();
  g.fillStyle = 'rgba(160,190,200,.35)'; g.fillRect(38, -5, 6, 3);
  g.fillStyle = '#4f6a78'; g.fillRect(-8, -12, 6, 24); g.fillStyle = 'rgba(230,223,203,.55)'; g.fillRect(-2, -12, 1.5, 24);
  g.fillStyle = '#2b2d28'; for (const s of [-1, 1]) { g.fillRect(-52, s * 5 - 3, 8, 6); }
  g.fillStyle = 'rgba(30,40,46,.8)'; g.font = '8px "Saira Stencil One", Impact, sans-serif'; g.textAlign = 'center'; g.fillText('C·A', 16, 3);
  g.restore();
}
// ---------- the ground: streets, fenced plots, the shuttle pad, barricades ----------
function paintTown(g) {
  const T = TW.T, rnd = mulberry32(5150);
  // crop plots south of town and a fallow strip on the east
  for (const [x, y, w, h, col] of [[T.x - 420, T.y + 380, 220, 150, '#5d6b38'], [T.x - 170, T.y + 410, 170, 140, '#7a7a3e'], [T.x + 190, T.y + 400, 200, 150, '#55703c'], [T.x + 440, T.y + 360, 150, 190, '#6a7a3a']]) {
    g.fillStyle = 'rgba(66,58,40,.8)'; g.fillRect(x - w / 2, y - h / 2, w, h);
    for (let yy = y - h / 2 + 4; yy < y + h / 2 - 2; yy += 7) { g.fillStyle = col; for (let xx = x - w / 2 + 3; xx < x + w / 2 - 3; xx += 5 + rnd() * 2) g.fillRect(xx, yy + rnd() * 1.2, 3 + rnd() * 2, 3.4); }
    g.strokeStyle = 'rgba(30,24,16,.6)'; g.lineWidth = 1; g.strokeRect(x - w / 2, y - h / 2, w, h);
  }
  // fence posts along the plots
  g.fillStyle = '#3a3226'; for (let x = T.x - 540; x < T.x + 540; x += 18) { if (Math.abs(x - T.x) < 40) continue; g.fillRect(x, T.y + 296, 3, 3); }
  // the shuttle pad north of the hall, with the colony's own shuttle parked on it
  const P = TW.PAD; g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(P.x - 86, P.y - 64, 176, 132); g.fillStyle = '#44463e'; g.fillRect(P.x - 90, P.y - 68, 176, 132);
  g.strokeStyle = 'rgba(220,178,78,.4)'; g.lineWidth = 3; g.setLineDash([12, 8]); g.strokeRect(P.x - 80, P.y - 58, 156, 112); g.setLineDash([]);
  stencilG(g, 'C·A PAD 2', P.x - 2, P.y + 46, 14, 'rgba(220,178,78,.42)');
  paintShuttle(g, P.x - 4, P.y - 8, 0);
  // street furniture: lamp posts, a notice board, benches
  for (let x = T.x - 330; x <= T.x + 330; x += 110) for (const s of [-1, 1]) { g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.arc(x + 2, T.y + s * 32 + 2, 3, 0, TAU); g.fill(); g.fillStyle = '#3d3b33'; g.beginPath(); g.arc(x, T.y + s * 32, 2.6, 0, TAU); g.fill(); g.fillStyle = 'rgba(230,210,150,.3)'; g.beginPath(); g.arc(x, T.y + s * 32, 7, 0, TAU); g.fill(); }
  g.fillStyle = '#4a3e2c'; g.fillRect(T.x - 92, T.y - 36, 26, 6); g.fillRect(T.x + 64, T.y - 36, 26, 6);
  // militia barricades across the main street at both ends of town
  for (const B of [TW.BW, TW.BE]) { sandbagLine(g, B.x, B.y - 60, B.x, B.y - 22, 2); sandbagLine(g, B.x, B.y + 22, B.x, B.y + 60, 2); }
  // a stencilled town sign by the south road
  g.fillStyle = '#3d3a2e'; g.fillRect(T.x + 40, T.y + 300, 128, 16); stencilG(g, String(CTX.c.place || TOWNS[0]).toUpperCase(), T.x + 104, T.y + 312, 10, 'rgba(220,210,170,.75)');
}
MISSIONS.outpost = {
  id: 'outpost', type: 'Defend', HOLD: 210,
  title: () => `Hold ${CTX.c.place || TOWNS[0]}`,
  lede: () => `${CTX.c.place || TOWNS[0]} is a Colonial Authority town of sixty people: a main street, a meeting hall, a chapel, a clinic, workshops and an Authority supply depot. A Jackal crew wants the depot, and their trucks are already on the roads. The town militia has eight people with hunting rifles at two barricades. Get there, hold the town until the raiders give up, then stop whatever they send last. The Authority pays for every colonist and every building still standing.`,
  objectives: () => ['Reach the town', 'Hold the town until the raiders give up', 'Stop the last push'],
  vars: () => ({ SITE: CTX.c.place || TOWNS[0] }),
  lines: {
    start: [['PELL', 'Scrapline, Pell. A Jackal crew has been seen on the roads around {SITE}. Sixty colonists and an Authority depot. Get there first.'], ['REEVE', 'Reeve Daley, {SITE}. We have a militia of eight with deer rifles. Please hurry.']],
    o1: [['REEVE', 'You are here. Militia, hold the barricades! Everyone else into the hall!'], ['PELL', 'The Authority would like the depot intact. And the colonists, naturally.']],
    truck: [['{S}', 'Trucks on the {DIR} road!'], ['ALLY', 'Jackal trucks, {DIR} side!'], ['DISPATCH', 'Engines on the {DIR} road. Here they come.']],
    unload: [['{S}', 'They are piling out of the truck!'], ['ALLY', 'Gunmen off the truck, {DIR} barricade!']],
    habHit: [['REEVE', 'They are shooting up the {HAB}!'], ['REEVE', 'The {HAB}! Someone get them off the {HAB}!']],
    depotHit: [['REEVE', 'They are at the depot! That is our winter in there!'], ['ALLY', 'Raiders on the depot!']],
    habLost: [['REEVE', 'The {HAB} is burning. We built that with our hands.'], ['PELL', 'Noted. The Authority will rebuild. Eventually.']],
    colonistDown: [['REEVE', 'They shot {NAME}!'], ['REEVE', '{NAME} is down. Oh no.']],
    allyDown: [['ALLY', 'Militia down! We lost one!'], ['ALLY', 'They got one of ours at the barricade!']],
    o2: [['DISPATCH', 'Walker on the north road. They brought a Rook.'], ['REEVE', 'A walker? Against farmers?'], ['MULE', 'Leave the Rook to me.']],
    rookDown: [['{S}', 'Rook is down! Their walker is scrap!'], ['ALLY', 'The walker is down! They are breaking!']],
    win: [['REEVE', 'They are running. They are actually running. {SITE} owes you.'], ['PELL', 'The Authority will pay promptly. Relatively.']],
    lose: [['PELL', '{SITE} is lost. Pull your people out.']],
    ambient: [['REEVE', 'We had a harvest supper planned for Sunday. I suppose we still do.'], ['PELL', 'For the record, raiding an Authority town is a hanging offence. Nobody has ever been hanged.'], ['{S}', 'Nice town. Real windows.'], ['ALLY', 'I fix tractors. I have no idea what I am doing with this rifle.']],
  },
  map() {
    const T = TW.T;
    return { w: 1800, h: 2400, seed: 5150 + (CTX.c.id % 5), treeN: 280, brushN: 60,
      clear: [[TW.DZ.x, TW.DZ.y, 250, 'soil'], [T.x, T.y, 560, 'soil'], [T.x, T.y + 420, 520, 'soil'], [TW.PAD.x, TW.PAD.y, 170, 'soil'], [T.x - 520, T.y, 220, 'soil'], [T.x + 520, T.y, 220, 'soil']],
      roads: [{ pts: TW_MAIN, w: 46 }, { pts: TW_NORTH, w: 36 }, { pts: TW_SOUTH, w: 34 }],
      brushF: [[460, 1540, 50], [1340, 1540, 50], [300, 1220, 46], [1500, 1220, 46], [380, 380, 46], [1420, 380, 46], [700, 1880, 44], [1100, 1880, 44]],
      obst: [[TW.LANDER.x, TW.LANDER.y, 50]],
      block: [[TW.LANDER.x, TW.LANDER.y, 40]],
      covers: [{ x: TW.BW.x, y: TW.BW.y, r: 72 }, { x: TW.BE.x, y: TW.BE.y, r: 72 }],
      paint: g => {
        paintDZ(g, TW.DZ, TW.LANDER, 'DZ-14', -0.35); paintTown(g);
        prop(g, 'crates', T.x + 80, T.y + 205); prop(g, 'pallets', T.x - 80, T.y + 210); prop(g, 'truck', T.x - 120, T.y + 140, { a: Math.PI / 2, tk: 'flat' });
        prop(g, 'drums', T.x + 330, T.y + 80); prop(g, 'tires', T.x - 340, T.y + 70); prop(g, 'gen', T.x + 160, T.y - 160); prop(g, 'lumber', T.x - 320, T.y - 190, { a: 0.3 });
        prop(g, 'flood', T.x - 110, T.y - 160); prop(g, 'flood', T.x + 110, T.y + 230); prop(g, 'jeep', T.x + 330, T.y - 190, { a: 1.4 }); prop(g, 'crate', T.x + 300, T.y + 230); prop(g, 'crate', T.x + 312, T.y + 242);
      } };
  },
  setup() {
    const T = TW.T, ms = G.ms = { habs: [], colonists: [], waveI: 0, t1: 0, t2: 0, habT: -99, depotT: -99, trucks: [], rook: null, rookSaid: false };
    G.foe = 'jackals';
    SPEAKERS.ALLY = { tag: 'MILITIA', c: '#b9a77a' };
    opsStart(TW.DZ);
    for (const [t, dx, dy, a] of TW_HABS) ms.habs.push(addHab(t, T.x + dx, T.y + dy, a));
    ms.hall = ms.habs[0]; ms.depot = ms.habs.find(h => h.type === 'depot');
    habFoot(ms.hall, [[-48, 0, 30], [48, 0, 30]]);
    addStruct({ kind: 'turret', x: T.x - 70, y: T.y - 170, r: 12, hp: 300, maxHp: 300, sight: 200, aim: -Math.PI / 2, cd: 0, think: rr(0, 0.3), target: null });
    const work = [[-150, -40], [-180, 30], [-90, 60], [120, -40], [170, 40], [60, 60], [-300, 40], [300, 40], [-60, 230], [60, 250], [-200, 240], [200, 240], [-380, -150], [380, -150]];
    ms.colonists = TW_NAMES.map((name, i) => add({ team: 'p', kind: 'crew', name, x: T.x + work[i][0], y: T.y + work[i][1], r: 6, hp: 45, maxHp: 45, face: rr(0, TAU), sight: 120, post: { x: T.x + work[i][0], y: T.y + work[i][1] }, home: work[i], work: rr(0, 3), civ: true, col: ['#6f7d4e', '#7a6a4e', '#5d6e7a'][i % 3] }));
    // the militia: two squads of four at the street barricades
    ms.mil = [spawnAllySquad({ key: 'MILW', name: 'West barricade', lead: 'Okafor', x: TW.BW.x + 30, y: TW.BW.y, uni: 'militia', color: '#b9a77a', hp: 48, face: Math.PI }),
      spawnAllySquad({ key: 'MILE', name: 'East barricade', lead: 'Marek', x: TW.BE.x - 30, y: TW.BE.y, uni: 'militia', color: '#b9a77a', hp: 48, face: 0, weapon: 'allymg' })];
    allyGoal(ms.mil[0], TW.BW.x + 26, TW.BW.y, 'hold', 30); allyGoal(ms.mil[1], TW.BE.x - 26, TW.BE.y, 'hold', 30);
    exploreCircle(T.x, T.y, 520);
    // scouts already on the south road between our drop zone and the town
    group('scouts', { breakAt: 0.4, label: 'scouts' }, [['spear', 880, 1500], ['spear', 920, 1520], ['archer', 860, 1470], ['archer', 940, 1480]]);
  },
  start() { for (const l of this.lines.start) sayLine(l, 2); },
  band() { return G.ents.filter(e => isFoe(e) && e.kind !== 'jtruck').length + G.spawnQ.length + G.ms.trucks.filter(t => !t.dead && !t.unloaded).length; },
  // raiders still in the fight: on foot near the town (parked trucks and stragglers out in the trees do not hold the contract up)
  near() { const T = TW.T; return G.ents.filter(e => isFoe(e) && e.kind !== 'jtruck' && hyp(e.x - T.x, e.y - T.y) < 700); },
  danger() { return foesWithin(TW.T, 0, 560) > 0; },
  truck(dir, k) {
    const R = TW_RUNS[dir], p0 = R.path[0], ms = G.ms;
    const t = spawnNative('jtruck', p0[0] + (dir === 'N' ? k * 30 : 0), p0[1] + (dir === 'N' ? 0 : k * 26), 'raid', { path: R.path.slice(1), wi: 0, speed: 38, a: R.a, face: R.a, cargo: k % 2 ? 'fuel' : 'box', men: 3, stay: true, alert: true, stopAt: R.path[R.path.length - 1], dir });
    G.groups.raid = G.groups.raid || { breakAt: 0, fleeTo: 'edge', label: 'raiders', n0: 0, broken: false };
    ms.trucks.push(t); return t;
  },
  unload(t) {
    const ms = G.ms; t.unloaded = true; t.stopT = 1e9;
    const gid = 'off' + t.id, kinds = ['outlaw', 'gunner', 'outlaw', 'gunner'];
    G.groups[gid] = { breakAt: 0.3, fleeTo: 'edge', label: 'raiders', n0: kinds.length, broken: false };
    const T = TW.T;
    kinds.forEach((k, i) => spawnNative(k, t.x - Math.cos(t.a) * 26 + rr(-14, 14), t.y - Math.sin(t.a) * 26 + rr(-14, 14), gid, { alert: true, last: { x: T.x + rr(-120, 120), y: T.y + rr(-60, 140) }, face: t.a }));
    if (G.t - (ms.unloadT || -99) > 15) { ms.unloadT = G.t; sayKey('unload', { DIR: DIR_NAME[t.dir] }, 1); }
  },
  update(dt) {
    const ms = G.ms, T = TW.T, hide = this.danger();
    ms.colonists.forEach((c, i) => { if (c.dead) return; const p = hide ? TW_HIDE[i] : c.home; c.post = { x: T.x + p[0], y: T.y + (hide ? 0 : 0) + p[1] }; });
    for (const h of ms.habs) if (!h.dead && h.hp < h.maxHp * 0.55 && Math.random() < dt * 2) smoke(h.x + rr(-h.r, h.r) * 0.6, h.y + rr(-h.r, h.r) * 0.6, 8, 22);
    for (const t of ms.trucks) if (!t.dead && !t.unloaded && !t.dropped && t.stopAt && hyp(t.x - t.stopAt[0], t.y - t.stopAt[1]) < 26) this.unload(t);
    for (const t of ms.trucks) if (!t.dead && !t.unloaded && t.dropped) t.unloaded = true;   // shot up on the way in: it already dropped its men
    if (G.obj === 0 && oursNear(T, 420)) completeObj();
    if (G.obj === 1) {
      const el = G.t - ms.t1;
      if (ms.waveI < TW_WAVES.length && el >= TW_WAVES[ms.waveI].at) {
        const w = TW_WAVES[ms.waveI];
        w.trucks.forEach((d, k) => this.truck(d, k));
        if (w.foot) spawnWave(w.foot, 'foot' + ms.waveI, T);
        sayKey('truck', { DIR: joinList([...new Set(w.trucks.map(d => DIR_NAME[d]))]) }, 2); sfx('horn');
        ms.waveI++;
      }
      if (el >= this.HOLD) completeObj();
    }
    if (G.obj === 2) {
      if (ms.rook && ms.rook.dead && !ms.rookSaid) { ms.rookSaid = true; sayKey('rookDown', {}, 3); }
      if (ms.rook && ms.rook.dead && G.t > ms.t2 + 14 && !G.spawnQ.length && (this.near().length <= 2 || (G.t > ms.t2 + 100 && this.near().length <= 5))) endGame(true);
    }
  },
  onObj(i) {
    const ms = G.ms, T = TW.T;
    if (i === 1) { ms.t1 = G.t; sayKey('o1', {}, 2); }
    if (i === 2) {
      ms.t2 = G.t; sayKey('o2', {}, 3); sfx('horn');
      ms.rook = spawnNative('hopper', 890, -30, 'rook', { alert: true, last: { x: T.x, y: T.y - 120 }, face: Math.PI / 2 });
      G.groups.rook = { breakAt: 0, fleeTo: 'edge', label: 'walker', n0: 1, broken: false };
      this.truck('N', 1); this.truck('W', 0); this.truck('E', 0);
      for (const n of G.ents) if (isFoe(n)) alertNative(n, T.x + rr(-100, 100), T.y + rr(-60, 120));
    }
  },
  onHit(e) {
    const ms = G.ms;
    if (e === ms.depot && G.t - ms.depotT > 18) { ms.depotT = G.t; sayKey('depotHit', {}, 2); }
    else if (e.kind === 'hab' && G.t - ms.habT > 15) { ms.habT = G.t; sayKey('habHit', { HAB: e.label }, 2); }
  },
  onStructLost(e) { if (e.kind === 'hab') { dropHab(e); sayKey('habLost', { HAB: e.label }, 2); } },
  onCrewDown(c) { sayKey('colonistDown', { NAME: c.name }, 2); },
  marker() {
    const T = TW.T;
    if (G.obj === 0) return { x: T.x, y: T.y, r: 300, label: 'TOWN' };
    if (G.obj === 1) return { x: T.x, y: T.y - 20, r: 120, label: 'MAIN STREET', prog: clamp((G.t - G.ms.t1) / this.HOLD, 0, 1) };
    const r = G.ms.rook; if (r && !r.dead) return { x: r.x, y: r.y, r: 60, label: 'ROOK' };
    const left = this.near(); if (left.length && left.length <= 4) { let b = left[0], bd = 1e9; for (const e of left) { const d = hyp(e.x - T.x, e.y - T.y); if (d < bd) { bd = d; b = e; } } return { x: b.x, y: b.y, r: 50, label: 'RAIDERS' }; }
    return { x: T.x, y: T.y, r: 300, label: 'TOWN' };
  },
  sub() {
    const ms = G.ms, n = crewAlive(ms.colonists), b = ms.habs.filter(h => !h.dead).length;
    if (G.obj === 1) { const f = clamp((G.t - ms.t1) / this.HOLD, 0, 1); return { f, txt: `holding ${Math.floor(f * 100)}% · ${n} colonists · ${b} buildings` }; }
    if (G.obj === 2) { const left = this.near().length + G.spawnQ.length; return { f: clamp(left / 16, 0, 1), txt: `${ms.rook && !ms.rook.dead ? 'Rook up · ' : ''}${left} raiders · ${n} colonists` }; }
    return { f: n / TW_NAMES.length, txt: `${n} colonists in town` };
  },
  fail: () => G.ms.hall.dead || crewAlive(G.ms.colonists) === 0,
  drawExtra() { for (const h of G.ms.habs) if (!h.dead) { ctx.save(); ctx.translate(h.x, h.y); if (HAB_T[h.type] && ['hall', 'chapel', 'clinic', 'shop', 'depot'].includes(h.type)) drawTownHab(h, false); else drawHab(h, false); ctx.restore(); } },
  ledger(win) { const ms = G.ms, n = crewAlive(ms.colonists), b = ms.habs.filter(h => !h.dead).length; return [['Colonial Authority fee', win ? CTX.c.pay || 140000 : 0], ['Colonists unhurt', win ? n * 4000 : 0], ['Buildings standing', win ? b * 6000 : 0]]; },
  endStat: ms => `<div><dt>Colonists</dt><dd>${crewAlive(ms.colonists)} of ${TW_NAMES.length}</dd></div>`,
  scout: () => [TW.T],
};
JACKAL_KIND.outpost = 1;
CINFO.outpost = c => ({ type: 'DEFEND · JACKALS', cls: 'colony', title: `Hold ${c.place || TOWNS[0]}`, blurb: `A Jackal crew is on the roads around ${c.place || TOWNS[0]}, a Colonial town of sixty people with an Authority supply depot. Their trucks will come up the main street. Hold the town with its militia until the raiders give up.`, pay: `${money(c.pay || 140000)} + 4,000 cr per colonist + 6,000 cr per building standing`, client: 'Colonial Authority', tier: 3 });
RESULTS.outpost = (win, c) => {
  const pl = c.place || TOWNS[0], n = crewAlive(G.ms.colonists || []), b = (G.ms.habs || []).filter(h => !h.dead).length;
  return win ? { t: `${pl} held. ${n} of the ${TW_NAMES.length} colonists who stayed above ground came through, and ${b} of ${TW_HABS.length} buildings are still standing. The Jackals left their trucks in the street.`, k: 'good' } : { t: `${pl} fell to the Jackals. The Authority will send someone to count what is left.`, k: 'bad' };
};
OFFERS.push((add, U) => { if (!founded()) return; if (U || (SAVE.day >= 5 && Math.random() < 0.3)) add('outpost', { pay: 120000 + Math.min(50000, SAVE.day * 3000), place: pick(TOWNS), foe: 'jackals', today: true }); });
