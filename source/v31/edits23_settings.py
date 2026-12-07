# V23 settings piece: settings and phone mode hooks into the engine (p_settings.js holds the settings themselves)
# master volume
E("master = AC.createGain(); master.gain.value = 0.5;", "master = AC.createGain(); master.gain.value = 0.5 * setVol();")
# radio speed: how long a line stays up, how soon the next one follows, how long a queued line waits
E("  radioQ = radioQ.filter(l => l.prio >= 2 || G.t - l.at < 10);", "  radioQ = radioQ.filter(l => l.prio >= 2 || G.t - l.at < 10 * radioMul());")
E("  setTimeout(() => { d.classList.add('out'); setTimeout(() => d.remove(), 520); }, 6500);\n  radioCd = 1.7 + l.text.length * 0.02;",
  "  setTimeout(() => { d.classList.add('out'); setTimeout(() => d.remove(), 520); }, 6500 * radioMul());\n  radioCd = (1.7 + l.text.length * 0.02) * radioMul();")
# phone mode: the effects funnel thins smoke, sparks, puffs and casings and shortens corpses; lower caps when pruning
E("const fx = o => { G.fx.push(Object.assign({ t: 0, layer: 2 }, o)); };", "const fx = o => { if (perfOn() && !perfKeep(o)) return; G.fx.push(Object.assign({ t: 0, layer: 2 }, o)); };")
E("  if (G.fx.length > 900) G.fx.splice(0, G.fx.length - 900);", "  { const cap = perfOn() ? 360 : 900; if (G.fx.length > cap) G.fx.splice(0, G.fx.length - cap); if (perfOn()) perfCorpses(); }")
# effects off screen are not drawn (all modes)
E("  for (const f of G.fx) if (f.layer === 0) drawFx(f);\n  drawOrders();", "  for (const f of G.fx) if (f.layer === 0 && fxSeen(f)) drawFx(f);\n  drawOrders();")
E("ctx.globalCompositeOperation = 'lighter'; for (const f of G.fx) if (f.layer === 1) drawFx(f); ctx.globalCompositeOperation = 'source-over';\n  for (const f of G.fx) if (f.layer === 2) drawFx(f);",
  "ctx.globalCompositeOperation = 'lighter'; for (const f of G.fx) if (f.layer === 1 && fxSeen(f)) drawFx(f); ctx.globalCompositeOperation = 'source-over';\n  for (const f of G.fx) if (f.layer === 2 && fxSeen(f)) drawFx(f);")
# phone mode: a lighter canvas resolution and a slower minimap
E("W = r.width; H = r.height; DPR = Math.min(2, window.devicePixelRatio || 1);", "W = r.width; H = r.height; DPR = Math.min(perfOn() ? 1.5 : 2, window.devicePixelRatio || 1);")
E("if ((mmT -= dt) <= 0) { mmT = 0.25; drawMinimap(); }", "if ((mmT -= dt) <= 0) { mmT = perfOn() ? 0.5 : 0.25; drawMinimap(); }")
# CSS: the settings sheet, and text size as a zoom on the text panels (not on the battlefield or the base picture)
E('</style>', """:root{--tz:1}
#hq .hq-wrap>:not(.view),#overlay .sheet,#radio,#banner,#hud-top .status,#hud-cmd,#hud-pilot .p-top,#hud-pilot .p-gauge{zoom:var(--tz)}
:root[data-text-size=large] #hq .yard,:root[data-text-size=larger] #hq .yard{grid-template-columns:repeat(2,minmax(0,1fr))}
.set-sheet h1{font-size:clamp(34px,10vw,46px)}
.set-grp{display:grid;gap:8px;padding-top:12px;border-top:1px solid var(--line)}
.set-grp h3{margin:0;font:700 13px/1 var(--f-ui);letter-spacing:.16em;text-transform:uppercase;color:var(--hazard)}
.set-row{display:flex;align-items:center;justify-content:space-between;gap:12px;font:600 16px/1.2 var(--f-ui);color:var(--bone)}
.set-row b{font:500 13px/1 var(--f-mono);color:var(--dim);margin-left:6px}
.set-vol{flex-wrap:wrap}
.set-vol input{flex:1 1 180px;min-width:0;accent-color:var(--rust);height:28px}
.set-note{margin:0;font:500 14px/1.35 var(--f-ui);color:#bdb6a2;max-width:46ch}
.seg{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:0;border:1px solid var(--line);border-radius:6px;overflow:hidden;min-width:0}
.seg button{height:38px;padding:0 10px;border:0;border-left:1px solid var(--line);background:transparent;color:var(--dim);font:700 13px/1 var(--f-ui);letter-spacing:.12em;text-transform:uppercase}
.seg button:first-child{border-left:0}
.seg button.on{background:rgba(220,178,78,.16);color:var(--bone);box-shadow:inset 0 -2px 0 var(--hazard)}
.set-row .seg{flex:0 0 auto;min-width:150px}
.set-btns{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.set-btns .ghost{height:42px;font-size:13px;letter-spacing:.1em}
.set-btns .ghost.armed{border-color:var(--rust);color:#f0b58a}
.set-code{width:100%;box-sizing:border-box;min-height:84px;resize:vertical;background:#0a0e0c;color:var(--bone);border:1px solid var(--line);border-radius:6px;padding:8px;font:500 11px/1.35 var(--f-mono);word-break:break-all}
.set-msg{margin:0;font:500 14px/1.35 var(--f-ui);color:#bdb6a2}
.set-msg:empty{display:none}
.set-msg.bad{color:#e49a7a}
.set-msg.ok b{color:var(--bone);font-weight:700}
#set-io{display:grid;gap:8px}
#set-io:empty{display:none}
</style>""")
