# Version 16
E('<title>Scrapline Version 15</title>', '<title>Scrapline Version 16</title>')
E('Beta · Version 15<br>', 'Beta · Version 16<br>')
# ---- vehicles ride in the squad system next to the Ponies
E("e.kind === 'mech' || e.kind === 'pony')", "e.kind === 'mech' || e.kind === 'pony' || e.kind === 'veh')", 6)
E("(e.kind === 'soldier' || e.kind === 'pony') && e.squad.hold", "(e.kind === 'soldier' || e.kind === 'pony' || e.kind === 'veh') && e.squad.hold")
E("hitE.kind !== 'mech' && hitE.kind !== 'pony') fx(", "hitE.kind !== 'mech' && hitE.kind !== 'pony' && hitE.kind !== 'veh') fx(")
E("e.kind === 'pony' ? 3 : 1;", "e.kind === 'pony' ? 3 : e.kind === 'veh' ? 11 : 1;")
E("(e.kind === 'soldier' || e.kind === 'pony' || e.kind === 'crew')", "(e.kind === 'soldier' || e.kind === 'pony' || e.kind === 'veh' || e.kind === 'crew')")
E("if (sq.pony) updPony(s, sq, dt); else updSoldier(s, sq, dt);", "if (sq.veh) updVehicle(s, sq, dt); else if (sq.pony) updPony(s, sq, dt); else updSoldier(s, sq, dt);")
E("if (sq.pony) { ctx.save(); ctx.translate(s.x, s.y); drawPony(s, false); ctx.restore(); } else drawSoldier(s);", "if (sq.veh) { ctx.save(); ctx.translate(s.x, s.y); drawVehicle(s, false); ctx.restore(); } else if (sq.pony) { ctx.save(); ctx.translate(s.x, s.y); drawPony(s, false); ctx.restore(); } else drawSoldier(s);")
E("if (u.pony) { const s0 = u.members[0];", "if (u.pony || u.veh) { const s0 = u.members[0];")
# ---- the brief: one vehicle slot
E("const b = e.target.closest('[data-act],[data-tm],[data-wk]'); if (!b) return; audioInit();", "const b = e.target.closest('[data-act],[data-tm],[data-wk],[data-veh]'); if (!b) return; audioInit();")
E("  if (b.dataset.wk !== undefined) {", "  if (b.dataset.veh !== undefined) { const k = b.dataset.veh || null; if (!briefC || vehBanned(briefC) || (k && !vehUsable(k))) return; vehSel = k; sfx('ui'); renderTeam(); return; }\n  if (b.dataset.wk !== undefined) {")
E("if (a === 'deploy') startMission(briefC, teamSel.slice(), walkerSel);", "if (a === 'deploy') startMission(briefC, teamSel.slice(), walkerSel, vehSel);")
E("function startMission(c, keys, wk) {", "function startMission(c, keys, wk, veh) {")
E("CTX.walker = c.kind === 'landfall' ? 'mule' : wk !== undefined ? wk : defaultWalker();", "CTX.walker = c.kind === 'landfall' ? 'mule' : wk !== undefined ? wk : defaultWalker();\n  CTX.vehicle = vehBanned(c) ? null : veh !== undefined ? (veh && vehUsable(veh) ? veh : null) : defaultVehicle(c);")
E("force: 0.38 + 0.16 * (CTX.team.length + (m.id === 'base' ? SAVE.garrison.length : 0))", "force: 0.38 + 0.16 * (CTX.team.length + (m.id === 'base' ? SAVE.garrison.length : 0) + (CTX.vehicle ? 1 : 0))")
# ---- props: collect them while the ground is painted, then stand them up as objects
E("function mapCanvases() { mmCv.height = Math.round(mmCv.width * MAP_H / MAP_W); mmCv.style.height = Math.round(56 * MAP_H / MAP_W) + 'px'; renderGround(); renderBrush(); renderMini(); initFog(); }",
  "function mapCanvases() { mmCv.height = Math.round(mmCv.width * MAP_H / MAP_W); mmCv.style.height = Math.round(56 * MAP_H / MAP_W) + 'px'; PROP_SINK = []; try { renderGround(); } finally { const pl = PROP_SINK; PROP_SINK = null; spawnProps(pl); } renderBrush(); renderMini(); initFog(); }")
E("  updProjs(dt); updBullets(dt);", "  updProjs(dt); updBullets(dt); updBurns(dt);")
E("  for (const e of G.ents) if (e.team === 'n' && e.seen && inView(e)) drawNative(e);", "  for (const e of G.ents) if (e.kind === 'prop' && !e.dead && e.x > V.x0 - 70 && e.x < V.x1 + 70 && e.y > V.y0 - 70 && e.y < V.y1 + 70) drawPropE(e);\n  for (const e of G.ents) if (e.team === 'n' && e.seen && inView(e)) drawNative(e);")
E("    else if (e.kind === 'soldier') c = e.squad.color;", "    else if (e.kind === 'soldier') c = e.squad.color;\n    else if (e.kind === 'veh') { c = e.squad.color; s = 6; }")
# the drop zone: crates, the med box and the lander are objects
E("""  g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(-140, -36, 36, 30); g.fillStyle = '#4b4d38'; g.fillRect(-144, -40, 36, 30);
  g.fillStyle = 'rgba(230,223,203,.55)'; g.font = '600 8px "IBM Plex Mono", monospace'; g.textAlign = 'center'; g.fillText('MED', -126, -22);
  for (const [x, y] of [[-118, 30], [-104, 30], [-118, 44], [96, -64], [110, -64]]) drawCrate(g, x, y);
  g.restore();
  drawLander(g, L, rot);""", """  g.restore();
  prop(g, 'medbox', DZ.x - 126, DZ.y - 25);
  for (const [x, y] of [[-118, 30], [-104, 30], [-118, 44], [96, -64], [110, -64]]) prop(g, 'crate', DZ.x + x, DZ.y + y);
  prop(g, 'lander', L.x, L.y, { a: rot });""")
E(".tm:disabled{cursor:default}", ".tm:disabled{cursor:default}\n.tm-h{grid-column:1/-1;margin:6px 0 -1px;font:500 10.5px/1.2 var(--f-mono);letter-spacing:.08em;text-transform:uppercase;color:var(--dim)}\n.tm-h:first-child{margin-top:0}")
