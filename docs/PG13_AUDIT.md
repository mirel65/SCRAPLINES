# Scraplines (PG-13 edition): content audit

Source audited: the full Scrapline 2.0 source (`v31/`, every part file, edit script and `base.html`). I extracted every prose string (about 3,700) and checked every one, then went through the systems that hold the risky material: contract offers, mission definitions, morning and camp events, site layouts and their art, Records and Market. Each finding below gives where it is, what it is, the category and the decision.

Categories: **a** slavery, servitude or forced labour; **b** hunting rare species; **c** unethical experiments; **d** anything else above PG-13.

## a. Forced labour

| # | Where | What | Decision |
| --- | --- | --- | --- |
| a1 | `p28_camp.js` | V28 "labour camp" morning events: *Escape from the pen* (labourers cut the wire, guards hunt them), *Sit-down at the pen* (guards break it up and lock up the elders), *Fever in the pen* (the pen is "shut off and left to it") | **Rewrite.** The same three events, ids, weights and output effects (`campK`), now about hired crews: *Crew walked off* (send the foreman with a pay rise), *Strike at the site* (meet their terms / fly in hands from other sites / talk tomorrow), *Fever in the crew village* (medic, or send the sick home). The old block is cut from the build; the new one is in `p32pg_a_edition.js`. |
| a2 | `p25_s_r9/bb/q3/gw/dh/gf/oc.js` (7×), `p25_s_tr.js` | Painted signs "LABOUR CAMP · NO ENTRY", "LABOUR PEN · NO ENTRY" | **Rewrite** → "CREW VILLAGE · PRIVATE". |
| a3 | `p25_0_art.js` `paintWirePen` (6 sites), `p25_s_gf.js` `gflPen`, `p25_s_oc.js` `oclWire`, `p_city.js` old "deep" kit | Posts and three strands of wire drawn round the natives' huts | **Rewrite (art).** An open split-rail fence: posts, one rail, a gap every few posts where the paths run through. |
| a4 | `p25_0_life.js` `drawOskaiWorker` | "a pressed Oskai labourer … a rag kilt, no weapon" | **Rewrite (art).** The same figure now wears the company's hi-vis sash, like the company crews. |
| a5 | `p_city.js` lede, win line and result; `p_save.js` and `p25_s_oc.js` claim cards | Kethra: "Whoever survives will work the mine", "The ones who stayed will work the seam", "cutting kythite … under our guards" | **Rewrite.** Kestrel hires the Oskai who stay, for wages, rice and tools. |
| a6 | Site layouts (`life` actors) | Our guards at the village gate and tower | **Keep.** They are site security: they face out and only react when a war band attacks the site. No player text says they guard the workers any more. |
| a7 | Comments in the built page | "pressed labour", "labour camp", "wire pen" in code comments | **Rewrite** (comment-only lines, so the page source matches the game). |
| a8 | `p31_2_b_tesh.js`, `p31_3_f_oath.js` | The Tesh swear to Redwell and send tribute; the oath result said "Their spears and their tribute are ours now." | **Keep** the oath and tribute (a treaty between allies; nobody is held, owned or made to work, and they can break it). **Rewrite** the result line → "They will send tribute and fight beside us." |
| a9 | `p31_4_d_raid.js` | Sand Gate: the Varr hold Tesh captives in a pen | **Keep.** We free them; captivity is the villains' act and the mission is a rescue. |
| a10 | `p_jops.js` | Jackals hold Kestrel surveyors in cages for ransom | **Keep.** Rescue mission. |

## b. Hunting rare species

| # | Where | What | Decision |
| --- | --- | --- | --- |
| b1 | `p_venn.js` `MISSIONS.trophy`, card in `p_save.js`, result and end sheet in `p_sheets.js`, Records label in `p_stats.js` | *Old Hollowtusk*: a one-of-a-kind Thornback bull older than the colony, sacred to the Oskai, shot for its tusks for an off-world collector through the Black Market; "hold the carcass while the cutters take the tusks" | **Rewrite.** The Colonial wardens want it moved, not killed: it has left the Saltfen and is wrecking fish weirs. Our fire only tires it; when it drops, the wardens dart it, collar it and sling-lift it to the far fen. Same map, fight, waves and pay; the client is the Colonial Authority; explosions "hurt it badly" and halve the fee instead of shattering the tusks. |
| b2 | `p_vops.js` hunt, `p_save.js` card | Thornback hunt: four wild Thornbacks that wrecked a survey camp, plus hides | **Keep.** Common, dangerous animals; a defensive job. |
| b3 | `p_save.js` event *Thornback in the wire* | A turret crew stops a young Thornback caught in the wire; the hide is sold | **Keep.** Common animal, defensive. |
| b4 | `p31_3_d_maw.js` | The Deepmaw of the Sounding, bonus if killed | **Keep.** A predator taking herds and herders; Deepmaws are found all over the Ember Sea, and the job is the Tesh defending their herds. |

## c. Unethical experiments

| # | Where | What | Decision |
| --- | --- | --- | --- |
| c1 | `p_frd.js` `MISSIONS.cull`, card, result | *Survey Area 14*: the Research Division wants a whole Oskai band "as a population sample"; "keep damage to the skulls to a minimum", "do not burn the bodies, heat damages the tissue" | **Remove.** No offer, no card, no result; the mission code is cut from the build. |
| c2 | `p_frd.js` `MISSIONS.captives`, card, result, end sheet | *Live specimens*: break a camp, restrain six surrendering Oskai and load them into the Division's transport | **Remove** (as c1). |
| c3 | `p_stats.js` | Records: "Taken alive · Oskai handed to the Division" | **Remove**; the counter is cleared from imported saves. |
| c4 | `p_save.js` `CLIENTS.frd`, `p_clients.js` `SPEAKERS.ASHE`, help text, Records family | The Federation Research Division as a client | **Remove** the client and its voice; the help text lists three clients; the Records family "Research Division" (which held the hunt and survey anyway) becomes "Hunts and surveys". |

## d. Other PG-13 issues

| # | Where | What | Decision |
| --- | --- | --- | --- |
| d1 | `p_venn.js` `MISSIONS.relics`, card, result, end sheet | *The gorge shrine*: lift three relics from the altars of a living Oskai shrine for a black-market collector ("Feels wrong, taking this stuff." "Feelings are not on the invoice.") | **Remove** (desecration and looting). |
| d2 | `p_lines.js` | MULE about the Oskai: "I see them. Ugly bunch." | **Rewrite** → "I see them. A lot of them." |
| d3 | `p31_5_b_hold.js` | KADDO: "the Varr feed it their dead" | **Rewrite** → "the Varr drum it up against their enemies." |
| d4 | Several | Mild "God" / "thank god", "buy me a drink", "a hanging offence. Nobody has ever been hanged." | **Keep.** Mild; no drunkenness, no execution. |
| d5 | `p_sanctum.js`, `p_column.js`, `p_wagons.js` | Settlers and children in danger at Glory Hill, Kell's Ford and on the convoy | **Keep.** Peril and rescue; no harm to children is described. |
| d6 | Engine (V30) | Bodies stay on the field | **Keep.** The user asked for it; the bodies are plain silhouettes, no gore. |
| d7 | Combat with the Oskai and Varr, raids on their camps, villages and holds | **Keep.** Armed defenders, PG-13 war-film level; the story stays. |
| d8 | `p_venn.js` heist, black-market fences | Smuggling | **Keep.** |
| d9 | `p_save.js` event *A crate at the gate* | Starglass "wrapped in a Kestrel uniform" | **Keep.** A hint, nothing shown. |
| d10 | `p_lines.js` | "They're poking me with sticks." (MULE about spears) | **Keep.** Banter about the weapons, not the people. |
| d11 | Everywhere | Profanity, sexual content, drugs, torture, executions, suicide, slurs | **None found.** |

## Edition identity and saves

- Title "Scraplines"; HQ footer "Version 2.0 · PG-13".
- Save key `scraplines-pg13-save` (the original edition uses `scrapline-v14-save`; both offline apps share the origin mirel65.github.io). Save version 14 and the SCRAP1 save-code format are unchanged, so a code from the original edition loads here. On every load path (`desertFill()`), contracts of the removed kinds (`cull`, `captives`, `relics`) are dropped and the "taken alive" counter is cleared, and the cleaned save is written back. A Hollowtusk contract carried over becomes the wardens' relocation; labour-camp output effects (`SAVE.flags.camp`) carry over as crew effects.

## What still matches the old keywords in the built page, and why it is fine

- `cull`, `captives`, `relics`, `trophy`, `tusk(s)`, `carcass`, `cutters`: internal ids and field names (contract kinds in `missionFor`/`KIND_REQ`, `G.ms.tusks`, `G.ms.carcass`, `G.ms.cutters`, `SAVE.flags.tusk`), never shown to the player. `SPEAKERS.CUTTER` is defined but no longer speaks.
- `captives` in text: only Sand Gate's Tesh captives, whom we free.
- `Research Division`, `specimen`: only in this edition's own comments saying they were removed.
- `labour` / `pressed`: the function name `drawLabourer` (Kethra's ore carriers), and `aria-pressed` and "when the button is pressed" in code.
- "carcass" in text: "Varr in the north gap. They come to steal the carcass." (the Deepmaw, d_maw), kept.
