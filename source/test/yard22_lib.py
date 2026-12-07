# shared helpers for the V22 yard piece: base levels to check, and a page-side collector of everything already in the yard
import json
LEVELS = {
  'L1':  {"cmd":1,"motor":0,"walls":0,"barracks":1,"hangar":0,"pad":0,"mine":0,"med":0,"comms":0,"defense":0,"refinery":0,"depot":0,"quarters":0,"airship":0,"armory":0,"power":0,"training":0,"garage":0,"wyard":0},
  'L2':  {"cmd":2,"motor":1,"walls":0,"barracks":2,"hangar":1,"pad":1,"mine":1,"med":1,"comms":1,"defense":2,"refinery":0,"depot":0,"quarters":0,"airship":0,"armory":0,"power":0,"training":0,"garage":0,"wyard":0},
  'L3':  {"cmd":3,"motor":2,"walls":1,"barracks":3,"hangar":2,"pad":2,"mine":2,"med":1,"comms":1,"defense":2,"refinery":0,"depot":0,"quarters":0,"airship":1,"armory":0,"power":0,"training":0,"garage":0,"wyard":0},
  'L3b': {"cmd":3,"motor":2,"walls":1,"barracks":4,"hangar":2,"pad":2,"mine":3,"med":2,"comms":2,"defense":3,"refinery":0,"depot":0,"quarters":0,"airship":2,"armory":2,"power":0,"training":0,"garage":1,"wyard":0},
  'L4':  {"cmd":4,"motor":2,"walls":2,"barracks":4,"hangar":2,"pad":2,"mine":3,"med":2,"comms":2,"defense":4,"refinery":1,"depot":1,"quarters":0,"airship":2,"armory":2,"power":1,"training":2,"garage":1,"wyard":1},
  'L4b': {"cmd":4,"motor":2,"walls":2,"barracks":3,"hangar":2,"pad":2,"mine":2,"med":1,"comms":1,"defense":3,"refinery":0,"depot":0,"quarters":0,"airship":0,"armory":0,"power":0,"training":0,"garage":0,"wyard":0},
  'L5':  {"cmd":5,"motor":2,"walls":3,"barracks":4,"hangar":2,"pad":2,"mine":3,"med":2,"comms":2,"defense":4,"refinery":2,"depot":1,"quarters":1,"airship":2,"armory":2,"power":2,"training":2,"garage":1,"wyard":1},
  'L5b': {"cmd":5,"motor":2,"walls":3,"barracks":4,"hangar":2,"pad":2,"mine":2,"med":2,"comms":2,"defense":4,"refinery":0,"depot":0,"quarters":0,"airship":0,"armory":0,"power":0,"training":0,"garage":0,"wyard":0},
}
# set the save to a level, then paint baseSpec() into a 2000x1640 canvas in base coordinates, recording every road and
# footpath polyline, every prop's collision circles, the decor obstacles, buildings, plots, turrets, towers and the wall
SETUP = """(base) => { const S = window.__S(), s = S.SAVE; s.stage = 2; s.base = JSON.parse(base); s.squads = [{key:'ALPHA',type:'rifle'}]; s.garrison = [];
  if (S.fleetInit) S.fleetInit(); for (const k in (s.walkers || {})) s.walkers[k].owned = true; }"""
COLLECT = """(draw) => { const S = window.__S();
  S.ev(`window.__REC = []; if (!window.__plw) { window.__plw = 1; const _pl = pathLine; pathLine = function (g, pts, w, col, edge) { window.__REC.push({ pts: pts.map(p => [p[0], p[1]]), w }); return _pl(g, pts, w, col, edge); }; }`);
  S.ev('PROP_SINK = []');
  const spec = S.ev('baseSpec()'), c = document.createElement('canvas'); c.width = 2000; c.height = 1640; const g = c.getContext('2d');
  g.fillStyle = '#2a3326'; g.fillRect(0, 0, 2000, 1640);
  let props = [];
  try { spec.paint(g, S.ev('mulberry32(5)')); props = S.ev('PROP_SINK').slice(); } finally { S.ev('PROP_SINK = null'); }
  const pc = S.ev('propCircles'), circles = props.map(p => ({ pt: p.pt, x: p.x, y: p.y, c: pc(p) }));
  // now paint the props for real, and the buildings, turrets and towers on top
  if (draw) { for (const p of props) S.ev('prop')(g, p.pt, p.x, p.y, p);
    const old = S.setCtx(g); const B = S.ev('BASE_B'), core = S.ev('bldCore'), built = S.ev('isBuilt');
    for (const id of S.ev('BASE_ENT')) if (built(id)) { const [dx, dy] = core(id); S.ev('drawBuilding')({ type: id, lv: S.B_(id), x: B.x + dx, y: B.y + dy }); }
    for (const [x, y] of S.ev('turretRing()')) S.ev('drawTurret')({ x, y, aim: -Math.PI / 2 }, false);
    for (const [x, y] of S.ev('wallTowers()')) S.ev('drawTurret')({ x, y, aim: -Math.PI / 2, tower: true }, false);
    S.setCtx(old); }
  const B = S.ev('BASE_B'), BLD = S.ev('BLD'), built = S.ev('isBuilt'), core = S.ev('bldCore'), rad = S.ev('bldRadius');
  const blds = S.ev('BASE_ENT').filter(id => built(id)).map(id => { const [dx, dy] = core(id); return { id, x: B.x + dx, y: B.y + dy, r: rad(id, S.B_(id)) }; });
  const plots = ['mine','med','refinery','depot','quarters','training','garage','wyard','airship','pad','defense'].map(id => { const [dx, dy] = BLD[id].at, [w, h] = BLD[id].size; return { id, x: B.x + dx, y: B.y + dy, w, h, built: S.B_(id) > 0 || id === 'pad' }; });
  return { img: draw ? c.toDataURL('image/png') : null, roads: window.__REC, props: circles, obst: spec.obst, blds, plots,
    turrets: S.ev('turretRing()'), towers: S.ev('wallTowers()'), wall: S.ev('B_(\\'walls\\') && wallBox() ? wallPts() : null'), cb: S.ev('clearBox()'), wb: S.ev('wallBox()'),
    pad: S.ev('padRect()'), landers: S.ev('padLanders()'), cliff: Array.from({ length: 201 }, (_, i) => [i * 10, S.ev('spurCliff')(i * 10)]),
    yard: S.ev('yardExtra()'), crew: S.ev('yardCrewPosts()') }; }"""
