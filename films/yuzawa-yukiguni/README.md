# 越后汤泽雪国

冬季一集，讲滑雪加温泉。20 秒无缝循环，9:16，1080×1920。滑雪段（3.3–8.7 秒）是嵌在页面里的 Three.js 三维场景。

| 文件 | 说明 |
|---|---|
| `yuzawa-yukiguni.html` | 简体原稿，现行版 |
| `yuzawa-yukiguni-tw.html` | 繁体（台湾），由简体生成 |
| `yuzawa-yukiguni-ja.html` | 日文，由简体生成 |
| `src/ski-3d.js` | 滑雪段三维场景的源码，打包后嵌进简体页面 |
| `tools/build-ski3d.cjs` | 把 `src/ski-3d.js` 打包嵌进简体页面 |
| `tools/make-ja.cjs` | 由简体生成日文版 |
| `tools/ambient.py` | 用代码合成环境音，和画面时间点对齐 |
| `release/yuzawa-yukiguni-文案.md` | 发布文案；事实出处在仓库根目录 `data/SOURCES.md` |

HTML 都是单文件，直接用浏览器打开就能播放。三维段需要 WebGL2；初始化失败时会退回旧的平面滑雪画面，并在控制台说明。暂无成片。

## 怎么改、怎么重新生成

从仓库根目录运行，顺序有关系：

```sh
export NODE_PATH=<依赖目录>/node_modules
node films/yuzawa-yukiguni/tools/build-ski3d.cjs                   # 改了 src/ski-3d.js 之后
node tools/make-copy-tw.cjs films/yuzawa-yukiguni/yuzawa-yukiguni.html   # 重嵌简体字体并生成繁体
node films/yuzawa-yukiguni/tools/make-ja.cjs                       # 生成日文
python3 films/yuzawa-yukiguni/tools/ambient.py /tmp/yuzawa-ambient.wav   # 需要环境音时
node tools/inspect-animation.cjs films/yuzawa-yukiguni/yuzawa-yukiguni.html --out /tmp/yuzawa.json
```

依赖：`three@0.180.0`、`esbuild@0.25.10`（打包三维场景）；`@fontsource-variable/noto-sans-sc@5.3.1`、`@fontsource-variable/noto-sans-tc@5.3.1`、`@fontsource-variable/noto-sans-jp@5.3.1`、`opencc-js@1.0.5`（语言版）；Python 的 `numpy`（环境音）。装到项目外的目录，用 `NODE_PATH` 指过去即可，例如：

```sh
npm install --prefix <依赖目录> --ignore-scripts three@0.180.0 esbuild@0.25.10 opencc-js@1.0.5 @fontsource-variable/noto-sans-sc@5.3.1 @fontsource-variable/noto-sans-tc@5.3.1 @fontsource-variable/noto-sans-jp@5.3.1
```

简体是唯一的原稿。繁体和日文只换画面上的字、`lang` 和字体，不动场景代码和三维打包代码；不要手改语言版。这一集不要用 `make-tw.py`：它会重新嵌入 `common/series.js`，覆盖页面里自己的代码。

## 结构

一张雪国全景，镜头平移和推拉，段落之间直切：

| 时间 | 画面 | 大字 |
|---|---|---|
| 0–3.3 | 新干线出隧道，镜头跟着慢慢右移 | 一小时到雪国 |
| 3.3–8.7 | 三维滑雪：刻滑 → 侧向跟拍直滑 → 切近看横刹、举单手 | 出站就是雪场 / 雪又厚又软 |
| 8.7–13 | 露天温泉：切进来先快速推近约半秒，再慢慢靠近两人碰杯 | 滑完雪泡温泉 |
| 13–20 | 拉远到全景，一路推回隧道口；地面震动、洞口变亮，第 0 秒列车冲出 | 想人少 3 月去 |

视频从 11.9 秒开始录（`START`）。

## 要点

**已定下的决定**
- 文案由主人负责。改画面时不改任何文字、数字、字号、颜色、位置或显示时段，要改文案只能提建议。
- 20 秒循环是刻意的设计：回到隧道的运镜和列车再入画都要保留。
- 标题横笔上积雪，并关掉字面反射（`reflect: false`）。
- 字色跟着故事由冷变暖：雪夜冰蓝 → 温泉暖色，循环前回到冷色。
- 滑雪段背景是白雪：下方大字和小字用深蓝加淡白光，左上角旁白用纯白加深色细字影。
- 碰杯时两人用离对方远的那只手，手臂被身体挡住，只露出拳头和大杯啤酒；杯子比例约 1.15。
- 滑雪段换成三维以后，人物的横向和前进轨迹、刻滑 / 直滑 / 横刹 / 举手的时间，仍然直接取原来的 `SKI3D.at(t)`，只换图像和机位。
- 滑雪段为 SNS 节奏加快机位：只在 4.8 和 6.5 秒各切一次，推进都在半秒内完成，相机倾斜不超过约 1.1 度，文字层不跟着倾斜；不加速人物，不白闪，不整片快放。
- 温泉近景用雪树、山坡和池边雪地遮住大墙面和街道；拉远时近景层向下退出，用遮挡揭示过渡，不做整片叠化（会出现街道重影和矩形边缘）。
- 三维场景控制在约 32 万三角形、58 个绘制调用；不用照片、AI 生成图或外部角色素材，是风格化三维插画。

**试过、放弃的方向**
- 2.5D 一镜到底的立体世界：太复杂，焦点乱。
- 飞雪遮挡的转场：刻意感强，改成直切。
- 急停、原地举手：不像真实比赛的收尾，改成冲线后横过雪道刻刹减速再举手。
- 三维初稿俯拍太高，几乎只剩白地；树是规则圆锥，像积木。改成更低的机位、不对称的枝层和积雪团块。
- 2026-10-23 一版外部修改稿：整体不如原版，只吸收了旁白加大、加字影这一点。

**已知问题**
- 暂无成片：旧成片还是平面滑雪和旧文案，和现行画面对不上，已删除。
- 发布文案要和现行画面再对一遍。
- 三维段只在软件渲染的 WebGL（SwiftShader）下检查过，没有在手机实机上看过实时帧率。
- 还可以做、没做的画面建议：边缘树形再多几种不对称的树冠；雪板压出的浅沟和刹车粉雪更有厚度；雪花落进温泉即化的小涟漪，肩膀附近的薄蒸汽。

## 合并来源

逐轮记录、旧版本和对照材料已从当前文件中删除，可从提交 `828dbcf` 取回（`git show 828dbcf:<路径>`）。上面的要点合并自：

- `stories/yuzawa.md`
- `stories/yuzawa-ski3d.md`
- `stories/yuzawa-ski-sns.md`
- `stories/yuzawa-visual-refine.md`
- `stories/nagaoka-yuzawa-review-2026-10-23.md`
- `stories/three-films-copy.md`（汤泽部分）
