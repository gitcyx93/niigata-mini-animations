# Design

## Context

动机见 proposal.md，要遵守的规则见 `specs/repository-layout/spec.md`。设计受到以下现状约束：

- 现行 HTML 都是单文件自包含（字体、系列公共代码、Three.js 场景都已嵌入），搬家不影响播放。唯一的外部相对链接是弥彦三个语言版里的 `audio/yahiko-v38/LICENSES.md`。
- 生成链会读写死的仓库路径：
  - `embed-font.py` 用 `Path(__file__).parent.parent / 'common' / 'series.js'` 定位公共代码，并把页面里的 `<script src="../common/series.js">` 替换成嵌入块。
  - `build-yahiko-v38-audio.cjs` 读取 `output/autumn/yahiko-v25-sound-review/02-B-water.m4a`、`.../stems/water.m4a`、`.../stems/ropeway.m4a`、`reference/yahiko-v25/sound-candidates-v1/edited-v1/02-leaves-soft.wav`、`viz/autumn/audio/yahiko-v18/stems/bird-0{1,2}.flac`，以及 `viz/autumn/audio/yahiko-v38/` 下的源音。
  - `build-yuzawa-ski3d.cjs` 把 `viz/winter/yuzawa-ski-3d.js` 打包进 `yuzawa-yukiguni.html` 的 `YUZAWA-SKI3D` 标记块。
  - `make-yuzawa-ja.cjs`、`build-yahiko-v38-locales.cjs`、`make-tw.py` 由简体原稿生成语言版，输出文件名由输入名推导。
  - `itinerary/niigata-city-day/build.sh` 调 `viz/tools/embed-font.py`。
- 成片情况（按 git 最后修改日期）：
  - 弥彦：`output/autumn/review/yahiko-横版/竖版.mp4` 早于 v38，不是现行版；v38 的 mp4 从未提交，只有 `PUBLISHING.md`。
  - 汤泽：4 个 mp4 是 10-29 导出的，但现行 HTML 在 10-30 又改过（温泉镜头推近），很可能已经落后。
  - 长冈：2 个 mp4 与 A 版 HTML 最后修改同日，需要核对。
  - 高田：没有成片。
- `CLAUDE.md` 规定：大改动走分支和 PR；主人原话不得复制进本仓库。旧记录里可能有主人原话，合并成要点时要过滤掉。

## Goals / Non-Goals

**Goals:**
- 搬家后每部现行作品都能照旧打开、播放，生成链能照旧重跑。
- 删除后需要找回旧版本时，有明确的标签可查。

**Non-Goals:**
- 不修改任何现行作品的画面、文案、时间轴、声音。
- 不重新导出缺失的成片，只做核对和删除；要不要补导出由主人另定。
- 不改写 git 历史，不处理 `.git` 体积。
- 不重构生成脚本内部逻辑，只改路径和文件名推导。
- 不动 `.agents/`、`.claude/`、`openspec/` 和迁移时的 `archive/source/*` 标签。

## Decisions

### 1. 影片进 `films/`，行程动画留在 `itinerary/`
`itinerary/niigata-city-day/` 已经是按作品组织，并且有自己的格式说明 `itinerary/README.md`。根 README 也把“HTML 动画”和“行程动画”分成两类。
- 备选：全部放进 `films/`。这样会多搬一个已经整齐的文件夹，还得改一份格式说明，换不来任何好处。

### 2. 作品文件夹的内部结构
```
films/<作品>/
  <作品>.html          简体原稿（语言版都从它生成）
  <作品>-tw.html       繁体（台湾）
  <作品>-en.html / -ja.html
  README.md            现行版说明、怎么重新生成、要点
  src/                 需要打包进 HTML 的源码（如汤泽的 ski-3d.js）
  tools/               只服务本片的脚本
  audio/               本片音频；audio/sources/ 放构建要读的原始素材
  release/             与现行版一致的成片、发布文案
```
没有对应内容的子文件夹不建。文件名用作品名而不是 `index.html`，因为单独转发一个文件给别人时，文件名本身要说明它是什么。
- 备选：保留季节层级 `films/autumn/yahiko/`。季节只是作品的一个属性；多一层目录不帮助查找。

### 3. 弥彦音频的旧素材先迁再删
把 v38 音频构建读取的旧文件复制到 `films/yahiko/audio/sources/`，并改成不带版本号的名字（例如 `water-bed.m4a`、`water-stem.m4a`、`ropeway-stem.m4a`、`leaves-soft.wav`、`bird-01.flac`、`bird-02.flac`），同时改脚本里的路径。改完后重跑构建，生成的 `master.wav`、`effects.wav` 与改前逐字节一致，才删除旧目录。
- 备选：保留 `output/autumn/yahiko-v25-sound-review/` 原样不动。这会和“试作不留在当前树”冲突，而且这个目录里还有 4 个 36 MB 的评审 mp4。

### 4. 去版本号的重命名同时改文件内的自引用
现行 HTML 里有一处外部链接（`audio/yahiko-v38/LICENSES.md`）；生成脚本也会从文件名推导输出名（`src.replace(/\.html$/,'-ja.html')`、`viz/autumn/yahiko-v38-` 前缀）。重命名后逐个检查这些推导是否仍然得出新名字。语言版统一由脚本重新生成，不手改。
- 风险控制：重新生成的语言版应该只在路径字符串上与旧文件不同。用 `git diff --stat` 和 `inspect-animation.cjs` 的像素哈希核对，画面必须一致。

### 5. 成片用像素比对决定去留
用 `tools/record.js` 已有的帧渲染方式，在 3 个时刻（开头、中段、结尾前 1 秒）从现行 HTML 取帧，再用 ffmpeg 从 mp4 取同一时刻的帧，比较缩小后的差异。明显不一致的删除，并在作品 README 注明“暂无与现行版一致的成片”。比对结果写进 PR 说明。
- 备选：直接按日期判断。日期只能说明有可能落后，不能证明；汤泽那次修改可能只动了某一段镜头。

### 6. 删除前打标签
在删除提交之前，给当时的 `main` 打一个附注标签 `archive/pre-reorganize-2026-12`，标签说明里列出主要的旧路径，以及“旧版本从这里取回”的命令。和迁移时的 `archive/source/*` 做法一致。
- 备选：每部作品各打一个标签。旧文件都在同一个提交里，一个标签就够了，多打只会让标签列表更长。

### 7. 记录合并的写法
每部作品 README 的“要点”分四块：现行版的关键决定、试过但放弃的方向（附原因）、已知问题、生成和检查方法。来源是 `stories/<作品>*.md`、`docs/YAHIKO_ITERATION.md` 里只关于弥彦的部分、`reference/` 中有结论的 json。规则：
- 只写结论和原因，不引用主人原话，不写“第几轮做了什么”。
- 跨作品的通用经验保留在 `docs/YAHIKO_ITERATION.md`，并改名为 `docs/ITERATION.md`，删去只关于弥彦的内容。
- 调研文档 `stories/research-*.md` 原样移到 `docs/research/`。它们不是逐轮记录。
- `stories/naeba-niigata-day.md` 的要点并入 `itinerary/niigata-city-day/README.md`。
- 与作品无关的过程记录（`branch-cleanup-2026-10-30.md`、`codex-review-2026-10-23/`）直接删除，不合并。

### 8. 通用工具的判定
只有被两部及以上作品使用、或者对任意页面都适用的工具才进 `tools/`：`inspect-animation.cjs`、`check.js`、`record.js`、`embed-font.py`、`make-tw.py`、`make-copy-tw.cjs`。其余按作品分：
- 弥彦：`build-yahiko-v38-audio.cjs`、`build-yahiko-v38-locales.cjs`、`check-yahiko-v38-loop.cjs`、`preview-yahiko-v38.cjs`、`record-yahiko-v38-social.cjs`、`embed-yahiko-fonts.cjs` → `films/yahiko/tools/`，去掉文件名里的 `yahiko-v38`。
- 汤泽：`build-yuzawa-ski3d.cjs`、`make-yuzawa-ja.cjs`、`ambient-winter.py` → `films/yuzawa-yukiguni/tools/`。
- 只服务旧版本的脚本全部删除。针对某一轮的检查也删除，包括 `check-takada-dedup.cjs`、`check-yuzawa-ski3d|sns|visual.cjs`、`check-copy-pages.cjs`：它们断言“与某个固定旧提交相比文字、样式、时间不变”，后续几轮修改之后，在现行文件上已经全部失败（用仓库原版脚本、原路径验证过）。通用检查由 `inspect-animation.cjs` 和 `check.js` 覆盖。
- 实施记录：曾一度改为保留这 4 个检查，依据是它们“运行通过”。后来查明那是假阳性：脚本默认的浏览器路径 `/usr/bin/chromium` 不存在时，它们不报错、直接以退出码 0 结束。换成可用的浏览器后，4 个都失败，所以回到原决定。

### 9. 数据目录
`data/zh/`、`data/ja/` 是统计看板的图表数据，当前树里没有任何作品或脚本读取，原仓库 `niigata-data-archive` 里还有一份，所以删除。`data/SOURCES.md`、`data/facts.json`、`data/raw/` 是文案的事实出处（长冈文案引用了 `SOURCES.md`），保留不动。

实施时的修正：「没有任何地方读取」只对代码成立。`data/facts.json` 的说明写着它由 `data/zh` 的原始数字算出，`docs/research/seasons.md` 有一条事实以 `data/zh/firsts.json` 为出处。删掉会让这两处的出处指向不存在的文件，所以这次没删，留给主人决定（任务 8.4）。

### 10. 许可文件
`reference/licenses/`（Noto Sans SC 的 OFL、three.js 的 MIT）移到根目录 `licenses/`。它们管的是嵌入在多部作品里的字体和库，不属于任何一部。

## Risks / Trade-offs

- [外部链接失效：别处引用的 GitHub 旧路径会 404] → 在根 README 和 PR 说明里写出新旧路径对照；旧文件仍可从标签打开。
- [遗漏某个写死的路径，生成链在以后某次才报错] → 搬完后在当前树里搜索 `viz/`、`stories/`、`reference/`、`output/`、`-v[0-9]`，结果必须为空（标签说明和 `docs/MIGRATION.md` 除外）；每条生成链都实际跑一遍。
- [合并要点时丢失有用的结论] → 原文件都在标签里；PR 里给每部作品列出“合并了哪些记录”，方便主人抽查。
- [重新生成的语言版和旧文件有差异] → 用像素哈希比对，不一致就停下，查明原因再继续。
- [保留的成片其实已经落后] → 按决定 5 做像素比对，有不一致就删。
- [删除量大，审阅困难] → 搬家（重命名）和删除分成不同提交，搬家提交里 git 能识别出重命名。

## Migration Plan

1. 在开发分支上打标签 `archive/pre-reorganize-2026-12`（指向当前 `main`），推送标签。
2. 搬家提交：建立新结构，移动现行文件与通用工具，改路径，重新生成语言版和音频，做核对。
3. 删除提交：删除旧版本、试作、过时脚本、`reference/`、`stories/`、旧成片、`data/zh|ja`。
4. 文档提交：作品 README 要点、根 README 三语、`CLAUDE.md` 路径、`docs/` 更新。
5. 开 PR，附新旧路径对照、成片比对结果、生成链运行结果，主人看过再合并。

回滚：合并前直接关掉 PR；合并后用 `git revert` 撤销这几个提交，或者从标签取回单个文件。
