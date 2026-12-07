// ================= V20: allied forces =================
// Friendly units that fight beside us but take no orders: Colonial troopers and their APCs, or a colony's own guards.
// They are team 'p' entities, so the natives go for them, our guns and blasts never hurt them, and they light up the fog.
// Their squads live in G.allies, not G.squads: they never show in the squad bar, can't be selected, and their losses
// are not ours (no death benefits, no "man down" from our leads). A mission steers them with goals:
//   allyGoal(sq, x, y, mode, r)  mode 'push' = advance and fight on the way, 'hold' = go there and stay
// and gives them a voice with SPEAKERS.ALLY (tag and colour) and LINES-style keys in its own M.lines.
SPEAKERS.ALLY = { tag: 'COLONIAL', c: '#9fb4c2' };
LINES.allyDown = [['ALLY', 'Man down! We lost one.'], ['ALLY', 'Trooper down!'], ['ALLY', 'Casualty! Keep moving.']];
LINES.allySquadGone = [['ALLY', '{SQ} is gone. All of them.'], ['DISPATCH', 'Lost contact with {SQ}.']];
LINES.allyVehDown = [['ALLY', 'We lost {SQ}! The crew is out.'], ['DISPATCH', '{SQ} is burning.']];
// uniform colours: [body, pack, helmet]
const ALLY_UNI = {
  colonial: ['#55626b', '#3d474e', '#4a5760'],   // Colonial Authority troopers: blue-grey fatigues
  militia:  ['#6e6047', '#4f4433', '#5c523d'],   // settlers with guns: brown work clothes
  order:    ['#6a5560', '#4b3d45', '#5a4a52'],   // (V20) a religious order's wardens: dark plum
  saints:   ['#d8d3c3', '#3a3935', '#3f3c35'],   // V21: the Travel Biblers' Elders: white shirts, dark packs and hats
};
function spawnAllySquad(o) {
  G.allies = G.allies || [];
  const n = o.n || 4, hp = o.hp || 55, names = shuffle(NAMES), face = o.face ?? -Math.PI / 2;
  const sq = { key: o.key || 'ALLY' + (G.allies.length + 1), name: o.name, lead: o.lead || names[0], color: o.color || '#9fb4c2', weapon: o.weapon || 'ally', type: 'ally', ally: true, uni: ALLY_UNI[o.uni || 'colonial'] || o.uni,
    members: [], order: { type: 'hold', x: o.x, y: o.y }, frags: 0, hold: false, goal: { x: o.x, y: o.y, mode: 'hold', r: 50 }, aiT: rr(0, 0.5) };
  for (let i = 0; i < n; i++) {
    const f = FORM[i % FORM.length];
    sq.members.push(add({ team: 'p', kind: 'soldier', squad: sq, slot: i % FORM.length, name: i === 0 ? sq.lead : names[i + 1], x: o.x + f[0], y: o.y + f[1], r: 6,
      hp, maxHp: hp, face, cd: rr(0, 1), aimT: 0, target: null, think: rr(0, 0.3), walk: 0, moving: false, inBrush: false, brushT: 0 }));
  }
  G.allies.push(sq);
  return sq;
}
// an allied vehicle: the same chassis code as ours (the Bison is a Kestrel design half the colony drives), its own crew and colours
function spawnAllyVehicle(o) {
  G.allies = G.allies || [];
  const model = o.model || 'apc', V = VEHICLES[model], hp = o.hp || V.hp, face = o.face ?? -Math.PI / 2;
  const sq = { key: o.key || 'ALLYV' + (G.allies.length + 1), name: o.name || V.name, lead: o.lead || 'Driver', color: o.color || '#9fb4c2', weapon: 'veh', type: 'veh', veh: true, ally: true, model,
    members: [], order: { type: 'hold', x: o.x, y: o.y }, frags: 0, hold: false, goal: { x: o.x, y: o.y, mode: 'hold', r: 60 }, aiT: rr(0, 0.5) };
  sq.members.push(add({ team: 'p', kind: 'veh', model, squad: sq, slot: 0, name: sq.name, x: o.x, y: o.y, r: V.r, hp, hp0: hp, maxHp: hp, face, aim: face, t1: face, t2: face,
    cd1: rr(0, 0.3), cd2: rr(0, 0.3), tg1: null, tg2: null, think: 0, cd: 1.5, mgA: face, mgCd: 0, mgT: null, kick: 0, side1: 1, side2: 1, wheel: 0, moving: false,
    inBrush: false, brushT: 0, sight: 235, armor: VEH_ARMOR, paint: o.paint || null }));
  G.allies.push(sq);
  return sq;
}
function allyGoal(sq, x, y, mode, r) { if (sq) sq.goal = { x, y, mode: mode || 'push', r: r || 50 }; }
const alliesAlive = () => (G.allies || []).filter(alive);
const allyMen = () => (G.allies || []).reduce((a, sq) => a + (sq.veh ? 0 : sq.members.filter(s => !s.dead).length), 0);
// the brain: every half second each squad looks around. Enemies in range: stand and fight. Enemies a little further
// and the squad is pushing: close in. Otherwise walk (or drive) on toward the goal in short legs, so they keep
// re-checking for trouble on the way.
function allyThink(sq) {
  const c = squadCenter(sq), g = sq.goal || { x: c.x, y: c.y, mode: 'hold', r: 50 };
  const range = sq.veh ? 250 : (G.weap[sq.weapon] || G.weap.rifle).range;
  let foe = null, fd = 1e9;
  for (const e of G.ents) {
    if (e.team !== 'n' || e.dead || e.flee || e.perch || (e.fixed && e.kind !== 'tower')) continue;
    const d = hyp(e.x - c.x, e.y - c.y); if (d < fd) { fd = d; foe = e; }
  }
  const gd = hyp(g.x - c.x, g.y - c.y);
  if (foe && fd < range * 0.85 && (g.mode === 'push' || gd < (g.r || 50) + 220)) { sq.order = { type: 'hold', x: c.x, y: c.y }; return; }
  if (foe && g.mode === 'push' && fd < range * 1.7) { const k = Math.min(fd - range * 0.6, 50) / fd; sq.order = { type: 'hold', x: c.x + (foe.x - c.x) * k, y: c.y + (foe.y - c.y) * k }; return; }
  if (gd > (g.r || 50)) { const k = Math.min(gd, sq.veh ? 140 : 90) / gd; sq.order = { type: 'hold', x: c.x + (g.x - c.x) * k, y: c.y + (g.y - c.y) * k }; return; }
  sq.order = { type: 'hold', x: g.x, y: g.y };
}
function updAllySquad(sq, dt) {
  if (!alive(sq)) return;
  if ((sq.aiT -= dt) <= 0) { sq.aiT = rr(0.45, 0.7); allyThink(sq); }
  for (const s of sq.members) {
    if (s.dead) continue;
    if (sq.veh) { const r = G.vehRounds, sh = G.vehShells; updVehicle(s, sq, dt); G.vehRounds = r; G.vehShells = sh; }   // their ammunition is not on our bill
    else updSoldier(s, sq, dt);
  }
}
function allyDown(e) {
  e.dead = true; G.allyLost = (G.allyLost || 0) + 1;
  fx({ type: 'corpse', kind: 'soldier', x: e.x, y: e.y, a: e.face || 0, life: 60, layer: 0 });
  const sq = e.squad;
  if (sq.members.every(m => m.dead)) sayKey('allySquadGone', { SQ: sq.name }, 2);
  else if (G.t - (G.allyDownT || -99) > 12) { G.allyDownT = G.t; sayKey('allyDown', { SQ: sq.name }, 1); }
  if (M.onAllyDown) M.onAllyDown(e);
}
const _killVeh = KILL_SPECIAL.veh;
KILL_SPECIAL.veh = e => {
  if (!e.squad || !e.squad.ally) { _killVeh(e); return; }
  e.dead = true; e.hp = 0; G.allyLost = (G.allyLost || 0) + 1;
  explode(e.x, e.y, 34, 0);
  G.wrecks.push({ kind: 'veh', model: e.model, x: e.x, y: e.y, face: e.face, aim: e.aim, t1: e.t1, t2: e.t2, mgA: e.mgA });
  burnAt(e.x, e.y, 24);
  sayKey('allyVehDown', { SQ: e.squad.name }, 2);
  if (M.onAllyDown) M.onAllyDown(e);
};
function drawAllies() {
  for (const sq of G.allies || []) for (const s of sq.members) if (!s.dead && inView(s)) {
    if (sq.veh) { ctx.save(); ctx.translate(s.x, s.y); drawVehicle(s, false); if (s.paint) { ctx.rotate(s.face); ctx.fillStyle = s.paint; ctx.fillRect(-6, -4, 12, 8); ctx.strokeStyle = 'rgba(0,0,0,.4)'; ctx.lineWidth = 1; ctx.strokeRect(-6, -4, 12, 8); } ctx.restore(); }
    else drawSoldier(s);
  }
}
