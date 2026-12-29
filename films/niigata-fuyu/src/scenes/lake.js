(() => {
// ======== 第 0、4 场：瓢湖的清晨和天黑 ========
// 清晨：领头的一只张开翅膀停一下，踩水跑起来，整群一批接一批跟着往右飞走；天黑：一批批朝右落回自己原来的位置，领头那只最后落水。
// 每只白鸟的一切都由 t 算出来，落稳就是开场的姿势，所以首尾直接接上。
const HY = 1000;                                   // 水平线
const sizeAt = y => Math.min(.9, .03 + .00185 * (y - HY));                 // 近大远小：离水平线越远越大
const inTitle = (x, y, s) => y > 1318 && y < 1700 + 190 * s && x < 700 + 130 * s;   // 标题和它的倒影
const inTag = (x, y) => y > 1172 && y < 1345 && x < 640;                   // 地名
// ---- 会飞走的白鸟。px, py 平时浮着的位置；tt 开始助跑；tl 触水；V 飞行时每秒多少像素；sT 飞起来以后的大小；yT 在 TP 那一刻飞到的高度 ----
const TP = 4.5;                                    // 队形最满的一刻：整群排成一条往右上的斜带，领头那只在最前、最大
const RUN = 1.35, TA = 1.6;
const gone = q => q < TA ? .12 * q + .88 * q * q / (2 * TA) : .12 * q + .88 * (q - TA / 2);       // 助跑加速，之后匀速
const beat = (ph, t) => FLAP_HZ * t + ph;           // 第几拍：小数 .25 翅膀在最高处，.5 往下扇到正中，.75 最低
const FLAP0 = (tt, j) => .25 - FLAP_HZ * tt + j;   // 开始助跑时翅膀正举在最高处，第一下就是往下扇
const LEAD = {px: 250, py: 1216, s: .47, tt: 1.72, tl: 35.5, prep: .82, ph: FLAP0(1.72, 0), V: 290, sT: .86, yT: 838};
const BIRDS = [LEAD];
// TP 那一刻的队形：远、中、近三层，近大远小、近低远高，都往右上斜。位置和扇翅的节拍是搜出来的，让 4–6.5 秒里鸟和鸟尽量不叠
// [x, y, 大小, 每秒多少像素, 扇翅从哪一拍开始]
const SLOTS = [
  [504, 766, 0.249, 261, 0.18], [629, 798, 0.248, 261, 0.96], [477, 835, 0.274, 261, 0.87], [351, 849, 0.264, 261, 0.26], [244, 831, 0.24, 261, 0.06], [83, 939, 0.25, 261, 0.61], [-26, 956, 0.258, 261, 0.41], [-153, 975, 0.263, 261, 0.36],
  [558, 891, 0.379, 281, 0.74], [264, 1005, 0.38, 281, 0.81], [184, 971, 0.37, 281, 0.29], [67, 1059, 0.378, 281, 0.42], [-257, 1057, 0.425, 281, 0.9],
  [406, 1018, 0.633, 305, 0.28], [161, 1130, 0.616, 305, 0.32], [-191, 1114, 0.658, 305, 0.31]].map(([x, y, s, V, ph], i) => ({x, y, s, V, ph, layer: i < 8 ? 0 : i < 13 ? 1 : 2}));
const startFor = (d, V) => { let lo = 0, hi = 4; for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; V * gone(m) < d ? lo = m : hi = m; } return TP - lo; };      // 要在 TP 飞出 d 这么远，几秒起跑
// 近景、中景的位置是排好的：每一行里最右边的先跑、也先落，所以谁也不用从别的鸟身上穿过去；前后两行隔开一只鸟的高度，中间看得见水
// [x, y, 起跑, 触水, 每秒多少像素]
const NEAR = [[1022, 1124, 4.2, 33.4, 340], [900, 1130, 4.55, 33.8, 340], [758, 1131, 5, 34.2, 340], [668, 1132, 5.4, 34.6, 340],
  [945, 1244, 4.75, 32.6, 420], [735, 1256, 5.45, 33.1, 420]];
(() => {
  NEAR.forEach(([x, y, tt, tl, V], k) => { const s = sizeAt(y); BIRDS.push({px: x, py: y, s, tt, tl, prep: .3, ph: FLAP0(tt, .06 * rnd(k, 433)), V, sT: s * 1.2, yT: null}); });
  let i = 0; const spots = [];                     // 远处的小鸟：随机撒开
  while (spots.length < 16 && i < 4000) {
    i++; const y = lerp(HY + 32, 1082, rnd(i, 411)), s = sizeAt(y), x = lerp(-10, 1060, rnd(i, 412));
    if ([...spots, ...NEAR.map(([x, y]) => ({x, y}))].some(f => Math.abs(f.y - y) < 60 * sizeAt(Math.max(f.y, y)) + 16 && Math.abs(f.x - x) < 380 * sizeAt(Math.max(f.y, y)))) continue;
    spots.push({x, y, s});
  }
  const rankIn = spots.map((_, k) => k).sort((a, b) => spots[b].x - spots[a].x), inn = spots.map((_, k) => 32.5 + 2.3 * (rankIn.indexOf(k) + .5 * rnd(k, 422)) / spots.length);
  // 左边的跟着领头那只起跑，各自去占队形里的一格；右边的等它从头上飞过才一只一只起跑，所以没有谁抢在它前面
  const plan = spots.map(() => null), free = new Set(SLOTS);
  spots.map((p, k) => k).filter(k => spots[k].x < 300).sort((m, n) => spots[n].x - spots[m].x).forEach(k => { const p = spots[k];
    const fit = [...free].filter(o => o.layer < 1 && o.s < p.s * 4).map(o => ({o, tt: startFor(o.x - p.x, o.V)})).filter(e => e.o.x > p.x && e.tt > 1.95 && e.tt < 3.1).sort((m, n) => n.o.x - m.o.x)[0];
    if (fit) { free.delete(fit.o); plan[k] = {tt: fit.tt, V: fit.o.V, sT: fit.o.s, yT: fit.o.y}; } });
  let last = 0;
  spots.map((p, k) => k).filter(k => !plan[k]).sort((m, n) => spots[m].x - spots[n].x).forEach((k, n) => { const p = spots[k];
    if (n % 3 === 1) { plan[k] = {tt: 99, V: 190 + 520 * p.s, sT: p.s, yT: null}; return; }                 // 有几只不走，湖上还有活气
    let tt = LEAD.tt; while (LEAD.px + LEAD.V * gone(tt - LEAD.tt) < p.x + 30 && tt < 5.2) tt += .02;
    last = Math.max(tt + .12 * rnd(k, 431), last + .24);
    plan[k] = {tt: last, V: (190 + 520 * p.s) * lerp(.94, 1.12, rnd(k, 434)), sT: p.s * 1.25, yT: null}; });
  spots.forEach((p, k) => BIRDS.push({px: p.x, py: p.y, s: p.s, tl: inn[k], prep: .3, ph: FLAP0(plan[k].tt, .1 * rnd(k, 433)), ...plan[k]}));
  // 画面左边外面的水上还有一群，飞进来补满剩下的格子；它们的家在画面外，回来时也落在画面外
  [...free].forEach((o, k) => { const tt = 1.1; BIRDS.push({px: o.x - o.V * gone(TP - tt), py: o.y + 60 + 130 * o.s, s: o.s * .8, tt, tl: 34 + .05 * k, prep: .3, ph: o.ph, V: o.V, sT: o.s, yT: o.y, off: true}); });
})();
// 从身后飞来、贴着镜头掠过去的一只：等领头那只飞远了才来。起点就在画面外，不回来
const PASSERS = [{t0: 6.05, dur: 1.75, y0: 1120, y1: 985, s0: .74, s1: .92, ph: .6}];
// 高度：往上爬，但在字还没收走之前，翅膀尖不越过 y 640；镜头抬起来以后才放开
const topOf = (yw, s) => Math.max(40, yw - 650 - 215 * s);
const climb = (yw, h, s, t) => { const top = topOf(yw, s); return yw - top * (1 - Math.exp(-h / top)) - 260 * Math.pow(clamp((t - 6.7) / 2), 2) * clamp(h / 200); };
const JOIN = .42;                                  // 浮着的画法和飞着的画法之间，用这么多秒把姿势走完
function flight(a, t) {                            // 助跑、离水、飞走
  const q = t - a.tt, k = clamp(q / RUN), up = Math.max(0, q - RUN * .6), sw = 1 - ramp(q, 0, JOIN);
  const s = lerp(a.s, a.sT, ramp(q, .1, Math.max(2, TP - a.tt))), yw = a.py + 14 * clamp(q / 3);
  const h = (58 * (1 - sw) + 16 * k) * s; let y;
  if (a.yT) {                                      // 到 TP 正好进到自己那一格，之后整队用同一个坡度往上，彼此的间隙不变
    const t0 = a.tt + RUN * .6, span = TP - t0, D = yw - 74 * a.sT - a.yT, m = .1 * a.V, u = clamp((t - t0) / span);
    y = yw - h - (D * u * u * (3 - 2 * u) + m * span * (u * u * u - u * u)) - m * Math.max(0, t - TP) - 260 * Math.pow(clamp((t - 6.7) / 2), 2);
  } else y = climb(yw, h + a.V * .4 * up * up / (up + .55), s, t);
  return {mode: 'fly', x: a.px + a.V * gone(q), y, yw, s, sw, pitch: (1 - sw) * (-9 - 9 * ramp(q, .5, 1.6) + 7 * ramp(q, 2.2, 3.6)), neck: 1 - ramp(q, .1, 1), gear: 1 - ramp(q, RUN, RUN + .5), amp: 1, bias: 0, run: 1};
}
const GLIDE = 1.15, SLIDE = 1.35, OPEN = .3, FOLD = [.75, 1.3];      // 滑翔、水上滑行、张翅用几秒；触水后几秒开始收翅、收好
const TILT = -.16;                                 // 触水那一刻身子往后仰多少
function landing(a, t) {                           // 撑开翅膀滑下来，脚伸到前面；最后一小段把姿势走到浮着的样子
  const q = a.tl - t, x0 = a.px - .3 * a.V * SLIDE, g1 = 1 - ramp(q, GLIDE - .3, GLIDE + .3), sw = 1 - ramp(q, 0, JOIN);
  const h = 58 * a.s * (1 - sw) + a.V * (.1 * q + .24 * q * q / (q + .8));
  return {mode: 'fly', x: x0 - .9 * a.V * q, y: climb(a.py, h, a.s, 0), yw: a.py, s: a.s, sw, pitch: lerp(lerp(3, -20, 1 - ramp(q, 0, GLIDE)), TILT * 180 / Math.PI, sw), neck: .75 * (1 - ramp(q, 0, .7)), gear: g1, amp: lerp(.95, .16, g1), bias: .5 * g1};
}
function actor(a, t) {
  if (a.off && (t < a.tt || t >= 12)) return null;
  if (t < a.tt) return {mode: 'swim', x: a.px, y: a.py, yw: a.py, s: a.s, wing: ramp(t, a.tt - a.prep, a.tt - a.prep + OPEN), pose: 0};
  if (t < a.tt + 8 && t < 12) { const b = flight(a, t); return b.x > W + 330 * b.s || b.x < -330 * b.s ? null : b; }
  if (t < a.tl) { const b = landing(a, t); return b.x < -330 * b.s ? null : b; }
  const k = clamp((t - a.tl) / SLIDE);                                     // 触水：撑着翅膀往右滑，慢下来，收翅
  return {mode: 'swim', x: a.px - .3 * a.V * SLIDE * Math.pow(1 - k, 3), y: a.py, yw: a.py, s: a.s, wing: 1 - ramp(t, a.tl + FOLD[0], a.tl + FOLD[1]), pose: 0, tilt: 1 - ramp(k, 0, .5)};
}
function passer(p, t) {
  const k = (t - p.t0) / p.dur; if (k <= 0 || k >= 1) return null;
  const s = lerp(p.s0, p.s1, k); return {mode: 'fly', x: lerp(-330 * s, W + 330 * s, k), y: lerp(p.y0, p.y1, k), yw: 2200, s, sw: 0, pitch: -9, neck: 0, gear: 0, amp: 1, bias: 0};
}

// ---- 轮廓：浮着的和飞着的都取成同样多的点，按 sw（1 = 浮着，0 = 飞着）一点对一点地走过去 ----
const quad = (a, c, b, n, from = 1) => { const o = []; for (let i = from; i <= n; i++) { const u = i / n, v = 1 - u; o.push([v * v * a[0] + 2 * u * v * c[0] + u * u * b[0], v * v * a[1] + 2 * u * v * c[1] + u * u * b[1]]); } return o; };
const cubic = (a, c, d, b, n) => { const o = []; for (let i = 0; i <= n; i++) { const u = i / n, v = 1 - u, w = [v * v * v, 3 * u * v * v, 3 * u * u * v, u * u * u]; o.push([0, 1].map(j => w[0] * a[j] + w[1] * c[j] + w[2] * d[j] + w[3] * b[j])); } return o; };
const even = (p, n) => {                           // 沿着折线重新均匀取 n 个点
  const d = [0]; for (let i = 1; i < p.length; i++) d.push(d[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
  const o = []; for (let k = 0, i = 1; k < n; k++) { const x = d[d.length - 1] * k / (n - 1); while (i < p.length - 1 && d[i] < x) i++; const u = (x - d[i - 1]) / (d[i] - d[i - 1] || 1); o.push([lerp(p[i - 1][0], p[i][0], u), lerp(p[i - 1][1], p[i][1], u)]); } return o; };
const BODY_S = [...even(cubic([-120, -50], [-84, -70], [-20, -88], [40, -72], 16), 20), ...even([...cubic([40, -72], [72, -62], [94, -40], [96, -12], 12), [92, 0], [-94, 0], ...cubic([-94, 0], [-110, -10], [-120, -30], [-120, -50], 8)], 34)];
const BODY_F = [...even(cubic([-152, -4], [-90, -34], [20, -44], [88, -18], 16), 20), ...even([...cubic([88, -18], [84, 24], [-20, 44], [-100, 14], 16), [-150, 6], [-152, -4]], 34)];
const shape = (F, S, k) => { g.beginPath(); for (let i = 0; i < F.length; i++) { const x = lerp(F[i][0], S[i][0], k), y = lerp(F[i][1], S[i][1], k); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.closePath(); };
const swimWing = (dx, w) => { const a = [30 + dx, -70], ty = -72 - 200 * w, tp = [-40 - 70 * w + dx, ty], b = [-84 + dx, -52]; return [a, ...quad(a, [20 + dx, ty * .7], tp, 16), ...quad(tp, [-96 + dx, ty * .45], b, 20)]; };      // 浮着、翅膀张开 w 的样子
const WING_S = [swimWing(0, 1), swimWing(26, 1)];

// ---- 飞行的画法：翅膀分臂和手两节，手比臂慢半拍；斜着看，两只翅膀在任何一拍都看得见 ----
function fly(L, b, ph, fine) {
  const sw = b.sw, body = mix3(L.snow, WHITE3, lerp(.6, .55, sw)), shade = mix3(L.shade, L.snow, lerp(.34, .25, sw)), under = mix3(body, shade, .3);
  const cool = mix3(shade, L.top, .3), top = mix3(body, WHITE3, .6), ws = b.wing ?? 1;       // 和浮着的白鸟同一套明暗：背上受天光，往下转冷，最下面一线被水面反上来的光照亮
  const grad = (x0, y0, x1, y1, ...cs) => { const q = g.createLinearGradient(x0, y0, x1, y1); cs.forEach(([k, c, a]) => q.addColorStop(k, css(c, a))); return q; };
  const e1 = b.bias + b.amp * (.2 + .74 * Math.sin(ph)), e2 = e1 * .75 + b.amp * .62 * Math.sin(ph - 1.15) + b.bias * .1;
  const wing = (near, col3, dim = 0) => { const col = css(col3);
    const hx = near ? -.3 : .2, hy = near ? .36 : -.22, S = near ? [44, -14] : [52, -20], len = near ? 1 : .9;
    const at = (o, l, e) => [o[0] + l * (Math.cos(e) * hx - .1), o[1] + l * (Math.cos(e) * hy - Math.sin(e))];
    const w = at(S, 112 * len, e1), tp = at(w, 138 * len, e2), tip = [tp[0] - 34, tp[1]];
    const wb = [w[0] - 98, w[1] + 14], rb = [S[0] - 122, S[1] + 12];
    const mid = [(tip[0] + wb[0]) / 2 - 16, (tip[1] + wb[1]) / 2 + 5];
    const pts = [S, ...quad(S, [(S[0] + w[0]) / 2 + 13, (S[1] + w[1]) / 2], w, 8), ...quad(w, [(w[0] + tp[0]) / 2 + 16, (w[1] + tp[1]) / 2], tip, 8)];
    const N = 6, edge = quad(tip, mid, wb, N); let from = tip;              // 后缘：手上六根分开的长羽，臂上平一些
    edge.forEach((to, n) => { const v = 1 - (n + 1) / N, m = [lerp(from[0], to[0], .55), lerp(from[1], to[1], .55)]; pts.push(fine ? [m[0] - 13 * (1 - (1 - v) * .6), m[1] + 2] : m, to); from = to; });
    pts.push(...quad(wb, [(wb[0] + rb[0]) / 2 - 8, (wb[1] + rb[1]) / 2], rb, 8));
    const to = ws < 1 && sw > 0 ? swimWing(near ? 0 : 26, ws) : WING_S[near ? 0 : 1], P = k => [lerp(pts[k][0], to[k][0], sw), lerp(pts[k][1], to[k][1], sw)];
    shape(pts, to, sw); if (!fine) { g.fillStyle = col; g.fill(); return; }
    // 前缘 0–16 点，后缘 16–36 点。A(u)、B(u)：离翅根 u 处的前缘和后缘，羽毛都从 A 长向 B
    const on = f => { const k = Math.min(35, Math.floor(f)), a = P(k), c = P(k + 1), v = f - k; return [lerp(a[0], c[0], v), lerp(a[1], c[1], v)]; }, A = u => on(16 * u), B = u => on(36 - 20 * u), C = (u, k) => { const a = A(u), c = B(u); return [lerp(a[0], c[0], k), lerp(a[1], c[1], k)]; };
    const m0 = A(.45), m1 = B(.45);
    g.fillStyle = near ? grad(...m0, ...m1, [0, mix3(top, shade, .25 * dim)], [.45, col3], [1, mix3(body, mix3(cool, L.low, .3), .62)]) : grad(...m0, ...m1, [0, mix3(shade, body, .35)], [1, mix3(cool, shade, .4)]); g.fill();
    if (near && b.s > .3) MAT.fill('plume', {a: .2, s: .8});
    const row = (k0, k1, n, w, c, a) => { g.strokeStyle = css(c, a); g.lineWidth = w; g.beginPath(); for (let i = 1; i < n; i++) { const u = i / n, p = C(u, k0), e = C(u, k1); g.moveTo(p[0], p[1]); g.lineTo(e[0], e[1]); } g.stroke(); };
    row(.46, .96, 15, near ? 2 : 1.6, cool, near ? .5 : .4);                // 一根根飞羽的边
    if (!near) return;
    for (const [k, w, a] of [[.24, 2, .32], [.47, 2.6, .5]]) {              // 两排覆羽，每排的下缘是一片片圆头，压着一道影
      g.strokeStyle = css(cool, a); g.lineWidth = w; g.beginPath(); const n = k < .3 ? 13 : 11; let p = C(.04, k); g.moveTo(p[0], p[1]);
      for (let i = 1; i <= n; i++) { const q = C(.04 + .9 * i / n, k), c = C(.04 + .9 * (i - .5) / n, k + .07); g.quadraticCurveTo(c[0], c[1], q[0], q[1]); } g.stroke(); }
  };
  g.lineCap = 'round'; g.lineJoin = 'round';
  wing(false, shade);
  g.strokeStyle = '#22232b'; g.lineWidth = 8;                              // 脚：收在尾巴下面，或者放下来踩水、伸到前面刹住
  const foot = (dx, a) => { const x0 = -30 + dx, y0 = 18, kx = lerp(-150, x0 + 58 * Math.cos(a), b.gear), ky = lerp(12, y0 + 58 * Math.sin(a), b.gear); g.beginPath(); g.moveTo(lerp(-90, x0, b.gear), lerp(12, y0, b.gear)); g.lineTo(kx, ky); if (b.gear > .5) g.lineTo(kx + 20, ky + 3); g.stroke(); };
  g.globalAlpha = clamp(1.6 - 2 * sw); foot(0, b.run ? 1.5 + .75 * Math.sin(ph * 2) : .8); foot(16, b.run ? 1.5 - .75 * Math.sin(ph * 2) : .65); g.globalAlpha = 1;
  const y0 = lerp(-42, -90, sw), y1 = lerp(30, 2, sw), belly = [[0, top], [.42, body], [.84, mix3(shade, cool, .5)], [1, mix3(shade, L.mid, .25)]];
  g.fillStyle = fine ? grad(0, y0, 0, y1, ...belly) : css(body); shape(BODY_F, BODY_S, sw); g.fill();
  if (fine && b.s > .3) MAT.fill('plume', {a: .2, s: .6});
  g.save(); g.clip(); g.fillStyle = fine ? css(cool, .22 * sw) : css(shade, .5); g.beginPath(); if (fine) g.ellipse(76, -22, 34, 46, 0, 0, TAU); else g.ellipse(lerp(-24, -10, sw), lerp(38, 8, sw), 126, lerp(26, 34, sw), 0, 0, TAU); g.fill(); g.restore();
  const n = b.neck, X = (f0, f1, w) => lerp(lerp(f0, f1, n), w, sw), hx = X(216, 138, 80), hy = X(-40, -140, -186);
  const neck = (dx, dy) => { g.beginPath(); g.moveTo(lerp(66, 64, sw) + dx, lerp(-12, -40, sw) + dy); g.bezierCurveTo(X(110, 118, 112) + dx, X(-12, -26, -76) + dy, X(160, 92, 50) + dx, X(-24, -112, -126) + dy, lerp(hx - 6, 72, sw) + dx, lerp(hy + 2, -178, sw) + dy); g.stroke(); };
  g.strokeStyle = css(body); g.lineWidth = lerp(23, 25, sw); neck(0, 0);
  if (fine) { const up = Math.max(n, sw); for (const [d, w, a] of [[5, 14, .2], [8, 8, .28], [10, 4, .3]]) { g.strokeStyle = css(cool, a); g.lineWidth = w; neck(-d * up, d * .8 * (1 - up)); } }      // 脖子立着时暗在背后，伸平了暗在下面
  g.save(); g.translate(hx, hy); g.rotate(lerp(-.1 + .15 * n, .12, sw));
  g.fillStyle = css(body); g.beginPath(); g.ellipse(0, 0, 21, 14.5, 0, 0, TAU); g.fill();
  g.fillStyle = '#e9b63a'; g.beginPath(); g.moveTo(12, -9); g.lineTo(34, -3); g.lineTo(34, 7); g.lineTo(12, 9); g.fill();
  g.fillStyle = '#1c1d24'; g.beginPath(); g.moveTo(30, -5); g.lineTo(53, 2); g.lineTo(51, 8); g.lineTo(30, 8); g.fill();
  if (fine) { g.fillStyle = grad(0, -2, 0, 15, [0, cool, 0], [1, cool, .6]); g.beginPath(); g.ellipse(0, 0, 21, 14.5, 0, 0, TAU); g.fill();
    g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.ellipse(24, -4, 9, 1.4, .24, 0, TAU); g.fill(); g.strokeStyle = 'rgba(16,16,24,.5)'; g.lineWidth = 1.1; g.beginPath(); g.moveTo(14, 5); g.lineTo(51, 5); g.stroke();
    g.fillStyle = '#1c1d24'; g.beginPath(); g.arc(9, -3, 2.8, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(9.9, -4, .9, 0, TAU); g.fill(); }
  g.restore();
  { const d = ramp(e1, -.15, .35) * (1 - sw); wing(true, mix3(body, under, d), d); }
}
function drawBird(t, L, b, up) {                   // up：1 画本身，-1 给倒影用：不带细节、不随波升降
  const ph = TAU * beat(b.ph, t);
  g.save(); g.translate(b.x, up > 0 ? b.y + (b.mode === 'swim' ? 1 : b.sw) * swell(b.x, b.yw, t) * Math.min(1, b.s * 1.4) : b.y); g.scale(b.s, b.s);
  if (b.mode === 'swim') { if (b.tilt) g.rotate(TILT * b.tilt); const d = up > 0 && b.s > .2, w = b.wing;
    if (w > .02) fly(L, {sw: 1, wing: w, neck: 1, gear: 1, amp: 1, bias: 0, s: b.s}, ph, d);                       // 张着翅膀浮着：和飞着的是同一种画法，羽毛不会突然没了
    if (w < .4) { g.globalAlpha = 1 - ramp(w, .02, .4); swanSwim(L, b.pose, d, 0, 0); g.globalAlpha = 1; } }      // 背上收拢的羽毛淡出淡入
  else { g.rotate(b.pitch * Math.PI / 180); fly(L, b, ph, up > 0 && b.s > .2); }
  g.restore();
}

// ---- 涟漪和水花：每只起飞踩三四脚，触水一下。越远越小 ----
const stepsOf = a => a === LEAD ? 6 : 4, stepAt = (a, i) => a.tt + .1 + i * .2;      // 起跑踩几脚、每一脚什么时候落在水上
const SRC = [];
BIRDS.forEach((a, n) => {
  if (a.off) return;                               // 画面外起落的，看不见水花
  const u = a.s / .82, lead = a === LEAD;
  if (a.tt < 90) for (let i = 0; i < stepsOf(a); i++) { const ts = stepAt(a, i); SRC.push({t0: ts, x: flight(a, ts).x - 16 * a.s, y: a.py, a: (lead ? .07 : .045) * (1 - i / 9), u, k: .9 - i / 12, n: lead ? 26 : a.s > .3 ? 14 : 7, seed: 800 + n * 20 + i}); }
  SRC.push({t0: a.tl, x: a.px - .3 * a.V * SLIDE, y: a.py, a: lead ? .1 : .05, u, k: lead ? 1.4 : 1, n: lead ? 70 : a.s > .3 ? 26 : 12, seed: 1400 + n * 20});
  for (let i = 1; i <= (lead ? 4 : 2); i++) { const ts = a.tl + i * .15; SRC.push({t0: ts, x: actor(a, ts).x - 30 * a.s, y: a.py, a: .03, u, k: .75 - i / 8, n: lead ? 22 : 8, seed: 1401 + n * 20 + i}); }
});

// 一粒粒有大小的水珠：大的少、小的多，飞得快的被拉长一点；水面上留一层薄薄的、碎的白沫，慢慢散开
function spray(s, age, L) {
  if (age < 0 || age > 1.6) return;
  const u = s.u, M = 160 * u, lit = mix3(L.snow, WHITE3, .8), dim = mix3(L.shade, L.snow, .45), fo = clamp(1 - age / 1.6), R = (12 + 46 * Math.sqrt(age)) * u * s.k;
  g.fillStyle = css(lit, .5 * fo * fo); g.beginPath();
  for (let i = 0; i < 9; i++) { const a = TAU * rnd(i, s.seed + 5), d = R * Math.sqrt(rnd(i, s.seed + 6)), r = R * lerp(.1, .3, rnd(i, s.seed + 7)) * (.5 + .5 * fo), x = s.x + Math.cos(a) * d * 1.25, y = s.y + Math.sin(a) * d * .3; g.moveTo(x + r, y); g.ellipse(x, y, r, r * .26, 0, 0, TAU); }
  g.fill(); if (age > 1.2) return;
  const small = [], big = [];
  for (let i = 0; i < s.n * 1.4; i++) {
    const a = Math.PI * (.52 + .36 * rnd(i, s.seed)), v = M * (.9 + 2.1 * rnd(i, s.seed + 1) ** 1.6) * s.k, vx = Math.cos(a) * v * (rnd(i, s.seed + 3) < .25 ? -1 : 1) * .7, v0 = -Math.sin(a) * v, vy = v0 + 9.8 * M * age, x = s.x + vx * age, y = s.y + v0 * age + 4.9 * M * age * age;
    if (y > s.y + 2) continue;
    const r = Math.max(.7, (1 + 4.2 * rnd(i, s.seed + 2) ** 3) * Math.max(.6, u)) * clamp(1.5 - age); (r > 1.6 ? big : small).push([x, y, r, Math.atan2(vy, vx), 1 + Math.min(.9, Math.hypot(vx, vy) / 420)]);
  }
  const dots = (list, c, k, o) => { g.fillStyle = c; g.beginPath(); list.forEach(([x, y, r, a, e]) => { const X = x - o * r, Y = y - o * r; g.moveTo(X + r * e * k * Math.cos(a), Y + r * e * k * Math.sin(a)); g.ellipse(X, Y, r * e * k, r * k, a, 0, TAU); }); g.fill(); };
  dots(small, css(lit, .85), 1, 0); dots(big, css(dim, .85), 1, 0); dots(big, css(lit, .95), .62, .25);          // 大水珠下面暗、左上亮
}

// ---- 画出来的水纹。平静的水只有稀疏的横线；鸟碰到的地方才有弧、环和浪 ----
const flat = y => lerp(.13, .3, clamp((y - HY) / 800));                    // 水面上的圆在这一行压得多扁
const cyc = (t, n, v) => Math.sin(TAU * (t * n / T + v));                  // 38 秒里走 n 个整圈
// 平水上的横线，几笔一组：远处细、短、密，近处长、粗、少，微微弯。片名和它的倒影那一块不放
const CALM = []; {
  const put = (n, y0, y1, len, w, seed, pw = 1) => { for (let i = 0; i < n; i++) { const y = lerp(y0, y1, Math.pow((i + rnd(i, seed)) / n, pw)), x = W * fract(i * .618 + .35 * rnd(i, seed + 1)), l = len * lerp(.6, 1.5, rnd(i, seed + 2)), m = 1 + Math.floor(rnd(i, seed + 3) * 2.99), gy = (y - HY) * .035 + 3;
    for (let j = 0; j < m; j++) { const Y = y + gy * j, X = x + l * (j ? (rnd(i * 7 + j, seed + 4) - .5) * 1.1 : 0); if (Y > 1300 && Y < 1680 && X - l * .5 < 740) continue;
      CALM.push({x: X, y: Y, l: l * [1, .55, .32][j], w: w * [1, .75, .6][j] * lerp(.75, 1.2, rnd(i, seed + 5)), v: rnd(i * 5 + j, seed + 6), n: 3 + Math.floor(5 * rnd(i * 3 + j, seed + 7))}); } } };
  put(40, 1012, 1105, 62, 1.8, 510, 1.3); put(12, 1110, 1290, 130, 3.4, 530); put(7, 1310, 1500, 210, 5.2, 550); put(9, 1570, 1905, 330, 8.5, 570);
}
function drawCalm(t, C) {
  for (const c of CALM) { const x = c.x + (4 + c.l * .05) * cyc(t, c.n, c.v), l = c.l * (1 + .12 * cyc(t, c.n + 2, c.v + .4)), w = c.w * (.72 + .28 * cyc(t, c.n + 1, c.v * 3)), bend = c.l * lerp(.01, .032, fract(c.v * 5.3)), at = d => u => [x + l * (u - .5) + d * 3, c.y + d + bend * (1 - (2 * u - 1) ** 2)];
    inkLine(at(w * 1.35), w * 1.4, c.v, C.dark, .5); inkLine(at(0), w, c.v, C.lit, .38); }
}
// 一只浮着的鸟身边：两道往外慢慢走的弧，一道走到头，另一道正走到一半。只在朝着人的半边，不闭合
function drawHalo(x, y, s, v, t, C, wet) {
  if (s < .1) return; const n = 5 + Math.floor(v * 2.99);
  for (let j = 0; j < 2; j++) { const k = fract(t * n / T + v + j * .43), r = 98 * s * lerp(1.22, 2.05, k), a0 = lerp(8, 58, fract(v * 7 + j * .5)), len = lerp(62, 96, fract(v * 13 + j * .3));
    inkArc(x, y + 3 * s, r, flat(y) * .95, j ? [[a0 + 38, a0 + 38 + len * .8]] : [[a0, a0 + len], [a0 + len + 12, a0 + len + 34]], 9 * s * Math.sin(Math.PI * Math.pow(k, .7)) * wet, v + j * .3, C, .62); }
}
// 贴着肚子的水线：两头翘、中间往下鼓，跟着水轻轻起伏。暗的一道盖住身子平直的底边，外面挨着一道断开的亮线
function hull(x, y, s, dir, v, t, C, wet) {
  if (wet < .02) return; const n = 9 + Math.floor(v * 5), Y = u => y + s * (8 - 23 * Math.abs(u) ** 2.4 + 1.8 * Math.sin(TAU * (u * .9 + t * n / T + v))), X = u => x + dir * s * (-9 + 112 * u), N = 26, pt = i => i / N * 2 - 1;
  g.fillStyle = css(C.deep, .86 * wet); g.beginPath(); for (let i = 0; i <= N; i++) g.lineTo(X(pt(i)), Y(pt(i)));
  for (let i = N; i >= 0; i--) { const u = pt(i); g.lineTo(X(u), Y(u) + s * (3.5 + 15 * u * u) * (1 - u ** 8) + .4); } g.closePath(); g.fill();
  if (s < .1) return;
  const low = (a, b) => k => { const u = lerp(a, b, k); return [X(u * 1.06), Y(u) + s * (10 + 15 * u * u) + .8]; }, d = .1 * cyc(t, n - 3, v), w = Math.max(1, 5.5 * s);
  inkLine(low(-.98, -.3 + d), w * .8, v, C.lit, .8 * wet); inkLine(low(-.16 + d, 1), w, v + .5, C.lit, .85 * wet);
}
// 踩水留下的一串环、触水的浪。A：每只鸟一条，steps 是它的脚印
const TRACK = BIRDS.filter(a => !a.off).map((a, n) => ({a, v: rnd(n, 641), steps: a.tt > 90 ? [] : Array.from({length: stepsOf(a)}, (_, i) => { const t0 = stepAt(a, i), b = flight(a, t0); return {t0, x: b.x - 16 * a.s, y: a.py + (i % 2 ? 1 : -1) * 20 * a.s, k: 1 - .07 * i, v: rnd(i + n * 9, 642)}; })}));
const RL = 4.6, WL = 4.2;                          // 脚印环、落水的浪各留几秒
function drawTracks(t, C) {
  for (const {a, v, steps} of TRACK) { const s = a.s, q = flat(a.py), qr = q * 1.35, far = s < .2;
    const on = steps.map(e => ({...e, age: since(t, e.t0)})).filter(e => e.age < RL).map(e => ({...e, x: e.x - 110 * s * (1 - Math.exp(-e.age * 1.2)), r: s * e.k * (20 + 112 * Math.pow(e.age, .68))}));
    on.forEach((e, i) => { const f = 1 - e.age / RL, w = s * 18 * e.k * Math.pow(f, 1.1) * clamp(e.age / .08);
      const wf = (u, x, y) => { let k = 1; on.forEach((o, j) => { if (j > i) k = Math.min(k, .06 + .94 * ramp(Math.hypot(x - o.x, (y - o.y) / qr) / o.r, .8, 1.08)); }); return k; };      // 后踩的压在先踩的上面，像鱼鳞，一只只脚印分得开。水往后蹬，所以环也慢慢往后退
      inkArc(e.x, e.y, e.r, qr, far ? [[20 + 30 * e.v, 150]] : [[-8 + 22 * e.v, 142 + 30 * e.v], [186 + 20 * e.v, 256 + 24 * e.v], [286 + 20 * e.v, 340 + 12 * e.v]], Math.min(w, e.r * .2), e.v, C, .85, wf); });
    const age = since(t, a.tl); if (age >= WL) continue;                   // 落水：胸前推开一道弓形浪，两臂往后张；身后拖几道亮痕
    const f = 1 - age / WL, x0 = a.px - .3 * a.V * SLIDE, sl = clamp(age / SLIDE), x1 = a.px - .3 * a.V * SLIDE * Math.pow(1 - sl, 3), W0 = s * 19 * Math.pow(f, 1.2) * clamp(age / .06);
    for (let j = 0; j < (far ? 1 : 2); j++) { const g1 = age - j * .28; if (g1 <= 0) continue; const xf = x1 + s * (106 + 62 * g1) - j * 34 * s, A = s * (52 + 190 * Math.pow(g1, .6)) * (1 - .22 * j), Lb = s * (110 + 215 * Math.pow(g1, .75)), w = W0 * (j ? .5 : 1) * clamp(g1 / .1);
      const bow = (m0, m1, k) => u => { const m = lerp(m0, m1, u); return [xf - k - Lb * Math.pow(Math.abs(m), 1.7), a.py + 3 * s + (A - k * .6) * m * q * 1.15]; };
      for (const [m0, m1, z] of j ? [[.1, .82, .9], [-.7, -.16, .7]] : [[-.22, .64, 1], [.7, .96, .6], [-1, -.3, .7]]) { inkLine(bow(m0, m1, w * 1.7), w * 1.6 * z, v + j * .3, C.dark, .7); inkLine(bow(m0, m1, 0), w * z, v + j * .3, C.lit, .9); } }
    const tail = x1 - 96 * s, len = tail - x0 + s * (150 + 60 * age);
    for (let j = 0; j < (far ? 1 : 4); j++) { const dy = s * [3, 15, -9, 25][j] * (1 + .35 * age), l = len * [1, .72, .6, .4][j], xe = tail - s * [0, 26, 14, 70][j] + s * 26 * j * .2, w = Math.min(W0 * [.9, .7, .5, .5][j], l * .045), at = d => u => [xe - l * (1 - u), a.py + dy + d + Math.min(2.2 * s, l * .006) * Math.sin(TAU * (u * 1.8 + v + j * .3 - age * .35))];
      inkLine(at(w * 1.3), w * 1.4, v + j * .27, C.dark, .6, 24); inkLine(at(0), w, v + j * .27, C.lit, .9, 24); }
  }
}

// 水被踩动、推动的时候，那只鸟的倒影横着断成几截：几片水色的梭形慢慢滑过去，水静下来就合上。b 是它这一刻的样子
function drawBreak(a, b, v, t, C) {
  if (b.s < .2) return; const run = t < 20 ? ramp(t, a.tt + .05, a.tt + .4) * (1 - ramp(t, a.tt + 1.6, a.tt + 2.6)) : ramp(t, a.tl, a.tl + .25) * (1 - ramp(since(t, a.tl), .9, 2.4)); const low = 1 - ramp((b.yw - b.y) / b.s, 70, 190); if (run * low < .02) return;      // 飞高了没有倒影，也就没有可断的
  for (let i = 0; i < 8; i++) { const y = b.yw + b.s * (24 + 27 * i + 5 * rnd(i, 655)), l = b.s * lerp(170, 330, rnd(i, 651)), x = b.x + b.s * ((rnd(i, 652) - .4) * 210 + 34 * Math.sin(TAU * (t * 26 / T + rnd(i, 653)))), w = b.s * lerp(10, 17, rnd(i, 654)) * run * low, at = d => u => [x + l * (u - .5), y + d + .018 * l * (1 - (2 * u - 1) ** 2)];
    inkLine(at(0), w, v + i * .3, mix3(C.deep, C.mid, .55), .85); if (i % 3 === 0) inkLine(at(-w * .7), w * .3, v + i * .3, C.lit, .7); }
}

// ---- 一直留在湖上的十几只：让人看出湖空了，但没有死 ----
const STAY = [];
for (let i = 1; STAY.length < 13 && i < 900; i++) {
  const y = lerp(HY + 22, 1880, Math.pow(rnd(i, 41), 1.7)), x = rnd(i, 42) * 1160 - 40, s = sizeAt(y);
  if (y > 1080 && y < 1400) continue;                               // 近景、中景的水面留给起落的那几只
  if (inTag(x, y) || inTitle(x, y, s) || STAY.some(f => f.y > 1400) && y > 1400) continue;
  if (BIRDS.some(f => Math.abs(f.py - y) < 60 * s + 8 && Math.abs(f.px - x) < 300 * s) || STAY.some(f => Math.abs(f.y - y) < 70 * s + 8 && Math.abs(f.x - x) < 300 * s)) continue;
  if (y > 1200 && (x < 150 * s + 24 || x > W - 150 * s - 24)) continue;                              // 近处的大鸟要么整只在画面里，要么不要
  STAY.push({x, y, s, dir: rnd(i, 43) < .6 ? 1 : -1, ph: rnd(i, 44), dip: rnd(i, 45) < .35, n: 1 + Math.floor(rnd(i, 46) * 3)});
}
function drawLake(t, L) {
  drawSky(L, t);
  skein(t, L, (t - 4.6) / 5.2, 850, .17, 7, 301);                          // 先飞起来的已经在远处排成队
  skein(t, L, (t - 31) / 5, 900, .16, 9, 321);                             // 傍晚从远处回来的
  drawRange(L, HY, false);
  glowAt(mix3(L.low, L.mid, .4), .2, 540, HY - 30, 760, 46, 1.4);          // 水平线上一层薄雾
  const list = STAY.map(f => { const w = Math.max(0, Math.sin(TAU * (f.n * t / T + f.ph))); return {z: f.y, f, v: f.ph, pose: f.dip ? w * w : .12 * w, x: f.x + 5 * f.s * Math.sin(TAU * (t / T + f.ph))}; })
    .concat(BIRDS.concat(PASSERS).map(a => { const b = a.dur ? passer(a, t) : actor(a, t); return b && {z: b.yw, a, v: a.v ??= rnd(Math.round(a.px || 0), 640), b: Object.assign(b, {ph: a.ph})}; }).filter(Boolean)).sort((a, b) => a.z - b.z);
  beginMirror(HY, () => mirrorRange(L, HY));
  for (const it of list) { if (!it.b) { mirrorSwim(it.x, it.f.y, it.f.s, it.f.dir, L, it.pose); continue; }
    const b = it.b, h = Math.max(0, b.yw - b.y) / b.s, a = .85 * (1 - ramp(h, 80, 270));      // 只有贴着水面起跑、落水的有倒影；飞高了就散没了
    if (a > .01) reflect(b.x - 290 * b.s, b.x + 290 * b.s, b.y - 300 * b.s, b.yw, () => drawBird(t, L, b, -1), {spread: lerp(.16, .26, clamp(h / 270)), a}); }
  mirrorTitle();
  endMirror(HY, t, L, {deep: mix3(L.top, [12, 26, 54], .5), rk: [.5, .97], haze: mix3(L.mid, L.low, .7), hazeA: .45, hazeL: 26, fuzz: [5, .028], tint: mix3(L.mid, WHITE3, .55), sources: SRC, wave: .04, rip: [1.6, 2.6, 0]});
  const C = {lit: mix3(mix3(L.mid, L.low, .35), WHITE3, .42), dark: mix3(L.top, [10, 20, 48], .6), deep: mix3(L.top, [12, 22, 50], .45), mid: mix3(L.top, L.mid, .3)};
  drawCalm(t, C); for (const it of list) if (it.a && !it.a.dur) drawBreak(it.a, it.b, it.v, t, C); drawTracks(t, C);
  const inWater = it => { const q = it.b || it.f, home = it.b || it.f; return {x: it.b ? q.x : it.x, y: (it.b ? q.yw : q.y) + swell(home.x, it.b ? q.yw : q.y, t) * (it.b ? Math.min(1, q.s * 1.4) : q.s), s: q.s, v: it.v, dir: it.b ? 1 : it.f.dir, wet: it.b ? (q.mode === 'swim' ? 1 : q.sw ** 2) : 1}; };
  for (const it of list) { const p = inWater(it); if (p.wet > .02) drawHalo(p.x, p.y, p.s, p.v, t, C, it.b ? p.wet * (1 - (it.b.wing ?? 1)) : 1); }
  for (const it of list) {
    const q = it.b || it.f, x = it.b ? q.x : it.x, wet = it.b ? (q.mode === 'swim' ? 1 : q.sw) : 1; if (wet > .02 && q.s > .06) seat(x, it.b ? q.yw : q.y, 98 * q.s, .5 * wet, mix3(L.top, [12, 20, 46], .5));
    const p = inWater(it), line = () => q.s > .06 && hull(p.x, p.y, p.s, p.dir, p.v, t, C, p.wet);
    if (it.b) { drawBird(t, L, it.b, 1); line(); continue; }
    const f = it.f; g.save(); g.translate(it.x, f.y + swell(f.x, f.y, t) * f.s); g.scale(f.s * f.dir, f.s); swanSwim(L, it.pose, f.s > .22); g.restore(); line();
  }
  SRC.forEach(s => spray(s, since(t, s.t0), L));
}
const light = t => t < 20 ? mixL(BLUE, DAWN, ramp(t, 0, 6.6)) : mixL(DUSK, BLUE, ramp(t, 32.4, 36));
const S = {light, deep: [22, 36, 66], draw(u, t) { drawLake(t, light(t)); drawTitle(); }};

// ======== 动作时刻表（给声音用，不影响画面）。时刻都从上面画动画的常量和函数算 ========
const rd = v => +v.toFixed(3), poseOf = (a, t) => a.dur ? passer(a, t) : actor(a, t);
// 镜头抬起、落下时整幅画往下挪了多少（和 main.js 的 join 同一条式子；只拿来判断看不看得见）
const camera = t => { for (const c of [CUT[1], CUT[4]]) { const k = (t - c + HALF) / (2 * HALF); if (k > 0 && k < 1) return (k < .5 ? ease(k * 2) : 1 - ease(k * 2 - 1)) * (H + 800); } return 0; };
const reach = b => { const p = (b.pitch || 0) * Math.PI / 180, f = b.mode === 'fly'; return [b.x + b.s * (f ? -152 : -120) * Math.cos(p), b.x + b.s * (f ? 269 * Math.cos(p) + 38 * Math.sin(p) : 134)]; };      // 尾巴尖、嘴尖
const seen = (a, t) => { const b = poseOf(a, t); if (!b || (t > CUT[1] && t < CUT[4])) return false; const [x0, x1] = reach(b); return x1 > 0 && x0 < W && b.y + camera(t) < H; };
const flip = (f, a, z) => { const v = f(a); for (let i = 0; i < 30; i++) { const m = (a + z) / 2; f(m) === v ? a = m : z = m; } return z; };      // a、z 之间 f 变号的那一刻
const spans = (f, a, z) => { const o = []; let s = f(a) ? a : null; for (let t = a; t < z - 1e-9; t += .01) { const u = Math.min(z, t + .01); if (f(t) !== f(u)) { const c = flip(f, t, u); if (s === null) s = c; else { o.push([s, c]); s = null; } } } if (s !== null) o.push([s, z]); return o; };
const at = (a, t) => { const b = poseOf(a, t); return b ? {x: rd(clamp(b.x / W)), near: rd(clamp(b.s / PASSERS[0].s1))} : {}; };                    // near：画出来有多大，掠过镜头那只最大时算 1
const footUp = a => { const f = t => { const b = flight(a, t), p = b.pitch * Math.PI / 180; return b.y + b.s * (-30 * Math.sin(p) + lerp(12, 76, b.gear) * Math.cos(p)) < b.yw; }; let t = a.tt + JOIN; while (!f(t) && t < a.tt + 3) t += .01; return flip(f, t - .01, t); };      // 离水：脚往下伸到头也够不到水面
const downs = (ph, a, z) => { const o = []; for (let k = Math.ceil(beat(ph, a) - .5); (k + .5 - ph) / FLAP_HZ <= z; k++) o.push((k + .5 - ph) / FLAP_HZ); return o; };      // 每一下往下扇到正中的时刻
const shown = (a, t) => seen(a, t) ? {} : {drawn: false};
const FLYERS = BIRDS.filter(a => a.tt < 90), isFar = a => !a.off && a.s < .2;
const nameOf = a => a === LEAD ? ['lead', '领头那只'] : a.off ? (n => ['flock' + n, '画面外飞来的第 ' + n + ' 只'])(FLYERS.filter(b => b.off).indexOf(a) + 1) : isFar(a) ? (n => ['far' + n, '远处第 ' + n + ' 只'])(FLYERS.filter(isFar).indexOf(a) + 1) : ['near' + BIRDS.indexOf(a), '近处第 ' + BIRDS.indexOf(a) + ' 只'];
// 扇翅记成一段：第 k 下在 start + k / hz，一共 beats 下
const flaps = (id, what, who, a, from, to, u0) => { const d = downs(a.ph, from, to); return d.length < 2 ? [] : [[id, what, d[0] - u0, d[d.length - 1] - u0, {who, hz: FLAP_HZ, beats: d.length, ...at(a, d[0]), xEnd: at(a, d[d.length - 1]).x}]]; };
const group = (id, what, list, f, u0) => { if (!list.length) return []; const e = list.map(a => [f(a), a]).sort((m, n) => m[0] - n[0]), mean = k => rd(e.reduce((v, [t, a]) => v + at(a, t)[k], 0) / e.length);
  return [[id, what, e[0][0] - u0, e[e.length - 1][0] - u0, {n: e.length, each: e.map(([t]) => rd(t)), xs: e.map(([t, a]) => at(a, t).x), x: mean('x'), near: mean('near')}]]; };
function morning() {
  const o = [], u0 = CUT[0], end = CUT[1];
  o.push(['lake_lead_open', '领头那只张开翅膀', LEAD.tt - LEAD.prep, LEAD.tt - LEAD.prep + OPEN, {who: '领头那只', ...at(LEAD, LEAD.tt - LEAD.prep)}], ['lake_lead_hold', '翅膀举着停住', LEAD.tt - LEAD.prep + OPEN, LEAD.tt, {who: '领头那只', ...at(LEAD, LEAD.tt - .01)}]);
  BIRDS.filter(a => a.tt < 90 && !a.off && !isFar(a)).forEach(a => { const [id, who] = nameOf(a);
    if (a !== LEAD) o.push([`lake_${id}_open`, '张开翅膀', a.tt - a.prep, a.tt - a.prep + OPEN, {who, ...at(a, a.tt - a.prep)}]);
    o.push([`lake_${id}_run`, '起跑', a.tt, null, {who, ...at(a, a.tt)}]);
    for (let i = 0; i < stepsOf(a); i++) { const t = stepAt(a, i); o.push([`lake_${id}_step${i + 1}`, '踩水，溅起水花', t, null, {who, ...at(a, t), ...shown(a, t)}]); }
    const up = footUp(a); o.push([`lake_${id}_lift`, '离水', up, null, {who, ...at(a, up), ...shown(a, up)}]); });
  FLYERS.concat(PASSERS).forEach(a => { const far = isFar(a), ps = !!a.dur, [id, who] = ps ? ['pass', '贴着镜头掠过去的那只'] : nameOf(a);
    const from = ps ? a.t0 : a.tt; spans(t => seen(a, t), from, end - 1e-6).forEach(([s, z], i) => { const tag = i ? '_' + (i + 1) : '';
      if (a.off || ps) o.push([`lake_${id}_in${tag}`, '从左边飞进画面', s, null, {who, ...at(a, s)}]);
      if (a === LEAD) downs(a.ph, s, z).forEach((t, k) => o.push([`lake_lead_flap${k + 1}`, '翅膀往下扇', t, null, {who, ...at(a, t)}]));
      else if (!far || a.sT >= .2) o.push(...flaps(`lake_${id}_flaps${tag}`, '扇翅，每一下往下扇的时刻从起到止均匀排开', who, a, s, z, u0));
      const b = poseOf(a, z - 1e-4), cam = b && reach(b)[0] < W - 1;
      if (!far) o.push([`lake_${id}_out${tag}`, cam ? '镜头抬起，留在画面下方外' : '从右边飞出画面', z, null, {who, ...at(a, z - 1e-4)}]); }); });
  const far = FLYERS.filter(isFar), L = far.filter(a => a.yT), R = far.filter(a => !a.yT);
  for (const [k, w, l] of [['farL', '左边远处的小鸟', L], ['farR', '右边远处的小鸟', R]]) o.push(...group(`lake_${k}_run`, w + '一只只起跑，each 是每只的时刻', l, a => a.tt, u0), ...group(`lake_${k}_lift`, w + '一只只离水，each 是每只的时刻', l, footUp, u0));
  const left = far.map(a => [a, spans(t => seen(a, t), a.tt, end - 1e-6)[0][1]]).filter(([a, z]) => reach(flight(a, z - 1e-4))[0] > W - 1), when = new Map(left);
  o.push(...group('lake_far_out', '远处的小鸟一只只从右边飞出画面，each 是每只的时刻', left.map(([a]) => a), a => when.get(a) - 1e-4, u0));
  return o;
}
function evening() {
  const o = [], u0 = CUT[4], home = BIRDS.filter(a => a.tt < 90 && !a.off);
  home.filter(a => !isFar(a)).forEach(a => { const last = a === LEAD, [id0, who0] = nameOf(a), id = last ? 'last' : id0, who = last ? '最后落水的领头那只' : who0, m = (k, w, s0, z) => { const v = z === null ? null : spans(t => seen(a, t), Math.max(s0, u0 + 1e-6), z)[0], s = v ? v[0] : s0;      // 有起止的，从看得见的那一刻算起
      o.push([`lake_${id}_${k}`, w, s - u0, z === null ? null : z - u0, {who, ...at(a, s), ...(v ? s > s0 + .001 ? {cutIn: true} : {} : shown(a, s))}]); };
    const sp = spans(t => seen(a, t), u0 + 1e-6, a.tl - GLIDE)[0]; if (sp) o.push(...flaps(`lake_${id}_homeflaps`, '飞回来扇翅，每一下往下扇的时刻从起到止均匀排开', who, a, sp[0], sp[1], u0));
    m('glide', '撑开翅膀滑下来，不再扇', a.tl - GLIDE, a.tl); m('touch', last ? '最后一只触水' : '触水', a.tl, null); m('slide', '在水上滑行，慢下来', a.tl, a.tl + SLIDE); m('fold', '收翅', a.tl + FOLD[0], a.tl + FOLD[1]); });
  const far = home.filter(isFar), vis = far.filter(a => seen(a, a.tl)), hid = far.filter(a => !seen(a, a.tl));
  o.push(...group('lake_far_touch', '远处的小鸟一只只触水，each 是每只的时刻', vis, a => a.tl, u0), ...group('lake_far_touch_hidden', '远处的小鸟触水，那一刻在画面外', hid, a => a.tl, u0).map(e => (e[4].drawn = false, e)));
  return o;
}
shot(0, {...S, moments: morning}); shot(4, {...S, moments: evening});
})();
