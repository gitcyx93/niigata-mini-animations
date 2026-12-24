# 新潟市一日漫游（重做）· 声音

给 [`../niigata-city-day-r2/`](../niigata-city-day-r2/) 配的声音。只读那边的文件，不改。现在对的是提交 `d40bd74`。**主人还没有听过。** Flow 的三首配乐让 AI（Astra）听过一遍并照它的意见改了一轮，改完没有再听；音效和旧的四首没有单独听审过。

- `cues.json`：每条声音放在第几镜、进入这一镜后第几秒、多响。镜的起点从片子的 `src/plan.js` 读，改了长短会自动跟着挪。
- `sources.json`：每条的标题、作者、原页面、许可。音效都是 CC0（照 FSD50K 的许可表，Freesound 原页面没核对）。配乐和三味线单音是 AI 生成的。
- `src/` 音效原件，`music/` 七首配乐候选（`flow-*` 三首是 Google Flow Music 做的，排在前面）和三味线单音，旁边的 json 是提示词和剪法。Flow 的原曲和分轨不在仓库里，路径写在 json 的 `local`。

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

会说哪几镜要重新对。三味线的 15 拨和脚步的时刻抄自分镜代码（`1-furumachi.js` 的 `beats`，`0-naeba-am.js`、`6-naeba-pm.js` 的走路），那几处改了要重抄。
