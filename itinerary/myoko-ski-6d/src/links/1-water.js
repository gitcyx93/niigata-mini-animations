// 第 2 镜 → 第 3 镜：灯光落进黑色的水
// 一路跟着的是左边那摊橙光：雪上的光圈 → 黑水里碎成一条条的倒影 → 收到左边，成了浴池木沿上的暖光。任何一格里都有它
// 节拍：0 秒起，雪坡开始起波纹、暗下去，板和手套往下掉，0.45 秒出画；粉光、青光拉长了沉掉；
//       0.3 秒，木沿、她的头和肩从画面上方落下来，越来越慢，1.0 秒停稳；雪粉往上升，像星点，被落下来的木沿盖住
(() => {
  const LEN = 1, S = 5, WL = 270, HL = 480, sst = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
  const store = {}, keep = (k, f) => store[k] || (store[k] = f()), canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const paint = (f) => { const c = canvas(W, H), g0 = g, v = V3; g = c.getContext('2d'); try { f(); } finally { g = g0; V3 = v; } return c; };
  const end1 = () => CUT[2] - CUT[1] - GAP[1];
  // 四张存好的图：雪坡、腿和手、浴池第一格；再从雪坡里把三摊光分出来，横着抹开，底下换成黑水
  const snow = () => keep('snow', () => paint(() => SCN[1].back(end1())));
  const legs = () => keep('legs', () => paint(() => SCN[1].front(end1())));
  const bath = () => keep('bath', () => paint(() => SCN[2].draw(0, CUT[3] - CUT[2] - GAP[2])));
  const pools = () => keep('pools', () => {
    const q = canvas(WL, HL), x = q.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(snow(), 0, 0, WL, HL); const d = x.getImageData(0, 0, WL, HL).data, N = WL * HL, w = new Float32Array(N), o = new Float32Array(N);
    for (let i = 0; i < N; i++) { const r = d[i * 4], G = d[i * 4 + 1], b = d[i * 4 + 2], y = i / WL | 0; w[i] = clamp((r - b - 22) / 95) * (y > 230 ? 1 : 0); o[i] = y < 95 ? 0 : Math.max(clamp((r - G - 42) / 70) * clamp((b - 90) / 50) * (y < 270 ? 1 : 0), clamp((G - r - 22) / 60) * (y < 180 ? 1 : 0)); }
    const blur = (a, R) => { for (let p = 0; p < 2; p++) for (let j = 0; j < HL; j++) { const row = a.slice(j * WL, j * WL + WL); let s = 0; const at = i => row[Math.max(0, Math.min(WL - 1, i))]; for (let i = -R; i <= R; i++) s += at(i); for (let i = 0; i < WL; i++) { a[j * WL + i] = s / (2 * R + 1); s += at(i + R + 1) - at(i - R); } } }; blur(w, 9); blur(o, 16);
    const O = hex(PAL.lampO), mk = f => { const c = canvas(WL, HL), y = c.getContext('2d'), im = y.createImageData(WL, HL); for (let i = 0; i < N; i++) im.data.set(f(i), i * 4); y.putImageData(im, 0, 0); return c; };
    return {warm: mk(i => { const x = i % WL, a = Math.min(1, w[i] * 1.35) * (1 - sst(130, 190, x)); return [O[0], O[1] * lerp(.8, 1, a), O[2] * lerp(.7, 1, a), 255 * a]; }), cool: mk(i => [Math.min(255, d[i * 4] * 1.05), Math.min(255, d[i * 4 + 1] * 1.05), Math.min(255, d[i * 4 + 2] * 1.05), 255 * Math.min(1, o[i] * 1.3)])};
  });
  // 水面：一条一条地画，每条从图里稍高或稍低的地方取，左右再错开一点。amp 是波纹多大；cut 是碎开多少：条与条长短不一，有的断掉
  const wave = (y, s) => .62 * Math.sin(y * .036 - s * 9) + .28 * Math.sin(y * .083 + s * 13 + 1) + .1 * Math.sin(y * .19 - s * 17);
  function water(im, s, amp, {kx = 1, zoom = 1, cut = 0, k = 1} = {}) {
    const sx = im.width / W, sy = im.height / H; for (let y = 0; y < H; y += S) {
      const near = .35 + .9 * y / H, q = y / near, v = wave(q, s), y1 = clamp(300 + (y - 300) / zoom + amp * 58 * near * v, 0, H - S), m = amp * 44 * near, dx = m * wave(q * 1.7 + 90, s * 1.2), a = k * (1 - cut * (1 - sst(-.35, .5, wave(q * 4.1 + 40, s * .8) + .3 * Math.sin(q * .031 + s * 5)))); if (a < .01) continue;
      const w = (W + 2 * m) * zoom * kx * (1 - cut * .62 * (.5 + .5 * wave(q * 3.3 + 200, s))); g.globalAlpha = a; g.drawImage(im, 0, y1 * sy, W * sx, Math.max(.5, S * sy), Math.round(kx < 1 || cut ? -m + dx : (W - w) / 2 + dx), y, Math.round(w), S);
    } g.globalAlpha = 1;
  }
  const dots = keep('dots', () => Array.from({length: 46}, (_, i) => ({x: 30 + 430 * rnd(i, 71), y: 1590 - 380 * rnd(i, 72) - 120 * rnd(i, 71), tx: 1060 * rnd(i, 73) + 10, ty: 8 + 90 * rnd(i, 74), at: .02 + .2 * rnd(i, 75), r: 2 + 2.6 * rnd(i, 76)})));
  const POST = [[0, 560], [44, 560], [58, 700], [196, 1920], [0, 1920]];
  function draw(s) {
    const amp = sst(0, .38, s) * (1 - .5 * sst(.6, 1, s)), dark = sst(.03, .32, s), sink = sst(.3, .62, s), pull = sst(.4, .92, s), fall = 1 - (1 - clamp((s - .28) / (LEN - .28))) ** 3, down = -1010 * (1 - fall), P = pools(), B = bath();
    g.save(); g.imageSmoothingEnabled = false;
    if (dark < 1) water(snow(), s, amp, {zoom: 1 + .1 * s}); if (dark > 0) { g.globalAlpha = dark; fR(0, 0, W, H, PAL.water); g.globalAlpha = 1; }
    if (dark > 0 && sink < 1) water(P.cool, s, amp, {cut: .75 * sink + .35 * dark, k: dark * (1 - sink)});
    // 浴池的水在原地显出来，橙光还盖在上面，一条条收短，交给木柱上的暖光
    const side = 1 - (1 - clamp((s - .42) / (LEN - .42))) ** 3, px = Math.round(-215 * (1 - side)), low = sst(.6, .88, s);
    if (low > 0) for (const x of px ? [px, 0] : [0]) { g.save(); g.beginPath(); [[W, 590], ...POST.slice(1, 4), [W, 1920]].forEach(([X, Y], i) => g[i ? 'lineTo' : 'moveTo'](X + (X < W ? x - 3 : 0), Y)); g.clip(); g.globalAlpha = low; g.drawImage(B, 0, 590, W, H - 590, x, 590, W, H - 590); g.restore(); }      // 往左多盖 3 像素，两块之间不露底。 木柱还没到位时，它和水之间的空当也是水
    if (s > 0) water(P.warm, s, amp, {kx: lerp(1, .34, pull), cut: .85 * sst(.1, .5, s), k: sst(0, .2, s) * (1 - sst(.84, 1, s))});
    g.imageSmoothingEnabled = true;
    // 雪粉往上升，像夜空里的星，到她身后为止
    g.fillStyle = PAL.paper; for (const d of dots) { const k = sst(d.at, d.at + .62, s), a = Math.min(1, s * 14) * (1 - sst(.6, .85, s)); if (a <= 0) continue; g.globalAlpha = a * .9; g.beginPath(); g.arc(lerp(d.x, d.tx, k * k), lerp(d.y, d.ty, k), d.r * lerp(1, .75, k), 0, TAU); g.fill(); } g.globalAlpha = 1;
    // 她和木沿从上面落下来，下边化进水里；左边的木柱从画面外推进来，上头插在木沿底下。都是实的
    const y = Math.round(down), CUTY = 612;
    const slab = (r, h, a) => { g.globalAlpha = a; g.drawImage(B, 100, r, W - 100, h, 100, y + r, W - 100, h); if (px) { g.save(); g.scale(-1, 1); g.drawImage(B, 100, r, 101, h, -101, y + r, 101, h); g.restore(); } };
    if (fall > 0) { slab(CUTY, 800 - CUTY, 1); for (let i = 0; i < 25; i++) slab(800 + i * 10, 10, 1 - (i + .5) / 25); g.globalAlpha = 1; }
    if (side > 0) { const x = px; g.save(); g.beginPath(); POST.forEach(([X, Y], i) => g[i ? 'lineTo' : 'moveTo'](X + x, Y)); g.clip(); g.drawImage(B, 0, 560, 220, H - 560, x, 560, 220, H - 560); g.restore(); }
    if (fall > 0) g.drawImage(B, 0, 0, W, CUTY, 0, y, W, CUTY);
    if (s < .5) { const k = s / .45; g.drawImage(legs(), 0, 1000, W, 920, 0, 1000 + 960 * k * k * (.55 + .45 * k), W, 920); }
    const gr = 1 - sst(.1, .8, s); if (gr > .02) paperGrain(gr); g.restore();
  }
  link(1, {len: LEN, cam: s => keep('cam', () => pinned(1, () => [0, 0, 0]))(s), draw, moments: () => [['l1_ripple', '雪坡起波纹，暗成黑水', 0, .4], ['l1_legs', '板和手套往下出画', 0, .45, {who: 'hero'}], ['l1_drop', '她和木沿从上面落下来', .3, LEN, {who: 'hero'}]]});
})();
