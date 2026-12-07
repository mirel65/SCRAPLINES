// ================= radio =================
let radioQ = [], radioCd = 0;
function say(who, text, prio = 1) {
  radioQ.push({ who, text, prio, at: G ? G.t : 0 });
  if (radioQ.length > 6) { radioQ.sort((a, b) => b.prio - a.prio || a.at - b.at); radioQ.length = 6; }
}
function speakerOk(who) {
  if (isSquadKey(who)) { const sq = G.squads.find(s => s.key === who); return !!sq && alive(sq); }
  if (who === 'MULE') return G.mech && !G.mech.dead;
  if (who === 'JANSEN' || who === 'FERRO') return G.ms.crew ? (G.ms.crew.some(c => !c.dead || c.boarded)) : true;
  return true;
}
function sayKey(key, vars = {}, prio = 1) {
  if (!G) return;
  let pool = (M && M.lines && M.lines[key]) || LINES[key];
  if (key === 'ambient') pool = [...LINES.ambient, ...((M && M.lines && M.lines.ambient) || [])];
  if (!pool || !pool.length) return;
  const v = Object.assign({}, M && M.vars ? M.vars() : {}, vars);
  let [who, text] = pick(pool);
  if (who === '{S}') who = v.S || randomSquadKey();
  else if (who === '{SQ}') who = v.SQ ? v.SQ.toUpperCase() : randomSquadKey();
  else if (who === '{C}') who = v.C || 'DISPATCH';
  else if (who === '{D}') who = v.D || 'DRIVER';
  if (!speakerOk(who)) {
    if (isSquadKey(who)) who = randomSquadKey();
    else if (who === 'MULE' && key !== 'mechScrap') return;
  }
  text = text.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? '');
  say(who, text, prio);
}
function sayLine(line, prio = 1) {
  let [who, text] = line; const v = M && M.vars ? M.vars() : {};
  if (who === '{D}') who = v.D || 'DRIVER'; else if (who === '{C}') who = v.C || 'DISPATCH';
  if (!speakerOk(who)) { if (isSquadKey(who)) who = randomSquadKey(); else if (who === 'MULE') return; }
  say(who, text.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? ''), prio);
}
function pumpRadio(dt) {
  radioCd -= dt; if (radioCd > 0 || !radioQ.length) return;
  radioQ = radioQ.filter(l => l.prio >= 2 || G.t - l.at < 10);
  if (!radioQ.length) return;
  radioQ.sort((a, b) => b.prio - a.prio || a.at - b.at);
  const l = radioQ.shift();
  const sp = SPEAKERS[l.who] || { tag: l.who, c: '#cbc4af' };
  const box = $('#radio'), d = document.createElement('div'); d.className = 'rl';
  const b = document.createElement('b'); b.style.color = sp.c; b.textContent = sp.tag;
  const s = document.createElement('span'); s.textContent = l.text;
  d.append(b, s); box.appendChild(d);
  while (box.children.length > 3) box.firstChild.remove();
  sfx('radio');
  setTimeout(() => { d.classList.add('out'); setTimeout(() => d.remove(), 520); }, 6500);
  radioCd = 1.7 + l.text.length * 0.02;
}

// ================= main update =================
function completeObj() {
  G.obj++; sfx('ui');
  const objs = M.objectives();
  if (G.obj < objs.length) banner('Objective complete', objs[G.obj]);
  if (M.onObj) M.onObj(G.obj);
}
function endGame(win) {
  if (G.result) return;
  G.result = win ? 'win' : 'lose'; G.state = 'ending'; G.endT = 0; G.armed = null;
  if (G.mode === 'pilot') exitPilot();
  if (win) { G.obj = M.objectives().length; for (const gid in G.groups) breakGroup(gid, true); G.spawnQ = []; banner('Mission complete', M.title()); sayKey('win', {}, 3); }
  else { banner('Mission failed', M.title()); sayKey('lose', {}, 3); }
}
function update(dt) {
  G.t += dt;
  if (G.state === 'play' && !G.result) {
    M.update(dt);
    if (SAVE.day <= 2 && !G.tour) {
      if (G.tips === 0 && G.t > 6) { G.tips = 1; say('TIP', 'Gunfire carries through the jungle and draws natives in. Hold fire lets selected units sneak.', 0); }
      if (G.tips === 1 && G.t > 40) { G.tips = 2; say('TIP', 'Old Mule has limited ammo and no resupply. Let the squads do the cheap work.', 0); }
    }
    if ((G.ambT -= dt) <= 0) { G.ambT = rr(40, 70); if (G.t - G.contactT > 20 && !G.ents.some(e => e.team === 'n' && e.seen)) sayKey('ambient', {}, 0); }
  }
  for (let i = G.spawnQ.length - 1; i >= 0; i--) { const q = G.spawnQ[i]; if (G.t >= q.at) { spawnNative(q.kind, q.x, q.y, q.gid, { alert: true, last: { x: q.tx + rr(-60, 60), y: q.ty + rr(-60, 60) }, face: Math.atan2(q.ty - q.y, q.tx - q.x) }); G.spawnQ.splice(i, 1); } }
  for (const e of G.ents) { e.px = e.x; e.py = e.y; }
  if ((G.visT -= dt) <= 0) { G.visT = 0.12; updVision(); }
  if (G.mech && !G.mech.dead) updMech(G.mech, dt);
  for (const sq of G.squads) updSquad(sq, dt);
  for (const e of G.ents) {
    if (e.dead) continue;
    if (e.team === 'n') { if (!e.fixed) updNative(e, dt); }
    else if (e.kind === 'turret') updTurret(e, dt);
    else if (e.kind === 'hauler') updHauler(e, dt);
    else if (e.kind === 'crew') updCrew(e, dt);
    else if (e.kind === 'rig') e.spin += dt * (G.result === 'win' ? 0.8 : 4);
    else if (e.kind === 'bld' && e.hp < e.maxHp * 0.55 && Math.random() < dt * 2.5) smoke(e.x + rr(-e.r, e.r) * 0.6, e.y + rr(-e.r, e.r) * 0.6, 9, 24);
  }
  updAirship(dt);
  updProjs(dt); updBullets(dt);
  resolve();
  for (const e of G.ents) { e.vx = (e.x - e.px) / dt; e.vy = (e.y - e.py) / dt; }
  updFx(dt);
  for (const w of G.wrecks) if (Math.random() < dt * 0.6) smoke(w.x + rr(-6, 6), w.y + rr(-6, 6), 5, 16, '36,36,34');
  const rig = G.ms.rig; if (rig && !rig.dead && rig.hp < rig.maxHp * 0.6 && Math.random() < dt * 3) smoke(rig.x + rr(-20, 20), rig.y + rr(-20, 20), 9, 20);
  G.ents = G.ents.filter(e => !e.dead);
  pumpRadio(dt);
  if (G.mode === 'pilot' && G.mech && !G.mech.dead) {
    const m = G.mech, k = 1 - Math.exp(-4 * dt);
    cam.x += (m.x + Math.cos(m.aim) * 40 - cam.x) * k; cam.y += (m.y + Math.sin(m.aim) * 40 + 70 - cam.y) * k; clampCam();
  }
  G.shake = Math.max(0, G.shake - dt * 14);
  if (!G.result && G.state === 'play') {
    const anyUnit = (G.mech && !G.mech.dead) || G.squads.some(alive);
    if (!anyUnit || M.fail()) endGame(false);
  }
  if (G.state === 'ending') { G.endT += dt; if (G.endT > 3.6) { G.state = 'over'; showEnd(); } }
}
