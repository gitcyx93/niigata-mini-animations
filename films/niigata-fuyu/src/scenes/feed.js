(() => {
// ======== 第 2 场：下午 3 点，镜头贴着水面，从鸟群里往上看白鸟大叔在栈桥上撒食 ========
// 时间（u 秒）：2 喊，鸟抬头；先来一两只，陆续跟上，7.6 满湖（喊之前是空的）；3.45–4.02 手扬到最高停住，4.1 撒出；5.4 再撒一把；6.3 孩子撒；7.45 最后一把
// 机位：眼睛在水面上 EYE 个鸟单位高，地平线 HY。离得越近的东西越大、水线越低：水线 y = HY + EYE × 大小
// 光：太阳低，在左后方画面外一点。受光边在左上，暖；背光面偏蓝。天只到 y 700 以下才暖
const HY = 1400, EYE = 135, U0 = CUT[2], W2 = W / 2;
const L = {top: [58, 72, 112], mid: [150, 152, 168], low: [250, 222, 172], snow: [240, 232, 224], shade: [132, 140, 182], dark: [54, 54, 80], lamp: .3};
const DEEP = [50, 60, 90], GOLD = [255, 222, 156], COOL = [44, 54, 104];
const layer = (w, h) => { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; };
const into = (c, fn) => { const keep = g; g = c.getContext('2d'); g.save(); fn(); g.restore(); g = keep; return c; };
const once = fn => { let c = null; return () => c || (c = fn()); };
const col = (x0, x1, st) => { const q = g.createLinearGradient(x0, 0, x1, 0); st.forEach(([k, c, a]) => q.addColorStop(k, css(c, a === undefined ? 1 : a))); return q; };
const row = (y0, y1, st) => { const q = g.createLinearGradient(0, y0, 0, y1); st.forEach(([k, c, a]) => q.addColorStop(k, css(c, a === undefined ? 1 : a))); return q; };

// ======== 光：把一张画好的东西照成逆着低斜光的样子 ========
// 左边暖、右边和下面偏蓝；轮廓朝左上的那一条是受光面，宽 rim 像素，画在形状里面，不往外发光
const RIM = layer(1260, 780), SRC = layer(1260, 780);                        // 大小固定：中途改大小会让同一帧差一点点
const wipe = (c, w, h) => { c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, w + 2, h + 2); };
function relight(c, w, h, rim, o = {}) {
  const b = c.getContext('2d'), {cool = .5, warm = .3, edge = .95, dim = 0} = o; b.save(); b.setTransform(1, 0, 0, 1, 0, 0);
  const r = RIM.getContext('2d'), src = SRC.getContext('2d'); wipe(src, w, h); src.drawImage(c, 0, 0, w, h, 0, 0, w, h);
  b.globalCompositeOperation = 'source-atop';
  let q = b.createLinearGradient(0, 0, w, h * .7); q.addColorStop(0, css(GOLD, warm)); q.addColorStop(.38, css(GOLD, 0)); q.addColorStop(.42, css(COOL, 0)); q.addColorStop(1, css(COOL, cool)); b.fillStyle = q; b.fillRect(0, 0, w, h);
  if (dim) { b.fillStyle = css([38, 44, 82], dim); b.fillRect(0, 0, w, h); }
  for (const [k, a] of [[1.5, .2], [.85, .34], [.4, .95]]) {               // 由宽到窄叠三层，边上最亮，往里化开；越往下越弱
    wipe(r, w, h); r.drawImage(SRC, 0, 0, w, h, 0, 0, w, h); r.globalCompositeOperation = 'source-in';
    const v = r.createLinearGradient(0, 0, w * .25, h); v.addColorStop(0, css([255, 236, 190])); v.addColorStop(.55, css(GOLD, .8)); v.addColorStop(1, css([226, 180, 130], .35)); r.fillStyle = v; r.fillRect(0, 0, w, h);
    r.globalCompositeOperation = 'destination-out'; r.drawImage(SRC, 0, 0, w, h, rim * k, rim * k * .7, w, h); b.globalAlpha = edge * a; b.drawImage(RIM, 0, 0, w, h, 0, 0, w, h);
  }
  b.restore();
}

// ======== 天、远山 ========
const sky = once(() => into(layer(W, HY + 4), () => {
  g.fillStyle = row(0, HY, [[0, [44, 56, 96]], [.2, [58, 72, 112]], [.35, [82, 95, 130]], [.44, [116, 126, 150]], [.5, [156, 160, 172]], [.58, [200, 194, 186]], [.7, [230, 218, 196]], [.84, [244, 232, 208]], [1, [246, 226, 190]]]); g.fillRect(0, 0, W, HY + 4);
  g.drawImage(into(layer(W, HY + 4), () => {                               // 离太阳越远越冷：往右转成淡蓝灰，天顶不动
    const q = g.createLinearGradient(240, 1060, 1120, 900); q.addColorStop(0, css([176, 192, 216], 0)); q.addColorStop(.55, css([182, 196, 216], .55)); q.addColorStop(1, css([164, 182, 210], .86)); g.fillStyle = q; g.fillRect(0, 0, W, HY + 4);
    g.globalCompositeOperation = 'destination-in'; g.fillStyle = row(610, 860, [[0, [0, 0, 0], 0], [1, [0, 0, 0], 1]]); g.fillRect(0, 0, W, HY + 4); }), 0, 0);
  glowAt([255, 238, 198], .72, 120, 1010, 560, 330, 1.5); glowAt([255, 249, 230], .8, 80, 1040, 300, 200, 1.4);          // 太阳在左边的薄云后面，不露圆盘
  // 低处的薄云：几片大的，每片由许多软的小团叠成，下沿被太阳照暖，顶上散开。不拉成横条
  for (const [cx, cy, w, h, n] of [[170, 800, 420, 58, 26], [860, 716, 380, 50, 24], [560, 960, 460, 46, 24], [1010, 1010, 330, 52, 20]]) for (let i = 0; i < n; i++) {
    const u = rnd(i, cx) * 2 - 1, k = Math.sqrt(1 - u * u), x = cx + u * w * .8, y = cy + 14 * Math.sin(u * 3 + cx) + (rnd(i, cx + 1) - .55) * h * k * 1.3, r = h * (.6 + .9 * rnd(i, cx + 2)) * (.45 + .55 * k), low = clamp((y - cy) / h + .5);
    glowAt(mix3(mix3([176, 176, 192], [214, 200, 190], (cy - 700) / 320), mix3([255, 240, 208], [228, 232, 238], x / W), .35 + .65 * low), .17, x, y, r * 2.3, r, 1); }
  g.fillStyle = row(HY - 330, HY, [[0, [186, 186, 196]], [.55, [208, 202, 196]], [1, [232, 218, 194]]]); mountainPath(HY, 300, 11); g.globalAlpha = .62; g.fill();                             // 远山只剩一条淡影
  g.globalAlpha = 1; drawWoods(HY + 1, [186, 178, 178], [152, 146, 156], [226, 212, 194], [236, 226, 212], .55); g.fillStyle = css([170, 160, 162]); g.fillRect(0, HY, W, 4);
}));

const MAN = {x: 756, y: 1296, k: 3.78}, KID = {x: 452, y: 1274, k: 2.72};

// ======== 栈桥：从头顶横过去，近处在右。看得见侧面的梁、积雪的厚度、底面的板和一排排桩 ========
const topE = x => 1220 - 52 * x / W, fas = x => 28 + 20 * x / W, UND = 1376, BASE = 1484, VP = [420, HY], PY = 1050;
function roundPost(x, y0, y1, w, dark, cap) {
  const h = w / 2, m = c => mix3(c, [44, 38, 56], dark);
  g.fillStyle = col(x - h, x + h, [[0, m([250, 206, 146])], [.1, m([206, 160, 116])], [.28, m([124, 98, 88])], [.6, m([72, 58, 66])], [1, m([48, 44, 66])]]);
  g.beginPath(); g.moveTo(x - h, y0); g.lineTo(x + h, y0); g.lineTo(x + h, y1); g.quadraticCurveTo(x, y1 + w * .2, x - h, y1); g.closePath(); g.fill(); if (w > 14) MAT.fill('wood', {a: .55, s: .7, rot: Math.PI / 2, x});
  g.save(); g.clip(); if (w > 14) for (let i = 0; i < 7; i++) { const cx = x + w * (.8 * rnd(i, x) - .4), cy = lerp(y0, y1 - 40, rnd(i, x + 1)), l = 18 + 46 * rnd(i, x + 2); g.strokeStyle = 'rgba(28,20,30,.6)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(cx, cy); g.quadraticCurveTo(cx + 2, cy + l / 2, cx - 1, cy + l); g.stroke(); }
  g.fillStyle = row(y1 - w * 1.3, y1, [[0, [22, 24, 42], 0], [1, [22, 24, 42], .7]]); g.fillRect(x - h, y1 - w * 1.3, w, w * 1.6); g.restore();
  if (!cap) return;
  const c = () => { g.beginPath(); g.moveTo(x - w * .66, y0 + w * .1); g.bezierCurveTo(x - w * .84, y0 - w * .4, x - w * .5, y0 - w * .8, x, y0 - w * .78); g.bezierCurveTo(x + w * .52, y0 - w * .8, x + w * .82, y0 - w * .34, x + w * .66, y0 + w * .12); g.quadraticCurveTo(x, y0 + w * .34, x - w * .66, y0 + w * .1); };
  const q = g.createRadialGradient(x - w * .5, y0 - w * .5, w * .05, x - w * .2, y0 - w * .2, w * 1.05); q.addColorStop(0, css([255, 244, 214])); q.addColorStop(.35, css([244, 226, 206])); q.addColorStop(.7, css([160, 162, 196])); q.addColorStop(1, css([112, 118, 162])); g.fillStyle = q; c(); g.fill(); MAT.fill('snow', {a: .12, s: .8});
}
const pierBack = once(() => into(layer(W, 460), () => { g.translate(0, -PY); [[300, 17], [940, 21]].forEach(([x, w]) => roundPost(x, topE(x) - 62, topE(x) + 20, w, .1, true)); }));
const pier = once(() => into(layer(W, 460), () => {
  g.translate(0, -PY);
  const low = x => topE(x) + fas(x), toVP = (x, y, y1) => lerp(x, VP[0], (y1 - y) / (VP[1] - y));
  // 底面：板一条条往里收，越往里越透出对面水上的光
  const under = () => { g.beginPath(); g.moveTo(0, low(0)); g.lineTo(W, low(W)); g.lineTo(W, UND); g.lineTo(0, UND); g.closePath(); };
  g.fillStyle = row(1226, UND, [[0, [30, 27, 42]], [.5, [42, 36, 50]], [.86, [66, 52, 56]], [1, [104, 80, 70]]]); under(); g.fill(); g.save(); g.clip(); MAT.fill('wood', {a: .3, s: .9, rot: Math.PI / 2});
  for (let x = -2600; x < 3200; x += 46) { const y0 = 1200, x1 = toVP(x, y0, UND); g.strokeStyle = 'rgba(14,12,24,.7)'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y0); g.lineTo(x1, UND); g.stroke(); if (rnd(x, 41) > .72) { g.strokeStyle = 'rgba(236,184,120,.22)'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(x + 2, y0); g.lineTo(x1 + 1, UND); g.stroke(); } }
  for (const [k, h] of [[.36, 15], [.68, 9]]) { const y = x => lerp(low(x), UND, k); g.fillStyle = css([26, 22, 34]); g.beginPath(); g.moveTo(0, y(0)); g.lineTo(W, y(W)); g.lineTo(W, y(W) + h * 1.2); g.lineTo(0, y(0) + h); g.fill(); g.strokeStyle = 'rgba(196,146,100,.35)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(0, y(0) + h); g.lineTo(W, y(W) + h * 1.2); g.stroke(); }
  g.restore();
  for (const x of [96, 235, 372, 512, 690, 860, 1010]) roundPost(x, UND - 16, 1420, 11, .35);                                  // 最里面一排桩
  for (const x of [-4, 300, 560, 838, 1066]) roundPost(x, UND - 30, 1440, 19, .28);
  // 侧面的梁
  g.fillStyle = row(1165, 1262, [[0, [138, 106, 88]], [.5, [98, 76, 74]], [1, [62, 50, 60]]]); g.beginPath(); g.moveTo(0, topE(0)); g.lineTo(W, topE(W)); g.lineTo(W, low(W)); g.lineTo(0, low(0)); g.closePath(); g.fill(); MAT.fill('wood', {a: .6, s: .8, rot: -.048});
  g.fillStyle = col(0, W, [[0, GOLD, .34], [.5, GOLD, .08], [1, COOL, .3]]); g.fill();
  g.strokeStyle = 'rgba(16,12,24,.8)'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, low(0)); g.lineTo(W, low(W)); g.stroke();
  for (let i = 0; i < 9; i++) { const x = 60 + i * 124; g.fillStyle = 'rgba(24,18,28,.8)'; g.beginPath(); g.arc(x, topE(x) + fas(x) * .62, 3.2, 0, TAU); g.fill(); g.fillStyle = 'rgba(250,206,146,.6)'; g.beginPath(); g.arc(x - 1.2, topE(x) + fas(x) * .62 - 1.2, 1.2, 0, TAU); g.fill(); }
  [[552, 42], [1030, 52]].forEach(([x, w]) => roundPost(x, topE(x) - 74, BASE + (x > 900 ? 14 : 0), w, 0, true));
  // 沿边的积雪：从下面看，看见的是它的厚度。上沿受光，往下转冷，压着梁一道影
  const up = x => topE(x) - 12 - 13 * vnoise(x * .011, 805) - 5 * vnoise(x * .04, 806), dn = x => topE(x) + 3 + 10 * vnoise(x * .021, 807) + 4 * vnoise(x * .07, 808);
  const lip = (a, b) => { g.beginPath(); g.moveTo(-6, a(-6)); for (let x = 0; x <= W + 6; x += 6) g.lineTo(x, a(x)); for (let x = W + 6; x >= -6; x -= 6) g.lineTo(x, b(x)); g.closePath(); };
  g.fillStyle = 'rgba(20,16,34,.45)'; lip(x => topE(x), x => dn(x) + 6); g.fill();
  g.fillStyle = col(0, W, [[0, [196, 186, 204]], [1, [146, 150, 192]]]); lip(up, dn); g.fill(); MAT.fill('snow', {a: .14, s: .8});
  g.fillStyle = col(0, W, [[0, [255, 240, 208]], [.6, [250, 226, 194]], [1, [226, 206, 204]]]); lip(up, x => up(x) + 7 + 5 * vnoise(x * .03, 809)); g.fill();
  g.save(); lip(up, dn); g.clip(); for (const [x, r] of [[MAN.x + 4, 78], [KID.x - 6, 56]]) { MAT.soft(x + 10, up(x) + 5, r * 1.25, 15, .5, [58, 60, 112]); MAT.soft(x, up(x) + 1, r * .8, 8, .7, [48, 48, 92]); } g.restore();     // 腿压在雪上的影
  for (let i = 0; i < 26; i++) { const x = 20 + 1050 * rnd(i, 811); if (Math.abs(x - 552) < 34 || Math.abs(x - 1030) < 40) continue; const y = dn(x) - 2, l = 7 + 22 * rnd(i, 812) ** 2; g.fillStyle = css([214, 218, 236], .8); g.beginPath(); g.moveTo(x - 2.6, y); g.lineTo(x + 2.6, y); g.lineTo(x + .3, y + l); g.fill(); g.strokeStyle = css(GOLD, .9); g.lineWidth = 1; g.beginPath(); g.moveTo(x - 1.8, y); g.lineTo(x, y + l * .9); g.stroke(); }     // 小冰棱
}));

// ======== 人 ========
// 右手的位置：一串关键点，局部厘米，x 正是他面朝的方向（画面左）
const keyAt = (K, u) => { let i = 0; while (i < K.length - 1 && u >= K[i + 1][0]) i++; if (i === K.length - 1 || u < K[0][0]) return K[u < K[0][0] ? 0 : i].slice(1); const a = K[i], b = K[i + 1], k = ease(clamp((u - a[0]) / (b[0] - a[0]))); return a.slice(1).map((v, j) => lerp(v, b[j + 1], k)); };
// 大叔第一把甩得最急，关键点挨得太近，一段段缓起缓停会顿一下再跳：这一把改成一口气甩过去，手沿弧线走，身子早一点带、晚一点收
const key = (K, u) => {
  const o = keyAt(K, u); if (K !== MK || u <= 3.9 || u >= 4.4) return o;
  o[2] = lerp(keyAt(K, 3.9)[2], keyAt(K, 4.4)[2], ease((u - 3.9) / .5));
  if (u > 4.02 && u < 4.32) { const k = ease((u - 4.02) / .3), j = 1 - k, w = [j * j * j, 3 * j * j * k, 3 * j * k * k, k * k * k]; for (const i of [0, 1]) o[i] = [[-38, -181], [6, -197], [50, -176], [50, -118]].reduce((v, c, n) => v + c[i] * w[n], 0); }
  return o;
};
//               u    手x  手y   身体前倾（度）
const MK = [
  [1.45, -14, -82, 0], [1.85, 24, -130, -3], [2.0, 27, -129, 8], [2.65, 27, -129, 8],            // 吸一口气，拢着嘴喊
  [2.95, 24, -92, 4], [3.1, 24, -90, 4], [3.45, -36, -180, -6], [4.02, -38, -181, -8], [4.12, 14, -182, 0], [4.18, 42, -164, 5], [4.32, 50, -118, 9], [4.7, 34, -96, 4],
  [4.85, 24, -90, 4], [5.0, 24, -90, 4], [5.25, -20, -172, -4], [5.36, -20, -174, -4], [5.5, 44, -140, 6], [5.65, 48, -110, 7], [6.1, -10, -84, 2], [6.8, -10, -84, 2],
  [6.86, 24, -90, 3], [6.94, 24, -90, 3], [7.2, -35, -180, -5], [7.42, -37, -181, -7], [7.53, 36, -168, 5], [7.7, 50, -120, 8], [8.4, 0, -86, 1],
];
const KK = [
  [2.1, -12, -80, 0], [3.4, -12, -80, -2], [4.3, -12, -82, 0], [5.6, 14, -90, 2], [5.85, -12, -182, -7], [6.22, -13, -184, -8], [6.4, 42, -150, 8], [6.6, 46, -112, 9], [7.2, 6, -92, 1], [8, -8, -86, 0],
];
const calling = u => ramp(u, 1.8, 2) * (1 - ramp(u, 2.6, 2.8)) > .5, laughing = u => u > 4.2;      // 大叔张嘴喊、孩子张嘴笑
function manOpt(u, t) {
  const [hx, hy] = key(MK, u), call = ramp(u, 1.8, 2) * (1 - ramp(u, 2.6, 2.8)), look = ramp(u, 5.8, 6.15) * (1 - ramp(u, 6.75, 7.05)), up = ramp(u, 3.1, 3.4) * (1 - ramp(u, 4.0, 4.2));
  return {seed: 0, pose: 'stand', view: 'q', t, reach: [hx, hy], reachL: [25, -86], item: '', itemL: '', hat: true, face: calling(u) ? 'wow' : u > 4.3 ? 'smile' : 'calm', headYaw: 34 + 6 * look, headPitch: 6 * call + 7 * up - 13 * look, shadow: .12, holdL: bucket, ...(u > 1.8 && u < 4.4 ? {blink: 0} : {})};
}
const kidOpt = (u, t) => ({pose: 'stand', view: 'q', t, reach: key(KK, u), item: '', itemL: '', face: laughing(u) ? 'laugh' : 'smile', headYaw: 34, headPitch: 10 * ramp(u, 2.9, 3.4) * (1 - ramp(u, 4.4, 5)), shadow: .12});
// 食桶：提手在手心，桶挂在下面
// 人是左右翻过来画的：局部的右边是画面的左边，也就是受光的那边
let HANG = 0;                                                                // 桶总是往下垂，晚半拍荡回来
function bucket() {
  const lin = (x0, x1, st) => { const q = g.createLinearGradient(x0, 0, x1, 0); st.forEach(([k, c]) => q.addColorStop(k, c)); return q; };
  g.rotate(HANG);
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

// 从下往上看：越高的地方离镜头越远，收窄一点。人先画在一张图上，再一条条贴
const PB = {x: 250, y: 600, w: 780, h: 660}, sheet = layer(PB.w, PB.h), taper = y => 1.035 - .1 * clamp((1240 - y) / 620);
// 软的东西晚半拍：身子刚转过的角度，先欠着，再荡几下还回来（度）
const sway = (K, u, w = 7.5, damp = 2.6) => { let v = 0; for (let i = 0; i < 26; i++) { const a = i * .055; v += (key(K, u - a)[2] - key(K, u - a - .055)[2]) * Math.exp(-damp * (a + .03)) * Math.cos(w * (a + .03)); } return v; };
const bodyA = layer(PB.w, PB.h), PATCH = layer(200, 200);
function soften(P, who, o, K, u) {                                           // 帽球和衣摆：把画好的人按高度一条条错开
  const lag = sway(K, u), c = bodyA.getContext('2d'), a = key(K, u)[2] * Math.PI / 180, at = p => [P.x - P.k * (p[0] * Math.cos(a) - p[1] * Math.sin(a)) - PB.x, P.y + P.k * (p[0] * Math.sin(a) + p[1] * Math.cos(a)) - PB.y];
  const q = PATCH.getContext('2d'), hd = personHand(who, o, 'head'), [px, py] = at([hd[0], hd[1] - 17]), R = 12.5 * P.k, hand = at(personHand(who, o, 'r')), free = clamp((Math.hypot(hand[0] - px, hand[1] - (py - R * .8)) - R * 1.3) / R);
  const x0 = Math.round(px - R), y0 = Math.max(0, Math.round(py - 1.9 * R)), h = Math.round(py) - y0, w = Math.round(2 * R), d = clamp(lag * .95 * free * P.k, -13, 13);
  if (h > 0 && Math.abs(d) > .1) { q.clearRect(0, 0, 200, 200); q.drawImage(bodyA, x0, y0, w, h, 0, 0, w, h); c.clearRect(x0, y0, w, h); for (let y = 0; y < h; y += 2) c.drawImage(PATCH, 0, y, w, 2, x0 + d * ((h - y) / h) ** 1.3, y0 + y, w, 2.4); }
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); const wy = P.y - 92 * P.k - PB.y, hy = P.y - (who === 'g0' ? 62 : 40) * P.k - PB.y, ex = clamp(lag * .42 * P.k, -8, 8);
  const X = who === 'g0' ? 0 : 230, w2 = who === 'g0' ? 420 : PB.w - 230, top = Math.floor(wy / 4) * 4; g.drawImage(bodyA, X, 0, w2, top, X, 0, w2, top);      // 腰以上不动，整块贴
  for (let y = top; y < PB.h; y += 4) { const k = y < wy ? 0 : y < hy ? ((y - wy) / (hy - wy)) ** 1.4 : 1 - smooth(clamp((y - hy) / ((who === 'g0' ? 44 : 30) * P.k))); g.drawImage(bodyA, X, y, w2, 4, X + ex * k, y, w2, 4); } g.restore();
}
const hang = u => clamp(-key(MK, u)[2] + 1.6 * sway(MK, u, 5.6, 1.7), -14, 14);      // 桶相对身子转多少度
function peopleSheet(u, t) {
  sheet.getContext('2d').clearRect(0, 0, PB.w, PB.h); const mo = {...manOpt(u, t), ...MANWHO, shadow: 0}, ko = {...kidOpt(u, t), shadow: 0};
  HANG = hang(u) * Math.PI / 180;
  for (const [P, K, who, o] of [[MAN, MK, 'extra', mo], [KID, KK, 'g0', ko]]) {
    bodyA.getContext('2d').clearRect(0, 0, PB.w, PB.h);
    into(bodyA, () => { g.translate(-PB.x, -PB.y); g.translate(P.x, P.y); g.scale(-P.k, P.k); g.rotate(key(K, u)[2] * Math.PI / 180); if (who === 'g0') person(who, o); else { dyed(() => person(who, o)); boots(); } });
    into(sheet, () => soften(P, who, o, K, u));
  }
  into(sheet, () => { g.globalCompositeOperation = 'source-atop'; g.fillStyle = row(1105 - PB.y, 1192 - PB.y, [[0, [40, 40, 84], 0], [1, [40, 40, 84], .5]]); g.fillRect(0, 1105 - PB.y, PB.w, 100); });      // 腿靠近雪的一截暗下去
  relight(sheet, PB.w, PB.h, 6.5, {cool: .24, warm: 0, edge: 1, dim: .08});
}
const pastePeople = () => { for (let y = 0; y < PB.h; y += 4) { const z = taper(PB.y + y + 2), cx = 700; g.drawImage(sheet, 0, y, PB.w, 4, cx + (PB.x - cx) * z, PB.y + y, PB.w * z, 4); } };
function handAt(who, u) {                                                    // 手心在画面上的位置
  const P = who ? KID : MAN, a = key(who ? KK : MK, u)[2] * Math.PI / 180, h = who ? personHand('g0', kidOpt(u, U0 + u), 'r') : personHand('extra', {...manOpt(u, U0 + u), ...MANWHO}, 'r');
  const x = P.x - P.k * (h[0] * Math.cos(a) - h[1] * Math.sin(a)), y = P.y + P.k * (h[0] * Math.sin(a) + h[1] * Math.cos(a)); return [700 + (x - 700) * taper(y), y];
}

// ======== 谷子 ========
// 长圆，两头尖，壳上有顺着长的棱。r 是半长，face 0 侧过来（窄、暗）1 正过来；逆光时边上透亮
function rice(x, y, r, rot, face, a = 1) {
  g.save(); g.globalAlpha *= a; g.translate(x, y); g.rotate(rot); const b = r * (.26 + .17 * face), hull = () => { g.beginPath(); g.moveTo(-r, 0); g.bezierCurveTo(-r * .6, -b * 1.25, r * .5, -b * 1.35, r, -b * .12); g.bezierCurveTo(r * .55, b * 1.3, -r * .55, b * 1.25, -r, 0); g.closePath(); };
  if (r < 6) { g.fillStyle = css(mix3([196, 136, 58], [255, 238, 178], .35 + .65 * face)); hull(); g.fill(); g.restore(); return; }
  g.fillStyle = row(-b, b, [[0, mix3([236, 188, 98], [255, 240, 190], face)], [.5, [222, 170, 84]], [1, [146, 96, 48]]]); hull(); g.fill();
  if (r > 9) { g.save(); g.clip(); g.lineCap = 'round';
    for (const k of [-.62, -.2, .24, .66]) { g.strokeStyle = 'rgba(120,74,32,.55)'; g.lineWidth = Math.max(.8, r * .045); g.beginPath(); g.moveTo(-r * .96, 0); g.bezierCurveTo(-r * .5, b * 1.2 * k, r * .5, b * 1.25 * k, r * .98, -b * .1); g.stroke(); g.strokeStyle = 'rgba(255,240,196,.6)'; g.lineWidth = Math.max(.6, r * .028); g.beginPath(); g.moveTo(-r * .9, -b * .06); g.bezierCurveTo(-r * .5, b * (1.2 * k - .13), r * .5, b * (1.25 * k - .13), r * .94, -b * .14); g.stroke(); }
    if (r > 15) for (let i = 0; i < 26; i++) { g.fillStyle = i % 2 ? 'rgba(110,70,34,.35)' : 'rgba(255,244,210,.4)'; g.fillRect(r * (1.7 * rnd(i, 71) - .85), b * (1.6 * rnd(i, 72) - .8), r * .05, r * .03); }
    g.restore(); }
  g.strokeStyle = 'rgba(255,246,214,.95)'; g.lineWidth = Math.max(.9, r * .06); g.lineCap = 'round'; g.beginPath(); g.moveTo(-r * .9, -b * .16); g.bezierCurveTo(-r * .55, -b * 1.1, r * .4, -b * 1.2, r * .9, -b * .22); g.stroke();                // 迎光的一边
  g.strokeStyle = 'rgba(150,100,48,.9)'; g.lineWidth = Math.max(.8, r * .07); g.beginPath(); g.moveTo(-r * .98, 0); g.lineTo(-r * 1.16, b * .1); g.stroke(); g.restore();                                                                        // 短短的梗
}
// 每一把：u0–u1 陆续出手，落在水面上 x0–x1、y0–y1 一片。near 是扔得最近的几粒，朝镜头来，越来越大
const TOSS = [
  {u0: 4.1, u1: 4.38, who: 0, n: 130, near: 9, x0: 60, x1: 640, up: 60, seed: 1}, {u0: 5.38, u1: 5.62, who: 0, n: 84, near: 5, x0: 170, x1: 640, up: 70, seed: 2},
  {u0: 6.28, u1: 6.5, who: 1, n: 40, near: 4, x0: 150, x1: 420, up: 90, seed: 3}, {u0: 7.47, u1: 7.72, who: 0, n: 130, near: 10, x0: 50, x1: 650, up: 60, seed: 4}];
const GRAINS = [], FALL = 1700;
const sOf = y => Math.max(.02, (y - HY) / EYE);
const fly = (f, a) => { const k = a / f.d; return [lerp(f.h[0], f.x1, (1 - Math.exp(-f.drag * k)) / (1 - Math.exp(-f.drag))), f.h[1] + f.vy * a + (f.g || FALL) * a * a / 2, f.near ? 1 / lerp(1 / f.r0, 1 / f.r1, k ** .5) : lerp(f.r0, f.r1, k)]; };
let ready = false;
function prep() {
  if (ready) return; ready = true;
  for (const s of TOSS) {
    const hands = Array.from({length: 13}, (_, j) => handAt(s.who, lerp(s.u0, s.u1, j / 12)));
    for (let i = 0; i < s.n; i++) {
      const r = j => rnd(i, s.seed * 20 + 600 + j), near = i < s.near, q = near ? (i % 3 === 2 ? .8 + .2 * r(0) : .45 * (i + r(0)) / s.near) : clamp((i + r(0)) / s.n), hq = q * 12, j = Math.min(11, Math.floor(hq));
      const h = [lerp(hands[j][0], hands[j + 1][0], hq - j), lerp(hands[j][1], hands[j + 1][1], hq - j)], x1 = lerp(s.x0, s.x1, clamp(q + .62 * (r(4) - .5)));
      const y1 = 1448 + 215 * r(5) ** 1.5, up = Math.max(0, Math.min(h[1] - 634, s.up * (1.1 - .95 * q) * (.2 + 1.05 * r(6)))), rise = Math.sqrt(2 * up / FALL), d = rise + Math.sqrt(2 * (up + y1 - h[1]) / FALL);
      if (near) { for (let n = 0; n < 400; n++) {                              // 一条条试：不从人和桶前面过，落在水上不叠在一起
        const m = j => rnd(i * 401 + n, s.seed * 20 + 700 + j), side = n % 2, X = side ? lerp(530, 600, m(0)) : lerp(292, 540, m(0)), Y = lerp(1762, 1846, m(1)), D = side ? lerp(.5, .75, m(2)) : lerp(.8, 1.15, m(2)), G = 3100;
        const f = {near, u0: lerp(s.u0, s.u1, q), d: D, g: G, h, x1: X, y1: Y, vy: (Y - h[1] - G * D * D / 2) / D, drag: side ? .2 + 2 * m(3) : 2 + 5 * m(3), rot: TAU * r(11), spin: (r(12) < .5 ? -1 : 1) * (3 + 4 * r(13)), r0: 8, r1: 30 + 18 * r(7), eat: 1.3 + 2 * r(9)};
        let ok = !GRAINS.some(e => e.near && Math.abs(e.u0 - f.u0) < 2.5 && Math.abs(e.x1 - X) < 74);
        for (let k = .1; k < 1 && ok; k += .02) { const [x, y, R] = fly(f, k * D); if (y < 1200 && y > 610 && (x > 354 - R && x < 540 + R && y > 822 - R || x > 566 - R && y > 975 || x > 640 - R)) ok = false; }
        if (ok) { GRAINS.push(f); break; } }
        continue; }
      GRAINS.push({near, u0: lerp(s.u0, s.u1, q), d, h, x1, y1, vy: -FALL * rise, drag: near ? .3 : .5 + 2.4 * r(10), rot: TAU * r(11), spin: (r(12) < .5 ? -1 : 1) * (near ? 3 + 4 * r(13) : 7 + 13 * r(13)), r0: (s.who ? 4 : 4.6) + 2.6 * r(7), r1: near ? 21 + 15 * r(7) : 4.4 + 4.4 * sOf(y1) + 2 * r(7), eat: 1.3 + 2 * r(9)});
    }
  }
  for (const b of BIRDS) b.peck = [];
  for (const f of [...GRAINS].sort((a, b) => a.u0 + a.d - b.u0 - b.d)) {      // 谁去啄哪一粒
    const at = f.u0 + f.d; let best = null, bd = 1;
    for (const b of BIRDS) { if (b.calm) continue;
      const u = Math.max(at + .15 + .3 * b.ph, b.go + b.dur), last = b.peck[b.peck.length - 1], s = b.s, dx = f.x1 - b.x - b.face * (b.sw ? 200 : 100) * s, dy = f.y1 - b.y, e = Math.abs(dx) / (150 * s) + Math.abs(dy) / (60 * s);
      if (e < bd && u < at + 1.8 && (!last || u > last.u + .85)) { bd = e; best = {b, u, dx: clamp(dx, -70 * s, 70 * s)}; } }
    if (best) { best.b.peck.push({u: best.u, dx: best.dx}); f.eat = best.u + .1 - at; }
  }
}
function grains(u, part) {
  for (const f of GRAINS) {
    const a = u - f.u0; if (a < 0) continue; const air = a < f.d; if (!air && part !== 'water') continue;
    if (air) { const [x, y, R] = fly(f, a), tw = f.rot + f.spin * a; if (part !== (f.near ? 'close' : y > (x > 505 && x < 566 ? 1060 : 1186) ? 'air' : 'back')) continue;      // 还在人那么高的时候走人背后，不糊在脸上
      rice(x, y, R, tw, Math.abs(Math.sin(tw * 1.3))); continue; }
    const w = a - f.d, z = Math.min(2.2, f.r1 / 9);
    if (w < .68) {
      const quiet = ramp(u, 6.35, 7.1), r = f.r1 + (1 + 21*w)*z;
      const a = ramp(w, 0, .09)*(1-ramp(w, .14, .68))*(1-quiet*(f.near || f.rot < 1.4 ? .56 : 1));
      g.save(); g.translate(f.x1, f.y1);
      const sheen = col(-r, r, [[0,GOLD,0],[.27,L.snow,.74*a],[.64,GOLD,.12*a],[.91,L.snow,.5*a],[1,GOLD,0]]);
      for (const dy of [1.6, 0]) {
        g.strokeStyle = dy ? css(DEEP,.32*a) : sheen; g.lineWidth = 1.25 + .42*z;
        g.beginPath(); g.ellipse(0, dy, r, r*.29, .035*Math.sin(f.rot), 0, TAU); g.stroke();
      }
      g.restore();
    }
    if (w < f.eat) { g.save(); g.translate(f.x1, f.y1); g.scale(1, .5); g.fillStyle = css([24, 30, 56], .4 * clamp((f.eat - w) * 8)); g.beginPath(); g.ellipse(2, f.r1 * .3, f.r1, f.r1 * .5, 0, 0, TAU); g.fill(); rice(0, 0, f.r1, f.rot, 1, clamp((f.eat - w) * 8)); g.restore(); }
  }
}
function fistful(u) {                                                         // 攥着的一把：冒出拳头的谷粒，指缝里漏下几粒
  for (const [who, a, b] of [[0, 3.05, 4.2], [0, 5.05, 5.48], [1, 5.65, 6.4], [0, 6.9, 7.54]]) if (u > a && u < b) { const h = handAt(who, u), m = who ? .72 : 1;
    for (let i = 0; i < 15; i++) rice(h[0] + 32 * m * (rnd(i, 840) - .5), h[1] - m * (13 + 15 * rnd(i, 841)), 7.4 * m, TAU * rnd(i, 842), .4 + .6 * rnd(i, 843));
    for (let i = 0; i < 7; i++) { const t0 = a + .32 + i * .11 + .06 * rnd(i, 844), w = u - t0; if (w < 0 || w > .9 || t0 > b - .1) continue; const p = handAt(who, t0); rice(p[0] + 18 * (rnd(i, 845) - .5) - 26 * w, p[1] + FALL * w * w / 2, 6 * m, 9 * w + i, Math.abs(Math.sin(12 * w + i))); } }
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
// 近处的几只摆好位置：被左右边切掉一部分，暗一点，不啄食（calm）；中间留出空当，看得见栈桥和大叔
const BIRDS = [
  {sw: 1, big: 1, x: 1190, y: 1778, face: -1, calm: 1, at: 4.5, d: 300}, {sw: 0, kind: 0, x: 44, y: 1838, face: 1, calm: 1, at: 4.6, d: 450},
  {sw: 0, kind: 2, x: 792, y: 1806, face: -1, calm: 1, at: 7.2, d: 760}, {sw: 1, x: 118, y: 1650, face: 1, at: 6.1, d: 620, low: 1}, {sw: 0, kind: 1, x: 372, y: 1742, face: 1, at: 6.8, d: 760},
];
(() => {
  const add = (n, sw, y0, y1, x0, x1, gap, seed) => { let got = 0;
    for (let i = 0; i < 3000 && got < n; i++) {
      const y = lerp(y0, y1, rnd(i, seed) ** 1.25), x = lerp(x0, x1, rnd(i, seed + 1)), s = sOf(y), face = x < 480 ? 1 : -1, hx = x + face * 80 * s;
      if (sw && hx < 610 && s > .82) continue;                                                                          // 地名那一条不许有头
      if (Math.abs(x + face * 30 * s - 545) < 95 + 40 * s && y > 1490) continue;                                        // 中间的空当
      if (BIRDS.some(b => Math.abs(b.y - y) < (sw && b.sw ? 34 : 20) * s && Math.abs(b.x - x) < (sw && b.sw ? gap : gap * .62) * s)) continue;
      BIRDS.push({sw, x, y, face, gen: got + seed}); got++; } };
  add(9, 1, 1448, 1510, 20, 560, 165, 71); add(9, 1, 1450, 1640, 620, 1080, 165, 75);
  add(13, 0, 1440, 1650, 0, 470, 118, 113); add(13, 0, 1440, 1690, 620, 1090, 118, 117); add(12, 0, 1412, 1440, 10, 1070, 130, 134); add(5, 1, 1411, 1436, 20, 1060, 200, 139);
  BIRDS.forEach((b, n) => {
    const r = j => rnd(n + .37, 300 + j), far = b.y < 1441; b.s = sOf(b.y); b.ph = r(9); b.hz = .4 + .35 * r(13); if (b.kind === undefined) b.kind = r(10) < .34 ? 0 : r(10) < .64 ? 1 : 2; b.turn = 2.08 + .35 * r(6);
    if (far) { b.x0 = b.x - b.face * 90 * b.s; b.y0 = b.y; b.d0 = !b.sw && r(5) < .5 ? -1 : 1; b.go = 2.4 + r(7); b.dur = 3; b.fl = 0; return; }       // 远处的一直在，听见喊才往这边挪
    const out = (b.sw ? 235 : 130) * b.s, d = b.d || out + 200 * r(3); b.d0 = 1; b.y0 = b.y + (b.d ? 0 : 16 * (r(4) - .5) * b.s); b.x0 = b.face > 0 ? Math.min(b.x - d, -out) : Math.max(b.x + d, W + out);
    b.dur = clamp(Math.abs(b.x - b.x0) / b.s / (b.sw ? 215 : 235), 2.2, 4.9); const at = b.at || 5 + 2.6 * r(14) ** .6; b.go = Math.max(b.at && b.at < 5 ? 2.15 : 2.45 + .5 * b.hz, at - b.dur, b.sw && b.face < 0 && !b.big ? 3.05 + .6 * b.hz : 0); b.dur = Math.min(b.dur, 7.7 - b.go);
    b.fl = !b.sw && !b.calm && r(11) < .3 ? Math.max(5.4 + 3 * r(12), b.go + b.dur + .15) : 0; if (b.fl > 8.6) b.fl = 0;
  });
})();
const smooth = k => k * k * (3 - 2 * k);
const paddle = k => { k = clamp(k); const a = .3, d = .45, v = 1 / (1 - (a + d) / 2); return k < a ? v * k * k / (2 * a) : k > 1 - d ? 1 - v * (1 - k) ** 2 / (2 * d) : v * (k - a / 2); };
const stroke = k => k <= 0 || k >= 1 ? 0 : Math.min(1, k / .3, (1 - k) / .45);             // 此刻有多快，0–1
const PECK = [-.35, .05, .3, .85], FLAP = .85, BEAT = 5.5;                   // 啄一口：开始低头、嘴到水面、抬头、抬完；扑腾多久、一秒拍几下
const grazes = b => b.y < 1441 && b.ph < .45, headUp = b => 1.86 + .3 * b.ph, HEAD_UP = .28;      // 远处低头找食的几只，听见喊抬起头
function state(b, u, t) {
  const p = paddle((u - b.go) / b.dur), y = lerp(b.y0, b.y, p), s = sOf(y); let x = lerp(b.x0, b.x, p) + 3 * s * p * Math.sin(TAU * (t * .3 + b.ph)), peck = 0;
  for (const k of b.peck) { const a = u - k.u; if (a < PECK[0] || a > PECK[3]) continue; const v = ramp(a, PECK[0], PECK[1]) * (1 - ramp(a, PECK[2], PECK[3])); peck = Math.max(peck, v); x += k.dx * v; }
  const w = .5 - .5 * Math.cos(TAU * (t * b.hz + b.ph)), up = headUp(b), graze = grazes(b) ? .95 * Math.sqrt(w) * (1 - ramp(u, up, up + HEAD_UP)) : 0, low = b.low ? .74 + .12 * ramp(u, b.go + b.dur - .5, b.go + b.dur + .4) : 0, dip = Math.max(graze, peck, low);
  return {x, y, s, v: stroke((u - b.go) / b.dur), nod: .014 * Math.sin(TAU * (t * b.hz + b.ph)), dip: dip < .004 ? 0 : clamp(dip), by: b.d0 > 0 ? 1 : -Math.cos(Math.PI * ramp(u, b.turn + .16, b.turn + .62)), hc: b.d0 > 0 ? 1 : -Math.cos(Math.PI * ramp(u, b.turn, b.turn + .24)),
    fl: b.fl ? ramp(u, b.fl, b.fl + .15) * (1 - ramp(u, b.fl + .6, b.fl + FLAP)) : 0, ph: TAU * BEAT * t + b.ph * 9};
}
// 每只鸟先画成一张图、照好光，再贴上去。姿势不动的存起来，在动的当场画
const BOX = {1: [-152, -214, 372, 226], 0: [-108, -150, 216, 168]}, SPR = {}, TMP = layer(1260, 780);
function portrait(b, q, k, face, c) {
  const B = BOX[+b.sw], w = Math.ceil(B[2] * k), h = Math.ceil(B[3] * k); if (!c) c = layer(w, h); else wipe(c.getContext('2d'), w, h);
  into(c, () => { if (face < 0) { g.translate(w, 0); g.scale(-1, 1); } g.scale(k, k); g.translate(-B[0], -B[1]); if (b.sw) swanSwim(L, q.dip, true); else { g.scale(1.12, 1.12); duck(b.kind, q.dip, q.fl, q.ph, q.by, q.hc); } });
  relight(c, w, h, Math.max(1.2, (b.sw ? 5.5 : 3.6) * k), b.calm ? {cool: .55, warm: .04, edge: .66, dim: .56} : {cool: .5, warm: .26});
  melt(c, w, h, k, B);
  return {c, w, h, k, x: face < 0 ? -(B[0] + B[2]) : B[0], y: B[1]};
}
// 右边最近的那只白鸟，单独画：脖子收着，弯得自然，明暗连着过渡。朝左；原点在水线正中，单位和别的白鸟一样
function bigSwan() {
  const N = 60, bz = (a, b, c, d, t) => { const m = 1 - t; return m * m * m * a + 3 * m * m * t * b + 3 * m * t * t * c + t * t * t * d; };
  const LIT = [255, 240, 212], PALE = [214, 222, 238], MID = [176, 188, 216], DARK = [128, 142, 182], BACK = [150, 162, 198];
  const tone = k => k < .1 ? mix3(LIT, PALE, smooth(k / .1)) : k < .45 ? mix3(PALE, MID, smooth((k - .1) / .35)) : k < .82 ? mix3(MID, DARK, smooth((k - .45) / .37)) : mix3(DARK, BACK, smooth((k - .82) / .18));
  // 身子
  const body = () => { g.beginPath(); g.moveTo(-94, 0); g.bezierCurveTo(-106, -30, -88, -62, -46, -72); g.bezierCurveTo(20, -92, 92, -78, 142, -56); g.bezierCurveTo(128, -30, 116, -8, 98, 0); g.closePath(); };
  let q = g.createLinearGradient(-96, -66, 60, 10); q.addColorStop(0, css(mix3(LIT, PALE, .5))); q.addColorStop(.16, css(PALE)); q.addColorStop(.5, css(MID)); q.addColorStop(1, css(DARK)); g.fillStyle = q; body(); g.fill(); MAT.fill('plume', {a: .16, s: .4});
  g.save(); body(); g.clip(); q = g.createLinearGradient(0, -34, 0, 2); q.addColorStop(0, css(DARK, 0)); q.addColorStop(1, css([104, 118, 162], .7)); g.fillStyle = q; g.fillRect(-120, -34, 280, 40);
  for (let r = 3; r >= 0; r--) for (let i = 0; i < 9; i++) { const x = -26 + i * 17 + r * 9, y = -70 + r * 14 + i * .8; g.fillStyle = css(mix3(PALE, MID, .25 + .16 * r + .1 * rnd(i, r + 870)), .75); g.beginPath(); g.ellipse(x, y, 17, 9.5, -.2, 0, TAU); g.fill(); g.strokeStyle = css(DARK, .35); g.lineWidth = .8; g.beginPath(); g.ellipse(x, y, 17, 9.5, -.2, .3, 2.8); g.stroke(); }
  g.restore();
  // 脖子：一根中线，粗细沿路变，横着分得很细，一层层颜色接着走，看不出带子
  const C = [[-62, -30], [-116, -62], [-18, -98], [-58, -146]], pt = t => [0, 1].map(i => bz(C[0][i], C[1][i], C[2][i], C[3][i], t)), P = [];
  for (let i = 0; i <= N; i++) { const t = i / N, a = pt(t), b = pt(Math.min(1, t + .01)), c = pt(Math.max(0, t - .01)), dx = b[0] - c[0], dy = b[1] - c[1], l = Math.hypot(dx, dy); P.push([a[0], a[1], dy / l, -dx / l, lerp(15.5, 8.6, smooth(clamp(t * 1.5)))]); }
  const nk = layer(400, 560); into(nk, () => { g.scale(2.8, 2.8); g.translate(136, 186);
  const M = 70; for (let j = 0; j < M; j++) { const a = j / M * 2 - 1, b = Math.min(1, (j + 1.7) / M * 2 - 1); g.fillStyle = css(tone((j + .5) / M)); g.beginPath(); P.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](p[0] + p[2] * p[4] * a, p[1] + p[3] * p[4] * a)); for (let i = N; i >= 0; i--) { const p = P[i]; g.lineTo(p[0] + p[2] * p[4] * b, p[1] + p[3] * p[4] * b); } g.fill(); }
    g.globalCompositeOperation = 'destination-out'; const f = g.createRadialGradient(-56, -22, 6, -56, -22, 42); f.addColorStop(0, 'rgba(0,0,0,1)'); f.addColorStop(.35, 'rgba(0,0,0,.9)'); f.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = f; g.fillRect(-136, -80, 160, 90); });      // 脖子根化进胸口，不留切口
  g.drawImage(nk, -136, -186, 400 / 2.8, 200);
  // 头和嘴
  g.save(); g.translate(-67, -150); g.rotate(-.1);
  g.fillStyle = '#b9984a'; g.beginPath(); g.moveTo(-9, -8); g.quadraticCurveTo(-22, -5, -33, -1); g.lineTo(-34, 6); g.quadraticCurveTo(-20, 9, -9, 8); g.fill(); g.fillStyle = '#2a2d3e'; g.beginPath(); g.moveTo(-26, -3.4); g.quadraticCurveTo(-40, -1, -51, 4); g.quadraticCurveTo(-52, 8, -46, 8.4); g.lineTo(-24, 7.6); g.quadraticCurveTo(-31, 2, -26, -3.4); g.fill();
  g.strokeStyle = 'rgba(255,240,210,.55)'; g.lineWidth = 1; g.lineCap = 'round'; g.beginPath(); g.moveTo(-14, -6.4); g.quadraticCurveTo(-32, -2.6, -48, 3); g.stroke(); g.strokeStyle = 'rgba(16,16,28,.45)'; g.lineWidth = .8; g.beginPath(); g.moveTo(-12, 4); g.lineTo(-47, 6); g.stroke();
  q = g.createRadialGradient(-7, -8, 1, 0, 0, 20); q.addColorStop(0, css(mix3(LIT, PALE, .35))); q.addColorStop(.4, css(PALE)); q.addColorStop(.75, css(MID)); q.addColorStop(1, css(DARK)); g.fillStyle = q; g.beginPath(); g.ellipse(1, 0, 17.5, 12.6, .12, 0, TAU); g.fill();
  g.fillStyle = '#1c1e2c'; g.beginPath(); g.arc(-7, -2.6, 2.1, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.arc(-7.7, -3.3, .6, 0, TAU); g.fill(); g.restore();
}
const melt = (c, w, h, k, B) => { const v = c.getContext('2d'), y0 = (-B[1] - 9) * k, q0 = v.createLinearGradient(0, y0, 0, -B[1] * k); v.save(); v.setTransform(1, 0, 0, 1, 0, 0); v.globalCompositeOperation = 'destination-out'; q0.addColorStop(0, 'rgba(0,0,0,0)'); q0.addColorStop(1, 'rgba(0,0,0,.85)'); v.fillStyle = q0; v.fillRect(0, y0, w, h - y0); v.restore(); };        // 贴水的一线化进水里
const BIG = [-140, -180, 300, 190];
const bigPic = once(() => { const k = 2.8, w = Math.ceil(BIG[2] * k), h = Math.ceil(BIG[3] * k), c = into(layer(w, h), () => { g.scale(k, k); g.translate(-BIG[0], -BIG[1]); bigSwan(); }); melt(c, w, h, k, BIG); return {c, w, h, k, x: BIG[0], y: BIG[1]}; });
const STILL = {dip: 0, fl: 0, ph: 0, by: 1, hc: 1};
// 打光最费时间，所以同一个姿势只画一两次大的，更小的从大的缩出来
const scaleOf = l => 1.06 * 2 ** (-l / 2);
function shrink(e, f) {
  const w = Math.ceil(e.w * f), h = Math.ceil(e.h * f), c = layer(w, h), x = c.getContext('2d'); let {c: a, w: aw, h: ah} = e;
  while (aw > 2 * w) { const d = layer(Math.ceil(aw / 2), Math.ceil(ah / 2)); d.getContext('2d').drawImage(a, 0, 0, aw, ah, 0, 0, d.width, d.height); a = d; aw = d.width; ah = d.height; }
  x.imageSmoothingQuality = 'high'; x.drawImage(a, 0, 0, aw, ah, 0, 0, w, h); return {...e, c, w, h, k: e.k * w / e.w};
}
function picture(b, q, ask) {                                                 // ask：只问要哪一张，不画
  if (b.big) return ask ? 0 : bigPic();
  const turned = Math.abs(q.by) < 1 || q.hc !== q.by, face = b.face * (turned ? 1 : q.by), lvl = Math.max(-4, Math.floor(-2 * Math.log2(q.s / 1.06)));
  if (turned) return ask ? 0 : portrait(b, q, Math.min(scaleOf(lvl), q.s * 1.1), face, TMP);
  const f = Math.ceil(q.fl * 2 - .01) / 2, n = f ? ((Math.round(q.ph / TAU * 8) % 8) + 8) % 8 : 0, dip = f ? Math.round(q.dip * 2) / 2 : Math.round(q.dip * 14) / 14;      // 扑腾一拍分 8 格，低头分 14 格
  const base = b.calm ? 'c' : lvl > 0 ? 0 : lvl, id = [b.sw ? 's' : b.kind, face, dip, f, n].join(), key0 = id + '@' + base, key1 = id + '@' + (b.calm ? 'c' : lvl); if (ask) return key0;
  if (SPR[key1]) return SPR[key1];
  const big = SPR[key0] || (SPR[key0] = portrait(b, {...STILL, dip, fl: f, ph: n / 8 * TAU}, b.calm ? b.s : scaleOf(base) * (f ? .8 : 1), face));
  return key0 === key1 ? big : SPR[key1] = shrink(big, scaleOf(lvl) / scaleOf(0));
}
// 喊之前水面空着，趁这时候一帧画一张，把后面要用的姿势备好；跳着看时没备到的当场画，画面一样
let QUEUE = null;
function warm(u) {
  if (!QUEUE) { QUEUE = []; const seen = {}; for (let a = 2; a < 10.6; a += 1 / 30) for (const b of BIRDS) { const q = state(b, a, U0 + a), id = picture(b, q, true); if (id && !seen[id] && q.x > -230 * q.s && q.x < W + 230 * q.s) { seen[id] = 1; QUEUE.push({b, q, id}); } } }
  for (let n = u < 4.5 ? 2 : 0; n > 0 && QUEUE.length;) { const e = QUEUE.shift(); if (!SPR[e.id]) { picture(e.b, e.q); n--; } }
}
function bird(b, q, t, flip) {
  const m = 230 * q.s; if (q.x < -m || q.x > W + m) return;
  const e = picture(b, q); g.save(); g.translate(q.x, q.y + (flip ? 0 : swell(q.x, q.y, t) * Math.min(1.4, q.s))); g.scale(q.s, q.s);
  if (!flip) wake(b, q, t);
  g.rotate(q.nod); g.imageSmoothingQuality = 'low';
  const paint = () => g.drawImage(e.c, 0, 0, e.w, e.h, e.x, e.y, e.w / e.k, e.h / e.k);
  if (flip) paint();
  else waterline(b, q, t, e, paint);
  g.restore();
}
const chest = b => b.sw ? 98 : 52;
function waterline(b, q, t, e, paint) {
  const w = b.sw ? 99 : 51*Math.max(.46,Math.abs(q.by));
  const d = b.sw ? 12 : 7, phase = TAU*(t*9/T+b.ph);
  const y = x => -d*(.23 + .83*x*x) + .39*Math.sin(5*x+phase) + .19*Math.cos(11*x-phase);
  function arc(offset) {
    g.beginPath();
    for (let j = 0; j <= 24; j++) {
      const x = j/12-1;
      g.lineTo(w*x, y(x)+offset);
    }
  }
  seat(0, -d*.48, w, .68);
  // 水下沿用同一张羽色，在水线以下压扁、偏移，往深处收进蓝灰。
  g.save(); arc(0); g.quadraticCurveTo(0, 2.45*d, -w, y(-1)); g.clip();
  g.globalAlpha = .39; g.translate(1.7*Math.sin(phase), d*.83); g.scale(1,.65);
  const strip = Math.min(e.h, Math.ceil(4*d*e.k));
  g.drawImage(e.c, 0, e.h-strip, e.w, strip, e.x, e.y+(e.h-strip)/e.k, e.w/e.k, strip/e.k);
  g.globalAlpha = 1; g.fillStyle = row(-d, d, [[0,DEEP,.16],[.6,DEEP,.42],[1,DEEP,.04]]);
  g.fillRect(-w,-1.4*d,2*w,2.4*d); g.restore();
  g.save(); arc(0);
  // 两侧离开胸腹后平缓接回水面，低头时嘴和下颌仍露在外面。
  g.bezierCurveTo(w*1.24,-1.48*d,w*1.24,2,w*1.64,3);
  g.lineTo(240,20); g.lineTo(240,-310); g.lineTo(-240,-310); g.lineTo(-240,20);
  g.lineTo(-w*1.64,3); g.bezierCurveTo(-w*1.24,2,-w*1.24,-1.48*d,-w,y(-1));
  g.clip(); paint(); g.restore();
  const h = .52 + .46*Math.sin(phase);
  arc(.35); g.lineWidth = 1.48;
  g.strokeStyle = col(-w,w,[[0,DEEP,0],[.13,[19,28,49],.56],[.75,[19,28,49],.64],[1,DEEP,0]]); g.stroke();
  arc(1.44); g.lineWidth = .76;
  g.strokeStyle = col(-w,w,[[0,GOLD,0],[.14,L.snow,.8],[.29,GOLD,.05],[.43,L.snow,h*.69],[.58,GOLD,0],[.81,L.snow,.66],[1,GOLD,0]]); g.stroke();
}
function wake(b, q, t) {
  const speed = stroke((t-U0-b.go-.18)/b.dur);
  if (!speed && !q.v) return;
  const v = .58*q.v + .42*speed, front = chest(b), len = front*(2.2+2.1*v);
  g.save(); g.scale(b.face,1);
  for (const side of [-1,1]) {
    const bend = Math.sin(TAU*(t*12/T+b.ph)+side);
    for (const dy of [2,0]) {
      const c = dy ? DEEP : L.low, a = v*(dy ? .55 : .54);
      g.strokeStyle = col(front-len,front,[[0,c,0],[.34,c,a*.63],[.56,c,a*.26],[.89,c,a],[1,c,0]]);
      g.lineWidth = dy ? 3.5 : 1.45;
      g.beginPath(); g.moveTo(front+3,-3);
      g.bezierCurveTo(front*.85,side*front*.18+dy,front-len*.44,side*front*.18+dy,
        front-len,side*front*(.46+.08*bend)+dy);
      g.stroke();
    }
  }
  g.restore();
}

// ======== 水 ========
function ripples(u) {
  const rings = [], quiet = ramp(u, 6.35, 7.1);
  for (const b of BIRDS) for (const k of b.peck) {
    const age = u - k.u - PECK[1];
    if (age <= 0 || age >= 1.45) continue;
    const hit = state(b, k.u + PECK[1], U0 + k.u + PECK[1]);
    const amp = .39 * ramp(age, 0, .16) * (1 - ramp(age, .26, 1.45))
      * (1 - quiet * (b.ph < .35 ? .53 : 1));
    rings.push({x: hit.x + b.face * (b.sw ? 191 : 94) * hit.s, y: hit.y,
      age, amp, width: 3.4, speed: 25});
  }
  return rings;
}
// 桥面和人物共用桥轴，露出桥底的各排桩从各自的入水点翻下去。
function bridgeMirror() {
  reflect(0, W, 0, 1452, () => {
    pastePeople();
    g.drawImage(pier(), 0, 0, W, UND-PY, 0, PY, W, UND-PY);
  }, {spread: .27, a: .83});
  for (const [y, w, xs] of [[1420, 11, [96,235,372,512,690,860,1010]],
    [1440, 19, [-4,300,838,1066]], [BASE, 42, [552]], [BASE+14, 52, [1030]]]) {
    for (const x of xs) reflect(x-w/2, x+w/2, UND, y, () => {
      g.drawImage(pier(), x-w/2, UND-PY, w, y-UND, x-w/2, UND, w, y-UND);
    }, {spread: .22, a: .83, over: 6});
  }
}
function draw(u, t) {
  prep(); warm(u); peopleSheet(u, t);
  g.fillStyle = css(DEEP); g.fillRect(0, 0, W, H); g.drawImage(sky(), 0, 0);
  const list = BIRDS.map(b => ({b, q: state(b, u, t)})).sort((a, b) => a.q.y - b.q.y), behind = o => o.q.y < 1441;
  beginMirror(HY);
  bridgeMirror();
  for (const o of list) { const q = o.q, m = 230 * q.s; if (q.x > -m && q.x < W + m) reflect(q.x - m, q.x + m, q.y - 300 * q.s, q.y, () => bird(o.b, q, t, true), {spread: .18, a: .7, over: 8}); }
  if (FEED_WATER) FEED_WATER(HY, t, ripples(u));
  else endMirror(HY, t, L, {deep: DEEP});
  list.filter(behind).forEach(o => bird(o.b, o.q, t));
  g.drawImage(pierBack(), 0, PY); grains(u, 'back'); pastePeople(); fistful(u); g.drawImage(pier(), 0, PY);
  g.fillStyle = row(1760, H, [[0, DEEP, 0], [1, DEEP, .62]]); g.fillRect(0, 1760, W, H - 1760);                      // 越往脚下越看得进水里，映得越少
  grains(u, 'water'); const near = list.filter(o => !behind(o)); near.filter(o => o.q.s < 2.4).forEach(o => bird(o.b, o.q, t));
  grains(u, 'air'); near.filter(o => o.q.s >= 2.4).forEach(o => bird(o.b, o.q, t)); grains(u, 'close');
}
// ======== 动作时刻表（给声音用） ========
// 时刻都从上面画画用的常量和函数算。镜头沉到水下以后看不见的不登记，起止只算到看得见为止
// x 是停下或发生的地方；near 是在画面里有多大：一厘米画几个像素，和最近的那只鸟比
function moments() {
  prep(); const out = [], end = CUT[3] - U0, add = (id, what, a, z, more) => out.push(['feed_' + id, what, a, z, more]), CM = 1.6;                    // 鸟的一套单位里，s 为 1 时一厘米约 1.6 像素（白鸟身长 1.5 米合 240）
  const top = Math.max(...BIRDS.map(b => b.s)), r2 = v => +clamp(v).toFixed(2), nr = s => r2(s / top), at = x => r2(x / W), avg = L => L.reduce((a, b) => a + b, 0) / L.length;
  const off = u => ease(clamp((u - end + HALF) / HALF)) * (H + 800), gone = y => { let u = end - HALF; while (off(u) < y) u += 1 / 240; return u; };                 // 高度 y 的东西什么时候移出画面顶
  const spans = f => { const L = []; let a = null; for (let i = 0; i <= end * 240; i++) { const u = i / 240, on = f(u); if (on && a === null) a = u; if (!on && a !== null) { L.push([a, u]); a = null; } } if (a !== null) L.push([a, end]); return L; };
  const man = {who: '大叔', x: at(MAN.x), near: nr(MAN.k / CM)}, kid = {who: '孩子', x: at(KID.x), near: nr(KID.k / CM)};
  // 大叔喊、孩子笑
  add('man_inhale', '大叔吸气，身子往后仰', MK[0][0], MK[1][0], man); const [c] = spans(calling); add('man_call', '大叔张嘴喊', ...c, man);
  const [l] = spans(laughing); add('kid_laugh', '孩子张嘴笑，一直笑到出画', l[0], gone(KID.y - 150 * KID.k), kid);
  const heads = BIRDS.filter(grazes); add('far_lookup', '远处低头找食的几只听见喊抬起头', Math.min(...heads.map(headUp)), Math.max(...heads.map(b => headUp(b) + HEAD_UP)), {who: '白鸟和野鸭', n: heads.length, x: at(avg(heads.map(b => b.x))), near: nr(avg(heads.map(b => b.s)))});
  // 手：抓、扬、停、甩；谷粒：出手、落水
  for (const [K, w, tag] of [[MK, man, 'man'], [KK, kid, 'kid']]) { let n = 0; const T1 = TOSS.filter(s => s.who === +(tag === 'kid'));
    for (let i = 1; i < K.length; i++) { const high = k => k[1] < 0 && k[2] < -170; if (!high(K[i]) || high(K[i - 1])) continue;
      let j = i; while (high(K[j + 1])) j++; let e = j + 1; while (K[e][2] < -125) e++; const id = tag === 'kid' ? 'kid' : 'man_' + ++n, N = tag === 'kid' ? '孩子' : `大叔第 ${n} 把：`;
      if (tag === 'man') add(id + '_grab', N + '手到桶口抓谷子（画了手过去，没画伸进去）', K[i - 2][0], K[i - 1][0], {...w, drawn: false});
      add(id + '_raise', N + '手扬起', K[i - 1][0], K[i][0], w); add(id + '_hold', N + '手在最高处停住', K[i][0], K[j][0], w); add(id + '_swing', N + '手甩出去', K[j][0], K[e][0], w);
      const s = T1[tag === 'kid' ? 0 : n - 1], G = GRAINS.filter(f => f.u0 >= s.u0 && f.u0 <= s.u1), P = G.map(f => f.u0); add(id + '_toss', N + '谷子出手', Math.min(...P), Math.max(...P), {...w, n: G.length});
      const F = G.filter(f => !f.near && f.u0 + f.d < gone(f.y1)).map(f => ({u: f.u0 + f.d, x: f.x1, s: sOf(f.y1)})).sort((a, b) => a.u - b.u); if (F.length) { const m = {who: '谷粒', n: F.length, x: at(avg(F.map(f => f.x))), near: nr(avg(F.map(f => f.s)))};
        let best = 0, pk = 0; for (const f of F) { const L = F.filter(e => Math.abs(e.u - f.u) <= .05); if (L.length > best) { best = L.length; pk = avg(L.map(e => e.u)); } }
        add(id + '_land', N + '谷粒落到水面', F[0].u, F[F.length - 1].u, m); add(id + '_land_peak', N + '谷粒落水最密的时刻（前后各 0.05 秒里落了 n 粒）', pk, null, {...m, n: best}); }
    } }
  GRAINS.filter(f => f.near).sort((a, b) => a.u0 - b.u0).forEach((f, i) => add('big_grain_' + (i + 1), '镜头前的一粒大谷子落水', f.u0 + f.d, null, {who: '谷粒', n: 1, x: at(f.x1), near: nr(sOf(f.y1))}));
  spans(u => Math.abs(hang(u) + key(MK, u)[2]) > 1.5).forEach(([a, z], i) => add('bucket_' + (i + 1), '桶晃（偏离竖直超过 1.5 度）', a, z, {who: '桶', x: at(MAN.x - 25 * MAN.k), near: man.near}));
  // 鸟来
  const name = b => b.sw ? '白鸟' : ['绿头鸭', '长尾鸭', '褐鸭'][b.kind], come = BIRDS.filter(b => b.y >= 1441).map(b => ({b, a: spans(u => { const q = state(b, u, U0 + u), c = q.x + b.face * chest(b) * q.s; return c > 0 && c < W; })[0][0], z: b.go + b.dur}));
  for (const [i, id, what] of [[1, 'near_mallard', '近处的绿头鸭从左边滑进来，停住'], [0, 'near_swan', '近处的大白鸟从右边滑进来，停住']]) { const e = come.find(e => e.b === BIRDS[i]); add(id, what, e.a, e.z, {who: name(e.b), n: 1, x: at(e.b.x), near: nr(e.b.s)}); }
  const edge = [0, ...TOSS.slice(0, 3).map(s => s.u0), end], when = ['第一把撒出前', '第一把撒出后', '第二把撒出后', '孩子撒出后'];
  when.forEach((w, i) => [['left', '左', 1], ['right', '右', -1]].forEach(([id, side, f]) => { const L = come.filter(e => e.b !== BIRDS[0] && e.b !== BIRDS[1] && e.b.face === f && e.a >= edge[i] && e.a < edge[i + 1]); if (!L.length) return;
    const sw = L.filter(e => e.b.sw).length; add(`come_${i + 1}_${id}`, `${w}，从${side}边游进来一批：白鸟 ${sw} 只、野鸭 ${L.length - sw} 只（起是头一只前胸进画，止是最后一只停下）`, Math.min(...L.map(e => e.a)), Math.max(...L.map(e => e.z)), {who: '白鸟和野鸭', n: L.length, x: at(avg(L.map(e => e.b.x))), near: nr(Math.max(...L.map(e => e.b.s)))}); }));
  const far = BIRDS.filter(b => b.y < 1441); add('far_come', '远处的听见喊往这边挪', Math.min(...far.map(b => b.go)), Math.max(...far.map(b => b.go + b.dur)), {who: '白鸟和野鸭', n: far.length, x: at(avg(far.map(b => b.x))), near: nr(avg(far.map(b => b.s)))});
  // 啄食、扑腾。一直埋着头的那只单独一条；大的一口一条，小的按每把谷子合成一条
  const small = [], cut = (b, z) => Math.min(z, gone(b.y)); BIRDS.forEach((b, i) => {
    if (b.low) { const e = come.find(e => e.b === b); add('swan_sift', '左边近处的白鸟一直埋着头找食', e.a, gone(b.y), {who: name(b), n: 1, x: at(b.x), near: nr(b.s)}); return; }
    b.peck.forEach((k, j) => { if (k.u + PECK[1] >= gone(b.y)) return; const e = {b, a: k.u + PECK[0], z: cut(b, k.u + PECK[3])}; if (nr(b.s) < .4) small.push(e); else add(`peck_${i}_${j + 1}`, `${name(b)}低头啄一口（低头 ${(PECK[1] - PECK[0]).toFixed(1)} 秒后嘴到水面）`, e.a, e.z, {who: name(b), n: 1, x: at(b.x), near: nr(b.s)}); });
    if (b.fl && b.fl < gone(b.y)) add('flap_' + i, `${name(b)}扑腾翅膀，一秒拍 ${BEAT} 下`, b.fl, cut(b, b.fl + FLAP), {who: name(b), n: 1, x: at(b.x), near: nr(b.s)}); });
  const hit = [...TOSS.map(s => Math.min(...GRAINS.filter(f => !f.near && f.u0 >= s.u0 && f.u0 <= s.u1).map(f => f.u0 + f.d))), Infinity];
  hit.slice(0, 4).forEach((h, i) => { const L = small.filter(e => e.a - PECK[0] >= h && e.a - PECK[0] < hit[i + 1]); if (L.length) add('peck_small_' + (i + 1), `第 ${i + 1} 次撒的谷子落水后，远一些的鸟陆续啄了 ${L.length} 口`, Math.min(...L.map(e => e.a)), Math.max(...L.map(e => e.z)), {who: '白鸟和野鸭', n: new Set(L.map(e => e.b)).size, x: at(avg(L.map(e => e.b.x))), near: nr(avg(L.map(e => e.b.s)))}); });
  const dv = diveTimes(CUT[3]), ud = t => t - CUT[2]; add('water_enter', '镜头往下沉，水线从画面底下出现', ud(dv.enter), null, {x: .5, near: 1}); add('water_under', '镜头完全没进水里', ud(dv.under), null, {x: .5, near: 1}); add('water_bubbles', '水下几小串气泡往上跑，画面里看得见的起止', ud(dv.bub0), ud(dv.bub1), {x: .5, near: .8});
  return out;
}
shot(2, {light: () => L, deep: DEEP, draw, moments});
})();
