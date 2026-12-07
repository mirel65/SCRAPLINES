# V23 walker start-up sequences: the checklist card's handwriting font and the cockpit panel styles (p_startup.js)
E('<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Barlow+Condensed', '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Caveat:wght@600&display=swap">\n<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Barlow+Condensed')
E('</style>', r'''/* ---------- V23: walker start-up (p_startup.js) ---------- */
#su{position:absolute;inset:0;z-index:40;display:flex;flex-direction:column;touch-action:none;background:linear-gradient(180deg,rgba(4,6,5,0) 35%,rgba(4,6,5,.72) 70%)}
.su-canopy{flex:1 1 auto;min-height:70px;position:relative;background:radial-gradient(ellipse at 50% 115%,rgba(4,6,5,0) 48%,rgba(4,6,5,.55) 72%,rgba(4,6,5,.88) 100%);border-left:14px solid #14160f;border-right:14px solid #14160f;transition:opacity .45s}
.su-canopy::before,.su-canopy::after{content:"";position:absolute;bottom:0;width:12px;height:120%;background:linear-gradient(90deg,#1b1e15,#2a2d22 45%,#15170f);transform-origin:50% 100%}
.su-canopy::before{left:9%;transform:rotate(-11deg)}.su-canopy::after{right:9%;transform:rotate(11deg)}
.su-panel{position:relative;width:min(100%,460px);margin:0 auto;box-sizing:border-box;max-height:calc(100% - 40px);overflow-y:auto;padding:10px 14px calc(12px + env(safe-area-inset-bottom,0px));border-radius:14px 14px 0 0;
  background:linear-gradient(180deg,#2c3024,#20231b 60%,#1a1c16);border:1px solid #454836;border-bottom:0;box-shadow:0 -10px 40px rgba(0,0,0,.6),inset 0 1px 0 rgba(255,255,255,.08);
  filter:brightness(.5) saturate(.7);transform:translateY(105%);transition:transform .45s cubic-bezier(.2,.9,.3,1),filter .5s,opacity .45s}
#su.in .su-panel{transform:translateY(0)}
#su.out .su-panel{transform:translateY(110%);opacity:.3}#su.out .su-canopy{opacity:0}
.su-panel.lit{filter:none}
.su-head{display:flex;justify-content:space-between;align-items:baseline;gap:10px;padding-bottom:8px;margin-bottom:8px;border-bottom:4px solid transparent;border-image:repeating-linear-gradient(-45deg,#1c1708 0 6px,#dcb24e 6px 12px) 4}
.su-head span{font:600 11px/1 var(--f-mono);letter-spacing:.12em;text-transform:uppercase;color:var(--dim)}
.su-head b{font:400 22px/1 var(--f-display);color:var(--bone);letter-spacing:.03em}
.su-row{display:grid;gap:8px}
.su-gs{grid-template-columns:repeat(4,1fr)}
.su-gauge svg{display:block;width:100%;height:auto}
.su-gbez{fill:#3a3b33;stroke:#6c6c5c;stroke-width:2}.su-gface{fill:#e3dbc2}
.su-gtk line{stroke:#2a2a24;stroke-width:1.6}.su-gtk line.r{stroke:#b5402e;stroke-width:2.4}
.su-gauge text{font:600 8px var(--f-mono);fill:#3a362c;text-anchor:middle;letter-spacing:.04em}
.su-ndl{transition:transform .7s cubic-bezier(.35,1.6,.5,1)}.su-ndl line{stroke:#b5402e;stroke-width:2.4;stroke-linecap:round}
.su-ndl.jit line{animation:suJit .11s infinite alternate}
@keyframes suJit{from{transform:rotate(-2deg)}to{transform:rotate(2deg)}}
.su-hub{fill:#26261f}
.su-ls{display:flex;justify-content:space-between;gap:4px;margin:8px 0 10px}
.su-lamp{display:flex;flex-direction:column;align-items:center;gap:3px;font-style:normal;flex:1}
.su-lamp b{width:14px;height:14px;border-radius:50%;background:#2a2620;border:2px solid #4a4a3e;box-shadow:inset 0 2px 3px rgba(0,0,0,.6)}
.su-lamp span{font:600 9px/1 var(--f-mono);color:var(--dim);letter-spacing:.05em}
.su-lamp[data-s=red] b{background:#c0392b;box-shadow:0 0 8px rgba(220,60,40,.7),inset 0 -2px 3px rgba(0,0,0,.3)}
.su-lamp[data-s=amber] b{background:#e0a23a;box-shadow:0 0 8px rgba(230,170,60,.7),inset 0 -2px 3px rgba(0,0,0,.3)}
.su-lamp[data-s=green] b{background:#7fd06a;box-shadow:0 0 9px rgba(130,220,110,.75),inset 0 -2px 3px rgba(0,0,0,.25)}
.su-bank{display:grid;grid-template-columns:repeat(4,1fr);gap:8px 6px;padding:10px 6px;margin-bottom:10px;border-radius:8px;background:linear-gradient(180deg,#3a3d2f,#2e3126);box-shadow:inset 0 2px 6px rgba(0,0,0,.5)}
.su-tg,.su-rk{display:flex;flex-direction:column;align-items:center;gap:6px;padding:4px 0;background:none;border:0;color:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}
.su-nut{position:relative;width:44px;height:44px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#d8d6cc,#8c8a7e 55%,#4a4940);box-shadow:0 3px 5px rgba(0,0,0,.5),inset 0 0 0 4px rgba(0,0,0,.18)}
.su-bat{position:absolute;left:50%;top:50%;width:11px;height:30px;margin-left:-5.5px;border-radius:6px;background:linear-gradient(90deg,#8a887c,#f2efe4 45%,#9a988b);box-shadow:0 2px 3px rgba(0,0,0,.5);transform-origin:50% 0;transform:rotate(0deg);transition:transform .12s}
.su-tg.on .su-bat{transform:rotate(180deg)}
.su-plate{display:block;min-width:64px;padding:3px 4px;border-radius:2px;background:#cfc6aa;color:#24211a;font:700 10px/1.15 var(--f-ui);letter-spacing:.08em;text-transform:uppercase;text-align:center;box-shadow:inset 0 -1px 0 rgba(0,0,0,.25)}
.su-tg.hint .su-nut,.su-rk.hint .su-rkb,.su-crank.hint{animation:suPulse .9s infinite}
@keyframes suPulse{0%,100%{box-shadow:0 0 0 2px rgba(220,178,78,.95),0 0 14px rgba(220,178,78,.6)}50%{box-shadow:0 0 0 5px rgba(220,178,78,.35),0 0 4px rgba(220,178,78,.2)}}
.su-gyrod{align-self:center;justify-self:center;width:40px;height:40px;border-radius:50%;border:3px solid #55574a;background:conic-gradient(#3a3c31 0 25%,#6f7160 0 50%,#3a3c31 0 75%,#6f7160 0);box-shadow:inset 0 0 6px rgba(0,0,0,.7)}
.su-gyrod.spin{animation:suSpin .35s linear infinite}
@keyframes suSpin{to{transform:rotate(360deg)}}
.su-bot{grid-template-columns:1.2fr 1fr;align-items:center}
.su-card{position:relative;margin:4px 0 2px 4px;padding:10px 10px 8px;background:#ece3c7;color:#2b2418;transform:rotate(-2.2deg);box-shadow:0 4px 10px rgba(0,0,0,.45);font:600 15px/1.08 "Caveat","Comic Sans MS",cursive}
.su-card::before,.su-card::after{content:"";position:absolute;top:-8px;width:44px;height:16px;background:rgba(214,208,180,.6);box-shadow:0 1px 2px rgba(0,0,0,.2)}
.su-card::before{left:-6px;transform:rotate(-24deg)}.su-card::after{right:-6px;transform:rotate(20deg)}
.su-card b{display:block;font-size:17px}.su-card em{display:block;font-style:normal;color:#9a2f22;margin-bottom:2px}
.su-card ol{margin:0;padding-left:18px}.su-card small{display:block;text-align:right;font-size:13px;color:#5a503c}
.su-crank{position:relative;justify-self:center;width:118px;height:118px;border-radius:50%;border:0;padding:0;cursor:pointer;color:#f2e6c8;
  background:radial-gradient(circle at 38% 32%,#a5513a,#6e2d1f 60%,#3e1a12);box-shadow:0 6px 10px rgba(0,0,0,.55),inset 0 0 0 6px rgba(0,0,0,.25);transition:transform .08s}
.su-crank.held{transform:scale(.95)}
.su-crank svg{position:absolute;inset:0;width:100%;height:100%;transform:rotate(-90deg)}
.su-cr0{fill:none;stroke:rgba(0,0,0,.35);stroke-width:6}.su-cr1{fill:none;stroke:#e0b04a;stroke-width:6;stroke-dasharray:0 300;stroke-linecap:round}
.su-crank span{position:relative;display:block;font:700 15px/1 var(--f-ui);letter-spacing:.12em;text-transform:uppercase}
.su-crank small{display:block;margin-top:4px;font:600 11px/1 var(--f-mono);letter-spacing:.2em;opacity:.8}
.su-msg{min-height:1.35em;margin:10px 2px 0;font:600 15px/1.25 var(--f-ui);color:var(--bone);text-align:center}
.su-msg.bad{color:var(--danger)}.su-msg.ok{color:var(--ok)}.su-msg.warn{color:var(--hazard)}
.su-panel.stall{animation:suStallFx .9s}
@keyframes suStallFx{0%{filter:none}15%{filter:brightness(1.4)}30%{filter:brightness(.35) saturate(.4)}55%{filter:brightness(.8)}70%{filter:brightness(.4) saturate(.5)}100%{filter:brightness(.5) saturate(.7)}}
.su-panel.shake{animation:suShake .45s}
@keyframes suShake{0%,100%{transform:translate(0,0)}20%{transform:translate(-3px,1px)}40%{transform:translate(3px,-1px)}60%{transform:translate(-2px,1px)}80%{transform:translate(2px,0)}}
/* Jackrabbit: a newer rocker panel with a printed strip */
.su-jackrabbit .su-panel{background:linear-gradient(180deg,#2a2c2e,#1d1f21 60%,#17191a);border-color:#4a4d50}
.su-lcd{padding:8px 10px;border-radius:6px;background:#0d1a10;border:2px solid #2a3a2c;box-shadow:inset 0 0 12px rgba(0,0,0,.8);color:#8fe07a;font:600 12px/1.2 var(--f-mono)}
.su-lcd p{margin:0 0 6px;letter-spacing:.12em;text-shadow:0 0 6px rgba(140,230,120,.5)}
.su-bars{display:grid;gap:4px}.su-bars label{display:grid;grid-template-columns:42px 1fr;align-items:center;font-size:10px;letter-spacing:.1em}
.su-bars i{display:block;height:8px;background:rgba(140,230,120,.12)}.su-bars b{display:block;height:100%;width:0;background:#8fe07a;box-shadow:0 0 6px rgba(140,230,120,.6);transition:width .3s}
.su-strip{margin:10px 0 8px;padding:5px 6px;background:#dcb24e;color:#1c1708;font:700 10px/1.2 var(--f-mono);letter-spacing:.01em;white-space:nowrap;overflow:hidden;text-align:center;transform:rotate(-.6deg);box-shadow:0 2px 4px rgba(0,0,0,.4)}
.su-rocks{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;padding:10px 4px;border-radius:8px;background:#26292b;box-shadow:inset 0 2px 6px rgba(0,0,0,.5)}
.su-rkb{display:flex;flex-direction:column;width:46px;height:68px;border-radius:6px;overflow:hidden;background:#111;box-shadow:0 3px 5px rgba(0,0,0,.6),inset 0 0 0 3px #3c3f42}
.su-rkb span{flex:1;display:flex;align-items:center;justify-content:center;font:700 14px/1 var(--f-mono);color:#9a9c98;background:linear-gradient(180deg,#3b3e41,#2a2c2e);transition:background .1s}
.su-rk .su-rk0{background:linear-gradient(180deg,#2a2c2e,#1c1e1f)}
.su-rk.on .su-rk1{background:linear-gradient(180deg,#c87430,#8a4d1e);color:#fff}.su-rk.on .su-rk0{background:linear-gradient(180deg,#4a4d50,#3b3e41)}
.su-jackrabbit .su-plate{background:#3a3d40;color:#e6dfcb}
.su-jackrabbit .su-ls{justify-content:space-around}
/* Hussard: a Zender Foundries glass panel and one key */
.su-hussard .su-panel{background:linear-gradient(180deg,#1b2526,#121a1b 60%,#0e1415);border-color:#3c5556}
.su-zf span{color:#8fb9b2}
.su-glass{padding:10px 12px;border-radius:8px;background:linear-gradient(180deg,rgba(40,70,72,.35),rgba(10,20,22,.6));border:1px solid rgba(140,210,200,.25);box-shadow:inset 0 0 18px rgba(0,0,0,.6)}
.su-glass ul{list-style:none;margin:0;padding:0;display:grid;gap:5px}
.su-glass li{display:flex;justify-content:space-between;font:600 13px/1.2 var(--f-mono);color:#7d9b97;letter-spacing:.04em}
.su-glass li b{color:#5c6f6c}.su-glass li.ok{color:#cfe8e2}.su-glass li.ok b{color:var(--ok)}
.su-prog{height:5px;margin-top:10px;background:rgba(140,210,200,.12)}.su-prog b{display:block;height:100%;width:0;background:#8fd8cc;box-shadow:0 0 8px rgba(140,220,210,.6);transition:width .25s}
.su-key{display:block;width:124px;height:124px;margin:14px auto 2px;border-radius:50%;border:0;cursor:pointer;color:#e8f4f1;
  background:radial-gradient(circle at 40% 35%,#3f6466,#1d3335 62%,#0f1c1d);box-shadow:0 0 0 5px #2d3f40,0 0 0 7px rgba(140,210,200,.3),0 8px 16px rgba(0,0,0,.6)}
.su-key span{font:700 20px/1 var(--f-ui);letter-spacing:.24em}
.su-key.on{box-shadow:0 0 0 5px #2d3f40,0 0 0 7px rgba(140,220,200,.8),0 0 24px rgba(140,220,200,.5)}
</style>''')
