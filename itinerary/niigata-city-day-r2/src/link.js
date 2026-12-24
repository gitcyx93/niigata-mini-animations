// ======== 古町和斋藤家之间的门。只有总筹划改 ========
// 其余几段路各写在 links/ 自己的文件里
// 路的两头照前后两镜此刻真正的机位放：分镜的漂移改了，路不用跟着改数字。cam 是这段路自己的走法，from、to 是前后两镜的坐标搬到路上要加的平移
function pinned(k, cam, from = [0, 0, 0], to = [0, 0, 0]) {
  let a = null, b, L;
  return s => {
    if (!a) { const d = CUT[k + 1] - CUT[k] - GAP[k], p = SCN[k].cam(d, d), q = SCN[k + 1].cam(0, CUT[k + 2] - CUT[k + 1] - (GAP[k + 1] || 0)), p0 = cam(0), q0 = cam(L = LNK[k].len); a = p.map((v, i) => v + from[i] - p0[i]); b = q.map((v, i) => v + to[i] - q0[i]); }
    const x = 1 - smoother(s / L * 1.6), y = smoother((s / L - 1) * 1.6 + 1); return cam(s).map((v, i) => v + a[i] * x + b[i] * y);
  };
}
const mvS = (t, a, b) => smoother((t - a) / (b - a));

// ---- 古町 → 斋藤家：座敷左边开着一扇门，门里就是斋藤家的屋子和庭园 ----
// 两边的坐标只差一个平移：古町的 (X, Y, Z) 就是斋藤家的 (X + DX, Y + DY, Z + DZ)
const DOOR = (() => {
  const X0 = -257, X1 = -177, HT = 211, Z = 700, DX = 217, DY = 60, DZ = -890, GO = CUT[1] + 4.75, LEN = 3.1;
  const to = c => [c[0] + DX, c[1] + DY, c[2] + DZ];
  const end = [-DX, 170 - DY, -176 - DZ];
  // from：第 1 镜自己的机位。先往左让开跳舞的人，从看客头上过去，再落低、进门
  function cam(t, from, hz) {
    return {x: lerp(from[0], end[0], mvS(t, GO, GO + 1.95)), y: lerp(from[1], end[1], mvS(t, GO + .9, GO + 2.9)) + 8 * mvS(t, GO, GO + .8) * (1 - mvS(t, GO + .9, GO + 2.2)), z: lerp(from[2], end[2], mvS(t, GO + .1, GO + LEN)), hz: lerp(hz, H / 2, mvS(t, GO + .2, GO + 2.8))};
  }
  return {X0, X1, HT, Z, DX, DY, DZ, GO, LEN, to, cam};
})();
