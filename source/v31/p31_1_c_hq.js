// ================= V31: Redwell Station on the base screen =================
// Once Redwell is founded the Base tab gets a switcher (Scrapline Main | Redwell) in the corner of the picture. The
// Redwell view paints the station's own map with its buildings, wall, guns and people, its own build list and tap
// panel, and a "Walk the station" button; it asks for the desert music. Main's view is untouched.
let rwOnView = false, rwSel = null, rwGround = null, rwGroundKey = '';
const rwActive = () => rwOnView && hqTab === 'base' && dsFounded();
// the DOM wiring runs once the whole script has loaded (the base screen's own consts, like bpEl, come later in it)
let rwSwEl = null;
function rwWire() {
  const st = document.createElement('style');
  st.textContent = '.bsw{display:flex;margin:0 0 12px;border:1px solid rgba(220,204,170,.35);border-radius:6px;overflow:hidden;background:rgba(8,11,10,.84)}' +
    '.bsw button{flex:1;height:38px;padding:0 11px;border:0;background:transparent;color:var(--bone);font:700 11px/1 var(--f-ui);letter-spacing:.08em;text-transform:uppercase}' +
    '.bsw button+button{border-left:1px solid rgba(220,204,170,.25)}.bsw button.on{background:var(--hazard);color:#1a1208}';
  document.head.appendChild(st);
  $('#hq-body').addEventListener('click', e => {
    const b = e.target.closest('button[data-bsw]'); if (!b) return; audioInit();
    const on = b.dataset.bsw === 'rw'; if (on === rwOnView) return;
    rwOnView = on; rwSel = null; hqSel = null; sfx('ui'); renderHQ(); drawHQView();
  });
  rwSwEl = true;
$('#hq-body').addEventListener('click', e => {
  const t = e.target.closest('button'); if (!t || t.disabled) return;
  if (t.dataset.rwb) { rwOrder(t.dataset.rwb); return; }
  if (!window.__TEST) return;
  if (t.hasAttribute('data-rwmax')) { for (const id of RW_ORDER) dsD().base[id] = RW_BLD[id].lv.length - 1; dsD().flags.base_q = []; writeSave(); sfx('clank', 0.6); renderHQ(); drawHQView(); return; }
  if (t.hasAttribute('data-rwstrip')) { const B = dsD().base; for (const id of RW_ORDER) B[id] = RW_BLD[id].base; dsD().flags.base_q = []; writeSave(); sfx('clank', 0.6); renderHQ(); drawHQView(); }
});
bpEl.addEventListener('click', e => {
  const t = e.target.closest('button'); if (!t || t.disabled) return;
  const d = t.dataset;
  if (d.rwbp === 'close') { rwSel = null; sfx('ui'); bpEl.hidden = true; bpEl.innerHTML = ''; drawHQView(); return; }
  if (d.rwbp === 'list') { const row = document.getElementById('rwb-' + rwSel); sfx('ui'); if (row) { row.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'center' }); row.classList.remove('flash'); void row.offsetWidth; row.classList.add('flash'); } return; }
  if (d.rwb) rwOrder(d.rwb);
});
// taps on the picture and the walk button go to Redwell while its view is up (caught on the way down, before the
// base screen's own handlers)
$('#hq-view').closest('figure').addEventListener('click', e => {
  if (!rwActive()) return;
  if (e.target.closest('#hq-walk')) { e.stopPropagation(); audioInit(); sfx('ui'); startRwTour(); return; }
  if (e.target.id !== 'hq-view') return;
  e.stopPropagation();
  const c = e.target, r = c.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height, V = RW.VIEW;
  const id = rwHit(V.cx + (px - 0.5) * V.w, V.cy + (py - 0.5) * V.h);
  rwSel = id; if (id) sfx('ui');
  renderHQ(); drawHQView();
  if (id) bpEl.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'nearest' });
}, true);
}
setTimeout(rwWire, 0);
// the switcher sits at the top of the Base tab's list once Redwell is founded
function rwSwitchSync() {
  if (!rwSwEl || !dsFounded() || hqTab !== 'base' || $('#hq-bsw')) return;
  $('#hq-body').insertAdjacentHTML('afterbegin', `<div class="bsw" id="hq-bsw"><button data-bsw="main" class="${rwOnView ? '' : 'on'}">Scrapline Main</button><button data-bsw="rw" class="${rwOnView ? 'on' : ''}">Redwell Station</button></div>`);
}
// ---------- the picture ----------
function rwBuildGround() {
  const key = JSON.stringify(rwL()) + rwTeshStall();
  if (rwGround && rwGroundKey === key) return;
  buildMap(rwSpec('base')); renderGround(); renderBrush();
  const V = RW.VIEW, x0 = V.cx - V.w / 2, y0 = V.cy - V.h / 2;
  rwGround = document.createElement('canvas'); rwGround.width = 1300; rwGround.height = 1000;
  const g = rwGround.getContext('2d');
  g.drawImage(groundCv, x0, y0, V.w, V.h, 0, 0, 1300, 1000);
  g.globalAlpha = 0.94; g.drawImage(brushCv, x0, y0, V.w, V.h, 0, 0, 1300, 1000); g.globalAlpha = 1;
  groundCv = null; brushCv = null; gctx = null; rwGroundKey = key;
}
// what can be tapped: built buildings, unbuilt plots the command post has opened, the wall line and the guns
function rwTappable(id) {
  if (id === 'walls') return rwLv('walls') > 0 || rwLv('cmd') >= 2;
  if (id === 'turrets' || id === 'well' || id === 'cmd' || id === 'pad') return true;
  return rwLv(id) > 0 || !rwNext(id).locked || rwLv('cmd') >= 1;
}
function rwPlotBox(id) { return { hangar: { x: RW.HANGAR.x, y: RW.HANGAR.y, w: 150, h: 110 }, depot: { x: RW.DEPOT.x, y: RW.DEPOT.y, w: 130, h: 90 }, turrets: { x: 800, y: 712, w: 170, h: 40 } }[id]; }
function rwDrawPlot(id, label, k) {
  const b = rwPlotBox(id); if (!b) return;
  ctx.save(); ctx.setLineDash([10 * k, 8 * k]); ctx.strokeStyle = 'rgba(220,178,78,.6)'; ctx.lineWidth = 3 * k; ctx.strokeRect(b.x - b.w * 0.42, b.y - b.h * 0.42, b.w * 0.84, b.h * 0.84); ctx.setLineDash([]);
  ctx.fillStyle = 'rgba(220,178,78,.9)'; ctx.font = `600 ${18 * k}px "Barlow Condensed", "Arial Narrow", sans-serif`; ctx.textAlign = 'center'; ctx.fillText('+ ' + label.toUpperCase(), b.x, b.y + 6 * k);
  ctx.restore();
}
function rwHit(wx, wy) {
  for (const id of ['cmd', 'well', 'pad', 'hangar', 'depot']) {
    const b = rwLv(id) || id === 'well' ? rwSelBox(id) : rwPlotBox(id); if (!b) continue;
    if (Math.abs(wx - b.x) < b.w / 2 + 12 && Math.abs(wy - b.y) < b.h / 2 + 12) return id;
  }
  if (rwLv('well') >= 2 && Math.abs(wx - RW.WTOWER.x) < 34 && Math.abs(wy - RW.WTOWER.y) < 34) return 'well';
  for (const p of rwTurretSpots()) if (hyp(wx - p.x, wy - p.y) < 34) return 'turrets';
  if (!rwLv('turrets')) { const b = rwPlotBox('turrets'); if (Math.abs(wx - b.x) < b.w / 2 + 10 && Math.abs(wy - b.y) < b.h / 2 + 10) return 'turrets'; }
  if (rwTappable('walls') && polyDist(wx, wy, RW_WALL) < 30) return 'walls';
  return null;
}
function drawRwView(x, cw, chh) {
  rwBuildGround();
  x.drawImage(rwGround, 0, 0, cw, chh);
  const V = RW.VIEW, sc = cw / V.w, k = V.w / 860, tk = Math.max(1, k * 0.85);
  ctx = x; x.setTransform(sc, 0, 0, sc, -(V.cx - V.w / 2) * sc, -(V.cy - V.h / 2) * sc);
  const wl = rwLv('walls'), st = RW_WALL_STYLE[wl];
  if (wl) { const K = WALL_KIT[st]; for (const s of wallLineSegs(RW_WALL, RW_GATE)) drawWall(Object.assign({}, s, { style: st, th: K.th, team: 'p', hp: 1, maxHp: 1 })); }
  const spots = rwTurretSpots();
  if (wl) for (const p of spots) rwDrawPlat(p, st, false);
  for (const f of rwFoot()) {
    if (!RW_HP[f.id] || (f.id === 'well' && !rwLv('well'))) continue;
    const lv = f.id === 'cmd' ? rwLv('cmd') : f.id === 'hangar' ? rwLv('hangar') : f.id === 'depot' ? rwLv('depot') : 1;
    drawRwBld({ type: 'rw_' + f.id, lv, x: f.x, y: f.id === 'hangar' ? f.y - f.h / 2 + 14 : f.y });
  }
  for (const p of spots) drawTurret({ x: p.x, y: p.y, aim: Math.atan2(p.y - 420, p.x - 800), tower: p.tower }, false);
  // people: the Tesh trader at the stall, the Tesh auxiliaries by the gate, crew about the yard
  if (rwTeshStall()) { drawTesh({ x: RW.STALL.x - 8, y: RW.STALL.y + 26, face: Math.PI / 2, moving: false, walk: 0, squad: { tesh: true, sling: true } }); drawTesh({ x: RW.STALL.x + 18, y: RW.STALL.y + 30, face: 2.2, moving: false, walk: 0, squad: { tesh: true, sling: true } }); }
  if (rwAuxBands() > 0) for (let i = 0; i < 5; i++) drawTesh({ x: 740 + (i % 3) * 16, y: 704 + Math.floor(i / 3) * 16, face: -Math.PI / 2, moving: false, walk: 0, squad: { tesh: true, sling: false } });
  for (const [cx, cy, a] of [[758, 1206, 1.2], [872, 1108, -2], [646, 1262, 0.4], [668, 1288, -2.4]].slice(0, rwLv('cmd') >= 2 ? 4 : 2)) drawCrewman(cx, cy, a, 0, false, null, 0, false, '#6b5a44', '#c9b38a');
  if (hqTab === 'base') {
    // names, plots, the queue, the selection
    const name = id => { const lv = rwLv(id); return RW_BLD[id].lv[lv] ? RW_BLD[id].lv[lv].n.toUpperCase() : ''; };
    tagAt(name('cmd'), RW.CMD.x, RW.CMD.y + (rwLv('cmd') >= 2 ? 48 : 37) + 18 * tk, tk);
    tagAt(rwLv('well') ? 'PUMP HOUSE' : 'DRY WELL', RW.WELL.x, RW.WELL.y + 48 + 16 * tk, tk);
    if (rwLv('well') >= 2) tagAt('WATER PLANT', RW.PLANT.x, RW.PLANT.y + 58 + 14 * tk, tk);
    if (rwLv('pad')) tagAt(name('pad'), RW.PAD.x, RW.PAD.y + 65 + 14 * tk, tk);
    if (rwLv('hangar')) tagAt(name('hangar'), RW.HANGAR.x, RW.HANGAR.y + (rwLv('hangar') >= 2 ? 65 : 55) + 14 * tk, tk); else if (!rwQueued('hangar')) rwDrawPlot('hangar', RW_BLD.hangar.name, tk);
    if (rwLv('depot')) tagAt(name('depot'), RW.DEPOT.x, RW.DEPOT.y + (rwLv('depot') >= 2 ? 55 : 45) + 14 * tk, tk); else if (!rwQueued('depot')) rwDrawPlot('depot', RW_BLD.depot.name, tk);
    if (!rwLv('turrets') && !rwQueued('turrets')) rwDrawPlot('turrets', 'Gate guns', tk);
    if (wl) tagAt(name('walls') + ' · GATE', 800, 650 - 34 * tk, tk);
    for (const q of rwQ()) { const b = rwSelBox(q.id); tagAt('READY TOMORROW', b.x, b.y - Math.min(b.h, 110) * 0.42 - 6 * tk, tk); }
    if (rwSel) { const b = rwSelBox(rwSel); ctx.save(); ctx.strokeStyle = 'rgba(232,196,96,.95)'; ctx.lineWidth = 3 * tk; ctx.setLineDash([12 * tk, 7 * tk]); ctx.strokeRect(b.x - b.w / 2, b.y - b.h / 2, b.w, b.h); ctx.restore(); }
  }
  if (buildFx && buildFx.target === 'base' && buildFx.rw) drawBuildFx(buildFx);
  ctx = worldCtx;
}
const _rwDrawBaseView = drawBaseView;
drawBaseView = function (x, cw, chh) { if (rwActive()) { drawRwView(x, cw, chh); return; } _rwDrawBaseView(x, cw, chh); };
const _rwDrawHQView = drawHQView;
drawHQView = function () {
  _rwDrawHQView();
  if ($('#hq').hidden) return;
  rwSwitchSync();
  const w = $('#hq-walk'); if (w) w.textContent = rwActive() ? 'Walk the station' : 'Walk the base';
  dsMusicView(rwActive());
};
// ---------- the list and the panel ----------
function rwRowHTML(id) {
  const b = RW_BLD[id], lv = rwLv(id), cur = b.lv[lv] || { n: 'Nothing yet', d: '' }, nx = rwNext(id), q = rwQueued(id), max = b.lv.length - 1;
  const mats = nx.m ? ` Needs ${matText(nx.m)}.` : '';
  const desc = q ? `<b class="now">${cur.n}.</b> <b class="ok">Building ${b.lv[q.lv].n.toLowerCase()} tonight.</b> Ready at the morning report.` : nx.max ? `<b class="now">${cur.n}.</b> ${cur.d} Fully built.` : `<b class="now">${cur.n}.</b> Next: ${nx.n}. ${nx.d}${mats}${nx.locked ? ` <span class="lock">${nx.locked}.</span>` : ''}`;
  return `<div class="upg${q ? ' building' : ''}" id="rwb-${id}"><div><h4>${b.name}</h4><p>${desc}</p>${pips(max - b.base, lv - b.base)}</div>${q ? QUEUED : nx.max ? MAXED : buyBtn(`data-rwb="${id}"`, nx.c, nx.locked, nx.m)}</div>`;
}
function rwBaseHTML() {
  const nq = rwQ().length, p = rwThreatP();
  const thr = !p ? 'none tonight' : p > 0.3 ? 'High' : p > 0.2 ? 'Moderate' : 'Low';
  return `<p class="tab-note">Redwell Station: a deep well and a handful of buildings at the foot of the bluff, 640 km out in the Ember Sea. Chance the Varr try the station: <b class="${p > 0.25 ? 'warn' : ''}">${thr}</b>.</p>` +
    `<p class="tab-note">Each night the well sells ${money(rwWater())} of water and the station costs ${money(rwUpkeep())} to run. Building takes the night, as at Scrapline Main.${nq ? ` <b class="ok">${nq} under construction.</b>` : ''}</p>` +
    RW_ORDER.map(rwRowHTML).join('') + (window.__TEST && SAVE.unlimited ? '<div class="btn-col"><button class="ghost" data-rwmax>Build all of Redwell (test mode)</button><button class="ghost" data-rwstrip>Strip Redwell back (test mode)</button></div>' : '');
}
function rwRenderBP() {
  const id = rwSel;
  if (!id || !rwActive()) return;
  const b = RW_BLD[id], lv = rwLv(id), cur = b.lv[lv] || { n: 'Nothing yet', d: '' }, nx = rwNext(id), q = rwQueued(id), max = b.lv.length - 1;
  const mats = nx.m ? ` Needs ${matText(nx.m)}.` : '', list = '<button class="ghost bp-list" data-rwbp="list">Show in list</button>';
  let body;
  if (q) body = `<p class="bp-now"><b>${cur.n}.</b> ${cur.d}</p><p class="bp-next"><b class="ok">Building ${b.lv[q.lv].n.toLowerCase()} tonight.</b> ${b.lv[q.lv].d}</p><div class="bp-act">${QUEUED}${list}</div>`;
  else if (nx.max) body = `<p class="bp-now"><b>${cur.n}.</b> ${cur.d}</p><p class="bp-next">Fully built.</p><div class="bp-act">${MAXED}${list}</div>`;
  else body = `<p class="bp-now"><b>${cur.n}.</b> ${cur.d}</p><p class="bp-next">Next: <b>${nx.n}.</b> ${nx.d}${mats}${nx.locked ? ` <span class="lock">${nx.locked}.</span>` : ''}</p><div class="bp-act">${buyBtn(`data-rwb="${id}"`, nx.c, nx.locked, nx.m)}${list}</div><p class="bp-note">Work starts tonight. Ready at the morning report.</p>`;
  bpEl.innerHTML = `<div class="bp-top"><div><p class="eyebrow">${q ? 'Under construction' : 'Redwell Station'}</p><h3>${b.name}</h3>${pips(max - b.base, lv - b.base)}</div><button class="bp-x" data-rwbp="close" aria-label="Close">×</button></div>${body}`;
  bpEl.hidden = false;
}
const _rwRenderHQ = renderHQ;
renderHQ = function () {
  if (!dsFounded()) rwOnView = false;
  if (rwActive()) hqSel = null;
  _rwRenderHQ();
  if (rwActive()) {
    $('#hq-cap').textContent = 'Redwell · tap a building';
    $('#hq-body').innerHTML = rwBaseHTML();
    rwRenderBP();
  } else if (hqTab === 'contracts' && dsFounded() && rwQ().length) {
    const p = document.querySelector('#hq-body .daybar p');
    if (p) p.insertAdjacentHTML('beforeend', ` Redwell's crews finish ${joinList(rwQ().map(q => RW_BLD[q.id].lv[q.lv].n.toLowerCase()))} tonight.`);
  }
  rwSwitchSync();
};
function rwOrder(id) {
  if (!rwQueue(id)) return false;
  sfx('clank', 0.6); renderHQ(); drawHQView();
  const b = rwSelBox(id); buildFx = { target: 'base', rw: true, x: b.x, y: b.y, w: b.w, h: b.h, t0: performance.now() };
  const step = () => { if (!buildFx || !buildFx.rw) return; drawHQView(); if (performance.now() - buildFx.t0 < 1600) requestAnimationFrame(step); else { buildFx = null; drawHQView(); } };
  requestAnimationFrame(step);
  return true;
}
