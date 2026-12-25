// 第 5 镜 → 第 6 镜：飘到镜头跟前的雪粉越来越亮，亮成隧道尽头那个圆洞口的光
// 贯穿的东西是这片暖白的光。镜头往后退进隧道，第 5 镜留在洞口里接着演：她在粉里淡下去，同时钢壁从四周一圈圈框进来。整屏全白的时刻一格也没有
//   0 她还隐约看得见 → 0.03 四角先暗，洞口框进来 → 0.18 洞口里亮到底 → 0.2～0.5 白里透出雪谷，深的岩石先出来，水面把它倒过来 → 0.4 往后她从左边画外露出来 → 0.8 停稳，就是第 6 镜第一格
// 镜头只沿隧道往后退，方向不变。这时画面上深 z 的东西，等于最后那一格绕着灭点放大 z / (z - 眼睛退到哪) 倍。
//   所以把第 6 镜第一格拆成「隧道」「水里的她」「她」三张，隧道再按深浅切成一段段，各放大各的，远的先画
(() => {
  const LEN = .8, TRIM = .3, TURN = .19, WHITE = [255, 250, 240], css = `rgb(${WHITE})`;
  const R = 2.2, ZM = 12.3, LX = -.62, LY = .075, LZ = 7.4, HERO = 2.72, STEP = .3125;      // 隧道半径、洞口多远、石台的边和高、到哪为止、她在多深。和第 6 镜一样
  const BACK = 9.75;                                                    // 一开始眼睛在多深：洞口刚好比画面大一圈
  const canvas = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; c.x = c.getContext('2d'); return c; };
  // 洞口在画面上的大小按倍数匀着缩：接着雪粉飘过来的劲，一上来就快，最后慢慢停住
  const eyeAt = s => { const q = clamp(s / LEN), e = 1 - (1 - q) ** 2.6, m = (ZM / (ZM - BACK)) ** (1 - e); return ZM - ZM / m; };

  // ---- 第 6 镜第一格拆成几张。直接叫它自己画，画的时候借用几个共用函数插一脚，画完还回去 ----
  let P = null;
  function parts() {
    if (P) return P;
    const old = g, v0 = V3, F = canvas(), bg = canvas(), her = canvas(), wet = canvas(), M = canvas();
    const V = window.view3, Q3 = window.P3; let view, stage = 0, C, clean;
    const raw = (x, f) => { x.save(); x.setTransform(1, 0, 0, 1, 0, 0); f(); x.restore(); }, wipe = c => { const x = c.getContext('2d'); raw(x, () => x.clearRect(0, 0, c.width, c.height)); };
    // 纸纹是整张盖上去的一层，这里不要：放大了会变粗，路自己最后再盖
    for (const c of [F, M]) c.x.drawImage = function (img, ...a) { if (a.length === 2 && img.width === W && img.height === H) return; return CanvasRenderingContext2D.prototype.drawImage.call(this, img, ...a); };
    try {
      g = F.x; SCN[5].draw(0, DUR[5], CUT[5]);      // 整张
      // 第二遍：雪不画；人开始画之前先把底存下来、擦干净，人就单独留在一张上。水里一遍，水面上一遍
      window.view3 = o => {
        const r = V(o); if (g !== M.x && stage === 0) { stage = 1; C = g.canvas; }
        else if (g === M.x && stage === 2) { stage = 3; view = r; wet.x.drawImage(C, 0, 0, W, H); wipe(C); const x = C.getContext('2d'); raw(x, () => x.drawImage(clean, 0, 0)); }
        return r; };
      window.P3 = p => {
        const r = Q3(p); if ((stage === 1 || stage === 3) && r[2] > ZM) return [-9999, -9999, r[2], 0];      // 洞外的雪
        if (stage === 1) { stage = 2; clean = document.createElement('canvas'); clean.width = C.width; clean.height = C.height; clean.getContext('2d').drawImage(C, 0, 0); wipe(C); }
        else if (stage === 3) { stage = 4; bg.x.drawImage(M, 0, 0, W, H); wipe(M); }
        return r; };
      g = M.x; SCN[5].draw(0, DUR[5], CUT[5]); her.x.drawImage(M, 0, 0, W, H);
    } finally { window.view3 = V; window.P3 = Q3; g = old; V3 = v0; }
    // 水里的她：颜色照整张里的（已经隔着水暗下去了），形状照单独那张
    const y0 = H / 2; wet.x.globalCompositeOperation = 'source-in'; wet.x.drawImage(F, 0, 0, W, H); wet.x.globalCompositeOperation = 'source-over'; wet.x.clearRect(0, 0, W, y0);
    V(view); const far = P3(v3.add(view.eye, [0, 0, 1e6])), VP = [far[0], far[1]];
    const at = (x, y, z) => { const p = P3([x, y, z]); return [p[0] - VP[0], p[1] - VP[1]]; };
    // 深 z 处隧道的截面，一个圆（下半是倒影）
    const ring = z => Array.from({length: 96}, (_, i) => at(Math.cos(i / 96 * TAU) * R, Math.sin(i / 96 * TAU) * R, z));
    // 隧道按 STEP 米切，洞口那一圈铁边再切细
    const zs = []; for (let z = 1.25; z < ZM - .3; z += STEP) zs.push(z); zs.push(ZM - .22, ZM - .1, ZM);
    const rings = zs.map(z => ({z, p: ring(z)})), ledge = z => { const o = V3; V3 = view; const l = [at(LX, LY, z), at(-Math.sqrt(R * R - LY * LY), LY, z), at(LX, -LY, z)]; V3 = o; return l; };
    const leg = legOff(bg, her, clean, view), box = [bounds(her), bounds(wet), bounds(leg)];
    const wall = bare(bg, view);
    P = {wall, bg, her, wet, leg, box, VP, rings, ledge, view}; V3 = v0; return P;
  }

  // 有东西的那一块，后面只搬这一块
  const bounds = c => { const d = c.x.getImageData(0, 0, W, H).data; let a = W, b = H, x1 = 0, y1 = 0; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3]) { a = Math.min(a, x); b = Math.min(b, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); } return [a, b, Math.max(1, x1 - a + 1), Math.max(1, y1 - b + 1)]; };
  // 她里侧那条腿是印在石台和水那张底图里的，眼睛还没退过她身边时不该看得见。照裤子和靴子的颜色把它抠出来单放一张，底下的洞用旁边的钢壁、石台补上
  function legOff(bg, her, clean, view) {
    const num = (d, n) => d[n] << 16 | d[n + 1] << 8 | d[n + 2], hd = her.x.getImageData(0, 700, 420, 640).data, bi = bg.x.getImageData(0, 0, W, H), b = bi.data, tally = new Map();
    for (let n = 0; n < hd.length; n += 4) if (hd[n + 3] === 255) { const c = num(hd, n); tally.set(c, (tally.get(c) || 0) + 1); }
    const cloth = new Set([...tally].filter(([c, k]) => k > 700 && (c & 255) >= (c >> 16) && (c >> 16) < 145).map(q => q[0]));      // 大片平涂、偏冷偏暗的，就是裤子和靴子
    const cw = clean.width, cd = clean.getContext('2d').getImageData(0, 0, cw, clean.height).data, q = cw / W, m = new Uint8Array(W * H), X1 = 520, Y0 = 820, Y1 = 1720;
    for (let y = Y0; y < Y1; y++) for (let x = 0; x < X1; x++) { const n = y * W + x, k = ((y * q | 0) * cw + (x * q | 0)) * 4; if (cloth.has(num(b, n * 4)) || y > 1240 && cloth.has(num(cd, k))) m[n] = 1; }
    // 零星的点去掉，留下的往外扩几个像素，盖住边上半透明的一圈
    const grow = (r, need) => { const o = new Uint8Array(W * H), I = new Int32Array((X1 + 1) * (Y1 - Y0 + 1)), w = X1 + 1; for (let y = Y0; y < Y1; y++) for (let x = 0; x < X1; x++) I[(y - Y0 + 1) * w + x + 1] = m[y * W + x] + I[(y - Y0) * w + x + 1] + I[(y - Y0 + 1) * w + x] - I[(y - Y0) * w + x];
      for (let y = Y0; y < Y1; y++) for (let x = 0; x < X1; x++) { const a = Math.max(0, x - r), c = Math.min(X1, x + r + 1), e = Math.max(Y0, y - r) - Y0, f = Math.min(Y1, y + r + 1) - Y0; if (I[f * w + c] - I[e * w + c] - I[f * w + a] + I[e * w + a] > need * (c - a) * (f - e)) o[y * W + x] = 1; } m.set(o); };
    grow(6, .6); grow(9, 0);
    const leg = canvas(), li = leg.x.createImageData(W, H), L = li.data, src = b.slice(), [ex, ey] = view.eye, free = (x, y, z) => { const p = P3([x, y, z]), i = p[0] | 0, j = p[1] | 0; return p[2] > .3 && i >= 0 && i < W && j >= 0 && j < H && !m[j * W + i] ? (j * W + i) * 4 : -1; };
    for (let y = Y0; y < Y1; y++) for (let x = 0; x < X1; x++) { const n = y * W + x; if (!m[n]) continue; const o = n * 4; for (let k = 0; k < 4; k++) L[o + k] = src[o + k];
      const [dx, dy, dz] = ray3(x + .5, y + .5), t1 = (LY - ey) / dy, t2 = (LX - ex) / dx; let hit = -1;
      const top = t1 > 0 && ex + t1 * dx < LX && t1 * dz < LZ, side = !top && t2 > 0 && Math.abs(ey + t2 * dy) < LY && t2 * dz < LZ;
      if (top || side) { const t = top ? t1 : t2, X = ex + t * dx, Y = ey + t * dy, z = t * dz; for (let k = 1; k < 150 && hit < 0; k++) hit = z + k * .025 < LZ ? free(X, Y, z + k * .025) : -1; for (let k = 1; k < 150 && hit < 0; k++) hit = free(X, Y, z - k * .025); }
      else if ((-(ex * dx + ey * dy) + Math.sqrt((ex * dx + ey * dy) ** 2 - (dx * dx + dy * dy) * (ex * ex + ey * ey - R * R))) / (dx * dx + dy * dy) * dz > ZM) hit = free(-ex - ZM / dz * dx, ey + ZM / dz * dy, ZM);
      else { const A = dx * dx + dy * dy, B = ex * dx + ey * dy, t = (-B + Math.sqrt(B * B - A * (ex * ex + ey * ey - R * R))) / A, z = t * dz, X = ex + t * dx, Y = ey + t * dy; for (let k = 1; k < 9 && hit < 0; k++) { const a = (y < H / 2 + 60 ? -1 : 1) * k * Math.PI / 11, c = Math.cos(a), s = Math.sin(a); hit = free(X * c - Y * s, X * s + Y * c, z); } }
      if (hit >= 0) for (let k = 0; k < 3; k++) b[o + k] = src[hit + k]; }
    leg.x.putImageData(li, 0, 0); bg.x.putImageData(bi, 0, 0); return leg;
  }
  // 石台也从墙上抠掉：石台后面的钢壁、洞口，用同一深度别的角度补上。墙和石台分开画，边才是直的
  function bare(bg, view) {
    const o = canvas(), im = bg.x.getImageData(0, 0, W, H), d = im.data, src = d.slice(), [ex, ey] = view.eye, m = new Uint8Array(W * H);
    const onLedge = (x, y) => { const [dx, dy, dz] = ray3(x + .5, y + .5), t1 = (LY - ey) / dy, t2 = (LX - ex) / dx; return t1 > 0 && ex + t1 * dx < LX && t1 * dz < LZ || t2 > 0 && Math.abs(ey + t2 * dy) < LY && t2 * dz < LZ; };
    for (let y = 800; y < H; y++) for (let x = 0; x < 700; x++) if (onLedge(x, y)) for (let j = -2; j < 3; j++) for (let i = -2; i < 3; i++) if (y + j < H && x + i >= 0) m[(y + j) * W + x + i] = 1;
    const free = (x, y, z) => { const p = P3([x, y, z]), i = p[0] | 0, j = p[1] | 0; return i >= 0 && i < W && j >= 0 && j < H && !m[j * W + i] ? (j * W + i) * 4 : -1; };
    for (let y = 798; y < H; y++) for (let x = 0; x < 702; x++) { if (!m[y * W + x]) continue; const [dx, dy, dz] = ray3(x + .5, y + .5), A = dx * dx + dy * dy, B = ex * dx + ey * dy, t = (-B + Math.sqrt(B * B - A * (ex * ex + ey * ey - R * R))) / A, z = t * dz; let hit = -1;
      if (z > ZM) { const q = ZM / dz; hit = free(-ex - q * dx, ey + q * dy, ZM); }
      else for (let k = 1; k < 14 && hit < 0; k++) { const X = ex + t * dx, Y = ey + t * dy; for (const v of [1, -1]) { const a = v * k * Math.PI / 11, c = Math.cos(a), s = Math.sin(a); if ((hit = free(X * c - Y * s, X * s + Y * c, z)) >= 0) break; } }
      if (hit >= 0) for (let k = 0; k < 3; k++) d[(y * W + x) * 4 + k] = src[hit + k]; }
    o.x.putImageData(im, 0, 0); return o;
  }

  const line = pts => { pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); };
  const zoom = (k, [vx, vy]) => g.setTransform(k, 0, 0, k, vx, vy), flat = () => g.setTransform(1, 0, 0, 1, 0, 0);
  const put = (img, k, vp, b = [0, 0, W, H]) => { zoom(k, vp); g.drawImage(img, ...b, b[0] - vp[0], b[1] - vp[1], b[2], b[3]); flat(); };
  // 拿一张底图当颜料，填一块形状：inks 每个画布一份
  const inks = new WeakMap(), ink = (img, vp) => { if (!inks.has(g)) inks.set(g, new Map()); const m = inks.get(g); if (!m.has(img)) { const p = g.createPattern(img, 'no-repeat'); p.setTransform(new DOMMatrix([1, 0, 0, 1, -vp[0], -vp[1]])); m.set(img, p); } return m.get(img); };
  const by = (pts, q) => pts.map(p => [p[0] * q, p[1] * q]);

  function draw(s) {
    const {wall, bg, her, wet, leg, box, VP, rings, ledge, view} = parts(), e = eyeAt(s), kz = z => z / (z - e), km = kz(ZM), F = view.F, N = rings.length - 1;
    if (s <= 0) { SCN[4].draw(DUR[4] - TRIM, DUR[4], CUT[4]); return; }
    // 洞口里：雪谷。刚从雪里出来，亮得看不清，暗下来时深的岩石先露出来
    g.save(); zoom(km, VP); g.beginPath(); line(rings[N].p); flat(); g.clip(); put(wall, km, VP); snow(s, e, view, VP);
    const x = 1 - smoother((s - TURN) / .36); if (x > 0) { g.globalCompositeOperation = 'lighter'; fR(0, 0, W, H, `rgb(${WHITE.map(c => Math.round(c * x))})`); g.globalCompositeOperation = 'darken'; fR(0, 0, W, H, css); g.globalCompositeOperation = 'source-over'; }
    if (s < TURN) { flat(); SCN[4].draw(DUR[4] - TRIM + s, DUR[4], CUT[4]); }      // 上一镜接着演：她还在扬起来的粉里，越来越亮。远处的东西不跟着洞口缩
    g.restore(); view3(view);
    // 隧道：一段一段，远的先画。放大倍数差不多的几段并成一段
    const off = (a, b, tol) => R * F / b * Math.abs(kz(a) - kz(b)) < tol; const tol = 2 + 14 * smoother((LEN - s) / .5); g.fillStyle = ink(wall, VP);
    for (let i = N; i > 0;) {
      let j = i - 1; while (j > 0 && rings[j - 1].z - e > .3 && off(rings[j - 1].z, rings[i].z, tol)) j--;
      const a = rings[j], b = rings[i], ka = kz(a.z), kb = kz(b.z), last = j === 0 || rings[j - 1].z - e < .3; if (a.z - e < .3) break; i = j;
      if (b.z < ZM && b.p.every(p => { const X = VP[0] + p[0] * kb, Y = VP[1] + p[1] * kb; return X < 0 || X > W || Y < 0 || Y > H; })) break;
      zoom(kb, VP); g.beginPath(); line(by(a.p, ka / kb * (last ? 3 : 1.002))); line(b.p); g.fill('evenodd');
    }
    // 石台是平的，近处变化快，单独切细
    g.fillStyle = ink(bg, VP);
    for (let z = LZ; z - e > .5 && z > .9;) {
      let a = z - .05; while (a - e > .5 && a > .9 && off(a, z, 2 + tol / 4)) a -= .05; const A = ledge(a), B = ledge(z), ka = kz(a), kb = kz(z), q = kb / ka;
      if (VP[0] + B[0][0] * kb < 0) break;
      zoom(ka, VP); g.beginPath(); line([A[1], A[0], A[2], ...by([B[2], B[0], B[1]], q * .999)]); g.fill(); z = a;
    }
    flat();
    // 她：眼睛退过她身边以后，从左边画外进来
    if (HERO - e > .25) { const q = (kz(HERO) - 1) / .9, z = 1 + .16 * Math.min(1, q * q), X = -900 * Math.pow(q, 1.15);      // 眼睛从她右手边退过去：她差不多原来大小，从左边滑进来，脸不进特写
      if (q < 1.2) { g.setTransform(z, 0, 0, z, 640 * (1 - z) + X, 1150 * (1 - z)); for (const [c, b] of [[leg, box[2]], [wet, box[1]], [her, box[0]]]) g.drawImage(c, ...b, ...b); flat(); } }
    paperGrain(clamp(s / .15));
  }
  // 洞外的雪：第 6 镜那一套，时间接着它的往前倒，所以落进它第一格时位置和速度都对得上
  function snow(s, e, view, VP) {
    const u = s - LEN, old = V3, [ex, ey] = view.eye; view3(view);
    for (let i = 0; i < 90; i++) {
      const z = ZM + .4 + 3.5 * rnd(i, 1), y = 4.4 * (1 - fract(rnd(i, 2) + u * (.13 + .06 * rnd(i, 3)))), x = -2.6 + 5.2 * rnd(i, 4) + .18 * Math.sin(u * 1.3 + i), h = ZM / z, X = ex + (x - ex) * h, Y = ey + (y - ey) * h, k = z / (z - e), r = (2 + 3.2 * rnd(i, 5)) * k;
      for (const m of [1, -1]) { const Q = m > 0 ? Y : -(-ey + (y + ey) * h); if (X * X + Q * Q > (R - .06) ** 2 || Q * m < .02) continue; const p = P3([x, y * m, z]); fE(VP[0] + (p[0] - VP[0]) * k, VP[1] + (p[1] - VP[1]) * k, r, r * 1.15, PAL.paper); }
    }
    V3 = old;
  }
  const mix3 = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
  link(4, {
    len: LEN, trim: TRIM,
    cam: s => mix3(SCN[4].cam(DUR[4] - TRIM, DUR[4] - TRIM), SCN[5].cam(0, DUR[5]), smoother(s / LEN)),
    draw,
    moments: () => [['l5_white', '钢壁框进来，她在洞口里淡进光里', 0, TURN], ['l5_mouth', '光里透出雪谷，收成洞口', TURN, .55], ['l5_still', '退到位，停稳', LEN]],
  });
})();
