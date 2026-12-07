# V31 missions B: new player-facing strings

New speaker tags: DUSA (Ilse Dusa, rig foreman), RW-1 (Hollis, lead driver), LENZ (Arvo Lenz, pilot).

## Kiln Flats (`d_claim`)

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

## Hold Kiln Flats (`d_cdef`)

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

## Through the storm (`d_storm`)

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

## Sand Gate (`d_raid`)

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

## The Glass Pan (`d_rescue`)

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
