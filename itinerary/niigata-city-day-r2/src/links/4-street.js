// ======== 第 4→5 段：沿街走到居酒屋 ========
// 从河岸往右走：过了亮着橱窗的那间店，再过一间挂满咸鲑鱼的鱼店，停在居酒屋的窗前，进窗，坐到桌边。
// 一套坐标、一台镜头：全用第 4 镜的坐标；窗里画的就是第 5 镜的屋子，只差一个平移。第 5 镜的移轴和放大是整台镜头的，进窗时一起带过来。
(() => {
  const G = -424, ZW = 130, SHOP = 325;                         // 街的地面、门面所在的深度（都和第 4 镜那间店一样）；那间店画到哪里为止
  const X5 = 500, XW = 670, LIFT = 60, ZI = 328;                // 居酒屋从哪里开始；窗的正中；屋里的地比街高多少；这面墙在第 5 镜坐标里的深度
  const WIN = {w: 90, y0: 104, y1: 290};                        // 窗：半宽，下沿、上沿离街面多高
  const LEN = 3, WALK = 2.8, IN = 1, TRIM = .45;         // TRIM：车票一收镜头就动，第 4 镜尾巴上不动的那段剪掉；一共多久；横着走到什么时候；从什么时候开始往窗里去
  const RGB = (a, b, k) => `rgb(${[0, 1, 2].map(i => Math.round(lerp(a[i], b[i], k))).join(',')})`;
  const lin = (x0, y0, x1, y1, ...s) => { const q = g.createLinearGradient(x0, y0, x1, y1); s.forEach((c, i) => q.addColorStop(i / (s.length - 1), c)); return q; };
  const box = (x, y, w, h, r, c) => { roundRect(x, y, w, h, r); g.fillStyle = c; g.fill(); };
  // 灯亮起来：先闪一下，再亮稳
  const onAt = (s, a) => { const p = (s - a) / .22; return p <= 0 ? 0 : p < .4 ? p * 1.4 : clamp(.45 + (p - .4) * .95); };
  // 立在门面这个平面上画，局部厘米，原点在 X 处的街面，y 向下
  const at = (X, Z, fn, o = {}) => stand(X, o.G === undefined ? G : o.G, Z, fn);
  // 街面上的一摊光
  function pool(X, Y, Z, rx, rz, rgb, a) { const d = Z - CAM.z; if (d < 40) return; const k = FOC / d; g.globalCompositeOperation = 'lighter'; glowAt(rgb, a, SX(X, Z), SY(Y, Z), rx * k, rz * (CAM.y - Y) * FOC / (d * d), 1.4); g.globalCompositeOperation = 'source-over'; }
  const boards = (x0, x1, y0, y1, step, a) => { for (let x = x0 + step; x < x1; x += step) { fR(x, y0, 1.1, y1 - y0, `rgba(12,6,16,${a})`); fR(x + 1.1, y0, .6, y1 - y0, `rgba(255,206,160,${a * .16})`); } };
  const word = (s, x, y, size, c, w = 700) => text(s, x, y + size * .36, size, c, w, 'center');

  // ---- 鱼店：檐下挂着一排咸鲑鱼，新潟人过年的东西 ----
  function salmon(x, y, len, a, i) {
    g.save(); g.translate(x, y); g.rotate(a); g.scale(len / 100, len / 100);
    g.strokeStyle = '#d9c08c'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(0, -12); g.lineTo(0, 6); g.stroke();
    fP([[-3, 10], [-11, 0, -12, -5], [0, 1, 12, -5], [11, 0, 3, 10]], '#4f5b6c');                                  // 尾巴在上，头朝下
    fP([[-3, 8], [-6, 26, -13, 40], [-16, 62, -11, 80], [-8, 92, 0, 101], [7, 93, 10, 80], [14, 62, 12, 40], [6, 26, 3, 8]], lin(-14, 0, 13, 0, '#5a6678', '#93a0ae', '#d8d6d2', '#efe2d4'));
    fP([[5, 34], [2, 56, 6, 77], [12, 60, 9, 36]], '#e07a52'); fP([[6, 40], [4.4, 56, 7, 71], [9.6, 58, 8, 41]], '#f4a27a');      // 剖开的肚子
    for (let k = 0; k < 9; k++) fC(-9 + rnd(i, k) * 7, 34 + k * 5, .8, 'rgba(38,46,62,.55)');
    fP([[-11, 80], [-1, 77, 10, 80]], 'rgba(40,46,60,.55)', 1, 1); fC(-3, 87, 1.7, '#f4ead2'); fC(-3, 87, .9, '#201a24'); g.restore();
  }
  function fishShop(n, on, t) {
    const w = X5 - SHOP;
    at(SHOP, ZW, () => {
      const wood = RGB([92, 58, 78], [50, 34, 52], n), dark = RGB([60, 38, 62], [31, 22, 40], n);
      fR(0, -700, w + 2, 700, lin(0, -560, 0, -330, RGB([44, 34, 84], [17, 19, 48], n), RGB([84, 46, 104], [44, 32, 76], n)));      // 屋顶上面的天
      for (let i = 0; i < 9; i++) fC(rnd(i, 3) * w, -430 - rnd(i, 4) * 130, .5 + .5 * rnd(i, 5), `rgba(255,244,226,${.75 * clamp(n * 2 - .8 - rnd(i, 6) * .4)})`);
      fR(0, -330, w, 330, wood); boards(0, w, -330, 0, 15, .4);
      // 敞着的店面
      const lamp = .35 + .65 * on; fR(10, -262, w - 20, 262, '#1d1220'); fR(14, -258, w - 28, 258, lin(0, -258, 0, 0, RGB([112, 62, 62], [236, 168, 98], lamp), RGB([84, 46, 56], [190, 112, 66], lamp), RGB([56, 32, 46], [112, 62, 46], lamp)));
      for (let r = 0; r < 2; r++) { fR(14, -176 + r * 46, w - 28, 3, 'rgba(70,36,30,.7)'); for (let i = 0; i < 11; i++) { const h = 12 + 14 * rnd(i, r + 11); box(19 + i * 13, -176 + r * 46 - h, 10, h, 1.5, ['#8c4a3c', '#c79a5c', '#e2cba2', '#56757a'][(i * 3 + r) % 4]); } }
      // 台子：冰上一排鱼
      fR(8, -78, w - 16, 78, dark); boards(8, w - 8, -70, 0, 19, .5); fR(4, -84, w - 8, 9, RGB([150, 96, 84], [170, 110, 74], lamp)); 
      for (let i = 0; i < 4; i++) { const x = 13 + i * 39; box(x, -96, 35, 14, 1.5, '#8a5b3c'); fE(x + 17.5, -96, 16, 4, '#e6eef2'); for (let k = 0; k < 3; k++) fP([[x + 5, -98 - k * 2], [x + 17, -104 - k * 2, x + 30, -98 - k * 2], [x + 17, -95 - k * 2, x + 5, -98 - k * 2]], i % 2 ? '#cf5a3e' : '#8fa0ae'); }
      // 横杆和鱼
      fR(6, -256, w - 12, 5, '#3a2224'); for (let i = 0; i < 6; i++) salmon(27 + i * 25, -246, 92 + 10 * rnd(i, 22), hang(t, i, 60, .035), i);
      roofK(-2, w + 2, -300, 74, {c: '#2a2836', th: 17, seed: 5, eave: 10});
      for (const x of [48, 132]) { fR(x - .7, -290, 1.4, 16, '#1d1220'); fP([[x - 9, -266], [x, -278], [x + 9, -266]], '#2b2030'); fE(x, -265, 6, 5, RGB([120, 84, 82], [255, 232, 176], on)); }
      box(w / 2 - 27, -356, 54, 48, 2, '#3a221c'); box(w / 2 - 24, -353, 48, 42, 1.5, RGB([150, 108, 84], [238, 206, 150], on)); word('鮭', w / 2, -332, 34, '#4a1f18', 800);
    });
    for (const x of [48, 132]) lit(SHOP + x, G + 262, ZW, 105, [255, 170, 92], .4 * on, 1.7);
    pool(SHOP + w / 2, G, ZW - 22, 120, 60, [255, 160, 92], .4 * on);
  }

  // ---- 居酒屋的门面 ----
  function redLantern(X, Y, Z, on, t, seed) {
    stand(X, Y, Z, () => { g.translate(0, -44); g.rotate(hang(t, seed + 5, 48, .04)); g.translate(0, 44); const rx = 17, ry = 27;
      fR(-.8, -ry - 26, 1.6, 26, '#160b10'); g.save(); g.beginPath(); g.moveTo(-rx * .6, -ry); g.bezierCurveTo(-rx * 1.15, -ry * .7, -rx * 1.15, ry * .7, -rx * .6, ry); g.lineTo(rx * .6, ry); g.bezierCurveTo(rx * 1.15, ry * .7, rx * 1.15, -ry * .7, rx * .6, -ry); g.closePath(); g.clip();
      fR(-rx * 1.2, -ry, rx * 2.4, ry * 2, lin(-rx, 0, rx, 0, RGB([84, 26, 40], [160, 38, 24], on), RGB([140, 48, 54], [240, 98, 58], on), RGB([84, 26, 40], [160, 38, 24], on))); if (on > 0) glowAt([255, 206, 120], .6 * on, 0, 4, rx, ry * .8, 1.5);
      for (let i = 1; i < 9; i++) { g.strokeStyle = 'rgba(80,14,10,.4)'; g.lineWidth = .8; g.beginPath(); g.ellipse(0, lerp(-ry, ry, i / 9) - 1, rx * 1.1, 2, 0, 0, Math.PI); g.stroke(); } g.restore();
      box(-rx * .66, -ry - 3, rx * 1.32, 5, 1, '#1d0f12'); box(-rx * .62, ry - 2, rx * 1.24, 5, 1, '#1d0f12'); word('酒', 0, 0, 23, '#26100e', 800); });
    lit(X, Y, Z, 82, [255, 96, 52], .5 * on, 1.7);
  }
  // 一排染了字的蓝布帘，一幅一个字
  const dyed = {}, ink = c => c ? dyed[c] = dyed[c] || ((w, h) => word(c, w / 2, h * .5, Math.min(w, h) * .62, '#f4ecdc', 700)) : undefined;
  function noren(x0, x1, y, h, words, t, seed) {
    const n = words.length, w = (x1 - x0) / n; fR(x0 - 5, y - 4, x1 - x0 + 10, 3.4, '#a97a48');
    words.forEach((c, i) => cloth(x0 + i * w + .4, y - 2, w - .8, h + 2, {t, seed: seed + i, wind: .3, cols: ['#1a2a4c', '#26406f', '#385690'], paint: ink(c)}));
  }
  // 窗洞盖满整个画面了，墙就不用画
  const covered = (X, Y, Z) => { const m = g.getTransform(), k = kZ(Z) * m.a, cx = m.a * SX(X, Z) + m.e, y = h => m.d * SY(Y + h, Z) + m.f; return cx - WIN.w * k < 0 && cx + WIN.w * k > W && y(WIN.y1 - 30) < 0 && y(WIN.y0) > H; };
  // 整个门面连同窗里的屋子。X 是窗正中，Y 是街面，Z 是墙；u 是第 5 镜的秒数（没到是负的），away 见 5-izakaya 的 world；
  // n 天黑了几成，on 灯亮了几成。移轴和放大由外面定，画之前设好。没到的部分、街面不归它画
  function front({X = XW, Y = G, Z = ZW, u, t, n = 1, on = 1, away = 1, inside = true}) {
    const full = covered(X, Y, Z), L = X5 - XW, R = 330, k = [CAM.x, CAM.y, CAM.z];
    if (!full) at(X, Z, () => {
      const wall = RGB([88, 54, 68], [56, 34, 42], n), dark = RGB([58, 36, 56], [32, 20, 30], n), post = '#24141a';
      fR(L, -700, R - L, 700, wall); boards(L, R, -700, 0, 17, .42); fR(L, -46, R - L, 46, dark); fR(L, -48, R - L, 3, 'rgba(255,196,140,.12)');
      // 二楼：一排关着的格子窗，屋里有灯
      for (const [x, w] of [[-140, 120], [20, 120], [180, 120]]) { fR(x - 5, -560, w + 10, 118, post); fR(x, -555, w, 108, RGB([120, 74, 76], [214, 150, 88], on * .8)); for (let i = 1; i < 10; i++) fR(x + i * w / 10 - 1.2, -555, 2.4, 108, '#3a2026'); fR(x, -505, w, 2.6, '#3a2026'); }
      // 门：磨砂玻璃的格子拉门，挂着布帘
      fR(-164, -262, 60, 262, post); fR(-160, -256, 52, 250, RGB([104, 64, 66], [240, 178, 104], .2 + .8 * on)); g.fillStyle = lin(0, -256, 0, -6, 'rgba(255,226,160,.35)', 'rgba(120,52,30,.45)'); g.fillRect(-160, -256, 52, 250);
      for (let i = 0; i < 6; i++) fR(-161 + i * 10.4, -256, 2.2, 250, '#4a2a24'); for (const y of [-196, -128, -58]) fR(-160, y, 52, 2.4, '#4a2a24'); fR(-160, -50, 52, 44, '#4f2d24');
      // 窗：两扇格子窗推开在两边，外面一圈框
      const {w, y0, y1} = WIN;
      fR(-w - 7, -y1 - 7, 2 * w + 14, y1 - y0 + 14, post); fR(-w - 11, -y0, 2 * w + 22, 8, '#6d432c'); fR(-w - 11, -y0, 2 * w + 22, 1.6, RGB([190, 128, 112], [226, 150, 90], on));
      // 右边墙上：几块手写的木牌；墙脚叠着空酒箱
      ['おでん', '熱燗', '寒ぶり'].forEach((s, i) => { const x = 164 + i * 21; g.save(); g.translate(x, -241); g.rotate(hang(t, i + 9, 34, .03)); fC(0, 0, 1.3, post); box(-8, 3, 16, 66, 1, RGB([150, 108, 88], [206, 152, 94], n)); [...s].forEach((c, j) => word(c, 0, 13 + j * 18 + (3 - s.length) * 8, 13, '#381a14', 700)); g.restore(); });
      for (const [x, y, c] of [[156, 0, '#8c3f3a'], [156, -34, '#4a6a70'], [206, 0, '#a5783c']]) { box(x, y - 33, 48, 32, 2, c); for (let i = 0; i < 3; i++) box(x + 5 + i * 14, y - 27, 10, 14, 1.5, 'rgba(20,10,18,.45)'); fR(x, y - 33, 48, 2, 'rgba(255,220,180,.25)'); }
    });
    // 窗里：第 5 镜的屋子
    if (inside) { g.save(); hole(X - WIN.w, X + WIN.w, Y + WIN.y0, Y + WIN.y1, Z, () => {
      fR(-W, -H, 3 * W, 4 * H, '#1d0e07'); [CAM.x, CAM.y, CAM.z] = [k[0] - X, k[1] - Y - LIFT, k[2] - Z + ZI]; try { SCN[5].world(u, t, away); } finally { [CAM.x, CAM.y, CAM.z] = k; } }); g.restore(); }
    if (full) return;
    at(X, Z, () => { const {w, y0, y1} = WIN;
      for (const d of [-1, 1]) { const a = d < 0 ? -w : w - 26; fR(a, -y1, 26, y1 - y0, 'rgba(40,20,16,.35)'); for (let i = 0; i < 4; i++) fR(a + i * 7.8, -y1, 2.6, y1 - y0, '#472a20'); for (const y of [.33, .66]) fR(a, -lerp(y0, y1, y), 26, 2.4, '#472a20'); }      // 推开的格子窗
      noren(-w, w, -y1 + 2, 27, ['', '居', '酒', '屋', ''], t, 60); noren(-161, -107, -258, 54, ['', ''], t, 70);
    });
    // 檐子伸出来，雪压着；檐下两盏红灯笼，一左一右
    at(X, Z - 26, () => roofK(L + 6, R, -334, 40, {c: '#2a2430', th: 18, seed: 9, eave: 10}));
    redLantern(X - 101, Y + 252, Z - 26, on, t, 0); redLantern(X + 124, Y + 252, Z - 26, on, t, 1.7);
    pool(X, Y, Z - 30, 170, 70, [255, 158, 84], .55 * on * ramp(Z - CAM.z, 130, 300));
  }

  // ---- 街面：第 4 镜的雪地接着铺过来，墙脚堆着扫过去的雪 ----
  // 颜色照第 4 镜日落以后的雪地，再压上一样多的夜色，接的地方看不出缝
  const NIGHT = [12, 10, 40], dim = (c, n) => c.map((v, i) => lerp(v, NIGHT[i], .42 * n)), snowAt = (n, k) => dim([[92, 78, 136], [53, 42, 94]][k], n);
  function ground(n) {
    plane(ZW, (x0, x1) => { const a = Math.max(SHOP, x0 - 10), y = -G; if (x1 < SHOP - 150) return; const c = lin(0, y - 24, 0, y + 80, wdRgb(snowAt(n, 0)), wdRgb(snowAt(n, 1)));
      const B = 150, M = 30; if (x0 < SHOP) for (let i = 0; i < M; i++) { g.globalAlpha = smoother((i + .5) / M); fR(SHOP - B + i * B / M, y + 1, B / M, 700, c); } g.globalAlpha = 1;      // 和河边的雪地颜色不一样，往左一米半慢慢淡过去
      fR(a, y - 6, x1 - a + 10, 700, c);
      for (let i = 0; i < 14; i++) { const x = SHOP + 40 + i * 47 + 30 * rnd(i, 7); fE(x, y + 14 + 40 * rnd(i, 8), 26 + 34 * rnd(i, 9), 2.2, 'rgba(40,32,86,.22)'); } });
  }
  // 扫到墙脚的雪：一道连着的、高高低低的坡，下面化进街面的颜色里
  function feet(n) {
    plane(ZW - 1, (x0, x1) => { const y = -G, h = x => 9 + 4 * Math.sin(x * .031 + 1) + 3.4 * Math.sin(x * .083) + 10 * Math.exp(-Math.pow((x - 700) / 62, 2)) - 7 * Math.exp(-Math.pow((x - 536) / 26, 2)), a = Math.max(SHOP - 26, x0 - 8), b = x1 + 8; if (b < a) return;
      const top = x => y - h(x) * smoother((x - SHOP + 26) / 40); g.beginPath(); g.moveTo(a, y + 9); for (let x = a; x < b; x += 6) g.lineTo(x, top(x)); g.lineTo(b, y + 9); g.closePath(); const c = snowAt(n, 0), e = snowAt(n, 1);
      g.fillStyle = lin(0, y - 22, 0, y + 9, wdRgb(wdLerp(c, [196, 204, 236], .62)), wdRgb(wdLerp(c, [150, 156, 206], .3)), wdRgb(wdLerp(c, e, .3), 0)); g.fill(); });
  }

  // ---- 镜头：往右走，走得匀；快到窗前慢下来，同时往窗里去，地平线抬到第 5 镜的高度 ----
  // 起步 A 秒、停下 B 秒，中间匀速
  const A = .6, B2 = 1.75, soft = (x, w) => { const p = clamp(x / w); return w * (p * p * p - p * p * p * p / 2) + Math.max(0, x - w); };      // 速度按 smoothstep 从 0 升到 1 之后走过的路
  const along = s => (soft(s, A) - soft(s - (WALK - B2), B2)) / (WALK - B2 / 2 - A / 2);
  const inP = s => clamp((s - IN) / (LEN - IN)), lensP = s => smoother((s - IN - .1) / (LEN - IN - .1));
  const shore = () => { const d = CUT[5] - CUT[4] - GAP[4]; return SCN[4].cam(d, d); };      // 第 4 镜最后停在哪里
  function cam(s) {
    const a = shore(), c = SCN[5].cam(0, 1), end = [c[0] + XW, c[1] + G + LIFT, c[2] - ZI + ZW], p = inP(s), v = SCN[5].vin ? 0 : SCN[5].speed * (LEN - IN) / 3;
    return [lerp(a[0], end[0], along(s)), lerp(a[1], end[1], smoother(p)), a[2] + (end[2] - a[2] - v) * smoother(p) + v * p * p * p];
  }
  function lens(p) { const L = SCN[5].lens, z = lerp(1, L.zoom, p); g.translate(W / 2, lerp(H / 2, L.hz, p)); g.scale(z, z); g.translate(-W / 2, -H / 2); }

  // 河和桥出了画面以后，第 4 镜只剩那间店，全在一个平面上：就用刚好看不见河的那一刻画的一张图，不用每帧把整条河再画一遍
  let shopPic = null, gone = 0;
  function shop4(s, t) {
    const d = CUT[5] - CUT[4] - GAP[4], M = 40, half = W / 2 / (FOC / (ZW - shore()[2]));
    if (!gone) { let a = 0, b = WALK; for (let i = 0; i < 30; i++) { const m = (a + b) / 2; if (cam(m)[0] - half < 114) a = m; else b = m; } gone = b; }
    if (s < gone) { g.save(); SCN[4].draw(d + s, d, t); g.restore(); return; }
    const c = cam(gone), k = FOC / (ZW - c[2]);
    if (!shopPic) { shopPic = document.createElement('canvas'); shopPic.width = W; shopPic.height = H + 2 * M; const keep = g, at0 = [CAM.x, CAM.y, CAM.z]; g = shopPic.getContext('2d'); [CAM.x, CAM.y, CAM.z] = c; try { g.translate(0, M); SCN[4].draw(d + gone, d, CUT[5] - LEN + gone); } finally { g = keep; [CAM.x, CAM.y, CAM.z] = at0; } }
    plane(ZW, () => g.drawImage(shopPic, c[0] - W / 2 / k, -c[1] - (H / 2 + M) / k, W / k, (H + 2 * M) / k));
    if (SCN[4].shop) SCN[4].shop(d + s, d, t);      // 店面上的篷边、竖幅、灯还在动，每帧叠在定格的图上
  }
  function draw(s, t) {
    const n = smoother(s / 2), half = W / 2 / kZ(ZW), left = CAM.x - half, right = CAM.x + half;
    g.save(); lens(lensP(s));
    if (left < SHOP) { shop4(s, t); 
      // 天黑下来：外面暗，橱窗里的灯不暗，反而显得更亮
      g.save(); g.beginPath(); g.rect(-W, -H, 3 * W, 3 * H); { const k = kZ(ZW); g.rect(SX(124, ZW), SY(-124, ZW), 202 * k, 246 * k); } g.clip('evenodd'); fR(-W, -H, 3 * W, 3 * H, `rgba(12,10,40,${.42 * n})`); g.restore(); lit(217, -240, ZW, 170, [255, 176, 96], .3 * n, 1.6); pool(217, G, ZW - 24, 110, 55, [255, 160, 92], .3 * n); }
    if (right > SHOP - 150) ground(n);
    if (right > SHOP) {
      if (left < X5) fishShop(n, onAt(s, .6), t);
      if (right > X5) { front({u: s - LEN, t, n, on: onAt(s, 1.1), away: 1 - smoother((s - LEN + .5) / .45), inside: right > XW - WIN.w}); }
      feet(n);
    }
    g.restore(); SCN[5].shade(smoother((s - LEN + .75) / .75));
  }
  link(4, {len: LEN, trim: TRIM, place: 1.5, quiet: [.5, 2.5],      // 一路上招牌、布帘上都有字，地名先收起来，进了窗再出
     cam, draw, front, win: WIN, at: {X: XW, G, Z: ZW, LIFT, ZI}, lens});
})();
