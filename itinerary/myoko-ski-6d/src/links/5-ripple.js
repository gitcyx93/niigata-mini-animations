// 第 6 镜 → 第 7 镜：水纹拉长，变成白绸上的弯线（1.1 秒）
// 贯穿的东西：水面上那几道长弧。镜头往水面压下去，隧道口和人从四边退出画；弧还在原地拉长，同时水在一道水纹的边上变成白绸；
//   镜头再抬到绸的角度，弧弯成绸上那束 S 线，匠人、绷架、后面的主角从四边进来。
// 弧和 S 线都是按两镜自己的镜头投影出来的，中间一点一点对着走：近的一头对近的一头，远的对远的。
(() => {
  const K = 5, LEN = 1.1, N = 64;
  const sst = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
  const dur = () => CUT[K + 1] - CUT[K] - GAP[K], dur7 = () => CUT[K + 2] - CUT[K + 1] - (GAP[K + 1] || 0);
  // ---- 第 7 镜的第一格，存成图 ----
  const store = {}, canvas = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
  const shotOf = (key, fn) => { if (!store[key]) { const c = canvas(), old = g; g = c.getContext('2d'); try { g.save(); fn(); g.restore(); } finally { g = old; } store[key] = c; } return store[key]; };
  const silk = () => shotOf('silk', () => SCN[K + 1].draw(0, dur7(), CUT[K + 1]));
  // 同一格，绸上的花和线先拿掉，只剩一匹空绸：绸的范围里，不是红、不是手、不是深色的地方都换成绸的底色
  const plain = () => shotOf('plain', () => {
    const m = canvas(), x = m.getContext('2d'), c0 = [250, 246, 238];
    x.fill(sheet([1, 0, 0, 1, 0, 0])); const M = x.getImageData(0, 0, W, H).data; g.drawImage(silk(), 0, 0); const im = g.getImageData(0, 0, W, H), d = im.data;
    for (let n = 0; n < d.length; n += 4) { if (!M[n + 3]) continue; const warm = d[n] - d[n + 2], l = d[n] * .3 + d[n + 1] * .6 + d[n + 2] * .1, k = M[n + 3] / 255 * sst(62, 40, warm) * sst(95, 125, l); for (let e = 0; e < 3; e++) d[n + e] += (c0[e] - d[n + e]) * k; }
    g.putImageData(im, 0, 0); });

  // ---- 弧：和 5-tunnel.js 里 slopes 的那股长波同一个式子，解出每道波峰离指尖多远 ----
  const V6 = {eye: [.02, .66, 0], at: [-.8, .28, 9], fov: 56}, TOUCH = [-.3, 0, 2.62];
  function arcs(u) {
    const d = u - 2.7, w = 15 * (u - 1.5) - 12 * (d - .5), long = 1 - .76 * sst(2.8, 4.5, u), out = [], n0 = Math.ceil((-w + .6 - Math.PI / 2) / TAU);
    view3(V6);
    for (let n = n0, k = 0; k < 40 && out.length < 6; n++, k++) {
      const r = Math.exp((n * TAU + Math.PI / 2 - .6 + w) / 52 / long) - 1; if (r < .5) continue;
      const p = [], q = []; for (let i = 0; i <= 160; i++) { const a = Math.PI * (1.02 - 1.04 * i / 160), s = P3([TOUCH[0] + r * Math.cos(a), 0, TOUCH[2] + r * Math.sin(a)]); if (s[0] > 430 && s[0] < 1130) q.push(s); }
      if (q.length < 2) continue; for (let i = 0; i <= N; i++) { const f = i / N * (q.length - 1), j = Math.min(q.length - 2, f | 0); p.push([lerp(q[j][0], q[j + 1][0], f - j), lerp(q[j][1], q[j + 1][1], f - j)]); }
      out.push(p);
    }
    return out.reverse();                 // 远的在前
  }
  // ---- 绸上那六道弯线：和 6-silk.js 的 line、lift 同一个式子 ----
  const V7 = {eye: [.02, 1.52, -.2], at: [.02, .93, 1.6], fov: 50};
  const KEY = [[.2, -.02], [.62, .1], [1.0, -.075], [1.5, .1], [2.1, -.13], [2.75, .13], [3.45, -.13], [4.2, .12], [5.0, -.1], [5.7, .1]], A = [-.108, -.077, -.05, .034, .058, .09], B = [-.064, -.05, -.036, .036, .05, .064];
  const mid = l => { let i = 0; while (i < KEY.length - 2 && l > KEY[i + 1][0]) i++; return lerp(KEY[i][1], KEY[i + 1][1], ease(clamp((l - KEY[i][0]) / (KEY[i + 1][0] - KEY[i][0])))); };
  const cloth = (a, l) => { view3(V7); const C = Math.cos(.27), S = Math.sin(.27), d = l - 1.25; return P3([-.34 + a * C + l * S, .82 + (d > 0 ? .036 : .06) * d * d - .02 * (1 - (a / .33) ** 2), l * C - a * S]); };
  const sheet = m => { const E = store.edge || (store.edge = [-1, 1].map(q => Array.from({length: 60}, (_, i) => cloth(q * .322, .4 + 4.9 * (i / 59) ** 2)))), p = new Path2D(); for (const v of [...E[0], ...[...E[1]].reverse()]) p.lineTo(...on(m, v)); p.closePath(); return p; };
  const curves = () => store.curves || (store.curves = (() => { return A.map((_, i) => Array.from({length: N + 1}, (_, j) => {
    const l = .62 * Math.pow(4.6 / .62, j / N), m = sst(1.7, 2.8, l), a = mid(l) + lerp(A[i], B[i], m) * (1 + .2 * Math.sin(l * 4.3 + 1) * (1 - m)); return cloth(a, l); })); })());

  // ---- 镜头 ----  两镜各一个平面上的变换：[焦点落在画面哪, 图上的焦点, 横放大, 竖放大, 转多少]
  const mat = (to, from, sx, sy, a) => { const c = Math.cos(a), s = Math.sin(a); return [sx * c, sy * s, -sx * s, sy * c, to[0] - sx * (c * from[0] - s * from[1]), to[1] - sy * (s * from[0] + c * from[1])]; };
  const on = (m, p) => [m[0] * p[0] + m[2] * p[1] + m[4], m[1] * p[0] + m[3] * p[1] + m[5]];
  const POOL = [708, 1130], HOLD = .1, FULL = .5;      // 倒影里那半个圆：圆心在水线上 (708, 985)，半径 325 × 320；左边被石台和靴子挡住
  const down = s => { const a = s / FULL, z = Math.exp(2.25 * a * a), k = sst(0, FULL, s); return mat([lerp(POOL[0], 560, k), lerp(POOL[1], 1000, k)], POOL, z, z * (1 + .3 * k), 0); };
  const F7 = [520, 1300], up = s => { const b = smoother(clamp((s - .24) / (LEN - .24))), r = 1 - b, z = Math.exp(1.1 * r); return mat([lerp(560, F7[0], b), lerp(1000, F7[1], b)], F7, z, z * (1 + .1 * r), .62 * r * r); };
  const pool = m => { const p = new Path2D(), put = (x, y) => { const q = on(m, [x, y]); p.lineTo(q[0], q[1]); }; for (const q of [[468, 1212], [462, 1160], [440, 1125], [548, 1012], [560, 990]]) put(...q); put(1030, 988); for (let i = 0; i <= 48; i++) { const a = i / 60 * Math.PI; put(708 + 325 * Math.cos(a), 988 + 316 * Math.sin(a)); } put(500, 1236); p.closePath(); return p; };

  function draw(s) {
    const d = dur();
    if (s <= 0) return SCN[K].draw(d, d, CUT[K] + d);
    if (s >= LEN) return SCN[K + 1].draw(0, dur7(), CUT[K + 1]);
    const m5 = down(s), m7 = up(s), wet = s < FULL, inside = wet && pool(m5);
    if (wet) {      // 第 6 镜接着往下演 0.1 秒，推快了就用最后那一格往前推
      let t; if (s < HOLD) { SCN[K].draw(d + s, d, CUT[K] + d); t = store.tmp || (store.tmp = canvas()); const x = t.getContext('2d'); x.drawImage(g.canvas, 0, 0); } else t = shotOf('last', () => SCN[K].draw(d + HOLD, d, CUT[K] + d));
      g.save(); g.setTransform(...m5); g.drawImage(t, 0, 0); g.restore();
    } else { g.fillStyle = PAL.eve2; g.fillRect(0, 0, W, H); }
    // 倒影里的颜色退成白绸：从那片白天开始，沿着水纹一层层往外，只在水里的半个圆里长，圆随着镜头铺满画面
    const grow = clamp((s - .08) / .28);
    if (grow > 0) {
      g.save(); if (wet) { g.clip(inside); const c = on(m5, [735, 1200]), z = Math.hypot(m5[0], m5[1]), r = 420 * grow * z, p = new Path2D(); if (grow < 1) { for (let i = 0; i <= 160; i++) { const a = i / 160 * TAU; p.lineTo(c[0] + Math.cos(a) * r * (1.1 + .1 * Math.sin(Math.sin(a) * 14 - s * 12)), c[1] + Math.sin(a) * r * .8); } g.clip(p); } }
      g.setTransform(...m7); g.drawImage(plain(), 0, 0); const k = sst(.66, .98, s); if (k > 0) { g.globalAlpha = k; g.drawImage(silk(), 0, 0); } g.restore();
    }
    // 那六道线：从弧走到弯线
    const e = smoother(clamp((s - .16) / .56)), show = sst(0, .12, s) * (1 - sst(LEN - .32, LEN - .06, s)), P = arcs(d + Math.min(s, HOLD) + Math.max(0, s - HOLD) * .4), Q = curves(), z = Math.hypot(m7[0], m7[1]), z5 = Math.hypot(m5[0], m5[1]);
    g.save(); g.clip(wet ? inside : sheet(m7)); g.lineCap = g.lineJoin = 'round'; g.strokeStyle = mixc(hex(PAL.steel2), hex(PAL.sh2), sst(.08, .4, s)); g.globalAlpha = show * lerp(.45, .95, sst(.1, .4, s));
    for (let i = 0; i < 6; i++) { const p = P[Math.min(i, P.length - 1)], q = Q[i]; g.lineWidth = lerp(Math.min(22, 7 * z5), 2.3 * z, e); g.beginPath(); for (let j = 0; j <= N; j++) { const a = on(m5, p[j]), b = on(m7, q[j]); g.lineTo(lerp(a[0], b[0], e), lerp(a[1], b[1], e)); } g.stroke(); }
    g.restore();
  }
  link(K, {len: LEN, cam: s => { const a = SCN[K].cam(dur(), dur()), b = SCN[K + 1].cam(0, dur7()), k = smoother(s / LEN); return a.map((v, i) => lerp(v, b[i], k)); }, draw,
    moments: () => [['l5_dive', '镜头往水面压下去', 0, .5], ['l5_turn', '水面变成白绸', .3], ['l5_rise', '镜头抬到绸的角度，匠人进画', .5, LEN]]});
})();
