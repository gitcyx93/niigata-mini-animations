(() => {
// ======== 第 3 场：月冈温泉。傍晚的温泉街，三个人泡脚、碰杯、抬头看白鸟飞过，再喝下去 ========
const L = LATE, VX = 372, HY = 1020, EYE = 100, F3 = 1000;           // 街道：灭点在画面中间偏左；单位厘米，眼睛离地 100
const P3 = (X, Y, Z) => { const k = F3 / Z; return [VX + X * k, HY - (Y - EYE) * k]; };
const poly = (pts, c) => { g.fillStyle = c; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fill(); };
const q3 = (pts, c) => poly(pts.map(p => P3(...p)), c);
const lin = (x0, y0, x1, y1, stops) => { const q = g.createLinearGradient(x0, y0, x1, y1); stops.forEach(([k, c]) => q.addColorStop(k, c)); return q; };
const haze = (c, Z) => mix3(c, mix3(L.mid, L.low, .3), clamp((Z - 700) / 5200) * .8);
const WOOD = [74, 50, 46], DARKW = [46, 34, 42], WARM = [255, 204, 128], SNOWW = mix3(L.snow, [255, 226, 190], .3), SNOWC = mix3(L.snow, L.shade, .42);
const WATER_Y = 1345, SPRING = [54, 166, 130];

// ---- 不动的东西只画一次，存成贴图。g 是全局的画笔，画完还回去 ----
const BK = {};
function bake(key, w, h, paint) {
  if (!BK[key]) { const keep = g, c = document.createElement('canvas'); c.width = w; c.height = h; g = c.getContext('2d'); paint(); g = keep; BK[key] = c; }
  return BK[key];
}
const layer = (key, y0, y1, paint, to = g) => to.drawImage(bake(key, W, y1 - y0, () => { g.translate(0, -y0); paint(); }), 0, y0);
// ---- 雪堆：一条连着的、高低不齐的雪。h(x) 是那一处的厚度；上面受灯光偏暖，下面背光偏蓝，压着的地方有接触影 ----
function drift(x0, x1, base, h, seed, foot = 5) {
  const p = new Path2D(), top = new Path2D(), n = Math.ceil((x1 - x0) / 6), X = i => lerp(x0, x1, i / n); let hm = 0;
  for (let x = x0; x < x1; x += 34) MAT.soft(x, base + foot, 46, 11, .5, [30, 20, 40]);
  for (let i = 0; i <= n; i++) { const x = X(i), y = base - h(x); hm = Math.max(hm, h(x)); i ? (p.lineTo(x, y), top.lineTo(x, y)) : (p.moveTo(x, y), top.moveTo(x, y)); }
  for (let i = n; i >= 0; i--) p.lineTo(X(i), base + foot * (.2 + 1.3 * vnoise(X(i) * .035, seed + 5))); p.closePath();
  g.fillStyle = lin(0, base - hm, 0, base + foot, [[0, css(mix3(SNOWW, WHITE3, .35))], [.45, css(SNOWW)], [.8, css(mix3(SNOWC, L.shade, .25))], [1, css(mix3(L.shade, L.dark, .12))]]); g.fill(p);
  g.save(); g.clip(p);
  for (let x = x0, i = 0; x < x1; x += 38 + 40 * rnd(i, seed + 1), i++) { const k = h(x); glowAt([255, 238, 214], .55, x - 10, base - k * .82, 40, k * .4, 1.2); glowAt(mix3(L.shade, L.dark, .1), .5, x + 26, base - k * .16, 34, k * .42, 1.2); }
  g.restore(); MAT.fill('snow', {a: .14, path: p}); g.strokeStyle = 'rgba(255,250,240,.75)'; g.lineWidth = 1.6; g.stroke(top);
}
function icicle(x, y, w, len) {
  g.fillStyle = lin(x - w, 0, x + w, 0, [[0, 'rgba(236,240,255,.95)'], [.4, 'rgba(150,164,206,.75)'], [.75, 'rgba(255,226,180,.85)'], [1, 'rgba(255,240,214,.6)']]);
  g.beginPath(); g.moveTo(x - w, y); g.quadraticCurveTo(x - w * .55, y + len * .45, x, y + len); g.quadraticCurveTo(x + w * .6, y + len * .4, x + w, y); g.fill();
}
// ---- 天和山、尽头的旅馆 ----
function ryokan() {
  const Z = 3300, k = F3 / Z, x0 = VX - 330 * k, x1 = VX + 380 * k, y1 = P3(0, 0, Z)[1], y0 = y1 - 700 * k, wall = haze(WOOD, Z - 900), w = x1 - x0;
  g.fillStyle = css(wall); g.beginPath(); g.rect(x0, y0, w, y1 - y0); g.fill(); MAT.fill('wood', {a: .11, s: .5, rot: Math.PI / 2});
  for (let r = 0; r < 4; r++) { const y = y0 + r * (y1 - y0) / 4;
    for (let c = 0; c < 7; c++) if (rnd(c, r + 60) > .18) { g.fillStyle = lin(0, y + 17, 0, y + 41, [[0, '#e9a860'], [.5, '#ffe0a4'], [1, '#f6c07a']]); g.fillRect(x0 + (c + .16) * w / 7, y + 17, w / 7 * .68, 24); g.fillStyle = css(wall, .8); g.fillRect(x0 + (c + .48) * w / 7, y + 17, 2, 24); }
    g.fillStyle = css(haze(DARKW, Z - 900)); g.fillRect(x0 - 7, y + 3, w + 14, 7); g.fillStyle = css(SNOWC); g.fillRect(x0 - 9, y - 2, w + 18, 6); }
  poly([[x0 - 16, y0 + 2], [x0 + 26, y0 - 34], [x1 - 26, y0 - 34], [x1 + 16, y0 + 2]], lin(0, y0 - 34, 0, y0 + 4, [[0, css(mix3(SNOWC, L.snow, .5))], [.7, css(SNOWC)], [1, css(L.shade)]])); MAT.fill('snow', {a: .09, s: .6}); poly([[x0 - 16, y0 + 2], [x1 + 16, y0 + 2], [x1 + 12, y0 + 8], [x0 - 12, y0 + 8]], css(DARKW));
}
// ---- 一栋铺面。s = -1 左边，1 右边；Z0 近，Z1 远；h 墙高 ----
const HOUSES = [[-1, 2350, 2950, 430, 5], [1, 2350, 2950, 400, 6], [-1, 1780, 2350, 370, 3], [1, 1780, 2350, 440, 4], [-1, 1280, 1780, 425, 1], [1, 1240, 1780, 370, 2], [-1, 760, 1280, 365, 7]];
function house([s, Z0, Z1, h, seed]) {
  const X = s * 420, zm = (Z0 + Z1) / 2, wall = haze(mix3(WOOD, [96, 74, 70], rnd(seed, 7) * .7), zm), dark = haze(DARKW, zm), snow = haze(SNOWC, zm), lite = haze(mix3(WARM, WHITE3, .12), zm - 500), side = Z => u => [X, u, Z];
  const wq = (a, b, y0, y1, c, dx = 0) => q3([[X - s * dx, y0, a], [X - s * dx, y1, a], [X - s * dx, y1, b], [X - s * dx, y0, b]], c), zAt = u => lerp(Z0, Z1, u);
  q3([[X, 0, Z0], [X, h, Z0], [X + s * 260, h + 120, Z0], [X + s * 500, h, Z0], [X + s * 500, 0, Z0]], css(mix3(wall, DARKW, .35)));        // 朝我们的山墙
  const kz = F3 / zm, near = clamp(1.5 - zm / 2000);
  wq(Z0, Z1, 0, h, css(wall)); MAT.fill('wood', {a: .1 + .12 * near, s: Math.max(.5, kz), rot: Math.PI / 2});
  for (let i = 1; i < 24; i++) { const z = zAt(i / 24), a = P3(X, h, z), b = P3(X, 0, z); g.fillStyle = css(dark, .5); g.fillRect(a[0], a[1], Math.max(.7, 1.6 * kz), b[1] - a[1]); }
  wq(Z0, Z1, 0, 26, css(dark, .55));                                       // 墙脚年久发暗
  const n = 4;
  for (let i = 0; i < n; i++) {                                            // 楼下：格子门窗；楼上：纸窗
    const a = zAt((i + .1) / n), b = zAt((i + .9) / n);
    { const on = rnd(i, seed) > .15 ? 1 : .5, u0 = P3(X, 205, a)[1], u1 = P3(X, 28, a)[1]; wq(a, b, 28, 205, lin(0, u0, 0, u1, [[0, css(mix3(lite, [196, 112, 62], .45), on)], [.45, css(mix3(lite, WHITE3, .2), on)], [1, css(mix3(lite, [220, 140, 80], .3), on)]])); }
    for (let j = 1; j < 7; j++) { const z = lerp(a, b, j / 7), p = P3(X, 28, z), r = P3(X, 205, z), lw = Math.max(1, 4.2 * 420 * F3 / (z * z)); g.fillStyle = css(wall, .92); g.fillRect(p[0] - lw / 2, r[1], lw, p[1] - r[1]); }
    wq(a, b, 82, 88, css(wall)); wq(a, b, 28, 50, css(dark));
    if (h > 330) { const on = rnd(i, seed + 20) > .4; wq(a, b, 268 + 6, h - 34, on ? css(lite, .85) : css(mix3(wall, L.shade, .3))); wq(lerp(a, b, .48), lerp(a, b, .53), 270, h - 34, css(wall)); }
  }
  const eave = (y, out, drop, sn) => {                                     // 屋檐：底面暗，檐口一条，上面压着雪，雪的边不齐
    const xi = X - s * out;
    q3([[X, y, Z0 - 20], [xi, y - drop, Z0 - 20], [xi, y - drop, Z1], [X, y, Z1]], css(dark));
    q3([[xi, y - drop, Z0 - 20], [xi, y - drop + 12, Z0 - 20], [xi, y - drop + 12, Z1], [xi, y - drop, Z1]], css(mix3(dark, wall, .5)));
    const top = [], bot = []; for (let i = 0; i <= 14; i++) { const z = lerp(Z0 - 20, Z1, i / 14); top.push(P3(xi + s * 6, y - drop + 12 + sn * (.8 + .35 * rnd(i, seed + y)), z)); bot.unshift(P3(xi, y - drop + 7 - 6 * rnd(i, seed + 3), z)); }
    poly([...top, ...bot], css(snow)); MAT.fill('snow', {a: .05 + .1 * near, s: Math.max(.6, kz)});
    const at = (i, k) => { const a = top[i], b = bot[14 - i]; return [lerp(b[0], a[0], k), lerp(b[1], a[1], k)]; }, band = (k0, k1, c) => { const u = [], v = []; for (let i = 0; i <= 14; i++) { u.push(at(i, k0)); v.unshift(at(i, k1)); } poly([...u, ...v], c); };
    band(0, .16, css(mix3(L.shade, L.dark, .25), .8)); band(.16, .36, css(L.shade, .5)); band(.8, 1, css(mix3(L.snow, WHITE3, .4), .55));      // 断面：底下暗、鼓出来的地方亮
    if (Z0 < 1400) for (let i = 0; i < 9; i++) if (rnd(i, seed + y) > .35) { const z = lerp(Z0, Z1, (i + rnd(i, seed + 40)) / 9), q = P3(xi, y - drop + 6, z), k = F3 / z; icicle(q[0], q[1], 2.6 * k, (14 + 26 * rnd(i, seed + 41)) * k); }
    poly([P3(xi, y - drop + 8, Z0 - 20), P3(xi + s * 6, y - drop + 12 + sn, Z0 - 20), P3(X + s * 10, y + sn * 1.2, Z0 - 20), P3(X, y, Z0 - 20)], css(mix3(snow, L.shade, .35)));
  };
  eave(h + 6, 60, 26, 30); eave(256, 100, 24, 24);
}
// ---- 灯笼：近大远小的一串 ----
function lantern(x, y, r, a = 1) {
  glowAt(WARM, .3 * a, x, y, r * 3.4, r * 3.4, 1.5);
  const p = new Path2D(); p.ellipse(x, y, r, r * 1.28, 0, 0, TAU);
  g.fillStyle = lin(0, y - r * 1.28, 0, y + r * 1.28, [[0, '#a85f34'], [.2, '#dc9750'], [.5, '#ffdf9e'], [.78, '#efae62'], [1, '#b56a3a']]); g.fill(p);
  g.save(); g.clip(p); glowAt([255, 250, 226], .95, x, y + r * .12, r * .82, r * .95, 1.1);
  for (const s of [-1, 1]) glowAt([150, 74, 40], .5, x + s * r * 1.06, y, r * .42, r * 1.3, 1.2);
  const n = r > 12 ? 11 : 7;                                               // 竹骨：一圈暗线，下面跟着一道纸鼓起来的亮边
  for (let i = 1; i < n; i++) { const v = i / n * 2 - 1, yy = y + v * r * 1.28, rx = r * Math.sqrt(1 - v * v), lw = Math.max(.6, r * .035);
    g.lineWidth = lw; g.strokeStyle = 'rgba(122,62,32,.55)'; g.beginPath(); g.ellipse(x, yy, rx, r * .1, 0, 0, Math.PI); g.stroke(); g.strokeStyle = 'rgba(255,246,214,.5)'; g.beginPath(); g.ellipse(x, yy + lw * 1.3, rx, r * .1, 0, 0, Math.PI); g.stroke(); }
  if (r > 12) MAT.fill('cloth', {a: .1, s: .8, path: p}); g.restore();
  for (const [yy, k] of [[y - r * 1.44, 1], [y + r * 1.2, 1]]) { g.fillStyle = lin(x - r * .5, 0, x + r * .5, 0, [[0, '#1f171d'], [.35, '#5e4744'], [.6, '#33262c'], [1, '#1a1319']]); g.beginPath(); g.roundRect(x - r * .5, yy, r, r * .26, r * .06); g.fill(); }
}
const SWING = {lantern: 12, noren: 9, feet: 14};                           // 全片 T 秒里来回晃几次
function strings(t) {
  for (const [X, n0] of [[-262, 0], [262, 2]]) {
    const pts = []; for (let i = 9; i >= n0; i--) { const Z = 860 * Math.pow(1.165, i), p = P3(X, 268, Z); pts.push([p[0], p[1], 21 * F3 / Z, i]); }
    g.strokeStyle = css(DARKW); g.lineWidth = 2; g.beginPath(); pts.forEach((p, i) => { const y = p[1] - p[2] * 1.5; i ? g.quadraticCurveTo((pts[i - 1][0] + p[0]) / 2, (pts[i - 1][1] - pts[i - 1][2] * 1.5 + y) / 2 + p[2] * .5, p[0], y) : g.moveTo(p[0], y); }); g.stroke();
    pts.forEach(([x, y, r, i]) => { const m = Math.ceil(r * 3.4) + 2, c = bake('lan' + i, m * 2, m * 2, () => lantern(m, m, r)); g.drawImage(c, x + r * .06 * Math.sin(TAU * (t * SWING.lantern / T + i * .13)) - m, y - m); });
  }
}
// ---- 街面：踩实的雪，中间化开的湿路映着灯 ----
function street() {
  const y0 = P3(0, 0, 3300)[1]; g.fillStyle = lin(0, y0, 0, 1260, [[0, css(mix3(SNOWC, WARM, .3))], [1, css(mix3(L.shade, L.snow, .3))]]); g.fillRect(0, y0, W, 1262 - y0);
  q3([[-150, 0, 3300], [150, 0, 3300], [190, 0, 400], [-170, 0, 400]], lin(0, y0, 0, 1240, [[0, css(mix3([120, 100, 110], WARM, .5))], [.45, css([104, 92, 116])], [1, css([78, 78, 110])]]));
  for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { const Z = 620 * Math.pow(1.2, i), p = P3(s * 280, 0, Z), k = F3 / Z; glowAt(WARM, .26, p[0], p[1], 150 * k, 26 * k, 1.5); }
  q3([[-150, 0, 3300], [150, 0, 3300], [190, 0, 400], [-170, 0, 400]], 'rgba(0,0,0,0)'); MAT.fill('stone', {a: .11, s: 1.2});
  g.save(); g.clip(); for (let i = 0; i < 7; i++) { const Z = 900 * Math.pow(1.2, i), k = F3 / Z; for (const s of [-1, 1]) { const q = P3(s * (90 + 30 * rnd(i, 83)), 0, Z); glowAt(WARM, .3, q[0], q[1] + 10 * k, 16 * k, 62 * k, 1.3); } } g.restore();      // 湿路上一道道灯影
  for (const s of [-1, 1]) {                                               // 路边铲起来的雪：从墙脚到路边连成一条，脊高低不齐
    const N = 90, zz = i => 430 * Math.pow(3300 / 430, 1 - i / N), hh = z => 34 + 44 * vnoise(z * .011, 84 + s) + 12 * vnoise(z * .04, 86 + s), inn = z => 232 + 46 * vnoise(z * .009, 88 + s);
    const ridge = [], foot = [], wallS = [], mid = [];
    for (let i = 0; i <= N; i++) { const z = zz(i), h = hh(z); wallS.push(P3(s * 418, h * .8, z)); ridge.push(P3(s * (inn(z) + 72), h, z)); mid.push(P3(s * (inn(z) + 26), h * .55, z)); foot.push(P3(s * inn(z), 0, z)); }
    for (let i = 0; i < N; i += 2) { const k = F3 / zz(i); MAT.soft(foot[i][0], foot[i][1], 40 * k, 9 * k, .3, [34, 26, 52]); }
    const strip = (a, b, c) => poly([...a, ...b.slice().reverse()], c), yT = ridge[0][1], yB = 1240;
    strip(wallS, ridge, lin(0, yT, 0, yB, [[0, css(mix3(SNOWC, WARM, .35))], [1, css(mix3(SNOWW, WARM, .14))]])); MAT.fill('snow', {a: .13});
    strip(ridge, mid, lin(0, yT, 0, yB, [[0, css(SNOWC)], [1, css(mix3(L.snow, WHITE3, .2))]])); MAT.fill('snow', {a: .14});
    strip(mid, foot, lin(0, yT, 0, yB, [[0, css(mix3(L.shade, SNOWC, .4))], [1, css(mix3(L.shade, L.snow, .22))]])); MAT.fill('snow', {a: .14});
    for (let i = 0; i < N; i += 3) { const k = F3 / zz(i), a = mid[i]; glowAt(mix3(L.snow, L.shade, .5), .5, a[0], a[1], 46 * k, 15 * k, 1.2); if (rnd(i, 89) > .5) glowAt([255, 232, 200], .5, ridge[i][0], ridge[i][1] + 5 * k, 40 * k, 9 * k, 1.2); }
  }
}
function kasa(x, y, R, col, tilt) {                                        // 撑着的和伞
  g.save(); g.translate(x, y); g.rotate(tilt); g.scale(R / 130, R / 130);
  g.strokeStyle = '#33262c'; g.lineWidth = 5; g.beginPath(); g.moveTo(0, -30); g.lineTo(0, 150); g.stroke();
  const dome = () => { g.beginPath(); g.moveTo(-130, 0); g.quadraticCurveTo(-96, -76, 0, -88); g.quadraticCurveTo(96, -76, 130, 0); g.quadraticCurveTo(0, 22, -130, 0); };
  g.fillStyle = lin(0, -88, 0, 16, [[0, css(mix3(col, L.shade, .3))], [1, css(mix3(col, WARM, .25))]]); dome(); g.fill(); g.save(); dome(); g.clip(); g.strokeStyle = 'rgba(60,30,36,.35)'; g.lineWidth = 2;
  for (let i = -8; i <= 8; i++) { g.beginPath(); g.moveTo(0, -88); g.quadraticCurveTo(i * 10, -46, i * 17, 20); g.stroke(); }
  g.fillStyle = css(SNOWC, .8); g.beginPath(); g.ellipse(-8, -86, 58, 15, 0, 0, TAU); g.fill(); g.restore(); g.restore();
}
const WALK = [{id: 'b', X: 95, Z: 1980, v: 40, view: 'b', seed: 5, col: [214, 92, 76], sp: 40}, {id: 'a', X: -95, Z: 1240, v: -34, view: 'f', seed: 11, col: [236, 196, 120], sp: 34}], STEP = 70, WALK0 = 24;      // v 每秒走远多少厘米；每走 STEP 厘米落一只脚，从 WALK0 秒算起
function walkers(u, t) {
  const one = (X, Z, view, seed, col, sp) => { const k = F3 / Z, [x, y] = P3(X, 0, Z); g.save(); g.translate(x, y); g.scale(k, k); person('extra', {seed, pose: 'walk', view, ph: (sp * (t - WALK0)) / STEP * Math.PI, item: '', hat: false, tone: ['#6a5f86', .3]}); g.restore(); if (col) kasa(x + 14 * k, y - 172 * k, 66 * k, col, view === 'f' ? .06 : -.05); };
  for (const w of WALK) one(w.X, w.Z + w.v * u, w.view, w.seed, w.col, w.sp);
}
// ---- 清酒试饮的小店：板墙、暖帘、杉玉、灯笼。不写店名 ----
const x0 = 742, ye = 764, yb = 1262, wall = [92, 64, 54];
function shopBack() {
  poly([[x0, ye], [x0 - 44, ye + 34], [x0 - 44, 1140], [x0, 1180]], css(DARKW)); MAT.fill('wood', {a: .17, rot: Math.PI / 2});      // 朝街的侧墙
  for (let i = 0, x = x0; x < W; i++, x += 25) {                           // 一块块竖板：深浅不一，左边受光、右边压着缝
    const c = mix3(mix3(wall, DARKW, .1 + .4 * rnd(i, 141)), WARM, .16 * clamp((x - x0) / 260)); g.fillStyle = lin(x, 0, x + 25, 0, [[0, css(mix3(c, WARM, .22))], [.14, css(c)], [.85, css(mix3(c, DARKW, .2))], [1, css([26, 18, 26])]]);
    g.beginPath(); g.rect(x, ye, 25, yb - ye); g.fill(); MAT.fill('wood', {a: .25, s: .8, rot: Math.PI / 2, x: x + 40 * rnd(i, 142), y: 256 * rnd(i, 143)});
    for (const y of [ye + 190, ye + 400]) { g.fillStyle = 'rgba(20,14,20,.7)'; g.beginPath(); g.arc(x + 12, y, 1.7, 0, TAU); g.fill(); }
  }
  g.fillStyle = lin(0, ye, 0, yb, [[0, 'rgba(22,14,28,.62)'], [.16, 'rgba(22,14,28,.1)'], [.7, 'rgba(22,14,28,0)'], [1, 'rgba(22,14,28,.6)']]); g.fillRect(x0, ye, W - x0, yb - ye);      // 檐下和墙脚暗
  glowAt(WARM, .42, 1000, ye + 120, 200, 260, 1.4);
  g.fillStyle = css(DARKW); g.beginPath(); g.rect(964, ye + 26, W - 964, yb - ye); g.fill(); MAT.fill('wood', {a: .23, s: .8, rot: Math.PI / 2}); g.fillStyle = 'rgba(214,150,96,.55)'; g.fillRect(964, ye + 34, 1.6, yb - ye);
  g.fillStyle = lin(0, ye + 30, 0, yb, [[0, '#ffe6b0'], [.45, '#fbc67c'], [1, '#d98a4c']]); g.fillRect(978, ye + 36, W - 978, yb - ye); glowAt([255, 246, 214], .8, 1050, ye + 150, 90, 130, 1.3);     // 门里的灯
  g.fillStyle = 'rgba(120,64,36,.5)'; g.fillRect(978, ye + 330, W - 978, 5); g.fillStyle = lin(978, 0, 1000, 0, [[0, 'rgba(90,44,28,.5)'], [1, 'rgba(90,44,28,0)']]); g.fillRect(978, ye + 36, 22, yb - ye);
  g.fillStyle = css(DARKW); g.fillRect(978, ye + 168, W - 978, 6); g.fillStyle = 'rgba(255,214,150,.6)'; g.fillRect(978, ye + 168, W - 978, 1.4);
  for (let i = 0; i < 5; i++) { const x = 986 + i * 24, c = [[138, 90, 60], [77, 106, 88], [236, 222, 200], [107, 74, 82], [77, 106, 88]][i];   // 架上的酒瓶
    g.fillStyle = lin(x, 0, x + 15, 0, [[0, css(mix3(c, DARKW, .45))], [.35, css(c)], [.7, css(mix3(c, WARM, .4))], [1, css(mix3(c, DARKW, .3))]]); g.beginPath(); g.roundRect(x, ye + 128, 15, 40, [5, 5, 1, 1]); g.fill(); g.fillRect(x + 4.5, ye + 112, 6, 18); g.fillStyle = 'rgba(255,248,226,.8)'; g.fillRect(x + 3, ye + 134, 1.5, 24); g.fillStyle = 'rgba(248,238,214,.85)'; g.fillRect(x + 2, ye + 144, 11, 13); }
  g.fillStyle = css(DARKW); g.beginPath(); g.rect(764, ye + 50, 112, 122); g.fill(); MAT.fill('wood', {a: .20, s: .7}); g.fillStyle = 'rgba(206,150,104,.6)'; g.fillRect(764, ye + 50, 112, 1.6);      // 格子窗
  g.fillStyle = lin(0, ye + 58, 0, ye + 164, [[0, '#d2925a'], [.5, '#ffe0a6'], [1, '#e9ae6c']]); g.fillRect(772, ye + 58, 96, 106);
  for (let i = 1; i < 8; i++) { const x = 772 + i * 12 - 2; g.fillStyle = 'rgba(120,66,40,.35)'; g.fillRect(x + 4, ye + 58, 2.5, 106); g.fillStyle = css(mix3(wall, DARKW, .25)); g.fillRect(x, ye + 58, 4, 106); g.fillStyle = 'rgba(236,176,120,.55)'; g.fillRect(x, ye + 58, 1, 106); }
  g.fillStyle = css(DARKW, .5); g.fillRect(772, ye + 58, 96, 5); g.fillStyle = css(mix3(wall, WARM, .15)); g.fillRect(758, ye + 170, 124, 8); drift(760, 880, ye + 171, x => 9 * Math.sin(Math.PI * clamp((x - 758) / 124)) ** .5 * (.7 + .5 * vnoise(x * .05, 144)), 145, 1);
}
function noren(t) {
  for (let i = 0; i < 4; i++) { const x = 976 + i * 39, sw = 5 * Math.sin(TAU * (t * SWING.noren / T + i * .12)), y = ye + 40, c = mix3([40, 56, 106], WARM, .05 + .04 * (i % 2)), d = css(mix3(c, [14, 16, 44], .5)), m = css(mix3(c, [150, 150, 190], .22));       // 暖帘：三道垂褶，跟着下摆晃
    g.fillStyle = lin(x + sw * .5, 0, x + 38 + sw * .5, 0, [[0, d], [.16, m], [.34, css(c)], [.46, d], [.62, m], [.8, css(c)], [1, d]]); g.beginPath(); g.moveTo(x, y); g.lineTo(x + 38, y); g.quadraticCurveTo(x + 38, y + 40, x + 37 + sw, y + 72); g.quadraticCurveTo(x + 28 + sw, y + 76, x + 19 + sw, y + 72); g.quadraticCurveTo(x + 10 + sw, y + 68, x + 1 + sw, y + 72); g.quadraticCurveTo(x, y + 40, x, y); g.fill();
    MAT.fill('cloth', {a: .34, x: x + sw * .5, y}); g.strokeStyle = 'rgba(190,196,226,.35)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x + 2 + sw, y + 67); g.quadraticCurveTo(x + 10 + sw, y + 63, x + 19 + sw, y + 67); g.quadraticCurveTo(x + 28 + sw, y + 71, x + 36 + sw, y + 67); g.stroke(); }
}
function shopFront() {
  g.fillStyle = lin(0, ye + 33, 0, ye + 42, [[0, '#ecc88e'], [.4, '#b98c5c'], [1, '#5f4030']]); g.fillRect(960, ye + 34, W - 960, 8);      // 挂暖帘的竹竿
  for (const x of [992, 1034, 1070]) { g.fillStyle = 'rgba(70,44,30,.7)'; g.fillRect(x, ye + 34, 2, 8); }
  poly([[x0 - 62, ye + 22], [x0 - 10, ye - 28], [W, ye - 28], [W, ye + 14], [x0 - 40, ye + 28]], css(DARKW)); MAT.fill('wood', {a: .25});               // 檐
  g.fillStyle = 'rgba(214,150,100,.5)'; g.beginPath(); g.moveTo(x0 - 40, ye + 28); g.lineTo(W, ye + 14); g.lineTo(W, ye + 12); g.lineTo(x0 - 40, ye + 26); g.fill();
  const p = new Path2D(), lip = []; p.moveTo(x0 - 66, ye + 12); p.bezierCurveTo(x0 - 70, ye - 10, x0 - 40, ye - 34, x0 - 14, ye - 50); p.bezierCurveTo(x0 + 16, ye - 80, x0 + 60, ye - 78, x0 + 110, ye - 76); p.bezierCurveTo(x0 + 190, ye - 70, x0 + 260, ye - 88, W, ye - 82);
  for (let x = W; x >= x0 - 64; x -= 6) { const y = ye - 4 + 15 * vnoise(x * .021, 91) + 5 * vnoise(x * .07, 92) + (x < x0 ? 6 * (x0 - x) / 64 : 0); lip.push([x, y]); p.lineTo(x, y); } p.closePath();
  for (let i = 0; i < 12; i++) { const x = x0 - 36 + i * 31 + 16 * rnd(i, 93), q = lip.find(e => e[0] <= x); if (rnd(i, 94) > .22 && q) icicle(x, q[1] - 3, 2.6 + 1.6 * rnd(i, 95), 12 + 24 * rnd(i, 96)); }                  // 短冰柱
  g.fillStyle = lin(0, ye - 84, 0, ye + 16, [[0, css(mix3(L.snow, WHITE3, .55))], [.42, css(mix3(L.snow, WHITE3, .12))], [.72, css(SNOWC)], [.9, css(mix3(L.shade, L.snow, .18))], [1, css(mix3(L.shade, L.dark, .2))]]); g.fill(p);
  g.save(); g.clip(p);
  for (let i = 0; i < 9; i++) { const x = x0 - 30 + i * 46 + 20 * rnd(i, 97); glowAt(WHITE3, .5, x - 12, ye - 58 + 10 * rnd(i, 98), 60, 17, 1.2); glowAt(L.shade, .4, x + 16, ye - 26 + 8 * rnd(i, 99), 54, 14, 1.2); }
  g.lineCap = 'round'; g.lineWidth = 9; g.strokeStyle = css(mix3(L.shade, L.dark, .3), .45); g.beginPath(); lip.forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q)); g.stroke();
  g.lineWidth = 3; g.strokeStyle = css(mix3(L.snow, WARM, .35), .7); g.beginPath(); lip.forEach((q, i) => i ? g.lineTo(q[0], q[1] - 11) : g.moveTo(q[0], q[1] - 11)); g.stroke(); glowAt(WARM, .5, 1030, ye + 12, 130, 34, 1.2); g.restore(); MAT.fill('snow', {a: .14, path: p});
  g.lineCap = 'butt'; g.strokeStyle = css(DARKW); g.lineWidth = 3; g.beginPath(); g.moveTo(918, ye + 6); g.lineTo(918, ye + 30); g.moveTo(1030, ye + 6); g.lineTo(1030, ye + 24); g.stroke();
  const cx = 918, cy = ye + 68, r = 40;                                                                                   // 杉玉：一根根杉针，从里往外一层压一层
  MAT.soft(cx - 14, cy + 14, 58, 56, .55, [16, 10, 18]); g.fillStyle = '#2c2a1e'; g.beginPath(); g.arc(cx, cy, r - 1, 0, TAU); g.fill(); g.lineCap = 'round';
  for (let i = 0; i < 1500; i++) { const a = rnd(i, 95) * TAU, d = Math.sqrt(1 - i / 1500) * r * (.94 + .1 * rnd(i, 100)), nx = Math.cos(a) * d / r, ny = Math.sin(a) * d / r, x = cx + nx * r, y = cy + ny * r, a2 = a + .9 * (rnd(i, 96) - .5), l = 3 + 6 * Math.hypot(nx, ny);
    const li = clamp(.42 - .42 * ny - .12 * nx + .42 * (rnd(i, 97) - .5)), rim = clamp(nx * 1.2 - .2) * .55; g.strokeStyle = css(mix3(mix3([38, 38, 24], [142, 148, 84], li), [226, 164, 88], rim)); g.lineWidth = .8 + .7 * rnd(i, 98); g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a2) * l, y + Math.sin(a2) * l + 1); g.stroke(); }
  g.lineCap = 'butt'; drift(cx - 25, cx + 25, cy - r + 9, x => 13 * Math.sqrt(clamp(1 - ((x - cx) / 25) ** 2)), 101, 3);
  lantern(1030, ye + 64, 29);
}
// ---- 足汤的池沿 ----
function deck() {
  const p = (y0, y1, c) => { g.fillStyle = c; g.beginPath(); g.rect(0, y0, W, y1 - y0); g.fill(); };
  [[1210, 1222, [122, 88, 74]], [1222, 1235, [142, 102, 80]], [1235, 1250, [164, 118, 88]]].forEach(([a, b, c], i) => {                  // 坐的木板：三条，近的宽
    p(a, b, lin(0, a, 0, b, [[0, css(mix3(c, WARM, .22))], [.25, css(c)], [.85, css(mix3(c, DARKW, .16))], [1, css([34, 22, 28])]])); MAT.fill('wood', {a: .25, s: 1, x: 90 * i, y: a + 50 * i}); });
  for (const x of [206, 640, 1010]) { g.fillStyle = 'rgba(30,18,26,.6)'; g.fillRect(x, 1210, 1.6, 40); }
  glowAt(WARM, .3, 1040, 1226, 170, 34, 1.3); glowAt(WARM, .16, 180, 1220, 260, 30, 1.3);
  drift(-10, W + 10, 1212, x => (15 + 26 * vnoise(x * .0125, 121) + 9 * vnoise(x * .045, 122)) * (1 - .82 * clamp((x - 930) / 40)) * (1 - .55 * Math.exp(-(((x - 424) / 90) ** 2))), 123, 7);      // 板后沿那一条雪，店门口和放酒的地方扫低了
  p(1250, WATER_Y + 2, lin(0, 1250, 0, WATER_Y, [[0, css([70, 48, 46])], [.12, css([54, 38, 42])], [.7, css([38, 30, 38])], [1, css([20, 20, 28])]])); MAT.fill('wood', {a: .15, s: 1.3, y: 30});      // 朝水的暗面：地名压在这里，要暗
  for (const x of [150, 372, 594, 816, 1038]) { g.fillStyle = 'rgba(14,10,18,.75)'; g.fillRect(x, 1252, 2.4, 94); g.fillStyle = 'rgba(190,136,104,.2)'; g.fillRect(x + 2.4, 1254, 1.4, 84); for (const y of [1274, 1320]) for (const d of [-12, 14]) { g.fillStyle = 'rgba(12,8,16,.8)'; g.beginPath(); g.arc(x + d, y, 2, 0, TAU); g.fill(); } }
  g.fillStyle = 'rgba(14,10,18,.6)'; g.fillRect(0, 1299, W, 2.4); g.fillStyle = 'rgba(190,136,104,.14)'; g.fillRect(0, 1301.4, W, 1.2);
  g.fillStyle = lin(0, 1246, 0, 1254, [[0, 'rgba(240,186,132,0)'], [.45, 'rgba(240,186,132,.75)'], [1, 'rgba(240,186,132,0)']]); g.fillRect(0, 1246, W, 8);           // 磨圆的板边
  const wet = new Path2D(); wet.moveTo(0, WATER_Y + 2); for (let x = 0; x <= W; x += 12) wet.lineTo(x, 1330 - 5 * vnoise(x * .03, 126)); wet.lineTo(W, WATER_Y + 2); g.fillStyle = 'rgba(10,18,26,.6)'; g.fill(wet);                       // 湿的一截，贴水一道反光
  for (let x = -20, i = 0; x < W; i++) { const l = 40 + 110 * rnd(i, 127); g.fillStyle = lin(x, 0, x + l, 0, [[0, 'rgba(158,232,204,0)'], [.5, `rgba(158,232,204,${.3 + .35 * rnd(i, 128)})`], [1, 'rgba(158,232,204,0)']]); g.fillRect(x, 1340 + rnd(i, 129), l, 1.8); x += l * .8 + 20 * rnd(i, 130); }
}
function tray() {                                                          // 漆盘和酒壶
  MAT.soft(428, 1236, 104, 14, .6, [24, 12, 20]); g.fillStyle = lin(340, 0, 508, 0, [[0, '#3a1218'], [.3, '#8a3431'], [.55, '#4c181e'], [1, '#2c0e16']]); g.beginPath(); g.ellipse(424, 1227, 84, 13, 0, 0, TAU); g.fill();
  const p = new Path2D(); p.ellipse(424, 1222, 79, 10, 0, 0, TAU); g.fillStyle = lin(0, 1212, 0, 1232, [[0, '#5a1c22'], [1, '#93392f']]); g.fill(p);
  g.save(); g.clip(p); for (const [x, w] of [[396, 17], [446, 15]]) glowAt([246, 226, 214], .5, x, 1229, w, 7, 1.2); glowAt(WARM, .55, 484, 1220, 30, 5, 1.2); glowAt([190, 180, 220], .4, 362, 1219, 22, 4, 1.2); g.restore();      // 漆面映着壶和灯
  g.strokeStyle = 'rgba(255,196,160,.65)'; g.lineWidth = 1.2; g.beginPath(); g.ellipse(424, 1222, 79, 10, 0, .15, Math.PI - .5); g.stroke();
  const pot = (x, y, s, c) => { MAT.soft(x + 3, y + 1, 25, 6, .75, [30, 8, 14]); g.save(); g.translate(x, y); g.scale(s, s);
    const b = new Path2D(); b.moveTo(-8, -74); b.quadraticCurveTo(-5, -54, -17, -42); b.quadraticCurveTo(-24, -20, -16, -1); b.quadraticCurveTo(0, 3, 16, -1); b.quadraticCurveTo(24, -20, 17, -42); b.quadraticCurveTo(5, -54, 8, -74); b.closePath();
    g.fillStyle = lin(-21, 0, 21, 0, [[0, '#8d93b0'], [.2, '#c9cddc'], [.5, c], [.78, '#fff2dc'], [.93, '#e9c39a'], [1, '#c99e80']]); g.fill(b); g.save(); g.clip(b);
    glowAt([96, 96, 136], .5, 0, 2, 26, 12, 1.2); g.strokeStyle = 'rgba(74,96,150,.9)'; g.lineWidth = 3.4; g.beginPath(); g.ellipse(0, -27, 22, 4, 0, 0, Math.PI); g.stroke(); g.lineWidth = 1; g.beginPath(); g.ellipse(0, -21, 22, 4, 0, 0, Math.PI); g.stroke();
    g.fillStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.ellipse(-8.5, -31, 2, 8, .16, 0, TAU); g.fill(); g.beginPath(); g.ellipse(-3.4, -61, 1, 6, -.05, 0, TAU); g.fill(); glowAt([255, 224, 170], .8, 13, -22, 5, 15, 1.1); g.restore();
    g.fillStyle = '#f6f3ee'; g.beginPath(); g.ellipse(0, -74, 8.4, 2.4, 0, 0, TAU); g.fill(); g.fillStyle = '#4a4458'; g.beginPath(); g.ellipse(0, -73.8, 6.2, 1.5, 0, 0, TAU); g.fill(); g.restore(); };
  pot(396, 1224, 1.05, '#fbf8f0'); pot(446, 1227, .95, '#f4f4f2');
}

// ---- 三个人 ----
// 0–1.6 秒说话，26.55 左边两位碰杯、前面那位隔着一点举杯，27.9 端到胸前。
// 28.2 起先后看见鸟：杯子降下去，转头仰起，28.8–29.4 三人一起停住；29.75 喝到嘴里，30.1 放低，笑到镜头抬走
const BIRD = {n: 7, t0: 27.6, rate: .312, x0: -260, span: W + 520 + 112};
const birdK = t => (t - BIRD.t0) * BIRD.rate, birdX = t => BIRD.x0 + BIRD.span * birdK(t);
const birdLag = i => Math.ceil(i / 2) * 62 + (i % 2 ? 14 : 0), birdAt = (i, x) => BIRD.t0 + (x + birdLag(i) - BIRD.x0) / BIRD.span / BIRD.rate;      // 第 i 只落后领头多少像素；它飞到横坐标 x 是哪一秒
// 三个人的动作时刻，全片秒数；每个人再晚 d 秒，看见鸟的时刻各自是 look
const ACT = {up: [25.75, 26.5], clink: 26.56, down: [26.95, 27.9], turn: .32, drop: .3, sip: [29.4, 29.72], back: 29.66, low: [30.04, 30.4]};
const WHO = [
  {who: 'g0', x: 606, y: 1232, s: 4.15, yaw: 24, flip: 1, look: 28.36, d: .04, at: -42, meet: [702, 1086]},
  {who: 'g1', x: 818, y: 1230, s: 4.1, yaw: -14, flip: 0, look: 28.2, d: 0, at: -58, meet: [728, 1078]},
  {who: 'g2', x: 958, y: 1476, s: 4.5, yaw: -48, flip: 0, look: 28.5, d: .08, at: -72, meet: [842, 1216]},
];
const CUPB = new Path2D('M-5.2 -8.4 Q-4.8 -.6 -2.8 .6 L2.8 .6 Q4.8 -.6 5.2 -8.4 Z');
function choko() {                                                         // 白瓷小酒杯：釉的高光，杯口一圈蓝，里面是酒
  g.fillStyle = lin(-5, 0, 5, 0, [[0, '#a4a9c4'], [.22, '#dfe1ea'], [.5, '#fffdf6'], [.8, '#ffeacb'], [1, '#dcb48e']]); g.fill(CUPB);
  g.fillStyle = lin(0, -3, 0, .8, [[0, 'rgba(110,104,146,0)'], [1, 'rgba(110,104,146,.45)']]); g.fill(CUPB);
  g.strokeStyle = '#4a68a4'; g.lineWidth = .9; g.beginPath(); g.ellipse(0, -6.4, 4.8, 1.2, 0, 0, Math.PI); g.stroke();
  g.fillStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.ellipse(-2.7, -3.4, .5, 1.7, -.12, 0, TAU); g.fill();
  g.fillStyle = '#fbfaf6'; g.beginPath(); g.ellipse(0, -8.4, 5.2, 1.5, 0, 0, TAU); g.fill();
  g.fillStyle = '#b9b2bc'; g.beginPath(); g.ellipse(0, -8.3, 4.5, 1.1, 0, 0, TAU); g.fill(); g.fillStyle = '#ecdcb0'; g.beginPath(); g.ellipse(0, -8.05, 4.1, .82, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,250,.95)'; g.beginPath(); g.ellipse(-1.5, -8.2, 1.3, .26, 0, 0, TAU); g.fill();
}
function pose(p, t) {
  const tt = t - p.d, up = ramp(tt, ...ACT.up), dn = ramp(tt, ...ACT.down), look = ramp(t, p.look, p.look + ACT.turn) * (1 - ramp(tt, ACT.sip[0], ACT.back));
  const sip = ramp(tt, ...ACT.sip), low = ramp(tt, ...ACT.low), sg = p.flip ? -1 : 1;
  const o = {sit: 'chair', yaw: p.yaw * sg, t, shadow: 0, tone: ['#5a4a72', .1], hold: choko, one: 1, pose: 'sip', k: lerp(.12, 1, sip * (1 - low))};
  o.headYaw = lerp(p.yaw + (p.who === 'g1' ? 20 * Math.sin(ramp(t, 24.6, 25.4) * Math.PI) : 0), p.at, look) * sg;
  o.headPitch = 1 + 32 * look + 13 * sip * (1 - low);
  o.face = tt > ACT.low[0] ? 'laugh' : tt > 29.5 ? 'calm' : look > .4 ? 'wow' : 'smile'; if (tt > 26.1 && tt < 29.4) o.blink = 0; if (tt > 29.6 && tt < 30.04) o.blink = 1;
  const flat = {...o, headPitch: 1, headYaw: p.yaw * sg, k: .12}, rest = KIT.personHand(p.who, flat, 'r'), mouth = KIT.personHand(p.who, flat, 'mouth');
  const m = [(p.meet[0] - p.x) / p.s * sg, (p.meet[1] - p.y) / p.s], bump = p.who === 'g2' ? 0 : .9 * Math.exp(-Math.pow((tt - ACT.clink) / .05, 2));
  const mix = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)], held = [mouth[0], mouth[1] + 19], drop = [mouth[0], mouth[1] + 25];      // 胸前；看鸟时再低一点，嘴全露出来
  let h = mix(rest, [m[0] - bump, m[1]], up); h = mix(h, held, dn); h = mix(h, drop, ramp(t, p.look, p.look + ACT.drop));
  if (sip > 0) h = mix(h, KIT.personHand(p.who, {...o, k: 1}, 'r'), sip); if (low > 0) h = mix(h, drop, low);
  o.reach = h; return o;
}
const SKINS = {g0: [246, 211, 184], g1: [236, 195, 160], g2: [248, 217, 192]}, PANTS = {g0: [75, 90, 120], g1: [71, 76, 96], g2: [99, 72, 90]};
function sitter(p, t) {                                                    // 膝盖以下另外画：裤腿卷起来，光着的小腿
  g.save(); g.translate(p.x, p.y); g.scale(p.flip ? -p.s : p.s, p.s); g.save(); g.beginPath(); g.rect(-90, -140, 180, 140 + (p.who === 'g2' ? 7 : 5)); g.clip(); person(p.who, pose(p, t)); g.restore(); g.restore();
}
const BY = 140;                                                            // 池沿的角往前挪了这么多，前面那位坐到泉水旁边
const EDGE = x => 1402 + BY + (x - 884) * 188 / 196;                       // 池沿内边在画面上的那条斜线
function rock(q, i, wet) {                                                 // 一块石头：四个角收圆；上左受光，下右背光，麻点，湿的更深、有反光
  const p = new Path2D(), c = mix3([92, 88, 106], [128, 118, 126], rnd(i, 151)), n = q.length, m = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)], ys = q.map(e => e[1]), y0 = Math.min(...ys), y1 = Math.max(...ys), cx = q.reduce((a, e) => a + e[0], 0) / n, cy = q.reduce((a, e) => a + e[1], 0) / n;
  q.forEach((e, j) => { const a = m(e, q[(j + n - 1) % n], .24), b = m(e, q[(j + 1) % n], .24); j ? p.lineTo(...a) : p.moveTo(...a); p.quadraticCurveTo(e[0], e[1], b[0], b[1]); }); p.closePath();
  const base = wet ? mix3(c, [22, 34, 44], .62) : c; g.fillStyle = lin(cx - 30, y0, cx + 20, y1, [[0, css(mix3(base, L.snow, wet ? .16 : .3))], [.4, css(base)], [1, css(mix3(base, [24, 22, 36], .55))]]); g.fill(p); MAT.fill('stone', {a: .24, x: 37 * i, y: 53 * i, path: p});
  g.save(); g.clip(p); glowAt(wet ? [150, 224, 200] : [236, 222, 226], wet ? .4 : .28, cx - 12, y0 + 7, 44, 9, 1.2); g.lineWidth = 4; g.strokeStyle = 'rgba(18,16,30,.45)'; g.translate(-1.5, -2); g.stroke(p); g.restore();
}
function bank() {                                                          // 右边拐过来的石头池沿，一块块砌的
  poly([[874, 1252], [W, 1252], [W, EDGE(W)], [W, EDGE(W) + 82], [882, 1602], [866, 1345], [866, 1252]], css([26, 24, 36]));
  g.save(); g.beginPath(); g.moveTo(872, 1252); g.lineTo(W, 1252); g.lineTo(W, EDGE(W)); g.lineTo(884, EDGE(884)); g.closePath(); g.clip();
  const ex = y => y < EDGE(884) ? 874 + 10 * (y - 1252) / (EDGE(884) - 1252) : 884 + (y - EDGE(884)) * 196 / 188, ys = [1248, 1284, 1326, 1376, 1436, 1506, 1590, 1690, 1810]; let i = 0;      // 横缝平行于坐板、越近越宽；竖缝顺着池沿
  for (let v = 0; v < 8; v++) { const A = ys[v] + 1, B = ys[v + 1] - 2, w = 74 + 13 * v; let u = v % 2 ? -.45 : 0; for (let c = 0; c < 4; c++) { const d = .8 + .45 * rnd(v * 4 + c, 153), l = y => ex(y) + Math.max(0, u) * w + 1, m = y => ex(y) + (u + d) * w - 2, f = y => (y - 1400) * .02 * c; rock([[l(A), A], [m(A) + f(A), A + 2 * rnd(i, 154)], [m(B) + f(B), B], [l(B), B - 2 * rnd(i, 155)]], ++i, false); u += d; } }
  g.restore(); g.save(); poly([[884, EDGE(884)], [W, EDGE(W)], [W, EDGE(W) + 82], [882, 1602]], css([18, 18, 28])); g.clip();
  for (let u = -1; u < 4; u++) { const x = 884 + (u + .3) * 74, X2 = x + 72, d = 2; rock([[x, EDGE(x) + d], [X2, EDGE(X2) + d], [X2, EDGE(X2) + 74], [x, EDGE(x) + 70]], ++i, true); }
  g.restore(); g.save(); poly([[874, 1252], [884, EDGE(884)], [882, 1602], [866, 1345], [866, 1252]], css([34, 32, 46])); MAT.fill('stone', {a: .4}); g.restore();
  g.lineCap = 'round'; for (let x = 886, k = 0; x < W; k++) { const l = 18 + 30 * rnd(k, 155); g.strokeStyle = `rgba(226,218,226,${.3 + .5 * rnd(k, 156)})`; g.lineWidth = 2; g.beginPath(); g.moveTo(x, EDGE(x)); g.lineTo(x + l, EDGE(x + l)); g.stroke(); g.strokeStyle = `rgba(150,232,204,${.25 + .4 * rnd(k, 157)})`; g.lineWidth = 1.8; const e = z => EDGE(z) + 60 + (z - 884) * .112; g.beginPath(); g.moveTo(x, e(x) - 2); g.lineTo(x + l, e(x + l) - 2); g.stroke(); x += l + 10 + 18 * rnd(k, 158); }
  g.lineCap = 'butt'; MAT.soft(990, 1480, 130, 40, .55, [20, 16, 30]);            // 人坐着压出来的影子
  drift(1010, W + 10, 1296, x => 34 * clamp((x - 1008) / 46) ** .6 * (.8 + .4 * vnoise(x * .04, 159)), 160, 8);
}
// ---- 池水：整片用笔画，不走 water.js 的着色器 ----
// 为什么：人物是干净的平涂，水也要是画出来的。只有五样东西：一片往深处沉的绿；翻下来、边缘弯着的倒影；几对舒展的亮纹暗纹；腿入水处的水边和推出去的弧；进水后折过去的腿脚。
// 每样都只由 t 算出，周期都是整数圈 / T。
const JADE = [150, 220, 184], INK = [8, 58, 52];
const sinT = (n, ph) => Math.sin(TAU * (n * wrap(PT, T) / T + ph)); let PT = 0;                // PT：这一帧的全片时间
// 一笔：两头尖、中间粗，粗细不匀。pts 是中线；横着的地方粗，竖着的地方细，像贴在水面上
function stroke(pts, w, col, seed = 0, bite = .5) {
  const n = pts.length - 1, up = [], dn = [];
  for (let i = 0; i <= n; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, s = i / n;
    const h = w * Math.sin(Math.PI * s ** (.7 + .6 * rnd(seed, 501))) ** .8 * (1 - bite * vnoise(s * 3.2, seed + 502)); up.push([pts[i][0] + nx * h * .45, pts[i][1] + ny * h * .5]); dn.push([pts[i][0] - nx * h * .45, pts[i][1] - ny * h * .5]); }
  poly(up.concat(dn.reverse()), col);
}
// 小腿在画面上某一行的中心和半宽：和原来的腿同一条曲线
function legOf(p, sd, t, wy) {
  const S = {g0: .95, g1: 1.07, g2: 1}[p.who] * p.s, a = p.yaw * Math.PI / 180, x = p.x + (sd * 8.6 * Math.cos(a) + 33 * Math.sin(a)) * S, ph = SWING.feet / T, k = (sd > 0 ? .3 : 0) + p.d * 3, sw = Math.sin(TAU * (t * ph + k)) * 5, y0 = p.y + S, foot = wy + 62;
  const bz = (u, A, B, C, D) => (1 - u) ** 3 * A + 3 * u * (1 - u) ** 2 * B + 3 * u * u * (1 - u) * C + u ** 3 * D;
  const at = y => { let lo = 0, hi = 1; for (let i = 0; i < 14; i++) { const m = (lo + hi) / 2; bz(m, y0, y0 + 9 * S, foot - 7 * S, foot) < y ? lo = m : hi = m; } return [x + sw * bz(lo, 0, 0, 1, 1), bz(lo, 5.4, 6.4, 4, 3.4) * S]; };
  const [cx, hw] = at(wy); return {p, sd, S, a, x, sw, y0, foot, wy, at, cx, hw, rx: hw + 3, ry: (hw + 3) * (wy > 1500 ? .36 : .28), phase: ph * t + k, id: WHO.indexOf(p) * 2 + (sd > 0 ? 1 : 0)};
}
const LEGWY = {g0: 1384, g1: 1382, g2: 1630};
const legsOf = (p, t) => (p.yaw > 0 ? [1, -1] : [-1, 1]).map(sd => legOf(p, sd, t, LEGWY[p.who]));
// 贴着皮肤的水边：前半圈的高低，跟着腿晃一点点起伏
const lipY = (e, th) => e.wy + e.ry * Math.sin(th) + 1.6 * Math.sin(2 * th + TAU * e.phase) + 1.1 * Math.sin(3 * th - TAU * (e.phase * 2 + .2));
const lip = (e, a0, a1, k = 1, n = 18) => Array.from({length: n + 1}, (_, i) => { const th = lerp(a0, a1, i / n); return [e.cx + e.rx * k * Math.cos(th), lipY(e, th) + (k - 1) * e.ry * Math.sin(th)]; });
// 水上的那一截腿：下沿是水边那条弯线，不是平切
function shinTop(e) {
  const {p, S, x, y0, wy} = e, sk = SKINS[p.who], pc = mix3(PANTS[p.who], [90, 74, 114], .1), L0 = [], R0 = [];
  for (let y = y0; y < wy; y += 8) { const [c, h] = e.at(y); L0.push([c - h, y]); R0.push([c + h, y]); }
  const front = lip(e, 0, Math.PI, e.hw / e.rx), path = R0.concat(front, L0.reverse());
  poly(path, lin(x - 6 * S, 0, x + 6 * S, 0, [[0, css(mix3(sk, [120, 84, 110], .34))], [.45, css(sk)], [1, css(mix3(sk, WARM, .22))]])); poly(path, lin(0, wy - 30, 0, wy + 6, [[0, css(SPRING, 0)], [1, css(SPRING, .34)]]));
  const cy = p.y + (p.who === 'g2' ? 6.5 : 4) * S; g.fillStyle = css(mix3(pc, L.snow, .16)); g.beginPath(); g.roundRect(x - 6.9 * S, cy, 13.8 * S, 4.6 * S, 1.8 * S); g.fill();
}
// 水下的那一截：在水边折过去、宽一点，边跟着水波弯，越深越绿；脚背朝前伸，五个脚趾
function shinUnder(e) {
  const {p, S, a, wy, foot, sw} = e, sk = SKINS[p.who], far = wy < 1500, dir = Math.sin(a) || .01, bend = 9 * (p.who === 'g1' || p.who === 'g2' ? -1 : 1);
  const wob = (y, s) => { const k = clamp((y - wy) / 40); return (.6 + 2.6 * k) * Math.sin(TAU * ((y - wy) / (far ? 62 : 74) - 11 * PT / T + e.id * .23 + s)) + .7 * k * Math.sin(TAU * ((y - wy) / 31 + 17 * PT / T + s * 2)); };
  const ankle = foot - 4, cx = y => e.at(Math.min(y, foot))[0] + bend * ease(clamp((y - wy + 18) / 34)), Lp = [], Rp = [];
  for (let y = wy + 1; y <= ankle; y += 3) { const h = e.at(y)[1] * 1.1; Lp.push([cx(y) - h + wob(y, 0), y]); Rp.push([cx(y) + h + wob(y, .12), y]); }
  // 脚：脚踝往前下方展开成脚掌，前缘一排脚趾
  const fx = cx(foot) + wob(foot, .06), fl = (far ? 9.6 : 11) * S, ox = dir * 9 * S, tip = [fx + ox, ankle + fl], half = 5.1 * S, R = [], N = 5, big = -e.sd, toes = [];
  const sole = (u, q) => { const c = [fx + ox * q ** 1.2, ankle + fl * q], w = lerp(3.7 * S, half, Math.sin(q * Math.PI * .5)); return [c[0] + u * w + (wob(c[1], u * .06 + .06) - wob(foot, .06)) * .5 + wob(foot, u * .06 + .06) * .5, c[1] + u * dir * 5]; };
  for (let i = 1; i <= 10; i++) { const q = i / 10; Lp.push(sole(-1, q)); Rp.push(sole(1, q)); }
  for (let i = 0; i < N; i++) { const u = (i - 2) / 2 * .8, b = (u * big + .8) / 1.6, c = sole(u, 1); toes.push([c[0], c[1] - 1 + 3.2 * b, (1.12 + .62 * b ** 2) * S]); }
  const c0 = mix3(sk, [44, 140, 108], .3), c1 = mix3(sk, [38, 130, 100], .5), c2 = mix3(sk, [30, 114, 90], .64), y1 = tip[1] + 8, body = new Path2D(); Lp.concat(Rp.reverse()).forEach((q, i) => i ? body.lineTo(...q) : body.moveTo(...q)); body.closePath(); for (const [tx, ty, r] of toes) { body.moveTo(tx + r, ty); body.ellipse(tx, ty, r, r * 1.05, 0, 0, TAU, true); }
  const o = new Path2D(); o.addPath(body); g.save(); g.translate(5, 9); g.fillStyle = css(INK, .28); g.fill(o, 'nonzero'); g.restore();                       // 落在水里的一点影
  g.fillStyle = lin(0, wy - 6, 0, y1, [[0, css(c0)], [.55, css(c1)], [1, css(c2)]]); g.fill(body, 'nonzero');
  g.save(); g.clip(body, 'nonzero'); g.fillStyle = lin(fx - 7 * S, 0, fx + 5 * S, 0, [[0, css(INK, .34)], [.45, css(INK, 0)]]); g.fillRect(fx - 80, wy - 8, 160, y1 - wy + 20);
  poly(lip(e, 0, Math.PI, 1.3).concat([[e.cx - 60, wy - 20], [e.cx + 60, wy - 20]]), css(INK, .3)); g.restore();                                   // 水边压在腿上的暗
  for (let i = 1; i < N; i++) { const A = toes[i - 1], B = toes[i], mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2; stroke([[mx, my - 1.5 * S], [mx, my - .4 * S], [mx, my + .9 * S]], 2.2, css(INK, .38), i, 0); }
  for (const [d, l, w] of [[24, 1.15, 3], [47, .8, 2.4]]) { const y = wy + d + 3 * sinT(9, d * .02 + e.id * .17), c = cx(y) + wob(y, 0); stroke(Array.from({length: 9}, (_, i) => { const s = i / 8 * 2 - 1; return [c + s * e.hw * l * 1.25 + 4, y + 3 * Math.sin(s * 2.4 + e.id)]; }), w, css(JADE, .5), e.id + d); }      // 水面的亮纹从腿上横过
}
// 腿一晃推出去的弧：每晃一次一道，走远就散；不闭合，每道的缺口、粗细都不一样；亮的在外，暗的贴在里面
function rings(e) {
  const near = e.wy > 1500 ? 1.3 : 1, P = T / SWING.feet, flat = e.ry / e.rx, base = Math.floor(e.phase);
  for (let j = 0; j < 2; j++) {
    const age = (e.phase - base + j) * P, n = wrap(base - j, SWING.feet), sd = e.id * 40 + n, life = 4.1 + .9 * rnd(sd, 511), q = age / life; if (q >= 1) continue;
    const r = e.rx + (5 + 82 * (1 - Math.exp(-age / (2 + .8 * rnd(sd, 512))))) * near, al = clamp(age / .5) * (1 - q) ** .75;
    const arc = (mid, span, w, k, col) => stroke(Array.from({length: 27}, (_, i) => { const th = mid + span * (i / 26 - .5), rr = (r + k) * (1 + .05 * Math.sin(2 * th + 6 * rnd(sd, 513)) + .035 * Math.sin(5 * th + 6 * rnd(sd, 514) + age)); return [e.cx + rr * Math.cos(th), e.wy + rr * flat * Math.sin(th) + 2]; }), w, col, sd + span * 10);
    const side = e.sd > 0 ? .3 : Math.PI - .3, mid = side + (e.sd > 0 ? .55 : -.55) + .5 * (rnd(sd, 515) - .5), sp = 1.5 + .7 * rnd(sd, 516), w = lerp(8, 3.4, q) * near;
    arc(mid, sp * .94, w * 1.15, -w * 1.1, css(INK, .5 * al)); arc(mid, sp, w, 0, css(JADE, .9 * al));
    if (rnd(sd, 517) > .35) { const m2 = side - (e.sd > 0 ? 1 : -1) * (.75 + .3 * rnd(sd, 518)); arc(m2, .55, w * .55, 3, css(JADE, .65 * al)); }
  }
}
// 水贴着腿鼓起的那一圈：前面一道厚薄不匀的亮边，底下压一道暗；两侧各露一点尾巴
function meniscus(e) {
  stroke(lip(e, -.35, Math.PI + .35, 1.12).map(([x, y]) => [x, y + 4.5]), 6, css(INK, .4), e.id, .5);
  const c = 1.15 + .5 * rnd(e.id, 561) + .25 * Math.sin(TAU * e.phase);                       // 亮边最厚的地方跟着腿的晃动来回挪；另一头只剩短短一笔
  stroke(lip(e, c - 1.55, c + 1.05, 1.05), 5.2, css([206, 242, 220], .92), e.id + 9, .75); stroke(lip(e, c + 1.35, Math.min(c + 2.2, 3.5), 1.05), 3.4, css(JADE, .8), e.id + 19, .4);
}
// ---- 倒影：把水面以上的东西翻下来，一行行左右错开，边就弯了；近处摆得开、弯得长 ----
const FLIP = wcv(W / 2, (H - WATER_Y) / 2 + 1);
function flip(src, y0, sq, h, {x0 = 0, x1 = W, a, amp, seed = 0, green = .4, fade = 1, foot = 1}) {      // y0 水线；sq 上下压多少；h 往下画多长
  const keep = g, w = x1 - x0; g = wreset(FLIP); g.setTransform(.5, 0, 0, -.5 * sq, -x0 / 2, y0 * sq / 2); const k = src.width / W; g.drawImage(src, x0 * k, (y0 - h / sq) * k, w * k, h / sq * k, x0, y0 - h / sq, w, h / sq);
  g.setTransform(.5, 0, 0, .5, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = css([26, 112, 88], green); g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'source-over'; g = keep;
  g.save(); g.imageSmoothingQuality = 'low';
  const pad = w === W ? 26 : 0;                                                  // 满幅的左右多铺一点，错开时不露边
  for (let y = 0; y < h; y += 2) { const v = y / h, Y = y0 + y, d = Y - WATER_Y + 30, lam = 13 + d * .085, u = Math.log(1 + d * .085 / 13) / .085, A = amp * (.25 + .75 * clamp(y / 160)) * (.4 + d / 420);      // lam 行距；u 是按行距累起来的相位，越近越舒展
    const dx = A * (Math.sin(TAU * (u * .42 - 13 * PT / T + seed)) + .5 * Math.sin(TAU * (u * .93 + 9 * PT / T + seed * 2)));
    g.globalAlpha = a * (1 - fade * v ** 1.6) * lerp(foot, 1, clamp((y - 70) / 90)); g.drawImage(FLIP, 0, y / 2, w / 2, 1, x0 + dx - pad, Y, w + pad * 2, 2); }
  g.restore();
}
// 灯笼的倒影：一盏一串，拉长的暖色一片片叠下去，越近越宽越疏
const LAMPS = [[40, 1492, 1880, 34, 1], [150, 1478, 1770, 25, .9], [236, 1466, 1650, 17, .75], [508, 1474, 1690, 18, .7]];      // [x, 从, 到, 半宽, 多亮]
function lampPath() {
  LAMPS.forEach(([x, y0, y1, r, a], i) => { let y = y0, n = 0; while (y < y1) { const v = (y - y0) / (y1 - y0), gap = (6 + 22 * v) * (r / 30 + .3), long = n % 3 === 1 ? 1.25 : n % 3 ? .8 : 1, w = r * (.5 + .8 * Math.sin(Math.PI * (.14 + .72 * v))) * long * (.85 + .3 * rnd(n, i + 520)) * (1 + .14 * sinT(12 + n % 5, rnd(n, i + 521))), xx = x + (2 + 12 * v) * Math.sin(TAU * (n * .17 - 10 * PT / T + i * .3)), th = 7 + 6 * v + r * .08, al = a * (1 - v) ** .6;
      const bar = (k, h, c, q) => stroke(Array.from({length: 15}, (_, m) => { const s = m / 7 - 1; return [xx + s * w * k, y + (.7 + 3 * v) * Math.sin(s * 3 + n * 1.7 + TAU * 8 * PT / T)]; }), h, css(c, q * al), n + i * 40, .2);
      bar(1, th, mix3([255, 186, 96], [206, 178, 98], v), .72); if (v < .55) bar(.5, th * .5, [255, 232, 170], .8 * (1 - v / .55));
      y += gap; n++; } });
}
// 水面上舒展的纹：亮一笔、暗一笔成对，远处短、细、密，近处长、粗、疏。位置是排好的，只跟着水慢慢晃；让开腿
const SWELLS = [[92, 1398, 120], [330, 1408, 150], [196, 1446, 170], [392, 1478, 190], [560, 1530, 170], [620, 1604, 190], [118, 1622, 230], [430, 1668, 300], [170, 1762, 330], [520, 1830, 380], [860, 1846, 250], [150, 1886, 300]];      // [中间 x, y, 半长]
function swells() {
  SWELLS.forEach(([x, y, l], i) => { const v = (y - WATER_Y) / (H - WATER_Y), X = x + (6 + 16 * v) * sinT(2 + i % 3, rnd(i, 531)), hgt = (3 + 13 * v) * (.7 + .3 * sinT(4 + i % 3, rnd(i, 532))), sg = i % 2 ? 1 : -1, L1 = l * (.92 + .08 * sinT(3, rnd(i, 533))), w = 2.6 + 9 * v;
    const line = (dy, k, off = 0) => Array.from({length: 29}, (_, j) => { const s = j / 14 - 1; return [X + off + s * L1 * k, y + dy + sg * hgt * Math.sin(s * 2.3 + rnd(i, 534) * 2 + TAU * 5 * PT / T) + 2 * v * Math.sin(s * 7 + i - TAU * 8 * PT / T)]; });
    stroke(line(w * 1.35, .9, sg * l * .1), w * 1.5, css(INK, .42), i + 60); stroke(line(0, 1), w, css(JADE, .62), i);
    if (i % 3 !== 1) stroke(line(-w * 2.1 - 2, .34, -sg * l * .42), w * .6, css(JADE, .5), i + 30); });                                          // 分出去的一小笔
}
let POOL = null;
function poolBase() {                                                      // 不动的底：近木台处压暗，中间映着天最亮，往镜头前沉下去
  const c = wcv(W, H - WATER_Y), keep = g; g = c.getContext('2d'); g.translate(0, -WATER_Y);
  g.fillStyle = lin(0, WATER_Y, 0, H, [[0, css([22, 88, 74])], [.16, css([32, 116, 92])], [.42, css([42, 136, 106])], [.72, css([24, 104, 84])], [1, css([12, 70, 64])]]); g.fillRect(0, WATER_Y, W, H - WATER_Y);
  glowAt([74, 168, 132], .3, 330, 1590, 420, 130, 1.2); g = keep; return c;
}
function underBank() {                                                     // 池沿在水里还往下走：石头的暗影，下沿弯着
  const f = x => EDGE(x) + 58 + (x - 884) * .112, pts = []; for (let x = 850; x <= W + 20; x += 10) pts.push([x, f(Math.max(x, 884)) - 30]);
  for (const [d, a] of [[120, .3], [74, .4]]) poly(pts.concat(Array.from({length: 26}, (_, i) => { const x = W + 20 - i * 10; return [x - 30 * (x < 900 ? (900 - x) / 50 : 0), f(Math.max(x, 860)) + d + 8 * Math.sin(TAU * (x / 74 - 9 * PT / T + d)) + 5 * Math.sin(TAU * (x / 39 + 7 * PT / T))]; })), css([10, 44, 46], a));
}
const DUO = wcv(W, H), SOLO = wcv(W, H), SCENE = wcv(W / 5, WATER_Y / 5);                    // 人先画在自己的画布上：贴一次，再翻下去一次。远处的街只留五分之一大，倒影里是一块块颜色，不要细碎的窗格
function onto(c, y0, y1, draw) { const keep = g, m = c.getContext('2d'); clean(m); m.clearRect(0, y0, W, y1 - y0); g = m; draw(); g = keep; }
function edge() {                                                          // 木台脚下：水贴着木头起伏的一线，断断续续
  poly([[0, WATER_Y - 3], ...Array.from({length: 74}, (_, i) => [i * 15, WATER_Y + 9 + 4 * Math.sin(TAU * (i * 15 / 210 - 6 * PT / T)) + 2 * Math.sin(TAU * (i * 15 / 83 + 9 * PT / T))]), [W, WATER_Y - 3]], css([10, 40, 42], .75));
  for (let i = 0; i < 9; i++) { const x = 50 + i * 104 + 40 * rnd(i, 541), l = 34 + 50 * rnd(i, 542); stroke(Array.from({length: 13}, (_, k) => { const X = x + (k / 6 - 1) * l; return [X, WATER_Y + 9 + 4 * Math.sin(TAU * (X / 210 - 6 * PT / T)) + 2 * Math.sin(TAU * (X / 83 + 9 * PT / T))]; }), 4, css(JADE, .7), i + 70); }
}
function pool(t) {
  PT = t; const near = legsOf(WHO[2], t), two = [...legsOf(WHO[1], t), ...legsOf(WHO[0], t)];
  { const m = wreset(SCENE); m.drawImage(TGT.canvas, 0, 0, W, WATER_Y, 0, 0, SCENE.width, SCENE.height); }
  onto(DUO, 700, 1420, () => { sitter(WHO[1], t); sitter(WHO[0], t); two.forEach(shinTop); });
  onto(SOLO, 1000, 1700, () => { near.forEach(shinTop); sitter(WHO[2], t); });
  g.drawImage(POOL || (POOL = poolBase()), 0, WATER_Y);
  flip(SCENE, WATER_Y, .8, H - WATER_Y, {a: .5, amp: 9, green: .5, fade: .75});
  flip(DUO, 1383, .82, 420, {x0: 480, x1: 960, a: .6, foot: .3, amp: 9, seed: .37, green: .42});
  lampPath(); underBank(); flip(SOLO, 1630, .9, 290, {x0: 660, x1: W, a: .6, foot: .3, amp: 9, seed: .7, green: .4, fade: .6});
  edge(); swells(); two.forEach(shinUnder); near.forEach(shinUnder); two.forEach(rings); near.forEach(rings); flakes(t);
  g.drawImage(DUO, 480, 700, 480, 720, 480, 700, 480, 720); two.forEach(meniscus); steam(t, false);
  layer('bank', 1240, H, bank); g.drawImage(SOLO, 600, 1000, 480, 700, 600, 1000, 480, 700); near.forEach(meniscus); steam(t, true);
}
const FLAKES = [[236, 1560, .4, 7], [466, 1690, 2.9, 8], [128, 1452, 4.6, 6]];      // [落点, 早晚, 一片的大小]；一轮 T / 5 秒
const FALL = 1.6, MELT = 1.5;                                              // 落多久碰到水，碰到以后多久化完
function flakes(t) {                                                       // 落在水面的雪：碰到水停一下就化了，没有波纹
  for (const [x, y, d, r] of FLAKES) { const q = wrap(t - CUT[3] - d, T / 5), fall = q - FALL, m = clamp(fall / MELT);
    if (fall < 0) { g.fillStyle = 'rgba(246,244,250,.9)'; g.beginPath(); g.arc(x + WIND * 190 * fall, y + fall * 190, r * .62, 0, TAU); g.globalAlpha = clamp(q / .4); g.fill(); g.globalAlpha = 1; }
    else if (m < 1) { const k = 1 - m; glowAt([12, 84, 76], .4 * k, x + 2, y + 3, r * 1.9, r * .8, 1.2); g.fillStyle = `rgba(244,250,250,${.92 * k ** .7})`; g.beginPath(); g.ellipse(x, y, r * (1 - .45 * m), r * .42 * (1 - .45 * m), 0, 0, TAU); g.fill(); } }
}
// ---- 热气：几缕有形状的汽，从水面起来，边走边扭，头上收成一个弯；一边的边清楚，另一边化开 ----
const FOG = wcv(W / 4, 260);                                              // 画在四分之一大的画布上再放大，边自然是软的
const WISPS = [[110, 1500, 400, 78, 0], [352, 1450, 340, 62, 0], [560, 1560, 330, 66, 0], [700, 1470, 200, 44, 0], [230, 1740, 460, 96, 1], [650, 1800, 380, 84, 1], [960, 1890, 300, 74, 1]];      // [水面上的 x, y, 高, 半宽, 在前面那位之前]
function steam(t, front) {
  const keep = g, F0 = 960; g = wreset(FOG); g.setTransform(.25, 0, 0, .25, 0, -F0 / 4);
  WISPS.forEach(([bx, by, hgt, w, f], i) => { if (!!f !== front) return;
    for (let j = 0; j < 2; j++) { const N = 6, c = t * N / T + rnd(i, 551) + j / 2, k = fract(c), sd = i * 20 + wrap(Math.floor(c), N) * 3 + j, al = Math.sin(Math.PI * k) ** 1.2 * (f ? .5 : .6), top = hgt * (.4 + .7 * k), y0 = by - 120 * k * k, x0 = bx + 60 * (rnd(sd, 552) - .5) * 2;
      const mid = s => [x0 + 60 * s * s * k + w * (.12 + .75 * s) * Math.sin(TAU * (s * .85 - k * .8 + rnd(sd, 553))) + 46 * clamp((s - .72) / .28) ** 2, y0 - top * s + top * .12 * clamp((s - .8) / .2) ** 2], wd = s => w * (1 - s) ** .55 * clamp(s / .12) ** .5 * (.5 + .5 * vnoise(s * 2.6 + k, sd + 554));      // 底下宽，往上收细，头上弯一下
      for (let m = 0; m < 6; m++) { const q = 1 - m / 6, A = [], B = []; for (let i = 0; i <= 20; i++) { const s = i / 20, [x, y] = mid(s), h = wd(s); A.push([x + h * (.35 + .12 * q), y]); B.push([x + h * (.4 - 1.35 * q), y + h * .12]); }      // 六层叠着：右边挤在一起，边清楚；左边一层层化开
        const C = [246, 250, 240]; poly(A.concat(B.reverse()), lin(0, y0, 0, y0 - top, [[0, css(C, 0)], [.36, css(C, .2 * al)], [.6, css(C, .15 * al)], [1, css(C, 0)]])); } } });
  g = keep; g.save(); g.imageSmoothingQuality = 'high'; g.drawImage(FOG, 0, F0, W, FOG.height * 4); g.restore();
}
function draw(u, t) {
  drawSky(L, t);
  layer('town', 560, 1300, () => {
    g.fillStyle = css(mix3(L.dark, L.mid, .55)); mountainPath(1030, 300, 51); g.fill();
    g.fillStyle = css(mix3(L.dark, L.mid, .28)); mountainPath(1040, 170, 57); g.fill();
    ryokan(); street(); glowAt(WARM, .22, VX, 1010, 330, 120, 1.5); HOUSES.forEach(house);
  });
  strings(t); walkers(u, t);
  for (let i = 0; i < BIRD.n; i++) {                                       // 一队白鸟，人字拉开，从街上空往右
    const side = i % 2 ? 1 : -1, row = Math.ceil(i / 2), z = .21 - .008 * row; g.save(); g.translate(birdX(t) - birdLag(i), 726 + side * row * 23 - 26 * birdK(t) + 2 * Math.sin(TAU * (t * 15 / T + rnd(i, 361)))); g.scale(z, z); g.rotate(-.05);
    swanFly(L, Math.sin(TAU * (FLAP_HZ * t + rnd(i, 362))) * .85, 0, 0); g.restore(); }
  layer('shopBack', 660, 1300, shopBack); noren(t); layer('shopFront', 660, WATER_Y + 2, () => { shopFront(); deck(); tray(); });
  pool(t);
}
// ---- 动作时刻表，给声音用。都从上面画画的常量和函数算出来 ----
function moments() {
  const c0 = CUT[3], u = t => t - c0, still = [HALF, CUT[4] - c0 - HALF], out = [], add = (id, what, a, z, more) => out.push(['tsukioka_' + id, what, a, z, more]), r2 = v => Math.round(v * 100) / 100, r3 = v => Math.round(v * 1000) / 1000;
  const NAME = {g0: '红帽客人', g1: '眼镜客人', g2: '黄衣客人'}, near = pxPerCm => r2(clamp(pxPerCm / 5)), sx = x => r2(clamp(x / W));      // near：画面上一厘米占几个像素，5 个算最近
  const cup = (p, t) => sx(p.x + (p.flip ? -1 : 1) * pose(p, t).reach[0] * p.s);
  for (const p of WHO) { const N = NAME[p.who], k = p.who, at = a => u(a + p.d), o = t => ({who: N, x: cup(p, t + p.d), near: near(p.s)}), me = {who: N, x: sx(p.x), near: near(p.s)};
    add('raise_' + k, k === 'g2' ? '隔着一点举杯' : '把杯子举向对方', at(ACT.up[0]), at(ACT.up[1]), o(ACT.up[1]));
    add('chest_' + k, '杯子收回胸前', at(ACT.down[0]), at(ACT.down[1]), o(ACT.down[1]));
    add('lowercup_' + k, '看见鸟，杯子放低', u(p.look), u(p.look + ACT.drop), {who: N, x: cup(p, p.look + ACT.drop), near: near(p.s)});
    add('lookup_' + k, '转头、抬头看鸟', u(p.look), u(p.look + ACT.turn), me);
    add('tolips_' + k, '低回头，杯子送到嘴边', at(ACT.sip[0]), at(ACT.sip[1]), o(ACT.sip[1]));
    add('drink_' + k, '杯子在嘴边，喝', at(ACT.sip[1]), at(ACT.low[0]), o(ACT.sip[1]));
    add('putdown_' + k, '喝完，杯子放低到胸前', at(ACT.low[0]), at(ACT.low[1]), o(ACT.low[1]));
    add('laugh_' + k, '张嘴笑，一直到镜头开始抬走', at(ACT.low[0]), still[1], me);
    add('feet_' + k, '光脚在水里慢慢来回晃，幅度很小', still[0], still[1], {who: N, x: sx(p.x), near: near(p.s), n: 2, hz: r3(SWING.feet / T)});
  }
  const [a, b] = WHO, held = WHO.map(p => p.look + ACT.turn);
  add('clink', '两只瓷杯碰一下（两人各往前送一下，取两下的正中）', u(ACT.clink + (a.d + b.d) / 2), null, {who: NAME.g0 + '、' + NAME.g1, x: sx((a.meet[0] + b.meet[0]) / 2), near: near((a.s + b.s) / 2), n: 2});
  add('hold', '三人都抬着头，一起停住', u(Math.max(...held)), u(ACT.sip[0] + Math.min(...WHO.map(p => p.d))), {who: '三位客人', x: sx(WHO.reduce((v, p) => v + p.x, 0) / 3), near: near(a.s), n: 3});
  const FAR = .08, last = Math.max(...Array.from({length: BIRD.n}, (_, i) => birdAt(i, W)));
  add('birds', '一队白鸟从左往右飞过街上空，后半段有几只从小店屋顶后面过去', u(birdAt(0, 0)), u(last), {who: '白鸟', x: 0, x2: 1, near: FAR, n: BIRD.n});
  for (let i = 0; i < BIRD.n; i++) { const t0 = birdAt(i, 0), t1 = birdAt(i, W), flaps = []; for (let k = Math.ceil(FLAP_HZ * t0 + rnd(i, 362) - .25); ; k++) { const t = (k + .25 - rnd(i, 362)) / FLAP_HZ; if (t > t1) break; flaps.push(r3(t)); }
    add('bird' + i, i ? '队里的一只，flaps 是翅膀举到最高、开始往下扇的全片秒数' : '领头那只，flaps 是翅膀举到最高、开始往下扇的全片秒数', u(t0), u(t1), {who: '白鸟', x: 0, x2: 1, near: FAR, n: 1, hz: FLAP_HZ, flaps}); }
  for (const w of WALK) for (let n = 0, k = Math.ceil((c0 + still[0] - WALK0) * w.sp / STEP); ; k++, n++) { const v = u(WALK0 + k * STEP / w.sp); if (v > still[1]) break; const Z = w.Z + w.v * v; add(`step_${w.id}${n}`, '打伞的行人一只脚跟落在湿雪路上', v, null, {who: w.v > 0 ? '往远处走的行人' : '往近处走的行人', x: sx(P3(w.X, 0, Z)[0]), near: near(F3 / Z)}); }
  FLAKES.forEach(([x, y, d, r], i) => { add('flake_touch' + i, '一片雪碰到水面', d + FALL, null, {x: sx(x), near: r2((y - WATER_Y) / (H - WATER_Y)), n: 1}); add('flake_melt' + i, '那片雪在水面上化掉', d + FALL, d + FALL + MELT, {x: sx(x), near: r2((y - WATER_Y) / (H - WATER_Y)), n: 1}); });
  const lx = [-262, 262].map(X => sx(P3(X, 268, 860 * (X < 0 ? 1 : 1.165 ** 2))[0]));
  add('lanterns', '街两边两串纸灯笼轻轻晃', still[0], still[1], {x: lx[0], x2: lx[1], near: near(F3 / 860), n: 18, hz: r3(SWING.lantern / T)});
  add('noren', '小店门口的暖帘下摆轻轻晃', still[0], still[1], {x: sx(976 + 2 * 39), near: .5, n: 4, hz: r3(SWING.noren / T)});
  const dv = diveTimes(c0); add('water_back', '镜头从水下抬起来，水线从画面顶上回来', u(dv.back), null, {x: .5, near: 1}); add('water_out', '镜头完全出水，水线从画面底下出去', u(dv.out), null, {x: .5, near: 1});
  return out;
}
shot(3, {light: () => L, deep: SPRING, draw, moments});
})();
