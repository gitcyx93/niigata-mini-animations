# 新潟市一日漫游（重做）· 声音

给 [`../niigata-city-day-r2/`](../niigata-city-day-r2/) 配的声音。只读那边的文件，不改。现在对的是提交 `60f1bd0`（52.35 秒）；片子的时长还在改，定了要再对一次。候选都让 AI（Astra）去掉配乐、打乱顺序逐处比过，27 处里 14 处换了第一名。

- `cues.json`：每条声音放在第几镜（`s3+3.4`）或第几段路（`l2+1.8`）之后几秒、多响，以及这一处的几个候选录音（第一个是现在用的）。镜和路的长短从片子的 `src/plan.js`、`src/links/` 读，改了会自动跟着挪。
- `sources.json`：每条的标题、作者、原页面、许可。音效都是 CC0（照 FSD50K 的许可表，Freesound 原页面没核对）。配乐是 AI 生成的，三味线见下。
- `src/` 音效原件，`music/` 配乐和三味线，旁边的 json 是提示词。现在用的配乐是三首 `happy-*`（Google Flow Music）。`music/fit.py` 把原曲剪到片长：开头放到进古町，让给三味线；庭园接回来，一直放到原曲自己的结尾，中间不重复拼接。片长变了重跑它就行，原曲不在仓库里。其余几首是旧的，留着没用。
- 动作声和脚步在 `build.py` 里去底噪（`clean`）：拿每条录音自己最静的时刻当底噪压下去。原件不改。

三味线有三个候选：Flow 生成的独奏里挑一整句，强拨尽量落在画面的拨子上（现在用的）；真人录音（Freesound 365262，CC0）逐拨拼；Flow 的单拨逐拨拼。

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
