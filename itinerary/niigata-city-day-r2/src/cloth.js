// ======== 软的布：布帘、横幅、垂下来的布。只有转场改，各处都调用它 ========
// cloth(x, y, w, h, o)：一幅布，上边挂在 (x, y)，往下垂 h。坐标就是当前平面里的坐标，y 往下为正
//   t 秒；seed 每幅不同；wind 风，-1 到 1；lift 被人或镜头掀起几成，0 到 1；cols [暗, 中, 亮] 三个颜色
//   paint(w, h) 布上的字和花纹，以布的左上角为原点画，跟着布一起弯
// 现在是占位：一块平布
function cloth(x, y, w, h, {t = 0, seed = 0, wind = .2, lift = 0, cols = ['#1b2b5c', '#22386f', '#33508f'], paint} = {}) {
  g.save(); g.translate(x, y); fR(0, 0, w, h, cols[1]); if (paint) paint(w, h); g.restore();
}
