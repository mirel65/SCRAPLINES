# Version 10 edits: the Jackals
E('<title>Scrapline Version 9</title>', '<title>Scrapline Version 10</title>')
E('Beta · Version 9<br>', 'Beta · Version 10<br>')
E('.c-type.retake{background:var(--danger);color:#1d0806}', '.c-type.retake{background:var(--danger);color:#1d0806}\n.c-type.jackal{background:#a0482e;color:#f3e3c8}')
# spawning: a Vahlen roster becomes a Jackal one
E("function spawnNative(kind, x, y, group, extra) {\n  const d = NAT[kind];", "function spawnNative(kind, x, y, group, extra) {\n  if (G.foe === 'jackals' && JACKAL_OF[kind]) kind = JACKAL_OF[kind];\n  const d = NAT[kind];")
E("const list = [...Array(s).fill('spear'), ...Array(a).fill('archer'), ...Array(b).fill('beast')];", "const list = foeWave(s, a, b);")
# AI
E("  n.cd -= dt; n.reveal -= dt; n.pause -= dt; n.lunge = Math.max(0, n.lunge - dt * 3);", "  n.cd -= dt; n.reveal -= dt; n.pause -= dt; n.lunge = Math.max(0, n.lunge - dt * 3);\n  if (n.stun > 0) { stunTick(n, dt); return; }")
E("    const run = D.run * (n.inBrush ? 0.85 : 1);\n    if (n.kind === 'spear') {", "    const run = D.run * (n.inBrush ? 0.85 : 1);\n    if (JACKAL_KINDS.has(n.kind)) { updJackal(n, t, tp, nr, dt, de, dx, dy, dc, ang, run); return; }\n    if (n.kind === 'spear') {")
E("    if (n.kind === 'beast' && e.kind === 'soldier') sc += 60;", "    if (n.kind === 'beast' && e.kind === 'soldier') sc += 60;\n    if (n.kind === 'hopper' && e.kind === 'mech') sc -= 70;")
E("  if (best && G.rings.length && n.kind !== 'archer') {", "  if (best && G.rings.length && !RANGED_N.has(n.kind)) {")
# bullets: Jackal rounds hit our side; cover stops some rounds both ways
E("dmg: wp.dmg, len: wp.len, w: wp.w, src, luck: Math.random() });", "dmg: wp.dmg, len: wp.len, w: wp.w, src, luck: Math.random(), type: wp.type || 'bullet', foe: !!(src && src.team === 'n') });")
E("      if (e.team !== 'n' || e.dead || e.kind === 'wall' || (e.perch && b.luck < 0.4)) continue;", "      if (e.team !== (b.foe ? 'p' : 'n') || e.dead || e.downed || e.kind === 'wall' || (e.perch && b.luck < 0.4)) continue;")
E("    if (hitE) { b.done = true; damage(hitE, b.dmg, 'bullet', b.src); fx({ type: 'puff', x: b.x, y: b.y, r: 2.2, c: '70,96,88', life: 0.3 }); }",
  "    if (hitE && (hitE.kind === 'soldier' || hitE.kind === 'crew' || hitE.kind === 'outlaw' || hitE.kind === 'gunner') && b.luck < (b.foe ? 0.45 : 0.35) && inCover(hitE)) { b.done = true; fx({ type: 'puff', x: b.x, y: b.y, r: 2.4, c: '138,120,83', life: 0.45 }); }\n"
  "    else if (hitE) { b.done = true; damage(hitE, b.dmg, b.type || 'bullet', b.src); if (b.foe && !hitE.fixed && hitE.kind !== 'mech') fx({ type: 'puff', x: b.x, y: b.y, r: 2.4, c: '120,40,34', life: 0.35 }); else if (b.foe || hitE.kind === 'hopper') { for (let i = 0; i < 2; i++) fx({ type: 'spark', x: b.x, y: b.y, vx: rr(-70, 70), vy: rr(-70, 70), drag: 0.1, life: 0.18, c: '240,220,170', layer: 1 }); } else fx({ type: 'puff', x: b.x, y: b.y, r: 2.2, c: '70,96,88', life: 0.3 }); }")
E("if (block.ref && !block.ref.dead) damage(block.ref, b.dmg, 'bullet', b.src);", "if (block.ref && !block.ref.dead && block.ref.team !== (b.foe ? 'n' : 'p')) damage(block.ref, b.dmg, 'bullet', b.src);")
# explosions stun the Hopper and don't shove it
E("      damage(e, dmg * f * (e.fixed ? wallMul : 1), 'blast', null);\n      if (!e.dead && !e.fixed && !e.perch && e.kind !== 'beast') {",
  "      damage(e, dmg * f * (e.fixed ? wallMul : 1), 'blast', null);\n      if (e.kind === 'hopper' && dmg > 0 && !e.dead) hopperStun(e);\n      if (!e.dead && !e.fixed && !e.perch && e.kind !== 'beast' && e.kind !== 'hopper') {")
E("  e.dead = true;\n  if (e.team === 'n') { G.kills++;", "  if (e.kind === 'hopper') { killHopper(e); return; }\n  e.dead = true;\n  if (e.team === 'n') { G.kills++;")
E("const mass = e => e.kind === 'mech' ? 12 : e.kind === 'beast' ? 10 : 1;", "const mass = e => e.kind === 'mech' ? 12 : e.kind === 'beast' ? 10 : e.kind === 'hopper' ? 8 : 1;")
E("if (n.kind !== 'beast' && !n.fixed && !n.dead) { const a = Math.atan2(n.y - m.y, n.x - m.x); n.x += Math.cos(a) * 14;", "if (n.kind !== 'beast' && n.kind !== 'hopper' && !n.fixed && !n.dead) { const a = Math.atan2(n.y - m.y, n.x - m.x); n.x += Math.cos(a) * 14;")
# drawing
E("  if (n.kind === 'beast') { drawBeast(n); ctx.restore(); return; }", "  if (n.kind === 'beast') { drawBeast(n); ctx.restore(); return; }\n  if (JACKAL_KINDS.has(n.kind)) { if (n.kind === 'hopper') drawHopper(n, false); else drawGunman(n); ctx.restore(); return; }")
E("  } else if (f.kind === 'beast') {", "  } else if (f.kind === 'outlaw' || f.kind === 'gunner') { drawJackalCorpse(f);\n  } else if (f.kind === 'beast') {")
E("  for (const w of G.wrecks) { if (w.kind === 'mech') drawMech(w, true);", "  for (const w of G.wrecks) { if (w.kind === 'hopper') { ctx.save(); ctx.translate(w.x, w.y); drawHopper(w, true); ctx.restore(); } else if (w.kind === 'mech') drawMech(w, true);")
E("ctx.strokeStyle = b.w > 1.5 ? 'rgba(255,214,150,.95)' : 'rgba(255,232,190,.92)';", "ctx.strokeStyle = b.foe ? 'rgba(255,150,110,.92)' : b.w > 1.5 ? 'rgba(255,214,150,.95)' : 'rgba(255,232,190,.92)';")
E("    else if (e.team === 'n' && e.seen && e.hp < e.maxHp) bar(e.x, e.y - e.r - 6, e.kind === 'beast' ? 36 : 12, e.hp / e.maxHp, '#d9574c');",
  "    else if (e.team === 'n' && e.seen && (e.hp < e.maxHp || e.kind === 'hopper')) { bar(e.x, e.y - e.r - 6, e.kind === 'beast' || e.kind === 'hopper' ? 36 : 12, e.hp / e.maxHp, '#d9574c'); if (e.stun > 0) { ctx.fillStyle = '#e8c870'; ctx.fillText('STUNNED', e.x, e.y - e.r - 10); } }")
E("c = '#d9574c'; s = e.kind === 'beast' ? 7 : 4;", "c = JACKAL_KINDS.has(e.kind) ? '#e07a5a' : '#d9574c'; s = e.kind === 'beast' || e.kind === 'hopper' ? 7 : 4;")
# radio
E("  let pool = (M && M.lines && M.lines[key]) || LINES[key];", "  const FL = G.foe && FOE_LINES[G.foe];\n  let pool = (FL && FL[key]) || (M && M.lines && M.lines[key]) || LINES[key];")
E("if (seen && !n.seen && !n.flee) { newContact = n; if (n.kind === 'beast') beast = n; }", "if (seen && !n.seen && !n.flee) { newContact = n; if (n.kind === 'beast' || n.kind === 'hopper') beast = n; }")
E("  if (beast && !G.beastSaid) {", "  if (newContact && G.foe === 'jackals' && !G.jTip && G.state === 'play') { G.jTip = true; say('TIP', 'Jackals shoot back. Squads behind sandbags or barricades dodge about half their rounds.', 0); }\n  if (beast && !G.beastSaid) {")
