(() => { const S = window.__S(), G = S.G; if (!G || !G.ms || !G.ms.L) return null; G.__dd = G.__dd || new Set(); const out = [];
 const foes = G.ents.filter(e => e.team === 'n' && !e.dead);
 for (const sq of G.squads) for (const s of sq.members) if (s.dead && !G.__dd.has(s)) { G.__dd.add(s); const nf = foes.map(e => [Math.round(Math.hypot(e.x - s.x, e.y - s.y)), e.kind, Math.round(e.x), Math.round(e.y), e.seen ? 1 : 0]).sort((a, b) => a[0] - b[0]).slice(0, 3); out.push(`${sq.key} died at ${Math.round(s.x)},${Math.round(s.y)} near ${JSON.stringify(nf)}`); }
 const m = G.mech, close = m ? foes.filter(e => Math.hypot(e.x - m.x, e.y - m.y) < 120).length : 0, mid = m ? foes.filter(e => Math.hypot(e.x - m.x, e.y - m.y) < 260).length : 0;
 return `t${Math.round(G.t)} mech ${m ? Math.round(m.x) + ',' + Math.round(m.y) + ' hp' + Math.round(m.hp) : '-'} foes<120:${close} <260:${mid} ${out.join(' | ')}`; })()
