// ================= V23: walker start-up sequences =================
// Every deploy opens in the cockpit: the walker has to be brought up before the mission clock starts. The user asked
// for "flips and switches, each system its own start sequence, with the Old Mule taking the longest and requiring
// certain buttons in a certain order". So:
//   Old Mule   eight steps in a set order, read off the motor pool's taped checklist: battery, both fuel pumps,
//              hydraulics, gyros, the ignition crank held until she catches, guns, drive. Any switch out of turn
//              stalls her: lamps die, switches drop, start again from the battery (after a stall the next switch glows).
//   Jackrabbit four rockers in the order printed on the panel strip; out of turn is a sequence fault and a reset.
//   Hussard    one START key; the Zender Foundries panel runs its own checks.
// While the panel is up G.state is 'startup', so the frame loop draws but never updates: no clock, no enemies, no
// radio. walkerStartup(go) hands back to the mission (go: banner, M.start) once the walker is up.
// Tests: window.__TEST skips it (the bots), unless window.__STARTUP is set. Every control is a button with
// data-su="<step>" inside #su; the ignition crank wants a press held for SU_CRANK seconds.
const SU_CRANK = 1.5;
const SU_SEQ = {
  mule: ['battery', 'pump1', 'pump2', 'hyd', 'gyro', 'ignition', 'guns', 'drive'],
  jackrabbit: ['master', 'fuel', 'start', 'weapons'],
  hussard: ['key'],
};
const SU_NAME = { battery: 'Battery', pump1: 'Fuel pump 1', pump2: 'Fuel pump 2', hyd: 'Hydraulics', gyro: 'Gyros', ignition: 'Ignition', guns: 'Guns arm', drive: 'Drive',
  master: 'Master', fuel: 'Fuel', start: 'Start', weapons: 'Weapons', key: 'Start' };
let SU = null;
function walkerStartup(go) {
  const m = G && G.mech;
  if (!m || m.absent || m.dead || !SU_SEQ[m.model] || (window.__TEST && !window.__STARTUP)) { go(); return; }
  G.state = 'startup';
  suOpen(m.model, () => { if (G && G.state === 'startup') G.state = 'play'; go(); });
}
// ---------- sound: built from the game's own synth pieces ----------
function suAudio() { try { audioInit(); } catch (_) { return false; } return !!(AC && sound && AC.state === 'running'); }
function suSnd(k) {
  if (!suAudio()) return;
  switch (k) {
    case 'flip': tone('square', 1900, 1300, 0.025, 0.05); noiseS(0.03, 'highpass', 4200, 1, 0.06); break;
    case 'rocker': tone('triangle', 900, 700, 0.04, 0.05); noiseS(0.025, 'highpass', 3000, 1, 0.05); break;
    case 'hum': tone('sine', 60, 60, 0.9, 0.05); tone('sine', 120, 120, 0.7, 0.02); break;
    case 'pump': noiseS(0.7, 'bandpass', 320, 3, 0.08); tone('sawtooth', 70, 90, 0.6, 0.02); break;
    case 'gyro': tone('sine', 220, 1100, 0.9, 0.05); tone('sine', 330, 1650, 0.9, 0.015); break;
    case 'catch': sfx('thud', 1.2); noiseS(1.4, 'lowpass', 160, 1, 0.3); tone('sawtooth', 46, 38, 1.3, 0.05); break;
    case 'stall': sfx('clank', 1.2); tone('sawtooth', 110, 34, 0.6, 0.07); noiseS(0.5, 'lowpass', 300, 0.8, 0.12); break;
    case 'fault': tone('square', 440, 440, 0.12, 0.04); tone('square', 330, 330, 0.18, 0.04, 0.14); break;
    case 'beep': tone('sine', 1320, 1320, 0.06, 0.04); break;
    case 'spool': tone('sawtooth', 90, 380, 0.9, 0.04); noiseS(0.9, 'bandpass', 900, 1, 0.05); break;
    case 'ready': tone('sine', 880, 880, 0.08, 0.04); tone('sine', 1320, 1320, 0.12, 0.04, 0.1); break;
  }
}
function suWhine() {
  if (!suAudio()) return null;
  const t = AC.currentTime, o = AC.createOscillator(), lp = AC.createBiquadFilter(), g = AC.createGain();
  o.type = 'sawtooth'; o.frequency.setValueAtTime(36, t); o.frequency.linearRampToValueAtTime(150, t + SU_CRANK);
  lp.type = 'lowpass'; lp.frequency.value = 520; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.07, t + 0.12);
  o.connect(lp); lp.connect(g); g.connect(master); o.start(t);
  return { stop() { const t2 = AC.currentTime; g.gain.cancelScheduledValues(t2); g.gain.setValueAtTime(Math.max(0.0002, g.gain.value), t2); g.gain.exponentialRampToValueAtTime(0.0008, t2 + 0.2); o.stop(t2 + 0.25); } };
}
// ---------- panel pieces ----------
// a round needle gauge: value 0..1 sweeps the needle from -130 to +130 degrees
function suGauge(id, label, red) {
  let ticks = '';
  for (let i = 0; i <= 10; i++) { const a = (-130 + i * 26) * Math.PI / 180, r0 = i % 5 ? 36 : 32, x0 = Math.sin(a) * r0, y0 = -Math.cos(a) * r0, x1 = Math.sin(a) * 41, y1 = -Math.cos(a) * 41; ticks += `<line x1="${x0.toFixed(1)}" y1="${y0.toFixed(1)}" x2="${x1.toFixed(1)}" y2="${y1.toFixed(1)}"${i >= (red ?? 11) ? ' class="r"' : ''}/>`; }
  return `<div class="su-gauge"><svg viewBox="-50 -50 100 100"><circle r="47" class="su-gbez"/><circle r="43" class="su-gface"/><g class="su-gtk">${ticks}</g><text y="21">${label}</text><g class="su-ndl" id="su-n-${id}"><line y1="7" y2="-36"/></g><circle r="5" class="su-hub"/></svg></div>`;
}
function suSetG(id, v, jitter) { const n = document.getElementById('su-n-' + id); if (!n) return; n.style.transform = `rotate(${-130 + 260 * clamp(v, 0, 1)}deg)`; n.classList.toggle('jit', !!jitter); }
const suLamp = (id, label) => `<i class="su-lamp" data-l="${id}"><b></b><span>${label}</span></i>`;
function suSetL(id, st) { const l = document.querySelector(`#su .su-lamp[data-l="${id}"]`); if (l) l.dataset.s = st || ''; }
const suToggle = (k, label) => `<button class="su-tg" data-su="${k}" aria-label="${label}"><span class="su-nut"><span class="su-bat"></span></span><span class="su-plate">${label}</span></button>`;
const suRocker = (k, label) => `<button class="su-rk" data-su="${k}" aria-label="${label}"><span class="su-rkb"><span class="su-rk0">O</span><span class="su-rk1">I</span></span><span class="su-plate">${label}</span></button>`;
function suPanel(model) {
  if (model === 'mule') return `
    <header class="su-head"><span>Old Mule</span><b>Cold start</b></header>
    <div class="su-row su-gs">${suGauge('volt', 'VOLTS')}${suGauge('fuel', 'FUEL')}${suGauge('hyd', 'HYD', 9)}${suGauge('rpm', 'RPM ×100', 8)}</div>
    <div class="su-row su-ls">${suLamp('batt', 'BATT')}${suLamp('fuel', 'FUEL')}${suLamp('hyd', 'HYD')}${suLamp('gyro', 'GYRO')}${suLamp('eng', 'ENG')}${suLamp('guns', 'GUNS')}${suLamp('drive', 'DRIVE')}</div>
    <div class="su-bank">${suToggle('hyd', 'Hydraulics')}${suToggle('battery', 'Battery')}${suToggle('guns', 'Guns arm')}${suToggle('pump2', 'Fuel pump 2')}${suToggle('gyro', 'Gyros')}${suToggle('pump1', 'Fuel pump 1')}${suToggle('drive', 'Drive')}<span class="su-gyrod" aria-hidden="true"></span></div>
    <div class="su-row su-bot">
      <div class="su-card" aria-label="Checklist"><b>MULE COLD START</b><em>in THIS order or she stalls!</em><ol><li>Battery</li><li>Fuel pump 1</li><li>Fuel pump 2</li><li>Hydraulics</li><li>Gyros</li><li>Ignition: HOLD till she catches</li><li>Guns arm</li><li>Drive</li></ol><small>the motor pool</small></div>
      <button class="su-crank" data-su="ignition" aria-label="Ignition, hold"><svg viewBox="-50 -50 100 100"><circle r="44" class="su-cr0"/><circle r="44" class="su-cr1" id="su-crank-ring"/></svg><span>Ignition<small>hold</small></span></button>
    </div>`;
  if (model === 'jackrabbit') return `
    <header class="su-head"><span>Jackrabbit</span><b>Quick start</b></header>
    <div class="su-lcd"><p id="su-lcd-t">STANDBY</p><div class="su-bars"><label>BUS<i><b id="su-b-bus"></b></i></label><label>FUEL<i><b id="su-b-fuel"></b></i></label><label>RPM<i><b id="su-b-rpm"></b></i></label></div></div>
    <p class="su-strip">START SEQ · 1 MASTER · 2 FUEL · 3 START · 4 WEAPONS</p>
    <div class="su-rocks">${suRocker('start', 'Start')}${suRocker('master', 'Master')}${suRocker('weapons', 'Weapons')}${suRocker('fuel', 'Fuel')}</div>
    <div class="su-row su-ls">${suLamp('bus', 'BUS')}${suLamp('fuel', 'FUEL')}${suLamp('eng', 'ENG')}${suLamp('wpn', 'WPN')}</div>`;
  return `
    <header class="su-head su-zf"><span>Zender Foundries</span><b>Hussard</b></header>
    <div class="su-glass"><ul id="su-checks">${['Power core', 'Gyro-stabilisers', 'Leg actuators', 'Autocannons L / R', 'Rocket pods', 'Fire control'].map(t => `<li><span>${t}</span><b>—</b></li>`).join('')}</ul><div class="su-prog"><b id="su-prog"></b></div></div>
    <button class="su-key" data-su="key" aria-label="Start"><span>START</span></button>`;
}
// ---------- running a start-up ----------
function suOpen(model, done) {
  const el = document.createElement('div'); el.id = 'su'; el.className = 'su su-' + model;
  el.innerHTML = `<div class="su-canopy" aria-hidden="true"></div><div class="su-panel">${suPanel(model)}<p class="su-msg" id="su-msg" aria-live="polite"></p></div>`;
  $('#app').appendChild(el);
  SU = { el, model, seq: SU_SEQ[model], step: 0, stalls: 0, busy: false, done, hold: null, whine: null };
  suMsg(model === 'mule' ? 'Cold metal. Follow the card.' : model === 'jackrabbit' ? 'Follow the strip.' : 'Press START.');
  if (model === 'mule') for (const g of ['volt', 'fuel', 'hyd', 'rpm']) suSetG(g, 0);
  if (model === 'jackrabbit') for (const l of ['bus', 'fuel', 'eng', 'wpn']) suSetL(l, '');
  el.addEventListener('pointerdown', suDown);
  el.addEventListener('click', e => { const b = e.target.closest('[data-su]'); if (b && b.dataset.su !== 'ignition' && e.detail === 0) suPress(b.dataset.su); });   // keyboard Enter / Space
  addEventListener('pointerup', suUp); addEventListener('pointercancel', suUp);
  requestAnimationFrame(() => el.classList.add('in'));
}
const suMsg = (t, cls) => { const m = $('#su-msg'); if (m) { m.textContent = t; m.className = 'su-msg' + (cls ? ' ' + cls : ''); } };
const suBtn = k => SU && SU.el.querySelector(`[data-su="${k}"]`);
function suHint() { if (!SU) return; SU.el.querySelectorAll('.hint').forEach(b => b.classList.remove('hint')); if (SU.stalls && SU.step < SU.seq.length) { const b = suBtn(SU.seq[SU.step]); if (b) b.classList.add('hint'); } }
function suDown(e) {
  const b = e.target.closest('[data-su]'); if (!b || !SU || SU.busy) return;
  e.preventDefault();
  if (b.dataset.su === 'ignition') { suCrankStart(); return; }
  suPress(b.dataset.su);
}
function suUp() { if (SU && SU.hold) suCrankStop(false); }
function suPress(k) {
  if (!SU || SU.busy) return;
  const want = SU.seq[SU.step];
  if (SU.el.querySelector(`[data-su="${k}"].on`)) { suSnd(SU.model === 'mule' ? 'flip' : 'rocker'); return; }   // already done: nothing happens
  if (k !== want) { suStall(k); return; }
  if (k === 'ignition') return;   // the crank only counts when held (suCrankStart)
  suStep(k);
}
// the ignition crank: hold it while the starter whines and the needle climbs; let go early and she does not catch
function suCrankStart() {
  if (!SU || SU.busy || SU.hold) return;
  if (SU.seq[SU.step] !== 'ignition') { suStall('ignition'); return; }
  const t0 = performance.now(); SU.hold = { t0, raf: 0 }; SU.whine = suWhine();
  const b = suBtn('ignition'); b.classList.add('held'); suMsg('Cranking…');
  const ring = document.getElementById('su-crank-ring'), C = 2 * Math.PI * 44;
  const tick = () => {
    if (!SU || !SU.hold) return;
    const f = Math.min(1, (performance.now() - t0) / 1000 / SU_CRANK);
    ring.style.strokeDasharray = `${C * f} ${C}`; suSetG('rpm', 0.55 * f + 0.04 * Math.sin(f * 40));
    if (f >= 1) { suCrankStop(true); return; }
    SU.hold.raf = requestAnimationFrame(tick);
  };
  tick();
}
function suCrankStop(caught) {
  if (!SU || !SU.hold) return;
  cancelAnimationFrame(SU.hold.raf); SU.hold = null; if (SU.whine) { SU.whine.stop(); SU.whine = null; }
  const b = suBtn('ignition'); b.classList.remove('held');
  const ring = document.getElementById('su-crank-ring'); if (ring) ring.style.strokeDasharray = `0 300`;
  if (caught) { suStep('ignition'); return; }
  suSetG('rpm', 0); suMsg('Not enough. Hold it till she catches.', 'warn');
}
function suStep(k) {
  const b = suBtn(k); if (b) b.classList.add('on');
  SU.step++; suHint();
  if (SU.model === 'mule') suMuleFx(k);
  else if (SU.model === 'jackrabbit') suJrFx(k);
  else suHussardRun();
  if (SU.step >= SU.seq.length && SU.model !== 'hussard') suFinish(SU.model === 'mule' ? 900 : 600);
}
function suMuleFx(k) {
  const p = SU.el.querySelector('.su-panel');
  switch (k) {
    case 'battery': suSnd('flip'); suSnd('hum'); p.classList.add('lit'); suSetG('volt', 0.72, true); for (const l of ['fuel', 'hyd', 'gyro', 'eng', 'guns', 'drive']) suSetL(l, 'red'); suSetL('batt', 'green'); suMsg('Battery. Lights on, nobody home.'); break;
    case 'pump1': suSnd('flip'); suSnd('pump'); suSetG('fuel', 0.42); suSetL('fuel', 'amber'); suMsg('Pump one ticking.'); break;
    case 'pump2': suSnd('flip'); suSnd('pump'); suSetG('fuel', 0.8); suSetL('fuel', 'green'); suMsg('Fuel pressure up.'); break;
    case 'hyd': suSnd('flip'); sfx('steam', 1.2); suSetG('hyd', 0.7); suSetL('hyd', 'green'); suMsg('Hydraulics. She hisses at you.'); break;
    case 'gyro': suSnd('flip'); suSnd('gyro'); SU.el.querySelector('.su-gyrod').classList.add('spin'); suSetL('gyro', 'green'); suMsg('Gyros spinning up. Now the crank.'); break;
    case 'ignition': suSnd('catch'); p.classList.add('shake'); setTimeout(() => p.classList.remove('shake'), 500); suSetG('rpm', 0.34, true); suSetG('volt', 0.82, true); suSetL('eng', 'green'); suMsg('She caught! Rough, but running.', 'ok'); break;
    case 'guns': suSnd('flip'); sfx('clank', 1); suSetL('guns', 'green'); suMsg('Guns hot.'); break;
    case 'drive': suSnd('flip'); sfx('thud', 0.8); suSetL('drive', 'green'); suMsg("She's up. Grumbling, but up.", 'ok'); break;
  }
}
function suJrFx(k) {
  const t = $('#su-lcd-t'), bar = (id, v) => { const e = document.getElementById('su-b-' + id); if (e) e.style.width = Math.round(v * 100) + '%'; };
  suSnd('rocker');
  switch (k) {
    case 'master': SU.el.querySelector('.su-panel').classList.add('lit'); bar('bus', 0.9); suSetL('bus', 'green'); t.textContent = 'BUS 28.4 V'; suSnd('beep'); suMsg('Master on.'); break;
    case 'fuel': bar('fuel', 0.85); suSetL('fuel', 'green'); t.textContent = 'FUEL PRESS OK'; suMsg('Fuel on. Start her.'); break;
    case 'start': suSnd('spool'); t.textContent = 'SPOOLING…'; suMsg('Spooling…'); SU.busy = true; let f = 0; const iv = setInterval(() => { f += 0.1; bar('rpm', Math.min(0.62, f)); if (f >= 0.8) { clearInterval(iv); if (!SU) return; SU.busy = false; suSetL('eng', 'green'); t.textContent = 'ENGINE RUN'; suMsg('Running. Weapons.'); } }, 70); break;
    case 'weapons': suSetL('wpn', 'green'); t.textContent = 'WEAPONS LIVE'; suSnd('ready'); suMsg('Spooled and hot.', 'ok'); break;
  }
}
// the Hussard checks itself: six lines tick to OK over about two seconds
function suHussardRun() {
  SU.busy = true; suSnd('spool'); SU.el.querySelector('.su-panel').classList.add('lit'); suMsg('Running self-checks…');
  const items = [...SU.el.querySelectorAll('#su-checks li')], prog = $('#su-prog');
  items.forEach((li, i) => setTimeout(() => { if (!SU) return; li.classList.add('ok'); li.querySelector('b').textContent = 'OK'; prog.style.width = Math.round((i + 1) / items.length * 100) + '%'; suSnd('beep'); }, 260 + i * 300));
  setTimeout(() => { if (!SU) return; suSnd('ready'); suMsg('All systems nominal.', 'ok'); suFinish(500); }, 260 + items.length * 300 + 120);
}
function suStall(k) {
  const S0 = SU; S0.stalls++; S0.busy = true;
  const p = S0.el.querySelector('.su-panel');
  if (S0.model === 'mule') {
    const wrong = suBtn(k); if (wrong && k !== 'ignition') { wrong.classList.add('on'); setTimeout(() => wrong.classList.remove('on'), 160); }
    suSnd('stall'); p.classList.add('stall');
    suMsg(pick([`${SU_NAME[k]} before ${SU_NAME[S0.seq[S0.step]].toLowerCase()}? She stalled. Start again from the battery.`, 'She coughed and died. From the top: battery.', 'Wrong switch. Stalled. Back to the battery.']), 'bad');
  } else { suSnd('fault'); p.classList.add('stall'); suMsg('SEQUENCE FAULT · reset, then follow the strip.', 'bad'); }
  setTimeout(() => {
    if (SU !== S0) return;
    S0.el.querySelectorAll('[data-su].on').forEach(b => b.classList.remove('on'));
    p.classList.remove('stall', 'lit');
    if (S0.model === 'mule') { for (const g of ['volt', 'fuel', 'hyd', 'rpm']) suSetG(g, 0); for (const l of ['batt', 'fuel', 'hyd', 'gyro', 'eng', 'guns', 'drive']) suSetL(l, ''); S0.el.querySelector('.su-gyrod').classList.remove('spin'); }
    else { for (const l of ['bus', 'fuel', 'eng', 'wpn']) suSetL(l, ''); for (const id of ['bus', 'fuel', 'rpm']) { const e = document.getElementById('su-b-' + id); if (e) e.style.width = '0'; } $('#su-lcd-t').textContent = 'STANDBY'; }
    S0.step = 0; S0.busy = false; suHint();
  }, S0.model === 'mule' ? 950 : 600);
}
function suFinish(delay) {
  const S0 = SU; S0.busy = true;
  setTimeout(() => {
    if (SU !== S0) return;
    S0.el.classList.add('out');
    removeEventListener('pointerup', suUp); removeEventListener('pointercancel', suUp);
    setTimeout(() => { S0.el.remove(); if (SU === S0) SU = null; S0.done(); }, 480);
  }, delay);
}
