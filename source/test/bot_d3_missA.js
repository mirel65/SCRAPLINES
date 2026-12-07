// missA bot rules: on the escort legs the walker walks just ahead of the lead truck and the squads flank it
window.__BOT = window.__BOT || {};
window.__BOT.d_survey = window.__BOT.d_water = (S, G, M, ms, mk) => {
  const list = (ms.trucks || [ms.truck]).filter(t => t && !t.dead), L = list.find(t => !t.arrived);
  if (!L || ms.pumping) return;
  const m = G.mech, live = m && !m.dead && !m.downed && !m.absent;
  if (live) m.order = { type: 'hold', x: L.x + Math.cos(L.a) * 75, y: L.y + Math.sin(L.a) * 75 };
  G.squads.forEach((sq, i) => { sq.order = { type: 'hold', x: L.x + [-55, 55, -45, 45, 0][i % 5], y: L.y + [-20, -20, 40, 40, 70][i % 5] }; });
  return { obj: G.obj, t: Math.round(G.t), n: G.ents.filter(e => e.team === 'n').length, truck: L.state };
};
