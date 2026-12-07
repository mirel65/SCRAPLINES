# V31 hold fork: bot runs of The broken causeway and Storm Vashkar Hold through run31.py (bot rules in bot_d5.js).
# usage: python3 hold31_run.py page31.html [quick]
# Plans: the causeway on a mid save and on a max save, the hold on a max save with Old Mule and with the Hussard.
import subprocess, sys, os
page = os.path.abspath(sys.argv[1])
plans = [('7', 'mid,dstate:3,d_causeway'), ('7', 'max,dstate:4,d_causeway'), ('11', 'max,dstate:4,d_hold'), ('7', 'max,dstate:4,hbuy,wk:hussard,veh:apc,d_hold')]
if len(sys.argv) > 2: plans = plans[:2]
for seed, plan in plans:
    out = subprocess.run(['python3', 'run31.py', page, plan], capture_output=True, text=True, env=dict(os.environ, SEED=seed), timeout=2400).stdout
    print(f'--- SEED={seed} {plan}')
    for line in out.splitlines():
        if line.startswith('==') or 'END:' in line or line.startswith('ERRORS'): print('  ', line[:420])
