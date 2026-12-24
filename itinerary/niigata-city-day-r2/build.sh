#!/bin/bash
# 拼出单个 html。用法：bash build.sh          正式版，嵌字体，写到本文件夹
#                     bash build.sh dev 路径  预览版，不嵌字体，写到指定路径（分镜 agent 用这个）
set -e; CLIP="$(realpath -m "${3:-.}")"
HERE="$(cd "$(dirname "$0")" && pwd)"; ROOT="$HERE/../.."; cd "$HERE/src"
FILES="core.js world.js people.js $(ls links/*.js 2>/dev/null) plan.js link.js trip.js type.js $(ls scenes/*.js) main.js"
for f in $FILES; do node --check "$f"; done
OUT="$HERE/niigata-city-day-r2.html"; if [ "$1" = dev ]; then OUT="$2"; fi
{ cat head.html; for f in $FILES; do echo "<script>"; cat "$f"; echo "</script>"; done; echo "</body>"; echo "</html>"; } > "$OUT.tmp"
if [ "$1" = dev ]; then
  python3 - "$OUT.tmp" "$ROOT/viz/common/series.js" <<'P'
import sys; p, s = sys.argv[1:]; h = open(p).read(); h = h.replace('<script src="../common/series.js"></script>', '<script>\n' + open(s).read() + '\n</script>'); open(p, 'w').write(h)
P
  mv "$OUT.tmp" "$OUT"
else mv "$OUT.tmp" "$OUT"; cd "$ROOT" && python3 viz/tools/embed-font.py itinerary/niigata-city-day-r2/niigata-city-day-r2.html | tail -1; fi
# bash build.sh clip 秒数 路径    先拼正式版，再另存一份只放开头这么多秒的
if [ "$1" = clip ]; then sed "0,/<script>/s//<script>window.CLIP = $2;<\/script>\n<script>/" "$HERE/niigata-city-day-r2.html" > "$CLIP"; fi
