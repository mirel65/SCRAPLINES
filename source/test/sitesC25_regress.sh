#!/bin/bash
# sitesC25_regress.sh: every mission at Thornback Rise, Glassfall and Kethra, two seeds, then the three capture missions
cd "$(dirname "$0")"; P=$PWD/page25.html
for seed in 1 7; do for s in tr gf oc; do
  echo "##### seed $seed site $s"
  SEED=$seed timeout 1500 python3 run25.py $P max,defend:$s,heal,jdefend:$s,heal,retake:$s,heal,tour:$s 2>&1 | grep -E "^==|END:|ERRORS|TOUR|Traceback|Error" | cut -c1-260
done; done
echo "##### raids"
SEED=1 timeout 1500 python3 run25.py $P max,raid:oc,heal,raid:tr,heal,raid:gf 2>&1 | grep -E "^==|END:|ERRORS|Traceback|Error" | cut -c1-260
echo DONE
