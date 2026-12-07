# V23 records (p_stats.js): count each kill once and note our dead, remember who last hit an enemy, and the folder's CSS
E("function kill(e) {\n  e.hp = 0;", "function kill(e) {\n  statKill(e);\n  e.hp = 0;")
E("e.hp -= amt; e.hitT = G.t; e.lastHit = type;", "e.hp -= amt; e.hitT = G.t; e.lastHit = type; e.lastSrc = src || null;")
E("</style>", """#rec{position:fixed;inset:0;z-index:60;overflow:auto;-webkit-overflow-scrolling:touch;background:rgba(6,8,7,.84);padding:calc(14px + env(safe-area-inset-top,0px)) max(12px,env(safe-area-inset-right,0px)) calc(24px + env(safe-area-inset-bottom,0px)) max(12px,env(safe-area-inset-left,0px))}
.rec-folder{max-width:440px;margin:0 auto}
.rec-tabs{display:flex;gap:3px;overflow-x:auto;padding:0 4px;scrollbar-width:none}
.rec-tabs::-webkit-scrollbar{display:none}
.rec-tabs button{flex:1 1 auto;border:0;border-radius:7px 7px 0 0;background:#8c7a52;color:#2b2416;font:700 11px/1 var(--f-ui);letter-spacing:.06em;text-transform:uppercase;padding:10px 5px 8px;opacity:.8;cursor:pointer}
.rec-tabs button.on{background:#dcd2b6;opacity:1}
.rec-paper{position:relative;background:#dcd2b6;color:#2a251b;border-radius:3px 8px 8px 8px;padding:16px 16px 18px;box-shadow:0 24px 60px rgba(0,0,0,.6),inset 0 0 0 1px rgba(90,76,46,.25)}
.rec-end .rec-paper{border-radius:8px}
.rec-head{display:flex;justify-content:space-between;align-items:flex-start;gap:10px;border-bottom:2px solid #2a251b;padding-bottom:9px;margin-bottom:6px}
.rec-head p{margin:0;font:600 11px/1.35 var(--f-mono);letter-spacing:.04em;text-transform:uppercase;color:#5d5340}
.rec-head h2{margin:5px 0 0;font:400 28px/1 var(--f-display);color:#231f17;text-wrap:balance}
.rec-stamp{flex:0 0 auto;margin-top:4px;padding:5px 7px;border:2px solid #9c3b26;border-radius:4px;color:#9c3b26;font:700 11px/1 var(--f-mono);letter-spacing:.12em;text-transform:uppercase;transform:rotate(4deg);opacity:.85;white-space:nowrap}
.rec-body h3{margin:16px 0 4px;font:700 12px/1 var(--f-ui);letter-spacing:.16em;text-transform:uppercase;color:#6b5d40}
.rec-row{display:flex;justify-content:space-between;gap:12px;padding:6px 0;border-bottom:1px dashed rgba(60,50,30,.28);font:500 13px/1.35 var(--f-mono)}
.rec-row span{min-width:0}
.rec-row b{font-weight:700;text-align:right;white-space:nowrap}
.rec-row.tot{border-bottom:2px solid rgba(42,37,27,.6);font-weight:700}
.rec-big{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:10px 0 12px}
.rec-big div{background:rgba(42,37,27,.07);border:1px solid rgba(42,37,27,.2);border-radius:4px;padding:9px 4px 8px;text-align:center}
.rec-big b{display:block;font:400 22px/1 var(--f-display);color:#231f17}
.rec-big span{display:block;margin-top:5px;font:600 10px/1.2 var(--f-ui);letter-spacing:.1em;text-transform:uppercase;color:#5d5340}
.rec-note{margin:8px 0 0;font:500 12px/1.45 var(--f-mono);color:#5d5340}
.rec-none{margin:4px 0;font:500 13px/1.4 var(--f-mono);color:#6b5d40}
.rec-tbl>div{display:grid;grid-template-columns:minmax(0,1fr) 40px 40px 56px;gap:4px;padding:6px 0;border-bottom:1px dashed rgba(60,50,30,.28);font:500 12.5px/1.3 var(--f-mono)}
.rec-tbl b{text-align:right}
.rec-tbl>.rec-th{font:700 10px/1 var(--f-ui);letter-spacing:.12em;text-transform:uppercase;color:#6b5d40;border-bottom:2px solid rgba(42,37,27,.5)}
.rec-th span{text-align:right}
.rec-th span:first-child{text-align:left}
.rec-roll{list-style:none;margin:6px 0 0;padding:0}
.rec-roll li{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:2px 10px;padding:7px 0;border-bottom:1px dashed rgba(60,50,30,.28);font:500 13px/1.3 var(--f-mono)}
.rec-roll li span{text-align:right;color:#5d5340}
.rec-roll li small{grid-column:1/-1;color:#6b5d40;font-size:11.5px}
.rec-prose p{margin:12px 0 0;font:400 17px/1.45 var(--f-ui);color:#2a251b}
.rec-close,.rec-epi{display:block;width:100%;margin-top:16px;height:44px;border:0;border-radius:6px;background:#2a251b;color:#e6dfcb;font:700 14px/1 var(--f-ui);letter-spacing:.14em;text-transform:uppercase;cursor:pointer}
.rec-epi{height:40px;margin-top:14px;background:transparent;color:#2a251b;border:1.5px solid #2a251b}
</style>""")
