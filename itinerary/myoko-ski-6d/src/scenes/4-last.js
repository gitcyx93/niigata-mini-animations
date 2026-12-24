// 第 5 镜：2/1 下午，最后一趟。贴着雪面在坡下往上看，人从远处一路大弯滑到近前，急转，雪墙被身后的太阳照透
// 静帧：u = 3.6 秒
// 先后：天、太阳 → 山 → 烘焙的坡（林子的长影子压在左边，给雪墙当暗底）→ 轨迹 → 人和雪墙的影子 → 树 → 雪墙远的一半 → 人 → 雪墙近的一半
(() => {
  const HIT = 3.6, SPEED = 8.4;                                                 // 急转到最狠的那一刻；滑行速度（米/秒）
  const VIEW = {eye: [0, .62, 0], at: [0, 2.0, 10], fov: 56};
  const SUN = v3.norm([-.225, .436, .95]);
  const LOOK = (() => { const G = snowLook('gold'); return {...G, sh2: mixc(G.sh2, hex(PAL.sh3), .35), sh3: mixc(G.sh3, hex(PAL.eve), .3)}; })();
  // 坡：脚下平，越往上越陡，所以从下面看得见整面坡。坡顶过去是山
  const roll = slopeSnow(0, 5, {roll: .55, wind: 1});
  const prof = z => .045 * z + (z > 0 ? .0029 * z * z : 0) - (z > 84 ? .03 * (z - 84) ** 2 : 0);
  const height = (x, z, d) => prof(z) + roll(x, z, d); height.base = (x, z) => prof(z) + roll.base(x, z);
  // 全坡唯一的一条弯。最后一个弯的弯心在画面右边：人往右倾，雪往左甩
  const PATH = [[9, 90], [1, 79], [-3, 69], [3, 57], [8, 47], [2.5, 37], [-2, 29.5], [1, 22.5], [3, 16.5], [.75, 11.2], [-.28, 7.4], [.02, 4.2], [1.4, 2.5], [4.2, 1.2], [8, .6]];
  const TREES = [['s5a', -5.2, 20, 5.2], ['s5b', -3.7, 24, 5.6], ['s5c', -7.2, 25, 7], ['s5d', -5.6, 30, 7.2], ['s5e', -9.5, 33, 8.5], ['s5f', -7.4, 39, 8], ['s5g', -11.5, 46, 9], ['s5h', 10.6, 33, 6.5], ['s5i', 13.4, 41, 8], ['s5j', 17, 52, 8.5]].map(([key, x, z, h]) => ({key, x, z, h}));

  let M = null;                                                                 // 路有多长、哪一处是急转
  const road = () => M || (M = (() => { let len = 0, a = trackAt(PATH, 0), hit = 0; for (let i = 1; i <= 800; i++) { const b = trackAt(PATH, i / 800); len += Math.hypot(b.x - a.x, b.z - a.z); if (!hit && b.z < 4.55) hit = i / 800; a = b; } return {len, hit}; })());
  const whereAt = u => { const r = road(); return clamp(r.hit + (u - HIT) * SPEED / r.len, 0, 1); };
  const riderAt = u => { const f = whereAt(u), q = trackAt(PATH, f); return {...q, f, y: height(q.x, q.z, .02), k: clamp(-q.turn * 3.2, -1, 1)}; };       // k：1 往自己左边压到底，-1 往右

  // 压得比 carveL 更低，外腿撑直，里侧的手快碰到雪
  const HARD = pose('carveL', {hip: [-.6, .5, -.1], hipR: [-10, 22, -26], chest: [8, 14, 24], head: [-10, -24, 14], foot: {L: [-.22, .17, .12], R: [.13, .13, -.05]}, footR: {L: [-2, 0, -40], R: [-6, 0, -50]}, hand: {L: [-1.06, .5, .34], R: [-.02, 1.02, .5]}, pole: {L: [-.5, -.35, -1], R: [.12, .02, -1]}, mood: {...mixPose('smile', 'focus', .22), open: .6, wide: 1.45, curve: 1}});
  const SOFT = pose('carveR', {mood: 'focus'});

  // ---- 雪墙 ----
  const NN = 4096, R1 = Float32Array.from({length: NN}, (_, i) => rnd(i, 51)), hs = i => R1[((i * 1597) ^ (i >> 9)) & (NN - 1)];
  const n2 = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const h = (a, b) => R1[(a * 157 + b * 1031) & (NN - 1)]; return lerp(lerp(h(i, j), h(i + 1, j), u), lerp(h(i, j + 1), h(i + 1, j + 1), u), v); };
  const DT = 1 / 90, PER = 270, LIFE = .95;
  // 一粒雪：第 slot 份、第 m 粒。板子什么时候把它推出去、往哪推，都由编号定，画哪一帧都一样
  function grains(u) {
    const out = []; const last = Math.floor(u / DT);
    for (let s = Math.max(0, last - Math.floor(LIFE / DT)); s <= last; s++) {
      const b0 = s * DT, r = riderAt(b0), last1 = r.z < 14, hard = last1 ? smoother((11.6 - r.z) / 2.6) : clamp((Math.abs(r.k) - .25) / .6); if (hard <= 0) continue;
      const sg = last1 || r.k > 0 ? 1 : -1, ox = r.dz * sg, oz = -r.dx * sg, cnt = Math.round(PER * hard * clamp((16 - r.z) / 8, .12, 1));
      for (let m = 0; m < cnt; m++) {
        const id = s * 401 + m, b = b0 + hs(id) * DT, a = u - b; if (a <= .004) continue;
        const h7 = hs(id + 67), lane = b * 13, len = .5 + .8 * n2(lane, h7 * 8 + 3) ** 1.4, q = 1 - Math.pow(hs(id + 7), 1.5), fil = n2(b * 24, h7 * 15 + 20), wisp = n2(b * 17 + q * 2.4, q * 6 + 40);
        if (hs(id + 13) > lerp(.55, -.08, clamp(q * 1.6)) + 2.5 * fil ** 3 * (.2 + 1.3 * wisp)) continue;               // 一缕一缕的，缕和缕之间漏得过光
        const sp = hard * (1.2 + 8 * q * len) * (.92 + .16 * n2(b * 40, hs(id + 67) * 9 + 9) + .06 * hs(id + 17)), al = (hs(id + 23) - .5) * 1.25, dr = .8 + 1.1 * hs(id + 29), e = (1 - Math.exp(-dr * a)) / dr;
        const el = .3 + .98 * hs(id + 67) ** .8 + .3 * (n2(b * 22 + hs(id + 67) * 3, 80) - .5), up = Math.sin(el), out1 = Math.cos(el), fw = .3 + .25 * (n2(lane * .7, 60) - .5), vx = ox * out1 + r.dx * fw, vz = oz * out1 + r.dz * fw;
        const x = r.x + r.dx * al + ox * .16 + vx * sp * e + (hs(id + 31) - .5) * .1 * a, z = r.z + r.dz * al + oz * .16 + vz * sp * e + (hs(id + 37) - .5) * .5 * a, y = r.y + .06 + up * sp * e - 9.8 * (a - e) / dr;
        const k = Math.exp(-dr * a); out.push(x, y, z, id, a, q, vx * sp * k, up * sp * k - 9.8 * (1 - k) / dr, vz * sp * k);
      }
    }
    return out;
  }
  const S = .42, bw = Math.round(W * S), bh = Math.round(H * S), D = new Float32Array(bw * bh), CW = (bw >> 3) + 3, CH = (bh >> 3) + 3, CA = new Float32Array(CW * CH), CB = new Float32Array(CW * CH), CO = [], lay = {};
  const layer = k => lay[k] || (lay[k] = (() => { const c = document.createElement('canvas'); c.width = bw; c.height = bh; return c.getContext('2d'); })());
  function splat(px, py, r, w, B) {
    if (px < -r || py < -r || px > bw + r || py > bh + r) return; const x0 = Math.max(0, Math.ceil(px - r)), x1 = Math.min(bw - 1, Math.floor(px + r)), y0 = Math.max(0, Math.ceil(py - r)), y1 = Math.min(bh - 1, Math.floor(py + r)), rr = 1 / (r * r);
    for (let y = y0; y <= y1; y++) for (let x = x0, i = y * bw + x0; x <= x1; x++, i++) { const q = 1 - ((x - px) ** 2 + (y - py) ** 2) * rr; if (q > 0) D[i] += w * q; }
    if (x0 < B[0]) B[0] = x0; if (y0 < B[1]) B[1] = y0; if (x1 > B[2]) B[2] = x1; if (y1 > B[3]) B[3] = y1;
  }
  // 按厚薄上色：最薄的是透过来的金，往里是亮的纸白，最厚的地方光透不出来，是玫瑰灰
  const RAMP = [[0, PAL.gold], [.16, mixc(hex(PAL.gold), [255, 255, 255], .25)], [.4, mixc(hex(PAL.gold), [255, 255, 255], .72)], [.9, mixc(hex(PAL.paper), [255, 255, 255], .7)], [1.7, mixc(hex(PAL.paper), hex(PAL.gold), .3)], [2.8, mixc(hex(PAL.rose), hex(PAL.paper), .5)], [4.4, mixc(hex(PAL.dusk), hex(PAL.rose), .7)]].map(([t, c]) => [t, c[0] === '#' ? hex(c) : c.match(/\d+/g).map(Number)]);
  const LUT = (() => { const o = new Uint8Array(3 * 512); for (let i = 0; i < 512; i++) { const t = i / 511 * 4.4; let k = 0; while (k < RAMP.length - 2 && t > RAMP[k + 1][0]) k++; const [a, A] = RAMP[k], [b, B] = RAMP[k + 1], f = clamp((t - a) / (b - a)); for (let c = 0; c < 3; c++) o[i * 3 + c] = A[c] + (B[c] - A[c]) * f; } return o; })();
  function wall(P, near, zc) {
    D.fill(0); CA.fill(0); const B = [bw, bh, 0, 0], big = [];
    for (let i = 0; i < P.length; i += 9) {
      const p = P3([P[i], P[i + 1], P[i + 2]]); if (p[2] < .7 || (p[2] < zc) !== near) continue; const id = P[i + 3], h = hs(id + 43), a = P[i + 4];
      if (h > .955) { big.push([p, id, a]); continue; }
      const r = Math.min(9, Math.max(.8, (.004 + .017 * h * h * h + .006 * a + .008 * (1 - P[i + 5])) * p[3] * S)); const fade = clamp((LIFE - a) * 4), X = p[0] * S, Y = p[1] * S, m = (X >> 3) + 1, n = (Y >> 3) + 1; const wt = Math.min(.68, 1.02 / r) * fade; splat(X, Y, r, wt, B); if (r < 5) for (let e = 1; e < 3; e++) { const o = P3([P[i] - P[i + 6] * .011 * e, P[i + 1] - P[i + 7] * .011 * e, P[i + 2] - P[i + 8] * .011 * e]); splat(o[0] * S, o[1] * S, r * (1 - .14 * e), wt * .8, B); } if (m > 0 && n > 0 && m < CW && n < CH) CA[n * CW + m] += fade * (p[3] / 420) ** 1.5;
    }
    if (B[2] > B[0]) {
      // 颗粒之间连着一层薄雾：把粒数按 8 点一格数出来，抹匀
      for (let q = 0; q < 2; q++) { for (let j = 1; j < CH - 1; j++) for (let i = 1; i < CW - 1; i++) { const n = j * CW + i; CB[n] = (CA[n] * 2 + CA[n - 1] + CA[n + 1] + CA[n - CW] + CA[n + CW]) / 6; } CA.set(CB); }
      B[0] = Math.max(0, B[0] - 10); B[1] = Math.max(0, B[1] - 10); B[2] = Math.min(bw - 1, B[2] + 10); B[3] = Math.min(bh - 1, B[3] + 10);
      const x0 = B[0], y0 = B[1], w = B[2] - x0 + 1, h = B[3] - y0 + 1, x = layer('w' + near), im = x.createImageData(w, h), d = im.data, sx = -4, sy = -8;
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        const n = (j + y0) * bw + i + x0, U = (i + x0) / 8 + .5, V = (j + y0) / 8 + .5, m = (V | 0) * CW + (U | 0), fu = U % 1, fv = V % 1, mist = ((CA[m] * (1 - fu) + CA[m + 1] * fu) * (1 - fv) + (CA[m + CW] * (1 - fu) + CA[m + CW + 1] * fu) * fv) * .07, v = D[n] + mist; if (v < .03) continue; let s = 0, c = 0; for (let q = 1; q < 5; q++) { const X = i + x0 + sx * q, Y = j + y0 + sy * q; if (X >= 0 && Y >= 0) { s += D[Y * bw + X]; c++; } }
        const gr = R1[(n * 2654435 ^ n >> 5) & (NN - 1)] - .5, t = v * .2 + mist * .26 + (c ? s / c : 0) * .13 + gr * .3 * Math.min(1, v) - .1, o = Math.min(511, Math.max(0, t / 4.4 * 511 | 0)) * 3, k = (j * w + i) * 4;
        d[k] = LUT[o]; d[k + 1] = LUT[o + 1]; d[k + 2] = LUT[o + 2]; d[k + 3] = 255 * clamp((1 - Math.exp(-v * 1.7)) * 1.25 - .14 + gr * .5 * Math.min(1, v));
      }
      x.clearRect(0, 0, bw, bh); x.putImageData(im, 0, 0); g.drawImage(x.canvas, 0, 0, w, h, x0 / S, y0 / S, w / S, h / S);
    }
    // 甩出去的颗粒：大小分明，不圆
    for (const [tone, c] of [[0, mixc(hex(PAL.gold), [255, 255, 255], .12)], [1, mixc(hex(PAL.paper), [255, 255, 255], .7)]]) {
      g.fillStyle = c; g.beginPath(); for (const [p, id] of big) { if ((hs(id + 47) < .4 ? 0 : 1) !== tone) continue; const r = Math.min(15, (.0035 + .021 * Math.pow(hs(id + 53), 5)) * p[3]); if (r < .7) continue; const a0 = hs(id + 59) * TAU; for (let q = 0; q < 5; q++) { const a = a0 + q / 5 * TAU, e = r * (.7 + .55 * hs(id + 61 + q)); g[q ? 'lineTo' : 'moveTo'](p[0] + Math.cos(a) * e, p[1] + Math.sin(a) * e); } g.closePath(); } g.fill();
    }
  }
  // 雪墙的影子：每粒顺着光落到雪面上
  const S4 = .25;                                                               // 影子本来就软，四分之一大就够
  function wallShade(P) {
    D.fill(0); const B = [bw, bh, 0, 0]; for (let i = 0; i < P.length; i += 45) { let t = 0; for (let k = 0; k < 4; k++) t = Math.max(0, t + (P[i + 1] - SUN[1] * t - height.base(P[i] - SUN[0] * t, P[i + 2] - SUN[2] * t)) / SUN[1] * .8); const x = P[i] - SUN[0] * t, z = P[i + 2] - SUN[2] * t, p = P3([x, height.base(x, z), z]); if (p[2] < .8) continue; splat(p[0] * S4, p[1] * S4, Math.min(12, .08 * p[3] * S4 + 1.5), .09, B); }
    if (B[2] <= B[0]) return; const x0 = B[0], y0 = B[1], w = B[2] - x0 + 1, h = B[3] - y0 + 1, x = layer('s'), im = x.createImageData(w, h), d = im.data, C = LOOK.sh2.match(/\d+/g).map(Number);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const n = (j + y0) * bw + i + x0, v = D[n]; if (v < .02) continue; const k = (j * w + i) * 4; d[k] = C[0]; d[k + 1] = C[1]; d[k + 2] = C[2]; d[k + 3] = 200 * clamp(v * .75); }
    x.clearRect(0, 0, bw, bh); x.putImageData(im, 0, 0); g.drawImage(x.canvas, 0, 0, w, h, x0 / S4, y0 / S4, w / S4, h / S4);
  }

  // ---- 人：逆光，朝太阳的边上一圈金 ----
  const full = k => CO[k] || (CO[k] = (() => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c.getContext('2d'); })());
  function rider(r) {
    const e = .4, nx = height.base(r.x - e, r.z) - height.base(r.x + e, r.z), nz = height.base(r.x, r.z - e) - height.base(r.x, r.z + e), k = r.k;
    const o = {pose: k >= 0 ? mixPose('tuck', HARD, .25 + .75 * k) : mixPose('tuck', SOFT, .25 - .75 * k), at: [r.x, r.y, r.z], up: [nx, 2 * e, nz], face: Math.atan2(r.dx, r.dz), sun: SUN, look: [.1, -.1], height: height.base, tone: {lit: PAL.gold, k: .35, shade: PAL.rose, s: .12}};
    return {shade() {        // 先画在四分之一大的画布上再放大：边是软的，一块块多边形之间也不露缝
      const c = layer('p'), q = personShadow({...o, lod: 2}).path; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 280, 490); c.setTransform(.25, 0, 0, .25, 0, 0); c.fillStyle = LOOK.sh2; c.fill(q); g.globalAlpha = .85; const p = P3([r.x, r.y, r.z]), R = p[3] * 4 + 20, x0 = Math.max(0, (p[0] - p[3] * 1.4) / 4 | 0), y0 = Math.max(0, (p[1] - p[3] * .5) / 4 | 0), w = Math.min(W / 4, (p[0] + R) / 4 | 0) - x0, h = Math.min(H / 4, (p[1] + R) / 4 | 0) - y0; if (w > 0 && h > 0) g.drawImage(c.canvas, x0, y0, w, h, x0 * 4, y0 * 4, w * 4, h * 4); g.globalAlpha = 1;
    }, draw() {
      const g0 = g, a = full(0), b = layer('rim'); p = P3([r.x, r.y + .8, r.z]), R = p[3] * 1.35 + 20, R2 = p[3] * 1.25 + 20, X = Math.max(0, p[0] - R | 0), Y = Math.max(0, p[1] - R2 | 0), w = Math.min(W, p[0] + R | 0) - X, h = Math.min(H, p[1] + R2 | 0) - Y; if (w < 1 || h < 1) return; a.clearRect(X, Y, w, h); g = a; try { drawPerson(o); } finally { g = g0; }
      const t = clamp(p[3] / 110, .8, 4.6);
      const bx = w >> 1, by = h >> 1; b.globalCompositeOperation = 'copy'; b.drawImage(a.canvas, X, Y, w, h, 0, 0, bx, by); b.globalCompositeOperation = 'destination-out'; b.drawImage(a.canvas, X, Y, w, h, t * .33, t * .7, bx, by); b.globalCompositeOperation = 'source-atop'; b.fillStyle = mixc(hex(PAL.gold), [255, 255, 255], .35); b.fillRect(0, 0, bx, by);
      g.drawImage(a.canvas, X, Y, w, h, X, Y, w, h); g.drawImage(b.canvas, 0, 0, bx, by, X, Y, w, h);
    }};
  }

  // 不动的东西只画一次，存成一张
  const still = (k, fn, parts = [[0, 0, W, H]]) => { if (!CO[k]) { const g0 = g; g = full(k); try { fn(); } finally { g = g0; } } for (const q of parts) g.drawImage(CO[k].canvas, ...q, ...q); };
  function backdrop(s) {
    g.drawImage(verticalSprite('s5sky', [[0, mixc(hex(PAL.skyHi), hex(PAL.dusk), .45)], [.45, mixc(hex(PAL.sky), hex(PAL.rose), .45)], [1, mixc(hex(PAL.gold), hex(PAL.paper), .35)]].map(([a, c]) => [a, [...c.match(/\d+/g).map(Number), 255]])), 0, 0, W, 900);
    glowAt(hex(PAL.gold), .95, s[0], s[1], 760, 760, 2.2); fC(s[0], s[1], 46, '#FFFDF4');
    g.drawImage(bakeMountain('s5m', {sun: [-.45, .16, .95], colors: LOOK, w: 1560, h: 500, contrast: 1.9}), -290, 235);
    glowAt([255, 246, 220], .7, s[0], s[1], 300, 300, 2.2);
    g.drawImage(bakeSnow('s5snow', {view: VIEW, height, sun: SUN, colors: LOOK, sheen: [PAL.gold, .5], casters: TREES.map(q => ({tree: q.key, x: q.x, z: q.z, h: q.h * (q.x < 0 ? 1.5 : 1), slim: q.x < 0 ? 2.3 : 1}))}), 0, 0, W, H);
  }

  shot(4, {
    cam: () => [VIEW.eye[0] * 100, VIEW.eye[1] * 100, VIEW.eye[2] * 100],
    draw(u, d, t) {
      view3(VIEW); const s = P3(v3.mul(SUN, 900)), r = riderAt(u);
      g.globalCompositeOperation = 'copy'; still('back', () => backdrop(s)); g.globalCompositeOperation = 'source-over';
      drawTrack(PATH, {upto: r.f, sun: SUN, height, colors: LOOK});
      const P = grains(u), me = rider(r); me.shade(); wallShade(P);
      still('trees', () => { [...TREES].sort((a, b) => b.z - a.z).forEach(q => snowTree(q.key, q.x, q.z, q.h, {sun: SUN, height, colors: LOOK})); }, [[0, 480, 380, 660], [1000, 480, 80, 660]]);
      const zc = P3([r.x, r.y, r.z])[2] - .05; wall(P, false, zc); me.draw(); wall(P, true, zc);
      paperGrain();
    },
    moments: () => [['s5_turn', '急转，雪墙掀起来', HIT - .45, HIT + .25, {who: 'hero'}]],
  });
})();
