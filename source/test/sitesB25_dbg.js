(() => { const S = window.__S(), G = S.G; if (!G || !G.ms || !G.ms.L) return null; const L = G.ms.L, F = L.fence, ins = S.ev('insideFence');
 const foes = G.ents.filter(e => e.team === 'n' && !e.dead && !e.flee), inF = foes.filter(e => ins(F, e.x, e.y, 0));
 const alive = G.squads.map(q => q.members.filter(s => !s.dead).length).join('');
 const walls = G.rings.map(rg => rg.segs.filter(s => s.dead && !s.buried).map(s => [Math.round(s.x), Math.round(s.y)])).flat();
 const near = G.squads.length ? foes.map(e => [Math.round(e.x), Math.round(e.y), e.kind]).sort((a, b) => Math.hypot(a[0] - 970, a[1] - 700) - Math.hypot(b[0] - 970, b[1] - 700)).slice(0, 4) : [];
 const tur = G.ents.filter(e => e.kind === 'turret').map(e => e.dead ? 'X' : Math.round(e.hp)).join(',');
 return `t${Math.round(G.t)} sq${alive} mech${G.mech ? Math.round(G.mech.hp) : '-'} foes${foes.length} in${inF.length} tur[${tur}] dead walls ${JSON.stringify(walls)} near ${JSON.stringify(near)}`; })()
