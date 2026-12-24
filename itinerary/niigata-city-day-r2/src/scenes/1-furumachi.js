// ======== 分镜 1：古町，午餐和艺伎 ========
// 一间剖开的座敷，正午。前半：近处一张朱漆膳占画面下半；后半：镜头往前推、往上抬，落在金屏风前。
// 尺寸都是厘米。HZ 是视平线在画面上的高度：镜头抬头低头，靠整幅画面上下平移（移轴），竖线始终是直的。
(() => {
  const HEAD = .75;                                                         // 镜头进屋时动作已经开始：这一镜的 u 都从 .75 算起
  const MOVE = [HEAD, 4.75], DRIFT = {z: 9, z0: 24, y: 7};                        // 镜头从膳上抬向艺伎的起止；一头一尾都带着慢慢的漂移（厘米每秒），没有停死的一刻
  const BACK = 700, CEIL = 252, SCR = {z: 628, w: 49, h: 168, n: 6, fold: 15};
  // 站位：[X, Z]
  const AT = {g0: [-95, 456], g1: [94, 456], g2: [-131, 500], A: [-60, 520], B: [60, 520], jikata: [0, 596]};
  const go = u => smoother(ramp(u, ...MOVE));
  const HZ0 = u => lerp(660, 640, go(u)); let hz = 660;
  const own = u => { const m = go(u), v = u - HEAD, q = 1 - ramp(u, ...MOVE); return [0, lerp(86, 150, m) + DRIFT.y * v * q * q, 147 + 84 * m + (DRIFT.z + (DRIFT.z0 - DRIFT.z) * q * q) * v]; };
  const path = t => { const u = t - CUT[1] + HEAD; return t > DOOR.GO ? DOOR.cam(t, own(u), HZ0(u)) : {x: 0, y: own(u)[1], z: own(u)[2], hz: HZ0(u)}; };

  // ---- 时间：每个动作几成。起因是三味线的第一拨：碗里起涟漪，热气往上走，客人先后回头，镜头抬起来 ----
  const mv = (u, a, b) => smoother(ramp(u, a, b));
  const PLUCK = 1.25;                                                       // 第一拨
  const beats = [0, .62, 1.24, 1.7, 2.15, 2.75, 3.35, 3.8, 4.25, 4.7, 5.3, 5.9, 6.35, 6.8, 7.4].map(b => PLUCK + b);
  const pluck = u => { let k = 0; for (const b of beats) k = Math.max(k, u < b ? mv(u, b - .26, b - .1) * (1 - ramp(u, b - .06, b)) : 0); return 1 - k; };         // 拨子抬起，落下
  const bite = u => mv(u, .75, 1.35) * (1 - mv(u, 1.75, 2.2)) + .42 * mv(u, 2.15, 2.65);               // 第一口吃下去；第二块夹到一半，忘了
  const turn = {g0: u => mv(u, 2.1, 2.85), g1: u => mv(u, 2.4, 3.8), g2: u => mv(u, 2.8, 3.8)};      // 三个人先后回头
  const FAN = [3.6, 4.7, 5.35, 6.45];                                      // 开始举，快合拢，合拢，放下。后一段越走越慢地经过，不停
  const LAG = {geikoA: 0, geikoB: .07};                                     // 右边那位晚半拍
  const spin = (u, s) => mv(u, 2.65 + s, 3.9 + s);
  const lift = u => .1 * mv(u, 1.95, 2.55) * (1 - mv(u, 2.65, 3.45)) + (.84 * mv(u, FAN[0], FAN[1]) + .16 * mv(u, FAN[1] - .45, FAN[2] + .1)) * (1 - .8 * mv(u, FAN[2], FAN[3]));      // 袖子先动一下，转身，再举
  // 软的东西：挂在弹簧上跟着 f 走，晚半拍到，过一点头，再荡回来。先算成一张表，同一时刻永远同一个值
  const soft = (f, w, z) => { const n = 200, a = [f(0)]; let x = a[0], v = 0; for (let i = 1; i < 10 * n; i++) { v += (w * w * (f(i / n) - x) - 2 * z * w * v) / n; x += v / n; a.push(x); } return u => { const q = clamp(u * n, 0, a.length - 2), i = Math.floor(q); return lerp(a[i], a[i + 1], q - i); }; };
  const liftS = soft(lift, 5, .32), spinS = soft(u => spin(u, 0), 5, .26), pluckS = soft(pluck, 10, .35);
  let now = 0;                                                               // 这一帧的 u，每次 draw 开头给

  // ---- 离屏烘焙 ----
  const bakes = {};
  function bake(key, w, h, fn) { if (bakes[key]) return bakes[key]; const c = document.createElement('canvas'); c.width = w; c.height = h; const keep = g; g = c.getContext('2d'); try { fn(); } finally { g = keep; } return bakes[key] = c; }
  const lg = (x0, y0, x1, y1, ...s) => { const q = g.createLinearGradient(x0, y0, x1, y1); s.forEach((c, i) => q.addColorStop(i / (s.length - 1), c)); return q; };
  const blob = (pts, c) => { const n = pts.length, m = i => [(pts[i % n][0] + pts[(i + 1) % n][0]) / 2, (pts[i % n][1] + pts[(i + 1) % n][1]) / 2]; g.beginPath(); g.moveTo(...m(n - 1)); for (let i = 0; i < n; i++) g.quadraticCurveTo(...pts[i], ...m(i)); g.closePath(); g.fillStyle = c; g.fill(); };

  // ======== 金屏风上的画：老松和金云 ========
  const PW = SCR.w * SCR.n, PS = 4;
  // 一条由粗到细的枝干：沿折线点走，w 是每个点的粗细
  function limb(p, w, c, off = 0) {
    const L = [], R = [], N = 40, m = p.length - 1;
    const P = s => { const i = Math.min(m - 1, Math.floor(s * m)), f = s * m - i, a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(m, i + 2)]; return [0, 1].map(k => .5 * (2 * b[k] + (d[k] - a[k]) * f + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * f * f + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * f * f * f)).concat(lerp(w[i], w[i + 1], f)); };
    for (let i = 0; i <= N; i++) { const s = i / N, a = P(s), b = P(Math.min(1, s + .01)), z = P(Math.max(0, s - .01)), dx = b[0] - z[0], dy = b[1] - z[1], l = Math.hypot(dx, dy) || 1, r = a[2] / 2 * (.93 + .14 * rnd(i, p[0][0])); L.push([a[0] - dy / l * r + off, a[1] + dx / l * r]); R.unshift([a[0] + dy / l * r + off, a[1] - dx / l * r]); }
    fP(L.concat(R), c); return P;
  }
  // 一团松针：底下暗，上面亮，边上一圈细针
  function needles(x, y, rx, ry, seed) {
    const lobes = Math.max(3, Math.round(rx / 7)), C = [];
    for (let i = 0; i < lobes; i++) { const k = lobes > 1 ? i / (lobes - 1) * 2 - 1 : 0; C.push([x + k * rx * .8, y - (1 - k * k) * ry * .55 + (rnd(seed, i) - .5) * ry * .35, ry * (.62 + .3 * rnd(seed, i + 20)) * (1 - .3 * Math.abs(k))]); }
    for (const [a, b, r] of C) fE(a + .8, b + r * .35, r * 1.18, r * .78, '#1d3a2e');
    for (const [a, b, r] of C) fE(a, b, r * 1.12, r * .8, '#2c5540');
    for (const [a, b, r] of C) { fE(a - r * .1, b - r * .22, r * .86, r * .52, '#477754');
      for (let j = 0; j < 17; j++) { const q = -Math.PI * (.02 + .96 * j / 16), l = r * (1.0 + .28 * rnd(seed + j, a)); g.strokeStyle = j % 3 ? '#396a4b' : '#79a06a'; g.lineWidth = .42; g.beginPath(); g.moveTo(a + Math.cos(q) * r * .25, b + Math.sin(q) * r * .15); g.lineTo(a + Math.cos(q) * l * 1.13, b + Math.sin(q) * l * .82); g.stroke(); } }
  }
  // 金云：一条横长的云，圆头，边上有一道亮线
  function kumo(x, y, w, h, seed, a = 1) {
    const n = Math.round(w / 16), top = [], bot = [];
    g.save(); g.globalAlpha = a; g.beginPath();
    for (let i = 0; i <= n; i++) { const k = i / n, e = Math.sin(k * Math.PI) ** .5, r = 7 + 6 * rnd(seed, i); g.moveTo(x + k * w + r * 1.5, y); g.ellipse(x + k * w, y - h * .28 * e * rnd(seed, i + 9), r * 1.55, h * .28 + h * .26 * e, 0, 0, TAU); }
    g.fillStyle = lg(0, y - h * .7, 0, y + h * .6, '#f0cf78', '#d9ad4b'); g.fill(); g.restore();
  }
  const painting = () => bake('byobu', PW * PS, SCR.h * PS, () => {
    g.scale(PS, PS); g.fillStyle = lg(0, 0, 0, SCR.h, '#d6a647', '#cd9a3d', '#b98331'); g.fillRect(0, 0, PW, SCR.h);
    for (let i = 0; i < 190; i++) { const x = rnd(i, 1) * PW, y = rnd(i, 2) * SCR.h, s = 7 + 6 * rnd(i, 3); g.fillStyle = rnd(i, 4) > .5 ? 'rgba(255,226,150,.07)' : 'rgba(92,54,10,.06)'; g.fillRect(x, y, s, s); }      // 金箔一张张贴的痕迹，不对齐
    kumo(150, 22, 130, 24, 3, .8); kumo(-10, 40, 74, 18, 5, .7); kumo(118, 96, 92, 17, 8, .62);
    // 水边的石头和青水
    blob([[196, 170], [200, 150], [222, 146], [240, 156], [262, 140], [290, 146], [300, 172]], '#4f6a62'); blob([[202, 170], [206, 153], [221, 149], [234, 158], [224, 172]], '#6d8a78'); blob([[250, 170], [256, 149], [276, 143], [287, 152], [276, 172]], '#7d9a84');
    fP([[96, 170], [120, 158, 160, 160], [186, 162, 204, 170]], '#3e7383'); for (let i = 0; i < 4; i++) fP([[118 + i * 6, 163 + i * 1.9], [140 + i * 8, 160 + i * 1.9, 172 + i * 5, 164 + i * 1.9]], 'rgba(236,226,190,.5)', 1, .6);
    // 老松：左下起根，拐两道弯，主枝横过整幅
    const bark = '#5a3c26', trunk = [[18, 176], [36, 138], [24, 104], [52, 72], [92, 62]], tw = [27, 21, 19, 15, 11];
    limb([[92, 62], [132, 74], [172, 60], [214, 70], [258, 54]], [11, 9.5, 8, 5.5, 2.5], bark); limb([[52, 74], [66, 44], [96, 30], [118, 34]], [11, 7, 4.5, 2.5], bark); limb([[27, 108], [8, 92], [-8, 94]], [10, 7, 5], bark); limb([[176, 62], [190, 88], [222, 98]], [6, 4.5, 2.2], bark);
    const P = limb(trunk, tw, bark); limb(trunk, tw.map(v => v * .5), '#7b5636', -3.4); limb([[92, 60], [132, 72], [172, 58], [214, 68], [250, 55]], [4, 3.6, 3, 2, 1], '#7b5636');
    for (let i = 0; i < 46; i++) { const q = P(rnd(i, 11) * .97), a = (rnd(i, 12) - .5) * q[2] * .72, r = 1.6 + 2 * rnd(i, 13); g.strokeStyle = rnd(i, 14) > .45 ? 'rgba(42,25,14,.55)' : 'rgba(170,190,150,.6)'; g.lineWidth = .75; g.beginPath(); g.ellipse(q[0] + a, q[1] + (rnd(i, 15) - .5) * 5, r, r * .75, .3, .3, 4.2); g.stroke(); }
    // 松针：两大团正好在两位艺伎身后，衬她们的浅色和服
    [[16, 88, 20, 10, 1], [62, 84, 27, 12, 2], [36, 56, 25, 12, 3], [84, 46, 25, 12, 4], [58, 27, 22, 10, 5], [112, 28, 22, 9, 6], [128, 60, 17, 8, 7], [170, 48, 20, 9, 8], [206, 56, 24, 12, 9], [246, 44, 24, 10, 10], [226, 86, 27, 12, 11], [196, 80, 15, 8, 12], [262, 70, 17, 8, 13]].forEach(([x, y, rx, ry, q]) => needles(x, y, rx * 1.22, ry * 1.3, q));
    { const q = g.createRadialGradient(PW / 2, 60, 10, PW / 2, 60, 150); q.addColorStop(0, 'rgba(255,232,160,.42)'); q.addColorStop(1, 'rgba(255,226,150,0)'); g.fillStyle = q; g.fillRect(0, 0, PW, SCR.h); }
    kumo(-14, 124, 60, 15, 12, .92); kumo(222, 118, 86, 16, 15, .9); kumo(70, 136, 70, 13, 21, .75);
  });
  function byobu() {
    const im = painting(), n = SCR.n, x0 = -PW / 2, N = 8;
    // 地上的影子
    quad([[x0 - 4, 1.3, SCR.z - 26], [-x0 + 8, 1.3, SCR.z - 26], [-x0 + 14, 1.3, SCR.z + 12], [x0, 1.3, SCR.z + 12]], 'rgba(60,16,10,.32)');
    for (let i = 0; i < n; i++) {
      const za = SCR.z + (i % 2 ? SCR.fold : 0), zb = SCR.z + (i % 2 ? 0 : SCR.fold), xa = x0 + i * SCR.w;
      for (let j = 0; j < N; j++) { const f = j / N, X0 = xa + f * SCR.w, X1 = xa + (j + 1) / N * SCR.w, Z = lerp(za, zb, (j + .5) / N), k = kZ(Z), a = SX(X0, lerp(za, zb, f)), b = SX(X1, lerp(za, zb, (j + 1) / N)); g.drawImage(im, (X0 - x0) * PS, 0, SCR.w / N * PS, im.height, a, SY(SCR.h + 2, Z), b - a + .7, SCR.h * k); }
      const c = i % 2 ? 'rgba(255,232,170,.13)' : 'rgba(70,34,6,.17)'; quad([[xa, 2, za], [xa, SCR.h + 2, za], [xa + SCR.w, SCR.h + 2, zb], [xa + SCR.w, 2, zb]], c);                      // 朝窗的一面亮，背窗的一面暗
      for (const [y0, y1] of [[0, 4], [SCR.h, SCR.h + 3.2]]) quad([[xa, y0, za], [xa, y1, za], [xa + SCR.w, y1, zb], [xa + SCR.w, y0, zb]], '#3a1712');
      quad([[xa - 1, 0, za], [xa - 1, SCR.h + 3, za], [xa + 1, SCR.h + 3, za], [xa + 1, 0, za]], '#3a1712');
      if (i === n - 1) quad([[xa + SCR.w - 1, 0, zb], [xa + SCR.w - 1, SCR.h + 3, zb], [xa + SCR.w + 1, SCR.h + 3, zb], [xa + SCR.w + 1, 0, zb]], '#3a1712');
    }
  }

  // ======== 左边的门：一扇开着，门里是斋藤家；其余的是关着的纸门 ========
  const flat = fn => { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); fn(); g.restore(); };
  function next(t, o) { const k = [CAM.x, CAM.y, CAM.z]; hole(DOOR.X0, DOOR.X1, 0, DOOR.HT, BACK, () => { [CAM.x, CAM.y, CAM.z] = DOOR.to(k); try { SCN[2].world(t - CUT[2], t, {...o, people: mv(t, DOOR.GO + 1.15, DOOR.GO + 1.75)}); if (o.only) return; const a = .62 * (1 - mv(t, DOOR.GO + .5, DOOR.GO + 1.9)); if (a > 0) flat(() => fR(0, 0, W, H, `rgba(250,248,240,${a})`)); } finally { [CAM.x, CAM.y, CAM.z] = k; } }); }
  function doors(t, o) {
    next(t, o);
    plane(BACK - 2, () => { const w = DOOR.X1 - DOOR.X0; B(DOOR.X0, 0, DOOR.X1, 2.6, '#6b4a30'); B(DOOR.X0, 2.2, DOOR.X1, 2.8, '#8a6242');
      for (let x = DOOR.X0; x > -560; x -= w) { B(x - w, 0, x, 212, '#54371f'); B(x - w + 4, 34, x - 4, 205, '#f1ead8'); g.fillStyle = lg(0, -205, 0, -34, 'rgba(255,244,214,.75)', 'rgba(214,206,190,.35)'); g.fillRect(x - w + 4, -205, w - 8, 171); B(x - w + 4, 4, x - 4, 31, '#7a5636'); for (let i = 1; i < 4; i++) B(x - w + i * w / 4 - .6, 34, x - w + i * w / 4 + .6, 205, '#7d5b3c'); for (let y = 58; y < 200; y += 24.5) B(x - w + 4, y, x - 4, y + 1.1, '#7d5b3c'); } });
  }

  // ======== 屋子 ========
  const wood = '#4b3022', woodL = '#6a4630';
  function ranma() {                                                       // 栏间：透雕的波和松，光从后面漏过来
    return bake('ranma', 1200, 132, () => { g.scale(3, 3); g.fillStyle = '#b48a55'; g.fillRect(0, 0, 400, 44); g.fillStyle = '#4a2f20';
      for (let i = 0; i < 15; i++) { const x = i * 30 + 8 * rnd(i, 1) - 10, r = 13 + 6 * rnd(i, 2); g.strokeStyle = '#4a2f20'; for (let j = 0; j < 4; j++) { g.lineWidth = 2; g.beginPath(); g.arc(x, 47, r + j * 4.2 - 5, Math.PI, TAU); g.stroke(); } }
      for (let i = 0; i < 7; i++) { const x = 20 + i * 62 + 14 * rnd(i, 7), y = 9 + 6 * rnd(i, 8); blob([[x - 25, y + 3], [x - 12, y - 6], [x + 4, y - 3], [x + 16, y - 7], [x + 30, y + 3], [x + 8, y + 5]], '#4a2f20'); } });
  }
  function room(t, snow = true) {
    const L = -640, R = 640, near = CAM.z + 32;
    // 后墙：左边开着玻璃门，中间立屏风，右边是床之间
    plane(BACK, () => { g.fillStyle = lg(0, -CEIL, 0, -60, '#513726', '#a58a5c'); g.fillRect(-180, -CEIL, R + 180, CEIL); });
    doors(t, {snow});
    plane(BACK - 4, () => { B(L, 208, R, 215, wood); B(L, 214, R, 215.5, woodL); g.globalAlpha = .82; for (let x = -542; x < 560; x += 372) g.drawImage(ranma(), x, -246, 372, 31); g.globalAlpha = 1; g.fillStyle = 'rgba(38,22,14,.5)'; g.fillRect(L, -CEIL, R - L, 37); B(L, 245, R, CEIL, '#2c1b13'); B(-176, 0, -164, CEIL, wood); B(-176, 0, -173, CEIL, woodL); B(196, 0, 208, CEIL, wood); B(196, 0, 199, CEIL, woodL); });
    // 床之间：挂轴和一枝山茶
    hole(208, 420, 12, 206, BACK - 4, () => { plane(780, () => { B(100, 0, 520, 260, '#7f8a6a'); g.fillStyle = lg(0, -215, 0, 0, 'rgba(24,22,14,.6)', 'rgba(24,22,14,.12)'); g.fillRect(100, -260, 420, 260); B(296, 52, 352, 196, '#c9b88e'); B(302, 70, 346, 178, '#efe6d0'); fE(326, -142, 13, 13, '#c4452f'); fP([[304, -92], [318, -108, 330, -98], [340, -90, 345, -104], [345, -72], [303, -72]], '#6d7f86'); B(292, 50, 356, 54, '#3a2418'); }); quad([[100, 12, 780], [520, 12, 780], [520, 12, 690], [100, 12, 690]], '#70452a'); });
    plane(BACK - 5, () => { B(208, 0, 420, 12, '#5a3724'); B(418, 0, 430, CEIL, wood); });
    stand(262, 12, 735, () => { fP([[-9, 0], [-13, -16, -5, -25], [5, -25], [13, -16, 9, 0]], '#39505a'); fP([[0, -24], [-3, -44, -14, -62]], '#4a3526', 1, 1.6); fP([[0, -26], [8, -40, 13, -50]], '#4a3526', 1, 1.4); fE(-7, -48, 7, 3, '#3c6146', .5); fE(6, -40, 7, 3, '#3c6146', -.6); fE(-15, -63, 6.5, 6, '#c8412f'); fE(-15, -62, 2.2, 2.4, '#f1cf72'); fE(14, -52, 4, 4.4, '#c8412f'); });
    // 天花：一条条压条往里收，近处最暗
    const cy = SY(CEIL, BACK), cb = SY(CEIL, Math.min(BACK - 60, Math.max(near, CAM.z + 170))), top = -(hz - H / 2) - 4; g.fillStyle = lg(0, cb, 0, cy, '#241610', '#472f20'); g.fillRect(-20, top, W + 40, cy - top + 1);
    for (let x = -600; x < 620; x += 52) quad([[x, CEIL, near], [x + 3.4, CEIL, near], [x + 3.4, CEIL, BACK], [x, CEIL, BACK]], '#1f130d');
    for (const z of [250, 340, 440, 560]) quad([[L, CEIL, z], [R, CEIL, z], [R, CEIL, z + 2], [L, CEIL, z + 2]], 'rgba(30,18,12,.45)');
    floor(t, L, R, near);
  }
  // 榻榻米：大小两种朝向错开铺，朝向不同深浅就不同
  function floor(t, L, R, near) {
    const heri = '#3d4a3c', H_ = 90;
    for (let row = 0; row < 8; row++) { const z0 = 700 - (row + 1) * H_, z1 = z0 + H_; if (z1 < near) break;
      for (let i = -4; i < 4; i++) { const off = row % 2 ? 90 : 0, x0 = i * 180 + off - 45; if (SX(x0 + 182, z1) < 0 && SX(x0 + 182, Math.max(z0, near)) < 0 || SX(x0, z1) > W && SX(x0, Math.max(z0, near)) > W) continue; const tone = (i * 3 + row * 5) % 4; quad([[x0, 0, z0], [x0 + 180, 0, z0], [x0 + 180, 0, z1], [x0, 0, z1]], ['#bdb37c', '#b3a96f', '#c0b67e', '#aea56d'][(tone + 4) % 4]);
        quad([[x0 + 179, 0, z0], [x0 + 180.6, 0, z0], [x0 + 180.6, 0, z1], [x0 + 179, 0, z1]], 'rgba(84,80,44,.5)'); }
      g.fillStyle = 'rgba(96,92,48,.13)'; for (let j = 1; j < 18; j++) { const z = z0 + j * 5; if (z < near) continue; const y = SY(0, z), y1 = SY(0, z + .7); g.fillRect(-20, y1, W + 40, y - y1); }
      quad([[L, 0, z0 - 3], [R, 0, z0 - 3], [R, 0, z0 + 3], [L, 0, z0 + 3]], heri); quad([[L, 0, z0 - .3], [R, 0, z0 - .3], [R, 0, z0 + .3], [L, 0, z0 + .3]], '#26302a'); }
    // 屏风前的绯毛毡
    quad([[-172, 0, 500], [172, 0, 500], [172, 0, 662], [-172, 0, 662]], '#8e2a20'); quad([[-172, 1.2, 500], [172, 1.2, 500], [172, 1.2, 662], [-172, 1.2, 662]], '#b93a2a'); quad([[-172, 1.3, 505], [172, 1.3, 505], [172, 1.3, 506.4], [-172, 1.3, 506.4]], '#e0a24a');
    // 正午的光从左边的玻璃门斜着落进来
    g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 4; i++) { const x = -470 + i * 92, f = z => x + (700 - z) * .95; for (const [a, b, q] of [[690, 664, .13], [664, 500, .07], [498, 452, .13], [444, 372, .12], [364, 262, .1]]) quad([[f(a), 1.4, a], [f(a) + 82, 1.4, a], [f(b) + 82, 1.4, b], [f(b), 1.4, b]], `rgba(255,232,170,${q})`); }
    g.globalCompositeOperation = 'source-over';
  }

  // ======== 膳和菜 ========
  // 在 (X, h, Z) 放一件东西：局部厘米，原点在底面中心；r 是圆口压扁的比例（离得越近看得越俯）
  const at = (X, h, Z, fn) => { const d = Z - CAM.z; if (d < 30) return; const k = FOC / d; g.save(); g.translate(SX(X, Z), SY(h, Z)); g.scale(k, k); fn(Math.max(.012, (CAM.y - h) / d), k); g.restore(); };
  const oval = (y, R, r, c) => fE(0, y, R, R * r, c);
  // 圆角矩形平放在高度 h 上
  function ring(X, Z, a, b, R, h) { const p = []; for (const [sx, sz, q0] of [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]]) for (let i = 0; i <= 12; i++) { const q = (q0 + i / 12) * Math.PI / 2; p.push([X + sx * (a - R) + Math.cos(q) * R, h, Z + sz * (b - R) + Math.sin(q) * R]); } return p; }
  const slab = (X, Z, a, b, R, h, c) => quad(ring(X, Z, a, b, R, h), c);
  // 有厚度的板：下沿和上沿的外轮廓包在一起，一次填色
  function block(X, Z, a, b, R, h0, h1, c) {
    if (Z - b - CAM.z < 31) { for (let i = 0; i <= 3; i++) slab(X, Z, a, b, R, lerp(h0, h1, i / 3), c); return; }
    const p = [...ring(X, Z, a - .5, b - .5, R, h0), ...ring(X, Z, a, b, R, h1)].map(([x, y, z]) => [SX(x, z), SY(y, z)]).sort((m, n) => m[0] - n[0] || m[1] - n[1]);
    const half = q => { const o = []; for (const v of q) { while (o.length > 1 && (o[o.length - 1][0] - o[o.length - 2][0]) * (v[1] - o[o.length - 2][1]) - (o[o.length - 1][1] - o[o.length - 2][1]) * (v[0] - o[o.length - 2][0]) <= 0) o.pop(); o.push(v); } o.pop(); return o; };
    fP([...half(p), ...half([...p].reverse())], c);
  }
  // 碗：圆肚，口大底小；fill 画里面盛的东西，剪在碗口里
  function bowl(r, o) {
    const {R, H: h, f = R * .5, out, lip, inn, drop = 1.1} = o;
    fE(1.6, f * r * .35, R * 1.02, R * r * .86, 'rgba(50,8,4,.34)');
    g.beginPath(); g.moveTo(-R, -h); g.bezierCurveTo(-R * .98, -h * .3, -f * 1.25, -h * .1, -f, 0); g.ellipse(0, 0, f, f * r * .8, 0, Math.PI, 0, true); g.bezierCurveTo(f * 1.25, -h * .1, R * .98, -h * .3, R, -h); g.closePath(); g.fillStyle = lg(-R, 0, R, 0, ...out); g.fill();
    if (o.deco) { g.save(); g.clip(); o.deco(); g.restore(); }
    oval(-h, R, r, lip); g.save(); g.beginPath(); g.ellipse(0, -h, R * .945, R * r * .945, 0, 0, TAU); g.clip(); g.fillStyle = lg(-R, 0, R, 0, ...inn); g.fillRect(-R, -h - R * 2, R * 2, R * 4); g.translate(0, -h + drop); o.fill && o.fill(R * .9); g.restore();
    if (o.over) { g.save(); g.translate(0, -h + drop); o.over(R * .9); g.restore(); }
  }
  function rice(r, k) { bowl(r, {R: 6.6, H: 5.6, f: 3, out: ['#ffffff', '#e8edf2', '#a9b6c6'], lip: '#fdfdfb', inn: ['#c3cedb', '#f1f4f6'], drop: 0,
    deco: () => { g.strokeStyle = '#3d68a0'; g.lineWidth = .5; for (const y of [-3.9, -3]) { g.beginPath(); g.ellipse(0, y - 1.3, 6.5, 6.5 * r, 0, 0, Math.PI); g.stroke(); } for (let i = 0; i < 6; i++) fE(-5 + i * 2, 1.3 - Math.abs(i - 2.5) * .5, .65, .8, '#3d68a0'); },
    over: R => { g.beginPath(); g.moveTo(-R, .1); g.bezierCurveTo(-R * .96, -2.2 - R * r * .5, -R * .42, -2.5 - R * r * .8, .3, -2.4 - R * r * .8); g.bezierCurveTo(R * .5, -2.5 - R * r * .8, R * .97, -1.9 - R * r * .5, R, .1); g.ellipse(0, 0, R, R * r, 0, 0, Math.PI); g.closePath(); g.fillStyle = lg(-R, -4, R, 3, '#ffffff', '#fdfaf2', '#dcd8d0'); g.fill(); if (k < 7) return; g.save(); g.clip();
      for (let i = 0; i < 170; i++) { const q = rnd(i, 1) * TAU, m = Math.sqrt(rnd(i, 2)) * R, x = Math.cos(q) * m, y = Math.sin(q) * (R * r + .9) * m / R - 1.5 * (1 - m / R) - .7; fE(x + .1, y + .16, .5, .22, 'rgba(176,166,152,.38)', rnd(i, 4) * 3); fE(x, y, .5, .22, '#fffefb', rnd(i, 4) * 3); } g.restore(); }}); }
  function soup(r, k) { bowl(r, {R: 6.5, H: 6, f: 3.4, out: ['#5b4642', '#231819', '#120c0e'], lip: '#c79a45', inn: ['#8c2418', '#c23a26'], drop: 1.3,
    deco: () => { fP([[-4.6, -4.6], [-5.2, -3, -3.6, -1.2]], 'rgba(255,240,226,.4)', 1, .5); g.strokeStyle = '#c79a45'; g.lineWidth = .28; g.beginPath(); g.ellipse(0, -4.7, 6.35, 6.35 * r, 0, 0, Math.PI); g.stroke(); },
    fill: R => { fE(0, 0, R, R * r, '#c98a45'); fE(-1, -.6, R * .8, R * r * .7, 'rgba(240,190,112,.6)'); if (k < 7) { fE(0, 0, 2, 1.6 * r, '#f5ece0'); return; }
      for (const [x, y, c] of [[-1.9, .5, '#f7efe6'], [1.6, 1.1, '#f7efe6']]) { fE(x, y * r + .4, 1.75, 1.75 * r, 'rgba(90,40,14,.35)'); fE(x, y * r, 1.7, 1.7 * r, c); fE(x, y * r, 1.05, 1.05 * r, '#ef9da2'); fE(x, y * r, .5, .5 * r, '#f7efe6'); }                 // 手鞠麸
      fP([[-.6, -2.4 * r], [1.2, -3.6 * r, 3.4, -2.2 * r]], '#5d9142', 1, .34); for (const [x, y, a] of [[-.9, -2.4, 0], [.1, -3.2, 1], [3.6, -2, -.4]]) fE(x, y * r, .95, .5, '#5fa04a', a);                                                                                          // 三叶
      fP([[-4.4, -1.6 * r], [-3, -3.6 * r, -1, -4.2 * r]], 'rgba(255,240,214,.55)', 1, .3); ripple(R, r); }}); }
  // 新潟的炖菜「のっぺ」：芋头、胡萝卜、香菇、荷兰豆，上面一撮鲑鱼子
  function nimono(r, k) { bowl(r, {R: 9, H: 5.6, f: 4.6, out: ['#87a79c', '#54796f', '#31504b'], lip: '#a9c4b6', inn: ['#3b5f58', '#6d9488'], drop: 1.2,
    fill: R => fE(0, 0, R, R * r, '#a8743c'),
    over: () => { const T_ = (x, z, rx, ry, a, b) => { const y = -z * r; fE(x + .2, y + ry * .35, rx, ry, 'rgba(70,34,10,.4)'); fE(x, y - ry * .35, rx, ry, b); fE(x - rx * .1, y - ry * .55, rx * .84, ry * .72, a); };
      T_(-3.6, 3.8, 2.9, 2.2, '#f1e4c8', '#cdb48a'); T_(1.6, 4.6, 2.8, 2.1, '#f1e4c8', '#cdb48a'); T_(5.2, 1.8, 2.6, 2, '#ecdcbc', '#c7ad82');
      fP([[-8, .4], [-7, -3, -4.2, -3.6], [-4.4, -1, -6, 1]], '#6fae4c'); fP([[-7.2, 1.2], [-5.4, -1.6, -2.4, -1.8], [-3, .6, -5, 2]], '#8cc75f');
      T_(4.4, -2.4, 2.7, 2, '#8d5c38', '#4e301e'); g.strokeStyle = '#ecd9b4'; g.lineWidth = .5; for (const a of [.4, 1.45, 2.5]) { g.beginPath(); g.moveTo(4.2 - Math.cos(a) * 1.7, 2.4 * r - 1.15 - Math.sin(a) * 1.05); g.lineTo(4.2 + Math.cos(a) * 1.7, 2.4 * r - 1.15 + Math.sin(a) * 1.05); g.stroke(); }
      for (const [x, z] of [[-1.7, -2.9], [1.5, 1.2]]) { const y = -z * r; g.fillStyle = '#b4501a'; g.beginPath(); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; g.moveTo(x, y); g.arc(x + Math.cos(a) * 1.15, y + Math.sin(a) * .9, .95, 0, TAU); } g.fill(); g.fillStyle = '#f0803a'; g.beginPath(); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; g.moveTo(x, y); g.arc(x + Math.cos(a) * 1.15, y - .6 + Math.sin(a) * .9, .95, 0, TAU); } g.fill(); fE(x, y - .6, .5, .4, '#ffc07a'); }
      for (let i = 0; i < (k < 7 ? 4 : 11); i++) { const x = -1 + (rnd(i, 1) - .5) * 3.8, y = -1.6 - rnd(i, 2) * 1.9; fE(x, y, .68, .64, '#dd4a1e'); fE(x - .2, y - .2, .24, .2, '#ffc79a'); } }}); }
  // 刺身：浅蓝的长盘，冰一样的萝卜丝垫底；鲔鱼、寒鰤、甜虾
  function sashimi(X, h, Z, k0) {
    const k = kZ(Z); slab(X + 1.6, Z - 1.2, 15.4, 9, 4, h, 'rgba(50,8,4,.34)'); block(X, Z, 15, 8.6, 4, h, h + 1.3, '#7f9db0'); slab(X, Z, 15.2, 8.8, 4.2, h + 1.7, '#dbe9ee'); slab(X, Z, 14.2, 7.9, 3.8, h + 1.6, '#a9c6d2'); slab(X + .5, Z - .4, 13.2, 7, 3.5, h + 1.5, '#c6dce3');
    at(X, h + 1.6, Z, r => { const y = z => -z * r;
      for (const [x, z, a] of [[-6.5, 4.6, 6.4], [3.5, 4.9, 7]]) { blob([[x - a, y(z) + 1], [x - a * .7, y(z) - 2.6], [x, y(z) - 3.8], [x + a * .7, y(z) - 2.4], [x + a, y(z) + 1], [x, y(z) + 1.8]], '#eef4f2'); if (k > 7) for (let i = 0; i < 22; i++) { const q = x + (rnd(i, x) - .5) * a * 1.7, w = y(z) - 2.4 * rnd(i, 5) + .4; fP([[q, w], [q + 1.6, w - 1.2, q + 3 * (rnd(i, 6) - .3), w + .4]], i % 2 ? '#ffffff' : 'rgba(150,180,188,.6)', 1, .24); } }
      const shiso = (x, z, a) => { g.save(); g.translate(x, y(z)); g.rotate(a); fP([[0, 2.2], [-3.4, .6, -2.6, -2], [-1.2, -4, 0, -4.6], [1.2, -4, 2.6, -2], [3.4, .6, 0, 2.2]], '#2f6d3a'); fP([[0, 2], [-2.6, .2, -1.8, -2], [-.8, -3.6, 0, -4.4]], '#4b9150'); g.strokeStyle = '#8fc27c'; g.lineWidth = .18; g.beginPath(); g.moveTo(0, 2); g.lineTo(0, -4.2); g.stroke(); g.restore(); };
      shiso(-10.2, 1.8, -.5); shiso(1, 2.2, .1); shiso(10.4, 2.6, .55);
      // 一片鱼：斜靠着，切面朝上。hi、c、lo 是亮面、肉色、侧边
      const cut = (x, z, w, ht, c, lo, vein) => { const Y = y(z); fP([[x - w * .5 + .5, Y + .5], [x + w * .5 + .7, Y + .5], [x + w * .62 + .7, Y - ht + .6], [x - w * .3 + .5, Y - ht + .6]], 'rgba(40,50,60,.22)'); g.beginPath(); g.moveTo(x - w * .5, Y); g.quadraticCurveTo(x, Y + .7, x + w * .5, Y); g.quadraticCurveTo(x + w * .72, Y - ht * .5, x + w * .6, Y - ht); g.quadraticCurveTo(x + w * .1, Y - ht - .7, x - w * .28, Y - ht); g.quadraticCurveTo(x - w * .56, Y - ht * .5, x - w * .5, Y); g.closePath(); g.fillStyle = lg(x - w * .4, Y - ht, x + w * .4, Y, ...c); g.fill(); g.save(); g.clip(); if (k > 7) for (let i = 0; i < 3; i++) fP([[x - w * .5, Y - ht * (.1 + i * .3)], [x, Y - ht * (.3 + i * .3), x + w * .7, Y - ht * (.22 + i * .32)]], vein, 1, .26); fP([[x - w * .55, Y + .1], [x, Y + .8, x + w * .55, Y + .1]], lo, 1, .7); g.restore(); };
      for (let i = 0; i < 4; i++) cut(-9.6 + i * 2.5, .6 - i * .35, 4.6, 4.8, ['#e4574f', '#c5262c', '#a3161f'], '#7c0f18', 'rgba(255,190,180,.45)');
      for (let i = 0; i < 4; i++) cut(2.4 + i * 2.5, .2 + i * .25, 4.7, 4.6, ['#fbe3d6', '#f4bdae', '#e99c90'], '#b23a34', 'rgba(255,255,255,.75)');
      for (let i = 0; i < 3; i++) { const x = -4.6 + i * 3.5, Y = y(-5.2) + (i % 2) * .4; fP([[x - 2.2, Y - .6], [x - 1.4, Y - 3.4, x + 1.2, Y - 2.4], [x + 2.3, Y - 1.6, x + 2, Y + .2]], '#e9917e', 1, 2); fP([[x - 2.1, Y - .8], [x - 1.3, Y - 3.4, x + 1.1, Y - 2.6], [x + 2, Y - 1.9, x + 1.9, Y - .2]], '#fbd9cb', 1, 1.15); fP([[x + 1.6, Y], [x + 1.6, Y + 2, x + .4, Y + 2.3], [x + 2.2, Y + 1.8], [x + 3.6, Y + 2, x + 2.7, Y]], '#d8402f'); }     // 南蛮虾
      fE(8.4, y(-4.9) + .4, 2, 1.1, 'rgba(40,60,60,.25)'); blob([[6.6, y(-4.9) + .3], [7.2, y(-4.9) - 1.7], [8.5, y(-4.9) - 2.4], [9.8, y(-4.9) - 1.3], [10.1, y(-4.9) + .3]], '#93bf57'); fE(8, y(-4.9) - 1.2, .7, .5, '#b9dc80');
      for (const [x, z] of [[-10.6, -4.4], [-9, -5.3]]) { fE(x, y(z), 1, .85, '#e8b93a'); fE(x, y(z) - .1, .45, .4, '#b87a1c'); } }); }
  // 第一拨的声音传到碗里：一圈圈往外的细纹
  function ripple(R, r, a = 1) { const v = now - PLUCK; if (v < 0 || v > 1.7) return; for (let i = 0; i < 3; i++) { const p = (v - i * .2) / 1.05; if (p <= 0 || p >= 1) continue; g.strokeStyle = `rgba(255,246,222,${(a * .85 * (1 - p)).toFixed(3)})`; g.lineWidth = .34; g.beginPath(); g.ellipse(0, 0, R * p, R * r * p, 0, 0, TAU); g.stroke(); } }
  function cup(r, k) { bowl(r, {R: 3.3, H: 3.4, f: 1.8, out: ['#ffffff', '#eef0f0', '#b4bcc6'], lip: '#ffffff', inn: ['#cfd8e0', '#ffffff'], drop: .7, fill: R => { fE(0, 0, R, R * r, '#eef2ee'); g.strokeStyle = '#2f5a9a'; g.lineWidth = .5; g.beginPath(); g.ellipse(0, .1, R * .62, R * r * .62, 0, 0, TAU); g.stroke(); fE(0, .1, R * .3, R * r * .3, '#2f5a9a'); fE(-R * .3, -R * r * .4, R * .4, R * r * .16, 'rgba(255,255,255,.95)'); }}); }
  function tokkuri(r) { fE(2, 0, 5.4, 5 * r, 'rgba(40,14,6,.32)'); fP([[-4, 0], [-6, -6, -2.6, -11], [-1.6, -13, -2.6, -15.4], [2.6, -15.4], [1.6, -13, 2.6, -11], [6, -6, 4, 0], [0, 2.4 * r, -4, 0]], lg(-5, 0, 5, 0, '#f3f1ea', '#dcdcd4', '#8f98a0')); g.strokeStyle = '#3d68a0'; g.lineWidth = .6; g.beginPath(); g.ellipse(0, -9.6, 3.3, 3.3 * r * .6, 0, 0, Math.PI); g.stroke(); fE(0, -15.4, 2.6, 2.6 * r * .9, '#fafaf6'); fE(0, -15.4, 1.8, 1.8 * r * .9, '#7f8790'); }
  function tsuke(r, k) { fE(1.2, .3, 5.2, 5 * r, 'rgba(50,8,4,.32)'); oval(0, 4.7, r, '#1f2f49'); oval(-.7, 5, r, '#3c5a86'); oval(-.6, 4.3, r, '#2c4569'); for (const [x, z, c, d] of [[-1.7, .8, '#f0c93f', '#c99a20'], [.2, 1.2, '#f0c93f', '#c99a20'], [1.8, -.2, '#8e4a86', '#6a3164'], [.2, -1.2, '#a45a9a', '#6a3164'], [-1.9, -1.2, '#7fae4e', '#55803a']]) { fE(x, -z * r - .7, 1.35, 1, d); fE(x, -z * r - 1.15, 1.35, 1, c); } }
  // 一张朱漆膳。s 是大小；客人面前的那几张用同一套菜，缩一点
  function zen(X, Z, s, full) {
    const a = 34 * s, b = 23.5 * s, h = 19 * s, hi = s === 1;
    slab(X + 5 * s, Z - 1, a, b, 6 * s, 0, 'rgba(52,44,18,.42)');
    for (const [sx, sz] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) { const x = X + sx * (a - 7 * s), z = Z + sz * (b - 5 * s); if (z - CAM.z > 32) stand(x, 0, z, () => { fP([[-3 * s, 0], [-2 * s, -h * .5, -4 * s, -h], [4 * s, -h], [2 * s, -h * .5, 3 * s, 0]], lg(-4 * s, 0, 4 * s, 0, '#a42a1d', '#5e130f')); }); }
    block(X, Z, a, b, 6 * s, h - 1, h + 1.7 * s, '#7c1a13'); block(X, Z, a, b, 6 * s, h + 1.6 * s, h + 2.4 * s, '#9c2519');
    slab(X, Z, a + .1, b + .1, 6.2 * s, h + 2.5 * s, '#e2563a'); slab(X, Z, a - .7 * s, b - .7 * s, 5.7 * s, h + 2.5 * s, '#d9a54a'); slab(X, Z, a - 1.1 * s, b - 1.1 * s, 5.4 * s, h + 2.45 * s, '#8e2015');
    const f = h + .6 * s, y0 = SY(f, Z + b), y1 = SY(f, Math.max(CAM.z + 40, Z - b)); slab(X, Z - .4 * s, a - 1.9 * s, b - 1.7 * s, 5 * s, f, lg(0, y0, 0, y1, '#d4492f', '#bb3322', '#a62a1c'));
    if (hi) { const k = kZ(Z), q = g.createRadialGradient(SX(X - 24, Z), SY(f, Z + 6), 0, SX(X - 24, Z), SY(f, Z + 6), 17 * k); q.addColorStop(0, 'rgba(255,150,110,.42)'); q.addColorStop(1, 'rgba(255,150,110,0)'); g.fillStyle = q; g.fill(); }     // 漆面上映着窗光
    const put = (dx, dz, fn, m = 1) => at(X + dx * s, f, Z + dz * s, (r, k) => { g.scale(s * m, s * m); fn(r, k * s); });
    if (hi) sashimi(X - 11 * s, f, Z + 10.2 * s); else at(X - 11 * s, f, Z + 10 * s, r => { g.scale(s, s); fE(0, 0, 14, 8 * r, '#c6dce3'); fE(-1, -1, 11, 5 * r, '#eef4f2'); for (let i = 0; i < 8; i++) { const x = -9.4 + i * 2.3, y = 1 - r * 1.5, c = i < 4 ? ['#c5262c', '#e88f88'] : ['#f1b1a1', '#fff1ea']; fP([[x - 1.6, y], [x, y + .5, x + 1.5, y], [x + 2.6, y - 2, x + 2, y - 4], [x + .4, y - 4.6, x - .8, y - 4]], c[0]); fP([[x - .9, y - 1], [x + .4, y - 1.6, x + 1.2, y - 3.6]], c[1], 1, .3); } fE(7.5, 2.6 * r, 1.5, 1.1, '#93bf57'); });
    put(18.5, 10.8, nimono, .98); put(-2.2, -6.6, tsuke, .95); put(26.5, -5.5, cup, .95);
    put(-18.5, -11, rice, 1.02); put(16.5, -11.4, soup, 1.02);
    // 筷子搁在筷枕上
    if (hi) { const L = -16, z = -19.6, q = (x, y, zz) => [X + x * s, f + y, Z + zz * s]; quad([q(-9, .1, z - .7), q(17.6, .1, z - .9), q(17.6, .1, z + .1), q(-9, .1, z + .3)], 'rgba(60,8,4,.4)'); at(X - 9.5 * s, f, Z + z * s, r => { fE(0, 0, 1.4, 1.5, '#dfeaf0'); fE(0, -.4, 1.2, 1, '#fff'); }); for (const e of [0, 1.3]) { quad([q(-14, 1.6, z + .1 + e), q(17, .7, z - .6 + e), q(17, .7, z + .5 + e), q(-14, 1.6, z + .45 + e)], '#2a1613'); quad([q(8, 1, z - .38 + e), q(17, .72, z - .5 + e), q(17, .72, z + .5 + e), q(8, 1, z + .42 + e)], '#d9a54a'); } }
  }
  // 热气：两缕，从碗口升起来。每一缕是一条往上走的波：越高摆得越开，散得越宽，也越淡；粗细浓淡不匀，到顶就断开
  function steam(X, h, Z, t, seed, a = 1, s = 1, up = 0) {
    if (Z - CAM.z < 40) return; const k = kZ(Z) * s, x = SX(X, Z), y = SY(h, Z), n = s < .82 ? 8 : 20, top = 27 + 12 * up;
    for (let j = 0; j < 2; j++) for (let i = 0; i < n; i++) {
      const p = fract(t * .2 + (i + .5 * j) / n + seed * .37), T1 = t * 1.25 + seed * 2.1 + j * 2.6, A = .8 + 8 * p;
      const sx = (j ? 1.8 : -1.8) * (1 + 2.2 * p) + A * Math.sin(p * 6.4 - T1) + .5 * A * Math.sin(p * 3.3 - t * .7 + seed + j) - 6 * up * p * p, puff = .72 + .28 * Math.sin(p * 9 - T1 * 1.7 + j);
      glowAt([255, 248, 238], a * (1 + .4 * up) * 8.5 / n * Math.min(1, p * 6) * (1 - p) ** 1.1 * puff, x + sx * k, y - p * top * (1 + .12 * j) * k, (1.3 + 4.6 * p) * k, (2.2 + 3.6 * p) * k, 1.5);
    }
  }
  // 火钵：青花瓷的大钵，灰里埋着红炭，上面坐一把铁壶
  function hibachi(X, Z, t) {
    slab(X + 5, Z - 2, 22, 17, 15, 0, 'rgba(52,44,18,.4)');
    at(X, 0, Z, (r, k) => { bowl(r, {R: 18, H: 21, f: 12.5, out: ['#f4f6f6', '#dfe6ea', '#93a4b4'], lip: '#f7f8f6', inn: ['#8d8a86', '#c9c4ba'], drop: 3,
      deco: () => { fP([[-19, -5], [-12, -11, -6, -5.5], [-1, -14, 5, -6], [10, -11, 19, -5], [19, 14], [-19, 14]], '#3b6399'); fP([[-19, -3], [-10, -7, -4, -2], [3, -8, 9, -2], [14, -6, 19, -2], [19, 14], [-19, 14]], '#6c93bd'); g.strokeStyle = '#3b6399'; g.lineWidth = .8; for (const y of [-19, -17.4]) { g.beginPath(); g.ellipse(0, y, 18, 18 * r, 0, 0, Math.PI); g.stroke(); } blob([[7, -15], [10, -17], [13, -15.5], [11, -13.6]], '#3b6399'); fE(-9, -14.6, 2.6, 1, '#3b6399', -.2); },
      fill: R => { fE(0, 0, R, R * r, '#bdb8ae'); for (const [x, z] of [[-3, 1], [3, -2], [1, 4], [-6, -4], [7, 3]]) { fE(x, -z * r, 2.6, 1.7, '#3a2522'); fE(x, -z * r - .5, 2, 1.1, '#ff7a34'); } }});
      // 铁壶
      const y = -20; g.strokeStyle = '#2b2a2e'; g.lineWidth = 1.3; g.beginPath(); g.ellipse(0, y - 11, 8.4, 12, 0, Math.PI * 1.03, Math.PI * 1.97); g.stroke();
      fP([[8, y - 6], [13, y - 7, 14.5, y - 13]], '#333237', 1, 2.6); g.beginPath(); g.moveTo(-7, y - 11.5); g.bezierCurveTo(-13, y - 9, -12, y + 1, -6, y + 2); g.lineTo(6, y + 2); g.bezierCurveTo(12, y + 1, 13, y - 9, 7, y - 11.5); g.closePath(); g.fillStyle = lg(-11, 0, 11, 0, '#66636a', '#3a393f', '#212025'); g.fill();
      if (k > 3.5) for (let i = 0; i < 30; i++) fE(-9 + (i % 10) * 2 + (i > 9 && i < 20 ? 1 : 0), y - 7 + Math.floor(i / 10) * 1.9, .42, .36, 'rgba(255,255,255,.13)');
      fE(0, y - 11.5, 7, 7 * r * .8, '#4a484e'); fE(0, y - 12, 5.4, 5.4 * r * .8, '#36353a'); fE(0, y - 13.6, 1.5, 1.4, '#6b6870'); });
    lit(X, 20, Z, 24, [255, 122, 52], .16); steam(X + 14.5, 34, Z, t, 5, .8, .8);
  }
  // 圆漆盘上一壶温酒、两只杯子
  function sakeSet(X, Z) { slab(X + 2, Z - 1, 18, 17, 16.9, 0, 'rgba(52,44,18,.42)'); block(X, Z, 17.3, 16.3, 15.6, 0, 1.9, '#1b1215'); slab(X, Z, 17.3, 16.3, 16.2, 2, '#b98a3c'); slab(X, Z, 16.8, 15.8, 15.7, 1.9, '#2e1d1f'); slab(X, Z - .4, 15.6, 14.6, 14.5, 1.2, '#3c2326'); at(X - 4, 1.4, Z + 4, r => tokkuri(r)); at(X + 7, 1.4, Z + 2, cup); at(X + 2, 1.4, Z - 8, cup); }
  // 坐垫
  function zabuton(X, Z, c) { slab(X + 3, Z - 1, 29, 25, 7, 0, 'rgba(52,44,18,.38)'); block(X, Z, 27.8, 23.3, 7, 0, 4.6, fMix(c, '#1a1010', .28)); slab(X, Z, 27, 22.5, 7, 5, c); }

  // ======== 演的人和看的人 ========
  // A、B 左右相反，两把扇子往中间举，合成一处
  // 腰带垂在身后的那截：上头跟着腰转，下头晚半拍荡过去
  function tail(a, yaw, dk) {
    const q = yaw * Math.PI / 180, x = -13 * Math.sin(q), w = 9.5 * Math.max(.34, Math.abs(Math.cos(q))), s = clamp(dk * 34, -13, 13), y0 = -90, y1 = -52 - Math.abs(s) * .35, c = a ? ['#c4453f', '#94282a', '#f0d49a'] : ['#96527a', '#6b3250', '#f0d49a'];
    const L = (d, y) => { const p = (y - y0) / (y1 - y0); return [x + d * w * (1 + .06 * p) + s * p * p, y - d * s * .12 * p]; }, side = d => { const m = L(d, (y0 + y1) / 2), e = L(d, y1); return [m[0] - s * .08, m[1], ...e]; };
    const l = side(-1), r = side(1), p0 = L(-1, y0), p1 = L(1, y0);
    fP([p0, l, [l[2] + w, l[3] + 1.6 - s * .06, r[2], r[3]], [r[0], r[1], p1[0], p1[1]]], lg(0, y0, 0, y1, c[1], c[0]));
    for (const y of [y1 - 7, y1 - 4.4]) { const m = L(-.98, y), n = L(.98, y); fP([m, [(m[0] + n[0]) / 2, (m[1] + n[1]) / 2 + 1, n[0], n[1]]], c[2], 1, .9); }
  }
  function dancer(who, u, t) {
    const a = who === 'geikoA', [X, Z] = AT[a ? 'A' : 'B'], lag = LAG[who];
    gEll(X, Z, 30, 11, 'rgba(70,12,8,.36)');
    const v = u - lag, k = lift(v), dk = liftS(v) - k + 1.2 * (spinS(v) - spin(v, 0)), yaw = 180 * (1 - spin(u, lag));
    const body = t => person(who, {pose: 'dance', yaw, k, kLag: clamp(k + dk), fan: 1, face: 'calm', t, shadow: 0});
    const back = Math.cos(yaw * Math.PI / 180) < -.2;
    stand(X, 1.3, Z, () => {
      if (!back) tail(a, yaw, dk);
      // 还没动的时候一直背对着站：存成图
      if (u < 1.9) g.drawImage(bake('back' + who, 640, 960, () => { g.scale(4.5, 4.5); g.translate(71, 200); body(CUT[1] + 1.9); }), -71, -200, 640 / 4.5, 960 / 4.5); else body(t);
      if (back) tail(a, yaw, dk);
    }, a);
  }
  const morsel = c => () => { fP([[-3.4, -.6], [0, -2, 3.4, -.4], [3.6, 2.2], [0, 1.2, -3.2, 2]], c); fP([[-2.6, .4], [0, -.7, 2.8, .7]], 'rgba(255,240,230,.7)', 1, .45); };
  function guest(who, u, t) {
    const [X, Z] = AT[who], k = turn[who](u), right = who === 'g1', o = {indoor: 1, sit: 'seiza', t, shadow: 0, face: k > .5 ? 'wow' : 'smile', yaw: lerp(who === 'g2' ? 62 : 74, who === 'g2' ? 96 : right ? 142 : 102, k), headYaw: lerp(who === 'g2' ? 55 : 66, who === 'g2' ? 98 : 150, mv(k, 0, .8))};
    if (who === 'g0') Object.assign(o, {pose: 'eat', k: dt => bite(u + dt), from: [lerp(31, 9, mv(u, 1.2, 1.75)), lerp(-17, 2, mv(u, 1.2, 1.75))], food: u < 1.4 ? (u > .7 ? morsel('#cf2f33') : null) : u > 2.3 ? morsel('#f3b3a2') : null}, k < .5 ? {face: u > 1.3 && u < 2.3 ? 'eat' : 'smile'} : {});
    else if (right) Object.assign(o, {pose: 'sip', item: 'lacquer', k: .25 * (1 - k)}); else o.pose = 'seiza';
    zabuton(X, Z, '#7d2b2a'); stand(X, 5, Z, () => person(who, o), right);
  }

  shot(1, {
    cam: u => { const c = path(CUT[1] + u); return [c.x, c.y, c.z]; },
    vin: [0, DRIFT.y, DRIFT.z0],                                                                     // 落到膳前时已经在往上抬、往前走
    path, draw: (u, d, t) => draw(u + HEAD, t, path(t).hz),
    moments: d => [
      ...beats.map((b, i) => ['pluck_' + String(i + 1).padStart(2, '0'), '三味线，拨子落下', b - HEAD]).filter(m => m[2] < d),      // 这一镜走完以后的几拨，画面里看不见，不算
      ...Object.entries(LAG).flatMap(([who, s]) => { const q = who === 'geikoA' ? 'a' : 'b', at = i => FAN[i] - HEAD + s; return [['fan_up_' + q, '举扇', at(0), at(2), {who}], ['fan_down_' + q, '放扇', at(2), at(3), {who}]]; }),
    ],
    inside: (u, t, hz) => draw(u + HEAD, t, hz),                                                        // 从街上隔着窗看进来时用：inside(u, t, 视平线)
  });
  function draw(u, t, eye) {
      now = u; hz = eye; g.translate(0, hz - H / 2);
      room(t); byobu();
      const k = ['jikata', {pose: 'play', yaw: 0, k: pluck(u), kLag: clamp(pluckS(u)), ph: u > PLUCK ? (u - PLUCK) * 2.6 : 0, t}]; plane(AT.jikata[1], () => { g.translate(AT.jikata[0], -1.3); person(...k); });
      hibachi(187, 604, t);
      dancer('geikoA', u, t); dancer('geikoB', u, t);
      guest('g2', u, t); zen(-108, 496, .5);
      guest('g0', u, t); guest('g1', u, t);
      zen(-87, 411, .53); zen(81, 411, .53);
      steam(-78, 17, 405, t, 2, .6, .7); steam(90, 17, 405, t, 4, .6, .7);
      sakeSet(-52, 339);
      const up = mv(u, PLUCK, PLUCK + 1.1);
      const near = 1 - mv(u, 2.3, 3.1); zen(0, 238, 1); if (near > 0) { steam(16.5, 27, 227, t, 1, .9 * near, .85, up); steam(19, 27, 249, t, 3, .75 * near, .8, up); }
  }
})();
