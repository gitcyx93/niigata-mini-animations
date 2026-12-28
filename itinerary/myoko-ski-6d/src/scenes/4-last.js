// 第 5 镜：2/1 下午，最后一趟。贴着雪面在坡下往上看，人从远处一路大弯滑到近前，急转刹住，扬起来的雪粉被身后的太阳照透
// 静帧：u = 4.05 秒
// 节拍：u 0–3.0 秒，从远处三个大弯滑近，重心左右换，S 弯滑到哪画到哪，板后一直带着一点雪粉
//       3.05–3.5  压低身子，往反方向收一下（预备）
//       3.5–4.5   急转，板刃咬住雪，雪粉往弯外侧扬，到腰那么高；人越滑越慢，刹住（关键姿势 4.05）
//       4.3–5.0   站起来，笑绽开；雪粉自己落下去，辫子和绒球晚一拍
//       4.9–5.7   剩下的细粉飘到镜头跟前，虚成柔的亮。还没全白就交给后一段路，她还看得见
// 人和雪用同一个正常的时间：人慢下来只因为板刃刹着，已经飞出去的雪不跟着慢
// 先后：天、太阳 → 山 → 烘焙的坡（林子的长影子压在左边，给雪粉当暗底）→ 轨迹 → 人的影子 → 树 → 她身后的雪 → 人 → 她身前的雪 → 镜头前的粉
(() => {
  const TURN = 3.5, STOP = 4.5;                                                 // 板刃咬住雪、刹住的那两刻
  const VIEW = {eye: [0, .62, 0], at: [0, 2.44, 10], fov: 56};
  const SUN = v3.norm([-.225, .436, .95]);
  const LOOK = (() => { const G = snowLook('gold'); return {...G, sh2: mixc(G.sh2, hex(PAL.sh3), .35), sh3: mixc(G.sh3, hex(PAL.eve), .3), low: mixc(G.sh1, G.sh2.map ? G.sh2 : hex(PAL.sh2), .45)}; })();
  // 坡：脚下平，越往上越陡，所以从下面看得见整面坡。坡顶过去是山
  const mix3 = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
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

  let M = null;                                                                 // 路有多长
  const road = () => M || (M = (() => { let len = 0, a = trackAt(PATH, 0); for (let i = 1; i <= 800; i++) { const b = trackAt(PATH, i / 800); len += Math.hypot(b.x - a.x, b.z - a.z); a = b; } return {len}; })());
  // 滑行速度（米/秒），人和雪用同一个正常的时间。一条顺的曲线从头减到 0：滑近时慢慢收，板刃咬住雪以后减得最快，刹住
  const PACE = [[0, 18.8, -4.6], [1.2, 13.7, -3.9], [2.4, 9.6, -2.9], [TURN, 7.3, -3], [3.95, 4.5, -8.8], [STOP, 0, 0]], F0 = .43136, NU = 1600;
  const speed = u => { if (u <= 0) return PACE[0][1]; if (u >= STOP) return 0; let i = 0; while (u > PACE[i + 1][0]) i++; const [a, A, m] = PACE[i], [b, B, n] = PACE[i + 1], h = b - a, t = (u - a) / h, t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * A + (t3 - 2 * t2 + t) * h * m + (3 * t2 - 2 * t3) * B + (t3 - t2) * h * n; };
  const GONE = (() => { const o = [0]; for (let i = 0; i < NU; i++) o.push(o[i] + speed((i + .5) * STOP / NU) * STOP / NU); return o; })();
  const gone = u => { if (u <= 0) return u * PACE[0][1]; const f = Math.min(1, u / STOP) * NU, i = Math.min(NU - 1, f | 0); return lerp(GONE[i], GONE[i + 1], f - i); };
  const whereAt = u => clamp(F0 + gone(u) / road().len, 0, 1);
  const riderAt = u => { const f = whereAt(u), q = trackAt(PATH, f); return {...q, f, y: height(q.x, q.z, .02), k: clamp(-q.turn * 3.2, -1, 1)}; };       // k：1 往自己左边压到底，-1 往右
  const bite = u => smoother((u - TURN) / .3), skid = u => .42 * smoother((u - TURN) / .5);      // 板刃咬住雪多少；板子横过来多少（弧度）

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

  // ---- 雪：全镜就这一套，从远处那道雪烟到刹住扬起来的，都是它 ----
  // 板刃咬住雪的那一刻推出一团团粉（PUFF），多少、多快都看当时的速度和咬得多深。推出去以后和她无关：粗的按重力抛出去落下，细的被空气拖住，慢慢飘
  // 每一团 = 一小片散开的粉雾 + 几十颗细粒。先把厚薄算出来，再从太阳那边往里一层层减光：朝太阳的边透亮，里面是雪的蓝紫
  const NN = 4096, R1 = Float32Array.from({length: NN}, (_, i) => rnd(i, 51)), hs = i => R1[((i * 1597) ^ (i >> 9)) & (NN - 1)];
  const n2 = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const h = (a, b) => R1[(a * 157 + b * 1031) & (NN - 1)]; return lerp(lerp(h(i, j), h(i + 1, j), u), lerp(h(i, j + 1), h(i + 1, j + 1), u), v); };
  const GA = Float32Array.from({length: NN * 3}, (_, i) => Math.sqrt(-2 * Math.log(Math.max(1e-4, rnd(i, 61)))) * Math.cos(TAU * rnd(i, 67)));      // 正态分布的零头
  let PUFF = null;
  const puffs = () => PUFF || (PUFF = (() => {
    const out = [], STEP = 1 / 240; let acc = 0, id = 0;
    for (let b = -1.6; b < STOP; b += STEP) {
      const r = riderAt(b), v = speed(b); if (r.f <= 0) continue; const B = bite(b), turn = clamp(Math.abs(r.k) * 1.3), sg = b > TURN - .18 || r.k > 0 ? 1 : -1;
      acc += STEP * lerp(90 + 110 * turn, 1150, B) * Math.min(1, v / 7); if (acc < 1) continue;
      const h = Math.atan2(r.dx, r.dz) - .5 * skid(b), ox = Math.cos(h) * sg, oz = -Math.sin(h) * sg, sx = Math.sin(h), sz = Math.cos(h);
      for (; acc >= 1; acc--) {      // lump：雪不是匀着出来的，一股一股，有密有疏
        id++; const q = hs(id * 3), c = hs(id * 5 + 1), w = hs(id * 7 + 2), lump = n2(c * 7 + 3, b * 9 + 40) * .6 + n2(c * 17 + 9, b * 23 + 70) * .4, big = Math.pow(hs(id * 11 + 3), 1.5) * (.55 + .9 * lump), coarse = hs(id * 13 + 5) < .3;      // c：板刃上哪一处；big：这一团推得多狠
        const push = v * lerp(.07 + .05 * turn, .2 + .3 * big, B), up = v * lerp(.07 + .06 * turn, .13 + .5 * big * (.6 + .4 * c), B), al = lerp(-.8, .55, c), go = v * lerp(.12, .34 + .2 * w, B);
        out.push({b: b + STEP * q, id, B, x: r.x + sx * al + ox * .16, y: r.y + .03, z: r.z + sz * al + oz * .16, vx: ox * push + r.dx * go + (w - .5) * .5, vy: up, vz: oz * push + r.dz * go + (q - .5) * .5,
          dr: coarse ? .9 : 1.9 + 1.5 * q, fall: coarse ? 9.8 : lerp(6.5, 1.6, q), size: lerp(.55 + .5 * w, .34 + .8 * w * w, B), w: .25 + 1.9 * smoother((lump - .3) / .4), life: coarse ? 1.3 : lerp(.75, 2.1, q) * lerp(.8, 1, B), coarse});
      }
    }
    return out;
  })());
  const SQ = .5, sw = W * SQ, sh = H * SQ, MQ = .125, mw = W * MQ, mh = H * MQ;      // 细粒用一半大的画布，粉雾本来就糊，用八分之一
  const mkBuf = () => ({D: new Float32Array(sw * sh), M: new Float32Array(mw * mh), any: false, x0: 0, y0: 0, x1: 0, y1: 0}), BUF = [mkBuf(), mkBuf()], lay = {}, CO = [];
  const layer = k => lay[k] || (lay[k] = (() => { const c = document.createElement('canvas'); c.width = W / 2; c.height = H / 2; return c.getContext('2d'); })());
  function dab(A, w, h, px, py, r, a) {
    if (px < -r || py < -r || px > w + r || py > h + r) return; const x0 = Math.max(0, Math.ceil(px - r)), x1 = Math.min(w - 1, Math.floor(px + r)), y0 = Math.max(0, Math.ceil(py - r)), y1 = Math.min(h - 1, Math.floor(py + r)), rr = 1 / (r * r);
    for (let y = y0; y <= y1; y++) { const dy = (y - py) ** 2; for (let x = x0, i = y * w + x0; x <= x1; x++, i++) { const q = 1 - ((x - px) ** 2 + dy) * rr; if (q > 0) A[i] += a * q * q; } }
  }
  // 算出这一刻的雪。她身前、身后各一层，画的时候把她夹在中间
  function powder(u, zm, k = 1) {
    for (const b of BUF) { b.D.fill(0); b.M.fill(0); b.any = false; b.x0 = b.y0 = 1e9; b.x1 = b.y1 = -1e9; }
    const L = puffs(); let lo = 0, hi = L.length; while (lo < hi) { const m = lo + hi >> 1; if (L[m].b < u - 2.2) lo = m + 1; else hi = m; }
    for (let n0 = lo; n0 < L.length; n0++) {
      const p = L[n0], a = u - p.b; if (a < -.01) break; if (a <= .004) continue; if (a >= p.life) continue;
      const e = (1 - Math.exp(-p.dr * a)) / p.dr, sp = 1 - Math.exp(-2.6 * a), soft = p.coarse ? 0 : sp, t = a * 2.1 + p.id;
      const wob = .1 * soft * a, x = p.x + p.vx * e - .1 * soft * a + wob * Math.sin(t), z = p.z + p.vz * e - .16 * soft * a + wob * Math.cos(t * 1.3); let y = p.y + p.vy * e - p.fall * (a - e) / p.dr + wob * .6 * Math.sin(t * .8 + 2);
      const gy = height.base(x, z), sink = clamp((y - gy + .1) / .1); if (sink <= 0) continue; const c = P3([x, y, z]); if (c[2] < .45) continue;
      const fade = k * sink * smoother((p.life - a) / (p.life * .6)) * Math.min(1, a * 40), S = (.022 + (p.coarse ? .13 : .2) * sp) * p.size, B = BUF[z < zm ? 1 : 0], R = S * c[3], near = clamp(c[3] / 260); B.any = true;
      { const m = R * (p.coarse ? 6 : 3.6) + 24; if (c[0] - m < B.x0) B.x0 = c[0] - m; if (c[0] + m > B.x1) B.x1 = c[0] + m; if (c[1] - m < B.y0) B.y0 = c[1] - m; if (c[1] + m > B.y1) B.y1 = c[1] + m; }
      if (!p.coarse) dab(B.M, mw, mh, c[0] * MQ, c[1] * MQ, Math.max(1.3, R * 1.6 * MQ), p.w * (1 - .45 * a / p.life) * fade * lerp(.42, .3, near) * Math.pow(.05 / (.05 + S), .75));
      const n = Math.round(Math.min(1.5, p.w) * (p.coarse ? 10 : 44) * clamp(c[3] / 200, .12, 1) * (p.B > .2 ? 1 : .6));
      for (let i = 0; i < n; i++) {
        const j = (p.id * 97 + i * 31) % NN * 3, h = hs(p.id * 17 + i * 5), l = p.coarse ? 1.5 : 1, X = c[0] + GA[j] * R * l, Y = c[1] + GA[j + 1] * R * l - (p.coarse ? 0 : R * .1), g3 = h * h * h * h, r = Math.max(.75, (.0022 + (p.coarse ? .0085 : .004) * g3) * c[3] * SQ + .35);
        dab(B.D, sw, sh, X * SQ, Y * SQ, r, fade * (p.coarse ? 1.1 : .42 + .45 * h) * Math.min(1, 1.6 / r + .35));
      }
    }
  }
  const SUNLIT = [255, 246, 232], SNOWY = [252, 250, 252], SHADE = mix3(mix3(hex(PAL.sh1), hex(PAL.rose), .3), [255, 255, 255], .12), DEEP = mix3(hex(PAL.sh1), hex(PAL.dusk), .4);
  const EX = Float32Array.from({length: 4096}, (_, i) => Math.exp(-i / 256)), ex = v => EX[v < 15.99 ? v * 256 | 0 : 4095];      // e 的负几次方，查表
  function snowLayer(k) {
    const B = BUF[k]; if (!B.any) return; const {D, M} = B, x = layer('w'), xa = Math.max(0, B.x0 * SQ | 0), xb = Math.min(sw, Math.ceil(B.x1 * SQ)), ya = Math.max(0, B.y0 * SQ | 0), yb = Math.min(sh, Math.ceil(B.y1 * SQ)); if (xb <= xa || yb <= ya) return; const im = x.createImageData(xb - xa, yb - ya), d = im.data, q = MQ / SQ; let up = new Float32Array(sw + 2), now = new Float32Array(sw + 2);
    for (let j = ya; j < yb; j++) {
      const v = Math.min(mh - 1.001, Math.max(0, (j + .5) * q - .5)), v0 = v | 0, fv = v - v0;
      for (let i = xa, n = j * sw + xa, o = (j - ya) * (xb - xa) * 4; i < xb; i++, n++, o += 4) {
        const h = Math.min(mw - 1.001, Math.max(0, (i + .5) * q - .5)), h0 = h | 0, fh = h - h0, m0 = v0 * mw + h0, mist = (M[m0] * (1 - fh) + M[m0 + 1] * fh) * (1 - fv) + (M[m0 + mw] * (1 - fh) + M[m0 + mw + 1] * fh) * fv;
        const gr = R1[(Math.imul(n, 2654435) ^ n >> 5) & (NN - 1)] - .5, den = mist * (1 + .55 * gr) + D[n], sh0 = up[i] * .55 + up[i ? i - 1 : 0] * .45; now[i] = sh0 * .965 + den * .05; if (den < .012) continue;
        const T = ex(sh0 * .75), thin = ex(den * 1.1), a = 1 - ex(den * 2.1), T2 = Math.min(1, T * (.86 + .3 * D[n]) + .14 * thin);
        for (let c = 0; c < 3; c++) { const lit = SNOWY[c] + (SUNLIT[c] - SNOWY[c]) * Math.max(thin, T - .25), dark = SHADE[c] + (DEEP[c] - SHADE[c]) * (1 - T) * .6; d[o + c] = dark + (lit - dark) * T2; }
        d[o + 3] = 255 * a;
      }
      const s = up; up = now; now = s;
    }
    x.clearRect(xa - 2, ya - 2, xb - xa + 4, yb - ya + 4); x.putImageData(im, xa, ya); const w = xb - xa, h = yb - ya, z = 1 / SQ; g.drawImage(x.canvas, xa, ya, w, h, xa * z, ya * z, w * z, h * z);
  }

  // ---- 人：逆光，朝太阳的边上一圈金 ----
  const full = k => CO[k] || (CO[k] = (() => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c.getContext('2d'); })());
  // 重心：看前后一小段路弯得多急，人比路早一点动
  const lean = f => { let a = 0; const L = road().len; for (let i = -2; i <= 4; i++) a += trackAt(PATH, clamp(f + i * .55 / L)).turn; return clamp(-a / 7 * 5.5, -1, 1); };
  const bump = (u, a, b, c, d) => smoother((u - a) / (b - a)) * (1 - smoother((u - c) / (d - c)));
  const LOW = pose('tuck', {hip: [.13, .385, -.27], hipR: [8, 28, 5], chest: [-12, 14, -8], head: [4, -34, 4], hand: {L: [-.44, .6, .36], R: [.5, .56, .26]}, elbow: {L: [-1, .1, -.5], R: [1, .1, -.5]}, foot: {L: [-.2, .13, .1], R: [.2, .12, -.04]}, footR: {L: [0, 0, 8], R: [0, 0, 8]}, knee: {L: [-.18, .15, 1], R: [.14, .15, 1]}, pole: {L: [-.3, .02, -1], R: [.34, .08, -1]}, mood: 'focus'});      // 预备：蹲到底，身子先往另一边收
  const cut = u => smoother((u - TURN) / .32) * (1 - .1 * smoother((u - 3.95) / .4)), rise = u => { const q = Math.max(0, u - STOP + .2); return 1 - Math.exp(-5.2 * q) * (Math.cos(5 * q) + 1.04 * Math.sin(5 * q)); };      // 急转压下去多少；刹住以后站起来多少
  const UP = pose('stand', {hip: [-.05, .84, -.06], hipR: [6, 10, -3], chest: [10, 6, 4], head: [6, -6, 6], hand: {L: [-.5, .92, .3], R: [.46, .98, .3]}, foot: {L: [-.16, .13, .06], R: [.13, .13, -.03]}, footR: {L: [-2, 0, -8], R: [-4, 0, -8]}, pole: {L: [-.3, -1, -.3], R: [.26, -1, -.3]}, mood: 'joy'});
  // 软的东西：把身体的甩动喂给一根有弹性的弦，晚一拍、过头、再回来。只看 u 之前的一秒，不记上一帧
  const sway = u => { const c = cut(u); return -lerp(lean(whereAt(u)) * .55, 1.25 * bump(u, TURN, 3.82, 4.05, 4.6), clamp(c * 2)); };
  const lag = (fn, u, w, z) => { const n = 24, dt = .9 / n, wd = w * Math.sqrt(1 - z * z); let a = 0, b = 0; for (let i = 0; i < n; i++) { const q = (i + .5) * dt, h = Math.exp(-z * w * q) * Math.sin(wd * q); a += h * fn(Math.max(0, u - q)); b += h; } return a / b; };
  const MOOD = {go: {...MOODS.focus, eye: .85, brow: .1, wide: .75, curve: .09, blush: .5}, grin: {...MOODS.smile, blush: .8}, joy: {...MOODS.joy, eye: .95, brow: .5, open: .7, blush: 1}};
  function rider(r, u) {
    const e = .4, nx = height.base(r.x - e, r.z) - height.base(r.x + e, r.z), nz = height.base(r.x, r.z - e) - height.base(r.x, r.z + e), C = cut(u), k = lean(r.f), up = rise(u), sk = skid(u), A = bump(u, TURN - .46, TURN - .16, TURN + .04, TURN + .22);
    const hd = Math.atan2(r.dx, r.dz) - sk, bk = [-Math.sin(hd), 0, -Math.cos(hd)], out = lag(sway, u, 11, .32), pm = lag(sway, u, 15, .3) * .8;      // 辫子：被风往身后带，再往弯的外侧甩
    let ps = k >= 0 ? mixPose('tuck', HARD, .2 + .8 * k) : mixPose('tuck', SOFT, .2 - .8 * k); ps = mixPose(mixPose(ps, LOW, A), HARD, C * .86);
    ps = mixPose(ps, UP, up); { const t = sk * 57.3; ps = pose(ps, {chest: [ps.chest[0] + .5 * t, ps.chest[1], ps.chest[2]], head: [ps.head[0] + .35 * t, ps.head[1], ps.head[2]]}); }      // 板子横过去了，上身和脸还朝着原来滑的方向
    const mood = mixPose(mixPose(MOOD.go, MOOD.grin, smoother((u - 3.77) / .4)), MOOD.joy, smoother((u - 4.25) / .45)), wind = .75 * Math.min(1, speed(u) / 8);
    { const t = Math.max(0, u - STOP - .15), a = smoother(t / .8), b = Math.sin(t * 1.9) * a; ps = pose(ps, {hip: [ps.hip[0] + .035 * b, ps.hip[1] - .014 * a * Math.sin(t * 3.4), ps.hip[2]], chest: [ps.chest[0] - 4 * b, ps.chest[1] + 1.5 * Math.sin(t * 3.4) * a, ps.chest[2] - 2.5 * b], head: [ps.head[0] + 5 * b, ps.head[1], ps.head[2] + 5 * smoother((u - 4.7) / .5)]}); }      // 停住以后不冻住：喘口气，重心慢慢换，头歪一点
    const o = {pose: ps, at: [r.x, r.y, r.z], up: [nx, 2 * e, nz], face: hd, sun: SUN, look: [lerp(-.6 * k, .5, C), -.1], swing: [bk[0] * wind + Math.cos(hd) * out, .3 * Math.min(1, Math.abs(out) + wind * .5), bk[2] * wind - Math.sin(hd) * out], pom: [pm * 34, Math.abs(pm) * 9], skinUp: .72, braidFront: 1, mood, height: height.base, tone: {lit: PAL.gold, k: .16, shade: PAL.rose, s: .1}, lod: 0};
    return {shade(a = 1) {        // 先画在四分之一大的画布上再放大：边是软的，一块块多边形之间也不露缝
      const c = layer('p'), q = personShadow({...o, lod: 2}).path; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 280, 490); c.setTransform(.25, 0, 0, .25, 0, 0); c.fillStyle = LOOK.sh2; c.fill(q); g.globalAlpha = .85 * a; const p = P3([r.x, r.y, r.z]), R = p[3] * 4 + 20, x0 = Math.max(0, (p[0] - p[3] * 1.4) / 4 | 0), y0 = Math.max(0, (p[1] - p[3] * .5) / 4 | 0), w = Math.min(W / 4, (p[0] + R) / 4 | 0) - x0, h = Math.min(H / 4, (p[1] + R) / 4 | 0) - y0; if (w > 0 && h > 0) g.drawImage(c.canvas, x0, y0, w, h, x0 * 4, y0 * 4, w * 4, h * 4); g.globalAlpha = 1;
    }, draw() {
      const g0 = g, a = full(0), b = layer('rim'); p = P3([r.x, r.y + .8, r.z]), J = solvePerson(o); let X0 = 1e4, Y0 = 1e4, X1 = -1e4, Y1 = -1e4;      // 只处理人占到的那一块：头、手、杖尖、板头板尾都算进去
      const at = (q, m) => { const c = P3(q); if (c[2] < .3) { X0 = Y0 = -1e4; X1 = Y1 = 1e4; return; } const e = m * c[3] + 14; X0 = Math.min(X0, c[0] - e); X1 = Math.max(X1, c[0] + e); Y0 = Math.min(Y0, c[1] - e); Y1 = Math.max(Y1, c[1] + e); };
      at(J.head, .62); at(J.hip, .3); for (const q of [J.side.L, J.side.R]) { at(q.sho, .2); at(q.elb, .2); at(q.wri, .2); at(q.ank, .2); for (const d of [-1.05, 1.15]) at(v3.add(q.ank, v3.mul(q.foot.f, d)), .15); if (q.grip) at(q.grip, .2); if (q.pole) for (const d of [-.2, 1.2]) at(v3.add(q.grip, v3.mul(q.pole, d)), .12); }
      const X = Math.max(0, X0 | 0) & ~1, Y = Math.max(0, Y0 | 0) & ~1, w = Math.min(W, X1 | 0) - X & ~1, h = Math.min(H, Y1 | 0) - Y & ~1; if (w < 1 || h < 1) return; a.clearRect(X, Y, w, h); g = a; try { drawPerson(o); } finally { g = g0; }
      const t = clamp(p[3] / 75, .9, 6.5); a.globalCompositeOperation = 'source-atop'; a.globalAlpha = .1; a.fillStyle = PAL.eve; a.fillRect(X, Y, w, h); a.globalAlpha = 1; a.globalCompositeOperation = 'source-over';
      const bx = w >> 1, by = h >> 1; b.globalCompositeOperation = 'copy'; b.drawImage(a.canvas, X, Y, w, h, 0, 0, bx, by); b.globalCompositeOperation = 'destination-out'; b.drawImage(a.canvas, X, Y, w, h, t * .62, t * .55, bx, by); b.globalCompositeOperation = 'source-atop'; b.fillStyle = mixc(hex(PAL.gold), [255, 255, 255], .35); b.fillRect(0, 0, bx, by);
      g.drawImage(a.canvas, X, Y, w, h, X, Y, w, h); g.drawImage(b.canvas, 0, 0, bx, by, X, Y, w, h);
    }};
  }

  // 收尾：扬起来的细粉慢慢飘到镜头跟前，离得太近，虚成一片片柔的亮，太阳那边先亮，最后整个镜头里都是光。FULL 在后一段路里，那时洞口已经框进来了
  const WHITE = [255, 250, 240], HAZE = 4.55, FULL = 5.9;
  function haze(u) {
    if (u <= HAZE) return; const A = haze.A || (haze.A = new Float32Array(mw * mh)), x = layer('h'), im = x.createImageData(mw, mh), d = im.data, all = clamp((u - 4.95) / (FULL - 4.95)) ** 2, sun = P3(v3.mul(SUN, 900)); A.fill(0);
    for (let i = 0; i < 90; i++) {
      const b = HAZE + .95 * rnd(i, 401), q = (u - b) / (.75 + .4 * rnd(i, 402)); if (q <= 0) continue; const Z = 1 / (1 - .8 * Math.min(1, q)), X = lerp(-60, 420, rnd(i, 403)) + (rnd(i, 404) - .3) * 420 * (Z - 1), Y = lerp(1480, 1120, rnd(i, 405)) + (rnd(i, 406) - .66) * 480 * (Z - 1);
      dab(A, mw, mh, X * MQ, Y * MQ, (60 + 90 * rnd(i, 407)) * Z * MQ, .3 * smoother(q / .35) * (.35 + .65 * rnd(i, 408)));
    }
    for (let j = 0, n = 0; j < mh; j++) for (let i = 0; i < mw; i++, n++) {
      const l = Math.hypot(i / MQ - sun[0], j / MQ - sun[1]) / 1500, D = A[n] + 5 * all ** 3 + 2.4 * all * Math.exp(-l * l * 4), a = Math.min(1, (1 - Math.exp(-D)) * 1.005), w = Math.min(1, D * .7), o = n * 4; d[o] = 250 + 5 * w; d[o + 1] = 243 + 7 * w; d[o + 2] = 238 + 2 * w; d[o + 3] = 255 * a;
    }
    x.putImageData(im, 0, 0); g.drawImage(x.canvas, 0, 0, mw, mh, 0, 0, W, H);
  }
  // 虚掉的几片粉，从镜头跟前飘过去。k：还剩多少。后一段路（links/4-white.js）接着画，时间不断
  function motes(u, k = 1) {
    for (let i = 0; i < 150; i++) {
      const b = 4.35 + 1.5 * rnd(i, 421), q = (u - b) / (.9 + .5 * rnd(i, 422)); if (q <= 0 || q >= 1) continue; const Z = 1 / (1 - .84 * q), X = lerp(0, 520, rnd(i, 423)) + (rnd(i, 424) - .4) * 300 * (Z - 1), Y = lerp(1300, 1040, rnd(i, 425)) + (rnd(i, 426) - .62) * 330 * (Z - 1), R = (2.4 + 6 * rnd(i, 427) ** 3) * Z;
      glowAt([255, 252, 244], .75 * k * smoother(q * 5) * smoother((1 - q) * 3), X, Y, R, R, 1.2);
    }
  }
  // 不动的东西只画一次，存成一张
  const still = (k, fn, parts = [[0, 0, W, H]]) => { if (!CO[k]) { const g0 = g; g = full(k); try { fn(); } finally { g = g0; } } for (const q of parts) g.drawImage(CO[k].canvas, ...q, ...q); };
  function backdrop(s) { air(s); g.drawImage(ground(), 0, 0, W, H); }
  const ground = () => bakeSnow('s5snow', {view: VIEW, height, sun: SUN, colors: LOOK, sheen: [PAL.gold, .5], casters: TREES.map(q => ({tree: q.key, x: q.x, z: q.z, h: q.h * (q.x < 0 ? 1.5 : 1), slim: q.x < 0 ? 2.3 : 1})).concat({x: -5.4, z: 21, w: 3, h: 7.6})});
  function air(s) {
    g.drawImage(verticalSprite('s5sky', [[0, mixc(hex(PAL.skyHi), hex(PAL.dusk), .45)], [.45, mixc(hex(PAL.sky), hex(PAL.rose), .45)], [1, mixc(hex(PAL.gold), hex(PAL.paper), .35)]].map(([a, c]) => [a, [...c.match(/\d+/g).map(Number), 255]])), 0, 0, W, 900);
    glowAt(hex(PAL.gold), .95, s[0], s[1], 760, 760, 2.2); glowAt([255, 250, 232], 1, s[0], s[1], 210, 210, 1.5);
    g.drawImage(bakeMountain('s5m', {sun: [-.45, .16, .95], colors: LOOK, w: 1560, h: 500, contrast: 1.9}), -290, 314);
    glowAt([255, 244, 214], .85, s[0], s[1], 330, 330, 2); glowAt([255, 253, 244], 1, s[0], s[1], 105, 105, .9);
  }

  shot(4, {
    // 给前一段路（links/3-down.js）用的零件：同一片坡、同一条弯、同一个她
    kit: {VIEW, PATH, TREES, SUN, LOOK, prof, height, ground, at: riderAt, air: () => { view3(VIEW); air(P3(v3.mul(SUN, 900))); }, rider: q => rider(q, 0), plume: k => { powder(0, 0, k); snowLayer(0); }, motes},
    cam: () => [VIEW.eye[0] * 100, VIEW.eye[1] * 100, VIEW.eye[2] * 100],
    draw(u, d, t) {
      if (u >= FULL) { g.fillStyle = `rgb(${WHITE})`; g.fillRect(-9, -9, W + 18, H + 18); return; }
      view3(VIEW); const s = P3(v3.mul(SUN, 900)), r = riderAt(u), me = rider(r, u);
      g.globalCompositeOperation = 'copy'; still('back', () => backdrop(s)); g.globalCompositeOperation = 'source-over';
      trail(r.f - .75 * clamp((26 - r.z) / 6) / road().len); me.shade();
      still('trees', () => { [...TREES].sort((a, b) => b.z - a.z).forEach(q => snowTree(q.key, q.x, q.z, q.h, {sun: SUN, height, colors: LOOK})); }, [[0, 500, 345, 760], [1030, 700, 50, 460]]);
      powder(u, r.z); snowLayer(0); me.draw(); snowLayer(1); haze(u); motes(u);
      paperGrain(1 - smoother((u - 5.1) / .5));
    },
    moments: () => [
      ['s5_ride', '三个大弯滑近，板子刮雪', 0, 3.04, {who: 'hero'}],
      ['s5_low', '压低身子，预备', 3.04, TURN, {who: 'hero'}],
      ['s5_turn', '急转，板刃咬住雪，雪粉扬起来', TURN, 3.95, {who: 'hero'}],
      ['s5_stop', '刹住，雪粉落下', STOP, 5.2, {who: 'hero'}],
      ['s5_smile', '站起来，笑绽开', 4.3, 4.95, {who: 'hero'}],
      ['s5_burst', '细粉飘近镜头，慢慢变亮', 4.95, FULL],
      ['s5_white', '亮到底，这时洞口已经框进来了', FULL],
    ],
  });
})();
