// V31 missions B: test-bot rules (Kiln Flats, Hold Kiln Flats, Through the storm, Sand Gate, the Glass Pan)
window.__BOT = window.__BOT || {};
(() => {
  const live = m => m && !m.dead && !m.downed && !m.absent;
  const res = (G, extra) => Object.assign({ obj: G.obj, t: Math.round(G.t), n: G.ents.filter(e => e.team === 'n' && !e.dead && !e.fixed).length }, extra || {});
  // breach a Varr ring: the walker kicks and shoots the nearest standing wall segment, squads behind it
  function breach(S, G) {
    const m = G.mech; if (!live(m)) return;
    const rg = G.rings.find(r => r.team === 'n'); if (!rg || rg.segs.some(s => s.dead && !s.buried)) return;
    let best = null, bd = 1e9; for (const s of rg.segs) if (!s.gate && !s.dead && !s.buried) { const d = Math.hypot(s.x - m.x, s.y - m.y); if (d < bd) { bd = d; best = s; } }
    if (!best) return;
    m.order = { type: 'attack', target: best };
    if (m.rockets > 0 && !m.salvo && bd < 300) S.fireRockets(best.x, best.y);
    G.squads.forEach((sq, i) => { sq.order = { type: 'hold', x: m.x + [-50, 50, -25, 25][i % 4], y: m.y + 70 }; });
    return res(G, { breach: Math.round(bd) });
  }
  window.__BOT.d_claim = (S, G, M, ms, mk) => { if (G.obj === 1) return breach(S, G); };
  window.__BOT.d_raid = (S, G, M, ms, mk) => {
    if (G.obj === 0) return breach(S, G);
    if (G.obj === 2) {
      const P = S.ev('SG.PEN'), m = G.mech;
      G.squads.forEach((sq, i) => { sq.order = { type: 'hold', x: P.x + [-14, 14, 0, 0][i % 4], y: P.y + [0, 0, -12, 12][i % 4] }; });
      if (live(m)) m.order = { type: 'hold', x: P.x, y: P.y + 80 };
      return res(G, { cut: Math.round(ms.cut * 100), con: ms.contested });
    }
    if (G.obj === 3) {
      // lead the captives home slowly so they keep up
      const m = G.mech, L = S.ev('SG.L'), cs = ms.caps.filter(c => !c.dead);
      if (!cs.length) return;
      const cx = cs.reduce((a, c) => a + c.x, 0) / cs.length, cy = cs.reduce((a, c) => a + c.y, 0) / cs.length, d = Math.hypot(L.x - cx, L.y - cy) || 1, k = Math.min(d, 150);
      const tx = cx + (L.x - cx) / d * k, ty = cy + (L.y - cy) / d * k;
      if (live(m)) m.order = { type: 'hold', x: tx, y: ty };
      G.squads.forEach((sq, i) => { sq.order = { type: 'hold', x: tx + [-40, 40, -20, 20][i % 4], y: ty + [10, 10, 40, 40][i % 4] }; });
      return res(G, { caps: cs.length, saved: ms.saved });
    }
  };
  window.__BOT.d_storm = (S, G, M, ms, mk) => {
    const m = G.mech;
    if (G.obj === 1) {
      const sign = S.ev((window.__MB_ROUTE || (location.hash === '#dunes' ? 'dunes' : 'ridge')) === 'dunes' ? 'ST.SW' : 'ST.SE');   // page31.html#dunes picks the dunes
      if (live(m)) m.order = { type: 'hold', x: sign.x, y: sign.y + 10 };
      G.squads.forEach((sq, i) => { sq.order = { type: 'hold', x: sign.x + [-40, 40, -20, 20][i % 4], y: sign.y + 60 }; });
      return res(G, { route: ms.route });
    }
    const lead = M.lead(); if (!lead) return;
    const foe = G.ents.find(e => e.team === 'n' && !e.dead && !e.flee && !e.fixed && e.seen && e.kind !== 'maw' && Math.hypot(e.x - lead.x, e.y - lead.y) < 200);
    const tx = foe ? foe.x : lead.x + Math.cos(lead.a) * 90, ty = foe ? foe.y : lead.y + Math.sin(lead.a) * 90;
    if (live(m)) m.order = { type: 'hold', x: tx, y: ty };
    const tr = ms.trucks.filter(t => !t.dead && !t.arrived);
    G.squads.forEach((sq, i) => { const t = tr[i % Math.max(1, tr.length)] || lead; sq.order = { type: 'hold', x: t.x + [-40, 40, -30, 30][i % 4], y: t.y + [20, 20, -20, -20][i % 4] }; });
    return res(G, { route: ms.route, trucks: ms.trucks.map(t => t.dead ? 'x' : t.arrived ? 'A' : t.state[0]).join(''), lead: Math.round(lead.y), maw: ms.maw ? ms.maw.st : '' });
  };
  window.__BOT.d_rescue = (S, G, M, ms, mk) => {
    if (G.obj === 2) {
      const m = G.mech, P = S.ev('GP.LZ');
      if (live(m)) m.order = { type: 'hold', x: P.x - 60, y: P.y - 70 };
      G.squads.forEach((sq, i) => { sq.order = { type: 'hold', x: P.x + [-80, 80, -40, 40][i % 4], y: P.y + [0, 0, 60, 60][i % 4] }; });
      return res(G, { saved: ms.saved, crew: ms.crew.filter(c => !c.dead).length });
    }
  };
})();
