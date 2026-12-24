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
const FLAP0 = (tt, j) => .25 - FLAP_HZ * tt + j;   // 开始助跑时翅膀正举在最高处，第一下就是往下扇
const LEAD = {px: 250, py: 1216, s: .47, tt: 1.72, tl: 35.5, prep: .82, ph: FLAP0(1.72, 0), V: 290, sT: .86, yT: 838};
const BIRDS = [LEAD];
// TP 那一刻的队形：三层，每层一行，近大远小、近低远高，都往右上斜；同一层里前后隔开一个身子，看得见间隙
const LAYERS = [
  {s: .25, v: .9, x0: 745, dx: 128, n: 8, y: x => 772 + .25 * (800 - x), j: 22},
  {s: .4, v: .97, x0: 590, dx: 196, n: 5, y: x => 868 + .2 * (800 - x), j: 26},
  {s: .6, v: 1.05, x0: 455, dx: 315, n: 3, y: x => 992 + .13 * (800 - x), j: 18}];
const SLOTS = LAYERS.flatMap((l, a) => Array.from({length: l.n}, (_, k) => { const x = l.x0 - l.dx * k + l.dx * .22 * (rnd(k, 441 + a) - .5); return {x, y: l.y(x) + l.j * (k % 2 ? 1 : -1) * (.6 + .4 * rnd(k, 446 + a)), s: l.s * lerp(.92, 1.1, rnd(k, 451 + a)), V: 290 * l.v, layer: a}; }));
const startFor = (d, V) => { let lo = 0, hi = 4; for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; V * gone(m) < d ? lo = m : hi = m; } return TP - lo; };      // 要在 TP 飞出 d 这么远，几秒起跑
(() => {
  const back = [[32.5, 5], [33.1, 6], [33.75, 6], [34.2, 5], [34.6, 2]];
  let i = 0; const spots = [];
  while (spots.length < 24 && i < 4000) {
    i++; const y = lerp(HY + 34, 1330, Math.pow(rnd(i, 411), .85)), s = sizeAt(y), x = lerp(-10, 1010, rnd(i, 412));
    if (inTag(x, y) || inTitle(x, y, s)) continue;
    if ([LEAD, ...spots].some(f => Math.abs(f.y - y || f.py - y) < 60 * s + 8 && Math.abs((f.x ?? f.px) - x) < 330 * s)) continue;
    if (Math.abs(y - LEAD.py) < 105 && Math.abs(x - LEAD.px) < 190) continue;                        // 领头那只四周空一点，一眼能找到它
    if (Math.abs(y - LEAD.py) < 26 && x > LEAD.px - 160 && x < LEAD.px + 420) continue;                 // 领头那只前面的水道空着
    spots.push({x, y, s});
  }
  const inn = []; back.forEach(([t0, n]) => { for (let k = 0; k < n; k++) inn.push(t0 + .62 * (k + .7 * rnd(inn.length, 422)) / n); });
  const rankIn = spots.map((_, k) => k).sort((a, b) => rnd(a, 432) - rnd(b, 432));
  // 左边的跟着领头那只起跑，各自去占队形里的一格；右边的等它从头上飞过才一只一只起跑，所以没有谁抢在它前面
  const plan = spots.map(() => null), free = new Set(SLOTS);
  spots.map((p, k) => k).filter(k => spots[k].x < 300).sort((m, n) => spots[n].x - spots[m].x).forEach(k => { const p = spots[k];
    const fit = [...free].filter(o => o.layer < 2 && o.s > p.s * 1.1 && o.s < p.s * 4).map(o => ({o, tt: startFor(o.x - p.x, o.V)})).filter(e => e.o.x > p.x && e.tt > 1.95 && e.tt < 3.1).sort((m, n) => n.o.x - m.o.x)[0];
    if (fit) { free.delete(fit.o); plan[k] = {tt: fit.tt, V: fit.o.V, sT: fit.o.s, yT: fit.o.y}; } });
  let last = 0;
  spots.map((p, k) => k).filter(k => !plan[k]).sort((m, n) => spots[m].x - spots[n].x).forEach((k, n) => { const p = spots[k];
    if (n % 3 === 1) { plan[k] = {tt: 99, V: 190 + 520 * p.s, sT: p.s, yT: null}; return; }                 // 有几只不走，湖上还有活气
    let tt = LEAD.tt; while (LEAD.px + LEAD.V * gone(tt - LEAD.tt) < p.x + 30 && tt < 5.2) tt += .02;
    last = Math.max(tt + .12 * rnd(k, 431), last + .24);
    plan[k] = {tt: last, V: (190 + 520 * p.s) * lerp(.94, 1.12, rnd(k, 434)), sT: p.s * 1.25, yT: null}; });
  spots.forEach((p, k) => BIRDS.push({px: p.x, py: p.y, s: p.s, tl: inn[rankIn.indexOf(k)], prep: .3, ph: FLAP0(plan[k].tt, .1 * rnd(k, 433)), ...plan[k]}));
  // 画面左边外面的水上还有一群，飞进来补满剩下的格子；它们的家在画面外，回来时也落在画面外
  [...free].forEach((o, k) => { const tt = 1.1; BIRDS.push({px: Math.min(-200, o.x - o.V * gone(TP - tt)), py: o.y + 60 + 130 * o.s, s: o.s * .8, tt, tl: 34 + .05 * k, prep: .3, ph: rnd(k, 445), V: o.V, sT: o.s, yT: o.y, off: true}); });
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
const GLIDE = 1.15, SLIDE = 1.35;
const TILT = -.16;                                 // 触水那一刻身子往后仰多少
function landing(a, t) {                           // 撑开翅膀滑下来，脚伸到前面；最后一小段把姿势走到浮着的样子
  const q = a.tl - t, x0 = a.px - .3 * a.V * SLIDE, g1 = 1 - ramp(q, GLIDE - .3, GLIDE + .3), sw = 1 - ramp(q, 0, JOIN);
  const h = 58 * a.s * (1 - sw) + a.V * (.1 * q + .24 * q * q / (q + .8));
  return {mode: 'fly', x: x0 - .9 * a.V * q, y: climb(a.py, h, a.s, 0), yw: a.py, s: a.s, sw, pitch: lerp(lerp(3, -20, 1 - ramp(q, 0, GLIDE)), TILT * 180 / Math.PI, sw), neck: .75 * (1 - ramp(q, 0, .7)), gear: g1, amp: lerp(.95, .16, g1), bias: .5 * g1};
}
function actor(a, t) {
  if (a.off && (t < a.tt || t >= 12)) return null;
  if (t < a.tt) return {mode: 'swim', x: a.px, y: a.py, yw: a.py, s: a.s, wing: ramp(t, a.tt - a.prep, a.tt - a.prep + .3), pose: 0};
  if (t < a.tt + 8 && t < 12) { const b = flight(a, t); return b.x > W + 330 * b.s || b.x < -330 * b.s ? null : b; }
  if (t < a.tl) { const b = landing(a, t); return b.x < -330 * b.s ? null : b; }
  const k = clamp((t - a.tl) / SLIDE);                                     // 触水：撑着翅膀往右滑，慢下来，收翅
  return {mode: 'swim', x: a.px - .3 * a.V * SLIDE * Math.pow(1 - k, 3), y: a.py, yw: a.py, s: a.s, wing: 1 - ramp(t, a.tl + .75, a.tl + 1.3), pose: 0, tilt: 1 - ramp(k, 0, .5)};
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
function drawBird(t, L, b, up) {                   // up：1 画本身，-1 画倒影
  const ph = TAU * (FLAP_HZ * t + b.ph);
  g.save(); g.translate(b.x, up > 0 ? b.y + (b.mode === 'swim' ? 1 : b.sw) * swell(b.x, b.yw, t) * Math.min(1, b.s * 1.4) : 2 * b.yw - b.y); g.scale(b.s, up * b.s);
  if (b.mode === 'swim') { if (b.tilt) g.rotate(TILT * b.tilt); const d = up > 0 && b.s > .2, w = b.wing;
    if (w > .02) fly(L, {sw: 1, wing: w, neck: 1, gear: 1, amp: 1, bias: 0, s: b.s}, ph, d);                       // 张着翅膀浮着：和飞着的是同一种画法，羽毛不会突然没了
    if (w < .4) { g.globalAlpha = 1 - ramp(w, .02, .4); swanSwim(L, b.pose, d, 0, 0); g.globalAlpha = 1; } }      // 背上收拢的羽毛淡出淡入
  else { g.rotate(b.pitch * Math.PI / 180); fly(L, b, ph, up > 0 && b.s > .2); }
  g.restore();
}

// ---- 涟漪和水花：每只起飞踩三四脚，触水一下。越远越小 ----
const SRC = [];
BIRDS.forEach((a, n) => {
  if (a.off) return;                               // 画面外起落的，看不见水花
  const u = a.s / .82, lead = a === LEAD;
  if (a.tt < 90) for (let i = 0; i < (lead ? 6 : 4); i++) { const ts = a.tt + .1 + i * .2; SRC.push({t0: ts, x: flight(a, ts).x - 16 * a.s, y: a.py, a: (lead ? .07 : .045) * (1 - i / 9), u, k: .9 - i / 12, n: lead ? 26 : a.s > .3 ? 14 : 7, seed: 800 + n * 20 + i}); }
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

// ---- 一直留在湖上的十几只：让人看出湖空了，但没有死 ----
const STAY = [];
for (let i = 1; STAY.length < 13 && i < 900; i++) {
  const y = lerp(HY + 22, 1880, Math.pow(rnd(i, 41), 1.7)), x = rnd(i, 42) * 1160 - 40, s = sizeAt(y);
  if (inTag(x, y) || inTitle(x, y, s) || STAY.some(f => f.y > 1400) && y > 1400) continue;
  if (BIRDS.some(f => Math.abs(f.py - y) < 60 * s + 8 && Math.abs(f.px - x) < 300 * s) || STAY.some(f => Math.abs(f.y - y) < 70 * s + 8 && Math.abs(f.x - x) < 300 * s)) continue;
  if (y > 1200 && (x < 150 * s + 24 || x > W - 150 * s - 24)) continue;                              // 近处的大鸟要么整只在画面里，要么不要
  STAY.push({x, y, s, dir: rnd(i, 43) < .6 ? 1 : -1, ph: rnd(i, 44), dip: rnd(i, 45) < .35, n: 1 + Math.floor(rnd(i, 46) * 3)});
}
// 雪山还在晨影里：整座山压暗、偏蓝，天不压，白鸟从山前飞过才看得清。山怎么画是 base.js 的事
function lakeRange(L) {
  drawRange(L, HY, false);
  g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = 'rgb(134,150,188)'; mountainPath(HY, 330, 11); g.fill(); g.restore();
}
// 对岸：一道积雪的矮岸，有厚有薄，几处断开露出暗的土坎；雪面朝天的一侧亮，贴水的一侧沉下去。岸边一丛丛枯芦苇
const bank = x => { const v = vnoise(x * .011, 61) * .6 + vnoise(x * .034, 62) * .4; return 2 + 21 * Math.pow(clamp((v - .2) / .7), 1.3); };
const REEDS = Array.from({length: 230}, (_, i) => { const c = Math.floor(rnd(i, 71) ** 1.6 * 11), x = rnd(c, 72) * 1140 - 30 + (rnd(i, 73) + rnd(i, 74) - 1) * (26 + 90 * rnd(c, 75)); return {x, h: (9 + 21 * rnd(i, 76)) * (.65 + .5 * rnd(c, 77)), d: (rnd(i, 78) - .35) * 9, head: rnd(i, 79) < .3}; });
function shore(L) {
  const mud = mix3(L.dark, L.mid, .1), lit = mix3(L.snow, L.mid, .22), low = mix3(L.shade, L.dark, .35);
  g.fillStyle = css(mud); g.fillRect(0, HY - 9, W, 11);
  const q = g.createLinearGradient(0, HY - 22, 0, HY); q.addColorStop(0, css(lit)); q.addColorStop(.55, css(mix3(lit, L.shade, .4))); q.addColorStop(1, css(low));
  g.fillStyle = q; g.beginPath(); g.moveTo(-10, HY); for (let x = -10; x <= W + 10; x += 6) g.lineTo(x, HY - 2 - bank(x)); for (let x = W + 10; x >= -10; x -= 6) g.lineTo(x, HY - 1 - 3.5 * vnoise(x * .05, 63)); g.closePath(); g.fill();
  MAT.fill('snow', {a: .22, s: 1});
  g.strokeStyle = css(mix3(mud, [96, 78, 70], .35), .85); g.lineCap = 'round';
  for (const k of [0, 1]) { g.lineWidth = k ? 2.8 : 1.3; g.beginPath(); for (const r of REEDS) { if (k && !r.head) continue; const y = HY - 1, X = r.x + r.d, Y = y - r.h; if (k) { g.moveTo(X, Y); g.lineTo(X + r.d * .25 + 1, Y - 5); } else { g.moveTo(r.x, y); g.quadraticCurveTo(r.x + r.d * .2, y - r.h * .6, X, Y); } } g.stroke(); }
}
function drawLake(t, L) {
  drawSky(L, t);
  skein(t, L, (t - 4.6) / 5.2, 850, .17, 7, 301);                          // 先飞起来的已经在远处排成队
  skein(t, L, (t - 31) / 5, 900, .16, 9, 321);                             // 傍晚从远处回来的
  lakeRange(L); shore(L);
  glowAt(mix3(L.low, L.mid, .4), .2, 540, HY - 30, 760, 46, 1.4);          // 水平线上一层薄雾
  const list = STAY.map(f => { const w = Math.max(0, Math.sin(TAU * (f.n * t / T + f.ph))); return {z: f.y, f, pose: f.dip ? w * w : .12 * w, x: f.x + 5 * f.s * Math.sin(TAU * (t / T + f.ph))}; })
    .concat(BIRDS.concat(PASSERS).map(a => { const b = a.dur ? passer(a, t) : actor(a, t); return b && {z: b.yw, b: Object.assign(b, {ph: a.ph})}; }).filter(Boolean)).sort((a, b) => a.z - b.z);
  beginMirror(HY);
  list.forEach(it => it.b ? drawBird(t, L, it.b, -1) : mirrorSwim(it.x, it.f.y, it.f.s, it.f.dir, L, it.pose));
  mirrorTitle();
  endMirror(HY, t, L, {deep: mix3(L.top, [14, 26, 52], .45), rk: [.5, .96], amp: .32, sources: SRC});
  for (const it of list) {
    if (it.b) { drawBird(t, L, it.b, 1); continue; }
    const f = it.f; g.save(); g.translate(it.x, f.y + swell(f.x, f.y, t) * f.s); g.scale(f.s * f.dir, f.s); swanSwim(L, it.pose, f.s > .22); g.restore();
  }
  SRC.forEach(s => spray(s, since(t, s.t0), L));
}
const light = t => t < 20 ? mixL(BLUE, DAWN, ramp(t, 0, 6.6)) : mixL(DUSK, BLUE, ramp(t, 32.4, 36));
const S = {light, deep: [22, 36, 66], draw(u, t) { drawLake(t, light(t)); drawTitle(); }};
shot(0, S); shot(4, S);
})();
