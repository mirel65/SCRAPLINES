// ================= V31: per-frame hooks and desert sounds =================
const _dsUpdate = update;
update = function (dt) {
  _dsUpdate(dt);
  if (!G || !G.ds) return;
  try {
    dsTickWeather(dt);
    dsTickMaws(dt);
    dsTickFires(dt);
    if ((G.ds.sightT = (G.ds.sightT || 0) - dt) <= 0) { G.ds.sightT = 0.5; dsTickSightings(); }
    if (M && M.desert && !G.ds.said.heat && G.state === 'play' && G.t > 9 && G.mech && !G.mech.absent && !G.mech.dead && dsHeatK() < 1) { G.ds.said.heat = 1; sayKey('heatTip', {}, 0); }
  } catch (err) { if (window.__TEST) throw err; }
};
// new sounds: the Deepmaw's rumble and roar, skitters, a pot breaking, the Varr war horn (their "drums")
const _dsSfx = sfx;
const DS_GAP = { rumble: 0.4, roar: 0.6, skitter: 0.3, crack: 0.08 };
sfx = function (name, v = 1, x, y) {
  if (name === 'drums' && M && M.desert) name = 'vhorn';
  if (name !== 'rumble' && name !== 'roar' && name !== 'skitter' && name !== 'crack' && name !== 'vhorn') { _dsSfx(name, v, x, y); return; }
  try {
    if (!AC || !sound) return;
    if (AC.state !== 'running') { audioInit(); return; }
    const now = AC.currentTime; if (now - (lastS[name] || 0) < (DS_GAP[name] || 0)) return; lastS[name] = now;
    if (x !== undefined) v *= clamp(1.15 - hyp(x - cam.x, y - cam.y) / 650, 0.06, 1);
    switch (name) {
      case 'rumble': noiseS(0.9, 'lowpass', 90, 0.8, 0.5 * v); tone('sine', 46, 32, 0.8, 0.3 * v); break;
      case 'roar': noiseS(1.1, 'bandpass', 260, 0.7, 0.45 * v); tone('sawtooth', 120, 48, 1.0, 0.14 * v); tone('sine', 70, 38, 1.1, 0.3 * v); break;
      case 'skitter': for (let i = 0; i < 4; i++) noiseS(0.03, 'highpass', 3500, 1, 0.12 * v, i * 0.05); break;
      case 'crack': noiseS(0.12, 'highpass', 1800, 0.8, 0.3 * v); noiseS(0.5, 'bandpass', 600, 0.6, 0.18 * v, 0.03); break;
      case 'vhorn': tone('sawtooth', 98, 92, 1.6, 0.12 * v); tone('sawtooth', 147, 140, 1.4, 0.07 * v, 0.1); noiseS(1.2, 'bandpass', 400, 1.4, 0.05 * v); break;
    }
  } catch (_) {}
};
// the Redwell view (or anything else on the base screen) can ask for the desert theme: dsMusicView(true / false)
let DS_VIEW = false;
function dsMusicView(on) { DS_VIEW = !!on; }
