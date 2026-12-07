// ================= the Great Settlement: the largest Oskai town on the survey =================
const GS = { DZ: { x: 900, y: 2070 }, LANDER: { x: 1030, y: 2140 }, C: { x: 900, y: 790 }, RO: 540, RI: 250, FOOT: { x: 900, y: 1470 }, CAMP: { x: 900, y: 790 }, FORD: { x: 900, y: 1390 } };
const GS_HUTS = (() => { const o = [], rnd = mulberry32(4401); for (let i = 0; i < 46; i++) { const a = rnd() * TAU, r = GS.RI + 70 + rnd() * (GS.RO - GS.RI - 130); if (Math.abs(angDiff(a, Math.PI / 2)) < 0.28) continue; const x = GS.C.x + Math.cos(a) * r, y = GS.C.y + Math.sin(a) * r; if (o.some(([px, py]) => hyp(px - x, py - y) < 46)) continue; o.push([x, y]); } return o; })();
const GS_PENS = [[GS.C.x - 380, GS.C.y + 120], [GS.C.x + 390, GS.C.y + 80]];
const GS_TOWERS_O = [Math.PI / 2 - 0.3, Math.PI / 2 + 0.3, 0, Math.PI, -Math.PI / 4, -3 * Math.PI / 4, Math.PI / 4, 3 * Math.PI / 4];
const GS_TOWERS_I = [-Math.PI / 2 - 0.35, -Math.PI / 2 + 0.35, Math.PI / 2 - 0.5, Math.PI / 2 + 0.5];
MISSIONS.great = {
  id: 'great', type: 'Assault',
  title: () => 'Storm the Great Settlement',
  lede: () => 'The largest Oskai settlement on the survey, twice the size of Thornback Rise. Two rings of palisade, towers on both, Thornback pens, and a great house over a starglass vein. The inner gate faces north, away from us. Breach the outer wall, break the war band, breach the inner wall, take the great house and hold it. Win this and the Oskai will attack our sites far less often.',
  objectives: () => ['Reach the foot of the settlement', 'Breach the outer palisade', 'Break the war band in the outer ring', 'Breach the inner palisade', 'Take the great house', 'Hold the great house until the crew lands'],
  vars: () => ({ SITE: 'the Great Settlement' }),
  lines: {
    start: [['DISPATCH', 'The Great Settlement. Two walls, towers, Thornback pens. Take it one ring at a time.']],
    o1: [['{S}', 'At the foot of the settlement. Outer gate ahead.']],
    breach: [['{S}', 'The wall is open on the {DIR} side.']],
    o2: [['DISPATCH', 'We are inside the outer ring. Break the war band.']],
    o3: [['DISPATCH', 'Outer ring is ours. The inner wall is next.']],
    o4: [['DISPATCH', 'Inner wall is open. Get to the great house.']],
    reinf: [['{S}', 'More of them coming over the north wall.']],
    contested: [['DISPATCH', 'Clear the great house first.']],
    win: [['ENGINEER', 'We are down and the beacon is live. The settlement is ours.'], ['DISPATCH', 'The Oskai will think twice now.']],
    lose: [['DISPATCH', 'Pull back to the lander.']],
  },
  map() {
    this.P = GS;
    const obst = [...GS_HUTS.map(([x, y]) => [x, y, 18]), [GS.C.x, GS.C.y - 70, 46], [GS.C.x - 260, GS.C.y - 330, 40], [GS.C.x + 270, GS.C.y - 320, 40], [GS.LANDER.x, GS.LANDER.y, 50]];
    return { w: 1800, h: 2200, seed: 4401, treeN: 320, brushN: 70,
      clear: [[GS.DZ.x, GS.DZ.y, 255, 'soil'], [GS.C.x, GS.C.y, GS.RO + 120, 'camp'], [280, 1330, 70, 'small'], [1540, 1280, 70, 'small']],
      trails: [[[900, 1990], [860, 1730], [930, 1530], [900, 1390]], [[900, 190], [880, -10], [900, -20]], [[340, 790], [100, 830], [-20, 790]], [[1460, 790], [1700, 750], [1820, 790]]],
      brushF: [[780, 1630, 48], [1020, 1590, 48], [700, 1430, 46], [1120, 1430, 46], [500, 1330, 46], [1300, 1330, 46]],
      obst, block: obst.map(([x, y, r]) => [x, y, r * 0.9]),
      paint(g) {
        paintRise(g, GS.C, GS.RO + 40);
        const hr = mulberry32(77); for (const [x, y] of GS_HUTS) drawHut(g, x, y, 18, hr);
        drawLonghouse(g, GS.C.x, GS.C.y - 70, 120, 56); drawLonghouse(g, GS.C.x - 260, GS.C.y - 330, 80, 40); drawLonghouse(g, GS.C.x + 270, GS.C.y - 320, 80, 40);
        paintOutcrop(g, GS.C.x, GS.C.y + 40, 0.7, { seed: 4401, shrine: true });
        for (const [px, py] of GS_PENS) { g.fillStyle = '#2a2219'; for (let i = 0; i < 26; i++) { const a = i / 26 * TAU; g.beginPath(); g.arc(px + Math.cos(a) * 60, py + Math.sin(a) * 60, 3, 0, TAU); g.fill(); } }
        for (const [x, y] of [[GS.C.x - 120, GS.C.y + 380], [GS.C.x + 140, GS.C.y + 360], [GS.C.x, GS.C.y + 120], [GS.C.x - 400, GS.C.y - 120], [GS.C.x + 410, GS.C.y - 140]]) drawFirePit(g, x, y, 10);
        drawLeanTo(g, 270, 1320, 0.3); drawLeanTo(g, 1550, 1270, -0.3);
        paintDZ(g, GS.DZ, GS.LANDER, 'DZ-11');
      } };
  },
  setup() {
    G.ms = { beacon: 0, contested: false, beaconOn: false, breachSaid: false, def: 0, def0: 1, reinf: false };
    opsStart(GS.DZ);
    this.outer = addRing({ cx: GS.C.x, cy: GS.C.y, R: GS.RO, team: 'n', style: 'vahlen', gates: [Math.PI / 2] });
    this.inner = addRing({ cx: GS.C.x, cy: GS.C.y, R: GS.RI, team: 'n', style: 'vahlen', gates: [-Math.PI / 2], hpMul: 1.3 });
    G.groups.towers = { breakAt: 0, fleeTo: 'edge', label: 'towers', n0: 0, broken: false };
    for (const a of GS_TOWERS_O) addTower(GS.C.x + Math.cos(a) * GS.RO, GS.C.y + Math.sin(a) * GS.RO, 'towers');
    for (const a of GS_TOWERS_I) addTower(GS.C.x + Math.cos(a) * GS.RI, GS.C.y + Math.sin(a) * GS.RI, 'towers');
    const rnd = mulberry32(9), band = (n, kind, ex) => { const o = []; for (let i = 0; i < n; i++) { const a = rnd() * TAU, r = GS.RI + 50 + rnd() * (GS.RO - GS.RI - 100); o.push([kind, GS.C.x + Math.cos(a) * r, GS.C.y + Math.sin(a) * r, ex]); } return o; };
    group('outerS', { breakAt: 0.3, drums: true, label: 'war band' }, [...band(12, 'spear'), ...band(5, 'archer'), ['beast', GS_PENS[0][0], GS_PENS[0][1]], ['beast', GS_PENS[1][0], GS_PENS[1][1]]]);
    group('outerN', { breakAt: 0.3, label: 'war band' }, [...band(9, 'spear'), ...band(5, 'archer'), ['beast', GS_PENS[0][0] + 30, GS_PENS[0][1] + 20]]);
    const inner = []; for (let i = 0; i < 12; i++) { const a = rnd() * TAU, r = 40 + rnd() * 150; inner.push(['spear', GS.C.x + Math.cos(a) * r, GS.C.y + Math.sin(a) * r]); }
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + 0.3; inner.push(['archer', GS.C.x + Math.cos(a) * 200, GS.C.y + Math.sin(a) * 200, { keep: this.inner }]); }
    inner.push(['beast', GS.C.x - 60, GS.C.y + 100], ['beast', GS.C.x + 70, GS.C.y + 90]);
    group('inner', { breakAt: 0.25, label: 'guard' }, inner);
    group('trail1', { breakAt: 0.35 }, [['spear', 860, 1730], ['spear', 885, 1755], ['archer', 840, 1710], ['spear', 910, 1720], ['archer', 890, 1690]]);
    group('trail2', { breakAt: 0.35 }, [['spear', 930, 1530], ['spear', 950, 1550], ['archer', 970, 1520], ['spear', 900, 1550]]);
    group('hunters', { breakAt: 0.4 }, [['archer', 280, 1320], ['archer', 300, 1345], ['spear', 260, 1350], ['spear', 310, 1310]]);
    group('lookout', { breakAt: 0.4 }, [['archer', 1540, 1270], ['archer', 1560, 1290], ['spear', 1520, 1300]]);
  },
  start() { for (const l of this.lines.start) sayLine(l, 2); },
  countBand() { return G.ents.filter(e => isFoe(e) && hyp(e.x - GS.C.x, e.y - GS.C.y) > GS.RI + 10 && hyp(e.x - GS.C.x, e.y - GS.C.y) < GS.RO + 30).length; },
  onWallDown(e) { if (e.team === 'n' && (!G.ms.breachSaid || e.ring === this.inner && !G.ms.innerSaid)) { if (e.ring === this.inner) G.ms.innerSaid = true; G.ms.breachSaid = true; sayKey('breach', { DIR: compass(e.am) }, 3); } },
  update(dt) {
    const ms = G.ms;
    if (G.obj === 0 && anyUnitNear(GS.FOOT, 150)) completeObj();
    if (G.obj === 1 && this.outer.segs.some(s => s.dead)) completeObj();
    if (G.obj === 2) { ms.def = this.countBand(); if (ms.def <= 2) completeObj(); }
    if (G.obj === 3 && this.inner.segs.some(s => s.dead)) completeObj();
    if (G.obj === 4) {
      if (!ms.reinf) { ms.reinf = true; edgeWave(threatList(['spear', 'spear', 'spear', 'spear', 'spear', 'spear', 'archer', 'archer', 'archer', 'beast']).filter(k => k === 'beast' || Math.random() < G.force), 'reinf', [[800, -20], [1000, -20]], GS.C, 6); sayKey('reinf', {}, 3); sfx('horn'); }
      if (beaconStep(ms, GS.C, 60, dt, 40)) completeObj();
    }
    if (G.obj === 5) holdStep();
  },
  onObj(i) {
    if (i <= 4) sayKey('o' + i, {}, 2);
    if (i === 2) G.ms.def0 = Math.max(1, this.countBand());
    if (i === 5) holdBegin(GS.C, { T: 100, hp: 1500, label: 'GREAT HOUSE', waves: [{ at: 12, s: 8, a: 4, b: 1, dirs: ['N'] }, { at: 48, s: 9, a: 5, dirs: ['W', 'E'] }, { at: 80, s: 10, a: 5, b: 1, dirs: ['N', 'E', 'W'] }] });
  },
  onHit: holdHit,
  marker() {
    switch (G.obj) {
      case 0: return { x: GS.FOOT.x, y: GS.FOOT.y, r: 100, label: 'SETTLEMENT' };
      case 1: return { x: GS.C.x, y: GS.C.y + GS.RO, r: 80, label: 'OUTER GATE' };
      case 2: return { x: GS.C.x, y: GS.C.y, r: GS.RO, label: 'OUTER RING' };
      case 3: return { x: GS.C.x, y: GS.C.y + GS.RI, r: 70, label: 'INNER WALL' };
      case 4: return { x: GS.C.x, y: GS.C.y, r: 60, label: 'GREAT HOUSE', prog: G.ms.beacon };
      case 5: return holdMarker();
    }
    return null;
  },
  sub() {
    const ms = G.ms, weak = rg => rg.segs.reduce((m, s) => s.dead ? m : Math.min(m, s.hp / s.maxHp), 1);
    if (G.obj === 1) { const w = weak(this.outer); return { f: w, txt: `weakest outer wall ${Math.round(w * 100)}%` }; }
    if (G.obj === 2) return { f: clamp(ms.def / ms.def0, 0, 1), txt: `${ms.def} in the outer ring` };
    if (G.obj === 3) { const w = weak(this.inner); return { f: w, txt: `weakest inner wall ${Math.round(w * 100)}%` }; }
    if (G.obj === 4) return beaconSub(ms);
    if (G.obj === 5) return holdSub();
    return null;
  },
  fail: holdFail,
  ledger(win) { return [['Settlement grant', win ? 400000 : 0]]; },
  scout: () => [GS.FOOT, GS.C],
};

// ================= Thornback hunt: four wild Thornbacks in a valley =================
const TH = { DZ: { x: 700, y: 1820 }, LANDER: { x: 830, y: 1890 }, CAMP: { x: 900, y: 820 }, DRONE: { x: 520, y: 420 } };
const TH_STREAM = [[-40, 1250], [300, 1210], [560, 1260], [800, 1200], [1100, 1240], [1440, 1200]];
MISSIONS.hunt = {
  id: 'hunt', type: 'Hunt',
  title: () => 'Thornback hunt',
  lede: () => 'Four wild Thornbacks, no riders, wrecked a Kestrel survey camp in this valley. Find the camp, kill the four animals and recover the survey drone they knocked out of the air. Oskai hunters work this valley too.',
  objectives: () => ['Find the wrecked survey camp', 'Kill the four Thornbacks', 'Recover the survey drone'],
  vars: () => ({}),
  lines: {
    start: [['DISPATCH', 'Four wild Thornbacks. Kill them and bring back the drone.']],
    o1: [['{S}', 'Found the camp. Tents flattened, tracks everywhere.']],
    beastDown: [['{S}', 'One Thornback down.'], ['MULE', 'That one is down.']],
    o2: [['DISPATCH', 'All four are down. The drone signal is north-west of you.']],
    contested: [['{S}', 'Cannot get the drone with them on us.']],
    win: [['DISPATCH', 'Drone recovered. Kestrel will be glad to hear it.']],
    lose: [['DISPATCH', 'Pull back to the lander.']],
  },
  map() {
    return { w: 1400, h: 2000, seed: 6100 + (CTX.c.id % 5), treeN: 200, brushN: 60,
      clear: [[TH.DZ.x, TH.DZ.y, 240, 'soil'], [TH.CAMP.x, TH.CAMP.y, 130, 'small'], [TH.DRONE.x, TH.DRONE.y, 70, 'small'], [700, 1000, 200, 'soil'], [800, 560, 160, 'soil']],
      streams: [{ pts: TH_STREAM, w: 48, fords: [[560, 1260], [1100, 1240]] }],
      trails: [[[700, 1740], [660, 1500], [560, 1260], [640, 1060], [900, 860]]],
      brushF: [[420, 1000, 50], [1000, 1080, 50], [560, 760, 46], [1060, 640, 46], [380, 600, 44], [880, 420, 44]],
      obst: [[TH.LANDER.x, TH.LANDER.y, 50]], block: [[TH.LANDER.x, TH.LANDER.y, 40]],
      paint: g => {
        paintDZ(g, TH.DZ, TH.LANDER, 'DZ-3', -0.35);
        const C0 = TH.CAMP; for (const [dx, dy, a] of [[-40, -10, 0.5], [30, 20, -0.8], [10, -40, 1.6]]) { g.save(); g.translate(C0.x + dx, C0.y + dy); g.rotate(a); g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(-14, -8, 32, 20); g.fillStyle = '#5d6e7a'; g.beginPath(); g.moveTo(-16, -10); g.lineTo(14, -6); g.lineTo(18, 10); g.lineTo(-12, 8); g.closePath(); g.fill(); g.restore(); }
        for (const [x, y] of [[C0.x + 50, C0.y - 20], [C0.x - 20, C0.y + 40]]) prop(g, 'crate', x, y);
        g.strokeStyle = 'rgba(30,26,20,.5)'; g.lineWidth = 3; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(C0.x + rr(-60, 60), C0.y + rr(-60, 60)); g.lineTo(C0.x + rr(-120, 120), C0.y + rr(-120, 120)); g.stroke(); }
        const D = TH.DRONE; g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(D.x - 12, D.y - 6, 28, 16); g.fillStyle = '#6a6c63'; g.fillRect(D.x - 14, D.y - 8, 28, 14); g.strokeStyle = '#3a3b36'; g.lineWidth = 2; g.beginPath(); g.moveTo(D.x - 22, D.y - 14); g.lineTo(D.x + 22, D.y + 12); g.moveTo(D.x + 22, D.y - 14); g.lineTo(D.x - 22, D.y + 12); g.stroke();
        drawLeanTo(g, 380, 1000, 0.4); drawFirePit(g, 400, 1030, 7);
      } };
  },
  setup() {
    G.ms = { beasts: [], beacon: 0, downSaid: 0 };
    opsStart(TH.DZ);
    G.groups.herd = { breakAt: 0, fleeTo: 'edge', label: 'Thornbacks', n0: 4, broken: false };
    const spots = [[700, 1040, [[600, 980], [820, 1060], [700, 1120]]], [1040, 980, [[980, 900], [1120, 1020]]], [620, 680, [[540, 620], [700, 740], [800, 600]]], [880, 520, [[820, 460], [960, 560]]]];
    for (const [x, y, route] of spots) G.ms.beasts.push(spawnNative('beast', x, y, 'herd', { wild: true, route, ri: 0, rdir: 1 }));
    group('hunters', { breakAt: 0.4 }, [['archer', 370, 990], ['archer', 395, 1015], ['archer', 360, 1030], ['spear', 405, 980], ['spear', 380, 1045]]);
    group('ridge', { breakAt: 0.4 }, [['archer', 1050, 640], ['archer', 1070, 660], ['spear', 1040, 670]]);
  },
  start() { for (const l of this.lines.start) sayLine(l, 2); },
  update(dt) {
    const ms = G.ms, down = ms.beasts.filter(b => b.dead).length;
    if (down > ms.downSaid) { ms.downSaid = down; if (down < 4) sayKey('beastDown', {}, 1); }
    if (G.obj === 0 && cellVisible(TH.CAMP.x, TH.CAMP.y)) completeObj();
    if (G.obj === 1 && down >= 4) completeObj();
    if (G.obj === 2 && beaconStep(ms, TH.DRONE, 50, dt, 12)) endGame(true);
  },
  onObj(i) { sayKey('o' + i, {}, 2); },
  marker() {
    const ms = G.ms;
    if (G.obj === 0) return { x: TH.CAMP.x, y: TH.CAMP.y, r: 140, label: 'SURVEY CAMP', search: true };
    if (G.obj === 1) { const b = ms.beasts.find(x => !x.dead && x.seen); return b ? { x: b.x, y: b.y, r: 40, label: 'THORNBACK' } : { x: 800, y: 800, r: 300, label: 'THORNBACKS', search: true }; }
    if (G.obj === 2) return { x: TH.DRONE.x, y: TH.DRONE.y, r: 50, label: 'DRONE', prog: ms.beacon };
    return null;
  },
  sub() { const ms = G.ms; if (G.obj === 1) { const n = ms.beasts.filter(b => !b.dead).length; return { f: n / 4, txt: `${n} Thornback${n === 1 ? '' : 's'} left` }; } if (G.obj === 2) return beaconSub(ms); return null; },
  fail: () => false,
  ledger(win) { return [['Kestrel fee', win ? 100000 : 0], ['Hides', win ? 20000 : 0]]; },
  scout: () => [TH.CAMP],
};

// ================= survey sweep: three sensors in Oskai country =================
const SV = { DZ: { x: 700, y: 1820 }, LANDER: { x: 830, y: 1890 }, P: [{ x: 420, y: 1350 }, { x: 980, y: 950 }, { x: 560, y: 480 }] };
MISSIONS.survey = {
  id: 'survey', type: 'Escort',
  title: () => 'Survey sweep',
  lede: () => 'Walk three Kestrel surveyors to three sensor sites in Oskai country. A surveyor has to stand at each site for fifteen seconds to set the sensor up, and nobody hostile can be close while they work. Then bring them back to the lander.',
  objectives: () => ['Set up the first sensor', 'Set up the second sensor', 'Set up the third sensor', 'Bring the surveyors back to the lander'],
  vars: () => ({}),
  lines: {
    start: [['DISPATCH', 'Three surveyors, three sensors. Keep them close and keep them alive.']],
    o1: [['DISPATCH', 'First sensor is up. The second site is north-east.']],
    o2: [['DISPATCH', 'Second sensor is up. Last one is north-west.']],
    o3: [['DISPATCH', 'All three sensors are up. Bring the surveyors home.']],
    crewDown: [['DISPATCH', 'We lost a surveyor.']],
    contested: [['{S}', 'They cannot work with hostiles this close.']],
    win: [['DISPATCH', 'Surveyors are aboard. Good work.']],
    lose: [['DISPATCH', 'We lost all the surveyors. Pull back.']],
  },
  map() {
    return { w: 1400, h: 2000, seed: 6300 + (CTX.c.id % 5), treeN: 220, brushN: 60,
      clear: [[SV.DZ.x, SV.DZ.y, 240, 'soil'], ...SV.P.map(p => [p.x, p.y, 80, 'small']), [880, 1500, 60, 'small'], [1100, 600, 60, 'small']],
      trails: [[[700, 1740], [560, 1500], [420, 1350], [700, 1150], [980, 950], [780, 700], [560, 480]]],
      brushF: [[300, 1250, 48], [560, 1220, 46], [900, 1060, 48], [1080, 860, 46], [660, 600, 46], [420, 420, 44]],
      obst: [[SV.LANDER.x, SV.LANDER.y, 50]], block: [[SV.LANDER.x, SV.LANDER.y, 40]],
      paint: g => { paintDZ(g, SV.DZ, SV.LANDER, 'DZ-2', -0.35); for (const p of SV.P) { g.strokeStyle = 'rgba(220,178,78,.45)'; g.setLineDash([6, 6]); g.lineWidth = 2; g.beginPath(); g.arc(p.x, p.y, 46, 0, TAU); g.stroke(); g.setLineDash([]); g.fillStyle = '#4c4e47'; g.fillRect(p.x - 4, p.y - 4, 8, 8); } drawLeanTo(g, 880, 1490, 0.3); drawFirePit(g, 900, 1520, 7); drawLeanTo(g, 1100, 590, -0.4); } };
  },
  setup() {
    G.ms = { beacon: 0, crew: [], saved: 0 };
    opsStart(SV.DZ);
    G.ms.crew = spawnCrew(['Ilse', 'Moreno', 'Takeda'], SV.DZ.x, SV.DZ.y - 40, true);
    group('camp1', { breakAt: 0.4 }, [['spear', 880, 1490], ['spear', 905, 1510], ['archer', 870, 1520], ['spear', 860, 1500]]);
    group('site2', { breakAt: 0.35 }, [['spear', 1040, 920], ['spear', 1060, 950], ['archer', 1080, 900], ['spear', 1020, 980], ['archer', 1000, 900]]);
    group('camp3', { breakAt: 0.4 }, [['archer', 1100, 590], ['archer', 1120, 610], ['spear', 1080, 620], ['spear', 1110, 570]]);
    group('site3', { breakAt: 0.35 }, [['spear', 520, 440], ['spear', 600, 440], ['archer', 560, 400], ['spear', 540, 520], ['beast', 460, 380]]);
  },
  start() { for (const l of this.lines.start) sayLine(l, 2); },
  update(dt) {
    const ms = G.ms;
    if (G.obj < 3) {
      for (const c of ms.crew) if (!c.dead) { const f = nearestFriend(c); if (f) { const P = SV.P[G.obj], near = hyp(f.x - P.x, f.y - P.y) < 90; c.post = near ? { x: P.x + rr(-6, 6), y: P.y + rr(-6, 6) } : { x: f.x + rr(-16, 16), y: f.y + 20 }; } }
      if (workStep(ms, SV.P[G.obj], 46, dt, 15, ms.crew)) { ms.beacon = 0; completeObj(); }
    } else { crewFollow(ms.crew, SV.DZ, ms); if (crewAlive(ms.crew) === 0 && ms.saved > 0) endGame(true); }
  },
  onObj(i) {
    sayKey('o' + i, {}, 2);
    if (i === 1) edgeWave(threatList(['spear', 'spear', 'spear', 'archer', 'archer']).filter(() => Math.random() < G.force + 0.2), 'amb1', [[1420, 1100]], SV.P[1], 4);
    if (i === 2) edgeWave(threatList(['spear', 'spear', 'spear', 'spear', 'archer', 'archer']).filter(() => Math.random() < G.force + 0.2), 'amb2', [[-20, 500], [700, -20]], SV.P[2], 4);
  },
  onCrewDown() { sayKey('crewDown', {}, 2); },
  marker() { const ms = G.ms; if (G.obj < 3) { const P = SV.P[G.obj]; return { x: P.x, y: P.y, r: 46, label: `SENSOR ${G.obj + 1}`, prog: ms.beacon }; } return { x: SV.DZ.x, y: SV.DZ.y, r: 100, label: 'LANDER' }; },
  sub() { const ms = G.ms; if (G.obj < 3) return { f: ms.beacon, txt: ms.contested ? 'hostiles too close' : ms.beaconOn ? `setting up ${Math.floor(ms.beacon * 100)}%` : `${crewAlive(ms.crew)} surveyors · bring one to the site` }; return { f: 0, txt: `${ms.saved} aboard · ${crewAlive(ms.crew)} walking` }; },
  fail: () => crewAlive(G.ms.crew) === 0 && G.ms.saved === 0,
  ledger(win) { return [['Kestrel fee', win ? 95000 : 0], ['Per surveyor home', win ? G.ms.saved * 15000 : 0]]; },
  scout: () => [SV.P[0], SV.P[1]],
};

// ================= outpost relief: a Kestrel outpost under siege =================
const RL = { DZ: { x: 700, y: 1820 }, LANDER: { x: 830, y: 1890 }, OUT: { x: 700, y: 520 }, LZ: { x: 700, y: 600 } };
MISSIONS.relief = {
  id: 'relief', type: 'Relief',
  title: () => 'Relieve the Kestrel outpost',
  lede: () => 'An Oskai war band has a Kestrel pump outpost surrounded. Four workers are shut in the pump house and the wire is holding for now, but it will not hold for long. Fight through, break the siege, then hold the landing beacon until the Kestrel lander gets the workers out. Every worker we save pays extra.',
  objectives: () => ['Reach the outpost', 'Break the siege', 'Hold until the Kestrel lander is down'],
  vars: () => ({}),
  lines: {
    start: [['DISPATCH', 'Kestrel outpost under siege to the north. Get there before the wire goes.']],
    o1: [['{S}', 'At the outpost. They are all around it.']],
    o2: [['DISPATCH', 'Siege is broken. Their lander is coming in. Hold the beacon.']],
    crewDown: [['DISPATCH', 'We lost one of the Kestrel workers.']],
    crewWire: [['DISPATCH', 'They are inside the wire. We lost one of the Kestrel workers.']],
    win: [['DISPATCH', 'Kestrel lander is up with their people. Good work.']],
    lose: [['DISPATCH', 'Pull back to our lander.']],
  },
  map() {
    const sheds = [[620, 470], [790, 480], [650, 590]];
    return { w: 1400, h: 2000, seed: 6500 + (CTX.c.id % 5), treeN: 220, brushN: 55,
      clear: [[RL.DZ.x, RL.DZ.y, 240, 'soil'], [RL.OUT.x, RL.OUT.y, 300, 'camp']],
      trails: [[[700, 1740], [660, 1480], [720, 1200], [680, 940], [700, 700]]],
      brushF: [[520, 1260, 48], [880, 1100, 48], [500, 900, 46], [900, 820, 46]],
      obst: [...sheds.map(([x, y]) => [x, y, 22]), [RL.LANDER.x, RL.LANDER.y, 50]], block: sheds.map(([x, y]) => [x, y, 18]),
      paint: g => { paintDZ(g, RL.DZ, RL.LANDER, 'DZ-4', -0.35); const s0 = ctx; ctx = g; for (const [x, y] of sheds) gable(x, y, 44, 30, '#5a5d50'); prop(g, 'tank', 760, 400, { r: 16 }); prop(g, 'tank', 790, 380, { r: 12 }); stencilAt('KESTREL', 700, 650, 14, 'rgba(160,190,200,.45)'); ctx = s0; } };
  },
  setup() {
    // the four workers sit in the pump house until the siege is broken; if we are slow, or the wire goes, they start dying
    G.ms = { workers: [], workersN: 4, loseT: 0, hold: null };
    opsStart(RL.DZ);
    this.ring = addRing({ cx: RL.OUT.x, cy: RL.OUT.y, R: 150, team: 'p', style: 'wire', gates: [Math.PI / 2] });
    const ring = (n, r0, k, gid) => { const o = []; for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (i / n - 0.5) * 2.8 + rr(-0.1, 0.1), r = r0 + rr(-20, 20); o.push([k[i % k.length], RL.OUT.x + Math.cos(a) * r, RL.OUT.y + Math.sin(a) * r]); } return o; };
    group('siegeN', { breakAt: 0.3, drums: true, label: 'siege' }, ring(10, 250, ['spear', 'spear', 'archer'], 'siegeN'));
    group('siegeW', { breakAt: 0.3 }, [['spear', 470, 620], ['spear', 450, 650], ['archer', 430, 600], ['spear', 480, 690], ['archer', 440, 560]]);
    group('siegeE', { breakAt: 0.3 }, [['spear', 940, 620], ['spear', 960, 650], ['archer', 980, 600], ['spear', 930, 690], ['beast', 1000, 560]]);
    group('trail', { breakAt: 0.4 }, [['spear', 720, 1200], ['spear', 740, 1220], ['archer', 700, 1230]]);
  },
  start() { for (const l of this.lines.start) sayLine(l, 2); },
  update(dt) {
    const ms = G.ms;
    if (G.obj < 2 && ms.workersN > 0) {
      const breached = this.ring.segs.some(s => s.dead), every = breached ? 14 : G.t > 150 ? 30 : 0;
      if (every && !ms.loseT) ms.loseT = G.t + every;
      if (ms.loseT && G.t >= ms.loseT) { ms.workersN--; ms.loseT = ms.workersN ? G.t + every : 0; sayKey(breached ? 'crewWire' : 'crewDown', {}, 2); }
    }
    if (G.obj === 1 && G.t > (ms.routeT || 0)) { ms.routeT = G.t + 1.5; this.routeSiege(); }
    if (G.obj === 0 && anyUnitNear(RL.OUT, 280)) completeObj();
    if (G.obj === 1 && foesWithin(RL.OUT, 0, 420) <= 1) completeObj();
    if (G.obj === 2) holdStep();
  },
  onObj(i) {
    sayKey('o' + i, {}, 2);
    if (i === 1) { const u = nearestFriend(RL.OUT) || RL.DZ; for (const gid of ['siegeN', 'siegeW', 'siegeE']) alertGroup(gid, u.x, u.y); }
    if (i === 2) { const ms = G.ms; ms.workers = Array.from({ length: ms.workersN }, (_, k) => add({ team: 'p', kind: 'crew', name: 'Kestrel worker', x: 650 + k * 14, y: 540, r: 6, hp: 45, maxHp: 45, face: Math.PI / 2, sight: 120, post: { x: 670 + k * 20, y: 650 }, work: rr(0, 3), civ: true })); }
    if (i === 2) holdBegin(RL.LZ, { T: 90, hp: 1100, label: 'KESTREL LZ', waves: [{ at: 10, s: 7, a: 3, dirs: ['N', 'W'] }, { at: 45, s: 8, a: 4, b: 1, dirs: ['E', 'N'] }, { at: 75, s: 9, a: 4, dirs: ['W', 'E', 'N'] }] });
  },
  onHit: holdHit,
  onCrewDown() { sayKey('crewDown', {}, 2); },
  // the wire is between the far side of the siege and our people: walk them around it instead of into it
  routeSiege() {
    const O = RL.OUT, R0 = 205;
    for (const n of G.ents) {
      if (n.team !== 'n' || n.dead || n.flee || n.fixed || !/^siege/.test(n.group) || (n.target && !n.target.dead)) continue;
      const f = nearestFriend(n); if (!f) continue;
      const dx = f.x - n.x, dy = f.y - n.y, L = hyp(dx, dy) || 1, t = clamp(((O.x - n.x) * dx + (O.y - n.y) * dy) / (L * L), 0, 1);
      const blocked = hyp(n.x + dx * t - O.x, n.y + dy * t - O.y) < 175;
      if (!blocked) { n.alert = true; n.last = { x: f.x, y: f.y }; n.lingerT = 0; continue; }
      const an = Math.atan2(n.y - O.y, n.x - O.x), af = Math.atan2(f.y - O.y, f.x - O.x), step = clamp(angDiff(an, af), -0.7, 0.7);
      n.alert = true; n.last = { x: O.x + Math.cos(an + step) * R0, y: O.y + Math.sin(an + step) * R0 }; n.lingerT = 0;
    }
  },
  marker() {
    if (G.obj === 0) return { x: RL.OUT.x, y: RL.OUT.y, r: 170, label: 'OUTPOST' };
    if (G.obj === 1) return { x: RL.OUT.x, y: RL.OUT.y, r: 400, label: 'SIEGE' };
    if (G.obj === 2) return holdMarker();
    return null;
  },
  sub() { if (G.obj <= 1) { const n = foesWithin(RL.OUT, 0, 420); return { f: G.ms.workersN / 4, txt: `${G.obj ? n + ' around the outpost · ' : ''}${G.ms.workersN} workers in the pump house` }; } if (G.obj === 2) return holdSub(); return null; },
  fail: holdFail,
  ledger(win) { return [['Kestrel fee', win ? 120000 : 0], ['Workers saved', win ? crewAlive(G.ms.workers) * 10000 : 0]]; },
  scout: () => [RL.OUT],
};
