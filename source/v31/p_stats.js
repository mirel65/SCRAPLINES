// ================= V23: the company records (stats folder) and the ending =================
// Everything is kept in SAVE.stats, which old saves already have as { runs, wins, kills }: the new fields are added
// lazily by recStats() with zero defaults, so an old save starts its sorted records from the day it loads in V23.
// Hooks: kill(e) calls statKill(e) first (counts each enemy kill once, by type and by who did it, and notes our dead);
// damage() remembers the last source on the victim (e.lastSrc); applyResult is wrapped to settle a mission's numbers
// into the save exactly once (it runs inside showEnd's !G.paid block); renderHQ is wrapped to notice credits that
// change at home (market, wages, builds); openHQ is wrapped to show the epilogue once after the Drumhold falls.
const REC_NATIVE = { spear: 'Spearmen', archer: 'Archers', beast: 'Thornbacks', bull: 'Old Hollowtusk' };
const REC_PIRATE = { outlaw: 'Jackal riflemen', gunner: 'Jackal gunners', jtruck: 'Jackal trucks', hopper: 'Rook walkers', goliath: 'Goliath walkers', bulwark: 'The Bulwark' };
const REC_BY = { walker: 'Walkers', squads: 'Squads', turrets: 'Turrets and towers', explosives: 'Rockets, grenades and bombs', ponies: 'Ponies', vehicles: 'Vehicles', allies: 'Allies', other: 'Everything else' };
const REC_SAVED = { colonists: 'Colonists', settlers: 'Settlers', civilians: 'Civilians', defenders: 'Militia and guards', castaways: 'Castaways', survivors: 'Crash survivors', surveyors: 'Surveyors', workers: 'Kestrel workers', allies: 'Allied troops' };
// mission families for the Missions page (by mission id)
const REC_FAM = [
  ['Landfall', ['landfall', 'spur']],
  ['Base defence', ['base']],
  ['Holding sites and colonies', ['defend', 'homestead', 'outpost', 'sanctum']],
  ['Raids and claims', ['raid', 'village', 'mine', 'fort', 'retake', 'wells', 'saltmarsh', 'cinder', 'hollow', 'glassfall']],
  ['Escorts and rescues', ['escort', 'recover', 'relief', 'castaways']],
  ['Jackal work', ['jackals', 'hopper', 'jfort', 'convoy', 'prison', 'depot', 'bulwark']],
  ['Research Division', ['hunt', 'survey', 'cull', 'captives']],
  ['Black market', ['trophy', 'relics', 'heist']],
  ['Joint ops', ['wagons', 'column', 'pass']],
  ['Big assaults', ['great', 'city', 'warhold']],
];
const recFamOf = id => (REC_FAM.find(f => f[1].includes(id)) || ['Other'])[0];
function recStats() {
  const S = SAVE.stats || (SAVE.stats = { runs: 0, wins: 0, kills: 0 });
  if (S.rv !== 23) {
    Object.assign(S, Object.assign({ lost: 0, aborted: 0, fam: {}, kn: {}, kj: {}, by: {}, taken: 0, saved: {}, fallen: [], walkersLost: [], earned: 0, costs: 0, homeIn: 0, homeOut: 0,
      rounds: 0, rockets: 0, nades: 0, bombs: 0, outings: {}, best: null, bigBase: null, claims: 0, ending: null }, S));
    S.rv = 23; S.since = SAVE.day; S.kills0 = S.kills || 0; S.runs0 = S.runs || 0; S.lastCr = SAVE.credits;
  }
  return S;
}
const recAdd = (o, k, n) => { o[k] = (o[k] || 0) + (n === undefined ? 1 : n); };
const recSum = o => Object.values(o || {}).reduce((a, b) => a + b, 0);
// ---------- during a mission ----------
function statKill(e) {
  if (!G || !e || e.dead || e.statK) return;
  const T = G.st || (G.st = { kn: {}, kj: {}, by: {}, fallen: [], wl: [] });
  if (e.team === 'n') {
    const nat = REC_NATIVE[e.kind], pir = REC_PIRATE[e.kind];
    if (!nat && !pir) return;
    e.statK = true; recAdd(nat ? T.kn : T.kj, e.kind);
    const s = e.lastSrc, t = e.lastHit;
    const by = s && s.kind === 'mech' || t === 'kick' || t === 'shell' ? 'walker'
      : s && s.squad && s.squad.ally ? 'allies' : s && s.kind === 'soldier' ? 'squads' : s && s.kind === 'turret' ? 'turrets'
      : s && s.kind === 'pony' ? 'ponies' : s && s.kind === 'veh' ? 'vehicles' : t === 'blast' && !s ? 'explosives' : 'other';
    recAdd(T.by, by);
    return;
  }
  if (e.kind === 'soldier' && e.squad && !e.squad.ally && e.team === 'p') { e.statK = true; T.fallen.push({ n: e.name || 'Unknown', sq: e.squad.name || e.squad.key || '' }); return; }
  if (e.kind === 'mech' && !(e.reboots > 0)) { e.statK = true; T.wl.push(e.model || 'mule'); }
}
// people a mission brought out alive, by kind (only on a win; see the report for which missions count)
function statSaved(id, win) {
  const ms = G.ms || {}, out = {};
  if (!win) return out;
  const allies = skip => (G.allies || []).filter(sq => !sq.veh && !(skip || []).includes(sq)).reduce((a, sq) => a + sq.members.filter(s => !s.dead).length, 0);
  switch (id) {
    case 'outpost': out.colonists = crewAlive(ms.colonists || []); break;
    case 'homestead': out.settlers = crewAlive(ms.settlers || []); break;
    case 'wagons': out.settlers = Math.round(31 * MISSIONS.wagons.delivered() / 4); out.allies = allies(); break;
    case 'column': out.civilians = ms.saved || 0; out.defenders = ms.mil ? MISSIONS.column.milAlive() : 0; out.allies = allies(ms.mil || []); break;
    case 'recover': if (ms.colony) out.settlers = ms.rescued || 0; else out.survivors = ms.rescued || 0; break;
    case 'prison': case 'survey': out.surveyors = ms.saved || 0; break;
    case 'relief': out.workers = crewAlive(ms.workers || []); break;
    case 'castaways': out.castaways = ms.boarded || 0; break;
    case 'sanctum': case 'pass': case 'warhold': out.allies = allies(); break;
  }
  for (const k in out) if (!out[k]) delete out[k];
  return out;
}
// ---------- settling a mission (runs once, inside showEnd's !G.paid block) ----------
function statSettle(win) {
  const S = recStats(), id = M.id, T = G.st || { kn: {}, kj: {}, by: {}, fallen: [], wl: [] }, title = M.title(), day = SAVE.day;
  const fam = S.fam[recFamOf(id)] || (S.fam[recFamOf(id)] = { won: 0, lost: 0, aborted: 0 });
  if (win) fam.won++; else if (G.aborted) { fam.aborted++; S.aborted++; } else { fam.lost++; S.lost++; }
  for (const k in T.kn) recAdd(S.kn, k, T.kn[k]);
  for (const k in T.kj) recAdd(S.kj, k, T.kj[k]);
  for (const k in T.by) recAdd(S.by, k, T.by[k]);
  if (id === 'captives' && win) S.taken += G.ms.loaded || 0;
  const sv = statSaved(id, win); for (const k in sv) recAdd(S.saved, k, sv[k]);
  for (const f of T.fallen) S.fallen.push({ n: f.n, sq: f.sq, m: title, d: day });
  for (const w of T.wl) S.walkersLost.push({ w, m: title, d: day });
  try { const L = computeLedger(); for (const [, v] of L.lines) if (v > 0) S.earned += v; else S.costs -= v; } catch (_) { /* a ledger that can't be re-read is left out */ }
  S.rounds += G.rounds || 0; S.rockets += G.rocketsFired || 0; S.nades += G.nades || 0; S.bombs += G.bombs || 0;
  if (G.mech && !G.mech.absent) recAdd(S.outings, G.mech.model || 'mule');
  const k = recSum(T.kn) + recSum(T.kj);
  if (win && k && (!S.best || k > S.best.k)) S.best = { k, t: title, d: day };
  if (win && id === 'base' && (!S.bigBase || k > S.bigBase.k)) S.bigBase = { k, d: day };
  if (win && ['raid', 'retake', 'village', 'mine', 'fort', 'wells', 'saltmarsh', 'cinder', 'hollow', 'glassfall', 'city'].includes(id)) S.claims++;
  if (win && id === 'warhold' && !S.ending) S.ending = { d: day, shown: false };
  S.lastCr = SAVE.credits;
}
const _recApply = applyResult;
applyResult = function (win) {
  const r = _recApply.apply(this, arguments);
  try { statSettle(win); } catch (err) { console.warn('records', err); }   // the records must never stop a mission settling
  return r;
};
// credits that change at home (market sales, nightly output, wages, builds, purchases) show on the Money page
const _recRender = renderHQ;
renderHQ = function () {
  const r = _recRender.apply(this, arguments);
  try { if (SAVE && founded()) { const S = recStats(), d = SAVE.credits - (S.lastCr ?? SAVE.credits); if (d > 0) S.homeIn += d; else S.homeOut -= d; S.lastCr = SAVE.credits; } } catch (_) { /* keep the base screen working */ }
  return r;
};
const _recOpen = openHQ;
openHQ = function () {
  const r = _recOpen.apply(this, arguments);
  // (automated test pages set window.__TEST; they only get the epilogue when they ask for it with window.__EPI)
  try { const S = SAVE && SAVE.stats; if (S && S.ending && !S.ending.shown && (!window.__TEST || window.__EPI)) { S.ending.shown = true; writeSave(); setTimeout(() => recEpilogue(true), 60); } } catch (_) { /* never block the base screen */ }
  return r;
};
// ---------- the folder ----------
let recTab = 'overview';
const recNum = n => Math.round(n || 0).toLocaleString('en-US');
const recRow = (k, v, cls) => `<div class="rec-row${cls ? ' ' + cls : ''}"><span>${k}</span><b>${v}</b></div>`;
function recHost() {
  let el = document.getElementById('rec');
  if (!el) { el = document.createElement('div'); el.id = 'rec'; el.hidden = true; document.body.appendChild(el); el.addEventListener('click', recClick); }
  return el;
}
function recClose() { const el = recHost(); el.hidden = true; el.innerHTML = ''; }
function recClick(e) {
  const t = e.target.closest('[data-rec]'); if (!t) { if (e.target.id === 'rec') recClose(); return; }
  const a = t.dataset.rec;
  if (a === 'close') recClose();
  else if (a === 'epilogue') recEpilogue(false);
  else if (a === 'records') { recTab = 'overview'; openRecords(); }
  else { recTab = a; openRecords(); }
}
function recPage(S) {
  const nat = recSum(S.kn), pir = recSum(S.kj), saved = recSum(S.saved);
  const unsorted = S.kills0 || 0;
  switch (recTab) {
    case 'kills': return `<h3>Natives</h3>${Object.keys(REC_NATIVE).map(k => S.kn[k] ? recRow(REC_NATIVE[k], recNum(S.kn[k])) : '').join('') || '<p class="rec-none">None on record yet.</p>'}${recRow('Natives in all', recNum(nat), 'tot')}
      <h3>Pirates</h3>${Object.keys(REC_PIRATE).map(k => S.kj[k] ? recRow(REC_PIRATE[k], recNum(S.kj[k])) : '').join('') || '<p class="rec-none">None on record yet.</p>'}${recRow('Jackals in all', recNum(pir), 'tot')}
      <h3>Who did it</h3>${Object.keys(REC_BY).map(k => S.by[k] ? recRow(REC_BY[k], recNum(S.by[k])) : '').join('') || '<p class="rec-none">Nothing yet.</p>'}
      ${S.taken ? `<h3>Taken alive</h3>${recRow('Oskai handed to the Division', recNum(S.taken))}` : ''}
      ${unsorted ? `<p class="rec-note">Before the records were kept: ${recNum(unsorted)} downed, not sorted by kind.</p>` : ''}`;
    case 'saved': return `<h3>Brought out alive</h3>${Object.keys(REC_SAVED).map(k => S.saved[k] ? recRow(REC_SAVED[k], recNum(S.saved[k])) : '').join('') || '<p class="rec-none">Nobody yet. Rescue work shows up here.</p>'}${recRow('In all', recNum(saved), 'tot')}
      <p class="rec-note">Counted when the contract is fulfilled: colonists, settlers and civilians we got out, castaways put on the lander, crash survivors, surveyors and workers brought home, and the allied troops still standing at the end of a joint op.</p>`;
    case 'missions': return `<h3>By kind of work</h3><div class="rec-tbl"><div class="rec-th"><span></span><span>Won</span><span>Lost</span><span>Aborted</span></div>${REC_FAM.map(([f]) => S.fam[f] ? `<div><span>${f}</span><b>${S.fam[f].won}</b><b>${S.fam[f].lost}</b><b>${S.fam[f].aborted}</b></div>` : '').join('')}${S.fam.Other ? `<div><span>Other</span><b>${S.fam.Other.won}</b><b>${S.fam.Other.lost}</b><b>${S.fam.Other.aborted}</b></div>` : ''}</div>
      ${S.runs0 ? `<p class="rec-note">Before the records were kept: ${recNum(S.runs0)} contracts, not sorted.</p>` : ''}
      <h3>Notable</h3>${recRow('Best day in the field', S.best ? `${S.best.t} · ${recNum(S.best.k)} downed` : '-')}${recRow('Biggest base defence', S.bigBase ? `Day ${S.bigBase.d} · ${recNum(S.bigBase.k)} downed` : '-')}${recRow('Sites claimed', recNum(S.claims))}
      <h3>Walker outings</h3>${['mule', 'jackrabbit', 'hussard'].map(w => S.outings[w] ? recRow(WALKERS[w].name, recNum(S.outings[w])) : '').join('') || '<p class="rec-none">None yet.</p>'}`;
    case 'fallen': return S.fallen.length ? `<h3>The roll</h3><p class="rec-note">${S.fallen.length} name${S.fallen.length === 1 ? '' : 's'}. Most recent first.</p><ol class="rec-roll">${S.fallen.slice().reverse().map(f => `<li><b>${f.n}</b><span>${f.sq}</span><small>${f.m} · Day ${f.d}</small></li>`).join('')}</ol>${S.walkersLost.length ? `<h3>Walkers lost</h3>${S.walkersLost.slice().reverse().map(w => recRow(WALKERS[w.w] ? WALKERS[w.w].name : w.w, `${w.m} · Day ${w.d}`)).join('')}` : ''}` : '<h3>The roll</h3><p class="rec-none">No names on it yet. Keep it that way.</p>';
    case 'money': return `<h3>In the field</h3>${recRow('Contract pay', money(S.earned))}${recRow('Ammunition, repairs and benefits', money(-S.costs))}${recRow('Net from contracts', money(S.earned - S.costs), 'tot')}
      <h3>At home</h3>${recRow('Sales and output', money(S.homeIn))}${recRow('Wages, upkeep and building', money(-S.homeOut))}
      <h3>Fired</h3>${recRow('Walker rounds', recNum(S.rounds))}${recRow('Rocket salvos', recNum(S.rockets))}${recRow('Grenades', recNum(S.nades))}${recRow('Albatross bomb runs', recNum(S.bombs))}
      ${recRow('Credits now', money(SAVE.credits), 'tot')}`;
    default: return `<div class="rec-big"><div><b>${recNum(SAVE.day)}</b><span>Days on Hesper</span></div><div><b>${recNum(S.wins)}</b><span>Contracts won</span></div><div><b>${recNum(nat)}</b><span>Natives downed</span></div><div><b>${recNum(pir)}</b><span>Pirates downed</span></div><div><b>${recNum(saved)}</b><span>People brought out</span></div><div><b>${recNum(S.fallen.length)}</b><span>Contractors lost</span></div></div>
      ${recRow('Contracts run', recNum(S.runs))}${recRow('Failed', recNum(S.lost))}${recRow('Aborted', recNum(S.aborted))}
      ${recRow('Best day in the field', S.best ? `${S.best.t}` : '-')}${recRow('Net from contracts', money(S.earned - S.costs))}
      ${unsorted || S.runs0 ? `<p class="rec-note">Sorted records start on day ${S.since}. ${unsorted ? `${recNum(unsorted)} earlier kills are in the totals but not sorted.` : ''}</p>` : ''}
      ${S.ending ? `<button class="rec-epi" data-rec="epilogue">Read the Drumhold dispatch again</button>` : ''}`;
  }
}
function openRecords() {
  if (!SAVE) return;
  const S = recStats(), el = recHost();
  const tabs = [['overview', 'Overview'], ['kills', 'Kills'], ['saved', 'Saved'], ['missions', 'Missions'], ['fallen', 'Fallen'], ['money', 'Money']];
  el.innerHTML = `<div class="rec-folder" role="dialog" aria-label="Company records">
    <div class="rec-tabs">${tabs.map(([k, n]) => `<button data-rec="${k}" class="${k === recTab ? 'on' : ''}">${n}</button>`).join('')}</div>
    <div class="rec-paper">
      <div class="rec-head"><div><p>Scrapline Contracting · Company records</p><h2>${tabs.find(t => t[0] === recTab)[1]}</h2></div><span class="rec-stamp">Day ${SAVE.day}</span></div>
      <div class="rec-body">${recPage(S)}</div>
      <button class="rec-close" data-rec="close">Close the file</button>
    </div></div>`;
  el.hidden = false; el.scrollTop = 0;
}
// ---------- the ending: shown once, the first time the base screen opens after the Drumhold falls ----------
function recEpilogue(first) {
  const S = recStats(), el = recHost(), d = S.ending ? S.ending.d : SAVE.day;
  const nat = recSum(S.kn), pir = recSum(S.kj), saved = recSum(S.saved);
  el.innerHTML = `<div class="rec-folder rec-end" role="dialog" aria-label="The Drumhold has fallen">
    <div class="rec-paper">
      <div class="rec-head"><div><p>Colonial Authority dispatch · Day ${d}</p><h2>The Drumhold has fallen</h2></div><span class="rec-stamp red">Filed</span></div>
      <div class="rec-body rec-prose">
        <p>The drums on the Drumhold went quiet on day ${d}. Without them the war bands stopped finding each other, and the raids on the roads and the claims stopped with them. Major Calloway called it the end of the offensive. Everyone else called it a major victory.</p>
        <p>The region is open. The Authority is grading roads up the valleys we cleared, Kestrel has a rig on every seam we claimed, and the settler trucks come in by the dozen. Somebody has to keep them alive out there, and the contracts say Scrapline.</p>
        <p>Scrapline Main started as a tent camp at the mouth of a cave. It is a walled town now, with walkers, an air wing and a payroll. The Oskai have not gone anywhere. Neither have we.</p>
      </div>
      <div class="rec-big">${[[SAVE.day, 'Days on Hesper'], [S.wins, 'Contracts won'], [nat, 'Natives downed'], [pir, 'Pirates downed'], [saved, 'People brought out'], [S.fallen.length, 'Contractors lost']].map(([v, k]) => `<div><b>${recNum(v)}</b><span>${k}</span></div>`).join('')}</div>
      <p class="rec-note">The board will keep filling. The full file is under Records.</p>
      <button class="rec-close" data-rec="${first ? 'close' : 'records'}">${first ? 'Carry on' : 'Back to the records'}</button>
    </div></div>`;
  el.hidden = false; el.scrollTop = 0;
}
$('#hq-records').addEventListener('click', () => { recTab = 'overview'; openRecords(); });
