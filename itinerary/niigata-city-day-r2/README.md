# 新潟市 古町花街一日游 · 重做

成片：[niigata-city-day-r2.html](niigata-city-day-r2.html)，直接打开就能放，48.4 秒，1080×1920。

重做 [旧片](../niigata-city-day/)。怎么拆、谁写哪个文件、合同和进度都在 [PLAN.md](PLAN.md)。

- `bash build.sh`：拼出正式版；`node tools/look.cjs`：看多格图；`node tools/check.cjs`：合同检查。
- 改钟点、地方、价格、片名：只改 `src/trip.js`。改每一镜多长、票什么时候出：只改 `src/plan.js`。

字体：片名和到站说明的地名使用了寒蝉高黑体（字体文件取自 npm 包 `@fontpkg/chill-g-sans` 1.0.0），仓库里只有用到的几个字的轮廓；其余中文是思源黑体，英文和数字是 Sora。
