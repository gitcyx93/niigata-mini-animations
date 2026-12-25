// 第 6 镜：清津峡，光之隧道
// 节拍：u = 1.5 秒，指尖点到水面，整圆从那一点晃开。之前水是镜子，之后整个倒影从近到远一层层晃散
//   0～1 屏住气，手悬着 → 1.05 手先抬一点 → 1.5 点下去 → 2.05 收回手指，带起一滴水，2.42 落回去，第二圈 → 1.9～3.0 水纹推过洞口的倒影，下半圆晃散，上半圆不动 → 2.8 忍不住笑，抬头看洞口，手收回来搁在膝上 → 3.2 以后水纹拉长，剩几道长弧，留给下一段接手
// 隧道、岩壁、金属板映的光、水里的倒影都是一条条视线追出来的，不是贴上去的：
//   整条隧道当成上下对称的圆筒来追（水面以下就是倒影），烘焙一张；水面每帧按水圈的坡度去挪着取这张图。
//   人的倒影：镜头翻到水面以下再画一遍，上下翻过来，和隧道的倒影合在一起，再一起被水圈打碎。
(() => {
  const EYE = [.02, .66, 0], R = 2.2, ZM = 12.3, LX = -.62, LY = .075, LZ = 7.4;          // 眼睛；隧道半径、洞口多远；左边石台的边、高、到哪为止
  const TOUCH = [-.3, 0, 2.62], T0 = 1.5, T1 = 2.05, TF = 2.26, T2 = 2.42, SUN = [.8, .34, .5];                            // 指尖点水的地方、那一刻；T1 手指离水，TF 水滴松开，T2 水滴落回水面；洞口的雪光照到人身上的方向
  const VIEW = {eye: EYE, at: [-.8, .28, 9], fov: 56}, Q = .5, TOP = 420, QW = W * Q, QH = H * Q;
  const cache = {}, keep = (k, f) => cache[k] || (cache[k] = f());
  const canvas = (w, h, cpu, solid) => { const c = document.createElement('canvas'); c.width = w; c.height = h; c.x = c.getContext('2d', {willReadFrequently: !!cpu, alpha: !solid}); return c; };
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
  const RN = 4096, RM = 9;
  const slope = new Float32Array(RN), mirror = () => keep('mirror', () => { const S = canvas(QW, QH, 1), C = canvas(QW, QH, 1); S.x.imageSmoothingQuality = 'high'; S.x.drawImage(world().S, 0, 0, QW, QH); const S0 = canvas(QW, QH, 1); S0.x.drawImage(S, 0, 0); const old = g, fl = q => [q[0], -q[1], q[2]]; g = S.x; g.setTransform(Q, 0, 0, -Q, 0, QH); view3({...VIEW, eye: fl(VIEW.eye), at: fl(VIEW.at)}); farLeg(1); g = old; view3(VIEW); return {S, C, S0}; });
  // 一块水：画面上从 (x0, y0) 起，w × h 个像素，每个像素占 1/q。整片水用 q = Q，指尖那一圈再用原尺寸补一块，水纹的边才不起锯齿
  const NEAR = [180, 1210, 740, 250], patch = (key, x0, y0, w, h, q) => keep(key, () => {
    view3(VIEW); const n = w * h, idx = new Uint16Array(n), tz = new Uint8Array(n), jx = new Float32Array(n), jy = new Float32Array(n), re = new Float32Array(n), O = canvas(w, h, 0, 1), on = [];
    for (let y = 0, k = 0; y < h; y++) for (let x = 0; x < w; x++, k++) {
      const sx = x0 + (x + .5) / q, sy = y0 + (y + .5) / q, d = ray3(sx, sy), dry = world().dry;
      if (dry(sx - 2, sy - 2) && dry(sx + 2, sy + 2) && dry(sx + 2, sy - 2) && dry(sx - 2, sy + 2) || q < 1 && sx > NEAR[0] + 3 && sx < NEAR[0] + NEAR[2] - 3 && sy > NEAR[1] + 3 && sy < NEAR[1] + NEAR[3] - 3) { re[k] = -1; continue; }      // 被石台盖住的、另有一块补的，都不算
      if (on.push(k), d[1] > -.012) { idx[k] = RN - 1; re[k] = 1; continue; }
      const t = -EYE[1] / d[1], p0 = v3.add(EYE, v3.mul(d, t)), ax = p0[0] - TOUCH[0], az = p0[2] - TOUCH[2], r = Math.hypot(ax, az) || 1e-4, rx = ax / r, rz = az / r; idx[k] = Math.min(RN - 1, r / RM * RN);
      const L = lerp(1, 3, sst(.1, 1.6, r)) + 6 * sst(.1, 1.2, az), a = rx * d[0] + rz * d[2], e = .004, s = P3(v3.add(p0, v3.mul([d[0] + e * 2 * d[1] * rx, d[1] - e * 2 * a, d[2] + e * 2 * d[1] * rz], L))); tz[k] = 16 * sst(-.35, .5, az); const soft = 1 - .9 * sst(.15, .7, -az);      // 靠近镜头的那片水晃得小一些，不然她倒影里的脸会被扯没
      jx[k] = (s[0] - sx) / e * Q * soft; jy[k] = (s[1] - sy) / e * Q * soft;
      re[k] = lerp(.95, .66, sst(.08, .5, -d[1]));               // 越往脚下看，水越透，倒影越淡
    }
    const st = Q / q, at = f => Float32Array.from(on, f); return {x0, y0, w, h, q, on: Uint32Array.from(on), ix: Uint16Array.from(on, k => idx[k]), dx: at(k => jx[k]), dy: at(k => jy[k]), bx: at(k => x0 * Q + (k % w + .5) * st - .5), by: at(k => y0 * Q + ((k / w | 0) + .5) * st - .5), ea: Uint16Array.from(on, k => re[k] * 256), tw: Uint8Array.from(on, k => tz[k]), O, img: O.x.createImageData(w, h)};
  });
  const DEEP = rgb(fMix(PAL.steel2, PAL.clothSh, .75)).map(Math.round), DR = DEEP[0] | DEEP[2] << 16, DG = DEEP[1] << 8;
  // 红蓝一起、绿一起地混，一个像素只写一次
  function water(p, s) {
    const {on, ix, bx, by, dx, dy, ea, tw} = p, o = p.px || (p.px = new Uint32Array(p.img.data.buffer)), xm = QW - 1.01, ym = QH - 1.01, M = 0xff00ff, N = 0xff00, W1 = QW, top = TOP * QW, sl = slope, tn = tone;
    for (let j = 0, n = on.length; j < n; j++) {
      const v = sl[ix[j]]; let X = bx[j] + dx[j] * v, Y = by[j] + dy[j] * v; X = X < 0 ? 0 : X > xm ? xm : X; Y = Y < TOP ? TOP : Y > ym ? ym : Y;
      const a = X | 0, b = Y | 0, fx = (X - a) * 256 | 0, fy = (Y - b) * 256 | 0, m = Math.imul(b, W1) - top + a | 0, c0 = s[m] | 0, c1 = s[m + 1] | 0, c2 = s[m + W1] | 0, c3 = s[m + W1 + 1] | 0, w3 = fx * fy >> 8, w1 = fx - w3, w2 = fy - w3, w0 = 256 - fx - w2, e = ea[j] - (tn[ix[j]] * tw[j] >> 4);
      const rr = (Math.imul(c0 & M, w0) + Math.imul(c1 & M, w1) + Math.imul(c2 & M, w2) + Math.imul(c3 & M, w3)) >>> 8 & M, gg = (Math.imul(c0 & N, w0) + Math.imul(c1 & N, w1) + Math.imul(c2 & N, w2) + Math.imul(c3 & N, w3)) >>> 8 & N;
      o[on[j]] = 0xff000000 | (Math.imul(rr, e) + Math.imul(DR, 256 - e)) >>> 8 & M | (Math.imul(gg, e) + Math.imul(DG, 256 - e)) >>> 8 & N;
    }
    p.O.x.putImageData(p.img, 0, 0); g.drawImage(p.O, p.x0, p.y0, p.w / p.q, p.h / p.q);
  }
  // 水圈的坡度，只跟离指尖多远、点下去多久有关。两股：手指点的，和那滴水落回去的。手指离开以后中间先平
  // 走得远的那股：离开指尖以后越跑越快，从近到远一层层推过洞口的倒影；3 秒以后波长拉长、走得慢下来，剩几道长弧，不收平，留给下一段接手
  const tone = new Int16Array(RN);
  function slopes(o, u) {
    const tau = u - T0, t2 = u - T2, rear = .5 * Math.max(0, u - T1 - .15), fade = 1 - .93 * sst(2.5, 4.0, u), d = Math.max(0, u - 2.7), W = 15 * tau - 12 * (d < 1 ? d * d / 2 : d - .5), long = 1 - .76 * sst(2.8, 4.5, u), far = .3 + .8 * tau + 3.4 * Math.max(0, tau - .3) ** 2, late = sst(2.9, 4, u);
    for (let i = 0; i < RN; i++) { const r = (i + .5) / RN * RM, k = 62 - 26 * sst(0, 1.2, r); let s = 0;
      const front = .1 * sst(0, .1, tau) + .92 * tau, hush = rear ? 1 - .85 * sst(rear + .25, rear - .15, r) : 1; s += sst(front, front - .3, r) * hush * fade * (.12 * Math.exp(-r / .22) + .05 * Math.exp(-r / .8)) * sst(1.6, .8, r) * Math.sin(k * r - tau * 17);
      if (t2 > 0) { const f2 = .04 + .62 * t2; s += sst(f2, f2 - .1, r) * sst(f2 - .55, f2 - .2, r) * .075 * Math.exp(-r / .35) * Math.exp(-t2 * 1.5) * Math.sin(95 * r - t2 * 30); }
      const ph = 52 * Math.log(1 + r) * long - W, amp = sst(far, far * .78, r) * sst(.35, .9, r) * sst(8.6, lerp(5, 3.2, late), r), w = Math.sin(ph) + .35 * (1 - late) * Math.sin(ph * 1.7 + 1);
      o[i] = s + amp * lerp(.028, .013, late) * w; tone[i] = amp * lerp(20, 88, late) * sst(lerp(.75, .8, late), lerp(.95, .92, late), Math.sin(ph + .6)); }
  }

  // ---- 人：蹲在石台边，右手伸出去，指尖点水 ----
  const CROUCH = pose('kneelGrill', {
    hip: [0, .37, -.12], hipR: [0, 44, 0], chest: [-6, 32, 6], head: [55, -50, 22], hand: {L: [-.2, .5, .28], R: [.12, .1, .7]}, elbow: {L: [-1, -.1, -.1], R: [.8, .1, -.5]},
    foot: {L: [-.2, .12, .24], R: [.14, .15, -.12]}, footR: {L: [-8, 0, 0], R: [8, -46, 0]}, knee: {L: [-.35, 1, .8], R: [.25, .12, 1]}, curl: {L: .35, R: .12}, mood: 'smile'});
  const AT = [-.8, LY, 2.72], FACE = 1.62;
  // 这一镜里的主角：雪衣收成大块的鼓包；共用人物的手太粗，不画，手在下面自己画。画完全部还回去
  const cool = m => m.map((c, i) => i < 2 ? fMix2(c, PAL.valley, .16 * (i ? 1 : 1.2)) : fMix2(c, PAL.steel2, .16)), fMix2 = (a, b, k) => mixc(rgb(a), rgb(b), k), cast = {};
  const dressed = f => {
    const w = cast.w || (cast.w = solvePerson({pose: CROUCH}).who), skin = cast.s || (cast.s = solvePerson({pose: CROUCH, who: 'heroIndoor'}).who.glove), old = {...w}, sk = [...skin];
    const N = cast.n || (cast.n = {quilt: .16, ...Object.fromEntries(['jacket', 'pants', 'hatC', 'hair', 'boot'].map(k => [k, cool(w[k])]))}), SK = cast.sk || (cast.sk = cool(skin));
    Object.assign(w, N); SK.forEach((c, i) => skin[i] = c); try { return f(); } finally { for (const k in N) if (!(k in old)) delete w[k]; Object.assign(w, old); sk.forEach((c, i) => skin[i] = c); }
  };
  // ---- 动作 ----  key([[秒, 值], …], u)：两个值之间慢起慢停；第三项写 'fast' 就越走越快
  const key = (K, u) => { let i = 0; while (i < K.length - 1 && u >= K[i + 1][0]) i++; if (i === K.length - 1 || u < K[0][0]) return K[u < K[0][0] ? 0 : i][1]; const a = K[i], b = K[i + 1], q = (u - a[0]) / (b[0] - a[0]); return a[1] + (b[1] - a[1]) * (b[2] === 'fast' ? q * q * (1.6 - .6 * q) : ease(q)); };
  // 身子往前倾多少：重心比手早动 0.1 秒左右。最后一点是忍不住笑，肩膀一耸一耸
  const lean = u => key([[0, 0], [.9, .06], [1.18, -.55], [1.46, 1], [1.72, .82], [2.0, .86], [2.4, .1], [2.8, 0], [3.5, -.3], [4.5, -.22]], u) + .13 * Math.sin((u - 2.8) * 15) * sst(2.8, 2.92, u) * sst(3.55, 3.0, u);
  const TIPY = [[0, .062], [.9, .058], [1.04, .058], [1.28, .118], [T0, -.002, 'fast'], [1.62, -.012], [1.9, -.006], [T1, 0, 'fast'], [2.34, .098], [2.62, .09], [4.5, .09]], TIPX = [[0, -.012], [1.04, -.012], [1.28, -.03], [T0, 0], [2.4, 0], [2.62, -.01], [4.5, -.01]], TIPZ = [[0, 0], [4.5, 0]];
  const BEND = [[0, .06], [1.04, .06], [1.24, .2], [T0, -.03], [1.75, .03], [T1, 0], [2.24, -.16], [2.62, .1], [4.5, .1]];      // 手腕：往上提的时候指尖拖在后面
  // 软的东西晚一拍：身子的速度过一遍会回弹的衰减，辫子先落后，再甩过头，再停
  const lag = u => { let s = 0; for (let i = 0; i < 22; i++) { const a = (i + .5) * .035, v = lean(Math.max(0, u - a + .0175)) - lean(Math.max(0, u - a - .0175)); s += v * Math.exp(-a * 5.2) * Math.cos((a - .08) * 9.5); } return s; };
  const FACES = {hold: {...MOODS.calm, eye: 1.02, open: 0, wide: .7, curve: .12, brow: .25, blush: .5}, wow: {...MOODS.calm, eye: 1.18, open: .22, wide: .8, curve: .5, brow: .9, blush: .6}, grin: {...MOODS.smile, eye: .92, open: .42, wide: 1.3, curve: 1, brow: .55, blush: 1}};
  const HA = -14, HB = -11, HC = 9;
  // 绒球：头一走它先留在后面，0.12 秒追上，再甩过头一点，停住。横竖两个数是头自己的格子，绒球半径 47
  const UP = u => key([[0, 0], [2.72, 0], [2.86, -.1], [3.42, 1.06], [3.7, 1], [4.5, 1]], u), whip = (f, u) => { let s = 0; for (let i = 0; i < 30; i++) { const a = (i + .5) * .02; s -= (f(Math.max(0, u - a + .01)) - f(Math.max(0, u - a - .01))) * Math.exp(-a * 6) * Math.cos(a * 13); } return s; };
  const POMX = u => 38 * lean(u) - 95 * UP(u), POMY = u => 10 * lean(u) - 30 * UP(u);
  const turned = (c, n) => { const nd = v3.norm(v3.cross(TD0, HD0)), t0 = v3.cross(HD0, nd), hd = v3.add(v3.mul(HD0, c), v3.mul(t0, n)), td = v3.sub(v3.mul(t0, c), v3.mul(HD0, n)); return {hd, td, nd}; };
  const mix3 = (a, b, k) => a.map((v, i) => lerp(v, b[i], k)), facing = (f, u) => { const k = home(u), d = sink(u); if (!k) return {...f, f0: f, home: 0, sink: 0}; const t = .3 * (1 - d), a = v3.sub(v3.mul(KNEE.hd, Math.cos(t)), v3.mul(KNEE.nd, Math.sin(t))), hd = v3.norm(v3.add(v3.mul(f.hd, 1 - k), v3.mul(a, k))), m = v3.add(v3.mul(f.nd, 1 - k), v3.mul(KNEE.nd, k)), nd = v3.norm(v3.sub(m, v3.mul(hd, v3.dot(m, hd)))); return {hd, nd, td: v3.cross(hd, nd), f0: f, home: k, sink: d}; };
  function act(u) {
    const l = lean(u), up = UP(u), nod = key([[0, 0], [1.04, 0], [1.26, -2.5], [1.56, 3], [2.0, 1.5], [2.5, 0]], u), b = -.55 * lag(u), eyes = key([[0, 0], [2.74, 0], [3.12, .72], [3.3, .72], [3.55, 1]], u);
    const mood = u < 2.6 ? mixPose(FACES.hold, FACES.wow, key([[0, 0], [T0 + .02, 0], [T0 + .2, 1], [2.1, .7], [2.6, .45]], u)) : mixPose(mixPose(FACES.hold, FACES.wow, .45), FACES.grin, key([[2.62, 0], [2.98, 1]], u));
    const a = key(BEND, u), c = Math.cos(a), n = Math.sin(a);
    return {pom: [whip(POMX, u), whip(POMY, u)], tip: [TOUCH[0] + key(TIPX, u), key(TIPY, u), TOUCH[2] + key(TIPZ, u)], ...facing(turned(c, n), u), hand: shapeAt(u), mood, look: [lerp(.2, -1, eyes), lerp(-.9, .25, eyes)],
      swing: {R: [-.8 + b, 0, -.4], L: [-.75 + b * .9, .1, .1]},
      pose: pose(CROUCH, {chest: [-6, 32 + 6.5 * l, 6], head: [55 + HA * up, -50 - 3 * l + nod + HB * up, 22 + HC * up], elbow: {L: [-1, -.1, -.1], R: mix3([.8, .1, -.5], [-.4, -.3, -1], ease(clamp((u - 2.4) / .45)))}})};
  }
  // 水珠：点下去溅起的几颗、挂在指尖又落回去的那一滴。[位置, 半径, 拉长多少]。只有在水面以上才画
  function beads(u) {
    const o = [], tau = u - T0;
    if (tau > 0 && tau < .4) for (let i = 0; i < 6; i++) { const a = i * 1.05 + .4 + rnd(i, 71), v = .16 + .16 * rnd(i, 72), y = (.62 + .3 * rnd(i, 73)) * tau - 3.2 * tau * tau; if (y > 0) o.push([[TOUCH[0] + Math.cos(a) * v * tau, y, TOUCH[2] + Math.sin(a) * v * tau], .0026 + .0018 * rnd(i, 74), 0]); }
    if (u > T1 + .03 && u < T2) { const tip = act(Math.min(u, TF)).tip, q = clamp((u - TF) / (T2 - TF)), h = tip[1] - .012; o.push([[tip[0], h * (1 - q * q), tip[2]], .0062 * sst(T1, T1 + .16, u), u < TF ? .5 + .5 * sst(TF - .1, TF, u) : .3]); }
    const t2 = u - T2; if (t2 > 0 && t2 < .22) o.push([[TOUCH[0], .34 * t2 * (1 - t2 / .22), TOUCH[2]], .0042, 0]);
    return o;
  }
  const drops = u => { for (const [p, rad, l] of beads(u)) { const a = P3(p), k = a[3] * rad, d = V3.eye[1] < 0 ? -1 : 1; g.fillStyle = PAL.steel2; g.beginPath(); g.ellipse(a[0], a[1], k, k * (1 + l * .5), 0, 0, TAU); g.moveTo(a[0] - k * .8, a[1]); g.lineTo(a[0], a[1] - d * k * (1 + l * 1.6)); g.lineTo(a[0] + k * .8, a[1]); g.fill(); fE(a[0] + k * .12, a[1], k * .72, k * .8, PAL.valley); fE(a[0] + k * .3, a[1] - k * .3, k * .3, k * .34, PAL.paper); } };

  // 手：一副真的骨架。局部坐标 [a 从手腕往指尖, b 往拇指那边, n 往手背外]，长度按整只手长 = 1，HS 是手长（米），约等于她下巴到发际
  // 四指从掌边各自的指根长出来，长短不一，三个关节往掌心弯；拇指从掌根侧面斜着出来
  const store = {};
  const HS = .225, HD0 = v3.norm([.62, -.78, .06]), TD0 = v3.norm([.78, .62, .2]);
  const FING = [      // 指根, 往拇指那边撇几度, 三节长, 四处粗细：食指、中指、无名指、小指
    {at: [.385, .12, 0], r: 4, l: [.28, .175, .13], w: [.062, .053, .046, .036]},
    {at: [.405, .035, .012], r: -2, l: [.31, .2, .135], w: [.064, .054, .047, .038]},
    {at: [.38, -.05, .004], r: -9, l: [.285, .185, .13], w: [.06, .051, .045, .036]},
    {at: [.325, -.12, -.014], r: -18, l: [.225, .145, .11], w: [.053, .045, .04, .032]}];
  // 手形：每根手指三个关节各弯几度（食指到小指），拇指 [张开, 往掌心压, 末节弯]，手腕外翻多少度
  const HANDS = {
    ease:  {f: [[16, 20, 10], [24, 30, 15], [31, 38, 20], [36, 42, 22]], t: [36, 14, 14], s: 1},      // 松着，刚伸过来
    point: {f: [[2, 7, 4], [38, 50, 26], [52, 62, 32], [60, 66, 34]], t: [46, 10, 8], s: 1},           // 食指伸出去点水，其余三根依次往回收
    press: {f: [[-9, 14, 9], [34, 46, 24], [48, 59, 30], [57, 64, 32]], t: [50, 8, 6], s: 1.15},        // 碰到水：食指微微往后弓
    lift:  {f: [[10, 26, 16], [26, 36, 20], [36, 46, 24], [43, 50, 26]], t: [40, 14, 14], s: .9},        // 提起来，指尖拖在后面
    reach: {f: [[6, 14, 8], [10, 18, 10], [14, 22, 12], [18, 24, 12]], t: [48, 6, 12], s: 1.1},        // 往膝盖上落：手指先伸过去
    rest:  {f: [[30, 30, 14], [36, 34, 16], [40, 38, 18], [42, 40, 20]], t: [58, 0, 14], s: .9}};      // 搭在膝上：四指顺着膝盖的弧垂下去
  const mixH = (a, b, k) => ({f: a.f.map((q, i) => q.map((v, j) => lerp(v, b.f[i][j], k))), t: a.t.map((v, i) => lerp(v, b.t[i], k)), s: lerp(a.s, b.s, k)});
  const HKEY = [[0, 'ease'], [1.0, 'ease'], [1.27, 'lift'], [T0 - .02, 'point'], [T0 + .16, 'press'], [T1 - .05, 'press'], [2.36, 'lift'], [2.68, 'lift'], [3.02, 'reach'], [3.16, 'reach'], [3.5, 'rest'], [4.5, 'rest']];
  const shapeAt = u => { let i = 0; while (i < HKEY.length - 2 && u >= HKEY[i + 1][0]) i++; const [a, A] = HKEY[i], [b, B] = HKEY[i + 1]; return mixH(HANDS[A], HANDS[B], ease(clamp((u - a) / (b - a)))); };
  const D2 = Math.PI / 180;
  // 一根手指的四个关节点。每往外一节晚弯一点，指尖才有拖尾
  const chain = (F, q, sp) => { const o = [[...F.at, F.w[0]]]; let t = 0, [a, b, n] = F.at; const y = F.r * sp * D2, ca = Math.cos(y), sb = Math.sin(y); for (let i = 0; i < 3; i++) { t += q[i] * D2; const l = F.l[i]; a += l * Math.cos(t) * ca; b += l * Math.cos(t) * sb; n -= l * Math.sin(t); o.push([a, b, n, F.w[i + 1]]); } return o; };
  const thumb = ([op, cu, tip]) => { const y = op * D2, c = cu * D2, o = [[.1, .06, -.035, .078], [.2, .125, -.05, .076]], P = [.2, .125, -.05], y1 = y, y2 = y - tip * D2, y3 = y - tip * 2 * D2; for (const [l, v, w] of [[.13, y1, .064], [.145, y2, .054], [.105, y3, .041]]) { P[0] += l * Math.cos(v); P[1] += l * Math.sin(v); P[2] -= l * Math.sin(c) * .7; o.push([...P, w]); } return o; };
  const bones = h => ({fing: FING.map((F, i) => chain(F, h.f[i], h.s)), th: thumb(h.t)});
  const inWorld = (A, w, p) => v3.add(w, v3.add(v3.mul(A.hd, p[0] * HS), v3.add(v3.mul(A.td, p[1] * HS), v3.mul(A.nd, p[2] * HS))));
  // 手腕在哪：食指尖落在 A.tip，往回推
  // 搭在膝上：手腕在膝盖上方，掌贴着膝面，手背朝上、略朝镜头。home 0 还在水面上，1 到了膝上；半路往上走一条弧。手指先碰到，手腕晚一点才塌下来
  const KNEE = {w: [-.602, .474, 2.46], hd: v3.norm([.88, -.44, -.1]), nd: v3.norm([.3, .74, -.6])}, home = u => ease(clamp((u - 2.6) / .62)), sink = u => ease(clamp((u - 3.2) / .3));
  const palm = A => { const o = overWater(A); if (!A.home) return o; const k = A.home; return [0, 1, 2].map(i => lerp(o[i], KNEE.w[i], k) + (i === 1 ? .06 * Math.sin(Math.PI * k) + .032 * k * (1 - A.sink) : 0)); };
  const overWater = A => { const c = chain(FING[0], A.hand.f[0], A.hand.s)[3], o = inWorld({...A, ...A.f0}, [0, 0, 0], [c[0] + c[3] * .8, c[1], c[2] - c[3] * .35]); return v3.sub(A.tip, o); };
  const man = A => { const w = palm(A), o = {who: 'hero', pose: A.pose, at: AT, face: FACE, noSkis: 1, sun: SUN, pin: {handR: v3.add(w, [-.05, .044, 0])}, look: A.look, mood: A.mood, folds: .35, swing: A.swing, pom: A.pom, skinUp: .4}; return o; };
  function hand(A0, J, leg) {
    const w = palm(A0), B = bones(A0.hand), k = P3(w)[3] * HS, C = cast.sk, to = p => { const q = P3(inWorld(A0, w, p)); return [q[0], q[1], (p[3] || 0) * HS * q[3], q[2]]; };
    const lx = .53, ly = V3.eye[1] < 0 ? .85 : -.85;      // 受光那一侧：右上（倒影里上下翻过来）
    // 一层：先铺暗面，再把同一形状往光那边挪，露出来的就是明暗交界
    const layer = (path, rad, edge = 1) => { g.fillStyle = C[1]; g.fill(path); g.save(); g.clip(path); g.fillStyle = C[3]; g.fill(path); g.translate(lx * rad * .22 * edge, ly * rad * .22 * edge); g.fillStyle = C[2]; g.fill(path); g.translate(lx * rad * .42, ly * rad * .42); g.fillStyle = C[1]; g.fill(path); g.restore(); };
    const cr = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
    // 一根：几个粗细不同的圆串成一条，两侧各走一条顺的边，指尖收圆
    const tube = q => { const n = 30, L = [], R = [], path = new Path2D(), mid = t => { const v = t * (q.length - 1), i = Math.min(q.length - 2, v | 0), f = v - i, a = q[Math.max(0, i - 1)], d = q[Math.min(q.length - 1, i + 2)]; return [0, 1, 2].map(j => cr(a[j], q[i][j], q[i + 1][j], d[j], f)); };
      for (let i = 0; i <= n; i++) { const p = mid(i / n), a = mid(Math.max(0, i / n - .03)), b = mid(Math.min(1, i / n + .03)), t = Math.atan2(b[1] - a[1], b[0] - a[0]); const nx = -Math.sin(t), ny = Math.cos(t); L.push([p[0] + nx * p[2], p[1] + ny * p[2]]); R.push([p[0] - nx * p[2], p[1] - ny * p[2]]); if (i === n) for (let v = 1; v < 10; v++) { const e = t + Math.PI / 2 - v / 10 * Math.PI; L.push([p[0] + Math.cos(e) * p[2], p[1] + Math.sin(e) * p[2]]); } }
      L.concat(R.reverse()).forEach((p, i) => i ? path.lineTo(p[0], p[1]) : path.moveTo(p[0], p[1])); path.closePath(); for (const p of q) { path.moveTo(p[0] + p[2], p[1]); path.arc(p[0], p[1], p[2], 0, TAU, true); } return path; };
    // 掌：手腕和四个指根撑起来的一块，外面绷一圈
    const PALM = [[-.02, .045, 0, .062], [-.02, -.045, 0, .06], [.12, .06, -.02, .075], [.14, -.07, -.02, .072], [.23, -.105, -.02, .06], ...FING.map(F => [...F.at, F.w[0] * 1.06])].map(to);
    const pts = PALM.flatMap(p => Array.from({length: 18}, (_, i) => [p[0] + Math.cos(i / 18 * TAU) * p[2], p[1] + Math.sin(i / 18 * TAU) * p[2]])).sort((a, b) => a[0] - b[0] || a[1] - b[1]), half = l => { const o = []; for (const p of l) { while (o.length > 1 && (o.at(-1)[0] - o.at(-2)[0]) * (p[1] - o.at(-2)[1]) - (o.at(-1)[1] - o.at(-2)[1]) * (p[0] - o.at(-2)[0]) <= 0) o.pop(); o.push(p); } return o.slice(0, -1); }, hull = half(pts).concat(half([...pts].reverse())), body = new Path2D(); hull.reverse().forEach((p, i) => i ? body.lineTo(...p) : body.moveTo(...p)); body.closePath();      // 和 tube 同一个绕向，才能拼成一块
    // 小臂露出来的一小截：从袖口里出来，到手腕最细，再接上掌
    const el = J.side.R.elb, back = v3.norm(v3.sub(el, w)), arm = tube([[...P3(v3.add(w, v3.mul(back, .05))).slice(0, 2), .125 * k], [...P3(v3.add(w, v3.mul(back, .025))).slice(0, 2), .115 * k], to([.03, 0, 0, .112]), to([.13, 0, -.01, .12])]);
    const parts = [...B.fing.map(f => ({q: f.map(to), r: f[1][3] * k, f: 1})), {q: B.th.map(to), r: .06 * k}].map(p => ({...p, z: p.q.slice(1).reduce((a, v) => a + v[3], 0) / (p.q.length - 1)})), zp = PALM.reduce((a, v) => a + v[3], 0) / PALM.length;
    if (leg && A0.home > .6) {      // 贴身的影子：手的形状往下挪一点，只印在裤腿上；越贴近越实
      const c = store.palmShade || (store.palmShade = canvas(LEGBOX[2], LEGBOX[3])), x = c.x, near = .4 + .6 * A0.sink, e = lerp(.2, .07, A0.sink) * k; x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'copy'; x.drawImage(leg, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = PAL.ink || '#14192a'; const all = new Path2D(); for (const p of [body, ...parts.filter(p => p.f).map(p => tube(p.q))]) all.addPath(p); x.setTransform(1, 0, 0, 1, -LEGBOX[0] - e * .5, -LEGBOX[1] + e); x.fill(all); x.globalCompositeOperation = 'source-over';
      g.globalAlpha = .62 * near * clamp((A0.home - .6) / .4); g.drawImage(c, LEGBOX[0], LEGBOX[1]); g.globalAlpha = 1;
    }
    body.addPath(arm); parts.sort((a, b) => b.z - a.z);
    // 拇指在掌那边，先画；掌和小臂是一块；四指从掌上接着长出去，指根那一小弧暗面就是指节
    for (const p of parts) if (!p.f && p.z > zp) layer(tube(p.q), p.r); layer(body, .1 * k, .7); for (const p of parts) if (p.f || p.z <= zp) layer(tube(p.q), p.r);
    // 袖口：一圈收紧的罗纹，袖子的鼓包收进来，手腕从里面出来。口上看得见一线暗的里子
    const c0 = P3(v3.add(w, v3.mul(back, .1))), c1 = P3(v3.add(w, v3.mul(back, .042))), t = Math.atan2(c1[1] - c0[1], c1[0] - c0[0]), ux = Math.cos(t), uy = Math.sin(t), r0 = .215 * k, r1 = .185 * k, jk = cast.n.jacket, up = (-uy * lx + ux * ly) > 0 ? 1 : -1, P = (c, r, v, e = 0) => [c[0] - uy * up * r * v + ux * r * e, c[1] + ux * up * r * v + uy * r * e];
    const ribs = new Path2D(); ribs.moveTo(...P(c0, r0, 1)); ribs.quadraticCurveTo(...P(c0, r0, 1.08, .25), ...P(c1, r1, 1)); ribs.quadraticCurveTo(...P(c1, r1, .6, .34), ...P(c1, r1, 0, .34)); ribs.quadraticCurveTo(...P(c1, r1, -.6, .34), ...P(c1, r1, -1)); ribs.quadraticCurveTo(...P(c0, r0, -1.08, .25), ...P(c0, r0, -1)); ribs.quadraticCurveTo(...P(c0, r0, 0, -.5), ...P(c0, r0, 1)); ribs.closePath();
    g.save(); g.clip(ribs); g.fillStyle = jk[2]; g.fill(ribs); g.globalAlpha = 1 - A0.home; g.fillStyle = jk[1]; g.beginPath(); for (const q of [P(c0, r0, 1.3, -1), P(c0, r0, .02, -1), P(c1, r1, .5, .6), P(c1, r1, 1.3, .6)]) g.lineTo(...q); g.fill(); g.globalAlpha = 1; g.strokeStyle = jk[3]; g.lineWidth = .035 * k; g.beginPath(); g.moveTo(...P(c1, r1, 1)); g.quadraticCurveTo(...P(c1, r1, .6, .34), ...P(c1, r1, 0, .34)); g.quadraticCurveTo(...P(c1, r1, -.6, .34), ...P(c1, r1, -1)); g.stroke();
    g.strokeStyle = jk[3]; g.lineWidth = .02 * k; g.lineCap = 'round'; g.globalAlpha = .55; for (const v of [-.6, -.2, .2]) { g.beginPath(); g.moveTo(...P(c0, r0, v, .12)); g.lineTo(...P(c1, r1, v, .3 * Math.sqrt(1 - v * v) - .1)); g.stroke(); } g.restore();
  }
  // 人分四层：远处那条腿 → 躯干和左胳膊 → 近处这条腿 → 右胳膊和头。蹲着的时候腿和胯不动，只烘焙一次，远的那条直接印进石台和倒影的底图。layerOf 只画名字对得上的那几层，head 为 0 就不画头
  const layerOf = (A, only, head, lod) => { const w = cast.w, face = w.face; if (!head) w.face = 0; try { return drawPerson({...man(A), hide: new RegExp(`^(?!${only})`), ...(lod === undefined ? {} : {lod})}); } finally { w.face = face; } };
  const LEGBOX = [0, 940, 520, 400];
  const legs = mirrored => keep(mirrored ? 'legs2' : 'legs', () => {
    const [x, y, w, h] = LEGBOX, c = mirrored ? canvas(QW, QH, 1) : canvas(w, h), old = g; g = c.x; if (mirrored) g.setTransform(Q, 0, 0, -Q, 0, QH); else g.translate(-x, -y); layerOf(act(0), 'legR|bootR', 0, mirrored ? 1 : undefined);
    if (!mirrored) { const q = c.x.getImageData(88 - x, 1117 - y, 1, 1).data; g.fillStyle = `rgb(${q[0]},${q[1]},${q[2]})`; g.beginPath(); g.ellipse(47, 1117, 18, 9, 0, 0, TAU); g.fill(); }      // 大腿和小腿相接处漏了一小片亮的，像裤子上破了个洞，用旁边的暗面补上
    g = old; return c; });
  const farLeg = lod => dressed(() => layerOf(act(0), 'legL|bootL|seat', 0, lod));
  function hero(A, mirrored) {
    dressed(() => { const lod = 2; layerOf(A, 'torso|collar|armL', 0, lod); const c = legs(mirrored);
      const leg = () => { if (mirrored) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(c, 0, 700, 330, QH - 700, 0, 700, 330, QH - 700); g.restore(); } else g.drawImage(c, LEGBOX[0], LEGBOX[1]); }, arm = () => { g.save(); if (!mirrored && A.home > .3) { const p = new Path2D(); p.rect(-200, -200, 1500, 2400); p.rect(-200, 985, 526, 1200); g.clip(p, 'evenodd'); } layerOf(A, '-', 1, lod); g.restore(); const P = layerOf(A, 'armR', 0, lod); hand(A, P.J, mirrored ? null : c); };      // 头和辫子先画，袖子和手整个压在辫子上面；搭膝以后近侧的辫梢全在袖子后头，从手腕边上漏出来的一点不画
      if (mirrored && A.home > .6) { arm(); leg(); } else { leg(); arm(); } });      // 手搭在膝上以后，从水底下往上看，是膝盖挡着手
  }

  // 洞外飘着的雪：在洞口外面几米，真的落在那个空间里，所以水里也有一份
  function flakes(u) { for (let i = 0; i < 90; i++) { const z = ZM + .4 + 3.5 * rnd(i, 1), y = 4.4 * (1 - fract(rnd(i, 2) + u * (.13 + .06 * rnd(i, 3)))), x = -2.6 + 5.2 * rnd(i, 4) + .18 * Math.sin(u * 1.3 + i); const h = (ZM - V3.eye[2]) / (z - V3.eye[2]), X = V3.eye[0] + (x - V3.eye[0]) * h, Y = V3.eye[1] + (y - V3.eye[1]) * h; if (X * X + Y * Y > (R - .06) ** 2 || Y * V3.eye[1] < .02) continue; const p = P3([x, y, z]), r = 2 + 3.2 * rnd(i, 5); fE(p[0], p[1], r, r * 1.15, PAL.paper); } }
  const waterTop = () => keep('y0', () => { view3(VIEW); return Math.floor((P3([0, 0, ZM])[1] - 30) * Q) / Q; });
  // 人落在石台上的影子：上身只前后挪两三厘米，影子直接印进石台那张图里
  const shaded = () => keep('shaded', () => { const o = world(), old = g, D0 = canvas(W, H), TB = canvas(W, waterTop(), 0, 1); D0.x.drawImage(o.D, 0, 0); TB.x.drawImage(o.D, 0, 0); g = o.D.x; view3(VIEW); g.save(); g.globalCompositeOperation = 'source-atop'; personShadow({...man(act(T0)), height: () => LY}).draw(PAL.clothSh, .5); g.restore(); farLeg(); g = old; const y0 = waterTop(), T = canvas(W, y0, 0, 1); T.x.drawImage(o.D, 0, 0); return {...o, T, y0, D0, TB}; });      // D0、TB：没有人、没有她的腿和影子的那一份，第 6 到 7 的路把人和背景拆开走时用
       // T：水面以上那半张，没有透明的地方，画起来快
  // 越往脚下看水越透的那层暗，和 patch 里的 re 是同一条
  const veil = y0 => keep('veil', () => { const h = Math.round((H - y0) / 4), w = W / 4, c = canvas(w, h), im = c.x.createImageData(w, h); view3(VIEW); for (let y = 0, n = 0; y < h; y++) for (let x = 0; x < w; x++, n += 4) { const d = ray3((x + .5) * 4, y0 + (y + .5) * 4); for (let e = 0; e < 3; e++) im.data[n + e] = DEEP[e]; im.data[n + 3] = 255 * (1 - lerp(.95, .66, sst(.08, .5, -d[1]))); } c.x.putImageData(im, 0, 0); return c; });
  // 钢板上的反光随水晃：一层顺着弧面走的光带，跟着水圈一明一暗、来回滑。水平下来它也停
  const GL = 4, GB = [360, 480, 720, 520], glints = () => keep('glints', () => { const w = GB[2] / GL, h = GB[3] / GL, c = canvas(w, h), im = c.x.createImageData(w, h); view3(VIEW); for (let y = 0, n = 0; y < h; y++) for (let x = 0; x < w; x++, n += 4) {
    const sx = GB[0] + (x + .5) * GL, sy = GB[1] + (y + .5) * GL, [dx, dy, dz] = ray3(sx, sy), A = dx * dx + dy * dy, B0 = EYE[0] * dx + EYE[1] * dy, t = (-B0 + Math.sqrt(B0 * B0 - A * (EYE[0] ** 2 + EYE[1] ** 2 - R * R))) / A, z = t * dz, Y = EYE[1] + t * dy; if (z > ZM - .3 || Y < .05) continue;
    const a = Math.atan2(Y, EYE[0] + t * dx), v = Math.abs(ns(a * 2.6 + .4 * ns(a * 4, z), z * 1.15 + a * .6)), k = sst(.2, .0, v) * sst(3.5, 6.5, z) * sst(GB[1] + 10, GB[1] + 90, sy) * sst(GB[0], GB[0] + 60, sx); im.data[n] = 213; im.data[n + 1] = 226; im.data[n + 2] = 234; im.data[n + 3] = 120 * k; } c.x.putImageData(im, 0, 0); return c; });

  shot(5, {
    cam: () => [EYE[0] * 100, EYE[1] * 100, 0],
    moments: () => [['s6_ready', '手先抬一点', 1.04, 1.28], ['s6_dip', '手指落下去', 1.28, T0], ['s6_touch', '指尖点到水面', T0], ['s6_ring', '水圈推出去，洞口的倒影从近到远晃散', T0, 3], ['s6_arcs', '水纹拉长，剩几道长弧', 3.2, 4.5], ['s6_lift', '手指离开水', T1, 2.34], ['s6_drop', '一滴水落回水面，第二圈小水纹', T2], ['s6_laugh', '忍不住笑，肩膀耸两下', 2.8, 3.5], ['s6_look', '抬头看向洞口，手收回膝上', 2.62, 3.42]],
    draw(u, d, t, empty) {      // empty：只画背景，不画她和她的倒影
      const sh = shaded(), {y0, cut, right} = sh, D = empty ? sh.D0 : sh.D, T = empty ? sh.TB : sh.T, mir = mirror(), A = act(u), x = mir.C.x, main = g, flip = q => [q[0], -q[1], q[2]];
      const all = patch('all', 0, y0, QW, Math.round(QH - y0 * Q), Q), near = patch('near', ...NEAR, 1), gl = glints();      // 第一格就备好，免得点下去那一下卡住
      // 水里：隧道的倒影 + 人的倒影，再按水圈打碎
      x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.drawImage(empty ? mir.S0 : mir.S, 0, TOP, QW, QH - TOP, 0, TOP, QW, QH - TOP); x.setTransform(Q, 0, 0, -Q, 0, QH); g = x;
      view3({...VIEW, eye: flip(VIEW.eye), at: flip(VIEW.at)}); flakes(u); if (!empty) hero(A, 1); drops(u); g = main; view3(VIEW);
      if (u <= T0) { g.drawImage(mir.C, 0, y0 * Q, QW, QH - y0 * Q, 0, y0, W, H - y0); g.drawImage(veil(y0), 0, y0, W, H - y0); }      // 还没点下去：水是平的，倒影原样放上去就行
      else { slopes(slope, u); const s = new Uint32Array(x.getImageData(0, TOP, QW, QH - TOP).data.buffer); water(all, s); water(near, s); }
      g.drawImage(T, 0, 0); g.drawImage(D, 0, y0, W, cut - y0, 0, y0, W, cut - y0); g.drawImage(D, 0, cut, right, H - cut, 0, cut, right, H - cut);
      const lap = sst(T0 + .1, T0 + .8, u) * (1 - .8 * sst(2.9, 4.4, u)); if (lap > 0) { g.globalAlpha = lap * (.55 + .45 * Math.sin(u * 4.6)); g.drawImage(gl, GB[0] + 7 * Math.sin(u * 2.3), GB[1] + 5 * Math.sin(u * 3.4), GB[2], GB[3]); g.globalAlpha = 1; }
      flakes(u); if (!empty) hero(A); drops(u); paperGrain();
    },
  });
})();
