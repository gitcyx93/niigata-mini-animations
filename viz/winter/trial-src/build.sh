#!/bin/bash
S=/tmp/claude-0/s/703450056826/scratchpad/v4
OUT=/home/user/niigata-mini-animations/viz/winter/niigata-ichinichi-v4.html
{ cat $S/head.html; for f in core fig scene1 scene2 scene3 scene4 text main; do [ -f $S/$f.js ] && { echo "<script>"; cat $S/$f.js; echo "</script>"; }; done; echo "</body>"; echo "</html>"; } > $OUT
for f in core fig scene1 scene2 scene3 scene4 text main; do [ -f $S/$f.js ] && node --check $S/$f.js; done
cd /home/user/niigata-mini-animations && python3 viz/tools/embed-font.py viz/winter/niigata-ichinichi-v4.html | tail -1
