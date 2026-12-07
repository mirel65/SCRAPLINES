// ================= V29: soundtrack, ambience, and audio that comes back =================
// Everything here is synthesised with Web Audio at run time: no audio files. One scheduler tick (AU_TICK ms) does it
// all: keeps the context alive, picks the music theme and the ambience mix for the screen, and schedules notes and
// jungle/base/cave sounds a little ahead of the audio clock. The engine's audioInit (audio section, edited in
// edits29_audio.py) builds sfx -> master -> limiter; auAttach() hangs the music and ambience buses on the limiter.
//   themes   hq (base screen: plucks over a pad, D dorian), walk (base or site walk: warmer, F major, slower),
//            jungle (missions: drone, hand drums, marimba; busier as attackers close in), assault (a big fight:
//            bass ostinato, kick and snare). Themes crossfade over ~3 s; music ducks under radio and explosions.
//   ambience jungle (wind, insect swells, birds, frogs, crickets), base (generator hum, machinery, clanks, radio
//            murmur), cave (room tone, drips), mixed by where the camera is.
//   settings SET.mus / SET.amb (0-100, Settings sheet), under the master volume and the sound switch. With music at 0
//            nothing is scheduled; with ambience at 0 the beds are stopped.
// Keeping it alive: any context that is not 'running' is resumed on the next tap or key, on pageshow/focus and when
// the page becomes visible; a closed context is replaced; a 'running' context whose clock has stopped (an iOS fault
// after interruptions) is rebuilt on the next tap.
const AU_TICK = 150, AU_AHEAD = 0.9;
const AU = { ch: null, themes: {}, cur: null, want: 'hq', tension: 0, heat: 0, calmT: 0, mix: { jungle: 0, base: 0, cave: 0, desert: 0 }, beds: null, bedsAc: null, lastT: -1, stuckN: 0, stuck: false, nextEv: {}, duckUntil: 0, sceneT: 0 };
const auMusVol = () => sound ? setVol() * Math.pow(clamp((+SET.mus || 0) / 100, 0, 1), 1.4) * 1.5 : 0;
const auAmbVol = () => sound ? setVol() * Math.pow(clamp((+SET.amb || 0) / 100, 0, 1), 1.4) * 1.5 : 0;
const mtof = n => 440 * Math.pow(2, (n - 69) / 12);
function auRng(seed) { let a = seed | 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function auNB(ac) { if (!ac._auNB) { const b = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; ac._auNB = b; } return ac._auNB; }

// ---------- voices (any context: the live one, or an OfflineAudioContext when rendering to WAV) ----------
function auEnv(ac, t, v, a, d) { const g = ac.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, v), t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); return g; }
function vPluck(ac, ch, t, f, v, dec = 1.5, bright = 2600) {
  const o = ac.createOscillator(), o2 = ac.createOscillator(), lp = ac.createBiquadFilter(), g2 = ac.createGain(), g = auEnv(ac, t, v, 0.005, dec);
  o.type = 'triangle'; o.frequency.value = f; o2.type = 'sine'; o2.frequency.value = f * 2.005; g2.gain.value = 0.3;
  lp.type = 'lowpass'; lp.frequency.setValueAtTime(bright, t); lp.frequency.exponentialRampToValueAtTime(Math.max(260, f * 1.4), t + dec * 0.5);
  o.connect(lp); o2.connect(g2); g2.connect(lp); lp.connect(g); g.connect(ch.out); if (ch.send) g.connect(ch.send);
  o.start(t); o2.start(t); o.stop(t + dec + 0.1); o2.stop(t + dec + 0.1);
}
function vMarimba(ac, ch, t, f, v) {
  const o = ac.createOscillator(), o2 = ac.createOscillator(), g = auEnv(ac, t, v, 0.003, 0.9), g2 = auEnv(ac, t, v * 0.35, 0.002, 0.12);
  o.type = 'sine'; o.frequency.value = f; o2.type = 'sine'; o2.frequency.value = f * 3.93;
  o.connect(g); o2.connect(g2); g.connect(ch.out); g2.connect(ch.out); if (ch.send) g.connect(ch.send);
  o.start(t); o2.start(t); o.stop(t + 1); o2.stop(t + 0.2);
}
function vPad(ac, ch, t, notes, dur, v, cut = 950) {
  const lp = ac.createBiquadFilter(), g = ac.createGain(), a = Math.min(1.4, dur * 0.35), r = 1.6;
  lp.type = 'lowpass'; lp.frequency.value = cut; lp.Q.value = 0.4;
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.setValueAtTime(v, t + dur); g.gain.linearRampToValueAtTime(0.0001, t + dur + r);
  for (const n of notes) for (const dt of [-5, 5]) { const o = ac.createOscillator(); o.type = 'triangle'; o.frequency.value = mtof(n); o.detune.value = dt; o.connect(lp); o.start(t); o.stop(t + dur + r + 0.1); }
  lp.connect(g); g.connect(ch.out); if (ch.send) g.connect(ch.send);
}
function vBass(ac, ch, t, f, dur, v) {
  const o = ac.createOscillator(), o2 = ac.createOscillator(), g = ac.createGain(), g2 = ac.createGain();
  o.type = 'sine'; o.frequency.value = f; o2.type = 'triangle'; o2.frequency.value = f; g2.gain.value = 0.35;
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.02); g.gain.exponentialRampToValueAtTime(v * 0.5, t + dur * 0.6); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); o2.connect(g2); g2.connect(g); g.connect(ch.out); o.start(t); o2.start(t); o.stop(t + dur + 0.05); o2.stop(t + dur + 0.05);
}
function vKick(ac, ch, t, v) {
  const o = ac.createOscillator(), g = auEnv(ac, t, v, 0.003, 0.32); o.type = 'sine';
  o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(44, t + 0.14); o.connect(g); g.connect(ch.out); o.start(t); o.stop(t + 0.4);
}
function vNoise(ac, ch, t, type, freq, q, v, dec, send) {
  const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = auEnv(ac, t, v, 0.002, dec);
  s.buffer = auNB(ac); f.type = type; f.frequency.value = freq; f.Q.value = q;
  s.connect(f); f.connect(g); g.connect(ch.out); if (send && ch.send) g.connect(ch.send); s.start(t, Math.random() * 1.5); s.stop(t + dec + 0.05);
}
function vTom(ac, ch, t, f, v) {
  const o = ac.createOscillator(), g = auEnv(ac, t, v, 0.004, 0.42); o.type = 'sine';
  o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 0.62, t + 0.3); o.connect(g); g.connect(ch.out); if (ch.send) g.connect(ch.send); o.start(t); o.stop(t + 0.5);
  vNoise(ac, ch, t, 'lowpass', 420, 0.7, v * 0.35, 0.08);
}
function vSnare(ac, ch, t, v) { vNoise(ac, ch, t, 'bandpass', 1900, 0.7, v, 0.16, true); const o = ac.createOscillator(), g = auEnv(ac, t, v * 0.5, 0.002, 0.08); o.type = 'triangle'; o.frequency.value = 185; o.connect(g); g.connect(ch.out); o.start(t); o.stop(t + 0.12); }
function vShaker(ac, ch, t, v) { vNoise(ac, ch, t, 'highpass', 6500, 0.8, v, 0.045); }
function vDrone(ac, ch, t, n, dur, v) {
  const g = ac.createGain(), lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 420;
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 2.5); g.gain.setValueAtTime(v, t + dur); g.gain.linearRampToValueAtTime(0.0001, t + dur + 2.5);
  for (const [k, w] of [[1, 'sine'], [1.5, 'sine'], [2.002, 'triangle']]) { const o = ac.createOscillator(); o.type = w; o.frequency.value = mtof(n) * k; o.connect(lp); o.start(t); o.stop(t + dur + 2.6); }
  lp.connect(g); g.connect(ch.out);
}

// V31: a breathy reed for the desert theme: sawtooth and triangle through soft filters, a slow vibrato and breath noise
function vReed(ac, ch, t, f, dur, v) {
  const o = ac.createOscillator(), o2 = ac.createOscillator(), bp = ac.createBiquadFilter(), lp = ac.createBiquadFilter(), g = ac.createGain(), vib = ac.createOscillator(), vg = ac.createGain();
  o.type = 'sawtooth'; o.frequency.value = f; o2.type = 'triangle'; o2.frequency.value = f * 1.001;
  vib.frequency.value = 4.6; vg.gain.setValueAtTime(0, t); vg.gain.linearRampToValueAtTime(f * 0.005, t + dur * 0.6); vib.connect(vg); vg.connect(o.frequency); vg.connect(o2.frequency);
  bp.type = 'bandpass'; bp.frequency.value = f * 2.2; bp.Q.value = 0.9; lp.type = 'lowpass'; lp.frequency.value = Math.min(3000, f * 4);
  const a = Math.min(0.35, dur * 0.3);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.setValueAtTime(v * 0.85, t + dur * 0.7); g.gain.linearRampToValueAtTime(0.0001, t + dur);
  o.connect(bp); o2.connect(lp); bp.connect(g); lp.connect(g); g.connect(ch.out); if (ch.send) g.connect(ch.send);
  const s = ac.createBufferSource(), nb = ac.createBiquadFilter(), ng = ac.createGain(); s.buffer = auNB(ac); nb.type = 'bandpass'; nb.frequency.value = Math.min(6000, f * 3); nb.Q.value = 2;
  ng.gain.setValueAtTime(0.0001, t); ng.gain.linearRampToValueAtTime(v * 0.35, t + a * 0.6); ng.gain.linearRampToValueAtTime(0.0001, t + dur); s.connect(nb); nb.connect(ng); ng.connect(ch.out);
  for (const x of [o, o2, vib]) { x.start(t); x.stop(t + dur + 0.1); } s.start(t, Math.random()); s.stop(t + dur + 0.1);
}

// ---------- harmony helpers ----------
const AU_Q = { m7: [0, 3, 7, 10], m9: [0, 3, 7, 10, 14], maj7: [0, 4, 7, 11], add9: [0, 4, 7, 14], 6: [0, 4, 7, 9], '7sus4': [0, 5, 7, 10], m: [0, 3, 7] };
const AU_N = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11, Bb: 10, Eb: 3 };
function auVoice(root, q, lo, hi) { const out = []; for (const iv of AU_Q[q]) { const pc = (AU_N[root] + iv) % 12; let n = lo + ((pc - lo) % 12 + 12) % 12; if (n > hi) n -= 12; if (n >= lo - 2) out.push(n); } return [...new Set(out)].sort((a, b) => a - b); }
const auTones = (root, q) => AU_Q[q].map(iv => (AU_N[root] + iv) % 12);
// a melody note from the scale near the last one, leaning on chord tones on strong beats
function auStep(st, scale, tones, strong, r) {
  let i = st.mi ?? Math.floor(scale.length / 2), j = clamp(i + Math.round((r() - 0.5) * 4.2), 0, scale.length - 1);
  if (strong) { let best = j, bd = 99; for (let k = 0; k < scale.length; k++) if (tones.includes(scale[k] % 12) && Math.abs(k - j) < bd) { bd = Math.abs(k - j); best = k; } j = best; }
  st.mi = j; return scale[j];
}

// ---------- the themes: each schedules one bar at t0 ----------
const AU_THEMES = {
  hq: { bpm: 70, seed: 7, gain: 1,
    progs: [[['D', 'm9'], ['Bb', 'maj7'], ['F', 'add9'], ['C', '6']], [['G', 'm7'], ['D', 'm9'], ['Bb', 'maj7'], ['A', '7sus4']], [['D', 'm9'], ['C', '6'], ['Bb', 'maj7'], ['A', '7sus4']]],
    scale: [62, 64, 65, 67, 69, 71, 72, 74, 76, 77],
    bar(ac, ch, st, t0, sp, r) {
      const sec = Math.floor(st.bar / 8) % 9, prog = this.progs[sec % 3], [root, q] = prog[st.bar % 4], part = Math.floor(sec / 3);   // 9 phrases of 8 bars: ~4 min before it comes round
      vPad(ac, ch, t0, auVoice(root, q, 53, 67), sp * 4, 0.05, part === 2 ? 1300 : 900);
      vBass(ac, ch, t0, mtof(36 + ((AU_N[root] + 12 - 0) % 12)), sp * 3.2, 0.16);
      if (part === 1 && st.bar % 2) vBass(ac, ch, t0 + sp * 2.5, mtof(36 + (AU_N[root] + 7) % 12), sp * 1.3, 0.09);
      const dens = [0.32, 0.55, 0.22][part], tones = auTones(root, q);
      for (let b = 0; b < 8; b++) { if (r() > dens * (b % 2 ? 0.55 : 1)) continue;
        const n = auStep(st, this.scale, tones, b % 4 === 0, r) + (part === 2 ? 12 : 0); vPluck(ac, ch, t0 + b * sp / 2 + (r() - 0.5) * 0.02, mtof(n), 0.07 + r() * 0.04, 1.7, part === 2 ? 3200 : 2400); }
    } },
  walk: { bpm: 62, seed: 11, gain: 1,
    progs: [[['F', 'maj7'], ['A', 'm7'], ['Bb', 'maj7'], ['C', 'add9']], [['D', 'm7'], ['Bb', 'maj7'], ['F', 'add9'], ['C', '6']]],
    scale: [65, 67, 69, 72, 74, 76, 77, 79],
    bar(ac, ch, st, t0, sp, r) {
      const sec = Math.floor(st.bar / 8) % 6, prog = this.progs[sec % 2], [root, q] = prog[st.bar % 4], vo = auVoice(root, q, 52, 67);
      vPad(ac, ch, t0, vo, sp * 4, 0.045, 800);
      vBass(ac, ch, t0, mtof(36 + AU_N[root]), sp * 2, 0.15); vBass(ac, ch, t0 + sp * 2, mtof(36 + (AU_N[root] + 7) % 12), sp * 1.8, 0.1);
      const arp = [...vo, vo[1] + 12]; for (let b = 0; b < 8; b++) if (sec >= 2 || b % 2 === 0) vPluck(ac, ch, t0 + b * sp / 2, mtof(arp[(b + st.bar) % arp.length]), 0.045 + (b === 0 ? 0.02 : 0), 1.4, 1800);
      if (sec >= 3 && r() < 0.5) vMarimba(ac, ch, t0 + sp * (2 + Math.floor(r() * 2)), mtof(auStep(st, this.scale, auTones(root, q), true, r)), 0.06);
    } },
  jungle: { bpm: 84, seed: 23, gain: 1,
    roots: [45, 41, 43, 45, 38, 40],
    scale: [57, 60, 62, 64, 67, 69, 72, 74],
    bar(ac, ch, st, t0, sp, r) {
      const k = AU.tension, sec = Math.floor(st.bar / 4) % this.roots.length, root = this.roots[sec];
      if (st.bar % 4 === 0) vDrone(ac, ch, t0, root - 12, sp * 16 - 1, 0.07 + k * 0.03);
      const pat = [[0, 0.62], [1.5, 0.4], [2.5, 0.5]], extra = k > 0.35 ? [[3, 0.35], [3.5, 0.3]] : [];
      for (const [b, v] of [...pat, ...extra]) if (b === 0 || r() < 0.7 + k * 0.3) vTom(ac, ch, t0 + b * sp, b === 0 ? 92 : 128 + (b % 1 ? 20 : 0), (0.16 + k * 0.08) * v);
      if (k > 0.3) for (let s = 0; s < 8; s++) vShaker(ac, ch, t0 + s * sp / 2, (s % 2 ? 0.025 : 0.04) * k);
      if (k > 0.6) for (let s = 0; s < 8; s += 2) vBass(ac, ch, t0 + s * sp / 2, mtof(root - 12), sp * 0.8, 0.08 * k);
      for (let b = 0; b < 4; b++) if (r() < 0.22 + k * 0.2) vMarimba(ac, ch, t0 + (b + (r() < 0.3 ? 0.5 : 0)) * sp, mtof(auStep(st, this.scale, [root % 12, (root + 3) % 12, (root + 7) % 12], b === 0, r)), 0.06 + r() * 0.03);
    } },
  // V31: the Ember Sea. Slow and modal: a drone that moves every four bars, a hand drum, a reed in long breaths
  desert: { bpm: 58, seed: 31, gain: 1,
    roots: [38, 38, 36, 41, 38, 43, 38, 36],
    scale: [62, 63, 65, 67, 69, 70, 72, 74, 75, 77],
    bar(ac, ch, st, t0, sp, r) {
      const sec = Math.floor(st.bar / 4) % this.roots.length, root = this.roots[sec], k = AU.tension;
      if (st.bar % 4 === 0) vDrone(ac, ch, t0, root, sp * 16 - 1, 0.06 + k * 0.02);
      vTom(ac, ch, t0, 84, 0.15); if (r() < 0.8) vTom(ac, ch, t0 + sp * 1.5, 112, 0.09);
      vNoise(ac, ch, t0 + sp * 2, 'bandpass', 1400, 1.2, 0.05, 0.07); if (r() < 0.5) vTom(ac, ch, t0 + sp * 3, 96, 0.08);
      if (k > 0.3) for (let s = 0; s < 8; s++) vShaker(ac, ch, t0 + s * sp / 2, (s % 2 ? 0.018 : 0.03) * k);
      const ph = st.bar % 4, tones = [root % 12, (root + 7) % 12, (root + 3) % 12];
      if (ph === 0 || ph === 2) { let tt = t0 + sp * (r() < 0.5 ? 0 : 0.5); const n = 2 + Math.floor(r() * 2); for (let i = 0; i < n; i++) { const d = sp * (1 + Math.floor(r() * 3)) * 0.9; vReed(ac, ch, tt, mtof(auStep(st, this.scale, tones, i === 0, r)), d, 0.05 + r() * 0.02); tt += d * 1.05; if (tt > t0 + sp * 7.5) break; } }
      else if (r() < 0.35) vPluck(ac, ch, t0 + sp * 2, mtof(root + 24 + [0, 7, 12][Math.floor(r() * 3)]), 0.05, 1.8, 1400);
    } },
  assault: { bpm: 100, seed: 41, gain: 0.9,
    progs: [[['E', 'm7'], ['C', 'maj7'], ['G', 'add9'], ['D', '6']], [['E', 'm7'], ['D', '6'], ['C', 'maj7'], ['B', '7sus4']]],
    bar(ac, ch, st, t0, sp, r) {
      const prog = this.progs[Math.floor(st.bar / 8) % 2], [root, q] = prog[st.bar % 4], rn = 40 + ((AU_N[root] - 4 + 12) % 12);
      const line = [0, 0, 12, 0, 0, 7, 0, 10]; for (let s = 0; s < 8; s++) vBass(ac, ch, t0 + s * sp / 2, mtof(rn + line[s]), sp * 0.42, s % 4 === 0 ? 0.17 : 0.11);
      for (const b of [0, 2]) vKick(ac, ch, t0 + b * sp, 0.3); if (r() < 0.4) vKick(ac, ch, t0 + 2.75 * sp, 0.18);
      for (const b of [1, 3]) vSnare(ac, ch, t0 + b * sp, 0.07);
      for (let s = 0; s < 8; s++) vShaker(ac, ch, t0 + s * sp / 2, s % 2 ? 0.02 : 0.03);
      vPad(ac, ch, t0, auVoice(root, q, 52, 66), sp * 0.5, 0.06, 1500); vPad(ac, ch, t0 + sp * 2.5, auVoice(root, q, 52, 66), sp * 0.4, 0.045, 1500);
      if (st.bar % 4 === 3) for (const [b, f] of [[3, 150], [3.25, 130], [3.5, 112], [3.75, 96]]) vTom(ac, ch, t0 + b * sp, f, 0.18);
    } },
};
function auThemeState(name, t) { const T = AU_THEMES[name]; return { name, bar: 0, next: t, r: auRng(T.seed + Math.floor(Math.random() * 1000)) }; }
// schedule every bar of one theme that starts before `until`
function auSchedule(ac, ch, st, until) {
  const T = AU_THEMES[st.name], sp = 60 / T.bpm;
  while (st.next < until) { try { T.bar(ac, ch, st, st.next, sp, st.r); } catch (_) {} st.next += sp * 4; st.bar++; }
}

// ---------- ambience ----------
function auBirds(ac, out, t, r) {   // a short phrase of two to five chirps
  const n = 2 + Math.floor(r() * 4), f0 = 1500 + r() * 1700, up = r() < 0.5;
  for (let i = 0; i < n; i++) { const tt = t + i * (0.09 + r() * 0.07), o = ac.createOscillator(), g = auEnv(ac, tt, 0.05 + r() * 0.03, 0.01, 0.07); o.type = 'sine';
    o.frequency.setValueAtTime(f0 * (up ? 1 : 1.25), tt); o.frequency.exponentialRampToValueAtTime(f0 * (up ? 1.3 : 0.9), tt + 0.07); o.connect(g); g.connect(out); o.start(tt); o.stop(tt + 0.1); }
}
function auFrog(ac, out, t, r) {
  const n = 2 + Math.floor(r() * 3), f = 260 + r() * 220;
  for (let i = 0; i < n; i++) { const tt = t + i * 0.16, o = ac.createOscillator(), bp = ac.createBiquadFilter(), g = auEnv(ac, tt, 0.06, 0.01, 0.09); o.type = 'square'; o.frequency.value = f; bp.type = 'bandpass'; bp.frequency.value = f * 2; bp.Q.value = 3; o.connect(bp); bp.connect(g); g.connect(out); o.start(tt); o.stop(tt + 0.12); }
}
function auCricket(ac, out, t, r) {
  const f = 4200 + r() * 900;
  for (let i = 0; i < 6; i++) { const tt = t + i * 0.055, o = ac.createOscillator(), g = auEnv(ac, tt, 0.018, 0.004, 0.03); o.type = 'sine'; o.frequency.value = f; o.connect(g); g.connect(out); o.start(tt); o.stop(tt + 0.05); }
}
function auClank(ac, out, t, r) {
  const f = 300 + r() * 500, o = ac.createOscillator(), o2 = ac.createOscillator(), g = auEnv(ac, t, 0.05, 0.002, 0.5); o.type = 'triangle'; o.frequency.value = f; o2.type = 'sine'; o2.frequency.value = f * 2.76;
  o.connect(g); o2.connect(g); g.connect(out); o.start(t); o2.start(t); o.stop(t + 0.6); o2.stop(t + 0.6); vNoise(ac, { out }, t, 'highpass', 2500, 0.7, 0.04, 0.06);
}
function auRadio(ac, out, t, r) {   // a murmur through a loudspeaker: band-passed noise in syllables
  const s = ac.createBufferSource(), bp = ac.createBiquadFilter(), g = ac.createGain(), dur = 1.2 + r() * 1.8; s.buffer = auNB(ac); bp.type = 'bandpass'; bp.frequency.value = 1400; bp.Q.value = 1.6;
  g.gain.setValueAtTime(0.0001, t); for (let x = 0; x < dur; x += 0.13 + r() * 0.1) { g.gain.linearRampToValueAtTime(0.025 + r() * 0.025, t + x + 0.04); g.gain.linearRampToValueAtTime(0.004, t + x + 0.11); } g.gain.linearRampToValueAtTime(0.0001, t + dur + 0.1);
  s.connect(bp); bp.connect(g); g.connect(out); s.start(t); s.stop(t + dur + 0.2);
}
function auDrip(ac, out, t, r) {
  const f = 1100 + r() * 1100, o = ac.createOscillator(), g = auEnv(ac, t, 0.05, 0.002, 0.12); o.type = 'sine'; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 0.55, t + 0.08);
  o.connect(g); g.connect(out); o.start(t); o.stop(t + 0.16);
  const o2 = ac.createOscillator(), g2 = auEnv(ac, t + 0.23, 0.012, 0.002, 0.1); o2.type = 'sine'; o2.frequency.value = f * 0.6; o2.connect(g2); g2.connect(out); o2.start(t + 0.23); o2.stop(t + 0.36);
}
// V31: a far-off raptor over the dunes: two falling cries
function auHawk(ac, out, t, r) {
  const f0 = 2400 + r() * 700;
  for (let i = 0; i < 2; i++) { const tt = t + i * (0.55 + r() * 0.2), o = ac.createOscillator(), g = auEnv(ac, tt, 0.035, 0.03, 0.5); o.type = 'sine'; o.frequency.setValueAtTime(f0, tt); o.frequency.exponentialRampToValueAtTime(f0 * 0.62, tt + 0.5); o.connect(g); g.connect(out); o.start(tt); o.stop(tt + 0.6); }
}
const AU_BEDS = ['jungle', 'base', 'cave', 'desert'];
// the beds: continuous layers whose gains follow the mix
function auMakeBeds(ac, out) {
  const B = { jungle: ac.createGain(), base: ac.createGain(), cave: ac.createGain(), desert: ac.createGain(), src: [], swell: ac.createGain(), gust: ac.createGain(), storm: ac.createGain() };
  for (const k of AU_BEDS) { B[k].gain.value = 0; B[k].connect(out); }
  const noise = (type, f, q, v, to) => { const s = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = auNB(ac); s.loop = true; fl.type = type; fl.frequency.value = f; fl.Q.value = q; g.gain.value = v; s.connect(fl); fl.connect(g); g.connect(to); s.start(ac.currentTime, Math.random() * 1.9); B.src.push(s); return g; };
  const lfo = (hz, depth, param) => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = hz; g.gain.value = depth; o.connect(g); g.connect(param); o.start(); B.src.push(o); };
  // jungle: wind in the leaves (slowly breathing), and insects in swells with a fast buzz
  const wind = noise('lowpass', 520, 0.5, 0.16, B.jungle); lfo(0.07, 0.08, wind.gain);
  const trem = ac.createGain(); trem.gain.value = 0.5; lfo(29, 0.45, trem.gain); B.swell.gain.value = 0.15; trem.connect(B.swell); B.swell.connect(B.jungle);
  noise('bandpass', 4700, 7, 0.22, trem);
  // base: a generator hum, and machinery under it
  const hum = ac.createGain(); hum.gain.value = 0.05; hum.connect(B.base);
  for (const [f, w] of [[50, 'sawtooth'], [100, 'sine']]) { const o = ac.createOscillator(), lp = ac.createBiquadFilter(); o.type = w; o.frequency.value = f; lp.type = 'lowpass'; lp.frequency.value = 170; o.connect(lp); lp.connect(hum); o.start(); B.src.push(o); }
  noise('bandpass', 240, 1.2, 0.12, B.base);
  // cave: a low room tone
  noise('lowpass', 150, 0.6, 0.55, B.cave);
  // V31 desert: open wind breathing slowly, a hiss of moving sand, gusts (swelled by events) and the storm's howl (G.storm)
  const dw = noise('lowpass', 380, 0.5, 0.15, B.desert); lfo(0.05, 0.1, dw.gain);
  noise('highpass', 5200, 0.6, 0.03, B.desert);
  B.gust.gain.value = 0.02; B.gust.connect(B.desert); noise('bandpass', 900, 0.8, 0.35, B.gust);
  B.storm.gain.value = 0; B.storm.connect(B.desert); const sh = noise('bandpass', 520, 1.6, 0.5, B.storm); lfo(0.23, 0.2, sh.gain); noise('lowpass', 220, 0.7, 0.45, B.storm);
  return B;
}
function auStopBeds() { if (AU.beds) { for (const s of AU.beds.src) try { s.stop(); } catch (_) {} for (const k of AU_BEDS) try { AU.beds[k].disconnect(); } catch (_) {} } AU.beds = null; }
// the sounds that come and go, for one layer at its level; called each tick with the time span to cover
function auAmbEvents(ac, out, mix, t0, t1, r, nx) {
  const ev = (key, every, f) => { if (nx[key] == null) nx[key] = t0 + r() * every; while (nx[key] < t1) { f(nx[key]); nx[key] += every * (0.5 + r()); } };
  if (mix.jungle > 0.05) {
    ev('bird', 7 / mix.jungle, t => auBirds(ac, out.jungle, t, r));
    ev('frog', 11 / mix.jungle, t => auFrog(ac, out.jungle, t, r));
    ev('crk', 5 / mix.jungle, t => auCricket(ac, out.jungle, t, r));
    ev('swell', 10, t => { if (!out.swell) return; const g = out.swell.gain, h = 2 + r() * 3; g.setValueAtTime(0.15, t); g.linearRampToValueAtTime(0.9, t + 1.6); g.setValueAtTime(0.9, t + 1.6 + h); g.linearRampToValueAtTime(0.15, t + 3.8 + h); });
  }
  if (mix.base > 0.05) { ev('clank', 6 / mix.base, t => auClank(ac, out.base, t, r)); ev('radio', 14 / mix.base, t => auRadio(ac, out.base, t, r)); }
  if (mix.cave > 0.05) ev('drip', 2.6 / mix.cave, t => auDrip(ac, out.cave, t, r));
  if (mix.desert > 0.05) {
    ev('gust', 9, t => { if (!out.gust) return; const g = out.gust.gain, h = 1 + r() * 2.5; g.setValueAtTime(0.02, t); g.linearRampToValueAtTime(0.55 + r() * 0.3, t + 1.4); g.setValueAtTime(0.5, t + 1.4 + h); g.linearRampToValueAtTime(0.02, t + 3.6 + h); });
    ev('hawk', 26 / mix.desert, t => auHawk(ac, out.desert, t, r));
    ev('tick', 7 / mix.desert, t => auCricket(ac, out.desert, t, r));
  }
}

// ---------- the live chain ----------
// called by audioInit whenever it builds a context: the music and ambience buses on the limiter
function auAttach() {
  if (!AC || !LIM) return;
  const ac = AC, mus = ac.createGain(), duck = ac.createGain(), amb = ac.createGain(), dl = ac.createDelay(1), fb = ac.createGain(), dlp = ac.createBiquadFilter(), wet = ac.createGain();
  mus.gain.value = 0; duck.gain.value = 1; amb.gain.value = 0; dl.delayTime.value = 0.42; fb.gain.value = 0.3; dlp.type = 'lowpass'; dlp.frequency.value = 2200; wet.gain.value = 0.22;
  duck.connect(mus); mus.connect(LIM); amb.connect(LIM);
  dl.connect(dlp); dlp.connect(fb); fb.connect(dl); dlp.connect(wet); wet.connect(duck);
  AU.ch = { ac, mus, duck, amb, send: dl };
  AU.themes = {}; AU.cur = null; AU.beds = null; AU.bedsAc = null; AU.nextEv = {}; AU.lastT = -1; AU.stuckN = 0; AU.stuck = false;
  auApply();
}
function auThemeGain(name) {
  const C = AU.ch; let th = AU.themes[name];
  if (!th) { const g = C.ac.createGain(); g.gain.value = 0.0001; g.connect(C.duck); th = AU.themes[name] = { g, st: null, on: false }; }
  return th;
}
// volumes from the settings (and the sound switch); music or ambience at 0 stops their work
function auApply() {
  const C = AU.ch; if (!C || !AC || C.ac !== AC) return;
  const t = AC.currentTime, mv = auMusVol(), av = auAmbVol();
  C.mus.gain.setTargetAtTime(document.hidden ? 0 : mv, t, 0.25); C.amb.gain.setTargetAtTime(document.hidden ? 0 : av, t, 0.25);
  if (av <= 0) auStopBeds();
}
function auDuck(k, secs) { const C = AU.ch; if (!C || !AC || AC.state !== 'running') return; const t = AC.currentTime; C.duck.gain.cancelScheduledValues(t); C.duck.gain.setTargetAtTime(k, t, 0.05); C.duck.gain.setTargetAtTime(1, t + secs, 0.6); }
// which theme and which ambience, from what is on screen
function auScene(dt) {
  if (G) {
    const camX = cam.x, camY = cam.y, caveMap = !!(SPEC && SPEC.cave), inside = caveMap && (!SPEC.cave.out || (typeof inMountain === 'function' && inMountain(camX, camY)));
    const dz = !!(M && M.desert);
    if (G.tour) { AU.want = dz ? 'desert' : 'walk'; AU.tension = 0; AU.mix = inside ? { jungle: 0.1, base: 0.3, cave: 1, desert: 0 } : dz ? { jungle: 0, base: 0.6, cave: 0, desert: 0.9 } : CTX && CTX.site ? { jungle: 0.85, base: 0.5, cave: 0 } : { jungle: 0.45, base: 0.85, cave: 0 }; return; }
    let n = 0; for (const e of G.ents) if (e.team === 'n' && e.seen && !e.dead && !e.flee && hyp(e.x - camX, e.y - camY) < 700) n++;
    AU.tension += (clamp(n / 12, 0, 1) - AU.tension) * Math.min(1, dt * 0.8);
    if (n >= 14 && AU.want !== 'assault') { AU.want = 'assault'; AU.calmT = 0; }
    else if (AU.want === 'assault') { AU.calmT = n < 5 ? AU.calmT + dt : 0; if (AU.calmT > 15) AU.want = dz ? 'desert' : 'jungle'; }
    else AU.want = dz ? 'desert' : 'jungle';
    AU.mix = inside ? { jungle: dz ? 0 : 0.15, base: 0.2, cave: 1, desert: dz ? 0.2 : 0 } : dz ? { jungle: 0, base: M.redwell ? 0.45 : 0, cave: 0, desert: 1 } : { jungle: 1, base: M && M.id === 'base' ? 0.45 : 0, cave: 0 };
    return;
  }
  if (typeof DS_VIEW !== 'undefined' && DS_VIEW) { AU.want = 'desert'; AU.tension = 0; AU.mix = { jungle: 0, base: 0.35, cave: 0, desert: 0.6 }; return; }
  AU.want = 'hq'; AU.tension = 0; AU.mix = { jungle: 0.25, base: 0.4, cave: 0 };
}
// the tick: keep the context honest, then music, then ambience
let auPrev = 0;
function auTick() {
  const now = performance.now(), dt = auPrev ? Math.min(1, (now - auPrev) / 1000) : 0.15; auPrev = now;
  if (!AC) return;
  if (AC.state === 'closed') { AC = null; master = null; LIM = null; AU.ch = null; return; }
  if (document.hidden) return;
  if (AC.state !== 'running') return;   // resumed on the next tap (auWake)
  // a 'running' context whose clock does not move is dead: rebuild it on the next tap
  if (AC.currentTime === AU.lastT) { if (++AU.stuckN >= 8) AU.stuck = true; } else { AU.stuckN = 0; AU.stuck = false; }
  AU.lastT = AC.currentTime;
  if (!AU.ch || AU.ch.ac !== AC) auAttach();
  const C = AU.ch, t = AC.currentTime;
  try { auScene(dt); } catch (_) {}
  // music: crossfade to the wanted theme at its next bar; nothing is scheduled with music at 0
  if (auMusVol() > 0) {
    if (AU.cur !== AU.want) {
      for (const k in AU.themes) if (k !== AU.want && AU.themes[k].on) { const th = AU.themes[k]; th.g.gain.cancelScheduledValues(t); th.g.gain.setTargetAtTime(0.0001, t, 1); th.on = false; th.off = t + 4; }
      const th = auThemeGain(AU.want); th.st = auThemeState(AU.want, t + 0.15); th.g.gain.cancelScheduledValues(t); th.g.gain.setTargetAtTime(AU_THEMES[AU.want].gain, t, 1.2); th.on = true; AU.cur = AU.want;
    }
    const th = AU.themes[AU.cur]; if (th && th.st) auSchedule(AC, { out: th.g, send: C.send }, th.st, t + AU_AHEAD);
  } else if (AU.cur) { for (const k in AU.themes) { AU.themes[k].on = false; AU.themes[k].g.gain.setTargetAtTime(0.0001, t, 0.3); } AU.cur = null; }
  // ambience: beds follow the mix; events are scheduled a little ahead
  if (auAmbVol() > 0) {
    if (!AU.beds || AU.bedsAc !== AC) { AU.beds = auMakeBeds(AC, C.amb); AU.bedsAc = AC; AU.ambR = auRng(97); AU.nextEv = {}; AU.evT = t; }
    for (const k of AU_BEDS) AU.beds[k].gain.setTargetAtTime(AU.mix[k] || 0, t, 1.5);
    AU.beds.storm.gain.setTargetAtTime(G && G.storm ? G.storm.k * 0.9 : 0, t, 0.8);
    const t1 = t + AU_AHEAD; if (AU.evT < t) AU.evT = t; auAmbEvents(AC, AU.beds, AU.mix, AU.evT, t1, AU.ambR, AU.nextEv); AU.evT = t1;
  }
}
setInterval(() => { try { auTick(); } catch (_) {} }, AU_TICK);
// waking up: any tap or key resumes a context that is not running (iOS only lets a gesture do it), and rebuilds a dead one
function auWake() {
  try {
    if (AU.stuck && AC) { AU.stuck = false; try { AC.close(); } catch (_) {} AC = null; master = null; LIM = null; AU.ch = null; }
    audioInit();
  } catch (_) {}
}
for (const ev of ['pointerdown', 'pointerup', 'touchend', 'keydown', 'click']) document.addEventListener(ev, auWake, { capture: true, passive: true });
document.addEventListener('visibilitychange', () => { if (!document.hidden && AC) audioInit(); auApply(); });
addEventListener('pageshow', () => { if (AC) audioInit(); auApply(); });
addEventListener('focus', () => { if (AC) audioInit(); });
// the music ducks under radio chatter and big bangs; and no sound effect can throw into the game loop any more
const auSfx0 = sfx;
sfx = function (name, v, x, y) {
  try { auSfx0(name, v, x, y); } catch (_) {}
  if (name === 'radio') auDuck(0.55, 2.4); else if (name === 'boom' || name === 'horn') auDuck(0.72, 0.9);
};

// ---------- rendering to WAV (tests): a theme or an ambience offline, at the default settings ----------
function auWav(buf) {
  const d = buf.getChannelData(0), n = d.length, ab = new ArrayBuffer(44 + n * 2), v = new DataView(ab), w = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
  w(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); w(8, 'WAVE'); w(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, buf.sampleRate, true); v.setUint32(28, buf.sampleRate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n * 2, true);
  for (let i = 0; i < n; i++) v.setInt16(44 + i * 2, clamp(d[i], -1, 1) * 32767, true);
  let s = ''; const u = new Uint8Array(ab); for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s);
}
async function auRender(kind, name, secs, opt) {
  const sr = 22050, off = new OfflineAudioContext(1, Math.round(sr * secs), sr), lim = off.createDynamicsCompressor();
  lim.threshold.value = -10; lim.knee.value = 6; lim.ratio.value = 8; lim.attack.value = 0.003; lim.release.value = 0.2; lim.connect(off.destination);
  const SV = Object.assign({}, SET); SET.mus = SET_DEF().mus; SET.amb = SET_DEF().amb; SET.vol = 100; const s0 = sound; sound = true;
  const mv = auMusVol(), av = auAmbVol(); Object.assign(SET, SV); sound = s0;
  if (kind === 'music') {
    const bus = off.createGain(), dl = off.createDelay(1), fb = off.createGain(), dlp = off.createBiquadFilter(), wet = off.createGain();
    bus.gain.value = mv; dl.delayTime.value = 0.42; fb.gain.value = 0.3; dlp.type = 'lowpass'; dlp.frequency.value = 2200; wet.gain.value = 0.22;
    bus.connect(lim); dl.connect(dlp); dlp.connect(fb); fb.connect(dl); dlp.connect(wet); wet.connect(bus);
    const tg = off.createGain(); tg.gain.value = AU_THEMES[name].gain; tg.connect(bus);
    const st = auThemeState(name, 0.05), sp = 60 / AU_THEMES[name].bpm, T0 = AU.tension;
    while (st.next < secs) { if (name === 'jungle') AU.tension = opt && opt.tension != null ? opt.tension : clamp(st.next / secs * 1.4 - 0.2, 0, 1); try { AU_THEMES[name].bar(off, { out: tg, send: dl }, st, st.next, sp, st.r); } catch (_) {} st.next += sp * 4; st.bar++; }
    AU.tension = T0;
  } else {
    const bus = off.createGain(); bus.gain.value = av; bus.connect(lim);
    const dz = name === 'desert' || name === 'storm', mix = { jungle: dz ? 0 : name === 'jungle' ? 1 : name === 'base' ? 0.45 : 0.1, base: name === 'base' ? 0.85 : name === 'cave' ? 0.3 : 0, cave: name === 'cave' ? 1 : 0, desert: dz ? 1 : 0 };
    const B = auMakeBeds(off, bus); for (const k of AU_BEDS) B[k].gain.value = mix[k] || 0; if (name === 'storm') B.storm.gain.value = 0.9;
    auAmbEvents(off, B, mix, 0, secs, auRng(97), {});
  }
  const buf = await off.startRendering(), d = buf.getChannelData(0); let pk = 0, ss = 0; for (let i = 0; i < d.length; i++) { const a = Math.abs(d[i]); if (a > pk) pk = a; ss += d[i] * d[i]; }
  return { wav: auWav(buf), peak: 20 * Math.log10(pk || 1e-9), rms: 20 * Math.log10(Math.sqrt(ss / d.length) || 1e-9) };
}
