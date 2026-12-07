// ================= V27: base polish for the release =================
// The user's notes on V26: the main base's wall looks too medieval with its ridges; Old Mule twitches when nobody is
// controlling it; the walker's footprints by the depot should lead to the road (and the crates moved off them); the
// kickabout players are painted on the ground so people walk over them; the water tower stands too close to the road;
// the hangar's gantry crane passes under the walkers.

// ---------- the base wall, smooth-topped ----------
// "The ridges on the main base wall make it seem too medieval, remove them and leave it be smooth (for other sites
// it's fine, like the wooden one slaps)." The fortress wall loses its merlons for a flat coping; the scrap wall gets a
// continuous capping strip. The palisade keeps its sharpened logs. Only the main base: every site wall still goes
// through the engine's drawWall.
function drawBaseWallSeg(e, dead) {
  const ws = e.style;
  if (dead || (ws !== 'scrap' && ws !== 'fortress')) { BT26_drawWall0(e, dead); return; }
  if (e.buried) return;
  const L = e.L || hyp(e.bx - e.ax, e.by - e.ay), T = e.th, rnd = mulberry32(e.i * 31 + 7);
  ctx.save(); ctx.translate(e.ax, e.ay); ctx.rotate(e.a);
  ctx.fillStyle = 'rgba(0,0,0,.32)'; ctx.fillRect(-1, -T - 2, L + 2, 2 * T + 9);
  if (ws === 'scrap') {
    // welded plate in long runs, rust streaks and rivets, a flat steel cap along the top edge
    for (let x = 0; x < L; x += 16) {
      ctx.fillStyle = rnd() < 0.5 ? '#53564e' : '#5a5d54'; ctx.fillRect(x, -T, Math.min(16, L - x), 2 * T);
      if (rnd() < 0.45) { ctx.fillStyle = 'rgba(120,70,30,.3)'; ctx.fillRect(x + rnd() * 10, -T + 4 + rnd() * T, 4, 3); }
      ctx.fillStyle = 'rgba(0,0,0,.16)'; ctx.fillRect(x, -T + 3, 0.8, 2 * T - 3);
      ctx.fillStyle = '#2f302b'; ctx.fillRect(x + 3, T - 3.5, 1.5, 1.5);
    }
    ctx.fillStyle = '#45483f'; ctx.fillRect(0, -T, L, 3.2);
    ctx.fillStyle = 'rgba(255,255,255,.1)'; ctx.fillRect(0, -T, L, 1.2);
  } else {
    // poured concrete: a smooth coping along the outer face, expansion joints, the inner face in shadow
    ctx.fillStyle = '#6d6b62'; ctx.fillRect(0, -T, L, 2 * T);
    ctx.fillStyle = '#7b7970'; ctx.fillRect(0, -T - 1.5, L, 4.5);
    ctx.fillStyle = 'rgba(255,255,255,.09)'; ctx.fillRect(0, -T - 1.5, L, 1.2);
    ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.fillRect(0, T * 0.25, L, T * 0.75);
    ctx.strokeStyle = 'rgba(0,0,0,.22)'; ctx.lineWidth = 1;
    for (let x = 30; x < L; x += 30) { ctx.beginPath(); ctx.moveTo(x, -T + 3); ctx.lineTo(x, T); ctx.stroke(); }
    ctx.fillStyle = 'rgba(40,36,30,.18)'; for (let k = 0; k < 3; k++) if (rnd() < 0.6) { const x = rnd() * (L - 10); ctx.fillRect(x, -T + 4, 6 + rnd() * 10, 2); }
  }
  if (e.gate) {
    const g0 = L * 0.12, gw = L * 0.76;
    ctx.fillStyle = '#3c3e38'; ctx.fillRect(g0, -T - 1, gw, 2 * T + 2);
    hazard(ctx, g0, T - 3, gw, 4);
    ctx.strokeStyle = 'rgba(0,0,0,.45)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(g0 + gw / 2, -T); ctx.lineTo(g0 + gw / 2, T); ctx.stroke();
    ctx.fillStyle = '#2b2c28'; for (const x of [g0 - 3, g0 + gw - 3]) ctx.fillRect(x, -T - 2, 6, 2 * T + 4);
  }
  if (e.hp < e.maxHp * 0.5) { ctx.fillStyle = `rgba(12,10,8,${0.5 * (1 - e.hp / e.maxHp)})`; ctx.fillRect(0, -T, L, 2 * T); }
  ctx.restore();
}

// ---------- a walker nobody is controlling stands still ----------
// Old Mule twitched in its depot: its bay (the spawn point in the base walk, and its hold point) sat 32 px from the
// depot's own hit point, a solid 22 px circle, and the Mule is 20 px across the hips, so it was pushed off its bay,
// walked back to within the 8 px it needs, was pushed off again: legs going, hull swinging, for ever. Two fixes:
// the depot's hit point moves to the back of the shed (out from under the bay), and in general a walker that cannot
// get any closer to its hold point gives up and holds where it stands (it used to walk into a wall for ever too).
BLD.wyard.core = [662, -626];
function mechStuck(m, o, dt) {
  if (!o || o.type !== 'hold') { m.prog = null; return false; }
  // stuck = trying to walk but staying put: it hasn't left a small circle round where it was (a detour round a wall
  // moves it, so that never counts); turning on the spot doesn't count either, unless it is right by the point
  const d = hyp(o.x - m.x, o.y - m.y), close = d < 30;
  let p = m.prog;
  if (!p || p.o !== o) p = m.prog = { o, x: m.x, y: m.y, t: 0, f: m.face };
  const turning = Math.abs(angDiff(m.face, p.f)) > MECH_TURN * (m.turn || 1) * dt * 0.6; p.f = m.face;
  if (hyp(m.x - p.x, m.y - p.y) > (close ? 10 : 6)) { p.x = m.x; p.y = m.y; p.t = 0; return false; }
  if (!turning || close) p.t += dt;
  if (p.t > (close ? 1.0 : 2.5)) { m.order = { type: 'hold', x: m.x, y: m.y }; m.prog = null; return true; }
  return false;
}

// ---------- drawn over the units ----------
// the hangar's gantry crane: the bridge runs between the bays and the door, the hoist up and down it, above the walkers
function drawHangarCrane(ox, oy, tt) {
  const H = MECH_HALL, bx = ox + 18 + Math.sin(tt * 0.16) * 62, hy = oy - 40 + Math.sin(tt * 0.23 + 1) * 70;
  ctx.fillStyle = 'rgba(0,0,0,.26)'; ctx.fillRect(bx + 5, oy - H.hh + 12, 9, 2 * H.hh - 22);
  ctx.fillStyle = '#9a7430'; ctx.fillRect(bx - 4, oy - H.hh + 6, 9, 2 * H.hh - 12); hazard(ctx, bx - 4, oy - H.hh + 6, 9, 12); hazard(ctx, bx - 4, oy + H.hh - 18, 9, 12);
  ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(bx - 4, oy - H.hh + 6, 2, 2 * H.hh - 12);
  ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.fillRect(bx - 4, hy - 5, 17, 16);
  ctx.fillStyle = '#3c3d38'; ctx.fillRect(bx - 7, hy - 8, 15, 16); ctx.fillStyle = '#55574f'; ctx.fillRect(bx - 5, hy - 6, 11, 4);
  ctx.strokeStyle = 'rgba(200,200,190,.4)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(bx + 0.5, hy + 8); ctx.lineTo(bx + 0.5, hy + 20); ctx.stroke();
  ctx.fillStyle = '#2b2c28'; ctx.beginPath(); ctx.arc(bx + 0.5, hy + 21, 2.2, 0, TAU); ctx.fill();
}
function drawOverUnits() {
  if (!G || !G.ms || !G.ms.blds) return;
  const b = G.ms.blds.find(q => q.type === 'hangar');
  if (!b || b.dead || b.lv < 1) return;
  const [ax, ay] = BLD.hangar.at, [cx, cy] = bldCore('hangar'), H = MECH_HALL;
  ctx.save(); ctx.translate(b.x + ax - cx, b.y + ay - cy);
  drawHangarCrane(H.x - 1345, H.y - 1305, G.t);
  ctx.restore();
}

// ---------- the kickabout ----------
// "Love it but make them actual characters since right now people can walk over them, or find some other way to make
// it look better without making them actual NPCs." The user picked drawn players that chase a ball and scatter when
// anyone walks onto the pitch. Two sides of three plus a keeper each, rust shirts against bone; they pass, shoot,
// and every so often score. Anything of ours that comes onto the pitch (a walker, a squad, a worker, a vehicle) sends
// them running clear of it; the ball rolls to a stop; once the pitch has been clear for a couple of seconds they jog
// back and play on. Not entities: drawn under the units in the base walk only (in a base defence the pitch is empty
// but for the ball, and the HQ picture keeps the still figures painted on the ground).
const PITCH = { x: 1105, y: 480, w: 126, h: 72 };
let BASE_STILL = false;   // set while the HQ picture paints the base: the still players are painted then (and only then)
let KICK = null;
const kickOn = () => B_('cmd') >= 5 && founded();
function kickInit() {
  const P = PITCH, hw = P.w / 2, hh = P.h / 2, pl = [];
  // side 0 attacks east (keeper on the west line), side 1 attacks west
  for (const sd of [0, 1]) {
    const s = sd ? -1 : 1, form = [[-hw + 6, 0, 'k'], [-hw * 0.45, -hh * 0.45, 'f'], [-hw * 0.45, hh * 0.45, 'f'], [-hw * 0.1, 0, 'f']];
    for (const [fx, fy, r] of form) pl.push({ side: sd, role: r, hx: P.x + s * fx, hy: P.y + fy, x: P.x + s * fx, y: P.y + fy, a: sd ? Math.PI : 0, walk: Math.random() * 6, spd: r === 'k' ? 34 : 44 + Math.random() * 8, cd: 0 });
  }
  KICK = { pl, ball: { x: P.x, y: P.y, vx: 0, vy: 0 }, t: -1, away: 0, pause: 1.2, score: [0, 0], last: null };
}
// who is on (or right at the edge of) the pitch: our walker, soldiers, vehicles, Ponies, crew, trucks
function kickIntruders() {
  const P = PITCH, o = BOFF, x0 = P.x - P.w / 2 - 26 + o.x, x1 = P.x + P.w / 2 + 26 + o.x, y0 = P.y - P.h / 2 - 26 + o.y, y1 = P.y + P.h / 2 + 26 + o.y, out = [];
  const add = (x, y, r) => { if (x > x0 - r && x < x1 + r && y > y0 - r && y < y1 + r) out.push([x - o.x, y - o.y, r]); };
  const m = G.mech; if (m && !m.dead && !m.absent) add(m.x, m.y, (m.r || 20) + 8);
  for (const sq of G.squads) for (const s of sq.members) if (!s.dead) add(s.x, s.y, sq.veh ? 26 : sq.pony ? 18 : 9);
  for (const e of G.ents) if (!e.dead && e.kind === 'crew') add(e.x, e.y, 9);
  for (const tr of (G.ms && G.ms.trucks) || []) { const p = truckPos(tr); add(p.x + o.x, p.y + o.y, 30); }
  return out;
}
function kickTick(dt) {
  const K = KICK, P = PITCH, hw = P.w / 2, hh = P.h / 2, b = K.ball, pl = K.pl, intr = kickIntruders();
  const inside = (x, y, pad) => x > P.x - hw + pad && x < P.x + hw - pad && y > P.y - hh + pad && y < P.y + hh - pad;
  // the game stops only when someone is actually on the pitch (a squad walking by along the touchline, or a truck on
  // the road, just makes the nearest players step aside)
  const busy = intr.some(([x, y, r]) => inside(x, y, -r * 0.5));
  if (busy) K.away = 2.2; else K.away = Math.max(0, K.away - dt);
  // the ball: rolls and slows, bounces off the touchlines, a goal when it crosses a goal line between the posts
  b.x += b.vx * dt; b.y += b.vy * dt; const fr = Math.pow(0.42, dt); b.vx *= fr; b.vy *= fr;
  if (b.y < P.y - hh + 2 || b.y > P.y + hh - 2) { b.vy = -b.vy * 0.6; b.y = clamp(b.y, P.y - hh + 2, P.y + hh - 2); }
  if (b.x < P.x - hw + 1 || b.x > P.x + hw - 1) {
    const gs = b.x < P.x ? 1 : 0;   // the side that scored
    if (Math.abs(b.y - P.y) < 9 && !K.away) { K.score[gs]++; K.pause = 2.4; b.x = P.x; b.y = P.y; b.vx = b.vy = 0; for (const p of pl) { p.tx = p.hx; p.ty = p.hy; } }
    else { b.vx = -b.vx * 0.5; b.x = clamp(b.x, P.x - hw + 1, P.x + hw - 1); }
  }
  for (const [x, y, r] of intr) { const d = hyp(b.x - x, b.y - y); if (d < r) { const a = Math.atan2(b.y - y, b.x - x); b.x = x + Math.cos(a) * r; b.y = y + Math.sin(a) * r; b.vx = Math.cos(a) * 30; b.vy = Math.sin(a) * 30; } }
  if (K.pause > 0) K.pause -= dt;
  // who chases: the nearest outfield player of each side (the keepers mind their goals)
  const chaser = [0, 1].map(sd => { let best = null, bd = 1e9; for (const p of pl) if (p.side === sd && p.role !== 'k') { const d = hyp(p.x - b.x, p.y - b.y); if (d < bd) { bd = d; best = p; } } return best; });
  for (const p of pl) {
    let tx, ty, run = p.spd;
    p.cd -= dt;
    // anyone close: step out of their way (always), everyone clears off while someone is on the pitch
    let fx = 0, fy = 0;
    for (const [x, y, r] of intr) { const d = hyp(p.x - x, p.y - y) || 1, reach = r + (K.away ? 70 : 22); if (d < reach) { const w = (reach - d) / reach; fx += (p.x - x) / d * w; fy += (p.y - y) / d * w; } }
    for (const [x, y, r] of intr) { const d = hyp(p.x - x, p.y - y) || 1; if (d < r + 6) { p.x = x + (p.x - x) / d * (r + 6); p.y = y + (p.y - y) / d * (r + 6); } }
    if (fx || fy) { const L = hyp(fx, fy); tx = p.x + fx / L * 40; ty = p.y + fy / L * 40; run = p.spd * 1.5; }
    else if (K.away) { tx = p.x; ty = p.y; run = 0; }
    else if (K.pause > 0) { tx = p.hx; ty = p.hy; run = p.spd * 0.6; }
    else if (p.role === 'k') {
      // the keeper: on the goal line, sliding with the ball
      tx = p.hx; ty = P.y + clamp((b.y - P.y) * 0.6, -12, 12); run = p.spd;
      if (hyp(b.x - p.x, b.y - p.y) < 7 && p.cd <= 0) kickBall(p, b, pl, P, true);
    } else if (p === chaser[p.side]) {
      tx = b.x - (p.side ? -4 : 4); ty = b.y;
      if (hyp(b.x - p.x, b.y - p.y) < 7 && p.cd <= 0) kickBall(p, b, pl, P, false);
    } else {
      // support: hold shape, shifted toward the ball, a little drift so nobody stands still
      tx = p.hx + (b.x - P.x) * 0.45 + Math.sin(G.t * 0.7 + p.walk) * 6; ty = p.hy + (b.y - P.y) * 0.3 + Math.cos(G.t * 0.6 + p.walk) * 5; run = p.spd * 0.7;
    }
    tx = clamp(tx, P.x - hw - 8, P.x + hw + 22); ty = clamp(ty, P.y - hh - 22, P.y + hh + 34);
    const dx = tx - p.x, dy = ty - p.y, d = hyp(dx, dy);
    if (d > 1.5 && run > 0) { const st = Math.min(d, run * dt); p.x += dx / d * st; p.y += dy / d * st; p.a = turnTo(p.a, Math.atan2(dy, dx), 9 * dt); p.walk += st * 0.35; p.moving = true; }
    else { p.moving = false; p.a = turnTo(p.a, Math.atan2(b.y - p.y, b.x - p.x), 4 * dt); }
  }
  // players don't stand inside each other
  for (let i = 0; i < pl.length; i++) for (let j = i + 1; j < pl.length; j++) { const a = pl[i], c = pl[j], d = hyp(a.x - c.x, a.y - c.y); if (d > 0 && d < 11) { const k = (11 - d) / 2 / d; a.x -= (c.x - a.x) * k; a.y -= (c.y - a.y) * k; c.x += (c.x - a.x) * k; c.y += (c.y - a.y) * k; } }
}
// a kick: a pass to the most open team-mate ahead, or a shot when near enough to the goal
function kickBall(p, b, pl, P, keeper) {
  const s = p.side ? -1 : 1, gx = P.x + s * P.w / 2, near = Math.abs(gx - p.x) < P.w * 0.38;
  let tx, ty, pow;
  if (!keeper && near && Math.random() < 0.7) { tx = gx + s * 4; ty = P.y + (Math.random() - 0.5) * 22; pow = 120; }
  else {
    const mates = pl.filter(q => q.side === p.side && q !== p && q.role !== 'k');
    // the most forward team-mate, give or take (a little randomness keeps it from being the same pass every time)
    const q = mates.map(m => [m, s * (m.x - p.x) - Math.abs(m.y - p.y) * 0.2 + Math.random() * 40]).sort((u, v) => v[1] - u[1])[0]?.[0] || p;
    tx = q.x + s * 10; ty = q.y; pow = 70 + Math.random() * 20;
  }
  const a = Math.atan2(ty - b.y, tx - b.x) + (Math.random() - 0.5) * 0.25;
  b.vx = Math.cos(a) * pow; b.vy = Math.sin(a) * pow; p.cd = 0.6;
}
const KICK_SHIRT = [['#a24f34', '#7d3a26'], ['#d6cfb4', '#a8a18a']], KICK_KEEP = ['#c9a32e', '#6d7a4e'];
function drawKicker(p) {
  const run = p.moving ? Math.sin(p.walk) : 0;
  ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a);
  ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.beginPath(); ctx.ellipse(1.5, 2, 5, 3.6, 0, 0, TAU); ctx.fill();
  // legs: two dark strokes swinging fore and aft
  ctx.strokeStyle = '#2b2a24'; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
  for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(0, sd * 1.6); ctx.lineTo(sd * run * 4.2, sd * 1.8); ctx.stroke(); }
  const [c0, c1] = p.role === 'k' ? [KICK_KEEP[p.side], KICK_KEEP[p.side]] : KICK_SHIRT[p.side];
  ctx.fillStyle = c0; ctx.beginPath(); ctx.ellipse(0, 0, 3.2, 4.3, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = c1; ctx.fillRect(-3, -0.6, 6, 1.2);
  // arms out a little when running
  ctx.strokeStyle = c0; ctx.lineWidth = 1.4; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(0, sd * 3.6); ctx.lineTo(-sd * run * 2.5, sd * 5.4); ctx.stroke(); }
  ctx.fillStyle = YD_SKIN[(Math.round(p.hx * 3 + p.hy) % 4 + 4) % 4]; ctx.beginPath(); ctx.arc(0.4, 0, 2, 0, TAU); ctx.fill();
  ctx.lineCap = 'butt'; ctx.restore();
}
function drawBall(x, y) { ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.arc(x + 1, y + 1.2, 2.2, 0, TAU); ctx.fill(); ctx.fillStyle = '#ddd6bc'; ctx.beginPath(); ctx.arc(x, y, 2, 0, TAU); ctx.fill(); ctx.fillStyle = '#3a3a34'; ctx.fillRect(x - 0.6, y - 0.6, 1.2, 1.2); }
// under the units, in the base walk (a base defence shows only the ball, where they left it)
function drawBaseLive() {
  if (!G || !M || CTX && CTX.site || !kickOn()) return;
  if (M.id !== 'tour' && M.id !== 'base') return;
  const o = BOFF;
  if (M.id !== 'tour') { drawBall(PITCH.x - 18 + o.x, PITCH.y + 9 + o.y); return; }
  if (!KICK || KICK.g !== G) { kickInit(); KICK.g = G; KICK.t = G.t; }
  const dt = clamp(G.t - KICK.t, 0, 0.1); KICK.t = G.t;
  if (dt > 0) kickTick(dt);
  ctx.save(); ctx.translate(o.x, o.y);
  drawBall(KICK.ball.x, KICK.ball.y);
  for (const p of KICK.pl) drawKicker(p);
  ctx.restore();
}

// ---------- the Mule's footprints ----------
// "I love the steps of the walker being in the dirt but maybe have them lead towards the road and move the boxes
// somewhere else?" From the depot's apron the trail swings north onto the road round the inside of the wall (the full
// compound), or, before that road exists, west to the main road, passing south of the gate booth. Paired scuffs every
// 14 px along a smooth curve, a trodden band under them, darkest by the shed and paler toward the road.
function paintDepotTrack(g, ax) {
  const wb = wallBox(), x0 = ax - 16, y0 = DEPOT.y;   // starts just off the apron slab
  const P = B_('cmd') >= 5 && B_('walls') && wb ? [[x0, y0], [x0 - 70, y0], [1322, wb.y0 + 112]] : [[x0, y0], [1210, y0 + 6], [1030, 522]];
  const pt = t => { const u = 1 - t; return [u * u * P[0][0] + 2 * u * t * P[1][0] + t * t * P[2][0], u * u * P[0][1] + 2 * u * t * P[1][1] + t * t * P[2][1]]; };
  const pts = []; for (let i = 0; i <= 60; i++) pts.push(pt(i / 60));
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
  g.strokeStyle = 'rgba(30,26,20,.13)'; g.lineWidth = 30; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke();
  const rnd = mulberry32(3301); let acc = 0, side = 1, len = 0;
  for (let i = 1; i < pts.length; i++) len += hyp(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  let run = 0;
  for (let i = 1; i < pts.length; i++) {
    const [px, py] = pts[i - 1], [qx, qy] = pts[i], d = hyp(qx - px, qy - py), a = Math.atan2(qy - py, qx - px);
    acc += d; run += d;
    while (acc >= 14) {
      acc -= 14; side = -side;
      const t = (d - acc) / d, x = px + (qx - px) * t, y = py + (qy - py) * t, f = run / len;
      g.save(); g.translate(x - Math.sin(a) * 9 * side, y + Math.cos(a) * 9 * side); g.rotate(a + (rnd() - 0.5) * 0.12);
      g.fillStyle = `rgba(30,26,20,${0.36 - f * 0.16 + rnd() * 0.05})`; rrect(g, -6, -3.5, 12, 7, 2); g.fill();
      g.fillStyle = `rgba(30,26,20,${0.2 - f * 0.1})`; g.fillRect(4, -3, 2, 6);   // the toe digs in
      g.restore();
    }
  }
  g.restore();
}
