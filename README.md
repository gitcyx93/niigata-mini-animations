# 新潟小动画（Niigata Mini Animations）

给 SNS 用的新潟旅行短片，每条 20–30 秒，竖屏 1080×1920。每一集是一个可以直接双击打开的 HTML 文件：画面用 Canvas 实时画出来，字体和代码都嵌在文件里，不依赖网络和别的文件。

## 四季的作品

| 季节 | 题材 | 当前版本 | 时长 | 状态 |
|---|---|---|---|---|
| 春 | 高田夜樱（上越市高田城址公园） | `viz/spring/takada-yozakura-v14.html` | 27.4 秒 | 简体，迭代中；没有繁体版、没有视频、没有声音 |
| 夏 | 长冈花火 | `viz/summer/nagaoka-hanabi-a.html`（繁体 `-a-tw.html`） | 20 秒 | 定稿，视频在 `output/summer/`；没有环境音版 |
| 秋 | 弥彦（神社、缆车、红叶谷、温泉街） | `viz/autumn/yahiko-v38.html`（繁体 `-tw`、英文 `-en`） | 27.8 秒 | 定稿，有声；发布说明和音效署名在 `output/autumn/yahiko-v38-social/` |
| 冬 | 越后汤泽（滑雪、温泉） | `viz/winter/yuzawa-yukiguni.html`（繁体 `-tw`、日文 `-ja`） | 20 秒 | 定稿，视频（无声 / 环境音）在 `output/winter/` |

长冈花火 A 是全系列排版和标题的参考作品。

`viz/` 里其余的文件是历史版本和试作：弥彦 v2–v37、高田 v2–v13、`nagaoka-hanabi-b.html`、`sado-taraibune.html`。它们不是入口，也没有人保证它们还符合现在的规则。

## 怎么看

- 直接用浏览器打开 HTML 就会循环播放。
- 弥彦 v38 需要点一下「有声播放」才有声音。
- 网址后面可以加参数：

| 参数 | 作用 | 哪些页面 |
|---|---|---|
| `?record=1` | 不自动播放，等脚本调用 `render(t)`；检查和导出视频都用它 | 全部 |
| `?numbers=0` | 关掉画面上的钟和大数字 | 高田 v3 以后 |
| `?title=xing` | 片名换成龙藏体，用来对比 | 高田 v4 以后 |

## 目录

| 目录 | 放什么 |
|---|---|
| `viz/<季节>/` | 每一集的 HTML。弥彦的声音和分场景脚本也在 `viz/autumn/` |
| `viz/common/series.js` | 全系列共用的文字、标题、旁白和播放接口。构建时嵌进每个页面 |
| `viz/spring/takada-src/` | 高田 v3 以后的场景源码和构建脚本 |
| `viz/tools/` | 检查、构建、嵌字体、转繁体、录视频的脚本 |
| `stories/` | 每一集的制作记录：结构、每一版改了什么、试过没用的做法；还有选题和文案的调研 |
| `docs/` | 工具说明和流程经验 |
| `data/` | 新潟县的统计数据和出处（`SOURCES.md` 写了每个数字的口径和没核实的地方） |
| `output/` | 可以直接发布的成品：视频、发布文案、音效署名 |
| `reference/` | 制作时的对照材料、关键帧、历史检查结果、字体和库的授权 |

## 每一集的技术约定

1. 页面里有一个 `canvas#c`（1080×1920）和一个 `render(t)` 函数，`t` 是秒。
2. `render(t)` 是确定性的：同一个 `t` 永远画出同一帧，和之前画过哪一帧无关。逐帧录视频和自动检查都靠这一条。
3. 页面定义 `T`（一圈多少秒），最后调用 `boot(render)`。
4. 画面上的中文只嵌入用到的字。改了文案里的字，要确认新字在嵌入的字体里，否则会落到系统字体上。

## 改完以后怎么检查

需要 Node.js 22 以上和 Playwright（带 Chromium）。命令都在仓库根目录运行。

```bash
node viz/tools/inspect-animation.cjs viz/spring/takada-yozakura-v14.html --out /tmp/inspect.json
```

采样若干时刻，检查报错、字体加载、同一时刻两次渲染是否逐像素相同。说明在 `docs/AI_INSPECTION.md`。

```bash
node viz/tools/check.js viz/winter/yuzawa-yukiguni.html --strip /tmp/strip.png --at 3.3,8.7
```

输出全片缩略图和指定时刻的截图，用来看节奏、构图和文字；同时检查单独打开能否运行、首尾接缝是否平滑。

这两个工具只能证明「没报错、可重复」。画面好不好、字读不读得清、节奏对不对，要看截图和实际播放。

## 做新版本

**高田（v3 以后）**：改 `viz/spring/takada-src/` 里的片段，然后构建。出新版本前先改 `build.py` 里 `<title>` 的版号。

```bash
python3 viz/spring/takada-src/build.py viz/spring/takada-yozakura-v2.html viz/spring/takada-yozakura-v15.html viz/spring/takada-src
```

页头（字体和公共代码）取自 v2 的页面，所以 v2 不能删。

**其他集**：直接改 HTML 里最后一个 `<script>`，或者用 `viz/tools/` 里对应的 `build-*` 脚本。弥彦 v38 的声音、繁体和英文版各有自己的构建脚本，用法写在 `stories/yahiko-v38.md`。

**导出视频**：`viz/tools/record.js <页面> <输出.mp4>` 逐帧调用 `render(t)` 再合成，需要 FFmpeg。不要用录屏，会丢帧。

## 事实和出处

- 画面和文案里的数字、日期、交通信息，出处记在对应的 `stories/<题材>.md` 里。
- 没核实的内容会写明「未核实」。发布前以官方页面为准，尤其是每年会变的日期。
- 音效不是实地录音。用到的素材、授权和署名在 `viz/autumn/audio/yahiko-v38/LICENSES.md` 和 `output/autumn/yahiko-v38-social/PUBLISHING.md`，发布时要带上署名。
- 嵌入的字体：思源黑体（Noto Sans SC/TC）、Sora、霞鹜文楷、龙藏体，都是 OFL 授权。

## 文档索引

| 文档 | 内容 |
|---|---|
| `CLAUDE.md` | 给 AI 协作者的工作规则：设计原则、文字层级、工作流程 |
| `docs/AI_INSPECTION.md` | 检查工具的用法、报告里每个字段的含义、它不能证明什么 |
| `docs/YAHIKO_ITERATION.md` | 弥彦迭代中确认下来的经验：文字、落叶、音效、翻译和发布 |
| `docs/MIGRATION.md` | 2026-11-02 从旧仓库迁过来的记录 |
| `stories/takada.md`、`yahiko.md`、`nagaoka.md`、`yuzawa.md` | 四集各自的制作记录 |
