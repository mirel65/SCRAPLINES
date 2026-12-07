// bot rules for the relief column (column): the walker breaks the road gate, holds the gap at Kell's Ford, then rides with the trucks
(window.__BOT = window.__BOT || {})['column'] = (S, G, M, ms, mk) => {
  const m = G.mech, live = m && !m.absent && !m.dead && !m.downed;
  const res = x => Object.assign({ obj: G.obj, t: Math.round(G.t), n: G.ents.filter(e => e.team === 'n' && !e.fixed).length, allies: (G.allies || []).reduce((a, q) => a + q.members.filter(s => !s.dead).length, 0),
    trucks: ms.trucks.map(t => t.out ? 'out' : t.dead ? 'X' : Math.round(t.hp) + ':' + t.state[0] + t.wi).join('/'), aboard: ms.boarded, saved: ms.saved, civ: ms.civs.filter(c => !c.dead).length, lost: G.lost }, x || {});
  const sq = (x, y) => G.squads.forEach((q, i) => { q.order = { type: 'hold', x: x + [-50, 50, -25, 25, 0][i % 5], y: y + [0, 0, 45, 45, 80][i % 5] }; });
  const near = (P, r) => G.ents.filter(e => e.team === 'n' && !e.dead && !e.flee && !e.fixed && !e.perch && e.seen && Math.hypot(e.x - P.x, e.y - P.y) < r).sort((a, b) => Math.hypot(a.x - P.x, a.y - P.y) - Math.hypot(b.x - P.x, b.y - P.y));
  if (G.obj === 2) {
    const g = M.rgate;
    if (live && g && !g.dead) {
      const foe = near(m, 150)[0];
      m.order = foe ? { type: 'attack', target: foe } : { type: 'attack', target: g };
      if (m.rockets > 0 && !m.salvo && Math.hypot(g.x - m.x, g.y - m.y) < 300) S.fireRockets(g.x, g.y);
      sq(Math.min(Math.max(m.x, 820), 980), Math.max(m.y + 70, g.y + 110));
    } else sq(900, 1330);
    return res({ gate: g ? Math.round(g.hp) : null });
  }
  if (G.obj === 4) {
    const P = { x: 900, y: 1010 }, yard = G.ents.filter(e => e.team === 'n' && !e.dead && !e.flee && !e.fixed && Math.hypot(e.x - 900, e.y - 760) < 205)[0], foe = yard || near(P, 260)[0];
    if (live) m.order = foe && (yard || Math.hypot(foe.x - P.x, foe.y - P.y) < 200) ? { type: 'attack', target: foe } : { type: 'hold', x: P.x, y: P.y };
    if (yard) sq(yard.x, yard.y + 40); else sq(900, 940);
    return res();
  }
  if (G.obj === 5) {
    const tr = ms.trucks.filter(t => !t.dead && !t.out);
    if (tr.length) {
      const L = tr.reduce((a, t) => t.y > a.y ? t : a), T = tr.reduce((a, t) => t.y < a.y ? t : a), foe = near(L, 230)[0] || near(T, 200)[0];
      if (live) m.order = foe ? { type: 'attack', target: foe } : { type: 'hold', x: L.x + 10, y: L.y + 90 };
      if (live && foe && m.rockets > 0 && !m.salvo && foe.kind === 'beast') S.fireRockets(foe.x, foe.y);
      G.squads.forEach((q, i) => { const t = i % 2 ? T : L; q.order = { type: 'hold', x: t.x + (i % 2 ? 45 : -45), y: t.y + (i < 2 ? 30 : -40) }; });
      return res();
    }
    const w = ms.walkers.find(c => !c.dead);
    if (w && live) { m.order = { type: 'hold', x: w.x, y: w.y + 40 }; sq(w.x, w.y + 20); return res({ walkers: 1 }); }
  }
  return undefined;
};
