// ======== 公用画法：光、天、雪、水、白鸟、山、标题。来自 hyoko-hakucho 第 12 版。只有总筹划改 ========
// ======== 小工具 ========
const mix3 = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const css = (c, a = 1) => `rgba(${Math.round(c[0])},${Math.round(c[1])},${Math.round(c[2])},${a})`;
const ramp = (t, a, b) => ease(clamp((t - a) / (b - a)));
const wrap = (x, m) => ((x % m) + m) % m;
const vnoise = (x, seed) => { const i = Math.floor(x), f = x - i; return lerp(rnd(i, seed), rnd(i + 1, seed), f * f * (3 - 2 * f)); };
const ridge = (x, seed) => vnoise(x * .0032, seed) * .66 + vnoise(x * .009, seed + 7) * .26 + vnoise(x * .03, seed + 13) * .08;
const WHITE3 = [255, 255, 255], LAMP = [255, 208, 138];
const mixL = (a, b, k) => { const L = {}; for (const key in a) L[key] = typeof a[key] === 'number' ? lerp(a[key], b[key], k) : mix3(a[key], b[key], k); return L; };

// ======== 每一场的光 ========
const BLUE = {top: [26, 40, 78], mid: [82, 106, 152], low: [212, 186, 198], snow: [208, 218, 238], shade: [122, 142, 184], dark: [38, 50, 82], lamp: .85};
const DAWN = {top: [56, 88, 142], mid: [150, 174, 212], low: [250, 214, 186], snow: [247, 241, 238], shade: [152, 170, 206], dark: [60, 74, 106], lamp: .3};
const DAY = {top: [62, 94, 148], mid: [160, 184, 214], low: [232, 238, 246], snow: [250, 252, 255], shade: [168, 186, 216], dark: [72, 88, 114], lamp: .2};
const EVE = {top: [40, 46, 96], mid: [124, 104, 150], low: [240, 178, 140], snow: [214, 202, 220], shade: [112, 110, 164], dark: [34, 34, 66], lamp: 1};
const LATE = {top: [60, 80, 136], mid: [156, 156, 192], low: [250, 210, 170], snow: [244, 234, 230], shade: [140, 146, 192], dark: [60, 60, 94], lamp: .8};   // v9：日落前，给月冈
const DUSK = {top: [30, 38, 86], mid: [116, 96, 146], low: [246, 168, 112], snow: [232, 206, 204], shade: [124, 116, 168], dark: [38, 38, 70], lamp: 1};

// ======== 天空、云、雪、飞过的白鸟 ========
function drawSky(L, t, moon) {
  // v12：天顶的深色往下多铺一段（.3 → .4），旁白、大字、补充行所在的上半截暗一些；中段和地平线的颜色不动
  const gr = g.createLinearGradient(0, -200, 0, 1100);
  gr.addColorStop(0, css(mix3(L.top, [8, 14, 34], .3))); gr.addColorStop(.4, css(L.top)); gr.addColorStop(.72, css(L.mid)); gr.addColorStop(1, css(L.low));
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  const cloud = mix3(L.low, WHITE3, .45);
  for (let i = 0; i < 7; i++) {
    const x = wrap(rnd(i, 3) * 1680 + 84 * t * (i % 2 ? .5 : .25) * 0 + 30 * Math.sin(TAU * (t / T + rnd(i, 4))), 1680) - 300, y = 120 + rnd(i, 5) * 720, rx = 260 + rnd(i, 8) * 240;
    glowAt(cloud, .2, x, y, rx, rx * .22, 1.2); glowAt(cloud, .12, x + rx * .3, y + 20, rx * .7, rx * .16, 1.2);
  }
  if (moon) {                                                              // 月冈的月牙
    glowAt([255, 240, 210], .16, moon[0] - 14, moon[1] + 8, 110, 110, 1.5);
    g.save(); g.beginPath(); g.rect(0, 0, W, H); g.arc(moon[0] + 17, moon[1] - 9, 36, 0, TAU, true); g.clip('evenodd');   // v9：挖掉的那块透出天空
    g.fillStyle = '#fff3d6'; g.beginPath(); g.arc(moon[0], moon[1], 40, 0, TAU); g.fill(); g.restore();
  }
}
// 飘着的雪，三层：远的细密、落得慢；中间的看得出是一小团；近的又大又虚、落得快，只有几片。
// 每片在 T 秒里正好落整数圈、摆整数回，所以首尾接得上。近处的到说明文字和人脸那一带就化掉
const FLAKE = (() => { let S = null; const N = 64;       // 几团叠在一起、边是软的，不是正圆；八种画好存着
  return () => S = S || Array.from({length: 8}, (_, k) => { const c = document.createElement('canvas'); c.width = c.height = N; const b = c.getContext('2d'), soft = k > 4;
    for (let j = 0; j < (soft ? 4 : 6); j++) { const a = TAU * (j / (soft ? 4 : 6) + .12 * rnd(j, 700 + k)), d = (soft ? 4 : 5) + 6 * rnd(j, 710 + k), r = soft ? 20 + 5 * rnd(j, 720 + k) : 8 + 9 * rnd(j, 720 + k), x = N / 2 + d * Math.cos(a), y = N / 2 + d * Math.sin(a), q = b.createRadialGradient(x, y, 0, x, y, r);
      q.addColorStop(0, `rgba(255,255,255,${soft ? .34 : .8})`); q.addColorStop(soft ? .55 : .45, `rgba(255,255,255,${soft ? .26 : .55})`); q.addColorStop(1, 'rgba(255,255,255,0)'); b.fillStyle = q; b.beginPath(); b.arc(x, y, r, 0, TAU); b.fill(); }
    return c; }); })();
// 人脸在画面上的位置 [x, y, 半径]：喂食、月冈两场
const FACES = {2: [[728, 760, 120], [440, 900, 130]], 3: [[612, 925, 105], [828, 895, 105], [962, 1135, 95], [285, 990, 40]]};
// 往下掉，风从左往右轻轻带一点：所有雪片同一个斜度 WIND，左右摆只有几个像素，摆的速度远小于落的速度。
// cam：镜头这一刻挪了多少 {x 横移走了几成, y 画面往下挪的像素, vy 每秒多少, top 水面在哪一行}。近的雪跟得多，远的跟得少；挪得快就拖成一道影
const WIND = .14;
function drawSnow(t, L, cam = {}) {
  const S = FLAKE(), F = FACES[sceneAt(t)] || [], {x: px = 0, y: py = 0, vy = 0, vx = 0, top = H} = cam, WX = W + 420;
  const pulse = (v, a, b, c, d) => ramp(v, a, b) * (1 - ramp(v, c, d));
  const clear = (x, y) => F.reduce((k, [fx, fy, r]) => k * ramp(Math.hypot(x - fx, y - fy), r * .9, r * 1.5), 1);
  g.save(); if (top < H) { g.beginPath(); g.rect(0, 0, W, Math.max(0, top)); g.clip(); }
  const put = (n, from, seed, near, pan, f) => { for (let i = 0; i < n; i++) { const v = rnd(i, seed), [turn, r, a, sway, m] = f(i, v), y = wrap(rnd(i, seed + 1) * 2000 + turn * 2000 / T * t + py * near, 2000) - 40, ph = rnd(i, seed + 2);
    const x = wrap(rnd(i, seed + 3) * WX - px * pan * WX, WX) - 340 + WIND * y + sway * Math.sin(TAU * (m * t / T + ph)); let k = a;
    if (from === 5) k *= (1 - pulse(y, 60, 180, 640, 760)) * (F.length ? 1 - pulse(y, 600, 720, 1240, 1360) * pulse(x, 90, 190, W - 10, W + 60) : 1); else k *= clear(x, y);
    const sx = vx * pan * WX / 90, sy = vy * near / 90, len = Math.hypot(sx, sy), st = 1 + len / (2 * r); k /= st ** .75;
    if (k < .01) continue; g.save(); g.globalAlpha = k; g.translate(x, y); if (st > 1.15) { g.rotate(Math.atan2(sy, sx)); g.scale(st, 1); } else g.rotate(TAU * ph); g.drawImage(S[from + i % (from ? 3 : 5)], -r, -r, r * 2, r * 2); g.restore(); } };
  put(104, 0, 741, .3, 1, (i, v) => [2 + i % 2, 2.8 + 2.4 * v, .4 + .35 * rnd(i, 745), 3, 5 + i % 3]);
  put(42, 0, 751, .55, 2, (i, v) => [5 + i % 2, 6 + 4.5 * v, .55 + .35 * rnd(i, 755), 5, 6 + i % 3]);
  put(11, 5, 761, 1, 3, (i, v) => [9 + i % 2, 13 + 12 * v, .42 + .2 * rnd(i, 765), 8, 5 + i % 2]);
  g.restore();
}
// 一队白鸟排成人字从天上飞过去。k：0 = 刚进画面，1 = 飞出去了
function skein(t, L, k, y, s, n, seed, dir = 1) {
  if (k <= 0 || k >= 1) return;
  const lead = dir > 0 ? -260 + (W + 520 + n * 80 * s) * k : W + 260 - (W + 520 + n * 80 * s) * k;
  for (let i = 0; i < n; i++) {
    const side = i % 2 ? 1 : -1, row = Math.ceil(i / 2);
    const x = lead - dir * row * 150 * s, yy = y + side * row * 56 * s - 160 * s * k + 8 * s * Math.sin(TAU * (t * 15 / T + rnd(i, seed)));
    g.save(); g.translate(x, yy); g.scale(s * dir, s); g.rotate(-.06);
    swanFly(L, Math.sin(TAU * (FLAP_HZ * t + rnd(i, seed + 1))) * .85, 0, 0); g.restore();
  }
}

// ======== 水面在 water.js；这里只有把片名放进倒影的一行 ========
// 片名在水里的倒影：同一张画按它立着的那一行翻下去。片名那张图是空的、或者片名不在水上（ttl.dry = true）时，什么也不画
function mirrorTitle() { if (typeof ttl === 'undefined' || ttl.dry) return; reflect(TITLE.x - 20, 720, TROW - 175, TROW + 8, () => g.drawImage(ttl, 0, ttl.y0), {spread: .13, a: .62}); }
// 浮着的白鸟的倒影
function mirrorSwim(x, y, s, dir, L, pose, wing = 0) { reflect(x - 175 * s, x + 175 * s, y - 330 * s, y, () => { g.translate(x, y); g.scale(s * dir, s); swanSwim(L, pose, false, wing); }, {a: .85}); }

// ======== 白鸟 ========
// 浮在水上。原点在水线正中，朝右；pose 0 = 脖子立着，1 = 低头；wing 0~1 = 翅膀张开多少
function swanSwim(L, pose = 0, detail = true, wing = 0, flap = 0) {
  const body = mix3(L.snow, WHITE3, .55), shade = mix3(L.shade, L.snow, .25);
  const P = (a, b) => lerp(a, b, pose);
  const hx = P(80, 158), hy = P(-186, -26), ha = P(.12, .75);
  g.lineCap = 'round'; g.lineJoin = 'round';
  const wingUp = (dx, col) => {                                            // 张开的翅膀：从背上往后上方撑起来
    const tx = -40 - 70 * wing + dx, ty = -72 - (200 + 26 * flap) * wing;
    g.fillStyle = col; g.beginPath(); g.moveTo(30 + dx, -70); g.quadraticCurveTo(20 + dx, ty * .7, tx, ty); g.quadraticCurveTo(-96 + dx, ty * .45, -84 + dx, -52); g.closePath(); g.fill();
  };
  if (wing > .02) wingUp(26, css(shade));
  // 身子有圆度：背上受天光最亮，往下转进冷影，贴水的一线又被水面反上来的光照亮一点
  const cool = mix3(shade, L.top, .3), top = mix3(body, WHITE3, .6);
  if (detail) { const q = g.createLinearGradient(0, -90, 0, 2); q.addColorStop(0, css(top)); q.addColorStop(.42, css(body)); q.addColorStop(.86, css(mix3(shade, cool, .5))); q.addColorStop(1, css(shade)); g.fillStyle = q; } else g.fillStyle = css(body);
  g.beginPath(); g.moveTo(-120, -50); g.bezierCurveTo(-84, -70, -20, -88, 40, -72); g.bezierCurveTo(72, -62, 94, -40, 96, -12);
  g.quadraticCurveTo(95, -3, 88, 0); g.quadraticCurveTo(0, 9, -92, 0); g.bezierCurveTo(-110, -10, -120, -30, -120, -50); g.fill();
  if (detail) {                                                            // 肚子和胸口：细羽，胸口背光
    MAT.fill('plume', {a: .2, s: .6}); g.save(); g.clip(); g.fillStyle = css(cool, .22); g.beginPath(); g.ellipse(76, -22, 34, 46, 0, 0, TAU); g.fill(); g.restore();           // 胸口背光
  }
  if (detail && wing <= .02) {                                             // 收拢的翅膀盖在背上：先几根长飞羽，再盖一排排覆羽；每片羽自己有亮面，下缘压着一道影
    for (let i = 4; i >= 0; i--) { const x1 = -140 + i * 9, y1 = -65 - i * 3.4; g.fillStyle = css(mix3(top, shade, .5 - .1 * i)); g.beginPath(); g.moveTo(-20, -46 - i * 6); g.quadraticCurveTo(-84, -66 - i * 5, x1, y1); g.quadraticCurveTo(-88, -36 - i * 7, -20, -30 - i * 7); g.fill(); g.strokeStyle = css(cool, .5); g.lineWidth = 1.5; g.beginPath(); g.moveTo(x1, y1); g.quadraticCurveTo(-88, -36 - i * 7, -20, -30 - i * 7); g.stroke(); }
    const fold = () => { g.beginPath(); g.moveTo(46, -64); g.bezierCurveTo(-2, -94, -62, -86, -104, -70); g.bezierCurveTo(-88, -46, -50, -22, 8, -24); g.bezierCurveTo(34, -32, 48, -48, 46, -64); };
    const q = g.createLinearGradient(0, -90, 6, -22); q.addColorStop(0, css(mix3(top, WHITE3, .5))); q.addColorStop(.6, css(body)); q.addColorStop(1, css(mix3(body, shade, .7)));
    g.fillStyle = q; fold(); g.fill(); g.save(); g.clip();
    for (let r = 4; r >= 0; r--) for (let i = 9 - r; i >= 0; i--) {
      const x = 40 - r * 7 - i * (13.5 + r * 2.2), y = -78 + r * 11.5 + i * .7 * (1 - r * .2) + 2.4 * rnd(i, r + 500), w = 11 + r * 1.5;
      g.fillStyle = css(mix3(top, shade, .06 + .1 * r + .1 * rnd(i, r + 520)), .8); g.beginPath(); g.ellipse(x, y, w * 1.2, w * .7, .2, 0, TAU); g.fill();
      g.strokeStyle = css(cool, .2 + .07 * r); g.lineWidth = 1.4; g.beginPath(); g.ellipse(x, y, w * 1.2, w * .7, .2, .25, 3); g.stroke();
    }
    g.restore();
    g.strokeStyle = css(cool, .6); g.lineWidth = 2.2; g.beginPath(); g.moveTo(-104, -69); g.bezierCurveTo(-88, -46, -50, -22, 8, -24); g.bezierCurveTo(30, -30, 44, -46, 46, -62); g.stroke();
  }
  if (wing > .02) wingUp(0, css(body));
  g.strokeStyle = css(body); g.lineWidth = 25;
  const neck = dx => { g.beginPath(); g.moveTo(64 + dx, -40); g.bezierCurveTo(P(112, 124) + dx, P(-76, -58), P(50, 118) + dx, P(-126, -84), P(72, 150) + dx, P(-178, -34)); g.stroke(); };
  neck(0);
  if (detail) for (const [dx, w, a] of [[-5, 14, .2], [-8, 8, .28], [-10, 4, .3]]) { g.strokeStyle = css(cool, a); g.lineWidth = w; neck(dx); }                                               // 脖子背面的暗面
  g.save(); g.translate(hx, hy); g.rotate(ha);
  g.fillStyle = css(body); g.beginPath(); g.ellipse(0, 0, 21, 15, 0, 0, TAU); g.fill();
  g.fillStyle = L.bill ? L.bill[0] : '#e9b63a'; g.beginPath(); g.moveTo(12, -9); g.lineTo(34, -3); g.lineTo(34, 7); g.lineTo(12, 9); g.fill();     // 嘴：成鸟根部黄、嘴尖黑；幼鸟整个是粉灰色
  g.fillStyle = L.bill ? L.bill[1] : '#1c1d24'; g.beginPath(); g.moveTo(30, -5); g.lineTo(54, 2); g.lineTo(52, 8); g.lineTo(30, 8); g.fill();       // 嘴尖黑
  if (detail) { const q = g.createLinearGradient(0, -2, 0, 15); q.addColorStop(0, css(cool, 0)); q.addColorStop(1, css(cool, .6)); g.fillStyle = q; g.beginPath(); g.ellipse(0, 0, 21, 15, 0, 0, TAU); g.fill();
    g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.ellipse(24, -4, 9, 1.4, .24, 0, TAU); g.fill(); g.strokeStyle = 'rgba(16,16,24,.5)'; g.lineWidth = 1.1; g.beginPath(); g.moveTo(14, 5); g.lineTo(51, 5); g.stroke();      // 嘴上的一道光、嘴缝
    g.fillStyle = '#1c1d24'; g.beginPath(); g.arc(9, -3, 2.8, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(9.9, -4, .9, 0, TAU); g.fill(); }
  g.restore();
}
// 站在地上：多两条腿和圆的肚子。原点在脚底
// v9：肚子和身子是一块，颜色接着身子下沿的暗面往下走，不再是一块另外颜色的半圆；腿略靠后、长一点，脚是蹼
function swanStand(L, pose, step = 0) {
  const body = mix3(L.snow, WHITE3, .55), shade = mix3(L.shade, L.snow, .25), under = mix3(body, shade, .42);
  g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = '#26272f'; g.fillStyle = '#26272f'; g.lineWidth = 9;
  const leg = (hx, a) => { const fx = hx + a, lift = Math.max(0, a) * .45;
    g.beginPath(); g.moveTo(hx, -40); g.lineTo(fx, -lift - 5); g.stroke();
    g.beginPath(); g.moveTo(fx - 7, -lift); g.lineTo(fx + 28, -lift + 1); g.lineTo(fx + 2, -lift - 11); g.closePath(); g.fill(); };
  const a = 12 * Math.sin(step);
  leg(-4, -a); leg(-30, a);
  g.save(); g.translate(0, -46);
  const belly = () => { g.beginPath(); g.ellipse(-12, -2, 106, 28, 0, 0, Math.PI); };
  g.fillStyle = css(under); belly(); g.fill();
  g.save(); belly(); g.clip(); g.fillStyle = css(shade, .32); g.beginPath(); g.ellipse(-12, 32, 120, 24, 0, 0, TAU); g.fill(); g.restore();
  swanSwim(L, pose, true); g.restore();
}
// 飞着。原点在身体正中，朝右；flap -1~1（1 = 翅膀举到最高），gear 0 = 脚收在后面，1 = 脚放下来
function swanFly(L, flap, gear = 0, kick = 0, fine = false) {
  const body = mix3(L.snow, WHITE3, .55), shade = mix3(L.shade, L.snow, .3);
  const Q = (a, c, b, u) => [(1 - u) * (1 - u) * a[0] + 2 * u * (1 - u) * c[0] + u * u * b[0], (1 - u) * (1 - u) * a[1] + 2 * u * (1 - u) * c[1] + u * u * b[1]];
  const wing = (dx, k, col, feathers) => {
    const ty = -flap * 200 * k, tx = -46 - 26 * Math.abs(flap) + dx;
    const F = [52 + dx, -12], B = [-62 + dx, -6], Tp = [tx, ty], C1 = [34 + dx, ty * .62 - 18], C2 = [-84 + dx, ty * .42 + 12];
    g.fillStyle = col; g.beginPath(); g.moveTo(F[0], F[1]); g.quadraticCurveTo(C1[0], C1[1], Tp[0], Tp[1]);
    if (!feathers) g.quadraticCurveTo(C2[0], C2[1], B[0], B[1]);
    else for (let i = 1; i <= 12; i++) {                                    // 后缘：一根根飞羽的羽尖
      const a = Q(Tp, C2, B, (i - .5) / 12), b = Q(Tp, C2, B, i / 12), lead = Q(F, C1, Tp, 1 - (i - .5) / 12), dxn = a[0] - lead[0], dyn = a[1] - lead[1], n = Math.hypot(dxn, dyn) || 1;
      g.lineTo(a[0] + dxn / n * (i < 5 ? 15 - i * 2 : 6), a[1] + dyn / n * (i < 5 ? 15 - i * 2 : 6)); g.lineTo(b[0], b[1]);
    }
    if (feathers) { const q = g.createLinearGradient(F[0], F[1], (Tp[0] + B[0]) / 2 - 50, (Tp[1] + B[1]) / 2 + 20); q.addColorStop(0, css(mix3(body, WHITE3, .7))); q.addColorStop(.5, col); q.addColorStop(1, css(mix3(body, mix3(shade, L.low, .35), .8))); g.fillStyle = q; }
    g.closePath(); g.fill();
    if (!feathers) return; MAT.fill('plume', {a: .22, s: .9});
    g.strokeStyle = css(shade, .5); g.lineWidth = 1.6;                      // 羽轴：从前缘往后缘
    for (let i = 1; i <= 12; i++) { const a = Q(Tp, C2, B, (i - .5) / 12), l = Q(F, C1, Tp, 1 - (i - .5) / 12); g.beginPath(); g.moveTo(lerp(l[0], a[0], .35), lerp(l[1], a[1], .35)); g.lineTo(a[0], a[1]); g.stroke(); }
    g.strokeStyle = css(shade, .4); g.lineWidth = 2; g.beginPath();         // 覆羽和飞羽之间的那道线
    for (let i = 0; i <= 12; i++) { const a = Q(Tp, C2, B, i / 12), l = Q(F, C1, Tp, 1 - i / 12); g.lineTo(lerp(l[0], a[0], .38), lerp(l[1], a[1], .38)); }
    g.stroke();
  };
  g.lineCap = 'round'; g.lineJoin = 'round';
  wing(22, .9, css(shade), false);                                        // 远处那只翅膀
  g.strokeStyle = '#22232b'; g.lineWidth = 7; g.beginPath();              // 脚
  if (gear < .5) { g.moveTo(-60, 14); g.lineTo(-150, 18 + gear * 20); }
  else { const a = .9 + .5 * Math.sin(kick), b = .9 + .5 * Math.sin(kick + Math.PI);
    g.moveTo(-22, 20); g.lineTo(-22 + 62 * Math.cos(a), 20 + 62 * Math.sin(a)); g.moveTo(-6, 20); g.lineTo(-6 + 62 * Math.cos(b), 20 + 62 * Math.sin(b)); }
  g.stroke();
  if (fine) { const q = g.createLinearGradient(0, -30, 0, 26); q.addColorStop(0, css(mix3(body, WHITE3, .6))); q.addColorStop(.5, css(body)); q.addColorStop(1, css(mix3(shade, L.top, .22))); g.fillStyle = q; } else g.fillStyle = css(body);
  g.beginPath(); g.moveTo(-128, 2); g.bezierCurveTo(-70, -30, 30, -32, 84, -14); g.bezierCurveTo(70, 22, -40, 36, -128, 2); g.fill();
  g.save(); g.clip(); g.fillStyle = css(shade, .5); g.beginPath(); g.ellipse(-20, 32, 120, 24, 0, 0, TAU); g.fill(); g.restore();
  if (fine) { g.fillStyle = css(body); g.beginPath(); g.moveTo(-104, -8); g.lineTo(-150, -4); g.lineTo(-146, 6); g.lineTo(-108, 10); g.fill();    // 尾羽
    g.strokeStyle = css(shade, .5); g.lineWidth = 1.6; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(-108, -4 + i * 5); g.lineTo(-146, -3 + i * 4); g.stroke(); } }
  g.strokeStyle = css(body); g.lineWidth = 20; g.beginPath(); g.moveTo(70, -8); g.quadraticCurveTo(140, -16, 206, -34); g.stroke();
  g.fillStyle = css(body); g.beginPath(); g.ellipse(214, -37, 19, 13, -.15, 0, TAU); g.fill();
  g.fillStyle = '#e9b63a'; g.beginPath(); g.moveTo(226, -46); g.lineTo(246, -40); g.lineTo(246, -32); g.lineTo(228, -29); g.fill();
  g.fillStyle = '#1c1d24'; g.beginPath(); g.moveTo(243, -42); g.lineTo(264, -35); g.lineTo(262, -30); g.lineTo(243, -31); g.fill();
  g.beginPath(); g.arc(222, -40, 2.4, 0, TAU); g.fill();
  wing(0, 1, css(body), fine);                                            // 近处的翅膀
}
const FLAP_HZ = 95 / T;                                 // 每秒扇 2.5 下；20 秒正好 50 下

// 水花。尺度按白鸟的大小换算：u = 1 时 1 米 ≈ 160 像素，重力 9.8 米/秒²，水珠出手 1–3 米/秒，朝后上方甩。
// 每一滴是一小段沿着速度方向的线（快门拖影）；落回水面就没了。脚下留一小片白沫，慢慢散掉。
function splash(s, age, L) {
  if (age < 0 || age > 1.2) return;
  const u = s.u, M = 160 * u, col = mix3(L.snow, WHITE3, .75);
  const foam = clamp(1 - age / 1.1); g.fillStyle = css(col, Math.min(.8, .6 * foam * foam * s.k));
  g.beginPath(); g.ellipse(s.x, s.y, (14 + 44 * Math.sqrt(age)) * u * s.k, (14 + 44 * Math.sqrt(age)) * u * s.k * .34, 0, 0, TAU); g.fill();
  g.strokeStyle = css(col, .9); g.lineCap = 'round';
  for (let i = 0; i < s.n; i++) {
    const a = Math.PI * (.52 + .36 * rnd(i, s.seed)) , v = M * (.9 + 2.1 * rnd(i, s.seed + 1) ** 1.6) * s.k;
    const vx = Math.cos(a) * v * (rnd(i, s.seed + 3) < .25 ? -1 : 1) * .7 * (s.back || 1), vy0 = -Math.sin(a) * v, vy = vy0 + 9.8 * M * age;
    const px = s.x + vx * age, py = s.y + vy0 * age + 4.9 * M * age * age;
    if (py > s.y + 2) continue;
    g.globalAlpha = .9 * clamp(1.4 - age); g.lineWidth = (1.6 + 2.6 * rnd(i, s.seed + 2)) * Math.max(.75, u);
    g.beginPath(); g.moveTo(px, py); g.lineTo(px - vx * .022, py - vy * .022); g.stroke();
  }
  g.globalAlpha = 1;
}
// ======== 山（瓢湖和田里看到的是同一道五头连峰）========
function mountainPath(base, amp, seed, x0 = -40, x1 = W + 40) {
  g.beginPath(); g.moveTo(x0, base);
  for (let x = x0; x <= x1; x += 12) g.lineTo(x, base - amp * ridge(x + 2000, seed));
  g.lineTo(x1, base); g.closePath();
}
// 雪山：先定山脊，再定坡面。每座山头往下伸一条主脊，主脊左右再分出支脊，脊是一段段折下来的；每一点归最近的一条脊，在脊左边受光，在脊右边背光，交界是利的。
// 半山腰往上几乎全是雪，只有陡的地方露一点岩；往下雪渐少，岩和林一片片露出来，接上山脚的林子。光从左上来。
// 形状只算一次，存成三张透明度图（背光、受光面里的细部、露出来的岩和林），画的时候按当时的天色上色
const RLF = (() => { let M = null; const RW = W + 680, RH = 330, tmp = document.createElement('canvas'); tmp.width = RW; tmp.height = RH;
  const build = () => {
    const ny = (x, y, s) => { const x0 = Math.floor(x), y0 = Math.floor(y), f = v => v * v * (3 - 2 * v), u = f(x - x0), v = f(y - y0), h = (i, j) => rnd(i + j * 157, s); return lerp(lerp(h(x0, y0), h(x0 + 1, y0), u), lerp(h(x0, y0 + 1), h(x0 + 1, y0 + 1), u), v); };
    const top = Array.from({length: RW}, (_, x) => RH - 330 * ridge(x - 340 + 2000, 11)), R = [], step = (v, a, b) => clamp((v - a) / (b - a));
    const spur = (x0, y0, dir, lv, seed) => { const xs = new Float32Array(RH + 1); let x = x0, v = 0, left = 0, n = 0;      // 山脊：y0 起点，xs[y] 是它在每一行的位置
      for (let y = 0; y <= RH; y++) { if (y > y0) { if (left-- <= 0) { left = 8 + 20 * rnd(n, seed + 971); v = dir * (lv ? .95 : .3) * (.1 + 1.5 * rnd(n, seed + 972)) * (lv ? Math.exp(-(y - y0) / 260) : 1) + (lv ? 0 : .7 * (rnd(n, seed + 973) - .5)); n++; } x += v; } xs[y] = x; } const near = [-60, 60].map(o => top[clamp(Math.round(x0 + o), 0, RW - 1)] - y0); R.push({y0, xs, lv, seed, sh: !lv && Math.min(...near) < 12});      // sh：不是山头，只是半坡上的一个肩
      if (lv < 2) for (let j = 0, y = y0 + (lv ? 34 : 18) + 20 * rnd(seed, 973), s = rnd(seed, 974) > .5 ? 1 : -1; y < RH - 50; j++, s = -s) { spur(xs[Math.round(y)], Math.round(y), s * (.75 + .5 * rnd(j, seed + 975)), lv + 1, seed * 7 + j + 1); y += (lv ? 74 : 50) + 34 * rnd(j, seed + 976); } };
    for (let x = 8, n = 0, last = -99; x < RW - 8; x++) { let ok = x - last > 34; for (let j = -22; ok && j <= 22; j++) if ((top[x + j] ?? 1e9) < top[x] - .001) ok = false; if (ok) { spur(x, top[x], rnd(n, 977) > .5 ? 1 : -1, 0, n + 1); last = x; n++; } }
    const maps = [0, 1, 2].map(() => { const c = document.createElement('canvas'); c.width = RW; c.height = RH; const x = c.getContext('2d'); return [c, x, x.createImageData(RW, RH)]; }), out = [0, 0, 0];
    const ridgeDist = (r, d, yi, tx) => { const m = Math.abs(d); return m + (r.sh ? 12 : 4) * Math.max(0, m - (yi - r.y0) * (r.sh ? .5 : r.lv ? .75 : 1.3) - 1) + (r.lv ? 0 : 5 * Math.max(0, m * .55 - (tx - r.y0)) * Math.exp(-(yi - r.y0) / 45)); };      // 离这条脊多远；脊刚冒头的地方只管窄窄一条
    const at = (x, y) => {                                                 // 一点上的三个量，加进 out
      const wx = x + 7 * (ny(x / 30, y / 24, 981) - .5) + 5 * (ny(x / 7, y / 8, 982) - .5), yi = clamp(Math.round(y), 0, RH); let d1 = 1e9, dx = 0, id = 0; const tx = top[clamp(Math.round(x), 0, RW - 1)];      // 轮廓往上爬的那一侧不算这座山头的背面
      for (const r of R) { if (yi < r.y0) continue; const d = wx - r.xs[yi], q = ridgeDist(r, d, yi, tx); if (q < d1) { d1 = q; dx = d; id = r.seed; } }
      if (d1 > 1e8) return;
      const X = Math.abs(dx), dark = dx > 0, face = rnd(id, dark ? 985 : 984), h = (RH - y) / 330, sx = x - Math.sign(dx) * y * .62;      // sx：顺着坡往下走的坐标，岩棱和雪沟都沿着它
      const rib = .64 * ny(sx / 8, y / 62, 986) + .36 * ny(sx / 3.4, y / 30, 987), big = ny(x / 70, y / 46, 988);
      if (dark) out[0] += clamp(.74 + .26 * face + .16 * Math.exp(-X / 16) - .5 * step(rib, .66, .72) * step(X, 4, 14)); else out[1] += .5 * face * step(X, 0, 60) + .4 * step(rib, .62, .68) * step(X, 6, 18);
      const line = lerp(.92, .2, step(h, .14, .52) ** .8) + (dark ? .08 : -.1) + .34 * (big - .5);                    // 露多少：越低越多，背光面陡，多一点
      out[2] += step(rib * .8 + .2 * ny(x / 2.5, y / 4, 989) + (line - .5) * .62, .55, .61) * lerp(1, .5, step(h, .25, .6)); };
    for (let px = 0; px < RW; px++) for (let py = Math.max(0, Math.floor(top[px])); py < RH; py++) { out[0] = out[1] = out[2] = 0; at(px + .25, py + .25); at(px + .75, py + .75); const i = (py * RW + px) * 4; maps.forEach(([, , im], k) => { im.data[i] = im.data[i + 1] = im.data[i + 2] = 255; im.data[i + 3] = 255 * clamp(out[k] / 2); }); }
    // 倒影用的一张：只留大山脊分出来的大块明暗，岩石纹全抹掉。六分之一大，放大了边是软的
    const Z = 6, c = document.createElement('canvas'); c.width = Math.ceil(RW / Z); c.height = RH / Z; const x = c.getContext('2d'), im = x.createImageData(c.width, c.height), Rb = R.filter(r => r.lv < 2);
    for (let i = 0; i < c.width; i++) for (let j = 0; j < c.height; j++) { let v = 0, n = 0; for (let a = 1; a < Z; a += 2) for (let b = 1; b < Z; b += 2) { const X = i * Z + a, y = j * Z + b; let d1 = 1e9, dx = 0; const tx = top[clamp(X, 0, RW - 1)], yi = Math.max(y, Math.ceil(tx) + 2);
        for (const r of Rb) { if (yi < r.y0) continue; const d = X - r.xs[Math.min(RH, yi)], q = ridgeDist(r, d, yi, tx) + (r.lv ? 46 : 0); if (q < d1) { d1 = q; dx = d; } } n++; v += dx > 0; }
      const k = (j * c.width + i) * 4; im.data[k] = im.data[k + 1] = im.data[k + 2] = 255; im.data[k + 3] = 255 * v / n; }
    x.putImageData(im, 0, 0);
    return [...maps.map(([c, x, im]) => { x.putImageData(im, 0, 0); return c; }), c];
  };
  return (shade, dim, rock, HY) => { M = M || build(); const c = tmp.getContext('2d'); (dim ? [[M[1], dim, 1], [M[0], shade, 1], [M[2], rock, .85]] : [[M[3], shade, 1]]).forEach(([m, col, a]) => { c.globalCompositeOperation = 'copy'; c.drawImage(m, 0, 0, RW, RH); c.globalCompositeOperation = 'source-in'; c.fillStyle = css(col); c.fillRect(0, 0, RW, RH); g.globalAlpha = a; g.drawImage(tmp, -340, HY - RH); g.globalAlpha = 1; }); };
})();

// 山脚的林子，两层：后面一道矮山长满树，颜色靠近天色；前面一排树高矮成丛，有杉有杂木，中间断开几处。两层之间和树脚都有一层雾。
// 形状只算一次（以地平线为 0），颜色每次按当时的天色给
const drawWoods = (() => { let P = null; const X0 = -340, X1 = W + 340;
  const build = () => {
    const hill = new Path2D(), belt = new Path2D(), snow = new Path2D(), top = x => 16 + 74 * (vnoise(x * .0042 + 3, 29) * .7 + vnoise(x * .013, 36) * .3) ** 1.5;
    hill.moveTo(X0, 0); let k = 0;
    for (let x = X0; x < X1; k++) { const w = 4 + 9 * rnd(k, 51), h = top(x) + 1 + 9 * rnd(k, 52) ** 2 * (.4 + vnoise(x * .02, 53)) + (rnd(k, 58) > .93 ? 6 : 0), y = top(x + w); hill.lineTo(x, -top(x)); hill.quadraticCurveTo(x + w * .3, -h, x + w * .5, -h); hill.quadraticCurveTo(x + w * .75, -h, x + w, -y); x += w; }
    hill.lineTo(X1, 0); hill.closePath();
    const fir = (x, h, i) => { const w = h * (.17 + .06 * rnd(i, 61)), n = 4 + Math.round(h / 12), lean = h * .03 * (rnd(i, 62) - .5), R = [], Lf = [];      // 杉：一层层往外伸的枝，左右不齐
      for (let j = 0; j <= n; j++) { const u = j / n, y = -h * (1 - u * .96), ww = w * (.12 + .88 * u) * (.8 + .4 * rnd(i * 9 + j, 63)), wl = w * (.12 + .88 * u) * (.8 + .4 * rnd(i * 9 + j, 64)); R.push([x + lean + ww, y], [x + lean + ww * .52, y - h * .018]); Lf.push([x + lean - wl, y + h * .015], [x + lean - wl * .52, y]);
        if (j && j < n && rnd(i * 9 + j, 65) > .35) { snow.moveTo(x + lean - wl * .9, y); snow.quadraticCurveTo(x + lean - wl * .4, y - h * .07, x + lean + ww * .1, y - h * .075); snow.quadraticCurveTo(x + lean - wl * .3, y - h * .015, x + lean - wl * .9, y); } }
      belt.moveTo(x + lean, -h * 1.05); R.forEach(p => belt.lineTo(...p)); belt.lineTo(x + w * .2, 1); belt.lineTo(x - w * .2, 1); Lf.reverse().forEach(p => belt.lineTo(...p)); belt.closePath(); };
    const bush = (x, h, i) => { for (let j = 0; j < 4; j++) { const r = h * (.2 + .13 * rnd(i * 5 + j, 71)), cx = x + h * .3 * (rnd(i * 5 + j, 72) - .5) * 2, cy = -h * (.3 + .45 * rnd(i * 5 + j, 73)); belt.moveTo(cx + r, cy); belt.ellipse(cx, cy, r, r * .9, 0, 0, TAU); snow.moveTo(cx - r * .8, cy - r * .3); snow.quadraticCurveTo(cx - r * .2, cy - r * 1.15, cx + r * .5, cy - r * .7); snow.quadraticCurveTo(cx - r * .1, cy - r * .7, cx - r * .8, cy - r * .3); } belt.rect(x - h * .4, -h * .32, h * .8, h * .32 + 1); };      // 杂木：几团圆的树冠
    let i = 0;
    for (let x = X0; x < X1; i++) { const m = vnoise(x * .0085, 33), c = clamp((m - .2) / .5); if (c > .04) { const h = (15 + 40 * c) * (.5 + .7 * rnd(i, 54)); rnd(i, 55) > .3 ? fir(x, h, i) : bush(x, h * .62, i); } x += c > .04 ? 4 + 10 * rnd(i, 56) ** 1.5 : 16; }
    belt.moveTo(X0, 1); for (let x = X0; x <= X1; x += 10) belt.lineTo(x, -4 - 6 * vnoise(x * .06, 57)); belt.lineTo(X1, 1); belt.closePath();      // 林下的矮丛
    return P = {hill, belt, snow};
  };
  return (HY, far, near, mist, snow, k = 1) => { const p = P || build(), v = (y0, y1, ...cs) => { const q = g.createLinearGradient(0, y0, 0, y1); cs.forEach(([o, c, a]) => q.addColorStop(o, css(c, a))); return q; };
    g.save(); g.translate(0, HY); g.scale(1, k);
    g.fillStyle = v(-92, 0, [0, far], [.45, mix3(far, mist, .28)], [1, mix3(far, mist, .8)]); g.fill(p.hill);
    g.fillStyle = v(-46, 0, [0, mist, 0], [.7, mist, .42], [1, mist, .5]); g.fillRect(X0, -46, X1 - X0, 46);
    g.fillStyle = v(-60, 0, [0, near], [.55, near], [1, mix3(near, mist, .45)]); g.fill(p.belt);
    g.fillStyle = css(snow, .5); g.fill(p.snow);
    g.restore(); };
})();

function drawRange(L, HY, flip, shiftX = 0, dim = lerp(.38, .3, clamp((L.lamp - .3) / .55))) {
  g.save(); g.translate(shiftX, 0);
  const lit = mix3(L.snow, L.mid, dim), shade = mix3(mix3(L.shade, L.mid, .5), lit, .12), rock = mix3(L.dark, L.mid, .5);      // 雪比天亮一档，但不亮过白鸟；背光面是蓝灰
  g.fillStyle = css(lit); mountainPath(HY, 330, 11, -340, W + 340); g.fill();
  g.save(); mountainPath(HY, 330, 11, -340, W + 340); g.clip();
  RLF(shade, mix3(lit, shade, .45), rock, HY);
  const hz = mix3(L.mid, L.low, .25), q = g.createLinearGradient(0, HY - 330, 0, HY - 30); q.addColorStop(0, css(hz, .04)); q.addColorStop(.5, css(hz, .14)); q.addColorStop(1, css(hz, .6)); g.fillStyle = q; g.fillRect(-340, HY - 330, W + 680, 330);      // 越往山脚空气越厚
  g.restore();
  const mist = mix3(mix3(L.mid, L.low, .3), L.snow, .4);
  drawWoods(HY, mix3(L.dark, L.mid, .72), mix3(L.dark, L.mid, .36), mist, mix3(L.snow, L.mid, .3));
  if (!flip) {                                                             // 对岸：厚薄不一的积雪岸，上沿受光、贴水一线是影，枯芦苇一丛丛
    const hgt = x => 4 + 9 * vnoise(x * .013, 41) + 3 * vnoise(x * .07, 42), q = g.createLinearGradient(0, HY - 14, 0, HY + 1);
    q.addColorStop(0, css(mix3(L.snow, L.mid, .12))); q.addColorStop(.6, css(mix3(L.snow, L.shade, .5))); q.addColorStop(1, css(mix3(L.shade, L.dark, .45)));
    g.fillStyle = q; g.beginPath(); g.moveTo(-340, HY + 1); for (let x = -340; x <= W + 340; x += 8) g.lineTo(x, HY - hgt(x)); g.lineTo(W + 340, HY + 1); g.fill();
    g.strokeStyle = css(mix3(mix3(L.dark, [120, 98, 78], .4), L.mid, .2), .75); g.lineWidth = 1.2; g.beginPath();
    for (let i = 0; i < 420; i++) { const x = -340 + rnd(i, 43) * (W + 680); if (vnoise(x * .009, 44) < .52) continue; const h = 7 + 13 * rnd(i, 45), b = 5 * (rnd(i, 46) - .35); g.moveTo(x, HY); g.quadraticCurveTo(x, HY - h * .6, x + b, HY - h); } g.stroke();
  }
  g.restore();
}

// 水里的山：掠着水面看过去，倒影比山暗、颜色更深更蓝。比旁边水里的天暗一档，轮廓才立得住；只有受光、背光两种大块
function mirrorRange(L, HY) {
  const lit = mix3(L.mid, L.top, .56), shade = mix3(L.top, L.mid, .13);
  g.fillStyle = css(lit); mountainPath(HY, 330, 11); g.fill(); g.save(); mountainPath(HY, 330, 11); g.clip(); RLF(shade, null, null, HY); g.restore();
  const q = g.createLinearGradient(0, HY - 100, 0, HY - 8); q.addColorStop(0, css(shade, 0)); q.addColorStop(1, css(shade, .7)); g.save(); mountainPath(HY, 330, 11); g.clip(); g.fillStyle = q; g.fillRect(0, HY - 100, W, 100); g.restore();      // 山脚的林子连成一片暗
}

const TROW = 1492;                                 // 标题立在水面上的这一行（全片不变）
