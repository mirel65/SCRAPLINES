# DESERT31_API: the Ember Sea core (V31, game 2.0)

Everything a Phase 2 fork needs to build Redwell, the campaign and the 14 desert missions. Read DESERT31_PLAN.md for names and the story; this file is the code contract. All of it lives in `v31/p31_0_*.js` (loaded after every older part file, in file-name order) plus `v31/edits31_core.py` (engine hooks) and changes to `v31/p29_audio.js`.

| File | Holds |
| --- | --- |
| `p31_0_a_core.js` | `SAVE.desert`, helpers, emberite, clients, voices, radio lines, the story contract registry, the brief note, mission-start hooks |
| `p31_0_b_map.js` | `desertSpec()`, the desert ground, scrub and thorn trees, mesas, salt pans, glass flats, wadis, soft sand, ruin and camp paint helpers, the `rstone` and `bone` Varr walls, `dsTower` |
| `p31_0_c_weather.js` | Sandstorms (`dsStorm`), sight in storms, desert heat, the blowing-sand overlay |
| `p31_0_d_foes.js` | The Varr, pot-throwers, sandskitters, spinebacks (and riders), the Deepmaw, sounders, burning oil, all their art and corpses |
| `p31_0_e_tesh.js` | Tesh bands (allies with their own brain and look) |
| `p31_0_f_hooks.js` | The per-frame tick, the new sounds, `dsMusicView` |
| `p31_0_g_test.js` | `d_test`, the sandbox (test pages only) |

## 1. Every desert mission

```js
MISSIONS.d_xxx = { id: 'd_xxx', type: 'Escort', desert: true, /* the usual mission fields */ };
dsReg('d_xxx', { title: 'Into the Ember Sea', client: 'ember', type: 'ESCORT', tier: 2,
  blurb: '...', pay: '110,000 cr', req: s => B_('cmd') >= 3 && s.day >= 6,
  winT: 'The survey is in.', loseT: 'The convoy turned back. The job stays open.', onWin: c => { dsD().stage = Math.max(dsD().stage, 1); dsResSync(); } });
```

- **`M.desert = true` is required.** It switches on: Varr drawing and stats, 'beast' -> spineback, wave scaling, the Varr radio lines (`G.foe = 'varr'`, set after setup if the mission did not set `G.foe`), desert ambient chatter, the desert music and ambience, desert heat, the war horn instead of drums, `G.ds` and `G.storm`.
- Optional mission fields: `varrMul` (wave and `varrGroup` growth, default 1.6), `noHeat` (no heat penalty), `redwell` (adds the base hum to the ambience: Redwell base defence and walk).
- Map: return `desertSpec({...})` from `map()` (section 3). Use `opsStart(DZ)` and `paintDZ(g, DZ, LANDER, 'DZ-E2', -0.35)` as usual.
- Ledger, objectives, markers, `beaconStep`, `holdBegin`/`holdStep` etc. all work as in the jungle missions. `holdBegin` waves are Varr automatically (and 1.6x larger: pass jungle-sized `s`/`a` counts, or set `M.varrMul`).
- Mission hooks the core calls when present: `onMawSurface(mw, e, miss, victims)`, `onMawBite(mw, victims)`, `onMawDive(mw)`, `onMawFlee(mw)`, `onMawDown(mw, e)`, `onSounderLost(s)`, `onRiderDown(spine, chief)`, plus every existing hook (`onAllyDown`, `onHit`, `onStructLost`...).
- **Bot**: the test bot walks the walker to `M.marker()`. Keep markers sensible for every objective so `run31.py` can finish the mission; per-mission rules go in `test/bot_d<fork digit>*.js` as `window.__BOT[missionId] = (S, G, M, ms, mk) => result | undefined` (see `bot_sites25.js` for the pattern).

## 2. Campaign state: `SAVE.desert`

```js
SAVE.desert = { stage: 0,           // 0 unknown, 1 surveyed, 2 Redwell founded
  done: {},                         // story id -> day won (set by the registry on a win)
  base: { cmd: 0, walls: 0, turrets: 0, pad: 0, hangar: 0, depot: 0, well: 0 },   // Redwell levels
  tesh: { rel: 'none', loyalty: 50, aux: 0, lost: 0, tributeDay: 0 },             // rel: none | contact | friends | vassal | broken
  claim: 0,                         // Kiln Flats: 0 none, 1 held, 2 damaged
  flags: {} }                       // free for forks: use prefixed keys (base_*, camp_*, ...)
```

- New saves get it from `newSave()` (`desert: newDesert()`); `desertFill()` runs on every load path (`loadSave`, `useSave`, so imported codes and the cloud copy too) and fills any missing nested field. **New fields: add them to `newDesert()` and they are filled automatically** (base/tesh merge by key; `done` and `flags` are kept as they are).
- Helpers: `dsD()` (the object), `dsStage()`, `dsFounded()` (stage >= 2), `dsDone(id)`, `dsAfter(...ids)` (returns a `req`-style function), `dsTesh()`, `dsVassal()`, `dsRB(id)` (Redwell building level).
- Save key and `v: 14` unchanged. Old V30 saves load with the default (tested: `desert31_save.py`).

## 3. The registry: `dsReg(id, meta)`

Registers the card (`CINFO`), the result (`RESULTS`), keeps the kind outside the board cap (`THREAT_KIND[id] = 1`) and lets the morning poster offer it.

| meta | Meaning |
| --- | --- |
| `title`, `blurb`, `pay` | Card text (string or `c => string`). `pay` is display only: the money comes from the mission's `ledger`. |
| `client` | `'ember'` (Redwell Station, orange chip) or `'tesh'` (The Tesh, indigo chip). The card type reads `EMBER SEA · <type>`. |
| `type`, `tier`, `big`, `locked: c => ''|reason`, `cardExtra: c => {...}` | Card details, as in other `CINFO` cards. |
| `req: save => bool` | Story unlock. Checked every morning (inside `refreshOffers`, only once Scrapline Main is founded). |
| `once` (default true) | Won once -> `SAVE.desert.done[id] = SAVE.day`, never posted again. A lost story job goes straight back on the board (`noRetry: true` to stop that). |
| `threat: true` | Repeatable attack (Hold Redwell, Hold Kiln Flats): `once` is false; the contract you push must carry `deadline` (e.g. `SAVE.day + 1`); it survives the morning shuffle until the deadline, one of each kind at a time, shows "Due today" / "1 day left", is outside the cap. When its deadline passes, `meta.expire(c, rep)` runs: push `rep.events` ({t, k}) and `rep.lines` ([label, credits]); credits are applied for you. The poster never posts threats in the shipped game: the camp fork rolls them (push `{ id: nid(), kind, deadline }` in an `advanceDay` wrapper). |
| `today` | Shows "Today only". |
| `result: (win, c, site) => {t, k}` | Custom outcome line; else `winT` / `loseT` (string or fn), else a default. `onWin(c)`, `onLose(c)` run first. |
| `extra: () => fields` | Extra contract fields when posted. |
| `testOnly` | Posted only on test pages (`d_test`). |

Test pages (`SAVE.unlimited`) offer every registered job every day, threats included (with `deadline: day + 1`). The generic `run31.py` step `<kind>` (e.g. `d_survey`) pushes `{ kind }` and plays it: give your mission sane defaults for any field the contract might lack.

Brief: `dsBriefNote(c)` adds "Flown out to the Ember Sea, 640 km from Scrapline Main. Walker guns cool slower in the desert heat." under the team picker for every desert contract; wrap it (`const _n = dsBriefNote; dsBriefNote = c => _n(c) + '...'`) to add more (the camp fork's Tesh auxiliaries). The threat line reads "Varr activity" (`dsFoeName(c)`). `dsIsDesert(c)` tells a desert contract.

## 4. Desert maps: `desertSpec(o)`

```js
map() { return desertSpec({ w: 1800, h: 2400, seed: 31001 + (CTX.c.id % 3),
  mesas: [dsMesaPoly(1380, 1240, 230, 170, 41, 18, 0.2)], salt: [poly], glass: [poly],
  wadis: [{ pts: [[x, y], ...], w: 40 }], soft: [[x, y, r]], dunes: 1.2, wind: 0.25,
  clear: [[x, y, r, 'pan' | 'camp' | 'ruin' | 'dark' | 'soil' | 'small']], roads: [{ pts, w }], trails: [[[x, y], ...]],
  obst: [[x, y, r]], block: [[x, y, r]], covers: [{ x, y, r }], scrub: 14, brushF: [[x, y, r]], thorns: 10, stones: 260, bones: 4,
  noTree: (x, y, r) => bool, noDune: (x, y) => bool, mawNo: (x, y) => bool, paint: (g, rnd) => { ... }, cave }); }
```

- Paints sand (warm, mottled, gravel patches), short dune crests with lit windward slopes and dark slip faces, ripples and wind streaks, wadis, salt pans (cracked plates), glass flats (fused, glinting), soft-sand patches, clears, desert roads and trails, stones, bleached bones, then the mesas (cast shadow, cliff face, banded top, lit rim, scree), then your `paint(g, rnd)`, then thorn trees. Scrub patches are brush (they hide whoever lies in them, as jungle brush does). Map edges fade to a warm dark haze.
- Mesas are rock: collision along the rim (`rockObst`), bullets blocked, trees and scrub kept off. `dsMesaPoly(cx, cy, rx, ry, seed, n, rough)` makes an outline. `dsInMesa(x, y, pad)` tests the live map.
- Soft sand (`soft`): walkers x0.88, vehicles x0.75, everyone else x0.82.
- Where the Deepmaw may surface: `SPEC.mawOk(x, y)` = inside the map, not in or near a mesa, not `mawNo(x, y)`. **Put `mawNo` round bases, walls and paved ground** (Redwell, the hold).
- Paint helpers (decals on `g`; add collision yourself): `dsWellHead(g, x, y, s, rusty)` (old Kestrel well head with the stencil), `dsRuinWall(g, x, y, len, a, seed)` + `dsRuinObst(x, y, len, a)` (collision circles), `dsPipe(g, pts, rusty)`, `dsTent(g, x, y, a, col, r)` (hide tent on bone poles), `dsBones(g, x, y, s, a)`, `dsStone(g, x, y, r, rnd)`, `paintMesa(g, poly, seed)`, `dsSalt(g, poly, rnd)`, `dsGlass(g, poly, rnd)`, `dsWadi(g, { pts, w }, rnd)`. `drawFirePit`, `prop()`, `paintDZ` etc. work as before (props go through the prop sink).
- Clear types for the desert: `DS_CLEAR` (`soil`, `pan`, `camp`, `ruin`, `small`, `quarry`, `crash`, `dark`).
- Caves: a spec with an inside cave (`cave` without `out`) still renders as the jungle cave (`renderCave`); only outdoor maps get the desert ground. If the hold needs red-rock caves, wrap `renderCave` in your own file.
- **Varr walls**: `addRing({ cx, cy, R, team: 'n', style: 'rstone', gates: [a], Rf })` (red sandstone: 1600 hull, gates 2300, bullets 80% resisted, kicks 35%: explosions and walkers breach it) or `style: 'bone'` (hide on bone frames: 520 / 850, bullets 50%). `wallLineSegs` straight runs take the styles too. `dsTower(x, y, gid, extra)` is a red stone watchtower (700 hull) with a Varr archer on it.

## 5. Weather and heat

- `dsStorm(k, ramp)`: the storm heads to `k` (0..1) over `ramp` seconds. `dsStormK()` is the current value; `G.storm = { k, target, rate, risen }`. At k = 1 every unit's sight (fog) is about a third; the overlay (tint, vignette, blowing streaks; fewer in phone mode) draws over the fog; the desert ambience howls with it. Lines `stormRise` / `stormEnd` play by themselves (override them in `M.lines`).
- Even without a storm, desert missions get a few sand streaks on the wind (direction `SPEC.wind`).
- Heat: in an outdoor desert mission walker guns shed heat 20% slower (`dsHeatK()`; `M.noHeat` turns it off; a storm cancels it). The walker says so once (`heatTip`).

## 6. The Varr

- In a desert mission every `spear` and `archer` spawned is a Varr: veiled, dark wraps, red sash, bone ornaments, 85% of the jungle hull (`extra.hp` overrides; `extra.notVarr` keeps a jungle Oskai). Corpses are Varr too.
- New native kinds (spawn with `spawnNative(kind, x, y, gid, extra)`, `group()`, `varrGroup()`, `varrWave()`, `spawnWave`):
  - `pot` pot-thrower: an archer's brain (range 130, a 1.4 s wind-up) that lobs a burning pot: 18 to soldiers, 30 to walkers (half through armour), and a patch of burning oil (6 s, 3 a tick to soldiers standing in it). First throw plays `pots`.
  - `skitter` sandskitter: 28 hp, very fast, leaping bites (9). Starts **burrowed** unless spawned alert: invisible beyond 75 px (like brush), pops up when something of ours comes within 130 or its group is alerted; re-burrows after 9 s idle at home. Use a group with `breakAt: 0` for a nest.
  - `spine` spineback: 520 hp armoured grazer; winds up (0.7 s, pawing dust) and **charges** (up to 150 px/s for 1.3 s) at targets 70-240 away: 58 to walkers, 70 to vehicles, 30 + knock-back to soldiers; then 1.5 s of recovery; melee 34 up close. `extra.rider: true` adds a Varr chief (+160 hull); when it falls the chief (150 hp, bigger, bone crest) climbs down and fights on (`M.onRiderDown`). `'beast'` in a desert mission spawns a spineback (`extra.thornback: true` keeps a Thornback).
  - `extra.chief: true` on a spear: the bigger chief.
- `varrGroup(id, opts, list)`: `group()` with the list grown by `opts.mul` (default `M.varrMul` or 1.6). Entries `[kind, x, y, extra]`. Returns the group.
- `varrWave(pts, n, opts)`: queues `n` attackers (x `G.threat`, x `G.force` floored at 0.6, unless `threat: false` / `force: false`) from the points `[[x, y], ...]`, walking to `opts.target`. `opts.mix` weights, e.g. `{ spear: 6, archer: 3, pot: 1, skitter: 0, spine: 0 }`; `gid`, `delay`, `breakAt`, `label`, `ex` (extra fields for every spawn). Returns the group id. Queued spawns now accept `q.ex` (engine edit), so `ex: { rider: true }` works.
- `spawnWave` (holdBegin waves) is scaled by `M.varrMul` (default 1.6) in desert missions.
- Radio: `FOE_LINES.varr` replaces `contact`, `beast`, `drums`, `flee`; desert `ambient` chatter replaces the jungle's. A group with `drums: true` blows war horns instead (same mechanics, `drums` line and a horn sound).
- Records: kills are counted by kind; new labels `Pot-throwers`, `Sandskitters`, `Spinebacks`, `Deepmaws` (Varr spearmen and archers count with the Oskai ones).

## 7. The Deepmaw

```js
const mw = spawnMaw(x, y, { hp: 4200, aggro: 1, speed: 72, upT: 4.2, fleeFrac: 0.18, bite: 1, scriptMiss: false, sleep: false, roamR: 500, group: 'maw' });
```

- A controller in `G.ds.maws` (not an entity) while under the sand. Every 0.4 s it listens: walkers moving 1.0 (firing in place 0.2), vehicles 0.85, haulers 0.9, Ponies 0.45, soldiers moving 0.08, sounders `str` (1.6); anything still gives nothing; range 1100 x `aggro`. It swims at the loudest (score = strength x (1 - distance / range)), else roams near home.
- Within 46 px it locks: **warning** for 1.6 s at the target's position plus its motion (a ring of moving sand, a red dashed circle, rumble, camera shake; 75% of our soldiers inside 46 px jump clear by themselves), then **surfaces**: soldiers within 18 px are swallowed (no body; `mawEat` line), others within 44 take 20 and are thrown; walkers within 26 take 170 (x `bite`), vehicles 220, Ponies 130, haulers 260, structures 60. `scriptMiss: true` makes the first surfacing come up 75 px to the side and bite nobody (count with `mw.miss`).
- **Up** (entity kind `'maw'`, r 30, team 'n', the controller's hull): thrashes every 1.3 s at the nearest unit within 34 (walkers etc. half bite, soldiers 34, no swallowing). Armour: bullets 35% resisted, kicks 50%, rockets and walker explosions +40%, shells +30%. After `upT` it dives (0.6 s). If it lost more than `fleeFrac` of its hull in one surfacing it dives and **flees** for 22 s (`mawFlee`). Hull carries over between surfacings. At 0 it dies: a huge carcass that stays, `mawDown`, `M.onMawDown`.
- States `mw.st`: `under`, `warn`, `up`, `diving`, `flee`, `dead`. Fields: `x`, `y`, `hp`, `maxHp`, `ent` (while up), `spot` (warn), `ups` (surfacings so far), `sleep` (true: lies still; `dsMawWake(mw)`), `home`, `aggro`.
- The surfaced maw counts as a foe (`isFoe`, `foesWithin`, beacon contests). Exclude `e.kind === 'maw'` where it should not count. `groupLeft('maw')` is meaningless (it is usually not an entity).
- Where it may not surface: `SPEC.mawOk` (section 4). It cannot cross mesas.
- **Sounders**: `dsSounder(x, y, { on: true, str: 1.6, breakable: true, label })` -> `{ x, y, on, str, breakable, dead }` in `G.ds.sounders`: a tripod with a hammer and a pulse ring. The maw homes on it like on a walker; a breakable one is smashed when the maw locks onto it (`M.onSounderLost(s)`). Turn on and off with `s.on`.
- Lines: `mawRumble` (first time it comes within 520 of us), `mawWarn`, `mawUp` (first surfacing in sight), `mawGone`, `mawFlee`, `mawDown`, `mawEat`. Override in `M.lines`.

## 8. The Tesh

```js
dsAllyVoice('KADDO');   // at setup: allies' shared voice (ALLY lines: allyDown, allySquadGone)
const sq = spawnTeshBand(x, y, { n: 5, sling: false, name: "Kaddo's spears", lead: 'Kaddo', hp: 60 });
allyGoal(sq, x, y, 'push' | 'hold', r);
```

- V20 allies (`G.allies`, team 'p', no orders, their losses are `G.allyLost` and never our death benefits) with their own brain: **spear bands** (melee 20, 58 px/s) charge any foe within 220 of them (or within 220 of their goal when holding); **sling bands** (range 175, 15 a stone, 2-2.8 s) keep 70 px away and throw. Drawn as Tesh: indigo cloaks over ochre wraps, bare heads with an indigo band, long spears or slings; the lead has bone beads. Tesh corpses are Tesh.
- `G.ds.teshLost` counts Tesh dead this mission; `teshAlive()` counts the living. They ignore burrowed skitters and the Deepmaw (they are not fools).
- Speakers: `QUELL` (Marta Quell), `KADDO`, `ISHA`, `TESH`.

## 9. Emberite

`RES.ember` (Emberite, t, 2600 base, vol 0.15, step 20, colour `#c8553a`, not refinable). `SAVE.stock.ember` and the market fields exist in every save. It only shows in `RES_ORDER` (yard bar, market, reports, events) once `SAVE.desert.stage >= 1` or there is some in stock: **call `dsResSync()` after changing the stage or adding emberite** (the registry calls it after every desert result; `desertFill` on load). Output from the claim: add to `nightlyOutput()` in a wrapper (camp fork).

## 10. Audio

- Desert missions play the `desert` theme (58 bpm: a moving drone, a hand drum, a breathy reed in long phrases; `assault` still takes over with 14+ foes near and hands back to `desert`) and the `desert` ambience bed (open wind, sand hiss, gusts, far-off raptor cries, ticking insects) plus the storm howl driven by `G.storm.k`. `M.redwell` adds the base hum. Tours of desert maps (`G.tour` with `M.desert`) play `desert` too.
- On the base screen: `dsMusicView(true)` switches the HQ music to `desert` and the ambience to wind and base hum (the Redwell view); `dsMusicView(false)` goes back.
- New sounds: `sfx('rumble' | 'roar' | 'skitter' | 'crack' | 'vhorn', v, x, y)`.
- Levels (offline render, 24 s): desert music rms -28.0 dB (jungle -26.5), desert ambience -31.6 dB (jungle -33.6), storm -25.1 dB.

## 11. Drawing order

`dsDrawGround()` runs right after `M.drawExtra()` (burning oil, sounders, the Deepmaw's wake and warning ring: under the units); natives (Varr, beasts, the surfaced maw) draw in the native pass; `dsDrawWeather()` runs right after the fog. Entities may set `e.mass` (push weight), `e.barW` (health bar width; > 60 always shows) and `e.mmS` (minimap size).

## 12. Engine edits in `edits31_core.py` (do not anchor new edits on these strings; anchor next to them)

`newSave` stock/market/`desert: newDesert()`; `loadSave`/`useSave` `desertFill()`; `const mass = e => e.mass ? ...`; the health-bar width and condition; the minimap size; the spawn queue `q.ex`; walker heat `* dsHeatK()`; the brief (`dsFoeName(c)`, `dsBriefNote(c)`); render hooks after `M.drawExtra()` and after the fog blit; `killTower` wreck `rstone`; chip CSS `.c-type.ember`, `.c-type.tesh`.

Wrapped (each wrapper calls the previous one, so keep wrapping): `refreshOffers`, `advanceDay`, `deadlineText`, `newGame`, `sayKey`, `renderGround`, `renderBrush`, `drawTree`, `terrainSpeed`, `drawWall`, `drawNTower`, `sightOf`, `spawnNative`, `spawnWave`, `updNative`, `loose`, `updProjs`, `drawProjs`, `drawNative`, `drawCorpse`, `buildWeapons`, `updAllySquad`, `allyDown`, `drawSoldier`, `update`, `sfx`.

**Lesson (cost two builds):** old edit files (`edits10.py`, `edits11.py`, ...) anchor on engine text with an exact count. If you copy engine code into a new part file (say, a variant of `drawNative`), change it slightly, or the old edit finds it twice and the build stops with `EDIT FAIL 2`.

## 13. Tests

- `run31.py`: new step `dstate:<n>` (0 nothing, 1 surveyed, 2 Redwell founded with `cmd 1, pad 1`, 3 Tesh friends + `aux 1` + claim held, 4 vassals `aux 2` loyalty 70 + every story job before `d_hold` done + Redwell at top levels). The generic `<kind>` step plays any registered desert job: e.g. `SEED=7 python3 run31.py $PWD/page31.html max,dstate:2,d_landfall`.
- `desert31_core.py page31.html`: the sandbox stepped by hand at 390x844 -> `shots/v31_core_{calm,well,maw_warn,maw_up,camp,storm,gallery,gallery_wide}.png`.
- `desert31_save.py`: a V30 save (no desert, no emberite) loads in the shipped page and is filled; the poster posts a stub `d_survey` (cmd 3, day 6+) outside the cap and keeps it; a stub threat expires with its report line; emberite visibility.
- `desert31_ui.py`: board card, brief note, market with emberite. `desert31_audio.py`: offline renders and levels (`audio/v31_*.wav`).
