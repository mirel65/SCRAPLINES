// ================= V31 missions B: shared kit =================
// Art and machinery for Kiln Flats (d_claim, d_cdef), Through the storm (d_storm), Sand Gate (d_raid) and the Glass Pan
// (d_rescue): emberite vents, the company emberite rig, Redwell ore haulers and their convoy, the Redwell tilt-rotor
// (flying and wrecked), Varr war tents and stores that burn, Tesh captives.

// ---------- emberite vents ----------
// a vent is a crack (polyline) in crusted ground with emberite crystals along it; painted once on the ground canvas,
// then pulsed and shimmered every frame by mbDrawVents
function mbCrystals(g, x, y, s, rnd) {
  const n = 3 + Math.floor(rnd() * 4);
  for (let i = 0; i < n; i++) {
    const a = rnd() * TAU, d = rnd() * 6 * s, L = (5 + rnd() * 7) * s, w = (1.6 + rnd() * 1.6) * s, cx = x + Math.cos(a) * d, cy = y + Math.sin(a) * d, ca = rnd() * TAU;
    g.save(); g.translate(cx, cy); g.rotate(ca);
    g.fillStyle = 'rgba(20,8,4,.45)'; g.beginPath(); g.moveTo(1, -w + 1); g.lineTo(L + 1, 1); g.lineTo(1, w + 1); g.closePath(); g.fill();
    g.fillStyle = rnd() < 0.5 ? '#9e3a26' : '#b8462c'; g.beginPath(); g.moveTo(0, -w); g.lineTo(L, 0); g.lineTo(0, w); g.closePath(); g.fill();
    g.fillStyle = '#e8846a'; g.beginPath(); g.moveTo(0, -w); g.lineTo(L, 0); g.lineTo(0, -w * 0.15); g.closePath(); g.fill();
    g.fillStyle = 'rgba(255,214,170,.8)'; g.fillRect(L * 0.35, -w * 0.45, L * 0.3, 0.8);
    g.restore();
  }
}
function mbPaintVents(g, vents, rnd) {
  for (const v of vents) {
    // crusted, heat-darkened ground along the crack
    for (const [x, y] of v) { const gr = g.createRadialGradient(x, y, 4, x, y, 70); gr.addColorStop(0, 'rgba(58,26,16,.5)'); gr.addColorStop(0.5, 'rgba(92,44,26,.22)'); gr.addColorStop(1, 'rgba(92,44,26,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, 70, 0, TAU); g.fill(); }
    g.lineCap = 'round'; g.lineJoin = 'round';
    pathSmooth(g, v); g.strokeStyle = 'rgba(60,30,18,.55)'; g.lineWidth = 18; g.stroke();
    pathSmooth(g, v); g.strokeStyle = '#2a120c'; g.lineWidth = 7; g.stroke();
    pathSmooth(g, v); g.strokeStyle = 'rgba(228,96,46,.85)'; g.lineWidth = 2.6; g.stroke();
    pathSmooth(g, v); g.strokeStyle = 'rgba(255,190,120,.7)'; g.lineWidth = 0.9; g.stroke();
    // side cracks and salt-white bloom
    for (let i = 1; i < v.length; i++) {
      const [ax, ay] = v[i - 1], [bx, by] = v[i], n = 2 + Math.floor(rnd() * 3);
      for (let k = 0; k < n; k++) {
        const t = rnd(), x = ax + (bx - ax) * t, y = ay + (by - ay) * t, a = Math.atan2(by - ay, bx - ax) + (rnd() < 0.5 ? 1 : -1) * (0.9 + rnd() * 0.6), L = 10 + rnd() * 22;
        g.strokeStyle = 'rgba(30,14,8,.7)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * L * 0.5 + rr(-3, 3), y + Math.sin(a) * L * 0.5 + rr(-3, 3)); g.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L); g.stroke();
        if (rnd() < 0.5) { g.fillStyle = 'rgba(226,214,190,.18)'; g.beginPath(); g.ellipse(x + Math.cos(a) * 8, y + Math.sin(a) * 8, 6 + rnd() * 6, 3, a, 0, TAU); g.fill(); }
      }
      if (rnd() < 0.8) mbCrystals(g, ax + (bx - ax) * 0.5 + rr(-8, 8), ay + (by - ay) * 0.5 + rr(-8, 8), 0.8 + rnd() * 0.6, rnd);
    }
    mbCrystals(g, v[0][0], v[0][1], 1, rnd); mbCrystals(g, v[v.length - 1][0], v[v.length - 1][1], 1.2, rnd);
  }
}
// the live layer: a slow red pulse along each crack and heat shimmer rising off it
function mbDrawVents(vents, seed) {
  const t = G ? G.t : 0;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  vents.forEach((v, vi) => {
    for (let i = 0; i < v.length; i++) {
      const [x, y] = v[i]; if (x < V.x0 - 60 || x > V.x1 + 60 || y < V.y0 - 60 || y > V.y1 + 60) continue;
      const p = 0.5 + 0.5 * Math.sin(t * 1.3 + i * 1.7 + vi * 2.3 + (seed || 0));
      const gr = ctx.createRadialGradient(x, y, 1, x, y, 26 + 10 * p); gr.addColorStop(0, `rgba(255,96,40,${0.16 + 0.16 * p})`); gr.addColorStop(1, 'rgba(255,96,40,0)');
      ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(x, y, 36, 0, TAU); ctx.fill();
    }
  });
  ctx.globalCompositeOperation = 'source-over';
  // shimmer: pale wisps drifting up and fading
  for (let vi = 0; vi < vents.length; vi++) {
    const v = vents[vi];
    for (let k = 0; k < 3; k++) {
      const i = (k * 7 + vi) % v.length, [x, y] = v[i]; if (x < V.x0 || x > V.x1 || y < V.y0 || y > V.y1) continue;
      const ph = (t * 0.35 + k * 0.33 + vi * 0.21) % 1;
      ctx.fillStyle = `rgba(255,236,210,${0.07 * Math.sin(ph * Math.PI)})`;
      ctx.beginPath(); ctx.ellipse(x + Math.sin(t * 2 + k) * 4, y - ph * 34, 9 + ph * 8, 3 + ph * 2, Math.sin(t + k) * 0.3, 0, TAU); ctx.fill();
    }
  }
  ctx.restore();
}

// ---------- the company emberite rig (Kiln Flats) ----------
// drawn through SITE_KITS so live rigs and their wrecks both work with drawStruct
function mbDrawRig(e) {
  const dead = e.dead, t = G ? G.t : 0, sp = dead ? 0 : (e.spin || 0);
  ctx.save(); ctx.translate(e.x, e.y);
  ctx.fillStyle = 'rgba(0,0,0,.35)'; rrect(ctx, -30, -22, 70, 54, 6); ctx.fill();
  // skid and pump house
  ctx.fillStyle = dead ? '#2b2420' : '#4d4740'; rrect(ctx, -34, -26, 68, 52, 5); ctx.fill();
  ctx.fillStyle = dead ? '#231e1a' : '#5d564d'; for (let x = -30; x < 30; x += 9) ctx.fillRect(x, -24, 6, 48);
  ctx.fillStyle = dead ? '#30261e' : '#b8834a'; rrect(ctx, 6, -24, 26, 22, 3); ctx.fill();
  if (!dead) { hazard(ctx, 6, -4, 26, 3); ctx.fillStyle = 'rgba(30,20,12,.8)'; ctx.font = '600 5px "IBM Plex Mono", monospace'; ctx.textAlign = 'center'; ctx.fillText('KF-1', 19, -12); }
  // the slurry hopper: emberite fines glowing in it
  ctx.fillStyle = dead ? '#1c1714' : '#35302b'; rrect(ctx, 6, 4, 26, 18, 3); ctx.fill();
  if (!dead) { const p = 0.5 + 0.5 * Math.sin(t * 2); ctx.fillStyle = `rgba(232,${90 + 30 * p},50,.9)`; rrect(ctx, 9, 7, 20, 12, 2); ctx.fill(); ctx.fillStyle = 'rgba(255,200,140,.5)'; for (let i = 0; i < 5; i++) ctx.fillRect(11 + i * 3.8, 9 + (i % 2) * 4, 1.6, 1.6); }
  // the drill: a tripod over the vent with a spinning head
  ctx.save(); ctx.translate(-14, 0);
  if (!dead) { ctx.globalCompositeOperation = 'lighter'; const gr = ctx.createRadialGradient(0, 0, 2, 0, 0, 20); gr.addColorStop(0, 'rgba(255,110,50,.5)'); gr.addColorStop(1, 'rgba(255,110,50,0)'); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(0, 0, 20, 0, TAU); ctx.fill(); ctx.globalCompositeOperation = 'source-over'; }
  ctx.strokeStyle = dead ? '#2a221c' : '#7a6a52'; ctx.lineWidth = 3;
  for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + 0.5; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * (dead ? 22 : 17), Math.sin(a) * (dead ? 22 : 17)); ctx.stroke(); }
  ctx.fillStyle = dead ? '#1e1915' : '#2c2a26'; ctx.beginPath(); ctx.arc(0, 0, 8, 0, TAU); ctx.fill();
  if (!dead) { ctx.rotate(sp); ctx.fillStyle = '#9a8a6a'; for (let i = 0; i < 3; i++) { ctx.rotate(TAU / 3); ctx.fillRect(1, -1.5, 7, 3); } ctx.fillStyle = '#d8c08a'; ctx.beginPath(); ctx.arc(0, 0, 2.2, 0, TAU); ctx.fill(); }
  ctx.restore();
  // pipe to the skid tank
  ctx.strokeStyle = dead ? '#221c17' : '#6a5e4c'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-6, 0); ctx.lineTo(6, 12); ctx.stroke();
  if (dead) { ctx.fillStyle = 'rgba(20,14,10,.6)'; ctx.beginPath(); ctx.ellipse(0, 0, 30, 22, 0.3, 0, TAU); ctx.fill(); }
  ctx.restore();
}
SITE_KITS.ember = { draw: e => mbDrawRig(e) };

// ---------- Redwell ore haulers (type 'mbHaul') ----------
function mbDrawHauler(h, wreck) {
  const dn = wreck || h.dead, t = G ? G.t : 0;
  ctx.save(); ctx.translate(h.x, h.y); ctx.rotate(h.a || 0);
  ctx.fillStyle = 'rgba(0,0,0,.38)'; rrect(ctx, -34, -12, 74, 32, 7); ctx.fill();
  ctx.fillStyle = '#141210';
  for (const wx of [-24, -10, 20]) for (const s of [-1, 1]) { ctx.save(); ctx.translate(wx, s * 14); rrect(ctx, -6.5, -3.8, 13, 7.6, 2); ctx.fill(); ctx.fillStyle = '#2a2622'; ctx.fillRect(-5, -1, 10, 2); ctx.fillStyle = '#141210'; ctx.restore(); }
  ctx.fillStyle = '#2c2925'; rrect(ctx, -34, -12, 68, 24, 3); ctx.fill();
  // the ore bin, heaped with emberite
  ctx.fillStyle = dn ? '#26201b' : '#7a5a3a'; rrect(ctx, -35, -14, 44, 28, 3); ctx.fill();
  ctx.fillStyle = dn ? '#1d1814' : '#5e452d'; rrect(ctx, -32, -11, 38, 22, 2); ctx.fill();
  if (!dn) {
    const rnd = mulberry32(h.num * 97 + 5);
    for (let i = 0; i < 14; i++) { const x = -29 + rnd() * 32, y = -8 + rnd() * 16; ctx.fillStyle = rnd() < 0.5 ? '#a63c26' : '#c8553a'; ctx.beginPath(); ctx.moveTo(x, y - 2.6); ctx.lineTo(x + 2.4, y); ctx.lineTo(x, y + 2.6); ctx.lineTo(x - 2.4, y); ctx.closePath(); ctx.fill(); }
    ctx.globalCompositeOperation = 'lighter'; const p = 0.5 + 0.5 * Math.sin(t * 1.6 + h.num); const gr = ctx.createRadialGradient(-13, 0, 2, -13, 0, 22); gr.addColorStop(0, `rgba(255,90,40,${0.18 + 0.1 * p})`); gr.addColorStop(1, 'rgba(255,90,40,0)'); ctx.fillStyle = gr; ctx.fillRect(-35, -14, 44, 28); ctx.globalCompositeOperation = 'source-over';
    ctx.strokeStyle = 'rgba(40,28,18,.8)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-32, -11); ctx.lineTo(6, 11); ctx.moveTo(-32, 11); ctx.lineTo(6, -11); ctx.stroke();
  }
  // the cab, in Redwell sand and rust
  ctx.fillStyle = dn ? '#2a2420' : '#b8834a'; rrect(ctx, 11, -13, 23, 26, 4); ctx.fill();
  ctx.fillStyle = dn ? '#1e1a16' : '#8a3d2a'; ctx.fillRect(11, -2, 23, 4);
  ctx.fillStyle = '#15191a'; rrect(ctx, 26, -10, 6, 20, 2); ctx.fill();
  if (!dn) { ctx.fillStyle = 'rgba(180,210,220,.25)'; ctx.fillRect(27, -8, 3, 6); ctx.fillStyle = '#e6d8a8'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(34.5, s * 9, 1.5, 0, TAU); ctx.fill(); } }
  ctx.fillStyle = dn ? '#1a1612' : '#4a4038'; ctx.beginPath(); ctx.arc(14, -11, 2.4, 0, TAU); ctx.fill();
  if (!dn) { ctx.fillStyle = 'rgba(30,18,10,.85)'; ctx.font = '600 6px "IBM Plex Mono", monospace'; ctx.textAlign = 'center'; ctx.save(); ctx.translate(22, 7.5); ctx.fillText('RW-' + (h.num || 1), 0, 0); ctx.restore(); }
  ctx.restore();
}
const _mbDrawHauler = drawHauler;
drawHauler = function (h, wreck) { if (h.type === 'mbHaul') mbDrawHauler(h, wreck); else _mbDrawHauler(h, wreck); };
// the convoy: a truck rolls while one of OUR units is within 260 (the word passes down a close column), nothing hostile
// is within 100, the truck ahead is not on its bumper and the one behind has not dropped back. h.wait stops it.
const mbOurs = e => (e.kind === 'mech' || e.kind === 'pony' || ((e.kind === 'soldier' || e.kind === 'veh') && e.squad && !e.squad.ally)) && !e.dead && !e.downed;
function mbColumn(list) {
  const ms = G.ms; if (ms.mbColT === G.t) return; ms.mbColT = G.t;
  const col = list.filter(t => !t.dead && !t.arrived), ours = G.ents.filter(mbOurs);
  for (const t of col) t.esc = ours.some(e => hyp(e.x - t.x, e.y - t.y) < 260);
  const link = (a, b) => hyp(a.x - b.x, a.y - b.y) < 180;
  for (let i = 1; i < col.length; i++) if (col[i - 1].esc && link(col[i - 1], col[i])) col[i].esc = true;
  for (let i = col.length - 2; i >= 0; i--) if (col[i + 1].esc && link(col[i + 1], col[i])) col[i].esc = true;
  col.forEach((t, i) => { t.ahead = col[i - 1] || null; t.behind = col[i + 1] || null; });
}
function mbUpdHauler(h, dt) {
  if (h.arrived) { h.speed = 0; if (h.slotA !== undefined) h.a = turnTo(h.a, h.slotA, 0.6 * dt); return; }
  mbColumn(G.ms.trucks);
  const wp = h.path[h.wi];
  if (!wp) { h.speed = Math.max(0, h.speed - 30 * dt); return; }
  const threat = nativesNear(h, 100), ahead = h.ahead, behind = h.behind;
  const queued = ahead && hyp(ahead.x - h.x, ahead.y - h.y) < 84, gap = behind && hyp(behind.x - h.x, behind.y - h.y) > 240;
  const st = h.wait ? 'wait' : threat ? 'threat' : !h.esc ? 'waiting' : queued ? 'queued' : gap ? 'gap' : 'moving';
  if (st !== h.state) { const prev = h.state; h.state = st; if (M.onHauler) M.onHauler(st, prev, h); }
  const target = st === 'moving' ? 18 * terrainSpeed(h) : 0;
  h.speed += clamp(target - h.speed, -28 * dt, 8 * dt);
  if (h.speed > 0.1) {
    h.a = turnTo(h.a, Math.atan2(wp[1] - h.y, wp[0] - h.x), 1.0 * dt);
    h.x += Math.cos(h.a) * h.speed * dt; h.y += Math.sin(h.a) * h.speed * dt; h.wheel = (h.wheel || 0) + h.speed * dt;
    if (Math.random() < dt * 6) fx({ type: 'puff', x: h.x - Math.cos(h.a) * 30 + rr(-6, 6), y: h.y - Math.sin(h.a) * 30 + rr(-6, 6), r: rr(4, 7), c: '170,130,88', life: rr(0.8, 1.4), vx: rr(-8, 8), vy: rr(-8, 8), drag: 0.1 });
  }
  if (hyp(wp[0] - h.x, wp[1] - h.y) < (h.wi === h.path.length - 1 ? 10 : 24)) { h.wi++; if (h.wi >= h.path.length) { if (h.final) { h.arrived = true; h.speed = 0; if (M.onTruckIn) M.onTruckIn(h); } } }
}
const _mbUpdHauler = updHauler;
updHauler = function (h, dt) { if (h.type === 'mbHaul') mbUpdHauler(h, dt); else _mbUpdHauler(h, dt); };

// ---------- the Redwell tilt-rotor (h: 0 on the ground .. 1 high; wreck: crashed) ----------
function mbDrawTilt(x, y, a, h, t, wreck) {
  ctx.save(); ctx.translate(x + 26 * h, y + 36 * h); ctx.rotate(a);
  ctx.fillStyle = `rgba(0,0,0,${0.36 - 0.16 * h})`; rrect(ctx, -70, -20, 136, 40, 16); ctx.fill(); ctx.fillRect(-14, -54, 24, 108);
  ctx.restore();
  ctx.save(); ctx.translate(x, y); ctx.rotate(a); const s = 1 + 0.3 * h; ctx.scale(s, s);
  // wings and fans (the wreck lost its right fan)
  ctx.fillStyle = wreck ? '#4a4038' : '#9a8a70'; ctx.fillRect(-14, wreck ? -50 : -52, 22, wreck ? 80 : 104);
  for (const k of [-1, 1]) {
    if (wreck && k > 0) { ctx.fillStyle = '#2a2420'; ctx.beginPath(); ctx.moveTo(-14, 30); ctx.lineTo(-4, 38); ctx.lineTo(8, 31); ctx.lineTo(2, 28); ctx.closePath(); ctx.fill(); continue; }
    ctx.fillStyle = wreck ? '#3a332c' : '#7c7262'; ctx.beginPath(); ctx.arc(-3, k * 52, 17, 0, TAU); ctx.fill();
    ctx.fillStyle = '#272320'; ctx.beginPath(); ctx.arc(-3, k * 52, 13.5, 0, TAU); ctx.fill();
    ctx.save(); ctx.translate(-3, k * 52); ctx.rotate(wreck ? 0.4 : (t || 0) * (h > 0 ? 30 : 3) * k); ctx.fillStyle = wreck ? '#3a342e' : '#6a6050';
    for (let i = 0; i < 6; i++) { ctx.rotate(TAU / 6); if (wreck && i % 2) continue; ctx.fillRect(2, -2, 11, 4); } ctx.restore();
    if (!wreck && h > 0) { ctx.fillStyle = `rgba(230,210,170,${0.12 + 0.18 * h})`; ctx.beginPath(); ctx.arc(-3, k * 52, 14, 0, TAU); ctx.fill(); }
    if (!wreck) { ctx.fillStyle = k < 0 ? '#d9574c' : '#7fc49a'; ctx.beginPath(); ctx.arc(-3, k * 70, 2, 0, TAU); ctx.fill(); }
  }
  // fuselage in Redwell sand with a rust band
  ctx.fillStyle = wreck ? '#5a4c3c' : '#c2a27a'; rrect(ctx, -72, -20, 136, 40, 15); ctx.fill();
  ctx.fillStyle = wreck ? '#4a3e32' : '#d4b88e'; rrect(ctx, -70, -18, 132, 16, 10); ctx.fill();
  ctx.fillStyle = wreck ? '#3a2a20' : '#8a3d2a'; ctx.fillRect(-72, 6, 136, 5);
  ctx.strokeStyle = 'rgba(0,0,0,.18)'; ctx.lineWidth = 1; for (const px of [-46, -20, 16, 40]) { ctx.beginPath(); ctx.moveTo(px, -20); ctx.lineTo(px, 20); ctx.stroke(); }
  ctx.fillStyle = '#1c2124'; ctx.beginPath(); ctx.ellipse(52, 0, 11, 14, 0, -Math.PI / 2, Math.PI / 2); ctx.fill(); ctx.fillRect(43, -14, 9, 28);
  ctx.fillStyle = wreck ? 'rgba(120,120,110,.2)' : 'rgba(170,200,210,.28)'; ctx.fillRect(46, -10, 5, 8);
  ctx.fillStyle = wreck ? '#4a3e32' : '#9a8a70'; ctx.beginPath(); ctx.moveTo(-72, -20); ctx.lineTo(-86, -30); ctx.lineTo(-81, -12); ctx.closePath(); ctx.fill(); ctx.beginPath(); ctx.moveTo(-72, 20); ctx.lineTo(-86, 30); ctx.lineTo(-81, 12); ctx.closePath(); ctx.fill();
  ctx.fillStyle = wreck ? 'rgba(30,22,16,.6)' : 'rgba(60,30,20,.85)'; ctx.font = '7px "Saira Stencil One", Impact, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('REDWELL', -14, -6);
  ctx.fillStyle = wreck ? 'rgba(200,190,170,.5)' : 'rgba(250,240,220,.9)'; ctx.font = '600 6.5px "IBM Plex Mono", monospace'; ctx.fillText('RW-T4', 24, 15);
  if (wreck) {
    // scorch, a torn panel, the tail bent
    ctx.fillStyle = 'rgba(20,14,10,.55)'; ctx.beginPath(); ctx.ellipse(14, 22, 26, 12, 0.2, 0, TAU); ctx.fill();
    ctx.fillStyle = '#2a2420'; ctx.beginPath(); ctx.moveTo(-40, -20); ctx.lineTo(-30, -8); ctx.lineTo(-22, -20); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#2a2420'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-60, 4); ctx.lineTo(-48, 12); ctx.lineTo(-40, 6); ctx.stroke();
  }
  ctx.restore();
}

// ---------- Varr war tents and stores: targets that burn ('vstore', team 'n', fixed) ----------
// stand a walker or a soldier against one for 5 s to set a charge (4 s fuse), or shoot it down
ARMOR.vstore = { bullet: 0.6, kick: 0.3, blast: -0.2, fire: -0.5 };
function mbAddStore(x, y, type, gid) {
  const R = type === 'tent' ? 22 : 17, hp = type === 'tent' ? 420 : type === 'oil' ? 260 : 320;
  const e = add({ team: 'n', kind: 'vstore', fixed: true, type, x, y, r: R, hp, maxHp: hp, armor: ARMOR.vstore, sight: 0, group: gid || 'stores', charge: 0, plant: 0, face: rr(0, TAU) });
  obstacles.push({ x, y, r: R, storeE: e }); blockers.push({ x, y, r: R - 4, ref: e, team: 'n' });
  return e;
}
const mbPlanted = (t, R) => G.ents.some(e => PLANTERS.includes(e.kind) && !e.dead && !e.downed && hitDist(t, e.x, e.y) - (e.r || 6) < (R || 24));
function mbStoreTick(list, dt, onPlant) {
  for (const t of list) {
    if (t.dead) continue;
    if (t.charge > 0) { t.charge -= dt; if (Math.random() < dt * 8) fx({ type: 'spark', x: t.x + rr(-4, 4), y: t.y + rr(-4, 4), vx: rr(-40, 40), vy: rr(-60, 0), drag: 0.1, life: 0.3, c: '255,210,120', layer: 1 }); if (t.charge <= 0) kill(t); continue; }
    t.plant = mbPlanted(t) ? t.plant + dt : Math.max(0, t.plant - dt * 0.5);
    if (t.plant >= 5) { t.charge = 4; sfx('clank', 0.8, t.x, t.y); if (onPlant) onPlant(t); }
  }
}
KILL_SPECIAL.vstore = e => {
  e.dead = true; e.hp = 0;
  obstacles = obstacles.filter(o => o.storeE !== e); blockers = blockers.filter(o => o.ref !== e);
  fx({ type: 'boom', x: e.x, y: e.y, r: e.r + (e.type === 'oil' ? 34 : 18), life: 0.7, layer: 1 });
  for (let i = 0; i < 10; i++) fx({ type: 'spark', x: e.x, y: e.y, vx: rr(-1, 1) * 180, vy: rr(-1, 1) * 180, drag: 0.08, life: rr(0.3, 0.7), c: '255,170,90', layer: 1 });
  for (let i = 0; i < 8; i++) smoke(e.x + rr(-14, 14), e.y + rr(-14, 14), 10, 28, '44,34,26');
  scorch(e.x, e.y, e.r + 16); burnAt(e.x, e.y, e.type === 'oil' ? 10 : 6);
  if (e.type === 'oil') { const D = dsG(); if (D) for (let i = 0; i < 3; i++) D.fires.push({ x: e.x + rr(-24, 24), y: e.y + rr(-24, 24), r: 26, t: 9, t0: 9, tick: 0 }); }
  sfx('boom', 1, e.x, e.y);
  G.wrecks.push({ kind: 'vstore', type: e.type, x: e.x, y: e.y, r: e.r, face: e.face, t0: G.t });
  if (M.onStoreDown) M.onStoreDown(e);
};
function mbDrawStore(e, dead) {
  const t = G ? G.t : 0;
  ctx.save(); ctx.translate(e.x, e.y);
  if (dead) {
    ctx.fillStyle = 'rgba(18,12,8,.7)'; ctx.beginPath(); ctx.ellipse(0, 0, e.r + 6, e.r * 0.8 + 4, e.face || 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#d8ccb4'; ctx.lineWidth = 2; for (let i = 0; i < 4; i++) { const a = (e.face || 0) + i * 1.6; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 4, Math.sin(a) * 4); ctx.lineTo(Math.cos(a + 0.3) * e.r, Math.sin(a + 0.3) * e.r); ctx.stroke(); }
    if (G && G.t - (e.t0 || 0) < 40) { ctx.globalCompositeOperation = 'lighter'; const p = 0.5 + 0.5 * Math.sin(t * 7 + e.x); ctx.fillStyle = `rgba(255,${100 + 40 * p},40,${0.25 * (1 - (G.t - e.t0) / 40)})`; ctx.beginPath(); ctx.arc(0, 0, e.r * 0.8, 0, TAU); ctx.fill(); ctx.globalCompositeOperation = 'source-over'; if (Math.random() < 0.08) smoke(e.x + rr(-8, 8), e.y + rr(-8, 8), 6, 20, '40,32,26'); }
    ctx.restore(); return;
  }
  if (e.type === 'tent') {
    dsTent(ctx, 0, 0, e.face, '#6e4a30', e.r);
    // the war sign: a red hand daubed on the hide, and horns on the ridge pole
    ctx.save(); ctx.rotate(e.face); ctx.fillStyle = 'rgba(150,40,28,.85)'; ctx.beginPath(); ctx.arc(-e.r * 0.45, 0, 3.2, 0, TAU); ctx.fill(); for (let i = -2; i <= 2; i++) ctx.fillRect(-e.r * 0.45 - 1 + i * 1.6, -7, 1.2, 4);
    ctx.strokeStyle = '#e4d8c0'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, -4, 6, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 4, 6, Math.PI * 0.1, Math.PI * 0.9); ctx.stroke(); ctx.restore();
  } else if (e.type === 'oil') {
    ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(3, 4, e.r + 2, e.r * 0.8, 0, 0, TAU); ctx.fill();
    const rnd = mulberry32(e.id * 7 + 3);
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + rnd(), d = i === 8 ? 0 : 6 + rnd() * 6, x = Math.cos(a) * d, y = Math.sin(a) * d; ctx.fillStyle = '#6a3e26'; ctx.beginPath(); ctx.arc(x, y, 5, 0, TAU); ctx.fill(); ctx.fillStyle = '#8a5434'; ctx.beginPath(); ctx.arc(x - 1, y - 1, 3.6, 0, TAU); ctx.fill(); ctx.fillStyle = '#1e140e'; ctx.beginPath(); ctx.arc(x - 1, y - 1, 1.4, 0, TAU); ctx.fill(); }
    ctx.strokeStyle = 'rgba(30,20,12,.5)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(0, 0, e.r - 1, 0, TAU); ctx.stroke();
  } else {
    // fodder and hides: bound bales of dry scrub
    ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(3, 4, e.r + 2, e.r * 0.75, 0, 0, TAU); ctx.fill();
    ctx.save(); ctx.rotate(e.face);
    for (const [x, y, w, h, c] of [[-10, -8, 16, 10, '#9a7a48'], [6, -9, 14, 10, '#8a6c3e'], [-8, 4, 15, 11, '#a3844f'], [7, 4, 13, 10, '#94743f'], [-1, -3, 12, 9, '#7a5c36']]) {
      ctx.fillStyle = c; rrect(ctx, x - w / 2, y - h / 2, w, h, 2); ctx.fill(); ctx.strokeStyle = 'rgba(60,40,20,.7)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x - w / 4, y - h / 2); ctx.lineTo(x - w / 4, y + h / 2); ctx.moveTo(x + w / 4, y - h / 2); ctx.lineTo(x + w / 4, y + h / 2); ctx.stroke();
    }
    ctx.restore();
  }
  ctx.restore();
  if (e.hp < e.maxHp) bar(e.x, e.y - e.r - 12, 40, e.hp / e.maxHp, '#d9574c');
  if (e.plant > 0 && e.charge <= 0) bar(e.x, e.y + e.r + 10, 40, e.plant / 5, '#dcb24e');
  if (e.charge > 0) { ctx.fillStyle = Math.sin(t * 16) > 0 ? '#ff6a3a' : '#5a2a1a'; ctx.beginPath(); ctx.arc(e.x + e.r * 0.5, e.y - e.r * 0.4, 2.6, 0, TAU); ctx.fill(); }
}
WRECK_DRAW.vstore = (w) => { ctx.save(); ctx.translate(-w.x, -w.y); mbDrawStore(w, true); ctx.restore(); };
// stores draw in the mission's drawExtra (always, under the fog), never as natives
const _mbDrawNative = drawNative;
drawNative = function (n) { if (n.kind === 'vstore') return; _mbDrawNative(n); };

// ---------- Tesh captives: crew entities that follow us out (c.teshCap) ----------
function mbDrawTeshCap(c) {
  ctx.save(); ctx.translate(c.x, c.y); shadow(1.5, 2.5, 6, 5); ctx.rotate(c.face || 0);
  const st = Math.sin((c.work || 0) * 6) * 1.6, mv = hyp(c.vx || 0, c.vy || 0) > 4;
  if (mv) { ctx.fillStyle = '#5a3e26'; ctx.fillRect(-2 + st, -4.5, 4.2, 2.4); ctx.fillRect(-2 - st, 2.1, 4.2, 2.4); }
  ctx.fillStyle = '#b2853d'; ctx.beginPath(); ctx.ellipse(-0.5, 0, 4.4, 5.8, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#2f3a6b'; ctx.beginPath(); ctx.ellipse(-1.6, 0, 3.4, 5.6, 0, Math.PI * 0.5, Math.PI * 1.5); ctx.fill();
  ctx.strokeStyle = '#c9a678'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-3.6, -3); ctx.lineTo(-5.4, -4.6); ctx.moveTo(-3.6, 3); ctx.lineTo(-5.4, 4.6); ctx.stroke();
  ctx.fillStyle = '#8d6a48'; ctx.beginPath(); ctx.arc(1.4, 0, 3.2, 0, TAU); ctx.fill();
  ctx.fillStyle = '#2f3a6b'; ctx.fillRect(-0.2, -3.2, 1.4, 6.4);
  ctx.restore();
}
const _mbDrawCrew = drawCrew;
drawCrew = function (c) { if (c.teshCap) mbDrawTeshCap(c); else _mbDrawCrew(c); };
// crew that walk to a point on their own (the lift, the lander) and climb aboard there
function mbCrewTo(list, P, ms, R) {
  for (const c of list) {
    if (c.dead) continue;
    if (hyp(c.x - P.x, c.y - P.y) < (R || 30)) { c.dead = true; c.boarded = true; ms.saved = (ms.saved || 0) + 1; fx({ type: 'puff', x: c.x, y: c.y, r: 4, c: '170,140,100', life: 0.5 }); continue; }
    c.post = { x: P.x + rr(-6, 6), y: P.y + rr(-6, 6) };
  }
}
// a small painted company sign on a post (route markers, claim boards)
function mbSign(g, x, y, txt, sub, col) {
  g.save(); g.translate(x, y);
  g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(-1, 2, 5, 22); g.fillRect(-29, -12, 64, 22);
  g.fillStyle = '#4a3a2a'; g.fillRect(-2, 0, 4, 22);
  g.fillStyle = col || '#c9a06a'; g.fillRect(-32, -16, 64, 20); g.strokeStyle = 'rgba(40,24,14,.7)'; g.lineWidth = 1.2; g.strokeRect(-32, -16, 64, 20);
  g.fillStyle = '#2a1a10'; g.font = '8px "Saira Stencil One", Impact, sans-serif'; g.textAlign = 'center'; g.fillText(txt, 0, -6);
  if (sub) { g.font = '600 5.5px "IBM Plex Mono", monospace'; g.fillText(sub, 0, 1.5); }
  g.restore();
}
