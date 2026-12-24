// 第 2 镜 → 第 3 镜：灯光落进黑色的水
// 一路跟着的是左边那摊橙光：雪上的光圈 → 黑水里碎成一片片波纹 → 归到左边，成了第 3 镜水面上的暖光条。任何一格里都有它
// 节拍：0 秒起，雪坡开始起波纹、暗下去，板和手套往下掉，0.45 秒出画；粉光、青光也碎成波纹片，0.42 秒起沉掉；
//       0.3 秒，木沿、她的头和肩从画面上方落下来，越来越慢，1.0 秒停稳；雪粉往上升，像星点，被落下来的木沿盖住
(() => {
  const LEN = 1, WL = 270, HL = 480, sst = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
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
    const O = hex(PAL.lampO).slice(0, 3), mk = f => { const c = canvas(WL, HL), y = c.getContext('2d'), im = y.createImageData(WL, HL); for (let i = 0; i < N; i++) im.data.set(f(i), i * 4); y.putImageData(im, 0, 0); return c; };
    return {warm: mk(i => { const x = i % WL, a = Math.min(1, w[i] * 1.35) * (1 - sst(130, 190, x)); return [O[0], O[1] * lerp(.8, 1, a), O[2] * lerp(.7, 1, a), 255 * a]; }), cool: mk(i => [Math.min(255, d[i * 4] * 1.05), Math.min(255, d[i * 4 + 1] * 1.05), Math.min(255, d[i * 4 + 2] * 1.05), 255 * Math.min(1, o[i] * 1.3)])};
  });
  // 水面：一条一条地画，每条从图里稍高或稍低的地方取，左右再错开一点。amp 是波纹多大，k 是浓淡，y0~y2 只画这一段，S 是条高
  const wave = (y, s) => .62 * Math.sin(y * .036 - s * 9) + .28 * Math.sin(y * .083 + s * 13 + 1) + .1 * Math.sin(y * .19 - s * 17);
  function water(im, s, amp, {zoom = 1, k = 1, y0 = 0, y2 = H, S = 5} = {}) {
    const sx = im.width / W, sy = im.height / H; for (let y = y0; y < y2; y += S) {
      const near = .35 + .9 * y / H, q = y / near, v = wave(q, s), y1 = clamp(300 + (y - 300) / zoom + amp * 84 * near * v, 0, H - S), m = amp * 72 * near, dx = m * wave(q * 1.7 + 90, s * 1.2);
      const w = (W + 2 * m) * zoom; g.globalAlpha = k; g.drawImage(im, 0, y1 * sy, W * sx, Math.max(.5, S * sy), Math.round((W - w) / 2 + dx), y, Math.round(w), S);
    } g.globalAlpha = 1;
  }
  // 黑水：第 3 镜的水面搬过来铺满整张，她和木沿、木柱占的地方拿旁边的水翻过去补，再加两团热气
  const sea = () => keep('sea', () => paint(() => {
    const B = bath(), Y = 1000, X = 470, c = canvas(W, H), x = c.getContext('2d'); x.drawImage(B, X, Y, W - X, H - Y, X, Y, W - X, H - Y); x.save(); x.scale(-1, 1); x.drawImage(B, X, Y, X, H - Y, -X, Y, X, H - Y); x.restore();
    g.drawImage(c, 0, 0); g.save(); g.scale(1, -1); g.drawImage(c, 0, Y, W, H - Y, 0, -Y, W, H - Y); g.restore(); g.drawImage(c, 0, 2 * H - 2 * Y, W, 2 * Y - H, 0, 0, W, 2 * Y - H);
    const fog = hex(PAL.clothSh).slice(0, 3); for (const [x, y, w, h, a] of [[690, 800, 330, 70, .3], [330, 610, 300, 60, .2], [820, 380, 300, 60, .2], [420, 900, 260, 46, .18]]) { g.save(); g.translate(x, y); g.scale(1, h / w); const q = g.createRadialGradient(0, 0, 0, 0, 0, w); for (let i = 0; i <= 6; i++) q.addColorStop(i / 6, `rgba(${fog},${a * (1 - sst(0, 1, i / 6))})`); g.fillStyle = q; g.fillRect(-w, -w, 2 * w, 2 * w); g.restore(); }
  }));
  // 倒影的波纹片：中间粗、两头尖、上下弯，边上带颗粒。每种颜色五个样子；edge 是边、mid 是身子、core 是亮心
  const PW = 240, PH = 64, mixc = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
  const flakes = () => keep('flakes', () => {
    const O = hex(PAL.lampO).slice(0, 3), P = hex(PAL.lampP).slice(0, 3), C = hex(PAL.lampC).slice(0, 3), A = hex(PAL.amber).slice(0, 3), K = hex(PAL.water).slice(0, 3), I = hex(PAL.paper).slice(0, 3), R = hex(PAL.skinSh).slice(0, 3);
    const mk = (edge, mid, core, soft) => Array.from({length: 5}, (_, n) => { const c = canvas(PW, PH), x = c.getContext('2d'), im = x.createImageData(PW, PH); for (let j = 0; j < PH; j++) for (let i = 0; i < PW; i++) {
      const u = i / (PW - 1), v = (j + .5) / PH * 2 - 1, mode = Math.pow(Math.sin(Math.PI * Math.pow(u, [.8, 1.3, 1, .9, 1.15][n])), 1.25), mid0 = [.34, -.3, .26, -.36, .18][n] * Math.sin(u * TAU * [.5, .5, 1, .9, .75][n] + n), h = .56 * mode + .001, d = 1 - Math.abs(v - mid0) / h + (rnd(j * PW + i, 80 + n) - .5) * .22;
      const a = sst(0, soft, d) * Math.min(1, mode * 2.2), col = d < .45 ? mixc(edge, mid, sst(.1, .45, d)) : mixc(mid, core, sst(.5, .95, d)); im.data.set([...col, 255 * a], (j * PW + i) * 4); } x.putImageData(im, 0, 0); return c; });
    return {warm: mk(mixc(mixc(O, P, .35), K, .3), O, mixc(mixc(O, A, .3), I, .42), .4), dull: mk(mixc(R, K, .55), mixc(mixc(R, A, .5), K, .42), mixc(A, K, .3), .9), pink: mk(mixc(P, K, .55), mixc(P, K, .25), mixc(P, I, .15), .55), cyan: mk(mixc(C, K, .62), mixc(C, K, .34), mixc(C, K, .08), .6)};
  });
  // 三摊光各有多少片、在哪儿：[颜色, 片数, 中心 x, y, 半宽, 半高]。越靠下（越近）越大越疏
  const seeds = keep('seeds', () => [['cyan', 26, 520, 560, 330, 85], ['pink', 24, 900, 830, 330, 130], ['warm', 54, 190, 1370, 430, 300]].map(([c, n, x, y, rx, ry], q) => ({c, list: Array.from({length: n}, (_, i) => {
    const v = Math.pow((i + .5) / n, 1.12) * 2 - 1, half = Math.sqrt(1 - v * v * .92), h = q === 2 ? lerp(.6, 1.5, (v + 1) / 2) : .55 + .25 * q, dx = (rnd(i, 90 + q) * 2 - 1);
    return {x: x + dx * rx * half * .8, y: y + v * ry + 14 * (rnd(i, 93 + q) - .5), w: (150 + 190 * rnd(i, 96 + q)) * h, h: 34 * h * (.75 + .5 * rnd(i, 99 + q)), n: Math.floor(rnd(i, 102 + q) * 5), f: rnd(i, 105 + q) * TAU, edge: Math.abs(dx), tx: 150 + 300 * rnd(i, 108) ** 1.6 + .085 * (v * ry), ty: 1390 + v * 420};
  })})));
  function light(q, s, k, merge, spread, home) {
    if (k <= .01) return; const F = flakes(); for (const p of q.list) {
      const near = p.y / 1400, sway = 34 * near * (Math.sin(p.y * .019 - s * 8) + .6 * Math.sin(p.f + s * 11)), x = lerp(p.x + sway * spread + spread * 60 * Math.cos(p.f), p.tx + sway * .25, home), y = lerp(p.y + spread * 15 * Math.sin(p.f + s * 9), p.ty, home), w = p.w * lerp(1.15, 1, spread) * lerp(1, .85, home), pulse = .72 + .28 * Math.sin(p.f * 3 + s * 14), h = p.h * lerp(2.7, pulse, merge) * lerp(1, .75, home), a = k * lerp(1, .55 + .45 * pulse, merge);
      if (home < 1) { g.globalAlpha = a * (1 - home); g.drawImage(F[q.c][p.n], x - w / 2, y - h / 2 * 1.6, w, h * 1.6); } if (home > 0) { g.globalAlpha = a * home * .8; g.drawImage(F.dull[p.n], x - w / 2, y - h / 2 * 1.6, w, h * 1.6); }
    } g.globalAlpha = 1;
  }
  const dots = keep('dots', () => Array.from({length: 46}, (_, i) => ({x: 30 + 430 * rnd(i, 71), y: 1590 - 380 * rnd(i, 72) - 120 * rnd(i, 71), tx: 1060 * rnd(i, 73) + 10, ty: 8 + 90 * rnd(i, 74), at: .02 + .2 * rnd(i, 75), r: 2 + 2.6 * rnd(i, 76)})));
  const POST = [[0, 560], [44, 560], [58, 700], [196, 1920], [0, 1920]];
  function draw(s) {
    const amp = sst(0, .26, s) * (1 - .5 * sst(.6, 1, s)), dark = sst(.06, .34, s), sink = sst(.42, .74, s), home = sst(.5, .94, s), merge = sst(.08, .36, s), spread = sst(.06, .7, s), fall = 1 - (1 - clamp((s - .28) / (LEN - .28))) ** 3, down = -1010 * (1 - fall), P = pools(), B = bath();
    g.save(); g.imageSmoothingEnabled = false;
    if (dark < 1) water(snow(), s, amp, {zoom: 1 + .1 * s}); g.imageSmoothingEnabled = true;
    if (dark > 0) { g.globalAlpha = dark; g.drawImage(sea(), 0, 0); g.globalAlpha = 1; }
    const [cy, pk, wm] = seeds; if (dark < 1) { g.imageSmoothingEnabled = false; const k = sst(.02, .14, s) * (1 - sst(.16, .36, s)); if (k > 0) { water(P.cool, s, amp, {k: k * .7, y0: 360, y2: 1120, S: 8}); water(P.warm, s, amp, {k: k * .8, y0: 860, S: 10}); } g.imageSmoothingEnabled = true; }
    light(cy, s, sst(.1, .3, s) * (1 - sink), merge, spread, 0); light(pk, s, sst(.1, .3, s) * (1 - sink), merge, spread, 0);
    // 浴池的水在原地显出来，橙光的波纹片还盖在上面，一片片暗下去、归到第 3 镜暖光条的地方
    const side = 1 - (1 - clamp((s - .42) / (LEN - .42))) ** 3, px = Math.round(-215 * (1 - side)), low = sst(.6, .88, s);
    if (low > 0) for (const x of px ? [px, 0] : [0]) { g.save(); g.beginPath(); [[W, 590], ...POST.slice(1, 4), [W, 1920]].forEach(([X, Y], i) => g[i ? 'lineTo' : 'moveTo'](X + (X < W ? x - 3 : 0), Y)); g.clip(); g.globalAlpha = low; g.drawImage(B, 0, 590, W, H - 590, x, 590, W, H - 590); g.restore(); }      // 往左多盖 3 像素，两块之间不露底。 木柱还没到位时，它和水之间的空当也是水
    light(wm, s, sst(.06, .24, s) * (1 - sst(.86, 1, s)), merge, spread, home);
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
