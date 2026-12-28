#!/bin/bash
# 拼出单个 html。用法见 ../tools/build.sh 开头
FILES="cam.js kit.js fig.js fig_more.js furumachi.js izakaya.js stops.js snowcaps.js trip.js main.js"      # 早先的写法，没有分镜和时刻表，顺序全写在这：零件在前，行程数据在 main 前面
. "$(dirname "$0")/../tools/build.sh"
