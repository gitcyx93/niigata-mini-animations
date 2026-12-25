# 新潟市 古町花街一日游 · 重做

成片：[niigata-city-day-r2.html](niigata-city-day-r2.html)，直接打开就能放，48.4 秒，1080×1920。

重做 [旧片](../niigata-city-day/)。怎么拆、谁写哪个文件、合同和进度都在 [PLAN.md](PLAN.md)。

- `bash build.sh`：拼出正式版；`node ../tools/look.cjs`：看多格图；`node ../tools/check.cjs`：合同检查。
- `moments.json`：给声音用的动作时刻表，片长、每镜每段路的起止、每个动作的时刻、每一格的镜头位置，读法写在文件开头。`build.sh` 出正式版时自动重出，单独重出跑 `node ../tools/moments.cjs`，不要手改。
  - 改动作的时刻，改那一镜或那段路自己文件里的数，画面和时刻表一起变。加新动作，在同一个文件的 `moments` 里登记，用画动画的那个数，不另抄。
  - 编号定了就不改，声音那边按编号认。
- 繁体版（台湾用字）：[niigata-city-day-r2-tw.html](niigata-city-day-r2-tw.html)。`python3 tools/make-tw.py` 从 `src/` 重出，对照表在脚本里；改了片子要跟着重出。
- 改钟点、地方、价格、片名：只改 `src/trip.js`。改每一镜多长、票什么时候出：只改 `src/plan.js`。

字体：片名和到站说明的地名使用了寒蝉高黑体（字体文件取自 npm 包 `@fontpkg/chill-g-sans` 1.0.0），仓库里只有用到的几个字的轮廓；其余中文是思源黑体，英文和数字是 Sora。网页字体包不收的字（现在只有「燗」）单独取自思源黑体原字体，放在 `src/font-extra.js`；`build.sh` 会查缺字，补法见 `../tools/font-gaps.py`。
