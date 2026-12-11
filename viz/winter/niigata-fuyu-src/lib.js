const keys = (t, ks) => {                  // 关键帧之间平滑过渡：[[时间, 值], ...]，值可以是数或数组
  if (t <= ks[0][0]) return ks[0][1];
  for (let i = 1; i < ks.length; i++) if (t <= ks[i][0]) {
    const k = ease(clamp((t - ks[i - 1][0]) / (ks[i][0] - ks[i - 1][0]))), a = ks[i - 1][1], b = ks[i][1];
    return Array.isArray(a) ? a.map((v, n) => lerp(v, b[n], k)) : lerp(a, b, k);
  }
  return ks[ks.length - 1][1];
};

const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
function snowCaps(src, maxTh) {
  const w = src.width, h = src.height, a = src.getContext('2d').getImageData(0, 0, w, h).data;
  const on = (x, y) => a[(y * w + x) * 4 + 3] > 127;
  const edge = new Uint8Array(w * h), th = new Float32Array(w * h);
  for (let y = 1; y < h; y++) for (let x = 0; x < w; x++) if (on(x, y) && !on(x, y - 1)) edge[y * w + x] = 1;
  const near = (x, y) => edge[y * w + x] ? y : edge[(y - 1) * w + x] ? y - 1 : edge[(y + 1) * w + x] ? y + 1 : -1;
  // 1) 每个上沿点有多「平」：左右 ±10 像素里有多少点也在同一高度附近
  for (let y = 2; y < h - 1; y++) for (let x = 10; x < w - 10; x++) {
    if (!edge[y * w + x]) continue;
    let n = 0; for (let dx = -10; dx <= 10; dx++) if (near(x + dx, y) >= 0) n++;
    th[y * w + x] = maxTh * clamp((n - 9) / 10);
  }
  // 2) 沿着上沿左右平滑，雪檐两头圆圆地收掉，中间略有起伏
  const out = document.createElement('canvas'); out.width = w; out.height = h;
  const o = out.getContext('2d'), img = o.createImageData(w, h), d = img.data;
  for (let y = 2; y < h - 1; y++) for (let x = 10; x < w - 10; x++) {
    if (!edge[y * w + x]) continue;
    let sum = 0, cnt = 0;
    for (let dx = -5; dx <= 5; dx++) { const yy = near(x + dx, y); sum += yy >= 0 ? th[yy * w + x + dx] : 0; cnt++; }
    const t0 = sum / cnt * (.85 + .15 * Math.sin(x * .21) * Math.sin(x * .07));
    if (t0 < .5) continue;
    for (let k = -1; k < Math.ceil(t0); k++) {                  // 往上堆 t0 个像素（多盖住字的上沿一个像素）
      const yy = y - 1 - k; if (yy < 0) break;
      const j = (yy * w + x) * 4, f = clamp(t0 - k), shade = clamp((k + 1) / Math.max(1, t0));
      d[j] = Math.round(196 + 54 * shade); d[j + 1] = Math.round(210 + 42 * shade); d[j + 2] = Math.round(234 + 21 * shade);
      d[j + 3] = Math.max(d[j + 3], Math.round(255 * f));
    }
  }
  o.putImageData(img, 0, 0);
  return out;
}
const TITLE_FONT = `900 134px ${FONTS.cjk}`;
let titleCaps = null, titleMask = null; const faceLayers = {};
const TWORK = mk(860, 300), twx = TWORK.getContext('2d'), TSHEEN = mk(96, 24);
function vnoise(x, y) {                         // 平滑的二维噪声，0~1
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const h = (a, b) => fract(Math.sin(a * 127.1 + b * 311.7) * 43758.5453);
  return lerp(lerp(h(xi, yi), h(xi + 1, yi), u), lerp(h(xi, yi + 1), h(xi + 1, yi + 1), u), v);
}
// 前三个字端端正正（先保证好认）；只有最后一个字松了，靠一颗大铁钉挂着，往右下耷拉一点。第二个字从上到下裂了一道大缝。
const TILT = [[0, 0], [0, 0], [0, 0], [5.5, 9]];       // [角度（度）, 上下错开的像素]
FONTS.kai = '"LXGW WenKai","Source Han Sans SC",sans-serif';
const CHALK = '#faf6ec', CHALK_Y = '#bfe6ff', PLANKS = {};
function woodBoard(key, w, h, seed, opt = {}) {
  if (PLANKS[key]) return PLANKS[key];
  const M = 30, cw = w + M * 2, ch = h + M * 2, thick = opt.thick ?? 15, tone = opt.tone ?? 1;
  const mc = mk(cw, ch), mx2 = mc.getContext('2d');
  const top = x => M + 3.5 * Math.sin(x / 61 + seed) + 2 * Math.sin(x / 17 + seed * 2) + (x - cw / 2) * (rnd(seed, 1) - .5) * .03;
  const bot = x => M + h + 3 * Math.sin(x / 47 + seed * 3) + 2 * Math.sin(x / 13 + seed) + (x - cw / 2) * (rnd(seed, 2) - .5) * .04;
  const lef = y => M + 4 * Math.sin(y / 15 + seed) + (rnd(seed, 3) - .5) * 10 * (y - M) / h, rig = y => M + w + 4 * Math.sin(y / 12 + seed * 5) + (rnd(seed, 4) - .5) * 12 * (y - M) / h;
  mx2.fillStyle = '#fff'; mx2.beginPath();
  for (let x = M + 7; x <= M + w - 5; x += 4) mx2.lineTo(x, top(x));
  for (let y = M + 6; y <= M + h - 8; y += 4) mx2.lineTo(rig(y), y);
  for (let x = M + w - 9; x >= M + 4; x -= 4) mx2.lineTo(x, bot(x));
  for (let y = M + h - 5; y >= M + 9; y -= 4) mx2.lineTo(lef(y), y);
  mx2.closePath(); mx2.fill();
  mx2.globalCompositeOperation = 'destination-out';                              // 边上磕掉的几个小缺口
  for (let i = 0; i < 5; i++) { const onTop = rnd(i, seed + 5) > .5, x = M + 20 + rnd(i, seed + 6) * (w - 40); mx2.beginPath(); mx2.ellipse(x, onTop ? top(x) - 1 : bot(x) + 1, 5 + rnd(i, seed + 7) * 9, 2.5 + rnd(i, seed + 8) * 3, 0, 0, TAU); mx2.fill(); }
  const m = mx2.getImageData(0, 0, cw, ch).data, Hm = new Float32Array(cw * ch), Ao = new Float32Array(cw * ch);
  for (let k = 0; k < cw * ch; k++) Hm[k] = Ao[k] = m[k * 4 + 3] / 255;
  blurF(Hm, cw, ch, 2); blurF(Ao, cw, ch, 6);
  const face = mk(cw, ch), fc = face.getContext('2d'), img = fc.createImageData(cw, ch), d = img.data;
  const kx = M + w * (.2 + rnd(seed, 9) * .6), ky = M + h * (.3 + rnd(seed, 10) * .4), L = [-.55, -.72, .42], ll = Math.hypot(...L);
  const splits = [[M, M + h * (.25 + rnd(seed, 11) * .5), 1, 60 + rnd(seed, 12) * 130], [M + w, M + h * (.25 + rnd(seed, 13) * .5), -1, 50 + rnd(seed, 14) * 150]];
  for (let y = 1; y < ch - 1; y++) for (let x = 1; x < cw - 1; x++) {
    const k = y * cw + x, al = m[k * 4 + 3]; if (!al) continue;
    const kd = Math.hypot((x - kx) * .55, y - ky), kn = Math.exp(-kd * kd / 260);
    const v = y + (vnoise(x / 170 + seed, y / 46) - .5) * 14 + Math.sign(y - ky) * 16 * Math.exp(-kd * kd / 2600);       // 纹理绕着木节走
    let dark = clamp(.08 + .44 * vnoise(x / 240 + seed, v / 11) + .36 * vnoise(x / 66 + seed * 3, v / 2.1) + .5 * Math.pow(vnoise(x / 120 + seed * 5, v / 1.15), 4) + .7 * kn * (.6 + .4 * Math.sin(kd * 1.1)));
    const end = Math.max(1 - (x - M) / 26, 1 - (M + w - x) / 26, 0); dark = clamp(dark + .3 * end * end);            // 两端颜色深
    let r = lerp(176, 86, dark), gg = lerp(132, 56, dark), b = lerp(92, 34, dark);
    const grey = clamp((vnoise(x / 90 + seed * 2, y / 30) - .42) * 2.2) * .42; r = lerp(r, 128, grey); gg = lerp(gg, 118, grey); b = lerp(b, 108, grey);
    let crack = 0;
    for (const [sx, sy, dir, len] of splits) { const u = (x - sx) * dir / len; if (u < 0 || u > 1) continue; const dy = Math.abs(y - (sy + 4 * Math.sin(u * 6 + seed))), half = 2.6 * (1 - u); if (dy < half + .7) crack = Math.max(crack, clamp(1.3 - dy / (half + .7))); }
    r = lerp(r, 26, crack * .9); gg = lerp(gg, 14, crack * .9); b = lerp(b, 8, crack * .9);
    const edge = 1 - clamp((Ao[k] - .5) / .42), wear = edge * edge * (.2 + .5 * vnoise(x / 13, y / 13 + seed));
    r = lerp(r, 206, wear); gg = lerp(gg, 170, wear); b = lerp(b, 128, wear);
    const gx = (Hm[k + 1] - Hm[k - 1]) * 3, gy = (Hm[k + cw] - Hm[k - cw]) * 3, sh = (-gx * L[0] - gy * L[1] + L[2]) / Math.hypot(gx, gy, 1) / ll - L[2] / ll;
    const mul = tone * (1 + (sh > 0 ? sh * .7 : sh * .8)) * (1 - .12 * (y - M) / h);
    d[k * 4] = clamp(r * mul, 0, 255); d[k * 4 + 1] = clamp(gg * mul, 0, 255); d[k * 4 + 2] = clamp(b * mul, 0, 255); d[k * 4 + 3] = al;
  }
  fc.putImageData(img, 0, 0);
  if (opt.paint) {                                                               // 粉笔字：笔画边上一圈擦开的粉、笔画里颗粒状的漏底（木纹凹下去的地方挂不住粉）
    const tc = mk(cw, ch), tx = tc.getContext('2d'), g0 = g; g = tx; tx.translate(M, M); opt.paint(tx); g = g0;
    tx.setTransform(1, 0, 0, 1, 0, 0); tx.globalCompositeOperation = 'destination-out';
    const id = tx.getImageData(0, 0, cw, ch), dd = id.data;
    for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) { const k = (y * cw + x) * 4 + 3; if (!dd[k]) continue;
      const grain = vnoise(x / 2.2 + seed, y / 1.1) * .6 + vnoise(x / 50 + seed, y / 2.4) * .5, hole = clamp((grain - .62) * 5);     // 顺着木纹的细碎漏底
      dd[k] = dd[k] * (1 - .3 * hole) * (.94 + .06 * rnd(x, y)); }
    tx.putImageData(id, 0, 0); tx.globalCompositeOperation = 'source-over';
    const hz = mk(cw, ch), hx = hz.getContext('2d'); hx.filter = 'blur(5px)'; hx.drawImage(tc, 0, 0); hx.filter = 'none';
    fc.globalCompositeOperation = 'source-atop'; fc.globalAlpha = .08; fc.drawImage(hz, 0, 0); fc.globalAlpha = 1; fc.drawImage(tc, 0, 0); fc.globalCompositeOperation = 'source-over';
  }
  (opt.nails ?? [[26, 24], [w - 28, 26]]).forEach(([nx, ny], q) => {            // 大铁钉，下面一道锈水
    const X = M + nx, Y = M + ny;
    const rg = fc.createLinearGradient(0, Y, 0, Y + 46); rg.addColorStop(0, 'rgba(92,44,18,.5)'); rg.addColorStop(1, 'rgba(92,44,18,0)'); fc.globalCompositeOperation = 'source-atop'; fc.fillStyle = rg; fc.fillRect(X - 3.5, Y, 7, 46); fc.globalCompositeOperation = 'source-over';
    fc.fillStyle = 'rgba(24,12,6,.5)'; fc.beginPath(); fc.ellipse(X + 5, Y + 6, 9, 6, .6, 0, TAU); fc.fill();
    const ng = fc.createRadialGradient(X - 2.5, Y - 2.5, 1, X, Y, 9); ng.addColorStop(0, '#b3a898'); ng.addColorStop(.5, '#5f554d'); ng.addColorStop(1, '#27201c');
    fc.fillStyle = ng; fc.beginPath(); fc.ellipse(X, Y, 8.5, 7.8, q, 0, TAU); fc.fill();
  });
  const out = mk(cw, ch), oc = out.getContext('2d'), side = mk(cw, ch), sc = side.getContext('2d');
  for (let dd = thick; dd >= 1; dd--) {                                          // 厚度：下沿和右沿的切面，带几道端面的线
    sc.globalCompositeOperation = 'copy'; sc.drawImage(mc, 0, 0); sc.globalCompositeOperation = 'source-in'; sc.fillStyle = dd > thick - 2 ? '#1a0f08' : dd % 4 === 0 ? '#2c1b0f' : '#3e2817'; sc.fillRect(0, 0, cw, ch);
    oc.drawImage(side, dd * .5, dd);
  }
  oc.drawImage(face, 0, 0);
  out.M = M; return PLANKS[key] = out;
}
// 大字的木牌。s: scene() 的结果；segs: [[文字, 是否金色], ...]；sub: 第二行小字
