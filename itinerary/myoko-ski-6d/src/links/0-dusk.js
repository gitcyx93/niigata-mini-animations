// 第 1 镜 → 第 2 镜：影子变长，天就黑了
// 一路跟着的是影子：「高」字和树的蓝影从左往右拉长，漫过雪坡、漫过她，雪从暖白到蓝、到靛蓝；盖满时灯从远到近亮起来，青、粉、橙，正是第 2 镜的三摊光
// 节拍：0 秒起影子往右长，0.45 秒漫过她；0.3 秒起镜头升起，她随雪坡往下出画，远处的坡从上面下来；0.74、0.86、0.98 秒三盏灯；板和手套 0.68 秒起从下面抬进来，1.2 秒停稳
(() => {
  const LEN = 1.2, LIVE = .06, MW = 135, MH = 240, ON = [.74, .86, .98], sst = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
  const store = {}, keep = (k, f) => store[k] || (store[k] = f()), canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const paint = f => { const c = canvas(W, H), g0 = g, v = V3; g = c.getContext('2d'); try { f(); } finally { g = g0; V3 = v; } return c; };
  const end0 = () => CUT[1] - CUT[0] - GAP[0], rgb = k => hex(PAL[k]).slice(0, 3);
  // 第 1 镜头一次画的时候会从正在用的画布上抄雪地，所以先在眼前这张上画一遍，再存
  const day = () => keep('day', () => { g.save(); SCN[0].draw(end0(), end0(), CUT[1]); g.restore(); return paint(() => SCN[0].draw(end0(), end0(), CUT[1])); });
  const night = () => keep('night', () => paint(() => SCN[1].back(-LIVE)));
  const legs = () => keep('legs', () => paint(() => SCN[1].front(-LIVE)));
  const legsDark = () => keep('legsD', () => { const c = canvas(W, H), x = c.getContext('2d'); x.drawImage(legs(), 0, 0); x.globalCompositeOperation = 'source-atop'; x.globalAlpha = .5; x.fillStyle = PAL.night2; x.fillRect(0, 0, W, H); return c; });
  // 灯还没亮的夜坡：第 2 镜的坡，去掉大片明暗，只留轨迹、雪垄、树和杆子，底色一律靛蓝
  const dark = () => keep('dark', () => {
    const c = canvas(W, H), x = c.getContext('2d', {willReadFrequently: true}), s = canvas(54, 96), y = s.getContext('2d'), b = canvas(W, H), z = b.getContext('2d', {willReadFrequently: true}); x.drawImage(night(), 0, 0);
    y.imageSmoothingQuality = 'high'; y.drawImage(night(), 0, 0, 54, 96); z.imageSmoothingQuality = 'high'; z.drawImage(s, 0, 0, W, H);
    const im = x.getImageData(0, 0, W, H), d = im.data, q = z.getImageData(0, 0, W, H).data, N = rgb('night'), I = rgb('night2'), P = rgb('sh2');
    for (let i = 0; i < d.length; i += 4) { const Y = (i / 4 / W) | 0, l = d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11, m = q[i] * .3 + q[i + 1] * .59 + q[i + 2] * .11, k = clamp(.5 + (l - m) / (m + 40) * 1.1 + .1 * Math.sin(Y * .006 + (i / 4 % W) * .002 + 2) - .14 * sst(900, 1900, Y), .1, .86), G = sst(250, 420, Y); for (let n = 0; n < 3; n++) { const snow = k < .5 ? lerp(N[n] * .9, lerp(I[n], P[n], .16), k * 2) : lerp(lerp(I[n], P[n], .16), P[n], (k - .5) * .7); d[i + n] = lerp(lerp(N[n] * .9, P[n], clamp(l / 255 * .6)), snow, G); } }
    x.putImageData(im, 0, 0); return c;
  });
  // 往下再接一截（翻过来的同一片雪），底边化开，盖在她躺的那片坡的上沿
  const EXT = 520, tall = () => keep('tall', () => { const c = canvas(W, H + EXT), x = c.getContext('2d'); x.save(); x.translate(0, 2 * H); x.scale(1, -1); x.drawImage(dark(), 0, H - EXT, W, EXT, 0, H - EXT, W, EXT); x.restore(); x.globalCompositeOperation = 'destination-in'; const q = x.createLinearGradient(0, H, 0, H + EXT); for (let i = 0; i <= 8; i++) q.addColorStop(i / 8, `rgba(0,0,0,${1 - sst(0, 1, i / 8)})`); x.fillStyle = q; x.fillRect(0, 0, W, H + EXT); x.globalCompositeOperation = 'source-over'; x.drawImage(dark(), 0, 0); return c; });
  // 每盏灯管的一块，从第 2 镜的画里抠出来：[灯头 x, y, 光摊 x, y, 半宽, 半高]
  const LAMPS = [[540, 285, 590, 500, 420, 130], [938, 225, 930, 690, 440, 230], [195, 680, 350, 1090, 640, 470]];
  const lit = () => keep('lit', () => LAMPS.map(([hx, hy, px, py, rx, ry]) => { const x0 = Math.max(0, px - rx), y0 = hy - 150, x1 = Math.min(W, px + rx), y1 = Math.min(H, py + ry), c = canvas(x1 - x0, y1 - y0), x = c.getContext('2d'); x.translate(-x0, -y0); const spot = (X, Y, a, b) => { x.save(); x.translate(X, Y); x.scale(1, b / a); const q = x.createRadialGradient(0, 0, 0, 0, 0, a); for (let i = 0; i <= 8; i++) q.addColorStop(i / 8, `rgba(0,0,0,${1 - sst(.45, 1, i / 8)})`); x.fillStyle = q; x.fillRect(-a, -a, 2 * a, 2 * a); x.restore(); };
    spot(px, py, rx, ry); spot(hx, hy, 150, 150); spot((hx + px) / 2, (hy + py) / 2, 150, (py - hy) / 2 + 60); x.globalCompositeOperation = 'source-in'; x.drawImage(night(), 0, 0); return {c, x: x0, y: y0}; }));
  const glow = keep('glow', () => ['lampC', 'lampP', 'lampO'].map(k => { const c = canvas(128, 128), x = c.getContext('2d'), q = x.createRadialGradient(64, 64, 0, 64, 64, 64), v = rgb(k); for (let i = 0; i <= 8; i++) q.addColorStop(i / 8, `rgba(${v},${(1 - i / 8) ** 2})`); x.fillStyle = q; x.fillRect(0, 0, 128, 128); return c; }));
  // 影子的前沿：字和树各伸出一条，先到；中间的空当随后像潮水一样填上。[y, 半高, 比潮水快多少, 是不是树：树的影子越往前越尖]
  const ARMS = [[60, 80, 300], [300, 70, 420], [520, 110, 520], [900, 60, 340], [1090, 190, 560], [1430, 60, 420, 1], [1640, 95, 640, 1], [1800, 60, 460, 1]];
  const shade = keep('shade', () => { const c = canvas(MW, MH), x = c.getContext('2d'); return {c, x, im: x.createImageData(MW, MH)}; });
  function tide(s) {
    const B = rgb('sh2'), {c, x, im} = shade, d = im.data, F0 = -200 + 1930 * Math.pow(clamp(s / .56), 1.2), deep = sst(.12, .6, s), out = clamp(s / .13) ** .8;      // out：影子从画面外长进来，第一格还没有
    for (let j = 0; j < MH; j++) {
      const Y = (j + .5) * 8, wob = 46 * Math.sin(Y * .011 + 1) + 22 * Math.sin(Y * .031 + s * 5); let arm = 0; for (const [y, h, f, tree] of ARMS) { const e = Math.abs(Y - y) / h; if (e < 1.35) arm = Math.max(arm, f * (tree ? 1 - e : 1 - sst(.7, 1.2, e))); }
      for (let i = 0; i < MW; i++) { const X = (i + .5) * 8, D = F0 + arm * out + wob - X - (Y - 960) * .12, a = sst(0, 55, D), k = a * sst(120, 1150, D + 700 * deep) , n = (j * MW + i) * 4; for (let q = 0; q < 3; q++) { const blue = lerp(255, B[q] * 1.08, a); d[n + q] = lerp(blue, [62, 74, 134][q], k); } d[n + 3] = 255; }
    } x.putImageData(im, 0, 0); return c;
  }
  // 她还在笑、缆椅还在走：在画面里的时候每格现画第 1 镜，结尾之后接着往下演
  const now = s => { const c = keep('now', () => canvas(W, H)), g0 = g, v = V3; day(); g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; try { SCN[0].draw(end0() + s, end0(), CUT[1] - LEN + s); } finally { g = g0; V3 = v; } return c; };
  function draw(s) {
    // 最后这一点现画第 2 镜还没开始的那几格：缆椅已经在往前走，过接缝不停
    if (s >= LEN - LIVE) { const u = s - LEN, y = Math.round(980 * (1 - clamp((s - .68) / (LEN - .68))) ** 3); g.save(); SCN[1].back(u); g.save(); g.translate(0, y); SCN[1].front(u); g.restore(); paperGrain(); g.restore(); return; }
    const A = s < .6 ? now(s) : keep('last', () => { const c = canvas(W, H); c.getContext('2d').drawImage(now(.6), 0, 0); return c; }), D = dark(), L = lit(), up = smoother(clamp((s - .26) / .66)), oy = H * up, z = lerp(1.2, 1, sst(.26, .96, s));
    g.save();
    if (up < 1) { g.drawImage(A, 0, oy); if (s > 0) { g.globalCompositeOperation = 'multiply'; g.imageSmoothingEnabled = true; g.drawImage(tide(s), 0, oy, W, H); g.globalCompositeOperation = 'source-over'; } }
    if (up > 0) {
      // 远处的坡从上面接下来，和她躺的这片是同一面坡，接的地方化开
      g.save(); g.translate(W / 2, oy); g.scale(z, z); g.translate(-W / 2, -H); const all = sst(ON[2], LEN - LIVE, s); if (all < 1) g.drawImage(up < 1 ? tall() : D, 0, 0);
      LAMPS.forEach(([hx, hy, px, py, rx, ry], i) => { const t = s - ON[i]; if (t < 0) return; const a = sst(-.03, .03, t), pop = Math.exp(-t * 16) * clamp(t * 60 + .4); if (all < 1) { g.globalAlpha = a; g.drawImage(L[i].c, L[i].x, L[i].y); } if (pop < .02) return; g.globalCompositeOperation = 'lighter'; g.globalAlpha = .75 * pop; g.drawImage(glow[i], hx - 230, hy - 230, 460, 460); g.globalAlpha = .5 * pop; g.drawImage(glow[i], px - rx * .8, py - ry * .8, rx * 1.6, ry * 1.6); g.globalCompositeOperation = 'source-over'; });
      if (all > 0) { g.globalAlpha = all; g.drawImage(night(), 0, 0); } g.restore(); g.globalAlpha = 1;
    }
    const rise = 1 - (1 - clamp((s - .68) / (LEN - .68))) ** 3; if (rise > 0) { const y = Math.round(980 * (1 - rise)), k = sst(ON[2], ON[2] + .1, s); g.drawImage(k < 1 ? legsDark() : legs(), 0, y); if (k > 0 && k < 1) { g.globalAlpha = k; g.drawImage(legs(), 0, y); g.globalAlpha = 1; } }
    const gr = sst(.3, .9, s); if (gr > .02) paperGrain(gr); g.restore();
  }
  link(0, {len: LEN, cam: s => keep('cam', () => pinned(0, () => [0, 0, 0]))(s), draw, moments: () => [['l0_shadow', '影子从左往右漫过雪坡', 0, .56], ['l0_rise', '镜头升起', .26, .92], ['l0_lamp1', '远处的青灯亮', ON[0]], ['l0_lamp2', '粉灯亮', ON[1]], ['l0_lamp3', '近处的橙灯亮', ON[2]], ['l0_legs', '板和手套抬进来', .68, LEN, {who: 'hero'}]]});
})();
