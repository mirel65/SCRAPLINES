# V29 audio: the context never stays dead (suspended, iOS 'interrupted', closed or a stuck clock), one master chain with
# a soft limiter, a cap on live voices, and the music and ambience buses (p29_audio.js) hung off the same chain.
E('''function audioInit() {
  if (AC) { if (AC.state === 'suspended') AC.resume(); return; }
  try { AC = new (window.AudioContext || window.webkitAudioContext)(); master = AC.createGain(); master.gain.value = 0.5 * setVol(); master.connect(AC.destination); NB = AC.createBuffer(1, AC.sampleRate, AC.sampleRate); const d = NB.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } catch (_) { AC = null; }
}''', '''// V29: any state but 'running' is resumed (iOS uses 'interrupted' after a call, the lock screen or another app), a
// closed context is replaced, and a context whose clock has stopped is rebuilt (auRebuild in p29_audio.js). Every
// sound goes through one chain: sfx -> master -> limiter -> speakers; music and ambience join at the limiter.
let LIM = null, VOICES = 0;
const VOICE_CAP = 64;
function audioInit() {
  if (AC && AC.state === 'closed') { AC = null; master = null; LIM = null; VOICES = 0; }
  if (AC) { if (AC.state !== 'running') { try { const p = AC.resume(); if (p && p.catch) p.catch(() => {}); } catch (_) {} } return; }
  try {
    AC = new (window.AudioContext || window.webkitAudioContext)(); VOICES = 0;
    LIM = AC.createDynamicsCompressor(); LIM.threshold.value = -10; LIM.knee.value = 6; LIM.ratio.value = 8; LIM.attack.value = 0.003; LIM.release.value = 0.2; LIM.connect(AC.destination);
    master = AC.createGain(); master.gain.value = sound ? 0.5 * setVol() : 0; master.connect(LIM);
    NB = AC.createBuffer(1, AC.sampleRate, AC.sampleRate); const d = NB.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    auAttach();
  } catch (_) { AC = null; master = null; LIM = null; }
}''')
# a cap on live voices: past it, new hits are dropped instead of piling up until the browser gives up on audio
E('''function noiseS(dur, type, freq, q, vol, delay = 0) {
  const t = AC.currentTime + delay, s = AC.createBufferSource();''', '''function noiseS(dur, type, freq, q, vol, delay = 0) {
  if (VOICES >= VOICE_CAP) return;
  const t = AC.currentTime + delay, s = AC.createBufferSource(); VOICES++; s.onended = () => { VOICES = Math.max(0, VOICES - 1); };''')
E('''function tone(type, f0, f1, dur, vol, delay = 0) {
  const t = AC.currentTime + delay, o = AC.createOscillator();''', '''function tone(type, f0, f1, dur, vol, delay = 0) {
  if (VOICES >= VOICE_CAP) return;
  const t = AC.currentTime + delay, o = AC.createOscillator(); VOICES++; o.onended = () => { VOICES = Math.max(0, VOICES - 1); };''')
# sfx: a context that is not running gets a nudge instead of silence forever
E('''  if (!AC || !sound || AC.state !== 'running') return;
  const now = AC.currentTime;''', '''  if (!AC || !sound) return;
  if (AC.state !== 'running') { audioInit(); return; }
  const now = AC.currentTime;''')
# the master volume follows the sound switch too (the pause menu flips `sound` directly)
E("  if (master) master.gain.value = 0.5 * setVol();\n", "  if (master) master.gain.value = sound ? 0.5 * setVol() : 0;\n  auApply();\n")
E("  else if (a === 'sound') { sound = !sound; b.textContent = `Sound: ${sound ? 'on' : 'off'}`; }", "  else if (a === 'sound') { sound = !sound; b.textContent = `Sound: ${sound ? 'on' : 'off'}`; if (master) master.gain.value = sound ? 0.5 * setVol() : 0; auApply(); }")
