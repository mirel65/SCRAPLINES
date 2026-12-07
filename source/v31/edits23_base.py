# V23 base piece: CSS for the building panel, queued cards, the morning event block and squads off duty
E('</style>', '''.bpanel{margin:10px 0 4px;padding:12px 14px 14px;border:1px solid var(--line);border-radius:8px;background:rgba(20,24,20,.92)}
.bpanel .bp-top{display:flex;justify-content:space-between;align-items:flex-start;gap:10px}
.bpanel .bp-top .eyebrow{margin:0 0 2px}
.bpanel h3{margin:0 0 6px;font:400 22px/1 var(--f-display);color:var(--bone)}
.bpanel p{margin:8px 0 0;font-size:14px;line-height:1.4}
.bpanel .bp-next{color:var(--bone)}
.bpanel .bp-note{font-size:12px;opacity:.7}
.bpanel .bp-act{display:flex;gap:8px;align-items:stretch;margin-top:10px;flex-wrap:wrap}
.bpanel .bp-act .u-buy{flex:1 1 140px}
.bpanel .bp-list{width:auto;flex:0 0 auto;padding:0 12px;height:auto;min-height:42px;font-size:11px}
.bpanel .bp-x{flex:0 0 auto;width:34px;height:34px;border:1px solid var(--line);border-radius:6px;background:transparent;color:var(--bone);font:400 20px/1 sans-serif}
.u-buy.queued{border-style:dashed;opacity:.85}
.upg.building{box-shadow:inset 3px 0 0 rgba(217,119,46,.75)}
.dev{margin:14px 0;padding:12px 14px;border:1px solid var(--line);border-left:3px solid rgba(230,223,203,.4);border-radius:6px;background:rgba(255,255,255,.03)}
.dev.dev-good{border-left-color:#8fbf6a}.dev.dev-warn{border-left-color:#dcb24e}.dev.dev-bad{border-left-color:#d9574c}
.dev .dev-h{margin:0 0 4px;font:700 12px/1 var(--f-ui);letter-spacing:.14em;text-transform:uppercase;opacity:.75}
.dev p{margin:4px 0 0}
.dev-opts{display:flex;flex-direction:column;gap:8px;margin-top:10px}
.dev-opts .dev-b{height:auto;padding:10px 12px;text-align:left;display:flex;flex-direction:column;gap:3px;text-transform:none;letter-spacing:0}
.dev-opts .dev-b b{font:700 14px/1.15 var(--f-ui)}
.dev-opts .dev-b small{font:500 12px/1.2 var(--f-mono, monospace);opacity:.75}
.dev .dev-def{font-size:12px;opacity:.65}
.dev .dev-res{margin-top:10px;font-weight:600}
.dev .dev-res.dev-good{color:#a9d08a}.dev .dev-res.dev-bad{color:#e8877e}.dev .dev-res.dev-warn{color:#e2c46a}
.tm.off{opacity:.45}.tm.off small{color:#e2c46a}
</style>''')
