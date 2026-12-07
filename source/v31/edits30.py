# Version 30 (game 1.3): one game page from now on, updated in place; the save also lives on the player's claude.ai account
E('<title>Scrapline Version 29</title>', '<title>Scrapline</title>')
E('Version 1.2<br>', 'Version 1.3<br>')
E('<p class="set-note">Your progress lives in this browser. If its data is cleared, or you move to a new phone, the save is gone. A save code is your backup: copy it somewhere safe, and paste it back here to carry on.</p>',
  '<p class="set-note">${CLOUD.on ? "Your progress is saved to your Claude account as you play, so a cleared browser or a new phone does not lose it. A save code is a spare copy: copy it somewhere safe, and paste it back here to carry on." : "Your progress lives in this browser. If its data is cleared, or you move to a new phone, the save is gone. A save code is your backup: copy it somewhere safe, and paste it back here to carry on."}</p>')
E('</style>', '''.cloud-toast{position:fixed;left:50%;transform:translateX(-50%);top:calc(env(safe-area-inset-top,0px) + 14px);z-index:60;max-width:min(92vw,420px);padding:10px 14px;border:1px solid var(--line);border-radius:6px;background:var(--panel-hi);color:var(--bone);font:600 13px/1.3 var(--f-ui);letter-spacing:.04em;box-shadow:0 6px 20px rgba(0,0,0,.45);transition:opacity .5s}
.cloud-toast.out{opacity:0}
</style>''')
# V30: outside phone mode the bodies stay for the whole mission (no time limit, and the effects cap never drops them)
E("const fx = o => { if (perfOn() && !perfKeep(o)) return; G.fx.push(", "const fx = o => { if (perfOn() && !perfKeep(o)) return; if (o.type === 'corpse' && !perfOn()) o.life = 1e9; G.fx.push(")
E("{ const cap = perfOn() ? 360 : 900; if (G.fx.length > cap) G.fx.splice(0, G.fx.length - cap); if (perfOn()) perfCorpses(); }",
  "{ const cap = perfOn() ? 360 : 900; if (G.fx.length > cap) { if (perfOn()) G.fx.splice(0, G.fx.length - cap); else { let over = G.fx.length - cap; G.fx = G.fx.filter(f => over <= 0 || f.type === 'corpse' || (over--, false)); } } if (perfOn()) perfCorpses(); }")
