// ================= V31: desert weather =================
// G.storm = { k: 0..1 (now), target, rate (per second), risen } in desert missions (made by newGame, or by dsStorm).
// dsStorm(k, ramp) sets where the storm is heading and how many seconds it takes to get there. At k = 1 every unit
// sees about a third as far (sightOf), a blowing-sand overlay covers the world and the desert ambience howls.
function dsStorm(k, ramp) {
  if (!G) return;
  const s = G.storm || (G.storm = { k: 0, target: 0, rate: 0.05, risen: false });
  s.target = clamp(k, 0, 1); s.rate = Math.abs(s.target - s.k) / Math.max(0.5, ramp ?? 12);
}
const dsStormK = () => (G && G.storm ? G.storm.k : 0);
function dsTickWeather(dt) {
  const s = G.storm; if (!s) return;
  if (s.k !== s.target) { const d = s.target - s.k, st = s.rate * dt; s.k = Math.abs(d) <= st ? s.target : s.k + Math.sign(d) * st; }
  if (G.state === 'play' && !G.result) {
    if (!s.risen && s.k > 0.3) { s.risen = true; sayKey('stormRise', {}, 2); }
    if (s.risen && s.k < 0.15 && s.target < 0.15) { s.risen = false; sayKey('stormEnd', {}, 1); }
  }
}
// sight shrinks in the storm (walkers, squads, vehicles, turrets: everything that lights the fog)
const _dsSightOf = sightOf;
sightOf = function (e) { const r = _dsSightOf(e), k = dsStormK(); return k > 0 ? r * (1 - 0.66 * k) : r; };
// desert heat: walker guns shed heat 20% slower in open desert, unless a storm is cooling things down
const dsHeatK = () => (M && M.desert && !(SPEC && SPEC.cave && !SPEC.cave.out) && !M.noHeat ? 1 - 0.2 * (1 - dsStormK()) : 1);

// ---------- the overlay: drawn in world space after the fog ----------
function dsDrawWeather() {
  if (!SPEC || !SPEC.desert) return;
  const D = dsG(); if (!D) return;
  const k = dsStormK(), now = G.t, dtt = Math.min(0.1, Math.max(0, now - (D.wx || now))); D.wx = now;
  const z = cam.z, vw = W / z, vh = H / z, x0 = cam.x - vw / 2, y0 = cam.y - vh / 2;
  if (k > 0.02) {
    ctx.fillStyle = `rgba(150,104,58,${0.42 * k})`; ctx.fillRect(x0 - 50, y0 - 50, vw + 100, vh + 100);
    const gr = ctx.createRadialGradient(cam.x, cam.y, Math.min(vw, vh) * 0.15, cam.x, cam.y, Math.max(vw, vh) * 0.7);
    gr.addColorStop(0, 'rgba(120,80,40,0)'); gr.addColorStop(1, `rgba(110,70,36,${0.5 * k})`); ctx.fillStyle = gr; ctx.fillRect(x0 - 50, y0 - 50, vw + 100, vh + 100);
  }
  // sand streaks: always a few on the wind, hundreds in a storm (fewer in phone mode)
  const wind = (SPEC.wind ?? 0.25) + Math.sin(now * 0.3) * 0.1, ca = Math.cos(wind), sa = Math.sin(wind);
  const want = Math.round((perfOn() ? 70 : 170) * Math.max(0.12, k) + (k > 0.5 ? (perfOn() ? 40 : 110) * (k - 0.5) : 0));
  const S = D.streaks;
  while (S.length < want) S.push({ x: x0 + Math.random() * vw, y: y0 + Math.random() * vh, l: 8 + Math.random() * 26, v: 260 + Math.random() * 260, a: 0.15 + Math.random() * 0.35 });
  if (S.length > want) S.length = want;
  ctx.lineCap = 'round'; ctx.lineWidth = 1.1 / Math.sqrt(z);
  for (const p of S) {
    p.x += ca * p.v * dtt * (0.4 + k); p.y += sa * p.v * dtt * (0.4 + k);
    if (p.x > x0 + vw + 40 || p.x < x0 - 40 || p.y > y0 + vh + 40 || p.y < y0 - 40) { p.x = x0 - 20 + Math.random() * 10; p.y = y0 + Math.random() * vh; if (Math.random() < 0.3) { p.x = x0 + Math.random() * vw; p.y = y0 - 10; } }
    ctx.strokeStyle = `rgba(236,204,156,${p.a * (0.35 + k * 0.65)})`; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - ca * p.l * (0.6 + k), p.y - sa * p.l * (0.6 + k)); ctx.stroke();
  }
  ctx.lineCap = 'butt';
}
