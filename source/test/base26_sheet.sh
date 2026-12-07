#!/bin/bash
# V26 base fork: before (page26_before.html, the V25 build) and after shots for the before/after sheet
L5='{"cmd":5,"motor":2,"walls":3,"barracks":4,"hangar":2,"mine":3,"med":2,"comms":2,"defense":4,"refinery":2,"depot":1,"quarters":1,"airship":2,"armory":2,"power":2,"training":2,"garage":1,"pad":2,"wyard":1}'
L4='{"cmd":4,"motor":2,"walls":2,"barracks":4,"hangar":2,"pad":2,"mine":3,"med":2,"comms":2,"defense":4,"refinery":1,"depot":1,"quarters":0,"airship":2,"armory":2,"power":1,"training":2,"garage":1,"wyard":1}'
L3='{"cmd":3,"motor":2,"walls":1,"barracks":3,"hangar":2,"pad":2,"mine":2,"med":1,"comms":1,"defense":3,"refinery":0,"depot":0,"quarters":0,"airship":1,"armory":0,"power":0,"training":0,"garage":0,"wyard":0}'
L2='{"cmd":2,"motor":1,"walls":0,"barracks":2,"hangar":1,"pad":1,"mine":1,"med":1,"comms":1,"defense":2,"refinery":0,"depot":0,"quarters":0,"airship":0,"armory":0,"power":0,"training":0,"garage":0,"wyard":0}'
for tag in before after; do
  pg=$PWD/page26.html; [ $tag = before ] && pg=$PWD/page26_before.html
  BASE="$L5" WAIT=5 timeout 300 python3 overview26.py $pg v26_base_s_${tag}_c base 900 700 '[[1960,1690,1.9],[2082,1828,3.0],[890,1828,2.6],[1110,960,1.15]]' | tail -1
  BASE="$L5" WAIT=5 timeout 300 python3 overview26.py $pg v26_base_s_${tag}_w5 defbase 900 700 '[[1550,680,1.3]]' | tail -1
  BASE="$L4" WAIT=5 timeout 300 python3 overview26.py $pg v26_base_s_${tag}_w4 defbase 900 700 '[[720,720,1.3]]' | tail -1
  BASE="$L3" WAIT=5 timeout 300 python3 overview26.py $pg v26_base_s_${tag}_w3 defbase 900 700 '[[720,720,1.3]]' | tail -1
  BASE="$L2" WAIT=5 timeout 300 python3 overview26.py $pg v26_base_s_${tag}_w0 defbase 900 700 '[[1060,760,1.2]]' | tail -1
  BASE="$L5" timeout 300 python3 base26_hq.py $pg v26_base_s_${tag}_hq | tail -1
done
