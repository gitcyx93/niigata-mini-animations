// 水边的人：[位置, 样子, 朝向, 个头, 是不是站着等]。站着等的人在灯亮到自己这里的时候有反应（慢半拍）：
// 头顶「啪」地炸开三道漫画里的惊讶线，多数人接着举起手机，小孩跳两下。
const CROWD = [[.075, 'look', 1, 1, 1], [.13, 'pair', 1, 1, 1], [.19, 'look', -1, .95, 1], [.25, 'child', 1, 1, 1], [.31, 'look', -1, .96, 1], [.37, 'walk', 1, 1, 0], [.44, 'look', 1, 1, 1], [.5, 'pair', -1, 1, 1],
  [.57, 'look', 1, 1.04, 1], [.63, 'child', -1, 1, 1], [.69, 'look', -1, .95, 1], [.75, 'pair', 1, 1, 0], [.8, 'look', 1, 1, 1], [.86, 'look', -1, .9, 1], [.92, 'pair', -1, 1, 1]];
function liveLanterns(t) {
  BONBORI.forEach(([lx, ly]) => {
    const lv = lampLevel(lx, t);
    g.fillStyle = '#2a1e1a'; g.fillRect(lx - 1.5, ly, 3, 20);
    g.fillStyle = '#77748a'; g.fillRect(lx - 10, ly - 27, 20, 27); g.fillStyle = '#5a2c3a'; g.fillRect(lx - 10, ly - 27, 20, 3.5); g.fillRect(lx - 10, ly - 3.5, 20, 3.5);
    if (lv <= 0) return;
    g.globalCompositeOperation = 'lighter'; glowAt([255, 180, 100], .6 * lv, lx, ly - 14, 80); g.globalCompositeOperation = 'source-over';
    g.globalAlpha = lv; g.fillStyle = '#ffe6b4'; g.fillRect(lx - 10, ly - 27, 20, 27); g.fillStyle = '#d23a2e'; g.fillRect(lx - 10, ly - 27, 20, 3.5); g.fillRect(lx - 10, ly - 3.5, 20, 3.5);
    g.fillStyle = 'rgba(255,250,235,.85)'; g.fillRect(lx - 5, ly - 20, 10, 13); g.globalAlpha = 1;
  });
}
function drawWalkers(t) {
  const avg = BONBORI.reduce((s, [x]) => s + lampLevel(x, t), 0) / BONBORI.length;
  g.globalAlpha = .22 + .78 * avg;                // 水边的碎石路：灯亮了才看得清
  g.drawImage(verticalSprite('bankpath2', [[0, [70, 58, 52, 0]], [.35, [104, 86, 74, 235]], [1, [58, 48, 44, 255]]]), 0, WATER - 34, W, 34);
  g.globalAlpha = 1;
  CROWD.forEach(([ph, kind, dir, s, stand], i) => {
    const u = stand ? ph : fract(ph + dir * t * 30 / (W + 120)), x = -60 + u * (W + 120), y = WATER - 4 - (i % 2) * 6, h = 62 * s;   // 走着的人每秒约 1 米
    const since = t >= SHOT.b0 ? 9 : t - lampT(x) - .25 - R(i, 90) * .35, lit = stand && since > 0;      // 灯亮到这个人这里已经多久（人的反应慢半拍）
    const k1 = stand ? (lit && since > .35 && i % 4 !== 3 ? 'phone' : 'look') : kind === 'pair' || kind === 'child' ? 'walk' : kind;
    RIM = lampLevel(x, t);
    figure(x, y, h, t, ph, k1, dir);
    if (lit && since < .9) {                      // 惊讶线：从头顶往外弹出去，然后淡掉
      const p = easeOut(since / .16), fade = clamp((.9 - since) / .35), hy = y - h * .98;
      g.strokeStyle = `rgba(255,240,200,${fade})`; g.lineWidth = Math.max(1.6, h * .035); g.lineCap = 'round';
      [-.75, 0, .75].forEach(a => { const r0 = h * (.12 + .1 * p), r1 = h * (.12 + .34 * p); g.beginPath(); g.moveTo(x + Math.sin(a) * r0, hy - Math.cos(a) * r0); g.lineTo(x + Math.sin(a) * r1, hy - Math.cos(a) * r1); g.stroke(); });
    }
    if (kind === 'pair') figure(x + 15 * dir, y + 2, h * .94, t, ph + .5, stand ? 'look' : 'walk', dir);
    if (kind === 'child') figure(x + 15 * dir, y - (lit && since < 1.6 ? Math.abs(Math.sin(since * 7.5)) * 11 * (1 - since / 1.6) : 0), h * .58, t, ph + .25, stand ? 'look' : 'walk', dir);
  });
  RIM = 1;
}
const windOnWater = t => t < SHOT.d0 ? 0 : clamp((t - GUST.t0 - .6) / 1.6) * (1 - .55 * clamp((t - GUST.t0 - 4.1) / 2)) + .5 * clamp((t - GUST.t2) / .4) * clamp((T - t) / .6);
function drawWater(t) {                           // 护城河：倒影分成横条轻轻地晃；起风以后晃得更碎
  composeRefl(t);
  const wv = windOnWater(t);
  g.fillStyle = '#080d22'; g.fillRect(0, WATER, W, RH);
  for (let y = 0; y < RH; y += 8) {
    const off = rowShift(y, t, wv);
    g.drawImage(reflNow, 0, y, W, 8, off, WATER + y, W, 8);
  }
  g.globalCompositeOperation = 'lighter';         // 灯笼在水里拉出的光：哪盏亮了哪盏才有
  BONBORI.forEach(([lx], i) => { const lv = lampLevel(lx, t); if (lv <= 0) return; for (let k = 0; k < 8; k++) { const y = WATER + 14 + k * 16, w = 10 + Math.sin(TAU * 2 * t / T + k + i) * 3 + wv * 4; g.fillStyle = `rgba(255,190,116,${.3 * lv * (1 - k / 9)})`; g.fillRect(lx - w / 2 + Math.sin(TAU * t / T + k * .7) * (2 + wv * 5), y, w, 2); } });
  g.globalCompositeOperation = 'source-over';
}
// ======== 花吹雪和花筏：同一批花瓣 ========
// 每片花瓣：风的前沿到它那棵树时（稍有先后）离枝，先被风托起一点，再以大致恒定的速度飘落（花瓣很轻，很快就到终端速度），一路被风带着往右。
// 它有一个「远近」：越靠近镜头的，个头越大、在画面上走得越快，落在画面上越靠下的水面。离树近的水面落得多，越远越少。
// 落水的那一刻起它就是花筏的一片：落点荡开一圈水纹，之后顺着风慢慢漂，并向几条顺风的花带靠拢（水面上的漂浮物被风吹成一条条带子）。
const STREAKS = [1536, 1878, 1950, 2050, 2180];                   // 花带的位置；1570–1810 之间是一条水道，旁白和标题在这里，标题的倒影落在下面的花带上
const FP = Array.from({length: 6000}, (_, i) => {
  const u = Math.pow(R(i, 130), 2.0), k = 1 + u * .9, x0 = R(i, 122) * (W + 900) - 900, y0 = 1170 + R(i, 123) * 300;
  const p = {x0, y0, u, d: Math.max(0, (x0 + 400) / GUST.v) + Math.min(3, -Math.log(1 - R(i, 121) * .98) * .75),
    vx: (120 + R(i, 124) * 100) * k, up: (60 + R(i, 125) * 130) * k, vt: (84 + R(i, 131) * 50) * k, tau: .5 + R(i, 132) * .3,
    sw: 14 + R(i, 126) * 26, f: 1.2 + R(i, 127) * 1.4, s: 3 + u * 4 + R(i, 128) * 1.5, ph: R(i, 129) * TAU, rot: R(i, 133) * TAU,
    land: WATER + 16 + u * (RH - 60)};
  let lo = p.tau * Math.log((p.vt + p.up) / p.vt), hi = 40;      // 落到水面的时刻：过了最高点之后只会往下，二分一次存起来
  for (let n = 0; n < 34; n++) { const m = (lo + hi) / 2; if (flyPos(p, m)[1] > p.land) hi = m; else lo = m; }
  p.la = hi; p.lx = flyPos(p, hi)[0];
  p.ys = STREAKS.reduce((a, b) => Math.abs(b - p.land) < Math.abs(a - p.land) ? b : a);
  return p;
});
function flyPos(p, a) { return [p.x0 + p.vx * a + Math.sin(a * p.f + p.ph) * p.sw * Math.min(1, a), p.y0 + p.vt * a - (p.vt + p.up) * p.tau * (1 - Math.exp(-a / p.tau))]; }
function drawFubuki(t) {                          // 还在空中的花瓣
  const a0 = t - GUST.t0; if (a0 < 0) return;
  FP.forEach(p => {
    const a = a0 - p.d; if (a < 0 || a >= p.la) return;
    const [x, y] = flyPos(p, a); if (x < -40 || x > W + 40) return;
    petal(x, y, p.s, a * 1.3 * p.f + p.ph, Math.min(1, a * 3) * .95);
  });
  g.globalAlpha = 1;
}
function drawRaft(t) {                            // 已经落在水面上的花瓣
  const a0 = t - GUST.t0; if (a0 < 0) return;
  g.strokeStyle = '#ffd6e4'; g.lineWidth = 1.5;
  const wv = windOnWater(t), C = camAt(t);
  FP.forEach((p, i) => {
    const b = a0 - p.d - p.la; if (b < 0) return;
    const k = 1 - Math.exp(-b * .5), x = p.lx + 12 * b + Math.sin(b * .8 + p.ph) * 3; if (x < -30 || x > W + 30) return;
    const ys = p.ys + Math.sin(x * .006 + p.ys + t * .25) * 12, yf = p.land + (ys - p.land) * k * .9, y = yf + swellAt(x - C.x + W / 2, yf - WATER + WL, t, wv);   // 花瓣跟着它脚下的水面起伏
    if (i % 4 === 0 && b < 1.4) { const r = 4 + b * 24; g.globalAlpha = .34 * (1 - b / 1.4); g.beginPath(); g.ellipse(p.lx, p.land, r, r * .28, 0, 0, TAU); g.stroke(); }
    g.globalAlpha = .93 * Math.min(1, b * 5);
    g.save(); g.translate(x, y); g.rotate(p.rot + b * .05); g.scale(1, .46); g.drawImage(PETAL, -p.s, -p.s * 1.3, p.s * 2, p.s * 2.6); g.restore();
  });
  g.globalAlpha = 1;
}
// 镜头前的大花瓣（虚焦）：两阵风经过时从画面上扫过
function drawBokeh(t) {
  [[SHOT.d0 + .1, 4.6, 16, 210], [GUST.t2, 1.25, 9, 230]].forEach(([t0, len, n, seed]) => {
    const a = t - t0; if (a < 0 || a > len + 1) return;
    for (let i = 0; i < n; i++) {
      const age = a - R(i, seed) * len * .6; if (age < 0) continue;
      const x = -160 + age * (300 + R(i, seed + 1) * 200), y = 260 + R(i, seed + 3) * 1300 + age * 90, s = 22 + R(i, seed + 4) * 26;
      if (x > W + 200) continue;
      const fade = Math.min(1, age * 1.5) * clamp(len + 1 - a) * .5;
      g.globalAlpha = fade * .8; g.drawImage(radialSprite([255, 200, 220], 1.4), x - s * 1.6, y - s * 1.6, s * 3.2, s * 3.2);
      petal(x, y, s * .6, age * .7 + i, fade * .7);
    }
  });
  g.globalAlpha = 1;
}

