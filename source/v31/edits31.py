# Version 31 (game 2.0): the Ember Sea expansion. The page keeps its title "Scrapline"; the footer says 2.0.
E('Version 1.3<br>', 'Version 2.0<br>')

# Tesh auxiliaries (camp bands, sq.aux) run ahead of the walker: they must not reach objectives for us
E("const anyUnitNear = (p, r) => G.ents.some(e => (e.kind === 'soldier' || e.kind === 'mech' || e.kind === 'pony' || e.kind === 'veh') && !e.dead && !e.downed && hyp(e.x - p.x, e.y - p.y) < r);",
  "const anyUnitNear = (p, r) => G.ents.some(e => (e.kind === 'soldier' || e.kind === 'mech' || e.kind === 'pony' || e.kind === 'veh') && !e.dead && !e.downed && !(e.squad && e.squad.aux) && hyp(e.x - p.x, e.y - p.y) < r);")
# In the desert, rescued people follow OUR units: a Tesh warrior holding beside them must not pin them in place
E("    const f = nearestFriend(c); if (!f) return;\n    const a = (i / Math.max(1, crew.length)) * TAU",
  "    let f = nearestFriend(c);\n    if (M && M.desert) { f = null; let bd = 1e9; for (const e of G.ents) if ((e.kind === 'soldier' || e.kind === 'mech' || e.kind === 'pony' || e.kind === 'veh') && !e.dead && !e.downed && !(e.squad && e.squad.ally)) { const d = hyp(e.x - c.x, e.y - c.y); if (d < bd) { bd = d; f = e; } } }\n    if (!f) return;\n    const a = (i / Math.max(1, crew.length)) * TAU")
