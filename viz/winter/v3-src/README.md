# 第 3 版的源文件

`viz/winter/niigata-ichinichi-v3.html` 是由这里的文件拼出来的：

```
base.html + <script>p2.js</script> + <script>p3.js</script> + <script>p4a.js + snowcaps.js + p4b.js</script>
```

拼好后运行 `python3 viz/tools/embed-font.py viz/winter/niigata-ichinichi-v3.html` 嵌入字体。

- `base.html`：时间线、镜头位置、一天的光、画建筑用的小工具
- `p2.js`：六个地方的建筑（预先画成位图）
- `p3.js`：人、每站的动态、巴士
- `p4a.js`：图层合成、路面、前景、雪
- `p4b.js`：文字、镜头、每一帧

试作用的文件在 `viz/winter/trial-src/`（`fig.js` 是重画过的人物和道具，`d_p3.js`、`d_p4b.js` 是试作 D 对 `p3.js`、`p4b.js` 的改动）。
