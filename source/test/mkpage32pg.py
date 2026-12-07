s = open('../scraplines.html').read()
hook = "window.__TEST = true;\nwindow.__S = () => ({ G, M, SAVE, CTX, renderHQ, callAirship, drawHQView, openHQ, fireRockets, startTour, cam, setZoom, defaultZoom, refreshViews, seedContracts, buildHQGround, CAVE, centerOn, hqView, startMission, MISSIONS, fleetInit, advanceDay, refreshOffers, contractInfo, endGame, walkerCond, defaultWalker, showBrief, drawJackrabbit, pilotRockets, updateHUD, drawMech, drawPony, drawBulwark, baseDecor, turretRing, wallTowers, BLD, clearBox, wallBox, GARAGE, garageWalls, B_: id => SAVE.base[id] || 0, caveClr, navPath, getCave: () => CAVE, getSpec: () => SPEC, getObst: () => obstacles, getBlk: () => blockers, drawVehicle, VEHICLES, drawPropShape, vehBanned, damage, explode, walkerBay, vehicleBay, drawHab, drawBull, drawVennCrate, drawHauler, drawBeast, HS, TK, TK_W, CW, CW_SEARCH, setCtx: c => { const o = ctx; ctx = c; return o; }, ev: src => eval(src) });\nboot();\n})();"
assert s.count("boot();\n})();") == 1
s = '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">' + s.replace("boot();\n})();", hook) + '</html>'
open('page32pg.html','w').write(s)
# the shipped game exactly as players get it (no test hook, no window.__TEST), for checks that no cheat UI is reachable
s0 = open('../scraplines.html').read()
open('page32pg_ship.html','w').write('<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">' + s0 + '</html>')
