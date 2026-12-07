// bot rules for the V21 settler convoy (see run21.py): walk with the column, shift the tree, hold the circle
(window.__BOT = window.__BOT || {});
window.__BOT.wagons = (S, G, M, ms, mk) => {
  const m = G.mech, live = m && !m.absent && !m.dead && !m.downed;
  const trucks = ms.trucks.filter(t => !t.dead), col = trucks.filter(t => !t.arrived), lead = col[0];
  const res = { obj: G.obj, t: Math.round(G.t), n: G.ents.filter(e => e.team === 'n').length, trucks: trucks.length, st: lead ? lead.state : '-', hp: trucks.map(t => Math.round(t.hp / t.maxHp * 100)).join('/') };
  const hold = (u, x, y) => { if (u) u.order = { type: 'hold', x, y }; };
  if (G.obj >= 4 || !lead) {
    const C0 = { x: 900, y: 380 };
    // the walker covers the north side of the circle, the squads spread round the ring
    if (live) hold(m, mk && mk.label === 'THE CIRCLE' ? C0.x : C0.x, C0.y - 150);
    G.squads.forEach((sq, i) => { const a = [-2.4, -0.7, 0.9, 2.4, 1.6][i % 5]; hold(sq, C0.x + Math.cos(a) * 150, C0.y + Math.sin(a) * 150); });
    return res;
  }
  const log = ms.log, nearLog = !log.cleared && Math.hypot(lead.x - log.x, lead.y - log.y) < 300;
  const fwd = (t, d) => ({ x: t.x + Math.cos(t.a) * d, y: t.y + Math.sin(t.a) * d });
  // the walker leads: to the tree when the column gets near it, to the last villagers when the marker points at them, else ahead of the lead truck
  if (live) {
    if (nearLog) hold(m, log.x + 10, log.y + 10);
    else if (mk && mk.label === 'VILLAGERS') hold(m, mk.x, mk.y + 40);
    else { const p = fwd(lead, 90); hold(m, p.x, p.y); }
  }
  // the squads walk beside the trucks: the first with the lead, then the middle, then the tail
  const picks = [col[0], col[Math.floor(col.length / 2)], col[col.length - 1], col[1] || col[0], col[0]];
  G.squads.forEach((sq, i) => { const t = picks[i % picks.length], p = fwd(t, i === 0 ? 40 : 0), s = i % 2 ? 1 : -1; hold(sq, p.x + Math.cos(t.a + Math.PI / 2) * 34 * s, p.y + Math.sin(t.a + Math.PI / 2) * 34 * s); });
  return res;
};
