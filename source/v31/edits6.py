# Version 6 engine edits (applied after the Version 4 and 5 edits)
E('<title>Scrapline Version 5</title>', '<title>Scrapline Version 6</title>')
E('Beta · Version 5<br>', 'Beta · Version 6<br>')
E('<div id="heat-state">500 RDS</div>', '<div id="heat-state">300 RDS</div>')
# ---- html / css: market tab and yard strip
E('''        <button data-tab="sites">Sites</button>
        <button data-tab="army">Army</button>''', '''        <button data-tab="sites">Sites</button>
        <button data-tab="market">Market</button>
        <button data-tab="army">Army</button>''')
E('''      <figure class="view">''', '''      <div class="yard" id="hq-yard"></div>
      <figure class="view">''')
E('.tabs{position:sticky;top:0;z-index:2;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));', '.tabs{position:sticky;top:0;z-index:2;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));')
E('.tabs button{height:38px;border:0;border-radius:5px;background:transparent;color:var(--dim);font:700 13px/1 var(--f-ui);letter-spacing:.1em;', '.tabs button{height:38px;border:0;border-radius:5px;background:transparent;color:var(--dim);font:700 12.5px/1 var(--f-ui);letter-spacing:.04em;')
E('/* sheets */', '''.yard{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px;margin-top:-4px}
.yard span{display:grid;gap:4px;padding:6px 7px;border:1px solid var(--line);border-radius:5px;min-width:0}
.yard small{display:flex;align-items:center;gap:5px;font:600 10px/1 var(--f-ui);letter-spacing:.08em;text-transform:uppercase;color:var(--dim);white-space:nowrap;overflow:hidden}
.yard b{font:600 12.5px/1 var(--f-mono);color:var(--bone);font-variant-numeric:tabular-nums;white-space:nowrap}
.yard span.none{opacity:.5}
.yard[hidden]{display:none}
.rdot{display:inline-block;flex:none;width:8px;height:8px;border-radius:2px;margin-right:6px;vertical-align:0}
.yard .rdot{margin-right:0}
.u-buy small{display:block;margin-top:3px;font:500 9.5px/1.1 var(--f-mono);color:var(--dim);white-space:nowrap}
.upg.mk h4,.upg.order h4{display:flex;align-items:center}
.upg.mk p.sub{margin-top:3px;font-size:13px;color:var(--dim)}
.upg.order{border-color:rgba(138,184,110,.45)}
b.up{color:var(--ok);font:600 12px/1 var(--f-mono);margin-left:3px}
b.dn{color:var(--danger);font:600 12px/1 var(--f-mono);margin-left:3px}
.view figcaption{top:8px;bottom:auto;max-width:calc(100% - 150px)}
.view figcaption.low{top:auto;bottom:8px;max-width:none}
b.flat{color:var(--dim)}
b.ok{color:var(--ok);font-weight:600}
.cards.two .card-all{grid-column:-2 / -1;grid-row:1 / span 2}
.yard-l div span:last-child{display:inline-flex;align-items:center}

/* sheets */''')
# ---- caves that open onto the jungle (the Kessel Spur maps)
E("  const k = CAVE ? 0.75 : 1;", "  const k = CAVE && !CAVE.out ? 0.75 : 1;")
E("  if (SPEC.cave) { renderCave(); return; }", "  if (SPEC.cave && !SPEC.cave.out) { renderCave(); return; }")
E("|| !!G.tour || !!CAVE;", "|| !!G.tour || !!(CAVE && !CAVE.out);")
E("  if (CAVE && SPEC.cave.exits) { let b = null, bd = 1e9; for (const [x, y] of SPEC.cave.exits) { const d = hyp(x - e.x, y - e.y); if (d < bd) { bd = d; b = { x, y }; } } return b; }",
  "  if (CAVE && SPEC.cave.exits) { const ex = SPEC.cave.exits, inside = CAVE.out && inMountain(e.x, e.y); let pool = CAVE.out ? ex.filter(p => (p[2] === 'cave') === inside) : ex; if (!pool.length) pool = ex; let b = null, bd = 1e9; for (const [x, y] of pool) { const d = hyp(x - e.x, y - e.y); if (d < bd) { bd = d; b = { x, y }; } } return b; }")
# ---- gunfire is muffled by solid rock
E("    if (n.team !== 'n' || n.dead || n.flee || n.fixed) continue;\n    if (hyp(n.x - x, n.y - y) > R) continue;", "    if (n.team !== 'n' || n.dead || n.flee || n.fixed) continue;\n    const dd = hyp(n.x - x, n.y - y); if (dd > R || (CAVE && dd > R * 0.45 && !caveLine(x, y, n.x, n.y, 1))) continue;")
# ---- natives in a den hold it: noise outside the den does not draw them out, only what they can see
E("  if (n.alert && n.last) {\n    if (n.keep)", "  if (n.alert && n.last) {\n    if (n.den && hyp(n.last.x - n.den.x, n.last.y - n.den.y) > n.den.r) n.last = { x: n.home.x, y: n.home.y };\n    if (n.keep)")
# ---- fleeing natives that get wedged somewhere out of sight just slip away
E("    moveDir(n, n.fleeTo.x, n.fleeTo.y, D.run * 1.05, dt);", "    moveDir(n, n.fleeTo.x, n.fleeTo.y, D.run * 1.05, dt);\n    if (!n.fs) n.fs = { x: n.x, y: n.y, t: G.t }; else if (G.t - n.fs.t > 5) { if (!n.seen && hyp(n.x - n.fs.x, n.y - n.fs.y) < 14) { n.dead = true; G.fled++; return; } n.fs = { x: n.x, y: n.y, t: G.t }; }")
# ---- waves can come from mission-specific points (tunnel mouths, open map edges)
E("  const anchors = w.dirs.map(edgePoint);", "  const anchors = w.dirs.map(d => M && M.edgeAt ? M.edgeAt(d) : edgePoint(d));")
E("    G.spawnQ.push({ at: G.t + rr(0, 4) + (kind === 'beast' ? 2 : 0), kind, gid, x: an.x + (an.h ? off : rr(-10, 10)), y: an.y + (an.h ? rr(-10, 10) : off), tx: target.x, ty: target.y });",
  "    const j = an.j; G.spawnQ.push({ at: G.t + rr(0, 4) + (kind === 'beast' ? 2 : 0), kind, gid, x: an.x + (j !== undefined ? rr(-j, j) : an.h ? off : rr(-10, 10)), y: an.y + (j !== undefined ? rr(-j, j) : an.h ? rr(-10, 10) : off), tx: target.x, ty: target.y });")
# ---- squad cards: two rows when the garrison joins a base defence
E("  box.style.gridTemplateColumns = `repeat(${G.squads.length + 1}, minmax(0, 1fr)) 42px`; box.classList.toggle('tight', G.squads.length > 2);",
  "  const nU = G.squads.length + 1, cols = nU > 5 ? Math.ceil(nU / 2) : nU; box.style.gridTemplateColumns = `repeat(${cols}, minmax(0, 1fr)) 42px`; box.classList.toggle('tight', cols > 3); box.classList.toggle('two', nU > 5);")
