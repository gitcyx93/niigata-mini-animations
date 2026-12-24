// 第 7 镜 → 第 8 镜：绸上那条湿的朱红，收成炉子里炭火的红（1.2 秒）
// 贯穿的东西：同一片红。镜头往弯线里推，红色先变深、发亮，从弯线中段一处裂开透光，再往两头蔓延；四周的绸和蓝布暗成雪洞的夜；
//   红面裂成一块块炭，块面沉成黑灰、棱上起白灰，亮只留在块与块之间的深处。镜头退开、放平，红的边从弯线的边走成炉口的椭圆；
//   网和年糕本来就在炭上方，离镜头近，随着退开从画外缩进来，和炉口一起放平；落稳了火光才往外照亮两个人。
// 弯线的边照 6-silk.js 的式子投影，炉口的椭圆量自第 8 镜的画面，网照 7-cave.js 的格子投影，年糕从第 8 镜第一格里剪。
(() => {
  const K = 6, LEN = 1.2, HOLD = .1, SWAP = .46, N = 60;
  const sst = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); }, C3 = h => hex(h).slice(0, 3), mx = (a, b, k) => [0, 1, 2].map(i => a[i] + (b[i] - a[i]) * k), rgba = (c, a) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
  const dur = () => CUT[K + 1] - CUT[K] - GAP[K], dur8 = () => CUT[K + 2] - CUT[K + 1] - (GAP[K + 1] || 0);
  const css8 = c => rgba(c, 1), store = {}, canvas = (w = W, h = H) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const shotOf = (key, fn) => { if (!store[key]) { const c = canvas(), old = g; g = c.getContext('2d', {willReadFrequently: key === 'cave'}); try { g.save(); fn(); g.restore(); } finally { g = old; } store[key] = c; } return store[key]; };
  const last = () => shotOf('last', () => SCN[K].draw(dur() + HOLD, dur(), CUT[K] + dur())), cave = () => shotOf('cave', () => SCN[K + 1].draw(0, dur8(), CUT[K + 1]));

  // ---- 两头的形状 ----
  const V7 = {eye: [.02, 1.52, -.2], at: [.02, .93, 1.6], fov: 50}, KEY = [[.2, -.02], [.62, .1], [1.0, -.075], [1.5, .1], [2.1, -.13]];
  const mid = l => { let i = 0; while (i < KEY.length - 2 && l > KEY[i + 1][0]) i++; return lerp(KEY[i][1], KEY[i + 1][1], ease(clamp((l - KEY[i][0]) / (KEY[i + 1][0] - KEY[i][0])))); };
  const cloth = (a, l) => { const C = Math.cos(.27), S = Math.sin(.27), d = l - 1.25, p = P3([-.34 + a * C + l * S, .82 + (d > 0 ? .036 : .06) * d * d - .02 * (1 - (a / .33) ** 2), l * C - a * S]), z = 1 + .0034 * dur(); return [620 + (p[0] - 620) * z, 1050 + (p[1] - 1050) * z]; };
  const band = () => store.band || (store.band = (() => { view3(V7); const side = o => Array.from({length: N}, (_, i) => { const l = lerp(.5, 1.5, i / (N - 1)); return cloth(mid(l) + o * (1 + .2 * Math.sin(l * 4.3 + 1)), l); }); return [...side(.032), ...side(-.048).reverse()]; })());      // 右边由近到远，再从左边回来
  const PIT = [489, 1553, 412, 110], pit = Array.from({length: N * 2}, (_, i) => { const a = Math.PI / 2 - (i + .5) / (N * 2) * TAU; return [Math.cos(a), Math.sin(a)]; });

  // ---- 炭 ---- 从正上方看的一整面，一次画好，不重复。先摆一层，再压一层；每块有自己的长短、方向、高低，长的是条，短的是断面
  const T = 1200, MT = 400, noise = (x, y, z) => { const i = Math.floor(x), j = Math.floor(y); let p = x - i, q = y - j; p = p * p * (3 - 2 * p); q = q * q * (3 - 2 * q); const v = (a, b) => NT[((b & 255) << 8 | (a & 255)) ^ z * 977 & 65535]; return lerp(lerp(v(i, j), v(i + 1, j), p), lerp(v(i, j + 1), v(i + 1, j + 1), p), q); }, NT = Float32Array.from({length: 65536}, (_, i) => rnd(i, 17.7) * 2 - 1);
  const V = C3(PAL.verm), HOT = C3(PAL.ember), HI = C3(PAL.emberHi), LAMP = C3(PAL.lampO), DARK = mx(C3(PAL.clothSh), V, .22), MID = mx(C3(PAL.cloth), C3(PAL.bark), .5), GREY = mx(C3(PAL.bark), C3(PAL.sh1), .38), WHITE = mx(C3(PAL.sh1), C3(PAL.skin), .45), DULL = mx(V, C3(PAL.clothSh), .5);
  const coals = () => store.coals || (store.coals = (() => {
    const L = [], M = 9; for (let k = 0; k < 2; k++) for (let j = -1; j <= M; j++) for (let i = -1; i <= M; i++) { const n = i + j * 31 + k * 977 + 400; if (k && rnd(n, 1) > .62) continue; const end = rnd(n, 2) < .26, w = 32 + 22 * rnd(n, 3); L.push({x: (i + (j & 1) * .5 + .15 + .7 * rnd(n, 4)) * T / M, y: (j + .15 + .7 * rnd(n, 5)) * T / M, a: rnd(n, 6) * Math.PI, l: end ? w * (1 + .15 * rnd(n, 7)) : w * (1.5 + 1.5 * rnd(n, 7)), w: end ? w * 1.12 : w, z: k * .9 + .5 * rnd(n, 8), t: (rnd(n, 9) - .5) * .9, end, n, g: rnd(n, 10)}); }
    for (const q of L) { q.c = Math.cos(q.a); q.s = Math.sin(q.a); }
    const cell = T / 8, G = Array.from({length: 64}, () => []); for (const q of L) { const R = q.l + 14; for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) if (q.x > i * cell - R && q.x < (i + 1) * cell + R && q.y > j * cell - R && q.y < (j + 1) * cell + R) G[j * 8 + i].push(q); }
    const k = canvas(T, T), x = k.getContext('2d'), im = x.createImageData(T, T), d = im.data, late = new Float32Array(MT * MT), sx = T / MT;
    for (let Y = 0; Y < T; Y++) for (let X = 0; X < T; X++) {
      const wx = X + 7 * noise(X / 34, Y / 34, 1), wy = Y + 7 * noise(X / 34, Y / 34, 2), gr = NT[(X * 7 + Y * 1013) & 65535]; let top = -9, b = null, bu = 0, bv = 0, bs = 0, near = 99;
      for (const q of G[(Y / cell | 0) * 8 + (X / cell | 0)]) { const p = wx - q.x, o = wy - q.y, u = (p * q.c + o * q.s) / q.l, v = (-p * q.s + o * q.c) / q.w, au = Math.abs(u), av = Math.abs(v), e = q.end ? Math.pow(au ** 3 + av ** 3, 1 / 3) : Math.max(au + Math.max(0, av - .55) * .22, av); if (e > 1) { near = Math.min(near, (e - 1) * q.w); continue; } const h = q.z + u * q.t * .5 + (1 - e * e) * .55; if (h > top) { top = h; b = q; bu = u; bv = v; bs = e; } }
      const n = (Y * T + X) * 4, rr = Math.hypot(X / T - .5, Y / T - .5) * 2, zone = noise(X / 210, Y / 210, 3) * .8 + .3 * noise(X / 60, Y / 60, 4) + .5 * sst(.72, .98, rr); let c, gap = 0;
      const heat = f => { f = clamp(f, 0, 3.99); const A = [DULL, V, HOT, LAMP, HI], i = f | 0, t = clamp((f - i - .5) / .5 + .5 + gr * .35); return mx(A[i], A[i + 1], t); };      // 有的地方特别亮，有的已经暗了
      if (!b || top < .32) { c = heat(1.75 + 1.9 * zone + .5 * sst(2, 14, near)); gap = 1; }
      else {
        const sun = -(b.end ? bv * .9 + bu * .3 : bv * b.c * 1.05 + bu * b.s * .35) * (b.c < 0 && !b.end ? -1 : 1), face = b.end ? .1 : Math.abs(bv) > .5 ? sun * 1.2 : .12, m = noise(X / 26, Y / 26, 5) * .5 + noise(X / 9, Y / 9, 6) * .3;      // 朝上（画面上方）的面亮一点，背面沉下去
        let t = .75 + .75 * (b.g - .4) + face + m + gr * .3 + .3 * b.z; t = clamp(t, 0, 1.99); c = t < 1 ? mx(DARK, MID, clamp((t - .5) / .55 + .5)) : mx(MID, GREY, clamp((t - 1.5) / .55 + .5));
        c = mx(c, mx(V, DARK, .42), clamp(.12 + .62 * (1 - b.g) + .25 * zone + .12 * gr) * .72);
        const rid = b.end ? Math.exp(-(((bs - .86) / .07) ** 2)) * (sun > -.2 ? 1 : .15) : Math.max(Math.exp(-(((Math.abs(bv) - .5) / .09) ** 2)) * (sun > 0 ? 1 : .1), Math.exp(-(((Math.abs(bu) - .93) / .05) ** 2)) * .5), ash = clamp(rid * 1.5 + m * .9 - .35 + .3 * b.g + gr * .35); c = mx(c, WHITE, ash * .8);
        if (b.end) { const ring = Math.abs(Math.sin(Math.atan2(bv, bu) * 2.5 + b.n + 1.4 * noise(X / 30, Y / 30, 8))), cr = sst(.12, .03, ring) * sst(.08, .3, bs) * sst(.95, .6, bs); c = mx(c, heat(1.4 + 1.4 * zone), cr * .9); }      // 断面上几道放射的缝
        else { const cr = sst(.05, .015, Math.abs(noise(X / 40 + b.n, Y / 40, 9))) * sst(.1, .5, zone + .35); c = mx(c, heat(1.5 + zone), cr * .8); }
        const low = sst(.8, 1.02, bs + .06 * gr) * sst(1.3, .3, top); c = mx(c, heat(.9 + 1.3 * zone), low * .85);      // 贴着缝的那条边被底下映红
      }
      d[n] = c[0]; d[n + 1] = c[1]; d[n + 2] = c[2]; d[n + 3] = 255;
      if (X % sx === 1 && Y % sx === 1) late[(Y / sx | 0) * MT + (X / sx | 0)] = .8 * Math.pow(rr, .85) + .1 * noise(X / 90, Y / 90, 7) + (gap ? .02 : .15 + .1 * sst(1, .5, bs) + .06 * (b.g - .5));
    }
    x.putImageData(im, 0, 0); const mk = canvas(MT, MT), mx2 = mk.getContext('2d'); return {k, late, mk, mc: mx2, mi: mx2.createImageData(MT, MT), out: canvas(T, T)}; })());
  // 露出来多少：缝先透光，块面晚一点，从中间一处往外
  function ember(q) {
    const c = coals(); if (q >= 1) return c.k; const d = c.mi.data, L = c.late; for (let i = 0; i < L.length; i++) { const s = (q * 1.32 - L[i]) / .09; d[i * 4 + 3] = s <= 0 ? 0 : s >= 1 ? 255 : 255 * s; } c.mc.putImageData(c.mi, 0, 0);
    const x = c.out.getContext('2d'); x.globalCompositeOperation = 'copy'; x.drawImage(c.k, 0, 0); x.globalCompositeOperation = 'destination-in'; x.drawImage(c.mk, 0, 0, T, T); x.globalCompositeOperation = 'source-over'; return c.out;
  }
  // 年糕：在第 8 镜第一格里找浅色的几块，把每块的外轮廓整个剪下来（暗的侧面也在里头）
  const cakes = () => store.cakes || (store.cakes = (() => {
    const Y0 = 1380, h = 330, d = cave().getContext('2d').getImageData(0, Y0, W, h).data, A = new Uint8Array(W * h), out = [];
    for (let j = 0; j < h; j++) for (let i = 0; i < W; i++) { const n = (j * W + i) * 4, l = d[n] * .3 + d[n + 1] * .6 + d[n + 2] * .1; A[j * W + i] = l > 172 && d[n] - d[n + 2] < 104 && Math.hypot((i - PIT[0]) / 424, (j + Y0 - PIT[1]) / 122) < 1.2 ? 1 : 0; }
    { const B = A.slice(), e = 3; for (let j = 0; j < h; j++) for (let i = 0; i < W; i++) if (B[j * W + i]) for (const [p, q] of [[e, 0], [-e, 0], [0, e], [0, -e]]) if (!B[clamp(j + q, 0, h - 1) * W + clamp(i + p, 0, W - 1)]) { A[j * W + i] = 0; break; } }      // 先瘦一圈，挨着的两块才分得开
    for (let k = 0; k < A.length; k++) { if (A[k] !== 1) continue; const st = [k], pt = []; A[k] = 2; while (st.length) { const v = st.pop(), i = v % W; pt.push([i, v / W | 0]); for (const w of [i ? v - 1 : -1, i < W - 1 ? v + 1 : -1, v - W, v + W]) if (w >= 0 && w < A.length && A[w] === 1) { A[w] = 2; st.push(w); } }
      if (pt.length < 900) continue; pt.sort((a, b) => a[0] - b[0] || a[1] - b[1]); const half = L => { const o = []; for (const p of L) { while (o.length > 1 && (o[o.length - 1][0] - o[o.length - 2][0]) * (p[1] - o[o.length - 2][1]) - (o[o.length - 1][1] - o[o.length - 2][1]) * (p[0] - o[o.length - 2][0]) <= 0) o.pop(); o.push(p); } return o.slice(0, -1); };
      const H6 = [...half(pt), ...half(pt.reverse())], mxy = [0, 1].map(e => H6.reduce((v, p) => v + p[e], 0) / H6.length), H7 = H6.map(p => { const a = p[0] - mxy[0], b = p[1] - mxy[1]; return [p[0] + Math.sign(a) * 3, p[1] + Math.sign(b) * 3]; }), X = H7.map(p => p[0]), Y = H7.map(p => p[1] + Y0), x0 = Math.min(...X) - 2, y0 = Math.min(...Y) - 2, w = Math.max(...X) - x0 + 4, hh = Math.max(...Y) - y0 + 4, c = canvas(w, hh), x = c.getContext('2d'); x.translate(-x0, -y0); x.beginPath(); H7.forEach(p => x.lineTo(p[0], p[1] + Y0)); x.closePath(); x.clip(); x.drawImage(cave(), 0, 0); out.push({c, x: x0, y: y0, w, h: hh}); }
    return out.sort((a, b) => a.y - b.y); })());
  // 铁丝网：7-cave.js 的那一格一格，照第 8 镜的镜头投影
  const V8 = {eye: [.03, .655, -.92], at: [.02, .637, .2], fov: 47}, wires = () => store.wires || (store.wires = (() => { view3(V8); const R = .173, t = .27, C = Math.cos(t), S = Math.sin(t), on3 = (x, z) => P3([x, .4, z]), o = []; for (const s of [0, 1]) for (let i = -10; i <= 10; i++) { const d = i * .0168, e = Math.sqrt(R * R - d * d), rot = (x, z) => on3(x * C - z * S, x * S + z * C); o.push([s ? rot(d, -e) : rot(-e, d), s ? rot(d, e) : rot(e, d)]); } return {o, ring: Array.from({length: 61}, (_, i) => on3(Math.cos(i / 60 * TAU) * R, Math.sin(i / 60 * TAU) * R))}; })());
  // 洞口那一块：雪在路上就在下，落稳那一刻正好是第 8 镜第一格
  const SN = [420, 640, 560, 760], SNOW = 12, FPS = 30, snow = () => store.snow || (store.snow = Array.from({length: SNOW}, (_, i) => { const c = canvas(SN[2], SN[3]), old = g, f = store.frame || (store.frame = canvas()); g = f.getContext('2d'); g.save(); try { SCN[K + 1].draw(-(i + 1) / FPS, dur8(), CUT[K + 1]); } finally { g.restore(); g = old; } c.getContext('2d').drawImage(f, -SN[0], -SN[1]); return c; }));

  // ---- 镜头 ----
  const F7 = [292, 1455], mat = (to, from, sx, sy) => [sx, 0, 0, sy, to[0] - sx * from[0], to[1] - sy * from[1]], on = (m, p) => [m[0] * p[0] + m[4], m[3] * p[1] + m[5]];
  const zoom7 = s => Math.exp(2.0 * Math.pow(clamp(s / .56), 2)), in7 = s => { const k = sst(0, .4, s), z = zoom7(s); return mat([Math.min(lerp(F7[0], 540, k), F7[0] * z), Math.max(lerp(F7[1], 990, k), H - (H - F7[1]) * z)], F7, z, z); };
  const back = s => { const x = clamp((s - .42) / (LEN - .42)); return 1 - (1 - x ** 1.7) ** 2; }, zoom8 = s => Math.exp(.6 * (1 - back(s))), in8 = s => { const b = back(s), z = zoom8(s); return mat([lerp(540, PIT[0], b), Math.max(lerp(990, PIT[1], b), H - (H - PIT[1]) * z)], PIT, z, z); };
  function shape(s) {                                                                           // 红面的边：弯线的两边 → 俯看的炉口 → 放平的炉口
    const m = in7(s), n = in8(s), e = smoother(clamp((s - .2) / .4)), tall = lerp(4.2, 1, smoother(clamp((s - .44) / .44))), a = band(), o = on(n, PIT), p = new Path2D(), z = n[0]; for (let i = 0; i < N * 2; i++) { const u = on(m, a[i]), v = [o[0] + pit[i][0] * PIT[2] * z, o[1] + pit[i][1] * PIT[3] * z * tall]; p.lineTo(lerp(u[0], v[0], e), lerp(u[1], v[1], e)); } p.closePath(); return {p, o, z, tall};
  }
  function draw(s) {
    const d = dur(); if (s <= 0) return SCN[K].draw(d, d, CUT[K] + d); if (s >= LEN) return SCN[K + 1].draw(0, dur8(), CUT[K + 1]);
    snow(); cakes(); wires(); coals(); last();
    const NIGHT = mx(C3(PAL.eve2), C3(PAL.night), .4), sh = shape(s), {o, z, tall} = sh;
    if (s < SWAP) {
      let t; if (s < HOLD) { t = store.tmp || (store.tmp = canvas()); const old = g; g = t.getContext('2d'); g.save(); try { SCN[K].draw(d + s, d, CUT[K] + d); } finally { g.restore(); g = old; } } else t = last();
      g.save(); g.setTransform(...in7(s)); g.drawImage(t, 0, 0); g.restore(); fR(0, 0, W, H, rgba(NIGHT, sst(.08, SWAP, s)));
    } else {
      if (s > SWAP + .08) { g.save(); g.setTransform(...in8(s)); g.drawImage(cave(), 0, 0); const i = Math.round((LEN - s) * FPS) - 1; if (i >= 0 && i < SNOW) g.drawImage(snow()[i], SN[0], SN[1]); g.restore(); }
      const G = g.createRadialGradient(o[0], o[1], 120 * z, o[0], o[1], 1600), dim = f => { const q = lerp(120 * z, 1600, f) / z, a = lerp(.58, .82, sst(60, 230, q)) + .1 * clamp((q - 230) / 1000); return 1 - sst(a, a + .22, s); };      // 炉子先亮；网落稳了，火光才往上照到人
      for (let i = 0; i <= 12; i++) G.addColorStop(i / 12, rgba(NIGHT, dim(i / 12))); g.fillStyle = G; g.fillRect(0, 0, W, H);
    }
    const glow = sst(.25, .5, s) * (1 - sst(.75, LEN - .04, s)); if (glow > .01) { g.save(); g.globalCompositeOperation = 'lighter'; glowAt(C3(PAL.ember), .4 * glow, o[0], o[1], 640 * z, 260 * z * Math.sqrt(tall), 1.4); g.restore(); }
    const show = sst(.06, .2, s) * (1 - sst(.8, 1.0, s)); if (show > .003) {
      const b = smoother(clamp((s - .3) / .36)), sx = Math.exp(lerp(Math.log(.44 * zoom7(s)), Math.log(.8 * z), b)), sy = sx * lerp(1, .262 * tall, b), c = on(in7(s), F7), x = lerp(c[0], o[0], b), y = lerp(c[1], o[1], b), q = clamp((s - .2) / .36);
      g.save(); g.globalAlpha = show; g.clip(sh.p); const G = g.createRadialGradient(x, y, 0, x, y, 620 * sx), hot = sst(.12, .3, s), deep = mx(V, DARK, .3 * hot); G.addColorStop(0, rgba(mx(V, HOT, .75 * hot), lerp(.4, 1, hot))); G.addColorStop(.35, rgba(mx(V, HOT, .3 * hot), lerp(.4, 1, hot))); G.addColorStop(1, rgba(deep, lerp(.3, 1, sst(.2, .4, s)))); g.fillStyle = G; g.fillRect(0, 0, W, H);      // 先变深、发亮
      if (q > 0) g.drawImage(ember(q * q * (3 - 2 * q) + (q >= 1 ? 1 : 0)), x - sx * T / 2, y - sy * T / 2, sx * T, sy * T); g.restore();
    }
    // 网和年糕：离镜头比炭近，所以大一圈；镜头退开，它们从画外缩进来
    const come = clamp((s - .56) / .3); if (come > 0 && s < 1) {
      const w = wires(), r = (1 - come) ** 2 * 1.9, sx = z * (1 + r), sy = z * tall * (1 + r), at = p => [o[0] + (p[0] - PIT[0]) * sx, o[1] + (p[1] - PIT[1]) * sy], a = sst(0, .3, come) * (1 - sst(.94, 1.0, s)); g.save(); g.globalAlpha = a; g.lineCap = 'round';
      const line = (p, k) => { g.lineWidth = k * p[0][3] * z * (1 + r); g.beginPath(); p.forEach(v => g.lineTo(...at(v))); g.stroke(); }; g.strokeStyle = css8(mx(C3(PAL.clothSh), V, .12)); for (const p of w.o) line(p, .0017); line(w.ring, .0042); g.globalAlpha = 1;
      for (const q of cakes()) { const c = at([q.x + q.w / 2, q.y + q.h]), k = z * (1 + r); g.drawImage(q.c, c[0] - q.w / 2 * k, c[1] - q.h * k, q.w * k, q.h * k); } g.restore();
    }
  }
  link(K, {len: LEN, cam: s => { const a = SCN[K].cam(dur(), dur()), b = SCN[K + 1].cam(0, dur8()), k = smoother(s / LEN); return a.map((v, i) => lerp(v, b[i], k)); }, draw,
    moments: () => [['l6_push', '镜头往那条朱红里推', 0, .5], ['l6_crack', '弯线中段先裂开透光，往两头蔓延成炭', .22, .55], ['l6_grate', '镜头退开，网和年糕缩进来压在炭上', .56, .86], ['l6_land', '火光照亮两个人，落稳', .8, LEN]]});
})();
