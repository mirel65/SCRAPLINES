// ================= the Federation Research Division: specimens =================
// The Division is the Federation's science arm on Hesper. It pays very well and it never raises its voice.

// ---------- Survey Area 14: a closed valley, one Oskai band, and the Division wants all of it ----------
const SA = { DZ: { x: 1000, y: 2450 }, LANDER: { x: 1130, y: 2520 }, LINE: { x: 1000, y: 2080 }, V: { x: 1000, y: 1060 }, HC: { x: 540, y: 660 }, LK: { x: 1400, y: 1580 }, SH: { x: 1000, y: 360 }, LO: { x: 960, y: 1880 }, PEN: { x: 1250, y: 1010 } };
const SA_ROCK = [
  [[-40, -40], [430, -40], [380, 300], [300, 600], [330, 900], [250, 1250], [300, 1600], [220, 1950], [280, 2250], [210, 2640], [-40, 2640]],
  [[2040, -40], [1570, -40], [1640, 320], [1720, 640], [1660, 980], [1760, 1300], [1700, 1650], [1790, 2000], [1720, 2300], [1800, 2640], [2040, 2640]],
  [[380, -40], [1620, -40], [1600, 150], [1300, 230], [1000, 190], [700, 240], [420, 160]],
];
const SA_HUTS = (() => { const o = [], rnd = mulberry32(1414); for (let i = 0; i < 26; i++) { const a = rnd() * TAU, r = 110 + rnd() * 120; const x = SA.V.x + Math.cos(a) * r, y = SA.V.y + Math.sin(a) * r * 0.85; if (o.some(([px, py]) => hyp(px - x, py - y) < 44)) continue; o.push([x, y]); } return o; })();
MISSIONS.cull = {
  id: 'cull', type: 'Collection',
  title: () => 'Survey Area 14',
  lede: () => 'One Oskai band lives in this valley: a village, a hunting camp, a lake camp and a shrine under the north cliff. The valley is closed on three sides. The Federation Research Division wants the whole band as a population sample, Thornbacks included. They will not run. Cross the survey line, then collect every one of them.',
  objectives: () => ['Cross into Survey Area 14', 'Collect every specimen in the valley'],
  vars: () => ({}),
  lines: {
    start: [['ASHE', 'Good morning, Scrapline. Dr. Ashe, Federation Research Division. Survey Area 14 holds one Oskai band. We require all of it as a population sample.'], ['ASHE', 'The fauna as well. Please keep damage to the skulls to a minimum where it is convenient.']],
    o1: [['ASHE', 'You are inside the survey boundary. Collection may begin.'], ['DISPATCH', 'You heard the doctor.']],
    q1: [['ASHE', 'Twenty-five percent collected. The distribution is as expected.']],
    q2: [['ASHE', 'Half of the sample is collected. Thank you.']],
    q3: [['ASHE', 'Seventy-five percent. The rest will hide. The Division drone will mark them for you.']],
    last: [['ASHE', 'A few remain. They are marked on your display.']],
    win: [['ASHE', 'The sample is complete. A collection team will be down within the hour. You may go.'], ['DISPATCH', 'Nobody say anything on this channel. Fly home.']],
    lose: [['ASHE', 'An incomplete sample is of very limited use to us. Withdraw.']],
    ambient: [['ASHE', 'Please do not burn the bodies. Heat damages the tissue.'], ['{S}', 'Anyone else feel strange about this one?'], ['ASHE', 'For the record, the Division does not need to know how you feel about it.'], ['MULE', 'Doctor, have you ever actually been down here?']],
  },
  map() {
    const pond = [[1300, 1540], [1400, 1570], [1500, 1640], [1560, 1720]];
    return { w: 2000, h: 2600, seed: 1414 + (CTX.c.id % 5), treeN: 300, brushN: 80,
      clear: [[SA.DZ.x, SA.DZ.y, 250, 'soil'], [SA.V.x, SA.V.y, 330, 'camp'], [SA.HC.x, SA.HC.y, 120, 'small'], [SA.LK.x, SA.LK.y, 150, 'small'], [SA.SH.x, SA.SH.y, 140, 'small'], [SA.LO.x, SA.LO.y, 60, 'small']],
      trails: [[[1000, 2370], [960, 2100], [980, 1880], [1040, 1600], [1000, 1300]], [[880, 900], [700, 780], [560, 680]], [[1150, 1240], [1300, 1420], [1400, 1560]], [[1000, 820], [1010, 600], [1000, 420]]],
      streams: [{ pts: pond, w: 130, fords: [] }],
      brushF: [[700, 1500, 56], [1300, 1250, 54], [620, 1100, 50], [1420, 900, 50], [760, 520, 46], [1260, 560, 46], [560, 1900, 48], [1420, 2050, 48]],
      noTree: (x, y, r) => inRock(SA_ROCK, x, y, r + 10),
      obst: [...rockObst(SA_ROCK), ...SA_HUTS.map(([x, y]) => [x, y, 17]), [SA.V.x, SA.V.y - 20, 40], [SA.LANDER.x, SA.LANDER.y, 50]],
      block: [...SA_HUTS.map(([x, y]) => [x, y, 15]), [SA.V.x, SA.V.y - 20, 36], [SA.LANDER.x, SA.LANDER.y, 40]],
      paint(g) {
        for (const [i, p] of SA_ROCK.entries()) paintRock(g, p, 1414 + i);
        const hr = mulberry32(14); for (const [x, y] of SA_HUTS) drawHut(g, x, y, 17, hr);
        drawLonghouse(g, SA.V.x, SA.V.y - 20, 70, 36);
        g.fillStyle = '#2a2219'; for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; g.beginPath(); g.arc(SA.PEN.x + Math.cos(a) * 54, SA.PEN.y + Math.sin(a) * 54, 3, 0, TAU); g.fill(); }
        for (const [x, y] of [[SA.V.x - 80, SA.V.y + 80], [SA.V.x + 90, SA.V.y + 60], [SA.HC.x, SA.HC.y], [SA.LK.x - 40, SA.LK.y - 60]]) drawFirePit(g, x, y, 9);
        for (const [x, y, a] of [[SA.HC.x - 40, SA.HC.y + 20, 0.4], [SA.HC.x + 30, SA.HC.y - 30, -0.5], [SA.LK.x - 80, SA.LK.y - 20, 0.2], [SA.LO.x, SA.LO.y, 0.3]]) drawLeanTo(g, x, y, a);
        for (const [x, y, a] of [[SA.LK.x - 30, SA.LK.y + 30, 0.6], [SA.LK.x + 10, SA.LK.y + 50, 0.4]]) drawCanoe(g, x, y, a);
        paintStones(g, SA.SH.x, SA.SH.y, 90, 11, 1414);
        // the Division's survey line: posts with pale tags across the mouth of the valley
        for (let x = 330; x < 1720; x += 70) { g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x + 2, SA.LINE.y + 3, 5, 5); g.fillStyle = '#c9d2cf'; g.fillRect(x, SA.LINE.y, 5, 5); }
        g.strokeStyle = 'rgba(201,210,207,.35)'; g.lineWidth = 1; g.setLineDash([4, 6]); g.beginPath(); g.moveTo(330, SA.LINE.y + 2); g.lineTo(1720, SA.LINE.y + 2); g.stroke(); g.setLineDash([]);
        const s0 = ctx; ctx = g; stencilAt('SURVEY AREA 14 · FRD', SA.LINE.x + 170, SA.LINE.y + 22, 12, 'rgba(201,210,207,.6)'); ctx = s0;
        paintDZ(g, SA.DZ, SA.LANDER, 'DZ-14', -0.35);
      } };
  },
  setup() {
    G.ms = { n0: 1, q: 0, lastSaid: false };
    opsStart(SA.DZ);
    const V = SA.V, rnd = mulberry32(14), vil = [];
    for (let i = 0; i < 14; i++) { const a = rnd() * TAU, r = 60 + rnd() * 190; vil.push(['spear', V.x + Math.cos(a) * r, V.y + Math.sin(a) * r * 0.85]); }
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + 0.4; vil.push(['archer', V.x + Math.cos(a) * 240, V.y + Math.sin(a) * 200]); }
    vil.push(['beast', SA.PEN.x, SA.PEN.y], ['beast', SA.PEN.x + 20, SA.PEN.y + 26]);
    group('village', { breakAt: 0, drums: true, label: 'band' }, vil);
    const ring = (P, n, k, R) => Array.from({ length: n }, (_, i) => [k[i % k.length], P.x + Math.cos(i / n * TAU) * R, P.y + Math.sin(i / n * TAU) * R]);
    group('camp', { breakAt: 0 }, ring(SA.HC, 9, ['spear', 'spear', 'archer'], 50));
    group('lake', { breakAt: 0 }, [...ring(SA.LK, 8, ['spear', 'archer'], 60), ['beast', SA.LK.x - 60, SA.LK.y - 90, { wild: true }]]);
    group('shrine', { breakAt: 0 }, ring(SA.SH, 7, ['spear', 'spear', 'archer'], 46));
    group('lookout', { breakAt: 0 }, ring(SA.LO, 4, ['archer', 'archer', 'spear'], 24));
    const route = [[1000, 1300], [760, 1500], [700, 1800], [900, 1700], [1200, 1450]];
    group('patrol', { breakAt: 0 }, [0, 1, 2, 3].map(i => ['spear', 1000 + i * 14, 1300 + i * 10, { route, ri: 0, rdir: 1 }]));
  },
  start() { for (const l of this.lines.start) sayLine(l, 2); },
  left() { return G.ents.filter(isFoe).length + G.spawnQ.length; },
  update() {
    const ms = G.ms;
    if (G.obj === 0 && G.ents.some(e => (e.kind === 'soldier' || e.kind === 'mech' || e.kind === 'pony' || e.kind === 'veh') && !e.dead && e.y < SA.LINE.y)) completeObj();
    if (G.obj === 1) {
      const n = this.left(), f = 1 - n / ms.n0;
      while (ms.q < 3 && f >= [0.25, 0.5, 0.75][ms.q]) { ms.q++; sayKey('q' + ms.q, {}, 2); }
      if (!ms.lastSaid && n <= 8 && n > 0) { ms.lastSaid = true; sayKey('last', {}, 2); }
      if (n === 0) endGame(true);
    }
  },
  onObj(i) { sayKey('o' + i, {}, 2); if (i === 1) G.ms.n0 = Math.max(1, this.left()); },
  // when the village drums sound, the whole valley answers
  onDrums() { if (M !== this) return; for (const n of G.ents) if (isFoe(n)) { n.wary = false; alertNative(n, SA.V.x + rr(-150, 150), SA.V.y + rr(-60, 260)); } },
  marker() {
    if (G.obj === 0) return { x: SA.LINE.x, y: SA.LINE.y, r: 90, label: 'SURVEY LINE' };
    // the Division drone tracks every one of them: the marker always points at the nearest one left
    const f = G.mech && !G.mech.dead ? G.mech : nearestFriend(SA.V) || SA.V; let b = null, bd = 1e9;
    for (const e of G.ents) if (isFoe(e)) { const d = hyp(e.x - f.x, e.y - f.y); if (d < bd) { bd = d; b = e; } }
    if (b) return b.seen ? { x: b.x, y: b.y, r: 26, label: 'SPECIMEN' } : { x: b.x, y: b.y, r: 110, label: 'DRONE CONTACT', search: true };
    return { x: SA.V.x, y: SA.V.y, r: 300, label: 'THE BAND', search: true };
  },
  sub() { if (G.obj !== 1) return null; const n = this.left(); return { f: n / G.ms.n0, txt: `${G.kills} collected · ${n} left in the valley` }; },
  fail: () => false,
  ledger(win) { return [['Division fee', win ? 150000 : 0], ['Per specimen', G.kills * 2500]]; },
  scout: () => [SA.V, SA.LO],
};
// standing stones in a ring, for shrines
function paintStones(g, x, y, R, n, seed) {
  const rnd = mulberry32(seed);
  g.strokeStyle = 'rgba(200,190,160,.16)'; g.lineWidth = 1.5; g.setLineDash([3, 5]); g.beginPath(); g.ellipse(x, y, R, R * 0.8, 0, 0, TAU); g.stroke(); g.setLineDash([]);
  for (let i = 0; i < n; i++) { const a = i / n * TAU + 0.2, sx = x + Math.cos(a) * R, sy = y + Math.sin(a) * R * 0.8, w = 8 + rnd() * 5; g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(sx - w / 2 + 4, sy - 4 + 5, w, 10); g.fillStyle = '#5a5850'; g.fillRect(sx - w / 2, sy - 5, w, 10); g.fillStyle = 'rgba(220,210,180,.25)'; g.fillRect(sx - w / 2, sy - 5, w, 2.5); g.fillStyle = 'rgba(140,200,190,.35)'; g.fillRect(sx - 1, sy - 1, 2, 2); }
  for (let i = 0; i < 12; i++) { const a = rnd() * TAU, d = R * (0.85 + rnd() * 0.2); g.fillStyle = '#6a4a2c'; g.beginPath(); g.arc(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.8, 2.2, 0, TAU); g.fill(); }
}

// ---------- prisoners: Oskai who give up instead of running ----------
function makeCaptive(n) {
  n.team = 'x'; n.was = n.kind; n.kind = 'captive'; n.flee = false; n.fleeTo = null; n.target = null; n.alert = false; n.windup = 0; n.draw = 0;
  n.bind = 0; n.bound = false; n.walking = false; n.r = 6; n.perch = false;
  fx({ type: 'puff', x: n.x, y: n.y, r: 4, c: '120,104,80', life: 0.6 });
  if (M.onSurrender) M.onSurrender(n);
}
KILL_SPECIAL.captive = e => { e.dead = true; fx({ type: 'corpse', kind: e.was || 'spear', x: e.x, y: e.y, a: e.face || 0, life: 40, layer: 0 }); if (M.onCaptiveDown) M.onCaptiveDown(e); };
function drawCaptive(c) {
  ctx.save(); ctx.translate(c.x, c.y); shadow(1.5, 2.5, 6.5, 5.5); ctx.rotate(c.face || 0);
  if (c.walking) {
    const st = Math.sin((c.walk || 0) * 1.3) * 2;
    ctx.fillStyle = '#382819'; ctx.fillRect(-2 + st, -4.5, 4.5, 2.6); ctx.fillRect(-2 - st, 1.9, 4.5, 2.6);
  } else { ctx.fillStyle = '#382819'; ctx.beginPath(); ctx.ellipse(-5, -2.6, 2.8, 1.8, 0, 0, TAU); ctx.ellipse(-5, 2.6, 2.8, 1.8, 0, 0, TAU); ctx.fill(); }
  // body, arms pulled behind and tied
  ctx.fillStyle = '#56412f'; ctx.beginPath(); ctx.ellipse(-0.5, 0, 4.4, 6, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#4b6b4e'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(-0.2, 0, 3.8, Math.PI * 0.55, Math.PI * 1.45); ctx.stroke();
  ctx.strokeStyle = '#946740'; ctx.lineWidth = 1.7; ctx.beginPath(); ctx.moveTo(0, -4.2); ctx.lineTo(-4.6, -1); ctx.moveTo(0, 4.2); ctx.lineTo(-4.6, 1); ctx.stroke();
  if (c.bound) { ctx.fillStyle = '#e07a2a'; ctx.fillRect(-5.8, -1.6, 2.4, 3.2); }
  // head down, no plume of quills raised
  ctx.fillStyle = '#b08250'; ctx.beginPath(); ctx.arc(1.6, 0, 3.3, 0, TAU); ctx.fill();
  ctx.fillStyle = '#7d5a36'; ctx.beginPath(); ctx.arc(0.6, 0, 2.6, Math.PI * 0.5, Math.PI * 1.5); ctx.fill();
  ctx.restore();
  if (!c.bound && c.bind > 0) { ctx.strokeStyle = 'rgba(220,178,78,.9)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(c.x, c.y, 10, -Math.PI / 2, -Math.PI / 2 + TAU * c.bind); ctx.stroke(); }
}
// the Division transport: a big pale lander with two ducted fans and a ramp at the back
function drawTransport(x, y, a, h, ramp, t) {
  ctx.save(); ctx.translate(x + 30 * h, y + 42 * h); ctx.rotate(a); ctx.fillStyle = `rgba(0,0,0,${0.38 - 0.18 * h})`; rrect(ctx, -82, -26, 160, 52, 18); ctx.fill(); ctx.fillRect(-20, -62, 30, 124); ctx.restore();
  ctx.save(); ctx.translate(x, y); ctx.rotate(a); const s = 1 + 0.35 * h; ctx.scale(s, s);
  // the ramp out of the tail
  if (ramp > 0) { ctx.fillStyle = '#5c625f'; ctx.fillRect(-78 - 30 * ramp, -14, 30 * ramp, 28); ctx.fillStyle = 'rgba(0,0,0,.25)'; for (let k = 0; k < 6; k++) ctx.fillRect(-78 - 30 * ramp + k * 5 * ramp, -14, 1.2, 28); hazard(ctx, -78 - 30 * ramp, -14, 4, 28); }
  // stub wings and the fans
  ctx.fillStyle = '#9ea6a3'; ctx.fillRect(-16, -58, 26, 116);
  for (const k of [-1, 1]) {
    ctx.fillStyle = '#7c8481'; ctx.beginPath(); ctx.arc(-3, k * 58, 19, 0, TAU); ctx.fill();
    ctx.fillStyle = '#2a2e2d'; ctx.beginPath(); ctx.arc(-3, k * 58, 15, 0, TAU); ctx.fill();
    ctx.save(); ctx.translate(-3, k * 58); ctx.rotate((t || 0) * (h > 0 ? 30 : 2) * k); ctx.fillStyle = '#5f6765'; for (let i = 0; i < 7; i++) { ctx.rotate(TAU / 7); ctx.fillRect(2, -2, 12, 4); } ctx.restore();
    if (h > 0) { ctx.fillStyle = `rgba(160,210,230,${0.15 + 0.2 * h})`; ctx.beginPath(); ctx.arc(-3, k * 58, 15, 0, TAU); ctx.fill(); }
    ctx.fillStyle = k < 0 ? '#d9574c' : '#7fc49a'; ctx.beginPath(); ctx.arc(-3, k * 77, 2, 0, TAU); ctx.fill();
  }
  // fuselage
  ctx.fillStyle = '#c3cac7'; rrect(ctx, -80, -24, 152, 48, 16); ctx.fill();
  ctx.fillStyle = '#d6dcda'; rrect(ctx, -78, -22, 148, 20, 12); ctx.fill();
  ctx.fillStyle = '#2f3e48'; ctx.fillRect(-80, 8, 152, 6);
  ctx.strokeStyle = 'rgba(0,0,0,.18)'; ctx.lineWidth = 1; for (const px of [-52, -24, 18, 44]) { ctx.beginPath(); ctx.moveTo(px, -24); ctx.lineTo(px, 24); ctx.stroke(); }
  ctx.fillStyle = '#1c2629'; ctx.beginPath(); ctx.ellipse(58, 0, 12, 16, 0, -Math.PI / 2, Math.PI / 2); ctx.fill(); ctx.fillRect(48, -16, 10, 32);
  ctx.fillStyle = 'rgba(160,200,215,.25)'; ctx.fillRect(52, -12, 6, 10);
  ctx.fillStyle = '#9ea6a3'; ctx.beginPath(); ctx.moveTo(-80, -24); ctx.lineTo(-96, -34); ctx.lineTo(-90, -14); ctx.closePath(); ctx.fill(); ctx.beginPath(); ctx.moveTo(-80, 24); ctx.lineTo(-96, 34); ctx.lineTo(-90, 14); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(30,40,46,.85)'; ctx.font = '7px "Saira Stencil One", Impact, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('RESEARCH DIVISION', -10, -7);
  ctx.fillStyle = 'rgba(230,236,234,.85)'; ctx.font = '600 7px "IBM Plex Mono", monospace'; ctx.fillText('FRD-21', 30, 13.5);
  ctx.restore();
}

// ---------- Greyfen: break an Oskai camp and take six of them alive ----------
const GF = { DZ: { x: 900, y: 2250 }, LANDER: { x: 1030, y: 2320 }, C: { x: 900, y: 820 }, R: 290, FOOT: { x: 900, y: 1250 }, LZ: { x: 900, y: 905 }, LONG: { x: 900, y: 680 }, PEN: { x: 1100, y: 760 }, CAMP: { x: 900, y: 820 }, FORD: { x: 900, y: 1500 } };
const GF_HUTS = (() => { const o = [], rnd = mulberry32(2207); for (let i = 0; i < 40; i++) { const a = rnd() * TAU, r = 150 + rnd() * 95; if (Math.abs(angDiff(a, Math.PI / 2)) < 0.55 || Math.abs(angDiff(a, -Math.PI / 2)) < 0.3 || Math.abs(angDiff(a, -0.2)) < 0.35) continue; const x = GF.C.x + Math.cos(a) * r, y = GF.C.y + Math.sin(a) * r; if (o.some(([px, py]) => hyp(px - x, py - y) < 44)) continue; o.push([x, y]); } return o; })();
const GF_TOWERS = [Math.PI / 2 - 0.36, Math.PI / 2 + 0.36, -Math.PI / 2 - 0.4, -Math.PI / 2 + 0.4];
const GF_STREAM = [[-40, 1520], [300, 1480], [600, 1530], [900, 1500], [1200, 1540], [1500, 1490], [1840, 1520]];
MISSIONS.captives = {
  id: 'captives', type: 'Capture',
  title: () => 'Live specimens',
  lede: () => 'The Oskai camp at Greyfen: a palisade, four towers and a longhouse. The Federation Research Division wants six live adults. Break in and break their groups. Oskai who give up drop their weapons and kneel; have a squad restrain them. Then hold the camp while the Division transport lands and loads them. Explosions kill prisoners.',
  objectives: () => ['Reach Greyfen', 'Breach the palisade', 'Break the defenders', 'Restrain six prisoners', 'Hold the camp while the transport loads them'],
  vars: () => ({}),
  lines: {
    start: [['ASHE', 'Scrapline, Dr. Ashe. The Division requires live adult Oskai. Six is the minimum useful number.'], ['ASHE', 'When their groups break, some of them will surrender. Explosives near the prisoners will cost you money.']],
    o1: [['{S}', 'At Greyfen. Palisade, towers, and a lot of them inside.']],
    breach: [['{S}', 'The palisade is open on the {DIR} side!']],
    o2: [['DISPATCH', 'We are through. Break them, and watch your fire near anyone on their knees.']],
    surrender: [['{S}', 'That one is giving up. Weapon on the ground.'], ['{S}', 'Another one surrendering.'], ['{S}', 'This one is on its knees.']],
    o3: [['ASHE', 'Good. Restrain six of them. Your people do carry restraints, I assume.'], ['{S}', 'They are just kneeling there. Waiting.']],
    bound: [['{S}', 'One restrained.'], ['{S}', 'Cuffed. It did not fight.'], ['{S}', 'Got another one.']],
    captiveDown: [['ASHE', 'One of the prisoners has died. That will come off the fee.'], ['ASHE', 'You have damaged a specimen beyond use. Please be more careful.']],
    o4: [['ASHE', 'That is enough. The transport is on its way down.'], ['TRANSPORT', 'Division transport two-one, descending. Keep the landing zone clear.']],
    land: [['TRANSPORT', 'Two-one is down. Ramp is open. Walk them in.']],
    loaded: [['TRANSPORT', 'One aboard.'], ['TRANSPORT', 'Another one secured.']],
    holdWave: [['{S}', 'More of them coming from the {DIR}. They want their people back.'], ['DISPATCH', 'War band on the {DIR} side. Hold the landing zone.']],
    win: [['TRANSPORT', 'Two-one lifting. Specimens secure.'], ['ASHE', 'Thank you, Scrapline. The Division will be in touch.']],
    lose: [['ASHE', 'Without live specimens this was a waste of everyone\'s time. Withdraw.']],
    ambient: [['ASHE', 'They are not dangerous once restrained. Mostly.'], ['CHARLIE', 'What does the Division do with them?'], ['DISPATCH', 'Nobody asks the Division what it does with them.']],
  },
  map() {
    this.P = GF;
    return { w: 1800, h: 2400, seed: 2207 + (CTX.c.id % 5), treeN: 290, brushN: 70,
      clear: [[GF.DZ.x, GF.DZ.y, 250, 'soil'], [GF.C.x, GF.C.y, GF.R + 110, 'camp'], [GF.FOOT.x, GF.FOOT.y, 80, 'small'], [430, 1100, 80, 'small']],
      trails: [[[900, 2170], [860, 1900], [930, 1650], [900, 1500], [900, 1300], [900, 1130]], [[900, 520], [880, 250], [900, -20]], [[600, 820], [300, 860], [-20, 820]], [[1200, 820], [1500, 780], [1820, 820]]],
      streams: [{ pts: GF_STREAM, w: 52, fords: [[900, 1500]], bridges: [[1350, 1515]] }],
      brushF: [[760, 1700, 52], [1060, 1640, 50], [700, 1360, 48], [1110, 1330, 48], [480, 1000, 46], [1320, 1000, 46], [560, 520, 46], [1240, 520, 46]],
      obst: [...GF_HUTS.map(([x, y]) => [x, y, 17]), [GF.LONG.x, GF.LONG.y, 42], [GF.LANDER.x, GF.LANDER.y, 50]],
      block: [...GF_HUTS.map(([x, y]) => [x, y, 15]), [GF.LONG.x, GF.LONG.y, 38], [GF.LANDER.x, GF.LANDER.y, 40]],
      paint(g) {
        paintRise(g, GF.C, GF.R);
        const hr = mulberry32(22); for (const [x, y] of GF_HUTS) drawHut(g, x, y, 17, hr);
        drawLonghouse(g, GF.LONG.x, GF.LONG.y, 76, 38);
        g.fillStyle = '#2a2219'; for (let i = 0; i < 22; i++) { const a = i / 22 * TAU; g.beginPath(); g.arc(GF.PEN.x + Math.cos(a) * 48, GF.PEN.y + Math.sin(a) * 48, 3, 0, TAU); g.fill(); }
        for (const [x, y] of [[GF.C.x - 170, GF.C.y + 70], [GF.C.x + 160, GF.C.y - 10], [GF.C.x - 40, GF.C.y - 70]]) drawFirePit(g, x, y, 9);
        // drying racks
        g.strokeStyle = '#3d3020'; g.lineWidth = 1.5; for (const [x, y] of [[GF.C.x - 150, GF.C.y - 40], [GF.C.x + 160, GF.C.y + 80], [GF.C.x - 60, GF.C.y - 130]]) { g.beginPath(); g.moveTo(x - 18, y); g.lineTo(x + 18, y); g.stroke(); g.fillStyle = '#7a6a50'; for (let i = -14; i <= 14; i += 6) g.fillRect(x + i - 1.5, y, 3, 7); }
        drawLeanTo(g, 430, 1090, 0.3); drawLeanTo(g, 455, 1110, -0.4); drawFirePit(g, 440, 1125, 7);
        paintDZ(g, GF.DZ, GF.LANDER, 'DZ-15', -0.35);
      } };
  },
  setup() {
    G.ms = { captives: [], need: 6, loaded: 0, lost: 0, ship: null, breachSaid: false, def: 0, def0: 1, surT: -99, waveI: 0, t4: 0, nextLoad: 0 };
    opsStart(GF.DZ);
    this.ring = addRing({ cx: GF.C.x, cy: GF.C.y, R: GF.R, team: 'n', style: 'vahlen', gates: [Math.PI / 2, -Math.PI / 2] });
    G.groups.towers = { breakAt: 0, fleeTo: 'edge', label: 'towers', n0: 0, broken: false };
    for (const a of GF_TOWERS) addTower(GF.C.x + Math.cos(a) * GF.R, GF.C.y + Math.sin(a) * GF.R, 'towers');
    const rnd = mulberry32(7), camp = [];
    for (let i = 0; i < 15; i++) { const a = rnd() * TAU, r = 50 + rnd() * 190; camp.push(['spear', GF.C.x + Math.cos(a) * r, GF.C.y + Math.sin(a) * r]); }
    for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + 0.3; camp.push(['archer', GF.C.x + Math.cos(a) * 230, GF.C.y + Math.sin(a) * 230, { keep: this.ring }]); }
    camp.push(['beast', GF.PEN.x, GF.PEN.y]);
    group('camp', { breakAt: 0.45, drums: true, label: 'camp' }, camp);
    group('longhouse', { breakAt: 0.45, label: 'longhouse' }, [['spear', 860, 640], ['spear', 940, 640], ['spear', 840, 720], ['spear', 960, 720], ['spear', 900, 600], ['spear', 880, 750], ['spear', 920, 750], ['archer', 820, 680], ['archer', 980, 680]]);
    group('gate', { breakAt: 0.4 }, [['spear', 870, 1170], ['spear', 930, 1170], ['spear', 900, 1200], ['archer', 860, 1140], ['spear', 940, 1140]]);
    group('fen', { breakAt: 0.4 }, [['archer', 420, 1080], ['archer', 445, 1105], ['spear', 410, 1120], ['spear', 455, 1075]]);
    group('trail', { breakAt: 0.4 }, [['spear', 880, 1700], ['spear', 905, 1720], ['archer', 860, 1690]]);
  },
  start() { for (const l of this.lines.start) sayLine(l, 2); },
  inside() { return G.ents.filter(e => isFoe(e) && hyp(e.x - GF.C.x, e.y - GF.C.y) < GF.R + 20).length; },
  live() { return G.ms.captives.filter(c => !c.dead); },
  onWallDown(e) { if (e.team === 'n' && !G.ms.breachSaid) { G.ms.breachSaid = true; sayKey('breach', { DIR: compass(e.am) }, 3); } },
  onSurrender(c) { G.ms.captives.push(c); if (G.t - G.ms.surT > 10) { G.ms.surT = G.t; sayKey('surrender', {}, 2); } if (!G.ms.tipped) { G.ms.tipped = true; say('TIP', 'Oskai who give up kneel and drop their weapons. A squad standing next to one restrains it. Rockets, grenades and bombs kill prisoners.', 1); } },
  onCaptiveDown() { G.ms.lost++; sayKey('captiveDown', {}, 2); },
  update(dt) {
    const ms = G.ms, C = GF.C;
    // a breaking group in the camp: about two in three give up where they stand instead of running; so do some of the badly wounded
    for (const e of G.ents) {
      if (e.team !== 'n' || e.dead || e.perch || e.surChk || (e.kind !== 'spear' && e.kind !== 'archer')) continue;
      if (hyp(e.x - C.x, e.y - C.y) > GF.R + 80) continue;
      if (e.flee) { e.surChk = true; if (Math.random() < 0.65) makeCaptive(e); }
      else if (e.hp < e.maxHp * 0.3 && G.obj >= 2) { e.surChk = true; if (Math.random() < 0.45) makeCaptive(e); }
    }
    // restraining: a soldier next to a kneeling Oskai, with nobody hostile close
    for (const c of ms.captives) {
      if (c.dead || c.bound || c.walking) continue;
      const near = G.ents.some(s => s.kind === 'soldier' && !s.dead && hyp(s.x - c.x, s.y - c.y) < 26), hot = G.ents.some(e => isFoe(e) && hyp(e.x - c.x, e.y - c.y) < 90);
      if (near && !hot) { c.bind = Math.min(1, c.bind + dt / 2.5); if (c.bind >= 1) { c.bound = true; sfx('clank', 0.5, c.x, c.y); if (G.obj === 3) sayKey('bound', {}, 1); } }
      else c.bind = Math.max(0, c.bind - dt * 0.3);
    }
    if (G.obj === 0 && anyUnitNear(GF.FOOT, 180)) completeObj();
    if (G.obj === 1 && this.ring.segs.some(s => s.dead)) completeObj();
    if (G.obj === 2) { ms.def = this.inside(); if (ms.def <= 2) completeObj(); }
    if (G.obj === 3) {
      const avail = this.live().length;
      ms.need = Math.min(6, avail);
      if (avail === 0) { endGame(false); return; }
      if (this.live().filter(c => c.bound).length >= ms.need) completeObj();
    }
    if (G.obj === 4) this.holdStep(dt);
  },
  holdStep(dt) {
    const ms = G.ms, sh = ms.ship, el = G.t - ms.t4;
    const W = [{ at: 4, s: 7, a: 3, dirs: ['N'] }, { at: 24, s: 8, a: 4, dirs: ['W', 'E'] }, { at: 44, s: 9, a: 5, b: 1, dirs: ['N', 'E', 'W'] }];
    if (ms.waveI < W.length && el >= W[ms.waveI].at) { const w = W[ms.waveI]; spawnWave(w, 'gw' + ms.waveI, GF.LZ); ms.waveI++; sayKey('holdWave', { DIR: joinList(w.dirs.map(d => DIR_NAME[d])) }, 2); sfx('horn'); }
    if (sh.state === 'descend') { sh.h = Math.max(0, 1 - el / 16); if (Math.random() < dt * 8) smoke(sh.x + rr(-60, 60), sh.y + rr(-60, 60), 8, 22, '120,116,100'); if (sh.h <= 0) { sh.state = 'down'; sh.ramp = 0; for (const [dx, r] of [[0, 30], [46, 24], [-46, 24]]) obstacles.push({ x: sh.x + dx, y: sh.y, r, ship: true }); sayKey('land', {}, 2); sfx('clank'); } }
    else if (sh.state === 'down') {
      sh.ramp = Math.min(1, sh.ramp + dt);
      const ramp = { x: sh.x - 98 * Math.cos(sh.a), y: sh.y - 98 * Math.sin(sh.a) };
      if (G.t >= ms.nextLoad) { const next = this.live().filter(c => c.bound && !c.walking).sort((a, b) => hyp(a.x - ramp.x, a.y - ramp.y) - hyp(b.x - ramp.x, b.y - ramp.y))[0]; if (next) { next.walking = true; ms.nextLoad = G.t + 3.6; } }
      for (const c of this.live()) if (c.walking) { moveDir(c, ramp.x, ramp.y, 26, dt); if (hyp(c.x - ramp.x, c.y - ramp.y) < 14) { c.dead = true; c.loaded = true; ms.loaded++; if (ms.loaded <= 2 || Math.random() < 0.4) sayKey('loaded', {}, 1); } }
      const waiting = this.live().filter(c => c.bound).length;
      if (ms.loaded > 0 && waiting === 0 && el > 34) { sh.state = 'lift'; sh.liftT = G.t; obstacles = obstacles.filter(o => !o.ship); }
    } else if (sh.state === 'lift') { sh.ramp = Math.max(0, sh.ramp - dt * 2); sh.h = Math.min(1, (G.t - sh.liftT) / 4); if (sh.h >= 1) endGame(true); }
  },
  onObj(i) {
    const ms = G.ms;
    if (i === 1) sayKey('o1', {}, 2);
    if (i === 2) { sayKey('o2', {}, 2); ms.def0 = Math.max(1, this.inside()); }
    if (i === 3) {
      // the last of them in the camp are cornered and give up
      for (const e of G.ents) if (e.team === 'n' && !e.dead && !e.perch && (e.kind === 'spear' || e.kind === 'archer') && hyp(e.x - GF.C.x, e.y - GF.C.y) < GF.R + 20) makeCaptive(e);
      sayKey('o3', {}, 2);
    }
    if (i === 4) { ms.t4 = G.t; ms.ship = { x: GF.LZ.x, y: GF.LZ.y, a: -Math.PI / 2, h: 1, state: 'descend', ramp: 0 }; sayKey('o4', {}, 2); sfx('prop'); }
  },
  drawExtra() {
    const ms = G.ms;
    for (const c of ms.captives) if (!c.dead) drawCaptive(c);
    if (ms.ship) drawTransport(ms.ship.x, ms.ship.y, ms.ship.a, ms.ship.h, ms.ship.ramp, G.t);
  },
  marker() {
    const ms = G.ms;
    switch (G.obj) {
      case 0: return { x: GF.FOOT.x, y: GF.FOOT.y, r: 120, label: 'GREYFEN' };
      case 1: return { x: GF.C.x, y: GF.C.y + GF.R, r: 70, label: 'PALISADE' };
      case 2: return { x: GF.C.x, y: GF.C.y, r: GF.R, label: 'CAMP' };
      case 3: { const f = nearestFriend(GF.C) || GF.C; let b = null, bd = 1e9; for (const c of this.live()) if (!c.bound) { const d = hyp(c.x - f.x, c.y - f.y); if (d < bd) { bd = d; b = c; } } return b ? { x: b.x, y: b.y, r: 22, label: 'PRISONER', prog: b.bind } : { x: GF.C.x, y: GF.C.y, r: GF.R, label: 'CAMP' }; }
      case 4: return { x: GF.LZ.x, y: GF.LZ.y, r: 110, label: 'DIVISION LZ' };
    }
    return null;
  },
  sub() {
    const ms = G.ms, live = this.live(), b = live.filter(c => c.bound).length;
    if (G.obj === 1) { const w = this.ring.segs.reduce((m, s) => s.dead ? m : Math.min(m, s.hp / s.maxHp), 1); return { f: w, txt: `weakest wall ${Math.round(w * 100)}%` }; }
    if (G.obj === 2) return { f: clamp(ms.def / ms.def0, 0, 1), txt: `${ms.def} fighting inside · ${live.length} given up` };
    if (G.obj === 3) return { f: b / Math.max(1, ms.need), txt: `${b} of ${ms.need} restrained · ${live.length} prisoners` };
    if (G.obj === 4) return { f: ms.loaded / Math.max(1, ms.loaded + b), txt: ms.ship.state === 'descend' ? 'transport coming down' : `${ms.loaded} aboard · ${b} waiting` };
    return null;
  },
  fail: () => G.obj >= 3 && G.ms.loaded === 0 && G.ms.captives.every(c => c.dead),
  ledger(win) { return [['Division fee', win ? 120000 : 0], ['Per prisoner delivered', G.ms.loaded * 35000]]; },
  scout: () => [GF.FOOT, GF.C],
};
