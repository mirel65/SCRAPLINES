// ================= V31 mission: The Deepmaw (d_maw) =================
// The Sounding: a sand basin ringed by mesas where the Deepmaw hunts the Tesh herds. The Tesh dug three charge fields;
// we plant a sounder on each, then keep still while they call it in one at a time. When it surfaces on a field the
// charges go up under it and everyone shoots while it thrashes. With the charges spent, Kaddo beats the Tesh drum and
// it comes for the drum: kill it before it gives up and goes deep (bonus), or survive until it does. Varr scavengers
// come through the north gap for the carcass.
const MA_MW = { DZ: { x: 1000, y: 2250 }, L: { x: 1130, y: 2320 }, C: { x: 1000, y: 1100 }, GATE: { x: 1000, y: 1700 },
  F: [{ x: 724, y: 1262 }, { x: 1286, y: 1236 }, { x: 1000, y: 800 }], DRUM: { x: 1000, y: 1110 }, HOME: { x: 1000, y: 640 } };
const MA_MW_MESA = [20, 55, 125, 160, 200, 235, 305, 340].map((d, i) => { const a = d / 180 * Math.PI; return dsMesaPoly(Math.round(1000 + Math.cos(a) * 820), Math.round(1100 + Math.sin(a) * 800), 250, 205, 3131 + i, 18, 0.22); });
MISSIONS.d_maw = {
  id: 'd_maw', type: 'Hunt', desert: true, maNav: true, noHeat: false, P: { DZ: MA_MW.DZ },
  title: () => 'The Deepmaw',
  lede: () => "A Deepmaw has taken forty head of Tesh herd and two herders this season. It hunts the Sounding, a sand basin ringed by mesas. The Tesh dug three charge fields there last night. Plant a sounder on each, then keep still and let them call it onto the charges. When the charges are spent, Kaddo's drum brings it to us. Kill it, or hurt it badly enough that it never comes back.",
  objectives: () => ['Reach the Sounding', 'Plant a sounder on each charge field', 'Draw the Deepmaw onto the charges', 'Kill the Deepmaw or drive it off'],
  auxAt: () => ({ x: MA_MW.DZ.x - 150, y: MA_MW.DZ.y - 120 }),
  // auxiliaries keep off the charge fields: they wait inside the gate, then by the drum
  auxGoal: (sq, i) => G.obj >= 3 ? { x: MA_MW.DRUM.x + (i % 2 ? 1 : -1) * 190, y: MA_MW.DRUM.y + 180, mode: 'hold', r: 70 } : { x: MA_MW.GATE.x + (i % 2 ? 1 : -1) * 120, y: MA_MW.GATE.y - 120, mode: 'hold', r: 80 },
  lines: {
    start: [['KADDO', 'This is the Sounding. The Deepmaw hunts here. My grandfather killed one here with fire and drums.'], ['QUELL', 'You bring the fire. The Tesh dug the charges. Get to the basin.']],
    o1: [['KADDO', 'Three fields, marked with blue cloth. Put your drums on them. Do not wake it yet.'], ['QUELL', 'Stand on each field until the crew has the sounder set.']],
    planted: [['{S}', 'Sounder is set. Next field.'], ['KADDO', 'Good. That one is ready.'], ['{S}', 'Tripod down, hammer primed.']],
    o2: [['KADDO', 'Now the drum. Keep still. Do not walk. It hears walking.'], ['QUELL', 'First sounder is live. Nobody move the walker.']],
    next: [['QUELL', 'Next sounder is live. Stay still and let it come.'], ['KADDO', 'Again. Be stones.']],
    blast: [['QUELL', 'Charges! Right under it!'], ['KADDO', 'It burns! Shoot it now, while it is up!'], ['{S}', 'Direct hit! Light it up!']],
    stray: [['KADDO', 'You walked. It heard you, not the drum.'], ['QUELL', 'It is coming for the walker! Stop moving!']],
    o3: [['KADDO', 'No more charges. Now my drum, in the middle. When it comes up, kill it.'], ['QUELL', 'Keep clear of that drum. It comes up right under it.']],
    varr: [['KADDO', 'Varr in the north gap. They come to steal the carcass.'], ['{S}', 'Veils coming through the north gap!']],
    driven: [['QUELL', 'It is going deep, heading south and down. It will not come back to the Sounding.'], ['KADDO', 'It runs from the Tesh now. That is enough.']],
    killed: [['KADDO', 'The Deepmaw is dead. My grandfather would sing tonight.'], ['QUELL', 'That is the biggest thing I have ever seen die. Somebody photograph it.']],
    win: [['KADDO', 'The herds can come back to the Sounding.'], ['QUELL', 'Good hunting. Fly them home.']],
    lose: [['QUELL', 'Pull out. Back to the lander, all of you.']],
    ambient: [['KADDO', 'Do not stand on the soft sand. It is soft because it moves.'], ['{S}', 'Every time the wind drops I hear it under us.']],
  },
  map() {
    const S = MA_MW;
    return desertSpec({ w: 2000, h: 2400, seed: 31331 + (CTX.c.id % 3), mesas: MA_MW_MESA, dunes: 0.9, wind: 0.15,
      soft: [[S.C.x, S.C.y, 260], [820, 900, 120], [1200, 1450, 120]],
      clear: [[S.DZ.x, S.DZ.y, 220, 'pan'], [S.GATE.x, S.GATE.y, 120, 'small']],
      trails: [[[1000, 2180], [990, 1960], [1000, 1720], [1000, 1500]]],
      obst: [[S.L.x, S.L.y, 50]], block: [[S.L.x, S.L.y, 40]],
      scrub: 8, thorns: 4, stones: 220, bones: 10,
      noTree: (x, y, r) => hyp(x - S.C.x, y - S.C.y) < 520 + r,
      mawNo: (x, y) => hyp(x - S.DZ.x, y - S.DZ.y) < 330 || y > 1980,
      paint: g => {
        paintDZ(g, S.DZ, S.L, 'DZ-E5', -0.35);
        S.F.forEach((f, i) => maChargeField(g, f.x, f.y, 62, 3135 + i));
        // old kills: bleached ribs half buried round the basin
        for (const [x, y, s, a] of [[860, 1020, 2.2, 0.4], [1170, 980, 1.8, 2.1], [1080, 1420, 2.4, 1.2], [760, 1500, 1.6, 2.8], [1300, 760, 2, 0.9]]) dsBones(g, x, y, s, a);
      } });
  },
  setup() {
    const S = MA_MW, ms = G.ms = { plant: [0, 0, 0], snd: [null, null, null], live: -1, spent: [false, false, false], nextT: 0, phase3T: 0, varr: false, strayT: -99, done: false, killed: false };
    opsStart(S.DZ);
    dsAllyVoice('KADDO');
    ms.tesh = [spawnTeshBand(S.DZ.x - 120, S.DZ.y - 80, { name: "Kaddo's hunters", lead: 'Kaddo' }), spawnTeshBand(S.DZ.x + 120, S.DZ.y - 80, { sling: true, name: 'Tesh slingers', lead: 'Yeso' })];
    for (const sq of ms.tesh) allyGoal(sq, S.GATE.x, S.GATE.y, 'push', 80);
    const hp = Math.round(8200 * clamp(G.threat, 0.8, 1.4));
    ms.maw = spawnMaw(S.HOME.x, S.HOME.y, { hp, aggro: 1, sleep: true, upT: 5.2, fleeFrac: 0.65, speed: 74, bite: 0.85, roamR: 300 });
    varrGroup('pick', { breakAt: 0.4 }, [['spear', 1420, 1320], ['spear', 1450, 1350], ['archer', 1400, 1360]]);
  },
  start() { for (const l of this.lines.start) sayLine(l, 2); },
  update(dt) {
    const S = MA_MW, ms = G.ms, mw = ms.maw;
    if (G.obj === 0 && maOursNear(S.GATE, 170)) completeObj();
    if (G.obj === 1) {
      S.F.forEach((f, i) => {
        if (ms.snd[i]) return;
        const on = G.ents.some(u => (u.kind === 'soldier' || u.kind === 'mech') && u.team === 'p' && !u.dead && !u.downed && !(u.squad && u.squad.ally) && hyp(u.x - f.x, u.y - f.y) < 46);
        if (on) ms.plant[i] = Math.min(1, ms.plant[i] + dt / 5);
        if (ms.plant[i] >= 1) { ms.snd[i] = dsSounder(f.x, f.y, { on: false, str: 1.6, breakable: true, label: 'SOUNDER ' + (i + 1) }); sfx('clank', 1, f.x, f.y); sayKey('planted', {}, 1); }
      });
      if (ms.snd.every(Boolean)) completeObj();
    }
    if (G.obj === 2) {
      // one sounder at a time; the next starts a few seconds after the maw goes back under
      if (ms.live < 0 && G.t > ms.nextT && mw.st === 'under') {
        const k = ms.spent.indexOf(false);
        if (k >= 0) { ms.live = k; const s = ms.snd[k]; if (s && !s.dead) s.on = true; else ms.snd[k] = dsSounder(S.F[k].x, S.F[k].y, { on: true, str: 1.6, breakable: true }); if (k > 0) sayKey('next', {}, 2); }
      }
      // it went for something else: say so once in a while
      if (mw.tgt && mw.tgt.e && mw.tgt.e.kind === 'mech' && mw.st === 'under' && G.t - ms.strayT > 25) { ms.strayT = G.t; sayKey('stray', {}, 2); }
      if (ms.spent.every(Boolean) && mw.st === 'under') completeObj();
      if (!ms.varr && ms.spent.filter(Boolean).length >= 2) { ms.varr = true; varrWave([[930, 60], [1070, 60]], 12, { gid: 'scav', target: S.C, mix: { spear: 6, archer: 3, pot: 2 } }); sayKey('varr', {}, 2); }
    }
    if (G.obj === 3 && !ms.done) {
      if (mw.st === 'dead') { ms.done = true; ms.killed = true; CTX.c.mawKilled = true; sayKey('killed', {}, 3); ms.endT = G.t + 4; }
      else if (G.t - ms.phase3T > 115 && mw.st === 'under') {
        ms.done = true; dsG().maws = dsG().maws.filter(m => m !== mw); mw.st = 'dead'; if (ms.drum) ms.drum.on = false;
        sayKey('driven', {}, 3); ms.endT = G.t + 4;
      }
    }
    if (ms.done && G.t > ms.endT) endGame(true);
  },
  onObj(i) {
    const S = MA_MW, ms = G.ms, mw = ms.maw;
    if (i === 1) { sayKey('o1', {}, 2); for (const sq of ms.tesh) allyGoal(sq, S.C.x + (sq.sling ? 140 : -140), S.C.y + 330, 'hold', 70); }
    if (i === 2) { sayKey('o2', {}, 3); dsMawWake(mw); ms.nextT = G.t + 2; }
    if (i === 3) {
      sayKey('o3', {}, 3); ms.phase3T = G.t; mw.fleeFrac = 0.95; mw.aggro = 1.2; mw.upT = 4.6;
      ms.drum = dsSounder(S.DRUM.x, S.DRUM.y, { on: true, str: 1.25, breakable: false, label: 'TESH DRUM' });
      for (const sq of ms.tesh) allyGoal(sq, S.DRUM.x + (sq.sling ? 150 : -150), S.DRUM.y + 120, 'hold', 60);
    }
  },
  onMawSurface(mw, e) {
    const S = MA_MW, ms = G.ms; if (G.obj !== 2) return;
    const k = S.F.findIndex((f, i) => !ms.spent[i] && hyp(f.x - e.x, f.y - e.y) < 85);
    if (k < 0) return;
    ms.spent[k] = true; ms.live = -1; if (ms.snd[k]) { ms.snd[k].on = false; ms.snd[k].dead = true; }
    const f = S.F[k];
    for (let j = 0; j < 7; j++) { const a = j / 7 * TAU + rr(-0.2, 0.2), d = rr(10, 52); explode(f.x + Math.cos(a) * d, f.y + Math.sin(a) * d, 34, 0); }
    damage(e, Math.round(mw.maxHp * 0.17), 'charge', null);
    G.shake = Math.min(10, G.shake + 7);
    sayKey('blast', {}, 3);
  },
  onMawDive() { const ms = G.ms; if (G.obj === 2 && ms.live < 0) ms.nextT = G.t + 5; },
  onMawFlee() { const ms = G.ms; if (G.obj === 2) { ms.live = -1; ms.nextT = G.t + 8; } },
  drawExtra() {
    const S = MA_MW, ms = G.ms;
    // armed fields blink, spent ones lie scorched
    S.F.forEach((f, i) => {
      if (ms.spent[i]) return;
      const on = ms.live === i, k = 0.5 + 0.5 * Math.sin(G.t * (on ? 9 : 3) + i);
      ctx.fillStyle = on ? `rgba(240,90,60,${0.4 + 0.5 * k})` : `rgba(240,180,80,${0.25 + 0.3 * k})`;
      for (let j = 0; j < 4; j++) { const a = j / 4 * TAU + i; ctx.beginPath(); ctx.arc(f.x + Math.cos(a) * 40, f.y + Math.sin(a) * 40, 2, 0, TAU); ctx.fill(); }
      if (G.obj === 1 && !ms.snd[i] && ms.plant[i] > 0) { ctx.strokeStyle = 'rgba(240,200,110,.9)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(f.x, f.y, 30, -Math.PI / 2, -Math.PI / 2 + ms.plant[i] * TAU); ctx.stroke(); }
    });
  },
  marker() {
    const S = MA_MW, ms = G.ms, mw = ms.maw;
    if (G.obj === 0) return { x: S.GATE.x, y: S.GATE.y, r: 120, label: 'THE SOUNDING' };
    if (G.obj === 1) {
      let best = null, bd = 1e9; const m = G.mech && !G.mech.dead ? G.mech : nearestFriend(S.GATE) || S.GATE;
      S.F.forEach((f, i) => { if (ms.snd[i]) return; const d = hyp(f.x - m.x, f.y - m.y); if (d < bd) { bd = d; best = i; } });
      if (best === null) return null;
      return { x: S.F[best].x, y: S.F[best].y, r: 40, label: 'CHARGE FIELD ' + (best + 1), prog: ms.plant[best] };
    }
    if (G.obj === 2) { const k = ms.live >= 0 ? ms.live : ms.spent.indexOf(false); if (k < 0) return null; const f = S.F[k]; return { x: f.x, y: f.y, r: 230, label: 'KEEP STILL' }; }
    if (G.obj === 3) return { x: S.DRUM.x, y: S.DRUM.y, r: 175, label: mw.st === 'dead' ? 'DEEPMAW' : 'TESH DRUM' };
    return null;
  },
  sub() {
    const ms = G.ms, mw = ms.maw;
    if (G.obj === 1) return { f: ms.snd.filter(Boolean).length / 3, txt: `${ms.snd.filter(Boolean).length} of 3 sounders set` };
    if (G.obj === 2) return { f: ms.spent.filter(Boolean).length / 3, txt: `${ms.spent.filter(Boolean).length} of 3 charges fired · Deepmaw ${Math.ceil(Math.max(0, mw.hp) / mw.maxHp * 100)}%` };
    if (G.obj === 3) { const left = Math.max(0, Math.ceil(115 - (G.t - ms.phase3T))); return { f: Math.max(0, mw.hp) / mw.maxHp, txt: mw.st === 'dead' ? 'Deepmaw dead' : `Deepmaw ${Math.ceil(Math.max(0, mw.hp) / mw.maxHp * 100)}% · goes deep in ${left}s` }; }
    return null;
  },
  fail: () => false,
  ledger(win) { return [['Contract', win ? 160000 : 0], ['Deepmaw killed', win && G.ms.killed ? 60000 : 0]]; },
  scout: () => [MA_MW.GATE, MA_MW.C],
};
dsReg('d_maw', { title: 'The Deepmaw', client: 'tesh', type: 'HUNT', tier: 3, big: true,
  blurb: 'A Deepmaw has taken forty head of Tesh herd this season. The Tesh dug charges in the Sounding, the basin where it hunts. Plant sounders on the charge fields, keep still while they call it in, then kill it or drive it off for good.',
  pay: '160,000 cr + 60,000 if it dies', req: dsAfter('d_water'),
  result: (win, c) => win ? { t: c.mawKilled ? 'The Deepmaw of the Sounding is dead. The Tesh will sing about this one.' : 'The Deepmaw went deep and left the Sounding to the Tesh herds.', k: 'good' } : null,
  loseT: 'The Deepmaw still hunts the Sounding.',
  onWin: c => { dsD().flags.missA_maw = c.mawKilled ? 'dead' : 'driven'; const t = dsTesh(); t.loyalty = Math.min(100, (t.loyalty || 50) + 6); } });
