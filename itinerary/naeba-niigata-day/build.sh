#!/bin/bash
# 拼出 naeba-niigata-day.html，再嵌入系列公共代码和用到的字。改了 src/ 里任何文件都重新跑一次：bash build.sh
set -e
cd "$(dirname "$0")/src"
# 顺序有关系：画面的零件在前，行程数据（trip）在 main 前面
FILES="cam kit fig fig_more furumachi izakaya stops snowcaps trip main"
TMP=$(mktemp --suffix=.js); for f in $FILES; do cat $f.js; done > $TMP; node --check $TMP; rm $TMP
OUT=../naeba-niigata-day.html
{ cat head.html; for f in $FILES; do echo "<script>"; cat $f.js; echo "</script>"; done; echo "</body>"; echo "</html>"; } > $OUT
cd ../../.. && python3 viz/tools/embed-font.py itinerary/naeba-niigata-day/naeba-niigata-day.html | tail -1
