# Scrapline 2.0: text changes

## Changed (before → after)

- HQ footer: "Version 1.3" → "Version 2.0"

No other existing text was reworded. Everything below is new in 2.0.

## Desert systems (weather, Varr, beasts, Tesh, emberite)

All new (nothing existing was reworded). `{S}` = a squad lead, `{SQ}` = the squad, `{NAME}` = the soldier.

### Names

- Emberite: "Red crystal from the vents of the Ember Sea. It stays warm in the hand. Off-world reactor labs buy all of it."
- Clients: Redwell Station, The Tesh
- Contract card type: "EMBER SEA · <type>"
- Records labels: Pot-throwers, Sandskitters, Spinebacks, Deepmaws

### Brief

- "Varr activity" (in desert contracts, where the jungle ones say "Oskai activity")
- "Flown out to the Ember Sea, 640 km from Scrapline Main. Walker guns cool slower in the desert heat."

### Radio: weather and beasts

- stormRise: "Sandstorm rolling in. Sight drops to nothing in there. Keep the squads close." / "Here comes the sand. I can barely see the walker."
- stormEnd: "Storm is blowing through. Sight is coming back." / "Sand is settling. I can see again."
- mawRumble: "Ground is shaking. Something big under us." / "Feel that through the feet? Something is down there." / "Seismic on your position. It is moving."
- mawWarn: "Sand is moving! Get clear!" / "Ground is opening up!"
- mawUp: "Deepmaw! Deepmaw!" / "That is the biggest mouth I have ever seen." / "It is up! Hit it now!"
- mawGone: "It went back under." / "It dived. Keep moving or keep still, one or the other."
- mawFlee: "It is running! It went deep!" / "Hurt it. It does not like that."
- mawDown: "The big one is dead. I am not walking on sand ever again." / "Deepmaw down! It is not moving!"
- mawEat: "It took {NAME}! It took him under!" / "{NAME} is gone. The sand just closed over him."
- skitters: "Skitters! Little ones, lots of them!" / "Something in the sand. Sandskitters!"
- spine: "Spineback! Watch the charge!" / "Big armoured thing. Do not stand in front of it." (the Varr beast line uses the same two)
- rider: "A chief on a spineback!" / "That one has a rider. Knock him off it."
- pots: "Fire pots! Spread out!" / "They are throwing burning oil!"
- heatTip: "Desert heat. The barrels cool slow out here. Short bursts."

### Radio: the Tesh

- teshDown (KADDO): "One of mine is down." / "A Tesh falls. Keep fighting." / "We lost a spear. The sand keeps him."

### Radio: the Varr

- contact: "Contact. Varr, on the dunes." / "Veils! Varr coming in!" / "Movement on the crest. Lots of them." / "I see them. More than I would like." / "Varr! They were lying in the sand."
- horns: "Horns. The whole band heard that." / "War horns! They are calling everyone."
- flee: "They are breaking! Back over the dunes!" / "Varr are running." / "Look at them go. Sand everywhere."

### Desert ambient chatter

- "Sand in the rifle, sand in the boots, sand in the rations."
- "It is so quiet out here you can hear the walker tick."
- "Forty years in this seat and I never saw a desert this red."
- "Keep your spacing. They hide in the sand like snakes."
- "Water discipline. Every litre out here came a long way."
- "Is that a lake? It is not a lake, is it."
- "Heat gauge says cook. I say keep walking."
- "Bones over there. Big ones."

### Tesh unit names

- Bands: Tesh spears, Tesh slingers
- Warriors: Oro, Senna, Haddu, Mirr, Tal, Yeso, Kesh, Anu, Doran, Ibbe, Ruu, Pell, Sarai, Teo, Ulan, Vash

### Test pages only

- `d_test` (never offered in the shipped game): its title, brief, objectives, radio lines, card and marker labels are in `p31_0_g_test.js`.

## Redwell Station

### Buildings: names and levels

- Command post: "Station office", "Blockhouse", "Redwell command"
- Perimeter: "Fallen wall", "Sand berm", "Redstone wall"
- Guns: "No guns", "Gate guns", "Four guns", "Floodlit guns"
- Landing pad: "Landing pad", "Double pad"
- Hangar: "No hangar", "Walker shelter", "Small hangar"
- Supply depot: "No depot", "Supply dump", "Supply depot"
- Deep well: "Old well head", "Pump house", "Water plant"

### Buildings: descriptions

- Station office: "The old Kestrel site office, patched up and powered again. A radio, a desk and a map of the dunes."
- Blockhouse: "A squat concrete blockhouse with firing slits and a bunkhouse for the crew. Opens the berm, two more guns, the double pad and the second level of the hangar and the depot."
- Redwell command: "A lookout tower on the bluff and a second bunkhouse. Varr war bands are spotted a day earlier. Opens the redstone wall, the floodlit guns and the water plant."
- Fallen wall: "Stubs of the old Kestrel wall. Anything walks straight in."
- Sand berm: "An earth berm topped with sandbags, from the bluff round to the bluff, with a gate on the track. The guns move up onto it."
- Redstone wall: "Red stone cut from the bluff, faced with hull plate. Nearly three times as tough as the berm. With the floodlit guns, towers go up on the corners."
- No guns: "Nothing covers the track but the crew."
- Gate guns: "Two auto-turrets covering the gate and the track."
- Four guns: "Two more turrets, on the west side and the north-east."
- Floodlit guns: "A fifth gun and floodlights: every turret sees further in the dark and the dust."
- Landing pad: "One lander on a swept concrete pad. Everything comes in and goes out this way."
- Double pad: "A second pad and a fuel bowser. Water flies out to the company camps every night: half as much again in water sales."
- No hangar: "Walkers stand in the sun on the pad."
- Walker shelter: "A shade frame over one walker bay. Walker repairs after Ember Sea jobs cost a quarter less."
- Small hangar: "A steel shed with a walker bay and a vehicle bay. Walker and vehicle repairs after Ember Sea jobs cost 40% less."
- No depot: "Every round for the Ember Sea comes the long way from Scrapline Main."
- Supply dump: "Crates, drums and a tarp. Ammunition on Ember Sea jobs costs a quarter less."
- Supply depot: "A prefab store with a loading dock. Ammunition on Ember Sea jobs costs 40% less, and Redwell upkeep drops."
- Old well head: "The deep well, capped and dry since Kestrel left. The pumps are scrap."
- Pump house: "New pumps on the deep well. Caravans and the Tesh pay for water: about 6,000 a night."
- Water plant: "Settling tanks, a filter house and a water tower. About 15,000 a night in water sales."

### Base screen

- Switcher buttons: "Scrapline Main", "Redwell Station"
- Caption: "Redwell · tap a building"
- Walk button: "Walk the station"
- Note 1: "Redwell Station: a deep well and a handful of buildings at the foot of the bluff, 640 km out in the Ember Sea. Chance the Varr try the station: X." (X is one of "none tonight", "Low", "Moderate", "High")
- Note 2: "Each night the well sells X of water and the station costs Y to run. Building takes the night, as at Scrapline Main."
- Panel: "Redwell Station", "Found Redwell first"
- Contracts tab day bar adds: "Redwell's crews finish … tonight."
- Picture tags: "PUMP HOUSE", "DRY WELL", "WATER PLANT", "· GATE"
- Plots: "+ HANGAR", "+ SUPPLY DEPOT", "+ GATE GUNS"
- Loading screen: "Flying out to Redwell…"
- Stencils painted on buildings and pads: KESTREL, REDWELL, RW-1, RW-2, DEEP WELL 1, FILTER, RW SHELTER, WALKER, VEHICLE, SUPPLY, BUNK 1, BUNK 2, RW, DZ-E2
- Test pages only: "Build all of Redwell (test mode)", "Strip Redwell back (test mode)"

### Morning report

- Built: "Finished overnight at Redwell: …"
- Ledger lines: "Redwell water sales", "Redwell upkeep", "Redwell repairs", "Redwell hangar", "Redwell supplies"
- Attack warnings:
  - "War horns in the dunes west of Redwell. A Varr band is coming for the station."
  - "Quell reports Varr scouts on the bluff road. They want the well."
  - "Smoke signals north of Redwell. The Varr are gathering for the station."
- Ignored attack: "Nobody went to Redwell. The Varr came over the {wall|dunes} in the night and burned {a gun|the supply depot|the hangar|the stores}."

### Redwell landfall

- Lede: "The old Kestrel well station at Redwell sits empty under a red bluff, and the Varr have moved into its ruins. Land north of it, drive them out, then hold the well while the engineers put up a command post. After that the station is ours."
- Objectives: "Reach the ruins of Redwell", "Drive the Varr out of the station", "Hold while the engineers raise the command post"
- Markers: REDWELL, SQUATTERS, THE STATION, COMMAND POST
- Progress bar: "N Varr in the station"
- Ledger: "Contract", "Bounty", "Engineers home safe"
- Card blurb: "The survey found an old Kestrel well station at the foot of a red bluff. The Varr are living in the ruins. Clear them out and hold the well while the engineers put up a command post: Redwell becomes our second base."
- Card pay: "60,000 cr + a second base"
- Win: "Redwell Station is ours: a command post, a landing pad and a dry well at the foot of the bluff. Build it up from the Base tab."
- Loss: "The engineers pulled out of Redwell. The landfall is still on the board."
- Engineer names: Halvorsen, Abeni, Petrakis, Moss
- Radio:
  - QUELL: "Quell, on the lander. That is Redwell under the bluff. Twelve years since anyone pumped that well."
  - MULE: "And now somebody lives in it."
  - QUELL: "Varr squatters. Move them on and my engineers do the rest."
  - QUELL: "You are at the old wall. The yard is full of their tents. Clear it."
  - {S}: "Bone fence across the gate. Charming."
  - QUELL: "Station is clear. Engineers, go. Prefab first, radio second, coffee third."
  - ENGINEER: "Setting the beacon on the old slab. Keep them off us."
  - ENGINEER: "Beacon is up. Twenty minutes for the frame, if nobody shoots at us."
  - QUELL: "Somebody will. Hold the yard."
  - QUELL: "Horns. They are coming back from the {DIR}."
  - {S}: "More veils, {DIR} side!"
  - QUELL: "This is the whole band. Hold them off the engineers."
  - ENGINEER: "Roof is going on. Almost there!"
  - ENGINEER: "They are on the frame! Get them off!"
  - ENGINEER: "Half the frame is down. One more push and we start again."
  - QUELL: "Command post is up and the radio works. Welcome to Redwell Station."
  - MULE: "Home number two. It is very orange."
  - QUELL: "The frame is gone. Pull the engineers out. We try again another day."

### Hold Redwell

- Lede with a wall: "A Varr war band is coming for Redwell. They will try the {wall name} with fire pots and spears. Keep the command post standing."
- Lede without a wall: "A Varr war band is coming for Redwell, and there is no wall to stop them. Hold the yard and keep the command post standing."
- Objective: "Keep the Redwell command post standing"
- Progress bar: "command post N% · m:ss left"
- Card blurb: "A Varr war band is coming for Redwell Station[, and there is no wall yet]. [The Tesh will stand with us. ]Hold the command post, or send a detachment."
- Card pay: "{bounty} a kill, repairs off the top"
- Card lock: "Found Redwell first"
- Ledger: "Bounty", "Building repairs", "Wall repairs"
- Win: "Redwell held. The Varr went back over the dunes."
- Loss: "The Varr broke into Redwell and burned … before the lander came back."
- Tesh band names: "Kaddo's spears", "Tesh slingers", "Tesh spears"
- Building names in "We lost the …": command post, pump house, water plant, water tower, hangar, supply depot, bunkhouse
- Radio:
  - QUELL: "Redwell to everyone. Horns in the dunes, a lot of them. They want the well."
  - MULE: "Then they can queue for it like everybody else."
  - KADDO: "The Tesh stand with Redwell. We hold the gate."
  - QUELL: "Movement on the {DIR} dunes!"
  - {S}: "Veils, {DIR} side! Here they come!"
  - QUELL: "Horns from the {DIR}. Another band."
  - QUELL: "That is every horn in the Ember Sea. Hold!"
  - QUELL: "They are at my door! Get them off the post!"
  - QUELL: "They are digging at the wall."
  - {S}: "Contact on the wall! They are pulling the bags off!"
  - QUELL: "They are through the {DIR} wall! Plug it!"
  - QUELL: "We lost the {BLD}. That comes out of somebody's pay."
  - QUELL: "Gun down."
  - QUELL: "They are going back over the dunes. Redwell holds."
  - QUELL: "The post is burning! Everyone to the pad!"
  - QUELL: "Keep the water tanks out of the line of fire, please."
  - QUELL: "If they break a pipe, I am docking it from your pay."

### Detachment (Hold Redwell)

- Estimates: "Risky: expect losses, and the Varr will burn something." and "Too few: the Varr will get into the station." (the other bands reuse the existing estimate texts)
- Outcomes:
  - "Redwell held. The Varr went back over the dunes."
  - "Redwell held, just. The Varr burned … before they were driven off."
  - "The Varr got into Redwell for a night and burned …. Quell held the command post with the crew."
  - The Tesh add either " The Tesh lost N warrior(s)." or " The Tesh held the gate beside them."
- Place names: "Redwell Station", "Redwell (detachment)"

### Walk the station

- Title: "Redwell Station"
- Tesh trader band: "Water traders"
- Radio:
  - QUELL: "Welcome to Redwell. Mind the water lines, they are older than you are."
  - MULE: "Sand in the knees already. Lovely."
  - QUELL: "Pump pressure is steady. Somebody tell the Tesh the price has not changed."
  - QUELL: "Whoever left the hangar door open, the sand thanks you."
  - MULE: "Hot enough to fry an egg on my hull. Do not try it."
  - ALPHA: "You can see forever from the bluff. It is all orange."

## The Ember Sea campaign (sheet, Tesh, events, Records)

All new (there is no "before" text). From `v31/p31_2_a_sheet.js` and `v31/p31_2_b_tesh.js`.

### Sheet

- Toggle: "Kessel Basin", "Ember Sea"
- Kessel edge pointer: "EMBER SEA · 640 KM"
- Dropship lane label: "‹ SCRAPLINE MAIN · 640 KM"
- Redwell before founding: "OLD WELL STATION"
- Map button: "Base" (aria "Back to Redwell")
- Caption: "Ember Sea · N places on the sheet"

### Place names

Redwell, Hollow Rock, Isha's Well, Kiln Flats, The Sounding, The Warrens, Sand Gate, The Glass Pan, The Causeway, Vashkar Hold

### Region names on the sheet

THE EMBER SEA, RED BLUFFS, SALT PAN, DEEP DUNES, WIND GAP, BLACK ROCK, THE CRESCENTS, UNSURVEYED

### Marker sub-lines

OUR SECOND BASE, RUINED WELL STATION, TESH CAMP, TESH · MET, TESH · FRIENDS, TESH · SWORN TO US, TESH · OATH BROKEN, OATH WELL, TESH WELL, "10 T EMBERITE/NIGHT", DAMAGED, VARR HELD · EMBERITE, QUIET NOW, DEEPMAW, CLEARED, SKITTER NESTS, BURNED, VARR WAR CAMP, CREW BROUGHT OUT, GLASS FLATS, BRIDGED, VARR WATCH TOWERS, TAKEN, UL-SARRAK, UNDER THREAT, JOB ON THE BOARD

### Note states and chips

- Note states: Ours, Allies, Turned away from us, Hostile, "Ours, damaged", Cleared, Surveyed, Under threat
- Chips: ours, allies, cold, hostile, damaged, cleared, surveyed

### Place notes

- Redwell: "Our second base, built round a deep Kestrel well at the foot of the Red Bluffs. Small, and a long way from home." Before founding: "An old Kestrel well station at the foot of the Red Bluffs, abandoned years ago. The well is still good."
- Hollow Rock: "A Tesh camp in a hollow of wind-cut rock: water-sellers, herders and Kaddo's spears." plus one of " They are sworn to Redwell." / " They have taken back their oath." / " They trade with Redwell."
- Isha's Well: "The Tesh well where oaths are sworn. Mother Isha keeps it."
- Kiln Flats, held: "Our emberite claim: vents in black rock where the crystal grows in red crusts. Hot underfoot."
- Kiln Flats, damaged: "Our emberite claim, knocked about by the Varr. It digs at half until the vent heads are repaired."
- Kiln Flats, enemy: "Vents in black rock where emberite grows in red crusts. The Varr and their spinebacks hold it."
- The Sounding: "The Deepmaw is gone from the Sounding. The Tesh herd through it again." / "A basin of soft sand that rings like a drum under your feet. The Deepmaw hunts here."
- The Warrens: "Cleared. The Tesh hunters say the burrows are quiet." / "Badlands of wind-cut gullies, riddled with sandskitter burrows."
- Sand Gate: "Burned. The Varr have not come back to it." / "The Varr war camp: hide tents and a bone palisade in a hollow of the dunes."
- The Glass Pan: "Sand fused into glass, mile after mile of it. Nothing grows and nothing hides, except underneath."
- The Causeway: "Bridged and ours. The road to Vashkar Hold is open." / "An old stone causeway over the Salt Pan, the only firm road to Vashkar. The Varr hold it."
- Vashkar Hold: "Taken. The Varr war bands are broken and their hold is ours." / "The Varr hold, cut into a rock mesa above the Salt Pan. Ul-Sarrak rules from inside it."

### Ember panel (Sites tab, Ember sheet)

- Intro: "The Ember Sea, 640 km from Scrapline Main by dropship: dunes, red mesas and salt. Redwell holds the only deep water for a day's walk, and the Tesh know it."
- Card heading: "The Tesh"
- Relations: Not met / Met / Friends / Sworn to Redwell / Oath broken
- Vassal text: "Sworn to Redwell at Isha's Well. They send N t emberite as tribute every morning." or "No tribute while they are this angry."
- Friends text: "They trade water and news with Redwell, and one band of their warriors will walk with us."
- Broken text: "They have taken back the oath. No tribute, no warriors. Water and gifts might bring them back."
- Met text: "We have met them. Kaddo watches our trucks from the dunes."
- Loyalty line: "Loyalty N of 100: …", with the level words: they would die for Redwell / loyal / steady / grumbling / angry: no tribute / about to break the oath
- Well lines: "Redwell's water plant keeps them sweet." / "Redwell's well keeps them steady. A water plant would win them over." / "Tribute with no water coming back wears them down. Build Redwell's well."
- Bands line: "Auxiliaries: N of M bands ready today · N Tesh have fallen beside us."
- Output line: "N t emberite a night, about X cr at today's price."
- Repair: "Repair the vent heads" / "Back to full output tomorrow night."
- Job line: "On the board: <title>."

### Brief

- Section heading: "Tesh auxiliaries · no pay, no slot"
- Band buttons: Tesh spears / Tesh slingers / Tesh hunters, with "Spears · 5 warriors", "Slings · 5 warriors" or "Resting today"
- Scouts line: "Four Tesh youths with slings come along as scouts."
- Notes: "Tesh auxiliaries fight beside us for nothing. They take no orders: they follow the walker and go for anything that comes near." / "The Tesh will not fight for Redwell while the oath is broken."
- Scout band name in missions: "Tesh scouts"

### Morning report

- Yard lines: "Kiln Flats", "Kiln Flats (damaged)", "Tesh tribute"
- Ledger lines: "Tesh gift, sold on", "Tesh hides, sold on"
- "No tribute from the Tesh: the well pumps are still buried, and nobody pays for water that does not come."
- "No tribute came from the Tesh this morning. Kaddo says the families are angry with Redwell."
- "The tribute came with a gift: a string of red glass beads for Marta Quell, which she keeps on the radio, and a bale of hides the tannery bought."
- "Kaddo brought the tribute himself, with a roll of spineback hide for the quartermaster. The tannery paid well for it."
- "Mother Isha has taken back the oath. The Tesh will send no tribute and no warriors to Redwell, and their water-sellers have stopped coming to the gate."

### Events

#### A Tesh gift (no choice)

- "Kaddo walked in at dawn with four Tesh carrying a litter. On it: 3 t of emberite from a seam only they know, and a jar of sour milk for Marta Quell. A gift, he says. Nobody is to ask where the seam is."
- Or: "The Tesh brought a bale of spineback hides to Redwell's gate, scraped and salted. Kestrel's tannery took them for X."

#### Hunters want rifles

- "Three Tesh hunters are at Redwell's gate. They have watched our rifles at work and want two of their own for the long hunts. Kaddo stands behind them and says nothing."
- Choices: "Give them two rifles" (note "−12,000 cr, the Tesh remember it") / "Refuse" (note "They will be disappointed")
- Outcomes: "Two rifles and a crate of rounds went out with the hunters. By evening every child at Hollow Rock knew about it." / "We could not spare the money. The hunters went home with nothing." / "Marta Quell told them no, politely. The hunters left without a word. Kaddo stayed for tea and did not drink it."

#### A Varr envoy

- "A Varr rider came to Hollow Rock under a white bone staff. He offered the Tesh their old grazing back if they stop selling water to Redwell. Mother Isha is listening."
- Choices: "Send water and salt to Mother Isha" (note "−15,000 cr") / "Let the Tesh answer him" (note "Their choice, their risk")
- Outcomes: "The water trucks reached Hollow Rock before the envoy left. Mother Isha poured a cup of it on the sand in front of him. He rode off." / "Mother Isha sent him away with nothing. Kaddo says the Varr have short memories and the Tesh have long ones." / "Some families listened. A few tents were struck at Hollow Rock last night and moved east, toward Sand Gate."

#### Sand in the well pumps

- "A night wind filled Redwell's pump house with sand. The well pumps are seized, and the Tesh water carts are waiting at the gate."
- Choices: "Dig them out now" (note "−10,000 cr") / "Wait for the wind to drop" (note "Redwell runs dry for 2 nights, the Tesh go without")
- Outcomes: "Quell's crew dug all day in goggles and rags. The pumps were turning again by dark." / "The pump house stays buried until the wind drops. Redwell is on its own tanks for two nights, and the Tesh carts went home empty."

#### Water dispute at Isha's Well

- "The herders and the elders at Isha's Well are quarrelling over who draws first in the dry hours. Both sides have sent someone to ask what Redwell thinks."
- Choices: "Side with the elders" (note "Mother Isha is pleased") / "Side with the herders" (note "They pay in hides, +10,000 cr") / "Stay out of it" (note "Nobody is happy")
- Outcomes: "Mother Isha thanked Marta Quell over the radio, which she has never done before." / "The herders sent hides to the gate. The elders sent nothing, and remembered." / "Redwell said nothing. The herders and the elders agree on one thing now: Redwell should have spoken."

#### Tesh youths want to scout

- "Four Tesh youths with slings are waiting at the gate. They want to walk ahead of our next desert job and prove themselves to Kaddo."
- Choices: "Take them along" (note "−5,000 cr for water and kit; they join the next desert job") / "Send them home with gifts" (note "−3,000 cr, the Tesh like that")
- Outcomes: "Kit and water for four. They are sleeping by the pad tonight so nobody leaves without them." / "They went home with new knives and a story." / "They went home with nothing, and a story about that instead."

#### Make amends with the Tesh (only offered while the oath is broken)

- With the water plant: "The Tesh have no water of their own this season. Redwell's water plant could fill their tanks for a month. Marta Quell thinks it is the way back into the oath."
- Without it: "The Tesh have not come to the gate since the oath was broken. Marta Quell says water, salt and an apology in person might bring them back."
- Choices: "Send water from the plant" or "Send water, salt and gifts" (note "−20,000 cr" or "−45,000 cr") / "Leave them be" (note "Ask again in two days")
- Outcomes: "Mother Isha took the water and swore again at the well, with Kaddo beside her. The oath stands. Tribute starts tomorrow." / "Mother Isha took the water. The Tesh will trade with Redwell again." / "We could not cover it. Nothing went to Hollow Rock." / "Nothing went to Hollow Rock."
- Fallbacks if no longer broken: "Quiet at Hollow Rock. The water-sellers are back at the gate." / "Nothing needed doing."

### Records

- Missions family: "The Ember Sea"
- Kills section "The Ember Sea": Varr spearmen, Varr archers, Varr chiefs, Pot-throwers, Sandskitters, Spinebacks, Deepmaws, Thornbacks; total "In the desert in all"; note "Already counted above. This is the desert's share, by kind."
- Fallen: "The Tesh who fell beside us", with "N names. Most recent first."
- Money section "The Ember Sea": Emberite dug at Kiln Flats, Tesh tribute, "Tesh gifts, sold on", Emberite sold
- Overview: "Ember Sea jobs won", "The Tesh" (relation, plus " · loyalty N")

## Missions: Into the Ember Sea, Water for the Tesh, The Deepmaw, The Warrens, Oath at Isha's Well

All new (no "before"). Radio lines are `key: SPEAKER: text`; {S} is a squad lead, {DIR} a direction.

### d_survey (p31_3_b_survey.js)

- Title: Into the Ember Sea
- Brief: Kestrel left a well station out in the Ember Sea forty years ago and never came back for it. Walk two survey trucks across the Red Reach to three survey points and keep them alive while the drills read the rock. The Varr ride these dunes in big bands. And the drivers swear something under the sand ate a truck last season.
- Objectives: Walk the survey trucks to the salt pan / Survey the old Kestrel well / Survey under the north mesa
- Radio:
  - start: QUELL: Marta Quell, Ember Sea survey. Two trucks, three survey points. Walk them out and let the drills read the rock.
  - start: SURVEYOR: Survey One and Two, rolling when you are. We do not drive alone out here.
  - start: MULE: Sand to the horizon. Lovely.
  - waiting: SURVEYOR: We are holding. Nobody near the trucks.
  - waiting: SURVEYOR: Escort, where did you go? Trucks are stopped.
  - threat: SURVEYOR: Varr on the trucks! Stopping!
  - threat: SURVEYOR: They are at the cab! Get them off us!
  - rolling: SURVEYOR: Clear. Rolling.
  - rolling: SURVEYOR: Moving again.
  - drill: SURVEYOR: On the point. Mast up, drill down.
  - drill: SURVEYOR: Drill is turning. Keep them off us.
  - o1: QUELL: First core is in. Salt over red rock. Next point is the old Kestrel well, north-east.
  - riders: {S}: Riders! Coming in from the east on those armoured things!
  - riders: QUELL: Varr riders. They want the trucks. Do not let them reach the cabs.
  - ambush: {S}: Veils in the ruins! Ambush!
  - ambush: {S}: They were waiting in the walls!
  - o2: QUELL: Well core is in. Somebody drilled here forty years ago and left in a hurry. Last point is under the north mesa.
  - camp: QUELL: War camp east of the last point. Big one. Drill fast.
  - svWave: QUELL: More of them coming over the dunes. Keep the drill turning.
  - svWave: {S}: Second band on the crest! They heard the horns!
  - mawMiss: SURVEYOR: The ground just opened beside us! What was that?
  - mawMiss: QUELL: That is not in any survey. Get those trucks moving!
  - mawMiss: MULE: It missed. I do not think it meant to.
  - mawLeave: QUELL: Seismic lost it. It went deep, heading east. Good riddance.
  - truckLost: SURVEYOR: Truck is burning! Crew is out, crew is out!
  - contested: SURVEYOR: Can not drill with spears in my face. Clear them off!
  - win: QUELL: Third core is in. Emberite under all of it. Redwell Station is worth rebuilding.
  - win: QUELL: Load up. The dropship is on its way.
  - lose: QUELL: The trucks are gone. Pull out, all of you.
- Card title: Into the Ember Sea
- Card type: SURVEY
- Card blurb: Kestrel left a well station in the Ember Sea forty years ago and never came back for it. Walk two survey trucks out to three survey points so the drills can read the rock. The Varr ride those dunes in big bands, and the drivers say something under the sand eats trucks.
- Card pay: 110,000 cr + 10,000 a truck
- Card winT: The survey is in: emberite under the Ember Sea, and an old well station worth rebuilding.
- Card loseT: The survey convoy turned back. The job stays open.
- Marker labels: SURVEY 1, SURVEY 2, SURVEY 3 (also painted on stakes), DRILLING, TRUCKS WAITING
- Progress bar: drilling N% · contested · N of 2 trucks ; trucks N% · N of 2 · rolling | waiting for escort | under attack | starting up | on the point
- Ledger: Contract; Survey trucks home
- Trucks: SURVEY ONE; SURVEY TWO
- Painted on the ground: REDWELL 31 KM; DZ-E3

### d_water (p31_3_c_water.js)

- Title: Water for the Tesh
- Brief: The Tesh at Hollow Rock are down to the mud in their cistern. Redwell has water to spare and Quell wants friends out here. Walk the tanker up the dry wadi to the cairn where Kaddo's scouts wait, across the dunes to Hollow Rock, and hold the camp while the cistern fills. The Varr know what a water truck is worth.
- Objectives: Walk the tanker up the dry wadi to the cairn / Cross the dunes to Hollow Rock / Hold while the cistern fills
- Radio:
  - start: QUELL: Tanker is full. Eight thousand litres for Hollow Rock. Walk it up the wadi, the Tesh meet you at the cairn.
  - start: TANKER: Tanker driver. I go when the guns go.
  - waiting: TANKER: Holding. I am not driving into that wadi alone.
  - waiting: TANKER: Nobody near the tanker. I am stopped.
  - threat: TANKER: They are on the tanker! Stopping!
  - threat: TANKER: Spears on the cab!
  - rolling: TANKER: Clear. Rolling.
  - rolling: TANKER: Moving again.
  - wadi: {S}: Ambush! Both banks of the wadi!
  - wadi: {S}: They were lying in the scrub! Contact both sides!
  - o1: KADDO: You are the water people. I am Kaddo. We walk with you to Hollow Rock.
  - o1: QUELL: Kaddo leads the Tesh warriors. Be polite. They have waited two days on this cairn.
  - o1: KADDO: Three days.
  - storm: KADDO: Wind is coming. Stay close to the truck. In the sand you lose each other.
  - crest: KADDO: Varr on the crest. They smell the water.
  - crest: {S}: Crest is full of veils! They are coming down!
  - o2: TESH: Water! The water is come!
  - o2: QUELL: Run the hose. Fill that cistern and keep them off the truck.
  - pumpWave: KADDO: They come for the water. They always come for the water.
  - pumpWave: {S}: More Varr in the gap!
  - pumpWave: KADDO: Another band. Hold the mouth of the rock.
  - pumpHalf: TANKER: Half the tank is in. Keep them off me.
  - contested: TANKER: Can not pump with Varr at the hose!
  - haulerHit: TANKER: They are hitting the tank!
  - haulerHit: TANKER: Tank is taking spears! I am leaking!
  - haulerLow: TANKER: She is holed bad! I will not last much more!
  - win: KADDO: The cistern is full. My people drink because of you. The Tesh remember this.
  - win: QUELL: That is a friend made. Bring the tanker home empty.
  - lose: QUELL: The tanker is gone, and the water with it. Pull back.
- Card title: Water for the Tesh
- Card type: ESCORT
- Card blurb: The Tesh at Hollow Rock are down to the mud in their cistern. Walk a Redwell water tanker up the dry wadi, meet Kaddo's scouts at the cairn, cross the dunes and hold the camp while the cistern fills. The Varr know what a water truck is worth.
- Card pay: 90,000 cr
- Card winT: Hollow Rock has water. The Tesh call Redwell friends now.
- Card loseT: The tanker never reached Hollow Rock. The Tesh are still waiting.
- Marker labels: TANKER WAITING, CAIRN, HOLLOW ROCK, CISTERN
- Progress bar: cistern N% · contested · tanker N% ; tanker N% · rolling | waiting for escort | under attack | starting up
- Ledger: Contract
- Tesh bands: Tesh slingers (lead Senna); Hollow Rock spears (lead Haddu)
- Trucks: TANKER
- Painted on the ground: HOLLOW ROCK; DZ-E4

### d_maw (p31_3_d_maw.js)

- Title: The Deepmaw
- Brief: A Deepmaw has taken forty head of Tesh herd and two herders this season. It hunts the Sounding, a sand basin ringed by mesas. The Tesh dug three charge fields there last night. Plant a sounder on each, then keep still and let them call it onto the charges. When the charges are spent, Kaddo's drum brings it to us. Kill it, or hurt it badly enough that it never comes back.
- Objectives: Reach the Sounding / Plant a sounder on each charge field / Draw the Deepmaw onto the charges / Kill the Deepmaw or drive it off
- Radio:
  - start: KADDO: This is the Sounding. The Deepmaw hunts here. My grandfather killed one here with fire and drums.
  - start: QUELL: You bring the fire. The Tesh dug the charges. Get to the basin.
  - o1: KADDO: Three fields, marked with blue cloth. Put your drums on them. Do not wake it yet.
  - o1: QUELL: Stand on each field until the crew has the sounder set.
  - planted: {S}: Sounder is set. Next field.
  - planted: KADDO: Good. That one is ready.
  - planted: {S}: Tripod down, hammer primed.
  - o2: KADDO: Now the drum. Keep still. Do not walk. It hears walking.
  - o2: QUELL: First sounder is live. Nobody move the walker.
  - next: QUELL: Next sounder is live. Stay still and let it come.
  - next: KADDO: Again. Be stones.
  - blast: QUELL: Charges! Right under it!
  - blast: KADDO: It burns! Shoot it now, while it is up!
  - blast: {S}: Direct hit! Light it up!
  - stray: KADDO: You walked. It heard you, not the drum.
  - stray: QUELL: It is coming for the walker! Stop moving!
  - o3: KADDO: No more charges. Now my drum, in the middle. When it comes up, kill it.
  - o3: QUELL: Keep clear of that drum. It comes up right under it.
  - varr: KADDO: Varr in the north gap. They come to steal the carcass.
  - varr: {S}: Veils coming through the north gap!
  - driven: QUELL: It is going deep, heading south and down. It will not come back to the Sounding.
  - driven: KADDO: It runs from the Tesh now. That is enough.
  - killed: KADDO: The Deepmaw is dead. My grandfather would sing tonight.
  - killed: QUELL: That is the biggest thing I have ever seen die. Somebody photograph it.
  - win: KADDO: The herds can come back to the Sounding.
  - win: QUELL: Good hunting. Fly them home.
  - lose: QUELL: Pull out. Back to the lander, all of you.
- Card title: The Deepmaw
- Card type: HUNT
- Card blurb: A Deepmaw has taken forty head of Tesh herd this season. The Tesh dug charges in the Sounding, the basin where it hunts. Plant sounders on the charge fields, keep still while they call it in, then kill it or drive it off for good.
- Card pay: 160,000 cr + 60,000 if it dies
- Card loseT: The Deepmaw still hunts the Sounding.
- Result line: The Deepmaw
- Result line: The Deepmaw of the Sounding is dead. The Tesh will sing about this one.
- Result line: The Deepmaw went deep and left the Sounding to the Tesh herds.
- Result line: The Deepmaw still hunts the Sounding.
- Marker labels: THE SOUNDING, CHARGE FIELD 1/2/3, KEEP STILL, TESH DRUM, DEEPMAW; sounder tags SOUNDER 1/2/3 and TESH DRUM
- Progress bar: N of 3 sounders set ; N of 3 charges fired · Deepmaw N% ; Deepmaw N% · goes deep in Ns ; Deepmaw dead
- Ledger: Contract; Deepmaw killed
- Tesh bands: Tesh slingers (lead Yeso)
- Painted on the ground: DZ-E5

### d_nests (p31_3_e_nests.js)

- Title: The Warrens
- Brief: The sandskitters breed in the Warrens, a maze of red buttes south of Hollow Rock, and come out at night to strip the Tesh herds to the bone. Burn their five burrows: stand on a hole long enough and the crews torch it, or blow it in. A spineback herd dens in the middle of the maze. Kaddo brings his hunters.
- Objectives: Burn the three southern burrows / Break the spineback den / Burn the two northern burrows
- Radio:
  - start: KADDO: The Warrens. The skitters breed in the rock and come out to eat our herds. Burn the holes.
  - start: QUELL: Five burrows. Stand on a hole and the crews will torch it, or blow it in with something big.
  - nestOn: {S}: On the burrow. Torches out.
  - nestOn: {S}: Pouring fuel down the hole.
  - nestDown: {S}: Burrow is burning. Next one.
  - nestDown: KADDO: Good fire. Next hole.
  - nestDown: {S}: That hole is done. It caved right in.
  - nestHot: {S}: Can not torch it with skitters all over us!
  - nestHot: KADDO: Kill the little ones first. Then burn.
  - o1: KADDO: South holes are burned. Now the spinebacks. They den in the middle rocks. A big mother with them.
  - den: {S}: Spinebacks in the hollow! Big one in the middle!
  - den: KADDO: The mother. Do not stand in front of her.
  - o2: KADDO: The den is broken. Two holes left, north.
  - win: KADDO: The Warrens are quiet. The herds can graze the south flats again.
  - win: QUELL: Nice work. Fly them home.
  - lose: QUELL: Get out of the maze. Back to the lander.
- Card title: The Warrens
- Card type: CLEARANCE
- Card blurb: Sandskitters breed in the Warrens, a maze of red buttes south of Hollow Rock, and strip the Tesh herds at night. Burn their five burrows and break the spineback den in the middle. Kaddo brings his hunters.
- Card pay: 100,000 cr
- Card winT: The Warrens are burned out. The Tesh herds graze the south flats again.
- Card loseT: The skitters still hold the Warrens.
- Marker labels: BURROW, DEN
- Progress bar: N burrows left · torching N% ; N burrow left ; N spinebacks in the den / N spineback in the den
- Ledger: Contract
- Tesh bands: Tesh slingers (lead Mirr)
- Painted on the ground: DZ-E6

### d_oath (p31_3_f_oath.js)

- Title: Oath at Isha's Well
- Brief: Every Tesh clan has come to Isha's Well, the oldest water in the Ember Sea, to swear an oath to Redwell. The Varr know it and they are coming from three sides to break the gathering for good. Hold the well beside the Tesh spears until the sun moves, then break whatever Ul-Sarrak sends last. Mother Isha and the well must both live.
- Objectives: Reach Isha / ,  / , 
- Radio:
  - start: QUELL: The Tesh are gathering at Isha's Well to swear their oath. The Varr know it. Kaddo asked for us by name.
  - start: ISHA: You brought water to Hollow Rock. Now guard the oldest well. Stand with my people.
  - o1: ISHA: Every clan is here. If the well falls, the oath falls with it.
  - o1: KADDO: Horns. North. They come.
  - wave: KADDO: Varr from the {DIR}!
  - wave: TESH: They come from the {DIR}! Many!
  - wave: {S}: Contact, {DIR} side! Big group!
  - wave: KADDO: More from the {DIR}. Hold the stones.
  - rider: KADDO: A chief on a spineback. Kill the beast, then the man.
  - wellHit: ISHA: They are fouling the well! Drive them off!
  - wellHit: TESH: Varr at the well!
  - wellLow: ISHA: The well wall is breaking! Do not let them in!
  - ishaHit: KADDO: Mother Isha is hurt! Guard her!
  - half: ISHA: Half the day is gone and the well still stands.
  - half: QUELL: You are halfway. Keep them off the stones.
  - last: KADDO: That is Ul-Sarrak's banner. He sent his own riders.
  - last: QUELL: Last band, coming from the north. Break it and this is over.
  - o2: ISHA: The sun has moved and the well still stands. Break the last of them.
  - win: ISHA: The Tesh swear to Redwell. Our spears are yours, our water is yours to share.
  - win: KADDO: Now you are our people. Kaddo fights where you say.
  - win: QUELL: Well. We have vassals. I will need a bigger ledger.
  - lose: QUELL: The oath is broken. Get our people out of there.
- Card title: Oath at Isha's Well
- Card type: DEFENCE
- Card blurb: Every Tesh clan is gathering at Isha's Well to swear to Redwell, and the Varr are coming from three sides to break the gathering. Hold the oldest well in the Ember Sea beside the Tesh spears, then break Ul-Sarrak's war band. Win and the Tesh are ours.
- Card pay: 140,000 cr
- Card winT: The Tesh have sworn to Redwell. Their spears and their tribute are ours now.
- Card loseT: The gathering at Isha's Well was broken. The Tesh will gather again.
- Marker labels: ISHA'S WELL, HOLD THE WELL, WAR BAND
- Progress bar: holding N% · well N% · Isha N% ; N in the war band · well N% · Isha N% ; well N% · Isha N%
- Ledger: Contract
- Tesh bands: Mother Isha (lead Isha); Well spears (lead Doran); Tesh slingers (lead Sarai); Hollow Rock slings (lead Teo)
- Painted on the ground: DZ-E7

## Missions: Kiln Flats, Hold Kiln Flats, Through the storm, Sand Gate, The Glass Pan

New speaker tags: DUSA (Ilse Dusa, rig foreman), RW-1 (Hollis, lead driver), LENZ (Arvo Lenz, pilot).

### Kiln Flats (`d_claim`)

- Title "Kiln Flats". Lede: "Emberite vents break the ground on Kiln Flats, between two red mesas. The Varr keep a war camp behind a bone palisade on the north side and graze spinebacks on the flats. Cross the flats, break the camp, then hold the vents while Redwell's crew sets the first rig."
- Objectives: "Cross the flats to the vents" / "Break the Varr camp" / "Hold the vents while the crew sets the rig".
- Radio:
  - start: QUELL "Kiln Flats. The red cracks are the vents; that is the money. The Varr camp is north of them, behind bones and hide." / QUELL "Spinebacks graze the flats. Leave them be if you can. They do not stay polite."
  - o1: {S} "Vents are ours. The ground is warm through my boots." / QUELL "Good. Now the camp. As long as it stands, no crew of mine sets foot out there."
  - o2: {S} "Camp is broken. They are running north." / QUELL "Crew is lifting now. Plant the beacon on the main vent and keep them off it."
  - holdStart: DUSA "Dusa, rig crew. We are down by the vents. Ninety seconds and the first rig is turning." / QUELL "Beacon is live. Hold the vents."
  - holdWave: {S} "Varr from the {DIR}! A lot of them!" / DUSA "Movement {DIR}. They want their flats back." / {S} "Horns {DIR}. Here they come."
  - holdLast: QUELL "That is the big one. Everything they have left." / {S} "Here comes the whole tribe!"
  - postHit: DUSA "They are on the beacon! Get them off!" / "Something is chopping at my beacon!"
  - postLow: DUSA "Beacon is failing! I cannot set a rig on a dead beacon!"
  - win: DUSA "Rig is turning. Kiln Flats is Redwell ground." / QUELL "Well done. The first loads go out tomorrow."
  - lose: QUELL "Pull out. Back to the lander. We try the flats another day."
- Markers: EMBERITE VENTS, VARR CAMP, RIG SITE. Progress line: "{n} Varr at the vents" / "vents clear" / "{n} in the camp".
- Ledger: "Claim grant" 120,000, "Beacon repairs".
- Card (EMBER SEA · CLAIM): "Emberite vents between two red mesas, held by a Varr war camp behind a bone palisade. Break the camp and hold the vents while our crew sets the first rig. Kiln Flats then ships emberite every night." Pay "120,000 cr + the claim".
- Result win: "Kiln Flats is ours. The first emberite rig is turning, and the claim ships every night from now on." Lose: "We could not hold the vents. Kiln Flats stays on the board."
- Map paint: "SURVEY · KF" / "EMBERITE SHOWS N". Group labels: "pickets", "war camp", "spinebacks".

### Hold Kiln Flats (`d_cdef`)

- Title "Hold Kiln Flats". Lede: "The Varr are coming for the rig at Kiln Flats. Two turrets, sandbag nests and Dusa's crew. Keep the rig turning until the shift is out." It adds " The rig was hit last time and is running patched." while damaged.
- Objective: "Keep the emberite rig running until the shift ends".
- Radio:
  - start: DUSA "Dusa at Kiln Flats. Horns to the north since dawn. Glad you came." / QUELL "Hold the rig until the shift is out. Varr numbers, so dig in."
  - wave: {S} "Varr from the {DIR}!" / DUSA "Movement {DIR}. Lots of veils." / {S} "Horns {DIR}. Here they come."
  - lastWave: DUSA "That is everything they have. Hold!"
  - depth1/2/3: "A third of the shift out. The hopper is filling nicely." / "Two thirds. Keep them off my rig." / "Almost there!"
  - rigHit: "They are on the rig! Get them off!" / "Something is hacking at the pump house!"
  - rigLow: "The rig is at half! I cannot keep it turning through this!"
  - turretLost: "Lost a turret. That side is open."
  - win: DUSA "Shift is out. The rig is turning. Thank you." / QUELL "Kiln Flats holds. Good work."
  - lose: DUSA "The rig is gone! Everybody back!"
- Marker: EMBERITE RIG. Progress line: "shift {n}% · wave {i}/5". Ledger: "Bounty" (1,200 a kill), "Rig repairs".
- Card (EMBER SEA · DEFEND): "A Varr war band is coming for the emberite rig at Kiln Flats. Hold the rig until the shift is out, or send a detachment." It adds " The rig is running patched after the last raid." while damaged. Pay "Bounty 1,200 cr a kill".
- Result win: "Kiln Flats held. The rig never stopped turning." Lose: "The Varr wrecked the rig at Kiln Flats. It runs at half until we hold the claim again."
- Expiry event: "Nobody went to Kiln Flats. The Varr wrecked the rig; it runs at half until we hold the claim again." with line "Kiln Flats rig damage" −15,000.
- Attack roll event: "Varr war bands are gathering near Kiln Flats. Hold the claim by tomorrow or the rig goes down."
- Detachment brief: "Risky: expect losses, and the rig may be wrecked." / "Too few: the Varr will likely wreck the rig." The other estimates reuse V29's.
- Detachment outcomes:
  - "Kiln Flats held. The Varr left their dead on the crust and went back over the dunes."
  - "Kiln Flats held, just. The rig was wrecked in the fighting and runs at half until we hold the claim again."
  - "Kiln Flats fell. The Varr burned the pump house and drove the crew into the mesas. The rig runs at half until we hold the claim again."
  - Ledger line "Rig repairs"; Records title "Kiln Flats (detachment)".
- Map paint: "KILN FLATS" / "CLAIM KF-1 · REDWELL", "KF-1 ↑ 900 M" / "HAUL ROAD", "REDWELL" (on the crew container), "KF-1" (on the rig).

### Through the storm (`d_storm`)

- Title "Through the storm". Lede: "Three Redwell haulers loaded with emberite at Kiln Flats, and a sandstorm on the weather board. Walk them to the Redwell pad. At the fork you choose the road: the open dunes are shorter but the trucks will shake the sand all the way; the ridge road is rock and slower, and the Varr like its narrows."
- Objectives: "Walk the haulers to the fork" / "Pick a road: the dunes or the ridge" / "Bring the haulers to the Redwell pad".
- Radio:
  - start: QUELL "Three haulers, sixty tonnes of emberite. The storm is coming in early. Stay with the trucks." / RW-1 "Hollis in RW-1. We roll when you are with us. We stop when they are on us."
  - o1: QUELL "You are at the fork. Two roads. West over the dunes is shorter, but the trucks will shake the sand the whole way." / QUELL "East is the ridge road. Rock under the wheels, nothing comes up through it, but it is long and the Varr love those narrows. Walk to the sign you want."
  - dunes: RW-1 "Dunes it is. Keep that thing off us." / QUELL "West, then. Move fast and keep the walker close."
  - ridge: RW-1 "Ridge road. Slow and steady." / QUELL "East, then. Watch the narrows by the butte."
  - o2: QUELL "Redwell pad is north. Bring them in."
  - rolling: RW-1 "Rolling." / "Wheels turning. Stay close."
  - threat: RW-1 "Varr on the trucks! We are stopped!" / "Spears on the hood! Get them off!"
  - waiting: RW-1 "Where did you go? We are not moving without you." / "Holding here. I cannot see a thing in this."
  - truckLost: RW-1 "Lost a hauler! Twenty tonnes in the sand." / QUELL "One hauler is gone. Bring the others in."
  - truckIn: RW-1 "Hauler on the pad." / QUELL "One more in. Good."
  - ambush: {S} "Varr in the storm! Both sides!" / {S} "Movement out there. They are on the trucks!"
  - narrows: {S} "The narrows. Rocks on both sides. I do not like this."
  - stormRise: QUELL "There it is. Wall of sand from the west. Stay on the trucks." / RW-1 "Lights on. Not that it helps."
  - stormEnd: QUELL "Storm is thinning. I can see you on the scope again."
  - win: RW-1 "All in. Emberite on the pad." / QUELL "Good haul. Get them under cover."
  - lose: QUELL "We lost them all. Pull out."
- Markers: HAULERS, "HAULERS · DUNES", "HAULERS · RIDGE ROAD", PICK A ROAD, REDWELL PAD. Progress line: "walk to a road sign" / "{n} of 3 haulers · {n} on the pad".
- Choice labels over the signs: "DUNES" "short · the Deepmaw hunts there" and "RIDGE ROAD" "rock · long · the narrows".
- Signs: "DUNES" "SHORT · SOFT SAND", "RIDGE ROAD" "ROCK · LONG WAY", "KF-1 HAUL ROAD" "REDWELL 21 KM N"; pad "REDWELL PAD 2"; trucks "RW-1/2/3".
- Ledger: "Haulage" 130,000, "Hauler repairs".
- Card (EMBER SEA · CONVOY): "Three haulers of emberite from Kiln Flats to the Redwell pad, with a sandstorm coming in. Choose the road at the fork: the dunes are short and Deepmaw country, the ridge road is long and Varr country." Pay "130,000 cr + 20 t emberite a hauler".
- Result win: "{n} of 3 haulers made the Redwell pad through the storm: {20n} t of emberite went into the yard." Lose: "Every hauler was lost in the storm. Redwell will load another convoy."
- Group labels: "dune band", "narrows", "skitters", "Varr".

### Sand Gate (`d_raid`)

- Title "Sand Gate". Lede: "Sand Gate is the Varr war camp in a dune hollow: a bone palisade, four red-stone towers, war tents and stores, and a bone pen full of Tesh taken on the trails. Kaddo comes himself. Break in, burn the tents and stores, cut his people loose and walk them to the lander."
- Objectives: "Break into the war camp" / "Burn the war tents and stores" / "Cut the Tesh captives loose" / "Walk the captives out to the lander".
- Radio:
  - start: KADDO "Sand Gate. Their war camp. They keep my people in a bone pen in the middle." / QUELL "Burn their tents and stores, cut the Tesh loose, walk them to the lander. Stand against a tent to set a charge."
  - o1: KADDO "We are in. Burn everything that is theirs." / {S} "Inside the wall. Tents ahead."
  - o2: KADDO "It all burns. Now the pen. Cut them loose. Knives, not guns." / QUELL "Get a squad to the pen. The walker cannot untie anybody."
  - o3: KADDO "They are free. Walk them out. The Varr will come for them." / TESH "Water. Thank you. Water."
  - planted: {S} "Charge set. Step back." / MULE "Charge on it. Four seconds."
  - storeDown: {S} "Tent is burning!" / {S} "That one went up." / MULE "More smoke for the sky."
  - oilDown: {S} "Their lamp oil! Whole store went up!" / MULE "Stay out of that fire."
  - rider: KADDO "That is Dhuul. He carries Ul-Sarrak's horn. Kill him and this camp breaks."
  - riderDown: KADDO "Dhuul is on foot! Finish him!"
  - counter: {S} "Horns everywhere. They are coming back for the camp." / KADDO "They heard the fire. Here they come."
  - chase: KADDO "They want my people back. Do not let them." / {S} "Varr behind us! Keep the Tesh moving!"
  - capDown: KADDO "They killed one of mine! Keep them close!" / {S} "Lost one of the Tesh!"
  - win: KADDO "All aboard. You kept your word, Redwell." / QUELL "Good work. The Tesh will not forget Sand Gate."
  - lose: QUELL "Pull out. We come back for them another day."
- Markers: BONE WALL, WAR CAMP, WAR TENT, OIL STORE, FODDER STORE, TESH PEN, LANDER. Progress line: "{n} of 5 burned", "contested" / "cutting {n}%" / "a squad to the pen", "{n} aboard · {n} walking".
- Kaddo's band is "Kaddo's spears". Captive names: Ama, Ressa, Tobo, Kiri, Ottu, Lisse.
- Ledger: "Raid fee" 170,000, "Tesh brought home ({n})" 4,000 each.
- Card (EMBER SEA · RAID): "The Varr war camp at Sand Gate: a bone palisade, red-stone towers, war tents and a pen full of Tesh captives. Burn the camp, cut them loose, bring them home. Kaddo comes himself." Pay "170,000 cr".
- Result win: "Sand Gate burned and the captives came home. The Tesh sing about it at Isha's Well." Lose: "Sand Gate still stands, and the Tesh are still in the pen. Kaddo asks when we go back."
- Group labels: "war camp", "pickets", "Varr", "skitters".

### The Glass Pan (`d_rescue`)

- Title "The Glass Pan". Lede: "A Redwell tilt-rotor came down on the Glass Pan, sand fused to glass, in Deepmaw country. Four crew are shut in the wreck with Varr scavengers on the hull. Reach them, hold the wreck until the lift comes, and get them aboard. Every step on the glass rings a long way down."
- Objectives: "Reach the crash on the Glass Pan" / "Hold the wreck until the lift comes" / "Get the crew aboard the lift".
- Radio:
  - start: QUELL "RW-T4 went down on the Glass Pan an hour ago. Lenz and three crew, alive, shut inside." / LENZ "Redwell, Lenz. Something is banging on the hull. Please hurry."
  - glass: LENZ "Careful on the glass. It rings like a bell. Every step carries down to whatever is under there." / MULE "Listen to that. Every step sings."
  - o1: LENZ "That is the best thing I have seen all day. Four of us, two hurt. We stay inside until the lift is down." / QUELL "Lift is a hundred seconds out. Keep them off that hull."
  - o2: QUELL "Lift is coming down on the pan. Walk them over and keep the Varr off the ramp." / LENZ "Coming out. Do not let it come up under us."
  - hullHit: LENZ "They are hacking at the hull!" / "Spears through the door seal! Get them off!"
  - hullLow: LENZ "The hull is coming apart! We cannot stay in here much longer!"
  - wave: {S} "Varr on the glass, {DIR}!" / LENZ "More of them, {DIR}. They want the wreck."
  - skitters: {S} "Skitters coming across the pan!" / {S} "Little ones, lots of them, from the south!"
  - crewHit: LENZ "They are on us! Help!" / "Spears! Cover us!"
  - crewDown: LENZ "We lost one! God, we lost one." / QUELL "One of the crew is down. Keep the rest alive."
  - mawNear: LENZ "The ground is humming. That is how it found us the first time."
  - win: LENZ "Aboard. All of us who are left. Thank you, Redwell." / QUELL "Lift is up. Good work out there."
  - lose: QUELL "We lost the crew. Pull out."
  - wreckLost: QUELL "The wreck is gone. They were still inside."
- Markers: CRASH SITE, HOLD THE WRECK, LIFT. Progress line: "lift in {n} s · hull {n}%", "{n} aboard · {n} walking".
- Aircraft markings: "REDWELL", "RW-T4". Crew names: Lenz, Imara, Rusk, Ochoa.
- Ledger: "Rescue fee" 120,000, "Crew bonus ({n} of 4)" 15,000 each.
- Card (EMBER SEA · RESCUE): "A Redwell tilt-rotor is down on the Glass Pan in Deepmaw country, four crew shut inside with Varr on the hull. Reach the wreck, hold it until the lift comes and get them aboard. The glass carries every step." Pay "120,000 cr + 15,000 a crewman".
- Result win: "The Glass Pan crew came home on the lift. Lenz says he will buy the walker a drink." Lose: "Nobody came back from the Glass Pan. Redwell lost a crew."
- Group labels: "scavengers", "Varr", "skitters".

## Missions: The broken causeway, Storm Vashkar Hold

### The broken causeway (`d_causeway`)

#### Mission text
- Title: "The broken causeway"
- Lede: "An old stone causeway runs two kilometres across the Salt Pan toward Vashkar Hold, the only road over the crust that does not sink. Its span is broken over a brine sink in the middle, and the Varr watch it from three towers. Take the near end, bring the towers down, and cover Foreman Darrow's engineers while they set a girder span across the break. Stay on the stone: the Deepmaw hunts the crust on both sides."
- Objectives: "Take the near end of the causeway" / "Blow the three Varr watch towers" / "Cover the engineers at the near anchor" / "Cover the engineers at the far anchor" / "Break the sortie from Vashkar"

#### Contract card and results
- Card type: OPERATION
- Blurb: "The old stone causeway is the only road over the Salt Pan to Vashkar, and its span is broken over a brine sink. Blow the Varr watch towers and cover the company engineers while they bridge the gap. Stay on the stone: the Deepmaw hunts the crust."
- Pay: "180,000 cr + 500 a kill"
- Win result: "The causeway is open end to end. A truck could drive to the foot of Vashkar's mesa now, and Ul-Sarrak knows it."
- Loss result: "The causeway is still broken. The engineers will try again when the pan is quieter."

#### Ledger and end sheet
- Ledger: "Redwell Station contract", "Engineers brought home"
- End sheet: "Engineers" ("N of 4 home"), "Watch towers" ("N of 3 down")

#### Markers, progress bar, float text
- Markers: CAUSEWAY HEAD, WATCH TOWER, NEAR ANCHOR, FAR ANCHOR, SORTIE, CHIEF
- Progress bar: "N at the causeway head", "N of 3 towers down", "contested", "anchor N%", "engineers not at the anchor", "no one on the anchor", "· engineers N of 4", "N in the sortie", "· the chief rides"
- Float text: "+200 ROUNDS +2 SALVOS"

#### Radio
- New speaker tag: DARROW (Foreman Darrow, company engineers)
- start: QUELL "That is the old causeway. Two kilometres of stone across the Salt Pan, and the only road to Vashkar that does not sink." / DARROW "Darrow, company engineers. Get us to the break in the span and keep the Varr off us. We will do the rest." / QUELL "The Varr watch it from three towers. And stay on the stone. The crust is Deepmaw country."
- o1: {S} "Near end is ours. I can see the towers from here." / QUELL "Three towers. Bring them down so nobody on that pan sees the work."
- towerDown: {S} "Tower is down." / MULE "That one is rubble." / {S} "Another tower down."
- o2: DARROW "Towers are out. Engineers moving up to the near anchor. Sixty seconds of quiet, that is all I ask."
- halfA: DARROW "Girders going across. Keep them off the anchor."
- o3: DARROW "Near anchor is set. The walkway is across. Now the far side." / QUELL "Careful on the far end. That side looks at Vashkar."
- halfB: DARROW "Deck plates going down. Half way."
- sortieWarn: {S} "Horns from the north. Something is coming down the causeway." / MULE "Dust on the causeway, north. A lot of feet."
- o4: DARROW "Span is closed. You could drive a truck to Vashkar now." / QUELL "And here they come to stop us. Hold the bridge." / {S} "Sortie from the far end! A chief on a spineback leads it!"
- wave: {S} "Varr on the crust, {DIR} side!" / QUELL "More of them coming over the pan from the {DIR}."
- offStone: QUELL "Off the crust! Back on the stone!" / MULE "Ground is humming. Getting back on the road."
- engDown: {S} "We lost an engineer!" / DARROW "Man down. Keep working."
- engGone: QUELL "The engineers are gone. Your people will have to finish the anchors themselves. It will be slow."
- supply: QUELL "Redwell tiltrotor over the causeway. Crate on the green smoke." / QUELL "Supply crate going down by the anchor. Green smoke."
- supplyTaken: MULE "Drums topped up. Rockets racked." / MULE "Reloaded. That will help."
- contested: DARROW "I cannot work with spears in my face!" / DARROW "Clear the anchor! We have stopped!"
- win: DARROW "Causeway is open, end to end." / QUELL "The road to Vashkar is open. Ul-Sarrak will know it by tonight."
- lose: QUELL "Pull back to the lander. The causeway will wait."
- ambient: {S} "Hot enough to fry the rations on the paving." / MULE "Every step on this crust sounds like a drum." / DARROW "Whoever laid this road knew what they were doing. Every block is still square." / {S} "That mesa on the skyline. Is that Vashkar?"

### Storm Vashkar Hold (`d_hold`)

#### Mission text
- Title: "Storm Vashkar Hold"
- Lede: "Vashkar is the Varr hold cut into the face of the great red mesa above the Salt Pan. Every raid on Redwell, every Tesh camp burned, every caravan taken on the dunes was called from its horns. The Tesh go to war with everything they have, and we go with them: cross the pan under the stone-throwers on the rim, break the red-stone gate wall, fight up the ramp to the terraces, silence the war horns in the galleries, take the great hall, and bring down Ul-Sarrak on his war beast."
- Objectives: "Destroy the three stone-throwers on the rim" / "Breach the gate wall of Vashkar Hold" / "Fight up the ramp to the terraces" / "Silence the three war horns" / "Take the great hall" / "Kill Ul-Sarrak" / "Hold the great hall"

#### Contract card and results
- Card type: ASSAULT
- Blurb: "Vashkar Hold, cut into the great red mesa above the Salt Pan, is where every Varr raid on Redwell and the Tesh has been called from. The Tesh war host marches on it and asks us to walk in front. Cross the pan under the stone-throwers, break the gate wall, fight up through the terraces and galleries, and bring down Ul-Sarrak in his great hall."
- Pay: "520,000 cr + 800 a kill"
- Locked: "Needs the Redwell command post at level 2"
- Win result: "Vashkar Hold has fallen and Ul-Sarrak with it. His hoard came home on the trucks: 60 t of emberite. Varr attacks on Redwell and Kiln Flats are down by half. Dispatch from Redwell: "For the first time in living memory the horns of Vashkar are silent. The Tesh are singing at Isha's Well tonight.""
- Loss result: "Vashkar still stands. The Tesh went home with their dead, and the horns on the mesa are louder than ever. The war host will gather again."

#### Ledger and end sheet
- Ledger: "Concession bounty on Vashkar Hold"
- End sheet: "Tesh losses", "War horns" ("N of 3 silenced"), "Throwers" ("N of 3 broken")

#### Markers and progress bar
- Markers: STONE-THROWER, GATE WALL, TERRACES, WAR HORN, GREAT HALL, UL-SARRAK, HOLD THE HALL
- Progress bar: "N of 3 throwers down · Tesh N", "weakest stretch N%", "N on the ramp and terraces", "N of 3 horns silenced", "Ul-Sarrak rides", "Ul-Sarrak on foot", "holding N% · N Varr left in the rock"

#### Radio
- start: QUELL "Every raid on Redwell and every Tesh camp burned in ten years was called from that mesa. Today we go up it." / KADDO "The Tesh walk with you. All of us. Six bands, every spear Mother Isha could spare." / KADDO "Hear me. Off the white crust when the ground hums. The Deepmaw hunts the pan, and the Varr feed it their dead." / QUELL "Stone-throwers on the rim, three of them. Nothing crosses that pan alive until they are gone."
- throw: {S} "Rocks! Big ones, off the rim!" / MULE "Stone-throwers. Spread out, they lob them long."
- throwerDown: {S} "Thrower down! Frame and all." / MULE "That one is kindling." / KADDO "Good. One less."
- o1: QUELL "The rim is quiet. Now the gate. Red stone, built thick, like everything Ul-Sarrak owns." / KADDO "Break the wall. The Tesh go in behind your iron."
- shout: KADDO "He shouts from the wall. He says the sand will drink us." / KADDO "Ul-Sarrak laughs at us from the gate. Let him laugh."
- breach: {S} "Gate wall is down! We are through!" / KADDO "The wall is open! Tesh, with me!"
- o2: QUELL "A ramp cut up the cliff, switchbacks all the way to the terraces. They will shoot down at you from the ledges." / KADDO "My grandfather carried water up this ramp for them. Now I carry a spear."
- horn: {S} "That horn again. They are calling the galleries." / KADDO "The horns call every Varr in the rock. Silence them." / {S} "Horns! More of them coming out of the rock."
- o3: QUELL "You are on the terraces. Three war horns in the galleries behind them. Every blast is another war band on its way." / KADDO "Break the horns and the hold goes deaf."
- hornDown: {S} "Horn is broken." / KADDO "That horn will not call again." / MULE "Horn silenced."
- o4: KADDO "The great hall. Ul-Sarrak sits there and counts what he took from us." / QUELL "Put the beacon in the hall. Then it is ours."
- contested: {S} "Too many of them in the hall!" / KADDO "Clear the floor first!"
- o5: {S} "Big spineback coming out of the back of the hall! A rider on it!" / KADDO "There. On the war beast. That is Ul-Sarrak." / QUELL "Bring him down and this is over."
- sarrakFoot: {S} "The beast is down! He is on his feet!" / KADDO "He walks now. Finish it."
- o6: KADDO "Ul-Sarrak is dead! I saw it with my eyes!" / QUELL "They will come back down the galleries for the hall. Hold it." / {S} "Everything left in the rock is coming at us!"
- holdWave: {S} "Out of the {DIR} gallery!" / KADDO "More from the {DIR} gallery. Hold!"
- supply: QUELL "Redwell tiltrotor over you. Crate going down on the green smoke." / QUELL "Supply crate on the way. Look for the green smoke."
- supplyTaken: MULE "Drums topped up. Rockets racked." / MULE "Reloaded. That will help."
- hostLow: KADDO "Too many of my people on the crust. We need your iron in front."
- allyDown: ALLY "A Tesh falls. Keep going." / ALLY "We lose a spear." / TESH "Brother down!"
- allySquadGone: ALLY "{SQ}, all of them. They walk with the dead now." / QUELL "We lost {SQ}."
- win: KADDO "Vashkar is broken. The horns are quiet." / ISHA "I am old, and I did not think I would hear this hold silent. Bring my people home." / QUELL "Redwell to all teams. It is over. Vashkar is ours."
- lose: QUELL "Everybody back to the lander. We will come again." / KADDO "We go back. Not for long."
- ambient: KADDO "My people have looked at this mesa from far away all their lives." / {S} "Never thought I would walk up to the front door of this place." / MULE "Red rock, red sand, red everything." / QUELL "Redwell is listening. Every one of us."
