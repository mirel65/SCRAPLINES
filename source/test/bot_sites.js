// bot rules for the V20 site captures (see run20.py): return a result to take over a tick, or nothing to use the generic logic
(window.__BOT = window.__BOT || {});
// Glassfall: the walker kicks a hole in the nearest palisade segment, the squads keep behind it
window.__BOT.glassfall = (S, G, M, ms, mk) => {
  const m = G.mech, live = m && !m.absent && !m.dead && !m.downed;
  if (G.obj !== 1 || !live) return;
  let best = null, bd = 1e9; for (const s of M.ring.segs) if (!s.gate && !s.dead && !s.buried) { const d = Math.hypot(s.x - m.x, s.y - m.y); if (d < bd) { bd = d; best = s; } }
  if (!best) return;
  m.order = { type: 'attack', target: best };
  if (m.rockets > 0 && !m.salvo && bd < 300) S.fireRockets(best.x, best.y);
  G.squads.forEach((sq, i) => { sq.order = { type: 'hold', x: m.x + [-50, 50, -25, 25][i % 4], y: m.y + 70 }; });
  return { obj: G.obj, t: Math.round(G.t), n: G.ents.filter(e => e.team === 'n' && !e.fixed).length, breach: Math.round(bd) };
};
