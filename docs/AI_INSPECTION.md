# 动画检查器

`viz/tools/inspect-animation.cjs` 用无头 Chromium 打开一个动画页面（`?record=1`），在若干时刻调用 `render(t)`，把结果写成 JSON。它只读，不改页面。

## 它能发现什么

- 页面报错：JavaScript 异常、控制台错误、请求失败、字体加载失败。
- 同一时刻画出来不一样（确定性）：渲染 t，跳到别的时刻，再渲染 t，两次的像素哈希必须相同。
- 两个版本在同一批时刻的画面是否相同（`--compare`）。

它不判断好不好看，不测声音，不测连续播放，也不测真实帧率。这些要自己打开页面看和听。

## 怎么用

需要 Node.js 22+ 和 Playwright（带 Chromium）。从仓库根目录运行：

```sh
node viz/tools/inspect-animation.cjs viz/autumn/yahiko-v38.html --out /tmp/report.json
node viz/tools/inspect-animation.cjs <页面.html> --times 0,3.3,8.69 --out /tmp/report.json
node viz/tools/inspect-animation.cjs <新版.html> --compare <旧版.html> --out /tmp/compare.json
```

- 不给 `--times` 时自动取开头、四分位和结尾；页面有 `PLAN` 分镜表时，再加各镜头的中点和切点前后一帧。最多 60 个时刻。
- `--times` 里的时刻要小于总时长，因为 `render(总时长)` 通常回到第一帧。
- 页面要有 `canvas#c`、`window.render(t)`、`window.READY === true`，以及 `duration()` 或 `window.LOOP_SECONDS`。

| 环境变量 | 用途 |
|---|---|
| `BROWSER_EXE` | Chromium 或 Chrome 可执行文件的路径 |
| `PLAYWRIGHT_MODULE` | Playwright 模块的路径；不给就用 `require('playwright')` |
| `BROWSER_ARGS` | 浏览器启动参数，JSON 字符串数组，整组替换默认的 `["--disable-accelerated-2d-canvas"]` |

## 怎么读结果

- `status: "completed"`，退出码 0：采到的这些时刻没有报错，同一时刻两次渲染一致。只代表采到的时刻。
- `status: "failed"`，退出码 1：看 `errors`，每条有 `kind`（`pageerror`、`console`、`requestfailed`、`http`、`font`、`determinism`、`inspection`、`setup`）。
- `--compare` 的差异写在 `comparison.differentSampleTimes`，不影响退出码，因为改了画面本来就该有差异。
- `samples[].state.baseCamera` 是页面 `camAt(t)` 的返回值。特写和三维镜头会盖掉全景，所以它不一定是画面实际用的机位。
- 值是 `null`，或者列在 `unavailable` 里的项，表示页面没有提供这项信息，不算通过。
- `renderMs` 是无头环境里一次同步渲染的耗时，不是实际帧率。

## 遇到过的真实失败

高田夜樱 v10（2026-12-04，记录在分支 `claude/zen-babbage-5q6lrh` 的本文件里）：每帧用 `createLinearGradient` 新建渐变，之后带阴影的文字在「先渲染别的时刻再回来」时有细微的像素差，确定性检查报了错。把渐变改成缓存的贴图后逐像素一致。

改动集中在某一段时，用 `--times` 指定那一段里的时刻，默认的采样可能采不到。
