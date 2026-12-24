// 第 6 镜：清津峡，光之隧道
// 静帧：u = 2.2 秒
// 隧道、岩壁、金属板映的光、水里的倒影都是一条条视线追出来的，不是贴上去的：
//   整条隧道当成上下对称的圆筒来追（水面以下就是倒影），烘焙一张；水面每帧按水圈的坡度去挪着取这张图。
//   人的倒影：镜头翻到水面以下再画一遍，上下翻过来，和隧道的倒影合在一起，再一起被水圈打碎。
(() => {
  const EYE = [.02, .66, 0], R = 2.2, ZM = 11.6, LX = -.62, LY = .075, LZ = 7.4;          // 眼睛；隧道半径、洞口多远；左边石台的边、高、到哪为止
  const TOUCH = [-.3, 0, 2.62], T0 = 1.15, SUN = [.8, .34, .5];                            // 指尖点水的地方、那一刻；洞口的雪光照到人身上的方向
  const VIEW = {eye: EYE, at: [-.92, .28, 9], fov: 56}, Q = .6, TOP = 420, QW = W * Q, QH = H * Q;
  const cache = {}, keep = (k, f) => cache[k] || (cache[k] = f());
  const canvas = (w, h, cpu) => { const c = document.createElement('canvas'); c.width = w; c.height = h; c.x = c.getContext('2d', {willReadFrequently: !!cpu}); return c; };
  const rgb = c => c[0] === '#' ? hex(c).slice(0, 3) : c.match(/[\d.]+/g).map(Number), mx = (a, b, k) => rgb(fMix(a, b, k));
  const sst = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };

  // ---- 噪声 ----
  const NT = new Float32Array(65536); for (let i = 0; i < 65536; i++) NT[i] = rnd(i * .137, i * .0071) * 2 - 1;
  const ns = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u *= u * (3 - 2 * u); v *= v * (3 - 2 * v); const a = (j & 255) << 8, b = (j + 1 & 255) << 8, p = i & 255, q = i + 1 & 255, m = NT[a | p], n = NT[b | p], c = m + (NT[a | q] - m) * u; return c + (n + (NT[b | q] - n) * u - c) * v; };
  const fbm = (x, y) => ns(x, y) * .55 + ns(x * 2.1 + 7, y * 2.1 + 3) * .28 + ns(x * 4.3 + 1, y * 4.3 + 9) * .17;

  // ---- 洞外：V 形峡谷，画成一张「朝哪个方向看到什么」的图。横 X = dx/dz，竖 Y = dy/dz ----
  const VX = .34, V0 = -.12, V1 = .36, VS = 2100, VW = Math.round(2 * VX * VS), VH = Math.round((V1 - V0) * VS);
  const ROCK = [rgb(PAL.paper), rgb(PAL.half), rgb(PAL.sh1), rgb(PAL.sh2), rgb(PAL.steel), mx(PAL.steel, PAL.steel2, .6)];
  function valley(X, Y) {                                        // 返回 0（纸）到 5（最暗的岩石）
    const river = -.03 + .006 * fbm(X * 30, 3), xc = .012 + .02 * Math.sin(Y * 9);
    const side = X < .012 ? 0 : 1, s = side ? 1 : -1, wall = (X - .012) * s - .008 - (Y + .03) * (side ? .34 : .43), p = wall - .008 * fbm(Y * 30, side * 9 + 2);      // p：离岩壁边缘多远，越大越近。wall 是不带起伏的，柱子照它排才直
    if (Y < river + .05 * Math.max(0, p)) { const f = fbm(X * 45, Y * 130); return Math.abs(X - xc - .02 * ns(Y * 40, 4)) < .012 - (Y + .03) * .22 && f < .2 ? 3.1 + f : .55 + 1.3 * sst(.02, .3, f); }    // 谷底：雪包着石头，中间一线溪水
    if (p < 0) {                                                 // 远处的雪山和天
      const ridge = .088 + .03 * fbm(X * 16 + 4, 1) + .1 * (X - xc); if (Y > ridge) return .35 + .5 * sst(.1, .3, Y) + .25 * fbm(X * 9, Y * 14);
      const f = fbm(X * 60 + Y * 25, Y * 42); return f > .1 + (ridge - Y) * 1.4 ? .25 : 1.25 + (ridge - Y) * 6 + (ns(X * 420, Y * 170) > .3 ? 1 : 0) * sst(.012, .05, ridge - Y);
    }
    // 柱状岩壁：一根根柱子，微微斜着，越近越粗；柱子高低错开，断口上积着雪
    const lean = Math.max(.001, wall + .012 + Y * (side ? .13 : .1)), q0 = Math.log(lean + .055) * 7.5, c = q0, i = Math.floor(c), f = c - i, w = (lean + .055) / 7.5;
    const yy = (Y + .1) / (w * 3) + rnd(i, side) * 9, j = Math.floor(yy), fy = yy - j, a = rnd(i * 3 + side, j), big = fbm(q0 * .3 + side * 20, Y * 11);      // big：整片挂雪的坡
    const step = .03 * ns(c * 7, yy * 5), cap = .06 + .26 * rnd(i + 5, j) - .16 * f + step + Math.max(0, big) * 1.5; if (fy < cap) return fy > cap - .05 ? .1 : side ? .4 + .6 * (f < .3 ? 1 : 0) : f < .2 ? 1.1 : .15;
    const face = f < .34 ? 0 : f < .72 ? 1 : 2; return (side ? [2, 3.4, 4.4] : [4.5, 3.4, 2])[face] + a * .7 - .3 + (Math.abs(fy - cap - .36) < .014 ? .8 : 0) - 1.1 * sst(.08, 0, p) + (f < .04 ? .5 : 0);
  }
  const valleyTex = () => keep('valley', () => {
    const d = new Float32Array(VW * VH * 3); for (let j = 0, n = 0; j < VH; j++) for (let i = 0; i < VW; i++, n += 3) {
      const x = i / VS - VX, y = V1 - j / VS; for (let q = 0; q < 2; q++) { let t = valley(x + q * .5 / VS, y - q * .5 / VS); t = clamp(t + NT[(n * 7 + q * 331) & 65535] * .16, 0, 4.999); let k = t | 0, f = clamp((t - k - .5) / .3 + .5); const a = ROCK[k], b = ROCK[k + 1]; for (let e = 0; e < 3; e++) d[n + e] += (a[e] + (b[e] - a[e]) * f) / 2; }
    } return d; });
  const px = [0, 0, 0];
  function look(X, Y) { const d = valleyTex(), i = clamp((X + VX) * VS | 0, 0, VW - 1), j = clamp((V1 - Y) * VS | 0, 0, VH - 1), n = (j * VW + i) * 3; px[0] = d[n]; px[1] = d[n + 1]; px[2] = d[n + 2]; }

  // 金属板里映出来的洞外是糊的：把峡谷缩成很小的一张，只剩大块的亮暗
  const BN = 40, soft = () => keep('soft', () => { const d = valleyTex(), w = Math.ceil(VW / BN) + 1, h = Math.ceil(VH / BN) + 1, o = new Float32Array(w * h); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { let s = 0, n = 0; for (let b = -BN; b <= BN; b += 8) for (let a = -BN; a <= BN; a += 8) { const m = (clamp(j * BN + b, 0, VH - 1) * VW + clamp(i * BN + a, 0, VW - 1)) * 3; s += d[m] * .3 + d[m + 1] * .5 + d[m + 2] * .2; n++; } o[j * w + i] = s / n; } return {o, w, h}; });
  function glow(X, Y) { const {o, w, h} = soft(), i = clamp((X + VX) * VS / BN, 0, w - 1.01), j = clamp((V1 - Y) * VS / BN, 0, h - 1.01), a = i | 0, b = j | 0, u = i - a, v = j - b, m = b * w + a; px[0] = px[1] = px[2] = lerp(lerp(o[m], o[m + 1], u), lerp(o[m + w], o[m + w + 1], u), v); }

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
          let t = top ? 3.9 - 2.6 * sst(3, 7.2, z) - 1.2 * sst(.1, .42, n) * sst(1, 5, z) + .3 * g0 + .5 * n : 5.1 - 1.2 * sst(3, 7, z); if (top) { const h = drift(x, z); if (h > .0006) { const e = .012, gx = (drift(x + e, z) - h) / e, gz = (drift(x, z + e) - h) / e; out[8] = 1; return lerp(3, 1.6, sst(1.5, 6, z)) + gx * 3 + gz * 2 + sst(.005, 0, h) * .8; } }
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
    view3(VIEW); const S = canvas(W, H), D = canvas(W, H), a = S.x.createImageData(W, H), b = D.x.createImageData(W, H), [ex, ey, ez] = EYE, N = 2;
    for (let j = 0, n = 0; j < H; j++) for (let i = 0; i < W; i++, n += 4) {
      let r = 0, gg = 0, bb = 0, wet = 0; for (let q = 0; q < N; q++) {
        const d = ray3(i + .25 + q * .5, j + .25 + (q * .5 + .25) % 1); const t = trace(ex, ey, ez, d[0], d[1], d[2]); let c;
        const land = out[3] === SOLID ? out[5] > 0 : out[3] === OUT ? EYE[1] + d[1] / d[2] * ZM > 0 : 0; let water = d[1] < 0;
        if (water) { const tw = -ey / d[1], wx = ex + tw * d[0], wz = ez + tw * d[2]; water = wz < ZM && Math.abs(wx) < R && !(out[3] === SOLID && out[5] > 0) && !land; }
        const gr = NT[(i * 13 + j * 7919 + q * 77) & 65535];
        const st = (v, C = STEEL) => { v = clamp(v + gr * .13, 0, C.length - 1.001); const k = v | 0, f = clamp((v - k - .5) / .3 + .5), p = C[k], s = C[k + 1]; return [p[0] + (s[0] - p[0]) * f, p[1] + (s[1] - p[1]) * f, p[2] + (s[2] - p[2]) * f]; };
        if (out[3] === OUT) c = out; else if (out[3] === SPEC) { const L = (out[0] * .3 + out[1] * .5 + out[2] * .2) / 255; c = st((1 - L) * 6.5 + (1 - out[7]) * 3.4 + t * .62 - .3); } else c = st(t, out[8] ? ROCK : STEEL);
        r += c[0]; gg += c[1]; bb += c[2]; wet += water ? 1 : 0;
      }
      a.data[n] = b.data[n] = r / N; a.data[n + 1] = b.data[n + 1] = gg / N; a.data[n + 2] = b.data[n + 2] = bb / N; a.data[n + 3] = 255; b.data[n + 3] = 255 * (1 - wet / N);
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
    for (let i = 0; i < RN; i++) { const r = (i + .5) / RN * RM; let s = .0011 * Math.sin(r * 21 - tau * 2) * sst(0, 1, r);
      if (tau > 0) { const front = .1 + .92 * tau, env = sst(front, front - .3, r), k = 62 - 26 * sst(0, 1.2, r); s += env * (.12 * Math.exp(-r / .22) + .062 * Math.exp(-r / .8)) * Math.sin(k * r - tau * 17) * (.55 + .45 * Math.exp(-tau * .4)); } o[i] = s; }
  }

  // ---- 人：蹲在石台边，右手伸出去，指尖点水 ----
  const CROUCH = pose('kneelGrill', {
    hip: [0, .37, -.12], hipR: [0, 44, 0], chest: [-6, 32, 6], head: [10, -40, 0], hand: {L: [-.2, .5, .28], R: [.12, .1, .7]}, elbow: {L: [-1, -.1, -.1], R: [.8, .1, -.5]},
    foot: {L: [-.2, .12, .24], R: [.14, .15, -.12]}, footR: {L: [-8, 0, 0], R: [8, -46, 0]}, knee: {L: [-.35, 1, .8], R: [.25, .12, 1]}, curl: {L: .35, R: .12}, mood: 'smile'});
  const AT = [-.8, LY, 2.72], FACE = 1.62, FING = v3.norm([.72, -.68, -.12]);
  const BAREHAND = f => { const w = solvePerson({pose: CROUCH}).who, old = w.glove, b = w.bare; w.glove = solvePerson({pose: CROUCH, who: 'heroIndoor'}).who.glove; w.bare = 1; try { return f(); } finally { w.glove = old; w.bare = b; } };   // 摘了手套才伸手碰水。画完就还回去
  const man = (wri, u) => ({who: 'hero', pose: CROUCH, at: AT, face: FACE, noSkis: 1, sun: SUN, pin: {handR: wri}, fingers: {R: FING}, thumb: {R: [.3, .5, .8]}, tone: {lit: PAL.valley, k: .16, shade: PAL.steel2, s: .16}, look: [.2, -.9]});
  // 手腕该在哪，指尖才正好点在 TOUCH：先摆一次，量出最低的那个指尖差多少
  const reach = () => keep('reach', () => { let w = [-.42, .13, 2.66]; const old = g; g = canvas(W, H).x; view3(VIEW); BAREHAND(() => { for (let i = 0; i < 3; i++) { const t = drawPerson(man(w, 0)).J.side.R.tips.reduce((a, b) => a[1] < b[1] ? a : b); w = v3.add(w, v3.sub([TOUCH[0], .004, TOUCH[2]], t)); } }); g = old; return w; });
  const wrist = u => { const k = smoother(ramp(u, .35, T0)); return v3.add(reach(), [-.1 * (1 - k), .2 * (1 - k) + .006 * Math.sin(Math.max(0, u - T0) * 3) ** 2, .02 * (1 - k)]); };

  // 洞外飘着的雪：在洞口外面几米，真的落在那个空间里，所以水里也有一份
  function flakes(u) { for (let i = 0; i < 90; i++) { const z = ZM + .4 + 3.5 * rnd(i, 1), y = 4.4 * (1 - fract(rnd(i, 2) + u * (.13 + .06 * rnd(i, 3)))), x = -2.6 + 5.2 * rnd(i, 4) + .18 * Math.sin(u * 1.3 + i); const h = (ZM - V3.eye[2]) / (z - V3.eye[2]), X = V3.eye[0] + (x - V3.eye[0]) * h, Y = V3.eye[1] + (y - V3.eye[1]) * h; if (X * X + Y * Y > (R - .06) ** 2 || Y * V3.eye[1] < .02) continue; const p = P3([x, y, z]), r = 2 + 3.2 * rnd(i, 5); fE(p[0], p[1], r, r * 1.15, PAL.paper); } }
  // 人落在石台上的影子：身子蹲着不动，直接印进石台那张图里
  const shaded = () => keep('shaded', () => { const o = world(), old = g, w = wrist(9); g = o.D.x; view3(VIEW); g.save(); g.globalCompositeOperation = 'source-atop'; personShadow({...man(w, 9), height: () => LY}).draw(PAL.clothSh, .5); g.restore(); g = old; return o; });
  // 倒影里的人：手腕按 2 毫米一格取整，停住的时候就不用重画。最多留 12 张
  const seen = new Map();
  function reflected(w, u) {
    const q = w.map(v => Math.round(v * 500) / 500), key = q.join(); if (seen.has(key)) return seen.get(key);
    let c; if (seen.size > 11) { const k = seen.keys().next().value; c = seen.get(k); seen.delete(k); c.x.setTransform(1, 0, 0, 1, 0, 0); c.x.clearRect(0, 0, QW, QH); } else c = canvas(QW, QH, 1);
    const old = g; g = c.x; g.setTransform(Q, 0, 0, -Q, 0, QH); BAREHAND(() => drawPerson({...man(q, u), lod: 0})); g = old; seen.set(key, c); return c;
  }

  shot(5, {
    cam: () => [EYE[0] * 100, EYE[1] * 100, 0],
    moments: () => [['s6_touch', '指尖点到水面', T0], ['s6_ring', '水圈一圈圈推出去', T0, 4.5]],
    draw(u) {
      const {D, cut, right} = shaded(), mir = mirror(), who = man(wrist(u), u); 
      // 水里：隧道的倒影 + 人的倒影，再按水圈打碎
      const x = mir.C.x, main = g; x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.drawImage(mir.S, 0, TOP, QW, QH - TOP, 0, TOP, QW, QH - TOP); x.setTransform(Q, 0, 0, -Q, 0, QH); g = x;
      const flip = q => [q[0], -q[1], q[2]]; view3({...VIEW, eye: flip(VIEW.eye), at: flip(VIEW.at)}); flakes(u); x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(reflected(wrist(u), u), 0, 0); g = main; view3(VIEW);
      slopes(slope, u - T0); const s = new Uint32Array(x.getImageData(0, TOP, QW, QH - TOP).data.buffer), y0 = Math.floor((P3([0, 0, ZM])[1] - 30) * Q) / Q;
      water(patch('all', 0, y0, QW, Math.round(QH - y0 * Q), Q), s); water(patch('near', ...NEAR, 1), s);
      g.drawImage(D, 0, 0, W, cut, 0, 0, W, cut); g.drawImage(D, 0, cut, right, H - cut, 0, cut, right, H - cut); flakes(u); 
      BAREHAND(() => drawPerson(who));
      paperGrain();
    },
  });
})();
