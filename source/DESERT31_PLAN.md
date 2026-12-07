# Scrapline 2.0: the Ember Sea (V31 plan, shared by every fork)

The user asked (scheduled, unattended): "expand the game massively by adding a 'Dune' inspired part/DLC. You can open a second base, smaller, in the desert part of the planet. There you deal with a variation of the same tribes (different beasts, the natives in larger numbers), but you also have an allied tribe that essentially becomes a vassal. At least 10 more missions, including a massive desert fortress/sietch assault."

**Keep it original.** Never use Dune names or terms: no Fremen, Arrakis, spice, melange, sietch, Shai-Hulud, sandworm, stillsuit, thumper (call ours "sounders"), crysknife, Atreides, Harkonnen, Caladan, Muad'Dib, water of life, "the spice must flow", etc. The fortress is "a hold cut into a rock mesa".

## Names

| Thing | Name |
| --- | --- |
| Region | **the Ember Sea** (dune sea, red mesas, salt pans, glass flats), about 640 km from Scrapline Main by dropship |
| Resource | **emberite**: red crystal that runs warm, in tonnes (t), RES id `ember` |
| Second base | **Redwell Station** ("Redwell"): an old Kestrel well station at the foot of a red bluff, built round a deep well |
| Hostile desert Oskai | **the Varr**: veiled, sand-coloured wraps, bone and hide, big war bands (groups about 1.6x jungle size, individuals a bit lighter), pot-throwers (burning oil pots), riders on spinebacks |
| Allied tribe (becomes our vassal) | **the Tesh**: indigo and ochre, long spears and slings, water-sellers at Hollow Rock and the Tesh well (Isha's Well) |
| Giant burrower | **the Deepmaw**: travels under the sand toward vibration (walkers and vehicles moving; soldiers barely), a ring of rippling sand and a rumble warn before it surfaces and bites; huge, can be driven off or killed |
| Small beasts | **sandskitters** (fast packs, leaping bites, burrows) and **spinebacks** (armoured desert grazers, ridden by Varr chiefs) |
| Weather | **sandstorms** (sight down to about a third, blowing sand overlay, wind ambience louder), **heat** (walker guns cool 20% slower in open desert by day) |
| Fortress | **Vashkar Hold**: the Varr hold cut into a rock mesa above the Salt Pan; warlord **Ul-Sarrak** |
| Voices | Redwell station chief **Marta Quell** (tag QUELL); Tesh war-leader **Kaddo** (tag KADDO, short plain sentences, he learned the trade tongue from water buyers); Tesh elder **Mother Isha** (tag ISHA) |
| Clients | `ember` "Redwell Station" (company work) and `tesh` "The Tesh" |
| Places on the Ember Sea sheet | Redwell, Hollow Rock (Tesh camp), Isha's Well, Kiln Flats (emberite claim), the Sounding (a basin where the Deepmaw hunts), the Warrens (skitter badlands), Sand Gate (Varr war camp), the Glass Pan, the Salt Pan and its old stone causeway, Vashkar Hold |

## Campaign flow

`SAVE.desert` (new top-level key, defaulted by `newSave()` so `loadSave`'s merge gives old saves the default; `desertFill()` fills nested fields on load):

```
desert: { stage: 0,            // 0 unknown, 1 surveyed, 2 Redwell founded
          done: {},             // story mission id -> day won
          base: { cmd: 0, walls: 0, turrets: 0, pad: 0, hangar: 0, depot: 0, well: 0 },
          tesh: { rel: 'none' | 'contact' | 'friends' | 'vassal' | 'broken', loyalty: 50, aux: 0, lost: 0, tributeDay: 0 },
          claim: 0,             // Kiln Flats: 0 none, 1 held, 2 damaged
          flags: {} }
```

Story contracts (posted outside the board cap with an EMBER SEA chip, once each, the morning after their requirements are met; all offered every day in test mode):

| # | id | Title | Client | After | What happens | Pays |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | `d_survey` | Into the Ember Sea | ember | command post 3 and day 6 (any established save) | Escort two survey trucks across the dunes to three survey points; Varr riders; the first Deepmaw sighting (it surfaces near the trucks, scripted to miss once) | 110,000 |
| 2 | `d_landfall` | Redwell landfall | ember | d_survey | Land at the ruined well station, clear the Varr squatting there, hold the beacon while the engineers raise the command post. Founds Redwell (stage 2, base.cmd 1) | 60,000 + Redwell |
| 3 | `d_water` | Water for the Tesh | tesh | d_landfall | Walk a water truck from Redwell to Hollow Rock under Varr ambushes; Kaddo's scouts meet you. Tesh rel 'contact' -> 'friends' | 90,000 |
| 4 | `d_maw` | The Deepmaw | tesh | d_water | Set three sounders in the Sounding to draw the Deepmaw onto charges, survive its passes, kill it or drive it off | 160,000 (+60,000 if killed) |
| 5 | `d_nests` | The Warrens | tesh | d_water | Clear sandskitter burrows in the badlands with Tesh hunters | 100,000 |
| 6 | `d_oath` | Oath at Isha's Well | tesh | d_maw and d_nests | The Varr hit the oath gathering; hold the well beside the Tesh. Win: the Tesh swear to Redwell (rel 'vassal', aux 2, tribute starts) | 140,000 |
| 7 | `d_claim` | Kiln Flats | ember | d_landfall | Take the emberite vents from Varr and spinebacks; claim = nightly emberite output | 120,000 + claim |
| 8 | `d_storm` | Through the storm | ember | d_claim | Bring three emberite haulers to Redwell through a sandstorm | 130,000 + cargo |
| 9 | `d_raid` | Sand Gate | tesh | d_oath | Burn the Varr war camp, free Tesh captives | 170,000 |
| 10 | `d_rescue` | The Glass Pan | ember | d_oath | A downed company tilt-rotor in Deepmaw country: reach, hold, lift the crew | 120,000 + crew |
| 11 | `d_causeway` | The broken causeway | ember | d_raid and d_storm | Take the old stone causeway over the Salt Pan, blow the Varr watch towers, hold the work points while the span is bridged | 180,000 |
| 12 | `d_hold` | Storm Vashkar Hold | tesh | d_causeway and Redwell command post 2 | The massive assault (below). Win: `desert.flags.vashkar`, Varr attacks on Redwell and the claim halve, Ul-Sarrak's hoard | 520,000 + 800 a kill |

Repeatable: `d_def` **Hold Redwell** (Varr attacks Redwell from the day after founding, about 14% a day rising; ignored = damage) and `d_cdef` **Hold Kiln Flats** (attacks on the claim). Both accept V29 detachments ("Send a detachment").

**Vashkar Hold** (`d_hold`), the centrepiece: about 2400 x 3400. Stages: (1) cross the Salt Pan beside the Tesh war host (5-6 ally bands) under stone-throwers on the mesa (destroy 3 throwers) while the Deepmaw hunts the pan (walkers draw it); (2) breach the red-stone gate wall at the mesa foot; (3) fight up the switchback ramp cut in the cliff to the terraces; (4) into the hold (cave galleries), silence 3 war horns; (5) take the great hall on a beacon, kill Ul-Sarrak on his war spineback, hold against the counter-attack from the galleries. About 150 Varr at the start on a max save; keep peak alive near 225.

**Tesh as vassals**: morning tribute (emberite or credits, a line in the morning report), loyalty 0-100 moved by events, Redwell's water plant, Tesh losses in missions; under 25 no tribute, under 10 they break the oath (an event; d_oath style mission to restore? no: a gift of water and 2 days). Auxiliaries: from 'friends' one band, as vassals `aux` bands of 5 warriors (AI allies) can join any desert mission from the brief picker, and they help hold Redwell (strength in detachments and allies in d_def). Desert morning events (4-6, choices with defaults): Tesh gift, hunters want rifles, a Varr envoy courts the Tesh, a storm buries the well pumps, a water dispute at Isha's Well, Tesh youths want to scout for us.

**Redwell base** (small): command post 1-3, walls 0-2 (earth berm and sandbags, then stone and scrap), turrets 0-3, pad 1-2, small hangar 0-2 (one walker bay, one vehicle bay), supply depot 0-2, well / water plant 0-2. Overnight building like Main. HQ: a base switcher (Scrapline Main | Redwell) on the Base tab once founded; the Sites tab gets an Ember Sea sheet toggle once surveyed.

**Audio**: a desert theme (slow, modal, drone, hand drum, breathy reed) and a desert ambience bed (wind, gusts, sand hiss; louder in storms) in the V29 audio system; desert missions and the Redwell view use them.

**Footer**: Version 2.0 (done in edits31.py). Page title stays "Scrapline".

## Forks and file ownership

Phase 1 (alone): **core**. Phase 2 (parallel, after core is merged): **base**, **camp**, **missA**, **missB**, **hold**. Each works in `work31_<name>/` (a copy of `work/` after the previous merge) and only creates or changes the files it owns; anything else in shared files goes through `v31/edits31_<name>.py` (E() on the assembled text; the assembler runs core, base, camp, missA, missB, hold, then edits31.py) or through function wrappers in its own part file.

| Fork | Owns |
| --- | --- |
| core | `v31/p31_0_*.js`, `v31/edits31_core.py`, direct edits to any existing part file (Phase 1 runs alone), `test/run31.py`, `test/bot_d0*.js`, `test/desert31_core.py`, `DESERT31_API.md` |
| base | `v31/p31_1_*.js`, `v31/edits31_base.py`, `test/bot_d1*.js`, `test/redwell31_*.py`. Redwell map, buildings, painting, HQ base switcher and Redwell view and build list, overnight building, `d_landfall`, `d_def`, `rtour` (walk Redwell), detachments at Redwell |
| camp | `v31/p31_2_*.js`, `v31/edits31_camp.py`, `test/camp31_*.py`. Ember Sea region sheet and toggle, Tesh relation/loyalty/tribute, Tesh auxiliaries in the brief picker, desert morning events, Redwell and claim attack rolls, claim output, emberite in Records and the market |
| missA | `v31/p31_3_*.js`, `v31/edits31_missA.py`, `test/bot_d3*.js`, `test/missA31_*.py`: d_survey, d_water, d_maw, d_nests, d_oath |
| missB | `v31/p31_4_*.js`, `v31/edits31_missB.py`, `test/bot_d4*.js`, `test/missB31_*.py`: d_claim, d_cdef, d_storm, d_raid, d_rescue |
| hold | `v31/p31_5_*.js`, `v31/edits31_hold.py`, `test/bot_d5*.js`, `test/hold31_*.py`: d_causeway, d_hold |

Every fork: build with `cd v31 && python3 assemble31.py`, lint (node --check + eslint no-undef), `python3 tools/dupcheck.py scrapline-v31.html` (only `bShadow` duplicates allowed), Playwright tests with SEED and `heal` between missions, screenshots in `test/shots/` named `v31_<fork>_*.png`. Report back: files changed, every new player-facing string (exact text), test results, known issues, and the best 2-4 screenshots' paths.
