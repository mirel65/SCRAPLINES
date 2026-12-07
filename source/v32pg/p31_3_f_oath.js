// ================= V31 mission: Oath at Isha's Well (d_oath) =================
// Every Tesh clan has come to Isha's Well to swear to Redwell. The Varr come from three sides in big bands, with
// pot-throwers and two riders, then Ul-Sarrak's own war band. Hold the well beside four Tesh bands for 200 s and break
// the last band. Mother Isha and the well must both live. A win makes the Tesh our vassals.
const MA_OA = { DZ: { x: 1000, y: 1960 }, L: { x: 1130, y: 2030 }, W: { x: 1000, y: 1050 }, AWN: { x: 1000, y: 918 },
  N: [[880, 50], [1120, 50]], WEST: [[40, 940], [40, 1160]], EAST: [[1960, 940], [1960, 1160]] };
const MA_OA_MESA = [dsMesaPoly(260, 290, 230, 180, 3151, 18, 0.22), dsMesaPoly(1760, 320, 210, 200, 3152, 18, 0.22), dsMesaPoly(1770, 1830, 180, 140, 3153, 16, 0.2), dsMesaPoly(230, 1820, 150, 130, 3154, 14, 0.22)];
const MA_OA_TENTS = [[800, 880, 0.3, '#2f3a6b'], [1200, 880, -0.3, '#6e4a2e'], [760, 1010, 1.2, '#3a4678'], [1240, 1020, -1.1, '#7a5634'], [790, 1200, 0.8, '#6a4a30'], [1210, 1210, -0.9, '#2f3a6b'],
  [900, 790, 0.1, '#7a5634'], [1100, 790, -0.2, '#3a4678'], [680, 900, 0.6, '#6e4a2e'], [1320, 900, -0.5, '#2f3a6b'], [700, 1140, 1.4, '#3a4678'], [1300, 1150, -1.3, '#6a4a30']];
// the low stone court round the well: four arcs with gaps at the four winds
const MA_OA_ARCS = [[-2.6, -1.9], [-1.25, -0.55], [0.35, 1.25], [1.9, 2.75]];
MISSIONS.d_oath = {
  id: 'd_oath', type: 'Defence', desert: true, maNav: true, P: { DZ: MA_OA.DZ },
  title: () => "Oath at Isha's Well",
  lede: () => "Every Tesh clan has come to Isha's Well, the oldest water in the Ember Sea, to swear an oath to Redwell. The Varr know it and they are coming from three sides to break the gathering for good. Hold the well beside the Tesh spears until the sun moves, then break whatever Ul-Sarrak sends last. Mother Isha and the well must both live.",
  objectives: () => ["Reach Isha's Well", 'Hold the well beside the Tesh', 'Break the last war band'],
  vars: () => ({}),
  auxAt: () => ({ x: MA_OA.W.x, y: MA_OA.W.y + 190 }),
  // extra Tesh auxiliaries from the brief stand on the court between the four bands
  auxGoal: (sq, i) => { const a = Math.PI / 4 + i * Math.PI / 2; return { x: MA_OA.W.x + Math.cos(a) * 170, y: MA_OA.W.y + Math.sin(a) * 170, mode: 'hold', r: 110 }; },
  lines: {
    start: [['QUELL', 'The Tesh are gathering at Isha\'s Well to swear their oath. The Varr know it. Kaddo asked for us by name.'], ['ISHA', 'You brought water to Hollow Rock. Now guard the oldest well. Stand with my people.']],
    o1: [['ISHA', 'Every clan is here. If the well falls, the oath falls with it.'], ['KADDO', 'Horns. North. They come.']],
    wave: [['KADDO', 'Varr from the {DIR}!'], ['TESH', 'They come from the {DIR}! Many!'], ['{S}', 'Contact, {DIR} side! Big group!'], ['KADDO', 'More from the {DIR}. Hold the stones.']],
    rider: [['KADDO', 'A chief on a spineback. Kill the beast, then the man.']],
    wellHit: [['ISHA', 'They are fouling the well! Drive them off!'], ['TESH', 'Varr at the well!']],
    wellLow: [['ISHA', 'The well wall is breaking! Do not let them in!']],
    ishaHit: [['KADDO', 'Mother Isha is hurt! Guard her!']],
    half: [['ISHA', 'Half the day is gone and the well still stands.'], ['QUELL', 'You are halfway. Keep them off the stones.']],
    last: [['KADDO', "That is Ul-Sarrak's banner. He sent his own riders."], ['QUELL', 'Last band, coming from the north. Break it and this is over.']],
    o2: [['ISHA', 'The sun has moved and the well still stands. Break the last of them.']],
    win: [['ISHA', 'The Tesh swear to Redwell. Our spears are yours, our water is yours to share.'], ['KADDO', 'Now you are our people. Kaddo fights where you say.'], ['QUELL', 'Well. We have vassals. I will need a bigger ledger.']],
    lose: [['QUELL', 'The oath is broken. Get our people out of there.']],
    ambient: [['TESH', 'Stand at the stones. The stones are old.'], ['ISHA', 'My mother drew water here. And hers.']],
  },
  map() {
    const S = MA_OA;
    const court = [];
    for (const [a0, a1] of MA_OA_ARCS) for (let a = a0; a <= a1 + 1e-6; a += (a1 - a0) / 6) court.push([S.W.x + Math.cos(a) * 150, S.W.y + Math.sin(a) * 150]);
    return desertSpec({ w: 2000, h: 2200, seed: 31351 + (CTX.c.id % 3), mesas: MA_OA_MESA, dunes: 1.1, wind: 0.25,
      soft: [[600, 600, 110], [1440, 640, 110], [1500, 1500, 100]],
      clear: [[S.DZ.x, S.DZ.y, 220, 'pan'], [S.W.x, S.W.y, 360, 'camp']],
      trails: [[[1000, 1880], [990, 1600], [1000, 1300], [1000, 1220]], [[60, 1050], [500, 1060], [840, 1050]], [[1940, 1050], [1500, 1040], [1160, 1050]], [[1000, 60], [990, 500], [1000, 880]]],
      obst: [[S.L.x, S.L.y, 50], ...court.map(([x, y]) => [x, y, 7])], block: [[S.L.x, S.L.y, 40]],
      covers: court.filter((_, i) => i % 2 === 0).map(([x, y]) => ({ x, y, r: 22 })),
      scrub: 14, thorns: 8, stones: 280, bones: 3,
      noTree: (x, y, r) => hyp(x - S.W.x, y - S.W.y) < 400 + r,
      noDune: (x, y) => hyp(x - S.W.x, y - S.W.y) < 420,
      mawNo: () => true,
      paint: g => {
        paintDZ(g, S.DZ, S.L, 'DZ-E7', -0.35);
        // the paved court and its low stone arcs
        g.fillStyle = 'rgba(150,126,100,.45)'; g.beginPath(); g.arc(S.W.x, S.W.y, 140, 0, TAU); g.fill();
        const rnd = mulberry32(3155);
        for (let i = 0; i < 90; i++) { const a = rnd() * TAU, d = 30 + rnd() * 105; g.fillStyle = rnd() < 0.5 ? 'rgba(176,150,120,.55)' : 'rgba(130,108,86,.5)'; g.fillRect(S.W.x + Math.cos(a) * d - 6, S.W.y + Math.sin(a) * d - 4, 9 + rnd() * 6, 6 + rnd() * 4); }
        for (const [x, y] of court) { g.fillStyle = 'rgba(30,18,10,.35)'; g.beginPath(); g.ellipse(x + 3, y + 4, 9, 7, 0, 0, TAU); g.fill(); g.fillStyle = rnd() < 0.5 ? '#a08a6e' : '#8e785e'; g.beginPath(); g.ellipse(x, y, 9, 7, rnd() * 3, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,240,210,.16)'; g.beginPath(); g.ellipse(x - 2, y - 2, 5, 3, 0, 0, TAU); g.fill(); }
        for (const [x, y, a, c] of MA_OA_TENTS) dsTent(g, x, y, a, c, 17);
        maAwning(g, S.AWN.x, S.AWN.y - 6, 92, 50, 0, '#2f3a6b');
        maPen(g, 690, 1290, 70, 46, 3156); maPen(g, 1310, 1290, 70, 46, 3157);
        drawFirePit(g, 880, 960, 8); drawFirePit(g, 1120, 960, 8); drawFirePit(g, 1000, 1210, 9);
        // clan banners on bone poles round the court
        for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + 0.2, x = S.W.x + Math.cos(a) * 200, y = S.W.y + Math.sin(a) * 200; g.strokeStyle = '#e0d4ba'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 2, y - 14); g.stroke(); g.fillStyle = ['#2f3a6b', '#b2853d', '#8d4a3a', '#3a4678'][i % 4]; g.beginPath(); g.moveTo(x + 2, y - 14); g.lineTo(x + 13, y - 11); g.lineTo(x + 2, y - 7); g.fill(); }
      } });
  },
  setup() {
    const S = MA_OA, ms = G.ms = { t0: 0, T: 200, wi: 0, hitT: -99, lowSaid: false, ishaSaid: false, halfSaid: false, lastGo: false };
    opsStart(S.DZ);
    dsAllyVoice('KADDO');
    ms.well = maWell(S.W.x, S.W.y, 2400);
    ms.herd = [...maHerd(690, 1290, 8, 56, 36, 3158), ...maHerd(1310, 1290, 8, 56, 36, 3159)];
    ms.isha = spawnTeshBand(S.AWN.x, S.AWN.y + 6, { n: 1, sling: true, name: 'Mother Isha', lead: 'Isha', hp: 420 });
    ms.isha.members[0].isha = true; allyGoal(ms.isha, S.AWN.x, S.AWN.y + 6, 'hold', 16);
    ms.bands = [
      spawnTeshBand(S.W.x, S.W.y - 200, { n: 6, name: "Kaddo's spears", lead: 'Kaddo', hp: 85 }),
      spawnTeshBand(S.W.x - 210, S.W.y, { n: 5, name: 'Well spears', lead: 'Doran', hp: 85 }),
      spawnTeshBand(S.W.x + 210, S.W.y, { n: 6, sling: true, name: 'Tesh slingers', lead: 'Sarai', hp: 75 }),
      spawnTeshBand(S.W.x, S.W.y + 200, { n: 5, sling: true, name: 'Hollow Rock slings', lead: 'Teo', hp: 75 }),
    ];
    ms.posts = [[S.W.x, S.W.y - 190], [S.W.x - 200, S.W.y], [S.W.x + 200, S.W.y], [S.W.x, S.W.y + 190]];
    ms.bands.forEach((sq, i) => allyGoal(sq, ms.posts[i][0], ms.posts[i][1], 'hold', 90));
    // a few Varr scouts already watching from the south dunes
    varrGroup('scouts', { breakAt: 0.4 }, [['spear', 1380, 1600], ['spear', 1410, 1630], ['archer', 1360, 1640]]);
  },
  start() { for (const l of this.lines.start) sayLine(l, 2); },
  waves: [
    [12, 'n', 12, null], [32, 'w', 13, null], [54, 'e', 14, null], [76, 'n', 16, 'n'], [98, 'wn', 18, null],
    [120, 'e', 18, 'e'], [142, 'nwe', 22, null],
  ],
  update(dt) {
    const S = MA_OA, ms = G.ms;
    maHerdStep(ms.herd, dt);
    if (G.obj === 0 && maOursNear(S.W, 230)) completeObj();
    if (G.obj >= 1 && !G.result) {
      const el = G.t - ms.t0, P = { n: S.N, w: S.WEST, e: S.EAST }, NM = { n: 'north', w: 'west', e: 'east' };
      while (ms.wi < this.waves.length && el >= this.waves[ms.wi][0]) {
        const [, dirs, n, rider] = this.waves[ms.wi]; ms.wi++;
        const pts = [...dirs].flatMap(d => P[d]);
        varrWave(pts, n, { gid: 'ow' + ms.wi, target: S.W, mix: ms.wi >= 4 ? { spear: 6, archer: 3, pot: 2 } : { spear: 6, archer: 3, pot: 1 } });
        if (rider) { varrWave(P[rider], 1, { gid: 'or' + ms.wi, target: S.W, mix: { spine: 1 }, ex: { rider: true }, threat: false, force: false }); sayKey('rider', {}, 2); }
        sayKey('wave', { DIR: joinList([...dirs].map(d => NM[d])) }, 2); sfx('vhorn');
      }
      if (!ms.lastGo && el >= 165) {
        ms.lastGo = true;
        varrWave(S.N, 18, { gid: 'last', target: S.W, mix: { spear: 6, archer: 3, pot: 2 }, breakAt: 0.25, label: 'war band' });
        varrWave(S.N, 1, { gid: 'last', target: S.W, mix: { spine: 1 }, ex: { rider: true }, threat: false, force: false });
        varrWave([[1000, 40]], 2, { gid: 'last', target: S.W, mix: { spear: 1 }, ex: { chief: true }, threat: false, force: false });
        sayKey('last', {}, 3); sfx('vhorn');
      }
      if (!ms.halfSaid && el >= ms.T / 2) { ms.halfSaid = true; sayKey('half', {}, 1); }
      if (G.obj === 1 && el >= ms.T) completeObj();
      if (G.obj === 2 && ms.lastGo && groupLeft('last') <= 3) endGame(true);
    }
  },
  onObj(i) {
    const ms = G.ms;
    // the elders go down into the court behind the well; Isha stays with them
    if (i === 1) { sayKey('o1', {}, 3); ms.t0 = G.t; allyGoal(ms.isha, MA_OA.W.x, MA_OA.W.y + 62, 'hold', 12); }
    if (i === 2) sayKey('o2', {}, 2);
  },
  onHit(e) {
    const ms = G.ms;
    if (e === ms.well) { if (G.t - ms.hitT > 15) { ms.hitT = G.t; sayKey('wellHit', {}, 2); } if (!ms.lowSaid && e.hp < e.maxHp * 0.4) { ms.lowSaid = true; sayKey('wellLow', {}, 3); } }
    if (e.isha && !ms.ishaSaid && e.hp < e.maxHp * 0.5) { ms.ishaSaid = true; sayKey('ishaHit', {}, 3); }
  },
  drawExtra() {
    const S = MA_OA, ms = G.ms;
    if (!ms.well.dead) maDrawWell(ms.well);
    maHerdDraw(ms.herd);
    // the elders under the awning until the fighting starts
    if (G.obj === 0) {
      for (let i = 0; i < 9; i++) { const a = Math.PI * (0.15 + i * 0.09), x = S.AWN.x + Math.cos(a + Math.PI) * 34, y = S.AWN.y + Math.sin(a + Math.PI) * 12 + 6;
        ctx.fillStyle = ['#2f3a6b', '#b2853d', '#3a4678'][i % 3]; ctx.beginPath(); ctx.ellipse(x, y, 4.5, 3.5, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#7a5434'; ctx.beginPath(); ctx.arc(x, y - 2.5 + Math.sin(G.t * 1.3 + i) * 0.3, 2.2, 0, TAU); ctx.fill(); }
    }
  },
  marker() {
    const S = MA_OA, ms = G.ms;
    if (G.obj === 0) return { x: S.W.x, y: S.W.y, r: 200, label: "ISHA'S WELL" };
    if (G.obj === 1) return { x: S.W.x, y: S.W.y, r: 165, label: 'HOLD THE WELL', prog: clamp((G.t - ms.t0) / ms.T, 0, 1) };
    if (G.obj === 2) { const l = G.ents.filter(e => e.group === 'last' && !e.dead && !e.flee); if (l.length) { let x = 0, y = 0; for (const e of l) { x += e.x; y += e.y; } x /= l.length; y /= l.length; return { x: (x + S.W.x) / 2, y: (y + S.W.y) / 2, r: 170, label: 'WAR BAND' }; } return { x: S.W.x, y: S.W.y, r: 165, label: 'WAR BAND' }; }
    return null;
  },
  sub() {
    const ms = G.ms, w = ms.well, isha = ms.isha.members[0], wp = Math.ceil(Math.max(0, w.hp) / w.maxHp * 100), ip = Math.ceil(Math.max(0, isha.hp) / isha.maxHp * 100);
    if (G.obj === 1) { const f = clamp((G.t - ms.t0) / ms.T, 0, 1); return { f, txt: `holding ${Math.floor(f * 100)}% · well ${wp}% · Isha ${ip}%` }; }
    if (G.obj === 2) { const n = groupLeft('last'); return { f: wp / 100, txt: `${n} in the war band · well ${wp}% · Isha ${ip}%` }; }
    return { f: wp / 100, txt: `well ${wp}% · Isha ${ip}%` };
  },
  fail: () => G.ms.well.dead || G.ms.isha.members[0].dead,
  ledger(win) { return [['Contract', win ? 140000 : 0]]; },
  scout: () => [MA_OA.W],
};
dsReg('d_oath', { title: "Oath at Isha's Well", client: 'tesh', type: 'DEFENCE', tier: 3, big: true,
  blurb: "Every Tesh clan is gathering at Isha's Well to swear to Redwell, and the Varr are coming from three sides to break the gathering. Hold the oldest well in the Ember Sea beside the Tesh spears, then break Ul-Sarrak's war band. Win and the Tesh are ours.",
  pay: '140,000 cr', req: dsAfter('d_maw', 'd_nests'),
  winT: 'The Tesh have sworn to Redwell. Their spears and their tribute are ours now.', loseT: "The gathering at Isha's Well was broken. The Tesh will gather again.",
  onWin: () => { const t = dsTesh(); t.rel = 'vassal'; t.aux = Math.max(t.aux || 0, 2); t.loyalty = Math.max(t.loyalty || 0, 65); t.tributeDay = SAVE.day; } });
