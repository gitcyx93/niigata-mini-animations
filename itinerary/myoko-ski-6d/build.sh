#!/bin/bash
# 拼出单个 html。用法：bash build.sh          正式版，嵌字体，写到本文件夹；顺手重出 moments.json
#                     bash build.sh dev 路径  预览版，不嵌字体，写到指定路径
set -e; [ "$1" = clip ] && CLIP="$(realpath -m "$3")"
HERE="$(cd "$(dirname "$0")" && pwd)"; ROOT="$HERE/../.."; cd "$HERE/src"
PARTS="palette.js view.js snow.js people.js heroine.js slope.js"      # 几镜共用的零件（人物、布景……）写在 src/ 里，文件名按先后列在这
FILES="core.js $PARTS $(ls links/*.js 2>/dev/null || true) plan.js link.js trip.js type.js $(ls scenes/*.js) moments.js $(ls font-extra.js 2>/dev/null || true) main.js"
for f in $FILES; do node --check "$f"; done
OUT="$HERE/$(basename "$HERE").html"; if [ "$1" = dev ]; then OUT="$2"; elif [ "$1" = clip ]; then OUT="$CLIP"; fi
{ cat head.html; for f in $FILES; do echo "<script>"; cat "$f"; echo "</script>"; done; echo "</body>"; echo "</html>"; } > "$OUT.tmp"
if [ "$1" = dev ]; then
  python3 - "$OUT.tmp" "$ROOT/viz/common/series.js" <<'P'
import sys; p, s = sys.argv[1:]; h = open(p).read(); h = h.replace('<script src="../common/series.js"></script>', '<script>\n' + open(s).read() + '\n</script>'); open(p, 'w').write(h)
P
  mv "$OUT.tmp" "$OUT"
else mv "$OUT.tmp" "$OUT"; cd "$ROOT" && python3 viz/tools/embed-font.py "$(realpath --relative-to="$ROOT" "$OUT")" | tail -1; fi
# bash build.sh clip 止 路径 或 clip 起-止 路径    只放这几秒的一份，放完暗一下从头来。直接写到那个路径，不动正式版
if [ "$1" = clip ]; then A=0; Z="$2"; case "$2" in *-*) A="${2%-*}"; Z="${2#*-}";; esac
  sed -i "0,/<script>/s//<script>window.CLIP = $Z - $A;<\/script>\n<script>/; s/^boot(render);\$/{ const whole = frame; frame = t => whole(t + $A); }      \/\/ 片段：从第 $A 秒放起\nboot(render);/" "$OUT"; fi
# 正式版出完，查内嵌字体缺不缺字，动作时刻表跟着重出
if [ -z "$1" ]; then python3 "$HERE/tools/font-gaps.py" "$OUT"; node "$HERE/tools/moments.cjs" "$OUT"; cp "$OUT" "${FULL:-/dev/null}"; node "$HERE/tools/slim.cjs" "$OUT"; fi
