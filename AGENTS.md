# 新潟小动画

动手前先读对应的那一份；风格、排版、节奏、配色互不通用：

- 四季动画（`viz/`，`films/` 里的四季片也算）：`viz/AGENTS.md`
- 行程动画（`itinerary/`）：`itinerary/AGENTS.md`

主人没有明确要求，不拿另一种片子当范例，也不为一部片子改共用的 `viz/common/`、`viz/tools/`。接着做旧分支前，先把 `main` 的最新内容合到那条分支上，规则以 `main` 为准。

两种都适用：

- 目的：适合 SNS 传播、介绍旅游信息的几十秒小短片。
- 形式：HTML 动画，交付可以直接打开、播放的 HTML。
- 字体（参考但不限定）：中文思源黑体（Source Han Sans），简体 SC，繁体 TC；英文与数字 Sora。
- 参考画布比例：9:16，1080×1920。
- 检查：`viz/tools/inspect-animation.cjs`，不依赖截图；用法见 `docs/AI_INSPECTION.md`。

## 分支和 PR（2026-12-18 主人定，各仓库相同）

- 小改动直接提交到 `main` 并推送，不开分支、不开 PR：文档、记录、一处修复、数值微调、导出的包这类。推之前跑本库的测试或检查。
- 大改动才开分支和 PR：跨多处的新功能或重构、有风险的改动、要装到主人电脑上运行的东西，或主人说要先看的。
- 多个 agent 同时在本库，各用自己的工作文件夹（worktree）；推 `main` 前先 `git pull --rebase origin main`，被拒就再拉再推。
- PR 合并后 GitHub 自动删远端分支；本地同时删掉分支和工作文件夹（`git worktree remove`）。
- 开工先把 `main` 拉到最新；收工前把提交推上 GitHub，不留只在本地的提交。两边都改了的分支不强推，告诉主人。

<!-- pdl:start（由 personal-design-language 的 npm run export 生成，不手改） -->
## 设计语言

主人的品味记在私有仓库 `gitcyx93/personal-design-language`。本仓库是公开的，所以这里只放指针，不放内容。

- 做任何看得见、听得见的东西之前，先把那个仓库加进会话（`add_repo`，owner `gitcyx93`，repo `personal-design-language`），读它的 `AGENTS.md`、`sensibility/README.md` 和 `dialects/motion/DIALECT.md`。
- 这几份说明书里没做过的东西，到那个仓库别的 `dialects/<名>/DIALECT.md` 里按用途找参照。只是参照，不是要求；交付时说明借了哪一条、改了什么、为什么。
- 主人对产出说的每一句评价，当场原话追加到那个仓库的 `taste/verdicts.md`，对象一栏写明本仓库的名字和具体是哪件东西，并在那边提交推送。
- 主人的原话、参考、那个仓库的 `taste/` 和 `sensibility/` 里的任何内容，都不能复制到本仓库，包括提交说明和 PR。
- 加不进那个仓库时：告诉主人，按通用做法完成，把他的评价在回复里原样列出来，请他带回那个仓库。
- 本仓库里已有的设计规范和经验文档是 agent 写的，主人说过不能当他的话（2026-12-01）。和设计语言库冲突时以设计语言库为准。
<!-- pdl:end -->
