(() => {
// ======== 第 2 场：下午 3 点，白鸟大叔在栈桥上撒食 ========
// 时间（u 秒）：2 喊，鸟抬头；先来一两只，陆续跟上，7.6 才满湖（喊之前桥边是空的）；3.4–4.0 手扬到最高停住，4.1 撒出；5.4 再撒一把；6.3 孩子撒；7.6 最后一把
const HY = 1000, U0 = CUT[2];
const L = (() => { const l = mixL(DAY, LATE, .4); l.top = [70, 102, 154]; l.mid = [160, 182, 210]; l.low = [240, 224, 208]; l.snow = [248, 243, 240]; return l; })();
const LR = {...L, snow: mix3(L.snow, L.shade, .5), low: mix3(L.low, L.shade, .45)};      // 远山压低一档，撒出去的食才看得见
const DEEP = [22, 38, 68], RK = [.26, .72];

// ---- 栈桥：从右边伸进来，左头在湖里 ----
const EX = 578;                                                             // 桥头
const back = x => 1262 + (x - 612) * .03, front = x => 1322 + (x - EX) * .17, water = x => front(x) + 50 + (x - EX) * .03;
const MAN = {x: 800, y: 1318, k: 3.15}, KID = {x: 662, y: 1322, k: 2.12};

// ---- 食：每一把沿着手挥过的弧线陆续出手（u0–u1）。先出手的飞得高、落得远，后出手的低、近，连成一道扇面 ----
// 落点在桥后那片水上（地名上方）；near 是最后几粒，从地名右边漏下去，落到桥头前面
const FOOD = {x: 300, y: 1178, rx: 262, ry: 50}, NEAR = {x: 528, y: 1418, rx: 34, ry: 24};
const TOSS = [
  {u0: 4.06, u1: 4.34, who: 0, n: 135, x0: 40, x1: 565, up: 125, near: .1, seed: 1},
  {u0: 5.38, u1: 5.62, who: 0, n: 92, x0: 170, x1: 570, up: 95, near: .14, seed: 2},
  {u0: 6.28, u1: 6.5, who: 1, n: 40, x0: 380, x1: 560, up: 90, near: .55, seed: 3},
  {u0: 7.65, u1: 7.92, who: 0, n: 125, x0: 60, x1: 565, up: 120, near: .1, seed: 4},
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
// 人是左右翻过来画的：局部的右边是画面的左边，也就是受光的那边
function bucket() {
  const lin = (x0, x1, st) => { const q = g.createLinearGradient(x0, 0, x1, 0); st.forEach(([k, c]) => q.addColorStop(k, c)); return q; };
  const wall = () => { g.beginPath(); g.moveTo(-11, 13); g.lineTo(11, 13); g.lineTo(8.6, 34); g.quadraticCurveTo(0, 37.4, -8.6, 34); g.closePath(); };
  g.fillStyle = lin(-11, 11, [[0, '#59606b'], [.16, '#7d848e'], [.34, '#a3a9b0'], [.5, '#8b9199'], [.64, '#c3c7cb'], [.74, '#f6f5f1'], [.8, '#d6d8d9'], [.93, '#a4a9b0'], [1, '#c4c8cc']]); wall(); g.fill();      // 铁皮：竖着的高光
  MAT.fill('stone', {a: .16, s: .34});
  g.save(); wall(); g.clip();
  g.strokeStyle = 'rgba(40,44,54,.42)'; g.lineWidth = .9; g.beginPath(); g.moveTo(-9.6, 10); g.quadraticCurveTo(-7, 23, 1, 24); g.quadraticCurveTo(7.4, 23, 9, 10); g.stroke();                                 // 提手落在桶身上的影
  for (const y of [18.4, 29.6]) { g.strokeStyle = 'rgba(48,52,62,.45)'; g.lineWidth = .8; g.beginPath(); g.moveTo(-11, y); g.quadraticCurveTo(0, y + 3, 11, y); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = .6; g.beginPath(); g.moveTo(-11, y - .9); g.quadraticCurveTo(0, y + 2.1, 11, y - .9); g.stroke(); }   // 两道压筋
  g.restore();
  g.fillStyle = '#5a4c34'; g.beginPath(); g.ellipse(0, 13, 11, 3.4, 0, 0, TAU); g.fill();
  g.save(); g.clip(); g.fillStyle = '#d9bd7c'; g.beginPath(); g.ellipse(0, 14, 10.4, 3, 0, 0, TAU); g.fill();
  for (let i = 0; i < 46; i++) { const a = TAU * rnd(i, 851), r = Math.sqrt(rnd(i, 852)); g.fillStyle = ['#f4e3b4', '#c39a52', '#e8cd8e'][i % 3]; g.beginPath(); g.ellipse(9.6 * r * Math.cos(a), 13.8 + 2.6 * r * Math.sin(a), .95, .5, 3 * rnd(i, 853), 0, TAU); g.fill(); }
  g.restore();
  g.strokeStyle = lin(-11, 11, [[0, '#7c838d'], [.6, '#c9cccf'], [.76, '#ffffff'], [1, '#b9bdc2']]); g.lineWidth = 1.3; g.beginPath(); g.ellipse(0, 13, 11, 3.4, 0, 0, TAU); g.stroke();
  g.lineCap = 'round'; for (const [c, w, d] of [['#5c636e', 1.4, 0], ['#d4d7da', .5, .35]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(-10.5 + d, 13); g.quadraticCurveTo(-8 + d, 0, 0, 0 - d); g.quadraticCurveTo(8 + d, 0, 10.5 + d, 13); g.stroke(); }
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
function boots() {                                                           // 长胶靴：套在小腿外面。橡胶：暗，边上一道宽而软的光
  for (const [x, d] of [[11.5, .72], [-3.5, 1]]) {
    const c = v => css([v[0] * d, v[1] * d, v[2] * d]), sh = () => { g.beginPath(); g.moveTo(x - 7.4, -37); g.lineTo(x + 7.2, -37); g.quadraticCurveTo(x + 7.6, -22, x + 6.6, -12); g.quadraticCurveTo(x + 14.5, -9, x + 14, 1); g.lineTo(x - 7.6, 1); g.quadraticCurveTo(x - 6.4, -14, x - 7.4, -37); g.closePath(); };
    const q = g.createLinearGradient(x - 8, 0, x + 9, 0); [[0, [18, 26, 34]], [.3, [34, 48, 60]], [.62, [52, 70, 84]], [.76, [112, 134, 148]], [.88, [58, 76, 90]], [1, [36, 50, 62]]].forEach(([k, v]) => q.addColorStop(k, c(v))); g.fillStyle = q; sh(); g.fill();
    g.save(); g.clip();
    const v = g.createLinearGradient(0, -14, 0, 1); v.addColorStop(0, 'rgba(12,18,26,0)'); v.addColorStop(1, 'rgba(12,18,26,.6)'); g.fillStyle = v; g.fillRect(x - 9, -14, 26, 16);
    g.fillStyle = 'rgba(190,210,220,.42)'; g.beginPath(); g.ellipse(x + 8.6, -7.6, 3.6, 1.2, .34, 0, TAU); g.fill();                    // 脚背上的光
    g.lineCap = 'round'; for (const [y, a] of [[-17, .5], [-13.4, .6], [-26, .25]]) { g.strokeStyle = `rgba(10,15,22,${a})`; g.lineWidth = 1; g.beginPath(); g.moveTo(x - 6, y); g.quadraticCurveTo(x, y + 2.4, x + 6, y - .6); g.stroke(); g.strokeStyle = `rgba(170,190,204,${a * .5})`; g.lineWidth = .6; g.beginPath(); g.moveTo(x - 2, y + 2.3); g.quadraticCurveTo(x + 3, y + 2, x + 6, y + .7); g.stroke(); }   // 脚踝的褶
    g.fillStyle = '#12181f'; g.fillRect(x - 9, -1.6, 26, 3); g.restore();                                                             // 鞋底
    g.fillStyle = c([30, 42, 53]); g.fillRect(x - 7.7, -38.4, 15.2, 3.6); g.fillStyle = c([98, 118, 132]); g.fillRect(x + 2.4, -38.4, 3, 3.6); g.fillStyle = 'rgba(8,12,18,.45)'; g.fillRect(x - 7.4, -34.8, 14.8, 1.1);
  }
}
function people(u, t, only) {
  const put = (P, a, fn) => { g.save(); g.translate(P.x, P.y); g.scale(-P.k, P.k); g.rotate(a * Math.PI / 180); fn(); g.restore(); };
  put(MAN, key(MK, u)[2], () => dyed(() => person('extra', {...manOpt(u, t), ...MANWHO})));
  put(MAN, key(MK, u)[2], boots);
  put(KID, key(KK, u)[2], () => person('g0', kidOpt(u, t)));
}
// 人每帧只画一次，存成一张图：画面里贴一次，倒影里翻过来再贴一次
const PB = {x: 520, y: 700, w: 460, h: 640}, sheet = document.createElement('canvas'); sheet.width = PB.w; sheet.height = PB.h;
function peopleSheet(u, t) {
  const keep = g, c = sheet.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, PB.w, PB.h); c.translate(-PB.x, -PB.y);
  g = c; c.save(); people(u, t); c.restore(); g = keep;
}
const pastePeople = () => g.drawImage(sheet, PB.x, PB.y);
function fistful(u) {                                                         // 扬起来时攥着的一把，指缝里漏下几粒
  for (const [who, a, b] of [[0, 3.05, 4.17], [0, 5.05, 5.48], [1, 5.65, 6.38], [0, 7.12, 7.76]]) if (u > a && u < b) { const h = handAt(who, u), m = who ? .7 : 1;
    for (let i = 0; i < 12; i++) { g.fillStyle = i % 2 ? '#fff6de' : '#f6d98e'; g.beginPath(); g.arc(h[0] + 24 * m * (rnd(i, 840) - .5), h[1] - m * (8 + 12 * rnd(i, 841)), 4 * m, 0, TAU); g.fill(); } }
}
function handAt(who, u) {                                                    // 手心在画面上的位置
  const P = who ? KID : MAN, a = key(who ? KK : MK, u)[2] * Math.PI / 180, h = who ? personHand('g0', kidOpt(u, U0 + u), 'r') : personHand('extra', {...manOpt(u, U0 + u), ...MANWHO}, 'r');
  return [P.x - P.k * (h[0] * Math.cos(a) - h[1] * Math.sin(a)), P.y + P.k * (h[0] * Math.sin(a) + h[1] * Math.cos(a))];
}

// ======== 食 ========
const GRAINS = [], SOURCES = [], FALL = 1700;                               // FALL：下落的加速度，像素每秒平方
let ready = false;
function prep() {
  if (ready) return; ready = true;
  for (const s of TOSS) {
    const hands = Array.from({length: 13}, (_, j) => handAt(s.who, lerp(s.u0, s.u1, j / 12)));
    for (let i = 0; i < s.n; i++) {
      const r = j => rnd(i, s.seed * 20 + 600 + j), q = clamp((i + r(0)) / s.n), near = q > .6 && r(1) < s.near * 2.5, u0 = lerp(s.u0, s.u1, q), hq = q * 12, j = Math.min(11, Math.floor(hq));
      const h = [lerp(hands[j][0], hands[j + 1][0], hq - j), lerp(hands[j][1], hands[j + 1][1], hq - j)], a = TAU * r(2), w = Math.sqrt(r(3));
      const far = clamp(q + .62 * (r(4) - .5)), x1 = near ? NEAR.x + NEAR.rx * w * Math.cos(a) : lerp(s.x0, s.x1, far);
      const room = Math.sqrt(Math.max(.1, 1 - ((x1 - FOOD.x) / (FOOD.rx + 20)) ** 2)), y1 = near ? NEAR.y + NEAR.ry * w * Math.sin(a) : FOOD.y + FOOD.ry * room * (2 * r(5) - 1);
      const up = Math.min(h[1] - 645, s.up * (1.1 - .95 * q) * (.2 + 1.05 * r(6))), rise = Math.sqrt(2 * Math.max(0, up) / FALL), d = rise + Math.sqrt(2 * (Math.max(0, up) + y1 - h[1]) / FALL);
      GRAINS.push({u0, d, h, x1, y1, vy: -FALL * rise, drag: .5 + 2.4 * r(10), rot: TAU * r(11), spin: (r(12) < .5 ? -1 : 1) * (7 + 13 * r(13)), r: (s.who ? 2.3 : 2.5) + 2.9 * r(7) ** 1.6, c: r(8) < .55 ? [255, 247, 224] : [250, 218, 138], eat: 1 + 1.5 * r(9)});
    }
    [.2, .5, .8].forEach((k, i) => SOURCES.push({t0: U0 + s.u1 + .95, x: lerp(s.x0, s.x1, k), y: FOOD.y + 24 * (i % 2 ? 1 : -1), a: .07}));
  }
  // 谁去抢哪一粒：食落在嘴够得着的地方，那只鸟就低头啄下去，食跟着没了
  for (const b of BIRDS) b.peck = [];
  for (const f of [...GRAINS].sort((a, b) => a.u0 + a.d - b.u0 - b.d)) {
    const at = f.u0 + f.d; let best = null, bd = 1;
    for (const b of BIRDS) {
      const u = Math.max(at + .12 + .3 * b.ph, b.go + b.dur), last = b.peck[b.peck.length - 1], [px, py] = surge(b, u), s = sOf(py), dx = f.x1 - px - b.face * (b.sw ? 200 : 100) * s, dy = f.y1 - py;
      const e = Math.abs(dx) / (150 * s) + Math.abs(dy) / (75 * s); if (e < bd && u < at + 1.6 && (!last || u > last.u + .8)) { bd = e; best = {b, u, dx: clamp(dx, -80 * s, 80 * s)}; }
    }
    if (best) { best.b.peck.push({u: best.u, dx: best.dx}); f.eat = best.u + .1 - at; }
  }
}
// part：air 还在空中的；far / near 已经浮在水上的（桥后、桥前），要先画，鸟盖在上面
function grains(u, part) {
  for (const f of GRAINS) {
    const a = u - f.u0; if (a < 0 || part !== (a < f.d ? 'air' : f.y1 < 1240 ? 'far' : 'near')) continue;
    if (a < f.d) {                                                           // 横着的速度被空气拖慢，每一粒拖得不一样，离手就散开；竖着是抛物线
      const x = lerp(f.h[0], f.x1, (1 - Math.exp(-f.drag * a / f.d)) / (1 - Math.exp(-f.drag))), y = f.h[1] + f.vy * a + FALL * a * a / 2, dark = clamp((y - 960) / 90), tw = f.rot + f.spin * a, face = Math.abs(Math.sin(tw * 1.3));
      const z = f.r * (1 + .25 * dark), m = 1 + .35 * clamp((f.vy + FALL * a) / 1400);                                                     // 一粒一粒翻着：侧过来窄，正过来宽而亮
      g.fillStyle = css(mix3(mix3([176, 120, 44], [255, 236, 170], face), f.c, dark * (.55 + .45 * face))); g.beginPath(); g.ellipse(x, y, z * 1.45 * m, z * (.42 + .4 * face), tw, 0, TAU); g.fill();
      continue;
    }
    const w = a - f.d, z = sOf(f.y1) * 1.5;                                  // 落水：一圈小涟漪，食浮着，等鸟来啄
    if (w < .7) { g.strokeStyle = css(mix3(L.low, WHITE3, .5), .6 * (1 - w / .7)); g.lineWidth = 1.8; g.beginPath(); g.ellipse(f.x1, f.y1, (5 + 40 * w) * z, (5 + 40 * w) * z * .3, 0, 0, TAU); g.stroke(); }
    if (w < f.eat) { g.fillStyle = css(f.c, clamp((f.eat - w) * 8)); g.beginPath(); g.ellipse(f.x1, f.y1, f.r * 1.15, f.r * .75, 0, 0, TAU); g.fill(); }
  }
}

// ======== 野鸭 ========
// 尺寸和白鸟同一套单位，朝右，原点在水线。kind 0 绿头（雄） 1 褐头长尾（雄） 2 褐色（雌）；dip 低头 0–1；fl 扑腾 0–1；ph 拍翅相位
// by 身子的朝向、hc 头的朝向：-1 朝后，1 朝前。转身时头先过去，身子再跟上；正对着人的那一下看到的是胸口，不是一条线
const rgb3 = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
function duck(kind, dip, fl, ph, by = 1, hc = 1) {
  const C = [['#a9adb6', '#6d4a3c', '#1f5a4c', '#e2b63f'], ['#b4b8c0', '#f1efea', '#5b3d31', '#6f7c8e'], ['#8d6f55', '#7a5d47', '#86694f', '#c98a45']][kind];
  g.save(); g.rotate(-.3 * fl); g.translate(0, -6 * fl);
  const bs = (by < 0 ? -1 : 1) * Math.max(.46, Math.abs(by)); g.save(); g.scale(bs, 1);
  if (fl > .02) { const y = -30 - 62 * fl * (.45 + .55 * Math.sin(ph)); g.fillStyle = kind === 2 ? '#6d5442' : '#7d828e'; g.beginPath(); g.moveTo(14, -34); g.quadraticCurveTo(12, y * .8 - 12, -26, y - 14); g.quadraticCurveTo(-40, y * .5 - 12, -30, -28); g.fill(); }
  const lit = (c, y0, y1, a, b) => { const q = g.createLinearGradient(0, y0, 0, y1), v = rgb3(c); q.addColorStop(0, css(mix3(v, [255, 250, 240], a))); q.addColorStop(.5, css(v)); q.addColorStop(1, css(mix3(v, [24, 30, 56], b))); return q; };   // 上面受天光，下面背光
  g.fillStyle = lit(C[0], -42, 0, .3, .42); g.beginPath(); g.moveTo(-56, -22); g.bezierCurveTo(-40, -42, 10, -46, 36, -30); g.bezierCurveTo(50, -20, 48, -6, 40, 0); g.lineTo(-38, 0); g.bezierCurveTo(-48, -4, -54, -12, -56, -22); g.fill();
  MAT.fill('plume', {a: .3, s: .36});
  g.fillStyle = lit(kind === 2 ? '#5f4836' : '#2b2c34', -40, -8, .22, .3); g.beginPath();                                                     // 尾
  if (kind === 1) { g.moveTo(-40, -30); g.lineTo(-86, -40); g.lineTo(-46, -12); } else { g.moveTo(-38, -32); g.lineTo(-64, -30); g.lineTo(-46, -8); } g.fill();
  if (kind === 0) { g.strokeStyle = '#f0eee8'; g.lineWidth = 2.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(-42, -13); g.lineTo(-60, -25); g.stroke(); }
  const wc = rgb3(kind === 2 ? '#725843' : '#868b97'), pale = kind === 2 ? [186, 152, 112] : [214, 217, 224], deep = kind === 2 ? [58, 42, 32] : [58, 62, 78];
  for (let i = 3; i >= 0; i--) { g.fillStyle = css(mix3(wc, deep, .3 + .16 * i)); g.beginPath(); g.moveTo(-8, -34 + i * 3); g.quadraticCurveTo(-40, -38 + i * 3.4, -62 + i * 5, -29 + i * 4); g.quadraticCurveTo(-34, -20 + i * 2, -8, -20); g.fill(); }        // 翅尖几根长羽
  const wing = () => { g.beginPath(); g.moveTo(18, -34); g.bezierCurveTo(-8, -46, -32, -40, -48, -28); g.bezierCurveTo(-28, -14, 0, -11, 18, -34); };
  g.fillStyle = lit(kind === 2 ? '#725843' : '#868b97', -44, -13, .3, .3); wing(); g.fill(); g.save(); g.clip();
  for (let r = 2; r >= 0; r--) for (let i = 6 - r; i >= 0; i--) { const x = 12 - r * 5 - i * 8.6, y = -38 + r * 7.6 + i * .5; g.fillStyle = css(mix3(wc, deep, .12 * r + .22 * rnd(i, r + 860))); g.beginPath(); g.ellipse(x, y, 7.4, 4.8, .2, 0, TAU); g.fill(); g.strokeStyle = css(pale, .62); g.lineWidth = .9; g.beginPath(); g.ellipse(x, y, 7.4, 4.8, .2, .3, 2.9); g.stroke(); }     // 一片片覆羽，浅色的边
  g.restore();
  if (kind !== 1) { const band = (d, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(-30 - d, -23 - d); g.quadraticCurveTo(-20, -25.4 - d, -10 + d, -25 - d); g.lineTo(-14 + d, -20.6 + d); g.quadraticCurveTo(-24, -19.6 + d, -33 - d, -19.4 + d); g.fill(); };      // 翼镜：两道细白边夹着的蓝
    const q = g.createLinearGradient(-32, 0, -11, 0); q.addColorStop(0, '#2b3f70'); q.addColorStop(.6, '#4a6ea8'); q.addColorStop(1, '#2c4478'); band(1, kind === 2 ? '#c9bba6' : '#dfe0e2'); band(0, q); }
  g.fillStyle = lit(C[1], -36, 0, .26, .42); g.beginPath(); g.moveTo(22, -36); g.bezierCurveTo(46, -36, 56, -18, 44, 0); g.lineTo(24, 0); g.bezierCurveTo(34, -12, 32, -26, 22, -36); g.fill(); MAT.fill('plume', {a: .22, s: .3});
  g.restore();
  if (Math.abs(by) < .6) { g.fillStyle = C[1]; g.globalAlpha = clamp((.6 - Math.abs(by)) * 4); g.beginPath(); g.ellipse(0, -17, 24, 20, 0, 0, TAU); g.fill(); g.globalAlpha = 1; }
  const nx = 36 * (Math.abs(by) < .46 ? by : bs); g.translate(nx, 0); g.scale(hc < 0 ? -Math.max(.5, -hc) : Math.max(.5, hc), 1); g.translate(-36, 0);
  const hx = lerp(48, 66, dip), hy = lerp(-60, -12, dip);
  const gl = kind === 0, nc = rgb3(kind === 1 ? C[1] : C[2]), hc3 = rgb3(C[2]), neck = (dx, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(36 + dx, -26); g.quadraticCurveTo(lerp(46, 56, dip) + dx, lerp(-40, -34, dip), hx - 3 + dx, hy + 6); g.stroke(); };
  g.lineCap = 'round'; neck(0, 17, css(nc)); neck(-4, 8, css(mix3(nc, [14, 18, 40], .42), .7)); neck(4, 4, css(mix3(nc, gl ? [92, 214, 160] : [255, 248, 232], gl ? .5 : .4), .6));       // 背面暗，迎光一侧亮；绿头的亮是绸子那样的光
  if (kind === 0 && dip < .5) { g.strokeStyle = '#f4f1ea'; g.lineWidth = 4; g.beginPath(); g.moveTo(33, -40); g.lineTo(51, -37); g.stroke(); }
  g.save(); g.translate(hx, hy); g.rotate(.8 * dip);
  g.fillStyle = C[3]; g.beginPath(); g.moveTo(9, -5); g.quadraticCurveTo(18, 0, 31, 1); g.quadraticCurveTo(32, 6, 24, 6); g.lineTo(8, 6); g.fill();
  g.strokeStyle = 'rgba(40,30,20,.5)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(11, 4); g.lineTo(29, 4.4); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(13, -1.6); g.lineTo(23, 1); g.stroke();
  { const q = g.createRadialGradient(3, -6, 1, 0, 0, 15); q.addColorStop(0, css(mix3(hc3, gl ? [110, 226, 170] : [255, 244, 224], gl ? .62 : .32))); q.addColorStop(.5, css(hc3)); q.addColorStop(1, css(mix3(hc3, gl ? [22, 22, 66] : [30, 22, 34], .5))); g.fillStyle = q; }
  g.beginPath(); g.ellipse(0, 0, 14, 11.5, 0, 0, TAU); g.fill();
  if (kind === 2) { g.strokeStyle = 'rgba(52,36,28,.6)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-10, -3); g.lineTo(9, -3.4); g.stroke(); }                              // 雌鸭的过眼纹
  g.fillStyle = '#14151c'; g.beginPath(); g.arc(5, -3, 2.1, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(5.7, -3.8, .7, 0, TAU); g.fill(); g.restore();
  if (fl > .02) { const y = -30 - 78 * fl * (.45 + .55 * Math.sin(ph)); g.fillStyle = kind === 2 ? '#a08468' : '#c3c7cf'; g.beginPath(); g.moveTo(22, -32); g.quadraticCurveTo(16, y * .8 - 12, -20, y - 18); g.quadraticCurveTo(-34, y * .5 - 12, -22, -24); g.fill();
    g.lineCap = 'round'; for (let i = 0; i < 7; i++) { const k = i / 6; g.strokeStyle = kind === 2 ? 'rgba(70,48,34,.5)' : 'rgba(84,90,112,.5)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(lerp(16, -18, k), -28); g.quadraticCurveTo(lerp(12, -28, k), y * .55 - 10, lerp(-8, -28, k), lerp(y - 10, y * .55 - 14, k)); g.stroke(); } }
  g.restore();
}

// ======== 鸟群 ========
const sOf = y => .1 + .00148 * (y - HY);
const BIRDS = [];
(() => {
  const inFood = (x, y, k) => ((x - FOOD.x) / (FOOD.rx * k)) ** 2 + ((y - FOOD.y) / (FOOD.ry * k)) ** 2 < 1;
  const add = (n, sw, y0, y1, x0, x1, gap, seed, pow = 1) => {
    let got = 0;
    for (let i = 0; i < 2400 && got < n; i++) {
      const y = lerp(y0, y1, Math.pow(rnd(i, seed), pow)), x = lerp(x0, x1, rnd(i, seed + 1)), s = sOf(y), far = y < 1240;
      if (x > EX - 70 * s && y > 1236 && y < water(Math.max(EX, x)) + (sw ? 34 : 14)) continue;                        // 栈桥
      if (sw && x < 590 + 130 * s && y > 1240 && y - 205 * s < 1346) continue;                                           // 地名那一条
      const face = x < (far ? FOOD.x : NEAR.x) ? 1 : -1;
      if (far && inFood(x + face * 60 * s, y, .72)) continue;                                                            // 食落下的那片水先留着
      if (BIRDS.some(b => Math.abs(b.y - y) < (sw && b.sw ? 62 : 30) * s && Math.abs(b.x - x) < (sw && b.sw ? gap : gap * .62) * s)) continue;
      const r = j => rnd(got + .37, seed + j), out = (sw ? 205 : 115) * s + 230 * r(3);
      // 喊之前：远处的散在天边，近处的都还在画面外。从哪边来就朝哪边，路上不用翻面
      BIRDS.push({sw, x, y, face, x0: far ? x - face * lerp(120, 480, r(3)) * s : face > 0 ? Math.min(-out, x - 200) : Math.max(W + out, x + 200), y0: far ? lerp(HY + 14, Math.min(y, 1130), .15 + .6 * r(4)) : y > 1540 ? y + 90 * r(4) - 30 : y + 20 * (r(4) - .5),
        d0: far && !sw && r(5) < .5 ? -1 : 1, turn: 2.08 + .35 * r(6), go: 2.35 + .75 * r(7), dur: 2.4 + 1.1 * r(8), ph: r(9), kind: r(10) < .3 ? 0 : r(10) < .62 ? 1 : 2,
        fl: !sw && (far ? inFood(x, y, 1.35) && r(11) < .5 : x > 380 && x < 720 && y < 1545 && r(11) < .5) ? 5.25 + 3.2 * r(12) : 0, hz: .45 + .4 * r(13)}); got++;
    }
  };
  add(7, 1, 1105, 1236, -10, 610, 150, 71);              // 桥后面，围着食
  add(6, 1, 1050, 1236, 640, 1100, 175, 75, .8);         // 桥后面，右边
  add(15, 1, 1515, 1815, 20, 1070, 215, 92);             // 近处
  add(22, 0, 1392, 1545, 10, 720, 150, 113);             // 桥头前面
  add(22, 0, 1100, 1236, -10, 610, 90, 134);
  add(14, 0, 1030, 1236, 600, 1100, 100, 137, .7);
  add(18, 0, 1500, 1800, 10, 1070, 130, 155);
})();
// 食一落下，围着的往里挤：in 是挤进去多少
for (const b of BIRDS) { const d = Math.hypot((b.x - FOOD.x) / FOOD.rx, (b.y - FOOD.y) / FOOD.ry); b.in = b.y < 1240 && b.x < 640 && d < 2 ? .3 + .2 * b.ph : 0; }
const surge = (b, u) => { const k = b.in * smooth(clamp((u - 5.2 - .6 * b.hz) / 2)); return [lerp(b.x, FOOD.x - b.face * 40, k), lerp(b.y, FOOD.y, k)]; };
// 什么时候到：先来一两只，后来越来越多，7.6（最后一把）正好满。先定到的时刻，再按路程和速度倒推几时动身
const FULL = 7.6, EARLY = [BIRDS.filter(b => b.sw && b.y > 1500 && b.x < 420).sort((a, b) => b.x - a.x)[0], BIRDS.filter(b => !b.sw && b.y > 1390 && b.y < 1545 && b.x > 380).sort((a, b) => a.x - b.x)[0]];
BIRDS.forEach((b, n) => {
  const e = EARLY.indexOf(b), far = b.y < 1240, len = Math.hypot(b.x - b.x0, (b.y - b.y0) * 2) / sOf(lerp(b.y0, b.y, .6)), r = rnd(n + .5, 177);
  b.dur = clamp(len / (b.sw ? 215 : 235), 2.2, 4.9);
  const at = e >= 0 ? 0 : far ? 4.6 + (FULL - 4.7) * r ** .85 : 5.1 + (FULL - 5.1) * (b.sw ? .3 + .7 * r : r) ** .55;
  b.go = Math.max(e >= 0 ? 2.02 + .3 * e : 2.45 + .5 * b.hz, at - b.dur); b.dur = Math.min(b.dur, FULL + .1 - b.go);
  if (b.fl) { b.fl = Math.max(b.fl, b.go + b.dur + .15); if (b.fl > 8.8) b.fl = 0; }
});
const FLUT = BIRDS.map((b, n) => b.fl && {b, n}).filter(Boolean);
// 游过来：慢慢起速，匀着划，老远就开始收
const smooth = k => k * k * (3 - 2 * k);
const paddle = k => { k = clamp(k); const a = .3, d = .45, v = 1 / (1 - (a + d) / 2); return k < a ? v * k * k / (2 * a) : k > 1 - d ? 1 - v * (1 - k) ** 2 / (2 * d) : v * (k - a / 2); };
const stroke = k => k <= 0 || k >= 1 ? 0 : Math.min(1, k / .3, (1 - k) / .45);             // 此刻有多快，0–1
function state(b, u, t) {
  const p = paddle((u - b.go) / b.dur), calm = Math.min(u, b.go) * 9, [tx, ty] = surge(b, u), y = lerp(b.y0, ty, p), s = sOf(y);
  let x = lerp(b.x0 + b.d0 * b.face * calm * sOf(b.y0), tx, p) + 6 * s * p * Math.sin(TAU * (t * .35 + b.ph)), peck = 0;      // 到了还在挤
  for (const k of b.peck) { const a = u - k.u; if (a < -.3 || a > .75) continue; const v = ramp(a, -.3, .05) * (1 - ramp(a, .3, .75)); peck = Math.max(peck, v); x += k.dx * v; }   // 探过去啄一口
  const w = .5 - .5 * Math.cos(TAU * (t * b.hz + b.ph)), up = 1.86 + .3 * b.ph;                                         // 喊之前有的在低头找吃的，听见就抬头，有早有晚
  const dip = Math.max((b.ph < .45 ? .95 : 0) * Math.sqrt(w) * (1 - ramp(u, up, up + .28)), peck);
  return {x, y, s, sx: b.face, v: stroke((u - b.go) / b.dur), nod: .022 * Math.sin(TAU * (t * b.hz + b.ph)), dip: dip < .004 ? 0 : clamp(dip), by: b.d0 > 0 ? 1 : -Math.cos(Math.PI * ramp(u, b.turn + .16, b.turn + .62)), hc: b.d0 > 0 ? 1 : -Math.cos(Math.PI * ramp(u, b.turn, b.turn + .24)),
    fl: b.fl ? ramp(u, b.fl, b.fl + .15) * (1 - ramp(u, b.fl + .6, b.fl + .85)) : 0, ph: TAU * 5.5 * t + b.ph * 9};
}
// 没在低头、没在转身的鸟，姿势都一样：每种画好几档大小（一档差 √2），用时挑刚好够大的一档贴上去。远处的也照近处的细节画，不会显得平
const BOX = {1: [-152, -210, 372, 222], 0: [-104, -88, 196, 106]}, SPR = {};
function sprite(b, z) {
  const n = Math.max(0, Math.floor(-2 * Math.log2(Math.min(1, z / 1.12)))), id = (b.sw ? 's' : b.kind) + '.' + n; if (SPR[id]) return SPR[id];
  const k = 1.12 * 2 ** (-n / 2), B = BOX[+b.sw], c = document.createElement('canvas'), keep = g; c.width = Math.ceil(B[2] * k); c.height = Math.ceil(B[3] * k);
  g = c.getContext('2d'); g.scale(k, k); g.translate(-B[0], -B[1]); if (b.sw) swanSwim(L, 0, true); else { g.scale(1.12, 1.12); duck(b.kind, 0, 0, 0); } g = keep; return SPR[id] = {c, x: B[0], y: B[1], w: c.width / k, h: c.height / k};
}
function wake(b, q) {                                                         // 前胸推开的水痕：两道淡淡的斜线，停下就没了
  if (q.v < .03) return; const x0 = b.sw ? 98 : 52, l = (b.sw ? 230 : 140) * (.4 + .6 * q.v);
  g.lineCap = 'round'; g.lineWidth = 2.6;
  for (const [dy, a] of [[26, .5], [-13, .3]]) { const c = g.createLinearGradient(x0, 0, x0 - l, 0); c.addColorStop(0, css([214, 224, 240], a * q.v)); c.addColorStop(1, css([214, 224, 240], 0)); g.strokeStyle = c; g.beginPath(); g.moveTo(x0 + 4, 0); g.quadraticCurveTo(x0 - l * .3, dy * .55, x0 - l, dy); g.stroke(); }
}
function bird(b, q, t, flip) {
  const m = 230 * q.s; if (q.x < -m || q.x > W + m) return;                  // 画面外的不画
  g.save(); g.translate(q.x, q.y + (flip ? 0 : swell(q.x, q.y, t) * q.s)); g.scale(q.s * q.sx, q.s * (flip ? -1 : 1));
  if (!flip) wake(b, q);
  g.rotate(q.nod);
  if (!q.dip && !q.fl && Math.abs(q.by) === 1 && q.hc === q.by) { g.scale(q.by, 1); const e = sprite(b, q.s * (flip ? .6 : 1)); g.imageSmoothingQuality = 'low'; g.drawImage(e.c, e.x, e.y, e.w, e.h); }
  else if (b.sw) swanSwim(L, q.dip, !flip); else { g.scale(1.12, 1.12); duck(b.kind, q.dip, q.fl, q.ph, q.by, q.hc); }
  g.restore();
}

// ======== 栈桥 ========
// 都不动，各画一次存成贴图：板面和后排桩一张，前排桩一张（要盖在人前面）
const POSTS = [612, 742, 884, 1040], R = 1130, DB = {x: 540, y: 1170, w: 560, h: 330};
const col = (x0, x1, st) => { const q = g.createLinearGradient(x0, 0, x1, 0); st.forEach(([k, c]) => q.addColorStop(k, css(c))); return q; };
const row = (y0, y1, st) => { const q = g.createLinearGradient(0, y0, 0, y1); st.forEach(([k, c]) => q.addColorStop(k, css(c))); return q; };
const SNOWT = mix3(L.snow, WHITE3, .45), SNOWS = mix3(L.shade, L.snow, .3), SNOWD = mix3(L.shade, L.top, .3);
function post(x, y0, y1, w, wet) {                                           // 圆木桩，顶上圆圆一坨雪
  const h = w / 2; g.fillStyle = col(x - h, x + h, [[0, [104, 84, 76]], [.24, [152, 128, 112]], [.5, [110, 88, 80]], [.82, [62, 49, 54]], [1, [78, 66, 76]]]);
  g.beginPath(); g.moveTo(x - h, y0); g.lineTo(x + h, y0); g.lineTo(x + h, y1); g.quadraticCurveTo(x, y1 + w * .22, x - h, y1); g.closePath(); g.fill(); MAT.fill('wood', {a: .5, s: .55, rot: Math.PI / 2, x});
  g.save(); g.clip();
  for (let i = 0; i < 4; i++) { const cx = x + w * (.75 * rnd(i, x) - .35), cy = lerp(y0 + 16, y1 - 20, rnd(i, x + 1)), l = 12 + 22 * rnd(i, x + 2); g.strokeStyle = 'rgba(34,24,30,.6)'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(cx, cy); g.quadraticCurveTo(cx + 1.6, cy + l / 2, cx - .6, cy + l); g.stroke(); }     // 干裂的口子
  g.fillStyle = row(y0, y0 + w * .9, [[0, [34, 32, 60, 1]], [1, [34, 32, 60]]].map(([k, c], i) => [k, c])); g.globalAlpha = .28; g.fillRect(x - h, y0, w, w * .42); g.globalAlpha = 1;            // 雪帽压下来的影
  if (wet) { const q = g.createLinearGradient(0, y1 - 26, 0, y1 + 2); q.addColorStop(0, 'rgba(18,22,40,0)'); q.addColorStop(1, 'rgba(18,22,40,.72)'); g.fillStyle = q; g.fillRect(x - h, y1 - 26, w, 34); }                        // 贴水的一截是湿的
  g.restore();
  const cy = y0 - w * .16, cap = () => { g.beginPath(); g.moveTo(x - w * .66, y0 + w * .12); g.bezierCurveTo(x - w * .86, y0 - w * .42, x - w * .5, y0 - w * .86, x - w * .02, y0 - w * .84); g.bezierCurveTo(x + w * .52, y0 - w * .84, x + w * .84, y0 - w * .36, x + w * .66, y0 + w * .14); g.quadraticCurveTo(x + w * .34, y0 + w * .34, x + w * .1, y0 + w * .2); g.quadraticCurveTo(x - w * .3, y0 + w * .38, x - w * .66, y0 + w * .12); };
  const q = g.createRadialGradient(x - w * .26, cy - w * .4, w * .06, x - w * .06, cy - w * .1, w * .92); q.addColorStop(0, css(WHITE3)); q.addColorStop(.42, css(SNOWT)); q.addColorStop(.74, css(SNOWS)); q.addColorStop(1, css(SNOWD)); g.fillStyle = q; cap(); g.fill(); MAT.fill('snow', {a: .12, s: .6});
}
function drawDeck() {
  // 桥下：影子，里面隐约有横梁
  g.fillStyle = row(front(EX), water(R), [[0, [26, 24, 38]], [1, [40, 42, 62]]]); g.beginPath(); g.moveTo(EX + 8, front(EX) + 10); g.lineTo(R, front(R) + 10); g.lineTo(R, water(R)); g.lineTo(EX + 14, water(EX)); g.fill();
  POSTS.forEach((x, i) => post(x + 26 + i * 8, back(x) - 64, back(x) + 8, 15));
  // 板面：一块块横铺的木板。b 是板缝在后沿的位置，k 从后沿 0 到前沿 1
  const P = (b, k) => { const xf = EX + (b - 614) * 1.09, x = lerp(b, xf, k); return [x, lerp(back(b), front(xf), k)]; };
  const strip = (b0, b1, k0, k1) => { g.beginPath(); [[b0, k0], [b1, k0], [b1, k1], [b0, k1]].forEach(([b, k], i) => g[i ? 'lineTo' : 'moveTo'](...P(b, k))); g.closePath(); };
  let b = 614; for (let i = 0; b < R; i++) { const w = 21 + 5 * rnd(i, 801), tone = rnd(i, 802), c = mix3([146, 122, 108], [178, 156, 138], tone), [, y0] = P(b, 0), [, y1] = P(b, 1);
    g.fillStyle = row(y0, y1, [[0, mix3(c, [70, 62, 84], .25)], [.45, c], [1, mix3(c, [255, 236, 214], .1)]]); strip(b, b + w, 0, 1); g.fill(); MAT.fill('wood', {a: .55, s: .5, rot: Math.PI / 2 + .3, x: b * 3.1, y: 90 * tone});
    g.lineCap = 'butt'; g.strokeStyle = 'rgba(28,20,28,.85)'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(...P(b + w - 1, 0)); g.lineTo(...P(b + w - 1, 1)); g.stroke();                 // 板缝
    g.strokeStyle = 'rgba(255,238,216,.5)'; g.lineWidth = 1.1; g.beginPath(); g.moveTo(...P(b + 1.2, 0)); g.lineTo(...P(b + 1.2, 1)); g.stroke();                                     // 板边迎光的棱
    for (const k of [.27, .72]) { const [nx, ny] = P(b + w * .5, k); g.fillStyle = 'rgba(40,32,40,.7)'; g.beginPath(); g.ellipse(nx, ny, 1.5, 1, 0, 0, TAU); g.fill(); }
    b += w; }
  // 踩剩下的薄雪：卡在板缝边上
  for (let i = 0; i < 40; i++) { const bb = lerp(624, R, rnd(i, 811)), e = rnd(i, 812) < .5, k = e ? .16 + .14 * rnd(i, 813) : .68 + .14 * rnd(i, 813), [x, y] = P(bb, k), w = 5 + 13 * rnd(i, 814); g.fillStyle = css(mix3(SNOWS, SNOWT, rnd(i, 815)), .85); g.beginPath(); g.ellipse(x, y, w, w * .24, -.05, 0, TAU); g.fill(); }
  const edge = (k, amp, seed) => bb => k + amp * (vnoise(bb * .02, seed) - .5) + amp * .16 * (vnoise(bb * .06, seed + 1) - .5);
  const bandS = (k0, k1, dy) => { g.beginPath(); for (let q = 606; q <= R + 8; q += 6) { const [x, y] = P(q, k0(q)); g[q === 606 ? 'moveTo' : 'lineTo'](x, y); } for (let q = R + 8; q >= 606; q -= 6) { const [x, y] = P(q, k1(q)); g.lineTo(x, y + dy); } g.closePath(); };
  // 后沿的积雪：上面受光，朝我们的一面有厚度、背光，压着板的地方一道影
  const e1 = edge(.19, .2, 805); g.fillStyle = 'rgba(40,34,62,.4)'; bandS(() => 0, e1, 8); g.fill(); g.fillStyle = css(mix3(SNOWS, SNOWD, .4)); bandS(() => -.02, e1, 4.5); g.fill();
  g.fillStyle = css(SNOWT); bandS(() => -.06, e1, 0); g.fill(); MAT.fill('snow', {a: .13, s: .8});
  // 前沿：板的厚度（侧面的梁），再是垂下来一点的积雪
  g.fillStyle = row(front(EX), front(R) + 32, [[0, [128, 104, 94]], [.5, [104, 84, 80]], [1, [84, 68, 72]]]); const beam = () => { g.beginPath(); g.moveTo(EX, front(EX)); g.lineTo(R, front(R)); g.lineTo(R, front(R) + 32); g.lineTo(EX, front(EX) + 22); g.closePath(); }; beam(); g.fill();
  g.save(); g.clip(); g.translate(EX, front(EX)); g.rotate(.17); g.fillStyle = 'rgba(0,0,0,0)'; g.beginPath(); g.rect(-20, -10, 620, 60); MAT.fill('wood', {a: .6, s: .6}); g.restore();
  g.strokeStyle = 'rgba(20,16,28,.7)'; g.lineWidth = 3; g.beginPath(); g.moveTo(EX, front(EX) + 21); g.lineTo(R, front(R) + 31); g.stroke();
  g.fillStyle = 'rgba(24,20,40,.42)'; g.beginPath(); g.moveTo(EX, front(EX)); g.lineTo(R, front(R)); for (let x = R; x >= EX; x -= 7) g.lineTo(x, front(x) + 15 + 9 * vnoise(x * .03, 807)); g.fill();
  const e2 = edge(.84, .13, 806), drip = x => 6 + 9 * vnoise(x * .03, 807) + 3 * vnoise(x * .11, 808);
  const lip = d => { g.beginPath(); for (let q = 610; q <= R + 8; q += 6) { const [x, y] = P(q, e2(q)); g[q === 610 ? 'moveTo' : 'lineTo'](x, y); } for (let x = R + 8; x >= EX - 5; x -= 6) g.lineTo(x, front(x) + d(x)); g.closePath(); };
  g.fillStyle = css(mix3(SNOWS, SNOWD, .35)); lip(drip); g.fill(); MAT.fill('snow', {a: .13, s: .8}); g.fillStyle = css(mix3(SNOWT, SNOWS, .45)); lip(x => drip(x) * .45); g.fill(); g.fillStyle = css(SNOWT); lip(x => -2 + 3 * vnoise(x * .05, 809)); g.fill(); MAT.fill('snow', {a: .13, s: .8});
  // 人和桶压下来的影：光从左上来，影偏右
  const sh = [40, 32, 58]; for (const [P0, r] of [[MAN, 1], [KID, .62]]) { MAT.soft(P0.x + 12 * r, P0.y + 7, 92 * r, 15 * r + 3, .6, sh); MAT.soft(P0.x - 30 * r, P0.y + 5, 44 * r, 9 * r + 2, .8, sh); MAT.soft(P0.x + 16 * r, P0.y + 5, 44 * r, 9 * r + 2, .8, sh); }
  MAT.soft(MAN.x - 70, MAN.y + 3, 34, 7, .32, sh);
}
const drawFront = () => [590, 742, 1000].forEach((x, i) => post(x, front(x) - 34 - i * 3, water(x) + 4, 20 + i * 2, true));
const bake = fn => { let c = null; return () => { if (!c) { const keep = g; c = document.createElement('canvas'); c.width = DB.w; c.height = DB.h; g = c.getContext('2d'); g.translate(-DB.x, -DB.y); fn(); g = keep; } g.drawImage(c, DB.x, DB.y); }; };
const deck = bake(drawDeck), frontPosts = bake(drawFront);

const splashes = SPL();
function SPL() { return FLUT.flatMap(({b, n}) => [0, .3, .55].map((d, i) => ({t0: U0 + b.fl + .1 + d, b, u: sOf(b.y) * .9, k: .55, n: 12, seed: 900 + n * 4 + i, a: .06}))); }

// 水面每多算一圈涟漪都要整幅重算，这是最慢的一步：只留最要紧的几圈，淡完就不算
function ripples(t) {
  const all = SOURCES.concat(splashes.filter((s, i) => i % 3 === 0).map(s => ({t0: s.t0, x: s.b.x, y: s.b.y, a: s.a})));
  return all.map(s => { const a = t - s.t0; return {...s, a: a < 0 || a > 1.8 ? 0 : s.a * (1 - ramp(a, .7, 1.8))}; }).filter(s => s.a > .002).sort((a, b) => b.t0 - a.t0).slice(0, 4);
}
function draw(u, t) {
  prep();
  drawSky(L, t); drawRange(LR, HY, false);
  glowAt(mix3(L.low, WHITE3, .3), .22, 540, HY - 4, 760, 40, 1.4);
  const list = BIRDS.map(b => ({b, q: state(b, u, t)}));
  list.forEach(o => { const q = o.q; if (q.y > 1236 && q.x > EX - 60 * q.s && q.y < water(Math.max(EX, q.x)) + 14) q.y = water(Math.max(EX, q.x)) + 14; });
  list.sort((a, b) => a.q.y - b.q.y);
  const isBack = o => o.q.y <= 1240, near = list.filter(o => !isBack(o));
  peopleSheet(u, t); beginMirror(HY);
  list.filter(isBack).forEach(o => bird(o.b, o.q, t, true));
  g.save(); g.translate(0, 2 * water(MAN.x) - 34); g.scale(1, -1); pastePeople(); g.restore();
  g.fillStyle = '#4a4048'; g.beginPath(); g.moveTo(EX, water(EX)); g.lineTo(1130, water(1130)); g.lineTo(1130, 2 * water(1130) - front(1130)); g.lineTo(EX, 2 * water(EX) - front(EX)); g.fill();
  near.forEach(o => bird(o.b, o.q, t, true));
  endMirror(HY, t, L, {deep: DEEP, rk: RK, amp: .32, sources: ripples(t)});
  grains(u, 'far'); list.filter(isBack).forEach(o => bird(o.b, o.q, t));
  deck(); pastePeople(); frontPosts(); grains(u, 'near');
  near.forEach(o => bird(o.b, o.q, t));
  if (u > 4) splashes.forEach(s => { const q = state(s.b, u, t); splash({...s, x: q.x, y: q.y}, since(t, s.t0), L); });
  fistful(u); grains(u, 'air');
}
shot(2, {light: () => L, deep: [38, 55, 90], draw});
})();
