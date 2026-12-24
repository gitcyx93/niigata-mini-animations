// ======== 字 ========
// 写什么在 trip.js，这里只管长什么样、放哪、什么时候进出。
// 一站一块，最多三行：几号（46，中黑）、大字（88，粗）、补一句（46，中黑）。左边对齐 x 80，除非那里有人；第一行顶不高过 y 120，上面留给小红书的顶栏。两种墨：亮底用暮蓝，暗底用纸白。不加影、不描边、不垫底。
// 进出场各借这一镜里正在发生的事：
//   片头  和「妙高」一起从雪里显出来；镜头开始推近时散掉
//   第 1 镜  片头散干净了才出，写在「高」的影子里，跟着雪坡一起推近；天黑时影子漫过来盖住
//   第 2 镜  三盏灯从远到近亮，三行跟着一行一行亮；沉进黑水时碎成波纹
//   第 3 镜  灯影的波纹平下来就是字；指尖的水圈传到时晃一晃；热气漫上来化掉
//   第 4 镜  留在雪上；夜里新雪盖掉「30」，早上露出「31」
//   第 5 镜  太阳从左边照过来，字从太阳那头显出来；被扑过来的雪墙盖掉
//   第 6 镜  洞口的光往外照到钢板上；水纹拉长时跟着碎
//   第 7 镜  像颜色在绸上洇开；跟着镜头升出去
//   第 8 镜  炭火一样由红转白；年糕鼓起来那一下换成价格；推出洞口时散成雪
const drawType = (() => {
  const DARK = hex(PAL.eve2).slice(0, 3), LITE = hex(PAL.paper).slice(0, 3), col = k => hex(PAL[k]).slice(0, 3), PAD = 24, L = 80;
  const at = i => CUT[i], end = i => CUT[i + 1] - (GAP[i] || 0), sst = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
  // -------- 颗粒：256 × 256 一张细的、一张粗的（粗的四边接得上）--------
  const FINE = new Float32Array(65536), SOFT = new Float32Array(65536);
  for (let i = 0; i < 65536; i++) FINE[i] = rnd(i & 255, 7 + (i >> 8));
  { const v = (x, y, n, s) => rnd((x % n) + 3 * n, (y % n) + s), oct = (x, y, n, s) => { const X = x / 256 * n, Y = y / 256 * n, i = X | 0, j = Y | 0, a = ease(X - i), b = ease(Y - j); return lerp(lerp(v(i, j, n, s), v(i + 1, j, n, s), a), lerp(v(i, j + 1, n, s), v(i + 1, j + 1, n, s), a), b); };
    for (let i = 0; i < 65536; i++) SOFT[i] = oct(i & 255, i >> 8, 8, 31) * .6 + oct(i & 255, i >> 8, 24, 57) * .4; }
  // -------- 怎么显出来：每一点几成的时候显，0 到 1。x、y 是全画布上的位置，r 是这一行 --------
  const near = (cx, cy, r0, r1) => (x, y, i) => clamp((Math.hypot(x - cx, y - cy) - r0) / (r1 - r0)) * .85 + SOFT[i] * .15;
  const F = {
    snow: (x, y, i) => FINE[i] * .75 + SOFT[i] * .25,                                            // 雪粒：一点一点
    cover: (x, y, i, r) => (y - r.y + r.size) / (r.size * 1.3) * .3 + FINE[i] * .7,                // 从上往下落满
    bleed: (x, y, i, r) => (x - r.x) / Math.max(1, r.w) * .7 + SOFT[i] * .3,                      // 颜色从左往右洇
    steam: (x, y, i, r) => 1 - clamp((y - 1100) / 420) * .5 - SOFT[i] * .5,                       // 热气从下往上
    sun: near(130, 400, 120, 900), hole: near(800, 980, 560, 1150),
  };
  // -------- 每一行先画好存一张。一个字一个字排，数字英文 Sora、中文思源黑体；{w} 的位置留给会换的那个数字 --------
  const store = {};
  function bake(r) {
    const key = [r.s, r.size, r.wt].join('|'); if (store[key]) return store[key];
    const w = Math.ceil(measure(r.s, r.size, r.wt, 0, 'latin')), c = document.createElement('canvas'), h = Math.ceil(r.size * 1.3); c.width = w + 2 * PAD; c.height = h + 2 * PAD;
    const x = c.getContext('2d', {willReadFrequently: true}), old = g; g = x; try { text(r.s, PAD, PAD + r.size, r.size, '#000', r.wt, 'left', 0, 'latin'); } finally { g = old; }
    const out = document.createElement('canvas'); out.width = c.width; out.height = c.height; const ox = out.getContext('2d', {willReadFrequently: true});
    return store[key] = {w, h, W: c.width, H: c.height, a: x.getImageData(0, 0, c.width, c.height).data, out, ox, im: ox.createImageData(c.width, c.height), last: ''};
  }
  // 把一行按显出几成、什么颜色填进它自己的小画布。f 为空就是整行一起淡
  function fill(r, rgb, ps) {
    const b = bake(r), key = rgb.join() + ps.map(([k, f, e]) => k.toFixed(4) + (f ? f.name : '') + (e || '')).join() + r.x + ',' + r.y; if (b.last === key) return b; b.last = key;
    const d = b.im.data, X0 = r.x - PAD, Y0 = r.y - r.size - PAD;
    for (let j = 0, n = 0; j < b.H; j++) for (let i = 0; i < b.W; i++, n += 4) {
      let a = b.a[n + 3]; if (a) for (const [k, f, e = .25] of ps) a *= f ? clamp((k * (1 + e) - f(X0 + i, Y0 + j, (((Y0 + j) & 255) << 8) | ((X0 + i) & 255), r)) / e) : k;
      const q = 1 + (FINE[((j & 255) << 8) | (i & 255)] - .5) * .07; d[n] = rgb[0] * q; d[n + 1] = rgb[1] * q; d[n + 2] = rgb[2] * q; d[n + 3] = a; }
    b.ox.putImageData(b.im, 0, 0); return b;
  }
  // 贴到画面上。wave 是水：一窄条一窄条左右错开，单位像素
  function put(r, b, wave, t) {
    const x = r.x - PAD, y = r.y - r.size - PAD; if (!wave) { g.drawImage(b.out, x, y); return; }
    for (let j = 0; j < b.H; j += 4) { const Y = y + j, dx = wave * (Math.sin(Y * .083 - t * 7) + .5 * Math.sin(Y * .21 + t * 4.3)); g.drawImage(b.out, 0, j, b.W, 4, x + dx, Y, b.W, 4); }
  }

  // -------- 版面和时刻 --------
  // 一行：s 字，x、y 基线，size、wt，ink 墨色，a 开始显、b 显完、c 开始退、d 退完（全片秒），look(t, r) 返回 {ps, rgb, wave, pin}
  const rows = [], WHEN = [46, 500], NAME = [88, 700], NOTE = [46, 500];
  const add = (s, [size, wt], x, y, ink, a, b, c, d, look) => { if (s) rows.push({s, size, wt, x, y, ink, a, b, c, d, look, get w() { return bake(this).w; }}); };
  const plain = (fi, fo, ei, eo) => (t, r) => ({ps: [[clamp((t - r.a) / (r.b - r.a)), fi, ei], [1 - clamp((t - r.c) / (r.d - r.c)), fo, eo]]});
  const S = STOPS;

  // 片头、第 1 镜：字贴在雪坡上，照第 1 镜自己的推近一起放大。推近的快慢抄自 scenes/0-first.js 的 zoom，那边改了这里跟着改
  const zoom = SLOPE.curve([[3, 1], [4, 1.075], [5.2, 1.21], [6, 1.25]], true), pin = t => [1080, 1720, t < 3 || t > at(8) - 1 && t < at(8) + 3 ? 1 : zoom(t % T)];
  // 片尾最后半秒就开始显，绕回来第一格已经是全的。夹在顶栏和「妙」之间，只有 150 像素高
  { const a = at(8) - .5, look = (t, r) => ({...plain(F.snow, F.snow)(t, r), pin: pin(t)}); add(TITLE.when, WHEN, 84, 160, DARK, a, at(8) - .06, 3.3, 3.58, look); add(TITLE.name, [94, 800], 80, 252, DARK, a, at(8) - .03, 3.3, 3.58, look); }
  // 片头退完才出；影子盖住雪坡以后退，那时雪坡正要往下走（links/0-dusk.js 的 up）
  { const x = 576, c = end(0) + .22, look = (t, r) => ({...plain(F.snow, null)(t, r), pin: pin(Math.min(t, 6)), dy: H * smoother(clamp((t - end(0) - .26) / .66))});
    add(S[0].when, WHEN, x, 1118, DARK, 3.6, 3.95, c, c + .2, look); add(S[0].name, [54, 700], x, 1188, DARK, 3.62, 3.98, c, c + .2, look); }
  // 第 2 镜：灯在路上第 .74、.86、.98 秒亮（links/0-dusk.js 的 ON），远的青、中间粉、近的橙
  { const on = [.74, .86, .98].map(v => end(0) + v + .06), c = end(1) - .02, lamp = k => (t, r) => { const s = t - r.a, q = clamp((t - r.c) / (r.d - r.c)); return {ps: [[clamp(s / .05) * (1 - .55 * Math.exp(-(((s - .12) / .035) ** 2)))], [1 - q]], rgb: k.map((v, i) => lerp(v, LITE[i], sst(.15, .8, s))), wave: 26 * q * q}; };
    add(S[1].when, WHEN, L, 160, LITE, on[0], on[0] + .2, c, c + .3, lamp(col('lampC'))); add(S[1].name, NAME, L, 252, LITE, on[1], on[1] + .2, c, c + .3, lamp(col('lampP'))); add(S[1].note, NOTE, L, 314, LITE, on[2], on[2] + .2, c, c + .3, lamp(col('lampO'))); }
  // 第 3 镜：黑水上。指尖的水圈大约 15.2 秒传到这里
  { const a = at(2) - .22, c = end(2) - .06, x = 250, look = (t, r) => { const k = clamp((t - r.a) / (r.b - r.a)), ring = Math.exp(-(((t - 15.55 - (r.y - 1250) / 420) / .38) ** 2)); return {ps: [[ease(k)], [1 - clamp((t - r.c) / (r.d - r.c)), F.steam, .4]], rgb: col('amber').map((v, i) => lerp(v, LITE[i], sst(.3, 1, k))), wave: 34 * (1 - k) ** 2 + .7 + 4 * ring}; };
    add(S[2].when, WHEN, x, 1200, LITE, a, a + .55, c, c + .34, look); add(S[2].name, NAME, x, 1308, LITE, a + .06, a + .65, c, c + .34, look); add(S[2].note, NOTE, x, 1382, LITE, a + .12, a + .72, c, c + .34, look); }
  // 第 4 镜：左上角那块没人滑过的雪。夜里换日子，补一句这时才出：头一天那里还有个灰衣服的人；镜头抬起来时跟着雪坡往下走
  { const a = at(3) + .85, c = end(3), tilt = t => 330 * clamp((t - c) / .25) ** 2, NIGHT = col('water'), dim = t => { const k = sst(20.3, 20.6, t) * (1 - sst(20.95, 21.3, t)); return DARK.map((v, i) => lerp(v, NIGHT[i], k)); };      // 天黑那一下雪也暗了，墨跟着暗，才读得出
    const look = (t, r) => ({...plain(F.snow, F.snow)(t, r), dy: tilt(t), rgb: dim(t)}), turn = (t, r) => ({...plain(F.snow, F.cover)(t, r), dy: tilt(t), rgb: dim(t)});
    const A = S[3].when, B = S[3].then || A; let i = 0, j = 0; while (i < A.length && A[i] === B[i]) i++; while (j < A.length - i && A[A.length - 1 - j] === B[B.length - 1 - j]) j++;      // 前后两个日子只换不一样的那几个字
    const w = s => s ? measure(s, ...WHEN, 0, 'latin') : 0, x1 = L + w(A.slice(0, i)), slot = Math.max(w(A.slice(i, A.length - j)), w(B.slice(i, B.length - j))), mid = s => x1 + (slot - w(s)) / 2, y = 160, o = [a, a + .45, c, c + .2];
    add(A.slice(0, i), WHEN, L, y, DARK, ...o, look); add(A.slice(A.length - j), WHEN, x1 + slot, y, DARK, ...o, look);
    { const p = A.slice(i, A.length - j), q = B.slice(i, B.length - j); add(p, WHEN, mid(p), y, DARK, a, a + .45, 20.55, 20.85, turn); add(q, WHEN, mid(q), y, DARK, 20.95, 21.35, c, c + .2, look); }
    add(S[3].name, [84, 700], L, 246, DARK, ...o, look); add(S[3].note, NOTE, L, 306, DARK, 20.95, 21.35, c, c + .2, look); }
  // 第 5 镜：雪墙的前沿从左下往右上扑，30.1 秒到山顶那么高
  { const a = at(4) - .12, wall = (t, r) => { const s = t - 30.1, y0 = 330 - 1000 * s - 7000 * s * Math.abs(s); const f = Object.defineProperty((x, y, i) => (y0 + .75 * x - y) / 240 + .5 - FINE[i] * .5, 'name', {value: 'wall' + t}); return {ps: [[clamp((t - r.a) / (r.b - r.a)), F.sun], ...(t > r.c ? [[1, (x, y, i) => 1.25 - clamp(f(x, y, i)) * 1.25]] : [])], tag: t}; };
    add(S[4].when, WHEN, L, 160, DARK, a, a + .5, 29.95, 30.5, wall); add(S[4].name, NAME, L, 250, DARK, a + .05, a + .6, 29.95, 30.5, wall); add(S[4].note, NOTE, L, 308, DARK, a + .1, a + .7, 29.95, 30.5, wall); }
  // 第 6 镜
  { const a = at(5) - .12, c = end(5), look = (t, r) => { const q = clamp((t - r.c) / (r.d - r.c)); return {ps: [[clamp((t - r.a) / (r.b - r.a)), F.hole], [1 - q]], wave: 22 * q * q}; };
    add(S[5].when, WHEN, L, 160, LITE, a, a + .45, c, c + .24, look); add(S[5].name, NAME, L, 256, LITE, a, a + .45, c, c + .24, look); add(S[5].note, NOTE, L, 322, LITE, a, a + .45, c, c + .24, look); }
  // 第 7 镜
  { const a = at(6) - .08, c = end(6), look = (t, r) => ({...plain(F.bleed, null, .2)(t, r), dy: -190 * clamp((t - c) / .2) ** 1.6});
    add(S[6].when, WHEN, L, 160, LITE, a, a + .5, c, c + .2, look); add(S[6].name, [80, 700], L, 242, LITE, a + .06, a + .7, c, c + .2, look); add(S[6].note, NOTE, L, 298, LITE, a + .12, a + .8, c, c + .2, look); }
  // 第 8 镜：先说在哪，年糕「噗」地鼓出来（进镜 2 秒）换成价格，嚼的时候补上人数和集合。推出洞口时（进镜 8.5 秒）一起散成雪
  { const a = at(7) - .47, pop = at(7) + 2, c = at(7) + 8.5, o = [c, c + .28], ember = (t, r) => { const k = clamp((t - r.a) / (r.b - r.a)); return {ps: [[k, F.bleed, .5], [1 - clamp((t - r.c) / (r.d - r.c)), F.snow]], rgb: col('ember').map((v, i) => lerp(v, LITE[i], sst(.45, 1, k))), pin: t > c ? [665, 1000, 1 + .5 * ((t - c) / .28) ** 2] : null}; };
    add(S[7].when, WHEN, L, 160, LITE, a, a + .5, pop - .12, pop + .06, ember); add(S[7].name, NAME, L, 256, LITE, a + .05, a + .6, pop - .12, pop + .06, ember);
    add(PRICE.when, WHEN, L, 160, LITE, pop + .06, pop + .4, ...o, ember); add(PRICE.name, [128, 700], L - 4, 286, LITE, pop + .1, pop + .5, ...o, ember); add(PRICE.note, NOTE, L, 356, LITE, pop + .3, pop + .8, ...o, ember);
    RULES.forEach((s, i) => add(s, NOTE, L, 438 + i * 62, LITE, pop + 3.05 + i * .12, pop + 3.55 + i * .12, ...o, ember)); }

  // 跨过片尾的那几行（a 在片尾、c 在片头）：绕回来以后把时刻往后挪一整圈
  const local = (r, t) => { if (r.a <= r.c) return t >= r.a && t < r.d ? [t, r] : null; return t >= r.a ? [t, {...r, w: r.w, c: r.c + T, d: r.d + T}] : t < r.d ? [t + T, {...r, w: r.w, c: r.c + T, d: r.d + T}] : null; };
  function draw(t) {
    for (const r0 of rows) { const m = local(r0, t); if (!m) continue; const [u, r] = m, o = r.look(u, r); g.save();
      if (o.pin) { const [x, y, k] = o.pin; g.translate(x, y); g.scale(k, k); g.translate(-x, -y); } if (o.dy) g.translate(0, Math.round(o.dy)); if (o.tag !== undefined) bake(r).last = '';
      put(r, fill(r, o.rgb || r.ink, o.ps), o.wave, u); g.restore(); }
  }
  // 每一行此刻占哪：[x, y, 宽, 高, 墨色]。正在进、正在退的也算，列全
  draw.boxes = t => rows.flatMap(r0 => { const m = local(r0, t); if (!m) return []; const [u, r] = m, o = r.look(u, r), [px, py, k] = o.pin || [0, 0, 1], b = [r.x, r.y - r.size * .88 + (o.dy || 0), r.w, r.size]; const X = px + (b[0] - px) * k, Y = py + (b[1] - py) * k; return [[X, Y, b[2] * k, b[3] * k].map(Math.round).concat(r.ink === DARK ? 'dark' : 'light')]; });
  draw.rows = rows;
  return draw;
})();
// 直接写在画面上的字占哪几块：[x, y, 宽, 高, 'dark' 或 'light']。第五项是墨色：深色字量的是和暮蓝的对比，不能照白字量
function textBoxes(t) { return drawType.boxes(t); }
