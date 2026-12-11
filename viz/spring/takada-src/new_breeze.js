// ======== 贯穿全片的微风 ========
// 从第 0 秒起一直有一点从左往右的风，三个镜头都一样：
//   花瓣：零星几片顺风斜着飘过整个画面（画在最上面，镜头切换时不断）
//   树：树梢顺着风微微偏过去，再来回摆；越高摆得越多，树根不动。大风来时摆得更大
//   水：水面的波顺着风往右走（见 swell）
const breezeAmp = t => 1 + 2.4 * (t < GUST.t0 ? 0 : clamp((t - GUST.t0) / .8) * (1 - .6 * clamp((t - GUST.t0 - 4.1) / 2.5)));
function drawBreeze(t) {
  for (let i = 0; i < 34; i++) {
    const u = fract(R(i, 500) + t / T * (1 + i % 3)), x = -60 + u * (W + 120), y = R(i, 501) * H * .78 + u * 240 + Math.sin(u * 9 + i) * 28;
    petal(x, y, 4 + R(i, 502) * 4, u * 9 + i, .8 * Math.min(1, u * 8, (1 - u) * 8));
  }
  g.globalAlpha = 1;
}
// 把一张画（树）切成小块画出来：yFix 这条线以下不动，越往上偏得越多。每一块的左右两条边各按自己那里的风偏移，中间拉伸，所以块和块之间没有缝。
// 摆动是一道从左往右走的波（左边的树先动，右边的后动）；大风的前沿也是从左边进来的，lag(x) 是它到 x 这里要多久。
function swayDraw(c, dx, dy, dw, dh, t, amp, yFix, step = 16, srcH = c.height, lag = x => (x + 400) / GUST.v) {
  const n = Math.ceil(dh / step), sh = srcH / dh * step, NC = 6, cw = dw / NC, sw = c.width / NC;
  const A = [], PH = []; for (let j = 0; j <= NC; j++) { const x = dx + j * cw; A.push(amp * breezeAmp(t - lag(x))); PH.push(x * .0052); }
  const off = (j, y) => A[j] * clamp((yFix - y) / (yFix - dy)) * (.55 + Math.sin(t * 1.15 - PH[j] + y * .011) + .3 * Math.sin(t * 2.3 - PH[j] * 1.7 + y * .02));
  for (let k = 0; k < n; k++) {
    const y = dy + k * step; let l = off(0, y);
    for (let j = 0; j < NC; j++) { const r = off(j + 1, y); g.drawImage(c, j * sw, k * sh, sw, sh, dx + j * cw + l, y, cw + r - l + .6, step + .6); l = r; }
  }
}
