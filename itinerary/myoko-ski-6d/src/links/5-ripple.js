// 第 6 镜 → 第 7 镜：水纹拉长，变成白绸上的弯线（1.1 秒）
// 贯穿的东西：水面上那几道长弧。镜头往水面压下去，隧道口和人从四边退出画；弧还在原地拉长。
//   山的倒影被水纹横着拉成越来越细的丝，颜色退进白里，剩下倒影里那片暖白的天，天就成了绸；
//   镜头再抬到绸的角度，弧弯成绸上那束 S 线，匠人、绷架、后面的主角从四边进来。
// 弧和 S 线都是按两镜自己的镜头投影出来的，中间一点一点对着走：近的一头对近的一头，远的对远的。
(() => {
  const K = 5, LEN = 1.1, N = 64;
  const sst = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
  const dur = () => CUT[K + 1] - CUT[K] - GAP[K], dur7 = () => CUT[K + 2] - CUT[K + 1] - (GAP[K + 1] || 0);
  // ---- 第 7 镜的第一格，存成图 ----
  const store = {}, canvas = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
  // 两镜自己都在最后盖一层纸纹。存图的时候把那一层拦下来，等镜头变换都做完了再盖，纸纹就不会跟着图放大、变软
  const paper = () => { if (!store.paper) { const old = g; g = {save() {}, restore() {}, setTransform() {}, drawImage: c => { store.paper = c; }}; try { paperGrain(); } finally { g = old; } } return store.paper; };
  const bare = (c, fn) => { const x = c.getContext('2d', {willReadFrequently: false}), P = paper(), old = g; x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.drawImage = function (im, ...a) { if (im !== P) CanvasRenderingContext2D.prototype.drawImage.call(this, im, ...a); }; g = x; try { x.save(); fn(); x.restore(); } finally { g = old; delete x.drawImage; } return c; };
  const shotOf = (key, fn) => store[key] || (store[key] = bare(canvas(), fn));
  const silk = () => shotOf('silk', () => SCN[K + 1].draw(0, dur7(), CUT[K + 1]));
  // 同一格，绸上的花和线先拿掉，只剩一匹空绸：绸的范围里，不是红、不是手、不是深色的地方都换成绸的底色
  const plain = () => shotOf('plain', () => {
    const m = canvas(), x = m.getContext('2d'), c0 = [250, 246, 238];
    x.fill(sheet([1, 0, 0, 1, 0, 0])); const M = x.getImageData(0, 0, W, H).data; g.drawImage(silk(), 0, 0); const im = g.getImageData(0, 0, W, H), d = im.data, fi = new ImageData(new Uint8ClampedArray(d), W, H), F = fi.data; for (let n = 3; n < F.length; n += 4) F[n] = 0;
    for (let n = 0; n < d.length; n += 4) { if (!M[n + 3]) continue; const warm = d[n] - d[n + 2], l = d[n] * .3 + d[n + 1] * .6 + d[n + 2] * .1, k = M[n + 3] / 255 * sst(62, 40, warm) * sst(95, 125, l) * ((n / 4 % W) < 750 && n / 4 / W > 600 && n / 4 / W < 685 && l < 152 ? 0 : 1); if (n / 4 % W < 760 && n / 4 / W < 960 && n / 4 / W > 600) F[n + 3] = l < 152 && n / 4 / W < 685 || warm > 45 && n / 4 % W < 530 ? 255 * sst(.5, 1, M[n + 3] / 255) : 0; for (let e = 0; e < 3; e++) d[n + e] += (c0[e] - d[n + e]) * k; }
    g.putImageData(im, 0, 0); store.fore = canvas(); store.fore.getContext('2d').putImageData(fi, 0, 0); });      // fore：压在绸上的手和靴子，软影和线画完再盖回去

  // ---- 弧：和 5-tunnel.js 里 slopes 的那股长波同一个式子，解出每道波峰离指尖多远 ----
  const V6 = {eye: [.02, .66, 0], at: [-.8, .28, 9], fov: 56}, TOUCH = [-.3, 0, 2.62];
  function arcs(u) {
    const d = u - 2.7, w = 15 * (u - 1.5) - 12 * (d - .5), long = 1 - .76 * sst(2.8, 4.5, u), out = [], n0 = Math.ceil((-w + .6 - Math.PI / 2) / TAU);
    view3(V6);
    for (let n = n0, k = 0; k < 40 && out.length < 6; n++, k++) {
      const r = Math.exp((n * TAU + Math.PI / 2 - .6 + w) / 52 / long) - 1; if (r < .5) continue;
      const p = [], q = []; for (let i = 0; i <= 160; i++) { const a = Math.PI * (1.02 - 1.04 * i / 160), s = P3([TOUCH[0] + r * Math.cos(a), 0, TOUCH[2] + r * Math.sin(a)]); if (s[0] > 380 && s[0] < 1180) q.push(s); }
      if (q.length < 2) continue; for (let i = 0, j = 0; i <= N; i++) { const x = lerp(440, 1120, i / N); while (j < q.length - 2 && q[j + 1][0] < x) j++; const f = (x - q[j][0]) / (q[j + 1][0] - q[j][0] || 1); p.push([x, lerp(q[j][1], q[j + 1][1], f)]); }
      out.push(p);
    }
    return out.reverse();                 // 远的在前
  }
  // ---- 绸上那六道弯线：和 6-silk.js 的 line、lift 同一个式子 ----
  const V7 = {eye: [.02, 1.52, -.2], at: [.02, .93, 1.6], fov: 50};
  const KEY = [[.2, -.02], [.62, .1], [1.0, -.075], [1.5, .1], [2.1, -.13], [2.75, .13], [3.45, -.13], [4.2, .12], [5.0, -.1], [5.7, .1]], A = [-.108, -.077, -.05, .034, .058, .09], B = [-.064, -.05, -.036, .036, .05, .064];
  const mid = l => { let i = 0; while (i < KEY.length - 2 && l > KEY[i + 1][0]) i++; return lerp(KEY[i][1], KEY[i + 1][1], ease(clamp((l - KEY[i][0]) / (KEY[i + 1][0] - KEY[i][0])))); };
  const cloth = (a, l) => { view3(V7); const C = Math.cos(.27), S = Math.sin(.27), d = l - 1.25; return P3([-.34 + a * C + l * S, .82 + (d > 0 ? .036 : .06) * d * d - .02 * (1 - (a / .33) ** 2), l * C - a * S]); };
  const sheet = m => { const E = store.edge || (store.edge = [-1, 1].map(q => Array.from({length: 60}, (_, i) => cloth(q * .322, .4 + 4.9 * (i / 59) ** 2)))), p = new Path2D(); for (const v of [...E[0], ...[...E[1]].reverse()]) p.lineTo(...on(m, v)); p.closePath(); return p; };
  const curves = () => store.curves || (store.curves = (() => { return A.map((_, i) => Array.from({length: N + 1}, (_, j) => {
    const l = .62 * Math.pow(4.6 / .62, j / N), m = sst(1.7, 2.8, l), a = mid(l) + lerp(A[i], B[i], m) * (1 + .2 * Math.sin(l * 4.3 + 1) * (1 - m)); return cloth(a, l); })); })());

  // ---- 镜头 ----  两镜各一个平面上的变换：[焦点落在画面哪, 图上的焦点, 横放大, 竖放大, 转多少]
  const mat = (to, from, sx, sy, a) => { const c = Math.cos(a), s = Math.sin(a); return [sx * c, sy * s, -sx * s, sy * c, to[0] - sx * (c * from[0] - s * from[1]), to[1] - sy * (s * from[0] + c * from[1])]; };
  const on = (m, p) => [m[0] * p[0] + m[2] * p[1] + m[4], m[1] * p[0] + m[3] * p[1] + m[5]];
  const POOL = [708, 1130], HOLD = .1, FULL = .5;      // 倒影里那半个圆：圆心在水线上 (708, 985)，半径 325 × 320；左边被石台和靴子挡住
  const down = s => { const a = s / FULL, z = Math.exp(2.25 * a * a), k = sst(0, FULL, s); return mat([lerp(POOL[0], 560, k), lerp(POOL[1], 1000, k)], POOL, z, z * (1 + .3 * k), 0); };
  const F7 = [520, 1300], up = s => { const b = smoother(clamp((s - .24) / (LEN - .24))), r = 1 - b, z = Math.exp(1.1 * r); return mat([lerp(560, F7[0], b), lerp(1000, F7[1], b)], F7, z, z * (1 + .1 * r), .62 * r * r); };
  const pool = m => { const p = new Path2D(), put = (x, y) => { const q = on(m, [x, y]); p.lineTo(q[0], q[1]); }; for (const q of [[468, 1212], [462, 1160], [440, 1125], [548, 1012], [560, 990]]) put(...q); put(1030, 988); for (let i = 0; i <= 48; i++) { const a = i / 60 * Math.PI; put(708 + 325 * Math.cos(a), 988 + 316 * Math.sin(a)); } put(500, 1236); p.closePath(); return p; };

  // ---- 倒影化成白 ----  只算水里那半个圆：山的倒影横着拉长，被水纹切成一层层越来越细的丝，丝也慢慢淡掉；天本来就是暖白，不动
  const BX = 430, BY = 980, BW = 620, BH = 340, NT = Float32Array.from({length: 4096}, (_, i) => rnd(i, 5.7)), WHITE = [250, 246, 238];
  const n1 = v => { const i = Math.floor(v), f = v - i, q = f * f * (3 - 2 * f); return NT[i & 4095] * (1 - q) + NT[i + 1 & 4095] * q; };
  const area = () => { if (store.area) return store.area; const c = canvas(), x = c.getContext('2d'), m = new Float32Array(BW * BH); x.fill(pool([1, 0, 0, 1, 0, 0])); const a = x.getImageData(BX, BY, BW, BH).data;
    for (let j = 0; j < BH; j++) for (let i = 0; i < BW; i++) { const px = i + BX, py = j + BY, e = Math.hypot((px - 708) / 325, (py - 988) / 316); m[j * BW + i] = a[(j * BW + i) * 4 + 3] / 255 * sst(1.0, .9, e + .05 * (n1(py * .22) - .5)) * sst(986, 1000, py); }
    const t = store.thread = new Float32Array(BW * BH); for (let j = 0; j < BH; j++) { const row = n1((j + 40) * .16 * (1 + .6 * (1 - j / BH)) + 11) * .62 + n1(j * .5 + 90) * .38; for (let i = 0; i < BW; i++) t[j * BW + i] = row + .3 * (n1(i * .012 + j * .37 + 700) - .5); }
    return store.area = m; };
  function melt(src, p, s) {      // p：0 原样，1 全白
    const live = src === store.tback, key = live ? 'px0' : 'px1', px = !live && store[key] || src.getContext('2d').getImageData(BX, BY, BW, BH).data; if (!live) store[key] = px;
    const o = store.melt || (store.melt = document.createElement('canvas')); if (!store.mi) { o.width = BW; o.height = BH; store.mi = o.getContext('2d').createImageData(BW, BH); }
    const d = store.mi.data, m = area(), th = store.thread, pull = 1 / (1 + 3.2 * p), cx = 735 - BX;
    for (let j = 0, n = 0; j < BH; j++) {
      const sway = (n1(j * .09 + s * 2.2 + 300) - .5) * 60 * p;
      for (let i = 0; i < BW; i++, n += 4) {
        const w = m[j * BW + i]; if (w <= 0) { d[n + 3] = 0; continue; }
        const q = p * w, x = cx + (i - cx) * lerp(1, pull, w) + sway * w, a = clamp(x, 0, BW - 1) | 0, k = (j * BW + a) * 4, t = th[j * BW + i], wipe = sst(t - .1, t + .06, q * 1.25 - .1), f = Math.max(wipe, .75 * q * q);
        d[n] = px[k] + (WHITE[0] - px[k]) * f; d[n + 1] = px[k + 1] + (WHITE[1] - px[k + 1]) * f; d[n + 2] = px[k + 2] + (WHITE[2] - px[k + 2]) * f; d[n + 3] = 255 * w;
      }
    }
    o.getContext('2d').putImageData(store.mi, 0, 0); return o;
  }

  // 人单独走一层：同一格画两遍，有她、没有她，两张不一样的地方就是她和她的倒影
  function herLayer(full, back, key) {
    const c = store[key] || (store[key] = canvas()), x = c.getContext('2d'), a = full.getContext('2d').getImageData(0, 0, W, H), p = new Uint32Array(a.data.buffer), q = new Uint32Array(back.getContext('2d').getImageData(0, 0, W, H).data.buffer);
    for (let n = 0; n < p.length; n++) if (p[n] === q[n]) p[n] = 0; x.putImageData(a, 0, 0); return c;
  }
  // 镜头从她右手边、贴着水面过去：她差不多还是原来大小，往左滑出画，脸不进特写。GONE 秒以后画里没有她
  const GONE = .27, aside = s => { const q = s / GONE, z = 1 + .16 * q * q; return [z, 0, 0, z, 640 * (1 - z) - 860 * Math.pow(q, 2.3), 1150 * (1 - z)]; };

  function draw(s) {
    const d = dur();
    if (s <= 0) return SCN[K].draw(d, d, CUT[K] + d);
    if (s >= LEN) return SCN[K + 1].draw(0, dur7(), CUT[K + 1]);
    const m5 = down(s), m7 = up(s), wet = s < FULL; let her = null; const inside = wet ? pool(m5) : sheet(m7);
    if (wet) {      // 第 6 镜接着往下演 0.1 秒，推快了就用最后那一格往前推。刚起步只放大一点点，不做平滑，钢板的颗粒才不会一下子变软
      const at = Math.min(s, HOLD), live = s < HOLD, one = (key, empty) => { const f = () => { g.clearRect(0, 0, W, H); SCN[K].draw(d + at, d, CUT[K] + d, empty); }; return live ? bare(store['t' + key] || (store['t' + key] = canvas()), f) : shotOf(key, f); };
      const t = one('back', 1); if (s < GONE) { const f = one('full'); her = live ? herLayer(f, t, 'herT') : store.her || herLayer(f, t, 'her'); }
      const p = sst(.03, .4, s); g.save(); g.setTransform(...m5); g.imageSmoothingEnabled = s > .12; g.drawImage(t, 0, 0); g.imageSmoothingEnabled = true; if (p > 0) g.drawImage(melt(t, p, s), BX, BY); g.restore();
    } else { g.fillStyle = PAL.eve2; g.fillRect(0, 0, W, H); }
    // 水已经全白了，换成绸：先是一匹空的，线到了位，花的线稿才显出来
    const on7 = sst(.36, .45, s);
    if (on7 > 0) { g.save(); if (wet) g.clip(inside); g.globalAlpha = on7; g.setTransform(...m7); g.drawImage(plain(), 0, 0); const k = sst(.66, .98, s); if (k > 0) { g.globalAlpha = k; g.drawImage(silk(), 0, 0); } g.restore(); }
    // 那六道线：从弧走到弯线
    const e = smoother(clamp((s - .16) / .56)), show = sst(0, .12, s) * (1 - sst(LEN - .32, LEN - .06, s)), P = arcs(d + Math.min(s, HOLD) + Math.max(0, s - HOLD) * .4), Q = curves(), z = Math.hypot(m7[0], m7[1]), z5 = Math.hypot(m5[0], m5[1]);
    // 六道线当成一束：每个点上，这一束横着指向哪、各线在束里排第几，两头各记一份再对着走。束转方向，次序不变，线和线不会交叉
    const frame = S => S[0].map((_, j) => [0, 1].map(k => S.reduce((a, l) => a + l[j][k], 0) / 6)), across = S => S[0].map((v, j) => Math.atan2(S[5][j][1] - v[1], S[5][j][0] - v[0]));
    const SA = Q.map((_, i) => P[Math.min(i, P.length - 1)].map(v => on(m5, v))), SB = Q.map(q => q.map(v => on(m7, v))), CA = frame(SA), CB = frame(SB), TA = across(SA), TB = across(SB), CC = CA.map((v, j) => [lerp(v[0], CB[j][0], e), lerp(v[1], CB[j][1], e)]), TC = TA.map((a, j) => a + Math.atan2(Math.sin(TB[j] - a), Math.cos(TB[j] - a)) * e);
    const L = Q.map((_, i) => CC.map((c, j) => { const f = (S, C, T) => { const x = S[i][j][0] - C[j][0], y = S[i][j][1] - C[j][1]; const p = Math.cos(T[j]), q = Math.sin(T[j]); return [x * p + y * q, y * p - x * q]; }, a = f(SA, CA, TA), b = f(SB, CB, TB), u = lerp(a[0], b[0], e), v = lerp(a[1], b[1], e), t = [Math.cos(TC[j]), Math.sin(TC[j])]; return [c[0] + u * t[0] - v * t[1], c[1] + u * t[1] + v * t[0]]; }));
    g.save(); g.clip(inside); if (wet && on7 > 0) g.clip(sheet(m7)); g.lineCap = g.lineJoin = 'round';
    // 绸的起伏：每道线下面一片软影，跟着线弯；一道斜的柔光从左下滑到右上
    const body = sst(.2, .4, s) * (1 - sst(.68, .98, s));
    if (body > 0) {      // 在四分之一大的小图上叠好，再一次盖上去
      const gap = lerp(300, 120 * z / 1.6, e), c = store.soft || (store.soft = Object.assign(document.createElement('canvas'), {width: W / 4, height: H / 4})), x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.clearRect(0, 0, W, H); x.setTransform(.25, 0, 0, .25, 0, 0); x.strokeStyle = PAL.sh1; x.lineCap = x.lineJoin = 'round';
      for (const i of [0, 2, 3, 5]) for (let h = 0; h < 7; h++) { x.globalAlpha = .062 * (i % 3 ? .8 : 1); x.lineWidth = gap * (1 - h * .135); x.beginPath(); for (let j = 0; j <= N; j += 2) x.lineTo(L[i][j][0] + gap * .16, L[i][j][1] + gap * (.5 - .04 * h)); x.stroke(); }
      const l = lerp(-500, 1500, clamp((s - .28) / .6)), G = x.createLinearGradient(l - 260, 1100, l + 260, 760); G.addColorStop(0, 'rgba(255,253,246,0)'); G.addColorStop(.5, 'rgba(255,253,246,.85)'); G.addColorStop(1, 'rgba(255,253,246,0)'); x.globalAlpha = 1; x.fillStyle = G; x.fillRect(0, 0, W, H);
      g.globalAlpha = body; g.drawImage(c, 0, 0, W, H);
    }
    g.fillStyle = mixc(hex(PAL.steel2), hex(PAL.sh2), sst(.08, .4, s)); g.globalAlpha = show * lerp(.45, .95, sst(.1, .4, s));
    L.forEach((p, i) => {      // 近处粗、远处细，手挤的线有轻有重
      const w0 = lerp(Math.min(24, 7 * z5) * lerp(.55, 1.35, i / 5), 2.5 * z, e), A1 = [], B1 = []; for (let j = 0; j <= N; j++) { const a = p[Math.max(0, j - 1)], b = p[Math.min(N, j + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, w = w0 / 2 * lerp(1.5, .45, j / N) * (.72 + .56 * n1(j * .17 + i * 37)), nx = -(b[1] - a[1]) / l * w, ny = (b[0] - a[0]) / l * w; A1.push([p[j][0] + nx, p[j][1] + ny]); B1.push([p[j][0] - nx, p[j][1] - ny]); }
      const side = S => { g.lineTo(S[0][0], S[0][1]); for (let j = 1; j < N; j++) g.quadraticCurveTo(S[j][0], S[j][1], (S[j][0] + S[j + 1][0]) / 2, (S[j][1] + S[j + 1][1]) / 2); g.lineTo(S[N][0], S[N][1]); }; g.beginPath(); side(A1); side(B1.reverse()); g.fill(); });
    if (on7 > 0) { g.globalAlpha = on7; g.setTransform(...m7); g.drawImage(store.fore, 340, 600, 420, 360, 340, 600, 420, 360); }
    g.restore(); if (her) { g.save(); g.setTransform(...aside(s)); g.drawImage(her, 0, 0); g.restore(); } paperGrain();
  }
  link(K, {len: LEN, cam: s => { const a = SCN[K].cam(dur(), dur()), b = SCN[K + 1].cam(0, dur7()), k = smoother(s / LEN); return a.map((v, i) => lerp(v, b[i], k)); }, draw,
    moments: () => [['l5_dive', '镜头往水面压下去', 0, .5], ['l5_turn', '水面变成白绸', .3], ['l5_rise', '镜头抬到绸的角度，匠人进画', .5, LEN]]});
})();
