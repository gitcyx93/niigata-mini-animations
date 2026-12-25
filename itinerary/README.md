# 行程动画

一条行程一部短片：几点、在哪、做什么，一站一张票。拿来介绍可以报名的一日游，主要发小红书。

## 开新的一部

从空骨架 [_starter](_starter/) 起步，步骤见 [AGENTS.md](AGENTS.md)。做法看 [EXAMPLE.md](EXAMPLE.md)，不拿旧片当模板。

## 目录

每个项目一个文件夹：

```
itinerary/<项目名>/
  <项目名>.html   做好的片子，单个文件，双击就能放
  build.sh        只写这一部用到哪些零件；改完 src/ 里任何文件，跑一次 bash build.sh 重新生成上面那个 html
  tools.js        可以没有。只有这一部要跟工具说的话，不进成片
  src/trip.js     行程数据：片名、每一站几点在哪做什么、价格
  src/main.js     把各部分合成一帧
  src/*.js        画面零件，各部不一样
  src/head.html   页面外壳
  README.md       这个项目的说明
```

## 工具

各片共用，在 [tools/](tools/)。先 `cd` 进片子的文件夹再跑，用法写在每个文件开头。

| 命令 | 做什么 | 要装什么 |
| --- | --- | --- |
| `bash build.sh` | 正式版：嵌字体，查缺字，重出 `moments.json` | Node、`pip install fonttools brotli` |
| `bash build.sh dev 路径` | 预览版，不嵌字体 | Node、Python |
| `bash build.sh clip 起-止 路径` | 只放这几秒的一份 | 同正式版 |
| `node ../tools/moments.cjs` | 单独重出动作时刻表 | Node |
| `node ../tools/check.cjs` | 报错、可重复、接缝、字的底色、每帧耗时、时刻表是不是最新的 | Playwright |
| `node ../tools/look.cjs --scene 0` | 多格图 | Playwright |
| `node ../tools/flow.cjs --link 0` | 量一段路顺不顺 | Playwright |
| `node ../tools/compare.cjs 新.html 旧.html` | 遮掉字并排，查是不是和旧片长得一样 | Playwright |
| `node ../../viz/tools/record.js 片子.html 片子.mp4` | 逐帧录成 mp4，没有声音 | Playwright、ffmpeg |

## 项目

| 项目 | 说明 |
| --- | --- |
| [niigata-city-day](niigata-city-day/) | 「新潟市一日漫游」：从苗场王子酒店出发的新潟市一日游，七站，约 47.6 秒 |
| [niigata-city-day-r2](niigata-city-day-r2/) | 「新潟市 / 古町花街 一日游」：上面这部的重做，48.4 秒 |
| [myoko-ski-6d](myoko-ski-6d/) | 「妙高，滑四天」：东京出发 6 天 4 滑 1 日游，八镜，53.55 秒，暂无声音 |
