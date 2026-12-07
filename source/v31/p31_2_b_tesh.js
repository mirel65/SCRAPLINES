// ================= V31 (game 2.0): the Ember Sea campaign: the Tesh, tribute, events, Kiln Flats =================
// The Tesh relation in SAVE.desert.tesh: rel none -> contact (the first Redwell landfall or water run sets out) ->
// friends (Water for the Tesh won: one band of auxiliaries) -> vassal (the Oath at Isha's Well won: two bands, three
// after Vashkar Hold, morning tribute) -> broken (loyalty under 10; won back with water and gifts). Loyalty 0-100
// moves each morning with Redwell's well, with every desert job (won, lost, Tesh dead) and with the desert morning
// events. Kiln Flats (SAVE.desert.claim 1 held, 2 damaged) digs emberite every night. The Records get an Ember Sea
// share. Interface for other pieces:
//   emcAuxAvail()  Tesh bands ready today; emcAuxStrength() their weight in a V29 detachment (0.8 a band, more when
//                  loyal); both also on window.DS_CAMP for pieces built apart.
//   On a desert mission: M.noAux (no auxiliaries), M.auxAt() -> {x, y} or [x, y] (where they come in, else M.P.DZ,
//   else beside the walker), M.auxGoal(sq, i) -> {x, y, mode, r} or null (else they follow the walker).
//   G.dsAux is the list of auxiliary bands in a mission; sq.aux is set on each.
//   nightlyOutput entries whose label starts with 'Redwell' are halved while the well pumps are buried (an event).
const EMC_KILN = 10;          // t of emberite a night from Kiln Flats (half while damaged)
const EMC_FIX = 30000;        // repairing the vent heads
const EMC_IDS = ['d_survey', 'd_landfall', 'd_water', 'd_maw', 'd_nests', 'd_oath', 'd_claim', 'd_cdef', 'd_storm', 'd_raid', 'd_rescue', 'd_causeway', 'd_hold', 'd_def'];
REC_FAM.push(['The Ember Sea', EMC_IDS]);
const TESH_REL = { none: 'Not met', contact: 'Met', friends: 'Friends', vassal: 'Sworn to Redwell', broken: 'Oath broken' };
const EMC_VARR = { spear: 'Varr spearmen', archer: 'Varr archers', chief: 'Varr chiefs', pot: 'Pot-throwers', skitter: 'Sandskitters', spine: 'Spinebacks', maw: 'Deepmaws', beast: 'Thornbacks' };
const EMC_BANDS = [['Tesh spears', false], ['Tesh slingers', true], ['Tesh hunters', false]];
function emcRec() { const F = dsD().flags; return F.camp_rec || (F.camp_rec = { dug: 0, tribute: 0, giftT: 0, gifts: 0, sold: 0, kv: {}, tf: [], fought: 0 }); }
function emcLoy(d) { const t = dsTesh(); t.loyalty = clamp(Math.round((t.loyalty || 0) + d), 0, 100); return t.loyalty; }
const emcMet = () => { const r = dsTesh().rel; return r === 'friends' || r === 'vassal'; };
const emcAuxMax = () => { const t = dsTesh(); return t.rel === 'friends' ? 1 : t.rel === 'vassal' ? Math.max(2, Math.min(3, t.aux || 2)) : 0; };
function emcAuxAvail() { const t = dsTesh(), r = t.auxRest; return Math.max(0, emcAuxMax() - (r && r.day === SAVE.day ? r.n : 0)); }
function emcAuxStrength() { return emcAuxAvail() * 0.8 * (dsTesh().loyalty >= 60 ? 1.15 : 1); }
window.DS_CAMP = { auxAvail: emcAuxAvail, auxStrength: emcAuxStrength };
function emcLoyText(l) { return l >= 85 ? 'they would die for Redwell' : l >= 60 ? 'loyal' : l >= 40 ? 'steady' : l >= 25 ? 'grumbling' : l >= 10 ? 'angry: no tribute' : 'about to break the oath'; }
// ---------- the story moves the relation ----------
function emcStory(kind, win) {
  const t = dsTesh(); if (!win) return;
  if (kind === 'd_water' && (t.rel === 'none' || t.rel === 'contact')) { t.rel = 'friends'; t.aux = Math.max(t.aux || 0, 1); t.loyalty = Math.max(t.loyalty, 55); }
  if (kind === 'd_oath' && t.rel !== 'vassal') { t.rel = 'vassal'; t.aux = Math.max(t.aux || 0, 2); t.loyalty = Math.max(t.loyalty, 65); t.tributeDay = SAVE.day; }
  if (kind === 'd_raid' && emcMet()) emcLoy(6);
  if (kind === 'd_hold') { if (t.rel === 'vassal') t.aux = Math.max(t.aux || 0, 3); if (emcMet()) emcLoy(10); }
}
// ---------- the brief: Tesh auxiliaries ----------
let emcAuxPick = 0, emcPending = null;
const _emcShowBrief = showBrief;
showBrief = function (c) { emcAuxPick = SAVE && SAVE.desert ? emcAuxAvail() : 0; _emcShowBrief(c); };
const _emcRenderTeam = renderTeam;
renderTeam = function () {
  _emcRenderTeam();
  const box = $('#team'); if (!box || !briefC || !SAVE.desert) return;
  const m = MISSIONS[missionFor(briefC)]; if (!m || !m.desert || m.noAux || !dsIsDesert(briefC)) return;
  const max = emcAuxMax(); if (!max) return;
  const avail = emcAuxAvail(); emcAuxPick = Math.min(emcAuxPick, avail);
  let h = '<p class="tm-h">Tesh auxiliaries · no pay, no slot</p>';
  for (let i = 0; i < max; i++) {
    const ok = i < avail, on = ok && i < emcAuxPick, [nm, sl] = EMC_BANDS[i];
    h += `<button class="tm${on ? ' on' : ''}${ok ? '' : ' off'}" data-aux="${i}" aria-pressed="${on}" ${ok ? '' : 'disabled'}><b><i style="background:#8f9ee0"></i>${nm}</b><small>${ok ? `${sl ? 'Slings' : 'Spears'} · 5 warriors` : 'Resting today'}</small></button>`;
  }
  if (dsD().flags.camp_scouts) h += '<p class="tab-note" style="grid-column:1/-1;margin:0">Four Tesh youths with slings come along as scouts.</p>';
  box.insertAdjacentHTML('beforeend', h);
};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-aux]'); if (!b || b.disabled || !briefC) return;
  const i = +b.dataset.aux; emcAuxPick = i < emcAuxPick ? i : i + 1; sfx('ui'); renderTeam();
});
const _emcBriefNote = dsBriefNote;
dsBriefNote = function (c) {
  let h = _emcBriefNote(c);
  if (!h || !SAVE.desert) return h;
  const m = MISSIONS[missionFor(c)] || {}, t = dsTesh();
  if (!m.noAux && emcAuxMax()) h += '<p class="tab-note ds-note">Tesh auxiliaries fight beside us for nothing. They take no orders: they follow the walker and go for anything that comes near.</p>';
  else if (t.rel === 'broken') h += '<p class="tab-note ds-note">The Tesh will not fight for Redwell while the oath is broken.</p>';
  return h;
};
const _emcStart = startMission;
startMission = function (c, keys, wk, veh) {
  const t = SAVE.desert ? dsTesh() : null;
  if (t && c && (c.kind === 'd_landfall' || c.kind === 'd_water') && t.rel === 'none') t.rel = 'contact';
  emcPending = null;
  if (t && c && dsIsDesert(c) && !(MISSIONS[missionFor(c)] || {}).noAux) {
    const F = dsD().flags, n = Math.min(emcAuxPick, emcAuxAvail()), sc = F.camp_scouts ? 1 : 0;
    if (sc) delete F.camp_scouts;
    if (n || sc) emcPending = { id: c.id, n, sc };
  }
  _emcStart(c, keys, wk, veh);
};
// the bands come in with us, after the mission has set itself up
function emcAuxSpot() {
  let p = M.auxAt ? M.auxAt() : null;
  if (!p && M.P && M.P.DZ) p = M.P.DZ;
  if (Array.isArray(p)) p = { x: p[0], y: p[1] };
  if (!p) { const u = G.mech && !G.mech.absent && !G.mech.dead ? G.mech : G.squads.map(sq => sq.members.find(s => !s.dead)).find(Boolean); if (u) p = { x: u.x, y: u.y + 70 }; }
  return p || { x: MAP_W / 2, y: MAP_H * 0.8 };
}
const EMC_OFF = [[-90, 40], [90, 40], [0, 100], [-60, 140]];
const _emcNewGame = newGame;
newGame = function (m) {
  _emcNewGame(m);
  const P = emcPending; emcPending = null;
  if (!G) return;
  G.dsAux = null;
  if (!P || !m || !m.desert || m.noAux || !CTX || !CTX.c || CTX.c.id !== P.id) return;
  try {
    const at = emcAuxSpot(), list = [];
    if (!(G.allies || []).some(sq => sq.members.length)) dsAllyVoice('TESH');
    const place = (i, o) => {
      let x = clamp(at.x + EMC_OFF[i % 4][0], 40, MAP_W - 40), y = clamp(at.y + EMC_OFF[i % 4][1], 40, MAP_H - 40);
      for (let k = 0; k < 12 && dsInMesa(x, y, 30); k++) { x += (MAP_W / 2 - x) * 0.15; y += (MAP_H / 2 - y) * 0.15; }
      const sq = spawnTeshBand(x, y, Object.assign({ key: 'TESHAUX' + i }, o)); sq.aux = true; sq.auxI = i; list.push(sq);
    };
    for (let i = 0; i < P.n; i++) place(i, { n: 5, sling: EMC_BANDS[i % 3][1], name: EMC_BANDS[i % 3][0] });
    if (P.sc) place(P.n, { n: 4, sling: true, name: 'Tesh scouts', hp: 45 });
    G.dsAux = list; G.dsAuxT = 0.5;
    CTX.teshAux = P.n;
  } catch (err) { console.warn('tesh auxiliaries', err); }
};
// they follow the walker (or the first squad) unless the mission steers them
function emcLead() {
  const m = G.mech; if (m && !m.dead && !m.absent && !m.downed) return m;
  for (const sq of G.squads) { const s = sq.members.find(x => !x.dead); if (s) return s; }
  return null;
}
const _emcUpdate = update;
update = function (dt) {
  _emcUpdate(dt);
  if (!G || !G.dsAux || G.state !== 'play') return;
  if ((G.dsAuxT -= dt) > 0) return; G.dsAuxT = 1.2;
  const lead = emcLead();
  G.dsAux.forEach((sq, i) => {
    if (!alive(sq)) return;
    const g = M.auxGoal ? M.auxGoal(sq, i) : null;
    if (g) { allyGoal(sq, g.x, g.y, g.mode || 'push', g.r || 60); return; }
    if (lead) { const o = EMC_OFF[i % 4]; allyGoal(sq, lead.x + o[0] * 0.8, lead.y + o[1] * 0.8, 'push', 70); }
  });
};
// ---------- after a desert job ----------
const _emcAllyDown = allyDown;
allyDown = function (e) {
  _emcAllyDown(e);
  if (G && e && e.squad && e.squad.tesh) (G.dsTF || (G.dsTF = [])).push({ n: e.name || 'Tesh warrior', sq: e.squad.name || '' });
};
const _emcStatKill = statKill;
statKill = function (e) {
  const was = !!(e && e.statK);
  _emcStatKill(e);
  if (e && !was && e.statK && e.team === 'n' && G && M && M.desert) { const k = e.chief ? 'chief' : e.kind, o = G.dsKv || (G.dsKv = {}); o[k] = (o[k] || 0) + 1; }
};
const _emcApply = applyResult;
applyResult = function (win) {
  const c = CTX && CTX.c, desert = !!(M && M.desert) && !!c && !!SAVE.desert && !(G && G.tour);
  const lost = G && G.ds ? G.ds.teshLost || 0 : 0, tf = (G && G.dsTF) || [], aux = (G && G.dsAux) || [], kv = (G && G.dsKv) || null, title = M && M.title ? M.title() : '';
  const r = _emcApply.apply(this, arguments);
  try { if (desert) emcSettle(win, c, lost, tf, aux, kv, title); } catch (err) { console.warn('ember camp', err); }
  return r;
};
function emcSettle(win, c, lost, tf, aux, kv, title) {
  const t = dsTesh(), R = emcRec(), reg = DS_REG[c.kind], teshJob = !!reg && reg.client === 'tesh';
  emcStory(c.kind, win);
  if (emcMet()) {
    if (lost) emcLoy(-Math.min(5, Math.ceil(lost / 2)));
    if (win) emcLoy(teshJob ? 4 : 2); else if (teshJob) emcLoy(-3);
  }
  if (lost) t.lost = (t.lost || 0) + lost;
  const rest = aux.filter(sq => sq.members.filter(s => s.dead).length >= Math.ceil(sq.members.length / 2)).length;
  if (rest) t.auxRest = { day: SAVE.day, n: rest };
  if (aux.length) R.fought++;
  if (kv) for (const k in kv) R.kv[k] = (R.kv[k] || 0) + kv[k];
  for (const f of tf) R.tf.push({ n: f.n, sq: f.sq, m: title, d: SAVE.day });
  if (R.tf.length > 200) R.tf.splice(0, R.tf.length - 200);
  writeSave();
}
// ---------- every night and morning ----------
const _emcOut = nightlyOutput;
nightlyOutput = function () {
  const out = _emcOut();
  if (!SAVE || !SAVE.desert) return out;
  const D = SAVE.desert, dry = D.flags && D.flags.camp_dry && SAVE.day <= D.flags.camp_dry;
  if (dry) for (const o of out) if (/^Redwell/.test(o.label)) o.n = Math.round(o.n / 2);
  if (D.claim === 1) out.push({ label: 'Kiln Flats', res: 'ember', n: EMC_KILN });
  else if (D.claim === 2) out.push({ label: 'Kiln Flats (damaged)', res: 'ember', n: Math.round(EMC_KILN / 2) });
  return out;
};
const _emcAdvance = advanceDay;
advanceDay = function () {
  const rep = _emcAdvance();
  try { if (SAVE.desert && founded()) emcMorning(rep); } catch (err) { console.warn('ember camp', err); }
  return rep;
};
function emcMorning(rep) {
  const t = dsTesh(), F = dsD().flags, R = emcRec(), n0 = rep.lines.length;
  for (const y of rep.yard) if (/^Kiln Flats/.test(y[0])) R.dug += y[2];
  // water keeps the Tesh sweet; tribute paid with nothing coming back does not
  if (t.rel === 'vassal') emcLoy(dsRB('well') - 1);
  else if (t.rel === 'friends' && dsRB('well') > 0 && t.loyalty < 70) emcLoy(1);
  if (t.rel === 'vassal') {
    if (t.loyalty < 10) emcBreak(rep);
    else if (F.camp_dry && SAVE.day <= F.camp_dry) rep.events.push({ t: 'No tribute from the Tesh: the well pumps are still buried, and nobody pays for water that does not come.', k: 'warn' });
    else if (t.loyalty < 25) rep.events.push({ t: 'No tribute came from the Tesh this morning. Kaddo says the families are angry with Redwell.', k: 'warn' });
    else {
      const n = 2 + (t.loyalty >= 60 ? 1 : 0) + (t.loyalty >= 85 ? 1 : 0);
      SAVE.stock.ember += n; rep.yard.push(['Tesh tribute', 'ember', n]); R.tribute += n; t.tributeDay = SAVE.day;
      if (t.loyalty >= 60 && Math.random() < 0.12) {
        const v = pick([8000, 12000, 16000]); rep.lines.push(['Tesh gift, sold on', v]); R.gifts += v;
        rep.events.push({ t: pick(['The tribute came with a gift: a string of red glass beads for Marta Quell, which she keeps on the radio, and a bale of hides the tannery bought.', 'Kaddo brought the tribute himself, with a roll of spineback hide for the quartermaster. The tannery paid well for it.']), k: 'good' });
      }
    }
  }
  if (t.rel === 'broken' && SAVE.day >= (F.camp_amends || 0)) { const SF = SAVE.flags || (SAVE.flags = {}); if (!SF.forceEv) SF.forceEv = 'ds_amends'; F.camp_amends = SAVE.day + 2; }
  const add = rep.lines.slice(n0).reduce((a, l) => a + l[1], 0);
  if (add) { SAVE.credits += add; rep.net += add; }
  dsResSync(); writeSave();
}
function emcBreak(rep) {
  const t = dsTesh(); t.rel = 'broken'; t.aux = 0; t.brokeDay = SAVE.day; dsD().flags.camp_amends = SAVE.day + 1;
  rep.events.push({ t: 'Mother Isha has taken back the oath. The Tesh will send no tribute and no warriors to Redwell, and their water-sellers have stopped coming to the gate.', k: 'bad' });
}
// ---------- desert morning events (only once Redwell stands) ----------
const emcOk = () => !!SAVE.desert && dsFounded();
DAY_EVENTS.push(
  { id: 'ds_gift', title: 'A Tesh gift', w: 2, ok: () => emcOk() && emcMet() && dsTesh().loyalty >= 55,
    run(rep) {
      const R = emcRec();
      if (Math.random() < 0.5) { SAVE.stock.ember += 3; R.giftT += 3; dsResSync(); return { t: 'Kaddo walked in at dawn with four Tesh carrying a litter. On it: 3 t of emberite from a seam only they know, and a jar of sour milk for Marta Quell. A gift, he says. Nobody is to ask where the seam is.', k: 'good' }; }
      const v = pick([10000, 14000]); rep.lines.push(['Tesh hides, sold on', v]); R.gifts += v;
      return { t: `The Tesh brought a bale of spineback hides to Redwell's gate, scraped and salted. Kestrel's tannery took them for ${money(v)}.`, k: 'good' };
    } },
  { id: 'ds_rifles', title: 'Hunters want rifles', w: 2, ok: () => emcOk() && emcMet() && !dsD().flags.camp_rifles,
    run() { return { t: 'Three Tesh hunters are at Redwell\'s gate. They have watched our rifles at work and want two of their own for the long hunts. Kaddo stands behind them and says nothing.', k: '',
      opts: [{ id: 'give', label: 'Give them two rifles', note: `−${money(12000)}, the Tesh remember it` }, { id: 'refuse', label: 'Refuse', note: 'They will be disappointed' }], def: 'refuse' }; },
    pick(o) {
      if (o === 'give' && pay(12000)) { dsD().flags.camp_rifles = SAVE.day; emcLoy(8); return { t: 'Two rifles and a crate of rounds went out with the hunters. By evening every child at Hollow Rock knew about it.', k: 'good' }; }
      if (o === 'give') { emcLoy(-2); return { t: 'We could not spare the money. The hunters went home with nothing.', k: 'warn' }; }
      emcLoy(-4); return { t: 'Marta Quell told them no, politely. The hunters left without a word. Kaddo stayed for tea and did not drink it.', k: 'warn' };
    } },
  { id: 'ds_envoy', title: 'A Varr envoy', w: 2, ok: () => emcOk() && emcMet() && !dsDone('d_hold'),
    run() { return { t: 'A Varr rider came to Hollow Rock under a white bone staff. He offered the Tesh their old grazing back if they stop selling water to Redwell. Mother Isha is listening.', k: 'warn',
      opts: [{ id: 'send', label: 'Send water and salt to Mother Isha', note: `−${money(15000)}` }, { id: 'trust', label: 'Let the Tesh answer him', note: 'Their choice, their risk' }], def: 'trust' }; },
    pick(o) {
      if (o === 'send' && pay(15000)) { emcLoy(5); return { t: 'The water trucks reached Hollow Rock before the envoy left. Mother Isha poured a cup of it on the sand in front of him. He rode off.', k: 'good' }; }
      if (Math.random() < 0.5) { emcLoy(3); return { t: 'Mother Isha sent him away with nothing. Kaddo says the Varr have short memories and the Tesh have long ones.', k: 'good' }; }
      emcLoy(-10); return { t: 'Some families listened. A few tents were struck at Hollow Rock last night and moved east, toward Sand Gate.', k: 'bad' };
    } },
  { id: 'ds_pumps', title: 'Sand in the well pumps', w: 2, ok: () => emcOk() && dsRB('well') >= 1,
    run() { return { t: 'A night wind filled Redwell\'s pump house with sand. The well pumps are seized, and the Tesh water carts are waiting at the gate.', k: 'warn',
      opts: [{ id: 'dig', label: 'Dig them out now', note: `−${money(10000)}` }, { id: 'wait', label: 'Wait for the wind to drop', note: 'Redwell runs dry for 2 nights, the Tesh go without' }], def: 'wait' }; },
    pick(o) {
      if (o === 'dig' && pay(10000)) return { t: 'Quell\'s crew dug all day in goggles and rags. The pumps were turning again by dark.', k: 'good' };
      dsD().flags.camp_dry = SAVE.day + 2; if (emcMet()) emcLoy(-4);
      return { t: 'The pump house stays buried until the wind drops. Redwell is on its own tanks for two nights, and the Tesh carts went home empty.', k: 'warn' };
    } },
  { id: 'ds_dispute', title: 'Water dispute at Isha\'s Well', w: 2, ok: () => emcOk() && dsVassal(),
    run() { return { t: 'The herders and the elders at Isha\'s Well are quarrelling over who draws first in the dry hours. Both sides have sent someone to ask what Redwell thinks.', k: '',
      opts: [{ id: 'elders', label: 'Side with the elders', note: 'Mother Isha is pleased' }, { id: 'herders', label: 'Side with the herders', note: `They pay in hides, +${money(10000)}` }, { id: 'none', label: 'Stay out of it', note: 'Nobody is happy' }], def: 'none' }; },
    pick(o) {
      if (o === 'elders') { emcLoy(4); return { t: 'Mother Isha thanked Marta Quell over the radio, which she has never done before.', k: 'good' }; }
      if (o === 'herders') { emcLoy(-2); SAVE.credits += 10000; emcRec().gifts += 10000; return { t: 'The herders sent hides to the gate. The elders sent nothing, and remembered.', k: '' }; }
      emcLoy(-3); return { t: 'Redwell said nothing. The herders and the elders agree on one thing now: Redwell should have spoken.', k: 'warn' };
    } },
  { id: 'ds_scouts', title: 'Tesh youths want to scout', w: 2, ok: () => emcOk() && emcMet() && !dsD().flags.camp_scouts,
    run() { return { t: 'Four Tesh youths with slings are waiting at the gate. They want to walk ahead of our next desert job and prove themselves to Kaddo.', k: 'good',
      opts: [{ id: 'take', label: 'Take them along', note: `−${money(5000)} for water and kit; they join the next desert job` }, { id: 'home', label: 'Send them home with gifts', note: `−${money(3000)}, the Tesh like that` }], def: 'home' }; },
    pick(o) {
      if (o === 'take' && pay(5000)) { dsD().flags.camp_scouts = 1; return { t: 'Kit and water for four. They are sleeping by the pad tonight so nobody leaves without them.', k: 'good' }; }
      if (pay(3000)) { emcLoy(2); return { t: 'They went home with new knives and a story.', k: '' }; }
      return { t: 'They went home with nothing, and a story about that instead.', k: '' };
    } },
  { id: 'ds_amends', title: 'Make amends with the Tesh', w: 0, ok: () => false,
    run() {
      if (dsTesh().rel !== 'broken') return { t: 'Quiet at Hollow Rock. The water-sellers are back at the gate.', k: '' };
      const w2 = dsRB('well') >= 2, cost = w2 ? 20000 : 45000;
      return { t: w2 ? 'The Tesh have no water of their own this season. Redwell\'s water plant could fill their tanks for a month. Marta Quell thinks it is the way back into the oath.' : 'The Tesh have not come to the gate since the oath was broken. Marta Quell says water, salt and an apology in person might bring them back.', k: 'warn', data: { cost },
        opts: [{ id: 'amends', label: w2 ? 'Send water from the plant' : 'Send water, salt and gifts', note: `−${money(cost)}` }, { id: 'leave', label: 'Leave them be', note: 'Ask again in two days' }], def: 'leave' };
    },
    pick(o, d) {
      const t = dsTesh(); if (t.rel !== 'broken') return { t: 'Nothing needed doing.', k: '' };
      if (o === 'amends' && pay(d.cost)) {
        const sworn = dsDone('d_oath'); t.rel = sworn ? 'vassal' : 'friends'; t.aux = sworn ? Math.max(2, dsDone('d_hold') ? 3 : 2) : 1; t.loyalty = 40; t.tributeDay = SAVE.day;
        return { t: sworn ? 'Mother Isha took the water and swore again at the well, with Kaddo beside her. The oath stands. Tribute starts tomorrow.' : 'Mother Isha took the water. The Tesh will trade with Redwell again.', k: 'good' };
      }
      if (o === 'amends') return { t: 'We could not cover it. Nothing went to Hollow Rock.', k: 'warn' };
      return { t: 'Nothing went to Hollow Rock.', k: '' };
    } },
);
// ---------- selling emberite, the Records ----------
const _emcSell = sellRes;
sellRes = function (r) { const v = _emcSell(r); if (r === 'ember' && v && SAVE.desert) emcRec().sold += v; return v; };
const _emcRecPage = recPage;
recPage = function (S) {
  let h = _emcRecPage(S);
  try {
    if (!SAVE.desert || dsStage() < 1) return h;
    const R = emcRec(), t = dsTesh();
    if (recTab === 'kills') { const rows = Object.keys(EMC_VARR).map(k => R.kv[k] ? recRow(EMC_VARR[k], recNum(R.kv[k])) : '').join(''); h += `<h3>The Ember Sea</h3>${rows ? rows + recRow('In the desert in all', recNum(recSum(R.kv)), 'tot') : '<p class="rec-none">None on record yet.</p>'}<p class="rec-note">Already counted above. This is the desert's share, by kind.</p>`; }
    else if (recTab === 'fallen') h += R.tf.length ? `<h3>The Tesh who fell beside us</h3><p class="rec-note">${R.tf.length} name${R.tf.length === 1 ? '' : 's'}. Most recent first.</p><ol class="rec-roll">${R.tf.slice().reverse().map(f => `<li><b>${f.n}</b><span>${f.sq}</span><small>${f.m} · Day ${f.d}</small></li>`).join('')}</ol>` : '';
    else if (recTab === 'money') h += `<h3>The Ember Sea</h3>${recRow('Emberite dug at Kiln Flats', qty('ember', R.dug))}${recRow('Tesh tribute', qty('ember', R.tribute + R.giftT))}${recRow('Tesh gifts, sold on', money(R.gifts))}${recRow('Emberite sold', money(R.sold))}`;
    else if (recTab === 'overview') h += `${recRow('Ember Sea jobs won', recNum(Object.keys(dsD().done).filter(k => k !== 'd_test').length))}${recRow('The Tesh', TESH_REL[t.rel] + (emcMet() ? ` · loyalty ${t.loyalty}` : ''))}`;
  } catch (_) { /* the Records must open */ }
  return h;
};
// ---------- the Sites tab under the Ember sheet: Redwell, the Tesh, Kiln Flats and every known place ----------
function emPanel() {
  const D = dsD(), t = D.tesh, body = $('#hq-body');
  const cap = $('#hq-cap'); if (cap) cap.textContent = `Ember Sea · ${EM_PLACES.filter(p => emState(p).shown).length} places on the sheet`;
  let h = '<p class="tab-note">The Ember Sea, 640 km from Scrapline Main by dropship: dunes, red mesas and salt. Redwell holds the only deep water for a day\'s walk, and the Tesh know it.</p>';
  if (t.rel !== 'none') {
    const l = t.loyalty, chip = t.rel === 'vassal' || t.rel === 'friends' ? 'ally' : t.rel === 'broken' ? 'overrun' : 'unclaimed';
    const max = emcAuxMax(), av = emcAuxAvail();
    const body2 = t.rel === 'vassal' ? `Sworn to Redwell at Isha's Well. ${l >= 25 ? `They send ${qty('ember', 2 + (l >= 60 ? 1 : 0) + (l >= 85 ? 1 : 0))} as tribute every morning.` : 'No tribute while they are this angry.'}`
      : t.rel === 'friends' ? 'They trade water and news with Redwell, and one band of their warriors will walk with us.'
      : t.rel === 'broken' ? 'They have taken back the oath. No tribute, no warriors. Water and gifts might bring them back.'
      : 'We have met them. Kaddo watches our trucks from the dunes.';
    h += `<article class="site" id="em-tesh"><div class="site-top"><h3>The Tesh</h3><span><span class="chip ${chip}">${TESH_REL[t.rel]}</span></span></div><p>${body2}</p>`;
    if (t.rel === 'vassal' || t.rel === 'friends') h += `<div class="em-loy${l < 25 ? ' low' : ''}"><i style="width:${l}%"></i></div><p class="em-sm">Loyalty ${l} of 100: ${emcLoyText(l)}. ${dsRB('well') >= 2 ? 'Redwell\'s water plant keeps them sweet.' : dsRB('well') >= 1 ? 'Redwell\'s well keeps them steady. A water plant would win them over.' : t.rel === 'vassal' ? 'Tribute with no water coming back wears them down. Build Redwell\'s well.' : ''}</p><p class="em-sm">Auxiliaries: ${max ? `${av} of ${max} band${max > 1 ? 's' : ''} ready today` : 'none'}${t.lost ? ` · ${t.lost} Tesh have fallen beside us` : ''}.</p>`;
    h += '</article>';
  }
  const chipOf = { ours: 'owned', ally: 'ally', cold: 'unclaimed', enemy: 'overrun', damaged: 'damaged', cleared: 'unclaimed', known: 'unclaimed' };
  const word = { ours: 'ours', ally: 'allies', cold: 'cold', enemy: 'hostile', damaged: 'damaged', cleared: 'cleared', known: 'surveyed' };
  for (const p of EM_PLACES) {
    const e = emState(p); if (!e.shown) continue;
    const nm = p.id === 'rw' && !dsFounded() ? 'Old well station' : p.name;
    let extra = '';
    if (p.id === 'kf' && D.claim) { const dmg = D.claim === 2, n = dmg ? Math.round(EMC_KILN / 2) : EMC_KILN; extra = `<p>${resDot('ember')}${qty('ember', n)} a night, about ${money(n * priceOf('ember'))} at today's price.</p>${dmg ? `<div class="up-row"><div><h4>Repair the vent heads</h4><p>Back to full output tomorrow night.</p></div>${buyBtn('data-emfix="1"', EMC_FIX)}</div>` : ''}`; }
    h += `<article class="site em-pl" id="em-${p.id}"><div class="site-top"><h3>${nm}</h3><span><span class="chip ${chipOf[e.st] || 'unclaimed'}">${word[e.st] || ''}</span>${e.threat ? ' <span class="chip attack">threat</span>' : ''}</span></div><p>${e.note}</p>${extra}${e.job ? `<p class="em-sm">On the board: <b>${contractInfo(e.job).title}</b>.</p>` : ''}</article>`;
  }
  body.innerHTML = h;
}
const _emcRender0 = renderHQ;
renderHQ = function () {
  const r = _emcRender0.apply(this, arguments);
  try { if (SAVE && SAVE.desert && hqTab === 'sites') { if (EMB.on && dsStage() < 1) emSheet(false, true); emToggleSync(); if (EMB.on) emPanel(); } } catch (err) { console.warn('ember sheet', err); }
  return r;
};
document.addEventListener('click', e => {
  const b = e.target.closest('#hq-body button[data-emfix]'); if (!b || b.disabled || !SAVE || !SAVE.desert || dsD().claim !== 2) return;
  if (!pay(EMC_FIX)) return;
  dsD().claim = 1; sfx('ui'); writeSave(); renderHQ(); drawHQView();
});
// ---------- styles for the sheet toggle, the note and the Tesh card ----------
(() => {
  const st = document.createElement('style');
  st.textContent = `.em-tog{position:absolute;left:8px;top:8px;display:flex;border:1px solid rgba(220,204,170,.35);border-radius:5px;overflow:hidden;background:rgba(8,11,10,.86)}
.em-tog button{height:30px;padding:0 10px;border:0;background:transparent;color:var(--dim);font:700 11.5px/1 var(--f-ui);letter-spacing:.06em;text-transform:uppercase}
.em-tog button.on{background:var(--panel-hi);color:var(--bone);box-shadow:inset 0 -2px 0 var(--hazard)}
.em-tog button[data-em=e].on{box-shadow:inset 0 -2px 0 #c8553a}
.em-note{position:absolute;left:8px;top:46px;max-width:min(280px,calc(100% - 64px));padding:9px 11px;border:1px solid rgba(220,204,170,.35);border-radius:6px;background:rgba(14,10,7,.92);color:var(--bone);font:500 13px/1.38 var(--f-ui);box-shadow:0 6px 18px rgba(0,0,0,.4)}
.em-note b{display:block;font:700 15px/1.1 var(--f-ui);letter-spacing:.04em;text-transform:uppercase}
.em-note .st{display:block;margin:3px 0 6px;font:600 10px/1.3 var(--f-mono);letter-spacing:.06em;text-transform:uppercase;color:#d9a272}
.em-note p{margin:0}
.chip.ally{color:#a9b4ea;border-color:rgba(143,158,224,.55)}
.em-loy{height:6px;border-radius:3px;background:rgba(220,204,170,.14);overflow:hidden;margin:8px 0 4px}
.em-loy i{display:block;height:100%;background:#8f9ee0}
.em-loy.low i{background:var(--danger)}
.em-sm{margin:4px 0 0;font-size:13.5px;color:var(--dim)}
.em-sm b{color:var(--bone);font-weight:600}`;
  document.head.appendChild(st);
})();
