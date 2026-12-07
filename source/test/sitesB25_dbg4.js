(() => { const S = window.__S(), G = S.G; if (!G || !G.ms || !G.ms.L) return null; G.__fs = G.__fs || { n: 0, d: [], hp: [] };
 const ours = []; for (const sq of G.squads) for (const s of sq.members) if (!s.dead) ours.push(s); if (G.mech && !G.mech.dead) ours.push(G.mech);
 for (const e of G.ents) { if (e.team !== 'n' || e.dead) continue; if (e.seen && !e.__fs) { e.__fs = 1; const d = Math.min(...ours.map(o => Math.hypot(o.x - e.x, o.y - e.y))); G.__fs.d.push(Math.round(d)); } }
 const ds = G.__fs.d.slice().sort((a, b) => a - b), med = ds.length ? ds[ds.length >> 1] : 0;
 const sights = G.squads.map(q => q.members[0] && q.members[0].sight).join(',');
 return `t${Math.round(G.t)} seen ${ds.length} median first-seen dist ${med} min ${ds[0]} sights ${sights} mech ${G.mech && G.mech.sight}`; })()
