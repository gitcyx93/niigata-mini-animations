# Proposal

## Why

仓库按文件类型分目录（`viz/`、`viz/tools/`、`stories/`、`reference/`、`output/`），一部作品的现行版、构建脚本、音频、记录和成片散在五六处；每改一轮就复制出一套 `-vN` 的 HTML、脚本、记录和对照图。647 个受管文件里，现行作品只有 4 部影片加 1 个行程动画，其余大多是旧版本和试作，哪部是现行版只有根 README 知道。主人已在 2026-11-07 撤销了“全量保留旧文件”的要求（见 `docs/MIGRATION.md`），现在可以收拾。

## What Changes

- 新建 `films/<作品>/`，每部影片一个文件夹，放该片现行 HTML 与各语言版、只服务该片的构建/检查/录制脚本、该片需要的源码与音频素材、成片与发布文案、一份 README。
  - `films/yahiko/`（弥彦，现行 v38，简 / 繁 / 英）
  - `films/yuzawa-yukiguni/`（越后汤泽雪国，简 / 繁 / 日，含三维滑雪场景源码 `yuzawa-ski-3d.js`）
  - `films/takada-yozakura/`（高田夜樱，现行 v2，简 / 繁）
  - `films/nagaoka-hanabi/`（长冈花火，现行 A 版，简 / 繁）
- `itinerary/niigata-city-day/` 已是按作品组织，位置不动，只改它引用的工具路径。
- 通用工具移到根目录 `tools/`（`inspect-animation.cjs`、`check.js`、`record.js`、`embed-font.py`、`make-tw.py`、`make-copy-tw.cjs`），系列公共代码移到 `common/series.js`。
- **BREAKING** 现行文件去掉版本号：例如 `viz/autumn/yahiko-v38-tw.html` → `films/yahiko/yahiko-tw.html`。旧路径的外部链接会失效。
- 删除所有旧版本与试作：弥彦 v2–v37 及各变体、新潟一日 v1–v12（已演进为行程动画）、冬季 `trial-*` 与其源码、`nagaoka-hanabi-b`、`sado-taraibune`、`yahiko-momiji`、`yahiko-autumn-night`、`yahiko-shrine-reset`、`takada-yozakura`（v1）等；以及只服务这些版本的脚本、音频、`reference/` 对照材料。
- `stories/` 的每轮记录合并为各作品 README 里的“要点”，原文件删除；调研类文档（`research-*.md`）移到 `docs/research/`。
- 导出视频只保留与现行 HTML 一致的成片；与现行版对不上的一律删除。旧版本导出的 mp4 全部删除。
- 现行版构建仍需要的旧素材（弥彦 v38 音频构建读取的 v25 声音评审分轨、v18 鸟鸣分轨、v25 落叶候选音）先移入该片 `audio/sources/`，并改脚本路径，再删其余旧文件。
- 删除没有任何作品使用的统计看板数据 `data/zh/`、`data/ja/` 与迁移时的一次性检查 `docs/migration-check.json`；保留文案引用的 `data/SOURCES.md`、`data/facts.json`、`data/raw/`。
- 同步更新根 README（中 / 日 / 英）、`CLAUDE.md` 里的参考作品路径、`docs/AI_INSPECTION.md` 等文档中的路径。
- 不改写 git 历史；删除前给旧状态打标签，旧版本可从标签取回。

## Capabilities

### New Capabilities
- `repository-layout`：仓库如何组织作品与工具——每部作品一个文件夹、现行版唯一且不带版本号、通用与专用工具的边界、作品记录的形式、成片的保留规则、入口 README 的完整性。

### Modified Capabilities
（无，`openspec/specs/` 目前为空。）

## Impact

- 文件：`viz/`、`stories/`、`reference/`、`output/` 整体迁移或删除；新增 `films/`、`tools/`、`common/`、`docs/research/`。
- 脚本：所有保留脚本里写死的仓库路径（`viz/...`、`../common/series.js`、`output/...`、`reference/...`）需要改；`itinerary/niigata-city-day/build.sh` 调用的 `viz/tools/embed-font.py` 路径需要改。
- 现行 HTML 都是单文件自包含，搬家不影响播放；唯一的外部相对链接是弥彦页面里的 `audio/yahiko-v38/LICENSES.md`，需随音频一起改。
- 文档：根 README 三种语言、`CLAUDE.md`、`docs/AI_INSPECTION.md`、`docs/YAHIKO_ITERATION.md`、`itinerary/README.md`、`output/README.txt`、`reference/README.txt`。
- 仓库体积：当前树会明显变小，但 `.git`（约 678 MB）不变，克隆大小不变。
- 外部链接：指向旧路径的 GitHub 文件链接会 404。
- 流程：跨多处、带删除，按 `CLAUDE.md` 走分支和 PR，主人看过再合。
