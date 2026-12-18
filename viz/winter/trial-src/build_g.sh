#!/bin/bash
# 拼出 viz/winter/niigata-ichinichi-v11.html（第 11 版：片名重做，压到 47.6 秒），再嵌入公共代码和字体
set -e
cd "$(dirname "$0")"
OUT=../niigata-ichinichi-v11.html
FILES="g_cam g_kit fig e_fig g_furumachi g_izakaya g_stops e_snowcaps g_main"
{ cat g_head.html; for f in $FILES; do echo "<script>"; cat $f.js; echo "</script>"; done; echo "</body>"; echo "</html>"; } > $OUT
TMP=$(mktemp --suffix=.js); for f in $FILES; do cat $f.js; done > $TMP; node --check $TMP; rm $TMP
cd ../../.. && python3 viz/tools/embed-font.py viz/winter/niigata-ichinichi-v11.html | tail -1
