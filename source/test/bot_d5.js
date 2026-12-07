// V31 hold fork: bot rules for The broken causeway and Storm Vashkar Hold
(window.__BOT = window.__BOT || {});
(() => {
  const near = (G, m, list) => list.filter(t => t && !t.dead).sort((a, b) => Math.hypot(a.x - m.x, a.y - m.y) - Math.hypot(b.x - m.x, b.y - m.y))[0];
  const res = (G, extra) => Object.assign({ obj: G.obj, t: Math.round(G.t), n: G.ents.filter(e => e.team === 'n' && !e.dead && !e.fixed).length }, extra || {});
  const attack = (S, G, m, t, rk) => {
    const d = Math.hypot(t.x - m.x, t.y - m.y);
    m.order = { type: 'attack', target: t };
    if (m.rockets > 0 && !m.salvo && d < (rk || 300)) S.fireRockets(t.x, t.y);
    G.squads.forEach((sq, i) => { sq.order = { type: 'hold', x: m.x + [-50, 50, -25, 25, 0][i % 5], y: m.y + [-60, -60, -100, -100, -130][i % 5] * (t.y > m.y ? 1 : -1) }; });
    return d;
  };
  window.__BOT.d_causeway = (S, G, M, ms, mk) => {
    const m = G.mech, live = m && !m.dead && !m.absent && !m.downed;
    if (!live) return;
    if (G.obj === 1) {
      const t = near(G, m, ms.towers);
      if (t) {
        // fire from the stone: walk the causeway to the tower's height first, then shoot
        const ax = S.ev('cz5X')(t.y), onRoad = Math.abs(m.x - S.ev('cz5X')(m.y)) < 30;
        if (Math.abs(t.x - ax) > 200 && (!onRoad || Math.abs(m.y - t.y) > 60)) { m.order = { type: 'hold', x: ax + Math.sign(t.x - ax) * 18, y: t.y }; G.squads.forEach((sq, i) => { sq.order = { type: 'hold', x: ax + [-14, 14, -10, 10, 0][i % 5], y: t.y + [60, 60, 100, 100, 130][i % 5] }; }); return res(G, { walk: Math.round(Math.abs(m.y - t.y)) }); }
        const d = attack(S, G, m, t); G.squads.forEach((sq, i) => { const y = m.y + [50, 50, 90, 90, 120][i % 5]; sq.order = { type: 'hold', x: S.ev('cz5X')(y) + [-14, 14, -10, 10, 0][i % 5], y }; }); return res(G, { tower: Math.round(d) });
      }
    }
    if (G.obj === 2 || G.obj === 3) {
      const P = G.obj === 2 ? M.P.A : M.P.B, foe = G.ents.find(e => e.team === 'n' && !e.dead && !e.flee && !e.fixed && e.seen && e.kind !== 'maw' && Math.hypot(e.x - P.x, e.y - P.y) < 200);
      m.order = foe ? { type: 'attack', target: foe } : { type: 'hold', x: P.x, y: P.y + (G.obj === 2 ? 50 : -50) };
      G.squads.forEach((sq, i) => { sq.order = { type: 'hold', x: P.x + [-24, 24, -12, 12, 0][i % 5], y: P.y + [20, 20, 60, 60, 90][i % 5] * (G.obj === 2 ? 1 : -1) }; });
      return res(G, { work: Math.round((G.obj === 2 ? ms.workA : ms.workB) * 100) });
    }
  };
  window.__BOT.d_hold = (S, G, M, ms, mk) => {
    const m = G.mech, live = m && !m.dead && !m.absent && !m.downed;
    if (!live && G.obj === 0) { const c = G.squads.find(q => q.members.some(x => !x.dead)); const t = c && near(G, c.members.find(x => !x.dead), ms.throwers); if (t) { G.squads.forEach(sq => { sq.order = { type: 'attack', target: t }; }); return res(G, { squadsOnThrower: 1 }); } }
    if (!live) return;
    if (G.obj === 0) { const t = near(G, m, ms.throwers); if (t) { const d = Math.hypot(t.x - m.x, t.y - m.y); if (d < 520) { attack(S, G, m, t, 320); return res(G, { thr: Math.round(d), tesh: S.ev('teshAlive()') }); } } }
    if (G.obj === 1) {
      const segs = ms.gateRing.segs.filter(s => !s.dead), gate = segs.find(s => s.gate) || near(G, m, segs);
      if (gate) { const d = attack(S, G, m, gate, 300); return res(G, { gate: Math.round(d), hp: Math.round(gate.hp) }); }
    }
    if (G.obj === 6) {
      const H = M.P.HALL, foe = G.ents.find(e => e.team === 'n' && !e.dead && !e.flee && !e.fixed && e.seen && Math.hypot(e.x - H.x, e.y - H.y) < 260);
      m.order = foe ? { type: 'attack', target: foe } : { type: 'hold', x: H.x, y: H.y };
      G.squads.forEach((sq, i) => { sq.order = { type: 'hold', x: H.x + [-60, 60, -30, 30, 0][i % 5], y: H.y + [30, 30, -30, -30, 50][i % 5] }; });
      return res(G, { left: Math.round(90 - (G.t - ms.o6T)) });
    }
  };
})();
