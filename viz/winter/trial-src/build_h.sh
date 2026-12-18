#!/bin/bash
# 拼出 viz/winter/niigata-ichinichi-v13.html（第 13 版：行程从字幕改成卡片），再嵌入公共代码和字体。
# 另外拼三个对比版（第 3 轮）：-a 干脆、-b 纸片、-c 车票，只差页面里一行 CARD_VARIANT
set -e
cd "$(dirname "$0")"
FILES="g_cam g_kit fig e_fig g_furumachi g_izakaya g_stops e_snowcaps h_main"
TMP=$(mktemp --suffix=.js); for f in $FILES; do cat $f.js; done > $TMP; node --check $TMP; rm $TMP
for V in "" a b c; do
  OUT=../niigata-ichinichi-v13${V:+-$V}.html
  { cat h_head.html; [ -n "$V" ] && echo "<script>const CARD_VARIANT = '$V';</script>"; for f in $FILES; do echo "<script>"; cat $f.js; echo "</script>"; done; echo "</body>"; echo "</html>"; } > $OUT
  (cd ../../.. && python3 viz/tools/embed-font.py viz/winter/niigata-ichinichi-v13${V:+-$V}.html | tail -1)
done
