() => { const S = window.__S(), G = S.G, m = G.mech, c = G.ms.ctrl;
  const f = G.ents.filter(e => e.team === 'n' && !e.dead && !e.fixed).map(e => [e.kind, Math.round(e.x), Math.round(e.y), e.group, e.perch ? 'P' : '', e.flee ? 'F' : '', e.seen ? 'S' : '', Math.round(Math.hypot(e.x - m.x, e.y - m.y))].join(':'));
  const sq = G.squads.map(q => q.members.filter(s => !s.dead).map(s => [Math.round(s.x), Math.round(s.y)])[0]);
  return JSON.stringify({ t: Math.round(G.t), obj: G.obj, m: [Math.round(m.x), Math.round(m.y), m.downed ? 'DOWN' : '', m.absent ? 'ABS' : ''], ord: m.order && [Math.round(m.order.x), Math.round(m.order.y)], ctrl: [c.x, c.y], r: G.ms.restart.toFixed(2), sq, f: f.slice(0, 40), nf: f.length }); }
