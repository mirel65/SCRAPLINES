# Scrapline — design and coding handoff

Oct 26, 2026 · @Popescu Mirel Florin

## How to use this doc

This is the handoff for whoever continues Scrapline: a single-file HTML tactics game for phones, now at **Version 30**, the one game page "Scrapline" (the game calls itself 1.3; Version 27 was the 1.0 release). Read sections 3 (the user's rules), 4 (the build pipeline) and 15 (lessons learned) before touching code; the rest is reference. Site layouts have their own field reference, `SITES25_API.md`, in the source bundle.

Where things live:

- **The game.** Since Version 30 there is one game page, [Scrapline](https://claude.ai/artifact/GhDKDDrkfmy3hGxz4uvCL3), updated in place for every release (pass that URL as `url` when publishing from another conversation, keep `capabilities` as declared: `db` and `user`). Versions 1 to 29 remain as separate artifacts titled "Scrapline Version N" and are never edited or deleted. Fetch a page's full HTML with the Artifact tool's `read` action; never WebFetch it.
- **The source bundle.** `scrapline-v30-source.zip`, sent alongside this doc: the part files, edit scripts and assembler that build the HTML, the test scripts (with the music recordings in `test/audio/`), and `SITES25_API.md`. Ask the user to attach it. Without it you can still work directly on the published HTML (section 4 says how).
- **Nothing else survives.** The old session's scratchpad (`/tmp/claude-0/.../scratchpad/`) is gone in a new session. Paths quoted below are relative to the unzipped bundle.

Coordinates in this doc are world units (pixels at zoom 1). Angles are radians, 0 = east, +y = south, so "local +y" is a unit's right-hand side.

## The game in one page

Scrapline is a top-down real-time tactics game played in portrait on a phone: you run Scrapline Contracting, a mercenary outfit on the jungle planet Hesper, working for your own little company. One walker plus a few squads drop into each mission; between missions you run a base and a little economy.

**Setting and factions**

- **Oskai** (the natives; internal id `vahlen`, kept when the name changed in V19): spearmen, archers, Thornback beasts, walled villages and forts, war drums, morale that breaks. Old Hollowtusk, a Thornback bull older than the colony, lives in the Saltfen. Their city, Kethra, sits in a crater on the biggest kythite deposit on Hesper; the Drumhold, their war fortress, organised the raids on the whole region until V20 lets you break it.
- **Jackals**: not one faction but what people call the many pirate, outlaw and bandit crews (Vasko's crew, Dorn's salvage yard, the Cutwater river crew, the Saltjack crew). Gunmen and gunners, convoy trucks, fuel depots, Rook light walkers (code kind `hopper`), the Goliath boss walker at Rustgate, and the Bulwark heavy walker at Dorn's salvage yard.
- **Clients** (`CLIENTS` in `p_save.js`; each contract card shows its client with a coloured dot):
  - **Kestrel Mining**: the main corporate client. Pays contracts, buys resources, sends surveyors and haulers to escort.
  - **Colonial Authority**: the settler government. Pays little but on time, mostly: homestead and town defence, the colony Mayday, and the Drumhold assault, where its troopers fight beside us. Voices: Deputy Administrator Pell, Major Calloway.
  - **Federation Research Division**: government science. Unsettling because it is so clinical, never because it is creepy: it wants a whole Oskai band killed as a population sample, and live prisoners taken from a camp. Voice: Dr. Ashe, always calm.
  - **The Black Market** (internal id `venn`; the user disliked "the Venn family" and asked for this in V20): work comes through a fence (Ines Corbin, Tobias Grell or Old Kasimir, picked per contract), and often the buyer behind the fence is never named. Cash and no questions: a legendary beast's tusks, shrine relics, a crate taken back from a Jackal crew.
  - **The Travel Biblers** (The Church of the New Saint for God's Ever-Expanding Glory; internal client id `dawn`): a settlement on Glory Hill that hires us when its own Elders are about to be overrun. The user wants them as plain space Mormons, played straight and warm, not as a cult: casseroles, a choir, "oh my heck", no coffee and no swearing. V21 replaced the V20 Order of the Long Dawn, which the user found "too cooky". Voices: Bishop Orrin Halvey (speaker key `PRIORESS`, kept) and Elder Teague (`ALLY`).
  - **Treaty of Marren**: not a payer as such. The Treaty (essentially a space Geneva Convention) obliges us to answer human distress calls, even from Jackals.

**Campaign loop**

1. Landfall: clear the valley (`landfall`), then the caves under the Kessel Spur (`spur`). That founds the main base, Scrapline Main.
2. Each day the contract board offers jobs: defend or raid sites, escorts, Jackal camps, maydays, convoys, prisons, depots, hunts, surveys, reliefs, the big assaults (Great Settlement, Rustgate, the Bulwark), and since V19 jobs for the Colonial Authority, the Research Division and the Black Market (and since V20 the Treaty of Marren and the Order of the Long Dawn).
3. Claimed sites produce resources each night: crude, kythite ore, black sand, starglass. Sell them on a market whose prices move.
4. Spend credits on base buildings, walker and squad upgrades, squads, a second walker, Ponies and vehicles. Damaged walkers and vehicles spend days in repair.

**Player forces (Version 20)**

| Unit | What it is | Notes |
| --- | --- | --- |
| Old Mule | Starting walker, two rotary cannons, rocket salvos | 450 hull, speed 22 |
| Jackrabbit | Second walker, two bare-pod arm guns, a cannon you aim by hand | 480 hull, speed 25, 3 shells; needs the Machine shop |
| Squads | Up to 6: Rifles, Breachers (shotguns), Marksmen | 4 soldiers each; Alpha to Foxtrot |
| Ponies | Two small gray two-legged walkers | Take a squad slot |
| Bison | Big armored truck, 4 huge wheels, 2 independent MG turrets | 440 hull, speed 30, slow to turn |
| Nomad | Light 8-wheeler, turret cannon plus roof MG | 290 hull, speed 44 |
| Hussard | Third walker (V20): fast, two arm cannons, two shoulder rocket pods (the Mule's salvo at twice the blast) | 430 hull, speed 33; needs the Machine shop and the Walker depot |

One walker and at most one vehicle go on a mission, on top of the dropship's 2 to 4 squad slots (set by the pad level). Vehicles are banned on Into the Spur and Clear Old Quarry 3 (tunnels).

## Working with the user

The hard rule, changed by the user at Version 30: releases now go to the one game page **Scrapline** (link above), updated in place, so the save on the player's account carries over. The old artifacts "Scrapline Version 1" to "Scrapline Version 29" (icon `game`) are never edited or deleted (the user's standing preference: "Don't delete already existing artifacts when creating new ones, name them Version 1 and Version 2"). The in-game version line in the HQ footer ("Version 1.3" at V30) is bumped with each release; the page's `<title>` stays "Scrapline".

How they work:

- Feedback arrives as one casual message with several asks, sometimes with typos and reference images. It has a fairly stable aesthetic, industrial space, not overly sci-fi, think Aliens and Avatar the movie.
- They judge by looking. Always send screenshots of what changed, and for new art a side-by-side sheet. For open design questions, offer 3 or more candidates as a picture.
- When they write "Any questions?", ask up to 6 focused multiple-choice questions with a recommended option, then build.
- They test on a phone. Keep everything usable at 390 px wide.
- Reply with a short list of what changed and the numbers that changed (hull, speed), not a recap of how you worked.

Things they rejected, so do not bring them back:

- A dialogue "cleanup" that made lines terse. They had every original line restored. Before changing any existing radio line, show the before and after and wait for approval. Keep "Population: us".
- The first second walker (the Ox). It became the enemy Bulwark instead.
- A muzzle brake that flares at the barrel end (Jackrabbit, then the Nomad), and barrels on the Jackrabbit's arm pods. Bare pods (look "A") won.
- A crowded hangar, landing pads over a road or into the cliff, and a mine squeezed beside the barracks.
- Vehicles that turn too sharply.

When they say keep maps or buildings the same, change nothing about them but what was named.

## Build pipeline

The game ships as one self-contained HTML file (about 12,600 lines, no libraries, Google Fonts only), but it is built from pieces. `vN/assembleN.py` writes `../scrapline-vN.html` in three steps:

1. **Start from `base.html`**, the original engine (about 2,700 lines). Its script is cut into sections by marker comments of the form `// ================= <name> =================`: save & upgrades, constants, radio lines, map system, fog, state, helpers, damage, natives, player units, projectiles & physics, missions, radio, main update, camera, drawing, input, sheets, base screen, audio, boot.
2. **Swap whole sections for part files.** The `secs` list maps a marker range to part files, for example the `missions` to `radio` range becomes `p_kits.js, p_spur.js, p_base.js, p_missions.js, p_raids.js, p_raids2.js, p_landfall.js, p_runs.js, p_jackals.js, p_fleet.js, p_jackrabbit.js, p_vehicles.js, p_props.js, p_jops.js, p_vops.js, p_boss.js, p_clients.js, p_colony.js, p_frd.js, p_venn.js, p_allies.js, p_hussard.js, p_sites2.js, p_city.js, p_fortress.js, p_rescue.js, p_outpost.js, p_sanctum.js` in that order.
3. **Apply exact-string edits** to the sections that stayed (the engine core: fog, helpers, damage, natives, units, projectiles, update, drawing, input). `E(old, new, cnt=1)` aborts the build unless `old` occurs exactly `cnt` times. The assembler holds the first batch inline, then runs `edits5.py` through `edits19.py` in order.

**V20 edit files.** After `edits20.py`, the assembler also runs whichever of `edits20_hussard.py`, `edits20_sites.py`, `edits20_city.py`, `edits20_fortress.py` and `edits20_jobs.py` exist (one per piece of V20 work, so pieces built in parallel never edited the same file). Keep that pattern or fold them into `edits21.py` as you like. **Old edit files patch part-file text too**: an `edits16.py` pattern that targeted `p_sheets.js` text broke the V20 build when the click handler changed, so put changes to text an old edit expects into a new edit file instead of the part file.

**V21 edit files.** After `edits21.py` (the version bumps) the assembler runs whichever of `edits21_wagons.py`, `edits21_column.py`, `edits21_pass.py`, `edits21_faith.py` and `edits21_marren.py` exist; only `edits21_marren.py` does (the Marren hook in `drawSoldier` and the card CSS). The three joint ops are part files only, listed last in the missions section of `assemble21.py`: `p_wagons.js`, `p_column.js`, `p_pass.js`.

**V22 files.** `edits22.py` holds the version bumps; the assembler also looks for `edits22_base.py`, `edits22_decor.py` and `edits22_waves.py` (none exist). New part files, last in the missions list: `p_basemap.js` (the shifted base map, kill zone and wave scaling) and `p_yard.js` (the yard). Changed: `p_spur.js` (cliff, rock painting, `inMountain`), `p_base.js` (`buildBase(o)`, tower sight, perimeter road, yard hooks), `p_missions.js` (base and tour in world coordinates), `p_props.js` (the prop sink adds the shift), `p_hussard.js` (look D).

**V23 files.** `edits23.py` holds the version bumps, the two header buttons and the `walkerStartup` hook in `startMission`; then the assembler runs `edits23_startup.py` (font, CSS), `edits23_settings.py` (engine fx caps, radio timing, sfx gain, zoom CSS), `edits23_stats.py` (the `kill()` and `damage()` hooks, CSS), `edits23_base.py` (CSS) and `edits23_text.py` (the text pass) in that order. New part files: `p_startup.js`, `p_settings.js`, `p_stats.js`. Changed: `p_hq.js`, `p_save.js`, `p_base.js`, `p_sheets.js` (overnight building, morning events, the tap panel). The four pieces were built in parallel, each owning its files, with the shared hooks wired in first.

So game content lives in part files, and engine changes live as edits. To see the current code of any engine function, read the assembled HTML, not `base.html`.

**Starting version N+1**

1. `cp -r vN vN+1`, then make `assembleN+1.py` from `assembleN.py`: add `exec(open("editsN+1.py").read())` and change the output name.
2. Create `editsN+1.py` with the two title edits: `E('<title>Scrapline Version N</title>', '<title>Scrapline Version N+1</title>')` and the same for `'Beta · Version N<br>'`.
3. Change part files directly; put engine changes in `editsN+1.py`.
4. Build, lint, test, publish `../scrapline-vN+1.html` as a new artifact.

**Lint every build.** Pull the `<script>` bodies into one file, then run `node --check chk.js` and `npx --yes eslint@8 --no-eslintrc --env browser,es2022 --parser-options=ecmaVersion:2022 --rule 'no-undef:error' chk.js`. The no-undef rule catches most rename and typo mistakes; it found real bugs nearly every version.

**Editing safely.** The bundle's `ed.py` holds a tiny helper: `Ed(path).E(old, new)` with the same exact-count check, then `.save()`. Use it for part files too, rather than sed or rewriting files from memory. Split big edits into several small anchored ones.

**Without the bundle.** Read the latest HTML from the artifact, save it as `scrapline-vN.html`, and edit that file with the same exact-string helper. Lint the same way and publish as the next version. Rebuilding the part-file pipeline is optional.

## Code map

Everything runs inside one IIFE in one `<script>`: plain objects, global `let` state, Canvas 2D, no classes. `frame()` clamps `dt` to 0.05 s, calls `update(dt)` then `render()`, refreshes the HUD every 0.15 s and the minimap every 0.25 s.

**Globals that matter**

| Name | Holds |
| --- | --- |
| `SAVE` | The campaign: day, credits, stock, base levels, sites, squads, garrison, walkers, ponies, vehicles, contracts, flags. Saved to localStorage under `scrapline-v14-save` (key unchanged since V14 so saves carry over). |
| `CTX` | The current deployment: `c` (contract), `site`, `st` (site state), `team`, `walker`, `vehicle`. |
| `M` | The mission object from `MISSIONS[id]` (section 9). |
| `G` | Live mission state: `t`, `state` (brief, play, paused, ending), `ents`, `squads`, `mech`, `projs`, `bullets`, `fx`, `wrecks`, `burns`, `sel`, `mode` (cmd or pilot), `armed`, `obj`, `groups`, `ms` (mission scratch), `spawnQ`, `rings`, `weap`, `threat`, `force`, `tour`, `noFog`, `result`. |
| `SPEC` | The current map spec. `MAP_W`, `MAP_H` its size. |
| `obstacles`, `blockers`, `covers` | Circles for movement, for bullets, and infantry cover (section 6). |
| `CAVE` | Cave clearance grid and nav graph when the map has caves. |
| `ctx`, `worldCtx` | The current 2D context. Draw helpers use the global `ctx`; to draw into another canvas, swap it: `const s0 = ctx; ctx = g; ...; ctx = s0`. `ctx === worldCtx` means "drawing the live mission". |
| `cam`, `V` | Camera (x, y, zoom) and the visible world rectangle, used by `inView(e)`. |

**Entities.** Everything that fights or can be hit is a plain object in `G.ents`, made with `add(o)`, which stamps `id`, `dead`, `hitT`, `vx`, `vy`. Common fields: `team` (`p` ours, `n` enemy, `x` neutral props), `kind`, `x`, `y`, `r`, `hp`, `maxHp`, `fixed` (does not move). Kinds:

- Ours: `soldier`, `mech`, `pony`, `veh`, `turret`, `rig` (site machinery), `hauler`, `crew`, `bld` (base buildings), `wall`, `tower`.
- Enemies: `spear`, `archer`, `beast` (Thornback), `outlaw`, `gunner`, `hopper` (a Rook), `goliath`, `bulwark`, `jtruck`, `jtank`, plus enemy `wall` and `tower`.
- Neutral: `prop`.

Squads live in `G.squads`: `{ key, name, color, members[], order, hold, frags }`, with `pony: true` or `veh: true` for those kinds. An order is `{ type: 'hold', x, y }` (move there and stay) or `{ type: 'attack', target }`.

**Update order** (`update(dt)`):

1. `M.update(dt)` (objectives, waves, scripted events), tips, ambient radio.
2. Spawn queued natives, record previous positions, refresh vision every 0.12 s.
3. `updMech`, then `updSquad` for each squad (soldiers, Ponies, vehicles), then each entity by kind (`updNative`, `updTurret`, `updHauler`, `updCrew`...).
4. `updAirship`, `updProjs`, `updBullets`, `updBurns`, `resolve()` (pushes overlapping units apart by `mass`).
5. Velocities, effects, wreck smoke, drop dead entities, radio queue, camera.

**Render order**: ground canvas, ground effects, orders and selection, wrecks, `M.drawExtra`, buildings, walls and towers, other structures, props, seen enemies, squads, the walker, projectiles and bullets, additive effects, top effects, the jungle canopy (`brushCv`), fog, the bombing Albatross, objective, health bars, floating text, vignette.

**Helpers you will use**: `damage(e, amt, type, src)` and `kill(e)` (with per-kind `KILL_SPECIAL[kind]` and `WRECK_DRAW[kind]`), `explode(x, y, R, dmg, wallMul)`, `fireWeapon(src, x, y, a, wp, spreadMul)`, `moveDir` and `steer` (obstacle avoidance), `routePoint` (cave nav and wall routing), `pickTarget`, `visible(e)`, `hitDist(e, x, y)`, `aimLead`, `fx({type,...})`, `smoke`, `sfx(name, vol, x, y)`, `noise(x, y, R)` (alerts natives), `say(who, text)`, `sayKey(key, vars, prio)`, `B_(id)` (base building level), `up(id)` (upgrade level).

**V20 plumbing for new contract kinds** (`p_save.js`, `p_sheets.js`). A part file that adds a contract kind registers it instead of editing the big switches:

- `CINFO[kind] = (c, site) => card` for the contract card; `RESULTS[missionId or kind] = (win, c, site) => {t, k}` for the outcome line and any campaign change; `OFFERS.push((add, unlimited, flags) => …)` to post contracts each morning.
- `missionFor(c)` falls back to `c.kind` when `MISSIONS[c.kind]` exists. `c.today` shows "Today only". `JACKAL_KIND[kind] = 1` marks a Jackal job. `CLIENTS.x = {name, c}` adds a client (and a `.c-type.x` chip class in an edit file).
- A SITES entry can carry `claim: c => ({title, blurb, ...})` for its raid card.
- `M.endStat(ms, hp)` returns the end sheet's mission stat. `M.choice()` (on a win) returns `{title, text, opts: [{id, label, note}]}`: the end sheet asks first, the pick lands in `G.choice`, then the ledger and RESULTS run. Used by the Treaty of Marren rescue.

**Allied forces** (`p_allies.js`, V20): friendly AI units that fight beside us but take no orders. They are team `'p'` soldiers and vehicles in squads kept in `G.allies` (not `G.squads`), so they never show in the squad bar, can't be selected, and their deaths go to `G.allyLost`, not our death benefits. `spawnAllySquad({name, x, y, uni, weapon, hp, n})`, `spawnAllyVehicle({model, name, x, y})`, `allyGoal(sq, x, y, 'push' | 'hold', r)`; `allyThink` stops to fight anything in range, closes in when pushing, otherwise walks to the goal in short legs. Uniforms in `ALLY_UNI` (`colonial`, `militia`, `order`); weapons `ally` and `allymg` in `buildWeapons`. Their voice is `SPEAKERS.ALLY`: one shared object, so **every mission that uses allies must set its tag at setup**. Old helpers like `anyUnitNear` and `nearestFriend` count allies as ours: allies standing near an objective can complete it.

**Joint ops (V21).** The three Colonial joint ops wrap engine functions rather than editing them, each wrapper calling the one before: `drawHauler` (wagons, column and pass each draw their own trucks), `updHauler` (wagons), `routePoint` (pass, so units cross the gorge by the rebuilt bridge) and `WRECK_DRAW.hab` (column). Keep that pattern (`const _old = f; f = function (…) { if (mine) …; else _old(…); }`): a plain redeclaration would silently drop the others. Each mission sets `SPEAKERS.ALLY` (tag and colour) at setup for its Colonial lead. Pass and column drive their allies and trucks themselves: `allyThink` counts towers as targets (a trooper got stuck shooting one), and `updHauler` stops a truck when nobody is within 230.

**The base map grows with the walls (V22, `p_basemap.js`).** Scrapline Main is laid out in the Kessel Spur's own 2000 × 1640 "base coordinates" (`BASE_B`, `SPUR_CAVES`, `GARAGE`, `padLanders`, yard props: hundreds of literals). Once the command post pushed the wall to the map edges there was no jungle left, so attackers appeared at the wall. Rather than rewrite every literal, the two missions fought at the base (`base` and `tour` without a site) shift the whole layout into a bigger world: `BOFF` is where base (0, 0) sits, chosen by `baseOffFor()` so at least `BASE_MARGIN` (650) of jungle lies beyond the perimeter on the north, west and east. Only the boundary converts: `baseWorldSpec()` shifts every spec field (cave tubes, rooms, nodes, lamps, cliff function, obst, block, covers, brush) and paints the base spec translated by `BOFF` (`SPUR_PAINT_OFF` tells `paintSpurRock` and `prop()` about the shift); `buildBase(BOFF)` creates buildings, turrets, towers and the wall shifted; the missions convert their own points with `bw(x, y)` or `+ BOFF`. Buildings draw relative to themselves, so their art follows. The base tab picture paints `baseSpec()` unshifted. The belt gets its own path points and exits at the new edges, trails from the gate and both side yards, and `baseEdgeAt` spawns along the whole north edge and the west and east edges. `spurCliff` now tops out about 220 px beyond the old corners and falls back south, so the mountain wraps the base; `inMountain` uses the live map's cliff. Outside the wall a cleared kill zone (`KILL_ZONE` 230: no trees or brush, stumps, slash, a line of wire stakes) and wall towers that see 380 (their range is unchanged) let you watch attackers cross open ground.

**Settings, records and the ending (V23).** Two small buttons under the base screen header open them. `p_settings.js`: settings stored per device under `scrapline-settings` (try/catch; the save key is unchanged): sound on/off and a 0–100 volume (master gain), radio speed (Slow ×1.45 / Normal / Fast ×0.65, scaling hold, gap and queue in `pumpRadio`), text size (CSS zoom 1 / 1.12 / 1.25 on the base screen panels, sheets and HUD), and phone mode (default on for touch screens ≤ 820 px: bodies 16 s and at most 45, fewer smoke/sparks/puffs/casings, an fx cap of 360 instead of 900, minimap redraws at 0.5 s, canvas resolution capped at 1.5×; off-screen fx are skipped in all modes). Measured on base defence at max: render 36.5 → 14.8 ms a frame. Save codes: `SCRAP1z.<fnv32>.<base64url of the deflated JSON>` (or `SCRAP1.` uncompressed), checked for format, checksum, version and fields before replacing the save. `p_stats.js`: `SAVE.stats` (created lazily; old saves start from zero) counts contracts by family, kills (natives by type vs Jackals by type, and who made them, from `e.lastSrc` set in `damage()` and a `statKill(e)` hook at the top of `kill()`), people saved per mission (read from each mission's own end state, only on a win), Oskai taken alive, the roll of the fallen, money, ammunition, outings, sites and records. It wraps `applyResult`, `renderHQ` and `openHQ` from its own file. The Records folder has six tabs (Overview, Kills, Saved, Missions, Fallen, Money). The first time the base screen opens after the Drumhold falls, a Colonial dispatch epilogue shows once with headline stats and "Carry on"; the game continues and the dispatch can be reread from Records. On test pages it only shows with `window.__EPI`.

## Maps and world

A map is a spec object returned by `M.map()`; `newGame` calls `buildMap(spec)`, then `mapCanvases()` (ground, canopy, minimap, fog), then `M.setup()` to place units and enemies.

**The spec**: `{ w, h, seed, treeN, brushN, clear: [[x,y,r]], roads: [{pts, w}], trails, streams: [{pts, w, bridges, fords}], brushF, obst: [[x,y,r]], block: [[x,y,r]], covers: [{x,y,r}], cave, noTree(x,y,r), paint(g, rnd) }`. Trees and brush are scattered from the seed, avoiding clearings, roads and streams. `paint(g)` draws everything special to that map onto the ground canvas: pads, huts, walls' footings, decals.

- New maps can be up to **double** the old size; they run fine on phones. The V19 maps go up to 2000 × 2800 (the Saltfen). The old 1800 × 2200 cap was a guess that turned out wrong. The user chose to keep existing maps as they are, so only new maps get bigger.
- The ground canvas also takes runtime scorches and arrow decals through `gctx`, so explosions leave marks for free.
- Streams slow units (`terrainSpeed`: 0.5 in water, 0.8 at a ford, 1 on a bridge).

**Three collision lists**, all circles, rebuilt by `buildMap`:

| List | Used by | Notes |
| --- | --- | --- |
| `obstacles` `{x, y, r, ...tag}` | `steer`, `moveDir`, `resolve` | Tag them (`wallE`, `towerE`, `tankE`, `propE`, `log`) so you can remove them later by filter. |
| `blockers` `{x, y, r, ref?, team?}` | `updBullets` | Stop bullets. With `ref`, that entity takes the damage; with `team`, that side's own bullets pass. |
| `covers` `{x, y, r}` | `inCover(e)` | Soldiers inside dodge a share of hits (35% of ours, 45% of theirs). |

A tagged obstacle that outlives its thing is an invisible wall. When something can be destroyed, remove its obstacles, blockers and covers in its kill function.

**Caves.** `spec.cave = { out, cliff(x), tubes: [[ax, ay, bx, by, width]], rooms: [[x, y, r]], nodes, links: 'auto', linkR, exits, lamps }`. `shapeClr` measures clearance to the nearest tube or room wall (or the cliff when `out`). `buildCave` turns that into a grid plus a node graph that `navPath` searches. `caveConstrain` keeps each unit inside the shape shrunk by its radius.

- A unit fits a tube only if half the tube's width is more than its radius plus 2. Walkers have radius 20, so their tubes must be at least about 46 wide; vehicles 16 to 20.
- **Where a tube meets a room, end the tube well inside the room.** The tube shrunk by the unit radius must overlap the room shrunk by the radius, or big units stop dead at the door. The Version 15 mine adit had exactly this bug.

**The Kessel Spur** (`p_spur.js`): a 2000 × 1640 map shared by landfall, Into the Spur and the base. `spurCliff(x)` is the cliff line (lowest at x = 1000, y = 1120). `SPUR_CAVES` holds the named cave parts (`entrance`, `hall`, `hangar`, `barracks`, `cmd`, `shop`, `dorm`, `mine`, `armory`, `range`, `power`, `vent`, plus mission-only ones). `spurSpec(o)` combines a list of parts into a map and paints the rock, and `spurMouth` finds where a tube breaks the cliff so a portal can be drawn there.

**Walls and rings** (`p_world.js`): a palisade or wall is a ring of segments with gates. Each segment is a `wall` entity with its own obstacles and blockers. `ringRoute` sends units through gates or to the nearest breakable segment. Towers on a wall carry a perched archer or gunner (`perch`). Rounds with `luck >= 0.4` pass a tower and hit the shooter on top.

**Rock bands** (`p_clients.js`, V19): closed valleys and gorges are walled with cliff rock instead of trees. Each band is a closed outline `[[x, y], …]`. `paintRock(g, poly, seed)` paints it onto the ground canvas, `rockObst(polys)` fills only a band along its rim with collision circles (step 52), and `inRock(polys, x, y, pad)` keeps trees, props and spawns out of it. Survey Area 14 and the gorge shrine use them.

**Stone walls** (V20). Two new Oskai wall styles: Kethra's `kstone` (drawn in `p_city.js`, which wraps `drawWall` and `drawNTower`; its towers carry `t.kstone`) and the Drumhold's `vstone` (`WALL_KIT.vstone` in `edits20_fortress.py`: 1500 hull, gate 2200, bullets 80% resisted; towers carry `t.stone`, drawn by `drawStoneTower`). Both shrug off rifle fire: explosions, kicks and walkers do the breaching.

**Fog**: `vis` and `explored` grids at `FOG_C` resolution, refreshed every 0.12 s from each of our units' `sightOf(e)` radius (215 for walkers, 185 for soldiers, 230 for marksmen, 235 for vehicles). Fixed structures always draw, and fog paints over them. `G.noFog = true` disables it, which the tests use.

## Player units

Everything we field is an entity with `team: 'p'`. Squads, Ponies and the vehicle live in `G.squads`; the walker is `G.mech`. `updSquad(sq)` sends each member to `updSoldier`, `updPony` or `updVehicle` depending on the squad's `pony` and `veh` flags, so selection, orders and the HUD treat all three the same way.

**Orders** are `{type: 'hold', x, y}` or `{type: 'attack', target}`. An attack order whose target dies or flees falls back to hold where the unit stands. `sq.hold` (or `m.hold`) means "hold fire"; any non-bullet hit clears it and plays `returnFire`. Targeting (`pickTarget`) re-thinks every 0.3 s and only picks enemies that are visible, not fleeing and, in caves, in line of sight (`caveLine`).

**Squads.** Four soldiers each, in the `FORM` box offsets. The names come from `SQUAD_POOL` (Alpha to Foxtrot, each with a lead and colour) and the type from `TYPES`:

| Type | Weapon | HP | Hire cost | Notes |
| --- | --- | --- | --- | --- |
| Rifles | rifle: range 230, 30 dmg | 50 | 35,000 | All-rounders |
| Breachers | shotgun: 6 × 10, range 115 | 60 | 35,000 | Grenades also breach walls |
| Marksmen | marks: range 300, 48 dmg | 45 | 50,000 | Needs barracks 2 |

Soldiers walk at `SOLDIER_SPEED` 42, spread more when moving (× 2.5), and carry `2 + nades + armory` grenades (thrown with `throwFrag`, reach 140). They heal at a med point (`G.heal`) or, with med bay 2, slowly when out of contact. Body armor adds 15 HP per level.

**Walkers** (`WALKERS`, stats in `mechStats(model)`):

|  | Old Mule | Jackrabbit |
| --- | --- | --- |
| Hull | 450 | 480 |
| Speed / turn | 22 / 1.0 | 25 / 1.15 |
| Guns | twin rotary cannons (`mg`: range 260, 16 dmg, 0.11 s) | two arm guns, same `mg` weapon |
| Heavy | rocket salvo: 4 rockets, reach 320, 2 a mission | top cannon: 1 aimed shell, 3 a mission |
| Cost | owned at start | 420,000 cr + 40 t ore, needs Mech hangar 2 |

Walker mechanics worth knowing:

- **Heat**: each shot adds `heatPer`; at 100 the guns lock (`over`) until heat drops below 35. The AI fires in bursts of 10 with 0.8 s pauses to stay cool.
- **Faults**: every 40 to 70 s a jam (8 s) or a servo fault (half speed, 8 s). The servo rebuild removes servo faults.
- **Kick**: anything touching the walker takes 34 (90 to structures) and is shoved back, every 1.6 s.
- **Reboot**: the first time hull hits 0 the walker is `downed` for 20 s and restarts at 30%. The second time it is scrapped and leaves a wreck.
- **Pilot mode** (`G.mode === 'pilot'`, versus `'cmd'`): twin sticks drive the walker directly. Squads then follow in a fixed formation behind it (`G.follow`).
- **Muzzles**: the Mule fires from (40, ±17) off the hull centre, the Jackrabbit from `JR_ARM` (32, ±25). These sit where the drawn gun bores are; if you redraw a gun, move these too.

**The Hussard** (V20, `p_hussard.js`, internal id `hussard`): the third walker, drawn from the user's photo (olive drab, boxy torso with a cockpit hatch, shoulder rocket pods with 3 × 4 tubes and hazard trim, a twin-bore cannon on each forearm). 430 hull, speed 33, turn 1.5, r 20. Its arm cannons replace the machine guns: one shell from alternate arms every 0.38 s, 38 damage plus a burst (radius 16, 18 damage), range 290, heat 5.6 a shot, 160 shells + 50 per drums level + 25 each for the supply depot and armory. Its rockets are the Mule's salvo of 4 with each blast at radius 80 / 140 damage (Mule 40 / 70), 2 salvos + the rack. `mw(m)` returns the cannon weapon for it; muzzles at `HS_ARM`; bullets can carry `boom` so shells burst where they stop; `say()` rewrites MULE lines to HUSSARD. Cost 640,000 cr + 50 t kythite; needs the Machine shop and the Walker depot.

**The Hussard's look (V21, settled in V22).** The user found the V20 drawing too long and disliked its pods: "much less long, more a bipedal shape than a walker", rocket launchers facing forward, darker green. `drawHussard` dispatches on `HS_LOOK`. V21 shipped `'A'` ("Brick": a short square-shouldered hull, pods on the shoulders whose tubes run forward to a hazard-framed face). The user then picked "D with the legs and rocket launchers of A", which is V22's default `'D'`: D's chest that steps in at the front, a raised cockpit head with a visor and two amber lights, a power pack with exhaust stacks and a whip antenna, two white chevrons on the back plate and a slight sway while walking, on A's legs (`hsLegs`) with A's pods (`hsPod`). `'A'`, `'B'`, `'C'` and `'V20'` still draw. Helpers: `hsArms` (the V20 cannons, unchanged), `hsLegs`, `hsPod`, `hsHull`, `hsChevrons`, `hsPack`, `hsVisor`, palettes in `HS_LOOKS`. Muzzles are `HS_ARM` (33, ±21) and the rocket origin `HS_POD` (10, ±18.5).

**Walker start-up (V23, `p_startup.js`).** The user asked for a "system turn on, flips and switches" at every deploy, each walker its own, the Mule longest and in a set order. `startMission` ends with `walkerStartup(go)`: a cockpit panel slides up while `G.state` is `'startup'` (clock, enemies and radio frozen), and `go()` shows the banner and starts the mission once the walker is up. Old Mule ("Cold start"): seven toggles laid out out of order, four needle gauges, seven lamps, a taped handwritten card with the order (battery, fuel pump 1, fuel pump 2, hydraulics, gyros, ignition held 1.5 s while the RPM needle climbs, guns arm, drive); a wrong switch stalls her (everything drops, start again from the battery) and after a stall the next correct switch glows. Jackrabbit ("Quick start"): four rockers in the order MASTER, FUEL, START, WEAPONS against a printed strip. Hussard (Zender Foundries): one START key and six self-checks. Skipped with no walker deployed and on the base walk. Controls are `#su [data-su=step]`; test pages (`window.__TEST`) skip it unless `window.__STARTUP` is set. Uses the Caveat font (Google Fonts) for the card.

**The Marren squad (V21).** The ex-Jackals who join after the Treaty of Marren rescue (pool key `MARREN`, squad type `jackal`, label Freebooters, 55 hp, not for hire) have their own look and gun. `drawSoldier` hands them to `drawMarren` (brown coat, bandolier, red bandana, a drum-fed autorifle, the squad colour on an armband). Their weapon is `jrifle`: range 205, cooldown 1.0–1.5 s, 19 damage, spread 0.1, so quick to fire and rough to aim; drills, the armory and training include it. The army tab shows them as their own card (`marrenRow`, with a four-man portrait from `marrenBadge`). `fleetInit` converts a V20 Marren squad (type rifle) to `jackal` on load.

**Ponies** (`makePony`, `PONY_*`): small one-pilot walkers, up to 2, 85,000 cr each. 220 HP (+15% per plating level), speed 30, sight 205, an MG (`pony` weapon: range 215, 12 dmg, 0.24 s), their own armour table. Each Pony is a one-member squad with `pony: true`, so it takes a squad slot on the brief.

**Vehicles** (`p_vehicles.js`, `VEHICLES`): one vehicle slot per mission, banned on missions with `noVehicles` (Into the Spur, the mine assault, landfall).

|  | Bison (`apc`) | Nomad (`gun`) |
| --- | --- | --- |
| Role | gun truck, 4 big smooth tyres | 8-wheel tank destroyer |
| HP / speed / turn | 440 / 30 / 0.7 | 290 / 44 / 0.9 |
| Weapons | two MGs that aim and fire on their own: nose (`apc`) and roof (`vmg`) | one cannon (`vcan`: range 380, 165 dmg, 3.2 s), splash radius 46 |
| Cost | 180,000 cr | 240,000 cr + 20 t ore |

`driveTo` steers like a vehicle: it turns only while rolling, reverses when the target is close behind it, and slows to 45% in tight turns. Do not let it pivot in place; the user asked for slow, realistic turning in V17. The vehicle squad has `veh: true` and its single member has `kind: 'veh'`.

**Repairs** (`p_fleet.js`): after a mission, `sendToShop(rec, hullFraction, knocked)` books the walker, Pony or vehicle into the shop for 1 day (light damage), 2 to 3 days (heavy) or a week (knocked down, and `lock` stops it deploying). Until then `repairCond` climbs from the damaged hull towards full, and a unit sent out early leaves with that partial hull.

Our fixed defences (turrets, sandbag lines, floodlights, walls) are also `team: 'p'` entities; `updTurret` runs the turrets.

## Enemies

There are two enemy factions. They share one entity model (`team: 'n'`, created by `spawnNative(kind, x, y, group, extra)`), one stats table (`NAT`) and one update loop (`updNative`). The faction comes from `G.foe`: `'vahlen'` (the Oskai, the default; the id kept its old name) or `'jackals'`. With Jackals, `spawnNative` swaps each Oskai kind through `JACKAL_OF` (spear → outlaw, archer → gunner, beast → gunner), so one mission roster can serve both factions.

**The Oskai** are the planet's natives: spears, bows and Thornbacks (big beasts with riders).

| Kind | r | HP | Run / walk | Attack |
| --- | --- | --- | --- | --- |
| `spear` | 7 | 50 | 66 / 28 | Melee 14 every 1.1 s; throws one javelin (26) from 22 to 60 away |
| `archer` | 6.5 | 36 | 56 / 26 | Arrows (16) after a 1.4 s draw, range 130 (210 from a tower); backs off when rushed |
| `beast` (Thornback) | 19 | 600 | 40 / 22 | Stomp 40 in a 28 radius every 1.8 s, knocks back; charges at 95 when close |
| `bull` (Old Hollowtusk, V19) | 30 | 5200 | 40 / 18 | Gore 40 in a 24 radius every 2.3 s, knocks back; charges at 118 for 45 damage; runs to the next wallow at 66% and 33% hull and heals 6% there |

**Old Hollowtusk** (`p_venn.js`) is one unique bull with its own update and art (`updBull`, `bullGore`, `drawBull`), hooked into `updNative` and `drawNative` by `edits19.py`. It prefers the walker, then a vehicle, as a target, and explosions do not knock it back (mass 18). Its tusks survive unless the killing blow is an explosion: `damage()` now records `e.lastHit = type`, and the trophy checks `lastHit !== 'blast'`.

Arrows and javelins are lobbed projectiles (`loose`): they aim at where the target will be, with an error that grows with distance, and leave a decal where they land.

**Prisoners** (`p_frd.js`, V19, used by Live specimens): when an Oskai group breaks, each fleeing spearman or archer surrenders 65% of the time, and once the palisade is down one under 30% HP surrenders 45% of the time. `makeCaptive(n)` makes it neutral (`team: 'x'`, `kind: 'captive'`, the old kind kept in `was`); it kneels with its arms tied behind. A squad standing next to it with no enemy close ties it in 2.5 s (`bound`), and bound prisoners walk to the transport. Prisoners can still die (`KILL_SPECIAL.captive`, then `M.onCaptiveDown`), mostly to explosions. They never try to escape.

**The Jackals** are human outlaws, not so much one faction as what people call the various pirate, outlaw and bandit groups. Every one of them has a gun, so rosters converted by `jackalList` are thinner (about 60% as many).

| Kind | HP | Weapon (`PGUN`) |
| --- | --- | --- |
| `outlaw` | 42 | Rifle: range 172, 13 dmg, a shot every 2.2 to 3.2 s |
| `gunner` | 56 | MG: range 180, 8 dmg, bursts of 6 |
| `hopper` (the **Rook** walker) | 760 | Turret: range 205, 15 dmg, bursts of 5; kicks walls |
| `jtruck` | 650 | Convoy and raid trucks, can carry gunners |
| `goliath` (Vasko's walker, boss) | 1300 | Cannon (range 250) plus an MG |
| `bulwark` (Ilka Dorn's walker, boss) | 2400 | Long autocannon: range 260, 24 dmg, bursts of 4 |

They are deliberately shorter-ranged, slower-firing and less accurate than our guns. Gunmen (`updGunman`) walk into range, stop, take an aim time, fire, and shuffle sideways now and then. Explosions **stun** the walkers (`hopperStun`: Rook 2.8 s, the bosses 1.2 s, with an immunity window afterwards). That is the intended counter, and the radio tells the player.

**How a native thinks** (`nativeThink`, every 0.35 to 0.55 s):

1. Look for our units within sight: 160, or 240 once alert, halved against a target in brush.
2. Score by distance, with bonuses for haulers (−50), rigs (−30), crew (−15) and buildings (the command post −40). Thornbacks avoid soldiers (+60). The Jackal walkers go for our walker (−70).
3. If there is a ring wall in the way, melee kinds target the wall segment `ringRoute` picks.
4. Otherwise, an alert native walks to the last known position and gives up after 9 s. One that was never alerted follows its `route` (a patrol), or stands at `home` and looks around.

**Noise and alerting**: every shot calls `noise(x, y, radius)` (MG 430, rifle 300, explosion 600). Natives in that radius (less through rock in caves) become alert and head to near the source. `alertNative` spreads to group-mates within 260. A group with `drums: true` alerts all of itself at once and plays the war-drum line.

**Groups and morale**: `group(id, opts, list)` spawns a roster as one group with `breakAt` (default 0.4). Each death calls `checkMorale`. When the living (plus queued) count drops to `n0 × breakAt`, `breakGroup` makes them all flee to the map edge, or to the camp if `fleeTo: 'camp'`. Fleeing natives that reach the edge, or are stuck out of sight, are removed and counted in `G.fled`. Most missions win on morale, not on killing every last one.

**Scaling**: `G.threat = threatNow()` grows 3.5% a day to at most 1.6, with extra for defending higher-tier sites, and adds spearmen to rosters. `G.force = 0.38 + 0.16 × (squads + Ponies + vehicle, + garrison at the base)` thins rosters when we bring a small team. If you add a new unit type we can field, count it in `force`.

**Waves**: `spawnWave({s, a, b, dirs}, gid, target)` queues spearmen, archers and beasts (passed through `foeWave` for the Jackals; at the base, two beast slots become Rooks) in `G.spawnQ` at edge anchors. The main loop releases each one at its time, already alert and heading for the target. Newer missions use `edgeWave(list, gid, points, target, delay)` and `threatList` from the shared helpers in `p_raids2.js`.

**Kill hooks**: `kill(e)` handles our walker (reboot, then scrap), soldiers (radio lines) and structures (wreck + mission `onStructLost`). Special kinds register `KILL_SPECIAL[kind]` and `WRECK_DRAW[kind]`. Missions get callbacks such as `onHopperDown`, `onBulwarkDown`, `onCrewDown` and `onHit`.

## Missions and campaign

**A mission is one object in `MISSIONS`.** `MISSIONS.hunt` in `p_vops.js` is a short, complete example to copy from. The fields:

| Field | What it does |
| --- | --- |
| `id`, `type`, `title()`, `lede()` | Names and the brief text. `type` is the banner label. |
| `objectives()` | The list of objective strings. `G.obj` is the index of the current one. |
| `lines` | The mission's own radio lines, keyed (`start`, `o1`, `o2`, `win`, `lose`, …). Played with `sayKey`. |
| `map()` | Returns the map spec (see Maps and world). Use `CTX.c.id` in the seed so repeats vary. |
| `setup()` | Sets `G.ms` (mission state), spawns our team (`opsStart(DZ)` for the newer missions), spawns enemy groups. |
| `start()` | Plays the opening lines. |
| `update(dt)` | Every frame: check conditions, call `completeObj()` and `endGame(win)`. |
| `onObj(i)` | Runs when objective `i` is reached; usually plays line `'o' + i`. |
| `marker()` | The objective marker: `{x, y, r, label, search?, prog?}` or null. |
| `sub()` | The objective progress bar: `{f, txt}` or null. |
| `fail()` | Returns true to lose (beyond the default "everyone is dead"). |
| `ledger(win)` | Pay lines `[[label, credits], …]` for the after-action sheet. |
| `scout()` | Points the comms building reveals at start. |
| `noVehicles`, `P` | Optional: ban vehicles; named points, where `P.CAMP` and `P.FORD` matter for fleeing to camp. |

Optional hooks the core calls when present: `onHit`, `onStructLost`, `onCrewDown`, `onHauler`, `onDrums`, `onHopperStun`, `onHopperDown`, `onBulwarkDown`, `edgeAt(dir)`. The V19 part files add `onSurrender(c)` and `onCaptiveDown(c)` for prisoners, and `onBullCharge` and `onBullDown(e)` for Old Hollowtusk.

Shared helpers worth reusing: `beaconStep(ms, P, R, dt, secs)` and `beaconSub(ms)` for "stand here for N seconds" objectives (contested while enemies are near), `paintDZ` for the drop zone and lander, `edgeWave` and `threatList` for reinforcements, `sandbagCovers` and `drawSandbagArc`.

**Flow of a mission**: the contract board → `showBrief(c)` (pick walker, squads, Ponies, vehicle) → `startMission(c, keys, walker, vehicle)` builds `CTX` and calls `newGame(MISSIONS[missionFor(c)])` → `buildMap`, `mapCanvases`, `M.setup()` → play → `endGame(win)` → the after-action sheet (`p_sheets.js`) → `applyResult(win)` changes `SAVE` → back to the base screen. `missionFor(c)` maps a contract kind to a mission id; raids map by site through `RAID_MISSION`.

**The 39 missions** and their files:

| File | Missions |
| --- | --- |
| `p_landfall.js` | `landfall` (Landfall 1/2), `spur` (Into the Spur 2/2) |
| `p_missions.js` | `defend` (hold a site), `base` (hold Scrapline Main), `retake`, `tour` (free roam of a site or the base) |
| `p_raids.js`, `p_raids2.js` | `raid` (Ridge 9), `village` (Blackwater Bend), `mine` (Old Quarry 3, pit then tunnels), `fort` (Thornback Rise) |
| `p_runs.js` | `escort` (walk a hauler home), `recover` (Mayday) |
| `p_jackals.js` | `jackals` (Jackal camp), `hopper` (Vasko's Rook) |
| `p_jops.js` | `jfort` (Rustgate), `convoy`, `prison`, `depot` |
| `p_vops.js` | `great` (Great Settlement), `hunt`, `survey`, `relief` |
| `p_boss.js` | `bulwark` (Dorn's salvage yard) |
| `p_clients.js` | No missions: the V19 client voices, rock bands and the black-market crate art |
| `p_colony.js` | `homestead` (Hold a homestead, Colonial Authority) |
| `p_frd.js` | `cull` (Survey Area 14), `captives` (Live specimens), both for the Research Division |
| `p_venn.js` | `trophy` (Old Hollowtusk), `relics` (The gorge shrine), `heist` (Take back the sealed crate), all for the Black Market |
| `p_allies.js, p_hussard.js` | No missions: allied forces (V20) and the Hussard walker with its depot |
| `p_sites2.js` | `wells`, `saltmarsh`, `cinder`, `hollow`, `glassfall` (the five new site captures) |
| `p_city.js` | `city` (Storm Kethra), plus the crater mine site kit `SITE_KITS.deep` |
| `p_fortress.js` | `warhold` (Break the Drumhold) |
| `p_rescue.js, p_outpost.js, p_sanctum.js` | `castaways` (Distress call), `outpost` (Hold the town), `sanctum` (Relieve Glory Hill) |

**The V19 client missions.** All six are new maps. `recover` (Mayday) also got a Colonial Authority variant (`variant: 'colony'`): a supply truck down in the jungle with three settlers, crew chief Rusk.

| Mission (id) | Client | Map | What you do | Pays |
| --- | --- | --- | --- | --- |
| Hold \<homestead> (`homestead`) | Colonial Authority | 1600 × 2200; one of Brannock's Reach, Holt Creek, New Tarrow, Esker Farm | Reach the homestead, hold it for 185 s, break the last war band. Six settlers, a lodge, cabins, a dome greenhouse and a water tower behind a wire fence with one turret | 70,000 + 2,500 a day (up to 110,000), + 8,000 per settler, + 5,000 per building standing |
| Survey Area 14 (`cull`) | Research Division | 2000 × 2600 closed valley | Kill every Oskai in the valley: village, hunting camp, lake camp, shrine, Thornbacks. Groups never break (`breakAt: 0`), drums alert the whole valley, the marker points at the nearest one left | 150,000 + 2,500 per specimen |
| Live specimens (`captives`) | Research Division | Greyfen, 1800 × 2400 | Breach the palisade, break the defenders, tie up six prisoners, hold while Transport 21 lands and loads them | 120,000 + 35,000 per prisoner delivered |
| Old Hollowtusk (`trophy`) | Black Market | The Saltfen, 2000 × 2800 | Find the trail, kill the bull without blowing the tusks off, hold the carcass while the fence's cutters work. Offered once (`SAVE.flags.tusk`) | 280,000 cash, half if the tusks are broken |
| The gorge shrine (`relics`) | Black Market | 1800 × 2600 gorge | Lift three starglass relics (a squad stands at each altar), carry them down to the lander. The drums start when the first one moves; a carrier squad that is wiped out drops its relic | 90,000 per relic, + 30,000 for all three |
| Take back the sealed crate (`heist`) | Black Market | Cutwater yard, 1800 × 2400 | Get into the river Jackals' yard, search three containers, start their flatbed, drive the crate out on the east road past a checkpoint (`CW_BLOCK`). A Rook is parked in the yard | 240,000 cash + 1,000 a kill |
| Mayday, colony (`recover`) | Colonial Authority | The Mayday map | Reach the truck, hold while it is patched, bring the settlers home | 80,000 + 18,000 per survivor |

**The campaign** (`p_save.js`). New saves start on day 1 with 90,000 cr, Alpha and Bravo (rifles), Charlie (breachers) and Old Mule. The two landfall missions come first and no days pass until the Spur is taken (`SAVE.stage` 0 → 1 → 2; `founded()` means stage 2). Taking the Spur leaves Bravo and Charlie at home as the garrison.

Each night, `advanceDay()`:

1. Expires defend and base contracts that were ignored (the site or base takes the loss).
2. Moves the market (`marketStep`: prices drift around 1.0 within 0.6 to 1.55, and sometimes Kestrel posts a bulk order at 1.3 to 1.6 ×).
3. Adds each owned site's output (`nightlyOutput`) to the yard stock and takes wages and upkeep.
4. Rolls attacks on owned sites (about 16% a day, rising) and, from day 6 with the command post at 2 or more, on the base. Some are Jackals.
5. Calls `refreshOffers()`, which rebuilds the contract board.

The V19 offers in `refreshOffers()`: homestead from day 3 (35% a day), cull and relics from day 4 (30%), trophy and heist from day 5 (30%; the trophy only until it is won), captives from day 6 (25%). A Mayday is the colony variant 30% of the time. In test mode all of them are offered every day.

**The V20 missions.** All on new maps; the big ones go past the old size cap, which turned out to be fine on phones (check frame time on a real phone anyway).

| Mission (id) | Client | Map | What you do | Pays |
| --- | --- | --- | --- | --- |
| Storm Kethra (`city`, the raid on site `oc`) | Oskai city | 2400 × 3200 crater | Reach and breach the stone rim wall (radius 870, 8 towers), clear the terraces district by district (they wake one at a time), breach the lower wall, take the kythite floor on a beacon, hold 110 s against waves from 7 gallery mouths. Roof archers, Thornback pens, two supply crates on green smoke (+200 rounds, +2 salvos, +1 grenade). | Claim grant 250,000; the site then yields 45 / 65 / 90 t kythite a night, mined by the Oskai who stayed |
| Break the Drumhold (`warhold`) | Colonial Authority | 2400 × 3000 cliff valley | Form up with the Colonial column (Major Calloway, 3 Lancer squads, Lancer guns, 4 sappers, 2 APCs, a mortar battery), break the outer palisade, clear the war camps, the sappers blow the hold's gate, silence 3 war drums, take the council hall on a beacon, break the last stand (a war chief on a 900-hull Thornback). About 145 Oskai at the start on a max save. | 420,000 + 600 a kill; `flags.warhold` halves Oskai attacks on sites and the base |
| Distress call (`castaways`) | Treaty of Marren | 1600 × 2400 | Cross the river, break the siege on the Saltjack crew at Kestrel Relay 6, walk 5 Jackals (AI allies) to the lander. Then the choice: turn them in (30,000 bounty a head) or take 60,000 from their stash and they join as Marren squad (rifles, lead Cray; garrison if the barracks are full). | 50,000 Treaty stipend + the choice |
| Hold the town (`outpost`) | Colonial Authority | 1800 × 2400 | Reach the town (Carrow's Landing, Port Ilse, Fenwick Station or Halden Cross), hold 210 s against Jackal truck waves with 2 militia squads, stop the last push (a Rook and 3 trucks). 12 buildings, 14 colonists. Fails if the meeting hall falls or every colonist dies. | 120,000 + 3,000 a day (max 170,000) + 4,000 per colonist + 6,000 per building |
| Relieve Glory Hill (`sanctum`) | The Travel Biblers | 1800 × 2600 | The abbey's ring wall is open in two places. Reach the gate, break the assault on the breaches (the marker points at whatever is inside the walls), hold the walls 160 s beside 4 warden squads, break the great war band. Fails if the church falls. | 150,000 + 3,000 a day (max 210,000) + 5,000 per warden + 6,000 per building |
| Claim Gallow Wells (`wells`, site `gw`) | Oskai camp | 1600 × 2200 | A sinkhole field over crude seeps, a hunting camp, a hunting party coming home during the 85 s hold. | Claim grant 65,000; 70 bbl a night |
| Claim Saltmarsh Cut (`saltmarsh`, `sm`) | Jackal-held | 1800 × 2200 | Reed marsh and a tidal cut with a pontoon bridge; burn 3 fuel tanks, plant the beacon on the bar, Jackal skiffs come up the cut during the 90 s hold. | 80,000 + 500 a kill; 22 t black sand |
| Take Cinder Ridge (`cinder`, `cr`) | Jackal-held | 1600 × 2400 | A burnt ridge, switchback haul road, roadblock, the old Kestrel crusher with a gun tower, a Rook on the pit floor, trucks during the 90 s hold. | 85,000 + 500 a kill; 16 t kythite |
| Clear Deephollow (`hollow`, `dh`) | Oskai village | 1800 × 2400 | A sinkhole under a cliff with 3 cave mouths and ledge archers; sorties from the caves; 100 s hold. | 110,000; 19 t kythite |
| Storm Glassfall (`glassfall`, `gf`) | Oskai shrine town | 1800 × 2600 | A waterfall into a plunge pool, a palisaded shrine town (6 towers), the starglass shelf behind the falls; 105 s hold. | 160,000; 4 kg starglass |

The V20 offers: the Drumhold once, from day 8 after the Great Settlement falls (day 12 otherwise) and the command post at 4; Distress call from day 4 (25% a day), Hold the town from day 5 (30%), Relieve Dawnwatch from day 6 (22%). All are offered every day in test mode. The five new sites and Kethra appear as raid contracts while unclaimed (Kethra needs the command post at 4).

**Base defence scaling (V22).** Up to the first wall and two turret levels Hold Scrapline Main plays as in V21 (waves ×1.35 per wall level, one extra Thornback per wall level). Beyond that `baseWaveScale()` adds 0.16 per turret level above 2 and 0.2 at command post 5; scrap and fortress walls bring more Thornbacks; from the scrap wall every wave comes from one more side; with a scrap wall and turrets 3 a sixth wave lands at 232 s (a storm: most of it on one wall, 4 Thornbacks), and with a fortress wall and turrets 4 a seventh at 262 s (two walls, 5 Thornbacks). `baseHold()` adds 30 s per extra wave and 20 s for the longer walk in, and the mission only ends after the last wave has landed. Bot results: mid save 4 of 20 lost (V21: 8); a full base loses nobody but the storms breach and burn 3–4 buildings. Peak attackers alive at once is about 225 at max: keep it near that, more is hard on phones.

**The V21 joint ops.** Three Colonial Authority jobs where Colonial troops fight beside us, each a "Today only" card labelled JOINT OP (all always offered in test mode):

- **Settler convoy** (`wagons`, `p_wagons.js`, from day 4, 30%): four trucks of families (850 hull, canvas tilts that fire arrows can set alight) go north to found a homestead, with Sergeant Dunmore's squad, Corporal Okafor's machine-gun squad and an APC. The trucks only roll while one of ours is near; ambushes at the ford, the brush, the ridge road under cliff archers, an Oskai village, and a fallen tree the walker must shift; then a 75 s hold at the claim while settlers unload, with three waves. Fails below 2 trucks. 90,000 + 2,500 a day (to 130,000) + 30,000 a truck. Voice: Wagonmaster Odile Brask.
- **Relief column** (`column`, `p_column.js`, from day 6, 25%): Kell's Ford has been besieged nine days. Captain Whitlock's three rifle sections, a gun section, the APC Dogged, two mortars and two medic trucks break the siege camps and the log gate, link up with Constable Voss's 8 militia, hold the gap while 12 civilians board, then drive out through two ambushes. Fails if both trucks or every civilian is lost. 130,000 + 3,000 a day (to +50,000) + 6,000 a civilian + 4,000 a militiaman.
- **Open the pass** (`pass`, `p_pass.js`, from day 7, 20%): Halloran's four sappers (orange hard hats), Sergeant Oduya's escort and the engineers' truck blast a road through the High Notch: take a stockade, cover the drilling at a rockfall (40 s), hold the gorge while they rebuild a rope bridge (50 s), storm the summit camp, then hold the saddle (45 s) until the plug blows. Work only counts while sappers are at the point; without them our people work at half speed. 190,000 + 40,000 if all four sappers live + 500 a kill.

**Sites** (`SITES`): Site 7 (crude, owned at start), Ridge 9 (ore), Blackwater Bend (black sand), Old Quarry 3 (ore, deep mine) and Thornback Rise (starglass). Raiding a site claims it. Site upgrades (`SITE_UP`) add output and defences, which lower the odds of an attack being lost. A site can be `owned`, `damaged`, `overrun` (a retake contract appears) or `unclaimed`.

V20 doubled the sites to 11: Gallow Wells (crude), Saltmarsh Cut (black sand), Cinder Ridge (kythite), Deephollow (kythite), Glassfall (starglass), and Kethra (kythite, inst `deep`, by far the biggest output). Old saves get the new sites as unclaimed when they load. Defend, retake, escort and tour on the new sites reuse the site kits by inst; Kethra has its own kit with Oskai labourers carrying ore baskets up the crater ramp under our guards (they crouch when enemies come close).

**Economy**: four resources in `RES` (crude, kythite ore, black sand, starglass) are sold from the yard at `priceOf(r)`, which the refinery raises for refinable ones. Buildings and walkers can cost materials (`mats`) as well as credits.

**Test mode**: `SAVE.unlimited` is true in new saves. Everything is free, nearly every contract kind is offered every day (escorts and maydays are still random), and the base screen shows "Build everything" and "Strip back to day one" buttons. The credits pill toggles it. Keep it this way unless the user asks; it is how they review new content.

**Saving**: `SAVE_KEY` is `'scrapline-v14-save'` and the save version `v: 14`. Do not change either, or the user's progress is wiped. Add new fields with defaults instead (see `fleetInit`, which fills `SAVE.walkers`, `SAVE.ponies` and `SAVE.vehicles` on old saves). `loadSave` merges onto `newSave()`, so new top-level keys get their defaults automatically.

## Scrapline Main (the base)

The base is the Kessel Spur map with the base cave parts switched on. It is used three ways: painted as the base screen backdrop (`p_hq.js`), as the map of the `base` defence mission, and as the free-roam `tour`. `baseSpec()` in `p_base.js` builds it; `paintBase(g)` paints it. Everything depends on the building levels in `SAVE.base` (read with `B_(id)`), so **check any change at several levels**. The test-mode "Build everything" and "Strip back to day one" buttons are the quickest way.

**Geometry**: `SPUR_B = (1000, 1120)` is the cave entrance at the lowest point of the cliff. North of it is the jungle bay; south of it is the mountain. The cleared yard is a rectangle that grows with the command post (`CLEAR_RECT`, `clearBox()`), and from command post 3 the perimeter wall runs cliff to cliff around it (`WALL_RECT`, `wallBox()`), with a 92-wide gate at x = 1000. A straight main road runs from the gate to the cliff entrance; cross streets run at y = 900 (`ST1`) and y = 780 (`ST2`).

**Where everything is.** `BLD[id].at` is an offset from `SPUR_B`; the world positions:

| Building | World position | Notes |
| --- | --- | --- |
| Command post | (1000, 1468) | Deepest cave room |
| Motor pool | (1000, 1285) | The big entrance hall (`HALL`) |
| Barracks | (655, 1300) | West cave; dorm from level 3 |
| Mech hangar | (1345, 1305) | East cave; walkers park here (`walkerBay`), Mule left, Jackrabbit right. Machine shop from level 2. |
| Armory / Power plant | (400, 1215) / (1640, 1210) | Inside the mountain, far west and far east |
| Comms | (870, 1160) |  |
| Dropship pad | rectangle (1032, 858), 176 or 296 wide | Against the east side of the main road; landers at `padLanders()` |
| Base mine (rigs) | (700, 975) | Levels 1 and 2 are crude rigs |
| Kythite mine | portal near (338, 872) | Level 3: an adit into the west end of the mountain to a gallery at (172, 1168) and a stope at (98, 1318), with a tipple at (372, 828) |
| Med bay | (870, 840) |  |
| Refinery | (1520, 870) |  |
| Supply depot | (520, 900) |  |
| Crew quarters | (420, 650) |  |
| Training ground | (730, 600) |  |
| Air wing | (1330, 650) | Albatross hangar, fuel truck, tilt-rotor pads |
| Hangar | (1575, 640), 200 × 190 | Square shed with walls as collision circles (`garageWalls`). The Bison and Nomad park in the two back bays (`vehicleBay`), the Ponies in the south-east room. |

The names were changed in V16 at the user's request: the cave hangar is the **Mech hangar** (internal id `hangar`) and the outdoor shed is the **Hangar** (internal id `garage`). Keep the ids; only the display names changed.

**Walker depot** (V20, BLD id `wyard`, needs the Compound headquarters, 150,000 cr + 20 t kythite): the Mech hangar only holds two walkers, so the user asked for a depot outside the mountain where Old Mule moves. It is a 210 × 88 shed in the north yard with its east end lined up with the Hangar below it; its west end is all door, onto a concrete apron. Once it is built Old Mule sleeps there (`walkerBay('mule')` returns the depot bay, facing out of the door) and the Jackrabbit and Hussard share the cave hangar. The Hussard can't be bought without it.

**The lived-in yard (V22, `p_yard.js`).** Asked for "small buildings, random doodads", the user picked small buildings, crew life and industrial clutter. `yardExtra()` lists the pieces in base coordinates with collision circles (baseSpec adds them), `paintYardExtra(g)` paints them inside paintBase (anything that should be a real object goes through `prop()`), and `yardCrewPosts()` adds 14 spots the tour's workers wander to. By command post level: 1 a washing line; 2 a camp fire with benches and three people, a radio shack, a parked box truck; 3 a second gate booth with a guard (with a wall), a fuel point by the east cliff and a pipe from the refinery (once built); 4 containers, crate stacks, floodlights and sandbags along the inside of the north wall, a shed; 5 a canteen with picnic tables, a kickabout pitch with players, a second camp fire, latrines, a washing line, a shed and a scrap pile down the west side. 23 pieces at max, 11 of them props. The perimeter road (command post 5) now runs down both sides to the cross street and turns in to meet it; it used to run on into the rock.

**Running the base (V23).** Overnight building: a build or upgrade is paid now and queued in `SAVE.building`; `finishBuilding` raises the levels at the start of `advanceDay`, before the night's attacks, and the morning report opens with "Finished overnight: …". A queued level counts for nothing until then (prerequisites, bonuses, the map); several jobs can go up at once; scaffolds, work crews and poured foundations show in the base picture, the base walk and base defence. Test mode's "Build everything" (`data-maxall`) and the test save steps stay instant. Tap to manage: tapping a building or plot in the base picture opens a panel with its level, what it does, the next level, cost, the upgrade button and "Show in list". Morning events (`DAY_EVENTS`, 13): from day 3 a 55% chance of one a morning: supply chute, power cut, jungle fever (a squad off duty), trader at the gate (choice), lost patrol (choice), Colonial inspection, Thornback in the wire, storm, deserter (choice), volunteers (choice), thief in the yard, price spike, a fence's crate. Choices have a default, applied if the report is closed with "Open the board".

**V24 fixes (from the user's phone screenshots).** The Sites tab gets its own tall frame (`.view.sites #hq-view`, aspect 3:4) and re-spaced positions (`mx`/`my` in `SITES` and `MAIN_POS` are fractions of that portrait frame); `drawRegion` places each label below its marker, else above, else nudged sideways, so none overlap; taps use the canvas's real aspect. Base: a link road at x 1380 from the cross street (ST2) to the refinery road (with a refinery, command post 3+), which the user drew in; short spurs (the airship pads, the med bay) are plain fills laid after the streets so no road edge cuts across a junction (that made the "weird patch"); the yard's box truck stands upright beside the link road; the depot truck is backed onto the dock instead of the roof; the rigs' pump shed no longer sits on the second rig's tank, and the rig tank truck parks below the pads; the crew-quarters path meets the street instead of running along it. The glass-dig kit stencils the site's own tag (Glassfall used to say THORNBACK). `yard22_check.py` reports CLEAN with these changes.

**V25 (side gates, square hangar, region map, every site rebuilt).** Base: `wallLineSegs` takes a list of gates and `wallGate()` adds a west and an east gate where the side trails meet the wall (y = (wallBox().y0 + 820)/2), with dirt tracks in to the yard roads; the side turrets and towers moved off those spots. The mech hangar is a 230x230 square cave room (a new rect cave shape: clearance, constrain, carving, painting), bays along the east wall facing the blast door with their own lanes; bay 3 by the door is used only when all three walkers are home and there is no walker depot; parked walkers are solid. Motor-pool trucks follow a smoothed arc path, brake, back into bay B3 nose out, wait and pull out, one in the hall at a time. Sites tab: a 150 x 182 km painted survey sheet (`rgFeat()` in p\_hq.js; SITES `mx`/`my` are km, Main at (75, 112)) with drag, pinch and wheel, Main/All/+/- buttons, grid letters, a scale bar, edge pointers and fog beyond what has been walked. Sites: every site has its own layout in `p25_s_<id>.js` (`defSite`/`siteLay`, fields in SITES25\_API.md): its own map, a fence that follows the land (star-shaped `Rf` rings; `ringR`; units use the gate with the shortest walk), turrets, covers, retake/tour/HQ-view points, and a life layer (`p25_0_life.js`) of pressed Oskai labourers, company crews, guards and vehicles who take cover when attackers come; art helpers in `p25_0_art.js`. Villages kept at Blackwater Bend, Deephollow, Glassfall and Kethra; camps levelled at Ridge 9, Gallow Wells, Old Quarry 3 and Thornback Rise; company crews only at Site 7, Saltmarsh Cut and Cinder Ridge. `saPlug` (run by `siteSpec` for every site) closes slots a walker could wedge into; `waveMul(st)` scales defend waves (Deephollow 0.6 before its fence, 0.85 after); retake counter-attacks use the site's `edges` and `retake.counterDirs`, and only attackers on the controls' side of the fence contest a restart (Glassfall's retake used to soft-lock).

**V26 (turrets on the walls, clipping pass).** Base: with any wall, every turret and tower stands on a raised platform in the wall line (drawn by `drawWallPlat` in p\_base.js through the `BT26_drawWall0` wrapper; never on a gate); before walls they stand inside, clear of buildings (`base26_turrets.py` checks). Hangar bays 1 and 2 moved to the north wall (bay 3 at its west end), so the power-plant and machine-shop tunnels are clear; the machine shop is dressed (lathe, drill press, mill, welding bay, walker leg); the armory level 2 cave room is a gunsmith's workshop (description changed). The north yard's range block and crew quarters swapped places, so the range fires west into its own berm; every yard element was inventoried before and after (`base26_inventory.py`). Sites: with a fence or palisade, `siteTurretPos` puts turrets on wall segments as platforms (`drawSitePlat` via the `drawWall_v25` wrapper; a layout can set `wallTurrets` angles, as Glassfall does); before the fence they use the layout's inside slots. `siteLay` pulls sandbag nests and floodlights in off the wall. Old Quarry 3's wire runs along the cliff foot with an open gate for the adit rails; Blackwater's stilt houses moved in; Glassfall's wall takes in both starglass faces, its 24 segments put the west door on the trail and grilles over the falls and river; Site 7's south nests moved. `sites26_clip.py` sweeps every footprint against the fence and each other.

**V27 (the 1.0 release).** No cheats: the shipped game starts with real credits (90,000), the "Unlimited credits" footer toggle is gone, and the test-mode buttons (skip the landfall, build everything, strip back) only exist on test pages (`window.__TEST`, which still starts in test mode for the harness). Old test-mode saves convert on load or import: base, sites and stock kept, credits raised to at least 75,000, board trimmed (`settleSave`). The contract board grows: `boardCap()` = 2 + (command post - 1) + floor((sites held - 1) / 2), 2 to 8, threats (defend, base, retake) always post outside the cap; contract kinds unlock by command post, sites held and day (the table is in the V27 notes of the README/handoff report: e.g. Jackal camp at command post 2 from day 3, the Drumhold at command post 4 with 5 sites from day 8). Base polish: smooth wall tops on the base's scrap and fortress walls (`drawBaseWallSeg`; site walls unchanged); the idle Old Mule twitch is fixed (its depot bay sat inside the depot's hit circle; the depot core moved in `p27_base.js`, and a walker on a hold order that makes no headway gives up and stands); the depot footprints lead onto the road and the crates moved; eight drawn players chase a ball on the pitch and clear off when anyone walks on (base walk only); the water tower moved west; the hangar crane's bridge draws over units via a new `drawOverUnits()` hook in `render`. `mkpage27.py` also writes `page27_ship.html`, the exact shipped page; `game27_ship.py` checks it has no cheat text.

**V28 (game 1.1).** Labour camp events (`p28_camp.js`): three more morning events at the former Oskai sites (escape from the pen, sit-down, fever in the pen), each with a choice and a default; their cost is credits now or a site's output for a few nights through `SAVE.flags.camp` and `campK()` in `advanceDay` (the yard line reads "(short-handed)"). Region map: a small, slow supply truck on each route to a held site, out and back with a pause at each end, loaded colour on the way home; the Sites tab redraws 4 times a second while open. Floodlights: `plugExtra()` (pairwise, in `p25_0_sites.js`) plugs the slots between floodlight poles, turrets, the installation and everything else; one Saltmarsh pole moved. Lesson: running the triangle-filling `saPlug` a second time over its own plugs hung the HQ Sites tab (roughly n^4); keep any extra pass pairwise.

**V29 (game 1.2).** Detachments (`p29_defend.js`): site defences and base attacks can be settled with "Send a detachment" from the brief's picker. Strength (walkers 6-7.2 x hull x upgrades, squads \~1 x training, APC 2.2, gun truck 2.6, Pony 0.9, plus the place's turrets, wire, sandbags, floodlights or the base's walls, turrets and garrison) against threat (site 3.6 x Oskai level x tier, x1.3 for Jackals; base 8.5 or 11); bands by ratio: 1.15+ no losses, 0.9 up to one man, 0.45 one or two, 0.3 wrecked, below that the site or base loss. Half bounty, normal benefits and repairs, all into Records. It does not take the day; units sent are out until tomorrow (`outDay`, read by `canDeploy`/`isSick`). Audio (`p29_audio.js`): the dropout was iOS leaving the context 'interrupted' while the code only resumed 'suspended'; now any non-running state resumes on any gesture, visibilitychange, pageshow or focus, a closed or stalled context is rebuilt, live voices are capped at 64 and a limiter guards the master. Four generated themes (hq, walk, jungle with rising tension, assault from 14 attackers near), three ambience beds (jungle, base, cave), crossfades and ducking; Music and Ambience sliders in Settings (defaults 35 and 40).

**V30 (game 1.3): saves on the account.** `p30_cloud.js` mirrors every `writeSave()` (now stamping `SAVE.savedAt`) to the artifact database at `data/users/<id>/scrapline` (private to the player, the owner included), one write at a time, 1.5 s after the last change and on page hide; the document is `{v, savedAt, day, json}`. On load the account copy wins when this browser had no save or holds an older one (by `savedAt`), never mid-mission; a toast says so. Without an account (signed out, a host without `window.claude`) the game stays on browser storage and the footer and Settings say so. The page declares `capabilities: {db: {}, user: {}}`. Test: `cloud30_check.py page30_ship.html` (a mock `window.claude`: fresh, cleared browser, newer and older local saves, no account).

**Other pieces**: turrets at `turretSpots()` (up to 8), wall towers from wall level 2, `baseDecor()` for tents, huts, the air wing and the mine yard, `yardProps()` for the clutter that appears as the command post clears more ground, `baseLamps()` for light pools in the caves. `baseSpec` collects a `solid` list so trees never grow through buildings or props.

**Garrison**: squads left at home (`SAVE.garrison`) defend the base and soften raids while we are away. In the `base` mission they fight alongside the team we send.

**Layout lessons from V14 and V15**: the user notices clipping. Pads must not touch the cliff, the mine must not crowd the barracks, and a lander must not sit on a road. After moving anything, run `overlap15.py` (it lists building, prop and road overlaps at every level) and look at screenshots of the base screen at levels 1, 3 and max.

## Props

Since V16, the user wants every object on a map to be a real thing, not paint. `p_props.js` does this with a single call that works in both places a map is drawn.

**The trick**: map paint code calls `prop(g, type, x, y, opts)` wherever it used to paint a crate, drum or truck.

- During a mission, `mapCanvases()` sets `PROP_SINK = []` before `renderGround()`. `prop()` only pushes onto the sink and draws nothing. In a `finally`, the sink is handed to `spawnProps(list)`, which turns each prop into an entity.
- Anywhere else (the base screen, site previews), `PROP_SINK` is null and `prop()` just paints the shape onto `g`.

So one paint function serves both, and a prop painted on the base screen is a real object in the base mission.

**A prop entity** is `{team: 'x', kind: 'prop', fixed: true, pt, x, y, a?, s?, tk?, hp}`. `propCircles(p)` gives its collision circles (a row of circles along long things like trucks and containers). Each circle goes into `obstacles` and `blockers` (with `ref: e`, so shots damage it) tagged `propE: e`, and props with `cover: 1` add a cover circle. Team `'x'` means both sides' bullets hit it through the blockers and explosions damage it, but neither side targets it.

**Types** (`PROP_T`): crate, glass, crates, drum, drums, truck, jeep, tank, gen, flood, logs, lumber, pallets, tires, reel, scrap, tarp, loo, tower, orebox, medbox, container, lander, airship. Fields: `r` or `len`/`wid`, `hp`, `cover`, `boom: [radius, damage]` for things that explode, `two` for paired circles, `ax` to rotate the long axis. Landers and the airship have `hp: Infinity`: solid, never destroyed.

**Options**: `a` (angle), `s` (scale), and `tk` for the truck body (`box`, `tank`, `ore`, `flat`, `fuel`). Use `tk`, not `kind`: `kind` would overwrite the entity kind. Fuel trucks (`FUEL_TRUCK`) and tanks explode.

**Death** (`killProp`): removes its obstacles, blockers and covers by the `propE` tag, pushes a wreck (drawn by `drawPropWreck`), and either explodes and leaves a fire (`burnAt`, run by `updBurns`) or throws sparks and smoke.

**Adding a new prop**:

1. Add the type to `PROP_T` with its size, HP and flags.
2. Draw it in `drawPropShape(p)` (top-down, centred on 0,0, facing +x, as all art is) and its wreck in `drawPropWreck`.
3. Call `prop(g, 'newtype', x, y, {a})` from the map's `paint`.
4. **Do not also list it in `spec.obst` or `spec.block`.** After the V16 conversion, the old hand-made obstacle circles had to be removed from every map. Leaving them makes invisible walls that stay after the prop is destroyed.
5. On the base, add base decor kinds that are props to `PROP_DECOR`, so `baseSpec` keeps them in `solid` (no trees through them) but skips their obstacles.

**Drawing order**: props draw in their own pass after the ground and before the natives, so units walk in front of them. Wrecks draw in the wreck pass.

**Known gaps**: the base screen paints props flat (no shadows from the live pass), and the minimap does not show props.

## Art and drawing

All art is drawn in code on a 2D canvas: no images, no sprites. Fonts come from Google Fonts: **Saira Stencil One** (stencils on buildings, titles), **Barlow Condensed** (UI) and **IBM Plex Mono** (numbers, radio tags). The look is worn industrial on dark jungle: olive and rust, oxidised metal, amber accents (`#dcb24e`), stencilled labels.

**Conventions every draw function follows**:

- **Top-down, nose toward +x.** The caller translates to the unit and rotates by its `face`; the function draws around (0, 0). Turrets and torsos rotate separately by `aim` (`t1`, `t2` for the Bison's two guns).
- **Shadow first**: the same shape in `rgba(0,0,0,.3 to .4)`, offset about (+5, +7), drawn before the body. The light comes from the top left.
- **Shading**: flat fills in two or three tones of one colour, a lighter strip for a top face, dark seams with `rgba(0,0,0,.3 to .5)` strokes. Avoid gradients except for lights, floods and explosions.
- **Every `ctx.save()` has exactly one `ctx.restore()`**. A mismatch shifts everything drawn after it and is hard to spot. One crept into `jrArmGun` in V17 through an early `restore` inside a branch.
- **`ctx` is a global** that points to the world canvas during play. Paint code that runs on another canvas (the ground, the base screen) either takes a `g` argument or swaps `ctx` and restores it, as `prop()` does.
- Use `rrect(g, x, y, w, h, r)` for rounded rectangles, `mulberry32(seed)` for repeatable randomness in paint (so the base looks the same every time), and `rr(a, b)` only for live effects.

**Render order** (`render()`): the ground canvas → ground effects (corpses, scorches) → orders and selection rings → wrecks → the mission's `drawExtra` → structures, walls, towers, rigs, turrets, haulers, crew → **props** → natives (only when `seen`) → squads, Ponies and vehicles → the walker → projectiles and bullets → additive effects (`layer: 1`: flashes, sparks, booms) → smoke (`layer: 2`) → the brush canopy at 94% → fog → the airship → the objective marker, health bars and floating text → the screen-space vignette, edge arrows and sticks.

The **ground canvas** is painted once per mission by `renderGround()` (terrain, roads, streams, clearings, the spec's `paint`, and props when not collecting), and the brush canopy once by `renderBrush()`. Anything static belongs there, not in the per-frame pass.

**Walkers and vehicles**: `drawMech(m, wreck)` dispatches on `m.model` to the Old Mule or `drawJackrabbit`. The Jackrabbit's arm guns go through `jrArmGun(m, y, s, dn, heat, style)`. `m.gunStyle` picks a look; style 1 (bare round pods) is the default the user chose, and styles 0 and 2 to 9 are the alternatives from the V17 sketches. `drawVehicle` dispatches to `drawBisonApc` and `drawNomad`; `drawPony` and the enemy walkers (`drawHopper`, `drawGoliath`, `drawBulwark`) live with their units. Every unit has a wreck form, the same function with `wreck = true` (darker, no lights).

**Working from the user's reference photos**: the user sends photos (a Jackrabbit concept, an M577 APC, an 8×8 tank destroyer) and expects the silhouette to read as that thing from above. What worked: draw a close-up contact sheet of the unit at 3 to 4 times scale in a test page, compare against the photo, and iterate on proportions before putting it in the game. When asked for options, render 3 or more variants side by side in one image and label them A, B, C.

## Radio and dialogue

The radio is the game's voice: squad leads, the walker pilot, Dispatch, drivers, engineers and the bosses talk in a three-line box at the top of the screen.

**Pieces**:

- `SPEAKERS`: tag and colour for each voice (`DISPATCH`, `MULE`, `JACKRABBIT`, the squad keys, `PONY1`/`PONY2`, `RIG`, `BESSIE`, `DRIVER`, `ENGINEER`, `TIP`, `DORN`, …). V19 adds the client voices in p\_clients.js: PELL, HOLT, RUSK, ASHE (tag DR. ASHE), TRANSPORT (tag TRANSPORT 21), VENN (its tag is set to the fence's name when a black-market job starts) and CUTTER. V20 adds HUSSARD, ALLY (retagged per mission: MAJ. CALLOWAY, MILITIA, BROTHER TOMAS or the Jackal crew lead), LANCER, BATTERY, SAPPER, CRAY, MARREN, REEVE (Reeve Daley) and PRIORESS. Add new ones with `SPEAKERS.X = {tag, c}` in the part file that needs them.
- `LINES`: the shared pool. Each key holds `[[speaker, text], …]` and one entry is picked at random.
- `M.lines`: a mission's own keys. They override `LINES` for that mission.
- `FOE_LINES.jackals`: overrides used when `G.foe === 'jackals'` ("Contact. Jackals, armed." in place of spears and bows). It is checked first.

**Calling**:

- `sayKey(key, vars, prio)` picks a line from the first pool that has the key (foe → mission → shared), fills placeholders and queues it. This is the normal way.
- `sayLine([who, text], prio)` queues one specific line (opening lines, scripted beats).
- `say(who, text, prio)` queues raw text; used for `TIP` lines.

**Placeholders**: as the speaker, `{S}` (a given or random squad), `{SQ}` (a squad name), `{D}` (the driver), `{C}` (a client voice). In the text, `{NAME}`, `{DIR}`, `{SQ}` and any key returned by the mission's `vars()`. A line from a squad that is dead is reassigned to a living squad; a `MULE` line is dropped when there is no walker.

**Walker voice**: the walker pilot speaks as `MULE` in every pool. When the Jackrabbit is out, `say()` rewrites the speaker to `JACKRABBIT` and replaces "Old Mule" and "Mule" in the text. So write walker lines once, as `MULE`.

**Priority**: 0 for ambient and tips, 1 for normal chatter, 2 for things the player must hear, 3 for critical (a squad lost, the walker down, the win or loss). The queue holds 6; lines below 2 expire after 10 s; each line shows for 6.5 s and the next waits 1.7 s plus 0.02 s per character.

**Tone rules** (from the user's reactions):

- **Do not rewrite existing lines.** An earlier "cleanup" that made the lines terse was rejected and every original line was restored. New lines are fine; before changing an old one, show the before and after and wait for approval.
- Names are fixed and recurring: Reyes, Mensah, Halvorsen, Okonkwo, Lindgren, Adebayo (squad leads), Reid and Hale (Pony pilots), Kade and Brandt (vehicle leads), Teodor Vasko and Ilka Dorn (Jackal bosses), Kestrel Mining (the first client). V19 added Deputy Administrator Pell and Maren Holt, the homestead foreman (Colonial Authority), Rusk (crew chief of the downed Authority truck), Dr. Ashe and Transport 21 (Research Division), and the fences Ines Corbin, Tobias Grell and Old Kasimir with their cutter (the Black Market; V20 renamed Marta Venn away). V20 added Major Calloway (Second Colonial Rifles), Cray of the Saltjack crew and Reeve Daley of the town. V21 renamed Glory Hill's people to Bishop Orrin Halvey, Elder Teague and Sister Lund, and added Wagonmaster Odile Brask, Sergeant Dunmore and Corporal Okafor (settler convoy), Captain Whitlock of the Fourth Colonial Rifles, Constable Hanne Voss and Corporal Oddie (relief column), and Halloran and Sergeant Oduya (Open the pass). Check this list before naming anyone: V21's parallel pieces picked Teague twice and Rees next to Reyes.

**Client voices** (V19, from the user's brief):

- **Colonial Authority**: Pell is a tired administrator who quotes forms and pays "on time, mostly". The settlers are scared and grateful. In the Drumhold, Major Calloway and Pell are finally on the offensive and sound like it.
- **Research Division**: Dr. Ashe is calm, polite and exact, and talks about specimens, samples and percentages. Never gloating or sinister. The user wants it unsettling because it is so clinical, not because it is creepy. Our squads are the ones who sound uneasy.
- **The Black Market**: the fence is courteous, cash-only and threatening by implication. This is the plainly unsavory client. In V20 only the names changed: "Marta Venn" became `{FENCE}` and "my family's mark" became "my buyer's mark" (the user asked for the rename and for the lines to stay as close as possible).
- **Treaty of Marren and the Order**: the Jackal crew are grateful and wary ("Never thought I would be thankful for a piece of paper"); the Order is gentle, dry and brave ("The barley has gone better"). Our people: "Humans gotta stick together out here, eh?"

## Testing toolkit

Everything runs headless with the pre-installed Playwright Chromium (Python `playwright.async_api`). The scripts are in `test/` in the source bundle; paths below are relative to the scratchpad folder that held `vN/` and `test/`.

**1. The test hook.** `test/mkpageN.py` reads `scrapline-vN.html`, wraps it in a doctype page and replaces the closing `boot();\n})();` with a version that also defines `window.__S()`. That returns the game's internals (`G`, `M`, `SAVE`, `CTX`, `startMission`, `startTour`, `setCtx`, `drawMech`, `drawJackrabbit`, `drawVehicle`, `damage`, `explode`, `walkerBay`, `vehicleBay`, `VEHICLES`, …) so tests can read and poke state. It writes `test/pageN.html`. **When you add a function a test needs, add it to the hook list**, and bump the file names for the new version.

**2. Fast-forward.** Every test injects this before the page loads:

```js
(() => { let now = 0; window.requestAnimationFrame = cb => setTimeout(() => { now += 50; cb(now); }, 0); performance.now = () => now; })();
```

Each frame advances 50 ms of game time (the maximum `dt`) as fast as the CPU allows, so a 4-minute mission plays in 20 to 90 real seconds. The helper `gt(pg, secs)` waits until `G.t` has moved on by `secs`.

**3. The mission bot** (`test/runN.py page plan`). It opens the page at phone size (390 × 844, touch), clicks through the intro, then runs a comma-separated plan:

| Step | Does |
| --- | --- |
| `found` / `mid` / `rich` / `max` | Set up a save: just founded, mid-game, rich, or everything built (`max` clicks "Build everything") |
| `own` | Own every site |
| `buy` / `vbuy` | Buy the Jackrabbit and two Ponies / buy both vehicles |
| `wk:mule`, `wk:jackrabbit`, `wk:none` | Walker for the next missions |
| `veh:apc`, `veh:gun`, `veh:none` | Vehicle for the next missions |
| `pon:N` | Swap N squads for Ponies on the brief |
| `god`, `heal`, `day`, `wait`, `sell`, `build` | Invulnerable team, clear repairs, add a day, end the day, sell, build |
| `tour:base`, `tour:r9` | Free-roam a site, try pilot mode, leave |
| mission kinds | `lf`, `base`, `jbase`, `defend:s7`, `jdefend`, `raid:q3`, `escort`, `mayday:ours`, `convoy`, `great`, `jfort`, `bulwark`, … |
| `homestead`, `cull`, `captives`, `trophy`, `relics`, `heist` | The V19 client missions (the homestead is Brannock's Reach at 90,000 cr). The bot has rules for each: it goes to prisoners not yet tied, carries the relics, follows the flatbed and chases the marker |
| `mayday:colony` | The Colonial Authority Mayday (beside `mayday:ours` and `mayday:civ`) |
| `SEED=N` (environment) | Seeds Math.random, so a failing run can be replayed exactly |

For each mission it pushes a contract, opens the brief, deploys, and every 250 ms real time gives orders toward `M.marker()` (walkers attack the nearest wall segment when there is a ring to breach, everyone halts to fight when enemies are close). It prints the objective timeline (`2s obj0 n35 -> 66s obj1 n19 …`), the end screen text, any brief note (such as the vehicle ban), a screenshot at 45 s, and at the end **`ERRORS: none`** or the page errors and console errors it caught. A run passes when every mission ends "Contract fulfilled" and errors are none.

Run it from inside `test/` (it opens `../scrapline-v20.html` and writes screenshots to `shots/`): `cd test && python3 mkpage20.py && python3 run20.py $PWD/page20.html max,buy,hbuy,vbuy,wk:hussard,raid:oc,warhold,raid:gw,raid:sm,raid:cr,raid:dh,raid:gf,outpost,sanctum`. Run the new missions on a mid save as well (`mid,...`; Kethra needs the command post at 4). The Treaty rescue ends on a choice sheet, so run it with `CHOICE=join` or `CHOICE=turn python3 jobs20run.py $PWD/page20.html max,castaways,army`. **Don't chain too many missions in one bot run on a mid save**: walkers go out damaged from the shop, get wrecked, and the bot fights badly without one (squads alone charge the marker and die, in V19 too).

**4. Focused scripts** (each prints `ERRORS none` at the end):

- `overlap15.py`: base layout overlaps at command post levels 1 to 5 (buildings, pad, roads, decor, turrets, towers, walls).
- `hq16.py`, `base13.py`: screenshots of the base screen and the base map.
- `ui16.py`: the army tab and brief, with vehicles.
- `turn17.py`: drives each vehicle at targets behind and beside it and prints distance covered per second, to catch orbiting.
- `veh16b.py`: spawns a vehicle, tracks it and takes UI-free close-ups.
- `guns18.py`: hooks muzzle flashes to check they come out of the drawn barrels.
- `walk15.py`: walks the walker and a squad through cave waypoints and prints where they ended up (finds dead-ends in caves).
- `deliver15.py`: takes the clean final screenshots.
- `sheet17.py`, `sheet17b.py`: contact sheets drawn straight onto a fixed canvas with `setCtx`, for comparing art variants at 3 to 4 times scale.
- `lookN.py`: a set of in-mission screenshots of the latest features. `look19.py page [ids]` shoots the six V19 missions with fog off and the HUD hidden.
- `sheet19.py`: contact sheets of the V19 art in three modes (`colony`, `frd`, `venn`): homestead buildings, captives and the transport, Old Hollowtusk, relics and the crate.
- `board19.py`: the contract board with the client dots, and the Live specimens brief.
- `pony19.py`: deploys Ponies on Old Quarry 3, calls `enterMine()` and prints the Ponies in `G.ents` before and after (both should be 2).

**V20 test kit.** `mkpage20.py` adds `ev: src => eval(src)` to the hook, so `window.__S().ev('expr')` reaches any function or constant inside the game without adding hook names. `run20.py` loads every `test/bot_*.js` file: each sets `window.__BOT[missionId] = (S, G, M, ms, mk) => result` and runs before the generic bot logic (return a result to take over the tick). New plan steps: `hbuy` (buy the Hussard), `wk:hussard`. Per-piece scripts:

**V21 test kit.** `mkpage21.py`, `run21.py` and `jobs21run.py` are the V20 scripts renamed; `run21.py` takes `wagons`, `column` and `pass` like any mission and loads `bot_wagons.js`, `bot_column.js`, `bot_pass.js`. `jobs21run.py` adds `army` (screenshot of the army tab) and `team:A+B+C` (pick the squads for the next mission), so `CHOICE=join … max,castaways,army,team:MARREN+ALPHA+DELTA,outpost` checks the Marren squad from joining to fighting. Per mission: `wagons21run.py`, `wagons21_ov.py`, `wagons21_card.py`; `column21_look.py`, `column21_ov.py`, `column21_card.py`; `pass21_look.py`, `pass21_ov.py`; `jops21_cards.py` (the three cards, run against `page21b.html` from `mkpage21b.py`); `marren21.py`; `hussard21_sheet.py` (V20 against A, B, C). `run21.py` only runs contract kinds (`village` is a map type and crashes it), `lf` must be the first step on a fresh save, and the bot has never finished `jackals` (it stalls with 4 Jackals left in V20 too). The game runs inside one closure, so a sandbox drawing can't be added with a script tag: `hussard21_more.py` passes `hussard21_more.js` to `S.ev`, which can reassign existing bindings such as `drawHussard`.

**V22 test kit.** `mkpage22.py`, `run22.py`, `jobs22run.py` as before (the bot's base-defence spot now adds `BOFF`; with the old fixed point it walked the squads out of the wall and lost everyone). `overview22.py page22.html tag base|defbase W H '[[x,y,zoom]]'` draws the walk-mode base or the defence mission with the zoom limits lifted; `BASE='{"cmd":3,...}'` sets the levels; views are in world coordinates. `jobs22run.py` takes `FOCUS=foe` to aim the `SHOTS` camera at the attackers. `hussard22_sheet.py` draws the final Hussard. `yard22_check.py` tests every yard piece's footprint against roads, buildings, plots, turrets, towers, the pad, the wall and the cliff at eight base mixes and prints CLEAN; `yard22_map.py`, `yard22_hq.py`, `yard22_lib.py` go with it. A `dbg=file.js` step with `dbgN=40` prints a JS expression through the run (used to count live attackers).

**V23 test kit.** `mkpage23.py` sets `window.__TEST` so the start-up panels and the epilogue stay out of the bots' way. `startup23.py` drives all three panels and the Mule stall; `settings23_ui.py` checks persistence and the save-code round trip; `settings23_run.py` is run23 with `PERF=0/1` and frame timing; `stats23_run.py` / `stats23_jobs.py` add `rec`, `epi` and `epicheck` steps; `base23_check.py` covers overnight building, the tap panel and each morning event (`SAVE.flags.forceEv` forces one). The bots' context is a phone, so phone mode is on in every run unless a test turns it off.

- `overview20.py page tag kind W H`: a whole-map view of a mission or the base (big viewport, fog off, HUD hidden). Zoomed-out shots show rows of red off-screen enemy indicators; they are an artefact of the forced zoom.
- Hussard: `hussard20_sheet.py` (beside the Mule and Jackrabbit), `hussard20_look.py`, `hussard20_hq.py`, `hussard20_overlap.py` (base overlaps at command post 4 and 5), `hussard20_oldsave.py` (a V19 save loads), `hussard20_run.py` (adds `giveh` for mid saves).
- Kethra: `city20ov.py`, `city20sheet.py`, `city20run.py` (adds `cmd=N`, `ev=expr`, `tag=x` and phase screenshots). Drumhold: `fortress20_ov.py`, `fortress20_look.py`, `fortress20_sheet.py`, `fortress20_card.py`. Sites: `sites20_ov.py`, `sites20_look.py`. Jobs: `jobs20run.py` (env `CHOICE`, `SHOTS=60,120`, `FOCUS=mech|ally`, steps `army`, `team:A+B`), `jobs20ov.py`, `jobs20sheet.py`, `jobs20cards.py`.
- `allytest.py` (allies beside ours in a defend mission), `fence20.py` (black-market cards and the fence's voice), `montage20.py list.txt out.png 5` (captioned screenshot grid), `tools/dlg_diff.py v19 v20` (radio lines that changed between two version folders).

**Gotchas**:

- Run long bots in the background and **wait on their output files**. `pgrep -f run18` also matches the shell that is waiting for it, so it never reports done.
- Run two or three bot runs in parallel, each with a different mission set; they share nothing.
- Hide the HUD (set every non-canvas child of `#app` to `visibility: hidden`) before screenshots you will judge art on.
- Effects such as muzzle flashes live less than one frame, and `G.fx` is replaced by a filtered copy each frame. To catch them, patch `push` on each new array with `Object.defineProperty`.
- Python f-strings that build JS: `f"(-{dy})"` with a negative `dy` gives `(--200)`, which is a JS syntax error. Write `(-1 * ({dy}))` or do the arithmetic in Python.
- **Look at every screenshot with the Read tool.** Several bugs (pads clipping the cliff, guns firing from the hull centre) only showed in pictures, with all tests green.

## Lessons learned

### What helped

- **Exact-match edits with a count.** `E(old, new, cnt)` (and `Ed` in `ed.py`) refuses to apply unless `old` appears exactly `cnt` times. Silent no-op edits and double replacements were caught every time. Never edit the 700 KB output file by hand or with `sed`.
- **Whole-section part files** for anything big or new, edit scripts for small changes to the engine. A part file can be read and rewritten in one piece; an edit script keeps the original engine readable.
- **Lint before every test**: `node --check` plus ESLint with `no-undef` as an error. Undefined names are the most common bug after a rename, and the game otherwise fails only when that line runs.
- **The fast-forward bot over every mission** after each version. It found broken objectives, stuck walkers and page errors that a quick look would have missed.
- **Screenshots, read and judged.** Contact sheets at 3 to 4 times scale for art; base screenshots at several building levels for layout.
- **Asking 2 to 4 multiple-choice questions** before a big, ambiguous feature (vehicles in V16), with a recommended option first. The user answers quickly and adds notes.
- **Offering variants** (A, B, C) when the user is unsure about a look. They pick one and often ask for more around it.
- **Constants with comments** (`JR_ARM`, `GARAGE_BAYS`, `PONY_SPOTS`) instead of numbers spread through draw and logic code. Moving a gun or a bay is one edit.

**Parallel pieces (V20).** The V20 work was split into five pieces built at the same time, each in its own copy of the work folder, each owning a fixed list of files (its own part file, its own `edits20_<name>.py`, its own `test/bot_<name>.js`) and using the registries instead of shared switches. Merging was then just copying the owned files back, plus a lint and a duplicate-name check. Shared pieces they all needed (registries, allies, new SITES entries, the end-sheet choice) were built first.

### What did not help

- Patching the built HTML directly: changes were lost on the next assemble.
- Trusting a green bot run alone: the bot cannot see clipping, wrong muzzles or ugly art.
- Long sleep loops or `pgrep` to wait for background runs; wait on the output files.
- Big "cleanup" passes on text or code the user did not ask about (the terse-dialogue episode).
- Redesigning something the user asked only to rename (V16: "Don't change anything about the hangars or the buildings themselves (except the names)").

### Pitfalls that cost time

| Pitfall | What happened | The fix |
| --- | --- | --- |
| Unbalanced `ctx.save()` / `restore()` | An extra `restore` in `jrArmGun` shifted everything drawn after the Jackrabbit | Count them in every draw function; one `save` at the top, one `restore` at the end |
| Cave tube meets room | The V15 mine adit ended at the gallery's edge; the walker stopped at the door | End tubes well inside rooms; test with `walk15.py` |
| Converting painted things to props | Old `spec.obst` circles stayed, leaving invisible walls after the prop died | Remove the hand-made obstacles whenever a map uses `prop()` |
| Prop draw order | Props drawn with the other structures sat in the wrong layer relative to units | They have their own pass, between structures and natives |
| Prop option named `kind` | Overwrote the entity kind | Use `tk` |
| Muzzle positions | Shots came from the old gun spots after the Jackrabbit's arms moved | Keep the muzzle in the same constant the art uses (`JR_ARM`) |
| Python f-string with a negative | `f"(-{dy})"` with `dy = -200` produced `(--200)`, a JS syntax error | Write `(-1 * ({dy}))` or compute in Python |
| `pgrep -f` | Matched its own waiting shell | Wait on output files |
| Effects shorter than a frame | Muzzle flash checks found nothing | Hook `G.fx` pushes with `defineProperty` |
| Bot ordering a walker the save does not own | `wk:jackrabbit` silently fell back | Run `max,buy` first |
| Map size | We guessed 2000 × 2400 was too slow to blit on phones and capped maps at 1800 × 2200. The user found bigger maps run fine | New maps can be up to double size (V19 goes to 2000 × 2800). Measure before assuming a limit |
| Old global edits | An edits16.py pattern with a count of 6 (a mech-or-pony kind check) also matched new V19 code, and the build stopped with EDIT FAIL 7 | Old edit files run on every build and scan the assembled text. Write new code so it does not repeat their exact patterns (reorder the terms) |
| Parked enemies counted as hostile | The heist search never finished: the parked Rook stood near container 0 and counted as a guard | Skip parked units in "area clear" checks and keep the radius tight (80) |
| Melee boss lethality | The first Old Hollowtusk killed all 16 contractors | Tune a big melee enemy on a mid save, not a max save. It ended at 5200 hull, gore 40 in a 24 radius, charge 45, run 40 |
| Kill-them-all objectives | In Survey Area 14 the bot was stuck with 23 Oskai left while the marker sat on the empty village | Point the marker at the nearest one left, and let the drums alert the whole map |
| Idle groups in a final wave | The homestead's last objective never ended, because idle groups elsewhere on the map still counted | Count every foe plus the spawn queue, and alert all of them when the final objective starts |
| Two part files, one top-level name | V20 pieces built in parallel both declared DH (Deephollow and the Drumhold) and paintBarge; a later function declaration silently replaces an earlier one, so Saltmarsh would have drawn the rescue barge | After merging, list top-level const/let/function names in the built script and rename duplicates (bShadow is an old harmless one) |
| One flag, two meanings | Kethra and the Drumhold both marked their towers t.stone; Kethra's drawNTower wrapper would have drawn the Drumhold's towers in its own style | Kethra's flag is now t.kstone. Prefix flags with the mission when you add them to shared entities |
| Marker on the whole area | Relieve Glory Hill (Dawnwatch in V20) sometimes stalled: the marker covered the whole abbey, our team stood south of the cloister while raiders inside burnt the church out of sight | Point the marker at the nearest enemy inside the walls while any are there |
| group() and the threat extras | group() copies the first roster entry's options onto its threat extras, so a war chief in a roster spawned a 900-hull spearman | Spawn bosses and special units on their own, not as the first entry of a group |
| Parallel pieces reuse names | V21's three joint ops were built at once: two declared SPEAKERS.BRASK, one named its sergeant Teague (already Glory Hill's Elder) and one a Captain Rees beside Reyes | Give each piece the list of character names and speaker keys in use, and grep the merged build for SPEAKERS.X = before publishing |
| Wrapping an engine function twice | Wagons, column and pass all replaced drawHauler | Each wrapper keeps the previous function and calls it for anything that is not its own; never redeclare with function |
| Shifting a map's content | V22's bigger base: props painted with prop() landed at their unshifted spots, and the test bot sent units to a fixed base point that was now outside the wall (19 of 20 lost) | Grep for every consumer of the old coordinates, including sinks that collect points during painting and the test bots; take a whole-map overview with the zoom limits lifted before trusting any run |
| Interactive screens and the bots | V23's start-up panels and epilogue would block every chained bot run | The test page sets window.\_\_TEST; anything that waits for the player checks it and has an opt-in flag (\_\_STARTUP, \_\_EPI) for its own tests |

### Rules to keep

- Keep `SAVE_KEY` and `v: 14`; add fields with defaults.
- Keep internal ids when display names change.
- From Version 30 every release updates the one game page "Scrapline" in place; never overwrite or delete the old "Scrapline Version N" artifacts (1 to 29).
- Show before-and-after for any change to existing dialogue and wait for approval.
- After a visual change, send the user a screenshot or contact sheet with the release, so they can react without opening the game.

## Open threads

Known issues and loose ends in Version 20, roughly in order of importance. None has been raised by the user; fix them when you are in that code anyway, or mention them when relevant.

**Bugs**

- Big maps: Kethra is 2400 × 3200 and the Drumhold 2400 × 3000, the largest so far. They run fine headless; check frame time on a real phone.
- Kethra: a walker ordered at a lower-wall segment on the far side of the ring gets stuck, because ring routing finds no path to a wall with no gap. Players walk round on the ring streets.
- The Drumhold: Oskai can walk through the council hall (its obstacles let team 'n' pass so they don't jam behind it); objective 1 completes within about 5 s; the mortar battery can't hurt our side, so "danger close" is only flavour.
- Deephollow: the village sometimes rushes the ramp and breaks there, so "Clear the village" completes as soon as you reach the floor.
- Saltmarsh Cut: Jackal skiffs draw over the pontoon bridge planks when they pass under it.
- Burn out the Jackal camp (old): one bot run stalled at "Hotwire the stolen hauler" with nothing left alive; the rerun passed. Probably nobody could get within 56 of the cab.
- `loadSave` doesn't fill new base keys on old saves; `B_()` falls back to 0, so it does no harm.
- The base screen paints props flat through `prop()`; they look slightly different from the same props in a mission. The minimap shows vehicles but not props.
- On the base screen the "WALKER DEPOT" label sits on the shed's lower edge, close to the Hangar.

**Kept on purpose**

- The Jackrabbit gun styles 0 and 2 to 9 (`jrArmGun`, `jrArmSketch`) are still in the code from the V17 sketches. Only style 1 (bare pods) is used. Leave them until the user is settled on the look; they are a cheap way to show variants again.
- Test mode (`SAVE.unlimited`) is on by default. The user reviews new content with it.

**Ideas the work pointed toward** (not requested; offer, don't build)

- Vehicle upgrades in the Hangar, along the lines of the walker upgrades (armour, a bigger cannon magazine, better tyres for turning).
- Client standing: the clients have no reputation yet. Taking Division or Black Market jobs could change what the Colonial Authority offers, and failing a client could cost later contracts.
- Prisoners that try to break free when no squad is near them.
- More missions with allies now that the system exists (a joint convoy, a Colonial relief column), and maybe an allied walker.
- Mission maps for the props system: destructible cover is now real, so fights around crates and fuel trucks can be designed on purpose.

**Where things were left**

- Last release: **Version 30** (game 1.3) on the one "Scrapline" page: the save mirrored to the player's Claude account (`p30_cloud.js`), and outside phone mode the bodies stay for the whole mission. Version 29 (game 1.2) added detachments, the generated soundtrack and ambience, and the audio dropout fix. Version 27 is the 1.0 the user shipped.
- Text: no radio lines have changed since V21. V23 rewrote seven descriptions at the user's request. V24 changed one epilogue sentence. V25 changed the palisade description and added site signs and map place names. V26 changed the armory level 2 description. V27 removed the cheat wording, set the footer to "Version 1.0" and extended the Contracts tab note. V28 set the footer to "Version 1.1" and added the camp events. V29 set the footer to "Version 1.2", added the detachment button, estimates and after-action card text (`p29_defend.js`), one sentence on the Contracts tab note, and the "Music" and "Ambience" settings. The user wants to hear about every text change.
- Balance is only bot-tested. The three joint ops look easy for a careful player: the bot brought every truck, civilian and sapper home (the convoy's ambushes and unload waves were enlarged once already). Levers: wave sizes, boarding and work times, truck hull. From V20: the distress call may be easy, the town is bloody for colonists, and the Hussard suffers against Rooks and Goliaths because the bot doesn't use its speed. Ask the user how they feel before tuning.
- Open with the user: feedback on detachments (the balance bands are a first cut) and on the music and ambience by ear on their iPhone. Note: the phone's silent switch mutes Web Audio in Safari by design. Known soft spots: site defence balance and the early economy were tuned against bots only. Ideas offered but not picked: a guided first day and a memorial wall.

  Small leftovers from V21: `bShadow` is declared twice in `p_base.js` (identical bodies, harmless); in the relief column the ford counts as wall for routing, so the war band from across the river walks round to a sally gate; mortar splash on siege-wall stretches shows their health bars through the fog.
