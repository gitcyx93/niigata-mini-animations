// 第 3 镜：酒店里的天然黑汤。静帧：u = 2.6 秒
// 接近正上方往下看：人仰靠着池沿，后脑枕在木头上，一只小臂横搭在沿上，身子往右下斜进黑水里，水看不透；手垂到水面，中指尖碰着水，水圈从那里推开。
// 池沿、窗、桶是距离场，逐像素追光线烘焙一次。人是手画的：脸型、五官、发色照第 8 镜的主角，每一块存成小画布。
// 水：每个像素先算好「水面要歪多少，才会把灯（或窗）照进眼睛」，水圈歪到那个角度的地方就亮。
// 薄雾：贴着水面的几片，边缘散成颗粒；绕开人，也绕开放字的地方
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
  const bakeRoom = () => room || (room = (() => { const c = canvas(W, H), x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(bakeWood(), 0, 0, W, H); return c; })());

  // ---- 黑水和贴着水面的薄雾 ----
  const WS = .5, WW = W * WS, WH = H * WS, ND = 2048, DMAX = 2, MS = 12, MW = W / MS + 2, MH = H / MS + 2, TEXT = [210, 1360, 820, 260]; let wat = null;
  // 水圈从哪里出来：指尖一点，肩头一组弱的绕着脖子，都从画面上的位置倒推到水面
  const onWater = (x, y) => { const d = ray3(x, y), t = -V3.eye[1] / d[1]; return [V3.eye[0] + d[0] * t, V3.eye[2] + d[2] * t]; }; let SL, SR, SM, TIP; const place = () => { SL = onWater(300, 738); SR = onWater(610, 690); SM = onWater(452, 700); TIP = onWater(990, 668); };
  const body = (x, z) => { const a = SR[0] - SL[0], b = SR[1] - SL[1], p = clamp(((x - SL[0]) * a + (z - SL[1]) * b) / (a * a + b * b)); return hy(x - SL[0] - a * p, z - SL[1] - b * p) - .035; };
  const tipD = (x, z) => hy(x - TIP[0], z - TIP[1]), midD = (x, z) => hy(x - SM[0], z - SM[1]) - .2;
  function bakeWater() {
    if (wat) return wat; const N = WW * WH, idx = []; for (let j = 0; j < WH; j++) for (let i = 0; i < WW; i++) { const d = ray3((i + .5) / WS, (j + .5) / WS), t = -V3.eye[1] / d[1], x = V3.eye[0] + d[0] * t, z = V3.eye[2] + d[2] * t; if (x > XL - .06 && z < .03) idx.push(j * WW + i, x, z); }
    const M = idx.length / 3, F = () => new Float32Array(M), o = {M, at: new Int32Array(M), br: F(), bg: F(), bb: F(), sr: F(), qx: F(), qz: F(), cx: F(), cz: F(), nx: F(), nz: F(), kx: F(), kz: F(), d1: new Uint16Array(M), d2: new Uint16Array(M), m1: F(), m2: F(), mb: F(), fw: F(), fc: F(), mi: new Uint16Array(M), mg: F(), mk: F(), gl: F(), gp: F(), c: canvas(WW, WH)}, e = V3.eye;
    for (let k = 0; k < M; k++) {
      const n = idx[k * 3], x = idx[k * 3 + 1], z = idx[k * 3 + 2], i = n % WW, j = (n / WW) | 0, p = [x, 0, z], E = norm(sub(e, p)); o.at[k] = n;
      const need = L => { const v = sub(L, p), r = v3.len(v), a = add(E, mul(v, 1 / r)); return [-a[0] / a[1], -a[2] / a[1], r]; }, a = need(LAMP), b = need(WIN), lampy = 1 / (.5 + .8 * a[2] * a[2]), gr = grn(i, j);
      o.qx[k] = a[0]; o.qz[k] = a[1]; o.cx[k] = b[0]; o.cz[k] = b[1]; o.fw[k] = 1 / (.55 + .5 * a[2] * a[2]); o.fc[k] = 1 / (.6 + .4 * b[2] * b[2]);
      const wob = .006 * fbm(x * 3, z * 3), D1 = body(x, z), D2 = tipD(x, z), sx0 = i / WS, sy0 = j / WS, G = (f, D) => { const u = (f(x + .006, z) - D) / .006, v = (f(x, z + .006) - D) / .006, r = hy(u, v) || 1; return [u / r, v / r]; }, g1 = G(midD, midD(x, z)), g2 = G(tipD, D2);
      [o.nx[k], o.nz[k]] = g1; [o.kx[k], o.kz[k]] = g2; o.d1[k] = clamp((midD(x, z) + wob) / DMAX) * (ND - 1); o.d2[k] = clamp((D2 + wob) / DMAX) * (ND - 1); o.m1[k] = fbm(x * 2.1, z * 3.3); o.m2[k] = fbm(x * 2.1 + 40, z * 3.3 + 9); o.mb[k] = clamp(.95 + 1.5 * ns(x * 8, z * 8) + .5 * ns(x * 21, z * 21), .1, 1.5);
      // 贴着池壁的浅处透出茶色，越深越快黑下去
      const ed = -Math.log(Math.exp(-30 * (x - XL)) + Math.exp(30 * z)) / 30 + .05 * fbm(x * 5, z * 5), dep = .03 + 1.7 * Math.max(0, ed) + .12 * fbm(x * 7 + 3, z * 7); let s = clamp(Math.exp(-dep * 9) * lampy * (1 + .25 * ns(x * 30, z * 30)) + .05 * (1 + fbm(x * 1.5, z * 1.5)) * lampy + gr * .012);
      const tea = mx(K.water, mx(K.skinSh, K.amber, .4), .4); let col = s < .3 ? mx(mx(K.water, K.water2, .3), tea, ss(0, .3, s)) : mx(tea, K.amber, ss(.3, 1, s) * .8);
      // 横着的水光：很淡，一道一道拉长的亮，下半边多一点
      { const v = sy0 - sx0 * -.06, a = fbm(sx0 * .0032 + 3, v * .021, 3), b = ns(sx0 * .008 + 9, v * .06); o.gl[k] = Math.max(0, a + .3 * b + .1 + .07 * gr) * ss(760, 1300, sy0) * ss(.02, .2, D1); o.gp[k] = 6.28 * ns(sx0 * .002, v * .011); }
      o.br[k] = col[0]; o.bg[k] = col[1]; o.bb[k] = col[2];
      // 雾的格子：每个像素去旁边随机一点的地方取，边缘就散成颗粒
      const sx = i / WS, sy = j / WS, jx = sx + 20 * NT[(n * 13 + 5) & 65535], jy = sy + 12 * NT[(n * 29 + 11) & 65535]; o.mi[k] = clamp(Math.round(jy / MS), 0, MH - 1) * MW + clamp(Math.round(jx / MS), 0, MW - 1); o.mg[k] = .1 * gr;
      const [tx, ty, tw, th] = TEXT, out = hy(Math.max(0, tx - sx, sx - tx - tw), Math.max(0, ty - sy, sy - ty - th)); o.mk[k] = ss(.03, .16, Math.min(D1, D2 + .03)) * ss(10, 400, out * (1 + 1.1 * fbm(x * 3 + 7, z * 4)));
    }
    o.im = o.c.getContext('2d').createImageData(WW, WH); return wat = o;
  }
  const FAR = Float32Array.from({length: ND}, (_, i) => 1 - .55 * ss(.2, .36, i / ND * DMAX)), T1 = new Float32Array(ND), T2 = new Float32Array(ND), EXPT = Float32Array.from({length: 1025}, (_, i) => i < 1024 ? Math.exp(-i / 128) : 0), MIST = new Float32Array(MW * MH); let mm = null;
  function mist(u) {
    if (!mm) { mm = {x: new Float32Array(MW * MH), z: new Float32Array(MW * MH)}; for (let j = 0; j < MH; j++) for (let i = 0; i < MW; i++) { const n = j * MW + i, d = ray3(i * MS, j * MS), t = -V3.eye[1] / d[1], x = V3.eye[0] + d[0] * t, z = V3.eye[2] + d[2] * t, D = Math.max(.0, Math.min(body(x, z), tipD(x, z))), e = .01, D0 = body(x, z), gx = (body(x + e, z) - D0) / e, gz = (body(x, z + e) - D0) / e, p = .1 * Math.exp(-D / .16); mm.x[n] = x - gx * p; mm.z[n] = z - gz * p; } }
    for (let n = 0; n < MIST.length; n++) { const x = mm.x[n] - u * .035, z = mm.z[n], w = .16 * fbm(x * 2.2 + 3, z * 2.2 + u * .06, 2), a = fbm(x * 1.25 + w * 2 + 20.4, (z + w * .6) * 5.2 + 1.7, 3), b = fbm(x * 3.4 + w * 6 + 5, (z + w * .6) * 15 - u * .1, 2); MIST[n] = ss(-.02, .5, a + .3 * b) * (.75 + .6 * b); }
  }
  function water(u) {
    const o = bakeWater(), D = new Uint32Array(o.im.data.buffer), {M, at, br, bg, bb, qx, qz, cx, cz, nx, nz, kx, kz, d1, d2, m1, m2, mb, fw, fc, mi, mg, mk, gl, gp} = o; mist(u);
    // 三处各推各的圈，亮处各算各的再相加，所以两组圈会互相穿过去
    const wave = (d, l, v, amp, dec, sh) => { const ph = d / (l + .03 * d) - u * v, pk = .65 + .35 * Math.pow(.5 + .5 * Math.cos((d - .2 * u) * TAU / .8 + sh), 1.2), s = .5 + .5 * Math.sin(ph * TAU); return amp * Math.exp(-d / dec) * ss(0, .025, d) * pk * (1.4 * Math.pow(s, 26) - .22); };
    for (let i = 0; i < ND; i++) { const d = i / ND * DMAX; T1[i] = wave(d, .1, 1.1, .1, .15, .9); T2[i] = wave(d, .085, 1.1, .46, .25, 2.2); }
    const c1 = Math.cos(u * .9) * .06, c2 = Math.sin(u * .9) * .06, c3 = Math.cos(u * .7 + 2) * .06, c4 = Math.sin(u * .7 + 2) * .06, [ar, ag, ab] = mx(K.amber, K.paper, .12), [hr, hg, hb] = K.sh3, [fr, fg, fb] = mx(K.half, K.skin, .3);
    for (let k = 0; k < M; k++) {
      const bk = mb[k], s1 = T1[d1[k]] * (1 + 1.4 * m2[k]) * bk, s2 = T2[d2[k]] * (1 + 1.4 * m1[k]) * bk, wx = .25 * (s1 * nx[k] + s2 * kx[k]), wz = .25 * (s1 * nz[k] + s2 * kz[k]), sx = m1[k] * c1 + m2[k] * c2 - wx, sz = m2[k] * c3 + m1[k] * c4 - wz, x = sx - qx[k], z = sz - qz[k], a = x * x + z * z, x2 = sx - cx[k], z2 = sz - cz[k], b = x2 * x2 + z2 * z2, a1 = s1 * .5 - .012, a2 = Math.min(.05, s2 * .42 - .02) * FAR[d2[k]], tl = (a1 > 0 ? a1 : 0) + (a2 > 0 ? a2 : 0);
      const i1 = a * 28444, i2 = a * 3765, i3 = b * 4267; let w = (EXPT[i1 < 1024 ? i1 | 0 : 1024] * .7 + EXPT[i2 < 1024 ? i2 | 0 : 1024] * .15) * fw[k] + (tl < .05 ? tl * 15 : .75) * .95; if (w > .9) w = .9; const c = EXPT[i3 < 1024 ? i3 | 0 : 1024] * .26 * fc[k];
      let r = br[k] + (ar - br[k]) * w + hr * c, q = bg[k] + (ag - bg[k]) * w + hg * c, l = bb[k] + (ab - bb[k]) * w + hb * c, f = MIST[mi[k]] * mk[k]; f = f > .03 ? f - .01 + mg[k] * (f < .2 ? f * 5 : 1) : 0;
      const w2 = gl[k] * (.75 + .35 * Math.sin(u * .9 + gp[k])); r += (hr * .55 + ar * .45 - r) * w2 * .34; q += (hg * .55 + ag * .45 - q) * w2 * .34; l += (hb * .7 + ab * .3 - l) * w2 * .34;
      if (f > 0) { f = f > 1 ? .52 : f * .52; r += (fr - r) * f; q += (fg - q) * f; l += (fb - l) * f; }
      D[at[k]] = 0xff000000 | (l > 255 ? 255 : l) << 16 | (q > 255 ? 255 : q) << 8 | (r > 255 ? 255 : r);
    }
    o.c.getContext('2d').putImageData(o.im, 0, 0); g.drawImage(o.c, 0, 0, W, H);
  }

  // ---- 人 ---- 照静帧的位置一笔一笔画好存起来（画面像素）。灯在左上：朝左上的面亮，往右下两档落进茶黑
  const keep = {}, once = (k, f) => keep[k] || (keep[k] = f()), mc = (a, b, k) => css(mx(typeof a === 'string' ? K[a] : a, typeof b === 'string' ? K[b] : b, k)), M = (a, b, k) => mx(typeof a === 'string' ? K[a] : a, typeof b === 'string' ? K[b] : b, k);
  const S = [M(M('skin', 'paper', .42), 'amber', .12), M(M('skin', 'amber', .2), 'skinSh', .12), M(M('skinSh', 'amber', .12), 'clothSh', .1), M('skinSh', 'clothSh', .46), M('skinSh', 'water', .8)].map(c => css(c));
  const HR = [M(M('bark', 'skinSh', .4), 'amber', .22), M('clothSh', 'skinSh', .24), M('clothSh', 'skinSh', .06), M('clothSh', 'water', .6)].map(c => css(c)), TW = [M('paper', 'amber', .07), M(M('sh1', 'skin', .5), 'paper', .15), M('sh3', 'skinSh', .5), M('clothSh', 'skinSh', .5)].map(c => css(c));
  const loop = (p, shut = true) => { const q = new Path2D(), n = p.length, P = i => shut ? p[(i + n) % n] : p[clamp(i, 0, n - 1)]; q.moveTo(p[0][0], p[0][1]); for (let i = 0; i < (shut ? n : n - 1); i++) { const a = P(i - 1), b = P(i), c = P(i + 1), d = P(i + 2); q.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]); } if (shut) q.closePath(); return q; };
  const speck = c => once('sp' + c, () => { const k = canvas(128, 128), x = k.getContext('2d'); x.fillStyle = c; for (let i = 0; i < 5200; i++) x.fillRect(rnd(i, 1) * 128 | 0, rnd(i, 2) * 128 | 0, 1.7, 1.7); return x.createPattern(k, 'repeat'); });
  const tone = (p, c, w = 16) => { const q = loop(p); g.fillStyle = c; g.fill(q); g.strokeStyle = speck(c); g.lineWidth = w; g.lineJoin = 'round'; g.stroke(q); };      // 一大块明暗，边上是颗粒
  const form = (p, c, fn) => { const q = loop(p); g.save(); g.fillStyle = c; g.fill(q); g.clip(q); fn && fn(); g.restore(); };
  function ink(p, c, w, a = 1) {                                                                // 一笔，两头细
    const n = 14, L = [], R = [], P = u => { const f = u * (p.length - 1), i = Math.min(p.length - 2, f | 0), t = f - i, A = p[Math.max(0, i - 1)], B = p[i], C = p[i + 1], D = p[Math.min(p.length - 1, i + 2)]; return [0, 1].map(k => .5 * (2 * B[k] + (C[k] - A[k]) * t + (2 * A[k] - 5 * B[k] + 4 * C[k] - D[k]) * t * t + (3 * B[k] - A[k] - 3 * C[k] + D[k]) * t * t * t)); };
    for (let i = 0; i <= n; i++) { const u = i / n, q = P(u), r = P(Math.min(1, u + .02)), s = P(Math.max(0, u - .02)), l = hy(r[0] - s[0], r[1] - s[1]) || 1, h = w / 2 * (.2 + .8 * Math.sin(Math.PI * Math.min(1, u * .92 + .05))); L.push([q[0] - (r[1] - s[1]) / l * h, q[1] + (r[0] - s[0]) / l * h]); R.unshift([q[0] + (r[1] - s[1]) / l * h, q[1] - (r[0] - s[0]) / l * h]); }
    g.save(); g.globalAlpha *= a; fP([...L, ...R], c); g.restore();
  }
  const paintTo = (key, [x, y, w, h], fn) => once(key, () => { const c = canvas(w, h), old = g; g = c.getContext('2d'); g.translate(-x, -y); fn(); g = old; return {c, x, y}; }), put = s => g.drawImage(s.c, s.x, s.y);
  // 一根手指：几个关节点，每点多粗。左边朝灯
  function finger(p, w, dim = 0) {
    const O = [[], []], n = p.length; p.forEach((q, i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(n - 1, i + 1)], l = hy(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l; O[0].push([q[0] + nx * w[i] / 2, q[1] + ny * w[i] / 2]); O[1].push([q[0] - nx * w[i] / 2, q[1] - ny * w[i] / 2]); });
    const e = p[n - 1], f = p[n - 2], l = hy(e[0] - f[0], e[1] - f[1]), tip = [e[0] + (e[0] - f[0]) / l * w[n - 1] * .45, e[1] + (e[1] - f[1]) / l * w[n - 1] * .45], out = [...O[0], tip, ...O[1].slice().reverse()], R = O[0], half = k => [...R, ...p.map((q, i) => [lerp(R[i][0], q[0], k), lerp(R[i][1], q[1], k)]).reverse()];
    g.strokeStyle = S[3]; g.lineWidth = 2.6; g.stroke(loop(out)); form(out, S[1 + dim], () => { if (!dim) tone(O[0].slice(0, n - 1).concat(p.slice(0, n - 1).map((q, i) => [lerp(q[0], O[0][i][0], .3), lerp(q[1], O[0][i][1], .3)]).reverse()), S[0], 5); tone(O[1].concat(p.map((q, i) => [lerp(q[0], O[1][i][0], .35), lerp(q[1], O[1][i][1], .35)]).reverse()), S[2 + dim], 5); });
  }
  // 湿头发：从脸边往后贴，铺在木头上，几缕成束。p 是一缕的中线，w 是根上多宽
  const lock = (p, w, c, hi) => { const n = p.length - 1, L = [], R = []; p.forEach((q, i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(n, i + 1)], l = hy(b[0] - a[0], b[1] - a[1]) || 1, h = w / 2 * Math.pow(1 - i / n, .55) + .6; L.push([q[0] - (b[1] - a[1]) / l * h, q[1] + (b[0] - a[0]) / l * h]); R.unshift([q[0] + (b[1] - a[1]) / l * h, q[1] - (b[0] - a[0]) / l * h]); }); form([...L, ...R], c, () => hi && ink(p.map((q, i) => [lerp(q[0], R[n - i][0], .4), lerp(q[1], R[n - i][1], .4)]), hi, w * .2, .8)); };
  const HEAD = [388, 452, .2, 1.36], inHead = fn => { g.save(); g.translate(HEAD[0], HEAD[1]); g.rotate(HEAD[2]); g.scale(-HEAD[3], HEAD[3]); fn(); g.restore(); };       // 头里的坐标照雪洞那一镜：原点两耳中间，左右翻过来，脸朝灯
  // 头发摊在木头上的外形：一整片，边上只有几绺分开；丝顺着往后，略弯
  const HAIRBACK = [[64, -78], [50, -106], [16, -124], [-24, -131], [-58, -126], [-80, -110], [-86, -113], [-104, -88], [-118, -60], [-116, -50], [-130, -26], [-130, 10], [-122, 22], [-116, 44], [-100, 60], [-82, 66], [-60, 66], [-40, 50], [-20, 20], [0, -40]];
  const LOCKS = [[[[-10, -90], [-52, -112], [-86, -113], [-112, -96]], 26], [[[-26, -60], [-76, -74], [-116, -62], [-140, -34]], 30], [[[-36, -22], [-82, -24], [-118, -4], [-131, 24]], 32], [[[-42, 8], [-80, 16], [-104, 38], [-108, 62]], 28]];
  const STRANDS = [[[40, -90], [22, -110], [-8, -122]], [[14, -84], [-14, -110], [-52, -120]], [[-14, -74], [-52, -98], [-92, -92]], [[-28, -48], [-76, -56], [-120, -42]], [[-36, -30], [-84, -36], [-124, -14]], [[-40, -4], [-84, -2], [-118, 24]], [[-44, 20], [-76, 32], [-96, 58]]];
  const FACE = [[-56, -60], [0, -92], [66, -76], [86, -30], [83, 0], [89, 26], [87, 54], [77, 82], [58, 103], [36, 110], [10, 102], [-18, 82], [-42, 52], [-56, 14]];
  const head = k => paintTo('hd' + k, [90, 210, 540, 460], () => inHead(() => {
    const o = k / 4;
    form(HAIRBACK, HR[2], () => tone([[80, -120], [20, -140], [-60, -130], [-40, -96], [20, -84], [70, -70]], HR[1], 12));
    LOCKS.forEach(([p, w], i) => lock(p, w, HR[i < 2 ? 1 : 2])); STRANDS.forEach((p, i) => { ink(p, HR[3], 3.2, .7); if (i < 4) ink(p.map(([x, y], j) => [x - 3 - j * 2, y - 9 + j]), HR[0], 4, .4); });
    form(FACE, S[1], () => {
      tone([[-70, -100], [-10, -100], [-14, -20], [-6, 30], [-12, 60], [16, 92], [40, 116], [-70, 120]], S[2], 15); tone([[-60, 40], [-34, 44], [-14, 74], [14, 96], [34, 112], [-40, 120]], S[3], 11);
      tone([[20, -100], [100, -100], [100, 24], [84, 44], [70, 30], [60, 8], [30, -4], [16, -30]], S[0], 14); tone([[12, 40], [26, 28], [44, 32], [50, 48], [34, 58], [16, 54]], S[0], 10); tone([[42, 97], [54, 90], [70, 88], [66, 102], [50, 106]], S[0], 7);
      g.fillStyle = PAL.rose; for (const [x, y, a, b, n, s] of [[20, 50, 30, 17, 900, 3], [82, 47, 13, 14, 340, 7]]) for (let i = 0; i < n; i++) { const t = rnd(i, s) * TAU, r = Math.pow(rnd(i, s + 1), .62); g.globalAlpha = .5 * (1 - r * .6); g.fillRect(x + Math.cos(t) * r * a, y + Math.sin(t) * r * b, 1.8, 1.8); } g.globalAlpha = 1; g.fillStyle = css(M('rose', 'verm', .25), .26); for (const [x, y, a, b] of [[20, 50, 21, 11], [82, 47, 9, 9]]) { g.beginPath(); g.ellipse(x, y, a, b, 0, 0, TAU); g.fill(); }
    });
    ink([[-46, 48], [-20, 83], [10, 104], [38, 111]], S[4], 3.6, .7);
    // 耳朵：头发往后贴，整只露出来
    form([[-50, -6], [-40, -16], [-27, -12], [-22, 4], [-26, 22], [-34, 38], [-44, 38], [-50, 20]], S[2], () => tone([[-54, 10], [-40, 14], [-30, 40], [-54, 44]], S[3], 6)); ink([[-29, 6], [-34, -6], [-43, -4], [-44, 12], [-38, 24]], S[3], 4, .9); ink([[-38, 4], [-34, 12], [-36, 22]], S[3], 4, .7);
    // 鼻子
    ink([[61, 0], [66, 18], [76, 34]], S[2], 4.5, .7); form([[56, 42], [64, 32], [76, 32], [84, 40], [79, 50], [66, 53], [57, 50]], S[1], () => tone([[66, 28], [90, 30], [86, 46], [74, 44]], S[0], 4)); ink([[56, 43], [56, 51], [62, 53]], S[3], 2.8, .85); ink([[67, 52], [75, 52], [80, 49]], S[3], 3, .85);
    // 眼：闭着，松松一道往下弯，和雪洞里垂下来的眼皮同一个画法
    for (const [a, b, y] of [[8, 42, 14], [65, 86, 12]]) { const m = (a + b) / 2, w = b - a; tone([[a + 2, y - 8], [m, y - 13], [b - 1, y - 8], [b - 3, y + 1], [m, y + 5], [a + 5, y + 2]], S[0], 4); ink([[a - 3, y], [a + w * .24, y + 7], [m + 2, y + 9], [b - w * .2, y + 6], [b + 2, y - 1]], HR[3], 5.6); }
    // 眉：松开，外梢往下垂
    ink([[-3, -14], [10, -22], [27, -24], [44, -19]], HR[2], 6.6); ink([[65, -20], [76, -24], [87, -17]], HR[2], 5.4);
    // 嘴：微张着呼气
    { const w = lerp(1, .86, o), y = 77, h = 2.5 + 6.5 * o, X = x => 56 + (x - 56) * w; form([[X(42), y - 1], [X(49), y - 2.5], [57, y - 2.5], [X(65), y - 3], [X(71), y - 2], [X(67), y + h * .75], [57, y + h + 1], [X(46), y + h * .75]], css(M('skinSh', 'clothSh', .7))); ink([[X(39), y - .5], [X(48), y - 3], [57, y - 2.8], [X(66), y - 3.4], [X(74), y - 2.5]], S[3], 3.4); ink([[X(46), y + h + 5], [57, y + h + 7], [X(66), y + h + 4]], S[2], 3.6, .9); }
    // 贴着额角的湿发根
    form([[-68, -64], [-24, -100], [26, -104], [24, -56], [6, -38], [-15, -18], [-26, -2], [-34, -12], [-48, -8], [-62, 0]], HR[2], () => { tone([[-24, -110], [34, -110], [20, -54], [2, -42], [-30, -62]], HR[1], 8); for (const p of [[[6, -78], [-14, -66], [-40, -56]], [[-8, -56], [-26, -44], [-54, -38]], [[-18, -34], [-32, -26], [-58, -20]]]) ink(p, HR[3], 3, .8); });
    // 毛巾：对折的一长条，湿的，横搭在额头上，一头从耳朵后面软软地垂到头发上；底下那层错开一点，看得出两层布
    tone([[-4, -48], [20, -52], [52, -54], [80, -46], [80, -62], [0, -66]], S[2], 8);
    form([[98, -52], [92, -74], [74, -92], [40, -101], [2, -98], [-34, -82], [-64, -52], [-84, -14], [-94, 14], [-92, 22], [-82, 25], [-60, 27], [-54, 22], [-48, -2], [-34, -26], [-14, -43], [14, -52], [50, -53], [78, -46], [90, -36], [97, -38]], TW[2], () => ink([[-88, 18], [-72, 22], [-58, 23]], TW[1], 3));
    form([[99, -54], [92, -76], [74, -94], [40, -103], [2, -100], [-35, -84], [-66, -53], [-84, -20], [-92, 2], [-90, 9], [-80, 13], [-61, 16], [-55, 11], [-48, -12], [-35, -32], [-14, -49], [14, -58], [50, -59], [78, -52], [91, -42], [98, -44]], TW[1], () => {
      tone([[110, -60], [96, -84], [70, -104], [30, -110], [-6, -100], [-14, -84], [2, -70], [34, -70], [66, -66], [88, -52]], TW[0], 9); tone([[-104, 24], [-98, -20], [-78, -50], [-52, -76], [-62, -48], [-76, -20], [-82, 24]], TW[2], 8);
      for (const k of [0, 9]) ink([[-96 + k, -16 - k * 1.3], [-76 + k, -10 - k * 1.3], [-46 + k * .8, 2 - k * 1.5]], css(M('sh3', 'skinSh', .2)), 4, .9);
      ink([[84, -78], [52, -88], [16, -84]], TW[1], 5, .9); ink([[-2, -88], [-30, -70], [-50, -44]], TW[2], 5, .8); ink([[60, -70], [30, -74], [6, -68]], TW[1], 4, .9);
    });
  }));
  const LINE = [[186, 792], [234, 779], [272, 771], [310, 762], [344, 750], [386, 734], [432, 725], [480, 722], [530, 719], [580, 712], [628, 696], [672, 668]];               // 水面贴着皮肤的那条线
  const above = fn => { g.save(); const q = loop(LINE, false); q.lineTo(1080, 660); q.lineTo(1080, 200); q.lineTo(0, 200); q.lineTo(0, 740); g.clip(q); fn(); g.restore(); };
  // 水下的皮肤：越往里越淡，边是虚的
  const under = (p, a) => { const cx = p.reduce((s, q) => s + q[0], 0) / p.length, cy = p.reduce((s, q) => s + q[1], 0) / p.length; g.fillStyle = css(M(M('skinSh', 'amber', .35), 'water', .62), a); for (let i = 0; i < 14; i++) { const k = 1.18 - i * .05; g.fill(loop(p.map(([x, y]) => [cx + (x - cx) * k, cy + (y - cy) * k]))); } };
  const torso = () => paintTo('to', [150, 470, 620, 500], () => {
    under([[262, 730], [330, 700], [640, 640], [680, 680], [640, 750], [480, 790], [320, 806], [262, 780]], .045);
    // 水下的上臂：贴着水线还看得见，茶色，往下沉进黑里
    { const q = g.createLinearGradient(272, 772, 256, 960), c = M(M('skinSh', 'amber', .4), 'water', .3); q.addColorStop(0, css(c, .9)); q.addColorStop(.3, css(M(c, 'water', .3), .62)); q.addColorStop(.65, css(M(c, 'water', .5), .26)); q.addColorStop(1, css(K.water, 0)); g.save(); const w = loop([[120, 806], ...LINE], false); w.lineTo(672, 1000); w.lineTo(120, 1000); g.clip(w); g.fillStyle = q; for (let i = 0; i < 4; i++) { g.globalAlpha = .4; g.fill(loop([[244 - i * 2, 700], [235 - i * 2, 770], [226 - i * 3, 860], [230 - i * 3, 950], [284 + i * 3, 950], [300 + i * 3, 860], [318 + i * 3, 800], [350 + i * 3, 730]])); } g.restore(); }
    above(() => form([[340, 570], [400, 520], [456, 512], [474, 560], [498, 606], [540, 628], [600, 610], [664, 640], [664, 780], [330, 900], [240, 900], [231, 820], [231, 764], [244, 722], [282, 692], [324, 676], [346, 646], [342, 604]], S[1], () => {
      tone([[320, 540], [470, 500], [476, 560], [450, 590], [410, 606], [368, 596], [330, 600]], S[3], 14);                        // 下巴压在脖子上的影子
      tone([[440, 600], [500, 590], [560, 624], [680, 600], [690, 760], [560, 760], [500, 730], [462, 700]], S[2], 18); tone([[230, 730], [290, 692], [334, 680], [352, 700], [320, 738], [276, 758], [240, 770]], S[0], 14); tone([[356, 622], [378, 616], [396, 660], [406, 712], [388, 720], [366, 690]], S[0], 9);
      ink([[452, 588], [436, 640], [420, 704]], S[2], 11, .8);                 // 脖子上斜下来的那根筋
      tone([[560, 640], [600, 630], [624, 650], [604, 676], [570, 672]], S[1], 12);
    }));
  });
  const arm = () => paintTo('ar', [530, 360, 540, 400], () => {
    above(() => form([[560, 640], [590, 578], [636, 510], [682, 448], [712, 408], [738, 390], [764, 394], [760, 430], [796, 486], [786, 512], [752, 552], [712, 606], [676, 664], [650, 712], [596, 720], [562, 690]], S[1], () => {
      tone([[560, 640], [610, 540], [670, 450], [720, 396], [748, 420], [700, 480], [650, 556], [612, 630], [580, 650]], S[0], 14); tone([[800, 470], [752, 500], [702, 562], [660, 632], [626, 730], [700, 730], [820, 540]], S[2], 16); tone([[806, 500], [766, 530], [716, 592], [676, 660], [660, 720], [720, 700]], S[3], 11);
      tone([[540, 640], [570, 636], [596, 672], [600, 730], [540, 730]], S[2], 16); ink([[628, 566], [650, 600], [652, 640]], S[2], 7, .6);
    })); above(() => { ink([[564, 630], [557, 646], [558, 690], [590, 726]], S[2], 9); ink([[566, 634], [558, 654], [562, 694], [600, 726]], S[2], 9); });
    form([[712, 416], [730, 390], [762, 384], [806, 394], [866, 412], [920, 432], [964, 452], [968, 504], [918, 508], [860, 508], [812, 514], [776, 508], [738, 470]], S[1], () => {
      tone([[700, 410], [730, 376], [810, 380], [970, 440], [970, 466], [900, 448], [820, 432], [770, 424], [736, 434]], S[0], 12); tone([[752, 510], [790, 480], [850, 474], [920, 480], [980, 484], [980, 540], [760, 540]], S[2], 13); tone([[770, 520], [810, 500], [860, 492], [910, 500], [910, 526], [780, 530]], S[3], 8);
      ink([[728, 432], [744, 420], [760, 428]], S[2], 6, .85); ink([[770, 512], [784, 490], [806, 480]], S[3], 5, .8); ink([[800, 446], [860, 452], [930, 468]], S[2], 6, .45); tone([[936, 448], [948, 444], [956, 452], [946, 458]], S[0], 4);
    });
  });
  const hand = () => paintTo('hn', [890, 400, 180, 300], () => { g.translate(0, 20);
    finger([[956, 474], [940, 504], [934, 536], [938, 560]], [26, 23, 20, 15]);
    finger([[1022, 494], [1036, 526], [1036, 554], [1028, 576]], [21, 19, 17, 13], 1); finger([[1006, 506], [1020, 548], [1019, 584], [1010, 610]], [24, 22, 19, 14]); finger([[988, 516], [998, 562], [998, 608], [990, 640]], [25, 23, 20, 15]); finger([[968, 516], [972, 558], [970, 594], [962, 618]], [25, 23, 20, 15]);
    form([[944, 432], [974, 430], [1006, 442], [1028, 468], [1036, 500], [1024, 516], [1002, 526], [978, 532], [958, 526], [950, 504], [944, 482]], S[1], () => { tone([[936, 424], [980, 424], [1012, 446], [1000, 470], [972, 500], [956, 520], [950, 490]], S[0], 10); tone([[1010, 450], [1050, 470], [1050, 530], [1010, 530], [1014, 490]], S[2], 9); for (const p of [[[984, 470], [982, 494], [980, 516]], [[998, 466], [1002, 490], [1002, 512]], [[1010, 462], [1019, 482], [1022, 502]]]) ink(p, S[2], 4, .7); });
  });
  // 头和胳膊落在木沿上的影子
  const shade = () => paintTo('sh', [100, 220, 980, 460], () => { g.fillStyle = css(K.water, .13); for (let i = 0; i < 7; i++) { const s = 1 + i * .016, d = 14 + i * 3; inHead(() => { g.translate(-d * .7, d * .5); g.scale(s, s); g.fill(loop([[60, -100], [20, -134], [-40, -140], [-110, -112], [-144, -56], [-140, 10], [-110, 66], [-60, 70], [0, 0]])); }); g.fill(loop([[640, 540], [720, 420], [780, 410], [960, 446], [1030, 470], [1030, 500 + d * .4], [960, 496 + d], [800, 522 + d], [740, 570 + d]].map(([x, y]) => [x + d * .8, y + d * .5]))); } });
  const wet = (P, u, s, cuts) => { const c = css(M('amber', 'paper', .5)); cuts.forEach(([a, b], i) => ink(P.slice(a, b), c, 3.6, .45 + .4 * Math.sin(u * 1.3 + i * 2.1 + s))); };       // 贴着皮肤的一圈细亮线，断续
  // 中指尖碰着水：底下一小截倒影，一圈贴着指尖的亮
  function touch(u) { g.save(); g.lineCap = 'round'; for (let i = 0; i < 4; i++) { g.globalAlpha = .3 - i * .07; g.strokeStyle = S[3]; g.lineWidth = 15 - i * 3; g.beginPath(); g.moveTo(989 + Math.sin(u * 3 + i) * (1 + i), 668 + i * 11); g.lineTo(988 + Math.sin(u * 3 + i + 1) * (1 + i), 676 + i * 11); g.stroke(); } const c = css(M('amber', 'paper', .5)), a = .7 + .2 * Math.sin(u * 2.4); ink([[972, 668], [978, 675], [990, 678], [1002, 674], [1007, 667]], c, 3.6, a); ink([[962, 662], [964, 674], [976, 683]], c, 2.8, a * .6); g.restore(); }
  function bather(u) { const out = ss(1.4, 2.3, u) * ss(4.4, 3.3, u); g.save(); put(shade()); put(torso()); put(arm()); touch(u); put(hand()); put(head(Math.round(out * 4))); wet(LINE, u, .4, [[1, 5], [4, 8], [8, 12]]); g.restore(); }
  function warm() { shade(); torso(); arm(); hand(); for (let i = 0; i < 5; i++) head(i); }
  function snowing(u) {                                                        // 窗外飘着的雪，只在玻璃里看得见
    g.save(); g.beginPath(); for (const x of [-.8, -.3, .2]) [[x + .016, .1], [x + .484, .1], [x + .484, .9], [x + .016, .9]].forEach(([a, b], i) => { const q = P3([a, b, WALL]); i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); }); g.clip(); g.fillStyle = PAL.sh2;
    for (let i = 0; i < 60; i++) { const q = P3([-.7 + 1.4 * rnd(i, 1) + .015 * Math.sin(u * 1.4 + i), .12 + .5 * fract(rnd(i, 2) - u * (.12 + .06 * rnd(i, 3))), WALL + .02 + .1 * rnd(i, 4)]); g.globalAlpha = .3 + .35 * rnd(i, 5); g.beginPath(); g.ellipse(q[0], q[1], 3.5 + 5 * rnd(i, 6), 3 + 4 * rnd(i, 6), i, 0, TAU); g.fill(); } g.restore();
  }
  shot(2, {
    cam: () => VIEW.eye.map(v => v * 100),
    draw(u) {
      view3(VIEW); if (!wat) { place(); warm(); } if (!wat) for (let i = 0; i < 7; i++) water(u + i * .1); water(u); const R = bakeRoom(); g.drawImage(R, 0, 0); snowing(u); bather(u); paperGrain(.45);
    },
  });
})();
