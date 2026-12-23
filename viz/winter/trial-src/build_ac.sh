#!/bin/bash
S=/tmp/claude-0/s/703450056826/scratchpad
for M in A C; do
OUT=/home/user/niigata-mini-animations/viz/winter/trial-$(echo $M | tr AC ac).html
{ sed 's/新潟一日 v3/试作 方案 '$M'/' $S/src/base.html; for f in $S/src/p2.js $S/src/p3.js; do echo "<script>"; cat $f; echo "</script>"; done; echo "<script>"; cat $S/src/p4a.js; echo; cat $S/src/snowcaps.js; echo; cat $S/v4/ac_p4b.js; echo "</script>"; echo "<script>const MODE = '$M';"; cat $S/v4/fig.js $S/v4/shots.js $S/v4/ac_main.js; echo "</script></body></html>"; } > $OUT
(cd /home/user/niigata-mini-animations && python3 viz/tools/embed-font.py viz/winter/trial-$(echo $M | tr AC ac).html | tail -1)
done
