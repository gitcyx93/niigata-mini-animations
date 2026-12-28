# 各片的 build.sh 引用这一份，自己只写 PARTS。在片子的文件夹里跑：
#   bash build.sh                  正式版：嵌字体，写成 文件夹名.html，查缺字，重出 moments.json。要 pip install fonttools brotli，不用浏览器
#   bash build.sh dev 路径         预览版，不嵌字体
#   bash build.sh clip 起-止 路径  只放这几秒的正式版，放完暗一下从头来；只写「止」就从头放起。不动正式版
#   bash build.sh files            只列出拼接顺序
set -e -o pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"; TOOLS="$HERE/../tools"; VIZ="$HERE/../../viz"; MODE="${1:-}"
case "$MODE" in '') OUT="$HERE/$(basename "$HERE").html";; dev) OUT="$2";; clip) OUT="$3";; files) OUT=-;; *) OUT=;; esac
[ -n "$OUT" ] || { sed -n 2,5p "$TOOLS/build.sh"; exit 1; }; case "$OUT" in /*) ;; *) OUT="$PWD/$OUT";; esac
cd "$HERE/src"
# 动作时刻表的页面部分大家用同一份；src/ 里有自己的 moments.js 就用自己的
[ -n "${FILES:-}" ] || FILES="core.js $PARTS $(ls links/*.js 2>/dev/null || true) plan.js link.js trip.js type.js $(ls scenes/*.js) $(ls moments.js 2>/dev/null || echo ../../tools/moments.js) $(ls font-extra.js 2>/dev/null || true) main.js"
if [ "$MODE" = files ]; then printf '%s\n' $FILES; exit; fi
if [ "$MODE" != dev ]; then python3 -c 'import fontTools, brotli' 2>/dev/null || { echo "正式版要嵌字体，先装：python3 -m pip install fonttools brotli。原来的 html 没动"; exit 1; }; fi
for f in $FILES; do node --check "$f"; done
DIR="$(mktemp -d)"; trap 'rm -rf "$DIR"' EXIT; TMP="$DIR/page.html"      # 先在别处拼好再放回去，中途出错不会弄坏原来的正式版
{ cat head.html; for f in $FILES; do echo "<script>"; cat "$f"; echo "</script>"; done; echo "</body>"; echo "</html>"; } > "$TMP"
if [ "$MODE" = dev ]; then python3 - "$TMP" "$VIZ/common/series.js" <<'P'
import sys; p, s = sys.argv[1:]; h = open(p, encoding='utf-8').read(); h = h.replace('<script src="../common/series.js"></script>', '<script>\n' + open(s, encoding='utf-8').read() + '\n</script>'); open(p, 'w', encoding='utf-8').write(h)
P
else python3 "$VIZ/tools/embed-font.py" "$TMP" | sed 's/^.*page.html: //'; fi
if [ "$MODE" = clip ]; then python3 - "$TMP" "$2" <<'P'
import sys; p, r = sys.argv[1:]; a, _, z = r.rpartition('-'); a = float(a or 0); h = open(p, encoding='utf-8').read(); end = '\nboot(render);\n'
if h.count(end) != 1: sys.exit('main.js 结尾要有单独一行 boot(render);')
h = h.replace('<script>', f'<script>window.CLIP = {float(z) - a:g};</script>\n<script>', 1).replace(end, f'\n{{ const whole = frame; frame = t => whole(t + {a:g}); }}      // 片段：从第 {a:g} 秒放起{end}'); open(p, 'w', encoding='utf-8').write(h)
P
fi
cat "$TMP" > "$OUT"
if [ -z "$MODE" ]; then python3 "$TOOLS/font-gaps.py" "$OUT"; case "$FILES" in *moments.js*) cd "$HERE"; node "$TOOLS/moments.cjs" "$OUT";; esac; fi
