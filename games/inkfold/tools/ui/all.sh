#!/bin/bash
# All pieces of the interface: all.sh <python with bpy> <folder for the raw pictures>; then node tools/ui/pack.mjs <folder>
cd "$(dirname "$0")"; export INKFOLD_UI=$2; mkdir -p "$2"; node tex.mjs "$2"
PX=8 "$1" table.py table & PX=8 "$1" kit.py book board note & PX=10 "$1" kit.py btn btn2 btnr btnb btng row rowon r0 r1 r2 r3 r4 r5 rk rv ron & PX=9 "$1" kit2.py card0 card1 card2 ribbon plank tag tagn tagd trough t_craft t_jobs t_party t_bag t_gear t_verse t_map t_beast t_set & PX=10 "$1" kit2.py k0 kg ko kr kb kv kt kd compass pring seal & wait
export PX=7.2 SPP=36; for i in 1 2 3 4; do "$1" emblem2.py all $i/4 & done; wait; for i in 1 2 3 4; do "$1" emblem3.py all $i/4 & done; wait
PX=11 SPP=44 "$1" logo.py ko & PX=11 SPP=44 "$1" logo.py en & node glyph.mjs "$2" & wait
