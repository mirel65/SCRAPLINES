# Version 19
E('<title>Scrapline Version 18</title>', '<title>Scrapline Version 19</title>')
E('Beta · Version 18<br>', 'Beta · Version 19<br>')
# the planet is Hesper and the natives are the Oskai (display text only; internal ids such as 'vahlen' stay)
E('Scrapline Contracting · Planet Vahl</p>', 'Scrapline Contracting · Planet Hesper</p>')
# ---- clients on the contract board: a colour per client, and type chips for the new kinds of work
E(".c-type.jackal{background:#a0482e;color:#f3e3c8}", ".c-type.jackal{background:#a0482e;color:#f3e3c8}\n.c-type.colony{background:#b9a76a;color:#1d1a0c}\n.c-type.frd{background:#cfdcd9;color:#14201e}\n.c-type.venn{background:#7e3f4c;color:#f3dfe2}\n.c-cl{display:inline-flex;align-items:center;gap:6px;text-align:right}\n.c-cl i{flex:none;display:block;width:7px;height:7px;border-radius:50%}")
# ---- engine hooks for the V19 missions
# the last kind of damage that landed (Old Hollowtusk's tusks shatter if an explosion finishes it)
E("  e.hp -= amt; e.hitT = G.t;\n", "  e.hp -= amt; e.hitT = G.t; e.lastHit = type;\n")
# Old Hollowtusk runs its own update and drawing
E("  if (n.kind === 'jtruck') { updJTruck(n, dt); return; }", "  if (n.kind === 'jtruck') { updJTruck(n, dt); return; }\n  if (n.kind === 'bull') { updBull(n, dt); return; }")
E("  if (n.kind === 'beast') { drawBeast(n); ctx.restore(); return; }", "  if (n.kind === 'beast') { drawBeast(n); ctx.restore(); return; }\n  if (n.kind === 'bull') { drawBull(n, false); ctx.restore(); return; }")
E("e.kind === 'beast' ? 10 :", "e.kind === 'beast' ? 10 : e.kind === 'bull' ? 18 :")
E("e.kind !== 'beast' && e.kind !== 'hopper' && e.kind !== 'goliath' && e.kind !== 'bulwark' && e.kind !== 'jtruck') {", "e.kind !== 'beast' && e.kind !== 'bull' && e.kind !== 'hopper' && e.kind !== 'goliath' && e.kind !== 'bulwark' && e.kind !== 'jtruck') {")
E("bar(e.x, e.y - e.r - 6, e.kind === 'goliath' || e.kind === 'bulwark' ? 54 :", "bar(e.x, e.y - e.r - 6, e.kind === 'goliath' || e.kind === 'bulwark' || e.kind === 'bull' ? 54 :")
E("    else if (e.kind === 'bld' && e.hp < e.maxHp) bar(e.x, e.y - e.r - 12, e.type === 'cmd' ? 70 : 50, e.hp / e.maxHp, hpCol(e.hp / e.maxHp));\n    else if (e.kind === 'hauler')",
  "    else if (e.kind === 'bld' && e.hp < e.maxHp) bar(e.x, e.y - e.r - 12, e.type === 'cmd' ? 70 : 50, e.hp / e.maxHp, hpCol(e.hp / e.maxHp));\n    else if (e.kind === 'hab' && e.hp < e.maxHp) bar(e.x, e.y - e.r - 10, e.type === 'lodge' ? 64 : 40, e.hp / e.maxHp, hpCol(e.hp / e.maxHp));\n    else if (e.kind === 'hauler')")
E("    else if (e.kind === 'bld') { c = e.type === 'cmd' ? '#dcb24e' : '#b9a77a'; s = e.type === 'cmd' ? 9 : 7; }", "    else if (e.kind === 'bld') { c = e.type === 'cmd' ? '#dcb24e' : '#b9a77a'; s = e.type === 'cmd' ? 9 : 7; }\n    else if (e.kind === 'hab') { c = '#c9b878'; s = e.type === 'lodge' ? 9 : 6; }")
E("s = e.kind === 'goliath' || e.kind === 'bulwark' ? 9 :", "s = e.kind === 'goliath' || e.kind === 'bulwark' || e.kind === 'bull' ? 10 :")
# a hauler can carry the Venn crate instead of ore; settlers can wear their own colours
E("  if (!dn) { const rnd = mulberry32(h.id || 3);", "  if (h.cargo === 'venn') drawVennCrate(-12, 0, 0.95); else if (!dn && h.cargo !== 'empty') { const rnd = mulberry32(h.id || 3);")
E("ctx.fillStyle = c.civ ? '#5d6e7a' : '#a0602c';", "ctx.fillStyle = c.col || (c.civ ? '#5d6e7a' : '#a0602c');")
# Old Hollowtusk goes for the walker first, like the Jackal walkers do
E("if ((n.kind === 'hopper' || n.kind === 'goliath' || n.kind === 'bulwark') && e.kind === 'mech') sc -= 70;", "if ((n.kind === 'hopper' || n.kind === 'goliath' || n.kind === 'bulwark' || n.kind === 'bull') && e.kind === 'mech') sc -= 70;\n    if (n.kind === 'bull' && e.kind === 'veh') sc -= 40;")
