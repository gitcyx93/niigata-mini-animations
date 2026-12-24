# 行程动画

一条行程一部短片：几点、在哪、做什么，一站一张车票。拿来介绍可以报名的一日游，主要发小红书。

和 `viz/` 里的四季小动画不一样：四季那些是讲一个地方、一个季节的风景，做完就定稿；这里讲的是一条会反复卖、会改钟点和价格的行程，所以**行程数据单独放一个文件**，改钟点、地方、价格时不碰画面代码。

## 目录

每个项目一个文件夹：

```
itinerary/<项目名>/
  <项目名>.html   做好的片子，单个文件，双击就能放
  build.sh        改完 src/ 里任何文件，跑一次 bash build.sh 重新生成上面那个 html
  src/trip.js     行程数据：片名、每段街的地名、每张车票的字、章、价格
  src/main.js     怎么画：镜头、车票、章、地名切换
  src/*.js        画面零件（街道、人物、各站的房子）
  src/head.html   页面外壳
  README.md       这个项目的说明
```

`build.sh` 会调用 `viz/tools/embed-font.py`，把系列公共代码（`viz/common/series.js`）和用到的字裁剪后嵌进 html。需要 `pip install fonttools brotli`。

## 项目

| 项目 | 说明 |
| --- | --- |
| [niigata-city-day](niigata-city-day/) | 「新潟市一日漫游」：从苗场王子酒店出发的新潟市一日游，七站，约 47.6 秒 |
| [niigata-city-day-r2](niigata-city-day-r2/) | 「新潟市 / 古町花街 一日游」：上面这部的重做，一个长镜头走完五站，48.4 秒。每一镜一个文件，怎么分工见里面的 PLAN.md |

## 改一条行程时要留意

- 车票只在画面底下那一条空地（y 约 1380–1620）出现，什么时候出、最晚什么时候收，是逐帧看过画面定的（`main.js` 里的 `TICKET_START`、`TICKET_LIMIT`）。改了画面或镜头，要重新看一遍票有没有压到人、门、窗。
- 车票显示多久按字数算（每秒约 9 个字，另加 1 秒）。字加多了，票会挂得更久，可能撞上上限，读不完。
- 改完跑 `node viz/tools/inspect-animation.cjs <html>`，用法见 `docs/AI_INSPECTION.md`。
