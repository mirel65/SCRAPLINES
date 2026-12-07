// ================= V31: Storm Vashkar Hold (d_hold), the Ember Sea finale =================
// Vashkar is the Varr hold cut into the north face of a great red mesa above the Salt Pan: a walled forecourt at the
// foot, a switchback ramp cut up the cliff, terraces of cut dwellings and cisterns, and galleries running back into the
// rock to the great hall where Ul-Sarrak sits on his hoard. We go in beside the Tesh war host.
// Stages: cross the pan under the stone-throwers on the rim (the Deepmaw hunts the crust), breach the red-stone gate
// wall, fight up the ramp to the terraces, silence the three war horns in the galleries, take the great hall, kill
// Ul-Sarrak on his war spineback, then hold the hall against the counter-attack out of the deep galleries.
// The map is a cave.out map: open desert north of the cliff line, the hold carved into the rock south of it.
SPEAKERS.TESH = SPEAKERS.TESH || { tag: 'TESH', c: '#8f9ee0' };
const VK = {
  DZ: { x: 1200, y: 250 }, L: { x: 1350, y: 175 }, MID: { x: 1200, y: 1050 }, GATE: { x: 1200, y: 1872 }, APPROACH: { x: 1200, y: 1730 },
  FORE: { x: 1200, y: 1980 }, TERR: { x: 1200, y: 2630 }, HALL: { x: 1200, y: 3105 }, DAIS: { x: 1200, y: 3232 },
  FOOTW: { x: 640, y: 1590 }, FOOTE: { x: 1830, y: 1555 },
  HORNS: [{ x: 620, y: 2915 }, { x: 1200, y: 2880 }, { x: 1780, y: 2915 }],
  DEEP: [[70, 3238], [2330, 3238]],
  THROWX: [430, 820, 1700],
};
// the mesa's north face: two shoulders that reach out over the pan, the hold's mouth in the recess between them
const vkCliff = x => 1835 - 150 * Math.exp(-Math.pow((x - 420) / 300, 2)) - 150 * Math.exp(-Math.pow((x - 1990) / 300, 2)) + 16 * Math.sin(x * 0.012) + 7 * Math.sin(x * 0.043 + 1);
// carved spaces: [ax, ay, bx, by, width, kind] tubes, [x, y, r, kind] rooms, [x, y, hw, hh, corner, kind] rects.
// kind: 'sun' open to the sky (forecourt, ramp, terraces), 'dark' inside the rock (galleries, hall)
const VK_TUBES = [
  [1400, 2070, 1010, 2190, 84, 'ramp'], [1010, 2190, 1410, 2320, 84, 'ramp'], [1410, 2320, 990, 2450, 84, 'ramp'], [990, 2450, 1200, 2565, 84, 'ramp'],
  [760, 2700, 640, 2860, 66, 'dark'], [1200, 2700, 1200, 2835, 74, 'dark'], [1640, 2700, 1760, 2860, 66, 'dark'],
  [620, 2960, 860, 3085, 62, 'dark'], [1780, 2960, 1540, 3085, 62, 'dark'], [1200, 2915, 1200, 3040, 80, 'dark'],
  [815, 3205, -70, 3240, 62, 'dark'], [1585, 3205, 2470, 3240, 62, 'dark'],
];
const VK_ROOMS = [
  [1010, 2190, 50, 'sun'], [1410, 2320, 50, 'sun'], [990, 2450, 50, 'sun'],
  [930, 2172, 34, 'sun'], [1482, 2300, 36, 'sun'], [916, 2430, 36, 'sun'],
  [620, 2905, 72, 'dark'], [1200, 2870, 62, 'dark'], [1780, 2905, 72, 'dark'],
];
const VK_RECTS = [[1200, 1960, 250, 150, 30, 'sun'], [1200, 2630, 560, 90, 24, 'sun'], [1200, 3140, 390, 130, 30, 'dark']];
const VK_PILLARS = [[960, 3075], [1440, 3075], [960, 3205], [1440, 3205]];
const VK_CISTERNS = [[830, 2622], [1570, 2622]];
function vkCave() {
  const niches = VK.THROWX.map(x => [x, vkCliff(x) + 22, 52, 'sun']);
  const cave = { out: true, cliff: vkCliff, tubes: VK_TUBES.map(t => t.slice(0, 5)), rooms: [...VK_ROOMS, ...niches].map(r => r.slice(0, 3)), rects: VK_RECTS.map(q => q.slice(0, 5)),
    exits: [[1200, -40, 'edge'], [-40, 700, 'edge'], [2440, 700, 'edge'], [-40, 1350, 'edge'], [2440, 1350, 'edge'], [-30, 3240, 'cave'], [2430, 3240, 'cave']], lamps: [], links: 'auto', linkR: 250 };
  // the nav graph: an open grid on the pan, then every carved room, rect and tube
  const N = [], push = (x, y) => { if (x < 20 || x > 2380 || y < 20 || y > 3380) return; if (shapeClr(cave, x, y) < 14) return; if (VK_PILLARS.some(([px, py]) => hyp(px - x, py - y) < 36) || VK_CISTERNS.some(([px, py]) => hyp(px - x, py - y) < 44)) return; if (N.some(([ax, ay]) => hyp(ax - x, ay - y) < 30)) return; N.push([x, y]); };
  for (let row = 0, y = 110; y < 1900; y += 160, row++) for (let x = 90 + (row % 2) * 80; x < 2380; x += 160) if (y < vkCliff(x) - 40) push(x, y);
  for (const x of [930, 1050, 1200, 1350, 1470]) push(x, vkCliff(x) - 30);
  for (const x of VK.THROWX) { push(x, vkCliff(x) - 40); push(x, vkCliff(x) + 22); }
  for (const r of cave.rooms) push(r[0], r[1]);
  for (const q of cave.rects) for (let y = q[1] - q[3] + 40; y <= q[1] + q[3] - 40; y += 80) for (let x = q[0] - q[2] + 45; x <= q[0] + q[2] - 45; x += 95) push(x, y);
  for (const t of cave.tubes) { const L = hyp(t[2] - t[0], t[3] - t[1]), n = Math.max(1, Math.round(L / 110)); for (let k = 0; k <= n; k++) push(t[0] + (t[2] - t[0]) * k / n, t[1] + (t[3] - t[1]) * k / n); }
  cave.nodes = N;
  return cave;
}
const vkInHold = (x, y) => y > vkCliff(x) + 2;
const vkOurs = e => (e.kind === 'soldier' || e.kind === 'mech' || e.kind === 'pony' || e.kind === 'veh') && e.team === 'p' && !e.dead && !e.downed && !(e.squad && e.squad.ally);

// ---------- painting the mesa and the hold ----------
function vkPaint(g, rnd) {
  const cl = vkCliff, poly = [];
  for (let x = -30; x <= 2430; x += 12) poly.push([x, cl(x)]);
  poly.push([2430, 3430], [-30, 3430]);
  paintMesa(g, poly, 7711);
  const shapes = [...VK_TUBES.map(t => ({ t, k: t[5] })), ...VK_ROOMS.map(r => ({ r, k: r[3] })), ...VK.THROWX.map(x => ({ r: [x, cl(x) + 22, 52], k: 'sun' })), ...VK_RECTS.map(q => ({ q, k: q[5] }))];
  const carve = (pad, col, only) => {
    g.strokeStyle = col; g.fillStyle = col; g.lineCap = 'round'; g.lineJoin = 'round';
    for (const s of shapes) {
      if (only && !only(s.k)) continue;
      if (s.t) { g.lineWidth = Math.max(2, s.t[4] + pad); g.beginPath(); g.moveTo(s.t[0], s.t[1]); g.lineTo(s.t[2], s.t[3]); g.stroke(); }
      else if (s.r) { g.beginPath(); g.arc(s.r[0], s.r[1], Math.max(2, s.r[2] + pad / 2), 0, TAU); g.fill(); }
      else { const q = s.q; rrect(g, q[0] - q[2] - pad / 2, q[1] - q[3] - pad / 2, q[2] * 2 + pad, q[3] * 2 + pad, Math.max(2, q[4] + pad / 2)); g.fill(); }
    }
  };
  // cut edges: a dark lip, the wall face, then the floors (sunlit red earth outside, dim stone inside)
  carve(20, '#2a120a'); carve(8, '#4a2214');
  carve(-6, '#8a5a3a', k => k === 'sun' || k === 'ramp'); carve(-6, '#3e2618', k => k === 'dark');
  carve(-26, '#9c6c48', k => k === 'sun' || k === 'ramp'); carve(-22, '#4a3020', k => k === 'dark');
  // texture on every floor
  const inside = { out: false, tubes: VK_TUBES.map(t => t.slice(0, 5)), rooms: [...VK_ROOMS, ...VK.THROWX.map(x => [x, cl(x) + 22, 52])].map(r => r.slice(0, 3)), rects: VK_RECTS.map(q => q.slice(0, 5)) };
  for (let i = 0; i < 14000; i++) {
    const x = rnd() * 2400, y = 1700 + rnd() * 1650, v = shapeClr(inside, x, y); if (v < 1) continue;
    const dark = y > 2725;
    g.fillStyle = v < 9 ? (rnd() < 0.6 ? 'rgba(30,14,8,.55)' : 'rgba(150,96,64,.35)') : dark ? (rnd() < 0.5 ? 'rgba(96,66,44,.3)' : 'rgba(20,12,8,.32)') : (rnd() < 0.5 ? 'rgba(180,130,90,.28)' : 'rgba(70,40,24,.25)');
    const s = v < 9 ? 1.5 + rnd() * 3 : 1 + rnd() * 2; g.fillRect(x, y, s, s);
  }
  // the forecourt: flagstones, racks and bones by the wall
  g.save(); rrect(g, 958, 1818, 484, 284, 22); g.clip();
  g.strokeStyle = 'rgba(60,34,20,.35)'; g.lineWidth = 1;
  for (let y = 1830; y < 2100; y += 22) for (let x = 960 + ((y / 22) % 2) * 17; x < 1440; x += 34) g.strokeRect(x, y, 34, 22);
  g.restore();
  for (const [x, y, a] of [[1000, 2060, 0.4], [1390, 2040, -0.3], [1110, 2085, 0.1]]) dsBones(g, x, y, 0.9, a, rnd);
  for (const [x, y] of [[1290, 2080], [1060, 1940]]) drawFirePit(g, x, y, 7);
  // the ramp: steps across each leg and a parapet on the drop side
  for (const t of VK_TUBES.filter(t => t[5] === 'ramp')) {
    const [ax, ay, bx, by, w] = t, L = hyp(bx - ax, by - ay), a = Math.atan2(by - ay, bx - ax);
    g.save(); g.translate(ax, ay); g.rotate(a);
    const onFloor = s => VK_RECTS.some(q => Math.abs(ax + Math.cos(a) * s - q[0]) < q[2] && Math.abs(ay + Math.sin(a) * s - q[1]) < q[3] - 6);
    for (let s = 30; s < L - 30; s += 11) { if (onFloor(s)) continue; g.strokeStyle = 'rgba(60,32,18,.55)'; g.lineWidth = 2; g.beginPath(); g.moveTo(s, -w / 2 + 12); g.lineTo(s, w / 2 - 12); g.stroke(); g.strokeStyle = 'rgba(214,170,124,.22)'; g.lineWidth = 1; g.beginPath(); g.moveTo(s + 2, -w / 2 + 12); g.lineTo(s + 2, w / 2 - 12); g.stroke(); }
    let s0 = 16, s1 = L - 16; while (s0 < s1 && onFloor(s0)) s0 += 4; while (s1 > s0 && onFloor(s1)) s1 -= 4;
    g.fillStyle = '#6a3a24'; g.fillRect(s0, w / 2 - 10, s1 - s0, 5); g.fillStyle = 'rgba(220,160,110,.3)'; g.fillRect(s0, w / 2 - 10, s1 - s0, 1.5);
    g.restore();
  }
  // the terraces: cut dwellings along both walls, two cisterns, awnings, fires
  const door = (x, y, up) => {
    g.save(); g.translate(x, y); if (up) g.scale(1, -1);
    g.fillStyle = '#5a2c18'; g.fillRect(-15, -4, 30, 12);
    g.fillStyle = '#1c0c06'; g.beginPath(); g.moveTo(-10, 8); g.lineTo(-10, -2); g.quadraticCurveTo(0, -12, 10, -2); g.lineTo(10, 8); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(220,170,120,.35)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(-12, 8); g.lineTo(-12, -2); g.quadraticCurveTo(0, -15, 12, -2); g.lineTo(12, 8); g.stroke();
    g.restore();
  };
  for (let x = 670; x < 1740; x += 64) { if (Math.abs(x - 760) < 40 || Math.abs(x - 1200) < 46 || Math.abs(x - 1640) < 40) continue; door(x + rr(-6, 6), 2716, false); }
  for (let x = 680; x < 1740; x += 72) { if (Math.abs(x - 1200) < 70 || (x > 900 && x < 1140)) continue; door(x + rr(-6, 6), 2546, true); }
  for (const [x, y] of VK_CISTERNS) {
    g.fillStyle = 'rgba(30,14,8,.4)'; g.beginPath(); g.arc(x + 3, y + 4, 30, 0, TAU); g.fill();
    g.fillStyle = '#7a5a40'; g.beginPath(); g.arc(x, y, 28, 0, TAU); g.fill();
    g.strokeStyle = 'rgba(40,24,14,.5)'; g.lineWidth = 1; for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; g.beginPath(); g.moveTo(x + Math.cos(a) * 20, y + Math.sin(a) * 20); g.lineTo(x + Math.cos(a) * 28, y + Math.sin(a) * 28); g.stroke(); }
    const gr = g.createRadialGradient(x - 4, y - 4, 2, x, y, 20); gr.addColorStop(0, '#3a5a5a'); gr.addColorStop(1, '#1c2a2a'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, 19, 0, TAU); g.fill();
    g.strokeStyle = 'rgba(200,230,220,.25)'; g.lineWidth = 1; g.beginPath(); g.arc(x - 3, y - 3, 9, 3.6, 5.2); g.stroke();
  }
  for (const [x, y, a, c] of [[720, 2580, 0.2, '#7a5c3c'], [1010, 2690, -0.3, '#6e4e34'], [1400, 2580, 0.5, '#84603e'], [1690, 2690, -0.6, '#6a4a30']]) dsTent(g, x, y, a, c, 13);
  for (const [x, y] of [[960, 2610], [1450, 2650]]) drawFirePit(g, x, y, 7);
  // horn chambers: bone racks and hide on the walls
  for (const H of VK.HORNS) { dsBones(g, H.x - 40, H.y + 34, 0.8, 0.3, rnd); dsBones(g, H.x + 38, H.y - 30, 0.7, 2.2, rnd); }
  // the great hall: dressed flagstones, hide banners, the dais and Ul-Sarrak's hoard
  g.save(); rrect(g, 822, 3022, 756, 236, 24); g.clip();
  g.strokeStyle = 'rgba(14,8,4,.4)'; g.lineWidth = 1.2;
  for (let y = 3020; y < 3270; y += 30) for (let x = 820 + ((y / 30) % 2) * 24; x < 1590; x += 48) g.strokeRect(x, y, 48, 30);
  const hg = g.createRadialGradient(1200, 3120, 40, 1200, 3120, 420); hg.addColorStop(0, 'rgba(255,170,90,.12)'); hg.addColorStop(1, 'rgba(0,0,0,.25)'); g.fillStyle = hg; g.fillRect(810, 3000, 780, 280);
  g.restore();
  for (const [x, y] of VK_PILLARS) { g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.arc(x + 5, y + 7, 18, 0, TAU); g.fill(); g.fillStyle = '#6a3622'; g.beginPath(); g.arc(x, y, 17, 0, TAU); g.fill(); g.fillStyle = '#86482c'; g.beginPath(); g.arc(x - 2, y - 2, 12, 0, TAU); g.fill(); g.strokeStyle = 'rgba(30,12,6,.5)'; g.lineWidth = 1; g.beginPath(); g.arc(x, y, 17, 0, TAU); g.stroke(); }
  g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(1086, 3218, 236, 52); g.fillStyle = '#6e3a24'; g.fillRect(1080, 3212, 240, 50); g.fillStyle = '#86482c'; g.fillRect(1080, 3212, 240, 6);
  g.fillStyle = '#3a1c10'; g.fillRect(1176, 3228, 48, 26); g.fillStyle = '#d8ccb0'; for (let k = 0; k < 7; k++) g.fillRect(1178 + k * 6.5, 3222, 3, 10);
  for (const [x, y, s] of [[1110, 3240, 1], [1290, 3240, 1.1], [1150, 3252, 0.7], [1255, 3254, 0.8]]) vkEmberHeap(g, x, y, s, rnd);
  for (const x of [880, 1030, 1370, 1520]) { g.fillStyle = '#5a3420'; g.fillRect(x - 13, 3014, 26, 30); g.fillStyle = '#8a2a1a'; g.fillRect(x - 3, 3018, 6, 22); g.fillStyle = '#d8ccb0'; g.fillRect(x - 13, 3012, 26, 3); }
  // fire bowls: warm light in the dark galleries
  for (const [x, y] of [[1200, 2780], [700, 2960], [1700, 2960], [900, 3140], [1500, 3140], [1100, 3060], [1300, 3060], [760, 2795], [1640, 2795], [300, 3225], [2100, 3225]]) {
    const gr = g.createRadialGradient(x, y, 0, x, y, 90); gr.addColorStop(0, 'rgba(255,176,90,.28)'); gr.addColorStop(1, 'rgba(255,176,90,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, 90, 0, TAU); g.fill();
    g.fillStyle = '#2a1a10'; g.beginPath(); g.arc(x, y, 6, 0, TAU); g.fill(); g.fillStyle = '#f0a050'; g.beginPath(); g.arc(x, y, 3.2, 0, TAU); g.fill();
  }
  // the niches the throwers stand in, and the scree under the rim
  for (const x of VK.THROWX) { const y = cl(x) + 22; g.strokeStyle = 'rgba(40,18,10,.5)'; g.lineWidth = 2; for (let k = 0; k < 5; k++) { g.beginPath(); g.moveTo(x - 30 + k * 15, y + 10); g.lineTo(x - 26 + k * 15, y + 34); g.stroke(); } }
}
// a low sandstone outcrop on the pan (the cover the host shelters behind)
function vkOutcrop(g, x, y, rnd) {
  g.fillStyle = 'rgba(40,20,10,.3)'; g.beginPath(); g.ellipse(x + 10, y + 12, 34, 18, 0.2, 0, TAU); g.fill();
  for (let k = 0; k < 5; k++) {
    const cx = x + (rnd() - 0.5) * 34, cy = y + (rnd() - 0.5) * 22, r = 9 + rnd() * 10, n = 7, pts = [];
    for (let i = 0; i < n; i++) { const a = i / n * TAU, f = 0.75 + rnd() * 0.4; pts.push([cx + Math.cos(a) * r * f, cy + Math.sin(a) * r * f * 0.8]); }
    g.fillStyle = ['#7d4029', '#8a4a30', '#94533a'][k % 3]; dsPathPts(g, pts, 0, 0); g.closePath(); g.fill();
    g.fillStyle = 'rgba(240,170,120,.28)'; g.beginPath(); g.ellipse(cx - r * 0.25, cy - r * 0.3, r * 0.5, r * 0.3, -0.4, 0, TAU); g.fill();
    g.strokeStyle = 'rgba(40,16,8,.45)'; g.lineWidth = 1; dsPathPts(g, pts, 0, 0); g.closePath(); g.stroke();
  }
}
// emberite heaps: red prisms that glow a little
function vkEmberHeap(g, x, y, s, rnd) {
  const gr = g.createRadialGradient(x, y, 0, x, y, 26 * s); gr.addColorStop(0, 'rgba(255,110,60,.32)'); gr.addColorStop(1, 'rgba(255,110,60,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, 26 * s, 0, TAU); g.fill();
  for (let k = 0; k < 9; k++) { const a = rnd() * TAU, d = rnd() * 9 * s, px = x + Math.cos(a) * d, py = y + Math.sin(a) * d, h = (5 + rnd() * 7) * s; g.fillStyle = ['#c8553a', '#e0704a', '#8a2a1a'][k % 3]; g.beginPath(); g.moveTo(px - 2.5 * s, py + 2); g.lineTo(px, py - h); g.lineTo(px + 2.5 * s, py + 2); g.closePath(); g.fill(); }
}

// ---------- the stone-throwers on the rim ----------
// a fixed Varr siege engine in a niche cut into the rim: every few seconds it lobs a boulder at our people (or the Tesh)
// on the pan. The landing spot is marked a second before it lands. Bullets barely scratch the frame: rockets, shells,
// kicks and grenades break it.
const VK_THROWER_ARMOR = { bullet: 0.45, arrow: 1, spear: 1, kick: 0.2, blast: 0 };
function vkAddThrower(x, y, i) {
  const t = add({ team: 'n', kind: 'thrower', fixed: true, x, y, r: 22, hp: 620, maxHp: 620, armor: VK_THROWER_ARMOR, face: Math.PI / 2 - Math.PI, cd: 4 + i * 1.7, arm: 0, idx: i, barW: 40, sight: 0 });
  obstacles.push({ x, y, r: 20, vkThrow: t }); blockers.push({ x, y, r: 16, ref: t });
  return t;
}
KILL_SPECIAL.thrower = e => {
  e.dead = true; obstacles = obstacles.filter(o => o.vkThrow !== e); blockers = blockers.filter(o => o.ref !== e);
  for (let k = 0; k < 8; k++) smoke(e.x + rr(-16, 16), e.y + rr(-16, 16), 10, 26, '90,66,44');
  for (let k = 0; k < 10; k++) fx({ type: 'spark', x: e.x, y: e.y, vx: rr(-1, 1) * 140, vy: rr(-1, 1) * 140, drag: 0.08, life: rr(0.3, 0.6), c: '240,170,90', layer: 1 });
  G.wrecks.push({ kind: 'vkthrower', x: e.x, y: e.y, a: e.face }); sfx('thud', 1, e.x, e.y); G.shake = Math.max(G.shake, 3);
  if (M && M.onThrowerDown) M.onThrowerDown(e);
};
function vkDrawThrower(t, dead) {
  ctx.save(); ctx.translate(t.x, t.y);
  ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(-20, -14, 44, 34);
  if (dead) {
    ctx.rotate(0.3);
    ctx.fillStyle = '#3a2616'; for (const [x, y, w, h, a] of [[-18, -10, 34, 5, 0.2], [-10, 6, 30, 5, -0.4], [-20, 2, 18, 4, 1.1], [4, -14, 6, 26, 0.3]]) { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.fillRect(0, 0, w, h); ctx.restore(); }
    ctx.fillStyle = 'rgba(20,12,8,.5)'; ctx.beginPath(); ctx.arc(-4, 2, 12, 0, TAU); ctx.fill();
    ctx.restore(); return;
  }
  // the frame: two side beams on a base, a counterweight box, the throwing arm (swings north when it lets go)
  ctx.fillStyle = '#5a3e26'; ctx.fillRect(-18, -12, 36, 6); ctx.fillRect(-18, 10, 36, 6); ctx.fillRect(-18, -12, 6, 28); ctx.fillRect(12, -12, 6, 28);
  ctx.fillStyle = '#6e4e30'; ctx.fillRect(-10, -9, 4, 22); ctx.fillRect(6, -9, 4, 22);
  const k = t.arm || 0, ang = -Math.PI / 2 + (1 - k) * 1.9;
  ctx.save(); ctx.rotate(ang);
  ctx.fillStyle = '#7a5a36'; ctx.fillRect(-4, -2.5, 34, 5);
  ctx.fillStyle = '#4a3a2a'; ctx.fillRect(-14, -7, 11, 14); ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.fillRect(-14, 3, 11, 4);
  ctx.strokeStyle = '#c8b08a'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(30, 0); ctx.lineTo(36, 4); ctx.stroke();
  if (k < 0.2) { ctx.fillStyle = '#8a7a68'; ctx.beginPath(); ctx.arc(36, 5, 4, 0, TAU); ctx.fill(); }
  ctx.restore();
  // a basket of stones and hide lashings
  ctx.fillStyle = '#6a5038'; ctx.beginPath(); ctx.arc(-12, 20, 7, 0, TAU); ctx.fill();
  ctx.fillStyle = '#8a7a68'; for (const [x, y] of [[-14, 18], [-9, 21], [-12, 23]]) { ctx.beginPath(); ctx.arc(x, y, 2.6, 0, TAU); ctx.fill(); }
  ctx.fillStyle = '#8a2a1a'; ctx.fillRect(-18, -12, 4, 3); ctx.fillRect(14, -12, 4, 3);
  ctx.restore();
}
WRECK_DRAW.vkthrower = w => { ctx.translate(-w.x, -w.y); vkDrawThrower({ x: w.x, y: w.y }, true); ctx.translate(w.x, w.y); };
// boulders in flight
function vkLob(t, tx, ty) {
  const ms = G.ms, T = 2.0 + hyp(tx - t.x, ty - t.y) / 900;
  ms.rocks.push({ sx: t.x, sy: t.y + 6, tx, ty, t: 0, T, marked: false });
  t.arm = 1; sfx('throw', 1, t.x, t.y);
  if (!ms.saidThrow) { ms.saidThrow = true; sayKey('throw', {}, 2); }
}
function vkRockStep(dt) {
  const ms = G.ms;
  for (const r of ms.rocks) {
    r.t += dt;
    if (!r.marked && r.t >= r.T - 1.1) {
      r.marked = true; fx({ type: 'mark', x: r.tx, y: r.ty, c: 'rocket', life: 1.1 });
      // people on foot see the shadow grow and most of them jump clear
      for (const e of G.ents) if (e.kind === 'soldier' && e.team === 'p' && !e.dead && !e.dodge && hyp(e.x - r.tx, e.y - r.ty) < 44 && Math.random() < 0.6) e.dodge = { a: Math.atan2(e.y - r.ty, e.x - r.tx), t: 0.8 };
    }
    if (r.t >= r.T) {
      r.done = true; const R = 38;
      for (const e of G.ents) {
        if (e.team !== 'p' || e.dead || e.downed || e.fixed) continue;
        const d = hitDist(e, r.tx, r.ty); if (d >= R) continue;
        const f = 1 - 0.6 * clamp(d / R, 0, 1), base = e.kind === 'mech' ? 30 : e.kind === 'veh' ? 36 : e.kind === 'pony' ? 22 : 18;
        damage(e, base * f, 'boulder', null);
        if (!e.dead && e.kind === 'soldier') { const a = Math.atan2(e.y - r.ty, e.x - r.tx); e.x += Math.cos(a) * 10 * f; e.y += Math.sin(a) * 10 * f; }
      }
      explode(r.tx, r.ty, 30, 30, 0.5);
      for (let k = 0; k < 6; k++) fx({ type: 'puff', x: r.tx + rr(-14, 14), y: r.ty + rr(-14, 14), r: rr(6, 11), c: '190,160,120', life: 1.1, vx: rr(-40, 40), vy: rr(-40, 40), drag: 0.12 });
      sfx('thud', 1, r.tx, r.ty); G.shake = Math.max(G.shake, hyp(cam.x - r.tx, cam.y - r.ty) < 300 ? 2.5 : 0.6);
    }
  }
  ms.rocks = ms.rocks.filter(r => !r.done);
}
function vkDrawRocks() {
  for (const r of G.ms.rocks || []) {
    const k = clamp(r.t / r.T, 0, 1), x = r.sx + (r.tx - r.sx) * k, y = r.sy + (r.ty - r.sy) * k, h = 4 * k * (1 - k) * 140;
    if (x < V.x0 || x > V.x1 || y - h < V.y0 || y > V.y1) continue;
    ctx.fillStyle = `rgba(0,0,0,${0.15 + 0.2 * k})`; ctx.beginPath(); ctx.ellipse(x, y, 7, 4, 0, 0, TAU); ctx.fill();
    const s = 1 + h / 160; ctx.save(); ctx.translate(x, y - h * 0.55); ctx.rotate(r.t * 5); ctx.scale(s, s);
    ctx.fillStyle = '#8a7058'; ctx.beginPath(); ctx.moveTo(-6, -3); ctx.lineTo(-2, -7); ctx.lineTo(5, -5); ctx.lineTo(7, 2); ctx.lineTo(1, 7); ctx.lineTo(-6, 4); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,230,200,.25)'; ctx.beginPath(); ctx.arc(-1, -3, 2.5, 0, TAU); ctx.fill();
    ctx.restore();
  }
}
// ---------- the war horns ----------
function vkDrawHorn(h) {
  if (h.x < V.x0 - 60 || h.x > V.x1 + 60 || h.y < V.y0 - 60 || h.y > V.y1 + 60) return;
  ctx.save(); ctx.translate(h.x, h.y);
  ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(4, 6, 30, 10, 0, 0, TAU); ctx.fill();
  if (h.done) {
    ctx.rotate(0.5); ctx.fillStyle = '#b8ab90'; ctx.beginPath(); ctx.moveTo(-26, -3); ctx.quadraticCurveTo(-4, -10, 6, -5); ctx.lineTo(4, 1); ctx.quadraticCurveTo(-6, -4, -26, 2); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#a89a80'; ctx.beginPath(); ctx.moveTo(12, -2); ctx.quadraticCurveTo(22, 2, 28, 12); ctx.lineTo(20, 14); ctx.quadraticCurveTo(16, 6, 9, 3); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#4a2a18'; ctx.fillRect(-8, 8, 16, 3); ctx.restore(); return;
  }
  // the stand: two crossed bone posts, the horn laid in the fork
  ctx.strokeStyle = '#d8ccb0'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-10, 10); ctx.lineTo(6, -8); ctx.moveTo(10, 10); ctx.lineTo(-6, -8); ctx.stroke();
  const blow = h.blowT > 0 ? Math.sin(G.t * 30) * 0.8 : 0;
  ctx.save(); ctx.translate(blow, 0);
  ctx.fillStyle = '#e2d6bc'; ctx.beginPath(); ctx.moveTo(-32, -2); ctx.quadraticCurveTo(-6, -14, 18, -8); ctx.quadraticCurveTo(28, -6, 34, -14); ctx.lineTo(38, -2); ctx.quadraticCurveTo(26, 4, 16, 2); ctx.quadraticCurveTo(-8, 2, -32, 2); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(90,60,30,.6)'; ctx.lineWidth = 1.2; for (const x of [-20, -8, 4, 16]) { ctx.beginPath(); ctx.moveTo(x, -10 + Math.abs(x) * 0.08); ctx.lineTo(x + 1, 2); ctx.stroke(); }
  ctx.fillStyle = '#8a2a1a'; ctx.fillRect(-28, -3, 5, 5); ctx.fillStyle = '#1c0c06'; ctx.beginPath(); ctx.ellipse(36, -8, 2.5, 6, -0.4, 0, TAU); ctx.fill();
  ctx.restore();
  if (h.f > 0) { ctx.strokeStyle = 'rgba(138,184,110,.8)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, 40, -Math.PI / 2, -Math.PI / 2 + h.f * TAU); ctx.stroke(); }
  if (h.blowT > 0) { ctx.strokeStyle = `rgba(240,210,160,${0.4 * h.blowT})`; ctx.lineWidth = 2; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.arc(38, -8, 10 + k * 12 + (1 - h.blowT) * 20, -0.7, 0.7); ctx.stroke(); } }
  ctx.restore();
}

MISSIONS.d_hold = {
  id: 'd_hold', type: 'Assault', desert: true, varrMul: 1.5, vkSeams: true,
  P: VK,
  title: () => 'Storm Vashkar Hold',
  lede: () => 'Vashkar is the Varr hold cut into the face of the great red mesa above the Salt Pan. Every raid on Redwell, every Tesh camp burned, every caravan taken on the dunes was called from its horns. The Tesh go to war with everything they have, and we go with them: cross the pan under the stone-throwers on the rim, break the red-stone gate wall, fight up the ramp to the terraces, silence the war horns in the galleries, take the great hall, and bring down Ul-Sarrak on his war beast.',
  objectives: () => ['Destroy the three stone-throwers on the rim', 'Breach the gate wall of Vashkar Hold', 'Fight up the ramp to the terraces', 'Silence the three war horns', 'Take the great hall', 'Kill Ul-Sarrak', 'Hold the great hall'],
  vars: () => ({}),
  lines: {
    start: [['QUELL', 'Every raid on Redwell and every Tesh camp burned in ten years was called from that mesa. Today we go up it.'], ['KADDO', 'The Tesh walk with you. All of us. Six bands, every spear Mother Isha could spare.'], ['KADDO', 'Hear me. Off the white crust when the ground hums. The Deepmaw hunts the pan, and the Varr feed it their dead.'], ['QUELL', 'Stone-throwers on the rim, three of them. Nothing crosses that pan alive until they are gone.']],
    throw: [['{S}', 'Rocks! Big ones, off the rim!'], ['MULE', 'Stone-throwers. Spread out, they lob them long.']],
    throwerDown: [['{S}', 'Thrower down! Frame and all.'], ['MULE', 'That one is kindling.'], ['KADDO', 'Good. One less.']],
    o1: [['QUELL', 'The rim is quiet. Now the gate. Red stone, built thick, like everything Ul-Sarrak owns.'], ['KADDO', 'Break the wall. The Tesh go in behind your iron.']],
    shout: [['KADDO', 'He shouts from the wall. He says the sand will drink us.'], ['KADDO', 'Ul-Sarrak laughs at us from the gate. Let him laugh.']],
    breach: [['{S}', 'Gate wall is down! We are through!'], ['KADDO', 'The wall is open! Tesh, with me!']],
    o2: [['QUELL', 'A ramp cut up the cliff, switchbacks all the way to the terraces. They will shoot down at you from the ledges.'], ['KADDO', 'My grandfather carried water up this ramp for them. Now I carry a spear.']],
    horn: [['{S}', 'That horn again. They are calling the galleries.'], ['KADDO', 'The horns call every Varr in the rock. Silence them.'], ['{S}', 'Horns! More of them coming out of the rock.']],
    o3: [['QUELL', 'You are on the terraces. Three war horns in the galleries behind them. Every blast is another war band on its way.'], ['KADDO', 'Break the horns and the hold goes deaf.']],
    hornDown: [['{S}', 'Horn is broken.'], ['KADDO', 'That horn will not call again.'], ['MULE', 'Horn silenced.']],
    o4: [['KADDO', 'The great hall. Ul-Sarrak sits there and counts what he took from us.'], ['QUELL', 'Put the beacon in the hall. Then it is ours.']],
    contested: [['{S}', 'Too many of them in the hall!'], ['KADDO', 'Clear the floor first!']],
    o5: [['{S}', 'Big spineback coming out of the back of the hall! A rider on it!'], ['KADDO', 'There. On the war beast. That is Ul-Sarrak.'], ['QUELL', 'Bring him down and this is over.']],
    sarrakFoot: [['{S}', 'The beast is down! He is on his feet!'], ['KADDO', 'He walks now. Finish it.']],
    o6: [['KADDO', 'Ul-Sarrak is dead! I saw it with my eyes!'], ['QUELL', 'They will come back down the galleries for the hall. Hold it.'], ['{S}', 'Everything left in the rock is coming at us!']],
    holdWave: [['{S}', 'Out of the {DIR} gallery!'], ['KADDO', 'More from the {DIR} gallery. Hold!']],
    supply: [['QUELL', 'Redwell tiltrotor over you. Crate going down on the green smoke.'], ['QUELL', 'Supply crate on the way. Look for the green smoke.']],
    supplyTaken: [['MULE', 'Drums topped up. Rockets racked.'], ['MULE', 'Reloaded. That will help.']],
    hostLow: [['KADDO', 'Too many of my people on the crust. We need your iron in front.']],
    allyDown: [['ALLY', 'A Tesh falls. Keep going.'], ['ALLY', 'We lose a spear.'], ['TESH', 'Brother down!']],
    allySquadGone: [['ALLY', '{SQ}, all of them. They walk with the dead now.'], ['QUELL', 'We lost {SQ}.']],
    win: [['KADDO', 'Vashkar is broken. The horns are quiet.'], ['ISHA', 'I am old, and I did not think I would hear this hold silent. Bring my people home.'], ['QUELL', 'Redwell to all teams. It is over. Vashkar is ours.']],
    lose: [['QUELL', 'Everybody back to the lander. We will come again.'], ['KADDO', 'We go back. Not for long.']],
    ambient: [['KADDO', 'My people have looked at this mesa from far away all their lives.'], ['{S}', 'Never thought I would walk up to the front door of this place.'], ['MULE', 'Red rock, red sand, red everything.'], ['QUELL', 'Redwell is listening. Every one of us.']],
  },
  auxAt: () => ({ x: VK.DZ.x - 180, y: VK.DZ.y + 140 }),
  // the camp fork's Tesh auxiliaries march with the war host (steerHost sets every Tesh band's goal)
  auxGoal: sq => (sq.goal ? { x: sq.goal.x, y: sq.goal.y, mode: sq.goal.mode, r: sq.goal.r } : null),
  map() {
    const cave = vkCave(), cl = vkCliff;
    const salt = [[[160, 560], [700, 470], [1300, 500], [1900, 460], [2270, 600], [2300, 1180], [2180, 1420], [1700, 1500], [1200, 1560], [700, 1500], [270, 1420], [120, 1100]]];
    const rocks = [[790, 900], [1610, 980], [1240, 1290], [480, 1250], [1930, 1260], [1050, 640], [1500, 700]];
    const obst = [[VK.L.x, VK.L.y, 50], ...rocks.map(([x, y]) => [x, y, 22]), ...VK_PILLARS.map(([x, y]) => [x, y, 17]), ...VK_CISTERNS.map(([x, y]) => [x, y, 27])];
    return desertSpec({ w: 2400, h: 3400, seed: 31599, salt, dunes: 1, wind: 0.3, cave,
      clear: [[VK.DZ.x, VK.DZ.y, 230, 'pan'], [VK.FOOTW.x, VK.FOOTW.y, 150, 'camp'], [VK.FOOTE.x, VK.FOOTE.y, 150, 'camp']],
      obst, block: [[VK.L.x, VK.L.y, 40], ...rocks.map(([x, y]) => [x, y, 18]), ...VK_PILLARS.map(([x, y]) => [x, y, 15])],
      covers: [...rocks.map(([x, y]) => ({ x: x - 10, y: y - 26, r: 26 })), { x: 1080, y: 1760, r: 30 }, { x: 1320, y: 1760, r: 30 }],
      scrub: 12, thorns: 8, stones: 220, bones: 8,
      noTree: (x, y, r) => y + r > cl(x) - 30 || hyp(x - VK.DZ.x, y - VK.DZ.y) < 240 + r,
      noDune: (x, y) => y > cl(x) - 60,
      mawNo: (x, y) => y > cl(x) - 110 || hyp(x - VK.DZ.x, y - VK.DZ.y) < 320,
      paint: (g, rnd) => {
        paintDZ(g, VK.DZ, VK.L, 'DZ-V1', -0.35);
        for (const [x, y] of rocks) vkOutcrop(g, x, y, rnd);
        for (const P of [VK.FOOTW, VK.FOOTE]) { for (const [dx, dy, a, c] of [[-80, -20, 0.3, '#6e4e34'], [70, 30, -0.4, '#7a5c3c'], [-30, 60, 1.2, '#84603e']]) dsTent(g, P.x + dx, P.y + dy, a, c, 14); drawFirePit(g, P.x, P.y, 8); }
        vkPaint(g, rnd);
      } });
  },
  setup() {
    const ms = G.ms = { beacon: 0, rocks: [], drops: [], horns: VK.HORNS.map(h => ({ x: h.x, y: h.y, f: 0, done: false, blowT: 0 })), hornsDone: 0, hornT: 14, steerT: 0, waveI: 0, sarrak: null, said: {}, host: [], host0: 1, hostLowSaid: false, shoutT: 0 };
    opsStart(VK.DZ, Math.PI / 2);
    dsAllyVoice('KADDO');
    // the Tesh war host: Kaddo's own spears, three more spear bands, two bands of slingers
    const D = VK.DZ, T = (x, y, o) => spawnTeshBand(x, y, Object.assign({ face: Math.PI / 2, hp: 76 }, o));
    ms.host = [T(D.x - 60, D.y + 150, { n: 6, name: "Kaddo's spears", lead: 'Kaddo', hp: 90 }), T(D.x - 250, D.y + 120, { name: 'Tesh spears' }), T(D.x + 250, D.y + 120, { name: 'Tesh spears' }), T(D.x + 60, D.y + 210, { name: 'Tesh spears' }),
      T(D.x - 150, D.y + 40, { sling: true, name: 'Tesh slingers' }), T(D.x + 150, D.y + 40, { sling: true, name: 'Tesh slingers' })];
    for (const sq of ms.host) sq.vkHost = true;
    ms.host0 = teshAlive(); ms.hostLost = 0;
    // the stone-throwers in their niches on the rim, each with a small crew
    G.groups.rim = { breakAt: 0, fleeTo: 'edge', label: 'throwers', n0: 0, broken: false };
    ms.throwers = VK.THROWX.map((x, i) => vkAddThrower(x, vkCliff(x) + 30, i));
    ms.throwers.forEach((t, i) => varrGroup('crew' + i, { breakAt: 0, label: 'thrower crew', mul: 1.1 }, [['spear', t.x - 26, t.y + 4], ['spear', t.x + 26, t.y + 2], ['archer', t.x, t.y - 26]]));
    // the pan: riders on spinebacks, and two camps at the foot of the mesa
    varrGroup('riders', { breakAt: 0.3, label: 'riders', mul: 1.2 }, [['spine', 1240, 1230, { rider: true }], ['spear', 1150, 1280], ['spear', 1300, 1260], ['spear', 1220, 1300], ['archer', 1230, 1330]]);
    for (const [gid, P] of [['footW', VK.FOOTW], ['footE', VK.FOOTE]]) varrGroup(gid, { breakAt: 0.35, label: 'war camp', mul: 1.2 }, [['spear', P.x - 60, P.y], ['spear', P.x + 60, P.y + 10], ['spear', P.x, P.y + 60], ['spear', P.x - 30, P.y - 50], ['archer', P.x - 100, P.y - 20], ['archer', P.x + 110, P.y + 20], ['pot', P.x, P.y - 20]]);
    // the gate wall across the forecourt mouth, a tower at each end
    ms.gateRing = addWallLine([[930, 1872], [1470, 1872]], { team: 'n', style: 'rstone', gate: { x: 1200, y: 1872, w: 96 }, cx: 1200, cy: 1960 });
    // the great gate is barred from inside: the garrison fights from behind the wall instead of coming out
    for (const sg of ms.gateRing.segs) if (sg.gate) { sg.gate = false; sg.vkGate = true; }
    for (const o of obstacles) if (o.wallE && o.wallE.vkGate) o.pass = null;
    G.groups.gtowers = { breakAt: 0, fleeTo: 'edge', label: 'towers', n0: 0, broken: false };
    ms.gtowers = [dsTower(985, 1902, 'gtowers'), dsTower(1415, 1902, 'gtowers')];
    const F = VK.FORE;
    varrGroup('gate', { breakAt: 0.25, label: 'gate guard', mul: 1.15 }, [['spear', F.x - 120, F.y - 40], ['spear', F.x + 120, F.y - 40], ['spear', F.x, F.y - 50], ['spear', F.x - 60, F.y + 20], ['spear', F.x + 60, F.y + 20], ['spear', F.x - 160, F.y + 60], ['archer', F.x - 90, F.y - 70], ['archer', F.x + 90, F.y - 70], ['archer', F.x, F.y - 75], ['pot', F.x - 30, F.y - 10], ['pot', F.x + 40, F.y - 5]]);
    // the ramp: archers on the landings and ledges, spears on the legs
    varrGroup('ramp', { breakAt: 0.2, label: 'ramp guard', mul: 1.1 }, [['archer', 930, 2172], ['archer', 1482, 2300], ['archer', 916, 2430], ['archer', 1410, 2320], ['spear', 1200, 2130], ['spear', 1210, 2255], ['spear', 1200, 2385], ['pot', 1010, 2190]]);
    // the terraces
    const R = VK.TERR;
    varrGroup('terr', { breakAt: 0.25, label: 'terraces', mul: 1.15 }, [['spear', R.x - 300, R.y], ['spear', R.x - 200, R.y + 40], ['spear', R.x + 220, R.y - 20], ['spear', R.x + 320, R.y + 30], ['spear', R.x - 420, R.y + 20], ['spear', R.x + 440, R.y - 10], ['archer', R.x - 360, R.y - 50], ['archer', R.x + 360, R.y - 50], ['archer', R.x, R.y - 60], ['pot', R.x - 150, R.y - 30], ['pot', R.x + 160, R.y - 30]]);
    // the horn chambers and the hall
    VK.HORNS.forEach((H, i) => varrGroup('horn' + i, { breakAt: 0.25, label: 'horn guard', mul: 1.0 }, [['spear', H.x - 30, H.y - 30], ['spear', H.x + 30, H.y - 30], ['spear', H.x - 30, H.y + 30], ['spear', H.x + 30, H.y + 25], ['archer', H.x, H.y + 40]]));
    const Hh = VK.HALL;
    varrGroup('hall', { breakAt: 0.2, label: 'hall guard', mul: 1.05 }, [['spear', Hh.x - 200, Hh.y + 20], ['spear', Hh.x + 200, Hh.y + 20], ['spear', Hh.x - 100, Hh.y + 70], ['spear', Hh.x + 100, Hh.y + 70], ['spear', Hh.x - 300, Hh.y + 60], ['spear', Hh.x + 300, Hh.y + 60], ['spear', Hh.x, Hh.y + 100], ['archer', Hh.x - 150, Hh.y + 120], ['archer', Hh.x + 150, Hh.y + 120]]);
    // the Deepmaw, somewhere under the pan
    ms.maw = spawnMaw(1200, 1000, { hp: 3400, aggro: 0.7, scriptMiss: true, bite: 0.5, fleeFrac: 0.14, roamR: 650 });
    ms.n0 = G.ents.filter(e => e.team === 'n' && !e.dead && !e.fixed).length;
  },
  start() { for (const l of this.lines.start) sayLine(l, 2); },
  foesAlive() { let n = 0; for (const e of G.ents) if (e.team === 'n' && !e.dead && !e.fixed) n++; return n + G.spawnQ.length; },
  lead() { const m = G.mech; if (m && !m.dead && !m.absent && !m.downed) return m; const sq = G.squads.find(alive); return sq ? squadCenter(sq) : VK.DZ; },
  // where the Tesh go at each stage (bands split across the stage's points); auxiliaries from the brief join in
  steerHost() {
    const ms = G.ms, o = G.obj, L = this.lead();
    const bands = (G.allies || []).filter(sq => sq.tesh && alive(sq));
    let pts, mode = 'push', r = 70;
    if (o === 0) {
      const live = ms.throwers.filter(t => !t.dead);
      if (L.y < 1250) { pts = [[L.x - 170, L.y + 40], [L.x + 170, L.y + 40], [L.x, L.y + 110], [L.x - 90, L.y - 30], [L.x + 90, L.y - 30], [L.x, L.y - 80]]; mode = 'hold'; r = 60; }
      else pts = [[VK.FOOTW.x, VK.FOOTW.y], [VK.FOOTE.x, VK.FOOTE.y], ...live.map(t => [t.x, t.y - 120]), [L.x, L.y + 80]];
    } else if (o === 1) { pts = [[1060, 1740], [1340, 1740], [1200, 1700], [900, 1690], [1500, 1690]]; mode = 'hold'; r = 90; }
    else if (o === 2) { const P = G.ents.some(e => vkOurs(e) && e.y > 2250) ? [[1200, 2470], [1100, 2530], [1300, 2540]] : G.ents.some(e => vkOurs(e) && e.y > 2000) ? [[1220, 2260], [1150, 2330], [1240, 2200]] : [[1150, 1990], [1260, 1990], [1200, 2060]]; pts = P; }
    else if (o === 3) { const open = ms.horns.filter(h => !h.done); pts = (open.length ? open : ms.horns).map(h => [h.x, h.y - 40]); }
    else pts = [[1060, 3110], [1340, 3110], [1200, 3060], [980, 3170], [1420, 3170]];
    bands.forEach((sq, i) => { const p = pts[i % pts.length]; allyGoal(sq, p[0] + (sq.sling ? (i % 2 ? 40 : -40) : 0), p[1] + (sq.sling ? -50 : 0), sq.sling && mode === 'push' ? 'hold' : mode, r); });
  },
  throwerStep(dt) {
    const ms = G.ms;
    for (const t of ms.throwers) {
      if (t.dead) continue;
      t.arm = Math.max(0, (t.arm || 0) - dt * 1.4);
      if (!t.seen && cellVisible(t.x, t.y - 30)) t.seen = true;
      if ((t.cd -= dt) > 0) continue;
      // targets: anything of ours or the Tesh out on the pan within reach, the walker more often than not
      const cand = G.ents.filter(e => e.team === 'p' && !e.dead && !e.downed && !e.fixed && (e.kind === 'mech' || e.kind === 'soldier' || e.kind === 'veh' || e.kind === 'pony') && !vkInHold(e.x, e.y) && e.y > 520 && hyp(e.x - t.x, e.y - t.y) < 1000);
      if (!cand.length) { t.cd = 2; continue; }
      const m = cand.find(e => e.kind === 'mech'), tg = m && Math.random() < 0.6 ? m : pick(cand), lead = 0.8;
      t.cd = rr(8, 11);
      vkLob(t, tg.x + (tg.vx || 0) * lead + rr(-46, 46), tg.y + (tg.vy || 0) * lead + rr(-46, 46));
    }
    vkRockStep(dt);
  },
  onThrowerDown() { if (M !== this) return; const left = G.ms.throwers.filter(t => !t.dead).length; if (left > 0) sayKey('throwerDown', {}, 2); },
  // live horns blow in turn: each blast sends a war band out of the deep galleries (unless the hold is already full)
  hornStep(dt) {
    const ms = G.ms;
    for (const h of ms.horns) h.blowT = Math.max(0, h.blowT - dt * 0.4);
    if (G.obj < 2 || G.obj > 3) return;
    for (const h of ms.horns) {
      if (h.done) continue;
      const on = G.ents.some(e => vkOurs(e) && hyp(e.x - h.x, e.y - h.y) < 62), hot = G.ents.some(e => isFoe(e) && e.kind !== 'maw' && hyp(e.x - h.x, e.y - h.y) < 85);
      if (on && !hot) h.f = Math.min(1, h.f + dt / 6);
      if (h.f >= 1) { h.done = true; ms.hornsDone++; sayKey('hornDown', {}, 2); sfx('crack', 1, h.x, h.y); for (let i = 0; i < 8; i++) fx({ type: 'puff', x: h.x + rr(-14, 14), y: h.y + rr(-14, 14), r: rr(4, 8), c: '200,180,150', life: 0.9, vx: rr(-30, 30), vy: rr(-30, 30), drag: 0.1 }); }
    }
    if ((ms.hornT -= dt) > 0) return;
    ms.hornT = G.obj === 2 ? 45 : 32;
    const open = ms.horns.filter(h => !h.done); if (!open.length) return;
    const h = pick(open); h.blowT = 1; sfx('vhorn', 1, h.x, h.y); sayKey('horn', {}, 1);
    if (this.foesAlive() < 160) { const L = this.lead(); varrWave(VK.DEEP, (G.obj === 2 ? 0 : 1) + open.length, { gid: 'hw' + Math.round(G.t), target: { x: L.x, y: L.y }, mix: { spear: 6, archer: 2, pot: 1 }, breakAt: 0.3 }); }
  },
  update(dt) {
    const ms = G.ms;
    if ((ms.steerT -= dt) <= 0) { ms.steerT = 0.6; this.steerHost(); }
    this.throwerStep(dt); this.hornStep(dt); h5DropStep();
    // the bands that broke fall back into the rock, not out onto the pan
    for (const e of G.ents) if (e.team === 'n' && e.flee && !e.vkFlee && !e.dead && vkInHold(e.x, e.y)) { e.vkFlee = true; e.fleeTo = { x: e.x < 1200 ? -30 : 2430, y: 3240 }; }
    if (!ms.hostLowSaid && G.obj <= 1 && teshAlive() < ms.host0 * 0.3) { ms.hostLowSaid = true; sayKey('hostLow', {}, 2); }
    if (G.obj === 0 && ms.throwers.every(t => t.dead)) completeObj();
    if (G.obj === 1) {
      if ((ms.shoutT -= dt) <= 0 && G.ents.some(e => vkOurs(e) && hyp(e.x - VK.GATE.x, e.y - VK.GATE.y) < 320)) { ms.shoutT = 70; sayKey('shout', {}, 1); sfx('vhorn', 0.5, VK.FORE.x, VK.FORE.y); }
      if (ms.gateRing.segs.some(s => s.dead)) { if (!ms.said.breach) { ms.said.breach = 1; sayKey('breach', {}, 3); } completeObj(); }
    }
    if (G.obj === 2 && G.ents.some(e => vkOurs(e) && e.y > 2548 && e.y < 2722 && Math.abs(e.x - 1200) < 560)) completeObj();
    if (G.obj === 3 && ms.hornsDone >= 3) completeObj();
    if (G.obj === 4 && beaconStep(ms, VK.HALL, 80, dt, 30)) completeObj();
    if (G.obj === 5) {
      const s = ms.sarrak;
      if (s && s.dead && !s.isBeast) completeObj();
      // a beast that fell without its rider climbing down still ends it
      else if (s && s.dead && s.isBeast && G.t - (s.deadT || (s.deadT = G.t)) > 1.5) completeObj();
    }
    if (G.obj === 6) {
      const el = G.t - ms.o6T, plan = [[4, 0, 7], [22, 1, 8], [40, 0, 9], [55, 1, 8], [70, 2, 10]];
      while (ms.waveI < plan.length && el >= plan[ms.waveI][0]) {
        const [, side, n] = plan[ms.waveI]; ms.waveI++;
        const pts = side === 2 ? VK.DEEP : [VK.DEEP[side]];
        if (this.foesAlive() < 215) varrWave(pts, n, { gid: 'hold' + ms.waveI, target: VK.HALL, mix: { spear: 6, archer: 2, pot: 1 }, breakAt: 0.25 });
        sayKey('holdWave', { DIR: side === 2 ? 'east and west' : side === 0 ? 'west' : 'east' }, 2); sfx('vhorn', 0.8, pts[0][0], pts[0][1]);
      }
      if (el >= 90) endGame(true);
    }
  },
  onObj(i) {
    const ms = G.ms; ms['o' + i + 'T'] = G.t; ms.beacon = 0;
    sayKey('o' + i, {}, 2);
    if (i === 1) h5Drop(VK.APPROACH.x - 60, VK.APPROACH.y - 160);
    if (i === 2) ms.hornT = 18;
    if (i === 3) { h5Drop(VK.TERR.x, VK.TERR.y - 20); ms.hornT = Math.min(ms.hornT, 12); }
    if (i === 5) {
      // Ul-Sarrak rides out from behind the dais on the biggest spineback in the Ember Sea, his horn-blowers round him
      const D = VK.DAIS, s = spawnNative('spine', D.x, D.y - 10, 'sarrak', { rider: true, alert: true });
      G.groups.sarrak = { breakAt: 0, fleeTo: 'edge', label: 'Ul-Sarrak', n0: 1, broken: false };
      s.hp = s.maxHp = 1500; s.barW = 64; s.mmS = 9; s.isBeast = true; s.name = 'Ul-Sarrak'; ms.sarrak = s;
      const guard = []; for (let k = 0; k < 4; k++) guard.push(['spear', D.x + [-160, 160, -90, 90][k], D.y - 30]);
      guard.push(['archer', D.x - 120, D.y], ['archer', D.x + 120, D.y]);
      varrGroup('sarrakG', { breakAt: 0, label: 'horn-blowers', mul: 1.0 }, guard);
      for (const e of G.ents) if ((e.group === 'sarrak' || e.group === 'sarrakG') && !e.dead) alertNative(e, VK.HALL.x, VK.HALL.y - 40);
      sfx('vhorn', 1, D.x, D.y); sfx('roar', 0.8, D.x, D.y);
    }
    if (i === 6) for (const gid of ['sarrakG', 'hall']) if (G.groups[gid]) breakGroup(gid, true);
  },
  // between passes the Deepmaw lies still a while: it hunts the pan, it does not camp on the walker
  onMawDive(mw) { if (M === this) mw.rest = rr(22, 30); },
  onRiderDown(sp, c) {
    if (M !== this || sp !== G.ms.sarrak) return;
    c.hp = c.maxHp = 420; c.barW = 46; c.isBeast = false; c.name = 'Ul-Sarrak'; G.ms.sarrak = c; G.groups.sarrak.n0++;
    sayKey('sarrakFoot', {}, 3);
  },
  marker() {
    const ms = G.ms, L = this.lead();
    switch (G.obj) {
      case 0: { const t = ms.throwers.filter(t => !t.dead).sort((a, b) => hyp(a.x - L.x, a.y - L.y) - hyp(b.x - L.x, b.y - L.y))[0]; return t ? { x: t.x, y: t.y, r: 40, label: 'STONE-THROWER' } : null; }
      case 1: return { x: VK.GATE.x, y: VK.GATE.y, r: 70, label: 'GATE WALL' };
      case 2: return { x: VK.TERR.x, y: VK.TERR.y - 40, r: 90, label: 'TERRACES' };
      case 3: { if (!ms.hornTgt || ms.hornTgt.done) ms.hornTgt = ms.horns.filter(h => !h.done).sort((a, b) => hyp(a.x - L.x, a.y - L.y) - hyp(b.x - L.x, b.y - L.y))[0] || null; const h = ms.hornTgt || VK.HORNS[1]; return { x: h.x, y: h.y, r: 52, label: 'WAR HORN', prog: h.f || undefined }; }
      case 4: return { x: VK.HALL.x, y: VK.HALL.y, r: 80, label: 'GREAT HALL', prog: ms.beacon };
      case 5: { const s = ms.sarrak; return s && !s.dead ? { x: s.x, y: s.y, r: 36, label: 'UL-SARRAK' } : { x: VK.DAIS.x, y: VK.DAIS.y, r: 60, label: 'UL-SARRAK' }; }
      case 6: return { x: VK.HALL.x, y: VK.HALL.y, r: 90, label: 'HOLD THE HALL', prog: clamp((G.t - ms.o6T) / 90, 0, 1) };
    }
    return null;
  },
  sub() {
    const ms = G.ms;
    if (G.obj === 0) { const n = ms.throwers.filter(t => t.dead).length; return { f: n / 3, txt: `${n} of 3 throwers down · Tesh ${teshAlive()}` }; }
    if (G.obj === 1) { const w = ms.gateRing.segs.reduce((m, s) => s.dead ? m : Math.min(m, s.hp / s.maxHp), 1); return { f: w, txt: `weakest stretch ${Math.round(w * 100)}%` }; }
    if (G.obj === 2) return { f: 0, txt: `${groupLeft('ramp') + groupLeft('terr')} on the ramp and terraces` };
    if (G.obj === 3) return { f: ms.hornsDone / 3, txt: `${ms.hornsDone} of 3 horns silenced` };
    if (G.obj === 4) return beaconSub(ms);
    if (G.obj === 5) { const s = ms.sarrak; return { f: s ? clamp(s.hp / s.maxHp, 0, 1) : 1, txt: s && s.isBeast ? 'Ul-Sarrak rides' : 'Ul-Sarrak on foot' }; }
    if (G.obj === 6) { const k = clamp((G.t - ms.o6T) / 90, 0, 1); return { f: k, txt: `holding ${Math.floor(k * 100)}% · ${this.foesAlive()} Varr left in the rock` }; }
    return null;
  },
  fail() { return G.obj <= 1 && G.t > 5 && teshAlive() === 0; },
  ledger(win) { return [['Concession bounty on Vashkar Hold', win ? 520000 : 0], ['Bounty', G.kills * 800]]; },
  endStat(ms) { const D = G.ds || { teshLost: 0 }; return `<div><dt>Tesh losses</dt><dd>${(ms.hostLost || 0) + D.teshLost} of ${ms.host0}</dd></div><div><dt>War horns</dt><dd>${ms.hornsDone} of 3 silenced</dd></div><div><dt>Throwers</dt><dd>${ms.throwers.filter(t => t.dead).length} of 3 broken</dd></div>`; },
  scout: () => [VK.GATE, VK.FOOTW, VK.FOOTE],
  drawExtra() {
    const ms = G.ms; if (!ms || !ms.throwers) return;
    for (const t of ms.throwers) if (!t.dead && t.x > V.x0 - 40 && t.x < V.x1 + 40 && t.y > V.y0 - 40 && t.y < V.y1 + 40) vkDrawThrower(t, false);
    for (const h of ms.horns) vkDrawHorn(h);
    h5DrawDrops();
    vkDrawRocks();
  },
};
dsReg('d_hold', { title: 'Storm Vashkar Hold', client: 'tesh', type: 'ASSAULT', tier: 3, big: true,
  blurb: 'Vashkar Hold, cut into the great red mesa above the Salt Pan, is where every Varr raid on Redwell and the Tesh has been called from. The Tesh war host marches on it and asks us to walk in front. Cross the pan under the stone-throwers, break the gate wall, fight up through the terraces and galleries, and bring down Ul-Sarrak in his great hall.',
  pay: '520,000 cr + 800 a kill', req: s => dsDone('d_causeway') && dsRB('cmd') >= 2,
  locked: () => !SAVE.unlimited && dsRB('cmd') < 2 ? 'Needs the Redwell command post at level 2' : '',
  onWin: () => { const D = dsD(); D.flags.vashkar = 1; SAVE.stock.ember = (SAVE.stock.ember || 0) + 60; },
  result: win => win
    ? { t: 'Vashkar Hold has fallen and Ul-Sarrak with it. His hoard came home on the trucks: 60 t of emberite. Varr attacks on Redwell and Kiln Flats are down by half. Dispatch from Redwell: "For the first time in living memory the horns of Vashkar are silent. The Tesh are singing at Isha\'s Well tonight."', k: 'good' }
    : null,
  loseT: 'Vashkar still stands. The Tesh went home with their dead, and the horns on the mesa are louder than ever. The war host will gather again.' });

// in the hold's galleries a Tesh band walks to its goal by the nav graph, not in a straight line through the rock
const _vkTeshThink = teshThink;
teshThink = function (sq) {
  _vkTeshThink(sq);
  if (M && M.id === 'd_hold' && CAVE && sq.goal && !sq.foe && sq.order) { const c = squadCenter(sq); if (!caveLine(c.x, c.y, sq.order.x, sq.order.y, 10)) sq.order = { type: 'hold', x: sq.goal.x, y: sq.goal.y }; }
};

// the barred gate still looks like a gate
const _vkDrawWall = drawWall;
drawWall = function (e, dead) { if (e.vkGate && !dead) { e.gate = true; try { _vkDrawWall(e, dead); } finally { e.gate = false; } return; } _vkDrawWall(e, dead); };

// the war host is Kaddo's to lose: its dead are mourned at Isha's Well, not charged to Redwell's oath (G.ds.teshLost
// moves Tesh loyalty). Only auxiliaries we brought from the brief count there.
const _vkAllyDown = allyDown;
allyDown = function (e) { const D = G && G.ds, n0 = D ? D.teshLost : 0; _vkAllyDown(e); if (D && e.squad && e.squad.vkHost && D.teshLost > n0) { D.teshLost = n0; if (G.ms) G.ms.hostLost = (G.ms.hostLost || 0) + 1; } };

// Where two carved shapes overlap (a ramp leg running along the forecourt, a gallery into a chamber) a big body can stand
// in the union of both while being inside neither one: caveConstrain would push it back into one shape every frame and
// the walker stood still at the seam. In the hold, a body whose whole outline lies in the carved space stays put.
const _vkCaveConstrain = caveConstrain;
caveConstrain = function (e) {
  if (M && M.vkSeams && SPEC.cave && caveClr(e.x, e.y) < e.r + 8) {
    const c = SPEC.cave, r = e.r + 1;
    if (shapeClr(c, e.x, e.y) >= 0) { let ok = true; for (let k = 0; k < 8 && ok; k++) { const a = k * Math.PI / 4; if (shapeClr(c, e.x + Math.cos(a) * r, e.y + Math.sin(a) * r) < 0) ok = false; } if (ok) return; }
  }
  _vkCaveConstrain(e);
};
