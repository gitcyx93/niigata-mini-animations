#!/bin/bash
# 拼出单个 html。bash build.sh：正式版，嵌字体。bash build.sh dev 路径：预览版，不嵌字体
set -e; HERE="$(cd "$(dirname "$0")" && pwd)"; ROOT="$HERE/../.."; cd "$HERE/src"
FILES="plan.js base.js water.js mat.js type.js kit.js scenes/lake.js scenes/field.js scenes/feed.js scenes/tsukioka.js main.js"
TMP="$(mktemp -d)"
# 人物、雪杉来自「新潟市一日漫游」重做版，整包收在一个函数里，只露出 KIT，免得和这里的同名函数打架
{ echo 'const KIT = (() => {'; cat lib/core.js lib/world.js lib/people.js; echo 'return {person, personHand, cedarK, snowK, bareK, night: k => { KN = k; }}; })();'; echo 'const {person, personHand} = KIT;'; echo 'const SCN = [], shot = (i, o) => { SCN[i] = o; };'; } > "$TMP/kit.js"
OUT="$HERE/niigata-fuyu.html"; [ "$1" = dev ] && OUT="$2"
{ cat head.html; for f in $FILES; do p="$f"; [ "$f" = kit.js ] && p="$TMP/kit.js"; node --check "$p" >&2; echo "<script>"; cat "$p"; echo "</script>"; done; echo "</body></html>"; } > "$TMP/o.html"
if [ "$1" = dev ]; then python3 - "$TMP/o.html" "$ROOT/viz/common/series.js" <<'P'
import sys; p, s = sys.argv[1:]; h = open(p).read().replace('<script src="../common/series.js"></script>', '<script>\n' + open(s).read() + '\n</script>'); open(p, 'w').write(h)
P
  cp "$TMP/o.html" "$OUT"; else cp "$TMP/o.html" "$OUT"; cd "$ROOT"; python3 viz/tools/embed-font.py films/niigata-fuyu/niigata-fuyu.html | tail -1; fi
rm -rf "$TMP"
