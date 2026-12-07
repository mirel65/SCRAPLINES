# V20 fortress fork: the Drumhold's dry-stone walls and towers (wall style 'vstone', towers with t.stone)
E("  jscrap:   { hp: 1000, gateHp: 1500, th: 10, armor: { bullet: 0.55, kick: 0.2, blast: 0 } },",
  "  jscrap:   { hp: 1000, gateHp: 1500, th: 10, armor: { bullet: 0.55, kick: 0.2, blast: 0 } },\n  vstone:   { hp: 1500, gateHp: 2200, th: 12, armor: { bullet: 0.8, kick: 0.35, blast: 0 } },")
E("  } else if (st === 'wire') {\n", "  } else if (st === 'vstone') {\n    stoneWallBody(L, T, rnd, e);\n  } else if (st === 'wire') {\n")
E("ctx.fillStyle = st === 'vahlen' ? '#3a2c1c' : st === 'wire'", "ctx.fillStyle = st === 'vahlen' || st === 'vstone' ? '#3a2c1c' : st === 'wire'")
E("ctx.fillStyle = st === 'vahlen' ? '#2a2016' : '#2b2c28'; for (const x of [g0 - 3, g0 + gw - 3])", "ctx.fillStyle = st === 'vahlen' || st === 'vstone' ? '#2a2016' : '#2b2c28'; for (const x of [g0 - 3, g0 + gw - 3])")
E("const pal = e.style === 'jscrap' ? ['#5a5c55', '#6b4a32', '#3c3d38'] :", "const pal = e.style === 'vstone' ? ['#5d584e', '#6b655a', '#4f3d27'] : e.style === 'jscrap' ? ['#5a5c55', '#6b4a32', '#3c3d38'] :")
E("function drawNTower(t, dead) {\n", "function drawNTower(t, dead) {\n  if (t.stone) { drawStoneTower(t, dead); return; }\n")
E("  G.wrecks.push({ kind: 'tower', x: t.x, y: t.y, a: rr(0, 3) }); sfx('thud', 1, t.x, t.y);", "  G.wrecks.push({ kind: 'tower', x: t.x, y: t.y, a: rr(0, 3), stone: t.stone, kstone: t.kstone }); sfx('thud', 1, t.x, t.y);")
