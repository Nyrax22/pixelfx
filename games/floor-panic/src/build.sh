#!/bin/bash
# Builds ../index.html (one self-contained file) from the parts in this folder.
# The sprite atlas (art.js) is rendered from the models in art/ the first time, which takes about 15 seconds.
# Delete art.js after changing anything in art/.
set -e
cd "$(dirname "$0")"
[ -f art.js ] || node art/bake.js art.js
PARTS="art.js atlas.js synth.js audio.js lighting.js paint.js world.js actors.js surprises.js waves.js rush.js secrets.js homes.js run.js perks.js dog.js draw.js draw_fx.js draw_rush.js ruin.js ui.js pad.js meta.js main.js"
{ cat page.html; printf '\n'; cat $PARTS; printf '</script>\n</body>\n</html>\n'; } > ../index.html
node -e 'const s=require("fs").readFileSync("../index.html","utf8");new (require("vm").Script)(s.slice(s.indexOf("\"use strict\";"),s.lastIndexOf("</script>")),{filename:"index.html"})'
echo "built $(wc -c < ../index.html) bytes"
