#!/bin/bash
# 拼出 viz/winter/niigata-ichinichi-v6.html（第 6 版：全片七段一个镜头，约 47 秒），再嵌入公共代码和字体
set -e
cd "$(dirname "$0")"
OUT=../niigata-ichinichi-v6.html
FILES="g_cam fig e_fig g_furumachi g_izakaya g_stops e_snowcaps g_main"
{ cat g_head.html; for f in $FILES; do echo "<script>"; cat $f.js; echo "</script>"; done; echo "</body>"; echo "</html>"; } > $OUT
TMP=$(mktemp --suffix=.js); for f in $FILES; do cat $f.js; done > $TMP; node --check $TMP; rm $TMP
cd ../../.. && python3 viz/tools/embed-font.py viz/winter/niigata-ichinichi-v6.html | tail -1
