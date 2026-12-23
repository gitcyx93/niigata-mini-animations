# 新潟市一日漫游（苗场出发）

片子：[niigata-city-day.html](niigata-city-day.html)。9:16，1080×1920，约 47.6 秒，无声，循环播放。

住在苗场滑雪的人，这一天不滑，坐巴士下山去新潟市：古町艺伎午餐 → 旧斋藤家别邸 → 今代司酒造 → 伊势丹、万代 → 居酒屋 → 回苗场。一站一张车票，票上写钟点、地方、做什么，盖这一站的章（巴士、料理、茶、清酒、购物）；左上 NIIGATA 旁边写镜头所在的地名。

- 改钟点、地方、价格、片名、地名：只改 `src/trip.js`，然后 `bash build.sh`。
- 古町：`src/furumachi.js` 负责撑伞、收伞、过门与二楼表演；`src/main.js` 控制跟拍和升镜。过门时刻按步速和路线计算，与暖帘联动。
- 旧斋藤家别邸：调整 `src/stops.js` 的门洞或 `src/main.js` 的进退轨迹后，检查 17–21 秒，确保镜头从门内通过。
- 从第 1 版起每一版改了什么、为什么、怎么检查的，记在 [`stories/naeba-niigata-day.md`](../../stories/naeba-niigata-day.md)；前 12 版的源文件在 `viz/winter/`。
