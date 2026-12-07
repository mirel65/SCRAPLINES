// ================= V29: send a detachment to a defence =================
// A site defence or a base attack can be answered without playing it: pick who goes on the brief (the same picker as a
// mission) and press "Send a detachment". It settles at once on paper, in an after-action card, through the same ledger
// and Records paths as a played mission, and it does NOT take the day: the player can still send more detachments, or
// play one contract with whoever is left. Whoever went is out for the rest of the day (outDay on the squad, walker,
// vehicle or Pony record; canDeploy and isSick read it), and a walker that comes back hurt goes to the shop as usual.
//
// Strength against threat. A walker counts for most; squads by type and training; vehicles and Ponies in between; plus
// whatever the place has (turrets, wire or palisade, sandbags, floodlights; at the base its walls, turrets and garrison).
// The threat grows with who attacks (Jackals hit harder), the site's tier, the Oskai activity level and, at the base, the
// same wave scaling the played defence uses. r = strength / threat, with a little luck (x0.9-1.1), picks a band:
//   r >= 1.15 nobody lost · 0.9-1.15 one man at most · 0.45-0.9 one or two men (two below 0.6)
//   0.3-0.45 two or three lost and the installation wrecked (the base: the bay takes a beating) · below 0.3 the place falls
const DISP_WALKER = { mule: 6.0, jackrabbit: 6.4, hussard: 7.2 };
const DISP_SQUAD = { rifle: 1.0, breach: 1.0, marks: 1.1, jackal: 1.3 };
const DISP_VEH = { apc: 2.2, gun: 2.6 };
const dispatchable = c => !!c && (c.kind === 'defend' || c.kind === 'base') && founded();
const outToday = key => !!SAVE && (SAVE.squads || []).some(s => s.key === key && s.outDay === SAVE.day);
function dispSquadMul() { return 1 + 0.12 * up('armor') + 0.05 * up('nades') + 0.06 * up('optics') + 0.08 * up('drills') + (B_('armory') >= 2 ? 0.08 : 0); }
function dispWalkerVal(id) {
  fleetInit(); const w = SAVE.walkers[id]; if (!w) return 0;
  return (DISP_WALKER[id] || 6) * repairCond(w) * (1 + 0.1 * up('plating') + 0.05 * up('drums') + 0.05 * up('rack') + 0.04 * up('fcs') + 0.04 * up('cooling'));
}
// what was picked on the brief: { walker, squads: [keys], ponies: [keys], veh }
function dispSel() {
  const keys = (teamSel || []).slice();
  return { walker: walkerSel || null, squads: keys.filter(k => SAVE.squads.some(s => s.key === k)), ponies: keys.filter(k => SAVE.ponies.some(p => p.key === k)), veh: vehSel || null };
}
const dispEmpty = sel => !sel.walker && !sel.squads.length && !sel.ponies.length && !sel.veh;
function dispStrength(c, sel) {
  const sm = dispSquadMul(), parts = { walker: 0, squads: 0, ponies: 0, vehicles: 0, turrets: 0 };
  if (sel.walker) parts.walker = dispWalkerVal(sel.walker);
  for (const k of sel.squads) { const s = SAVE.squads.find(x => x.key === k); parts.squads += (DISP_SQUAD[s.type] || 1) * sm; }
  for (const k of sel.ponies) { const p = SAVE.ponies.find(x => x.key === k); parts.ponies += 0.9 * repairCond(p) * (1 + 0.08 * up('plating')); }
  if (sel.veh) parts.vehicles = (DISP_VEH[sel.veh] || 2) * repairCond(SAVE.vehicles[sel.veh]);
  if (c.kind === 'defend') {
    const st = SAVE.sites[c.site], K = SITE_KITS[siteDef(c.site).inst];
    let d = 0.6 * (1 + (st.turrets || 0)) + (K.always ? 0.8 + (st.fence ? 0.8 : 0) : st.fence ? 1.0 : 0) + 0.4 * (st.sandbags || 0) + 0.3 * (st.floods || 0);
    if (st.status === 'damaged') d *= 0.6;
    parts.turrets = d;
  } else {
    parts.turrets = [0, 3, 6, 9][B_('walls')] + 2 * B_('defense');
    parts.squads += SAVE.garrison.reduce((a, g) => a + (DISP_SQUAD[g.type] || 1) * sm, 0);   // the garrison fights every defence of the base
  }
  return { total: Object.values(parts).reduce((a, b) => a + b, 0), parts };
}
function dispThreat(c) {
  const tm = 1 + 0.5 * (threatNow() - 1), jk = isJackalC(c), F = SAVE.flags || {}, fuel = jk && SAVE.day < (F.fuelOut || 0) ? 0.8 : 1;
  if (c.kind === 'defend') return 3.6 * tm * (1 + 0.1 * (siteDef(c.site).tier - 1)) * (jk ? 1.3 : 1) * fuel;
  return (jk ? 11 * tm : 8.5 * tm * baseWaveScale().mul) * fuel;
}
const DISP_BANDS = [[1.15, 'none'], [0.9, 'one'], [0.45, 'few'], [0.3, 'wreck'], [-1, 'fall']];
const dispBand = r => DISP_BANDS.find(b => r >= b[0])[1];
// (base attacks: 8.5 x the Oskai level x the same wave scaling the played defence uses; Jackals 11, with their Rooks)
// the one-line estimate on the brief (no luck in it)
function dispatchText(c, sel) {
  if (dispEmpty(sel)) return 'Pick who goes. It settles now and the day goes on.';
  const r = dispStrength(c, sel).total / dispThreat(c), b = dispBand(r), base = c.kind === 'base';
  const t = { none: 'Expect no losses.', one: 'Expect a man lost at most.', few: r < 0.6 ? 'Expect two men lost.' : 'Expect a man or two lost.',
    wreck: base ? 'Risky: expect losses, and the bay will take a beating.' : `Risky: expect losses, and the ${INST[siteDef(c.site).inst].struct} may be wrecked.`,
    fall: base ? 'Too few: they will break in.' : 'Too few: the site will likely fall.' }[b];
  return `${t} It settles now and the day goes on.`;
}
function dispatchEst() {
  const b = document.getElementById('disp-b'); if (!b || !briefC || !dispatchable(briefC)) return;
  const sel = dispSel(), sm = b.querySelector('small'); if (sm) sm.textContent = dispatchText(briefC, sel);
  b.disabled = dispEmpty(sel);
}
// settle it
function dispatchResolve(c, sel) {
  fleetInit();
  const site = c.kind === 'defend' ? siteDef(c.site) : null, jk = isJackalC(c), S = dispStrength(c, sel), T = dispThreat(c);
  const r = S.total / T * (0.9 + 0.2 * Math.random()), band = dispBand(r), bi = ['none', 'one', 'few', 'wreck', 'fall'].indexOf(band);
  const lost = band === 'none' ? 0 : band === 'one' ? (Math.random() < 0.5 ? 0 : 1) : band === 'few' ? (r < 0.6 ? 2 : 1) : band === 'wreck' ? 2 + (Math.random() < 0.5 ? 1 : 0) : 3 + Math.floor(Math.random() * 3);
  // who: one man at a time, from the squads that went (and the garrison at the base), spread by numbers
  const pool = [...sel.squads.map(k => ({ key: k, home: false })), ...(c.kind === 'base' ? SAVE.garrison.map(g => ({ key: g.key, home: true })) : [])];
  const names = shuffle(NAMES), fallen = [], per = {};
  for (let i = 0; i < Math.min(lost, pool.length * 3); i++) {
    const open = pool.filter(p => (per[p.key] || 0) < 3); if (!open.length) break;
    const p = pick(open); per[p.key] = (per[p.key] || 0) + 1; fallen.push({ n: names[i % names.length], sq: poolOf(p.key).name });
  }
  // the machines: walker, vehicle and Ponies take hull damage by band
  const dmgOf = () => [[0, 0.06], [0.05, 0.15], [0.15, 0.35], [0.3, 0.55], [0.5, 0.85]][bi], roll = () => { const [a, b] = dmgOf(); return a + (b - a) * Math.random(); };
  const notes = [], note = (name, days, rec, how) => { if (days === 7) notes.push(`${name} was ${how} and is in the shop for a week, until day ${rec.ready}.`); else if (days) notes.push(`${name} is in the shop for ${daysText(days)}. It can still deploy before then, with less hull.`); };
  let mechRep = 0, vehRep = 0, ponyRep = 0, hull = null;
  const hm = B_('hangar') >= 2 ? 0.5 : 1;
  if (sel.walker) {
    const w = SAVE.walkers[sel.walker], f0 = repairCond(w), d = roll(), knocked = bi >= 4 && Math.random() < 0.35, f = knocked ? 0 : clamp(f0 - d, 0.05, 1);
    hull = f; mechRep = Math.round((Math.max(0, f0 - f) * 50000 + (knocked ? 15000 : 0)) * hm / 100) * 100;
    note(WALKERS[sel.walker].name, sendToShop(w, f, knocked), w, 'knocked down');
  }
  if (sel.veh) {
    const v = SAVE.vehicles[sel.veh], f0 = repairCond(v), f = clamp(f0 - roll(), 0.05, 1);
    vehRep = Math.round(Math.max(0, f0 - f) * 400) * 100; note(VEHICLES[sel.veh].name, sendToShop(v, f, false), v, 'wrecked');
  }
  for (const k of sel.ponies) {
    const p = SAVE.ponies.find(x => x.key === k), f0 = repairCond(p), f = clamp(f0 - roll(), 0.05, 1);
    ponyRep += Math.round(Math.max(0, f0 - f) * 150) * 100; note(k === 'PONY2' ? 'Pony 2' : 'Pony 1', sendToShop(p, f, false), p, 'destroyed');
  }
  // out for the rest of the day
  const day = SAVE.day;
  if (sel.walker) SAVE.walkers[sel.walker].outDay = day;
  if (sel.veh) SAVE.vehicles[sel.veh].outDay = day;
  for (const k of sel.squads) SAVE.squads.find(s => s.key === k).outDay = day;
  for (const k of sel.ponies) SAVE.ponies.find(p => p.key === k).outDay = day;
  // how many went down on the other side (a played defence downs more; this only pays half the bounty)
  const tm = 1 + 0.5 * (threatNow() - 1), held = bi <= 2;
  const k0 = c.kind === 'defend' ? (jk ? 35 : 60) * (1 + 0.1 * (site.tier - 1)) : (jk ? 60 : 140 * baseWaveScale().mul);
  const kills = Math.round(k0 * tm * [0.9, 0.9, 0.85, 0.6, 0.35][bi] * (0.9 + 0.2 * Math.random()));
  const rate = c.kind === 'defend' ? 1600 : Math.round(2000 / (1 + 0.35 * B_('walls')) / 100) * 100;
  // the outcome on the ground
  let out;
  if (held) out = c.kind === 'defend' ? { t: jk ? `${site.name} held. The Jackals loaded their wounded and drove off.` : `${site.name} held. The Oskai melted back into the trees.`, k: 'good' }
    : { t: jk ? 'Scrapline Main held. The Jackals drove off with their wounded.' : 'Scrapline Main held. The war band broke on the perimeter.', k: 'good' };
  else if (band === 'wreck') {
    if (c.kind === 'defend') { const st = SAVE.sites[c.site]; st.status = 'damaged'; if (st.turrets) st.turrets--; out = { t: `${site.name} held, just. The ${INST[site.inst].struct} was wrecked in the fighting and is down until we pay for repairs.`, k: 'warn' }; }
    else out = { t: 'Scrapline Main held, just. The bay took a beating.', k: 'warn' };
  } else out = c.kind === 'defend' ? siteLoss(c.site, true, c.foe) : baseLoss(true, c.foe);
  const dep = B_('depot') ? 0.5 : 1;
  const ammo = Math.round(((sel.walker ? 3000 : 0) + sel.squads.length * 600 + (sel.veh ? 1500 : 0) + sel.ponies.length * 800) * dep);
  const lines = [['Bounty, half rate', Math.round(kills * rate * 0.5)], ['Ammunition', -ammo], ['Death benefits', -Math.round(fallen.length * 12000 * (B_('med') ? 0.5 : 1))]];
  if (mechRep) lines.push(['Mech repairs', -mechRep]);
  if (vehRep) lines.push(['Vehicle repairs', -vehRep]);
  if (ponyRep) lines.push(['Pony repairs', -ponyRep]);
  if (c.kind === 'base' && band === 'wreck') lines.push(['Building repairs', -25000]);
  const net = lines.reduce((a, l) => a + l[1], 0);
  SAVE.credits += net;
  SAVE.contracts = SAVE.contracts.filter(x => x.id !== c.id);
  // the Records folder and the running totals, the same as a played mission
  SAVE.stats.runs++; if (held || band === 'wreck') SAVE.stats.wins++; SAVE.stats.kills += kills;
  try {
    const R = recStats(), id = c.kind === 'defend' ? 'defend' : 'base', title = `${site ? site.name : 'Scrapline Main'} (detachment)`;
    const fam = R.fam[recFamOf(id)] || (R.fam[recFamOf(id)] = { won: 0, lost: 0, aborted: 0 });
    if (held || band === 'wreck') fam.won++; else { fam.lost++; R.lost++; }
    const split = jk ? [['outlaw', 0.6], ['gunner', 0.32], ['jtruck', 0.08]] : [['spear', 0.7], ['archer', 0.25], ['beast', 0.05]];
    let left = kills; split.forEach(([kd, f], i) => { const n = i === split.length - 1 ? left : Math.round(kills * f); left -= n; if (n > 0) recAdd(jk ? R.kj : R.kn, kd, n); });
    const P = S.parts, sum = S.total || 1; let lb = kills;
    [['walker', P.walker], ['squads', P.squads], ['vehicles', P.vehicles], ['ponies', P.ponies], ['turrets', P.turrets]].forEach(([k, v], i, a) => { const n = i === a.length - 1 ? lb : Math.round(kills * v / sum); lb -= n; if (n > 0) recAdd(R.by, k, n); });
    for (const f of fallen) R.fallen.push({ n: f.n, sq: f.sq, m: title, d: SAVE.day });
    for (const [, v] of lines) if (v > 0) R.earned += v; else R.costs -= v;
    if (sel.walker) recAdd(R.outings, sel.walker);
    R.disp = (R.disp || 0) + 1; R.lastCr = SAVE.credits;
  } catch (err) { console.warn('records', err); }
  writeSave();
  const men = sel.squads.length * 4 + (c.kind === 'base' ? SAVE.garrison.length * 4 : 0);
  return { c, site, sel, band, held, kills, fallen, men, hull, lines, net, out, notes, jk };
}
function dispatchGo() {
  const c = briefC; if (!dispatchable(c)) return;
  const sel = dispSel(); if (dispEmpty(sel)) return;
  sfx('clank', 0.5);
  showDispatch(dispatchResolve(c, sel));
}
function showDispatch(d) {
  const who = [d.sel.walker ? WALKERS[d.sel.walker].name : null, ...d.sel.squads.map(k => poolOf(k).name), ...d.sel.ponies.map(k => k === 'PONY2' ? 'Pony 2' : 'Pony 1'), d.sel.veh ? VEHICLES[d.sel.veh].name : null].filter(Boolean);
  const place = d.site ? d.site.name : 'Scrapline Main';
  const lostTxt = !d.fallen.length ? 'Everyone came home.' : `${joinList(Object.entries(d.fallen.reduce((a, f) => ((a[f.sq] = a[f.sq] || []).push(f.n), a), {})).map(([sq, ns]) => `${joinList(ns)} of ${sq}`))} did not come back.`;
  const ok = d.held || d.band === 'wreck';
  showOverlay(`
    <p class="eyebrow">Detachment · ${place} · Day ${SAVE.day}</p>
    <h1>${d.held ? 'Held' : d.band === 'wreck' ? 'Held, just' : 'Lost'}</h1>
    <p class="lede">${joinList(who)} went${d.c.kind === 'base' && SAVE.garrison.length ? `, with ${garrisonNames()} on the walls` : ''}. The report came back over the radio.</p>
    <ul class="events"><li class="${d.out.k}">${d.out.t}</li><li class="${d.fallen.length ? 'bad' : 'good'}">${lostTxt}</li>${d.notes.length ? `<li class="warn">${d.notes.join(' ')}</li>` : ''}</ul>
    <dl class="stats">
      <div><dt>${d.jk ? 'Jackals downed' : 'Natives downed'}</dt><dd>${d.kills}</dd></div>
      <div><dt>Contractors lost</dt><dd>${d.fallen.length} of ${d.men}</dd></div>
      <div><dt>${d.sel.walker ? WALKERS[d.sel.walker].name : 'Walker'}</dt><dd>${d.sel.walker ? hullPct(d.hull) : 'none'}</dd></div>
    </dl>
    <div class="ledger">${d.lines.map(([k, v]) => `<div><span>${k}</span><span>${money(v)}</span></div>`).join('')}<div class="net"><span>Net</span><b>${money(d.net)}</b></div></div>
    <p class="tab-note">${ok ? 'The day goes on.' : 'The day goes on without it.'} Whoever went is out until tomorrow.</p>
    <button class="deploy" data-act="hq">Back to the board</button>
    <p class="foot">Credits now ${money(SAVE.credits)}</p>`);
}
