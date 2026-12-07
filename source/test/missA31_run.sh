#!/bin/bash
# missA: every mission on a max save and on a mid save, SEED fixed, heal between. Usage: bash missA31_run.sh [seed]
cd "$(dirname "$0")"; S=${1:-7}
SEED=$S python3 -u run31.py $PWD/page31.html max,dstate:4,dbg=missA31_dbg.js,dbgN=80,d_survey,heal,d_water,heal,d_maw,heal,d_nests,heal,d_oath > /tmp/missA_max_$S.out 2>&1 &
SEED=$S python3 -u run31.py $PWD/page31.html found,mid,dstate:2,dbg=missA31_dbg.js,dbgN=80,d_survey,heal,d_water,heal,d_maw,heal,d_nests,heal,d_oath > /tmp/missA_mid_$S.out 2>&1 &
wait
for f in /tmp/missA_max_$S.out /tmp/missA_mid_$S.out; do echo "### $f"; grep -E "^== |END:|ERRORS|pk" $f | grep -v "^DBG" | cut -c1-330; grep "^DBG" $f | tail -1 | cut -c1-200; done
