#!/bin/bash
# 拼出 viz/winter/trial-f.html（试作 F：轨道摄影机，古町到居酒屋一个镜头），再嵌入公共代码和字体
set -e
cd "$(dirname "$0")"
OUT=../trial-f.html
{ cat f_head.html; for f in f_cam fig e_fig f_furumachi f_izakaya e_snowcaps f_main; do echo "<script>"; cat $f.js; echo "</script>"; done; echo "</body>"; echo "</html>"; } > $OUT
TMP=$(mktemp --suffix=.js); cat f_cam.js fig.js e_fig.js f_furumachi.js f_izakaya.js e_snowcaps.js f_main.js > $TMP; node --check $TMP; rm $TMP
cd ../../.. && python3 viz/tools/embed-font.py viz/winter/trial-f.html | tail -1
