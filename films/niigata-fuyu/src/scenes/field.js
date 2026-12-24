(() => {
// ======== 第 1 场：雪田。白鸟翻开雪找稻谷，远处一声动静，整群一起抬头，停住，再陆续低头 ========
// 视觉焦点：近处最大的一只（HERO）。画面里唯一的暖金色是雪底下的稻穗，所以稻茬、屋子、嘴的颜色都压低。
const HF = 905, VX = 640;                                    // 地平线、田垄收拢的那一点
const ALARM = 11.6;                                          // 那一声动静
const HERO = {x: 375, y: 1580, s: 2.2}, HOLE = {x: 822, y: 1588};
const GOLD = [232, 172, 48], GOLD_D = [176, 112, 26], GOLD_L = [255, 220, 124];
const COLD = [104, 130, 178];                                // 雪里的影子
const pulse = (t, a, b, c, d) => ramp(t, a, b) * (1 - ramp(t, c, d));
const young = L => Object.assign({}, L, {snow: mix3(L.snow, [128, 126, 132], .78), shade: mix3(L.shade, [96, 98, 112], .6), young: true});

// -------- 近看的白鸟 --------
// 原点在脚底，朝右。p = {a 抬头 0–1，dx dy 低头时嘴的位移，step 走步}；lod 2 近处全部羽毛，1 中景，0 远处
const DOWN = [[128, -168], [192, -138], [176, -43], 1.02], UP = [[122, -150], [70, -206], [92, -274], .06];
function neckOf(p) {
  const a = p.a, m = (i, j) => lerp(DOWN[i][j], UP[i][j], a), k = 1 - a;
  return {b: [52, -92], c: [m(0, 0), m(0, 1) + (p.dy || 0) * .4 * k], d: [m(1, 0) + (p.dx || 0) * .6 * k, m(1, 1) + (p.dy || 0) * .8 * k],
    h: [m(2, 0) + (p.dx || 0) * k, m(2, 1) + (p.dy || 0) * k], r: lerp(DOWN[3], UP[3], a) + (p.rot || 0) * k};
}
function swan(L, p, lod) {
  const body = mix3(L.snow, WHITE3, L.young ? .25 : .7), shade = mix3(L.shade, L.snow, .12), deep = mix3(L.shade, COLD, .45);
  g.lineCap = 'round'; g.lineJoin = 'round';
  // 腿
  const leg = (hx, a, c) => { const fx = hx + a, up = Math.max(0, a) * .5; g.strokeStyle = g.fillStyle = c; g.lineWidth = 8.5;
    g.beginPath(); g.moveTo(hx, -46); g.lineTo(lerp(hx, fx, .5) - 3, -24 - up); g.lineTo(fx, -4 - up); g.stroke();
    g.beginPath(); g.moveTo(fx - 7, -up + 1); g.lineTo(fx + 27, 2 - up); g.lineTo(fx + 3, -11 - up); g.closePath(); g.fill(); };
  const st = 13 * Math.sin(p.step || 0); leg(8, -st, '#3b3e4c'); leg(-24, st, '#282a34');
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
        g.strokeStyle = css(deep, .2 + .22 * q); g.lineWidth = lod > 1 ? 1.2 : 1.8; g.beginPath(); g.ellipse(x, y, w * 1.25, w * .72, .22, .25, Math.PI * .95); g.stroke();
      } }
    g.restore();
    g.strokeStyle = css(deep, .55); g.lineWidth = 2; g.beginPath(); g.moveTo(-98, -118); g.bezierCurveTo(-84, -86, -46, -60, 10, -58); g.bezierCurveTo(44, -60, 70, -78, 64, -104); g.stroke();
  }
  // 头和嘴
  g.save(); g.translate(N.h[0], N.h[1]); g.rotate(N.r);
  const hg = g.createLinearGradient(0, -15, 0, 14); hg.addColorStop(0, css(body)); hg.addColorStop(.5, css(body)); hg.addColorStop(1, css(mix3(body, shade, .8)));
  g.fillStyle = hg; g.beginPath(); g.moveTo(-20, 3); g.bezierCurveTo(-22, -14, 0, -19, 16, -9); g.lineTo(18, 9); g.bezierCurveTo(6, 15, -16, 14, -20, 3); g.fill();
  g.fillStyle = L.young ? '#75686f' : '#1f2029'; g.beginPath(); g.moveTo(13, -10); g.quadraticCurveTo(34, -5, 55, -1); g.quadraticCurveTo(62, 3, 55, 8); g.quadraticCurveTo(34, 11, 14, 10); g.closePath(); g.fill();
  g.fillStyle = L.young ? '#c5a9ae' : '#dcc873'; g.beginPath(); g.moveTo(8, -9); g.quadraticCurveTo(24, -9, 35, -5); g.quadraticCurveTo(40, 0, 42, 5); g.quadraticCurveTo(28, 5, 15, 9); g.closePath(); g.fill();
  if (lod) { g.strokeStyle = 'rgba(20,20,28,.45)'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(16, 6); g.lineTo(54, 5); g.stroke(); g.fillStyle = '#191a22'; g.beginPath(); g.arc(5, -4, 2.9, 0, TAU); g.fill();
    if (lod > 1) { g.fillStyle = '#fff'; g.beginPath(); g.arc(5.8, -5, .9, 0, TAU); g.fill(); g.fillStyle = 'rgba(20,20,28,.6)'; g.beginPath(); g.ellipse(33, 0, 3, 1.1, .1, 0, TAU); g.fill(); } }
  if (p.grain) { rice(57, 1, .9, .5); rice(52, 9, .8, -.4); }                                    // 抬头时嘴边沾着的谷
  g.restore();
}
// 一粒稻谷
function rice(x, y, s, r, dim = 0) {
  g.save(); g.translate(x, y); g.rotate(r); g.scale(s, s);
  g.fillStyle = css(mix3(GOLD_D, COLD, dim)); g.beginPath(); g.ellipse(0, .6, 7.4, 3.7, 0, 0, TAU); g.fill();
  g.fillStyle = css(mix3(GOLD, COLD, dim)); g.beginPath(); g.ellipse(0, -.2, 6.8, 2.9, 0, 0, TAU); g.fill();
  g.fillStyle = css(mix3(GOLD_L, COLD, dim)); g.beginPath(); g.ellipse(-.8, -1.1, 4.2, .9, 0, 0, TAU); g.fill(); g.restore();
}
// 一枝稻穗：杆弯过去，谷粒两边排着往下垂
function ear(x, y, len, a, bend, s, seed) {
  const at = u => { const b = a + bend * u * u; return [x + Math.cos(a + bend * u * u * .5) * len * u, y + Math.sin(a + bend * u * u * .5) * len * u, b]; };
  g.strokeStyle = css(GOLD_D); g.lineWidth = 2.6 * s; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); for (let i = 1; i <= 12; i++) { const q = at(i / 12); g.lineTo(q[0], q[1]); } g.stroke();
  const n = Math.round(len / (6.4 * s));
  for (let i = 0; i < n; i++) { const q = at(.3 + .7 * i / (n - 1)), sd = i % 2 ? 1 : -1, r = q[2] + sd * (.5 + .25 * rnd(i, seed)); rice(q[0] + Math.cos(r) * 7 * s, q[1] + Math.sin(r) * 7 * s, s, r); }
}

// -------- 不动的底子：山、农家、雪、稻茬。只画一次 --------
let BASE = null, BACK = null;
function ground(L) {
  if (BASE) return BASE;
  const keep = g; const mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; g = c.getContext('2d'); return c; }; BACK = mk();
  drawRange(Object.assign({}, L, {snow: mix3(L.snow, L.mid, .55), low: mix3(L.low, L.mid, .4)}), HF, false, -210);     // 山压暗一点，飞过的白鸟才看得见
  BASE = mk();
  const near = mix3(L.snow, L.shade, .26), dark = mix3(L.dark, L.mid, .12);
  const farm = (x, y, k, n) => {                             // 农家：积雪的大屋顶，西北边一片挡风的杉
    for (let i = 0; i < n; i++) { const tx = x + (i - n * .62) * 23 * k + 9 * rnd(i, x), th = (78 + 48 * rnd(i, x + 1)) * k;
      g.fillStyle = css(mix3(dark, L.mid, .22 * rnd(i, x + 2))); g.beginPath(); g.moveTo(tx, y - th); g.quadraticCurveTo(tx + 9 * k, y - th * .45, tx + 19 * k, y); g.lineTo(tx - 19 * k, y); g.quadraticCurveTo(tx - 9 * k, y - th * .45, tx, y - th); g.fill();
      g.strokeStyle = css(L.snow, .75); g.lineWidth = 2.6 * k; for (let j = 0; j < 4; j++) { const yy = y - th * (.86 - j * .19), w = (4 + j * 3.4) * k; g.beginPath(); g.moveTo(tx - w, yy + 5 * k); g.quadraticCurveTo(tx - w * .3, yy - 2 * k, tx + w * .5, yy + 3 * k); g.stroke(); } }
    g.fillStyle = css(mix3([92, 84, 84], L.dark, .35)); g.fillRect(x - 10 * k, y - 34 * k, 104 * k, 36 * k);
    g.fillStyle = css(mix3(L.snow, L.shade, .3)); for (let i = 0; i < 4; i++) g.fillRect(x + (2 + i * 23) * k, y - 22 * k, 13 * k, 13 * k);
    g.fillStyle = css(L.snow); g.beginPath(); g.moveTo(x - 24 * k, y - 31 * k); g.lineTo(x + 8 * k, y - 66 * k); g.lineTo(x + 78 * k, y - 66 * k); g.lineTo(x + 108 * k, y - 31 * k); g.closePath(); g.fill();
    g.fillStyle = css(L.shade); g.fillRect(x - 24 * k, y - 32 * k, 132 * k, 4 * k);
  };
  farm(190, HF + 8, 1.15, 11); farm(850, HF + 6, .95, 12);
  // 雪面：远处蓝，近处略暗的白
  const sg = g.createLinearGradient(0, HF, 0, H); sg.addColorStop(0, css(mix3(L.snow, L.shade, .62))); sg.addColorStop(.12, css(mix3(L.snow, L.shade, .4))); sg.addColorStop(.45, css(near)); sg.addColorStop(1, css(mix3(L.snow, L.shade, .5)));
  g.fillStyle = sg; g.beginPath(); g.moveTo(0, HF + 4); for (let x = 0; x <= W; x += 20) g.lineTo(x, HF + 2 + 4 * vnoise(x * .02, 71)); g.lineTo(W, H); g.lineTo(0, H); g.fill();
  g.save(); g.beginPath(); g.rect(0, HF + 4, W, H); g.clip();
  // 冷暖和起伏：大片的，越近越大
  for (let i = 0; i < 46; i++) { const k = Math.pow(rnd(i, 72), 1.4), y = HF + 20 + 990 * k, rx = 90 + 420 * k, warm = i % 2;
    glowAt(warm ? [255, 247, 238] : [150, 174, 214], warm ? .5 : .3, rnd(i, 73) * W, y, rx, rx * (.1 + .06 * rnd(i, 74)), 1.3); }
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
    glowAt(COLD, .42, x + 24 * s, y + 3 * s, 62 * s, 13 * s, 1.3);
    for (let i = 0; i < n; i++) { const q = (i + .5) / n - .5, h = hh * (.6 + .55 * rnd(i, r * 7 + j)), lean = q * 16 * s + 6 * s * (rnd(j, i + r) - .5);
      g.strokeStyle = css(mix3(mix3([136, 122, 104], L.shade, .24 + .34 * rnd(i, j + r)), mix3(L.shade, L.mid, .5), .5 * (1 - s) ** 1.5)); g.lineWidth = Math.max(1, 5 * s); g.lineCap = 'butt'; g.beginPath(); g.moveTo(x + q * wd, y); g.lineTo(x + q * wd + lean, y - h); g.stroke();
      if (s > .2 && rnd(i, r + j * 3) < .45) { g.fillStyle = css(L.snow); g.beginPath(); g.ellipse(x + q * wd + lean, y - h, 5 * s, 3.4 * s, 0, 0, TAU); g.fill(); } }
    glowAt([246, 249, 255], .95, x - 4 * s, y + 4 * s, 58 * s, 13 * s, .8);
  });
  // 脚印：主角从左边走过来的
  for (let i = 0; i < 7; i++) { const x = 300 - i * 62, y = 1612 + (i % 2) * 20 + i * 3; g.fillStyle = css(COLD, .5); g.beginPath(); g.moveTo(x - 10, y); g.lineTo(x + 26, y - 9); g.lineTo(x + 32, y); g.lineTo(x + 24, y + 9); g.closePath(); g.fill(); g.strokeStyle = css(L.snow, .9); g.lineWidth = 2.5; g.beginPath(); g.moveTo(x - 8, y + 3); g.lineTo(x + 24, y + 12); g.stroke(); }
  g.restore(); g = keep; return BASE;
}

// -------- 一群 --------
const SC = y => .0032 * (y - HF);
const FLOCK = [[962, 1258, -1, 0], [165, 1262, 1, 1], [392, 1118, 1, 0], [800, 1078, 1, 1], [985, 1046, -1, 0], [70, 1094, 1, 0], [255, 1052, 1, 0], [690, 1034, -1, 0], [452, 1022, 1, 1], [860, 1010, 1, 0], [130, 1006, -1, 0], [345, 992, 1, 0], [600, 984, 1, 0], [1010, 986, -1, 1], [760, 972, -1, 0], [215, 966, 1, 0], [505, 960, -1, 0], [905, 954, 1, 0], [40, 962, 1, 0], [660, 950, 1, 0]]
  .map(([x, y, dir, yg], i) => ({x, y, dir, yg, s: SC(y), i, ph: rnd(i, 134), late: .16 * rnd(i, 138), down: 12.72 + 1.05 * rnd(i, 139)})).sort((a, b) => a.y - b.y);
const rise = (t, on, off) => { const k = clamp((t - on) / .3); return easeOut(k) * (1 - ramp(t, off, off + .7)); };
const PECK = 7 * TAU / T;
function flockPose(f, t) {                                   // 低头时一下一下地啄；偶尔走两步
  const w = Math.sin(PECK * (1.6 + f.ph) * t + f.ph * 9), q = Math.max(0, w);
  return {a: rise(t, ALARM + f.late, f.down), dy: -13 * q * q, dx: 9 * Math.sin(PECK * .8 * t + f.ph * 20), rot: -.12 * q};
}
// 主角：先左右拨雪，再一粒一粒啄，抬头停住，再低下去
const PECKS = [10.55, 10.95, 11.35, 13.75, 14.2, 14.7, 15.2, 15.7];
const DIGS = [7.6, 8.05, 8.5, 8.95, 9.4, 9.85];
function heroPose(t) {
  const dig = 1 - ramp(t, 10.02, 10.35); let dy = 0;
  PECKS.forEach(p => { dy -= 17 * pulse(t, p - .24, p - .1, p - .08, p); });
  const sw = DIGS.reduce((s, p) => s + pulse(t, p - .18, p + .02, p + .08, p + .34), 0);
  return {a: rise(t, ALARM + .06, 12.85), dx: dig * (-14 + 25 * sw), dy: dy - dig * 5 * (1 - sw), rot: dig * (-.16 * sw + .06), grain: t > 11.35 && t < 13.5};
}
function lump(x, y, r, L, seed) {                            // 拨出来的一块雪
  g.fillStyle = css(mix3(L.shade, L.snow, .25)); g.beginPath(); for (let i = 0; i < 9; i++) { const a = TAU * i / 9, q = r * (.8 + .35 * rnd(i, seed)); g.lineTo(x + Math.cos(a) * q * 1.25, y + Math.sin(a) * q * .75); } g.closePath(); g.fill();
  g.fillStyle = css(mix3(L.snow, WHITE3, .6)); g.beginPath(); g.ellipse(x - r * .15, y - r * .22, r * .95, r * .46, -.1, 0, TAU); g.fill();
}
function hole(t, L, front) {
  const o = .4 + .6 * ramp(t, 8.7, 10), rx = 158 * o, ry = 38 * o, {x, y} = HOLE;
  if (!front) {
    glowAt([255, 250, 244], .8, x, y - 4, rx * 1.5, ry * 1.9, 1);
    const pit = m => { g.beginPath(); for (let i = 0; i <= 26; i++) { const a = TAU * i / 26, q = m * (.9 + .2 * vnoise((i % 26) * .9, 81)); g.lineTo(x + Math.cos(a) * rx * q, y + Math.sin(a) * ry * q); } g.closePath(); };
    g.fillStyle = css([132, 154, 196]); pit(1); g.fill(); g.save(); pit(1); g.clip();
    const pg = g.createLinearGradient(0, y - ry, 0, y + ry); pg.addColorStop(0, css([92, 98, 122])); pg.addColorStop(.5, css([104, 98, 104])); pg.addColorStop(1, css([150, 160, 188])); g.fillStyle = pg; g.beginPath(); g.ellipse(x, y + 4, rx * .92, ry * .82, 0, 0, TAU); g.fill();
    for (let i = 0; i < 26; i++) { const px = x + (rnd(i, 82) - .5) * 290, py = y + (rnd(i, 83) - .5) * 60; g.strokeStyle = css([152, 136, 116], .7); g.lineWidth = 3; g.beginPath(); g.moveTo(px, py); g.lineTo(px + 34 * (rnd(i, 84) - .3), py + 9 * (rnd(i, 85) - .5)); g.stroke(); }
    // 散在土上的谷粒：啄一下少一粒
    for (let i = 0; i < 26; i++) { const px = x + (rnd(i, 86) - .5) * 250, py = y + 6 + (rnd(i, 87) - .5) * 44; if (i < PECKS.length && t > PECKS[i]) continue; rice(i < PECKS.length ? x - 12 + 36 * (rnd(i, 86) - .5) : px, py, 1.35, rnd(i, 88) * 3); }
    g.restore();
    const k = ramp(t, 8.9, 10);                             // 稻穗从雪里露出来，嘴碰到时跟着颤一下
    let tr = 0; PECKS.concat(DIGS).forEach(p => { const a = t - p; if (a > 0 && a < .7) tr += .09 * Math.exp(-a * 6) * Math.sin(a * 34); });
        ear(x + 34, y + 22, 150 * (.55 + .45 * k), -.62 + tr, 1, 1.7, 91); ear(x + 4, y + 24, 128 * (.4 + .6 * k), -.3 + tr, .75, 1.55, 92); ear(x - 46, y + 18, 118 * k + 6, -2.5 - tr, -1.2, 1.5, 93);
  } else for (let i = 0; i < 17; i++) {                       // 前沿的雪，挡住嘴尖
    const a = lerp(-.12, Math.PI + .12, (i + .5) / 17), r = (8 + 21 * rnd(i, 95) ** 1.5) * (.55 + .45 * o); lump(x + Math.cos(a) * rx * 1.04, y + 7 + Math.sin(a) * ry * 1.05 + 8 * (rnd(i, 94) - .5), r, L, i + 96); }
}
function flick(t, L) {                                       // 拨雪时甩开的雪粒
  DIGS.forEach((t0, d) => { const a = t - t0 + .06; if (a < 0 || a > .8) return;
    for (let i = 0; i < 16; i++) { const vx = 90 + 300 * rnd(i, d + 610), vy = -170 - 250 * rnd(i, d + 630), px = HOLE.x + 20 + vx * a, py = HOLE.y - 6 + vy * a + 640 * a * a, r = (3 + 8 * rnd(i, d + 650) ** 2) * 1.2; if (py > HOLE.y + 26 * rnd(i, 5)) continue;
      g.fillStyle = css(mix3(L.shade, L.snow, .35)); g.beginPath(); g.arc(px + 1, py + 2, r, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(px, py, r * .86, 0, TAU); g.fill(); } });
}
// 那一声动静：右边防风林后面惊起一小队，朝右飞走
function startled(t, L) {
  for (let i = 0; i < 6; i++) { const a = t - (ALARM - .5) - i * .09; if (a < 0 || a > 4) continue;
    const x = [800, 735, 690, 640, 580, 545][i] + 105 * a + 66 * a * a, y = 860 - [190, 120, 178, 100, 160, 128][i] * (1 - Math.exp(-a * 1.5)) + 14 * (i % 2);
    g.save(); g.translate(x, y); const s = .21 + .02 * (i % 3); g.scale(s, s); g.rotate(-.42 * Math.exp(-a * 1.3)); swanFly(Object.assign({}, L, {shade: mix3(L.shade, COLD, .4)}), Math.sin(TAU * (FLAP_HZ * 1.15 * t + rnd(i, 77))) * .95, 0, 0); g.restore(); }
}
function shadow(x, y, s) { glowAt(COLD, .62, x - 6 * s, y + 3 * s, 150 * s, 17 * s, 1.2); glowAt([84, 106, 156], .5, x - 8 * s, y + 1 * s, 80 * s, 8 * s, 1.1); }

shot(1, {light: () => DAY, deep: [40, 60, 96], draw(u, t) {
  const L = DAY, Y = young(L);
  ground(L); drawSky(L, t); g.drawImage(BACK, 0, 0); startled(t, L); g.drawImage(BASE, 0, 0);
  FLOCK.forEach(f => { shadow(f.x, f.y, f.s);
    if (f.s > .6) { const px = f.x + f.dir * 206 * f.s, py = f.y + 3 * f.s; glowAt([255, 251, 246], .8, px, py, 60 * f.s, 15 * f.s, 1); g.fillStyle = css([126, 146, 188]); g.beginPath(); g.ellipse(px, py, 32 * f.s, 7 * f.s, 0, 0, TAU); g.fill();      // 各自刨开的小坑
      for (let i = 0; i < 5; i++) lump(px + (rnd(i, f.i + 20) - .5) * 74 * f.s, py + (6 + 5 * rnd(i, f.i)) * f.s, (4 + 5 * rnd(i, f.i + 3)) * f.s, L, i + f.i * 9); }
    g.save(); g.translate(f.x, f.y); g.scale(f.s * f.dir, f.s); swan(f.yg ? Y : L, flockPose(f, t), f.s > .9 ? 2 : f.s > .3 ? 1 : 0); g.restore(); });
  shadow(HERO.x, HERO.y, HERO.s); glowAt(COLD, .3, HERO.x + 330, HERO.y - 4, 150, 24, 1.3);
  hole(t, L, false);
  g.save(); g.translate(HERO.x, HERO.y); g.scale(HERO.s, HERO.s); swan(L, heroPose(t), 2); g.restore();
  hole(t, L, true); flick(t, L);
}});
})();
