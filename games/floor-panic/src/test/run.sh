#!/bin/bash
# Every check at once (about a minute): real input, touch, keyboard only, Poki SDK order, context loss, and bots in all three buildings.
cd "$(dirname "$0")"; mkdir -p shots; T=$(mktemp -d)
j() { local n=$1; shift; timeout 110 node "$@" > "$T/$n" 2>&1 & }
j input_a input.js a; j input_b input.js b; j input_c input.js c; j touch_l touch.js 844x390; j touch_p touch.js 390x844; j keyboard keyboard.js; j sdk sdk.js; j context context.js; for b in 0 1 2; do j floors_$b floors.js $b; done
wait
for b in 0 1 2; do j bot_$b bot.js $b 3 0 2.2 0 28; done
wait
echo "$(cat "$T"/* | grep -c '^ok') checks ok"; grep -H "^FAIL\|ERROR\|EXC\|TIMEOUT" "$T"/* | sed 's#.*/##' || true; cut -c1-60 "$T"/bot_*
