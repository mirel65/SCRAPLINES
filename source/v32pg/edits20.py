# Version 20
E('<title>Scrapline Version 19</title>', '<title>Scrapline Version 20</title>')
E('Beta · Version 19<br>', 'Beta · Version 20<br>')
# ---- the choice sheet at the end of a mission (M.choice): two tall buttons, a label and a note each
E(".deploy{height:54px;", ".choice{display:grid;gap:10px;margin-top:6px}\n.deploy.alt{height:auto;min-height:64px;display:grid;gap:4px;padding:10px 14px;text-align:left}\n.deploy.alt b{font:400 22px/1 var(--f-display);letter-spacing:.06em}\n.deploy.alt small{font:600 13px/1.3 var(--f-ui);letter-spacing:0;color:#2a1708}\n.deploy.alt + .deploy.alt{background:var(--panel-hi);color:var(--bone)}\n.deploy.alt + .deploy.alt small{color:#bdb6a2}\n.deploy{height:54px;")
E("const b = e.target.closest('[data-act],[data-tm],[data-wk],[data-veh]'); if (!b) return; audioInit();",
  "const b = e.target.closest('[data-act],[data-tm],[data-wk],[data-veh],[data-choice]'); if (!b) return; audioInit();\n  if (b.dataset.choice !== undefined) { if (G && G.state === 'over' && G.choice === undefined) { G.choice = b.dataset.choice; sfx('ui'); showEnd(); } return; }")
# ---- allied forces (p_allies.js): updated after our squads, drawn with them, their deaths are not ours
E("obj: 0, groups: {}, ms: {}, spawnQ: [],", "obj: 0, groups: {}, ms: {}, spawnQ: [], allies: [],")
E("  for (const sq of G.squads) updSquad(sq, dt);\n", "  for (const sq of G.squads) updSquad(sq, dt);\n  for (const sq of G.allies) updAllySquad(sq, dt);\n")
E("else if (sq.pony) { ctx.save(); ctx.translate(s.x, s.y); drawPony(s, false); ctx.restore(); } else drawSoldier(s); }\n", "else if (sq.pony) { ctx.save(); ctx.translate(s.x, s.y); drawPony(s, false); ctx.restore(); } else drawSoldier(s); }\n  drawAllies();\n")
E("  if (e.kind === 'soldier') {\n    G.lost++;", "  if (e.kind === 'soldier' && e.squad && e.squad.ally) { allyDown(e); return; }\n  if (e.kind === 'soldier') {\n    G.lost++;")
E("  ctx.fillStyle = up('armor') ? '#5d5b46' : '#66624a'; ctx.beginPath(); ctx.ellipse(0, 0, 4.4, 5.8, 0, 0, TAU); ctx.fill();\n  ctx.fillStyle = '#474532'; rrect(ctx, -5.6, -3, 3, 6, 1); ctx.fill();\n  ctx.fillStyle = '#66624a'; ctx.beginPath(); ctx.ellipse(3, 2.6, 2.4, 1.5, 0, 0, TAU); ctx.fill();\n  ctx.fillStyle = '#4b5037'; ctx.beginPath(); ctx.arc(0.6, 0, 3.4, 0, TAU); ctx.fill();",
  "  const U = sq.uni;\n  ctx.fillStyle = U ? U[0] : up('armor') ? '#5d5b46' : '#66624a'; ctx.beginPath(); ctx.ellipse(0, 0, 4.4, 5.8, 0, 0, TAU); ctx.fill();\n  ctx.fillStyle = U ? U[1] : '#474532'; rrect(ctx, -5.6, -3, 3, 6, 1); ctx.fill();\n  ctx.fillStyle = U ? U[0] : '#66624a'; ctx.beginPath(); ctx.ellipse(3, 2.6, 2.4, 1.5, 0, 0, TAU); ctx.fill();\n  ctx.fillStyle = U ? U[2] : '#4b5037'; ctx.beginPath(); ctx.arc(0.6, 0, 3.4, 0, TAU); ctx.fill();")
# a squad pool entry can carry its own uniform (V20: the ex-Jackal squad that joins after the Treaty of Marren rescue)
E("    const sq = { key: p.key, name: p.name, lead: p.lead, color: p.color, weapon: ty.weapon, type: t.type,", "    const sq = { key: p.key, name: p.name, lead: p.lead, color: p.color, uni: p.uni, weapon: ty.weapon, type: t.type,")
