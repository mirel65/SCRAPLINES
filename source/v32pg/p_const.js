// ================= constants =================
const NAT = {
  spear:  { r: 7,   hp: 50,  run: 66, walk: 28, dmg: 14, rate: 1.1 },
  archer: { r: 6.5, hp: 36,  run: 56, walk: 26, dmg: 16, rate: 0 },
  beast:  { r: 19,  hp: 600, run: 40, walk: 22, dmg: 40, rate: 1.8 },
};
const ARMOR = {
  mech:    { arrow: 0.85, spear: 0.55, melee: 0.45, beast: 0.15 },
  rig:     { arrow: 0.6, spear: 0.4 },
  turret:  { arrow: 0.6, spear: 0.3 },
  hauler:  { arrow: 0.7, spear: 0.4, melee: 0.2 },
  bld:     { arrow: 0.65, spear: 0.45, melee: 0.3 },
  tower:   { bullet: 0.7, kick: 0, blast: 0 },
};
const SOLDIER_SPEED = 42, MECH_TURN = 1.0, TORSO_TURN = 1.5;
const SIGHT_SOLDIER = 185, SIGHT_MECH = 215;
const SQUAD_POOL = [
  { key: 'ALPHA',   name: 'Alpha',   lead: 'Reyes',     color: '#c98a45' },
  { key: 'BRAVO',   name: 'Bravo',   lead: 'Mensah',    color: '#c4ad57' },
  { key: 'CHARLIE', name: 'Charlie', lead: 'Halvorsen', color: '#7fa4b3' },
  { key: 'DELTA',   name: 'Delta',   lead: 'Okonkwo',   color: '#9db47a' },
  { key: 'ECHO',    name: 'Echo',    lead: 'Lindgren',  color: '#b48aa0' },
  { key: 'FOXTROT', name: 'Foxtrot', lead: 'Adebayo',   color: '#a99bc9' },
  // V20: the Jackal crew that signs on after the Treaty of Marren rescue (p_rescue.js). Never offered for hire;
  // they wear their own coats: [body, pack, helmet] for drawSoldier.
  { key: 'MARREN',  name: 'Marren',  lead: 'Cray',      color: '#c4664e', special: true, uni: ['#4f4636', '#2f2b23', '#7c3428'] },
];
const TYPES = {
  rifle:  { label: 'Rifles',    weapon: 'rifle',   hp: 50, cost: 35000, blurb: 'All-rounders. Good range, steady fire.' },
  breach: { label: 'Breachers', weapon: 'shotgun', hp: 60, cost: 35000, blurb: 'Shotguns and extra armor. Brutal up close.' },
  marks:  { label: 'Marksmen',  weapon: 'marks',   hp: 45, cost: 50000, req: 2, blurb: 'Long rifles. Slow, accurate, see further.' },
  // V21: the ex-Jackal squad from the Treaty of Marren rescue keeps its own gear. Never offered for hire.
  jackal: { label: 'Freebooters', weapon: 'jrifle', hp: 55, cost: 0, special: true, blurb: 'Ex-Jackals with scavenged drum-fed autorifles. Quick to fire, rough to aim.' },
};
const poolOf = key => SQUAD_POOL.find(p => p.key === key);
const isSquadKey = k => SQUAD_POOL.some(p => p.key === k);
const NAMES = ['Varga', 'Okoro', 'Lindqvist', 'Tamura', 'Brennan', 'Soto', 'Nakamura', 'Petrov', 'Adeyemi', 'Kowal', 'Haddad', 'Mercer', 'Rask', 'Duarte', 'Ibsen', 'Achebe', 'Moreau', 'Falk', 'Quint', 'Zhou'];
const FORM = [[-11, -9], [11, -9], [-11, 9], [11, 9]];
