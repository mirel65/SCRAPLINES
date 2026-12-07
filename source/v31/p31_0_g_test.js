// ================= V31: the desert sandbox (test pages only) =================
// Everything the core adds, on one map: dunes, two mesas, a salt pan, glass flats, a dry wadi, a ruined Kestrel well,
// a Varr camp with pot-throwers and a chief on a spineback, a skitter nest, a grazing spineback, the Deepmaw (its
// first surfacing misses), two Tesh bands beside us, and a sandstorm at 40 s. Offered only on test pages.
const DTS = { DZ: { x: 900, y: 2190 }, L: { x: 1030, y: 2260 }, WELL: { x: 760, y: 1480 }, CAMP: { x: 1020, y: 760 }, NEST: { x: 420, y: 1060 }, HERD: { x: 1400, y: 1900 } };
const DTS_MESA = [dsMesaPoly(1380, 1240, 230, 170, 41, 18, 0.2), dsMesaPoly(300, 520, 170, 210, 43, 16, 0.24)];
const DTS_SALT = [[[1080, 1620], [1320, 1560], [1500, 1660], [1460, 1800], [1200, 1830], [1060, 1740]]];
const DTS_GLASS = [[[160, 1700], [330, 1640], [420, 1760], [360, 1900], [180, 1880]]];
MISSIONS.d_test = {
  id: 'd_test', type: 'Field test', desert: true,
  title: () => 'Ember Sea field test',
  lede: () => 'A test range for the desert: dunes, mesas, the Varr, skitters, a spineback, the Deepmaw under the sand and a storm. Two Tesh bands come along.',
  objectives: () => ['Reach the old well', 'Break the Varr camp', 'Hold the camp through the storm'],
  vars: () => ({}),
  lines: {
    start: [['QUELL', 'Field test. Dunes, Varr, and something big under the sand. Try not to lose anyone.'], ['KADDO', 'We walk with you. Watch the sand.']],
    o1: [['QUELL', 'Well is clear. The Varr camp is north, past the big mesa.']],
    o2: [['KADDO', 'The camp is broken. Good. Now we wait out the wind.']],
    win: [['QUELL', 'That is the test done. Bring everyone home.']],
    lose: [['QUELL', 'Pull out. Back to the lander.']],
  },
  map() {
    const ruin = [[700, 1440, 120, 0.1], [830, 1530, 90, 1.4], [690, 1560, 70, -0.6]];
    return desertSpec({ w: 1800, h: 2400, seed: 31001 + (CTX.c.id % 3), mesas: DTS_MESA, salt: DTS_SALT, glass: DTS_GLASS, dunes: 1.2,
      wadis: [{ pts: [[-20, 1180], [260, 1240], [520, 1180], [760, 1260], [1000, 1180]], w: 40 }],
      soft: [[620, 1900, 120], [1180, 980, 110]],
      clear: [[DTS.DZ.x, DTS.DZ.y, 220, 'pan'], [DTS.WELL.x, DTS.WELL.y, 140, 'ruin'], [DTS.CAMP.x, DTS.CAMP.y, 180, 'camp'], [DTS.NEST.x, DTS.NEST.y, 90, 'dark']],
      trails: [[[900, 2120], [840, 1800], [760, 1520], [880, 1180], [1020, 860]]],
      roads: [{ pts: [[900, 2300], [900, 2120]], w: 34 }],
      obst: [[DTS.L.x, DTS.L.y, 50], [DTS.WELL.x + 20, DTS.WELL.y - 10, 22], ...ruin.flatMap(([x, y, l, a]) => dsRuinObst(x, y, l, a))],
      block: [[DTS.L.x, DTS.L.y, 40]],
      noTree: (x, y, r) => hyp(x - DTS.CAMP.x, y - DTS.CAMP.y) < 200 + r || hyp(x - DTS.WELL.x, y - DTS.WELL.y) < 150 + r,
      paint: g => {
        paintDZ(g, DTS.DZ, DTS.L, 'DZ-E1', -0.35);
        dsWellHead(g, DTS.WELL.x + 20, DTS.WELL.y - 10, 1, true);
        for (const [x, y, l, a] of ruin) dsRuinWall(g, x, y, l, a, (x + y) | 0);
        dsPipe(g, [[DTS.WELL.x + 40, DTS.WELL.y - 10], [980, 1420], [1100, 1480]]);
        for (const [dx, dy, a, c] of [[-90, -40, 0.3, '#7a5c3c'], [70, -70, -0.4, '#6e4e34'], [100, 60, 1.1, '#84603e'], [-60, 80, -1.2, '#6a4a30'], [10, -120, 0.2, '#7a5c3c']]) dsTent(g, DTS.CAMP.x + dx, DTS.CAMP.y + dy, a, c, 15);
        drawFirePit(g, DTS.CAMP.x, DTS.CAMP.y, 9);
        dsBones(g, DTS.NEST.x + 30, DTS.NEST.y - 20, 1.1, 0.6);
      } });
  },
  setup() {
    const ms = G.ms = { beacon: 0, storm: 0 };
    opsStart(DTS.DZ);
    dsAllyVoice('KADDO');
    ms.tesh = [spawnTeshBand(DTS.DZ.x - 120, DTS.DZ.y - 70, { name: "Kaddo's spears", lead: 'Kaddo' }), spawnTeshBand(DTS.DZ.x + 120, DTS.DZ.y - 70, { sling: true, name: 'Tesh slingers', lead: 'Senna' })];
    for (const sq of ms.tesh) allyGoal(sq, DTS.WELL.x, DTS.WELL.y + 60, 'push', 70);
    const W = DTS.WELL, C = DTS.CAMP;
    varrGroup('well', { breakAt: 0.35 }, [['spear', W.x - 40, W.y - 30], ['spear', W.x + 30, W.y - 50], ['archer', W.x - 70, W.y + 20], ['pot', W.x + 60, W.y + 10], ['spear', W.x, W.y + 40]]);
    varrGroup('camp', { breakAt: 0.3, drums: true, label: 'war band' }, [['spear', C.x - 60, C.y], ['spear', C.x + 60, C.y + 20], ['spear', C.x, C.y + 70], ['archer', C.x - 100, C.y - 60], ['archer', C.x + 110, C.y - 40], ['pot', C.x - 30, C.y - 90], ['pot', C.x + 40, C.y - 100], ['spine', C.x, C.y - 30, { rider: true }]]);
    group('nest', { breakAt: 0, label: 'skitters' }, Array.from({ length: 9 }, (_, i) => ['skitter', DTS.NEST.x + Math.cos(i * 0.7) * rr(20, 70), DTS.NEST.y + Math.sin(i * 0.7) * rr(20, 60)]));
    group('herd', { breakAt: 0, label: 'spineback' }, [['spine', DTS.HERD.x, DTS.HERD.y, { wild: true, route: [[1400, 1900], [1560, 2050], [1300, 2100]], ri: 0, rdir: 1 }]]);
    ms.maw = spawnMaw(900, 1250, { scriptMiss: true, hp: 4200 });
  },
  start() { for (const l of this.lines.start) sayLine(l, 2); },
  update(dt) {
    const ms = G.ms;
    if (!ms.storm && G.t > 40) { ms.storm = 1; dsStorm(0.95, 12); }
    if (ms.storm === 1 && G.t > 95) { ms.storm = 2; dsStorm(0, 18); }
    if (G.obj === 0 && anyUnitNear(DTS.WELL, 120)) completeObj();
    if (G.obj === 1 && groupLeft('camp') <= 2) completeObj();
    if (G.obj === 2 && beaconStep(ms, DTS.CAMP, 90, dt, 25)) endGame(true);
  },
  onObj(i) {
    sayKey('o' + i, {}, 2);
    if (i === 1) for (const sq of G.ms.tesh) allyGoal(sq, DTS.CAMP.x, DTS.CAMP.y + 120, 'push', 90);
  },
  marker() {
    if (G.obj === 0) return { x: DTS.WELL.x, y: DTS.WELL.y, r: 110, label: 'OLD WELL' };
    if (G.obj === 1) return { x: DTS.CAMP.x, y: DTS.CAMP.y, r: 170, label: 'VARR CAMP' };
    if (G.obj === 2) return { x: DTS.CAMP.x, y: DTS.CAMP.y, r: 90, label: 'HOLD', prog: G.ms.beacon };
    return null;
  },
  sub() { if (G.obj === 1) { const n = groupLeft('camp'); return { f: clamp(n / Math.max(1, G.groups.camp.n0), 0, 1), txt: `${n} in the camp` }; } if (G.obj === 2) return beaconSub(G.ms); return null; },
  fail: () => false,
  ledger() { return [['Field test', 0]]; },
  scout: () => [DTS.WELL],
};
dsReg('d_test', { testOnly: true, title: 'Ember Sea field test', client: 'ember', type: 'TEST', tier: 2,
  blurb: 'A test range for the desert systems: dunes, the Varr, skitters, a spineback, the Deepmaw and a storm. Not part of the campaign.', pay: 'No pay' });
