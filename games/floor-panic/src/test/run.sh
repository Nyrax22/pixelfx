#!/bin/bash
# run.sh [ui|floors|bots|spray ...]   nothing = everything. Four browsers at a time; a group takes about a minute.
# ui: names, sound, mouse, touch on four screens, keyboard, Poki SDK order, context loss, saves and gifts, no WebGL.  floors: what the generator makes
# bots: a first-time player who goes on from the last safe room must be able to finish every building.  spray: holding the trigger and walking on must not
cd "$(dirname "$0")"; mkdir -p shots; export NODE_PATH=${NODE_PATH:-$(npm root -g)}; T=$(mktemp -d); G=${*:-ui floors bots spray}
J=(); j() { J+=("$*"); }
for g in $G; do case $g in
 ui) j lint lint.js; j touch_l touch.js 844x390; j touch_p touch.js 390x844; j touch_s touch.js 667x375; j touch_t touch.js 1024x768; j meta meta.js; j sounds sounds.js; j input_a input.js a; j input_b input.js b; j input_c input.js c; j keyboard keyboard.js; j sdk sdk.js; j context context.js; j nogl_a NOGL=1 input.js a;;
 floors) for b in 0 1 2 3 4; do j floors_$b floors.js $b; done;;
 bots) for b in 4 3 2 1 0; do j bot_$b TRIES=12 bot.js $b 3 0 2.2 0 28; done;;
 spray) for b in 4 3 2 1 0; do j spray_$b TRIES=4 bot.js $b 5 0 1 0 12 spray2; done;;
 *) echo "unknown group $g"; exit 1;; esac; done
one() { set -- $1; local n=$1 e=; shift; case $1 in *=*) e=$1; shift;; esac; local t=$(date +%s); env $e timeout 115 node "$@" > "$T/$n" 2>&1; local c=$?; [ $c -eq 0 ] || echo "ERROR exit code $c" >> "$T/$n"; echo "$(( $(date +%s) - t ))s $n" >> "$T/.time"; }
export -f one; export T; printf '%s\n' "${J[@]}" | xargs -P 4 -I{} bash -c 'one "{}"'
echo "$(cat "$T"/* | grep -c '^ok') checks ok"; grep -H "^FAIL\|ERROR\|EXC\|TIMEOUT\|STUCK" "$T"/* | sed 's#^/[^:]*/##' | cut -c1-400 || true
grep -h "^==" "$T"/* | cut -c1-120; echo "slowest: $(sort -rn "$T/.time" | head -5 | tr '\n' ' ')"
if grep -q "^FAIL\|ERROR\|EXC\|TIMEOUT" "$T"/*; then echo "NOT ALL GOOD"; exit 1; else echo "ALL GOOD"; fi
