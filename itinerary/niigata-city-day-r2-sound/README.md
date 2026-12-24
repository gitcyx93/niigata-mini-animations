# 新潟市一日漫游（重做）· 声音

给 [`../niigata-city-day-r2/`](../niigata-city-day-r2/) 配的声音。只读那边的文件，不改。现在对的是提交 `99341d9`（52.35 秒）。**主人还没有听过。** 每一处的候选让 AI（Astra）打乱顺序比过；对上 52.35 秒这一版以后，三首配乐的整片又听了一轮。照它的意见收了落雪、碰杯和古筝那首的庭园到日落段，收完没有再听。

- `cues.json`：每条声音放在第几镜（`s3+3.4`）或第几段路（`l2+1.8`）之后几秒、多响，以及这一处的几个候选录音（第一个是现在用的）。镜和路的长短从片子的 `src/plan.js`、`src/links/` 读，改了会自动跟着挪。
- `sources.json`：每条的标题、作者、原页面、许可。音效都是 CC0（照 FSD50K 的许可表，Freesound 原页面没核对）。配乐和三味线单音是 AI 生成的。
- `src/` 音效原件，`music/` 配乐和三味线单音，旁边的 json 是提示词和剪法。三首 `flow-*`（Google Flow Music）已按小节剪到 52.35 秒。旧的四首只有 45 秒，对不上新片，留着没用。Flow 的原曲和分轨不在仓库里。

三味线仍是 AI 生成的单音：没找到能用的 CC0 真人录音。

## 重做一遍

要有 Python（numpy、scipy）、FFmpeg、Playwright。

```sh
node record.cjs "$PWD/../niigata-city-day-r2/niigata-city-day-r2.html" <空目录>       # 逐帧录
ffmpeg -framerate 30 -i <空目录>/%04d.jpg -c:v libx264 -crf 19 -pix_fmt yuv420p preview.mp4
python3 build.py ../niigata-city-day-r2 preview.mp4 <输出目录>                       # 出分轨、总混、Foleyhand 工程
python3 page.py <输出目录> <片子提交号> listen.html                                   # 单文件试听页
```

## 片子改了以后

```sh
python3 changed.py <上次对的提交> <新提交>
```

会说哪几镜要重新对。三味线的 15 拨和脚步的时刻抄自分镜代码（`1-furumachi.js` 的 `beats`，`0-naeba-am.js`、`6-naeba-pm.js` 的走路），巴士的快慢抄自 `links/0-bus.js`、`links/5-bus.js`，那几处改了要重抄。
