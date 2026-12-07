// ================= V23: settings and save backup =================
// A Settings sheet opened from the base screen header (#hq-settings). The settings are this device's own: they live in
// localStorage under SET_KEY, apart from the save, and fall back to the defaults when storage is empty or blocked.
//   sound / vol   the existing sound switch (the pause menu's "Sound: on/off" stays in step) and a master volume
//   radio         how long radio lines stay up and how fast the next one follows (radioMul, used in pumpRadio)
//   text          Normal / Large / Larger: CSS zoom on the text panels (base screen, sheets, radio, HUD), --tz
//   perf          phone mode: fewer and shorter-lived corpses, thinner smoke, sparks and casings, a lower fx cap,
//                 a slower minimap and a 1.5x resolution cap (perfOn, used in fx/updFx/resize/frame). On by default
//                 when the device looks like a phone.
// Save backup: the save as a code (SCRAP1[z].<fnv32 of the JSON>.<base64url of the JSON, deflated when the browser
// can>), copied to the clipboard or shown to select by hand, and a paste box that checks the code, shows what is in it
// and replaces the save only after a second tap.
const SET_KEY = 'scrapline-settings';
function looksLikePhone() { try { return matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) <= 820; } catch (_) { return false; } }
const SET_DEF = () => ({ sound: true, vol: 100, mus: 35, amb: 40, radio: 'normal', text: 'normal', perf: looksLikePhone() });   // V29: music and ambience
let SET = SET_DEF();
try { const s = JSON.parse(localStorage.getItem(SET_KEY) || 'null'); if (s && typeof s === 'object') SET = Object.assign(SET_DEF(), s); } catch (_) {}
function saveSet() { try { localStorage.setItem(SET_KEY, JSON.stringify(SET)); } catch (_) {} }
const setVol = () => clamp((+SET.vol || 0) / 100, 0, 1);
const RADIO_MUL = { slow: 1.45, normal: 1, fast: 0.65 };
const radioMul = () => RADIO_MUL[SET.radio] || 1;
const perfOn = () => !!SET.perf;
const TEXT_Z = { normal: 1, large: 1.12, larger: 1.25 };
function applySettings(first) {
  sound = SET.sound !== false;
  if (master) master.gain.value = 0.5 * setVol();
  const r = document.documentElement; r.style.setProperty('--tz', TEXT_Z[SET.text] || 1); r.dataset.textSize = SET.text;
  if (!first) { resize(); if (G) { measure(); clampCam(); } }
}
setTimeout(() => applySettings(true), 0);   // after the whole script has run (the audio and HUD code are further down)
// the pause menu's sound switch flips `sound` directly: keep the setting in step with it
document.addEventListener('click', e => { if (e.target.closest && e.target.closest('[data-act="sound"]')) setTimeout(() => { if (SET.sound !== sound) { SET.sound = sound; saveSet(); } }, 0); }, true);
// ---------- phone mode: what the effects funnel keeps ----------
const PERF_KEEP = { smoke: 0.4, spark: 0.45, puff: 0.5, casing: 0.25 };
function perfKeep(o) {
  if (o.type === 'corpse') { o.life = Math.min(o.life || 40, 16); return true; }
  const k = PERF_KEEP[o.type]; return k === undefined || Math.random() < k;
}
// keep at most this many bodies on the ground; the oldest go first
function perfCorpses() {
  let n = 0; for (let i = G.fx.length - 1; i >= 0; i--) if (G.fx[i].type === 'corpse' && ++n > 45) G.fx[i].t = G.fx[i].life;
}
const fxSeen = f => f.x === undefined || (f.x > V.x0 - 60 - (f.r || 0) && f.x < V.x1 + 60 + (f.r || 0) && f.y > V.y0 - 60 - (f.r || 0) && f.y < V.y1 + 60 + (f.r || 0));
// ---------- the save as a code ----------
const CODE_TAG = 'SCRAP1';
function fnv32(s) { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(16).padStart(8, '0'); }
function b64uEnc(bytes) { let s = ''; for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
function b64uDec(t) { const s = atob(t.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((t.length + 3) % 4)); const out = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i); return out; }
async function zipBytes(bytes, inflate) {
  const st = new Blob([bytes]).stream().pipeThrough(inflate ? new DecompressionStream('deflate-raw') : new CompressionStream('deflate-raw'));
  return new Uint8Array(await new Response(st).arrayBuffer());
}
async function makeSaveCode() {
  const json = JSON.stringify(SAVE), raw = new TextEncoder().encode(json);
  if (window.CompressionStream) { try { return `${CODE_TAG}z.${fnv32(json)}.${b64uEnc(await zipBytes(raw, false))}`; } catch (_) {} }
  return `${CODE_TAG}.${fnv32(json)}.${b64uEnc(raw)}`;
}
// -> { save } or { err }
async function readSaveCode(code) {
  const t = String(code || '').replace(/\s+/g, '');
  const m = /^SCRAP1(z?)\.([0-9a-f]{8})\.([A-Za-z0-9_-]+)$/.exec(t);
  if (!m) return { err: t ? "That isn't a Scrapline save code. It should start with SCRAP1." : 'Paste a save code first.' };
  let json;
  try {
    let bytes = b64uDec(m[3]);
    if (m[1]) { if (!window.DecompressionStream) return { err: "This browser can't unpack compressed save codes. Try a newer browser." }; bytes = await zipBytes(bytes, true); }
    json = new TextDecoder().decode(bytes);
  } catch (_) { return { err: 'The code is damaged: part of it is missing or was changed. Copy it again in full.' }; }
  if (fnv32(json) !== m[2]) return { err: 'The code is damaged: part of it is missing or was changed. Copy it again in full.' };
  let s; try { s = JSON.parse(json); } catch (_) { return { err: "The code is damaged and can't be read." }; }
  if (!s || typeof s !== 'object') return { err: "The code is damaged and can't be read." };
  if (s.v !== newSave().v) return { err: `This save is from a different version of the game (save format ${s.v}, this game uses ${newSave().v}).` };
  const ok = typeof s.credits === 'number' && typeof s.day === 'number' && s.day >= 1 && typeof s.stage === 'number' && s.base && typeof s.base === 'object' && Array.isArray(s.squads) && s.sites && typeof s.sites === 'object';
  if (!ok) return { err: 'The code reads, but the save inside is incomplete.' };
  return { save: s };
}
function saveSummary(s) {
  const cmd = (s.base && s.base.cmd) || 0, sq = (s.squads || []).length + (s.garrison || []).length;
  return `Day ${s.day} · ${Math.round(Math.max(s.credits, s.unlimited && !window.__TEST ? SETTLE_FLOOR : -Infinity)).toLocaleString('en-US')} cr · ${sq} squad${sq === 1 ? '' : 's'} · command post level ${cmd}${s.stage < 2 ? ' · before the base was founded' : ''}`;
}
// replace the save with an imported one: through localStorage and loadSave() so every default is filled in exactly as
// on a normal start; if storage is blocked, merge it in memory the same way
function useSave(s) {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(s)); } catch (_) {}
  loadSave();
  if (SAVE.day !== s.day || SAVE.seq !== s.seq) {
    const d = newSave(); SAVE = Object.assign(d, s); SAVE.flags = SAVE.flags || {}; SAVE.base = Object.assign(d.base, s.base);
    SAVE.stock = Object.assign(newSave().stock, s.stock); SAVE.market = Object.assign(newMarket(), s.market);
    for (const x of SITES) if (!SAVE.sites[x.id]) SAVE.sites[x.id] = { status: 'unclaimed' };
    settleSave();
  }
  for (const k in previewCache) delete previewCache[k];
  hqTab = 'contracts';
}
// ---------- the sheet ----------
let setCode = null, setCodeT = null, setImport = null;
const seg = (key, opts) => `<div class="seg" role="group">${opts.map(([v, l]) => `<button data-set="${key}" data-v="${v}" class="${String(SET[key]) === String(v) ? 'on' : ''}">${l}</button>`).join('')}</div>`;
function settingsHtml() {
  return `<p class="eyebrow">Settings · this device</p>
    <h1>Settings</h1>
    <section class="set-grp"><h3>Sound</h3>
      <div class="set-row"><span>Sound</span>${seg('sound', [['true', 'On'], ['false', 'Off']])}</div>
      <label class="set-row set-vol"><span>Volume <b id="set-vol-v">${SET.vol}</b></span><input type="range" id="set-vol" min="0" max="100" step="5" value="${SET.vol}"></label>
      <label class="set-row set-vol"><span>Music <b id="set-mus-v">${SET.mus}</b></span><input type="range" id="set-mus" min="0" max="100" step="5" value="${SET.mus}"></label>
      <label class="set-row set-vol"><span>Ambience <b id="set-amb-v">${SET.amb}</b></span><input type="range" id="set-amb" min="0" max="100" step="5" value="${SET.amb}"></label>
    </section>
    <section class="set-grp"><h3>Radio</h3>
      <p class="set-note">How long radio lines stay on screen, and how quickly the next one follows.</p>
      ${seg('radio', [['slow', 'Slow'], ['normal', 'Normal'], ['fast', 'Fast']])}
    </section>
    <section class="set-grp"><h3>Text size</h3>
      ${seg('text', [['normal', 'Normal'], ['large', 'Large'], ['larger', 'Larger']])}
    </section>
    <section class="set-grp"><h3>Phone mode</h3>
      <p class="set-note">Fewer bodies left on the ground, less smoke and fewer sparks, and a lighter screen resolution. Turn it on if big fights stutter.${looksLikePhone() ? ' On by default on this device.' : ''}</p>
      ${seg('perf', [['false', 'Off'], ['true', 'On']])}
    </section>
    <section class="set-grp"><h3>Save backup</h3>
      <p class="set-note">Your progress lives in this browser. If its data is cleared, or you move to a new phone, the save is gone. A save code is your backup: copy it somewhere safe, and paste it back here to carry on.</p>
      <div class="set-btns"><button class="ghost" data-set="copy">Copy save code</button><button class="ghost" data-set="load">Load save code</button></div>
      <div id="set-io"></div>
    </section>
    <button class="deploy" data-set="close">Done</button>`;
}
function openSettings() {
  audioInit(); sfx('ui');
  showOverlay(settingsHtml()); ov.querySelector('.sheet').classList.add('set-sheet');
  setCode = null; setImport = null; const my = setCodeT = {};
  makeSaveCode().then(c => { if (setCodeT === my) setCode = c; }).catch(() => {});
}
function setIo(html) { const b = $('#set-io'); if (b) b.innerHTML = html; return b; }
function showCodeBox(code, msg) {
  const b = setIo(`<p class="set-msg">${msg}</p><textarea class="set-code" readonly rows="4" spellcheck="false"></textarea>`);
  const ta = b.querySelector('textarea'); ta.value = code; ta.focus(); ta.select();
}
// (document-level: the overlay element is defined further down the script)
const SET_SLIDE = { 'set-vol': 'vol', 'set-mus': 'mus', 'set-amb': 'amb' };   // V29: music and ambience sliders
document.addEventListener('input', e => {
  const k = SET_SLIDE[e.target.id]; if (!k) return;
  SET[k] = +e.target.value; const v = $('#' + e.target.id + '-v'); if (v) v.textContent = SET[k]; audioInit(); applySettings(true); saveSet();
});
document.addEventListener('change', e => { if (SET_SLIDE[e.target.id]) { audioInit(); sfx('ui'); } });
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-set]'); if (!b || !b.closest('#overlay')) return;
  const k = b.dataset.set;
  if (k === 'close') { ov.hidden = true; setCodeT = null; refreshViews(true); return; }
  if (k === 'copy') {
    const code = setCode;
    if (!code) { setIo('<p class="set-msg">Still packing the save. Tap again in a moment.</p>'); makeSaveCode().then(c => { setCode = c; }); return; }
    let shown = false; const fall = () => { if (!shown) { shown = true; showCodeBox(code, 'Copy did not work here. Select the code below and copy it by hand.'); } };
    try { const p = navigator.clipboard && navigator.clipboard.writeText(code); if (p && p.then) p.then(() => showCodeBox(code, `Copied (${code.length.toLocaleString('en-US')} characters). Keep it somewhere safe; it is also below.`), fall); else fall(); } catch (_) { fall(); }
    sfx('ui'); return;
  }
  if (k === 'load') {
    setImport = null;
    setIo(`<textarea class="set-code" id="set-paste" rows="4" spellcheck="false" placeholder="Paste a save code that starts with SCRAP1"></textarea><div class="set-btns"><button class="ghost" data-set="check">Check code</button></div><p class="set-msg" id="set-load-msg"></p>`);
    const ta = $('#set-paste'); if (ta) ta.focus(); return;
  }
  if (k === 'check') {
    const ta = $('#set-paste'), msg = $('#set-load-msg'); if (!ta || !msg) return;
    msg.textContent = 'Reading the code…'; msg.className = 'set-msg';
    readSaveCode(ta.value).then(r => {
      if (r.err) { setImport = null; msg.textContent = r.err; msg.className = 'set-msg bad'; sfx('ui'); return; }
      setImport = r.save;
      msg.innerHTML = `This code holds: <b>${saveSummary(r.save)}</b>. Loading it replaces the save in this browser (now ${saveSummary(SAVE)}).`;
      msg.className = 'set-msg ok';
      const row = document.createElement('div'); row.className = 'set-btns';
      row.innerHTML = '<button class="ghost armed" data-set="replace">Replace my save</button><button class="ghost" data-set="load">Cancel</button>';
      msg.after(row);
    });
    return;
  }
  if (k === 'replace') {
    if (!setImport) return;
    const s = setImport; setImport = null; useSave(s);
    ov.hidden = true; setCodeT = null; openHQ(); refreshViews(true); sfx('ui'); return;
  }
  if (b.dataset.v === undefined) return;
  const v = b.dataset.v, val = v === 'true' ? true : v === 'false' ? false : v;
  SET[k] = val; saveSet(); applySettings();
  for (const x of ov.querySelectorAll(`[data-set="${k}"]`)) x.classList.toggle('on', x === b);
  audioInit(); sfx('ui');
});
$('#hq-settings').addEventListener('click', () => openSettings());
