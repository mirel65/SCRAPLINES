# V29 "defend": send a detachment to a defence (p29_defend.js). Edits to the brief, the picker labels and canDeploy.
# whoever went with a detachment can't deploy again today (walkers, vehicles and Ponies keep outDay on their record)
E("const canDeploy = r => !inShop(r) || !r.lock;", "const canDeploy = r => (!inShop(r) || !r.lock) && !(r && r.outDay === SAVE.day);")
E("<small>${!inShop(w) ? `Walker · ${mechStats(id).ammo}", "<small>${w.outDay === SAVE.day ? 'Out with a detachment' : !inShop(w) ? `Walker · ${mechStats(id).ammo}")
E("<small>${!inShop(v) ? (id === 'gun' ? 'Vehicle · cannon'", "<small>${v.outDay === SAVE.day ? 'Out with a detachment' : !inShop(v) ? (id === 'gun' ? 'Vehicle · cannon'")
E("<small>${!inShop(p) ? 'Light walker'", "<small>${p.outDay === SAVE.day ? 'Out with a detachment' : !inShop(p) ? 'Light walker'")
E("<small>${off ? 'Off duty today' : `${TYPES[s.type].label} · ${p.lead}`}</small>", "<small>${off ? (outToday(s.key) ? 'Out with a detachment' : 'Off duty today') : `${TYPES[s.type].label} · ${p.lead}`}</small>")
# the brief: a second button under Deploy, with the estimate in it; the picker keeps it up to date
E('''    <div class="btn-col"><button class="deploy" data-act="deploy">Deploy</button><button class="ghost" data-act="back">${founded() ? 'Back to base' : 'Back to the board'}</button></div>`);
  renderTeam();''', '''    <div class="btn-col"><button class="deploy" data-act="deploy">Deploy</button>${dispatchable(c) ? '<button class="deploy alt" data-act="dispatch" id="disp-b"><b>Send a detachment</b><small></small></button>' : ''}<button class="ghost" data-act="back">${founded() ? 'Back to base' : 'Back to the board'}</button></div>`);
  renderTeam();''')
E("""  $('#team-n').textContent = `${teamSel.length} of ${cap} slot${cap > 1 ? 's' : ''}${SAVE.squads.length + SAVE.ponies.length > cap ? ' · bigger pad carries more' : ''}`;
}""", """  $('#team-n').textContent = `${teamSel.length} of ${cap} slot${cap > 1 ? 's' : ''}${SAVE.squads.length + SAVE.ponies.length > cap ? ' · bigger pad carries more' : ''}`;
  dispatchEst();
}""")
E("  if (a === 'deploy') startMission(briefC, teamSel.slice(), walkerSel, vehSel);\n", "  if (a === 'deploy') startMission(briefC, teamSel.slice(), walkerSel, vehSel);\n  else if (a === 'dispatch') dispatchGo();\n")
E('</style>', '.deploy.alt:disabled{opacity:.45;cursor:default}\n#disp-b small{color:#2a1708}\n</style>')
