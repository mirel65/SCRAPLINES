// ================= V31 missions B: Through the storm (d_storm) =================
// Three Redwell ore haulers, loaded at Kiln Flats, have to reach the Redwell pad with a sandstorm coming. At the fork
// the player picks the road by walking to a route sign: west over the open dunes (shorter, soft sand, the trucks shake
// the ground the whole way and the Deepmaw hunts there) or east on the ridge road (hard rock the Deepmaw cannot come up
// through, longer, and the Varr like the narrows). Each truck that makes the pad brings 20 t of emberite.
SPEAKERS.RW1 = { tag: 'RW-1', c: '#d0a070' };     // Hollis, driving the lead hauler
const ST = { DZ: { x: 760, y: 2560 }, L: { x: 640, y: 2630 }, FORK: { x: 1000, y: 1880 }, PAD: { x: 1000, y: 300 }, SW: { x: 880, y: 1790 }, SE: { x: 1130, y: 1790 }, MAW: { x: 690, y: 1180 } };
const ST_COMMON = [[1000, 2460], [992, 2250], [1004, 2050], [1000, 1880]];
const ST_WEST = [[960, 1700], [880, 1450], [820, 1150], [820, 850], [900, 600], [990, 430]];
const ST_EAST = [[1080, 1760], [1260, 1640], [1440, 1440], [1520, 1240], [1520, 960], [1440, 690], [1260, 520], [1080, 420]];
const ST_SLOTS = [{ x: 900, y: 290 }, { x: 1000, y: 270 }, { x: 1100, y: 290 }];
const ST_MESA = [dsMesaPoly(1810, 1100, 170, 420, 4201, 18, 0.18), dsMesaPoly(1300, 1260, 105, 125, 4205, 12, 0.22), dsMesaPoly(1690, 480, 150, 120, 4207, 14, 0.2), dsMesaPoly(240, 900, 150, 220, 4209, 16, 0.22), dsMesaPoly(1780, 2060, 150, 200, 4211, 14, 0.2)];
const ST_EASTFULL = [[ST.FORK.x, ST.FORK.y], ...ST_EAST];
MISSIONS.d_storm = {
  id: 'd_storm', type: 'Convoy', desert: true, P: { DZ: ST.DZ },
  title: () => 'Through the storm',
  lede: () => 'Three Redwell haulers loaded with emberite at Kiln Flats, and a sandstorm on the weather board. Walk them to the Redwell pad. At the fork you choose the road: the open dunes are shorter but the trucks will shake the sand all the way; the ridge road is rock and slower, and the Varr like its narrows.',
  objectives: () => ['Walk the haulers to the fork', 'Pick a road: the dunes or the ridge', 'Bring the haulers to the Redwell pad'],
  vars: () => ({}),
  lines: {
    start: [['QUELL', 'Three haulers, sixty tonnes of emberite. The storm is coming in early. Stay with the trucks.'], ['RW1', 'Hollis in RW-1. We roll when you are with us. We stop when they are on us.']],
    o1: [['QUELL', 'You are at the fork. Two roads. West over the dunes is shorter, but the trucks will shake the sand the whole way.'], ['QUELL', 'East is the ridge road. Rock under the wheels, nothing comes up through it, but it is long and the Varr love those narrows. Walk to the sign you want.']],
    dunes: [['RW1', 'Dunes it is. Keep that thing off us.'], ['QUELL', 'West, then. Move fast and keep the walker close.']],
    ridge: [['RW1', 'Ridge road. Slow and steady.'], ['QUELL', 'East, then. Watch the narrows by the butte.']],
    o2: [['QUELL', 'Redwell pad is north. Bring them in.']],
    rolling: [['RW1', 'Rolling.'], ['RW1', 'Wheels turning. Stay close.']],
    threat: [['RW1', 'Varr on the trucks! We are stopped!'], ['RW1', 'Spears on the hood! Get them off!']],
    waiting: [['RW1', 'Where did you go? We are not moving without you.'], ['RW1', 'Holding here. I cannot see a thing in this.']],
    truckLost: [['RW1', 'Lost a hauler! Twenty tonnes in the sand.'], ['QUELL', 'One hauler is gone. Bring the others in.']],
    truckIn: [['RW1', 'Hauler on the pad.'], ['QUELL', 'One more in. Good.']],
    ambush: [['{S}', 'Varr in the storm! Both sides!'], ['{S}', 'Movement out there. They are on the trucks!']],
    narrows: [['{S}', 'The narrows. Rocks on both sides. I do not like this.']],
    stormRise: [['QUELL', 'There it is. Wall of sand from the west. Stay on the trucks.'], ['RW1', 'Lights on. Not that it helps.']],
    stormEnd: [['QUELL', 'Storm is thinning. I can see you on the scope again.']],
    win: [['RW1', 'All in. Emberite on the pad.'], ['QUELL', 'Good haul. Get them under cover.']],
    lose: [['QUELL', 'We lost them all. Pull out.']],
  },
  map() {
    return desertSpec({ w: 2000, h: 2800, seed: 31411 + (CTX.c.id % 3), mesas: ST_MESA, dunes: 1.4, wind: 0.35,
      soft: [[860, 1520, 110], [800, 1180, 120], [860, 760, 100], [1180, 2240, 90]],
      wadis: [{ pts: [[200, 1700], [420, 1640], [600, 1700], [760, 1900]], w: 34 }],
      clear: [[ST.DZ.x, ST.DZ.y, 210, 'pan'], [1000, 2580, 160, 'soil'], [ST.PAD.x, ST.PAD.y, 230, 'soil'], [ST.FORK.x, ST.FORK.y, 120, 'small']],
      roads: [{ pts: [[1000, 2760], [1000, 2600], ...ST_COMMON], w: 32 }, { pts: ST_EASTFULL.concat([[1000, 360]]), w: 34 }],
      trails: [[[ST.FORK.x, ST.FORK.y], ...ST_WEST]],
      obst: [[ST.L.x, ST.L.y, 50]], block: [[ST.L.x, ST.L.y, 40]],
      thorns: 6, scrub: 10, bones: 5,
      noTree: (x, y, r) => polyDist(x, y, ST_EASTFULL) < 60 + r || polyDist(x, y, [[ST.FORK.x, ST.FORK.y], ...ST_WEST]) < 50 + r || polyDist(x, y, ST_COMMON) < 50 + r,
      noDune: (x, y) => polyDist(x, y, ST_EASTFULL) < 70,
      mawNo: (x, y) => polyDist(x, y, ST_EASTFULL) < 120 || hyp(x - ST.PAD.x, y - ST.PAD.y) < 320 || y > 2380,
      paint: (g, rnd) => {
        paintDZ(g, ST.DZ, ST.L, 'DZ-K3', -0.35);
        // the loading yard at Kiln Flats' north road end: ore bins and a loader
        for (const [x, y] of [[1110, 2560], [1110, 2620], [890, 2690]]) { g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x - 16, y - 11, 36, 26); g.fillStyle = '#6a4a30'; g.fillRect(x - 19, y - 14, 36, 26); g.fillStyle = '#a63c26'; for (let i = 0; i < 8; i++) g.fillRect(x - 15 + (i % 4) * 8, y - 10 + Math.floor(i / 4) * 10, 5, 5); }
        mbSign(g, 1060, 2470, 'KF-1 HAUL ROAD', 'REDWELL 21 KM N', '#c9a06a');
        // the route signs at the fork
        mbSign(g, ST.SW.x, ST.SW.y, 'DUNES', 'SHORT · SOFT SAND', '#c9a06a');
        mbSign(g, ST.SE.x, ST.SE.y, 'RIDGE ROAD', 'ROCK · LONG WAY', '#a9b0a0');
        // Redwell pad: a hard-standing with three hauler slots, edge lights and a windsock
        const P = ST.PAD; g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(P.x - 170, P.y - 70, 344, 150); g.fillStyle = '#6e6458'; g.fillRect(P.x - 174, P.y - 74, 344, 150);
        g.fillStyle = 'rgba(0,0,0,.12)'; for (let x = P.x - 170; x < P.x + 170; x += 24) g.fillRect(x, P.y - 74, 2, 150);
        g.strokeStyle = 'rgba(232,200,110,.7)'; g.lineWidth = 2; for (const S of ST_SLOTS) g.strokeRect(S.x - 22, S.y - 44, 44, 88);
        g.fillStyle = 'rgba(40,24,14,.85)'; g.font = '14px "Saira Stencil One", Impact, sans-serif'; g.textAlign = 'center'; g.fillText('REDWELL PAD 2', P.x, P.y + 66);
        for (let i = 0; i < 8; i++) { g.fillStyle = '#e8c870'; g.beginPath(); g.arc(P.x - 172 + i * 49, P.y - 76, 2.5, 0, TAU); g.fill(); g.beginPath(); g.arc(P.x - 172 + i * 49, P.y + 76, 2.5, 0, TAU); g.fill(); }
        g.strokeStyle = '#3a3a36'; g.lineWidth = 2; g.beginPath(); g.moveTo(P.x + 200, P.y - 40); g.lineTo(P.x + 200, P.y - 80); g.stroke(); g.fillStyle = '#d8743a'; g.beginPath(); g.moveTo(P.x + 200, P.y - 80); g.lineTo(P.x + 224, P.y - 76); g.lineTo(P.x + 200, P.y - 70); g.closePath(); g.fill();
        // old tyre ruts on the dune road, and bones along it
        g.strokeStyle = 'rgba(90,64,40,.25)'; g.lineWidth = 3; for (const o of [-7, 7]) { g.save(); g.translate(o, 0); pathSmooth(g, [[ST.FORK.x, ST.FORK.y], ...ST_WEST]); g.stroke(); g.restore(); }
        dsBones(g, 700, 1300, 1.3, 0.6, rnd); dsBones(g, 980, 980, 1, 2.2, rnd);
      } });
  },
  setup() {
    const ms = G.ms = { trucks: [], route: null, sayT: {}, stormOn: 0, ev: {}, arrived: 0 };
    for (let i = 0; i < 3; i++) {
      const y = 2540 + i * 82, x = 1000 + (i % 2 ? -3 : 3), first = ST_COMMON.findIndex(p => p[1] < y - 20);
      ms.trucks.push(addStruct({ kind: 'hauler', type: 'mbHaul', num: i + 1, x, y, r: 22, a: -Math.PI / 2, hp: 1100, maxHp: 1100, sight: 150, path: ST_COMMON.slice(Math.max(0, first)), wi: 0, state: 'idle', speed: 0, wheel: 0, arrived: false, final: false, slot: ST_SLOTS[[1, 0, 2][i]], name: 'RW-' + (i + 1),
        armor: { arrow: 0.6, spear: 0.5, melee: 0.45, beast: 0.4, fire: 0.3 } }));
    }
    opsStart(ST.DZ, -Math.PI / 2);
    G.heal = { x: ST.DZ.x, y: ST.DZ.y, r: 180 };
    exploreCircle(1000, 2560, 320);
    dsAllyVoice('KADDO');
    ms.maw = spawnMaw(ST.MAW.x, ST.MAW.y, { hp: 3400, aggro: 1.1, sleep: true, roamR: 420, bite: 0.7, fleeFrac: 0.14, upT: 3.4, speed: 62 });
    // the Varr: a band on the dunes, a nest of skitters in the wadi, the narrows by the butte, a party north of the ridge
    varrGroup('dunes', { breakAt: 0.32, drums: true, label: 'dune band' }, [['spear', 620, 1020], ['spear', 660, 980], ['spear', 580, 1060], ['archer', 560, 960], ['archer', 700, 940], ['pot', 640, 1100], ['spear', 700, 1040]]);
    group('nest', { breakAt: 0, label: 'skitters' }, Array.from({ length: 8 }, (_, i) => ['skitter', 560 + Math.cos(i * 0.8) * rr(20, 60), 1690 + Math.sin(i * 0.8) * rr(15, 40)]));
    varrGroup('narrows', { breakAt: 0.3, label: 'narrows' }, [['spear', 1470, 1330], ['spear', 1500, 1380], ['spear', 1450, 1290], ['pot', 1430, 1240], ['pot', 1600, 1300], ['archer', 1420, 1200, { perch: true, stay: true }], ['archer', 1410, 1360, { perch: true, stay: true }], ['archer', 1620, 1180, { perch: true, stay: true }]]);
    varrGroup('ridgeN', { breakAt: 0.32, label: 'Varr' }, [['spear', 1360, 700], ['spear', 1400, 740], ['archer', 1330, 660], ['pot', 1420, 690], ['spear', 1300, 720]]);
    finalizeGroups();
  },
  start() { for (const l of this.lines.start) sayLine(l, 2); },
  auxAt: () => ({ x: 1000, y: 2380 }),
  lead() { return G.ms.trucks.find(t => !t.dead && !t.arrived); },
  live() { return G.ms.trucks.filter(t => !t.dead); },
  pick(route) {
    const ms = G.ms; if (ms.route) return;
    ms.route = route;
    const R = route === 'dunes' ? ST_WEST : ST_EAST;
    for (const t of ms.trucks) { if (t.dead) continue; t.path = t.path.concat(R, [[t.slot.x, t.slot.y + 80], [t.slot.x, t.slot.y]]); t.final = true; t.slotA = -Math.PI / 2; }
    dsMawWake(ms.maw);
    sayKey(route, {}, 3);
    completeObj();
  },
  update(dt) {
    const ms = G.ms, lead = this.lead();
    // the storm: in early, thick for most of the run, thinning once the lead truck is near the pad
    if (!ms.stormOn && G.t > 14) { ms.stormOn = 1; dsStorm(0.86, 14); }
    if (ms.stormOn === 1 && (ms.arrived > 0 || (lead && lead.y < 640 && G.obj === 2) || G.t > 420)) { ms.stormOn = 2; dsStorm(0.12, 22); }
    if (G.obj === 0 && lead && lead.wi >= lead.path.length && hyp(lead.x - ST.FORK.x, lead.y - ST.FORK.y) < 60) completeObj();
    if (G.obj === 1) {
      for (const e of G.ents) { if (!mbOurs(e)) continue; if (hyp(e.x - ST.SW.x, e.y - ST.SW.y) < 90) { this.pick('dunes'); break; } if (hyp(e.x - ST.SE.x, e.y - ST.SE.y) < 90) { this.pick('ridge'); break; } }
    }
    if (G.obj === 2 && lead) {
      // ambushes in the storm, keyed to how far the lead truck has come
      const k = lead.wi - ST_COMMON.length, ev = ms.ev;
      if (ms.route === 'dunes') {
        if (k >= 1 && !ev.a) { ev.a = 1; varrWave([[-24, 1300], [-24, 1450]], 10, { gid: 'amb1', target: { x: lead.x, y: lead.y }, mix: { spear: 6, archer: 2, pot: 1 } }); sayKey('ambush', {}, 2); }
        if (k >= 3 && !ev.b) { ev.b = 1; varrWave([[2024, 980], [2024, 860]], 9, { gid: 'amb2', target: { x: 840, y: 900 }, mix: { spear: 5, archer: 3, pot: 1, skitter: 2 } }); varrWave([[300, -24]], 6, { gid: 'amb3', target: { x: 860, y: 700 }, mix: { spear: 4, pot: 1 }, delay: 6 }); sayKey('ambush', {}, 2); }
      } else if (ms.route === 'ridge') {
        if (k >= 2 && !ev.n) { ev.n = 1; sayKey('narrows', {}, 2); }
        if (k >= 3 && !ev.a) { ev.a = 1; varrWave([[1240, 1720], [1180, 1640]], 7, { gid: 'amb1', target: { x: 1500, y: 1300 }, mix: { spear: 6, archer: 2, pot: 2 } }); sayKey('ambush', {}, 2); }
        if (k >= 5 && !ev.b) { ev.b = 1; varrWave([[1200, -24], [1400, -24]], 8, { gid: 'amb2', target: { x: 1460, y: 720 }, mix: { spear: 5, archer: 3, pot: 1, spine: 0.5 } }); sayKey('ambush', {}, 2); }
      }
    }
    if (G.obj === 2) { const live = this.live(); if (live.length && live.every(t => t.arrived)) { CTX.c.delivered = live.length; endGame(true); } }
  },
  onHauler(st, prev, h) {
    const ms = G.ms; if (st === 'queued' || st === 'gap' || st === 'wait' || st === 'idle') return;
    if (h !== this.lead() && st !== 'threat') return;
    const k = st === 'moving' ? 'rolling' : st;
    if (G.t - (ms.sayT[k] || -99) < 18) return; ms.sayT[k] = G.t;
    sayKey(k, {}, st === 'threat' ? 2 : 1);
  },
  onTruckIn() { const ms = G.ms; ms.arrived++; sayKey('truckIn', {}, 1); },
  onStructLost(e) { if (e.kind === 'hauler') sayKey('truckLost', {}, 3); },
  marker() {
    const ms = G.ms, lead = this.lead();
    if (G.obj === 1) return { x: ST.FORK.x, y: ST.FORK.y - 90, r: 170, label: 'PICK A ROAD' };
    if (lead) return { x: lead.x, y: lead.y, r: 50, label: G.obj === 0 ? 'HAULERS' : 'HAULERS · ' + (ms.route === 'dunes' ? 'DUNES' : 'RIDGE ROAD') };
    return { x: ST.PAD.x, y: ST.PAD.y, r: 120, label: 'REDWELL PAD' };
  },
  sub() {
    const live = this.live().length, inn = G.ms.trucks.filter(t => t.arrived && !t.dead).length;
    if (G.obj === 1) return { f: 0, txt: 'walk to a road sign' };
    return { f: inn / 3, txt: `${live} of 3 haulers · ${inn} on the pad` };
  },
  // drawn after the fog and the storm (drawTexts hook below), so the choice reads even in thick sand
  drawTopMB() {
    if (G.obj !== 1) return;
    // the two choices, labelled over the signs while the convoy waits at the fork
    const p = 0.6 + 0.4 * Math.sin(G.t * 3);
    for (const [S, t1, t2] of [[ST.SW, 'DUNES', 'short · the Deepmaw hunts there'], [ST.SE, 'RIDGE ROAD', 'rock · long · the narrows']]) {
      ctx.strokeStyle = `rgba(220,178,78,${0.5 * p})`; ctx.lineWidth = 2; ctx.setLineDash([5, 5]); ctx.beginPath(); ctx.arc(S.x, S.y, 90, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = 'rgba(20,14,8,.7)'; rrect(ctx, S.x - 80, S.y - 70, 160, 34, 6); ctx.fill();
      ctx.fillStyle = '#e8c870'; ctx.font = '13px "Saira Stencil One", Impact, sans-serif'; ctx.textAlign = 'center'; ctx.fillText(t1, S.x, S.y - 54);
      ctx.fillStyle = '#d8cdb4'; ctx.font = '600 8px "IBM Plex Mono", monospace'; ctx.fillText(t2, S.x, S.y - 42);
    }
  },
  fail() { return G.ms.trucks.every(t => t.dead); },
  ledger() { const rep = Math.round(G.ms.trucks.reduce((a, t) => a + (t.dead ? 30000 : (1 - Math.max(0, t.hp) / t.maxHp) * 12000), 0) / 100) * 100; return rep ? [['Haulage', 130000], ['Hauler repairs', -rep]] : [['Haulage', 130000]]; },
  scout: () => [ST.FORK],
};
dsReg('d_storm', { title: 'Through the storm', client: 'ember', type: 'CONVOY', tier: 2,
  blurb: 'Three haulers of emberite from Kiln Flats to the Redwell pad, with a sandstorm coming in. Choose the road at the fork: the dunes are short and Deepmaw country, the ridge road is long and Varr country.',
  pay: '130,000 cr + 20 t emberite a hauler', req: dsAfter('d_claim'),
  onWin: c => { const n = c.delivered || 0; SAVE.stock.ember = (SAVE.stock.ember || 0) + 20 * n; },
  result: (win, c) => win ? { t: `${c.delivered || 0} of 3 haulers made the Redwell pad through the storm: ${20 * (c.delivered || 0)} t of emberite went into the yard.`, k: (c.delivered || 0) >= 3 ? 'good' : 'warn' } : null,
  loseT: 'Every hauler was lost in the storm. Redwell will load another convoy.' });
// a late draw hook for missions B: after the fog, the weather and the objective (drawTexts runs last in the world pass)
const _mbDrawTexts = drawTexts;
drawTexts = function () { if (G && M && M.drawTopMB && G.state !== 'over') M.drawTopMB(); _mbDrawTexts(); };
