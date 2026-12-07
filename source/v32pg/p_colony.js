// ================= the Colonial Authority: hold a settler homestead =================
// A homestead is six settlers, a wire fence, one old turret and a handful of prefab buildings. The buildings are real
// targets ('hab' entities): the Oskai hack at them, arrows stick in them, and a burnt one stays a ruin.
SPEAKERS.SETTLER = { tag: 'SETTLER', c: '#a9c08a' };
ARMOR.hab = { arrow: 0.6, spear: 0.4, melee: 0.25, beast: 0.1, gun: 0.6, shell: 0.3 };
const HAB_T = {
  lodge: { r: 40, hp: 1800, name: 'lodge' },
  cabin: { r: 22, hp: 700, name: 'cabin' },
  dome:  { r: 26, hp: 520, name: 'greenhouse' },
  tank:  { r: 17, hp: 600, name: 'water tower' },
};
function addHab(type, x, y, a) {
  const T = HAB_T[type], e = add({ team: 'p', kind: 'hab', type, fixed: true, x, y, a: a || 0, r: T.r, hp: T.hp, maxHp: T.hp, sight: 150, label: T.name });
  obstacles.push({ x, y, r: T.r, habE: e }); blockers.push({ x, y, r: T.r * 0.85, ref: e, team: 'p' });
  return e;
}
function dropHab(e) { obstacles = obstacles.filter(o => o.habE !== e); blockers = blockers.filter(o => o.ref !== e); }
// ---------- drawing (centred on 0,0; the caller translates) ----------
function drawHab(e, dead) {
  ctx.save(); ctx.rotate(e.a || 0);
  const t = e.type;
  if (t === 'dome') drawDome(dead);
  else if (t === 'tank') drawWaterTower(dead);
  else drawPrefab(t === 'lodge' ? 112 : 52, t === 'lodge' ? 64 : 36, t === 'lodge', dead, e.id || 1);
  ctx.restore();
}
function drawPrefab(w, h, big, dead, seed) {
  const rnd = mulberry32(seed * 13 + 5), x0 = -w / 2, y0 = -h / 2;
  ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.fillRect(x0 + 6, y0 + 8, w, h);
  if (dead) {
    ctx.fillStyle = '#1e1c17'; ctx.fillRect(x0, y0, w, h);
    ctx.fillStyle = '#2c2a23'; for (let i = 0; i < 9; i++) { ctx.save(); ctx.translate(x0 + rnd() * w, y0 + rnd() * h); ctx.rotate(rnd() * 3); ctx.fillRect(-7, -3, 10 + rnd() * 10, 5); ctx.restore(); }
    ctx.strokeStyle = '#3a372e'; ctx.lineWidth = 2; ctx.strokeRect(x0 + 1, y0 + 1, w - 2, h - 2);
    ctx.fillStyle = 'rgba(10,8,6,.55)'; ctx.beginPath(); ctx.ellipse(rnd() * 10 - 5, 0, w * 0.3, h * 0.35, 0, 0, TAU); ctx.fill();
    return;
  }
  // corrugated roof in two pitches, the north one in the light
  ctx.fillStyle = '#24231d'; ctx.fillRect(x0 - 2, y0 - 2, w + 4, h + 4);
  ctx.fillStyle = '#aba283'; ctx.fillRect(x0, y0, w, h / 2); ctx.fillStyle = '#8b8367'; ctx.fillRect(x0, 0, w, h / 2);
  ctx.strokeStyle = 'rgba(0,0,0,.18)'; ctx.lineWidth = 1; for (let x = x0 + 3; x < x0 + w; x += 3.2) { ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, y0 + h); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x0, 0); ctx.lineTo(x0 + w, 0); ctx.stroke();
  // the Colonial Authority band across one end
  ctx.fillStyle = '#4f6a78'; ctx.fillRect(x0 + w - 9, y0, 5, h); ctx.fillStyle = 'rgba(230,223,203,.5)'; ctx.fillRect(x0 + w - 4, y0, 1.5, h);
  // rust streaks and patched sheets
  for (let i = 0; i < (big ? 5 : 3); i++) { ctx.fillStyle = 'rgba(120,58,30,.28)'; ctx.fillRect(x0 + 4 + rnd() * (w - 20), y0 + rnd() * (h - 8), 3 + rnd() * 6, 4 + rnd() * 6); }
  ctx.fillStyle = '#6f6a55'; ctx.fillRect(x0 + 6 + rnd() * (w * 0.4), y0 + 3, 12, h / 2 - 5);
  // solar panel and a vent stack
  ctx.fillStyle = '#1f2a33'; ctx.fillRect(x0 + w * 0.42, y0 + 4, big ? 26 : 14, big ? 12 : 9); ctx.strokeStyle = 'rgba(140,170,190,.4)'; ctx.lineWidth = 0.7;
  for (let k = 1; k < (big ? 4 : 3); k++) { ctx.beginPath(); ctx.moveTo(x0 + w * 0.42 + k * (big ? 6.5 : 4.7), y0 + 4); ctx.lineTo(x0 + w * 0.42 + k * (big ? 6.5 : 4.7), y0 + (big ? 16 : 13)); ctx.stroke(); }
  ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.arc(x0 + 12 + 2, h / 4 + 3, 4, 0, TAU); ctx.fill();
  ctx.fillStyle = '#4a4c45'; ctx.beginPath(); ctx.arc(x0 + 12, h / 4, 4, 0, TAU); ctx.fill(); ctx.fillStyle = '#23241f'; ctx.beginPath(); ctx.arc(x0 + 12, h / 4, 2, 0, TAU); ctx.fill();
  if (big) {
    // the lodge: a raised centre section, a porch along the south wall and a radio mast
    ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.fillRect(-20, y0 + 4, 44, h - 4);
    ctx.fillStyle = '#b8af8f'; ctx.fillRect(-22, y0 + 2, 44, h / 2 - 2); ctx.fillStyle = '#968e70'; ctx.fillRect(-22, 0, 44, h / 2 - 2);
    ctx.strokeStyle = 'rgba(0,0,0,.18)'; ctx.lineWidth = 1; for (let x = -20; x < 22; x += 3.2) { ctx.beginPath(); ctx.moveTo(x, y0 + 2); ctx.lineTo(x, h / 2 - 2); ctx.stroke(); }
    ctx.fillStyle = '#4a3e2c'; ctx.fillRect(x0 + 8, y0 + h, w - 16, 9); ctx.fillStyle = '#2e2416'; for (let x = x0 + 10; x < x0 + w - 8; x += 14) ctx.fillRect(x, y0 + h + 6, 3, 3);
    ctx.strokeStyle = 'rgba(30,22,14,.6)'; ctx.lineWidth = 0.8; for (let x = x0 + 9; x < x0 + w - 8; x += 4) { ctx.beginPath(); ctx.moveTo(x, y0 + h); ctx.lineTo(x, y0 + h + 9); ctx.stroke(); }
    ctx.strokeStyle = '#2b2c28'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(x0 + 20, y0 + 10); ctx.lineTo(x0 + 6, y0 - 12); ctx.stroke(); ctx.fillStyle = '#d9574c'; ctx.beginPath(); ctx.arc(x0 + 6, y0 - 12, 1.6, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(30,40,46,.85)'; ctx.font = '9px "Saira Stencil One", Impact, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('C·A 14', 0, h / 4 + 4);
  } else { ctx.fillStyle = '#3a3a33'; ctx.fillRect(-5, y0 + h, 10, 4); }
}
function drawDome(dead) {
  const R = 26;
  ctx.fillStyle = 'rgba(0,0,0,.38)'; ctx.beginPath(); ctx.arc(5, 7, R + 1, 0, TAU); ctx.fill();
  ctx.fillStyle = dead ? '#1d1e1a' : '#33362e'; ctx.beginPath(); ctx.arc(0, 0, R + 2, 0, TAU); ctx.fill();
  if (dead) { ctx.strokeStyle = '#3a3c34'; ctx.lineWidth = 1.5; for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 6, Math.sin(a) * 6); ctx.lineTo(Math.cos(a + 0.3) * R, Math.sin(a + 0.3) * R); ctx.stroke(); } ctx.fillStyle = 'rgba(150,170,140,.18)'; for (let i = 0; i < 10; i++) { const a = rr(0, TAU), d = rr(R, R + 12); ctx.fillRect(Math.cos(a) * d, Math.sin(a) * d, 3, 2); } return; }
  // the crops inside, seen through the panels
  const rnd = mulberry32(31); for (let i = 0; i < 22; i++) { const a = rnd() * TAU, d = Math.sqrt(rnd()) * (R - 4); ctx.fillStyle = ['#3f5a32', '#4f6d3a', '#5e7e44'][i % 3]; ctx.beginPath(); ctx.arc(Math.cos(a) * d, Math.sin(a) * d, 2.4 + rnd() * 2.2, 0, TAU); ctx.fill(); }
  ctx.fillStyle = 'rgba(170,206,176,.28)'; ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.fill();
  // the geodesic frame: rings and struts
  ctx.strokeStyle = 'rgba(206,214,200,.55)'; ctx.lineWidth = 1;
  for (const k of [0.38, 0.72, 1]) { ctx.beginPath(); for (let i = 0; i <= 10; i++) { const a = i / 10 * TAU + k; i ? ctx.lineTo(Math.cos(a) * R * k, Math.sin(a) * R * k) : ctx.moveTo(Math.cos(a) * R * k, Math.sin(a) * R * k); } ctx.stroke(); }
  for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + 1; ctx.beginPath(); ctx.moveTo(Math.cos(a) * R * 0.38, Math.sin(a) * R * 0.38); ctx.lineTo(Math.cos(a + 0.28) * R * 0.72, Math.sin(a + 0.28) * R * 0.72); ctx.lineTo(Math.cos(a) * R, Math.sin(a) * R); ctx.stroke(); }
  ctx.fillStyle = 'rgba(255,255,255,.2)'; ctx.beginPath(); ctx.ellipse(-8, -9, 9, 5, -0.6, 0, TAU); ctx.fill();
}
function drawWaterTower(dead) {
  ctx.fillStyle = 'rgba(0,0,0,.24)'; ctx.beginPath(); ctx.ellipse(8, 11, 15, 14, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = dead ? '#262520' : '#3d3b33'; ctx.lineWidth = 2.6; for (const [x, y] of [[-12, -12], [12, -12], [-12, 12], [12, 12]]) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x * 0.55, y * 0.55); ctx.stroke(); }
  ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-12, -12); ctx.lineTo(12, 12); ctx.moveTo(12, -12); ctx.lineTo(-12, 12); ctx.stroke();
  if (dead) { ctx.fillStyle = '#23231f'; ctx.beginPath(); ctx.ellipse(6, 4, 16, 9, 0.5, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(60,72,76,.4)'; ctx.beginPath(); ctx.ellipse(10, 8, 26, 16, 0.3, 0, TAU); ctx.fill(); return; }
  const gr = ctx.createRadialGradient(-5, -5, 2, 0, 0, 15); gr.addColorStop(0, '#9aa7a6'); gr.addColorStop(1, '#5d6a6b');
  ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(0, 0, 15, 0, TAU); ctx.fill(); ctx.strokeStyle = '#2b2d28'; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(0, 0, 10, 0, TAU); ctx.stroke();
  ctx.fillStyle = '#4f6a78'; ctx.fillRect(-15, -2, 30, 4);
  ctx.strokeStyle = '#2b2c28'; ctx.lineWidth = 1; for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.moveTo(11 + k * 0.6, -6 + k * 3); ctx.lineTo(15 + k * 0.6, -6 + k * 3); ctx.stroke(); }
  ctx.fillStyle = 'rgba(230,223,203,.55)'; ctx.font = '600 6px "IBM Plex Mono", monospace'; ctx.textAlign = 'center'; ctx.fillText('H2O', 0, 9);
}
WRECK_DRAW.hab = (w, d) => drawHab(w, true);
// crop fields, a ditch and a wind pump, all painted onto the ground
function paintFields(g, C) {
  const rnd = mulberry32(1401);
  const plot = (x, y, w, h, a, col, fallow) => {
    g.save(); g.translate(x, y); g.rotate(a);
    g.fillStyle = fallow ? 'rgba(74,62,44,.75)' : 'rgba(66,58,40,.8)'; g.fillRect(-w / 2, -h / 2, w, h);
    if (!fallow) for (let yy = -h / 2 + 4; yy < h / 2 - 2; yy += 7) { g.fillStyle = col; for (let xx = -w / 2 + 3; xx < w / 2 - 3; xx += 5 + rnd() * 2) g.fillRect(xx, yy + rnd() * 1.2, 3 + rnd() * 2, 3.4); }
    else { g.strokeStyle = 'rgba(40,32,22,.5)'; g.lineWidth = 1.2; for (let yy = -h / 2 + 4; yy < h / 2; yy += 6) { g.beginPath(); g.moveTo(-w / 2 + 2, yy); g.lineTo(w / 2 - 2, yy); g.stroke(); } }
    g.strokeStyle = 'rgba(30,24,16,.6)'; g.lineWidth = 1; g.strokeRect(-w / 2, -h / 2, w, h);
    g.restore();
  };
  plot(C.x - 390, C.y - 150, 150, 210, 0.05, '#5d6b38'); plot(C.x - 390, C.y + 120, 150, 130, 0.05, '#7a7a3e');
  plot(C.x + 390, C.y - 170, 150, 200, -0.04, '#55703c'); plot(C.x + 395, C.y + 110, 140, 150, -0.04, '#6a7a3a', true);
  plot(C.x - 150, C.y - 400, 220, 110, 0, '#5d6b38'); plot(C.x + 170, C.y - 410, 200, 100, 0, '#7a7a3e');
  // the irrigation ditch from the pump
  const ditch = pts => { for (const [w, col] of [[8, 'rgba(40,32,22,.8)'], [4, 'rgba(62,78,80,.85)'], [1.2, 'rgba(150,170,170,.3)']]) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(C.x + x, C.y + y) : g.moveTo(C.x + x, C.y + y)); g.stroke(); } };
  ditch([[300, -300], [312, -200], [304, -60], [312, 60], [306, 190]]); ditch([[300, -300], [220, -330], [120, -332], [40, -340]]); ditch([[-306, -230], [-312, -100], [-304, 40], [-312, 180]]);
  // the wind pump: a lattice tower and its blades
  const P = { x: C.x + 300, y: C.y - 300 };
  g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(P.x - 6, P.y - 2, 22, 22);
  g.strokeStyle = '#3d3b33'; g.lineWidth = 2; g.strokeRect(P.x - 9, P.y - 9, 18, 18); g.beginPath(); g.moveTo(P.x - 9, P.y - 9); g.lineTo(P.x + 9, P.y + 9); g.moveTo(P.x + 9, P.y - 9); g.lineTo(P.x - 9, P.y + 9); g.stroke();
  g.fillStyle = '#6a6c63'; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; g.save(); g.translate(P.x, P.y); g.rotate(a); g.fillRect(3, -1.6, 15, 3.2); g.restore(); }
  g.fillStyle = '#2b2c28'; g.beginPath(); g.arc(P.x, P.y, 3.5, 0, TAU); g.fill();
  // garden beds inside the fence
  for (let i = 0; i < 4; i++) { g.fillStyle = 'rgba(60,50,34,.9)'; g.fillRect(C.x - 150 + i * 26, C.y + 120, 18, 70); g.fillStyle = '#4f6d3a'; for (let k = 0; k < 9; k++) { g.beginPath(); g.arc(C.x - 141 + i * 26, C.y + 126 + k * 7.5, 2.6, 0, TAU); g.fill(); } }
}
const HS = { C: { x: 800, y: 860 }, R: 270, DZ: { x: 800, y: 2040 }, LANDER: { x: 930, y: 2110 }, GATE: { x: 800, y: 1130 } };
const HS_HABS = [['lodge', 0, -10, 0], ['cabin', -165, -95, 0.3], ['cabin', 165, -105, -0.3], ['cabin', -178, 78, -0.2], ['dome', 150, 95, 0], ['dome', 70, 175, 0], ['tank', -62, -175, 0]];
const HS_WORK = [[-110, 150], [-140, 185], [-60, 140], [100, 125], [50, 220], [118, 30]];
const HS_HIDE = [[-30, 44], [-10, 50], [10, 50], [30, 44], [-20, 62], [20, 62]];
const HS_WAVES = [{ at: 8, s: 6, a: 3, dirs: ['N'] }, { at: 50, s: 7, a: 4, dirs: ['W', 'E'] }, { at: 95, s: 9, a: 5, b: 1, dirs: ['N', 'E'] }, { at: 140, s: 10, a: 6, dirs: ['W', 'N'] }];
MISSIONS.homestead = {
  id: 'homestead', type: 'Defend', HOLD: 185,
  title: () => `Hold ${CTX.c.place || HOMESTEADS[0]}`,
  lede: () => `${CTX.c.place || HOMESTEADS[0]} is a Colonial Authority homestead: six settlers, prefab cabins, two greenhouses, a water tower and a wire fence. They cleared a grove the Oskai cared about, and a war band has been circling since dawn. Get there, then hold until the band gives up. The Authority pays for every settler and every building still standing.`,
  objectives: () => ['Reach the homestead', 'Hold the homestead', 'Break the last war band'],
  vars: () => ({ SITE: CTX.c.place || HOMESTEADS[0], C: G.ms.settlers && G.ms.settlers[0] && !G.ms.settlers[0].dead ? 'HOLT' : 'SETTLER' }),
  lines: {
    start: [['PELL', "Scrapline, Deputy Administrator Pell, Colonial Authority. {SITE} has six settlers and a fence. Keep them alive. That is the whole job."], ['HOLT', 'Maren Holt, homestead foreman. They have been in the trees since dawn. Please hurry.']],
    o1: [['{C}', 'Your walker is the best thing I have seen all week. Everybody inside the fence!'], ['PELL', 'The Authority thanks you. Now hold it.']],
    wave: [['{C}', 'More of them coming out of the {DIR} tree line!'], ['{S}', 'Movement {DIR}. Here they come.'], ['DISPATCH', 'Contacts on the {DIR} side of the fields.']],
    o2: [['{C}', 'Drums. That is the whole band.'], ['PELL', 'If they break here, they leave this valley alone for a season. Make them break.']],
    habHit: [['{C}', 'They are at the {HAB}!'], ['{C}', 'Get them away from the {HAB}!']],
    habLost: [['{C}', 'We lost the {HAB}. Two years of work.'], ['PELL', 'Noted. The Authority will rebuild. Eventually.']],
    settlerDown: [['{C}', 'They got {NAME}!'], ['{C}', '{NAME} is down! Oh no.']],
    wallHit: [['{C}', 'They are cutting the fence!'], ['{S}', 'Contacts on the wire!']],
    breach: [['{C}', 'The {DIR} fence is down! They are inside!']],
    turretLost: [['{C}', 'They wrecked the turret.']],
    win: [['{C}', 'They are going. They are actually going.'], ['PELL', 'Good. The Authority pays on time. Mostly.']],
    lose: [['PELL', '{SITE} is lost. Pull your people out.']],
    ambient: [['PELL', 'Form 22-C says I have to remind you not to trample the crops.'], ['HOLT', 'We planted barley. Barley, on this planet. It came up.'], ['BRAVO', 'Fresh bread smell. I am not imagining that.']],
  },
  map() {
    const C = HS.C;
    return { w: 1600, h: 2200, seed: 1401 + (CTX.c.id % 5), treeN: 260, brushN: 60,
      clear: [[HS.DZ.x, HS.DZ.y, 250, 'soil'], [C.x, C.y, 520, 'soil']],
      trails: [[[800, 1960], [760, 1700], [820, 1450], [800, 1180]], [[800, 560], [780, 300], [800, -20]], [[540, 860], [260, 820], [-20, 860]], [[1060, 860], [1340, 900], [1620, 860]]],
      brushF: [[520, 1500, 50], [1080, 1420, 50], [380, 1250, 46], [1220, 1250, 46], [300, 420, 46], [1300, 420, 46], [800, 300, 44], [560, 1720, 44]],
      obst: [[HS.LANDER.x, HS.LANDER.y, 50]], block: [[HS.LANDER.x, HS.LANDER.y, 40]],
      paint: g => {
        paintDZ(g, HS.DZ, HS.LANDER, 'DZ-12', -0.35); paintFields(g, C);
        const s0 = ctx; ctx = g;
        g.fillStyle = '#3d3a2e'; g.fillRect(C.x - 56, C.y + HS.R + 28, 112, 16); stencilAt(String(CTX.c.place || HOMESTEADS[0]).toUpperCase(), C.x, C.y + HS.R + 40, 10, 'rgba(220,210,170,.75)');
        for (const [x, y] of [[C.x - 70, C.y + 60], [C.x - 58, C.y + 66]]) prop(g, 'drum', x, y);
        prop(g, 'gen', C.x + 74, C.y + 46); prop(g, 'pallets', C.x - 96, C.y - 30); prop(g, 'lumber', C.x + 40, C.y - 120, { a: 0.2 }); prop(g, 'tires', C.x + 210, C.y - 30);
        prop(g, 'truck', C.x + 360, C.y + 270, { a: 1.3, tk: 'flat' }); prop(g, 'crates', C.x - 230, C.y + 20); prop(g, 'flood', C.x - 120, C.y - 180); prop(g, 'flood', C.x + 120, C.y + 230);
        ctx = s0;
      } };
  },
  setup() {
    const C = HS.C;
    G.ms = { habs: [], settlers: [], waveI: 0, t1: 0, t2: 0, habT: -99, wallT: -99, finalSent: false };
    opsStart(HS.DZ);
    addRing({ cx: C.x, cy: C.y, R: HS.R, team: 'p', style: 'wire', gates: [Math.PI / 2] });
    for (const [t, dx, dy, a] of HS_HABS) G.ms.habs.push(addHab(t, C.x + dx, C.y + dy, a));
    G.ms.lodge = G.ms.habs[0];
    addStruct({ kind: 'turret', x: C.x, y: C.y - 205, r: 12, hp: 300, maxHp: 300, sight: 200, aim: -Math.PI / 2, cd: 0, think: rr(0, 0.3), target: null });
    G.ms.settlers = ['Holt', 'Brannock', 'Esme', 'Tavi', 'Rourke', 'Lin'].map((name, i) => add({ team: 'p', kind: 'crew', name, x: C.x + HS_WORK[i][0], y: C.y + HS_WORK[i][1], r: 6, hp: 45, maxHp: 45, face: rr(0, TAU), sight: 120, post: { x: C.x + HS_WORK[i][0], y: C.y + HS_WORK[i][1] }, work: rr(0, 3), civ: true, col: '#6f7d4e' }));
    exploreCircle(C.x, C.y, 360);
    // the band has been circling since dawn: they come in once we arrive
    group('north', { breakAt: 0.35, label: 'war band', extra: { wary: true } }, [['spear', 760, 470], ['spear', 800, 450], ['spear', 840, 470], ['spear', 780, 420], ['archer', 820, 420], ['archer', 760, 400], ['spear', 860, 430]]);
    group('westwood', { breakAt: 0.35, extra: { wary: true } }, [['spear', 320, 760], ['spear', 300, 800], ['archer', 340, 820], ['spear', 280, 740], ['archer', 310, 700]]);
    group('trail', { breakAt: 0.4 }, [['spear', 760, 1560], ['spear', 790, 1580], ['archer', 740, 1540], ['spear', 820, 1550]]);
    group('east', { breakAt: 0.4 }, [['archer', 1300, 880], ['spear', 1320, 910], ['spear', 1280, 920]]);
  },
  start() { for (const l of this.lines.start) sayLine(l, 2); },
  danger() { return foesWithin(HS.C, 0, HS.R + 170) > 0; },
  band() { return G.ents.filter(isFoe).length + G.spawnQ.length; },
  update(dt) {
    const ms = G.ms, C = HS.C, hide = this.danger();
    ms.settlers.forEach((c, i) => { if (c.dead) return; const p = hide ? HS_HIDE[i] : HS_WORK[i]; c.post = { x: C.x + p[0], y: C.y + p[1] }; });
    for (const h of ms.habs) if (!h.dead && h.hp < h.maxHp * 0.55 && Math.random() < dt * 2) smoke(h.x + rr(-h.r, h.r) * 0.6, h.y + rr(-h.r, h.r) * 0.6, 8, 22);
    if (G.obj === 0 && anyUnitNear(C, HS.R + 60)) completeObj();
    if (G.obj === 1) {
      const el = G.t - ms.t1;
      if (ms.waveI < HS_WAVES.length && el >= HS_WAVES[ms.waveI].at) { const w = HS_WAVES[ms.waveI]; spawnWave(w, 'hw' + ms.waveI, C); ms.waveI++; sayKey('wave', { DIR: joinList(w.dirs.map(d => DIR_NAME[d])) }, 2); sfx('horn'); }
      if (el >= this.HOLD) completeObj();
    }
    if (G.obj === 2 && G.t > ms.t2 + 14 && this.band() <= 1) endGame(true);
  },
  onObj(i) {
    const ms = G.ms, C = HS.C;
    if (i === 1) { ms.t1 = G.t; sayKey('o1', {}, 2); for (const gid of ['north', 'westwood']) alertGroup(gid, C.x + rr(-80, 80), C.y - 120); }
    if (i === 2) { ms.t2 = G.t; sayKey('o2', {}, 3); sfx('drums'); spawnWave({ s: 12, a: 7, b: 2, dirs: ['N', 'W', 'E'] }, 'final', C); for (const n of G.ents) if (isFoe(n)) { n.wary = false; alertNative(n, C.x + rr(-100, 100), C.y + rr(-100, 100)); } }
  },
  onHit(e) {
    const ms = G.ms;
    if (e.kind === 'wall' && G.t - ms.wallT > 22) { ms.wallT = G.t; sayKey('wallHit', {}, 1); }
    if (e.kind === 'hab' && G.t - ms.habT > 15) { ms.habT = G.t; sayKey('habHit', { HAB: e.label }, 2); }
  },
  onWallDown(e) { if (e.team === 'p') sayKey('breach', { DIR: compass(e.am) }, 2); },
  onStructLost(e) { if (e.kind === 'hab') { dropHab(e); sayKey('habLost', { HAB: e.label }, 2); } else if (e.kind === 'turret') sayKey('turretLost', {}, 2); },
  onCrewDown(c) { sayKey('settlerDown', { NAME: c.name }, 2); },
  marker() {
    const C = HS.C;
    if (G.obj === 0) return { x: C.x, y: C.y, r: HS.R, label: 'HOMESTEAD' };
    if (G.obj === 1) return { x: C.x, y: C.y - 10, r: 90, label: 'LODGE', prog: clamp((G.t - G.ms.t1) / this.HOLD, 0, 1) };
    return { x: C.x, y: C.y, r: HS.R, label: 'HOMESTEAD' };
  },
  sub() {
    const ms = G.ms, n = crewAlive(ms.settlers);
    if (G.obj === 1) { const f = clamp((G.t - ms.t1) / this.HOLD, 0, 1); return { f, txt: `holding ${Math.floor(f * 100)}% · ${n} settlers · wave ${ms.waveI}/${HS_WAVES.length}` }; }
    if (G.obj === 2) { const left = this.band(); return { f: clamp(left / 20, 0, 1), txt: `${left} in the war band · ${n} settlers` }; }
    return { f: n / 6, txt: `${n} settlers waiting` };
  },
  fail: () => G.ms.lodge.dead || crewAlive(G.ms.settlers) === 0,
  drawExtra() { for (const h of G.ms.habs) if (!h.dead) { ctx.save(); ctx.translate(h.x, h.y); drawHab(h, false); ctx.restore(); } },
  ledger(win) { const ms = G.ms, n = crewAlive(ms.settlers), b = ms.habs.filter(h => !h.dead).length; return [['Colonial Authority fee', win ? CTX.c.pay || 80000 : 0], ['Settlers alive', win ? n * 8000 : 0], ['Buildings standing', win ? b * 5000 : 0]]; },
  scout: () => [HS.C],
};
