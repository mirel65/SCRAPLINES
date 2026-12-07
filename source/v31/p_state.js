// ================= state =================
let G = null, M = null, CTX = null, uid = 1;
const cam = { x: 700, y: 900, z: 1 };
const V = { x0: 0, y0: 0, x1: 0, y1: 0 };
function add(e) { e.id = uid++; e.dead = false; e.hitT = -99; e.vx = 0; e.vy = 0; G.ents.push(e); return e; }
function addStruct(o) { const e = add(Object.assign({ team: 'p', fixed: true }, o)); if (o.kind !== 'hauler') obstacles.push({ x: e.x, y: e.y, r: e.r }); return e; }
function spawnMech(x, y, face) {
  const model = CTX && CTX.walker !== undefined ? CTX.walker : 'mule';
  if (!model) { G.mech = absentMech(); return; }
  const st = mechStats(model);
  G.mech = add({ team: 'p', kind: 'mech', model, x, y, r: 20, hp: st.hp, maxHp: st.hp, face, aim: face, heat: 0, over: false, jam: 0, jamT: 0, servo: 0, faultT: rr(45, 70),
    cd: 0, ammo: st.ammo, ammo0: st.ammo, rockets: st.rockets, salvo: null, order: { type: 'hold', x, y }, legT: 0, moving: false, spin: 0, side: 1, kickCd: 0,
    reboots: 1, downed: false, downT: 0, target: null, think: 0, firing: false, burst: 0, burstPause: 0, repairing: false, jamMsgT: 0, hold: false, conv: 200,
    inBrush: false, hurtSaid: false, overT: -99, speed: st.speed, turn: st.turn, heatPer: st.heat });
  // a walker still in the shop goes out with the hull the crew has patched so far
  const cond = CTX && CTX.c && CTX.c.kind !== 'tour' && CTX.c.kind !== 'landfall' ? walkerCond(model) : 1;
  G.mech.hp = G.mech.hp0 = Math.max(1, Math.min(st.hp, Math.round(st.hp * cond))); G.mech.hurtSaid = cond < 0.4;
  for (const id of ['#btn-rockets', '#p-rockets']) { const b = $(id); if (b && b.firstChild) b.firstChild.textContent = model === 'jackrabbit' ? 'Cannon ' : 'Rockets '; }
}
function spawnSquads(team, cx, cy, face, pos) {
  const names = shuffle(NAMES), offs = [[-70, -40], [70, -40], [0, 30], [0, -105]];
  const rot = face + Math.PI / 2, c = Math.cos(rot), s = Math.sin(rot);
  team.forEach((t, si) => {
    const p = poolOf(t.key), ty = TYPES[t.type];
    let x, y;
    if (pos && pos[si]) [x, y] = pos[si];
    else { const [ox, oy] = offs[si] || [rr(-90, 90), rr(-60, 60)]; x = cx + ox * c - oy * s; y = cy + ox * s + oy * c; }
    if (t.pony) { G.squads.push(makePony(t, x, y, face)); return; }
    const sq = { key: p.key, name: p.name, lead: p.lead, color: p.color, weapon: ty.weapon, type: t.type, members: [], order: { type: 'hold', x, y }, frags: 2 + up('nades') + (B_('armory') ? 1 : 0), hold: false };
    FORM.forEach((f, i) => {
      const hp = ty.hp + 15 * up('armor');
      sq.members.push(add({ team: 'p', kind: 'soldier', squad: sq, slot: i, name: i === 0 ? p.lead : names[si * 3 + i - 1], x: x + f[0], y: y + f[1], r: 6,
        hp, maxHp: hp, face, cd: rr(0, 1), aimT: 0, target: null, think: rr(0, 0.3), walk: 0, moving: false, inBrush: false, brushT: 0 }));
    });
    G.squads.push(sq);
  });
  spawnVehicle(team, cx, cy, face, pos);
}
function group(id, opts, list) {
  if (G.foe === 'jackals') list = jackalList(list);
  if (G.force < 1) { const keep = list.filter(([k]) => k === 'beast' || Math.random() < G.force); list = keep.length ? keep : list.slice(0, 1); }
  G.groups[id] = { breakAt: opts.breakAt ?? 0.4, fleeTo: opts.fleeTo || 'edge', label: opts.label || 'natives', drums: !!opts.drums, n0: 0, broken: false };
  for (const [k, x, y, ex] of list) spawnNative(k, x, y, id, Object.assign({}, opts.extra || {}, ex || {}));
  const extra = Math.round(list.length * (G.threat - 1) + Math.random() * 0.4);
  for (let i = 0; i < extra; i++) { const [k, x, y, ex] = list[i % list.length]; spawnNative(k === 'beast' ? 'spear' : k, x + rr(-20, 20), y + rr(-20, 20), id, Object.assign({}, opts.extra || {}, ex || {})); }
}
function finalizeGroups() { for (const id in G.groups) G.groups[id].n0 = Math.max(G.groups[id].n0, G.ents.filter(e => e.group === id).length); }
