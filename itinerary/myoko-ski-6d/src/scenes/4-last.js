// 第 5 镜：2/1 下午，最后一趟。贴着雪面在坡下往上看，人从远处一路大弯滑到近前，急转，雪墙被身后的太阳照透
// 静帧：u = 3.6 秒
// 节拍：u 0–2.6 秒，从远处三个大弯滑近，重心左右换，S 弯滑到哪画到哪
//       2.65–3.05 压低身子，往反方向收一下（预备）
//       3.05–3.4  急转，雪墙掀起来；3.4–4.6 慢下来但不停，辫子和绒球晚一拍甩出去再回来，笑绽开（关键姿势 3.6）
//       4.0–5.6  板刃一路刮起来的雪成一道浪，先是透光的薄幕，再翻过来压向镜头；5.75 起一片干净的暖白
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
  // 滑行速度（米/秒）：远处快，近了慢下来，急转时放得很慢。clock(u) 是雪自己的钟：人慢下来，雪也跟着慢
  const PACE = [[0, 21], [1.1, 17], [2.3, 9.5], [3.1, 8.2], [3.42, 2.3], [3.6, 1.05], [3.85, .62], [4.6, .5], [5, 2.4], [5.4, 5], [6, 6]], CLK = (() => {
    const v = u => { let i = 0; while (i < PACE.length - 2 && u > PACE[i + 1][0]) i++; const [a, A] = PACE[i], [b, B] = PACE[i + 1]; return lerp(A, B, ease(clamp((u - a) / (b - a)))); }, n = 1200, o = [0]; for (let i = 0; i < n; i++) o.push(o[i] + v((i + .5) * 6 / n) * 6 / n); const h = o[HIT / 6 * n]; return o.map(s => HIT + (s - h) / SPEED); })();
  const clock = u => { const f = clamp(u / 6) * (CLK.length - 1), i = Math.min(CLK.length - 2, f | 0); return lerp(CLK[i], CLK[i + 1], f - i); };
  const whereAt = u => { const r = road(); return clamp(r.hit + (u - HIT) * SPEED / r.len, 0, 1); };
  const riderAt = u => { const f = whereAt(u), q = trackAt(PATH, f); return {...q, f, y: height(q.x, q.z, .02), k: clamp(-q.turn * 3.2, -1, 1)}; };       // k：1 往自己左边压到底，-1 往右

  // 压得比 carveL 更低，外腿撑直，里侧的手快碰到雪
  const HARD = pose('carveL', {hip: [-.6, .5, -.1], hipR: [-10, 22, -26], chest: [8, 14, 24], head: [-10, -24, 14], foot: {L: [-.22, .17, .12], R: [.13, .13, -.05]}, footR: {L: [-2, 0, -40], R: [-6, 0, -50]}, hand: {L: [-1.06, .5, .34], R: [-.02, 1.02, .5]}, pole: {L: [-.5, -.35, -1], R: [.12, .02, -1]}, mood: {...mixPose('smile', 'focus', .22), eye: .8, open: 0, wide: 1.2, curve: 1.15, blush: .8}});
  const SOFT = pose('carveR', {mood: 'focus'});

  // ---- 全坡唯一的一条 S：两块板两道细槽。横着走的地方又细又浅，弯最急的地方并宽、扫开，外侧堆碎雪 ----
  let TP = null; const TN = 9000, BD = [], BITS = [];
  function trail(upto) {
    if (!TP) { let lx = -99, ly = -99, m = 0; TP = Array.from({length: TN}, (_, i) => {
      const q = trackAt(PATH, i / (TN - 1)), at = (x, z) => P3([x, height.base(x, z), z]), a = at(q.x, q.z), e = .06; if (a[2] < .6 || Math.hypot(a[0] - lx, a[1] - ly) < 4) return null; lx = a[0]; ly = a[1]; const b = at(q.x + q.dx * e, q.z + q.dz * e), c = at(q.x + q.dz * e, q.z - q.dx * e), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l;
      const far = clamp((q.z - 8) / 50), vx = (c[0] - a[0]) / e, vy = (c[1] - a[1]) / e, w = Math.max(1.7, Math.hypot(vx, vy * 2.2) * .2 * (1 + 1.5 * far)), hard = smoother(Math.abs(q.turn) * lerp(3.4, 7, far)), side = Math.sign(vx * nx + vy * ny) * (q.turn > 0 ? -1 : 1);      // side：弯的外侧在法线的哪一边
      return {i: m++, f: i / (TN - 1), x: a[0], y: a[1], z: a[2], k: a[3], nx, ny, w, hard, side, s: nx * SX5 + ny * SY5};
    }).filter(Boolean); }                                                    // 画面上每隔约 4 个像素取一点
    let N = 0; while (N < TP.length && TP[N].f <= upto) N++; if (N < 3) return; let no = 0;
    const nz = (p, f, m) => n2(p.i * f, m) - .5;
    const band = (c, lo, hi) => {        // 每一点往两边偏多少只算一次，之后每格只是连线
      const e = BD[no] || (BD[no] = TP.map(p => { const a = lo(p) * p.w, b = hi(p) * p.w; return [p.x + p.nx * a, p.y + p.ny * a, p.x + p.nx * b, p.y + p.ny * b]; })); no++;
      g.fillStyle = c; g.beginPath(); for (let i = 0; i < N; i++) g[i ? 'lineTo' : 'moveTo'](e[i][0], e[i][1]); for (let i = N - 1; i >= 0; i--) g.lineTo(e[i][2], e[i][3]); g.fill(); };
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
    for (const c of [0, 1]) {
      const e = BITS[c] || (BITS[c] = TP.map(p => { const h = rnd(p.i, 3); if (h > p.hard * (.18 + .75 * n2(p.i * .09, 77) ** 2)) return null; const v = p.side * p.w * (.98 + .75 * rnd(p.i, 7) ** 2), R = Math.max(.7, Math.min(p.w, 70) * (.035 + .13 * rnd(p.i, 11) ** 4)), X = p.x + p.nx * v + (c ? 0 : R * .35), Y = p.y + p.ny * v + (c ? -R * .3 : R * .35); return Array.from({length: 6}, (_, q) => { const a = q / 6 * TAU + h * 9, d = R * (.75 + .5 * rnd(p.i + q, 13)); return [X + Math.cos(a) * d * 1.2, Y + Math.sin(a) * d * .8]; }); }));
      g.fillStyle = c ? LIT : LOOK.sh2; g.beginPath(); for (let i = 0; i < N; i++) if (e[i]) { e[i].forEach((q, k) => g[k ? 'lineTo' : 'moveTo'](q[0], q[1])); g.closePath(); } g.fill();
    }
  }
  const SX5 = -.45, SY5 = -.89, LIT = mixc(hex(PAL.paper), hex(PAL.gold), .18);

  // ---- 雪墙 ----
  const NN = 4096, R1 = Float32Array.from({length: NN}, (_, i) => rnd(i, 51)), hs = i => R1[((i * 1597) ^ (i >> 9)) & (NN - 1)];
  const n2 = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const h = (a, b) => R1[(a * 157 + b * 1031) & (NN - 1)]; return lerp(lerp(h(i, j), h(i + 1, j), u), lerp(h(i, j + 1), h(i + 1, j + 1), u), v); };
  const NICK = [[.36, .05, .55], [.6, .07, .72], [.83, .05, .55]];               // 上沿撕开的三处：在板刃的哪一处、多宽、撕多深
  const DT = 1 / 110, PER = 235, LIFE = .62;
  // 一粒雪：第 slot 份、第 m 粒。板子什么时候把它推出去、往哪推，都由编号定，画哪一帧都一样
  function grains(u, G, keep) {
    const out = []; const last = Math.floor(u / DT);
    for (let s = last - Math.floor(LIFE / DT); s <= last; s++) {
      const b0 = s * DT, r = riderAt(b0), last1 = r.z < 14, hard = last1 ? smoother((10 - r.z) / 1.6) : clamp((Math.abs(r.k) - .25) / .6); if (hard <= 0) continue;
      const sg = last1 || r.k > 0 ? 1 : -1, ox = r.dz * sg, oz = -r.dx * sg, cnt = Math.round(PER * hard * clamp((16 - r.z) / 8, .12, 1));
      for (let m = 0; m < cnt; m++) {
        const id = (s + 600) * 401 + m, b = b0 + hs(id) * DT, a = u - b; if (a <= .004 || keep < 1 && hs(id + 91) > keep) continue;
        // 雪帘：整条板刃一起掀。c 是板上哪一处（0 板尾，1 靠近板尖），每一处一条抛物线，挨着排成一面往左后倾的扇形薄墙
        const loose = hs(id + 71) > .955, c = hs(id + 7), stripe = n2(c * 27, b * 1.1 + 20), broad = n2(c * 6 + 3, b * .9 + 60);
        if (!loose && hs(id + 13) > .05 + 1.7 * stripe ** 3 + .16 * broad) continue;                       // 条纹：密的不透光，疏的透亮
        const gap = n2(c * 11 + 9, b * 1.1 + 90), tip = (.66 + .36 * broad + .34 * (gap - .5)) * lerp(.8, 1.06, c), spd = hard * 5.3 * (loose ? .75 + .55 * hs(id + 67) : tip * (1 - .16 * hs(id + 67) ** 3));
        const el = .74 + .88 * c + .05 * (stripe - .5) + (loose ? .35 * (hs(id + 41) - .5) : 0), al = lerp(-1.05, .62, c), dr = loose ? .6 : .9, e = (1 - Math.exp(-dr * a)) / dr, sp = spd * (1 + G);
        let nick = 0; for (const q of NICK) nick = Math.max(nick, q[2] * clamp(1.6 - Math.abs(c - q[0] - .014 * Math.sin(a * 23 + q[0] * 40)) / q[1]));
        if (!loose && a > (.42 + .14 * broad + .12 * gap) * (1 - nick) * (c < .34 ? lerp(.3, .74, c / .34) + lerp(.95, .3, c / .34) * hs(id + 31) ** 1.5 : .74 + .3 * hs(id + 31))) continue;                              // 上沿撕开，高低不齐
        const up = Math.sin(el), out1 = Math.cos(el) * 1.05, go = SPEED * .97 / Math.max(.5, sp), vx = ox * out1 + r.dx * go, vz = oz * out1 + r.dz * go, j = .008 + (loose ? .1 : c > .93 ? .16 * hs(id + 53) : .022 + .3 * clamp(1 - c / .3) * hs(id + 53) ** 2) * a;
        const x = r.x + r.dx * al + ox * .2 + vx * sp * e + (hs(id + 31) - .5) * j, z = r.z + r.dz * al + oz * .2 + vz * sp * e + (hs(id + 37) - .5) * j, y = r.y + .03 + up * sp * e - 9.8 * (a - e) / dr + (hs(id + 43) - .5) * j;
        if (y < r.y + .12 && y < height.base(x, z)) continue; const k = Math.exp(-dr * a); out.push(x, y, z, id, a, loose ? 1 : a / LIFE, Math.max(.95 * clamp(1.35 - a * 8), .9 * clamp((n2(c * 10 + 5, b * .8 + 130) - .54) * 7) * clamp(1.7 - a * 3)), vx * sp * k, up * sp * k - 9.8 * (1 - k) / dr, vz * sp * k);
      }
    }
    return out;
  }
  const S = .42, bw = Math.round(W * S), bh = Math.round(H * S), D = new Float32Array(bw * bh), DT2 = new Float32Array(bw * bh), CO = [], lay = {};
  const layer = k => lay[k] || (lay[k] = (() => { const c = document.createElement('canvas'); c.width = W / 2; c.height = H / 2; return c.getContext('2d'); })());
  function splat(px, py, r, w, B, tone) {
    if (px < -r || py < -r || px > bw + r || py > bh + r) return; const x0 = Math.max(0, Math.ceil(px - r)), x1 = Math.min(bw - 1, Math.floor(px + r)), y0 = Math.max(0, Math.ceil(py - r)), y1 = Math.min(bh - 1, Math.floor(py + r)), rr = 1 / (r * r);
    for (let y = y0; y <= y1; y++) for (let x = x0, i = y * bw + x0; x <= x1; x++, i++) { const q = 1 - ((x - px) ** 2 + (y - py) ** 2) * rr; if (q > 0) { D[i] += w * q; DT2[i] += w * q * tone; } }
    if (x0 < B[0]) B[0] = x0; if (y0 < B[1]) B[1] = y0; if (x1 > B[2]) B[2] = x1; if (y1 > B[3]) B[3] = y1;
  }
  // 按厚薄上色：最薄的是透过来的金，往里是亮的纸白，厚的地方不透光，是蓝紫灰的影子
  const RAMP = [[0, mixc(hex(PAL.gold), [255, 255, 255], .5)], [.2, mixc(hex(PAL.gold), [255, 255, 255], .72)], [.36, mixc(hex(PAL.paper), [255, 255, 255], .75)], [.95, mixc(hex(PAL.paper), [255, 255, 255], .5)], [1.7, mixc(hex(PAL.half), hex(PAL.rose), .12)], [2.9, mixc(mixc(hex(PAL.half), hex(PAL.sh1), .6).match(/\d+/g).map(Number), hex(PAL.rose), .16)], [4.4, mixc(hex(PAL.sh1), hex(PAL.dusk), .42)]].map(([t, c]) => [t, c[0] === '#' ? hex(c) : c.match(/\d+/g).map(Number)]);
  const LUT = (() => { const o = new Uint8Array(3 * 512); for (let i = 0; i < 512; i++) { const t = i / 511 * 4.4; let k = 0; while (k < RAMP.length - 2 && t > RAMP[k + 1][0]) k++; const [a, A] = RAMP[k], [b, B] = RAMP[k + 1], f = clamp((t - a) / (b - a)); for (let c = 0; c < 3; c++) o[i * 3 + c] = A[c] + (B[c] - A[c]) * f; } return o; })();
  function wall(P) {
    D.fill(0); DT2.fill(0); const B = [bw, bh, 0, 0], big = [];
    for (let i = 0; i < P.length; i += 10) {
      const p = P3([P[i], P[i + 1], P[i + 2]]); if (p[2] < .7 ) continue; const id = P[i + 3], h = hs(id + 43), a = P[i + 4];
      if (P[i + 5] === 1 && h > .78) { big.push([p, id, a]); continue; }
      const r = Math.min(9, Math.max(.8, (.004 + .017 * h * h * h + .006 * a + .008 * (1 - P[i + 5])) * p[3] * S)); const fade = clamp((LIFE - a) * 4), X = p[0] * S, Y = p[1] * S; const wt = Math.min(.52, .8 / r) * fade; const tone = P[i + 6]; splat(X, Y, r, wt, B, tone); if (r < 5) for (let e = 1; e < 2; e++) { const o = P3([P[i] - P[i + 7] * .011 * e, P[i + 1] - P[i + 8] * .011 * e, P[i + 2] - P[i + 9] * .011 * e]); splat(o[0] * S, o[1] * S, r * (1 - .14 * e), wt * .8, B, tone); }
    }
    if (B[2] > B[0]) {
      const x0 = B[0], y0 = B[1], w = B[2] - x0 + 1, h = B[3] - y0 + 1, x = layer('w'), im = x.createImageData(w, h), d = im.data;
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        const n = (j + y0) * bw + i + x0, v = D[n]; if (v < .03) continue; const gr = R1[(n * 2654435 ^ n >> 5) & (NN - 1)] - .5, m1 = DT2[n] / v, t = Math.min(v * .62, .34) + clamp(v * 1.1 - .4) * (.12 + 2.9 * ease(clamp((m1 - .3) / .5))) + gr * .3 * Math.min(1, v) - .1, o = Math.min(511, Math.max(0, t / 4.4 * 511 | 0)) * 3, k = (j * w + i) * 4;
        d[k] = LUT[o]; d[k + 1] = LUT[o + 1]; d[k + 2] = LUT[o + 2]; d[k + 3] = 255 * clamp(v * 2.4 - .5 + gr * 1.5);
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
  // 重心：看前后一小段路弯得多急，人比路早一点动
  const lean = f => { let a = 0; const L = road().len; for (let i = -2; i <= 4; i++) a += trackAt(PATH, clamp(f + i * .55 / L)).turn; return clamp(-a / 7 * 5.5, -1, 1); };
  const bump = (u, a, b, c, d) => smoother((u - a) / (b - a)) * (1 - smoother((u - c) / (d - c)));
  const LOW = pose('tuck', {hip: [.13, .36, -.3], hipR: [8, 50, 5], chest: [-12, 30, -8], head: [4, -66, 4], hand: {L: [-.34, .5, .5], R: [.42, .4, .34]}, elbow: {L: [-1, .1, -.5], R: [1, .1, -.5]}, foot: {L: [-.2, .13, .1], R: [.2, .12, -.04]}, footR: {L: [0, 0, 8], R: [0, 0, 8]}, knee: {L: [-.18, .15, 1], R: [.14, .15, 1]}, pole: {L: [-.3, .02, -1], R: [.34, .08, -1]}, mood: 'focus'});      // 预备：蹲到底，身子先往另一边收
  const cut = u => smoother((u - 3.04) / .3) * (1 - .1 * smoother((u - 3.42) / .7));                                       // 急转压下去多少，压到底后松回一点
  // 软的东西：把身体的甩动喂给一根有弹性的弦，晚一拍、过头、再回来。只看 u 之前的一秒，不记上一帧
  const sway = u => { const c = cut(u); return -lerp(lean(whereAt(clock(u))) * .55, 1.25 * bump(u, 3.04, 3.3, 3.45, 3.95), clamp(c * 2)); };
  const lag = (fn, u, w, z) => { const n = 24, dt = .9 / n, wd = w * Math.sqrt(1 - z * z); let a = 0, b = 0; for (let i = 0; i < n; i++) { const q = (i + .5) * dt, h = Math.exp(-z * w * q) * Math.sin(wd * q); a += h * fn(Math.max(0, u - q)); b += h; } return a / b; };
  const MOOD = {go: {...MOODS.focus, eye: .85, brow: .1, wide: .75, curve: .09, blush: .5}, grin: {...MOODS.smile, blush: .8}, joy: {...MOODS.joy, eye: .95, brow: .5, open: .7, blush: 1}};
  function rider(r, u) {
    const e = .4, nx = height.base(r.x - e, r.z) - height.base(r.x + e, r.z), nz = height.base(r.x, r.z - e) - height.base(r.x, r.z + e), C = cut(u), k = lean(r.f), A = bump(u, 2.52, 2.82, 3.02, 3.2);
    const hd = Math.atan2(r.dx, r.dz), bk = [-Math.sin(hd), 0, -Math.cos(hd)], out = lag(sway, u, 11, .32), pm = lag(sway, u, 15, .3) * .8;      // 辫子：被风往身后带，再往弯的外侧甩
    let ps = k >= 0 ? mixPose('tuck', HARD, .2 + .8 * k) : mixPose('tuck', SOFT, .2 - .8 * k); ps = mixPose(mixPose(ps, LOW, A), HARD, C * .86);
    const mood = mixPose(mixPose(MOOD.go, MOOD.grin, smoother((u - 3.3) / .35)), MOOD.joy, smoother((u - 3.7) / .4)), wind = lerp(.75, .35, smoother((u - 3.3) / .6));
    const o = {pose: ps, at: [r.x, r.y, r.z], up: [nx, 2 * e, nz], face: hd, sun: SUN, look: [lerp(-.6 * k, .5, C), -.1], swing: [bk[0] * wind + Math.cos(hd) * out, .3 * Math.min(1, Math.abs(out) + wind * .5), bk[2] * wind - Math.sin(hd) * out], skinUp: .72, braidFront: 1, mood, height: height.base, tone: {lit: PAL.gold, k: .16, shade: PAL.rose, s: .1}, lod: 0};
    // 绒球也要晚一拍：画头的时候先不画它，由这里按偏开的位置补上，画完还原
    const body = () => { const h0 = HEROINE.head, T = HEROINE.tools; HEROINE.head = (w, q, under, over) => h0(w, {...q, pom: 0}, (L, R) => { under && under(L, R); const c = R.pr(0, R.top - 66 + Math.abs(pm) * 9, -20), x = c[0] + pm * 34; g.save(); g.translate(0, 60); g.rotate(q.roll); g.translate(0, -60); T.form(Array.from({length: 18}, (_, i) => { const a = i / 18 * TAU, d = 47 * (i % 2 ? 1.05 : .96); return [x + Math.cos(a) * d, c[1] + Math.sin(a) * d]; }), L.hat[0], z => T.away(z, L, 22, L.hat[1])); g.restore(); }, over); try { drawPerson(o); } finally { HEROINE.head = h0; } };
    return {shade() {        // 先画在四分之一大的画布上再放大：边是软的，一块块多边形之间也不露缝
      const c = layer('p'), q = personShadow({...o, lod: 2}).path; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 280, 490); c.setTransform(.25, 0, 0, .25, 0, 0); c.fillStyle = LOOK.sh2; c.fill(q); g.globalAlpha = .85; const p = P3([r.x, r.y, r.z]), R = p[3] * 4 + 20, x0 = Math.max(0, (p[0] - p[3] * 1.4) / 4 | 0), y0 = Math.max(0, (p[1] - p[3] * .5) / 4 | 0), w = Math.min(W / 4, (p[0] + R) / 4 | 0) - x0, h = Math.min(H / 4, (p[1] + R) / 4 | 0) - y0; if (w > 0 && h > 0) g.drawImage(c.canvas, x0, y0, w, h, x0 * 4, y0 * 4, w * 4, h * 4); g.globalAlpha = 1;
    }, draw() {
      const g0 = g, a = full(0), b = layer('rim'); p = P3([r.x, r.y + .8, r.z]), J = solvePerson(o); let X0 = 1e4, Y0 = 1e4, X1 = -1e4, Y1 = -1e4;      // 只处理人占到的那一块：头、手、杖尖、板头板尾都算进去
      const at = (q, m) => { const c = P3(q); if (c[2] < .3) { X0 = Y0 = -1e4; X1 = Y1 = 1e4; return; } const e = m * c[3] + 14; X0 = Math.min(X0, c[0] - e); X1 = Math.max(X1, c[0] + e); Y0 = Math.min(Y0, c[1] - e); Y1 = Math.max(Y1, c[1] + e); };
      at(J.head, .62); at(J.hip, .3); for (const q of [J.side.L, J.side.R]) { at(q.sho, .2); at(q.elb, .2); at(q.wri, .2); at(q.ank, .2); for (const d of [-1.05, 1.15]) at(v3.add(q.ank, v3.mul(q.foot.f, d)), .15); if (q.grip) at(q.grip, .2); if (q.pole) for (const d of [-.2, 1.2]) at(v3.add(q.grip, v3.mul(q.pole, d)), .12); }
      const X = Math.max(0, X0 | 0) & ~1, Y = Math.max(0, Y0 | 0) & ~1, w = Math.min(W, X1 | 0) - X & ~1, h = Math.min(H, Y1 | 0) - Y & ~1; if (w < 1 || h < 1) return; a.clearRect(X, Y, w, h); g = a; try { body(); } finally { g = g0; }
      const t = clamp(p[3] / 75, .9, 6.5); a.globalCompositeOperation = 'source-atop'; a.globalAlpha = .1; a.fillStyle = PAL.eve; a.fillRect(X, Y, w, h); a.globalAlpha = 1; a.globalCompositeOperation = 'source-over';
      const bx = w >> 1, by = h >> 1; b.globalCompositeOperation = 'copy'; b.drawImage(a.canvas, X, Y, w, h, 0, 0, bx, by); b.globalCompositeOperation = 'destination-out'; b.drawImage(a.canvas, X, Y, w, h, t * .62, t * .55, bx, by); b.globalCompositeOperation = 'source-atop'; b.fillStyle = mixc(hex(PAL.gold), [255, 255, 255], .35); b.fillRect(0, 0, bx, by);
      g.drawImage(a.canvas, X, Y, w, h, X, Y, w, h); g.drawImage(b.canvas, 0, 0, bx, by, X, Y, w, h);
    }};
  }

  // ---- 扑过来的雪：板刃一路刮起来的一道浪 ----
  // 根排在雪沟外侧的一条线上，雪从整条线上往上掀、往左后倒，先是一面透光的薄幕，再卷起浪头往镜头压过来
  // 每个格子换算成「从线上哪一处掀起来的（w）、掀了多高（h）」。往镜头来就是整个放大，根从画面下边出去
  const WHITE = [255, 250, 240], VEIL0 = 3.92, FULL = 5.75, NT = 256, SV = .26, vw = Math.round(W * SV), vh = Math.round(H * SV);
  const TX = (() => { const o = new Float32Array(NT * NT), v = (x, y, m, k, s) => { const i = Math.floor(x), j = Math.floor(y), u = smoother(x - i), w = smoother(y - j), h = (a, b) => R1[((a % m) * 157 + (b % k) * 1031 + s) & (NN - 1)]; return lerp(lerp(h(i, j), h(i + 1, j), u), lerp(h(i, j + 1), h(i + 1, j + 1), u), w); };
    for (let y = 0; y < NT; y++) for (let x = 0; x < NT; x++) { const f = n => x / NT * n, e = n => y / NT * n; o[y * NT + x] = v(f(11), e(4), 11, 4, 5) * .4 + v(f(31), e(9), 31, 9, 77) * .32 + v(f(83), e(26), 83, 26, 191) * .28 - .5; } return o; })();      // 横是线上哪一处，竖是高低：竖向拉长，成一束一束的
  const SILL = Float32Array.from({length: 1400}, (_, i) => { const x = i * 2 - 900; return 1425 + 75 * smoother((x + 100) / 560) + .34 * Math.max(0, x - 380) + 18 * Math.sin(x * .011); });      // 根那条线：左边平，过了板子顺着雪沟往右下走
  function veil(u) {
    if (u <= VEIL0) return; if (u >= FULL) { g.fillStyle = `rgb(${WHITE})`; g.fillRect(-9, -9, W + 18, H + 18); return; }
    const k0 = u - VEIL0, near = clamp((k0 - .45) / 1.3) ** 1.8, Z = 1 + 2.1 * near, drop = 620 * near, cx = 400, cy = 1500, curl = smoother((k0 - .4) / 1.05), wh = smoother((u - 5.32) / .4), XL = lerp(170, -900, smoother(k0 / .6)), XR = lerp(440, 1700, clamp(k0 / 1.05) ** 1.5), rise = k0 * 95 + 60 * k0 * k0;
    const HT = Float32Array.from({length: 350}, (_, i) => { const w = i * 8 - 900, a = clamp((k0 - .32 * clamp((w - 420) / 700)) / 1.25), t = TX[(77 << 8) | ((w * .11 + 4096) & 255)] + .5 * TX[(140 << 8) | ((w * .31 + 4096) & 255)]; return Math.max(0, (lerp(0, 400, smoother(k0 / .3)) + 900 * a ** 1.6) * (1 + .55 * t)); });      // 每一处掀到多高
    const ja = Math.max(0, Math.floor(((1400 - Math.max(...HT) * 1.3 - 32 - cy) * Z + cy + drop) * SV)), jb = Math.min(vh, Math.ceil(((1950 - cy) * Z + cy + drop) * SV)); if (jb <= ja) return;      // 只算够得着的那几行
    const x = layer('v'), im = x.createImageData(vw, jb - ja), d = im.data, i1 = 1 / SV;
    for (let j = ja, n = ja * vw, k = 0; j < jb; j++) { const Y = (j * i1 - cy - drop) / Z + cy; for (let i = 0; i < vw; i++, n++, k += 4) {
      const X = (i * i1 - cx) / Z + cx, h0 = 1500 - Y; const hp = h0 > 0 ? h0 : 0, w = X + .3 * hp + 2.6e-4 * hp * hp; if (w < XL - 60 || w > XR + 60) continue;
      const h = SILL[(w + 900) >> 1] - Y, top = HT[(w + 900) >> 3]; if (h < -26 || h > top * 1.3 + 30) continue;
      const gr = R1[(n * 2654435 ^ n >> 5) & (NN - 1)] - .5, tu = (w * .3 + 4096 + gr * 1.5) & 255, vv = (h * .13 - rise + 8192 + gr * 2) | 0, n1 = TX[(vv & 255) << 8 | tu], n2_ = TX[((vv * 2) & 255) << 8 | (((w * .8 + 4096) | 0) & 255)], f = h / (top + 1);
      const e1 = (1.04 - f) * 3.2, e2 = Math.min(w - XL, XR - w) * .012, e3 = (h + 14) * .035, D0 = Math.min(1, e1, e2, e3) + n1 * .7 + n2_ * .5; if (D0 < -.1) continue;
      const al = (D0 - .26 + gr * .8) * 3 * (.86 + .14 * curl) + wh * 3.5 + (f < .8 ? 1.5 * near : 0); if (al <= 0) continue;
      const lip = f - 1.02 + .72 * curl + n1 * .22, root = 1 - h / (190 + 150 * curl) + n1 * .5, under = lip < 0 ? 1 + lip * 3.4 : 0;      // lip > 0 是翻过来的浪头，最亮；浪头底下一道顺着浪的软影
      let th = .5 * (n1 - TX[(vv & 255) << 8 | ((tu + 10) & 255)]) + .22 * n1 + (root > 0 ? .8 * root : 0) + (under > 0 ? 1.0 * under * curl * (.55 + 1.6 * Math.max(-.3, n1)) : 0) - .07; if (lip > 0) th -= .5 * Math.min(1, lip * 6); const q = th <= 0 ? 0 : th >= .8 ? .8 : th;
      const t = Math.max(0, .3 + 3.7 * q + gr * .22) * (1 - wh), o = Math.min(511, t * 116.1 | 0) * 3, thin = (1 - curl) * Math.max(0, 1 - Math.abs(f - .55) * 2.4) * .3, au = (Math.max(0, .85 - Math.abs(D0 - .3) * 1.6) + thin * (1 - q)) * (1 - wh) * (h < 30 ? 0 : h < 110 ? (h - 30) / 80 : 1);      // au：薄处透过来的金
      d[k] = LUT[o] + (WHITE[0] - LUT[o]) * wh; d[k + 1] = LUT[o + 1] + (WHITE[1] - LUT[o + 1]) * wh - 22 * au; d[k + 2] = LUT[o + 2] + (WHITE[2] - LUT[o + 2]) * wh - 78 * au; d[k + 3] = al >= 1 ? 255 : al * 255;
    } }
    x.clearRect(0, 0, vw, vh); x.putImageData(im, 0, ja); g.drawImage(x.canvas, 0, 0, vw, vh, -3, -3, W + 6, H + 6);
  }
  // 远处那一小道被太阳照亮的雪烟：跟在她身后，让眼睛一上来就落在她身上
  function plume(c, u) {
    const fade = 1 - smoother((u - 1.7) / .8); if (fade <= 0) return; const L = road().len, s0 = whereAt(c) * L, st = .16, n0 = Math.floor(s0 / st);
    for (const layer_ of [0, 1]) { g.fillStyle = layer_ ? 'rgb(255,252,242)' : mixc(hex(PAL.gold), [255, 255, 255], .3); for (let i = 1; i < 62; i++) {
      const id = n0 - i, a = (s0 - id * st) / 10; if (id < 0) break; const q = trackAt(PATH, id * st / L), z = clamp(a * 5) * clamp((1 - a) * 1.4); if (z <= 0) continue;
      for (let m = 0; m < 3; m++) { const e = id * 7 + m, up = (.15 + 1.5 * a * (.4 + .6 * rnd(e, 501))) * (.4 + .6 * rnd(e, 505)), sd = (rnd(e, 502) - .5) * (.3 + 1.5 * a), p = P3([q.x + q.dz * sd, height.base(q.x, q.z) + up, q.z - q.dx * sd]), R = (.1 + .26 * a * rnd(e, 503)) * p[3] * (layer_ ? .55 : 1); g.globalAlpha = fade * z * (layer_ ? .8 : .42); g.beginPath(); for (let k = 0; k < 6; k++) { const t = k / 6 * TAU + rnd(e, 504) * 6, rr = R * (.75 + .5 * rnd(e + k, 506)); g[k ? 'lineTo' : 'moveTo'](p[0] + Math.cos(t) * rr, p[1] + Math.sin(t) * rr); } g.fill(); } } }
    g.globalAlpha = 1;
  }
  // 抢在前头飞向镜头的雪块：越近越大越快
  function chunks(u) {
    for (const tone of [0, 1, 2]) { g.fillStyle = [mixc(hex(PAL.gold), [255, 255, 255], .3), mixc(hex(PAL.paper), [255, 255, 255], .7), LOOK.low][tone]; g.beginPath(); for (let i = 0; i < 110; i++) {
      const b = 4.0 + 1.0 * rnd(i, 401), q = (u - b) / (.75 + .4 * rnd(i, 402)); if (q <= 0 || q >= 1 || (rnd(i, 403) < .25 ? 0 : rnd(i, 403) < .85 ? 1 : 2) !== tone) continue; const c = rnd(i, 404), z = 1 / (1 - .86 * q), x = lerp(560, 60, c) + (rnd(i, 405) - .4) * 190 * (z - 1), y = lerp(1340, 1100, c) + (rnd(i, 406) - .62) * 250 * (z - 1) - 260 * q * (1 - q), R = Math.min(1, q * 8) * (1 - smoother((u - 5.25) / .35)) * (1.5 + 3.6 * rnd(i, 407) ** 2) * z, a0 = rnd(i, 408) * TAU + q * 3; if (R < .4 || x < -60 || y < -60 || x > W + 60 || y > H + 60) continue;
      for (let j = 0; j < 7; j++) { const a = a0 + j / 7 * TAU, e = R * (.72 + .5 * rnd(i, 410 + j)); g[j ? 'lineTo' : 'moveTo'](x + Math.cos(a) * e, y + Math.sin(a) * e); } g.closePath(); } g.fill(); }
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
      if (u >= FULL) { veil(u); return; }
      view3(VIEW); const s = P3(v3.mul(SUN, 900)), c = clock(u), r = riderAt(c);
      g.globalCompositeOperation = 'copy'; still('back', () => backdrop(s)); g.globalCompositeOperation = 'source-over';
      trail(r.f - .75 * clamp((26 - r.z) / 6) / road().len);
      const P = u < 4.28 ? grains(c, u < 3.6 && r.z < 11 ? smoother((u - 3.04) / .32) - 1 : 1.1 * smoother((u - 3.62) / 1.2), 1 - smoother((u - 3.98) / .3)) : null, px = P3([r.x, r.y + .8, r.z]), me = u < 5 && px[2] > .9 && px[0] - px[3] * 1.2 < W ? rider(r, u) : null; if (me) me.shade(); plume(c, u);
      still('trees', () => { [...TREES].sort((a, b) => b.z - a.z).forEach(q => snowTree(q.key, q.x, q.z, q.h, {sun: SUN, height, colors: LOOK})); }, [[0, 500, 345, 625], [1030, 700, 50, 340]]);
      if (P) wall(P); if (me) me.draw(); veil(u); chunks(u);
      paperGrain(1 - smoother((u - 5.1) / .6));
    },
    moments: () => [
      ['s5_ride', '三个大弯滑近，板子刮雪', 0, 2.65, {who: 'hero'}],
      ['s5_low', '压低身子，预备', 2.65, 3.04, {who: 'hero'}],
      ['s5_turn', '急转，雪墙掀起来', 3.04, 3.42, {who: 'hero'}],
      ['s5_smile', '慢下来，笑绽开', 3.42, 4.2, {who: 'hero'}],
      ['s5_burst', '雪墙长高，往镜头扑来', VEIL0, FULL],
      ['s5_white', '盖满，一片暖白', FULL],
    ],
  });
})();
