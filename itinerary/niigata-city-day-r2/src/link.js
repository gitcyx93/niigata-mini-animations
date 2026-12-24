// ======== 两镜之间的路。只有总筹划改 ========
// 这里的两处衔接都没有切换：前后两镜画的是同一个空间，同一台镜头从这边走到那边，速度从头到尾连续。
const mvS = (t, a, b) => smoother((t - a) / (b - a));

// ---- 苗场 → 古町：雪山是金屏风上的画 ----
// 第 0 镜的画面按每厘米 PX 个像素贴在屏风的平面上（Z = 628）。镜头先朝山顶凑近一点，天色转金，再从屏风前一路退到膳前
const PAINT = (() => {
  const PX = 17, Z = 628, XC = -4, TOP = 152, PEAK = 240;                  // XC：画面正中落在屏风哪里；TOP：山顶画在多高
  const X = px => XC + (px - W / 2) / PX, Y = py => TOP - (py - PEAK) / PX;
  const D0 = FOC / PX, D1 = 45, IN = [3.2, 4.95], OUT = [4.6, 7.8], GOLD = [3.7, 4.88];
  const Y1 = 127;
  // end：第 1 镜自己的机位和视平线，退到头就交给它
  function cam(t, end, hz) {
    const De = Z - end[2], Q = .4, near = D0 * Math.pow(D1 / D0, mvS(t, ...IN)), d = near + Math.pow(D1 ** Q + (De ** Q - D1 ** Q) * mvS(t, ...OUT), 1 / Q) - D1;
    const e = clamp((d - D1) / (De - D1)), out = t > OUT[0], up = out ? 14 * smoother((d - 46) / 26) * (1 - smoother(Math.log(d / 80) / Math.log(4))) : 0;      // 从弹三味线的人头上越过去
    return {x: lerp(lerp(XC, XC + 2, mvS(t, ...IN)), end[0], mvS(t, 4.7, 6.6)), y: lerp(lerp(Y(H / 2), Y1, mvS(t, ...IN)), end[1], out ? e : 0) + up, z: Z - d, d, hz: lerp(H / 2, hz, mvS(t, 4.7, 7.5))};
  }
  return {PX, Z, X, Y, IN, OUT, GOLD, cam, fold: d => smoother((d - 46) / 90)};
})();

// ---- 古町 → 斋藤家：座敷左边开着一扇门，门里就是斋藤家的屋子和庭园 ----
// 两边的坐标只差一个平移：古町的 (X, Y, Z) 就是斋藤家的 (X + DX, Y + DY, Z + DZ)
const DOOR = (() => {
  const X0 = -257, X1 = -177, HT = 211, Z = 700, DX = 217, DY = 60, DZ = -890, GO = 13.95;
  const to = c => [c[0] + DX, c[1] + DY, c[2] + DZ];
  const end = [-DX, 170 - DY, -176 - DZ];
  // from：第 1 镜自己的机位。先往左让开跳舞的人，从看客头上过去，再落低、进门
  function cam(t, from, hz) {
    return {x: lerp(from[0], end[0], mvS(t, GO, GO + 1.95)), y: lerp(from[1], end[1], mvS(t, GO + .9, GO + 2.9)) + 8 * mvS(t, GO, GO + .8) * (1 - mvS(t, GO + .9, GO + 2.2)), z: lerp(from[2], end[2], mvS(t, GO + .1, GO + 3.1)), hz: lerp(hz, H / 2, mvS(t, GO + .2, GO + 2.8))};
  }
  return {X0, X1, HT, Z, DX, DY, DZ, GO, to, cam};
})();
