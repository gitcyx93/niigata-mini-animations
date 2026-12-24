// ======== 世界：雪、树、屋顶、天、远山、水、遮挡转场。只有「世界」这一位改 ========
// 坐标和别处一样：平面里 x 是世界 X，y 向下（高度 h 画在 y = -h）。KN 是这一段的画按多暗的天来画（0 白天，1 夜里）
let KN = 0;
const kc = (day, night) => { const A = hex(day), Bc = hex(night); return `rgb(${[0, 1, 2].map(i => Math.round(A[i] + (Bc[i] - A[i]) * KN)).join(',')})`; };
const vg = (y0, y1, c0, c1) => { const q = g.createLinearGradient(0, y0, 0, y1); q.addColorStop(0, c0); q.addColorStop(1, c1); return q; };
const snowFill = (y0, y1) => vg(y0, y1, kc('#f6f8fc', '#b4c0da'), kc('#b3c1dc', '#5f6e98'));
function smooth(pts) { g.lineTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length - 1; i++) g.quadraticCurveTo(pts[i][0], pts[i][1], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2); g.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]); }
// 积雪：盖在一条横边上，两头圆圆地收掉，顶上高高低低，下沿略垂；上白下蓝
function snowK(x0, x1, y, th = 14, seed = 0) {
  const n = Math.max(3, Math.round((x1 - x0) / 26)), top = [], bot = [];
  for (let i = 0; i <= n; i++) { const x = lerp(x0, x1, i / n), e = Math.pow(Math.sin(i / n * Math.PI), .3); top.push([x, y - th * (.25 + .75 * e) * (.75 + .4 * rnd(seed, i))]); bot.push([x, y + 1 + th * .22 * rnd(seed + 7, i)]); }
  g.beginPath(); g.moveTo(x0 - th * .35, y + 1); smooth(top); g.lineTo(x1 + th * .35, y + 1); smooth(bot.reverse()); g.closePath(); g.fillStyle = snowFill(y - th * 1.1, y + 4); g.fill();
}
// 一团团的雪堆（墙脚、路边、树下）
function driftK(x0, x1, y, h, seed = 0) {
  const n = Math.max(3, Math.round((x1 - x0) / 60)), top = [];
  for (let i = 0; i <= n; i++) top.push([lerp(x0, x1, i / n), y - h * Math.sin(i / n * Math.PI) ** .5 * (.55 + .6 * rnd(seed, i))]);
  g.beginPath(); g.moveTo(x0, y + 2); smooth(top); g.lineTo(x1, y + 2); g.closePath(); g.fillStyle = snowFill(y - h * 1.1, y + 2); g.fill();
}
// 朝着街的瓦屋顶：一条斜面，檐口一排瓦头，上面厚厚地盖着雪
function roofK(x0, x1, y, rise, o = {}) {
  const {c = '#30343d', th = 22, seed = 0, eave = 9} = o;
  g.fillStyle = vg(y - rise, y, c, '#1d2026'); g.beginPath(); g.moveTo(x0 - 14, y); g.lineTo(x0 + rise * .25, y - rise); g.lineTo(x1 - rise * .25, y - rise); g.lineTo(x1 + 14, y); g.closePath(); g.fill();
  g.fillStyle = 'rgba(0,0,0,.25)'; for (let x = x0; x < x1; x += 15) g.fillRect(x, y - rise * .45, 2.2, rise * .45);
  g.fillStyle = '#15171c'; g.fillRect(x0 - 14, y, x1 - x0 + 28, eave);
  g.fillStyle = snowFill(y - rise - th, y - rise * .3);
  const lo = [], n = Math.max(3, Math.round((x1 - x0) / 38));
  for (let i = 0; i <= n; i++) lo.push([lerp(x1 + 4, x0 - 4, i / n), y - rise * (.2 + .28 * rnd(seed, i))]);
  g.beginPath(); g.moveTo(x0 + rise * .25 - 6, y - rise - th * .4);
  smooth([[x0 + rise * .25, y - rise - th], [(x0 + x1) / 2, y - rise - th * (1 + .3 * rnd(seed, 50))], [x1 - rise * .25, y - rise - th], [x1 - rise * .25 + 6, y - rise - th * .4]]);
  smooth(lo); g.closePath(); g.fill();
}
// 杉树：一层一层往下垂的枝，每层上面压着雪
function cedarK(x, y, h, seed = 0, dark = '#1f3340') {
  const n = 5 + Math.floor(h / 80), w = h * .36;
  g.fillStyle = '#231c18'; g.fillRect(x - h * .018, y - h * .12, h * .036, h * .12);
  for (let i = 0; i < n; i++) {
    const k = i / (n - 1), yy = y - h * .08 - (h * .9) * (1 - k), ww = w * (.16 + .84 * k) * (.9 + .2 * rnd(seed, i)), hh = h * .9 / n * 1.75;
    g.fillStyle = kc(dark, '#141f2c'); g.beginPath(); g.moveTo(x, yy - hh * .55); g.quadraticCurveTo(x + ww * .4, yy + hh * .2, x + ww, yy + hh * .5); g.lineTo(x - ww, yy + hh * .5); g.quadraticCurveTo(x - ww * .4, yy + hh * .2, x, yy - hh * .55); g.fill();
    g.fillStyle = snowFill(yy - hh * .55, yy + hh * .5); g.beginPath(); g.moveTo(x, yy - hh * .6);
    g.quadraticCurveTo(x + ww * .4, yy + hh * .08, x + ww * .96, yy + hh * .42); g.quadraticCurveTo(x + ww * .5, yy + hh * .34, x + ww * .2, yy + hh * .08);
    g.quadraticCurveTo(x, yy + hh * .2, x - ww * .25, yy + hh * .1); g.quadraticCurveTo(x - ww * .5, yy + hh * .36, x - ww * .96, yy + hh * .42); g.quadraticCurveTo(x - ww * .4, yy + hh * .08, x, yy - hh * .6); g.fill();
  }
}
// 落了叶的树：枝一分二，越分越细，粗枝上面有雪
function bareK(x, y, h, seed = 0, c = '#2b2523') {
  const rec = (x0, y0, a, len, w, d) => {
    const x1 = x0 + Math.sin(a) * len, y1 = y0 - Math.cos(a) * len;
    g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
    if (w > 2.2 && Math.abs(a) > .25) { g.strokeStyle = kc('#f0f4fb', '#9aa8c8'); g.lineWidth = Math.max(1.2, w * .45); g.beginPath(); g.moveTo(x0, y0 - w * .45); g.lineTo(x1, y1 - w * .45); g.stroke(); }
    if (d <= 0) return;
    const s = seed * 31 + d * 7 + x0 * .13;
    rec(x1, y1, a - .28 - rnd(s, 1) * .32, len * (.66 + rnd(s, 2) * .14), w * .66, d - 1);
    rec(x1, y1, a + .26 + rnd(s, 3) * .34, len * (.64 + rnd(s, 4) * .16), w * .66, d - 1);
    if (rnd(s, 5) > .55) rec(x1, y1, a + (rnd(s, 6) - .5) * .3, len * .6, w * .55, d - 1);
  };
  rec(x, y, (rnd(seed, 9) - .5) * .12, h * .34, h * .045, 5);
}
// 松树：斜着长的干，几团平平的松针，上面是雪；yuki：从顶上的柱子拉到枝头的雪吊绳
function pineK(x, y, h, seed = 0, yuki = false) {
  const lean = (rnd(seed, 1) - .5) * h * .25, tx = x + lean, ty = y - h * .78;
  g.strokeStyle = '#2f2622'; g.lineWidth = h * .05; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x - lean * .6, y - h * .45, tx, ty); g.stroke();
  for (let i = 0; i < 6; i++) { const k = i / 5, side = i % 2 ? 1 : -1, px = tx - lean * (1 - k) * .3 + side * h * (.1 + .2 * (1 - k)) * (i ? 1 : 0), py = ty + h * .5 * (1 - k) - h * .06, r = h * (.2 + .13 * (1 - k)) * (.85 + .3 * rnd(seed, i + 3));
    g.strokeStyle = '#2f2622'; g.lineWidth = h * .018; g.beginPath(); g.moveTo(tx - lean * .2, py + h * .06); g.lineTo(px, py); g.stroke();
    g.fillStyle = '#243a34'; g.beginPath(); g.ellipse(px, py, r, r * .34, 0, 0, TAU); g.fill();
    g.fillStyle = '#1b2c29'; g.beginPath(); g.ellipse(px, py + r * .12, r * .92, r * .22, 0, 0, Math.PI); g.fill();
    g.fillStyle = snowFill(py - r * .5, py); g.beginPath(); g.ellipse(px, py - r * .12, r * .9, r * .27, 0, Math.PI, TAU); g.ellipse(px, py - r * .12, r * .9, r * .09, 0, 0, Math.PI); g.fill(); }
  if (yuki) { const topY = y - h * 1.12;
    g.strokeStyle = '#4a3a2a'; g.lineWidth = 4; g.beginPath(); g.moveTo(tx, y - h * .2); g.lineTo(tx, topY); g.stroke();
    g.strokeStyle = 'rgba(214,190,130,.75)'; g.lineWidth = 1.3;
    for (let i = 0; i < 22; i++) { const k = i / 21 * 2 - 1; g.beginPath(); g.moveTo(tx, topY + 6); g.lineTo(tx + k * h * .5, y - h * (.16 + .05 * rnd(seed, i + 40))); g.stroke(); }
    g.fillStyle = '#c9b070'; g.beginPath(); g.moveTo(tx - 5, topY + 10); g.lineTo(tx, topY - 14); g.lineTo(tx + 5, topY + 10); g.fill(); }
}
// 电线杆和下垂的电线
function poleK(x, h = 380) { fR(x - 5, -h, 10, h, '#3b3d44'); fR(x - 40, -h + 26, 80, 6, '#3b3d44'); fR(x - 30, -h + 60, 60, 5, '#3b3d44'); fR(x + 7, -h + 92, 18, 30, '#4a4d55'); snowK(x - 42, x + 42, -h + 26, 7, x); snowK(x - 7, x + 7, -h, 6, x + 1); }
function wiresK(x0, x1, y, sag = 30) { g.strokeStyle = 'rgba(30,32,40,.7)'; g.lineWidth = 1.8; for (const dy of [26, 60]) { g.beginPath(); g.moveTo(x0, y + dy); g.quadraticCurveTo((x0 + x1) / 2, y + dy + sag * 2, x1, y + dy); g.stroke(); } }

// ---- 下面四个是占位，签名已定，由「世界」这一位画好 ----
// 天：铺满全画面。h 是钟点（7–24 的小数），sun / moon 是 [屏幕x, 屏幕y, 半径] 或 null
function sky(h, o = {}) { const n = h < 16 ? 0 : clamp((h - 16) / 3); g.fillStyle = mixc([96, 134, 178], [16, 22, 44], n); g.fillRect(0, 0, W, H); }
// 远山：kind 'naeba' 滑雪场的大山（占大半个画面）、'plain' 平原尽头的一线雪山。base 是山脚的屏幕 y
function mountains(kind, h, base, o = {}) { g.fillStyle = h > 17 ? '#3a4870' : '#dfe6f2'; g.beginPath(); g.moveTo(0, base); g.lineTo(W * .6, base - (kind === 'naeba' ? 900 : 160)); g.lineTo(W, base); g.fill(); }
// 下雪：全片同一场雪。h 决定颜色，n 是片数，near 只画近处的大片
function snowing(t, h, o = {}) { const n = o.n || 120; g.fillStyle = 'rgba(244,247,252,.8)'; for (let i = 0; i < n; i++) { const r = 1 + rnd(i, 6) * 3; g.beginPath(); g.arc(rnd(i, 1) * W, (rnd(i, 2) * H + t * (60 + 90 * rnd(i, 4))) % H, r, 0, TAU); g.fill(); } }
// 遮挡转场：第 k 个接缝（分镜 k → k+1），p 从 -1 到 1，p = 0 是切换的那一刻。
// |p| <= .12 时必须把整个画面盖满；东西从右往左掠过，和镜头往右走一致
function wipe(k, p, t) { const w = W * 1.8, x = W / 2 - w / 2 - p * (W + w) / 2; g.fillStyle = '#20262f'; g.fillRect(x, 0, w, H); }
