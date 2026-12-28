#!/bin/bash
# 拼出单个 html。用法见 ../tools/build.sh 开头
PARTS="palette.js view.js snow.js people.js heroine.js slope.js"      # 几镜共用的零件（人物、布景……）写在 src/ 里，文件名按先后列在这
. "$(dirname "$0")/../tools/build.sh"
# 正式版出完再精简。想留一份没精简的：FULL=路径 bash build.sh
if [ -z "$1" ]; then cp "$OUT" "${FULL:-/dev/null}"; node "$HERE/tools/slim.cjs" "$OUT"; fi
