() => { const S = window.__S(), G = S.G, M = S.M; if (!G || !G.ms) return null; const m = G.mech, ms = G.ms;
  const sq = G.squads.map(q => q.name + ':' + q.members.filter(s => !s.dead).length + '@' + Math.round(S.ev('squadCenter')(q).x) + ',' + Math.round(S.ev('squadCenter')(q).y));
  const groups = {}; for (const e of G.ents) if (e.team === 'n' && !e.dead && !e.fixed && !e.perch) { const k = e.group + (e.flee ? '!' : e.alert ? '*' : ''); groups[k] = (groups[k] || 0) + 1; }
  return JSON.stringify({ t: Math.round(G.t), obj: G.obj, def: ms.def, def0: ms.def0, awake: ms.awake, queue: ms.queue, mech: m && !m.dead ? [Math.round(m.x), Math.round(m.y), Math.round(m.hp), m.ammo, m.rockets] : 'dead', sq, groups, mk: M.marker() && [Math.round(M.marker().x), Math.round(M.marker().y)] }); }
