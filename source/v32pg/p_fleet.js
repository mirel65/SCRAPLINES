// ================= the fleet: our walkers, the Pony walkers, and the repair bay =================
// One big walker deploys per mission (or none). Pony walkers are small two-legged gun platforms that take a dropship slot like a squad.
// Repairs: a day for ordinary damage, two or three days for heavy damage, a week if it was knocked down or wrecked.
// While a walker or Pony is in the shop it can still deploy with the hull patched so far, unless it was knocked down.
const WALKERS = {
  mule: { name: 'Old Mule', short: 'Mule', tag: 'MULE', col: '#d4894a', blurb: 'Twin rotary cannons and rocket salvos. Our first walker.' },
  jackrabbit: { name: 'Jackrabbit', short: 'Jackrabbit', tag: 'JACKRABBIT', col: '#9fb0b8', blurb: 'A newer walker, quicker than the Mule. Two arm machine guns that fire like the Mule\'s cannons, and a cannon on top in place of the rocket rack: three heavy shells a mission, more with a bigger rack. You pick where each shell lands.', cost: 420000, mats: { ore: 40 }, req: ['hangar', 2] },
  hussard: { name: 'Hussard', short: 'Hussard', tag: 'HUSSARD', col: '#b3b061', blurb: 'The fastest walker we can field. An autocannon on each forearm in place of machine guns, each shell bursting where it lands, and a rocket pod on each shoulder: the Mule\'s salvo, with twice the blast and twice the damage. Lighter armor than the other two.', cost: 640000, mats: { ore: 50 }, req: ['hangar', 2], req2: ['wyard', 1] },
};
// the order walkers are listed and picked in (V20: the Hussard joins the Mule and the Jackrabbit)
const WALKER_IDS = ['mule', 'jackrabbit', 'hussard'];
const walkerLock = id => { const w = WALKERS[id]; return !founded() ? 'Take the Spur first' : !reqOk(w.req) ? reqText(w.req) : w.req2 && !reqOk(w.req2) ? reqText(w.req2) : ''; };
const PONY_MAX = 2, PONY_COST = 85000, PONY_SPEED = 30;
const PONY_ARMOR = { arrow: 0.6, spear: 0.4, melee: 0.3, beast: 0.1, gun: 0.5, shell: 0.1 };
SPEAKERS.JACKRABBIT = { tag: 'JACKRABBIT', c: '#9fb0b8' }; SPEAKERS.HUSSARD = { tag: 'HUSSARD', c: '#b3b061' }; SPEAKERS.PONY1 = { tag: 'PONY 1', c: '#d8b25a' }; SPEAKERS.PONY2 = { tag: 'PONY 2', c: '#9db4c4' };
LINES.ponyDown = [['DISPATCH', '{SQ} is down. The pilot got out.']];
function fleetInit() {
  if (!SAVE) return;
  SAVE.walkers = Object.assign({ mule: { owned: true, ready: 0 }, jackrabbit: { owned: false, ready: 0 }, hussard: { owned: false, ready: 0 } }, SAVE.walkers || {});
  SAVE.ponies = SAVE.ponies || [];
  for (const s of [...(SAVE.squads || []), ...(SAVE.garrison || [])]) if (s.key === 'MARREN') s.type = 'jackal';   // V21: Marren keeps its Jackal gear
  SAVE.vehicles = Object.assign({ apc: { owned: false, ready: 0 }, gun: { owned: false, ready: 0 } }, SAVE.vehicles || {});
}
// repair record on a walker or Pony: { ready, from, start, lock }. In the shop until day `ready`; the hull climbs from `from` towards full.
const inShop = r => !!r && SAVE.day < (r.ready || 0);
const repairCond = r => { if (!inShop(r)) return 1; const f0 = r.from ?? 0.5, s0 = r.start ?? SAVE.day - 1, span = Math.max(1, r.ready - s0); return clamp(f0 + (1 - f0) * (SAVE.day - s0) / span, f0, 1); };
const canDeploy = r => !inShop(r) || !r.lock;
const walkerReady = id => { fleetInit(); const w = SAVE.walkers[id]; return !!w && w.owned && !inShop(w); };
const walkerUsable = id => { fleetInit(); const w = SAVE.walkers[id]; return !!w && w.owned && canDeploy(w); };
const walkerCond = id => repairCond(SAVE.walkers[id]);
const ponyReady = p => canDeploy(p);
const hullPct = f => Math.round(f * 100) + '%';
const daysText = d => d === 1 ? 'a day' : d === 7 ? 'a week' : `${d} days`;
function defaultWalker() { const ids = WALKER_IDS.filter(walkerUsable); if (!ids.length) return null; return ids.find(walkerReady) || ids.sort((a, b) => walkerCond(b) - walkerCond(a))[0]; }
// what a mission did: a day for ordinary damage, two or three for heavy damage, a week if it was knocked down
function sendToShop(r, f, knocked) {
  const days = knocked ? 7 : f < 0.25 ? 3 : f < 0.5 ? 2 : f < 0.97 ? 1 : 0;
  if (!days) { r.ready = 0; r.lock = false; return 0; }
  Object.assign(r, { ready: SAVE.day + 1 + days, from: knocked ? 0 : f, start: SAVE.day, lock: knocked });
  return days;
}
const walkerName = id => id ? WALKERS[id].name : 'No walker';
const mw = m => m && m.model === 'hussard' ? G.weap.hcan : G.weap.mg;   // the walker's main guns: machine guns, or the Hussard's cannons
function absentMech() { return { kind: 'mech', absent: true, dead: true, downed: false, x: -999, y: -999, r: 0, hp: 0, maxHp: 1, ammo: 0, ammo0: 0, rockets: 0, heat: 0, reboots: 1, salvo: null, hold: false, model: null, over: false, jamT: 0 }; }
// ---------- Pony walkers ----------
function makePony(t, x, y, face) {
  const i = t.key === 'PONY2' ? 1 : 0, hp = Math.round(220 * (1 + 0.15 * up('plating')));
  const rec = SAVE.ponies.find(q => q.key === t.key), cond = rec && CTX && CTX.c && CTX.c.kind !== 'tour' ? repairCond(rec) : 1, hp1 = Math.max(1, Math.round(hp * cond));
  const sq = { key: t.key, name: i ? 'Pony 2' : 'Pony 1', lead: i ? 'Hale' : 'Reid', color: i ? '#9db4c4' : '#d8b25a', weapon: 'pony', type: 'pony', pony: true, members: [], order: { type: 'hold', x, y }, frags: 0, hold: false };
  sq.members.push(add({ team: 'p', kind: 'pony', squad: sq, slot: 0, name: sq.name, x, y, r: 10, hp: hp1, hp0: hp1, maxHp: hp, face, aim: face, cd: rr(0, 0.4), side: 1, target: null, think: rr(0, 0.3), walk: 0, moving: false, inBrush: false, brushT: 0, sight: 205, armor: PONY_ARMOR }));
  return sq;
}
function updPony(s, sq, dt) {
  const wp = G.weap.pony, o = sq.order; s.cd -= dt;
  if ((s.think -= dt) <= 0) { s.think = 0.3; s.target = sq.hold && o.type !== 'attack' ? null : pickTarget(s, wp.range, o.type === 'attack' ? o.target : null); }
  const tg = s.target, t = tg && !tg.dead && visible(tg) && (tg.fixed ? hitDist(tg, s.x, s.y) : dist(s, tg) - tg.r) < wp.range ? tg : null;
  s.moving = false;
  let gx, gy;
  if (o.type === 'attack') { if ((o.target.fixed ? hitDist(o.target, s.x, s.y) : dist(s, o.target)) > wp.range * 0.8 || !visible(o.target)) { gx = o.target.x; gy = o.target.y; } }
  else { gx = o.x; gy = o.y; }
  if (gx !== undefined && hyp(gx - s.x, gy - s.y) > 4) { moveDir(s, gx, gy, PONY_SPEED, dt, !t); s.moving = true; }
  if (t) {
    const a = aimLead(s, t, wp.speed); s.aim = turnTo(s.aim, a, 3 * dt); if (!s.moving) s.face = turnTo(s.face, a, 2 * dt);
    if (s.cd <= 0 && Math.abs(angDiff(s.aim, a)) < 0.12 && (!CAVE || caveLine(s.x, s.y, t.x, t.y, 1))) {
      s.cd = wp.rate; s.side = -s.side; G.ponyRounds = (G.ponyRounds || 0) + 1;
      const ca = Math.cos(s.aim), sa = Math.sin(s.aim);
      fireWeapon(s, s.x + ca * 22 - sa * 7.5 * s.side, s.y + sa * 22 + ca * 7.5 * s.side, s.aim, wp, s.moving ? 1.6 : 1);
    }
  } else s.aim = turnTo(s.aim, s.face, 2 * dt);
  if (s.moving && Math.random() < dt * 1.5) smoke(s.x - Math.cos(s.face) * 8, s.y - Math.sin(s.face) * 8, 2.5, 8, '46,47,44');
}
function killPony(e) {
  e.dead = true; e.hp = 0;
  explode(e.x, e.y, 22, 0);
  G.wrecks.push({ kind: 'pony', x: e.x, y: e.y, face: e.face, aim: e.aim });
  G.sel.delete(e.squad); sayKey('ponyDown', { SQ: e.squad.name }, 2);
}
// a light two-legged gun platform, all gray: a narrow cockpit pod with a slim gun pod on each side
function drawPony(s, wreck) {
  shadow(2, 3, 11, 9);
  ctx.save(); ctx.rotate(s.face || 0);
  const st = wreck ? 0 : Math.sin((s.walk || 0) * 1.1) * 4;
  for (const k of [-1, 1]) {
    const fo = st * k;
    ctx.strokeStyle = wreck ? '#1f1f1d' : '#3b3d3c'; ctx.lineWidth = 2.6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-1, k * 3); ctx.lineTo(fo * 0.5 + 1, k * 5.5); ctx.lineTo(fo, k * 6.5); ctx.stroke(); ctx.lineCap = 'butt';
    ctx.fillStyle = wreck ? '#191918' : '#2c2e2d'; rrect(ctx, fo - 4, k * 6.5 - 2, 9, 4, 1.4); ctx.fill();
  }
  ctx.restore();
  ctx.save(); ctx.rotate(s.aim ?? s.face ?? 0);
  for (const k of [-1, 1]) {
    const y = k * 7.5;
    ctx.fillStyle = wreck ? '#1c1c1b' : '#3e4140'; ctx.fillRect(-4, y - 1.5, 4, 3);
    ctx.fillStyle = wreck ? '#232322' : '#626665'; rrect(ctx, -2, y - 2.8, 13, 5.6, 1.8); ctx.fill();
    ctx.fillStyle = wreck ? '#1a1a19' : '#4b4f4e'; ctx.fillRect(-1, y - 2.8, 11, 1.3);
    ctx.fillStyle = wreck ? '#151515' : '#202221'; ctx.fillRect(10, y - 1, 11, 2);
    ctx.fillStyle = wreck ? '#151515' : '#2b2d2c'; ctx.fillRect(19.5, y - 1.5, 3, 3);
  }
  ctx.fillStyle = wreck ? '#232322' : '#7b7f7d'; ctx.beginPath(); ctx.ellipse(1, 0, 8.5, 5.6, 0, 0, TAU); ctx.fill();
  if (!wreck) { ctx.fillStyle = 'rgba(255,255,255,.1)'; ctx.beginPath(); ctx.ellipse(-0.5, -2, 6, 2.4, 0, 0, TAU); ctx.fill(); }
  ctx.strokeStyle = 'rgba(20,22,21,.45)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(-3, -5.4); ctx.lineTo(-3, 5.4); ctx.stroke();
  ctx.fillStyle = wreck ? '#141414' : '#1c1e1d'; rrect(ctx, 5.5, -2.4, 3.4, 4.8, 1.2); ctx.fill();
  ctx.fillStyle = wreck ? '#1e1e1d' : '#575b5a'; ctx.beginPath(); ctx.arc(-4, 0, 2.2, 0, TAU); ctx.fill();
  if (!wreck && s.squad) { ctx.fillStyle = s.squad.color; ctx.fillRect(-7.5, -1, 2, 2); }
  ctx.restore();
}
// ---------- the Bulwark (enemy boss): a heavy walker. Broad hull, one long autocannon on a spine mount, wide feet. ----------
function drawOx(m, wreck) {
  const dn = wreck || m.downed;
  ctx.save(); ctx.translate(m.x, m.y);
  shadow(6, 8, 34, 25);
  ctx.save(); ctx.rotate(m.face);
  const st = m.moving ? Math.sin(m.legT) * 6 : 0;
  for (const s of [-1, 1]) {
    const fo = st * s;
    ctx.strokeStyle = dn ? '#22211b' : '#45473a'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(0, s * 8); ctx.lineTo(fo * 0.6, s * 17); ctx.stroke();
    ctx.fillStyle = dn ? '#1d1c17' : '#34362c'; rrect(ctx, fo - 14, s * 18 - 6.5, 28, 13, 3); ctx.fill();
    ctx.fillStyle = dn ? '#151410' : '#25261f'; for (const tx of [-9, -3, 3, 9]) { ctx.fillRect(fo + tx - 1, s * 18 - 6, 2, 12); }
  }
  ctx.restore();
  ctx.save(); ctx.rotate(m.aim);
  // the long gun on a spine mount, offset to the right
  ctx.fillStyle = dn ? '#1e1f1c' : '#3a3c36'; rrect(ctx, -4, 3, 22, 10, 2); ctx.fill();
  ctx.fillStyle = dn ? '#262724' : '#4f524b'; rrect(ctx, 16, 5.2, 34, 5.6, 1.5); ctx.fill();
  ctx.fillStyle = '#1b1c19'; rrect(ctx, 48, 4.4, 6, 7.2, 1.5); ctx.fill(); ctx.fillStyle = '#2b2c28'; ctx.fillRect(50, 5.6, 2, 4.8);
  if (!dn && m.heat > 50) { ctx.fillStyle = `rgba(220,${Math.max(50, 130 - m.heat) | 0},40,${Math.min(0.7, (m.heat - 50) / 70)})`; rrect(ctx, 26, 5.6, 22, 4.8, 1.5); ctx.fill(); }
  // hull: wide and blunt, plated, with a radiator block on the back
  ctx.beginPath(); ctx.moveTo(-20, -15); ctx.lineTo(10, -16); ctx.lineTo(22, -9); ctx.lineTo(22, 9); ctx.lineTo(10, 16); ctx.lineTo(-20, 15); ctx.lineTo(-24, 0); ctx.closePath();
  const g = ctx.createLinearGradient(-22, -16, 24, 16);
  if (dn) { g.addColorStop(0, '#2c2a22'); g.addColorStop(1, '#16150f'); } else { g.addColorStop(0, '#7a7d62'); g.addColorStop(0.6, '#626549'); g.addColorStop(1, '#3f4230'); }
  ctx.fillStyle = g; ctx.fill();
  ctx.strokeStyle = 'rgba(15,15,10,.5)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(10, -16); ctx.lineTo(10, 16); ctx.moveTo(-8, -15.5); ctx.lineTo(-8, 15.5); ctx.stroke();
  ctx.fillStyle = dn ? '#1f201b' : '#3a3c32'; ctx.fillRect(-22, -9, 9, 18); ctx.strokeStyle = 'rgba(0,0,0,.4)'; for (let k = -7; k <= 7; k += 2.5) { ctx.beginPath(); ctx.moveTo(-21, k); ctx.lineTo(-14, k); ctx.stroke(); }
  if (!dn) { hazard(ctx, 12, -15, 9, 4); ctx.fillStyle = 'rgba(255,255,255,.07)'; ctx.fillRect(-18, -14, 26, 5); }
  ctx.fillStyle = '#121414'; for (const y of [-6, -2]) { rrect(ctx, 15, y, 6, 2, 1); ctx.fill(); }
  ctx.fillStyle = dn ? '#2a2a20' : '#cfc576'; ctx.beginPath(); ctx.arc(20, -12, 1.5, 0, TAU); ctx.fill();
  ctx.fillStyle = dn ? 'rgba(80,70,40,.35)' : 'rgba(220,178,78,.55)'; ctx.font = '7px "Saira Stencil One", Impact, sans-serif'; ctx.textAlign = 'center'; ctx.fillText(m.mark || 'OX', -2, -6);
  ctx.restore(); ctx.restore();
}
// ---------- after the mission: who needs time in the shop ----------
function fleetAfter() {
  if (!founded() || !CTX || !CTX.c || CTX.c.kind === 'landfall' || G.tour) return null;
  fleetInit();
  const notes = [], m = G.mech;
  const note = (name, days, r, how) => { if (days === 7) notes.push(`${name} was ${how} and is in the shop for a week, until day ${r.ready}.`); else if (days) notes.push(`${name} is in the shop for ${daysText(days)}. It can still deploy before then, with less hull.`); };
  if (m && !m.absent && m.model) {
    const w = SAVE.walkers[m.model], knocked = m.dead || m.reboots < 1;
    note(WALKERS[m.model].name, sendToShop(w, m.dead ? 0 : Math.max(0, m.hp) / m.maxHp, knocked), w, m.dead ? 'wrecked' : 'knocked down');
  }
  vehicleAfter(note);
  for (const sq of G.squads) if (sq.pony) {
    const s0 = sq.members[0], p = SAVE.ponies.find(q => q.key === sq.key); if (!p) continue;
    note(sq.name, sendToShop(p, s0.dead ? 0 : Math.max(0, s0.hp) / s0.maxHp, s0.dead), p, 'destroyed');
  }
  return notes.length ? notes.join(' ') : null;
}
function ponyRepairs() { return G.squads.filter(s => s.pony).reduce((a, s) => { const p = s.members[0]; return a + (p.dead ? 30000 : Math.round(Math.max(0, (p.hp0 ?? p.maxHp) - Math.max(0, p.hp)) / p.maxHp * 15000)); }, 0); }
// ---------- army tab: walkers and Ponies ----------
const shopText = r => !inShop(r) ? 'Ready.' : r.lock ? `Knocked down. In the shop until day ${r.ready}.` : `In the shop until day ${r.ready}. Can deploy now at ${hullPct(repairCond(r))} hull.`;
function fleetHTML() {
  fleetInit();
  const row = id => { const st = mechStats(id), s = SAVE.walkers[id]; return `<div class="crew-row"><b style="color:${WALKERS[id].col}">${WALKERS[id].name.toUpperCase()}</b><span>${Math.round(st.hp)} hull, ${id === 'hussard' ? `${st.ammo} cannon shells, ${st.rockets} heavy rocket salvos` : `${st.ammo} rounds, ${st.rockets} ${id === 'jackrabbit' ? 'cannon shells' : 'rocket salvos'}`}.${id === 'mule' && B_('wyard') ? ' Sleeps in the walker depot.' : ''} ${shopText(s)}</span></div>`; };
  let h = `<h2 class="sec-h">Walkers · one deploys per mission</h2><div class="list" style="gap:0">${WALKER_IDS.filter(id => SAVE.walkers[id].owned).map(row).join('')}</div>`;
  for (const id of ['jackrabbit', 'hussard']) if (!SAVE.walkers[id].owned) { const w = WALKERS[id], lock = walkerLock(id); h += `<div class="upg"><div><h4>Buy the ${w.name}</h4><p>${w.blurb}${lock ? ` <span class="lock">${lock}.</span>` : ''}</p></div>${buyBtn(`data-walker="${id}"`, w.cost, lock, w.mats)}</div>`; }
  h += `<h2 class="sec-h">Pony walkers · ${SAVE.ponies.length} of ${PONY_MAX}</h2>`;
  if (SAVE.ponies.length) h += `<div class="list" style="gap:0">${SAVE.ponies.map(p => { const i = p.key === 'PONY2' ? 1 : 0; return `<div class="crew-row"><b style="color:${i ? '#9db4c4' : '#d8b25a'}">${i ? 'PONY 2' : 'PONY 1'}</b><span>Twin light guns, ${Math.round(220 * (1 + 0.15 * up('plating')))} hull. ${shopText(p).replace('Knocked down', 'Destroyed')}</span></div>`; }).join('')}</div>`;
  if (SAVE.ponies.length < PONY_MAX) { const lock = !founded() ? 'Take the Spur first' : !B_('garage') ? reqText(['garage', 1]) : ''; h += `<div class="upg"><div><h4>Buy a Pony walker</h4><p>A small two-legged walker with twin light guns. It takes a dropship slot like a squad and you order it like one. Far weaker than Old Mule: on its own it loses to a Rook.${lock ? ` <span class="lock">${lock}.</span>` : ''}</p></div>${buyBtn('data-pony', PONY_COST, lock)}</div>`; }
  h += vehicleHTML();
  return h;
}
function fleetBuy(d, t) {
  fleetInit();
  if (d.walker) { const w = WALKERS[d.walker]; if (!w || SAVE.walkers[d.walker].owned || walkerLock(d.walker) || !payFor(w.cost, w.mats)) return true; SAVE.walkers[d.walker] = { owned: true, ready: 0 }; writeSave(); sfx('clank', 0.6); refreshViews(false); return true; }
  if (d.vehicle) return vehicleBuy(d);
  if (t.hasAttribute('data-pony')) { if (SAVE.ponies.length >= PONY_MAX || !founded() || !B_('garage') || !pay(PONY_COST)) return true; SAVE.ponies.push({ key: SAVE.ponies.some(p => p.key === 'PONY1') ? 'PONY2' : 'PONY1', ready: 0 }); writeSave(); sfx('clank', 0.6); refreshViews(false); return true; }
  return false;
}
// ---------- the brief: which walker, which squads and Ponies ----------
let walkerSel = 'mule';
function walkerButtons(c) {
  fleetInit();
  if (c.kind === 'landfall') return `<button class="tm on" disabled><b><i style="background:var(--rust)"></i>Old Mule</b><small>Walker · ${mechStats('mule').ammo} rds</small></button>`;
  const b = WALKER_IDS.filter(id => SAVE.walkers[id].owned).map(id => { const w = SAVE.walkers[id], ok = walkerUsable(id), on = walkerSel === id; return `<button class="tm${on ? ' on' : ''}" data-wk="${id}" ${ok ? '' : 'disabled'}><b><i style="background:${WALKERS[id].col}"></i>${WALKERS[id].name}</b><small>${!inShop(w) ? `Walker · ${mechStats(id).ammo} ${id === 'hussard' ? 'shells' : 'rds'}` : ok ? `In the shop · ${hullPct(repairCond(w))} hull` : `In the shop until day ${w.ready}`}</small></button>`; }).join('');
  return b + `<button class="tm${walkerSel ? '' : ' on'}" data-wk=""><b><i style="background:#555"></i>No walker</b><small>Squads and Ponies only</small></button>`;
}
function ponyButtons() {
  return SAVE.ponies.map(p => { const on = teamSel.includes(p.key), ok = ponyReady(p), i = p.key === 'PONY2' ? 1 : 0; return `<button class="tm${on ? ' on' : ''}" data-tm="${p.key}" aria-pressed="${on}" ${ok ? '' : 'disabled'}><b><i style="background:${i ? '#9db4c4' : '#d8b25a'}"></i>${i ? 'Pony 2' : 'Pony 1'}</b><small>${!inShop(p) ? 'Light walker' : ok ? `In the shop · ${hullPct(repairCond(p))} hull` : `In the shop until day ${p.ready}`}</small></button>`; }).join('');
}
