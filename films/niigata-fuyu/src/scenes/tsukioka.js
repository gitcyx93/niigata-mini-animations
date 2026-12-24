(() => {
// ======== 第 3 场：月冈温泉。傍晚的温泉街，三个人泡脚、碰杯、抬头看白鸟飞过，再喝下去 ========
const L = LATE, VX = 372, HY = 1020, EYE = 100, F3 = 1000;           // 街道：灭点在画面中间偏左；单位厘米，眼睛离地 100
const P3 = (X, Y, Z) => { const k = F3 / Z; return [VX + X * k, HY - (Y - EYE) * k]; };
const poly = (pts, c) => { g.fillStyle = c; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fill(); };
const q3 = (pts, c) => poly(pts.map(p => P3(...p)), c);
const lin = (x0, y0, x1, y1, stops) => { const q = g.createLinearGradient(x0, y0, x1, y1); stops.forEach(([k, c]) => q.addColorStop(k, c)); return q; };
const haze = (c, Z) => mix3(c, mix3(L.mid, L.low, .3), clamp((Z - 700) / 5200) * .8);
const WOOD = [74, 50, 46], DARKW = [46, 34, 42], WARM = [255, 204, 128], SNOWW = mix3(L.snow, [255, 226, 190], .3), SNOWC = mix3(L.snow, L.shade, .42);
const WATER_Y = 1345, SPRING = [74, 186, 150];

// ---- 不动的东西只画一次，存成贴图。g 是全局的画笔，画完还回去 ----
const BK = {};
function bake(key, w, h, paint) {
  if (!BK[key]) { const keep = g, c = document.createElement('canvas'); c.width = w; c.height = h; g = c.getContext('2d'); paint(); g = keep; BK[key] = c; }
  return BK[key];
}
const layer = (key, y0, y1, paint) => g.drawImage(bake(key, W, y1 - y0, () => { g.translate(0, -y0); paint(); }), 0, y0);
// ---- 天和山、尽头的旅馆 ----
function ryokan() {
  const Z = 3300, k = F3 / Z, x0 = VX - 330 * k, x1 = VX + 380 * k, y1 = P3(0, 0, Z)[1], y0 = y1 - 700 * k, wall = haze(WOOD, Z - 900), w = x1 - x0;
  g.fillStyle = css(wall); g.fillRect(x0, y0, w, y1 - y0);
  for (let r = 0; r < 4; r++) { const y = y0 + r * (y1 - y0) / 4;
    for (let c = 0; c < 7; c++) if (rnd(c, r + 60) > .18) { g.fillStyle = css(mix3(WARM, WHITE3, .15), .92); g.fillRect(x0 + (c + .16) * w / 7, y + 17, w / 7 * .68, 24); g.fillStyle = css(wall, .8); g.fillRect(x0 + (c + .48) * w / 7, y + 17, 2, 24); }
    g.fillStyle = css(haze(DARKW, Z - 900)); g.fillRect(x0 - 7, y + 3, w + 14, 7); g.fillStyle = css(SNOWC); g.fillRect(x0 - 9, y - 2, w + 18, 6); }
  poly([[x0 - 16, y0 + 2], [x0 + 26, y0 - 34], [x1 - 26, y0 - 34], [x1 + 16, y0 + 2]], css(SNOWC)); poly([[x0 - 16, y0 + 2], [x1 + 16, y0 + 2], [x1 + 12, y0 + 8], [x0 - 12, y0 + 8]], css(DARKW));
}
// ---- 一栋铺面。s = -1 左边，1 右边；Z0 近，Z1 远；h 墙高 ----
const HOUSES = [[-1, 2350, 2950, 430, 5], [1, 2350, 2950, 400, 6], [-1, 1780, 2350, 370, 3], [1, 1780, 2350, 440, 4], [-1, 1280, 1780, 425, 1], [1, 1240, 1780, 370, 2], [-1, 760, 1280, 365, 7]];
function house([s, Z0, Z1, h, seed]) {
  const X = s * 420, zm = (Z0 + Z1) / 2, wall = haze(mix3(WOOD, [96, 74, 70], rnd(seed, 7) * .7), zm), dark = haze(DARKW, zm), snow = haze(SNOWC, zm), lite = haze(mix3(WARM, WHITE3, .12), zm - 500), side = Z => u => [X, u, Z];
  const wq = (a, b, y0, y1, c, dx = 0) => q3([[X - s * dx, y0, a], [X - s * dx, y1, a], [X - s * dx, y1, b], [X - s * dx, y0, b]], c), zAt = u => lerp(Z0, Z1, u);
  q3([[X, 0, Z0], [X, h, Z0], [X + s * 260, h + 120, Z0], [X + s * 500, h, Z0], [X + s * 500, 0, Z0]], css(mix3(wall, DARKW, .35)));        // 朝我们的山墙
  wq(Z0, Z1, 0, h, css(wall));
  const n = 4;
  for (let i = 0; i < n; i++) {                                            // 楼下：格子门窗；楼上：纸窗
    const a = zAt((i + .1) / n), b = zAt((i + .9) / n);
    wq(a, b, 28, 205, css(lite, rnd(i, seed) > .15 ? .95 : .45));
    for (let j = 1; j < 7; j++) { const z = lerp(a, b, j / 7), p = P3(X, 28, z), r = P3(X, 205, z), lw = Math.max(1, 4.2 * 420 * F3 / (z * z)); g.fillStyle = css(wall, .92); g.fillRect(p[0] - lw / 2, r[1], lw, p[1] - r[1]); }
    wq(a, b, 82, 88, css(wall)); wq(a, b, 28, 50, css(dark));
    if (h > 330) { const on = rnd(i, seed + 20) > .4; wq(a, b, 268 + 6, h - 34, on ? css(lite, .85) : css(mix3(wall, L.shade, .3))); wq(lerp(a, b, .48), lerp(a, b, .53), 270, h - 34, css(wall)); }
  }
  const eave = (y, out, drop, sn) => {                                     // 屋檐：底面暗，檐口一条，上面压着雪，雪的边不齐
    const xi = X - s * out;
    q3([[X, y, Z0 - 20], [xi, y - drop, Z0 - 20], [xi, y - drop, Z1], [X, y, Z1]], css(dark));
    q3([[xi, y - drop, Z0 - 20], [xi, y - drop + 12, Z0 - 20], [xi, y - drop + 12, Z1], [xi, y - drop, Z1]], css(mix3(dark, wall, .5)));
    const top = [], bot = []; for (let i = 0; i <= 14; i++) { const z = lerp(Z0 - 20, Z1, i / 14); top.push(P3(xi + s * 6, y - drop + 12 + sn * (.8 + .35 * rnd(i, seed + y)), z)); bot.unshift(P3(xi, y - drop + 7 - 6 * rnd(i, seed + 3), z)); }
    poly([...top, ...bot], css(snow));
    poly([P3(xi, y - drop + 8, Z0 - 20), P3(xi + s * 6, y - drop + 12 + sn, Z0 - 20), P3(X + s * 10, y + sn * 1.2, Z0 - 20), P3(X, y, Z0 - 20)], css(mix3(snow, L.shade, .35)));
  };
  eave(h + 6, 60, 26, 30); eave(256, 100, 24, 24);
}
// ---- 灯笼：近大远小的一串 ----
function lantern(x, y, r, a = 1) {
  glowAt(WARM, .24 * a, x, y, r * 3.4, r * 3.4, 1.5);
  g.fillStyle = lin(x - r, y, x + r, y, [[0, '#e9a75c'], [.5, '#fff0c9'], [1, '#e9a75c']]); g.beginPath(); g.ellipse(x, y, r, r * 1.28, 0, 0, TAU); g.fill();
  g.strokeStyle = 'rgba(140,78,44,.4)'; g.lineWidth = Math.max(.7, r * .05); for (let i = -2; i <= 2; i++) { g.beginPath(); g.ellipse(x, y + i * r * .42, r * Math.sqrt(1 - i * i * .16), r * .1, 0, 0, Math.PI); g.stroke(); }
  g.fillStyle = '#33262c'; g.fillRect(x - r * .5, y - r * 1.42, r, r * .24); g.fillRect(x - r * .5, y + r * 1.18, r, r * .24);
}
function strings(t) {
  for (const [X, n0] of [[-262, 0], [262, 2]]) {
    const pts = []; for (let i = 9; i >= n0; i--) { const Z = 860 * Math.pow(1.165, i), p = P3(X, 268, Z); pts.push([p[0], p[1], 21 * F3 / Z, i]); }
    g.strokeStyle = css(DARKW); g.lineWidth = 2; g.beginPath(); pts.forEach((p, i) => { const y = p[1] - p[2] * 1.5; i ? g.quadraticCurveTo((pts[i - 1][0] + p[0]) / 2, (pts[i - 1][1] - pts[i - 1][2] * 1.5 + y) / 2 + p[2] * .5, p[0], y) : g.moveTo(p[0], y); }); g.stroke();
    pts.forEach(([x, y, r, i]) => { const m = Math.ceil(r * 3.4) + 2, c = bake('lan' + i, m * 2, m * 2, () => lantern(m, m, r)); g.drawImage(c, x + r * .06 * Math.sin(TAU * (t * 12 / T + i * .13)) - m, y - m); });
  }
}
// ---- 街面：踩实的雪，中间化开的湿路映着灯 ----
function street() {
  const y0 = P3(0, 0, 3300)[1]; g.fillStyle = lin(0, y0, 0, 1260, [[0, css(mix3(SNOWC, WARM, .3))], [1, css(mix3(L.shade, L.snow, .3))]]); g.fillRect(0, y0, W, 1262 - y0);
  q3([[-150, 0, 3300], [150, 0, 3300], [190, 0, 400], [-170, 0, 400]], lin(0, y0, 0, 1240, [[0, css(mix3([120, 100, 110], WARM, .5))], [.45, css([104, 92, 116])], [1, css([78, 78, 110])]]));
  for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { const Z = 620 * Math.pow(1.2, i), p = P3(s * 280, 0, Z), k = F3 / Z; glowAt(WARM, .26, p[0], p[1], 150 * k, 26 * k, 1.5); }
  for (let i = 11; i >= 0; i--) for (const s of [-1, 1]) { const Z = 540 * Math.pow(1.17, i), k = F3 / Z, p = P3(s * (345 + 30 * rnd(i, 81)), 0, Z), r = (62 + 30 * rnd(i, 82 + s)) * k;      // 路边铲起来的雪
    g.fillStyle = lin(0, p[1] - r * .8, 0, p[1], [[0, css(SNOWW)], [1, css(SNOWC)]]); g.beginPath(); g.ellipse(p[0], p[1], r * 1.5, r * .8, 0, Math.PI, TAU); g.fill(); }
}
function kasa(x, y, R, col, tilt) {                                        // 撑着的和伞
  g.save(); g.translate(x, y); g.rotate(tilt); g.scale(R / 130, R / 130);
  g.strokeStyle = '#33262c'; g.lineWidth = 5; g.beginPath(); g.moveTo(0, -30); g.lineTo(0, 150); g.stroke();
  const dome = () => { g.beginPath(); g.moveTo(-130, 0); g.quadraticCurveTo(-96, -76, 0, -88); g.quadraticCurveTo(96, -76, 130, 0); g.quadraticCurveTo(0, 22, -130, 0); };
  g.fillStyle = lin(0, -88, 0, 16, [[0, css(mix3(col, L.shade, .3))], [1, css(mix3(col, WARM, .25))]]); dome(); g.fill(); g.save(); dome(); g.clip(); g.strokeStyle = 'rgba(60,30,36,.35)'; g.lineWidth = 2;
  for (let i = -8; i <= 8; i++) { g.beginPath(); g.moveTo(0, -88); g.quadraticCurveTo(i * 10, -46, i * 17, 20); g.stroke(); }
  g.fillStyle = css(SNOWC, .8); g.beginPath(); g.ellipse(-8, -86, 58, 15, 0, 0, TAU); g.fill(); g.restore(); g.restore();
}
function walkers(u, t) {
  const one = (X, Z, view, seed, col, sp) => { const k = F3 / Z, [x, y] = P3(X, 0, Z); g.save(); g.translate(x, y); g.scale(k, k); person('extra', {seed, pose: 'walk', view, ph: (sp * (t - 24)) / 70 * Math.PI, item: '', hat: false, tone: ['#6a5f86', .3]}); g.restore(); if (col) kasa(x + 14 * k, y - 172 * k, 66 * k, col, view === 'f' ? .06 : -.05); };
  one(95, 1980 + 40 * u, 'b', 5, [214, 92, 76], 40); one(-95, 1240 - 34 * u, 'f', 11, [236, 196, 120], 34);
}
// ---- 清酒试饮的小店：板墙、暖帘、杉玉、灯笼。不写店名 ----
const x0 = 742, ye = 764, yb = 1262, wall = [92, 64, 54];
function shopBack() {
  poly([[x0, ye], [x0 - 44, ye + 34], [x0 - 44, 1140], [x0, 1180]], css(DARKW));                                         // 朝街的侧墙
  g.fillStyle = lin(x0, 0, W, 0, [[0, css(mix3(wall, DARKW, .4))], [.55, css(mix3(wall, WARM, .22))], [1, css(wall)]]); g.fillRect(x0, ye, W - x0, yb - ye);
  g.fillStyle = css(DARKW, .5); for (let x = x0 + 25; x < W; x += 25) g.fillRect(x, ye, 2, yb - ye);
  g.fillStyle = css(DARKW); g.fillRect(968, ye + 26, W - 968, yb - ye); g.fillStyle = lin(0, ye + 30, 0, yb, [[0, '#ffe2a6'], [1, '#f0a860']]); g.fillRect(978, ye + 36, W - 978, yb - ye);     // 门里的灯
  g.fillStyle = css(DARKW); g.fillRect(978, ye + 168, W - 978, 6); for (let i = 0; i < 5; i++) { g.fillStyle = ['#8a5a3c', '#4d6a58', '#f2e7d2', '#6b4a52', '#4d6a58'][i]; g.fillRect(986 + i * 24, ye + 126, 15, 42); g.fillRect(990 + i * 24, ye + 112, 7, 16); }   // 架上的酒瓶
  g.fillStyle = css(DARKW); g.fillRect(764, ye + 50, 112, 122); g.fillStyle = '#ffd998'; g.fillRect(772, ye + 58, 96, 106); g.fillStyle = css(wall); for (let i = 1; i < 8; i++) g.fillRect(772 + i * 12 - 2, ye + 58, 4, 106);
}
function noren(t) {
  for (let i = 0; i < 4; i++) { const x = 976 + i * 39, sw = 5 * Math.sin(TAU * (t * 9 / T + i * .12)), y = ye + 40;       // 暖帘
    g.fillStyle = css(mix3([42, 58, 106], WARM, .04 + .05 * (i % 2))); g.beginPath(); g.moveTo(x, y); g.lineTo(x + 38, y); g.quadraticCurveTo(x + 38, y + 40, x + 37 + sw, y + 72); g.lineTo(x + 1 + sw, y + 72); g.quadraticCurveTo(x, y + 40, x, y); g.fill(); }
}
function shopFront() {
  g.fillStyle = '#c9a272'; g.fillRect(966, ye + 35, W - 966, 6);
  poly([[x0 - 62, ye + 22], [x0 - 10, ye - 28], [W, ye - 28], [W, ye + 14], [x0 - 40, ye + 28]], css(DARKW));               // 檐和雪
  g.fillStyle = lin(0, ye - 82, 0, ye + 14, [[0, css(mix3(L.snow, WHITE3, .25))], [1, css(SNOWC)]]); g.beginPath(); g.moveTo(x0 - 66, ye + 14); g.quadraticCurveTo(x0 - 62, ye - 8, x0 - 20, ye - 46); g.quadraticCurveTo(x0 + 10, ye - 78, x0 + 90, ye - 76); g.lineTo(W, ye - 82); g.lineTo(W, ye - 2);
  for (let x = W; x > x0 - 40; x -= 46) g.quadraticCurveTo(x - 23, ye + 6 + 14 * rnd(x, 91), x - 46, ye + 2 + 6 * rnd(x, 92)); g.closePath(); g.fill();
  g.strokeStyle = css(DARKW); g.lineWidth = 3; g.beginPath(); g.moveTo(918, ye); g.lineTo(918, ye + 30); g.moveTo(1030, ye); g.lineTo(1030, ye + 24); g.stroke();
  const cx = 918, cy = ye + 68, r = 40;                                                                                   // 杉玉
  g.fillStyle = '#5b5a3a'; g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.fill(); g.lineCap = 'round'; g.lineWidth = 2.4;
  for (let i = 0; i < 170; i++) { const a = rnd(i, 95) * TAU, d = Math.sqrt(rnd(i, 96)) * r, x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d, li = clamp(.5 - Math.sin(a) * d / r * .5 + .3 * (rnd(i, 97) - .5)); g.strokeStyle = css(mix3([58, 52, 36], [136, 138, 82], li)); g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 7, y + Math.sin(a) * 7); g.stroke(); }
  g.lineCap = 'butt'; g.fillStyle = css(SNOWW); g.beginPath(); g.ellipse(cx, cy - r + 5, 21, 7, 0, 0, TAU); g.fill();
  lantern(1030, ye + 64, 29);
}
// ---- 足汤的池沿 ----
const stone = (x, y, w, h, i, sn) => { const c = mix3([72, 70, 88], [104, 98, 112], rnd(i, 111)); g.fillStyle = lin(0, y - h, 0, y + h, [[0, css(mix3(c, L.snow, .22))], [.6, css(c)], [1, css(mix3(c, DARKW, .5))]]); g.beginPath(); g.ellipse(x, y, w, h, .1 * (rnd(i, 112) - .5), 0, TAU); g.fill();
  if (sn) { g.fillStyle = css(SNOWW); g.beginPath(); g.ellipse(x - 3, y - h * .62, w * .86, h * .55, 0, 0, TAU); g.fill(); } };
function deck() {
  for (let i = 0; i < 11; i++) { const x = 20 + i * 104 + 22 * rnd(i, 121); stone(x, 1206 + 5 * rnd(i, 122), 60 + 14 * rnd(i, 123), 24 + 8 * rnd(i, 124), i, 1); }
  g.fillStyle = lin(0, 1212, 0, 1250, [[0, css([128, 94, 78])], [1, css([164, 120, 90])]]); g.fillRect(0, 1214, W, 38);        // 坐的木板
  g.strokeStyle = css(DARKW, .4); g.lineWidth = 2; for (const y of [1226, 1238]) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  g.fillStyle = lin(0, 1250, 0, WATER_Y, [[0, css([66, 46, 46])], [1, css([36, 32, 42])]]); g.fillRect(0, 1250, W, WATER_Y - 1248);                            // 朝水的暗面
  g.fillStyle = css([26, 22, 32], .7); for (const x of [150, 372, 594, 816, 1038]) g.fillRect(x, 1252, 3, 94); g.fillRect(0, 1299, W, 3); g.fillStyle = css([210, 160, 116], .7); g.fillRect(0, 1250, W, 3);
}
function tray() {                                                          // 池沿上的托盘和酒壶
  g.fillStyle = '#5a2c2c'; g.beginPath(); g.ellipse(424, 1226, 84, 13, 0, 0, TAU); g.fill(); g.fillStyle = '#8c4a40'; g.beginPath(); g.ellipse(424, 1222, 78, 10, 0, 0, TAU); g.fill();
  const pot = (x, y, s, c) => { g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = lin(-20, 0, 20, 0, [[0, '#b9bccb'], [.55, c], [1, '#ffe9c8']]); g.beginPath(); g.moveTo(-7, -74); g.quadraticCurveTo(-5, -54, -17, -42); g.quadraticCurveTo(-24, -20, -16, 0); g.lineTo(16, 0); g.quadraticCurveTo(24, -20, 17, -42); g.quadraticCurveTo(5, -54, 7, -74); g.fill(); g.fillStyle = '#5a6c94'; g.fillRect(-20, -26, 40, 4); g.restore(); };
  pot(396, 1224, 1.05, '#f7f3ea'); pot(446, 1227, .95, '#eef0f0');
}

// ---- 三个人 ----
// 0–1.6 秒说话，26.55 左边两位碰杯、前面那位隔着一点举杯，27.9 端到胸前。
// 28.2 起先后看见鸟：杯子降下去，转头仰起，28.8–29.4 三人一起停住；29.75 喝到嘴里，30.1 放低，笑到镜头抬走
const birdK = t => (t - 27.6) * .312, birdX = t => -260 + (W + 520 + 112) * birdK(t);
const WHO = [
  {who: 'g0', x: 606, y: 1232, s: 4.15, yaw: 24, flip: 1, look: 28.36, d: .04, at: -42, meet: [702, 1086]},
  {who: 'g1', x: 818, y: 1230, s: 4.1, yaw: -14, flip: 0, look: 28.2, d: 0, at: -58, meet: [728, 1078]},
  {who: 'g2', x: 958, y: 1476, s: 4.5, yaw: -48, flip: 0, look: 28.5, d: .08, at: -72, meet: [842, 1216]},
];
function choko() {                                                         // 白瓷小酒杯，杯口一圈蓝
  g.fillStyle = lin(-5, 0, 5, 0, [[0, '#c3c6d6'], [.5, '#fffdf6'], [1, '#ffe9c4']]); g.beginPath(); g.moveTo(-5.2, -8.4); g.quadraticCurveTo(-4.8, -.6, -2.8, .6); g.lineTo(2.8, .6); g.quadraticCurveTo(4.8, -.6, 5.2, -8.4); g.fill();
  g.fillStyle = '#eef0f4'; g.beginPath(); g.ellipse(0, -8.4, 5.2, 1.3, 0, 0, TAU); g.fill(); g.strokeStyle = '#4a68a4'; g.lineWidth = .9; g.beginPath(); g.ellipse(0, -6.6, 4.9, 1.2, 0, 0, Math.PI); g.stroke();
}
function pose(p, t) {
  const tt = t - p.d, up = ramp(tt, 25.75, 26.5), dn = ramp(tt, 26.95, 27.9), look = ramp(t, p.look, p.look + .32) * (1 - ramp(tt, 29.4, 29.66));
  const sip = ramp(tt, 29.4, 29.72), low = ramp(tt, 30.04, 30.4), sg = p.flip ? -1 : 1;
  const o = {sit: 'chair', yaw: p.yaw * sg, t, shadow: 0, tone: ['#5a4a72', .1], hold: choko, one: 1, pose: 'sip', k: lerp(.12, 1, sip * (1 - low))};
  o.headYaw = lerp(p.yaw + (p.who === 'g1' ? 20 * Math.sin(ramp(t, 24.6, 25.4) * Math.PI) : 0), p.at, look) * sg;
  o.headPitch = 1 + 32 * look + 13 * sip * (1 - low);
  o.face = tt > 30.04 ? 'laugh' : tt > 29.5 ? 'calm' : look > .4 ? 'wow' : 'smile'; if (tt > 26.1 && tt < 29.4) o.blink = 0; if (tt > 29.6 && tt < 30.04) o.blink = 1;
  const flat = {...o, headPitch: 1, headYaw: p.yaw * sg, k: .12}, rest = KIT.personHand(p.who, flat, 'r'), mouth = KIT.personHand(p.who, flat, 'mouth');
  const m = [(p.meet[0] - p.x) / p.s * sg, (p.meet[1] - p.y) / p.s], bump = p.who === 'g2' ? 0 : .9 * Math.exp(-Math.pow((tt - 26.56) / .05, 2));
  const mix = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)], held = [mouth[0], mouth[1] + 19], drop = [mouth[0], mouth[1] + 25];      // 胸前；看鸟时再低一点，嘴全露出来
  let h = mix(rest, [m[0] - bump, m[1]], up); h = mix(h, held, dn); h = mix(h, drop, ramp(t, p.look, p.look + .3));
  if (sip > 0) h = mix(h, KIT.personHand(p.who, {...o, k: 1}, 'r'), sip); if (low > 0) h = mix(h, drop, low);
  o.reach = h; return o;
}
const SKINS = {g0: [246, 211, 184], g1: [236, 195, 160], g2: [248, 217, 192]}, PANTS = {g0: [75, 90, 120], g1: [71, 76, 96], g2: [99, 72, 90]};
function sitter(p, t) {                                                    // 膝盖以下另外画：裤腿卷起来，光着的小腿
  g.save(); g.translate(p.x, p.y); g.scale(p.flip ? -p.s : p.s, p.s); g.save(); g.beginPath(); g.rect(-90, -140, 180, 140 + (p.who === 'g2' ? 7 : 5)); g.clip(); person(p.who, pose(p, t)); g.restore(); g.restore();
}
function shins(p, t, wy) {
  const S = {g0: .95, g1: 1.07, g2: 1}[p.who] * p.s, a = p.yaw * Math.PI / 180, sk = SKINS[p.who], pc = mix3(PANTS[p.who], [90, 74, 114], .1);
  for (const sd of (a > 0 ? [1, -1] : [-1, 1])) {
    const x = p.x + (sd * 8.6 * Math.cos(a) + 33 * Math.sin(a)) * S, sw = Math.sin(TAU * (t * 14 / T + (sd > 0 ? .3 : 0) + p.d * 3)) * 5, y0 = p.y + 1 * S, foot = wy + 62;
    const leg = () => { g.beginPath(); g.moveTo(x - 5.4 * S, y0); g.bezierCurveTo(x - 6.4 * S, y0 + 9 * S, x - 4 * S + sw, foot - 7 * S, x - 3.4 * S + sw, foot); g.lineTo(x + 3.4 * S + sw, foot); g.bezierCurveTo(x + 4 * S + sw, foot - 7 * S, x + 6.4 * S, y0 + 9 * S, x + 5.4 * S, y0); g.fill(); };
    g.save(); g.beginPath(); g.rect(x - 90, y0 - 9, 180, wy - y0 + 9); g.clip(); g.fillStyle = lin(x - 6 * S, 0, x + 6 * S, 0, [[0, css(mix3(sk, [120, 84, 110], .34))], [.45, css(sk)], [1, css(mix3(sk, WARM, .22))]]); leg(); g.restore();
    g.save(); g.beginPath(); g.rect(x - 90, wy, 180, 120); g.clip(); g.fillStyle = lin(0, wy, 0, foot + 18, [[0, css(mix3(sk, SPRING, .5), .8)], [.6, css(mix3(sk, SPRING, .7), .45)], [1, css(SPRING, 0)]]); leg();      // 进水以后很快就看不清了
    g.beginPath(); g.ellipse(x + sw + Math.sin(a) * 5 * S, foot + 2 * S, (4.6 + 4 * Math.abs(Math.sin(a))) * S, 4 * S, 0, 0, TAU); g.fill(); g.restore();
    const cy = p.y + (p.who === 'g2' ? 6.5 : 4) * S; g.fillStyle = css(mix3(pc, L.snow, .16)); g.beginPath(); g.roundRect(x - 6.9 * S, cy, 13.8 * S, 4.6 * S, 1.8 * S); g.fill();
    g.strokeStyle = css(mix3(SPRING, WHITE3, .7), .8); g.lineWidth = 2.5; g.beginPath(); g.ellipse(x + sw * .5, wy, 5.2 * S, 1.3 * S, 0, 0, Math.PI); g.stroke();
  }
}
const BY = 140;                                                            // 池沿的角往前挪了这么多，前面那位坐到泉水旁边
function bank() {                                                          // 右边拐过来的石头池沿
  poly([[874, 1252], [W, 1252], [W, 1590 + BY], [884, 1402 + BY]], lin(880, 1260, W, 1560 + BY, [[0, css([112, 104, 118])], [1, css([84, 80, 100])]]));
  poly([[884, 1402 + BY], [W, 1590 + BY], [W, 1672 + BY], [882, 1462 + BY]], lin(0, 1400 + BY, 0, 1660 + BY, [[0, css([62, 58, 76])], [1, css([38, 40, 54])]]));
  poly([[874, 1252], [884, 1402 + BY], [882, 1462 + BY], [866, 1345], [866, 1252]], css([44, 42, 56]));
  g.strokeStyle = css([188, 178, 184], .7); g.lineWidth = 3; g.beginPath(); g.moveTo(884, 1402 + BY); g.lineTo(W, 1590 + BY); g.stroke();
  g.strokeStyle = css([40, 38, 54], .6); g.lineWidth = 3; g.beginPath(); g.moveTo(980, 1496 + BY); g.lineTo(980, 1575 + BY); g.moveTo(878, 1380); g.lineTo(W, 1400); g.stroke();
}
// ---- 热气：从泉面升起，往右带，越高越淡；让开地名那一块 ----
const FOG = document.createElement('canvas'); FOG.width = W / 4; FOG.height = 240 + 100;       // 热气本来就是糊的，画在四分之一大的画布上再放大
function steam(t, front) {
  const col = [250, 250, 244];
  const keep = g, F0 = 560; g = FOG.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, FOG.width, FOG.height); g.setTransform(.25, 0, 0, .25, 0, -F0 / 4);
  for (let w = 0; w < 20; w++) {
    const by = WATER_Y + 30 + Math.pow(rnd(w, 401), 1.2) * 540; if ((by > 1500) !== front) continue;
    const near = clamp((by - WATER_Y) / 560), sc = .5 + near, bx = rnd(w, 402) * 1240 - 100;
    for (let i = 0; i < 9; i++) {
      const a = fract(t * 13 / T + i / 9 + rnd(w, 403)) * 3, x = bx + 34 * a * sc + 18 * sc * Math.sin(TAU * (a * .35 + rnd(w, 404))), y = by - (56 + 46 * near) * a * sc, r = (26 + 38 * a) * sc;
      const tag = clamp((720 - x) / 130) * clamp(1 - (Math.abs(y - 1300) - 60 - r * .5) / 60), al = (front ? .26 : .3) * Math.pow(1 - a / 3, 1.4) * clamp(a / .25) * (1 - .85 * tag);
      if (al > .004) glowAt(col, al, x, y, r * 1.6, r, 1.3);
    }
  }
  g = keep; g.drawImage(FOG, 0, F0, W, FOG.height * 4);
}
function draw(u, t) {
  drawSky(L, t);
  layer('town', 560, 1300, () => {
    g.fillStyle = css(mix3(L.dark, L.mid, .55)); mountainPath(1030, 300, 51); g.fill();
    g.fillStyle = css(mix3(L.dark, L.mid, .28)); mountainPath(1040, 170, 57); g.fill();
    ryokan(); street(); glowAt(WARM, .22, VX, 1010, 330, 120, 1.5); HOUSES.forEach(house);
  });
  strings(t); walkers(u, t);
  for (let i = 0; i < 7; i++) {                                            // 一队白鸟，人字拉开，从街上空往右
    const side = i % 2 ? 1 : -1, row = Math.ceil(i / 2), z = .21 - .008 * row; g.save(); g.translate(birdX(t) - row * 62 - (side > 0 ? 14 : 0), 726 + side * row * 23 - 26 * birdK(t) + 2 * Math.sin(TAU * (t * 15 / T + rnd(i, 361)))); g.scale(z, z); g.rotate(-.05);
    swanFly(L, Math.sin(TAU * (FLAP_HZ * t + rnd(i, 362))) * .85, 0, 0); g.restore(); }
  layer('shopBack', 660, 1300, shopBack); noren(t); layer('shopFront', 660, WATER_Y + 2, () => { shopFront(); deck(); tray(); });
  sitter(WHO[1], t); sitter(WHO[0], t);
  beginMirror(WATER_Y); endMirror(WATER_Y, t, L, {deep: SPRING, rk: [0, .3], amp: .3});
  layer('milk', 1345, H, () => { for (let i = 0; i < 9; i++) glowAt([206, 244, 222], .2, rnd(i, 131) * W, 1420 + rnd(i, 132) * 330, 220 + 160 * rnd(i, 133), 34 + 26 * rnd(i, 134), 1.3); });     // 乳白
  shins(WHO[1], t, 1382); shins(WHO[0], t, 1384); steam(t, false);
  layer('bank', 1240, H, bank); shins(WHO[2], t, 1630); sitter(WHO[2], t);
  steam(t, true); fillV(1830);
}
function fillV(y) { g.fillStyle = lin(0, y, 0, 1912, [[0, css(SPRING, 0)], [1, css(SPRING)]]); g.fillRect(0, y, W, H - y); }                          // 底边一行正好是泉水的颜色，和沉进水里那一下接上
shot(3, {light: () => L, deep: SPRING, draw});
})();
