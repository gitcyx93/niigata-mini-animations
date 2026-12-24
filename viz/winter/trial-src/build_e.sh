#!/bin/bash
# 拼出 viz/winter/trial-e.html（试作 E：轨道摄影机，古町和居酒屋两场），再嵌入公共代码和字体
set -e
cd "$(dirname "$0")"
OUT=../trial-e.html
{ cat e_head.html; for f in e_cam fig e_fig e_furumachi e_izakaya e_snowcaps e_main; do echo "<script>"; cat $f.js; echo "</script>"; done; echo "</body>"; echo "</html>"; } > $OUT
TMP=$(mktemp --suffix=.js); cat e_cam.js fig.js e_fig.js e_furumachi.js e_izakaya.js e_snowcaps.js e_main.js > $TMP; node --check $TMP; rm $TMP
cd ../../.. && python3 viz/tools/embed-font.py viz/winter/trial-e.html | tail -1
