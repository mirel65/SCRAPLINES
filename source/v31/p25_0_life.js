// ================= V25: people at work on the sites =================
// Ambient life: pressed Oskai labourers, company crews, guards and vehicles, drawn under the units from a layout's
// `life` data. Everything is a function of the clock, so it costs a few path lookups per figure per frame and no
// allocations. Nothing here can be shot or bumped into. When attackers come within life.threatR of the compound,
// labourers hurry to the pen (or their own hide point) and crouch there, crews run for cover (hideIn: they go
// inside), guards stay at their posts and face out, and vehicles stop where they are. They go back to work when it
// is quiet again.
//
// life: {
//   threatR: 430,                 how close attackers must be (to the layout's B) before everyone takes cover
//   pen: [x, y, r],               where labourers go to crouch (spread over the circle)
//   shelters: [[x, y], ...],      where crews run to (nearest one); with hideIn they disappear inside
//   actors: [ {
//     k: 'oskai' | 'crew' | 'guard',
//     path: [[x, y], ...]          walk it (loop: true goes round, otherwise there and back), v px/s (default 20),
//       stops: { i: [secs, act, face] } wait at point i doing act, facing face (radians; default the way they came),
//       ph: 0..1 phase so a gang spreads out along one path, load: 'out' | 'back' | [i0, i1] when they carry it,
//     or at: [x, y, face]          stand there doing act (dig, shovel, pump, haul, weld, wrench, idle, sit, cook,
//                                  net, tally, watch, wash, hammer, scrub, rope)
//     carry: 'basket' | 'sand' | 'ore' | 'logs' | 'sack' | 'pipe' | 'crate' | 'water' | 'fish',
//     col: overalls colour (crew), hat: helmet colour (crew), hide: [x, y], hideIn: true, lv: 2 (only from drill level 2),
//   } ],
//   vehicles: [ { k: 'truck' (tk: box | tank | ore | flat), 'jeep', 'skiff', 'cart', path, loop, v, stops, ph, lv } ],
// }
const LIFE_P = { x: 0, y: 0, a: 0, mv: false, act: null, i: 0, seg: 0 };
function lifeResolve(life, L) {
  const prep = (d, veh) => {
    const o = Object.assign({ v: veh ? 46 : 20, ph: 0 }, d);
    if (!o.path) return o;
    let P = o.path.map(p => p.slice());
    if (veh || o.smooth) for (let k = 0; k < (o.smooth ?? 2); k++) { const Q = [P[0]]; for (let i = 0; i < P.length - 1; i++) { const [ax, ay] = P[i], [bx, by] = P[i + 1]; Q.push([ax * 0.75 + bx * 0.25, ay * 0.75 + by * 0.25], [ax * 0.25 + bx * 0.75, ay * 0.25 + by * 0.75]); } if (o.loop) { const [ax, ay] = P[P.length - 1], [bx, by] = P[0]; Q.push([ax * 0.75 + bx * 0.25, ay * 0.75 + by * 0.25], [ax * 0.25 + bx * 0.75, ay * 0.25 + by * 0.75]); Q.shift(); } else Q.push(P[P.length - 1]); P = Q; }
    const n0 = o.path.length, map = [];
    // smoothed paths keep their stops at the nearest smoothed point
    const near = i => { if (P === o.path) return i; const [x, y] = o.path[i]; let b = 0, bd = 1e9; P.forEach(([px, py], k) => { const dd = hyp(px - x, py - y); if (dd < bd) { bd = dd; b = k; } }); return b; };
    const stops = {}; for (const k in o.stops || {}) stops[near(+k)] = o.stops[k];
    if (!o.loop) { const n = P.length; for (let i = 0; i < n; i++) map.push(i); for (let i = n - 2; i > 0; i--) map.push(i); P = map.map(i => P[i]); }
    else for (let i = 0; i < P.length; i++) map.push(i);
    const n = P.length, px = new Float32Array(n), py = new Float32Array(n), segT = new Float32Array(n), stopT = new Float32Array(n), acts = [], faces = [];
    let T = 0;
    for (let i = 0; i < n; i++) {
      px[i] = P[i][0]; py[i] = P[i][1];
      const st = stops[map[i]]; stopT[i] = st ? st[0] : 0; acts.push(st ? st[1] : null); faces.push(st && st[2] !== undefined ? st[2] : null);
      const j = (i + 1) % n; segT[i] = hyp(P[j][0] - P[i][0], P[j][1] - P[i][1]) / o.v; T += stopT[i] + segT[i];
    }
    let ld = null;
    if (o.load === 'out') ld = [0, o.loop ? n : Math.ceil(n / 2)]; else if (o.load === 'back') ld = [Math.ceil(n / 2), n]; else if (Array.isArray(o.load)) ld = o.load; else if (o.carry) ld = [0, n];
    return Object.assign(o, { n, px, py, segT, stopT, acts, faces, T, ld, n0 });
  };
  return { threatR: life.threatR || 430, pen: life.pen || null, shelters: life.shelters || [], actors: (life.actors || []).map(a => prep(a, false)), vehicles: (life.vehicles || []).map(v => prep(v, true)) };
}
// where a path walker is at time t (into the shared LIFE_P)
function lifePos(o, t) {
  const P = LIFE_P;
  if (!o.n) { P.x = o.at[0]; P.y = o.at[1]; P.a = o.at[2] ?? Math.PI / 2; P.mv = false; P.act = o.act || 'idle'; P.i = 0; P.seg = 0; return P; }
  let tau = ((t + o.ph * o.T) % o.T + o.T) % o.T;
  for (let i = 0; i < o.n; i++) {
    const j = (i + 1) % o.n;
    if (tau < o.stopT[i]) { P.x = o.px[i]; P.y = o.py[i]; const pi = (i + o.n - 1) % o.n; P.a = o.faces[i] ?? Math.atan2(o.py[i] - o.py[pi], o.px[i] - o.px[pi]); P.mv = false; P.act = o.acts[i]; P.i = i; P.seg = i; return P; }
    tau -= o.stopT[i];
    if (tau < o.segT[i] || i === o.n - 1) { const k = o.segT[i] ? Math.min(1, tau / o.segT[i]) : 0; P.x = o.px[i] + (o.px[j] - o.px[i]) * k; P.y = o.py[i] + (o.py[j] - o.py[i]) * k; P.a = Math.atan2(o.py[j] - o.py[i], o.px[j] - o.px[i]); P.mv = true; P.act = null; P.i = i; P.seg = i; return P; }
    tau -= o.segT[i];
  }
  P.x = o.px[0]; P.y = o.py[0]; P.a = 0; P.mv = false; P.act = null; return P;
}
// ---------- state per mission: are we under attack? ----------
function lifeStart(L) { if (!L.lifeR) return; G.ms.life = { threat: false, tT: -99, chk: 0, off: 0, st: CTX.st }; }
function lifeTick(L) {
  const S = G.ms.life; if (!S || !L.lifeR || G.t < S.chk) return;
  S.chk = G.t + 0.5;
  const R = L.lifeR.threatR, B = L.B; let th = false;
  for (const e of G.ents) if (isFoe(e) && hyp(e.x - B.x, e.y - B.y) < R) { th = true; break; }
  if (th !== S.threat) {
    if (!th) S.off += G.t - S.tT;            // vehicles pick up where they stopped
    S.threat = th; S.tT = G.t;
  }
}
function drawSiteLife(L) { const S = G.ms.life; if (L.live) L.live(G.t, CTX.st); if (S && L.lifeR) drawLifeAt(L, G.t, S, S.st, true); }
// draw everyone at time t. S is the mission's life state (or false for a quiet still, as in the HQ picture).
function drawLifeAt(L, t, S, st, cull) {
  const R = L.lifeR, lv = (st && st.drill) || 1, th = S && S.threat, since = S ? t - S.tT : 99;
  const vis = (x, y) => !cull || (x > V.x0 - 30 && x < V.x1 + 30 && y > V.y0 - 30 && y < V.y1 + 30);
  // vehicles first (people walk around them)
  const tv = S ? (th ? S.tT - S.off : t - S.off) : t;
  for (const v of R.vehicles) {
    if (v.lv && lv < v.lv) continue;
    const p = lifePos(v, tv); if (!vis(p.x, p.y)) continue;
    drawLifeVehicle(v, p.x, p.y, p.a, tv, p.mv && !th);
  }
  R.actors.forEach((o, idx) => {
    if (o.lv && lv < o.lv) return;
    const p = lifePos(o, t); let x = p.x, y = p.y, a = p.a, mv = p.mv, act = p.act || (o.at ? o.act : null), crouch = false, carry = o.carry && (!o.ld || (p.seg >= o.ld[0] && p.seg < o.ld[1])) ? o.carry : null;
    if (S && o.k !== 'guard' && (th || since < 4)) {
      // where they shelter: their own spot, else the pen (labourers) or the nearest shelter (crews)
      let hx, hy;
      if (o.hide) { hx = o.hide[0]; hy = o.hide[1]; }
      else if (o.k === 'oskai' && R.pen) { const ang = idx * 2.39996, rr0 = R.pen[2] * (0.25 + ((idx * 0.37) % 0.6)); hx = R.pen[0] + Math.cos(ang) * rr0; hy = R.pen[1] + Math.sin(ang) * rr0; }
      else { let bd = 1e9; hx = x; hy = y; for (const [sx, sy] of R.shelters) { const d = hyp(sx - x, sy - y); if (d < bd) { bd = d; hx = sx; hy = sy; } } }
      const d = hyp(hx - x, hy - y), run = 58, k = d < 1 ? 1 : clamp(since * run / d, 0, 1);
      const f = th ? k : 1 - clamp(since * run / Math.max(1, d), 0, 1);
      if (f > 0) {
        x = x + (hx - x) * f; y = y + (hy - y) * f;
        if (f < 1) { a = th ? Math.atan2(hy - p.y, hx - p.x) : Math.atan2(p.y - hy, p.x - hx); mv = true; act = null; }
        else { if (o.hideIn) return; crouch = true; mv = false; act = null; a = Math.atan2(y - L.B.y, x - L.B.x) + Math.PI; }
        carry = th && f > 0.3 ? null : carry;
      }
    }
    if (S && o.k === 'guard' && th) { a = Math.atan2(y - L.B.y, x - L.B.x); act = 'alert'; }
    if (!vis(x, y)) return;
    const w = t * 5.2 + idx * 1.7;
    if (o.k === 'oskai') drawOskaiWorker(x, y, a, mv ? w : 0, carry, act, t + idx, crouch);
    else if (o.k === 'crew') drawCrewman(x, y, a, mv ? w : 0, carry, act, t + idx, crouch, o.col, o.hat);
    else drawSentry(x, y, act === 'watch' ? a + Math.sin(t * 0.45 + idx) * 0.7 : a, mv ? w : 0, act);
  });
}
// ---------- figures (all face +x, like the rest of the game's people) ----------
function lifeLegs(walk, col, w) { if (!walk) return; const st = Math.sin(walk * 1.1) * 2.2; ctx.fillStyle = col; ctx.fillRect(-2 + st, -4.6, w || 4.5, 2.6); ctx.fillRect(-2 - st, 2, w || 4.5, 2.6); }
function lifeTool(act, t) {
  // what is in their hands, drawn in front of the body
  switch (act) {
    case 'dig': case 'shovel': case 'hammer': {
      const sw = act === 'hammer' ? Math.abs(Math.sin(t * 5)) : (Math.sin(t * 2.6) + 1) / 2, ang = -0.9 + sw * 1.5;
      ctx.save(); ctx.rotate(ang); ctx.strokeStyle = '#6b5434'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(1, 2); ctx.lineTo(13, 2); ctx.stroke();
      ctx.fillStyle = '#8d8f86'; if (act === 'shovel') { ctx.fillRect(12, -0.5, 4.5, 5); } else { ctx.fillRect(12, -2.5, 2, 9); }
      ctx.restore();
      if (act !== 'hammer' && sw > 0.92) { ctx.fillStyle = 'rgba(80,66,46,.8)'; ctx.fillRect(15, -3, 2, 2); ctx.fillRect(17, 2, 1.6, 1.6); }
      break;
    }
    case 'pump': { const k = Math.sin(t * 3) * 3; ctx.fillStyle = '#3a3b36'; ctx.fillRect(7, -3, 5, 6); ctx.strokeStyle = '#6a6c63'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(2, 0); ctx.lineTo(9, k); ctx.stroke(); break; }
    case 'haul': case 'rope': { const k = Math.sin(t * 1.6) * 1.5; ctx.strokeStyle = 'rgba(170,150,110,.85)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(3 + k, -1); ctx.lineTo(24, -1 + k); ctx.stroke(); break; }
    case 'weld': { const on = Math.sin(t * 23) > -0.2; ctx.fillStyle = '#2b2c28'; ctx.fillRect(4, 1, 6, 2); if (on) { glowAt(11, 2, 12, 0.35); ctx.fillStyle = '#fff3c8'; ctx.beginPath(); ctx.arc(11, 2, 1.4, 0, TAU); ctx.fill(); } break; }
    case 'wrench': { const k = Math.sin(t * 4) * 0.6; ctx.save(); ctx.rotate(k); ctx.strokeStyle = '#8d8f86'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(2, 2); ctx.lineTo(9, 2); ctx.stroke(); ctx.restore(); break; }
    case 'cook': { ctx.fillStyle = '#2b2c28'; ctx.beginPath(); ctx.arc(9, 0, 4, 0, TAU); ctx.fill(); ctx.strokeStyle = '#6b5434'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(4, 1); ctx.lineTo(9 + Math.cos(t * 3) * 2, Math.sin(t * 3) * 2); ctx.stroke(); break; }
    case 'net': { ctx.strokeStyle = 'rgba(190,180,150,.55)'; ctx.lineWidth = 0.6; for (let k = -6; k <= 6; k += 2.4) { ctx.beginPath(); ctx.moveTo(4, k); ctx.lineTo(14, k + 1); ctx.stroke(); ctx.beginPath(); ctx.moveTo(4 + (k + 6) * 0.8, -6); ctx.lineTo(4 + (k + 6) * 0.8, 6); ctx.stroke(); } break; }
    case 'tally': ctx.fillStyle = '#c9c2ad'; ctx.fillRect(4, -2.5, 4, 5); break;
    case 'scrub': case 'wash': { const k = Math.sin(t * 5) * 2; ctx.fillStyle = 'rgba(150,170,160,.45)'; ctx.beginPath(); ctx.arc(9 + k, 0, 3, 0, TAU); ctx.fill(); break; }
  }
}
function lifeCarry(c) {
  switch (c) {
    case 'basket': case 'sand': case 'ore': case 'fish': {
      ctx.fillStyle = '#5a4630'; ctx.beginPath(); ctx.ellipse(-6.5, 0, 5, 5.6, 0, 0, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(30,22,14,.75)'; ctx.lineWidth = 0.8; for (let k = -4; k <= 4; k += 2.6) { ctx.beginPath(); ctx.moveTo(-11, k); ctx.lineTo(-2.5, k); ctx.stroke(); }
      if (c !== 'basket') { ctx.fillStyle = c === 'sand' ? '#26252a' : c === 'ore' ? '#7d70a0' : '#8a9a94'; for (const [dx, dy, r] of [[-7.5, -1.5, 2], [-5.5, 1.8, 1.8], [-8, 2, 1.5], [-5, -2.2, 1.4]]) { ctx.beginPath(); ctx.arc(dx, dy, r, 0, TAU); ctx.fill(); } }
      break;
    }
    case 'logs': ctx.fillStyle = '#6b5636'; rrect(ctx, -3, -11, 5, 22, 2.5); ctx.fill(); ctx.fillStyle = '#8a7350'; ctx.beginPath(); ctx.arc(-0.5, -10, 2.2, 0, TAU); ctx.fill(); break;
    case 'sack': ctx.fillStyle = '#7d6f52'; ctx.beginPath(); ctx.ellipse(-3, -4, 4.5, 3.6, 0.3, 0, TAU); ctx.fill(); break;
    case 'pipe': ctx.fillStyle = '#55574f'; ctx.fillRect(-16, -5.5, 34, 2.6); ctx.fillStyle = '#6d6f66'; ctx.fillRect(-16, -5.5, 34, 1); break;
    case 'crate': drawCrate(ctx, 8, 0); break;
    case 'water': ctx.strokeStyle = '#6b5434'; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(-1, -10); ctx.lineTo(-1, 10); ctx.stroke(); ctx.fillStyle = '#4a4c45'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(-1, s * 10, 2.6, 0, TAU); ctx.fill(); } break;
  }
}
// people on the sites are drawn a touch larger than squads, with arms, so they read as busy at a glance
const LIFE_K = 1.18;
function lifeArms(col, walk, act, carry) {
  // two arms: swinging when walking, forward when working or carrying something in front
  const fwd = !!act || carry === 'crate' || carry === 'water', sw = walk ? Math.sin(walk * 1.1) * 1.6 : 0;
  ctx.fillStyle = col;
  for (const s of [-1, 1]) { ctx.save(); ctx.translate(0, s * 4.6); ctx.rotate(fwd ? -s * 0.35 : 0); rrect(ctx, fwd ? -0.5 : -2 + s * sw, -1.2, fwd ? 6.5 : 4.5, 2.4, 1.2); ctx.fill(); ctx.restore(); }
}
// a pressed Oskai labourer: the natives' build and pale headdress, a rag kilt, no weapon
function drawOskaiWorker(x, y, a, walk, carry, act, t, crouch) {
  ctx.save(); ctx.translate(x, y); ctx.scale(LIFE_K, LIFE_K); shadow(1.5, 2.5, 7, 6); ctx.rotate(a);
  if (crouch) ctx.scale(0.84, 0.84);
  if (act === 'sit' || act === 'net') { ctx.fillStyle = '#4a3220'; ctx.fillRect(3, -4, 5, 2.6); ctx.fillRect(3, 1.6, 5, 2.6); }
  else lifeLegs(walk, '#4a3220');
  if (carry) lifeCarry(carry);
  if (act) lifeTool(act, t);
  lifeArms('#9a6a44', walk, act, carry);
  ctx.strokeStyle = 'rgba(10,8,6,.55)'; ctx.lineWidth = 0.9;
  ctx.fillStyle = '#9a6a44'; ctx.beginPath(); ctx.ellipse(0, 0, 4.4, 6.2, 0, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#6e5a3c'; ctx.beginPath(); ctx.ellipse(-1.2, 0, 2.6, 5.6, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#d9c49a'; for (let i = -2; i <= 2; i++) { const aa = Math.PI + i * 0.42, bx = 0.8 + Math.cos(aa) * 3, by = Math.sin(aa) * 3, tx = 0.8 + Math.cos(aa) * 6, ty = Math.sin(aa) * 6, pa = aa + Math.PI / 2; ctx.beginPath(); ctx.moveTo(bx + Math.cos(pa) * 1.1, by + Math.sin(pa) * 1.1); ctx.lineTo(tx, ty); ctx.lineTo(bx - Math.cos(pa) * 1.1, by - Math.sin(pa) * 1.1); ctx.fill(); }
  ctx.fillStyle = '#b08250'; ctx.beginPath(); ctx.arc(0.8, 0, 3.5, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#946740'; ctx.beginPath(); ctx.ellipse(3.8, 0, 1.3, 1.8, 0, 0, TAU); ctx.fill();
  ctx.restore();
}
// a company hand: overalls, a hi-vis band across the shoulders, a hard hat
function drawCrewman(x, y, a, walk, carry, act, t, crouch, col, hat) {
  ctx.save(); ctx.translate(x, y); ctx.scale(LIFE_K, LIFE_K); shadow(1.5, 2.5, 6.5, 5.5); ctx.rotate(a);
  if (crouch) ctx.scale(0.86, 0.86);
  if (act === 'sit') { ctx.fillStyle = '#2b2a24'; ctx.fillRect(3, -4, 5, 2.6); ctx.fillRect(3, 1.6, 5, 2.6); }
  else lifeLegs(walk, '#2b2a24', 4);
  if (carry === 'pipe' || carry === 'crate' || carry === 'water' || carry === 'sack') lifeCarry(carry);
  if (act) lifeTool(act, t);
  col = col || '#a0602c';
  lifeArms(col, walk, act, carry);
  ctx.strokeStyle = 'rgba(10,8,6,.55)'; ctx.lineWidth = 0.9;
  ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(0, 0, 4.3, 5.8, 0, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(232,222,120,.85)'; ctx.fillRect(-1.6, -5.2, 1.4, 10.4);
  ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(0.8, 0, 3.9, 3.7, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = hat || '#d8b44a'; ctx.beginPath(); ctx.arc(0.6, 0, 3.3, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.beginPath(); ctx.arc(-0.2, -0.9, 1.3, 0, TAU); ctx.fill();
  ctx.restore();
}
// one of ours on guard: rifle slung (or up when they come), helmet, the company's yellow stripe
function drawSentry(x, y, a, walk, act) {
  ctx.save(); ctx.translate(x, y); ctx.scale(LIFE_K, LIFE_K); shadow(1.5, 2.5, 6.5, 5.5); ctx.rotate(a);
  lifeLegs(walk, '#28281f', 4);
  ctx.strokeStyle = '#131410'; ctx.lineWidth = 2; ctx.beginPath(); if (act === 'alert') { ctx.moveTo(1, 2.5); ctx.lineTo(13.5, 2.5); } else { ctx.moveTo(-3, 5); ctx.lineTo(6, -4); } ctx.stroke();
  lifeArms('#5c5a44', walk, act === 'alert' ? 'alert' : null, null);
  ctx.strokeStyle = 'rgba(10,8,6,.55)'; ctx.lineWidth = 0.9;
  ctx.fillStyle = '#66624a'; ctx.beginPath(); ctx.ellipse(0, 0, 4.4, 5.8, 0, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#474532'; rrect(ctx, -5.6, -3, 3, 6, 1); ctx.fill();
  ctx.fillStyle = '#4b5037'; ctx.beginPath(); ctx.arc(0.6, 0, 3.4, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#dcb24e'; ctx.fillRect(-0.3, -3.3, 1.8, 6.6);
  ctx.restore();
}
function drawLifeVehicle(v, x, y, a, t, moving) {
  switch (v.k) {
    case 'jeep': drawJeep(x, y, a); break;
    case 'skiff': drawWorkSkiff(x, y, a, t, moving); break;
    case 'cart': drawHandCart(x, y, a, v.carry); break;
    default: drawTruck(x, y, a, v.tk || 'box');
  }
  if (moving && v.k !== 'skiff' && v.k !== 'cart' && ((t * 3) | 0) % 4 === 0) { ctx.fillStyle = 'rgba(90,80,62,.18)'; ctx.beginPath(); ctx.arc(x - Math.cos(a) * 32, y - Math.sin(a) * 32, 7, 0, TAU); ctx.fill(); }
}
// a flat work skiff with an outboard and a wake
function drawWorkSkiff(x, y, a, t, moving) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(a);
  if (moving) for (let k = 0; k < 3; k++) { const d = 22 + k * 9 + ((t * 18) % 9); ctx.strokeStyle = `rgba(160,180,170,${0.18 - k * 0.05})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-d, -4 - k * 3); ctx.lineTo(-d + 6, 0); ctx.lineTo(-d, 4 + k * 3); ctx.stroke(); }
  ctx.fillStyle = 'rgba(0,0,0,.3)'; rrect(ctx, -16, -5, 34, 13, 4); ctx.fill();
  ctx.fillStyle = '#4c4f48'; ctx.beginPath(); ctx.moveTo(-18, -6.5); ctx.lineTo(10, -6.5); ctx.quadraticCurveTo(20, 0, 10, 6.5); ctx.lineTo(-18, 6.5); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#2b2c28'; ctx.fillRect(-15, -4.5, 24, 9);
  ctx.fillStyle = '#5a5c55'; ctx.fillRect(-21, -2.5, 4, 5);
  drawCrateAt(-4, 0, 7);
  ctx.save(); ctx.translate(-11, 0); ctx.rotate(Math.PI); drawCrewHead('#a0602c', '#d8b44a'); ctx.restore();
  ctx.restore();
}
function drawCrewHead(col, hat) { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(0, 0, 3.6, 4.6, 0, 0, TAU); ctx.fill(); ctx.fillStyle = hat; ctx.beginPath(); ctx.arc(0.5, 0, 2.7, 0, TAU); ctx.fill(); }
function drawCrateAt(x, y, s) { ctx.fillStyle = '#5f4e31'; ctx.fillRect(x - s / 2, y - s / 2, s, s); ctx.strokeStyle = '#38291a'; ctx.lineWidth = 0.8; ctx.strokeRect(x - s / 2, y - s / 2, s, s); }
// a two-wheeled hand cart, pushed from behind
function drawHandCart(x, y, a, load) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(a);
  ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.fillRect(-7, -6, 18, 15);
  ctx.fillStyle = '#1d1e1b'; ctx.fillRect(-2, -9, 6, 2.5); ctx.fillRect(-2, 6.5, 6, 2.5);
  ctx.fillStyle = '#4f4231'; ctx.fillRect(-8, -7, 18, 14);
  ctx.fillStyle = load === 'sand' ? '#26252a' : load === 'ore' ? '#6d6580' : '#5a4630'; ctx.beginPath(); ctx.ellipse(1, 0, 7, 5, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#3a2f20'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-8, -5); ctx.lineTo(-16, -4); ctx.moveTo(-8, 5); ctx.lineTo(-16, 4); ctx.stroke();
  ctx.restore();
}
