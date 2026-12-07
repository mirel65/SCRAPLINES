# V20 random jobs (p_rescue.js, p_outpost.js, p_sanctum.js): contract chips for the Treaty of Marren and the Order of the Long Dawn
E(".c-type.venn{background:#7e3f4c;color:#f3dfe2}", ".c-type.venn{background:#7e3f4c;color:#f3dfe2}\n.c-type.treaty{background:#8a5a3e;color:#f5e6d3}\n.c-type.dawn{background:#cfc4a0;color:#2a2414}")
# natives do not go looking for a friendly unit flagged hidden (the castaways behind their barricade before the rush)
E("    if (e.team !== 'p' || e.dead || e.downed || e.kind === 'wall') continue;\n", "    if (e.team !== 'p' || e.dead || e.downed || e.kind === 'wall' || e.hidden) continue;\n")
