# Tasks

## 1. 准备

- [x] 1.1 在开发分支上把 `main` 拉到最新，对它打附注标签 `archive/pre-reorganize-2026-12`（指向 `828dbcf`），说明里列出主要旧路径和取回命令。实际情况：本会话的 git 代理只允许推送开发分支，推送标签被拒（HTTP 403），标签只在本地；改为在根 README 和 `docs/MIGRATION.md` 里记录提交 `828dbcf`。不改历史，这个提交会一直留在 `main` 上，可以照样从它取回
- [x] 1.2 记录基线：对 7 个现行 HTML（弥彦简 / 繁 / 英、汤泽简 / 繁 / 日、高田简 / 繁、长冈简 / 繁）和行程动画，运行 `viz/tools/inspect-animation.cjs`，把像素哈希存到 scratchpad（临时目录），供后面比对
- [x] 1.3 把生成链需要的依赖装到 scratchpad 的独立目录，版本按各脚本头部注明的固定版本：`@fontsource-variable/noto-sans-sc|tc|jp`、`@fontsource-variable/sora`、`opencc-js`、`three`、`esbuild`。用 `NODE_PATH` 指过去，确认 `node -e "require('esbuild')"` 等能成功

## 2. 通用工具与公共代码

- [x] 2.1 把 `viz/common/series.js` 移到 `common/series.js`；把 `inspect-animation.cjs`、`check.js`、`record.js`、`embed-font.py`、`make-tw.py`、`make-copy-tw.cjs` 移到 `tools/`；把 `reference/licenses/` 移到 `licenses/`。用 `git status` 确认这些都被识别为重命名
- [x] 2.2 改 `embed-font.py`：一是公共代码的定位方式，二是页面里对 `series.js` 相对路径的匹配，改成兼容 `../../common/series.js`。另外把各工具注释和用法说明里的 `viz/...` 示例路径改掉。在改后的 `tools/` 里搜索 `viz/`，结果必须为空
- [x] 2.3 改 `itinerary/niigata-city-day/build.sh`，让它调用 `tools/embed-font.py`。运行 `bash itinerary/niigata-city-day/build.sh`，生成的 HTML 的像素哈希要和 1.2 的基线一致
- [x] 2.4 更新 `docs/AI_INSPECTION.md` 里的工具路径，照文档里的命令对行程动画实际跑一遍，必须成功

## 3. 长冈花火

- [x] 3.1 把 `viz/summer/nagaoka-hanabi-a.html` 移到 `films/nagaoka-hanabi/nagaoka-hanabi.html`，繁体版移到 `nagaoka-hanabi-tw.html`，两个文件的像素哈希都和基线一致。实施时发现：原繁体版落后于简体原稿（旁白、烟花分层、公共代码都是旧的），重新生成会改变发布出去的繁体画面，所以按原样搬过去，没有重新生成，并在作品 README 的“已知问题”里写明
- [x] 3.2 按设计决定 5，对 `output/summer/nagaoka-hanabi-简体.mp4` 和 `-繁體.mp4` 做三个时刻的帧比对。一致的移到 `films/nagaoka-hanabi/release/`，不一致的删除，把比对结果记下来留给 PR 说明
- [x] 3.3 把 `output/summer/nagaoka-hanabi-文案.md` 移到 `release/`，确认它对 `data/SOURCES.md` 的引用路径仍然有效
- [x] 3.4 写 `films/nagaoka-hanabi/README.md`：现行版是什么、怎么生成语言版、要点（从 `stories/nagaoka.md` 及相关记录提炼，不引用主人原话）。照 README 里的生成命令跑一遍，必须成功

## 4. 高田夜樱

- [x] 4.1 把 `viz/spring/takada-yozakura-v2.html` 移到 `films/takada-yozakura/takada-yozakura.html`，繁体版移到 `takada-yozakura-tw.html`，像素哈希都和基线一致。这一集的繁体版由 `tools/make-copy-tw.cjs` 生成，在副本上重新生成，结果和现有简体、繁体都逐字节一致
- [x] 4.2 写 `films/takada-yozakura/README.md`，要点从 `stories/takada.md`、`reference/takada-dedup/` 的结论提炼，并注明“暂无成片”。照 README 里的命令跑一遍，必须成功

## 5. 越后汤泽雪国

- [x] 5.1 移到 `films/yuzawa-yukiguni/` 的文件：`yuzawa-yukiguni.html` 留在作品文件夹根目录，`yuzawa-ski-3d.js` 放进 `src/ski-3d.js`，`build-yuzawa-ski3d.cjs`、`make-yuzawa-ja.cjs`、`ambient-winter.py` 放进 `tools/` 并改名去掉作品前缀。然后改脚本里的路径
- [x] 5.2 依次运行三维场景打包、繁体生成（`tools/make-copy-tw.cjs`）、日文生成，重新得到 `yuzawa-yukiguni.html`、`-tw.html`、`-ja.html`。三者的像素哈希都和基线一致；简体和日文与原文件逐字节相同，繁体只有一行注释被转成了繁体
- [x] 5.3 按设计决定 5，对 `output/winter/yuzawa-yukiguni-*.mp4` 这 4 个文件做帧比对。一致的移到 `release/`，不一致的删除；`yuzawa-yukiguni-文案.md` 移到 `release/`。结果记下来留给 PR 说明
- [x] 5.4 写 `films/yuzawa-yukiguni/README.md`，要点从 `stories/yuzawa*.md`、`reference/yuzawa-*` 的结论提炼，包括三维滑雪场景是怎么嵌进来的。照 README 里的命令跑一遍，必须成功

## 6. 弥彦

- [x] 6.1 把 v38 音频构建读取的旧素材复制到 `films/yahiko/audio/sources/`，并改成不带版本号的名字。这些素材是：v25 声音评审的 `02-B-water.m4a` 和 `stems/water|ropeway.m4a`、`reference/yahiko-v25/.../02-leaves-soft.wav`、`viz/autumn/audio/yahiko-v18/stems/bird-01|02.flac`。再把 `viz/autumn/audio/yahiko-v38/` 移到 `films/yahiko/audio/`
- [x] 6.2 把 6 个弥彦专用脚本移到 `films/yahiko/tools/` 并改名去掉 `yahiko-v38`。这 6 个是 `build-yahiko-v38-audio`、`build-yahiko-v38-locales`、`check-yahiko-v38-loop`、`preview-yahiko-v38`、`record-yahiko-v38-social`、`embed-yahiko-fonts`。然后改它们的读写路径和输出名推导
- [x] 6.3 运行音频构建，生成的 `master.wav`、`effects.wav` 要和改前逐字节一致（`cmp`）。不一致就停下，查明原因
- [x] 6.4 把 `yahiko-v38.html` 移到 `films/yahiko/yahiko.html`，把页面里的许可链接改成 `audio/LICENSES.md`。运行语言版构建，重新生成 `yahiko-tw.html` 和 `yahiko-en.html`。三者的像素哈希都要和基线一致，循环检查脚本也要通过
- [x] 6.5 把 `output/autumn/yahiko-v38-social/PUBLISHING.md` 移到 `films/yahiko/release/`，并改里面的文件名。`output/autumn/review/` 下的横版和竖版成片早于 v38，删除。README 里注明“暂无与现行版一致的成片”
- [x] 6.6 写 `films/yahiko/README.md`，要点从 `stories/yahiko*.md`、`stories/yahiko-*/`，以及 `docs/YAHIKO_ITERATION.md` 里只关于弥彦的部分提炼，不引用主人原话。附上“合并了哪些记录”的清单，留给 PR 说明。照 README 里的命令跑一遍，必须成功

## 7. 行程动画与通用文档

- [x] 7.1 把 `stories/naeba-niigata-day.md` 的要点并入 `itinerary/niigata-city-day/README.md`。确认 `itinerary/README.md` 里的路径都有效
- [x] 7.2 把 `docs/YAHIKO_ITERATION.md` 改名为 `docs/ITERATION.md`，只留跨作品通用的内容，同时改掉所有引用它的地方。把 `stories/research-*.md` 移到 `docs/research/`

## 8. 删除旧文件

- [x] 8.1 在单独一个提交里删除：`viz/` 下剩余的全部内容，`stories/`、`reference/`、`output/`，`docs/migration-check.json`。（实施时发现 `data/facts.json` 写明由 `data/zh` 的原始数字算出、`docs/research/seasons.md` 也以 `data/zh/firsts.json` 为出处，删掉会断掉出处链，所以 `data/zh/`、`data/ja/` 暂不删，见 8.4。）删除前列出 `viz/`、`output/`、`stories/`、`reference/` 中还没处理的文件，逐个确认它们属于旧版本、试作或过程记录
- [x] 8.2 在当前树里搜索 `viz/`、`stories/`、`reference/`、`output/`、`-v[0-9]`、`trial-`、`sado-taraibune`、`nagaoka-hanabi-b`，排除 `docs/MIGRATION.md`、`openspec/`、`.agents/`、`.claude/` 后结果必须为空。例外：根目录 README 的新旧路径对照、各作品 README「合并来源」里列出的旧文件名（都注明可从 `828dbcf` 取回），弥彦页面里的精灵名 `type-trial-*`，`docs/research/seasons.md` 指向原数据仓库的外部链接
- [x] 8.3 确认 `data/SOURCES.md`、`data/facts.json`、`data/raw/` 还在，长冈文案对它们的引用有效
- [ ] 8.4 由主人决定 `data/zh/`、`data/ja/` 删还是留；要删，先把 `data/facts.json` 的说明和 `docs/research/seasons.md` 的出处改成指向 `828dbcf` 或原数据仓库

## 9. 入口文档

- [x] 9.1 更新根 README（简体、日文、英文）里的作品入口链接，并加一节新旧路径对照，提到取回旧版本用的标签。用脚本解析三份 README 的相对链接，所有链接都要指向存在的文件，每部现行作品的每个语言版都要被列出
- [x] 9.2 把 `CLAUDE.md` 里的参考作品路径改成 `films/nagaoka-hanabi/nagaoka-hanabi.html`，工具路径改成 `tools/inspect-animation.cjs`，只改路径，不改其他内容。确认这两个路径都存在

## 10. 整体核对

- [x] 10.1 对所有现行 HTML 运行 `tools/inspect-animation.cjs`，没有报错，像素哈希和 1.2 的基线一致；把每个 HTML 复制到空目录单独打开，都能运行。（弥彦三页仍报一条 `inspection` 错误：工具的小镇探针调用 V31 的函数签名，整理前的基线里就有同一条；26 个像素采样全部一致。）
- [x] 10.2 每条生成链（长冈繁体、高田繁体、汤泽三维和语言版、弥彦音频和语言版、行程动画 build.sh）从干净的工作区各跑一遍，`git status` 显示没有任何变化。实际结果：高田、汤泽三条、弥彦语言版无变化；行程动画原来每次重跑字体字节都不同（fontTools 把当前时间写进字体），给 `tools/embed-font.py` 加 `recalcTimestamp=False` 后重跑结果逐字节相同，重建一次后提交；弥彦 `mix.json` 只在 `effectsRmsDb` 第 11 位小数上不同（浮点误差），保留原文件；长冈繁体用 `make-tw.py` 重生成会变（繁体版落后于简体，见 3.1），保留原文件，等主人决定
- [x] 10.3 运行 `openspec validate reorganize-by-film --strict`，必须通过

## Workflow follow-up

- 推送分支，开 PR。说明里写清楚：新旧路径对照、成片比对结果、每部作品合并了哪些记录、生成链运行结果。主人看过再合并。
- 合并后删除本地分支和工作文件夹，然后归档这个改动（`openspec archive`）。
