> 先读 `../SCRIPT.md`，那是唯一的剧本。这份任务书里和它不一样的地方（秒数、镜头怎么进出），以剧本为准。

# 所有人先读这一页

1. 读 `../PLAN.md`，特别是「合同」和色彩脚本。再读 `../src/core.js`、`../src/plan.js`，以及自己要用到的文件。
2. 读主人的设计语言（私有仓库 `gitcyx93/personal-design-language`，会话里没有就用 `add_repo` 加进来，只读；加不进就跳过，在交付里说明）：`sensibility/README.md`、`dialects/motion/DIALECT.md`、`dialects/motion/PRECEDENTS.md`。不读 `taste/`。里面的内容不抄进本仓库。
3. 画得好的四季片拿来对照水准，不照搬风格：`viz/winter/yuzawa-yukiguni.html`、`viz/autumn/yahiko-v38.html`。旧片的画法在 `../../niigata-city-day/src/`，能用的可以搬，不好的重画。
4. 只写任务书里归你的文件。不改别人的文件，不提交 `niigata-city-day-r2.html`。
5. **画完要自己看。** `node ../tools/look.cjs --scene N --out <你的临时目录>`，用 Read 打开那张图。至少三轮：看，挑出最差的一处，改，再看。关键的一帧用 `--times 秒 --scale .6` 看大图；用 `--thumb` 缩到拇指大小，看第一眼落在哪。
6. 停顿和动作用密的时刻看，例如 `--times 11.0,11.1,11.2,…`。
7. 交付前跑 `node ../tools/check.cjs --scene N --out <临时目录>`，要通过。
8. 在自己的分支上提交。独立会话要推送到给你的 `claude/r2-…` 分支，否则总筹划拿不到；不推 `main`，不推别人的分支，不开 PR。同机的子 agent 不推送。
9. 预览要 Playwright，环境里已有，不用装。

**交付时写**（短）：做了什么；视觉焦点和停住的时刻；亲眼看过哪些时刻；没做好的、没验证的；需要别人改什么；从哪里借了什么。不要说「应该没问题」，没看过就写没看过。
