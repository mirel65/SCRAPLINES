# Scrapline: Version 31 source (game 2.0, the Ember Sea)

These are the source files behind `scrapline-v31.html`, so the game can be rebuilt and tested. Read the handoff doc "Scrapline — design and coding handoff" first. This file only covers the commands.

## Layout

- `scrapline-v31.html`: the released game. One file, no dependencies apart from Google Fonts.
- `v31/base.html`: the original engine. Its script is split into sections by `// ================= <name> =================` comments.
- `v31/p_*.js`: part files. Each one replaces a whole section of `base.html`, or is one of the files listed for the `missions` section in `assemble31.py`. V23 added `p_startup.js` (walker start-up panels), `p_settings.js` (settings, save codes, phone mode) and `p_stats.js` (records folder, epilogue); V22 added `p_basemap.js` (the base map grows with the walls, the cleared strip outside them, and the base-defence waves) and `p_yard.js` (the lived-in yard).
- `v31/edits5.py` … `edits31.py`: exact-match edits to the engine, applied in order. V20 and V21 also have one edit file per piece of work: `edits20_hussard.py`, `edits20_sites.py`, `edits20_city.py`, `edits20_fortress.py`, `edits20_jobs.py`, then `edits21_marren.py` (the assembler also looks for `edits21_wagons.py`, `edits21_column.py`, `edits21_pass.py` and `edits21_faith.py` and runs whichever exist; V21 needed none of those). The three joint ops are part files only: `p_wagons.js`, `p_column.js`, `p_pass.js`.
- `v31/assemble31.py`: builds `../scrapline-v31.html` from the files above. It also loads every `v31/p25_*.js` (sorted by name) at the end of the missions section, and runs `edits25_base/map/sites*.py` after `edits24.py`, then `edits25.py` last. After `edits23.py` it runs `edits23_startup.py`, `edits23_settings.py`, `edits23_stats.py`, `edits23_base.py` and `edits23_text.py` (the V23 text pass), whichever exist, in that order.
- `tools/ed.py`: the `Ed(path).E(old, new, cnt)` exact-edit helper.
- `tools/dlg_diff.py v26 v27`: lists radio lines that differ between two version folders. Use it to show before and after for any dialogue change.
- `test/`: Playwright test scripts (described in the handoff doc's "Testing toolkit" section).

## Build

```
cd v31 && python3 assemble31.py        # prints "ok <lines>" and writes ../scrapline-v31.html
```

For a new version N+1, copy `v31/` to `v32/`, then:

1. Copy `assemble31.py` to `assemble32.py`, add `exec(open("edits32.py").read())` after the V31 edits and a `p32_*.js` glob, and change the output name.
2. Start `edits32.py` with the footer bump (`Version 2.0<br>` → the next number the user wants). The page title stays "Scrapline".
3. Copy the test scripts to 32 names with a regex that only touches digits after a letter or underscore (never a plain sed on the digits).

## Lint (every build)

```
sed -n '/<script>/,/<\/script>/p' scrapline-v31.html | sed '1d;$d' > chk.js
node --check chk.js
npx --yes eslint@8 --no-eslintrc --env browser,es2022 --parser-options=ecmaVersion:2022 --rule 'no-undef:error' chk.js
```

Also check that no two part files declare the same top-level name (a later `function` silently replaces an earlier one): the handoff doc has the one-liner.

## Test

```
cd test
python3 mkpage31.py                      # writes page31.html and page31_ship.html (it also sets window.__TEST, so the start-up panels and the epilogue stay out of the bots' way) with the window.__S() test hook (S.ev('expr') evaluates inside the game)
python3 run31.py $PWD/page31.html max,buy,hbuy,vbuy,wk:hussard,base,tour:base,raid:oc,warhold,sanctum,wagons,column,pass
CHOICE=join python3 jobs31run.py $PWD/page31.html max,castaways,army,team:MARREN+ALPHA+DELTA,outpost   # the Treaty mission ends on a choice; join, then field the Marren squad
```

A run passes when every mission ends with "Contract fulfilled" and the last line reads `ERRORS: none`. Screenshots go to `test/shots/`.

Per-mission bot rules live in `test/bot_*.js` and are loaded by `run31.py` automatically. `hbuy` buys the Hussard; `wk:hussard` picks it on the brief. Set `SEED=1234` to make a run repeatable.

V30 notes: releases now go to ONE game page, "Scrapline" (https://claude.ai/artifact/GhDKDDrkfmy3hGxz4uvCL3), updated in place: copy the build to `scrapline-live.html` and publish it to that URL with `capabilities: {db: {}, user: {}}` (omit `capabilities` on later publishes to keep them). `p30_cloud.js` mirrors the save to `data/users/<id>/scrapline` in the page's database. Test: `cloud31_check.py page31_ship.html`.

V31 notes (game 2.0, the Ember Sea): a desert expansion with a second base. Read `DESERT31_PLAN.md` (names, campaign flow, who built what) and `DESERT31_API.md` (every desert function) first. New part files, all loaded by the `p31_*.js` glob: `p31_0_*` core (SAVE.desert and `desertFill()`, the `dsReg` contract registry, the desert map kit `desertSpec`, sandstorms and heat, the Varr, pot-throwers, sandskitters, spinebacks, the Deepmaw, Tesh allies, emberite, the `d_test` sandbox on test pages only), `p31_1_*` Redwell Station (map, art, Base-tab switcher and build list, overnight building, `d_landfall`, `d_def`, detachments, the station walk `rtour`), `p31_2_*` the campaign layer (Ember Sea survey sheet on the Sites tab, Tesh relation, loyalty, tribute, auxiliaries in the brief, seven desert morning events, Kiln Flats output, Records), `p31_3_*` missions A (`d_survey`, `d_water`, `d_maw`, `d_nests`, `d_oath`), `p31_4_*` missions B (`d_claim`, `d_cdef`, `d_storm`, `d_raid`, `d_rescue`), `p31_5_*` the finale (`d_causeway`, `d_hold` Storm Vashkar Hold). Engine edits: `edits31_core.py`, `edits31_base.py`, `edits31_missB.py`, then `edits31.py` (footer 2.0). `p29_audio.js` gained the desert theme and the desert/storm ambience. Tests: `run31.py` has `dstate:<0-4>` (desert progress) and runs any desert job as `<kind>` (e.g. `d_hold`); bot rules in `bot_d1_redwell.js`, `bot_d3_missA.js`, `bot_d4.js`, `bot_d5.js`; checks `desert31_core.py`, `desert31_save.py`, `camp31_check.py`, `camp31_ship.py`, `redwell31_*.py`, `missA31_*`, `missB31_*`, `hold31_*`. Every new player-facing string is in `test/strings31_*.md`. The whole chain: `SEED=7 python3 run31.py $PWD/page31.html max,dstate:1,d_survey,heal,d_landfall,heal,d_water,heal,d_maw,heal,d_nests,heal,d_oath,heal,d_claim,heal,d_cdef,heal,d_storm,heal,d_raid,heal,d_rescue,heal,d_causeway,heal,d_hold,heal,d_def,wait`.


V29 notes: `p29_defend.js` adds "Send a detachment" to site defences and base attacks (strength vs threat, settles at once, does not take the day; units out until tomorrow via `outDay`); `p29_audio.js` adds the generated music (hq, walk, jungle, assault), the ambience beds (jungle, base, cave), the audio keep-alive (resume on any gesture/visibility, rebuild a closed or stalled context, 64-voice cap, limiter) and `auRender()` for offline WAVs. Tests: `defend29_check.py`, `defend29_table.py`, `audio29_check.py`, `audio29_cpu.py`; recordings in `test/audio/`.

V28 notes: `p28_camp.js` adds the labour camp morning events (escape, sit-down, fever) and `campK()` (a site's output for a few nights, read in `advanceDay`); the region map draws a slow supply truck on each route to a held site (redrawn 4 times a second while the Sites tab is open); `siteSpec` runs `plugExtra()` over the floodlight poles, turrets and installation. Tests: `game28_check.py page28.html` (every camp event option and the next night's yard, three map shots), `sitesA28_check.py`, `run28.py`.

V27 notes: the shipped game has no test mode. `mkpage31.py` writes `page31.html` (test hook, `window.__TEST`, starts in test mode so the harness can build everything) and `page27_ship.html` (exactly what players get). The `max`/`mid` steps in `run31.py`, `jobs31run.py` and `sitesB27_run.py` set the base through the test hook. `game27_ship.py page27_ship.html page31.html` checks no cheat text shows and that an old test-mode save converts; `game27_board.py` and `game27_econ.py` cover the growing contract board and a 10-day economy bot; `base27_idle.py` logs an idle walker.

V26 scripts, run from `test/` against `page26.html` (`assemble31.py` also loads `v31/p26_*.js` and runs `edits26_base.py`, `edits26_sites.py`, then `edits26.py`):

- `sites26_clip.py page31.html <max|fresh|nofence> [ids]`: every drawn footprint at a site against the fence line and each other.
- `base26_turrets.py`, `base26_inventory.py` (the north yard before/after), `base26_walkers.py` (TARGETS env), plus V26 copies of the V25 base and site scripts.

V25 scripts (V26 copies exist with 26 in the name) (the site layout API is in `SITES25_API.md` next to this file):

- `sites25_gallery.py page31.html <max|fresh> [ids]`, `sites25_hq.py page31.html <max|fresh|ruins> [ids]`, `sites25_view.py` (views of one site in tour, defend or retake mode), `route25.py` (walks the walker out and back through a site's gates).
- `sitesA25_check.py page31.html <id> [max|fresh]`: layout points on obstacles and slots narrow enough to wedge the walker.
- `sitesB25_run.py`: run25 plus `own` / `ownmax` steps (every site owned part-upgraded / fully upgraded).
- `base25_*.py`: the side gates (`base25_gatepass.py`), the hangar (`base25_walkers.py`), the trucks (`base25_trucks.py`), the yard footprint check (`base25_check.py`).
- `map25_shots.py`, `map25_perf.py`: the region map on a phone and desktop.
- Use `heal` between site missions in a run list, or the walker sits in the shop and the next mission runs without it.

V24 scripts, run from `test/` against `page24.html`:

- `sites24_gallery.py`: every site owned and fully upgraded, walked in tour mode and framed on its fence; one shot each (`shots/v24_site_<id>.png`).
- `overview24.py` takes `GRID=1` to draw a base-coordinate grid over base views (useful for placing roads and props).

V23 scripts, run from `test/` against `page23.html`:

- `startup23.py`: drives all three start-up panels (sets `window.__STARTUP`), the Mule stall, and checks the clock stays frozen.
- `settings23_ui.py`: every setting persists; save code export, wipe and import; broken codes refused. `settings23_run.py` is run23 with `PERF=0/1` and frame timing.
- `stats23_run.py` / `stats23_jobs.py`: run23 / jobs23run plus `rec` (open Records, screenshot each tab), `epi` (allow the epilogue on a test page) and `epicheck` (it shows once, not again).
- `base23_check.py`: overnight building, the tap panel and every morning event (`SAVE.flags.forceEv` forces one).

V22 scripts, run from `test/` against `page22.html`:

- `overview22.py page22.html tag base|defbase W H '[[x,y,zoom]]'`: whole-map views of the base (walk mode or the defence mission) with the zoom limits lifted; `BASE='{"cmd":3,...}'` sets the base levels. Views are in world coordinates (base + `BOFF`).
- `hussard22_sheet.py`: the final Hussard against V21's look A, in its poses.
- `yard22_check.py` (every yard piece's footprint against roads, buildings, plots, turrets, the wall and the cliff at eight base mixes; prints CLEAN), `yard22_map.py`, `yard22_hq.py`, `yard22_lib.py`.
- `jobs22run.py` adds `FOCUS=foe` (camera on the attackers for `SHOTS`).
- `lf` (landfall) must be the first step on a fresh save; `village` is not a contract kind; the bot has never finished `jackals`.

V21 scripts, run from `test/` against `page21.html`:

- `wagons21run.py`, `wagons21_ov.py`, `wagons21_card.py`: the settler convoy.
- `column21_look.py`, `column21_ov.py`, `column21_card.py`: the relief column.
- `pass21_look.py`, `pass21_ov.py`: Open the pass.
- `marren21.py`: the Marren squad's army card and the squad in the field.
- `hussard21_sheet.py`: the Hussard looks A, B, C against V20. `hussard21_more.py` draws looks D, E, F from the sandbox file `hussard21_more.js`, which it loads through the test hook; they are not in the game.

Other V20 scripts, run from `test/` against `page20.html`:

- `overview20.py page20.html tag <kind> 1400 1200`: a whole-map view of a mission (or the base).
- `hussard20_sheet.py`, `hussard20_look.py`, `hussard20_hq.py`, `hussard20_overlap.py`, `hussard20_oldsave.py`: the Hussard and the Walker depot (art sheet, in-mission shots, base screen, layout overlaps, loading an old save).
- `city20ov.py`, `city20run.py` (adds `cmd=N`, `ev=expr`, `tag=x` steps), `city20sheet.py`: Kethra.
- `fortress20_ov.py`, `fortress20_look.py`, `fortress20_sheet.py`, `fortress20_card.py`: the Drumhold.
- `sites20_ov.py`, `sites20_look.py`: the five new site maps.
- `jobs20ov.py`, `jobs20sheet.py`, `jobs20cards.py`: the three random jobs.
- `allytest.py`: allied squads and an APC fighting beside ours in a defend mission.
- `fence20.py`: black-market cards and the fence's voice.
- `montage20.py list.txt out.png 5`: a captioned grid of screenshots.

PG-13 edition (Scraplines, built from `v32pg/`): the same 2.0 game with the darker material taken out, for the separate offline app at mirel65/SCRAPLINES. `python3 assemble32pg.py` in `v32pg/` writes `../scraplines.html`; it runs every 2.0 edit file and then `edits32pg.py` (title "Scraplines", footer "Version 2.0 · PG-13", save key `scraplines-pg13-save`, the text rewrites, and the cuts of the Research Division jobs and the gorge shrine), and loads `p32pg_*.js` last (`p32pg_a_edition.js`: the crew events, the crew villages' rail fence, the WARDEN voice, and save cleaning on load). What changed and why: `PG13_AUDIT.md`; every string before and after: `PG13_TEXT_CHANGES.md`. In short: the Oskai at the sites are hired crews (paid, can walk off or strike), the labour-camp signs, wire and events are gone, Kethra's people are hired after the battle, Survey Area 14, Live specimens and the gorge shrine are not in the game, and Old Hollowtusk is moved alive by the Colonial wardens instead of shot for its tusks. A SCRAP1 code from the original edition loads and is cleaned. Tests: `test/mkpage32pg.py` (page32pg.html, page32pg_ship.html), `test/run32pg.py`, `test/game32pg_ship.py`, `test/pg_import32pg.py page31.html page32pg_ship.html`, `test/pg_events32pg.py`. To carry the edition to a later version: copy the new version's assembler, add the `edits32pg.py` call at the end and the `p32pg_*.js` glob, and rebuild; E()/CUT/LINE stop the build with a message if an anchor moved.
