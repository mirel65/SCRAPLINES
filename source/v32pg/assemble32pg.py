import re, sys
src = open('base.html').read()
def part(n): return open(n).read().rstrip('\n') + '\n\n'
M = lambda name: f'// ================= {name} ================='
secs = [('save & upgrades','constants',['p_save.js']),('constants','radio lines',['p_const.js']),('radio lines','map system',['p_lines.js']),
        ('state','helpers',['p_state.js','p_world.js']),('missions','radio',['p_kits.js','p_spur.js','p_base.js','p_missions.js','p_raids.js','p_raids2.js','p_landfall.js','p_runs.js','p_jackals.js','p_fleet.js','p_jackrabbit.js','p_vehicles.js','p_props.js','p_jops.js','p_vops.js','p_boss.js','p_clients.js','p_colony.js','p_frd.js','p_venn.js','p_allies.js','p_hussard.js','p_sites2.js','p_city.js','p_fortress.js','p_rescue.js','p_outpost.js','p_sanctum.js','p_wagons.js','p_column.js','p_pass.js','p_basemap.js','p_yard.js','p_startup.js','p_settings.js','p_stats.js'] + sorted(__import__('glob').glob('p25_*.js')) + sorted(__import__('glob').glob('p26_*.js')) + sorted(__import__('glob').glob('p27_*.js')) + sorted(__import__('glob').glob('p28_*.js')) + sorted(__import__('glob').glob('p29_*.js')) + sorted(__import__('glob').glob('p30_*.js')) + sorted(__import__('glob').glob('p31_*.js')) + sorted(__import__('glob').glob('p32pg_*.js'))),('radio','camera',['p_radio.js']),
        ('sheets','base screen',['p_sheets.js']),('base screen','audio',['p_hq.js'])]
for a,b,f in secs:
    i = src.index(M(a)); j = src.index(M(b))
    assert i < j, (a,b)
    src = src[:i] + ''.join(part(x) for x in f) + src[j:]
edits = []
def E(old, new, cnt=1):
    global src
    n = src.count(old)
    if n != cnt: print('EDIT FAIL', n, repr(old[:90])); sys.exit(1)
    src = src.replace(old, new)
# ---- html / css
E('<title>Scrapline Version 3</title>', '<title>Scrapline Version 5</title>')
E('#hq-view{display:block;width:100%;aspect-ratio:16/10;max-width:100%}', '#hq-view{display:block;width:100%;aspect-ratio:13/10;max-width:100%;cursor:pointer}')
E('#armhint{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(var(--bot-h) + 6px);', '#armhint{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(var(--bot-h) + 58px);')
E('/* sheets */', '''#btn-air{position:absolute;right:max(16px,env(safe-area-inset-right,0px));bottom:calc(var(--bot-h) + 6px);background:var(--panel-hi)}
.contract.urgent{border-color:rgba(217,87,76,.45)}
.contract .c-pay{font:600 12.5px/1.35 var(--f-mono);color:var(--hazard)}
.c-dl{font:500 11px/1 var(--f-mono);color:var(--dim)}
.c-dl.soon{color:var(--hazard)}
.c-dl.late{color:var(--danger)}
.c-type.retake{background:var(--danger);color:#1d0806}
.c-go:disabled{background:#2e241b;color:#8f8270;cursor:default;font:600 14px/1 var(--f-ui);letter-spacing:.06em}
.sec-h{margin:8px 0 0;font:700 12px/1.2 var(--f-ui);letter-spacing:.14em;text-transform:uppercase;color:var(--hazard)}
.upg p b.now,.up-row p b.now{color:var(--bone);font-weight:700}
.lock{color:#d9a35a}
.warn{color:var(--hazard);font-weight:600}
.chip{display:inline-block;font:600 10px/1 var(--f-mono);letter-spacing:.06em;padding:4px 6px;border-radius:3px;border:1px solid var(--line);color:var(--dim);text-transform:uppercase}
.chip.owned{color:var(--ok);border-color:rgba(138,184,110,.5)}
.chip.damaged{color:var(--hazard);border-color:rgba(220,178,78,.5)}
.chip.overrun,.chip.attack{color:var(--danger);border-color:rgba(217,87,76,.55)}
.site{border:1px solid var(--line);border-radius:8px;background:var(--card);padding:14px;display:grid;gap:10px}
.site-top{display:flex;justify-content:space-between;align-items:center;gap:8px}
.site h3{margin:0;font:400 22px/1 var(--f-display);color:var(--bone)}
.site p{margin:0;font:500 14.5px/1.3 var(--f-ui);color:#c9c2ad}
.site .c-meta{font:500 11px/1 var(--f-mono);color:var(--dim)}
.up-row{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:10px;align-items:center;padding-top:10px;border-top:1px solid var(--line)}
.up-row h4{margin:0 0 2px;font:700 14px/1.1 var(--f-ui);letter-spacing:.06em;text-transform:uppercase}
.up-row p{margin:0;font:500 13.5px/1.3 var(--f-ui);color:#bdb6a2}
.flash{animation:flash 1.4s ease}
@keyframes flash{0%,30%{box-shadow:0 0 0 2px var(--hazard)}100%{box-shadow:0 0 0 2px transparent}}
.daybar{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:12px;align-items:center;padding:12px 14px;border:1px dashed var(--line);border-radius:8px}
.daybar p{margin:0;font:500 14px/1.35 var(--f-ui);color:var(--dim)}
.daybar button{height:44px;padding:0 14px;border:1px solid var(--line);border-radius:6px;background:var(--panel-hi);color:var(--bone);font:700 13px/1 var(--f-ui);letter-spacing:.1em;text-transform:uppercase}
.daybar button.armed{border-color:var(--danger);color:var(--danger)}

/* sheets */''')
E('.loading{', '''.team-h{display:flex;justify-content:space-between;gap:10px;font:500 11px/1.3 var(--f-mono);color:var(--dim);border-top:1px solid var(--line);padding-top:12px}
.team-h span:first-child{color:var(--hazard)}
.team{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}
.tm{min-height:50px;display:grid;gap:4px;align-content:center;text-align:left;padding:8px 10px;border:1px solid var(--line);border-radius:6px;background:transparent;color:var(--dim)}
.tm b{display:flex;align-items:center;gap:6px;font:700 13px/1 var(--f-ui);letter-spacing:.08em;text-transform:uppercase}
.tm b i{flex:none;display:block;width:8px;height:8px;border-radius:1px}
.tm small{font:500 10.5px/1.2 var(--f-mono);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tm.on{border-color:var(--hazard);background:var(--panel-hi);color:var(--bone)}
.tm:disabled{cursor:default}
.events{margin:0;padding:0;list-style:none;display:grid;gap:8px}
.events li{padding:9px 11px;border-left:3px solid var(--line);background:rgba(230,223,203,.04);font:500 15px/1.32 var(--f-ui);color:#d1cab6}
.events li.bad{border-left-color:var(--danger)}
.events li.warn{border-left-color:var(--hazard)}
.events li.good{border-left-color:var(--ok)}
.loading{''')
E('<div id="armhint" hidden></div>', '<div id="armhint" hidden></div>\n  <button class="btn" id="btn-air" hidden>Albatross <small id="air-n">1</small></button>')
E('<h1>Drill Site 7</h1>', '<h1>Scrapline Main</h1>')
E('aria-label="The drill site"', 'aria-label="Map view"')
E('''        <button data-tab="contracts" class="on">Contracts</button>
        <button data-tab="workshop">Workshop</button>
        <button data-tab="barracks">Barracks</button>
        <button data-tab="outpost">Outpost</button>''', '''        <button data-tab="contracts" class="on">Contracts</button>
        <button data-tab="base">Base</button>
        <button data-tab="sites">Sites</button>
        <button data-tab="army">Army</button>''')
E('Beta · Version 3<br>', 'Beta · Version 5<br>')
# ---- map / drawing helpers
E('function drawLander(g, L) {\n  g.save(); g.translate(L.x, L.y); g.rotate(-0.35);', 'function drawLander(g, L, rot) {\n  g.save(); g.translate(L.x, L.y); g.rotate(rot ?? -0.35);')
E('function paintDZ(g, DZ, L, label) {', 'function paintDZ(g, DZ, L, label, rot) {')
E('  drawLander(g, L);\n}', '  drawLander(g, L, rot);\n}')
E('''function sightOf(e) {
  if (e.kind === 'mech') return e.downed ? 120 : SIGHT_MECH;
  if (e.kind === 'soldier') return SIGHT_SOLDIER;''', '''function sightOf(e) {
  const k = CAVE ? 0.75 : 1;
  if (e.kind === 'mech') return (e.downed ? 120 : SIGHT_MECH) * k;
  if (e.kind === 'soldier') return (e.squad.type === 'marks' ? 230 : SIGHT_SOLDIER) * k;''')
E("G.wrecks.push({ kind: e.kind, x: e.x, y: e.y, aim: e.aim || 0, a: e.a || 0, r: e.r });", "G.wrecks.push({ kind: e.kind, type: e.type, lv: e.lv, inst: e.inst, tower: e.tower, x: e.x, y: e.y, aim: e.aim || 0, a: e.a || 0, r: e.r });")
E("if (e.kind === 'hauler') sc -= 50; else if (e.kind === 'rig') sc -= 30; else if (e.kind === 'crew') sc -= 15;", "if (e.kind === 'hauler') sc -= 50; else if (e.kind === 'rig') sc -= 30; else if (e.kind === 'crew') sc -= 15; else if (e.kind === 'bld') sc -= e.type === 'cmd' ? 40 : 20;")
E("const s = Math.round(w.s * G.threat), a = Math.round(w.a * G.threat), b = w.b || 0;", "const s = Math.max(1, Math.round(w.s * G.threat * G.force)), a = Math.round(w.a * G.threat * G.force), b = w.b || 0;")
E("const i = G.squads.indexOf(sq), m = G.mech, oa = m.face + Math.PI + [-0.75, 0.75, 0][i];\n    const gx = m.x + Math.cos(oa) * 72, gy = m.y + Math.sin(oa) * 72;",
  "const i = G.squads.indexOf(sq), m = G.mech, of = [[-0.75, 72], [0.75, 72], [-0.32, 125], [0.32, 125]][i] || [0, 160], oa = m.face + Math.PI + of[0];\n    const gx = m.x + Math.cos(oa) * of[1], gy = m.y + Math.sin(oa) * of[1];")
E("else if (up('medic') && quiet && !t)", "else if (B_('med') >= 2 && quiet && !t)")
E("      if (k >= 1) { p.done = true; explode(p.x, p.y, 45, 80); }\n    }", "      if (k >= 1) { p.done = true; explode(p.x, p.y, 45, 80, p.breach ? 3 : 1.5); }\n    } else if (p.kind === 'bomb') {\n      if (p.t >= p.T) { p.done = true; explode(p.x, p.y, 48, 95, 1.6); }\n    }")
E("ctx.strokeStyle = '#131410'; ctx.lineWidth = sq.weapon === 'shotgun' ? 2.6 : 2; ctx.beginPath(); ctx.moveTo(1, 2.5); ctx.lineTo(sq.weapon === 'shotgun' ? 10.5 : 12.5, 2.5); ctx.stroke();",
  "ctx.strokeStyle = '#131410'; ctx.lineWidth = sq.weapon === 'shotgun' ? 2.6 : 2; ctx.beginPath(); ctx.moveTo(1, 2.5); ctx.lineTo(sq.weapon === 'shotgun' ? 10.5 : sq.weapon === 'marks' ? 15.5 : 12.5, 2.5); ctx.stroke();")
E("else if (w.kind === 'rig') drawRig(Object.assign({ dead: true }, w)); }\n  if (G.ms.log) drawLog(G.ms.log);",
  "else if (w.kind === 'rig') drawStruct(Object.assign({ dead: true }, w)); else if (w.kind === 'bld') drawBuilding(Object.assign({}, w, { dead: true })); else if (w.kind === 'wall') drawWall(w, true); else if (w.kind === 'tower') drawNTower(w, true); }\n  if (G.ms.log) drawLog(G.ms.log);\n  if (M.drawExtra) M.drawExtra();")
E("    if (e.dead || !inView(e)) continue;\n    if (e.kind === 'rig') drawRig(e);", "    if (e.dead) continue;\n    if (e.kind === 'bld') { drawBuilding(e); continue; }\n    if (e.kind === 'wall') { drawWall(e); continue; }\n    if (e.kind === 'tower') { drawNTower(e); continue; }\n    if (!inView(e)) continue;\n    if (e.kind === 'rig') drawStruct(e);")
E("  ctx.imageSmoothingEnabled = true; blit(fogCv, FOG_C);\n", "  ctx.imageSmoothingEnabled = true; blit(fogCv, FOG_C);\n  if (G.airship) { const s = G.airship; ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.beginPath(); ctx.ellipse(s.x + 46, s.y + 64, 80, 30, s.a, 0, TAU); ctx.fill(); drawAirship(s.x, s.y, s.a, 1.3); }\n")
E("""    } else if (p.kind === 'nade') {
      ctx.fillStyle = 'rgba(0,0,0,.35)';""", """    } else if (p.kind === 'bomb') {
      const k = Math.min(1, p.t / p.T);
      ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(p.x, p.y, 2 + k * 3, 1.5 + k * 2, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#2f322c'; ctx.beginPath(); ctx.ellipse(p.x, p.y - (1 - k) * 46, 3, 4.5, 0, 0, TAU); ctx.fill();
    } else if (p.kind === 'nade') {
      ctx.fillStyle = 'rgba(0,0,0,.35)';""")
E("    else if (e.kind === 'turret' && e.hp < e.maxHp) bar(e.x, e.y - 19, 24, e.hp / e.maxHp, hpCol(e.hp / e.maxHp));",
  "    else if (e.kind === 'turret' && e.hp < e.maxHp) bar(e.x, e.y - 19, 24, e.hp / e.maxHp, hpCol(e.hp / e.maxHp));\n    else if (e.kind === 'bld' && e.hp < e.maxHp) bar(e.x, e.y - e.r - 12, e.type === 'cmd' ? 70 : 50, e.hp / e.maxHp, hpCol(e.hp / e.maxHp));")
E("    else if (e.kind === 'rig') { c = '#dcb24e'; s = 9; }", "    else if (e.kind === 'rig') { c = '#dcb24e'; s = 9; }\n    else if (e.kind === 'bld') { c = e.type === 'cmd' ? '#dcb24e' : '#b9a77a'; s = e.type === 'cmd' ? 9 : 7; }")
# ---- input / hud
E("    if (G.armed === 'rockets') fireRockets(w.x, w.y);\n    else {", "    if (G.armed === 'rockets') fireRockets(w.x, w.y);\n    else if (G.armed === 'air') callAirship(w.x, w.y);\n    else {")
E("  const box = $('#cards'); box.innerHTML = '';", "  const box = $('#cards'); box.innerHTML = '';\n  box.style.gridTemplateColumns = `repeat(${G.squads.length + 1}, minmax(0, 1fr)) 42px`;")
E("$('#btn-hold').addEventListener('click', toggleHold);", "$('#btn-hold').addEventListener('click', toggleHold);\n$('#btn-air').addEventListener('click', () => { if (!G || G.state !== 'play') return; audioInit(); G.armed = G.armed === 'air' ? null : 'air'; sfx('ui'); updateHUD(); });")
E("  el.arm.hidden = !G.armed || G.mode !== 'cmd';\n  el.arm.textContent = G.armed === 'rockets' ? 'Tap where Old Mule should put the salvo' : 'Tap where to throw the grenade';",
  "  const air = $('#btn-air'); air.hidden = !B_('airship') || G.mode !== 'cmd' || !!G.result || !!G.tour || !!CAVE; air.disabled = !G.airRuns || !!G.airship; $('#air-n').textContent = G.airRuns; air.classList.toggle('armed', G.armed === 'air');\n  if (G.armed === 'air' && (air.disabled || air.hidden)) G.armed = null;\n  el.arm.hidden = !G.armed || G.mode !== 'cmd';\n  el.arm.textContent = G.armed === 'rockets' ? 'Tap where Old Mule should put the salvo' : G.armed === 'air' ? 'Tap where the Albatross should drop its bombs' : 'Tap where to throw the grenade';")
# ---- audio / boot
E("steam: 0.5, horn: 1, drums: 2, radio: 0.3 };", "steam: 0.5, horn: 1, drums: 2, radio: 0.3, prop: 1.2 };")
E("    case 'ui': tone('triangle', 600, 480, 0.05, 0.035); break;", "    case 'ui': tone('triangle', 600, 480, 0.05, 0.035); break;\n    case 'prop': noiseS(1.6, 'lowpass', 170, 1.2, 0.3 * v); tone('sawtooth', 58, 52, 1.5, 0.035 * v); break;")
E("  loadSave(); resize(); openHQ();", "  loadSave(); resize(); openHQ(); if (!SAVE.seenIntro) showIntro();")
E("""function measure() {
  const ht = $('#hud-top'); topH = ht.hidden ? 0 : ht.getBoundingClientRect().bottom;
  const cmd = $('#hud-cmd'); botH = cmd.hidden ? 0 : Math.max(0, H - cmd.getBoundingClientRect().top - 18);
  document.documentElement.style.setProperty('--top-h', Math.round(topH) + 'px');
  document.documentElement.style.setProperty('--bot-h', Math.round(botH) + 'px');
}""", """let measured = '';
function measure() {
  const ht = $('#hud-top'); topH = ht.hidden ? 0 : ht.getBoundingClientRect().bottom;
  const cmd = $('#hud-cmd'); botH = cmd.hidden ? 0 : Math.max(0, H - cmd.getBoundingClientRect().top - 18);
  const key = Math.round(topH) + ':' + Math.round(botH); if (key === measured) return; measured = key;
  document.documentElement.style.setProperty('--top-h', Math.round(topH) + 'px');
  document.documentElement.style.setProperty('--bot-h', Math.round(botH) + 'px');
}""")
E("  document.documentElement.style.setProperty('--bot-h', Math.round(botH) + 'px');\n  el.bP.disabled", "  measure();\n  el.bP.disabled")
E("  box.style.gridTemplateColumns = `repeat(${G.squads.length + 1}, minmax(0, 1fr)) 42px`;", "  box.style.gridTemplateColumns = `repeat(${G.squads.length + 1}, minmax(0, 1fr)) 42px`; box.classList.toggle('tight', G.squads.length > 2);")
E("st = a ? (u.hold ? `HOLD ${live.length}/4` : `${live.length}/4 · F${u.frags}`) : 'LOST'; }", "const tight = G.squads.length > 2; st = a ? (u.hold ? `HOLD ${live.length}${tight ? '' : '/4'}` : tight ? `${live.length}/4 F${u.frags}` : `${live.length}/4 · F${u.frags}`) : 'LOST'; }")
E(".card-all{", ".cards.tight .card{padding:7px 5px 6px}\n.cards.tight .card .nm{font-size:11.5px;letter-spacing:.03em;gap:3px}\n.cards.tight .card .tag{width:3px;height:11px}\n.cards.tight .card .st{font-size:9.5px}\n.card-all{")
E("function setModeDom(mode) { $('#hud-cmd').hidden = mode !== 'cmd';", "function setModeDom(mode) { app.classList.toggle('piloting', mode === 'pilot'); $('#hud-cmd').hidden = mode !== 'cmd';")
E(".rl{display:flex;", "#app.piloting #radio{top:calc(var(--top-h) + 50px)}\n.rl{display:flex;")
exec(open('edits5.py').read())
exec(open('edits6.py').read())
exec(open('edits7.py').read())
exec(open('edits8.py').read())
exec(open('edits9.py').read())
exec(open('edits10.py').read())
exec(open('edits11.py').read())
exec(open('edits12.py').read())
exec(open('edits13.py').read())
exec(open("edits14.py").read())
exec(open("edits15.py").read())
exec(open("edits16.py").read())
exec(open("edits17.py").read())
exec(open("edits18.py").read())
exec(open("edits19.py").read())
exec(open("edits20.py").read())
import os as _os
for _n in ["hussard", "sites", "city", "fortress", "jobs"]:
    if _os.path.exists(f"edits20_{_n}.py"): exec(open(f"edits20_{_n}.py").read())
exec(open("edits21.py").read())
for _n in ["wagons", "column", "pass", "faith", "marren"]:
    if _os.path.exists(f"edits21_{_n}.py"): exec(open(f"edits21_{_n}.py").read())
exec(open("edits22.py").read())
for _n in ['base', 'decor', 'waves']:
    if _os.path.exists(f"edits22_{_n}.py"): exec(open(f"edits22_{_n}.py").read())
exec(open("edits23.py").read())
for _n in ['startup', 'settings', 'stats', 'base', 'text']:
    if _os.path.exists(f"edits23_{_n}.py"): exec(open(f"edits23_{_n}.py").read())
exec(open("edits24.py").read())
for _n in ['base', 'map', 'sites', 'sitesA', 'sitesB', 'sitesC', 'sitesD']:
    if _os.path.exists(f"edits25_{_n}.py"): exec(open(f"edits25_{_n}.py").read())
exec(open("edits25.py").read())
for _n in ['base', 'sites']:
    if _os.path.exists(f"edits26_{_n}.py"): exec(open(f"edits26_{_n}.py").read())
exec(open("edits26.py").read())
for _n in ['base', 'game']:
    if _os.path.exists(f"edits27_{_n}.py"): exec(open(f"edits27_{_n}.py").read())
exec(open("edits27.py").read())
exec(open("edits28.py").read())
for _n in ['defend', 'audio']:
    if _os.path.exists(f"edits29_{_n}.py"): exec(open(f"edits29_{_n}.py").read())
exec(open("edits29.py").read())
exec(open("edits30.py").read())
for _n in ['core', 'base', 'camp', 'missA', 'missB', 'hold']:
    if _os.path.exists(f"edits31_{_n}.py"): exec(open(f"edits31_{_n}.py").read())
exec(open("edits31.py").read())
exec(open("edits32pg.py").read())
open('../scraplines.html', 'w').write(src)
print('ok', src.count('\n'))
