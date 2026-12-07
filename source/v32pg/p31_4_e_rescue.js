// ================= V31 missions B: The Glass Pan (d_rescue) =================
// A Redwell tilt-rotor came down on the Glass Pan, a sheet of sand fused to glass, in Deepmaw country. Four crew are
// shut inside the wreck with Varr scavengers on the hull. Reach them, hold the wreck until the lift comes (100 s): the
// wreck is a structure the Varr hack at (if it falls, so does the crew inside). When the lift is down the crew climb out
// and walk to it. The glass is loud: a walker on it carries a long way down, and the Deepmaw hears it.
SPEAKERS.LENZ = { tag: 'LENZ', c: '#c9b88a' };     // Arvo Lenz, the downed pilot
const GP = { DZ: { x: 900, y: 2380 }, L: { x: 1030, y: 2450 }, C: { x: 930, y: 820 }, A: 2.6, LZ: { x: 1075, y: 945 }, MAW: { x: 1180, y: 1460 } };
const GP_GLASS = [[[380, 1320], [700, 1180], [1050, 1230], [1400, 1080], [1500, 760], [1320, 500], [900, 430], [520, 560], [330, 860], [300, 1120]]];
const GP_MESA = [dsMesaPoly(1560, 1560, 170, 220, 4401, 16, 0.22), dsMesaPoly(240, 1720, 150, 200, 4403, 16, 0.22), dsMesaPoly(1620, 280, 140, 120, 4405, 12, 0.2), dsMesaPoly(180, 360, 120, 140, 4407, 12, 0.24)];
// where the crew climb out (the south-east side, towards the lift)
const GP_POSTS = [-30, -5, 20, 45].map(k => [Math.round(-0.857 * k + 0.515 * 42), Math.round(0.515 * k + 0.857 * 42)]);
SITE_KITS.tilt = { draw: e => { mbDrawTilt(e.x, e.y, GP.A, 0, G ? G.t : 0, true); if (e.dead) { ctx.fillStyle = 'rgba(14,10,8,.55)'; ctx.beginPath(); ctx.ellipse(e.x, e.y, 70, 34, GP.A, 0, TAU); ctx.fill(); } } };
const gpAxis = k => [GP.C.x + Math.cos(GP.A) * k, GP.C.y + Math.sin(GP.A) * k];
const gpOnGlass = (x, y) => GP_GLASS.some(p => inPoly(x, y, p));
MISSIONS.d_rescue = {
  id: 'd_rescue', type: 'Rescue', desert: true, P: { DZ: GP.DZ },
  title: () => 'The Glass Pan',
  lede: () => 'A Redwell tilt-rotor came down on the Glass Pan, sand fused to glass, in Deepmaw country. Four crew are shut in the wreck with Varr scavengers on the hull. Reach them, hold the wreck until the lift comes, and get them aboard. Every step on the glass rings a long way down.',
  objectives: () => ['Reach the crash on the Glass Pan', 'Hold the wreck until the lift comes', 'Get the crew aboard the lift'],
  vars: () => ({}),
  lines: {
    start: [['QUELL', 'RW-T4 went down on the Glass Pan an hour ago. Lenz and three crew, alive, shut inside.'], ['LENZ', 'Redwell, Lenz. Something is banging on the hull. Please hurry.']],
    glass: [['LENZ', 'Careful on the glass. It rings like a bell. Every step carries down to whatever is under there.'], ['MULE', 'Listen to that. Every step sings.']],
    o1: [['LENZ', 'That is the best thing I have seen all day. Four of us, two hurt. We stay inside until the lift is down.'], ['QUELL', 'Lift is a hundred seconds out. Keep them off that hull.']],
    o2: [['QUELL', 'Lift is coming down on the pan. Walk them over and keep the Varr off the ramp.'], ['LENZ', 'Coming out. Do not let it come up under us.']],
    hullHit: [['LENZ', 'They are hacking at the hull!'], ['LENZ', 'Spears through the door seal! Get them off!']],
    hullLow: [['LENZ', 'The hull is coming apart! We cannot stay in here much longer!']],
    wave: [['{S}', 'Varr on the glass, {DIR}!'], ['LENZ', 'More of them, {DIR}. They want the wreck.']],
    skitters: [['{S}', 'Skitters coming across the pan!'], ['{S}', 'Little ones, lots of them, from the south!']],
    crewHit: [['LENZ', 'They are on us! Help!'], ['LENZ', 'Spears! Cover us!']],
    crewDown: [['LENZ', 'We lost one! God, we lost one.'], ['QUELL', 'One of the crew is down. Keep the rest alive.']],
    mawNear: [['LENZ', 'The ground is humming. That is how it found us the first time.']],
    win: [['LENZ', 'Aboard. All of us who are left. Thank you, Redwell.'], ['QUELL', 'Lift is up. Good work out there.']],
    lose: [['QUELL', 'We lost the crew. Pull out.']],
    wreckLost: [['QUELL', 'The wreck is gone. They were still inside.']],
  },
  map() {
    const C = GP.C;
    return desertSpec({ w: 1800, h: 2600, seed: 31431 + (CTX.c.id % 3), mesas: GP_MESA, glass: GP_GLASS, dunes: 1.1, wind: 0.4,
      soft: [[600, 1600, 110], [1180, 1800, 110]],
      wadis: [{ pts: [[420, 1900], [600, 1760], [780, 1800], [960, 1960]], w: 36 }],
      clear: [[GP.DZ.x, GP.DZ.y, 220, 'pan']],
      trails: [[[GP.DZ.x, GP.DZ.y - 80], [880, 2000], [900, 1600], [920, 1300]]],
      obst: [[GP.L.x, GP.L.y, 50], ...[-56, -22, 14, 46].map(k => [...gpAxis(k), 17])], block: [[GP.L.x, GP.L.y, 40]],
      covers: [[-70, 20], [60, -20], [10, 60]].map(([dx, dy]) => ({ x: C.x + dx, y: C.y + dy, r: 26 })),
      thorns: 5, scrub: 10, bones: 6,
      noTree: (x, y, r) => hyp(x - C.x, y - C.y) < 160 + r,
      paint: (g, rnd) => {
        paintDZ(g, GP.DZ, GP.L, 'DZ-G2', -0.35);
        // the skid: a black groove ploughed across the glass, the glass starred round it
        const sk = [[1260, 610], [1170, 680], [1060, 740], [C.x + 40, C.y - 20]];
        pathSmooth(g, sk); g.strokeStyle = 'rgba(20,14,10,.5)'; g.lineWidth = 30; g.stroke(); pathSmooth(g, sk); g.strokeStyle = 'rgba(40,30,22,.7)'; g.lineWidth = 12; g.stroke();
        for (let i = 0; i < 40; i++) { const t = rnd(), k = Math.min(sk.length - 2, Math.floor(t * (sk.length - 1))), f = t * (sk.length - 1) - k, x = sk[k][0] + (sk[k + 1][0] - sk[k][0]) * f + rr(-24, 24), y = sk[k][1] + (sk[k + 1][1] - sk[k][1]) * f + rr(-24, 24); g.strokeStyle = 'rgba(230,240,240,.3)'; g.lineWidth = 0.8; for (let j = 0; j < 4; j++) { const a = rnd() * TAU, L = 6 + rnd() * 14; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L); g.stroke(); } }
        // scorch under the wreck, a torn fan and panels thrown along the skid
        const gr = g.createRadialGradient(C.x, C.y, 10, C.x, C.y, 110); gr.addColorStop(0, 'rgba(16,10,8,.6)'); gr.addColorStop(1, 'rgba(16,10,8,0)'); g.fillStyle = gr; g.beginPath(); g.arc(C.x, C.y, 110, 0, TAU); g.fill();
        g.save(); g.translate(1100, 700); g.rotate(0.7); g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.arc(3, 4, 16, 0, TAU); g.fill(); g.fillStyle = '#3a332c'; g.beginPath(); g.arc(0, 0, 16, 0, TAU); g.fill(); g.fillStyle = '#272320'; g.beginPath(); g.arc(0, 0, 12, 0, TAU); g.fill(); g.fillStyle = '#4a4238'; for (let i = 0; i < 3; i++) { g.rotate(TAU / 3); g.fillRect(2, -2, 10, 4); } g.restore();
        for (const [x, y, a] of [[1180, 650, 0.3], [1010, 770, 1.2], [1220, 600, -0.6], [860, 900, 2]]) { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(-7, -3, 16, 8); g.fillStyle = '#9a8a70'; g.fillRect(-9, -5, 16, 8); g.fillStyle = '#8a3d2a'; g.fillRect(-9, 1, 16, 2); g.restore(); }
        // the lift's landing mark: the crew sprayed it on the glass
        g.strokeStyle = 'rgba(240,120,60,.75)'; g.lineWidth = 4; g.beginPath(); g.arc(GP.LZ.x, GP.LZ.y, 34, 0, TAU); g.stroke(); g.beginPath(); g.moveTo(GP.LZ.x - 20, GP.LZ.y); g.lineTo(GP.LZ.x + 20, GP.LZ.y); g.moveTo(GP.LZ.x, GP.LZ.y - 20); g.lineTo(GP.LZ.x, GP.LZ.y + 20); g.stroke();
        dsBones(g, 640, 1400, 1.4, 0.4, rnd); dsBones(g, 1300, 1200, 1.1, 1.9, rnd);
      } });
  },
  setup() {
    const C = GP.C, ms = G.ms = { hold: 0, holdOn: false, waveI: 0, lift: null, saved: 0, hitT: -99, glassSaid: false, mawSaid: false, endT: -1, aggT: 0, out: false, lowSaid: false };
    // the wreck: the Varr hack at it; the crew are safe inside while it stands
    ms.wreck = addStruct({ kind: 'rig', inst: 'tilt', x: C.x, y: C.y, r: 28, hp: 2600, maxHp: 2600, sight: 170, spin: 0, lv: 1, hidden: true });   // the scavengers pick at it but do not break in until we come
    opsStart(GP.DZ);
    G.heal = { x: GP.DZ.x, y: GP.DZ.y, r: 170 };
    dsAllyVoice('KADDO');
    ms.crew = spawnCrew(['Lenz', 'Imara', 'Rusk', 'Ochoa'], C.x, C.y);
    ms.crew.forEach((c, i) => { c.hidden = true; c.hp = c.maxHp = 70; c.col = '#c07a3a'; c.x = C.x + GP_POSTS[i][0]; c.y = C.y + GP_POSTS[i][1]; c.post = { x: c.x, y: c.y }; });
    ms.maw = spawnMaw(GP.MAW.x, GP.MAW.y, { hp: 3200, sleep: true, aggro: 1, roamR: 450, bite: 0.75, fleeFrac: 0.14, upT: 3.6 });
    varrGroup('scav', { breakAt: 0.35, label: 'scavengers' }, [['spear', C.x + 80, C.y + 50], ['spear', C.x - 60, C.y - 70], ['spear', C.x + 30, C.y - 90], ['spear', C.x - 100, C.y + 40], ['archer', C.x + 130, C.y - 20], ['archer', C.x - 30, C.y + 110], ['pot', C.x + 100, C.y + 100]]);
    varrGroup('dune', { breakAt: 0.35, label: 'Varr' }, [['spear', 640, 1480], ['spear', 680, 1520], ['spear', 600, 1530], ['archer', 700, 1460], ['archer', 620, 1440]]);
    group('nest', { breakAt: 0, label: 'skitters' }, Array.from({ length: 8 }, (_, i) => ['skitter', 640 + Math.cos(i * 0.8) * rr(20, 60), 1780 + Math.sin(i * 0.8) * rr(15, 35)]));
    finalizeGroups();
  },
  start() { for (const l of this.lines.start) sayLine(l, 2); },
  auxAt: () => ({ x: GP.DZ.x + 140, y: GP.DZ.y - 90 }),
  auxGoal: () => G.obj === 0 ? { x: GP.C.x, y: GP.C.y + 120, mode: 'push', r: 90 } : G.obj === 1 ? { x: GP.C.x - 40, y: GP.C.y - 90, mode: 'hold', r: 110 } : { x: GP.LZ.x, y: GP.LZ.y + 70, mode: 'hold', r: 90 },
  update(dt) {
    const ms = G.ms, C = GP.C, m = G.mech;
    for (const c of ms.crew) if (!c.dead) c.work = (c.work || 0) + dt;
    if (Math.random() < dt * 2.5) { const [x, y] = gpAxis(-8); smoke(x + rr(-6, 6), y + rr(-6, 6), 7, 26, '40,34,30'); }
    // the glass carries: a walker on it is heard much further off
    const onGlass = m && !m.dead && !m.absent && gpOnGlass(m.x, m.y);
    if (onGlass && !ms.glassSaid) { ms.glassSaid = true; sayKey('glass', {}, 2); }
    if ((ms.aggT -= dt) <= 0) { ms.aggT = 0.4; if (ms.maw && ms.maw.st !== 'dead') ms.maw.aggro = onGlass ? 1.4 : 0.9; }
    if (ms.maw && !ms.mawSaid && ms.maw.st !== 'dead' && !ms.maw.sleep && hyp(ms.maw.x - C.x, ms.maw.y - C.y) < 500) { ms.mawSaid = true; sayKey('mawNear', {}, 2); }
    if (G.obj === 0 && anyUnitNear(C, 150)) completeObj();
    if (G.obj === 1) {
      ms.hold += dt;
      const W = [6, 30, 55, 78], el = ms.hold;
      if (ms.waveI < W.length && el >= W[ms.waveI]) {
        const i = ms.waveI++;
        if (i === 0) { varrWave([[800, -24], [1100, -24]], 9, { gid: 'gw0', target: C, mix: { spear: 6, archer: 3, pot: 1 } }); sayKey('wave', { DIR: 'north' }, 2); }
        if (i === 1) { varrWave([[-24, 700], [1824, 620]], 10, { gid: 'gw1', target: C, mix: { spear: 6, archer: 3, pot: 1 } }); sayKey('wave', { DIR: 'west and east' }, 2); }
        if (i === 2) { varrWave([[700, 1800], [900, 1900]], 8, { gid: 'gw2', target: C, mix: { skitter: 1 } }); sayKey('skitters', {}, 2); }
        if (i === 3) { varrWave([[900, -24], [1824, 900]], 11, { gid: 'gw3', target: C, mix: { spear: 6, archer: 2, pot: 2 } }); varrWave([[1824, 900]], 1, { gid: 'gw3s', target: C, mix: { spine: 1 }, threat: false, delay: 4 }); sayKey('wave', { DIR: 'north and east' }, 2); }
        sfx('vhorn');
      }
      if (ms.hold >= 24 && ms.maw.sleep) dsMawWake(ms.maw);
      if (ms.hold >= 100) completeObj();
    }
    if (G.obj === 2) {
      const L = ms.lift, k = clamp((G.t - L.t0) / 7, 0, 1); L.h = 1 - k;
      if (!ms.lastWave && G.t - L.t0 > 6) { ms.lastWave = true; varrWave([[700, -24], [1300, -24]], 8, { gid: 'gw4', target: GP.C, mix: { spear: 6, archer: 3, pot: 1 } }); }
      if (L.h < 0.15) {
        if (!ms.out) { ms.out = true; ms.crew.forEach(c => { c.hidden = false; fx({ type: 'puff', x: c.x, y: c.y, r: 4, c: '120,104,80', life: 0.5 }); }); }
        mbCrewTo(ms.crew, GP.LZ, ms, 34);
      }
      const left = ms.crew.filter(c => !c.dead).length;
      if (!left && ms.saved > 0) { if (ms.endT < 0) ms.endT = G.t; if (G.t - ms.endT > 1.5) endGame(true); }
    }
  },
  onObj(i) {
    const ms = G.ms;
    sayKey('o' + i, {}, 2);
    if (i === 1) ms.wreck.hidden = false;
    if (i === 2) ms.lift = { x: GP.LZ.x + 8, y: GP.LZ.y - 6, a: -2.3, h: 1, t0: G.t };
  },
  onHit(e) {
    const ms = G.ms;
    if (e === ms.wreck) { if (G.t - ms.hitT > 14) { ms.hitT = G.t; sayKey('hullHit', {}, 2); } if (!ms.lowSaid && e.hp < e.maxHp * 0.4) { ms.lowSaid = true; sayKey('hullLow', {}, 3); } }
    if (e.kind === 'crew' && G.t - ms.hitT > 14) { ms.hitT = G.t; sayKey('crewHit', {}, 2); }
  },
  onCrewDown() { sayKey('crewDown', {}, 3); },
  onStructLost(e) { const ms = G.ms; if (e === ms.wreck && !ms.out) { for (const c of ms.crew) if (!c.dead) { c.dead = true; c.hp = 0; } sayKey('wreckLost', {}, 3); } },
  marker() {
    const ms = G.ms;
    if (G.obj === 0) return { x: GP.C.x, y: GP.C.y, r: 140, label: 'CRASH SITE' };
    if (G.obj === 1) return { x: GP.C.x, y: GP.C.y, r: 130, label: 'HOLD THE WRECK', prog: clamp(ms.hold / 100, 0, 1) };
    if (G.obj === 2) return { x: GP.LZ.x, y: GP.LZ.y, r: 60, label: 'LIFT' };
    return null;
  },
  sub() {
    const ms = G.ms, alive = ms.crew.filter(c => !c.dead).length;
    if (G.obj === 1) return { f: clamp(ms.hold / 100, 0, 1), txt: `lift in ${Math.max(0, Math.ceil(100 - ms.hold))} s · hull ${Math.ceil(Math.max(0, ms.wreck.hp) / ms.wreck.maxHp * 100)}%` };
    if (G.obj === 2) return { f: ms.saved / 4, txt: `${ms.saved} aboard · ${alive} walking` };
    return null;
  },
  drawExtra() {
    const ms = G.ms;
    if (ms.lift) mbDrawTilt(ms.lift.x, ms.lift.y, ms.lift.a, ms.lift.h, G.t, false);
  },
  fail() { const ms = G.ms; return ms.saved === 0 && ms.crew.every(c => c.dead); },
  ledger() { const n = G.ms.saved; return [['Rescue fee', 120000], [`Crew bonus (${n} of 4)`, n * 15000]]; },
  scout: () => [GP.C],
};
dsReg('d_rescue', { title: 'The Glass Pan', client: 'ember', type: 'RESCUE', tier: 2,
  blurb: 'A Redwell tilt-rotor is down on the Glass Pan in Deepmaw country, four crew shut inside with Varr on the hull. Reach the wreck, hold it until the lift comes and get them aboard. The glass carries every step.',
  pay: '120,000 cr + 15,000 a crewman', req: dsAfter('d_oath'),
  result: (win) => win ? { t: 'The Glass Pan crew came home on the lift. Lenz says he will buy the walker a drink.', k: 'good' } : null,
  loseT: 'Nobody came back from the Glass Pan. Redwell lost a crew.', noRetry: true });
// hidden crew (inside the wreck) are not drawn
const _mbDrawCrew2 = drawCrew;
drawCrew = function (c) { if (c.hidden) return; _mbDrawCrew2(c); };
