// ======== 分镜 4：万代，日落 ========
// 站在万代一侧的河岸，从上游往西看万代桥：桥从右边近处伸向左边远处，太阳落在第二个拱的上方，倒影在拱洞的水里。
// 桥照实物画（来源见交付）：六个扁拱，花岗石贴面；石栏杆，石柱之间嵌黑色铁栅；黑色铁灯柱，顶上一盏带尖顶的方灯；每个桥墩侧面挂一盏铁灯。
// 为了让人看得清，桥比实物矮、短，窄了很多。
(() => {
  // ---- 桥的坐标：s 沿桥往远处（每走 1，深 1、往左 .8），off 往桥的另一侧，Y 桥面为 0 ----
  const X0 = 150, WY = -420, PIER = [-630, -210, 210, 630, 1050, 1470, 1890, 2310], DECKW = 420, VAULT = 130;   // VAULT：拱洞看进去的深度，画浅一点，洞才透光
  const P = (s, off, Y) => [X0 - .8 * s + .78 * off, Y, 520 + s + .62 * off];
  let mir = false;                                                     // 正在画倒影：高度按水面翻过去
  const yy = Y => mir ? 2 * WY - Y : Y;
  const S = (s, off, Y) => { const [X, , Z] = P(s, off, Y), z = Math.max(Z, CAM.z + 40); return [SX(X, z), SY(yy(Y), z)]; };
  const line = pts => pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y));
  const poly = (pts, c) => { g.fillStyle = c; g.beginPath(); line(pts); g.closePath(); g.fill(); };
  const strip = (s0, s1, off, Y0, Y1, c) => poly([S(s0, off, Y0), S(s1, off, Y0), S(s1, off, Y1), S(s0, off, Y1)], c);
  const sMin = () => Math.max(-630, CAM.z + 60 - 520);
  // 天色变暗的进度
  const dusk = (u, d) => ease(clamp(u / d));
  const lampOn = (u, i) => { const p = (u - (i > 1 ? 1.85 - (i - 2) * .3 : 3.05 + (1 - i) * .3)) / .2; return p <= 0 ? 0 : p < .45 ? p * 1.6 : clamp(.5 + (p - .45) * .9); };   // i：从近到远第几盏；最远的先亮
  const RGB = (a, b, k) => [0, 1, 2].map(i => Math.round(lerp(a[i], b[i], k)));
  const css = (c, a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;

  // ---- 天和水：和 world.js 的 sky、wdWater 渲出来比过，留了这一版。云少、颜色更橙，太阳和光路更突出 ----
  const SKY = [[0, [44, 34, 86], [20, 22, 56]], [.17, [72, 44, 104], [34, 30, 74]], [.45, [172, 72, 112], [96, 48, 104]], [.68, [240, 118, 74], [190, 78, 88]], [.86, [255, 176, 92], [240, 128, 78]], [1, [255, 206, 128], [250, 160, 92]]];
  const skyAt = (v, q) => { let i = 0; while (i < SKY.length - 2 && v > SKY[i + 1][0]) i++; const a = SKY[i], b = SKY[i + 1], f = clamp((v - a[0]) / (b[0] - a[0])); return RGB(RGB(a[1], a[2], q), RGB(b[1], b[2], q), f); };
  function dayEnd(q, sun, t) {
    const l = g.createLinearGradient(0, 0, 0, 960); for (let i = 0; i <= 12; i++) l.addColorStop(i / 12, css(skyAt(i / 12, q))); g.fillStyle = l; g.fillRect(0, 0, W, 962);
    glowAt([255, 190, 110], .75 - .2 * q, sun[0], sun[1], 540, 390, 1.6); 
    for (let i = 0; i < 9; i++) { const y = 330 + i * 46 + 20 * rnd(i, 3), x = rnd(i, 1) * 1300 - 150 - t * 2, w = 260 + 330 * rnd(i, 2), th = 5 + 9 * rnd(i, 4), c = RGB([255, 170, 120], [214, 96, 104], clamp(1 - (y - 300) / 420));
      g.fillStyle = css(RGB(c, [120, 54, 100], q * .6), .5); g.beginPath(); g.moveTo(x - w, y); g.quadraticCurveTo(x - w * .3, y - th * 1.6, x + w * .1, y - th); g.quadraticCurveTo(x + w * .5, y - th * 1.3, x + w, y); g.quadraticCurveTo(x, y + th * .9, x - w, y); g.fill(); }
    glowAt([255, 214, 130], 1, sun[0], sun[1], 230, 230, 1.5); fC(sun[0], sun[1], sun[2], css(RGB([255, 246, 206], [255, 222, 150], q)));
  }
  function ridge(q) {                                                  // 平原尽头的一线雪山，很淡：受光的雪面和背光面
    const haze = skyAt(.9, q), far = RGB(haze, [122, 66, 118], .5), snow = RGB(haze, [255, 226, 204], .55 - .2 * q), pk = [[-70, 40], [30, 104], [96, 70], [170, 128], [236, 84], [330, 96], [420, 58], [560, 80], [700, 52], [860, 74], [1010, 48], [1160, 60]];
    poly([[-90, 962], ...pk.map(([x, h]) => [x, 868 - h]), [1180, 962]], css(far));
    pk.forEach(([x, h], i) => { if (i % 2 || h > 90) poly([[x, 868 - h], [x + 34, 868 - h * .5], [x + 14, 868 - h * .56], [x + 2, 868 - h * .3], [x - 16, 868 - h * .5], [x - 40, 868 - h * .36]], css(snow, .9)); });
  }
  // 静的水面：细的横向光带，不起伏。o.sun = [屏幕 x, 屏幕 y, 半径]：太阳在天上的位置，光路画在它正下方
  function water(y0, y1, h, t, o = {}) {
    const q = clamp((h - 16.3) / .7), l = g.createLinearGradient(0, y0, 0, y1);
    [[0, .97], [.12, .8], [.35, .55], [.7, .28], [1, .1]].forEach(([p, v]) => l.addColorStop(p, css(RGB(skyAt(v, q), [40, 26, 66], .16 + .3 * p)))); g.fillStyle = l; g.fillRect(0, y0, W, y1 - y0);
    for (let i = 0; i < 48; i++) { const v = Math.pow(rnd(i, 31), 1.5), y = y0 + 6 + v * (y1 - y0), w = 30 + 240 * v * rnd(i, 32) + 40, x = rnd(i, 33) * (W + 300) - 150 + Math.sin(t * .5 + i) * 6; fE(x, y, w, 1 + 2.2 * v, css(i % 2 ? skyAt(.8, q) : [54, 30, 78], .13 + .1 * Math.sin(t * .9 + i * 2.1))); }
  }
  function sunPath(y0, y1, sun, t, q, over) {                               // 光路：一截一截的横光带，离倒影越远越窄越淡
    const my = 1920 - sun[1]; if (over) { g.globalCompositeOperation = 'lighter'; glowAt([255, 150, 70], .62, sun[0], my, 190, 330, 1.5); g.globalCompositeOperation = 'source-over'; }
    for (let i = 0; i < 64; i++) { const y = y0 + 4 + (i + .5) / 64 * (y1 - y0), e = Math.exp(-Math.pow((y - my) / 190, 2)), w = (16 + 62 * e + 22 * (y - y0) / (y1 - y0)) * (.6 + .55 * rnd(i, 51) + .16 * Math.sin(t * 1.3 + i * 1.9)), a = (.22 + .7 * e) * (.72 + .28 * Math.sin(t * 1.1 + i * 2.7));
      // 波纹从远处往近处走，走到哪里，那里的光带就从中间断开，过去了又合上
      const v = (y - y0) / (y1 - y0), x = sun[0] + (rnd(i, 52) - .5) * 26 + Math.sin(t * 1.7 - i * .42) * (2 + 9 * v), th = 2.2 + 3.2 * v + 1.6 * e, gap = smoother((Math.sin(t * 2.3 - i * .55 + 2.4 * rnd(i, 53)) - .1) / .9), at = (rnd(i, 54) - .5) * .8 * w;
      g.fillStyle = css(RGB([255, 156, 84], [255, 236, 176], e), a); g.beginPath();
      if (gap < .02) g.ellipse(x, y, w, th, 0, 0, TAU); else { const h = .3 * w * gap, L = x - w - h * .25, R = x + w + h * .25, m = x + at, n = 1 - gap; for (const [p, q] of [[L, lerp(m - h, R, n * n)], [lerp(m + h, L, n * n), R]]) { g.moveTo(q, y); g.ellipse((p + q) / 2, y, Math.max(1, (q - p) / 2), th, 0, 0, TAU); } }
      g.fill(); }
  }

  // ---- 对岸的城市 ----
  const CITY = Array.from({length: 46}, (_, i) => ({x: -2650 + i * 118 + 50 * rnd(i, 61), w: 74 + 90 * rnd(i, 62), h: 60 + 190 * Math.pow(rnd(i, 63), 1.7) * (.45 + .55 * Math.abs(Math.sin(i * .5))), s: i}));
  function city(u, q) {
    const Z = 4200, k = kZ(Z);
    for (const L of [0, 1]) for (const b of CITY) { if (b.s % 2 !== L) continue;
      const x = SX(b.x, Z), w = b.w * k * 2.6, h = b.h * (L ? .8 : 1.15) * 1.25; if (x > W + 50 || x + w < -50) continue;
      const near = clamp(1 - Math.abs(x + w / 2 - 385) / 170), hh = h * (1 - .75 * near);        // 太阳前面让开一个缺口
      fR(x, 958 - hh, w, hh + 4, css(L ? RGB([96, 52, 98], [54, 34, 82], q) : RGB([150, 76, 104], [88, 48, 98], q)));
      if (rnd(b.s, 64) > .5) fR(x + w * .3, 958 - hh - 12, w * .25, 13, css(L ? RGB([96, 52, 98], [54, 34, 82], q) : RGB([150, 76, 104], [88, 48, 98], q)));
      for (let r = 0; r < Math.floor(hh / 17); r++) for (let c = 0; c < 4; c++) { const n = rnd(b.s * 7 + r, c + 70); if (n > .42) continue; const on = clamp((u - n * 5) / .12); if (on) fR(x + w * (.14 + c * .21), 958 - hh + 7 + r * 17, w * .1, 6, css([255, 214, 140], .85 * on)); } }
    fR(0, 950, W, 12, css(RGB([80, 44, 86], [46, 30, 74], q)));
  }

  // ---- 桥 ----
  const arch = (a, b, off) => { const m = (a + b) / 2, r = (b - a) / 2 - 30, pts = [[m - r, WY]]; for (let i = 0; i <= 22; i++) { const n = Math.PI * (1 - i / 22); pts.push([m + r * Math.cos(n), WY + 78 + 224 * Math.pow(Math.sin(n), .74)]); } pts.push([m + r, WY]); return pts.map(([s, Y]) => S(s, off, Y)); };
  const spans = () => { const r = []; for (let i = 1; i < PIER.length - 1; i++) r.push([PIER[i], PIER[i + 1], i]); return r; };      // 六个拱
  function bridgeBody(q) {
    const lo = sMin(), hi = 2420, stone = RGB([92, 56, 92], [54, 38, 80], q), dark = RGB([66, 38, 76], [38, 28, 64], q), rim = RGB([255, 176, 112], [214, 118, 106], q);
    // 拱的内壁：近侧的洞减去远侧的洞
    for (const [a, b] of spans()) { const n = arch(a, b, 0), f = arch(a, b, VAULT); g.save(); g.beginPath(); line(n); g.closePath(); g.clip();
      const top = n[12][1], bot = n[0][1], l = g.createLinearGradient(0, top, 0, bot); l.addColorStop(0, css(dark)); l.addColorStop(1, css(RGB(dark, [226, 112, 76], mir ? .12 : .5 - .25 * q))); g.fillStyle = l;
      g.beginPath(); g.rect(-900, -900, W + 1800, H + 3000); g.moveTo(...f[0]); for (const p of f) g.lineTo(...p); g.lineTo(...n[n.length - 1]); g.lineTo(...n[0]); g.closePath(); g.fill('evenodd'); g.restore(); }
    // 正面，挖掉六个洞
    const l = g.createLinearGradient(1080, 0, 0, 0); l.addColorStop(0, css(RGB(stone, [30, 22, 54], .25))); l.addColorStop(.6, css(stone)); l.addColorStop(1, css(RGB(stone, [196, 96, 92], .35)));
    g.fillStyle = l; g.beginPath(); line([S(lo, 0, 0), S(hi, 0, 0), S(hi, 0, WY), S(lo, 0, WY)]); g.closePath(); for (const [a, b] of spans()) { line(arch(a, b, 0)); g.closePath(); } g.fill('evenodd');
    if (!mir) {
      // 石块：错落的几道缝和深浅不同的石头，不画满
      for (const [a, b, i] of [[-630, -210, 0], ...spans()]) { if (i > 3) break; const m = (a + b) / 2, r = (b - a) / 2 - 34;
        for (let row = 0; row < 11; row++) for (let c = 0; c < 9; c++) { const n = rnd(row * 13 + c, i + 80); if (n > .62) continue; const s0 = a + (c + (row % 2) * .5) * 46, Y1 = -26 - row * 34, e = (s0 + 21 - m) / r; if (s0 < lo || s0 + 42 > b) continue;
          if (i && Math.abs(e) < 1.12 && Y1 - 32 < WY + 78 + 256 * Math.pow(Math.max(0, 1 - e * e), .4)) continue;
          strip(s0, s0 + 42, 0, Y1 - 30, Y1, css(n < .2 ? [214, 132, 128] : [24, 16, 48], .05 + .06 * n)); }
        if (i) { const p = arch(a, b, 0).slice(1, -1), k = kZ(520 + m); g.strokeStyle = css(RGB(stone, [226, 142, 124], .36)); g.lineWidth = 17 * k; g.lineJoin = 'round'; g.save(); g.beginPath(); g.rect(-900, -900, 2900, 3900); line(arch(a, b, 0)); g.closePath(); g.clip('evenodd'); g.beginPath(); line(p); g.stroke();
          g.strokeStyle = css(rim, .75); g.lineWidth = 2.4 * k + 1; g.beginPath(); line(p); g.stroke(); g.restore(); } }
      // 桥墩：略微凸出来，脚下一圈水线
      for (const s of PIER) if (s >= lo) { strip(s - 20, s + 20, -10, WY, -20, css(RGB(stone, [20, 14, 44], .18))); strip(s + 14, s + 20, -10, WY, -20, css(rim, .4)); strip(s - 34, s + 34, -16, WY, WY + 34, css(dark)); }
    }
    if (mir) return strip(lo, hi, 0, -2, 72, css(stone));                   // 倒影里栏杆只留一条
    strip(lo, hi, -14, -20, 4, css(RGB(stone, [222, 142, 124], .3)));       // 挑出来的檐线
    strip(lo, hi, -14, -26, -20, css([26, 18, 50], .55));
  }
  const snowOn = fn => wdTinted([255, 172, 188], .85, fn);               // 落日里的雪
  function rail(off, q, bars) {
    const lo = sMin(), hi = 2420, stone = RGB([112, 68, 100], [66, 46, 90], q), rim = RGB([255, 196, 142], [220, 134, 120], q);
    strip(lo, hi, off, 0, 13, css(stone));
    for (let s = -616; s < hi; s += 84) { if (s < lo) continue; if (bars && s < 900) for (let i = 1; i < 6; i++) strip(s + 24 + i * 10 - 1.6, s + 24 + i * 10 + 1.6, off, 12, 58, css([32, 22, 48])); strip(s, s + 24, off, 0, 60, css(stone)); if (bars) strip(s + 19, s + 24, off, 12, 58, css(rim, .45)); }
    strip(lo, hi, off, 57, 71, css(RGB(stone, [226, 146, 128], .22)));
    if (bars) for (let n = 0, a = -616; a < hi; n++) { const b = a + 150 + 90 * rnd(n, 15), s0 = Math.max(a, lo); if (b > lo + 20) { const A = S(s0, off, 70), Bq = S(b, off, 70), L = b - s0, k = kZ(P((s0 + b) / 2, off, 0)[2]); if (A[0] > -60 && Bq[0] < W + 60) snowOn(() => { g.save(); g.transform((Bq[0] - A[0]) / L, (Bq[1] - A[1]) / L, 0, k, A[0], A[1]); wdPlant('rail' + n % 6 + '|' + Math.round(L), 0, 0, [-6, -14, L + 12, 22], () => snowK(1, L - 1, 0, 6.5, n % 6)); g.restore(); }); } a = b + 4 + 10 * rnd(n, 16); }       // 栏杆顶上一段一段的雪
  }
  // 灯柱：黑铁，下粗上细，中间一道箍，顶上一盏尖顶方灯
  function post(s, off, on) {
    const [X, , Z] = P(s, off, 0); if (Z - CAM.z < 90) return; const c = '#241a34';
    stand(X, 0, Z, () => { fP([[-9, 0], [-7, -90], [7, -90], [9, 0]], c); fR(-9, -98, 18, 9, c); fP([[-5, -96], [-3.6, -316], [3.6, -316], [5, -96]], c); fR(-8, -322, 16, 7, c);
      fP([[-8, -322], [-11, -366], [11, -366], [8, -322]], fMix('#6a4a60', '#ffd58a', on)); if (on) fP([[-3.5, -325], [-5, -362], [5, -362], [3.5, -325]], css([255, 246, 212], on)); fR(-1, -366, 2, 44, c); fP([[-14, -365], [0, -392], [14, -365]], c); fR(-1.2, -408, 2.4, 20, c); });
    lit(X, 344, Z, 92, [255, 166, 84], .55 * on, 2);
  }
  // 桥墩侧面的铁灯
  function sideLamp(s, on) {
    const [X, , Z] = P(s, -20, 0); if (Z - CAM.z < 90) return; const c = '#241a34';
    stand(X, 0, Z, () => { fP([[-13, 104], [0, 66], [13, 104]], c); fR(-1.5, 54, 3, 16, c); fP([[-10, 104], [-8, 158], [8, 158], [10, 104]], fMix('#6a4a60', '#ffcf80', on)); fR(-1, 104, 2, 54, c); fP([[-10, 156], [0, 174], [10, 156]], c); });
    lit(X, -132, Z, 110, [255, 150, 70], .62 * on, 1.9);
  }
  function lampRefl(s, on, t) {                                        // 桥侧灯在水里：竖着的一串短光带
    if (!on) return; const [X, , Z] = P(s, -20, 0); if (Z - CAM.z < 90) return; const x = SX(X, Z), k = kZ(Z), y = SY(2 * WY + 132, Z), top = SY(WY, Z);
    for (let i = 0; i < 20; i++) { const yy0 = top + 6 + i * 21 * k, e = Math.exp(-Math.pow((yy0 - y) / (150 * k), 2)); fE(x + (rnd(i, s) - .5) * 8 * k, yy0, (6 + 13 * e) * k * (.8 + .3 * Math.sin(t * 1.4 + i * 2)), 2.6 * k + .6, css([255, 184, 98], on * (.12 + .66 * e))); }
  }
  // 公交车：在栏杆后面往远处开，车窗亮着
  function bus(u, q) {
    const s = 760 + 420 * u, off = 230, c = css(RGB([70, 42, 82], [40, 30, 66], q)), L = 330, a = s, b = s + L; if (a > 2300) return;
    strip(a, b, off, 24, 262, c); const e = [S(a, off, 24), S(a, off + 100, 24), S(a, off + 100, 262), S(a, off, 262)]; poly(e, css(RGB([48, 30, 66], [32, 24, 56], q)));
    for (let i = 0; i < 6; i++) strip(a + 14 + i * 52, a + 58 + i * 52, off, 138, 222, css([255, 218, 146], .92)); strip(a, b, off, 108, 118, css([196, 96, 90], .8));
    poly([S(a, off + 12, 150), S(a, off + 88, 150), S(a, off + 88, 226), S(a, off + 12, 226)], css([255, 206, 132], .8)); for (const o of [12, 88]) { const [x, y] = S(a, off + o, 78); g.globalCompositeOperation = 'lighter'; glowAt([255, 70, 50], .9, x, y, 26, 26, 1.4); g.globalCompositeOperation = 'source-over'; }
  }

  // ---- 三位客人：走过来，先后放慢，一边慢慢往前挪一边侧过身趴到栏杆上看、拍一张，再先后接着走。没有谁停死，也不排队 ----
  const HEAD = .6, TOUCH = 2.3, LEAVE = 2.95, STOP = 1.45, SLOW = 26;                                           // 从 HEAD 算起：镜头到河边时人已经走上桥了；SLOW：看太阳时每秒还往前挪多少厘米
  const WHO = [['g0', 118, 0], ['g1', 46, .16], ['g2', -18, .34]];
  const DUSK = '#2c1240';
  // 逆着落日的人：先画到小画布上，朝太阳（画面左边）的一侧染上橙光，往右淡掉；再沿朝太阳的轮廓加一道亮边。a 是光的强弱
  const LW = 224, LH = 332, small = () => { const c = document.createElement('canvas'); c.width = LW; c.height = LH; return c.getContext('2d'); }, LA = small(), LB = small();
  function sunlit(X, Z, a, fn, top) {
    if (Z - CAM.z < 40) return; const k = kZ(Z), x0 = Math.round(SX(X, Z) - LW * .55), y0 = Math.round(SY(0, Z) - LH + 24), main = g, ox = SX(X, Z) - x0, oy = SY(0, Z) - y0;
    if (x0 > W || x0 < -LW) return;
    for (const x of [LA, LB]) { x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, LW, LH); }
    g = LA; g.save(); g.translate(ox, oy); g.scale(-k, k); fn(); g.restore(); g = main;
    LB.drawImage(LA.canvas, 0, 0); LB.globalCompositeOperation = 'destination-out'; LB.drawImage(LA.canvas, 1.5 * k, .5 * k); LB.globalCompositeOperation = 'source-in'; LB.fillStyle = '#ffd08a'; LB.fillRect(0, 0, LW, LH);
    const l = LA.createLinearGradient(ox - 34 * k, 0, ox + 14 * k, 0); l.addColorStop(0, `rgba(255,172,92,${.56 * a})`); l.addColorStop(.5, `rgba(255,146,76,${.3 * a})`); l.addColorStop(1, 'rgba(255,120,70,0)');
    LA.globalCompositeOperation = 'source-atop'; LA.fillStyle = l; LA.fillRect(0, 0, LW, LH); LA.globalAlpha = Math.min(1, a); LA.drawImage(LB.canvas, 0, 0);
    g.drawImage(LA.canvas, x0, y0); if (top) stand(X, 0, Z, top, true);
  }
  function guests(u) {
    for (const [who, s0, lag] of WHO) {
      const v = u - lag, a = Math.min(1, v / STOP), b = Math.max(0, v - LEAVE), go = 124 * (b < .6 ? b * b / 1.2 : b - .3), went = 165 * (1 - Math.pow(1 - a, 1.7)) - 165 + SLOW * (v - 2) + go;
      const pace = x => 193 * Math.pow(1 - Math.min(1, x / STOP), .7) + SLOW + 124 * clamp((x - LEAVE) / .6);      // 走多快，厘米每秒
      const down = smoother((v - 1.1) / .9) * (1 - smoother((v - 2.35) / .95)), [X, , Z] = P(s0 + went, 34, 0), pic = who === 'g1', late = pace(v - .22), t = u + 27.1;
      const swing = .1 * Math.sin(went / 70 * Math.PI - .7) * clamp(late / 120) + .05 * Math.sin(t * 2.1 + lag * 9) + clamp((late - pace(v)) / 500, -.2, .2);      // 袋子：跟着步子摆，人慢下来时往前荡一下
      const o = {pose: pic ? 'photo' : 'stand', ph: went / 70 * Math.PI, go: clamp(pace(v) / 110), yaw: lerp(90, pic ? 62 : 50, down), headYaw: lerp(90, 78, down), headPitch: 3 * down, lean: pic ? down * .45 : down, rail: 80, face: down > .5 ? 'smile' : 'calm', t, tone: [DUSK, .28], shadow: 0};
      if (pic) { o.k = down; o.aim = 0; if (down < .02) o.item = ''; } else { o.item = ''; o.hold = () => bag(0, 0, swing); }
      sunlit(X, Z, .9 - .42 * clamp(u / 5), () => { person(who, o); if (pic) scarf(personHand(who, o, 'head'), t, clamp(late / 170)); if (pic) { const h = personHand(who, {...o, k: 0, lean: 0}, 'r'); bag(lerp(h[0], -16, down), lerp(h[1], -44, down), swing * (1 - down)); } },
        pic && down > .3 ? () => { const [x, y] = personHand(who, o, 'item'); g.globalAlpha = clamp((down - .3) / .3); g.fillStyle = '#2b2140'; g.beginPath(); g.roundRect(x - 1.4, y - 7.4, 2.8, 11.5, 1); g.fill(); g.globalAlpha = 1; } : null);     // 手机不染色，免得和手混成一块   // g1 要腾出手拍照，袋子放到脚边
    }
  }
  // 围巾后面那一截：河风托着，走得快时飘平，慢下来就垂下去；越往尾梢摆得越大、越晚
  function scarf([hx, hy], t, fast) {
    const up = [], dn = []; let x = hx - 8, y = hy + 17;
    for (let i = 0; i <= 7; i++) { const e = i / 7, a = lerp(.95, .28, fast) + (.12 + .5 * e) * Math.sin(t * 5.2 - i * .85) * .7 + .16 * Math.sin(t * 1.9 - i * .3), w = lerp(3.4, 4.6, e); up.push([x - Math.sin(a) * w, y - Math.cos(a) * w]); dn.push([x + Math.sin(a) * w, y + Math.cos(a) * w]); x -= Math.cos(a) * 5.6; y += Math.sin(a) * 5.6; }
    g.beginPath(); g.moveTo(...up[0]); smooth(up); smooth(dn.reverse()); g.closePath(); g.fillStyle = fMix('#12767a', DUSK, .28); g.fill();
  }
  function bag(x, y, a = 0) { g.save(); g.translate(x, y); g.rotate(a); g.strokeStyle = '#a98a98'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-6, 11); g.quadraticCurveTo(0, -6, 6, 11); g.stroke(); fP([[-12, 11], [12, 11], [13, 43], [-13, 43]], '#c3a9b8'); fP([[-12.3, 20], [12.3, 20], [12.7, 30], [-12.7, 30]], '#4f8a8c'); g.restore(); }
  // 路人很小、又大半被栏杆挡住：打开页面时把走路的 12 格画好，用的时候贴图
  const PASS = [[1010, 24, 3], [1240, -20, 8], [1330, -20, 5]], WALK = PASS.map(([, , seed]) => Array.from({length: 12}, (_, i) => {
    const c = document.createElement('canvas'), main = g; c.width = 100; c.height = 200; g = c.getContext('2d'); g.translate(50, 190); person('extra', {pose: 'walk', view: 's', ph: i / 12 * TAU, seed, tone: [DUSK, .6], shadow: 0}); g = main; return c; }));
  function extras(u) { PASS.forEach(([s0, v], n) => { const [X, , Z] = P(s0 + v * u, 40, 0); stand(X, 0, Z, () => g.drawImage(WALK[n][Math.floor(Math.abs(v * u) / 140 * 12) % 12], -50, -190), v > 0); }); }

  // ---- 近处：万代的街。右边一栋百货店的转角，下面是积雪的河岸 ----
  const SHOPX = 114, SHOPZ = 130, GY = 424;                            // 平面里的地面 y（往下为正）
  function bank(q) {
    const c = RGB([168, 116, 156], [92, 78, 136], q), iron = '#2a2040';
    plane(SHOPZ, (x0, x1) => {
      g.fillStyle = vg(GY - 24, GY + 80, css(c), css(RGB(c, [38, 28, 78], .72))); g.fillRect(x0 - 5, GY - 14, x1 - x0 + 10, 30);
      snowOn(() => { for (let i = 0; i < 6; i++) { const x = -820 + i * 300; if (x < x1 && x + 380 > x0) wdPlant('bank' + i, x, GY - 4, [-10, -34, 400, 48], () => snowK(0, 380, 0, 20, i + 3)); } });
      { const l = g.createLinearGradient(0, GY - 14, 0, GY + 14); l.addColorStop(0, css(RGB(c, [255, 206, 220], .22), 0)); l.addColorStop(1, css(RGB(c, [255, 206, 220], .22))); g.fillStyle = l; g.fillRect(x0 - 5, GY - 14, x1 - x0 + 10, 28.2); const m = g.createLinearGradient(0, GY + 14, 0, GY + 100); m.addColorStop(0, css(RGB(c, [255, 206, 220], .22))); m.addColorStop(1, css(RGB(c, [38, 28, 78], .62))); g.fillStyle = m; g.fillRect(x0 - 5, GY + 14, x1 - x0 + 10, 1300); }      // 雪边往近处化成整片雪地，不留一道檐
      for (let x = Math.floor(x0 / 92) * 92 + 30; x < x1 + 92; x += 92) { if (x > SHOPX - 14) break; fR(x - 4, GY - 66, 8, 52, iron); fE(x, GY - 67, 7, 5, iron); snowOn(() => wdPlant('cap', x, GY - 69, [-14, -14, 28, 20], () => snowK(-8, 8, 0, 7, 2))); g.strokeStyle = iron; g.lineWidth = 2.4; g.beginPath(); g.moveTo(x, GY - 54); g.quadraticCurveTo(x + 46, GY - 30, x + 92, GY - 54); g.stroke(); } });
    CAM.y += GY; snowOn(() => snowField(CAM.z + 100, SHOPZ - 14, [70, 50, 112], [226, 178, 210], 1)); CAM.y -= GY;
    lit(SHOPX + 6, -GY - 14, SHOPZ, 130, [255, 150, 74], .3 + .12 * q, 1.6);
  }
  // 从楼上垂下来的长竖幅，底下压着一根杆：不起竖褶，整条慢慢弯，风一道道从上往下走，杆子最后才跟上。
  // 不用 cloth()：它的褶深按布长算，这幅布长 316、宽 18，字会被揉碎。布和字只画一次存成图，再一截一截错开贴
  let banner = null; const BW = 18, BH = 316, BS = 4;
  function oseibo(x, y, seed, t, q) {
    if (!banner) { const c = document.createElement('canvas'), keep = g; c.width = BW * BS; c.height = BH * BS; g = c.getContext('2d'); g.scale(BS, BS); fR(0, 0, BW, BH, '#8c3a42'); fR(1.6, 0, .9, BH, 'rgba(232,196,150,.5)'); fR(BW - 2.5, 0, .9, BH, 'rgba(232,196,150,.5)');
      g.fillStyle = '#e8c8a6'; g.font = `600 13px ${FONTS.cjk}`; g.textAlign = 'center'; g.textBaseline = 'middle'; [...'お歳暮'].forEach((c, i) => g.fillText(c, BW / 2, 234 + i * 17)); g = keep; banner = c; }
    const N = 20, d = BH / N, gust = .6 + .4 * Math.sin(t * .8 + seed), at = v => v * (3.2 * Math.sin(t * 1.5 - v * 1.1 + seed) + 1.6) * gust + 1.5 * Math.sin(Math.PI * v) * Math.sin(t * 3.1 - v * 6.5 + seed * 2);
    for (let i = 0; i < N; i++) { const a = at(i / N), b = at((i + 1) / N), e = i < N - 1 ? .35 : 0, k = (b - a) / d; g.save(); g.transform(1, 0, k, 1, x + a, y + i * d); g.drawImage(banner, 0, i * d * BS, BW * BS, (d + e) * BS, 0, 0, BW, d + e);
      if (Math.abs(k) > .01) fR(0, 0, BW, d, k > 0 ? `rgba(40,12,50,${Math.min(.28, k * 1.6)})` : `rgba(255,190,140,${Math.min(.2, -k * 1.2)})`); if (q > .01) fR(0, 0, BW, d, `rgba(36,22,74,${.3 * q})`); g.restore(); }
    g.save(); g.translate(x + at(1), y + BH); g.rotate((at(1) - at(.95)) / d * -.25); fR(-1.4, -1.4, BW + 2.8, 2.8, '#2c2038'); g.restore();
  }
  function shop(u, q, t) {
    plane(SHOPZ, (x0, x1) => { g.translate(SHOPX, 46); const wall = css(RGB([66, 40, 78], [40, 30, 64], q));
      fR(0, -520, 700, GY + 474, wall); fR(0, -520, 7, GY + 474, css(RGB([196, 110, 104], [110, 66, 100], q)));       // 转角上一道落日的边光
      // 楼上：一层一层亮着的窗，窗里是货架和货品的轮廓；每层之间一道楼板线
      const pane = RGB([184, 112, 92], [206, 142, 98], q), ware = css(RGB(pane, [96, 52, 74], .42)), slab = css(RGB([88, 54, 88], [56, 41, 78], q));
      for (let r = 0; r < 6; r++) { const y = -36 - r * 46; fR(-3, y + 33, 706, 6, slab);
        for (let c = 0; c < 14; c++) { const x = 31 + c * 48; if (SHOPX + x > x1) break; fR(x, y, 42, 31, css(pane, .48 + .24 * q)); fR(x + 20, y, 2, 31, wall); fR(x, y + 14, 42, 1.4, ware);
          for (let i = 0; i < 8; i++) { const n = rnd(r * 9 + c, i + 60), bx = x + 1.5 + (i % 4) * 5 + (i % 4 > 1 ? 1 : 0) + Math.floor(i % 4 / 2) * 10, by = y + (i < 4 ? 14 : 31), bh = 4 + 6 * n; if (n > .8) continue; if (n < .25) fE(bx + 2.5, by - 3, 2.6, 3, ware); else fR(bx, by - bh, 4.4, bh, ware); } } }
      // 橱窗：暖光，里面是挂着的大衣、围巾、帽子和一摞纸袋
      const w0 = 10, wy = 78, wh = 246; const l = vg(wy, wy + wh, css(RGB([226, 160, 104], [246, 190, 118], q)), css(RGB([186, 104, 80], [206, 122, 78], q)));
      for (const [x, w] of [[w0, 186], [218, 186]]) { fR(x - 5, wy - 5, w + 10, wh + 10, '#2c2038'); g.fillStyle = l; g.fillRect(x, wy, w, wh); fR(x, wy + wh - 34, w, 34, css(RGB([128, 68, 66], [140, 76, 62], q))); }
      const coat = (x, c, d) => { fR(x - 1.5, 200, 3, 90, '#6b4636'); fE(x, 291, 20, 4, '#7d5038'); fP([[x - 13, 122], [x, 116], [x + 13, 122], [x + 27, 132, x + 27, 172], [x + 18, 176], [x + 24, 236], [x - 24, 236], [x - 18, 176], [x - 27, 172], [x - 27, 132, x - 13, 122]], c); fP([[x, 118], [x + 3, 236], [x - 3, 236]], d); fE(x, 106, 8, 10, '#a8744c'); }, put = (x, k, c, d) => { g.save(); g.translate(x, 236); g.scale(k, k); g.translate(-x, -236); coat(x, c, d); g.restore(); };
      for (const [x, c] of [[w0 + 3, '#8c3f3c'], [w0 + 27, '#35606a'], [w0 + 120, '#8c3f3c'], [w0 + 146, '#6b4636']]) { g.save(); g.translate(x + 9.5, 110); g.rotate(hang(t, x, 60, .09)); g.strokeStyle = c; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-6, 13); g.quadraticCurveTo(-5, 1, 0, 0); g.quadraticCurveTo(5, 1, 6, 13); g.stroke(); fP([[-10, 27], [-7, 12], [7, 12], [10, 27]], c); g.restore(); }      // 包挂在横杆上，轻轻晃
      fR(w0, 108.6, 50, 2, '#7d4a3a'); fR(w0 + 114, 108.6, 60, 2, '#7d4a3a');
      put(w0 + 84, .72, '#3f6a72', '#2d4d58'); put(218 + 74, .72, '#a07a42', '#7c5f36');
      // 年末送礼的陈列：上面一层摆罐子和瓶子，下面是叠起来、系着缎带的礼盒，旁边放着纸袋
      const box = (x, y, w, h, c, rb) => { fR(x - w / 2, y - h, w, h, c); fR(x - w / 2, y - h, w, 5, 'rgba(255,214,160,.2)'); fR(x - 2.2, y - h, 4.4, h, rb); fR(x - w / 2, y - h * .55, w, 3.4, rb); };
      const gifts = x => { fR(x - 21, 184, 42, 2.6, '#7d4a3a'); box(x - 13, 184, 11, 13, '#a65248', '#dcb98c'); fP([[x - 3, 184], [x - 3, 169], [x - 1, 164], [x - 1, 158], [x + 2, 158], [x + 2, 164], [x + 4, 169], [x + 4, 184]], '#3c6a62'); fR(x - 3, 172, 7, 7, '#dcb98c'); box(x + 14, 184, 13, 10, '#c79a5c', '#8c3f3c');
        box(x, 290, 40, 32, '#d9b48c', '#9a3f3e'); box(x - 1, 258, 31, 25, '#9a4642', '#dcb98c'); box(x + 1, 233, 22, 18, '#4a7377', '#dcb98c');
        for (const d of [-1, 1]) fP([[x + 1, 215], [x + 1 + d * 8, 205, x + 1 + d * 13, 209], [x + 1 + d * 11, 217, x + 1, 215]], '#dcb98c'); fE(x + 1, 214.5, 2.6, 2.2, '#c79a5c'); };
      gifts(w0 + 21); gifts(w0 + 146); gifts(218 + 26); gifts(218 + 150);
      for (const [x, y, w, h, c] of [[w0 + 2, 268, 15, 22, '#e0c6a4'], [w0 + 106, 262, 20, 28, '#a65248'], [218 + 108, 262, 20, 28, '#5a8286']]) { fR(x, y, w, h, c); g.strokeStyle = '#8a5a44'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x + w * .3, y); g.quadraticCurveTo(x + w / 2, y - 10, x + w * .7, y); g.stroke(); }
      for (const [x, w] of [[w0, 186], [218, 186]]) fR(x, wy, w, wh, 'rgba(70,32,74,.2)');          // 整面橱窗压暗一层，不和太阳抢
      // 从楼上垂下来的直幅：「お歳暮」，日本百货店年末送礼季的招牌字
      for (const x of [9, 258]) oseibo(x, -330, x, t, q);
      // 雨棚和雪
      const ST = 22, sway = x => [1.6 * Math.sin(t * 1.9 - x * .021) + .8 * Math.sin(t * 3.4 - x * .05), 1.5 * Math.sin(t * 2.3 - x * .026 - .8)];      // 篷边垂下来的布：风从左往右一路推过去
      for (let i = 0; i < 20; i++) { const a = -13 + i * ST, b = a + ST, [ax, ay] = sway(a), [bx, by] = sway(b), [mx, my] = sway(a + ST / 2 - 14); g.fillStyle = i % 2 ? '#c9a08e' : '#8a3a40'; g.beginPath(); g.moveTo(Math.max(0, a * .97 + 2), 22); g.lineTo(b * .97 + 2, 22); g.quadraticCurveTo(b, 46, b + bx, 61 + by * .5); g.bezierCurveTo(b + bx + mx * .5, 76 + my, a + ax + mx * .5, 76 + my, a + ax, 61 + ay * .5); g.quadraticCurveTo(a, 46, Math.max(0, a * .97 + 2), 22); g.closePath(); g.fill(); }      // 直条和下摆是一个形状，中间没有接缝
      snowOn(() => wdPlant('awning', 0, 0, [-10, 0, 450, 34], () => snowK(-2, 430, 24, 14, 6)));
      // 挂着的灯：一阵微风，轻轻晃
      for (let i = 0; i < 4; i++) { g.save(); g.translate(24 + i * 88, 72); g.rotate(hang(t, i + 3, 50, .05)); fR(-.8, 0, 1.6, 10, '#2c2038'); fE(0, 24, 9, 12, '#ec8f4c'); fE(0, 25, 6, 8, '#ffc67c'); fR(-4, 11, 8, 3, '#2c2038'); fR(-3, 34, 6, 2.5, '#2c2038'); g.restore(); }
      fR(0, GY - 86, 700, 26, css([44, 30, 58]));  });
    lit(SHOPX + 24, -143, SHOPZ, 44, [255, 150, 74], .2, 1.8);
  }

  // 倒影先画到一张小画布上，再一条一条贴回来，左右错开一点
  let buf = null;
  function reflection(u, q, t) {
    if (!buf) { buf = document.createElement('canvas'); buf.width = W / 3; buf.height = H / 3; } const main = g, x = buf.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, buf.width, buf.height); x.setTransform(1 / 3, 0, 0, 1 / 3, 0, 0);
    g = x; mir = true; bridgeBody(q); mir = false; g = main;
    for (let y = 1044; y < 1780; y += 9) { const v = (y - 1000) / 780, dx = (Math.sin(y * .21 + t * 1.2) + Math.sin(y * .083 - t * .8)) * (1 + 4.5 * v); g.globalAlpha = .78 - .3 * v; g.drawImage(buf, 0, y / 3, W / 3, 3, dx, y, W, 9); } g.globalAlpha = 1;
  }

  const SUNY = 640;                                                       // 太阳下沿正好碰到栏杆时的圆心高度
  // 光斑图在打开页面时先算好，免得第一帧顿一下
  [[255, 190, 110, 1.6], [255, 214, 130, 1.5], [255, 150, 70, 1.5], [255, 150, 70, 1.9], [255, 166, 84, 2], [255, 70, 50, 1.4], [255, 150, 74, 1.6], [255, 150, 74, 1.8]].forEach(([r, gg, b, f]) => radialSprite([r, gg, b], f));
  shot(4, {
    // 一直在慢慢往前漂，越来越慢；同时一点点往右挪，正好接上往右走的路。头尾的速度就是 vin、vout，中间没有停住的时候
    vin: [0, 0, 18], vout: [8, 0, 0],
    cam: (u, d) => { const q = u / d, a = q * q * (3 - 2 * q); return [10 * a + 8 * d * q * q * (q - 1), -178, -240 + 34 * a + 18 * d * q * (1 - q) * (1 - q)]; },
    shop: (u0, d, t) => { const u = u0 + HEAD; shop(u, dusk(u0, d), t); },      // 只画店面：去居酒屋的路上，河出了画面以后用
    draw: (u0, d, t) => {
      const u = u0 + HEAD, h = hourAt(t), q = dusk(u0, d), sun = [386, SUNY + 22 * (u - TOUCH), 60];
      dayEnd(q, sun, t); ridge(q); city(u, q);
      water(960, 1800, h, t); sunPath(962, 1760, sun, t, q);
      reflection(u, q, t);
      g.save(); g.globalAlpha = .75; sunPath(1150, 1740, sun, t, q, true); g.restore();
      PIER.slice(1).forEach((s, i) => lampRefl(s, lampOn(u, i), t));
      rail(DECKW, q, false); PIER.slice(1).reverse().forEach((s, i, a) => { if (s > 1050) post(s, DECKW - 60, lampOn(u, a.length - 1 - i)); });     // 太阳和客人身后的远侧灯柱不画，免得和头、太阳叠在一起
      bus(u, q); PIER.slice(1).reverse().forEach((s, i, a) => post(s, 78, lampOn(u, a.length - 1 - i)));
      extras(u); guests(u); bridgeBody(q); rail(0, q, true);             // 从桥面下往上看，桥沿挡住人和灯柱的脚
      PIER.slice(1).reverse().forEach((s, i, a) => sideLamp(s, lampOn(u, a.length - 1 - i)));
      bank(q); shop(u, q, t);
    },
  });
})();
