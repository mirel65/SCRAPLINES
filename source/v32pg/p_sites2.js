// ================= V20: five more claims =================
// The capture missions for the five sites added in V20 (SITES gw, sm, cr, dh, gf; RAID_MISSION maps them here).
// Each is its own map and ends like the other raids: plant the claim beacon, then hold it while the crew digs in.
// Once won, the site uses its kit (drill, dredge, cut, mine, glass) for defend, retake, tour and escort like the old five.

// ---------- shared art ----------
// a sinkhole: a round pit with a broken rim, water or crude pooled at the bottom
function paintSinkhole(g, x, y, r, seed, oil) {
  const rnd = mulberry32(seed);
  const pts = []; for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, k = 1 + (rnd() - 0.5) * 0.18; pts.push([x + Math.cos(a) * r * k, y + Math.sin(a) * r * k * 0.92]); }
  const poly = (sc, dx, dy) => { g.beginPath(); pts.forEach(([px, py], i) => { const X = x + (px - x) * sc + dx, Y = y + (py - y) * sc + dy; i ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.closePath(); };
  g.fillStyle = 'rgba(44,38,28,.9)'; poly(1.16, 0, 0); g.fill();
  const gr = g.createRadialGradient(x - r * 0.2, y - r * 0.2, r * 0.1, x, y, r);
  gr.addColorStop(0, oil ? '#0b0a08' : '#0e1312'); gr.addColorStop(0.65, oil ? '#141109' : '#151b18'); gr.addColorStop(1, '#2a241a');
  g.fillStyle = gr; poly(1, 0, 0); g.fill();
  // the inner wall falls away in ledges
  g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 2; poly(0.78, 2, 3); g.stroke(); poly(0.55, 3, 4); g.stroke();
  // water or crude at the bottom
  g.fillStyle = oil ? 'rgba(8,7,6,.95)' : 'rgba(22,34,33,.9)'; g.beginPath(); g.ellipse(x + r * 0.06, y + r * 0.1, r * 0.42, r * 0.34, 0.3, 0, TAU); g.fill();
  if (oil) { g.strokeStyle = 'rgba(120,96,150,.28)'; g.lineWidth = 1.4; g.beginPath(); g.ellipse(x + r * 0.02, y + r * 0.06, r * 0.3, r * 0.22, 0.3, 0.4, 3.6); g.stroke(); g.strokeStyle = 'rgba(90,150,140,.2)'; g.beginPath(); g.ellipse(x + r * 0.1, y + r * 0.14, r * 0.2, r * 0.13, 0.3, 2.5, 5.6); g.stroke(); }
  else { g.fillStyle = 'rgba(150,170,160,.1)'; g.beginPath(); g.ellipse(x - r * 0.05, y, r * 0.2, r * 0.07, 0.3, 0, TAU); g.fill(); }
  // rim stones and cracks running out from the edge
  g.fillStyle = '#4a463c'; for (let i = 0; i < r / 3; i++) { const a = rnd() * TAU, d = r * (1.02 + rnd() * 0.12); g.beginPath(); g.arc(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.92, 2 + rnd() * 3, 0, TAU); g.fill(); }
  g.strokeStyle = 'rgba(20,16,12,.55)'; g.lineWidth = 1.2; for (let i = 0; i < 5; i++) { const a = rnd() * TAU; let px = x + Math.cos(a) * r * 1.1, py = y + Math.sin(a) * r; g.beginPath(); g.moveTo(px, py); for (let k = 0; k < 3; k++) { px += Math.cos(a + (rnd() - 0.5)) * 9; py += Math.sin(a + (rnd() - 0.5)) * 9; g.lineTo(px, py); } g.stroke(); }
  g.fillStyle = 'rgba(200,190,160,.06)'; g.beginPath(); g.ellipse(x - r * 0.35, y - r * 0.45, r * 0.5, r * 0.18, -0.3, 0, TAU); g.fill();
}
// a crude seep: a black, slick pool with a sheen and a ring of stained ground
function paintSeep(g, x, y, r, seed) {
  const rnd = mulberry32(seed);
  const gr = g.createRadialGradient(x, y, r * 0.4, x, y, r * 1.9); gr.addColorStop(0, 'rgba(14,12,9,.75)'); gr.addColorStop(1, 'rgba(14,12,9,0)');
  g.fillStyle = gr; g.beginPath(); g.arc(x, y, r * 1.9, 0, TAU); g.fill();
  g.fillStyle = '#0a0907'; g.beginPath(); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, k = 1 + (rnd() - 0.5) * 0.35; i ? g.lineTo(x + Math.cos(a) * r * k, y + Math.sin(a) * r * k * 0.8) : g.moveTo(x + Math.cos(a) * r * k, y + Math.sin(a) * r * k * 0.8); } g.closePath(); g.fill();
  for (const [c, k] of [['rgba(130,96,160,.3)', 0.7], ['rgba(80,150,140,.24)', 0.5], ['rgba(170,140,70,.2)', 0.32]]) { g.strokeStyle = c; g.lineWidth = 1.3; g.beginPath(); g.ellipse(x + (rnd() - 0.5) * r * 0.3, y + (rnd() - 0.5) * r * 0.2, r * k, r * k * 0.6, rnd() * 3, rnd() * 3, rnd() * 3 + 3); g.stroke(); }
  g.fillStyle = 'rgba(255,255,255,.08)'; g.beginPath(); g.ellipse(x - r * 0.3, y - r * 0.25, r * 0.28, r * 0.08, -0.2, 0, TAU); g.fill();
}
// a drying frame: two posts and a crossbar with hides and a carcass hanging off it (the "gallows" the colonists named the wells after)
function paintRack(g, x, y, a, seed) {
  const rnd = mulberry32(seed);
  g.save(); g.translate(x, y); g.rotate(a);
  g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(-20, 4, 44, 10);
  g.fillStyle = '#3a2f20'; g.beginPath(); g.arc(-20, 0, 3, 0, TAU); g.arc(20, 0, 3, 0, TAU); g.fill();
  g.strokeStyle = '#4e3f2a'; g.lineWidth = 3; g.beginPath(); g.moveTo(-21, 0); g.lineTo(21, 0); g.stroke();
  for (let i = 0; i < 3; i++) { const hx = -13 + i * 13; g.fillStyle = ['#7a5a3c', '#6a4a30', '#8a6a44'][(seed + i) % 3]; g.beginPath(); g.moveTo(hx - 5, 1); g.lineTo(hx + 5, 1); g.lineTo(hx + 4 + rnd() * 2, 11 + rnd() * 4); g.lineTo(hx - 4 - rnd() * 2, 10 + rnd() * 4); g.closePath(); g.fill(); g.strokeStyle = 'rgba(30,20,12,.5)'; g.lineWidth = 0.8; g.stroke(); }
  g.restore();
}
// a hide tent from above: a cone of sewn hides on a pole frame, the pole ends crossing over the smoke hole
function paintHideTent(g, x, y, a, s) {
  s = s || 1; const R = 15 * s, rnd = mulberry32((x * 13 + y * 7) | 0);
  g.save(); g.translate(x, y); g.rotate(a);
  g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.arc(5, 6, R + 1, 0, TAU); g.fill();
  const n = 8; for (let i = 0; i < n; i++) { const a0 = i / n * TAU, a1 = (i + 1) / n * TAU; g.fillStyle = ['#7a5c3e', '#6a4e34', '#836446', '#715438'][i % 4]; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, R, a0, a1); g.closePath(); g.fill(); }
  g.strokeStyle = 'rgba(40,28,16,.55)'; g.lineWidth = 0.9; for (let i = 0; i < n; i++) { const aa = i / n * TAU; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(aa) * R, Math.sin(aa) * R); g.stroke(); }
  g.fillStyle = 'rgba(255,240,210,.07)'; g.beginPath(); g.arc(-R * 0.25, -R * 0.25, R * 0.6, Math.PI, Math.PI * 1.5); g.lineTo(0, 0); g.fill();
  g.strokeStyle = '#3a2c1a'; g.lineWidth = 1.6; for (let i = 0; i < 5; i++) { const aa = i / 5 * TAU + rnd(); g.beginPath(); g.moveTo(Math.cos(aa) * 2, Math.sin(aa) * 2); g.lineTo(-Math.cos(aa) * 7, -Math.sin(aa) * 7); g.stroke(); }
  g.fillStyle = '#1f1710'; g.beginPath(); g.arc(0, 0, 3, 0, TAU); g.fill();
  g.fillStyle = '#4b3824'; g.beginPath(); g.moveTo(R - 1, -4); g.lineTo(R + 4, 0); g.lineTo(R - 1, 4); g.closePath(); g.fill();
  g.restore();
}
// a Thornback skull on a post: the hunters' marker
function paintSkullPost(g, x, y, a) {
  g.save(); g.translate(x, y); g.rotate(a);
  g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(4, 5, 11, 8, 0, 0, TAU); g.fill();
  g.fillStyle = '#c8bda0'; g.beginPath(); g.ellipse(0, 0, 9, 7, 0, 0, TAU); g.fill();
  g.fillStyle = '#d8cfb4'; g.beginPath(); g.moveTo(-6, -4); g.quadraticCurveTo(-16, -12, -12, -18); g.quadraticCurveTo(-10, -10, -3, -6); g.fill(); g.beginPath(); g.moveTo(-6, 4); g.quadraticCurveTo(-16, 12, -12, 18); g.quadraticCurveTo(-10, 10, -3, 6); g.fill();
  g.fillStyle = '#2a2219'; g.beginPath(); g.arc(3, -2.5, 1.8, 0, TAU); g.arc(3, 2.5, 1.8, 0, TAU); g.fill();
  g.restore();
}
// (written as lists: the old edit files count exact kind-check patterns across the whole build)
const PLANTERS = ['soldier', 'mech', 'pony'], UNIT_KINDS = ['soldier', 'mech', 'pony', 'veh'];
const siteLines = (extra) => Object.assign({
  contested: [['DISPATCH', 'Uplink stalled. Get them away from the beacon!']],
  lose: [['DISPATCH', 'Pulling the lander back. The claim stays open.']],
}, extra);
// hold waves scale with the site's tier
const holdWaves = (t, dirs) => t <= 1
  ? [{ at: 8, s: 6, a: 3, dirs: [dirs[0]] }, { at: 40, s: 7, a: 3, dirs: dirs.slice(0, 2) }, { at: 66, s: 8, a: 4, b: 1, dirs }]
  : t === 2 ? [{ at: 8, s: 7, a: 3, dirs: [dirs[0]] }, { at: 42, s: 8, a: 4, b: 1, dirs: dirs.slice(0, 2) }, { at: 72, s: 10, a: 5, b: 1, dirs }]
  : [{ at: 10, s: 8, a: 4, b: 1, dirs: [dirs[0]] }, { at: 46, s: 9, a: 4, b: 1, dirs: dirs.slice(0, 2) }, { at: 80, s: 11, a: 5, b: 1, dirs }];

// ================= Gallow Wells: an Oskai hunting camp on a sinkhole field =================
const GW = { DZ: { x: 800, y: 2010 }, LANDER: { x: 930, y: 2080 }, FIELD: { x: 800, y: 1520 }, FAR: { x: 790, y: 880 }, CAMP: { x: 800, y: 560 }, SEEP: { x: 845, y: 470 }, PEN: { x: 1040, y: 520 }, FORD: { x: 800, y: 1520 } };
const GW_HOLES = [[520, 1410, 58, 0], [1080, 1450, 70, 1], [300, 1180, 46, 0], [790, 1260, 54, 1], [1250, 1180, 52, 0], [600, 1060, 66, 1], [980, 1040, 50, 0], [420, 880, 52, 1], [1180, 860, 62, 0], [760, 760, 38, 1], [1380, 1380, 40, 0], [200, 1520, 42, 1], [1000, 1270, 34, 1], [330, 700, 38, 0]];
const GW_SEEPS = [[690, 1180, 16], [910, 920, 14], [520, 1220, 12], [1130, 1300, 13], [1300, 1020, 15], [470, 1000, 12]];
const GW_TENTS = [[690, 600, 0.4], [760, 650, -0.2], [900, 640, 2.9], [640, 520, 0.9], [930, 560, 3.3], [700, 440, 1.6]];
const GW_RACKS = [[600, 610, 0.3], [990, 610, -0.4], [760, 400, 0.1], [920, 380, -0.2]];
MISSIONS.wells = {
  id: 'wells', type: 'Raid',
  title: () => 'Claim Gallow Wells',
  lede: () => 'Crude seeps up through a field of sinkholes south-east of the Spur, and an Oskai hunting camp sits on the best seep. The hunters hang their kills on frames over the wells; the colonists called it Gallow Wells. Cross the field, break the camp and plant the claim on the main seep. Their hunting party is still out, and it will come home.',
  objectives: () => ['Cross the sinkhole field', 'Break the hunting camp', 'Plant the claim beacon on the main seep', 'Hold the seep while the drill crew lands'],
  vars: () => ({ SITE: 'Gallow Wells' }),
  lines: siteLines({
    start: [['DISPATCH', 'Gallow Wells. The ground up there is full of holes, and some of them go down a long way. Stay on the solid bits.'], ['ALPHA', 'Smells like a refinery fire out here.'], ['MULE', 'If I step in one of those, you are writing the report.']],
    o1: [['{S}', 'Through the field. Camp ahead: hide tents, drying frames, smoke.'], ['DISPATCH', 'The main seep is right in the middle of it. Clear the camp.']],
    blind: [['{S}', 'Arrows from the side! There is a blind in the brush!'], ['{S}', 'Hunters dug in on the flank!']],
    o2: [['DISPATCH', 'Camp is broken. Get the beacon on the main seep before their hunting party comes back.']],
    party: [['{S}', 'Horns to the north. Their hunters are coming home, and they brought a Thornback.'], ['MULE', 'Bad day to come back from a hunt.']],
    win: [['ENGINEER', 'Drill is spudded in on the main seep. Gallow Wells is ours.'], ['DISPATCH', 'Somebody take those frames down before Kestrel sends a photographer.']],
    ambient: [['CHARLIE', 'There is something floating in that hole. I am not checking what.'], ['{S}', 'The ground hums here. Like it is breathing.'], ['DISPATCH', 'Kestrel sampled the crude from orbit. They are very interested.']],
  }),
  P: GW,
  map() {
    const holes = GW_HOLES;
    return { w: 1600, h: 2200, seed: 7302, treeN: 230, brushN: 50,
      clear: [[GW.DZ.x, GW.DZ.y, 250, 'soil'], [GW.CAMP.x, GW.CAMP.y, 260, 'camp'], [800, 1220, 470, 'small'], [GW.PEN.x, GW.PEN.y, 60, 'small']],
      trails: [[[800, 1930], [770, 1720], [800, 1560], [700, 1340], [700, 1160], [800, 960], [790, 820], [800, 700]], [[800, 420], [780, 240], [820, -20]], [[1000, 520], [1300, 470], [1620, 500]]],
      brushF: [[400, 1260, 46], [1220, 1130, 46], [560, 1700, 46], [1060, 1700, 44], [470, 780, 40], [1120, 760, 42], [1300, 1520, 40], [260, 1340, 40]],
      noTree: (x, y, r) => holes.some(([hx, hy, hr]) => hyp(x - hx, y - hy) < hr + r + 14),
      obst: [...holes.map(([x, y, r]) => [x, y, r * 0.92]), ...GW_TENTS.map(([x, y]) => [x, y, 16]), [GW.LANDER.x, GW.LANDER.y, 50]],
      block: [...GW_TENTS.map(([x, y]) => [x, y, 12]), [GW.LANDER.x, GW.LANDER.y, 40]],
      paint(g) {
        // the whole field is stained: crude sweats out of the ground between the holes
        for (let i = 0; i < 60; i++) { const rnd = mulberry32(900 + i), x = 200 + rnd() * 1200, y = 700 + rnd() * 900, r = 20 + rnd() * 50; g.fillStyle = 'rgba(16,14,10,.18)'; g.beginPath(); g.ellipse(x, y, r, r * 0.6, rnd() * 3, 0, TAU); g.fill(); }
        holes.forEach(([x, y, r, oil], i) => paintSinkhole(g, x, y, r, 7302 + i * 13, !!oil));
        GW_SEEPS.forEach(([x, y, r], i) => paintSeep(g, x, y, r, 31 + i));
        { const gr = g.createRadialGradient(GW.SEEP.x, GW.SEEP.y, 30, GW.SEEP.x, GW.SEEP.y, 110); gr.addColorStop(0, 'rgba(10,9,7,.8)'); gr.addColorStop(1, 'rgba(10,9,7,0)'); g.fillStyle = gr; g.beginPath(); g.arc(GW.SEEP.x, GW.SEEP.y, 110, 0, TAU); g.fill(); }
        paintSeep(g, GW.SEEP.x, GW.SEEP.y, 48, 7);
        // the camp: hide tents, drying frames, fires and the hunters' skull posts
        for (const [x, y, a] of GW_TENTS) paintHideTent(g, x, y, a, 1.25);
        for (const [x, y] of [[860, 700], [640, 690], [990, 690]]) prop(g, 'logs', x, y, { n: 2, len: 22, a: x * 0.01 });
        GW_RACKS.forEach(([x, y, a], i) => paintRack(g, x, y, a, i + 3));
        for (const [x, y] of [[790, 580], [700, 690], [960, 470]]) { drawFirePit(g, x, y, 9); g.strokeStyle = '#3d3020'; g.lineWidth = 2; g.beginPath(); g.moveTo(x - 14, y - 12); g.lineTo(x + 14, y - 12); g.stroke(); g.fillStyle = '#6a3a24'; for (let k = -10; k <= 10; k += 7) g.fillRect(x + k - 2, y - 11, 4, 6); }
        for (const [x, y, a] of [[800, 760, 0], [610, 780, 0.6], [1000, 780, -0.6], [820, 300, 3.1]]) paintSkullPost(g, x, y, a);
        g.fillStyle = '#2a2219'; for (let i = 0; i < 22; i++) { const a = i / 22 * TAU; g.beginPath(); g.arc(GW.PEN.x + Math.cos(a) * 46, GW.PEN.y + Math.sin(a) * 46, 2.6, 0, TAU); g.fill(); }
        drawLeanTo(g, 405, 1255, 0.4); drawLeanTo(g, 1215, 1135, -0.5);
        paintDZ(g, GW.DZ, GW.LANDER, 'DZ-21');
      } };
  },
  setup() {
    G.ms = { beacon: 0, contested: false, beaconOn: false, party: false, partyT: -1, blindSaid: false, def0: 1 };
    opsStart(GW.DZ);
    group('rim', { breakAt: 0.4, fleeTo: 'camp' }, [['spear', 760, 1600], ['spear', 820, 1620], ['archer', 790, 1580], ['spear', 850, 1590]]);
    group('blindW', { breakAt: 0.45, extra: { wary: true } }, [['archer', 400, 1240], ['archer', 425, 1270], ['archer', 380, 1280], ['spear', 440, 1235]]);
    group('blindE', { breakAt: 0.45, extra: { wary: true } }, [['archer', 1215, 1120], ['archer', 1240, 1150], ['spear', 1195, 1150], ['archer', 1250, 1110]]);
    const route = [[700, 1160], [800, 960], [900, 1160], [800, 1340]];
    group('stalk', { breakAt: 0.35, fleeTo: 'camp' }, [['spear', 700, 1160, { route, ri: 0, rdir: 1 }], ['spear', 690, 1140, { route, ri: 0, rdir: 1 }], ['spear', 712, 1180, { route, ri: 0, rdir: 1 }]]);
    // the camp's hunters keep to their fires: they fight anything that comes into the camp but will not chase far out of it
    const den = { x: GW.CAMP.x, y: GW.CAMP.y, r: 330 };
    const camp = [...[[760, 600], [840, 600], [700, 520], [900, 520], [780, 480], [650, 600], [950, 600], [820, 680], [740, 380]].map(([x, y]) => ['spear', x, y, { den }]), ...[[650, 470], [960, 420], [700, 680], [900, 700], [820, 360]].map(([x, y]) => ['archer', x, y, { den }]), ['beast', GW.PEN.x, GW.PEN.y, { den: { x: GW.PEN.x, y: GW.PEN.y, r: 260 } }]];
    group('camp', { breakAt: 0.38, drums: true, label: 'camp' }, camp);
    G.groups.party = { breakAt: 0.35, fleeTo: 'edge', label: 'hunting party', n0: 0, broken: false };
  },
  start() { for (const l of this.lines.start) sayLine(l, 2); },
  count() { let n = 0; for (const e of G.ents) if (isFoe(e) && (e.group === 'camp' || hyp(e.x - GW.CAMP.x, e.y - GW.CAMP.y) < 280)) n++; return n; },
  update(dt) {
    const ms = G.ms;
    if (!ms.blindSaid && G.ents.some(e => (e.group === 'blindW' || e.group === 'blindE') && e.alert && !e.dead)) { ms.blindSaid = true; sayKey('blind', {}, 2); }
    if (G.obj === 0 && anyUnitNear(GW.FAR, 140)) completeObj();
    if (G.obj === 1) { ms.def = this.count(); if (ms.def === 0) completeObj(); }
    if (G.obj === 2) {
      if (!ms.party && (ms.partyT -= dt) <= 0) this.spawnParty();
      if (beaconStep(ms, GW.SEEP, 55, dt, 30)) completeObj();
    }
    if (G.obj === 3) holdStep();
  },
  spawnParty() {
    const ms = G.ms; ms.party = true;
    const list = threatList(['spear', 'spear', 'spear', 'spear', 'spear', 'archer', 'archer', 'archer', 'beast']).filter(k => k === 'beast' || Math.random() < G.force + 0.25);
    edgeWave(list, 'party', [[640, -20], [1000, -20]], GW.SEEP, 1);
    sayKey('party', {}, 3); sfx('horn');
  },
  onObj(i) {
    if (i === 1) { sayKey('o1', {}, 2); G.ms.def0 = Math.max(1, this.count()); }
    if (i === 2) { sayKey('o2', {}, 2); G.ms.partyT = 9; }
    if (i === 3) holdBegin(GW.SEEP, { T: 85, hp: 1000, label: 'SEEP', waves: holdWaves(1, ['N', 'E', 'W']) });
  },
  onHit: holdHit,
  marker() {
    switch (G.obj) {
      case 0: return { x: GW.FAR.x, y: GW.FAR.y, r: 110, label: 'FAR SIDE OF THE FIELD' };
      case 1: return { x: GW.CAMP.x, y: GW.CAMP.y, r: 270, label: 'HUNTING CAMP' };
      case 2: return { x: GW.SEEP.x, y: GW.SEEP.y, r: 55, label: 'MAIN SEEP', prog: G.ms.beacon };
      case 3: return holdMarker();
    }
    return null;
  },
  sub() { const ms = G.ms; if (G.obj === 1) return { f: clamp((ms.def ?? 1) / ms.def0, 0, 1), txt: `${ms.def ?? '?'} in the camp` }; if (G.obj === 2) return beaconSub(ms); if (G.obj === 3) return holdSub(); return null; },
  fail: holdFail,
  drawExtra() { const t = G.t; for (let i = 0; i < 4; i++) { const k = (t * 0.6 + i * 0.25) % 1, a = i * 1.7; ctx.strokeStyle = `rgba(120,96,150,${0.35 * (1 - k)})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(GW.SEEP.x + Math.cos(a) * 18, GW.SEEP.y + Math.sin(a) * 10, 2 + k * 7, 0, TAU); ctx.stroke(); } },
  ledger(win) { return [['Claim grant', win ? CTX.site.grant : 0]]; },
  scout: () => [GW.FAR, GW.CAMP],
};

// ================= Saltmarsh Cut: a Jackal barge crew on a tidal channel =================
const SM = { DZ: { x: 900, y: 2010 }, LANDER: { x: 1030, y: 2080 }, SL: { x: 1185, y: 1110 }, BAR: { x: 610, y: 905 }, WHARF: { x: 960, y: 780 }, NC: { x: 1010, y: 560 }, BRIDGE: { x: 1185, y: 895 }, NORTH: { x: 1000, y: 700 } };
SM.CAMP = SM.NC; SM.FORD = SM.WHARF;
const SM_CUT = [[-40, 935], [300, 905], [610, 905], [900, 885], [1185, 895], [1500, 868], [1840, 900]];
const SM_ROAD = [[1185, 1300], [1185, 1080], [1185, 895], [1160, 720], [1100, 590], [1090, 330], [1110, -40]];
const SM_TANKS = [[830, 610], [1140, 470], [1250, 650]];
const SM_SHACKS = [[880, 500, 56, 36, 0.1], [1000, 420, 60, 34, -0.05], [1230, 540, 46, 34, 1.4], [800, 700, 44, 30, 0.2], [1270, 760, 48, 32, -0.2]];
const SM_POOLS = [[420, 1400, 90, 40], [1350, 1500, 110, 46], [640, 1700, 70, 30], [260, 1120, 80, 36], [1500, 1180, 70, 32], [1120, 1700, 60, 26], [780, 1300, 50, 22], [180, 1620, 70, 34], [1650, 1380, 60, 30], [960, 1210, 44, 20], [520, 1050, 46, 22], [1380, 1050, 52, 24], [300, 1840, 60, 26], [1500, 1820, 64, 28], [860, 1560, 40, 18]];
const smMarsh = (x, y) => y > 990 && y < 1880 && hyp(x - SM.DZ.x, y - SM.DZ.y) > 230;
// a Jackal skiff: a dented alloy boat with an outboard, the gunman sits in it
function drawSkiff(n) {
  ctx.save(); ctx.rotate(n.face || 0);
  ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(3, 3, 20, 7.5, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#5c625e'; ctx.beginPath(); ctx.moveTo(19, 0); ctx.quadraticCurveTo(10, -8, -14, -7.5); ctx.lineTo(-15, 7.5); ctx.quadraticCurveTo(10, 8, 19, 0); ctx.fill();
  ctx.fillStyle = '#3c413e'; ctx.beginPath(); ctx.moveTo(15, 0); ctx.quadraticCurveTo(8, -5.5, -12, -5.2); ctx.lineTo(-12, 5.2); ctx.quadraticCurveTo(8, 5.5, 15, 0); ctx.fill();
  ctx.fillStyle = '#2a2c29'; ctx.fillRect(-19, -3, 6, 6); ctx.fillStyle = '#7a2a20'; ctx.fillRect(-18, -2, 3, 4);
  ctx.strokeStyle = 'rgba(200,210,200,.25)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-22, -4); ctx.lineTo(-30, -7); ctx.moveTo(-22, 4); ctx.lineTo(-30, 7); ctx.stroke();
  ctx.restore();
}
// the dredge barge: a long rusty hull with a pump house, a sand hopper and the dredge ladder down into the water
function paintBarge(g, x, y, a) {
  const s0 = ctx; ctx = g;
  g.save(); g.translate(x, y); g.rotate(a);
  g.fillStyle = 'rgba(0,0,0,.35)'; rrect(g, -88, -24, 186, 58, 10); g.fill();
  g.fillStyle = '#4b3a2c'; rrect(g, -92, -28, 184, 56, 10); g.fill();
  g.fillStyle = '#5c4a38'; rrect(g, -86, -22, 172, 44, 6); g.fill();
  g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 1; for (let k = -80; k < 86; k += 12) { g.beginPath(); g.moveTo(k, -22); g.lineTo(k, 22); g.stroke(); }
  g.fillStyle = 'rgba(140,60,30,.35)'; for (const [px, py, r] of [[-60, 12, 9], [30, -14, 7], [70, 10, 6], [-20, -16, 6]]) { g.beginPath(); g.ellipse(px, py, r, r * 0.6, 0.4, 0, TAU); g.fill(); }
  // sand hopper: a bin heaped with black sand
  g.fillStyle = '#3a3b36'; g.fillRect(-70, -16, 54, 32); g.fillStyle = '#26251f'; g.beginPath(); g.ellipse(-43, 0, 22, 12, 0, 0, TAU); g.fill(); g.fillStyle = '#383630'; for (let i = 0; i < 12; i++) g.fillRect(-60 + (i * 7) % 36, -8 + (i * 5) % 16, 2, 2);
  // pump house with a stolen Kestrel pump
  g.fillStyle = '#55574f'; g.fillRect(4, -18, 40, 36); g.fillStyle = '#3f413b'; g.fillRect(4, -18, 40, 7);
  g.fillStyle = '#8fb4c4'; g.fillRect(10, 4, 28, 7); g.fillStyle = '#1f2b31'; g.font = '6px "Saira Stencil One", Impact, sans-serif'; g.textAlign = 'center'; g.fillText('KESTREL', 24, 10);
  // the dredge ladder: a boom down into the channel
  g.fillStyle = '#2b2c28'; g.fillRect(84, -6, 46, 12); g.strokeStyle = '#6a6c63'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(84, -6); for (let k = 88; k < 130; k += 8) { g.lineTo(k, 6); g.lineTo(k + 4, -6); } g.stroke();
  g.fillStyle = 'rgba(150,170,160,.14)'; g.beginPath(); g.ellipse(134, 0, 16, 10, 0, 0, TAU); g.fill();
  g.restore();
  ctx = s0;
}
// a black-sand bar in the water: wet dark edges, drier sand on top, glints of heavy mineral, ripples round it
function paintSandBar(g, x, y, rx, ry, seed) {
  const rnd = mulberry32(seed), pts = [];
  for (let i = 0; i < 28; i++) { const a = i / 28 * TAU, k = 1 + (rnd() - 0.5) * 0.22 + Math.sin(a * 2 + 1) * 0.08; pts.push([x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k]); }
  const poly = (sc, dx, dy) => { g.beginPath(); pts.forEach(([px, py], i) => { const X = x + (px - x) * sc + dx, Y = y + (py - y) * sc + dy; i ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.closePath(); };
  g.strokeStyle = 'rgba(150,170,160,.12)'; g.lineWidth = 1.2; for (const sc of [1.18, 1.32]) { poly(sc, 0, 0); g.stroke(); }
  g.fillStyle = '#26251f'; poly(1.04, 0, 2); g.fill();
  const gr = g.createRadialGradient(x - rx * 0.2, y - ry * 0.3, 4, x, y, rx); gr.addColorStop(0, '#47453d'); gr.addColorStop(0.7, '#36342e'); gr.addColorStop(1, '#2a2924');
  g.fillStyle = gr; poly(0.94, 0, 0); g.fill();
  for (let i = 0; i < 160; i++) { const a = rnd() * TAU, d = Math.sqrt(rnd()) * 0.85; g.fillStyle = rnd() < 0.18 ? 'rgba(200,205,195,.35)' : rnd() < 0.5 ? '#2a2924' : '#4c4a42'; g.fillRect(x + Math.cos(a) * d * rx, y + Math.sin(a) * d * ry, 1.6, 1.6); }
  g.strokeStyle = 'rgba(20,18,15,.5)'; g.lineWidth = 1; for (let i = 0; i < 9; i++) { const sx = x - rx * 0.7 + rnd() * rx * 1.4, sy = y - ry * 0.4 + rnd() * ry * 0.8; g.beginPath(); g.moveTo(sx, sy); g.quadraticCurveTo(sx + 10, sy - 3, sx + 22, sy + 1); g.stroke(); }
  for (const [dx, dy] of [[-rx * 0.8, -ry * 0.2], [rx * 0.85, ry * 0.1]]) { g.fillStyle = '#5a4630'; g.fillRect(x + dx - 2, y + dy - 2, 4, 4); g.fillStyle = '#c87430'; g.beginPath(); g.arc(x + dx, y + dy - 5, 3, 0, TAU); g.fill(); }
}
// a plank wharf along a bank, on pilings
function paintWharf(g, x0, x1, y, d) {
  g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x0 + 5, y + 6, x1 - x0, d);
  g.fillStyle = '#4f4231'; g.fillRect(x0, y, x1 - x0, d);
  g.strokeStyle = 'rgba(30,22,14,.7)'; g.lineWidth = 1; for (let k = x0; k < x1; k += 6) { g.beginPath(); g.moveTo(k, y); g.lineTo(k, y + d); g.stroke(); }
  g.fillStyle = '#2e2416'; for (let k = x0 + 8; k < x1; k += 32) { g.beginPath(); g.arc(k, y + d, 3.2, 0, TAU); g.fill(); g.beginPath(); g.arc(k, y, 3, 0, TAU); g.fill(); }
}
MISSIONS.saltmarsh = {
  id: 'saltmarsh', type: 'Raid',
  title: () => 'Claim Saltmarsh Cut',
  lede: () => 'A Jackal barge crew is dredging black sand out of a tidal cut on the west marsh, with pumps they stole from Kestrel. They hold a landing at the south end of their pontoon bridge and a barge camp on the far bank. Take the landing, get across, burn their fuel so the barge never runs again, and plant our beacon on the sand bar in the cut. They carry rifles, and they have boats.',
  objectives: () => ['Take the south landing', 'Get across the cut', 'Burn the barge camp\'s fuel tanks', 'Plant the claim beacon on the sand bar', 'Hold the bar while our dredge comes in'],
  vars: () => ({ SITE: 'Saltmarsh Cut' }),
  lines: siteLines({
    start: [['DISPATCH', 'Saltmarsh Cut. Jackal barge crew, maybe thirty guns. Landing on this side, barge camp on the far bank, a pontoon bridge between.'], ['{S}', 'Marsh all the way up. Every step is a puddle.'], ['MULE', 'Good thing I like mud.']],
    o1: [['{S}', 'Landing is ours. The bridge is still floating.'], ['DISPATCH', 'Get across. The bar is shallow enough to wade if the bridge gets hot.']],
    o2: [['{S}', 'On the far bank. Fuel tanks behind the shacks, three of them.'], ['DISPATCH', 'Burn them. Shoot them or plant a charge. Without fuel that barge is a raft.']],
    tankDown: [['{S}', 'Tank is up! That is a lot of fire.'], ['MULE', 'One less pump running.']],
    planted: [['{S}', 'Charge set. Get clear!']],
    o3: [['DISPATCH', 'Their fuel is gone. Get a squad onto the sand bar and plant the beacon.']],
    truck: [['{S}', 'Truck on the north track. More of them!'], ['DISPATCH', 'Jackal reinforcements coming down from the north.']],
    canoes: [['{S}', 'Boats! Skiffs coming up the cut from both ends!'], ['MULE', 'They brought boats to a walker fight.']],
    win: [['ENGINEER', 'Our dredge is in the water and their barge is scrap. Saltmarsh Cut is ours.'], ['DISPATCH', 'Kestrel wants their pumps back. Kestrel can ask nicely.']],
    ambient: [['{S}', 'Something keeps bumping my boots. I hope it is a log.'], ['CHARLIE', 'Smells like a fish market caught fire.'], ['DISPATCH', 'Tide is coming in. The cut gets deeper by the hour.']],
  }),
  P: SM,
  map() {
    return { w: 1800, h: 2200, seed: 3317, treeN: 150, brushN: 80,
      noTree: (x, y, r) => (smMarsh(x, y) && ((x * 7 + y * 3) | 0) % 97 > 20) || SM_POOLS.some(([px, py, rx, ry]) => hyp((x - px) / (rx + r), (y - py) / (ry + r)) < 1.1),
      clear: [[SM.DZ.x, SM.DZ.y, 250, 'soil'], [SM.SL.x, SM.SL.y, 150, 'camp'], [SM.NC.x, SM.NC.y, 300, 'camp'], [700, 1350, 380, 'small'], [1250, 1450, 280, 'small']],
      roads: [{ pts: SM_ROAD, w: 34 }],
      trails: [[[900, 1930], [980, 1700], [1100, 1460], [1185, 1300]], [[900, 1930], [760, 1600], [640, 1260], [615, 1000]]],
      streams: [{ pts: SM_CUT, w: 170, fords: [], bridges: [[SM.BRIDGE.x, SM.BRIDGE.y]] }],
      brushF: [[700, 1350, 60], [520, 1150, 50], [860, 1180, 46], [1420, 1180, 50], [300, 1300, 50], [1500, 1600, 46], [420, 1650, 48], [980, 1460, 44], [380, 1000, 44], [1500, 1000, 44], [700, 760, 40], [1400, 760, 40]],
      obst: [...SM_SHACKS.map(([x, y, w]) => [x, y, w * 0.45]), [SM.LANDER.x, SM.LANDER.y, 50]],
      block: [...SM_SHACKS.map(([x, y, w]) => [x, y, w * 0.4]), [SM.LANDER.x, SM.LANDER.y, 40]],
      covers: [[1130, 1040], [1240, 1040], [650, 820], [1180, 760], [930, 650]].map(([x, y]) => ({ x, y, r: 26 })),
      paint(g) {
        const s0 = ctx; ctx = g;
        // the marsh: a wet olive cast over the south half, standing pools and reed tufts
        { const gr = g.createLinearGradient(0, 960, 0, 1900); gr.addColorStop(0, 'rgba(60,66,40,0)'); gr.addColorStop(0.12, 'rgba(60,66,40,.35)'); gr.addColorStop(0.85, 'rgba(60,66,40,.3)'); gr.addColorStop(1, 'rgba(60,66,40,0)'); g.fillStyle = gr; g.fillRect(0, 960, 1800, 940); }
        for (const [x, y, rx, ry] of SM_POOLS) { g.fillStyle = 'rgba(44,41,31,.8)'; g.beginPath(); g.ellipse(x, y, rx + 10, ry + 8, 0.1, 0, TAU); g.fill(); g.fillStyle = '#1c2524'; g.beginPath(); g.ellipse(x, y, rx, ry, 0.1, 0, TAU); g.fill(); g.fillStyle = 'rgba(150,170,160,.08)'; g.beginPath(); g.ellipse(x - rx * 0.3, y - ry * 0.3, rx * 0.4, ry * 0.15, 0.1, 0, TAU); g.fill(); }
        const rnd = mulberry32(3317); g.lineWidth = 1.2;
        for (let i = 0; i < 2600; i++) { const x = rnd() * 1800, y = 980 + rnd() * 900; if (!smMarsh(x, y)) continue; g.strokeStyle = rnd() < 0.5 ? 'rgba(118,122,70,.55)' : 'rgba(80,88,52,.6)'; g.lineWidth = 1 + rnd(); const L = 6 + rnd() * 8; for (let k = 0; k < 4; k++) { const a = -Math.PI / 2 + (rnd() - 0.5) * 1.1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L); g.stroke(); } }
        // the bar: black sand heaped in the cut
        paintSandBar(g, SM.BAR.x, SM.BAR.y, 140, 44, 3317);
        // the far bank: wharf, barge, shacks, containers, a crane
        paintWharf(g, 860, 1080, 790, 34);
        paintBarge(g, 960, 870, -0.04);
        SM_SHACKS.forEach(([x, y, w, h, a], i) => shackAt(g, x, y, w, h, a, 41 + i * 7));
        prop(g, 'container', 1110, 620, { a: 0.3, col: '#3f5a5a' }); prop(g, 'container', 1138, 636, { a: 0.28, col: '#7a3a2a' }); prop(g, 'container', 900, 380, { a: 1.5, col: '#5a5c55' });
        for (const [x, y, a, len] of [[1130, 1040, 0.1, 64], [1240, 1040, -0.1, 64], [650, 820, 0.2, 56], [1180, 760, -0.3, 56], [930, 650, 0.05, 60]]) junkWall(g, x, y, a, len, (x * 5 + y) | 0);
        for (const [x, y] of [[880, 720], [892, 732], [1050, 720], [1210, 1150], [1222, 1162], [700, 600], [712, 612]]) prop(g, 'drum', x, y);
        for (const [x, y] of [[960, 700], [972, 712], [1290, 580]]) prop(g, 'crate', x, y);
        for (const [x, y] of [[1000, 740], [1100, 760]]) prop(g, 'gen', x, y);
        g.strokeStyle = '#2b2c28'; g.lineWidth = 4; g.beginPath(); SM_TANKS.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke();
        g.lineWidth = 3; g.setLineDash([10, 4]); g.beginPath(); g.moveTo(SM_TANKS[0][0], SM_TANKS[0][1]); g.quadraticCurveTo(900, 760, 960, 820); g.stroke(); g.setLineDash([]);
        jackalFlag(g, 1180, 1060); jackalFlag(g, 1010, 600); jackalFlag(g, 640, 800);
        for (const [x, y] of [[1150, 1060], [900, 560], [1180, 640], [700, 780]]) prop(g, 'flood', x, y);
        watchTower(g, 1290, 1120);
        prop(g, 'jeep', 1240, 1180, { a: 1.9 }); prop(g, 'truck', 1060, 380, { a: 1.6, tk: 'flat' });
        ctx = s0;
        paintDZ(g, SM.DZ, SM.LANDER, 'DZ-22');
      } };
  },
  setup() {
    G.foe = 'jackals';
    G.ms = { beacon: 0, contested: false, beaconOn: false, tanks: [], left: SM_TANKS.length, truck: false, truckT: -1, def0: 1 };
    opsStart(SM.DZ);
    for (const [x, y] of SM_TANKS) { const e = add({ team: 'n', kind: 'jtank', fixed: true, x, y, r: 24, hp: 650, maxHp: 650, armor: ARMOR.jtank, sight: 0, group: 'tanks', charge: 0, plant: 0 }); obstacles.push({ x, y, r: 24, tankE: e }); blockers.push({ x, y, r: 20, ref: e, team: 'n' }); G.ms.tanks.push(e); }
    group('landing', { breakAt: 0.35, fleeTo: 'camp', label: 'landing crew' }, [['outlaw', 1150, 1090], ['outlaw', 1220, 1090], ['outlaw', 1180, 1140], ['gunner', 1290, 1120, { perch: true, stay: true }], ['gunner', 1130, 1060], ['gunner', 1245, 1065], ['outlaw', 1240, 1030], ['outlaw', 1100, 1120]]);
    group('reeds', { breakAt: 0.4, extra: { wary: true } }, [['outlaw', 690, 1340], ['outlaw', 720, 1370], ['outlaw', 660, 1370]]);
    group('bar', { breakAt: 0.4, fleeTo: 'camp' }, [['outlaw', 600, 860], ['outlaw', 640, 850], ['gunner', 660, 820], ['outlaw', 570, 830]]);
    group('wharf', { breakAt: 0.35, fleeTo: 'camp' }, [['outlaw', 900, 770], ['outlaw', 980, 760], ['gunner', 1040, 770], ['outlaw', 1060, 740]]);
    group('camp', { breakAt: 0.3, label: 'barge crew' }, [...[[880, 560], [1000, 480], [1080, 560], [960, 620], [1180, 520], [820, 650], [1240, 700], [1050, 420], [930, 460], [780, 560], [1130, 690], [1300, 620]].map(([x, y]) => ['outlaw', x, y]), ...[[1000, 560], [860, 470], [1200, 600], [940, 700]].map(([x, y]) => ['gunner', x, y])]);
    G.groups.reinf = { breakAt: 0.3, fleeTo: 'edge', label: 'trucks', n0: 0, broken: false };
    G.groups.riders = { breakAt: 0.3, fleeTo: 'edge', label: 'riders', n0: 0, broken: false };
  },
  start() { for (const l of this.lines.start) sayLine(l, 2); },
  left(gid) { return G.ents.filter(e => e.team === 'n' && !e.dead && !e.flee && !e.perch && e.group === gid).length; },
  update(dt) {
    const ms = G.ms;
    // the reinforcement truck comes down the north track and stops at the camp to drop its men
    if (ms.truckPath) for (const e of G.ents) if (e.kind === 'jtruck' && !e.dead) {
      if (!e.path) { e.path = ms.truckPath.slice(); e.wi = 0; e.speed = 26; e.a = Math.PI / 2; e.men = 4; }
      const end = e.path[e.path.length - 1];
      if (!e.stopT && hyp(e.x - end[0], e.y - end[1]) < 34) { e.stopT = 1e9; if (!e.dropped) { e.dropped = true; for (let i = 0; i < e.men; i++) spawnNative('outlaw', e.x + rr(-24, 24), e.y + 24 + rr(-8, 8), 'riders', { alert: true, last: { x: SM.BAR.x, y: SM.BAR.y }, face: Math.PI / 2 }); G.groups.riders.n0 += e.men; } }
    }
    for (const t of ms.tanks) {
      if (t.dead) continue;
      if (t.charge > 0) { t.charge -= dt; if (t.charge <= 0) kill(t); continue; }
      const near = G.ents.some(e => PLANTERS.includes(e.kind) && !e.dead && !e.downed && hyp(e.x - t.x, e.y - t.y) < t.r + 22);
      t.plant = near ? t.plant + dt : Math.max(0, t.plant - dt * 0.5);
      if (t.plant >= 5) { t.charge = 4; sayKey('planted', {}, 2); sfx('clank', 0.8, t.x, t.y); }
    }
    if (G.obj === 0 && this.left('landing') === 0 && anyUnitNear(SM.SL, 260)) completeObj();
    if (G.obj === 1 && G.ents.some(e => UNIT_KINDS.includes(e.kind) && !e.dead && e.y < 800)) completeObj();
    if (G.obj === 2 && ms.left === 0) completeObj();
    if (G.obj === 3) {
      if (!ms.truck && (ms.truckT -= dt) <= 0) this.sendTruck();
      if (beaconStep(ms, SM.BAR, 55, dt, 30)) completeObj();
    }
    if (G.obj === 4) holdStep();
  },
  sendTruck() {
    const ms = G.ms; ms.truck = true;
    const path = [[1100, 200], [1090, 400], [1100, 590]];
    G.spawnQ.push({ at: G.t + 0.5, kind: 'jtruck', gid: 'reinf', x: 1110, y: -30, tx: 1100, ty: 590 });
    // the truck itself is spawned by the queue as a plain native; give it its road as soon as it appears
    ms.truckPath = path;
    edgeWave(threatList(['outlaw', 'outlaw', 'outlaw', 'gunner', 'outlaw']), 'reinf', [[1060, -20], [1160, -20]], SM.BAR, 3);
    sayKey('truck', {}, 3); sfx('horn');
  },
  onTankDown() { const ms = G.ms; ms.left = ms.tanks.filter(t => !t.dead).length; sayKey('tankDown', {}, 1); },
  launchCanoes(gid) {
    if (!G.groups[gid]) G.groups[gid] = { breakAt: 0.3, fleeTo: 'edge', label: 'skiffs', n0: 0, broken: false };
    const W = [[-20, 935], [200, 912], [400, 905], [520, 905]], E = [[1820, 900], [1600, 875], [1400, 872], [1000, 884], [760, 900]];
    const want = Math.max(3, Math.round(6 * G.threat * G.force));
    for (let i = 0; i < want; i++) { const route = i % 2 ? E : W, p = route[0]; spawnNative(i % 3 === 2 ? 'gunner' : 'outlaw', p[0] - (i % 2 ? -1 : 1) * i * 14, p[1] + rr(-10, 10), gid, { canoe: true, route, ri: 1, rdir: 1, routeEnd: { x: SM.BAR.x, y: SM.BAR.y } }); }
    G.groups[gid].n0 = want;
  },
  onObj(i) {
    if (i === 1) sayKey('o1', {}, 2);
    if (i === 2) sayKey('o2', {}, 2);
    if (i === 3) { sayKey('o3', {}, 2); G.ms.truckT = 8; }
    if (i === 4) holdBegin(SM.BAR, { T: 90, hp: 1000, label: 'SAND BAR', waves: [{ at: 8, s: 7, a: 3, dirs: ['N'] }, { at: 36, canoes: true }, { at: 64, s: 10, a: 5, b: 1, dirs: ['N', 'E', 'W'] }] });
  },
  onHit: holdHit,
  drawExtra() {
    const ms = G.ms;
    for (const t of ms.tanks) if (!t.dead) { ctx.save(); ctx.translate(t.x, t.y); drawJTank(t, false); ctx.restore(); if (t.hp < t.maxHp) bar(t.x, t.y - 34, 44, t.hp / t.maxHp, '#d9574c'); if (t.plant > 0 && t.charge <= 0) bar(t.x, t.y + 32, 44, t.plant / 5, '#dcb24e'); }
  },
  marker() {
    const ms = G.ms;
    switch (G.obj) {
      case 0: return { x: SM.SL.x, y: SM.SL.y, r: 130, label: 'SOUTH LANDING' };
      case 1: return { x: SM.WHARF.x, y: SM.WHARF.y - 20, r: 90, label: 'FAR BANK' };
      case 2: { let best = null, bd = 1e9; const f = G.mech && !G.mech.dead ? G.mech : nearestFriend(SM.NC) || SM.NC; for (const t of ms.tanks) if (!t.dead) { const d = hyp(t.x - f.x, t.y - f.y); if (d < bd) { bd = d; best = t; } } return best ? { x: best.x, y: best.y, r: 40, label: 'FUEL TANK', prog: best.plant / 5 } : null; }
      case 3: return { x: SM.BAR.x, y: SM.BAR.y, r: 55, label: 'SAND BAR', prog: ms.beacon };
      case 4: return holdMarker();
    }
    return null;
  },
  sub() {
    const ms = G.ms;
    if (G.obj === 0) return { f: 0, txt: `${this.left('landing')} at the landing` };
    if (G.obj === 2) return { f: (SM_TANKS.length - ms.left) / SM_TANKS.length, txt: `${SM_TANKS.length - ms.left} of ${SM_TANKS.length} tanks burned` };
    if (G.obj === 3) return beaconSub(ms);
    if (G.obj === 4) return holdSub();
    return null;
  },
  fail: holdFail,
  ledger(win) { return [['Claim grant', win ? CTX.site.grant : 0], ['Bounty', G.kills * 500]]; },
  scout: () => [SM.SL, SM.NC],
};

// ================= Cinder Ridge: Jackals dug into an old Kestrel open cut =================
const CR = { DZ: { x: 800, y: 2210 }, LANDER: { x: 930, y: 2280 }, GATE: { x: 870, y: 1330 }, CRUSH: { x: 1130, y: 980 }, PIT: { x: 740, y: 640 }, SEAM: { x: 720, y: 600 }, RIM: { x: 760, y: 1000 } };
CR.CAMP = CR.PIT; CR.FORD = CR.GATE;
const CR_ROAD = [[800, 2140], [690, 1950], [930, 1760], [700, 1560], [880, 1360], [820, 1180], [900, 1000], [1050, 880]];
const CR_NROAD = [[600, 420], [520, 220], [560, -40]];
const CR_BENCH = [[360, 270], [290, 210], [220, 154], [150, 100]];
const CR_COVERS = [[620, 820], [880, 800], [520, 700], [960, 640], [640, 460], [860, 450], [470, 560], [1000, 520]];
// a burnt tree from above: what is left of the canopy is black and patchy, bare branch ends poke out of it
function drawBurntTree(g, t) {
  const rnd = mulberry32(t.s + 3);
  if (rnd() < 0.16) return false;   // a few survived and came back green
  g.fillStyle = 'rgba(0,0,0,.38)'; g.beginPath(); g.ellipse(t.x + 8, t.y + 10, t.r * 0.95, t.r * 0.85, 0, 0, TAU); g.fill();
  g.lineCap = 'round'; g.strokeStyle = '#1e1c18';
  for (let i = 0; i < 6; i++) { const a = rnd() * TAU, L = t.r * (0.9 + rnd() * 0.35); g.lineWidth = 1.6 + rnd() * 1.2; g.beginPath(); g.moveTo(t.x + Math.cos(a) * t.r * 0.4, t.y + Math.sin(a) * t.r * 0.4); g.lineTo(t.x + Math.cos(a + 0.15) * L, t.y + Math.sin(a + 0.15) * L); g.stroke(); }
  g.lineCap = 'butt';
  const pal = ['#22211d', '#2a2824', '#34312b'];
  g.globalAlpha = 0.9; g.fillStyle = pal[0]; g.beginPath(); g.arc(t.x, t.y, t.r * 0.82, 0, TAU); g.fill();
  const n = 6 + (rnd() * 4 | 0);
  for (let i = 0; i < n; i++) { const a = i / n * TAU + rnd() * 0.5, d = t.r * (0.35 + rnd() * 0.3), r2 = t.r * (0.3 + rnd() * 0.2); g.fillStyle = pal[1]; g.beginPath(); g.arc(t.x + Math.cos(a) * d, t.y + Math.sin(a) * d, r2, 0, TAU); g.fill(); }
  for (let i = 0; i < n; i++) { const a = rnd() * TAU, d = t.r * rnd() * 0.5; g.fillStyle = pal[2]; g.beginPath(); g.arc(t.x + Math.cos(a) * d - t.r * 0.15, t.y + Math.sin(a) * d - t.r * 0.15, t.r * (0.1 + rnd() * 0.1), 0, TAU); g.fill(); }
  // holes burnt through: the ash below shows
  for (let i = 0; i < 4; i++) { const a = rnd() * TAU, d = t.r * (0.2 + rnd() * 0.5); g.fillStyle = 'rgba(70,66,58,.55)'; g.beginPath(); g.arc(t.x + Math.cos(a) * d, t.y + Math.sin(a) * d, t.r * (0.08 + rnd() * 0.1), 0, TAU); g.fill(); }
  g.globalAlpha = 1;
  if (rnd() < 0.12) { g.fillStyle = 'rgba(210,100,40,.4)'; g.beginPath(); g.arc(t.x + (rnd() - 0.5) * t.r, t.y + (rnd() - 0.5) * t.r, 1.8, 0, TAU); g.fill(); }
  return true;
}
// a heap of crushed kythite ore
function paintOreHeap(g, x, y, r, seed) {
  const rnd = mulberry32(seed + 11);
  g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.ellipse(x + 6, y + 8, r, r * 0.75, 0, 0, TAU); g.fill();
  const gr = g.createRadialGradient(x - r * 0.3, y - r * 0.3, 2, x, y, r); gr.addColorStop(0, '#5d566a'); gr.addColorStop(1, '#2f2c33');
  g.fillStyle = gr; g.beginPath(); g.ellipse(x, y, r, r * 0.75, 0, 0, TAU); g.fill();
  for (let i = 0; i < r * 1.5; i++) { const a = rnd() * TAU, d = Math.sqrt(rnd()) * r * 0.9; g.fillStyle = rnd() < 0.5 ? '#6d6580' : '#26242a'; g.fillRect(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.75, 2, 2); }
}
// the crusher: a steel frame over a grizzly, a conveyor out to the stockpile
function paintCrusher(g, x, y) {
  g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(x - 40 + 7, y - 34 + 9, 84, 72);
  g.fillStyle = '#3a3b36'; g.fillRect(x - 44, y - 38, 88, 76);
  g.fillStyle = '#4c4e47'; g.fillRect(x - 38, y - 32, 76, 64);
  g.fillStyle = '#1e1f1c'; g.fillRect(x - 22, y - 20, 44, 34); g.strokeStyle = '#6a6c63'; g.lineWidth = 2; for (let k = -18; k <= 18; k += 6) { g.beginPath(); g.moveTo(x + k, y - 20); g.lineTo(x + k, y + 14); g.stroke(); }
  g.fillStyle = 'rgba(140,60,30,.4)'; g.fillRect(x - 38, y + 22, 76, 6); hazard(g, x - 38, y - 36, 76, 5);
  conveyor(g, x + 38, y + 10, x + 160, y + 80); paintOreHeap(g, x + 180, y + 96, 34, 5);
  g.fillStyle = 'rgba(220,178,78,.4)'; g.font = '12px "Saira Stencil One", Impact, sans-serif'; g.textAlign = 'center'; g.fillText('KESTREL CUT 4', x, y + 54);
}
MISSIONS.cinder = {
  id: 'cinder', type: 'Raid',
  title: () => 'Take Cinder Ridge',
  lede: () => 'Kestrel cut kythite out of this ridge until the fire. They pulled out, and a Jackal crew moved into the open cut: a roadblock on the haul road, a gunner up the crusher tower, sandbag lines on every bench and a Rook on the pit floor. Push them off the ridge and plant the claim on the seam at the bottom of the cut.',
  objectives: () => ['Break the roadblock on the haul road', 'Take the crusher', 'Clear the benches and the Rook', 'Plant the claim beacon on the seam', 'Hold the cut while the crew digs in'],
  vars: () => ({ SITE: 'Cinder Ridge' }),
  lines: siteLines({
    start: [['DISPATCH', 'Cinder Ridge. Old Kestrel cut, burnt out last dry season. Jackals took it. Roadblock, crusher, benches, and a Rook in the pit.'], ['{S}', 'Ash up to the ankles. Every step kicks up a cloud.'], ['MULE', 'Nothing to hide behind but dead trees. Lovely.']],
    o1: [['{S}', 'Roadblock is down. The haul road is open to the crusher.'], ['DISPATCH', 'Gunner on the crusher tower. Take him off it.']],
    o2: [['{S}', 'Crusher is ours. I can see down into the cut. Sandbags on every bench.'], ['MULE', 'And a Rook on the floor. I see it.']],
    rookOut: [['{S}', 'The Rook is moving! It is coming up the benches!'], ['DISPATCH', 'Rockets and grenades stun it. Hit it hard.']],
    rookDown: [['MULE', 'Rook is down. That is a lot of scrap for one pit.']],
    o3: [['DISPATCH', 'The cut is clear. Get a squad down to the seam and plant the beacon.']],
    truck: [['{S}', 'Trucks on the north track! They are bringing friends.'], ['DISPATCH', 'Jackal trucks coming down from the north. Keep that beacon live.']],
    win: [['ENGINEER', 'Excavator is walking down the ramp. Cinder Ridge is ours again. Well, ours now.'], ['DISPATCH', 'Kestrel is going to see their old sign on our cut. Leave it up.']],
    ambient: [['{S}', 'Ash in my teeth. Ash in my rifle.'], ['CHARLIE', 'Who burns down a jungle this wet?'], ['DISPATCH', 'Kestrel mapped a lot more seam under that floor than they ever dug.']],
  }),
  P: CR,
  map() {
    return { w: 1600, h: 2400, seed: 8803, treeN: 170, brushN: 18, burnt: true,
      clear: [[CR.DZ.x, CR.DZ.y, 250, 'soil'], [CR.PIT.x, CR.PIT.y, 430, 'quarry'], [CR.CRUSH.x + 60, CR.CRUSH.y + 40, 200, 'quarry'], [CR.GATE.x, CR.GATE.y, 120, 'small']],
      roads: [{ pts: CR_ROAD, w: 40 }, { pts: CR_NROAD, w: 32 }],
      brushF: [[400, 1500, 40], [1200, 1600, 40], [500, 1150, 36], [1250, 1250, 36], [300, 900, 34], [1300, 700, 34]],
      obst: [[CR.CRUSH.x, CR.CRUSH.y, 42], [CR.CRUSH.x + 180, CR.CRUSH.y + 96, 30], [CR.LANDER.x, CR.LANDER.y, 50], [470, 380, 30], [1040, 380, 34], [360, 820, 26]],
      block: [[CR.CRUSH.x, CR.CRUSH.y, 38], [CR.LANDER.x, CR.LANDER.y, 40], [470, 380, 26], [1040, 380, 30]],
      covers: CR_COVERS.map(([x, y]) => ({ x, y, r: 26 })),
      paint(g) {
        const s0 = ctx; ctx = g;
        // ash over everything, darker where the fire was hottest
        g.fillStyle = 'rgba(62,59,52,.5)'; g.fillRect(0, 0, 1600, 2400);
        const rnd = mulberry32(8803);
        for (let i = 0; i < 700; i++) { const x = rnd() * 1600, y = rnd() * 2400, r = 14 + rnd() * 50; g.fillStyle = rnd() < 0.6 ? 'rgba(80,77,70,.1)' : 'rgba(12,11,10,.12)'; g.beginPath(); g.ellipse(x, y, r, r * (0.5 + rnd() * 0.4), rnd() * 3, 0, TAU); g.fill(); }
        // the haul road and the north track, re-laid over the ash
        for (const [pts, w] of [[CR_ROAD, 40], [CR_NROAD, 32]]) { pathSmooth(g, pts); g.strokeStyle = 'rgba(60,52,38,.45)'; g.lineWidth = w + 16; g.stroke(); g.strokeStyle = 'rgba(78,70,54,.95)'; g.lineWidth = w; g.stroke(); g.strokeStyle = 'rgba(40,34,26,.5)'; g.lineWidth = Math.max(3, w * 0.12); for (const off of [-0.28, 0.28]) { g.save(); g.translate(off * w * 0.7, 0); pathSmooth(g, pts); g.stroke(); g.restore(); } }
        for (let i = 0; i < 70; i++) { const x = rnd() * 1600, y = 900 + rnd() * 1300, a = rnd() * TAU, L = 18 + rnd() * 26; g.strokeStyle = '#1f1d19'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L); g.stroke(); g.strokeStyle = 'rgba(160,150,130,.15)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L); g.stroke(); g.lineCap = 'butt'; }
        // the cut: four benches stepping down to the floor, the seam showing on the floor
        const benchPts = (rx, ry, seed) => { const r2 = mulberry32(seed), out = []; for (let k = 0; k < 90; k++) { const a = k / 90 * TAU, j = 1 + (r2() - 0.5) * 0.025 + Math.sin(a * 3 + seed) * 0.035 + Math.sin(a * 7 + seed * 2) * 0.015; out.push([CR.PIT.x + Math.cos(a) * rx * j, CR.PIT.y + Math.sin(a) * ry * j]); } return out; };
        const poly = (pts, dx, dy) => { g.beginPath(); pts.forEach(([x, y], k) => k ? g.lineTo(x + dx, y + dy) : g.moveTo(x + dx, y + dy)); g.closePath(); };
        { const gr = g.createRadialGradient(CR.PIT.x, CR.PIT.y, 300, CR.PIT.x, CR.PIT.y, 460); gr.addColorStop(0, 'rgba(46,44,39,.85)'); gr.addColorStop(1, 'rgba(46,44,39,0)'); g.fillStyle = gr; g.beginPath(); g.ellipse(CR.PIT.x, CR.PIT.y, 470, 380, 0, 0, TAU); g.fill(); }
        for (let i = 0; i < CR_BENCH.length; i++) {
          const [rx, ry] = CR_BENCH[i], pts = benchPts(rx, ry, 31 + i * 7);
          g.fillStyle = 'rgba(0,0,0,.4)'; poly(pts, 6, 12); g.fill();
          g.fillStyle = ['#3f3c35', '#393630', '#34312b', '#2e2b26'][i]; poly(pts, 0, 0); g.fill();
          g.strokeStyle = 'rgba(160,150,128,.18)'; g.lineWidth = 2; poly(pts, 0, -1); g.stroke();
          // scree down each bench face
          const r2 = mulberry32(77 + i); for (let k = 0; k < 90; k++) { const [px, py] = pts[(r2() * pts.length) | 0], a = Math.atan2(py - CR.PIT.y, px - CR.PIT.x); const d = 2 + r2() * 12; g.fillStyle = r2() < 0.5 ? '#4a463d' : '#2a2823'; g.beginPath(); g.arc(px - Math.cos(a) * d, py - Math.sin(a) * d, 1.2 + r2() * 2.2, 0, TAU); g.fill(); }
        }
        // the cut is kythite country: violet streaks in the bench faces
        g.strokeStyle = 'rgba(110,98,140,.45)'; g.lineWidth = 2.5; g.lineCap = 'round'; for (const [a0, a1, k] of [[2.4, 3.0, 0.62], [3.6, 4.3, 0.8], [0.3, 0.9, 0.7], [5.0, 5.5, 0.55]]) { g.beginPath(); for (let a = a0; a <= a1; a += 0.05) { const x = CR.PIT.x + Math.cos(a) * 300 * k, y = CR.PIT.y + Math.sin(a) * 230 * k; a === a0 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke(); } g.lineCap = 'butt';
        // the ramp down the benches, from the haul road on the east side
        g.lineCap = 'round';
        g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 50; g.beginPath(); g.moveTo(1070, 862); g.quadraticCurveTo(960, 780, 852, 676); g.stroke();
        g.strokeStyle = '#3e382d'; g.lineWidth = 42; g.beginPath(); g.moveTo(1066, 854); g.quadraticCurveTo(956, 772, 848, 668); g.stroke();
        g.strokeStyle = 'rgba(20,16,12,.45)'; g.lineWidth = 3; for (const o of [-10, 10]) { g.beginPath(); g.moveTo(1066 + o * 0.6, 854 - o * 0.8); g.quadraticCurveTo(956 + o * 0.6, 772 - o * 0.8, 848 + o * 0.6, 668 - o * 0.8); g.stroke(); }
        g.lineCap = 'butt';
        paintSeam(g, CR.SEAM.x, CR.SEAM.y, 1.1); paintSeam(g, CR.SEAM.x + 70, CR.SEAM.y + 40, 0.7);
        // Kestrel's leftovers: a dead excavator, a conveyor wreck, ore heaps, the crusher and its sign
        ctx = g; drawExcavator(470, 380, 0.6, true); drawExcavator(1040, 380, -2.2, true); ctx = s0; ctx = g;
        for (const [x, y, r] of [[360, 820, 30], [1250, 520, 26]]) paintOreHeap(g, x, y, r, x);
        paintCrusher(g, CR.CRUSH.x, CR.CRUSH.y);
        // Jackal works: sandbag lines along the benches, flags, drums, floods, the gun truck
        for (const [x, y] of CR_COVERS) { const a = Math.atan2(y - CR.PIT.y, x - CR.PIT.x) + Math.PI / 2; junkWall(g, x, y, a, 58, (x * 3 + y) | 0); }
        for (const [x, y] of [[CR.GATE.x - 50, CR.GATE.y], [CR.GATE.x + 60, CR.GATE.y + 10]]) junkWall(g, x, y, 0.1, 64, (x + y) | 0);
        prop(g, 'jeep', CR.GATE.x + 10, CR.GATE.y - 40, { a: 0.4 });
        prop(g, 'truck', 960, 540, { a: 2.6, tk: 'box' });
        for (const [x, y] of [[700, 760], [712, 772], [930, 900], [942, 912], [560, 520], [890, 380]]) prop(g, 'drum', x, y);
        for (const [x, y] of [[780, 470], [792, 482], [600, 600]]) prop(g, 'crate', x, y);
        for (const [x, y] of [[640, 520], [880, 540], [CR.GATE.x, CR.GATE.y - 70], [1080, 930]]) prop(g, 'flood', x, y);
        jackalFlag(g, CR.GATE.x - 20, CR.GATE.y - 30); jackalFlag(g, CR.CRUSH.x - 40, CR.CRUSH.y - 60); jackalFlag(g, CR.PIT.x - 20, CR.PIT.y + 60);
        shackAt(g, 1240, 900, 50, 34, -0.2, 61); shackAt(g, 420, 980, 46, 32, 0.4, 67);
        ctx = s0;
        paintDZ(g, CR.DZ, CR.LANDER, 'DZ-23');
      } };
  },
  setup() {
    G.foe = 'jackals';
    G.ms = { beacon: 0, contested: false, beaconOn: false, rookOut: false, truck: false, truckT: -1, def0: 1, stunT: -99 };
    opsStart(CR.DZ);
    group('gate', { breakAt: 0.35, fleeTo: 'camp', label: 'roadblock' }, [['outlaw', 820, 1310], ['outlaw', 930, 1320], ['outlaw', 870, 1290], ['gunner', 900, 1350], ['outlaw', 840, 1360]]);
    group('ash', { breakAt: 0.4, extra: { wary: true } }, [['outlaw', 520, 1560], ['outlaw', 545, 1590], ['outlaw', 500, 1600]]);
    G.groups.crusher = { breakAt: 0.3, fleeTo: 'camp', label: 'crusher crew', n0: 0, broken: false };
    G.ms.tower = addTower(CR.CRUSH.x - 40, CR.CRUSH.y - 50, 'crusher');
    group('crusher', { breakAt: 0.3, fleeTo: 'camp', label: 'crusher crew' }, [['outlaw', 1090, 1040], ['outlaw', 1170, 1050], ['gunner', 1200, 960], ['outlaw', 1060, 930], ['outlaw', 1150, 900], ['gunner', 1040, 1000]]);
    const ben = [...CR_COVERS.map(([x, y], i) => [i % 3 === 1 ? 'gunner' : 'outlaw', x + (CR.PIT.x - x) * 0.08, y + (CR.PIT.y - y) * 0.08]), ['outlaw', 700, 520], ['outlaw', 800, 700], ['outlaw', 640, 660], ['gunner', 960, 560]];
    group('benches', { breakAt: 0.3, label: 'bench crews' }, ben);
    G.groups.rook = { breakAt: 0, fleeTo: 'edge', label: 'Rook', n0: 1, broken: false };
    G.ms.rook = spawnNative('hopper', 740, 700, 'rook', { face: Math.PI / 2, aim: Math.PI / 2, stay: true });
    G.groups.reinf = { breakAt: 0.3, fleeTo: 'edge', label: 'trucks', n0: 0, broken: false };
    G.groups.riders = { breakAt: 0.3, fleeTo: 'edge', label: 'riders', n0: 0, broken: false };
  },
  start() { for (const l of this.lines.start) sayLine(l, 2); },
  left(gid) { return G.ents.filter(e => e.team === 'n' && !e.dead && !e.flee && !e.perch && e.group === gid).length; },
  pitCount() { let n = 0; for (const e of G.ents) if (isFoe(e) && (e.group === 'benches' || hyp((e.x - CR.PIT.x) / 1.2, e.y - CR.PIT.y) < 330)) n++; return n; },
  update(dt) {
    const ms = G.ms, r = ms.rook;
    if (!ms.rookOut && !r.dead && (r.alert || G.obj >= 2)) { ms.rookOut = true; if (!r.alert) { const u = nearestFriend(CR.PIT) || CR.PIT; alertNative(r, u.x, u.y); } sayKey('rookOut', {}, 3); sfx('horn'); }
    if (ms.truckPath) for (const e of G.ents) if (e.kind === 'jtruck' && !e.dead) {
      if (!e.path) { e.path = ms.truckPath.slice(); e.wi = 0; e.speed = 26; e.a = Math.PI / 2; e.men = 4; }
      const end = e.path[e.path.length - 1];
      if (!e.stopT && hyp(e.x - end[0], e.y - end[1]) < 34) { e.stopT = 1e9; if (!e.dropped) { e.dropped = true; for (let i = 0; i < e.men; i++) spawnNative('outlaw', e.x + rr(-24, 24), e.y + 24 + rr(-8, 8), 'riders', { alert: true, last: { x: CR.SEAM.x, y: CR.SEAM.y }, face: Math.PI / 2 }); G.groups.riders.n0 += e.men; } }
    }
    if (G.obj === 0 && this.left('gate') === 0 && anyUnitNear(CR.GATE, 240)) completeObj();
    if (G.obj === 1 && foesWithin(CR.CRUSH, 0, 220) === 0 && (ms.tower.dead || anyUnitNear(CR.CRUSH, 140))) completeObj();
    if (G.obj === 2) { ms.def = this.pitCount() + (r.dead ? 0 : 1); if (ms.def === 0) completeObj(); }
    if (G.obj === 3) {
      if (!ms.truck && (ms.truckT -= dt) <= 0) { ms.truck = true; ms.truckPath = [[560, 140], [520, 260], [600, 420]]; G.spawnQ.push({ at: G.t + 0.5, kind: 'jtruck', gid: 'reinf', x: 560, y: -30, tx: 600, ty: 420 }); edgeWave(threatList(['outlaw', 'outlaw', 'gunner', 'outlaw', 'outlaw']), 'reinf', [[500, -20], [620, -20]], CR.SEAM, 3); sayKey('truck', {}, 3); sfx('horn'); }
      if (beaconStep(ms, CR.SEAM, 55, dt, 30)) completeObj();
    }
    if (G.obj === 4) holdStep();
  },
  onHopperStun() { if (G.t - G.ms.stunT > 9) { G.ms.stunT = G.t; say('MULE', 'Rook is stunned! Pour it on!', 2); } },
  onHopperDown() { sayKey('rookDown', {}, 3); },
  onObj(i) {
    if (i === 1) sayKey('o1', {}, 2);
    if (i === 2) { sayKey('o2', {}, 2); G.ms.def0 = Math.max(1, this.pitCount() + 1); }
    if (i === 3) { sayKey('o3', {}, 2); G.ms.truckT = 8; }
    if (i === 4) holdBegin(CR.SEAM, { T: 90, hp: 1100, label: 'SEAM', waves: holdWaves(2, ['N', 'E', 'W']) });
  },
  onHit: holdHit,
  marker() {
    const ms = G.ms, r = ms.rook;
    switch (G.obj) {
      case 0: return { x: CR.GATE.x, y: CR.GATE.y, r: 110, label: 'ROADBLOCK' };
      case 1: return { x: CR.CRUSH.x, y: CR.CRUSH.y, r: 150, label: 'CRUSHER' };
      case 2: return r && !r.dead && r.seen ? { x: r.x, y: r.y, r: 40, label: 'ROOK' } : { x: CR.PIT.x, y: CR.PIT.y, r: 330, label: 'BENCHES' };
      case 3: return { x: CR.SEAM.x, y: CR.SEAM.y, r: 55, label: 'SEAM', prog: ms.beacon };
      case 4: return holdMarker();
    }
    return null;
  },
  sub() {
    const ms = G.ms, r = ms.rook;
    if (G.obj === 0) return { f: 0, txt: `${this.left('gate')} at the roadblock` };
    if (G.obj === 2) return { f: clamp((ms.def ?? 1) / ms.def0, 0, 1), txt: `${ms.def ?? '?'} in the cut${r.dead ? '' : ` · Rook ${Math.ceil(Math.max(0, r.hp) / r.maxHp * 100)}%${r.stun > 0 ? ' STUNNED' : ''}`}` };
    if (G.obj === 3) return beaconSub(ms);
    if (G.obj === 4) return holdSub();
    return null;
  },
  fail: holdFail,
  ledger(win) { return [['Claim grant', win ? CTX.site.grant : 0], ['Bounty', G.kills * 500]]; },
  scout: () => [CR.GATE, CR.PIT],
};

// ================= Deephollow: an Oskai village in a sinkhole under a cliff =================
const DH = { DZ: { x: 900, y: 2210 }, LANDER: { x: 1030, y: 2280 }, H: { x: 900, y: 860 }, RX1: 420, RY1: 330, RX2: 545, RY2: 445, TOP: { x: 900, y: 1370 }, FLOOR: { x: 900, y: 1120 }, GOAT: { x: 545, y: 870 } };
DH.CAMP = DH.H; DH.FORD = DH.FLOOR;
const dhIn = (a, k) => { const w = 1 + Math.sin(a * 5 + 1) * 0.025 + Math.sin(a * 11) * 0.012; return [DH.H.x + Math.cos(a) * DH.RX1 * w * (k || 1), DH.H.y + Math.sin(a) * DH.RY1 * w * (k || 1)]; };
const dhOut = a => { const w = 1 + Math.sin(a * 4 + 2) * 0.04 + Math.sin(a * 9 + 1) * 0.02; return [DH.H.x + Math.cos(a) * DH.RX2 * w, DH.H.y + Math.sin(a) * DH.RY2 * w]; };
const DH_ROCK = (() => {
  const S = 0.17, W = 0.11, out = [], seg = (a0, a1, f) => { const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) / 0.06)); for (let i = 0; i <= n; i++) out.push(f(a0 + (a1 - a0) * i / n)); };
  // the big band: from the goat path round the north (where it climbs into the cliff) and down the east side to the ramp
  const B = []; { const push = (a0, a1, f) => { const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) / 0.06)); for (let i = 0; i <= n; i++) B.push(f(a0 + (a1 - a0) * i / n)); };
    push(Math.PI + W, Math.PI + 0.62, dhOut); B.push([250, 330], [150, 160], [120, -40], [1680, -40], [1650, 150], [1560, 330]); push(2 * Math.PI - 0.62, 2.5 * Math.PI - S, dhOut); push(2.5 * Math.PI - S, Math.PI + W, dhIn); }
  const A = []; { const push = (a0, a1, f) => { const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) / 0.06)); for (let i = 0; i <= n; i++) A.push(f(a0 + (a1 - a0) * i / n)); };
    push(Math.PI / 2 + S, Math.PI - W, dhOut); push(Math.PI - W, Math.PI / 2 + S, dhIn); }
  void out; void seg;
  return [B, A];
})();
const DH_CAVES = [-Math.PI / 2 - 0.42, -Math.PI / 2 + 0.02, -Math.PI / 2 + 0.44].map(a => { const [x, y] = dhIn(a), [ix, iy] = dhIn(a, 0.9); return { x, y, a, sx: ix, sy: iy }; });
DH.SEAM = (() => { const [x, y] = dhIn(-Math.PI / 2 + 0.23, 0.9); return { x, y }; })();
const DH_HUTS = (() => { const o = [], rnd = mulberry32(6124); for (let i = 0; i < 30 && o.length < 17; i++) { const a = rnd() * TAU, k = 0.42 + rnd() * 0.4, x = DH.H.x + Math.cos(a) * DH.RX1 * k, y = DH.H.y + 40 + Math.sin(a) * DH.RY1 * k * 0.8; if (hyp(x - DH.H.x, y - DH.H.y - 20) < 110 || hyp(x - DH.SEAM.x, y - DH.SEAM.y) < 120 || Math.abs(x - DH.H.x) < 70 && y > DH.H.y + 120 || o.some(([px, py]) => hyp(px - x, py - y) < 62)) continue; o.push([x, y]); } return o; })();
const DH_PERCH = [-2.6, -1.9, -1.2, -0.4, 0.5, 2.6].map(a => dhIn(a, 1.06));
function paintCaveMouth(g, x, y, a, seed) {
  const rnd = mulberry32(seed);
  g.save(); g.translate(x, y); g.rotate(a + Math.PI / 2);
  g.fillStyle = 'rgba(0,0,0,.5)'; g.beginPath(); g.ellipse(0, 6, 44, 30, 0, Math.PI, TAU); g.lineTo(44, 14); g.lineTo(-44, 14); g.fill();
  const gr = g.createRadialGradient(0, -6, 2, 0, 0, 40); gr.addColorStop(0, '#020202'); gr.addColorStop(0.7, '#0b0a08'); gr.addColorStop(1, '#1d1a15');
  g.fillStyle = gr; g.beginPath(); g.ellipse(0, 8, 36, 26, 0, Math.PI, TAU); g.lineTo(36, 10); g.lineTo(-36, 10); g.closePath(); g.fill();
  g.fillStyle = 'rgba(200,110,50,.12)'; g.beginPath(); g.ellipse(0, -2, 16, 9, 0, 0, TAU); g.fill();
  // carved posts either side, hung with bones
  for (const s of [-1, 1]) { g.fillStyle = '#4a3a26'; g.fillRect(s * 38 - 3, -8, 6, 22); g.fillStyle = '#c8bda0'; for (let k = 0; k < 3; k++) { g.beginPath(); g.ellipse(s * 38 + (rnd() - 0.5) * 4, -4 + k * 6, 2.2, 1.4, rnd(), 0, TAU); g.fill(); } }
  g.restore();
}
MISSIONS.hollow = {
  id: 'hollow', type: 'Raid',
  title: () => 'Clear Deephollow',
  lede: () => 'A sinkhole village, three hundred meters across, under a cliff shot through with kythite. One ramp leads down on the south side and a goat path on the west. The cliff face is full of caves, and the caves are full of Oskai. Archers sit on the ledges all round the rim. Fight down into the hollow, clear the village and plant the claim on the seam in the cliff.',
  objectives: () => ['Reach the rim of the hollow', 'Fight down the ramp', 'Clear the village', 'Plant the claim beacon on the seam in the cliff', 'Hold the seam while the crew digs in'],
  vars: () => ({ SITE: 'Deephollow' }),
  lines: siteLines({
    start: [['DISPATCH', 'Deephollow. A village in a hole in the ground, a cliff on the north side, caves in the cliff. One ramp down. Mind the ledges.'], ['{S}', 'We are walking into a bowl with archers on the rim.'], ['MULE', 'I hate bowls.']],
    o1: [['{S}', 'On the rim. Huts all over the floor, smoke from the caves. That is a long way down.'], ['DISPATCH', 'Take the ramp. Keep moving, the ledges have archers.']],
    o2: [['{S}', 'Down on the floor. Everybody spread out.'], ['DISPATCH', 'Clear the village. Watch the caves on the north wall.']],
    sortie: [['{S}', 'They are coming out of the caves!'], ['{S}', 'More of them from the cliff! The caves go deep!'], ['MULE', 'Cave on the {DIR} side just emptied.']],
    o3: [['DISPATCH', 'Village is clear. The seam is in the cliff face, between the caves. Plant the beacon.'], ['{S}', 'Purple streaks all over the rock. That is the seam.']],
    drumsCave: [['{S}', 'Drums inside the mountain. All of the caves.'], ['DISPATCH', 'Hold that beacon. Whatever lives in there is coming out.']],
    win: [['ENGINEER', 'Headframe is going up at the foot of the cliff. Deephollow is ours.'], ['DISPATCH', 'Somebody brick up those caves before the night shift.']],
    ambient: [['{S}', 'Wind in the caves sounds like breathing.'], ['CHARLIE', 'There is a whole village down there. Kids\' toys. Fishing nets.'], ['DISPATCH', 'Survey says the seam runs a long way back into that cliff.']],
  }),
  P: DH,
  edgeAt(d) {
    if (d === 'N') { const c = pick(DH_CAVES); return { x: c.sx, y: c.sy, j: 16 }; }
    if (d === 'W') return { x: DH.GOAT.x, y: DH.GOAT.y, j: 18 };
    return { x: DH.TOP.x + rr(-40, 40), y: DH.TOP.y + 40, j: 30 };
  },
  map() {
    const inFloor = (x, y, r) => hyp((x - DH.H.x) / (DH.RX1 + r), (y - DH.H.y) / (DH.RY1 + r)) < 1;
    return { w: 1800, h: 2400, seed: 6124, treeN: 210, brushN: 46,
      clear: [[DH.DZ.x, DH.DZ.y, 250, 'soil'], [DH.H.x, DH.H.y + 30, 380, 'camp'], [DH.TOP.x, DH.TOP.y, 100, 'small'], [300, 880, 70, 'small']],
      trails: [[[900, 2130], [860, 1900], [930, 1650], [900, 1420], [900, 1180]], [[120, 900], [300, 880], [480, 870], [600, 870]]],
      brushF: [[700, 1700, 46], [1120, 1600, 46], [560, 1400, 44], [1260, 1400, 44], [400, 1180, 40], [1400, 1160, 40], [820, 1900, 40]],
      noTree: (x, y, r) => inRock(DH_ROCK, x, y, r + 12) || inFloor(x, y, r + 20),
      obst: [...rockObst(DH_ROCK), ...DH_HUTS.map(([x, y]) => [x, y, 18]), [DH.H.x, DH.H.y + 10, 40], [DH.LANDER.x, DH.LANDER.y, 50]],
      block: [...DH_HUTS.map(([x, y]) => [x, y, 16]), [DH.H.x, DH.H.y + 10, 36], [DH.LANDER.x, DH.LANDER.y, 40]],
      paint(g) {
        // the floor of the hollow: beaten earth, darker towards the cliff, a spring pool in the west
        { const gr = g.createRadialGradient(DH.H.x, DH.H.y + 60, 60, DH.H.x, DH.H.y, 460); gr.addColorStop(0, 'rgba(60,52,38,.7)'); gr.addColorStop(1, 'rgba(24,22,18,.8)'); g.fillStyle = gr; g.beginPath(); g.ellipse(DH.H.x, DH.H.y, DH.RX1 + 30, DH.RY1 + 30, 0, 0, TAU); g.fill(); }
        g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(DH.H.x, DH.H.y - DH.RY1 + 40, DH.RX1 * 0.8, 70, 0, 0, TAU); g.fill();
        g.fillStyle = '#1c2524'; g.beginPath(); g.ellipse(620, 960, 46, 30, 0.3, 0, TAU); g.fill(); g.strokeStyle = 'rgba(44,41,31,.9)'; g.lineWidth = 6; g.stroke();
        for (const [i, p] of DH_ROCK.entries()) paintRock(g, p, 6124 + i * 3);
        // kythite veins through the cliff around the seam
        g.lineCap = 'round';
        // veins: they run out of the seam into the cliff, branching and thinning, flecked with crystal
        const vein = (x, y, a, L, w, seed, depth) => {
          const r2 = mulberry32(seed), pts = [[x, y]];
          for (let k = 0; k < 6; k++) { a += (r2() - 0.5) * 0.5; a += (Math.abs(Math.cos(a)) < 0.5 ? (Math.cos(a) < 0 ? -0.15 : 0.15) : 0); x += Math.cos(a) * L / 6; y += Math.sin(a) * L / 6; pts.push([x, y]); }
          g.strokeStyle = 'rgba(92,82,122,.24)'; g.lineWidth = w + 3; g.beginPath(); pts.forEach(([px, py], k) => k ? g.lineTo(px, py) : g.moveTo(px, py)); g.stroke();
          g.strokeStyle = 'rgba(146,134,182,.42)'; g.lineWidth = Math.max(1, w * 0.4); g.beginPath(); pts.forEach(([px, py], k) => k ? g.lineTo(px, py) : g.moveTo(px, py)); g.stroke();
          g.fillStyle = 'rgba(210,200,235,.4)'; for (const [px, py] of pts) if (r2() < 0.5) g.fillRect(px - 1, py - 1, 2, 2);
          if (depth < 1) { const [bx, by] = pts[2 + (r2() * 3 | 0)]; vein(bx, by, a + (r2() < 0.5 ? -0.9 : 0.9), L * 0.55, w * 0.6, seed + 17, depth + 1); }
        };
        g.lineJoin = 'round';
        [[-2.85, 130, 5], [-2.45, 110, 4], [-0.55, 140, 5], [-0.25, 120, 4], [-1.95, 80, 3], [-1.15, 90, 3]].forEach(([a, L, w], i) => vein(DH.SEAM.x + Math.cos(a) * 20, DH.SEAM.y - 12 + Math.sin(a) * 10, a, L, w, 400 + i * 31, 0));
        g.lineJoin = 'miter';
        g.lineCap = 'butt';
        paintSeam(g, DH.SEAM.x, DH.SEAM.y + 6, 0.9);
        DH_CAVES.forEach((c, i) => paintCaveMouth(g, c.x, c.y, c.a, 70 + i));
        // the ramp: cut steps down the south gap
        g.fillStyle = 'rgba(70,60,44,.9)'; g.beginPath(); g.moveTo(838, 1360); g.lineTo(962, 1360); g.lineTo(978, 1150); g.lineTo(822, 1150); g.closePath(); g.fill();
        g.strokeStyle = 'rgba(28,22,16,.55)'; g.lineWidth = 2; for (let y = 1172; y < 1350; y += 14) { g.beginPath(); g.moveTo(832, y); g.lineTo(968, y); g.stroke(); }
        // the village
        const hr = mulberry32(61); for (const [x, y] of DH_HUTS) drawHut(g, x, y, 18, hr);
        drawLonghouse(g, DH.H.x, DH.H.y + 10, 64, 34);
        for (const [x, y] of [[DH.H.x - 90, DH.H.y + 90], [DH.H.x + 100, DH.H.y + 80], [DH.H.x, DH.H.y - 110]]) drawFirePit(g, x, y, 9);
        [[760, 1040, 0.2], [1040, 1050, -0.3], [1140, 760, 1.2]].forEach(([x, y, a], i) => paintRack(g, x, y, a, 12 + i));
        g.fillStyle = '#2a2219'; for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; g.beginPath(); g.arc(1180 + Math.cos(a) * 52, 920 + Math.sin(a) * 52, 2.8, 0, TAU); g.fill(); }
        for (const [x, y, a] of [[870, 1160, 0], [940, 1165, 0.3], [580, 860, 1.6]]) paintSkullPost(g, x, y, a);
        // a lookout's lean-to on the south rim and the horn post
        drawLeanTo(g, 960, 1400, 0.2); drawFirePit(g, 990, 1430, 6);
        paintDZ(g, DH.DZ, DH.LANDER, 'DZ-24');
      } };
  },
  setup() {
    G.ms = { beacon: 0, contested: false, beaconOn: false, sorties: 0, sortT: -1, bsort: 0, bsortT: -1, def0: 1, drums: false };
    opsStart(DH.DZ);
    group('trail', { breakAt: 0.4 }, [['spear', 830, 1690], ['spear', 860, 1720], ['archer', 800, 1710], ['spear', 880, 1680], ['archer', 845, 1745]]);
    group('lookout', { breakAt: 0.4, fleeTo: 'camp' }, [['spear', 880, 1390], ['spear', 930, 1400], ['archer', 960, 1380], ['archer', 860, 1420]]);
    group('ramp', { breakAt: 0.35, fleeTo: 'camp' }, [['spear', 880, 1200], ['spear', 920, 1210], ['spear', 900, 1240], ['spear', 860, 1230], ['archer', 940, 1180], ['archer', 870, 1170]]);
    G.groups.ledges = { breakAt: 0, fleeTo: 'edge', label: 'ledge archers', n0: 0, broken: false };
    for (const [x, y] of DH_PERCH) spawnNative('archer', x, y, 'ledges', { perch: true, stay: true });
    // the village fights for its homes: it will not chase far up the ramp
    const den = { den: { x: DH.H.x, y: DH.H.y + 40, r: 420 } }, vil = [];
    for (let i = 0; i < 18; i++) { const a = i / 18 * TAU, r = 110 + (i % 3) * 70; vil.push(['spear', DH.H.x + Math.cos(a) * r, DH.H.y + 30 + Math.sin(a) * r * 0.7, den]); }
    for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + 0.4; vil.push(['archer', DH.H.x + Math.cos(a) * 250, DH.H.y + 20 + Math.sin(a) * 180, den]); }
    vil.push(['beast', 1170, 910, den], ['beast', 1200, 940, den]);
    group('village', { breakAt: 0.3, drums: true, label: 'village' }, vil);
  },
  start() { for (const l of this.lines.start) sayLine(l, 2); },
  count() { let n = 0; for (const e of G.ents) if (isFoe(e) && (e.group === 'village' || (e.group || '').startsWith('sortie') || hyp((e.x - DH.H.x) / (DH.RX1 + 30), (e.y - DH.H.y) / (DH.RY1 + 30)) < 1)) n++; return n + G.spawnQ.length; },
  sortie(n, gid) {
    const c = pick(DH_CAVES), list = threatList(Array(n).fill('spear').map((k, i) => i % 3 === 2 ? 'archer' : k)).filter(() => Math.random() < G.force + 0.35);
    if (!list.length) return;
    const tgt = nearestFriend(DH.H) || DH.H;
    edgeWave(list, gid, [[c.sx, c.sy]], tgt, 0.5);
    sayKey('sortie', { DIR: compass(c.a + Math.PI) === 'north' ? 'north' : compass(Math.atan2(c.y - DH.H.y, c.x - DH.H.x)) }, 2); sfx('horn');
  },
  update(dt) {
    const ms = G.ms;
    if (G.obj === 0 && anyUnitNear(DH.TOP, 170)) completeObj();
    if (G.obj === 1 && anyUnitNear(DH.FLOOR, 110)) completeObj();
    if (G.obj === 2) {
      if (ms.sorties < 2 && (ms.sortT -= dt) <= 0) { ms.sorties++; ms.sortT = 30; this.sortie(6, 'sortie' + ms.sorties); }
      ms.def = this.count(); if (ms.def === 0) completeObj();
    }
    if (G.obj === 3) {
      if (ms.bsort < 3 && (ms.bsortT -= dt) <= 0) { ms.bsort++; ms.bsortT = 20; this.sortie(5, 'bsort' + ms.bsort); }
      if (beaconStep(ms, DH.SEAM, 55, dt, 35)) completeObj();
    }
    if (G.obj === 4) holdStep();
  },
  onObj(i) {
    if (i === 1) sayKey('o1', {}, 2);
    if (i === 2) { sayKey('o2', {}, 2); G.ms.def0 = Math.max(1, this.count()); G.ms.sortT = 18; }
    if (i === 3) { sayKey('o3', {}, 2); G.ms.bsortT = 10; }
    if (i === 4) { sayKey('drumsCave', {}, 3); sfx('drums'); holdBegin(DH.SEAM, { T: 100, hp: 1200, label: 'SEAM', waves: holdWaves(3, ['N', 'E', 'W']) }); }
  },
  onHit: holdHit,
  marker() {
    switch (G.obj) {
      case 0: return { x: DH.TOP.x, y: DH.TOP.y, r: 120, label: 'RIM' };
      case 1: return { x: DH.FLOOR.x, y: DH.FLOOR.y, r: 90, label: 'RAMP' };
      case 2: return { x: DH.H.x, y: DH.H.y + 30, r: 330, label: 'VILLAGE' };
      case 3: return { x: DH.SEAM.x, y: DH.SEAM.y, r: 55, label: 'SEAM', prog: G.ms.beacon };
      case 4: return holdMarker();
    }
    return null;
  },
  sub() { const ms = G.ms; if (G.obj === 2) return { f: clamp((ms.def ?? 1) / ms.def0, 0, 1), txt: `${ms.def ?? '?'} in the hollow` }; if (G.obj === 3) return beaconSub(ms); if (G.obj === 4) return holdSub(); return null; },
  fail: holdFail,
  ledger(win) { return [['Claim grant', win ? CTX.site.grant : 0]]; },
  scout: () => [DH.TOP, DH.H],
};

// ================= Glassfall: a shrine town at the foot of a waterfall =================
const GL = { DZ: { x: 900, y: 2410 }, LANDER: { x: 1030, y: 2480 }, T: { x: 1000, y: 1080 }, R: 290, SGATE: { x: 1000, y: 1420 }, POOL: { x: 900, y: 530 }, SHELF: { x: 900, y: 372 }, CORRAL: { x: 1430, y: 1080 } };
GL.C = GL.T; GL.CAMP = GL.T; GL.FORD = GL.SGATE;
const GL_ROCK = [
  [[240, -40], [868, -40], [862, 120], [852, 260], [800, 318], [700, 334], [580, 316], [450, 270], [340, 190], [270, 90]],
  [[932, -40], [1560, -40], [1530, 80], [1450, 200], [1320, 290], [1170, 330], [1040, 322], [960, 280], [940, 130]],
];
const GL_RIVER = [[760, 590], [640, 700], [470, 880], [350, 1180], [260, 1560], [180, 1960], [80, 2360], [-40, 2640]];
const GL_HUTS = (() => { const o = [], rnd = mulberry32(9419); for (let i = 0; i < 60 && o.length < 18; i++) { const a = rnd() * TAU, r = 90 + rnd() * 160, x = GL.T.x + Math.cos(a) * r, y = GL.T.y + Math.sin(a) * r; if (Math.abs(angDiff(a, -Math.PI / 2)) < 0.5 || Math.abs(angDiff(a, Math.PI / 2)) < 0.3 || o.some(([px, py]) => hyp(px - x, py - y) < 60)) continue; o.push([x, y]); } return o; })();
const GL_TOWERS = [Math.PI / 2 - 0.36, Math.PI / 2 + 0.36, 0.15, Math.PI - 0.15, -0.75, -Math.PI + 0.75];
const glOpen = s => Math.abs(angDiff(s.am, -Math.PI / 2)) < 0.42;
// the falls: water pouring through the notch in the cliff, white where it breaks, mist where it lands
function paintFalls(g) {
  g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(866, 120, 74, 210);
  const gr = g.createLinearGradient(0, 110, 0, 340); gr.addColorStop(0, '#2b3836'); gr.addColorStop(0.4, '#5f7470'); gr.addColorStop(1, '#a9bab4');
  g.fillStyle = gr; g.beginPath(); g.moveTo(872, 110); g.lineTo(930, 110); g.lineTo(944, 330); g.lineTo(858, 330); g.closePath(); g.fill();
  const rnd = mulberry32(9420);
  g.lineCap = 'round'; for (let i = 0; i < 60; i++) { const x = 864 + rnd() * 76, y0 = 120 + rnd() * 140, L = 20 + rnd() * 60; g.strokeStyle = `rgba(225,235,230,${0.15 + rnd() * 0.3})`; g.lineWidth = 1 + rnd() * 2; g.beginPath(); g.moveTo(x, y0); g.lineTo(x + (x - 900) * 0.06, y0 + L); g.stroke(); } g.lineCap = 'butt';
  for (let i = 0; i < 26; i++) { const a = rnd() * TAU, d = rnd() * 70; g.fillStyle = `rgba(220,230,226,${0.06 + rnd() * 0.1})`; g.beginPath(); g.ellipse(900 + Math.cos(a) * d, 410 + Math.sin(a) * d * 0.5, 14 + rnd() * 20, 8 + rnd() * 10, 0, 0, TAU); g.fill(); }
}
// a stone cairn with offerings: the shrine path is lined with them
function paintCairn(g, x, y, seed) {
  const rnd = mulberry32(seed);
  g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(x + 4, y + 5, 12, 9, 0, 0, TAU); g.fill();
  for (let k = 0; k < 4; k++) { const r = 10 - k * 2.2; g.fillStyle = ['#4f4c43', '#5c584e', '#666155', '#73705f'][k]; g.beginPath(); g.ellipse(x + (rnd() - 0.5) * 2, y - k * 2, r, r * 0.8, rnd(), 0, TAU); g.fill(); }
  g.fillStyle = '#9fd6c9'; g.beginPath(); g.arc(x, y - 8, 1.8, 0, TAU); g.fill();
}
MISSIONS.glassfall = {
  id: 'glassfall', type: 'Assault',
  title: () => 'Storm Glassfall',
  lede: () => 'A river falls off the Kessel highlands into a pool, and behind the falls the rock is a shelf of starglass. The Oskai built a shrine town on the south bank and closed it with a palisade, towers and all; the town opens north onto the pool. Breach the palisade, break the shrine guard, then wade the pool and plant the claim on the shelf behind the falls. Every Oskai on the highlands will come down for it.',
  objectives: () => ['Reach the shrine town', 'Breach the palisade', 'Break the shrine guard', 'Plant the beacon on the starglass behind the falls', 'Hold the shelf while the crew lands'],
  vars: () => ({ SITE: 'Glassfall' }),
  lines: siteLines({
    start: [['DISPATCH', 'Glassfall. Shrine town on this side of the pool, starglass behind the waterfall. Palisade, towers, the works.'], ['{S}', 'You can hear the falls from here.'], ['MULE', 'Another palisade. I will bring my kicking feet.']],
    o1: [['{S}', 'At the town. The wall runs right round to the water.'], ['DISPATCH', 'Make a hole. Rockets, grenades or the walker.']],
    breach: [['{S}', 'Breach on the {DIR} side! We are in!'], ['MULE', 'Door is open.']],
    o3: [['DISPATCH', 'The guard is broken. Wade the pool and get a beacon on that shelf.'], ['{S}', 'The whole cliff is glowing behind the water.']],
    highland: [['{S}', 'They are coming down off the highlands! Both ends of the cliff!'], ['DISPATCH', 'Every war band up there is on its way. Hold the shelf.']],
    win: [['ENGINEER', 'Saw gantry is in behind the falls. We are cutting starglass out of a waterfall. Glassfall is ours.'], ['DISPATCH', 'Kestrel will want a tour. Tell them it is wet.']],
    ambient: [['{S}', 'Mist everywhere. Everything drips.'], ['CHARLIE', 'There are offerings on every one of those cairns.'], ['DISPATCH', 'Survey thinks the shelf runs the whole width of the falls.']],
  }),
  P: GL,
  edgeAt(d) {
    if (d === 'N') return Math.random() < 0.5 ? { x: rr(120, 200), y: -24, h: true } : { x: rr(1600, 1690), y: -24, h: true };
    if (d === 'E') return { x: MAP_W + 24, y: rr(700, 1300), h: false };
    if (d === 'W') return { x: -24, y: rr(800, 1100), h: false };
    return edgePoint(d);
  },
  map() {
    return { w: 1800, h: 2600, seed: 9419, treeN: 240, brushN: 50,
      clear: [[GL.DZ.x, GL.DZ.y, 250, 'soil'], [GL.T.x, GL.T.y, 410, 'camp'], [GL.POOL.x, GL.POOL.y - 60, 330, 'quarry'], [GL.CORRAL.x, GL.CORRAL.y, 90, 'small'], [1000, 1700, 160, 'small']],
      trails: [[[900, 2330], [960, 2100], [1020, 1880], [980, 1650], [1000, 1440]], [[1000, 760], [940, 640], [900, 560]], [[1300, 1080], [1550, 1060], [1820, 1020]], [[180, 120], [260, 360], [560, 420], [700, 450]], [[1620, 120], [1520, 300], [1260, 400], [1100, 440]]],
      streams: [{ pts: [[900, -40], [900, 140], [900, 300]], w: 56, fords: [] }, { pts: [[850, 530], [950, 530]], w: 200, fords: [] }, { pts: GL_RIVER, w: 90, fords: [[350, 1180]] }],
      brushF: [[760, 1700, 46], [1240, 1760, 46], [700, 1450, 44], [1320, 1450, 44], [560, 1150, 44], [1500, 760, 44], [600, 760, 40], [1350, 640, 40]],
      noTree: (x, y, r) => inRock(GL_ROCK, x, y, r + 12) || hyp((x - GL.POOL.x) / 1.6, y - GL.POOL.y) < 200 + r,
      obst: [...rockObst(GL_ROCK), ...GL_HUTS.map(([x, y]) => [x, y, 18]), [GL.T.x, GL.T.y - 30, 42], [GL.LANDER.x, GL.LANDER.y, 50]],
      block: [...GL_HUTS.map(([x, y]) => [x, y, 16]), [GL.T.x, GL.T.y - 30, 38], [GL.LANDER.x, GL.LANDER.y, 40]],
      paint(g) {
        // the plunge pool: rounder than the channel that carries it, a stony shore, darker where it is deep
        g.fillStyle = 'rgba(44,41,31,.95)'; g.beginPath(); g.ellipse(GL.POOL.x, GL.POOL.y + 4, 206, 134, 0, 0, TAU); g.fill();
        g.fillStyle = '#1b2423'; g.beginPath(); g.ellipse(GL.POOL.x, GL.POOL.y, 192, 122, 0, 0, TAU); g.fill();
        g.fillStyle = '#152020'; g.beginPath(); g.ellipse(GL.POOL.x, GL.POOL.y - 20, 110, 66, 0, 0, TAU); g.fill();
        { const r2 = mulberry32(5); g.fillStyle = '#4a463c'; for (let i = 0; i < 70; i++) { const a = r2() * TAU; g.beginPath(); g.arc(GL.POOL.x + Math.cos(a) * (196 + r2() * 10), GL.POOL.y + 4 + Math.sin(a) * (126 + r2() * 8), 2 + r2() * 3, 0, TAU); g.fill(); }
          g.strokeStyle = 'rgba(200,215,210,.1)'; g.lineWidth = 1.2; for (let i = 0; i < 5; i++) { g.beginPath(); g.ellipse(GL.POOL.x, GL.POOL.y - 70 + i * 6, 40 + i * 26, 14 + i * 9, 0, 0.2, Math.PI - 0.2); g.stroke(); } }
        for (const [i, p] of GL_ROCK.entries()) paintRock(g, p, 9419 + i);
        // the shelf behind the falls, wet stone and starglass
        g.fillStyle = 'rgba(44,46,42,.95)'; g.beginPath(); g.ellipse(GL.SHELF.x, GL.SHELF.y - 6, 170, 46, 0, 0, TAU); g.fill();
        paintOutcrop(g, GL.SHELF.x, GL.SHELF.y - 4, 0.52, { mined: false, seed: 9419 });
        paintFalls(g);
        // the shrine town: huts, the shrine house, fires, spirit poles; cairns down the path to the south gate
        const hr = mulberry32(94); for (const [x, y] of GL_HUTS) drawHut(g, x, y, 18, hr);
        drawLonghouse(g, GL.T.x, GL.T.y - 30, 70, 38);
        for (const [x, y] of [[GL.T.x - 110, GL.T.y + 60], [GL.T.x + 120, GL.T.y + 40], [GL.T.x, GL.T.y + 140]]) drawFirePit(g, x, y, 9);
        for (const [x, y] of [[960, 820], [1040, 820], [930, 700], [1070, 700]]) { g.fillStyle = '#3a2f20'; g.beginPath(); g.arc(x, y, 3.5, 0, TAU); g.fill(); g.fillStyle = '#9fd6c9'; g.fillRect(x - 1.5, y - 10, 3, 6); }
        [[990, 1520], [1010, 1600], [985, 1700], [1015, 1790], [990, 1880], [1020, 1960]].forEach(([x, y], i) => { paintCairn(g, x - 34, y, 9 + i); paintCairn(g, x + 34, y + 10, 19 + i); });
        g.fillStyle = '#2a2219'; for (let i = 0; i < 26; i++) { const a = i / 26 * TAU; g.beginPath(); g.arc(GL.CORRAL.x + Math.cos(a) * 64, GL.CORRAL.y + Math.sin(a) * 64, 3, 0, TAU); g.fill(); }
        for (const [x, y, a] of [[620, 1180, 0.6], [1220, 1420, -0.3]]) drawCanoe(g, x, y, a);
        drawLeanTo(g, 380, 1150, 0.4); drawFirePit(g, 410, 1180, 6);
        paintDZ(g, GL.DZ, GL.LANDER, 'DZ-25');
      } };
  },
  setup() {
    G.ms = { beacon: 0, contested: false, beaconOn: false, reinf: false, reinfT: -1, breachSaid: false, def0: 1 };
    opsStart(GL.DZ);
    const rg = this.ring = addRing({ cx: GL.T.x, cy: GL.T.y, R: GL.R, team: 'n', style: 'vahlen', gates: [Math.PI / 2], buried: glOpen });
    G.groups.towers = { breakAt: 0, fleeTo: 'edge', label: 'towers', n0: 0, broken: false };
    for (const a of GL_TOWERS) addTower(GL.T.x + Math.cos(a) * GL.R, GL.T.y + Math.sin(a) * GL.R, 'towers');
    const keep = [], rnd = mulberry32(17);
    for (let i = 0; i < 22; i++) { const a = rnd() * TAU, r = 60 + rnd() * 170; keep.push(['spear', GL.T.x + Math.cos(a) * r, GL.T.y + Math.sin(a) * r]); }
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + 0.2; keep.push(['archer', GL.T.x + Math.cos(a) * 240, GL.T.y + Math.sin(a) * 240, { keep: rg }]); }
    group('guard', { breakAt: 0.3, drums: true, label: 'shrine guard' }, keep);
    group('cairns', { breakAt: 0.4 }, [['spear', 960, 1760], ['spear', 1040, 1770], ['archer', 990, 1720], ['spear', 1000, 1800], ['archer', 1030, 1730]]);
    group('ford', { breakAt: 0.4, extra: { wary: true } }, [['archer', 400, 1160], ['archer', 380, 1190], ['spear', 420, 1200], ['spear', 390, 1130]]);
    group('corral', { breakAt: 0.4 }, [['beast', GL.CORRAL.x - 20, GL.CORRAL.y, { den: { x: GL.CORRAL.x, y: GL.CORRAL.y, r: 220 } }], ['beast', GL.CORRAL.x + 24, GL.CORRAL.y + 16, { den: { x: GL.CORRAL.x, y: GL.CORRAL.y, r: 220 } }], ['spear', GL.CORRAL.x - 70, GL.CORRAL.y + 40], ['spear', GL.CORRAL.x - 80, GL.CORRAL.y - 30]]);
    group('pool', { breakAt: 0.35 }, [['spear', 760, 420], ['spear', 1040, 420], ['archer', 900, 430], ['archer', 820, 640], ['spear', 980, 650], ['spear', 870, 380]]);
  },
  start() { for (const l of this.lines.start) sayLine(l, 2); },
  count() { let n = 0; for (const e of G.ents) if (isFoe(e) && (e.group === 'guard' || hyp(e.x - GL.T.x, e.y - GL.T.y) < GL.R + 30)) n++; return n; },
  onWallDown(e) { if (e.team === 'n' && !G.ms.breachSaid) { G.ms.breachSaid = true; sayKey('breach', { DIR: compass(e.am) }, 3); } },
  update(dt) {
    const ms = G.ms;
    if (G.obj === 0 && anyUnitNear(GL.SGATE, 160)) completeObj();
    if (G.obj === 1 && this.ring.segs.some(s => s.dead && !s.buried)) completeObj();
    if (G.obj === 2) { ms.def = this.count(); if (ms.def === 0) completeObj(); }
    if (G.obj === 3) {
      if (!ms.reinf && (ms.reinfT -= dt) <= 0) {
        ms.reinf = true; const list = threatList(['spear', 'spear', 'spear', 'spear', 'spear', 'spear', 'archer', 'archer', 'archer', 'archer', 'beast']).filter(k => k === 'beast' || Math.random() < G.force + 0.3);
        edgeWave(list, 'highland', [[160, -20], [1640, -20]], GL.SHELF, 1); sayKey('highland', {}, 3); sfx('horn');
      }
      if (beaconStep(ms, GL.SHELF, 55, dt, 35)) completeObj();
    }
    if (G.obj === 4) holdStep();
  },
  onObj(i) {
    if (i === 1) sayKey('o1', {}, 2);
    if (i === 2) G.ms.def0 = Math.max(1, this.count());
    if (i === 3) { sayKey('o3', {}, 2); G.ms.reinfT = 10; }
    if (i === 4) holdBegin(GL.SHELF, { T: 105, hp: 1300, label: 'STARGLASS', waves: holdWaves(3, ['N', 'E', 'W']) });
  },
  onHit: holdHit,
  drawExtra() {
    // mist drifting off the pool
    for (let i = 0; i < 7; i++) { const k = (G.t * 0.05 + i / 7) % 1, x = 820 + (i * 37) % 160, y = 420 + k * 60; ctx.fillStyle = `rgba(220,230,226,${0.09 * Math.sin(k * Math.PI)})`; ctx.beginPath(); ctx.ellipse(x, y, 40 + k * 30, 16 + k * 10, 0, 0, TAU); ctx.fill(); }
  },
  marker() {
    switch (G.obj) {
      case 0: return { x: GL.SGATE.x, y: GL.SGATE.y, r: 110, label: 'SHRINE TOWN' };
      case 1: return { x: GL.T.x, y: GL.T.y + GL.R, r: 70, label: 'PALISADE' };
      case 2: return { x: GL.T.x, y: GL.T.y, r: GL.R, label: 'SHRINE TOWN' };
      case 3: return { x: GL.SHELF.x, y: GL.SHELF.y, r: 55, label: 'STARGLASS', prog: G.ms.beacon };
      case 4: return holdMarker();
    }
    return null;
  },
  sub() {
    const ms = G.ms;
    if (G.obj === 1) { const w = this.ring.segs.reduce((m, s) => s.dead || s.buried ? m : Math.min(m, s.hp / s.maxHp), 1); return { f: w, txt: `weakest wall ${Math.round(w * 100)}%` }; }
    if (G.obj === 2) return { f: clamp((ms.def ?? 1) / ms.def0, 0, 1), txt: `${ms.def ?? '?'} inside` };
    if (G.obj === 3) return beaconSub(ms);
    if (G.obj === 4) return holdSub();
    return null;
  },
  fail: holdFail,
  ledger(win) { return [['Claim grant', win ? CTX.site.grant : 0]]; },
  scout: () => [GL.SGATE, GL.T],
};
