# New player-facing strings: hold fork (V31)

## The broken causeway (`d_causeway`)

### Mission text
- Title: "The broken causeway"
- Lede: "An old stone causeway runs two kilometres across the Salt Pan toward Vashkar Hold, the only road over the crust that does not sink. Its span is broken over a brine sink in the middle, and the Varr watch it from three towers. Take the near end, bring the towers down, and cover Foreman Darrow's engineers while they set a girder span across the break. Stay on the stone: the Deepmaw hunts the crust on both sides."
- Objectives: "Take the near end of the causeway" / "Blow the three Varr watch towers" / "Cover the engineers at the near anchor" / "Cover the engineers at the far anchor" / "Break the sortie from Vashkar"

### Contract card and results
- Card type: OPERATION
- Blurb: "The old stone causeway is the only road over the Salt Pan to Vashkar, and its span is broken over a brine sink. Blow the Varr watch towers and cover the company engineers while they bridge the gap. Stay on the stone: the Deepmaw hunts the crust."
- Pay: "180,000 cr + 500 a kill"
- Win result: "The causeway is open end to end. A truck could drive to the foot of Vashkar's mesa now, and Ul-Sarrak knows it."
- Loss result: "The causeway is still broken. The engineers will try again when the pan is quieter."

### Ledger and end sheet
- Ledger: "Redwell Station contract", "Engineers brought home"
- End sheet: "Engineers" ("N of 4 home"), "Watch towers" ("N of 3 down")

### Markers, progress bar, float text
- Markers: CAUSEWAY HEAD, WATCH TOWER, NEAR ANCHOR, FAR ANCHOR, SORTIE, CHIEF
- Progress bar: "N at the causeway head", "N of 3 towers down", "contested", "anchor N%", "engineers not at the anchor", "no one on the anchor", "· engineers N of 4", "N in the sortie", "· the chief rides"
- Float text: "+200 ROUNDS +2 SALVOS"

### Radio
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

## Storm Vashkar Hold (`d_hold`)

### Mission text
- Title: "Storm Vashkar Hold"
- Lede: "Vashkar is the Varr hold cut into the face of the great red mesa above the Salt Pan. Every raid on Redwell, every Tesh camp burned, every caravan taken on the dunes was called from its horns. The Tesh go to war with everything they have, and we go with them: cross the pan under the stone-throwers on the rim, break the red-stone gate wall, fight up the ramp to the terraces, silence the war horns in the galleries, take the great hall, and bring down Ul-Sarrak on his war beast."
- Objectives: "Destroy the three stone-throwers on the rim" / "Breach the gate wall of Vashkar Hold" / "Fight up the ramp to the terraces" / "Silence the three war horns" / "Take the great hall" / "Kill Ul-Sarrak" / "Hold the great hall"

### Contract card and results
- Card type: ASSAULT
- Blurb: "Vashkar Hold, cut into the great red mesa above the Salt Pan, is where every Varr raid on Redwell and the Tesh has been called from. The Tesh war host marches on it and asks us to walk in front. Cross the pan under the stone-throwers, break the gate wall, fight up through the terraces and galleries, and bring down Ul-Sarrak in his great hall."
- Pay: "520,000 cr + 800 a kill"
- Locked: "Needs the Redwell command post at level 2"
- Win result: "Vashkar Hold has fallen and Ul-Sarrak with it. His hoard came home on the trucks: 60 t of emberite. Varr attacks on Redwell and Kiln Flats are down by half. Dispatch from Redwell: "For the first time in living memory the horns of Vashkar are silent. The Tesh are singing at Isha's Well tonight.""
- Loss result: "Vashkar still stands. The Tesh went home with their dead, and the horns on the mesa are louder than ever. The war host will gather again."

### Ledger and end sheet
- Ledger: "Concession bounty on Vashkar Hold"
- End sheet: "Tesh losses", "War horns" ("N of 3 silenced"), "Throwers" ("N of 3 broken")

### Markers and progress bar
- Markers: STONE-THROWER, GATE WALL, TERRACES, WAR HORN, GREAT HALL, UL-SARRAK, HOLD THE HALL
- Progress bar: "N of 3 throwers down · Tesh N", "weakest stretch N%", "N on the ramp and terraces", "N of 3 horns silenced", "Ul-Sarrak rides", "Ul-Sarrak on foot", "holding N% · N Varr left in the rock"

### Radio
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
