// ======== 世界：雪、树、屋顶、天、远山、水、遮挡转场。只有「世界」这一位改 ========
// 坐标和别处一样：平面里 x 是世界 X，y 向下（高度 h 画在 y = -h）。KN 是这一段的画按多暗的天来画（0 白天，1 夜里）
let KN = 0;
// 整体染色：清晨背光的雪偏蓝紫、日落时偏橙。wdTinted([r,g,b], 0–1, () => { 画雪、画树 })，只在这个函数里有效。颜色固定用一个，别每帧变（树要重新烘焙）
let wdTintNow = null;
function wdTinted(rgb, a, fn) { const old = wdTintNow; wdTintNow = [rgb, a]; try { fn(); } finally { wdTintNow = old; } }
const kc = (day, night) => { const A = hex(day), Bc = hex(night), n = wdTintNow; return `rgb(${[0, 1, 2].map(i => { const v = A[i] + (Bc[i] - A[i]) * KN; return Math.round(n ? v * lerp(1, n[0][i] / 255, n[1]) : v); }).join(',')})`; };
const vg = (y0, y1, c0, c1) => { const q = g.createLinearGradient(0, y0, 0, y1); q.addColorStop(0, c0); q.addColorStop(1, c1); return q; };
const snowFill = (y0, y1) => { const q = g.createLinearGradient(0, y0, 0, y1); q.addColorStop(0, kc('#fcfdff', '#aebcdc')); q.addColorStop(.45, kc('#e9eff9', '#8c9cc6')); q.addColorStop(1, kc('#a9bcde', '#56679a')); return q; };
function smooth(pts) { g.lineTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length - 1; i++) g.quadraticCurveTo(pts[i][0], pts[i][1], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2); g.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]); }

// ---- 烘焙：重的东西只画一次，之后贴图 ----
const wdMemo = {};
function wdBake(key, w, h, ss, fn) {
  if (wdMemo[key]) return wdMemo[key];
  const c = document.createElement('canvas'); c.width = Math.ceil(w * ss); c.height = Math.ceil(h * ss); const g0 = g, k0 = KN;
  g = c.getContext('2d'); g.scale(ss, ss); g.imageSmoothingQuality = 'high'; try { fn(); } finally { g = g0; KN = k0; } return wdMemo[key] = c;
}
// 植物：按当前放大倍数烘焙，白天、夜里各一张，中间的钟点叠起来。box 是 [左, 上, 宽, 高]（局部厘米，原点在根部）
function wdPlant(key, x, y, box, fn) {
  const m = g.getTransform(), k = Math.hypot(m.a, m.b), [l, tp, w, h] = box, ss = Math.min(Math.pow(2, Math.ceil(Math.log2(Math.max(.05, k)) * 2 - .02) / 2), 2600 / Math.max(w, h)), al = g.globalAlpha;
  const im = n => wdBake(`${key}|${ss.toFixed(3)}|${n}|${SNOW_SUN}|${wdTintNow || ''}`, w, h, ss, () => { KN = n; g.translate(-l, -tp); fn(); });
  if (KN < 1) g.drawImage(im(0), x + l, y + tp, w, h);
  if (KN > 0) { g.globalAlpha = al * KN; g.drawImage(im(1), x + l, y + tp, w, h); g.globalAlpha = al; }
}

// ---- 雪 ----
// 雪都用同一套画法：把每一块当成有厚薄的东西，先算出每一点朝哪边，再按一个太阳的方向上色。朝光的暖白，背光的蓝，
// 中间一条窄而软的转折；下沿是圆的，转到底下暗下去，最底一线是地面和墙返上来的光。颗粒和闪光只落在转折那一带，近看才有。
// 形状由每一列的上沿、下沿定（top、bot 是 [[x, y]…]，x 从小到大）。算的时候用粗格子，边缘照原尺寸裁，所以又软又清楚。
// 都烘焙成图：在别人的烘焙里直接画，直接画到画面上的自己存一份
const kv = (day, night) => kc(day, night).match(/\d+/g).map(Number);
function softE(x, y, rx, ry, rgb, a, rot = 0) { g.save(); g.translate(x, y); g.rotate(rot); g.scale(rx, ry); const q = g.createRadialGradient(0, 0, 0, 0, 0, 1), c = k => `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${(a * k).toFixed(3)})`; q.addColorStop(0, c(1)); q.addColorStop(.35, c(.72)); q.addColorStop(.7, c(.22)); q.addColorStop(1, c(0)); g.fillStyle = q; g.fillRect(-1, -1, 2, 2); g.restore(); }
// 太阳在左边（-1）还是右边（1）。全片下午都在左边、人背后偏高；只有苗场的清晨在右边，由那一镜自己换
let SNOW_SUN = -1;
const snowRamp = () => { const S = [[-.5, kv('#7391cd', '#26346c')], [-.08, kv('#8dabde', '#384a86')], [.2, kv('#b1c6ea', '#5163a0')], [.36, kv('#d6e0f3', '#7082b6')], [.52, kv('#f4f1ef', '#8797c6')], [.7, kv('#fdf9f1', '#a3b2d8')], [.95, kv('#fffdf6', '#c3cfe9')], [1.3, kv('#ffffff', '#cbd6ee')]];
  const lut = new Uint8Array(256 * 3); for (let i = 0; i < 256; i++) { const v = -.5 + 1.8 * i / 255; let j = 0; while (j < S.length - 2 && v > S[j + 1][0]) j++; const k = clamp((v - S[j][0]) / (S[j + 1][0] - S[j][0])); for (let c = 0; c < 3; c++) lut[i * 3 + c] = lerp(S[j][1][c], S[j + 1][1][c], k); } return lut; };
// o：r 边缘圆过去的半径，tilt 面朝上仰几成，rough 起伏多高，wave 起伏多宽，fade 最下面多高化进地里（0 就是有底边），melt 不变透明、改成渐渐变成这个颜色（后面不是雪地时用），bounce 底下返上来的光 [白天, 夜里]
function snowBody(top, bot, seed, o) {
  const {r, tilt = .45, rough = .5, wave = r * 5, fade = 0, bounce = ['#c9d8f2', '#5f72ab']} = o, n = top.length - 1, x0 = top[0][0], x1 = top[n][0], y0 = Math.min(...top.map(p => p[1])) - 1, y1 = Math.max(...bot.map(p => p[1])) + 1, w = x1 - x0, h = y1 - y0;
  const m = g.getTransform(), ss = Math.hypot(m.a, m.b) || 1, cell = Math.max(1 / ss, r / 9, Math.sqrt(w * h / 26000)), nx = Math.ceil(w / cell) + 1, ny = Math.ceil(h / cell) + 1;
  const line = pts => { const L = new Float32Array(nx); let j = 0; for (let i = 0; i < nx; i++) { const x = x0 + i * cell; while (j < n - 1 && pts[j + 1][0] < x) j++; const [ax, ay] = pts[j], [bx, by] = pts[j + 1], k = clamp((x - ax) / ((bx - ax) || 1)); L[i] = ay + (by - ay) * (k * k * (3 - 2 * k) * .5 + k * .5); } return wdBlur(L, nx, 1, Math.round(r * .35 / cell)); };
  const Tp = line(top), Bt = line(bot), z = new Float32Array(nx * ny), f = new Float32Array(nx * ny), lip = new Float32Array(nx * ny);
  const rim = d => { const k = clamp(d / r); return Math.sqrt(k * (2 - k)); };
  for (let i = 0; i < nx; i++) { const x = x0 + i * cell, th = Math.max(.001, Bt[i] - Tp[i]), end = Math.min(x - x0, x1 - x);
    for (let j = 0; j < ny; j++) { const y = clamp(y0 + j * cell, Tp[i], Bt[i]), db = Bt[i] - y, dt = y - Tp[i], q = i + j * nx;
      // 起伏：风刮出来的坡，一边缓一边陡，斜着排，越往下越被压平
      const u = (x + (y - y0) * 1.5) / wave + seed * 7.3, v = (y - y0) / (wave * .42) + seed * 3.1, b = wdNoise(u, v), c = wdNoise(u * 2.3 + 11, v * 1.9 + 5), e = clamp(Math.min(dt * 1.6, db, end) / (r * 1.4));
      z[q] = r * (fade ? rim(dt * 1.1) * rim(end * .7) : rim(db) * rim(end * .8 + r * .1) * rim(dt * 1.6 + r * .3)) + rough * r * e * (1.5 * Math.pow(b, 1.4) + .5 * c) * 1.5; lip[q] = fade ? 0 : clamp(1 - db / (r * .24)); } }
  wdBlur(z, nx, ny, Math.max(1, Math.round(r * .16 / cell)));
  const im = wdBuf(nx, ny), d = im.data, lut = snowRamp(), bo = kv(...bounce), Lx = .62 * SNOW_SUN, Ly = -.66, Lz = .4;
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const q = i + j * nx, i0 = Math.max(0, i - 1), i1 = Math.min(nx - 1, i + 1), j0 = Math.max(0, j - 1), j1 = Math.min(ny - 1, j + 1);
    const gx = (z[i1 + j * nx] - z[i0 + j * nx]) / ((i1 - i0) * cell), gy = (z[i + j1 * nx] - z[i + j0 * nx]) / ((j1 - j0) * cell), a = -gx, b = -gy - tilt, l = 1 / Math.sqrt(a * a + b * b + 1); let v = (a * Lx + b * Ly + Lz) * l;
    if (fade) v -= .3 * clamp((y0 + j * cell - Tp[i]) / Math.max(1, Bt[i] - Tp[i])) ** 2;      // 雪堆越往脚下越朝着天光以外
    f[q] = v; const c = clamp((v + .5) / 1.8) * 255 | 0, k = lip[q] * .75, p = q * 4; for (let t = 0; t < 3; t++) d[p + t] = lerp(lut[c * 3 + t], bo[t], k);
    const al = fade ? smoother((Bt[i] - y0 - j * cell) / fade) : 1; if (o.melt) for (let t = 0; t < 3; t++) d[p + t] = lerp(o.melt[t], d[p + t], al); d[p + 3] = o.melt ? 255 : 255 * al; }
  const sc = document.createElement('canvas'); sc.width = nx; sc.height = ny; sc.getContext('2d').putImageData(im, 0, 0);
  g.save(); if (o.path) o.path(); else { g.beginPath(); g.moveTo(top[0][0], (top[0][1] + bot[0][1]) / 2); smooth(top); smooth(bot.slice().reverse()); g.closePath(); } g.clip(); g.imageSmoothingQuality = 'high'; g.drawImage(sc, x0 - cell / 2, y0 - cell / 2, nx * cell, ny * cell);
  // 颗粒：只在明暗交界和近处；背光里零星几点闪光
  if (ss > .7) { const N0 = Math.min(1400, w * h * ss * ss / 90); for (let i = 0; i < N0; i++) { const x = rnd(seed + 36, i) * w, y = rnd(seed + 37, i) * h, v = f[Math.min(nx - 1, x / cell | 0) + Math.min(ny - 1, y / cell | 0) * nx], t = Math.exp(-(((v - .36) / .14) ** 2)); if (rnd(seed + 38, i) > t) continue; const up = i % 5 < 2, s = (.45 + .6 * rnd(seed + 39, i)) / Math.min(ss, 1.6); g.globalAlpha = up ? .8 : .34; g.fillStyle = up ? kc('#ffffff', '#cfdaf2') : kc('#86a2d6', '#3a4b86'); g.fillRect(x0 + x, y0 + y, s * 1.5, s); } }
  g.restore();
}
const wdBuf = (w, h) => new ImageData(w, h);
// 把一张高度图抹匀，横竖各两遍，半径 k 格
function wdBlur(a, nx, ny, k) {
  if (k < 1) return a; const pass = (n, m, sx, sy) => { const t = new Float32Array(n); for (let j = 0; j < m; j++) { const o = j * sy; for (let i = 0; i < n; i++) t[i] = a[o + i * sx]; let s = 0; for (let i = -k; i <= k; i++) s += t[Math.min(n - 1, Math.max(0, i))]; for (let i = 0; i < n; i++) { a[o + i * sx] = s / (2 * k + 1); s += t[Math.min(n - 1, i + k + 1)] - t[Math.max(0, i - k)]; } } };
  for (let q = 0; q < 2; q++) { pass(nx, ny, 1, nx); if (ny > 1) pass(ny, nx, nx, 1); } return a;
}
// 任意外形的雪：path 画外形，th 是雪有多厚，[x0, x1, y0, y1] 是范围。逐列找出上沿、下沿，再照上面的办法画
let snowProbe = null;
function snowSkin(path, th, x0, x1, y0, y1, seed) {
  const c = snowProbe || (snowProbe = document.createElement('canvas').getContext('2d')), keep = g, n = Math.max(12, Math.min(64, Math.round((x1 - x0) / Math.max(2, th * .3)))), m = 48, top = [], bot = [];
  g = c; try { path(); } finally { g = keep; }
  for (let i = 0; i <= n; i++) { const x = lerp(x0, x1, i / n); let a = null, b = null; for (let j = 0; j <= m; j++) { const y = lerp(y0, y1, j / m); if (c.isPointInPath(x, y)) { if (a === null) a = y; b = y; } } if (a !== null) { top.push([x, a]); bot.push([x, b + .01]); } }
  if (top.length < 3) return; const q = bot.slice(2, -2).map(p => p[1]), flat = q.length > 2 && Math.max(...q) - Math.min(...q) < (y1 - y0) * .03;      // 平底的是坐在地上的一堆，底边化进地里
  snowBody(top, bot, seed, {fade: flat ? (y1 - y0) * .5 : 0, melt: flat && kv('#eef3fb', '#5a6ba4'), r: Math.min(th * (flat ? 2 : .7), (y1 - y0) * .45), tilt: .4, rough: .6, wave: Math.max(th * 4, (x1 - x0) * .4), path});
}
// 直接画到画面上的，按放大倍数存一张；在烘焙里的就不再存
function snowPut(key, box, fn) {
  if (g.canvas.width !== W || g.canvas.height !== H) return fn();
  const m = g.getTransform(), k = Math.hypot(m.a, m.b), [l, tp, w, h] = box, ss = Math.min(Math.pow(2, Math.ceil(Math.log2(Math.max(.05, k)) * 2 - .02) / 2), 2600 / Math.max(w, h)), n = Math.round(KN * 8) / 8;
  g.drawImage(wdBake(`snow${key}|${ss.toFixed(3)}|${n}|${SNOW_SUN}|${wdTintNow || ''}`, w, h, ss, () => { KN = n; g.translate(-l, -tp); fn(); }), l, tp, w, h);
}
// 雪面的高低：一道长的起伏，加几处小鼓包，左右不对称。u 是 0–1，返回 0.6–1.15 左右
const snowLump = (u, w, th, seed) => .84 + .12 * Math.sin(u * 4.3 + seed * 1.7) + .1 * Math.sin(u * w / Math.max(30, th * 4.6) + seed * 2.9) + .05 * Math.sin(u * w / Math.max(12, th * 1.7) + seed);
const capEnd = (u, w, r) => { const k = clamp(Math.min(u, 1 - u) * w / r); return Math.sqrt(k * (2 - k)); };      // 两头圆圆地收掉，圆的半径是 r
const spread = (x0, x1, r, st) => { const w = x1 - x0, a = [], e = Math.min(r, w / 2); for (const k of [0, .03, .12, .28, .52, .8]) a.push(x0 + e * k); const n = Math.max(1, Math.round((w - 2 * e) / st)); for (let i = 0; i <= n; i++) a.push(x0 + e + (w - 2 * e) * i / n); for (const k of [.8, .52, .28, .12, .03, 0]) a.push(x1 - e * k); return a; };
// 积雪：盖在一条横边上，两头圆，前面垂出一道厚唇
function snowK(x0, x1, y, th = 14, seed = 0) {
  const a = x0 - th * .25, b = x1 + th * .25, w = b - a, xs = spread(a, b, th * .9, Math.max(6, th * .8)), top = [], bot = [];
  for (const x of xs) { const u = (x - a) / w, e = capEnd(u, w, th * .9), hang = th * (.16 + .2 * wdNoise(x / (th * 2.2) + seed * 5.1, seed)), mid = y - th * .3; top.push([x, lerp(mid, y - th * 1.02 * snowLump(u, w, th, seed), e)]); bot.push([x, lerp(mid, y + hang, e)]); }
  snowPut(`K${x0}|${x1}|${y}|${th}|${seed}`, [a - 2, y - th * 1.5, w + 4, th * 2.3], () => { g.save(); g.translate(0, th * .16); g.globalAlpha *= .3; g.beginPath(); g.moveTo(...bot[0]); smooth(bot); g.lineTo(b, y - th * .3); g.lineTo(a, y - th * .3); g.closePath(); g.fillStyle = 'rgb(14,20,48)'; g.fill(); g.restore(); snowBody(top, bot, seed, {r: th * .7, tilt: .35, rough: .5, wave: th * 5}); });
}
// 一团团的雪堆（墙脚、路边、树下）：背光的一侧转蓝，脚下没有底边，慢慢化进地里
function driftK(x0, x1, y, h, seed = 0) {
  const w = x1 - x0, n = Math.max(12, Math.min(60, Math.round(w / Math.max(5, h * .3)))), top = [], bot = [], ap = Math.min(h * .34, 26);
  for (let i = 0; i <= n; i++) { const u = i / n, x = lerp(x0, x1, u), e = Math.pow(Math.sin(u * Math.PI), .75); top.push([x, y - h * e * (.66 + .26 * Math.sin(u * w / (h * 2.6) + seed * 2.1) + .16 * wdNoise(x / (h * .9) + seed * 3.7, seed))]); bot.push([x, y + 1 + ap * Math.pow(Math.sin(u * Math.PI), .5)]); }
  snowPut(`D${x0}|${x1}|${y}|${h}|${seed}`, [x0 - 1, y - h * 1.15, w + 2, h * 1.2 + ap + 2], () => snowBody(top, bot, seed, {r: h * .8, tilt: .35, rough: .6, wave: h * 2.6, fade: ap * 1.25}));
}
// 开阔的雪地：风刮出来的浅脊，几道一组斜着排。朝光一侧一线亮，脊的那一边忽然暗下去，再慢慢化开。都钉在地面上，跟镜头走。
// z0–z1 前后范围，skip 这一段是路不画；dark lite 是背光、受光的颜色
const fieldSpr = {};
function snowField(z0, z1, dark, lite, a = 1, skip) {
  const spr = v => fieldSpr[v + dark + lite] || (fieldSpr[v + dark + lite] = wdBake(`field${v}|${dark}|${lite}`, 384, 96, 1, () => {
    const im = wdBuf(384, 96), d = im.data; for (let x = 0; x < 384; x++) for (let y = 0; y < 96; y++) { let A = 0, B = 0;
      for (let q = 0; q < 3; q++) { const cx = [150, 236, 120][(q + v) % 3], wd = [140, 105, 80][q], u = (x - cx) / wd; if (Math.abs(u) >= 1) continue; const env = Math.pow(1 - u * u, 1.2), ry = 18 + q * 24 + 7 * Math.sin(x / 47 + v * 2.2 + q) + 4 * wdNoise(x / 23, v * 9 + q), dy = y - ry; if (dy >= 0) A = Math.max(A, env * smoother(dy / 2.2) * Math.pow(1 - clamp(dy / (12 + 26 * env)), 1.5)); else B = Math.max(B, env * Math.pow(1 - clamp(-dy / 7), 2)); }
      const p = (x + y * 384) * 4, t = A + B * (1 - A), k = t ? A / t : 0; for (let c = 0; c < 3; c++) d[p + c] = lerp(lite[c], dark[c], k); d[p + 3] = 255 * Math.max(A * .8, B * .6); }
    const sc = document.createElement('canvas'); sc.width = 384; sc.height = 96; sc.getContext('2d').putImageData(im, 0, 0); g.drawImage(sc, 0, 0); }));
  const al = g.globalAlpha, st = 760, sz = 250, near = Math.max(z0, CAM.z + 150);
  for (let row = Math.floor(z1 / sz); row * sz > near; row--) { const half = W / 2 / kZ(row * sz) + 460; for (let c = Math.floor((CAM.x - half) / st); c <= (CAM.x + half) / st; c++) {
    const r = rnd(c * 7 + 3, row), q = rnd(row * 5 + 1, c), z = row * sz + 150 * q, X = (c + r) * st; if (z <= near || skip && z > skip[0] && z < skip[1]) continue;
    const k = kZ(z), x = SX(X, z), y = SY(0, z), w = (210 + 230 * q) * k, h = Math.min(w * .42, (SY(0, z - 95) - y) * 1.5); if (y - h > H || h < 2) continue;
    g.globalAlpha = al * a * (.6 + .4 * r) * clamp((z - near) / 340); g.drawImage(spr(Math.floor(q * 3)), x - w, y - h * .4, w * 2, h);
    if (k > .6) for (let i = 0; i < 9; i++) { const px = x + (rnd(row + i, c) - .5) * w * 1.7, py = y + (rnd(c + i, row) - .3) * h * 1.1; g.globalAlpha = al * a * (i % 3 ? .4 : .95); g.fillStyle = `rgb(${i % 3 ? dark : lite})`; g.fillRect(px, py, 1.1 + .9 * k, .8 + .7 * k); } } }
  g.globalAlpha = al;
}
// 雪地上的长影子：从 (X, Z) 的脚下往光的反方向拖出去，顺着雪的起伏轻轻弯，越远越宽越淡。len 多长，w 多宽（厘米），dz 往里（正）还是往镜头（负）斜多少
function snowCast(X, Z, len, w, rgb, a = .4, dz = .35) {
  const n = 18, near = CAM.z + 110, ln = Math.hypot(1, dz), ux = -SNOW_SUN / ln, uz = dz / ln, at = k => { const q = len * k * ln, x = X + ux * q, zz = Z + uz * q, b = 11 * Math.sin(x / 83 + zz / 140) + 6 * Math.sin(x / 31 + zz / 47); return [x - uz * b, zz + ux * b]; };
  let k0 = 0; while (k0 < 1 && at(k0)[1] - w < near) k0 += .02; if (k0 >= .97) return;
  const p0 = at(k0), p1 = at(1), sx = SX(...p0), sy = SY(0, p0[1]), ex = SX(...p1), ey = SY(0, p1[1]); if (Math.max(sx, ex) < -200 || Math.min(sx, ex) > W + 200) return;
  for (let pass = 0; pass < 3; pass++) { const L = [], R = [];
    for (let i = 0; i <= n; i++) { const k = lerp(k0, 1, i / n), [x, zz] = at(k), hw = w / 2 * (1 + .25 * k) * [1 + .9 * k, 1, 1 - .5 * k][pass]; L.push([SX(x + uz * hw, zz - ux * hw), SY(0, zz - ux * hw)]); R.push([SX(x - uz * hw, zz + ux * hw), SY(0, zz + ux * hw)]); }
    const c = k => `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${(a * k * [.3, .4, .45][pass]).toFixed(3)})`, q = g.createLinearGradient(sx, sy, ex, ey); q.addColorStop(0, c(1 - k0 * .4)); q.addColorStop(.6, c(.7)); q.addColorStop(1, c(0));
    g.fillStyle = q; g.beginPath(); g.moveTo(...L[0]); smooth(L); smooth(R.reverse()); g.closePath(); g.fill(); }
}
// 朝着街的瓦屋顶：上面盖着厚雪，檐口露出一两排瓦，雪从檐边鼓出来，挂几根冰柱
function roofK(x0, x1, y, rise, o = {}) {
  const {c = '#30343d', th = 22, seed = 0, eave = 9} = o, sl = rise * .25, w = x1 - x0;
  g.fillStyle = vg(y - rise, y, c, '#1a1d24'); g.beginPath(); g.moveTo(x0 - 14, y); g.lineTo(x0 + sl, y - rise); g.lineTo(x1 - sl, y - rise); g.lineTo(x1 + 14, y); g.closePath(); g.fill();
  const n = Math.max(4, Math.round(w / 17)), tw = (w + 28) / n;
  for (let i = 0; i < n; i++) { const x = x0 - 14 + i * tw; g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.moveTo(x, y); g.lineTo(lerp(x, (x0 + x1) / 2, .12), y - rise * .42); g.lineTo(lerp(x + 3, (x0 + x1) / 2, .12), y - rise * .42); g.lineTo(x + 3, y); g.fill(); g.fillStyle = 'rgba(170,186,216,.13)'; g.fillRect(x + tw * .45, y - rise * .2, 2, rise * .2); }
  g.fillStyle = '#12141a'; g.fillRect(x0 - 14, y, w + 28, eave); g.fillStyle = '#2a2e37'; for (let i = 0; i <= n; i++) { g.beginPath(); g.arc(x0 - 14 + i * tw, y + eave * .35, Math.min(5, eave * .5), 0, TAU); g.fill(); }
  // 雪比屋脊高出一点，两端是圆的；前沿一道厚唇，高低慢慢变，有一处滑掉了，露出瓦
  const t = th * .85, a = x0 - 8, bb = x1 + 8, ww = bb - a, R = Math.min(ww * .22, rise * .55 + t), xs = spread(a, bb, R, Math.max(9, t * .7)), top = [], bot = [], slid = .2 + .6 * rnd(seed, 60), lipR = Math.min(t * 1.05, (rise + t) * .34);
  for (const x of xs) { const u = (x - a) / ww, e = capEnd(u, ww, R), gap = Math.exp(-(((u - slid) * ww / (t * 2.2 + 14)) ** 2)), lo = y - rise * (.1 + .16 * wdNoise(x / (t * 3.2) + seed * 4.3, seed) + .2 * gap); const mid = lo - rise * .28; top.push([x, lerp(mid, y - rise - t * snowLump(u, ww, t, seed), e)]); bot.push([x, lerp(mid, lo, Math.pow(e, .6))]); }
  snowPut(`R${x0}|${x1}|${y}|${rise}|${th}|${seed}`, [a - 2, y - rise - t * 1.5, ww + 4, rise + t * 2.2], () => {
    const under = (dy, al) => { g.save(); g.translate(0, dy); g.beginPath(); g.moveTo(...bot[0]); smooth(bot); g.lineTo(bb, y - rise * .5); g.lineTo(a, y - rise * .5); g.closePath(); g.fillStyle = `rgba(8,12,30,${al})`; g.fill(); g.restore(); }; under(t * .42, .22); under(t * .24, .34);      // 雪压在瓦上的影子
    snowBody(top, bot, seed, {r: lipR, tilt: .45, rough: .8, wave: Math.max(90, t * 8), bounce: ['#cfdcf3', '#8d7f9e']}); });
  g.fillStyle = kc('#dbe8f8', '#7d8fbd'); for (let i = 0; i < w / 60; i++) { const x = lerp(x0, x1, rnd(seed + 8, i)), l = 5 + 13 * rnd(seed + 9, i); g.globalAlpha = .75; g.beginPath(); g.moveTo(x - 1.6, y + eave); g.lineTo(x, y + eave + l); g.lineTo(x + 1.6, y + eave); g.fill(); } g.globalAlpha = 1;
}

// ---- 树 ----
// 一簇枝叶压着一团雪：杉、松、近景的枝都由它堆出来。中心 (cx, cy)，半宽 rx，厚 ry，rot 往下垂的斜度
function wdPad(cx, cy, rx, ry, rot, seed, o) {
  const {fol, deep, tip, snow = 1, pine = false} = o; g.save(); g.translate(cx, cy); g.rotate(rot);
  const n = Math.max(7, Math.round(rx / ry * (pine ? 3.4 : 5.2))), top = u => -ry * .62 * Math.pow(Math.max(0, 1 - u * u), .55);
  g.fillStyle = vg(-ry * .6, ry * .95, fol, deep); g.beginPath(); g.moveTo(-rx, ry * .1); for (let i = 0; i <= 10; i++) { const u = i / 5 - 1; g.lineTo(u * rx, top(u)); }
  for (let i = n; i > 0; i--) { const u0 = i / n * 2 - 1, u1 = (i - 1) / n * 2 - 1, um = (u0 + u1) / 2, l = ry * (pine ? .3 + .44 * rnd(seed, i) : .46 + .5 * rnd(seed, i) ** 2 + .22 * Math.sin(um * 4 + seed)) * Math.pow(1 - um * um * .75, .6); g.quadraticCurveTo(lerp(u0, um, .3) * rx, l * .55, (um + .1 * Math.sign(um)) * rx, l); g.quadraticCurveTo(lerp(u1, um, .3) * rx, l * .4, u1 * rx, ry * (pine ? .08 + .16 * rnd(seed + 2, i) : .3 + .16 * rnd(seed + 2, i))); }
  g.closePath(); g.fill();
  g.strokeStyle = tip; g.lineCap = 'round'; g.lineWidth = Math.max(.5, ry * .045);
  if (pine) { const m = Math.round(rx / ry * 7); for (let i = 0; i < m; i++) { const u = (i + rnd(seed + 5, i)) / m * 2 - 1, bx = u * rx * .95, by = ry * (.28 * rnd(seed + 6, i) - .1) + top(u) * .3; g.strokeStyle = i % 3 ? deep : tip; g.beginPath(); for (let q = 0; q < 7; q++) { const a = Math.PI * (.08 + .84 * q / 6) * -1 + u * .5, L = ry * (.34 + .2 * rnd(seed + i, q)); g.moveTo(bx, by); g.lineTo(bx + Math.cos(a) * L, by - Math.sin(a) * L * .75); } g.stroke(); } }
  else for (let i = 0; i < n * 1.6; i++) { const u = rnd(seed + 5, i) * 1.8 - .9, y0 = ry * (.05 + .2 * rnd(seed + 6, i)); g.globalAlpha = .55; g.beginPath(); g.moveTo(u * rx, y0); g.quadraticCurveTo(u * rx * 1.04, y0 + ry * .2, u * rx * 1.08, y0 + ry * (.22 + .25 * rnd(seed + 7, i))); g.stroke(); }
  g.globalAlpha = 1;
  if (snow > .02) { const m = Math.max(4, Math.round(rx / ry * 2.2)), a = [], b = [], s0 = .9 + .06 * rnd(seed, 21), th = ry * (.16 + .44 * snow);
    for (let i = 0; i <= m; i++) { const u = (i / m * 2 - 1) * s0; a.push([u * rx, top(u) - th * Math.pow(Math.max(0, 1 - (u / s0) ** 2), .4) * (.75 + .5 * rnd(seed + 11, i))]); b.push([u * rx * .98, top(u) * .45 + ry * (.02 + .34 * rnd(seed + 12, i)) * snow]); }
    const path = () => { g.beginPath(); g.moveTo(...b[0]); smooth(a); smooth(b.slice().reverse()); g.closePath(); };
    // 底下和背光的一头是蓝的，亮的一层朝太阳那边错开，中间过一道浅的
    path(); g.fillStyle = vg(-ry * .62 - th, ry * .3, kc('#a9c0e8', '#4d5f9b'), kc('#7f9cd6', '#2f3f7c')); g.fill(); g.save(); path(); g.clip();
    for (const [k, c] of [[.3, ['#cfdcf3', '#6b7db2']], [.5, ['#f1f1f3', '#90a0cc']], [.72, ['#fffcf4', '#b0bfe0']]]) { g.save(); g.translate(SNOW_SUN * rx * .1 * k, -(th + ry * .3) * k * .62); path(); g.fillStyle = kc(...c); g.fill(); g.restore(); } g.restore(); }
  g.restore();
}
// 杉树：一根直干，枝往外伸、往下垂，一簇簇压着雪，左右不对称，往上越来越短
function cedarK(x, y, h, seed = 0, dark = '#1f3340') {
  h = Math.round(h * 2) / 2;
  wdPlant(`cedar${h}|${seed}|${dark}`, x, y, [-h * .36, -h * 1.05, h * .72, h * 1.08], () => {
    const D = kc(dark, '#141f2c'), deep = kc(fMixHex(dark, '#0c1722', .5), '#0a111b'), tip = kc(fMixHex(dark, '#7ba39a', .4), '#2c4356'), lean = (rnd(seed, 71) - .5) * h * .03, n = clamp(Math.round(7 + h / 75), 7, 15);
    fP([[-h * .02, 0], [-h * .012, -h * .4, lean - h * .003, -h * .98], [lean + h * .003, -h * .98], [h * .012, -h * .4, h * .02, 0]], kc('#40302a', '#1a1720'));
    for (let i = 0; i < n; i++) { const k = i / (n - 1), yy = -h * (.13 + .8 * Math.pow(k, .92)), R = h * (.25 * Math.pow(1 - k, .78) + .022) * (.86 + .28 * rnd(seed, i)), ry = h * (.056 * (1 - k) + .024) * (.9 + .3 * rnd(seed, i + 20)), cx = lean * k;
      const ps = [[-.62, .42, .62, .9], [.62, .42, .62, .9], [-.24, .58, .5, 1], [.3, .6, .48, 1], [.02, .74, .42, 1.05]];
      ps.forEach(([u, dy, rw, m], j) => { const s = seed * 13 + i * 7 + j, l = .78 + .44 * rnd(s, 1), skip = rnd(s, 2) < .1 && j < 4; if (skip) return; wdPad(cx + u * R * l, yy + R * dy * .5 * (.8 + .4 * rnd(s, 3)), R * rw * l, ry * m, u * .72 * (.7 + .6 * rnd(s, 4)), s, {fol: j < 2 ? deep : D, deep, tip, snow: .22 + .62 * rnd(s, 5)}); }); }
    wdPad(lean, -h * .965, h * .02, h * .034, 0, seed + 99, {fol: D, deep, tip, snow: .9});
  });
}
const fMixHex = (a, b, k) => { const A = hex(a), B = hex(b); return '#' + [0, 1, 2].map(i => Math.round(lerp(A[i], B[i], k)).toString(16).padStart(2, '0')).join(''); };
// 一段会弯、会变细的枝：p 是经过的点 [x, y, 粗]，雪只落在朝上的一侧
function wdLimb(p, col, snow = 0, seed = 0) {
  const s = wdSpline(p, 8), L = [], R = [], U = []; s.forEach(([x, y, w], i) => { const [a, b] = s[Math.max(0, i - 1)], [c, d] = s[Math.min(s.length - 1, i + 1)], l = Math.hypot(c - a, d - b) || 1, nx = -(d - b) / l, ny = (c - a) / l; L.push([x + nx * w / 2, y + ny * w / 2]); R.push([x - nx * w / 2, y - ny * w / 2]); U.push(Math.abs(nx) < .82 ? 1 : 0); });
  g.fillStyle = col; g.beginPath(); g.moveTo(...L[0]); L.forEach(q => g.lineTo(...q)); R.slice().reverse().forEach(q => g.lineTo(...q)); g.closePath(); g.fill();
  if (snow) { g.strokeStyle = kc('#f2f6fd', '#97a7cf'); g.lineCap = 'round'; for (let i = 2; i < s.length; i++) { if (!U[i] || rnd(seed, i) < .14) continue; const a = L[i - 1][1] < R[i - 1][1] ? L[i - 1] : R[i - 1], b = L[i][1] < R[i][1] ? L[i] : R[i], w = Math.max(.7, s[i][2] * .5 * snow); g.lineWidth = w; g.beginPath(); g.moveTo(a[0], a[1] - w * .2); g.lineTo(b[0], b[1] - w * .2); g.stroke(); } }
}
// 落了叶的树：枝弯着往上长，越分越细，最外面是一层细枝，雪停在朝上的一侧
function bareK(x, y, h, seed = 0, c = '#2b2523') {
  h = Math.round(h * 2) / 2;
  wdPlant(`bare${h}|${seed}|${c}`, x, y, [-h * .62, -h * 1.1, h * 1.24, h * 1.13], () => {
    const col = kc(c, fMixHex(c, '#1c2440', .7)), fine = kc(fMixHex(c, '#8c8a96', .3), '#39456c');
    const rec = (x0, y0, a, len, w, d, s) => {
      const bend = (rnd(s, 1) - .5) * .5, xm = x0 + Math.sin(a + bend) * len * .5, ym = y0 - Math.cos(a + bend) * len * .5, x1 = x0 + Math.sin(a) * len, y1 = y0 - Math.cos(a) * len;
      if (d < 2) { g.strokeStyle = fine; g.lineWidth = Math.max(.45, w * .8); g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(xm, ym, x1, y1); g.stroke(); if (d === 1 && Math.abs(a) > .5) { g.strokeStyle = kc('#eef3fc', '#8494c0'); g.lineWidth = Math.max(.5, w * .55); g.beginPath(); g.moveTo(x0, y0 - w * .4); g.quadraticCurveTo(xm, ym - w * .4, x1, y1 - w * .4); g.stroke(); } }
      else wdLimb([...(d === 5 ? [[x0, y0 + 2, w * 2.1], [lerp(x0, xm, .16), lerp(y0, ym, .16), w * 1.25], [lerp(x0, xm, .4), lerp(y0, ym, .4), w * 1.02]] : [[x0, y0, w]]), [xm, ym, w * .85], [x1, y1, w * .68]], col, Math.abs(a) > .3 ? .9 : 0, s);
      if (!d) return; const m = d > 4 ? 3 : 2 + (rnd(s, 2) > .5 ? 1 : 0);
      for (let i = 0; i < m; i++) { const u = m === 1 ? 0 : i / (m - 1) * 2 - 1, at = d > 1 ? 1 : .55 + .45 * rnd(s, i + 30); rec(lerp(x0, x1, at), lerp(y0, y1, at), a * .82 + u * (.42 + .22 * rnd(s, i + 3)) + (rnd(s, i + 6) - .5) * .22, len * (.62 + .2 * rnd(s, i + 9)), w * (.52 + .16 * rnd(s, i + 12)), d - 1, s * 3.1 + i * 5.3 + d); }
    };
    rec(0, 0, (rnd(seed, 9) - .5) * .12, h * .3, h * .046, 5, seed + 3); driftK(-h * .1, h * .11, 2, h * .022, seed);
  });
}
// 松树：干斜着、扭着长，枝往一边伸得更远，一层层平平的松针上压着雪；yuki：从顶上的柱子拉到枝头的雪吊绳
function pineK(x, y, h, seed = 0, yuki = false) {
  h = Math.round(h * 2) / 2;
  wdPlant(`pine${h}|${seed}|${+yuki}`, x, y, [-h * .74, -h * 1.24, h * 1.48, h * 1.28], () => {
    const dir = rnd(seed, 1) > .5 ? 1 : -1, bark = kc('#4b382f', '#1d1a22'), fol = kc('#3a5a4b', '#17292f'), deep = kc('#1c332f', '#0b161e'), tip = kc('#7c9a72', '#31505a');
    const tk = [[-dir * h * .004, 5, h * .1], [0, -h * .03, h * .08], [dir * h * .045, -h * .14, h * .064], [-dir * h * .07, -h * .36, h * .054], [dir * h * .03, -h * .58, h * .04], [-dir * h * .02, -h * .8, h * .02]], sp = wdSpline(tk, 10), on = u => sp[Math.round(clamp(u) * (sp.length - 1))];
    const br = [[.40, -1, .46], [.46, 1, .60], [.60, -1, .50], [.68, 1, .40], [.80, -1, .33], [.86, 1, .27], [.98, -1, .12]], pads = [];
    br.forEach(([u, s, len], i) => { const d = s * dir, L = h * len * (.85 + .3 * rnd(seed, i + 10)), [bx, by, bw] = on(u), rise = h * (.03 + .05 * rnd(seed, i + 20)), ex = bx + d * L, ey = by - rise + h * .045 * (len > .4 ? 1 : 0); wdLimb([[bx, by, bw * .62], [bx + d * L * .32, by - rise * 1.1, bw * .46], [bx + d * L * .66, by - rise * .5, bw * .34], [ex - d * L * .08, ey, bw * .16]], bark, 0, i);
      const w = h * (.105 + .1 * len); pads.push([ex - d * w * .35, ey - h * .012, w * 1.05, seed + i * 3, d], [bx + d * L * .52, by - rise * 1.2 - h * .045, w * 1.12, seed + i * 3 + 1, d]); if (len > .38) pads.push([bx + d * L * .22, by - rise - h * .012, w * .8, seed + i * 3 + 2, d], [bx + d * L * .8, ey + h * .045, w * .72, seed + i * 3 + 50, d]); });
    wdLimb(tk, bark); g.save(); g.lineCap = 'round'; for (let i = 0; i < 46; i++) { const [bx, by, bw] = on(rnd(seed, i + 100) * .8), o = (rnd(seed, i + 150) - .5) * bw * .7; g.strokeStyle = o > 0 ? kc('#7b6050', '#332d3c') : kc('#2b201c', '#100f16'); g.lineWidth = h * .004; g.beginPath(); g.moveTo(bx + o, by); g.quadraticCurveTo(bx + o + bw * .1, by - h * .012, bx + o * .9, by - h * .024); g.stroke(); } g.restore();
    const [ax, ay] = on(1); pads.push([ax, ay - h * .02, h * .12, seed + 77, 1], [ax + dir * h * .05, ay + h * .05, h * .13, seed + 78, 1]);
    driftK(-h * .13, h * .14, 3, h * .03, seed); pads.sort((a, b) => a[1] - b[1] + (a[2] - b[2]) * .1).reverse(); pads.forEach(([px, py, w, s, d]) => wdPad(px, py, w, h * (.044 + .018 * rnd(s, 1)), d * .05 + (rnd(s, 2) - .5) * .12, s, {fol, deep, tip, pine: true, snow: .7 + .4 * rnd(s, 3)}));
    if (yuki) { const px = ax * .4, topY = -h * 1.14, straw = kc('#e2c687', '#7d7466'); g.fillStyle = kc('#8a6b45', '#3a3236'); g.fillRect(px - h * .007, topY, h * .014, h * .42);
      const ends = pads.filter(p => p[1] > ay + h * .04).flatMap(([a, b, w]) => [[a - w * .85, b], [a - w * .15, b - h * .02], [a + w * .5, b - h * .01], [a + w * .92, b]]).sort((a, b) => a[0] - b[0]);
      ends.forEach(([ex, ey], i) => { g.strokeStyle = straw; g.globalAlpha = .55 + .4 * (i % 2); g.lineWidth = h * .0026; g.beginPath(); g.moveTo(px, topY + h * .02); g.quadraticCurveTo((px + ex) / 2, (topY + ey) / 2 + h * .006, ex, ey); g.stroke(); }); g.globalAlpha = 1;
      fP([[px - h * .02, topY + h * .05], [px - h * .008, topY + h * .01, px, topY - h * .045], [px + h * .008, topY + h * .01, px + h * .02, topY + h * .05]], straw); g.fillStyle = kc('#a98750', '#4d463f'); g.fillRect(px - h * .012, topY + h * .012, h * .024, h * .007); snowK(px - h * .014, px + h * .014, topY + h * .004, h * .02, seed); }
  });
}
// 近处伸进画面的一根枝：从 (x, y) 往右伸 len（负数往左），kind 'pine' 或 'cedar'
// o：snow 压着多少雪 0–1（按 0.2 一档）；rot 整根的斜度；sag 被雪压弯多少（默认 .16）。雪掉下来时：snow 变小，rot 往上弹一下
function wdBranch(kind, x, y, len, seed = 0, o = {}) {
  const {snow = 1, rot = 0, sag = .16} = o, L = Math.round(Math.abs(len)), sn = Math.round(snow * 5) / 5; g.save(); g.translate(x, y); if (len < 0) g.scale(-1, 1); g.rotate(rot);
  wdPlant(`br${kind}${L}|${seed}|${sn}|${sag}`, 0, 0, [-L * .06, -L * .3, L * 1.2, L * .75], () => {
    const pine = kind === 'pine', fol = pine ? kc('#3a5a4b', '#17292f') : kc('#2b4a4c', '#16252f'), deep = pine ? kc('#1c332f', '#0b161e') : kc('#152a33', '#0a121b'), tip = pine ? kc('#7c9a72', '#31505a') : kc('#6d938a', '#2f4a58'), bark = kc('#4b382f', '#1d1a22');
    const f = u => [u * L, L * sag * u * u - L * .03 * Math.sin(u * Math.PI)]; wdLimb([0, .33, .66, 1].map(u => [...f(u), L * .045 * (1 - u * .8)]), bark, sn * .8, seed);
    const n = 9, ps = []; for (let i = 0; i < n; i++) { const u = .16 + .84 * i / (n - 1), s = i % 2 ? 1 : -1, [px, py] = f(u); ps.push([px + L * .02, py + L * (pine ? (s > 0 ? .03 : -.04) : (s > 0 ? .055 : .0)), L * (.15 + .05 * rnd(seed, i)) * (1.1 - .45 * u), L * (pine ? .05 : .06) * (1.15 - .4 * u), (pine ? .06 : .3) + sag * u + s * .12, seed * 5 + i, s]); }
    ps.sort((a, b) => a[6] - b[6]).forEach(([a, b, c, d, e, s]) => wdPad(a, b, c, d, e, s, {fol, deep, tip, pine, snow: sn * (.45 + .4 * rnd(s, 3))}));
  }); g.restore();
}
// 电线杆和下垂的电线
function poleK(x, h = 380) { fR(x - 5, -h, 10, h, '#3b3d44'); fR(x - 40, -h + 26, 80, 6, '#3b3d44'); fR(x - 30, -h + 60, 60, 5, '#3b3d44'); fR(x + 7, -h + 92, 18, 30, '#4a4d55'); snowK(x - 42, x + 42, -h + 26, 7, x); snowK(x - 7, x + 7, -h, 6, x + 1); }
function wiresK(x0, x1, y, sag = 30) { g.strokeStyle = 'rgba(30,32,40,.7)'; g.lineWidth = 1.8; for (const dy of [26, 60]) { g.beginPath(); g.moveTo(x0, y + dy); g.quadraticCurveTo((x0 + x1) / 2, y + dy + sag * 2, x1, y + dy); g.stroke(); } }

// ======== 天 ========
// 一天的颜色只在这张表里：[钟点, 天的五段（上→地平线）, 云暗面, 云亮面, 雪受光, 雪背光, 远处的雾]
const WD_DAY = [
  [0,    ['#040a20', '#081432', '#0e1f48', '#18305e', '#27406e'], '#14223f', '#243a62', '#8fa2cc', '#33446e', '#22365f'],
  [5,    ['#0b1434', '#142250', '#28386e', '#4c5486', '#77709a'], '#2a3560', '#5a5f8c', '#9fabd2', '#46568a', '#55608c'],
  [6.2,  ['#1a2c5e', '#31488a', '#6469a2', '#b48aa8', '#eba88f'], '#63638f', '#e79c94', '#f3b3a2', '#56699f', '#c99aa8'],
  [7.4,  ['#27477f', '#456ba4', '#838fc0', '#dfa9ae', '#ffc99c'], '#8a87b6', '#ffc3a6', '#ffcfae', '#7087bd', '#efbfae'],
  [8.6,  ['#275a9b', '#437fba', '#84aed6', '#cfd6e0', '#fbe2c6'], '#adbbd8', '#fff0de', '#fff0dd', '#8ba7d4', '#e9dcd2'],
  [12,   ['#17589f', '#3383c6', '#72b3e0', '#b6dcf0', '#e2f2f6'], '#accbe6', '#ffffff', '#ffffff', '#a9c4e6', '#d3e8f3'],
  [14,   ['#1d5a9d', '#3c86c0', '#83b8da', '#cbe0e2', '#f5ecd4'], '#b5cadd', '#fffaec', '#fffaf0', '#a6bfe0', '#e4e4da'],
  [15.4, ['#27518d', '#4f7cb0', '#a2aec2', '#eacda6', '#fbd092'], '#a79fb8', '#ffe2b4', '#ffe6c0', '#93a3cc', '#efcfae'],
  [16.3, ['#2c2964', '#5b4a90', '#bd7496', '#f6975f', '#ffc465'], '#85598a', '#ffb56e', '#ffc58c', '#7a7ab2', '#f2a67c'],
  [17,   ['#201d54', '#412f78', '#97467e', '#ea654c', '#ffa249'], '#53397a', '#ff8152', '#ff9f70', '#5a5a98', '#d26f6a'],
  [17.8, ['#111a46', '#252a64', '#4f3876', '#984c70', '#dd7a58'], '#352d60', '#b95878', '#c08a9c', '#47508a', '#805078'],
  [19,   ['#081232', '#0e1c48', '#182c62', '#2a3e78', '#4a5484'], '#1a284f', '#33467c', '#a3b2d8', '#3e4f7e', '#35467a'],
  [22,   ['#050b22', '#091535', '#0f214b', '#1a3262', '#294473'], '#142342', '#263c66', '#93a6d0', '#364873', '#243963'],
  [24,   ['#040a20', '#081432', '#0e1f48', '#18305e', '#27406e'], '#14223f', '#243a62', '#8fa2cc', '#33446e', '#22365f'],
].map(k => [k[0], [...k[1], ...k.slice(2)].map(c => hex(c).slice(0, 3))]);
const wdHour = h => ((h % 24) + 24) % 24;            // 可以传 23 → 31.2，表示走过半夜到第二天早上
const wdRgb = (c, a = 1) => `rgba(${c.map(Math.round).join(',')},${a})`;
const wdLerp = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
const wdStep = (x, a, b) => ease(clamp((x - a) / (b - a)));
// 某一刻的整套颜色，都是 [r,g,b]。分镜给自己的东西配色时可以直接取
function wdTone(h) {
  h = wdHour(h); let i = 0; while (i < WD_DAY.length - 2 && h >= WD_DAY[i + 1][0]) i++;
  const [h0, a] = WD_DAY[i], [h1, b] = WD_DAY[i + 1], c = a.map((v, j) => wdLerp(v, b[j], clamp((h - h0) / (h1 - h0))));
  return {sky: c.slice(0, 5), cloudDark: c[5], cloudLit: c[6], snowLit: c[7], snowDark: c[8], haze: c[9], night: h < 12 ? 1 - wdStep(h, 4.8, 6.6) : wdStep(h, 17, 19)};
}
// 平滑噪声（固定的格点，不用随机数）
const WD_N = Float32Array.from({length: 65536}, (_, i) => rnd(i & 255, 700 + (i >> 8)));
function wdNoise(x, y) { const X = Math.floor(x), Y = Math.floor(y), u = ease(x - X), v = ease(y - Y), q = (a, b) => WD_N[(a & 255) + ((b & 255) << 8)]; return lerp(lerp(q(X, Y), q(X + 1, Y), u), lerp(q(X, Y + 1), q(X + 1, Y + 1), u), v); }
const wdFbm = (x, y, n = 4) => { let s = 0, a = .5, m = 0; for (let i = 0; i < n; i++) { s += a * wdNoise(x, y); m += a; x = x * 2.03 + 17.1; y = y * 2.03 + 9.7; a *= .5; } return s / m; };
// 云：两张白的底稿（整个形状、受光的部分），用的时候再染成当时的颜色。半分辨率就够，云边本来就软
const WD_CW = 800, WD_CH = 600;
function wdCloudMask(kind) {
  const mk = () => { const c = document.createElement('canvas'); c.width = WD_CW; c.height = WD_CH; return c; };
  return wdMemo['cloud' + kind] ||= (() => {
    const N = WD_CW * WD_CH, Zf = new Float32Array(N), al = new Float32Array(N), lt = new Float32Array(N);
    if (kind === 'cu') {                             // 积云：一团团的球堆成一座，底是平的
      const banks = [[128, 548, 168, 104, 1], [700, 486, 150, 128, 3], [440, 584, 96, 46, 2], [610, 590, 170, 50, 4], [300, 398, 62, 30, 6]];
      for (const [bx, by, hw, hh, sd] of banks) {
        const n = 30, ps = Array.from({length: n}, (_, i) => { const u = (i + .5) / n * 2 - 1, e = Math.pow(1 - u * u, .7) * (.55 + .6 * rnd(sd, i)), r = hh * (.15 + .3 * e * (.4 + .6 * rnd(sd + 9, i))); return [bx + u * hw, by - r * .3 - (hh - r) * e * Math.pow(rnd(sd + 5, i), .55), r]; });
        for (let y = Math.max(0, Math.floor(by - hh * 1.5)); y < Math.min(WD_CH, by + 8); y++) for (let x = Math.max(0, bx - hw * 1.3 | 0); x < Math.min(WD_CW, bx + hw * 1.3); x++) {
          const wx = x + (wdFbm(x / 20, y / 20, 2) - .5) * 9, wy = y + (wdFbm(x / 20 + 40, y / 20, 2) - .5) * 9; let z = 0;
          for (const [px, py, r] of ps) { const q = r * r - (wx - px) ** 2 - (wy - py) ** 2; if (q > z) z = q; }
          if (z <= 0) continue; const k = y * WD_CW + x; Zf[k] = Math.max(Zf[k], Math.sqrt(z)); al[k] = Math.max(al[k], clamp(Math.sqrt(z) / 5) * (1 - wdStep(y + (wdFbm(x / 26, 3, 2) - .5) * 12, by - 13, by + 3)));
        }
      }
      for (let r = 0; r < 3; r++) for (const d of [1, WD_CW]) { const c = Zf.slice(); for (let k = 3 * d; k < N - 3 * d; k++) Zf[k] = (c[k - 3 * d] + c[k - 2 * d] + c[k - d] + c[k] + c[k + d] + c[k + 2 * d] + c[k + 3 * d]) / 7; }      // 先抹圆，光影才是一团团的，不像石头
      for (let y = 1; y < WD_CH - 1; y++) for (let x = 1; x < WD_CW - 1; x++) { const k = y * WD_CW + x; if (!al[k]) continue; const nx = Zf[k - 1] - Zf[k + 1], ny = Zf[k - WD_CW] - Zf[k + WD_CW], l = (nx * .6 - ny * .8 + .9) / Math.hypot(nx, ny, 1.7); lt[k] = wdStep(l, .2, .85); }
    } else for (let y = 0; y < WD_CH; y++) for (let x = 0; x < WD_CW; x++) {      // 层云：拉得很长的一条条，下沿受光
      const env = wdStep(y, 190, 330) * (1 - .55 * wdStep(y, 520, 600)), f = yy => wdFbm(x / 135 + yy / 70, yy / 15 + Math.sin(x / 190) * .7, 4), v = f(y), k = y * WD_CW + x;
      al[k] = wdStep(v, .55, .67) * env; lt[k] = al[k] ? clamp((v - f(y + 5)) * 7 + .35) : 0;
    }
    const out = [mk(), mk()];
    out.forEach((c, j) => { const x = c.getContext('2d'), im = x.createImageData(WD_CW, WD_CH); for (let i = 0; i < N; i++) { im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = 255; im.data[i * 4 + 3] = 255 * al[i] * (j ? lt[i] : 1); } x.putImageData(im, 0, 0); });
    return out;
  })();
}
const wdScr = {};
function wdScratch(key, w, h) { let c = wdScr[key]; if (!c) { c = wdScr[key] = document.createElement('canvas'); c.width = w; c.height = h; } const x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, w, h); return x; }
const wdPar = (o, k, m) => clamp((o.x || 0) - (CAM.x - (o.cx || 0)) * k, -m, m);      // 远处的东西跟着镜头只挪一点点
// 天：铺满全画面。h 是钟点（7–24 的小数），sun / moon 是 [屏幕x, 屏幕y, 半径] 或 null
// o：sun moon；hz 地平线的屏幕 y（默认 1240）；cloud 云的多少 0–1（默认 1）；stars 星的多少（默认 1）；t 时间（云慢慢移、星微微闪）；x cx 横向挪动，见 wdPar
// 染好的图留着：颜色和上一格一样就不用重染。各自占一张画布，不和别的共用
const wdLast = {};
function wdSame(key, cols, make) { const k = cols.map(wdRgb).join(), m = wdLast[key]; return m && m[0] === k ? m[1] : (wdLast[key] = [k, make()])[1]; }
function sky(h, o = {}) {
  const c = wdTone(h), hz = o.hz || 1240, H24 = wdHour(h), q = g.createLinearGradient(0, 0, 0, hz), am = o.cloud === undefined ? 1 : o.cloud, t = o.t || 0;
  [0, .3, .56, .82, 1].forEach((p, i) => q.addColorStop(p, wdRgb(c.sky[i]))); g.fillStyle = q; g.fillRect(0, 0, W, H);
  const st = c.night * (o.stars === undefined ? 1 : o.stars);
  if (st > .01) for (let i = 0; i < 130; i++) { const y = Math.pow(rnd(i, 31), 1.5) * hz * .8, b = rnd(i, 32), r = .7 + 1.5 * b ** 6; g.globalAlpha = st * (.2 + .65 * b * b) * (1 - y / hz) * (.8 + .2 * Math.sin(TAU * (t / T * (5 + i % 7) + rnd(i, 33)))); fC(rnd(i, 30) * W, y, r, i % 5 ? '#dce6ff' : '#ffe9cf'); }
  g.globalAlpha = 1;
  const low = clamp(H24 < 12 ? (9.4 - H24) / 2.4 : (H24 - 14) / 2.4);                  // 太阳有多低：0 高照，1 贴着地平线
  if (o.sun) { const [x, y, r] = o.sun, ry = Math.min(r * (11 - 3 * low), Math.max(r * 6, y - 270)), rgb = wdLerp([255, 246, 214], H24 < 12 ? [255, 206, 158] : [255, 168, 78], low);
    glowAt(rgb.map(v => Math.round(v / 8) * 8 - (v > 251 ? 1 : 0)), .34 + .22 * low, x, y, lerp(ry, r * 11, low), ry, 2.2);      // 光晕不漫进最上面 300 像素
    glowAt([255, 238, 196], .55, x, y, r * 3.4, r * 3.4, 2); }
  if (o.moon) { const [x, y, r] = o.moon; glowAt([150, 180, 236], .34 * Math.max(.3, c.night), x, y, r * 7, r * 7, 2); }
  const disc = () => {
    if (o.sun) { const [x, y, r] = o.sun, q = g.createLinearGradient(0, y - r, 0, y + r); q.addColorStop(0, wdRgb(wdLerp([255, 253, 238], [255, 244, 190], low))); q.addColorStop(1, wdRgb(wdLerp([255, 244, 206], H24 < 12 ? [255, 214, 160] : [255, 188, 92], low))); fC(x, y, r, q); }
    if (o.moon) { const [x, y, r] = o.moon; fC(x, y, r, '#f4eed8'); g.save(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.clip(); g.globalAlpha = .5;
      [[-.3, -.32, .34, .26], [.14, -.2, .24, .2], [-.36, .2, .3, .34], [.3, .3, .16, .12], [.5, -.04, .16, .22]].forEach(([a, b, m, n]) => fE(x + a * r, y + b * r, m * r, n * r, '#d3ccb8', .4)); g.globalAlpha = 1; g.restore(); }
  };
  disc();
  const dr = wdPar(o, .1, 215) + 40 * Math.sin(TAU * t / T), day = H24 < 12 ? wdStep(H24, 6, 8) : 1 - wdStep(H24, 15.2, 16.4), bar = H24 < 12 ? 1 - wdStep(H24, 7.6, 10) * .75 : .25 + .75 * wdStep(H24, 14.6, 16.2) - .5 * c.night;
  if (am > 0) [['st', bar], ['cu', day]].forEach(([kind, a]) => {
    if (a * am < .02) return; const [m, l] = wdCloudMask(kind), Y0 = kind === 'cu' ? 330 : 180, hh = WD_CH - Y0, tint = (key, im, top, low) => { const x = wdScratch(key + kind, WD_CW, hh), f = x.createLinearGradient(0, 200 - Y0, 0, hh); x.drawImage(im, 0, -Y0); x.globalCompositeOperation = 'source-in'; f.addColorStop(0, wdRgb(top)); f.addColorStop(1, wdRgb(low)); x.fillStyle = f; x.fillRect(0, 0, WD_CW, hh); x.globalCompositeOperation = 'source-over'; return x; };
    const cs = [wdLerp(c.cloudDark, c.sky[1], .3), wdLerp(c.cloudDark, c.sky[4], .35), wdLerp(c.cloudLit, c.sky[2], .25), c.cloudLit];
    const x = wdSame('cl' + kind, cs, () => { const x = tint('cl', m, cs[0], cs[1]); x.drawImage(tint('cl2', l, cs[2], cs[3]).canvas, 0, 0); return x; });
    const sx = clamp((800 - W / 2 - dr) / 2, 0, WD_CW - W / 2); g.globalAlpha = clamp(a * am) * .95; g.drawImage(x.canvas, sx, 0, W / 2, hh, W / 2 - 800 + dr + sx * 2, hz - 1200 + Y0 * 2, W, hh * 2); g.globalAlpha = 1;
  });
  if (o.sun && low > .3) { g.globalAlpha = .75 * low; disc(); g.globalAlpha = 1; }      // 低的太阳透过薄云，圆边还看得见
}

// ======== 山 ========
// 先在平面图上摆山脊和支脉，算出高低，再从斜上方一列一列看过去：山脊、受光面、谁挡住谁都是算出来的，不是画上去的花纹
const WD_NAEBA = {
  w: 2000, h: 960, x0: -734, s: .66, X: -235,      // s、X：画多大、左边从屏幕哪里开始。主峰落在片名下面、高楼左边，整座都看得见
  z1: 1040, ca: .88, sa: .25, slope: .78, rough: 40, rib: 27, jag: 34,
  ridges: [
    [[-760, 930, 330], [-560, 900, 470], [-430, 870, 520], [-290, 850, 455], [-120, 830, 520], [10, 800, 640], [96, 780, 742], [180, 800, 668], [300, 840, 560], [420, 850, 606], [560, 880, 500], [730, 900, 560], [900, 870, 450], [1080, 900, 420], [1290, 930, 40]],
    [[96, 780, 742], [40, 640, 560], [-40, 500, 430], [-70, 330, 270], [-150, 160, 120], [-190, 20, 20]],
    [[96, 780, 742], [190, 660, 540], [250, 520, 400], [230, 360, 260], [300, 190, 120], [330, 30, 10]],
    [[-430, 870, 520], [-400, 700, 390], [-460, 520, 290], [-430, 330, 190], [-500, 120, 70]],
    [[-120, 830, 520], [-190, 660, 380], [-270, 480, 270], [-300, 280, 150], [-350, 80, 40]],
    [[420, 850, 606], [480, 690, 450], [440, 500, 330], [520, 320, 210], [540, 100, 60]],
    [[560, 880, 500], [650, 680, 370], [640, 460, 260], [700, 200, 120]],
    [[730, 900, 560], [780, 700, 400], [760, 480, 270], [830, 220, 120]],
    [[1080, 900, 420], [1040, 680, 300], [1110, 440, 220], [1080, 180, 100]],
    [[-560, 900, 470], [-620, 700, 330], [-690, 420, 200], [-660, 160, 90]],
  ],
  runs: [                                            // 雪道：[x, z, 半宽]，越往下越宽，到山脚汇成一大片。都绕开画面右下角，那里有酒店挡着
    [[88, 742, 10], [122, 650, 15], [94, 560, 18], [108, 460, 21], [54, 360, 26], [66, 250, 34], [4, 140, 48], [-30, 40, 84], [-40, -70, 170]],
    [[116, 742, 7], [196, 680, 10], [238, 590, 12], [204, 500, 14], [130, 420, 15], [78, 350, 18]],
    [[424, 806, 5], [404, 710, 8], [336, 620, 9], [236, 570, 10]],
    [[74, 660, 8], [-10, 560, 11], [-82, 450, 13], [-60, 340, 14], [-150, 230, 18], [-130, 120, 28], [-70, 20, 64]],
    [[-160, 590, 5], [-250, 450, 10], [-220, 330, 12], [-300, 220, 14], [-250, 110, 20], [-160, 10, 50]],
    [[-426, 800, 5], [-400, 690, 8], [-446, 560, 10], [-392, 440, 12], [-424, 320, 13], [-352, 200, 16], [-290, 90, 24], [-210, 0, 50]],
  ],
  lift: [[-86, 6], [-60, 330], [70, 752]],
};
const WD_PLAIN = {w: 1440, h: 300, x0: -720, z1: 420, ca: .92, sa: .06, slope: .62, rough: 22, rib: 8, jag: 26, runs: [],      // 主脊上二十几个高低不一的峰，每个峰往前伸一条支脉
  ridges: (() => { const P = Array.from({length: 27}, (_, i) => [-760 + i * 58 + 26 * (rnd(i, 84) - .5), 310, (i % 2 ? 82 : 112) + 62 * rnd(i, 85) * (1 - .4 * Math.abs(i - 14) / 14) + (i === 15 ? 30 : i === 8 ? 16 : 0)]);
    return [P, ...P.filter((_, i) => i % 2 === 0).map(([x, z, h], i) => [[x, z, h], [x + 34 - 60 * rnd(i, 81), 215, h * .66], [x + 50 - 90 * rnd(i, 82), 110, h * .34], [x + 50 - 100 * rnd(i, 83), 0, 4]])]; })()};
function wdSpline(p, n = 12) { const o = []; for (let i = 0; i < p.length - 1; i++) { const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)]; for (let k = 0; k < n; k++) { const u = k / n; o.push(b.map((_, j) => .5 * (2 * b[j] + (c[j] - a[j]) * u + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * u * u + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * u * u * u))); } } o.push(p[p.length - 1]); return o; }
// 从山顶往下散开的肋和沟，越往下分得越细（只给晨光用）
function wdRib(x, z) { const w = wdStep(x, 318, 342), f = (cx, cz, s) => { const dx = x - cx, dz = cz - z, d = Math.hypot(dx, dz), u = Math.atan2(dx, Math.max(8, dz)) + (wdFbm(x / 70 + s, z / 70, 2) - .5) * .2, r = (n, q) => .5 - Math.abs(wdNoise(u * n + 40, q) - .5) * 2; return (r(4.6, s + d / 520) * 25 * (.45 + 1.1 * wdNoise(u * 2.3 + 9, s)) + r(12, s + 3 + d / 300) * 7 * wdStep(d, 170, 360) * wdNoise(u * 3 + 5, d / 90)) * clamp((d - 40) / 120); }; return w < 1 ? lerp(f(96, 860, 1), w ? f(424, 930, 9) : 0, w) : f(424, 930, 9); }
function wdTerrain(S) {
  return S.done ||= (() => {
    const st = 2, zmin = -300, gx = S.w / st + 1, gz = (S.z1 - zmin) / st + 1, N = gx * gz, Hm = new Float32Array(N), run = new Float32Array(N).fill(99), Hd = new Float32Array(N), RB = new Float32Array(N);
    const segs = []; S.ridges.forEach((r, ri) => { let al = ri * 900; for (let i = 0; i < r.length - 1; i++) { const [ax, az, ah] = r[i], [bx, bz, bh] = r[i + 1]; const l = Math.hypot(bx - ax, bz - az); segs.push([ax, az, ah, bx - ax, bz - az, bh - ah, 1 / (l * l), al, l]); al += l; } });
    for (let j = 0; j < gz; j++) for (let i = 0; i < gx; i++) {
      const x = S.x0 + i * st, z = zmin + j * st, wx = x + (wdFbm(x / 90 + 5, z / 90, 2) - .5) * S.rough * 1.7, wz = z + (wdFbm(x / 90 + 50, z / 90, 2) - .5) * S.rough * 1.7; let m = -99, S0 = 0, D0 = 0;
      for (const [ax, az, ah, dx, dz, dh, il, al, len] of segs) { let u = ((wx - ax) * dx + (wz - az) * dz) * il; u = u < 0 ? 0 : u > 1 ? 1 : u; const ex = wx - ax - dx * u, ez = wz - az - dz * u, dd = Math.sqrt(ex * ex + ez * ez), v = ah + dh * u - S.slope * dd; if (v > m) { m = v; S0 = al + u * len + (ex * dz - ez * dx > 0 ? 400 : 0); D0 = dd; } }
      const k = clamp((m + 60) / 200), e = Math.abs(wdNoise(S0 / 30, S0 / 900) * .75 + wdNoise(S0 / 13, D0 / 160) * .25 - .5) * 2 * Math.min(1, D0 / 45);        // 肋和沟：顺着山坡往下，离山脊越远刻得越深
      Hm[j * gx + i] = Math.max(0, m + 20) * (.94 + .06 * k) + (e - .5) * S.rib * 2 * k * Math.min(1, D0 / 45) + (wdFbm(S0 / 34, 7, 2) - .5) * S.jag * Math.max(0, 1 - D0 / 90) * k + 3 * wdFbm(x / 120, z / 120, 2); if (S.runs.length) RB[j * gx + i] = wdRib(x, z) * k;
    }
    // 清晨的光很低，坡上小小的肋和沟都会投出影子。这一层只用来算晨光，山的形状和夜景不受影响
    if (S.runs.length) Hd.set(Hm);
    S.runs.forEach(r => { r.s = wdSpline(r); r.s.forEach(([x, z, w], q) => { if (!q) return; const [px, pz] = r.s[q - 1], R = w + 24;
      for (let j = Math.max(0, (Math.min(z, pz) - R - zmin) / st | 0); j <= Math.min(gz - 1, (Math.max(z, pz) + R - zmin) / st); j++) for (let i = Math.max(0, (Math.min(x, px) - R - S.x0) / st | 0); i <= Math.min(gx - 1, (Math.max(x, px) + R - S.x0) / st); i++) {
        const X = S.x0 + i * st, Z = zmin + j * st, dx = x - px, dz = z - pz, u = clamp(((X - px) * dx + (Z - pz) * dz) / (dx * dx + dz * dz)), d = Math.hypot(X - px - dx * u, Z - pz - dz * u) - w - 5 * (wdNoise(X / 24, Z / 24) - .5); if (d < run[j * gx + i]) run[j * gx + i] = d; } }); });
    if (S.runs.length) for (let j = 0; j < gz; j++) for (let i = 0; i < gx; i++) { const v = zmin + j * st + 6 + 26 * wdFbm(i / 40, 3, 2); if (v < run[j * gx + i]) run[j * gx + i] = v; }      // 山脚是一整片踩平的雪
    if (S.runs.length) for (let k = 0; k < N; k++) Hd[k] = Hm[k] + RB[k] * (.35 + .65 * wdStep(run[k], -4, 14));
    const at = (x, z) => { const i = clamp((x - S.x0) / st, 0, gx - 2), j = clamp((z - zmin) / st, 0, gz - 2), a = i | 0, b = j | 0, k = b * gx + a; return lerp(lerp(Hm[k], Hm[k + 1], i - a), lerp(Hm[k + gx], Hm[k + gx + 1], i - a), j - b); };
    const top = S.h - 60, sy = (x, z) => top - (at(x, z) * S.ca + z * S.sa);         // 平面图上一点在图里的 y；y = top 就是山脚
    // 从近到远，一列一列填。每个像素记下它是平面图上的哪一格
    const pix = new Int32Array(S.w * S.h).fill(-1);
    for (let X = 0; X < S.w; X++) { const i = X / st, a = Math.min(gx - 2, i | 0), f = i - a; let y = S.h; for (let j = 0; j < gz; j++) { const k = j * gx + a, Y = Math.round(top - ((Hm[k] * (1 - f) + Hm[k + 1] * f) * S.ca + (zmin + j * st) * S.sa)); while (y > Math.max(0, Y)) { y--; pix[y * S.w + X] = k + (f > .5 ? 1 : 0); } } }
    // 光：早上的太阳在画面右前方，低
    const sun = [.80, .44, -.42], lit = new Float32Array(N), steep = new Float32Array(N);
    for (let j = 1; j < gz - 1; j++) for (let i = 1; i < gx - 1; i++) { const k = j * gx + i, a = (Hm[k + 1] - Hm[k - 1]) / (2 * st), b = (Hm[k + gx] - Hm[k - gx]) / (2 * st), n = Math.hypot(a, 1, b); let l = (-a * sun[0] + sun[1] - b * sun[2]) / n; steep[k] = Math.hypot(a, b);
      for (let q = 3; q < 60 && l > .2; q += 3) { const ii = i + q * sun[0], jj = j + q * sun[2]; if (ii >= gx - 1 || jj < 1) break; const over = Hm[(jj | 0) * gx + (ii | 0)] - Hm[k] - q * st * sun[1]; if (over > 0) l -= Math.min(.5, over * .05); }
      lit[k] = wdStep(l, .34, .66); }
    const dawn = new Float32Array(N), ds = [.86, .36, -.36];
    if (S.runs.length) for (let j = 1; j < gz - 1; j++) for (let i = 1; i < gx - 1; i++) { const k = j * gx + i, a = (Hd[k + 1] - Hd[k - 1]) / (2 * st), b = (Hd[k + gx] - Hd[k - gx]) / (2 * st); let l = (-a * ds[0] + ds[1] - b * ds[2]) / Math.hypot(a, 1, b);
      for (let q = 2; q < 34 && l > .2; q += 2) { const ii = i + q * ds[0], jj = j + q * ds[2]; if (ii >= gx - 1 || jj < 1) break; const over = Hd[(jj | 0) * gx + (ii | 0)] - Hd[k] - q * st * ds[1]; if (over > 0) l -= Math.min(.5, over * .12); } dawn[k] = l; }
    return {st, gx, gz, zmin, Hm, RB, dawn, run, pix, lit, steep, at, sy, top};
  })();
}
// 小树：山上成片的杉。先画好几棵，再一棵棵贴
function wdMiniTree(v, col) {
  return wdBake('mini' + v + col.join(), 48, 72, 1, () => { g.translate(24, 70); const n = 5;
    for (let i = 0; i < n; i++) { const k = (i + 1) / n, y = -66 + 60 * k, w = 3 + 15 * k * (.85 + .3 * rnd(v, i)), up = 20, tilt = (rnd(v, i + 9) - .5) * 5;
      g.fillStyle = col[0]; g.beginPath(); g.moveTo(0, y - up); g.quadraticCurveTo(w * .4, y - 4, w, y + 3 + tilt); g.quadraticCurveTo(w * .5, y + 1, 0, y + 5); g.quadraticCurveTo(-w * .5, y + 1, -w, y + 3 - tilt); g.quadraticCurveTo(-w * .4, y - 4, 0, y - up); g.fill();
      g.fillStyle = col[1]; g.beginPath(); g.moveTo(1, y - up); g.quadraticCurveTo(w * .45, y - 5, w * .94, y + 1 + tilt); g.quadraticCurveTo(w * .5, y - 3, w * .14, y - 5); g.closePath(); g.fill();
      g.fillStyle = col[2]; g.beginPath(); g.moveTo(-1, y - up); g.quadraticCurveTo(-w * .4, y - 5, -w * .8, y + 1 - tilt); g.quadraticCurveTo(-w * .5, y - 4, -w * .2, y - 7); g.closePath(); g.fill(); } });
}
// 晨光照在雪上的颜色，按这张图里的位置：峰顶是最亮的暖白，往下是浅粉橙，再到淡玫瑰。
// 右边那几座山是同一个太阳，暗一档
function wdDawn(ix, iy) { const X = ix - 180, Y = iy + 192, c = wdLerp([255, 234, 208], [252, 204, 178], wdStep(Y, 225, 300)), main = wdLerp(c, [232, 184, 190], wdStep(Y, 330, 640)); return wdLerp(main, wdLerp([244, 200, 184], [220, 172, 184], wdStep(Y, 340, 520)), wdStep(X, 850, 905)); }
// mode：shade 太阳还没照到，dawn 全照到，day 白天，night 夜场
function wdNaeba(mode) {
  const S = WD_NAEBA;
  return wdBake('naeba-' + mode, S.w, S.h, 1, () => {
    const M = wdTerrain(S), im = g.createImageData(S.w, S.h), d = im.data;
    const P = {shade: [[112, 134, 190], [172, 188, 226], [178, 194, 230], ['#31456b', '#7f93c4', '#6478ac']], dawn: [[104, 122, 178], [255, 190, 152], [255, 222, 188], ['#3a4866', '#ffcfae', '#7b88b8']],
      day: [[142, 172, 216], [246, 250, 255], [255, 255, 255], ['#2c4a5c', '#f4f9ff', '#a8c2e2']], night: [[28, 42, 82], [58, 76, 124], [196, 206, 236], ['#0f1a34', '#4a5f94', '#2b3b66']]}[mode];
    for (let k = 0; k < S.w * S.h; k++) {
      const c = M.pix[k]; if (c < 0) continue; const i = c % M.gx, j = c / M.gx | 0, X = S.x0 + i * 2, Z = M.zmin + j * 2, alt = clamp(M.Hm[c] / 740), r = M.run[c]; let l = M.lit[c];
      if (mode === 'shade') l *= .55; if (mode === 'night') l = l * .7;
      const sun = mode === 'dawn' ? wdDawn(k % S.w, k / S.w) : null, hi = sun || P[1]; let q = sun ? sun : wdLerp(wdLerp(P[0], P[1], .12 * alt), hi, l);
      const fo = (1 - wdStep(alt, .3, .72)) * wdStep(r, 0, 10); q = wdLerp(q, mode === 'day' ? [150, 178, 216] : P[0], .45 * fo * (sun ? .5 : 1));                     // 林子里的雪暗一点
      const rock = wdStep(M.steep[c] + (wdFbm(X / 14, Z / 14, 3) - .5) * 1.5, 1.35, 1.75) * wdStep(alt, .45, .8) * .5; q = wdLerp(q, wdLerp(P[0], [40, 44, 66], .5), rock);
      if (r < 6 && !sun) { const e = 1 - wdStep(r, -3, 5), f = mode === 'night' ? [[64, 82, 138], [140, 151, 192]] : [wdLerp(P[0], P[1], .3), P[2]], cor = Math.sin(r * 1.5) * 3; q = wdLerp(q, wdLerp(f[0], f[1], mode === 'night' ? (.55 + .3 * lerp(l, .4, 1 - wdStep(Z, 0, 160))) * lerp(.3, 1, wdStep(k / S.w, 330, 460)) : lerp(.55 + .45 * l, .85, 1 - wdStep(Z, 0, 130))).map(v => v + cor), e); }
      const n = (wdNoise(X / 3, Z / 3) - .5) * 5; for (let b = 0; b < 3; b++) d[k * 4 + b] = q[b] + n; d[k * 4 + 3] = 255;
    }
    g.putImageData(im, 0, 0);
    // 灯先照在雪上，树再盖上来
    const lamps = []; S.runs.forEach(r => { let acc = 0; r.s.forEach(([x, z, w], q) => { if (!q || z < 30) return; const [px, pz] = r.s[q - 1]; acc += Math.hypot(x - px, z - pz); if (acc < 62) return; acc = 0; const s = lamps.length % 2 ? 1 : -1; lamps.push([x + s * (w + 5), z, x + s * w * .3]); }); });
    if (mode === 'night') { g.globalCompositeOperation = 'lighter'; lamps.forEach(([x, z, cx]) => { const y = M.sy(cx, z); glowAt([255, 190, 120], .36 * lerp(.4, 1, wdStep(y, 330, 460)), cx - S.x0, y + 6, 46, 30, 1.5); }); g.globalCompositeOperation = 'source-over'; }
    // 树：远的先画。越高越稀，雪道上没有，被前面的山脊挡住的不画
    const tr = []; for (let i = 0; i < 15000; i++) { const x = S.x0 + rnd(i, 61) * S.w, z = -50 + rnd(i, 62) * 940, gi = clamp((x - S.x0) / 2 | 0, 1, M.gx - 2), gj = clamp((z - M.zmin) / 2 | 0, 1, M.gz - 2), c = gj * M.gx + gi, alt = M.Hm[c] / 740; if (M.run[c] < 7 || M.steep[c] > 1.9) continue;
      if (rnd(i, 63) > (1 - wdStep(alt, .2, .62)) * wdStep(wdFbm(x / 85, z / 85, 3), .32, .56)) continue; const y = M.sy(x, z), py = clamp(Math.round(y), 0, S.h - 1), v = M.pix[py * S.w + clamp(Math.round(x - S.x0), 0, S.w - 1)]; if (v < 0 || Math.abs((v / M.gx | 0) - gj) > 9) continue; tr.push([z, x, y, i, M.lit[c]]); }
    tr.sort((a, b) => b[0] - a[0]);
    const cool = {shade: P[3], dawn: ['#34466e', '#8f9ccb', '#6f82b6'], day: ['#29455a', '#c3d6ee', '#9bb6da'], night: P[3]}[mode];
    tr.forEach(([z, x, y, i, l]) => { const h = lerp(46, 17, clamp(z / 760)) * (.7 + .6 * rnd(i, 64)), q = h / 66; g.drawImage(wdMiniTree(i % 6, l > .45 ? (mode === 'dawn' && y > 118 ? ['#4a4a6c', '#c08f9e', '#8583ab'] : P[3]) : cool), x - S.x0 - 24 * q, y - 70 * q + 2, 48 * q, 72 * q); });
    if (mode === 'night') lamps.forEach(([x, z]) => { const y = M.sy(x, z), X = x - S.x0; g.fillStyle = '#0c1428'; g.fillRect(X - .8, y - 17, 1.6, 17); g.globalCompositeOperation = 'lighter'; glowAt([255, 214, 160], .7, X, y - 17, 17, 17, 1.8); g.globalCompositeOperation = 'source-over'; fC(X, y - 17, 2.1, '#fff4de'); });
    // 缆车：支架和钢索
    const [a, b] = wdLift(); g.strokeStyle = mode === 'night' ? 'rgba(10,16,34,.9)' : 'rgba(48,58,92,.75)'; g.lineWidth = 1.3; [0, 7].forEach(o => { g.beginPath(); a.forEach(([x, y], i) => i ? g.lineTo(x + o, y) : g.moveTo(x + o, y)); g.stroke(); });
    g.lineWidth = 2; b.forEach(([x, y, gy]) => { g.beginPath(); g.moveTo(x + 3.5, gy); g.lineTo(x + 3.5, y); g.moveTo(x - 3, y); g.lineTo(x + 10, y); g.stroke(); });
    // 山脚渐渐化进雪雾
    const f = g.createLinearGradient(0, M.top - 60, 0, S.h), z = {shade: '116,130,182', dawn: '196,172,192', day: '218,232,246', night: '34,50,92'}[mode]; f.addColorStop(0, `rgba(${z},0)`); f.addColorStop(1, `rgba(${z},.55)`); g.globalCompositeOperation = 'source-atop'; g.fillStyle = f; g.fillRect(0, M.top - 60, S.w, 130); g.globalCompositeOperation = 'source-over';
  });
}
// 晨光照到第几段（0–8，8 是早上能照到的全部），连着没照到的地方一起烘焙成一张。
// 光从画面右边来：主峰朝右的整面坡先亮，明暗的界线从山顶斜着往右下爬；右边那座山只亮一个头
const WD_LIT = 8;
function wdNaebaLit(i) {
  if (i <= 0) return wdNaeba('shade'); const S = WD_NAEBA;
  return wdBake('naeba-lit' + i, S.w, S.h, 1, () => {
    // 逐个像素算：这块坡朝不朝太阳（肋的背面、沟里不亮），再看太阳照到多低。小脊高一点，先照到，所以界线自己就沿着脊和沟走
    const M = wdTerrain(S), up = i / WD_LIT, q1 = clamp((up - .12) / .25), q2 = clamp((up - .37) / .63), e = 205 + 260 * q1 + 260 * q2, e2 = 325 + 90 * q1 + 110 * q2, c = document.createElement('canvas'); c.width = S.w; c.height = S.h; const x = c.getContext('2d'), im = x.createImageData(S.w, S.h);
    for (let k = 0; k < S.w * S.h; k++) { const m = M.pix[k]; if (m < 0) continue; const X = k % S.w - 180, Y = (k / S.w | 0) + 192; if (Y > 860 || X < 300) continue; const l = M.dawn[m], face = .4 * wdStep(l, .34, .4) + .6 * wdStep(l, .5, .57), y = Y - M.RB[m] * 1.5;
      const lim = lerp(e + Math.max(0, X - 650) * .28 - Math.max(0, 650 - X) * 1.3, e2 + (X - 960) * .2, wdStep(X, 790, 905)), low = 1 - wdStep(y, lim - 7, lim + 7); im.data[k * 4 + 3] = 255 * face * low; }
    x.putImageData(im, 0, 0); const sm = document.createElement('canvas'); sm.width = S.w; sm.height = S.h; const y = sm.getContext('2d'); y.imageSmoothingQuality = 'high'; [[-.9, -.9], [.9, -.9], [-.9, .9], [.9, .9]].forEach(([a, b], n) => { y.globalAlpha = 1 / (n + 1); y.drawImage(c, a, b); });      // 地形是两像素一格，边上抹平锯齿
    x.clearRect(0, 0, S.w, S.h); x.drawImage(sm, 0, 0); x.globalCompositeOperation = 'source-in'; x.drawImage(wdNaeba('dawn'), 0, 0);
    g.drawImage(wdNaeba('shade'), 0, 0); g.drawImage(c, 0, 0); c.width = sm.width = 0;      // 两张草稿用完就放掉，不等浏览器回收：手机上画布占得太多会丢图
  });
}
// 缆车的线：[沿线的点, 支架]，都是山那张图里的坐标
function wdLift() {
  return wdMemo.lift ||= (() => { const M = wdTerrain(WD_NAEBA), n = 9, ps = wdSpline(WD_NAEBA.lift, 30), tw = Array.from({length: n}, (_, i) => { const [x, z] = ps[Math.round(i / (n - 1) * (ps.length - 1))], y = M.sy(x, z); return [x - WD_NAEBA.x0, y - 34 + 12 * i / n, y]; }), line = [];
    tw.forEach(([x, y], i) => { if (!i) return; const [px, py] = tw[i - 1]; for (let k = 0; k <= 10; k++) line.push([lerp(px, x, k / 10), lerp(py, y, k / 10) + 7 * Math.sin(k / 10 * Math.PI)]); }); return [line, tw]; })();
}
// 远山：kind 'naeba' 滑雪场的大山（占大半个画面，主峰高出山脚约 580 像素；base = 1092 时山顶在 x 320、y 510，片名的下面）、'plain' 平原尽头的一线雪山（约 220 像素）。base 是山脚的屏幕 y
// o：t 时间（缆车和滑雪的人动）；s 大小（默认 1）；x cx 横向挪动；par 跟镜头挪多少；dx 直接横挪多少像素（naeba 只认这个）；haze 山脚的雾 0–1（默认 1）；far 一线雪山有多远多淡 0–1（默认 .35）
function mountains(kind, h, base, o = {}) {
  const c = wdTone(h), H24 = wdHour(h), S = kind === 'naeba' ? WD_NAEBA : WD_PLAIN, s = o.s || S.s || 1, X = (o.dx || 0) + (S.X === undefined ? W / 2 - S.w * s / 2 + wdPar(o, o.par === undefined ? .16 : o.par, S.w * s / 2 - W / 2) : S.X), Y = base - (S.h - 60) * s, put = im => g.drawImage(im, X, Y, S.w * s, S.h * s);
  if (kind !== 'naeba') {                            // 一线雪山：两张底稿，染成当时的颜色
    const M = [0, 1].map(j => wdBake('plain' + j, S.w, S.h, 1, () => { const M = wdTerrain(S), im = g.createImageData(S.w, S.h); for (let k = 0; k < S.w * S.h; k++) { const q = M.pix[k]; if (q < 0) continue; im.data.fill(255, k * 4, k * 4 + 3); im.data[k * 4 + 3] = j ? 255 * M.lit[q] * wdStep(M.Hm[q], 8, 90) : 255; } g.putImageData(im, 0, 0); }));
    const far = o.far === undefined ? .35 : o.far, low = c.sky[4];
    const [x, y] = [['pl', M[0], wdLerp(c.snowDark, c.sky[3], far)], ['pl2', M[1], wdLerp(wdLerp(c.snowLit, c.sky[3], far * .5), c.snowDark, .55 * c.night)]].map(([key, m, col]) => { const end = wdLerp(col, wdLerp(c.haze, low, .4), .75); return wdSame(key, [col, end], () => { const q = wdScratch(key, S.w, S.h); q.drawImage(m, 0, 0); q.globalCompositeOperation = 'source-in'; const f = q.createLinearGradient(0, 0, 0, S.h - 60); f.addColorStop(.25, wdRgb(col)); f.addColorStop(1, wdRgb(end)); q.fillStyle = f; q.fillRect(0, 0, S.w, S.h); return q; }); });
    put(x.canvas); put(y.canvas); return;
  }
  const n = c.night, day = H24 < 12 ? wdStep(H24, 8.7, 10.5) : 1 - wdStep(H24, 14.6, 16), up = H24 < 12 ? clamp((H24 - 6.35) / 2.3) : 1 - clamp((H24 - 16.4) / 1.3);      // up：太阳照到多低，0 山顶还没亮，1 全山
  if (n < 1 && day < 1) { const f = up * WD_LIT, i = Math.floor(f); put(wdNaebaLit(i)); if (f > i) { g.globalAlpha = f - i; put(wdNaebaLit(i + 1)); g.globalAlpha = 1; } }      // 两段之间淡过去
  if (day > 0) { g.globalAlpha = day; put(wdNaeba('day')); g.globalAlpha = 1; }
  if (n > 0) { g.globalAlpha = n; put(wdNaeba('night')); g.globalAlpha = 1; }
  // 会动的小东西：缆车车厢上下、几个滑雪的人
  const t = o.t || 0, [line] = wdLift(), L = line.length - 1;
  for (let i = 0; i < 14; i++) { const u = fract(i / 14 + t / T * 2) * 2, back = u > 1, f = (back ? 2 - u : u) * L, a = Math.min(L - 1, f | 0), x = X + s * (lerp(line[a][0], line[a + 1][0], f - a) + (back ? 7 : 0)), y = Y + s * lerp(line[a][1], line[a + 1][1], f - a);
    g.fillStyle = fMix('#c4503c', '#5a2c34', n); roundRect(x - 3.4 * s, y + 2 * s, 6.8 * s, 6.4 * s, 1.8 * s); g.fill(); g.fillStyle = fMix('#2c3a58', '#ffd9a0', n); g.fillRect(x - 2.4 * s, y + 3.6 * s, 4.8 * s, 2.2 * s); }
  const M = wdTerrain(S); for (let i = 0; i < 16; i++) { const r = S.runs[i % S.runs.length], u = fract(rnd(i, 91) + t / T * (2 + i % 2)), f = u * (r.s.length - 1), a = Math.min(r.s.length - 2, f | 0), [x0, z0, w0] = r.s[a], [x1, z1] = r.s[a + 1], x = lerp(x0, x1, f - a) + Math.min(26, w0) * .7 * Math.sin(u * 60 + i), z = lerp(z0, z1, f - a), q = s * lerp(1.5, .8, clamp(z / 700)), px = X + s * (x - S.x0), py = Y + s * M.sy(x, z);
    g.fillStyle = ['#b03a34', '#26365e', '#c98a2c', '#2f6a70'][(i * 7) % 4]; g.fillRect(px - q, py - 4.6 * q, 2 * q, 3 * q); g.fillStyle = '#1d2540'; g.fillRect(px - .8 * q, py - 1.8 * q, 1.6 * q, 2 * q); }
  const hz = (o.haze === undefined ? 1 : o.haze) * (1 - .4 * n); if (hz > 0) { const r = c.haze.map(v => Math.round(v / 6) * 6 > 255 ? 255 : Math.round(v / 6) * 6); glowAt(r, .34 * hz, W * .2, base - 6, 700, 120, 1.3); glowAt(r, .3 * hz, W * .85, base - 16, 620, 100, 1.3); }
}

// ======== 下雪 ========
// 全片同一场雪：远的细、慢、密，中间的看得见在飘，近的只有几片，大而虚。每片在 45 秒里正好落整数遍，首尾接得上
function wdFlake(v, c) {
  return wdBake(`flake${v}|${c}`, 32, 32, 2, () => { g.translate(16, 16); if (v === 9) { glowAt(c, 1, 0, 0, 15, 15, .8); return; }
    for (let i = 0; i < 4; i++) glowAt(c, .95, (rnd(v, i) - .5) * 9, (rnd(v, i + 5) - .5) * 9, 7 + 4 * rnd(v, i + 9), 7 + 4 * rnd(v, i + 13), .7); });
}
// 下雪：全片同一场雪。h 决定颜色，n 是片数（默认 120，指中景；远景自动多一倍半），near 只画近处的大片
// o：n near；far 只画远处和中间的；wind 往左吹多少（默认 .35，负数往右）；a 浓淡（默认 1）；lights [[屏幕x, 屏幕y, 半径], …] 灯，经过灯边的雪变暖变亮
function snowing(t, h, o = {}) {
  const N = o.n || 120, c = wdTone(h), nt = c.night, wind = o.wind === undefined ? .35 : o.wind, A = o.a === undefined ? 1 : o.a, cool = [0, 1, 2].map(i => Math.round(lerp(255, [178, 194, 232][i], nt))), warm = [255, 214, 158], mod = (v, m) => ((v % m) + m) % m, al = g.globalAlpha;
  const layer = (n, seed, r0, r1, laps, a0, a1, par, soft) => { const span = H + 160, wide = W + 240;
    for (let i = 0; i < n; i++) { const z = rnd(i, seed + 1), k = laps[0] + Math.floor(rnd(i, seed + 2) * (laps[1] - laps[0] + 1)), f = mod(rnd(i, seed) + t / T * k, 1), y = f * span - 80, r = lerp(r0, r1, z * z * z);
      const x = mod(rnd(i, seed + 3) * wide - f * span * wind * (.6 + .5 * z) - CAM.x * par + (8 + r * 3) * Math.sin(TAU * (t / T * (6 + i % 9) + rnd(i, seed + 4))), wide) - 120;
      const gust = .55 + .9 * wdNoise(x / 330 + 9, y / 420 - f * 3), a = lerp(a0, a1, rnd(i, seed + 5)) * Math.min(1, gust) * A * (1 - .3 * nt); let L = 0; if (o.lights) for (const [lx, ly, lr] of o.lights) { const d = Math.hypot(x - lx, y - ly) / lr; if (d < 1) L = Math.max(L, (1 - d) ** 1.3); }
      const im = wdFlake(soft ? 9 : i % 5, cool), R = r * (soft ? 1.5 : 2.1); g.globalAlpha = al * clamp(a * (1 - L)); g.drawImage(im, x - R, y - R, R * 2, R * 2);
      if (L > .03) { g.globalAlpha = al * clamp(a * L * 1.5 + L * .25); g.drawImage(wdFlake(soft ? 9 : i % 5, warm), x - R * 1.1, y - R * 1.1, R * 2.2, R * 2.2); } } };
  if (!o.near) { layer(Math.round(N * 1.5), 201, 1, 2.2, [2, 4], .25, .6, .25, false); layer(N, 211, 2.2, 6.4, [4, 7], .55, 1, .8, false); }
  if (!o.far) layer(Math.max(6, Math.round(N / 9)), 221, 6, 13, [9, 14], .18, .42, 2.4, true);
  g.globalAlpha = al;
}

// ======== 水 ========
// 静的水面：屏幕 y0（对岸）到 y1（近处），映着 h 这一刻的天。只有细细的横光带，慢慢明暗，没有波浪
// o：x0 x1 左右（默认整个画面）；sun [屏幕x, 屏幕y, 半径] 和给 sky 的同一个，光路画在正下方，镜像的高度最亮；lights [{x, w, rgb, a, len}] 水里竖着的光路，灯用它（w 近处的半宽，len 伸多远 0–1）；mirror 一个函数，按平常的屏幕位置画对岸和桥，这里替它翻过来；squash 倒影压短多少（默认 1）；ma 倒影浓淡（默认 .7）；calm 光带浓淡（默认 1）
function wdWater(y0, y1, h, t, o = {}) {
  const c = wdTone(h), x0 = o.x0 === undefined ? 0 : o.x0, x1 = o.x1 === undefined ? W : o.x1, D = y1 - y0, calm = o.calm === undefined ? 1 : o.calm, al = g.globalAlpha; g.save(); g.beginPath(); g.rect(x0, y0, x1 - x0, D); g.clip();
  const q = g.createLinearGradient(0, y0, 0, y1), dk = v => v.map(x => x * .86); [[0, c.sky[4]], [.16, c.sky[3]], [.45, c.sky[2]], [.8, wdLerp(c.sky[1], c.sky[2], .25)], [1, c.sky[1]]].forEach(([p, v]) => q.addColorStop(p, wdRgb(dk(v)))); g.fillStyle = q; g.fillRect(x0, y0, x1 - x0, D);
  if (o.mirror) { const sq = o.squash || 1, x = wdScratch('mir', W / 2, H / 2), g0 = g; g = x; g.save(); g.scale(.5, .5); try { o.mirror(); } finally { g.restore(); g = g0; }
    g.save(); g.translate(0, y0 + y0 / sq); g.scale(1, -1 / sq); const st = 6; for (let y = y0; y < y1; y += st) { const s = y0 - (y - y0) * sq, d = (y - y0) / D; if (s < st * sq) break; const hh = st * sq + 1; g.globalAlpha = al * (o.ma === undefined ? .7 : o.ma) * (1 - .45 * d); g.drawImage(x.canvas, 0, (s - hh) / 2, W / 2, hh / 2, Math.sin(y * .21 + TAU * t / T * 9) * lerp(.6, 7, d) + Math.sin(y * .053 - TAU * t / T * 5) * 5 * d, s - hh, W, hh); } g.restore(); }
  const pulse = (i, s) => .5 + .5 * Math.sin(TAU * (t / T * (3 + i % 5) + rnd(i, s)));
  const n = Math.round(clamp(D / 9, 26, 90)); for (let i = 0; i < n; i++) { const d = Math.pow((i + rnd(i, 301)) / n, 1.6), y = y0 + 2 + d * D, w = lerp(50, 330, d) * (.4 + rnd(i, 302)), x = lerp(x0 - 60, x1 + 60, rnd(i, 303)) + 16 * d * Math.sin(TAU * (t / T * 2 + rnd(i, 304))), up = i % 3 !== 0; g.globalAlpha = al * calm * (up ? .3 : .24) * (.35 + .65 * pulse(i, 305)); fE(x, y, w, lerp(.7, 3.4, d) * (.6 + .6 * rnd(i, 306)), wdRgb(up ? wdLerp(c.sky[4], c.sky[3], d) : c.sky[0])); }
  // 太阳的光路：正下方，水面上和太阳到地平线一样远的那个高度最亮
  if (o.sun) { const [x, sy, r] = o.sun, low = clamp((wdHour(h) < 12 ? 9.4 - wdHour(h) : wdHour(h) - 14) / 2.4), rgb = wdLerp([255, 236, 190], [255, 158, 78], low), hot = clamp((y0 - sy) / D, .04, .9), m = Math.round(clamp(D / 10, 24, 80)); glowAt([255, 176, 104], .42 * al, x, y0 + hot * D, r * 4.6, Math.max(r * 2.6, D * .42), 1.8);
    for (let i = 0; i < m; i++) { const d = (i + .5) / m, near = Math.exp(-(((d - hot) / (d < hot ? .3 : .24)) ** 2)), k = pulse(i, 320), y = y0 + 3 + d * D, ww = r * lerp(.5, 1.45, d) * (.45 + .6 * rnd(i, 321)) * (.8 + .25 * k) * (.55 + .5 * near); g.globalAlpha = al * clamp((.2 + .78 * near) * (.62 + .38 * k)); fE(x + (rnd(i, 322) - .5) * r * 1.1 * d, y, ww, lerp(1.5, 5.6, d), wdRgb(wdLerp(rgb, [255, 247, 212], near * near))); } }
  (o.lights || []).forEach(({x, w = 40, rgb = [255, 190, 110], a = 1, len = 1}, j) => { const m = Math.round(clamp(D * len / 11, 14, 70)); glowAt(rgb, .3 * a * al, x, y0, w * 2.6, D * len * .8, 1.7);
    for (let i = 0; i < m; i++) { const d = Math.pow((i + .5) / m, 1.35), s = 310 + j, k = pulse(i, s), y = y0 + 3 + d * D * len, ww = w * lerp(.5, 1.15, d) * (.35 + .75 * rnd(i, s + 1)) * (.75 + .3 * k); g.globalAlpha = al * clamp(a * lerp(.95, .22, d) * (.55 + .45 * k)); fE(x + (rnd(i, s + 2) - .5) * w * .8 * d, y, ww, lerp(1.3, 5, d), wdRgb(wdLerp([255, 246, 214], rgb, clamp(d * 1.8 + .15)))); } });
  g.restore(); g.globalAlpha = al;
}

// ======== 六次遮挡转场 ========
// 每样东西先画好一张（半分辨率，横着糊一点：它贴着镜头过去，本来就是糊的），再从右往左推过去。
// 只画在 g 上，轮廓外面完全透明：字那边要拿这个轮廓去挖片名
const WD_WW = 2100, WD_IN = 300;                    // 底图的宽；两边各留 300 给枝叶、雪、毛边，中间 1500 是实的
function wdSmear(key, kn, paint) {
  return wdMemo['wipe' + key] ||= (() => { const tn = wdTintNow, s = wdBake('sharp' + key, WD_WW, H, .5, () => { KN = kn; wdTintNow = null; paint(); }), c = document.createElement('canvas'); c.width = s.width; c.height = s.height; const x = c.getContext('2d'); for (let i = 0; i < 9; i++) { x.globalAlpha = 1 / (i + 1); x.drawImage(s, (i - 4) * 1.4, 0); } delete wdMemo['sharp' + key]; wdTintNow = tn; return c; })();
}
// 一条竖边，慢慢地凹凸；用来做树干、土墙的边
function wdSlab(x0, x1, rough, seed, fill) { g.beginPath(); g.moveTo(x0, -20); for (let y = -20; y <= H + 20; y += 24) g.lineTo(x0 - rough * wdFbm(y / 130, seed, 3), y); for (let y = H + 20; y >= -20; y -= 24) g.lineTo(x1 + rough * wdFbm(y / 130, seed + 9, 3), y); g.closePath(); g.fillStyle = fill; g.fill(); }
const wdHg = (x0, x1, st) => { const q = g.createLinearGradient(x0, 0, x1, 0); st.forEach(([p, c]) => q.addColorStop(p, c)); return q; };
const WD_WIPE = [
  // 0 苗场 → 古町：贴着镜头的老杉树干，树皮一条条竖着裂开，迎风的一侧糊着雪
  () => { const a = WD_IN, b = WD_WW - WD_IN, ced = {fol: '#2b4a4c', deep: '#152a33', tip: '#6d938a'};
    [[a + 40, 250, 1], [a + 60, 980, 2], [a + 30, 1660, 3]].forEach(([x, y, s]) => { for (let i = 0; i < 4; i++) wdPad(x - 70 - i * 42, y + i * 34 + 20 * rnd(s, i), 150 - i * 18, 62 - i * 6, -.42, s * 9 + i, ced); });
    wdSlab(a, b, 34, 3, wdHg(a, b, [[0, '#2c2428'], [.22, '#4e3a33'], [.62, '#80604c'], [.88, '#95735a'], [1, '#5c4840']]));
    for (let i = 0; i < 170; i++) { const u = rnd(i, 401), x = lerp(a + 6, b - 20, u), w = 7 + 20 * rnd(i, 402), y0 = -200 + rnd(i, 403) * H, l = 420 + 1100 * rnd(i, 404), dk = rnd(i, 405) < .55; g.globalAlpha = dk ? .5 : .3; g.fillStyle = dk ? '#241a1a' : '#c09a7a'; g.beginPath(); g.moveTo(x, y0); for (let k = 0; k <= 10; k++) g.lineTo(x + (wdNoise(k * .7, i) - .5) * 44, y0 + l * k / 10); for (let k = 10; k >= 0; k--) g.lineTo(x + (wdNoise(k * .7, i) - .5) * 44 + w * Math.sin(k / 10 * Math.PI), y0 + l * k / 10); g.fill(); }
    g.globalAlpha = 1;
    for (let i = 0; i < 34; i++) { const y = -40 + i * 60 + 40 * rnd(i, 411), u = rnd(i, 412), x = b - 24 - 300 * u * u, r = (46 + 80 * rnd(i, 413)) * (1.25 - .7 * u), pt = Array.from({length: 11}, (_, k) => { const q = k / 11 * TAU, z = .8 + .34 * rnd(i, 640 + k); return [x + Math.cos(q) * r * .5 * z, y + Math.sin(q) * r * 1.7 * z]; }), md = k => [(pt[k % 11][0] + pt[(k + 1) % 11][0]) / 2, (pt[k % 11][1] + pt[(k + 1) % 11][1]) / 2]; g.beginPath(); g.moveTo(...md(0)); for (let k = 1; k <= 11; k++) g.quadraticCurveTo(...pt[k % 11], ...md(k)); g.fillStyle = wdHg(x - r * .5, x + r * .5, [[0, '#9db1d6'], [.45, '#e3eaf7'], [1, '#ffffff']]); g.fill(); }
    [[b - 30, 520, 4], [b - 10, 1330, 5]].forEach(([x, y, s]) => { for (let i = 0; i < 4; i++) wdPad(x + 60 + i * 44, y + i * 36, 160 - i * 20, 66 - i * 6, .42, s * 9 + i, ced); });
  },
  // 1 古町 → 斋藤家：座敷的柱子和土墙，右边最后一根柱子已经照到庭园的光
  () => { const post = (x, w, c0, c1, c2, s) => { g.fillStyle = wdHg(x, x + w, [[0, c0], [.16, c1], [.8, c1], [1, c2]]); g.fillRect(x, 0, w, H); for (let i = 0; i < w / 7; i++) { const gx = x + rnd(i, s) * w, y0 = rnd(i, s + 1) * H - 400; g.globalAlpha = .22; g.strokeStyle = i % 3 ? '#1c0f0a' : '#d69a66'; g.lineWidth = 1.5 + 3 * rnd(i, s + 2); g.beginPath(); g.moveTo(gx, y0); g.bezierCurveTo(gx + 10, y0 + 300, gx - 12, y0 + 700, gx + 4, y0 + 1100); g.stroke(); } g.globalAlpha = 1; };
    const wall = (x, w, c0, c1) => { g.fillStyle = wdHg(x, x + w, [[0, c0], [1, c1]]); g.fillRect(x, 0, w, H); for (let i = 0; i < 260; i++) { const y = rnd(i, 422) * H, px = x + rnd(i, 421 + x) * w; g.globalAlpha = .16; g.strokeStyle = i % 2 ? '#7c5a34' : '#f3d9a4'; g.lineWidth = 2; g.beginPath(); g.moveTo(px, y); g.lineTo(px + 22 * (rnd(i, 423) - .5), y + 16 * (rnd(i, 424) - .5)); g.stroke(); } g.globalAlpha = 1; fR(x, 0, 26, H, 'rgba(60,34,16,.28)'); };
    wall(480, 640, '#b98d56', '#cfa468'); wall(1260, 380, '#cda66c', '#e6c994');
    [[480, 640], [1260, 380]].forEach(([x, w]) => { g.fillStyle = vg(300, 372, '#6b4229', '#472918'); g.fillRect(x, 300, w, 72); fR(x, 372, w, 16, 'rgba(50,26,12,.35)'); g.fillStyle = vg(1640, 1720, '#5e3a25', '#3c2315'); g.fillRect(x, 1640, w, 60); g.fillStyle = vg(1700, H, '#b9a56a', '#8f7c49'); g.fillRect(x, 1700, w, 220); });
    post(WD_IN - 10, 200, '#7c4a2c', '#4f2e1d', '#2a170f', 431); post(1110, 160, '#6d452c', '#583421', '#2f1b12', 441); post(1630, 180, '#4a2d1e', '#7d5638', '#f0d6ac', 451);
  },
  // 2 斋藤家 → 今代司：近处的老松，龟甲一样的树皮，两边是压着雪的松针
  () => { const p = {fol: '#3a5a4b', deep: '#1c332f', tip: '#86a478', pine: true}; wdSlab(WD_IN + 10, WD_WW - WD_IN - 10, 70, 21, wdHg(WD_IN, WD_WW - WD_IN, [[0, '#233d38'], [.5, '#1a2f2e'], [1, '#22383a']]));
    const cx = y => 1000 + 130 * Math.sin(y / 620 + .5), tw = 760; g.beginPath(); for (let y = -20; y <= H + 20; y += 30) g.lineTo(cx(y) - tw / 2 - 30 * wdNoise(y / 90, 4), y); for (let y = H + 20; y >= -20; y -= 30) g.lineTo(cx(y) + tw / 2 + 30 * wdNoise(y / 90, 8), y); g.closePath(); g.save(); g.fillStyle = wdHg(560, 1460, [[0, '#2c211f'], [.35, '#5b4337'], [.75, '#8b6a54'], [1, '#4c3a34']]); g.fill(); g.clip();
    for (let r = 0; r < 15; r++) for (let c = 0; c < 7; c++) { const s = r * 9 + c, y = -60 + r * 150 + (c * 67) % 150 + 50 * rnd(s, 461), x = cx(y) - tw / 2 + (c + .5) * 118 + 46 * (rnd(s, 462) - .5), w = 56 + 22 * rnd(s, 463), hh = 74 + 40 * rnd(s, 464), n = 8; g.beginPath(); for (let k = 0; k < n; k++) { const q = k / n * TAU + .4, z = .74 + .42 * rnd(s, 470 + k); g.lineTo(x + Math.cos(q) * w * z, y + Math.sin(q) * hh * z); } g.closePath(); g.fillStyle = 'rgba(18,10,10,.62)'; g.fill(); g.save(); g.translate(x + 3, y - 4); g.scale(.86, .86); g.translate(-x, -y); g.beginPath(); for (let k = 0; k < n; k++) { const q = k / n * TAU + .4, z = .74 + .42 * rnd(s, 470 + k); g.lineTo(x + Math.cos(q) * w * z, y + Math.sin(q) * hh * z); } g.closePath(); g.fillStyle = ['#8a6650', '#75543f', '#9a7660', '#6a4b3b'][Math.floor(rnd(s, 465) * 4)]; g.globalAlpha = .7; g.fill(); g.restore(); }
    g.globalAlpha = 1; g.fillStyle = wdHg(560, 1460, [[0, 'rgba(14,12,26,.62)'], [.45, 'rgba(14,12,26,.08)'], [.8, 'rgba(255,226,190,.10)'], [1, 'rgba(20,16,30,.4)']]); g.fillRect(400, 0, 1300, H); g.restore();
    for (let i = 0; i < 30; i++) { const L = i % 2, big = rnd(i, 483), y = 30 + i * 64 + 90 * (rnd(i, 481) - .5), x = L ? 380 + 260 * rnd(i, 482) : 1700 - 260 * rnd(i, 482); wdPad(x, y, 110 + 230 * big * big + 40, 48 + 50 * big, (L ? -1 : 1) * .2 + .3 * (rnd(i, 485) - .5), i + 500, {...p, snow: .6 + .5 * rnd(i, 486)}); }
  },
  // 3 今代司 → 万代：靛蓝的大布帘，五幅布，染着酒杯底的蛇目圈。摆动在 wipe 里加
  () => { const a = 190, b = 1910, n = 5, w = (b - a) / n; g.fillStyle = '#0f1c3c'; g.fillRect(a, 0, b - a, H);
    for (let i = 0; i < n; i++) { const x = a + i * w; g.save(); g.beginPath(); g.moveTo(x, 0); g.lineTo(x + w, 0); g.lineTo(x + w, 640); g.quadraticCurveTo(x + w - 4, 1300, x + w - 13, H); g.lineTo(x + 13, H); g.quadraticCurveTo(x + 4, 1300, x, 640); g.closePath(); if (!i || i === n - 1) { g.beginPath(); g.rect(x, 0, w, H); } g.clip(); g.fillStyle = vg(0, H, '#223f7c', '#1a3268'); g.fillRect(x, 0, w, H);
      if (i > 0 && i < 4) { g.strokeStyle = '#e8ecf2'; g.lineWidth = 78; g.beginPath(); g.arc((a + b) / 2, 900, 390, 0, TAU); g.stroke(); fC((a + b) / 2, 900, 190, '#e8ecf2'); }
      for (let k = 0; k < 4; k++) { const fx = x + w * (.12 + .24 * k + .06 * rnd(i, 491 + k)), fw = 34 + 30 * rnd(i, 495 + k), sw = 26 * (rnd(i, 499 + k) - .5); for (const [o, c] of [[0, 'rgba(6,12,34,.34)'], [fw * .8, 'rgba(150,180,236,.17)']]) { g.fillStyle = c; g.beginPath(); g.moveTo(fx + o, 0); g.bezierCurveTo(fx + o + sw, 600, fx + o - sw, 1200, fx + o - fw * .7, H); g.lineTo(fx + o + fw * .9, H); g.bezierCurveTo(fx + o + fw * .4, 1200, fx + o + sw + fw * .3, 600, fx + o + 4, 0); g.fill(); } }
      g.restore(); }
    g.globalAlpha = .06; g.fillStyle = '#cfe0ff'; for (let y = 0; y < H; y += 9) g.fillRect(a, y, b - a, 2); g.globalAlpha = 1; fR(a, 0, 16, H, 'rgba(150,180,236,.3)'); g.fillStyle = wdHg(b - 420, b, [[0, 'rgba(255,150,80,0)'], [1, 'rgba(255,150,80,.4)']]); g.fillRect(b - 420, 0, 420, H);
  },
  // 4 万代 → 居酒屋：桥头的石柱，一块块凿过的花岗石，左边还留着落日，右边已经是街灯
  () => { const a = WD_IN - 10, b = WD_WW - WD_IN + 10; fR(a, 0, b - a, H, '#221a30'); let y = -90, r = 0;
    while (y < H) { const hh = [400, 310, 470, 350][r % 4]; let x = a - (r % 2) * 330, c = 0; while (x < b) { const w = 620 + 320 * rnd(r, 501 + c), X0 = Math.max(a, x + 5), X1 = Math.min(b, x + w - 5), s = r * 11 + c; if (X1 - X0 > 12) { const v = .84 + .3 * rnd(s, 502); g.fillStyle = `rgb(${[92, 76, 112].map(q => q * v | 0)})`; roundRect(X0, y + 5, X1 - X0, hh - 10, 9); g.fill(); g.save(); g.clip(); fR(X0, y + 5, X1 - X0, 9, 'rgba(255,214,184,.32)'); fR(X0, y + hh - 22, X1 - X0, 18, 'rgba(20,12,34,.34)'); for (let i = 0; i < 200; i++) { const px = lerp(X0, X1, rnd(s, i + 510)), py = y + rnd(s + 3, i + 510) * hh; g.globalAlpha = .2; g.fillStyle = i % 3 ? '#2a2030' : '#ecd9d6'; g.beginPath(); g.ellipse(px, py, 5 + 13 * rnd(i, 511), 3 + 4 * rnd(i, 512), .3, 0, TAU); g.fill(); } g.globalAlpha = 1; g.restore(); } x += w; c++; } y += hh; r++; }
    g.fillStyle = vg(610, 700, '#76648a', '#443654'); g.fillRect(a - 60, 610, b - a + 120, 92); fR(a - 60, 702, b - a + 120, 26, 'rgba(16,10,30,.42)'); snowK(a - 64, b + 64, 612, 62, 41); 
    g.globalCompositeOperation = 'source-atop'; g.fillStyle = wdHg(a - 60, b + 60, [[0, 'rgba(255,140,80,.5)'], [.1, 'rgba(232,106,92,.24)'], [.36, 'rgba(66,36,100,.26)'], [.74, 'rgba(26,18,52,.5)'], [1, 'rgba(255,168,84,.34)']]); g.fillRect(0, 0, WD_WW, H); g.globalCompositeOperation = 'source-over';
  },
  // 5 居酒屋 → 苗场夜：木门板，板缝里透着灯，两只灯笼的暗影；后面接上夜里压着雪的杉
  () => { const a = WD_IN - 10; KN = 1; wdSlab(980, WD_WW - WD_IN + 10, 80, 31, '#101a28'); const p = {fol: '#1a2c36', deep: '#0c151f', tip: '#36505e'};
    for (let i = 0; i < 40; i++) { const y = -20 + Math.floor(i / 4) * 205 + 60 * rnd(i, 521), u = i % 4; wdPad(1220 + u * 190 + 50 * rnd(i, 522), y + (u % 2) * 70, 230 + 60 * rnd(i, 523), 92 + 24 * rnd(i, 524), .24 + .2 * rnd(i, 525), i + 600, {...p, snow: .7 + .5 * rnd(i, 526)}); }
    fR(a, 0, 840, H, '#1c100b'); for (let i = 0; i < 6; i++) { const x = a + i * 140; g.fillStyle = wdHg(x, x + 134, [[0, '#6d4228'], [.12, '#54301d'], [.9, '#432516'], [1, '#2b170e']]); g.fillRect(x, 0, 133, H); for (let k = 0; k < 12; k++) { const gx = x + 10 + 114 * rnd(k, 531 + i), y0 = rnd(k, 541 + i) * H - 500; g.globalAlpha = .28; g.strokeStyle = k % 3 ? '#1d0e08' : '#9a6440'; g.lineWidth = 2 + 3 * rnd(k, 551 + i); g.beginPath(); g.moveTo(gx, y0); g.bezierCurveTo(gx + 14, y0 + 320, gx - 14, y0 + 640, gx + 3, y0 + 1100); g.stroke(); } g.globalAlpha = 1; if (i) { g.fillStyle = vg(0, H, '#e08a3c', '#a14c1e'); g.fillRect(x - 6, 0, 5, H); } }
    [240, 1440].forEach(y => { g.fillStyle = vg(y, y + 96, '#5d3822', '#341c10'); g.fillRect(a, y, 840, 96); fR(a, y + 96, 840, 14, 'rgba(10,4,2,.45)'); });
    [[560, 620, 150], [900, 830, 118]].forEach(([x, y, r]) => { g.fillStyle = '#170b08'; g.fillRect(x - 3, 0, 6, y - r * 1.2); g.fillStyle = wdHg(x - r, x + r, [[0, '#2a0b08'], [.5, '#742012'], [1, '#280a07']]); g.beginPath(); g.ellipse(x, y, r, r * 1.22, 0, 0, TAU); g.fill(); g.save(); g.clip(); for (let k = -7; k <= 7; k++) fR(x - r, y + k * r * .17, r * 2, 5, 'rgba(30,6,4,.4)'); g.restore(); fR(x - r * .5, y - r * 1.3, r, r * .2, '#170b08'); fR(x - r * .5, y + r * 1.1, r, r * .2, '#170b08'); });
    fR(1120, 0, 26, H, '#26140c'); fR(1146, 0, 34, H, 'rgba(4,8,18,.5)');
  },
];
const WD_WIPE_KN = [0, 0, 0, .1, .5, 1];
// 遮挡转场：第 k 个接缝（分镜 k → k+1），p 从 -1 到 1，p = 0 是切换的那一刻。
// |p| <= .12 时必须把整个画面盖满；东西从右往左掠过，和镜头往右走一致
function wipe(k, p, t) {
  const im = wdSmear(k, WD_WIPE_KN[k], WD_WIPE[k]), x = W / 2 - WD_WW / 2 - p * (W + WD_WW) / 2;
  if (k !== 3) { g.drawImage(im, x, 0, WD_WW, H); return; }
  // 布帘：上头被杆子带着匀速走，下摆有重量，先拖在后面，再荡过去
  const st = 12, sw = 96 * Math.sin((p + .22) * 2.5) * Math.exp(-.35 * (p + 1)); for (let y = 0; y < H; y += st) { const u = y / H, dx = -sw * Math.pow(u, 1.7) + 9 * u * Math.sin(u * 5 - p * 6); g.drawImage(im, 0, y / 2, WD_WW / 2, st / 2, x + dx, y, WD_WW, st + .6); }
}
// 打开页面以后趁空先烘焙好，免得播到那里顿一下。烘焙只看编号，不影响画出来的样子
if (!params.has('record')) [() => wdCloudMask('cu'), () => wdCloudMask('st'), ...['shade', 'dawn', 'night'].map(m => () => wdNaeba(m)), ...[3, 4, 5, 6, 7, 8].map(i => () => wdNaebaLit(i)), ...WD_WIPE.map((f, k) => () => LINK.includes('wipe') && wdSmear(k, WD_WIPE_KN[k], f))].forEach((f, i) => setTimeout(f, 60 + i * 30));
