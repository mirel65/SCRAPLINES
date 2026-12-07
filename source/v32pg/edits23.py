# Version 23
E('<title>Scrapline Version 22</title>', '<title>Scrapline Version 23</title>')
E('Beta · Version 22<br>', 'Beta · Version 23<br>')
# records and settings: two small buttons under the base screen header (V23); the handlers live in p_stats.js and p_settings.js
E("""        <div class="cr"><span>Credits</span><b id="hq-cr">0 cr</b><small id="hq-day">Day 1</small></div>
      </header>""", """        <div class="cr"><span>Credits</span><b id="hq-cr">0 cr</b><small id="hq-day">Day 1</small></div>
      </header>
      <div class="hq-tools"><button class="ghost" id="hq-records">Records</button><button class="ghost" id="hq-settings">Settings</button></div>""")
E(".hq-head .eyebrow{margin:0}", ".hq-head .eyebrow{margin:0}\n.hq-tools{display:flex;justify-content:flex-end;gap:8px;margin:8px 0 -2px}\n.hq-tools .ghost{width:auto;height:30px;padding:0 12px;font:700 11px/1 var(--f-ui);letter-spacing:.14em;color:var(--dim, #a9a28f)}")
# the walker start-up sequence runs after a mission is set up and before its clock starts (p_startup.js)
E("""    buildCards(); measure(); G.state = 'play'; ov.hidden = true;
    banner(M.type, M.objectives()[0]); M.start(); updateHUD();""", """    buildCards(); measure(); G.state = 'play'; ov.hidden = true;
    walkerStartup(() => { banner(M.type, M.objectives()[0]); M.start(); updateHUD(); });""")
