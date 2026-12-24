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
      const fade = 1 - .5 * sst(1.7, 3.2, l); let tone = 1.02 + (.8 - dif) * 7.5 * fade + rod * .95 * fade + .5 * ns(a * 7 + 3, l * 2.2) - .55 * sst(.8, 1, ea) + .35 * sst(2.2, 4.6, l) * -1 + .55 * sst(.95, .45, l);
      const sheen = sst(.3, .9, spec) * (.75 + .5 * ns(a * 30, l * 3)); tone = clamp(tone - sheen * .9, 0, 3.98);
      const q = tone | 0; let f = tone - q; f = clamp((f - .5) / .5 + .5 + g1 * .6) * .8 + f * .2; const sh = mx(RAMP[q], RAMP[q + 1], f), weave = 1 + .012 * NT[((a * 1500 | 0) * 31 + 4096) & 65535] + .012 * NT[((l * 1500 | 0) * 17) & 65535], n = (j * W + i) * 4;
      const lay = C => [0, 1, 2].map(z => { const dye = 1 - C[z] / SILK[z]; return Math.min(255, (C[z] / SILK[z] * sh[z] + sheen * 34 * (dye > .1 ? .8 : .25)) * weave); });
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
    const wood = fMix(PAL.eve2, PAL.bark, .45), A = [-2.6, 5.4], dir = [.86, .51], wp = (s, y, off = 0) => [A[0] + dir[0] * s + dir[1] * off, y, A[1] + dir[1] * s - dir[0] * off], R = (s0, s1, y0, y1, c, off = 0) => Q([wp(s0, y0, off), wp(s1, y0, off), wp(s1, y1, off), wp(s0, y1, off)], c);
    fR(0, 0, W, H, fMix(PAL.eve2, PAL.sh3, .2)); for (let i = 0; i < 26; i++) { const x = -2.6 + i * .24; Q([[x, 0, .5], [x + .232, 0, .5], [x + .232, 0, 12], [x, 0, 12]], fMix(PAL.eve2, PAL.sh3, .26 + .12 * rnd(i, 3))); }
    R(0, 9, 0, 4, fMix(PAL.eve2, PAL.sh3, .3)); R(0, 9, 0, .28, fMix(PAL.eve2, PAL.cloth, .5));
    for (let n = 0; n < 5; n++) { const s0 = 1.15 + n * 1.12, s1 = s0 + 1.02, bar = fMix(PAL.sh2, PAL.bark, .35);
      R(s0 - .05, s1 + .05, .3, 1.32, wood); R(s0, s1, .35, 1.27, fMix(PAL.paper, PAL.sh1, .42)); R(s0, s1, .35, .62, fMix(PAL.paper, PAL.sh1, .72)); for (let a = 1; a < 4; a++) R(lerp(s0, s1, a / 4) - .01, lerp(s0, s1, a / 4) + .01, .35, 1.27, bar); for (let a = 1; a < 4; a++) R(s0, s1, lerp(.35, 1.27, a / 4) - .009, lerp(.35, 1.27, a / 4) + .009, bar);
      Q([wp(s0 + .1, .002, .5), wp(s1, .002, .5), wp(s1 - .75, .002, 2.1), wp(s0 - .65, .002, 2.1)], fMix(PAL.sh3, PAL.sh1, .4)); }
    for (const s of [.95, 4.45]) R(s, s + .14, 0, 4, wood, .06); R(0, 9, 1.34, 1.46, wood, .05);
    g = keep; const a = k.getContext('2d').getImageData(0, 0, W, H), s = new Uint32Array(a.data.buffer.slice(0)), t = new Uint32Array(a.data.buffer); for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const u = NT[(i * 7 + j * 1013) & 65535], v = NT[(i * 31 + j * 577) & 65535]; t[j * W + i] = s[Math.round(clamp(j + v * 2.2 + 1.5 * ns(i / 9, j / 9), 0, H - 1)) * W + Math.round(clamp(i + u * 2.2 + 1.5 * ns(i / 9 + 50, j / 9), 0, W - 1))]; }
    k.getContext('2d').putImageData(a, 0, 0); g = k.getContext('2d'); personShadow(heroOf(0)).draw(PAL.eve2, .5); tables(); g = keep; return k;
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

  // 主角：远处弯腰看
  const heroOf = u => { const hs = .5 + .5 * Math.sin(u * 1.1), H0 = {who: 'hero', lod: 1, noSkis: 1, noPoles: 1, goggles: 'none', at: [.62, 0, 8.3], face: 2.3, sun: SUN, mood: 'smile', pose: pose('stand', {hip: [0, .9, -.12], hipR: [0, 22 + 3 * hs, 0], chest: [0, 20, 0], head: [0, -14, 0], hand: {L: [-.17, .56, .16], R: [.17, .56, .16]}, foot: {L: [-.13, .12, 0], R: [.13, .12, .03]}, mood: 'smile'}), tone: {lit: PAL.sh1, k: .06, shade: PAL.eve2, s: .12}}; return H0; };
  function draw(u) {
    const b = bake(); view3(VIEW); g.drawImage(b.room, 0, 0);
    // 远处：主角弯腰看，很小
    const hero = heroOf(u);
    drawPerson(hero);
    // 染匠：站在绸的左边，右手的刷子尖压在绸上
    const [ba, bl] = brushA(u), tip = at(ba, bl, .002), bob = Math.sin(u * 2.6), dyer = {who: 'dyer', at: [-.6, 0, 1.66], face: 1.95, sun: SUN, hold: {kind: 'brush', tip: PAL.verm, len: .17, dir: [.28, -.82, -.2]}, pin: {tool: tip, handL: at(-HW - .01, 1.93, .035)}, pose: pose('brush', {hip: [0, .86, -.06], hipR: [0, 27 + bob, 0], chest: [2, 20, 0], head: [16, -12, 4], mood: {...MOODS.focus, eye: .7, brow: .05, tilt: -.12, curve: .12}}), look: [.25, -.9]};
    drawPerson({...dyer, lod: 2}); g.drawImage(b.k, 0, 0); drawLive(b, u);
    const S = personShadow({...dyer, height: (x, z) => { const [a, l] = toAL(x, z); return Math.abs(a) < HW + .3 ? lift(clamp(a, -HW, HW), l) : 0; }}); g.save(); g.clip(b.path); { const c = new Path2D(); [[-.4, 1.13], [.4, 1.13], [.4, 2.6], [-.4, 2.6]].forEach(([a, l], i) => { const q = P3(at(a, l)); c[i ? 'lineTo' : 'moveTo'](q[0], q[1]); }); g.clip(c); } /* 腿在绸底下，影子落不到绸上 */ g.globalCompositeOperation = 'multiply'; S.draw(PAL.sh1, .62, .035);
    { const D = [.28, -.82, -.2], n = Math.hypot(...D), p0 = tip, drop = d => { const q = v3.add(tip, v3.mul(D, -d / n)); let h = q[1] - .82; const x = q[0] - SUN[0] / SUN[1] * h, z = q[2] - SUN[2] / SUN[1] * h; const [a, l] = toAL(x, z); return P3(at(a, l)); }; const pts = [0, .06, .12, .18, .24].map(drop); for (const [w, c] of [[.016, .14], [.008, .28]]) fP(pts.map(q => [q[0], q[1]]), css(C3(PAL.sh2), c), true, w * pts[0][3]); }
    g.restore();
    drawPerson({...dyer, clipY: .845});
    paperGrain();
  }
  shot(6, {cam: () => [4, 150, 0], draw});
})();
