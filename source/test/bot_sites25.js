// V25 bot rule for site defences: every site has its own layout now, so the walker holds near the installation on the
// side of the compound centre (G.ms.L.B) instead of the old shared KIT_B (700, 860), and the squads stand round it
(window.__BOT = window.__BOT || {});
window.__BOT.defend = (S, G, M, ms) => {
  if (!ms.L || !ms.rig) return;
  const r = ms.rig, B = ms.L.B, tx = r.x + (B.x - r.x) * 0.3, ty = r.y + (B.y - r.y) * 0.3, m = G.mech;
  if (m && !m.dead) m.order = { type: 'hold', x: tx, y: ty };
  G.squads.forEach((sq, i) => { sq.order = { type: 'hold', x: tx + [-50, 50, -25, 25, 0][i % 5], y: ty + [0, 0, 45, 45, 70][i % 5] }; });
  return { obj: G.obj, t: Math.round(G.t), n: G.ents.filter(e => e.team === 'n').length };
};
