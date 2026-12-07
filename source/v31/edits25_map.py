# V25 (map): the Sites tab's region map pans and zooms, so the page must not scroll under a finger on it; map buttons
E(".view.sites #hq-view{aspect-ratio:3/4}", """.view.sites #hq-view{aspect-ratio:3/4;touch-action:none;cursor:grab}
.view.sites #hq-view:active{cursor:grabbing}
.rg-ctl{position:absolute;right:8px;bottom:40px;display:grid;grid-template-columns:40px 40px;gap:6px}
.rg-ctl button{width:40px;height:36px;padding:0;border:1px solid rgba(220,204,170,.35);border-radius:5px;background:rgba(8,11,10,.84);color:var(--bone);font:700 12px/1 var(--f-ui);letter-spacing:.06em;text-transform:uppercase}
.rg-ctl button[data-rg=in],.rg-ctl button[data-rg=out]{font:600 20px/1 var(--f-mono)}
.rg-ctl button:active{background:var(--panel-hi);border-color:var(--hazard)}""")
