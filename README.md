# 新潟微缩动画

**语言:** **简体中文** · [日本語](README.ja.md) · [English](README.en.md)

## HTML 动画

这些是可以单独在浏览器中打开的 HTML 动画。每个文件都能单独播放（弥彦的声音另外读取同一文件夹的 `audio/`）。下表只列已有版本；未列的语言还没有对应动画。

本目录只供读者查阅，不是代理指令。

| 作品 | 可用语言 |
| --- | --- |
| 弥彦 | [简体中文](films/yahiko/yahiko.html) · [繁體中文](films/yahiko/yahiko-tw.html) · [English](films/yahiko/yahiko-en.html) |
| 越后汤泽雪国 | [简体中文](films/yuzawa-yukiguni/yuzawa-yukiguni.html) · [繁體中文](films/yuzawa-yukiguni/yuzawa-yukiguni-tw.html) · [日本語](films/yuzawa-yukiguni/yuzawa-yukiguni-ja.html) |
| 高田夜樱 | [简体中文](films/takada-yozakura/takada-yozakura.html) · [繁體中文](films/takada-yozakura/takada-yozakura-tw.html) |
| 长冈烟花 | [简体中文](films/nagaoka-hanabi/nagaoka-hanabi.html) · [繁體中文](films/nagaoka-hanabi/nagaoka-hanabi-tw.html) |

## 行程动画

介绍可以报名的一日游：一站一张车票，写几点、在哪、做什么。说明见 [itinerary/](itinerary/README.md)。

| 作品 | 可用语言 |
| --- | --- |
| 新潟市一日漫游（苗场出发） | [简体中文](itinerary/niigata-city-day/niigata-city-day.html) |

## 目录

- `films/<作品>/`：一部影片一个文件夹，放现行版 HTML、各语言版、这部片子的脚本、素材、成片和说明（`README.md`）。
- `itinerary/<作品>/`：行程动画，结构相同，另有 `src/` 源码和 `build.sh`。
- `tools/`：几部作品共用的工具（检查、录制、嵌字体、生成繁体版）；`common/series.js`：系列公共代码。
- `data/`：文案用到的事实与出处；`docs/`：工作方法和调研；`licenses/`：嵌入字体和库的许可。

## 旧版本

2026-12 按作品整理时，旧版本、试作、逐轮记录和旧成片从当前文件中删除，没有改写历史。它们都还在整理前的提交 `828dbcf` 里：

```sh
git show 828dbcf:viz/autumn/yahiko-v25.html > yahiko-v25.html   # 取回一个文件
git checkout 828dbcf -- stories/                                # 取回一个目录
```

主要的旧路径：现行作品原来在 `viz/<季节>/`（如 `viz/autumn/yahiko-v38.html` → `films/yahiko/yahiko.html`）；工具在 `viz/tools/`；逐轮记录在 `stories/`；对照材料在 `reference/`；成片在 `output/`。
