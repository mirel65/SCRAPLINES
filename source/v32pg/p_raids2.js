// ---------- shared raid helpers ----------
function beaconStep(ms, P, R, dt, secs) {
  ms.beaconOn = anyUnitNear(P, R);
  ms.contested = G.ents.some(e => isFoe(e) && hyp(e.x - P.x, e.y - P.y) < R + 45);
  if (ms.beaconOn && ms.contested && G.t - (ms.contT || -99) > 20) { ms.contT = G.t; sayKey('contested', {}, 2); }
  if (ms.beaconOn && !ms.contested) ms.beacon = Math.min(1, ms.beacon + dt / secs);
  return ms.beacon >= 1;
}
const beaconSub = ms => ({ f: ms.beacon, txt: ms.contested ? 'contested' : ms.beaconOn ? Math.floor(ms.beacon * 100) + '%' : 'no one on it' });
const countNear = (P, R) => { let n = 0; for (const e of G.ents) if (isFoe(e) && hyp(e.x - P.x, e.y - P.y) < R) n++; return n; };
function drawStilts(g, x, y, r, toward) {
  g.strokeStyle = '#2e2416'; g.lineWidth = 2.4;
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; g.beginPath(); g.moveTo(x + Math.cos(a) * r * 0.9, y + Math.sin(a) * r * 0.9); g.lineTo(x + Math.cos(a) * r * 1.15 + 3, y + Math.sin(a) * r * 1.15 + 4); g.stroke(); }
  if (toward) { const a = Math.atan2(toward.y - y, toward.x - x); g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = '#4f4231'; g.fillRect(r * 0.6, -5, 60, 10); g.strokeStyle = 'rgba(30,22,14,.7)'; g.lineWidth = 1; for (let k = r * 0.6; k < r * 0.6 + 60; k += 5) { g.beginPath(); g.moveTo(k, -5); g.lineTo(k, 5); g.stroke(); } g.restore(); }
}
function drawCanoe(g, x, y, a) { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(3, 3, 22, 6, 0, 0, TAU); g.fill(); g.fillStyle = '#4a3a26'; g.beginPath(); g.ellipse(0, 0, 22, 6, 0, 0, TAU); g.fill(); g.fillStyle = '#2e2416'; g.beginPath(); g.ellipse(0, 0, 17, 3.5, 0, 0, TAU); g.fill(); g.restore(); }
function drawLonghouse(g, x, y, w, h) {
  g.fillStyle = 'rgba(0,0,0,.42)'; g.beginPath(); g.ellipse(x + 6, y + 8, w, h, 0, 0, TAU); g.fill();
  g.fillStyle = '#54462f'; g.beginPath(); g.ellipse(x, y, w, h, 0, 0, TAU); g.fill();
  g.strokeStyle = 'rgba(34,27,17,.6)'; g.lineWidth = 1; for (let i = -w + 6; i < w; i += 5) { const hh = h * Math.sqrt(Math.max(0, 1 - (i / w) ** 2)); g.beginPath(); g.moveTo(x + i, y - hh); g.lineTo(x + i * 0.98, y); g.lineTo(x + i, y + hh); g.stroke(); }
  g.strokeStyle = '#3a2f20'; g.lineWidth = 3; g.beginPath(); g.moveTo(x - w * 0.85, y); g.lineTo(x + w * 0.85, y); g.stroke();
  g.fillStyle = 'rgba(200,190,160,.55)'; for (const s of [-1, 1]) { g.beginPath(); g.arc(x + s * w * 0.88, y, 3, 0, TAU); g.fill(); }
}
function paintSeam(g, x, y, s) {
  g.save(); g.translate(x, y); g.scale(s || 1, s || 1);
  g.fillStyle = 'rgba(120,100,160,.16)'; g.beginPath(); g.arc(0, 0, 40, 0, TAU); g.fill();
  g.strokeStyle = '#625b72'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(-30, 10); g.quadraticCurveTo(-6, -8, 10, 2); g.quadraticCurveTo(22, 8, 32, -8); g.stroke(); g.lineCap = 'butt';
  g.fillStyle = '#8a82a0'; for (let i = 0; i < 12; i++) { const t = i / 11, px = -28 + t * 60, py = 8 - t * 16 + Math.sin(t * 6) * 5; g.beginPath(); g.moveTo(px - 2.5, py + 2); g.lineTo(px, py - 5); g.lineTo(px + 2.5, py + 2); g.fill(); }
  g.restore();
}

// ---------- Blackwater Bend: river village ----------
const VB = { DZ: { x: 700, y: 1830 }, LANDER: { x: 830, y: 1900 }, FORD: { x: 600, y: 1182 }, BRIDGE: { x: 960, y: 1182 }, VIL: { x: 790, y: 810 }, BAR: { x: 880, y: 1168 }, FORD_N: { x: 640, y: 1075 }, BRIDGE_N: { x: 935, y: 1080 } };
const VB_RIVER = [[-40, 560], [200, 610], [380, 760], [470, 950], [560, 1150], [700, 1250], [880, 1240], [1030, 1130], [1120, 950], [1210, 760], [1300, 640], [1440, 600]];
const VB_HUTS = [[700, 720], [870, 700], [945, 830], [690, 895], [845, 945], [625, 800], [785, 615], [965, 715]];
const VB_STILTS = [[545, 885], [600, 1075], [765, 1178], [995, 1100], [1078, 872]];
MISSIONS.village = {
  id: 'village', type: 'Raid',
  title: () => 'Claim Blackwater Bend',
  lede: () => 'An Oskai fishing village sits inside the Blackwater bend, half of it on stilts over the water. Cross the river at the ford or their rope bridge, break the village, then plant the beacon on the gravel bar. They have war canoes.',
  objectives: () => ['Cross the Blackwater', 'Find the village', 'Break the village', 'Plant the beacon on the black-sand bar', 'Hold the bar while the dredge comes in'],
  vars: () => ({ SITE: 'Blackwater Bend' }),
  lines: {
    start: [['DISPATCH', 'Blackwater Bend. Village on the far bank, seam on the gravel bar in the bend. Ford on the left, rope bridge on the right.'], ['{S}', "Water's moving fast. Don't wade where they can shoot you."], ['MULE', 'If I go in that river, I am not coming out.']],
    o1: [['{S}', 'Across. Boots are full of river. Moving on the village.']],
    o2: [['{S}', 'Eyes on the village. Huts on stilts, nets everywhere, a big longhouse in the middle.']],
    o3: [['DISPATCH', 'Village is broken. Get someone on that gravel bar and plant the beacon.']],
    canoes: [['{S}', 'Canoes! Coming down the river from both ends!'], ['MULE', 'Boats. Of course they have boats.']],
    contested: [['DISPATCH', 'Uplink stalled. Get them off the bar!']],
    win: [['ENGINEER', 'Dredge barge is in the water and the pumps are running. Blackwater Bend is ours.'], ['DISPATCH', 'Somebody fish the Mule out if she fell in.']],
    lose: [['DISPATCH', 'Pulling the lander back. The Bend stays theirs.']],
    ambient: [['CHARLIE', 'Something big just moved in the water.'], ['{S}', 'Reeds on both banks. Perfect for archers. Great.']],
  },
  map() {
    return { w: 1400, h: 2000, seed: 4411, treeN: 175, brushN: 40,
      clear: [[VB.DZ.x, VB.DZ.y, 255, 'soil'], [VB.VIL.x, VB.VIL.y, 270, 'camp'], [560, 1300, 70, 'small'], [990, 1300, 70, 'small']],
      trails: [[[700, 1760], [660, 1500], [620, 1320], [600, 1182], [640, 1060], [720, 920], [790, 840]], [[700, 1760], [820, 1480], [930, 1320], [960, 1182], [920, 1040], [850, 900]]],
      streams: [{ pts: VB_RIVER, w: 130, fords: [[VB.FORD.x, VB.FORD.y]], bridges: [[VB.BRIDGE.x, VB.BRIDGE.y]] }],
      brushF: [[520, 1000, 52], [655, 1210, 40], [1040, 1065, 46], [440, 760, 44], [560, 1270, 46], [990, 1288, 44], [1150, 1050, 40], [380, 640, 40]],
      obst: [...VB_HUTS.map(([x, y]) => [x, y, 18]), ...VB_STILTS.map(([x, y]) => [x, y, 18]), [VB.VIL.x, VB.VIL.y, 38], [VB.LANDER.x, VB.LANDER.y, 50]],
      block: [...VB_HUTS.map(([x, y]) => [x, y, 16]), [VB.VIL.x, VB.VIL.y, 34], [VB.LANDER.x, VB.LANDER.y, 40]],
      paint(g) {
        paintDZ(g, VB.DZ, VB.LANDER, 'DZ-5');
        const hr = mulberry32(41);
        for (const [x, y] of VB_STILTS) { drawStilts(g, x, y, 18, VB.VIL); drawHut(g, x, y, 18, hr); }
        for (const [x, y] of VB_HUTS) drawHut(g, x, y, 18, hr);
        drawLonghouse(g, VB.VIL.x, VB.VIL.y, 58, 32);
        for (const [x, y] of [[740, 760], [880, 860], [700, 640]]) drawFirePit(g, x, y, 8);
        g.strokeStyle = '#3d3020'; g.lineWidth = 1.5; for (const [x, y] of [[660, 980], [900, 1020], [600, 900]]) { g.beginPath(); g.moveTo(x - 18, y); g.lineTo(x + 18, y); g.stroke(); g.fillStyle = '#7a8a80'; for (let i = -14; i <= 14; i += 6) g.fillRect(x + i - 1.5, y, 3, 7); }
        for (const [x, y, a] of [[700, 1195, 0.1], [730, 1205, -0.1], [1010, 1140, -0.7], [520, 960, 1.2]]) drawCanoe(g, x, y, a);
        g.fillStyle = 'rgba(120,112,96,.7)'; g.beginPath(); g.ellipse(VB.BAR.x, VB.BAR.y + 6, 62, 26, -0.05, 0, TAU); g.fill();
        g.fillStyle = 'rgba(80,74,62,.8)'; const rnd = mulberry32(7); for (let i = 0; i < 70; i++) { const a = rnd() * TAU, d = Math.sqrt(rnd()); g.beginPath(); g.arc(VB.BAR.x + Math.cos(a) * d * 56, VB.BAR.y + 6 + Math.sin(a) * d * 22, 1.5 + rnd() * 2, 0, TAU); g.fill(); }
        paintSeam(g, VB.BAR.x, VB.BAR.y + 4, 0.8);
      } };
  },
  setup() {
    G.ms = { beacon: 0, contested: false, beaconOn: false, canoeT: -1, canoes: false, def0: 1 };
    spawnMech(VB.DZ.x, VB.DZ.y - 72, -Math.PI / 2);
    spawnSquads(CTX.team, VB.DZ.x, VB.DZ.y - 10, -Math.PI / 2);
    G.heal = { x: VB.DZ.x, y: VB.DZ.y, r: 170 };
    exploreCircle(VB.DZ.x, VB.DZ.y, 300);
    group('reeds', { breakAt: 0.4 }, [['archer', 560, 1268], ['archer', 590, 1285], ['archer', 975, 1292], ['archer', 1005, 1272], ['spear', 575, 1305], ['spear', 990, 1312]]);
    group('bridge', { breakAt: 0.34, fleeTo: 'edge' }, [['spear', 935, 1095], ['spear', 960, 1110], ['archer', 990, 1085]]);
    group('stilts', { breakAt: 0.3 }, VB_STILTS.slice(0, 4).map(([x, y]) => ['spear', x + 22, y - 18]));
    const vil = []; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, r = 90 + (i % 3) * 30; vil.push(['spear', VB.VIL.x + Math.cos(a) * r, VB.VIL.y + Math.sin(a) * r]); }
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + 0.3; vil.push(['archer', VB.VIL.x + Math.cos(a) * 190, VB.VIL.y + Math.sin(a) * 160]); }
    vil.push(['beast', 905, 640]);
    group('village', { breakAt: 0.38, drums: true, label: 'village' }, vil);
    G.groups.canoes = { breakAt: 0.3, fleeTo: 'edge', label: 'canoes', n0: 0, broken: false };
  },
  start() { for (const l of this.lines.start) sayLine(l, 2); },
  count() { let n = 0; for (const e of G.ents) if (isFoe(e) && (e.group === 'village' || hyp(e.x - VB.VIL.x, e.y - VB.VIL.y) < 200)) n++; return n; },
  launchCanoes(gid) {
    const ms = G.ms; ms.canoes = true; gid = gid || 'canoes';
    if (!G.groups[gid]) G.groups[gid] = { breakAt: 0.3, fleeTo: 'edge', label: 'canoes', n0: 0, broken: false };
    const W = [[-20, 560], [200, 610], [380, 760], [470, 950], [560, 1150], [700, 1250], [810, 1240]];
    const Ea = [[1440, 600], [1300, 640], [1210, 760], [1120, 950], [1030, 1130], [940, 1205]];
    let n = 0, want = Math.max(4, Math.round(10 * G.threat * G.force));
    for (let i = 0; i < want; i++) { const route = i % 2 ? Ea : W, p = route[0]; spawnNative('spear', p[0] + rr(-20, 20) - (i % 2 ? -1 : 1) * i * 12, p[1] + rr(-14, 14), gid, { canoe: true, route, ri: 1, rdir: 1, routeEnd: { x: VB.BAR.x, y: VB.BAR.y } }); n++; }
    G.groups[gid].n0 = n; if (gid === 'canoes') { sayKey('canoes', {}, 3); sfx('horn'); }
  },
  update(dt) {
    const ms = G.ms;
    if (G.obj === 0 && (anyUnitNear(VB.FORD_N, 115) || anyUnitNear(VB.BRIDGE_N, 115))) completeObj();
    if (G.obj === 1 && cellVisible(VB.VIL.x, VB.VIL.y)) completeObj();
    if (G.obj === 2) { ms.def = this.count(); if (ms.def === 0) completeObj(); }
    if (G.obj === 3) {
      if (!ms.canoes && (ms.canoeT -= dt) <= 0) this.launchCanoes();
      if (beaconStep(ms, VB.BAR, 50, dt, 30)) completeObj();
    }
    if (G.obj === 4) holdStep();
  },
  onObj(i) {
    if (i === 1) sayKey('o1', {}, 2); if (i === 2) { sayKey('o2', {}, 2); G.ms.def0 = Math.max(1, this.count()); } if (i === 3) { sayKey('o3', {}, 2); G.ms.canoeT = 12; }
    if (i === 4) holdBegin(VB.BAR, { T: 95, hp: 1000, label: 'BAR', waves: [{ at: 8, s: 6, a: 3, dirs: ['N'] }, { at: 40, canoes: true }, { at: 70, s: 9, a: 4, b: 1, dirs: ['N', 'E', 'W'] }] });
  },
  onHit: holdHit,
  marker() {
    switch (G.obj) {
      case 0: return { x: VB.FORD_N.x, y: VB.FORD_N.y, r: 90, label: 'FAR BANK' };
      case 1: return { x: VB.VIL.x, y: VB.VIL.y + 40, r: 280, label: 'VILLAGE', search: true };
      case 2: return { x: VB.VIL.x, y: VB.VIL.y, r: 270, label: 'VILLAGE' };
      case 3: return { x: VB.BAR.x, y: VB.BAR.y, r: 50, label: 'GRAVEL BAR', prog: G.ms.beacon };
      case 4: return holdMarker();
    }
    return null;
  },
  sub() { const ms = G.ms; if (G.obj === 2) return { f: clamp((ms.def ?? 1) / ms.def0, 0, 1), txt: `${ms.def ?? '?'} defending` }; if (G.obj === 3) return beaconSub(ms); if (G.obj === 4) return holdSub(); return null; },
  fail: holdFail,
  ledger(win) { return [['Claim grant', win ? CTX.site.grant : 0]]; },
  scout: () => [VB.FORD, VB.VIL],
};

// ---------- Old Quarry 3: the pit, then the tunnels ----------
const QY = { DZ: { x: 700, y: 1840 }, LANDER: { x: 830, y: 1910 }, P: { x: 700, y: 900 }, PORTAL: { x: 700, y: 585 }, ROAD: { x: 600, y: 1130 } };
const QY_HUTS = [[600, 840], [790, 820], [640, 990], [810, 980]];
const MINE_CAVE = {
  nodes: [[700, 1520], [700, 1180], [700, 820], [700, 420], [330, 1180], [1020, 1180], [1120, 960], [380, 820], [300, 560], [500, 400], [1080, 640], [900, 820]],
  tubes: [
    [700, 1580, 700, 1180, 108, 'rail'], [700, 1180, 700, 820, 108, 'rail'], [700, 820, 700, 470, 96, 'rail'],
    [700, 1180, 330, 1180, 40], [700, 1180, 1020, 1180, 40], [1020, 1180, 1120, 960, 40],
    [700, 820, 380, 820, 42], [380, 820, 300, 560, 38], [300, 560, 500, 400, 38], [500, 400, 600, 385, 38],
    [700, 820, 900, 820, 42], [900, 820, 1080, 640, 42], [1120, 960, 1080, 640, 36],
  ],
  rooms: [[700, 1520, 72], [700, 1180, 74], [700, 820, 74], [700, 340, 150], [330, 1180, 76], [1120, 960, 86], [1080, 640, 84], [300, 560, 40], [775, 1010, 34], [625, 640, 34]],
  links: [[0, 1], [1, 2], [2, 3], [1, 4], [1, 5], [5, 6], [2, 7], [7, 8], [8, 9], [9, 3], [2, 11], [11, 10], [6, 10]],
  lamps: [[650, 1420], [750, 1300], [650, 1060], [750, 940], [650, 700], [750, 560]],
  exits: [[300, 560], [1120, 960], [330, 1180]],
};
const MQ = { E: { x: 700, y: 1490 }, J1: { x: 700, y: 1180 }, J2: { x: 700, y: 820 }, D: { x: 700, y: 340 }, SEAM: { x: 700, y: 262 } };
function mineSpec() {
  return { w: 1400, h: 1600, seed: 5513, treeN: 0, brushN: 0, cave: MINE_CAVE,
    paint(g) {
      const gr = g.createLinearGradient(0, 1600, 0, 1420); gr.addColorStop(0, 'rgba(210,200,170,.35)'); gr.addColorStop(1, 'rgba(210,200,170,0)'); g.fillStyle = gr; g.fillRect(630, 1420, 140, 180);
      g.fillStyle = 'rgba(140,120,190,.12)'; g.beginPath(); g.ellipse(700, 250, 140, 50, 0, 0, TAU); g.fill();
      for (const [x, s] of [[620, 0.9], [700, 1.2], [790, 0.9]]) paintSeam(g, x, 230 + Math.abs(x - 700) * 0.2, s);
      for (const [x, y] of [[1060, 620], [1100, 660], [1080, 600], [1050, 670]]) { g.fillStyle = '#4a4943'; g.beginPath(); g.arc(x, y, 8, 0, TAU); g.fill(); }
      g.fillStyle = 'rgba(140,120,190,.18)'; g.beginPath(); g.arc(1080, 640, 30, 0, TAU); g.fill();
      for (const [x, y, a] of [[790, 1012, 0.3], [612, 642, -0.2], [360, 1190, 1.2], [1130, 990, 0.6]]) { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(-9, -7, 22, 18); g.fillStyle = '#4a3e2c'; g.fillRect(-11, -9, 22, 18); g.fillStyle = '#5a5248'; g.fillRect(-8, -6, 16, 12); g.restore(); }
      g.strokeStyle = '#3d3020'; g.lineWidth = 3; for (const [x, y] of [[420, 830], [900, 830], [330, 1150], [1110, 930]]) { g.beginPath(); g.moveTo(x - 14, y - 10); g.lineTo(x + 12, y + 8); g.moveTo(x + 10, y - 12); g.lineTo(x - 8, y + 10); g.stroke(); }
    } };
}
MISSIONS.mine = {
  id: 'mine', type: 'Raid',
  title: () => 'Clear Old Quarry 3',
  lede: () => 'An abandoned human mine. The Oskai moved into the quarry pit and the tunnels under it. Fight down the haul road, clear the pit, take the adit, then go underground. The side tunnels are too tight for Old Mule, so the squads go where she cannot.',
  objectives: () => ['Fight down the haul road into the pit', 'Clear the quarry floor', 'Secure the mine entrance', 'Push down the haulage gallery', 'Clear the deep stope', 'Plant the claim beacon on the seam', 'Hold the stope while the engineers shore it up'],
  vars: () => ({ SITE: 'Old Quarry 3' }),
  lines: {
    start: [['DISPATCH', 'Old Quarry 3. Somebody dug it out, went bust and left. The Oskai moved in. Seam is deep underground.'], ['MULE', 'Mines. I hate mines. Low ceilings.']],
    o1: [['{S}', 'In the pit. Huts made of old truck panels down here.']],
    o2: [['DISPATCH', 'Pit is clear. Take the adit entrance in the cliff face.']],
    o3: [['{S}', 'Entrance secure. It is black as tar in there.'], ['DISPATCH', 'Lights on. Everyone goes in together.']],
    underground: [['MULE', 'Main gallery is wide enough for me. The side tunnels are not. Squads, those are yours.']],
    o4: [['{S}', 'Big junction. Old ore carts, rails, and I can hear them breathing.']],
    o5: [['DISPATCH', 'Deep stope is clear. That purple wall is the seam. Plant the beacon.']],
    shrine: [['{S}', 'More of them coming out of the side tunnels!']],
    contested: [['DISPATCH', 'Uplink is stalled. Clear the stope!']],
    win: [['ENGINEER', 'Props are in and the hoist is running. Old Quarry 3 is ours.'], ['DISPATCH', 'Good work down there. Come up for air.']],
    lose: [['DISPATCH', 'Pull everyone out. We lost the mine.']],
    ambient: [['{S}', 'Drip, drip, drip. I hate this place.'], ['MULE', 'Scraping the ceiling. Sorry, girl.'], ['CHARLIE', 'Old graffiti on the wall. Kestrel Mining, 2194.']],
  },
  map() {
    return { w: 1400, h: 2000, seed: 5512, treeN: 160, brushN: 40,
      clear: [[QY.DZ.x, QY.DZ.y, 255, 'soil'], [QY.P.x, QY.P.y, 300, 'quarry'], [700, 610, 110, 'small']],
      roads: [{ pts: [[700, 1760], [660, 1500], [600, 1300], [560, 1160], [600, 1040], [680, 960], [700, 900]], w: 34 }],
      trails: [[[420, 1000], [200, 1100], [-20, 1180]], [[980, 900], [1200, 980], [1420, 1000]]],
      noTree: (x, y, r) => y - r < cliffEdgeY(x) + 30,
      obst: (() => { const o = []; for (let x = 20; x < 1400; x += 64) for (let y = 40; y < 500; y += 70) if (y < cliffEdgeY(x) - 30 && Math.abs(x - 700) > 40) o.push([x, y, 42]); o.push([630, 515, 30], [770, 515, 30], [470, 720, 26], [905, 1010, 30], [QY.LANDER.x, QY.LANDER.y, 50], ...QY_HUTS.map(([x, y]) => [x, y, 16])); return o; })(),
      block: [[470, 720, 20], [905, 1010, 26], [QY.LANDER.x, QY.LANDER.y, 40], ...QY_HUTS.map(([x, y]) => [x, y, 14])],
      paint(g) {
        paintCliff(g, 700, true);
        for (let i = 0; i < 4; i++) { const w = 560 - i * 110, h = 420 - i * 86; g.fillStyle = ['rgba(64,61,52,.7)', 'rgba(58,55,47,.75)', 'rgba(52,49,42,.8)', 'rgba(46,43,37,.85)'][i]; rrect(g, QY.P.x - w / 2, QY.P.y - h / 2, w, h, 40 - i * 6); g.fill(); g.strokeStyle = 'rgba(160,150,128,.18)'; g.lineWidth = 2; g.stroke(); }
        const hr = mulberry32(12); for (const [x, y] of QY_HUTS) { drawHut(g, x, y, 16, hr); g.fillStyle = 'rgba(110,112,104,.6)'; g.fillRect(x - 10, y - 4, 20, 7); }
        g.save(); g.translate(470, 720); g.rotate(0.7); g.strokeStyle = '#5a3a1e'; g.lineWidth = 4; g.strokeRect(-22, -22, 44, 44); g.beginPath(); g.moveTo(-22, -22); g.lineTo(40, 60); g.moveTo(22, -22); g.lineTo(60, 40); g.stroke(); g.strokeStyle = '#3a2614'; g.lineWidth = 2; g.beginPath(); g.arc(50, 50, 12, 0, TAU); g.stroke(); g.restore();
        g.save(); g.translate(905, 1010); g.rotate(-0.5); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(-30, -14, 66, 34); g.fillStyle = '#5a3a1e'; g.fillRect(-34, -18, 66, 34); g.fillStyle = '#3a2614'; g.fillRect(10, -16, 20, 30); g.restore();
        for (const [x, y] of [[700, 900], [610, 900]]) drawFirePit(g, x, y, 9);
        g.fillStyle = '#2a2016'; for (let y = cliffEdgeY(700); y < 640; y += 11) g.fillRect(687, y, 26, 3.5);
        paintDZ(g, QY.DZ, QY.LANDER, 'DZ-3');
      } };
  },
  setup() {
    G.ms = { phase: 1, beacon: 0, contested: false, beaconOn: false, enterT: 0, shrineSent: false };
    spawnMech(QY.DZ.x, QY.DZ.y - 72, -Math.PI / 2);
    spawnSquads(CTX.team, QY.DZ.x, QY.DZ.y - 10, -Math.PI / 2);
    G.heal = { x: QY.DZ.x, y: QY.DZ.y, r: 170 };
    exploreCircle(QY.DZ.x, QY.DZ.y, 300);
    group('road', { breakAt: 0.4 }, [['spear', 590, 1310], ['spear', 615, 1290], ['archer', 640, 1320], ['spear', 560, 1335]]);
    group('rimW', { breakAt: 0.4 }, [['archer', 430, 980], ['archer', 445, 1030], ['archer', 420, 930]]);
    group('rimE', { breakAt: 0.4 }, [['archer', 985, 860], ['archer', 1000, 905], ['archer', 965, 815]]);
    const pit = []; for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, r = 60 + (i % 3) * 40; pit.push(['spear', QY.P.x + Math.cos(a) * r, QY.P.y + Math.sin(a) * r]); }
    pit.push(['archer', 640, 860], ['archer', 760, 860], ['archer', 650, 960], ['archer', 760, 950], ['beast', 700, 820]);
    group('pit', { breakAt: 0.38, drums: true, label: 'pit camp' }, pit);
    group('portal', { breakAt: 0.25 }, [['spear', 655, 615], ['spear', 745, 615], ['spear', 700, 645], ['spear', 640, 655], ['spear', 760, 655], ['archer', 700, 605], ['archer', 620, 625]]);
  },
  start() { for (const l of this.lines.start) sayLine(l, 2); },
  countPit() { let n = 0; for (const e of G.ents) if (isFoe(e) && e.group !== 'portal' && (e.group === 'pit' || hyp(e.x - QY.P.x, e.y - QY.P.y) < 200)) n++; return n; },
  enterMine() {
    const ms = G.ms; ms.phase = 2;
    G.ents = G.ents.filter(e => !e.dead && (e.kind === 'mech' || e.kind === 'soldier' || e.kind === 'pony' || e.kind === 'veh'));
    G.bullets = []; G.projs = []; G.fx = []; G.wrecks = []; G.spawnQ = []; G.groups = {}; G.rings = []; G.airship = null; G.texts = []; G.armed = null;
    buildMap(mineSpec()); mapCanvases();
    const m = G.mech; if (m && !m.dead) { m.x = 700; m.y = 1440; m.face = m.aim = -Math.PI / 2; m.order = { type: 'hold', x: 700, y: 1440 }; m.nav = null; }
    G.squads.forEach((sq, i) => { const cx = 650 + (i % 2) * 100, cy = 1500 + Math.floor(i / 2) * 40; sq.order = { type: 'hold', x: cx, y: cy }; for (const s of sq.members) if (!s.dead) { s.x = cx + FORM[s.slot][0]; s.y = cy + FORM[s.slot][1]; s.nav = null; s.target = null; } });
    G.heal = null;
    exploreCircle(700, 1500, 120);
    group('alc1', { breakAt: 0.3 }, [['spear', 780, 1000], ['spear', 790, 1020], ['spear', 770, 1025]]);
    group('alc2', { breakAt: 0.3 }, [['spear', 620, 630], ['spear', 610, 650], ['spear', 632, 655]]);
    group('w1', { breakAt: 0.35 }, [['spear', 320, 1160], ['spear', 345, 1200], ['spear', 300, 1195], ['spear', 355, 1165], ['archer', 300, 1150], ['archer', 330, 1215]]);
    group('e1', { breakAt: 0.35 }, [['spear', 1110, 940], ['spear', 1135, 975], ['spear', 1100, 985], ['spear', 1150, 945], ['archer', 1120, 920], ['archer', 1145, 1000]]);
    group('shrine', { breakAt: 0.35 }, [['spear', 1070, 620], ['spear', 1095, 660], ['spear', 1060, 665], ['spear', 1105, 625], ['spear', 1080, 690], ['archer', 1080, 600], ['archer', 1110, 650]]);
    const deep = []; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, r = 50 + (i % 2) * 50; deep.push(['spear', MQ.D.x + Math.cos(a) * r, MQ.D.y + Math.sin(a) * r * 0.7]); }
    deep.push(['archer', 620, 280], ['archer', 780, 280], ['archer', 600, 380], ['archer', 800, 380], ['beast', 700, 300]);
    group('deep', { breakAt: 0.35, drums: true, label: 'deep stope' }, deep);
    finalizeGroups();
    if (m) centerOn(m); updVision();
    banner('Underground', 'Push down the haulage gallery'); sayKey('underground', {}, 3); sfx('clank');
  },
  update(dt) {
    const ms = G.ms;
    if (ms.phase === 1) {
      if (G.obj === 0 && anyUnitNear(QY.ROAD, 110)) completeObj();
      if (G.obj === 1) { ms.def = this.countPit(); if (ms.def <= 0) completeObj(); }
      if (G.obj === 2 && !ms.enterT && countNear(QY.PORTAL, 150) === 0 && anyUnitNear(QY.PORTAL, 90)) { completeObj(); ms.enterT = G.t + 2.5; }
      if (ms.enterT && G.t >= ms.enterT) this.enterMine();
      return;
    }
    if (G.obj === 3 && anyUnitNear(MQ.J2, 90)) completeObj();
    if (G.obj === 4) { ms.def = countNear(MQ.D, 200); if (ms.def === 0) completeObj(); }
    if (G.obj === 5) {
      if (!ms.shrineSent && G.t > ms.beaconT0 + 6) { ms.shrineSent = true; for (const gid of ['shrine', 'e1', 'w1']) alertGroup(gid, MQ.SEAM.x, MQ.SEAM.y); sayKey('shrine', {}, 3); sfx('drums'); }
      if (beaconStep(ms, MQ.SEAM, 55, dt, 30)) completeObj();
    }
    if (G.obj === 6) holdStep();
  },
  edgeAt(d) { if (G.ms.phase !== 2) return edgePoint(d); const p = pick(MINE_CAVE.exits); return { x: p[0], y: p[1], j: 8 }; },
  onObj(i) {
    if (i === 1) sayKey('o1', {}, 2); if (i === 2) sayKey('o2', {}, 2); if (i === 3) sayKey('o3', {}, 2); if (i === 4) sayKey('o4', {}, 2); if (i === 5) { sayKey('o5', {}, 2); G.ms.beaconT0 = G.t; }
    if (i === 6) holdBegin({ x: MQ.SEAM.x, y: MQ.SEAM.y + 30 }, { T: 90, hp: 900, label: 'STOPE', waves: [{ at: 6, s: 6, a: 2, dirs: ['T'] }, { at: 34, s: 8, a: 3, dirs: ['T', 'T'] }, { at: 64, s: 10, a: 4, dirs: ['T', 'T', 'T'] }] });
  },
  onHit: holdHit,
  marker() {
    switch (G.obj) {
      case 0: return { x: QY.ROAD.x, y: QY.ROAD.y, r: 80, label: 'HAUL ROAD' };
      case 1: return { x: QY.P.x, y: QY.P.y, r: 290, label: 'QUARRY FLOOR' };
      case 2: return { x: QY.PORTAL.x, y: QY.PORTAL.y, r: 90, label: 'ADIT' };
      case 3: return { x: MQ.J2.x, y: MQ.J2.y, r: 80, label: 'JUNCTION' };
      case 4: return { x: MQ.D.x, y: MQ.D.y, r: 150, label: 'DEEP STOPE' };
      case 5: return { x: MQ.SEAM.x, y: MQ.SEAM.y, r: 55, label: 'SEAM', prog: G.ms.beacon };
      case 6: return holdMarker();
    }
    return null;
  },
  sub() { const ms = G.ms; if ((G.obj === 1 || G.obj === 4) && ms.def !== undefined) return { f: clamp(ms.def / 15, 0, 1), txt: `${ms.def} still fighting` }; if (G.obj === 5) return beaconSub(ms); if (G.obj === 6) return holdSub(); return null; },
  fail: holdFail,
  ledger(win) { return [['Claim grant', win ? CTX.site.grant : 0]]; },
  scout: () => [QY.ROAD, QY.P],
};

// ---------- Thornback Rise: the stronghold ----------
const FT = { C: { x: 800, y: 620 }, R: 290, DZ: { x: 800, y: 1840 }, LANDER: { x: 930, y: 1910 }, FOOT: { x: 800, y: 1060 }, SEAM: { x: 800, y: 560 }, LONG: { x: 800, y: 492 }, CORRAL: { x: 965, y: 640 } };
const FT_HUTS = (() => { const o = []; for (const d of [200, 240, 300, 335, 25, 150]) o.push([FT.C.x + Math.cos(d * Math.PI / 180) * 128, FT.C.y + Math.sin(d * Math.PI / 180) * 128]); for (const d of [185, 210, 235, 305, 330, 140, 60, 115]) o.push([FT.C.x + Math.cos(d * Math.PI / 180) * 215, FT.C.y + Math.sin(d * Math.PI / 180) * 215]); return o; })();
const FT_TOWERS = [Math.PI / 2 - 0.3, Math.PI / 2 + 0.3, 0.05, Math.PI - 0.05, -Math.PI / 2 + 0.55, -Math.PI / 2 - 0.55];
MISSIONS.fort = {
  id: 'fort', type: 'Assault',
  title: () => 'Storm Thornback Rise',
  lede: () => 'The biggest Oskai stronghold we have found, built around the only starglass outcrop on the survey. A palisade around the whole rise, watchtowers, a Thornback corral and their shrine on the crystal. Bullets chew through the logs slowly. Rockets, grenades, Breachers and a walker kick are faster. Once the beacon is in, every Oskai in the valley will come to take it back.',
  objectives: () => ['Reach the foot of the rise', 'Breach the palisade', 'Break the war band inside', 'Plant the beacon on the starglass', 'Hold the outcrop until the crew lands'],
  vars: () => ({ SITE: 'Thornback Rise' }),
  lines: {
    start: [['DISPATCH', 'Thornback Rise. Walls, towers, a corral full of Thornbacks. This is the big one.'], ['MULE', 'Logs. I can kick logs.'], ['{S}', 'Towers on the wall. Archers up top. Keep your heads down on the approach.']],
    o1: [['{S}', 'At the foot of the rise. That gate is solid, and they will pour out of it.'], ['DISPATCH', 'Blow a hole in that palisade. Rockets, grenades or the Mule.']],
    breach: [['{S}', 'Wall is down! Breach on the {DIR} side!'], ['MULE', "There's your door."]],
    o3: [['DISPATCH', 'The war band is broken. Get a beacon on that crystal.'], ['{S}', 'It is glowing. The rock is actually glowing.']],
    reinf: [['{S}', 'More of them coming over the back of the rise!'], ['DISPATCH', 'Every Oskai in the valley is coming. Hold that beacon.']],
    contested: [['DISPATCH', 'Uplink stalled. Clear the outcrop!']],
    win: [['ENGINEER', 'Saw gantry is down and cutting. Thornback Rise is ours.'], ['DISPATCH', 'I did not think we could take it. Kestrel is going to hate us.']],
    lose: [['DISPATCH', 'Pull back to the lander. The Rise holds.']],
    ambient: [['{S}', 'Drums from up on the rise. They know we are coming.'], ['MULE', 'Those Thornbacks smell like wet leather and bad decisions.']],
  },
  map() {
    return { w: 1600, h: 2000, seed: 6613, treeN: 220, brushN: 50,
      clear: [[FT.DZ.x, FT.DZ.y, 255, 'soil'], [FT.C.x, FT.C.y, 420, 'camp'], [380, 1020, 70, 'small'], [1250, 1150, 60, 'small']],
      trails: [[[800, 1760], [760, 1500], [830, 1260], [800, 1060], [800, 930]], [[800, 220], [760, 100], [790, -20]], [[380, 1020], [160, 1100], [-20, 1060]], [[1250, 1150], [1450, 1200], [1620, 1180]]],
      brushF: [[700, 1380, 46], [900, 1200, 46], [600, 1100, 44], [1050, 1000, 44], [450, 900, 44], [1150, 860, 40]],
      obst: [...FT_HUTS.map(([x, y]) => [x, y, 18]), [FT.LONG.x, FT.LONG.y, 44], [FT.LANDER.x, FT.LANDER.y, 50]],
      block: [...FT_HUTS.map(([x, y]) => [x, y, 16]), [FT.LONG.x, FT.LONG.y, 40], [FT.LANDER.x, FT.LANDER.y, 40]],
      paint(g) {
        paintRise(g, FT.C, FT.R);
        const hr = mulberry32(66); for (const [x, y] of FT_HUTS) drawHut(g, x, y, 18, hr);
        drawLonghouse(g, FT.LONG.x, FT.LONG.y, 72, 38);
        g.fillStyle = '#4a4943'; for (let i = 0; i < 7; i++) { const a = Math.PI + i / 6 * Math.PI; g.beginPath(); g.arc(FT.SEAM.x + Math.cos(a) * 40, FT.SEAM.y + 10 + Math.sin(a) * 22, 6, 0, TAU); g.fill(); }
        paintOutcrop(g, FT.SEAM.x, FT.SEAM.y + 8, 0.62, { seed: 6613, shrine: true });
        g.fillStyle = '#2a2219'; for (let i = 0; i < 26; i++) { const a = i / 26 * TAU; g.beginPath(); g.arc(FT.CORRAL.x + Math.cos(a) * 62, FT.CORRAL.y + Math.sin(a) * 62, 3, 0, TAU); g.fill(); }
        for (const [x, y] of [[800, 640], [700, 600], [880, 560]]) drawFirePit(g, x, y, 9);
        drawLeanTo(g, 360, 1010, 0.3); drawLeanTo(g, 400, 1035, -0.4); drawFirePit(g, 385, 1050, 7);
        g.fillStyle = '#5a4630'; g.fillRect(1236, 1136, 28, 28); g.strokeStyle = '#2e2416'; g.lineWidth = 2; g.strokeRect(1236, 1136, 28, 28);
        paintDZ(g, FT.DZ, FT.LANDER, 'DZ-9');
      } };
  },
  setup() {
    G.ms = { beacon: 0, contested: false, beaconOn: false, reinfT: -1, reinf: false, breachSaid: false };
    spawnMech(FT.DZ.x, FT.DZ.y - 72, -Math.PI / 2);
    spawnSquads(CTX.team, FT.DZ.x, FT.DZ.y - 10, -Math.PI / 2);
    G.heal = { x: FT.DZ.x, y: FT.DZ.y, r: 170 };
    exploreCircle(FT.DZ.x, FT.DZ.y, 300);
    const rg = addRing({ cx: FT.C.x, cy: FT.C.y, R: FT.R, team: 'n', style: 'vahlen', gates: [Math.PI / 2] });
    G.groups.towers = { breakAt: 0, fleeTo: 'edge', label: 'towers', n0: 0, broken: false };
    for (const a of FT_TOWERS) addTower(FT.C.x + Math.cos(a) * FT.R, FT.C.y + Math.sin(a) * FT.R, 'towers');
    const keep = []; const rnd = mulberry32(5);
    for (let i = 0; i < 20; i++) { const a = rnd() * TAU, r = 60 + rnd() * 160; keep.push(['spear', FT.C.x + Math.cos(a) * r, FT.C.y + Math.sin(a) * r]); }
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + 0.2; keep.push(['archer', FT.C.x + Math.cos(a) * 235, FT.C.y + Math.sin(a) * 235, { keep: rg }]); }
    for (let i = 0; i < 3; i++) keep.push(['beast', FT.CORRAL.x + (i - 1) * 30, FT.CORRAL.y + (i % 2) * 20]);
    group('keep', { breakAt: 0.3, drums: true, label: 'war band' }, keep);
    group('trailA', { breakAt: 0.35 }, [['spear', 745, 1410], ['spear', 770, 1430], ['spear', 750, 1440], ['archer', 780, 1400], ['spear', 730, 1425]]);
    group('trailB', { breakAt: 0.35 }, [['spear', 830, 1170], ['spear', 855, 1185], ['spear', 835, 1195], ['archer', 870, 1165], ['archer', 820, 1160]]);
    group('hunt', { breakAt: 0.4 }, [['archer', 370, 1000], ['archer', 395, 1040], ['archer', 360, 1045], ['archer', 410, 1005], ['spear', 380, 1070], ['spear', 345, 1020]]);
    group('lookout', { breakAt: 0.4 }, [['archer', 1245, 1145], ['archer', 1258, 1158], ['archer', 1270, 1140]]);
  },
  start() { for (const l of this.lines.start) sayLine(l, 2); },
  count() { let n = 0; for (const e of G.ents) if (isFoe(e) && hyp(e.x - FT.C.x, e.y - FT.C.y) < FT.R + 30) n++; return n; },
  onWallDown(e) { if (e.team === 'n' && !G.ms.breachSaid) { G.ms.breachSaid = true; sayKey('breach', { DIR: compass(e.am) }, 3); } },
  update(dt) {
    const ms = G.ms;
    if (G.obj === 0 && anyUnitNear(FT.FOOT, 130)) completeObj();
    if (G.obj === 1 && G.rings[0].segs.some(s => s.dead)) completeObj();
    if (G.obj === 2) { ms.def = this.count(); if (ms.def === 0) completeObj(); }
    if (G.obj === 3) {
      if (!ms.reinf && (ms.reinfT -= dt) <= 0) {
        ms.reinf = true; const list = ['spear', 'spear', 'spear', 'spear', 'spear', 'spear', 'spear', 'spear', 'archer', 'archer', 'archer', 'archer', 'beast'];
        for (let i = list.length - 1; i >= 0; i--) if (list[i] !== 'beast' && Math.random() > G.force) list.splice(i, 1);
        G.groups.reinf = { breakAt: 0.3, fleeTo: 'edge', label: 'reinforcements', n0: list.length, broken: false };
        list.forEach((k, i) => spawnNative(k, 700 + (i % 5) * 50, -20 - Math.floor(i / 5) * 30, 'reinf', { alert: true, stay: true, last: { x: FT.SEAM.x, y: FT.SEAM.y }, face: Math.PI / 2 }));
        sayKey('reinf', {}, 3); sfx('horn');
      }
      if (beaconStep(ms, FT.SEAM, 55, dt, 35)) completeObj();
    }
    if (G.obj === 4) holdStep();
  },
  onObj(i) {
    if (i === 1) sayKey('o1', {}, 2); if (i === 2) G.ms.def0 = Math.max(1, this.count()); if (i === 3) { sayKey('o3', {}, 2); G.ms.reinfT = 10; }
    if (i === 4) holdBegin(FT.SEAM, { T: 105, hp: 1300, label: 'STARGLASS', waves: [{ at: 14, s: 7, a: 3, b: 1, dirs: ['N'] }, { at: 50, s: 8, a: 4, dirs: ['W', 'E'] }, { at: 84, s: 9, a: 4, b: 1, dirs: ['N', 'E', 'W'] }] });
  },
  onHit: holdHit,
  marker() {
    switch (G.obj) {
      case 0: return { x: FT.FOOT.x, y: FT.FOOT.y, r: 90, label: 'FOOT OF THE RISE' };
      case 1: return { x: FT.C.x, y: FT.C.y + FT.R, r: 70, label: 'PALISADE' };
      case 2: return { x: FT.C.x, y: FT.C.y, r: FT.R, label: 'STRONGHOLD' };
      case 3: return { x: FT.SEAM.x, y: FT.SEAM.y, r: 55, label: 'STARGLASS', prog: G.ms.beacon };
      case 4: return holdMarker();
    }
    return null;
  },
  sub() {
    const ms = G.ms;
    if (G.obj === 1) { const rg = G.rings[0], w = rg.segs.reduce((m, s) => s.dead ? m : Math.min(m, s.hp / s.maxHp), 1); return { f: w, txt: `weakest wall ${Math.round(w * 100)}%` }; }
    if (G.obj === 2) return { f: clamp((ms.def ?? 1) / (ms.def0 || 1), 0, 1), txt: `${ms.def ?? '?'} inside` };
    if (G.obj === 3) return beaconSub(ms);
    if (G.obj === 4) return holdSub();
    return null;
  },
  fail: holdFail,
  ledger(win) { return [['Claim grant', win ? CTX.site.grant : 0]]; },
  scout: () => [FT.FOOT, FT.C],
};
