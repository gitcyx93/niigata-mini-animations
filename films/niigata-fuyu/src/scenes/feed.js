(() => {
// ======== 第 2 场：下午 3 点，白鸟大叔在栈桥上撒食 ========
// 时间（u 秒）：2 喊，鸟一起转头往桥边游；3.4–4.0 手扬到最高停住，4.1 撒出；5.4 再撒一把；6.3 孩子撒；7.6 最后一把
const HY = 1000, U0 = CUT[2];
const L = (() => { const l = mixL(DAY, LATE, .4); l.top = [70, 102, 154]; l.mid = [160, 182, 210]; l.low = [240, 224, 208]; l.snow = [248, 243, 240]; return l; })();
const LR = {...L, snow: mix3(L.snow, L.shade, .5), low: mix3(L.low, L.shade, .45)};      // 远山压低一档，撒出去的食才看得见
const DEEP = [22, 38, 68], RK = [.26, .72];

// ---- 栈桥：从右边伸进来，左头在湖里 ----
const EX = 578;                                                             // 桥头
const back = x => 1262 + (x - 612) * .03, front = x => 1322 + (x - EX) * .17, water = x => front(x) + 50 + (x - EX) * .03;
const MAN = {x: 800, y: 1318, k: 3.15}, KID = {x: 662, y: 1322, k: 2.12};

// ---- 食：每一把有出手时刻、落水的一片 ----
const TOSS = [
  {u: 4.16, who: 0, n: 130, x: 330, y: 1440, rx: 250, ry: 62, h: 190, seed: 1},
  {u: 5.47, who: 0, n: 84, x: 400, y: 1470, rx: 220, ry: 60, h: 130, seed: 2},
  {u: 6.37, who: 1, n: 30, x: 480, y: 1450, rx: 100, ry: 34, h: 110, seed: 3},
  {u: 7.75, who: 0, n: 110, x: 340, y: 1450, rx: 250, ry: 62, h: 180, seed: 4},
];

// ======== 动作 ========
// 右手的位置：一串关键点，局部厘米，x 正是他面朝的方向（画面左）
const key = (K, u) => { let i = 0; while (i < K.length - 1 && u >= K[i + 1][0]) i++; if (i === K.length - 1 || u < K[0][0]) return K[u < K[0][0] ? 0 : i].slice(1); const a = K[i], b = K[i + 1], k = ease(clamp((u - a[0]) / (b[0] - a[0]))); return a.slice(1).map((v, j) => lerp(v, b[j + 1], k)); };
//               u    手x  手y   身体前倾（度）
const MK = [
  [1.45, -14, -82, 0], [1.85, 24, -130, -3], [2.0, 27, -129, 8], [2.65, 27, -129, 8],            // 吸一口气，拢着嘴喊
  [2.95, 24, -92, 4], [3.1, 24, -90, 4], [3.4, -30, -174, -7], [4.0, -32, -176, -9], [4.1, 16, -178, 0], [4.18, 42, -164, 5], [4.32, 50, -118, 9], [4.7, 34, -96, 4],
  [4.85, 24, -90, 4], [5.0, 24, -90, 4], [5.25, -20, -172, -4], [5.36, -20, -174, -4], [5.5, 44, -140, 6], [5.65, 48, -110, 7], [6.1, -10, -84, 2], [6.8, -10, -84, 2],
  [7.0, 24, -90, 3], [7.1, 24, -90, 3], [7.36, -30, -173, -6], [7.62, -32, -175, -8], [7.76, 40, -166, 5], [7.92, 50, -118, 8], [8.5, 0, -86, 1],
];
const KK = [
  [2.1, -12, -80, 0], [3.4, -12, -80, -2], [4.3, -12, -82, 0], [5.6, 14, -90, 2], [5.85, -12, -182, -7], [6.22, -13, -184, -8], [6.4, 42, -150, 8], [6.6, 46, -112, 9], [7.2, 6, -92, 1], [8, -8, -86, 0],
];
function manOpt(u, t) {
  const [hx, hy] = key(MK, u), call = ramp(u, 1.8, 2) * (1 - ramp(u, 2.6, 2.8)), look = ramp(u, 5.8, 6.15) * (1 - ramp(u, 6.75, 7.05)), up = ramp(u, 3.1, 3.4) * (1 - ramp(u, 4.0, 4.2));
  return {seed: 0, pose: 'stand', view: 'q', t, reach: [hx, hy], reachL: [25, -86], item: '', itemL: '', hat: true, face: call > .5 ? 'wow' : u > 4.3 ? 'smile' : 'calm', headYaw: 34 + 14 * look, headPitch: 6 * call + 7 * up - 26 * look, shadow: .12, holdL: bucket, ...(u > 1.8 && u < 4.4 ? {blink: 0} : {})};
}
const kidOpt = (u, t) => ({pose: 'stand', view: 'q', t, reach: key(KK, u), item: '', itemL: '', face: u > 4.2 ? 'laugh' : 'smile', headYaw: 34, headPitch: 10 * ramp(u, 2.9, 3.4) * (1 - ramp(u, 4.4, 5)), shadow: .12});
// 食桶：提手在手心，桶挂在下面
function bucket() {
  g.lineCap = 'round'; g.strokeStyle = '#8f97a6'; g.lineWidth = 1.1; g.beginPath(); g.moveTo(-10.5, 13); g.quadraticCurveTo(-8, 0, 0, 0); g.quadraticCurveTo(8, 0, 10.5, 13); g.stroke();
  g.fillStyle = '#c9ced8'; g.beginPath(); g.moveTo(-11, 13); g.lineTo(11, 13); g.lineTo(8.6, 34); g.quadraticCurveTo(0, 37, -8.6, 34); g.closePath(); g.fill();
  g.fillStyle = '#9ba4b6'; g.beginPath(); g.moveTo(3, 13); g.lineTo(11, 13); g.lineTo(8.6, 34); g.quadraticCurveTo(6, 35.6, 2.6, 36); g.closePath(); g.fill();
  g.fillStyle = '#e9d6a2'; g.beginPath(); g.ellipse(0, 13, 11, 3.4, 0, 0, TAU); g.fill();
  g.strokeStyle = '#dfe3ea'; g.lineWidth = 1.2; g.beginPath(); g.ellipse(0, 13, 11, 3.4, 0, 0, TAU); g.stroke();
}
// 现成的蓝色外套染成藏青：只在画他的时候，把上衣那几种蓝往深处压
const navy = {}, setter = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, 'fillStyle'), setterS = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, 'strokeStyle');
const dye = c => { if (typeof c !== 'string' || c[0] !== '#' || c.length !== 7) return c; if (navy[c]) return navy[c]; const [r, G, b] = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)); return navy[c] = b > r + 26 && b >= G ? css([r * .36, G * .47, b * .63]) : c; };
function dyed(fn) {
  const c = g; Object.defineProperty(c, 'fillStyle', {configurable: true, get() { return setter.get.call(c); }, set(v) { setter.set.call(c, dye(v)); }});
  Object.defineProperty(c, 'strokeStyle', {configurable: true, get() { return setterS.get.call(c); }, set(v) { setterS.set.call(c, dye(v)); }});
  for (const k of ['createLinearGradient', 'createRadialGradient']) c[k] = (...a) => { const G = CanvasRenderingContext2D.prototype[k].apply(c, a); G.addColorStop = (o, v) => CanvasGradient.prototype.addColorStop.call(G, o, dye(v)); return G; };
  try { fn(); } finally { delete c.createLinearGradient; delete c.createRadialGradient; delete c.fillStyle; delete c.strokeStyle; }
}
const MANWHO = {seed: 46948};
function boots() {                                                           // 长胶靴：套在小腿外面
  for (const [x, c, hi] of [[11.5, '#1d2a38', '#30414f'], [-3.5, '#22313f', '#3d5060']]) {
    g.fillStyle = c; g.beginPath(); g.moveTo(x - 7.4, -37); g.lineTo(x + 7.2, -37); g.lineTo(x + 6.6, -11); g.quadraticCurveTo(x + 14.5, -8, x + 14, 1); g.lineTo(x - 7.6, 1); g.closePath(); g.fill();
    g.fillStyle = hi; g.fillRect(x - 7.6, -38, 15, 3.4); g.fillRect(x + 1.6, -32, 1.8, 20);
  }
}
function people(u, t, only) {
  const put = (P, a, fn) => { g.save(); g.translate(P.x, P.y); g.scale(-P.k, P.k); g.rotate(a * Math.PI / 180); fn(); g.restore(); };
  put(MAN, key(MK, u)[2], () => dyed(() => person('extra', {...manOpt(u, t), ...MANWHO})));
  put(MAN, key(MK, u)[2], boots);
  put(KID, key(KK, u)[2], () => person('g0', kidOpt(u, t)));
}
function fistful(u) {                                                         // 扬起来时攥着的一把，指缝里漏下几粒
  for (const [who, a, b] of [[0, 3.05, 4.17], [0, 5.05, 5.48], [1, 5.65, 6.38], [0, 7.12, 7.76]]) if (u > a && u < b) { const h = handAt(who, u), m = who ? .7 : 1;
    for (let i = 0; i < 12; i++) { g.fillStyle = i % 2 ? '#fff6de' : '#f6d98e'; g.beginPath(); g.arc(h[0] + 24 * m * (rnd(i, 840) - .5), h[1] - m * (8 + 12 * rnd(i, 841)), 4 * m, 0, TAU); g.fill(); } }
}
function handAt(who, u) {                                                    // 手心在画面上的位置
  const P = who ? KID : MAN, a = key(who ? KK : MK, u)[2] * Math.PI / 180, h = who ? personHand('g0', kidOpt(u, U0 + u), 'r') : personHand('extra', {...manOpt(u, U0 + u), ...MANWHO}, 'r');
  return [P.x - P.k * (h[0] * Math.cos(a) - h[1] * Math.sin(a)), P.y + P.k * (h[0] * Math.sin(a) + h[1] * Math.cos(a))];
}

// ======== 食 ========
const GRAINS = [], SOURCES = [];
let ready = false;
function prep() {
  if (ready) return; ready = true;
  TOSS.forEach((s, n) => {
    for (let i = 0; i < s.n; i++) {
      const du = .1 * rnd(i, s.seed + 600), a = TAU * rnd(i, s.seed + 610), r = Math.sqrt(rnd(i, s.seed + 620)), h = handAt(s.who, s.u + du);
      const x1 = s.x + s.rx * r * Math.cos(a), y1 = s.y + s.ry * r * Math.sin(a), d = .8 + .3 * rnd(i, s.seed + 630) + (h[0] - x1) * .0004;
      GRAINS.push({u0: s.u + du, d, h, x1, y1, up: s.h * (.2 + 1.3 * rnd(i, s.seed + 640)), r: (s.who ? 2 : 2.3) + 2 * rnd(i, s.seed + 650), c: rnd(i, s.seed + 660) < .5 ? '#fff6de' : '#f6d98e', eat: .5 + 1.5 * rnd(i, s.seed + 670)});
      if (i < (s.who ? 4 : 7)) SOURCES.push({t0: U0 + s.u + du + d, x: x1, y: y1, a: .05});
    }
  });
}
function grains(u) {
  for (const f of GRAINS) {
    const a = u - f.u0; if (a < 0) continue; const k = a / f.d;
    if (k < 1) {
      const at = q => [lerp(f.h[0], f.x1, q ** .72), lerp(f.h[1], f.y1, q * q * .75 + q * .25) - f.up * 4 * q * (1 - q) * .5], p = at(k), b = at(Math.max(0, k - .011));
      g.strokeStyle = f.c; g.lineCap = 'round'; g.lineWidth = f.r * 2; g.beginPath(); g.moveTo(b[0], b[1]); g.lineTo(p[0], p[1]); g.stroke();
      continue;
    }
    const w = a - f.d;                                                       // 落水：一圈小涟漪，食浮一会儿就被吃掉
    if (w < .75) { g.strokeStyle = css(mix3(L.low, WHITE3, .5), .55 * (1 - w / .75)); g.lineWidth = 1.8; g.beginPath(); g.ellipse(f.x1, f.y1, 5 + 34 * w, (5 + 34 * w) * .3, 0, 0, TAU); g.stroke(); }
    if (w < f.eat) { g.fillStyle = f.c; g.globalAlpha = clamp((f.eat - w) * 5); g.beginPath(); g.ellipse(f.x1, f.y1, f.r, f.r * .6, 0, 0, TAU); g.fill(); g.globalAlpha = 1; }
  }
}

// ======== 野鸭 ========
// 尺寸和白鸟同一套单位，朝右，原点在水线。kind 0 绿头（雄） 1 褐头长尾（雄） 2 褐色（雌）；dip 低头 0–1；fl 扑腾 0–1；ph 拍翅相位
function duck(kind, dip, fl, ph) {
  const C = [['#a9adb6', '#6d4a3c', '#1f5a4c', '#e2b63f'], ['#b4b8c0', '#f1efea', '#5b3d31', '#6f7c8e'], ['#8d6f55', '#7a5d47', '#86694f', '#c98a45']][kind];
  g.save(); g.rotate(-.3 * fl); g.translate(0, -6 * fl);
  if (fl > .02) { const y = -30 - 62 * fl * (.45 + .55 * Math.sin(ph)); g.fillStyle = kind === 2 ? '#6d5442' : '#7d828e'; g.beginPath(); g.moveTo(14, -34); g.quadraticCurveTo(12, y * .8 - 12, -26, y - 14); g.quadraticCurveTo(-40, y * .5 - 12, -30, -28); g.fill(); }
  g.fillStyle = C[0]; g.beginPath(); g.moveTo(-56, -22); g.bezierCurveTo(-40, -42, 10, -46, 36, -30); g.bezierCurveTo(50, -20, 48, -6, 40, 0); g.lineTo(-38, 0); g.bezierCurveTo(-48, -4, -54, -12, -56, -22); g.fill();
  g.fillStyle = kind === 2 ? '#5f4836' : '#2b2c34'; g.beginPath();                                                     // 尾
  if (kind === 1) { g.moveTo(-40, -30); g.lineTo(-86, -40); g.lineTo(-46, -12); } else { g.moveTo(-38, -32); g.lineTo(-64, -30); g.lineTo(-46, -8); } g.fill();
  g.fillStyle = kind === 2 ? '#725843' : '#868b97'; g.beginPath(); g.moveTo(16, -34); g.bezierCurveTo(-12, -46, -36, -38, -52, -26); g.bezierCurveTo(-28, -14, 0, -12, 16, -34); g.fill();
  if (kind === 0) { g.fillStyle = '#3f63a8'; g.fillRect(-26, -25, 15, 5); }
  g.fillStyle = C[1]; g.beginPath(); g.moveTo(22, -36); g.bezierCurveTo(46, -36, 56, -18, 44, 0); g.lineTo(24, 0); g.bezierCurveTo(34, -12, 32, -26, 22, -36); g.fill();
  const hx = lerp(48, 66, dip), hy = lerp(-60, -12, dip);
  g.lineCap = 'round'; g.strokeStyle = kind === 1 ? C[1] : C[2]; g.lineWidth = 17; g.beginPath(); g.moveTo(36, -26); g.quadraticCurveTo(lerp(46, 56, dip), lerp(-40, -34, dip), hx - 3, hy + 6); g.stroke();
  if (kind === 0 && dip < .5) { g.strokeStyle = '#f4f1ea'; g.lineWidth = 4; g.beginPath(); g.moveTo(33, -40); g.lineTo(51, -37); g.stroke(); }
  g.save(); g.translate(hx, hy); g.rotate(.8 * dip);
  g.fillStyle = C[3]; g.beginPath(); g.moveTo(9, -5); g.quadraticCurveTo(18, 0, 31, 1); g.quadraticCurveTo(32, 6, 24, 6); g.lineTo(8, 6); g.fill();
  g.fillStyle = C[2]; g.beginPath(); g.ellipse(0, 0, 14, 11.5, 0, 0, TAU); g.fill();
  g.fillStyle = '#17181f'; g.beginPath(); g.arc(5, -3, 1.9, 0, TAU); g.fill(); g.restore();
  if (fl > .02) { const y = -30 - 78 * fl * (.45 + .55 * Math.sin(ph)); g.fillStyle = kind === 2 ? '#a08468' : '#c3c7cf'; g.beginPath(); g.moveTo(22, -32); g.quadraticCurveTo(16, y * .8 - 12, -20, y - 18); g.quadraticCurveTo(-34, y * .5 - 12, -22, -24); g.fill(); }
  g.restore();
}

// ======== 鸟群 ========
const sOf = y => .1 + .00148 * (y - HY);
const BIRDS = [];
(() => {
  const add = (n, sw, y0, y1, x0, x1, gap, seed, pow = 1) => {
    let got = 0;
    for (let i = 0; i < 1600 && got < n; i++) {
      const y = lerp(y0, y1, Math.pow(rnd(i, seed), pow)), x = lerp(x0, x1, rnd(i, seed + 1)), s = sOf(y);
      if (x > EX - 70 * s && y > 1236 && y < water(Math.max(EX, x)) + (sw ? 34 : 14)) continue;                        // 栈桥
      if (sw && x < 590 + 130 * s && y > 1240 && y - 205 * s < 1346) continue;                                           // 地名那一条
      if (BIRDS.some(b => Math.abs(b.y - y) < (sw && b.sw ? 62 : 30) * s && Math.abs(b.x - x) < (sw && b.sw ? gap : gap * .62) * s)) continue;
      const cx = y < 1240 ? 700 : 430, face = x < cx ? 1 : -1, r = j => rnd(got + .37, seed + j), D = lerp(60, 600, r(3));
      const far = y < 1240;
      BIRDS.push({sw, x, y, face, x0: x - face * D * (far ? .7 : 1), y0: far ? lerp(HY + 14, y, .25 + .6 * r(4)) : y > 1540 ? y + 90 * r(4) - 30 : y + 20 * (r(4) - .5),
        d0: r(5) < .5 ? 1 : -1, turn: 2.12 + .3 * r(6), go: 2.35 + .8 * r(7), dur: 2.3 + 1.5 * r(8), ph: r(9), kind: r(10) < .3 ? 0 : r(10) < .62 ? 1 : 2, fl: !sw && !far && r(11) < .5 ? 4.6 + 3.6 * r(12) : 0, hz: .45 + .4 * r(13)}); got++;
    }
  };
  add(13, 1, 1040, 1236, -20, 1100, 190, 71, .8);        // 桥后面
  add(15, 1, 1515, 1815, 20, 1070, 215, 92);             // 近处
  add(22, 0, 1392, 1545, 10, 720, 150, 113);             // 食落下的那一片
  add(36, 0, 1026, 1236, -20, 1100, 120, 134, .8);
  add(18, 0, 1500, 1800, 10, 1070, 130, 155);
})();
const FLUT = BIRDS.map((b, n) => b.fl && {b, n}).filter(Boolean);
function state(b, u, t) {
  const p = ramp(u, b.go, b.go + b.dur), calm = Math.min(u, b.go) * 9, s0 = b.y0, y = lerp(s0, b.y, p), s = sOf(y);
  let x = lerp(b.x0 + b.d0 * calm * sOf(s0), b.x, p) + 6 * s * p * Math.sin(TAU * (t * .35 + b.ph));                     // 到了还在挤
  const tr = b.d0 === b.face ? 1 : lerp(-1, 1, ramp(u, b.turn, b.turn + .32)), sx = b.face * (Math.abs(tr) < .3 ? (tr < 0 ? -.3 : .3) : tr);
  const there = ramp(u, Math.max(b.go + b.dur, 5) - .2, Math.max(b.go + b.dur, 5) + .3), w = .5 - .5 * Math.cos(TAU * (t * b.hz + b.ph));
  const graze = (b.ph < .35 ? .9 : .18) * w * w * (1 - ramp(u, 1.9, 2.1)), eat = there * (b.y < 1240 ? .35 : .95) * w * w * w, wantUp = ramp(u, 3.2, 3.5) * (1 - ramp(u, 4.4, 4.9));
  return {x, y, s, sx, dip: clamp(Math.max(graze, eat) * (1 - .8 * wantUp)), fl: b.fl ? ramp(u, b.fl, b.fl + .15) * (1 - ramp(u, b.fl + .6, b.fl + .85)) : 0, ph: TAU * 5.5 * t + b.ph * 9};
}
function bird(b, q, t, flip) {
  g.save(); g.translate(q.x, q.y + (flip ? 0 : swell(q.x, q.y, t) * q.s)); g.scale(q.s * q.sx, q.s * (flip ? -1 : 1));
  if (b.sw) swanSwim(L, q.dip, !flip && q.s > .22); else { g.scale(1.12, 1.12); duck(b.kind, q.dip, q.fl, q.ph); }
  g.restore();
}

// ======== 栈桥 ========
const POSTS = [612, 742, 884, 1040];
function post(x, y0, y1, w) {                                                // 栏桩，顶上一顶雪
  g.fillStyle = '#5d4c4a'; g.fillRect(x - w / 2, y0, w, y1 - y0); g.fillStyle = '#7b6860'; g.fillRect(x - w / 2, y0, w * .38, y1 - y0);
  g.fillStyle = css(L.snow); g.beginPath(); g.moveTo(x - w * .66, y0 + 6); g.quadraticCurveTo(x - w * .6, y0 - w * .62, x, y0 - w * .66); g.quadraticCurveTo(x + w * .6, y0 - w * .62, x + w * .66, y0 + 5); g.quadraticCurveTo(x, y0 + 10, x - w * .66, y0 + 6); g.fill();
}
function deck(under) {
  const R = 1130;
  if (under) {                                                               // 桥下的影子、桩脚
    g.fillStyle = '#2c2b3c'; g.beginPath(); g.moveTo(EX + 8, front(EX) + 10); g.lineTo(R, front(R) + 10); g.lineTo(R, water(R)); g.lineTo(EX + 14, water(EX)); g.fill();
    return;
  }
  POSTS.forEach((x, i) => post(x + 26 + i * 8, back(x) - 64, back(x) + 8, 15));
  g.fillStyle = css(mix3(L.snow, L.shade, .16)); g.beginPath(); g.moveTo(614, back(614)); g.lineTo(R, back(R)); g.lineTo(R, front(R)); g.lineTo(EX, front(EX)); g.closePath(); g.fill();
  g.save(); g.clip();                                                        // 中间踩出来的一条，露出木板
  for (let i = 0; i < 26; i++) { const x = 600 + i * 22 + i * i * .1, y0 = back(x) + 16 + 6 * rnd(i, 801), y1 = lerp(back(x), front(x), .78) + 6 * rnd(i, 802); g.fillStyle = i % 2 ? '#a08a7e' : '#937d73'; g.beginPath(); g.moveTo(x + 10, y0); g.lineTo(x + 28, y0); g.lineTo(x + 14, y1); g.lineTo(x - 6, y1); g.fill(); }
  g.restore();
  g.fillStyle = '#6d5852'; g.beginPath(); g.moveTo(EX, front(EX)); g.lineTo(R, front(R)); g.lineTo(R, front(R) + 32); g.lineTo(EX, front(EX) + 22); g.fill();
  g.fillStyle = css(L.snow); g.beginPath(); g.moveTo(EX - 4, front(EX) - 5);                                              // 边上堆着的雪，下沿不齐
  g.lineTo(R, front(R) - 8); for (let x = R; x >= EX; x -= 14) g.lineTo(x, front(x) + 5 + 8 * vnoise(x * .03, 805)); g.lineTo(EX - 5, front(EX) + 4); g.fill();
}
const frontPosts = () => [590, 742, 1000].forEach((x, i) => post(x, front(x) - 34 - i * 3, water(x) + 4, 20 + i * 2));

const splashes = SPL();
function SPL() { return FLUT.flatMap(({b, n}) => [0, .3, .55].map((d, i) => ({t0: U0 + b.fl + .1 + d, b, u: sOf(b.y) * .9, k: .55, n: 12, seed: 900 + n * 4 + i, a: .06}))); }

function draw(u, t) {
  prep();
  drawSky(L, t); drawRange(LR, HY, false);
  glowAt(mix3(L.low, WHITE3, .3), .22, 540, HY - 4, 760, 40, 1.4);
  const list = BIRDS.map(b => ({b, q: state(b, u, t)}));
  list.forEach(o => { const q = o.q; if (q.y > 1236 && q.x > EX - 60 * q.s && q.y < water(Math.max(EX, q.x)) + 14) q.y = water(Math.max(EX, q.x)) + 14; });
  list.sort((a, b) => a.q.y - b.q.y);
  const isBack = o => o.q.y <= 1240, near = list.filter(o => !isBack(o));
  beginMirror(HY);
  list.filter(isBack).forEach(o => bird(o.b, o.q, t, true));
  g.save(); g.translate(0, 2 * water(MAN.x) - 34); g.scale(1, -1); people(u, t); g.restore();
  g.fillStyle = '#4a4048'; g.beginPath(); g.moveTo(EX, water(EX)); g.lineTo(1130, water(1130)); g.lineTo(1130, 2 * water(1130) - front(1130)); g.lineTo(EX, 2 * water(EX) - front(EX)); g.fill();
  near.forEach(o => bird(o.b, o.q, t, true));
  endMirror(HY, t, L, {deep: DEEP, rk: RK, amp: .32, sources: SOURCES.concat(splashes.map(s => ({t0: s.t0, x: s.b.x, y: s.b.y, a: s.a})))});
  list.filter(isBack).forEach(o => bird(o.b, o.q, t));
  deck(true); deck(false); people(u, t); frontPosts();
  near.forEach(o => bird(o.b, o.q, t));
  if (u > 4) splashes.forEach(s => { const q = state(s.b, u, t); splash({...s, x: q.x, y: q.y}, since(t, s.t0), L); });
  fistful(u); grains(u);
}
shot(2, {light: () => L, deep: [38, 55, 90], draw});
})();
