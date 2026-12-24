// 第 3 镜：酒店里的天然黑汤。静帧：u = 2.6 秒
// 唯一的事：舒出一口气，整个人松下来
// 节拍：0.15 到 1.2 秒吸气，肩抬起来，手还微微提着；1.4 秒吐气，肩沉、头往沿上靠、热气从嘴边散开；2.0 秒指尖碰到水（关键姿势），圈从那里推开；2.9 秒起嘴角弯上去，剩下的只有水
// 接近正上方往下看：人仰靠着池沿，后脑枕在木头上，一只小臂横搭在沿上，身子往右下斜进黑水里，水看不透；手垂到水面，中指尖碰着水，水圈从那里推开。
// 池沿、窗、桶是距离场，逐像素追光线烘焙一次。人是手画的：头用 heroine.js，身子只有亮、暗两档，不起颗粒；每一块存成小画布。
// 水：每个像素先算好「水面要歪多少，才会把灯（或窗）照进眼睛」，水圈歪到那个角度的地方就亮。
// 热气：水面上一团团生出来、往上飘、散掉，边缘散成颗粒；绕开人，也绕开放字的地方。嘴里吐出的那口单独画，在人前面
(() => {
  const {add, sub, mul, dot, norm} = v3;
  // 世界：木沿的里边是 z = 0，水面 y = 0，水往 z 负方向伸；x 向右
  const VIEW = {eye: [0, 2.6, -.44], at: [0, 0, -.355], fov: 36, roll: -7};
  const XL = -.405, RIM = .1, RW = .25, WALL = .31;
  const LAMP = [-1.05, .95, -.1], WIN = [.6, .8, WALL], BKT = [.375, RIM, .165, .08, .1];

  // ---- 小工具 ----
  const NT = (() => { const a = new Float32Array(65536); let s = 9173; for (let i = 0; i < 65536; i++) { s = (s + 0x6D2B79F5) | 0; let q = Math.imul(s ^ (s >>> 15), 1 | s); q = (q + Math.imul(q ^ (q >>> 7), 61 | q)) ^ q; a[i] = ((q ^ (q >>> 14)) >>> 0) / 2147483648 - 1; } return a; })();
  function ns(x, y) { const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const a = (j & 255) << 8, b = (j + 1 & 255) << 8, p = i & 255, q = i + 1 & 255, m = NT[a | p], n = NT[b | p], c = m + (NT[a | q] - m) * u; return c + (n + (NT[b | q] - n) * u - c) * v; }
  const fbm = (x, y, o = 3) => { let s = 0, a = .5; for (let i = 0; i < o; i++) { s += a * ns(x, y); const t = x * 1.6 - y * 1.2 + 7.3; y = x * 1.2 + y * 1.6 + 3.1; x = t; a *= .5; } return s; };
  const ss = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
  const mx = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], C = c => hex(c).slice(0, 3), css = (c, a = 1) => `rgba(${c.map(Math.round).join()},${a})`;
  const K = {}; for (const k in PAL) K[k] = C(PAL[k]); K.black = K.water;
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const step = (l, cols, gr) => { const n = cols.length - 1, x = clamp(l) * n, i = Math.min(n - 1, Math.floor(x)), f = ss(.3, .7, x - i + gr * .3); return mx(cols[i], cols[i + 1], f); };
  const grn = (i, j) => NT[(j * 379 + i * 7 + (i * j & 1023)) & 65535];

  const hy = (a, b, c = 0) => Math.sqrt(a * a + b * b + c * c);               // 比 Math.hypot 快很多

  // ---- 形体 ----
  const rbox = (x, y, z, a, b, c, r) => { const X = Math.abs(x) - a + r, Y = Math.abs(y) - b + r, Z = Math.abs(z) - c + r; return hy(Math.max(X, 0), Math.max(Y, 0), Math.max(Z, 0)) + Math.min(0, Math.max(X, Y, Z)) - r; };
  const bucket = (x, y, z) => { const r = hy(x - BKT[0], z - BKT[2]), h = y - BKT[1], R = BKT[3] - .01 + .1 * h; if (r > R + .08) return r - R - .03; return Math.min(Math.max(Math.abs(r - R) - .008, Math.abs(h - BKT[4] / 2) - BKT[4] / 2), hy(r - R - .01, (h - .078) * .7) - .007, Math.max(r - R, Math.abs(h - .036) - .036)); };
  const rims = (x, y, z) => Math.min(rbox(x - XL + .1, y + .05, z + 1.5, .1, RIM + .05, 1.5, .018), rbox(x, y + .05, z - RW / 2, 2, RIM + .05, RW / 2, .018));
  // mat：0 木沿 1 桶 2 皮肤 3 头发 4 毛巾 5 地
  let mat = 0;
  function woods(x, y, z) { let m = rims(x, y, z), b = bucket(x, y, z); mat = 0; if (b < m) { m = b; mat = 1; } if (z > RW - .02 && y - .03 < m) { m = y - .03; mat = 5; } return m; }


  const T5 = {
    wood: [mx(K.black, K.skinSh, .07), mx(K.black, K.skinSh, .26), mx(K.clothSh, K.skinSh, .5), mx(K.skinSh, K.amber, .42), mx(K.amber, K.paper, .3)],
    stone: [K.black, mx(K.black, K.skinSh, .1), mx(K.water2, K.skinSh, .2), mx(K.clothSh, K.skinSh, .34), mx(K.bark, K.amber, .4)],
    skin: [mx(K.skinSh, K.clothSh, .5), mx(mx(K.skin, K.skinSh, .8), K.clothSh, .1), mx(K.skin, K.amber, .14), mx(K.skin, K.paper, .42)],
    hair: [mx(K.clothSh, K.skinSh, .03), mx(K.clothSh, K.skinSh, .24), mx(K.clothSh, K.skinSh, .36)],
    towel: [mx(K.sh3, K.skinSh, .4), mx(K.sh1, K.skin, .35), mx(K.paper, K.skin, .14)],
    dusk: [mx(K.night, K.eve2, .35), mx(K.night, K.eve2, .85), mx(K.eve2, K.eve, .3), mx(K.eve2, K.eve, .62), mx(K.eve, K.sh3, .2)],
    snow: [K.eve2, K.eve, K.sh3, K.sh2, K.half],
  };
  // 收成几档：每一档是平的，交界处散成颗粒
  const flat = (v, cuts, cols, gr, w = .075) => { let i = 0; while (i < cuts.length && v > cuts[i] + gr * w) i++; return cols[i]; };
  const lightAt = (X, Y, Z, N, f, n) => { const L = sub(LAMP, [X, Y, Z]), r = v3.len(L), l = mul(L, 1 / r), nl = dot(N, l); let sh = nl > 0 ? 1 : 0, ao = 0; if (sh) for (let k = 0, s = .012; k < n && s < .42; k++) { const m = f(X + l[0] * s, Y + l[1] * s, Z + l[2] * s); sh = Math.min(sh, m * 9 / s); if (sh < .03) break; s += Math.max(.016, m); } for (let k = 1; k < 3; k++) ao += Math.max(0, k * .026 - f(X + N[0] * k * .026, Y + N[1] * k * .026, Z + N[2] * k * .026)); return {l, nl, sh: clamp(sh), ao: clamp(1 - ao * 11), fall: 1.25 / (.35 + r * r)}; };
  let room = null;
  // 不同东西交界的地方和周围匀一匀，去掉锯齿
  function soften(A, ID, w, h) { const S = A.slice(); for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) { const p = j * w + i, v = ID[p]; if (ID[p - 1] === v && ID[p + 1] === v && ID[p - w] === v && ID[p + w] === v) continue; let R = 0, G = 0, B = 0, a = 0; for (let b = -1; b < 2; b++) for (let c = -1; c < 2; c++) { const q = (p + b * w + c) * 4, al = S[q + 3] / 255 * (b ? 1 : 2) * (c ? 1 : 2); R += S[q] * al; G += S[q + 1] * al; B += S[q + 2] * al; a += al; } if (a) { const n = p * 4; A[n] = R / a; A[n + 1] = G / a; A[n + 2] = B / a; A[n + 3] = 255 * a / 16; } } }
  function bakeWood() {
    const q = .7, w = W * q, h = H * q, c = canvas(w, h), x2d = c.getContext('2d'), im = x2d.createImageData(w, h), D = im.data, ID = new Uint8Array(w * h), e = V3.eye;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const d = ray3((i + .5) / q, (j + .5) / q), n = (j * w + i) * 4, gr = grn(i, j), tw = d[2] > 0 ? (WALL - e[2]) / d[2] : 99, tq = (e[1] - RIM) / -d[1], ax = e[0] + d[0] * tq, az = e[2] + d[2] * tq; let t = (e[1] - .215) / -d[1], X, Y, Z, hit = 0, col;
      if (ax > XL + .03 && az < -.04) continue;
      if (hy(ax - BKT[0], az - BKT[2]) > .17) t = tq - .02;
      for (let k = 0; k < 50; k++) { X = e[0] + d[0] * t; Y = e[1] + d[1] * t; Z = e[2] + d[2] * t; if (t > tw || Y < -.002) break; const m = woods(X, Y, Z); if (m < .0009) { hit = 1; break; } t += Math.max(m, .0009); }
      if (t >= tw - .002) {
        const wx = e[0] + d[0] * tw, wy = e[1] + d[1] * tw, fr = wy < .1 || Math.abs(((wx + .3) % .5 + .5) % .5 - .25) > .234; ID[j * w + i] = fr ? 8 : 9;
        if (fr) col = step(.3 + .2 * ss(.05, .1, wy) + .1 * ns(wx * 3, wy * 60) - .12 * wx, T5.wood, gr);
        else {                                                                    // 从池子上头往下看：窗台外一溜积雪，斜着往下，越远越暗；看不到天
          const q = (.35 + e[1]) / -d[1], gx = e[0] + d[0] * q, gz = e[2] + d[2] * q, far = gz - WALL, lip = .055 + .03 * fbm(wx * 4, 2) + .012 * ns(wx * 13, 5), k = wy - .1 - lip;
          col = k < 0 ? step(.8 + k * 5 + .1 * fbm(wx * 9, wy * 9), T5.snow, gr) : step(.62 - 1.5 * ss(0, .55, far) * .45 + .95 * fbm(gx * 1.5 + gz * 1.2, gz * 5 - gx * 2.6 + 3) - .22 * ss(.05, 0, k), T5.dusk, gr);
        }
      } else if (hit) {
        woods(X, Y, Z); const id = mat, E = .0022; ID[j * w + i] = id + 2; const N = id === 0 && Y > RIM - .0015 && Z > .02 ? [0, 1, 0] : norm([woods(X + E, Y, Z) - woods(X - E, Y, Z), woods(X, Y + E, Z) - woods(X, Y - E, Z), woods(X, Y, Z + E) - woods(X, Y, Z - E)]), {l, nl, sh, ao, fall} = lightAt(X, Y, Z, N, woods, 6); let I = (.1 + .9 * sh * Math.max(0, nl) * fall) * (.35 + .65 * ao);
        if (id === 1) {
          const a = Math.atan2(Z - BKT[2], X - BKT[0]), rr = hy(X - BKT[0], Z - BKT[2]), hh = Y - BKT[1];
          if (rr < BKT[3] - .012 && hh < .075 && N[1] > .9) col = mx(K.black, K.amber, .1 + .2 * ss(.04, .075, rr) + .3 * ss(.012, 0, Math.abs(rr - .042 - .006 * Math.sin(a * 3))) * ss(-.4, 1, Math.cos(a - 2.9)));
          else { const st = a / TAU * 15, ed = Math.abs(fract(st) - .5) * 2; I *= .88 + .2 * rnd(Math.floor(st), 4); if (ed > .93) I *= .55; I += .07 * ns(st * 9, hh * 14); col = Math.abs(hh - .078) < .01 && rr > BKT[3] - .002 ? step(I * .8, [K.black, K.clothSh, K.bark, K.skinSh, K.amber], gr) : step(I * 1.4, T5.wood, gr); }
        } else if (id === 0) {                                                 // 木沿：顺着长的木纹，几块板，湿的地方深而亮
          const back = Z > -.004, U = back ? X : Z, Q = back ? Z : XL - X, pl = Math.floor(Q / .125), wv = Q + .012 * fbm(U * 1.3, Q * 4 + pl * 9), wet = ss(-.05, .25, fbm(U * 3.2, Q * 9 + 4) + .3 * ss(.06, 0, Q) + .25 * ss(.24, .12, hy(X + .135, Z - .09)));
          I = .07 + I * 1.18 * (.94 + .1 * rnd(pl, back ? 3 : 5)) + .06 * ns(U * 1.6 + pl * 13, wv * 170) + .03 * ns(U * 5 + pl * 3, wv * 420); if (Math.abs(Q - pl * .125) < .0018 && pl > 0 && N[1] > .8) I *= .45; I *= 1 - .28 * wet; col = step(I, T5.wood, gr); if (Y < RIM - .03) col = mx(col, K.water, .7 * ss(RIM - .02, 0, Y));
        } else col = step(I * .7 + .06 * fbm(X * 16, Z * 16), T5.stone, gr);
      } else continue;
      D[n] = col[0]; D[n + 1] = col[1]; D[n + 2] = col[2]; D[n + 3] = 255;
    }
    soften(D, ID, w, h); x2d.putImageData(im, 0, 0); return c;
  }
  const bakeRoom = () => room || (room = (() => { const c = canvas(W, H), x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(bakeWood(), 0, 0, W, H); x.globalCompositeOperation = 'source-atop'; put(shade(), x); return c; })());

  // ---- 这口气 ---- 全部是 u 的函数
  const T_IN = .15, T_OUT = 1.4, T0 = 2.0, T_SINK = 1.58, T_SMILE = 2.9;
  const settle = (x, a, w) => x <= 0 ? 0 : 1 - Math.exp(-a * x) * (Math.cos(w * x) + a / w * Math.sin(w * x));       // 从静止出发，到 1，过头一点再回来
  const inhale = u => ss(T_IN, 1.22, u), exhale = u => settle(u - T_OUT, 3.4, 3.6);
  const lift = u => 12 + 46 * inhale(u) - 82 * exhale(u);                     // 肩比定稿那张高多少像素。最后比它还低 24：真的没进水里
  // 头比肩晚。吸气往后仰，吐气顺着木沿往手臂那边滑、沉下去。y 抬高多少，x 往右多少，back 仰几成，lean 滑过去几成
  const nod = u => { const i = inhale(u - .08), e = exhale(u - .1); return {y: 5 + 25 * i - 52 * e, x: 16 * e - 4 * i, back: i * (1 - e), lean: e}; };
  // 手指松到几成：1 是静帧的样子，刚好碰着水。late 每根指头不一样
  const slack = (u, late = 0) => { const x = u - late, k = clamp((x - T0 + .48) / .48), d = Math.max(0, x - T0); return x < T0 ? -.16 * ss(.3, 1.2, x) * (1 - k) + k * k : 1 + .2 * Math.sin(d * 8) * Math.exp(-d * 4.5); };

  // ---- 黑水和水面上的热气 ----
  const WS = .5, WW = W * WS, WH = H * WS, ND = 2048, DMAX = 2, MS = 12, MW = W / MS + 2, MH = H / MS + 2, TEXT = [195, 1300, 850, 325]; let wat = null;
  // 水圈从哪里出来：指尖一点，肩头一组弱的绕着脖子，都从画面上的位置倒推到水面
  const onWater = (x, y) => { const d = ray3(x, y), t = -V3.eye[1] / d[1]; return [V3.eye[0] + d[0] * t, V3.eye[2] + d[2] * t]; }; let SL, SR, TIP; const place = () => { SL = onWater(300, 738); SR = onWater(610, 690); TIP = onWater(990, 668); };
  const AX = () => { const a = SR[0] - SL[0], b = SR[1] - SL[1], l = hy(a, b); return [a / l, b / l]; }, body = (x, z) => { const [a, b] = AX(), p = x - (SL[0] + SR[0]) / 2, q = z - (SL[1] + SR[1]) / 2, m = p * a + q * b, n = q * a - p * b; return hy(m * .62, n) - .085; };   // 离身子多远：横着长的椭圆
  const tipD = (x, z) => hy(x - TIP[0], z - TIP[1]);
  function bakeWater() {
    if (wat) return wat; const wood = (() => { const c = canvas(WW, WH), x = c.getContext('2d'); x.drawImage(bakeRoom(), 0, 0, WW, WH); return x.getImageData(0, 0, WW, WH).data; })(), hid = (i, j) => wood[(j * WW + i) * 4 + 3] === 255;
    // 木沿盖住的地方不用算
    const N = WW * WH, idx = []; for (let j = 0; j < WH; j++) for (let i = 0; i < WW; i++) { const d = ray3((i + .5) / WS, (j + .5) / WS), t = -V3.eye[1] / d[1], x = V3.eye[0] + d[0] * t, z = V3.eye[2] + d[2] * t; if (x > XL - .06 && z < .03 && !(i > 1 && j > 1 && i < WW - 2 && j < WH - 2 && hid(i, j) && hid(i - 2, j) && hid(i + 2, j) && hid(i, j - 2) && hid(i, j + 2))) idx.push(j * WW + i, x, z); }
    const M = idx.length / 3, y0 = (idx[0] / WW) | 0, F = () => new Float32Array(M), o = {M, y0, at: new Int32Array(M), br: F(), bg: F(), bb: F(), sr: F(), qx: F(), qz: F(), cx: F(), cz: F(), nx: F(), nz: F(), kx: F(), kz: F(), d1: new Uint16Array(M), d2: new Uint16Array(M), m1: F(), m2: F(), mb: F(), fw: F(), fc: F(), mi: new Uint16Array(M), mg: F(), mk: F(), gl: F(), gw: F(), gp: new Uint8Array(M), gq: new Uint8Array(M), ga: F(), o1: F(), o2: F(), see: new Uint8Array(M), c: canvas(WW, WH)}, e = V3.eye;
    for (let k = 0; k < M; k++) {
      const n = idx[k * 3], x = idx[k * 3 + 1], z = idx[k * 3 + 2], i = n % WW, j = (n / WW) | 0, p = [x, 0, z], E = norm(sub(e, p)); o.at[k] = n;
      const need = L => { const v = sub(L, p), r = v3.len(v), a = add(E, mul(v, 1 / r)); return [-a[0] / a[1], -a[2] / a[1], r]; }, a = need(LAMP), b = need(WIN), lampy = 1 / (.5 + .8 * a[2] * a[2]), gr = grn(i, j);
      o.qx[k] = a[0]; o.qz[k] = a[1]; o.cx[k] = b[0]; o.cz[k] = b[1]; o.fw[k] = 1 / (.55 + .5 * a[2] * a[2]); o.fc[k] = 1 / (.6 + .4 * b[2] * b[2]);
      const wob = .006 * fbm(x * 3, z * 3), D1 = body(x, z), D2 = tipD(x, z), sx0 = i / WS, sy0 = j / WS, G = (f, D) => { const u = (f(x + .006, z) - D) / .006, v = (f(x, z + .006) - D) / .006, r = hy(u, v) || 1; return [u / r, v / r]; }, g1 = G(body, D1), g2 = G(tipD, D2);
      [o.nx[k], o.nz[k]] = g1; [o.kx[k], o.kz[k]] = g2; o.d1[k] = clamp((D1 + wob) / DMAX) * (ND - 1); o.d2[k] = clamp((D2 + wob) / DMAX) * (ND - 1); o.m1[k] = fbm(x * 2.1, z * 3.3); o.m2[k] = fbm(x * 2.1 + 40, z * 3.3 + 9); o.mb[k] = clamp(.95 + 1.5 * ns(x * 8, z * 8) + .5 * ns(x * 21, z * 21), .1, 1.5);
      // 贴着池壁的浅处透出茶色，越深越快黑下去
      const ed = -Math.log(Math.exp(-30 * (x - XL)) + Math.exp(30 * z)) / 30 + .05 * fbm(x * 5, z * 5), dep = .03 + 1.7 * Math.max(0, ed) + .12 * fbm(x * 7 + 3, z * 7); let s = clamp(Math.exp(-dep * 9) * lampy * (1 + .25 * ns(x * 30, z * 30)) + .05 * (1 + fbm(x * 1.5, z * 1.5)) * lampy + gr * .012);
      const tea = mx(K.water, mx(K.skinSh, K.amber, .4), .4); let col = s < .3 ? mx(mx(K.water, K.water2, .3), tea, ss(0, .3, s)) : mx(tea, K.amber, ss(.3, 1, s) * .8);
      // 灯在水面上的倒影：一道道横着的亮。靠灯的左边是琥珀色，往右淡成灰
      { const v = sy0 - sx0 * -.06, a = fbm(sx0 * .0032 + 3, v * .021, 3), b = ns(sx0 * .008 + 9, v * .06), c = 1 - ss(260, 820, sx0 + 60 * ns(sx0 * .01, v * .03)); o.gl[k] = a + .3 * b + .1 + .07 * gr + .05 * c; o.gw[k] = ss(760, 1300, sy0) * ss(.02, .2, D1) * (.34 + .16 * c); o.ga[k] = .4 + .5 * c; o.gp[k] = (ns(sx0 * .002, v * .011) + 4) * 256; o.gq[k] = (1.43 * ns(sx0 * .004 + 5, v * .024) + 4) * 256; }
      o.see[k] = (hy(a[0], a[1]) < .47 ? 1 : 0) | (hy(b[0], b[1]) < .47 ? 2 : 0);       // 灯、窗的倒影够不够得着这里
      o.br[k] = col[0]; o.bg[k] = col[1]; o.bb[k] = col[2];
      // 身子挡住水圈：从指尖一路过来，碰着身子就断，绕不到后面去；脖子和手臂围住的那一小块水里两组圈都没有
      { let m = 9; for (let i = 1; i <= 24; i++) m = Math.min(m, body(lerp(TIP[0], x, i / 24), lerp(TIP[1], z, i / 24))); const nook = ss(400, 440, sx0) * ss(690, 650, sy0) * ss(20, -20, sx0 - (770 - .6 * (sy0 - 390))); o.o1[k] = 1 - nook; o.o2[k] = ss(.01, .1, m) * (1 - nook); }
      // 雾的格子：每个像素去旁边随机一点的地方取，边缘就散成颗粒
      const sx = i / WS, sy = j / WS, jx = sx + 20 * NT[(n * 13 + 5) & 65535], jy = sy + 12 * NT[(n * 29 + 11) & 65535]; o.mi[k] = clamp(Math.round(jy / MS), 0, MH - 1) * MW + clamp(Math.round(jx / MS), 0, MW - 1); o.mg[k] = .1 * gr;
      const [tx, ty, tw, th] = TEXT, out = hy(Math.max(0, tx - sx, sx - tx - tw), Math.max(0, ty - sy, sy - ty - th)); o.mk[k] = ss(.03, .16, Math.min(D1, D2 + .03)) * ss(10, 400, out * (1 + 1.1 * fbm(x * 3 + 7, z * 4))) * ss(.0, .16, x - XL) * ss(.0, .1, -z);
    }
    const B = o.B = new Float32Array(M * 8); for (let k = 0; k < M; k++) B.set([o.br[k], o.bg[k], o.bb[k], o.gl[k], o.gw[k], o.ga[k], o.mk[k], o.mg[k]], k * 8);      // 每个点都要读的排在一起，读得快
    o.im = o.c.getContext('2d').createImageData(WW, WH); return wat = o;
  }
  const G1 = new Float32Array(256), G2 = new Float32Array(256), T1 = new Float32Array(ND), T2 = new Float32Array(ND), EXPT = Float32Array.from({length: 1025}, (_, i) => i < 1024 ? Math.exp(-i / 128) : 0), MIST = new Float32Array(MW * MH); let mm = null;
  function mist(u) {
    if (!mm) { mm = {x: new Float32Array(MW * MH), z: new Float32Array(MW * MH)}; for (let j = 0; j < MH; j++) for (let i = 0; i < MW; i++) { const n = j * MW + i, d = ray3(i * MS, j * MS), t = -V3.eye[1] / d[1], x = V3.eye[0] + d[0] * t, z = V3.eye[2] + d[2] * t, D = Math.max(.0, Math.min(body(x, z), tipD(x, z))), e = .01, D0 = body(x, z), gx = (body(x + e, z) - D0) / e, gz = (body(x, z + e) - D0) / e, p = .1 * Math.exp(-D / .16); mm.x[n] = x - gx * p; mm.z[n] = z - gz * p; } }
    for (let j = 0; j < MH; j += 2) for (let i = 0; i < MW; i += 2) { const n = j * MW + i, x = mm.x[n] - u * .035, z = mm.z[n], w = .16 * fbm(x * 2.2 + 3, z * 2.2 + u * .06, 2), a = fbm(x * 1.25 + w * 2 + 20.4, (z + w * .6) * 5.2 + 1.7, 3), b = fbm(x * 3.4 + w * 6 + 5, (z + w * .6) * 15 - u * .1, 2); MIST[n] = ss(-.02, .5, a + .3 * b) * (.75 + .6 * b) * .5; }
    for (let j = 0; j < MH; j += 2) for (let i = 1; i < MW; i += 2) { const n = j * MW + i; MIST[n] = i + 1 < MW ? (MIST[n - 1] + MIST[n + 1]) / 2 : MIST[n - 1]; }      // 隔一格算一个，中间的取平均
    for (let j = 1; j < MH; j += 2) for (let i = 0; i < MW; i++) { const n = j * MW + i; MIST[n] = j + 1 < MH ? (MIST[n - MW] + MIST[n + MW]) / 2 : MIST[n - MW]; }
    // 一团团的：各在水面上一处生出来，往上飘，越飘越大越淡，散完了再在别处生一团
    for (let i = 0; i < 18; i++) { const life = 2.6 + 1.6 * rnd(i, 31), q = u / life + rnd(i, 32), n = Math.floor(q), a = q - n, s = i + n * 40, t = a * life; puff(MIST, MW, MH, MS, 0, 0, 130 + 900 * rnd(s, 33) + 26 * Math.sin(t * 1.1 + s), 880 + 1080 * Math.pow(rnd(s, 34), 1.25) - 62 * t - 9 * t * t, (120 + 100 * rnd(s, 35)) * (.6 + .75 * a), (44 + 34 * rnd(s, 36)) * (.55 + 1.1 * a), ss(0, .35, a) * ss(1, .45, a) * .62, s, t); }
  }
  // 往格子里加一团：中间浓、边上被噪声啃掉。噪声跟着这一团走，自己也在翻
  function puff(F, w, h, ms, X0, Y0, x, y, rx, ry, a, seed, t) {
    const i0 = Math.max(0, Math.floor((x - rx * 1.7 - X0) / ms)), i1 = Math.min(w - 1, Math.ceil((x + rx * 1.7 - X0) / ms)), j0 = Math.max(0, Math.floor((y - ry * 1.7 - Y0) / ms)), j1 = Math.min(h - 1, Math.ceil((y + ry * 1.7 - Y0) / ms)), c = Math.cos(t * .5 + seed), s = Math.sin(t * .5 + seed);
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const p = (X0 + i * ms - x) / rx, q = (Y0 + j * ms - y) / ry, r = p * p + q * q; if (r > 2.9) continue; const e = fbm(p * c - q * s + seed * 3.7, p * s + q * c + t * .5, 2), v = ss(.1, 1.05, 1 - r * .5 + e * 1.1 - .25) * a, n = j * w + i; F[n] += v * (1 - Math.min(1, F[n])); }
  }
  function water(u) {
    const o = bakeWater(), D = new Uint32Array(o.im.data.buffer), {M, at, B, qx, qz, cx, cz, nx, nz, kx, kz, d1, d2, m1, m2, mb, fw, fc, mi, gp, gq, see, o1, o2} = o; mist(u);
    // 碰水以前几乎是平的。圈一道一道从指尖出来，每一道有自己的前沿；肩沉下去时，贴着肩的水线也推开一道。两组各算各的再相加，会互相穿过去
    T1.fill(0); T2.fill(0);
    const ring = (T, at, v, amp, dec) => { const t = u - at; if (t <= 0) return; const r = v * t / (1 + .1 * t), w = .0065 + .002 * r, A = amp * ss(0, .1, t) * Math.exp(-r / dec) * (1 - .5 * ss(.7, 1.9, t)), j0 = Math.max(0, Math.floor((r - w * 6) / DMAX * ND)), j1 = Math.min(ND - 1, Math.ceil((r + w * 6) / DMAX * ND)); for (let j = j0; j <= j1; j++) { const q = (j / ND * DMAX - r) / w; T[j] += A * (1.4 * Math.exp(-q * q) - .2 * Math.exp(-q * q / 7)); } };
    [1, .72, .5, .34].forEach((a, i) => ring(T2, T0 + i * .27, .25, .46 * a, .22)); [1, .45].forEach((a, i) => ring(T1, T_SINK + i * .36, .2, .1 * a, .22));
    const c1 = Math.cos(u * .9) * .06, c2 = Math.sin(u * .9) * .06, c3 = Math.cos(u * .7 + 2) * .06, c4 = Math.sin(u * .7 + 2) * .06, [ar, ag, ab] = mx(K.amber, K.paper, .12), [hr, hg, hb] = K.sh3, [fr, fg, fb] = mx(K.half, K.skin, .3);
    for (let i = 0; i < 256; i++) { G1[i] = .13 * Math.sin(u * 1.9 + i / 256 * TAU); G2[i] = .07 * Math.sin(u * 3.1 + i / 256 * TAU); }
    for (let k = 0, n = 0; k < M; k++, n += 8) {
      let r = B[n], q = B[n + 1], l = B[n + 2], w = 0, up = 0; const v1 = T1[d1[k]] * o1[k], v2 = T2[d2[k]] * o2[k], sn = see[k];
      if (sn || v1 || v2) {
        const bk = mb[k], s1 = v1 * (1 + 1.4 * m2[k]) * bk, s2 = v2 * (1 + 1.4 * m1[k]) * bk; up = s1 + s2;
        if (v1 || v2) { const a1 = s1 * .24 - .006, a2 = Math.min(.05, s2 * .42 - .02), tl = (a1 > 0 ? a1 : 0) + (a2 > 0 ? a2 : 0); w = tl < .05 ? tl * 14.25 : .71; }
        if (sn) {
          const sx = m1[k] * c1 + m2[k] * c2 - .25 * (s1 * nx[k] + s2 * kx[k]), sz = m2[k] * c3 + m1[k] * c4 - .25 * (s1 * nz[k] + s2 * kz[k]);
          if (sn & 1) { const x = sx - qx[k], z = sz - qz[k], a = x * x + z * z, i1 = a * 28444, i2 = a * 3765; if (i2 < 1024) w += ((i1 < 1024 ? EXPT[i1 | 0] * .7 : 0) + EXPT[i2 | 0] * .15) * fw[k]; }
          if (w > .9) w = .9; r += (ar - r) * w; q += (ag - q) * w; l += (ab - l) * w; w = 0;
          if (sn & 2) { const x = sx - cx[k], z = sz - cz[k], i3 = (x * x + z * z) * 4267; if (i3 < 1024) { const c = EXPT[i3 | 0] * .26 * fc[k]; r += hr * c; q += hg * c; l += hb * c; } }
        } else if (w > 0) { r += (ar - r) * w; q += (ag - q) * w; l += (ab - l) * w; }
      }
      const g0 = B[n + 4]; if (g0 > .015) { let w2 = B[n + 3] + G1[gp[k]] + G2[gq[k]] + up * 1.5; if (w2 > 0) { w2 = (w2 > .8 ? .8 : w2) * g0; const e = B[n + 5], h = 1 - e; r += (hr * h + ar * e - r) * w2; q += (hg * h + ag * e - q) * w2; l += (hb * h + ab * e - l) * w2; } }
      let f = MIST[mi[k]] * B[n + 6]; if (f > .03) { f += -.01 + B[n + 7] * (f < .2 ? f * 5 : 1); if (f > 0) { f = f > 1 ? .52 : f * .52; r += (fr - r) * f; q += (fg - q) * f; l += (fb - l) * f; } }
      D[at[k]] = 0xff000000 | (l > 255 ? 255 : l) << 16 | (q > 255 ? 255 : q) << 8 | (r > 255 ? 255 : r);
    }
    o.c.getContext('2d').putImageData(o.im, 0, 0, 0, o.y0, WW, WH - o.y0); g.drawImage(o.c, 0, o.y0, WW, WH - o.y0, 0, o.y0 / WS, W, H - o.y0 / WS);
  }

  // ---- 人 ---- 照静帧的位置一笔一笔画好存起来（画面像素）。灯在左上：朝左上的面亮，往右下两档落进茶黑
  const keep = {}, once = (k, f) => keep[k] || (keep[k] = f()), mc = (a, b, k) => css(mx(typeof a === 'string' ? K[a] : a, typeof b === 'string' ? K[b] : b, k)), M = (a, b, k) => mx(typeof a === 'string' ? K[a] : a, typeof b === 'string' ? K[b] : b, k);
  const LQ = HEROINE.light('lamp'), LP = {...LQ, skin: [M(LQ.skin[0], 'amber', .1), M(M(LQ.skin[1], 'skinSh', .42), 'amber', .12)]}, S = [LP.skin[0], LP.skin[0], LP.skin[1], LP.skin[1], M('skinSh', 'water', .8)].map(c => css(c));
  const loop = (p, shut = true) => { const q = new Path2D(), n = p.length, P = i => shut ? p[(i + n) % n] : p[clamp(i, 0, n - 1)]; q.moveTo(p[0][0], p[0][1]); for (let i = 0; i < (shut ? n : n - 1); i++) { const a = P(i - 1), b = P(i), c = P(i + 1), d = P(i + 2); q.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]); } if (shut) q.closePath(); return q; };
  const tone = (p, c) => { g.fillStyle = c; g.fill(loop(p)); };      // 一大块暗面，边是干净的
  const form = (p, c, fn) => { const q = loop(p); g.save(); g.fillStyle = c; g.fill(q); g.clip(q); fn && fn(); g.restore(); };
  function ink(p, c, w, a = 1) {                                                                // 一笔，两头细
    const n = 14, L = [], R = [], P = u => { const f = u * (p.length - 1), i = Math.min(p.length - 2, f | 0), t = f - i, A = p[Math.max(0, i - 1)], B = p[i], C = p[i + 1], D = p[Math.min(p.length - 1, i + 2)]; return [0, 1].map(k => .5 * (2 * B[k] + (C[k] - A[k]) * t + (2 * A[k] - 5 * B[k] + 4 * C[k] - D[k]) * t * t + (3 * B[k] - A[k] - 3 * C[k] + D[k]) * t * t * t)); };
    for (let i = 0; i <= n; i++) { const u = i / n, q = P(u), r = P(Math.min(1, u + .02)), s = P(Math.max(0, u - .02)), l = hy(r[0] - s[0], r[1] - s[1]) || 1, h = w / 2 * (.2 + .8 * Math.sin(Math.PI * Math.min(1, u * .92 + .05))); L.push([q[0] - (r[1] - s[1]) / l * h, q[1] + (r[0] - s[0]) / l * h]); R.unshift([q[0] + (r[1] - s[1]) / l * h, q[1] - (r[0] - s[0]) / l * h]); }
    g.save(); g.globalAlpha *= a; fP([...L, ...R], c); g.restore();
  }
  const paintTo = (key, [x, y, w, h], fn) => once(key, () => { const c = canvas(w, h), old = g; g = c.getContext('2d'); g.translate(-x, -y); fn(); g = old; return {c, x, y}; }), put = (s, x = g) => x.drawImage(s.c, s.x, s.y);
  // 一根手指：几个关节点，每点多粗。左边朝灯
  function finger(p, w, dim = 0) {
    const O = [[], []], n = p.length; p.forEach((q, i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(n - 1, i + 1)], l = hy(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l; O[0].push([q[0] + nx * w[i] / 2, q[1] + ny * w[i] / 2]); O[1].push([q[0] - nx * w[i] / 2, q[1] - ny * w[i] / 2]); });
    const e = p[n - 1], f = p[n - 2], l = hy(e[0] - f[0], e[1] - f[1]), tip = [e[0] + (e[0] - f[0]) / l * w[n - 1] * .45, e[1] + (e[1] - f[1]) / l * w[n - 1] * .45], out = [...O[0], tip, ...O[1].slice().reverse()], R = O[0], half = k => [...R, ...p.map((q, i) => [lerp(R[i][0], q[0], k), lerp(R[i][1], q[1], k)]).reverse()];
    g.strokeStyle = css(M(LP.skin[1], 'skinSh', .55)); g.lineWidth = 3.5; g.stroke(loop(out)); form(out, dim ? css(M(LP.skin[0], LP.skin[1], .55)) : S[1], () => { tone(O[1].concat(p.map((q, i) => [lerp(q[0], O[1][i][0], .35), lerp(q[1], O[1][i][1], .35)]).reverse()), S[2 + dim], 5); });
  }
  const HEAD = [430, 462, .42, 1.3], inHead = fn => { g.save(); g.translate(HEAD[0], HEAD[1]); g.rotate(HEAD[2]); g.scale(-HEAD[3], HEAD[3]); fn(); g.restore(); };       // 头里的坐标照雪洞那一镜：原点两耳中间，左右翻过来，脸朝灯
  // 头：仰着，闭眼，脸朝灯；头发挽成髻，头顶搭一块叠好的毛巾。吐气时嘴轻轻张开，后来嘴角弯上去
  const HP = [412, 452, 1.36], LOW = (o, q) => { const c = Math.cos(o.roll), n = Math.sin(o.roll); return [q[0] * c - (q[1] - 60) * n, q[0] * n + (q[1] - 60) * c + 60]; };
  const mouthOpen = u => ss(1.32, 1.62, u) * ss(2.95, 2.3, u), pose = u => { const n = nod(u), k = mouthOpen(u); return {yaw: -.46, pitch: -.03 - .14 * n.back + .03 * n.lean, roll: .36 - .07 * n.back + .11 * n.lean, bun: [58, -48, -122, 64], k: .3 - .28 * k + .1 * settle(u - T_SMILE, 4, 2.5), eye: 0, mouth: k * .6, brow: 1.4 * inhale(u) * (1 - ss(1.4, 1.9, u)) + k * .5, up: 1, flush: 1.3, light: LP}; };
  // 毛巾单独存成一块：同一个头，搭着和不搭着各画一遍，不一样的地方就是它
  const towel = () => once('tw', () => { const box = [140, 60, 560, 420], o = pose(2.6), one = t => { const c = canvas(box[2], box[3]), old = g; let at; g = c.getContext('2d', {willReadFrequently: true}); g.translate(HP[0] - box[0], HP[1] - box[1]); g.scale(HP[2], HP[2]); HEROINE.head('hero', {...o, towel: t}, (L, R) => { at = LOW(o, R.pr(0, R.top + 10, 2)); }); g = old; return {c, at}; }, A = one(1), B = one(0), x = A.c.getContext('2d'), a = x.getImageData(0, 0, box[2], box[3]), b = B.c.getContext('2d').getImageData(0, 0, box[2], box[3]).data; for (let i = 0; i < b.length; i += 4) if (Math.abs(a.data[i] - b[i]) + Math.abs(a.data[i + 1] - b[i + 1]) + Math.abs(a.data[i + 2] - b[i + 2]) + Math.abs(a.data[i + 3] - b[i + 3]) < 4) a.data[i + 3] = 0; x.putImageData(a, 0, 0); return {c: A.c, box, at: A.at, roll: o.roll}; });
  function head(u) {
    const o = pose(u), m = nod(u), y = -m.y, w = towel(); let at; g.save(); g.translate(HP[0] + m.x, HP[1] + y); g.scale(HP[2], HP[2]); const r = HEROINE.head('hero', o, (L, R) => { at = LOW(o, R.pr(0, R.top + 10, 2)); });
    // 毛巾晚一点：头先动，它还留在 0.16 秒前的地方，过头一点再回来
    const p = pose(u - .16), late = (nod(u).y - nod(u - .16).y) * .45, turn = o.roll - w.roll + (p.roll - o.roll) * 1.6;
    g.translate(at[0], at[1] + Math.min(1.5, late)); g.rotate(turn); g.scale(1 / HP[2], 1 / HP[2]); g.drawImage(w.c, w.box[0] - HP[0] - w.at[0] * HP[2], w.box[1] - HP[1] - w.at[1] * HP[2]); g.restore(); return [HP[0] + m.x + r.mouth[0] * HP[2], HP[1] + y + r.mouth[1] * HP[2]];
  }
  // 身上的点跟着肩起落：贴着头的脖子动得少，肘搁在沿上不动
  let LF = 0, HY = 0; const neckW = p => [p[0], p[1] - lerp(HY, LF, ss(520, 690, p[1]))], armW = p => [p[0], p[1] - LF * ss(480, 676, p[1])];
  const LINE0 = [[186, 792], [234, 779], [272, 771], [310, 762], [344, 750], [386, 734], [432, 725], [480, 722], [530, 719], [580, 712], [628, 696], [672, 668], [716, 634]]; let LINE = LINE0;               // 水面贴着皮肤的那条线
  // 吸气时水面在肩边升一点；沉下去把它压低，晃两下
  const waterline = u => LINE0.map(([x, y], i) => { const d = Math.max(0, u - T_SINK); return [x, y - 4 * inhale(u) * (1 - exhale(u)) - 10 * ss(0, .5, d) + 9 * Math.sin(d * 7 - i * .5) * Math.exp(-d * 2.2) * ss(0, .25, d) * Math.sin(Math.PI * (i + .5) / 12)]; });
  const above = fn => { g.save(); const q = loop(LINE, false); q.lineTo(1080, 560); q.lineTo(1080, 200); q.lineTo(0, 200); q.lineTo(0, 740); g.clip(q); fn(); g.restore(); };
  // 水下的皮肤：越往里越淡，边是虚的
  const under = (p, a) => { const cx = p.reduce((s, q) => s + q[0], 0) / p.length, cy = p.reduce((s, q) => s + q[1], 0) / p.length; g.fillStyle = css(M(M('skinSh', 'amber', .35), 'water', .62), a); for (let i = 0; i < 14; i++) { const k = 1.18 - i * .05; g.fill(loop(p.map(([x, y]) => [cx + (x - cx) * k, cy + (y - cy) * k]))); } };
  const sunk = () => paintTo('to', [100, 560, 620, 450], () => {
    under([[262, 730], [330, 700], [640, 640], [680, 680], [640, 750], [480, 790], [320, 806], [262, 780]], .045);
    // 水下的上臂：贴着水线还看得见，茶色，往下沉进黑里
    { const q = g.createLinearGradient(272, 772, 256, 960), c = M(M('skinSh', 'amber', .4), 'water', .3); q.addColorStop(0, css(c, .9)); q.addColorStop(.3, css(M(c, 'water', .3), .62)); q.addColorStop(.65, css(M(c, 'water', .5), .26)); q.addColorStop(1, css(K.water, 0)); g.save(); g.fillStyle = q; for (let i = 0; i < 4; i++) { g.globalAlpha = .4; g.fill(loop([[244 - i * 2, 700], [235 - i * 2, 770], [226 - i * 3, 860], [230 - i * 3, 950], [284 + i * 3, 950], [300 + i * 3, 860], [318 + i * 3, 800], [350 + i * 3, 730]])); } g.restore(); }
  });
  function torso() { above(() => form([[384, 572], [414, 524], [448, 512], [462, 566], [482, 612], [532, 634], [600, 610], [626, 640], [618, 780], [330, 900], [240, 900], [231, 820], [231, 764], [244, 722], [282, 692], [330, 680], [364, 654], [376, 610]].map(neckW), S[1], () => {
      tone([[320, 540], [470, 500], [476, 560], [450, 590], [410, 606], [368, 596], [330, 600]].map(neckW), css(M(LP.skin[1], 'skinSh', .3)), 14);                        // 下巴压在脖子上的影子
      tone([[440, 600], [500, 590], [560, 624], [680, 600], [690, 800], [560, 810], [490, 800], [478, 730], [462, 700]].map(neckW), S[2], 18); tone([[230, 730], [290, 692], [334, 680], [352, 700], [320, 738], [276, 758], [240, 770]].map(neckW), S[0], 14); tone([[356, 622], [378, 616], [396, 660], [406, 712], [388, 720], [366, 690]].map(neckW), S[0], 9);
      ink([[452, 588], [436, 640], [420, 704]].map(neckW), S[2], 11, .8);                 // 脖子上斜下来的那根筋
      tone([[560, 640], [600, 630], [624, 650], [604, 676], [570, 672]].map(neckW), S[1], 12);
    })); }
  // 手臂：上臂从水里斜着上来，肘尖有骨头，转一个硬折；小臂搭在木沿上，底下压平，肉往外挤一点，到腕子收细
  function arm(r) { const W = q => [q[0], q[1] + wrist(r) * ss(820, 960, q[0])];
    above(() => form([[560, 640], [590, 580], [630, 520], [676, 452], [708, 404], [720, 388], [732, 380], [746, 380], [768, 390], [786, 430], [798, 492], [792, 512], [764, 548], [722, 604], [684, 664], [656, 716], [636, 770], [590, 780], [562, 740]].map(armW), S[1], () => {
      tone([[560, 640], [600, 550], [660, 452], [700, 392], [724, 372], [740, 392], [716, 440], [676, 500], [636, 570], [606, 630], [580, 650]].map(armW), S[0], 14); tone([[806, 476], [760, 506], [708, 566], [664, 634], [628, 730], [700, 730], [820, 540]].map(armW), S[2], 14); tone([[806, 506], [770, 534], [722, 594], [680, 660], [660, 720], [720, 700]].map(armW), S[3], 11);
      tone([[540, 640], [570, 636], [596, 672], [600, 730], [604, 800], [540, 800]].map(armW), S[2], 16); ink([[628, 566], [650, 600], [652, 640]].map(armW), S[2], 7, .6);
    })); above(() => { ink([[564, 630], [557, 646], [558, 690], [590, 726]].map(armW), S[2], 9); ink([[566, 634], [558, 654], [562, 694], [600, 726]].map(armW), S[2], 9); });
    // 小臂压着木沿：紧贴底边一道影子
    g.save(); g.fillStyle = css(K.water, .3); for (let i = 0; i < 3; i++) g.fill(loop([[822, 506], [870, 506], [940, 490], [964, 484], [960, 498 + i * 3], [900, 512 + i * 4], [846, 524 + i * 4], [822, 518 + i * 2]].map(W))); g.restore();
    form([[722, 412], [724, 394], [734, 382], [747, 380], [764, 386], [788, 391], [828, 396], [872, 410], [912, 427], [946, 440], [980, 448], [990, 476], [962, 487], [934, 492], [900, 503], [862, 515], [826, 519], [798, 515], [780, 500], [742, 466]].map(W), S[1], () => {
      tone([[690, 410], [716, 370], [760, 370], [830, 380], [900, 408], [1000, 440], [1000, 460], [930, 452], [866, 434], [812, 420], [770, 416], [742, 430], [718, 432]].map(W), S[0], 12); tone([[774, 520], [786, 494], [836, 484], [890, 480], [944, 474], [1000, 470], [1000, 530], [790, 540]].map(W), S[2], 11); tone([[784, 524], [812, 505], [862, 500], [914, 492], [950, 490], [950, 510], [880, 530], [790, 536]].map(W), S[3], 8);
      ink([[736, 396], [749, 401], [755, 412], [752, 423]].map(W), S[2], 6, .7);       // 肘尖的骨头
    }); ink([[793, 512], [782, 496], [766, 484]].map(W), S[3], 6, .8);       // 肘弯里的褶
  }
  // 手：腕子塌在木沿外面，手背朝着我们，拇指从靠她那一侧垂着。提着的时候指头收着一点，腕子高几像素；松开以后一根根垂下去，中指先碰到水
  const wrist = r => -13 * (1 - r), hang = (p, r) => { const o = [p[0]], k = 1 - r; for (let i = 1; i < p.length; i++) { const dx = p[i][0] - p[i - 1][0], dy = p[i][1] - p[i - 1][1], a = .13 * k * i, s = 1 - .2 * k; o.push([o[i - 1][0] + (dx * Math.cos(a) - dy * Math.sin(a)) * s, o[i - 1][1] + (dx * Math.sin(a) + dy * Math.cos(a)) * s]); } return o; };
  const MID = [[997, 516], [1005, 566], [1002, 606], [990, 640]], tipGap = u => { const r = slack(u); return 640 - hang(MID, r)[3][1] - wrist(r); };          // 指尖离水面多少像素
  function hand(u) { const r = slack(u); g.save(); g.translate(0, 20 + wrist(r));
    finger(hang([[1034, 496], [1046, 534], [1046, 562], [1037, 586]], slack(u, .13)), [25, 23, 20, 17], 1); finger(hang([[1018, 512], [1029, 558], [1028, 592], [1017, 620]], slack(u, .06)), [28, 26, 23, 19]);
    g.save(); if (u > T0) { g.beginPath(); g.rect(800, 400, 400, 252 - wrist(r)); g.clip(); } finger(hang(MID, r), [28, 27, 24, 20]); g.restore(); finger(hang([[971, 514], [974, 560], [970, 594], [960, 622]], slack(u, .02)), [28, 27, 24, 20]);
    finger(hang([[950, 470], [932, 500], [922, 530], [926, 558]], slack(u, -.05)), [34, 30, 26, 21]);
    form([[918, 424], [950, 428], [982, 428], [1014, 438], [1036, 462], [1047, 492], [1046, 514], [1035, 520], [1020, 531], [998, 540], [974, 537], [957, 526], [949, 504], [944, 484], [934, 470], [920, 452]], S[1], () => { tone([[900, 400], [970, 404], [1008, 424], [1020, 450], [1002, 480], [990, 510], [984, 556], [950, 550], [936, 490], [900, 446]], S[0], 10); tone([[1018, 430], [1070, 450], [1070, 550], [1030, 552], [1030, 508], [1032, 474]], S[2], 9); });
    for (const [x, y] of [[973, 522], [998, 525], [1020, 517]]) ink([[x - 7, y + 1], [x, y - 3], [x + 7, y + 1]], S[2], 3.5, .55);       // 指根的关节
    g.restore();
  }
  // 头和胳膊落在木沿上的影子
  const shade = () => paintTo('sh', [100, 220, 980, 460], () => { g.fillStyle = css(K.water, .13); for (let i = 0; i < 7; i++) { const s = 1 + i * .016, d = 14 + i * 3; inHead(() => { g.translate(-d * .7, d * .5); g.scale(s, s); g.fill(loop([[60, -100], [20, -134], [-40, -140], [-110, -112], [-144, -56], [-140, 10], [-110, 66], [-60, 70], [0, 0]])); }); g.fill(loop([[640, 540], [720, 420], [780, 410], [960, 446], [1030, 470], [1030, 500 + d * .4], [960, 496 + d], [800, 522 + d], [740, 570 + d]].map(([x, y]) => [x + d * .8, y + d * .5]))); } });
  const wet = (P, u, s, cuts) => { const c = css(M('amber', 'paper', .5)); cuts.forEach(([a, b], i) => ink(P.slice(a, b), c, 3.6, .45 + .4 * Math.sin(u * 1.3 + i * 2.1 + s))); };       // 贴着皮肤的一圈细亮线，断续
  // 指尖底下的倒影：没碰着时隔着一段，越近越靠上来；碰着以后多一圈贴着指尖的亮
  function touch(u) {
    const gap = Math.max(0, tipGap(u)), on = ss(0, .12, u - T0); y = 662 + gap * .8, k = .4 + .6 * on, q = g.createLinearGradient(0, y, 0, y + 50), A = .5 * ss(16, 1, gap), L = [], P = []; q.addColorStop(0, css(LP.skin[1], A)); q.addColorStop(1, css(LP.skin[1], 0));
    for (let i = 0; i < 6; i++) { const x = 989 + Math.sin(u * 3 + i * 1.1) * (.6 + i * .7) * k, h = 7.5 - i * 1.1; L.push([x - h, y + i * 10]); P.unshift([x + h, y + i * 10]); } g.save(); g.fillStyle = q; g.fill(loop([...L, ...P]));
    if (on > 0) { const c = css(M('amber', 'paper', .5)), a = (.36 + .1 * Math.sin(u * 2.4)) * on; ink([[972, 668], [978, 675], [990, 678], [1002, 674], [1007, 667]], c, 3.6, a); ink([[962, 662], [964, 674], [976, 683]], c, 2.8, a * .6); } g.restore();
  }
  // 吐出来的那口气：从嘴边一团接一团，先往外送，慢下来，再往上飘着散开
  const BB = [0, 60, 440, 560], BS = 8, BW = BB[2] / BS + 1, BH = Math.ceil(BB[3] / BS) + 1, BF = new Float32Array(BW * BH); let bc = null;
  function breath(u) {
    if (u < 1.42 || u > 4.4) return; BF.fill(0); let any = 0;
    for (let i = 0; i < 30; i++) { const b = 1.45 + i * .03, t = u - b, life = 1.75 + .5 * rnd(i, 51); if (t <= 0 || t >= life) continue; any = 1; const a = t / life, m = MO(b), go = (430 - 6 * i) * (1 - Math.exp(-2.3 * t)), e = Math.PI + .3 + .16 * (rnd(i, 52) - .5) + .32 * (1 - Math.exp(-2 * t)); puff(BF, BW, BH, BS, BB[0], BB[1], m[0] - 54 + Math.cos(e) * go + 9 * Math.sin(t * 2.4 + i), m[1] + 6 + Math.sin(e) * go - 26 * t * t, 20 + 74 * (1 - Math.exp(-1.3 * t)), 15 + 62 * (1 - Math.exp(-1.3 * t)), ss(0, .05, t) * Math.pow(1 - a, 1.2) * .5, i + 70, t); }
    if (!any) return; const w = BB[2] / 2, h = BB[3] / 2; if (!bc) { bc = {c: canvas(w, h), at: new Uint16Array(w * h)}; bc.im = bc.c.getContext('2d').createImageData(w, h); const [r, q, b] = M('paper', 'skin', .2); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const n = j * w + i, x = clamp(Math.round((i * 2 + 13 * NT[(n * 13 + 5) & 65535]) / BS), 0, BW - 1), y = clamp(Math.round((j * 2 + 13 * NT[(n * 29 + 11) & 65535]) / BS), 0, BH - 1); bc.at[n] = y * BW + x; bc.im.data.set([r, q, b, 0], n * 4); } }
    const D = bc.im.data, at = bc.at; for (let n = 0; n < at.length; n++) { const v = BF[at[n]]; D[n * 4 + 3] = v > .02 ? v * 190 + 16 * NT[(n * 7) & 65535] * Math.min(1, v * 5) : 0; } bc.c.getContext('2d').putImageData(bc.im, 0, 0); g.drawImage(bc.c, BB[0], BB[1], BB[2], BB[3]);
  }
  // 嘴在画面上哪里（和 head 里同一套位置）
  const MO = b => { const n = nod(b); return [HP[0] - 22 + n.x, 522 - n.y]; };
  function bather(u) {
    g.save(); LF = lift(u); HY = nod(u).y; LINE = waterline(u);
    g.save(); { const w = loop([[100, LINE[0][1] + 10], ...LINE], false); w.lineTo(720, 1020); w.lineTo(100, 1020); g.clip(w); g.translate(0, -LF * .5); put(sunk()); } g.restore();
    torso(); arm(slack(u)); touch(u); hand(u); head(u); wet([...LINE.slice(0, 11), [0, 1].map(k => LF > 0 ? lerp(LINE[11][k], LINE[10][k], clamp(LF / 44)) : lerp(LINE[11][k], LINE[12][k], clamp(-LF / 60)))], u, .4, [[1, 5], [4, 8], [8, 12]]); breath(u); g.restore();
  }
  function warm() { shade(); sunk(); towel(); }
  const snowY = (i, u) => fract(rnd(i, 2) - u * (.12 + .06 * rnd(i, 3)));
  function snowing(u) {                                                        // 窗外飘着的雪，只在玻璃里看得见
    g.save(); g.beginPath(); for (const x of [-.8, -.3, .2]) [[x + .016, .1], [x + .484, .1], [x + .484, .9], [x + .016, .9]].forEach(([a, b], i) => { const q = P3([a, b, WALL]); i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); }); g.clip(); g.fillStyle = PAL.sh2;
    for (let i = 0; i < 60; i++) { const q = P3([-.7 + 1.4 * rnd(i, 1) + .015 * Math.sin(u * 1.4 + i), .12 + .5 * snowY(i, u), WALL + .02 + .1 * rnd(i, 4)]); g.globalAlpha = (.3 + .35 * rnd(i, 5)) * ss(0, .1, snowY(i, u)) * ss(1, .9, snowY(i, u)); g.beginPath(); g.ellipse(q[0], q[1], 3.5 + 5 * rnd(i, 6), 3 + 4 * rnd(i, 6), i, 0, TAU); g.fill(); } g.restore();
  }
  const push = u => 1 + .015 * u, PV = [720, 480];                   // 镜头很慢地往脸和手之间推，匀速，全程不停
  shot(2, {
    cam: u => { const k = 1 - 1 / push(u); return VIEW.eye.map((v, i) => (v + ([.15, .05, .06][i] - v) * k) * 100); },
    moments: () => [['s3_in', '吸气，肩抬起来', T_IN, 1.22, {who: 'hero'}], ['s3_out', '舒出一口气，肩沉下去', T_OUT, 2.5, {who: 'hero'}], ['s3_touch', '指尖碰到水面', T0, undefined, {who: 'hero'}], ['s3_ring', '水圈从指尖推开', T0, 4], ['s3_smile', '嘴角弯上去', T_SMILE, T_SMILE + .7, {who: 'hero'}]],
    draw(u) {
      view3(VIEW); if (!wat) { place(); warm(); for (let i = 0; i < 7; i++) water(u + i * .1); }
      const z = push(u); g.save(); g.translate(PV[0], PV[1]); g.scale(z, z); g.translate(-PV[0], -PV[1]); water(u); const R = bakeRoom(); g.drawImage(R, 0, 0, W, 604, 0, 0, W, 604); g.drawImage(R, 0, 602, 198, H - 602, 0, 602, 198, H - 602); snowing(u); bather(u); g.restore(); paperGrain(.45);
    },
  });
})();
