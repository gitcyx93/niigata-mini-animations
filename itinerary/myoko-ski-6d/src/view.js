// ======== 三维镜头：各镜自己定眼睛在哪、看哪里 ========
// 单位是米。x 向右，y 向上，z 向远处。view3 放好镜头，P3 把一个点变成画面上的位置。可以俯视、仰视、正上方往下看
// view3({eye, at, fov, roll})    fov 是竖着的视角（度），roll 是歪头（度）。返回的对象可以存下来，再用 view3(对象) 放回去
// P3([x, y, z]) → [画面 x, 画面 y, 深度（米）, 这个深度一米几个像素]；深度小于 NEAR3 的在镜头后面，别画
const NEAR3 = .15; let V3 = null;
const v3 = {
  add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul: (a, k) => [a[0] * k, a[1] * k, a[2] * k],
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  len: a => Math.hypot(a[0], a[1], a[2]), norm: a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, mix: (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k],
};
function view3(o) {
  if (!o.f) {
    const f = v3.norm(v3.sub(o.at, o.eye)), up0 = Math.abs(f[1]) > .999 ? [0, 0, 1] : [0, 1, 0]; let r = v3.norm(v3.cross(up0, f)), u = v3.cross(f, r);
    if (o.roll) { const a = o.roll * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), r2 = v3.add(v3.mul(r, c), v3.mul(u, s)); u = v3.sub(v3.mul(u, c), v3.mul(r, s)); r = r2; }
    o = {...o, f, r, u, F: H / 2 / Math.tan((o.fov || 40) * Math.PI / 360)};
  }
  return V3 = o;
}
function P3(p) { const d = v3.sub(p, V3.eye), z = v3.dot(d, V3.f), k = V3.F / Math.max(NEAR3, z); return [W / 2 + v3.dot(d, V3.r) * k, H / 2 - v3.dot(d, V3.u) * k, z, k]; }
// 画面上一点对应的视线方向（单位向量），逐像素烘焙雪地时用
const ray3 = (sx, sy) => v3.norm(v3.add(V3.f, v3.add(v3.mul(V3.r, (sx - W / 2) / V3.F), v3.mul(V3.u, (H / 2 - sy) / V3.F))));
