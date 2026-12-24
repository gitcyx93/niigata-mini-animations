# 空骨架

开新的一部用。只有镜头投影、衔接、时间表、动作登记和检查工具，没有人物、布景、配色和字的样式，占位是几个灰块子。

```bash
bash itinerary/_starter/new.sh 文件夹名
```

然后照 `itinerary/AGENTS.md` 的「开新的一部」一步步来。骨架自己不出片子。

## 里面有什么

| 文件 | 管什么 |
|---|---|
| `src/trip.js` | 行程数据：几点、在哪、做什么、价格 |
| `src/plan.js` | 每一镜多长、天色几点。别处不写死全片时刻，用 `CUT[i]` |
| `src/scenes/` | 一镜一个文件，整个包在函数里，只调用 `shot(编号, {cam, draw, moments})` |
| `src/links/` | 两镜之间的路，一段一个文件，只调用 `link(k, {len, cam, draw})`。不写就是硬切 |
| `src/type.js` | 字。现在是占位，整个换掉 |
| `src/core.js` `link.js` `main.js` `moments.js` | 骨架，一般不用动。写法在 `core.js` 的「分镜登记」「衔接登记」和 `moments.js` 开头 |

共用的零件（人物、布景）自己新建文件，把文件名加进 `build.sh` 的 `PARTS`。

`viz/common/series.js` 借来当底子，只用它的画布、播放和 `text()`；它的配色、标题和旁白是四季片的，不用。

镜头投影是正对镜头、一层层往里排的平面。这也会带出一种长相：总是一面墙正对着人。想要别的角度就自己写投影。

## 工具

- `bash build.sh`：出正式版，嵌字体，重出 `moments.json`；`bash build.sh dev 路径`：预览版。
- `node tools/look.cjs --scene 0 --out 文件夹`：看多格图。
- `node tools/check.cjs --out 文件夹`：报错、同一时刻两次画得一不一样、路的两头、字的底色、每帧耗时、时刻表是不是最新的。先跑过一次 `build.sh` 再查。
- `node tools/flow.cjs --link 0`：量一段路顺不顺。
- `node tools/compare.cjs --out 图.png 新.html 旧.html`：遮掉字并排，查是不是和旧片长得一样。
- `python3 tools/font-gaps.py 正式版.html`：查内嵌字体缺不缺字，`build.sh` 会自己跑。

## 规矩

- 同一个 t 永远画出同一帧：不用 `Math.random`、系统时间，不把上一帧的状态留到下一帧。
- 每帧 60 毫秒以内。重的背景画一次存成图。第一站画完就用手机打开看一次，不要等全片做完。
- 会出声的动作登记在 `moments` 里，用画动画的那个数，不另抄。编号定了就不改。
