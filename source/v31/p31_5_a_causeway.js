// ================= V31: The broken causeway (d_causeway), the road to Vashkar =================
// An old stone causeway runs north across the Salt Pan toward Vashkar's mesa. Its span is broken over a brine sink in
// the middle, and the Varr watch it from three towers. Take the near end, blow the towers, cover the company engineers
// while they set the near anchor and then the far anchor of a girder span, and break the sortie that comes down from
// Vashkar when the span closes. The stone is safe: the Deepmaw cannot come up through it, but it hunts the crust.
SPEAKERS.DARROW = { tag: 'DARROW', c: '#d0b070' };   // Foreman Darrow, company engineers
const CZ5 = {
  DZ: { x: 900, y: 2620 }, L: { x: 1040, y: 2690 }, HEAD: { x: 902, y: 2215 },
  A: { x: 892, y: 1512 }, B: { x: 893, y: 1338 }, SINK: { x: 893, y: 1425 }, NORTH: { x: 905, y: 420 },
  TOWERS: [[968, 2150], [640, 1800], [972, 1560]],
  ISLET: [[470, 1730], [560, 1705], [610, 1760], [585, 1840], [500, 1860], [450, 1800]],
  W: 64,
};
const CZ5_PTS = [[900, 2360], [904, 2050], [896, 1760], [892, 1520], [893, 1330], [900, 1000], [908, 700], [905, 330]];
const CZ5_SALT = [[[120, 560], [520, 440], [900, 470], [1300, 430], [1700, 560], [1740, 1100], [1700, 1700], [1640, 2240], [1200, 2330], [900, 2300], [560, 2340], [150, 2260], [80, 1700], [60, 1100]]];
const CZ5_MESA = [[[-60, -60], [1860, -60], [1860, 120], [1640, 170], [1420, 150], [1210, 205], [980, 180], [760, 215], [520, 160], [300, 190], [80, 150], [-60, 170]]];
// the causeway's centre line at height y
function cz5X(y) {
  const P = CZ5_PTS;
  for (let i = 0; i < P.length - 1; i++) { const [ax, ay] = P[i], [bx, by] = P[i + 1]; if ((y <= ay && y >= by) || (y >= ay && y <= by)) { const t = (y - ay) / ((by - ay) || 1); return ax + (bx - ax) * t; } }
  return y > P[0][1] ? P[0][0] : P[P.length - 1][0];
}
const cz5OnStone = (x, y, pad) => y < CZ5_PTS[0][1] + 10 && y > CZ5_PTS[CZ5_PTS.length - 1][1] && Math.abs(x - cz5X(y)) < CZ5.W / 2 + (pad || 0) && !(G && G.ms && !G.ms.spanA && Math.abs(y - CZ5.SINK.y) < 62);
// the brine sink under the broken span: an elliptical hole full of salt mud (collision), wider than the road
const CZ5_SINK = (() => { const o = []; for (let y = 1385; y <= 1466; y += 20) for (let x = 800; x <= 990; x += 22) { const dx = (x - 893) / 100, dy = (y - 1425) / 46; if (dx * dx + dy * dy <= 1) o.push([x, y, 15]); } return o; })();

function cz5PaintRoad(g, rnd) {
  const P = CZ5_PTS, W = CZ5.W;
  g.lineCap = 'butt'; g.lineJoin = 'round';
  // shadow and the battered sides of the raised road
  g.save(); g.translate(7, 9); dsPathPts(g, P, 0, 0); g.strokeStyle = 'rgba(40,26,14,.34)'; g.lineWidth = W + 12; g.stroke(); g.restore();
  dsPathPts(g, P, 0, 0); g.strokeStyle = '#6d5a44'; g.lineWidth = W + 10; g.stroke();
  dsPathPts(g, P, 0, 0); g.strokeStyle = '#a3917a'; g.lineWidth = W; g.stroke();
  dsPathPts(g, P, 0, 0); g.strokeStyle = 'rgba(70,56,40,.25)'; g.lineWidth = W * 0.34; g.stroke();
  // paving: courses of squared blocks across the road
  for (let k = 0; k < P.length - 1; k++) {
    const [ax, ay] = P[k], [bx, by] = P[k + 1], L = hyp(bx - ax, by - ay), a = Math.atan2(by - ay, bx - ax);
    g.save(); g.translate(ax, ay); g.rotate(a);
    for (let s = 0, row = 0; s < L; s += 15, row++) {
      g.strokeStyle = 'rgba(64,50,36,.42)'; g.lineWidth = 1; g.beginPath(); g.moveTo(s, -W / 2); g.lineTo(s, W / 2); g.stroke();
      for (let c = -W / 2 + (row % 2 ? 9 : 0); c < W / 2; c += 18) { g.beginPath(); g.moveTo(s, c); g.lineTo(s + 15, c); g.stroke(); }
      if (rnd() < 0.35) { g.fillStyle = rnd() < 0.5 ? 'rgba(190,176,152,.35)' : 'rgba(84,66,46,.3)'; g.fillRect(s + 1, -W / 2 + rnd() * (W - 14), 13, 8 + rnd() * 6); }
    }
    // parapet stubs along both edges, most of them broken
    for (let s = 20; s < L - 10; s += 46 + rnd() * 30) for (const sd of [-1, 1]) {
      if (rnd() < 0.45) continue;
      const h = 6 + rnd() * 18; g.fillStyle = 'rgba(30,20,12,.3)'; g.fillRect(s + 2, sd * (W / 2 - 2) - 2 + 3, h, 6);
      g.fillStyle = '#8c7a62'; g.fillRect(s, sd * (W / 2 - 2) - 3, h, 6); g.fillStyle = 'rgba(210,196,170,.35)'; g.fillRect(s, sd * (W / 2 - 2) - 3, h, 1.5);
    }
    g.restore();
  }
  // fallen blocks on the crust beside the road
  for (let i = 0; i < 70; i++) {
    const y = P[P.length - 1][1] + 40 + rnd() * (P[0][1] - P[P.length - 1][1] - 80), sd = rnd() < 0.5 ? -1 : 1, x = cz5X(y) + sd * (W / 2 + 8 + rnd() * 34);
    g.save(); g.translate(x, y); g.rotate(rnd() * 3); g.fillStyle = 'rgba(40,28,16,.3)'; g.fillRect(-4, -2, 11, 8); g.fillStyle = rnd() < 0.5 ? '#8c7a62' : '#7a6852'; g.fillRect(-5, -4, 10, 7); g.restore();
  }
  // the break: a brine sink with a salt rim and the broken ends of the road
  const S = CZ5.SINK;
  g.fillStyle = 'rgba(236,230,214,.7)'; g.beginPath(); g.ellipse(S.x, S.y, 118, 60, 0, 0, TAU); g.fill();
  g.fillStyle = '#4a4434'; g.beginPath(); g.ellipse(S.x, S.y, 106, 50, 0, 0, TAU); g.fill();
  const gr = g.createRadialGradient(S.x, S.y, 4, S.x, S.y, 100); gr.addColorStop(0, '#2c3a34'); gr.addColorStop(0.7, '#3a4436'); gr.addColorStop(1, 'rgba(74,68,52,.8)');
  g.fillStyle = gr; g.beginPath(); g.ellipse(S.x, S.y, 98, 44, 0, 0, TAU); g.fill();
  g.strokeStyle = 'rgba(200,214,196,.22)'; g.lineWidth = 1.2; for (let i = 0; i < 16; i++) { const a = rnd() * TAU, r = rnd() * 0.8; g.beginPath(); g.ellipse(S.x + Math.cos(a) * 90 * r, S.y + Math.sin(a) * 38 * r, 6 + rnd() * 10, 2 + rnd() * 2, 0, 0, TAU); g.stroke(); }
  for (const [y0, sd] of [[S.y - 50, -1], [S.y + 50, 1]]) {
    g.fillStyle = '#a3917a'; g.beginPath(); g.moveTo(S.x - W / 2, y0 + sd * 8);
    for (let k = 0; k <= 8; k++) g.lineTo(S.x - W / 2 + k * W / 8, y0 - sd * (2 + rnd() * 10)); g.lineTo(S.x + W / 2, y0 + sd * 8); g.closePath(); g.fill();
    for (let k = 0; k < 6; k++) { g.save(); g.translate(S.x + rr(-40, 40), S.y + sd * rr(6, 30)); g.rotate(rnd() * 3); g.fillStyle = 'rgba(20,24,20,.35)'; g.fillRect(-6, -3, 14, 9); g.fillStyle = '#7c6a54'; g.fillRect(-7, -5, 13, 8); g.restore(); }
  }
  // the near-end camp and the islet tower's base
  for (const [dx, dy, a, c] of [[-120, -30, 0.3, '#6e4e34'], [-90, 60, -0.5, '#7a5c3c'], [110, 40, 1.1, '#6a4a30'], [140, -50, -0.2, '#7a5c3c']]) dsTent(g, CZ5.HEAD.x + dx, CZ5.HEAD.y + dy, a, c, 14);
  drawFirePit(g, CZ5.HEAD.x - 70, CZ5.HEAD.y + 10, 8);
  dsBones(g, CZ5.HEAD.x + 60, CZ5.HEAD.y + 110, 1.1, 0.4);
}
// Vashkar on the skyline: the hold's doorways in the far mesa face, under a heat haze
function cz5PaintHorizon(g) {
  g.save();
  for (const [x, y, w, h] of [[880, 168, 22, 16], [930, 160, 16, 13], [840, 176, 14, 11], [1010, 172, 18, 13], [780, 190, 12, 10], [960, 186, 10, 9]]) {
    g.fillStyle = '#2a120a'; g.beginPath(); g.moveTo(x - w / 2, y + h / 2); g.lineTo(x - w / 2, y - h / 4); g.quadraticCurveTo(x, y - h / 2 - 4, x + w / 2, y - h / 4); g.lineTo(x + w / 2, y + h / 2); g.closePath(); g.fill();
  }
  g.strokeStyle = 'rgba(40,16,8,.55)'; g.lineWidth = 3; g.beginPath(); g.moveTo(760, 214); g.quadraticCurveTo(840, 200, 900, 205); g.quadraticCurveTo(980, 210, 1040, 196); g.stroke();
  const lg = g.createLinearGradient(0, 120, 0, 420); lg.addColorStop(0, 'rgba(226,196,150,.42)'); lg.addColorStop(1, 'rgba(226,196,150,0)'); g.fillStyle = lg; g.fillRect(0, 120, MAP_W, 300);
  g.restore();
}
// the heat shimmer over the crust: a few pale bands drifting with the wind (live, cheap)
function cz5Shimmer() {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 7; i++) {
    const y = 560 + ((i * 263 + G.t * 9) % 1700), x0 = Math.max(V.x0, 100), x1 = Math.min(V.x1, MAP_W - 100);
    if (y < V.y0 - 20 || y > V.y1 + 20 || x1 <= x0) continue;
    const a = 0.035 + 0.02 * Math.sin(G.t * 1.3 + i);
    ctx.strokeStyle = `rgba(255,246,226,${a})`; ctx.lineWidth = 5 + (i % 3) * 3; ctx.beginPath();
    for (let x = x0; x <= x1; x += 40) { const yy = y + Math.sin(x * 0.012 + G.t * 2 + i) * 4; x === x0 ? ctx.moveTo(x, yy) : ctx.lineTo(x, yy); }
    ctx.stroke();
  }
  ctx.restore();
}
// the engineers' span over the break: girders run out as the near anchor goes in, the deck closes with the far one
function cz5DrawSpan(ms) {
  const S = CZ5.SINK, kA = ms.spanA ? 1 : ms.workA || 0, kB = ms.spanB ? 1 : ms.workB || 0, W = CZ5.W;
  if (kA <= 0 && kB <= 0) return;
  ctx.save(); ctx.translate(S.x, S.y);
  const y0 = 56, len = 112 * kA;
  ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.fillRect(-W / 2 + 6, y0 - len + 4, W - 8, len);
  for (const gx of [-W / 2 + 8, W / 2 - 14]) { ctx.fillStyle = '#c9a24a'; ctx.fillRect(gx, y0 - len, 6, len); ctx.fillStyle = 'rgba(0,0,0,.25)'; for (let y = y0 - len; y < y0; y += 10) ctx.fillRect(gx, y, 6, 1.5); }
  if (ms.spanA) { ctx.fillStyle = '#6f6a5e'; for (let y = y0 - 112; y < y0 - 2; y += 8) ctx.fillRect(-W / 2 + 14, y, W - 28, 6); }
  if (kB > 0) { ctx.fillStyle = '#8f8a7c'; const L2 = 112 * kB; ctx.fillRect(-W / 2 + 14, -56, W - 28, L2); ctx.strokeStyle = 'rgba(40,36,30,.5)'; ctx.lineWidth = 1; for (let y = -56; y < -56 + L2; y += 14) { ctx.beginPath(); ctx.moveTo(-W / 2 + 14, y); ctx.lineTo(W / 2 - 14, y); ctx.stroke(); } hazard(ctx, -W / 2 + 14, -60, W - 28, 4); }
  ctx.restore();
}
// supply crates kicked out of a Redwell tiltrotor onto green smoke: the walker refills from them, squads take grenades
function h5Drop(x, y) {
  let p = { x, y }; for (let k = 0; k < 30 && obstacles.some(q => hyp(q.x - p.x, q.y - p.y) < q.r + 24); k++) p = { x: x + rr(-70, 70), y: y + rr(-60, 60) };
  (G.ms.drops = G.ms.drops || []).push({ x: p.x, y: p.y, t0: G.t, taken: false }); sayKey('supply', {}, 2); sfx('rocket', 0.5, p.x, p.y);
}
function h5DropStep() {
  const m = G.mech;
  for (const d of G.ms.drops || []) {
    if (d.taken || G.t - d.t0 < 2.4 || !m || m.dead || m.absent || m.downed || hyp(m.x - d.x, m.y - d.y) > 50) continue;
    d.taken = true; m.ammo += 200; m.ammo0 += 200; m.rockets += 2; m.over = false; m.heat = 0;
    for (const sq of G.squads) if (alive(sq) && !sq.veh && !sq.pony && hyp(squadCenter(sq).x - d.x, squadCenter(sq).y - d.y) < 240) sq.frags += 1;
    floatText(m, '+200 ROUNDS +2 SALVOS', '#8ab86e'); sfx('clank', 0.8, d.x, d.y); sayKey('supplyTaken', {}, 1);
  }
}
function h5DrawDrops() {
  for (const d of G.ms.drops || []) {
    if (d.taken || d.x < V.x0 - 60 || d.x > V.x1 + 60 || d.y < V.y0 - 80 || d.y > V.y1 + 60) continue;
    const k = clamp((G.t - d.t0) / 2.4, 0, 1), s = 1 + (1 - k) * 1.4;
    ctx.save(); ctx.translate(d.x, d.y);
    if (k < 1) { ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.arc(0, 0, 8 + k * 8, 0, TAU); ctx.fill(); ctx.translate(-30 * (1 - k), -60 * (1 - k)); ctx.scale(s, s); ctx.fillStyle = 'rgba(210,190,150,.75)'; ctx.beginPath(); ctx.arc(0, -4, 12, Math.PI, TAU); ctx.fill(); }
    else { ctx.fillStyle = `rgba(138,184,110,${0.25 + 0.2 * Math.sin(G.t * 5)})`; ctx.beginPath(); ctx.arc(0, 0, 26, 0, TAU); ctx.fill(); if (Math.random() < 0.3) smoke(d.x + 10, d.y - 6, 3, 14, '120,170,100'); }
    ctx.fillStyle = '#4a4c45'; ctx.fillRect(-9, -8, 18, 16); hazard(ctx, -9, 4, 18, 4); ctx.strokeStyle = '#2b2c28'; ctx.lineWidth = 1; ctx.strokeRect(-9, -8, 18, 16);
    ctx.restore();
  }
}
function cz5Engineers(n) { return spawnCrew(['Darrow', 'Pike', 'Osei', 'Brandt'].slice(0, n), CZ5.DZ.x - 60, CZ5.DZ.y - 30).map(c => Object.assign(c, { col: '#c98a2c', eng: true, hp: 70, maxHp: 70 })); }

MISSIONS.d_causeway = {
  id: 'd_causeway', type: 'Operation', desert: true,
  P: CZ5,
  title: () => 'The broken causeway',
  lede: () => 'An old stone causeway runs two kilometres across the Salt Pan toward Vashkar Hold, the only road over the crust that does not sink. Its span is broken over a brine sink in the middle, and the Varr watch it from three towers. Take the near end, bring the towers down, and cover Foreman Darrow\'s engineers while they set a girder span across the break. Stay on the stone: the Deepmaw hunts the crust on both sides.',
  objectives: () => ['Take the near end of the causeway', 'Blow the three Varr watch towers', 'Cover the engineers at the near anchor', 'Cover the engineers at the far anchor', 'Break the sortie from Vashkar'],
  vars: () => ({}),
  lines: {
    start: [['QUELL', 'That is the old causeway. Two kilometres of stone across the Salt Pan, and the only road to Vashkar that does not sink.'], ['DARROW', 'Darrow, company engineers. Get us to the break in the span and keep the Varr off us. We will do the rest.'], ['QUELL', 'The Varr watch it from three towers. And stay on the stone. The crust is Deepmaw country.']],
    o1: [['{S}', 'Near end is ours. I can see the towers from here.'], ['QUELL', 'Three towers. Bring them down so nobody on that pan sees the work.']],
    towerDown: [['{S}', 'Tower is down.'], ['MULE', 'That one is rubble.'], ['{S}', 'Another tower down.']],
    o2: [['DARROW', 'Towers are out. Engineers moving up to the near anchor. Sixty seconds of quiet, that is all I ask.']],
    halfA: [['DARROW', 'Girders going across. Keep them off the anchor.']],
    o3: [['DARROW', 'Near anchor is set. The walkway is across. Now the far side.'], ['QUELL', 'Careful on the far end. That side looks at Vashkar.']],
    halfB: [['DARROW', 'Deck plates going down. Half way.']],
    sortieWarn: [['{S}', 'Horns from the north. Something is coming down the causeway.'], ['MULE', 'Dust on the causeway, north. A lot of feet.']],
    o4: [['DARROW', 'Span is closed. You could drive a truck to Vashkar now.'], ['QUELL', 'And here they come to stop us. Hold the bridge.'], ['{S}', 'Sortie from the far end! A chief on a spineback leads it!']],
    wave: [['{S}', 'Varr on the crust, {DIR} side!'], ['QUELL', 'More of them coming over the pan from the {DIR}.']],
    offStone: [['QUELL', 'Off the crust! Back on the stone!'], ['MULE', 'Ground is humming. Getting back on the road.']],
    engDown: [['{S}', 'We lost an engineer!'], ['DARROW', 'Man down. Keep working.']],
    engGone: [['QUELL', 'The engineers are gone. Your people will have to finish the anchors themselves. It will be slow.']],
    supply: [['QUELL', 'Redwell tiltrotor over the causeway. Crate on the green smoke.'], ['QUELL', 'Supply crate going down by the anchor. Green smoke.']],
    supplyTaken: [['MULE', 'Drums topped up. Rockets racked.'], ['MULE', 'Reloaded. That will help.']],
    contested: [['DARROW', 'I cannot work with spears in my face!'], ['DARROW', 'Clear the anchor! We have stopped!']],
    win: [['DARROW', 'Causeway is open, end to end.'], ['QUELL', 'The road to Vashkar is open. Ul-Sarrak will know it by tonight.']],
    lose: [['QUELL', 'Pull back to the lander. The causeway will wait.']],
    ambient: [['{S}', 'Hot enough to fry the rations on the paving.'], ['MULE', 'Every step on this crust sounds like a drum.'], ['DARROW', 'Whoever laid this road knew what they were doing. Every block is still square.'], ['{S}', 'That mesa on the skyline. Is that Vashkar?']],
  },
  auxAt: () => ({ x: CZ5.DZ.x + 140, y: CZ5.DZ.y - 60 }),
  // Tesh auxiliaries from the brief keep near our walker, on the stone
  auxGoal: () => { const m = G.mech && !G.mech.dead && !G.mech.absent ? G.mech : nearestFriend(CZ5.A) || CZ5.DZ, y = clamp(m.y + 70, 380, 2560); return { x: cz5X(y), y, mode: 'hold', r: 60 }; },
  map() {
    const towers = CZ5.TOWERS;
    return desertSpec({ w: 1800, h: 2800, seed: 31501 + ((CTX.c && CTX.c.id) || 0) % 3, salt: CZ5_SALT, mesas: [CZ5.ISLET, ...CZ5_MESA], dunes: 0.9, wind: 0.2,
      clear: [[CZ5.DZ.x, CZ5.DZ.y, 210, 'pan'], [CZ5.HEAD.x, CZ5.HEAD.y, 170, 'camp']],
      roads: [{ pts: [[CZ5.DZ.x, CZ5.DZ.y - 40], [902, 2420], [900, 2360]], w: 30 }],
      obst: [[CZ5.L.x, CZ5.L.y, 50], ...CZ5_SINK], block: [[CZ5.L.x, CZ5.L.y, 40]],
      covers: [{ x: 960, y: 2330, r: 30 }, { x: 838, y: 2330, r: 30 }, { x: 860, y: 1580, r: 26 }, { x: 930, y: 1270, r: 26 }],
      scrub: 10, thorns: 6, stones: 200, bones: 5,
      noTree: (x, y, r) => y < 2320 || hyp(x - CZ5.DZ.x, y - CZ5.DZ.y) < 220 + r || towers.some(([tx, ty]) => hyp(x - tx, y - ty) < 40 + r),
      noDune: (x, y) => y < 2330,
      mawNo: (x, y) => y > 2300 || y < 300 || Math.abs(x - cz5X(y)) < CZ5.W / 2 + 62 || hyp((x - CZ5.SINK.x) / 1.6, y - CZ5.SINK.y) < 90,
      paint: (g, rnd) => { paintDZ(g, CZ5.DZ, CZ5.L, 'DZ-C5', -0.35); cz5PaintRoad(g, rnd); cz5PaintHorizon(g); } });
  },
  setup() {
    const ms = G.ms = { beacon: 0, workA: 0, workB: 0, spanA: false, spanB: false, towers: [], waveI: 0, steerT: 0, offT: -99, engLost: 0, said: {} };
    opsStart(CZ5.DZ);
    dsAllyVoice('KADDO');
    ms.eng = cz5Engineers(4);
    const H = CZ5.HEAD;
    varrGroup('head', { breakAt: 0.35, label: 'causeway head' }, [['spear', H.x - 90, H.y - 20], ['spear', H.x + 80, H.y + 10], ['spear', H.x - 30, H.y - 70], ['spear', H.x + 40, H.y - 90], ['archer', H.x - 140, H.y + 40], ['archer', H.x + 150, H.y - 30], ['pot', H.x + 10, H.y - 40]]);
    G.groups.towers = { breakAt: 0, fleeTo: 'edge', label: 'towers', n0: 0, broken: false };
    ms.towers = CZ5.TOWERS.map(([x, y]) => { const t = dsTower(x, y, 'towers'); t.hp = t.maxHp = 380; return t; });
    varrGroup('islet', { breakAt: 0.3, label: 'tower guard' }, [['spear', 660, 1770], ['spear', 640, 1830], ['archer', 690, 1800], ['spear', 700, 1740]]);
    group('nestW', { breakAt: 0, label: 'skitters' }, Array.from({ length: 7 }, (_, i) => ['skitter', 420 + Math.cos(i) * rr(20, 60), 1640 + Math.sin(i) * rr(20, 50)]));
    varrGroup('lip', { breakAt: 0.3, label: 'Varr' }, [['spear', 940, 1600], ['spear', 850, 1610], ['archer', 1010, 1610], ['pot', 900, 1650], ['spear', 960, 1640]]);
    ms.maw = spawnMaw(560, 1250, { hp: 3800, aggro: 0.85, scriptMiss: true, bite: 0.85, roamR: 520 });
  },
  start() { for (const l of this.lines.start) sayLine(l, 2); },
  engAlive() { return G.ms.eng.filter(c => !c.dead); },
  // our people on the crust while the maw is near get one shout to get back on the road
  checkStone() {
    const ms = G.ms, mw = ms.maw; if (!mw || mw.st === 'dead' || G.t - ms.offT < 40) return;
    for (const e of G.ents) if ((e.kind === 'mech' || e.kind === 'veh') && e.team === 'p' && !e.dead && e.moving && !cz5OnStone(e.x, e.y, 10) && e.y < 2300 && hyp(e.x - mw.x, e.y - mw.y) < 600) { ms.offT = G.t; sayKey('offStone', {}, 2); return; }
  },
  steer() {
    const ms = G.ms, o = G.obj, eng = this.engAlive(), m = G.mech && !G.mech.dead && !G.mech.absent ? G.mech : null, lead = m || nearestFriend(CZ5.A) || CZ5.DZ;
    // engineers stay behind our lead until the anchors, then work there
    eng.forEach((c, i) => {
      const P = o === 2 ? CZ5.A : o >= 3 ? CZ5.B : null;
      if (P) c.post = { x: P.x + [-16, 16, -10, 10][i % 4], y: P.y + (o === 2 ? 14 : -14) + (i >> 1) * 10 };
      else { const ly = Math.min(2500, lead.y + 90); c.post = { x: cz5X(ly) + [-14, 14, -6, 6][i % 4], y: ly + (i >> 1) * 12 }; }
    });
    // Tesh auxiliaries (from the brief) keep near our walker, on the stone
    for (const sq of G.allies || []) if (sq.tesh && alive(sq)) { const y = clamp(lead.y + 70, 380, 2560); allyGoal(sq, cz5X(y) + (sq.sling ? 30 : -24), y, 'hold', 60); }
  },
  update(dt) {
    const ms = G.ms;
    if ((ms.steerT -= dt) <= 0) { ms.steerT = 0.6; this.steer(); this.checkStone(); }
    h5DropStep();
    const lost = 4 - this.engAlive().length;
    if (lost > ms.engLost) { ms.engLost = lost; sayKey(lost >= 4 ? 'engGone' : 'engDown', {}, 2); }
    if (G.obj === 0 && groupLeft('head') <= 2 && anyUnitNear(CZ5.HEAD, 130)) completeObj();
    if (G.obj === 1) { const left = ms.towers.filter(t => !t.dead).length; if (left < (ms.tLeft ?? 3)) { if (left > 0) sayKey('towerDown', {}, 1); ms.tLeft = left; } if (left === 0) completeObj(); }
    if (G.obj === 2 || G.obj === 3) {
      const P = G.obj === 2 ? CZ5.A : CZ5.B, key = G.obj === 2 ? 'workA' : 'workB', eng = this.engAlive();
      const who = eng.length ? eng : G.ents.filter(e => (e.kind === 'soldier' || e.kind === 'mech') && e.team === 'p' && !e.dead && !(e.squad && e.squad.ally));
      ms.beacon = ms[key];
      const done = workStep(ms, P, 70, dt, eng.length ? 60 : 150, who);
      ms[key] = ms.beacon;
      if (!ms.said[key] && ms[key] > 0.5) { ms.said[key] = 1; sayKey(G.obj === 2 ? 'halfA' : 'halfB', {}, 2); }
      this.waves(G.t - ms['o' + G.obj + 'T'], G.obj);
      if (done) { if (G.obj === 2) { ms.spanA = true; obstacles = obstacles.filter(q => !(Math.abs(q.y - CZ5.SINK.y) < 50 && Math.abs(q.x - CZ5.SINK.x) < 46 && q.r === 15)); } else ms.spanB = true; completeObj(); }
    }
    if (G.obj === 4) {
      const chief = ms.chief, left = groupLeft('sortie');
      if (G.t - ms.o4T > 6 && left <= 2 && !(chief && !chief.dead && !chief.flee)) endGame(true);
    }
  },
  // Varr come over the crust at the anchors: west and east, a skitter pack out of the salt, and down the causeway
  waves(el, o) {
    const ms = G.ms, A = o === 2 ? CZ5.A : CZ5.B, plan = o === 2
      ? [[6, 'W', [[-20, 1480], [-20, 1620]], 6], [26, 'E', [[1820, 1420], [1820, 1300]], 6], [40, 'sk', null, 6], [50, 'N', [[905, 360]], 5]]
      : [[5, 'N', [[905, 360], [880, 380]], 7], [22, 'W', [[-20, 1250], [-20, 1400]], 6], [34, 'E', [[1820, 1240], [1820, 1380]], 6], [46, 'sk', null, 6]];
    while (ms.waveI < plan.length && el >= plan[ms.waveI][0]) {
      const [, dir, pts, n] = plan[ms.waveI]; ms.waveI++;
      if (dir === 'sk') { const x = A.x + (Math.random() < 0.5 ? -1 : 1) * rr(150, 220), y = A.y + rr(-60, 60); group('sk' + o + ms.waveI, { breakAt: 0, label: 'skitters' }, Array.from({ length: n }, () => ['skitter', x + rr(-30, 30), y + rr(-30, 30), { alert: true, burrow: false }])); for (const e of G.ents) if (e.group === 'sk' + o + ms.waveI) alertNative(e, A.x, A.y); sayKey('skitters', {}, 2); continue; }
      varrWave(pts, n, { gid: 'w' + o + ms.waveI, target: A, mix: dir === 'N' ? { spear: 6, archer: 3, pot: 1 } : { spear: 6, archer: 2, pot: 1 } });
      if (dir === 'N' && o === 3) sayKey('sortieWarn', {}, 2); else sayKey('wave', { DIR: DIR_NAME[dir] }, 2);
      sfx('vhorn', 0.6, pts[0][0], pts[0][1]);
    }
  },
  onObj(i) {
    const ms = G.ms; ms['o' + i + 'T'] = G.t; ms.waveI = 0; ms.beacon = 0;
    sayKey('o' + i, {}, 2);
    if (i === 2) h5Drop(CZ5.A.x, CZ5.A.y + 90);
    if (i === 4) h5Drop(CZ5.B.x, CZ5.B.y + 60);
    if (i === 4) {
      // the sortie: a war band with a chief on a spineback comes down the causeway from Vashkar's side
      const N = CZ5.NORTH, list = [];
      for (let k = 0; k < 6; k++) list.push(['spear', N.x + rr(-40, 40), N.y + k * 22]);
      for (let k = 0; k < 2; k++) list.push(['archer', N.x + rr(-30, 30), N.y - 30 - k * 20]);
      list.push(['pot', N.x - 20, N.y + 60]);
      varrGroup('sortie', { breakAt: 0, label: 'sortie' }, list);
      ms.chief = spawnNative('spine', N.x, N.y + 200, 'sortie', { rider: true }); ms.chief.hp = ms.chief.maxHp = 760; ms.chief.barW = 44; G.groups.sortie.n0++;
      for (const e of G.ents) if (e.group === 'sortie' && !e.dead) alertNative(e, CZ5.B.x, CZ5.B.y + 40);
      sfx('vhorn', 1, N.x, N.y);
    }
  },
  onMawDive(mw) { if (M === this) mw.rest = rr(10, 16); },
  onRiderDown(sp, c) { if (M === this && sp === G.ms.chief) { G.ms.chief = c; c.hp = c.maxHp = 260; c.barW = 34; } },
  marker() {
    const ms = G.ms;
    switch (G.obj) {
      case 0: return { x: CZ5.HEAD.x, y: CZ5.HEAD.y, r: 120, label: 'CAUSEWAY HEAD' };
      case 1: { const f = G.mech && !G.mech.dead && !G.mech.absent ? G.mech : nearestFriend(CZ5.HEAD) || CZ5.HEAD; const t = ms.towers.filter(t => !t.dead).sort((a, b) => hyp(a.x - f.x, a.y - f.y) - hyp(b.x - f.x, b.y - f.y))[0]; return t ? { x: t.x, y: t.y, r: 34, label: 'WATCH TOWER' } : null; }
      case 2: return { x: CZ5.A.x, y: CZ5.A.y, r: 60, label: 'NEAR ANCHOR', prog: ms.workA };
      case 3: return { x: CZ5.B.x, y: CZ5.B.y, r: 60, label: 'FAR ANCHOR', prog: ms.workB };
      case 4: { const c = ms.chief; if (c && !c.dead && c.seen) return { x: c.x, y: c.y, r: 32, label: 'CHIEF' }; let b = null, bd = 1e9; for (const e of G.ents) if (isFoe(e) && e.group === 'sortie') { const d = hyp(e.x - CZ5.B.x, e.y - CZ5.B.y); if (d < bd) { bd = d; b = e; } } return b ? (b.seen ? { x: b.x, y: b.y, r: 28, label: 'SORTIE' } : { x: b.x, y: b.y, r: 110, label: 'SORTIE', search: true }) : { x: CZ5.B.x, y: CZ5.B.y - 80, r: 80, label: 'SORTIE' }; }
    }
    return null;
  },
  sub() {
    const ms = G.ms, eng = this.engAlive().length;
    if (G.obj === 0) { const n = groupLeft('head'); return { f: clamp(n / Math.max(1, G.groups.head.n0), 0, 1), txt: `${n} at the causeway head` }; }
    if (G.obj === 1) { const n = ms.towers.filter(t => t.dead).length; return { f: n / 3, txt: `${n} of 3 towers down` }; }
    if (G.obj === 2 || G.obj === 3) { const k = G.obj === 2 ? ms.workA : ms.workB; return { f: k, txt: (ms.contested ? 'contested' : ms.beaconOn ? `anchor ${Math.floor(k * 100)}%` : eng ? 'engineers not at the anchor' : 'no one on the anchor') + ` · engineers ${eng} of 4` }; }
    if (G.obj === 4) { const n = groupLeft('sortie'); return { f: clamp(n / Math.max(1, G.groups.sortie ? G.groups.sortie.n0 : 1), 0, 1), txt: `${n} in the sortie${ms.chief && !ms.chief.dead ? ' · the chief rides' : ''}` }; }
    return null;
  },
  fail: () => false,
  ledger(win) { return [['Redwell Station contract', win ? 180000 : 0], ['Engineers brought home', win ? this.engAlive().length * 6000 : 0], ['Bounty', G.kills * 500]]; },
  endStat(ms) { return `<div><dt>Engineers</dt><dd>${MISSIONS.d_causeway.engAlive().length} of 4 home</dd></div><div><dt>Watch towers</dt><dd>${ms.towers.filter(t => t.dead).length} of 3 down</dd></div>`; },
  scout: () => [CZ5.HEAD, { x: 900, y: 1700 }],
  drawExtra() { cz5Shimmer(); if (G.ms) { cz5DrawSpan(G.ms); h5DrawDrops(); } },
};
dsReg('d_causeway', { title: 'The broken causeway', client: 'ember', type: 'OPERATION', tier: 3, big: true,
  blurb: 'The old stone causeway is the only road over the Salt Pan to Vashkar, and its span is broken over a brine sink. Blow the Varr watch towers and cover the company engineers while they bridge the gap. Stay on the stone: the Deepmaw hunts the crust.',
  pay: '180,000 cr + 500 a kill', req: dsAfter('d_raid', 'd_storm'),
  winT: 'The causeway is open end to end. A truck could drive to the foot of Vashkar\'s mesa now, and Ul-Sarrak knows it.',
  loseT: 'The causeway is still broken. The engineers will try again when the pan is quieter.',
  onWin: () => { dsD().flags.hold_causeway = SAVE.day; } });
