(() => {
// ======== 第 1 场：雪田。白鸟翻开雪找稻谷，远处一声动静，整群一起抬头，停住，再陆续低头 ========
// 视觉焦点：近处最大的一只（HERO）。画面里唯一的暖金色是雪底下的稻穗，所以稻茬、屋子、嘴的颜色都压低。
const HF = 905, VX = 640;                                    // 地平线、田垄收拢的那一点
const ALARM = 11.6;                                          // 那一声动静
// 下面这些时刻画面和动作时刻表（文件末尾的 moments）共用，要改只改这里
const SWEEP = [-.23, .04, .07, .35];                         // 拨一下：开始往右推、推到头、开始收、收回，都从 DIGS 的那一刻算
const DIP = [-.24, -.1, -.08, 0];                            // 啄一下：抬、抬到顶、开始落、嘴碰到，都从 PECKS 的那一刻算
const OPEN = .14, SOIL = [0, 0, .5, 1];                      // 坑在每一下的前后多少秒里变大；四下以后露出多少土
const FLICK = [.06, .8];                                     // 雪粒比 DIGS 早多少飞起，最多飞多久
const UP = .3, DOWN_T = .7;                                  // 抬头、低头各要多久
const HERO_UP = ALARM + .06, HERO_DOWN = 12.85;
const FOOT = [.3, .8], STANCE = .6;                          // 两只脚各从步周的哪里开始；步周里踩着地的那一段
const HERO = {x: 375, y: 1580, s: 2.2}, HOLE = {x: 822, y: 1588};
const GOLD = [232, 172, 48], GOLD_D = [176, 112, 26], GOLD_L = [255, 220, 124];
const COLD = [104, 130, 178];                                // 雪里的影子
const pulse = (t, a, b, c, d) => ramp(t, a, b) * (1 - ramp(t, c, d));
const young = L => Object.assign({}, L, {snow: mix3(L.snow, [128, 126, 132], .78), shade: mix3(L.shade, [96, 98, 112], .6), young: true});

// -------- 近看的白鸟 --------
// 原点在脚底，朝右。p = {a 抬头 0–1，dx dy 低头时嘴的位移，walk gait 走步}；lod 2 近处全部羽毛，1 中景，0 远处
const STEP = 16, CYCLE = STEP * 2 / STANCE;                       // 半步长、走一个步周身子前进多少
const DOWN = [[128, -168], [192, -138], [176, -43], 1.02], UP_POSE = [[122, -150], [70, -206], [92, -274], .06], UP_HEAD = UP_POSE[2][0];
function neckOf(p) {
  const a = p.a, m = (i, j) => lerp(DOWN[i][j], UP_POSE[i][j], a), k = 1 - a;
  return {b: [52, -92], c: [m(0, 0), m(0, 1) + (p.dy || 0) * .4 * k], d: [m(1, 0) + (p.dx || 0) * .6 * k, m(1, 1) + (p.dy || 0) * .8 * k],
    h: [m(2, 0) + (p.dx || 0) * k, m(2, 1) + (p.dy || 0) * k], r: lerp(DOWN[3], UP_POSE[3], a) + (p.rot || 0) * k};
}
function swan(L, p, lod) {
  const body = mix3(L.snow, WHITE3, L.young ? .25 : .7), shade = mix3(L.shade, L.snow, .12), deep = mix3(L.shade, COLD, .45);
  g.lineCap = 'round'; g.lineJoin = 'round';
  // 腿
  const snowTop = mix3(DAY.snow, WHITE3, .45), snowLow = mix3(DAY.snow, DAY.shade, .55);
  const leg = (hx, a, up, c) => { const fx = hx + a, on = 1 - clamp(up / 5); if (lod && on) MAT.soft(fx + 12, 2, 30, 8, .62 * on, [70, 92, 144]); g.strokeStyle = g.fillStyle = c; g.lineWidth = 8.5;
    g.beginPath(); g.moveTo(hx, -46); g.lineTo(lerp(hx, fx, .5) - 3 + up * .3, -24 - up * .8); g.lineTo(fx, -4 - up); g.stroke();
    g.beginPath(); g.moveTo(fx - 7, -up + 1); g.lineTo(fx + 27, 2 - up * .7); g.lineTo(fx + 3, -11 - up); g.closePath(); g.fill();
    if (lod && on) { const e = g.createLinearGradient(0, -4, 0, 5.5); e.addColorStop(0, css(snowTop, on)); e.addColorStop(.5, css(mix3(snowTop, snowLow, .4), .75 * on)); e.addColorStop(1, css(snowLow, 0)); g.fillStyle = e; g.beginPath(); g.moveTo(fx - 17, 2);
      for (let i = 0; i <= 12; i++) g.lineTo(fx - 12 + i * 4, 1.2 - 4.2 * rnd(i, 991 + (hx > 0 ? 7 : 0)) * Math.sin(Math.PI * (i + .5) / 13)); g.quadraticCurveTo(fx + 30, 7, fx + 12, 7); g.quadraticCurveTo(fx - 8, 7, fx - 17, 2); g.fill(); } };      // 脚踩下去，边上翻起几撮雪，盖住蹼的下沿
  // walk 是走过的步周数：前六成脚踩着地往后退，后四成抬起来往前迈；gait 是走路的幅度
  const foot = q => { q -= Math.floor(q); const k = p.gait || 0, v = (q - STANCE) / .4; return q < STANCE ? [k * STEP * (1 - 2 * q / STANCE), 0] : [k * STEP * (2 * v * v * (3 - 2 * v) - 1), k * 12 * Math.sin(Math.PI * v)]; };
  const f1 = foot((p.walk || 0) + FOOT[0]), f2 = foot((p.walk || 0) + FOOT[1]); leg(8, f1[0], f1[1], '#3b3e4c'); leg(-24, f2[0], f2[1], '#282a34');
  // 身子
  const trunk = () => { g.beginPath(); g.moveTo(-152, -94); g.bezierCurveTo(-96, -126, -10, -146, 50, -124); g.bezierCurveTo(98, -108, 106, -66, 62, -47); g.bezierCurveTo(14, -32, -62, -36, -104, -62); g.bezierCurveTo(-122, -74, -140, -82, -152, -94); };
  const bg = g.createLinearGradient(0, -136, 0, -34); bg.addColorStop(0, css(body)); bg.addColorStop(.42, css(mix3(body, shade, .28))); bg.addColorStop(1, css(mix3(shade, deep, .5)));
  g.fillStyle = bg; trunk(); g.fill();
  if (lod > 1) {                                             // 胸口和肚子的细绒
    g.save(); trunk(); g.clip(); g.lineWidth = 1.1;
    for (let i = 0; i < 90; i++) { const x = -90 + 185 * rnd(i, 401), y = -96 + 56 * rnd(i, 402); g.strokeStyle = css(rnd(i, 403) < .5 ? deep : body, .32); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x - 5, y + 4, x - 11, y + 5); g.stroke(); }
    g.restore();
  }
  // 脖子：根部粗、往头上收细，弯的里侧是冷影
  const N = neckOf(p), P = [], n = lod ? 26 : 12;
  for (let i = 0; i <= n; i++) { const u = i / n, v = 1 - u, f = j => v * v * v * N.b[j] + 3 * v * v * u * N.c[j] + 3 * v * u * u * N.d[j] + u * u * u * N.h[j], q = j => 3 * v * v * (N.c[j] - N.b[j]) + 6 * v * u * (N.d[j] - N.c[j]) + 3 * u * u * (N.h[j] - N.d[j]);
    const dx = q(0), dy = q(1), m = Math.hypot(dx, dy) || 1; P.push([f(0), f(1), -dy / m, dx / m, 11.5 + 19 * Math.pow(1 - u, 1.9)]); }
  const band = (a, b) => { g.beginPath(); P.forEach((e, i) => { const x = e[0] + e[2] * e[4] * a, y = e[1] + e[3] * e[4] * a; i ? g.lineTo(x, y) : g.moveTo(x, y); }); for (let i = n; i >= 0; i--) { const e = P[i]; g.lineTo(e[0] + e[2] * e[4] * b, e[1] + e[3] * e[4] * b); } g.closePath(); };
  g.fillStyle = css(body); band(-1, 1); g.fill();
  if (lod) for (let i = 0; i < 4; i++) { g.fillStyle = css(shade, .26); band(.05 + i * .24, 1); g.fill(); }
  if (lod > 1) { g.lineWidth = 1; for (let i = 0; i < 70; i++) { const e = P[2 + Math.floor(rnd(i, 460) * (n - 4))], o = (rnd(i, 461) * 1.7 - .8) * e[4], x = e[0] + e[2] * o, y = e[1] + e[3] * o; g.strokeStyle = css(deep, .24); g.beginPath(); g.moveTo(x, y); g.lineTo(x + e[3] * -8 + e[2] * 2, y + e[2] * 8 + e[3] * 2); g.stroke(); } }
  // 收拢的翅膀：先几根长飞羽，再盖一层层覆羽
  if (lod > 0) {
    for (let i = 5; i >= 0; i--) {
      const x0 = -34 + i * 5, y0 = -70 - i * 9, x1 = -160 + i * 7 + 4 * rnd(i, 411), y1 = -88 - i * 6.5;
      g.fillStyle = css(mix3(body, shade, .1 + .07 * (5 - i))); g.beginPath(); g.moveTo(x0, y0 - 9); g.quadraticCurveTo(lerp(x0, x1, .5), y0 - 20, x1, y1); g.quadraticCurveTo(lerp(x0, x1, .6), y0 + 4, x0, y0 + 10); g.fill();
      g.strokeStyle = css(deep, .5); g.lineWidth = 1.5; g.beginPath(); g.moveTo(x1, y1); g.quadraticCurveTo(lerp(x0, x1, .6), y0 + 4, x0, y0 + 10); g.stroke();
      if (lod > 1) { g.strokeStyle = css(deep, .28); g.lineWidth = .9; g.beginPath(); g.moveTo(x1 + 5, y1); g.quadraticCurveTo(lerp(x0, x1, .5), y0 - 9, x0, y0); g.stroke(); }
    }
  }
  const wing = () => { g.beginPath(); g.moveTo(64, -104); g.bezierCurveTo(44, -138, -40, -140, -98, -118); g.bezierCurveTo(-84, -86, -46, -60, 10, -58); g.bezierCurveTo(44, -60, 70, -78, 64, -104); };
  const wg = g.createLinearGradient(0, -136, 10, -56); wg.addColorStop(0, css(mix3(body, WHITE3, L.young ? 0 : .8))); wg.addColorStop(.55, css(body)); wg.addColorStop(1, css(mix3(body, shade, .55)));
  g.fillStyle = wg; wing(); g.fill();
  if (lod > 0) {
    g.save(); wing(); g.clip();
    const rows = lod > 1 ? 7 : 4;
    for (let r = rows - 1; r >= 0; r--) { const q = r / (rows - 1), n = lod > 1 ? 13 - r : 8 - r;
      for (let i = n; i >= 0; i--) {                         // 每片羽：圆头，下缘一道冷影
        const x = 58 - i * (lod > 1 ? 12.5 + q * 4 : 20) - q * 6, y = -124 + q * 58 + i * .4 * (1 - q) + 2.4 * rnd(i, r + 420), w = (lod > 1 ? 11 : 17) + q * 5;
        g.fillStyle = css(mix3(mix3(body, WHITE3, .5), shade, .1 + .34 * q + .1 * rnd(i, r + 440)), .8); g.beginPath(); g.ellipse(x, y, w * 1.25, w * .72, .22, 0, TAU); g.fill();
        if (L.young) { g.strokeStyle = css([206, 200, 202], .5); g.lineWidth = 2.6; g.beginPath(); g.ellipse(x - .8, y - 1.2, w * 1.2, w * .66, .22, .4, Math.PI * .9); g.stroke(); }      // 幼鸟：每片羽一道浅边
        g.strokeStyle = css(L.young ? mix3(deep, [70, 68, 84], .5) : deep, (L.young ? .34 : .2) + .22 * q); g.lineWidth = lod > 1 ? 1.2 : 1.8; g.beginPath(); g.ellipse(x, y, w * 1.25, w * .72, .22, .25, Math.PI * .95); g.stroke();
      } }
    g.restore();
    g.strokeStyle = css(deep, .55); g.lineWidth = 2; g.beginPath(); g.moveTo(-98, -118); g.bezierCurveTo(-84, -86, -46, -60, 10, -58); g.bezierCurveTo(44, -60, 70, -78, 64, -104); g.stroke();
  }
  if (L.young && lod) { trunk(); MAT.fill('plume', {a: .3, s: .9 / (p.k || 1)}); wing(); MAT.fill('plume', {a: .22, s: .9 / (p.k || 1)}); band(-1, 1); MAT.fill('plume', {a: .26, s: .7 / (p.k || 1)}); }
  // 头和嘴
  g.save(); g.translate(N.h[0], N.h[1]); g.rotate(N.r);
  const hg = g.createLinearGradient(0, -15, 0, 14); hg.addColorStop(0, css(body)); hg.addColorStop(.5, css(body)); hg.addColorStop(1, css(mix3(body, shade, .8)));
  g.fillStyle = hg; g.beginPath(); g.moveTo(-20, 3); g.bezierCurveTo(-22, -14, 0, -19, 16, -9); g.lineTo(18, 9); g.bezierCurveTo(6, 15, -16, 14, -20, 3); g.fill();
  g.fillStyle = L.young ? '#75686f' : '#1f2029'; g.beginPath(); g.moveTo(13, -10); g.quadraticCurveTo(34, -5, 55, -1); g.quadraticCurveTo(62, 3, 55, 8); g.quadraticCurveTo(34, 11, 14, 10); g.closePath(); g.fill();
  g.fillStyle = L.young ? '#c5a9ae' : '#dcc873'; g.beginPath(); g.moveTo(8, -9); g.quadraticCurveTo(24, -9, 35, -5); g.quadraticCurveTo(40, 0, 42, 5); g.quadraticCurveTo(28, 5, 15, 9); g.closePath(); g.fill();
  if (lod) { g.strokeStyle = 'rgba(20,20,28,.45)'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(16, 6); g.lineTo(54, 5); g.stroke(); g.fillStyle = '#191a22'; g.beginPath(); g.arc(5, -4, 2.9, 0, TAU); g.fill();
    if (lod > 1) { g.fillStyle = '#fff'; g.beginPath(); g.arc(5.8, -5, .9, 0, TAU); g.fill(); g.fillStyle = 'rgba(20,20,28,.6)'; g.beginPath(); g.ellipse(33, 0, 3, 1.1, .1, 0, TAU); g.fill(); } }
  if (p.grain) { rice(57, 2, .62, .5, 0, 8); rice(53, 8, .56, -.4); }                                    // 抬头时嘴边沾着的谷
  g.restore();
}
// 一粒稻谷：dim 越大越在影子里；awn 谷尖上的细芒有多长
function rice(x, y, s, r, dim = 0, awn = 0) {
  const c = k => css(mix3(k, [74, 62, 78], dim)); g.save(); g.translate(x, y); g.rotate(r); g.scale(s, s);
  if (awn) { g.strokeStyle = c([222, 180, 96]); g.lineWidth = .8; g.beginPath(); g.moveTo(6, 0); g.quadraticCurveTo(6 + awn * .5, -.5, 6 + awn, -awn * .16); g.stroke(); }
  const gr = g.createLinearGradient(0, -3.6, 0, 3.8); gr.addColorStop(0, c(GOLD_L)); gr.addColorStop(.35, c([250, 200, 84])); gr.addColorStop(.7, c(GOLD)); gr.addColorStop(1, c(mix3(GOLD, GOLD_D, .6)));
  g.fillStyle = gr; g.beginPath(); g.moveTo(-7, .4); g.bezierCurveTo(-5, -4, 3, -4.4, 7.4, 0); g.bezierCurveTo(3, 4.2, -5, 4, -7, .4); g.fill();
  g.strokeStyle = c([150, 92, 24]); g.lineWidth = .7; g.beginPath(); g.moveTo(-6, .5); g.quadraticCurveTo(0, 1.9, 6.6, .2); g.stroke(); g.restore();      // 谷壳上的那道棱
}
// 一枝稻穗。path：杆经过的几个点（折断就是一个硬拐）；from：从杆的哪里开始有谷粒
function ear(pts, from, s, seed, dim, tr) {
  const n = pts.length - 1, at = u => { const q = clamp(u) * n, i = Math.min(n - 1, Math.floor(q)), k = q - i, a = pts[i], b = pts[i + 1]; return [lerp(a[0], b[0], k), lerp(a[1], b[1], k) + tr * 40 * u * u, Math.atan2(b[1] - a[1], b[0] - a[0]) + tr]; };
  const line = (w, c, o) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); for (let i = 0; i <= 20; i++) { const q = at(i / 20); i ? g.lineTo(q[0], q[1] + o) : g.moveTo(q[0], q[1] + o); } g.stroke(); };
  line(5 * s, 'rgba(44,38,56,.35)', 4 * s); line(2.8 * s, css(mix3([166, 112, 40], [74, 62, 78], dim)), 0); line(1.1 * s, css(mix3([236, 196, 116], [74, 62, 78], dim)), -.6 * s);
  let len = 0; for (let i = 0; i < n; i++) len += Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]); const m = Math.round(len * (1 - from) / (1.75 * s));
  for (let i = m - 1; i >= 0; i--) { if (rnd(i, seed + 3) < .1) continue;                              // 已经掉了几粒
    const q = at(from + (1 - from) * (i + .7 * rnd(i, seed + 1)) / m), side = [-1, .2, 1, -.4][i % 4], a = q[2] + side * (.22 + .3 * rnd(i, seed)), d = 3.4 * s;
    const nx = -Math.sin(q[2]), ny = Math.cos(q[2]); rice(q[0] + Math.cos(a) * d + nx * side * 3.4 * s, q[1] + Math.sin(a) * d + ny * side * 3.4 * s, s * (.56 + .16 * rnd(i, seed + 4)), a, clamp(dim + (side > 0 ? .14 * side : 0) + .1 * rnd(i, seed + 5)), 10 + 12 * rnd(i, seed + 6)); }
}

// -------- 不动的底子：山、农家、雪、稻茬。只画一次 --------
let BASE = null, BACK = null;
// 二维平滑噪声，返回 -1 ~ 1
const HASH = new Float32Array(4096); for (let i = 0; i < 4096; i++) HASH[i] = rnd(i, 971) * 2 - 1;
function n2(x, y, s) { const X = Math.floor(x), Y = Math.floor(y), h = (i, j) => HASH[(Math.imul(X + i, 73) + Math.imul(Y + j, 1259) + s * 397) & 4095]; let u = x - X, v = y - Y; u *= u * (3 - 2 * u); v *= v * (3 - 2 * v); const a = h(0, 0), c = h(0, 1); return lerp(a + (h(1, 0) - a) * u, c + (h(1, 1) - c) * u, v); }
// 风吹过的雪面：按透视算出高低，朝左上的坡偏暖白，背着的坡偏蓝。只算一次，半分辨率
function drifts() {
  const w = W / 2, h = Math.ceil((H - HF) / 2), c = document.createElement('canvas'), D = H - HF; c.width = w; c.height = h; const b = c.getContext('2d'), im = b.createImageData(w, h), d = im.data;
  for (let j = 2; j < h; j++) { const z = D / (j * 2), k1 = clamp(1.7 / z), k2 = clamp(3.2 / z - .35), k3 = clamp(5 / z - 1.6);      // 越远，细的浪先消失
    const hill = (u, v) => { const q = .55 * n2(u * .9, v * .8, 3), a = n2(u * .8 + v * .5 + q, v * 3.1 - u * 1.1 + q * 2, 1); return .55 * k1 * n2(u * .7, v * 1.3, 2) + .5 * k1 * (1 - Math.abs(a)) + .2 * k2 * (1 - Math.abs(n2(u * 1.7 + q, v * 9 - u * 2.6 + q * 5, 4))) + .1 * k3 * n2(u * 9, v * 15, 5); };
    for (let i = 0; i < w; i++) { const u = (i * 2 - VX) * z / 236, v = z * 6, l = (hill(u, v) - hill(u - .05, v + .07)) * 3.4, o = (j * w + i) * 4, up = l > 0; const e = Math.min(1, Math.abs(l));
      d[o] = up ? 255 : 118; d[o + 1] = up ? 249 : 146; d[o + 2] = up ? 238 : 202; d[o + 3] = 255 * e * (up ? .62 : .3); } }
  b.putImageData(im, 0, 0); g.imageSmoothingEnabled = true; g.drawImage(c, 0, HF, W, h * 2);
  // 雪粒：近处看得清，往远处淡掉
  const c2 = document.createElement('canvas'); c2.width = W; c2.height = H; const keep = g;
  for (const [y0, y1, s, a] of [[1240, 1700, .9, .11], [960, 1330, .65, .07]]) { g = c2.getContext('2d'); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W, H); g.beginPath(); g.rect(0, y0, W, H - y0); MAT.fill('snow', {a, s}); g.globalCompositeOperation = 'destination-in'; const m = g.createLinearGradient(0, y0, 0, y1); m.addColorStop(0, 'rgba(0,0,0,0)'); m.addColorStop(1, '#000'); g.fillStyle = m; g.fillRect(0, 0, W, H); g = keep; g.drawImage(c2, 0, 0); }
}
// 远处的雪杉。(x, y) 树脚，h 高，far 越大越淡越蓝；一层层往下垂的枝，枝上压着雪，光从左上来
function cedar(L, x, y, h, far, sd) {
  const R = i => rnd(i, sd), haze = c => mix3(c, L.mid, far), wd = h * (.17 + .05 * R(1)), n = Math.round(8 + h / 22), lean = h * .03 * (R(2) - .5);
  const dark = haze([34, 48, 74]), lit = haze([66, 88, 112]), sun = haze([250, 249, 248]), cool = haze([176, 194, 226]);
  glowAt([84, 106, 156], .5 * (1 - far), x + wd * .7, y + 1, wd * 1.7, h * .045, 1.2);
  g.fillStyle = css(mix3(dark, haze([80, 62, 58]), .5)); g.fillRect(x - h * .013, y - h * .12, h * .026, h * .12);
  g.fillStyle = css(dark); g.beginPath(); g.moveTo(x + lean, y - h); g.lineTo(x + wd * .55, y - h * .1); g.lineTo(x - wd * .55, y - h * .1); g.fill();      // 树心，枝间透出来的暗
  for (let j = 0; j < n; j++) { const q = j / (n - 1), top = y - h * (.12 + .85 * Math.pow(q, .92)), cx = x + lean * q, w0 = wd * (1 - q * .93) ** .85;
    for (const sg of (j % 2 ? [-1, 1] : [1, -1])) { const o = j * 7 + (sg > 0 ? 3 : 0) + 10, w = w0 * (.74 + .42 * R(o)), dr = h * (.05 + .035 * R(o + 1)) * (1.1 - .5 * q), th = h * .042 * (1.1 - .55 * q), tx = cx + sg * w, ty = top + dr, m = 5;
      g.fillStyle = css(sg < 0 ? mix3(dark, lit, .75) : mix3(dark, lit, .12)); g.beginPath(); g.moveTo(cx - sg * w * .15, top - th * .6); g.quadraticCurveTo(cx + sg * w * .55, top, tx, ty);      // 枝：下沿是垂着的叶梢
      for (let i = 1; i <= m; i++) { const u = 1 - i / m, bx = cx + sg * w * u, by = lerp(top, ty, u * u) + th * (.55 + .5 * (1 - u)); g.lineTo(bx + sg * w * .12, by + th * (.5 + .7 * R(o + i * 11))); g.lineTo(bx, by); } g.closePath(); g.fill();
      if (R(o + 2) < .1) continue; const a = .05 + .3 * R(o + 3), b = .78 + .2 * R(o + 4), sn = th * (.45 + .75 * R(o + 5));                                                                  // 雪：厚薄不一，有的枝已经抖掉了
      const at = u => [cx + sg * w * u, top - th * .5 * (1 - u) + (dr + th * .3) * u * u]; g.fillStyle = css(sg < 0 ? sun : cool); g.beginPath(); for (let i = 0; i <= 6; i++) { const u = lerp(a - .12, b, i / 6), p = at(u); g.lineTo(p[0], p[1] - sn * Math.sin(Math.PI * (i + .6) / 7) * (.55 + .5 * R(o + i * 5 + 60))); } for (let i = 6; i >= 0; i--) { const p = at(lerp(a - .12, b, i / 6)); g.lineTo(p[0], p[1] + sn * .5 * R(o + i * 3 + 90)); } g.closePath(); g.fill(); } }
  g.fillStyle = css(sun); g.beginPath(); g.ellipse(x + lean, y - h * .97, h * .007, h * .017, 0, 0, TAU); g.fill();
}
// 一束割断的稻秆。x y 根部，s 大小；光从左上来
function stub(x, y, s, sd) {
  const R = i => rnd(i, sd), n = 9 + Math.floor(6 * R(1)), tall = 34 + 26 * R(2), lean = 16 * (R(3) - .5), ST = [];
  for (let i = 0; i < n; i++) { const a = TAU * R(i + 10), q = Math.sqrt(R(i + 30)), bx = Math.cos(a) * 15 * q, by = Math.sin(a) * 5 * q; ST.push([bx, by, bx * 1.55 + lean + 11 * (R(i + 50) - .5), by - tall * (.55 + .6 * R(i + 70)), 3.4 + 2.2 * R(i + 90), i]); }
  ST.sort((a, b) => a[1] - b[1]); g.save(); g.translate(x, y); g.scale(s, s);
  glowAt([92, 116, 168], .55, 26, 3, 56, 11, 1.2); glowAt([84, 104, 152], .4, 4, 2, 30, 9, 1.1);
  g.lineCap = 'butt';
  for (let i = 0; i < 3; i++) { const q = i - 1; g.strokeStyle = css(mix3([150, 138, 112], [150, 160, 186], .3 * R(i + 5)), .85); g.lineWidth = 1.7; g.beginPath(); g.moveTo(q * 9, 0); g.quadraticCurveTo(q * 18, -tall * .5, q * 27 + 12 * (R(i + 6) - .5), -tall * (.12 + .36 * R(i + 7))); g.stroke(); }      // 耷下来的枯叶
  ST.forEach(([bx, by, tx, ty, w, i]) => { const c = mix3(mix3([186, 170, 130], [150, 134, 104], R(i + 110)), [146, 158, 188], .16 + .22 * R(i + 130)), m = Math.hypot(tx - bx, ty - by), nx = -(ty - by) / m, ny = (tx - bx) / m;
    const ln = (o, wd, col) => { g.strokeStyle = css(col); g.lineWidth = wd; g.beginPath(); g.moveTo(bx + nx * o, by + 3 + ny * o); g.lineTo(tx + nx * o, ty + ny * o); g.stroke(); };
    ln(0, w, mix3(c, [70, 74, 104], .42)); ln(-w * .16, w * .62, c); ln(-w * .3, w * .2, mix3(c, [244, 236, 214], .6));
    if (R(i + 150) > .45) { const k = .35 + .3 * R(i + 160); g.strokeStyle = css(mix3(c, [80, 74, 84], .5)); g.lineWidth = 1.3; g.beginPath(); g.moveTo(lerp(bx, tx, k) - w * .5, lerp(by, ty, k)); g.lineTo(lerp(bx, tx, k) + w * .5, lerp(by, ty, k) + .6); g.stroke(); }      // 节
    g.save(); g.translate(tx, ty); g.rotate(-.35 + .7 * R(i + 170)); g.fillStyle = css(mix3(c, [250, 238, 206], .78)); g.beginPath(); g.ellipse(0, 0, w * .56, w * .34, 0, 0, TAU); g.fill(); g.fillStyle = css(mix3(c, [70, 64, 76], .5)); g.beginPath(); g.ellipse(.2, .2, w * .24, w * .13, 0, 0, TAU); g.fill(); g.restore(); });      // 亮的切口，中间是空的
  const heap = (cx, cy, rx, ry, seed, melt) => { const P = (k, o) => { g.beginPath(); for (let i = 0; i <= 14; i++) { const a = Math.PI * (1 + i / 14); g.lineTo(cx + Math.cos(a) * rx * k, cy + o + Math.sin(a) * ry * k * (.8 + .4 * rnd(i, seed))); } g.quadraticCurveTo(cx + rx * .5, cy + o + ry * .75, cx, cy + o + ry * .5); g.quadraticCurveTo(cx - rx * .6, cy + o + ry * .7, cx - rx * k, cy + o); g.closePath(); };
    const q = melt ? g.createLinearGradient(0, cy - ry, 0, cy + ry * .55) : g.createLinearGradient(cx - rx * .3, cy - ry, cx + rx * .3, cy + ry * .7);
    if (melt) { q.addColorStop(0, css([250, 249, 248], .95)); q.addColorStop(.45, css(mix3(DAY.snow, WHITE3, .15), .7)); q.addColorStop(1, css(mix3(DAY.snow, DAY.shade, .3), 0)); }
    else { q.addColorStop(0, css([255, 252, 246])); q.addColorStop(.5, css(mix3(DAY.snow, WHITE3, .3))); q.addColorStop(1, css(mix3(DAY.snow, DAY.shade, .8))); } g.fillStyle = q; P(1, 0); g.fill(); if (s > .45) MAT.fill('snow', {a: .12, s: 1 / s}); };
  if (R(4) < .68) { const top = ST.reduce((a, b) => b[3] < a[3] ? b : a); heap(lerp(top[2], lean, .45), lerp(top[3], -tall * .85, .4) + 2, 10 + 9 * R(5), 6 + 4 * R(6), sd + 200); }      // 顶上压着的一小撮
  heap(-12, 7, 19 + 7 * R(7), 8 + 4 * R(8), sd + 220, 1); heap(12, 8, 22 + 8 * R(9), 7 + 4 * R(10), sd + 240, 1);      // 根埋在雪里
  g.restore();
}
// 一个蹼印：压下去的底是蓝影，左上的壁背光，右下的壁受光，边上挤出一圈
function footprint(x, y, s, r) {
  g.save(); g.translate(x, y); g.scale(s, s * .5); g.rotate(r);
  const web = (k, ox, oy) => { g.beginPath(); g.moveTo(-15 * k + ox, -3 * k + oy); g.quadraticCurveTo(2 + ox, -10 * k + oy, 21 * k + ox, -26 * k + oy); g.quadraticCurveTo(28 * k + ox, -27 * k + oy, 26 * k + ox, -20 * k + oy); g.quadraticCurveTo(24 * k + ox, -10 * k + oy, 35 * k + ox, -4 * k + oy); g.quadraticCurveTo(39 * k + ox, oy, 35 * k + ox, 4 * k + oy); g.quadraticCurveTo(24 * k + ox, 10 * k + oy, 26 * k + ox, 20 * k + oy); g.quadraticCurveTo(28 * k + ox, 27 * k + oy, 21 * k + ox, 26 * k + oy); g.quadraticCurveTo(2 + ox, 10 * k + oy, -15 * k + ox, 3 * k + oy); g.quadraticCurveTo(-19 * k + ox, oy, -15 * k + ox, -3 * k + oy); g.closePath(); };
  // 踩进去的浅坑：边是塌下去的，不描边。靠光的一侧在影里，对面的壁受光，坑边挤出一点点雪
  const deep = .8 + .3 * rnd(Math.round(x), 191), stack = (k0, k1, n, c, al, ox, oy) => { g.fillStyle = css(c, al); for (let i = 0; i < n; i++) { const u = i / (n - 1); web(lerp(k0, k1, u), ox * (1 - u) + 8 * (1 - lerp(k0, k1, u)), oy * (1 - u)); g.fill(); } };
  stack(1.22, .95, 7, [255, 254, 251], .1, 5, 9); stack(1.07, .9, 7, [128, 151, 200], .17 * deep, -1, -2);
  g.save(); web(.98, 0, 0); g.clip(); glowAt([98, 122, 178], .4 * deep, 2, -16, 40, 17, 1.1); glowAt([226, 235, 250], .6, 16, 20, 34, 13, 1.1);
  g.lineCap = 'round'; for (const q of [-19, 1, 20]) for (const [w, al] of [[9, .1], [5, .1]]) { g.strokeStyle = css([104, 128, 184], al); g.lineWidth = w; g.beginPath(); g.moveTo(-6, q * .1); g.quadraticCurveTo(10, q * .45, 29 - Math.abs(q) * .3, q); g.stroke(); }
  g.restore(); g.restore();
}
function ground(L) {
  if (BASE) return BASE;
  const keep = g; const mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; g = c.getContext('2d'); return c; }; BACK = mk();
  drawRange(Object.assign({}, L, {snow: mix3(L.snow, L.mid, .55), low: mix3(L.low, L.mid, .4)}), HF, false, -210, 0);     // 山压暗一点，飞过的白鸟才看得见
  BASE = mk();
  const near = mix3(L.snow, L.shade, .26), dark = mix3(L.dark, L.mid, .12);
  const FEET = [];
  const farm = (x, y, k, n) => {                             // 农家：积雪的大屋顶，西北边一片挡风的杉
    const TR = []; for (let i = 0; i < n * 2 - 3; i++) { const back = i < n - 2, q = back ? i / (n - 3) : (i - n + 2) / (n - 1), R = m => rnd(i, x + m); TR.push([x + (-n * .64 + n * .98 * q) * 23 * k + 22 * k * (R(0) - .5), y - (back ? 5 : 1) * k + 3 * k * R(1), (back ? 66 + 40 * R(2) : 62 + 74 * R(2) ** 1.3) * k, back ? .5 + .12 * R(3) : .16 + .16 * R(3), Math.round(x + i * 17)]); }
    TR.forEach(a => { cedar(L, ...a); FEET.push(a); });
    const wall = () => { g.beginPath(); g.rect(x - 10 * k, y - 34 * k, 104 * k, 36 * k); };
    g.fillStyle = css(mix3([92, 84, 84], L.dark, .35)); wall(); g.fill(); MAT.fill('wood', {a: .28, s: .5, rot: Math.PI / 2});
    for (let i = 0; i < 4; i++) { const wx = x + (2 + i * 23) * k; g.fillStyle = css(mix3([60, 58, 70], L.dark, .3)); g.fillRect(wx - 1.5, y - 22 * k - 1.5, 13 * k + 3, 13 * k + 3); g.fillStyle = css(mix3(L.snow, L.shade, .45)); g.fillRect(wx, y - 22 * k, 13 * k, 13 * k); g.fillStyle = css(mix3([60, 58, 70], L.dark, .3)); g.fillRect(wx + 6 * k, y - 22 * k, 1.4, 13 * k); }
    const eg = g.createLinearGradient(0, y - 32 * k, 0, y - 16 * k); eg.addColorStop(0, 'rgba(30,38,66,.75)'); eg.addColorStop(1, 'rgba(30,38,66,0)'); g.fillStyle = eg; g.fillRect(x - 10 * k, y - 32 * k, 104 * k, 16 * k);      // 檐口的影
    g.fillStyle = css(mix3(L.dark, [70, 62, 66], .4)); g.fillRect(x - 21 * k, y - 32.5 * k, 126 * k, 3 * k);      // 檐板
    // 屋顶的雪：一整块厚雪，上面受光，檐口露出厚度，边沿微微下垂
    const sag = i => 2.6 * k * vnoise(i * .8, x + 31), rf = g.createLinearGradient(x - 10 * k, y - 74 * k, x + 40 * k, y - 34 * k); rf.addColorStop(0, css([255, 252, 246])); rf.addColorStop(.55, css(mix3(L.snow, WHITE3, .35))); rf.addColorStop(1, css(mix3(L.snow, L.shade, .4)));
    g.fillStyle = rf; g.beginPath(); g.moveTo(x - 26 * k, y - 39 * k); g.quadraticCurveTo(x - 8 * k, y - 56 * k, x + 5 * k, y - 71 * k); g.quadraticCurveTo(x + 9 * k, y - 76 * k, x + 18 * k, y - 75.5 * k); g.lineTo(x + 66 * k, y - 76 * k); g.quadraticCurveTo(x + 78 * k, y - 76 * k, x + 82 * k, y - 70 * k); g.quadraticCurveTo(x + 94 * k, y - 54 * k, x + 110 * k, y - 39 * k); g.lineTo(x + 110 * k, y - 36 * k); g.lineTo(x - 26 * k, y - 36 * k); g.closePath(); g.fill(); MAT.fill('snow', {a: .07, s: .5});
    const fg = g.createLinearGradient(0, y - 40 * k, 0, y - 30 * k); fg.addColorStop(0, css(mix3(L.snow, L.shade, .35))); fg.addColorStop(1, css(mix3(L.shade, COLD, .35))); g.fillStyle = fg; g.beginPath(); g.moveTo(x - 26 * k, y - 39.5 * k); for (let i = 0; i <= 17; i++) g.lineTo(x + (-26 + 8 * i) * k, y - 39.5 * k + .8 * Math.sin(i)); for (let i = 17; i >= 0; i--) g.lineTo(x + (-27 + 8.1 * i) * k, y - 32.5 * k + sag(i)); g.closePath(); g.fill();
  };
  farm(190, HF + 8, 1.15, 11); farm(850, HF + 6, .95, 12);
  // 雪面：远处蓝，近处略暗的白
  const sg = g.createLinearGradient(0, HF, 0, H); sg.addColorStop(0, css(mix3(L.snow, L.shade, .62))); sg.addColorStop(.12, css(mix3(L.snow, L.shade, .4))); sg.addColorStop(.45, css(near)); sg.addColorStop(1, css(mix3(L.snow, L.shade, .5)));
  g.fillStyle = sg; g.beginPath(); g.moveTo(0, HF + 4); for (let x = 0; x <= W; x += 20) g.lineTo(x, HF + 2 + 4 * vnoise(x * .02, 71)); g.lineTo(W, H); g.lineTo(0, H); g.fill();
  // 树脚：雪面画完再堆，树才像埋在雪里；影子落在右边
  FEET.forEach(([x, y, h, far, sd]) => { const w = h * (.2 + .1 * rnd(sd, 5)), up = h * (.05 + .06 * rnd(sd, 6)), y0 = HF + 5; if (far < .45) glowAt([96, 120, 172], .3, x + w * .9, y0 + 7, w * 1.8, 7, 1.3);
    const b = g.createLinearGradient(0, y0 - up, 0, y0 + 5); b.addColorStop(0, css(mix3(L.snow, WHITE3, .5))); b.addColorStop(.6, css(mix3(L.snow, L.shade, .38), .9)); b.addColorStop(1, css(mix3(L.snow, L.shade, .6), 0)); g.fillStyle = b;
    g.beginPath(); g.moveTo(x - w * 1.3, y0 + 4); g.bezierCurveTo(x - w * .7, y0 + 1, x - w * .5, y0 - up, x - w * .05, y0 - up); g.bezierCurveTo(x + w * .5, y0 - up * .9, x + w * .7, y0 + 1, x + w * 1.4, y0 + 4); g.fill(); });
  g.save(); g.beginPath(); g.rect(0, HF + 4, W, H); g.clip();
  // 冷暖和起伏：大片的，越近越大
  for (let i = 0; i < 46; i++) { const k = Math.pow(rnd(i, 72), 1.4), y = HF + 20 + 990 * k, rx = 90 + 420 * k, warm = i % 2;
    glowAt(warm ? [255, 247, 238] : [150, 174, 214], warm ? .5 : .3, rnd(i, 73) * W, y, rx, rx * (.1 + .06 * rnd(i, 74)), 1.3); }
  drifts();
  // 田垄：两道稻茬之间凹下去，一侧受光一侧是影
  const D = H - HF, SP = 236, X = (r, y, w = 0) => VX + (r * SP + w) * (y - HF) / D;
  for (let r = -17; r <= 13; r++) for (let j = 0; j < 27; j++) {
    const z0 = Math.pow(1.095, j), y1 = HF + D / z0 * 1.06, y0 = HF + D / (z0 * 1.095) * 1.0, w = c => 26 * (vnoise(j * .7, r + 200) - .5) + c, a = .34 * (.5 + .5 * vnoise(j * .5, r + 260)) * clamp(1.15 - j / 42);
    if (Math.max(X(r, y1, 150), X(r, y0, 150)) < -20 || Math.min(X(r, y0, 0), X(r, y1, 0)) > W + 20) continue;
    const yy = (y0 + y1) / 2, sc = (yy - HF) / D;
    glowAt([140, 165, 208], a, X(r, yy, w(62)), yy, 70 * sc, 60 * sc, 1.1); glowAt([255, 252, 248], a * 1.7, X(r, yy, w(-52)), yy, 64 * sc, 46 * sc, 1.1);
  }
  // 稻茬：一丛一丛，根上堆着雪；越远越细越密
  const HILLS = [];
  for (let r = -40; r <= 34; r++) for (let j = 0; j < 84; j++) { const z = .97 * Math.pow(1.034, j) + .03 * rnd(j, r + 300), y = HF + D / z, x = X(r, y, 26 * (rnd(r + 60, j) - .5)); if (x < -40 || x > W + 40 || y > H + 60) continue; HILLS.push([x, y, 1 / z, r, j]); }
  HILLS.sort((a, b) => a[1] - b[1]).forEach(([x, y, s, r, j]) => {
    if (Math.abs(x - HOLE.x) < 175 && y > 1535 && y < 1690 || x > 130 && x < 640 && y > 1500 && y < 1650) return;
    const v = rnd(r + 90, j), n = s > .3 ? 11 : 4, hh = (34 + 26 * v) * s, wd = 34 * s; if (v < .16) return;
    if (s > .17) return stub(x, y, s, r * 97 + j * 13 + 5000);
    glowAt(COLD, .42, x + 24 * s, y + 3 * s, 62 * s, 13 * s, 1.3);
    for (let i = 0; i < n; i++) { const q = (i + .5) / n - .5, h = hh * (.6 + .55 * rnd(i, r * 7 + j)), lean = q * 16 * s + 6 * s * (rnd(j, i + r) - .5);
      g.strokeStyle = css(mix3(mix3([158, 144, 116], L.shade, .2 + .3 * rnd(i, j + r)), mix3(L.shade, L.mid, .5), .5 * (1 - s) ** 2)); g.lineWidth = Math.max(1, 5 * s); g.lineCap = 'butt'; g.beginPath(); g.moveTo(x + q * wd, y); g.lineTo(x + q * wd + lean, y - h); g.stroke(); }
    glowAt([246, 249, 255], .95, x - 4 * s, y + 4 * s, 58 * s, 13 * s, .8);
  });
  // 脚印：主角从左边走过来的
  for (let i = 0; i < 7; i++) footprint(286 - i * 62 + 12 * (rnd(i, 192) - .5), 1612 + (i % 2) * 26 + i * 3 + 5 * (rnd(i, 193) - .5), 1.15, -.05 + .1 * (i % 2) + .22 * (rnd(i, 194) - .5));
  g.restore(); g = keep; return BASE;
}

// -------- 一群 --------
const SC = y => .0032 * (y - HF);
const FLOCK = [[962, 1258, -1, 0], [165, 1262, 1, 1], [486, 1118, 1, 0], [800, 1078, 1, 1], [985, 1046, -1, 0], [70, 1094, 1, 0], [255, 1052, 1, 0], [690, 1034, -1, 0], [405, 1026, 1, 1], [860, 1010, 1, 0], [130, 1006, -1, 0], [330, 988, 1, 0], [600, 984, 1, 0], [1010, 986, -1, 1], [760, 972, -1, 0], [215, 966, 1, 0], [505, 960, -1, 0], [905, 954, 1, 0], [40, 962, 1, 0], [660, 950, 1, 0]]
  .map(([x, y, dir, yg], i) => ({x, y, dir, yg, s: SC(y), i, ph: rnd(i, 134), late: .16 * rnd(i, 138), down: 12.72 + 1.05 * rnd(i, 139)})).sort((a, b) => a.y - b.y);
// 中景三只走几步再低头。编号 → [开始, 结束, 几个步周, 几时低头]；走到的地方就是 FLOCK 里写的位置
const WALK = {2: [9.3, 11.0, 2], 3: [10.0, 11.35, 1.5], 6: [13.35, 15.4, 2.5, 12.75]};
FLOCK.forEach(f => { if (WALK[f.i] && WALK[f.i][3]) f.down = WALK[f.i][3]; });
function stroll(f, t) {
  const w = WALK[f.i]; if (!w) return {x: f.x, walk: 0, gait: 0, dug: 1};
  const k = clamp((t - w[0]) / (w[1] - w[0])), e = lerp(k, k * k * (3 - 2 * k), .6);
  return {x: f.x - f.dir * w[2] * CYCLE * f.s * (1 - e), walk: w[2] * e, gait: pulse(t, w[0], w[0] + .25, w[1] - .25, w[1]), dug: ramp(t, w[1], w[1] + .5)};
}
const rise = (t, on, off) => { const k = clamp((t - on) / UP); return easeOut(k) * (1 - ramp(t, off, off + DOWN_T)); };
const PECK = 7 * TAU / T;
const nod = (f, t) => Math.sin(PECK * (1.6 + f.ph) * t + f.ph * 9);      // 大于 0 时嘴抬着，落回 0 就是碰到雪
function flockPose(f, t, m) {                                // 低头时一下一下地啄；走的时候脖子半抬，跟着步子一点一点
  const w = nod(f, t), q = Math.max(0, w);
  return {walk: m.walk, gait: m.gait, a: Math.max(rise(t, ALARM + f.late, f.down), m.gait * (.42 + .035 * Math.sin(TAU * 2 * m.walk))), dy: -13 * q * q, dx: 9 * Math.sin(PECK * .8 * t + f.ph * 20), rot: -.12 * q};
}
// 主角：先左右拨雪，再一粒一粒啄，抬头停住，再低下去
const PECKS = [11.12, 11.45, 13.75, 14.2, 14.7, 15.2, 15.7];
const DIGS = [9.35, 9.8, 10.25, 10.68];                       // 四下：前两下只有雪，第三下露出第一点金色
const stage = (t, v) => DIGS.reduce((s, p, i) => s + (v[i] - (i ? v[i - 1] : 0)) * ramp(t, p - OPEN, p + OPEN), 0);
function heroPose(t) {
  const dig = 1 - ramp(t, 10.76, 10.98); let dy = 0;
  PECKS.forEach(p => { dy -= 17 * pulse(t, p + DIP[0], p + DIP[1], p + DIP[2], p + DIP[3]); });
  const sw = DIGS.reduce((s, p) => s + pulse(t, p + SWEEP[0], p + SWEEP[1], p + SWEEP[2], p + SWEEP[3]), 0);
  return {a: rise(t, HERO_UP, HERO_DOWN), dx: dig * (-22 + 44 * sw), dy: dy - dig * 13 * (1 - sw), rot: dig * (-.2 * sw + .08), grain: t > 11.45 && t < 13.5};
}
function lump(x, y, r, L, seed, soft = 0) {                  // 一小团松雪：圆钝、不规则，上面受光、底下转蓝，没有棱也没有描边；soft 越大越和雪堆融在一起
  if (r < .4) return; const n = 8, P = Array.from({length: n}, (_, i) => { const a = TAU * (i + .35 * rnd(i, seed + 7)) / n, q = r * (.78 + .34 * rnd(i, seed)); return [x + Math.cos(a) * q * 1.12, y + Math.sin(a) * q * .8]; });
  if (r > 2.5) glowAt([104, 128, 182], .34 * (1 - .5 * soft), x + r * .45, y + r * .62, r * 1.5, r * .7, 1.1);
  const q = g.createRadialGradient(x - r * .35, y - r * .5, r * .1, x - r * .1, y - r * .1, r * 1.35); q.addColorStop(0, css(mix3(L.snow, WHITE3, .8))); q.addColorStop(.5, css(mix3(L.snow, WHITE3, .3))); q.addColorStop(1, css(mix3(L.snow, L.shade, .72 - .3 * soft))); g.fillStyle = q;
  g.beginPath(); P.forEach((p, i) => { const e = P[(i + 1) % n], m = [(p[0] + e[0]) / 2, (p[1] + e[1]) / 2]; if (!i) { const z = P[n - 1]; g.moveTo((z[0] + p[0]) / 2, (z[1] + p[1]) / 2); } g.quadraticCurveTo(p[0], p[1], m[0], m[1]); }); g.closePath(); g.fill();
}
// 嘴推开的雪连成一道堆，几乎都堆在右边，左边只剩薄薄一层。front：近的一侧，看到外坡，挡住坑沿；否则是远的一侧，看到背光的里坡
function bank(x, y, rx, ry, hh, L, seed, front) {
  const n = 64, C = [], E = [];
  for (let i = 0; i <= n; i++) {
    const k = i / n, a = front ? lerp(-.5, Math.PI + .1, k) : lerp(Math.PI * .92, Math.PI * 2.1, k), c = Math.cos(a), s = Math.sin(a), w = ramp(k, 0, .16) * (1 - ramp(k, .72, 1));
    const h = hh * w * (.3 + .75 * vnoise(k * 7, seed) + .5 * (vnoise(k * 31, seed + 1) - .3)) * (.75 + .75 * c);
    const cx = x + c * rx * 1.02, cy = y + s * ry - h, out = (.1 + .3 * vnoise(k * 11, seed + 2)) * (.95 - .3 * c);
    C.push([cx, cy]);
    E.push(front ? [lerp(cx, x + c * rx * (1.02 + out), w), lerp(cy, y + s * ry * (1 + out) + hh * (.25 + .5 * vnoise(k * 14, seed + 3)), w)] : [x + c * rx * (.9 + .1 * vnoise(k * 13, seed + 2)), y + s * ry * (.55 + .5 * vnoise(k * 15, seed + 3))]);
  }
  const top = mix3(L.snow, WHITE3, .7), low = mix3(L.snow, L.shade, .4), wall = mix3(L.shade, COLD, .25);
  if (front) glowAt(COLD, .4, x + rx * .25, y + ry * 1.2 + hh * .4, rx * 1.15, ry * .8 + hh * .3, 1.2);
  const bg = front ? g.createLinearGradient(0, y - hh * .5, 0, y + ry * 1.25 + hh * .6) : g.createLinearGradient(0, y - ry - hh * .8, 0, y - ry * .5);
  bg.addColorStop(0, css(top)); bg.addColorStop(front ? .45 : .25, css(mix3(top, front ? low : wall, front ? .2 : .35))); if (front) bg.addColorStop(.7, css(low, .85)); bg.addColorStop(1, css(front ? low : wall, front ? 0 : 1));
  g.fillStyle = bg; g.beginPath(); C.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); for (let i = n; i >= 0; i--) g.lineTo(E[i][0], E[i][1]); g.closePath(); g.fill();
  MAT.fill('snow', {a: .09, s: clamp(hh / 30, .4, 1)});
  if (!front && hh > 5) { g.save(); g.clip();                  // 坑壁：上沿透着光，往下转进蓝影，壁上几处松雪塌下来的凹凸
    for (let i = 2; i < n - 2; i += 2) { const v = .5 + .4 * rnd(i, seed + 20), d = rnd(i, seed + 21) > .5; glowAt(d ? [104, 128, 184] : [222, 232, 250], (d ? .34 : .42) * (hh > 12 ? 1 : .6), lerp(C[i][0], E[i][0], v), lerp(C[i][1], E[i][1], v), hh * (.35 + .4 * rnd(i, seed + 22)), hh * (.22 + .2 * rnd(i, seed + 23)), 1.1); }
    g.restore(); }
  // 堆上叠着的雪团：大小差很多，和堆子颜色接近，把轮廓咬碎
  const m = hh < 12 ? (front ? 9 : 5) : front ? 24 : 9;
  for (let i = 0; i < m; i++) { const k = .06 + .76 * Math.pow(rnd(i, seed + 4), 1.1), q = Math.round(k * n), v = front ? .7 * rnd(i, seed + 5) ** 1.6 : .1 * rnd(i, seed + 5), r = hh * (.12 + .36 * rnd(i, seed + 6) ** 1.8) * (front ? 1.15 - .7 * k : .6 + .5 * k); lump(lerp(C[q][0], E[q][0], v), lerp(C[q][1], E[q][1], v), r, L, seed + i * 3, .7); }
}
function hole(t, L, front) {
  const o = stage(t, [.46, .7, .88, 1]), so = stage(t, SOIL), {x, y} = HOLE, rx = 158 * o, ry = 38 * o, hh = 32 * o; if (o < .01) return;
  if (front) { bank(x, y, rx, ry, hh, L, 81, true);
    for (let i = 0; i < 8; i++) { const a = lerp(-.3, 1.9, rnd(i, 95)), q = 1.2 + .38 * rnd(i, 94), k = ramp(t, DIGS[i % 4], DIGS[i % 4] + .25); if (k > 0) lump(x + Math.cos(a) * rx * q, y + 8 + Math.sin(a) * ry * q * 1.25, (3 + 7 * rnd(i, 96) ** 2) * k, L, i + 96); }
    return; }
  const oval = (kx, ky, sd, oy = 0) => { g.beginPath(); for (let i = 0; i < 40; i++) { const a = TAU * i / 40, q = .86 + .26 * vnoise(2 + 1.6 * Math.cos(a), sd) + .1 * Math.sin(a * 3 + sd); g.lineTo(x + Math.cos(a) * kx * q, y + oy + Math.sin(a) * ky * q); } g.closePath(); };
  const pg = g.createLinearGradient(0, y - ry, 0, y + ry); pg.addColorStop(0, css([126, 150, 196])); pg.addColorStop(1, css([176, 194, 226])); g.fillStyle = pg; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); g.fill(); MAT.fill('snow', {a: .16, s: 1});      // 坑里先是一层蓝影里的雪
  bank(x, y, rx, ry, hh, L, 85, false);
  if (so < .01) return;
  g.save(); oval(138 * so, 30 * so, 82, 2); g.clip();        // 雪拨到哪里，土和稻谷就露到哪里
  const eg = g.createLinearGradient(0, y - 32, 0, y + 32); eg.addColorStop(0, css([82, 84, 104])); eg.addColorStop(1, css([124, 114, 116])); g.fillStyle = eg; g.beginPath(); g.rect(x - 200, y - 60, 400, 120); g.fill(); MAT.fill('stone', {a: .3, s: .8});
  for (let i = 0; i < 22; i++) { const px = x + (rnd(i, 82) - .5) * 270, py = y + (rnd(i, 83) - .5) * 56; g.strokeStyle = css([152, 136, 116], .6); g.lineWidth = 3; g.beginPath(); g.moveTo(px, py); g.lineTo(px + 34 * (rnd(i, 84) - .3), py + 9 * (rnd(i, 85) - .5)); g.stroke(); }
  let tr = 0; PECKS.concat(DIGS).forEach(p => { const a = t - p; if (a > 0 && a < .7) tr += .05 * Math.exp(-a * 6) * Math.sin(a * 34); });      // 嘴碰到时稻穗颤一下
  const P = a => a.map(([px, py]) => [x + px, y + py]);
  ear(P([[52, -26], [30, -21], [2, -19], [-22, -13], [-36, -4]]), .35, 1.05, 940, .2, -tr * .5);               // 压在里面、在影子里的一枝
  ear(P([[14, 22], [-34, 15], [-52, 2], [-84, -5], [-112, 1], [-130, 12]]), .42, 1.2, 950, .04, tr * .6);      // 折断的：杆在中间拐了个硬弯
  ear(P([[-18, -6], [18, -12], [54, -13], [88, -6], [112, 8], [122, 24]]), .3, 1.38, 960, 0, tr);              // 压弯的一枝，头垂下去
  ear(P([[96, 24], [70, 20], [46, 24]]), .1, 1.15, 970, .08, 0);                                                 // 只露出一截
  for (let i = 0; i < 17; i++) { if (i < PECKS.length && t > PECKS[i]) continue; const near = i < PECKS.length, px = x + (near ? 84 : 236) * (rnd(i, 86) - .5), py = y + 6 + (rnd(i, 87) - .5) * 40, k = near ? .85 : .62 + .3 * rnd(i, 89); g.fillStyle = 'rgba(40,34,52,.4)'; g.beginPath(); g.ellipse(px + 2, py + 4 * k, 8 * k, 3 * k, 0, 0, TAU); g.fill(); rice(px, py, k, rnd(i, 88) * 6, .32 * rnd(i, 90), i % 3 ? 0 : 9); }      // 散在土上的谷粒：啄一下少一粒
  // 还压在稻穗上的雪
  [[-96, 8, 30], [78, 14, 34], [116, -8, 24]].forEach(([dx, dy, a], i) => { for (let j = 0; j < 9; j++) { const q = rnd(j, i + 140) * 2 - 1; lump(x + dx + a * q, y + dy + 5 * (rnd(j, i + 150) - .5) + 3 * (j / 9), 5 + 9 * (1 - q * q) * (.5 + .5 * rnd(j, i + 160)), L, j + i * 11 + 170, .5); } });
  g.lineJoin = 'round'; oval(138 * so, 30 * so, 82, 2); for (const [w, al] of [[13, .16], [8, .22], [3.5, .4]]) { g.strokeStyle = css([176, 194, 226], al); g.lineWidth = w; g.stroke(); }      // 土边上薄薄一圈雪，边是化开的
  g.restore();
}
const GRAINS = 34, FALL = 640, flickV = (i, d) => -110 - 250 * rnd(i, d + 630), flickY = i => 30 * rnd(i, 5);      // 几粒、往下掉多快、起飞的速度、落到坑心下面多少就算落地
function flick(t, L) {                                       // 拨雪时甩开的雪粒
  DIGS.forEach((t0, d) => { const a = t - t0 + FLICK[0]; if (a < 0 || a > FLICK[1]) return;
    for (let i = 0; i < GRAINS; i++) { const vx = 60 + 290 * rnd(i, d + 610), vy = flickV(i, d), px = HOLE.x + 5 + 60 * rnd(i, d + 670) + vx * a, py = HOLE.y - 4 + vy * a + FALL * a * a, r = 1.6 + 7.5 * rnd(i, d + 650) ** 3.5; if (py > HOLE.y + flickY(i)) continue;
      lump(px, py, r * 1.25, L, i + d * 31); }
 });
}
// 那一声动静：右边防风林后面惊起一小队，朝右飞走
const BIRDS = 6, flushAt = i => ALARM - .5 + i * .09, flushX = (i, a) => [800, 735, 690, 640, 580, 545][i] + 105 * a + 66 * a * a, FLUSH_HZ = FLAP_HZ * 1.15, flushPhase = (i, t) => FLUSH_HZ * t + rnd(i, 77);      // 相位的小数到 .25 翅膀举到最高，到 .75 压到最低
function startled(t, L) {
  for (let i = 0; i < BIRDS; i++) { const a = t - (ALARM - .5) - i * .09; if (a < 0 || a > 4) continue;
    const x = flushX(i, a), y = 860 - [190, 120, 178, 100, 160, 128][i] * (1 - Math.exp(-a * 1.5)) + 14 * (i % 2);
    g.save(); g.translate(x, y); const s = .21 + .02 * (i % 3); g.scale(s, s); g.rotate(-.42 * Math.exp(-a * 1.3)); swanFly(Object.assign({}, L, {shade: mix3(L.shade, COLD, .4)}), Math.sin(TAU * flushPhase(i, t)) * .95, 0, 0); g.restore(); }
}
function shadow(x, y, s) { glowAt(COLD, .62, x - 6 * s, y + 3 * s, 150 * s, 17 * s, 1.2); glowAt([84, 106, 156], .5, x - 8 * s, y + 1 * s, 80 * s, 8 * s, 1.1); }

setTimeout(() => ground(DAY), 0);                          // 底子在页面打开时先画好，免得播到这一场时卡一下
shot(1, {light: () => DAY, deep: [40, 60, 96], draw(u, t) {
  const L = DAY, Y = young(L);
  ground(L); drawSky(L, t); g.drawImage(BACK, 0, 0); startled(t, L); g.drawImage(BASE, 0, 0);
  FLOCK.forEach(f => { const m = stroll(f, t), s = f.s, px = f.x + f.dir * 206 * s, py = f.y + 3 * s, pit = s > .6 && m.dug > .01; shadow(m.x, f.y, s);
    if (pit) { const k = m.dug * s; const q = g.createLinearGradient(0, py - 8 * k, 0, py + 8 * k); q.addColorStop(0, css([128, 150, 198])); q.addColorStop(.55, css([164, 182, 218])); q.addColorStop(1, css([206, 217, 238])); g.fillStyle = q; for (const [e, al] of [[1.12, .25], [1.02, .4], [.92, .7]]) { g.globalAlpha = al; g.beginPath(); for (let j = 0; j < 26; j++) { const a = TAU * j / 26, w = e * (.86 + .24 * vnoise(2 + 1.5 * Math.cos(a), f.i + 340) + .05 * Math.sin(a * 3 + f.i)); g.lineTo(px + Math.cos(a) * 34 * k * w, py + Math.sin(a) * 8 * k * w); } g.closePath(); g.fill(); } g.globalAlpha = 1; glowAt([84, 86, 108], .5 * m.dug, px + 2 * k, py + 1.5 * k, 20 * k, 4.4 * k, 1); bank(px, py, 34 * k, 8 * k, 7 * k, L, f.i * 9 + 300, false); }      // 各自刨开的小坑
    g.save(); g.translate(m.x, f.y - m.gait * 2 * s * Math.abs(Math.sin(TAU * m.walk))); g.scale(s * f.dir, s); swan(f.yg ? Y : L, Object.assign(flockPose(f, t, m), {k: s}), s > (f.yg ? .5 : .9) ? 2 : s > .3 ? 1 : 0); g.restore();
    if (pit) bank(px, py, 34 * m.dug * s, 8 * m.dug * s, 7 * m.dug * s, L, f.i * 9 + 305, true); });
  shadow(HERO.x, HERO.y, HERO.s); glowAt(COLD, .3, HERO.x + 330, HERO.y - 4, 150, 24, 1.3);
  hole(t, L, false);
  g.save(); g.translate(HERO.x, HERO.y); g.scale(HERO.s, HERO.s); swan(L, heroPose(t), 2); g.restore();
  hole(t, L, true); flick(t, L);
  MAT.glints(t, [20, 1330, W - 20, 1880], 16, 980, [255, 253, 246]); MAT.glints(t, [20, 1080, W - 20, 1330], 7, 990, [255, 253, 246]);
}, moments() {                                               // 动作时刻表，给声音用。全部从上面画画用的常量和函数算
  const E = [], add = (id, what, a, z, more) => E.push(['field_' + id, what, a - CUT[1], z === null ? null : z - CUT[1], more]), r2 = v => +clamp(v).toFixed(2), END = CUT[2];
  const when = (ok, a, b) => { const o = []; let was = ok(a); for (let k = 1, n = Math.ceil((b - a) * 240); k <= n; k++) { const t = a + (b - a) * k / n, now = ok(t); if (now && !was) { let p = t - (b - a) / n, q = t; for (let i = 0; i < 24; i++) { const m = (p + q) / 2; ok(m) ? q = m : p = m; } o.push(q); } was = now; } return o; };      // 条件从不成立变成立的每一刻
  const me = {who: '近处的白鸟', near: 1}, pit = Object.assign({x: r2(HOLE.x / W)}, me), head = {who: '近处的白鸟', near: 1, x: r2((HERO.x + UP_HEAD * HERO.s) / W)};
  DIGS.forEach((p, i) => {
    add(`dig${i + 1}_push`, `第 ${i + 1} 下拨雪：嘴往右推`, p + SWEEP[0], p + SWEEP[1], pit);
    add(`dig${i + 1}_back`, `第 ${i + 1} 下拨完，嘴收回来`, p + SWEEP[2], Math.min(p + SWEEP[3], i + 1 < DIGS.length ? DIGS[i + 1] + SWEEP[0] : 1e9), pit);
    let last = 0; for (let j = 0; j < GRAINS; j++) { const v = flickV(j, i), h = -4 - flickY(j); last = Math.max(last, Math.min(FLICK[1], (-v + Math.sqrt(v * v - 4 * FALL * h)) / (2 * FALL))); }
    add(`dig${i + 1}_spray`, `第 ${i + 1} 下甩开的雪粒，从飞起到最后一粒落下`, p - FLICK[0], p - FLICK[0] + last, {x: pit.x, near: 1, n: GRAINS});
  });
  const soil = DIGS.findIndex((_, i) => SOIL[i] > 0);
  add('grain_shown', `第 ${soil + 1} 下露出土和第一点稻谷`, when(t => stage(t, SOIL) >= .01, DIGS[soil] - OPEN, DIGS[soil] + OPEN)[0], DIGS[soil] + OPEN, pit);
  PECKS.filter(p => p < END).forEach((p, i, all) => { const q = all[i + 1], off = q === undefined ? null : p < HERO_UP && q > HERO_UP ? HERO_UP : q + DIP[0];
    add(`peck${i + 1}_lift`, `近处的白鸟第 ${i + 1} 口：啄之前嘴先抬一点`, p + DIP[0], p + DIP[1], pit); add(`peck${i + 1}`, `近处的白鸟第 ${i + 1} 口：嘴碰到稻谷；止是嘴离开`, p + DIP[3], off, pit); });
  // 抬头、停住、接着动
  const ups = FLOCK.map(f => ALARM + f.late).concat(HERO_UP), downs = FLOCK.map(f => f.down).concat(HERO_DOWN), N = ups.length, all = {who: '整群', x: .5, near: .6, n: N};
  add('alert', '整群一起抬头，从第一只动到最后一只抬到顶', Math.min(...ups), Math.max(...ups) + UP, all);
  add('hold', '整群抬着头停住，到第一只低头为止', Math.max(...ups) + UP, Math.min(...downs), all);
  add('resume', '停完接着动：陆续低头，从第一只到最后一只', Math.min(...downs), Math.max(...downs) + DOWN_T, all);
  add('hero_up', '近处的白鸟抬头', HERO_UP, HERO_UP + UP, head); add('hero_hold', '近处的白鸟抬着头停住', HERO_UP + UP, HERO_DOWN, head); add('hero_down', '近处的白鸟低头', HERO_DOWN, HERO_DOWN + DOWN_T, head);
  // 中间几只：低着头时嘴碰到雪；走路时脚落地
  FLOCK.filter(f => f.s > .6).sort((a, b) => a.i - b.i).forEach(f => { const who = f.yg ? '灰色幼鸟' : '白鸟', near = r2(f.s / HERO.s);
    when(t => nod(f, t) <= 0, CUT[1] + HALF, END).filter(t => { const p = flockPose(f, t, stroll(f, t)); return p.a === 0; }).forEach((t, k) => add(`bird${f.i}_peck${k + 1}`, '中间的鸟低头啄雪，嘴碰到', t, null, {who, near, x: r2((stroll(f, t).x + f.dir * DOWN[2][0] * f.s) / W)})); });
  FLOCK.filter(f => WALK[f.i]).sort((a, b) => a.i - b.i).forEach(f => { const w = WALK[f.i], who = f.yg ? '灰色幼鸟' : '白鸟', near = r2(f.s / HERO.s), at = [];
    FOOT.forEach(ph => { const a = Math.floor(ph), z = stroll(f, w[1]).walk + ph; for (let m = a + 1; m <= z; m++) at.push(...when(t => stroll(f, t).walk + ph >= m, w[0], w[1])); if (z - Math.floor(z) > STANCE) at.push(w[1]); });      // 走完时还抬着的那只脚，停下那一刻放下
    add(`bird${f.i}_walk`, '走几步，从起步到停下', w[0], w[1], {who, near, x: r2(f.x / W), n: at.length});
    at.sort((a, b) => a - b).forEach((t, k) => add(`bird${f.i}_step${k + 1}`, '走路，脚踩到雪', t, null, {who, near, x: r2(stroll(f, t).x / W)})); });
  // 惊起的一小队
  for (let i = 0; i < BIRDS; i++) { const a = flushAt(i), z = when(t => flushX(i, t - a) >= W, a, a + 4)[0], beats = when(t => { const q = flushPhase(i, t) - .25; return q - Math.floor(q) < .5; }, a, z);
    add(`flush${i + 1}`, '远处惊起的鸟，从树后飞起到身子出画；hz 是每秒扇几下，n 是往下扇了几下', a, z, {who: '惊起的鸟', near: .1, x: r2(flushX(i, 0) / W), xEnd: 1, hz: +FLUSH_HZ.toFixed(3), n: beats.length});
    if (!i) beats.forEach((t, k) => add(`flush1_flap${k + 1}`, '惊起的第一只往下扇一下，从翅膀最高到最低', t, t + .5 / FLUSH_HZ, {who: '惊起的鸟', near: .1, x: r2(flushX(i, t - a) / W)})); }
  // 对着画面看过：发生时已经被扫过来的雪杉盖住
  const HID = ['peck5_lift', 'peck5', 'bird2_peck1', 'bird6_step4', 'bird6_step5', 'bird6_step6'].map(k => 'field_' + k);
  HID.forEach(id => { if (!E.some(e => e[0] === id)) throw Error(id + ' 不在表里了，重新对画面'); }); E.forEach(e => { if (HID.includes(e[0])) e[4] = Object.assign({}, e[4], {drawn: false}); });
  return E;
}});
})();
