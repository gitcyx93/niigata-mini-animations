// 第 3 镜：酒店里的天然黑汤。静帧：u = 2.6 秒
// 几乎正上方往下看。池沿、地面、窗、桶是逐像素追光线烘焙的一张；水、热气每帧算。
// 水：每个像素先算好「水面要歪多少，才会把灯（或窗）照进眼睛」，水圈歪到那个角度的地方就亮，所以反光是水圈自己找到的，不是描上去的线
// 热气：噪声铺在绕过人的流线坐标上，所以一缕一缕到了人跟前会自己分开
(() => {
  const {add, sub, mul, dot, norm} = v3;
  const VIEW = {eye: [.07, 2.02, -.84], at: [.015, 0, .02], fov: 41.5, roll: -9};
  const XL = -.405, ZB = .47, RIM = .1, RW = .2, WALL = .87;                 // 池子左沿、里沿的位置，沿高、沿宽，窗墙在哪
  const LAMP = [-1.0, 1.05, .2], WIN = [.75, .75, WALL], BKT = [-.275, RIM, ZB + .1, .098, .11];   // 桶：x、底、z、半径、高
  const SUN = [-.85, .55, -.2];

  // ---- 噪声 ----
  const NT = (() => { const a = new Float32Array(65536); let s = 9173; for (let i = 0; i < 65536; i++) { s = (s + 0x6D2B79F5) | 0; let q = Math.imul(s ^ (s >>> 15), 1 | s); q = (q + Math.imul(q ^ (q >>> 7), 61 | q)) ^ q; a[i] = ((q ^ (q >>> 14)) >>> 0) / 2147483648 - 1; } return a; })();
  function ns(x, y) { const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const a = (j & 255) << 8, b = (j + 1 & 255) << 8, p = i & 255, q = i + 1 & 255, m = NT[a | p], n = NT[b | p], c = m + (NT[a | q] - m) * u; return c + (n + (NT[b | q] - n) * u - c) * v; }
  const fbm = (x, y, o = 3) => { let s = 0, a = .5; for (let i = 0; i < o; i++) { s += a * ns(x, y); const t = x * 1.6 - y * 1.2 + 7.3; y = x * 1.2 + y * 1.6 + 3.1; x = t; a *= .5; } return s; };
  const ss = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
  const mx = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], C = c => hex(c).slice(0, 3);
  const K = {black: C(PAL.water), black2: C(PAL.water2), amber: C(PAL.amber), bark: C(PAL.bark), dark: C(PAL.clothSh), eve: C(PAL.eve), eve2: C(PAL.eve2), night: C(PAL.night), sh3: C(PAL.sh3), sh2: C(PAL.sh2), half: C(PAL.half), paper: C(PAL.paper), skinSh: C(PAL.skinSh), steel2: C(PAL.steel2)};
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  // 几档颜色，档和档之间是颗粒
  const step = (l, cols, gr) => { const n = cols.length - 1, x = clamp(l) * n, i = Math.min(n - 1, Math.floor(x)), f = ss(.3, .7, x - i + gr * .3); return mx(cols[i], cols[i + 1], f); };

  // ---- 人在水面上的切口：拿骨架的肩、胸在 y = 0 切一刀。水圈从这里推出去，人也只画到这条线 ----
  const SINK = -.138, FACE = Math.PI + .1;
  function cutOf(J) {
    const S = J.S, w = .97 * S, at = (o, B, x, y, z) => add(add(add(o, mul(B.r, x * w)), mul(B.u, y * S)), mul(B.f, z * w)), L = [[at(J.chest, J.C, -.105, .065, -.005), at(J.chest, J.C, .105, .065, -.005), .106], [at(J.chest, J.C, -.055, -.01, .025), at(J.chest, J.C, .055, -.01, .025), .116]];
    for (const s of ['L', 'R']) L.push([J.side[s].sho, v3.mix(J.side[s].sho, J.side[s].elb, .35), .079], [J.side[s].sho, J.side[s].elb, .05]);
    return (x, z) => { let k = 0; for (const [a, b, r] of L) { const d = sub(b, a), p = [x - a[0], -a[1], z - a[2]], h = clamp(dot(p, d) / dot(d, d)); k += Math.exp(-28 * (Math.hypot(p[0] - d[0] * h, p[1] - d[1] * h, p[2] - d[2] * h) - r * S)); } return -Math.log(k) / 28; };
  }
  let restD = null; const bodyD = (x, z) => (restD || (restD = cutOf(solvePerson({pose: 'soak', who: 'heroIndoor', at: [0, SINK, 0], face: FACE}))))(x, z);

  // ---- 池沿、地面、窗、桶 ----
  const rbox = (x, y, z, a, b, c, r) => { const X = Math.abs(x) - a + r, Y = Math.abs(y) - b + r, Z = Math.abs(z) - c + r; return Math.hypot(Math.max(X, 0), Math.max(Y, 0), Math.max(Z, 0)) + Math.min(0, Math.max(X, Y, Z)) - r; };
  const bucket = (x, y, z) => { const r = Math.hypot(x - BKT[0], z - BKT[2]), h = y - BKT[1], R = BKT[3] - .012 + .1 * h; const wall = Math.max(Math.abs(r - R) - .009, Math.abs(h - BKT[4] / 2) - BKT[4] / 2), wat = Math.max(r - R, Math.abs(h - .04) - .04), hoop = Math.hypot(r - R - .011, (h - .085) * .7) - .008; return Math.min(wall, hoop, wat); };
  const rims = (x, y, z) => Math.min(rbox(x - XL + RW / 2, y - RIM / 2 + .1, z - ZB + 2.5, RW / 2, RIM / 2 + .1, 2.5, .022), rbox(x - 1, y - RIM / 2 + .1, z - ZB - RW / 2, 2.6, RIM / 2 + .1, RW / 2, .022));
  const map = (x, y, z) => Math.min(rims(x, y, z), bucket(x, y, z), y + .0 - (x < XL - RW || z > ZB + RW ? .035 : -9));
  // 窗外：雪堆到窗台高，前后两道圆边，再往外就是夜
  const bank = x => { const p = (a, c, w, h) => h * Math.exp(-(((x - c) / w) ** 2)) + a; return [Math.max(p(.115, -.5, .15, .055), p(.12, -.1, .24, .04), p(.115, .46, .13, .06)) + .004 * ns(x * 14, 3), Math.max(p(.13, -.3, .1, .06), p(.15, .2, .13, .05), p(.13, .7, .2, .08)) + .004 * ns(x * 12, 8)]; };
  let room = null;
  function bakeRoom() {
    if (room) return room; const q = .75, w = W * q, h = H * q, c = canvas(w, h), x = c.getContext('2d'), im = x.createImageData(w, h), D = im.data;
    const wood = [mx(K.black, K.dark, .5), mx(K.dark, K.bark, .35), mx(K.bark, K.amber, .32), mx(K.skinSh, K.amber, .45), mx(K.amber, K.paper, .3)];
    const stone = [K.black, K.black2, mx(K.dark, K.steel2, .5), mx(K.steel2, K.bark, .6), mx(K.bark, K.amber, .45)];
    const snow = [K.eve2, K.eve, K.sh3, K.sh2, K.half];
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const d = ray3((i + .5) / q, (j + .5) / q), e = V3.eye, n = (j * w + i) * 4, gr = NT[(j * 379 + i * 7 + (i * j & 1023)) & 65535]; let t = (e[1] - .3) / -d[1], X, Y, Z, hit = 0, col;
      const tw = d[2] > 0 ? (WALL - e[2]) / d[2] : 99, t0 = -e[1] / d[1];
      for (let k = 0; k < 70; k++) { X = e[0] + d[0] * t; Y = e[1] + d[1] * t; Z = e[2] + d[2] * t; if (Y < 0 && X > XL && Z < ZB) break; const m = map(X, Y, Z); if (m < .0012) { hit = 1; break; } t += m * .85; if (t > tw) break; }
      if (t >= tw - .002 && tw < 99) {                                         // 窗墙
        const wx = e[0] + d[0] * tw, wy = e[1] + d[1] * tw, fr = wy < .11 || Math.abs(((wx + .29) % .62 + .62) % .62 - .31) > .29;
        if (fr) col = step(.2 + .22 * ss(.06, .11, wy) + .1 * ns(wx * 3, wy * 60), wood, gr);
        else {                                                                // 窗外：一堆雪，屋里的灯漏出去一点
          const [h1, h2] = bank(wx), a = h1 - wy, b = h2 - wy;
          col = a > 0 ? step(1.02 - a * 5 + .1 * fbm(wx * 9, wy * 14), snow, gr) : b > 0 ? step(.66 - b * 5 + .1 * fbm(wx * 9 + 4, wy * 14), snow, gr) : mx(K.night, K.eve2, .5 + .3 * ns(wx * 2, wy * 3));
        }
      } else if (hit) {
        const E = .003, N = norm([map(X + E, Y, Z) - map(X - E, Y, Z), map(X, Y + E, Z) - map(X, Y - E, Z), map(X, Y, Z + E) - map(X, Y, Z - E)]), L = sub(LAMP, [X, Y, Z]), r = Math.hypot(...L), l = mul(L, 1 / r); let sh = 1, ao = 0;
        for (let k = 0, s = .012; k < 22 && s < .7; k++) { const m = map(X + l[0] * s, Y + l[1] * s, Z + l[2] * s); sh = Math.min(sh, m * 9 / s); if (sh < .02) break; s += Math.max(.01, m); } sh = clamp(sh);
        for (let k = 1; k < 5; k++) ao += Math.max(0, k * .025 - map(X + N[0] * k * .025, Y + N[1] * k * .025, Z + N[2] * k * .025)); ao = clamp(1 - ao * 5);
        const isB = bucket(X, Y, Z) < .003, isR = !isB && rims(X, Y, Z) < .003; let I = (.1 + .9 * sh * Math.max(0, dot(N, l)) * 1.25 / (.35 + r * r)) * (.35 + .65 * ao);
        const back = Z > ZB && !(X < XL && Z < ZB), u = back ? X : Z, v = back ? Z - ZB : XL - X;
        if (isB) {
          const a = Math.atan2(Z - BKT[2], X - BKT[0]), rr = Math.hypot(X - BKT[0], Z - BKT[2]), hh = Y - BKT[1];
          if (rr < BKT[3] - .02 && hh < .085 && N[1] > .9) { col = mx(K.black, K.amber, .1 + .3 * ss(.05, .11, rr) + .25 * ss(.03, 0, Math.abs(rr - .055 - .01 * Math.sin(a * 3)))* ss(-.4, 1, Math.cos(a - 2.6))); }
          else { const st = a / TAU * 15, ed = Math.abs(fract(st) - .5) * 2; I *= .88 + .2 * rnd(Math.floor(st), 4); if (ed > .93) I *= .55; I += .07 * ns(st * 9, hh * 14); if (Math.abs(hh - .085) < .012 && rr > BKT[3] - .004) col = step(I * .8, [K.black, K.dark, K.bark, K.skinSh, K.amber], gr); else col = step(I * 1.25, wood, gr); }
        } else if (isR) {                                                     // 木沿：顺着长的木纹，几块板，湿的地方深
          const pl = Math.floor(v / .085), wv = v + .012 * fbm(u * 1.3, v * 4 + pl * 9), g1 = ns(u * 1.6 + pl * 13, wv * 170), g2 = ns(u * 5 + pl * 3, wv * 420), wet = ss(-.05, .25, fbm(u * 3.2, v * 9 + 4) + .22 * ss(.07, 0, v));
          I = I * (.94 + .1 * rnd(pl, back ? 3 : 5)) + .055 * g1 + .03 * g2; if (Math.abs(v - .085) < .0022 && N[1] > .8) I *= .45; I *= 1 - .34 * wet; col = step(I * 1.2, wood, gr);
          if (wet > .3) { const hv = norm(add(l, mul(d, -1))), sp = Math.pow(Math.max(0, dot(norm([N[0] + .06 * ns(u * 40, v * 40), N[1], N[2] + .06 * ns(u * 40 + 9, v * 40)]), hv)), 90); col = mx(col, mx(K.amber, K.paper, .4), .55 * sp * wet * sh); }
          if (Y < RIM - .03) col = mx(col, K.black, .75 * ss(RIM - .02, .0, Y));
        } else {                                                              // 石板地：湿的
          const a = X * .92 + Z * .1, b = Z + (Math.floor(a / .42) & 1) * .13, ga = Math.abs(fract(a / .42) - .5) * .42, gb = Math.abs(fract(b / .31) - .5) * .31, id = Math.floor(a / .42) * 7 + Math.floor(b / .31); I = I * (.62 + .22 * rnd(id, 2)) + .06 * fbm(X * 16, Z * 16); if (ga > .206 || gb > .151) I *= .5; col = step(I, stone, gr);
        }
      } else { D[n + 3] = 0; continue; }
      D[n] = col[0]; D[n + 1] = col[1]; D[n + 2] = col[2]; D[n + 3] = 255;
    }
    x.putImageData(im, 0, 0); return room = (() => { const f = canvas(W, H), y = f.getContext('2d'); y.imageSmoothingQuality = 'high'; y.drawImage(c, 0, 0, W, H); return f; })();
  }

  // ---- 黑水 ----
  const WS = .5, WW = W * WS, WH = H * WS, ND = 2048, DMAX = 2; let wat = null;
  function bakeWater() {
    if (wat) return wat; const N = WW * WH, F = () => new Float32Array(N), o = {base: new Float32Array(N * 3), qx: F(), qz: F(), cx: F(), cz: F(), nx: F(), nz: F(), di: new Uint16Array(N), m1: F(), m2: F(), fw: F(), fc: F(), idx: [], im: null, c: canvas(WW, WH)}, e = V3.eye;
    for (let j = 0; j < WH; j++) for (let i = 0; i < WW; i++) {
      const d = ray3((i + .5) / WS, (j + .5) / WS), n = j * WW + i, t = -e[1] / d[1], x = e[0] + d[0] * t, z = e[2] + d[2] * t; if (d[1] > -.05 || x < XL - .1 || z > ZB + .1) continue;
      o.idx.push(n); const p = [x, 0, z], E = norm(sub(e, p)), need = L => { const v = sub(L, p), r = Math.hypot(...v), a = add(E, mul(v, 1 / r)); return [-a[0] / a[1], -a[2] / a[1], r]; }, a = need(LAMP), b = need(WIN);
      o.qx[n] = a[0]; o.qz[n] = a[1]; o.cx[n] = b[0]; o.cz[n] = b[1]; o.fw[n] = 1 / (.55 + .5 * a[2] * a[2]); o.fc[n] = 1 / (.6 + .4 * b[2] * b[2]);
      const dd = bodyD(x, z) + .014 * fbm(x * 3, z * 3) , ex = (bodyD(x + .004, z) - bodyD(x - .004, z)) / .008, ez = (bodyD(x, z + .004) - bodyD(x, z - .004)) / .008; o.nx[n] = ex; o.nz[n] = ez; o.di[n] = clamp(dd / DMAX) * (ND - 1);
      o.m1[n] = fbm(x * 2.1, z * 3.3, 3); o.m2[n] = fbm(x * 2.1 + 40, z * 3.3 + 9, 3);
      // 浅处透出茶色：贴着池壁有一级矮台阶，越深越快黑下去；身边也透一圈，是水下的肩膀
      const ed = -Math.log(Math.exp(-30 * (x - XL)) + Math.exp(-30 * (ZB - z))) / 30 + .05 * fbm(x * 5, z * 5), gr = NT[(j * 379 + i * 7 + (i * j & 1023)) & 65535], dep = .03 + 1.5 * Math.max(0, ed) + .12 * fbm(x * 7 + 3, z * 7), lampy = 1 / (.5 + .8 * a[2] * a[2]);
      let s = Math.exp(-dep * 9) * lampy * 1.05 * (1 + .25 * ns(x * 30, z * 30)) + .85 * Math.exp(-Math.max(0, dd) * 15) * lampy + .055 * (1 + fbm(x * 1.5, z * 1.5)) * lampy; s = clamp(s + gr * .012);
      const col = s < .3 ? mx(mx(K.black, K.black2, .3), mx(K.black, mx(K.skinSh, K.amber, .4), .4), ss(0, .3, s)) : mx(mx(K.black, mx(K.skinSh, K.amber, .4), .4), K.amber, ss(.3, 1, s) * .8); o.base.set(col, n * 3);
    }
    o.idx = Int32Array.from(o.idx); o.im = o.c.getContext('2d').createImageData(WW, WH); return wat = o;
  }
  const TAB = new Float32Array(ND), EXPT = Float32Array.from({length: 1024}, (_, i) => Math.exp(-i / 128));
  function water(u) {
    const o = bakeWater(), D = new Uint32Array(o.im.data.buffer), {idx, base, qx, qz, cx, cz, nx, nz, di, m1, m2, fw, fc} = o;
    // 呼一口气推出三四圈，圈和圈之间慢慢拉开、变矮
    for (let i = 0; i < ND; i++) { const d = i / ND * DMAX, ph = d / (.092 + .03 * d) - u * 1.35, pk = .35 + .65 * Math.pow(.5 + .5 * Math.cos((d - .21 * u) * TAU / .84 + .9), 1.2); TAB[i] = .3 * Math.exp(-d / .62) * ss(0, .03, d) * pk * (Math.sin(ph * TAU) + .42 * Math.sin(2 * ph * TAU + .6) + .16 * Math.sin(3 * ph * TAU + 1.2)); }
    const c1 = Math.cos(u * .9) * .06, c2 = Math.sin(u * .9) * .06, c3 = Math.cos(u * .7 + 2) * .06, c4 = Math.sin(u * .7 + 2) * .06, [ar, ag, ab] = mx(K.amber, K.paper, .12), [br, bg, bb] = K.sh3;
    for (let k = 0; k < idx.length; k++) {
      const n = idx[k], s = TAB[di[n]] * (1 + 1.5 * m1[n]), sx = -s * nx[n] + m1[n] * c1 + m2[n] * c2, sz = -s * nz[n] + m2[n] * c3 + m1[n] * c4, x = sx - qx[n], z = sz - qz[n], a = x * x + z * z, x2 = sx - cx[n], z2 = sz - cz[n], b = x2 * x2 + z2 * z2;
      const i1 = a * 128 / .0045 | 0, i2 = a * 128 / .034 | 0, i3 = b * 128 / .03 | 0, tl = -s * (nx[n] * qx[n] + nz[n] * qz[n]), w = ((i1 < 1024 ? EXPT[i1] * .7 : 0) + (i2 < 1024 ? EXPT[i2] * .34 : 0) + (tl > .015 ? tl < .1 ? (tl - .015) * (tl - .015) * 125 : .9 : 0)) * fw[n], c = (i3 < 1024 ? EXPT[i3] * .34 : 0) * fc[n], m = n * 3, W1 = w > .9 ? .9 : w;
      const r = base[m] + (ar - base[m]) * W1 + br * c, gg = base[m + 1] + (ag - base[m + 1]) * W1 + bg * c, bl = base[m + 2] + (ab - base[m + 2]) * W1 + bb * c;
      D[n] = 0xff000000 | (bl > 255 ? 255 : bl) << 16 | (gg > 255 ? 255 : gg) << 8 | (r > 255 ? 255 : r);
    }
    o.c.getContext('2d').putImageData(o.im, 0, 0); g.drawImage(o.c, 0, 0, W, H);
  }

  // ---- 热气 ----
  const SS = 1 / 6, SW = W * SS, SH = H * SS; let stm = null;
  function steam(u) {
    if (!stm) {
      const N = SW * SH, o = stm = {a: new Float32Array(N), b: new Float32Array(N), k: new Float32Array(N), w: new Float32Array(N), c: canvas(SW, SH)}; o.im = o.c.getContext('2d').createImageData(SW, SH);
      const h = P3([0, .12, .06]), R = .25 * h[3], bk = P3([BKT[0], .2, BKT[2]]);
      for (let j = 0; j < SH; j++) for (let i = 0; i < SW; i++) {
        const n = j * SW + i, X = i / SS - h[0], Y = (j / SS - h[1]) * .82, r2 = Math.max(X * X + Y * Y, R * R * .3), q = R * R / r2, r = Math.sqrt(X * X + Y * Y) / R;
        o.a[n] = X * (1 + q) / 1000; o.b[n] = Y * (1 - Math.min(q, 1)) / 1000;           // 绕圆柱的流线
        const y = j / SS; o.k[n] = (1 - .75 * ss(230, 110, Math.hypot(i / SS - bk[0], y - bk[1]))) * (.25 + .75 * ss(120, 330, y + i / SS * .1)) * ss(.75, 1.35, r) * (.55 + .45 * ss(1100, 300, y)) * (1 - .62 * ss(1180, 1330, y) * ss(1720, 1560, y)); o.w[n] = ss(900, 0, Math.hypot(i / SS + 60, j / SS - 560));
      }
    }
    const o = stm, D = o.im.data, A = mx(K.half, K.paper, .4), B = mx(K.amber, K.paper, .72);
    for (let n = 0; n < o.a.length; n++) {
      const k = o.k[n]; if (k < .01) { D[n * 4 + 3] = 0; continue; } const x = o.a[n] - u * .055, y = o.b[n], wx = ns(x * 2.2 + 3, y * 3.4 + u * .05), yy = y + .075 * wx + .02 * ns(x * 6, y * 7 - u * .12);
      const big = ss(-.22, .5, fbm(x * 1.2 + 11, yy * 4.2, 2) + .1), rg = 1 - Math.abs(ns(x * 1.8 + 5, yy * 9 + 2)) * 2.6, f1 = .5 + .8 * ns(x * 1.6, yy * 13 + 5), f2 = .5 + .8 * ns(x * 4.6 + 9, yy * 27), v = big * (.09 + .95 * (f1 > 0 ? f1 * f1 : 0) * (.35 + 1.0 * (f2 > 0 ? f2 : 0)) + .42 * (rg > 0 ? rg * rg : 0) * (.3 + (f2 > 0 ? f2 : 0))) * k, w = o.w[n], m = n * 4;
      D[m] = A[0] + (B[0] - A[0]) * w; D[m + 1] = A[1] + (B[1] - A[1]) * w; D[m + 2] = A[2] + (B[2] - A[2]) * w; D[m + 3] = Math.min(215, v * 235);
    }
    o.c.getContext('2d').putImageData(o.im, 0, 0); g.drawImage(o.c, 0, 0, W, H);
  }

  // 呼吸：吸气时肩膀浮起来一点、头再仰一点，呼气时沉下去、嘴张圆
  function bather(u) {
    const b = .5 - .5 * Math.cos(clamp((u - .2) / 3.8) * TAU), out = ss(1.6, 2.4, u) * ss(4.4, 3.4, u);
    return {pose: 'soak', who: 'heroIndoor', at: [0, SINK + .012 * b, 0], face: FACE, clipY: -.2, sun: SUN, mood: {...MOODS.relax, open: .1 + .24 * out, wide: .8 - .3 * out, brow: .35 + .3 * out}, tone: {lit: PAL.amber, k: .24, shade: PAL.clothSh, s: .3}};
  }
  const line = (ps, c, wd) => { g.strokeStyle = c; g.lineCap = g.lineJoin = 'round'; g.lineWidth = wd; g.beginPath(); ps.forEach((p, i) => { const q = P3(p); i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); }); g.stroke(); };
  let edge = null;
  function snowing(u) {                                                       // 窗外飘着的雪，只在玻璃里看得见
    g.save(); g.beginPath(); for (const x of [-.89, -.27, .35]) [[x, .11], [x + .58, .11], [x + .58, .9], [x, .9]].forEach(([a, b], i) => { const q = P3([a, b, WALL]); i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); }); g.clip(); g.fillStyle = PAL.half;
    for (let i = 0; i < 90; i++) { const q = P3([-.9 + 1.9 * rnd(i, 1) + .02 * Math.sin(u * 1.4 + i), .1 + .3 * fract(rnd(i, 2) - u * (.18 + .08 * rnd(i, 3))), WALL + .02 + .1 * rnd(i, 4)]); g.globalAlpha = .5 + .45 * rnd(i, 5); g.beginPath(); g.ellipse(q[0], q[1], 2.2 + 3 * rnd(i, 6), 2 + 2.2 * rnd(i, 7), i, 0, TAU); g.fill(); } g.restore();
  }
  function person(u) {
    const o = bather(u), J = solvePerson(o), D = cutOf(J), ps = [];
    // 近镜头这一侧的水线，从左肩外到右肩外
    const low = x => { let m = 9, zz = 0; for (let z = -.12; z < .12; z += .01) { const d = D(x, z); if (d < m) { m = d; zz = z; } } return [m, zz]; }, end = e => { let a = .1, b = .45; for (let k = 0; k < 12; k++) { const m = (a + b) / 2; low(m * e)[0] < 0 ? a = m : b = m; } return [a * e, low(a * e)[1]]; }, [xl, zl] = end(-1), [xr, zr] = end(1);
    for (let i = 0; i <= 64; i++) { const k = .5 - .5 * Math.cos(i / 64 * Math.PI), x = lerp(xl, xr, k), zt = lerp(zl, zr, k); let a = -.4, b = low(x)[1]; for (let n = 0; n < 11; n++) { const m = (a + b) / 2; D(x, m) < 0 ? b = m : a = m; } ps.push([x, 0, Math.min(b, zt + .03) + .002 * Math.sin(x * 37 + u * 2)]); }
    const q = ps.map(P3); g.save(); g.beginPath(); q.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); { const a = q[0], b = q[64]; g.quadraticCurveTo(b[0] + 12, b[1] - 48, b[0] - 34, b[1] - 84); g.lineTo(b[0] - 34, 0); g.lineTo(a[0] + 34, 0); g.lineTo(a[0] + 34, a[1] - 84); g.quadraticCurveTo(a[0] - 12, a[1] - 48, a[0], a[1]); } g.closePath(); g.clip(); drawPerson(o);
    for (const [w, a] of [[46, .16], [26, .22], [12, .4]]) { g.globalAlpha = a; line(ps.slice(8, -8), PAL.skinSh, w); } g.restore();
    // 水贴着皮肤往上爬的一线：靠灯那边亮，另一边暗
    const wet = ps.slice(4, -4), cut = Math.round(wet.length * .62), up = (l, e) => l.map(p => [p[0], 0, p[2] - e]);
    g.globalAlpha = .35; line(up(wet, .0065), PAL.amber, 3); g.globalAlpha = .8; line(up(wet.slice(3, cut), .0065), mixc(K.amber, K.paper, .25), 2.6); g.globalAlpha = 1;
    // 毛巾是叠起来的：侧面看得见几层折边；几根湿头发贴在额头和鬓角
    const k = J.hs, h = (x, y, z) => add(J.head, add(add(mul(J.B.r, x * k), mul(J.B.u, y * k)), mul(J.B.f, z * k))), bow = (y, z, a, n = 33) => Array.from({length: n}, (_, i) => { const x = -1 + 2 * i / (n - 1); return h(x * a, y + .0022 * Math.sin(i * .27 + y * 90), z - .012 * x * x * x * x); });
    const soft = mixc(K.sh2, K.skinSh, .35), px = k * P3(J.head)[3];
    line(bow(.108, .064, .074), soft, .0032 * px); line(bow(.124, .067, .078), soft, .0022 * px); line(bow(.142, .057, .07), mixc(K.sh2, K.paper, .45), .0022 * px);
    const hair = mixc(K.dark, K.skinSh, .3); for (const [x, l, b, w] of [[-.034, .03, -.01, .0046], [-.022, .018, .006, .0034], [.046, .034, .011, .0048], [.058, .022, .005, .0034]]) { const y = .07 - 3 * x * x + .004, f = (x, y) => h(x, y, Math.sqrt(Math.max(0, .1065 ** 2 - x * x - y * y))); line([0, .3, .6, .85, 1].map(q => f(x + b * q * q, y - l * q)), hair, w * px); }
  }
  shot(2, {
    cam: () => VIEW.eye.map(v => v * 100),
    draw(u) {
      view3(VIEW); if (!edge) edge = [Math.ceil(Math.max(P3([XL, 0, ZB])[1], P3([.6, 0, ZB])[1])) + 6, Math.ceil(Math.max(P3([XL, 0, ZB])[0], P3([XL, 0, -.9])[0])) + 6];
      water(u); const R = bakeRoom(), [ey, ex] = edge; g.drawImage(R, 0, 0, W, ey, 0, 0, W, ey); g.drawImage(R, 0, ey, ex, H - ey, 0, ey, ex, H - ey); snowing(u);
      line([[XL, 0, -1], [XL, 0, ZB], [1, 0, ZB]], PAL.water, 5); for (let i = 0; i < 24; i++) { const f = i / 24; g.globalAlpha = .75 * (1 - f) * (.6 + .4 * Math.sin(i * 1.7 + u)); line([[XL + .004, 0, ZB - .004 - f], [XL + .004, 0, ZB - .004 - f - 1 / 24]], PAL.amber, 2); line([[XL + f * .7, 0, ZB - .004], [XL + (f + 1 / 24) * .7, 0, ZB - .004]], PAL.amber, 2); } g.globalAlpha = 1;
      person(u); steam(u); paperGrain(.45);
    },
  });
})();
