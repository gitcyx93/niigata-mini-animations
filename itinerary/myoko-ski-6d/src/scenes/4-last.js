// 第 5 镜：2/1 下午，最后一趟。贴着雪面在坡下往上看，人从远处一路大弯滑到近前，急转，雪墙被身后的太阳照透
// 静帧：u = 3.6 秒
// 先后：天、太阳 → 山 → 烘焙的坡（林子的长影子压在左边，给雪墙当暗底）→ 轨迹 → 人的影子 → 树 → 雪帘 → 人
(() => {
  const HIT = 3.6, SPEED = 8.4;                                                 // 急转到最狠的那一刻；滑行速度（米/秒）
  const VIEW = {eye: [0, .62, 0], at: [0, 2.0, 10], fov: 56};
  const SUN = v3.norm([-.225, .436, .95]);
  const LOOK = (() => { const G = snowLook('gold'); return {...G, sh2: mixc(G.sh2, hex(PAL.sh3), .35), sh3: mixc(G.sh3, hex(PAL.eve), .3), low: mixc(G.sh1, G.sh2.map ? G.sh2 : hex(PAL.sh2), .45)}; })();
  // 坡：脚下平，越往上越陡，所以从下面看得见整面坡。坡顶过去是山
  const roll = slopeSnow(0, 5, {roll: .55, wind: 1});
  const prof = z => .045 * z + (z > 0 ? .0029 * z * z : 0) - (z > 84 ? .03 * (z - 84) ** 2 : 0);
  const height = (x, z, d) => prof(z) + roll(x, z, d); height.base = (x, z) => prof(z) + roll.base(x, z);
  // 全坡唯一的一条弯。最后一个弯的弯心在画面右边：人往右倾，雪往左甩
  // 先在画面上定好左右摆到哪（x）、在哪一高度（y），再换回雪面上的米，所以看上去是一条匀称的 S
  const PATH = (() => {
    view3(VIEW); const E = [[600, 700], [668, 742], [500, 800], [752, 884], [440, 1004], [850, 1168]], N = [[2.75, 15.4], [1.75, 12.8], [.5, 10.2], [-.28, 7.4], [.02, 4.2], [1.4, 2.5], [4.2, 1.2], [8, .6]], out = [];
    for (let z = 84; z > 17.4; z *= .972) { const q = P3([0, height.base(0, z), z]); let i = 0; while (i < E.length - 2 && q[1] > E[i + 1][1]) i++; const k = clamp((q[1] - E[i][1]) / (E[i + 1][1] - E[i][1])); out.push([(lerp(E[i][0], E[i + 1][0], .5 - .5 * Math.cos(k * Math.PI)) - W / 2) / q[3], z]); }
    return [...out, ...N];
  })();
  const TREES = [['s5a', -5.2, 20, 5.2], ['s5b', -3.7, 24, 5.6], ['s5c', -7.2, 25, 7], ['s5d', -5.6, 30, 7.2], ['s5e', -9.5, 33, 8.5], ['s5f', -7.4, 39, 8], ['s5g', -11.5, 46, 9], ['s5h', 10.6, 33, 6.5], ['s5i', 13.4, 41, 8], ['s5j', 17, 52, 8.5]].map(([key, x, z, h]) => ({key, x, z, h}));

  let M = null;                                                                 // 路有多长、哪一处是急转
  const road = () => M || (M = (() => { let len = 0, a = trackAt(PATH, 0), hit = 0; for (let i = 1; i <= 800; i++) { const b = trackAt(PATH, i / 800); len += Math.hypot(b.x - a.x, b.z - a.z); if (!hit && b.z < 4.55) hit = i / 800; a = b; } return {len, hit}; })());
  const whereAt = u => { const r = road(); return clamp(r.hit + (u - HIT) * SPEED / r.len, 0, 1); };
  const riderAt = u => { const f = whereAt(u), q = trackAt(PATH, f); return {...q, f, y: height(q.x, q.z, .02), k: clamp(-q.turn * 3.2, -1, 1)}; };       // k：1 往自己左边压到底，-1 往右

  // 压得比 carveL 更低，外腿撑直，里侧的手快碰到雪
  const HARD = pose('carveL', {hip: [-.6, .5, -.1], hipR: [-10, 22, -26], chest: [8, 14, 24], head: [-10, -24, 14], foot: {L: [-.22, .17, .12], R: [.13, .13, -.05]}, footR: {L: [-2, 0, -40], R: [-6, 0, -50]}, hand: {L: [-1.06, .5, .34], R: [-.02, 1.02, .5]}, pole: {L: [-.5, -.35, -1], R: [.12, .02, -1]}, mood: {...mixPose('smile', 'focus', .22), eye: .8, open: 0, wide: 1.2, curve: 1.15, blush: .8}});
  const SOFT = pose('carveR', {mood: 'focus'});

  // ---- 全坡唯一的一条 S：两块板两道细槽。横着走的地方又细又浅，弯最急的地方并宽、扫开，外侧堆碎雪 ----
  let TP = null; const TN = 9000;
  function trail(upto) {
    if (!TP) { let lx = -99, ly = -99, m = 0; TP = Array.from({length: TN}, (_, i) => {
      const q = trackAt(PATH, i / (TN - 1)), at = (x, z) => P3([x, height.base(x, z), z]), a = at(q.x, q.z), e = .06; if (a[2] < .6 || Math.hypot(a[0] - lx, a[1] - ly) < 4) return null; lx = a[0]; ly = a[1]; const b = at(q.x + q.dx * e, q.z + q.dz * e), c = at(q.x + q.dz * e, q.z - q.dx * e), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l;
      const far = clamp((q.z - 8) / 50), vx = (c[0] - a[0]) / e, vy = (c[1] - a[1]) / e, w = Math.max(1.7, Math.hypot(vx, vy * 2.2) * .2 * (1 + 1.5 * far)), hard = smoother(Math.abs(q.turn) * lerp(3.4, 7, far)), side = Math.sign(vx * nx + vy * ny) * (q.turn > 0 ? -1 : 1);      // side：弯的外侧在法线的哪一边
      return {i: m++, f: i / (TN - 1), x: a[0], y: a[1], z: a[2], k: a[3], nx, ny, w, hard, side, s: nx * SX5 + ny * SY5};
    }).filter(Boolean); }                                                    // 画面上每隔约 4 个像素取一点
    const L = TP.filter(p => p.f <= upto); if (L.length < 3) return;
    const nz = (p, f, m) => n2(p.i * f, m) - .5;
    const band = (c, lo, hi) => { g.fillStyle = c; g.beginPath(); L.forEach((p, i) => { const v = lo(p) * p.w; g[i ? 'lineTo' : 'moveTo'](p.x + p.nx * v, p.y + p.ny * v); }); for (let i = L.length - 1; i >= 0; i--) { const p = L[i], v = hi(p) * p.w; g.lineTo(p.x + p.nx * v, p.y + p.ny * v); } g.fill(); };
    // 扫开的一片：只在弯里
    g.globalAlpha = .5; band(LOOK.low, p => -p.hard * (1 + .5 * nz(p, .5, 3)), p => p.hard * (1 + .5 * nz(p, .45, 5))); g.globalAlpha = 1;
    for (const sg of [-1, 1]) {
      const md = p => sg * (.62 + .16 * p.hard) + .16 * nz(p, .12, 9 + sg), gw = p => Math.max(.55 / p.w, (.13 + .2 * p.hard * (sg === p.side ? 1.25 : .7)) * (1 + (p.k > 200 ? .5 : 1.1) * nz(p, .55, 21 + sg) + .7 * nz(p, .07, 31 + sg)));
      const rough = p => Math.max(0, .4 + 1.5 * nz(p, .5, 41 + sg)) * (p.k > 120 ? .55 : 1);
      band(LIT, p => md(p) - p.s * gw(p) * .9 - rough(p) * gw(p), p => md(p) - p.s * gw(p) * .9 + rough(p) * gw(p));      // 受光的槽沿，断断续续
      band(LOOK.sh2, p => md(p) - gw(p), p => md(p) + gw(p) * (1 + .5 * nz(p, .8, 61)));
      band(LOOK.sh3, p => md(p) + p.s * gw(p) * .55 - gw(p) * Math.max(0, .3 + 1.2 * nz(p, .3, 71)), p => md(p) + p.s * gw(p) * .55 + gw(p) * Math.max(0, .3 + 1.2 * nz(p, .3, 71)));
    }
    // 弯外侧堆起来的碎雪
    for (const c of [0, 1]) { g.fillStyle = c ? LIT : LOOK.sh2; g.beginPath(); for (const p of L) { const m = 0, h = rnd(p.i, m + 3); if (h > p.hard * (.18 + .75 * n2(p.i * .09, 77) ** 2)) continue; const v = p.side * p.w * (.98 + .75 * rnd(p.i, m + 7) ** 2), R = Math.max(.7, Math.min(p.w, 70) * (.035 + .13 * rnd(p.i, m + 11) ** 4)), X = p.x + p.nx * v + (c ? 0 : R * .35), Y = p.y + p.ny * v + (c ? -R * .3 : R * .35); for (let q = 0; q < 6; q++) { const a = q / 6 * TAU + h * 9, e = R * (.75 + .5 * rnd(p.i + q, m + 13)); g[q ? 'lineTo' : 'moveTo'](X + Math.cos(a) * e * 1.2, Y + Math.sin(a) * e * .8); } g.closePath(); } g.fill(); }
  }
  const SX5 = -.45, SY5 = -.89, LIT = mixc(hex(PAL.paper), hex(PAL.gold), .18);

  // ---- 雪墙 ----
  const NN = 4096, R1 = Float32Array.from({length: NN}, (_, i) => rnd(i, 51)), hs = i => R1[((i * 1597) ^ (i >> 9)) & (NN - 1)];
  const n2 = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const h = (a, b) => R1[(a * 157 + b * 1031) & (NN - 1)]; return lerp(lerp(h(i, j), h(i + 1, j), u), lerp(h(i, j + 1), h(i + 1, j + 1), u), v); };
  const DT = 1 / 110, PER = 300, LIFE = .62;
  // 一粒雪：第 slot 份、第 m 粒。板子什么时候把它推出去、往哪推，都由编号定，画哪一帧都一样
  function grains(u) {
    const out = []; const last = Math.floor(u / DT);
    for (let s = Math.max(0, last - Math.floor(LIFE / DT)); s <= last; s++) {
      const b0 = s * DT, r = riderAt(b0), last1 = r.z < 14, hard = last1 ? smoother((10 - r.z) / 1.6) : clamp((Math.abs(r.k) - .25) / .6); if (hard <= 0) continue;
      const sg = last1 || r.k > 0 ? 1 : -1, ox = r.dz * sg, oz = -r.dx * sg, cnt = Math.round(PER * hard * clamp((16 - r.z) / 8, .12, 1));
      for (let m = 0; m < cnt; m++) {
        const id = s * 401 + m, b = b0 + hs(id) * DT, a = u - b; if (a <= .004) continue;
        // 雪帘：整条板刃一起掀。c 是板上哪一处（0 板尾，1 靠近板尖），每一处一条抛物线，挨着排成一面往左后倾的扇形薄墙
        const loose = hs(id + 71) > .955, c = hs(id + 7), stripe = n2(c * 27, b * 1.1 + 20), broad = n2(c * 6 + 3, b * .9 + 60), gap = n2(c * 11 + 9, b * 1.1 + 90);
        if (!loose && hs(id + 13) > .05 + 1.7 * stripe ** 3 + .16 * broad) continue;                       // 条纹：密的不透光，疏的透亮
        const tip = (.66 + .36 * broad + .34 * (gap - .5)) * lerp(.8, 1.06, c), spd = hard * 5.3 * (loose ? .75 + .55 * hs(id + 67) : tip * (1 - .16 * hs(id + 67) ** 3));
        const el = .74 + .88 * c + .05 * (stripe - .5) + (loose ? .35 * (hs(id + 41) - .5) : 0), al = lerp(-1.05, .62, c), dr = loose ? .6 : .9, e = (1 - Math.exp(-dr * a)) / dr, sp = spd;
        if (!loose && a > (.4 + .14 * broad + .12 * gap) * (.72 + .3 * hs(id + 31))) continue;                              // 上沿撕开，高低不齐
        const up = Math.sin(el), out1 = Math.cos(el) * 1.05, go = SPEED * .97 / Math.max(.5, sp), vx = ox * out1 + r.dx * go, vz = oz * out1 + r.dz * go, j = .008 + (loose ? .1 : .022) * a;
        const x = r.x + r.dx * al + ox * .2 + vx * sp * e + (hs(id + 31) - .5) * j, z = r.z + r.dz * al + oz * .2 + vz * sp * e + (hs(id + 37) - .5) * j, y = r.y + .03 + up * sp * e - 9.8 * (a - e) / dr + (hs(id + 43) - .5) * j;
        if (y < height.base(x, z)) continue; const k = Math.exp(-dr * a); out.push(x, y, z, id, a, loose ? 1 : a / LIFE, clamp(clamp(stripe * 2 - .55) * (.45 + .75 * broad) + .3 * clamp(1 - a * 5)), vx * sp * k, up * sp * k - 9.8 * (1 - k) / dr, vz * sp * k);
      }
    }
    return out;
  }
  const S = .42, bw = Math.round(W * S), bh = Math.round(H * S), D = new Float32Array(bw * bh), DT2 = new Float32Array(bw * bh), CW = (bw >> 3) + 3, CH = (bh >> 3) + 3, CA = new Float32Array(CW * CH), CB = new Float32Array(CW * CH), CO = [], lay = {};
  const layer = k => lay[k] || (lay[k] = (() => { const c = document.createElement('canvas'); c.width = bw; c.height = bh; return c.getContext('2d'); })());
  function splat(px, py, r, w, B, tone) {
    if (px < -r || py < -r || px > bw + r || py > bh + r) return; const x0 = Math.max(0, Math.ceil(px - r)), x1 = Math.min(bw - 1, Math.floor(px + r)), y0 = Math.max(0, Math.ceil(py - r)), y1 = Math.min(bh - 1, Math.floor(py + r)), rr = 1 / (r * r);
    for (let y = y0; y <= y1; y++) for (let x = x0, i = y * bw + x0; x <= x1; x++, i++) { const q = 1 - ((x - px) ** 2 + (y - py) ** 2) * rr; if (q > 0) { D[i] += w * q; DT2[i] += w * q * tone; } }
    if (x0 < B[0]) B[0] = x0; if (y0 < B[1]) B[1] = y0; if (x1 > B[2]) B[2] = x1; if (y1 > B[3]) B[3] = y1;
  }
  // 按厚薄上色：最薄的是透过来的金，往里是亮的纸白，厚的地方不透光，是蓝紫灰的影子
  const RAMP = [[0, PAL.gold], [.2, mixc(hex(PAL.gold), [255, 255, 255], .3)], [.36, mixc(hex(PAL.paper), [255, 255, 255], .75)], [.95, mixc(hex(PAL.paper), [255, 255, 255], .5)], [1.7, mixc(hex(PAL.half), hex(PAL.rose), .12)], [2.9, mixc(mixc(hex(PAL.half), hex(PAL.sh1), .6).match(/\d+/g).map(Number), hex(PAL.rose), .16)], [4.4, mixc(hex(PAL.sh1), hex(PAL.dusk), .42)]].map(([t, c]) => [t, c[0] === '#' ? hex(c) : c.match(/\d+/g).map(Number)]);
  const LUT = (() => { const o = new Uint8Array(3 * 512); for (let i = 0; i < 512; i++) { const t = i / 511 * 4.4; let k = 0; while (k < RAMP.length - 2 && t > RAMP[k + 1][0]) k++; const [a, A] = RAMP[k], [b, B] = RAMP[k + 1], f = clamp((t - a) / (b - a)); for (let c = 0; c < 3; c++) o[i * 3 + c] = A[c] + (B[c] - A[c]) * f; } return o; })();
  function wall(P) {
    D.fill(0); DT2.fill(0); CA.fill(0); const B = [bw, bh, 0, 0], big = [];
    for (let i = 0; i < P.length; i += 10) {
      const p = P3([P[i], P[i + 1], P[i + 2]]); if (p[2] < .7 ) continue; const id = P[i + 3], h = hs(id + 43), a = P[i + 4];
      if (P[i + 5] === 1 && h > .78) { big.push([p, id, a]); continue; }
      const r = Math.min(9, Math.max(.8, (.004 + .017 * h * h * h + .006 * a + .008 * (1 - P[i + 5])) * p[3] * S)); const fade = clamp((LIFE - a) * 4), X = p[0] * S, Y = p[1] * S, m = (X >> 3) + 1, n = (Y >> 3) + 1; const wt = Math.min(.52, .8 / r) * fade; const tone = P[i + 6]; splat(X, Y, r, wt, B, tone); if (r < 5) for (let e = 1; e < 2; e++) { const o = P3([P[i] - P[i + 7] * .011 * e, P[i + 1] - P[i + 8] * .011 * e, P[i + 2] - P[i + 9] * .011 * e]); splat(o[0] * S, o[1] * S, r * (1 - .14 * e), wt * .8, B, tone); } if (m > 0 && n > 0 && m < CW && n < CH) CA[n * CW + m] += fade * (p[3] / 420) ** 1.5;
    }
    if (B[2] > B[0]) {
      // 颗粒之间连着一层薄雾：把粒数按 8 点一格数出来，抹匀
      for (let q = 0; q < 2; q++) { for (let j = 1; j < CH - 1; j++) for (let i = 1; i < CW - 1; i++) { const n = j * CW + i; CB[n] = (CA[n] * 2 + CA[n - 1] + CA[n + 1] + CA[n - CW] + CA[n + CW]) / 6; } CA.set(CB); }
      B[0] = Math.max(0, B[0] - 10); B[1] = Math.max(0, B[1] - 10); B[2] = Math.min(bw - 1, B[2] + 10); B[3] = Math.min(bh - 1, B[3] + 10);
      const x0 = B[0], y0 = B[1], w = B[2] - x0 + 1, h = B[3] - y0 + 1, x = layer('w'), im = x.createImageData(w, h), d = im.data;
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        const n = (j + y0) * bw + i + x0, U = (i + x0) / 8 + .5, V = (j + y0) / 8 + .5, m = (V | 0) * CW + (U | 0), fu = U % 1, fv = V % 1, mist = ((CA[m] * (1 - fu) + CA[m + 1] * fu) * (1 - fv) + (CA[m + CW] * (1 - fu) + CA[m + CW + 1] * fu) * fv) * .035, v = D[n] + mist; if (v < .03) continue; const gr = R1[(n * 2654435 ^ n >> 5) & (NN - 1)] - .5, m1 = D[n] > .01 ? DT2[n] / D[n] : .3, t = Math.min(v * .62, .34) + clamp(v * 1.1 - .4) * (.1 + 3.25 * ease(clamp((m1 - .25) / .38))) + gr * .3 * Math.min(1, v) - .1, o = Math.min(511, Math.max(0, t / 4.4 * 511 | 0)) * 3, k = (j * w + i) * 4;
        d[k] = LUT[o]; d[k + 1] = LUT[o + 1]; d[k + 2] = LUT[o + 2]; d[k + 3] = 255 * clamp((1 - Math.exp(-v * 2.3)) * 1.25 - .14 + gr * .5 * Math.min(1, v));
      }
      x.clearRect(0, 0, bw, bh); x.putImageData(im, 0, 0); g.drawImage(x.canvas, 0, 0, w, h, x0 / S, y0 / S, w / S, h / S);
    }
    // 甩出去的颗粒：大小分明，不圆
    for (const [tone, c] of [[0, mixc(hex(PAL.gold), [255, 255, 255], .12)], [1, mixc(hex(PAL.paper), [255, 255, 255], .7)]]) {
      g.fillStyle = c; g.beginPath(); for (const [p, id] of big) { if ((hs(id + 47) < .4 ? 0 : 1) !== tone) continue; const r = Math.min(11, (.003 + .015 * Math.pow(hs(id + 53), 5)) * p[3]); if (r < .7) continue; const a0 = hs(id + 59) * TAU; for (let q = 0; q < 5; q++) { const a = a0 + q / 5 * TAU, e = r * (.7 + .55 * hs(id + 61 + q)); g[q ? 'lineTo' : 'moveTo'](p[0] + Math.cos(a) * e, p[1] + Math.sin(a) * e); } g.closePath(); } g.fill();
    }
  }
  // 雪帘整个在杉林的影子里那一侧，雪面上不再另画它的影子

  // ---- 人：逆光，朝太阳的边上一圈金 ----
  const full = k => CO[k] || (CO[k] = (() => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c.getContext('2d'); })());
  function rider(r) {
    const e = .4, nx = height.base(r.x - e, r.z) - height.base(r.x + e, r.z), nz = height.base(r.x, r.z - e) - height.base(r.x, r.z + e), k = r.k;
    const o = {pose: k >= 0 ? mixPose('tuck', HARD, .25 + .75 * k) : mixPose('tuck', SOFT, .25 - .75 * k), at: [r.x, r.y, r.z], up: [nx, 2 * e, nz], face: Math.atan2(r.dx, r.dz), sun: SUN, look: [.7, -.15], height: height.base, tone: {lit: PAL.gold, k: .16, shade: PAL.rose, s: .1}, lod: 0};
    return {shade() {        // 先画在四分之一大的画布上再放大：边是软的，一块块多边形之间也不露缝
      const c = layer('p'), q = personShadow({...o, lod: 2}).path; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 280, 490); c.setTransform(.25, 0, 0, .25, 0, 0); c.fillStyle = LOOK.sh2; c.fill(q); g.globalAlpha = .85; const p = P3([r.x, r.y, r.z]), R = p[3] * 4 + 20, x0 = Math.max(0, (p[0] - p[3] * 1.4) / 4 | 0), y0 = Math.max(0, (p[1] - p[3] * .5) / 4 | 0), w = Math.min(W / 4, (p[0] + R) / 4 | 0) - x0, h = Math.min(H / 4, (p[1] + R) / 4 | 0) - y0; if (w > 0 && h > 0) g.drawImage(c.canvas, x0, y0, w, h, x0 * 4, y0 * 4, w * 4, h * 4); g.globalAlpha = 1;
    }, draw() {
      const g0 = g, a = full(0), b = layer('rim'); p = P3([r.x, r.y + .8, r.z]), R = p[3] * 1.15 + 20, R2 = p[3] * 1.05 + 20, X = Math.max(0, p[0] - R | 0), Y = Math.max(0, p[1] - R2 | 0), w = Math.min(W, p[0] + R | 0) - X, h = Math.min(H, p[1] + R2 | 0) - Y; if (w < 1 || h < 1) return; a.clearRect(X, Y, w, h); g = a; try { drawPerson(o); } finally { g = g0; }
      const t = clamp(p[3] / 75, .9, 6.5); a.globalCompositeOperation = 'source-atop'; a.globalAlpha = .1; a.fillStyle = PAL.eve; a.fillRect(X, Y, w, h); a.globalAlpha = 1; a.globalCompositeOperation = 'source-over';
      const bx = w >> 1, by = h >> 1; b.globalCompositeOperation = 'copy'; b.drawImage(a.canvas, X, Y, w, h, 0, 0, bx, by); b.globalCompositeOperation = 'destination-out'; b.drawImage(a.canvas, X, Y, w, h, t * .62, t * .55, bx, by); b.globalCompositeOperation = 'source-atop'; b.fillStyle = mixc(hex(PAL.gold), [255, 255, 255], .35); b.fillRect(0, 0, bx, by);
      g.drawImage(a.canvas, X, Y, w, h, X, Y, w, h); g.drawImage(b.canvas, 0, 0, bx, by, X, Y, w, h);
    }};
  }

  // 不动的东西只画一次，存成一张
  const still = (k, fn, parts = [[0, 0, W, H]]) => { if (!CO[k]) { const g0 = g; g = full(k); try { fn(); } finally { g = g0; } } for (const q of parts) g.drawImage(CO[k].canvas, ...q, ...q); };
  function backdrop(s) {
    g.drawImage(verticalSprite('s5sky', [[0, mixc(hex(PAL.skyHi), hex(PAL.dusk), .45)], [.45, mixc(hex(PAL.sky), hex(PAL.rose), .45)], [1, mixc(hex(PAL.gold), hex(PAL.paper), .35)]].map(([a, c]) => [a, [...c.match(/\d+/g).map(Number), 255]])), 0, 0, W, 900);
    glowAt(hex(PAL.gold), .95, s[0], s[1], 760, 760, 2.2); glowAt([255, 250, 232], 1, s[0], s[1], 210, 210, 1.5);
    g.drawImage(bakeMountain('s5m', {sun: [-.45, .16, .95], colors: LOOK, w: 1560, h: 500, contrast: 1.9}), -290, 235);
    glowAt([255, 244, 214], .85, s[0], s[1], 330, 330, 2); glowAt([255, 253, 244], 1, s[0], s[1], 105, 105, .9);
    g.drawImage(bakeSnow('s5snow', {view: VIEW, height, sun: SUN, colors: LOOK, sheen: [PAL.gold, .5], casters: TREES.map(q => ({tree: q.key, x: q.x, z: q.z, h: q.h * (q.x < 0 ? 1.5 : 1), slim: q.x < 0 ? 2.3 : 1})).concat({x: -5.4, z: 21, w: 3, h: 7.6})}), 0, 0, W, H);
  }

  shot(4, {
    cam: () => [VIEW.eye[0] * 100, VIEW.eye[1] * 100, VIEW.eye[2] * 100],
    draw(u, d, t) {
      view3(VIEW); const s = P3(v3.mul(SUN, 900)), r = riderAt(u);
      g.globalCompositeOperation = 'copy'; still('back', () => backdrop(s)); g.globalCompositeOperation = 'source-over';
      trail(r.f - (r.z < 20 ? .75 / road().len : 0));
      const P = grains(u), me = rider(r); me.shade();
      still('trees', () => { [...TREES].sort((a, b) => b.z - a.z).forEach(q => snowTree(q.key, q.x, q.z, q.h, {sun: SUN, height, colors: LOOK})); }, [[0, 500, 345, 625], [1030, 700, 50, 340]]);
      wall(P); me.draw();
      paperGrain();
    },
    moments: () => [['s5_turn', '急转，雪墙掀起来', HIT - .45, HIT + .25, {who: 'hero'}]],
  });
})();
