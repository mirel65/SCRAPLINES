// ================= V20 random jobs (1/3): the Treaty of Marren distress call =================
// The Treaty of Marren binds every licensed outfit on Hesper: a human distress call under native attack gets answered,
// whoever is calling. Today it is a Jackal barge crew. They fight beside us as AI allies (p_allies.js), follow our
// people to the lander, and once they are aboard the player decides: hand them to the Colonial marshals for the bounty,
// or take their money and sign them on as Marren squad (a special squad, SQUAD_POOL key MARREN).
SPEAKERS.CRAY = { tag: 'CRAY', c: '#c98a6a' };
CLIENTS.treaty = { name: 'Treaty of Marren', c: '#c98a6a' };   // not a payer as such: the call is answered because the Treaty says so
SPEAKERS.MARREN = { tag: 'MARREN', c: '#c4664e' };
// the crew's coats, for the allied squad before they join (same colours as the MARREN pool entry)
const JACKAL_UNI = ['#4f4636', '#2f2b23', '#7c3428'];
// a first crew always becomes Marren squad; later calls come from other crews who only pay
const CASTAWAY_CREWS = [
  { name: 'Saltjack', lead: 'Cray', tag: 'CRAY', men: ['Cray', 'Pike', 'Tallow', 'Jory', 'Moss'] },
  { name: 'Red Kettle', lead: 'Hollis', tag: 'HOLLIS', men: ['Hollis', 'Bram', 'Sooty', 'Nell', 'Corrigan'] },
  { name: 'Mudlark', lead: 'Vane', tag: 'VANE', men: ['Vane', 'Tibbs', 'Okkie', 'Lark', 'Drummond'] },
];
// our own units only: allied soldiers are 'soldier' entities too, and must not count as us arriving somewhere
const isOurs = e => !e.dead && !e.downed && (e.kind === 'mech' || e.kind === 'pony' || e.kind === 'veh' || (e.kind === 'soldier' && !e.squad.ally)) && !(e.squad && e.squad.ally);
const oursNear = (p, r) => G.ents.some(e => isOurs(e) && hyp(e.x - p.x, e.y - p.y) < r);
function nearestOurs(p) { let best = null, bd = 1e9; for (const e of G.ents) if (isOurs(e)) { const d = hyp(e.x - p.x, e.y - p.y); if (d < bd) { bd = d; best = e; } } return best; }
const marrenIn = () => SAVE.squads.some(s => s.key === 'MARREN') || SAVE.garrison.some(s => s.key === 'MARREN');
const crewOf = c => CASTAWAY_CREWS[(c && c.crew) || 0] || CASTAWAY_CREWS[0];
const CA = { DZ: { x: 780, y: 2180 }, LANDER: { x: 910, y: 2250 }, K: { x: 820, y: 640 }, FORD: { x: 800, y: 1290 }, BANK: { x: 805, y: 1185 }, BARGE: { x: 1185, y: 1262 }, N: 5 };
const CA_RIVER = [[-40, 1330], [260, 1290], [520, 1342], [800, 1290], [1060, 1336], [1320, 1286], [1640, 1318]];
const CA_CAMPS = [[520, 520, 0.4], [1130, 560, -0.5], [560, 870, 1.2], [1090, 880, -1.1], [830, 330, 0]];
// ---------- the beached barge: a long riveted hull nose-up on the bank, half in the water ----------
function paintCastBarge(g, x, y, a) {
  g.save(); g.translate(x, y); g.rotate(a);
  g.fillStyle = 'rgba(0,0,0,.4)'; rrect(g, -88, -18, 186, 50, 16); g.fill();
  g.fillStyle = 'rgba(30,38,38,.6)'; g.beginPath(); g.ellipse(-60, 6, 70, 34, 0, 0, TAU); g.fill();   // the stern sits in the river
  g.fillStyle = '#3d3a33'; g.beginPath(); g.moveTo(-92, -22); g.lineTo(70, -22); g.quadraticCurveTo(100, -18, 104, 0); g.quadraticCurveTo(100, 18, 70, 22); g.lineTo(-92, 22); g.closePath(); g.fill();
  g.strokeStyle = '#24221d'; g.lineWidth = 2; g.stroke();
  g.fillStyle = '#4e4a40'; g.fillRect(-84, -16, 150, 32);
  g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 1; for (let k = -78; k < 64; k += 12) { g.beginPath(); g.moveTo(k, -16); g.lineTo(k, 16); g.stroke(); }
  g.fillStyle = 'rgba(122,58,30,.45)'; for (const [rx, ry, rw] of [[-60, -14, 18], [-12, 6, 24], [30, -10, 14], [54, 4, 10]]) g.fillRect(rx, ry, rw, 7);
  // wheelhouse at the stern, burnt out
  g.fillStyle = '#2a2722'; g.fillRect(-82, -13, 30, 26); g.fillStyle = '#121110'; g.fillRect(-78, -9, 22, 18);
  g.fillStyle = 'rgba(200,120,50,.25)'; g.beginPath(); g.arc(-67, 0, 8, 0, TAU); g.fill();
  // deck cargo that is still lashed down, and the crew's red flag
  for (const [cx, cy] of [[-26, -6], [-6, -6], [-16, 7]]) { g.fillStyle = '#5a4a36'; g.fillRect(cx - 8, cy - 5, 16, 10); g.strokeStyle = 'rgba(0,0,0,.4)'; g.strokeRect(cx - 8, cy - 5, 16, 10); }
  g.restore();
  jackalFlag(g, x + Math.cos(a) * 60 - 4, y + Math.sin(a) * 60 - 14);
  g.fillStyle = 'rgba(226,214,184,.5)'; g.font = '11px "Saira Stencil One", Impact, sans-serif'; g.textAlign = 'center';
  g.save(); g.translate(x + Math.cos(a) * 20, y + Math.sin(a) * 20 + 30); g.rotate(a); g.fillText('SALTJACK', 0, 0); g.restore();
}
// ---------- the old Kestrel relay on the rise: a burnt-out blockhouse down to its footings, a fallen mast, the crew's junk barricade ----------
// (nothing here blocks movement: the war band has to be able to come at the barricade from any side, and so do we)
function paintRelay(g, K) {
  const rnd = mulberry32(2626), F = { x: K.x - 6, y: K.y - 48, w: 92, h: 56 };
  // the slab and its broken wall stubs
  g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(F.x - F.w / 2 + 4, F.y - F.h / 2 + 5, F.w, F.h);
  g.fillStyle = '#4f514a'; g.fillRect(F.x - F.w / 2, F.y - F.h / 2, F.w, F.h);
  g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 1; for (let x = F.x - F.w / 2 + 23; x < F.x + F.w / 2; x += 23) { g.beginPath(); g.moveTo(x, F.y - F.h / 2); g.lineTo(x, F.y + F.h / 2); g.stroke(); }
  const stub = (ax, ay, bx, by) => { g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 7; g.beginPath(); g.moveTo(ax + 2, ay + 3); g.lineTo(bx + 2, by + 3); g.stroke(); g.strokeStyle = '#6a6c63'; g.lineWidth = 5; g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, by); g.stroke(); };
  const x0 = F.x - F.w / 2, x1 = F.x + F.w / 2, y0 = F.y - F.h / 2, y1 = F.y + F.h / 2;
  stub(x0, y0, x0 + 34, y0); stub(x1 - 22, y0, x1, y0); stub(x0, y0, x0, y0 + 30); stub(x1, y0, x1, y1 - 12); stub(x0, y1, x0 + 18, y1); stub(x1 - 30, y1, x1, y1);
  g.fillStyle = 'rgba(14,12,9,.5)'; for (let i = 0; i < 7; i++) { const x = F.x + (rnd() - 0.5) * F.w * 0.8, y = F.y + (rnd() - 0.5) * F.h * 0.7, r = 6 + rnd() * 10; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
  g.fillStyle = '#5a5c55'; for (let i = 0; i < 14; i++) { g.save(); g.translate(F.x + (rnd() - 0.5) * F.w * 1.2, F.y + (rnd() - 0.5) * F.h * 1.2); g.rotate(rnd() * 3); g.fillRect(-4, -2, 6 + rnd() * 6, 4); g.restore(); }
  stencilG(g, 'KESTREL RELAY 6', F.x, F.y + 6, 10, 'rgba(160,190,200,.42)');
  // the mast lies where it fell, across the slope
  const Mx = K.x + 70, My = K.y - 92, ma = 0.55, L = 120;
  g.save(); g.translate(Mx, My); g.rotate(ma);
  g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(2, -4, L, 10);
  g.strokeStyle = '#4a4c45'; g.lineWidth = 1.4; g.strokeRect(0, -5, L, 10); for (let x = 0; x < L; x += 10) { g.beginPath(); g.moveTo(x, -5); g.lineTo(x + 10, 5); g.moveTo(x + 10, -5); g.lineTo(x, 5); g.stroke(); }
  g.fillStyle = '#d9574c'; g.beginPath(); g.arc(L, 0, 2, 0, TAU); g.fill();
  g.restore();
  // the barricade: everything they could drag up from the barge, in a ring with gaps
  const R = 96;
  for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + i / 9 * TAU + 0.18; if (Math.abs(angDiff(a, Math.PI / 2)) < 0.4) continue; junkWall(g, K.x + Math.cos(a) * R, K.y + 14 + Math.sin(a) * R, a + Math.PI / 2, 52, 300 + i); }
  sandbagNest(g, K.x - 52, K.y + 46, 16, -2.2); sandbagNest(g, K.x + 58, K.y + 40, 16, -0.9);
  drawFirePit(g, K.x + 6, K.y + 30, 7);
  for (const [x, y] of [[K.x - 30, K.y + 6], [K.x + 34, K.y + 10]]) { g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(x - 9, y - 3, 22, 10); g.fillStyle = '#3e4a3a'; g.fillRect(x - 11, y - 5, 22, 10); }   // bedrolls
  stencilG(g, 'S·O·S', K.x - 14, K.y + 70, 16, 'rgba(226,214,184,.45)');
}
function stencilG(g, txt, x, y, size, col) { g.fillStyle = col; g.font = `${size}px "Saira Stencil One", Impact, sans-serif`; g.textAlign = 'center'; g.fillText(txt, x, y); }
// the siege camps: lean-tos and cold fire pits in a ring around the rise
function paintSiegeCamps(g) {
  const rnd = mulberry32(2611);
  for (const [x, y, a] of CA_CAMPS) {
    drawFirePit(g, x, y, 8);
    for (let k = 0; k < 3; k++) { const b = a + (k - 1) * 0.9, d = 28 + rnd() * 10; drawLeanTo(g, x + Math.cos(b) * d, y + Math.sin(b) * d, b + Math.PI / 2); }
    g.fillStyle = 'rgba(200,190,160,.45)'; for (let k = 0; k < 4; k++) { g.beginPath(); g.arc(x + rr(-40, 40), y + rr(-40, 40), 1.4, 0, TAU); g.fill(); }
  }
}
MISSIONS.castaways = {
  id: 'castaways', type: 'Rescue',
  title: () => 'Distress call',
  lede: () => `A human distress call on the open band: the ${crewOf(CTX.c).name} crew, river Jackals, ran their barge aground north of the river and are holed up in the old Kestrel relay on the rise. An Oskai war band has them surrounded. Under the Treaty of Marren, any licensed outfit that hears a human distress call under native attack answers it, pirates included. Cross the river, break the siege, and walk them back to our lander. What happens to them after that is up to us.`,
  objectives: () => ['Cross the river', 'Break the siege at the relay', 'Walk the castaways to the lander'],
  vars: () => ({ CREW: crewOf(CTX.c).name, LEAD: crewOf(CTX.c).lead }),
  lines: {
    start: [['DISPATCH', 'Distress call on the open band, human voices. It is a Jackal barge crew, pinned at the old Kestrel relay north of the river.'], ['ALLY', 'Anyone hearing this. {CREW} crew, five of us left. They are all around the relay and we are down to a magazine each.'], ['DISPATCH', 'Treaty of Marren says we answer. So we answer.']],
    picked: [['ALLY', 'They got {NAME} with an arrow! Hurry it up out there!'], ['ALLY', '{NAME} is hit! We cannot hold them off with stones!']],
    grumble: [['{S}', 'Jackals. We are risking our necks for Jackals.'], ['MULE', 'Humans gotta stick together out here, eh? Even the ugly ones.']],
    o1: [['ALLY', 'I can see your walker over the trees. Never thought I would be glad to see a contractor.'], ['{S}', 'Across. The relay is up the rise. Listen to that.']],
    siege: [['DISPATCH', 'Drums. The whole band is turning on you.'], ['ALLY', 'They are going for you! Hit them from behind, people!']],
    o2: [['DISPATCH', 'Siege is broken. Walk them to the lander and do not let them wander off.'], ['ALLY', 'Lead on. We stick to you like glue.']],
    chase: [['{S}', 'More of them, {DIR}! They want their prize back.'], ['ALLY', 'They are following us! {DIR}!'], ['DISPATCH', 'Movement {DIR}. Keep the Jackals moving.']],
    allyDown: [['ALLY', 'They got one of mine!'], ['ALLY', 'Man down! Do not stop, keep going!'], ['ALLY', 'We lost another one.']],
    allySquadGone: [['DISPATCH', 'The {CREW} crew is gone. All of them.']],
    board: [['ALLY', 'Up the ramp, go, go!'], ['ALLY', 'Aboard. We owe you, contractor.']],
    win: [['ALLY', 'Every one of us that is left is on your lander. We owe you.'], ['DISPATCH', 'Lander is up. Now we decide what to do with them.']],
    lose: [['DISPATCH', 'The Jackals are gone. The Treaty asked us to try. Pull back to the lander.']],
    ambient: [['ALLY', 'Treaty of Marren. Never thought I would be thankful for a piece of paper.'], ['ECHO', 'Funny. Last week we were shooting at people like these.'], ['MULE', 'Humans gotta stick together out here, eh?'], ['DISPATCH', 'For the log: we answered a Treaty call. Nobody can say we did not.']],
  },
  map() {
    return { w: 1600, h: 2400, seed: 2601 + (CTX.c.id % 5), treeN: 260, brushN: 64,
      clear: [[CA.DZ.x, CA.DZ.y, 240, 'soil'], [CA.K.x, CA.K.y, 250, 'camp'], [CA.K.x, CA.K.y - 40, 170, 'soil'], [CA.BANK.x, CA.BANK.y + 20, 140, 'small'], [CA.BARGE.x, CA.BARGE.y - 30, 140, 'small'], ...CA_CAMPS.map(([x, y]) => [x, y, 70, 'camp'])],
      trails: [[[780, 2100], [740, 1860], [800, 1620], [770, 1440], [800, 1300]], [[805, 1240], [840, 1060], [800, 900], [820, 760]], [[1185, 1200], [1080, 1020], [930, 800]]],
      streams: [{ pts: CA_RIVER, w: 124, fords: [[800, 1290]] }],
      brushF: [[560, 1560, 50], [1040, 1520, 50], [470, 1110, 46], [1150, 1080, 46], [420, 380, 46], [1220, 380, 46], [660, 1880, 46], [1000, 1900, 44]],
      obst: [[CA.LANDER.x, CA.LANDER.y, 50], [CA.BARGE.x - 50, CA.BARGE.y + 10, 24], [CA.BARGE.x, CA.BARGE.y, 24], [CA.BARGE.x + 50, CA.BARGE.y - 10, 22]],
      block: [[CA.LANDER.x, CA.LANDER.y, 40], [CA.BARGE.x, CA.BARGE.y, 20]],
      covers: [{ x: CA.K.x, y: CA.K.y + 14, r: 100 }],
      paint: g => {
        paintDZ(g, CA.DZ, CA.LANDER, 'DZ-9', -0.35);
        paintSiegeCamps(g); paintRelay(g, CA.K); paintCastBarge(g, CA.BARGE.x, CA.BARGE.y, -0.24);
        for (const [x, y] of [[1120, 1200], [1100, 1180], [1236, 1196]]) prop(g, 'crate', x, y);
        prop(g, 'drum', 1260, 1214); prop(g, 'drums', CA.K.x + 70, CA.K.y + 70); prop(g, 'crates', CA.K.x - 80, CA.K.y - 6);
      } };
  },
  setup() {
    const K = CA.K, cr = crewOf(CTX.c);
    G.ms = { boarded: 0, t1: 0, t2: 0, waveI: 0, cast: null, followT: 0, grumbled: false };
    SPEAKERS.ALLY = { tag: cr.tag, c: '#c98a6a' };
    opsStart(CA.DZ);
    // five Jackals behind their barricade, nearly out of ammunition: they keep their heads down until we arrive
    const sq = G.ms.cast = spawnAllySquad({ key: 'CAST', name: `${cr.name} crew`, lead: cr.lead, n: CA.N, hp: 90, x: K.x, y: K.y + 22, color: '#c4664e', uni: JACKAL_UNI, face: Math.PI / 2 });
    sq.members.forEach((s, i) => { s.name = cr.men[i] || s.name; const a = -Math.PI / 2 + i / CA.N * TAU; s.x = K.x + Math.cos(a) * 34; s.y = K.y + 22 + Math.sin(a) * 30; s.face = a; });
    sq.hold = true; allyGoal(sq, K.x, K.y + 22, 'hold', 30);
    for (const s of sq.members) s.hidden = true;   // the band waits for its war chief; until the rush they leave the barricade alone
    exploreCircle(K.x, K.y, 200);
    // the siege: five camps in a ring around the rise, far enough out that they wait for the war chief's signal
    const camp = (gid, x, y, k) => group(gid, { breakAt: 0.3, label: 'siege' }, k.map((t, i) => [t, x + Math.cos(i * 2.3) * (16 + i * 6), y + Math.sin(i * 2.3) * (16 + i * 6)]));
    camp('sN', 830, 300, ['spear', 'spear', 'archer', 'spear', 'archer', 'spear']);
    camp('sW', 500, 520, ['spear', 'spear', 'archer', 'spear', 'archer']);
    camp('sE', 1150, 560, ['spear', 'archer', 'spear', 'spear', 'archer']);
    camp('sSW', 540, 880, ['spear', 'spear', 'archer', 'beast']);
    camp('sSE', 1110, 900, ['spear', 'archer', 'spear', 'spear']);
    group('bank', { breakAt: 0.4, label: 'river watch' }, [['spear', 760, 1120], ['spear', 800, 1100], ['archer', 860, 1110], ['archer', 720, 1090]]);
    group('trail', { breakAt: 0.4 }, [['spear', 760, 1640], ['spear', 800, 1660], ['archer', 730, 1620]]);
  },
  start() { for (const l of this.lines.start) sayLine(l, 2); },
  siegeIds: ['sN', 'sW', 'sE', 'sSW', 'sSE'],
  live() { return G.ms.cast.members.filter(s => !s.dead); },
  update(dt) {
    const ms = G.ms, K = CA.K, sq = ms.cast;
    if (!ms.grumbled && G.t > 28) { ms.grumbled = true; sayKey('grumble', {}, 1); }
    if (G.obj === 0 && G.ents.some(e => isOurs(e) && e.y < 1225 && Math.abs(e.x - 800) < 420)) completeObj();
    // the camps nearest the relay rush it once our people are close enough to matter
    // while we are slow, the band picks them off one arrow at a time
    if (!ms.rush && G.t > 120 && G.t > (ms.pickT || 0)) { ms.pickT = G.t + 35; const v = this.live(); if (v.length > 1) { const s = pick(v); damage(s, 40, 'arrow', null); if (!s.dead) sayKey('picked', { NAME: s.name }, 2); } }
    // when we come up the rise, the band turns on the rescuers first; the Jackals get to shoot them in the back
    if (G.obj === 1 && !ms.rush && oursNear(K, 440)) { ms.rush = true; sayKey('siege', {}, 2); sfx('drums'); const u = nearestOurs(K) || K; for (const gid of ['sN', 'sW', 'sE']) alertGroup(gid, (u.x + K.x) / 2, (u.y + K.y) / 2 + 60); }
    if (G.obj === 1 && ms.rush && !ms.open && oursNear(K, 230)) { ms.open = true; for (const s of sq.members) s.hidden = false; }
    if (G.obj === 1 && ms.rush && G.t > ms.t1 + 12 && foesWithin(K, 0, 430) <= 1) completeObj();
    if (G.obj === 2) {
      // they walk with whoever of ours is closest, and climb aboard at the ramp
      if (G.t > ms.followT) {
        ms.followT = G.t + 1;
        const c = squadCenter(sq), f = nearestOurs(c);
        if (f) { const dl = hyp(CA.LANDER.x - f.x, CA.LANDER.y - f.y); allyGoal(sq, dl < 260 ? CA.LANDER.x - 20 : f.x, dl < 260 ? CA.LANDER.y - 40 : f.y + 20, 'hold', 40); }
      }
      for (const s of this.live()) if (hyp(s.x - CA.LANDER.x, s.y - CA.LANDER.y) < 115) { s.dead = true; s.boarded = true; ms.boarded++; if (ms.boarded === 1) sayKey('board', {}, 2); }
      const el = G.t - ms.t2, W = [{ at: 6, s: 6, a: 3, dirs: ['N', 'W'] }, { at: 32, s: 7, a: 3, b: 1, dirs: ['E', 'N'] }, { at: 58, s: 7, a: 4, dirs: ['W', 'E'] }];
      if (ms.waveI < W.length && el >= W[ms.waveI].at) { const w = W[ms.waveI]; spawnWave(w, 'chase' + ms.waveI, squadCenter(sq)); ms.waveI++; sayKey('chase', { DIR: joinList(w.dirs.map(d => DIR_NAME[d])) }, 2); sfx('horn'); }
      if (ms.boarded > 0 && !this.live().length) endGame(true);
    }
  },
  onObj(i) {
    const ms = G.ms, K = CA.K;
    if (i === 1) { ms.t1 = G.t; ms.cast.hold = false; sayKey('o1', {}, 2); const u = nearestOurs(K) || CA.BANK; for (const gid of ['sSW', 'sSE']) alertGroup(gid, u.x, u.y); }
    if (i === 2) { ms.t2 = G.t; sayKey('o2', {}, 3); }
  },
  marker() {
    if (G.obj === 0) return { x: CA.BANK.x, y: CA.BANK.y, r: 130, label: 'FORD' };
    if (G.obj === 1) return { x: CA.K.x, y: CA.K.y, r: 160, label: 'RELAY' };
    return { x: CA.LANDER.x, y: CA.LANDER.y, r: 110, label: 'LANDER' };
  },
  sub() {
    const n = this.live().length, b = G.ms.boarded;
    if (G.obj === 1) return { f: n / CA.N, txt: `${foesWithin(CA.K, 0, 430)} around the relay · ${n} Jackals alive` };
    if (G.obj === 2) return { f: (n + b) / CA.N, txt: `${b} aboard · ${n} on foot` };
    return { f: n / CA.N, txt: `${n} Jackals holding the relay` };
  },
  fail() { return !this.live().length && !G.ms.boarded; },
  ledger(win) {
    const n = G.ms.boarded || 0, ch = G.choice;
    return [['Treaty of Marren stipend', win ? 50000 : 0], ['Colonial bounty', win && ch === 'turn' ? n * 30000 : 0], ['Their stash', win && ch === 'join' ? 60000 : 0]];
  },
  choice() {
    const cr = crewOf(CTX.c), n = G.ms.boarded, joined = marrenIn();
    return { title: `The ${cr.name} crew`,
      text: `${n} Jackal${n === 1 ? '' : 's'} sat on our lander with empty rifles all the way home. The Colonial Authority pays a bounty on Jackal crews, and the Treaty only promised them a ride. ${cr.lead} has another idea: they pay what they have${joined ? ' and walk away' : ' and sign on with us'}.`,
      opts: [{ id: 'turn', label: 'Turn them in', note: `${money(n * 30000)} bounty from the Colonial Authority. The marshals meet the lander.` },
        { id: 'join', label: joined ? 'Let them go' : 'Let them join', note: joined ? '60,000 cr from their stash. They walk off into the trees.' : '60,000 cr from their stash, and the crew signs on as Marren squad with their own gear, no hiring fee.' }] };
  },
  endStat: (ms) => `<div><dt>Castaways</dt><dd>${ms.boarded || 0} of ${CA.N} aboard</dd></div>`,
  onAllyDown() {},
  scout: () => [CA.K],
};
CINFO.castaways = c => ({ type: 'RESCUE · TREATY', cls: 'treaty', title: 'Distress call', blurb: `The ${crewOf(c).name} crew, river Jackals, are pinned by an Oskai war band at an old relay across the river. The Treaty of Marren says any outfit that hears a human distress call answers it, pirates or not. Get them out. Then decide what to do with them.`, pay: '50,000 cr Treaty stipend, then a Colonial bounty or whatever they pay', client: 'Treaty of Marren', tier: 2 });
RESULTS.castaways = (win, c) => {
  const cr = crewOf(c), n = G.ms.boarded || 0;
  if (!win) return { t: `The ${cr.name} crew died at the relay. The Treaty asked us to try, and we tried.`, k: 'bad' };
  if (G.choice === 'turn') return { t: `Colonial marshals met the lander and walked ${n} ${cr.name} Jackal${n === 1 ? '' : 's'} off it in cuffs. The bounty cleared before they reached the gate.`, k: 'good' };
  if (marrenIn()) return { t: `${cr.lead}'s people emptied their pockets onto the ramp and walked off into the trees. Marren squad watched them go.`, k: 'good' };
  const room = SAVE.squads.length < squadCap();
  (room ? SAVE.squads : SAVE.garrison).push({ key: 'MARREN', type: 'jackal' });
  SAVE.flags.marren = SAVE.day;
  return { t: `${cr.lead}'s crew emptied their stash onto the ramp and signed our book. Marren squad (their own Jackal autorifles, ${cr.lead} leading) is on the roster${room ? '' : ', with the base garrison until the barracks has room'}.`, k: 'good' };
};
OFFERS.push((add, U) => { if (!founded()) return; if (U || (SAVE.day >= 4 && Math.random() < 0.25)) add('castaways', { today: true, crew: marrenIn() ? 1 + Math.floor(Math.random() * (CASTAWAY_CREWS.length - 1)) : 0 }); });
// ---------- V21: Marren squad's own look ----------
// They kept their Jackal coats, red bandanas and drum-fed autorifles; our only mark on them is the squad armband.
function drawMarren(s) {
  const sq = s.squad;
  ctx.save(); ctx.translate(s.x, s.y); shadow(1.5, 2.5, 6.5, 5.5); ctx.rotate(s.face);
  const st = s.moving ? Math.sin((s.walk || 0) * 1.4) * 2 : 0;
  ctx.fillStyle = '#231d16'; ctx.fillRect(-2 + st, -4.2, 4, 2.6); ctx.fillRect(-2 - st, 1.6, 4, 2.6);
  // the autorifle: a stubby barrel and a drum magazine under it
  ctx.strokeStyle = '#121210'; ctx.lineWidth = 2.1; ctx.beginPath(); ctx.moveTo(1, 2.5); ctx.lineTo(12, 2.5); ctx.stroke();
  ctx.fillStyle = '#2e2c26'; ctx.beginPath(); ctx.arc(6.2, 4.4, 1.9, 0, TAU); ctx.fill();
  // the long coat, a bandolier, the arm forward on the gun
  ctx.fillStyle = '#5a4934'; ctx.beginPath(); ctx.ellipse(-0.4, 0, 4.7, 6.1, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#a08a4a'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-3, -4.6); ctx.lineTo(2.6, 4.6); ctx.stroke();
  ctx.fillStyle = '#5a4934'; ctx.beginPath(); ctx.ellipse(3, 2.6, 2.4, 1.5, 0, 0, TAU); ctx.fill();
  // our armband on the left sleeve
  ctx.fillStyle = sq.color; ctx.fillRect(-1.4, -6, 3, 1.8);
  // head and the Jackal red bandana tied at the back
  ctx.fillStyle = '#7a5a40'; ctx.beginPath(); ctx.arc(0.6, 0, 3.3, 0, TAU); ctx.fill();
  ctx.fillStyle = '#9a3a2a'; ctx.beginPath(); ctx.arc(0.4, 0, 3.5, Math.PI * 0.5, Math.PI * 1.5); ctx.fill(); ctx.fillRect(-4.6, -0.7, 2, 1.4);
  ctx.restore();
}
// the army tab: Marren gets its own card, with the four of them drawn in a row
let marrenImg = null;
function marrenBadge() {
  if (marrenImg) return marrenImg;
  const c = document.createElement('canvas'); c.width = 240; c.height = 112; const g = c.getContext('2d');
  g.fillStyle = '#26221a'; g.fillRect(0, 0, 240, 112); g.fillStyle = 'rgba(80,70,50,.35)'; for (let i = 0; i < 60; i++) g.fillRect((i * 37) % 240, (i * 53) % 112, 3, 2);
  const old = ctx; ctx = g; ctx.scale(4, 4);
  const sq = { color: '#c4664e' };
  [[11, 9, -0.35], [26, 8, -0.15], [41, 9, 0.05], [52, 19, 0.25]].forEach(([x, y, a]) => drawMarren({ x, y, face: a, walk: 0, moving: false, squad: sq }));
  ctx = old;
  marrenImg = c.toDataURL(); return marrenImg;
}
function marrenRow(s) {
  const p = poolOf('MARREN'), ty = TYPES.jackal, hp = ty.hp + 15 * up('armor');
  return `<div class="crew-row marren"><img src="${marrenBadge()}" width="120" height="56" alt=""><div><b style="color:${p.color}">MARREN · FREEBOOTERS</b><span>Ex-Jackals from the Saltjack crew, led by ${p.lead}. They signed on after the Treaty of Marren rescue and kept their coats, their bandanas and their drum-fed autorifles: quick to fire, rough to aim. ${hp} health each, ${2 + up('nades')} grenades.</span></div></div>`;
}
