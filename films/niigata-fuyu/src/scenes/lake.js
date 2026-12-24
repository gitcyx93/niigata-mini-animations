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
const LEAD = {px: 250, py: 1216, s: .47, tt: 1.72, tl: 35.5, prep: .82, ph: FLAP0(1.72, 0), V: 290, sT: .86, yT: 840};
const BIRDS = [LEAD];
const bandY = (x, j) => 862 + .3 * Math.max(0, 800 - x) + 150 * (j - .5);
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
  // 左边的跟着领头那只起跑；右边的等它从头上飞过才起跑，所以没有谁抢在它前面
  spots.forEach((p, k) => {
    const left = p.x < 300, r = rnd(k, 431);
    let tt = 2 + .75 * r; if (!left) { tt = LEAD.tt; while (LEAD.px + LEAD.V * gone(tt - LEAD.tt) < p.x + 30 && tt < 5.2) tt += .02; tt = Math.min(tt, 4.75) + .35 * r; }
    const V = left ? 290 * lerp(.94, 1.08, rnd(k, 434)) : (190 + 520 * p.s) * lerp(.94, 1.12, rnd(k, 434)), sT = Math.max(p.s * 1.25, Math.min(p.s * 2.6, lerp(.36, .56, rnd(k, 435))));
    BIRDS.push({px: p.x, py: p.y, s: p.s, tt, tl: inn[rankIn.indexOf(k)], prep: .3, ph: FLAP0(tt, .1 * rnd(k, 433)), V, sT, yT: left ? bandY(p.x + V * gone(TP - tt), rnd(k, 436)) : null}); });
  // 画面左边外面的水上还有一群，飞进来接成斜带的后半截；它们的家在画面外，回来时也落在画面外
  for (let k = 0; k < 17; k++) {
    const X = 610 - 48 * k + 50 * (rnd(k, 441) - .5), V = 290 * lerp(.96, 1.08, rnd(k, 442)), tt = 1.1, sT = lerp(.62, .4, k / 16) * lerp(.85, 1.12, rnd(k, 443)), py = 1130 + 150 * rnd(k, 444);
    BIRDS.push({px: X - V * gone(TP - tt), py, s: sT * .8, tt, tl: 34 + .05 * k, prep: .3, ph: rnd(k, 445), V, sT, yT: bandY(X, (k * .382 + .3) % 1), off: true});
  }
})();
// 从身后飞来、贴着镜头掠过去的一只：等领头那只飞远了才来。起点就在画面外，不回来
const PASSERS = [{t0: 5.75, dur: 1.7, y0: 1080, y1: 870, s0: .74, s1: .94, ph: .6}];
// 高度：往上爬，但在字还没收走之前，翅膀尖不越过 y 640；镜头抬起来以后才放开
const topOf = (yw, s) => Math.max(40, yw - 650 - 215 * s);
const climb = (yw, h, s, t) => { const top = topOf(yw, s); return yw - top * (1 - Math.exp(-h / top)) - 260 * Math.pow(clamp((t - 6.7) / 2), 2) * clamp(h / 200); };
const JOIN = .42;                                  // 浮着的画法和飞着的画法之间，用这么多秒把姿势走完
function flight(a, t) {                            // 助跑、离水、飞走
  const q = t - a.tt, k = clamp(q / RUN), up = Math.max(0, q - RUN * .6), sw = 1 - ramp(q, 0, JOIN);
  const s = lerp(a.s, a.sT, ramp(q, .1, Math.max(2, TP - a.tt))), yw = a.py + 14 * clamp(q / 3);
  let h = (58 * (1 - sw) + 16 * k) * s;
  if (a.yT) { const top = topOf(yw, a.sT), hT = -top * Math.log(1 - clamp((yw - a.yT) / top, .1, .93)); h += Math.max(0, hT - 74 * a.sT) * Math.pow(up / (TP - a.tt - RUN * .6), 1.4); }
  else h += a.V * .78 * up * up / (up + .55);
  return {mode: 'fly', x: a.px + a.V * gone(q), y: climb(yw, h, s, t), yw, s, sw, pitch: (1 - sw) * (-9 - 9 * ramp(q, .5, 1.6) + 7 * ramp(q, 2.2, 3.6)), neck: 1 - ramp(q, .1, 1), gear: 1 - ramp(q, RUN, RUN + .5), amp: 1, bias: 0, run: 1};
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
const swimWing = dx => { const a = [30 + dx, -70], tp = [-110 + dx, -272], b = [-84 + dx, -52]; return [a, ...quad(a, [20 + dx, -190], tp, 16), ...quad(tp, [-96 + dx, -122], b, 20)]; };
const WING_S = [swimWing(0), swimWing(26)];

// ---- 飞行的画法：翅膀分臂和手两节，手比臂慢半拍；斜着看，两只翅膀在任何一拍都看得见 ----
function fly(L, b, ph, fine) {
  const sw = b.sw, body = mix3(L.snow, WHITE3, lerp(.6, .55, sw)), shade = mix3(L.shade, L.snow, lerp(.34, .25, sw)), under = mix3(body, shade, .3);
  const e1 = b.bias + b.amp * (.2 + .74 * Math.sin(ph)), e2 = e1 * .75 + b.amp * .62 * Math.sin(ph - 1.15) + b.bias * .1;
  const wing = (near, col) => {
    const hx = near ? -.3 : .2, hy = near ? .36 : -.22, S = near ? [44, -14] : [52, -20], len = near ? 1 : .9;
    const at = (o, l, e) => [o[0] + l * (Math.cos(e) * hx - .1), o[1] + l * (Math.cos(e) * hy - Math.sin(e))];
    const w = at(S, 112 * len, e1), tp = at(w, 138 * len, e2), tip = [tp[0] - 34, tp[1]];
    const wb = [w[0] - 98, w[1] + 14], rb = [S[0] - 122, S[1] + 12];
    const mid = [(tip[0] + wb[0]) / 2 - 16, (tip[1] + wb[1]) / 2 + 5];
    const pts = [S, ...quad(S, [(S[0] + w[0]) / 2 + 13, (S[1] + w[1]) / 2], w, 8), ...quad(w, [(w[0] + tp[0]) / 2 + 16, (w[1] + tp[1]) / 2], tip, 8)];
    const N = 6, edge = quad(tip, mid, wb, N); let from = tip;              // 后缘：手上六根分开的长羽，臂上平一些
    edge.forEach((to, n) => { const v = 1 - (n + 1) / N, m = [lerp(from[0], to[0], .55), lerp(from[1], to[1], .55)]; pts.push(fine ? [m[0] - 13 * (1 - (1 - v) * .6), m[1] + 2] : m, to); from = to; });
    pts.push(...quad(wb, [(wb[0] + rb[0]) / 2 - 8, (wb[1] + rb[1]) / 2], rb, 8));
    g.fillStyle = col; shape(pts, WING_S[near ? 0 : 1], sw); g.fill();
    if (!fine || !near || sw > .6) return;
    g.strokeStyle = css(shade, .55 * (1 - sw / .6)); g.lineWidth = 2;                      // 覆羽的边、几根羽轴
    g.beginPath(); g.moveTo(S[0] - 62, S[1] + 6); g.quadraticCurveTo((S[0] + w[0]) / 2 - 46, (S[1] + w[1]) / 2 + 6, w[0] - 46, w[1] + 8); g.quadraticCurveTo((w[0] + tip[0]) / 2 - 22, (w[1] + tip[1]) / 2 + 3, lerp(w[0], tip[0], .8), lerp(w[1], tip[1], .8)); g.stroke();
    for (let i = 1; i <= 9; i++) { const u = i / 10, arm = u < .5, j = arm ? u * 2 : u * 2 - 1, A = arm ? [lerp(S[0], w[0], j), lerp(S[1], w[1], j)] : [lerp(w[0], tip[0], j), lerp(w[1], tip[1], j)], B = arm ? [lerp(rb[0], wb[0], j), lerp(rb[1], wb[1], j)] : [lerp(wb[0], tip[0], j), lerp(wb[1], tip[1], j)];
      g.beginPath(); g.moveTo(lerp(A[0], B[0], .52), lerp(A[1], B[1], .52)); g.lineTo(lerp(A[0], B[0], .94), lerp(A[1], B[1], .94)); g.stroke(); }
  };
  g.lineCap = 'round'; g.lineJoin = 'round';
  wing(false, css(shade));
  g.strokeStyle = '#22232b'; g.lineWidth = 8;                              // 脚：收在尾巴下面，或者放下来踩水、伸到前面刹住
  const foot = (dx, a) => { const x0 = -30 + dx, y0 = 18, kx = lerp(-150, x0 + 58 * Math.cos(a), b.gear), ky = lerp(12, y0 + 58 * Math.sin(a), b.gear); g.beginPath(); g.moveTo(lerp(-90, x0, b.gear), lerp(12, y0, b.gear)); g.lineTo(kx, ky); if (b.gear > .5) g.lineTo(kx + 20, ky + 3); g.stroke(); };
  g.globalAlpha = clamp(1.6 - 2 * sw); foot(0, b.run ? 1.5 + .75 * Math.sin(ph * 2) : .8); foot(16, b.run ? 1.5 - .75 * Math.sin(ph * 2) : .65); g.globalAlpha = 1;
  g.fillStyle = css(body); shape(BODY_F, BODY_S, sw); g.fill();
  g.save(); g.clip(); g.fillStyle = css(shade, .5); g.beginPath(); g.ellipse(lerp(-24, -10, sw), lerp(38, 8, sw), 126, lerp(26, 34, sw), 0, 0, TAU); g.fill(); g.restore();
  const n = b.neck, X = (f0, f1, w) => lerp(lerp(f0, f1, n), w, sw), hx = X(216, 138, 80), hy = X(-40, -140, -186);
  g.strokeStyle = css(body); g.lineWidth = lerp(23, 25, sw); g.beginPath(); g.moveTo(lerp(66, 64, sw), lerp(-12, -40, sw)); g.bezierCurveTo(X(110, 118, 112), X(-12, -26, -76), X(160, 92, 50), X(-24, -112, -126), lerp(hx - 6, 72, sw), lerp(hy + 2, -178, sw)); g.stroke();
  g.save(); g.translate(hx, hy); g.rotate(lerp(-.1 + .15 * n, .12, sw));
  g.fillStyle = css(body); g.beginPath(); g.ellipse(0, 0, 21, 14.5, 0, 0, TAU); g.fill();
  g.fillStyle = '#e9b63a'; g.beginPath(); g.moveTo(12, -9); g.lineTo(34, -3); g.lineTo(34, 7); g.lineTo(12, 9); g.fill();
  g.fillStyle = '#1c1d24'; g.beginPath(); g.moveTo(30, -5); g.lineTo(53, 2); g.lineTo(51, 8); g.lineTo(30, 8); g.fill();
  if (fine) { g.beginPath(); g.arc(9, -3, 2.6, 0, TAU); g.fill(); }
  g.restore();
  wing(true, css(mix3(body, under, ramp(e1, -.15, .35) * (1 - sw))));
}
function drawBird(t, L, b, up) {                   // up：1 画本身，-1 画倒影
  const ph = TAU * (FLAP_HZ * t + b.ph);
  g.save(); g.translate(b.x, up > 0 ? b.y + (b.mode === 'swim' ? 1 : b.sw) * swell(b.x, b.yw, t) * Math.min(1, b.s * 1.4) : 2 * b.yw - b.y); g.scale(b.s, up * b.s);
  if (b.mode === 'swim') { if (b.tilt) g.rotate(TILT * b.tilt); const d = up > 0 && b.s > .2; swanSwim(L, b.pose, d, b.wing, 0);
    if (d && b.wing > .02 && b.wing < .4) { g.globalAlpha = 1 - ramp(b.wing, .02, .4); swanSwim(L, b.pose, d, 0, 0); g.globalAlpha = 1; } }      // 背上收拢的羽毛淡出淡入，不突然换掉
  else { g.rotate(b.pitch * Math.PI / 180); fly(L, b, ph, up > 0 && b.s > .3); }
  g.restore();
}

// ---- 涟漪和水花：每只起飞踩三四脚，触水一下。越远越小 ----
const SRC = [];
BIRDS.forEach((a, n) => {
  if (a.off) return;
  const u = a.s / .82, lead = a === LEAD;
  for (let i = 0; i < (lead ? 6 : 4); i++) { const ts = a.tt + .1 + i * .2; SRC.push({t0: ts, x: flight(a, ts).x - 16 * a.s, y: a.py, a: (lead ? .07 : .045) * (1 - i / 9), u, k: .9 - i / 12, n: lead ? 26 : a.s > .3 ? 14 : 7, seed: 800 + n * 20 + i}); }
  SRC.push({t0: a.tl, x: a.px - .3 * a.V * SLIDE, y: a.py, a: lead ? .1 : .05, u, k: lead ? 1.4 : 1, n: lead ? 70 : a.s > .3 ? 26 : 12, seed: 1400 + n * 20});
  for (let i = 1; i <= (lead ? 4 : 2); i++) { const ts = a.tl + i * .15; SRC.push({t0: ts, x: actor(a, ts).x - 30 * a.s, y: a.py, a: .03, u, k: .75 - i / 8, n: lead ? 22 : 8, seed: 1401 + n * 20 + i}); }
});

// ---- 一直留在湖上的十几只：让人看出湖空了，但没有死 ----
const STAY = [];
for (let i = 1; STAY.length < 13 && i < 900; i++) {
  const y = lerp(HY + 22, 1880, Math.pow(rnd(i, 41), 1.7)), x = rnd(i, 42) * 1160 - 40, s = sizeAt(y);
  if (inTag(x, y) || inTitle(x, y, s) || STAY.some(f => f.y > 1400) && y > 1400) continue;
  if (BIRDS.some(f => Math.abs(f.py - y) < 60 * s + 8 && Math.abs(f.px - x) < 300 * s) || STAY.some(f => Math.abs(f.y - y) < 70 * s + 8 && Math.abs(f.x - x) < 300 * s)) continue;
  if (y > 1200 && (x < 150 * s + 24 || x > W - 150 * s - 24)) continue;                              // 近处的大鸟要么整只在画面里，要么不要
  STAY.push({x, y, s, dir: rnd(i, 43) < .6 ? 1 : -1, ph: rnd(i, 44), dip: rnd(i, 45) < .35, n: 1 + Math.floor(rnd(i, 46) * 3)});
}
// 雪山还在晨影里：只压山，不压天，白鸟从山前飞过才看得清。山尖留一点雪的亮，越往山脚越沉；山谷的暗面补回来，压暗了还看得出是雪山
const shadeRange = L => ({...L, snow: mix3(L.snow, [66, 88, 138], .66), mid: mix3(L.mid, [58, 80, 130], .6), low: mix3(L.low, [120, 124, 164], .75)});
function lakeRange(L) {
  drawRange(shadeRange(L), HY, false);
  g.save(); mountainPath(HY, 330, 11); g.clip(); g.beginPath(); g.rect(0, 0, W, HY - 62); g.clip();
  const q = g.createLinearGradient(0, HY - 270, 0, HY - 90), cap = mix3(L.snow, L.mid, .25); q.addColorStop(0, css(cap, .5)); q.addColorStop(1, css(cap, 0)); g.fillStyle = q; g.fillRect(0, HY - 340, W, 280);
  const v = g.createLinearGradient(0, HY - 190, 0, HY - 66), cv = mix3(L.dark, L.mid, .35); v.addColorStop(0, css(cv, .24)); v.addColorStop(1, css(cv, 0)); g.fillStyle = v;
  for (let i = 0; i < 25; i++) { const x = -60 + i * 46 + 40 * rnd(i, 2), top = HY - 330 * ridge(x + 2000, 11), w = 30 + 90 * rnd(i, 3), d = 90 + 190 * rnd(i, 4);
    g.beginPath(); g.moveTo(x, top - 2); g.quadraticCurveTo(x + w * .9, top + d * .5, x + w, top + d); g.quadraticCurveTo(x + w * .2, top + d * .8, x - w * .3, top + d * 1.1); g.closePath(); g.fill(); }
  g.restore();
  g.fillStyle = css(mix3(shadeRange(L).dark, shadeRange(L).mid, .42)); mountainPath(HY, 120, 29); g.save(); g.clip(); g.fillRect(0, HY - 130, W, 68); g.restore();   // 近处的矮山仍在前面
  g.fillStyle = css(L.snow); g.fillRect(0, HY - 7, W, 8);
}
function drawLake(t, L) {
  drawSky(L, t);
  skein(t, L, (t - 4.6) / 5.2, 850, .17, 7, 301);                          // 先飞起来的已经在远处排成队
  skein(t, L, (t - 31) / 5, 900, .16, 9, 321);                             // 傍晚从远处回来的
  lakeRange(L);
  glowAt(mix3(L.low, WHITE3, .5), .3, 540, HY - 4, 760, 40, 1.4);          // 水平线上一层薄雾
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
  SRC.forEach(s => splash(s, since(t, s.t0), L));
}
const light = t => t < 20 ? mixL(BLUE, DAWN, ramp(t, 0, 6.6)) : mixL(DUSK, BLUE, ramp(t, 32.4, 36));
const S = {light, deep: [22, 36, 66], draw(u, t) { drawLake(t, light(t)); drawTitle(); }};
shot(0, S); shot(4, S);
})();
