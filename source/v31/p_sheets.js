// ================= sheets =================
const ov = $('#overlay');
function showOverlay(html) { ov.innerHTML = `<div class="sheet"><div class="sheet-body">${html}</div></div>`; ov.hidden = false; ov.scrollTop = 0; }
const objList = mm => `<ol class="objs">${mm.objectives().map((o, i) => `<li class="${G && G.state !== 'brief' && i < G.obj ? 'done' : G && G.state !== 'brief' && i === G.obj ? 'now' : ''}">${o}</li>`).join('')}</ol>`;
const pct = v => `+${Math.round((v - 1) * 100)}%`;
let briefC = null, teamSel = [];
function makeCtx(c, keys) { fleetInit(); return { c, site: c.site ? siteDef(c.site) : null, st: c.site ? SAVE.sites[c.site] : null, team: [...SAVE.squads.filter(s => (keys || []).includes(s.key)), ...SAVE.ponies.filter(p => (keys || []).includes(p.key) && ponyReady(p)).map(p => ({ key: p.key, type: 'pony', pony: true }))] }; }
const capFor = c => c && c.kind === 'landfall' ? SAVE.squads.length : deployCap();
function showBrief(c) {
  const info = contractInfo(c), m = MISSIONS[missionFor(c)];
  CTX = makeCtx(c, []); briefC = c;
  teamSel = SAVE.squads.filter(s => c.kind === 'landfall' || !isSick(s.key)).slice(0, capFor(c)).map(s => s.key); walkerSel = c.kind === 'landfall' ? 'mule' : defaultWalker(); vehSel = defaultVehicle(c);
  showOverlay(`
    <p class="eyebrow">${info.type} · ${info.client} · ${deadlineText(c)}</p>
    <h1>${m.title()}</h1>
    <p class="lede">${m.lede()}</p>
    ${objList(m)}
    <div class="terms"><span>Pays <b>${info.pay}</b></span></div>
    <div class="terms"><span>${isJackalC(c) ? 'Jackal' : 'Oskai'} activity <b>${pct(threatNow())}</b></span><span>Day <b>${SAVE.day}</b></span></div>
    <div class="team-h"><span>Dropship</span><span id="team-n"></span></div>
    <div class="team" id="team"></div>
    ${c.kind === 'landfall' ? `<p class="tab-note">Every squad we have goes in. After the landfall, Bravo and Charlie stay at the base as its garrison.</p>` : c.kind === 'base' && SAVE.garrison.length ? `<p class="tab-note">${garrisonNames()} are already at the base and fight too.</p>` : ''}
    <ul class="how">
      <li><b>Tap</b> a unit or card to select it. Tap ground to move, tap an enemy to focus fire.</li>
      <li><b>Hold fire</b> keeps selected units quiet. Gunfire carries and pulls natives in.</li>
      <li><b>Pilot</b>: left thumb walks, right thumb swings the guns. Push to the outer ring to fire.</li>
      <li><b>Walkers</b> carry limited ammo and get no resupply. A damaged walker spends one to three days in the shop and can still go out with a patched hull. One that gets knocked down is out for a week.</li>
      ${B_('airship') ? `<li><b>Albatross</b>: ${B_('airship')} bombing run${B_('airship') > 1 ? 's' : ''}. Tap the button, then tap the ground.</li>` : ''}
    </ul>
    <div class="btn-col"><button class="deploy" data-act="deploy">Deploy</button><button class="ghost" data-act="back">${founded() ? 'Back to base' : 'Back to the board'}</button></div>`);
  renderTeam();
}
function renderTeam() {
  const box = $('#team'); if (!box) return;
  const cap = capFor(briefC);
  const lbl = t => briefC.kind === 'landfall' ? '' : `<p class="tm-h">${t}</p>`, vb = vehicleButtons(briefC);
  box.innerHTML = lbl('Walker') + walkerButtons(briefC) + (vb ? lbl('Vehicle · its own slot') + vb : '') + lbl('Squads and Ponies') +
    SAVE.squads.map(s => { const p = poolOf(s.key), on = teamSel.includes(s.key), off = briefC.kind !== 'landfall' && isSick(s.key); return `<button class="tm${on ? ' on' : ''}${off ? ' off' : ''}" data-tm="${s.key}" aria-pressed="${on}"><b><i style="background:${p.color}"></i>${p.name}</b><small>${off ? 'Off duty today' : `${TYPES[s.type].label} · ${p.lead}`}</small></button>`; }).join('') + (briefC.kind === 'landfall' ? '' : ponyButtons());
  $('#team-n').textContent = `${teamSel.length} of ${cap} slot${cap > 1 ? 's' : ''}${SAVE.squads.length + SAVE.ponies.length > cap ? ' · bigger pad carries more' : ''}`;
}
function showPause() {
  if (G.tour) { showOverlay(`
    <p class="eyebrow">Free roam · ${M.title()}</p>
    <h1>${M.title()}</h1>
    <p class="lede">Walk Old Mule around, or tap a squad and send it somewhere. Nothing here costs anything.</p>
    <div class="btn-col"><button class="deploy" data-act="resume">Keep walking</button><button class="ghost" data-act="sound">Sound: ${sound ? 'on' : 'off'}</button><button class="ghost" data-act="leave">Back to the board</button></div>`); return; }
  showOverlay(`
    <p class="eyebrow">Paused · ${fmt(G.t)} on the ground</p>
    <h1>${M.title()}</h1>
    ${objList(M)}
    <div class="btn-col">
      <button class="deploy" data-act="resume">Resume</button>
      <button class="ghost" data-act="sound">Sound: ${sound ? 'on' : 'off'}</button>
      <button class="ghost" data-act="abort">Abort contract</button>
    </div>
    <ul class="how">
      <li><b>Command:</b> tap to select, tap ground to move, tap an enemy to attack. Drag to pan, pinch to zoom.</li>
      <li><b>Pilot:</b> left thumb walks, right thumb aims, outer ring fires. KICK IT clears a jam.</li>
      <li><b>Keyboard:</b> P pilots, WASD walks, mouse aims and fires, Space fires rockets, E kicks, H holds fire.</li>
    </ul>`);
}
function computeLedger() {
  const win = G.result === 'win', m = G.mech;
  const lines = M.ledger(win).filter(l => l[1] !== 0 || l[0] === 'Contract');
  const ammo = Math.round((G.rounds * 45 + G.rocketsFired * 3000 + G.nades * 400) * (B_('depot') ? 0.5 : 1));
  const death = Math.round(G.lost * 12000 * (B_('med') ? 0.5 : 1));
  const repairs = m.absent ? 0 : Math.round((m.dead ? 160000 : Math.round(Math.max(0, (m.hp0 ?? m.maxHp) - Math.max(0, m.hp)) / m.maxHp * 50000) + (m.reboots < 1 ? 15000 : 0)) * (B_('hangar') >= 2 ? 0.5 : 1));
  lines.push(['Ammunition', -(ammo + Math.round(((G.ponyRounds || 0) * 15 + (G.vehRounds || 0) * 15 + (G.vehShells || 0) * 400) * (B_('depot') ? 0.5 : 1)))], ['Death benefits', -death], ['Mech repairs', -repairs]);
  const pr = ponyRepairs(); if (pr) lines.push(['Pony repairs', -pr]);
  const vr = vehicleRepairs(); if (vr) lines.push(['Vehicle repairs', -vr]);
  if (G.bombs) lines.push(['Albatross fuel and bombs', -G.bombs * 8000]);
  if (!win && CTX.c.kind !== 'landfall') lines.push(['Mobilization', -40000]);
  return { lines, net: lines.reduce((s, l) => s + l[1], 0) };
}
function applyResult(win) {
  const c = CTX.c, s = CTX.site;
  SAVE.contracts = SAVE.contracts.filter(x => x.id !== c.id);
  const rk = RESULTS[c.kind] ? c.kind : missionFor(c);
  if (RESULTS[rk]) return RESULTS[rk](win, c, s);
  switch (c.kind) {
    case 'landfall':
      if (!win) { SAVE.contracts.push(c); return { t: c.step ? 'The caves are still theirs. We can go back in when we are ready.' : 'The valley is still theirs. We can try again when we are ready.', k: 'bad' }; }
      SAVE.stage = c.step + 1;
      if (SAVE.stage >= 2) { SAVE.garrison = SAVE.squads.filter(s => s.key === 'BRAVO' || s.key === 'CHARLIE'); SAVE.squads = SAVE.squads.filter(s => !SAVE.garrison.includes(s)); seedContracts(); return { t: 'The Spur is ours. Scrapline Main is open for business.', k: 'good' }; }
      seedLandfall(); return { t: 'The valley is ours. The first crew is camped at the cave mouth.', k: 'good' };
    case 'defend': return win ? { t: c.foe === 'jackals' ? `${s.name} held. The Jackals loaded their wounded and drove off.` : `${s.name} held. The Oskai melted back into the trees.`, k: 'good' } : siteLoss(c.site, true, c.foe);
    case 'jackals': {
      const cg = c.cargo || JACKAL_CARGO[0];
      if (win) { SAVE.stock[cg.res] += cg.n; return { t: `The stolen hauler rolled through our gate with ${qty(cg.res, cg.n)} aboard. Kestrel paid the recovery fee, and nobody asked about the cargo.`, k: 'good' }; }
      SAVE.contracts.push(c); return { t: 'The Jackals keep their loot. The camp is still up the logging road.', k: 'bad' };
    }
    case 'hopper':
      if (win) { SAVE.rook = true; SAVE.stock.ore += 30; return { t: "Vasko's Rook is scrap and Vasko ran for the trees. We hauled 30 t of its kythite plate home.", k: 'good' }; }
      SAVE.contracts.push(c); return { t: 'Vasko still has his walker. The bounty stays open.', k: 'bad' };
    case 'base': return win ? { t: c.foe === 'jackals' ? 'Scrapline Main held. The Jackals drove off with their wounded.' : 'Scrapline Main held. The war band broke on the perimeter.', k: 'good' } : baseLoss(true, c.foe);
    case 'bulwark':
      if (win) { SAVE.flags.bulwark = true; SAVE.stock.ore += 40; return { t: 'The Bulwark is scrap and Dorn ran for the trees. We hauled 40 t of its plate home.', k: 'good' }; }
      SAVE.contracts.push(c); return { t: 'Dorn still has the Bulwark. The bounty stays open.', k: 'bad' };
    case 'jfort':
      if (win) { SAVE.flags.rustgate = true; SAVE.stock.ore += 60; return { t: 'Rustgate is ours to strip. We hauled 60 t of kythite plate home. Without Vasko, the Jackal crews will not be raiding Scrapline Main again.', k: 'good' }; }
      SAVE.contracts.push(c); return { t: 'Rustgate still stands. The contract stays on the board.', k: 'bad' };
    case 'great':
      if (win) { SAVE.flags.great = true; SAVE.stock.glass += 10; return { t: 'The Great Settlement has fallen. Kestrel sent 10 kg of starglass from the vein, and the Oskai will attack our sites far less often.', k: 'good' }; }
      SAVE.contracts.push(c); return { t: 'The Great Settlement still stands. The contract stays on the board.', k: 'bad' };
    case 'convoy': { const cg = c.cargo || JACKAL_CARGO[0];
      if (win) { SAVE.stock[cg.res] += cg.n; return { t: `The convoy is stopped. We brought ${qty(cg.res, cg.n)} home from the wrecks.`, k: 'good' }; }
      return { t: 'The convoy got through. The cargo is gone.', k: 'bad' }; }
    case 'prison': return win ? { t: `${G.ms.saved} surveyor${G.ms.saved === 1 ? '' : 's'} brought home.`, k: 'good' } : { t: 'The surveyors are still in Jackal hands.', k: 'bad' };
    case 'depot': if (win) SAVE.flags.fuelOut = SAVE.day + 4; return win ? { t: 'The fuel depot burned. The Jackals will be short of fuel for the next few days.', k: 'good' } : { t: 'The depot is still standing.', k: 'bad' };
    case 'hunt': return win ? { t: 'All four Thornbacks are dead and the drone is home.', k: 'good' } : { t: 'The Thornbacks are still loose in the valley.', k: 'bad' };
    case 'survey': return win ? { t: `The sensors are up. ${G.ms.saved} surveyor${G.ms.saved === 1 ? '' : 's'} made it home.`, k: 'good' } : { t: 'The survey failed.', k: 'bad' };
    case 'relief': return win ? { t: `The outpost is evacuated. ${crewAlive(G.ms.workers)} Kestrel worker${crewAlive(G.ms.workers) === 1 ? '' : 's'} got out.`, k: 'good' } : { t: 'The outpost fell.', k: 'bad' };
    case 'raid':
      if (win) { SAVE.sites[c.site] = freshSite(); return { t: `${s.name} is ours. The crew dug in and ${aOr(INST[s.inst].name.toLowerCase())} goes up today. It sends ${qty(s.res, s.out[1])} a night home from tonight.`, k: 'good' }; }
      return { t: `The claim on ${s.name} failed. The seam is still open.`, k: 'bad' };
    case 'retake':
      if (win) { SAVE.sites[c.site] = freshSite(); return { t: `${s.name} is back in our hands, stripped bare. The ${INST[s.inst].struct} earns again tonight.`, k: 'good' }; }
      return { t: `${s.name} stays in Oskai hands.`, k: 'bad' };
    case 'escort': return win ? { t: 'The hauler made it through the gate.', k: 'good' } : { t: 'The hauler burned on the road.', k: 'bad' };
    case 'mayday': return win ? { t: `${G.ms.rescued} survivor${G.ms.rescued === 1 ? '' : 's'} brought home.`, k: 'good' } : { t: 'The downed hauler was lost.', k: 'bad' };
    case 'homestead': { const pl = c.place || HOMESTEADS[0], n = crewAlive(G.ms.settlers || []);
      return win ? { t: `${pl} held. ${n} of the 6 settlers are alive, and the Colonial Authority paid. A little late, but it paid.`, k: 'good' } : { t: `${pl} was lost. The Authority will send someone to count the damage.`, k: 'bad' }; }
    case 'cull': return win ? { t: `The Division has its sample: ${G.kills} specimens from Survey Area 14. A collection team went down as we came up.`, k: 'good' } : { t: 'The sample is incomplete. The Division does not pay for partial work.', k: 'bad' };
    case 'captives': return win ? { t: `${G.ms.loaded} Oskai prisoner${G.ms.loaded === 1 ? '' : 's'} went up in the Division transport. Nobody told us where it was going.`, k: 'good' } : { t: 'No live specimens for the Division this time.', k: 'bad' };
    case 'trophy':
      if (win) { SAVE.flags.tusk = true; return G.ms.tusks ? { t: 'Old Hollowtusk is dead and both tusks are on their way off-world. The cash arrived before the lander did.', k: 'good' } : { t: `Old Hollowtusk is dead, but the tusks were shattered. ${fenceOf(c).name} paid half and made sure we noticed.`, k: 'warn' }; }
      SAVE.contracts.push(c); return { t: 'Old Hollowtusk is still out there in the fen.', k: 'bad' };
    case 'relics': { const n = G.ms.home || 0; return win ? { t: 'All three relics are crated and gone. The Oskai will come back to three empty altars.', k: 'good' } : { t: n ? `We got ${n} relic${n === 1 ? '' : 's'} out before we pulled back. ${fenceOf(c).name} paid for those.` : 'The relics are still on their altars.', k: n ? 'warn' : 'bad' }; }
    case 'heist': return win ? { t: 'The crate is back with its owners. Unopened, as far as anyone will admit.', k: 'good' } : { t: `The crate is gone. ${fenceOf(c).name} will remember this.`, k: 'bad' };
  }
  return null;
}
function showEnd() {
  const win = G.result === 'win', m = G.mech;
  // V20: a mission can ask the player to decide something before the contract is settled (M.choice, on a win)
  if (win && M.choice && G.choice === undefined) {
    const q = M.choice();
    showOverlay(`<p class="eyebrow">Contract fulfilled · Day ${SAVE.day}</p><h1>${q.title}</h1><p class="lede">${q.text}</p>
      <div class="choice">${q.opts.map(o => `<button class="deploy alt" data-choice="${o.id}"><b>${o.label}</b><small>${o.note}</small></button>`).join('')}</div>`);
    return;
  }
  const L = computeLedger();
  if (!G.paid) {
    G.paid = true; SAVE.credits += L.net;
    SAVE.stats.runs++; if (win) SAVE.stats.wins++; SAVE.stats.kills += G.kills;
    G.outcome = applyResult(win); G.fleetNote = fleetAfter();
    writeSave();
  }
  const ms = G.ms, hp = e => Math.ceil(Math.max(0, e.hp) / e.maxHp * 100) + '%';
  const extra = M.endStat ? M.endStat(ms, hp) : M.id === 'recover' ? `<div><dt>Survivors</dt><dd>${ms.rescued} of 3</dd></div>`
    : M.id === 'escort' ? `<div><dt>Hauler</dt><dd>${ms.hauler.dead ? 'lost' : hp(ms.hauler)}</dd></div>`
    : M.id === 'defend' ? `<div><dt>${INST[CTX.site.inst].struct}</dt><dd>${hp(ms.rig)}</dd></div>`
    : M.id === 'base' ? `<div><dt>Command post</dt><dd>${hp(ms.cmd)}</dd></div>`
    : M.id === 'homestead' ? `<div><dt>Settlers</dt><dd>${crewAlive(ms.settlers)} of 6</dd></div>`
    : M.id === 'captives' ? `<div><dt>Prisoners</dt><dd>${ms.loaded || 0} delivered</dd></div>`
    : M.id === 'relics' ? `<div><dt>Relics</dt><dd>${ms.home || 0} of 3</dd></div>`
    : M.id === 'trophy' ? `<div><dt>Tusks</dt><dd>${ms.bull && ms.bull.dead ? (ms.tusks ? 'intact' : 'shattered') : '-'}</dd></div>`
    : ms.post ? `<div><dt>Beacon</dt><dd>${hp(ms.post)}</dd></div>`
    : `<div><dt>Driven off</dt><dd>${G.fled}</dd></div>`;
  const o = G.outcome;
  showOverlay(`
    <p class="eyebrow">${win ? 'Contract fulfilled' : G.aborted ? 'Contract aborted' : 'Contract failed'} · Day ${SAVE.day}</p>
    <h1>${win ? 'Mission complete' : 'Mission failed'}</h1>
    ${o || G.fleetNote ? `<ul class="events">${o ? `<li class="${o.k}">${o.t}</li>` : ''}${G.fleetNote ? `<li class="warn">${G.fleetNote}</li>` : ''}</ul>` : ''}
    <dl class="stats">
      <div><dt>Time</dt><dd>${fmt(G.t)}</dd></div>
      <div><dt>${G.foe === 'jackals' ? 'Jackals downed' : 'Natives downed'}</dt><dd>${G.kills}</dd></div>
      <div><dt>Contractors lost</dt><dd>${G.lost} of ${G.squads.filter(s => !s.pony && !s.veh).length * 4}</dd></div>
      <div><dt>${m.absent ? 'Walker' : WALKERS[m.model || 'mule'].name}</dt><dd>${m.absent ? 'none' : m.dead ? 'scrap' : hp(m)}</dd></div>
      <div><dt>Rounds fired</dt><dd>${m.absent ? '-' : `${G.rounds} of ${m.ammo0}`}</dd></div>
      ${extra}
    </dl>
    <div class="ledger">${L.lines.map(([k, v]) => `<div><span>${k}</span><span>${money(v)}</span></div>`).join('')}<div class="net"><span>Net</span><b>${money(L.net)}</b></div></div>
    <button class="deploy" data-act="home">${CTX.c.kind === 'landfall' ? 'Continue' : 'Fly home'}</button>
    <p class="foot">Credits now ${money(SAVE.credits)}</p>`);
}
function showDayReport(rep) {
  const yard = rep.yard || [];
  showOverlay(`
    <p class="eyebrow">Morning report · Scrapline Main</p>
    <h1>Day ${SAVE.day}</h1>
    ${rep.events.length ? `<ul class="events">${rep.events.map(e => `<li class="${e.k}">${e.t}</li>`).join('')}</ul>` : '<p class="lede">A quiet night. Nothing came out of the trees.</p>'}
    ${dayEventHTML(rep.dev)}
    ${yard.length ? `<div class="ledger yard-l"><div class="net" style="border:0;margin:0;padding:0"><span>Into the yard</span></div>${yard.map(([k, r, n]) => `<div><span>${k}</span><span><i class="rdot" style="background:${RES[r].col}"></i>${qty(r, n)}</span></div>`).join('')}</div>` : ''}
    ${rep.moves && rep.moves.length ? `<ul class="events">${rep.moves.map(e => `<li class="${e.k}">${e.t}</li>`).join('')}</ul>` : ''}
    <div class="ledger">${rep.lines.map(([k, v]) => `<div><span>${k}</span><span>${money(v)}</span></div>`).join('')}<div class="net"><span>Overnight</span><b>${money(rep.net)}</b></div></div>
    <div class="terms"><span>Yard worth <b>${money(stockValue())}</b></span><span>Credits <b>${money(SAVE.credits)}</b></span></div>
    <button class="deploy" data-act="hq">Open the board</button>`);
}
function showIntro() {
  showOverlay(`
    <p class="eyebrow">Scrapline Contracting · Planet Hesper · Landfall</p>
    <h1>The Kessel Spur</h1>
    <p class="lede">Three squads, a sixty-year-old mech and the deed to one drill site. The survey drones found a valley under a mountain, with caves in the cliff big enough to hide a whole base. The Oskai got there first.</p>
    <ul class="how">
      <li><b>Landfall</b>: take the valley, then the caves. Those caves become Scrapline Main.</li>
      <li><b>Old Mule</b> has ${mechStats().ammo} rounds, a cracked hull and no resupply. Let the squads do the cheap work.</li>
      <li>Every claim has to be <b>held</b> once the beacon goes in. The Oskai always come back for it.</li>
    </ul>
    <button class="deploy" data-act="intro">Drop in</button>`);
}
function showFounded() {
  showOverlay(`
    <p class="eyebrow">Scrapline Contracting · Day ${SAVE.day}</p>
    <h1>Scrapline Main</h1>
    <p class="lede">The caves are ours, and there is only one way in: the entrance cavern, where the trucks will unload. Old Mule sleeps in the great cavern off it, the crews have cots in the west galleries, and the command post is a desk in the deep cave behind. ${garrisonNames()} stay behind as the garrison. Alpha flies with the Mule from now on.</p>
    <ul class="how">
      <li><b>Contracts</b> pay the bills, and each one takes the whole day. Kestrel Mining, the Colonial Authority, the Federation Research Division and the Black Market all post work.</li>
      <li><b>Base</b>: the caves come first. Each command post upgrade clears more of the bay, and the wall pushes out into the jungle.</li>
      <li><b>Sites</b> fill the yard every night: crude from the rigs, kythite from the mines, black sand, starglass.</li>
      <li><b>Market</b>: Kestrel buys it all. Prices move every night. Walls and plating need kythite.</li>
      <li><b>Army</b>: hire squads, fix up Old Mule, train the crews. The garrison guards the base on its own.</li>
    </ul>
    <button class="deploy" data-act="hq">Open the board</button>`);
}
function showStage1() {
  showOverlay(`
    <p class="eyebrow">Landfall · The valley</p>
    <h1>Camp at the cliff</h1>
    <p class="lede">The valley is ours and the first crew has tents up at the cave mouth. The Oskai pulled back into the caves under the Spur. Tomorrow's work is today: clear them out.</p>
    <button class="deploy" data-act="hq">Open the board</button>`);
}
function startMission(c, keys, wk) {
  ov.innerHTML = '<div class="loading">Deploying…</div>'; ov.hidden = false;
  CTX = makeCtx(c, keys); CTX.walker = c.kind === 'landfall' ? 'mule' : wk !== undefined ? wk : defaultWalker();
  setTimeout(() => {
    newGame(MISSIONS[missionFor(c)]);
    $('#hq').hidden = true; $('#hud-top').hidden = false; setModeDom('cmd'); resize();
    el.title.textContent = M.title();
    buildCards(); measure(); G.state = 'play'; ov.hidden = true;
    banner(M.type, M.objectives()[0]); M.start(); updateHUD();
  }, 40);
}
function mapCanvases() { mmCv.height = Math.round(mmCv.width * MAP_H / MAP_W); mmCv.style.height = Math.round(56 * MAP_H / MAP_W) + 'px'; renderGround(); renderBrush(); renderMini(); initFog(); }
function startTour(siteId) {
  ov.innerHTML = '<div class="loading">Heading out…</div>'; ov.hidden = false;
  CTX = { c: { kind: 'tour', id: 0 }, site: siteId ? siteDef(siteId) : null, st: siteId ? SAVE.sites[siteId] : null, team: SAVE.squads.slice(0, siteId ? 4 : 4), walker: defaultWalker() || 'mule' };
  setTimeout(() => {
    newGame(MISSIONS.tour);
    $('#hq').hidden = true; $('#hud-top').hidden = false; setModeDom('cmd'); resize();
    el.title.textContent = M.title();
    buildCards(); measure(); G.state = 'play'; ov.hidden = true;
    banner('Free roam', M.title()); M.start(); updateHUD();
  }, 40);
}
function newGame(m) {
  M = m; uid = 1;
  G = { t: 0, state: 'brief', ents: [], projs: [], bullets: [], fx: [], texts: [], wrecks: [], squads: [], sel: new Set(), mode: 'cmd', armed: null,
    obj: 0, groups: {}, ms: {}, spawnQ: [], kills: 0, fled: 0, lost: 0, rounds: 0, rocketsFired: 0, nades: 0, bombs: 0, shake: 0, follow: false, endT: 0, result: null,
    visT: 0, tips: 0, heal: null, weap: buildWeapons(), contactT: -99, beastSaid: false, ambT: rr(35, 50), paid: false, aborted: false,
    threat: threatNow() * (CTX.site && (CTX.c.kind === 'defend' || CTX.c.kind === 'retake') ? 1 + 0.12 * (CTX.site.tier - 1) : 1), force: 0.38 + 0.16 * (CTX.team.length + (m.id === 'base' ? SAVE.garrison.length : 0)), airRuns: B_('airship'), airship: null, outcome: null, rings: [], tour: false, noFog: false, foe: CTX.c.foe || null };
  buildMap(m.map()); mapCanvases();
  m.setup();
  if (B_('comms')) for (const p of (m.scout ? m.scout() : [])) exploreCircle(p.x, p.y, 230);
  finalizeGroups();
  G.sel = new Set(G.mech.absent ? G.squads.filter(alive) : [G.mech]);
  cam.z = defaultZoom(); centerOn(G.mech.absent ? (G.squads[0] || { x: MAP_W / 2, y: MAP_H / 2 }) : G.mech);
  for (const k of ['move', 'aim']) { sticks[k].active = false; sticks[k].dx = sticks[k].dy = 0; }
  ptrs.clear(); pinch = null; mouseAim.active = false;
  radioQ = []; radioCd = 0; $('#radio').innerHTML = '';
  updVision();
}
function pause() { if (G.mode === 'pilot') { for (const k of ['move', 'aim']) sticks[k].active = false; ptrs.clear(); } G.state = 'paused'; showPause(); }
function resume() { G.state = 'play'; ov.hidden = true; }
let abortArm = 0;
ov.addEventListener('click', e => {
  const b = e.target.closest('[data-act],[data-tm],[data-wk]'); if (!b) return; audioInit();
  if (b.dataset.wk !== undefined) { const k = b.dataset.wk || null; if (!briefC || briefC.kind === 'landfall' || (k && !walkerUsable(k))) return; walkerSel = k; sfx('ui'); renderTeam(); return; }
  if (b.dataset.tm) {
    const k = b.dataset.tm, i = teamSel.indexOf(k);
    if (briefC && briefC.kind === 'landfall') return;
    if (i < 0 && isSick(k)) { sfx('ui'); return; }   // V23: off duty today (a morning event)
    if (i >= 0) teamSel.splice(i, 1); else if (teamSel.length < capFor(briefC)) teamSel.push(k); else return;
    sfx('ui'); renderTeam(); return;
  }
  const a = b.dataset.act;
  if (a === 'deploy') startMission(briefC, teamSel.slice(), walkerSel);
  else if (a === 'back') { ov.hidden = true; CTX = null; }
  else if (a === 'resume') resume();
  else if (a === 'sound') { sound = !sound; b.textContent = `Sound: ${sound ? 'on' : 'off'}`; }
  else if (a === 'abort') {
    if (Date.now() - abortArm > 4000) { abortArm = Date.now(); b.textContent = 'Tap again to abort'; b.classList.add('armed'); return; }
    G.aborted = true; G.state = 'play'; endGame(false); G.endT = 10; ov.hidden = true;
  }
  else if (a === 'home') {
    if (!G || G.reported) return; G.reported = true;
    if (CTX.c.kind === 'landfall') { if (G.result !== 'win') openHQ(); else if (SAVE.stage >= 2) { openHQ(); showFounded(); } else { openHQ(); showStage1(); } return; }
    showDayReport(advanceDay());
  }
  else if (a === 'hq' || a === 'leave') openHQ();
  else if (a === 'intro') { SAVE.seenIntro = true; writeSave(); ov.hidden = true; }
});

// ---------- V23: the morning event in the report ----------
function dayEventHTML(dev) {
  if (!dev) return '';
  const open = dev.opts && SAVE.dayEvent && SAVE.dayEvent.id === dev.id, def = open ? dev.opts.find(o => o.id === SAVE.dayEvent.def) : null;
  return `<div class="dev${dev.k ? ' dev-' + dev.k : ''}"><p class="dev-h">${dev.title}</p><p>${dev.t}</p>${open ? `<div class="dev-opts">${dev.opts.map(o => `<button class="ghost dev-b" data-ev="${o.id}"><b>${o.label}</b><small>${o.note}</small></button>`).join('')}</div>${def ? `<p class="dev-def">If nobody decides: ${def.label.toLowerCase()}.</p>` : ''}` : ''}${dev.res ? `<p class="dev-res${dev.res.k ? ' dev-' + dev.res.k : ''}">${dev.res.t}</p>` : ''}</div>`;
}
ov.addEventListener('click', e => {
  const b = e.target.closest('[data-ev]'); if (!b || !SAVE.dayEvent) return;
  audioInit(); sfx('ui'); resolveDayEvent(b.dataset.ev); if (SAVE.report) showDayReport(SAVE.report);
});
// opening the board with a choice still open settles it on its default (capture, so it runs before the board opens)
ov.addEventListener('click', e => { if (SAVE && SAVE.dayEvent && e.target.closest('[data-act="hq"]')) resolveDayEvent(null); }, true);
