# ---- V27 base (the release build): see p27_base.js for the why
# a walker that can't get any closer to its hold point stops trying (Old Mule used to twitch in its depot)
E("    } else if (hyp(o.x - m.x, o.y - m.y) > 8) mechGoTo(m, o.x, o.y, spd, dt);",
  "    } else if (hyp(o.x - m.x, o.y - m.y) > 8 && !mechStuck(m, o, dt)) mechGoTo(m, o.x, o.y, spd, dt);")
# the kickabout under the units, the hangar crane over them
E("  if (M.drawExtra) M.drawExtra();\n  for (const e of G.ents) {", "  if (M.drawExtra) M.drawExtra();\n  drawBaseLive();\n  for (const e of G.ents) {")
E("    drawMech(m, false);\n  }\n  drawProjs(); drawBullets();", "    drawMech(m, false);\n  }\n  drawOverUnits();\n  drawProjs(); drawBullets();")
# the HQ picture paints the still players on the pitch (in a mission they're drawn live)
E("  buildMap(founded() ? baseSpec() : SAVE.stage ? lfCaveSpec() : lfValleySpec()); renderGround(); renderBrush();",
  "  BASE_STILL = true; try { buildMap(founded() ? baseSpec() : SAVE.stage ? lfCaveSpec() : lfValleySpec()); renderGround(); renderBrush(); } finally { BASE_STILL = false; }")
# the Mule's footprints from the depot lead to a road (and nothing stands on them)
E("""  // where the Mule has walked in and out: paired foot scuffs from the apron west, then turning south to the cross street
  const rnd = mulberry32(3301);
  const track = [[ax - 4, DEPOT.y], [ax - 60, DEPOT.y + 4], [ax - 110, DEPOT.y + 20]];
  for (let k = 0; k < track.length - 1; k++) {""", """  // where the Mule has walked in and out (V27: all the way to a road, see p27_base.js)
  paintDepotTrack(g, ax);
  const rnd = mulberry32(3301), track = [];
  for (let k = 0; k < track.length - 1; k++) {""")
# the HQ picture: the KYTHITE MINE label sat on top of SUPPLY DEPOT's
E("    if (B_('mine') >= 3) tagAt('KYTHITE MINE', 296, 986, tk);", "    if (B_('mine') >= 3) tagAt('KYTHITE MINE', 196, 1062, tk);   // V27: down by the mine itself, clear of the supply depot's label")
