// ================= Scraplines: the edition without the darker jobs (V32pg) =================
// Same game as Scrapline 2.0 with the darker jobs taken out (see docs/AUDIT.md). The Oskai who work the claimed sites
// are hired crews paid in wages, rice and tools; they live in their own villages beside the sites, can walk off the job
// and go on strike. The Research Division's two jobs and the shrine robbery are gone; Old Hollowtusk is moved, not shot.
// Text changes ride edits32pg.py; this file holds what is easier as code.

// ---------- the crews' villages: an open split-rail fence instead of the wire round a pen ----------
// (the original build drew posts and three strands of wire; here: posts, one rail, and gaps where paths run through)
function pgRail(g, ax, ay, bx, by, salt) {
  const L = hyp(bx - ax, by - ay), a = Math.atan2(by - ay, bx - ax);
  g.save(); g.translate(ax, ay); g.rotate(a);
  for (let k = 0; k <= L; k += 26) {
    const open = ((k / 26 | 0) + (salt | 0)) % 5 === 3;
    g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(k + 1, 1, 3, 3);
    g.fillStyle = '#5a4630'; g.fillRect(k - 1.4, -1.4, 2.8, 2.8);
    if (!open && k + 26 <= L + 2) { g.strokeStyle = 'rgba(120,94,62,.75)'; g.lineWidth = 1.1; g.beginPath(); g.moveTo(k + 1.4, 0); g.lineTo(Math.min(L, k + 24.6), 0); g.stroke(); }
  }
  g.restore();
}
paintWirePen = function (g, pts, gateI) {
  const n = pts.length;
  for (let i = 0; i < n; i++) { if (i === gateI) continue; const [ax, ay] = pts[i], [bx, by] = pts[(i + 1) % n]; pgRail(g, ax, ay, bx, by, i); }
  if (gateI !== undefined) { const [ax, ay] = pts[gateI], [bx, by] = pts[(gateI + 1) % n]; g.fillStyle = '#5a4630'; g.fillRect(ax - 2.5, ay - 2.5, 5, 5); g.fillRect(bx - 2.5, by - 2.5, 5, 5); }
};
// Glassfall's and Kethra's crew villages had their own wire painters
gflPen = function (g, pts, gates) {
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    const [ax, ay] = pts[i], [bx, by] = pts[(i + 1) % n];
    if (gates.includes(i)) { g.fillStyle = '#5a4630'; g.fillRect(ax - 2.5, ay - 2.5, 5, 5); g.fillRect(bx - 2.5, by - 2.5, 5, 5); continue; }
    pgRail(g, ax, ay, bx, by, i);
  }
};
oclWire = function (g, ax, ay, bx, by) { pgRail(g, ax, ay, bx, by, (ax + by) | 0); };

// ---------- crew events (V28's labour-camp events, rewritten: the Oskai crews are hired hands) ----------
DAY_EVENTS.push(
  { id: 'escape', title: 'Crew walked off', w: 3, ok: () => campOwned().length > 0,
    run() { const s = pick(campOwned());
      return { t: `Eleven of the Oskai crew at ${s.name} packed up in last night's rain and went home to their village. They left word with the foreman: the work is too hard for the pay.`, k: 'warn', data: { s: s.id },
        opts: [{ id: 'track', label: 'Send the foreman with a pay rise', note: `−${money(6000)}` }, { id: 'let', label: 'Let them go', note: `${s.name} short-handed for 3 nights` }], def: 'let' }; },
    pick(o, d) { const s = siteDef(d.s);
      if (o === 'track' && pay(6000)) {
        if (Math.random() < 0.6) { campSet(s.id, 0.85, 1); return { t: `The foreman caught up with them at the river with the pay rise. Eight came back by noon. ${s.name} is short-handed tonight, and back to strength tomorrow.`, k: 'good' }; }
        campSet(s.id, 0.75, 3); return { t: `They thanked the foreman and kept walking. ${s.name} is short-handed for a few nights while we hire more hands.`, k: 'warn' };
      }
      campSet(s.id, 0.75, 3); return { t: `Nobody went after them. ${s.name} is short-handed for a few nights while we hire more hands.`, k: 'warn' };
    } },
  { id: 'sitdown', title: 'Strike at the site', w: 2, ok: () => campOwned().length > 0 && SAVE.day >= 5,
    run() { const s = pick(campOwned());
      return { t: `The Oskai crew at ${s.name} put down their tools at the morning roll. Their elders want more rice in the pay, and the sick sent home on full pay.`, k: 'warn', data: { s: s.id },
        opts: [{ id: 'feed', label: 'Meet their terms', note: `−${money(10000)}` }, { id: 'break', label: 'Fly in hands from the other sites', note: 'Every crew hears about it' }, { id: 'wait', label: 'Talk it over tomorrow', note: `${s.name} idle tonight` }], def: 'wait' }; },
    pick(o, d) { const s = siteDef(d.s);
      if (o === 'feed' && pay(10000)) return { t: `Rice and quinine went up on the supply truck and the elders shook on it. ${s.name} was working again by noon.`, k: 'good' };
      if (o === 'break') { for (const c of campOwned()) campSet(c.id, 0.9, 2); return { t: `Hands from the other sites covered the shift at ${s.name}, and every crew had heard about it by nightfall. They are slow everywhere for a couple of nights.`, k: 'warn' }; }
      campSet(s.id, 0, 1); return { t: `The crew at ${s.name} sat out the day, and the site put out nothing tonight.`, k: 'bad' };
    } },
  { id: 'penfever', title: 'Fever in the crew village', w: 2, ok: () => campOwned().length > 0,
    run() { const s = pick(campOwned()), c = B_('med') ? 5000 : 9000;
      return { t: `A fever is going through the crew village at ${s.name}. Half the crew could not get up for the morning roll.`, k: 'warn', data: { s: s.id, c },
        opts: [{ id: 'medic', label: 'Send a medic and quinine', note: `−${money(c)}` }, { id: 'close', label: 'Send the sick home to rest', note: `${s.name} at half for 3 nights` }], def: 'close' }; },
    pick(o, d) { const s = siteDef(d.s);
      if (o === 'medic' && pay(d.c)) { campSet(s.id, 0.8, 1); return { t: `The medic set up in the longhouse with a crate of quinine. Most of the crew will be back at work tomorrow.`, k: 'good' }; }
      campSet(s.id, 0.5, 3); return { t: `The sick went home to their families to rest. ${s.name} runs on half a crew for a few nights.`, k: 'warn' };
    } },
);

// ---------- Old Hollowtusk is moved by the Colonial wardens, not shot for its tusks ----------
SPEAKERS.WARDEN = { tag: 'WARDEN', c: '#b8c48e' };

// ---------- saves: a code or an old save from the original edition is cleaned on load ----------
// (every load path runs desertFill(): loadSave, a new save, useSave for codes and imports)
const PG_GONE = { cull: 1, captives: 1, relics: 1 };
const _pgDesertFill = desertFill;
desertFill = function () {
  _pgDesertFill();
  if (!SAVE) return;
  let dirty = false;
  if (Array.isArray(SAVE.contracts)) { const n = SAVE.contracts.length; SAVE.contracts = SAVE.contracts.filter(c => !(c && PG_GONE[c.kind])); dirty = SAVE.contracts.length !== n; }
  if (SAVE.stats && SAVE.stats.taken) { delete SAVE.stats.taken; dirty = true; }
  if (dirty) writeSave();
};
