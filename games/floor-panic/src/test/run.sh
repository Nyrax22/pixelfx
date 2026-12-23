#!/bin/bash
# run.sh [touch|ui|floors|homes|thrill|bots|spray ...]   nothing = everything. Four browsers at a time; a group takes about a minute.
# touch: real fingers on five screens.  ui: names, sound, mouse, every button on 24 screen shapes, keyboard, Poki SDK order, context loss, what is kept between runs and what is not, no WebGL.  floors: what the generator makes, holes in the walls, far fires and the helicopter
# homes: the axe, every locked door in every building, what waits behind it and the way out again
# thrill: waves, the horde on your heels, the last stand, the falling floor, the lift, the boiler, the stampede, hands through doors
# bots: a first-time player who starts every run from the top must be able to finish every building.  spray: holding the trigger and walking on must not
cd "$(dirname "$0")"; mkdir -p shots; export NODE_PATH=${NODE_PATH:-$(npm root -g)} FAST=1; T=$(mktemp -d); G=${*:-touch ui floors homes thrill bots spray}
J=(); j() { J+=("$*"); }
for g in $G; do case $g in
 touch) for q in 844x390 390x844 390x664 667x375 1024x768; do j touch_$q touch.js $q; done;;
 ui) j lint lint.js; j perks perks.js; j shapes shapes.js; j meta meta.js; j shop_a shop.js 1181x647 1; j shop_b shop.js 360x660 1; j shop_c shop.js 1031x580 0; j sounds sounds.js; j input_a input.js a; j input_b input.js b; j input_c input.js c; j keyboard keyboard.js; j sdk sdk.js; j context context.js; j nogl_a NOGL=1 input.js a;;
 floors) for b in 0 1 2 3 4; do j floors_$b floors.js $b; j ruins_$b ruins.js $b; done;;
 homes) for b in 0 1 2 3 4; do j homes_$b.a homes.js $b 0; j homes_$b.b homes.js $b 1; done;;
 thrill) for b in 0 1 2 3 4; do j thrill_$b thrill.js $b; done;;
 bots) for b in 4 3 2 1 0; do j bot_$b TRIES=12 bot.js $b 3 0 2.2 0 28; done;;
 spray) for b in 4 3 2 1 0; do j spray_$b TRIES=4 bot.js $b 5 0 1 0 12 spray2; done;;
 *) echo "unknown group $g"; exit 1;; esac; done
one() { set -- $1; local n=$1 e=; shift; case $1 in *=*) e=$1; shift;; esac; local t=$(date +%s); env $e timeout 115 node "$@" > "$T/$n" 2>&1; local c=$?; [ $c -eq 0 ] || echo "ERROR exit code $c" >> "$T/$n"; echo "$(( $(date +%s) - t ))s $n" >> "$T/.time"; }
export -f one; export T; printf '%s\n' "${J[@]}" | xargs -P 4 -I{} bash -c 'one "{}"'
echo "$(cat "$T"/* | grep -c '^ok') checks ok"; grep -H "^FAIL\|ERROR\|EXC\|TIMEOUT\|STUCK" "$T"/* | sed 's#^/[^:]*/##' | cut -c1-400 || true
grep -h "^==" "$T"/* | cut -c1-120; echo "slowest: $(sort -rn "$T/.time" | head -5 | tr '\n' ' ')"
if grep -q "^FAIL\|ERROR\|EXC\|TIMEOUT" "$T"/*; then echo "NOT ALL GOOD"; exit 1; else echo "ALL GOOD"; fi
