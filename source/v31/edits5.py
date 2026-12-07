# Version 5 engine edits (applied after the Version 4 edits)
# ---- html / css
E('<figure class="view"><canvas id="hq-view" aria-label="Map view"></canvas><figcaption id="hq-cap">Home base</figcaption></figure>',
  '<figure class="view"><canvas id="hq-view" aria-label="Map view"></canvas><figcaption id="hq-cap">Home base</figcaption><button class="walk" id="hq-walk">Walk the base</button></figure>')
E('/* sheets */', '''.view .walk{position:absolute;right:8px;top:8px;height:34px;padding:0 12px;border:1px solid rgba(220,178,78,.6);border-radius:5px;background:rgba(8,11,10,.84);color:var(--hazard);font:700 12px/1 var(--f-ui);letter-spacing:.12em;text-transform:uppercase}
.site-view{display:block;width:100%;aspect-ratio:1.3;border-radius:6px;border:1px solid var(--line);background:#141a17}
.site .walk-site{height:40px;font-size:12.5px}
.site p.recon{color:var(--dim);font-size:14px}

/* sheets */''')
# ---- map system
E("  SPEC = spec; MAP_W = spec.w; MAP_H = spec.h; FW = Math.ceil(MAP_W / FOG_C); FH = Math.ceil(MAP_H / FOG_C);",
  "  SPEC = spec; MAP_W = spec.w; MAP_H = spec.h; FW = Math.ceil(MAP_W / FOG_C); FH = Math.ceil(MAP_H / FOG_C);\n  buildCave();")
E("  const clearOf = (x, y, r) => {\n    for (const c of clears)", "  const clearOf = (x, y, r) => {\n    if (spec.noTree && spec.noTree(x, y, r)) return false;\n    for (const c of clears)")
E("  const N = spec.treeN || 190;", "  const N = spec.treeN ?? 190;")
E("  const BN = brush.length + (spec.brushN || 50);", "  const BN = brush.length + (spec.brushN ?? 50);")
E("    if (clears.some(c => hyp(x - c[0], y - c[1]) < c[2] * 0.75 + r)) continue;", "    if (spec.noTree && spec.noTree(x, y, r)) continue;\n    if (clears.some(c => hyp(x - c[0], y - c[1]) < c[2] * 0.75 + r)) continue;")
E("function renderGround() {\n  const c = document.createElement('canvas');", "function renderGround() {\n  if (SPEC.cave) { renderCave(); return; }\n  const c = document.createElement('canvas');")
E("  for (const s of SPEC.streams || []) if (polyDist(e.x, e.y, s.pts) < s.w / 2) {", "  for (const s of SPEC.streams || []) if (polyDist(e.x, e.y, s.pts) < s.w / 2) {\n    if (e.canoe) return 1.3;")
# ---- fog
E("  vis.fill(0);", "  if (G.noFog) { vis.fill(1); explored.fill(1); fctx.clearRect(0, 0, FW, FH); for (const n of G.ents) if (n.team === 'n' && !n.fixed) n.seen = true; return; }\n  vis.fill(0);")
E("  for (const [x, y, r] of src) markCircle(vis, x, y, r, explored);", "  for (const [x, y, r] of src) CAVE ? castVision(x, y, r) : markCircle(vis, x, y, r, explored);")
E("""    if (n.team !== 'n' || n.dead) continue;
    let seen = false;
    for (const [x, y, r] of src) { const dd = hyp(n.x - x, n.y - y); if (dd < r && (!n.inBrush || dd < 75 || n.reveal > 0)) { seen = true; break; } }""",
"""    if (n.team !== 'n' || n.dead || n.fixed) continue;
    let seen = false;
    const cv = !CAVE || cellVisible(n.x, n.y);
    for (const [x, y, r] of src) { const dd = hyp(n.x - x, n.y - y); if (cv && dd < r && (!n.inBrush || dd < 75 || n.reveal > 0) && !(G.rings.length && occluded(x, y, n))) { seen = true; break; } }""")
# ---- helpers
E("const visible = n => !!n.seen;", "const visible = n => n.fixed ? true : !!n.seen;")
E("function hitDist(e, x, y) { if (e.kind === 'hauler') {", "function hitDist(e, x, y) { if (e.kind === 'wall') return segDist(x, y, e.ax, e.ay, e.bx, e.by) - e.th; if (e.kind === 'hauler') {")
E("const nativesNear = (e, r) => G.ents.some(n => n.team === 'n' && !n.dead && !n.flee && hitDist(e, n.x, n.y) < r);", "const nativesNear = (e, r) => G.ents.some(n => n.team === 'n' && !n.dead && !n.flee && !n.fixed && hitDist(e, n.x, n.y) < r);")
E("function nearestEdge(e) {\n  const o = [", "function nearestEdge(e) {\n  if (CAVE && SPEC.cave.exits) { let b = null, bd = 1e9; for (const [x, y] of SPEC.cave.exits) { const d = hyp(x - e.x, y - e.y); if (d < bd) { bd = d; b = { x, y }; } } return b; }\n  const o = [")
E("    if (hyp(o.x - tx, o.y - ty) < o.r + 1) continue;", "    if (o.pass === e.team || hyp(o.x - tx, o.y - ty) < o.r + 1) continue;")
E("function moveDir(e, tx, ty, speed, dt, face = true) {\n  const s = steer(e, tx, ty); if (!s) return;",
  "function moveDir(e, tx, ty, speed, dt, face = true, noRoute = false) {\n  if (e.perch) return;\n  if (!noRoute) { const w = routePoint(e, tx, ty); if (w) { tx = w.x; ty = w.y; } }\n  const s = steer(e, tx, ty); if (!s) return;")
E("function mechGoTo(m, tx, ty, spd, dt) { const s = steer(m, tx, ty);", "function mechGoTo(m, tx, ty, spd, dt) { const w = routePoint(m, tx, ty); if (w) { tx = w.x; ty = w.y; } const s = steer(m, tx, ty);")
E("""  if (pref && !pref.dead && !pref.flee && visible(pref) && dist(src, pref) < range + pref.r) return pref;
  let best = null, bd = range;
  for (const e of G.ents) { if (e.team !== 'n' || e.dead || e.flee || !visible(e)) continue; const d = hyp(e.x - src.x, e.y - src.y) - e.r; if (d < bd) { bd = d; best = e; } }""",
"""  if (pref && !pref.dead && !pref.flee && visible(pref) && (pref.fixed ? hitDist(pref, src.x, src.y) : dist(src, pref) - pref.r) < range) return pref;
  let best = null, bd = range;
  for (const e of G.ents) { if (e.team !== 'n' || e.dead || e.flee || e.fixed || !visible(e)) continue; const d = hyp(e.x - src.x, e.y - src.y) - e.r; if (d < bd && (!CAVE || caveLine(src.x, src.y, e.x, e.y, 1))) { bd = d; best = e; } }""")
E("    if (n.team !== 'n' || n.dead || n.flee) continue;\n    if (hyp(n.x - x, n.y - y) > R) continue;", "    if (n.team !== 'n' || n.dead || n.flee || n.fixed) continue;\n    if (hyp(n.x - x, n.y - y) > R) continue;")
E("dmg: wp.dmg, len: wp.len, w: wp.w, src });", "dmg: wp.dmg, len: wp.len, w: wp.w, src, luck: Math.random() });")
E("""function updBullets(dt) {
  for (const b of G.bullets) {
    let hitT = Math.min(b.sp * dt, b.left), hitE = null, block = false;
    for (const e of G.ents) {
      if (e.team !== 'n' || e.dead) continue;""", """function updBullets(dt) {
  for (const b of G.bullets) {
    let hitT = Math.min(b.sp * dt, b.left), hitE = null, block = null;
    const rockT = CAVE ? caveRayT(b.x, b.y, b.dx, b.dy, hitT) : Infinity;
    if (rockT < hitT) hitT = rockT;
    for (const e of G.ents) {
      if (e.team !== 'n' || e.dead || e.kind === 'wall' || (e.perch && b.luck < 0.4)) continue;""")
E("      const q = ox * ox + oy * oy - t * t; if (q < o.r * o.r) { const h = t - Math.sqrt(o.r * o.r - q); if (h >= 0 && h < hitT) { hitT = h; hitE = null; block = true; } }",
  "      const q = ox * ox + oy * oy - t * t; if (q < o.r * o.r) { const h = t - Math.sqrt(o.r * o.r - q); if (h >= 0 && h < hitT) { hitT = h; hitE = null; block = o; } }")
E("""    else if (block) { b.done = true; fx({ type: 'puff', x: b.x, y: b.y, r: 2, c: '92,76,54', life: 0.4 }); }""",
  """    else if (block) { b.done = true; if (block.ref && !block.ref.dead) damage(block.ref, b.dmg, 'bullet', b.src); fx({ type: 'puff', x: b.x, y: b.y, r: 2, c: '92,76,54', life: 0.4 }); }
    else if (rockT !== Infinity && rockT <= hitT + 0.01) { b.done = true; fx({ type: 'puff', x: b.x, y: b.y, r: 2.2, c: '90,82,70', life: 0.45 }); }""")
E("""function explode(x, y, R, dmg) {
  for (const e of G.ents) {
    if (e.dead || e.team === 'p' || e.downed) continue;
    const d = hyp(e.x - x, e.y - y) - e.r;
    if (d < R) {
      const f = 1 - 0.6 * clamp(d / R, 0, 1);
      damage(e, dmg * f, 'blast', null);
      if (!e.dead && e.kind !== 'beast')""", """function explode(x, y, R, dmg, wallMul = 1) {
  for (const e of G.ents) {
    if (e.dead || e.team === 'p' || e.downed) continue;
    const d = hitDist(e, x, y);
    if (d < R) {
      const f = 1 - 0.6 * clamp(d / R, 0, 1);
      damage(e, dmg * f * (e.fixed ? wallMul : 1), 'blast', null);
      if (!e.dead && !e.fixed && !e.perch && e.kind !== 'beast')""")
# ---- damage
E("  const ar = ARMOR[e.kind]; if (ar) amt *= 1 - (ar[type] || 0);", "  const ar = e.armor || ARMOR[e.kind]; if (ar) amt *= 1 - (ar[type] || 0);")
E("  if (e.team === 'n') { e.reveal = Math.max(e.reveal, 1.5); if (!e.alert && src) alertNative(e, src.x, src.y); }",
  "  if (e.team === 'n' && !e.fixed) { e.reveal = Math.max(e.reveal, 1.5); if (!e.alert && src) alertNative(e, src.x, src.y); }\n  if (e.kind === 'tower' && e.archer && !e.archer.dead && !e.archer.alert && src) alertNative(e.archer, src.x, src.y);")
E("function kill(e) {\n  e.hp = 0;", "function kill(e) {\n  e.hp = 0;\n  if (e.kind === 'wall') { killWall(e); return; }\n  if (e.kind === 'tower') { killTower(e); return; }")
# ---- natives
E("  for (const e of G.ents) if (e.team === 'n' && !e.dead && e.group === gid) {\n    e.flee = true;", "  for (const e of G.ents) if (e.team === 'n' && !e.dead && e.group === gid && !e.perch) {\n    e.flee = true;")
E("    if (e.team !== 'p' || e.dead || e.downed) continue;\n    if (n.wary", "    if (e.team !== 'p' || e.dead || e.downed || e.kind === 'wall') continue;\n    if (n.wary")
E("  if (best) { n.wary = false; if (!n.alert) alertNative(n, best.x, best.y);", "  if (best && G.rings.length && n.kind !== 'archer') { const rt = ringRoute(n, best.x, best.y); if (rt && rt.wall) best = rt.wall; }\n  if (best) { n.wary = false; if (!n.alert) alertNative(n, best.x, best.y);")
E("    if (n.x < -40 || n.x > MAP_W + 40 || n.y < -40 || n.y > MAP_H + 40) { n.dead = true; G.fled++; }",
  "    if (n.x < -40 || n.x > MAP_W + 40 || n.y < -40 || n.y > MAP_H + 40 || (CAVE && hyp(n.x - n.fleeTo.x, n.y - n.fleeTo.y) < 40)) { n.dead = true; G.fled++; }")
E("  if ((n.brushT -= dt) <= 0) { n.brushT = 0.25; n.inBrush = inBrush(n.x, n.y); }", "  if ((n.brushT -= dt) <= 0) { n.brushT = 0.25; n.inBrush = inBrush(n.x, n.y); if (n.canoe) n.wet = inWater(n.x, n.y); }")
E("""    const dx = t.x - n.x, dy = t.y - n.y, dc = hyp(dx, dy) || 1, de = hitDist(t, n.x, n.y) - n.r, ang = Math.atan2(dy, dx);""",
  """    const tp = t.kind === 'wall' ? wallPoint(t, n) : t, nr = t.kind === 'wall';
    const dx = tp.x - n.x, dy = tp.y - n.y, dc = hyp(dx, dy) || 1, de = hitDist(t, n.x, n.y) - n.r, ang = Math.atan2(dy, dx);""")
E("      if (n.javelin && de > 22 && de < 60 && n.cd <= 0) { n.windup = 0.5; n.javelin = false; return; }\n      if (de > 4) moveDir(n, t.x, t.y, run, dt);",
  "      if (n.javelin && de > 22 && de < 60 && n.cd <= 0 && (!CAVE || caveLine(n.x, n.y, t.x, t.y, 1))) { n.windup = 0.5; n.javelin = false; return; }\n      if (de > 4) moveDir(n, tp.x, tp.y, run, dt, true, nr);")
E("""      if (de > 130) { n.draw = 0; moveDir(n, t.x, t.y, run, dt); }
      else if (de < 55 && !t.fixed) {""", """      const range = n.perch ? 210 : 130, los = !CAVE || caveLine(n.x, n.y, t.x, t.y, 1);
      if (de > range || !los) { n.draw = 0; if (n.keep && !n.keep.segs.every(s => s.dead)) { const kp = keepPoint(n.keep, t); moveDir(n, kp.x, kp.y, run, dt, true, true); } else moveDir(n, t.x, t.y, run, dt); }
      else if (de < 55 && !t.fixed && !n.perch && !n.keep) {""")
E("      if (de > 5) moveDir(n, t.x, t.y, de < 120 ? 95 : run, dt);", "      if (de > 5) moveDir(n, tp.x, tp.y, de < 120 ? 95 : run, dt, true, nr);")
E("""    if (hyp(n.last.x - n.x, n.last.y - n.y) > 24) moveDir(n, n.last.x, n.last.y, D.run * 0.8, dt);""",
  """    if (n.keep) { const kp = keepPoint(n.keep, n.last); if (hyp(kp.x - n.x, kp.y - n.y) > 12) moveDir(n, kp.x, kp.y, D.run * 0.8, dt, true, true); }
    else if (hyp(n.last.x - n.x, n.last.y - n.y) > 24) moveDir(n, n.last.x, n.last.y, D.run * 0.8, dt);""")
E("""    if (hyp(p[0] - n.x, p[1] - n.y) < 10) { n.ri += n.rdir; if (n.ri < 0 || n.ri >= n.route.length) { n.rdir = -n.rdir; n.ri += 2 * n.rdir; } }
    else moveDir(n, p[0], p[1], D.walk, dt);""", """    if (hyp(p[0] - n.x, p[1] - n.y) < (n.canoe ? 24 : 10)) { n.ri += n.rdir; if (n.ri < 0 || n.ri >= n.route.length) { if (n.routeEnd) { const re = n.routeEnd; n.route = null; n.routeEnd = null; alertNative(n, re.x, re.y); return; } n.rdir = -n.rdir; n.ri += 2 * n.rdir; } }
    else moveDir(n, p[0], p[1], n.canoe ? 70 : D.walk, dt);""")
# ---- player units
E("      else { tgt = o.target; if (dist(m, tgt) > G.weap.mg.range * 0.85 || !tgt.seen) mechGoTo(m, tgt.x, tgt.y, spd, dt); }",
  "      else { tgt = o.target; if (tgt.fixed) { const wp2 = tgt.kind === 'wall' ? wallPoint(tgt, m) : tgt; if (hitDist(tgt, m.x, m.y) > m.r + 3) mechGoTo(m, wp2.x, wp2.y, spd, dt); tgt = null; } else if (dist(m, tgt) > G.weap.mg.range * 0.85 || !tgt.seen) mechGoTo(m, tgt.x, tgt.y, spd, dt); }")
E("    const t = m.target && !m.target.dead && visible(m.target) && dist(m, m.target) < G.weap.mg.range + m.target.r ? m.target : null;",
  "    const t = m.target && !m.target.dead && visible(m.target) && dist(m, m.target) < G.weap.mg.range + m.target.r && (!CAVE || caveLine(m.x, m.y, m.target.x, m.target.y, 1)) ? m.target : null;")
E("""      if (n.team !== 'n' || n.dead) continue;
      if (hyp(n.x - m.x, n.y - m.y) < m.r + n.r + 6) {
        damage(n, n.kind === 'beast' ? 25 : 34, 'kick', m);
        if (n.kind !== 'beast' && !n.dead) {""", """      if (n.team !== 'n' || n.dead || n.perch) continue;
      if (n.fixed ? hitDist(n, m.x, m.y) < m.r + 7 : hyp(n.x - m.x, n.y - m.y) < m.r + n.r + 6) {
        damage(n, n.fixed ? 90 : n.kind === 'beast' ? 25 : 34, 'kick', m);
        if (n.kind !== 'beast' && !n.fixed && !n.dead) {""")
E("  m.salvo = { n: 4, t: 0, tx, ty }; m.rockets--;", "  if (CAVE) { const c = caveClampTarget(m.x, m.y, tx, ty); tx = c.x; ty = c.y; }\n  m.salvo = { n: 4, t: 0, tx, ty }; m.rockets--;")
E("  G.projs.push({ kind: 'nade', sx: th.x, sy: th.y, x: th.x, y: th.y, tx, ty, t: 0, T: 0.6 + Math.min(bd, R) / 300, h: 0 });",
  "  if (CAVE) { const c = caveClampTarget(th.x, th.y, tx, ty); tx = c.x; ty = c.y; }\n  G.projs.push({ kind: 'nade', sx: th.x, sy: th.y, x: th.x, y: th.y, tx, ty, t: 0, T: 0.6 + Math.min(bd, R) / 300, h: 0, breach: sq.type === 'breach' });")
E("    if (dist(s, o.target) > wp.range * 0.8 || !o.target.seen) {", "    if ((o.target.fixed ? hitDist(o.target, s.x, s.y) : dist(s, o.target)) > wp.range * 0.8 || !visible(o.target)) {")
E("    if (s.cd <= 0 && s.aimT <= 0 && Math.abs(angDiff(s.face, a)) < 0.1) {", "    if (s.cd <= 0 && s.aimT <= 0 && Math.abs(angDiff(s.face, a)) < 0.1 && (!CAVE || caveLine(s.x, s.y, t.x, t.y, 1))) {")
# ---- projectiles & physics
E("      if (hyp(p.tx - p.x, p.ty - p.y) < 12 || p.t > 2.4) { p.done = true; explode(p.x, p.y, 40, 70); }",
  "      if (hyp(p.tx - p.x, p.ty - p.y) < 12 || p.t > 2.4 || (CAVE && caveClr(p.x, p.y) < 0)) { p.done = true; explode(p.x, p.y, 40, 70, 2); }")
E("""  const mob = G.ents.filter(e => !e.dead && !e.fixed);
  for (const e of mob) for (const o of obstacles) {
    const dx = e.x - o.x""", """  const mob = G.ents.filter(e => !e.dead && !e.fixed && !e.perch);
  for (const e of mob) for (const o of obstacles) {
    if (o.pass === e.team) continue;
    const dx = e.x - o.x""")
E("  for (const e of mob) { const pad = e.team === 'n' ? 60 : 0;", "  if (CAVE) for (const e of mob) caveConstrain(e);\n  for (const e of mob) { const pad = e.team === 'n' ? 60 : 0;")
# ---- drawing
E("""  shadow(1.5, 2.5, 7, 6); ctx.rotate(n.face);
  const st = Math.sin(n.walk * 1.3) * 2.2;""", """  if (n.wet) { ctx.save(); ctx.rotate(n.face); ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(3, 3, 21, 6, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#4a3a26'; ctx.beginPath(); ctx.ellipse(0, 0, 21, 6, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#2e2416'; ctx.beginPath(); ctx.ellipse(0, 0, 16, 3.5, 0, 0, TAU); ctx.fill(); ctx.restore(); }
  shadow(1.5, 2.5, 7, 6); ctx.rotate(n.face);
  const st = n.wet ? 0 : Math.sin(n.walk * 1.3) * 2.2;""")
E("function drawTurret(t, wreck) {\n  ctx.save(); ctx.translate(t.x, t.y); shadow(3, 4, 13, 12);",
  "function drawTurret(t, wreck) {\n  ctx.save(); ctx.translate(t.x, t.y);\n  if (t.tower) { ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(-12, -10, 34, 34); ctx.fillStyle = wreck ? '#2a2b27' : '#4a4c45'; ctx.fillRect(-17, -17, 34, 34); ctx.strokeStyle = '#2b2c28'; ctx.lineWidth = 2; ctx.strokeRect(-17, -17, 34, 34); hazard(ctx, -17, 13, 34, 4); }\n  shadow(3, 4, 13, 12);")
E("    else if (e.kind === 'bld' && e.hp < e.maxHp) bar(", "    else if ((e.kind === 'wall' || e.kind === 'tower') && e.hp < e.maxHp) bar(e.x, e.y - 18, e.kind === 'wall' ? 44 : 28, e.hp / e.maxHp, e.team === 'n' ? '#d9a35a' : hpCol(e.hp / e.maxHp));\n    else if (e.kind === 'bld' && e.hp < e.maxHp) bar(")
E("""    if (e.team === 'n') { if (!e.seen) continue; c = '#d9574c'; s = e.kind === 'beast' ? 7 : 4; }""",
  """    if (e.kind === 'wall' || e.kind === 'tower') { if (e.team === 'n' && !isExplored(e.x, e.y)) continue; c = e.team === 'p' ? '#979c90' : '#a07c4c'; s = e.kind === 'tower' ? 5 : 3.5; }
    else if (e.team === 'n') { if (!e.seen) continue; c = '#d9574c'; s = e.kind === 'beast' ? 7 : 4; }""")
# ---- input
E("  for (const n of G.ents) { if (n.team !== 'n' || !n.seen || n.flee) continue; const d = hyp(n.x - w.x, n.y - w.y) - n.r; if (d < tol && d < bd) { bd = d; best = n; } }",
  "  for (const n of G.ents) { if (n.team !== 'n' || n.flee || (n.fixed ? !isExplored(n.x, n.y) : !n.seen)) continue; const d = hitDist(n, w.x, w.y) - (n.fixed ? 6 : 0); if (d < tol && d < bd) { bd = d; best = n; } }")
