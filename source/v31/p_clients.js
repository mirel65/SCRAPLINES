// ================= V19 clients: the Colonial Authority, the Federation Research Division and the Black Market =================
// Who talks on the radio for them. Pell is a tired colonial administrator, Dr. Ashe speaks for the Research Division
// and is never anything but calm, and the Black Market talks through whichever fence posted the job (V20).
SPEAKERS.PELL = { tag: 'PELL', c: '#c9b878' };
SPEAKERS.HOLT = { tag: 'HOLT', c: '#a9c08a' };
SPEAKERS.RUSK = { tag: 'RUSK', c: '#bfae78' };
SPEAKERS.ASHE = { tag: 'DR. ASHE', c: '#d9e4e1' };
SPEAKERS.TRANSPORT = { tag: 'TRANSPORT 21', c: '#b8c6cc' };
SPEAKERS.VENN = { tag: 'FENCE', c: '#c48a92' };   // the tag is set to the fence's name when a black-market mission starts
SPEAKERS.CUTTER = { tag: 'CUTTER', c: '#a98a90' };

// ---------- rock: cliff bands that close off a valley or a gorge ----------
// poly is a closed outline of solid rock. It is painted onto the ground and filled with collision circles, so nothing walks into it.
function inPoly(x, y, poly) {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; }
  return c;
}
function rockObst(polys, step) {
  step = step || 52; const out = [];
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const p of polys) for (const [x, y] of p) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  // only a band along the rim: nothing ever walks deep inside the rock, so the interior needs no circles
  const solid = (x, y) => polys.some(p => inPoly(x, y, p)), d = step * 2;
  for (let y = y0; y <= y1; y += step) for (let x = x0; x <= x1; x += step) if (solid(x, y) && !(solid(x + d, y) && solid(x - d, y) && solid(x, y + d) && solid(x, y - d))) out.push([x, y, step * 0.72]);
  return out;
}
const inRock = (polys, x, y, pad) => polys.some(p => inPoly(x, y, p) || (pad && (inPoly(x + pad, y, p) || inPoly(x - pad, y, p) || inPoly(x, y + pad, p) || inPoly(x, y - pad, p))));
function paintRock(g, poly, seed) {
  const rnd = mulberry32(seed || 77);
  const path = (dx, dy) => { g.beginPath(); poly.forEach(([x, y], i) => i ? g.lineTo(x + dx, y + dy) : g.moveTo(x + dx, y + dy)); g.closePath(); };
  g.fillStyle = 'rgba(0,0,0,.45)'; path(10, 14); g.fill();
  g.fillStyle = '#24211c'; path(0, 0); g.fill();
  g.save(); path(0, 0); g.clip();
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y] of poly) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  const n = Math.min(1600, ((x1 - x0) * (y1 - y0)) / 900);
  for (let i = 0; i < n; i++) { const x = x0 + rnd() * (x1 - x0), y = y0 + rnd() * (y1 - y0); g.fillStyle = ['#2c2822', '#1c1915', '#332e26', '#29261f'][i % 4]; g.beginPath(); g.ellipse(x, y, 4 + rnd() * 24, 3 + rnd() * 12, rnd() * 3, 0, TAU); g.fill(); }
  g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 1.4; for (let i = 0; i < n / 8; i++) { const x = x0 + rnd() * (x1 - x0), y = y0 + rnd() * (y1 - y0), a = rnd() * TAU, L = 10 + rnd() * 26; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L); g.stroke(); }
  g.restore();
  // a lit rim along the top-left faces, a dark lip along the rest
  g.lineWidth = 3; for (let i = 0; i < poly.length; i++) { const [ax, ay] = poly[i], [bx, by] = poly[(i + 1) % poly.length], nx = by - ay, ny = -(bx - ax); g.strokeStyle = nx + ny < 0 ? 'rgba(170,158,130,.26)' : 'rgba(0,0,0,.4)'; g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, by); g.stroke(); }
}

// ---------- the black-market crate: black, sealed, a violet V (the buyer's mark) ----------
function drawVennCrate(x, y, s, a) {
  ctx.save(); ctx.translate(x, y); if (a) ctx.rotate(a); ctx.scale(s || 1, s || 1);
  ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.fillRect(-9, -6, 22, 16);
  ctx.fillStyle = '#16151a'; rrect(ctx, -11, -8, 22, 16, 2); ctx.fill();
  ctx.fillStyle = '#26242c'; ctx.fillRect(-11, -8, 22, 3);
  ctx.strokeStyle = '#3a3640'; ctx.lineWidth = 1; ctx.strokeRect(-10.5, -7.5, 21, 15);
  ctx.fillStyle = '#4a4650'; for (const [px, py] of [[-9, -6], [9, -6], [-9, 6], [9, 6]]) { ctx.beginPath(); ctx.arc(px, py, 1.1, 0, TAU); ctx.fill(); }
  ctx.strokeStyle = '#9b6fb0'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-4, -3.5); ctx.lineTo(0, 3.5); ctx.lineTo(4, -3.5); ctx.stroke();
  ctx.fillStyle = 'rgba(155,111,176,.25)'; ctx.beginPath(); ctx.arc(0, 0, 6.5, 0, TAU); ctx.fill();
  ctx.restore();
}
