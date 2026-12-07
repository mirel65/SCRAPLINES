// V31 base fork: bot rules for Hold Redwell (stand round the well and the command post; the waves come to us)
(window.__BOT = window.__BOT || {}).d_def = (S, G, M, ms, mk) => {
  const m = G.mech;
  if (m && !m.dead) m.order = { type: 'hold', x: 800, y: 905 };
  G.squads.forEach((sq, i) => { sq.order = { type: 'hold', x: [740, 860, 700, 900][i % 4], y: [960, 960, 1060, 1060][i % 4] }; });
  return { obj: G.obj, t: Math.round(G.t), n: G.ents.filter(e => e.team === 'n').length, cmd: Math.round(ms.cmd.hp) };
};
