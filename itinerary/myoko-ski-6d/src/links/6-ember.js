// 第 7 镜 → 第 8 镜：绸上那条湿的朱红，收成炉子里炭火的红（1.1 秒）
// 贯穿的东西：同一片红。镜头往弯线里推，红色铺满大半个画面，四周的绸和蓝布暗成雪洞的夜；红面从里往外裂成一块块炭，缝里透出亮橙；
//   镜头再退开、放平，红的边从弯线的边走成炉口的椭圆，网和年糕从上面压下来，火光往外照亮两个人。
// 弯线的边照 6-silk.js 的式子投影，炉口的椭圆量自第 8 镜的画面；裂缝每个像素存好「第几下裂开」，每帧重算这一小块再平铺。
(() => {
  const K = 6, LEN = 1.1, HOLD = .1, SWAP = .46, N = 60;
  const sst = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); }, C3 = h => hex(h).slice(0, 3), mx = (a, b, k) => [0, 1, 2].map(i => a[i] + (b[i] - a[i]) * k), rgba = (c, a) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
  const dur = () => CUT[K + 1] - CUT[K] - GAP[K], dur8 = () => CUT[K + 2] - CUT[K + 1] - (GAP[K + 1] || 0);
  const store = {}, canvas = (w = W, h = H) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const shotOf = (key, fn) => { if (!store[key]) { const c = canvas(), old = g; g = c.getContext('2d', {willReadFrequently: key === 'cave'}); try { g.save(); fn(); g.restore(); } finally { g = old; } store[key] = c; } return store[key]; };
  const last = () => shotOf('last', () => SCN[K].draw(dur() + HOLD, dur(), CUT[K] + dur())), cave = () => shotOf('cave', () => SCN[K + 1].draw(0, dur8(), CUT[K + 1]));

  // ---- 两头的形状 ----
  const V7 = {eye: [.02, 1.52, -.2], at: [.02, .93, 1.6], fov: 50}, KEY = [[.2, -.02], [.62, .1], [1.0, -.075], [1.5, .1], [2.1, -.13]];
  const mid = l => { let i = 0; while (i < KEY.length - 2 && l > KEY[i + 1][0]) i++; return lerp(KEY[i][1], KEY[i + 1][1], ease(clamp((l - KEY[i][0]) / (KEY[i + 1][0] - KEY[i][0])))); };
  const cloth = (a, l) => { const C = Math.cos(.27), S = Math.sin(.27), d = l - 1.25, p = P3([-.34 + a * C + l * S, .82 + (d > 0 ? .036 : .06) * d * d - .02 * (1 - (a / .33) ** 2), l * C - a * S]), z = 1 + .0034 * dur(); return [620 + (p[0] - 620) * z, 1050 + (p[1] - 1050) * z]; };
  const band = () => store.band || (store.band = (() => { view3(V7); const side = o => Array.from({length: N}, (_, i) => { const l = lerp(.5, 1.5, i / (N - 1)); return cloth(mid(l) + o * (1 + .2 * Math.sin(l * 4.3 + 1)), l); }); return [...side(.032), ...side(-.048).reverse()]; })());      // 右边由近到远，再从左边回来
  const PIT = [489, 1553, 412, 110], pit = Array.from({length: N * 2}, (_, i) => { const a = Math.PI / 2 - (i + .5) / (N * 2) * TAU; return [Math.cos(a), Math.sin(a)]; });

  // ---- 红面 ---- 一块 T × T 的砖，四边接得上。每个像素存：离缝多远、第几下裂、浓淡、颗粒
  const T = 512, wrap = (v, n) => ((v % n) + n) % n;
  const noise = (x, y, n, s) => { const i = Math.floor(x), j = Math.floor(y); let p = x - i, q = y - j; p = p * p * (3 - 2 * p); q = q * q * (3 - 2 * q); const v = (a, b) => rnd(wrap(a, n) + wrap(b, n) * 57, s) * 2 - 1; return lerp(lerp(v(i, j), v(i + 1, j), p), lerp(v(i, j + 1), v(i + 1, j + 1), p), q); };
  const slab = () => store.slab || (store.slab = (() => {
    const M = 6, F = new Float32Array(T * T * 6), P = []; for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) P.push([(i + rnd(i + j * M, 31)), (j + rnd(i + j * M, 32)), rnd(i + j * M, 33)]);
    for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
      const w = .16, u = x / T * M + w * noise(x / T * 18, y / T * 18, 18, 3), v = y / T * M + w * noise(x / T * 18, y / T * 18, 18, 4); let a = 99, b = 99, id = 0, sx = 0, sy = 0;
      for (let j = Math.floor(v) - 1; j < Math.floor(v) + 2; j++) for (let i = Math.floor(u) - 1; i < Math.floor(u) + 2; i++) { const p = P[wrap(i, M) + wrap(j, M) * M], dx = i - wrap(i, M) + p[0] - u, dy = j - wrap(j, M) + p[1] - v, d = Math.hypot(dx, dy); if (d < a) { b = a; a = d; id = p[2]; sx = -dx; sy = -dy; } else if (d < b) b = d; }
      const n = (y * T + x) * 6; F[n + 4] = clamp(.5 + .75 * sy + .35 * sx, 0, 1); F[n + 5] = .3 + 1.2 * clamp(.5 + .9 * noise(x / T * 7 + 3, y / T * 7, 7, 9)); F[n] = b - a; F[n + 1] = id; F[n + 2] = .6 * noise(x / T * 5, y / T * 5, 5, 6) + .4 * noise(x / T * 21, y / T * 21, 21, 7); F[n + 3] = rnd(x * 1.31, y * 2.17) - .5;
    }
    const k = canvas(T, T), x = k.getContext('2d'); return {F, k, x, im: x.createImageData(T, T)}; })());
  const V = C3(PAL.verm), HOT = C3(PAL.ember), HI = C3(PAL.emberHi), LAMP = C3(PAL.lampO), DEEP = mx(V, C3(PAL.eve2), .3), CHAR = mx(mx(V, C3(PAL.eve2), .5), C3(PAL.bark), .35), ASH = mx(mx(C3(PAL.sh3), C3(PAL.bark), .6), V, .2);
  function fire(q, ash) {                                                                       // q 0 是湿的染料，1 是裂开的炭；ash 炭面上起了多少灰
    const {F, k, x, im} = slab(), d = im.data, key = q + ' ' + ash; if (store.fired === key) return k; store.fired = key; for (let n = 0, i = 0; i < F.length; n += 4, i += 6) {
      const c = F[i], id = F[i + 1], m = F[i + 2], gr = F[i + 3], low = F[i + 4], o = clamp(q * 1.9 - id * .55 - .35 * (m + .5)), wd = .34 * o * F[i + 5], e = c + .05 * m + .05 * gr;      // 缝从 0 张开到 wd
      let t = .12 + .5 * m + .16 * gr, r = V[0] + (DEEP[0] - V[0]) * clamp(t), s = V[1] + (DEEP[1] - V[1]) * clamp(t), b = V[2] + (DEEP[2] - V[2]) * clamp(t);
      const k = clamp((.62 - low + .25 * m + .3 * gr) * 3.2) * o * .62; r += (CHAR[0] - r) * k; s += (CHAR[1] - s) * k; b += (CHAR[2] - b) * k;      // 每块炭上半边暗，下半边被底下的火映着
      const as = clamp((c - .22 - .3 * m + gr * .4) * 4) * o * ash * clamp(id * 2.4 - .5); r += (ASH[0] - r) * as; s += (ASH[1] - s) * as; b += (ASH[2] - b) * as;
      if (e < wd) { const h = 1 - e / wd, p = h < .42 ? h / .42 : 1, f = h < .42 ? 0 : clamp((h - .42) / .3), y = clamp((h - .72) / .2) * o; r += (HOT[0] - r) * p; s += (HOT[1] - s) * p; b += (HOT[2] - b) * p; r += (LAMP[0] - r) * f; s += (LAMP[1] - s) * f; b += (LAMP[2] - b) * f; r += (HI[0] - r) * y; s += (HI[1] - s) * y; b += (HI[2] - b) * y; }
      d[n] = r; d[n + 1] = s; d[n + 2] = b; d[n + 3] = 255;
    }
    x.putImageData(im, 0, 0); return k;
  }
  // 第 8 镜炉口里压在炭上面的东西，从那一格里分出来：深色的铁丝网按颜色挑；年糕先找浅色的几块，再把每块的外轮廓整个剪下来（暗的侧面也在里头）
  const lid = () => store.lid || (store.lid = (() => {
    const Y0 = 1380, h = 330, c = canvas(), x = c.getContext('2d'), im = cave().getContext('2d').getImageData(0, Y0, W, h), d = im.data, A = new Uint8Array(W * h), far = (i, j) => Math.hypot((i - PIT[0]) / 424, (j + Y0 - PIT[1]) / 122);
    for (let j = 0; j < h; j++) for (let i = 0; i < W; i++) { const n = (j * W + i) * 4, q = far(i, j), l = d[n] * .3 + d[n + 1] * .6 + d[n + 2] * .1; A[j * W + i] = l > 165 && d[n] - d[n + 2] < 135 && q < 1.2 ? 1 : 0; d[n + 3] = q < 1 ? 255 * (q > .94 ? sst(110, 80, l) : sst(82, 58, l)) : 0; }
    x.putImageData(im, 0, Y0);
    for (let k = 0; k < A.length; k++) { if (A[k] !== 1) continue; const st = [k], pt = []; A[k] = 2; while (st.length) { const v = st.pop(), i = v % W; pt.push([i, v / W | 0]); for (const w of [i ? v - 1 : -1, i < W - 1 ? v + 1 : -1, v - W, v + W]) if (w >= 0 && w < A.length && A[w] === 1) { A[w] = 2; st.push(w); } }
      if (pt.length < 1500) continue; pt.sort((a, b) => a[0] - b[0] || a[1] - b[1]); const half = L => { const o = []; for (const p of L) { while (o.length > 1 && (o[o.length - 1][0] - o[o.length - 2][0]) * (p[1] - o[o.length - 2][1]) - (o[o.length - 1][1] - o[o.length - 2][1]) * (p[0] - o[o.length - 2][0]) <= 0) o.pop(); o.push(p); } return o.slice(0, -1); };
      x.save(); x.beginPath(); for (const p of [...half(pt), ...half(pt.reverse())]) x.lineTo(p[0], p[1] + Y0); x.closePath(); x.clip(); x.drawImage(cave(), 0, 0); x.restore(); }
    return c; })());

  // ---- 镜头 ----
  const F7 = [292, 1455], mat = (to, from, sx, sy) => [sx, 0, 0, sy, to[0] - sx * from[0], to[1] - sy * from[1]], on = (m, p) => [m[0] * p[0] + m[4], m[3] * p[1] + m[5]];
  const zoom7 = s => Math.exp(2.0 * Math.pow(clamp(s / .56), 2)), in7 = s => { const k = sst(0, .4, s), z = zoom7(s); return mat([Math.min(lerp(F7[0], 540, k), F7[0] * z), Math.max(lerp(F7[1], 990, k), H - (H - F7[1]) * z)], F7, z, z); };
  const back = s => smoother(clamp((s - .4) / (LEN - .4))), zoom8 = s => Math.exp(.72 * (1 - back(s))), in8 = s => { const b = back(s), z = zoom8(s); return mat([lerp(540, PIT[0], b), Math.max(lerp(990, PIT[1], b), H - (H - PIT[1]) * z)], PIT, z, z); };
  function shape(s) {                                                                           // 红面的边：弯线的两边 → 俯看的炉口 → 放平的炉口
    const m = in7(s), n = in8(s), e = smoother(clamp((s - .2) / .4)), tall = lerp(3.7, 1, smoother(clamp((s - .42) / .42))), a = band(), o = on(n, PIT), p = new Path2D(), z = n[0]; for (let i = 0; i < N * 2; i++) { const u = on(m, a[i]), v = [o[0] + pit[i][0] * PIT[2] * z, o[1] + pit[i][1] * PIT[3] * z * tall]; p.lineTo(lerp(u[0], v[0], e), lerp(u[1], v[1], e)); } p.closePath(); return {p, o, z, tall};
  }
  function draw(s) {
    const d = dur(); if (s <= 0) return SCN[K].draw(d, d, CUT[K] + d); if (s >= LEN) return SCN[K + 1].draw(0, dur8(), CUT[K + 1]);
    const NIGHT = mx(C3(PAL.eve2), C3(PAL.night), .4), sh = shape(s), {o, z, tall} = sh;
    if (s < SWAP) {
      let t; if (s < HOLD) { t = store.tmp || (store.tmp = canvas()); const old = g; g = t.getContext('2d'); g.save(); try { SCN[K].draw(d + s, d, CUT[K] + d); } finally { g.restore(); g = old; } } else t = last();
      g.save(); g.setTransform(...in7(s)); g.drawImage(t, 0, 0); g.restore(); fR(0, 0, W, H, rgba(NIGHT, sst(.08, SWAP, s)));
    } else {
      if (s > SWAP + .08) { g.save(); g.setTransform(...in8(s)); g.drawImage(cave(), 0, 0); g.restore(); } const q = clamp((s - SWAP - .08) / (LEN - .1 - SWAP - .08)), G = g.createRadialGradient(o[0], o[1], 200 * z, o[0], o[1], 1750);      // 火光从炉口往外照开
      for (let i = 0; i <= 6; i++) G.addColorStop(i / 6, rgba(NIGHT, (1 - sst(i / 6 * .55, i / 6 * .55 + .45, q)))); g.fillStyle = G; g.fillRect(0, 0, W, H);
    }
    const glow = sst(.2, .5, s) * (1 - sst(.7, LEN - .04, s)); if (glow > .01) { g.save(); g.globalCompositeOperation = 'lighter'; glowAt(C3(PAL.ember), .4 * glow, o[0], o[1], 640 * z, 260 * z * Math.sqrt(tall), 1.4); g.restore(); }
    const show = sst(.05, .2, s) * (1 - sst(.84, LEN - .03, s)); if (show > .003) {
      const k = fire(sst(.24, .62, s), sst(.36, .66, s)), P = g.createPattern(k, 'repeat'), b = smoother(clamp((s - .3) / .36)), sx = Math.exp(lerp(Math.log(.3 * zoom7(s)), Math.log(.9 * z), b)), sy = sx * lerp(1, .3 * tall / 1.2, b), m = in7(s), c = on(m, F7), x = lerp(c[0], o[0], b), y = lerp(c[1], o[1], b);
      P.setTransform(new DOMMatrix([sx, 0, 0, sy, x - sx * T / 2, y - sy * T / 2])); g.save(); g.globalAlpha = show; g.fillStyle = P; g.fill(sh.p); g.restore();
    }
    const drop = clamp((s - .6) / .22); if (drop > 0 && s < LEN - .02) { const r = 1 - (1 - (1 - drop) ** 3), n = in8(s); g.save(); g.globalAlpha = sst(0, .12, drop); g.setTransform(n[0] * (1 + .25 * r), 0, 0, n[3] * (1 + .25 * r), n[4] - n[0] * PIT[0] * .25 * r, n[5] - n[3] * PIT[1] * .25 * r - 900 * r); g.drawImage(lid(), 0, 0); g.restore(); }      // 网和年糕压上来
  }
  link(K, {len: LEN, cam: s => { const a = SCN[K].cam(dur(), dur()), b = SCN[K + 1].cam(0, dur8()), k = smoother(s / LEN); return a.map((v, i) => lerp(v, b[i], k)); }, draw,
    moments: () => [['l6_push', '镜头往那条朱红里推', 0, .5], ['l6_crack', '红面裂成炭，缝里透出亮橙', .3, .66], ['l6_grate', '网和年糕压上来', .6, .82], ['l6_land', '火光照亮两个人，落稳', .7, LEN]]});
})();
