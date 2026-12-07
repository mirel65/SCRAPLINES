// bot rules for the Drumhold (warhold): breach the outer works and the hold with the walker, walk the drums, otherwise fall through
(window.__BOT = window.__BOT || {})['warhold'] = (S, G, M, ms, mk) => {
  const m = G.mech, live = m && !m.absent && !m.dead && !m.downed;
  const res = x => Object.assign({ obj: G.obj, t: Math.round(G.t), n: G.ents.filter(e => e.team === 'n' && !e.fixed).length, allies: (G.allies || []).reduce((a, q) => a + q.members.filter(s => !s.dead).length, 0), allyLost: G.allyLost || 0 }, x || {});
  const sq = (x, y) => G.squads.forEach((q, i) => { q.order = { type: 'hold', x: x + [-50, 50, -25, 25, 0][i % 5], y: y + [0, 0, 45, 45, 80][i % 5] }; });
  if (G.obj === 1 || G.obj === 3) {
    const rg = M[G.obj === 1 ? 'outer' : 'fort'];
    const segs = rg.segs.filter(s => !s.dead && !s.buried && s.y > 950);
    const gate = segs.find(s => s.gate) || segs.sort((a, b) => Math.abs(a.x - 1200) - Math.abs(b.x - 1200))[0];
    if (live && gate) {
      m.order = { type: 'attack', target: gate };
      if (m.rockets > 0 && !m.salvo && Math.hypot(gate.x - m.x, gate.y - m.y) < 300) S.fireRockets(gate.x, gate.y);
      sq(Math.min(Math.max(m.x, 1080), 1320), Math.max(m.y + 80, gate.y + 120));
    } else sq(1200, G.obj === 1 ? 2220 : 1540);
    return res({ gate: gate ? Math.round(gate.hp) : null, plant: G.obj === 3 ? Math.round(ms.plant * 100) : undefined });
  }
  if (G.obj === 4 && mk) {
    if (live) m.order = { type: 'hold', x: mk.x, y: mk.y + 40 };
    sq(mk.x, mk.y + 10);
    return res({ drums: ms.drumsDone });
  }
  return undefined;
};
// the last stand: hold a spread line in front of the hall door and let them come; the walker goes for the chief when he is close
window.__BOT.warhold6 = true;
(() => { const base = window.__BOT.warhold; window.__BOT.warhold = (S, G, M, ms, mk) => {
  if (G.obj !== 6) return base(S, G, M, ms, mk);
  const m = G.mech, live = m && !m.absent && !m.dead && !m.downed, ch = ms.chief;
  if (ch && !ch.dead && ch.seen) {
    G.squads.forEach((q, i) => { q.order = { type: 'hold', x: 1200 + [-150, 150, -60, 60, 0][i % 5], y: 1040 + (i % 2) * 30 }; });
    if (live) { m.order = Math.hypot(ch.x - m.x, ch.y - m.y) < 260 ? { type: 'attack', target: ch } : { type: 'hold', x: 1200, y: 990 }; }
    return { obj: G.obj, t: Math.round(G.t), n: G.ents.filter(e => e.team === 'n' && !e.fixed).length, chief: Math.round(ch.hp), lost: G.lost };
  }
  return undefined;
}; })();
