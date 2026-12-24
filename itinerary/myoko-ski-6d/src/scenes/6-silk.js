// 第 7 镜：和服工坊，染振袖。静帧：u = 2.6
// 一匹白绸撑在半空，从近处斜着铺向远处。绸面是一个高度函数，花样先在平铺的绸上画好（一米 1800 像素），再逐像素照镜头铺上去、按光算明暗，烘焙一次。
// 正在染的只有一格：两条白线之间那一道（活格）。每个像素存好「颜色几秒漫到这里」，每帧只重算这一小块，所以颜色真的是从刷子尖漫出去的。
(() => {
  const VIEW = {eye: [.02, 1.52, -.2], at: [.02, .93, 1.6], fov: 50}, SUN = [.8, .95, .62];   // 主光：右后方一排纸窗
  const TH = .27, SN = Math.sin(TH), CS = Math.cos(TH), OX = -.34, HW = .33, L0 = .4, L1 = 5.3;    // 绸的走向、半宽、从哪到哪（米）
  const sst = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; };
  const C3 = h => hex(h).slice(0, 3), mx = (a, b, k) => [0, 1, 2].map(i => a[i] + (b[i] - a[i]) * k), css = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
  const V = C3(PAL.verm), WI = C3(PAL.wist), LE = C3(PAL.leaf), OR = C3(PAL.lampO), SILK = C3(PAL.silk), PAPER = C3(PAL.paper), ROSE = C3(PAL.rose), DK = C3(PAL.eve2);
  // 噪声
  const NT = Float32Array.from({length: 65536}, (_, i) => rnd(i, 7.3) * 2 - 1);
  const ns = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let p = x - i, q = y - j; p = p * p * (3 - 2 * p); q = q * q * (3 - 2 * q); const a = (j & 255) << 8, b = ((j + 1) & 255) << 8, m = i & 255, n = (i + 1) & 255, c = NT[a | m] + (NT[a | n] - NT[a | m]) * p; return c + (NT[b | m] + (NT[b | n] - NT[b | m]) * p - c) * q; };

  // ---- 绸 ----  a 横着（右正），l 顺着绸长
  const toXZ = (a, l) => [OX + a * CS + l * SN, l * CS - a * SN], toAL = (x, z) => [(x - OX) * CS - z * SN, (x - OX) * SN + z * CS];
  const STEP = .17, stick = l => { const q = (l - .06) / STEP; return q - Math.round(q); };          // 离最近一根伸子多远（−.5 到 .5）
  function lift(a, l) {                                                                         // 绸面多高：中间垂、远处挂高；两根伸子之间微微塌下去
    const d = l - 1.25, e = a / HW, s = stick(l);
    return .82 + (d > 0 ? .036 : .06) * d * d - .02 * (1 - e * e) - .0045 * Math.cos(TAU * s + Math.PI) * -1 * (.35 + .65 * e * e) + .006 * Math.sin(l * 5.1 + a * 4 + .6) + .003 * Math.sin(a * 21 + l * 3);
  }
  const at = (a, l, up = 0) => { const [x, z] = toXZ(a, l); return [x, lift(a, l) + up, z]; };
  const edge = l => HW - .0048 * (1 - Math.cos(TAU * stick(l))) / 2;                            // 伸子的针把边拉出去，中间缩回来

  // ---- 弯线 ----  和雪坡上的 S 弯一样：一个接一个、大小不一的弯。x = mid(l)
  const KEY = [[.2, -.02], [.62, .1], [1.0, -.075], [1.5, .1], [2.1, -.13], [2.75, .13], [3.45, -.13], [4.2, .12], [5.0, -.1], [5.7, .1]];
  const mid = l => { let i = 0; while (i < KEY.length - 2 && l > KEY[i + 1][0]) i++; return lerp(KEY[i][1], KEY[i + 1][1], ease(clamp((l - KEY[i][0]) / (KEY[i + 1][0] - KEY[i][0])))); };
  const NEAR = [-.108, -.077, -.05, .034, .058, .09], FARO = [-.064, -.05, -.036, .036, .05, .064];
  const line = (i, l) => mid(l) + lerp(NEAR[i], FARO[i], sst(1.7, 2.8, l)) * (1 + .2 * Math.sin(l * 4.3 + 1) * (1 - sst(1.7, 2.8, l))) + .004 * ns(l * 6, i * 9 + 3);
  const LIVE = 2;                                                                              // 活格是第 2 条线和第 3 条线之间
  const LANE = [[mx(WI, DK, .15), 1.16], [mx(WI, ROSE, .55), 1.02], null, [mx(V, OR, .55), 1.2], [LE, .98]];

  // ---- 平铺着画花样 ----  c 画在哪，S 一米几像素，l0 从哪开始；live 是活格的遮罩
  function pattern(S, l0, l1) {
    const w = Math.round(HW * 2 * S), h = Math.round((l1 - l0) * S), k = canvas(w, h), c = k.getContext('2d', {willReadFrequently: true}), m = canvas(w, h), q = m.getContext('2d', {willReadFrequently: true});
    const X = a => (a + HW) * S, Y = l => (l - l0) * S, LW = .0026 * S; c.fillStyle = css(SILK); c.fillRect(0, 0, w, h);
    c.lineCap = c.lineJoin = q.lineCap = q.lineJoin = 'round';
    const trace = (x, p, shut = true) => { x.beginPath(); p.forEach((v, i) => i ? x.lineTo(X(v[0]), Y(v[1])) : x.moveTo(X(v[0]), Y(v[1]))); if (shut) x.closePath(); };
    // 防染糊的线：手挤的，有粗有细。染过的地方是一道白，没染的是一道微微鼓起的白线带着蓝影
    function paste(p, dyed, wd = 1, seed = 1) {
      const go = (col, dx, dy, ex) => { c.strokeStyle = col; for (let i = 0; i < p.length - 1; i++) { c.lineWidth = LW * (wd.call ? wd(p[i][1]) : wd) * (.82 + .3 * ns(i * .23, seed)) + ex; c.beginPath(); c.moveTo(X(p[i][0]) + dx, Y(p[i][1]) + dy); c.lineTo(X(p[i + 1][0]) + dx, Y(p[i + 1][1]) + dy); c.stroke(); } };
      if (!dyed) go(css(C3(PAL.sh2)), -LW * .5, -LW * .55, LW * .35); go(css(dyed ? PAPER : [255, 253, 247]), 0, 0, 0);
    }
    // 染一格：颜色从 b 端浓到 e 端淡（晕染），碰到线的地方积得深一点
    function cell(p, col, b, e, {deep = .3, pale = .5, dyed = true, wd = 1, seed = 1, pool = .5, shut = true} = {}) {
      c.save(); trace(c, p); c.clip(); c.fillStyle = css(SILK); trace(c, p); c.fill();
      if (dyed) {
        const G = c.createLinearGradient(X(b[0]), Y(b[1]), X(e[0]), Y(e[1])), D = mx(col, mx(DK, V, .5), deep * .8), P = mx(col, SILK, pale);
        G.addColorStop(0, css(D)); G.addColorStop(.38, css(mx(col, D, .12))); G.addColorStop(.72, css(mx(col, P, .55))); G.addColorStop(1, css(P)); c.fillStyle = G; trace(c, p); c.fill();
        for (const [lw, al] of [[11, .07], [6, .1], [3.4, .2]]) { c.strokeStyle = css(mx(col, D, .75), al * pool * 2); c.lineWidth = LW * lw; trace(c, p); c.stroke(); }
      }
      c.restore(); if (shut) paste([...p, p[0]], dyed, wd, seed); q.fillStyle = '#000'; trace(q, p); q.fill();
    }
    // 一朵花的坐标：转 rot、压扁 sq（侧着开）
    const frame7 = (a, l, rot, sq) => (r, t) => { const x = Math.cos(t) * r, y = Math.sin(t) * r * sq, s = Math.sin(rot), k = Math.cos(rot); return [a + x * k - y * s, l + x * s + y * k]; };
    // 牡丹：花瓣宽、边上起皱有缺口，外圈大里圈小，一瓣一个样
    function peony(a, l, r, col, seed, dyed, {rot = 0, sq = .86, col2 = col} = {}) {
      const F = frame7(a, l, rot, sq), ring = [[8, 1, .3, .62], [7, .79, .2, .66], [6, .58, .12, .7], [5, .38, .04, .8]];
      ring.forEach(([n, R, r0, half], j) => {
        const off = rnd(seed, j) * TAU, order = Array.from({length: n}, (_, i) => i).sort((x, y) => rnd(x, seed + j) - rnd(y, seed + j));
        for (const i of order) {
          const s = seed * 31 + j * 11 + i, t = off + (i + .28 * (rnd(s) - .5)) / n * TAU, w = half * (.92 + .32 * rnd(s, 2)), L = r * R * (.88 + .22 * rnd(s, 3)), B = r * r0, p = [], N = 26, lobes = 2 + Math.floor(rnd(s, 4) * 2.6), ph = rnd(s, 5) * TAU;
          for (let u = 0; u <= N; u++) { const e = u / N * 2 - 1, ae = Math.abs(e), env = Math.pow(1 - Math.pow(ae, 3.2), .55); p.push(F(B + (L - B) * env * (1 - .075 * Math.pow(Math.abs(Math.sin(e * lobes * 1.7 + ph)), .5 + 2) - .03 * ns(e * 5, s)), t + w * e * (1 - .18 * env * ae))); }
          for (let u = 1; u < 6; u++) { const e = 1 - u / 3; p.push(F(B * (.75 + .25 * Math.abs(e)), t + w * e * .8)); }
          const dy = typeof dyed === 'function' ? dyed(j, i, t) : dyed; cell(p, mx(col, col2, j / 3 * .8 + .2 * rnd(s, 6)), F(B * .9, t), F(L, t + (rnd(s, 7) - .5) * .5), {deep: .34 + .2 * rnd(s, 8), pale: j === 3 ? .2 : .3 + .35 * rnd(s, 9), dyed: dy, seed: s});
          if (dy) for (let v = -2; v <= 2; v++) { c.strokeStyle = css(mx(col, mx(DK, V, .4), .4), .3); c.lineWidth = LW * .42; trace(c, Array.from({length: 7}, (_, u) => F(B + (L - B) * (.1 + (.5 + .16 * rnd(s, v + 20)) * u / 6), t + w * v * .19 * (.55 + .45 * u / 6) + .03 * ns(u * .6, s + v))), false); c.stroke(); }   // 瓣上的细筋
        }
      });
      const inn = typeof dyed === 'function' ? dyed(3, 0, 0) : dyed;
      for (let i = 0; i < 17; i++) { const t = i / 17 * TAU + rnd(i, seed) * .3, R = r * (.09 + .1 * rnd(i, seed + 1)), p = F(R, t); paste([F(r * .02, t), F(R * .6, t + .1), p], inn, .55, i); c.fillStyle = css(inn ? PAPER : C3(PAL.sh1)); c.beginPath(); c.arc(X(p[0]), Y(p[1]), LW * (.9 + .5 * rnd(i, 4)), 0, TAU); c.fill(); }
    }
    // 菊：细长的瓣，三层，长短不齐，瓣尖圆
    function kiku(a, l, r, col, col2, seed, dyed, {rot = 0, sq = .8} = {}) {
      const F = frame7(a, l, rot, sq);
      [[21, 1, .3], [17, .76, .22], [12, .52, .1]].forEach(([n, R, r0], j) => { for (let i = 0; i < n; i++) {
        const s = seed * 17 + j * 40 + i, t = (i + .35 * (rnd(s) - .5) + j * .5) / n * TAU, L = r * R * (.86 + .2 * rnd(s, 2)), B = r * r0, wd = r * R * 2.5 / n * (.95 + .3 * rnd(s, 5)), bend = (rnd(s, 3) - .5) * .28, p = [];
        for (let u = 0; u <= 18; u++) { const e = u / 18 * 2 - 1, d = 1 - Math.abs(e), R2 = B + (L - B) * Math.pow(Math.sin(d * Math.PI / 2), .8), half = wd * Math.sign(e) * Math.pow(1 - Math.pow(d, 5), .6) * (.45 + .55 * Math.sin(d * Math.PI * .72)); p.push(F(Math.hypot(R2, half), t + bend * (R2 - B) / r + Math.atan2(half, R2))); }
        const dy = typeof dyed === 'function' ? dyed(j, i, t) : dyed; cell(p, mx(col, col2, j / 2), F(B, t), F(L, t + bend), {deep: .3, pale: .5 + .35 * rnd(s, 6), dyed: dy, wd: .8, seed: s, pool: .35});
      } });
      for (let i = 0; i < 11; i++) { const p = F(r * .13 * Math.sqrt(rnd(i, seed)), i * 2.4); c.fillStyle = css(dyed ? PAPER : C3(PAL.sh1)); c.beginPath(); c.arc(X(p[0]), Y(p[1]), LW * .9, 0, TAU); c.fill(); }
    }
    // 牡丹叶：一个柄上三裂，叶脉留白
    function leaf(a, l, r, rot, col, seed, dyed) {
      const F = frame7(a, l, rot, 1);
      for (const [d, k] of [[-.8, .72], [.84, .68], [.02, 1.12]]) { const p = [], L = r * k, wd = .2 + .05 * rnd(seed, d); for (let u = 0; u <= 30; u++) { const e = u / 30 * 2 - 1, z = 1 - Math.abs(e), y = Math.sign(e) * Math.sin(Math.pow(z, .8) * Math.PI) * wd * L * (1 + .09 * Math.sin(z * 9 + seed + (e > 0 ? 1 : 0))), x = L * z; p.push(F(Math.hypot(x, y), d + Math.atan2(y, x + 1e-6) + .16 * z)); }
        cell(p, mx(col, DK, .1 + .15 * rnd(seed, d + 2)), F(0, 0), F(L, d + .1), {deep: .35, pale: .3 + .3 * rnd(seed, d + 3), dyed, wd: .85, seed: seed + d}); const vein = Array.from({length: 9}, (_, u) => F(L * .9 * u / 8, d + .16 * u / 8)); paste(vein, dyed, .55, seed);
        for (let v = 1; v < 4; v++) for (const s of [-1, 1]) paste([0, .5, 1].map(u => F(L * (.2 * v + .14 * u), d + .03 * v + s * u * (.3 - .035 * v))), dyed, .4, v); }
    }
    // 小花：五瓣，撒在水边
    function plum(a, l, r, col, seed, dyed) { const F = frame7(a, l, seed, .9); for (let i = 0; i < 5; i++) { const t = i / 5 * TAU, R = r * (.92 + .16 * rnd(i, seed)), o = F(R * .56, t), p = Array.from({length: 18}, (_, u) => { const e = u / 18 * TAU; return [o[0] + Math.cos(e) * R * .43 * (1 + .06 * ns(u * .7, seed + i)), o[1] + Math.sin(e) * R * .41]; }); cell(p, col, F(0, 0), F(R, t), {deep: .1, pale: .6, dyed, wd: .75, seed: i}); } for (let i = 0; i < 8; i++) paste([F(0, 0), F(r * .3, i / 8 * TAU)], dyed, .4, i); }

    // 流水：五道，各染到不同的地方；活格空着，另记在遮罩里
    const run = (i, a0, a1) => { const n = Math.max(2, Math.ceil((a1 - a0) / .012)); return Array.from({length: n + 1}, (_, u) => { const l = a0 + (a1 - a0) * u / n; return [line(i, l), l]; }); }, A = Math.max(l0 - .05, .3), Z = l1 + .02;
    LANE.forEach((v, i) => {
      if (!v) { q.fillStyle = '#fff'; trace(q, [...run(i, A, Z), ...run(i + 1, A, Z).reverse()]); q.fill(); return; }
      const [col, front] = v; if (front <= A) return; c.save(); trace(c, [...run(i, A, Math.min(Z, front + .1)), ...run(i + 1, A, Math.min(Z, front + .1)).reverse()]); c.clip();
      for (let y = Math.floor(Y(A)); y < Y(front + .08); y++) { const l = l0 + y / S, x0 = X(line(i, l)), x1 = X(line(i + 1, l)); for (let x = Math.floor(x0); x < x1; x += 2) { const f = clamp((x - x0) / (x1 - x0)), rag = front + .03 * ns(x / S * 60, i * 5) + .012 * ns(x / S * 190, i), d = 1 - sst(rag - .1, rag + .02, l); if (d < .01) continue; const e = Math.pow(Math.abs(f * 2 - 1), 5), t = .8 * d * (.72 + .34 * ns(l * 5 + i, f * 1.2 + i * 7)) + .22 * e * d; c.fillStyle = css(mx(SILK, mx(col, DK, .22 * e + .1 * sst(.3, 1, ns(l * 3, i * 4))), clamp(t + .1 * d))); c.fillRect(x, y, 2, 1.5); } }
      c.restore();
    });
    for (const i of [0, 1, 3, 4]) { const a = Math.max(A, 1.3); if (a >= Z) continue; trace(c, [...run(i, a, Z), ...run(i + 1, a, Z).reverse()]); const G = c.createLinearGradient(0, Y(1.3), 0, Y(1.9)); G.addColorStop(0, css(C3(PAL.sh1), 0)); G.addColorStop(1, css(C3(PAL.sh1), .5)); c.fillStyle = G; c.fill(); }   // 没染的两组线之间压着一点蓝影，远看就是雪坡上那两道板痕
    // 道里的细水纹
    for (const [i, f, a0, a1] of [[2, .3, .4, .78], [2, .62, .55, 1.0], [3, .5, .5, .85], [0, .5, .72, 1.04], [2, .72, 1.75, 2.3], [2, .3, 2.1, 2.9]]) if (a0 < l1 && a1 > l0 && !(i === LIVE)) paste(run(i, a0, a1).map(([x, l]) => [lerp(line(i, l), line(i + 1, l), f), l]), a1 < 1.1, .55, i);
    NEAR.forEach((_, i) => { const p = run(i, A, Z), f = Math.min(LANE[i] ? LANE[i][1] : 9, LANE[i - 1] ? LANE[i - 1][1] : 9) - .03; paste(p.filter(v => v[1] <= f), true, 1.15, i); paste(p.filter(v => v[1] >= f - .013), false, l => 1.3 + 3.1 * sst(1.2, 4, l), i);
      if (i === LIVE || i === LIVE + 1) { q.strokeStyle = '#000'; q.lineWidth = LW * 1.15; trace(q, p, false); q.stroke(); } });
    // 花。顺着弯，长在弯的外侧；近处染好了，远处还是白线
    const deepV = mx(V, C3(PAL.eve2), .12), pink = mx(V, ROSE, .55), half = (j, i, t) => j < 2 && Math.sin(t) < .1 && rnd(i, j + 5) > .15, LV = [
      () => leaf(.17, 1.09, .1, 1.95, LE, 8, true), () => leaf(.3, 1.13, .09, 1.0, mx(LE, WI, .25), 12, true), () => leaf(.05, .9, .1, 2.6, LE, 9, true), () => leaf(.29, .78, .1, .3, LE, 10, true), () => leaf(.02, .72, .09, 3.0, mx(LE, WI, .2), 13, true),
      () => leaf(-.12, .72, .1, .3, LE, 3, true), () => leaf(-.27, 1.0, .1, 1.5, LE, 5, true), () => leaf(-.17, .97, .09, .7, LE, 6, true), () => leaf(-.3, .74, .09, 2.8, LE, 7, true), () => leaf(.1, .56, .09, -1, LE, 15, true),
      () => kiku(.255, 1.075, .078, OR, V, 3, true, {rot: .4, sq: .85}), () => peony(.3, .845, .088, WI, 17, true, {rot: -.3, col2: mx(WI, DK, .2)}), () => peony(.155, .95, .118, V, 4, true, {rot: .3, col2: deepV}), () => kiku(.13, .72, .08, mx(WI, ROSE, .5), WI, 9, true, {rot: .1}), () => peony(.27, .63, .1, pink, 14, true, {col2: V}),
      () => peony(-.215, .84, .1, WI, 7, true, {rot: -.4, sq: .84, col2: mx(WI, DK, .25)}), () => kiku(-.24, .62, .085, OR, V, 5, true, {rot: .5, sq: .85}), () => plum(-.2, 1.115, .025, OR, 2, true), () => plum(-.265, 1.16, .02, pink, 5, true), () => plum(.045, 1.055, .024, pink, 6, true), () => plum(.06, .83, .022, OR, 8, true), () => plum(.1, 1.2, .023, V, 4, true), () => plum(-.105, .6, .024, pink, 3, true),
      () => leaf(-.1, 1.47, .1, 2.2, LE, 21, false), () => leaf(-.27, 1.6, .09, 1.2, LE, 22, false), () => leaf(-.12, 1.37, .08, .2, LE, 24, true), () => peony(-.21, 1.42, .1, pink, 24, half, {rot: .2, sq: .86, col2: V}),
      () => leaf(.1, 1.74, .08, 2.8, LE, 31, false), () => kiku(.235, 1.6, .075, V, V, 11, false, {sq: .86}), () => leaf(.09, 2.02, .1, 2.0, LE, 23, false), () => peony(.18, 2.13, .11, V, 25, false, {rot: 1}), () => kiku(-.2, 2.68, .09, V, V, 26, false), () => leaf(-.09, 2.8, .09, .4, LE, 27, false), () => peony(.19, 3.42, .11, V, 28, false), () => kiku(-.2, 4.15, .09, V, V, 29, false),
    ];
    LV.forEach(f => f());
    return {S, l0, l1, k, m};
  }
  // 取色：几级缩小图，按这一像素盖住多大一块来挑
  function sampler(p) {
    const lv = []; let a = p.k, b = p.m; for (let i = 0; i < 5; i++) { const w = a.width, h = a.height; lv.push({w, h, d: a.getContext('2d').getImageData(0, 0, w, h).data, m: b.getContext('2d').getImageData(0, 0, w, h).data}); const s = (o, bg) => { const n = canvas(Math.max(2, w >> 1), Math.max(2, h >> 1)), x = n.getContext('2d', {willReadFrequently: true}); x.fillStyle = bg; x.fillRect(0, 0, n.width, n.height); x.drawImage(o, 0, 0, n.width, n.height); return n; }; a = s(a, '#fff'); b = s(b, '#000'); }
    return (al, l, foot, o) => { let q = clamp(Math.log2(Math.max(1, foot * p.S)), 0, 3.99), i = q | 0, f = q - i; for (let n = 0; n < 4; n++) o[n] = 0; for (const [j, wt] of [[i, 1 - f], [i + 1, f]]) { if (wt < .01) continue; const v = lv[j], x = clamp((al + HW) / HW / 2 * v.w - .5, 0, v.w - 1.01), y = clamp((l - p.l0) / (p.l1 - p.l0) * v.h - .5, 0, v.h - 1.01), x0 = x | 0, y0 = y | 0, fx = x - x0, fy = y - y0, k = (y0 * v.w + x0) * 4, r = k + v.w * 4;
      const A = (1 - fx) * (1 - fy) * wt, B = fx * (1 - fy) * wt, C = (1 - fx) * fy * wt, D = fx * fy * wt; for (let n = 0; n < 3; n++) o[n] += v.d[k + n] * A + v.d[k + 4 + n] * B + v.d[r + n] * C + v.d[r + 4 + n] * D; o[3] += (v.m[k] * A + v.m[k + 4] * B + v.m[r] * C + v.m[r + 4] * D) / 255; } };
  }

  // ---- 刷子怎么走 ----  l 随 u 往前推，左右小幅来回
  const brushL = u => .98 + .39 * ease(clamp(u / 2.9)) + .16 * ease(clamp((u - 3) / 2.2)), brushA = u => { const l = brushL(u), f = .5 + .17 * Math.sin(u * 5.2 + .3); return [lerp(line(LIVE, l), line(LIVE + 1, l), f), l]; };
  const WHEN = Array.from({length: 551}, (_, i) => [i / 100, brushL(i / 100)]), when = l => { if (l <= WHEN[0][1]) return -2; for (let i = 1; i < 551; i++) if (WHEN[i][1] >= l) return WHEN[i][0]; return 99; };
  const TW = Array.from({length: 1200}, (_, i) => when(i / 600)), arrive = l => l > 1.99 ? 99 : TW[Math.max(0, l * 600 | 0)];

  let baked = null;
  function bake() {
    if (baked) return baked; view3(VIEW); const V0 = V3, k = canvas(W, H), x = k.getContext('2d'), im = x.createImageData(W, H), d = im.data, near = sampler(pattern(1800, L0, 2.35)), far = sampler(pattern(760, 2.3, L1)), o = [0, 0, 0, 0], sun = v3.norm(SUN);
    const RAMP = [PAPER, SILK, mx(C3(PAL.half), SILK, .4), mx(C3(PAL.sh1), SILK, .3), C3(PAL.sh2)], live = [];
    for (let j = 0; j < H; j++) { let t0 = 0; for (let i = 0; i < W; i++) {
      const r = ray3(i + .5, j + .5), E = V0.eye, fz = v3.dot(r, V0.f); let t = t0 || .66 / Math.max(.05, -r[1]); if (r[1] > -.012) { t0 = 0; continue; } if (!t0) t = Math.min(t, 5);
      let a = 0, l = 0, ok = 0; for (let n = 0; n < 14; n++) { [a, l] = toAL(E[0] + r[0] * t, E[2] + r[2] * t); const ll = clamp(l, 0, 6.5), f = E[1] + r[1] * t - lift(clamp(a, -.5, .5), ll), sl = r[1] - (2 * (ll > 1.25 ? .036 : .06) * (ll - 1.25)) * (r[0] * SN + r[2] * CS), dt = -f / sl; t = clamp(t + dt, .2, 9); if (Math.abs(dt) < 2e-4) { ok = 1; break; } }
      t0 = ok ? t : 0; if (!ok || l > L1 || l < 0) continue; const px = t * fz / V0.F, he = edge(l), cov = clamp((he - Math.abs(a)) / px + .5); if (cov <= 0) continue;
      const hx = (lift(a + .004, l) - lift(a - .004, l)) / .008, hl = (lift(a, l + .004) - lift(a, l - .004)) / .008, nrm = v3.norm([-(hx * CS + hl * SN), 1, -(hl * CS - hx * SN)]), graz = Math.max(.12, Math.abs(v3.dot(nrm, r))), foot = px * (.55 + .45 / graz) * .8;
      (l < 2.32 ? near : far)(a, l, foot, o);
      // 明暗：斜对着光的地方是纸，背着的一档一档暗下去；伸子在绸底下，透出一道影子；边上薄，透亮
      const g1 = ns(i * .9, j * .9) * .6 + NT[(j * 257 + i * 7) & 65535] * .42, s = stick(l), ea = Math.abs(a) / HW, dif = v3.dot(nrm, sun) / Math.hypot(1), hf = v3.norm(v3.sub(sun, r)), spec = Math.pow(Math.max(0, v3.dot(nrm, hf)), 26);
      const rod = Math.exp(-Math.pow((s * STEP + .034 * (1 - ea * ea) - .012) / (.0042 + .007 * (1 - ea * ea)), 2)) * (.55 + .3 * ea * ea);
      const fade = 1 - .5 * sst(1.7, 3.2, l); let tone = 1.02 + (.8 - dif) * 7.5 * fade + rod * (.95 - .1 * sst(1.7, 3.2, l)) + .3 * sst(1.9, 3.2, l) * (ns(a * 9 + 8, l * 3.1) + .5) + .5 * ns(a * 7 + 3, l * 2.2) - .55 * sst(.8, 1, ea) + .35 * sst(2.2, 4.6, l) * -1 + .55 * sst(.95, .45, l);
      const sheen = sst(.3, .9, spec) * (.75 + .5 * ns(a * 30, l * 3)); const thru = sst(1.9, 3.6, l) * (1 - .35 * sst(4.4, 5.3, l)); tone = clamp((tone - sheen * .9) * (1 - .3 * thru), 0, 3.98);
      const q = tone | 0; let f = tone - q; f = clamp((f - .5) / .5 + .5 + g1 * .6) * .8 + f * .2; const sh = mx(RAMP[q], RAMP[q + 1], f), weave = 1 + .012 * NT[((a * 1500 | 0) * 31 + 4096) & 65535] + .012 * NT[((l * 1500 | 0) * 17) & 65535], n = (j * W + i) * 4;
      const lay = C => [0, 1, 2].map(z => { const dye = 1 - C[z] / SILK[z]; return Math.min(255, (C[z] / SILK[z] * (sh[z] + thru * (1 - .6 * Math.min(1, rod)) * [4, 1, -3][z]) + sheen * 34 * (dye > .1 ? .8 : .25)) * weave); });
      const base = lay(o); d[n] = base[0]; d[n + 1] = base[1]; d[n + 2] = base[2]; d[n + 3] = 255 * cov;
      if (o[3] > .02 && l < 1.95) {                                                             // 活格：记下颜色几秒漫到，和染满以后是什么颜色
        const x0 = line(LIVE, l), x1 = line(LIVE + 1, l), fr = clamp((a - x0) / (x1 - x0)), cr = Math.abs(fr * 2 - 1), rim = Math.pow(cr, 6), fin = .045 * ns(a * 34 + 5, l * 7) + .02 * ns(a * 95, l * 26) + .0018 * NT[(i * 13 + j * 911) & 65535];
        const T0 = arrive(clamp(l - .125 * (1 - .62 * Math.pow(cr, 2.4)) - fin, 0, 1.99)), dep = .86 + .16 * ns(l * 6, fr * 1.3) + .14 * rim, wash = mx(mx(V, OR, .2 * clamp(ns(l * 4 + 2, fr * 2) + .3)), mx(V, DK, .28), clamp(.32 * rim + .18 * ns(l * 7, fr * 2 + 5)));
        live.push([i, j, T0, dep, lay(wash), base, o[3], cr, l, cov, sheen]);
      }
    } }
    x.putImageData(im, 0, 0);
    // 活格另存成一小块，每帧重算
    let X0 = W, X1 = 0, Y0 = H, Y1 = 0; for (const p of live) if (p[2] < 90) { X0 = Math.min(X0, p[0]); X1 = Math.max(X1, p[0]); Y0 = Math.min(Y0, p[1]); Y1 = Math.max(Y1, p[1]); }
    const lw = X1 - X0 + 1, lh = Y1 - Y0 + 1, lk = canvas(lw, lh), lx = lk.getContext('2d'), li = lx.createImageData(lw, lh), use = live.filter(p => p[2] < 90), F = new Float32Array(use.length * 8);
    use.forEach((p, i) => { F.set([((p[1] - Y0) * lw + p[0] - X0) * 4, p[2], p[3], p[4][0], p[4][1], p[4][2], p[6] * p[9], p[8]], i * 8); });
    const out = []; for (let l = L0; l <= L1; l += .02) out.push(at(edge(l), l)); for (let l = L1; l >= L0; l -= .02) out.push(at(-edge(l), l)); const path = new Path2D(); out.forEach((p, i) => { const s = P3(p); i ? path.lineTo(s[0], s[1]) : path.moveTo(s[0], s[1]); });
    return baked = {k, lk, lx, li, F, X0, Y0, path, room: room()}, over(k), baked;
  }
  // 伸子露出来的尖、远处那头的夹木和绳子，也画进绸的那张
  function over(k) {
    const keep = g; g = k.getContext('2d'); g.save(); g.globalCompositeOperation = 'destination-over'; sticks(false); g.globalCompositeOperation = 'source-over'; sticks(true);
    const A = at(-HW - .05, L1, .02), B = at(HW + .05, L1, .02), D = v => v3.add(v, [0, -.07, 0]); Q([A, B, D(B), D(A)], fMix(PAL.bark, PAL.amber, .4)); Q([A, B, v3.add(B, [0, .018, .04]), v3.add(A, [0, .018, .04])], fMix(PAL.amber, PAL.paper, .35)); g.restore(); g = keep;
  }
  function drawLive(b, u) {
    const d = b.li.data, F = b.F, bl = brushL(u); for (let i = 0; i < F.length; i += 8) {
      const n = F[i], s = u - F[i + 1]; if (s <= 0) { d[n + 3] = 0; continue; }
      // 刚漫到的地方淡，水推着颜料走，边上留一道细细的深；刷子底下最浓、最湿
      const g = s < 1.1 ? s / 1.1 : 1, wet = Math.exp(-Math.pow((F[i + 7] - bl) / .075, 2)), rim = Math.exp(-Math.pow((s - .05) / .06, 2)) * .22, a = sst(0, .07, s) * Math.min(1, (.3 + .7 * g * (2 - g)) * F[i + 2] + rim + .1 * wet * g), k = 1 - .2 * wet * g;
      d[n] = F[i + 3] * k; d[n + 1] = F[i + 4] * k * (1 - .1 * wet); d[n + 2] = F[i + 5] * k; d[n + 3] = 255 * a * F[i + 6];
    }
    b.lx.putImageData(b.li, 0, 0); g.drawImage(b.lk, b.X0, b.Y0);
  }

  // ---- 屋子 ----  暗，偏蓝；右后一排纸窗是主光
  const Q = (p, c) => { const q = p.map(P3); if (q.some(s => s[2] < .2)) return; fP(q.map(s => [s[0], s[1]]), c); };
  function room() {
    const k = canvas(W, H), keep = g; g = k.getContext('2d'); view3(VIEW);
    // 后墙斜着，从左近到右远；wp(s, y) 是墙上离左头 s 米、高 y 的一点。窗开在低处，窗上面是一整片安静的暗墙（留给字）
    const wood = css(mx(mx(C3(PAL.bark), C3(PAL.amber), .3), DK, .42)), A = [-2.6, 5.4], dir = [.86, .51], wp = (s, y, off = 0) => [A[0] + dir[0] * s + dir[1] * off, y, A[1] + dir[1] * s - dir[0] * off], R = (s0, s1, y0, y1, c, off = 0) => Q([wp(s0, y0, off), wp(s1, y0, off), wp(s1, y1, off), wp(s0, y1, off)], c);
    fR(0, 0, W, H, fMix(PAL.eve2, PAL.sh3, .2)); for (let i = 0; i < 26; i++) { const x = -2.6 + i * .24; Q([[x, 0, .5], [x + .232, 0, .5], [x + .232, 0, 12], [x, 0, 12]], fMix(PAL.eve2, PAL.sh3, .26 + .12 * rnd(i, 3))); }
    for (let i = 0; i < 24; i++) R(i * .38, i * .38 + .372, 0, 4, css(mx(mx(DK, C3(PAL.sh3), .24 + .1 * rnd(i, 8)), C3(PAL.amber), .05)));
    glowAt(C3(PAL.sh2), .5, 470, 420, 900, 330, 1.5); glowAt(C3(PAL.amber), .2, 560, 380, 800, 230, 1.6); R(0, 9, 0, .28, fMix(PAL.eve2, PAL.cloth, .5));
    for (let n = 0; n < 5; n++) { const s0 = 1.15 + n * 1.12, s1 = s0 + 1.02, bar = fMix(PAL.sh2, PAL.bark, .35);
      R(s0 - .05, s1 + .05, .3, 1.32, wood); R(s0, s1, .35, 1.27, fMix(PAL.paper, PAL.sh1, .42)); R(s0, s1, .35, .62, fMix(PAL.paper, PAL.sh1, .72)); for (let a = 1; a < 4; a++) R(lerp(s0, s1, a / 4) - .01, lerp(s0, s1, a / 4) + .01, .35, 1.27, bar); for (let a = 1; a < 4; a++) R(s0, s1, lerp(.35, 1.27, a / 4) - .009, lerp(.35, 1.27, a / 4) + .009, bar);
      Q([wp(s0 + .1, .002, .5), wp(s1, .002, .5), wp(s1 - .75, .002, 2.1), wp(s0 - .65, .002, 2.1)], fMix(PAL.sh3, PAL.sh1, .4)); }
    for (const s of [.95, 4.45]) R(s, s + .14, 0, 4, wood, .06); R(0, 9, 1.34, 1.46, wood, .05);
    g = keep; const a = k.getContext('2d').getImageData(0, 0, W, H), s = new Uint32Array(a.data.buffer.slice(0)), t = new Uint32Array(a.data.buffer); for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const u = NT[(i * 7 + j * 1013) & 65535], v = NT[(i * 31 + j * 577) & 65535]; t[j * W + i] = s[Math.round(clamp(j + v * 2.2 + 1.5 * ns(i / 9, j / 9), 0, H - 1)) * W + Math.round(clamp(i + u * 2.2 + 1.5 * ns(i / 9 + 50, j / 9), 0, W - 1))]; }
    k.getContext('2d').putImageData(a, 0, 0); g = k.getContext('2d'); personShadow(heroOf(0)).draw(PAL.eve2, .5); tables();
    g.save(); g.beginPath(); g.rect(0, 1130, 190, H); g.clip(); drawPerson({who: 'dyer', at: [-.6, 0, 1.66], face: 1.95, sun: SUN, pose: pose('brush', {hip: [0, .86, -.06]})}); g.restore(); torso(); g = keep; return k;
  }
  // 伸子：两头带针的细竹棍，弓着撑在绸底下
  function sticks(front) {
    for (let n = 30; n >= 1; n--) { const l = .06 + n * STEP; if (l < L0 + .02 || l > L1) continue; const e = edge(l) + .006, p = Array.from({length: 15}, (_, i) => { const a = lerp(-e, e, i / 14); return P3(v3.add(at(a, l), [0, -.075 * (1 - (a / e) ** 2) - .003, 0])); }); const k = p[7][3], w = Math.max(1.4, .0062 * k);
      if (!front) { fP(p.map(q => [q[0], q[1]]), fMix(PAL.bark, PAL.eve2, .3), true, w); fP(p.map(q => [q[0], q[1] - w * .25]), fMix(PAL.amber, PAL.paper, .3), true, w * .5); }
      else for (const s of [-1, 1]) { const a = P3(at(s * (e - .004), l, .001)), b = P3(at(s * (e + .02), l, -.012)); fP([[a[0], a[1]], [b[0], b[1]]], fMix(PAL.amber, PAL.bark, .35), true, w * 1.15); fP([[a[0], a[1] - w * .2], [b[0], b[1] - w * .2]], fMix(PAL.amber, PAL.paper, .45), true, w * .5); } }
  }
  // 染料小碗
  function bowl(x, y, z, r, col) {
    const s = P3([x, y, z]), t = P3([x, y + r * .8, z]), k = t[3], R = r * k, e = R * .5; if (t[2] < .2) return;
    fE(s[0] - R * .5, s[1] + R * .1, R * 1.1, e * .7, css(C3(PAL.eve2), .35)); g.fillStyle = PAL.half; g.beginPath(); g.moveTo(t[0] - R, t[1]); g.bezierCurveTo(t[0] - R * .95, t[1] + R * .8, s[0] - R * .5, s[1] + e * .25, s[0], s[1] + e * .3); g.bezierCurveTo(s[0] + R * .5, s[1] + e * .25, t[0] + R * .95, t[1] + R * .8, t[0] + R, t[1]); g.fill();
    g.save(); g.clip(); fE(t[0] - R * .75, t[1] + R * .55, R * 1.05, R * 1.1, PAL.sh1); fE(t[0] - R * 1.0, t[1] + R * .7, R * .85, R * .9, PAL.sh2); g.restore();
    fE(t[0], t[1], R, e, PAL.paper); fE(t[0], t[1] + e * .06, R * .9, e * .86, PAL.sh1); g.save(); g.beginPath(); g.ellipse(t[0], t[1] + e * .06, R * .9, e * .86, 0, 0, TAU); g.clip(); fE(t[0], t[1] + e * .3, R * .84, e * .78, css(mx(col, DK, .25))); fE(t[0] - R * .06, t[1] + e * .36, R * .74, e * .64, css(col)); fE(t[0] + R * .3, t[1] + e * .14, R * .26, e * .12, css(mx(col, PAPER, .55))); g.restore();
  }
  function lyingBrush(a, b, y, w, col) {
    const A = P3([a[0], y, a[1]]), Z = P3([b[0], y, b[1]]), d = Math.hypot(Z[0] - A[0], Z[1] - A[1]), k = (A[3] + Z[3]) / 2, h = w * k; g.save(); g.translate(A[0], A[1]); g.rotate(Math.atan2(Z[1] - A[1], Z[0] - A[0]));
    fR(4, h * .35, d * .97, h * .5, css(C3(PAL.eve2), .4)); fR(0, -h * .3, d * .72, h * .6, fMix(PAL.amber, PAL.bark, .4)); fR(0, -h * .3, d * .72, h * .3, fMix(PAL.amber, PAL.paper, .35)); fP([[d * .72, -h * .5], [d * .8, -h * .8], [d * .8, h * .8], [d * .72, h * .5]], fMix(PAL.bark, PAL.amber, .3)); fP([[d * .8, -h * .8], [d * .87, -h * .85], [d * .87, h * .85], [d * .8, h * .8]], PAL.half); fP([[d * .86, -h * .85], [d * .95, -h * .7, d, -h * .1], [d * .97, h * .7, d * .86, h * .85]], css(col)); g.restore();
  }
  // 两张小台子：一张在染匠身后，一张在绸的右边近处
  function stand7(x, y, z, w, d, items) {
    const c = (i, j, h = 0) => [x + i * w / 2, y - h, z + j * d / 2]; for (const [i, j] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) { const p = c(i * .86, j * .8); Q([[p[0] - .018, 0, p[2]], [p[0] + .018, 0, p[2]], [p[0] + .018, y, p[2]], [p[0] - .018, y, p[2]]], fMix(PAL.eve2, PAL.bark, .5)); }
    Q([c(-1, 1), c(1, 1), c(1, -1), c(-1, -1)], fMix(PAL.bark, PAL.amber, .5)); Q([c(-1, -1), c(1, -1), c(1, -1, .04), c(-1, -1, .04)], fMix(PAL.bark, PAL.eve2, .3)); if (x < 0) Q([c(1, -1), c(1, 1), c(1, 1, .04), c(1, -1, .04)], fMix(PAL.bark, PAL.amber, .2)); items(x, y, z);
  }
  const tables = () => {
    stand7(-.2, .8, 3.15, .62, .4, (x, y, z) => { bowl(x + .0, y, z + .1, .055, OR); bowl(x + .2, y, z + .08, .055, LE); bowl(x + .08, y, z - .08, .06, WI); lyingBrush([x + .28, z - .02], [x + .15, z - .17], y, .02, V); });
    stand7(.655, .52, 1.2, .56, .8, (x, y, z) => { bowl(x - .13, y, z + .3, .048, LE); bowl(x - .19, y, z + .15, .052, V); bowl(x - .2, y, z - .02, .05, WI); lyingBrush([x + .1, z - .24], [x - .25, z - .14], y, .02, OR); lyingBrush([x + .1, z - .31], [x - .26, z - .21], y, .017, LE); });
  };

  // ======== 染匠 ======== 六十来岁。头、上身、手臂自己画，照静帧的位置画好存起来；动的时候前臂和手跟着刷子尖走
  const SK = {hi: fMix(PAL.skin, PAL.paper, .38), a: fMix(PAL.skin, PAL.skinSh, .2), b: fMix(PAL.skin, PAL.skinSh, .72), c: fMix(PAL.skinSh, PAL.bark, .32), d: fMix(PAL.skinSh, PAL.clothSh, .55)};
  const IN = {hi: fMix(PAL.eve, PAL.cloth2, .4), a: fMix(PAL.eve2, PAL.cloth2, .34), b: fMix(PAL.eve2, PAL.cloth, .5), c: fMix(PAL.eve2, PAL.clothSh, .75)}, HR = {hi: fMix(PAL.paper, PAL.half, .4), a: fMix(PAL.half, PAL.cloth2, .22), b: fMix(PAL.half, PAL.cloth2, .55), c: fMix(PAL.cloth2, PAL.cloth, .35)};
  const soft = (p, shut = true) => { const q = new Path2D(), n = p.length, P = i => shut ? p[(i + n) % n] : p[clamp(i, 0, n - 1)]; q.moveTo(p[0][0], p[0][1]); for (let i = 0; i < (shut ? n : n - 1); i++) { const a = P(i - 1), b = P(i), c = P(i + 1), d = P(i + 2); q.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]); } if (shut) q.closePath(); return q; };
  const dots = {}, speck = c => dots[c] || (dots[c] = (() => { const k = canvas(128, 128), x = k.getContext('2d'); x.fillStyle = c; for (let i = 0; i < 5200; i++) x.fillRect(rnd(i, 1) * 128 | 0, rnd(i, 2) * 128 | 0, 1.6, 1.6); return x.createPattern(k, 'repeat'); })());
  const tn = (p, c, w = 13) => { const q = soft(p); g.fillStyle = c; g.fill(q); g.strokeStyle = speck(c); g.lineWidth = w; g.lineJoin = 'round'; g.stroke(q); };       // 一块明暗，边上是颗粒
  const body = (p, c, fn) => { const q = soft(p); g.save(); g.fillStyle = c; g.fill(q); g.clip(q); fn(); g.restore(); };
  const ink = (p, c, w, a = 1) => {                                                             // 一笔：两头细中间粗
    const n = 14, o = [], P = u => { const f = u * (p.length - 1), i = Math.min(p.length - 2, f | 0), t = f - i, A = p[Math.max(0, i - 1)], B = p[i], C = p[i + 1], D = p[Math.min(p.length - 1, i + 2)]; return [0, 1].map(k => .5 * (2 * B[k] + (C[k] - A[k]) * t + (2 * A[k] - 5 * B[k] + 4 * C[k] - D[k]) * t * t + (3 * B[k] - A[k] - 3 * C[k] + D[k]) * t * t * t)); };
    const L = [], R = []; for (let i = 0; i <= n; i++) { const u = i / n, q = P(u), r = P(Math.min(1, u + .02)), s = P(Math.max(0, u - .02)), l = Math.hypot(r[0] - s[0], r[1] - s[1]) || 1, h = w / 2 * (.18 + .82 * Math.sin(Math.PI * Math.min(1, u * .92 + .06))); L.push([q[0] - (r[1] - s[1]) / l * h, q[1] + (r[0] - s[0]) / l * h]); R.unshift([q[0] + (r[1] - s[1]) / l * h, q[1] - (r[0] - s[0]) / l * h]); }
    g.save(); g.globalAlpha = a; fP([...L, ...R], c); g.restore(); };
  const sprite = (x, y, w, h, fn) => { const k = canvas(w * 1.25, h * 1.25), keep = g; g = k.getContext('2d'); g.scale(1.25, 1.25); g.translate(-x, -y); fn(); g = keep; return {k, x, y, w, h}; }, put = s => g.drawImage(s.k, s.x, s.y, s.w, s.h);
  // 一根手指：从指根到指尖几点，每点多粗；背光一侧压一道暗，指甲朝外
  function finger(p, w, {nail = 0, base = SK.a, dark = SK.b} = {}) {
    const O = [[], []], n = p.length; p.forEach((q, i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l; O[0].push([q[0] + nx * w[i] / 2, q[1] + ny * w[i] / 2]); O[1].unshift([q[0] - nx * w[i] / 2, q[1] - ny * w[i] / 2]); });
    const e = p[n - 1], f = p[n - 2], l = Math.hypot(e[0] - f[0], e[1] - f[1]), d = [(e[0] - f[0]) / l, (e[1] - f[1]) / l], tip = [e[0] + d[0] * w[n - 1] * .45, e[1] + d[1] * w[n - 1] * .45], shp = [...O[0], tip, ...O[1]];
    const grow = soft(shp); g.strokeStyle = SK.c; g.lineWidth = 2.6; g.stroke(grow);
    body(shp, base, () => { tn([...O[0].map(q => q), tip, ...p.slice().reverse().map((q, i) => [lerp(q[0], O[0][n - 1 - i][0], .25), lerp(q[1], O[0][n - 1 - i][1], .25)])], dark, 5);
      for (let i = 1; i < n - 1; i++) { const a = O[0][i], b = O[1][n - 1 - i]; ink([[lerp(b[0], a[0], .05), lerp(b[1], a[1], .05)], [lerp(a[0], b[0], .5) + d[0] * 2, lerp(a[1], b[1], .5) + d[1] * 2]], SK.c, 2.2, .75); fE(lerp(b[0], a[0], .28), lerp(b[1], a[1], .28) - 2, w[i] * .16, w[i] * .12, SK.hi); }
      if (nail) { g.save(); g.translate(e[0] - d[0] * 1 - d[1] * -nail * 3, e[1] - d[1] * 1 + d[0] * -nail * 3); g.rotate(Math.atan2(d[1], d[0])); fE(0, 0, w[n - 1] * .36, w[n - 1] * .27, fMix(PAL.skin, PAL.paper, .5)); g.restore(); } });
  }
  function head() {
    g.save(); g.translate(232, 600); g.rotate(.33); g.scale(1.02, 1.02);
    // 脖子：颈后一块斜方肌，前面有筋
    body([[-84, 20], [-20, 60], [34, 112], [30, 160], [-6, 196], [-60, 196], [-100, 150], [-100, 80]], SK.b, () => { tn([[-20, 70], [44, 110], [40, 200], [-30, 215], [-46, 130]], SK.c); ink([[-52, 100], [-34, 150], [-26, 205]], SK.d, 4, .5); ink([[-10, 128], [-4, 160], [-8, 200]], SK.d, 3, .4); });
    const FACE = [[-62, -70], [-10, -104], [48, -92], [82, -58], [94, -16], [90, 6], [97, 32], [94, 62], [84, 92], [72, 120], [48, 134], [20, 130], [-18, 112], [-46, 82], [-62, 40]];
    body(FACE, SK.a, () => {
      tn([[-80, -40], [-28, -50], [-14, 0], [-22, 44], [4, 84], [34, 112], [60, 150], [-40, 160], [-90, 80]], SK.b);                       // 侧脸背光
      tn([[-90, 40], [-40, 62], [-8, 98], [34, 124], [30, 150], [-60, 140]], SK.c, 9);                                                    // 下巴底下
      tn([[2, 2], [30, -2], [50, 8], [52, 30], [30, 38], [6, 28]], SK.b, 7); tn([[70, 4], [94, 0], [98, 26], [76, 30]], SK.b, 5);          // 眼窝
      tn([[14, -84], [54, -86], [80, -50], [84, -26], [52, -30], [20, -44]], SK.hi, 9); tn([[14, 50], [36, 50], [40, 66], [22, 74]], SK.hi, 7); fE(4, 70, 20, 11, css(C3(PAL.rose), .35), .5);
      tn([[40, 96], [30, 80], [40, 74], [50, 88]], SK.b, 6);                                                                              // 脸颊凹下去的一块
      for (const [y, a, b, w] of [[-62, 8, 74, 3], [-48, 0, 84, 3.6], [-34, 6, 86, 3]]) ink([[a, y + 4], [lerp(a, b, .35), y - 3], [lerp(a, b, .7), y + 1], [b, y - 1]], SK.c, w, .85);     // 抬头纹
      ink([[60, -18], [62, -8], [59, 0]], SK.c, 2.6, .8);
    });
    // 鼻子
    body([[60, 0], [72, 8], [84, 34], [101, 60], [103, 72], [92, 81], [76, 82], [62, 80], [55, 68], [62, 50], [60, 24]], SK.a, () => { tn([[52, 62], [66, 66], [84, 76], [104, 74], [92, 94], [56, 92]], SK.b, 6); tn([[72, 10], [80, 30], [94, 58], [86, 58], [74, 34]], SK.hi, 5); });
    ink([[58, 66], [54, 76], [62, 83]], SK.c, 3); ink([[74, 81], [82, 83], [90, 80]], SK.d, 3.4, .8);
    ink([[50, 74], [40, 86], [35, 102], [38, 116]], SK.c, 4.6);                      // 鼻唇沟
    // 嘴：抿着
    ink([[48, 104], [58, 101], [70, 103], [84, 99]], SK.d, 4.2); ink([[46, 102], [44, 107]], SK.d, 2.6, .8); ink([[56, 111], [66, 113], [76, 110]], SK.c, 3, .8); ink([[52, 122], [62, 120], [70, 122]], SK.c, 2.6, .6);
    // 眼：半垂，往下看笔尖。上眼皮盖下来，只露一点眼珠
    const eye = (x0, x1, y, h, ix) => { const M = (x0 + x1) / 2; body([[x0, y - 1], [M, y - h], [x1, y - 1], [M + 2, y + 6]], SK.a, () => 0); g.save(); g.clip(soft([[x0, y + 5], [M, y + 6], [x1, y - 1], [M + 4, y + 14]])); fR(x0, y - 4, x1 - x0, 24, HR.hi); fE(ix, y + 10, 5.4, 6, PAL.clothSh); g.restore(); ink([[x0 - 3, y + 6], [M, y + 6.5], [x1 + 1, y - 2]], PAL.clothSh, 4); ink([[x0 - 1, y - h + 8], [M, y - h - 1], [x1 - 1, y - h - 1]], SK.c, 2.8); ink([[x0 + 3, y + 15], [M, y + 20], [x1 - 2, y + 14]], SK.c, 2.4, .75); };
    eye(10, 46, 21, 11, 33); eye(74, 94, 19, 9, 87);
    for (const [dx, dy] of [[-17, -8], [-20, 2], [-17, 12]]) ink([[5, 20 + dy * .25], [5 + dx * .5, 20 + dy * .7], [5 + dx, 20 + dy * 1.2]], SK.c, 2.8, .9);
    // 眉：花白，毛茬往外撇
    const brow = (p, n, s) => { ink(p, HR.a, 10); for (let i = 0; i < n; i++) { const u = i / (n - 1) * (p.length - 1), k = Math.min(p.length - 2, u | 0), x = lerp(p[k][0], p[k + 1][0], u - k), y = lerp(p[k][1], p[k + 1][1], u - k); ink([[x, y + 4], [x - s * 5, y - 3 - 3 * rnd(i, 3)]], i % 3 ? HR.hi : HR.c, 2.4); } }; brow([[-2, 8], [14, -5], [34, -11], [50, -10]], 13, 1); brow([[72, -11], [83, -13], [95, -6]], 7, -1);
    // 头发：花白短发，鬓角更白，额角退上去
    const HAIR = [[60, -92], [44, -86], [22, -80], [8, -60], [-10, -46], [-20, -18], [-22, 8], [-30, 30], [-40, 36], [-48, 8], [-60, 12], [-66, 56], [-84, 62], [-104, 24], [-112, -30], [-94, -82], [-52, -116], [2, -124], [42, -110]];
    body(HAIR, HR.b, () => { tn([[-120, -50], [-84, -30], [-74, 30], [-60, 70], [-120, 80]], HR.c); tn([[-64, -104], [0, -118], [54, -96], [10, -84], [-24, -70], [-60, -72]], HR.a); tn([[-28, -20], [-16, -20], [-26, 34], [-46, 40], [-46, 0]], HR.hi, 6);
      for (let i = 0; i < 230; i++) { const x = -112 + 170 * rnd(i, 21), y = -122 + 185 * rnd(i, 22), a = Math.atan2(y + 10, x + 20) + Math.PI / 2 + .5 * (rnd(i, 23) - .5), l = 7 + 7 * rnd(i, 24); ink([[x, y], [x - Math.cos(a) * l, y - Math.sin(a) * l]], [HR.hi, HR.a, HR.c, PAL.cloth2][i % 4], 2.3, .8); } });
    for (let i = 0; i < 24; i++) { const u = i / 23, x = u < .5 ? lerp(56, 8, u * 2) : lerp(8, -22, u * 2 - 1), y = u < .5 ? lerp(-90, -62, Math.pow(u * 2, 1.6)) : lerp(-62, 0, u * 2 - 1); ink([[x - 5, y - 4], [x + 4 + 3 * rnd(i, 5), y + 3 * rnd(i, 6)]], i % 2 ? HR.a : HR.hi, 2.4); }
    // 耳朵
    body([[-58, 10], [-46, 2], [-34, 10], [-34, 32], [-42, 50], [-54, 54], [-62, 36]], SK.a, () => { tn([[-54, 14], [-42, 14], [-42, 34], [-52, 42]], SK.c, 5); }); ink([[-57, 14], [-46, 7], [-38, 16], [-40, 32]], SK.b, 4);
    // 老花镜，滑到鼻梁中间
    const lens = (x, y, rx, ry) => { fE(x, y, rx, ry, css(C3(PAL.half), .2), -.04); g.strokeStyle = PAL.cloth; g.lineWidth = 4; g.beginPath(); g.ellipse(x, y, rx, ry, -.04, 0, TAU); g.stroke(); g.save(); g.beginPath(); g.ellipse(x, y, rx - 2, ry - 2, 0, 0, TAU); g.clip(); fP([[x + rx * .2, y - ry], [x + rx * .55, y - ry], [x - rx * .1, y + ry], [x - rx * .45, y + ry]], css(PAPER, .22)); g.restore(); };
    ink([[4, 42], [-20, 34], [-46, 18]], PAL.cloth, 5.5); lens(33, 45, 28, 18); lens(90, 43, 13, 17); ink([[60, 42], [69, 36], [78, 40]], PAL.cloth, 6);
    g.restore();
  }
  function torso() {
    body([[-60, 640], [30, 640], [112, 664], [205, 742], [290, 762], [345, 815], [352, 880], [318, 960], [250, 1060], [150, 1190], [-60, 1400]], IN.a, () => {
      tn([[-60, 900], [60, 900], [190, 930], [330, 900], [380, 1000], [120, 1420], [-80, 1420]], IN.b); tn([[60, 980], [220, 960], [300, 980], [140, 1240], [-60, 1400], [-60, 1100]], IN.c); tn([[-60, 640], [40, 660], [110, 700], [40, 716], [-60, 706]], IN.hi, 9); tn([[240, 766], [300, 776], [336, 818], [306, 812]], IN.hi, 7);
      for (const p of [[[150, 900], [190, 960], [170, 1050]], [[250, 880], [240, 960], [190, 1050]], [[300, 860], [292, 930], [250, 1000]]]) ink(p, IN.c, 9, .8); });
    // 交领，露一道白里子
    fP([[118, 716], [150, 716], [224, 850], [206, 868]], PAL.half); fP([[104, 718], [128, 712], [212, 860], [190, 880]], IN.c); fP([[262, 762], [280, 768], [214, 880], [196, 872]], PAL.half); fP([[276, 762], [300, 772], [222, 900], [204, 886]], IN.c);
    // 左袖和左臂：在身子另一侧，暗一档；手按着绸边
    body([[336, 838], [384, 832], [430, 852], [452, 876], [440, 902], [404, 906], [350, 900]], SK.b, () => { tn([[330, 880], [400, 884], [450, 896], [430, 920], [330, 920]], SK.c, 8); tn([[370, 836], [420, 848], [440, 866], [400, 856]], SK.a, 7); });
    body([[258, 772], [320, 778], [372, 812], [396, 846], [380, 892], [342, 912], [290, 890], [262, 840]], IN.a, () => { tn([[262, 850], [330, 860], [396, 860], [380, 930], [270, 920]], IN.b); tn([[300, 780], [350, 800], [372, 828], [330, 810]], IN.hi, 7); for (const p of [[[300, 800], [330, 850], [352, 906]], [[330, 790], [356, 834], [374, 880]], [[284, 820], [300, 866], [322, 900]]]) ink(p, IN.c, 8, .85); });
    ink([[284, 764], [276, 810], [296, 862], [322, 902]], PAL.paper, 11); ink([[290, 772], [283, 812], [302, 862]], PAL.sh1, 4, .8);
  }
  // 后领：绕着脖子根，盖住颈后
  const collar = () => { body([[60, 640], [100, 656], [128, 690], [156, 742], [196, 800], [214, 852], [196, 872], [160, 822], [112, 752], [60, 712], [30, 690]], IN.b, () => { tn([[60, 640], [104, 660], [130, 694], [118, 690], [84, 664]], IN.hi, 6); tn([[40, 690], [110, 736], [170, 830], [200, 880], [120, 860], [20, 720]], IN.c, 7); }); ink([[104, 654], [134, 692], [162, 742], [200, 800], [217, 850]], PAL.half, 8); };
  const leftHand = () => { for (const [p, w] of [[[[448, 876], [478, 876], [500, 890]], [19, 17, 13]], [[[446, 886], [478, 889], [500, 904]], [20, 18, 14]], [[[440, 896], [470, 902], [490, 917]], [20, 18, 14]], [[[432, 904], [456, 914], [472, 928]], [18, 15, 12]]]) finger(p, w, {nail: 1}); body([[404, 850], [436, 856], [464, 868], [468, 890], [448, 912], [420, 910], [400, 896]], SK.a, () => { tn([[396, 884], [430, 890], [456, 904], [430, 926], [390, 916]], SK.b, 7); for (const y of [872, 884, 896]) ink([[424, y - 8], [446, y - 2], [460, y + 3]], SK.b, 3, .8); }); };
  // 右袖：带子把袖子勒起来，布在肩下堆着
  function sleeve() {
    body([[-60, 700], [20, 700], [96, 722], [160, 780], [212, 862], [246, 934], [240, 978], [206, 1012], [150, 1022], [92, 996], [20, 950], [-60, 930]], IN.a, () => {
      tn([[-60, 850], [40, 850], [130, 900], [200, 950], [260, 960], [200, 1040], [60, 1020], [-60, 960]], IN.b); tn([[-60, 910], [40, 920], [120, 976], [190, 1004], [150, 1040], [-60, 1000]], IN.c); tn([[10, 704], [90, 726], [150, 780], [184, 836], [130, 800], [70, 750]], IN.hi, 9);
      tn([[150, 846], [186, 880], [226, 944], [196, 930], [166, 896]], IN.hi, 7); for (const [p, w] of [[[[86, 800], [130, 850], [188, 960], [186, 1010]], 13], [[[96, 780], [160, 836], [214, 918], [226, 970]], 11], [[[70, 830], [100, 900], [142, 966], [150, 1016]], 13], [[[50, 850], [66, 910], [104, 968]], 11], [[[120, 760], [166, 806], [196, 856]], 7]]) ink(p, IN.c, w, .85); });
    ink([[212, 866], [248, 930], [242, 984], [206, 1012], [152, 1024]], IN.hi, 7);
    for (const [c, w, d] of [[css(DK, .5), 20, 5], [PAL.paper, 15, 0], [PAL.sh1, 5, 5]]) ink([[74 + d, 706], [98 + d, 770], [82 + d, 850], [40 + d, 922], [-20, 960]], c, w);      // 绑袖子的带子
  }
  const E0 = [214, 1000], W0 = [500, 980], T0 = [625, 1215];
  function forearm() {
    body([[150, 960], [214, 938], [276, 926], [334, 922], [396, 932], [452, 950], [484, 950], [512, 957], [520, 984], [506, 1010], [470, 1016], [410, 1030], [340, 1052], [274, 1068], [222, 1066], [176, 1040]], SK.a, () => {
      tn([[150, 1020], [230, 1024], [310, 1016], [400, 1000], [470, 994], [530, 996], [520, 1040], [300, 1090], [150, 1090]], SK.b); tn([[180, 1050], [260, 1050], [350, 1036], [440, 1012], [460, 1030], [300, 1090], [170, 1090]], SK.c, 9); tn([[150, 940], [226, 940], [262, 960], [244, 1010], [200, 1030], [150, 1010]], SK.c, 9);
      tn([[286, 936], [340, 930], [400, 942], [430, 954], [370, 952], [310, 950]], SK.hi, 8); tn([[452, 951], [470, 951], [478, 961], [464, 967], [450, 961]], SK.hi, 5);
      ink([[446, 961], [459, 973], [478, 970]], SK.c, 3.4, .9); ink([[506, 972], [460, 974], [400, 974], [340, 982]], SK.b, 4.4); ink([[510, 986], [464, 988], [412, 992], [362, 1002]], SK.c, 3.4, .8); ink([[498, 996], [450, 1002], [400, 1012]], SK.c, 3, .7);     // 尺骨头、手筋
      ink([[300, 966], [344, 962], [380, 970], [424, 962]], fMix(PAL.skinSh, PAL.dusk, .35), 4, .6); ink([[232, 1040], [244, 1052], [262, 1054]], SK.d, 3, .5); });
  }
  // 手和刷子：拇指、食指、中指的指尖轻轻夹着柄，无名指和小指虚虚蜷着
  function hand() {
    const at7 = (u, o = 0) => [lerp(T0[0], 516, u) + o * .944, lerp(T0[1], 903, u) + o * -.33], bar = (a, b, w0, w1, c, o = 0) => fP([at7(a, o - w0), at7(a, o + w0), at7(b, o + w1), at7(b, o - w1)], c);
    finger([[546, 1026], [540, 1058], [520, 1076]], [22, 20, 15], {base: SK.b, dark: SK.c}); finger([[562, 1024], [562, 1064], [542, 1088]], [24, 21, 16], {base: SK.b, dark: SK.c});
    finger([[520, 994], [528, 1030], [548, 1060], [566, 1082]], [30, 27, 23, 17], {base: SK.b, dark: SK.c});
    bar(.16, 1, 11, 9, fMix(PAL.amber, PAL.bark, .5)); bar(.16, 1, 5, 4.5, fMix(PAL.amber, PAL.paper, .25), 5); bar(.1, .18, 17, 11, fMix(PAL.bark, PAL.amber, .35)); bar(.072, .112, 17, 17, PAL.half); bar(.074, .11, 5, 5, PAL.sh1, -11);
    fP([at7(.08, -17), at7(.08, 17), at7(.004, 11), at7(-.008, 0), at7(.012, -13)], PAL.verm); fP([at7(.08, -17), at7(.08, -7), at7(.004, -3), at7(.012, -13)], css(mx(V, DK, .25)));
    body([[488, 954], [514, 950], [552, 954], [588, 972], [604, 992], [596, 1016], [570, 1036], [540, 1040], [512, 1024], [492, 1006]], SK.a, () => { tn([[484, 996], [520, 1006], [556, 1014], [606, 1008], [570, 1056], [500, 1050]], SK.b, 9); tn([[524, 956], [560, 962], [588, 980], [560, 978], [530, 968]], SK.hi, 7); for (const [x, y] of [[592, 986], [588, 1002], [572, 1018]]) ink([[506, 966 + (y - 986) * .5], [546, 970 + (y - 986) * .7], [x - 8, y - 4]], SK.b, 4, .9); for (const [x, y] of [[592, 988], [586, 1007]]) fE(x, y, 7, 5, SK.hi); ink([[512, 978], [532, 984], [560, 982]], fMix(PAL.skinSh, PAL.dusk, .35), 3.2, .55); });
    finger([[580, 1014], [602, 1048], [596, 1078], [584, 1104]], [26, 24, 20, 15], {nail: -1}); finger([[594, 992], [622, 1022], [614, 1056], [592, 1088]], [27, 25, 20, 15], {nail: -1});
  }
  let man = null; const MAN = () => man || (man = {top: sprite(-60, 440, 620, 520, () => { leftHand(); head(); collar(); }), sl: sprite(-60, 680, 330, 380, sleeve), fa: sprite(130, 900, 410, 190, forearm), ha: sprite(470, 890, 180, 340, hand)});
  // 照骨节放：A0→B0 这一段搬到 A→B，横着放大 k
  const seg = (s, A0, B0, A, B, k) => { g.save(); g.translate(A[0], A[1]); g.rotate(Math.atan2(B[1] - A[1], B[0] - A[0])); g.scale(Math.hypot(B[0] - A[0], B[1] - A[1]) / Math.hypot(B0[0] - A0[0], B0[1] - A0[1]), k); g.rotate(-Math.atan2(B0[1] - A0[1], B0[0] - A0[0])); g.translate(-A0[0], -A0[1]); put(s); g.restore(); };
  let K0 = 0; function arm(tip) {                                                               // 刷子尖在画面哪里 → 手、腕、肘
    if (!K0) { const [a, l] = brushA(2.6); K0 = P3(at(a, l, .002)); } const t = P3(tip), k = t[3] / K0[3], d = [t[0] - K0[0], t[1] - K0[1]], rot = clamp(-d[0] / 1500, -.1, .22), c = Math.cos(rot) * k, s = Math.sin(rot) * k, H7 = p => { const x = p[0] - T0[0], y = p[1] - T0[1]; return [t[0] + x * c - y * s, t[1] + x * s + y * c]; };
    const wr = H7(W0), e = [wr[0] - W0[0], wr[1] - W0[1]]; return {t, k, rot, H7, wr, el: [E0[0] + e[0] * .72, E0[1] + e[1] * .5]};
  }
  // 手臂落在绸上的影子：顺着手臂一条，离绸越远越软；刷子的影子收到笔尖
  function armShadow(q) {
    const off = h => [-h * 1.02, h * .42], P = [[q.t, 0, 5], [q.H7([588, 1110]), 105, 8], [q.H7([572, 1050]), 165, 30], [q.H7([540, 1000]), 215, 38], [q.wr, 235, 30], [[lerp(q.wr[0], q.el[0], .5), lerp(q.wr[1], q.el[1], .5)], 225, 46], [q.el, 215, 58]].map(([p, h, w]) => { const o = off(h * q.k); return [p[0] + o[0], p[1] + o[1], w * q.k, h]; });
    g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = PAL.sh1; for (let i = 0; i < 9; i++) { const m = 1 - i / 4, L = [], R = []; P.forEach((p, j) => { const a = P[Math.max(0, j - 1)], b = P[Math.min(P.length - 1, j + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, w = Math.max(1.5, p[2] + m * (2 + p[3] * .1)); L.push([p[0] - (b[1] - a[1]) / l * w, p[1] + (b[0] - a[0]) / l * w]); R.unshift([p[0] + (b[1] - a[1]) / l * w, p[1] - (b[0] - a[0]) / l * w]); }); g.globalAlpha = .13; g.fill(soft([...L, ...R])); } g.restore();
  }

  // 主角：远处弯腰看
  const heroOf = u => { const hs = .5 + .5 * Math.sin(u * 1.1), H0 = {who: 'hero', lod: 2, noSkis: 1, noPoles: 1, goggles: 'none', at: [.62, 0, 8.3], face: 2.3, sun: SUN, mood: 'smile', pose: pose('stand', {hip: [0, .9, -.12], hipR: [0, 22 + 3 * hs, 0], chest: [0, 20, 0], head: [0, -14, 0], hand: {L: [-.17, .56, .16], R: [.17, .56, .16]}, foot: {L: [-.13, .12, 0], R: [.13, .12, .03]}, mood: 'smile'}), tone: {lit: PAL.sh1, k: .06, shade: PAL.eve2, s: .12}}; return H0; };
  // 共用人物的绗缝在这个大小碎成斑：画一次，把雪衣的明暗揉开，重新收成三块大的（亮、本色、背光）
  let hk = null; const HERO7 = () => hk || (hk = (() => {
    const k = canvas(280, 460), X = k.getContext('2d'), keep = g; g = X; g.translate(-560, -220); drawPerson(heroOf(0)); g = keep; const w = 280, h = 460, im = X.getImageData(0, 0, w, h), d = im.data, M = new Float32Array(w * h), L = new Float32Array(w * h);
    for (let i = 0; i < w * h; i++) { const [r, q, b, a] = d.subarray(i * 4, i * 4 + 4); if (a > 60 && r > 130 && r - b > 75 && q - b > 45 && r - q < 95) { M[i] = 1; L[i] = r; } }
    const blur = (A, n) => { const o = new Float32Array(w * h), t = new Float32Array(w * h); for (let y = 0; y < h; y++) { let s = 0; for (let x = -n; x < w; x++) { if (x + n < w) s += A[y * w + x + n]; if (x - n - 1 >= 0) s -= A[y * w + x - n - 1]; if (x >= 0) t[y * w + x] = s; } } for (let x = 0; x < w; x++) { let s = 0; for (let y = -n; y < h; y++) { if (y + n < h) s += t[(y + n) * w + x]; if (y - n - 1 >= 0) s -= t[(y - n - 1) * w + x]; if (y >= 0) o[y * w + x] = s; } } return o; };
    const N = blur(blur(M, 11), 11), S = blur(blur(L, 11), 11), lean = i => .3 * (i % w) - .22 * (i / w), v = []; for (let i = 0; i < w * h; i++) if (M[i]) v.push(S[i] / N[i] + lean(i)); v.sort((a, b) => a - b); const q1 = v[v.length * .34 | 0], q2 = v[v.length * .86 | 0], C = [mx(C3(PAL.hero), C3(PAL.heroSh), .55), C3(PAL.hero), mx(C3(PAL.hero), C3(PAL.heroHi), .6)];
    for (let i = 0; i < w * h; i++) if (M[i]) { const f = S[i] / N[i] + lean(i) + 1.6 * NT[(i * 7) & 65535], c = C[f < q1 ? 0 : f < q2 ? 1 : 2]; for (let z = 0; z < 3; z++) d[i * 4 + z] = c[z]; }
    X.setTransform(1, 0, 0, 1, 0, 0); X.putImageData(im, 0, 0); return k;
  })());
  function draw(u) {
    const b = bake(); view3(VIEW); g.drawImage(b.room, 0, 0);
    // 远处：主角弯腰看，很小
    { const h = HERO7(); g.save(); g.translate(690, 640); g.rotate(.012 * Math.sin(u * 1.1)); g.translate(-690, -640); g.drawImage(h, 560, 220); g.restore(); }
    g.drawImage(b.k, 0, 0); drawLive(b, u);
    // 染匠：站在绸的左边，右手的刷子尖压在绸上
    const m = MAN(), [ba, bl] = brushA(u), q = arm(at(ba, bl, .002)), nod = .008 * Math.sin(u * 2.6);
    g.save(); g.clip(b.path); armShadow(q); g.restore();
    g.save(); g.translate(120, 760); g.rotate(nod); g.translate(-120, -760); put(m.top); g.restore();
    seg(m.fa, E0, W0, q.el, q.wr, q.k); seg(m.sl, [40, 780], E0, [40, 780], q.el, 1); g.save(); g.translate(q.t[0], q.t[1]); g.rotate(q.rot); g.scale(q.k, q.k); g.translate(-T0[0], -T0[1]); put(m.ha); g.restore();
    paperGrain();
  }
  shot(6, {cam: () => [4, 150, 0], draw});
})();
