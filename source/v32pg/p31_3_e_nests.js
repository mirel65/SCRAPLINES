// ================= V31 mission: The Warrens (d_nests) =================
// Badlands south of Hollow Rock: red buttes and narrow canyons where the sandskitters breed. Burn five burrows (stand on
// one until the crew has torched it, or blow it up) and break the spineback den between them. Kaddo's hunters come too.
const MA_NS = { DZ: { x: 900, y: 2430 }, L: { x: 1030, y: 2500 },
  N: [{ x: 330, y: 1900 }, { x: 1480, y: 1900 }, { x: 900, y: 1480 }, { x: 420, y: 690 }, { x: 1500, y: 760 }], DEN: { x: 900, y: 1010 } };
const MA_NS_BUTTES = [[560, 2060, 150, 110], [1260, 2080, 160, 110], [220, 1600, 140, 190], [650, 1650, 130, 115], [1180, 1660, 150, 125], [1590, 1540, 140, 210],
  [900, 1250, 115, 90], [320, 1150, 135, 105], [1430, 1140, 150, 115], [670, 820, 140, 115], [1140, 860, 125, 105], [440, 400, 200, 140], [1340, 380, 210, 140], [900, 180, 160, 95]];
const MA_NS_MESA = MA_NS_BUTTES.map(([x, y, rx, ry], i) => dsMesaPoly(x, y, rx, ry, 3141 + i, 16, 0.2));
MISSIONS.d_nests = {
  id: 'd_nests', type: 'Clearance', desert: true, maNav: true, P: { DZ: MA_NS.DZ },
  title: () => 'The Warrens',
  lede: () => 'The sandskitters breed in the Warrens, a maze of red buttes south of Hollow Rock, and come out at night to strip the Tesh herds to the bone. Burn their five burrows: stand on a hole long enough and the crews torch it, or blow it in. A spineback herd dens in the middle of the maze. Kaddo brings his hunters.',
  objectives: () => ['Burn the three southern burrows', 'Break the spineback den', 'Burn the two northern burrows'],
  auxAt: () => ({ x: MA_NS.DZ.x - 140, y: MA_NS.DZ.y - 110 }),
  lines: {
    start: [['KADDO', 'The Warrens. The skitters breed in the rock and come out to eat our herds. Burn the holes.'], ['QUELL', 'Five burrows. Stand on a hole and the crews will torch it, or blow it in with something big.']],
    nestOn: [['{S}', 'On the burrow. Torches out.'], ['{S}', 'Pouring fuel down the hole.']],
    nestDown: [['{S}', 'Burrow is burning. Next one.'], ['KADDO', 'Good fire. Next hole.'], ['{S}', 'That hole is done. It caved right in.']],
    nestHot: [['{S}', 'Can not torch it with skitters all over us!'], ['KADDO', 'Kill the little ones first. Then burn.']],
    o1: [['KADDO', 'South holes are burned. Now the spinebacks. They den in the middle rocks. A big mother with them.']],
    den: [['{S}', 'Spinebacks in the hollow! Big one in the middle!'], ['KADDO', 'The mother. Do not stand in front of her.']],
    o2: [['KADDO', 'The den is broken. Two holes left, north.']],
    win: [['KADDO', 'The Warrens are quiet. The herds can graze the south flats again.'], ['QUELL', 'Nice work. Fly them home.']],
    lose: [['QUELL', 'Get out of the maze. Back to the lander.']],
    ambient: [['{S}', 'Every one of these rocks looks the same.'], ['KADDO', 'Listen. You hear them clicking under the sand.']],
  },
  map() {
    const S = MA_NS;
    return desertSpec({ w: 1800, h: 2600, seed: 31341 + (CTX.c.id % 3), mesas: MA_NS_MESA, dunes: 0.6, wind: 0.35,
      wadis: [{ pts: [[0, 1400], [300, 1390], [520, 1440], [760, 1380], [1020, 1420], [1300, 1360], [1800, 1400]], w: 34 }],
      soft: [[900, 1700, 90], [1000, 600, 100]],
      clear: [[S.DZ.x, S.DZ.y, 220, 'pan'], ...S.N.map(n => [n.x, n.y, 70, 'dark']), [S.DEN.x, S.DEN.y, 120, 'soil']],
      trails: [[[900, 2360], [900, 2200], [880, 1960], [900, 1700], [900, 1480]]],
      obst: [[S.L.x, S.L.y, 50]], block: [[S.L.x, S.L.y, 40]],
      scrub: 22, thorns: 14, stones: 420, bones: 12,
      noTree: (x, y, r) => S.N.some(n => hyp(x - n.x, y - n.y) < 80 + r) || hyp(x - S.DEN.x, y - S.DEN.y) < 130 + r,
      mawNo: () => true,
      paint: g => {
        paintDZ(g, S.DZ, S.L, 'DZ-E6', -0.35);
        for (const [x, y, s, a] of [[860, 980, 1.8, 0.3], [960, 1060, 1.4, 2.1], [870, 1080, 1.2, 1.1], [300, 1960, 1, 0.6], [1440, 1860, 1.1, 2.6], [460, 720, 1, 1.9], [1530, 800, 1.2, 0.2]]) dsBones(g, x, y, s, a);
      } });
  },
  setup() {
    const S = MA_NS, ms = G.ms = { nests: [], said: {}, denSaid: false, hotT: -99, onT: -99 };
    opsStart(S.DZ);
    dsAllyVoice('KADDO');
    ms.tesh = [spawnTeshBand(S.DZ.x - 120, S.DZ.y - 80, { name: "Kaddo's hunters", lead: 'Kaddo' }), spawnTeshBand(S.DZ.x + 120, S.DZ.y - 80, { sling: true, name: 'Tesh slingers', lead: 'Mirr' })];
    S.N.forEach((n, i) => {
      const gid = 'nest' + i;
      ms.nests.push(maNest(n.x, n.y, gid, { hp: 520, nm: 'Burrow ' + (i + 1) }));
      group(gid, { breakAt: 0, label: 'skitters' }, Array.from({ length: 6 }, (_, k) => ['skitter', n.x + Math.cos(k * 1.1) * rr(30, 80), n.y + Math.sin(k * 1.1) * rr(30, 70)]));
    });
    group('roamS', { breakAt: 0, label: 'skitters' }, Array.from({ length: 5 }, (_, k) => ['skitter', 900 + rr(-60, 60), 1880 + rr(-50, 50)]));
    group('roamN', { breakAt: 0, label: 'skitters' }, Array.from({ length: 6 }, (_, k) => ['skitter', 980 + rr(-60, 60), 620 + rr(-50, 50)]));
    const D = S.DEN;
    group('den', { breakAt: 0, label: 'spinebacks' }, [['spine', D.x, D.y, { wild: true, big: true }], ['spine', D.x - 70, D.y + 40, { wild: true }], ['spine', D.x + 70, D.y - 30, { wild: true }], ['skitter', D.x + 30, D.y + 60], ['skitter', D.x - 40, D.y - 50]]);
    ms.den0 = G.ents.filter(e => e.group === 'den' && e.kind === 'spine').length;
    const mom = G.ents.find(e => e.group === 'den' && e.big); if (mom) { mom.hp = mom.maxHp = 900; mom.r = 20; mom.barW = 50; }
    varrGroup('hunters', { breakAt: 0.4 }, [['spear', 1250, 1020], ['spear', 1270, 1050], ['archer', 1230, 1060], ['pot', 1280, 990]]);
  },
  start() { for (const l of this.lines.start) sayLine(l, 2); },
  update(dt) {
    const ms = G.ms;
    if ((ms.fT = (ms.fT || 0) - dt) <= 0) { ms.fT = 2; const m = G.mech && !G.mech.dead && !G.mech.absent ? G.mech : nearestFriend(MA_NS.DZ); if (m) ms.tesh.forEach((sq, i) => maFollow(sq, m, i ? 2.6 : -2.6, 90)); }
    const act = this.activeNests();
    ms.nests.forEach((e, i) => {
      if (e.dead) return;
      const was = e.burning > 0;
      if (act.includes(e)) maNestStep(e, dt, 6);
      if (!was && e.burning > 0 && G.t - ms.onT > 18) { ms.onT = G.t; sayKey('nestOn', {}, 1); }
      maNestPop(e, dt, 'nest' + i, 6);
      // a hot burrow: someone is on it but skitters are swarming
      if (act.includes(e) && !e.burning && G.ents.some(u => u.team === 'p' && !u.dead && (u.kind === 'soldier' || u.kind === 'mech') && hyp(u.x - e.x, u.y - e.y) < 38) && G.t - ms.hotT > 22) { ms.hotT = G.t; sayKey('nestHot', {}, 1); }
    });
    if (G.obj === 0 && ms.nests.slice(0, 3).every(e => e.dead)) completeObj();
    if (G.obj === 1) {
      if (!ms.denSaid && G.ents.some(e => e.group === 'den' && !e.dead && e.seen)) { ms.denSaid = true; sayKey('den', {}, 2); }
      if (!G.ents.some(e => e.group === 'den' && e.kind === 'spine' && !e.dead)) completeObj();
    }
    if (G.obj === 2 && ms.nests.slice(3).every(e => e.dead)) endGame(true);
  },
  // the burrows that count for the current objective (blowing up a later one early still works)
  activeNests() { const ms = G.ms; return G.obj === 0 ? ms.nests.slice(0, 3) : G.obj === 2 ? ms.nests.slice(3) : ms.nests; },
  onObj(i) {
    const ms = G.ms;
    if (i === 1) { sayKey('o1', {}, 2); const D = MA_NS.DEN; alertGroup('den', D.x, D.y + 200); }
    if (i === 2) sayKey('o2', {}, 2);
  },
  onNestDown() { sayKey('nestDown', {}, 2); },
  marker() {
    const ms = G.ms;
    if (G.obj === 1) { const live = G.ents.filter(e => e.group === 'den' && e.kind === 'spine' && !e.dead); const c = live[0] || MA_NS.DEN; return { x: c.x, y: c.y, r: 90, label: 'DEN' }; }
    const list = this.activeNests().filter(e => !e.dead); if (!list.length) return null;
    const m = G.mech && !G.mech.dead && !G.mech.absent ? G.mech : nearestFriend(MA_NS.DZ) || MA_NS.DZ;
    let best = list[0], bd = 1e9; for (const e of list) { const d = hyp(e.x - m.x, e.y - m.y); if (d < bd) { bd = d; best = e; } }
    return { x: best.x, y: best.y, r: 34, label: 'BURROW', prog: best.burn };
  },
  sub() {
    const ms = G.ms;
    if (G.obj === 1) { const n = G.ents.filter(e => e.group === 'den' && e.kind === 'spine' && !e.dead).length; return { f: 1 - n / Math.max(1, ms.den0), txt: `${n} spineback${n === 1 ? '' : 's'} in the den` }; }
    const list = this.activeNests(), left = list.filter(e => !e.dead).length, cur = list.find(e => !e.dead && e.burn > 0);
    return { f: 1 - left / list.length, txt: `${left} burrow${left === 1 ? '' : 's'} left${cur ? ` · torching ${Math.floor(cur.burn * 100)}%` : ''}` };
  },
  fail: () => false,
  ledger(win) { return [['Contract', win ? 100000 : 0]]; },
  scout: () => [MA_NS.N[0], MA_NS.N[1], MA_NS.N[2]],
};
dsReg('d_nests', { title: 'The Warrens', client: 'tesh', type: 'CLEARANCE', tier: 2,
  blurb: 'Sandskitters breed in the Warrens, a maze of red buttes south of Hollow Rock, and strip the Tesh herds at night. Burn their five burrows and break the spineback den in the middle. Kaddo brings his hunters.',
  pay: '100,000 cr', req: dsAfter('d_water'),
  winT: 'The Warrens are burned out. The Tesh herds graze the south flats again.', loseT: 'The skitters still hold the Warrens.',
  onWin: () => { const t = dsTesh(); t.loyalty = Math.min(100, (t.loyalty || 50) + 4); } });
