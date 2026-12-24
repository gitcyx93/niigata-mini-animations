# 新潟市一日漫游（重做）· 声音

给 [`../niigata-city-day-r2/`](../niigata-city-day-r2/) 配的声音。只读那边的文件，不改。现在对的是主线 `bf0317c` 里的片子（48.35 秒）。每一处用哪条录音，由 AI（Astra）去掉配乐、打乱顺序逐处听完选；整体音量也由它看着画面混过，记在 `cues.json` 的 `mix`。

- `cues.json`：每条声音放在第几镜（`s3+3.4`）或第几段路（`l2+1.8`）之后几秒、多响，以及这一处的几个候选录音（第一个是现在用的）。镜和路的长短从片子的 `src/plan.js`、`src/links/` 读，改了会自动跟着挪。
- `sources.json`：每条的标题、作者、原页面、许可。音效都是 CC0；转场用的几条在 Freesound 原页面核对过许可，其余照 FSD50K 的许可表，原页面没核对。配乐是 AI 生成的，三味线见下。
- `src/` 音效原件，`music/` 配乐和三味线，旁边的 json 是提示词。现在用的配乐是 `happy-sunny`（木吉他，Google Flow Music 生成）。`music/fit.py` 把原曲剪到片长：整首不停，只在庭园附近的小节线上跳过几小节，一直放到原曲自己的结尾。片长变了重跑它就行，原曲不在仓库里。其余几首是旧的，留着没用。
- 动作声和脚步在 `build.py` 里去底噪（`clean`）：拿每条录音自己最静的时刻当底噪压下去。原件不改。

三味线是 Flow 按木吉他的速度和调子生成的整句（`music/shami-c.mp3`，另有 a、b 两句和旧的单拨拼法做候选）。弹三味线时配乐不停，但主旋律只剩压暗的一层淡底，大鼓和拍手拿掉，留轻的节奏（`happy-sunny-bed.mp3`，`music/fit.py` 从分轨剪出来）；镜头离开座敷时，琴声变远，整首慢慢回来。

- 六段转场各有自己的声音（`cues.json` 的 `moves`），在镜头走得最快的那一刻最响，或者大小、明暗、左右都照着镜头每一格的快慢走。庭园到酒藏不用风声，用几步踩雪和布帘擦过的声音。镜头的快慢由 `cam.cjs` 从片子里量，存在 `cam.json`；片子改了要重量，忘了的话 `build.py` 会停下来说。
- `mix.flac` 是混好的整条声音，和片子一样长，直接合进视频就行。
- `mix-loud.flac` 是更响的一版（-16.8 LUFS，原版 -26.5），发手机和短视频平台用。`loud.py` 从 `build.py` 的输出做出来：碰杯时音乐和人声退开，庭园的风轻一点，只压住碰杯、放杯的尖头。

## 重做一遍

要有 Python（numpy、scipy）、FFmpeg、Playwright。

```sh
node record.cjs "$PWD/../niigata-city-day-r2/niigata-city-day-r2.html" <空目录>       # 逐帧录
ffmpeg -framerate 30 -i <空目录>/%04d.jpg -c:v libx264 -crf 19 -pix_fmt yuv420p preview.mp4
node cam.cjs "$PWD/../niigata-city-day-r2/niigata-city-day-r2.html" cam.json                 # 量镜头快慢
python3 build.py ../niigata-city-day-r2 preview.mp4 <输出目录>                       # 出分轨、总混、Foleyhand 工程
python3 page.py <输出目录> <片子提交号> listen.html                                   # 单文件试听页
```

## 片子改了以后

```sh
python3 changed.py <上次对的提交> <新提交>
```

会说哪几镜要重新对。三味线的 15 拨和脚步的时刻抄自分镜代码（`1-furumachi.js` 的 `beats`，`0-naeba-am.js`、`6-naeba-pm.js` 的走路），巴士的快慢抄自 `links/0-bus.js`、`links/5-bus.js`，那几处改了要重抄。
