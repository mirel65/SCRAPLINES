// ================= V31 mission: Water for the Tesh (d_water) =================
// Walk a Redwell water tanker up a dry wadi (ambush in the scrub), meet Kaddo's scouts at a cairn, cross the dunes in a
// rising sandstorm (Varr on the crest), and hold Hollow Rock, a Tesh camp in a rock hollow, while the cistern fills.
const MA_WT = { DZ: { x: 800, y: 2430 }, L: { x: 930, y: 2500 }, CAIRN: { x: 724, y: 1420 }, HOLLOW: { x: 820, y: 420 }, CIST: { x: 820, y: 392 }, PARK: { x: 820, y: 566 } };
const MA_WT_LEGS = [
  [[770, 2230], [732, 2080], [694, 1940], [720, 1800], [692, 1660], [702, 1530], [724, 1460]],
  [[744, 1330], [820, 1160], [880, 1010], [862, 862], [832, 742], [822, 646], [MA_WT.PARK.x, MA_WT.PARK.y]],
];
const MA_WT_HOLLOW = maHollowPoly(MA_WT.HOLLOW.x, MA_WT.HOLLOW.y, 330, 214, Math.PI / 2, 0.52, 3121);
const MA_WT_MESA = [MA_WT_HOLLOW, dsMesaPoly(1340, 1500, 170, 220, 3122, 16, 0.24), dsMesaPoly(240, 1150, 150, 130, 3123, 14, 0.22), dsMesaPoly(1320, 2160, 140, 110, 3124, 14, 0.2)];
const MA_WT_TENTS = [[690, 360, 0.3, '#2f3a6b'], [700, 482, 1.1, '#7a5634'], [944, 488, -1.2, '#2f3a6b'], [820, 268, 0.2, '#6a4a30'], [746, 282, 0.9, '#3a4678'], [898, 284, -0.7, '#7a5634']];
MISSIONS.d_water = {
  id: 'd_water', type: 'Escort', desert: true, maNav: true, P: { DZ: MA_WT.DZ },
  title: () => 'Water for the Tesh',
  lede: () => "The Tesh at Hollow Rock are down to the mud in their cistern. Redwell has water to spare and Quell wants friends out here. Walk the tanker up the dry wadi to the cairn where Kaddo's scouts wait, across the dunes to Hollow Rock, and hold the camp while the cistern fills. The Varr know what a water truck is worth.",
  objectives: () => ['Walk the tanker up the dry wadi to the cairn', 'Cross the dunes to Hollow Rock', 'Hold while the cistern fills'],
  vars: () => ({ D: 'TANKER' }),
  auxAt: () => ({ x: MA_WT.DZ.x + 130, y: MA_WT.DZ.y - 110 }),
  lines: {
    start: [['QUELL', 'Tanker is full. Eight thousand litres for Hollow Rock. Walk it up the wadi, the Tesh meet you at the cairn.'], ['TANKER', 'Tanker driver. I go when the guns go.']],
    waiting: [['TANKER', 'Holding. I am not driving into that wadi alone.'], ['TANKER', 'Nobody near the tanker. I am stopped.']],
    threat: [['TANKER', 'They are on the tanker! Stopping!'], ['TANKER', 'Spears on the cab!']],
    rolling: [['TANKER', 'Clear. Rolling.'], ['TANKER', 'Moving again.']],
    wadi: [['{S}', 'Ambush! Both banks of the wadi!'], ['{S}', 'They were lying in the scrub! Contact both sides!']],
    o1: [['KADDO', 'You are the water people. I am Kaddo. We walk with you to Hollow Rock.'], ['QUELL', 'Kaddo leads the Tesh warriors. Be polite. They have waited two days on this cairn.'], ['KADDO', 'Three days.']],
    storm: [['KADDO', 'Wind is coming. Stay close to the truck. In the sand you lose each other.']],
    crest: [['KADDO', 'Varr on the crest. They smell the water.'], ['{S}', 'Crest is full of veils! They are coming down!']],
    o2: [['TESH', 'Water! The water is come!'], ['QUELL', 'Run the hose. Fill that cistern and keep them off the truck.']],
    pumpWave: [['KADDO', 'They come for the water. They always come for the water.'], ['{S}', 'More Varr in the gap!'], ['KADDO', 'Another band. Hold the mouth of the rock.']],
    pumpHalf: [['TANKER', 'Half the tank is in. Keep them off me.']],
    contested: [['TANKER', 'Can not pump with Varr at the hose!']],
    haulerHit: [['TANKER', 'They are hitting the tank!'], ['TANKER', 'Tank is taking spears! I am leaking!']],
    haulerLow: [['TANKER', 'She is holed bad! I will not last much more!']],
    win: [['KADDO', 'The cistern is full. My people drink because of you. The Tesh remember this.'], ['QUELL', 'That is a friend made. Bring the tanker home empty.']],
    lose: [['QUELL', 'The tanker is gone, and the water with it. Pull back.']],
    ambient: [['TANKER', 'Eight thousand litres and a sandstorm. What could go wrong.'], ['KADDO', 'Your walker is loud. The Varr hear it a long way.']],
  },
  map() {
    const S = MA_WT;
    return desertSpec({ w: 1600, h: 2600, seed: 31311 + (CTX.c.id % 3), mesas: MA_WT_MESA, dunes: 1.4, wind: 0.2,
      wadis: [{ pts: [[790, 2360], ...MA_WT_LEGS[0]], w: 74 }],
      soft: [[960, 1180, 120], [560, 900, 110], [1100, 700, 90]],
      clear: [[S.DZ.x, S.DZ.y, 220, 'pan'], [S.CAIRN.x, S.CAIRN.y, 90, 'small'], [S.HOLLOW.x, S.HOLLOW.y + 40, 200, 'camp']],
      trails: [[...MA_WT_LEGS[1]]],
      roads: [{ pts: [[800, 2600], [790, 2360]], w: 30 }],
      obst: [[S.L.x, S.L.y, 50], [S.CIST.x, S.CIST.y, 30], [S.CAIRN.x + 26, S.CAIRN.y, 12]], block: [[S.L.x, S.L.y, 40]],
      brushF: [[612, 1860, 50], [834, 1800, 46], [600, 1700, 44], [816, 1640, 44], [640, 2020, 40], [800, 1980, 40]],
      scrub: 12, thorns: 8, stones: 260, bones: 4,
      noTree: (x, y, r) => [...MA_WT_LEGS[0], ...MA_WT_LEGS[1]].some(([px, py]) => hyp(x - px, y - py) < 56 + r) || hyp(x - S.HOLLOW.x, y - S.HOLLOW.y) < 230 + r,
      noDune: (x, y) => hyp(x - S.HOLLOW.x, y - S.HOLLOW.y) < 240,
      mawNo: () => true,
      paint: g => {
        paintDZ(g, S.DZ, S.L, 'DZ-E4', -0.35);
        maSign(g, 840, 2330, 'HOLLOW ROCK');
        dsPipe(g, [[760, 2600], [760, 2480], [700, 2440]], false);
        maCairn(g, S.CAIRN.x + 26, S.CAIRN.y);
        maCistern(g, S.CIST.x, S.CIST.y, 30);
        for (const [x, y, a, c] of MA_WT_TENTS) dsTent(g, x, y, a, c, 16);
        maAwning(g, 722, 414, 50, 30, 0.2, '#6e4a2e'); maAwning(g, 920, 432, 46, 28, -0.3, '#2f3a6b');
        maPen(g, 962, 378, 40, 30, 3125);
        drawFirePit(g, 770, 448, 8); drawFirePit(g, 878, 478, 7);
        dsBones(g, 540, 1500, 1.2, 0.4); dsBones(g, 1120, 1960, 1.4, 2.2);
      } });
  },
  setup() {
    const S = MA_WT, ms = G.ms = { pump: 0, pumping: false, sayT: {}, wadiGo: false, crestGo: false, stormGo: 0, waves: 0, halfSaid: false, hitT: -99, lowSaid: false };
    opsStart(S.DZ);
    dsAllyVoice('KADDO');
    ms.truck = maTruck('maWater', 'TANKER', 776, 2300, -Math.PI / 2, MA_WT_LEGS[0], 1600);
    ms.truck.driving = false;
    ms.herd = maHerd(962, 378, 6, 30, 22, 3126);
    // Kaddo's scouts wait at the cairn; the camp's own spears hold the mouth of the hollow
    ms.scouts = [spawnTeshBand(S.CAIRN.x - 40, S.CAIRN.y - 40, { name: "Kaddo's scouts", lead: 'Kaddo' }), spawnTeshBand(S.CAIRN.x + 50, S.CAIRN.y - 30, { sling: true, n: 4, name: 'Tesh slingers', lead: 'Senna' })];
    for (const sq of ms.scouts) allyGoal(sq, S.CAIRN.x, S.CAIRN.y - 30, 'hold', 60);
    ms.camp = spawnTeshBand(S.HOLLOW.x, S.HOLLOW.y + 140, { name: 'Hollow Rock spears', lead: 'Haddu' });
    allyGoal(ms.camp, S.HOLLOW.x, S.HOLLOW.y + 170, 'hold', 90);
    varrGroup('wadi', { breakAt: 0.34 }, [['spear', 606, 1866], ['spear', 628, 1846], ['archer', 590, 1700], ['spear', 832, 1806], ['spear', 818, 1784], ['archer', 830, 1640], ['pot', 846, 1680]]);
    varrGroup('crest', { breakAt: 0.32 }, [['spear', 660, 952], ['spear', 700, 930], ['archer', 760, 912], ['pot', 980, 930], ['spear', 1010, 950], ['archer', 940, 900], ['spear', 860, 924]]);
  },
  start() { for (const l of this.lines.start) sayLine(l, 2); },
  update(dt) {
    const S = MA_WT, ms = G.ms, h = ms.truck;
    if (G.t > 4) h.driving = true;
    maHerdStep(ms.herd, dt);
    if (!ms.wadiGo && h.y < 1930) { ms.wadiGo = true; alertGroup('wadi', h.x, h.y); sayKey('wadi', {}, 2); }
    if (G.obj === 0 && h.arrived) completeObj();
    if (G.obj >= 1) {
      if ((ms.fT = (ms.fT || 0) - dt) <= 0) { ms.fT = 1.5; if (!h.arrived || G.obj === 1) ms.scouts.forEach((sq, i) => maFollow(sq, h, i ? 2.4 : -2.4, 70)); else ms.scouts.forEach((sq, i) => allyGoal(sq, S.PARK.x + (i ? 90 : -90), S.PARK.y + 90, 'hold', 110)); }
      if (!ms.stormGo && h.y < 1300) { ms.stormGo = 1; dsStorm(0.62, 14); sayKey('storm', {}, 2); }
      if (!ms.crestGo && h.y < 1160) { ms.crestGo = true; alertGroup('crest', h.x, h.y); sayKey('crest', {}, 2); }
    }
    if (G.obj === 1 && h.arrived) completeObj();
    if (G.obj === 2) {
      const el = G.t - ms.t0;
      // three bands come at the mouth of the hollow while the hose runs
      const W = [[6, 9, [[1580, 980], [1580, 1180]]], [26, 11, [[20, 1000], [20, 820]]], [48, 13, [[800, 1460], [1100, 1460], [500, 1460]]], [64, 8, [[1580, 760], [20, 760]]]];
      while (ms.waves < W.length && el >= W[ms.waves][0]) {
        const [, n, pts] = W[ms.waves]; ms.waves++;
        varrWave(pts, n, { gid: 'pw' + ms.waves, target: S.PARK, mix: ms.waves === 3 ? { spear: 5, archer: 3, pot: 2 } : { spear: 6, archer: 3, pot: 1 } });
        if (ms.waves === 3) varrWave([[1100, 1460]], 1, { gid: 'pw3r', target: S.PARK, mix: { spine: 1 }, ex: { rider: true }, threat: false, force: false });
        sayKey('pumpWave', {}, 2);
      }
      ms.contested = G.ents.some(e => isFoe(e) && hyp(e.x - h.x, e.y - h.y) < 110);
      if (ms.contested && G.t - (ms.contT || -99) > 20) { ms.contT = G.t; sayKey('contested', {}, 2); }
      if (!ms.contested) ms.pump = Math.min(1, ms.pump + dt / 78);
      if (!ms.halfSaid && ms.pump >= 0.5) { ms.halfSaid = true; sayKey('pumpHalf', {}, 1); }
      if (ms.pump >= 1) endGame(true);
    }
  },
  onObj(i) {
    const ms = G.ms;
    if (i === 1) { sayKey('o1', {}, 3); maNextLeg(ms.truck, MA_WT_LEGS[1]); }
    if (i === 2) { sayKey('o2', {}, 3); ms.t0 = G.t; ms.pumping = true; dsStorm(0, 20); }
  },
  onHauler(st) { const ms = G.ms, k = st === 'moving' ? 'rolling' : st; if (st === 'idle' || st === 'blocked' || ms.pumping || G.t - (ms.sayT[k] || -99) < 14) return; ms.sayT[k] = G.t; sayKey(k, {}, st === 'threat' ? 2 : 1); },
  onHit(e) {
    const ms = G.ms; if (e !== ms.truck) return;
    if (G.t - ms.hitT > 16) { ms.hitT = G.t; sayKey('haulerHit', {}, 2); }
    if (!ms.lowSaid && e.hp < e.maxHp * 0.35) { ms.lowSaid = true; sayKey('haulerLow', {}, 3); }
  },
  drawExtra() {
    const S = MA_WT, ms = G.ms, h = ms.truck;
    // water rising in the cistern, and the hose while it runs
    const f = ms.pump;
    if (f > 0) { ctx.fillStyle = `rgba(48,110,130,${0.35 + 0.5 * f})`; ctx.beginPath(); ctx.arc(S.CIST.x, S.CIST.y, 8 + 17 * f, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(200,240,250,.35)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(S.CIST.x - 4, S.CIST.y - 3, 4 + 8 * f, 0.5, 2.4); ctx.stroke(); }
    if (ms.pumping && !h.dead) {
      const bx = h.x - Math.cos(h.a) * 31, by = h.y - Math.sin(h.a) * 31;
      ctx.strokeStyle = '#2e4a38'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(bx, by); ctx.quadraticCurveTo((bx + S.CIST.x) / 2 + 30, (by + S.CIST.y) / 2, S.CIST.x + 22, S.CIST.y + 14); ctx.stroke();
      ctx.strokeStyle = 'rgba(140,200,170,.4)'; ctx.lineWidth = 1; ctx.stroke();
    }
    maHerdDraw(ms.herd);
  },
  marker() {
    const S = MA_WT, ms = G.ms;
    if (G.obj < 2 && ms.truck.state === 'waiting') return { x: ms.truck.x, y: ms.truck.y, r: 60, label: 'TANKER WAITING' };
    if (G.obj === 0) return { x: S.CAIRN.x, y: S.CAIRN.y, r: 80, label: 'CAIRN' };
    if (G.obj === 1) return { x: S.PARK.x, y: S.PARK.y, r: 90, label: 'HOLLOW ROCK' };
    if (G.obj === 2) return { x: ms.truck.x, y: ms.truck.y + 20, r: 170, label: 'CISTERN', prog: ms.pump };
    return null;
  },
  sub() {
    const ms = G.ms, h = ms.truck, hp = Math.ceil(Math.max(0, h.hp) / h.maxHp * 100);
    if (G.obj === 2) return { f: ms.pump, txt: `cistern ${Math.floor(ms.pump * 100)}%${ms.contested ? ' · contested' : ''} · tanker ${hp}%` };
    const st = { moving: 'rolling', waiting: 'waiting for escort', threat: 'under attack', idle: 'starting up' }[h.state] || '';
    return { f: Math.max(0, h.hp) / h.maxHp, txt: `tanker ${hp}% · ${st}` };
  },
  fail: () => G.ms.truck.dead,
  ledger(win) { return [['Contract', win ? 90000 : 0]]; },
  scout: () => [MA_WT.CAIRN],
};
dsReg('d_water', { title: 'Water for the Tesh', client: 'tesh', type: 'ESCORT', tier: 2,
  blurb: "The Tesh at Hollow Rock are down to the mud in their cistern. Walk a Redwell water tanker up the dry wadi, meet Kaddo's scouts at the cairn, cross the dunes and hold the camp while the cistern fills. The Varr know what a water truck is worth.",
  pay: '90,000 cr', req: dsAfter('d_landfall'),
  winT: 'Hollow Rock has water. The Tesh call Redwell friends now.', loseT: 'The tanker never reached Hollow Rock. The Tesh are still waiting.',
  onWin: () => { const t = dsTesh(); if (t.rel !== 'vassal') t.rel = 'friends'; t.aux = Math.max(t.aux || 0, 1); t.loyalty = Math.max(t.loyalty || 0, 55); } });
