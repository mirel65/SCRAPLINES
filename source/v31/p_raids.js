// ---------- raids ----------
// ---------- raid / claim ----------
const R = { DZ: { x: 700, y: 1810 }, FORD: { x: 575, y: 1150 }, CAMP: { x: 720, y: 440 }, SEAM: { x: 790, y: 378 }, LOOKOUT: { x: 510, y: 1040 }, HUNTERS: { x: 1060, y: 820 }, LANDER: { x: 830, y: 1880 }, PEN: { x: 880, y: 318 } };
const R_TRAIL = [[700, 1730], [650, 1520], [610, 1330], [575, 1150], [600, 960], [670, 770], [715, 600], [720, 470]];
const R_STREAM = [[-40, 1085], [220, 1130], [420, 1172], [575, 1150], [760, 1110], [960, 1150], [1180, 1200], [1440, 1165]];
const R_HUTS = [[594, 406], [697, 312], [838, 495], [620, 524], [594, 474]];
function raidLayout(flip) {
  const X = x => flip ? 1400 - x : x, P = p => ({ x: X(p.x), y: p.y }), PL = a => a.map(([x, y]) => [X(x), y]);
  const L = { flip, X }; for (const k in R) L[k] = P(R[k]);
  L.TRAIL = PL(R_TRAIL); L.STREAM = PL(R_STREAM); L.HUTS = PL(R_HUTS);
  return L;
}
function paintCamp(g, L) {
  const hr = mulberry32(77), X = L.X;
  drawFirePit(g, L.CAMP.x, L.CAMP.y, 11);
  for (const [x, y] of L.HUTS) drawHut(g, x, y, 19, hr);
  for (const [x, y] of [[686, 398], [760, 472]]) { const xx = X(x); g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.arc(xx + 3, y + 4, 4, 0, TAU); g.fill(); g.fillStyle = '#2e261b'; g.beginPath(); g.arc(xx, y, 4, 0, TAU); g.fill(); g.fillStyle = '#8a6a3c'; g.beginPath(); g.arc(xx, y, 2, 0, TAU); g.fill(); }
  g.strokeStyle = '#3d3020'; g.lineWidth = 1.5; for (const [x, y] of [[650, 360], [770, 540]]) { const xx = X(x); g.beginPath(); g.moveTo(xx - 16, y); g.lineTo(xx + 16, y); g.stroke(); for (let i = -12; i <= 12; i += 6) { g.fillStyle = '#5a4a36'; g.fillRect(xx + i - 2, y, 4, 7); } }
  g.fillStyle = '#2a2219'; for (let i = 0; i < 22; i++) { const a = i / 22 * TAU; g.beginPath(); g.arc(L.PEN.x + Math.cos(a) * 40, L.PEN.y + Math.sin(a) * 40, 2.4, 0, TAU); g.fill(); }
  const rnd = mulberry32(55);
  g.save(); g.translate(L.SEAM.x, L.SEAM.y); if (L.flip) g.scale(-1, 1);
  const pts = []; for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, r = 30 + rnd() * 14; pts.push([Math.cos(a) * r * 1.2, Math.sin(a) * r * 0.85]); }
  g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x + 4, y + 5) : g.moveTo(x + 4, y + 5)); g.fill();
  g.fillStyle = '#4a4943'; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill();
  g.strokeStyle = '#625b72'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(-36, 12); g.quadraticCurveTo(-8, -6, 12, 2); g.quadraticCurveTo(26, 8, 40, -10); g.stroke();
  g.fillStyle = '#7e778d'; for (let i = 0; i < 12; i++) { const t = i / 11, x = -34 + t * 72, y = 10 - t * 18 + Math.sin(t * 6) * 5; g.beginPath(); g.moveTo(x - 2.5, y + 2); g.lineTo(x, y - 4); g.lineTo(x + 2.5, y + 2); g.fill(); }
  g.restore();
  const s = L.flip ? -1 : 1;
  drawLeanTo(g, L.LOOKOUT.x - 8 * s, L.LOOKOUT.y - 18, 0.3 * s); drawFirePit(g, L.LOOKOUT.x + 16 * s, L.LOOKOUT.y + 10, 6);
  drawLeanTo(g, L.HUNTERS.x - 26 * s, L.HUNTERS.y - 10, -0.6 * s); drawLeanTo(g, L.HUNTERS.x + 24 * s, L.HUNTERS.y - 22, 0.5 * s); drawFirePit(g, L.HUNTERS.x, L.HUNTERS.y + 8, 7);
}
MISSIONS.raid = {
  id: 'raid', type: 'Raid',
  title: () => `Claim ${CTX.site.name}`,
  lede: () => `A survey drone pinged a kythite seam at ${CTX.site.name}, and an Oskai camp sits right on top of it. Walk up from the drop zone, push them off the seam and plant the claim beacon. Win it and the site is ours.`,
  objectives: () => ['Push up the trail to the stream ford', 'Find the Oskai camp on the seam', 'Drive the Oskai out of the camp', 'Plant the claim beacon on the kythite seam', 'Hold the claim while the crew digs in'],
  vars: () => ({ SITE: CTX.site.name }),
  lines: {
    start: [['DISPATCH', "{SITE} survey ping is solid. There's an Oskai camp sitting on it. Clear it and plant the beacon."], ['ALPHA', 'Moving up the trail. Spacing, people.'], ['MULE', "Mule's walking. Don't wait for me, I'll catch up. Eventually."]],
    o1: [['ALPHA', 'At the ford. Water is knee-deep. Watch the far bank.']],
    o2: [['ALPHA', 'Eyes on the camp. Huts, fire pit, and a rock with purple veins.'], ['DISPATCH', "That's kythite. Clear them out."]],
    o3: [['DISPATCH', 'Camp is clear. Get somebody on that seam and plant the beacon.']],
    war: [['BRAVO', 'Horns! North side, more of them!'], ['MULE', 'They want their rock back.']],
    contested: [['DISPATCH', 'Uplink stalled. Get them away from the beacon!']],
    win: [['ENGINEER', 'Excavator is on the ground and the fence posts are in. {SITE} is officially ours.'], ['DISPATCH', 'The lawyers will love it.']],
    lose: [['DISPATCH', "Everybody's off comms. Pulling the lander back."]],
    ambient: [['CHARLIE', "I'll bet those ferns are full of them."], ['DISPATCH', 'Kestrel Mining filed a survey request for {SITE} this morning. Hurry.']],
  },
  map() {
    const L = this.L = this.P = raidLayout(false);
    return { w: 1400, h: 2000, seed: CTX.site.seed, treeN: 190, brushN: 52,
      clear: [[L.DZ.x, L.DZ.y, 255, 'soil'], [L.CAMP.x, L.CAMP.y, 235, 'camp'], [L.LOOKOUT.x, L.LOOKOUT.y, 60, 'small'], [L.HUNTERS.x, L.HUNTERS.y, 70, 'small'], [L.PEN.x, L.PEN.y, 60, 'small']],
      trails: [L.TRAIL], streams: [{ pts: L.STREAM, w: 46, fords: [[L.FORD.x, L.FORD.y]] }],
      brushF: [[515, 1040, 60], [1080, 862, 46], [642, 1250, 46], [690, 700, 44], [548, 885, 44], [560, 585, 48], [892, 592, 44], [470, 1218, 40], [762, 1232, 42], [1000, 790, 38]].map(([x, y, r]) => [L.X(x), y, r]),
      obst: [...L.HUTS.map(([x, y]) => [x, y, 19]), [L.LANDER.x, L.LANDER.y, 50]], block: [...L.HUTS.map(([x, y]) => [x, y, 17]), [L.LANDER.x, L.LANDER.y, 40]],
      paint: g => { paintDZ(g, L.DZ, L.LANDER, 'DZ-2', L.flip ? 0.35 : -0.35); paintCamp(g, L); } };
  },
  setup() {
    const L = this.L, X = L.X, t = CTX.site.tier;
    const P = list => list.map(([k, x, y, ex]) => [k, X(x), y, ex]);
    G.ms = { beacon: 0, contested: false, beaconOn: false, defenders: 0, def0: 1, warT: -1, warSpawned: false, contT: -99 };
    spawnMech(L.DZ.x, L.DZ.y - 72, -Math.PI / 2);
    spawnSquads(CTX.team, L.DZ.x, L.DZ.y - 10, -Math.PI / 2);
    G.heal = { x: L.DZ.x, y: L.DZ.y, r: 170 };
    exploreCircle(L.DZ.x, L.DZ.y, 300);
    group('lookout', { breakAt: 0.5, fleeTo: 'camp', label: 'lookouts' }, P([['spear', 495, 1028], ['spear', 532, 1060], ['spear', 468, 1054], ['archer', 520, 1012], ['archer', 556, 1034]]));
    const route = [[600, 960], [575, 1150], [610, 1330], [650, 1520]].map(([x, y]) => [X(x), y]);
    group('patrol', { breakAt: 0.34, fleeTo: 'camp' }, P([['spear', 610, 1330, { route, ri: 3, rdir: 1 }], ['spear', 604, 1308, { route, ri: 3, rdir: 1 }], ['spear', 598, 1288, { route, ri: 3, rdir: 1 }]]));
    group('amb1', { breakAt: 0.34, fleeTo: 'camp' }, P([['spear', 540, 878], ['spear', 560, 896], ['spear', 532, 900], ['archer', 556, 868]]));
    group('amb2', { breakAt: 0.34, fleeTo: 'camp' }, P([['spear', 684, 692], ['spear', 700, 712], ['archer', 676, 716]]));
    group('hunters', { breakAt: 0.4 }, P([['archer', 1045, 805], ['archer', 1080, 832], ['archer', 1052, 846], ['spear', 1086, 796], ['spear', 1030, 830]]));
    const camp = [...[[690, 470], [752, 470], [700, 410], [650, 440], [782, 432], [642, 380], [762, 522], [702, 560]].map(([x, y]) => ['spear', x, y]), ...[[622, 470], [690, 352], [800, 470], [732, 330], [662, 520]].map(([x, y]) => ['archer', x, y]), ['beast', R.PEN.x, R.PEN.y]];
    if (t >= 3) camp.push(['spear', 760, 380], ['spear', 640, 500], ['spear', 720, 300], ['spear', 820, 540], ['beast', 620, 360]);
    group('camp', { breakAt: 0.4, drums: true, label: 'camp' }, P(camp));
    G.groups.war = { breakAt: 0.35, fleeTo: 'edge', label: 'war party', n0: 0, broken: false };
  },
  start() { for (const l of this.lines.start) sayLine(l, 2); },
  countDef() { const L = this.L; let n = 0; for (const e of G.ents) if (e.team === 'n' && !e.dead && !e.flee && (e.group === 'camp' || hyp(e.x - L.CAMP.x, e.y - L.CAMP.y) < 240)) n++; return n; },
  update(dt) {
    const ms = G.ms, L = this.L;
    if (G.obj === 0 && anyUnitNear(L.FORD, 110)) completeObj();
    if (G.obj === 1 && cellVisible(L.CAMP.x, L.CAMP.y)) completeObj();
    if (G.obj === 2) { ms.defenders = this.countDef(); if (ms.defenders === 0) completeObj(); }
    if (G.obj === 3) {
      if (!ms.warSpawned) { ms.warT -= dt; if (ms.warT <= 0) this.spawnWar(); }
      ms.beaconOn = anyUnitNear(L.SEAM, 50);
      ms.contested = G.ents.some(e => e.team === 'n' && !e.dead && !e.flee && hyp(e.x - L.SEAM.x, e.y - L.SEAM.y) < 95);
      if (ms.beaconOn && ms.contested && G.t - ms.contT > 20) { ms.contT = G.t; sayKey('contested', {}, 2); }
      if (ms.beaconOn && !ms.contested) ms.beacon = Math.min(1, ms.beacon + dt / 30);
      if (ms.beacon >= 1) completeObj();
    }
    if (G.obj === 4) holdStep();
  },
  onObj(i) {
    if (i === 1) sayKey('o1', {}, 2);
    if (i === 2) { sayKey('o2', {}, 2); G.ms.def0 = Math.max(1, this.countDef()); }
    if (i === 3) { sayKey('o3', {}, 2); G.ms.warT = 14; }
    if (i === 4) holdBegin(this.L.SEAM, { T: 95, hp: 1000, waves: [{ at: 6, s: 7, a: 3, dirs: ['N', 'E'] }, { at: 38, s: 8, a: 4, b: 1, dirs: ['N', 'W'] }, { at: 68, s: 10, a: 5, dirs: ['N', 'E', 'W'] }] });
  },
  onHit: holdHit,
  spawnWar() {
    const L = this.L; G.ms.warSpawned = true;
    const list = ['spear', 'spear', 'spear', 'spear', 'spear', 'spear', 'spear', 'archer', 'archer', 'archer', 'archer', 'beast'];
    const extra = Math.round(list.length * (G.threat - 1)); for (let i = 0; i < extra; i++) list.push('spear');
    for (let i = list.length - 1; i >= 0; i--) if (list[i] !== 'beast' && Math.random() > G.force) list.splice(i, 1);
    list.forEach((k, i) => { const p = [[480, -20], [980, -20]][i % 2]; spawnNative(k, p[0] + rr(-60, 60), p[1] - rr(0, 30), 'war', { alert: true, stay: true, last: { x: L.SEAM.x + rr(-30, 30), y: L.SEAM.y + rr(-30, 30) }, face: Math.PI / 2 }); });
    G.groups.war.n0 = list.length;
    sayKey('war', {}, 3); sfx('horn');
  },
  marker() {
    const L = this.L;
    switch (G.obj) {
      case 0: return { x: L.FORD.x, y: L.FORD.y, r: 70, label: 'FORD' };
      case 1: return { x: L.CAMP.x - 40 * (L.flip ? -1 : 1), y: L.CAMP.y + 50, r: 270, label: 'SEAM PING', search: true };
      case 2: return { x: L.CAMP.x, y: L.CAMP.y, r: 235, label: 'CAMP' };
      case 3: return { x: L.SEAM.x, y: L.SEAM.y, r: 50, label: 'SEAM', prog: G.ms.beacon };
      case 4: return holdMarker();
    }
    return null;
  },
  sub() {
    const ms = G.ms;
    if (G.obj === 2) return { f: clamp(ms.defenders / ms.def0, 0, 1), txt: `${ms.defenders} defending` };
    if (G.obj === 3) return { f: ms.beacon, txt: ms.contested ? 'contested' : ms.beaconOn ? Math.floor(ms.beacon * 100) + '%' : 'no one on it' };
    if (G.obj === 4) return holdSub();
    return null;
  },
  fail: holdFail,
  ledger(win) { return [['Claim grant', win ? CTX.site.grant : 0]]; },
  scout() { return [this.L.FORD, this.L.CAMP]; },
};

