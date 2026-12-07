// ================= the Jackals: what people on Hesper call the pirate, outlaw and bandit crews. Not one gang, many. =================
// They fight on the same side of the ledger as the Oskai (team 'n'), so morale, alerts, fog and waves all apply,
// but they shoot real bullets back. Their gear is cheap: worse rifles than ours, and one walker that is newer than Old Mule but nowhere near as tough.
NAT.outlaw = { r: 6.5, hp: 42, run: 50, walk: 26, dmg: 0, rate: 0 };
NAT.gunner = { r: 7, hp: 56, run: 44, walk: 24, dmg: 0, rate: 0 };
NAT.hopper = { r: 15, hp: 760, run: 30, walk: 20, dmg: 34, rate: 1.5 };
// the Rook walker: light plate, but enough of it to take about two long bursts from the Mule's cannons
ARMOR.hopper = { bullet: 0.25, kick: 0.25, blast: 0.15, melee: 0.6 };
Object.assign(ARMOR.mech, { gun: 0.8, shell: 0.35 });
Object.assign(ARMOR.rig, { gun: 0.5, shell: 0.25 });
Object.assign(ARMOR.turret, { gun: 0.5, shell: 0.2 });
Object.assign(ARMOR.hauler, { gun: 0.6, shell: 0.3 });
Object.assign(ARMOR.bld, { gun: 0.7, shell: 0.4 });
SPEAKERS.VASKO = { tag: 'VASKO', c: '#d9574c' };
SPEAKERS.JACKAL = { tag: 'JACKAL RADIO', c: '#c4553e' };
const JACKAL_KINDS = new Set(['outlaw', 'gunner', 'hopper', 'goliath', 'jtruck']), RANGED_N = new Set(['archer', 'outlaw', 'gunner']);
const JACKAL_OF = { spear: 'outlaw', archer: 'gunner', beast: 'gunner' };
// their guns: shorter, slower and less accurate than ours
const PGUN = {
  outlaw: { range: 172, dmg: 13, spread: 0.12, pellets: 1, speed: 880, len: 5, w: 1.1, snd: 'rifle', noise: 300, type: 'gun', cd: [2.2, 3.2], aim: 0.7 },
  gunner: { range: 180, dmg: 8, spread: 0.16, pellets: 1, speed: 850, len: 6, w: 1.3, snd: 'mg', noise: 380, type: 'gun', rate: 0.14, burst: 6, pause: [2.2, 3.0], aim: 0.8 },
  hopper: { range: 205, dmg: 15, spread: 0.07, pellets: 1, speed: 900, len: 8, w: 2, snd: 'turret', noise: 450, type: 'shell', rate: 0.26, burst: 5, pause: [1.6, 2.2] },
};
const JACKAL_CARGO = [{ res: 'ore', n: 20 }, { res: 'crude', n: 120 }, { res: 'sand', n: 28 }, { res: 'glass', n: 3 }];
// an Oskai roster becomes a Jackal one: fewer of them, because every one of them has a gun
function jackalList(list) {
  const out = [];
  for (const it of list) { const k = it[0], m = JACKAL_OF[k]; if (!m) { out.push(it); continue; } if (Math.random() < (k === 'beast' ? 1 : k === 'archer' ? 0.6 : 0.62)) out.push([m, ...it.slice(1)]); }
  return out.length ? out : [['outlaw', ...list[0].slice(1)]];
}
// when the Jackals come for Scrapline Main, the heavy slots in a wave are Rook walkers
function foeWave(s, a, b) {
  if (G.foe !== 'jackals') return [...Array(s).fill('spear'), ...Array(a).fill('archer'), ...Array(b).fill('beast')];
  const rooks = M && M.id === 'base' ? Math.min(2, b) : 0;
  return [...Array(Math.max(1, Math.round(s * 0.5))).fill('outlaw'), ...Array(Math.round(a * 0.5) + b - rooks).fill('gunner'), ...Array(rooks).fill('hopper')];
}
// ---------- AI ----------
function jackalFire(n, t, W, mx, my) {
  const a = aimLead(n, t, W.speed); n.reveal = 2.2;
  fireWeapon(n, mx ?? n.x + Math.cos(a) * 10, my ?? n.y + Math.sin(a) * 10, a, W, 1);
}
function updGunman(n, t, dt, de, dx, dy, dc, ang, run) {
  const W = PGUN[n.kind], los = !CAVE || caveLine(n.x, n.y, t.x, t.y, 1);
  n.aimT = n.aimT || 0; n.shotT = (n.shotT || 0) - dt;
  if (de > W.range * 0.9 || !los) { n.aimT = 0; n.burst = 0; moveDir(n, t.x, t.y, run, dt); return; }
  // in range: stand and shoot, shuffling sideways now and then so they are not sitting ducks
  if ((n.shuffleT = (n.shuffleT ?? rr(1, 4)) - dt) <= 0) { n.shuffleT = rr(2.5, 5.5); const s = Math.random() < 0.5 ? -1 : 1, d0 = rr(14, 32); n.shuffle = { x: n.x - dy / dc * d0 * s, y: n.y + dx / dc * d0 * s, t: rr(0.5, 1) }; }
  if (n.shuffle && n.shuffle.t > 0 && !n.burst) { n.shuffle.t -= dt; moveDir(n, n.shuffle.x, n.shuffle.y, run * 0.6, dt, false); }
  n.face = turnTo(n.face, ang, 4 * dt);
  if (n.cd > 0 || Math.abs(angDiff(n.face, ang)) > 0.25) return;
  if (n.aimT < W.aim) { n.aimT += dt; return; }
  if (W.burst) { if (n.shotT <= 0) { n.shotT = W.rate; jackalFire(n, t, W); if (++n.burst >= W.burst) { n.burst = 0; n.aimT = 0; n.cd = rr(W.pause[0], W.pause[1]); } } }
  else { jackalFire(n, t, W); n.aimT = 0; n.cd = rr(W.cd[0], W.cd[1]); }
}
function hopperKick(n, t) {
  damage(t, NAT.hopper.dmg, 'melee', n);
  if (!t.fixed && t.kind !== 'mech' && !t.dead) { const a = Math.atan2(t.y - n.y, t.x - n.x); t.x += Math.cos(a) * 16; t.y += Math.sin(a) * 16; }
  sfx('thud', 0.8, n.x, n.y); G.shake = Math.min(3, G.shake + 1);
}
function updHopper(n, t, tp, nr, dt, de, ang, run) {
  const W = PGUN.hopper, los = !CAVE || caveLine(n.x, n.y, t.x, t.y, 1);
  n.kickCd = (n.kickCd || 0) - dt; n.shotT = (n.shotT || 0) - dt; n.burst = n.burst || 0;
  n.aim = turnTo(n.aim ?? n.face, ang, 2 * dt); n.moving = false;
  if (t.kind === 'wall') { if (de > 8) { moveDir(n, tp.x, tp.y, run, dt, true, nr); n.moving = true; } else if (n.kickCd <= 0) { n.kickCd = NAT.hopper.rate; hopperKick(n, t); } return; }
  if (de > W.range * 0.75 || !los) { moveDir(n, tp.x, tp.y, run, dt, true, nr); n.moving = true; }
  else if (de > 90) { moveDir(n, tp.x, tp.y, run * 0.4, dt, true, nr); n.moving = true; }
  if (n.moving && Math.random() < dt * 3) smoke(n.x - Math.cos(n.aim) * 13, n.y - Math.sin(n.aim) * 13, 3, 10, '46,47,44');
  if (de < 22 && n.kickCd <= 0) { n.kickCd = NAT.hopper.rate; hopperKick(n, t); }
  if (!los || de > W.range || n.cd > 0 || Math.abs(angDiff(n.aim, ang)) > 0.14) { if (n.cd <= 0 && !los) n.burst = 0; return; }
  if (n.shotT <= 0) {
    n.shotT = W.rate; n.side = -(n.side || 1);
    const ca = Math.cos(n.aim), sa = Math.sin(n.aim);
    jackalFire(n, t, W, n.x + ca * 26 - sa * 4 * n.side, n.y + sa * 26 + ca * 4 * n.side); n.reveal = 2.6;
    if (++n.burst >= W.burst) { n.burst = 0; n.cd = rr(W.pause[0], W.pause[1]); }
  }
}
function updJackal(n, t, tp, nr, dt, de, dx, dy, dc, ang, run) {
  if (n.kind === 'hopper') updHopper(n, t, tp, nr, dt, de, ang, run);
  else if (n.kind === 'goliath') updGoliath(n, t, tp, nr, dt, de, ang, run);
  else if (n.kind === 'bulwark') updBulwark(n, t, tp, nr, dt, de, ang, run);
  else updGunman(n, t, dt, de, dx, dy, dc, ang, run);
}
// grenades, rockets and bombs knock a Rook's systems offline for a few seconds; the Goliath only shrugs for a moment
function hopperStun(e) {
  if (G.t < (e.stunImm || 0)) return;
  const big = e.kind === 'goliath' || e.kind === 'bulwark'; e.stun = big ? 1.2 : 2.8; e.stunImm = G.t + (big ? 8 : 4.5); e.burst = 0;
  sfx('clank', 1, e.x, e.y); for (let i = 0; i < 10; i++) fx({ type: 'spark', x: e.x, y: e.y, vx: rr(-1, 1) * 140, vy: rr(-1, 1) * 140, drag: 0.1, life: 0.3, c: '200,220,255', layer: 1 });
  if (M.onHopperStun) M.onHopperStun(e);
}
function stunTick(n, dt) {
  n.stun -= dt; n.moving = false;
  if (Math.random() < dt * 12) fx({ type: 'spark', x: n.x + rr(-12, 12), y: n.y + rr(-12, 12), vx: rr(-60, 60), vy: rr(-60, 60), drag: 0.1, life: 0.25, c: '200,220,255', layer: 1 });
  if (Math.random() < dt * 3) smoke(n.x + rr(-6, 6), n.y + rr(-6, 6), 5, 16, '60,60,58');
}
function killHopper(e) {
  e.dead = true; G.kills++;
  explode(e.x, e.y, 34, 0);
  for (let i = 0; i < 10; i++) fx({ type: 'spark', x: e.x, y: e.y, vx: rr(-1, 1) * 200, vy: rr(-1, 1) * 200, drag: 0.08, life: rr(0.3, 0.6), c: '240,170,90', layer: 1 });
  G.wrecks.push({ kind: 'hopper', x: e.x, y: e.y, face: e.face, aim: e.aim, walk: 0 });
  if (M.onHopperDown) M.onHopperDown(e);
  checkMorale(e.group);
}
// ---------- drawing ----------
function drawGunman(n) {
  shadow(1.5, 2.5, 6.5, 5.5); ctx.rotate(n.face);
  const st = Math.sin((n.walk || 0) * 1.4) * 2, gun = n.kind === 'gunner';
  ctx.fillStyle = '#231d16'; ctx.fillRect(-2 + st, -4.2, 4, 2.6); ctx.fillRect(-2 - st, 1.6, 4, 2.6);
  ctx.strokeStyle = '#121210'; ctx.lineWidth = gun ? 2.8 : 1.9; ctx.beginPath(); ctx.moveTo(1, 2.5); ctx.lineTo(gun ? 14 : 12.5, 2.5); ctx.stroke();
  if (gun) { ctx.fillStyle = '#3a3b36'; ctx.fillRect(4, 3.4, 4, 3.2); }
  ctx.fillStyle = gun ? '#4a4034' : '#5e4b36'; ctx.beginPath(); ctx.ellipse(0, 0, 4.5, 5.9, 0, 0, TAU); ctx.fill();
  if (gun) { ctx.strokeStyle = '#a08a4a'; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(-3, -4.6); ctx.lineTo(2.6, 4.6); ctx.stroke(); }
  ctx.fillStyle = gun ? '#4a4034' : '#5e4b36'; ctx.beginPath(); ctx.ellipse(3, 2.6, 2.4, 1.5, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#7a5a40'; ctx.beginPath(); ctx.arc(0.6, 0, 3.3, 0, TAU); ctx.fill();
  ctx.fillStyle = '#9a3a2a'; ctx.beginPath(); ctx.arc(0.4, 0, 3.5, Math.PI * 0.5, Math.PI * 1.5); ctx.fill(); ctx.fillRect(-4.6, -0.7, 2, 1.4);
}
// the Rook: a cheap, new light walker sold by Kestrel. Wedge hull on two bird legs, twin chin guns, patchwork plating and the Jackal teeth on its back.
function drawHopper(n, wreck) {
  const fl = !wreck && n.stun > 0 && Math.sin((G ? G.t : 0) * 40) > 0;
  shadow(3, 5, 22, 15);
  ctx.save(); ctx.rotate(n.face || 0);
  const st = wreck ? 0 : Math.sin((n.walk || 0) * 0.9) * 6;
  ctx.lineCap = 'round';
  for (const s of [-1, 1]) {
    const fo = st * s;
    ctx.strokeStyle = wreck ? '#1f1d18' : '#3a362c'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-2, s * 5); ctx.lineTo(-9 + fo * 0.4, s * 10); ctx.lineTo(fo, s * 12.5); ctx.stroke();
    ctx.fillStyle = wreck ? '#181712' : '#2b2822'; rrect(ctx, fo - 4, s * 12.5 - 3.5, 12, 7, 2); ctx.fill();
    ctx.fillStyle = '#151410'; ctx.fillRect(fo + 7, s * 12.5 - 3, 3, 1.6); ctx.fillRect(fo + 7, s * 12.5 + 1.4, 3, 1.6);
  }
  ctx.lineCap = 'butt'; ctx.restore();
  ctx.save(); ctx.rotate(n.aim ?? n.face ?? 0);
  for (const s of [-1, 1]) { ctx.fillStyle = wreck ? '#1e1f1c' : '#2c2d29'; rrect(ctx, 8, s * 4 - 1.8, 18, 3.6, 1); ctx.fill(); ctx.fillStyle = '#1a1b18'; ctx.fillRect(24, s * 4 - 2.3, 3, 4.6); }
  ctx.beginPath(); ctx.moveTo(-14, -9); ctx.lineTo(4, -11); ctx.lineTo(15, -6); ctx.lineTo(18, 0); ctx.lineTo(15, 6); ctx.lineTo(4, 11); ctx.lineTo(-14, 9); ctx.lineTo(-17, 0); ctx.closePath();
  const g = ctx.createLinearGradient(-16, -10, 18, 10);
  if (wreck) { g.addColorStop(0, '#2e221a'); g.addColorStop(1, '#16110c'); } else { g.addColorStop(0, '#9a4a2c'); g.addColorStop(0.6, '#7d3a22'); g.addColorStop(1, '#4e2414'); }
  ctx.fillStyle = g; ctx.fill();
  ctx.save(); ctx.clip();
  if (!wreck) {
    ctx.fillStyle = '#4f6460'; ctx.fillRect(-17, -11, 9, 9);
    ctx.fillStyle = '#7d7a62'; ctx.fillRect(-5, 4, 8, 8);
    ctx.fillStyle = 'rgba(226,214,184,.72)'; ctx.beginPath(); ctx.moveTo(-12, -8); for (let k = 0; k <= 4; k++) ctx.lineTo(k % 2 ? -7 : -11, -8 + k * 4); ctx.lineTo(-13, 8); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(40,14,6,.35)'; for (const [x, y] of [[8, -7], [-2, -6], [10, 6]]) { ctx.beginPath(); ctx.ellipse(x, y, 2.4, 1.4, 0.4, 0, TAU); ctx.fill(); }
  }
  ctx.restore();
  ctx.strokeStyle = 'rgba(20,8,4,.5)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(4, -11); ctx.lineTo(4, 11); ctx.moveTo(-6, -10); ctx.lineTo(-6, 10); ctx.stroke();
  ctx.fillStyle = wreck ? '#141414' : '#152022'; rrect(ctx, 8, -4.5, 6, 9, 1.5); ctx.fill();
  if (!wreck) { ctx.fillStyle = 'rgba(160,200,200,.25)'; ctx.fillRect(9, -4, 2, 8); }
  ctx.fillStyle = '#3a3b36'; ctx.beginPath(); ctx.arc(-1, -10.5, 3, 0, TAU); ctx.fill(); ctx.fillStyle = wreck ? '#2a2a20' : '#e8dca0'; ctx.beginPath(); ctx.arc(0.3, -10.5, 1.6, 0, TAU); ctx.fill();
  ctx.fillStyle = '#1d1e1b'; ctx.beginPath(); ctx.arc(-13, 6, 2.6, 0, TAU); ctx.fill();
  if (fl) { ctx.fillStyle = 'rgba(200,220,255,.3)'; ctx.fillRect(-17, -11, 35, 22); }
  ctx.restore();
}
function drawJackalCorpse(f) {
  ctx.fillStyle = 'rgba(70,18,16,.45)'; ctx.beginPath(); ctx.ellipse(-2, -2, 6, 4, 0.5, 0, TAU); ctx.fill();
  ctx.fillStyle = f.kind === 'gunner' ? '#3e362c' : '#4e3f2e'; ctx.beginPath(); ctx.ellipse(0, 0, 5.5, 4, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#7a3a2a'; ctx.beginPath(); ctx.arc(5.5, 1, 3.2, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#121210'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-9, 7); ctx.lineTo(6, 10); ctx.stroke();
}
// ---------- radio: lines that replace the Oskai ones when the Jackals are the enemy ----------
const FOE_LINES = {
  jackals: {
    contact: [['{S}', 'Contact. Jackals, armed.'], ['{S}', 'Shooters in the trees.'], ['{S}', 'Outlaws ahead. They are firing.']],
    beast: [['{S}', 'They have a walker.'], ['MULE', 'Rook walker. Light model.']],
    mechReturn: [['MULE', 'Taking fire. Cannons hot.']],
    flee: [['{S}', 'They are breaking.'], ['{S}', 'Jackals pulling back.']],
    runToCamp: [['{S}', 'Runners heading back to warn the others.']],
    drums: [],
    wave: [['RIG', 'Trucks on the {DIR} track. Jackals.'], ['{S}', 'Outlaws coming in from the {DIR}.'], ['DISPATCH', 'Jackal radio traffic close by. They are coming from the {DIR}.']],
    lastWave: [['DISPATCH', 'Big group coming in. This is the main push.']],
    rigHit: [['RIG', 'They are shooting at the {RIG}.'], ['RIG', 'Rounds hitting the {RIG}. Get them off it.']],
    wallHit: [['{S}', 'Jackals at the fence.'], ['DISPATCH', 'Jackals at the wall.']],
    threat: [['{D}', 'Jackals at the truck. Stopping.'], ['{D}', 'They are shooting at the cab.']],
    haulerHit: [['{D}', 'Rounds through the windshield.'], ['{D}', 'They are shooting up the truck.']],
    logAmbush: [['CHARLIE', 'Ambush. The tree was cut. Jackals on both sides.']],
    defendStart: [['DISPATCH', '{SITE}, Dispatch. Jackal trucks are heading your way. They want the {RIG}.'], ['RIG', 'They have rifles. Use the sandbags and hold until the shift ends.']],
    baseStart: [['DISPATCH', 'Main base, Jackal trucks and walkers on the approach. Everyone on the line.'], ['BRAVO', 'Garrison is up.']],
    cmdHit: [['DISPATCH', 'They are shooting at the command post.']],
  },
};
// ---------- the Jackal camp: up an old logging road, north of the drop zone ----------
const JK = { DZ: { x: 700, y: 1820 }, LANDER: { x: 830, y: 1890 }, CHECK: { x: 980, y: 1180 }, LOOK: { x: 800, y: 860 }, AMB: { x: 1110, y: 930 }, CAMP: { x: 720, y: 430 }, CARGO: { x: 690, y: 400 }, GARAGE: { x: 890, y: 330 }, FORD: { x: 770, y: 620 } };
const JK_TRAIL = [[700, 1740], [730, 1580], [800, 1440], [890, 1330], [962, 1236]];
const JK_ROAD = [[760, 560], [800, 720], [870, 880], [940, 1040], [980, 1200], [1030, 1380], [1120, 1560], [1230, 1760], [1310, 2040]];
const JK_NROAD = [[740, 330], [710, 160], [690, -40]];
const JK_STREAM = [[-40, 1450], [300, 1420], [600, 1468], [800, 1440], [1070, 1470], [1440, 1430]];
const JK_SHACKS = [[560, 430, 52, 36, 0.1], [590, 300, 46, 34, -0.15], [810, 245, 58, 34, 0.05], [880, 470, 50, 34, -0.1], [575, 555, 44, 30, 0.25]];
const JK_WALLS = [[650, 575, -0.2, 64], [800, 600, 0.25, 64], [585, 485, 1.3, 50], [862, 548, -1.2, 50], [950, 1150, 0.5, 56], [1012, 1146, -0.45, 56]];
function shackAt(g, x, y, w, h, a, seed) {
  const rnd = mulberry32(seed); g.save(); g.translate(x, y); g.rotate(a);
  g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(-w / 2 + 5, -h / 2 + 7, w, h);
  const cols = ['#6b4a32', '#5a5c55', '#4f6460', '#7a5a3a', '#55574e'], n = Math.max(2, Math.round(w / 16));
  for (let i = 0; i < n; i++) {
    const x0 = -w / 2 + i * w / n; g.fillStyle = cols[(seed + i) % cols.length]; g.fillRect(x0, -h / 2 + (rnd() - 0.5) * 2, w / n + 1, h);
    g.strokeStyle = 'rgba(0,0,0,.22)'; g.lineWidth = 0.8; for (let k = x0 + 3; k < x0 + w / n; k += 3) { g.beginPath(); g.moveTo(k, -h / 2); g.lineTo(k, h / 2); g.stroke(); }
  }
  g.fillStyle = 'rgba(120,50,30,.35)'; for (let i = 0; i < 4; i++) { g.beginPath(); g.ellipse((rnd() - 0.5) * w * 0.8, (rnd() - 0.5) * h * 0.8, 3 + rnd() * 5, 2 + rnd() * 3, rnd() * 3, 0, TAU); g.fill(); }
  g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 1; g.strokeRect(-w / 2, -h / 2, w, h);
  for (const [px, py] of [[-w / 2 + 5, -h / 2 + 5], [w / 2 - 6, h / 2 - 5]]) { g.fillStyle = '#1d1e1b'; g.beginPath(); g.arc(px, py, 3, 0, TAU); g.fill(); }
  g.fillStyle = '#2b2219'; g.fillRect(-4, h / 2 - 1, 8, 3);
  g.restore();
}
function containerAt(g, x, y, a, col) {
  g.save(); g.translate(x, y); g.rotate(a);
  g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(-9, -21, 22, 46); g.fillStyle = col; g.fillRect(-11, -23, 22, 46);
  g.strokeStyle = 'rgba(0,0,0,.28)'; g.lineWidth = 1; for (let k = -19; k < 23; k += 4) { g.beginPath(); g.moveTo(-11, k); g.lineTo(11, k); g.stroke(); }
  g.strokeStyle = 'rgba(0,0,0,.5)'; g.strokeRect(-11, -23, 22, 46); g.restore();
}
function junkWall(g, x, y, a, len, seed) {
  const rnd = mulberry32(seed); g.save(); g.translate(x, y); g.rotate(a);
  for (let i = 0; i < len / 9; i++) {
    const px = -len / 2 + i * 9 + rnd() * 3, k = rnd();
    if (k < 0.35) { g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.arc(px + 2, 3, 4.5, 0, TAU); g.fill(); g.fillStyle = '#1d1e1b'; g.beginPath(); g.arc(px, 0, 4.5, 0, TAU); g.fill(); g.fillStyle = '#3a3b36'; g.beginPath(); g.arc(px, 0, 1.6, 0, TAU); g.fill(); }
    else if (k < 0.7) { g.save(); g.translate(px, 0); g.rotate((rnd() - 0.5) * 0.6); g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(-3, -1, 11, 6); g.fillStyle = ['#5a5c55', '#6b4a32', '#4f6460'][i % 3]; g.fillRect(-5, -3, 11, 6); g.restore(); }
    else { g.fillStyle = i % 2 ? '#8a7853' : '#76664a'; rrect(g, px - 5, -3, 11, 6, 3); g.fill(); }
  }
  g.restore();
}
function watchTower(g, x, y) {
  g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x - 6, y - 4, 30, 30);
  g.strokeStyle = '#3d3020'; g.lineWidth = 2.2; for (const [dx, dy] of [[-13, -13], [13, -13], [-13, 13], [13, 13]]) { g.beginPath(); g.moveTo(x + dx, y + dy); g.lineTo(x + dx * 0.6, y + dy * 0.6); g.stroke(); }
  g.fillStyle = '#5a4a36'; g.fillRect(x - 12, y - 12, 24, 24); g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 1; for (let k = -8; k < 12; k += 4) { g.beginPath(); g.moveTo(x - 12, y + k); g.lineTo(x + 12, y + k); g.stroke(); }
  g.fillStyle = '#6b4a32'; g.fillRect(x - 14, y - 14, 28, 8); g.strokeStyle = 'rgba(0,0,0,.4)'; g.strokeRect(x - 12, y - 12, 24, 24);
}
function jackalFlag(g, x, y) {
  g.fillStyle = '#2b2c28'; g.beginPath(); g.arc(x, y, 2.4, 0, TAU); g.fill();
  g.fillStyle = '#7a2a20'; g.beginPath(); g.moveTo(x + 1, y - 1); g.lineTo(x + 22, y - 4); g.lineTo(x + 18, y + 3); g.lineTo(x + 23, y + 9); g.lineTo(x + 1, y + 7); g.closePath(); g.fill();
  g.fillStyle = 'rgba(226,214,184,.8)'; g.beginPath(); g.moveTo(x + 4, y + 1); for (let k = 0; k < 4; k++) g.lineTo(x + 7 + k * 3, k % 2 ? y + 5 : y + 1.5); g.lineTo(x + 17, y + 4); g.lineTo(x + 4, y + 4); g.closePath(); g.fill();
}
function garageAt(g, x, y, label) {
  // Vasko's walker shed: concrete apron, a corrugated roof over the back, tool racks, oil on the floor
  g.fillStyle = '#4a4a43'; g.fillRect(x - 54, y - 40, 108, 118); g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 1; for (let k = y - 40; k < y + 78; k += 18) { g.beginPath(); g.moveTo(x - 54, k); g.lineTo(x + 54, k); g.stroke(); }
  for (const [ox, oy, r] of [[-10, 50, 12], [16, 34, 8], [-24, 18, 7]]) { g.fillStyle = 'rgba(12,10,8,.4)'; g.beginPath(); g.ellipse(x + ox, y + oy, r, r * 0.7, 0.4, 0, TAU); g.fill(); }
  hazard(g, x - 54, y + 74, 108, 4);
  g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(x - 50, y - 36, 110, 46);
  for (let i = 0; i < 6; i++) { g.fillStyle = ['#6b4a32', '#5a5c55', '#7a5a3a'][i % 3]; g.fillRect(x - 56 + i * 19, y - 42, 20, 46); g.strokeStyle = 'rgba(0,0,0,.22)'; for (let k = 3; k < 19; k += 3) { g.beginPath(); g.moveTo(x - 56 + i * 19 + k, y - 42); g.lineTo(x - 56 + i * 19 + k, y + 4); g.stroke(); } }
  g.strokeStyle = 'rgba(0,0,0,.5)'; g.strokeRect(x - 56, y - 42, 114, 46);
  for (const sx of [-1, 1]) { g.fillStyle = '#3a3b36'; g.fillRect(x + sx * 52 - 4, y + 8, 8, 30); g.fillStyle = '#7d8077'; for (let k = 0; k < 4; k++) g.fillRect(x + sx * 52 - 3, y + 11 + k * 7, 6, 2); }
  for (const [ox, oy] of [[-44, 60], [44, 60]]) { g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.arc(x + ox + 2, y + oy + 3, 5.5, 0, TAU); g.fill(); g.fillStyle = '#5a4630'; g.beginPath(); g.arc(x + ox, y + oy, 5.5, 0, TAU); g.fill(); }
  g.fillStyle = 'rgba(226,214,184,.45)'; g.font = '13px "Saira Stencil One", Impact, sans-serif'; g.textAlign = 'center'; g.fillText(label || 'VASKO', x, y - 14);
}
function paintJackalCamp(g, boss, shacks) {
  const s0 = ctx; ctx = g;
  shacks.forEach(([x, y, w, h, a], i) => shackAt(g, x, y, w, h, a, 11 + i * 7));
  prop(g, 'container', 628, 610, { a: 0.5, col: '#7a3a2a' }); prop(g, 'container', 656, 624, { a: 0.45, col: '#3f5a5a' });
  for (const [x, y, a, len] of JK_WALLS) junkWall(g, x, y, a, len, (x * 3 + y) | 0);
  drawFirePit(g, 720, 480, 10); for (const a of [0.4, 2.2, 4.2]) prop(g, 'logs', 720 + Math.cos(a) * 20, 480 + Math.sin(a) * 20, { n: 1, len: 16 });
  for (const [x, y] of [[792, 410], [802, 422], [786, 426], [612, 362], [602, 350]]) prop(g, 'drum', x, y);
  for (const [x, y] of [[640, 362], [652, 374], [636, 378], [770, 520], [782, 530]]) prop(g, 'crate', x, y);
  jackalFlag(g, 660, 480); jackalFlag(g, 958, 1124); mastAt(600, 500, 22);
  prop(g, 'flood', 760, 360); prop(g, 'flood', 650, 520); prop(g, 'flood', 990, 1130);
  watchTower(g, JK.LOOK.x, JK.LOOK.y);
  prop(g, 'jeep', 1044, 1192, { a: 2.2 });
  if (boss) garageAt(g, JK.GARAGE.x, JK.GARAGE.y);
  // the north track the trucks use: tyre ruts
  g.strokeStyle = 'rgba(20,16,12,.35)'; g.lineWidth = 2; for (const o of [-8, 8]) { g.beginPath(); JK_NROAD.forEach(([x, y], i) => i ? g.lineTo(x + o, y) : g.moveTo(x + o, y)); g.stroke(); }
  ctx = s0;
}
const JACKAL_MISSION = {
  type: 'Raid',
  vars: () => ({}),
  map() {
    const boss = this.boss, shacks = [...JK_SHACKS, ...(boss ? [] : [[870, 350, 44, 40, 0.2]])];
    this.P = JK;
    const obst = [...shacks.map(([x, y, w, h]) => [x, y, Math.max(w, h) / 2 - 3]), [JK.LANDER.x, JK.LANDER.y, 50], [JK.LOOK.x, JK.LOOK.y, 14]];
    if (boss) obst.push([JK.GARAGE.x - 34, JK.GARAGE.y - 20, 22], [JK.GARAGE.x, JK.GARAGE.y - 20, 22], [JK.GARAGE.x + 34, JK.GARAGE.y - 20, 22]);
    else obst.push([JK.CARGO.x - 14, JK.CARGO.y - 4, 16], [JK.CARGO.x + 16, JK.CARGO.y + 6, 16]);
    const block = obst.filter(o => o[2] > 14).map(([x, y, r]) => [x, y, r * 0.85]);
    return { w: 1400, h: 2000, seed: boss ? 7707 : 7300 + (CTX.c.id % 5), treeN: 200, brushN: 50,
      clear: [[JK.DZ.x, JK.DZ.y, 255, 'soil'], [JK.CAMP.x, JK.CAMP.y, 265, 'camp'], [JK.CHECK.x, JK.CHECK.y, 95, 'small'], [JK.LOOK.x, JK.LOOK.y, 46, 'small']],
      roads: [{ pts: JK_ROAD, w: 40 }, { pts: JK_NROAD, w: 30 }], trails: [JK_TRAIL],
      streams: [{ pts: JK_STREAM, w: 44, fords: [[800, 1440]], bridges: [[1072, 1470]] }],
      brushF: [[1110, 930, 58], [520, 1000, 50], [1150, 1300, 46], [650, 1200, 48], [560, 760, 44], [930, 700, 44], [480, 1560, 46], [1000, 1640, 40]],
      obst, block, covers: JK_WALLS.map(([x, y]) => ({ x, y, r: 26 })),
      paint: g => { paintDZ(g, JK.DZ, JK.LANDER, 'DZ-4', -0.35); paintJackalCamp(g, boss, shacks); } };
  },
  setup() {
    const boss = this.boss; G.foe = 'jackals';
    G.ms = { reinf: false, cargo: 0, contested: false, contT: -99, def: 0, def0: 1, rookOut: false, stunT: -99, lowSaid: false, hopper: null, tipT: 0, o4T: 0 };
    spawnMech(JK.DZ.x, JK.DZ.y - 72, -Math.PI / 2);
    spawnSquads(CTX.team, JK.DZ.x, JK.DZ.y - 10, -Math.PI / 2);
    G.heal = { x: JK.DZ.x, y: JK.DZ.y, r: 170 };
    exploreCircle(JK.DZ.x, JK.DZ.y, 300);
    group('check', { breakAt: 0.4, fleeTo: 'camp', label: 'roadblock' }, [['outlaw', 952, 1170], ['outlaw', 1008, 1166], ['outlaw', 982, 1140], ['gunner', 1046, 1214], ['outlaw', 930, 1132]]);
    group('look', { breakAt: 0.5, fleeTo: 'camp', label: 'lookouts' }, [['outlaw', 800, 846], ['outlaw', 818, 874]]);
    group('amb', { breakAt: 0.4, fleeTo: 'camp', label: 'ambush' }, [['outlaw', 1100, 915], ['outlaw', 1124, 942], ['gunner', 1092, 952], ['outlaw', 1136, 904]]);
    const route = [[940, 1040], [870, 880], [800, 720]];
    group('patrol', { breakAt: 0.34, fleeTo: 'camp', label: 'patrol' }, [['outlaw', 940, 1040, { route, ri: 0, rdir: 1 }], ['outlaw', 928, 1062, { route, ri: 0, rdir: 1 }], ['gunner', 952, 1078, { route, ri: 0, rdir: 1 }]]);
    const camp = [...[[700, 510], [756, 506], [640, 448], [800, 446], [610, 384], [760, 330], [660, 300], [828, 390]].map(([x, y]) => ['outlaw', x, y]), ...[[676, 556], [786, 566], [846, 512]].map(([x, y]) => ['gunner', x, y])];
    if (boss) camp.push(['gunner', 600, 470], ['outlaw', 720, 360], ['outlaw', 830, 560], ['gunner', 940, 420]);
    group('camp', { breakAt: 0.35, label: 'camp' }, camp);
    G.groups.reinf = { breakAt: 0.3, fleeTo: 'edge', label: 'trucks', n0: 0, broken: false };
    if (boss) {
      G.groups.rook = { breakAt: 0, fleeTo: 'edge', label: 'Vasko', n0: 1, broken: false };
      G.ms.hopper = spawnNative('hopper', JK.GARAGE.x, JK.GARAGE.y + 46, 'rook', { face: Math.PI / 2, aim: Math.PI / 2, stay: true });
    }
  },
  start() { for (const l of this.lines.start) sayLine(l, 2); },
  left(gid) { return G.ents.filter(e => e.team === 'n' && !e.dead && !e.flee && e.group === gid).length + G.spawnQ.filter(q => q.gid === gid).length; },
  countDef() { const C0 = JK.CAMP; return G.ents.filter(e => e.team === 'n' && !e.dead && !e.flee && !e.fixed && (e.group === 'camp' || e.group === 'reinf' || e.group === 'rook' || hyp(e.x - C0.x, e.y - C0.y) < 270)).length + G.spawnQ.length; },
  update(dt) {
    const ms = G.ms, boss = this.boss;
    if (G.obj === 0 && anyUnitNear(JK.CHECK, 150)) completeObj();
    if (G.obj === 1 && this.left('check') === 0) completeObj();
    if (G.obj === 2 && cellVisible(JK.CAMP.x, JK.CAMP.y)) completeObj();
    if (boss) {
      const h = ms.hopper;
      if (!ms.rookOut && !h.dead && (h.alert || G.obj >= 3)) {
        ms.rookOut = true; ms.tipT = G.t + 7;
        if (!h.alert) { const u = G.mech && !G.mech.dead ? G.mech : G.ents.find(e => e.kind === 'soldier' && !e.dead) || JK.CHECK; alertNative(h, u.x, u.y); }
        alertGroup('camp', h.x, h.y); sayKey('rookOut', {}, 3); sfx('horn');
      }
      if (ms.tipT && G.t > ms.tipT) { ms.tipT = 0; say('TIP', 'The Rook takes about two long bursts from the cannons. Grenades and rockets stun it for a few seconds.', 1); }
      if (!ms.lowSaid && !h.dead && h.hp < h.maxHp * 0.4) { ms.lowSaid = true; sayKey('rookLow', {}, 2); }
      if (G.obj === 3 && h.dead) completeObj();
      if (G.obj === 4) { ms.def = this.countDef(); if (ms.def === 0) endGame(true); }
      return;
    }
    if (G.obj === 3) { ms.def = this.countDef(); if (ms.def === 0) completeObj(); }
    if (G.obj === 4) {
      const C0 = JK.CARGO, on = G.ents.some(e => (e.kind === 'soldier' || e.kind === 'mech' || e.kind === 'pony') && !e.dead && !e.downed && hyp(e.x - C0.x, e.y - C0.y) < 56);
      ms.contested = G.ents.some(e => e.team === 'n' && !e.dead && !e.flee && !e.fixed && hyp(e.x - C0.x, e.y - C0.y) < 140);
      if (on && ms.contested && G.t - ms.contT > 18) { ms.contT = G.t; sayKey('contested', {}, 2); }
      if (on && !ms.contested) ms.cargo = Math.min(1, ms.cargo + dt / 24);
      if (!ms.reinf && (ms.cargo > 0.15 || G.t - ms.o4T > 12)) this.spawnReinf();
      if (ms.cargo >= 1) endGame(true);
    }
  },
  spawnReinf() {
    const ms = G.ms; ms.reinf = true;
    const list = ['outlaw', 'outlaw', 'outlaw', 'outlaw', 'gunner', 'gunner'], extra = Math.round(list.length * (G.threat - 1));
    for (let i = 0; i < extra; i++) list.push('outlaw');
    list.forEach((k, i) => G.spawnQ.push({ at: G.t + 2 + i * 0.7, kind: k, gid: 'reinf', x: 690 + rr(-40, 40), y: -20 - rr(0, 20), tx: JK.CARGO.x, ty: JK.CARGO.y }));
    G.groups.reinf.n0 = list.length; sayKey('reinf', {}, 3); sfx('horn');
  },
  onObj(i) {
    sayKey('o' + i, {}, 2);
    if (i === 3) G.ms.def0 = Math.max(1, this.countDef());
    if (i === 4) G.ms.o4T = G.t;
  },
  onHopperStun() { if (G.t - G.ms.stunT > 9) { G.ms.stunT = G.t; sayKey('stun', {}, 2); } },
  onHopperDown() { sayKey('rookDown', {}, 3); },
  drawExtra() { if (!this.boss) { const C0 = JK.CARGO; drawHauler({ x: C0.x, y: C0.y, a: 0.3, id: 5 }, false); if (G.obj === 4 && G.ms.cargo > 0) glowAt(C0.x, C0.y, 50, 0.12 + 0.1 * Math.sin(G.t * 6)); } },
  marker() {
    const ms = G.ms, boss = this.boss, h = ms.hopper;
    switch (G.obj) {
      case 0: return { x: JK.CHECK.x, y: JK.CHECK.y, r: 90, label: 'ROADBLOCK' };
      case 1: return { x: JK.CHECK.x, y: JK.CHECK.y, r: 110, label: 'ROADBLOCK' };
      case 2: return { x: JK.CAMP.x + 30, y: JK.CAMP.y + 40, r: 280, label: boss ? "VASKO'S YARD" : 'JACKAL CAMP', search: true };
      case 3: return boss ? (h.dead ? null : h.seen ? { x: h.x, y: h.y, r: 40, label: 'ROOK' } : { x: JK.GARAGE.x, y: JK.GARAGE.y + 30, r: 70, label: 'ROOK' }) : { x: JK.CAMP.x, y: JK.CAMP.y, r: 260, label: 'CAMP' };
      case 4: return boss ? { x: JK.CAMP.x, y: JK.CAMP.y, r: 260, label: 'YARD' } : { x: JK.CARGO.x, y: JK.CARGO.y, r: 52, label: 'STOLEN HAULER', prog: ms.cargo };
    }
    return null;
  },
  sub() {
    const ms = G.ms, boss = this.boss, h = ms.hopper;
    if (G.obj === 1) { const n = this.left('check'); return { f: 0, txt: `${n} at the roadblock` }; }
    if (boss && G.obj === 3) return { f: Math.max(0, h.hp) / h.maxHp, txt: `Rook ${Math.ceil(Math.max(0, h.hp) / h.maxHp * 100)}%${h.stun > 0 ? ' · STUNNED' : ''}` };
    if ((boss && G.obj === 4) || (!boss && G.obj === 3)) return { f: clamp(ms.def / ms.def0, 0, 1), txt: `${ms.def} Jackals left` };
    if (!boss && G.obj === 4) return { f: ms.cargo, txt: ms.contested ? 'contested' : ms.cargo > 0 ? `hotwiring ${Math.floor(ms.cargo * 100)}%` : 'no one at the cab' };
    return null;
  },
  fail: () => false,
  scout: () => [JK.CHECK, JK.CAMP],
};
MISSIONS.jackals = Object.assign({}, JACKAL_MISSION, {
  id: 'jackals', boss: false,
  title: () => 'Burn out the Jackal camp',
  lede: () => `Jackals is what people on Hesper call the pirate, outlaw and bandit crews, and there are a lot of them. This crew robs anything with wheels. Their camp is up the old logging road with a stolen Kestrel hauler full of ${RES[(CTX.c.cargo || JACKAL_CARGO[0]).res].name.toLowerCase()}. Break their roadblock, clear the camp and drive the hauler out. They carry rifles and will shoot back.`,
  objectives: () => ['Hike up to the Jackal roadblock', 'Break the roadblock', 'Follow the road to the camp', 'Clear out the camp', 'Hotwire the stolen hauler'],
  lines: {
    start: [['DISPATCH', "Kestrel wants its freight back. The Jackals' camp is up the old logging road. Break the roadblock, clear the camp, drive the hauler home."]],
    o1: [['{S}', 'Roadblock ahead. Barricades and a jeep.']],
    o2: [['DISPATCH', 'Roadblock is down. Follow the road north to the camp.']],
    o3: [['{S}', 'Eyes on the camp. Shacks, containers, and the Kestrel hauler parked in the middle.'], ['DISPATCH', 'Clear them out. Try not to shoot the truck.']],
    o4: [['DISPATCH', 'Camp is clear. Get somebody in that cab and get it started.']],
    reinf: [['{S}', 'Trucks on the north track. More of them coming.']],
    contested: [['{S}', 'Cannot work on the truck while they are shooting at us.']],
    win: [['DRIVER', 'Engine is running. Heading home.'], ['DISPATCH', 'Hauler is out. Good work.']],
    lose: [['DISPATCH', 'Pull back to the lander.']],
  },
  ledger(win) { return [['Kestrel recovery fee', win ? CTX.c.pay : 0], ['Bounty', G.kills * 1000]]; },
});
MISSIONS.hopper = Object.assign({}, JACKAL_MISSION, {
  id: 'hopper', type: 'Assault', boss: true,
  title: () => "Vasko's Rook",
  lede: () => 'Teodor Vasko runs the biggest Jackal crew in the region, and he has bought a new Kestrel Rook, a light walker. Break the roadblock, find his yard, bring the Rook down and clear the yard. Grenades and rockets stun it for a few seconds.',
  objectives: () => ['Hike up to the Jackal roadblock', 'Break the roadblock', "Find Vasko's yard", 'Bring down the Rook', 'Clear the yard'],
  lines: {
    start: [['DISPATCH', 'Teodor Vasko runs the Jackals. He has a Rook walker in his yard. Bring it down and clear the yard.'], ['ALPHA', 'Grenades and rockets will stun it.']],
    o1: [['{S}', 'Roadblock ahead. Barricades and a jeep.']],
    o2: [['DISPATCH', "Roadblock is down. Vasko's yard is up the road."]],
    o3: [['{S}', 'Eyes on the yard. There is a walker shed.']],
    rookOut: [['DISPATCH', 'The Rook is out of the shed and walking.']],
    stun: [['{S}', 'The Rook is stunned.'], ['MULE', 'It is stunned. Hit it now.']],
    rookLow: [['MULE', 'Its plating is coming off.']],
    rookDown: [['MULE', 'The Rook is down.'], ['DISPATCH', 'Vasko got out and ran into the trees. Clear the rest of the yard.']],
    win: [['DISPATCH', 'The yard is clear. Kestrel pays the bounty.']],
    lose: [['DISPATCH', 'Fall back to the lander.']],
  },
  ledger(win) { return [['Bounty on Vasko', win ? 180000 : 0], ['Bounty', G.kills * 1000]]; },
});

// ================= the Goliath: Vasko's heavy walker, convoy trucks and fuel tanks =================
NAT.goliath = { r: 24, hp: 1300, run: 18, walk: 14, dmg: 60, rate: 2 };
ARMOR.goliath = { bullet: 0.3, kick: 0.5, blast: 0.3, melee: 0.7 };
NAT.jtruck = { r: 16, hp: 650, run: 26, walk: 26, dmg: 0, rate: 0 };
ARMOR.jtruck = { bullet: 0.5, kick: 0.3, blast: 0, melee: 0.5 };
ARMOR.jtank = { bullet: 0.5, kick: 0.2, blast: 0 };
PGUN.gcannon = { range: 250, rate: 2.8 };
PGUN.gmg = { range: 210, dmg: 8, spread: 0.13, pellets: 1, speed: 860, len: 6, w: 1.4, snd: 'mg', noise: 380, type: 'gun', rate: 0.12, burst: 8, pause: [1.4, 2] };
const KILL_SPECIAL = { hopper: e => killHopper(e), goliath: e => killGoliath(e), jtruck: e => killJTruck(e), jtank: e => killJTank(e), pony: e => killPony(e) };
const WRECK_DRAW = { hopper: (w, d) => drawHopper(w, d), goliath: (w, d) => drawGoliath(w, d), jtruck: (w, d) => drawJTruck(w, d), jtank: (w, d) => drawJTank(w, d), pony: (w, d) => drawPony(w, d) };
// the Goliath's main gun throws heavy shells that burst where they land
function blastP(x, y, R, dmg) {
  for (const e of G.ents) { if (e.team !== 'p' || e.dead || e.downed || e.kind === 'wall') continue; const d = hitDist(e, x, y); if (d < R) damage(e, dmg * (1 - 0.6 * clamp(d / R, 0, 1)), 'shell', null); }
  fx({ type: 'boom', x, y, r: R, life: 0.45, layer: 1 });
  for (let i = 0; i < 6; i++) fx({ type: 'spark', x, y, vx: rr(-1, 1) * 180, vy: rr(-1, 1) * 180, drag: 0.06, life: rr(0.2, 0.4), c: '240,190,120', layer: 1 });
  for (let i = 0; i < 4; i++) smoke(x + rr(-R / 3, R / 3), y + rr(-R / 3, R / 3), rr(8, 12), rr(16, 26));
  scorch(x, y, R * 0.7); G.shake = Math.min(4, G.shake + 1.5); sfx('boom', 0.8, x, y);
}
function updGoliath(n, t, tp, nr, dt, de, ang, run) {
  const C = PGUN.gcannon, W = PGUN.gmg, los = !CAVE || caveLine(n.x, n.y, t.x, t.y, 1);
  n.kickCd = (n.kickCd || 0) - dt; n.gunCd = (n.gunCd ?? 1.5) - dt; n.shotT = (n.shotT || 0) - dt; n.burst = n.burst || 0; n.mgCd = (n.mgCd || 0) - dt;
  n.aim = turnTo(n.aim ?? n.face, ang, 1.4 * dt); n.moving = false;
  if (t.kind === 'wall') { if (de > 10) { moveDir(n, tp.x, tp.y, run, dt, true, nr); n.moving = true; } else if (n.kickCd <= 0) { n.kickCd = NAT.goliath.rate; damage(t, NAT.goliath.dmg * 1.5, 'melee', n); sfx('thud', 1, n.x, n.y); G.shake = Math.min(4, G.shake + 2); } return; }
  if (de > C.range * 0.8 || !los) { moveDir(n, tp.x, tp.y, run, dt, true, nr); n.moving = true; }
  else if (de > 110) { moveDir(n, tp.x, tp.y, run * 0.5, dt, true, nr); n.moving = true; }
  if (n.moving && Math.random() < dt * 4) smoke(n.x - Math.cos(n.aim) * 20, n.y - Math.sin(n.aim) * 20, 4, 14, '40,41,38');
  if (de < 30 && n.kickCd <= 0) { n.kickCd = NAT.goliath.rate; hopperKick(n, t); }
  if (!los) return;
  // main gun: a heavy shell at the target's predicted position
  if (n.gunCd <= 0 && de < C.range && Math.abs(angDiff(n.aim, ang)) < 0.12) {
    n.gunCd = C.rate * rr(0.9, 1.2); const ca = Math.cos(n.aim), sa = Math.sin(n.aim), T = de / 520;
    const tx = t.x + (t.vx || 0) * T * 0.6 + rr(-14, 14), ty = t.y + (t.vy || 0) * T * 0.6 + rr(-14, 14), mx = n.x + ca * 58 + -sa * 16, my = n.y + sa * 58 + ca * 16;
    G.projs.push({ kind: 'gshell', x: mx, y: my, sx: mx, sy: my, tx, ty, t: 0, T: hyp(tx - mx, ty - my) / 520 });
    fx({ type: 'flash', x: mx, y: my, r: 10, life: 0.06, layer: 1 }); smoke(mx, my, 6, 18, '70,68,60'); noise(n.x, n.y, 600); sfx('boom', 0.6, n.x, n.y); n.reveal = 3;
  }
  // coaxial machine gun: bursts at the nearest of our people
  if (n.mgCd <= 0) {
    let mt = null, md = W.range; for (const e of G.ents) if (e.team === 'p' && !e.dead && !e.downed && (e.kind === 'soldier' || e.kind === 'pony' || e.kind === 'crew')) { const d = dist(n, e); if (d < md && (!CAVE || caveLine(n.x, n.y, e.x, e.y, 1))) { md = d; mt = e; } }
    const tg = mt || (de < W.range ? t : null);
    if (tg && n.shotT <= 0) { n.shotT = W.rate; const ca = Math.cos(n.aim), sa = Math.sin(n.aim); jackalFire(n, tg, W, n.x + ca * 24 + sa * 16, n.y + sa * 24 - ca * 16); if (++n.burst >= W.burst) { n.burst = 0; n.mgCd = rr(W.pause[0], W.pause[1]); } }
  }
}
function killGoliath(e) {
  e.dead = true; G.kills++;
  explode(e.x, e.y, 46, 0);
  for (let i = 0; i < 16; i++) fx({ type: 'spark', x: e.x, y: e.y, vx: rr(-1, 1) * 240, vy: rr(-1, 1) * 240, drag: 0.08, life: rr(0.3, 0.7), c: '240,170,90', layer: 1 });
  G.wrecks.push({ kind: 'goliath', x: e.x, y: e.y, face: e.face, aim: e.aim, walk: 0 });
  if (M.onGoliathDown) M.onGoliathDown(e);
  checkMorale(e.group);
}
// a heavy two-legged walker: wide plated hull, radiator block, a huge cannon on the right arm and a gun pod on the left
function drawGoliath(n, wreck) {
  const fl = !wreck && n.stun > 0 && Math.sin((G ? G.t : 0) * 40) > 0;
  shadow(6, 8, 36, 26);
  ctx.save(); ctx.rotate(n.face || 0);
  const st = wreck ? 0 : Math.sin((n.walk || 0) * 0.6) * 7;
  for (const s of [-1, 1]) {
    const fo = st * s;
    ctx.strokeStyle = wreck ? '#1d1c17' : '#3f413a'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(-2, s * 10); ctx.lineTo(fo * 0.5 - 4, s * 19); ctx.stroke();
    ctx.fillStyle = wreck ? '#171612' : '#2e2f29'; rrect(ctx, fo - 18, s * 21 - 7, 38, 14, 3); ctx.fill();
    ctx.fillStyle = wreck ? '#11100d' : '#22231e'; ctx.fillRect(fo + 16, s * 21 - 6, 6, 12); ctx.fillRect(fo - 22, s * 21 - 5, 5, 10);
  }
  ctx.restore();
  ctx.save(); ctx.rotate(n.aim ?? n.face ?? 0);
  // right arm: the big gun
  ctx.fillStyle = wreck ? '#1e1f1c' : '#46483f'; rrect(ctx, -6, 10, 22, 14, 3); ctx.fill();
  ctx.fillStyle = wreck ? '#262724' : '#5c5f56'; rrect(ctx, 14, 12.5, 44, 9, 2); ctx.fill();
  if (!wreck) { ctx.fillStyle = '#2b2c28'; for (let k = 22; k < 46; k += 4) { ctx.beginPath(); ctx.arc(k, 15, 0.9, 0, TAU); ctx.arc(k, 19, 0.9, 0, TAU); ctx.fill(); } ctx.fillStyle = '#9a7a40'; ctx.fillRect(44, 12.5, 4, 9); }
  ctx.fillStyle = '#1b1c19'; rrect(ctx, 56, 11, 7, 12, 2); ctx.fill(); ctx.fillStyle = '#2b2c28'; ctx.beginPath(); ctx.arc(60, 17, 2.6, 0, TAU); ctx.fill();
  // left arm: gun pod
  ctx.fillStyle = wreck ? '#1e1f1c' : '#46483f'; rrect(ctx, -2, -24, 20, 12, 3); ctx.fill();
  for (const y of [-21, -15]) { ctx.fillStyle = '#1d1e1b'; ctx.fillRect(16, y - 1, 12, 2.4); }
  // hull
  ctx.beginPath(); ctx.moveTo(-22, -16); ctx.lineTo(14, -18); ctx.lineTo(24, -10); ctx.lineTo(24, 10); ctx.lineTo(14, 18); ctx.lineTo(-22, 16); ctx.lineTo(-26, 0); ctx.closePath();
  const g = ctx.createLinearGradient(-24, -18, 26, 18);
  if (wreck) { g.addColorStop(0, '#2c2a24'); g.addColorStop(1, '#15140f'); } else { g.addColorStop(0, '#8e9187'); g.addColorStop(0.55, '#70736a'); g.addColorStop(1, '#4a4c45'); }
  ctx.fillStyle = g; ctx.fill();
  ctx.save(); ctx.clip();
  if (!wreck) {
    ctx.fillStyle = 'rgba(122,42,32,.85)'; ctx.fillRect(-26, -18, 8, 36);
    ctx.fillStyle = 'rgba(226,214,184,.7)'; ctx.beginPath(); ctx.moveTo(-18, -16); for (let k = 0; k <= 8; k++) ctx.lineTo(k % 2 ? -14 : -18, -16 + k * 4); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  ctx.fillStyle = wreck ? '#1f201b' : '#3c3e37'; ctx.fillRect(-12, -10, 16, 20); ctx.strokeStyle = 'rgba(0,0,0,.4)'; ctx.lineWidth = 1; for (let k = -8; k <= 8; k += 2.6) { ctx.beginPath(); ctx.moveTo(-11, k); ctx.lineTo(3, k); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(15,15,10,.5)'; ctx.beginPath(); ctx.moveTo(14, -18); ctx.lineTo(14, 18); ctx.stroke();
  ctx.fillStyle = wreck ? '#1a1a17' : '#2e3a3c'; ctx.beginPath(); ctx.arc(17, -9, 4, 0, TAU); ctx.fill(); if (!wreck) { ctx.fillStyle = 'rgba(150,200,210,.5)'; ctx.beginPath(); ctx.arc(18, -10, 1.5, 0, TAU); ctx.fill(); }
  ctx.fillStyle = wreck ? '#141414' : '#152022'; rrect(ctx, 18, -3, 5, 8, 1.5); ctx.fill();
  ctx.fillStyle = '#1d1e1b'; for (const y of [-6, 6]) { ctx.beginPath(); ctx.arc(-20, y, 2.6, 0, TAU); ctx.fill(); }
  ctx.strokeStyle = '#2b2c28'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(-4, -16); ctx.lineTo(-10, -32); ctx.stroke();
  if (fl) { ctx.fillStyle = 'rgba(200,220,255,.3)'; ctx.fillRect(-26, -18, 50, 36); }
  ctx.restore();
}
// convoy trucks: they drive their route and never fight; when shot, the men riding in the back jump out
function updJTruck(n, dt) {
  if (n.stopT > 0) { n.stopT -= dt; return; }
  const P = n.path; if (!P || n.wi >= P.length) return;
  const [wx, wy] = P[n.wi], d = hyp(wx - n.x, wy - n.y);
  if (d < 14) { n.wi++; if (n.wi >= P.length) { n.dead = true; n.escaped = true; if (M.onTruckOut) M.onTruckOut(n); } return; }
  const sp = (n.hp < n.maxHp ? 30 : n.speed) * (n.slow > 0 ? 0.4 : 1); n.slow = (n.slow || 0) - dt;
  n.a = turnTo(n.a ?? Math.atan2(wy - n.y, wx - n.x), Math.atan2(wy - n.y, wx - n.x), 1.5 * dt);
  n.x += Math.cos(n.a) * sp * dt; n.y += Math.sin(n.a) * sp * dt; n.face = n.a;
  if (!n.dropped && n.hp < n.maxHp) {
    n.dropped = true; n.slow = 2.5;
    for (let i = 0; i < (n.men || 3); i++) spawnNative('outlaw', n.x - Math.cos(n.a) * 20 + rr(-10, 10), n.y - Math.sin(n.a) * 20 + rr(-10, 10), 'riders', { alert: true, last: { x: n.x, y: n.y }, face: n.a + Math.PI });
    if (G.groups.riders) G.groups.riders.n0 += n.men || 3;
  }
  if (Math.random() < dt * 2) smoke(n.x - Math.cos(n.a) * 26, n.y - Math.sin(n.a) * 26, 3, 10, '46,47,44');
}
function killJTruck(e) {
  e.dead = true; G.kills++;
  explode(e.x, e.y, 40, 30);
  for (let i = 0; i < 8; i++) smoke(e.x + rr(-14, 14), e.y + rr(-14, 14), 10, 28);
  G.wrecks.push({ kind: 'jtruck', x: e.x, y: e.y, a: e.a, cargo: e.cargo });
  if (M.onTruckDown) M.onTruckDown(e);
}
function drawJTruck(n, wreck) {
  drawTruck(0, 0, n.a || 0, n.cargo || 'box', 1.25);
  ctx.save(); ctx.rotate(n.a || 0); ctx.scale(1.25, 1.25);
  ctx.fillStyle = wreck ? 'rgba(10,8,6,.62)' : 'rgba(122,42,32,.85)';
  if (wreck) { rrect(ctx, -30, -11, 60, 22, 4); ctx.fill(); } else { ctx.fillRect(-8, -9.5, 3, 19); ctx.fillStyle = 'rgba(226,214,184,.7)'; for (let k = 0; k < 3; k++) ctx.fillRect(-7.5, -8 + k * 6.5, 2, 3); }
  ctx.restore();
}
// fuel tanks at the Jackal depot
function killJTank(e) {
  e.dead = true; e.hp = 0; G.kills++;
  obstacles = obstacles.filter(o => o.tankE !== e); blockers = blockers.filter(o => o.ref !== e);
  explode(e.x, e.y, 95, 170, 1.6);
  for (let i = 0; i < 14; i++) smoke(e.x + rr(-30, 30), e.y + rr(-30, 30), rr(12, 20), rr(30, 46), '30,28,24');
  for (let i = 0; i < 12; i++) fx({ type: 'spark', x: e.x, y: e.y, vx: rr(-1, 1) * 260, vy: rr(-1, 1) * 260, drag: 0.07, life: rr(0.4, 0.8), c: '255,170,80', layer: 1 });
  G.wrecks.push({ kind: 'jtank', x: e.x, y: e.y });
  if (M.onTankDown) M.onTankDown(e);
}
function drawJTank(e, wreck) {
  if (wreck) { ctx.fillStyle = 'rgba(12,10,8,.6)'; ctx.beginPath(); ctx.arc(0, 0, 30, 0, TAU); ctx.fill(); ctx.strokeStyle = '#3a3b36'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, 20, 0.4, 2.2); ctx.stroke(); ctx.beginPath(); ctx.arc(2, 2, 16, 3, 4.6); ctx.stroke(); return; }
  ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.beginPath(); ctx.arc(6, 7, 24, 0, TAU); ctx.fill();
  const gr = ctx.createRadialGradient(-7, -7, 3, 0, 0, 24); gr.addColorStop(0, '#9a9d93'); gr.addColorStop(1, '#55584f');
  ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(0, 0, 24, 0, TAU); ctx.fill(); ctx.strokeStyle = '#2b2d28'; ctx.lineWidth = 2; ctx.stroke();
  ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(0, 0, 15, 0, TAU); ctx.stroke();
  ctx.fillStyle = '#7a2a20'; ctx.fillRect(-24, -3, 48, 6); ctx.fillStyle = 'rgba(226,214,184,.6)'; ctx.font = '7px "Saira Stencil One", Impact, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('FUEL', 0, 2.5);
  if (e.charge > 0) { ctx.fillStyle = Math.sin(G.t * 12) > 0 ? '#e85a3a' : '#5a1a10'; ctx.beginPath(); ctx.arc(14, 14, 3, 0, TAU); ctx.fill(); }
}
