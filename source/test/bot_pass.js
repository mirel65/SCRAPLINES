// bot rules for Open the pass: breach the stockade beside the gate, then stand off the engineers' work points so they
// can reach them, spread wide enough to catch what comes down the gullies and over the ridges
(window.__BOT = window.__BOT || {})['pass'] = (S, G, M, ms, mk) => {
  const m = G.mech, live = m && !m.absent && !m.dead && !m.downed;
  const res = x => Object.assign({ obj: G.obj, t: Math.round(G.t), n: G.ents.filter(e => e.team === 'n' && !e.fixed).length, eng: M.engAlive(), allies: (G.allies || []).reduce((a, q) => a + q.members.filter(s => !s.dead).length, 0), truck: M.truck && !M.truck.dead ? Math.round(M.truck.hp) : 0, work: Math.round(ms.beacon * 100), lost: G.lost }, x || {});
  const squadC = q => { const l = q.members.filter(s => !s.dead); return { x: l.reduce((a, s) => a + s.x, 0) / l.length, y: l.reduce((a, s) => a + s.y, 0) / l.length }; };
  const posts = (mx, my, pts) => { if (live) m.order = { type: 'hold', x: mx, y: my }; G.squads.forEach((q, i) => { const p = pts[i % pts.length]; q.order = { type: 'hold', x: p[0], y: p[1] }; }); };
  if (G.obj === 0 && !M.stock.segs.some(s => s.dead && !s.buried)) {
    const t = M.stock.segs.filter(s => !s.dead && !s.buried && !s.gate).sort((a, b) => Math.hypot(a.x - 1010, a.y - 2090) - Math.hypot(b.x - 1010, b.y - 2090))[0];
    if (live && t) {
      m.order = { type: 'attack', target: t };
      if (m.rockets > 0 && !m.salvo && Math.hypot(t.x - m.x, t.y - m.y) < 300) S.fireRockets(t.x, t.y);
      G.squads.forEach((q, i) => { q.order = { type: 'hold', x: t.x + [-60, 60, -30, 30, 0][i % 5], y: t.y + [110, 110, 150, 150, 190][i % 5] }; });
    } else if (t) G.squads.forEach((q, i) => { q.order = { type: 'hold', x: t.x + [-40, 40, -20, 20, 0][i % 5], y: t.y + 60 }; });
    return res({ seg: t ? Math.round(t.hp) : null });
  }
  // with the sappers gone our own people pack the charges: the nearest squad goes to the face
  const W = [null, M.P.W1, M.P.W2, null, M.P.W3][G.obj];
  if (W && M.engAlive() === 0 && (G.obj !== 2 || ms.bridgeGo)) {
    const q = G.squads.filter(x => x.members.some(s => !s.dead)).sort((a, b) => Math.hypot(...Object.values(squadC(a)).map((v, i) => v - [W.x, W.y][i])) - Math.hypot(...Object.values(squadC(b)).map((v, i) => v - [W.x, W.y][i])))[0];
    const r = { 1: [985, 1992, [[760, 1895], [1040, 1905], [700, 1975], [1110, 1985], [900, 2020]]], 2: [965, 1278, [[800, 1232], [1000, 1228], [850, 1290], [1080, 1300], [910, 1330]]], 4: [900, 392, [[800, 375], [1000, 375], [840, 430], [960, 430], [900, 470]]] }[G.obj];
    posts(r[0], r[1], r[2]); if (q) q.order = { type: 'hold', x: W.x, y: W.y + 8 };
    return res({ packing: q ? q.key : null });
  }
  if (G.obj === 1) { posts(985, 1992, [[760, 1895], [1040, 1905], [700, 1975], [1110, 1985], [900, 2020]]); return res(); }
  if (G.obj === 2 && ms.bridgeGo) { posts(965, 1278, [[800, 1232], [1000, 1228], [850, 1290], [1080, 1300], [910, 1330]]); return res(); }
  if (G.obj === 4) { posts(900, 392, [[800, 375], [1000, 375], [840, 430], [960, 430], [900, 470]]); return res({ fuse: ms.fuse > 0 ? Math.ceil(ms.fuse) : undefined }); }
  return undefined;
};
