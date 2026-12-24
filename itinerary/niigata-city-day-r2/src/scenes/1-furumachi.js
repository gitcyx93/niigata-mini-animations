// ======== 分镜 1：古町，午餐和艺伎 ========
// 一间剖开的座敷，正午。前半：近处一张朱漆膳占画面下半；后半：镜头往前推、往上抬，落在金屏风前。
// 尺寸都是厘米。HZ 是视平线在画面上的高度：镜头抬头低头，靠整幅画面上下平移（移轴），竖线始终是直的。
(() => {
  const MOVE = [2.3, 6.75];                                               // 唯一一次镜头运动的起止（进入本镜后的秒数）
  const BACK = 700, CEIL = 252, SCR = {z: 628, w: 49, h: 168, n: 6, fold: 15};
  // 站位：[X, Z]
  const AT = {g0: [-95, 456], g1: [94, 456], g2: [-131, 500], A: [-60, 520], B: [60, 520], jikata: [0, 596]};
  const go = u => smoother(ramp(u, ...MOVE));
  const HZ0 = u => lerp(660, 640, go(u)); let hz = 660;
  const LATE = 1.3;                                                       // 进镜以后先从屏风前退出来，这一镜自己的动作晚这么多秒开始
  const own = u => { const m = go(u); return [0, lerp(86, 150, m), 147 + 5 * (1 - (1 - ramp(u, 0, MOVE[1])) ** 2) + 115 * m]; };
  const path = t => { const u = t - CUT[1] - LATE; return t < PAINT.OUT[1] ? PAINT.cam(t, own(u), HZ0(u)) : t > DOOR.GO ? DOOR.cam(t, own(u), HZ0(u)) : {x: 0, y: own(u)[1], z: own(u)[2], hz: HZ0(u)}; };

  // ---- 时间：每个动作几成。起因是三味线的第一拨：碗里起涟漪，热气往上走，客人先后回头，镜头抬起来 ----
  const mv = (u, a, b) => smoother(ramp(u, a, b));
  const PLUCK = 2.05;                                                       // 第一拨
  const beats = [0, .62, 1.24, 1.7, 2.15, 2.75, 3.35, 3.8, 4.25, 4.7, 5.3, 5.9, 6.35, 6.8, 7.4].map(b => PLUCK + b);
  const pluck = u => { let k = 0; for (const b of beats) k = Math.max(k, u < b ? mv(u, b - .26, b - .1) * (1 - ramp(u, b - .06, b)) : 0); return 1 - k; };         // 拨子抬起，落下
  const bite = u => mv(u, .75, 1.35) * (1 - mv(u, 1.75, 2.2)) + .42 * mv(u, 2.35, 2.85);               // 第一口吃下去；第二块夹到一半，忘了
  const turn = {g0: u => mv(u, 2.75, 3.5), g1: u => mv(u, 3.55, 4.95), g2: u => mv(u, 4.2, 5.2)};      // 三个人先后回头
  const FAN = [5.65, 6.75, 7.7, 8.8];                                        // 开始举，举到，开始放，放下
  const spin = (u, s) => mv(u, 4.4 + s, 5.65 + s);
  const lift = u => .1 * mv(u, 3.7, 4.3) * (1 - mv(u, 4.4, 5.2)) + mv(u, FAN[0], FAN[1]) * (1 - .8 * mv(u, FAN[2], FAN[3]));      // 袖子先动一下，转身，再举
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
  // 金云：一条横长的云，圆头；上缘一道亮线，下面压着一点影子，叠起来才分得出前后
  function kumo(x, y, w, h, seed, a = 1, rim) {
    const n = Math.round(w / 16), body = (dy, e = 0) => { g.beginPath(); for (let i = 0; i <= n; i++) { const k = i / n, q = Math.sin(k * Math.PI) ** .5, r = 7 + 6 * rnd(seed, i), X = x + k * w, Y = y - h * .28 * q * rnd(seed, i + 9) + dy; g.moveTo(X + r * 1.55 + e, Y); g.ellipse(X, Y, r * 1.55 + e, h * .28 + h * .26 * q + e, 0, 0, TAU); } };
    g.save(); g.globalAlpha = a;
    if (rim) { body(1.3, .3); g.fillStyle = 'rgba(112,62,14,.3)'; g.fill(); body(0, .22); g.fillStyle = '#fbe9ac'; g.fill(); body(.42); } else body(0);
    g.fillStyle = lg(0, y - h * .7, 0, y + h * .6, '#f0cf78', '#d9ad4b'); g.fill();
    if (rim) { g.clip(); for (let i = 0; i < w * .5; i++) { const s = 5 + 5 * rnd(i, seed + 3); g.fillStyle = rnd(i, seed + 4) > .5 ? 'rgba(255,238,178,.16)' : 'rgba(150,92,24,.09)'; g.fillRect(x - 12 + rnd(i, seed + 1) * (w + 24), y - h + rnd(i, seed + 2) * h * 2, s, s); } }
    g.restore();
  }
  // 中间画的是苗场那座雪山，和第 0 镜是同一张，贴在 PAINT 说的位置
  function peak() {
    const im = bake('peak', 1440, 1100, () => { const x = CAM.x, n = KN; CAM.x = 0; KN = 0; g.translate(180, 0); mountains('naeba', 8.6, 1092, {t: 0, haze: 0}); CAM.x = x; KN = n; g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'destination-in'; g.fillStyle = lg(0, 0, 1440, 0, 'rgba(0,0,0,0)', '#000', '#000', '#000', '#000', '#000', 'rgba(0,0,0,0)'); g.fillRect(0, 0, 1440, 1100); g.fillStyle = lg(0, 560, 0, 960, '#000', 'rgba(0,0,0,0)'); g.fillRect(0, 0, 1440, 1100); g.globalCompositeOperation = 'source-over'; });
    const ink = bake('peakInk', 1440, 1100, () => { g.drawImage(im, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#5b3f2c'; g.fillRect(0, 0, 1440, 1100); });
    const q = 1 / PAINT.PX, x = PAINT.X(-180) + PW / 2, y = SCR.h - PAINT.Y(0);
    g.globalAlpha = .8; g.drawImage(ink, x, y - .2, 1440 * q, 1100 * q); g.globalAlpha = 1; g.drawImage(im, x, y, 1440 * q, 1100 * q);
  }
  // 山脚：两道雪坡，坡上几棵压雪的松和杉，从云缝里露出来
  function foot() {
    const hill = (y, h, s, c0, c1) => { g.beginPath(); g.moveTo(98, 118); const p = []; for (let i = 0; i <= 10; i++) p.push([98 + i * 10.4, y - h * (.5 + .5 * Math.sin(i * .9 + s)) - 1.5 * rnd(i, s)]); smooth(p); g.lineTo(202, 118); g.closePath(); g.fillStyle = lg(0, y - h, 0, y + 26, c0, c1); g.fill(); };
    const tree = (x, y, h, s, f) => { g.save(); g.translate(x, y); g.scale(.1, .1); f(0, 0, h * 10, s); g.restore(); };
    const q = g.getTransform(), side = lg(98, 0, 202, 0, 'rgba(0,0,0,0)', '#000', '#000', '#000', '#000', '#000', 'rgba(0,0,0,0)');
    const im = bake('foot' + q.a, 104 * q.a, 90 * q.a, () => { g.scale(q.a, q.a); g.translate(-98, -28);
      hill(58, 7, 1, '#e9edf6', '#a9b9da'); for (let i = 0; i < 13; i++) tree(102 + i * 7.6 + 3 * rnd(i, 5), 58 - 4 * rnd(i, 6), 9 + 5 * rnd(i, 7), i, cedarK);
      hill(76, 8, 3.2, '#f6f4ee', '#b7c6e0'); for (let i = 0; i < 7; i++) tree(106 + i * 14 + 5 * rnd(i, 8), 75 - 4 * rnd(i, 9), 13 + 5 * rnd(i, 10), i + 20, i % 3 ? cedarK : pineK);
      hill(97, 8, 5, '#fbf7ee', '#c3cfe4'); for (let i = 0; i < 5; i++) tree(110 + i * 19 + 6 * rnd(i, 11), 96, 15 + 5 * rnd(i, 12), i + 40, i % 2 ? pineK : cedarK);
      g.globalCompositeOperation = 'destination-in'; g.fillStyle = side; g.fillRect(98, 0, 104, 130); });
    g.drawImage(im, 98, 28, 104, 90);
  }
  // 山脚的云，左右两群：早上是雾，天亮透了就是画上的金云
  const KUMO = [[[92, 50, 36, 9, 31], [100, 66, 34, 10, 32], [84, 83, 58, 12, 33], [106, 103, 46, 13, 36], [74, 38, 34, 8, 37]], [[156, 41, 26, 8, 41], [146, 56, 44, 11, 42], [158, 72, 42, 10, 43], [148, 90, 46, 12, 44], [152, 108, 40, 12, 45], [184, 34, 34, 8, 46]]];
  const clouds = side => { for (const c of KUMO[side]) kumo(...c, 1, true); };
  const paintBase = () => {
    g.fillStyle = lg(0, 0, 0, SCR.h, '#d6a647', '#cd9a3d', '#b98331'); g.fillRect(0, 0, PW, SCR.h);
    for (let i = 0; i < 190; i++) { const x = rnd(i, 1) * PW, y = rnd(i, 2) * SCR.h, s = 7 + 6 * rnd(i, 3); g.fillStyle = rnd(i, 4) > .5 ? 'rgba(255,226,150,.07)' : 'rgba(92,54,10,.06)'; g.fillRect(x, y, s, s); }      // 金箔一张张贴的痕迹，不对齐
    kumo(150, 22, 130, 24, 3, .8); kumo(-10, 40, 74, 18, 5, .7); kumo(118, 104, 92, 17, 8, .62);
    { const q = g.createRadialGradient(PW / 2, 60, 10, PW / 2, 60, 150); q.addColorStop(0, 'rgba(255,232,160,.42)'); q.addColorStop(1, 'rgba(255,226,150,0)'); g.fillStyle = q; g.fillRect(0, 0, PW, SCR.h); }
    peak(); foot();
    // 水边的石头和青水
    blob([[196, 170], [200, 150], [222, 146], [240, 156], [262, 140], [290, 146], [300, 172]], '#4f6a62'); blob([[202, 170], [206, 153], [221, 149], [234, 158], [224, 172]], '#6d8a78'); blob([[250, 170], [256, 149], [276, 143], [287, 152], [276, 172]], '#7d9a84');
    fP([[96, 170], [120, 158, 160, 160], [186, 162, 204, 170]], '#3e7383'); for (let i = 0; i < 4; i++) fP([[118 + i * 6, 163 + i * 1.9], [140 + i * 8, 160 + i * 1.9, 172 + i * 5, 164 + i * 1.9]], 'rgba(236,226,190,.5)', 1, .6);
    // 老松：左下起根，拐两道弯，主枝横过整幅
    const bark = '#5a3c26', trunk = [[18, 176], [36, 138], [24, 104], [52, 72], [92, 62]], tw = [27, 21, 19, 15, 11];
    limb([[92, 62], [104, 70], [116, 68]], [9, 6, 2.5], bark); limb([[302, 44], [262, 58], [222, 68], [196, 80]], [10, 8.5, 6, 3], bark); limb([[52, 74], [66, 44], [86, 36], [92, 40]], [11, 7, 4.5, 2.5], bark); limb([[27, 108], [8, 92], [-8, 94]], [10, 7, 5], bark); limb([[212, 70], [214, 86], [222, 98]], [6, 4.5, 2.2], bark);
    const P = limb(trunk, tw, bark); limb(trunk, tw.map(v => v * .5), '#7b5636', -3.4); limb([[302, 42], [262, 56], [222, 66], [200, 76]], [4, 3.4, 2.4, 1], '#7b5636');
    for (let i = 0; i < 46; i++) { const q = P(rnd(i, 11) * .97), a = (rnd(i, 12) - .5) * q[2] * .72, r = 1.6 + 2 * rnd(i, 13); g.strokeStyle = rnd(i, 14) > .45 ? 'rgba(42,25,14,.55)' : 'rgba(170,190,150,.6)'; g.lineWidth = .75; g.beginPath(); g.ellipse(q[0] + a, q[1] + (rnd(i, 15) - .5) * 5, r, r * .75, .3, .3, 4.2); g.stroke(); }
    // 松针：两大团正好在两位艺伎身后，衬她们的浅色和服
    [[16, 88, 20, 10, 1], [62, 84, 27, 12, 2], [36, 56, 25, 12, 3], [84, 46, 25, 12, 4], [58, 27, 22, 10, 5],  [206, 56, 24, 12, 9], [246, 44, 24, 10, 10], [226, 86, 27, 12, 11], [196, 80, 15, 8, 12], [262, 70, 17, 8, 13]].forEach(([x, y, rx, ry, q]) => needles(x, y, rx * 1.22, ry * 1.3, q));
    kumo(-14, 124, 60, 15, 12, .92); kumo(222, 118, 86, 16, 15, .9); kumo(70, 136, 70, 13, 21, .75);
  };
  const painting = () => bake('byobu', PW * PS, SCR.h * PS, () => { g.scale(PS, PS); paintBase(); clouds(0); clouds(1); });
  // 镜头贴近时看的那一块，另外画得细一些：[左, 上, 宽, 高]，屏风上的厘米
  const HI = [100, 0, 100, 118], HS = 20, fine = (key, fn) => bake(key, HI[2] * HS, HI[3] * HS, () => { g.scale(HS, HS); g.translate(-HI[0], -HI[1]); fn(); });
  const hiBase = () => fine('hiBase', paintBase), hiCloud = i => fine('hiCloud' + i, () => clouds(i)), hiAll = () => fine('hiAll', () => { g.drawImage(hiBase(), HI[0], HI[1], HI[2], HI[3]); for (const i of [0, 1]) g.drawImage(hiCloud(i), HI[0], HI[1], HI[2], HI[3]); });
  // 雾：同一群云，缩得很小再放大，边就化开了
  const mist = i => bake('mist' + i, HI[2] * 5, HI[3] * 5, () => { g.imageSmoothingQuality = 'high'; const w = 26, h = 31, c = bake('mistS' + i, w, h, () => { g.imageSmoothingQuality = 'high'; g.drawImage(bake('mistM' + i, w * 8, h * 8, () => { g.imageSmoothingQuality = 'high'; g.drawImage(hiCloud(i), 0, 0, w * 8, h * 8); }), 0, 0, w, h); }); g.drawImage(c, 0, 0, HI[2] * 5, HI[3] * 5); g.globalCompositeOperation = 'source-in'; g.fillStyle = lg(0, 0, 0, HI[3] * 5, '#f6d6d2', '#c4bbe2'); g.fillRect(0, 0, HI[2] * 5, HI[3] * 5); });
  // 第 0 镜最后一秒多：雾从两边漫过来盖住酒店，天从太阳那边开始转金，最后就是这张画
  let veil = null;
  function gild(t, c) {
    const k = FOC / c.d, at = (im, dx = 0) => g.drawImage(im, W / 2 + (HI[0] - PW / 2 + dx - c.x) * k, c.hz - (SCR.h - HI[1] - c.y) * k, HI[2] * k, HI[3] * k);
    const r = mvS(t, ...PAINT.GOLD), a = mvS(t, PAINT.IN[0], PAINT.GOLD[1] - .25), fog = mvS(t, 3.45, 4.25), warm = mvS(t, PAINT.GOLD[0] + .1, PAINT.GOLD[1] + .05);
    if (r >= 1) return at(hiAll());
    if (fog > 0) { const y = c.hz - (PAINT.Y(640) - c.y) * k, q = g.createLinearGradient(0, y - 260, 0, y + 420); q.addColorStop(0, 'rgba(236,208,216,0)'); q.addColorStop(.5, `rgba(240,212,214,${.7 * fog})`); q.addColorStop(1, `rgba(222,208,228,${fog})`); g.fillStyle = q; g.fillRect(0, 0, W, H); }      // 雪地上起雾，把酒店和车慢慢收进去
    if (r > 0) {
      veil = veil || Object.assign(document.createElement('canvas'), {width: W, height: H}); const keep = g; g = veil.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W, H); at(hiBase());
      const f = lerp(-1500, 2300, r), q = g.createLinearGradient(W, 0, W - 898, 2009), L = 2200, p = x => clamp(x / L); g.globalCompositeOperation = 'destination-in'; for (let i = 0; i <= 8; i++) q.addColorStop(p(f + i / 8 * 1500), `rgba(0,0,0,${(1 - smoother(i / 8)).toFixed(3)})`); g.fillStyle = q; g.fillRect(0, 0, W, H); g = keep; g.drawImage(veil, 0, 0);
    }
    for (const i of [0, 1]) { const dx = (i ? 1 : -1) * 52 * (1 - a); g.globalAlpha = 1 - warm * warm; at(mist(i), dx); g.globalAlpha = 1; if (warm > 0) { g.globalAlpha = warm; at(hiCloud(i), dx); g.globalAlpha = 1; } }
  }
  function byobu() {
    const im = painting(), n = SCR.n, x0 = -PW / 2, D = SCR.z - CAM.z, close = D < 200, N = close ? 32 : 8, fold = PAINT.fold(D), F = SCR.fold * fold, fine = close && hiAll();
    // 地上的影子
    quad([[x0 - 4, 1.3, SCR.z - 26], [-x0 + 8, 1.3, SCR.z - 26], [-x0 + 14, 1.3, SCR.z + 12], [x0, 1.3, SCR.z + 12]], 'rgba(60,16,10,.32)');
    for (let i = 0; i < n; i++) {
      const za = SCR.z + (i % 2 ? F : 0), zb = SCR.z + (i % 2 ? 0 : F), xa = x0 + i * SCR.w;
      for (let j = 0; j < N; j++) { const f = j / N, X0 = xa + f * SCR.w, X1 = xa + (j + 1) / N * SCR.w, Z = lerp(za, zb, (j + .5) / N), k = kZ(Z), a = SX(X0, lerp(za, zb, f)), b = SX(X1, lerp(za, zb, (j + 1) / N)); if (b < 0 || a > W) continue;
        const px = X0 - x0, y = SY(SCR.h, Z); g.drawImage(im, px * PS, 0, SCR.w / N * PS, im.height, a, y, b - a + .7, SCR.h * k);
        if (fine && px >= HI[0] && px + SCR.w / N <= HI[0] + HI[2]) g.drawImage(fine, (px - HI[0]) * HS, 0, SCR.w / N * HS, HI[3] * HS, a, y, b - a + .7, HI[3] * k); }
      g.globalAlpha = fold;
      const c = i % 2 ? 'rgba(255,232,170,.13)' : 'rgba(70,34,6,.17)'; quad([[xa, 2, za], [xa, SCR.h + 2, za], [xa + SCR.w, SCR.h + 2, zb], [xa + SCR.w, 2, zb]], c);                      // 朝窗的一面亮，背窗的一面暗
      for (const [y0, y1] of [[0, 4], [SCR.h, SCR.h + 3.2]]) quad([[xa, y0, za], [xa, y1, za], [xa + SCR.w, y1, zb], [xa + SCR.w, y0, zb]], '#3a1712');
      quad([[xa - 1, 0, za], [xa - 1, SCR.h + 3, za], [xa + 1, SCR.h + 3, za], [xa + 1, 0, za]], '#3a1712');
      if (i === n - 1) quad([[xa + SCR.w - 1, 0, zb], [xa + SCR.w - 1, SCR.h + 3, zb], [xa + SCR.w + 1, SCR.h + 3, zb], [xa + SCR.w + 1, 0, zb]], '#3a1712'); g.globalAlpha = 1;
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
  const at = (X, h, Z, fn) => { const d = Z - CAM.z; if (d < 30) return; const k = FOC / d; g.save(); g.translate(SX(X, Z), SY(h, Z)); g.scale(k, k); fn((CAM.y - h) / d, k); g.restore(); };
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
  // 热气：从碗口一缕缕升起来，慢慢散开
  function steam(X, h, Z, t, seed, a = 1, s = 1, up = 0) {
    if (Z - CAM.z < 40) return; const k = kZ(Z) * s, x = SX(X, Z), y = SY(h, Z);
    const n = s < .82 ? 12 : 20; for (let i = 0; i < n; i++) { const p = fract(t * .23 + i / n + seed * .37), w = i % 2 ? 1 : -1, sx = Math.sin(p * 5.2 + seed + w * .8 + t * .35) * (1 + 3.4 * p) + w * 1.3; glowAt([255, 248, 238], a * (1 + .5 * up) * 6.3 / n * Math.sin(p * Math.PI) ** 1.3 * (1 - p * .4), x + (sx - up * 11 * p * p) * k, y - p * (25 + 16 * up) * k, (1.5 + 3.4 * p) * k, (3.6 + 4.6 * p) * k, 1.5); }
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
  function dancer(who, u, t) {
    const a = who === 'geikoA', [X, Z] = AT[a ? 'A' : 'B'], lag = a ? 0 : .07;
    gEll(X, Z, 30, 11, 'rgba(70,12,8,.36)');
    const body = (u, t) => person(who, {pose: 'dance', yaw: 180 * (1 - spin(u, lag)), k: dt => lift(u + dt - lag), fan: 1, face: 'calm', t, shadow: 0});
    // 前半段一直背对着站：存成图
    if (u < 3.5) stand(X, 1.3, Z, () => { const im = bake('back' + who, 640, 960, () => { g.scale(4.5, 4.5); g.translate(71, 200); body(0, CUT[1] + LATE + 3.5); }); g.drawImage(im, -71, -200, 640 / 4.5, 960 / 4.5); }, a);
    else stand(X, 1.3, Z, () => body(u, t), a);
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
    path, gild,
    draw(u0, d, t) {
      const u = u0 - LATE; now = u; hz = path(t).hz; g.translate(0, hz - H / 2);
      // 镜头停稳以后屋子不再动：画一次存成底图，每帧只补门外的雪
      if (u >= MOVE[1] && t < DOOR.GO) {
        const im = bake('still', W, H, () => { g.translate(0, hz - H / 2); room(t, false); byobu(); }); flat(() => g.drawImage(im, 0, 0)); next(t, {only: 'snow'});
      } else { room(t); byobu(); }
      const k = ['jikata', {pose: 'play', yaw: 0, k: pluck(u), ph: u > PLUCK ? (u - PLUCK) * 2.6 : 0, t}]; plane(AT.jikata[1], () => { g.translate(AT.jikata[0], -1.3); person(...k); });
      hibachi(187, 604, t);
      dancer('geikoA', u, t); dancer('geikoB', u, t);
      guest('g2', u, t); zen(-108, 496, .5);
      guest('g0', u, t); guest('g1', u, t);
      zen(-87, 411, .53); zen(81, 411, .53);
      steam(-78, 17, 405, t, 2, .6, .7); steam(90, 17, 405, t, 4, .6, .7);
      sakeSet(-52, 339);
      const up = mv(u, PLUCK, PLUCK + 1.1);
      const near = 1 - mv(u, 3.1, 3.9); zen(0, 238, 1); if (near > 0) { steam(16.5, 27, 227, t, 1, .9 * near, .85, up); steam(19, 27, 249, t, 3, .75 * near, .8, up); }
    },
  });
})();
