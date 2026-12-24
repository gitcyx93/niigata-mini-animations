// 第 6 镜：清津峡，光之隧道
// 静帧：u = 2.2 秒
// 隧道、岩壁、金属板映的光、水里的倒影都是一条条视线追出来的，不是贴上去的：
//   整条隧道当成上下对称的圆筒来追（水面以下就是倒影），烘焙一张；水面每帧按水圈的坡度去挪着取这张图。
//   人的倒影：镜头翻到水面以下再画一遍，上下翻过来，和隧道的倒影合在一起，再一起被水圈打碎。
(() => {
  const EYE = [.02, .66, 0], R = 2.2, ZM = 12.3, LX = -.62, LY = .075, LZ = 7.4;          // 眼睛；隧道半径、洞口多远；左边石台的边、高、到哪为止
  const TOUCH = [-.3, 0, 2.62], T0 = 1.15, SUN = [.8, .34, .5];                            // 指尖点水的地方、那一刻；洞口的雪光照到人身上的方向
  const VIEW = {eye: EYE, at: [-.8, .28, 9], fov: 56}, Q = .6, TOP = 420, QW = W * Q, QH = H * Q;
  const cache = {}, keep = (k, f) => cache[k] || (cache[k] = f());
  const canvas = (w, h, cpu) => { const c = document.createElement('canvas'); c.width = w; c.height = h; c.x = c.getContext('2d', {willReadFrequently: !!cpu}); return c; };
  const rgb = c => c[0] === '#' ? hex(c).slice(0, 3) : c.match(/[\d.]+/g).map(Number), mx = (a, b, k) => rgb(fMix(a, b, k));
  const sst = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };

  // ---- 噪声 ----
  const NT = new Float32Array(65536); for (let i = 0; i < 65536; i++) NT[i] = rnd(i * .137, i * .0071) * 2 - 1;
  const ns = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u *= u * (3 - 2 * u); v *= v * (3 - 2 * v); const a = (j & 255) << 8, b = (j + 1 & 255) << 8, p = i & 255, q = i + 1 & 255, m = NT[a | p], n = NT[b | p], c = m + (NT[a | q] - m) * u; return c + (n + (NT[b | q] - n) * u - c) * v; };
  const fbm = (x, y) => ns(x, y) * .55 + ns(x * 2.1 + 7, y * 2.1 + 3) * .28 + ns(x * 4.3 + 1, y * 4.3 + 9) * .17;

  // ---- 洞外：V 形峡谷，画成一张「朝哪个方向看到什么」的图。横 X = dx/dz，竖 Y = dy/dz ----
  const VX = .19, V0 = -.06, V1 = .15, VS = 2100, VW = Math.round(2 * VX * VS), VH = Math.round((V1 - V0) * VS);
  const ROCK = [rgb(PAL.paper), rgb(PAL.half), rgb(PAL.sh1), rgb(PAL.sh2), rgb(PAL.steel), mx(PAL.steel, PAL.steel2, .6)];
  function valley(X, Y) {                                        // 返回 0（纸）到 5（最暗的岩石）
    // 近处两面岩壁不对称：左边陡、近、往外鼓；右边矮一点、往后退，坡更缓。wall 是离岩壁边缘多远，越大越近
    const y = Y + .034, big = ns(Y * 13, 3) * .55 + ns(Y * 31, 8) * .28 + ns(Y * 75, 5) * .1;
    const jag = (n, k) => { const a = Y * n + .4 * ns(X * 60, k), i = Math.floor(a); return rnd(i, k) + (rnd(i + 1, k) - rnd(i, k)) * sst(.72, 1, a - i) - .5; };      // 岩壁的边一阶一阶地退
    const wl = -.004 - X - y * .34, wr = X - .034 - y * .62 + 1.1 * y * y, pl = wl - .011 * big - .012 * jag(46, 3) - .005 * jag(120, 5), pr = wr - .012 * ns(Y * 17, 21) - .013 * jag(38, 8) - .005 * jag(110, 9);
    const floor = .012 + .007 * ns(X * 33, 2) + .02 * sst(.05, .17, Math.abs(X - .01));                                       // 谷底的雪往两边壁脚上爬
    if (y < floor) { const f = fbm(X * 38, y * 150), str = Math.abs(X - .014 - .02 * ns(y * 90, 4) - y * .5); if (str < .0105 * Math.sqrt(1 - y / floor) + .0015 * ns(y * 300, 9)) return 2.9 + .8 * f; return .5 + 1.5 * sst(-.05, .32, f) + .5 * sst(.7, 1, y / floor); }
    if (pl > 0 || pr > 0) return cliff(pl > 0 ? pl : pr, pl > 0 ? wl : wr, Y, pl > 0 ? 0 : 1);
    // 往里退的两道山嘴：一道从右边伸出来，更远一道从左边伸出来，越远越淡
    const a = X - .006 - (y * .5 + .01 * ns(Y * 40, 31)); if (a > 0 && y < .078 + a * .75 + .008 * ns(X * 90, 6)) return spur(X, Y, a, 1.75, .078 + a * .75 - y, 11);
    const b = .022 - X - (y * .42 + .009 * ns(Y * 45, 37)); if (b > 0 && y < .092 + b * .5 + .007 * ns(X * 80, 9)) return spur(X, Y, b, 1.15, .092 + b * .5 - y, 17);
    const m = .098 + .02 * ns(X * 24 + 4, 1) + .012 * ns(X * 70, 2) + .1 * X, d = m - y; if (d > 0) return .95 + .5 * sst(.0, .3, ns(X * 60 + d * 70, d * 45)) * sst(0, .02, d);      // 最远的雪山
    return .3 + .55 * sst(.06, .3, Y) + .22 * fbm(X * 9, Y * 14);
  }
  // 远的山嘴：只有淡淡的岩棱和雪，细节越远越少
  function spur(X, Y, p, tone, under, seed) { if (under < .006 + .005 * ns(X * 130, seed)) return .15; const n = ns(X * 150 + Y * 30, Y * 48 + seed) * .6 + ns(X * 330, Y * 110 + seed) * .4; return n > .22 ? .35 : tone + n * .7 + .35 * sst(.02, 0, p); }
  // 柱状节理：石柱成束，粗细不一，顺着同一个方向慢慢弯；一束和一束之间有错层；断口高低不齐，雪积在断口上往下挂
  function cliff(p, base, Y, side) {
    const bend = side ? .10 * Y + .55 * Y * Y : .16 * Y - .5 * Y * Y, l = Math.max(.001, base + .03 + bend + .003 * ns(Y * 14, side * 7)), q = Math.log(l + .05) * (side ? 7.4 : 6.4) + side * 40;
    const bq = q * .3 + .32 * ns(q * .5, 50), bi = Math.floor(bq), bf = bq - bi, c = q * 1.75 + .42 * ns(q * 1.15, 60 + bi) + .3 * ns(q * 2.9, 61) + rnd(bi, 4), i = Math.floor(c), f = c - i, sc = l + .05;      // bi 第几束，i 第几根
    const yy = (Y + .1) / (sc * .34) + rnd(bi, side + 2) * 7 + .2 * (rnd(i, 7) - .5) + .24 * (rnd(i >> 1, 9) - .5) + .1 * ns(q * 1.2, 5), j = Math.floor(yy), fy = yy - j, k = rnd(bi * 5 + side, j);
    // 雪：断口的台阶上厚，边是软的，底下一条条往下挂
    const soft = .5 + .5 * ns(q * 2.1 + j * 3, 70), thick = k > .3 ? (.09 + .26 * k) * soft + .05 * ns(q * 6, j) : .035 * soft, hang = k > .3 && rnd(bi * 5 + side, j + 1) > .3 ? Math.max(0, ns(q * 4.3, 80 + j)) * .15 + .015 : 0;
    const patch = ns(q * .75 + 9, Y * 20 + side * 5) * .7 + ns(q * 2.6, Y * 62) * .34 + ns(q * 7, Y * 150) * .16; let far = sst(.05, 0, p);
    if (fy < thick || fy > 1 - hang || patch > .46) { const e = fy < thick ? (thick - fy) / .06 : fy > 1 - hang ? (fy - 1 + hang) / .05 : (patch - .46) / .07; return (side ? .55 : .2) + .9 * sst(1, 0, e) + (side && f < .25 ? .3 : 0); }
    const small = yy * 3.3 + rnd(i, 12) * 3, sj = Math.floor(small), t0 = rnd(i, sj) * 1.1 + rnd(bi, 15) * .8 - .3, split = .3 + .35 * rnd(i, 20);      // 一根柱子上再断成几截
    let t = (side ? f < split ? 2.1 : 3.3 : f < split ? 3.7 : 2.3) + t0 + .35 * ns(q * 9, Y * 160); if (f < .07) t += .9; if (small - sj < .07 && rnd(i, sj + 3) > .45) t += 1.1; if (bf < .05) t = 4.7; t += .6 * sst(.12, 0, fy - thick) * (thick > .06 ? 1 : 0);
    return lerp(t, 1.9 + (t - 3) * .3, far * .75);
  }
  const valleyTex = () => keep('valley', () => {
    const d = new Float32Array(VW * VH * 3); for (let j = 0, n = 0; j < VH; j++) for (let i = 0; i < VW; i++, n += 3) {
      const x = i / VS - VX, y = V1 - j / VS; for (let q = 0; q < 2; q++) { let t = valley(x + q * .5 / VS, y - q * .5 / VS); t = clamp(t + NT[(n * 7 + q * 331) & 65535] * .16, 0, 4.999); let k = t | 0, f = clamp((t - k - .5) / .3 + .5); const a = ROCK[k], b = ROCK[k + 1]; for (let e = 0; e < 3; e++) d[n + e] += (a[e] + (b[e] - a[e]) * f) / 2; }
    } return d; });
  const px = [0, 0, 0];
  function look(X, Y) { const d = valleyTex(), i = clamp((X + VX) * VS | 0, 0, VW - 1), j = clamp((V1 - Y) * VS | 0, 0, VH - 1), n = (j * VW + i) * 3; px[0] = d[n]; px[1] = d[n + 1]; px[2] = d[n + 2]; }

  // 金属板里映出来的洞外是糊的：把峡谷缩成很小的一张，只剩大块的亮暗
  const GX = .34, G0 = -.12, G1 = .36, GN = .019, LUM = ROCK.map(c => c[0] * .3 + c[1] * .5 + c[2] * .2);
  const soft = () => keep('soft', () => { const w = Math.ceil(2 * GX / GN) + 1, h = Math.ceil((G1 - G0) / GN) + 1, o = new Float32Array(w * h); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { let s = 0; for (let b = -4; b < 5; b++) for (let a = -4; a < 5; a++) { const t = clamp(valley(i * GN - GX + a * GN / 4.5, G1 - j * GN + b * GN / 4.5), 0, 4.999), k = t | 0; s += lerp(LUM[k], LUM[k + 1], t - k); } o[j * w + i] = s / 81; } return {o, w, h}; });
  function glow(X, Y) { const {o, w, h} = soft(), i = clamp((X + GX) / GN, 0, w - 1.01), j = clamp((G1 - Y) / GN, 0, h - 1.01), a = i | 0, b = j | 0, u = i - a, v = j - b, m = b * w + a; px[0] = px[1] = px[2] = lerp(lerp(o[m], o[m + 1], u), lerp(o[m + w], o[m + w + 1], u), v); }

  // ---- 隧道：金属板一块块往里凹，还有点起伏 ----
  const NA = 11, PZ = 1.25, STEEL = [PAL.valley, fMix(PAL.valley, PAL.steel, .5), PAL.steel, fMix(PAL.steel, PAL.steel2, .55), PAL.steel2, fMix(PAL.steel2, PAL.clothSh, .6), PAL.clothSh].map(rgb);
  const out = [0, 0, 0];
  // 石台上的雪：靴子带进来的一摊，正在化；靠洞口那头是风吹进来的。返回厚度（米），边是塌的
  const drift = (x, z) => { const n = .55 * ns(x * 8 + 3, z * 7) + .22 * ns(x * 15, z * 14 + 4) + .06 * ns(x * 40, z * 36), a = 1 - Math.hypot((x + .86) / .24, (z - 1.93) / .24), b = 1 - Math.hypot((x + .72) / .07, (z - 2.12) / .06), c = (z - 5.6) / 1.6 - (x + 2.1) * .25; return .05 * sst(-.02, 1.1, Math.max(a, b * .5, c * .7) + n * .75); };
  function trace(ox, oy, oz, dx, dy, dz, seed) {
    let hit = 0, gain = 1, first = 0, seam = 0; out[8] = 0;
    for (; hit < 3; hit++) {
      // 石台（上下对称的一条）
      if (hit === 0) { let best = 1e9, top = 0; const s = oy > 0 ? 1 : -1, t1 = (s * LY - oy) / dy, t2 = (LX + .012 * ns(0, 0) - ox) / dx;
        if (t1 > 0) { const x = ox + t1 * dx, z = oz + t1 * dz; if (x < LX && z < LZ) { best = t1; top = 1; } } if (t2 > 0) { const y = oy + t2 * dy, z = oz + t2 * dz; if (Math.abs(y) < LY && z < LZ && t2 < best) { best = t2; top = 0; } }
        if (best < 1e9) { const x = ox + best * dx, y = oy + best * dy, z = oz + best * dz; if (x * x + y * y < R * R) { out[3] = 1; out[4] = x; out[5] = y; out[6] = z; const n = fbm(x * 5, z * 2.4), g0 = ns(x * 60, z * 46);
          let t = top ? 3.9 - 2.6 * sst(3, 7.2, z) - 1.2 * sst(.1, .42, n) * sst(1, 5, z) + .3 * g0 + .5 * n : 5.1 - 1.2 * sst(3, 7, z); if (top) { const h = drift(x, z); if (h > .0006) { const e = .012, gx = (drift(x + e, z) - h) / e, gz = (drift(x, z + e) - h) / e; out[8] = 1; return lerp(4.1, 2, sst(2.4, 6.5, z)) + (gx * 3 + gz * 2) * lerp(.45, 1, sst(2, 5, z)) + sst(.005, 0, h) * .8; } }
          if (top && x > LX - .02) t -= 1; if (top && Math.abs((z % 1.5) - .75) < .008) t += 1; return t; } } }
      const A = dx * dx + dy * dy, Bq = ox * dx + oy * dy, C = ox * ox + oy * oy - R * R, t = (-Bq + Math.sqrt(Math.max(0, Bq * Bq - A * C))) / A, z = oz + t * dz;
      if (dz > 0 && z > ZM) { const te = (ZM - oz) / dz, y = oy + te * dy; const Y = (y + dy / dz * 1.5) * (y < 0 ? -1 : 1) / (ZM + 1.5) - .034; if (hit) glow((ox + te * dx + dx / dz * 1.5) / (ZM + 1.5), Y); else look((ox + te * dx + dx / dz * 1.5) / (ZM + 1.5), Y); out[0] = px[0]; out[1] = px[1]; out[2] = px[2]; out[3] = hit === 0 ? 2 : 3; out[7] = gain; return first + hit * .5; }
      const x = ox + t * dx, y = oy + t * dy; if (hit === 0) out[3] = 0;
      const a = Math.atan2(Math.abs(y), x) / Math.PI * NA, ai = Math.floor(a), zz = z / PZ + (ai & 1) * .5, zi = Math.floor(zz), fa = a - ai - .5, fz = zz - zi - .5, sy = y < 0 ? -1 : 1;
      if (hit === 0) { first = 0; if (z > ZM - .22) return 5.6 - 1.6 * sst(.12, 0, ZM - z); seam = Math.abs(fa) > .492 - 0 || Math.abs(fz) > .4925 ? 1 : 0; if (seam) return 5.7; }
      gain *= .86; const ti = rnd(ai, zi) - .5, tj = rnd(zi, ai + 3) - .5;
      // 法线：朝轴心，再加上板子的凹、每块装得不太平、和敲出来的起伏
      let wa = fa * .2 + ti * .07 + .055 * ns(a * 1.5 + 11, z * 1.3) + .012 * ns(a * 4, z * 3), wz = fz * .2 + tj * .06 + .06 * ns(a * 1.3, z * 1.5 + 40) + .012 * ns(a * 4 + 5, z * 3.4);
      const ux = x / R, uy = y / R; let nx = -ux + uy * wa * sy, ny = -uy - ux * wa * sy, nz = wz; const l = 1 / Math.hypot(nx, ny, nz); nx *= l; ny *= l; nz *= l;
      const dn = 2 * (dx * nx + dy * ny + dz * nz); dx -= dn * nx; dy -= dn * ny; dz -= dn * nz; ox = x * .9995; oy = y * .9995; oz = z; if (hit === 0) first = 3.2 * (1 - sst(1, 9.5, z)); if (dz < -.05 && hit > 0) break;
    }
    out[7] = gain; return clamp(5.7 - 1.5 * sst(2, 11, oz) + .25 * ns(ox * 3, oz * 2), 3.2, 6);
  }
  const SOLID = 1, OUT = 2, SPEC = 3;
  // 整张烘焙：S 是上下对称的隧道（水面当作没有），D 是盖在水上面的那部分（水的地方透明）
  const world = () => keep('world', () => {
    view3(VIEW); let kind = new Int16Array(W), last = 0; const S = canvas(W, H), D = canvas(W, H), a = S.x.createImageData(W, H), b = D.x.createImageData(W, H), [ex, ey, ez] = EYE, N = 2;      // 钢板里面一个像素追一条就够（本来就有颗粒），缝、边、洞外才追两条
    for (let j = 0, n = 0; j < H; j++) for (let i = 0; i < W; i++, n += 4) {
      let r = 0, gg = 0, bb = 0, wet = 0, m = 0; for (let q = 0; q < N; q++) {
        const d = ray3(i + .25 + q * .5, j + .25 + (q * .5 + .25) % 1); const t = trace(ex, ey, ez, d[0], d[1], d[2]); let c; if (q === 0) { const k = out[3] === SOLID ? 1 + (out[5] > 0 ? 1 : 0) + (out[8] ? 2 : 0) : out[3] === OUT ? 9 : t === 5.7 ? 8 : 0; m = k > 7 || k === 1 && kind[i] !== 1 || k !== last || k !== kind[i] || kind[Math.min(W - 1, i + 1)] !== k ? 2 : 1; kind[i] = last = k; }
        const land = out[3] === SOLID ? out[5] > 0 : out[3] === OUT ? EYE[1] + d[1] / d[2] * ZM > 0 : 0; let water = d[1] < 0;
        if (water) { const tw = -ey / d[1], wx = ex + tw * d[0], wz = ez + tw * d[2]; water = wz < ZM && Math.abs(wx) < R && !(out[3] === SOLID && out[5] > 0) && !land; }
        const gr = NT[(i * 13 + j * 7919 + q * 77) & 65535];
        const st = (v, C = STEEL) => { v = clamp(v + gr * .13, 0, C.length - 1.001); const k = v | 0, f = clamp((v - k - .5) / .3 + .5), p = C[k], s = C[k + 1]; return [p[0] + (s[0] - p[0]) * f, p[1] + (s[1] - p[1]) * f, p[2] + (s[2] - p[2]) * f]; };
        if (out[3] === OUT) c = out; else if (out[3] === SPEC) { const L = (out[0] * .3 + out[1] * .5 + out[2] * .2) / 255; c = st((1 - L) * 6.5 + (1 - out[7]) * 3.4 + t * .62 - .3); } else c = st(t, out[8] ? ROCK : STEEL);
        r += c[0]; gg += c[1]; bb += c[2]; wet += water ? 1 : 0; if (m === 1) break;
      }
      a.data[n] = b.data[n] = r / m; a.data[n + 1] = b.data[n + 1] = gg / m; a.data[n + 2] = b.data[n + 2] = bb / m; a.data[n + 3] = 255; b.data[n + 3] = 255 * (1 - wet / m);
    }
    S.x.putImageData(a, 0, 0); D.x.putImageData(b, 0, 0); let cut = H, right = 0; for (let j = H - 1; j > 0; j--) { let m = 0; for (let i = W - 1; i > 0; i--) if (b.data[(j * W + i) * 4 + 3]) { m = i; break; } if (m > W * .8) break; cut = j; right = Math.max(right, m); } const dry = (x, y) => b.data[(clamp(y | 0, 0, H - 1) * W + clamp(x | 0, 0, W - 1)) * 4 + 3] === 255; return {S, D, dry, cut, right: right + 1};
  });

  // ---- 水：每个像素离指尖多远、水面斜一点倒影往哪挪 ----
  const RN = 2048, RM = 4.2;
  const slope = new Float32Array(RN), mirror = () => keep('mirror', () => { const S = canvas(QW, QH, 1), C = canvas(QW, QH, 1); S.x.imageSmoothingQuality = 'high'; S.x.drawImage(world().S, 0, 0, QW, QH); return {S, C}; });
  // 一块水：画面上从 (x0, y0) 起，w × h 个像素，每个像素占 1/q。整片水用 q = Q，指尖那一圈再用原尺寸补一块，水纹的边才不起锯齿
  const NEAR = [180, 1210, 740, 250], patch = (key, x0, y0, w, h, q) => keep(key, () => {
    view3(VIEW); const n = w * h, idx = new Uint16Array(n), jx = new Float32Array(n), jy = new Float32Array(n), re = new Float32Array(n), O = canvas(w, h);
    for (let y = 0, k = 0; y < h; y++) for (let x = 0; x < w; x++, k++) {
      const sx = x0 + (x + .5) / q, sy = y0 + (y + .5) / q, d = ray3(sx, sy), dry = world().dry;
      if (dry(sx - 2, sy - 2) && dry(sx + 2, sy + 2) && dry(sx + 2, sy - 2) && dry(sx - 2, sy + 2) || q < 1 && sx > NEAR[0] + 3 && sx < NEAR[0] + NEAR[2] - 3 && sy > NEAR[1] + 3 && sy < NEAR[1] + NEAR[3] - 3) { re[k] = -1; continue; }      // 被石台盖住的、另有一块补的，都不算
      if (d[1] > -.012) { idx[k] = RN - 1; re[k] = 1; continue; }
      const t = -EYE[1] / d[1], p0 = v3.add(EYE, v3.mul(d, t)), ax = p0[0] - TOUCH[0], az = p0[2] - TOUCH[2], r = Math.hypot(ax, az) || 1e-4, rx = ax / r, rz = az / r; idx[k] = Math.min(RN - 1, r / RM * RN);
      const L = lerp(1, 3, sst(.1, 1.6, r)), a = rx * d[0] + rz * d[2], e = .004, s = P3(v3.add(p0, v3.mul([d[0] + e * 2 * d[1] * rx, d[1] - e * 2 * a, d[2] + e * 2 * d[1] * rz], L))); jx[k] = (s[0] - sx) / e * Q; jy[k] = (s[1] - sy) / e * Q;
      re[k] = lerp(.95, .66, sst(.08, .5, -d[1]));               // 越往脚下看，水越透，倒影越淡
    }
    return {x0, y0, w, h, q, idx, jx, jy, re, O, img: O.x.createImageData(w, h)};
  });
  const DEEP = rgb(fMix(PAL.steel2, PAL.clothSh, .75));
  function water(p, s) {
    const {idx, jx, jy, re, w, h} = p, o = p.img.data, st = Q / p.q;
    for (let y = 0, k = 0, n = 0; y < h; y++) for (let i = 0; i < w; i++, k++, n += 4) {
      const q = re[k]; if (q < 0) continue; const sl = slope[idx[k]]; let X = p.x0 * Q + (i + .5) * st - .5 + jx[k] * sl, Y = p.y0 * Q + (y + .5) * st - .5 + jy[k] * sl; X = X < 0 ? 0 : X > QW - 1.01 ? QW - 1.01 : X; Y = Y < TOP ? TOP : Y > QH - 1.01 ? QH - 1.01 : Y;
      const a = X | 0, b = Y | 0, fx = X - a, fy = Y - b, m = (b - TOP) * QW + a, c0 = s[m], c1 = s[m + 1], c2 = s[m + QW], c3 = s[m + QW + 1], z = 1 - q, w0 = (1 - fx) * (1 - fy) * q, w1 = fx * (1 - fy) * q, w2 = (1 - fx) * fy * q, w3 = fx * fy * q;
      o[n] = (c0 & 255) * w0 + (c1 & 255) * w1 + (c2 & 255) * w2 + (c3 & 255) * w3 + DEEP[0] * z; o[n + 1] = (c0 >> 8 & 255) * w0 + (c1 >> 8 & 255) * w1 + (c2 >> 8 & 255) * w2 + (c3 >> 8 & 255) * w3 + DEEP[1] * z; o[n + 2] = (c0 >> 16 & 255) * w0 + (c1 >> 16 & 255) * w1 + (c2 >> 16 & 255) * w2 + (c3 >> 16 & 255) * w3 + DEEP[2] * z; o[n + 3] = 255;
    }
    p.O.x.putImageData(p.img, 0, 0); g.drawImage(p.O, p.x0, p.y0, w / p.q, h / p.q);
  }
  // 水圈的坡度，只跟离指尖多远、点下去多久有关
  function slopes(o, tau) {
    for (let i = 0; i < RN; i++) { const r = (i + .5) / RN * RM; let s = .0011 * sst(0, .7, tau) * Math.sin(r * 21 - tau * 2) * sst(0, 1, r);
      if (tau > 0) { const front = .1 + .92 * tau, env = sst(front, front - .3, r), k = 62 - 26 * sst(0, 1.2, r); s += env * (.12 * Math.exp(-r / .22) + .05 * Math.exp(-r / .8)) * Math.sin(k * r - tau * 17) * (.55 + .45 * Math.exp(-tau * .4)); } o[i] = s; }
  }

  // ---- 人：蹲在石台边，右手伸出去，指尖点水 ----
  const CROUCH = pose('kneelGrill', {
    hip: [0, .37, -.12], hipR: [0, 44, 0], chest: [-6, 32, 6], head: [10, -40, 0], hand: {L: [-.2, .5, .28], R: [.12, .1, .7]}, elbow: {L: [-1, -.1, -.1], R: [.8, .1, -.5]},
    foot: {L: [-.2, .12, .24], R: [.14, .15, -.12]}, footR: {L: [-8, 0, 0], R: [8, -46, 0]}, knee: {L: [-.35, 1, .8], R: [.25, .12, 1]}, curl: {L: .35, R: .12}, mood: 'smile'});
  const AT = [-.8, LY, 2.72], FACE = 1.62;
  // 这一镜里的主角：雪衣收成大块的鼓包；共用人物的手太粗，藏起来，手在下面自己画。画完全部还回去
  const clr = 'rgba(255,255,255,0)', cool = m => m.map((c, i) => i < 2 ? fMix2(c, PAL.valley, .16 * (i ? 1 : 1.2)) : fMix2(c, PAL.steel2, .16)), fMix2 = (a, b, k) => mixc(rgb(a), rgb(b), k), cast = {};
  const dressed = f => {
    const w = cast.w || (cast.w = solvePerson({pose: CROUCH}).who), skin = cast.s || (cast.s = solvePerson({pose: CROUCH, who: 'heroIndoor'}).who.glove), old = {...w}, sk = [...skin];
    const N = cast.n || (cast.n = {quilt: .16, glove: [clr, clr, clr, clr], bare: 1, ...Object.fromEntries(['jacket', 'pants', 'hatC', 'hair', 'boot'].map(k => [k, cool(w[k])]))}), SK = cast.sk || (cast.sk = cool(skin));
    Object.assign(w, N); SK.forEach((c, i) => skin[i] = c); try { return f(); } finally { Object.assign(w, old); sk.forEach((c, i) => skin[i] = c); }
  };
  // 手。平面坐标（米）：a 从手腕往指尖，b 往拇指那边；手背朝着镜头，食指伸直，别的手指松松地蜷着
  const HD = v3.norm([.5, -.86, .02]), TD = v3.norm([.86, .5, .1]), HS = 1.12, TIP = [.186, .017];
  const tipAt = u => { const k = smoother(ramp(u, .35, T0)), d = Math.max(0, u - T0); return [TOUCH[0] - .1 * (1 - k) + .006 * Math.sin(d * 3), -.004 + .2 * (1 - k), TOUCH[2] + .02 * (1 - k)]; };      // 指尖没入水面 4 毫米
  const palm = tip => v3.sub(v3.sub(tip, v3.mul(HD, TIP[0] * HS)), v3.mul(TD, TIP[1] * HS));
  const man = tip => { const w = palm(tip), o = {who: 'hero', pose: CROUCH, at: AT, face: FACE, noSkis: 1, sun: SUN, pin: {handR: v3.add(w, [-.022, .045, 0])}, look: [.2, -.9]}, J = solvePerson(o), back = q => v3.sub(q.elb, q.wri); o.fingers = {L: back(J.side.L), R: back(J.side.R)}; return o; };      // 共用的那两只手往回收进袖子里
  const FINGERS = [      // [a, b, 粗细]：拇指、小指、无名指、中指、食指，先画离镜头远的
    [[.018, .012, .015], [.05, .038, .0125], [.078, .05, .0105], [.1, .05, .0085]],
    [[.068, -.027, .0095], [.093, -.034, .0085], [.108, -.034, .0078], [.117, -.028, .007]],
    [[.075, -.013, .0105], [.109, -.018, .0093], [.128, -.017, .0086], [.139, -.01, .0076]],
    [[.08, .003, .011], [.12, .003, .0097], [.143, .002, .0088], [.156, .006, .0076]],
    [[.08, .021, .0112], [.118, .025, .0097], [.15, .0235, .0086], [.18, .018, .0068]]];
  const BACK = [[-.05, .02], [-.01, .0185], [.018, .022], [.045, .031], [.075, .033], [.09, .027], [.093, .01], [.089, -.008], [.08, -.024], [.066, -.036], [.045, -.034], [.018, -.024], [-.01, -.0185], [-.05, -.02]];
  function hand(tip, J) {
    const w = palm(tip), at = (a, b) => P3(v3.add(w, v3.add(v3.mul(HD, a * HS), v3.mul(TD, b * HS)))), k = P3(w)[3] * HS, C = cast.sk, o = at(0, 0), e = at(.02, .1), l = Math.hypot(e[0] - o[0], e[1] - o[1]), lx = (e[0] - o[0]) / l, ly = (e[1] - o[1]) / l;      // l：受光那一侧
    // 一层：先铺暗面，再把同一形状往光那边挪，露出来的就是明暗交界
    const layer = (path, rad) => { g.save(); g.clip(path); g.fillStyle = C[3]; g.fill(path); g.translate(lx * rad * .32, ly * rad * .32); g.fillStyle = C[2]; g.fill(path); g.translate(lx * rad * .5, ly * rad * .5); g.fillStyle = C[1]; g.fill(path); g.translate(lx * rad * .8, ly * rad * .8); g.fillStyle = C[0]; g.fill(path); g.restore(); };
    const tube = pts => { const n = 26, L = [], Rr = [], q = pts.map(p => [...at(p[0], p[1]).slice(0, 2), p[2] * k]), path = new Path2D(), cr = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
      const mid = t => { const v = t * (q.length - 1), i = Math.min(q.length - 2, v | 0), f = v - i, Qa = q[Math.max(0, i - 1)], Qd = q[Math.min(q.length - 1, i + 2)]; return [0, 1, 2].map(j => cr(Qa[j], q[i][j], q[i + 1][j], Qd[j], f)); };
      for (let i = 0; i <= n; i++) { const p = mid(i / n), a = mid(Math.max(0, i / n - .02)), b = mid(Math.min(1, i / n + .02)), d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / d, ny = (b[0] - a[0]) / d; L.push([p[0] + nx * p[2], p[1] + ny * p[2]]); Rr.push([p[0] - nx * p[2], p[1] - ny * p[2]]); if (i === n) { const A = Math.atan2(ny, nx); for (let v = 1; v < 9; v++) L.push([p[0] + Math.cos(A - v / 9 * Math.PI) * p[2], p[1] + Math.sin(A - v / 9 * Math.PI) * p[2] * 1]); } }
      L.concat(Rr.reverse()).forEach((p, i) => i ? path.lineTo(p[0], p[1]) : path.moveTo(p[0], p[1])); path.closePath(); return path; };
    FINGERS.forEach((f, i) => layer(tube(f), f[1][2] * k * 1.1));
    const b = BACK.map(p => at(...p)), path = new Path2D(); b.forEach((p, i) => { const q = b[(i + 1) % b.length], mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2; i ? path.quadraticCurveTo(p[0], p[1], mx, my) : path.moveTo(mx, my); }); path.quadraticCurveTo(b[0][0], b[0][1], (b[0][0] + b[1][0]) / 2, (b[0][1] + b[1][1]) / 2); path.closePath(); layer(path, .02 * k);
    // 指节、手背上的筋、食指的指甲
    const ln = (p, c, wd) => { g.strokeStyle = c; g.lineWidth = wd * k; g.lineCap = 'round'; g.beginPath(); const [a, m, z] = p.map(v => at(...v)); g.moveTo(a[0], a[1]); g.quadraticCurveTo(m[0], m[1], z[0], z[1]); g.stroke(); };
    ln([[.084, .012], [.089, .014], [.09, .02]], C[2], .0022); ln([[.082, -.006], [.086, -.003], [.087, .003]], C[2], .002); ln([[.04, .012], [.06, .016], [.076, .019]], C[2], .0022); ln([[.119, .019], [.122, .025], [.119, .03]], C[2], .002); ln([[.163, .0195], [.17, .0215], [.176, .02]], C[0], .0052);
    // 袖口：一圈收紧的罗纹，压住袖子和手腕接上的地方
    const q = J.side.R, fr = v3.norm(v3.sub(w, q.elb)), c0 = P3(v3.add(w, v3.mul(fr, -.05))), c1 = P3(v3.add(w, v3.mul(fr, -.004))), dx = c1[0] - c0[0], dy = c1[1] - c0[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, r0 = .043 * k, r1 = .034 * k, jk = cast.n.jacket, A = Math.atan2(uy, ux);
    const cuff = new Path2D(); cuff.moveTo(c0[0] - uy * r0, c0[1] + ux * r0); cuff.lineTo(c1[0] - uy * r1, c1[1] + ux * r1); cuff.ellipse(c1[0], c1[1], r1 * .3, r1, A, Math.PI / 2, -Math.PI / 2, true); cuff.lineTo(c0[0] + uy * r0, c0[1] - ux * r0); cuff.ellipse(c0[0], c0[1], r0 * .3, r0, A, -Math.PI / 2, Math.PI / 2, true); cuff.closePath();
    g.save(); g.clip(cuff); g.fillStyle = jk[3]; g.fill(cuff); const sg = -uy * lx + ux * ly > 0 ? 1 : -1; g.translate(-uy * sg * r0 * .6, ux * sg * r0 * .6); g.fillStyle = jk[2]; g.fill(cuff); g.translate(-uy * sg * r0 * .75, ux * sg * r0 * .75); g.fillStyle = jk[1]; g.fill(cuff); g.restore();
    g.strokeStyle = jk[3]; g.globalAlpha = .5; g.lineWidth = .0028 * k; for (let i = -3; i <= 3; i++) { const v = i / 4; g.beginPath(); g.moveTo(c0[0] - uy * r0 * v + ux * r0 * .1, c0[1] + ux * r0 * v + uy * r0 * .1); g.lineTo(c1[0] - uy * r1 * v, c1[1] + ux * r1 * v); g.stroke(); } g.globalAlpha = 1;
  }
  const hero = (tip, lod) => dressed(() => { const P = drawPerson(lod === undefined ? man(tip) : {...man(tip), lod}); hand(tip, P.J); });

  // 洞外飘着的雪：在洞口外面几米，真的落在那个空间里，所以水里也有一份
  function flakes(u) { for (let i = 0; i < 90; i++) { const z = ZM + .4 + 3.5 * rnd(i, 1), y = 4.4 * (1 - fract(rnd(i, 2) + u * (.13 + .06 * rnd(i, 3)))), x = -2.6 + 5.2 * rnd(i, 4) + .18 * Math.sin(u * 1.3 + i); const h = (ZM - V3.eye[2]) / (z - V3.eye[2]), X = V3.eye[0] + (x - V3.eye[0]) * h, Y = V3.eye[1] + (y - V3.eye[1]) * h; if (X * X + Y * Y > (R - .06) ** 2 || Y * V3.eye[1] < .02) continue; const p = P3([x, y, z]), r = 2 + 3.2 * rnd(i, 5); fE(p[0], p[1], r, r * 1.15, PAL.paper); } }
  // 人落在石台上的影子：身子蹲着不动，直接印进石台那张图里
  const shaded = () => keep('shaded', () => { const o = world(), old = g; g = o.D.x; view3(VIEW); g.save(); g.globalCompositeOperation = 'source-atop'; personShadow({...man(tipAt(9)), height: () => LY}).draw(PAL.clothSh, .5); g.restore(); g = old; return o; });
  // 倒影里的人：指尖按 2 毫米一格取整，停住的时候就不用重画。最多留 12 张
  const seen = new Map();
  function reflected(w) {
    const q = w.map(v => Math.round(v * 500) / 500), key = q.join(); if (seen.has(key)) return seen.get(key);
    let c; if (seen.size > 11) { const k = seen.keys().next().value; c = seen.get(k); seen.delete(k); c.x.setTransform(1, 0, 0, 1, 0, 0); c.x.clearRect(0, 0, QW, QH); } else c = canvas(QW, QH, 1);
    const old = g; g = c.x; g.setTransform(Q, 0, 0, -Q, 0, QH); hero(q, 1); g = old; seen.set(key, c); return c;
  }

  // 越往脚下看水越透的那层暗，和 patch 里的 re 是同一条
  const veil = y0 => keep('veil', () => { const h = Math.round((H - y0) / 4), w = W / 4, c = canvas(w, h), im = c.x.createImageData(w, h); view3(VIEW); for (let y = 0, n = 0; y < h; y++) for (let x = 0; x < w; x++, n += 4) { const d = ray3((x + .5) * 4, y0 + (y + .5) * 4); for (let e = 0; e < 3; e++) im.data[n + e] = DEEP[e]; im.data[n + 3] = 255 * (1 - lerp(.95, .66, sst(.08, .5, -d[1]))); } c.x.putImageData(im, 0, 0); return c; });
  // 手点在水里慢慢搅的时候，人几乎不动：按 1 毫米一格存成图，来回用
  const BX = [0, 640, 640, 720], still = new Map();
  function resting(tip) {
    const q = tip.map(v => Math.round(v * 1000) / 1000), key = q.join(); if (still.has(key)) return still.get(key);
    const c = canvas(BX[2], BX[3]), old = g; g = c.x; g.translate(-BX[0], -BX[1]); view3(VIEW); hero(q); g = old; if (still.size > 15) still.delete(still.keys().next().value); still.set(key, c); return c;
  }

  // 伸手下去的时候只有右胳膊在动：身子用停住时的那张图，胳膊那一框每帧重画。框是画面像素 [x, y, 宽, 高]，ARM 是人，ARM2 是水里的
  const ARM = [70, 840, 460, 520], ARM2 = [70, 1290, 460, 550];
  function reaching(c, img, ox, oy, k, box, paint, stamp) {      // img 画在 (ox, oy)，一个像素占 1/k
    const [x, y, w, h] = box.map(v => v * k), iw = img.width, ih = img.height, X = x - ox, Y = y - oy, part = (a, b, p, q) => p > 0 && q > 0 && c.drawImage(img, a, b, p, q, ox + a, oy + b, p, q);
    part(0, 0, iw, Y); part(0, Y + h, iw, ih - Y - h); part(0, Y, X, h); part(X + w, Y, iw - X - w, h);
    const b = keep(stamp, () => canvas(w, h, k < 1)), old = g; b.x.setTransform(1, 0, 0, 1, 0, 0); b.x.globalAlpha = 1; b.x.clearRect(0, 0, w, h); g = b.x; g.translate(-x, -y); paint(); g = old; c.drawImage(b, x, y);
  }
  const REST = tipAt(T0);

  shot(5, {
    cam: () => [EYE[0] * 100, EYE[1] * 100, 0],
    moments: () => [['s6_touch', '指尖点到水面', T0], ['s6_ring', '水圈一圈圈推出去', T0, 4.5]],
    draw(u) {
      const {D, cut, right} = shaded(), mir = mirror(), tip = tipAt(u);
      // 水里：隧道的倒影 + 人的倒影，再按水圈打碎
      const x = mir.C.x, main = g; x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.drawImage(mir.S, 0, TOP, QW, QH - TOP, 0, TOP, QW, QH - TOP); x.setTransform(Q, 0, 0, -Q, 0, QH); g = x;
      const flip = q => [q[0], -q[1], q[2]]; view3({...VIEW, eye: flip(VIEW.eye), at: flip(VIEW.at)}); flakes(u); x.setTransform(1, 0, 0, 1, 0, 0); if (u > T0) x.drawImage(reflected(tip), 0, 660, 400, QH - 660, 0, 660, 400, QH - 660); else reaching(x, reflected(REST), 0, 0, Q, ARM2, () => { g.transform(Q, 0, 0, -Q, 0, QH); hero(tip, 1); }, 'arm2'); g = main; view3(VIEW);
      const y0 = Math.floor((P3([0, 0, ZM])[1] - 30) * Q) / Q;
      if (u <= T0) { g.drawImage(mir.C, 0, y0 * Q, QW, QH - y0 * Q, 0, y0, W, H - y0); g.drawImage(veil(y0), 0, y0, W, H - y0); }      // 还没点下去：水是平的，倒影原样放上去就行
      else { slopes(slope, u - T0); const s = new Uint32Array(x.getImageData(0, TOP, QW, QH - TOP).data.buffer);
        const all = patch('all', 0, y0, QW, Math.round(QH - y0 * Q), Q); water(all, s); water(patch('near', ...NEAR, 1), s); }
      g.drawImage(D, 0, 0, W, cut, 0, 0, W, cut); g.drawImage(D, 0, cut, right, H - cut, 0, cut, right, H - cut); flakes(u); 
      if (u > T0) g.drawImage(resting(tip), BX[0], BX[1]); else reaching(g, resting(REST), BX[0], BX[1], 1, ARM, () => hero(tip), 'arm');
      patch('near', ...NEAR, 1);      // 第一格就备好，免得点下去那一下卡住
      paperGrain();
    },
  });
})();
