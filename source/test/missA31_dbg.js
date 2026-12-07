() => { const { G, M } = window.__S(); if (!G || !G.ms) return null; const D = G.ds || {}; const mw = (D.maws || [])[0] || (G.ms.maw);
  const nat = G.ents.filter(e => e.team === 'n' && !e.dead && !e.fixed).length; window.__PK = Math.max(window.__PK || 0, nat);
  return JSON.stringify({ t: Math.round(G.t), obj: G.obj, nat, pk: window.__PK, lost: G.lost, tesh: D.teshLost, storm: G.storm ? +G.storm.k.toFixed(2) : 0, maw: mw ? [mw.st, mw.ups, Math.round(mw.hp)] : null, sub: M.sub && M.sub() ? M.sub().txt : '' }); }
