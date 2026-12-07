// ================= save & campaign =================
const SAVE_KEY = 'scrapline-v14-save';
let SAVE = null;
// ---------- resources ----------
const RES = {
  crude: { name: 'Hesper crude',  short: 'Crude',      unit: 'bbl', base: 300,  vol: 0.14, step: 5,  col: '#b48d52', refine: false, blurb: 'Light crude from the rigs. Kestrel buys every barrel.' },
  ore:   { name: 'Kythite ore', short: 'Kythite',    unit: 't',   base: 1500, vol: 0.11, step: 10, col: '#9d94b6', refine: true,  blurb: 'Violet ore from the mines. Walls and hull plate are made of it.' },
  sand:  { name: 'Black sand',  short: 'Black sand', unit: 't',   base: 1100, vol: 0.09, step: 10, col: '#8d8b80', refine: true,  blurb: 'Heavy river sand full of rare metals. The dredge sifts it.' },
  glass: { name: 'Starglass',   short: 'Starglass',  unit: 'kg',  base: 8000, vol: 0.2,  step: 50, col: '#8fbcb2', refine: false, blurb: 'A pale crystal that holds light. The Oskai worship it. Off-world labs pay a fortune.' },
};
const RES_ORDER = ['crude', 'ore', 'sand', 'glass'];
const SITES = [
  { id: 's7', name: 'Site 7',          tag: 'SITE 07',    mx: 87, my: 101, seed: 7001, tier: 1, req: 1, inst: 'drill',  res: 'crude', out: [0, 60, 100, 150], grant: 60000,
    recon: 'Our first claim. A drill rig on a cleared pad, pumping Hesper crude.' },
  { id: 'r9', name: 'Ridge 9',         tag: 'RIDGE 9',    mx: 79, my: 77,  seed: 9118, tier: 2, req: 1, inst: 'cut',    res: 'ore',   out: [0, 14, 23, 34], grant: 60000,
    recon: 'An Oskai camp sits on a kythite seam along the ridge. Lookouts on the trail, hunters in the east.' },
  { id: 'bb', name: 'Blackwater Bend', tag: 'BLACKWATER', mx: 45, my: 95, seed: 4411, tier: 2, req: 1, inst: 'dredge', res: 'sand',  out: [0, 20, 33, 48], grant: 75000,
    recon: 'A fishing village on stilts inside a river bend. The gravel bar is heavy with black sand. Archers in the reeds, war canoes on the water.' },
  { id: 'q3', name: 'Old Quarry 3',    tag: 'QUARRY 3',   mx: 108, my: 82, seed: 5512, tier: 3, req: 2, inst: 'mine',   res: 'ore',   out: [0, 17, 28, 41], grant: 95000,
    recon: 'An abandoned human kythite mine. The Oskai hold the quarry pit and the tunnels under it.' },
  { id: 'tr', name: 'Thornback Rise',  tag: 'THORNBACK',  mx: 54, my: 54, seed: 6613, tier: 3, req: 3, inst: 'glass',  res: 'glass', out: [0, 4, 6, 9], grant: 150000,
    recon: 'A walled Oskai stronghold built around a starglass outcrop, the only one we know of. They guard it like a temple: palisade, watchtowers, a Thornback corral.' },
  // V20: five more claims, doubling the map, and Kethra, the Oskai city on the biggest kythite deposit on Hesper.
  // Each has its own capture mission (RAID_MISSION); defend, retake, escort and tour use the site kit like the others.
  { id: 'gw', name: 'Gallow Wells',    tag: 'GALLOW',     mx: 117, my: 139, seed: 7302, tier: 1, req: 1, inst: 'drill',  res: 'crude', out: [0, 70, 110, 160], grant: 65000,
    recon: 'Crude seeps up through a sinkhole field south-east of the Spur. An Oskai hunting camp sits on the best of it.',
    claim: () => ({ title: 'Claim Gallow Wells', blurb: 'Clear the hunting camp out of the sinkholes and plant a claim beacon on the main seep. Then hold it while the drill crew lands.' }) },
  { id: 'sm', name: 'Saltmarsh Cut',   tag: 'SALTMARSH',  mx: 25, my: 118,  seed: 3317, tier: 2, req: 1, inst: 'dredge', res: 'sand',  out: [0, 22, 36, 52], grant: 80000,
    recon: 'A Jackal barge crew is dredging black sand out of a tidal cut on the west marsh, with stolen Kestrel pumps.',
    claim: () => ({ title: 'Claim Saltmarsh Cut', blurb: 'A Jackal barge crew has been working the black sand in the cut. Take their landing, burn the barge sheds and plant our beacon on the bar.', client: 'Jackal-held claim' }) },
  { id: 'cr', name: 'Cinder Ridge',    tag: 'CINDER',     mx: 61, my: 85, seed: 8803, tier: 2, req: 2, inst: 'cut',    res: 'ore',   out: [0, 16, 26, 38], grant: 85000,
    recon: 'An old Kestrel open cut on a burnt ridge. A Jackal crew moved in after Kestrel pulled out, and they fortified the benches.',
    claim: () => ({ title: 'Take Cinder Ridge', blurb: 'Jackals hold the old Kestrel cut on the burnt ridge: sandbags on the benches, a gun truck, a tower on the crusher. Push them off and plant the claim.', client: 'Jackal-held claim' }) },
  { id: 'dh', name: 'Deephollow',      tag: 'DEEPHOLLOW', mx: 124, my: 97,  seed: 6124, tier: 3, req: 3, inst: 'mine',   res: 'ore',   out: [0, 19, 30, 44], grant: 110000,
    recon: 'A sinkhole village under a cliff face, with kythite showing in the walls of the hollow. The Oskai have lived in its caves for a long time.',
    claim: () => ({ title: 'Clear Deephollow', blurb: 'An Oskai village fills a hollow under a cliff, and the cliff is shot through with kythite. Fight down into the hollow, clear the cave mouths and plant the beacon on the seam.' }) },
  { id: 'gf', name: 'Glassfall',       tag: 'GLASSFALL',  mx: 36, my: 61, seed: 9419, tier: 3, req: 3, inst: 'glass',  res: 'glass', out: [0, 4, 7, 10], grant: 160000,
    recon: 'A waterfall over a starglass shelf. The Oskai built a shrine town around the pool at its foot and guard it like Thornback Rise.',
    claim: () => ({ title: 'Storm Glassfall', blurb: 'A shrine town around a waterfall, with starglass in the rock behind the falls. Break the palisade on the near bank, cross the pool and plant the beacon on the shelf.' }) },
  { id: 'oc', name: 'Kethra',          tag: 'KETHRA',     mx: 106, my: 33, seed: 1777, tier: 3, req: 4, inst: 'deep',   res: 'ore',   out: [0, 45, 65, 90], grant: 250000,
    recon: 'The biggest Oskai city on Hesper, built in terraces down into a crater. The crater floor is the richest kythite anyone has ever surveyed.',
    claim: () => ({ type: 'ASSAULT', title: 'Storm Kethra', blurb: 'The Oskai city in the crater sits on the biggest kythite deposit on the survey. Break the outer wall, fight down through the terraces and take the crater floor. Whoever survives will work the mine.', client: 'Oskai city', big: true }) },
];
const MAIN_POS = { mx: 75, my: 112 };   // V25: mx/my are kilometres on the region survey sheet (RGN in p_hq.js, 150 x 182 km), north up
const siteDef = id => SITES.find(s => s.id === id);
const BASE_MINE = [null, { crude: 40 }, { crude: 80 }, { crude: 80, ore: 14 }];
const INST = {
  drill:  { name: 'Drill rig',     struct: 'rig',         up: 'Drill',        updesc: 'Each level drills deeper. Level 3 raises a derrick.' },
  cut:    { name: 'Open cut',      struct: 'excavator',   up: 'Excavators',   updesc: 'Bigger benches, a second conveyor, then a second excavator.' },
  dredge: { name: 'River dredge',  struct: 'dredge',      up: 'Dredge line',  updesc: 'More settling ponds, then a second dredge barge.' },
  mine:   { name: 'Deep mine',     struct: 'headframe',   up: 'Shafts',       updesc: 'Sink the shaft deeper, then add a second hoist.' },
  glass:  { name: 'Starglass dig', struct: 'cutting rig', up: 'Saw gantries', updesc: 'A second saw gantry across the outcrop, then a core drill into its heart.' },
  deep:   { name: 'Crater mine',   struct: 'pit head',    up: 'Galleries',    updesc: 'Open more of the old Oskai galleries, then sink a shaft through the crater floor.' },   // Kethra (p_city.js may refine)
};
const SITE_UP = [
  { f: 'drill',    name: 'Drill',         max: 3, cost: [0, 0, 50000, 90000], desc: '' },
  { f: 'turrets',  name: 'Extra turrets', max: 2, cost: [35000, 55000],      desc: 'Each level adds a turret to the site.' },
  { f: 'sandbags', name: 'Sandbag line',  max: 1, cost: [20000],             desc: 'Arrows miss contractors in cover half the time.' },
  { f: 'floods',   name: 'Floodlights',   max: 1, cost: [25000],             desc: 'The site sees much further into the jungle.' },
  { f: 'fence',    name: 'Wire fence',    max: 1, cost: [40000],             desc: 'A ring of posts and wire with a gate. The Oskai have to hack through it.' },
];
const siteRepairCost = st => 25000 + 10000 * (st.drill || 1);
const siteOutN = (s, st) => s.out[st.drill || 1] || 0;
const newMarket = () => ({ f: { crude: 1, ore: 1, sand: 1, glass: 1 }, prev: { crude: 1, ore: 1, sand: 1, glass: 1 }, order: null });
const newSave = () => ({
  v: 14, stage: 0, credits: 90000, day: 1, seq: 10, seenIntro: false, unlimited: !!window.__TEST,   // V27: unlimited is a test-page mode only
  base: { cmd: 1, motor: 0, walls: 0, pad: 0, barracks: 0, hangar: 0, mine: 0, med: 0, comms: 0, defense: 0, refinery: 0, depot: 0, quarters: 0, airship: 0, armory: 0, power: 0, training: 0, garage: 0, wyard: 0 },
  up: {}, squads: [{ key: 'ALPHA', type: 'rifle' }, { key: 'BRAVO', type: 'rifle' }, { key: 'CHARLIE', type: 'breach' }], garrison: [],
  stock: { crude: 0, ore: 0, sand: 0, glass: 0 }, market: newMarket(),
  sites: { s7: { status: 'owned', drill: 1, turrets: 0, sandbags: 0, floods: 0, fence: 0 }, r9: { status: 'unclaimed' }, bb: { status: 'unclaimed' }, q3: { status: 'unclaimed' }, tr: { status: 'unclaimed' }, gw: { status: 'unclaimed' }, sm: { status: 'unclaimed' }, cr: { status: 'unclaimed' }, dh: { status: 'unclaimed' }, gf: { status: 'unclaimed' }, oc: { status: 'unclaimed' } },
  contracts: [], pending: [], report: null, stats: { runs: 0, wins: 0, kills: 0 },
  walkers: { mule: { owned: true, ready: 0 }, jackrabbit: { owned: false, ready: 0 }, hussard: { owned: false, ready: 0 } }, ponies: [], flags: {},
  building: [], dayEvent: null, sick: null,   // V23: overnight building queue, a morning event waiting on a choice, a squad off duty today
});
function loadSave() {
  try {
    const s = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null');
    if (s && s.v === newSave().v) { const d = newSave(); SAVE = Object.assign(d, s); SAVE.flags = SAVE.flags || {}; SAVE.base = Object.assign(d.base, s.base); SAVE.stock = Object.assign(newSave().stock, s.stock); SAVE.market = Object.assign(newMarket(), s.market); for (const x of SITES) if (!SAVE.sites[x.id]) SAVE.sites[x.id] = { status: 'unclaimed' }; settleSave(); return; }
  } catch (_) {}
  SAVE = newSave(); seedLandfall();
}
// V27: the release has no unlimited credits. A save made in the old test mode (every save before 1.0 was) keeps what it
// built, its stock and its balance, with a floor so it is never stuck broke, and its board is cut down to size.
function settleSave() {
  if (window.__TEST || !SAVE.unlimited) return;
  SAVE.unlimited = false; SAVE.credits = Math.max(Math.round(SAVE.credits || 0), SETTLE_FLOOR);
  if (founded()) trimBoard();
  writeSave();
}
const SETTLE_FLOOR = 75000;
function writeSave() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(SAVE)); } catch (_) {} }
const nid = () => ++SAVE.seq;
const up = id => SAVE.up[id] || 0;
const B_ = id => SAVE.base[id] || 0;
const founded = () => SAVE.stage >= 2;
const threatNow = () => Math.min(1.6, 1 + 0.035 * (SAVE.day - 1));
const deployCap = () => 2 + B_('pad');
const bldRoom = id => [SPUR_B.x + BLD[id].at[0], SPUR_B.y + BLD[id].at[1]];
const squadCap = () => 1 + B_('barracks') + (B_('quarters') ? 1 : 0);
// the bay is cleared as a rectangle that grows with the command post; the wall runs cliff to cliff around it
const CLEAR_RECT = [null, [420, 740], [540, 640], [780, 470], [860, 380], [930, 270]];
const WALL_RECT = [null, null, null, [760, 510], [840, 410], [900, 300]];
const clearBox = () => { const [hw, y0] = CLEAR_RECT[B_('cmd')]; return { x0: 1000 - hw, x1: 1000 + hw, y0 }; };
const wallBox = () => { const w = WALL_RECT[B_('cmd')]; return w ? { x0: 1000 - w[0], x1: 1000 + w[0], y0: w[1] } : null; };
const clearR = () => 1120 - clearBox().y0;
const isBuilt = id => ['cmd', 'motor', 'barracks', 'hangar', 'pad'].includes(id) || B_(id) > 0;
// ---------- market ----------
const priceOf = r => Math.round(RES[r].base * SAVE.market.f[r] * (RES[r].refine ? 1 + 0.25 * B_('refinery') : 1) / RES[r].step) * RES[r].step;
const qty = (r, n) => `${Math.round(n).toLocaleString('en-US')} ${RES[r].unit} ${RES[r].short.toLowerCase()}`;
function nightlyOutput() {
  const out = [], bm = BASE_MINE[B_('mine')];
  if (bm && founded()) for (const r in bm) out.push({ label: r === 'ore' ? 'Base kythite mine' : 'Base rigs', res: r, n: bm[r] });
  for (const s of SITES) { const st = SAVE.sites[s.id]; if (st.status === 'owned') out.push({ label: s.name, res: s.res, n: siteOutN(s, st) }); }
  return out;
}
const nightValue = () => nightlyOutput().reduce((a, o) => a + o.n * priceOf(o.res), 0);
const stockValue = () => RES_ORDER.reduce((a, r) => a + SAVE.stock[r] * priceOf(r), 0);
const yardText = () => RES_ORDER.filter(r => SAVE.stock[r] > 0).map(r => qty(r, SAVE.stock[r])).join(' · ');
function marketStep() {
  const mk = SAVE.market;
  for (const r of RES_ORDER) { mk.prev[r] = mk.f[r]; mk.f[r] = clamp(mk.f[r] + gauss() * RES[r].vol + (1 - mk.f[r]) * 0.3, 0.6, 1.55); }
  mk.order = null;
  const out = nightlyOutput(), have = RES_ORDER.filter(r => SAVE.stock[r] > 0 || out.some(o => o.res === r));
  if (have.length && Math.random() < 0.45) {
    const r = pick(have), per = out.filter(o => o.res === r).reduce((a, o) => a + o.n, 0) || { crude: 40, ore: 10, sand: 12, glass: 3 }[r];
    const n = Math.max(r === 'glass' ? 3 : 10, Math.round(per * rr(1.6, 3.2) / (r === 'glass' ? 1 : 5)) * (r === 'glass' ? 1 : 5));
    mk.order = { res: r, qty: n, price: Math.round(priceOf(r) * rr(1.3, 1.6) / RES[r].step) * RES[r].step };
  }
}
function sellRes(r) { const n = SAVE.stock[r]; if (!n) return 0; const v = n * priceOf(r); SAVE.credits += v; SAVE.stock[r] = 0; return v; }
function fillOrder() { const o = SAVE.market.order; if (!o) return 0; const n = Math.min(o.qty, SAVE.stock[o.res]); if (!n) return 0; const v = n * o.price; SAVE.credits += v; SAVE.stock[o.res] -= n; o.qty -= n; if (o.qty <= 0) SAVE.market.order = null; return v; }
// test mode: unlimited credits builds and buys for free, so every level of the base can be seen
const canPay = c => SAVE.unlimited || SAVE.credits >= c;
const pay = c => { if (!canPay(c)) return false; if (!SAVE.unlimited) SAVE.credits -= c; return true; };
// materials: buildings that need kythite or starglass. Anything short is bought from Kestrel at a markup.
const buyPrice = r => Math.round(priceOf(r) * 1.35 / RES[r].step) * RES[r].step;
function matQuote(m) {
  let extra = 0; const short = [];
  for (const r in m || {}) { const s = Math.max(0, m[r] - SAVE.stock[r]); if (s) { extra += s * buyPrice(r); short.push([r, s]); } }
  return { extra, short };
}
const matText = m => Object.entries(m || {}).map(([r, n]) => qty(r, n)).join(', ');
function payFor(c, m) {
  const q = matQuote(m); if (!pay(c + q.extra)) return false;
  if (!SAVE.unlimited) for (const r in m || {}) SAVE.stock[r] = Math.max(0, SAVE.stock[r] - m[r]);
  return true;
}
// ---------- the main base: Scrapline Main sits in a bay under the Kessel Spur. Offsets are from SPUR_B. ----------
// One way into the mountain: the main entrance opens into the motor pool, and every cave branches off that hall.
const BLD = {
  cmd: { name: 'Command post', at: [0, 348], core: [0, 372], size: [140, 140], plot: 1, cave: true, lv: [null,
    { n: 'Cave command post', d: 'A radio and a field desk in the deep cave behind the motor pool.' },
    { n: 'Ops bunker', c: 70000, d: 'Pours a floor in the command cave and clears more of the bay. Opens the med bay, bigger barracks, the double pad and the second level of most buildings.' },
    { n: 'Command tower', c: 160000, d: 'A steel tower on the cliff above the bunker. Clears the north field for the air wing. Opens the palisade and the top level of most buildings.' },
    { n: 'Compound headquarters', c: 260000, m: { ore: 20 }, d: 'Blast doors on the main entrance, and the outer bay cleared for the refinery and the supply depot. Opens the scrap wall.' },
    { n: 'Fort Scrapline', c: 420000, m: { ore: 40 }, d: 'The full compound, out to the edge of the bay. Opens crew quarters and the fortress wall.' }] },
  motor: { name: 'Motor pool', at: [0, 165], size: [400, 190], plot: 1, cave: true, lv: [
    { n: 'Entrance cavern', d: 'The one way into the mountain. Trucks back in here to unload, on bare rock.' },
    { n: 'Truck bays', c: 35000, d: 'Painted bays, pallets and a loading crew inside the main entrance. Escort contracts pay 20% more.' },
    { n: 'Vehicle workshop', c: 70000, cmd: 2, d: 'A lift, a repair pit and a fuel line at the back of the hall. Our haulers run with extra plate: a third less damage on escort runs.' }] },
  walls: { name: 'Perimeter wall', at: null, size: [140, 60], plot: 3, lv: [
    { n: 'No wall', d: 'Open jungle on every side but the mountain.' },
    { n: 'Palisade', c: 90000, cmd: 3, d: 'Sharpened logs in a straight run from cliff to cliff around the bay, with a gate on the main road. The Oskai have to hack through it. It moves out with every command post upgrade.' },
    { n: 'Scrap wall', c: 170000, cmd: 4, m: { ore: 30 }, d: 'Welded kythite plate on a log frame, three times as tough, with turret towers on the gate and the corners.' },
    { n: 'Fortress wall', c: 260000, cmd: 5, m: { ore: 60 }, d: 'Concrete and kythite steel at the edge of the bay, towers all along it. Attacking Scrapline Main becomes a very bad idea.' }] },
  barracks: { name: 'Barracks', at: [-345, 180], core: [-345, 236], size: [180, 180], plot: 1, cave: true, lv: [
    { n: 'Cave bunks', d: 'Cots in the west cave, off the motor pool. Room for 1 field squad.' },
    { n: 'Bunks and tents', c: 30000, d: 'Tents out in the bay as well. Room for 2 field squads. Opens body armor and grenade belts.' },
    { n: 'Barracks hut', c: 55000, cmd: 2, d: 'A hut in the bay. Room for 3 field squads. Opens marksmen and rifle optics.' },
    { n: 'Lower dorm', c: 85000, cmd: 2, d: 'A second chamber dug deeper into the rock. Room for 4 field squads. Opens fire drills.' },
    { n: 'Hut row', c: 110000, cmd: 3, d: 'A second hut. Room for 5 field squads.' }] },
  hangar: { name: 'Mech hangar', at: [345, 185], core: [345, 272], size: [230, 230], plot: 1, cave: true, lv: [
    { n: 'Cave bay', d: 'Old Mule sleeps in the big east cave and walks out through the motor pool. No workshop yet.' },
    { n: 'Mech hangar', c: 60000, d: 'Deck plates, a gantry crane and a blast door in the east cave, where the walkers sleep. Opens the first level of every mech upgrade.' },
    { n: 'Machine shop', c: 120000, cmd: 2, d: 'A machine shop cut off the Mech hangar, and deck room for a second walker. Opens the second level of mech upgrades and the Jackrabbit. Mech repairs cost half.' }] },
  pad: { name: 'Dropship pad', at: [180, -177], size: [296, 170], plot: 1, lv: [
    { n: 'Dirt pad', d: 'The dropship carries 2 squads.' },
    { n: 'Steel pad', c: 45000, d: 'The dropship carries 3 squads.' },
    { n: 'Double pad', c: 90000, cmd: 2, d: 'A second dropship. Carries 4 squads.' }] },
  mine: { name: 'Base mine', at: [-300, -145], size: [150, 120], plot: 1, lv: [
    { n: 'Seep', d: 'Crude seeps out of the ground in the east bay. Room for a rig.' },
    { n: 'Shallow rig', c: 40000, d: '+40 bbl crude a night.' },
    { n: 'Deep rig', c: 75000, cmd: 2, d: 'A second derrick. +80 bbl crude a night.' },
    { n: 'Kythite mine', c: 120000, cmd: 3, d: 'Drive an adit into the west end of the mountain, onto a kythite vein: a gallery, a stope and a tipple in the west yard. +14 t kythite a night on top of the rigs.' }] },
  comms: { name: 'Comms', at: [-130, 40], size: [90, 70], plot: 1, cave: true, lv: [
    { n: 'Bare cliff', d: 'Room for a mast on the cliff top.' },
    { n: 'Radio mast', c: 35000, d: 'A survey drone scouts every objective before you land.' },
    { n: 'Radar', c: 70000, cmd: 2, d: 'One extra day of warning before every attack.' }] },
  med: { name: 'Med bay', at: [-130, -280], size: [110, 80], plot: 2, lv: [
    { n: 'Empty plot', d: 'Room for a med tent.' },
    { n: 'Med tent', c: 50000, cmd: 2, d: 'Half the fallen pull through. Death benefits halved.' },
    { n: 'Med bay', c: 80000, cmd: 2, d: 'Field medics in every squad. Wounded patch up when out of contact.' }] },
  defense: { name: 'Turrets', at: [150, -330], size: [90, 70], plot: 1, lv: [
    { n: 'No turrets', d: 'The main base has no guns of its own.' },
    { n: 'Two turrets', c: 40000, d: 'Two autoturrets covering the bay.' },
    { n: 'Four turrets', c: 70000, cmd: 2, d: 'Four turrets and a sandbag line.' },
    { n: 'Six turrets', c: 100000, cmd: 3, d: 'Six turrets and floodlights.' },
    { n: 'Eight turrets', c: 130000, cmd: 4, d: 'Eight turrets covering every approach.' }] },
  refinery: { name: 'Ore refinery', at: [520, -250], size: [170, 140], plot: 4, lv: [
    { n: 'Empty plot', d: 'Room for a refinery.' },
    { n: 'Ore refinery', c: 150000, cmd: 4, d: 'Smelts kythite and black sand before sale. They fetch 25% more.' },
    { n: 'Twin stacks', c: 140000, cmd: 5, d: 'Kythite and black sand fetch 50% more.' }] },
  depot: { name: 'Supply depot', at: [-480, -220], size: [160, 120], plot: 4, lv: [
    { n: 'Empty plot', d: 'Room for a depot.' },
    { n: 'Supply depot', c: 90000, cmd: 4, d: 'Ammunition costs half. Old Mule carries 50 extra rounds.' }] },
  quarters: { name: 'Crew quarters', at: [-580, -470], size: [220, 200], plot: 5, lv: [
    { n: 'Empty plot', d: 'Room for proper housing.' },
    { n: 'Crew quarters', c: 120000, cmd: 5, d: 'Room for a sixth field squad. Wages drop by a third.' }] },
  armory: { name: 'Armory', at: [-600, 95], size: [160, 160], plot: 3, cave: true, lv: [
    { n: 'Sealed gallery', d: 'A rubble-choked gallery behind the barracks cave.' },
    { n: 'Magazine', c: 60000, cmd: 3, d: 'Dig out the west gallery for shells and rockets. Old Mule carries 50 extra rounds and every squad one extra grenade.' },
    { n: 'Armory', c: 95000, cmd: 3, d: 'Gun racks, a gunsmith and a firing tunnel cut down into the rock. Rifles, shotguns and marksman rifles hit 15% harder.' }] },
  power: { name: 'Power plant', at: [640, 90], size: [170, 170], plot: 4, cave: true, lv: [
    { n: 'Hot rock', d: 'Warm air seeps out of a crack east of the hangar.' },
    { n: 'Generator hall', c: 80000, cmd: 4, d: 'A cavern cut east of the hangar for diesel generators. Every turret we own, here and at the sites, fires 20% faster.' },
    { n: 'Geothermal tap', c: 140000, cmd: 4, m: { ore: 20 }, d: 'A shaft down to the hot rock below the generators. Turrets fire 40% faster and reach further.' }] },
  training: { name: 'Training ground', at: [-270, -520], core: [-148, -548], size: [280, 150], plot: 4, lv: [
    { n: 'Empty plot', d: 'Flat ground by the north wall.' },
    { n: 'Firing range', c: 50000, cmd: 4, d: 'Lanes, targets and a range hut in the north yard. Contractors aim 15% tighter.' },
    { n: 'Training ground', c: 80000, cmd: 4, d: 'An assault course and a drill square beside the range. New squads hire for a third less.' }] },
  garage: { name: 'Hangar', at: [575, -480], core: [575, -553], size: [200, 190], plot: 3, lv: [
    { n: 'Empty plot', d: 'Flat ground east of the air wing.' },
    { n: 'Hangar', c: 160000, cmd: 3, d: 'A covered hangar outside the mountain, east of the air wing. Two vehicle bays along the back wall and a side room for Ponies. Needed before we can buy a vehicle or a Pony.' }] },
  // V20: the Mech hangar in the cave has deck room for two walkers. A third means Old Mule moves out to its own shed.
  wyard: { name: 'Walker depot', at: [570, -626], core: [638, -626], size: [210, 88], plot: 4, lv: [
    { n: 'Empty plot', d: 'Flat ground in the north yard, between the wall and the air wing.' },
    { n: 'Walker depot', c: 150000, cmd: 4, m: { ore: 20 }, d: 'A steel walker shed with a gantry crane, out in the north yard. Old Mule moves out here and the Mech hangar has deck room for a third walker. Needed before we can buy the Hussard.' }] },
  airship: { name: 'Air wing', at: [330, -470], size: [300, 190], plot: 3, lv: [
    { n: 'North field', d: 'Needs the command tower to clear.' },
    { n: 'Air wing', c: 200000, cmd: 3, d: 'A hangar, two pads and the Albatross, a tiltrotor bomber. One bombing run per mission.' },
    { n: 'Second Albatross', c: 160000, cmd: 3, d: 'Two bombing runs per mission.' }] },
};
const bldAt = id => id === 'walls' ? [0, (wallBox() || { y0: 540 }).y0 - SPUR_B.y] : BLD[id].at;
const bldCore = id => BLD[id].core || BLD[id].at;
const BLD_ORDER = ['cmd', 'motor', 'walls', 'barracks', 'hangar', 'garage', 'wyard', 'pad', 'defense', 'mine', 'comms', 'med', 'airship', 'armory', 'power', 'training', 'refinery', 'depot', 'quarters'];
const hireCost = t => Math.round(t.cost * (B_('training') >= 2 ? 2 / 3 : 1) / 1000) * 1000;
function bldNext(id) {
  const b = BLD[id], cur = B_(id), nx = b.lv[cur + 1];
  if (!nx) return { max: true };
  const needCmd = Math.max(b.plot, nx.cmd || 1);
  return { lv: cur + 1, n: nx.n, d: nx.d, c: nx.c, m: nx.m, locked: !founded() ? 'Take the Spur first' : B_('cmd') < needCmd ? `Needs the ${BLD.cmd.lv[needCmd].n.toLowerCase()}` : '' };
}
const UPG = [
  { id: 'drums',   tab: 'mech',  name: 'Ammo drums',        desc: '+100 rounds per level for the walker guns (+50 cannon shells for the Hussard).', cost: [45000, 70000], req: [['hangar', 1], ['hangar', 2]] },
  { id: 'cooling', tab: 'mech',  name: 'Cooling jacket',    desc: 'The cannons build heat 25% slower per level.', cost: [35000, 60000], req: [['hangar', 1], ['hangar', 2]] },
  { id: 'plating', tab: 'mech',  name: 'Kythite plating',   desc: '+25% hull per level. Bolted on, not pretty.', cost: [50000, 80000], mats: [{ ore: 10 }, { ore: 16 }], req: [['hangar', 1], ['hangar', 2]] },
  { id: 'rack',    tab: 'mech',  name: 'Bigger rocket rack', desc: 'One extra rocket salvo per mission, or one extra cannon shell for the Jackrabbit.', cost: [55000], req: [['hangar', 1]] },
  { id: 'servos',  tab: 'mech',  name: 'Servo rebuild',     desc: 'Walks and turns 25% faster. No more servo faults.', cost: [70000], req: [['hangar', 2]] },
  { id: 'fcs',     tab: 'mech',  name: 'Starglass optics',  desc: 'A starglass fire-control lens. Cannon spread cut by a third.', cost: [60000], mats: [{ glass: 3 }], req: [['hangar', 2]] },
  { id: 'armor',   tab: 'train', name: 'Body armor',        desc: '+15 health per contractor per level.', cost: [40000, 65000], req: [['barracks', 1], ['barracks', 2]] },
  { id: 'nades',   tab: 'train', name: 'Grenade belts',     desc: '+1 grenade per squad per level.', cost: [20000, 30000], req: [['barracks', 1], ['barracks', 2]] },
  { id: 'optics',  tab: 'train', name: 'Rifle optics',      desc: 'Rifles reach further and group tighter.', cost: [45000], req: [['barracks', 2]] },
  { id: 'drills',  tab: 'train', name: 'Fire drills',       desc: 'Contractors aim and reload 25% faster.', cost: [55000], req: [['barracks', 3]] },
];
const reqOk = r => !r || B_(r[0]) >= r[1];
const reqText = r => `Needs the ${BLD[r[0]].lv[r[1]].n.toLowerCase()}`;
// base numbers per walker; the upgrades scale all three the same way. The Hussard's ammo is cannon shells, so its bonuses are smaller.
const MECH_BASE = {
  mule:       { hp: 450, ammo: 300, per: 100, heat: 2.6, speed: 22, turn: 1,    rockets: 2 },
  jackrabbit: { hp: 480, ammo: 300, per: 100, heat: 2.4, speed: 25, turn: 1.15, rockets: 3 },
  hussard:    { hp: 430, ammo: 160, per: 50,  heat: 5.6, speed: 33, turn: 1.5,  rockets: 2 },
};
const mechStats = model => {
  const b = MECH_BASE[model] || MECH_BASE.mule, sv = up('servos') ? 1.25 : 1;
  return { hp: b.hp * (1 + 0.25 * up('plating')), ammo: b.ammo + b.per * up('drums') + b.per / 2 * ((B_('depot') ? 1 : 0) + (B_('armory') ? 1 : 0)), heat: b.heat * (1 - 0.25 * up('cooling')),
    speed: b.speed * sv, turn: b.turn * sv, rockets: b.rockets + up('rack'), spread: up('fcs') ? 0.67 : 1 };
};
function buildWeapons() {
  const w = {
    rifle:   { range: 230, cd: [1.7, 2.5], dmg: 30, spread: 0.07, pellets: 1, speed: 950, len: 6, w: 1.3, snd: 'rifle',   noise: 300 },
    shotgun: { range: 115, cd: [2.4, 3.0], dmg: 10, spread: 0.22, pellets: 6, speed: 780, len: 4, w: 1.1, snd: 'shotgun', noise: 280 },
    marks:   { range: 300, cd: [3.2, 4.2], dmg: 48, spread: 0.03, pellets: 1, speed: 1150, len: 7, w: 1.3, snd: 'rifle',  noise: 340 },
    mg:      { range: 260, rate: 0.11,      dmg: 16, spread: 0.09, pellets: 1, speed: 850, len: 8, w: 1.9, snd: 'mg',      noise: 430 },
    pony:    { range: 215, rate: 0.24,      dmg: 12, spread: 0.06, pellets: 1, speed: 950, len: 7, w: 1.5, snd: 'mg', noise: 360 },
    apc:     { range: 250, rate: 0.15,      dmg: 13, spread: 0.05, pellets: 1, speed: 950, len: 8, w: 1.6, snd: 'mg', noise: 420 },
    vmg:     { range: 220, rate: 0.3,       dmg: 10, spread: 0.06, pellets: 1, speed: 950, len: 6, w: 1.4, snd: 'mg', noise: 360 },
    vcan:    { range: 380, rate: 3.2,       dmg: 165, spread: 0, pellets: 0, speed: 1000, len: 0, w: 0, snd: 'boom', noise: 640 },
    turret:  { range: 230, rate: 0.55,      dmg: 14, spread: 0.06, pellets: 1, speed: 900, len: 6, w: 1.4, snd: 'turret',  noise: 380 },
    // the Hussard's arm cannons (V20): one shell from each arm in turn, each bursting where it stops (radius, damage)
    hcan:    { range: 290, rate: 0.38,      dmg: 38, spread: 0.05, pellets: 1, speed: 880, len: 12, w: 2.8, snd: 'acan',    noise: 520, boom: [16, 18] },
    // allied troopers' carbines and their squad gunners (V20): a little weaker than ours, and none of our upgrades apply
    ally:    { range: 215, cd: [1.9, 2.8], dmg: 24, spread: 0.08, pellets: 1, speed: 950, len: 6, w: 1.3, snd: 'rifle',   noise: 300 },
    allymg:  { range: 225, cd: [0.5, 0.75], dmg: 11, spread: 0.1, pellets: 1, speed: 900, len: 6, w: 1.4, snd: 'mg',      noise: 380 },
    // V21: Marren squad's scavenged Jackal autorifles: shorter, faster, wilder than ours
    jrifle:  { range: 205, cd: [1.0, 1.5], dmg: 19, spread: 0.1, pellets: 1, speed: 920, len: 6, w: 1.4, snd: 'rifle',   noise: 330 },
  };
  if (up('optics')) { w.rifle.range += 40; w.rifle.spread *= 0.75; w.marks.spread *= 0.8; }
  if (up('drills')) for (const k of ['rifle', 'shotgun', 'marks', 'jrifle']) w[k].cd = w[k].cd.map(v => v * 0.8);
  if (B_('armory') >= 2) for (const k of ['rifle', 'shotgun', 'marks', 'jrifle']) w[k].dmg = Math.round(w[k].dmg * 1.15);
  if (B_('training')) for (const k of ['rifle', 'shotgun', 'marks', 'jrifle']) w[k].spread *= 0.85;
  if (B_('power')) { w.turret.rate *= [1, 0.8, 0.6][B_('power')]; if (B_('power') >= 2) w.turret.range += 40; }
  w.mg.spread *= mechStats().spread; w.hcan.spread *= mechStats().spread;
  return w;
}
const upkeep = () => Math.round((SAVE.squads.length * 3000 + SAVE.garrison.length * 2000) * (B_('quarters') ? 2 / 3 : 1)) + 2000;
const siteDefense = st => (st.turrets || 0) + (st.sandbags || 0) + (st.floods || 0) + 2 * (st.fence || 0);
const baseDeter = () => clamp(1 - 0.25 * B_('walls') - 0.05 * B_('defense'), 0.12, 1);
const baseThreatText = () => { const d = baseDeter(); return d > 0.85 ? 'High' : d > 0.6 ? 'Moderate' : d > 0.3 ? 'Low' : 'They would be mad to try'; };
const freshSite = () => ({ status: 'owned', drill: 1, turrets: 0, sandbags: 0, floods: 0, fence: 0 });
const garrisonNames = () => joinList(SAVE.garrison.map(g => poolOf(g.key).name));
function siteLoss(id, fought, foe) {
  const s = siteDef(id), st = SAVE.sites[id];
  if (foe === 'jackals') { st.status = 'damaged'; if (st.turrets) st.turrets--; st.sandbags = 0; return { t: `Jackals hit ${s.name}, carried off everything they could lift and wrecked the ${INST[s.inst].struct}. It is down until we pay for repairs.`, k: 'bad' }; }
  const p = clamp(0.55 - 0.1 * siteDefense(st) + (fought ? 0.15 : 0) + (st.status === 'damaged' ? 0.3 : 0), 0.12, 0.9);
  if (Math.random() < p) { Object.assign(st, { status: 'overrun', drill: 1, turrets: 0, sandbags: 0, floods: 0, fence: 0 }); return { t: `${s.name} was overrun. The Oskai hold it now and every upgrade there is gone.`, k: 'bad' }; }
  st.status = 'damaged'; if (st.turrets) st.turrets--;
  return { t: `${s.name} was hit and the Oskai left. The ${INST[s.inst].struct} is down until we pay for repairs.`, k: 'bad' };
}
function baseLoss(fought, foe) {
  if (B_('defense') > 0) SAVE.base.defense--;
  if (foe === 'jackals') { const st = SAVE.stock, took = Math.min(st.crude, 60); st.crude -= took; return { t: `${fought ? 'The Jackals broke into Scrapline Main' : 'The Jackals hit Scrapline Main while the field squads were away'} and drove off with ${took} bbl of crude. We lost a turret level${fought ? '' : ` and repairs cost ${SAVE.garrison.length ? '30,000' : '50,000'} cr`}.`, k: 'bad' }; }
  if (!fought) return { t: SAVE.garrison.length ? `A war band hit Scrapline Main while the field squads were away. ${garrisonNames()} held the caves, but the bay took a beating. Repairs cost 30,000 cr and we lost a turret level.` : 'A war band hit Scrapline Main while nobody was home. Repairs cost 50,000 cr and we lost a turret level.', k: 'bad' };
  return { t: 'Scrapline Main took a beating. We lost a turret level.', k: 'bad' };
}
function refreshOffers() {
  SAVE.contracts = SAVE.contracts.filter(c => c.kind === 'defend' || c.kind === 'base');
  for (const s of SITES) { const st = SAVE.sites[s.id]; if (st.status === 'unclaimed') SAVE.contracts.push({ id: nid(), kind: 'raid', site: s.id }); if (st.status === 'overrun') SAVE.contracts.push({ id: nid(), kind: 'retake', site: s.id }); }
  const owned = SITES.filter(s => SAVE.sites[s.id].status === 'owned');
  if (Math.random() < 0.75) { const src = owned.length && Math.random() < 0.7 ? pick(owned) : null; SAVE.contracts.push({ id: nid(), kind: 'escort', site: src ? src.id : null, pay: src ? 40000 + Math.round(siteOutN(src, SAVE.sites[src.id]) * RES[src.res].base * 2 / 1000) * 1000 : 110000, foe: Math.random() < (SAVE.unlimited ? 0.5 : SAVE.day >= 3 ? 0.35 : 0) ? 'jackals' : null }); }
  // the Jackals: a camp to burn out most days, and Rook's walker until it is scrap
  if (SAVE.unlimited || (SAVE.day >= 3 && Math.random() < 0.45)) SAVE.contracts.push({ id: nid(), kind: 'jackals', pay: 90000 + Math.min(60000, SAVE.day * 4000), cargo: pick(JACKAL_CARGO) });
  if (!SAVE.rook && (SAVE.unlimited || SAVE.day >= 5)) SAVE.contracts.push({ id: nid(), kind: 'hopper' });
  if (Math.random() < 0.4) { const r = Math.random(); SAVE.contracts.push({ id: nid(), kind: 'mayday', variant: r < 0.4 ? 'ours' : r < 0.7 ? 'civ' : 'colony' }); }
  // V11 operations: smaller jobs most days, two big assaults later in the campaign
  const U = SAVE.unlimited, F = SAVE.flags || (SAVE.flags = {}), add = (k, o) => SAVE.contracts.push({ id: nid(), kind: k, ...(o || {}) });
  if (U || (SAVE.day >= 4 && Math.random() < 0.35)) add('convoy', { pay: 110000 + Math.min(50000, SAVE.day * 3000), cargo: pick(JACKAL_CARGO) });
  if (U || (SAVE.day >= 5 && Math.random() < 0.3)) add('prison');
  if (U || (SAVE.day >= 6 && Math.random() < 0.3)) add('depot');
  if (U || (SAVE.day >= 3 && Math.random() < 0.35)) add('hunt');
  if (U || (SAVE.day >= 4 && Math.random() < 0.35)) add('survey');
  if (U || (SAVE.day >= 5 && Math.random() < 0.3)) add('relief');
  if (!F.great && (U || SAVE.day >= 8)) add('great');
  if (!F.rustgate && (U || (SAVE.day >= 8 && SAVE.rook))) add('jfort');
  if (!F.bulwark && !F.rustgate && (U || (SAVE.day >= 6 && SAVE.rook))) add('bulwark');
  // V19: the other clients. The Colonial Authority pays little but steadily, the Research Division pays well and asks
  // for things nobody else would, and the Black Market pays in cash through a fence and never says where it came from.
  if (U || (SAVE.day >= 3 && Math.random() < 0.35)) add('homestead', { pay: 70000 + Math.min(40000, SAVE.day * 2500), place: pick(HOMESTEADS) });
  if (U || (SAVE.day >= 4 && Math.random() < 0.3)) add('cull');
  if (U || (SAVE.day >= 6 && Math.random() < 0.25)) add('captives');
  if (!F.tusk && (U || (SAVE.day >= 5 && Math.random() < 0.3))) add('trophy', newFence());
  if (U || (SAVE.day >= 4 && Math.random() < 0.3)) add('relics', newFence());
  if (U || (SAVE.day >= 5 && Math.random() < 0.3)) add('heist', newFence());
  // V20: contract kinds defined in their own part files register an offer rule here
  for (const f of OFFERS) f(add, U, F);
  trimBoard();
}
// ---------- V27: the contract board grows with the company ----------
// Threats (a site or the base about to be hit, a site to win back) always go up. Everything else competes for a few
// slots: two at first, one more for every command post level and every two more sites held. Each kind of job also
// waits until the company is big enough for it: [command post level, sites held, day].
const KIND_REQ = {
  escort: [1, 0, 1], mayday: [1, 0, 1], hunt: [1, 0, 3], homestead: [1, 0, 3],
  jackals: [2, 0, 3], convoy: [2, 0, 4], survey: [2, 0, 4], cull: [2, 0, 4], relics: [2, 0, 4], castaways: [2, 0, 4], wagons: [2, 0, 4],
  relief: [2, 0, 5], trophy: [2, 2, 5], hopper: [2, 2, 5],
  prison: [3, 2, 5], heist: [3, 2, 5], outpost: [3, 2, 5], depot: [3, 3, 6], captives: [3, 3, 6], column: [3, 3, 6], sanctum: [3, 3, 6], bulwark: [3, 3, 6], pass: [3, 3, 7],
  great: [4, 4, 8], jfort: [4, 4, 8], warhold: [4, 5, 8],
};
const STORY_KIND = { hopper: 1, trophy: 1, bulwark: 1, great: 1, jfort: 1, warhold: 1 };
const THREAT_KIND = { defend: 1, base: 1, retake: 1, landfall: 1 };
const sitesHeld = () => SITES.filter(s => SAVE.sites[s.id] && (SAVE.sites[s.id].status === 'owned' || SAVE.sites[s.id].status === 'damaged')).length;
const boardCap = () => clamp(2 + (B_('cmd') - 1) + Math.floor((sitesHeld() - 1) / 2), 2, 8);
function kindOpen(c) {
  const held = sitesHeld();
  if (c.kind === 'raid') { const s = siteDef(c.site); return !!s && B_('cmd') >= s.req && held >= s.tier - 1 && (s.id !== 'oc' || held >= 4); }
  const r = KIND_REQ[c.kind] || [2, 0, 3];
  return B_('cmd') >= r[0] && held >= r[1] && SAVE.day >= r[2];
}
function trimBoard() {
  if (SAVE.unlimited) return;   // automated test pages only
  const keep = SAVE.contracts.filter(c => THREAT_KIND[c.kind]), offers = shuffle(SAVE.contracts.filter(c => !THREAT_KIND[c.kind] && kindOpen(c)));
  const cap = boardCap(), out = [], raids = B_('cmd') >= 3 ? 2 : 1;
  // the big one-off jobs (bounties, assaults): one at a time, two once the command post is a tower
  for (const c of offers.filter(c => STORY_KIND[c.kind]).sort((a, b) => KIND_REQ[a.kind][2] - KIND_REQ[b.kind][2]).slice(0, B_('cmd') >= 4 ? 2 : 1)) if (cap >= 3 && out.length < cap - 2) out.push(c);
  // claims: the near ones (tiers 1 and 2) before the far ones, in no fixed order
  for (const c of offers.filter(c => c.kind === 'raid').sort((a, b) => Math.max(2, siteDef(a.site).tier) - Math.max(2, siteDef(b.site).tier)).slice(0, raids)) if (out.length < cap - 1) out.push(c);
  for (const c of offers) if (out.length < cap && !out.includes(c) && c.kind !== 'raid' && !STORY_KIND[c.kind]) out.push(c);
  for (const c of offers) if (out.length < cap && !out.includes(c) && c.kind === 'raid') out.push(c);
  if (!out.some(c => c.kind !== 'raid')) { const e = offers.find(c => c.kind === 'escort') || { id: nid(), kind: 'escort', site: null, pay: 110000, foe: null }; if (out.length >= cap) out.pop(); out.push(e); }
  SAVE.contracts = [...keep, ...out];
}
function seedLandfall() { SAVE.contracts = [{ id: nid(), kind: 'landfall', step: SAVE.stage }]; writeSave(); }
function seedContracts() {
  SAVE.contracts = [{ id: nid(), kind: 'defend', site: 's7', deadline: 2 }];
  refreshOffers();
  if (!SAVE.contracts.some(c => c.kind === 'escort')) SAVE.contracts.push({ id: nid(), kind: 'escort', site: 's7', pay: 76000 });
  writeSave();
}
function advanceDay() {
  const rep = { from: SAVE.day, lines: [], events: SAVE.pending || [], yard: [], moves: [], mods: {} };
  SAVE.pending = [];
  if (SAVE.dayEvent) resolveDayEvent(null);   // yesterday's choice nobody made: the default stands
  SAVE.day++;
  finishBuilding(rep);
  for (const c of [...SAVE.contracts]) if ((c.kind === 'defend' || c.kind === 'base') && c.deadline < SAVE.day) { SAVE.contracts = SAVE.contracts.filter(x => x !== c); if (c.kind === 'base') { rep.events.push(baseLoss(false, c.foe)); rep.lines.push(['Base repairs', SAVE.garrison.length ? -30000 : -50000]); } else rep.events.push(siteLoss(c.site, false, c.foe)); }
  marketStep();
  rollDayEvent(rep);
  for (const o of nightlyOutput()) { const k0 = rep.mods[o.label] ?? (o.label.startsWith('Base') ? rep.mods.base : undefined) ?? 1, ck = campK(o.label), k = k0 * ck, n = Math.round(o.n * k); if (!n) continue; SAVE.stock[o.res] += n; rep.yard.push([o.label + (ck < 1 ? ' (short-handed)' : k0 < 1 ? ' (half)' : ''), o.res, n]); }
  for (const r of RES_ORDER) { const mk = SAVE.market, ch = mk.f[r] / mk.prev[r] - 1; if (Math.abs(ch) >= 0.08 && (SAVE.stock[r] > 0 || rep.yard.some(y => y[1] === r))) rep.moves.push({ t: `${RES[r].name} ${ch > 0 ? 'up' : 'down'} ${Math.round(Math.abs(ch) * 100)}% to ${money(priceOf(r))}/${RES[r].unit}.`, k: ch > 0 ? 'good' : 'warn' }); }
  if (SAVE.market.order) { const o = SAVE.market.order; rep.moves.push({ t: `Kestrel wants ${qty(o.res, o.qty)} today at ${money(o.price)}/${RES[o.res].unit}.`, k: 'good' }); }
  rep.lines.push(['Wages and upkeep', -upkeep()]);
  const warn = B_('comms') >= 2 ? 1 : 0;
  for (const s of SITES) {
    const st = SAVE.sites[s.id];
    if (st.status !== 'owned' && st.status !== 'damaged') continue;
    if (SAVE.contracts.some(c => c.kind === 'defend' && c.site === s.id)) continue;
    const F = SAVE.flags || {}, jkP = (F.rustgate ? 0.15 : 0.35) * (SAVE.day < (F.fuelOut || 0) ? 0.4 : 1);
    const p = Math.min(0.42, 0.16 + 0.012 * SAVE.day) * (st.fence ? 0.8 : 1) * (s.id === 'tr' ? 1.35 : 1) * (F.great ? 0.7 : 1) * (F.warhold ? 0.5 : 1);   // V20: after the war-hold falls, half as many attacks
    if (Math.random() < p) { const jk = s.id !== 'tr' && SAVE.day >= 4 && Math.random() < jkP; SAVE.contracts.push({ id: nid(), kind: 'defend', site: s.id, deadline: SAVE.day + 1 + warn, foe: jk ? 'jackals' : null }); rep.events.push({ t: jk ? `Jackal trucks spotted on the road to ${s.name}. Outlaws are coming to strip the ${INST[s.inst].struct}.` : s.id === 'tr' ? 'Drums from every valley around Thornback Rise. They want their starglass back.' : `Scouts report Oskai massing near ${s.name}.`, k: 'warn' }); }
  }
  if (B_('cmd') >= 2 && SAVE.day >= 6 && !SAVE.contracts.some(c => c.kind === 'base')) {
    const F = SAVE.flags || {}, jk = !F.rustgate && SAVE.day >= 7 && SAVE.day >= (F.fuelOut || 0) && Math.random() < 0.4;
    const p = (0.08 + 0.008 * SAVE.day) * baseDeter() * (jk ? 1 : (F.great ? 0.6 : 1) * (F.warhold ? 0.5 : 1));
    if (Math.random() < p) { SAVE.contracts.push({ id: nid(), kind: 'base', deadline: SAVE.day + 1 + warn, foe: jk ? 'jackals' : null }); rep.events.push({ t: jk ? 'Jackal trucks and two Rook walkers were seen on the logging road. Vasko is coming for Scrapline Main.' : B_('walls') >= 2 ? 'Drums all night. A huge war band is gathering, and they are coming for the walls anyway.' : 'Drums all night. A war band is coming for Scrapline Main itself.', k: 'bad' }); }
  }
  refreshOffers();
  rep.net = rep.lines.reduce((a, l) => a + l[1], 0);
  SAVE.credits += rep.net;
  SAVE.report = rep; writeSave();
  return rep;
}
// ---------- V23: building takes the night ----------
// Paying for a building or an upgrade queues it; the crews work through the night and it is finished at the next
// morning report. Any number of jobs can go up at once, but a building can't be ordered again until it is done, and
// a queued level counts for nothing (prerequisites, bonuses, the base map) until the morning.
const bldQueued = id => (SAVE.building || []).find(q => q.id === id);
function queueBuild(id) {
  const nx = bldNext(id); if (nx.max || nx.locked || bldQueued(id) || !payFor(nx.c, nx.m)) return 0;
  (SAVE.building = SAVE.building || []).push({ id, lv: nx.lv, day: SAVE.day }); writeSave();
  return nx.lv;
}
function finishBuilding(rep) {
  const done = SAVE.building || []; if (!done.length) return;
  for (const q of done) SAVE.base[q.id] = Math.max(B_(q.id), q.lv);
  rep.events.push({ t: `Finished overnight: ${joinList(done.map(q => BLD[q.id].lv[q.lv].n))}.`, k: 'good' });
  SAVE.building = [];
}
// ---------- V23: morning events ----------
// Most mornings something small happens at the base. One event at most; some need a choice, and every choice has a
// default that stands if the board is opened without choosing (or the game is closed). Credits from an event that
// lands on its own go through the overnight ledger; credits from a choice move when the button is pressed.
const isSick = key => (!!SAVE.sick && SAVE.sick.key === key && SAVE.sick.day === SAVE.day) || outToday(key);   // V29: or out with a detachment today (p29_defend.js)
const benefit = n => Math.round(n * 12000 * (B_('med') ? 0.5 : 1));
const fieldName = s => poolOf(s.key).name;
const DAY_EVENTS = [
  { id: 'chute', title: 'Supply chute', w: 3, ok: () => true,
    run(rep) { if (Math.random() < 0.5) { const n = pick([10, 15, 20]); SAVE.stock.ore += n; return { t: `A Kestrel supply chute came down in the bay instead of at the rig. Inside: ${qty('ore', n)} of plate. Nobody has called to ask for it.`, k: 'good' }; }
      const v = pick([15000, 20000, 25000]); rep.lines.push(['Supply chute, sold on', v]); return { t: `A Colonial supply chute drifted over the wall and landed on the pad. Tinned food, boots and a crate of radio parts. Kestrel bought the lot for ${money(v)}.`, k: 'good' }; } },
  { id: 'power', title: 'Power cut', w: 3, ok: () => B_('mine') >= 1,
    run(rep) { rep.mods.base = 0.5; return { t: 'The generators tripped at midnight and nobody noticed until four. The base rigs stood idle half the night.', k: 'warn' }; } },
  { id: 'fever', title: 'Jungle fever', w: 3, ok: () => SAVE.squads.length >= 2 && B_('med') < 2,
    run() { const s = pick(SAVE.squads); SAVE.sick = { key: s.key, day: SAVE.day }; return { t: `${fieldName(s)} came down with jungle fever. They are on their cots today and cannot fly.${B_('med') ? ' The med tent says tomorrow.' : ' Without a med tent it is a long day for them.'}`, k: 'warn' }; } },
  { id: 'trader', title: 'Trader at the gate', w: 4, ok: () => true,
    run() {
      const have = RES_ORDER.filter(r => SAVE.stock[r] >= (r === 'glass' ? 2 : 10));
      if (have.length && Math.random() < 0.65) {
        const r = pick(have), n = Math.min(SAVE.stock[r], r === 'glass' ? 4 : r === 'crude' ? 80 : 25), p = Math.round(priceOf(r) * 1.25 / RES[r].step) * RES[r].step;
        return { t: `A Colonial trader with a flatbed is at the gate. He will take ${qty(r, n)} at ${money(p)}/${RES[r].unit}, a quarter over Kestrel's price, cash now.`, k: 'good', data: { r, n, p, sell: true },
          opts: [{ id: 'deal', label: `Sell ${qty(r, n)}`, note: `+${money(n * p)}` }, { id: 'pass', label: 'Send him on', note: 'Keep it for Kestrel' }], def: 'pass' };
      }
      const n = 20, p = Math.round(priceOf('ore') * 0.85 / RES.ore.step) * RES.ore.step;
      return { t: `A Colonial trader with a flatbed is at the gate. He has ${qty('ore', n)} of plate off a wrecked hauler and wants ${money(p)}/t for it, well under Kestrel's price.`, k: 'good', data: { r: 'ore', n, p, sell: false },
        opts: [{ id: 'deal', label: `Buy ${qty('ore', n)}`, note: `−${money(n * p)}` }, { id: 'pass', label: 'Send him on', note: 'Not today' }], def: 'pass' };
    },
    pick(o, d) {
      if (o !== 'deal') return { t: 'He shrugged and drove off toward the homesteads.', k: '' };
      if (d.sell) { const n = Math.min(d.n, SAVE.stock[d.r]); SAVE.stock[d.r] -= n; SAVE.credits += n * d.p; return { t: `Sold ${qty(d.r, n)} for ${money(n * d.p)}. He counted it twice.`, k: 'good' }; }
      if (!pay(d.n * d.p)) return { t: 'We could not cover it. He drove off.', k: 'warn' };
      SAVE.stock.ore += d.n; return { t: `${qty('ore', d.n)} unloaded in the yard. Some of it still has hauler paint on it.`, k: 'good' };
    } },
  { id: 'patrol', title: 'Lost patrol', w: 2, ok: () => SAVE.garrison.length >= 1 && SAVE.squads.length >= 1,
    run() { const g = pick(SAVE.garrison), s = SAVE.squads.find(x => !isSick(x.key)) || SAVE.squads[0];
      return { t: `Two of ${poolOf(g.key).name} went down the ridge trail at dusk to check the wire and have not come back. The radio is quiet.`, k: 'warn', data: { s: s.key },
        opts: [{ id: 'search', label: `Send ${fieldName(s)} to look`, note: 'They miss today\'s work' }, { id: 'write', label: 'Write them off', note: `Death benefits −${money(benefit(2))}` }], def: 'write' }; },
    pick(o, d) {
      if (o === 'search') { SAVE.sick = { key: d.s, day: SAVE.day }; const nm = poolOf(d.s).name;
        if (Math.random() < 0.65) { SAVE.stock.crude += 40; return { t: `${nm} found them in a gully with a twisted ankle and a Jackal cache: 40 bbl of crude in jerry cans. Everyone is home by noon. ${nm} sleeps the rest of the day.`, k: 'good' }; }
        SAVE.credits -= benefit(2); return { t: `${nm} found them at the bottom of a ravine. Death benefits ${money(-benefit(2))}. ${nm} is off duty today.`, k: 'bad' }; }
      SAVE.credits -= benefit(2); return { t: `Written off. Death benefits ${money(-benefit(2))}. Replacements fly in with the next supply run.`, k: 'bad' };
    } },
  { id: 'inspect', title: 'Inspection', w: 2, ok: () => SAVE.day >= 4,
    run(rep) { if (B_('walls') || B_('med')) { const v = 12000; rep.lines.push(['Colonial security stipend', v]); return { t: `A Colonial Authority inspector walked the base with a clipboard and found it "adequately secured". The Authority pays a stipend for that: ${money(v)}.`, k: 'good' }; }
      const v = 10000; rep.lines.push(['Colonial inspection fine', -v]); return { t: 'A Colonial Authority inspector walked the base with a clipboard. No wall and no medical facility on file. Fined, and he wants it in writing that we will fix it.', k: 'bad' }; } },
  { id: 'thorn', title: 'Thornback in the wire', w: 2, ok: () => B_('cmd') >= 2 && B_('defense') >= 1,
    run(rep) { const v = 8000; rep.lines.push(['Thornback hide', v]); return { t: 'A young Thornback got tangled in the wire on the north side at three in the morning. The turret crew settled it. Kestrel\'s tannery pays for the hide.', k: 'good' }; } },
  { id: 'storm', title: 'Storm', w: 2, ok: () => true,
    run(rep) { const owned = SITES.filter(s => SAVE.sites[s.id].status === 'owned'), v = pick([8000, 12000, 15000]); rep.lines.push(['Storm repairs', -v]);
      if (owned.length) { const s = pick(owned); rep.mods[s.name] = 0.5; return { t: `A storm came over the Spur. Tents flattened, the pad under water, and ${s.name} shut down for half the night.`, k: 'warn' }; }
      return { t: 'A storm came over the Spur. Tents flattened and the pad under water.', k: 'warn' }; } },
  { id: 'deserter', title: 'Deserter', w: 2, ok: () => SAVE.day >= 4 && !(SAVE.flags || {}).rustgate,
    run() { return { t: 'A Jackal walked up to the gate with his hands up. He says he is done with Vasko, and that he knows where the crew keeps its fuel.', k: '',
      opts: [{ id: 'pay', label: 'Pay him for it', note: `−${money(15000)}, fewer Jackal raids for three days` }, { id: 'hand', label: 'Hand him to the Authority', note: `+${money(10000)} bounty` }], def: 'hand' }; },
    pick(o) {
      if (o === 'pay') { if (!pay(15000)) return { t: 'We could not pay. The Authority took him.', k: 'warn' }; const F = SAVE.flags || (SAVE.flags = {}); F.fuelOut = Math.max(F.fuelOut || 0, SAVE.day + 3); return { t: 'He drew the map from memory. Kestrel sent a crew to burn the fuel. The Jackals will be short for a few days.', k: 'good' }; }
      SAVE.credits += 10000; return { t: `The Authority collected him at noon and paid the bounty: ${money(10000)}.`, k: 'good' };
    } },
  { id: 'volunteers', title: 'Volunteers', w: 1, ok: () => SAVE.squads.length < squadCap() && !!SQUAD_POOL.find(p => !p.special && !SAVE.squads.some(s => s.key === p.key) && !SAVE.garrison.some(s => s.key === p.key)),
    run() { const nk = SQUAD_POOL.find(p => !p.special && !SAVE.squads.some(s => s.key === p.key) && !SAVE.garrison.some(s => s.key === p.key)), c = Math.round(hireCost(TYPES.rifle) / 2 / 1000) * 1000;
      return { t: `Four riflemen from a Kestrel camp that shut down are at the gate, led by ${nk.lead}. They will sign for half the usual fee if they can start today.`, k: 'good', data: { c },
        opts: [{ id: 'sign', label: `Sign them as ${nk.name}`, note: `−${money(c)}` }, { id: 'pass', label: 'Not now', note: 'They will try the Authority' }], def: 'pass' }; },
    pick(o, d) {
      const nk = SQUAD_POOL.find(p => !p.special && !SAVE.squads.some(s => s.key === p.key) && !SAVE.garrison.some(s => s.key === p.key));
      if (o !== 'sign' || !nk || SAVE.squads.length >= squadCap()) return { t: 'They walked down the road toward the Colonial camp.', k: '' };
      if (!pay(d.c)) return { t: 'We could not cover the fee. They walked on.', k: 'warn' };
      SAVE.squads.push({ key: nk.key, type: 'rifle' }); return { t: `${nk.name} is on the roster, ${nk.lead} leading. They found their own cots.`, k: 'good' };
    } },
  { id: 'thief', title: 'Thief in the yard', w: 2, ok: () => SAVE.stock.crude >= 30 && B_('walls') < 2,
    run() { const n = Math.min(SAVE.stock.crude, 30); SAVE.stock.crude -= n; return { t: `Somebody cut the wire by the yard last night. ${n} bbl of crude are gone, and so are the bolt cutters.`, k: 'bad' }; } },
  { id: 'spike', title: 'Price spike', w: 2, ok: () => RES_ORDER.some(r => SAVE.stock[r] > 0),
    run() { const r = pick(RES_ORDER.filter(x => SAVE.stock[x] > 0)), mk = SAVE.market; mk.f[r] = clamp(mk.f[r] * 1.25, 0.6, 1.8); return { t: `Kestrel's buyer called before breakfast: a smelter on the coast is short. ${RES[r].name} is up a quarter today, ${money(priceOf(r))}/${RES[r].unit}.`, k: 'good' }; } },
  { id: 'gift', title: 'A crate at the gate', w: 1, ok: () => SAVE.day >= 6,
    run() { const f = pick(FENCES); SAVE.stock.glass += 2; return { t: `A crate was left at the gate before dawn with a card from ${f.name}: "For your discretion." Inside: 2 kg of starglass, wrapped in a Kestrel uniform.`, k: 'good' }; } },
];
function rollDayEvent(rep) {
  const F = SAVE.flags || (SAVE.flags = {}), forced = F.forceEv; delete F.forceEv;
  if (!founded() || (!forced && (SAVE.day < 3 || Math.random() > 0.55))) return;
  const pool = DAY_EVENTS.filter(e => forced ? e.id === forced : e.ok()); if (!pool.length) return;
  let w = pool.reduce((a, e) => a + e.w, 0) * Math.random(), ev = pool[0];
  for (const e of pool) { w -= e.w; if (w <= 0) { ev = e; break; } }
  const r = ev.run(rep);
  rep.dev = { id: ev.id, title: ev.title, t: r.t, k: r.k, opts: r.opts || null };
  if (r.opts) SAVE.dayEvent = { id: ev.id, data: r.data || {}, def: r.def };
}
// a choice from the morning report (or null: the default, when nobody chose)
function resolveDayEvent(opt) {
  const p = SAVE.dayEvent; if (!p) return null;
  const ev = DAY_EVENTS.find(e => e.id === p.id); SAVE.dayEvent = null;
  const res = ev && ev.pick ? ev.pick(opt || p.def, p.data) : null;
  if (SAVE.report && SAVE.report.dev && SAVE.report.dev.id === p.id) { SAVE.report.dev.res = res; SAVE.report.dev.opts = null; }
  writeSave(); return res;
}
// ---------- clients: who posts the work. Scrapline is its own small outfit and takes jobs from whoever pays. ----------
const CLIENTS = {
  scrap:  { name: 'Scrapline Contracting', c: '#dcb24e' },
  kestrel: { name: 'Kestrel Mining', c: '#8fb4c4' },
  colony: { name: 'Colonial Authority', c: '#c9b878' },
  frd:    { name: 'Federation Research Division', c: '#d9e4e1' },
  venn:   { name: 'The Black Market', c: '#c48a92' },
};
const clientCol = name => (Object.values(CLIENTS).find(c => name && (name === c.name || name.startsWith(c.name + ' '))) || { c: '#979c90' }).c;
// V20: black-market work comes through fences. The fence talks on the radio; the buyer behind the fence is often never named.
// Internal ids stay 'venn' (contract class, speaker key, crate art); only what the player reads changed.
const FENCES = [
  { name: 'Ines Corbin', tag: 'CORBIN' },
  { name: 'Tobias Grell', tag: 'GRELL' },
  { name: 'Old Kasimir', tag: 'KASIMIR' },
];
const fenceOf = c => FENCES[(c && c.fence) || 0] || FENCES[0];
const marketClient = c => `${CLIENTS.venn.name} · via ${fenceOf(c).name}`;
const newFence = () => ({ fence: Math.floor(Math.random() * FENCES.length), anon: Math.random() < 0.5 });
const HOMESTEADS = ["Brannock's Reach", 'Holt Creek', 'New Tarrow', 'Esker Farm'];
const RAID_MISSION = { r9: 'raid', bb: 'village', q3: 'mine', tr: 'fort', s7: 'raid', gw: 'wells', sm: 'saltmarsh', cr: 'cinder', dh: 'hollow', gf: 'glassfall', oc: 'city' };
// V20 registries. A part file that adds a contract kind fills these instead of editing the switches here:
// CINFO[kind](c) -> the contract card, RESULTS[missionId](win, c, site) -> the outcome line (and any campaign change),
// OFFERS: functions (add, unlimited, flags) that post contracts each morning.
const CINFO = {}, RESULTS = {}, OFFERS = [];
const missionFor = c => c.kind === 'raid' ? RAID_MISSION[c.site] : c.kind === 'landfall' ? (c.step ? 'spur' : 'landfall') : { defend: 'defend', base: 'base', retake: 'retake', escort: 'escort', mayday: 'recover', jackals: 'jackals', hopper: 'hopper', jfort: 'jfort', convoy: 'convoy', prison: 'prison', depot: 'depot', great: 'great', hunt: 'hunt', survey: 'survey', relief: 'relief', bulwark: 'bulwark', homestead: 'homestead', cull: 'cull', captives: 'captives', trophy: 'trophy', relics: 'relics', heist: 'heist' }[c.kind] || (MISSIONS[c.kind] ? c.kind : undefined);
const JACKAL_KIND = { jackals: 1, hopper: 1, jfort: 1, convoy: 1, prison: 1, depot: 1, bulwark: 1, heist: 1 };
const isJackalC = c => !!c && (c.foe === 'jackals' || !!JACKAL_KIND[c.kind]);
function contractInfo(c) {
  const s = c.site ? siteDef(c.site) : null, I = s ? INST[s.inst] : null;
  if (CINFO[c.kind]) return CINFO[c.kind](c, s);
  switch (c.kind) {
    case 'landfall': return c.step
      ? { type: 'LANDFALL 2/2', cls: 'raid', title: 'Into the Spur', blurb: 'The caves under the cliff will be our base. Clear them out cavern by cavern, then seal the deep tunnel behind them.', pay: 'Survey bonus 60,000 cr', client: 'Scrapline Contracting', tier: 2 }
      : { type: 'LANDFALL 1/2', cls: 'raid', title: 'Landfall', blurb: 'Three squads and Old Mule drop into the valley under the Kessel Spur. Clear the Oskai camp at the foot of the cliff and plant our claim.', pay: 'Founding grant 80,000 cr', client: 'Scrapline Contracting', tier: 1 };
    case 'defend': return c.foe === 'jackals'
      ? { type: 'DEFEND · JACKALS', cls: 'jackal', title: `Hold ${s.name}`, blurb: `Jackal outlaws are coming to strip ${s.name}. They carry rifles and they shoot back. Ignore it and the ${I.struct} is wrecked and looted.`, pay: 'Bounty 1,600 cr a kill', client: 'Site defence', tier: Math.min(3, s.tier + 1), urgent: true }
      : { type: 'DEFEND', cls: '', title: `Hold ${s.name}`, blurb: `The Oskai are massing near ${s.name}. Ignore it and the ${I.struct} is wrecked or the site is overrun.`, pay: 'Bounty 1,600 cr a kill', client: 'Site defence', tier: Math.min(3, s.tier + 1), urgent: true };
    case 'jackals': { const cg = c.cargo || JACKAL_CARGO[0]; return { type: 'RAID · JACKALS', cls: 'jackal', title: 'Burn out the Jackal camp', blurb: `One of the many pirate and bandit crews people call Jackals, with rifles of their own. Break their roadblock, clear the camp up the old logging road and drive a stolen Kestrel hauler home with ${qty(cg.res, cg.n)} aboard.`, pay: `${money(c.pay)} + the cargo + 1,000 cr a kill`, client: 'Kestrel Mining', tier: 2 }; }
    case 'hopper': return { type: 'ASSAULT · JACKALS', cls: 'jackal', title: "Vasko's Rook", blurb: 'Teodor Vasko, boss of the biggest Jackal crew, has a new Kestrel Rook walker. It is smaller and lighter than Old Mule, but it is still a walker. Bring it down and clear his yard.', pay: '180,000 cr bounty + 30 t kythite salvage', client: 'Kestrel Mining', tier: 3 };
    case 'jfort': { const lk = B_('cmd') < 4 ? 'Needs the ' + BLD.cmd.lv[4].n.toLowerCase() : !SAVE.rook && !SAVE.unlimited ? "Take down Vasko's Rook first" : ''; return { type: 'ASSAULT · JACKALS', cls: 'jackal', title: 'Storm Rustgate', blurb: 'Rustgate is Vasko\'s fortress and the biggest Jackal base in the region: a scrap-plate wall, gun towers, three Rooks, and Teodor Vasko in a Goliath, a heavy walker with a cannon. Take the outpost, breach the wall, bring down the walkers and clear the base. After Rustgate, the crews that answered to Vasko stop raiding Scrapline Main.', pay: '350,000 cr + 1,000 cr a kill + 60 t kythite salvage', client: 'Kestrel Mining', tier: 3, locked: lk, big: true }; }
    case 'bulwark': return { type: 'ASSAULT · JACKALS', cls: 'jackal', title: "Dorn's Bulwark", blurb: "Ilka Dorn, Vasko's second, runs the Jackal salvage yard in the old quarry. She pilots the Bulwark, a heavy walker with a long autocannon that fires in bursts. Break the checkpoint and bring it down.", pay: '200,000 cr bounty + 1,000 cr a kill + 40 t kythite salvage', client: 'Kestrel Mining', tier: 3 };
    case 'convoy': { const cg = c.cargo || JACKAL_CARGO[0]; return { type: 'AMBUSH · JACKALS', cls: 'jackal', title: 'Stop the Jackal convoy', blurb: `Three Jackal trucks are moving stolen ${RES[cg.res].name.toLowerCase()} down the river road with a Rook as escort. Stop at least two of the three before they reach the far end of the road.`, pay: `${money(c.pay)} + the cargo + 1,000 cr a kill`, client: 'Kestrel Mining', tier: 2 }; }
    case 'prison': return { type: 'RESCUE · JACKALS', cls: 'jackal', title: 'Break out the surveyors', blurb: 'The Jackals are holding four Kestrel surveyors in a wired camp for ransom. Get in, open the cages and walk them back to the lander. The Jackals will chase.', pay: '70,000 cr + 25,000 cr per surveyor', client: 'Kestrel Mining', tier: 2 };
    case 'depot': return { type: 'SABOTAGE · JACKALS', cls: 'jackal', title: 'Burn the fuel depot', blurb: 'The Jackals fuel their trucks and Rooks from a depot in the hills. Destroy the four fuel tanks with gunfire or charges, then get everyone back to the lander.', pay: '130,000 cr + 1,000 cr a kill', client: 'Kestrel Mining', tier: 2 };
    case 'great': return { type: 'ASSAULT', cls: 'raid', title: 'Storm the Great Settlement', blurb: 'The largest Oskai settlement on the survey: two palisade rings, towers and Thornback pens. Breach both walls, take the great house and hold it. After this the Oskai attack our sites far less often.', pay: '400,000 cr + 10 kg starglass', client: 'Kestrel Mining', tier: 3, locked: B_('cmd') < 4 ? 'Needs the ' + BLD.cmd.lv[4].n.toLowerCase() : '', big: true };
    case 'hunt': return { type: 'HUNT', cls: 'escort', title: 'Thornback hunt', blurb: 'Four wild Thornbacks wrecked a Kestrel survey camp. Kill all four and recover the survey drone they knocked down.', pay: '100,000 cr + 20,000 cr in hides', client: 'Kestrel Mining', tier: 2 };
    case 'survey': return { type: 'ESCORT', cls: 'escort', title: 'Survey sweep', blurb: 'Walk three Kestrel surveyors to three sensor sites in Oskai country and bring them back.', pay: '95,000 cr + 15,000 cr per surveyor home', client: 'Kestrel Mining', tier: 2 };
    case 'relief': return { type: 'RELIEF', cls: 'retake', title: 'Relieve the Kestrel outpost', blurb: 'A war band has a Kestrel pump outpost surrounded. Break the siege and hold the landing beacon until their lander takes the workers out.', pay: '120,000 cr + 10,000 cr per worker', client: 'Kestrel Mining', tier: 2 };
    case 'base': if (c.foe === 'jackals') return { type: 'DEFEND · JACKALS', cls: 'jackal', title: 'Hold Scrapline Main', blurb: 'Teodor Vasko is sending trucks, gunners and two Rook walkers against the main base. Lose the command post and they strip the yard.' + (SAVE.garrison.length ? ` ${garrisonNames()} fight alongside whoever we send.` : ''), pay: 'Bounty 1,600 cr a kill', client: 'Main base', tier: 3, urgent: true };
      return { type: 'DEFEND', cls: '', title: 'Hold Scrapline Main', blurb: (B_('walls') ? 'A war band is coming for the main base. They will have to get through the wall first.' : 'A war band is coming for the main base itself. Lose the command post and every building pays for it.') + (SAVE.garrison.length ? ` ${garrisonNames()} fight alongside whoever we send.` : ''), pay: `Bounty ${(Math.round(2000 / (1 + 0.35 * B_('walls')) / 100) * 100).toLocaleString('en-US')} cr a kill`, client: 'Main base', tier: 3, urgent: true };
    case 'raid': {
      if (s.claim) return Object.assign({ type: 'RAID', cls: 'raid', pay: `Claim grant ${money(s.grant)} and ${qty(s.res, s.out[1])} a night`, client: s.tier >= 3 ? 'Major settlement' : 'Oskai camp', tier: s.tier, locked: B_('cmd') < s.req ? `Needs the ${BLD.cmd.lv[s.req].n.toLowerCase()}` : '' }, s.claim(c));
      const t = { r9: ['Claim Ridge 9', 'Drive the Oskai off the kythite seam on the ridge, plant a claim beacon, then hold it while the crew digs in.'], bb: ['Claim Blackwater Bend', 'Cross the river, break the stilt village and plant the beacon on the black-sand bar. Then hold it.'],
        q3: ['Clear Old Quarry 3', 'Clear the quarry pit, take squads underground to the kythite seam, then hold the stope against what comes out of the side tunnels.'], tr: ['Storm Thornback Rise', 'Blast through the palisade, break the war band and plant the beacon on the starglass. Every Oskai in the valley will come to take it back.'], s7: ['Claim Site 7', ''] }[s.id];
      return { type: 'RAID', cls: 'raid', title: t[0], blurb: t[1], pay: `Claim grant ${money(s.grant)} and ${qty(s.res, s.out[1])} a night`, client: s.tier >= 3 ? 'Major settlement' : 'Oskai camp', tier: s.tier, locked: B_('cmd') < s.req ? `Needs the ${BLD.cmd.lv[s.req].n.toLowerCase()}` : '' };
    }
    case 'retake': return { type: 'RETAKE', cls: 'retake', title: `Retake ${s.name}`, blurb: `The Oskai hold ${s.name}. Clear them out and restart the ${I.struct}.`, pay: 'Bounty 1,600 cr a kill and the site back', client: s.name, tier: Math.min(3, s.tier + 1) };
    case 'escort': return { type: c.foe === 'jackals' ? 'ESCORT · JACKALS' : 'ESCORT', cls: c.foe === 'jackals' ? 'jackal' : 'escort', title: s ? `${RES[s.res].short} run from ${s.name}` : 'Kestrel freight run', blurb: (s ? `Walk a hauler full of ${RES[s.res].name.toLowerCase()} from ${s.name} home to Scrapline Main.` : 'Kestrel Mining pays us to walk their hauler through the jungle to our gate.') + (c.foe === 'jackals' ? ' The Jackals have been hitting haulers on this road.' : ''), pay: `${money(Math.round(c.pay * (B_('motor') ? 1.2 : 1)))} + up to 30,000 cr cargo bonus`, client: s ? 'Internal haul' : 'Kestrel Mining', tier: 2 };
    case 'mayday': if (c.variant === 'colony') return { type: 'RESCUE', cls: 'recover', title: 'Mayday', blurb: 'A Colonial Authority supply truck went down in the jungle with three settlers aboard. The Authority pays a rescue fee per head.', pay: '80,000 cr + 18,000 cr per survivor', client: 'Colonial Authority', tier: 3 };
      return { type: 'RESCUE', cls: 'recover', title: 'Mayday', blurb: c.variant === 'ours' ? 'Bessie Two went down deep in the jungle with three of ours aboard.' : 'A Kestrel hauler went down in the jungle. They pay a bounty per survivor.', pay: c.variant === 'ours' ? '160,000 cr + 10,000 cr per crew' : '90,000 cr + 20,000 cr per survivor', client: c.variant === 'ours' ? 'Internal' : 'Kestrel Mining', tier: 3 };
    case 'homestead': return { type: 'DEFEND', cls: 'colony', title: `Hold ${c.place || HOMESTEADS[0]}`, blurb: `An Oskai war band is circling ${c.place || HOMESTEADS[0]}, a settler homestead with six people, a wire fence and one old turret. Hold it until the band gives up.`, pay: `${money(c.pay || 80000)} + 8,000 cr per settler + 5,000 cr per building standing`, client: 'Colonial Authority', tier: 2 };
    case 'cull': return { type: 'COLLECTION', cls: 'frd', title: 'Survey Area 14', blurb: 'The Division wants one Oskai band, all of it, as a population sample. The band lives in a closed valley. They will not run, and you will not let them.', pay: '150,000 cr + 2,500 cr per specimen', client: 'Federation Research Division', tier: 3 };
    case 'captives': return { type: 'CAPTURE', cls: 'frd', title: 'Live specimens', blurb: 'Break into the Oskai camp at Greyfen. When their groups break, some of them give up instead of running. Restrain six and hold the camp while the Division transport loads them.', pay: '120,000 cr + 35,000 cr per prisoner delivered', client: 'Federation Research Division', tier: 3 };
    case 'trophy': return { type: 'HUNT', cls: 'venn', title: 'Old Hollowtusk', blurb: `A Thornback bull older than the colony and twice the size of any we have seen. ${c.anon ? 'Somebody wants its tusks; the fence will not say who.' : 'A collector wants its tusks.'} Kill it without blowing them off, then hold while the cutters work.`, pay: '280,000 cr in cash, half if the tusks are broken', client: marketClient(c), tier: 3 };
    case 'relics': return { type: 'HEIST', cls: 'venn', title: 'The gorge shrine', blurb: `Three starglass relics on three altars in an Oskai shrine at the head of a gorge. Lift them and carry them to the lander. The drums start the moment the first one moves.${c.anon ? ' The buyer is not named.' : ''}`, pay: '90,000 cr in cash per relic + 30,000 cr for all three', client: marketClient(c), tier: 3 };
    case 'heist': return { type: 'RECOVERY · JACKALS', cls: 'jackal', title: 'Take back the sealed crate', blurb: `The Cutwater crew, river Jackals, hijacked a black-market truck and kept one sealed crate. Find it in their yard, put it on wheels and drive it out. Do not open it.${c.anon ? ' Nobody will say whose it is.' : ''}`, pay: '240,000 cr in cash + 1,000 cr a kill', client: marketClient(c), tier: 3 };
  }
}
function deadlineText(c) {
  if (c.kind === 'landfall') return 'Now';
  if (c.kind === 'defend' || c.kind === 'base') { const d = c.deadline - SAVE.day; return d <= 0 ? 'Due today' : d === 1 ? '1 day left' : `${d} days left`; }
  if (c.kind === 'escort' || c.kind === 'mayday' || c.kind === 'homestead' || c.today) return 'Today only';
  return 'Open';
}
