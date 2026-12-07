// ================= V31 missions B: Sand Gate (d_raid) =================
// The Varr war camp in a dune hollow: a bone palisade with four red-stone towers, war tents and stores inside, and a bone
// pen full of Tesh taken on the trails. Kaddo comes himself. Breach the wall, burn five tents and stores (stand a walker
// or a soldier against one to set a charge), cut the Tesh loose (soldiers or Tesh at the pen) and walk them to the
// lander. Ul-Sarrak's horn-bearer Dhuul rides a spineback in the camp.
const SG = { DZ: { x: 900, y: 2380 }, L: { x: 1030, y: 2450 }, C: { x: 900, y: 860 }, R: 300, PEN: { x: 965, y: 975 } };
const SG_TARGETS = [['tent', -150, -60], ['tent', 150, -80], ['tent', -20, -180], ['oil', 185, 70], ['fodder', -175, 110]];
const SG_TOWERS = [Math.PI / 2 - 0.3, Math.PI / 2 + 0.3, -0.75, -Math.PI + 0.75];
const SG_MESA = [dsMesaPoly(250, 620, 170, 240, 4301, 16, 0.22), dsMesaPoly(1560, 1340, 170, 250, 4303, 16, 0.2), dsMesaPoly(1340, 2020, 90, 80, 4305, 12, 0.25), dsMesaPoly(1620, 420, 130, 110, 4307, 12, 0.22)];
MISSIONS.d_raid = {
  id: 'd_raid', type: 'Raid', desert: true, P: { DZ: SG.DZ },
  title: () => 'Sand Gate',
  lede: () => 'Sand Gate is the Varr war camp in a dune hollow: a bone palisade, four red-stone towers, war tents and stores, and a bone pen full of Tesh taken on the trails. Kaddo comes himself. Break in, burn the tents and stores, cut his people loose and walk them to the lander.',
  objectives: () => ['Break into the war camp', 'Burn the war tents and stores', 'Cut the Tesh captives loose', 'Walk the captives out to the lander'],
  vars: () => ({}),
  lines: {
    start: [['KADDO', 'Sand Gate. Their war camp. They keep my people in a bone pen in the middle.'], ['QUELL', 'Burn their tents and stores, cut the Tesh loose, walk them to the lander. Stand against a tent to set a charge.']],
    o1: [['KADDO', 'We are in. Burn everything that is theirs.'], ['{S}', 'Inside the wall. Tents ahead.']],
    o2: [['KADDO', 'It all burns. Now the pen. Cut them loose. Knives, not guns.'], ['QUELL', 'Get a squad to the pen. The walker cannot untie anybody.']],
    o3: [['KADDO', 'They are free. Walk them out. The Varr will come for them.'], ['TESH', 'Water. Thank you. Water.']],
    planted: [['{S}', 'Charge set. Step back.'], ['MULE', 'Charge on it. Four seconds.']],
    storeDown: [['{S}', 'Tent is burning!'], ['{S}', 'That one went up.'], ['MULE', 'More smoke for the sky.']],
    oilDown: [['{S}', 'Their lamp oil! Whole store went up!'], ['MULE', 'Stay out of that fire.']],
    rider: [['KADDO', 'That is Dhuul. He carries Ul-Sarrak\'s horn. Kill him and this camp breaks.']],
    riderDown: [['KADDO', 'Dhuul is on foot! Finish him!']],
    counter: [['{S}', 'Horns everywhere. They are coming back for the camp.'], ['KADDO', 'They heard the fire. Here they come.']],
    chase: [['KADDO', 'They want my people back. Do not let them.'], ['{S}', 'Varr behind us! Keep the Tesh moving!']],
    capDown: [['KADDO', 'They killed one of mine! Keep them close!'], ['{S}', 'Lost one of the Tesh!']],
    win: [['KADDO', 'All aboard. You kept your word, Redwell.'], ['QUELL', 'Good work. The Tesh will not forget Sand Gate.']],
    lose: [['QUELL', 'Pull out. We come back for them another day.']],
  },
  map() {
    const C = SG.C;
    return desertSpec({ w: 1800, h: 2600, seed: 31421 + (CTX.c.id % 3), mesas: SG_MESA, dunes: 1.5, wind: 0.2,
      soft: [[620, 1500, 110], [1180, 1700, 120], [700, 400, 100]],
      wadis: [{ pts: [[300, 1900], [500, 1820], [660, 1860], [820, 2000]], w: 34 }],
      clear: [[SG.DZ.x, SG.DZ.y, 220, 'pan'], [C.x, C.y, 340, 'dark'], [C.x, C.y + 420, 120, 'small']],
      trails: [[[SG.DZ.x, SG.DZ.y - 80], [880, 1900], [910, 1500], [900, 1170]], [[C.x, C.y - 300], [880, 300], [940, -20]], [[C.x + 300, C.y], [1300, 900], [1820, 960]]],
      obst: [[SG.L.x, SG.L.y, 50]], block: [[SG.L.x, SG.L.y, 40]],
      thorns: 6, scrub: 12, bones: 8,
      noTree: (x, y, r) => hyp(x - C.x, y - C.y) < SG.R + 60 + r,
      noDune: (x, y) => hyp(x - C.x, y - C.y) < SG.R + 50,
      paint: (g, rnd) => {
        paintDZ(g, SG.DZ, SG.L, 'DZ-S1', -0.35);
        // the hollow: a ring of slip faces falling in towards the camp
        for (let i = 0; i < 40; i++) { const a = i / 40 * TAU + rnd() * 0.1, r0 = SG.R + 70 + rnd() * 30; g.strokeStyle = 'rgba(60,40,24,.22)'; g.lineWidth = 6 + rnd() * 6; g.beginPath(); g.arc(C.x, C.y, r0, a, a + 0.12); g.stroke(); g.strokeStyle = 'rgba(220,180,130,.18)'; g.lineWidth = 3; g.beginPath(); g.arc(C.x, C.y, r0 + 10, a, a + 0.12); g.stroke(); }
        // the camp floor: trodden, ash, the big fire, bone racks, hides pegged out, the horn post
        drawFirePit(g, C.x, C.y, 13);
        for (const [dx, dy, a] of [[-60, 150, 0.2], [80, -170, 1.4], [-200, -10, 1.0], [210, -20, -0.6], [40, 200, 0.4]]) { g.save(); g.translate(C.x + dx, C.y + dy); g.rotate(a); g.fillStyle = '#7a5a3a'; g.fillRect(-14, -9, 28, 18); g.strokeStyle = '#d8ccb4'; g.lineWidth = 1.5; g.strokeRect(-14, -9, 28, 18); g.fillStyle = '#d8ccb4'; for (const [px, py] of [[-14, -9], [14, -9], [-14, 9], [14, 9]]) { g.beginPath(); g.arc(px, py, 1.8, 0, TAU); g.fill(); } g.restore(); }
        dsBones(g, C.x - 90, C.y + 210, 1.3, 0.3, rnd); dsBones(g, C.x + 120, C.y + 190, 1, 2.6, rnd); dsBones(g, 1240, 1500, 1.2, 1.1, rnd);
        g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.arc(C.x + 4, C.y - 76, 7, 0, TAU); g.fill(); g.fillStyle = '#4a3a2a'; g.beginPath(); g.arc(C.x, C.y - 80, 5, 0, TAU); g.fill();
        g.strokeStyle = '#e4d8c0'; g.lineWidth = 2.5; g.beginPath(); g.arc(C.x, C.y - 80, 10, Math.PI * 1.1, Math.PI * 1.9); g.stroke();
        // the pen floor
        g.fillStyle = 'rgba(70,48,30,.5)'; g.beginPath(); g.ellipse(SG.PEN.x, SG.PEN.y, 46, 36, 0, 0, TAU); g.fill();
      } });
  },
  setup() {
    const C = SG.C, ms = G.ms = { stores: [], burned: 0, cut: 0, cutOn: false, contested: false, freed: false, caps: [], saved: 0, ev: {}, lostSaid: -99 };
    opsStart(SG.DZ);
    G.heal = { x: SG.DZ.x, y: SG.DZ.y, r: 170 };
    dsAllyVoice('KADDO');
    ms.kaddo = spawnTeshBand(SG.DZ.x - 130, SG.DZ.y - 90, { name: "Kaddo's spears", lead: 'Kaddo', hp: 70 });
    allyGoal(ms.kaddo, C.x - 80, C.y + SG.R + 160, 'push', 80);
    addRing({ cx: C.x, cy: C.y, R: SG.R, team: 'n', style: 'bone', gates: [Math.PI / 2, -Math.PI / 2, 0] });
    for (const a of SG_TOWERS) dsTower(C.x + Math.cos(a) * (SG.R + 8), C.y + Math.sin(a) * (SG.R + 8), 'camp');
    for (const [type, dx, dy] of SG_TARGETS) ms.stores.push(mbAddStore(C.x + dx, C.y + dy, type, 'stores'));
    varrGroup('camp', { breakAt: 0.28, drums: true, label: 'war camp' }, [['spear', C.x - 70, C.y + 40], ['spear', C.x + 70, C.y + 50], ['spear', C.x, C.y + 130], ['spear', C.x - 130, C.y - 120], ['spear', C.x + 120, C.y - 140], ['spear', C.x - 60, C.y - 100], ['spear', C.x + 200, C.y - 10], ['spear', C.x - 210, C.y + 20],
      ['archer', C.x - 100, C.y - 200], ['archer', C.x + 90, C.y - 210], ['archer', C.x + 210, C.y + 140], ['archer', C.x - 200, C.y + 160], ['pot', C.x - 30, C.y + 200], ['pot', C.x + 40, C.y - 60], ['pot', C.x + 150, C.y + 10],
      ['spine', C.x + 20, C.y - 30, { rider: true, name: 'Dhuul' }]]);
    varrGroup('south', { breakAt: 0.35, label: 'pickets' }, [['spear', 880, 1460], ['spear', 930, 1490], ['spear', 860, 1510], ['archer', 960, 1430], ['pot', 900, 1540]]);
    varrGroup('east', { breakAt: 0.35, label: 'Varr' }, [['spear', 1300, 1090], ['spear', 1340, 1120], ['archer', 1270, 1050], ['archer', 1360, 1060]]);
    group('nest', { breakAt: 0, label: 'skitters' }, Array.from({ length: 8 }, (_, i) => ['skitter', 560 + Math.cos(i * 0.8) * rr(20, 60), 1840 + Math.sin(i * 0.8) * rr(15, 35)]));
    finalizeGroups();
  },
  start() { for (const l of this.lines.start) sayLine(l, 2); },
  auxAt: () => ({ x: SG.DZ.x + 130, y: SG.DZ.y - 90 }),
  inside: e => hyp(e.x - SG.C.x, e.y - SG.C.y) < SG.R - 30,
  update(dt) {
    const ms = G.ms, C = SG.C;
    mbStoreTick(ms.stores, dt, () => sayKey('planted', {}, 1));
    if (G.obj === 0 && G.ents.some(e => mbOurs(e) && this.inside(e))) completeObj();
    if (G.obj === 1 && ms.stores.every(t => t.dead)) completeObj();
    if (G.obj === 2) {
      const P = SG.PEN;
      ms.cutOn = G.ents.some(e => e.kind === 'soldier' && !e.dead && e.squad && !e.squad.ally && hyp(e.x - P.x, e.y - P.y) < 52); // one of our squads cuts them loose, so we are there to walk them out
      ms.contested = G.ents.some(e => isFoe(e) && e.kind !== 'maw' && hyp(e.x - P.x, e.y - P.y) < 95);
      if (ms.cutOn && !ms.contested) ms.cut = Math.min(1, ms.cut + dt / 8);
      if (ms.cut >= 1) { this.free(); completeObj(); }
    }
    if (G.obj === 3) {
      crewFollow(ms.caps, SG.L, ms);
      // the captives walk out through the breach, not into the bone wall
      // once they can see the lander they run for the ramp on their own
      for (const c of ms.caps) if (!c.dead) { c.work = (c.work || 0) + dt; if (hyp(c.x - SG.L.x, c.y - SG.L.y) < 260) c.post = { x: SG.L.x, y: SG.L.y }; const rp = routePoint(c, c.post.x, c.post.y); if (rp) c.post = { x: rp.x, y: rp.y }; }
      const left = ms.caps.filter(c => !c.dead).length;
      if (!ms.ev.chase && G.t - ms.freeT > 20) { ms.ev.chase = 1; varrWave([[-24, 1000], [-24, 1200]], 11, { gid: 'chase1', target: { x: 900, y: 1700 }, mix: { spear: 6, archer: 2, pot: 1 } }); varrWave([[1824, 1500]], 8, { gid: 'chase2', target: { x: 900, y: 1900 }, mix: { spear: 5, archer: 2, skitter: 2 }, delay: 8 }); sayKey('chase', {}, 2); }
      if (!left) { if (ms.saved > 0) endGame(true); }
    }
    if (ms.kaddo && alive(ms.kaddo)) { const g = this.auxGoal(); if (g) allyGoal(ms.kaddo, g.x, g.y, g.mode, g.r); }
  },
  // Kaddo's band, and any Tesh auxiliaries (camp fork): the wall, the camp, the pen, then beside the freed captives
  auxGoal() {
    const C = SG.C, ms = G.ms;
    if (G.obj === 0) return { x: C.x - 60, y: C.y + SG.R + 140, mode: 'push', r: 90 };
    if (G.obj === 1) return { x: C.x, y: C.y, mode: 'push', r: 90 };
    if (G.obj === 2) return { x: SG.PEN.x - 40, y: SG.PEN.y + 30, mode: 'hold', r: 40 };
    const c = ms.caps.find(x => !x.dead); return c ? { x: c.x, y: c.y + 40, mode: 'hold', r: 60 } : null;
  },
  free() {
    const ms = G.ms, P = SG.PEN; ms.freed = true; ms.freeT = G.t;
    const names = ['Ama', 'Ressa', 'Tobo', 'Kiri', 'Ottu', 'Lisse'];
    ms.caps = names.map((name, i) => add({ team: 'p', kind: 'crew', teshCap: true, name, x: P.x + Math.cos(i) * 18, y: P.y + Math.sin(i) * 14, r: 6, hp: 80, maxHp: 80, face: Math.PI / 2, sight: 120, post: { x: P.x, y: P.y + 40 }, work: rr(0, 3) }));
  },
  onObj(i) {
    sayKey('o' + i, {}, 2);
    if (i === 2) { varrWave([[900, -24], [1300, -24]], 13, { gid: 'counter', target: SG.C, mix: { spear: 6, archer: 3, pot: 1 } }); sayKey('counter', {}, 2); sfx('vhorn'); }
  },
  onStoreDown(e) { const ms = G.ms; ms.burned++; sayKey(e.type === 'oil' ? 'oilDown' : 'storeDown', {}, 1); },
  onRiderDown() { sayKey('riderDown', {}, 3); },
  onCrewDown(e) { const ms = G.ms; if (e.teshCap && G.t - ms.lostSaid > 12) { ms.lostSaid = G.t; sayKey('capDown', {}, 2); } },
  marker() {
    const ms = G.ms;
    if (G.obj === 0) { const rg = G.rings.find(r => r.team === 'n'), open = rg && rg.segs.some(s => s.dead && !s.buried); return open ? { x: SG.C.x, y: SG.C.y + 60, r: 110, label: 'WAR CAMP' } : { x: SG.C.x, y: SG.C.y + SG.R, r: 160, label: 'BONE WALL' }; }
    if (G.obj === 1) { const f = G.mech && !G.mech.dead ? G.mech : nearestFriend(SG.C) || SG.C; let best = null, bd = 1e9; for (const t of ms.stores) if (!t.dead) { const d = hyp(t.x - f.x, t.y - f.y); if (d < bd) { bd = d; best = t; } } return best ? { x: best.x, y: best.y, r: best.r + 16, label: best.type === 'tent' ? 'WAR TENT' : best.type === 'oil' ? 'OIL STORE' : 'FODDER STORE' } : null; }
    if (G.obj === 2) return { x: SG.PEN.x, y: SG.PEN.y, r: 52, label: 'TESH PEN', prog: ms.cut };
    if (G.obj === 3) return { x: SG.L.x, y: SG.L.y, r: 100, label: 'LANDER' };
    return null;
  },
  sub() {
    const ms = G.ms;
    if (G.obj === 1) return { f: ms.stores.filter(t => t.dead).length / ms.stores.length, txt: `${ms.stores.filter(t => t.dead).length} of ${ms.stores.length} burned` };
    if (G.obj === 2) return { f: ms.cut, txt: ms.contested ? 'contested' : ms.cutOn ? `cutting ${Math.floor(ms.cut * 100)}%` : 'a squad to the pen' };
    if (G.obj === 3) { const left = ms.caps.filter(c => !c.dead).length; return { f: ms.saved / 6, txt: `${ms.saved} aboard · ${left} walking` }; }
    return null;
  },
  drawExtra() {
    const ms = G.ms, P = SG.PEN, t = G.t;
    for (const s of ms.stores) if (!s.dead) mbDrawStore(s, false);
    // the bone pen, and the Tesh sitting in it until they are cut loose
    ctx.save(); ctx.translate(P.x, P.y);
    if (!ms.freed) { const rnd = mulberry32(77); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + 0.4, x = Math.cos(a) * 18 * (0.7 + rnd() * 0.4), y = Math.sin(a) * 13 * (0.7 + rnd() * 0.4); ctx.save(); ctx.translate(x, y); ctx.rotate(a + Math.PI + Math.sin(t * 0.7 + i) * 0.1); ctx.fillStyle = '#b2853d'; ctx.beginPath(); ctx.ellipse(0, 0, 4, 5, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#2f3a6b'; ctx.beginPath(); ctx.ellipse(-1, 0, 3, 5, 0, Math.PI * 0.5, Math.PI * 1.5); ctx.fill(); ctx.fillStyle = '#8d6a48'; ctx.beginPath(); ctx.arc(1.4, 0, 3, 0, TAU); ctx.fill(); ctx.restore(); } }
    for (let i = 0; i < 22; i++) { const a = i / 22 * TAU; if (ms.freed && Math.abs(angDiff(a, Math.PI / 2)) < 0.4) continue; const x = Math.cos(a) * 44, y = Math.sin(a) * 34; ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.arc(x + 2, y + 3, 2.6, 0, TAU); ctx.fill(); ctx.fillStyle = '#e0d4bc'; ctx.beginPath(); ctx.arc(x, y, 2.4, 0, TAU); ctx.fill(); }
    ctx.strokeStyle = 'rgba(120,86,52,.85)'; ctx.lineWidth = 1.2; ctx.beginPath(); for (let i = 0; i <= 44; i++) { const a = i / 44 * TAU; if (ms.freed && Math.abs(angDiff(a, Math.PI / 2)) < 0.4) { ctx.stroke(); ctx.beginPath(); continue; } ctx.lineTo(Math.cos(a) * 44, Math.sin(a) * 34 - 1); } ctx.stroke();
    ctx.restore();
    if (G.obj === 2 && ms.cut > 0) bar(P.x, P.y - 48, 50, ms.cut, '#8f9ee0');
  },
  fail() { const ms = G.ms; return ms.freed && ms.saved === 0 && ms.caps.every(c => c.dead); },
  ledger() { const n = G.ms.saved; return [['Raid fee', 170000], [`Tesh brought home (${n})`, n * 4000]]; },
  scout: () => [SG.C],
};
dsReg('d_raid', { title: 'Sand Gate', client: 'tesh', type: 'RAID', tier: 3,
  blurb: 'The Varr war camp at Sand Gate: a bone palisade, red-stone towers, war tents and a pen full of Tesh captives. Burn the camp, cut them loose, bring them home. Kaddo comes himself.',
  pay: '170,000 cr', req: dsAfter('d_oath'),
  onWin: () => { const T = dsTesh(); T.loyalty = Math.min(100, (T.loyalty || 50) + 8); },
  winT: 'Sand Gate burned and the captives came home. The Tesh sing about it at Isha\'s Well.',
  loseT: 'Sand Gate still stands, and the Tesh are still in the pen. Kaddo asks when we go back.' });
