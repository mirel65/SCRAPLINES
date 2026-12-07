# Version 20: the Hussard, our third walker (p_hussard.js), engine hooks
# the Hussard draws itself
E("  if (m.model === 'jackrabbit') { drawJackrabbit(m, wreck); return; }\n", "  if (m.model === 'jackrabbit') { drawJackrabbit(m, wreck); return; }\n  if (m.model === 'hussard') { drawHussard(m, wreck); return; }\n")
# its arm cannons fire from the bores drawn at the end of each forearm; heavier casings; low-ammo call at 40 shells
E("  const gx = m.model === 'jackrabbit' ? JR_ARM.x : 40, gy = m.model === 'jackrabbit' ? JR_ARM.y : 17;\n",
  "  const gx = m.model === 'jackrabbit' ? JR_ARM.x : m.model === 'hussard' ? HS_ARM.x : 40, gy = m.model === 'jackrabbit' ? JR_ARM.y : m.model === 'hussard' ? HS_ARM.y : 17;\n")
E("  if (m.ammo === 100) sayKey('lowAmmo', {}, 2);\n", "  if (m.ammo === (m.model === 'hussard' ? 40 : 100)) sayKey('lowAmmo', {}, 2);\n")
# cannon shells burst where they stop: a bullet can carry boom: [radius, damage]
E("type: wp.type || 'bullet', foe: !!(src && src.team === 'n') });", "type: wp.type || 'bullet', foe: !!(src && src.team === 'n'), boom: wp.boom });")
E("    else if (b.left <= 0) { b.done = true; if (Math.random() < 0.45) fx({ type: 'puff', x: b.x, y: b.y, r: 2, c: '96,86,66', life: 0.4 }); }\n  }\n  G.bullets = G.bullets.filter(b => !b.done);",
  "    else if (b.left <= 0) { b.done = true; if (Math.random() < 0.45) fx({ type: 'puff', x: b.x, y: b.y, r: 2, c: '96,86,66', life: 0.4 }); }\n    if (b.done && b.boom) shellBurst(b);\n  }\n  G.bullets = G.bullets.filter(b => !b.done);")
# its rockets leave the shoulder pods and hit twice as wide and twice as hard as the Mule's
E("  const x = m.x - Math.sin(a) * 9 * side - Math.cos(a) * 6, y = m.y + Math.cos(a) * 9 * side - Math.sin(a) * 6;\n  G.projs.push({ kind: 'rocket', x, y, a: Math.atan2(s.ty - y, s.tx - x) + rr(-0.5, 0.5), sp: 120, t: 0, tx: s.tx + rr(-30, 30), ty: s.ty + rr(-30, 30) });",
  "  const hz = m.model === 'hussard', po = hz ? HS_POD.y : 9, pb = hz ? -HS_POD.x : 6;\n  const x = m.x - Math.sin(a) * po * side - Math.cos(a) * pb, y = m.y + Math.cos(a) * po * side - Math.sin(a) * pb;\n  G.projs.push({ kind: 'rocket', x, y, a: Math.atan2(s.ty - y, s.tx - x) + rr(-0.5, 0.5), sp: 120, t: 0, tx: s.tx + rr(-30, 30), ty: s.ty + rr(-30, 30), R: hz ? HS_ROCKET.R : 40, D: hz ? HS_ROCKET.D : 70, big: hz });")
E("if (hyp(p.tx - p.x, p.ty - p.y) < 12 || p.t > 2.4 || (CAVE && caveClr(p.x, p.y) < 0)) { p.done = true; explode(p.x, p.y, 40, 70, 2); }",
  "if (hyp(p.tx - p.x, p.ty - p.y) < 12 || p.t > 2.4 || (CAVE && caveClr(p.x, p.y) < 0)) { p.done = true; explode(p.x, p.y, p.R || 40, p.D || 70, 2); }")
E("      ctx.fillStyle = '#bdb8a6'; rrect(ctx, -4, -1.7, 9, 3.4, 1.6); ctx.fill(); ctx.restore();\n",
  "      if (p.big) ctx.scale(1.4, 1.4);\n      ctx.fillStyle = '#bdb8a6'; rrect(ctx, -4, -1.7, 9, 3.4, 1.6); ctx.fill(); ctx.restore();\n")
# the pilot talks as HUSSARD: walker lines are written for MULE and rewritten here, like the Jackrabbit's
E("  if (who === 'MULE' && G && G.mech && G.mech.model === 'jackrabbit') {",
  "  if (who === 'MULE' && G && G.mech && G.mech.model === 'hussard') { who = 'HUSSARD'; text = text.replace(/Old Mule/g, 'the Hussard').replace(/\\bMule\\b/g, 'Hussard').replace(/^the Hussard/, 'The Hussard'); }\n  if (who === 'MULE' && G && G.mech && G.mech.model === 'jackrabbit') {")
# an autocannon report: heavier and lower than the machine guns
E("    case 'mg': noiseS(", "    case 'acan': noiseS(0.16, 'lowpass', 900, 0.8, 0.4 * v); tone('sine', 130, 52, 0.13, 0.2 * v); noiseS(0.05, 'bandpass', 1800, 1, 0.12 * v); break;\n    case 'mg': noiseS(")
E("  return (m.hold ? 'HOLD ' : '') + m.ammo + ' rds';", "  return (m.hold ? 'HOLD ' : '') + m.ammo + (m.model === 'hussard' ? ' shells' : ' rds');")
# a cannon shell in flight: a hot round at the head of its tracer
E("ctx.lineWidth = b.w; ctx.beginPath(); ctx.moveTo(b.x - b.dx * b.len, b.y - b.dy * b.len); ctx.lineTo(b.x, b.y); ctx.stroke(); }",
  "ctx.lineWidth = b.w; ctx.beginPath(); ctx.moveTo(b.x - b.dx * b.len, b.y - b.dy * b.len); ctx.lineTo(b.x, b.y); ctx.stroke(); if (b.boom) { ctx.fillStyle = 'rgba(255,196,110,.95)'; ctx.beginPath(); ctx.arc(b.x, b.y, 2.4, 0, TAU); ctx.fill(); } }")
