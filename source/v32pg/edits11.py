# Version 11 edits
E('<title>Scrapline Version 10</title>', '<title>Scrapline Version 11</title>')
E('Beta · Version 10<br>', 'Beta · Version 11<br>')
# ---- walls: bullets from the other side hit them; our turrets still fire over our own walls
E("      if (o.team === 'n') blockers.push({ x, y, r: K.th, ref: e });", "      blockers.push({ x, y, r: K.th, ref: e, team: o.team });")
E("    for (let k = 0; k <= m; k++) { const t = k / m; obstacles.push({ x: s.ax + (s.bx - s.ax) * t, y: s.ay + (s.by - s.ay) * t, r: K.th, wallE: e, pass: s.gate ? o.team : null }); }",
  "    for (let k = 0; k <= m; k++) { const t = k / m, x = s.ax + (s.bx - s.ax) * t, y = s.ay + (s.by - s.ay) * t; obstacles.push({ x, y, r: K.th, wallE: e, pass: s.gate ? o.team : null }); blockers.push({ x, y, r: K.th, ref: e, team: o.team }); }")
E("    for (const o of blockers) {\n", "    for (const o of blockers) {\n      if (o.team && o.team === (b.foe ? 'n' : 'p')) continue;\n      if (!b.foe && b.luck >= 0.4 && o.ref && o.ref.kind === 'tower') continue; // rounds that can reach the shooter on top are not stopped by the tower\n")
E("  wire:     { hp: 260,  gateHp: 260,  th: 5,  armor: { arrow: 1, spear: 0.8, melee: 0.35, beast: 0.1 } },", "  wire:     { hp: 260,  gateHp: 260,  th: 5,  armor: { arrow: 1, spear: 0.8, melee: 0.35, beast: 0.1, gun: 0.3, shell: 0.1 } },")
E("  palisade: { hp: 450,  gateHp: 650,  th: 9,  armor: { arrow: 1, spear: 0.75, melee: 0.45, beast: 0.2 } },", "  palisade: { hp: 450,  gateHp: 650,  th: 9,  armor: { arrow: 1, spear: 0.75, melee: 0.45, beast: 0.2, gun: 0.5, shell: 0.2 } },")
E("  scrap:    { hp: 1300, gateHp: 1700, th: 10, armor: { arrow: 1, spear: 0.85, melee: 0.55, beast: 0.3 } },", "  scrap:    { hp: 1300, gateHp: 1700, th: 10, armor: { arrow: 1, spear: 0.85, melee: 0.55, beast: 0.3, gun: 0.7, shell: 0.4 } },")
E("  fortress: { hp: 2600, gateHp: 3400, th: 12, armor: { arrow: 1, spear: 0.9, melee: 0.65, beast: 0.4 } },", "  fortress: { hp: 2600, gateHp: 3400, th: 12, armor: { arrow: 1, spear: 0.9, melee: 0.65, beast: 0.4, gun: 0.85, shell: 0.6 } },")
E("  vahlen:   { hp: 650,  gateHp: 1100, th: 9,  armor: { bullet: 0.85, kick: 0, blast: 0 } },", "  vahlen:   { hp: 650,  gateHp: 1100, th: 9,  armor: { bullet: 0.5, kick: 0, blast: 0 } },\n  jscrap:   { hp: 1000, gateHp: 1500, th: 10, armor: { bullet: 0.55, kick: 0.2, blast: 0 } },")
E("    const pal = e.style === 'vahlen' || e.style === 'palisade' ?", "    const pal = e.style === 'jscrap' ? ['#5a5c55', '#6b4a32', '#3c3d38'] : e.style === 'vahlen' || e.style === 'palisade' ?")
E("  const st = e.style;", "  const st = e.style === 'jscrap' ? 'scrap' : e.style;")
# ---- walkers shoot walls and gates when told to attack them (or walk up and kick them)
E("if (tgt.fixed) { const wp2 = tgt.kind === 'wall' ? wallPoint(tgt, m) : tgt; if (hitDist(tgt, m.x, m.y) > m.r + 3) mechGoTo(m, wp2.x, wp2.y, spd, dt); tgt = null; }",
  "if (tgt.fixed) { const wp2 = tgt.kind === 'wall' ? wallPoint(tgt, m) : tgt; if (hitDist(tgt, m.x, m.y) > (m.ammo > 0 ? mw(m).range * 0.75 : m.r + 3)) mechGoTo(m, wp2.x, wp2.y, spd, dt); }")
# ---- every walker weapon reference goes through mw(m): the Mule's rotary cannons or the Ox's autocannon
i0 = src.index('function mechFire(m) {'); i1 = src.index('function launchRocket(m) {')
src = src[:i0] + src[i0:i1].replace('G.weap.mg', 'mw(m)') + src[i1:]
i0 = src.index('function pilotAim(m) {'); i1 = src.index('function pickOwn(w, tol) {')
src = src[:i0] + src[i0:i1].replace('G.weap.mg', 'mw(m)') + src[i1:]
E("ctx.lineTo(m.x + Math.cos(m.aim) * G.weap.mg.range, m.y + Math.sin(m.aim) * G.weap.mg.range);", "ctx.lineTo(m.x + Math.cos(m.aim) * mw(m).range, m.y + Math.sin(m.aim) * mw(m).range);")
E("if (G.mode !== 'pilot' && m.burst >= 10) { m.burst = 0; m.burstPause = 0.8; }", "if (G.mode !== 'pilot' && m.burst >= 10) { m.burst = 0; m.burstPause = 0.8; }")
E("  const mx = m.x + ca * 40 - sa * 17 * m.side, my = m.y + sa * 40 + ca * 17 * m.side;", "  const mx = m.x + ca * 40 - sa * 17 * m.side, my = m.y + sa * 40 + ca * 17 * m.side;")
E("function drawMech(m, wreck) {\n", "function drawMech(m, wreck) {\n  if (m.model === 'jackrabbit') { drawJackrabbit(m, wreck); return; }\n")
E("    G.wrecks.push({ kind: 'mech', x: e.x, y: e.y, face: e.face, aim: e.aim, legT: 0, moving: false, spin: 0, heat: 0 });", "    G.wrecks.push({ kind: 'mech', model: e.model, x: e.x, y: e.y, face: e.face, aim: e.aim, legT: 0, moving: false, spin: 0, heat: 0 });")
# ---- Pony walkers ride in the squad system
E("  if (e.kind === 'hopper') { killHopper(e); return; }", "  if (KILL_SPECIAL[e.kind]) { KILL_SPECIAL[e.kind](e); return; }")
E("  for (const s of sq.members) if (!s.dead) updSoldier(s, sq, dt);", "  for (const s of sq.members) if (!s.dead) { if (sq.pony) updPony(s, sq, dt); else updSoldier(s, sq, dt); }")
E("  for (const sq of G.squads) for (const s of sq.members) if (!s.dead && inView(s)) drawSoldier(s);", "  for (const sq of G.squads) for (const s of sq.members) if (!s.dead && inView(s)) { if (sq.pony) { ctx.save(); ctx.translate(s.x, s.y); drawPony(s, false); ctx.restore(); } else drawSoldier(s); }")
E("  for (const w of G.wrecks) { if (w.kind === 'hopper') { ctx.save(); ctx.translate(w.x, w.y); drawHopper(w, true); ctx.restore(); } else if (w.kind === 'mech')", "  for (const w of G.wrecks) { if (WRECK_DRAW[w.kind]) { ctx.save(); ctx.translate(w.x, w.y); WRECK_DRAW[w.kind](w, true); ctx.restore(); } else if (w.kind === 'mech')")
E("  if (e.kind === 'soldier' && e.squad.hold && type !== 'bullet')", "  if ((e.kind === 'soldier' || e.kind === 'pony') && e.squad.hold && type !== 'bullet')")
E("if (b.foe && !hitE.fixed && hitE.kind !== 'mech') fx(", "if (b.foe && !hitE.fixed && hitE.kind !== 'mech' && hitE.kind !== 'pony') fx(")
# ---- HUD: no walker card when none deployed, Pony cards show hull
E("  const nU = G.squads.length + 1, cols", "  const nU = G.squads.length + (G.mech.absent ? 0 : 1), cols")
E("  [G.mech, ...G.squads].forEach((u, i) => {", "  [...(G.mech.absent ? [] : [G.mech]), ...G.squads].forEach((u, i) => {")
E("${u.members ? u.name : 'Mule'}</span>", "${u.members ? u.name : WALKERS[u.model || 'mule'].short}</span>")
E("    if (u.members) { const live = u.members.filter(s => !s.dead);", "    if (u.pony) { const s0 = u.members[0]; f = s0.dead ? 0 : s0.hp / s0.maxHp; st = a ? (u.hold ? 'HOLD' : Math.ceil(f * 100) + '% hull') : 'WRECKED'; }\n    else if (u.members) { const live = u.members.filter(s => !s.dead);")
E("  el.bP.disabled = m.dead || m.downed;", "  el.bP.disabled = m.dead || m.downed; el.bP.hidden = !!m.absent;")
E("'Tap where Old Mule should put the salvo'", "`Tap where ${WALKERS[m.model || 'mule'].name} should put the salvo`")
# ---- radio: lines written for the Mule's pilot come from the Ox when the Ox is out
E("function say(who, text, prio = 1) {\n", "function say(who, text, prio = 1) {\n  if (who === 'MULE' && G && G.mech && G.mech.model === 'jackrabbit') { who = 'JACKRABBIT'; text = text.replace(/Old Mule/g, 'the Jackrabbit').replace(/\\bMule\\b/g, 'Jackrabbit').replace(/^the Jackrabbit/, 'The Jackrabbit'); }\n")

# ---- the Goliath, convoy trucks and fuel tanks hook into the native systems
E("  if (n.stun > 0) { stunTick(n, dt); return; }", "  if (n.kind === 'jtruck') { updJTruck(n, dt); return; }\n  if (n.parked) { n.moving = false; return; }\n  if (n.stun > 0) { stunTick(n, dt); return; }")
E("      if (e.kind === 'hopper' && dmg > 0 && !e.dead) hopperStun(e);", "      if ((e.kind === 'hopper' || e.kind === 'goliath') && dmg > 0 && !e.dead) hopperStun(e);")
E("e.kind !== 'beast' && e.kind !== 'hopper') {", "e.kind !== 'beast' && e.kind !== 'hopper' && e.kind !== 'goliath' && e.kind !== 'jtruck') {")
E("    if (n.kind === 'hopper' && e.kind === 'mech') sc -= 70;", "    if ((n.kind === 'hopper' || n.kind === 'goliath') && e.kind === 'mech') sc -= 70;")
E("e.kind === 'hopper' ? 8 : 1;", "e.kind === 'hopper' ? 8 : e.kind === 'goliath' ? 14 : e.kind === 'jtruck' ? 12 : e.kind === 'pony' ? 3 : 1;")
E("n.kind !== 'beast' && n.kind !== 'hopper' && !n.fixed", "n.kind !== 'beast' && n.kind !== 'hopper' && n.kind !== 'goliath' && n.kind !== 'jtruck' && !n.fixed")
E("if (n.kind === 'hopper') drawHopper(n, false); else drawGunman(n); ctx.restore(); return; }", "if (n.kind === 'hopper') drawHopper(n, false); else if (n.kind === 'goliath') drawGoliath(n, false); else if (n.kind === 'jtruck') drawJTruck(n, false); else drawGunman(n); ctx.restore(); return; }")
E("(e.hp < e.maxHp || e.kind === 'hopper')", "(e.hp < e.maxHp || e.kind === 'hopper' || e.kind === 'goliath')")
E("e.kind === 'beast' || e.kind === 'hopper' ? 36 : 12, e.hp / e.maxHp, '#d9574c');", "e.kind === 'goliath' ? 54 : e.kind === 'beast' || e.kind === 'hopper' || e.kind === 'jtruck' ? 36 : 12, e.hp / e.maxHp, '#d9574c');")
E("s = e.kind === 'beast' || e.kind === 'hopper' ? 7 : 4;", "s = e.kind === 'goliath' ? 9 : e.kind === 'beast' || e.kind === 'hopper' || e.kind === 'jtruck' ? 7 : 4;")
E("if (n.kind === 'beast' || n.kind === 'hopper') beast = n;", "if (n.kind === 'beast' || n.kind === 'hopper' || n.kind === 'goliath') beast = n;")
E("    } else if (p.kind === 'bomb') {\n      if (p.t >= p.T)", "    } else if (p.kind === 'gshell') {\n      const k = Math.min(1, p.t / p.T); p.x = p.sx + (p.tx - p.sx) * k; p.y = p.sy + (p.ty - p.sy) * k;\n      if (k >= 1) { p.done = true; blastP(p.x, p.y, 30, 45); }\n    } else if (p.kind === 'bomb') {\n      if (p.t >= p.T)")
E("    } else if (p.kind === 'bomb') {\n      const k = Math.min(1, p.t / p.T);\n      ctx.fillStyle", "    } else if (p.kind === 'gshell') {\n      const a = Math.atan2(p.ty - p.sy, p.tx - p.sx); ctx.strokeStyle = 'rgba(255,200,140,.5)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(p.x - Math.cos(a) * 14, p.y - Math.sin(a) * 14); ctx.lineTo(p.x, p.y); ctx.stroke(); ctx.fillStyle = '#ffd9a0'; ctx.beginPath(); ctx.arc(p.x, p.y, 2.6, 0, TAU); ctx.fill();\n    } else if (p.kind === 'bomb') {\n      const k = Math.min(1, p.t / p.T);\n      ctx.fillStyle")
E("  ctx.save(); ctx.translate(-3, 0); ctx.scale(0.95, 0.95); ctx.strokeStyle = '#7d603e'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-6, 4); ctx.lineTo(18, 5); ctx.stroke(); drawNativeBody(); ctx.restore();", "  if (!n.wild) { ctx.save(); ctx.translate(-3, 0); ctx.scale(0.95, 0.95); ctx.strokeStyle = '#7d603e'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-6, 4); ctx.lineTo(18, 5); ctx.stroke(); drawNativeBody(); ctx.restore(); }")
# rounds aimed at a tower shooter: the unlucky ones hit the tower, the rest can hit the shooter
E("e.kind === 'wall' || (e.perch && b.luck < 0.4)) continue;", "e.kind === 'wall' || (e.perch && b.luck < 0.4) || (e.kind === 'tower' && e.archer && !e.archer.dead && b.luck >= 0.4)) continue;")
# Ponies count as our units for reaching points, beacons and covering a hauler
E("const anyUnitNear = (p, r) => G.ents.some(e => (e.kind === 'soldier' || e.kind === 'mech') &&", "const anyUnitNear = (p, r) => G.ents.some(e => (e.kind === 'soldier' || e.kind === 'mech' || e.kind === 'pony') &&")
E("const escort = G.ents.some(e => (e.kind === 'soldier' || e.kind === 'mech')", "const escort = G.ents.some(e => (e.kind === 'soldier' || e.kind === 'mech' || e.kind === 'pony')")
