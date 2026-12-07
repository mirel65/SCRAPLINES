// ================= Ridge 9: the open cut along the seam =================
// A bare rock ridge runs across the map from west-south-west to east-north-east, and the kythite seam runs along its
// crest. The Oskai camp that sat on the seam was burnt and levelled: its hut rings are scorched circles on the crest at
// the edges of the works, the old beast pen is a ring of charred stakes past the east gate, and the hunters' lean-tos
// down the east trail are ash. The open cut follows the seam: benches stepping down to the floor, the excavator on the
// floor, a conveyor up to the jaw crusher and the screen on the south rim, ore piles for the trucks. The fence follows
// the ridge (the land falls away north and south); the road climbs the south slope from the stream to the south gate,
// and the old ridge trail leaves by the east gate. The surviving Oskai work the benches by hand from a wire pen at the
// west end, under a tower; company hands run the machines.
// Everything is laid out in the ridge's own frame (u along the ridge, v across it, v > 0 downhill to the south) and
// turned into map coordinates with r9P.
const R9L = { C: { x: 850, y: 820 }, rot: -0.22, PIT: [-20, -30] };
const r9P = (u, v) => [R9L.C.x + u * Math.cos(R9L.rot) - v * Math.sin(R9L.rot), R9L.C.y + u * Math.sin(R9L.rot) + v * Math.cos(R9L.rot)];
const r9Ps = pts => pts.map(([u, v]) => r9P(u, v));
const r9Q = (x, y) => { const dx = x - R9L.C.x, dy = y - R9L.C.y, c = Math.cos(R9L.rot), s = Math.sin(R9L.rot); return [dx * c + dy * s, -dx * s + dy * c]; };
const R9L_F = { cx: R9L.C.x, cy: R9L.C.y, gates: [Math.PI / 2, R9L.rot],
  Rf: a => { const b = a - R9L.rot, c = Math.cos(b), s = Math.sin(b); return (1 / Math.sqrt((c / 505) ** 2 + (s / 268) ** 2)) * (1 + 0.025 * Math.cos(3 * b + 0.7) + 0.018 * Math.cos(5 * b + 2)); } };
// the benches of the cut, outer first (half-widths along and across the ridge); the cut grows a bench per drill level
const R9L_BENCH = [[268, 118], [236, 100], [200, 82], [160, 62], [118, 44], [76, 28]];
const r9Benches = lv => R9L_BENCH.slice(lv >= 3 ? 0 : lv === 2 ? 1 : 2);
const R9L_PEN = [[-446, -58], [-388, -112], [-318, -116], [-296, 36], [-326, 104], [-424, 78]];
const R9L_HUTS = [[-400, -52, 15], [-356, -82, 14], [-352, -6, 15], [-404, 34, 14], [-352, 62, 13]];
const R9L_BURNT = [[-150, -178, 16], [40, -196, 15], [170, -170, 14], [-560, 30, 17], [-590, -50, 15], [-620, 60, 14], [640, -70, 15]];
const R9L_CRUSH = [168, 168], R9L_SCREEN = [252, 150], R9L_PILE = [338, 112], R9L_PILE2 = [-160, 162];
const R9L_CAMP = { bunks: [372, -104], mess: [404, 66], gen: [300, -62], mast: [440, -96], tower: [-286, -134], look: [350, -150] };
const R9L_ROAD = [[880, 1724], [866, 1560], [900, 1420], [904, 1300], [868, 1200], [852, 1120], [850, 1040]];
const R9L_STREAM = [[-40, 1520], [300, 1488], [560, 1450], [760, 1430], [904, 1404], [1100, 1440], [1400, 1484], [1740, 1462]];
const R9L_TRUCK = [[880, 1740], [866, 1560], [900, 1420], [904, 1300], [868, 1200], [852, 1110], ...r9Ps([[60, 214], [180, 222], [292, 178]]), ...r9Ps([[300, 214], [160, 230], [70, 230]]), [852, 1110], [866, 1200], [902, 1300], [898, 1420], [862, 1560], [878, 1740]];
defSite('r9', {
  w: 1700, h: 1720, treeN: 230, brushN: 50,
  B: R9L.C, fence: R9L_F,
  struct: (() => { const [x, y] = r9P(R9L.PIT[0] + 30, R9L.PIT[1] + 10); return { x, y, r: 34, hp: 2000 }; })(),
  drawStruct(e) {
    const t = G ? G.t : 0;
    ctx.save(); ctx.translate(e.x, e.y); ctx.rotate(R9L.rot); drawExcavator(0, 0, e.dead ? 0.6 : Math.sin(t * 0.45) * 0.9 - 0.3, e.dead); ctx.restore();
    if (e.lv >= 3) { const [x, y] = r9P(150, -58); ctx.save(); ctx.translate(x, y); ctx.rotate(R9L.rot); drawExcavator(0, 0, e.dead ? -2 : Math.sin(t * 0.37 + 2) * 0.8 + 2.6, e.dead); ctx.restore(); }
  },
  turrets: r9Ps([[-40, -216], [-262, 166], [282, -172]]).map(p => saHug(R9L_F, p, 26)),
  covers: [...r9Ps([[-6, 216], [120, 208]]).map(([x, y]) => ({ x, y, a: Math.PI / 2 + R9L.rot })), ...r9Ps([[-80, -222], [130, -214]]).map(([x, y]) => ({ x, y, a: -Math.PI / 2 + R9L.rot })),
    ...r9Ps([[458, -20]]).map(([x, y]) => ({ x, y, a: R9L.rot + 0.2 })), ...r9Ps([[-282, 132]]).map(([x, y]) => ({ x, y, a: Math.PI * 0.75 + R9L.rot }))],
  floods: [...r9Ps([[-40, -216], [-262, 166], [282, -172]]).map(p => saIn(R9L_F, saHug(R9L_F, p, 26), 18)), r9P(168, 128)],   // (poles against the turrets and the crusher: out of the lanes)
  dirs: ['N', 'W', 'E', 'S'],
  edges: { N: [[620, -24, 140], [1000, -24, 140]], W: [[-24, 1010, 70], [-24, 900, 60]], E: [[1724, 620, 70], [1724, 720, 60]], S: [[620, 1744, 120], [1100, 1744, 120]] },
  mech: [...r9P(70, 150), -Math.PI / 2 + R9L.rot], hold: r9P(-40, -168), healR: 240, exploreR: 520,
  retake: { dz: { x: 868, y: 1572 }, lander: { x: 966, y: 1630 }, mech: [868, 1500], squad: [868, 1552], road: { x: 870, y: 1240 }, wall: { x: 852, y: 1100 }, R: 470,
    ambush: [[['spear', 720, 1250], ['spear', 742, 1270], ['spear', 712, 1278], ['archer', 748, 1236]], [['spear', 1010, 1270], ['archer', 1032, 1286], ['archer', 1004, 1298]]],
    occ: r9Ps([[-150, 0], [0, 60], [150, -60], [-60, -120], [100, 120], [250, 40], [-230, 60], [330, -40], [-120, -150]]), occA: r9Ps([[-40, -210], [-260, -150], [300, -150], [420, 40], [-200, 190]]),
    beast: r9P(40, 30) },
  tour: { mech: [...r9P(90, 196), -Math.PI / 2], squad: r9P(-10, 200), pts: r9Ps([[0, 160], [-240, 110], [-260, -120], [-60, -190], [140, -180], [300, -110], [380, 20], [250, 100], [-100, 120]]) },
  view: { x: 860, y: 818, w: 1120 },
  noTree: noTreeFence(R9L_F, 60, (x, y, r) => { const [u, v] = r9Q(x, y); return Math.abs(v) < 372 + Math.sin(u * 0.013) * 30 + Math.sin(u * 0.041 + 1) * 16 + r * 0.5 || hyp(x - 1330, y - 655) < 70; }),
  base(spec, mode, st) {
    spec.noTree = this.noTree;
    spec.roads.push({ pts: R9L_ROAD, w: 38 });
    spec.streams.push({ pts: R9L_STREAM, w: 44, fords: [], bridges: [[904, 1404]] });
    // the old ridge trail out of the east gate, the footpath west along the crest, and the lookouts' path down the north slope
    spec.trails.push(r9Ps([[490, -45], [620, -40], [720, -20], [880, 10]]), r9Ps([[-515, 0], [-700, 16], [-900, 6]]), r9Ps([[-60, -280], [-40, -420], [-90, -620], [-60, -900]]));
    spec.brushF.push([340, 1180, 46], [1240, 1060, 44], [520, 1620, 46], [1260, 1600, 44], [420, 420, 44], [1240, 330, 46], [160, 640, 40], [1560, 1000, 40]);
    const lv = st.drill || 1;
    const o0 = spec.obst.length;
    for (const [u, v] of [R9L_CRUSH]) spec.obst.push([...r9P(u, v), 32]), spec.block.push([...r9P(u, v), 28]);
    spec.obst.push([...r9P(...R9L_PILE), 26], [...r9P(R9L_CAMP.bunks[0], R9L_CAMP.bunks[1] - 4), 24], [...r9P(R9L_CAMP.bunks[0] + 2, R9L_CAMP.bunks[1] + 12), 18], [...r9P(...R9L_CAMP.mess), 22], [...r9P(...R9L_CAMP.gen), 15], [...r9P(...R9L_CAMP.tower), 13], [...r9P(...R9L_CAMP.look), 13]);
    if (lv >= 2) spec.obst.push([...r9P(...R9L_SCREEN), 20], [...r9P(...R9L_PILE2), 24]);
    if (mode !== 'ruins') for (const [u, v, r] of R9L_HUTS) { spec.obst.push([...r9P(u, v), r + 2]); spec.block.push([...r9P(u, v), r]); }
    saPlug(spec, R9L_F, o0);
    // loose boulders on the crest outside the wire
    for (const [u, v, r] of [[-640, -150, 22], [-720, 140, 26], [-820, -90, 20], [620, 170, 24], [700, -190, 22], [820, 120, 20], [-520, 200, 18]]) { spec.obst.push([...r9P(u, v), r * 0.9]); spec.block.push([...r9P(u, v), r * 0.8]); }
  },
  paint(g, st, ruins) {
    const lv = st.drill || 1, rnd = mulberry32(9118), C = R9L.C;
    // ---- the ridge: bare rock along the crest, scree and ledges falling away north and south
    g.save(); g.translate(C.x, C.y); g.rotate(R9L.rot);
    const edge = (u, s) => s * (400 + Math.sin(u * 0.013) * 30 + Math.sin(u * 0.041 + 1) * 16);
    for (const [k, col] of [[1.32, 'rgba(46,44,36,.45)'], [1.16, 'rgba(58,55,45,.6)'], [1, 'rgba(70,66,54,.85)'], [0.7, 'rgba(78,74,60,.7)'], [0.38, 'rgba(86,81,66,.5)']]) {
      g.fillStyle = col; g.beginPath(); for (let u = -1100; u <= 1100; u += 25) g.lineTo(u, edge(u, -1) * k); for (let u = 1100; u >= -1100; u -= 25) g.lineTo(u, edge(u, 1) * k); g.closePath(); g.fill();
    }
    // strata: the ledges run along the ridge
    g.lineWidth = 1.4; for (let i = 0; i < 46; i++) { const s = rnd() < 0.5 ? -1 : 1, v = s * (150 + rnd() * 230), u0 = -1050 + rnd() * 2000, L = 60 + rnd() * 180; g.strokeStyle = rnd() < 0.5 ? 'rgba(20,18,14,.35)' : 'rgba(150,140,115,.16)'; g.beginPath(); g.moveTo(u0, v); g.quadraticCurveTo(u0 + L / 2, v + (rnd() - 0.5) * 14, u0 + L, v + (rnd() - 0.5) * 10); g.stroke(); }
    // scree runs downhill (across the ridge), and the grit everywhere
    for (let i = 0; i < 420; i++) { const s = rnd() < 0.5 ? -1 : 1, u = -1080 + rnd() * 2160, v = s * (200 + rnd() * 220), L = 6 + rnd() * 16; g.strokeStyle = rnd() < 0.5 ? 'rgba(28,26,21,.4)' : 'rgba(120,112,92,.22)'; g.lineWidth = 1 + rnd() * 1.4; g.beginPath(); g.moveTo(u, v); g.lineTo(u + (rnd() - 0.5) * 4, v + s * L); g.stroke(); }
    for (let i = 0; i < 2600; i++) { const u = -1080 + rnd() * 2160, v = (rnd() - 0.5) * 2 * 380; g.fillStyle = rnd() < 0.5 ? 'rgba(120,112,92,.3)' : 'rgba(22,20,16,.3)'; g.fillRect(u, v, 1.5 + rnd(), 1.5 + rnd()); }
    // the break of slope: a ragged ledge each side of the crest, shadowed below, a pale lip above
    for (const s of [-1, 1]) {
      const lip = u => s * (300 + Math.sin(u * 0.017 + s) * 18 + Math.sin(u * 0.05 + 2 * s) * 7);
      const gr = g.createLinearGradient(0, s * 300, 0, s * 440); gr.addColorStop(0, 'rgba(14,13,10,.55)'); gr.addColorStop(1, 'rgba(14,13,10,0)');
      g.fillStyle = gr; g.beginPath(); for (let u = -1100; u <= 1100; u += 20) g.lineTo(u, lip(u)); for (let u = 1100; u >= -1100; u -= 20) g.lineTo(u, s * 470); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(12,11,9,.75)'; g.lineWidth = 3; g.beginPath(); for (let u = -1100; u <= 1100; u += 20) g.lineTo(u, lip(u) + s * 2); g.stroke();
      g.strokeStyle = 'rgba(170,160,132,.22)'; g.lineWidth = 2; g.beginPath(); for (let u = -1100; u <= 1100; u += 20) g.lineTo(u, lip(u) - s * 2); g.stroke();
      for (let i = 0; i < 70; i++) { const u = -1080 + rnd() * 2160, v = lip(u); g.fillStyle = 'rgba(12,11,9,.6)'; g.beginPath(); g.moveTo(u - 8, v); g.lineTo(u + 8, v); g.lineTo(u + (rnd() - 0.5) * 6, v + s * (10 + rnd() * 22)); g.closePath(); g.fill(); }
    }
    // the crest line: the ridge's backbone, worn pale
    g.strokeStyle = 'rgba(160,150,124,.1)'; g.lineWidth = 60; g.lineCap = 'round'; g.beginPath(); g.moveTo(-1100, 8); g.quadraticCurveTo(-400, -14, 0, 0); g.quadraticCurveTo(500, 12, 1100, -10); g.stroke(); g.lineCap = 'butt';
    g.restore();
    for (const [u, v, r] of [[-640, -150, 22], [-720, 140, 26], [-820, -90, 20], [620, 170, 24], [700, -190, 22], [820, 120, 20], [-520, 200, 18], [-900, 240, 16], [920, -230, 18], [-380, 330, 16], [360, -330, 15]]) { const [x, y] = r9P(u, v); drawBoulder(g, x, y, r, (u + v) | 0); }
    // ---- the compound ground
    paintClearing(g, R9L_F, { seed: 92, out: 80, stumps: 16, grit: 1600, col: '64,60,48' });
    // the old camp, burnt: hut rings on the crest round the cut and past the ends of the wire, the beast pen's stakes, the hunters' lean-tos
    for (const [u, v, r] of R9L_BURNT) { const [x, y] = r9P(u, v); paintBurntHut(g, x, y, r, (u * 7 + v) | 0); }
    { const [px, py] = r9P(600, 70); g.fillStyle = 'rgba(14,12,9,.35)'; g.beginPath(); g.arc(px, py, 48, 0, TAU); g.fill(); for (let i = 0; i < 22; i++) { const a = i / 22 * TAU; if (i % 7 === 3) continue; g.fillStyle = '#1c1712'; g.beginPath(); g.arc(px + Math.cos(a) * 42, py + Math.sin(a) * 42, 2.6, 0, TAU); g.fill(); } }
    for (const [u, v, a] of [[760, -40, 0.5], [800, 30, -0.4]]) { const [x, y] = r9P(u, v); drawLeanTo(g, x, y, a); g.fillStyle = 'rgba(10,9,7,.55)'; g.beginPath(); g.ellipse(x, y, 18, 13, a, 0, TAU); g.fill(); }
    { const [x, y] = r9P(782, 0); drawFirePit(g, x, y, 7); }
    // footpaths the Oskai wore along the crest, still there past the wire
    paintFootpath(g, r9Ps([[-520, 20], [-560, 30], [-600, -40], [-650, -20]]), 8, 'rgba(84,72,52,.5)'); paintFootpath(g, r9Ps([[520, 0], [600, 60], [700, 20], [782, 0]]), 8, 'rgba(84,72,52,.5)');
    // ---- the open cut, laid out along the seam (in the ridge's frame)
    g.save(); g.translate(C.x, C.y); g.rotate(R9L.rot); g.translate(R9L.PIT[0], R9L.PIT[1]);
    const benches = r9Benches(lv), benchPts = (rx, ry, seed) => { const r2 = mulberry32(seed), out = []; for (let k = 0; k < 72; k++) { const a = k / 72 * TAU, c = Math.cos(a), s = Math.sin(a), sq = Math.pow(Math.abs(c), 0.7) * Math.sign(c), sy = Math.pow(Math.abs(s), 0.8) * Math.sign(s), j = 1 + (r2() - 0.5) * 0.03 + Math.sin(a * 3 + seed) * 0.03; out.push([sq * rx * j, sy * ry * j]); } return out; };
    { const gr = g.createRadialGradient(0, 0, 40, 0, 0, benches[0][0] + 50); gr.addColorStop(0, 'rgba(30,28,25,.6)'); gr.addColorStop(1, 'rgba(30,28,25,0)'); g.fillStyle = gr; g.beginPath(); g.ellipse(0, 0, benches[0][0] + 50, benches[0][1] + 40, 0, 0, TAU); g.fill(); }
    benches.forEach(([rx, ry], i) => {
      const pts = benchPts(rx, ry, 41 + i * 9);
      g.fillStyle = 'rgba(0,0,0,.42)'; polyPath(g, pts.map(([x, y]) => [x + 5, y + 9])); g.fill();
      g.fillStyle = ['#4a4740', '#44413a', '#3e3b35', '#383530', '#322f2b', '#2c2a26'][Math.min(5, i + 6 - benches.length)]; polyPath(g, pts); g.fill();
      g.strokeStyle = 'rgba(170,160,135,.2)'; g.lineWidth = 2; polyPath(g, pts.map(([x, y]) => [x, y - 1])); g.stroke();
      const r2 = mulberry32(60 + i); for (let k = 0; k < 70; k++) { const [px, py] = pts[(r2() * pts.length) | 0], d = 2 + r2() * 10, a = Math.atan2(py, px); g.fillStyle = r2() < 0.5 ? '#4f4b42' : '#24221e'; g.beginPath(); g.arc(px - Math.cos(a) * d, py - Math.sin(a) * d, 1.2 + r2() * 2, 0, TAU); g.fill(); }
      // drill holes in rows along each bench: the next blast
      if (i % 2 === 0 && !ruins) { g.fillStyle = 'rgba(12,11,10,.7)'; for (let k = -rx * 0.6; k < rx * 0.6; k += 14) { g.beginPath(); g.arc(k, -ry + 10 + (i ? 2 : 0), 1.6, 0, TAU); g.fill(); } }
    });
    // the seam: violet kythite showing along the floor, the way the ridge runs
    g.lineCap = 'round'; g.strokeStyle = ruins ? '#3e3a48' : '#5c5470'; g.lineWidth = 9; g.beginPath(); g.moveTo(-110, 8); g.quadraticCurveTo(-30, -12, 30, 2); g.quadraticCurveTo(80, 12, 120, -6); g.stroke();
    g.strokeStyle = 'rgba(126,119,141,.8)'; g.lineWidth = 3; g.stroke();
    g.fillStyle = '#8a82a0'; for (let i = 0; i < 18; i++) { const t = i / 17, x = -104 + t * 220, y = 6 - Math.sin(t * 6) * 8 - t * 6; g.beginPath(); g.moveTo(x - 2.5, y + 2); g.lineTo(x, y - 4.5); g.lineTo(x + 2.5, y + 2); g.fill(); }
    for (const [x, y] of [[-200, 10], [190, -24], [-160, -50], [150, 40]]) if (Math.abs(x) < benches[0][0] - 20) { g.strokeStyle = 'rgba(110,98,140,.45)'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x - 20, y); g.lineTo(x + 20, y + 4); g.stroke(); }
    g.lineCap = 'butt';
    // the haul ramp down the east end of the cut, with its ruts
    g.lineCap = 'round'; g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 34; g.beginPath(); g.moveTo(benches[0][0] + 30, 70); g.quadraticCurveTo(benches[0][0] - 30, 50, 130, 20); g.lineTo(70, 12); g.stroke();
    g.strokeStyle = '#4a443a'; g.lineWidth = 28; g.stroke(); g.strokeStyle = 'rgba(22,18,14,.45)'; g.lineWidth = 2.5; for (const o of [-7, 7]) { g.beginPath(); g.moveTo(benches[0][0] + 30, 70 + o); g.quadraticCurveTo(benches[0][0] - 30, 50 + o, 130, 20 + o); g.lineTo(70, 12 + o); g.stroke(); }
    g.lineCap = 'butt';
    g.restore();
    // ---- the plant on the south rim: jaw crusher, screen, conveyors, ore piles (ridge frame again)
    g.save(); g.translate(C.x, C.y); g.rotate(R9L.rot);
    { const [cx, cy] = R9L_CRUSH; g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(cx - 30 + 6, cy - 26 + 8, 62, 54); g.fillStyle = ruins ? '#262722' : '#3a3b36'; g.fillRect(cx - 32, cy - 28, 64, 56); g.fillStyle = ruins ? '#1d1e1b' : '#4c4e47'; g.fillRect(cx - 26, cy - 22, 52, 44); g.fillStyle = '#1b1c19'; g.fillRect(cx - 16, cy - 16, 32, 22); g.strokeStyle = '#6a6c63'; g.lineWidth = 1.6; for (let k = -12; k <= 12; k += 6) { g.beginPath(); g.moveTo(cx + k, cy - 16); g.lineTo(cx + k, cy + 6); g.stroke(); } hazard(g, cx - 32, cy - 28, 64, 5); g.fillStyle = 'rgba(220,178,78,.45)'; g.font = '8px "Saira Stencil One", Impact, sans-serif'; g.textAlign = 'center'; g.fillText('CRUSHER', cx, cy + 20); }
    conveyor(g, R9L.PIT[0] + 96, R9L.PIT[1] + 8, R9L_CRUSH[0] - 22, R9L_CRUSH[1] - 26);
    if (lv >= 2 || ruins) { const [sx, sy] = R9L_SCREEN; g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(sx - 22 + 5, sy - 15 + 6, 46, 32); g.fillStyle = ruins ? '#262722' : '#55574d'; g.fillRect(sx - 24, sy - 17, 48, 34); g.strokeStyle = '#2b2c28'; g.lineWidth = 1.2; for (let k = -20; k <= 20; k += 4) { g.beginPath(); g.moveTo(sx + k, sy - 13); g.lineTo(sx + k, sy + 13); g.stroke(); } g.fillStyle = '#8a6a2a'; g.fillRect(sx - 26, sy - 17, 4, 34); g.fillRect(sx + 22, sy - 17, 4, 34); conveyor(g, R9L_CRUSH[0] + 30, R9L_CRUSH[1] - 6, sx - 22, sy); conveyor(g, sx + 22, sy - 6, R9L_PILE[0] - 26, R9L_PILE[1] + 4); }
    else conveyor(g, R9L_CRUSH[0] + 30, R9L_CRUSH[1] - 8, R9L_PILE[0] - 28, R9L_PILE[1] + 6);
    g.restore();
    { const [x, y] = r9P(...R9L_PILE); paintOreHeap(g, x, y, 32, 9); if (lv >= 3) paintOreHeap(g, x - 30, y + 20, 18, 10); }
    if (lv >= 2) { const [x, y] = r9P(...R9L_PILE2); paintOreHeap(g, x, y, 28, 11); g.save(); g.translate(C.x, C.y); g.rotate(R9L.rot); conveyor(g, R9L.PIT[0] - 120, R9L.PIT[1] + 22, R9L_PILE2[0] + 4, R9L_PILE2[1] - 24); g.restore(); }
    // waste rock tipped over the south edge of the crest, below the plant
    for (const [u, v, rx, ry] of [[40, 250, 46, 18], [-90, 256, 34, 14]]) { const [x, y] = r9P(u, v + 84); /* V26: wholly outside the wire */ paintHeap(g, x, y, rx, ry, HEAP_SPOIL, (u + 300) | 0); }
    // the truck yard between the gate and the plant: packed, rutted, with the turnaround by the pile
    paintGravel(g, r9Ps([[10, 240], [10, 190], [120, 196], [230, 192], [330, 158], [372, 176], [330, 230], [150, 246]]), { col: 'rgba(80,74,60,.85)', seed: 93 });
    paintRuts(g, r9Ps([[54, 260], [80, 214], [180, 222], [292, 180]]), 24, 0.4); paintRuts(g, r9Ps([[300, 214], [160, 232], [70, 232], [54, 262]]), 22, 0.3);
    paintMud(g, ...r9P(140, 236), 34, 12, 3);
    // the powder magazine out on the north crest, well away from everything, with its red flag; the blast-hole drill on a bench
    { const [x, y] = r9P(236, -206); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x - 11, y - 7, 26, 20); g.fillStyle = ruins ? '#262722' : '#4f4a3e'; g.fillRect(x - 13, y - 10, 26, 20); g.strokeStyle = '#2b2c28'; g.lineWidth = 1.5; g.strokeRect(x - 13, y - 10, 26, 20); g.fillStyle = 'rgba(160,60,40,.6)'; g.fillRect(x - 13, y - 10, 26, 3); if (!ruins) { g.fillStyle = '#b8402e'; g.beginPath(); g.moveTo(x + 15, y - 12); g.lineTo(x + 25, y - 9); g.lineTo(x + 15, y - 6); g.fill(); } paintSign(g, x, y + 18, 'EXPLOSIVES', R9L.rot); }
    if (!ruins) { const [x, y] = r9P(R9L.PIT[0] - 120, R9L.PIT[1] - 70); g.save(); g.translate(x, y); g.rotate(R9L.rot); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(-12, -6, 30, 16); g.fillStyle = '#2a2a26'; g.fillRect(-14, -9, 30, 5); g.fillRect(-14, 4, 30, 5); g.fillStyle = '#a07a2a'; g.fillRect(-10, -6, 20, 12); g.fillStyle = '#6a6c63'; g.fillRect(8, -2, 16, 3); g.fillStyle = '#2b2c28'; g.beginPath(); g.arc(24, 0, 3, 0, TAU); g.fill(); g.restore(); }
    // water pools on the floor of the cut; a pump lifts it out over the rim
    { const [x, y] = r9P(R9L.PIT[0] - 70, R9L.PIT[1] + 4); g.fillStyle = 'rgba(30,40,40,.8)'; g.beginPath(); g.ellipse(x, y, 22, 9, R9L.rot, 0, TAU); g.fill(); g.strokeStyle = 'rgba(150,170,160,.15)'; g.lineWidth = 1; g.beginPath(); g.ellipse(x - 4, y - 1, 12, 4, R9L.rot, 0, TAU); g.stroke(); if (!ruins) { g.fillStyle = '#3a3b36'; g.fillRect(x + 22, y - 6, 12, 10); paintPipe(g, [[x + 34, y], ...r9Ps([[R9L.PIT[0] - 20, 60], [R9L.PIT[0] - 30, 150], [R9L.PIT[0] - 40, 262]])], 2.5); } }
    // core trays from the survey, stacked by the camp
    if (!ruins) for (let k = 0; k < 4; k++) { const [x, y] = r9P(266 + k * 12, -20 + (k % 2) * 4); g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(x - 4, y - 8, 11, 19); g.fillStyle = '#6b5434'; g.fillRect(x - 5, y - 9, 10, 18); g.fillStyle = '#5c5470'; for (let j = 0; j < 3; j++) g.fillRect(x - 3, y - 7 + j * 6, 6, 3); }
    // the bench ladders and the pickers' baskets on the floor of the cut
    if (!ruins) { for (const [u, v] of [[-150, -10], [-70, 40], [-120, -60], [40, 30]]) { const [x, y] = r9P(u + R9L.PIT[0], v + R9L.PIT[1]); for (let k = 0; k < 3; k++) { g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.arc(x + k * 7 + 1, y + 2, 3.4, 0, TAU); g.fill(); g.fillStyle = '#6b5434'; g.beginPath(); g.arc(x + k * 7, y, 3.4, 0, TAU); g.fill(); g.fillStyle = '#6d6580'; g.beginPath(); g.arc(x + k * 7, y, 1.8, 0, TAU); g.fill(); } } }
    // ---- the labour pen at the west end: wire, a tower over it, the huts the survivors put up again
    const pen = r9Ps(R9L_PEN), hr = mulberry32(19);
    paintGravel(g, pen, { col: 'rgba(56,48,36,.85)', seed: 94 });
    for (const P of [[[-376, -20], [-400, -52]], [[-376, -20], [-356, -82]], [[-376, -20], [-352, -6]], [[-376, -20], [-404, 34]], [[-376, -20], [-352, 62]], [[-376, -20], [-306, -40], [-240, -30], [-160, -20]]]) paintFootpath(g, r9Ps(P), 8);
    for (const [u, v, r] of R9L_HUTS) { const [x, y] = r9P(u, v); if (ruins) paintBurntHut(g, x, y, r); else drawHut(g, x, y, r, hr); }
    { const [x, y] = r9P(-378, -20); drawFirePit(g, x, y, 7); if (!ruins) { paintPots(g, x + 18, y + 10, 3, 5); paintDrums(g, ...r9P(-320, 80), 2, 6, '#4a5a5a'); } }
    paintWirePen(g, pen, 2);
    paintWatchtower(g, ...r9P(...R9L_CAMP.tower), 1, ruins);
    paintSign(g, ...r9P(-262, 92), 'LABOUR CAMP · NO ENTRY', R9L.rot);
    // ---- the company camp at the east end: bunkhouse, mess, generator, radio, the east lookout tower
    paintGravel(g, r9Ps([[290, -150], [440, -150], [470, -40], [470, 110], [380, 120], [300, 20]]), { col: 'rgba(76,70,56,.8)', seed: 95 });
    paintHut(g, ...r9P(...R9L_CAMP.bunks), 74, 34, R9L.rot, { col: '#5f6152', label: 'BUNKS', ruins, rust: true });
    paintTent(g, ...r9P(...R9L_CAMP.mess), 52, 34, R9L.rot + 0.05, '#5a5a44', ruins);
    paintGen(g, ...r9P(...R9L_CAMP.gen), R9L.rot, ruins); paintDrums(g, ...r9P(R9L_CAMP.gen[0] - 34, R9L_CAMP.gen[1] + 10), 6, 7, '#5a5c46');
    paintMast(g, ...r9P(...R9L_CAMP.mast), 30);
    paintWatchtower(g, ...r9P(...R9L_CAMP.look), 1, ruins);
    { const [x, y] = r9P(...R9L_CAMP.gen); g.strokeStyle = '#1b1c18'; g.lineWidth = 2; g.beginPath(); g.moveTo(x - 12, y + 6); const [cx, cy] = r9P(R9L_CRUSH[0] + 30, R9L_CRUSH[1] - 30); g.quadraticCurveTo((x + cx) / 2 - 20, (y + cy) / 2, cx, cy); g.stroke(); }
    if (!ruins) { withCtx(g, () => { const [jx, jy] = r9P(350, 0); drawJeep(jx, jy, R9L.rot + Math.PI / 2); }); paintWashLine(g, ...r9P(330, -140), ...r9P(410, -150), 93); }
    paintCrates(g, ...r9P(250, -100), 5, 31); paintCrates(g, ...r9P(-200, 120), 4, 32); paintDrums(g, ...r9P(230, 100), 5, 33, '#6a5a3a');
    withCtx(g, () => { const [x, y] = r9P(210, 60); drawProp({ k: 'tires', x, y }); const [px, py] = r9P(-60, 150); drawProp({ k: 'pallets', x: px, y: py }); });
    paintFootpath(g, r9Ps([[300, -100], [240, -80], [200, -110], [150, -150]]), 8); paintFootpath(g, r9Ps([[-240, 140], [-150, 200], [-20, 210]]), 8);
    // signs
    paintSign(g, ...r9P(110, 300), 'RIDGE 9 · SCRAPLINE MINING', R9L.rot);
    paintSign(g, ...r9P(R9L_CRUSH[0], R9L_CRUSH[1] - 46), 'KEEP OFF THE BELT', R9L.rot);
    paintSign(g, ...r9P(-40, -146), 'BLASTING · HORN THREE TIMES', R9L.rot);
    { const [x, y] = r9P(R9L.PIT[0] - 30, R9L.PIT[1] + 120); paintStencil(g, 'RIDGE 9', x, y, 16, R9L.rot, 'rgba(220,178,78,.32)'); }
    if (ruins) for (let i = 0; i < 12; i++) { const [x, y] = r9P(-300 + rnd() * 700, -150 + rnd() * 320); paintBurntHut(g, x, y, 10 + rnd() * 14, 500 + i); }
  },
  live(t, st, still) {
    { const [x, y] = r9P(-378, -20); drawSmokeWisp(x, y, t, 0); }
    { const [x, y] = r9P(R9L_CAMP.mess[0] + 20, R9L_CAMP.mess[1] - 10); drawSmokeWisp(x, y, t, 0.5); }
    drawPennant(...r9P(R9L_CAMP.mast[0], R9L_CAMP.mast[1] - 2), t);
    // dust off the crusher while it runs
    if (!still && st && st.status !== 'overrun') { const [x, y] = r9P(...R9L_CRUSH); for (let k = 0; k < 3; k++) { const f = (t * 0.4 + k / 3) % 1; ctx.fillStyle = `rgba(150,140,120,${0.16 * (1 - f)})`; ctx.beginPath(); ctx.arc(x + f * 30, y - 10 - f * 24, 8 + f * 16, 0, TAU); ctx.fill(); } }
  },
  life: {
    threatR: 480, pen: [...r9P(-374, -6), 52], shelters: [r9P(R9L_CAMP.bunks[0], R9L_CAMP.bunks[1] + 26), r9P(R9L_CAMP.mess[0], R9L_CAMP.mess[1] - 20)],
    actors: [
      // pickers on the benches, breaking kythite out by hand
      { k: 'oskai', at: [...r9P(-170, -60), Math.PI / 2 + R9L.rot], act: 'hammer' }, { k: 'oskai', at: [...r9P(-110, -84), Math.PI / 2 + R9L.rot], act: 'dig' },
      { k: 'oskai', at: [...r9P(-60, 30), -Math.PI / 2 + R9L.rot], act: 'hammer' }, { k: 'oskai', at: [...r9P(80, -80), Math.PI / 2 + R9L.rot], act: 'dig', lv: 2 },
      { k: 'oskai', at: [...r9P(-230, -20), R9L.rot], act: 'dig', lv: 3 },
      // the basket gang: from the benches to the tail of the belt
      ...[0, 0.33, 0.66].map(ph => ({ k: 'oskai', path: r9Ps([[-170, -40], [-120, -20], [-20, -10], [60, -14]]), v: 14, carry: 'ore', load: 'back', stops: { 0: [4, 'dig', Math.PI / 2 + R9L.rot], 3: [3, 'idle'] }, ph })),
      // breaking the oversize at the ore pile
      { k: 'oskai', at: [...r9P(R9L_PILE[0] - 40, R9L_PILE[1] - 34), 0.4], act: 'hammer' }, { k: 'oskai', at: [...r9P(R9L_PILE[0] + 30, R9L_PILE[1] - 30), 2.4], act: 'hammer', lv: 2 },
      // in the pen: the cook, and one carrying water from the drums
      { k: 'oskai', at: [...r9P(-366, -24), Math.PI], act: 'cook' },
      { k: 'oskai', path: r9Ps([[-320, 70], [-350, 30], [-370, 0]]), v: 12, carry: 'water', load: 'out', stops: { 0: [6, 'idle'], 2: [5, 'idle'] } },
      // the company: the spotter at the excavator, the crusher hand, the screen fitter, the foreman walking the rim
      { k: 'crew', at: [...r9P(-20, 10), -Math.PI / 2], act: 'tally', col: '#a0602c' },
      { k: 'crew', at: [...r9P(R9L_CRUSH[0] - 40, R9L_CRUSH[1]), 0], act: 'wrench', col: '#5d6e7a', hat: '#c9c2ad' },
      { k: 'crew', at: [...r9P(R9L_SCREEN[0], R9L_SCREEN[1] + 26), -Math.PI / 2], act: 'weld', col: '#5d6e7a', hat: '#c9c2ad', lv: 2 },
      { k: 'crew', path: r9Ps([[-240, -140], [0, -150], [200, -120], [260, 40], [80, 100], [-200, 80]]), loop: true, v: 15, stops: { 1: [6, 'tally', Math.PI / 2], 3: [5, 'tally', Math.PI] }, col: '#8a5a2c' },
      { k: 'crew', at: [...r9P(R9L_CAMP.mess[0] + 26, R9L_CAMP.mess[1] - 6), Math.PI], act: 'cook', col: '#c9c2ad', hat: '#c9c2ad', hideIn: true },
      { k: 'crew', at: [...r9P(R9L_CAMP.gen[0], R9L_CAMP.gen[1] + 18), -Math.PI / 2], act: 'wrench', col: '#5d6e7a', hat: '#c9c2ad' },
      { k: 'crew', at: [...r9P(R9L_CAMP.mess[0] - 30, R9L_CAMP.mess[1] + 4), 0], act: 'sit', col: '#7d6a4e', hat: '#6a6c63', hideIn: true },
      // guards: the pen tower, the pen gate, one over the pickers, the east lookout, one walking the north wire
      { k: 'guard', at: [...r9P(...R9L_CAMP.tower), Math.PI * 0.8], act: 'watch' },
      { k: 'guard', at: [...r9P(-270, -24), Math.PI], act: 'watch' },
      { k: 'guard', at: [...r9P(-140, -146), Math.PI / 2 + R9L.rot], act: 'watch' },
      { k: 'guard', at: [...r9P(...R9L_CAMP.look), R9L.rot], act: 'watch' },
      { k: 'guard', path: r9Ps([[-260, -170], [-60, -226], [160, -220], [330, -170]]), v: 14, stops: { 1: [6, 'watch', -Math.PI / 2 + R9L.rot], 3: [5, 'watch', R9L.rot] } },
    ],
    vehicles: [
      { k: 'truck', tk: 'ore', path: R9L_TRUCK, loop: true, v: 42, stops: { 8: [12] }, ph: 0.1 },
      { k: 'truck', tk: 'ore', path: R9L_TRUCK, loop: true, v: 42, stops: { 8: [12] }, ph: 0.6, lv: 2 },
    ],
  },
});
