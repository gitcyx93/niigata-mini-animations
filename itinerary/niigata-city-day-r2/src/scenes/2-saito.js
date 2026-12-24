// ======== 分镜 2：旧斋藤家别邸========
// 人坐在缘侧上，从屋里往外看。高度：庭园地面 Y = 0，缘侧木板和榻榻米 Y = FL。
// 前后（离镜头由近到远，Z）：榻榻米 → 缘侧（ZI 到 ZO）→ 屋檐 → 池 → 雪吊的大松 → 假山 → 坡上的松林 → 天
(() => {
  const FL = 60, ZI = 40, ZO = 214, ZE = 300, PZ = 880, PX = 78;      // 地板高；缘侧内沿、外沿；檐口；大松的位置
  const SNOW = '#f7f9fc';
  const GOLD = '#d2ae66';

  // ---- 烘焙：一个深度上不动的画烤成一张图。范围是厘米，res 是一厘米几个像素 ----
  const baked = {};
  function bake(key, x0, x1, y0, y1, res, fn) {
    if (baked[key]) return baked[key];
    const c = document.createElement('canvas'), keep = g; c.width = Math.ceil((x1 - x0) * res); c.height = Math.ceil((y1 - y0) * res);
    g = c.getContext('2d'); g.scale(res, res); g.translate(-x0, y1); fn(); g = keep;
    return baked[key] = {c, x0, y1, w: x1 - x0, h: y1 - y0};
  }
  const put = b => g.drawImage(b.c, b.x0, -b.y1, b.w, b.h);
  // 圆滑的闭合外形
  function blob(p, c) { const n = p.length, m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; let s = m(p[n - 1], p[0]); g.beginPath(); g.moveTo(s[0], s[1]); for (let i = 0; i < n; i++) { const e = m(p[i], p[(i + 1) % n]); g.quadraticCurveTo(p[i][0], p[i][1], e[0], e[1]); } g.closePath(); if (c) { g.fillStyle = c; g.fill(); } }

  // 一片雪：p 是外形的点，交给全片共用的雪画笔。th 是雪有多厚
  // p 是一圈点。先照 blob 的画法把边走一遍，每一列取最上和最下，交给 world.js 的雪去上色
  function snowP(p, th, seed) {
    const n = p.length, m = i => [0, 1].map(k => (p[i % n][k] + p[(i + 1) % n][k]) / 2), E = []; for (let i = 0; i < n; i++) { const a = m(i + n - 1), c = p[i], b = m(i); for (let k = 0; k < 10; k++) { const q = k / 10; E.push([0, 1].map(j => (1 - q) * (1 - q) * a[j] + 2 * q * (1 - q) * c[j] + q * q * b[j])); } }
    const xs = E.map(e => e[0]), ys = E.map(e => e[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), top = [], bot = [], N = 26;
    for (let i = 0; i <= N; i++) { const x = lerp(x0 + .01, x1 - .01, .5 - .5 * Math.cos(i / N * Math.PI)), hit = []; E.forEach((a, k) => { const b = E[(k + 1) % E.length]; if ((a[0] - x) * (b[0] - x) <= 0 && a[0] !== b[0]) hit.push(lerp(a[1], b[1], (x - a[0]) / (b[0] - a[0]))); }); top.push([x, Math.min(...hit)]); bot.push([x, Math.max(...hit)]); }
    snowPut(`P${seed}|${th}|${p[0]}|${p[n >> 1]}`, [x0 - 2, y0 - 2, x1 - x0 + 4, y1 - y0 + 4], () => snowBody(top, bot, seed, {r: Math.max(3, th * .9), tilt: .35, rough: .45, wave: th * 5}));
  }
  // 雪堆的底边淡进雪地：从高 a 开始变淡，到高 b 全没了（雪画笔在底边描的那道蓝也一起去掉）
  function melt(a, b) { g.globalCompositeOperation = 'destination-out'; g.fillStyle = vg(-a, -b, 'rgba(0,0,0,0)', '#000'); g.fillRect(-2000, -a, 4000, a + 40); g.globalCompositeOperation = 'source-over'; }
  // 不能透的雪堆（后面有树、树干的切口）：底边染成那里雪地的颜色
  function blend(a, b, rgb) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = vg(-a, -b, `rgba(${rgb},0)`, `rgb(${rgb})`); g.fillRect(-2000, -a, 4000, a + 40); g.globalCompositeOperation = 'source-over'; }
  // 太阳在左后方（和照进屋里的亮块一致），地上的影子都往右、往镜头这边拖，边是软的
  function shade(X, Z, w, a = .5, len = 1) { const d = Z - CAM.z; if (d < 90) return; const k = FOC / d; for (const [o, q, b] of [[.12, .62, 1], [.5, .95, .62]]) { const z = Z - 16 * len * o * 2, x = X + w * o * len; glowAt([98, 132, 194], a * b, SX(x, z), SY(0, z), w * q * k, Math.max(2, (9 + w * .13) * len * CAM.y * FOC / (d * d)), .8); } }

  // ======== 大松 ========（局部厘米，原点在树根，y 向下）
  // 一簇松针：从一点往外散开的细线
  function tuft(x, y, r, a, c, s) { g.strokeStyle = c; g.lineWidth = 1.15; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i < 9; i++) { const q = a + (i / 8 - .5) * 2.3, l = r * (.75 + .35 * rnd(s, i)); g.moveTo(x, y); g.lineTo(x + Math.sin(q) * l, y - Math.cos(q) * l); } g.stroke(); }
  // 一层松枝：下面平、上面拱，雪压在上半边，枝头露出松针
  function pad(cx, cy, r, s, back) {      // back：树冠背后的一层，暗、雪少；'bare'：没有雪的；'cap'：只画雪帽
    const h = r * .43, dome = u => Math.sqrt(Math.max(0, 1 - u * u)) * h, pts = [];
    for (let i = 0; i <= 10; i++) { const u = i / 5 - 1; pts.push([cx + u * r * .9, cy - dome(u) * (.7 + .3 * rnd(s, i))]); }
    for (let i = 9; i > 0; i--) { const u = i / 5 - 1; pts.push([cx + u * r * .85, cy + h * (.16 + .2 * rnd(s + 3, i))]); }
    if (back !== 'cap') {
    blob(pts, '#17362f');
    const n = Math.round(r * 1.5);
    for (let i = 0; i < n; i++) { const u = rnd(s, i + 20) * 2 - 1; tuft(cx + u * r * .92, cy + h * (.3 * rnd(s, i + 90) - .02), 9, u * 1.5 + (rnd(s, i) - .5), i % 3 ? '#1d443a' : '#17362f', s + i); }
    for (let i = 0; i < n; i++) { const u = rnd(s + 1, i + 20) * 2 - 1, v = rnd(s + 1, i + 90); tuft(cx + u * r * .95, cy - dome(u) * v * .8, 8.5, u * 1.2, v > .5 ? '#3d7358' : '#2b5a48', s + i); }
    if (back === 'bare') { for (let i = 0; i < n; i++) { const u = rnd(s + 6, i) * 1.8 - .9; tuft(cx + u * r, cy - dome(u) * (.5 + .45 * rnd(s + 6, i + 40)), 9, u * 1.1, i % 3 ? '#3d7358' : '#6d9a6c', s + i); } for (const [u, w] of [[-.7, 8], [-.12, 5], [.5, 10]]) fE(cx + u * r, cy - dome(u) * .6, w, 2.4, '#dfe9f6', u * .4); return; }
    }
    // 雪：两三个大小不一的鼓包连在一起，下沿不齐
    const m = r > 48 ? 3 : 2, lumps = []; for (let i = 0; i < m; i++) lumps.push([(i + .5) / m * 2 - 1 + (rnd(s, i + 5) - .5) * .25, .75 + .5 * rnd(s, i + 8)]);
    const top = u => cy - dome(u * .98) * .82 - Math.max(...lumps.map(([c, k]) => Math.sqrt(Math.max(0, 1 - ((u - c) / (1.5 / m)) ** 2)) * k)) * r * .17, up = [], lo = [], M = 18;
    for (let i = 0; i <= M; i++) { const u = (i / M * 2 - 1) * .9; up.push([cx + u * r, top(u) + (Math.abs(u) > .88 ? 2 : 0)]); lo.unshift([cx + u * r * .97, cy - dome(u) * (.34 + .34 * rnd(s + 9, i)) + 1]); }
    const cap = up.concat(lo); snowP(cap, r * .3, s);
    if (back === true) blob(cap, 'rgba(104,136,196,.42)');                 // 树冠背后那层照不到太阳
    if (back !== 'cap') for (let i = 0; i < r * .34; i++) { const u = rnd(s + 2, i) * 1.8 - .9; tuft(cx + u * r, cy - dome(u) * (.1 + .3 * rnd(s + 2, i + 40)), 7.5, u * 1.3, rnd(s, i + 60) > .6 ? '#6d9a6c' : '#3d7358', s + i); }
  }
  // 由粗到细的枝干：沿曲线摆一串四边形，左上受光
  const cr = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
  function limb(p, w0, w1, snow) {
    const P = [p[0], ...p, p[p.length - 1]], L = []; for (let i = 1; i < P.length - 2; i++) for (let k = 0; k < 8; k++) L.push([0, 1].map(j => cr(P[i - 1][j], P[i][j], P[i + 1][j], P[i + 2][j], k / 8))); L.push(p[p.length - 1]);
    const N = L.length - 1, nor = i => { const a = L[Math.max(0, i - 1)], b = L[Math.min(N, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; }, w = i => lerp(w0, w1, i / N) / 2;
    const side = (k, off = 0) => L.map((q, i) => { const n = nor(i); return [q[0] + n[0] * w(i) * k + off, q[1] + n[1] * w(i) * k]; });
    const fill = (a, b, c) => { g.beginPath(); g.moveTo(a[0][0], a[0][1]); smooth(a); smooth(b.slice().reverse()); g.closePath(); g.fillStyle = c; g.fill(); };
    fill(side(1), side(-1), '#4a3029'); const lx = nor(N >> 1)[0] > 0 ? -1 : 1; fill(side(lx), side(lx * .1), '#80533f');
    if (w0 > 20) for (let i = 1; i < N; i++) { const n = nor(i); for (const k of [-.55, .1, .6]) { const x = L[i][0] + n[0] * w(i) * (k + .3 * (rnd(i, k * 9) - .5)), y = L[i][1] + n[1] * w(i) * k; g.save(); g.translate(x, y); g.rotate(Math.atan2(n[1], n[0]) + .15); fE(0, 0, w(i) * .3, 5.5, k * lx > .2 ? '#96644a' : '#3a2622'); g.restore(); } }
    if (snow) { const t = L.map((q, i) => [q[0], q[1] - w(i) * .75]), b = L.map((q, i) => [q[0], q[1] - w(i) * .75 - (2.5 + w(i) * .7) * Math.sin(Math.PI * clamp(i / N * .96 + .02)) ** .4]); fill(b, t, '#eef3fa'); }
  }
  const TR = [[0, 6], [-34, -84], [20, -190], [36, -270], [-6, -372], [14, -470], [6, -520]];
  // 每一层：[x, 高, 半宽, 枝从树干哪里长出来]。左下那根长枝伸到池上，是这棵树的姿态
  const PADS = [[34, 572, 50, [8, 500], 4], [104, 498, 58, [8, 430], 1], [-44, 496, 54, [10, 440], 5], [-112, 412, 64, [0, 372], 2], [152, 414, 84, [30, 300], 3], [-190, 336, 72, [22, 262], 6], [44, 344, 62, [34, 280], 9], [186, 296, 56, [28, 230], 7], [98, 226, 62, [4, 150], 8]];
  const BACK = [[40, 520, 54, 21], [30, 432, 74, 22], [-60, 340, 70, 24], [116, 336, 70, 25]];
  const LONG = [[-206, 246, 66, 11], [-292, 216, 62, 12]];                 // 长枝上的两层
  const TOPY = 690;                                                        // 雪吊柱子的顶
  const rope = (x, y, a) => { g.strokeStyle = a; g.beginPath(); g.moveTo(6, -TOPY + 8); g.lineTo(x, -y); g.stroke(); };
  function pineBack() {
    g.lineWidth = 1.5; for (const [x, y, r] of PADS) for (const u of [-.5, .72]) rope(x + u * r, y + 4, '#a98d58');
    fP([[6, -300], [6, -TOPY]], '#6a5136', 1, 7); fP([[4.4, -300], [4.4, -TOPY]], '#a07e52', 1, 2.4);
    for (const [x, y, r, s] of BACK) pad(x, -y, r, s * 13, true);
    limb(TR, 46, 9);
    for (const [x, y, , [ax, ay]] of PADS) limb([[ax, -ay], [(ax + x) / 2, -(ay + y) / 2 + 16], [x, -y + 6]], 13, 5, true);
    for (const [x, y, r, , s] of PADS) pad(x, -y, r, s * 13);
  }
  // 长枝单独一张：第二步里落雪以后只有它弹
  function pineLong() {
    limb([[-14, -128], [-80, -186], [-150, -222], [-222, -218], [-292, -208]], 24, 6, true);
    LONG.forEach(([x, y, r, s], i) => pad(x, -y, r, s * 13, i === 0 && 'bare'));
  }
  function pineFront() {
    g.lineWidth = 1.4; for (const [x, y, r, , s] of PADS) { if (s === 4) continue; for (const u of [-.86, .12, .9]) { rope(x + u * r, y + (Math.abs(u) > .5 ? 2 : 14), GOLD); } }
    // 柱顶的草束和一圈圈的绳
    blob([[-6, -TOPY + 20], [-4, -TOPY - 4], [-13, -TOPY - 26], [6, -TOPY - 20], [25, -TOPY - 28], [16, -TOPY - 4], [18, -TOPY + 20], [6, -TOPY + 25]], '#c99f55');
    for (const y of [0, 6, 12]) fP([[-5, -TOPY + y], [6, -TOPY + y + 3, 17, -TOPY + y]], '#8d6a38', 1, 2); fE(6, -TOPY - 25, 15, 6, SNOW);
  }
  const PB = () => bake('pb', -290, 300, -20, 730, 1.35, pineBack);                 // 前面的绳子每帧直接画线，比贴一张大半透明的图快
  const PL = () => bake('pl', -380, 10, 90, 330, 1.35, pineLong);          // 长枝，里面那一层不带雪；雪帽单独一张，要掉的就是它
  const CAP = () => bake('cap', -290, -122, 226, 312, 2, () => pad(LONG[0][0], -LONG[0][1], LONG[0][2], LONG[0][3] * 13, 'cap'));
  // 倒影用的一张很小的图：放大以后自然是糊的，水面看着静
  const PR = () => bake('pr', -390, 300, -20, 730, .3, () => { g.imageSmoothingQuality = 'high'; for (let i = 0; i < 8; i++) { g.save(); g.globalAlpha = 1 / (i + 1); g.translate((i % 4 - 1.5) * 4, (i * 5 % 8 - 3.5) * 7); put(PB()); put(PL()); put(CAP()); g.restore(); } });
  // v：雪帽开始滑动以后过了几秒，负数是还没动。SL 秒时整块离开枝条
  const SL = .3, V0 = 60, VT = 300, TAU0 = .31, LX = LONG[0][0], LY = -LONG[0][1] - 20;
  const drop = q => VT * q - (VT - V0) * TAU0 * (1 - Math.exp(-q / TAU0));      // 松散的雪有空气托着：先越落越快，很快就到头，不是石头那样砸下来
  const LAND = .92;                                                        // 离开枝条到落地多少秒
  const ROOT = [-14, -128];                                                // 长枝从树干长出来的地方，弯和弹都绕着它转
  // 平时有一点风。先被压得更低，雪一离开就往上弹，过头，回来，越荡越小，慢慢停
  const breeze = v => .0045 * Math.sin(v * 1.9 + 1) + .002 * Math.sin(v * 3.3);
  const bounce = v => { const w = v - SL, low = -.045; return breeze(v) + (w <= 0 ? low * smoother((v + .5) / .6) : .062 + (low - .062) * Math.exp(-1.55 * w) * Math.cos(TAU * 1.05 * w)); };
  const shiver = v => { const w = v - SL; return .0011 * Math.sin(v * 1.6) + (w > 0 ? -.0045 * Math.exp(-1.4 * w) * Math.sin(TAU * 1.05 * w - .5) - .0045 * Math.exp(-1.4 * w - 6 * w) * Math.sin(.5) : 0); };      // 整棵树跟着轻轻一颤
  const about = a => { g.translate(ROOT[0], ROOT[1]); g.rotate(a); g.translate(-ROOT[0], -ROOT[1]); };
  function bigPine(v) {
    const a = bounce(v), c = Math.cos(a), n = Math.sin(a), w = v - SL;
    g.save(); g.rotate(shiver(v));
    put(PB()); g.save(); about(a); put(PL()); g.restore();
    g.lineWidth = 1.4; g.strokeStyle = GOLD;                               // 长枝的绳：上头不动，枝抬高了就松一点，雪一走像弦一样颤几下
    let e = 0; for (const [x, y, r] of LONG) for (const u of [-.55, .35]) { const dx = x + u * r - ROOT[0], dy = -y - 12 - ROOT[1], X = ROOT[0] + dx * c - dy * n, Y = ROOT[1] + dx * n + dy * c, hum = w > 0 ? 15 * Math.exp(-1.9 * w) * Math.sin(TAU * (3.1 + .35 * e) * w) : 0, sag = Math.max(0, a); e++;
      g.beginPath(); g.moveTo(6, -TOPY + 8); g.quadraticCurveTo((6 + X) / 2 - sag * 90 + hum, (Y - TOPY) / 2 + sag * 190 - hum * .55, X, Y); g.stroke(); }
    if (v <= SL) { const q = ramp(v, 0, SL); g.save(); about(a); g.translate(-3 * q * q, V0 * SL / 2 * q * q); put(CAP()); g.restore(); }
    pineFront(); g.restore(); if (v > 0) fall(v);
  }
  // 把雪帽沿着毛糙的边裂成大小不一的碎块。每块是雪帽图上的一片，合起来就是原来那一整块
  const NC = 15; let BITS = null;
  function bits() {
    if (BITS) return BITS;
    const B0 = CAP(), w = B0.c.width, h = B0.c.height, src = B0.c.getContext('2d').getImageData(0, 0, w, h), seeds = Array.from({length: NC}, (_, i) => [w * (.1 + .8 * (i + .5 + .7 * (rnd(i, 91) - .5)) / NC), h * (.28 + .5 * rnd(i, 92)), 26 * rnd(i, 93) ** 2]);
    const out = seeds.map(() => new ImageData(w, h)), sum = seeds.map(() => [0, 0, 0]), box = seeds.map(() => [w, h, 0, 0]);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const k = (y * w + x) * 4; if (!src.data[k + 3]) continue; const nx = x + 40 * (wdFbm(x / 27, y / 27, 2) - .5), ny = y + 40 * (wdFbm(x / 27 + 40, y / 27 + 9, 2) - .5);
      let b = 0, m = 1e9; for (let i = 0; i < NC; i++) { const d = Math.hypot(nx - seeds[i][0], (ny - seeds[i][1]) * .8) - seeds[i][2]; if (d < m) { m = d; b = i; } } for (let q = 0; q < 4; q++) out[b].data[k + q] = src.data[k + q]; sum[b][0] += x; sum[b][1] += y; sum[b][2]++; const e = box[b]; e[0] = Math.min(e[0], x); e[1] = Math.min(e[1], y); e[2] = Math.max(e[2], x + 1); e[3] = Math.max(e[3], y + 1); }
    return BITS = out.map((d, i) => { const c = document.createElement('canvas'), n = sum[i][2] || 1, X = Math.max(0, box[i][0] - 1), Y = Math.max(0, box[i][1] - 1), cw = Math.max(1, Math.min(w, box[i][2] + 1) - X), ch = Math.max(1, Math.min(h, box[i][3] + 1) - Y); c.width = cw; c.height = ch; c.getContext('2d').putImageData(d, -X, -Y); const u = document.createElement('canvas'), z = u.getContext('2d'); u.width = cw; u.height = ch; z.drawImage(c, 0, 0); z.globalCompositeOperation = 'source-in'; z.fillStyle = '#8facd6'; z.fillRect(0, 0, cw, ch); return {c, u, l: B0.x0 + X / 2, t: -B0.y1 + Y / 2, w: cw / 2, h: ch / 2, x: B0.x0 + sum[i][0] / n / 2, y: -B0.y1 + sum[i][1] / n / 2, size: Math.sqrt(sum[i][2]) / 2}; });
  }
  // 落雪：离开枝条后先是一整块；半空裂成三大块，再碎；碎得越小越被空气托着，落在后面；落地扬起一小团
  const PILE = () => bake('pile', -64, 56, -4, 26, 3, () => { driftK(-58, 50, 2, 20, 7); blend(11, 3, '240,245,251'); melt(5, 0); });
  function fall(v) {
    const w = v - SL, B0 = CAP(), a0 = bounce(SL), y0 = V0 * SL / 2;
    for (let i = 0; i < 26; i++) { const f = i / 25, v1 = w - .08 - .85 * f, life = 1.2 + .8 * rnd(i, 61); if (v1 <= 0 || v1 > life) continue;      // 一路上留在空中的雪粉
      const q = v1 / life; glowAt([250, 252, 255], .5 * (1 - q) ** 1.4 * clamp(v1 * 7), LX + (rnd(i, 62) - .5) * (60 + 40 * f) - q * 18, LY + 20 + f * 215 + 26 * q, 14 + 30 * q, 12 + 24 * q, 1.1); }
    if (w > 0 && w <= .24) { g.save(); g.translate(-3, y0 + drop(w)); about(a0); put(B0); g.restore(); }      // 还是一整块
    if (w > .24 && w < LAND + .6) bits().forEach((b, i) => {
      const grp = i < 5 ? 0 : i < 10 ? 1 : 2, g1 = w - .24, g2 = Math.max(0, w - .38 - .14 * rnd(i, 95)), small = clamp((22 - b.size) / 14);
      const dx = -3 + (grp - 1) * 24 * g1 + (rnd(i, 96) - .5) * 52 * g2, dy = y0 + drop(w) - Math.pow(g1, 1.5) * [34, 0, 58][grp] - g2 * 70 * small * rnd(i, 97), rot = (grp - 1.2) * .3 * g1 + (rnd(i, 98) - .5) * 2.6 * g2, k = 1 - .36 * clamp(g2 / .6);
      if (b.y + dy > -14) return; g.save(); g.translate(dx, dy); about(a0); g.translate(b.x, b.y); g.rotate(rot); g.scale(k, k); const th = 4.5 * clamp(g1 / .14); g.drawImage(b.u, b.l - b.x + th * Math.sin(rot) + th * .3, b.t - b.y + th * Math.cos(rot), b.w, b.h); g.drawImage(b.c, b.l - b.x, b.t - b.y, b.w, b.h); g.restore(); });
    if (w < 2.2) for (let i = 0; i < 80; i++) { const born = .12 + .5 * rnd(i, 71), q = w - born; if (q <= 0) continue; const y = LY + 16 + drop(born) + (110 + 130 * rnd(i, 73)) * q; if (y > -3) continue;      // 细碎的雪粒，从整块上掉下来
      g.globalAlpha = .45 + .5 * rnd(i, 76); fE(LX - 4 + (rnd(i, 74) - .5) * 104 * (1 + .7 * q) + 5 * Math.sin(q * 4 + i), y, .7 + 1.9 * rnd(i, 75) ** 3, .6 + 1.3 * rnd(i, 75) ** 3, '#fbfdff', i); } g.globalAlpha = 1;
    for (let i = 0; i < 16; i++) { const q = w - .1 * rnd(i, 101); if (q > 0 && q < 1.1) { g.globalAlpha = .8 * (1 - q / 1.1); fC(LONG[1][0] + (rnd(i, 102) - .5) * 100, -LONG[1][1] - 20 - 46 * q * rnd(i, 103) + 90 * q * q, .8 + rnd(i, 104), '#fbfdff'); } } g.globalAlpha = 1;      // 枝头那一层被弹起来的一点粉
    const z = w - LAND; if (z > 0) {
      if (z < 2) for (const [rgb, al, oy] of [[[132, 164, 210], .42, 8], [[253, 254, 255], .95, 0]]) for (let i = 0; i < 13; i++) { const q = clamp(z / (1.2 + .7 * rnd(i, 81))), e = 1 - (1 - q) ** 3, x = i / 6 - 1; glowAt(rgb, al * (1 - q) ** 1.2 * clamp(z * 10), LX + x * (30 + 56 * e), -8 + oy - (16 + 92 * rnd(i, 82) * (1 - .6 * x * x)) * e * (1 - .5 * q), 14 + 24 * e, 12 + 20 * e, 1); }
      const e = easeOut(z / .4); g.save(); g.translate(LX, 3); g.scale(.4 + .6 * e, e); put(PILE()); g.restore(); }
  }

  // ======== 庭园里的小件 ========
  function stone(w, h, s, cap = 1) {
    const p = [[-w * .5, 2], [-w * .52, -h * .5], [-w * (.3 + .1 * rnd(s)), -h * (.9 + .1 * rnd(s, 1))], [w * .15, -h], [w * .46, -h * (.6 + .3 * rnd(s, 2))], [w * .53, -h * .2], [w * .45, 3]];
    blob(p, '#5f6b7b'); blob([[-w * .44, 0], [-w * .46, -h * .5], [-w * .2, -h * .9], [w * .02, -h * .7], [-w * .08, 0]], '#8492a4');
    if (cap) { snowP([[-w * .5, -h * .52], [-w * .4, -h * 1.02], [-w * .05, -h * 1.22], [w * .34, -h * 1.1], [w * .54, -h * .5], [w * .2, -h * .72], [-w * .1, -h * .6], [-w * .32, -h * .7]], h * .5, s); }
  }
  function lantern() {   // 雪见灯笼：三只脚，矮矮地立在池边，伞盖上厚厚的雪
    for (const x of [-20, 0, 21]) fP([[x * .7, -46], [x * 1.25, -24, x * 1.1, 2]], '#6a7583', 1, 8);
    blob([[-31, -44], [-28, -55], [0, -57], [28, -55], [31, -44], [0, -40]], '#8b97a6'); fR(-17, -80, 34, 25, '#7b8796'); fR(-17, -80, 11, 25, '#9aa6b4'); fR(-5, -76, 14, 17, '#f4c877'); fR(1, -76, 1.8, 17, '#7b8796');
    blob([[-54, -77], [-46, -86], [-16, -99], [0, -102], [16, -99], [46, -86], [54, -77], [0, -73]], '#6a7583');
    snowP([[-55, -82], [-40, -101], [-14, -115], [8, -117], [36, -104], [55, -83], [30, -88], [4, -85], [-24, -89]], 20, 3); fE(0, -118, 7, 8, '#7b8796'); fE(-1, -123, 8, 5, SNOW);
  }
  function straw(h, s) {  // 冬围：灌木外面用草席裹成一个尖
    blob([[-h * .32, 2], [-h * .27, -h * .4], [-h * .06, -h * .95], [h * .07, -h * .95], [h * .27, -h * .4], [h * .33, 2]], '#c6a368'); blob([[0, 2], [h * .06, -h * .9], [h * .27, -h * .4], [h * .33, 2]], '#a5824d');
    for (let i = 0; i < 8; i++) fP([[(i / 7 - .5) * h * .56, 0], [(i / 7 - .5) * h * .06, -h * .9]], i % 2 ? '#8f6f40' : '#dcbf86', 1, 1); for (const k of [.3, .64]) fP([[-h * .29 * (1.05 - k), -h * k], [0, -h * k + 5, h * .29 * (1.05 - k), -h * k]], '#6f532f', 1, 2.4);
    snowP([[-h * .16, -h * .7], [-h * .06, -h * 1.06], [h * .06, -h * 1.05], [h * .15, -h * .72], [0, -h * .8]], h * .2, s);
  }
  function shrub(w, h, s) { blob([[-w * .5, 2], [-w * .5, -h * .6], [-w * .2, -h], [w * .25, -h], [w * .5, -h * .55], [w * .5, 2]], '#2c5346'); for (let i = 0; i < 26; i++) fE((rnd(s, i) - .5) * w * .9, -rnd(s, i + 40) * h * .5, 4, 2.6, i % 2 ? '#3d6b55' : '#1f4238', rnd(s, i) * 3); snowP([[-w * .53, -h * .4], [-w * .44, -h * .95], [-w * .1, -h * 1.22], [w * .3, -h * 1.12], [w * .54, -h * .42], [w * .25, -h * .55], [0, -h * .45], [-w * .3, -h * .6]], h * .5, s); }

  // ======== 远处：坡上的松林、假山 ========
  function slope() {
    const hill = x => 250 + 95 * Math.sin(x / 520 + 1.9) + 28 * Math.sin(x / 170);
    const up = a => { const r = []; for (let x = -1500; x <= 1500; x += 60) r.push([x, -hill(x) * a]); return r; };
    const band = (a, c) => { g.beginPath(); g.moveTo(-1500, 20); smooth(up(a)); g.lineTo(1500, 20); g.closePath(); g.fillStyle = c; g.fill(); };
    band(1, '#d3e0f0');
    const row = (n, a, h0, h1, s, haze) => { for (let i = 0; i < n; i++) { const x = -1450 + 2900 * (i + .2 + .6 * rnd(s, i)) / n, h = lerp(h0, h1, rnd(s, i + 50)); rnd(s, i + 99) > .3 ? pineK(x, -hill(x) * a, h, s + i) : cedarK(x, -hill(x) * a, h * 1.05, s + i, '#2b5049'); }
      g.globalCompositeOperation = 'source-atop'; g.fillStyle = haze; g.fillRect(-1500, -900, 3000, 930); g.globalCompositeOperation = 'source-over'; };
    row(24, .92, 230, 330, 3, 'rgba(166,198,230,.66)'); band(.7, 'rgba(226,236,247,.95)');
    row(19, .62, 230, 320, 40, 'rgba(164,198,230,.56)'); band(.36, '#eef3fa');
  }
  function mound() {   // 假山：两个错开的缓坡，石头和修圆的灌木
    const b = (x0, x1, h, s) => { const p = []; g.save(); for (let i = 0; i <= 14; i++) p.push([lerp(x0, x1, i / 14), -h * Math.sin(i / 14 * Math.PI) ** .8 * (.85 + .2 * rnd(s, i))]); const ap = Math.min(h * .4, 22), bot = p.map(([x], i) => [x, 1 + ap * Math.sin(i / 14 * Math.PI) ** .5]); snowPut(`B${x0}|${x1}|${h}|${s}`, [x0 - 1, -h * 1.15, x1 - x0 + 2, h * 1.2 + ap + 2], () => snowBody(p, bot, s, {r: h * .8, tilt: .35, rough: .6, wave: h * 2.6, fade: ap * 1.25})); g.restore(); };
    const at = (x, y, f) => { g.save(); g.translate(x, -y); softE(34, 2, 80, 11, [98, 132, 194], .6); f(); g.restore(); };
    b(-1150, -300, 130, 1); at(-820, 100, () => shrub(120, 58, 1)); at(-560, 96, () => straw(110, 2)); at(-420, 52, () => stone(90, 52, 4));
    b(180, 1000, 150, 5); at(520, 132, () => straw(118, 5)); at(400, 96, () => shrub(120, 56, 6)); at(650, 118, () => stone(100, 62, 7)); at(290, 42, () => stone(80, 48, 8));
    b(-560, 420, 74, 9); at(-330, 46, () => shrub(108, 50, 10)); at(-150, 44, () => shrub(210, 92, 14)); at(-250, 40, () => stone(76, 46, 11)); at(230, 40, () => shrub(96, 46, 12));
  }

  // ======== 池 ========（世界坐标的外形，每帧按镜头投影）
  const POND = [[-20, 516], [70, 488], [190, 500], [330, 560], [372, 650], [300, 740], [180, 768], [90, 800], [0, 790], [-56, 736], [-78, 650], [-64, 566]];
  const EDGE = [[-84, 566, 54, 22], [-74, 742, 70, 32], [-20, 796, 50, 20], [-190, 800, 84, 42], [-300, 720, 96, 40], [-420, 640, 70, 30], [130, 796, 52, 20], [276, 764, 80, 38], [318, 742, 60, 28], [372, 690, 78, 38], [392, 600, 64, 30], [300, 536, 66, 22]];
  function pond(t, v) {
    const pr = POND.map(([X, Z]) => [SX(X, Z), SY(0, Z)]), y0 = Math.min(...pr.map(p => p[1])), y1 = Math.max(...pr.map(p => p[1]));
    g.save(); g.translate(0, -5); blob(pr, '#8fa9c6'); g.restore();                       // 雪岸的厚度
    g.save(); blob(pr); g.clip(); g.fillStyle = vg(y0, y1, '#4f86ac', '#7db4dd'); g.fillRect(0, y0 - 5, W, y1 - y0 + 10);
    // 倒影：坡、松、天，压暗一点，不起波
    g.globalAlpha = .75; plane(1500, () => { g.scale(1, -.3); put(slopeB()); });
    g.globalAlpha = .8; plane(PZ, () => { g.translate(PX + 1.4 * Math.sin(t * 1.3), 0); g.scale(1, -.25 - .004 * Math.sin(t * 1.7)); put(PR()); });
    g.globalAlpha = 1; g.fillStyle = 'rgba(58,116,154,.34)'; g.fillRect(0, y0 - 5, W, y1 - y0 + 10);
    for (let i = 0; i < 7; i++) { const X = -140 + 420 * rnd(i, 3) + 16 * Math.sin(t * .55 + i * 2), Z = 520 + 240 * rnd(i, 4), k = kZ(Z); g.globalAlpha = .28 + .16 * Math.sin(t * 1.1 + i * 1.7); fE(SX(X, Z), SY(0, Z), (30 + 50 * rnd(i, 5)) * k, 1.1, '#dcecf8'); }
    for (let i = 0; i < 4; i++) { const q = (v - SL - LAND - .05 - .22 * i) / 2.2; if (q <= 0 || q >= 1) continue; const X = [-28, 22, -6, 60][i], Z = [700, 742, 640, 690][i]; if (Z - CAM.z < 40) continue; const k = kZ(Z), R = (8 + 62 * easeOut(q)) * k; g.globalAlpha = .5 * (1 - q) ** 1.5; g.strokeStyle = '#e6f2fb'; g.lineWidth = 1.6; g.beginPath(); g.ellipse(SX(X, Z), SY(0, Z), R, R * CAM.y / (Z - CAM.z), 0, 0, TAU); g.stroke(); }      // 雪粉落到水上，几圈很轻的水纹
    g.globalAlpha = 1; g.restore();
  }
  const slopeB = () => bake('slope', -1500, 1500, -20, 900, .75, slope);

  // 天：这 6 秒里天色几乎不变，烤成一张，跟着镜头挪一点点
  const skyB = () => bake('sky', 0, W, -1080, 0, 1, () => { const x = CAM.x; CAM.x = 0; sky(13.65, {hz: 1040, cloud: .4, t: 17}); CAM.x = x; });

  // ======== 屋子 ========
  const PIL_O = [-514, -150, 172, 536], PIL_I = [-468, -110, 124, 482];
  function eaves() {
    // 檐底：从檐口斜着往里升，椽子朝镜头张开
    quad([[-1200, 432, ZE], [1200, 432, ZE], [1200, 520, 40], [-1200, 520, 40]], vg(SY(520, 40), SY(432, ZE), '#38261d', '#76523c'));
    for (let X = -912; X <= 912; X += 38) quad([[X - 5, 431, ZE], [X + 5, 431, ZE], [X + 5, 505, 60], [X - 5, 505, 60]], vg(SY(505, 60), SY(431, ZE), '#241812', '#4a3226'));
    plane(ZE, (a, b) => { B(a, 428, b, 440, '#3a2820'); const n0 = Math.floor(a / 46), n1 = Math.ceil(b / 46), lo = [];
      for (let i = n0; i <= n1; i++) lo.push([i * 46, -424 + 9 * rnd(i, 71)]);
      g.beginPath(); g.moveTo(a - 60, -438); g.lineTo(a - 60, -424); smooth(lo); g.lineTo(b + 60, -438); g.closePath(); g.fillStyle = vg(-438, -414, '#8fa6c8', '#f3f7fc'); g.fill();
      for (let i = n0 * 3; i <= n1 * 3; i++) if (rnd(i, 31) > .62) { const x = i * 15.3 + 6 * rnd(i, 3), l = 7 + 20 * rnd(i, 32) ** 2; fP([[x - 1.6, -421], [x + 1.6, -421], [x + .2, -421 + l]], 'rgba(226,240,252,.9)'); } });
  }
  function floor() {
    const kE = SY(FL, ZO), kI = SY(FL, ZI);
    // 缘侧：擦亮的木板，映着外面的亮
    quad([[-1200, FL, ZO], [1200, FL, ZO], [1200, FL, ZI], [-1200, FL, ZI]], vg(kE, kI, '#c08a5a', '#7d4a2c'));
    const nb = 9; for (let i = 0; i < nb; i++) { const za = lerp(ZO, ZI, i / nb), zb = lerp(ZO, ZI, (i + 1) / nb); quad([[-1200, FL, za], [1200, FL, za], [1200, FL, zb], [-1200, FL, zb]], `rgba(${i % 2 ? '255,232,196' : '92,48,24'},${.05 + .07 * rnd(i, 8)})`); const y = SY(FL, zb); fR(0, y - 1, W, 1.6, 'rgba(82,44,24,.5)'); for (let j = -3; j < 4; j++) { const X = j * 236 + 150 * rnd(i, 5); quad([[X, FL, za], [X + .9, FL, za], [X + .9, FL, zb], [X, FL, zb]], 'rgba(82,44,24,.45)'); } }
    // 柱子和大松在木板上的倒影
    for (const X of PIL_O) quad([[X - 6, FL, ZO], [X + 6, FL, ZO], [X + 5, FL, ZO - 120], [X - 5, FL, ZO - 120]], vg(kE, kI, 'rgba(70,38,22,.75)', 'rgba(70,38,22,0)'));
    // 榻榻米
    quad([[-1200, FL, ZI], [1200, FL, ZI], [1200, FL, -260], [-1200, FL, -260]], vg(kI, H, '#d8cf9d', '#a79a68'));
    for (let i = 0; i < 46; i++) { const z = ZI - i * 3.2; if (z - CAM.z > 60) { const y = SY(FL, z); fR(0, y, W, 1.3, 'rgba(112,102,58,.17)'); } }
    for (const X of [-446, -264, -82, 100, 282, 464]) quad([[X - 3.6, FL, ZI], [X + 3.6, FL, ZI], [X + 3.6, FL, -260], [X - 3.6, FL, -260]], '#35493f');
    quad([[-1200, FL, ZI + 9], [1200, FL, ZI + 9], [1200, FL, ZI - 4], [-1200, FL, ZI - 4]], '#6b4129'); fR(0, SY(FL, ZI + 9), W, 2, '#b98a5c');
    // 午后的太阳从庭园那边照进来：亮块和柱影斜着落在地上
    const sun = (X0, X1) => quad([[X0, FL + .1, ZO], [X1, FL + .1, ZO], [X1 + 163, FL + .1, -260], [X0 + 163, FL + .1, -260]], vg(kE, SY(FL, -130), 'rgba(255,240,206,.42)', 'rgba(255,240,206,.3)'));
    for (let i = 0; i < PIL_O.length - 1; i++) sun(PIL_O[i] + 7, PIL_O[i + 1] - 7); sun(-1100, PIL_O[0] - 7); sun(PIL_O[3] + 7, 1100);
    fR(0, kE - 1, W, 4, '#fff3da'); quad([[-1200, FL, ZO], [1200, FL, ZO], [1200, FL - 9, ZO], [-1200, FL - 9, ZO]], '#7a4a2d');
  }
  // 空着的坐垫：有人起身看庭园去了
  function cushion(X, Z, c, c2) {
    const q = (e, dy) => { const w = 27 + e, p = []; for (const [a, b] of [[-1, 1], [0, 1.05], [1, 1], [1.04, 0], [1, -1], [0, -1.05], [-1, -1], [-1.04, 0]]) p.push([SX(X + a * w, Z + b * w * .8), SY(FL + dy, Z + b * w * .8)]); return p; };
    blob(q(4, 0), 'rgba(84,70,34,.35)'); blob(q(2, 2), c2); blob(q(0, 7), c); blob(q(-7, 7.6), 'rgba(255,255,255,.07)'); fE(SX(X, Z), SY(FL + 7, Z), 9, 4, c2);
  }
  function pillar(X, Z, w, top) { plane(Z, () => { B(X - w / 2, FL, X + w / 2, top, '#6d4630'); B(X - w / 2, FL, X - w * .2, top, '#996748'); B(X + w * .3, FL, X + w / 2, top, '#4b2f22'); for (let i = 0; i < 3; i++) fP([[X - w * .1 + i * w * .16, -FL - 40], [X - w * .02 + i * w * .16, -FL - 170, X - w * .08 + i * w * .15, -top + 20]], 'rgba(66,38,24,.35)', 1, .7); }); }
  function beam() { plane(ZO, (a, b) => { g.fillStyle = vg(-436, -398, '#3a261d', '#5a3b2a'); g.fillRect(a, -436, b - a, 38); B(a, 398, b, 402, '#8a5c40'); }); }

  // ======== 抹茶和和果子 ========（原点在碗底、盘底中央）
  function bowl(tilt = 0) {   // 碗斜了，碗口从侧面看就合成一条线，茶看不见；还看得见的时候茶面保持水平
    const o = clamp(1 - Math.abs(tilt) / .3);
    blob([[-9, 0], [-9.6, -9], [-9.2, -12.5], [9.2, -12.5], [9.6, -9], [9, 0], [4, .6], [-4, .6]], '#3b3a44'); blob([[-9.2, -4], [-9.4, -12], [-3.5, -12.4], [-4.5, -6], [-6, -1]], '#686876'); fE(0, -12.3, 9, .5 + 1.9 * o, '#5a5966');
    if (o > .02) { g.save(); g.beginPath(); g.ellipse(0, -12.1, 7.9, 1.9 * o, 0, 0, TAU); g.clip(); g.translate(0, -12); g.rotate(-tilt); fE(0, 0, 8.4, 1.8 * o, '#86ad45'); fE(-1.5, -.3, 4.6, .9 * o, '#b3cf72'); g.restore(); }
    fR(-4, 0, 8, 1.6, '#2a2932'); }
  function sweets() {
    fE(3, 1, 26, 4.6, 'rgba(70,34,18,.4)'); blob([[-24, -4], [-22, 0], [22, 0], [24, -4], [20, -7.4], [-20, -7.4]], '#7d2219'); fE(0, -4.6, 22, 3.6, '#a8372a');
    fE(0, -5.6, 13.5, 3, '#cfd8dc'); fE(0, -6.4, 13.5, 2.9, '#f8f6ee');                    // 小碟
    // 练切：一朵淡红的椿，黄芯，一片叶
    fE(8.5, -8, 5, 1.8, '#5c8f4a', -.3); for (const [x, y, r, c] of [[-5, -10, 5, '#e58f9c'], [4.6, -10, 5, '#d97688'], [-.4, -8.8, 5.6, '#ea9ca7'], [-2.6, -13, 4.8, '#f4b9bf'], [2.8, -13, 4.6, '#eda4ae']]) fE(x, y, r, r * .74, c); fE(0, -13, 2.4, 1.6, '#f3c95a');
    fP([[15, -8.4], [22, -10]], '#5a4028', 1, 1.1);
  }

  // ======== 三位和这一镜的节拍 ========（u 是进入这一镜后的秒数）
  // 谁也不等谁，动作前后搭着：0 黄衣的客人抬手，顺着枝条指过去，1.3 起放下；0.1 起端碗，1.4 碗到嘴边，越来越慢地经过，2 起放下；
  // 青围巾的客人一直举着相机慢慢走、找角度；0.95 长枝的雪开始滑，1.25 离开枝头，约 2.2 落地，他听见了边走边回头
  const DROP = .95, seg = (u, a, b) => smoother((u - a) / (b - a));
  const sipK = u => .12 + .8 * seg(u, .05, 1.45) + .08 * seg(u, 1.1, 2.3) - .66 * seg(u, 1.95, 3.2);
  function drinker(u, t) {
    stand(-90, FL, 158, () => fE(6, 1, 40, 6, 'rgba(70,34,18,.42)'));
    stand(-90, FL, 158, () => person('g0', {view: 's', sit: 'seiza', pose: 'sip', indoor: 1, t, k: dt => sipK(u + dt), headPitch: 15 * seg(u, 2.3, 3.4), face: u > 2.45 ? 'smile' : 'calm', blink: seg(u, 1.1, 1.45) * (1 - seg(u, 1.9, 2.15)), shadow: 0,
      hold: i => { g.rotate(i.tilt); g.scale(.86, .86); g.translate(0, 6); bowl(i.tilt); }}));
    stand(-4, FL, 176, sweets);
  }
  // 走得慢，每秒二十几厘米；镜头走出庭园时他慢慢站住
  const strollX = u => -104 + 24 * Math.min(u, 3.2) + (u > 3.2 ? 24 * .7 * (1 - Math.exp((3.2 - u) / .7)) : 0), strollV = u => u > 3.2 ? Math.exp((3.2 - u) / .7) : 1;
  const photographer = (u, t) => { const n = seg(u, DROP + SL + .25, DROP + SL + 1.05); person('g1', {pose: 'photo', yaw: 52 - 16 * n + 6 * Math.sin(u * 1.1), aim: 30 - 20 * n + 5 * Math.sin(u * 1.7), k: 1 - .35 * n, headYaw: 52 - 92 * n + 6 * Math.sin(u * 1.1), headPitch: 12 * n, face: n > .5 ? 'wow' : 'calm', ph: strollX(u) / 70 * Math.PI, go: .42 * strollV(u), t}); };
  // 指的时候手顺着枝条慢慢移，放下以后转头去看落雪
  const pointer = (u, t) => { const n = seg(u, 1.5, 2.6); person('g2', {pose: 'point', yaw: 84 + 7 * Math.sin(u * .9 + .4) - 8 * n, aim: 40 - 17 * seg(u, .3, 2), k: dt => seg(u + dt, -.15, .55) * (1 - seg(u + dt, 1.25, 2.15)), headYaw: 86, headPitch: 14 - 15 * n, face: 'smile', t}); };

  bits(); PR(); PILE(); slopeB(); skyB(); const MOUND = bake('mound', -1200, 1060, -44, 290, 1, mound);         // 先烤好，免得第一帧卡一下
  // 庭园里的小件每样烤一张；近处的雪地再铺几道低低的雪堆
  const ROCK = EDGE.map(([X, , w, h], i) => bake('rock' + i, -w * .64, w * .64, -5, h * 1.34, 4, () => stone(w, h, X))), LAMP = bake('lamp', -60, 60, -6, 134, 4.5, lantern), STEP = bake('step', -68, 68, -5, 28, 4, () => stone(120, 24, 3, 0)), FOOT = bake('foot', -140, 150, -10, 40, 2.5, () => { driftK(-120, 130, 4, 34, 5); blend(20, 4, '240,245,251'); });
  const HEAP = [[-300, 610, 380, 26], [-130, 486, 330, 17], [215, 462, 360, 15], [470, 690, 330, 30], [-520, 760, 340, 36], [430, 520, 280, 20]].map(([X, Z, w, h], i) => [X, Z, w, bake('heap' + i, -w / 2 - 6, w / 2 + 6, -3, h * 1.2, 2, () => { driftK(-w / 2, w / 2, 1, h, i + 21); melt(h * .6, h * .2); })]);

  const END_Z = -128, LAST = DUR[2] - (LNK[2] && LNK[2].trim || 0), D0 = .15, D1 = .95, SLOW = (END_Z + 176) / (LAST - (D0 + D1) / 2);      // SLOW：漂移每秒多少厘米，约 16
  const drift = u => { const w = D1 - D0, q = clamp((u - D0) / w); return SLOW * (w * (q * q * q - q * q * q * q / 2) + Math.max(0, u - D1)); };
  shot(2, {
    // 镜头是从古町那间屋走过来的。还没收住就搭上一段很慢的漂移，一直往庭园里走，带着这个速度交给出门的路，中间没有一刻是停的
    cam: u => { const c = SCN[1].path(CUT[2] + u), p = DOOR.to([c.x, c.y, c.z]); p[2] += drift(u); return p; },
    vout: [0, 0, SLOW], endZ: END_Z,
    moments: d => { const on = firstAt(sipK, LIP, 0, d); return [['tea_sip', '抹茶碗碰到嘴边，到离开', on, firstAt(u => -sipK(u), -LIP, on + .01, d)], ['snow_slide', '枝头的雪开始滑', DROP], ['snow_leave', '雪离开枝头', DROP + SL], ['snow_land', '雪落地', DROP + SL + LAND]]; },
    draw: (u, d, t) => { g.translate(0, SCN[1].path(t).hz - H / 2); world(u, t, {snow: true, people: 1}); },
    world, sky: () => skyD(),
  });
  const skyD = () => g.drawImage(skyB().c, 0, 0, W, 1080, -60 - clamp(CAM.x * .16, -60, 60), 0, W + 120, 1080);
  // 几成透明地画一组东西
  let gc = null;
  function ghost(a, fn) { if (a >= 1) return fn(); gc = gc || Object.assign(document.createElement('canvas'), {width: W, height: H}); const m = g.getTransform(), keep = g; g = gc.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); g.setTransform(m); try { fn(); } finally { g = keep; } g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = a; g.drawImage(gc, 0, 0); g.restore(); }
  // o：people 画不画人（0–1），snow 下不下雪；only: 'snow' 只补雪（古町那一镜隔着门看这边时用）
  const FAR = 4200;
  function world(u, t, o) {
      const h = hourAt(t), y0 = SY(436, ZE), y1 = SY(FL, ZO) + 3;
      g.save(); g.beginPath(); g.rect(0, y0, W, y1 - y0); g.clip();                          // 屋外只在檐口和地板之间露出来，别处不必画
      if (o.only === 'snow') { g.restore(); return; }
      skyD();
      // 坡在很远的地方，镜头走出庭园也碰不到它；从缘侧看，大小和位置跟放在 1500 时一样
      plane(FAR, () => { const k = (FAR + 176) / 1676; g.translate(0, -170); g.scale(k, k); g.translate(0, 170); put(slopeB()); });
      if (LNK[2]) LNK[2].beyond(t, o.beyond);                                              // 墙、街和对面的酒藏
      const gy = Math.max(1070, LNK[2] ? SY(0, 1200) : 0); if (gy < H + 60) fR(0, gy, W, H + 60 - gy, vg(Math.max(1125, SY(0, 1112)), Math.max(1270, SY(0, 760)), '#f1f1f4', '#fcfbf8'));      // 雪地到墙脚为止
      snowField(CAM.z, 1112, [128, 160, 212], [255, 255, 255], .8);
      plane(1120, () => put(MOUND));
      if (LNK[2]) LNK[2].prints();
      for (const [x, z, w, a] of [[40, -8, 190, .5], [190, -30, 210, .5], [330, -64, 170, .42], [-130, 4, 120, .4]]) glowAt([98, 132, 194], a, SX(PX + x, PZ + z), SY(0, PZ + z), w * kZ(PZ + z), 46 * CAM.y * FOC / (PZ + z - CAM.z) ** 2, .7);      // 松影：一层层枝叶的影子拖在右前方
      pond(t, u - DROP);
      const side = EDGE.map((e, i) => [e[1], () => { shade(e[0], e[1], e[2] * .7); stand(e[0], 0, e[1], () => put(ROCK[i])); }]);
      for (const [X, Z, w, b] of HEAP) side.push([Z, () => { shade(X + w * .2, Z - 6, w * .4, .34); stand(X, 0, Z, () => put(b)); }]);
      side.push([PZ, () => { stand(PX, 0, PZ, () => bigPine(u - DROP)); stand(PX, -8, PZ - 1, () => put(FOOT)); }]);
      side.push([822, () => { shade(212, 818, 74, .55, 1.3); stand(204, 0, 822, () => { g.scale(1.25, 1.25); put(LAMP); }); }]);
      if (o.people) side.push([818, () => { const X = strollX(u); shade(X, 816, 40, .6 * o.people, 1.4); stand(X, 0, 818, () => ghost(o.people, () => photographer(u, t))); }]);
      side.sort((a, b) => b[0] - a[0]).forEach(s => s[1]());
      g.restore();                                                                         // 晴天，不下雪；动的只有枝头落下来的那一捧
      eaves();
      shade(170, 262, 80, .5); stand(170, 0, 262, () => put(STEP)); if (o.people) stand(172, 22, 262, () => ghost(o.people, () => pointer(u, t)), true);      // 站在缘侧外面的踏石上
      floor();
      for (const X of PIL_O) pillar(X, ZO, 13, 430);
      beam();
      cushion(46, -56, '#959a6e', '#6d7249'); cushion(-250, -50, '#959a6e', '#6d7249');
      if (o.people) ghost(o.people, () => drinker(u, t));
      for (const X of PIL_I) pillar(X, ZI, 14, 560);
  }
})();
