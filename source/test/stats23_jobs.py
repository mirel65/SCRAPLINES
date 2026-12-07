import asyncio, sys, time, json, os
from playwright.async_api import async_playwright
URL='file://'+sys.argv[1]
PLAN = sys.argv[2].split(',') if len(sys.argv) > 2 else []
FF = "(() => { let now = 0; window.requestAnimationFrame = cb => setTimeout(() => { now += 50; cb(now); }, 0); performance.now = () => now; })();"
BOT = """() => {
  const { G, M } = window.__S(); if (!G || G.state !== 'play') return null;
  const ms = G.ms; let tx, ty;
  if (window.__GOD) for (const e of G.ents) if (e.team === 'p' && !e.dead && (e.kind === 'soldier' || e.kind === 'mech' || e.kind === 'pony')) { e.hp = e.maxHp; if (e.kind === 'mech' && e.ammo < 60) e.ammo = 200; }
  const mk = M.marker && M.marker();
  // per-mission rules live in test/bot_*.js files: window.__BOT[missionId](S, G, M, ms, mk) returns a result to stop here, or nothing to fall through
  if (window.__BOT && window.__BOT[M.id]) { const r = window.__BOT[M.id](window.__S(), G, M, ms, mk); if (r) return r; }
  if (M.id === 'convoy' && G.obj === 1) { const t = ms.trucks.find(x => !x.dead); if (t) { tx = t.x + 60; ty = t.y + 40; } }
  if (tx !== undefined) {}
  else if (M.id === 'defend') { const r = ms.rig; tx = r.x + (700 - r.x) * 0.3; ty = r.y + (860 - r.y) * 0.3; }
  else if (M.id === 'base') { const o = window.__S().ev('BOFF'); tx = 1000 + o.x; ty = 960 + o.y; }
  else if (M.id === 'escort') {
    const h = ms.hauler;
    if (G.obj === 1 && !ms.log.cleared && Math.hypot(h.x - ms.log.x, h.y - ms.log.y) < 260) { tx = ms.log.x; ty = ms.log.y; }
    else { tx = h.x + Math.cos(h.a) * 70; ty = h.y + Math.sin(h.a) * 70; }
  } else if (M.id === 'recover' && G.obj === 2) { const h = ms.hauler; tx = h.x + Math.cos(h.a) * 70; ty = h.y + Math.sin(h.a) * 70; }
  else if (M.id === 'heist' && G.obj === 3) { const h = ms.hauler; tx = h.x + Math.cos(h.a) * 70; ty = h.y + Math.sin(h.a) * 70; }
  else if (mk) { tx = mk.x; ty = mk.y + (mk.search ? -40 : 0); }
  if (tx === undefined) return { obj: G.obj, t: Math.round(G.t), n: G.ents.filter(e => e.team === 'n').length, idle: 1 };
  const m = G.mech, live = m && !m.absent && !m.dead && !m.downed;
  if (M.id === 'spur' && G.obj === 2 && mk) {
    if (m && !m.dead) m.order = { type: 'hold', x: 880, y: 1040 };
    G.squads.forEach((sq, i) => { sq.order = { type: 'hold', x: mk.x + [-30, 30, -20, 20][i], y: mk.y + [0, 0, 30, 30][i] }; });
    return { obj: G.obj, t: Math.round(G.t), n: G.ents.filter(e => e.team === 'n').length };
  }
  if (M.id === 'captives' && G.obj === 3) {
    const cs = ms.captives.filter(c => !c.dead && !c.bound);
    G.squads.forEach((sq, i) => { const c = cs[i % Math.max(1, cs.length)]; if (c) sq.order = { type: 'hold', x: c.x + 14, y: c.y }; });
    if (live && mk) m.order = { type: 'hold', x: mk.x, y: mk.y + 70 };
    return { obj: G.obj, t: Math.round(G.t), n: G.ents.filter(e => e.team === 'n').length, cap: ms.captives.filter(c => !c.dead).length, bound: ms.captives.filter(c => !c.dead && c.bound).length };
  }
  if (M.id === 'relics' && mk && (G.obj === 1 || mk.label === 'DROPPED RELIC')) {
    if (m && !m.dead) m.order = { type: 'hold', x: mk.x, y: mk.y + 80 };
    G.squads.forEach((sq, i) => { sq.order = { type: 'hold', x: mk.x + [0, -60, 60, 0][i % 4], y: mk.y + [12, 50, 50, 90][i % 4] }; });
    return { obj: G.obj, t: Math.round(G.t), n: G.ents.filter(e => e.team === 'n').length, rel: ms.relics.map(R => R.state[0]).join('') };
  }
  let nring = G.rings.find(r => r.team === 'n' && !r.segs.some(s => s.dead));
  if (M.id === 'great') nring = G.obj === 1 ? M.outer : G.obj === 3 ? M.inner : null;
  if (M.id === 'jfort' && G.obj !== 1) nring = null;
  if (M.id === 'jfort' && G.obj >= 2 && live && mk) { const tgt = G.obj === 2 ? G.ms.rooks.find(r => !r.dead && r.seen) : G.ms.goliath; if (tgt && !tgt.dead && Math.hypot(tgt.x - m.x, tgt.y - m.y) < 320) { m.order = { type: 'attack', target: tgt }; if (m.rockets > 0 && !m.salvo) window.__S().fireRockets(tgt.x, tgt.y); G.squads.forEach((sq, i) => { sq.order = { type: 'hold', x: m.x + [-50, 50, -25, 25][i % 4], y: m.y + 60 }; }); return { obj: G.obj, t: Math.round(G.t), n: G.ents.filter(e => e.team === 'n').length, tgt: Math.round(tgt.hp) }; } }
  if (nring && live && G.obj >= 1 && (M.id === 'fort' || M.id === 'retake' || M.id === 'great' || M.id === 'jfort' || M.id === 'captives')) {
    let best = null, bd = 1e9; for (const s of nring.segs) if (!s.gate && !s.dead) { const d = Math.hypot(s.x - m.x, s.y - m.y); if (d < bd) { bd = d; best = s; } }
    m.order = { type: 'attack', target: best };
    if (m.rockets > 0 && !m.salvo && bd < 300) window.__S().fireRockets(best.x, best.y);
    G.squads.forEach((sq, i) => { sq.order = { type: 'hold', x: m.x + [-50, 50, -25, 25][i % 4], y: m.y + 70 }; });
    return { obj: G.obj, t: Math.round(G.t), n: G.ents.filter(e => e.team === 'n' && !e.fixed).length, breach: Math.round(bd) };
  }
  if (mk && live && mk.r > 150 && !mk.search && M.id !== 'defend' && M.id !== 'base') { const d = Math.hypot(m.x - mk.x, m.y - mk.y) || 1; if (d > mk.r * 0.5) { tx = mk.x + (m.x - mk.x) / d * mk.r * 0.5; ty = mk.y + (m.y - mk.y) / d * mk.r * 0.5; } }
  if (!live && mk && !['escort', 'defend', 'base'].includes(M.id) && !(M.id === 'recover' && G.obj === 2)) { tx = mk.x; ty = mk.y; }
  const halt = live && !['defend', 'base', 'escort', 'convoy'].includes(M.id) && !(M.id === 'recover' && G.obj === 2) && !(M.id === 'heist' && G.obj === 3) && G.ents.some(e => e.team === 'n' && e.seen && !e.flee && !e.fixed && !e.perch && !e.parked && Math.hypot(e.x - m.x, e.y - m.y) < 250);
  if (halt) { tx = m.x; ty = m.y; }
  if (m && !m.dead) m.order = { type: 'hold', x: tx, y: ty };
  let lx = tx, ly = ty;
  if (live && !['defend', 'base', 'escort'].includes(M.id) && !(M.id === 'recover' && G.obj === 2) && !(M.id === 'heist' && G.obj === 3)) { const d = Math.hypot(tx - m.x, ty - m.y) || 1, k = halt ? 0 : Math.min(d, 55); lx = m.x + (tx - m.x) / d * k; ly = m.y + (ty - m.y) / d * k; }
  G.squads.forEach((sq, i) => { sq.order = { type: 'hold', x: lx + [-50, 50, -25, 25, 0][i % 5], y: ly + [0, 0, 45, 45, 70][i % 5] }; });
  const v = G.squads.find(q => q.veh); return { obj: G.obj, t: Math.round(G.t), n: G.ents.filter(e => e.team === 'n').length, veh: v ? Math.round(v.members[0].hp) : null, props: G.ents.filter(e => e.kind === 'prop' && !e.dead).length + '/' + G.ents.filter(e => e.kind === 'prop').length };
}"""
OPT = {'wk': None, 'pon': 0, 'dbg': None, 'veh': None}
async def run_contract(pg, c, errs, shot=None, air=False):
    if c['kind'] == 'landfall':
        cid = await pg.evaluate("() => window.__S().SAVE.contracts.find(c => c.kind === 'landfall').id")
        await pg.click('[data-tab=contracts]'); await pg.wait_for_timeout(100)
    else:
        await pg.evaluate("c => { const S = window.__S(); c.id = ++S.SAVE.seq; S.SAVE.contracts.push(c); S.renderHQ(); }", c)
        await pg.click('[data-tab=contracts]'); await pg.wait_for_timeout(100)
        cid = await pg.evaluate("() => window.__S().SAVE.seq")
    await pg.click(f'[data-c="{cid}"]'); await pg.wait_for_selector('[data-act=deploy]')
    if OPT['wk'] is not None:
        await pg.click(f'[data-wk="{OPT["wk"]}"]'); await pg.wait_for_timeout(100)
    if OPT['veh'] is not None and await pg.locator(f'[data-veh="{OPT["veh"]}"]').count():
        await pg.click(f'[data-veh="{OPT["veh"]}"]'); await pg.wait_for_timeout(100)
    if OPT.get('team'):
        await pg.evaluate("k => window.__S().ev(`teamSel = ${JSON.stringify(k)}; renderTeam();`)", OPT['team']); await pg.wait_for_timeout(100)
    vnote = await pg.evaluate("() => { const n = document.querySelector('#team .tab-note'); return n ? n.textContent : ''; }")
    for i in range(OPT['pon']):
        keys = await pg.evaluate("() => [window.__S().SAVE.squads.map(s => s.key), window.__S().SAVE.ponies.map(p => p.key)]")
        await pg.click(f'[data-tm="{keys[0][-1-i]}"]'); await pg.wait_for_timeout(50)
        await pg.click(f'[data-tm="{keys[1][i]}"]'); await pg.wait_for_timeout(50)
    team = await pg.locator('#team-n').inner_text()
    team += ' ' + await pg.evaluate("() => [...document.querySelectorAll('#team .tm.on b')].map(b => b.textContent).join('/')")
    await pg.click('[data-act=deploy]'); await pg.wait_for_selector('#hud-top:not([hidden])', timeout=20000)
    await pg.wait_for_timeout(300)
    objs=[]; last=None; t0=time.time(); airDone = False
    SHOTS = [int(x) for x in os.environ.get('SHOTS', '').split(',') if x]; shotDone = set()
    for i in range(1100):
        r = await pg.evaluate(BOT)
        if r and r['obj'] != last: objs.append(f"{r['t']}s obj{r['obj']} n{r['n']}"); last = r['obj']
        if OPT.get("dbg") and i % OPT.get("dbgN", 40) == 0:
            print('DBG', await pg.evaluate(OPT['dbg']))
        if air and not airDone and r and r['t'] > 30:
            await pg.click('#btn-air'); await pg.wait_for_timeout(100); await pg.mouse.click(195, 380); airDone = True
        if shot and r and r['t'] > shot[1] and not shot[2]:
            await pg.screenshot(path=shot[0]); shot[2] = True
        for st in SHOTS:
            if r and r['t'] >= st and st not in shotDone:
                shotDone.add(st)
                await pg.evaluate("f => { const S = window.__S(), G = S.G, m = G.mech; const foes = G.ents.filter(e => e.team === 'n' && !e.dead && !e.fixed); const fc = foes.length ? foes.reduce((p, e) => ({ x: p.x + e.x / foes.length, y: p.y + e.y / foes.length }), { x: 0, y: 0 }) : null; const u = f === 'foe' && fc ? { x: fc.x, y: fc.y + 120 } : f === 'ally' && G.allies.length ? S.ev('squadCenter')(G.allies[0]) : m && !m.dead ? m : S.ev('squadCenter')(G.squads[0]); S.cam.x = u.x; S.cam.y = u.y - 40; }", os.environ.get('FOCUS', 'mech'))
                await pg.wait_for_timeout(120); await pg.screenshot(path=f'shots/v23_stats_jobs_m_{c["kind"]}_{st}.png')
        if await pg.locator('[data-choice]').count():
            await pg.screenshot(path=f'shots/v23_stats_jobs_choice_{c["kind"]}.png')
            ch = os.environ.get('CHOICE', 'join'); print('   CHOICE:', ch, '|', (await pg.locator('#overlay').inner_text()).replace('\n', ' | ')[:300])
            await pg.click(f'[data-choice="{ch}"]'); await pg.wait_for_timeout(300)
        if await pg.locator('[data-act=home]').count(): break
        if r is None and await pg.locator('#hq:not([hidden])').count(): break
        await pg.wait_for_timeout(250)
    radio = await pg.evaluate("() => [...document.querySelectorAll('#radio .rl')].map(d => d.textContent).slice(-2)")
    end = (await pg.locator('#overlay').inner_text()).replace('\n',' | ') if await pg.locator('[data-act=home]').count() else 'NO END'
    print("   last:", r)
    if vnote: print('   NOTE:', vnote)
    print(f'== {c["kind"]} {c.get("site") or c.get("variant") or ""} [{team}]: {" -> ".join(objs)} | real {round(time.time()-t0)}s')
    print('   radio:', radio)
    print('   END:', end[:520])
    if await pg.locator('[data-act=home]').count():
        await pg.click('[data-act=home]'); await pg.wait_for_timeout(400)
        if await pg.locator('[data-act=hq]').count():
            rep = (await pg.locator('#overlay').inner_text()).replace('\n',' | ')
            print('   REPORT:', rep[:500])
            await pg.click('[data-act=hq]')
        await pg.wait_for_selector('#hq:not([hidden])')
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs=[]
        ctx = await b.new_context(viewport={'width':390,'height':844}, device_scale_factor=1, has_touch=True, is_mobile=True)
        pg = await ctx.new_page()
        pg.on('pageerror', lambda e: errs.append('pageerror: '+str(e)))
        pg.on('console', lambda m: errs.append('console: '+m.text) if m.type=='error' else None)
        await pg.add_init_script(FF)
        import glob
        for bf in sorted(glob.glob(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'bot_*.js'))): await pg.add_init_script(open(bf).read())
        if os.environ.get('SEED'): await pg.add_init_script("(() => { let s = %s; Math.random = () => { s = (s * 16807) %% 2147483647; return (s - 1) / 2147483646; }; })();" % os.environ['SEED'])
        await pg.goto(URL)
        await pg.wait_for_selector('[data-act=intro]', timeout=20000)
        await pg.click('[data-act=intro]'); await pg.wait_for_timeout(600)
        for step in PLAN:
            if step == 'found':
                await pg.evaluate("() => { const S = window.__S(); const s = S.SAVE; s.stage = 2; s.garrison = [{key:'BRAVO',type:'rifle'},{key:'CHARLIE',type:'breach'}]; s.squads = [{key:'ALPHA',type:'rifle'}]; S.seedContracts(); S.openHQ(); }")
                continue
            if step == 'sell':
                await pg.click('[data-tab=market]'); await pg.wait_for_timeout(200)
                before = await pg.evaluate("() => JSON.stringify([window.__S().SAVE.credits, window.__S().SAVE.stock])")
                for r in ['crude', 'ore', 'sand', 'glass']:
                    if await pg.locator(f'[data-sell={r}]:not([disabled])').count(): await pg.click(f'[data-sell={r}]'); await pg.wait_for_timeout(100)
                if await pg.locator('[data-fill]:not([disabled])').count(): await pg.click('[data-fill]')
                print('SELL', before, '->', await pg.evaluate("() => JSON.stringify([window.__S().SAVE.credits, window.__S().SAVE.stock])")); continue
            if step == 'build':
                await pg.click('[data-tab=base]'); await pg.wait_for_timeout(200)
                for bid in ['barracks', 'hangar', 'mine', 'cmd']:
                    if await pg.locator(f'[data-bld={bid}]:not([disabled])').count(): await pg.click(f'[data-bld={bid}]'); await pg.wait_for_timeout(300)
                print('BUILD', await pg.evaluate("() => JSON.stringify([window.__S().SAVE.credits, window.__S().SAVE.base])")); continue
            if step == 'mid':
                await pg.evaluate("() => { const S = window.__S().SAVE; S.credits = 600000; S.base = { cmd: 3, motor: 2, walls: 1, pad: 2, barracks: 3, hangar: 2, mine: 2, med: 1, comms: 1, defense: 2, refinery: 0, depot: 0, quarters: 0, airship: 1 }; S.stage = 2; S.garrison = [{key:'BRAVO',type:'rifle'},{key:'CHARLIE',type:'breach'}]; S.squads = [{key:'ALPHA',type:'rifle'},{key:'DELTA',type:'marks'},{key:'ECHO',type:'breach'}]; S.up = { drums: 1, plating: 1, armor: 1, nades: 1, rack: 1 }; S.day = 8; window.__S().openHQ(); }")
                continue
            if step == 'own':
                await pg.evaluate("() => { const S = window.__S().SAVE; for (const id of Object.keys(S.sites)) S.sites[id] = { status: 'owned', drill: 2, turrets: 1, sandbags: 1, floods: 0, fence: id === 'q3' ? 1 : 0 }; window.__S().openHQ(); }")
                continue
            if step == 'rich':
                await pg.evaluate("() => { const S = window.__S().SAVE; S.credits = 5e6; S.base = { cmd: 5, motor: 2, walls: 3, pad: 2, barracks: 4, hangar: 2, mine: 3, med: 2, comms: 2, defense: 4, refinery: 2, depot: 1, quarters: 1, airship: 2 }; S.stage = 2; S.garrison = [{key:'BRAVO',type:'rifle'},{key:'CHARLIE',type:'breach'}]; S.squads = [{key:'ALPHA',type:'rifle'},{key:'DELTA',type:'marks'},{key:'ECHO',type:'rifle'},{key:'FOXTROT',type:'breach'}]; S.day = 12; for (const id of ['s7','r9','bb','q3','tr']) S.sites[id] = { status: 'owned', drill: 3, turrets: 2, sandbags: 1, floods: 1, fence: 1 }; window.__S().openHQ(); }")
                await pg.click('[data-tab=base]'); await pg.wait_for_timeout(200); await pg.click('[data-tab=sites]'); await pg.click('[data-tab=base]'); await pg.wait_for_timeout(400)
                await pg.evaluate("() => { /* rebuild ground */ }")
                continue
            if step == 'max':
                await pg.evaluate("() => { const S = window.__S(), s = S.SAVE; s.credits = 5e6; for (const id in window.__S().SAVE.base) {} s.stage = 2; s.garrison = [{key:'BRAVO',type:'rifle'},{key:'CHARLIE',type:'breach'}]; s.squads = [{key:'ALPHA',type:'rifle'},{key:'DELTA',type:'marks'},{key:'ECHO',type:'rifle'},{key:'FOXTROT',type:'breach'}]; s.day = 12; S.openHQ(); }")
                await pg.click('[data-tab=base]'); await pg.click('[data-maxall]'); await pg.wait_for_timeout(2500)
                print('MAX', await pg.evaluate("() => JSON.stringify(window.__S().SAVE.base)")); continue
            if step == 'shots':
                await pg.evaluate("() => { const S = window.__S(); }")
                for tab in ['contracts','base','sites','army']:
                    await pg.click(f'[data-tab={tab}]'); await pg.wait_for_timeout(300); await pg.screenshot(path=f'shots/v5_rich_{tab}.png')
                continue
            if step == 'wait':
                await pg.click('[data-tab=contracts]'); await pg.click('[data-wait]'); await pg.wait_for_timeout(100)
                if await pg.locator('[data-wait].armed').count(): await pg.click('[data-wait]')
                await pg.wait_for_selector('[data-act=hq]'); print('WAIT REPORT:', (await pg.locator('#overlay').inner_text()).replace('\n',' | ')[:400]); await pg.click('[data-act=hq]'); continue
            if step.startswith('wk:'): OPT['wk'] = {'none': ''}.get(step[3:], step[3:]); continue
            if step.startswith('pon:'): OPT['pon'] = int(step[4:]); continue
            if step.startswith('veh:'): OPT['veh'] = {'none': ''}.get(step[4:], step[4:]); continue
            if step == 'vbuy':
                await pg.click('[data-tab=army]'); await pg.wait_for_timeout(200)
                for v in ['apc', 'gun']:
                    if await pg.locator(f'[data-vehicle={v}]:not([disabled])').count(): await pg.click(f'[data-vehicle={v}]'); await pg.wait_for_timeout(200)
                await pg.screenshot(path='shots/v16_army.png', full_page=True)
                print('VEH', await pg.evaluate("() => JSON.stringify(window.__S().SAVE.vehicles)")); continue
            if step == 'army':
                await pg.click('[data-tab=army]'); await pg.wait_for_timeout(300); await pg.screenshot(path='shots/v23_stats_jobs_army.png', full_page=True)
                print('ARMY', await pg.evaluate("() => JSON.stringify([window.__S().SAVE.squads, window.__S().SAVE.garrison])")); continue
            if step.startswith('team:'):
                OPT['team'] = step[5:].split('+'); continue
            if step == 'hbuy':
                await pg.click('[data-tab=army]'); await pg.wait_for_timeout(200)
                if await pg.locator('[data-walker=hussard]:not([disabled])').count(): await pg.click('[data-walker=hussard]'); await pg.wait_for_timeout(200)
                print('HUSSARD', await pg.evaluate("() => JSON.stringify(window.__S().SAVE.walkers)")); continue
            if step == 'buy':
                await pg.click('[data-tab=army]'); await pg.wait_for_timeout(200)
                await pg.screenshot(path='shots/v11_army_pre.png')
                await pg.click('[data-walker=jackrabbit]'); await pg.wait_for_timeout(200)
                for _ in range(2):
                    await pg.click('[data-pony]'); await pg.wait_for_timeout(200)
                await pg.screenshot(path='shots/v11_army.png', full_page=True)
                print('FLEET', await pg.evaluate("() => JSON.stringify([window.__S().SAVE.walkers, window.__S().SAVE.ponies])")); continue
            if step.startswith('dbgN='):
                OPT['dbgN'] = int(step[5:]); continue
            if step.startswith('dbg='):
                OPT['dbg'] = open(step[4:]).read(); continue
            if step == 'god':
                await pg.evaluate("() => { window.__GOD = true; }"); continue
            if step == 'day':
                await pg.evaluate("() => { const S = window.__S(); S.SAVE.day++; }"); continue
            if step == 'fleet':
                print('FLEET', await pg.evaluate("() => JSON.stringify([window.__S().SAVE.day, window.__S().SAVE.walkers, window.__S().SAVE.ponies])")); continue
            if step == 'heal':
                await pg.evaluate("() => { const S = window.__S().SAVE; for (const k in S.walkers) S.walkers[k].ready = 0; S.ponies.forEach(p => p.ready = 0); }"); continue
            if step == 'epi':
                await pg.evaluate("() => { window.__EPI = true; }"); continue
            if step == 'rec':
                st = await pg.evaluate("() => { const S = window.__S().ev('recStats()'); return JSON.stringify({ runs: S.runs, wins: S.wins, lost: S.lost, aborted: S.aborted, kn: S.kn, kj: S.kj, by: S.by, saved: S.saved, fam: S.fam, fallen: S.fallen.length, roll: S.fallen.slice(-3), earned: S.earned, costs: S.costs, homeIn: S.homeIn, homeOut: S.homeOut, best: S.best, bigBase: S.bigBase, claims: S.claims, outings: S.outings, ending: S.ending, taken: S.taken }); }")
                print('STATS', st)
                await pg.click('#hq-records'); await pg.wait_for_selector('#rec:not([hidden])'); await pg.wait_for_timeout(200)
                for tab in ['overview', 'kills', 'saved', 'missions', 'fallen', 'money']:
                    await pg.click(f'#rec [data-rec="{tab}"]'); await pg.wait_for_timeout(150)
                    await pg.locator('#rec .rec-folder').screenshot(path=f'shots/v23_stats_{tab}.png')
                await pg.click('#rec [data-rec="close"]'); await pg.wait_for_timeout(150)
                print('REC closed', await pg.evaluate("() => document.getElementById('rec').hidden")); continue
            if step == 'epicheck':
                try: await pg.wait_for_function("() => { const el = document.getElementById('rec'); return !!el && !el.hidden && el.textContent.includes('Drumhold has fallen'); }", timeout=8000)
                except Exception: pass
                vis = await pg.evaluate("() => { const el = document.getElementById('rec'); return !!el && !el.hidden && el.textContent.includes('Drumhold has fallen'); }")
                print('EPILOGUE shown:', vis)
                if vis:
                    await pg.locator('#rec .rec-folder').screenshot(path='shots/v23_stats_epilogue.png')
                    await pg.click('#rec [data-rec="close"]'); await pg.wait_for_timeout(150)
                await pg.evaluate("() => window.__S().openHQ()"); await pg.wait_for_timeout(1500)
                again = await pg.evaluate("() => { const el = document.getElementById('rec'); return !!el && !el.hidden; }")
                print('EPILOGUE again on next base visit:', again); continue
            k, _, arg = step.partition(':')
            c = {'kind': k}
            if k == 'tour':
                await pg.evaluate("a => window.__S().startTour(a === 'base' ? null : a)", arg)
                await pg.wait_for_selector('#hud-top:not([hidden])', timeout=30000); await pg.wait_for_timeout(2500)
                await pg.screenshot(path=f'shots/v10_t_{arg}.png')
                await pg.click('#btn-pilot'); await pg.wait_for_timeout(1500); await pg.click('#p-exit')
                await pg.click('#btn-pause'); await pg.click('[data-act=leave]'); await pg.wait_for_selector('#hq:not([hidden])')
                print('TOUR', arg, 'ok'); continue
            if k in ('jdefend', 'jescort', 'jbase'): c['foe'] = 'jackals'; k = k[1:]; c['kind'] = k
            if k == 'convoy': c['pay'] = 120000; c['cargo'] = {'res': 'crude', 'n': 120}
            if k == 'jackals': c['pay'] = 100000; c['cargo'] = {'res': 'ore', 'n': 20}
            if k in ('defend','raid','retake'): c['site'] = arg or 's7'
            if k in ('defend','base'): c['deadline'] = 99
            if k == 'retake': await pg.evaluate("s => { window.__S().SAVE.sites[s].status = 'overrun'; }", c['site'])
            if k == 'escort': c['site'] = arg or None; c['pay'] = 80000
            if k == 'lf': c = {'kind': 'landfall'}
            if k == 'mayday': c['variant'] = arg or 'ours'
            if k == 'homestead': c['pay'] = 90000; c['place'] = "Brannock's Reach"
            await run_contract(pg, c, errs, shot=[f'shots/v23_stats_jobs_m_{k}{arg}{c.get("foe") or ""}.png', 45, False], air=(k == 'base' and arg == 'air'))
        print('SAVE:', await pg.evaluate("() => JSON.stringify(window.__S().SAVE).slice(0, 900)"))
        await b.close(); print('ERRORS:', errs[:12] if errs else 'none')
asyncio.run(main())
