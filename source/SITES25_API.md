# V25 site layouts: framework API (for the phase-2 site forks)

Every site registers its own layout in `v25/p25_s_<id>.js` with `defSite('<id>', def)`. The nine sites not yet redone are
`defSite('<id>', { kit: true })` (the V24 kit look via `layFromKit`). Replace that line with a full def. Touch no other
file except your own `p25_s_<id>.js` (and, if you must, `edits25_sitesX.py` E() edits). Worked examples:
`p25_s_s7.js` (company drill pad) and `p25_s_bb.js` (river bend, kept village, pressed labour).

Files load in name order after every other part file: `p25_0_art.js` (painting helpers), `p25_0_life.js` (people),
`p25_0_sites.js` (registry, fences, HQ still), then `p25_s_*.js`. Module-level consts in your file must be uniquely
named (prefix them with your site id: `BB_`, `S7_`...). Run `python3 tools/dupcheck.py scrapline-v25.html` (only `bShadow` is allowed).

## def fields (all in the site's own map coordinates)

| field | meaning |
|---|---|
| `w, h` | map size (s7 1520x1700, bb 1680x1880) |
| `treeN, brushN` | jungle density (defaults 175 / 48) |
| `B: {x, y}` | compound centre: waves target it, heal circle, explore circle, retake count radius, objective marker |
| `fence: {cx, cy, R | Rf, gates: [angles], n?}` | the perimeter. `Rf(a)` = radius at angle a (star-shaped around cx, cy). Build with `ovalFence(rx, ry, bumps)` or `landFence(cx, cy, rmax, blocked, {back, rmin, smooth})`. First gate angle is exact; the others take the nearest chord. Gates go where roads/water gates cross. |
| `struct: {x, y, r, hp}` | the installation (attack target, drawn by its inst kit with upgrade levels) |
| `drawStruct(e)` | optional own drawing for the installation (bb draws its barge in the lagoon and the lv3 barge on the river). `e.lv` = drill level, `e.dead`. |
| `turrets: [[x,y] x3]` | slot 0 always built; slots 1-2 by the turrets upgrade. Keep them clear of gateways (a turret is an obstacle). |
| `covers: [{x, y, a, w?}]` | sandbag nests (drawn with `drawSandbagNest`, facing a); squads take cover there |
| `floods: [[x,y]]` | floodlights (floods upgrade) |
| `dirs: ['N','W','E','S']` | attack directions for the defend waves |
| `edges: {N: [[x, y, jitter], ...], ...}` | optional spawn points per direction (default: the map edge); the retake counter-attacks use them too (set at the end of `p25_s_dh.js`) |
| `target: {x, y}` | optional: where the defend waves aim (default `B`) |
| `waveMul(st)` | optional: defend wave size multiplier from the site's upgrades (Deephollow: 0.6 before the fence, 0.85 after) |
| `mech: [x, y, face]`, `hold: [x, y]` | defend: walker start, squad start |
| `healR, exploreR` | defend heal radius (210) and explore radius (440) |
| `retake: {dz, lander, landerRot?, label?, mech, squad, road, wall, R, ambush: [[...], [...]], occ?, occA?, occC?, beast?, extra?}` | retake: landing zone, lander prop, start points, obj-0 road marker, the "they shut the gate" trigger point, clear-radius R, two roadside ambush groups `[['spear', x, y], ...]`, occupier spots (spears `occ`, archers `occA`, as absolute [x,y] lists; default OCC offsets round `occC || B`) |
| `tour: {mech: [x,y,face], squad: [x,y], pts: [[x,y]...], workers?}` | free roam start and the points squads wander between. `workers` = legacy crew entities (leave empty when you have `life`). |
| `view: {x, y, w}` | HQ Sites tab picture: centre and width of the crop (aspect 700:538) |
| `noTree(x, y, r)` | keep trees/brush off the compound: `noTreeFence(F, pad, extra)` |
| `base(spec, mode, st)` | terrain: push into `spec.roads/trails/streams/brushF/obst/block/clear`, set `spec.noTree`. `mode` is 'defend' / 'ruins' / 'tour'; `st.drill` is the level (1 in ruins). Streams: `{pts, w, fords, bridges}`; water slows units to 0.5 (bridges 1, fords 0.8). Keep `obst` to big solid things and out of lanes and gateways. |
| `paint(g, st, ruins, mode)` | paint the ground (runs after the engine's streams/roads, before trees). Repaint rivers yourself after the clearing. In ruins paint burnt versions. |
| `live(t, st, still)` | per-frame extras drawn under units (flare flame, smoke, pennant, slick rings). `still` = HQ picture. |
| `life` | people and vehicles, see below |

Defaults filled by `siteLay`: seed = site.seed, fence centre = B, R from Rf mean, view centre = B / w 700.

## Life (`p25_0_life.js`)

```
life: { threatR: 430, pen: [x, y, r], shelters: [[x, y], ...],
  actors: [ { k: 'oskai' | 'crew' | 'guard',
              path: [[x,y]...], loop?, v (px/s, 20), stops: { i: [secs, act, face] }, ph (0..1), load: 'out' | 'back' | [i0, i1],
              or at: [x, y, face], act,
              carry: basket | sand | ore | logs | sack | pipe | crate | water | fish,
              col, hat (crew colours), hide: [x, y], hideIn: true, lv: 2 } ],
  vehicles: [ { k: 'truck' (tk: box | tank | ore | flat) | 'jeep' | 'skiff' | 'cart', path, loop, v (46), stops, ph, lv, smooth } ] }
```
acts: dig, shovel, hammer, pump, haul, rope, weld, wrench, cook, net, tally, scrub/wash, sit, idle, watch (guards scan).
On attack (foes within threatR of B): oskai go to `hide` or spread over `pen` and crouch; crews run to `hide` or the
nearest shelter (`hideIn` = vanish inside); guards stay and face out; vehicles freeze. Quiet again: they walk back.
Budget: <= 40 figures. Figures are drawn 1.18x with arms; crews have hi-vis bands and hard hats; Oskai have the pale headdress.

## Ring API (`p_world.js`)
`addRing({cx, cy, R, Rf, gates, n, team, style, buried, hpMul})`; `ringR(rg, a)` = wall radius at angle a (exact chord);
`ringHits/ringCross/ringAt/ringRoute/keepPoint/occluded` all handle Rf rings. Own units now leave/enter through the gate
that gives the shortest walk, and a walker in a gateway keeps going (it used to flip between the two sides and stall).

## Art helpers (`p25_0_art.js`, all take g)
withCtx(g, fn) · polyPath · fenceOutline(F, d, rag, seed) · paintClearing(g, F, {seed, out, grit, stumps, skip}) · paintStump ·
paintSlash · noTreeFence · paintPad(g, x, y, w, h, {a, seed, hazard, tag, tagSize, slab, stains, col, ruins}) · paintGravel(g, pts, {col, seed}) ·
paintMud(g, x, y, rx, ry, seed) · paintRuts(g, pts, w, alpha) · paintHut(g, x, y, w, h, a, {col, label, lsize, ruins, rust, door}) ·
paintTent(g, x, y, w, h, a, col, ruins) · paintStoreTank(g, x, y, r, {ruins, band, label, light, dark}) · paintBund · paintPipe(g, pts, w, {col, step}) ·
paintFloatLine(g, pts) · paintPipeRack(g, x, y, w, n, a) · paintCrates(g, x, y, n, seed) · paintDrums(g, x, y, n, seed, col) ·
paintHeap(g, x, y, rx, ry, HEAP_SAND | HEAP_SPOIL | HEAP_ORE, seed) · paintPond(g, x, y, w, h, {water, berm, liner, sheen, ruins}) ·
paintWatchtower(g, x, y, s, ruins) · paintMast · paintGen(g, x, y, a, ruins) · paintSign(g, x, y, txt, a) · paintStencil(g, txt, x, y, size, a, col) ·
paintWirePen(g, pts, gateIndex) · drawSandbagNest · paintBurntHut(g, x, y, r, seed) · paintReeds · paintBanks(g, {pts, w}, seed, skip) ·
paintBridge(g, x, y, a, L, w) · paintJetty(g, x0, y0, a, L, w) · paintMooredBarge(g, x, y, a, len, wid, {load, ruins}) · paintFlareBase ·
paintFootpath(g, pts, w, col) · paintGarden(g, x, y, w, h, a, seed) · paintPots · paintFishMat · paintWashLine · paintCarvedPost.
Live (ctx): drawFlare(x, y, t, s) · drawPennant(x, y, t, col) · drawSmokeWisp(x, y, t, k).
Also usable: drawHut, drawFirePit, drawCrate, drawTank (engine); drawStilts, drawCanoe, drawLonghouse, paintSeam (p_raids2);
paintSinkhole, paintSeep, paintRack, paintHideTent, paintBarge, paintSandBar, paintWharf, paintCrusher, paintOreHeap, paintCaveMouth,
paintFalls, paintCairn (p_sites2); kVein, kCrystals, drawLabourer, drawGuard (p_city); paintOutcrop, drawGlassRig, drawDredge,
drawHeadframe, drawExcavator, drawDerrick, conveyor, stockpile, roofG, drawBoulder (p_kits); and from p_base.js (base fork's
file, signatures unchanged so far): gable, quonset, drawTruck, drawJeep, waterTower, logPile, drawProp({k}), stencilAt, glowAt —
these draw on ctx, wrap them in withCtx(g, ...).

## Test commands (from test/, against page25.html)
- `python3 sites25_view.py page25.html <id> <max|mid|fresh|ruins> <tag> '[[x, y, zoom], ...]' [tour|defend|retake] [secs]` (GRID=1 for a 50 px grid)
- `python3 sites25_gallery.py page25.html <max|fresh> [ids]` -> shots/v25_site_<state>_<id>.png (framed on the fence)
- `python3 sites25_hq.py page25.html <max|fresh|ruins> [ids]` -> the HQ pictures
- `python3 route25.py page25.html <id> '[[x, y], ...]'` walks the walker out/in through the gates (45 s per leg)
- `SEED=n python3 run25.py page25.html max,defend:<id>,heal,jdefend:<id>,heal,retake:<id>,tour:<id>` — use `heal` between missions, or the walker sits in the shop and the next mission runs with no walker
- `bot_sites25.js` makes the defend bot hold near the installation on the side of B.

## Walker traps
`siteSpec` runs `saPlug(spec, fence, n0)` over every layout's obstacles after `base()` (Ridge 9, Gallow Wells and Cinder Ridge call it themselves): it plugs slots between obstacles, and between obstacles and the fence away from the gates, that a walker could wedge into. `saHug`/`saIn` in `p25_s_cr.js` push turret and floodlight slots against the fence. Check a layout with `test/sitesA25_check.py`.

## Pitfalls
- Units walk through anything that is not an obstacle; but obstacles in lanes and gateways strand the walker (bb had a turret in its north gateway and ponds as obstacles: removed).
- The fence must not cross water except at a gate (water gate/boom). landFence + a `blocked` that tests the river (half width + ~20) does this.
- Retake/defend start points must not sit on obstacles or in water. Check `retake.road` lies on the road outside the gate.
- Paint the river after paintClearing (the clearing covers water). Trees are kept out of streams by the engine.
- `paint` runs at map build; keep heavy loops bounded (it also runs for each HQ preview).
- The HQ preview crops `view` at 700:538; make `w` big enough to include the fence.

## V26 additions
- **Turrets on the wall.** `siteTurretPos(L, st, ruins)` gives the turret spots: with a wall (`siteRing` non-null, our team) each turret takes a wall segment (default: the one nearest its inside slot's bearing from the fence centre; a layout may set `wallTurrets: [a0, a1, a2]` or a `noTurretSeg(seg)` filter), never a gate or a segment beside one, never next to another turret; without a wall they stand at `L.turrets` (inside, clear of buildings). The segment gets `plat`, and `drawWall` (wrapped in p25_0_sites.js) draws a raised platform for it (`drawWallPlat`: wire deck, log platform or steel plate). `buildSite` and `drawSiteStatic` use the same spots; ruins wrecks stay at `L.turrets`.
- **Gates.** `openGates: [angles]` draws those gate segments standing open (Old Quarry 3's adit gate); `waterGates: [angles]` draws an iron grille over water (Glassfall's falls and river gates). Gates other than the first take the nearest chord, so lay the ring (`fence.n`) so every gate is a whole segment centred where it is needed (Glassfall: `n: 24`, gates at segment centres).
- **Clearance.** `siteLay` pulls every sandbag nest (`nestClear`, 16 px from the bag edge) and floodlight (`poleClear`, 16 px, and out of gateways) in off the actual wall segments (`fenceClr` = distance to the ring's straight segments, negative outside).
- **Waves.** `waveMul(st)` (Deephollow) and `target` as before.
- **Test:** `test/sites26_clip.py page26.html <max|fresh|nofence> [ids]` records every footprint the painters draw (huts, tents, tanks, generators, towers, longhouses, sheds, barges, heaps, ponds, pads, bunds, props, sandbag bags, signs) plus the installation, turrets and floodlights, and lists anything on the wall line or overlapping another solid piece. Keep it at zero for max, fresh and nofence.
