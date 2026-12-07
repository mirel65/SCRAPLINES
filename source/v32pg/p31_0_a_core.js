// ================= V31 (game 2.0): the Ember Sea, shared core =================
// The desert expansion: a second, smaller base (Redwell), the Varr (desert Oskai), the Tesh (who become our vassals),
// new beasts and weather, emberite. This file holds the campaign plumbing every desert piece uses: SAVE.desert, the
// story contract registry, clients and voices, emberite, and the mission-start hooks. See DESERT31_API.md.

// ---------- SAVE.desert ----------
// newSave() calls newDesert() (edits31_core.py), loadSave()/useSave() call desertFill() (old saves, codes, cloud).
function newDesert() {
  return { stage: 0, done: {}, base: { cmd: 0, walls: 0, turrets: 0, pad: 0, hangar: 0, depot: 0, well: 0 },
    tesh: { rel: 'none', loyalty: 50, aux: 0, lost: 0, tributeDay: 0 }, claim: 0, flags: {} };
}
function desertFill() {
  if (!SAVE) return;
  const d = newDesert(), s = SAVE.desert && typeof SAVE.desert === 'object' ? SAVE.desert : {};
  SAVE.desert = Object.assign(d, s);
  const D = SAVE.desert;
  D.done = D.done && typeof D.done === 'object' ? D.done : {};
  D.base = Object.assign(newDesert().base, D.base || {});
  D.tesh = Object.assign(newDesert().tesh, D.tesh || {});
  D.flags = D.flags && typeof D.flags === 'object' ? D.flags : {};
  if (typeof D.stage !== 'number') D.stage = 0;
  if (SAVE.stock && typeof SAVE.stock.ember !== 'number') SAVE.stock.ember = 0;
  const mk = SAVE.market; if (mk) { mk.f = mk.f || {}; mk.prev = mk.prev || {}; if (!(mk.f.ember > 0)) mk.f.ember = 1; if (!(mk.prev.ember > 0)) mk.prev.ember = 1; }
  dsResSync();
  // the shipped game never shows test-only jobs, or Ember Sea jobs that are not open yet (a test-mode save converted on load)
  if (!window.__TEST && Array.isArray(SAVE.contracts)) SAVE.contracts = SAVE.contracts.filter(c => {
    const m = c && DS_REG[c.kind]; if (!m) return true;
    if (m.testOnly) return false;
    if (c.kind === 'd_def') return dsFounded();
    if (c.kind === 'd_cdef') return D.claim > 0;
    if (m.threat) return true;
    if (m.once !== false && D.done[c.kind]) return false;
    try { return !m.req || !!m.req(SAVE); } catch (_) { return false; }
  });
}
const dsD = () => SAVE.desert || (desertFill(), SAVE.desert);
const dsStage = () => dsD().stage || 0;
const dsFounded = () => dsStage() >= 2;
const dsDone = id => !!dsD().done[id];
const dsTesh = () => dsD().tesh;
const dsRB = id => dsD().base[id] || 0;   // Redwell building level
const dsVassal = () => dsTesh().rel === 'vassal';
// story requirement helper: dsAfter('d_maw', 'd_nests') is true once both are won
const dsAfter = (...ids) => () => ids.every(dsDone);

// ---------- emberite ----------
RES.ember = { name: 'Emberite', short: 'Emberite', unit: 't', base: 2600, vol: 0.15, step: 20, col: '#c8553a', refine: false,
  blurb: 'Red crystal from the vents of the Ember Sea. It stays warm in the hand. Off-world reactor labs buy all of it.' };
// emberite only shows in the yard, the market and the reports once the Ember Sea is known (or some is in stock)
function dsResSync() {
  const on = !!SAVE && ((SAVE.desert && SAVE.desert.stage >= 1) || (SAVE.stock && SAVE.stock.ember > 0));
  const i = RES_ORDER.indexOf('ember');
  if (on && i < 0) RES_ORDER.push('ember'); else if (!on && i >= 0) RES_ORDER.splice(i, 1);
}

// ---------- clients and voices ----------
CLIENTS.ember = { name: 'Redwell Station', c: '#d07a4a' };
CLIENTS.tesh = { name: 'The Tesh', c: '#8794d6' };
SPEAKERS.QUELL = { tag: 'QUELL', c: '#d89a6a' };    // Marta Quell, Redwell station chief
SPEAKERS.KADDO = { tag: 'KADDO', c: '#8f9ee0' };    // Kaddo, the Tesh war-leader (short plain sentences)
SPEAKERS.ISHA = { tag: 'ISHA', c: '#b9a0d8' };      // Mother Isha, the Tesh elder
SPEAKERS.TESH = { tag: 'TESH', c: '#8f9ee0' };      // any Tesh warrior
const DS_VOICE = { KADDO: '#8f9ee0', ISHA: '#b9a0d8', TESH: '#8f9ee0', QUELL: '#d89a6a' };
// the shared allied voice (V20 allies) for Tesh bands: call at setup, e.g. dsAllyVoice('KADDO')
function dsAllyVoice(tag) { SPEAKERS.ALLY = { tag, c: DS_VOICE[tag] || '#8f9ee0' }; }

// radio lines every desert mission can use (a mission's own M.lines win over these)
Object.assign(LINES, {
  stormRise: [['DISPATCH', 'Sandstorm rolling in. Sight drops to nothing in there. Keep the squads close.'], ['{S}', 'Here comes the sand. I can barely see the walker.']],
  stormEnd: [['DISPATCH', 'Storm is blowing through. Sight is coming back.'], ['{S}', 'Sand is settling. I can see again.']],
  mawRumble: [['{S}', 'Ground is shaking. Something big under us.'], ['MULE', 'Feel that through the feet? Something is down there.'], ['DISPATCH', 'Seismic on your position. It is moving.']],
  mawWarn: [['{S}', 'Sand is moving! Get clear!'], ['MULE', 'Ground is opening up!']],
  mawUp: [['{S}', 'Deepmaw! Deepmaw!'], ['MULE', 'That is the biggest mouth I have ever seen.'], ['{S}', 'It is up! Hit it now!']],
  mawGone: [['{S}', 'It went back under.'], ['MULE', 'It dived. Keep moving or keep still, one or the other.']],
  mawFlee: [['{S}', 'It is running! It went deep!'], ['MULE', 'Hurt it. It does not like that.']],
  mawDown: [['MULE', 'The big one is dead. I am not walking on sand ever again.'], ['{S}', 'Deepmaw down! It is not moving!']],
  teshDown: [['KADDO', 'One of mine is down.'], ['KADDO', 'A Tesh falls. Keep fighting.'], ['KADDO', 'We lost a spear. The sand keeps him.']],
  mawEat: [['{SQ}', 'It took {NAME}! It took him under!'], ['{SQ}', '{NAME} is gone. The sand just closed over him.']],
  skitters: [['{S}', 'Skitters! Little ones, lots of them!'], ['{S}', 'Something in the sand. Sandskitters!']],
  spine: [['{S}', 'Spineback! Watch the charge!'], ['MULE', 'Big armoured thing. Do not stand in front of it.']],
  rider: [['{S}', 'A chief on a spineback!'], ['MULE', 'That one has a rider. Knock him off it.']],
  pots: [['{S}', 'Fire pots! Spread out!'], ['{S}', 'They are throwing burning oil!']],
  heatTip: [['MULE', 'Desert heat. The barrels cool slow out here. Short bursts.']],
});
// the Varr talk to nobody, but our people talk about them: FOE_LINES.varr replaces jungle lines in desert missions
FOE_LINES.varr = {
  contact: [['{S}', 'Contact. Varr, on the dunes.'], ['{S}', 'Veils! Varr coming in!'], ['{S}', 'Movement on the crest. Lots of them.'], ['MULE', 'I see them. More than I would like.'], ['{S}', 'Varr! They were lying in the sand.']],
  beast: [['{S}', 'Spineback! Watch the charge!'], ['MULE', 'Big armoured thing. Do not stand in front of it.']],
  drums: [['{S}', 'Horns. The whole band heard that.'], ['{S}', 'War horns! They are calling everyone.']],
  flee: [['{S}', 'They are breaking! Back over the dunes!'], ['{S}', 'Varr are running.'], ['MULE', 'Look at them go. Sand everywhere.']],
};
const DS_AMBIENT = [
  ['BRAVO', 'Sand in the rifle, sand in the boots, sand in the rations.'], ['CHARLIE', 'It is so quiet out here you can hear the walker tick.'],
  ['MULE', 'Forty years in this seat and I never saw a desert this red.'], ['ALPHA', 'Keep your spacing. They hide in the sand like snakes.'],
  ['DISPATCH', 'Water discipline. Every litre out here came a long way.'], ['DELTA', 'Is that a lake? It is not a lake, is it.'],
  ['MULE', 'Heat gauge says cook. I say keep walking.'], ['ECHO', 'Bones over there. Big ones.'],
];

// ---------- the story contract registry ----------
// dsReg(id, meta): MISSIONS[id] is the mission; the registry makes the card, the morning posting and the result.
//   meta: { title, client: 'ember' | 'tesh', type ('ESCORT', 'ASSAULT'...), blurb, pay (strings or c => string),
//           req: save => bool (story unlock), once (default true), threat (repeatable, kept with a deadline),
//           today, tier (1-3), big, locked: c => '' or a reason, cardExtra: c => {...},
//           result: (win, c, site) => {t, k} | null, winT, loseT, onWin(c), onLose(c), expire(c, rep), extra: () => fields }
const DS_REG = {};
const dsT = (v, c) => typeof v === 'function' ? v(c) : v;
function dsReg(id, meta) {
  const m = DS_REG[id] = Object.assign({ once: true, tier: 2, type: 'OPERATION' }, meta);
  if (m.threat) m.once = false;
  THREAT_KIND[id] = 1;    // outside the board cap (trimBoard keeps it)
  CINFO[id] = c => dsCard(id, c);
  RESULTS[id] = (win, c, s) => dsResult(id, win, c, s);
  return m;
}
const dsIsDesert = c => !!c && (!!DS_REG[c.kind] || !!(MISSIONS[missionFor(c)] || {}).desert);
function dsCard(id, c) {
  const m = DS_REG[id], cl = CLIENTS[m.client] || CLIENTS.ember;
  return Object.assign({ type: 'EMBER SEA · ' + dsT(m.type, c), cls: m.client === 'tesh' ? 'tesh' : 'ember', title: dsT(m.title, c), blurb: dsT(m.blurb, c),
    pay: dsT(m.pay, c) || '', client: cl.name, tier: dsT(m.tier, c) || 2, urgent: !!m.threat, big: !!m.big, locked: m.locked ? m.locked(c) : '' }, m.cardExtra ? m.cardExtra(c) : {});
}
function dsResult(id, win, c, s) {
  const m = DS_REG[id];
  if (win && m.once) dsD().done[id] = SAVE.day;
  if (win && m.onWin) m.onWin(c, s);
  if (!win && m.onLose) m.onLose(c, s);
  let r = m.result ? m.result(win, c, s) : null;
  if (!r) r = win ? { t: dsT(m.winT, c) || `${dsT(m.title, c)}: done.`, k: 'good' } : { t: dsT(m.loseT, c) || 'The job is still open.', k: 'bad' };
  if (!win && m.once && !m.noRetry) SAVE.contracts.push(c);
  dsResSync();
  return r;
}
// the morning poster: every unlocked story job that is not done yet goes up (once), and stays until taken.
// Test pages (SAVE.unlimited) offer every registered job every day, threats included.
OFFERS.push((add, U) => {
  if (!founded()) return;
  for (const id in DS_REG) {
    const m = DS_REG[id];
    if (m.testOnly && !(U && window.__TEST)) continue;
    if (m.threat) { if (U && !SAVE.contracts.some(c => c.kind === id)) add(id, Object.assign({ deadline: SAVE.day + 1 }, m.extra ? m.extra() : {})); continue; }
    if (m.once && dsDone(id) && !U) continue;
    if (SAVE.contracts.some(c => c.kind === id)) continue;
    let open = false; try { open = U || (m.req ? !!m.req(SAVE) : false); } catch (_) { open = false; }
    if (open) add(id, m.extra ? m.extra() : {});
  }
});
// threats (Hold Redwell, Hold Kiln Flats) survive the morning shuffle until their deadline, like defend and base
const _dsRefresh = refreshOffers;
refreshOffers = function () {
  const keep = SAVE.contracts.filter(c => DS_REG[c.kind] && DS_REG[c.kind].threat);
  _dsRefresh();
  for (const c of keep) if (!SAVE.contracts.includes(c) && !SAVE.contracts.some(x => x.kind === c.kind && x.deadline !== undefined && x.id < c.id)) SAVE.contracts.push(c);
  // one of each threat kind at a time: the oldest stands
  const old = {}; for (const c of SAVE.contracts) if (DS_REG[c.kind] && DS_REG[c.kind].threat && (!old[c.kind] || c.id < old[c.kind].id)) old[c.kind] = c;
  SAVE.contracts = SAVE.contracts.filter(c => !DS_REG[c.kind] || !DS_REG[c.kind].threat || old[c.kind] === c);
};
// an ignored threat is lost when its deadline passes: meta.expire(c, rep) pushes the report lines and events
const _dsAdvance = advanceDay;
advanceDay = function () {
  const rep = _dsAdvance();
  const n0 = rep.lines.length;
  for (const c of [...SAVE.contracts]) {
    const m = DS_REG[c.kind]; if (!m || !m.threat || !(c.deadline < SAVE.day)) continue;
    SAVE.contracts = SAVE.contracts.filter(x => x !== c);
    if (m.expire) try { m.expire(c, rep); } catch (_) {}
  }
  const add = rep.lines.slice(n0).reduce((a, l) => a + l[1], 0);
  if (add) { SAVE.credits += add; rep.net += add; }
  dsResSync(); writeSave();
  return rep;
};
const _dsDeadline = deadlineText;
deadlineText = function (c) {
  const m = c && DS_REG[c.kind];
  if (m && m.threat && c.deadline !== undefined) { const d = c.deadline - SAVE.day; return d <= 0 ? 'Due today' : d === 1 ? '1 day left' : `${d} days left`; }
  if (m && (m.today || c.today)) return 'Today only';
  return _dsDeadline(c);
};
// the brief: a line under the team picker for every desert job (the camp fork adds the Tesh auxiliaries here)
function dsBriefNote(c) {
  if (!dsIsDesert(c)) return '';
  return '<p class="tab-note ds-note">Flown out to the Ember Sea, 640 km from Scrapline Main. Walker guns cool slower in the desert heat.</p>';
}
const dsFoeName = c => isJackalC(c) ? 'Jackal' : dsIsDesert(c) ? 'Varr' : 'Oskai';

// ---------- mission start: desert missions get the Varr lines, the weather state and the beasts' scratch ----------
// G.ds is created lazily (dsG()), so a mission's map() or setup() can already use it.
function dsG() {
  if (!G) return null;
  return G.ds || (G.ds = { maws: [], sounders: [], fires: [], streaks: [], said: {}, teshLost: 0, vibT: 0, wx: 0, tipT: 0 });
}
const _dsNewGame = newGame;
newGame = function (m) {
  _dsNewGame(m);
  if (m && m.desert) { if (!G.foe) G.foe = 'varr'; dsG(); if (!G.storm) G.storm = { k: 0, target: 0, rate: 0.05, risen: false }; }
};
// jungle chatter does not belong in the dunes
const _dsSayKey = sayKey;
sayKey = function (key, vars, prio) {
  if (key === 'ambient' && M && M.desert) { const a0 = LINES.ambient; LINES.ambient = DS_AMBIENT; try { _dsSayKey(key, vars, prio); } finally { LINES.ambient = a0; } return; }
  _dsSayKey(key, vars, prio);
};
