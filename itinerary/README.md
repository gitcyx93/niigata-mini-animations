# 行程动画

一条行程一部短片：几点、在哪、做什么，一站一张票。拿来介绍可以报名的一日游，主要发小红书。

## 开新的一部

从空骨架 [_starter](_starter/) 起步，步骤见 [AGENTS.md](AGENTS.md)。做法看 [EXAMPLE.md](EXAMPLE.md)，不拿旧片当模板。

## 目录

每个项目一个文件夹：

```
itinerary/<项目名>/
  <项目名>.html   做好的片子，单个文件，双击就能放
  build.sh        改完 src/ 里任何文件，跑一次 bash build.sh 重新生成上面那个 html
  src/trip.js     行程数据：片名、每一站几点在哪做什么、价格
  src/main.js     把各部分合成一帧
  src/*.js        画面零件，各部不一样
  src/head.html   页面外壳
  README.md       这个项目的说明
```

`build.sh` 会调用 `viz/tools/embed-font.py`，把系列公共代码（`viz/common/series.js`）和用到的字裁剪后嵌进 html。需要 `pip install fonttools brotli`。

## 项目

| 项目 | 说明 |
| --- | --- |
| [niigata-city-day](niigata-city-day/) | 「新潟市一日漫游」：从苗场王子酒店出发的新潟市一日游，七站，约 47.6 秒 |
| [niigata-city-day-r2](niigata-city-day-r2/) | 「新潟市 / 古町花街 一日游」：上面这部的重做，48.4 秒 |
| [myoko-ski-6d](myoko-ski-6d/) | 「妙高，滑四天」：东京出发 6 天 4 滑 1 日游，八镜，53.55 秒，暂无声音 |
