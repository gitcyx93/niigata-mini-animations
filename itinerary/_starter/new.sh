#!/bin/bash
# 开一部新的：bash itinerary/_starter/new.sh 文件夹名（英文小写和短横线）
set -e; HERE="$(cd "$(dirname "$0")" && pwd)"; [[ "$1" =~ ^[a-z0-9][a-z0-9-]*$ ]] || { echo "给一个文件夹名，只用小写英文、数字、短横线"; exit 1; }
TO="$HERE/../$1"; [ -e "$TO" ] && { echo "itinerary/$1 已经有了"; exit 1; }
mkdir "$TO"; cp -r "$HERE/src" "$HERE/tools" "$HERE/build.sh" "$TO/"
cat > "$TO/SCRIPT.md" <<'S'
# 剧本

先写完这一页，再看 `itinerary/EXAMPLE.md`。

## 这条行程

- 最想卖什么（只写一样）：
- 谁带着看：
- 什么颜色，一天里怎么变：
- 从哪里、哪一刻开场：
- 看完最该记住的一个画面：

## 一站一站

| 几点、在哪、做什么 | 画面 | 视觉焦点 | 主色 | 怎么到下一站 |
|---|---|---|---|---|
S
echo "好了：itinerary/$1。先写 SCRIPT.md"
