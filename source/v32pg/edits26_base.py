# V26 base fork: the walker bays along the hangar's north wall, the machine shop and the gunsmith's workshop dressed,
# the north yard's range and crew quarters swapped, turrets on the walls. Part files: p_base.js, p_basemap.js,
# p_spur.js, p_yard.js. This file only holds the edits to other part files (p_save.js, p_hq.js, ...).

# ---- p_save.js: the armory's second level no longer has a firing tunnel (the user: "we already have a firing range outside")
E("{ n: 'Armory', c: 95000, cmd: 3, d: 'Gun racks, a gunsmith and a firing tunnel cut down into the rock. Rifles, shotguns and marksman rifles hit 15% harder.' }",
  "{ n: 'Armory', c: 95000, cmd: 3, d: 'Gun racks and a gunsmith\\'s workshop cut down into the rock. Rifles, shotguns and marksman rifles hit 15% harder.' }")

# ---- p_save.js: the range block and the crew quarters swap places (the user: the range "shoots into dangerous
# territory"; move the range, the radio and the drill square west and the mess east). The lanes still fire west, now
# into their berm with only the west wall behind it.
E("training: { name: 'Training ground', at: [-270, -520], core: [-148, -548],", "training: { name: 'Training ground', at: [-580, -505], core: [-458, -533],")
E("quarters: { name: 'Crew quarters', at: [-580, -470],", "quarters: { name: 'Crew quarters', at: [-270, -520],")

# ---- p_hq.js: the HQ base picture draws the wall, its turret platforms and the guns through p_base.js (V26)
E('''  if (B_('walls')) { const st = WALL_STYLE[B_('walls')], K = WALL_KIT[st]; for (const s of wallLineSegs(wallPts(), wallGate())) drawWall(Object.assign({}, s, { style: st, th: K.th, team: 'p', hp: 1, maxHp: 1 })); }
  for (const [tx, ty] of turretRing()) drawTurret({ x: tx, y: ty, aim: Math.atan2(ty - 900, tx - 1000) }, false);
  for (const [tx, ty] of wallTowers()) drawTurret({ x: tx, y: ty, aim: Math.atan2(ty - 900, tx - 1000), tower: true }, false);''', '''  drawBaseDefencesStatic();''')

# ---- p_hq.js: the range and the crew quarters now stand side by side; their labels step apart (V26)
E("BLD[id].lv[id === 'mine' ? Math.min(2, B_(id)) : B_(id)].n.toUpperCase(), B.x + dx, B.y + dy + (id === 'pad'", "BLD[id].lv[id === 'mine' ? Math.min(2, B_(id)) : B_(id)].n.toUpperCase(), B.x + dx + (id === 'training' ? -30 : id === 'quarters' ? 30 : 0), B.y + dy + (id === 'pad'")
