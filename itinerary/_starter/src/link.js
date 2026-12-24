// ======== 路用的工具 ========
// 路的两头照前后两镜此刻真正的机位放：分镜的漂移改了，路不用跟着改数字。cam 是这段路自己的走法，from、to 是前后两镜的坐标搬到路上要加的平移
function pinned(k, cam, from = [0, 0, 0], to = [0, 0, 0]) {
  let a = null, b, L;
  return s => {
    if (!a) { const d = CUT[k + 1] - CUT[k] - GAP[k], p = SCN[k].cam(d, d), q = SCN[k + 1].cam(0, CUT[k + 2] - CUT[k + 1] - (GAP[k + 1] || 0)), p0 = cam(0), q0 = cam(L = LNK[k].len); a = p.map((v, i) => v + from[i] - p0[i]); b = q.map((v, i) => v + to[i] - q0[i]); }
    const x = 1 - smoother(s / L * 1.6), y = smoother((s / L - 1) * 1.6 + 1); return cam(s).map((v, i) => v + a[i] * x + b[i] * y);
  };
}
const mvS = (t, a, b) => smoother((t - a) / (b - a));
