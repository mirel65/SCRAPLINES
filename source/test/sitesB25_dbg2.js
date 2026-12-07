(() => { const S = window.__S(), G = S.G; if (!G || !G.ms || !G.ms.L) return null; const L = G.ms.L, F = L.fence, ins = S.ev('insideFence');
 G.__seen = G.__seen || {}; const out = [];
 for (const e of G.ents) { if (e.team !== 'n' || e.dead) continue; const i = ins(F, e.x, e.y, 0); const k = e.__id || (e.__id = Math.random().toString(36).slice(2, 6)); const p = G.__seen[k]; if (i && p && !p.in) out.push(`${k} ${e.kind} from ${p.x},${p.y} -> ${Math.round(e.x)},${Math.round(e.y)}`); G.__seen[k] = { in: i, x: Math.round(e.x), y: Math.round(e.y) }; }
 const rg = G.rings[0]; return `t${Math.round(G.t)} rings${G.rings.length} segs${rg ? rg.segs.length : 0} gates${rg ? rg.segs.filter(s => s.gate).length : 0} ENTER ${out.slice(0, 8).join(' | ')}`; })()
