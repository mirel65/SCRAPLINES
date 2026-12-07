// bot rules for Kethra (MISSIONS.city): the walker breaks the rim wall and the lower wall next to the marker, squads stay behind it;
// on the terraces it walks round the ring streets instead of into the lower wall, kills tower archers shooting at us,
// puts rockets into crowds, walks over supply crates, and keeps moving when its guns are dry
(window.__BOT = window.__BOT || {})['city'] = (S, G, M, ms, mk) => {
  const m = G.mech, live = m && !m.absent && !m.dead && !m.downed, K = S.ev('KC'), C = K.C;
  if (live && window.__CAMFOLLOW) { S.cam.x = m.x; S.cam.y = m.y - 40; }
  const res = extra => Object.assign({ obj: G.obj, t: Math.round(G.t), n: G.ents.filter(e => e.team === 'n' && !e.fixed).length }, extra || {});
  const behind = (cx, cy, back) => { const a = Math.atan2(m.y - cy, m.x - cx), ux = Math.cos(a), uy = Math.sin(a); G.squads.forEach((sq, i) => { const lat = [-50, 50, -25, 25, 0][i % 5], b = back + (i >= 2 ? 40 : 0); sq.order = { type: 'hold', x: m.x + ux * b - uy * lat, y: m.y + uy * b + ux * lat }; }); };
  const rad = (x, y) => Math.hypot(x - C.x, y - C.y), ang = (x, y) => Math.atan2(y - C.y, x - C.x);
  const angd = (a, b) => { let d = b - a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; };
  // walking between two points on the terraces: go round on the nearest ring street, a step at a time
  const ringStep = (tx, ty) => { const R0 = rad(m.x, m.y), a0 = ang(m.x, m.y), d = angd(a0, ang(tx, ty)); if (R0 < K.RI + 10 || R0 > K.RO + 30 || Math.abs(d) < 0.3) return null; const R = R0 > K.RT ? K.RS1 : K.RS2, a = a0 + Math.sign(d) * 0.3; return { x: C.x + Math.cos(a) * R, y: C.y + Math.sin(a) * R }; };
  if (!live || !mk) return undefined;
  // stuck on a house: if the walker has not moved for a while, sidestep for a couple of seconds
  const W = window.__CITYW = window.__CITYW || { x: m.x, y: m.y, t: G.t, jig: -99, j: null };
  if (Math.hypot(m.x - W.x, m.y - W.y) > 12) { W.x = m.x; W.y = m.y; W.t = G.t; }
  else if (G.t - W.t > 5 && G.t - W.jig > 6) { W.jig = G.t; const a = Math.random() * 6.283; W.j = { x: m.x + Math.cos(a) * 70, y: m.y + Math.sin(a) * 70 }; }
  if (G.t - W.jig < 2.5 && W.j) { m.order = { type: 'hold', x: W.j.x, y: W.j.y }; return res({ jig: 1 }); }
  const drop = (ms.drops || []).find(d => !d.taken && G.t - d.t0 > 2.4 && Math.hypot(d.x - m.x, d.y - m.y) < 380);
  if (drop && (m.ammo < 250 || m.rockets < 2)) { m.order = { type: 'hold', x: drop.x, y: drop.y }; behind(drop.x, drop.y - 200, 60); return res({ drop: 1 }); }
  const rg = G.obj === 1 ? M.outer : G.obj === 3 ? M.inner : null;
  if (rg) {
    let best = null, bd = 1e9;
    for (const s of rg.segs) if (!s.gate && !s.dead && !s.buried) { const d = Math.hypot(s.x - mk.x, s.y - mk.y) + Math.hypot(s.x - m.x, s.y - m.y) * 0.5; if (d < bd) { bd = d; best = s; } }
    if (!best) return undefined;
    const st = G.obj === 3 ? ringStep(best.x, best.y) : null;
    if (st) { m.order = { type: 'hold', x: st.x, y: st.y }; behind(C.x, C.y, -70); return res({ walk: 1 }); }
    m.order = { type: 'attack', target: best };
    const dm = Math.hypot(best.x - m.x, best.y - m.y);
    if (m.rockets > 0 && !m.salvo && dm < 300) S.fireRockets(best.x, best.y);
    behind(rg.cx, rg.cy, 70);
    return res({ breach: Math.round(dm) });
  }
  // a tower whose archer is shooting at us: knock it down
  const tw = G.ents.find(e => e.kind === 'tower' && !e.dead && e.archer && !e.archer.dead && Math.hypot(e.x - m.x, e.y - m.y) < 240);
  if (tw && m.ammo > 0) { m.order = { type: 'attack', target: tw }; G.squads.forEach(sq => { sq.order = { type: 'attack', target: tw }; }); return res({ tower: 1 }); }
  // rockets into a crowd
  if (m.rockets > 1 && !m.salvo) { const near = G.ents.filter(e => e.team === 'n' && !e.dead && !e.fixed && !e.perch && !e.flee && e.seen && Math.hypot(e.x - m.x, e.y - m.y) < 290 && Math.hypot(e.x - m.x, e.y - m.y) > 90); if (near.length >= 5) { const cx = near.reduce((a, e) => a + e.x, 0) / near.length, cy = near.reduce((a, e) => a + e.y, 0) / near.length; S.fireRockets(cx, cy); } }
  if (G.obj === 2) { const st = ringStep(mk.x, mk.y); if (st && !G.ents.some(e => e.team === 'n' && e.seen && !e.flee && !e.fixed && !e.perch && Math.hypot(e.x - m.x, e.y - m.y) < 230)) { m.order = { type: 'hold', x: st.x, y: st.y }; behind(st.x * 2 - m.x, st.y * 2 - m.y, 70); return res({ walk: 1 }); } }
  if (m.ammo <= 0) { m.order = { type: 'hold', x: mk.x, y: mk.y }; G.squads.forEach((sq, i) => { sq.order = { type: 'hold', x: mk.x + [-40, 40, -20, 20][i % 4], y: mk.y + 40 }; }); return res({ dry: 1 }); }
  return undefined;
};
