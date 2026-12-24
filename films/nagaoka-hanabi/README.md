# 长冈花火

夏季一集。信浓川河畔的夜景、长生桥、河面倒影，前景是观众剪影。20 秒无缝循环，9:16，1080×1920。

| 文件 | 说明 |
|---|---|
| `nagaoka-hanabi.html` | 简体原稿，现行版 |
| `nagaoka-hanabi-tw.html` | 繁体（台湾），由简体生成；**目前落后于简体原稿**，见“已知问题” |
| `release/nagaoka-hanabi-繁體.mp4` | 繁体成片，与现行繁体 HTML 一致 |
| `release/nagaoka-hanabi-文案.md` | 发布文案；事实出处在仓库根目录 `data/SOURCES.md` |

HTML 都是单文件，直接用浏览器打开就能播放。

## 怎么改、怎么重新生成

从仓库根目录运行：

```sh
python3 tools/embed-font.py films/nagaoka-hanabi/nagaoka-hanabi.html   # 改了画面上的字或 common/series.js 之后
python3 tools/make-tw.py films/nagaoka-hanabi/nagaoka-hanabi.html      # 生成繁体版，会列出画面文字供人工检查
node tools/inspect-animation.cjs films/nagaoka-hanabi/nagaoka-hanabi.html --out /tmp/nagaoka.json
node tools/record.js films/nagaoka-hanabi/nagaoka-hanabi.html films/nagaoka-hanabi/release/nagaoka-hanabi-简体.mp4   # 只在要发布时导出
```

依赖：Python 的 `fonttools`、`brotli`、`opencc`；Node 的 `playwright`；`npm`（字体包由 `embed-font.py` 自动下载到缓存）。

简体是唯一的原稿：文字只改简体版，繁体版用脚本生成，不手改。

## 结构

| 时间 | 画面 | 大字 |
|---|---|---|
| 0–4 | 开场烟花（上一圈最后半秒升空，第 0 秒盛开） | 20,000 发 / 两晚 |
| 4.8 起 | 正三尺玉：镜头猛推、重震，直径标尺数到 650 m | 正三尺玉 |
| 8.2–11.7 | 凤凰两波扫场 | PHOENIX（字母从中间展开）+ 横跨约 2 km |
| 11.7 | PHOENIX 展翅，全片高潮，不放字 | — |
| 15–19.6 | 余晖里的提醒 | 观览席很抢手，记得提前预订 |

## 要点

**已定下的决定**
- 系列标题的样式在这一集定稿：哑光银、倒角、外浮雕，字面映出烟花的光。
- 正三尺玉和 PHOENIX 要表现得不同：前者猛烈震动，后者舒展地推拉，不震。
- 标题下的旁白小字加大，用中等字重，带柔和的深色字影，叠在任何背景上都看得清。
- 烟花火花分外、中、内三层，像立体的球而不是平的一圈；内层更小、更暗、下坠更慢。
- 高潮靠视频起点提前（`START = 11.9`，从 PHOENIX 前开始录一整圈），不靠加速或压缩任何画面。循环是无缝的，所以从哪一秒开始都是完整的一圈。
- 每一集的字色各自选，不强求整个系列统一成银白。
- 出处、待核实之类的编辑备注不放进画面。

**试过、放弃的方向**
- 2026-10-23 一版外部修改稿：整体不如原版。吸收了它的两点（旁白加大加字影、烟花更柔和），原版的画面抖动等特效保留。

**已知问题**
- 繁体版落后于简体原稿：繁体还是旁白加大、烟花分层之前的画面，嵌的系列公共代码也是旧的（没有 `START` 起点）。用 `make-tw.py` 重新生成就能同步，但发布出去的繁体画面会变，繁体成片也要重新导出。要不要同步由主人决定。
- 简体版暂无与现行画面一致的成片。
- 环境音版还没做。

## 合并来源

逐轮记录、旧版本和对照材料已从当前文件中删除，可从提交 `828dbcf` 取回（`git show 828dbcf:<路径>`）。上面的要点合并自：

- `stories/nagaoka.md`
- `stories/nagaoka-yuzawa-review-2026-10-23.md`
