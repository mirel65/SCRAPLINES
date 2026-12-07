// ================= V30: the save on the player's claude.ai account =================
// The browser's storage can be wiped (iOS clears it, the app's web view may not keep it), so every save is also kept in
// the artifact's own database, in the player's private subtree data/users/<id>/scrapline (nobody else, the owner
// included, can read it). On load the account copy wins unless this browser holds a newer one; every writeSave() is
// mirrored up a moment later (one write at a time, only when it changed), and flushed when the page is hidden.
// Without an account (signed out, or a view that can't run the database) the game keeps working on browser storage.
const CLOUD = { ref: null, last: '', busy: false, again: false, timer: 0, on: false };
let CLOUD_LOCAL0 = false;   // was there a save in this browser before the game started?
try { CLOUD_LOCAL0 = !!localStorage.getItem(SAVE_KEY); } catch (_) {}
const cloudWrite0 = writeSave;
writeSave = function () { if (SAVE) SAVE.savedAt = Date.now(); cloudWrite0(); cloudQueue(); };
function cloudQueue() { if (!CLOUD.ref) return; clearTimeout(CLOUD.timer); CLOUD.timer = setTimeout(cloudPush, 1500); }
async function cloudPush() {
  if (!CLOUD.ref || !SAVE) return;
  clearTimeout(CLOUD.timer);
  if (CLOUD.busy) { CLOUD.again = true; return; }
  const json = JSON.stringify(SAVE); if (json === CLOUD.last) return;
  CLOUD.busy = true;
  try { await CLOUD.ref.set({ v: SAVE.v, savedAt: SAVE.savedAt || Date.now(), day: SAVE.day, json }); CLOUD.last = json; }
  catch (e) { if (e && (e.code === 'revoked' || e.code === 'invalid_argument' || e.code === 'not_granted')) { CLOUD.ref = null; cloudFoot(); } }
  CLOUD.busy = false;
  if (CLOUD.again) { CLOUD.again = false; cloudPush(); }
}
function cloudFoot() {
  CLOUD.on = !!CLOUD.ref;
  const f = document.querySelector('.hq-foot span'); if (!f) return;
  const ver = (f.innerHTML.split('<br>')[0] || '').trim();
  f.innerHTML = `${ver}<br>${CLOUD.on ? 'Progress saves to your Claude account.' : 'Progress saves in this browser.'}`;
}
function cloudToast(txt) {
  const d = document.createElement('div'); d.className = 'cloud-toast'; d.textContent = txt; document.body.appendChild(d);
  setTimeout(() => { d.classList.add('out'); setTimeout(() => d.remove(), 600); }, 3600);
}
addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') cloudPush(); });
addEventListener('pagehide', () => cloudPush());
(async () => {
  if (!window.claude || typeof window.claude.use !== 'function') return;
  try {
    const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]);
    if (!db || !user) return;
    const id = await user.id(); if (!id) return;
    const ref = db.doc('data/users/' + id + '/scrapline');
    let snap = null;
    try { snap = await ref.get(); } catch (e) { if (e && e.code === 'unavailable') { await new Promise(r => setTimeout(r, 800 + Math.random() * 800)); snap = await ref.get(); } else throw e; }
    const remote = snap && snap.exists ? snap.data() : null;
    let rs = null; if (remote && typeof remote.json === 'string') { try { rs = JSON.parse(remote.json); } catch (_) {} }
    const atHQ = !$('#hq').hidden, wins = !!rs && rs.v === newSave().v && (!CLOUD_LOCAL0 || (rs.savedAt || 0) > ((SAVE && SAVE.savedAt) || 0));
    // mid-mission when the account answered: leave both copies alone this visit (the next load sorts it out)
    if (wins && !atHQ) return;
    // the account's copy wins when this browser had nothing, or when it is newer
    if (wins) {
      useSave(rs); CLOUD.last = remote.json;
      const ov = $('#overlay'); if (ov) ov.hidden = true;
      openHQ(); refreshViews(true);
      cloudToast(`Save loaded from your Claude account: day ${SAVE.day}.`);
    }
    CLOUD.ref = ref; cloudFoot();
    cloudPush();   // first visit with a browser save, or a newer one here: send it up
  } catch (_) { CLOUD.ref = null; }
})();
