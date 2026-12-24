// ======== 分镜 3：今代司酒造。左边一间是酒藏，右边一间是试饮的柜台，中间隔着柱子和蓝布帘 ========
// 镜头先看高处的木桶，再往右、往下、往前，落到柜台上的一只杯子。只走一次，不回头
(() => {
  // ---- 时刻（进入这一镜后的秒数）----
  const MOVE = [.85, 3.25];                        // 镜头从桶前落到柜台
  const POUR = [2.62, 4.12], DROP = 4.13;          // 酒从瓶口出来、断掉；最后一滴离开瓶口
  const SIP = [4.86, 5.3];                         // 客人低头去抿：开始低头、嘴碰到杯沿
  // ---- 位置（厘米）----
  const ZC = 157, CX = 398, TOP = 92;              // 杯子的深度、横向位置、柜台面的高度
  const ZN = 227, XP = 262;                        // 布帘那道隔断的深度、隔断左头的柱子
  const DECK = 62;                                 // 酒藏里参观用的木台高度
  const HERO = {X: 128, Z: 560, R: 168, H: 640};
  const move = u => smoother(ramp(u, ...MOVE));
  const cam = u => { const k = move(u); return [lerp(0, 403, k), lerp(280, 141, k), lerp(-55, 70, k)]; };
  const tilt = u => lerp(60, -250, move(u));       // 移轴：开头微微仰，落下来以后微微俯，看得见杯口里面

  const rg = (x0, x1, st) => { const q = g.createLinearGradient(x0, 0, x1, 0); st.forEach(([p, c]) => q.addColorStop(p, c)); return q; };
  const poly = (p, c) => { g.fillStyle = c; g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); };

  // ---- 立着的圆桶：高过眼睛的箍往上弯，低过眼睛的往下弯 ----
  function drum(X, Z, r0, r1, y0, y1, paint) {     // r0 底半径，r1 口半径
    const d = Z - CAM.z; if (d < 60) return;
    const ry = (h, r) => r * clamp((CAM.y - h) / d, -.62, .62) * .72, rad = h => lerp(r0, r1, (h - y0) / (y1 - y0));
    const arc = (h, r, back) => { const e = ry(h, r); g.ellipse(X, -h, r, Math.abs(e) + .01, 0, back ? 0 : Math.PI, back ? Math.PI : 0, back ? e < 0 : e > 0); };
    const body = () => { g.beginPath(); arc(y1, r1); arc(y0, r0, true); g.closePath(); };
    plane(Z, () => paint({X, arc, body, ry, rad}));
  }
  const STAVE = [[192, 138, 88], [182, 127, 78], [201, 149, 97], [174, 119, 72], [189, 134, 83], [196, 144, 94]];
  const SH = [[0, .36, .34, .46], [.2, .62, .58, .64], [.5, .93, .9, .88], [.74, 1.24, 1.24, 1.2], [.86, 1.05, 1, .95], [1, .5, .45, .54]];      // 从左到右的明暗：右上方来的光
  const shade = (q, light) => { let i = 0; while (i < SH.length - 2 && q > SH[i + 1][0]) i++; const A = SH[i], Bq = SH[i + 1], k = clamp((q - A[0]) / (Bq[0] - A[0])); return [1, 2, 3].map(n => { const v = lerp(A[n], Bq[n], k); return v > .93 ? .93 + (v - .93) * light : v; }); };
  function oke(X, Z, R, H, seed, light = 1) {      // 杉木大桶：竖的桶板，竹编的箍。每块桶板自己有明暗，不用裁切，画得快
    if (Math.abs(SX(X, Z) - W / 2) > W / 2 + R * 1.1 * kZ(Z)) return;
    plane(Z, () => { for (const dx of [-.62, 0, .62]) fR(X + dx * R - 17, -26, 34, 26, '#4b3527'); });
    drum(X, Z, R * .93, R, 22, H, ({arc, body, ry, rad}) => {
      const n = 23; let a = 0; const cut = [0]; for (let i = 0; i < n; i++) { a += .7 + .6 * rnd(seed, i); cut.push(a); }
      const at = (th, h) => [X - Math.cos(th) * rad(h), -h + Math.sin(th) * ry(h, rad(h))];
      for (let i = 0; i < n; i++) { const p = cut[i] / a * Math.PI, q = cut[i + 1] / a * Math.PI, c = STAVE[Math.floor(rnd(seed + 3, i) * 6)], m = shade((1 - Math.cos((p + q) / 2)) / 2, light), e = q + .014;
        poly([at(p, H), at(e, H), at(e, 22), at(p, 22)], `rgb(${c.map((v, k) => Math.min(255, Math.round(v * m[k]))).join(',')})`); }
      g.strokeStyle = 'rgba(82,48,26,.35)'; g.lineWidth = 1.1; g.beginPath(); for (let i = 1; i < n; i++) { const p = cut[i] / a * Math.PI; g.moveTo(...at(p, H)); g.lineTo(...at(p, 22)); } g.stroke();
      for (let i = 0; i < 7; i++) { const th = .6 + rnd(seed + 5, i) * 1.9, [x, y] = at(th, H * (.25 + .5 * rnd(seed + 6, i))); fE(x, y, 5 + 7 * rnd(seed, i + 30), 40 + 50 * rnd(seed, i + 40), 'rgba(104,62,34,.10)'); }
      body(); g.fillStyle = vg(-H, 0, 'rgba(40,28,44,.06)', 'rgba(40,28,44,.40)'); g.fill();
      const hoop = rg(X - R, X + R, [[0, '#5e4428'], [.28, '#a77f43'], [.74, '#e6c37a'], [1, '#5e4428']]); g.lineCap = 'butt';
      for (const f of [.07, .13, .33, .56, .8, .93]) { const h = lerp(22, H, f), r = rad(h) + 2;
        g.strokeStyle = 'rgba(52,28,20,.35)'; g.lineWidth = 11; g.beginPath(); arc(h - 5, r); g.stroke(); g.strokeStyle = hoop; g.beginPath(); arc(h, r); g.stroke();
        g.strokeStyle = 'rgba(84,54,24,.34)'; g.lineWidth = 2; g.beginPath(); for (let i = 1; i < 44; i++) { const th = i / 44 * Math.PI, x = X - Math.cos(th) * r, y = -h + Math.sin(th) * ry(h, r); g.moveTo(x - 1.6, y - 4); g.lineTo(x + 1.6, y + 4); } g.stroke(); }
      g.strokeStyle = rg(X - R, X + R, [[0, '#5b4132'], [.6, '#c99a69'], [.78, '#f3d3a0'], [1, '#7a563c']]); g.lineWidth = 6; g.beginPath(); arc(H, R); g.stroke();
    });
  }
  function tank(X, Z, R, H, seed) {                // 后排的珐琅酒罐
    if (Math.abs(SX(X, Z) - W / 2) > W / 2 + R * 1.1 * kZ(Z)) return;
    plane(Z, () => { for (const dx of [-.7, .7]) fR(X + dx * R - 6, -46, 12, 46, '#2b3348'); });
    drum(X, Z, R, R, 40, H, ({arc, body}) => {
      body(); g.fillStyle = rg(X - R, X + R, [[0, '#33415f'], [.3, '#5d7192'], [.7, '#9fb2c6'], [.8, '#c9d6de'], [.9, '#8497b0'], [1, '#43526f']]); g.fill();
      g.strokeStyle = 'rgba(38,50,80,.38)'; g.lineWidth = 3; for (const f of [.3, .62, .9]) { g.beginPath(); arc(lerp(40, H, f), R); g.stroke(); }
    });
    plane(Z, () => { fE(X - R * .1, -H * .3, 15, 17, '#2c3a59'); fE(X - R * .1, -H * .3, 11, 13, '#7688a4'); fR(X + R * .55, -H * .86, 4, H * .62, 'rgba(230,240,246,.55)'); });
  }
  function log(Z, Y, th, x0, x1, seed) {           // 粗梁：原木，微微弯，上沿受光
    plane(Z, () => { const n = 8, up = [], dn = []; for (let i = 0; i <= n; i++) { const x = lerp(x0, x1, i / n), s = Math.sin(i / n * 9 + seed) * th * .14; up.push([x, -Y - th / 2 + s]); dn.push([x, -Y + th / 2 + s * .5]); }
      g.beginPath(); g.moveTo(...up[0]); smooth(up); g.lineTo(...dn[n]); smooth(dn.slice().reverse()); g.closePath(); g.fillStyle = vg(-Y - th / 2, -Y + th / 2, '#8a6142', '#38262a'); g.fill();
      g.beginPath(); g.moveTo(...up[0]); smooth(up); g.strokeStyle = 'rgba(226,176,122,.45)'; g.lineWidth = 3; g.stroke(); });
  }
  const post = (X, Z, w, h) => plane(Z, () => { g.fillStyle = rg(X - w / 2, X + w / 2, [[0, '#35242a'], [.55, '#6f4c37'], [.85, '#a3754f'], [1, '#5a3d30']]); g.fillRect(X - w / 2, -h, w, h); });

  // ---- 天窗的光 ----
  const RAY = [[150, 640, 268, 640, -150, 60, 460], [600, 640, 710, 640, 400, 0, 500]];       // 口上两点的 X、深度，落地处的左右 X，落点的深度
  function rayEdge([a, za, b, zb, c, , z1], f, q) {                                                // f 横向 0–1，q 从口到地 0–1
    const X0 = lerp(a, b, f), X1 = lerp(c, c + 230, f), Z = lerp((za + zb) / 2 + 60, z1, q), X = lerp(X0, X1, q), Y = lerp(815, 0, q); return [SX(X, Z), SY(Y, Z)];
  }
  function rays(t) {
    g.globalCompositeOperation = 'lighter';
    for (const r of RAY) if (Math.min(rayEdge(r, 0, 0)[0], rayEdge(r, 0, 1)[0]) < W && Math.max(rayEdge(r, 1, 0)[0], rayEdge(r, 1, 1)[0]) > 0) for (let i = 0; i < 3; i++) { const m = i * .11, A = rayEdge(r, m, 0), Bq = rayEdge(r, 1 - m, 0), C = rayEdge(r, 1 - m, 1), D = rayEdge(r, m, 1), q = g.createLinearGradient(0, A[1], 0, C[1]);
      q.addColorStop(0, 'rgba(255,222,176,.13)'); q.addColorStop(.6, 'rgba(255,212,160,.08)'); q.addColorStop(1, 'rgba(255,206,150,.015)'); poly([A, Bq, C, D], q); }
    for (let i = 0; i < 70; i++) { const r = RAY[i % 2], q = fract(rnd(i, 1) + t * (.006 + .012 * rnd(i, 2))), f = .08 + .84 * fract(rnd(i, 3) + .02 * Math.sin(t * .7 + i)), [x, y] = rayEdge(r, f, q), s = 1.2 + 2.2 * rnd(i, 4);
      g.globalAlpha = (.25 + .5 * rnd(i, 5)) * Math.sin(q * Math.PI) * (.7 + .3 * Math.sin(t * 1.3 + i * 2)); fC(x, y, s, '#ffe9c0'); }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }
  function steam(t, X, Y, Z, spread, rise, n, a, seed) {   // 一团团往上走，越高越大越淡
    if (Z - CAM.z < 60) return; const k = kZ(Z);
    for (let i = 0; i < n; i++) { const p = fract(rnd(seed, i) + t * (.13 + .05 * rnd(seed + 1, i))), x = X + (rnd(seed + 2, i) - .5) * spread + Math.sin(p * 4 + i) * 16 * p + 46 * p * p, y = Y + p * rise;
      fPuff(SX(x, Z), SY(y, Z), (22 + 78 * p) * k, a * Math.sin(Math.min(1, p * 5) * Math.PI / 2) * Math.pow(1 - p, 1.25), [250, 244, 234]); }
  }

  // ---- 酒藏这一间 ----
  function hall(u, t) {
    fR(0, -400, W, H + 800, '#4a3740');
    plane(980, () => { g.fillStyle = vg(-820, 0, '#6d5148', '#a07a5c'); g.fillRect(-1500, -820, 3300, 820);
      for (let x = -1440; x < 1800; x += 190) fR(x, -820, 20, 820, '#4c3533'); fR(-1500, -330, 3300, 20, '#4c3533'); fR(-1500, -610, 3300, 20, '#4c3533'); });
    // 屋顶：里高外低看不出，只见一根根椽子往里收
    quad([[-1600, 820, 980], [1900, 820, 980], [1900, 820, 240], [-1600, 820, 240]], '#3a2930');
    for (let x = -1100; x < 1400; x += 74) quad([[x, 818, 980], [x + 16, 818, 980], [x + 16, 818, 240], [x, 818, 240]], '#573d37');
    for (const [a, za, b] of RAY.map(r => [r[0], r[1], r[2]])) { quad([[a - 12, 817, za + 172], [b + 12, 817, za + 172], [b + 12, 817, za - 32], [a - 12, 817, za - 32]], '#8d6544'); quad([[a, 816, za + 160], [b, 816, za + 160], [b, 816, za - 20], [a, 816, za - 20]], '#fff0cf');
      quad([[(a + b) / 2 - 3, 815, za + 160], [(a + b) / 2 + 3, 815, za + 160], [(a + b) / 2 + 3, 815, za - 20], [(a + b) / 2 - 3, 815, za - 20]], '#8d6544'); }
    // 地：湿的石板
    const f0 = SY(0, 980), f1 = SY(0, 200); g.fillStyle = vg(f0, f1, '#7d6358', '#4b3d48'); g.fillRect(0, f0, W, H * 2);
    for (let i = 0; i < 6; i++) gEll(-560 + i * 250 + rnd(i, 71) * 90, 470 + rnd(i, 72) * 330, 100, 40, 'rgba(255,226,180,.07)');
    log(900, 742, 44, -1400, 1700, 1);
    for (let i = 0; i < 9; i++) tank(-820 + i * 226, 850, 98, 470 + 26 * rnd(i, 60), i);
    for (const x of [-560, -60, 340, 700]) post(x, 730, 30, 790);
    log(730, 716, 52, -1300, 1500, 3.4);
    oke(-560, 600, 150, 590, 4, .6); oke(-228, 575, 156, 604, 7, .8); oke(HERO.X, HERO.Z, HERO.R, HERO.H, 2, 1.25); oke(500, 580, 160, 625, 9, 1.1); oke(850, 600, 160, 600, 5, .8);
    // 靠在桶上的梯子
    plane(HERO.Z - 60, () => { const a = [262, 0], b = [214, 560]; for (const o of [0, 34]) fP([[a[0] + o, -a[1]], [b[0] + o, -b[1]]], '#8c623f', true, 7); for (let i = 1; i < 14; i++) { const q = i / 14, x = lerp(a[0], b[0], q), y = -lerp(a[1], b[1], q); fP([[x, y], [x + 34, y]], '#a97a50', true, 5); } });
    log(420, 800, 46, -900, 1100, 5.2);
    // 参观的木台，人站在上面看桶
    plane(478, () => { fR(-176, -DECK, 270, DECK, '#3a2a30'); for (const x of [-170, -90, -10, 80]) fR(x, -DECK, 10, DECK, '#6f4d38'); });
    quad([[-180, DECK, 478], [98, DECK, 478], [98, DECK, 420], [-180, DECK, 420]], '#b98658'); plane(420, () => { fR(-180, -DECK, 278, 9, '#8d6040'); for (let i = 0; i < 3; i++) { fR(98 + i * 20, -DECK + 17 + i * 16, 24, 6, '#a87850'); } });
  }
  function hallFolk(u, t) {                         // 讲解的人抬手指着桶，三位客人仰头看
    const z = 448, up = smoother(ramp(u, .35, .95));
    stand(58, DECK, z, () => person('kuramoto', {pose: 'point', view: 'q', k: up, t}), true);
    stand(-14, DECK, z + 6, () => person('g1', {pose: 'stand', view: 'b', t}));
    stand(-66, DECK, z, () => person('g0', {pose: 'stand', view: 'b', t}));
    stand(-122, DECK, z + 4, () => person('g2', {pose: 'photo', view: 'b', t}));
  }
  function hallNear(u, t) {
    // 近处一桶刚蒸好的米，热气从这里上来
    drum(-128, 250, 74, 80, 0, 118, ({X, arc, body, ry}) => {
      body(); g.fillStyle = rg(X - 80, X + 80, [[0, '#4a3231'], [.4, '#9a6d49'], [.75, '#d3a26c'], [1, '#6a4938']]); g.fill();
      g.strokeStyle = 'rgba(70,40,26,.4)'; g.lineWidth = 1.2; for (let i = 1; i < 14; i++) { const c = -Math.cos(i / 14 * Math.PI); g.beginPath(); g.moveTo(X + c * 80, -118); g.lineTo(X + c * 74, 40); g.stroke(); }
      for (const h of [22, 84]) { g.strokeStyle = rg(X - 80, X + 80, [[0, '#5e4428'], [.74, '#dcb86e'], [1, '#5e4428']]); g.lineWidth = 8; g.beginPath(); arc(h, 77 + h * .03); g.stroke(); }
      const e = Math.abs(ry(118, 80)); fE(X, -118, 80, e, '#d9ac78'); fE(X, -117, 73, e * .9, '#7a5640'); fE(X, -113, 71, e * .84, '#e3dccf'); fE(X + 8, -118, 56, e * .6, '#f6f1e6');
      for (let i = 0; i < 90; i++) { const a = rnd(i, 81) * TAU, r = Math.sqrt(rnd(i, 82)); fE(X + Math.cos(a) * r * 60, -115 + Math.sin(a) * r * e * .66, 1.5, .8, i % 3 ? '#ffffff' : '#e2d9c8', a); }
    });
    steam(t, -128, 120, 262, 90, 560, 12, .36, 20);
    for (const [x, y, z] of [[190, 0, 330], [128, 0, 318], [160, 56, 326]]) komo(x, y, z);
  }
  function komo(X, Y, Z) {                          // 稻草包着的酒樽。只有靛蓝的山形，不画商标
    drum(X, Z, 29, 30, Y, Y + 56, ({arc, body, ry}) => {
      g.save(); body(); g.clip(); fR(X - 40, -Y - 80, 80, 110, '#e9dcbd'); g.fillStyle = '#2a4279'; g.beginPath(); g.moveTo(X - 32, -Y - 10); g.lineTo(X - 2, -Y - 36); g.lineTo(X + 32, -Y - 8); g.lineTo(X + 32, -Y + 20); g.lineTo(X - 32, -Y + 20); g.fill();
      g.fillStyle = rg(X - 30, X + 30, [[0, 'rgba(40,30,50,.55)'], [.5, 'rgba(40,30,50,.08)'], [.75, 'rgba(255,240,200,.1)'], [1, 'rgba(40,30,50,.4)']]); g.fillRect(X - 40, -Y - 80, 80, 110); g.restore();
      g.strokeStyle = '#a5803f'; g.lineWidth = 2.4; for (const h of [15, 41]) { g.beginPath(); arc(Y + h, 30); g.stroke(); }
      const e = Math.abs(ry(Y + 56, 30)); if (CAM.y > Y + 56) { fE(X, -Y - 56, 30, e, '#cdb787'); fE(X, -Y - 56, 23, e * .76, '#b98a58'); }
    });
  }

  // ---- 隔断：柱子、横木、蓝布帘。布帘这边才能喝酒 ----
  function partition(t) {
    const top = 172; quad([[XP, 0, ZN + 1], [1060, 0, ZN + 1], [1060, top, ZN + 1], [XP, top, ZN + 1]], '#2b2430');
    plane(ZN, () => {
      const pw = 61;
      for (let i = 0; i < 12; i++) { const x = XP + 10 + i * pw; if (SX(x + pw, ZN) < -20 || SX(x, ZN) > W + 20) continue; const sw = Math.sin(t * .9 + i * 1.7) * 1.1, x1 = x + pw - 1.6;
        fP([[x, -top], [x1, -top], [x1 + sw * .3, -90, x1 + sw, -14], [x + pw / 2, -10 + Math.sin(i) * 1, x + sw, -14], [x + sw * .3, -90, x, -top]], rg(x, x1, [[0, '#1b2b5c'], [.16, '#2a4180'], [.38, '#1e3066'], [.62, '#2c4585'], [.84, '#1d2f63'], [1, '#16244e']]));
         }
      for (let i = 0; i < 25; i++) fR(XP + 14 + i * 30.5, -top - 3, 7, 7, '#22366f');
      g.fillStyle = vg(-top - 17, -top - 2, '#7a543b', '#3b2829'); g.fillRect(XP - 6, -top - 17, 800, 15); fR(XP - 6, -top - 17, 800, 1.4, '#b98a5c');
    });
    post(XP, ZN - 6, 22, 830);
  }
  let ball = null;
  function sugidama(X, Y, Z, r) {                   // 杉叶球：新酒的记号。针叶只画一次，存成图
    if (!ball) { ball = document.createElement('canvas'); ball.width = ball.height = 320; const o = g; g = ball.getContext('2d'); g.translate(160, 160); g.scale(8.4, 8.4); const R = 15; fC(0, 0, R, '#3d4a2e'); g.lineCap = 'round';
      for (let i = 0; i < 900; i++) { const a = rnd(i, 91) * TAU, q = Math.sqrt(rnd(i, 92)), x = Math.cos(a) * q * R, y = Math.sin(a) * q * R, l = 1 + 1.4 * rnd(i, 93), lt = clamp(.5 + (x - y) / R * .42); g.strokeStyle = mixc([40, 48, 36], [156, 150, 88], lt * (.5 + .5 * rnd(i, 94))); g.lineWidth = .4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l + .3); g.stroke(); }
      g = o; }
    plane(Z, () => { fR(X - .3, -Y - r - 120, .6, 122, '#2c2022'); const s = r / 15 * 160 / 8.4; g.drawImage(ball, X - s, -Y - s, s * 2, s * 2); });
  }

  // ---- 柜台 ----
  const ZF = ZC + 27, ZB = ZC - 27, XE = 306;       // 台面里沿、外沿、左头
  function counter() {
    quad([[XE, TOP, ZF], [1100, TOP, ZF], [1100, TOP, ZB], [XE, TOP, ZB]], '#c99a69');
    for (let i = 0; i < 15; i++) { const z = lerp(ZF, ZB, (i + .3 + .5 * rnd(i, 101)) / 15), w = .25 + .5 * rnd(i, 102), a = XE + 200 * rnd(i, 103) * (i % 3 ? 1 : 0); quad([[a, TOP, z], [a + 180 + 300 * rnd(i, 104), TOP, z - .8], [1100, TOP, z - w], [a + 60, TOP, z - w]], i % 2 ? 'rgba(126,78,44,.20)' : 'rgba(246,212,160,.20)'); }
    // 杯子周围落着一片光
    g.save(); g.beginPath(); const e = [[XE, ZF], [1100, ZF], [1100, ZB], [XE, ZB]]; e.forEach(([x, z], i) => i ? g.lineTo(SX(x, z), SY(TOP, z)) : g.moveTo(SX(x, z), SY(TOP, z))); g.clip();
    const k = kZ(ZC); g.globalCompositeOperation = 'lighter'; glowAt([255, 236, 204], .26, SX(CX, ZC), SY(TOP, ZC), 40 * k, 20 * k, 1.7); g.globalCompositeOperation = 'source-over'; g.restore();
    plane(ZB, () => { g.fillStyle = vg(-TOP, -TOP + 5.5, '#b07c4d', '#6d4731'); g.fillRect(XE, -TOP, 800, 5.5); fR(XE, -TOP, 800, .5, '#f0c890');
      fR(XE, -TOP + 5.5, 800, 90, '#141d40');
      for (let i = 0; i < 9; i++) { const x = XE + 6 + i * 44; g.fillStyle = rg(x, x + 43, [[0, '#1b2b5c'], [.3, '#2f4a8c'], [.6, '#20336b'], [1, '#182650']]); g.fillRect(x, -TOP + 5.5, 43, 80);
        for (let j = 0; j < 3; j++) { const cx = x + 7 + j * 14.4; for (const r of [6.4, 4.2, 2]) { g.strokeStyle = 'rgba(226,232,240,.34)'; g.lineWidth = .55; g.beginPath(); g.arc(cx, -TOP + 14.5, r, Math.PI, TAU); g.stroke(); } } }
      fR(XE - 1, -TOP + 5.5, 7, 90, '#5a3d30'); });
  }

  // ---- 酒：流、杯里的水面、满了以后微微鼓起。全部由时间直接算出 ----
  const CUP = {R: 7.7, r: 5.5, h: 7.6, wall: .5, floor: .8}, G = 981;
  const flow = u => smoother(ramp(u, POUR[0], POUR[0] + .3)) * (1 - smoother(ramp(u, POUR[1] - .32, POUR[1])));      // 瓶口此刻出多少（0–1）
  const mouth = u => { const o = smoother(ramp(u, 2.3, 2.75)) * (1 - smoother(ramp(u, POUR[1] - .1, POUR[1] + .34))); const a = lerp(-.62, -1.80, o), P = [CX + 4.6 + 19 * .974 + 9 * (1 - o), TOP + 22 + 19 * .227 - 5 * (1 - o)]; return {x: P[0] + 19 * Math.sin(a), y: P[1] + 19 * Math.cos(a) + 1.5 * (1 - o), a}; };   // 瓶口的位置，瓶子的倾角
  const V0 = [-22, -14], FALL = .155;                // 出口速度（厘米/秒）；从瓶口落到杯里大约多久
  const inner = h => lerp(CUP.r, CUP.R, h / CUP.h) - CUP.wall;
  const N = 240, LV = (() => { const v = [0], q = [0]; for (let i = 1; i <= N; i++) { const r = inner(CUP.floor + (CUP.h - CUP.floor) * i / N); v.push(v[i - 1] + r * r); q.push(q[i - 1] + flow(lerp(POUR[0], POUR[1], i / N))); } return {v, q}; })();   // 杯子越往上越宽，所以同样的流量，水面越升越慢
  const lvl = u => { const s = clamp((u - FALL - POUR[0]) / (POUR[1] - POUR[0])) * N, i = Math.min(N - 1, Math.floor(s)), V = lerp(LV.q[i], LV.q[i + 1], s - i) / LV.q[N] * LV.v[N]; let j = 0; while (j < N && LV.v[j + 1] < V) j++; return j >= N ? 1 : (j + clamp((V - LV.v[j]) / (LV.v[j + 1] - LV.v[j]))) / N; };
  const sipped = u => .10 * smoother(ramp(u, SIP[1], SIP[1] + .4));
  const level = u => lvl(u) - sipped(u);              // 0 空，1 平杯沿
  const dome = u => smoother(ramp(u, POUR[1] - .1, POUR[1] + .2)) * (1 - ramp(u, SIP[1], SIP[1] + .08));      // 鼓起来多少
  const surfY = u => TOP + CUP.floor + (CUP.h - CUP.floor) * level(u);

  function cup(u, t) {
    const tan = clamp((CAM.y - TOP - CUP.h) / (ZC - CAM.z), .1, .6);
    plane(ZC, () => { g.translate(CX, -TOP);
      const {R, r, h, wall, floor} = CUP, e = tan;
      fE(-2.6, .5, r * 1.7, r * 1.45 * e, 'rgba(78,42,26,.26)'); fE(-.5, .2, r * 1.15, r * 1.12 * e, 'rgba(70,38,26,.45)');
      // 杯身
      g.beginPath(); g.moveTo(-R, -h); g.quadraticCurveTo(-R * .97, -h * .3, -r, 0); g.ellipse(0, 0, r, r * e, 0, Math.PI, 0, true); g.quadraticCurveTo(R * .97, -h * .3, R, -h); g.closePath();
      g.fillStyle = rg(-R, R, [[0, '#a9b4c9'], [.25, '#dfe4ea'], [.62, '#ffffff'], [.85, '#f3efe8'], [1, '#c4c8d2']]); g.fill();
      g.fillStyle = vg(-h, r * e, 'rgba(255,255,255,0)', 'rgba(120,112,140,.30)'); g.fill();
      for (const [y, w] of [[-h * .74, .5], [-h * .62, .2]]) { const q = lerp(r, R, Math.pow(-y / h, .7)) * 1.0; g.strokeStyle = '#2c4b98'; g.lineWidth = w; g.beginPath(); g.ellipse(0, y, q, q * e, 0, Math.PI, 0, true); g.stroke(); }
      // 杯口和里面
      fE(0, -h, R, R * e, '#ffffff'); const ri = R - wall, L = level(u), ys = floor + (h - floor) * L, rs = inner(ys);
      g.save(); g.beginPath(); g.ellipse(0, -h, ri, ri * e, 0, 0, TAU); g.clip();
      g.fillStyle = rg(-R, R, [[0, '#f3f2f0'], [.5, '#d3d9e2'], [1, '#aab4c6']]); g.fillRect(-R, -h - R, R * 2, R * 2 + h);
      const base = (yy, rr) => { fE(0, -yy, rr, rr * e, '#e9edf1'); for (const [q, w] of [[.74, .62], [.36, .62]]) { g.strokeStyle = '#2749a0'; g.lineWidth = w * 1.25; g.beginPath(); g.ellipse(0, -yy, rr * q, rr * q * e, 0, 0, TAU); g.stroke(); } };
      base(floor, r - wall);
      if (L > .004) {                                // 隔着酒看，杯底被折射抬高：越满，蓝圈浮得越高
        const lift = ys - (ys - floor) / 2.9;
        g.save(); g.beginPath(); g.ellipse(0, -ys, rs, rs * e, 0, 0, TAU); g.clip();
        fR(-R, -h - R, R * 2, R * 2 + h, '#d5dcdd'); base(lift, r - wall);
        g.fillStyle = rg(-R, R, [[0, 'rgba(252,240,196,.34)'], [.6, 'rgba(238,232,204,.16)'], [1, 'rgba(180,196,206,.30)']]); g.fillRect(-R, -h - R, R * 2, R * 2 + h);
        // 涟漪从落点往外走，酒一停就平下来
        const amp = flow(u - FALL) + .5 * (u > DROP + FALL + .02 ? Math.exp(-(u - DROP - FALL) * 7) : 0) + .35 * (u > POUR[1] + FALL ? Math.exp(-(u - POUR[1] - FALL) * 8) : 0), ix = hitX(u) - CX;
        if (amp > .01) for (let i = 0; i < 4; i++) { const p = fract(u * 2.6 + i / 4), q = .5 + p * rs * 1.25; g.strokeStyle = `rgba(255,255,255,${.75 * Math.min(1, amp) * (1 - p)})`; g.lineWidth = .3; g.beginPath(); g.ellipse(ix * (1 - p), -ys, q, q * e, 0, 0, TAU); g.stroke(); }
        // 水面映着上面的光
        fE(rs * .34, -ys - rs * e * .42, rs * .36, rs * e * .16, 'rgba(255,255,255,.72)', -.12); fE(-rs * .5, -ys + rs * e * .34, rs * .2, rs * e * .07, 'rgba(255,255,255,.42)', .15);
        g.restore(); g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = .22; g.beginPath(); g.ellipse(0, -ys, rs, rs * e, 0, 0, TAU); g.stroke();
      }
      g.restore();
      const D = dome(u); if (D > .01) {               // 满过杯沿一点点，靠表面张力兜住
        const up = .36 * D, sh = () => { g.beginPath(); g.ellipse(0, -h, R - .16, (R - .16) * e, 0, 0, Math.PI); g.ellipse(0, -h, R - .16, (R - .16) * e + up, 0, Math.PI, TAU); };
        g.fillStyle = `rgba(244,241,224,${.24 * D})`; sh(); g.fill();
        g.strokeStyle = `rgba(255,255,255,${.95 * D})`; g.lineWidth = .34; g.beginPath(); g.ellipse(0, -h, R - .16, (R - .16) * e + up, 0, Math.PI * 1.04, TAU * .98); g.stroke(); g.lineWidth = .5; g.lineCap = 'round'; g.beginPath(); g.ellipse(0, -h - .5, R - .9, (R - .9) * e, 0, .5, 1.35); g.stroke(); g.lineCap = 'butt'; g.strokeStyle = `rgba(176,156,110,${.5 * D})`; g.lineWidth = .18; g.beginPath(); g.ellipse(0, -h, R - .1, (R - .1) * e, 0, 0, Math.PI); g.stroke();
      }
    });
  }
  const pos = (s, a) => { const m = mouth(s); return [m.x + V0[0] * a, m.y + V0[1] * a - G * a * a / 2]; };      // s 时刻离开瓶口的酒，过了 a 秒在哪
  const hitX = u => pos(Math.min(u, POUR[1]) - FALL, FALL)[0];
  function stream(u) {
    const ys = surfY(u), pts = [];
    for (let i = 0; i <= 44; i++) { const a = i / 44 * .24, f = flow(u - a), [x, y] = pos(u - a, a); if (y < ys) break; const v = Math.hypot(V0[0], V0[1] + -G * a); pts.push([x, y, f > .012 ? .5 * Math.sqrt(f) * 2.0 * Math.sqrt(40 / (v + 14)) * (1 + .05 * Math.sin(a * 90 - u * 40)) : 0]); }
    const te = clamp((CAM.y - TOP - CUP.h) / (ZC - CAM.z), .1, .6), rim = CUP.R - CUP.wall;
    plane(ZC, () => { g.beginPath(); g.rect(CX - 60, -TOP - CUP.h - 60, 120, 60); g.ellipse(CX, -TOP - CUP.h, rim, rim * te, 0, 0, Math.PI); g.clip();      // 杯子的前壁挡住落进去的那一截
      let run = []; const flush = () => { if (run.length > 1) { const L = run.map(p => [p[0] - p[2], -p[1]]), Rr = run.map(p => [p[0] + p[2], -p[1]]).reverse();
        g.beginPath(); g.moveTo(...L[0]); smooth(L); smooth(Rr); g.closePath(); g.fillStyle = 'rgba(232,240,240,.93)'; g.fill();
        g.beginPath(); g.moveTo(run[0][0] + run[0][2] * .3, -run[0][1]); smooth(run.map(p => [p[0] + p[2] * .3, -p[1]])); g.strokeStyle = '#ffffff'; g.lineWidth = .26; g.lineCap = 'round'; g.stroke();
        g.beginPath(); g.moveTo(run[0][0] - run[0][2] * .55, -run[0][1]); smooth(run.map(p => [p[0] - p[2] * .55, -p[1]])); g.strokeStyle = 'rgba(120,146,176,.55)'; g.lineWidth = .16; g.stroke(); } run = []; };
      for (const p of pts) p[2] > 0 ? run.push(p) : flush(); flush();
      const f = flow(u - FALL); if (f > .05) { const x = hitX(u), e = clamp((CAM.y - ys) / (ZC - CAM.z), .1, .6); fE(x, -ys, 1.1 * Math.sqrt(f), 1.1 * e, 'rgba(255,255,255,.9)');
        for (let i = 0; i < 5; i++) { const p = fract(u * 5 + rnd(i, 111)), n = Math.floor(u * 5 + rnd(i, 111)), a = rnd(i, n) * TAU, q = p * 2.6; fC(x + Math.cos(a) * q, -ys + Math.sin(a) * q * e - 5.5 * p * (1 - p) * f, .16, 'rgba(255,255,255,.9)'); } }
      if (u > DROP && u < DROP + .22) { const [x, y] = pos(DROP, u - DROP); if (y > ys) fE(x, -y, .34, .46, '#f4f8f6'); }
    });
  }
  function bottle(u) {                              // 四合瓶。瓶口在 mouth，瓶身往右上去
    const m = mouth(u);
    plane(ZC, () => { g.translate(m.x, -m.y); g.rotate(m.a);          // 局部：瓶口在原点，瓶底在 +y（28 厘米）
      const sil = () => { g.beginPath(); g.moveTo(-1.35, 0); g.lineTo(-1.35, 7.4); g.bezierCurveTo(-1.5, 10.4, -3.9, 10.6, -3.9, 14); g.lineTo(-3.9, 28.6); g.quadraticCurveTo(-3.9, 30, -2.6, 30); g.lineTo(2.6, 30); g.quadraticCurveTo(3.9, 30, 3.9, 28.6); g.lineTo(3.9, 14); g.bezierCurveTo(3.9, 10.6, 1.5, 10.4, 1.35, 7.4); g.lineTo(1.35, 0); g.closePath(); };
      sil(); g.fillStyle = rg(-3.9, 3.9, [[0, '#2f5a4c'], [.35, '#4f8a6c'], [.7, '#2e5b49'], [1, '#1c3a34']]); g.fill();
      g.save(); sil(); g.clip();
      g.save(); g.rotate(-m.a); const lv = lerp(-4.2, -2.6, ramp(u, ...POUR)); fR(-40, lv - 40, 80, 40, 'rgba(190,226,190,.34)'); fR(-40, lv, 80, .3, 'rgba(236,250,226,.75)'); g.restore();   // 瓶里的酒面永远是平的
      fR(-3.9, 15.6, 7.8, 10.6, '#f3eee2'); fR(-3.9, 16.4, 7.8, .35, '#2c4b98'); fR(-3.9, 25, 7.8, .35, '#2c4b98'); g.strokeStyle = '#2c4b98'; g.lineWidth = .7; for (const r of [2.3, 1.05]) { g.beginPath(); g.arc(0, 20.8, r, 0, TAU); g.stroke(); }
      g.fillStyle = rg(-3.9, 3.9, [[0, 'rgba(255,255,255,.12)'], [.3, 'rgba(255,255,255,0)'], [1, 'rgba(20,24,50,.36)']]); g.fillRect(-4, 0, 8, 31); fR(-3, 12.6, .7, 16, 'rgba(255,255,255,.55)'); g.restore();
      fR(-1.6, -.1, 3.2, 1.3, '#6fa88a'); });
  }
  function smallCup(X, Z, s) {                      // 旁边两只空杯，压暗一点
    const e = clamp((CAM.y - TOP - 6) / (Z - CAM.z), .1, .6);
    plane(Z, () => { g.translate(X, -TOP); g.scale(s, s); fE(-1, .3, 6, 5.6 * e, 'rgba(78,42,26,.32)'); g.beginPath(); g.moveTo(-6, -6.5); g.quadraticCurveTo(-5.8, -2, -4.3, 0); g.ellipse(0, 0, 4.3, 4.3 * e, 0, Math.PI, 0, true); g.quadraticCurveTo(5.8, -2, 6, -6.5); g.closePath(); g.fillStyle = rg(-6, 6, [[0, '#98a2b8'], [.6, '#dcdcdc'], [1, '#a4a9b6']]); g.fill();
      g.strokeStyle = '#3b558f'; g.lineWidth = .45; g.beginPath(); g.ellipse(0, -4.8, 5.8, 5.8 * e, 0, Math.PI, 0, true); g.stroke(); fE(0, -6.5, 6, 6 * e, '#e4e4e2'); fE(0, -6.4, 5.5, 5.5 * e, '#a9b2c2'); });
  }
  function icecream(X, Y, Z, s = 1) {               // 清酒冰淇淋：纸杯里一团白，插一把小木勺
    plane(Z, () => { g.translate(X, -Y); g.scale(s, s); g.save(); g.rotate(.5); fR(2.2, -14, 1.3, 9, '#d9ab74'); g.restore();
      fE(0, -6.2, 5, 2.6, '#efe9dc'); fE(.2, -8.4, 3.9, 2.3, '#f8f4ea'); fE(0, -10.4, 2.6, 1.9, '#fffdf7'); fP([[-1.4, -11], [-.4, -13.4, 1, -13.8], [.9, -12, 1.7, -10.8]], '#fffdf7'); g.strokeStyle = 'rgba(170,166,176,.5)'; g.lineWidth = .4; for (const [y, w] of [[-7.2, 3.9], [-9.4, 2.7]]) { g.beginPath(); g.ellipse(0, y, w, 1.1, 0, .2, 2.7); g.stroke(); }
      fP([[-5, -6], [5, -6], [3.8, 1.5], [-3.8, 1.5]], rg(-5, 5, [[0, '#24386f'], [.6, '#3d5aa0'], [1, '#1f3164']])); fR(-4.9, -6.4, 9.8, 1, '#e9edf2'); });
  }

  // ---- 柜台边的人 ----
  const ZG = ZC + 40;
  function guests(u, t) {
    stand(CX + 54, 0, ZG + 8, () => person('g1', {pose: 'stand', view: 'f', t}));
    stand(CX + 22, 0, ZG, () => person('g2', {pose: 'eat', view: 'f', k: .5, t}));
    const s = smoother(ramp(u, ...SIP));             // 第二步换成 sip 姿势；现在用整个人往前倾代替
    stand(CX - 40, 0, ZG - 4, () => { g.translate(0, -80); g.rotate(.62 * s); g.translate(0, 80); person('g0', {pose: 'sip', view: 'q', k: s, t}); });
    const w = smoother(ramp(u, 4.62, 5.12)); icecream(CX + lerp(27, 13, w), lerp(103, 121, w), ZG - 14);      // 满杯停住以后才举起来，不和那一线酒抢
  }
  const pourer = (u, t) => stand(CX + 66, 0, ZC + 2, () => person('kuramoto', {pose: 'pour', view: 's', k: flow(u), t}), true);

  shot(3, {
    cam,
    draw: (u, d, t) => {
      g.translate(0, tilt(u));
      const k = move(u), low = SX(XP, ZN) < -60, bot = low ? SY(172, ZN) + 6 : H + 400;          // 布帘盖满以后，横木以下的酒藏不用画
      g.save(); g.beginPath(); g.rect(-10, -400, W + 20, bot + 400); g.clip();
      hall(u, t); steam(t, -40, 60, 640, 700, 520, 8, .18, 40); if (!low) hallFolk(u, t); rays(t); if (!low) hallNear(u, t);
      if (low) steam(t, 470, 240, 470, 260, 380, 8, .2, 60);
      if (k > 0) { fR(-10, -400, W + 20, H + 800, `rgba(34,24,44,${.22 * smoother(ramp(k, .25, .9))})`);
        const top = -tilt(u), q = g.createLinearGradient(0, top, 0, top + 520), a = .5 * smoother(ramp(k, 0, .14)); q.addColorStop(0, `rgba(34,24,44,${a})`); q.addColorStop(.45, `rgba(34,24,44,${a * .9})`); q.addColorStop(1, 'rgba(34,24,44,0)'); g.fillStyle = q; g.fillRect(-10, top, W + 20, 520); }      // 屋顶下的暗处，地名压在这里
      g.restore();
      if (CAM.x > 40) {
        partition(t); sugidama(CX + 40, 196, ZN - 16, 10);
        guests(u, t); counter(); smallCup(CX - 27, ZC + 13, .8); smallCup(CX + 27, ZC + 15, .8); cup(u, t); stream(u); bottle(u); pourer(u, t);
      }
    },
  });
})();
