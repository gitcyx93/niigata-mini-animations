// ======== 雪地、山、树：几镜共用 ========
// 单位米，x 右、y 上、z 远。sun 一律是「从地面指向太阳」的方向 [x, y, z]，不用是单位长度：太阳在右后方低处就是 [1, .5, 1]（z 正 = 在画面深处 = 逆光）。
// 每帧画的东西都用当前的 view3；烘焙的东西按 key 存一次，换了镜头、太阳、颜色就要换 key。
// 画人和画雪的先后：天 → 山 → drawImage(bakeSnow(…), 0, 0, W, H) → drawTrack → castShadow → 树和人（远的先画）→ drawSpray / drawPuff → snowfall → paperGrain
// 下面这些名字是全局的，其余都关在函数里：
const {
  // snowLook(名字)：一套雪的颜色 {paper, half, sh1, sh2, sh3}。名字有 day（默认）、morning、gold（逆光、黄昏前）、eve（暮蓝）、night（夜滑）。可以 {...snowLook('day'), sh1: '#…'} 改一档
  snowLook,
  // bakeSnow(key, {view, height, sun, casters, colors, lights, tracks, contrast, haze, sheen, far, scale, out})：雪面烘焙成画布，画法 g.drawImage(bakeSnow(…), 0, 0, W, H)。没有雪的地方透明。每个选项见函数上面
  bakeSnow,
  // lampPool(x, z, color, {height, up, power, reach})：做一盏灯，放进 bakeSnow 的 lights: [lampPool(…), …]。up 灯高（米），power 亮度（1 左右），reach 照多远（米）
  lampPool,
  // slopeSnow(angle, seed, {roll, wind, groom, groomDir, crest})：高度函数，往 z 正方向升高 angle 度的宽缓雪坡。crest 是坡顶在 z 多远，过了就圆圆地往下掉，仰视时坡才有一条干净的边。roll 大起伏的倍数，wind 风纹的倍数，groom: [[x0, x1], …] 哪几条有压雪车的细条纹
  slopeSnow,
  // pillow(base, [{x, z, rx, rz, h, turn}, …])：高度函数，在 base（另一个高度函数，或一个数）上堆几个软雪包，边塌下去。h 可以是负的，就是坐出来的坑
  pillow,
  // snowBank(base, {z, h, soft, seed, side})：高度函数，沿 x 方向一道软的雪堆边：z 以远（side: -1 则以近）高出 h 米，边是圆的、弯弯扭扭的
  snowBank,
  // drawDay(key, k, {view, height, casters, path, colors, n})：太阳扫过一天。画 k（0 早上 ~ 1 傍晚）这一刻的雪面和树影，返回 {sun, colors, tree(key, x, z, h)}
  drawDay,
  // drawTrack(points, {upto, mode, width, sun, height, colors, lights, seed})：滑行轨迹。夜里 lights 和 bakeSnow 给同一份。points 是 [[x, z], …] 或 [[x, z, 刹车 0~1], …]，会自己接成顺的曲线
  drawTrack,
  // trackAt(points, upto)：轨迹走到 upto 时人在哪、朝哪：{x, z, dx, dz, turn}。turn 是弯的急缓，正的是往行进方向的右边拐。人的位置用它，就和 drawTrack 对得上
  trackAt,
  // castShadow(x, z, {w, h, y, lean, sun, height, colors})：每帧画会动的人的影子，落在起伏的雪上会跟着弯。y 离雪面多高（跳起来时），lean 头往 x 偏多少米
  castShadow,
  // drawSpray(at, dir, u, {speed, dur, amount, size, sun, backlit, height, colors, seed})：雪板甩出来的雪粉、雪墙。u 是从开始甩起的秒数，dur 是甩了多久
  drawSpray,
  // drawPuff(at, u, {amount, size, sun, backlit, height, colors, seed})：摔倒扬起的一团，u 是摔下去以后的秒数，约 1.8 秒散完
  drawPuff,
  // snowTree(key, x, z, h, {height, y, sun, colors, slim, load, px, lights})：压着雪的杉树。load 雪多厚，lights 和 bakeSnow 给同一份，树也会被灯染上颜色。同一个 key 就是同一棵。影子：casters 里放 {tree: key, x, z, h, slim}
  snowTree,
  // bareTree(key, x, z, h, {height, y, sun, colors, px})：枝上积雪的枯树。影子：casters 里放 {bare: key, x, z, h}
  bareTree,
  // bakeMountain(key, {w, h, sun, colors, tall, forest, runs, tree, seed})：妙高山，透明底画布，w × h 像素（默认 1080 × 324），山脚在画布底边。sun 照这里的 x 右 y 上 z 远
  bakeMountain,
  // paperGrain(a)：全片最后盖一层很轻的纸纹。a 是深浅，默认 1
  paperGrain,
  // snowfall(t, {seed, density, wind, loop, color, size, near})：飘雪。loop 秒正好循环一圈（默认全片长 T），density 默认 1，wind 横着飘，每秒几百像素的倍数，near 近处大雪片多少
  snowfall,
} = (() => {
  const cache = {}, keep = (k, f) => cache[k] || (cache[k] = f());
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
  const rgb = c => Array.isArray(c) ? c : c[0] === '#' ? hex(c).slice(0, 3) : c.match(/[\d.]+/g).slice(0, 3).map(Number);
  const css = (c, a = 1) => { const q = rgb(c); return `rgba(${q[0] | 0},${q[1] | 0},${q[2] | 0},${a})`; };
  const mixA = (a, b, k) => { a = rgb(a); b = rgb(b); return [0, 1, 2].map(i => a[i] + (b[i] - a[i]) * k); };
  const sst = (a, b, x) => { x = (x - a) / (b - a); x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); };
  const hash = s => { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) % 99991; return h; };
  const ground = (height, x, z) => typeof height === 'function' ? height(x, z) : height || 0;

  // ---- 噪声：查表，烘焙一张要算上千万次 ----
  const NT = (() => { const a = new Float32Array(65536); let s = 48271; for (let i = 0; i < 65536; i++) { s = (s + 0x6D2B79F5) | 0; let q = Math.imul(s ^ (s >>> 15), 1 | s); q = (q + Math.imul(q ^ (q >>> 7), 61 | q)) ^ q; a[i] = ((q ^ (q >>> 14)) >>> 0) / 2147483648 - 1; } return a; })();
  function ns(x, z) {
    const i = Math.floor(x), j = Math.floor(z); let u = x - i, v = z - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
    const a = (j & 255) << 8, b = ((j + 1) & 255) << 8, p = i & 255, q = (i + 1) & 255, m = NT[a | p], n = NT[b | p];
    const c = m + (NT[a | q] - m) * u; return c + (n + (NT[b | q] - n) * u - c) * v;
  }
  const fbm = (x, z, o = 4) => { let s = 0, a = .5; for (let i = 0; i < o; i++) { s += a * ns(x, z); const t = x * 1.6 - z * 1.2 + 17.3; z = x * 1.2 + z * 1.6 + 5.1; x = t; a *= .5; } return s; };
  // 颗粒：256 见方，去掉了大块的明暗，铺开看不出方格
  const GR = (() => {
    const n = 256, a = new Float32Array(n * n), o = new Float32Array(n * n); for (let i = 0; i < n * n; i++) a[i] = NT[(i * 7 + 13) & 65535];
    const at = (x, y) => a[((y & 255) << 8) | (x & 255)];
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const m = at(x, y) + .6 * (at(x + 1, y) + at(x, y + 1)), l = (at(x - 2, y) + at(x + 3, y) + at(x, y - 2) + at(x, y + 3)) * .3; o[y << 8 | x] = (m - l) * .42; }
    return o;
  })();

  // ---- 收档：t 是 0（纸）到 4（sh3），档和档之间靠颗粒过渡 ----
  function press(t, gr, C, o, i, soft = .42) {
    t = t < 0 ? 0 : t > 3.999 ? 3.999 : t; const k = t | 0, f = t - k; let b = (f - .5) / soft + .5 + gr * .85; b = b < 0 ? 0 : b > 1 ? 1 : b; b = b * .86 + f * .14;
    const p = C[k], q = C[k + 1]; o[i] = p[0] + (q[0] - p[0]) * b; o[i + 1] = p[1] + (q[1] - p[1]) * b; o[i + 2] = p[2] + (q[2] - p[2]) * b;
  }
  const LOOK = {
    day: () => ({paper: PAL.paper, half: PAL.half, sh1: PAL.sh1, sh2: PAL.sh2, sh3: PAL.sh3}),
    morning: () => ({paper: mixA(PAL.paper, PAL.sky, .3), half: mixA(PAL.half, PAL.sky, .55), sh1: mixA(PAL.sh1, PAL.skyHi, .25), sh2: PAL.sh2, sh3: PAL.sh3}),
    gold: () => ({paper: mixA(PAL.paper, PAL.gold, .42), half: mixA(mixA(PAL.half, PAL.gold, .3), PAL.rose, .38), sh1: mixA(PAL.sh1, PAL.rose, .28), sh2: mixA(PAL.sh2, PAL.dusk, .6), sh3: mixA(PAL.sh3, PAL.dusk, .45)}),
    eve: () => ({paper: mixA(PAL.sh1, PAL.sh2, .5), half: PAL.sh2, sh1: mixA(PAL.sh3, PAL.sh2, .3), sh2: mixA(PAL.sh3, PAL.eve, .7), sh3: mixA(PAL.eve, PAL.eve2, .6)}),
    night: () => ({paper: mixA(PAL.night2, PAL.sh3, .62), half: mixA(PAL.night2, PAL.sh3, .36), sh1: mixA(PAL.night2, PAL.sh3, .12), sh2: mixA(PAL.night2, PAL.night, .45), sh3: PAL.night}),
  };
  const snowLook = n => LOOK[n || 'day']();
  const five = c => { const o = {...snowLook(), ...(typeof c === 'string' ? snowLook(c) : c)}; return [o.paper, o.half, o.sh1, o.sh2, o.sh3].map(rgb); };

  // ======== 高度函数 ========
  // 都是 f(x, z, 看得清多细)；第三个数是这一点上一个像素有几米，比它细的纹路自动收掉，远处就不会闪。自己另写 height(x, z) 也行，不管第三个数
  // f.base 是去掉细纹的样子，追影子时用，快很多；没有就用 f 自己
  function slopeSnow(angle = 12, seed = 1, {roll = 1, wind = 1, groom = [], groomDir = 0, crest} = {}) {
    const k = Math.tan(angle * Math.PI / 180), a = seed * 17.31, b = seed * 9.77, gc = Math.cos(groomDir), gs = Math.sin(groomDir);
    const base = (x, z) => k * z + roll * (1.15 * ns(x / 21 + a, z / 27 + b) + .46 * ns(x / 8.3 + z / 30 + b, z / 11 - a) + .085 * ns(x / 2.9 - a, z / 4.1 + b)) - (crest !== undefined && z > crest ? Math.min(k + .5, (z - crest) * .012) * (z - crest) : 0);
    const f = (x, z, d = 0) => {
      let y = base(x, z), m = 0;
      for (const [p, q] of groom) { const w = x + .5 * ns(z / 9 + a, p); m = Math.max(m, sst(p - .25, p + .25, w) * (1 - sst(q - .25, q + .25, w))); }
      if (m > 0 && d < .16) { const s = (x * gc + z * gs) * TAU / .27; y += m * .0075 * sst(-.55, .35, ns(x / 3.1 + b, z / 5.5 + a)) * Math.sin(s) * (1 - sst(.05, .16, d)); }
      if (wind && d < .5) {          // 风纹：斜着的长条，边缘弯，一阵一阵的，不是满地都有
        const e = (1 - m) * wind, u = x * .82 + z * .57, v = z * .82 - x * .57, p = .35 + .65 * sst(-.35, .45, ns(x / 6.5 + b, z / 9 - b)), w = v + .5 * ns(u / 2.3 + a, v / 1.7);
        y += e * p * (1 - sst(.2, .5, d)) * .05 * ns(u / 3.4 + b, w / .95 + a); if (d < .2) y += e * p * (1 - sst(.07, .2, d)) * .016 * ns(u / 1.2 - a, w / .33 + b);
      }
      return y;
    };
    f.base = base; return f;
  }
  const asH = b => typeof b === 'function' ? b : () => b || 0;
  const baseOf = f => f.base || f;
  function pillow(base, list) {
    const b = asH(base), P = list.map(p => ({...p, rz: p.rz || p.rx, c: Math.cos(p.turn || 0), s: Math.sin(p.turn || 0)}));
    const add = (x, z) => { let y = 0; for (const p of P) { const X = x - p.x, Z = z - p.z, u = (X * p.c + Z * p.s) / p.rx, v = (Z * p.c - X * p.s) / p.rz, q = u * u + v * v; if (q > 2.2) continue; const r = q + .16 * ns(x / p.rx * 1.7 + p.x, z / p.rz * 1.7), t = 1 - sst(.12, 1.5, r); y += p.h * t * (1.15 - .15 * t); } return y; };
    const f = (x, z, d) => b(x, z, d) + add(x, z), bb = baseOf(b); f.base = (x, z) => bb(x, z) + add(x, z); return f;
  }
  function snowBank(base, {z: z0 = 0, h = .6, soft = .7, seed = 1, side = 1} = {}) {
    const b = asH(base), add = (x, z) => { const e = (z - z0) * side + .55 * soft * ns(x / 1.9 + seed * 5.3, seed) + .3 * soft * ns(x / .7, seed * 3.1), t = sst(-soft * .45, soft * 1.25, e); return h * (Math.sqrt(t) * .55 + t * .45) * (1 + .16 * ns(x / 1.3 + seed, z / 1.1)); };
    const f = (x, z, d) => b(x, z, d) + add(x, z), bb = baseOf(b); f.base = (x, z) => bb(x, z) + add(x, z); return f;
  }

  // ======== 投影用的牌子 ========
  // 一张剪影存成几层越来越糊的格子：影子落得越远，取越糊的一层
  function mips(a, w, h) {
    const L = [{r: 0, a}]; let cur = a;
    for (const r of [1, 2, 4, 8]) { for (let n = 0; n < 2; n++) { const o = new Float32Array(w * h), q = new Float32Array(w * h), d = 2 * r + 1; for (let y = 0; y < h; y++) { let s = 0; for (let x = -r; x < w; x++) { if (x + r < w) s += cur[y * w + x + r]; if (x - r - 1 >= 0) s -= cur[y * w + x - r - 1]; if (x >= 0) o[y * w + x] = s / d; } } for (let x = 0; x < w; x++) { let s = 0; for (let y = -r; y < h; y++) { if (y + r < h) s += o[(y + r) * w + x]; if (y - r - 1 >= 0) s -= o[(y - r - 1) * w + x]; if (y >= 0) q[y * w + x] = s / d; } } cur = q; } L.push({r: r * 1.6, a: cur}); }
    return {w, h, L};
  }
  // 画布的不透明处变成剪影，四周留 1/8 的空，好让边糊开
  const maskOf = (cv0, key) => keep('mask|' + key, () => { const w = 96, h = 128, c = canvas(w, h), x = c.getContext('2d'); x.drawImage(cv0, 12, 16, w - 24, h - 32); const d = x.getImageData(0, 0, w, h).data, a = new Float32Array(w * h); for (let i = 0; i < a.length; i++) a[i] = d[i * 4 + 3] / 255; return mips(a, w, h); });
  const pick = (a, w, h, u, v) => { const i = Math.floor(u), j = Math.floor(v); if (i < 0 || j < 0 || i >= w - 1 || j >= h - 1) return 0; const p = u - i, q = v - j, n = j * w + i; return (a[n] * (1 - p) + a[n + 1] * p) * (1 - q) + (a[n + w] * (1 - p) + a[n + w + 1] * p) * q; };
  function maskAt(m, u, v, blur) {      // u 0~1 从左到右，v 0~1 从脚到头，blur 用牌子高度的几分之几
    const X = 12 + u * (m.w - 24) - .5, Y = m.h - 16 - v * (m.h - 32) - .5; if (X < 0 || Y < 0 || X > m.w - 1 || Y > m.h - 1) return 0;
    const b = blur * (m.h - 32); let i = 0; while (i < 3 && m.L[i + 1].r < b) i++; const p = m.L[i], q = m.L[i + 1], k = clamp((b - p.r) / (q.r - p.r)); return pick(p.a, m.w, m.h, X, Y) * (1 - k) + pick(q.a, m.w, m.h, X, Y) * k;
  }
  function caster(c, H0) {              // 整理成 {x, y, z, w, h, mask, nx, nz（牌子朝哪，没有就永远正对太阳）}
    const y = c.y === undefined ? H0(c.x, c.z) : c.y, h = c.h || 1.7, o = {x: c.x, y: y - .04 * Math.min(1, h), z: c.z, h, w: c.w || (c.r ? c.r * 2 : .5), mask: null, face: null, off: [0], blur: c.blur || 0};
    if (c.tree !== undefined) { const s = treeSide(c.tree, c.slim); o.mask = s.mask; o.w = h * s.w; o.y = y; o.round = 1; }
    else if (c.bare !== undefined) { const s = bareSprite(c.bare); o.mask = maskOf(s.c, 'bare' + c.bare); o.w = h * s.w; }
    else if (c.mask) { o.mask = maskOf(c.mask, c.key || (c.mask.__k = c.mask.__k || 'm' + (++uid))); }
    if (c.ang !== undefined) { o.face = [Math.sin(c.ang), Math.cos(c.ang)]; if (c.deep) { const n = Math.max(2, Math.min(14, Math.ceil(c.deep / .05))); o.off = Array.from({length: n + 1}, (_, i) => c.deep * (i / n - .5)); o.blur += c.deep / n * .5; } }
    return o;
  }
  let uid = 0;
  // 一点往光的方向看，被这块牌子挡了多少。pen 是影子每远一米糊开几米
  function blocked(c, x, y, z, s, pen, tmax) {
    const sh = Math.hypot(s[0], s[2]) || 1e-6; let nx = s[0] / sh, nz = s[2] / sh; if (c.face) { nx = c.face[0]; nz = c.face[1]; }
    const den = nx * s[0] + nz * s[2]; if (Math.abs(den) < .02) return 0; let best = 0;
    for (const o of c.off) {
      const t = ((c.x - x) * nx + (c.z - z) * nz + o) / den; if (t < 0 || t > tmax) continue;
      const v = (y + s[1] * t - c.y) / c.h; if (v < -.2 || v > 1.25) continue;
      const l = (x + s[0] * t - c.x) * nz - (z + s[2] * t - c.z) * nx, u = l / c.w + .5; if (u < -.6 || u > 1.6) continue;
      const b = t * pen + c.blur + .012; let k;
      if (c.mask) k = maskAt(c.mask, u, Math.max(v, .001), b / c.h);
      else { const e = c.w * .5, top = c.h - y - s[1] * t + c.y, rr = Math.min(e, c.h * .5), ww = top < rr ? Math.sqrt(Math.max(0, 1 - (1 - top / rr) ** 2)) * e : e; k = sst(-b, b, ww - Math.abs(l)) * sst(-b, b, top); }
      if (k > best) best = k;
    }
    return best;
  }

  // ======== bakeSnow ========
  // view      view3 的参数，或 view3 返回的对象　　height  高度函数　　sun  指向太阳
  // casters   投影子的东西：{tree: key, x, z, h}、{bare: key, x, z, h}、{x, z, w, h}（圆头的柱子，人用这个）、{mask: 画布, x, z, w, h, ang, deep}（立着的牌子、字，ang 0 正对 z，deep 厚度）
  // colors    snowLook 的名字或一套颜色　　lights  [lampPool(…), …]
  // tracks    已经滑完、不再动的轨迹：[{points, mode, width, …}, …]，和 drawTrack 一样的参数，直接压进雪面，每帧不花时间
  // contrast  起伏的明暗有多强，默认 1；晒到的地方太灰就调小，太平就调大　　shade  影子深浅，默认 1
  // soft      影子每远一米糊开几米，默认 .014
  // haze      [颜色, 从几米, 到几米, 最多多少]　　sheen  [颜色, 多少]：逆光时朝太阳那边雪面发亮　　far  最远算到几米
  // scale     算光影的精细，默认 .5；out  成图的精细，默认 1（颗粒最细），一镜要存很多张时用 .5
  // 同一个镜头、同一个 height 函数连着烘焙几张（只换太阳）时，视线只算一次，后面的快一倍
  // 高度表：追起伏的影子要反复问同一片地有多高，先按格子算好再查，快好几倍。格子外照旧现算。box [x0, x1, z0, z1, 一格几米]
  const table = (hb, [x0, x1, z0, z1, e]) => { const n = Math.ceil((x1 - x0) / e) + 2, m = Math.ceil((z1 - z0) / e) + 2, a = new Float32Array(n * m); for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) a[j * n + i] = hb(x0 + i * e, z0 + j * e); return (x, z) => { const u = (x - x0) / e, v = (z - z0) / e; if (u < 0 || v < 0 || u >= n - 1 || v >= m - 1) return hb(x, z); const i = u | 0, j = v | 0, p = u - i, q = v - j, k = j * n + i; return (a[k] * (1 - p) + a[k + 1] * p) * (1 - q) + (a[k + n] * (1 - p) + a[k + n + 1] * p) * q; }; };
  let geo = null, tabs = new WeakMap();
  const bakeSnow = (key, o) => keep('snow|' + key, () => {
    const V0 = V3, S = o.scale || .5, w = Math.round(W * S), h = Math.round(H * S), N = w * h, hf = asH(o.height), hb = baseOf(hf);
    const V = view3(o.view.f ? o.view : {...o.view}); V3 = V0;
    const rc = o.rect && [o.rect[0] * S - 3, o.rect[1] * S - 3, (o.rect[0] + o.rect[2]) * S + 3, (o.rect[1] + o.rect[3]) * S + 3], vk = [V.eye, V.f, V.r, V.F, S, o.far, o.rect].join(); if (!geo || geo.k !== vk || geo.hf !== hf) geo = {k: vk, hf, ...trace(V, hf, w, h, S, o.far || 500, rc)};
    const {D, X, Y, Z, NX, NY, NZ, CV} = geo, s = v3.norm(o.sun || [-.6, .5, .4]), C = five(o.colors), ref = [];
    for (let i = 3; i < N; i += 397) if (D[i]) ref.push(NX[i] * s[0] + NY[i] * s[1] + NZ[i] * s[2]);
    ref.sort((a, b) => a - b); const L0 = o.like && cache['L0|' + o.like] || Math.max(.06, ref[Math.floor(ref.length * .5)] || .5); cache['L0|' + key] = L0;
    const gain = 10 * (o.contrast === undefined ? 1 : o.contrast) / Math.pow(Math.max(.25, Math.hypot(s[0], s[2])), .5), shade = o.shade === undefined ? 1 : o.shade, pen = o.soft || .014;
    // 雪自己的起伏投的影子：隔一个点算一次
    let ht = hb; if (o.table) { ht = tabs.get(hf); if (!ht) tabs.set(hf, ht = table(hb, o.table)); }
    const w2 = (w >> 1) + 2, h2 = (h >> 1) + 2, SH = new Float32Array(w2 * h2), nS = 15;
    const lim = (q, m, e) => rc ? Math[e ? 'min' : 'max'](e ? m : 0, Math.round(q)) : e ? m : 0, x0 = rc ? lim(rc[0], w, 0) : 0, y0 = rc ? lim(rc[1], h, 0) : 0, x1 = rc ? lim(rc[2] + 1, w, 1) : w, y1 = rc ? lim(rc[3] + 1, h, 1) : h;      // 只算一小块时，别的地方不用走
    for (let j = y0 >> 1; j < Math.min(h2, (y1 >> 1) + 2); j++) for (let i = x0 >> 1; i < Math.min(w2, (x1 >> 1) + 2); i++) {
      const n = Math.min(h - 1, j * 2) * w + Math.min(w - 1, i * 2), d = D[n]; if (!d) continue; let m = 0, t = .1 + d * .004; const x = X[n], z = Z[n], y = hb(x, z) + .01 + d * .0006;
      for (let q = 0; q < nS; q++) { const e = (ht(x + s[0] * t, z + s[2] * t) - y - s[1] * t) / (t * (pen + .022) + .015); if (e > m) { m = e; if (m > 1) break; } t = t * 1.42 + .05; }
      SH[j * w2 + i] = sst(0, 1, m);
    }
    const cs = (o.casters || []).map(c => caster(c, hb)), lamps = (o.lights || []).map(l => ({...l, y: l.y === undefined ? hb(l.x, l.z) + l.up : l.y, c: rgb(l.color)}));
    const TN = new Float32Array(N), LG = lamps.length ? lamps.map(() => new Float32Array(N)) : null, sky = v3.norm([-s[0] * .8, 1, -s[2] * .8]);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) {
      const n = j * w + i; if (!D[n]) continue; const nx = NX[n], ny = NY[n], nz = NZ[n], x = X[n], y = Y[n], z = Z[n];
      const l = nx * s[0] + ny * s[1] + nz * s[2], a = nx * sky[0] + ny * sky[1] + nz * sky[2]; let f = (L0 - l) * gain - .02; f = f < 0 ? 0 : f; if (f > 1.6) f = 1.6 + (f - 1.6) * .55; if (f > 3.2) f = 3.2;
      const u = i / 2, v = j / 2, p = u | 0, q = v | 0, fu = u - p, fv = v - q, m = q * w2 + p; let sd = (SH[m] * (1 - fu) + SH[m + 1] * fu) * (1 - fv) + (SH[m + w2] * (1 - fu) + SH[m + w2 + 1] * fu) * fv;
      for (const c of cs) { if (sd > .98) break; const k = blocked(c, x, y, z, s, pen, 1e4); if (k > sd) sd = k; }
      let t = f; if (sd > 0) { let q2 = (2.55 + (.93 - a) * 3.4) * shade; q2 = q2 < 1.9 ? 1.9 : q2 > 3.7 ? 3.7 : q2; t = f + (Math.max(q2, f) - f) * sd; }
      TN[n] = t;
      if (LG) for (let k = 0; k < lamps.length; k++) { const q3 = lamps[k], dx = q3.x - x, dy = q3.y - y, dz = q3.z - z, dd = dx * dx + dy * dy + dz * dz; if (dd > q3.reach * q3.reach) continue; const dl = Math.sqrt(dd), r = [dx / dl, dy / dl, dz / dl], c0 = nx * r[0] + ny * r[1] + nz * r[2]; if (c0 <= 0) continue; const e = 1 - dl / q3.reach, U = q3.y - hb(q3.x, q3.z); let E = q3.power * c0 * 2.2 * U * U / (dd + U * U) * e * e * (3 - 2 * e) * 1.15; if (E > .03) for (const c of cs) if ((c.x - x) ** 2 + (c.z - z) ** 2 < dd * 1.3 + c.w * c.w) E *= 1 - .85 * blocked(c, x, y, z, r, .06, dl); LG[k][n] = E; }
    }
    // 收档：回到成图的尺寸再压颗粒，边是利的，颗粒是细的
    const O = o.out || 1, ow = Math.round(W * O), oh = Math.round(H * O), c = canvas(ow, oh), x = c.getContext('2d'), im = x.createImageData(ow, oh), d = im.data, R = w / ow, hz = o.haze && {c: rgb(o.haze[0]), a: o.haze[1], b: o.haze[2], m: o.haze[3] || .7}, sn = o.sheen && {c: rgb(o.sheen[0]), k: o.sheen[1]}, plain = !LG && !hz && !sn;
    const [ox0, oy0, ox1, oy1] = rc ? [Math.floor(x0 / R), Math.floor(y0 / R), Math.min(ow, Math.ceil(x1 / R)), Math.min(oh, Math.ceil(y1 / R))] : [0, 0, ow, oh];
    for (let j = oy0; j < oy1; j++) {
      let v = (j + .5) * R - .5; v = v < 0 ? 0 : v; let q = v | 0; if (q > h - 2) q = h - 2; const fv = v - q;
      for (let i = ox0; i < ox1; i++) {
        let u = (i + .5) * R - .5; u = u < 0 ? 0 : u; let p = u | 0; if (p > w - 2) p = w - 2; const fu = u - p, n = q * w + p, a = D[n] ? (1 - fu) * (1 - fv) : 0, b = D[n + 1] ? fu * (1 - fv) : 0, e = D[n + w] ? (1 - fu) * fv : 0, f = D[n + w + 1] ? fu * fv : 0, A = a + b + e + f; if (A < .2) continue;
        const k = (j * ow + i) * 4, gr = GR[(j & 255) << 8 | (i & 255)]; if (plain) { press((TN[n] * a + TN[n + 1] * b + TN[n + w] * e + TN[n + w + 1] * f) / A, gr, C, d, k); d[k + 3] = 255 * clamp((CV[n] * a + CV[n + 1] * b + CV[n + w] * e + CV[n + w + 1] * f - .12) / .76); continue; } const mx = F => (F[n] * a + F[n + 1] * b + F[n + w] * e + F[n + w + 1] * f) / A;
        press(mx(TN), gr, C, d, k); let r0 = d[k], g0 = d[k + 1], b0 = d[k + 2];
        if (LG) for (let m = 0; m < LG.length; m++) { let E = mx(LG[m]); if (E < .015) continue; const L = lamps[m].c; E = E * 4; let z = E | 0, fr = E - z; fr = clamp((fr - .5) / .42 + .5 + gr * .9); E = (z + fr * .85 + (E - z) * .15) / 4; const y = Math.min(.92, E), hi = clamp(E - .72) * .55, dk = 1 - .16 * (4 - y * 4) * (y < 1 ? .5 : 0); r0 += (L[0] * dk + (255 - L[0]) * hi - r0) * y; g0 += (L[1] * dk + (246 - L[1]) * hi - g0) * y; b0 += (L[2] * dk + (234 - L[2]) * hi - b0) * y; }
        if (sn) { const nn = fu > .5 ? n + 1 : n, ax = X[nn] - V.eye[0], ay = Y[nn] - V.eye[1], az = Z[nn] - V.eye[2], al = Math.hypot(ax, ay, az) || 1, nd = (ax * NX[nn] + ay * NY[nn] + az * NZ[nn]) / al, z = Math.max(0, (ax / al - 2 * nd * NX[nn]) * s[0] + (ay / al - 2 * nd * NY[nn]) * s[1] + (az / al - 2 * nd * NZ[nn]) * s[2]); let y = sn.k * Math.pow(z, 14) * clamp(1.3 - mx(TN) * .5); y = clamp(y + gr * y * .8); r0 += (sn.c[0] - r0) * y; g0 += (sn.c[1] - g0) * y; b0 += (sn.c[2] - b0) * y; }
        if (hz) { const y = hz.m * sst(hz.a, hz.b, mx(D) + gr * 6); r0 += (hz.c[0] - r0) * y; g0 += (hz.c[1] - g0) * y; b0 += (hz.c[2] - b0) * y; }
        d[k] = r0; d[k + 1] = g0; d[k + 2] = b0; d[k + 3] = 255 * clamp((CV[n] * a + CV[n + 1] * b + CV[n + w] * e + CV[n + w + 1] * f - .12) / .76);
      }
    }
    x.putImageData(im, 0, 0, ox0, oy0, ox1 - ox0, oy1 - oy0);
    if (o.tracks) { const g0 = g, v0 = V3; g = x; V3 = V; try { x.setTransform(O, 0, 0, O, 0, 0); for (const t of o.tracks) drawTrack(t.points, {sun: o.sun, height: hf, colors: o.colors, lights: o.lights, ...t}); x.setTransform(1, 0, 0, 1, 0, 0); } finally { g = g0; V3 = v0; } }
    return c;
  });
  // 逐像素求视线和雪面的交点。先隔 8 点老老实实地走一遍，再从附近的距离起步，两三步就到
  function trace(V, hf, w, h, S, far, rc) {          // rc 只算这一块 [左, 上, 右, 下]
    const N = w * h, D = new Float32Array(N), X = new Float32Array(N), Y = new Float32Array(N), Z = new Float32Array(N), NX = new Float32Array(N), NY = new Float32Array(N), NZ = new Float32Array(N), CV = new Float32Array(N), hb = baseOf(hf), [ex, ey, ez] = V.eye, px = 1 / (V.F * S), d = [0, 0, 0];
    const dir = (i, j) => { const a = ((i + .5) / S - W / 2) / V.F, b = (H / 2 - (j + .5) / S) / V.F; const x = V.f[0] + V.r[0] * a + V.u[0] * b, y = V.f[1] + V.r[1] * a + V.u[1] * b, z = V.f[2] + V.r[2] * a + V.u[2] * b, l = Math.sqrt(x * x + y * y + z * z); d[0] = x / l; d[1] = y / l; d[2] = z / l; };
    const walk = (t, f, max = 900) => { for (let k = 0; k < 8 && ey + d[1] * t < f(ex + d[0] * t, ez + d[2] * t, t * px); k++) t *= .8; const c = Math.sqrt(d[0] * d[0] + d[2] * d[2]) * 1.35 - d[1]; for (let k = 0; k < max && t < far; k++) { const q = ey + d[1] * t - f(ex + d[0] * t, ez + d[2] * t, t * px); if (q < t * 4e-4 + .0005) return t; t += Math.max(q / Math.max(.25, c), t * .0015); } return 0; };
    const cw = Math.ceil(w / 8) + 1, ch = Math.ceil(h / 8) + 1, G = new Float32Array(cw * ch);
    for (let j = 0; j < ch; j++) for (let i = 0; i < cw; i++) { dir(i * 8, j * 8); G[j * cw + i] = walk(.1, hb); }
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      if (rc && (i < rc[0] || j < rc[1] || i > rc[2] || j > rc[3])) continue;
      const a = i >> 3, b = j >> 3; let lo = 1e9, hi = 0, miss = 0;
      for (let q = -1; q < 3; q++) for (let p = -1; p < 3; p++) { const A = a + p, B = b + q; if (A < 0 || B < 0 || A >= cw || B >= ch) continue; const v = G[B * cw + A]; if (!v) { miss++; continue; } if (v < lo) lo = v; if (v > hi) hi = v; }
      if (!hi) continue; dir(i, j); let t;
      if (!miss && hi < lo * 1.22) {
        const u = i / 8 - a, v = j / 8 - b, n = b * cw + a; let t0 = (G[n] * (1 - u) + G[n + 1] * u) * (1 - v) + (G[n + cw] * (1 - u) + G[n + cw + 1] * u) * v; const F = t => ey + d[1] * t - hf(ex + d[0] * t, ez + d[2] * t, t * px); let q0 = F(t0), t1 = t0 + (q0 > 0 ? .012 : -.012) * t0, q1 = F(t1); t = 0;
        for (let k = 0; k < 5; k++) { const den = q0 - q1; if (Math.abs(den) < 1e-9) break; const t2 = t1 + q1 * (t1 - t0) / den; if (!(t2 > lo * .8 && t2 < hi * 1.25)) break; t0 = t1; q0 = q1; t1 = t2; q1 = F(t1); if (Math.abs(q1) < t1 * 3e-4 + .0005) { t = t1; break; } }
        if (!t) t = walk(lo * .9, hf);
      } else t = walk(lo * .85, hf);
      if (!t) continue; const n = j * w + i, x = ex + d[0] * t, z = ez + d[2] * t, f = t * px, e = Math.max(.012, f * 1.3), y = hf(x, z, f), nx = y - hf(x + e, z, f), nz = y - hf(x, z + e, f), l = Math.sqrt(nx * nx + e * e + nz * nz);
      D[n] = t; X[n] = x; Y[n] = y; Z[n] = z; NX[n] = nx / l; NY[n] = e / l; NZ[n] = nz / l;
    }
    for (let n = 0; n < N; n++) if (D[n]) CV[n] = 1;          // 天际线：露出半个像素的地方算出露了几成，边就不是台阶
    if (!rc) for (let j = 0; j < h - 1; j++) for (let i = 0; i < w; i++) { const n = j * w + i, m = n + w; if (D[n] || !D[m]) continue; let c = 0; for (let q = 0; q < 4; q++) { dir(i, j + 1 - (q + .5) / 4); if (walk(D[m] * .85, hf)) c++; else break; } CV[n] = c / 4; if (c) { D[n] = D[m]; X[n] = X[m]; Y[n] = Y[m]; Z[n] = Z[m]; NX[n] = NX[m]; NY[n] = NY[m]; NZ[n] = NZ[m]; } }
    return {D, X, Y, Z, NX, NY, NZ, CV};
  }
  const lampPool = (x, z, color = PAL.lampO, {height, up = 7, y, power = 1, reach = 22} = {}) => ({x, z, color, up, power, reach, y: y !== undefined ? y : height ? ground(height, x, z) + up : undefined});

  // ======== 每帧画雪用的颜料：带颗粒的颜色，填在线条和影子里，才和烘焙的雪是一种东西 ========
  // 存起来的小图，钥匙里的颜色和画上去的颜色要是同一个整数，不然谁先画到就留下谁的
  const whole = c => rgb(c).map(Math.round);
  const ink = (c, a = 1, rough = .5) => keep(`ink|${whole(c)}|${a}|${rough}`, () => { const n = 256, k = canvas(n, n), x = k.getContext('2d'), im = x.createImageData(n, n), q = whole(c); for (let i = 0; i < n * n; i++) { im.data[i * 4] = q[0]; im.data[i * 4 + 1] = q[1]; im.data[i * 4 + 2] = q[2]; im.data[i * 4 + 3] = 255 * clamp(a * (1 + GR[i] * rough * 2)); } x.putImageData(im, 0, 0); return x.createPattern(k, 'repeat'); });

  // ======== 滑行轨迹 ========
  const paths = new WeakMap();
  function smooth(points) {             // 折线接成顺的曲线（Catmull-Rom），再按等距重新取点
    let p = paths.get(points); if (p) return p; const n = points.length, raw = [];
    const at = i => points[Math.max(0, Math.min(n - 1, i))];
    for (let i = 0; i < n - 1; i++) { const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2), m = Math.max(2, Math.min(90, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / .1))); for (let k = 0; k < m; k++) { const t = k / m, q = j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t); raw.push([q(0), q(1), lerp(b[2] || 0, c[2] || 0, t)]); } }
    raw.push([at(n - 1)[0], at(n - 1)[1], at(n - 1)[2] || 0]);
    const L = [0]; for (let i = 1; i < raw.length; i++) L.push(L[i - 1] + Math.hypot(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1])); const len = L[L.length - 1], M = Math.max(8, Math.min(560, Math.ceil(len / .05))), q = []; let j = 0;
    for (let i = 0; i <= M; i++) { const s = len * i / M; while (j < raw.length - 2 && L[j + 1] < s) j++; const k = clamp((s - L[j]) / (L[j + 1] - L[j] || 1)), a = raw[j], b = raw[j + 1]; q.push({s, x: lerp(a[0], b[0], k), z: lerp(a[1], b[1], k), e: lerp(a[2], b[2], k)}); }
    for (let i = 0; i <= M; i++) { const a = q[Math.max(0, i - 1)], b = q[Math.min(M, i + 1)], l = Math.hypot(b.x - a.x, b.z - a.z) || 1; q[i].dx = (b.x - a.x) / l; q[i].dz = (b.z - a.z) / l; }
    for (let i = 0; i <= M; i++) { const w = Math.max(1, Math.round(.45 * M / len)), a = q[Math.max(0, i - w)], b = q[Math.min(M, i + w)]; q[i].c = (a.dz * b.dx - a.dx * b.dz) / Math.max(.05, b.s - a.s); }
    p = {q, len, M, y: new Map()}; paths.set(points, p); return p;
  }
  function trackAt(points, upto) { const P = smooth(points), f = clamp(upto) * P.M, i = Math.min(P.M - 1, f | 0), k = f - i, a = P.q[i], b = P.q[i + 1], m = n => lerp(a[n], b[n], k); return {x: m('x'), z: m('z'), dx: m('dx'), dz: m('dz'), turn: m('c')}; }
  // mode    'carve' 平行转弯两条细槽（默认）；'wedge' 内八字，宽的扫雪痕。points 里写了第三个数就按它在两种之间过渡
  // width   雪痕多宽，默认 carve .5、wedge 1.5　　sun、height、colors 和这一镜的 bakeSnow 给同样的
  function drawTrack(points, {upto = 1, mode = 'carve', width, sun = [-.6, .5, .4], height, colors, lights = [], seed = 1, alpha = 1} = {}) {
    if (upto <= 0 || points.length < 2) return; const P = smooth(points), C = five(colors), s = v3.norm(sun), has = points[0].length > 2, hk = height || 0;
    let ys = P.y.get(hk); if (!ys) { ys = P.q.map(q => { const e = .35, y = ground(height, q.x, q.z), nx = q.dz, nz = -q.dx; return [y, (ground(height, q.x + nx * e, q.z + nz * e) - ground(height, q.x - nx * e, q.z - nz * e)) / (2 * e)]; }); P.y.set(hk, ys); }
    // 有灯的时候，槽哪边亮由最近的灯定
    const lampDir = lights.length ? (x, y, z) => { const o = [s[0] * .3, 0, s[2] * .3]; for (const l of lights) { const dx = l.x - x, dy = l.up, dz = l.z - z, d = Math.hypot(dx, dy, dz); if (d > l.reach) continue; const e = l.power * 9 * (1 - d / l.reach) ** 2 / d; o[0] += dx * e / 4; o[2] += dz * e / 4; } const m = Math.max(1, Math.hypot(o[0], o[2])); return [o[0] / m, 0, o[2] / m]; } : () => s;
    const end = clamp(upto) * P.M, last = Math.min(P.M, Math.ceil(end)), pr = [];
    for (let i = 0; i <= last; i++) {
      let q = P.q[i], y = ys[i]; if (i < last && i > 1 && i < end) { const o = P3([q.x, y[0], q.z]), b = pr[pr.length - 1]; if (b && Math.abs(o[0] - b.x) + Math.abs(o[1] - b.y) < 5 && q.s - b.s < .4) continue; }          // 远处挤在一起的点不要
      if (i > end) { const k = end - (i - 1), a = P.q[i - 1]; q = {...q, x: lerp(a.x, q.x, k), z: lerp(a.z, q.z, k)}; y = [lerp(ys[i - 1][0], y[0], k), y[1]]; }
      const nx = q.dz, nz = -q.dx, a = P3([q.x, y[0], q.z]), li = lampDir(q.x, y[0], q.z); if (a[2] < .4) { pr.push(null); continue; } const b = P3([q.x + nx * .1, y[0] + y[1] * .1, q.z + nz * .1]);
      const e = has ? q.e : mode === 'wedge' ? 1 : 0, up = P3([q.x, y[0] + .1, q.z]); pr.push({x: a[0], y: a[1], ux: (b[0] - a[0]) * 10, uy: (b[1] - a[1]) * 10, hx: (up[0] - a[0]) * 10, hy: (up[1] - a[1]) * 10, k: nx * li[0] + nz * li[2], c: q.c, e, i, s: q.s, tip: lerp(clamp((end - i) * P.len / P.M / .5 + .15), Math.sqrt(clamp((end - i) * P.len / P.M / .75)) * (1 + .3 * ns(q.s * 3.3, seed + 61) * clamp(1 - (end - i) * P.len / P.M / 1.2)), e) * clamp(q.s / .6 + .2), wz: width || lerp(.5, 1.5, e), px: a[3]});
    }
    // 一条带子：沿着轨迹，从 a(点) 到 b(点)（横向米数，正的在行进方向右边）
    const band = (paint, a, b) => { g.fillStyle = paint; let seg = []; const flush = () => { if (seg.length > 1) { g.beginPath(); seg.forEach((p, i) => { const v = a(p), l = p.lift || 0; g[i ? 'lineTo' : 'moveTo'](p.x + p.ux * v, p.y + p.uy * v); }); for (let i = seg.length - 1; i >= 0; i--) { const p = seg[i], v = b(p); g.lineTo(p.x + p.ux * v, p.y + p.uy * v); } g.closePath(); g.fill(); } seg = []; }; for (const p of pr) p && !(only && !only(p)) ? seg.push(p) : flush(); flush(); }; let only = null;
    const nz1 = (p, f, o) => ns(p.s * f + seed * 13.7, o + seed * 3.1);
    g.save(); g.globalAlpha *= alpha; const wed = pr.some(p => p && p.e > .02), car = pr.some(p => p && p.e < .98), dark = s[1] < 0 ? 0 : 1, side = p => clamp(p.k * 5, -1, 1);
    // 槽沿：光照得到的一边是纸，背光的一边是影子。sg 是横向正负，和太阳同侧的槽壁背光
    const mul = 'multiply', dim = C[0][0] < 150, warm = .5 * clamp((C[0][0] - C[0][2] - 20) / 40), sum = c => c[0] + c[1] + c[2], on = c => { c = rgb(c); const m = sum(c) / sum(C[0]); return c.map((v, i) => dim ? 255 * clamp(lerp(m, v / C[0][i], .3) * .62 + .36) : Math.min(255, lerp(v / Math.max(1, C[0][i]) * 255, v, warm))); }, K1 = ink(on(mixA(C[1], C[2], .12)), 1, .3), K2 = ink(on(mixA(C[1], C[2], .8)), .95, .5), K3 = ink(on(mixA(C[2], C[3], .62)), .95, .5), LT = dim ? ink([255, 246, 236], .5, .5) : ink(C[0], .95, .5), LO = dim ? 'soft-light' : 'source-over';          // 夜里只把底下的颜色压深、提亮，不盖自己的颜色：灯照成什么色，轨迹就是什么色
    if (wed) { only = p => p.e > .02;                                   // 内八字：两只板往外推，中间扫平，两边堆起碎雪
      const hw = p => p.wz * .5 * p.e * p.tip, L = p => -hw(p) * (1 + .13 * nz1(p, 1.3, 1) + .045 * nz1(p, 4.5, 2) + clamp(-p.c * 1.5, 0, .35)), R = p => hw(p) * (1 + .13 * nz1(p, 1.2, 5) + .045 * nz1(p, 4.1, 6) + clamp(p.c * 1.5, 0, .35));
      g.globalCompositeOperation = mul; band(K1, L, R);
      const rim = p => p.k >= 0 ? R(p) : L(p); band(ink(on(C[2]), .8, .9), rim, p => rim(p) - side(p) * p.e * p.tip * (.08 + .3 * Math.abs(p.k)) * (1 + .5 * nz1(p, 1.1, 8)));
      // 背光的槽壁
      band(K3, p => (p.k >= 0 ? R(p) : L(p)), p => (p.k >= 0 ? R(p) : L(p)) - side(p) * p.e * p.tip * (.04 + .16 * Math.abs(p.k)) * Math.max(.12, 1 + 1.25 * nz1(p, 1.9, 9) + .3 * nz1(p, 5, 10)));
      // 外侧雪边投在雪面上的影子
      band(K2, p => (p.k >= 0 ? L(p) : R(p)) - side(p) * p.e * p.tip * .1, p => (p.k >= 0 ? L(p) : R(p)) - side(p) * p.e * p.tip * (.16 + .26 * Math.abs(p.k)) * (1 + .55 * nz1(p, 1.6, 11) + .22 * nz1(p, 4, 12)));
      // 刮出来的细纹：板刃斜着推，一道一道往外撇
      g.lineCap = 'round'; const K4 = ink(on(mixA(C[1], C[2], .75)), .8, .9); for (let q = 0; q < 7; q++) { const o = (q + .5) / 7 * 2 - 1, m = p => o * hw(p) * .85 + .06 * nz1(p, .8, 20 + q); band(K4, m, p => m(p) + p.e * p.tip * .035 * Math.max(0, .05 + 1.7 * nz1(p, 2.3, 30 + q))); }
      g.globalCompositeOperation = LO;
      band(LT, p => (p.k >= 0 ? L(p) : R(p)) + side(p) * p.e * p.tip * .1 * (1 + nz1(p, 3.3, 14)), p => (p.k >= 0 ? L(p) : R(p)) - side(p) * p.e * p.tip * .11 * (1 + .5 * nz1(p, 5.1, 15)));
      band(LT, p => (p.k >= 0 ? R(p) : L(p)) + side(p) * p.e * p.tip * .01, p => (p.k >= 0 ? R(p) : L(p)) + side(p) * p.e * p.tip * (.12 + .06 * nz1(p, 3.9, 16)));
    }
    if (wed) {                                 // 沿着雪边滚出来的碎雪块；末端收成一片散开的雪渣
      const sx = s[0] > 0 ? 1 : -1, clod = (X, Y, r, q) => { g.globalCompositeOperation = mul; g.fillStyle = css(on(C[2])); g.beginPath(); g.ellipse(X - sx * r * .7, Y + r * .1, r * 1.3, r * .5, 0, 0, TAU); g.fill(); g.fillStyle = css(on(mixA(C[2], C[3], .3))); lump(X, Y - r * .3, r * 1.05, r * .76, q);  g.globalCompositeOperation = LO; g.fillStyle = css(dim ? [255, 246, 236] : C[0]); lump(X + sx * r * .24, Y - r * .5, r * .84, r * .6, q); }, lump = (X, Y, a, b, q) => { g.beginPath(); for (let i = 0; i < 7; i++) { const t = i / 7 * TAU + q * 5, e = .72 + .5 * rnd(i, Math.round(q * 997)); g.lineTo(X + Math.cos(t) * a * e, Y + Math.sin(t) * b * e); } g.closePath(); g.fill(); };
      for (const p of pr) { if (!p || p.e < .3 || rnd(p.i, seed + 70) < .72) continue; const sg = rnd(p.i, seed + 71) < .5 + clamp(p.c * .8, -.42, .42) ? 1 : -1, r = (.018 + .06 * Math.pow(rnd(p.i, seed + 72), 4)) * p.px, v = sg * p.wz * .5 * clamp(p.tip) * (1.02 + .32 * Math.pow(rnd(p.i, seed + 73), 2)); if (r > .8) clod(p.x + p.ux * v, p.y + p.uy * v, r, rnd(p.i, 5) - .5); }
      const z = pr[pr.length - 1], z0 = z && [...pr].reverse().find(p => p && z.s - p.s > .15);
      if (z && z0 && z.e > .3) { const sE = z.s, l = sE - z0.s, fx = (z.x - z0.x) / l, fy = (z.y - z0.y) / l, dust = crumbs(C[0], 'e'), shd = crumbs(mixA(C[1], C[2], .8), 'f');
        // 每粒的位置记在轨迹的第几米上，人往前走时已经落下的不动
        for (let n = Math.floor((sE - 1.1) / .018); n < (sE + .5) / .018; n++) { const f = n * .018 - sE, near = Math.exp(-(((f + .22) / .42) ** 2)), q = rnd(n, seed + 81); if (q > near) continue; const v = (rnd(n, seed + 82) + rnd(n, seed + 83) - 1) * z.wz * .78 * z.e, X = z.x + fx * f + z.ux * v, Y = z.y + fy * f + z.uy * v, r = (.01 + .042 * Math.pow(rnd(n, seed + 84), 3)) * z.px; if (n % 3 === 0) { const R = z.wz * .24 * z.px; g.globalCompositeOperation = dim ? (n % 2 ? LO : mul) : 'source-over'; g.globalAlpha = alpha * (dim ? .4 : .85); g.drawImage((n % 2 ? dust : shd)[n % 6 < 0 ? 0 : n % 6], X - R, Y - R * .6, R * 2, R * 1.2); g.globalAlpha = alpha; } if (r > .7) clod(X, Y, r, q - .5); }
      }
    }
    if (car) for (const sg of [-1, 1]) { only = p => p.e < .85;         // 平行：两条细槽，弯的外侧那条更深，外沿堆一道雪
      const f = p => (1 - p.e) * p.tip, out = p => clamp(.62 + sg * -p.c * 2.2, .3, 1.25), gw = p => Math.max(1.1 / p.px, .085 * (width ? width / .5 : 1)) * f(p) * out(p), md = p => sg * p.wz * .33 + .012 * nz1(p, .9, sg + 40);
      g.globalCompositeOperation = mul; band(K2, p => md(p) - gw(p), p => md(p) + gw(p));
      band(K3, p => md(p) + side(p) * gw(p), p => md(p) + side(p) * gw(p) * (.75 - 1.15 * Math.abs(p.k)));
      const far = p => md(p) - side(p) * gw(p);
      band(K2, p => far(p) - side(p) * gw(p) * .9, p => far(p) - side(p) * gw(p) * (1.1 + out(p) * 1.5 * Math.abs(p.k) * (1 + .7 * nz1(p, 3, 44 + sg))));
      g.globalCompositeOperation = LO; band(LT, p => far(p) + side(p) * gw(p) * .35, p => far(p) - side(p) * gw(p) * (.95 + .4 * nz1(p, 4, 50 + sg)));
    }
    g.restore();
  }

  // 空中一点顺着太阳落到雪面哪里，走了多远
  function land(x, y, z, s, hb) {
    const f = t => y - s[1] * t - hb(x - s[0] * t, z - s[2] * t); let a = 0, fa = f(0); if (fa <= 0) return [x, z, 0]; let b = Math.max(.05, fa / (s[1] + .25)), fb = f(b), n = 0; while (fb > 0 && n++ < 24 && b < 160) { a = b; fa = fb; b += Math.max(.1, fb / (s[1] + .05)); fb = f(b); }
    for (let i = 0; i < 5 && fb < 0; i++) { let m = a + (b - a) * clamp(fa / (fa - fb), .05, .95); const q = f(m); if (Math.abs(q) < .004) { a = b = m; break; } if (q > 0) { a = m; fa = q; } else { b = m; fb = q; } } const t = (a + b) / 2; return [x - s[0] * t, z - s[2] * t, t];
  }
  // ======== 太阳扫过一天 ========
  // 雪面自己的明暗是软的，烘焙几张叠化看不出接缝；树的影子边是利的，叠化会出两个，所以每帧按太阳的角度重新投。
  // drawDay(key, k, {view, height, casters, n, path, colors, out, …})：画这一刻的雪面和所有立着的东西的影子。k 0 是早上，1 是傍晚，随便多细都连续。
  //   casters 和 bakeSnow 一样写；会动的人不要放，用 castShadow。其余选项（tracks 除外）原样交给 bakeSnow
  //   path    {az: [从, 到], el: [早, 午, 晚]}（度）。az 0 是太阳在我们背后（影子朝山上），90 在左边，180 在画面深处（影子朝山下、朝我们）。左边是南。side: -1 换成右边
  //   colors  [早, 午, 晚] 三套颜色　　n  烘焙几张，默认 6
  //   k 从 1 到 2 是过夜：傍晚那张慢慢换成早上那张。cast 树影多实（0 到 1），太阳落山时收掉
  //   spill   早上之前、傍晚之后太阳再多走多少（和 k 同一把尺，给站与站之间的路用），雪面不变，影子接着转
  //   patch   {rect: [x, y, w, h], heights: [样子一, 样子二], k}：雪面上一小块（像素范围）从样子一慢慢变成样子二，不用整张重烘。mask(画布, x, y) 可以把边修软
  //   返回 {sun, colors, tree(key, x, z, h, opts)}：这一刻的太阳和颜色，给轨迹、人用；树用返回的 tree 画，树身的明暗也跟着走
  const DAYC = () => { const d = snowLook('day'), g1 = snowLook('gold'); return [{...snowLook('morning'), paper: mixA(PAL.paper, PAL.sky, .16)}, d, Object.fromEntries(Object.keys(d).map(k => [k, mixA(d[k], g1[k], .62)]))]; };
  function dayAt(k, {path = {}, colors} = {}) {
    const {az = [28, 152], el = [19, 35, 24], side = 1} = path, a = lerp(az[0], az[1], k) * Math.PI / 180, q = 4 * k * (1 - k), e = lerp(lerp(el[0], el[2], k), el[1], q) * Math.PI / 180, C3 = colors || DAYC(), [p, r, f] = k < .5 ? [C3[0], C3[1], sst(0, 1, k * 2)] : [C3[1], C3[2], sst(0, 1, k * 2 - 1)];
    return {sun: [-Math.sin(a) * Math.cos(e) * side, Math.sin(e), -Math.cos(a) * Math.cos(e)], colors: Object.fromEntries(['paper', 'half', 'sh1', 'sh2', 'sh3'].map(c => [c, mixA(p[c], r[c], f)]))};
  }
  // 一样立着的东西此刻的影子：把剪影一行一行投到雪面上，一次填完；越远的一行糊开得越宽
  function shadowQuads(c, s, hb) {
    const rows = keep('rows|' + (c.mask ? c.mask.id = c.mask.id || ++uid : 'post'), () => { const o = [], n = 44; for (let r = 0; r <= n; r++) { const v = r / n, sp = []; if (!c.mask) sp.push([0, 1]); else { const m = c.mask, Y = Math.max(0, Math.min(m.h - 1, Math.round(m.h - 16 - v * (m.h - 32) - .5))), a = m.L[1].a; let st = -1; for (let i = 0; i <= m.w; i++) { const on = i < m.w && a[Y * m.w + i] > .42; if (on && st < 0) st = i; if (!on && st >= 0) { if (i - st > 1) sp.push([(st - 12) / (m.w - 24), (i - 12) / (m.w - 24)]); st = -1; } } } o.push(sp); } return o; });
    const sh = Math.hypot(s[0], s[2]) || 1, [nx, nz] = c.face || [s[0] / sh, s[2] / sh], n = rows.length - 1, Q = [];
    for (const o of c.off.length > 5 ? [c.off[0], c.off[c.off.length >> 2], c.off[c.off.length >> 1], c.off[c.off.length * 3 >> 2], c.off[c.off.length - 1]] : c.off) {
      // 每一行只追中线和两头，中间按比例
      const L = rows.map((_, r) => { const v = r / n, y = c.y + c.h * v, pt = u => { const l = (u - .5) * c.w, q = land(c.x + nx * o + nz * l, y, c.z + nz * o - nx * l, s, hb), P = P3([q[0], hb(q[0], q[1]) + .003, q[1]]); return [P[0], P[1], P[2], q[2]]; }; return [pt(0), pt(.5), pt(1)]; });
      const at = (r, u) => { const [a, b, d] = L[r], f = u * 2; return f < 1 ? [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f] : [b[0] + (d[0] - b[0]) * (f - 1), b[1] + (d[1] - b[1]) * (f - 1)]; };
      for (let r = 0; r < n; r++) { if (L[r].some(p => p[2] < .3) || L[r + 1].some(p => p[2] < .3)) continue; for (const [a, b] of rows[r]) { const m = (a + b) / 2; let e = null; for (const q of rows[r + 1]) if (q[0] < b && q[1] > a) e = e ? [Math.min(e[0], q[0]), Math.max(e[1], q[1])] : [...q]; if (!e) e = [m, m]; Q.push([r, a, b, e[0], e[1], L[r][1][3] * .016 / c.w, at]); } }
    }
    // 树是圆的一圈枝子，不是一块板：影子起头朝太阳那边补半个圆，不然贴着树根是一刀直边
    if (c.round) { let a = 1, b = 0; for (const sp of rows.slice(0, 9)) for (const q of sp) { a = Math.min(a, q[0]); b = Math.max(b, q[1]); } if (b > a) {
      const R = (b - a) / 2, m = (a + b) / 2, K = 6, at = (j, u) => { const t = j / K * Math.PI / 2, l = (m + (u - m) * Math.cos(t) - .5) * c.w, f = R * c.w * .85 * Math.sin(t) - .15, q = land(c.x + nz * l, c.y + c.h / n, c.z - nx * l, s, hb), x = q[0] + nx * f, z = q[1] + nz * f, P = P3([x, hb(x, z) + .003, z]); return [P[0], P[1]]; };
      let ok = true; for (let j = 0; j <= K; j++) { const t = j / K * Math.PI / 2, f = R * c.w * .85 * Math.sin(t); if (P3([c.x + nx * f, hb(c.x, c.z), c.z + nz * f])[2] < 1) ok = false; } if (ok) for (let j = 0; j < K; j++) Q.push([j, a, b, a, b, .03, at]);
    } }
    return Q;
  }
  // 所有影子一起画在四成大的画布上，从最宽的一圈画到最窄的一圈，一层比一层实，再整张压到雪上：互相盖住的地方不会黑两次
  let shl = null;
  function throwShadows(cs, s, hb, C, cast = 1) {
    if (!cs.length || cast <= 0) return; const QQ = cs.flatMap(c => shadowQuads(c, s, hb)), z = .4, x = shl || (shl = canvas(W * z, H * z).getContext('2d')); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.clearRect(0, 0, W, H); x.setTransform(z, 0, 0, z, 0, 0);
    x.fillStyle = css(mixA(C[2], C[3], .5).map((v, i) => 255 * clamp(v / Math.max(1, C[0][i])))); const N = 6;
    // 上下相接、绕向相同的几块连成一整条再填：边少一半，画出来一样
    const box = Array.from({length: Math.ceil(H / 80)}, () => [1e9, -1e9]), see = (X, Y0, Y1) => { for (let j = Math.max(0, Y0 / 80 | 0); j <= Math.min(box.length - 1, Y1 / 80 | 0); j++) { const q = box[j]; if (X < q[0]) q[0] = X; if (X > q[1]) q[1] = X; } };
    for (let k = 0; k < N; k++) {
      const f = 1 - 2 * k / (N - 1); x.globalAlpha = 1 / (N - k); x.beginPath(); const open = new Map(); let lastAt = null;
      const shut = c => { c.L.forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](p[0], p[1])); for (let i = c.R.length - 1; i >= 0; i--) x.lineTo(c.R[i][0], c.R[i][1]); x.closePath(); };
      const flip = c => { if (c.cw) { const t = c.L; c.L = c.R; c.R = t; } shut(c); };
      for (const [r, a, b, d, e, w, at] of QQ) {
        if (at !== lastAt) { open.forEach(flip); open.clear(); lastAt = at; }
        const o = w * f + .004; if (b - a + 2 * o < 0) continue; const D = at(r + 1, d - o), E = at(r + 1, Math.max(d, e) + o), id = r + '|' + a + '|' + b, prev = open.get(id), A = prev ? prev.L[prev.L.length - 1] : at(r, a - o), B = prev ? prev.R[prev.R.length - 1] : at(r, b + o), cw = (B[0] - A[0]) * (E[1] - A[1]) - (B[1] - A[1]) * (E[0] - A[0]) > 0;
        if (!k) { const X0 = Math.min(A[0], B[0], D[0], E[0]), X1 = Math.max(A[0], B[0], D[0], E[0]), Y0 = Math.min(A[1], B[1], D[1], E[1]) - 6, Y1 = Math.max(A[1], B[1], D[1], E[1]) + 6; if (Y1 > 0 && Y0 < H) { see(X0, Y0, Y1); see(X1, Y0, Y1); } }
        let c = prev; if (prev && prev.cw === cw) { open.delete(id); c.L.push(D); c.R.push(E); } else { if (prev) { open.delete(id); flip(prev); } c = {cw, L: [A, D], R: [B, E]}; }
        const nid = (r + 1) + '|' + d + '|' + e; if (open.has(nid)) flip(open.get(nid)); open.set(nid, c);
      }
      open.forEach(flip); x.fill('nonzero');
    }
    g.globalCompositeOperation = 'multiply'; g.globalAlpha = cast; box.forEach(([a, b], j) => { a = Math.max(0, Math.floor(a) - 8); b = Math.min(W, Math.ceil(b) + 8); if (b <= a) return; g.save(); g.beginPath(); g.rect(a, j * 80, b - a, 80); g.clip(); g.drawImage(shl.canvas, 0, 0, W, H); g.restore(); }); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }
  function drawDay(key, k, o) {
    const n = o.n || 6, over = clamp(k - 1), f = clamp(k) * (n - 1), i = over ? n - 1 : Math.min(n - 2, f | 0), i2 = over ? 0 : i + 1, fr = over || f - i, {casters = [], path, colors, n: _, patch, cast = 1, ...rest} = o, hb = baseOf(asH(o.height));
    const at = j => dayAt(j / (n - 1), o), now = dayAt(clamp(k) + (o.spill || 0), o); if (over) { const m = at(0); now.colors = Object.fromEntries(Object.keys(now.colors).map(c => [c, mixA(now.colors[c], m.colors[c], over)])); if (over > .5) now.sun = m.sun; }
    const F = keep('day|' + key, () => Array.from({length: n}, (_, j) => { const d = at(j); return bakeSnow(`${key}|d${j}`, {...rest, sun: d.sun, colors: d.colors}); }));
    const v0 = V3; view3(o.view); g.save(); g.drawImage(F[i], 0, 0, W, H); if (fr > .002) { g.globalAlpha *= fr; g.drawImage(F[i2], 0, 0, W, H); } g.restore();
    // 雪面上会慢慢变样的一小块（坑被新雪磨圆）：两种样子各烘一小张，按 patch.k 叠化
    if (patch) { const [X, Y, w, h] = patch.rect, Q = keep('dayp|' + key, () => patch.heights.map((hf, m) => Array.from({length: n}, (_, j) => { const d = at(j), c = bakeSnow(`${key}|p${m}|${j}`, {...rest, height: hf, table: patch.table, scale: patch.scale || rest.scale, rect: [X - 12, Y - 12, w + 24, h + 24], like: `${key}|d${j}`, sun: d.sun, colors: d.colors}), q = canvas(w, h); q.getContext('2d').drawImage(c, -X, -Y); if (patch.mask) patch.mask(q.getContext('2d'), X, Y); delete cache[`snow|${key}|p${m}|${j}`]; return q; })));
      let sum = 0; g.save(); const a0 = g.globalAlpha; for (const [m, j, v] of [[0, i, (1 - patch.k) * (1 - fr)], [1, i, patch.k * (1 - fr)], [0, i2, (1 - patch.k) * fr], [1, i2, patch.k * fr]]) { if (v < .002) continue; sum += v; g.globalAlpha = a0 * v / sum; g.drawImage(Q[m][j], X, Y); } g.restore(); }
    const cs = keep('dayc|' + key, () => casters.map(c => caster(c, hb))), C = five(now.colors); throwShadows(cs, now.sun, hb, C, cast); V3 = v0;
    return {...now, tree(tk, x, z, h, q = {}) { const one = (j, a) => { const d = at(j); g.save(); g.globalAlpha *= a; snowTree(`${key}|${tk}|${j}`, x, z, h, {px: 420, height: o.height, ...q, shape: tk, sun: d.sun, colors: d.colors}); g.restore(); }; one(i, 1); if (fr > .002) one(i2, fr); }};
  }

  // ======== 会动的人的影子 ========
  function castShadow(x, z, {w = .55, h = 1.7, y = 0, lean = 0, sun = [-.6, .5, .4], height, colors, alpha = 1} = {}) {
    const s = v3.norm(sun), C = five(colors), y0 = ground(height, x, z) + y, sl = Math.hypot(s[0], s[2]) || 1, nx = s[2] / sl, nz = -s[0] / sl, n = 15, A = [], B = [];
    const hb = baseOf(asH(height)), drop = (px, py, pz) => { const q = land(px, py, pz, s, hb); return P3([q[0], ground(height, q[0], q[1]) + .005, q[1]]); };
    // 人的剪影：腿、鼓起来的上衣、头
    const wd = k => k < .45 ? .62 + .2 * k : k < .8 ? .72 + .28 * Math.sin((k - .45) / .35 * Math.PI) : k < .84 ? .5 : .46 * Math.sqrt(Math.max(0, 1 - ((k - .9) / .1) ** 2));
    for (let i = 0; i <= n; i++) { const k = i / n, q = wd(k) * w * .5 + .01, cx = x + lean * k * k; A.push(drop(cx + nx * q, y0 + h * k, z + nz * q)); B.push(drop(cx - nx * q, y0 + h * k, z - nz * q)); }
    const all = A.concat(B.reverse()); if (all.some(p => p[2] < .3)) return;
    g.save(); g.globalCompositeOperation = 'multiply'; const body = () => { g.beginPath(); all.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](p[0], p[1])); g.closePath(); };
    g.lineJoin = 'round'; g.globalAlpha *= alpha; body(); g.fillStyle = ink(mixA(C[2], C[3], .72).map((v, i) => Math.min(255, v / Math.max(1, C[0][i]) * 255)), 1, .22); g.fill(); g.globalAlpha *= .5; g.strokeStyle = ink(C[2], .8, .9); g.lineWidth = Math.max(1, all[0][3] * .05); g.stroke(); g.restore();
  }

  // ======== 雪粉 ========
  // 一团雪粉不是一团雾：实的地方有明暗，边上碎成颗粒。先算好几张，用的时候贴
  const puffs = (C, back) => keep(`puff|${(C = C.map(whole)).join()}|${back}`, () => Array.from({length: 8}, (_, m) => {
    const n = 192, c = canvas(n, n), x = c.getContext('2d'), im = x.createImageData(n, n), d = im.data, F = (i, j) => { const u = (i / n - .5) * 2, v = (j / n - .5) * 2, r = Math.hypot(u, v); return 1.02 - r * 1.35 + fbm(u * 2.1 + m * 7.7, v * 2.1 + m * 3.3, 5) * 1.25; };
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const f = F(i, j), r = Math.hypot(i / n - .5, j / n - .5) * 2, gr = GR[((j * 1 + m * 37) & 255) << 8 | ((i + m * 91) & 255)], a = f * 1.5 + gr * 1.5 - .22; if (a <= 0 || r > .98) continue; const k = (j * n + i) * 4, gx = F(i + 3, j) - f, gy = F(i, j + 3) - f;
      // 逆光：薄的地方透亮，厚的地方才有影子；顺光：上面亮、下面蓝
      const t = back === 2 ? clamp(.75 + f * 1.3 - gy * 4, 0, 2.5) : back ? clamp(f * .9 - .4 - gy * 2, 0, 1.1) : clamp(1.15 - gy * 7 - gx * 4 + (j / n - .5) * 1.7, 0, 2.8); press(t, gr, C, d, k, .7); d[k + 3] = 255 * clamp(a * 1.6) * sst(.98, .7, r);
    }
    x.putImageData(im, 0, 0); return c;
  }));
  // 碎雪：不圆的小块，几十粒一撮
  const crumbs = (c, tag) => keep(`crumb|${whole(c)}|${tag}`, () => Array.from({length: 6}, (_, m) => { const n = 128, k = canvas(n, n), x = k.getContext('2d'); x.fillStyle = css(c); for (let i = 0; i < 46; i++) { const a = rnd(i, m + 1) * TAU, r = Math.pow(rnd(i, m + 11), .7) * 58, s = .7 + 4.2 * Math.pow(rnd(i, m + 21), 5), X = 64 + Math.cos(a) * r, Y = 64 + Math.sin(a) * r; x.beginPath(); for (let q = 0; q < 5; q++) { const b = q / 5 * TAU + rnd(i, q + 31) * .9, e = s * (.6 + .7 * rnd(i * 5 + q, m + 41)); x.lineTo(X + Math.cos(b) * e, Y + Math.sin(b) * e); } x.fill(); } return k; }));
  const stamp = (c, x, y, w, h, r) => { const a = Math.cos(r), b = Math.sin(r); g.transform(a, b, -b, a, x, y); g.drawImage(c, -w / 2, -h / 2, w, h); g.transform(a, -b, b, a, -(x * a + y * b), x * b - y * a); };
  // 一粒雪飞到哪：drag 大的是粉，飘；小的是块，走抛物线
  const fly = (p, v, t, drag) => { const e = (1 - Math.exp(-drag * t)) / drag; return [p[0] + v[0] * e, p[1] + v[1] * e - 9.8 * (t - e) / drag, p[2] + v[2] * e]; };
  let lay = null;
  function powder(born, u, {rate, dur, life, amount, size, sun, backlit, height, colors, seed}) {
    const s = v3.norm(sun), C = five(colors), back = backlit === undefined ? v3.dot(s, V3.f) > .55 : backlit, n = Math.round(rate * dur), list = [];
    // 逆光时的雪粉比雪面亮：薄处是透过来的金色
    const cols = back ? [mixA('#ffffff', PAL.gold, .1), mixA('#ffffff', PAL.gold, .55), mixA(C[1], PAL.gold, .2), mixA(C[1], C[2], .85), C[3]] : C;
    const pf = puffs(cols, back ? 1 : 0), pd = back ? puffs(cols, 2) : pf, hi = crumbs(back ? mixA('#ffffff', PAL.gold, .3) : C[0], 'a'), lo = crumbs(back ? mixA(PAL.gold, C[1], .25) : C[2], 'b');
    for (let i = 0; i < n; i++) {
      const b = (i + rnd(i, seed)) / n * dur, t = u - b; if (t <= 0) continue; const o = born(i, b), q = rnd(i, seed + 3), kind = i % 4 ? 1 + i % 2 : 0, lf = life * (kind ? .75 : 1) * (.55 + .6 * rnd(i, seed + 5)); if (t > lf) continue;
      const drag = kind === 0 ? 1.9 + 1.5 * q : kind === 1 ? 1.5 : .5, v = v3.mul(o.v, kind === 0 ? .92 : 1.05), p = fly(o.p, v, t, drag), gy = height === undefined ? o.p[1] - .15 : ground(height, p[0], p[2]); let a = 1; if (p[1] < gy) { a = clamp(1 - (gy - p[1]) * 5); if (a <= 0) continue; p[1] = gy; }
      const P = P3(p); if (P[2] < .3 || P[0] < -400 || P[0] > W + 400 || P[1] < -400 || P[1] > H + 400) continue; const P2 = P3(fly(o.p, v, t + .03, drag)), k = t / lf; list.push({P, kind, i, k, q, a, ang: Math.atan2(P2[1] - P[1], P2[0] - P[0]), sp: Math.hypot(P2[0] - P[0], P2[1] - P[1]) / P[3] / .03, gy, p});
    }
    list.sort((a, b) => b.P[2] - a.P[2]); g.save(); const A0 = g.globalAlpha;
    // 落在雪面上的影子
    if (!back) { g.globalCompositeOperation = 'multiply'; for (const e of list) if (e.kind === 0 && e.i % 8 === 0) { const hh = Math.max(0, e.p[1] - e.gy), t = hh / Math.max(.2, s[1]), G = P3([e.p[0] - s[0] * t, ground(height, e.p[0] - s[0] * t, e.p[2] - s[2] * t) * (height === undefined ? 0 : 1) + (height === undefined ? e.gy : 0), e.p[2] - s[2] * t]); if (G[2] < .3) continue; const r = size * (.35 + .9 * Math.sqrt(e.k)) * G[3]; g.globalAlpha = A0 * .3 * e.a * (1 - e.k) * amount ** .3; g.drawImage(crumbShade(C[2]), G[0] - r, G[1] - r * .4, r * 2, r * .8); } g.globalCompositeOperation = 'source-over'; }
    // 近处的大雪墙先画在一张四成大的画布上，再整个贴回去，快三四倍
    const half = list.length && size * list[list.length >> 1].P[3] > 40, g0 = g; if (half) { if (!lay) lay = canvas(W / 2, H / 2).getContext('2d'); g = lay; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.clearRect(0, 0, W / 2, H / 2); g.setTransform(.42, 0, 0, .42, 0, 0); } const A1 = half ? 1 : A0; let bx0 = W, by0 = H, bx1 = 0, by1 = 0; const box = (x, y, r) => { bx0 = Math.min(bx0, x - r); bx1 = Math.max(bx1, x + r); by0 = Math.min(by0, y - r); by1 = Math.max(by1, y + r); };
    for (const e of list) {
      const [x, y, , k] = e.P, out = clamp((1 - e.k) * 2.2) * clamp(e.k * 14) * e.a;
      if (e.kind === 0) { const r = size * (.25 + 1.05 * Math.pow(e.k, .55)) * (.65 + 1.1 * e.q * e.q) * k, st = clamp(e.sp * .07, 0, .5), sx = r * (1 + st * Math.abs(Math.cos(e.ang))), sy = r * (1 + st * Math.abs(Math.sin(e.ang))); /* 大团的不转：转着贴慢好几倍 */ box(x, y, Math.max(sx, sy)); g.globalAlpha = A1 * clamp(out * (1 - .45 * e.k)); g.drawImage((e.k < .2 + .4 * e.q * e.q ? pd : pf)[(e.i >> 2) % 8], x - sx, y - sy, sx * 2, sy * 2); }
      else { const r = size * (.3 + .7 * e.k) * (.5 + .9 * e.q) * k, st = 1 + clamp(e.sp * .2, 0, 1.7); box(x, y, r * (st + 1)); g.globalAlpha = A1 * clamp(out * 1.3); stamp((e.i % 5 < (back ? 1 : 2) ? lo : hi)[e.i % 6], x, y, r * 2 * st, r * 1.5, e.ang); }
    }
    if (half) { g = g0; g.globalAlpha = A0; bx0 = Math.max(0, bx0 - 4); by0 = Math.max(0, by0 - 4); bx1 = Math.min(W, bx1 + 4); by1 = Math.min(H, by1 + 4); const bw = bx1 - bx0, bh = by1 - by0; if (bw > 0 && bh > 0) g.drawImage(lay.canvas, bx0 * .42, by0 * .42, bw * .42, bh * .42, bx0, by0, bw, bh); }
    g.restore();
  }
  const crumbShade = c => keep('cs|' + rgb(c).map(v => v | 0), () => { const n = 96, k = canvas(n, n), x = k.getContext('2d'), im = x.createImageData(n, n), q = rgb(c); for (let i = 0; i < n * n; i++) { const u = i % n / n - .5, v = (i / n | 0) / n - .5, a = 1 - Math.hypot(u, v) * 2.1 + fbm(u * 5, v * 5, 3) * .5; im.data[i * 4] = q[0]; im.data[i * 4 + 1] = q[1]; im.data[i * 4 + 2] = q[2]; im.data[i * 4 + 3] = 255 * clamp(a + GR[(i % n) + (i / n | 0) * 256] * .5) * (a > 0 ? 1 : 0); } x.putImageData(im, 0, 0); return k; });
  // at      雪从哪甩出来 [x, y, z]，或 b => [x, y, z]：甩了 b 秒时板在哪（人在动时用这个，雪墙就跟着板拉开）
  // dir     往哪甩 [x, y, z]，不用单位长度，或 b => […]　　speed  初速米/秒，默认 5（站着看约飞 1.5 米高）
  // backlit 不写就看太阳在不在前面，自己判断　　size  每团多大（米），默认 .35　　amount  多少，默认 1，雪墙用 2~3
  function drawSpray(at, dir, u, {speed = 5, dur = .5, amount = 1, size = .35, spread = .34, len = 1.2, sun = [-.6, .5, .4], backlit, height, colors, seed = 1} = {}) {
    if (u <= 0 || u > dur + 1.7) return; const A = typeof at === 'function' ? at : () => at, D0 = typeof dir === 'function' ? dir : () => dir;
    powder((i, b) => { const d = v3.norm(D0(b)), p = A(b), j = m => rnd(i, seed + m) + rnd(i, seed + m + 1) - 1, side = v3.norm(v3.cross(d, [0, 1, 0])), l = (rnd(i, seed + 40) - .5) * len, q = speed * (.3 + .85 * Math.pow(rnd(i, seed + 30), .8)); return {p: [p[0] + side[0] * l, p[1], p[2] + side[2] * l], v: [(d[0] + side[0] * j(11) * spread) * q, (d[1] + j(17) * spread * .7) * q, (d[2] + side[2] * j(11) * spread) * q]}; }, u, {rate: 230 * Math.min(amount, 1.5 + (amount - 1.5) * .45), dur, life: 1.25, amount, size, sun, backlit, height, colors, seed});
  }
  function drawPuff(at, u, {amount = 1, size = .5, sun = [-.6, .5, .4], backlit, height, colors, seed = 1} = {}) {
    if (u <= 0 || u > 2.1) return;
    powder(i => { const a = rnd(i, seed + 9) * TAU, e = .25 + 1.05 * rnd(i, seed + 13), q = (2.4 + 5.6 * Math.pow(rnd(i, seed + 15), 1.5)) * Math.sqrt(amount), r = .35 * rnd(i, seed + 19); return {p: [at[0] + Math.cos(a) * r, at[1], at[2] + Math.sin(a) * r], v: [Math.cos(a) * Math.cos(e) * q, Math.sin(e) * q * 1.05, Math.sin(a) * Math.cos(e) * q]}; }, u, {rate: 1150 * amount, dur: .16, life: 1.85, amount, size, sun, backlit, height, colors, seed});
  }

  // ======== 杉树 ========
  // 一棵树是几百个椭球：深色的枝叶，上面压着一坨坨雪。照镜头的俯仰画一次，所以俯视时看得见树顶
  const treeShape = (key, slim = 1, load = 1) => keep(`shape|${key}|${slim}|${load}`, () => {
    const sd = hash(key), E = [], R = .2 * slim, bend = (rnd(sd, 1) - .5) * .06, tiers = 13, put = (m, x, y, z, a, b, c) => E.push([m, x + bend * y * y, y, z, a, b, c]);
    for (let i = 0; i < 18; i++) put(2, 0, i / 18 * .9, 0, .016 * (1.15 - i / 18), .05, .016 * (1.15 - i / 18));
    for (let q = 0; q < tiers; q++) {
      const f = q / (tiers - 1), y = .95 - .82 * Math.pow(f, .95), r = R * (.12 + .88 * Math.pow(f, .78)) * (.8 + .42 * rnd(sd + q, 2)), n = 4 + Math.round(4.5 * f), a0 = rnd(sd + q, 3) * TAU;
      for (let i = 0; i < n; i++) {
        const id = sd + q * 31 + i * 7, a = a0 + (i + .7 * (rnd(id, 4) - .5)) / n * TAU, l = r * (.62 + .62 * rnd(id, 5)), ca = Math.cos(a), sa = Math.sin(a), hv = load * Math.pow(rnd(id, 6), .8) * 1.25, dr = l * (.3 + .55 * hv), m = 7, bare = rnd(id, 9) < .16;
        for (let k = 0; k < m; k++) {              // 一根枝：里高外低，越压越弯；枝叶在下，雪在上，雪从中段到梢头连成一条厚的
          const t = (k + .6) / m, w = (.011 + .023 * f) * (1.15 - .55 * t) * (.8 + .4 * rnd(id + k, 7)), X = ca * l * t, Z = sa * l * t, Y = y - dr * Math.pow(t, 1.8), sp = (rnd(id + k, 12) - .5) * w * 1.2;
          put(1, X * 1.06 - sa * sp, Y - w * .75, Z * 1.06 + ca * sp, w * 1.7, w * 1.15, w * 1.7);
          if (!bare && t > .12 + .3 * rnd(id, 10) && rnd(id + k, 8) < .9) { const p = w * (.72 + .5 * hv) * (1.25 - .9 * Math.abs(t - .6)); put(0, X, Y + w * .35, Z, p * 1.12, p * (.58 + .22 * hv), p * 1.12); }
        }
      }
    }
    for (let i = 0; i < 6; i++) put(1, (i % 2 - .5) * .007, .965 - i * .022, 0, .01 + i * .0028, .021, .01 + i * .0028); put(0, 0, .985, 0, .009, .022, .009); put(0, .004, .955, 0, .017, .016, .017); return E;
  });
  // 把椭球照一个方向画成像素。cam: {r, u, f}；px 是树高多少像素
  function balls(E, cam, px, s, C, tree, seed, flat, lamps = []) {
    const pt = Math.abs(cam.u[1]), dn = Math.sqrt(Math.max(0, 1 - pt * pt)), hw = .32, y0 = -.3 * dn - .03, y1 = 1.03 * pt + .27 * dn + .02, w = Math.ceil(hw * 2 * px), h = Math.ceil((y1 - y0) * px), N = w * h, zb = new Float32Array(N).fill(1e9), M = new Uint8Array(N), nx = new Float32Array(N), ny = new Float32Array(N), nz = new Float32Array(N), {r, u, f} = cam;
    for (const [m, x, y, z, a, b, c] of E) {
      const X = x * r[0] + y * r[1] + z * r[2], Y = x * u[0] + y * u[1] + z * u[2], Q = x * f[0] + y * f[1] + z * f[2], R = Math.max(a, b, c), A = 1 / (a * a), B = 1 / (b * b), G = 1 / (c * c), qa = f[0] * f[0] * A + f[1] * f[1] * B + f[2] * f[2] * G;
      const i0 = Math.max(0, Math.floor((X - R + hw) * px)), i1 = Math.min(w - 1, Math.ceil((X + R + hw) * px)), j0 = Math.max(0, Math.floor((y1 - Y - R) * px)), j1 = Math.min(h - 1, Math.ceil((y1 - Y + R) * px));
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
        let du = (i + .5) / px - hw - X, dv = y1 - (j + .5) / px - Y; if (m === 0 && !flat) { const k = .1 * R; du += k * ns(i / px * 55 + seed, j / px * 55); dv += k * ns(i / px * 55, j / px * 55 + seed); }
        const ox = r[0] * du + u[0] * dv, oy = r[1] * du + u[1] * dv, oz = r[2] * du + u[2] * dv, qb = ox * f[0] * A + oy * f[1] * B + oz * f[2] * G, qc = ox * ox * A + oy * oy * B + oz * oz * G - 1, D = qb * qb - qa * qc; if (D < 0) continue;
        if (m === 1 && qc > -.5 + .62 * ns(i / px * 210 + (X > 0 ? -1 : 1) * j / px * 70, j / px * 75 + seed)) continue;        // 枝叶的边是一簇簇针叶，往外往下撇
        const t = (-qb - Math.sqrt(D)) / qa, dz = Q + t, n = j * w + i; if (dz >= zb[n] || y + oy + f[1] * t < .008 * ns(i / px * 40, seed)) continue; zb[n] = dz; M[n] = m + 1; const px1 = (ox + f[0] * t) * A, py1 = (oy + f[1] * t) * B, pz1 = (oz + f[2] * t) * G, l = Math.hypot(px1, py1, pz1); nx[n] = px1 / l; ny[n] = py1 / l; nz[n] = pz1 / l;
      }
    }
    if (flat) return {w, h, M, hw, y0, y1};
    const c = canvas(w, h), x = c.getContext('2d'), im = x.createImageData(w, h), d = im.data, su = v3.dot(s, r) * px, sv = v3.dot(s, u) * px, sf = v3.dot(s, f), T2 = tree.map(rgb);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const n = j * w + i; if (!M[n]) continue; const k = n * 4, gr = GR[(j & 255) << 8 | (i & 255)]; let l = nx[n] * s[0] + ny[n] * s[1] + nz[n] * s[2], sd = 0;
      for (let q = 1; q < 11 && sd < 1; q++) { const t = q * q * .0024 + .006, a = Math.round(i + su * t), b = Math.round(j - sv * t); if (a < 0 || b < 0 || a >= w || b >= h) break; const g0 = zb[n] + sf * t - zb[b * w + a]; if (g0 > .006 && g0 < .2) sd = Math.max(sd, clamp(1.2 - t * 1.6)); }
      if (M[n] === 1) { let t = clamp((.42 - l) * 2.9, 0, 2.5) + (.35 - ny[n]) * .5; t = Math.max(t, sd * (1.95 - ny[n] * .8)); press(t, gr, C, d, k); }
      else { let t = clamp(.75 - l * .9 + sd * .5 + gr * .9); const a = M[n] === 3 ? T2[2] : T2[0], b = M[n] === 3 ? T2[0] : T2[1]; for (let q = 0; q < 3; q++) d[k + q] = M[n] === 3 ? a[q] : b[q] + (a[q] - b[q]) * t; }
      for (const [r, e, L] of lamps) { let q = e * clamp((nx[n] * r[0] + ny[n] * r[1] + nz[n] * r[2]) * .85 + .15) * (M[n] === 1 ? 1 : .45); q = clamp(q + gr * q * .7, 0, .9); for (let a = 0; a < 3; a++) d[k + a] += (L[a] - d[k + a]) * q; }
      d[k + 3] = 255;
    }
    x.putImageData(im, 0, 0); return {c, w, h, hw, y0, y1, px};
  }
  const treeSide = (key, slim) => keep(`side|${key}|${slim}`, () => { const q = balls(treeShape(key, slim), {r: [1, 0, 0], u: [0, 1, 0], f: [0, 0, 1]}, 100, null, null, null, hash(key), true), c = canvas(q.w, 100), x = c.getContext('2d'), im = x.createImageData(q.w, 100), top = Math.round((q.y1 - 1) * 100); for (let j = 0; j < 100; j++) for (let i = 0; i < q.w; i++) im.data[(j * q.w + i) * 4 + 3] = q.M[(j + top) * q.w + i] ? 255 : 0; x.putImageData(im, 0, 0); return {mask: maskOf(c, `tree${key}|${slim}`), w: q.w / 100}; });
  // sun、colors、height 给这一镜的；px 是烘焙的树高（像素），默认 640，近处的大树给大一点
  function snowTree(key, x, z, h, {height, y, sun = [-.6, .5, .4], colors, slim, load, px = 640, tree, lights = [], shape = key} = {}) {
    const a = P3([x, y === undefined ? ground(height, x, z) : y, z]); if (a[2] < .5) return;
    const q = keep('tree|' + key, () => { const t = V3; return balls(treeShape(shape, slim, load), {r: t.r, u: t.u, f: t.f}, px, v3.norm(sun), five(colors), tree || [PAL.cedar, PAL.cedar2, PAL.bark], hash(shape), false, lights.map(l => { const Y = ground(height, l.x, l.z) + l.up, d = [l.x - x, (l.y === undefined ? Y : l.y) - ground(height, x, z) - h * .4, l.z - z], q = v3.len(d); return [v3.norm(d), l.power * 1.5 * clamp(1 - q / l.reach / 1.15) ** 1.5, rgb(l.color)]; })); }), k = a[3] * h / q.px;
    g.drawImage(q.c, a[0] - q.hw * h * a[3], a[1] - q.y1 * h * a[3], q.w * k, q.h * k);
  }

  // ======== 枯树 ========
  const bareSprite = (key, px = 520, sun = [-.6, .5, .4], colors, bark = PAL.bark) => keep('bare|' + key, () => {
    const sd = hash(key), w = px, c = canvas(w, px), x = c.getContext('2d'), C = five(colors), B = []; let id = 0; x.lineCap = 'round';
    const grow = (X, Y, a, l, t, d) => { const n = 5, me = id++; for (let i = 0; i < n; i++) { const b = a + (rnd(sd + me, i) - .5) * .3 + (d > 1 ? -.02 * Math.sin(a) : 0), X2 = X + Math.sin(b) * l / n, Y2 = Y - Math.cos(b) * l / n, t2 = t * .9; B.push([X, Y, X2, Y2, t, d]); X = X2; Y = Y2; t = t2; a = lerp(b, b * .86, .5); if (d < 5 && i > 0 && rnd(sd + me, i + 20) < .78) { const sg = (i + me) % 2 ? 1 : -1; grow(X, Y, a + sg * (.45 + .45 * rnd(sd + me, i + 30)), l * (.5 + .22 * rnd(sd + me, i + 40)) * (d ? 1 : .8), t * .62, d + 1); } } };
    grow(w / 2, px * .995, (rnd(sd, 1) - .5) * .3, px * .6, px * .03, 0);
    const side = Math.sign(sun[0]) || 1, dark = css(mixA(bark, PAL.cedar, .35)), lite = css(mixA(bark, C[1], .35));
    for (const [a, b, e, f, t] of B) { x.strokeStyle = dark; x.lineWidth = Math.max(1.5, t); x.beginPath(); x.moveTo(a, b); x.lineTo(e, f); x.stroke(); }
    for (const [a, b, e, f, t] of B) if (t > 2) { x.strokeStyle = lite; x.lineWidth = t * .3; x.beginPath(); x.moveTo(a + side * t * .28, b); x.lineTo(e + side * t * .26, f); x.stroke(); }
    B.forEach(([a, b, e, f, t, d], i) => { const flat = Math.abs(e - a) / (Math.hypot(e - a, f - b) || 1); if (flat < .42 || rnd(sd + i, 60) < .22) return; const q = (1 + t * .55) * flat * (.7 + .7 * rnd(sd + i, 61)); x.strokeStyle = css(C[2]); x.lineWidth = q * 1.7; x.beginPath(); x.moveTo(a, b - t * .45); x.lineTo(e, f - t * .45); x.stroke(); x.strokeStyle = css(C[0]); x.lineWidth = q * 1.35; x.beginPath(); x.moveTo(a, b - t * .5 - q * .4); x.lineTo(e, f - t * .5 - q * .4); x.stroke(); });
    return {c, w: 1};
  });
  function bareTree(key, x, z, h, {height, y, sun, colors, px, bark} = {}) { const a = P3([x, y === undefined ? ground(height, x, z) : y, z]); if (a[2] < .5) return; const q = bareSprite(key, px, sun, colors, bark), k = a[3] * h, up = Math.abs(V3.u[1]); g.drawImage(q.c, a[0] - q.w * k / 2, a[1] - k * up, q.w * k, k * up); }

  // ======== 妙高山 ========
  // 从东边的池之平看：一大座宽而缓的火山，宽约是高的 5 倍。两边是长长的缓裙坡；左边前面是外轮山（赤仓山）的长斜脊，几乎和主峰一样高；
  // 主峰是中间偏右、平头的岩峰，只露出一点头；右边是圆的神奈山，再往右后面远远一座。山脊线写在 RG 里：[x, z（深）, 高]，都以画布宽为 1
  // tall  山高的倍数　　forest  林子多密，0 不要　　runs  几条雪道（最多 5）　　tree  林子的颜色　　contrast 明暗　　w 比 1080 大就是拉近，自己裁
  const bakeMountain = (key, {w = 1080, h = Math.round(w * .3), sun = [-.75, .5, -.3], colors, tall = 1, forest = 1, runs = 5, tree, contrast = 1, seed = 3} = {}) => keep('mt|' + key, () => {
    const nx = w, nz = 380, Hh = new Float32Array(nx * nz), C = five(colors), s = v3.norm(sun);
    const ridge = (x, z, o) => { let v = 0, a = .55, p = 1; for (let i = 0; i < o; i++) { let n = 1 - Math.abs(ns(x, z)) * 1.9; n = n < 0 ? 0 : n * n; v += n * a * p; p = clamp(n * 1.5, .25, 1); a *= .5; const t = x * 1.7 - z * 1.1 + 9.2; z = x * 1.1 + z * 1.7 + 3.7; x = t; } return v; };
    const RG = [[.85, [-.02, .74, .186], [.008, .74, .197], [.055, .75, .195], [.09, .76, .172]], [.8, [.012, .74, .197], [-.01, .62, .15]], [.8, [.05, .75, .195], [.06, .62, .14]],
      [.5, [-.62, .36, .03], [-.46, .44, .07], [-.32, .5, .11], [-.2, .55, .148], [-.115, .58, .183], [-.075, .6, .172], [-.03, .66, .145]], [.46, [-.115, .58, .183], [-.1, .4, .115], [-.05, .22, .05], [-.03, .08, .012]], [.42, [-.2, .55, .146], [-.27, .34, .075], [-.33, .16, .028]], [.42, [-.34, .49, .1], [-.42, .24, .035]], [.44, [-.15, .56, .162], [-.18, .32, .078], [-.19, .12, .02]],
      [.5, [.07, .66, .14], [.105, .58, .163], [.135, .57, .166], [.2, .55, .135], [.32, .46, .085], [.55, .32, .035]], [.44, [.115, .58, .163], [.09, .38, .092], [.12, .2, .04], [.14, .06, .01]], [.42, [.2, .55, .135], [.24, .32, .06], [.29, .14, .02]], [.42, [.32, .46, .085], [.4, .26, .035]],
      [.5, [.2, .97, .08], [.3, .96, .112], [.37, .95, .13], [.42, .95, .128], [.56, .93, .085]]];
    const hf = (x, z) => {
      const wx = x + .022 * ns(x * 9 + seed, z * 9) + .007 * ns(x * 27, z * 27 + seed), wz = z + .018 * ns(x * 7, z * 9 + seed * 2) + .006 * ns(x * 27 + seed, z * 27), r = Math.sqrt(x * x + (z - .58) * (z - .58) * .8); let m = .125 * Math.exp(-r / .23);
      for (const L of RG) for (let i = 1; i < L.length - 1; i++) { const A = L[i], B = L[i + 1], X = B[0] - A[0], Z = B[1] - A[1]; let t = ((wx - A[0]) * X + (wz - A[1]) * Z) / (X * X + Z * Z); t = t < 0 ? 0 : t > 1 ? 1 : t; const c = A[2] + (B[2] - A[2]) * t; if (c < m) continue; const dx = wx - A[0] - X * t, dz = wz - A[1] - Z * t, d = Math.sqrt(dx * dx + dz * dz), q = c - L[0] * d * (1 - .4 * clamp(d * 5)), e = .013, j = clamp(.5 + .5 * (q - m) / e); m += (q - m) * j + e * j * (1 - j); }
      const f = ridge(wx * 10 + seed, wz * 8 + 7, 4) - .42, top = sst(.165, .19, m) * sst(.68, .72, z); return (m + f * .03 * clamp(m * 9) * (1 - .6 * sst(.1, .15, m)) * (1 - .5 * sst(.4, .6, z)) + top * .009 * (ridge(x * 42, z * 30, 3) - .4)) * sst(-.06, .13, z);
    };
    const tilt = .085, K = w * tall * .98;
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) Hh[j * nx + i] = Math.max(0, hf(i / w - .5, j / nz));
    const sy = (v, j) => h - 1 - v * K - j / nz * w * tilt, TN = new Float32Array(w * h).fill(-1), dep = new Int16Array(w * h).fill(-1), px = 1 / w, zs = 1 / nz, HS = tall * 1.25;
    const at = (x, z) => { const i = Math.round(x), j = Math.round(z); return i < 0 || i >= nx || j >= nz ? 0 : Hh[Math.max(0, j) * nx + i]; }, tone = new Float32Array(nx * nz), sl = Math.hypot(s[0], s[2]) || 1, L0 = s[1] * .96, back = clamp(s[2] * 1.6);
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
      const v = Hh[j * nx + i], i0 = Math.max(0, i - 2), i1 = Math.min(nx - 1, i + 2), j0 = Math.max(0, j - 1), j1 = Math.min(nz - 1, j + 1), gx = (Hh[j * nx + i1] - Hh[j * nx + i0]) * HS / ((i1 - i0) * px), gz = (Hh[j1 * nx + i] - Hh[j0 * nx + i]) * HS / ((j1 - j0) * zs), l = 1 / Math.sqrt(gx * gx + 1 + gz * gz), lam = (-gx * s[0] + s[1] - gz * s[2]) * l; let t = clamp((L0 - lam) * 6.5 * contrast + .1, 0, 3), sd = 0;
      for (let q = 1; q < 14; q++) { const r = q * q * .0011 + .005, e = (at(i + s[0] / sl * r / px, j + s[2] / sl * r / zs) - v) * HS - s[1] / sl * r; if (e > 0) sd = Math.max(sd, clamp(e / (.08 * r + .0008))); }
      // 背光的一面也分得出大面：朝太阳那侧的坡吃到天光，浅一档；越远越淡
      const am = clamp(2 - gx * -Math.sign(s[0]) * 2.6 * contrast + (.62 - j / nz) * 1.5 * back, .95, 3.5); t = back ? lerp(t, am, clamp(t / 1.6) * back) : t; tone[j * nx + i] = Math.max(t, sd * am);
    }
    for (let i = 0; i < w; i++) { let lo = h; for (let j = 0; j < nz && lo > 0; j++) { const y = Math.max(0, sy(Hh[j * nx + i], j)); if (!j) { lo = Math.ceil(y); continue; } if (y >= lo) continue; const a = tone[j * nx + i], b = tone[Math.max(0, j - 1) * nx + i], y1 = Math.floor(y); for (let q = lo - 1; q >= y1; q--) { const k = q * w + i; TN[k] = lerp(b, a, (lo - q) / (lo - y1)); dep[k] = j; } lo = Math.min(lo, y1); } }
    for (let k = w + 1; k < w * h - w; k++) { const a = TN[k - 1], b = TN[k + 1], v = TN[k]; if (v >= 0 && a >= 0 && b >= 0 && Math.abs(a - b) < .8 && Math.abs(v - a) > .5) TN[k] = (a + b) / 2; }          // 山脊背后只露出半个像素的亮点抹掉
    const c = canvas(w, h), x = c.getContext('2d'), im = x.createImageData(w, h), d = im.data; for (let k = 0; k < w * h; k++) if (TN[k] >= 0) { const j = k / w | 0, i = k % w; press(TN[k], GR[(j & 255) << 8 | (i & 255)], C, d, k * 4); d[k * 4 + 3] = 255; } x.putImageData(im, 0, 0);
    if (forest > 0) {
      // 雪道：沿着折线把林子空出来 [宽, [x, z], …]
      const RN = [[.017, [.0, .4], [.03, .3], [.075, .22], [.11, .13], [.1, .02]], [.007, [-.085, .37], [-.12, .27], [-.105, .19], [-.13, .08], [-.12, 0]], [.006, [-.03, .36], [-.045, .25], [-.02, .14], [.0, .03]], [.008, [.2, .34], [.17, .24], [.21, .13], [.2, .03]], [.006, [-.25, .3], [-.22, .2], [-.25, .1], [-.24, 0]]].slice(0, runs);
      const open = (X, Z) => { X += .012 * ns(X * 30, Z * 22 + seed); for (const L of RN) for (let i = 1; i < L.length - 1; i++) { const [a, b] = L[i], u = L[i + 1][0] - a, v = L[i + 1][1] - b, t = clamp(((X - a) * u + (Z - b) * v) / (u * u + v * v)); if (Math.hypot(X - a - u * t, (Z - b - v * t) * .5) < L[0] * (1 + .5 * ns(Z * 24, L[0] * 999))) return true; } return false; };
      const T1 = tree ? rgb(tree) : mixA(mixA(PAL.cedar2, C[4], .45), C[3], .18), T3 = mixA(T1, PAL.cedar, .45), far = mixA(mixA(C[3], C[2], .25), PAL.bark, .16), cols = Array.from({length: 24}, (_, i) => css(mixA(mixA([T3, T1, mixA(T1, C[3], .4)][i % 3], far, (i / 3 | 0) / 7), C[0], (i % 3) * .04 * (i / 3 | 0) / 7))), step = 2 * w / 1080 / Math.sqrt(forest);
      for (let j = nz - 1; j >= 0; j--) for (let i0 = (j % 2) * step / 2; i0 < w; i0 += step) {
        const a = rnd(i0 * 1.7, j), i = Math.round(i0 + (a - .5) * step * 1.6), X = i / w - .5, Zz = j / nz; if (i < 0 || i >= w || Zz > .8) continue; const v = Hh[j * nx + i], e = v / .2;
        const line = .74 + .16 * ns(X * 11 + seed, Zz * 11) + .1 * ns(X * 37, Zz * 30), belt = .5 + .5 * sst(-.3, .25, ns(X * 24 + 3, Zz * 15) + .5 * ns(X * 60, Zz * 34)), dn = clamp((line - e) / .3) * lerp(1, belt, clamp(Zz * 5)) * .56; if (rnd(i0, j + 7) > dn || open(X, Zz)) continue;
        const y = sy(v, j), k = Math.round(y - 1) * w + i; if (y < 2 || dep[k] >= 0 && dep[k] < j - 4) continue; const nr = Math.pow(1 - clamp(Zz / .3), 2), q = (1.25 + .8 * rnd(i, j + 9) + 4 * nr * (.6 + .5 * a)) * w / 1080, lit = tone[j * nx + i], lv = Math.round(clamp(e * 1.15 + .1 - nr) * 7);
        x.fillStyle = cols[lv * 3 + (nr > .25 ? (a < .6 ? 0 : 1) : lit > 1.5 ? 0 : a < .5 ? 1 : 2)]; x.beginPath(); x.moveTo(i, y - q * 1.9); x.lineTo(i + q * .5, y + 1); x.lineTo(i - q * .5, y + 1); x.fill();
      }
    }
    return c;
  });

  // ======== 纸纹 ========
  const paperGrain = (a = 1) => { const c = keep('paper', () => { const k = canvas(W, H), x = k.getContext('2d'), im = x.createImageData(W, H), d = im.data; for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const n = (j * W + i) * 4, v = GR[(j & 255) << 8 | (i & 255)] * .55 + ns(i / 2.1, j / 7) * .22 + ns(i / 9 + 40, j / 2.3) * .22 + ns(i / 70, j / 70) * .16, q = v > 0 ? 255 : 58; d[n] = q; d[n + 1] = v > 0 ? 252 : 62; d[n + 2] = v > 0 ? 244 : 84; d[n + 3] = Math.min(30, Math.abs(v) * 26); } x.putImageData(im, 0, 0); return k; }); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = a; g.drawImage(c, 0, 0); g.restore(); };

  // ======== 飘雪 ========
  const flakes = (c, soft) => keep(`flake|${whole(c)}|${soft}`, () => Array.from({length: 6}, (_, m) => { const n = 64, k = canvas(n, n), x = k.getContext('2d'), im = x.createImageData(n, n), q = rgb(c); for (let i = 0; i < n * n; i++) { const u = (i % n + .5) / 32 - 1, v = ((i / n | 0) + .5) / 32 - 1, r = Math.hypot(u, v), an = Math.atan2(v, u), e = .66 + .15 * ns(Math.cos(an) * .9 + m * 9.3, Math.sin(an) * .9 + m * 5.7); im.data[i * 4] = q[0]; im.data[i * 4 + 1] = q[1]; im.data[i * 4 + 2] = q[2]; im.data[i * 4 + 3] = 255 * sst(e + soft, e - soft, r) * sst(1, .85, r) * (1 - soft * .5); } x.putImageData(im, 0, 0); return k; }));
  function snowfall(t, {seed = 1, density = 1, wind = .3, loop = T, color = '#FFFFFF', size = 1, near = 1, alpha = 1} = {}) {
    const n = Math.round(230 * density), a = flakes(color, .16), b = flakes(color, .42), HH = H + 160, WW = W + 160; g.save(); const A0 = g.globalAlpha * alpha;
    for (let i = 0; i < n; i++) {
      const q = rnd(i, seed), z = i < n * .045 * near ? 2.6 + 1.6 * q : .35 + 1.25 * q * q, r = (2.2 + 3.6 * z) * size * (z > 2 ? 1.15 : 1), v = Math.max(1, Math.round((90 + 150 * z) * loop / HH)), ww = Math.round(wind * (70 + 190 * z) * loop / WW), f = 1 + (i % 3);
      const y = fract(rnd(i, seed + 1) + v * t / loop) * HH - 80, sw = Math.max(1, Math.round(loop / 4 * f / 2)), x = fract(rnd(i, seed + 2) + ww * t / loop) * WW - 80 + Math.sin(TAU * (sw * t / loop + rnd(i, seed + 3))) * (8 + 14 * z);
      g.globalAlpha = A0 * (z > 2 ? .5 : .55 + .4 * rnd(i, seed + 4)); g.drawImage((z > 2 ? b : a)[i % 6], x - r, y - r, r * 2, r * 2);
    }
    g.restore();
  }
  return {snowLook, bakeSnow, drawDay, lampPool, slopeSnow, pillow, snowBank, drawTrack, trackAt, castShadow, drawSpray, drawPuff, snowTree, bareTree, bakeMountain, paperGrain, snowfall};
})();
