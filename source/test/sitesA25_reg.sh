#!/bin/bash
# sitesA regression: every site, two seeds: defend, Jackal defend, retake, tour (heal between)
cd "$(dirname "$0")"; out=reg_sitesA.txt; : > $out
for seed in 1 7; do for s in r9 gw cr; do
  echo "#### SEED=$seed $s" >> $out
  SEED=$seed timeout 1500 python3 run25.py $PWD/page25.html max,defend:$s,heal,jdefend:$s,heal,retake:$s,heal,tour:$s 2>&1 | grep -E "^==|END:|ERRORS|TOUR|Traceback|Error" | cut -c1-260 >> $out
done; done
echo ALLDONE >> $out
