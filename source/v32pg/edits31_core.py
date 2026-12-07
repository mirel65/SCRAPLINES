# V31 core (the Ember Sea): engine hooks for p31_0_*.js
# save: emberite in the stock and the market, SAVE.desert in new saves, desertFill() on every load path
E("stock: { crude: 0, ore: 0, sand: 0, glass: 0 }, market: newMarket(),", "stock: { crude: 0, ore: 0, sand: 0, glass: 0, ember: 0 }, market: newMarket(),")
E("f: { crude: 1, ore: 1, sand: 1, glass: 1 }, prev: { crude: 1, ore: 1, sand: 1, glass: 1 }", "f: { crude: 1, ore: 1, sand: 1, glass: 1, ember: 1 }, prev: { crude: 1, ore: 1, sand: 1, glass: 1, ember: 1 }")
E("building: [], dayEvent: null, sick: null,", "building: [], dayEvent: null, sick: null, desert: newDesert(),")
E("for (const x of SITES) if (!SAVE.sites[x.id]) SAVE.sites[x.id] = { status: 'unclaimed' }; settleSave(); return; }",
  "for (const x of SITES) if (!SAVE.sites[x.id]) SAVE.sites[x.id] = { status: 'unclaimed' }; desertFill(); settleSave(); return; }")
E("    for (const x of SITES) if (!SAVE.sites[x.id]) SAVE.sites[x.id] = { status: 'unclaimed' };\n    settleSave();",
  "    for (const x of SITES) if (!SAVE.sites[x.id]) SAVE.sites[x.id] = { status: 'unclaimed' };\n    desertFill(); settleSave();")
E("  SAVE = newSave(); seedLandfall();\n}", "  SAVE = newSave(); desertFill(); seedLandfall();\n}")
# entities can carry their own mass, health-bar width and minimap size (the desert beasts do)
E("const mass = e => e.kind === 'mech' ? 12 :", "const mass = e => e.mass ? e.mass : e.kind === 'mech' ? 12 :")
E("e.kind === 'beast' || e.kind === 'hopper' || e.kind === 'jtruck' ? 36 : 12", "e.barW ? e.barW : e.kind === 'beast' || e.kind === 'hopper' || e.kind === 'jtruck' ? 36 : 12")
E("else if (e.team === 'n' && e.seen && (e.hp < e.maxHp || e.kind === 'hopper' ||", "else if (e.team === 'n' && e.seen && (e.hp < e.maxHp || e.barW > 60 || e.kind === 'hopper' ||")
E("e.kind === 'beast' || e.kind === 'hopper' || e.kind === 'jtruck' ? 7 : 4", "e.mmS ? e.mmS : e.kind === 'beast' || e.kind === 'hopper' || e.kind === 'jtruck' ? 7 : 4")
# queued spawns can carry extra fields (varrWave)
E("{ alert: true, last: { x: q.tx + rr(-60, 60), y: q.ty + rr(-60, 60) }, face: Math.atan2(q.ty - q.y, q.tx - q.x) }",
  "Object.assign({ alert: true, last: { x: q.tx + rr(-60, 60), y: q.ty + rr(-60, 60) }, face: Math.atan2(q.ty - q.y, q.tx - q.x) }, q.ex || {})")
# desert heat: walker guns shed heat more slowly
E("m.heat = Math.max(0, m.heat - (m.firing ? 5 : m.over ? 20 : 14) * dt);", "m.heat = Math.max(0, m.heat - (m.firing ? 5 : m.over ? 20 : 14) * dt * dsHeatK());")
# the brief: Varr activity, and the desert note under the team
E("${isJackalC(c) ? 'Jackal' : 'Oskai'} activity", "${dsFoeName(c)} activity")
E("garrisonNames()} are already at the base and fight too.</p>` : ''}", "garrisonNames()} are already at the base and fight too.</p>` : ''}${dsBriefNote(c)}")
# render: the desert ground layer (fires, sounders, the Deepmaw's wake) and the weather over the fog
E("  if (M.drawExtra) M.drawExtra();", "  if (M.drawExtra) M.drawExtra();\n  if (G.ds) dsDrawGround();")
E("ctx.imageSmoothingEnabled = true; blit(fogCv, FOG_C);", "ctx.imageSmoothingEnabled = true; blit(fogCv, FOG_C);\n  if (G.ds) dsDrawWeather();")
# a fallen red-stone tower leaves red rubble
E("stone: t.stone, kstone: t.kstone });", "stone: t.stone, kstone: t.kstone, rstone: t.rstone });")
# contract chips for the two desert clients
E(".c-type.dawn{background:#cfc4a0;color:#2a2414}", ".c-type.dawn{background:#cfc4a0;color:#2a2414}\n.c-type.ember{background:#c8663a;color:#1d0c05}\n.c-type.tesh{background:#3f4a8a;color:#efe3c8}")
