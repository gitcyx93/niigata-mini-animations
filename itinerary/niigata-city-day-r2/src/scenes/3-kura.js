// ======== 分镜 3：今代司酒造。左边一间是酒藏，右边一间是试饮的柜台，中间隔着柱子和蓝布帘 ========
// 镜头先看高处的木桶，再往右、往下、往前，落到柜台前捧着的一只杯子。只走一次，不回头，也没有一刻停住
(() => {
  // ---- 时刻（进入这一镜后的秒数）----
  const MOVE = [2.5, 4.1];                         // 镜头从桶前落到柜台
  const POUR = [3.65, 4.5], DROP = 4.51;            // 酒从瓶口出来、断掉；最后一滴离开瓶口
  const SIP = [[4.4, 0, 0], [5.12, .9, .5], [5.45, 1, 0], [5.74, .92, -.55], [6.5, 0, 0]];      // 端杯、喝、放低连成一口气：[时刻, 端到几成, 那一刻的快慢]。经过嘴边时最慢
  const WARM = [5.3, 6.35];                        // 酒意上脸
  // ---- 位置（厘米）----
  const ZT = 157, TOP = 92;                        // 柜台的深度（台面正中）、台面的高度
  const ZC = 177, CX = 396, BASE = 99, Z0 = 198;   // 客人捧着的杯子：深度、横向位置、斟酒时杯底的高度；捧杯的客人站在哪
  const ZN = 227, XP = 262;                        // 布帘那道隔断的深度、隔断左头的柱子
  const DECK = 62;                                 // 酒藏里参观用的木台高度
  const HERO = {X: 128, Z: 560, R: 168, H: 640};
  // 不动又不随镜头变形的东西只画一次，存成图。范围用厘米，y 向下
  const baked = {};
  function bake(key, x, y, w, h, sc, fn) {
    let c = baked[key]; if (!c) { c = baked[key] = document.createElement('canvas'); c.width = Math.ceil(w * sc); c.height = Math.ceil(h * sc); const o = g; g = c.getContext('2d'); g.scale(sc, sc); g.translate(-x, -y); fn(); g = o; }
    g.drawImage(c, x, y, w, h);
  }
  // 横移起步占三成半、收住占六成，中间匀速；推近晚三成才开始，柱子经过时离镜头还远，扫得不猛
  // 桶前一直慢慢往前靠；到了柜台接着很慢地推近、往右让一点，正好在离开那一刻走到 STOP，带着 VOUT 的速度交给下一段路
  const VIN = [0, 0, 9], STOP = [403, 141, 70], VOUT = [3, 0, 8];
  const move = (() => { const N = 400, c = [0]; for (let i = 0; i < N; i++) { const s = (i + .5) / N, q = Math.min(1, s / .35, (1 - s) / .6); c.push(c[i] + q * q * (3 - 2 * q)); }
    return u => { const s = ramp(u, ...MOVE) * N, i = Math.min(N - 1, Math.floor(s)); return lerp(c[i], c[i + 1], s - i) / c[N]; }; })();
  const push = u => smoother((ramp(u, ...MOVE) - .3) / .7);
  let dur = DUR[3] - (LNK[3] && LNK[3].trim || 0);
  const cam = (u, d = dur) => { dur = d; const k = move(u), e = STOP.map((v, i) => v - VOUT[i] * (d - Math.min(u, d))); return [lerp(0, e[0], k), lerp(280, e[1], k), lerp(-55 + VIN[2] * u, e[2], push(u))]; };
  const tilt = u => lerp(60, -250, move(u));       // 移轴：开头微微仰，落下来以后微微俯，看得见杯口里面

  const rg = (x0, x1, st) => { const q = g.createLinearGradient(x0, 0, x1, 0); st.forEach(([p, c]) => q.addColorStop(p, c)); return q; };
  const poly = (p, c) => { g.fillStyle = c; g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); };

  let sh = 0;
  // 站着不动的人存成图（画人不随镜头变，所以哪个机位都能用）；box = [x, y, 宽, 高] 厘米
  const doll = (key, box, sc, X, Y, Z, fn, flip) => stand(X, Y, Z, () => bake(key, ...box, sc, fn), flip);
  const wink = (t, n) => fract(t / 3.1 + n * .37) < .045 ? 1 : 0;      // 眨眼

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
  const OKE = [[-560, 600, 150, 590, 4, .6], [-228, 575, 156, 604, 7, .8], [HERO.X, HERO.Z, HERO.R, HERO.H, 2, 1.25], [500, 580, 160, 625, 9, 1.1], [850, 600, 160, 600, 5, .8]];      // X Z 半径 高 编号 受光
  const skins = {};
  function staves(X, R, H, seed, light) {          // 桶板、水痕、明暗先画成一张图，再当颜色用：每只桶只填一次
    let c = skins[seed]; const w = R * 2 + 8, h = H + 140;
    if (!c) { c = skins[seed] = document.createElement('canvas'); c.width = Math.round(w * 2); c.height = Math.round(h * 2); const o = g; g = c.getContext('2d'); g.scale(2, 2); g.translate(w / 2, 0);
      const n = 23; let a = 0; const cut = [0]; for (let i = 0; i < n; i++) { a += .7 + .6 * rnd(seed, i); cut.push(a); }
      const at = i => -Math.cos(cut[i] / a * Math.PI) * (R + 2);
      for (let i = 0; i < n; i++) { const x0 = i ? at(i) : -w / 2, x1 = i < n - 1 ? at(i + 1) : w / 2, b = STAVE[Math.floor(rnd(seed + 3, i) * 6)], m = shade(clamp((at(i) + at(i + 1)) / 4 / R + .5), light); fR(x0, 0, x1 - x0 + .6, h, `rgb(${b.map((v, k) => Math.min(255, Math.round(v * m[k]))).join(',')})`); }
      for (let i = 1; i < n; i++) fR(at(i) - .55, 0, 1.1, h, 'rgba(82,48,26,.35)');
      for (let i = 0; i < 7; i++) fE(-Math.cos(.6 + rnd(seed + 5, i) * 1.9) * R, h - 40 - H * (.25 + .5 * rnd(seed + 6, i)), 5 + 7 * rnd(seed, i + 30), 40 + 50 * rnd(seed, i + 40), 'rgba(104,62,34,.10)');
      g.fillStyle = vg(100, h, 'rgba(40,28,44,.06)', 'rgba(40,28,44,.40)'); g.fillRect(-w / 2, 0, w, h); g = o; }
    const p = g.createPattern(c, 'no-repeat'); p.setTransform(new DOMMatrix([.5, 0, 0, .5, X - w / 2, 40 - h])); return p;
  }
  function oke(X, Z, R, H, seed, light = 1) {      // 杉木大桶：竖的桶板，竹编的箍。每块桶板自己有明暗，不用裁切，画得快
    if (Math.abs(SX(X, Z) - W / 2) > W / 2 + R * 1.1 * kZ(Z)) return;
    plane(Z, () => { for (const dx of [-.62, 0, .62]) fR(X + dx * R - 17, -26, 34, 26, '#4b3527'); });
    drum(X, Z, R * .93, R, 22, H, ({arc, body, ry, rad}) => {
      body(); g.fillStyle = staves(X, R, H, seed, light); g.fill();
      const hoop = rg(X - R, X + R, [[0, '#5e4428'], [.28, '#a77f43'], [.74, '#e6c37a'], [1, '#5e4428']]); g.lineCap = 'butt';
      for (const f of [.07, .13, .33, .56, .8, .93]) { const h = lerp(22, H, f), r = rad(h) + 2;
        g.strokeStyle = 'rgba(52,28,20,.35)'; g.lineWidth = 11; g.beginPath(); arc(h - 5, r); g.stroke(); g.strokeStyle = hoop; g.beginPath(); arc(h, r); g.stroke();
        g.strokeStyle = 'rgba(84,54,24,.34)'; g.lineWidth = 2; g.beginPath(); for (let i = 1; i < 44; i++) { const th = i / 44 * Math.PI, x = X - Math.cos(th) * r, y = -h + Math.sin(th) * ry(h, r); g.moveTo(x - 1.6, y - 4); g.lineTo(x + 1.6, y + 4); } g.stroke(); }
      g.strokeStyle = rg(X - R, X + R, [[0, '#5b4132'], [.6, '#c99a69'], [.78, '#f3d3a0'], [1, '#7a563c']]); g.lineWidth = 6; g.beginPath(); arc(H, R); g.stroke();
    });
  }
  function tank(X, Z, R, H, seed) {                // 后排的珐琅酒罐，多半被大桶挡住，弧度取镜头半路上的
    if (Math.abs(SX(X, Z) - W / 2) > W / 2 + R * 1.1 * kZ(Z)) return;
    plane(Z, () => { g.translate(X, 0); bake('tank' + seed, -R - 4, -H - 40, R * 2 + 8, H + 44, 1.4, () => {
      for (const dx of [-.7, .7]) fR(dx * R - 6, -46, 12, 46, '#2b3348');
      const arc = (h, back) => { const e = R * (210 - h) / 880 * .72; g.ellipse(0, -h, R, Math.abs(e), 0, back ? 0 : Math.PI, back ? Math.PI : 0, back ? e < 0 : e > 0); };
      g.beginPath(); arc(H); arc(40, true); g.closePath(); g.fillStyle = rg(-R, R, [[0, '#33415f'], [.3, '#5d7192'], [.7, '#9fb2c6'], [.8, '#c9d6de'], [.9, '#8497b0'], [1, '#43526f']]); g.fill();
      g.strokeStyle = 'rgba(38,50,80,.38)'; g.lineWidth = 3; for (const f of [.3, .62, .9]) { g.beginPath(); arc(lerp(40, H, f)); g.stroke(); }
      fE(-R * .1, -H * .3, 15, 17, '#2c3a59'); fE(-R * .1, -H * .3, 11, 13, '#7688a4'); fR(R * .55, -H * .86, 4, H * .62, 'rgba(230,240,246,.55)'); }); });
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
  function rays(t, dust) {
    g.globalCompositeOperation = 'lighter';
    if (!baked.ray) { const c = baked.ray = document.createElement('canvas'); c.width = 96; c.height = 256; const x = c.getContext('2d'), im = x.createImageData(96, 256);
      for (let j = 0; j < 256; j++) for (let i = 0; i < 96; i++) { const f = (i + .5) / 96, q = (j + .5) / 256, e = smoother(ramp(f, 0, .3)) * smoother(ramp(1 - f, 0, .22)), st = .82 + .18 * Math.sin(f * 21) * Math.sin(f * 9 + 1), k = (j * 96 + i) * 4; im.data[k] = 255; im.data[k + 1] = lerp(222, 204, q); im.data[k + 2] = lerp(178, 146, q); im.data[k + 3] = 255 * .46 * e * st * Math.pow(1 - q, .8) * smoother(ramp(q, 0, .07)); }
      x.putImageData(im, 0, 0); }
    for (const r of RAY) { const A = rayEdge(r, -.12, 0), Bq = rayEdge(r, 1.12, 0), C = rayEdge(r, 1.12, 1), D = rayEdge(r, -.12, 1); if (Math.min(A[0], D[0]) > W || Math.max(Bq[0], C[0]) < 0) continue;
      const w = ((Bq[0] - A[0]) + (C[0] - D[0])) / 2, xm = (A[0] + Bq[0] - w) / 2, xb = (D[0] + C[0] - w) / 2; g.save(); g.transform(w / 96, 0, (xb - xm) / 256, (D[1] - A[1]) / 256, xm, A[1]); g.drawImage(baked.ray, 0, 0); g.restore(); }
    if (dust) for (let i = 0; i < 70; i++) { const r = RAY[i % 2], q = fract(rnd(i, 1) + t * (.006 + .012 * rnd(i, 2))), f = .08 + .84 * fract(rnd(i, 3) + .02 * Math.sin(t * .7 + i)), [x, y] = rayEdge(r, f, q), s = 1.2 + 2.2 * rnd(i, 4);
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
    plane(980, () => bake('wall', -1500, -820, 3300, 820, .7, () => { g.fillStyle = vg(-820, 0, '#6d5148', '#a07a5c'); g.fillRect(-1500, -820, 3300, 820);
      for (let x = -1440; x < 1800; x += 190) fR(x, -820, 20, 820, '#4c3533'); fR(-1500, -330, 3300, 20, '#4c3533'); fR(-1500, -610, 3300, 20, '#4c3533'); }));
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
    for (const o of OKE) { const hid = CAM.x > 40 && SX(o[0] - o[2], o[1]) > SX(XP, ZN); if (hid) { g.save(); g.beginPath(); g.rect(-10, -400, W + 20, SY(172, ZN) + 406); g.clip(); } oke(...o); if (hid) g.restore(); }      // 布帘后面那半截不画
    // 靠在桶上的梯子
    plane(HERO.Z - 60, () => { const a = [262, 0], b = [214, 560]; for (const o of [0, 34]) fP([[a[0] + o, -a[1]], [b[0] + o, -b[1]]], '#8c623f', true, 7); for (let i = 1; i < 14; i++) { const q = i / 14, x = lerp(a[0], b[0], q), y = -lerp(a[1], b[1], q); fP([[x, y], [x + 34, y]], '#a97a50', true, 5); } });
    log(420, 800, 46, -900, 1100, 5.2);
    // 参观的木台，人站在上面看桶
    plane(478, () => { fR(-176, -DECK, 270, DECK, '#3a2a30'); for (const x of [-170, -90, -10, 80]) fR(x, -DECK, 10, DECK, '#6f4d38'); });
    quad([[-180, DECK, 478], [98, DECK, 478], [98, DECK, 420], [-180, DECK, 420]], '#b98658'); plane(420, () => { fR(-180, -DECK, 278, 9, '#8d6040'); for (let i = 0; i < 3; i++) { fR(98 + i * 20, -DECK + 17 + i * 16, 24, 6, '#a87850'); } });
  }
  // 讲完，讲解的人把手转向右边的柜台，红毛衣跟着看过去，镜头再动身
  const LOOK = [-.2, 1], TURN = [1.5, 2.4], STEP = 26, MORE = 16, FOLK = (() => {                  // 讲解的人抬手指着桶，三位客人仰头看
    const up = v => smoother(ramp(v, .3, .95)), look = v => 10 + 20 * smoother(ramp(v, .55, 1.15));
    return [[-122, 4, 'g2', v => ({pose: 'photo', view: 'qb', aim: 34, k: up(v - .1), indoor: 1})], [-68, 0, 'g0', (v, w) => ({pose: 'stand', view: 'qb', headYaw: lerp(78, 92, w), headPitch: lerp(look(v), 2, w), indoor: 1})],
      [-16, 6, 'g1', v => ({pose: 'stand', view: 'qb', headYaw: 82, headPitch: look(v - .12), indoor: 1})], [52, 0, 'kuramoto', (v, w) => ({pose: 'point', view: 'q', aim: lerp(48, 6, w), headYaw: lerp(4, 30, w), headPitch: 6, face: 'smile', k: d => up(v + d)})]];
  })();
  const folk = (n, m, who, f) => () => person(who, f(.28 + n / STEP * 1.02, smoother(m / MORE)));
  function hallFolk(u) { const n = Math.round(ramp(u, ...LOOK) * STEP), m = Math.round(ramp(u, ...TURN) * MORE);
    for (const [x, dz, who, f] of FOLK) { const w = f.length > 1 ? m : 0; doll('hall' + who + (n + w), [-46, -205, 110, 212], 2.4, x, DECK, 448 + dz, folk(n, w, who, f)); } }
  function hallNear(u, t) {
    // 近处一桶刚蒸好的米，热气从这里上来
    gEll(-118, 256, 100, 70, 'rgba(34,22,34,.42)'); gEll(164, 326, 84, 40, 'rgba(34,22,34,.38)');
    drum(-128, 250, 74, 80, 0, 118, ({X, arc, body, ry}) => {
      body(); g.fillStyle = rg(X - 80, X + 80, [[0, '#4a3231'], [.4, '#9a6d49'], [.75, '#d3a26c'], [1, '#6a4938']]); g.fill();
      g.strokeStyle = 'rgba(70,40,26,.4)'; g.lineWidth = 1.2; for (let i = 1; i < 14; i++) { const c = -Math.cos(i / 14 * Math.PI); g.beginPath(); g.moveTo(X + c * 80, -118); g.lineTo(X + c * 74, Math.sin(i / 14 * Math.PI) * Math.abs(ry(0, 74))); g.stroke(); }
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
  // 帘子受的风：平时很轻，镜头和人带过来一阵，从左到右晚半拍传过去，荡两下慢慢收
  const sway = (u, t, i) => { const s = Math.max(0, u - 3.35 - i * .11); return .1 + .07 * Math.sin(t * 1.1 + i * 1.3) + .6 * Math.exp(-1.5 * s) * Math.sin(4.2 * s); };
  function partition(u, t) {
    const top = 172;
    plane(ZN, () => {
      const pw = 61;
      for (let i = 0; i < 12; i++) { const x = XP + 10 + i * pw; if (SX(x + pw, ZN) < -20 || SX(x, ZN) > W + 20) continue; const x1 = x + pw - 1.6;
        fR(x - 2, -top, 6, top, '#2b2430'); fR(x1 - 3, -top, 6, top, '#2b2430');
        cloth(x, -top, pw - 1.6, top - 12, {t, seed: 31 + i, wind: T => sway(T - CUT[3], T, i), cols: ['#16244e', '#1f3268', '#2c4585']}); }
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
  const ZF = ZT + 27, ZB = ZT - 27, XE = 306;       // 台面里沿、外沿、左头
  function counter(u, t) {
    quad([[XE, TOP, ZF], [1100, TOP, ZF], [1100, TOP, ZB], [XE, TOP, ZB]], '#c99a69');
    for (let i = 0; i < 15; i++) { const z = lerp(ZF, ZB, (i + .3 + .5 * rnd(i, 101)) / 15), w = .25 + .5 * rnd(i, 102), a = XE + 200 * rnd(i, 103) * (i % 3 ? 1 : 0); quad([[a, TOP, z], [a + 180 + 300 * rnd(i, 104), TOP, z - .8], [1100, TOP, z - w], [a + 60, TOP, z - w]], i % 2 ? 'rgba(126,78,44,.20)' : 'rgba(246,212,160,.20)'); }
    // 杯子周围落着一片光
    g.save(); g.beginPath(); const e = [[XE, ZF], [1100, ZF], [1100, ZB], [XE, ZB]]; e.forEach(([x, z], i) => i ? g.lineTo(SX(x, z), SY(TOP, z)) : g.moveTo(SX(x, z), SY(TOP, z))); g.clip();
    const k = kZ(ZT); g.globalCompositeOperation = 'lighter'; glowAt([255, 236, 204], .26, SX(CX, ZT), SY(TOP, ZT + 14), 40 * k, 20 * k, 1.7); g.globalCompositeOperation = 'source-over'; g.restore();
    plane(ZB, () => { g.fillStyle = vg(-TOP, -TOP + 5.5, '#b07c4d', '#6d4731'); g.fillRect(XE, -TOP, 800, 5.5); fR(XE, -TOP, 800, .5, '#f0c890');
      fR(XE, -TOP + 5.5, 800, 90, '#141d40');
      const wave = () => { g.strokeStyle = 'rgba(226,232,240,.34)'; g.lineWidth = .55; g.beginPath(); for (let j = 0; j < 6; j++) for (const r of [6.4, 4.2, 2]) { g.moveTo(7 + j * 14.4 - r, 9); g.arc(7 + j * 14.4, 9, r, Math.PI, TAU); } g.stroke(); };      // 青海波
      for (let i = 0; i < 4; i++) { const x = XE + 6 + i * 87; if (SX(x + 87, ZB) > -20 && SX(x, ZB) < W + 20) cloth(x, -TOP + 5.5, 86.4, 80, {t, seed: 61, wind: T => .8 * sway(T - CUT[3], T, i * 1.5), cols: ['#182650', '#233870', '#2f4a8c'], paint: wave}); }
      fR(XE - 1, -TOP + 5.5, 7, 90, '#5a3d30'); });
  }

  // ---- 酒：流、杯里的水面、满了以后微微鼓起。全部由时间直接算出 ----
  const CUP = {R: 7.7, r: 5.5, h: 7.6, wall: .5, floor: .8}, G = 981;
  const flow = u => smoother(ramp(u, POUR[0], POUR[0] + .3)) * (1 - smoother(ramp(u, POUR[1] - .32, POUR[1])));      // 瓶口此刻出多少（0–1）
  const mouth = u => { const o = smoother(ramp(u, POUR[0] - .45, POUR[0] + .1)) * (1 - smoother(ramp(u, POUR[1] - .1, POUR[1] + .34))); const a = lerp(-.34, -1.80, o), P = [CX + 4.6 + 19 * .974 + 9 * (1 - o), BASE + 22 + 19 * .227 - 7.5 * (1 - o)]; return {x: P[0] + 19 * Math.sin(a), y: P[1] + 19 * Math.cos(a) + 1.5 * (1 - o), a, P: [P[0], P[1] + 1.5 * (1 - o)]}; };   // 瓶口的位置，瓶子的倾角
  const V0 = [-22, -14], FALL = .155;                // 出口速度（厘米/秒）；从瓶口落到杯里大约多久
  const inner = h => lerp(CUP.r, CUP.R, h / CUP.h) - CUP.wall;
  const FULL = .8;                                  // 斟到八分：要端起来喝，不能平口
  const N = 240, LV = (() => { const v = [0], q = [0]; for (let i = 1; i <= N; i++) { const r = inner(CUP.floor + (CUP.h - CUP.floor) * i / N); v.push(v[i - 1] + r * r); q.push(q[i - 1] + flow(lerp(POUR[0], POUR[1], i / N))); } return {v, q}; })();   // 杯子越往上越宽，所以同样的流量，水面越升越慢
  const lvl = u => { const s = clamp((u - FALL - POUR[0]) / (POUR[1] - POUR[0])) * N, i = Math.min(N - 1, Math.floor(s)), V = lerp(LV.q[i], LV.q[i + 1], s - i) / LV.q[N] * LV.v[N * FULL]; let j = 0; while (j < N && LV.v[j + 1] < V) j++; return j >= N ? 1 : (j + clamp((V - LV.v[j]) / (LV.v[j + 1] - LV.v[j]))) / N; };
  const surfY = u => BASE + CUP.floor + (CUP.h - CUP.floor) * lvl(u);

  function cup(u, e, L) {                           // 原点在杯底正中。e 看杯口有多俯，L 酒有多满
      const {R, r, h, wall, floor} = CUP;
      // 杯身
      g.beginPath(); g.moveTo(-R, -h); g.quadraticCurveTo(-R * .97, -h * .3, -r, 0); g.ellipse(0, 0, r, r * e, 0, Math.PI, 0, true); g.quadraticCurveTo(R * .97, -h * .3, R, -h); g.closePath();
      g.fillStyle = rg(-R, R, [[0, '#a9b4c9'], [.25, '#dfe4ea'], [.62, '#ffffff'], [.85, '#f3efe8'], [1, '#c4c8d2']]); g.fill();
      g.fillStyle = vg(-h, r * e, 'rgba(255,255,255,0)', 'rgba(120,112,140,.30)'); g.fill();
      for (const [y, w] of [[-h * .74, .5], [-h * .62, .2]]) { const q = lerp(r, R, Math.pow(-y / h, .7)) * 1.0; g.strokeStyle = '#2c4b98'; g.lineWidth = w; g.beginPath(); g.ellipse(0, y, q, q * e, 0, Math.PI, 0, true); g.stroke(); }
      // 杯口和里面
      fE(0, -h, R, R * e, '#ffffff'); const ri = R - wall, ys = floor + (h - floor) * L, rs = inner(ys);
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
  }
  const pos = (s, a) => { const m = mouth(s); return [m.x + V0[0] * a, m.y + V0[1] * a - G * a * a / 2]; };      // s 时刻离开瓶口的酒，过了 a 秒在哪
  const hitX = u => pos(Math.min(u, POUR[1]) - FALL, FALL)[0];
  function stream(u) {
    const ys = surfY(u), pts = [];
    for (let i = 0; i <= 44; i++) { const a = i / 44 * .24, f = flow(u - a), [x, y] = pos(u - a, a); if (y < ys) break; const v = Math.hypot(V0[0], V0[1] + -G * a); pts.push([x, y, f > .012 ? .5 * Math.sqrt(f) * 2.0 * Math.sqrt(40 / (v + 14)) * (1 + .05 * Math.sin(a * 90 - u * 40)) : 0]); }
    const te = clamp((CAM.y - BASE - CUP.h) / (ZC - CAM.z), .1, .6), rim = CUP.R - CUP.wall;
    plane(ZC, () => { g.beginPath(); g.rect(CX - 60, -BASE - CUP.h - 60, 120, 60); g.ellipse(CX, -BASE - CUP.h, rim, rim * te, 0, 0, Math.PI); g.clip();      // 杯子的前壁挡住落进去的那一截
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
  function bottle(u) {                              // 四合瓶。原点在握瓶的手心，瓶口离手心 19 厘米，正好落在 mouth
    const m = mouth(u);
    g.save(); g.rotate(m.a); g.translate(0, -19); {      // 局部：瓶口在原点，瓶底在 +y
      const sil = () => { g.beginPath(); g.moveTo(-1.35, 0); g.lineTo(-1.35, 7.4); g.bezierCurveTo(-1.5, 10.4, -3.9, 10.6, -3.9, 14); g.lineTo(-3.9, 28.6); g.quadraticCurveTo(-3.9, 30, -2.6, 30); g.lineTo(2.6, 30); g.quadraticCurveTo(3.9, 30, 3.9, 28.6); g.lineTo(3.9, 14); g.bezierCurveTo(3.9, 10.6, 1.5, 10.4, 1.35, 7.4); g.lineTo(1.35, 0); g.closePath(); };
      sil(); g.fillStyle = rg(-3.9, 3.9, [[0, '#2f5a4c'], [.35, '#4f8a6c'], [.7, '#2e5b49'], [1, '#1c3a34']]); g.fill();
      g.save(); sil(); g.clip();
      g.save(); g.rotate(-m.a); const lv = lerp(-4.2, -2.6, ramp(u, ...POUR)); fR(-40, lv - 40, 80, 40, 'rgba(190,226,190,.34)'); fR(-40, lv, 80, .3, 'rgba(236,250,226,.75)'); g.restore();   // 瓶里的酒面永远是平的
      fR(-3.9, 15.6, 7.8, 10.6, '#f3eee2'); fR(-3.9, 16.4, 7.8, .35, '#2c4b98'); fR(-3.9, 25, 7.8, .35, '#2c4b98'); g.strokeStyle = '#2c4b98'; g.lineWidth = .7; for (const r of [2.3, 1.05]) { g.beginPath(); g.arc(0, 20.8, r, 0, TAU); g.stroke(); }
      g.fillStyle = rg(-3.9, 3.9, [[0, 'rgba(255,255,255,.12)'], [.3, 'rgba(255,255,255,0)'], [1, 'rgba(20,24,50,.36)']]); g.fillRect(-4, 0, 8, 31); fR(-3, 12.6, .7, 16, 'rgba(255,255,255,.55)'); g.restore();
      fR(-1.6, -.1, 3.2, 1.3, '#6fa88a'); } g.restore();
  }
  function smallCup(X, Z, s) {                      // 旁边两只空杯，压暗一点
    const e = clamp((CAM.y - TOP - 6) / (Z - CAM.z), .1, .6);
    plane(Z, () => { g.translate(X, -TOP); g.scale(s, s); fE(-1, .3, 6, 5.6 * e, 'rgba(78,42,26,.32)'); g.beginPath(); g.moveTo(-6, -6.5); g.quadraticCurveTo(-5.8, -2, -4.3, 0); g.ellipse(0, 0, 4.3, 4.3 * e, 0, Math.PI, 0, true); g.quadraticCurveTo(5.8, -2, 6, -6.5); g.closePath(); g.fillStyle = rg(-6, 6, [[0, '#98a2b8'], [.6, '#dcdcdc'], [1, '#a4a9b6']]); g.fill();
      g.strokeStyle = '#3b558f'; g.lineWidth = .45; g.beginPath(); g.ellipse(0, -4.8, 5.8, 5.8 * e, 0, Math.PI, 0, true); g.stroke(); fE(0, -6.5, 6, 6 * e, '#e4e4e2'); fE(0, -6.4, 5.5, 5.5 * e, '#a9b2c2'); });
  }
  function icecream() {                             // 清酒冰淇淋：纸杯里一团白，插一把小木勺。原点在手心
    g.save(); g.translate(0, 1); { g.save(); g.rotate(.5); fR(2.2, -14, 1.3, 9, '#b98a62'); g.restore();
      fE(0, -6.2, 5, 2.6, '#c9bfc0'); fE(.2, -8.4, 3.9, 2.3, '#d6cdca'); fE(0, -10.4, 2.6, 1.9, '#e0d8d3'); fP([[-1.4, -11], [-.4, -13.4, 1, -13.8], [.9, -12, 1.7, -10.8]], '#e0d8d3'); g.strokeStyle = 'rgba(170,166,176,.5)'; g.lineWidth = .4; for (const [y, w] of [[-7.2, 3.9], [-9.4, 2.7]]) { g.beginPath(); g.ellipse(0, y, w, 1.1, 0, .2, 2.7); g.stroke(); }
      fP([[-5, -6], [5, -6], [3.8, 1.5], [-3.8, 1.5]], rg(-5, 5, [[0, '#22315f'], [.6, '#36497f'], [1, '#1d2a55']])); fR(-4.9, -6.4, 9.8, 1, '#bfc0cc'); } g.restore();
  }

  // ---- 柜台边的人。都看着杯子；脸往暖暗里压一点，不比杯子亮 ----
  const ZG = ZT + 58, ZK = ZT + 31, DIM = '#6b3a4e';
  // 杯子那一层上的点，落到深度 Z 上是哪里。倒完酒以后按那一刻的机位算，手和瓶子不再跟着镜头改样子
  const onto = (u, X, Y, Z) => { const [x, y, z] = cam(Math.min(u, POUR[1] + .4)), q = (Z - z) / (ZC - z); return [x + (X - x) * q, y + (Y - y) * q, q]; };
  const sipAt = u => { let i = 0; if (u <= SIP[0][0] || u >= SIP[4][0]) return 0; while (u > SIP[i + 1][0]) i++; const [a, p, m] = SIP[i], [b, q, n] = SIP[i + 1], h = b - a, x = (u - a) / h, x2 = x * x, x3 = x2 * x; return clamp((2 * x3 - 3 * x2 + 1) * p + (x3 - 2 * x2 + x) * h * m + (3 * x2 - 2 * x3) * q + (x3 - x2) * h * n); };
  function guests(u, t) {
    const b1 = wink(t, 1), b2 = wink(t, 2);
    doll('g1' + b1, [-48, -205, 100, 150], 8, CX - 49, 0, ZG + 6, () => person('g1', {pose: 'stand', view: 'q', headYaw: 42, headPitch: -20, indoor: 1, blink: b1, tone: [DIM, .13]}));
    // 黄开衫从头到尾把冰淇淋拿在胸前不动；冰淇淋压暗，亮处留给酒
    doll('g2' + b2, [-48, -190, 96, 135], 8, CX + 21, 0, ZG, () => person('g2', {pose: 'stand', view: 'f', headYaw: -20, headPitch: -20, face: 'calm', indoor: 1, blink: b2, tone: [DIM, .13], hold: icecream, reach: [-6, -114]}));
  }
  // 红毛衣的客人：两手捧着杯子接酒，端到嘴边喝一口，再放低。杯子一直在手里，跟着手走
  const GRIP = [[-5.4, 0, -1.8, 2.6], [-1.8, 0, -1.7, 3.5], ...[0, 1, 2, 3].map(i => [-1.4, -2.95 + i * 2, 2.5 - Math.abs(i - 1.3) * .5, 1.15])];      // 握东西的手的轮廓，和 people.js 里画的一样：[起, 高低, 止, 半径]
  let pad = null;
  function once(x, y, w, h, fn) {                   // 画一次、贴两次：按屏幕上的大小画到一张小画布上，返回贴回原处的函数。范围用厘米
    const m = g.getTransform(), X0 = Math.max(0, Math.floor(m.a * x + m.e)), Y0 = Math.max(0, Math.floor(m.d * y + m.f)), X1 = Math.min(g.canvas.width, Math.ceil(m.a * (x + w) + m.e)), Y1 = Math.min(g.canvas.height, Math.ceil(m.d * (y + h) + m.f)), a = X1 - X0, b = Y1 - Y0;
    if (a <= 0 || b <= 0) return () => {};
    if (!pad) pad = document.createElement('canvas'); if (pad.width < a || pad.height < b) { pad.width = Math.max(pad.width, a); pad.height = Math.max(pad.height, b); }
    const o = g; g = pad.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, pad.width, pad.height); g.setTransform(m.a, m.b, m.c, m.d, m.e - X0, m.f - Y0); g.save(); try { fn(); } finally { g.restore(); g = o; }
    return () => { g.save(); g.setTransform(1, 0, 0, 1, X0, Y0); g.drawImage(pad, 0, 0, a, b, 0, 0, a, b); g.restore(); };
  }
  function sipper(u, t) {
    const k = sipAt(u), top = SIP[2][0], done = u > top && k < .74, X = CX - 13;
    const [cx, cy, q] = onto(u, CX, BASE + CUP.h * .5, Z0);
    const o = {pose: 'sip', item: 'bowl', k, yaw: 34, headYaw: 36, headPitch: lerp(-18, 8, k), from: [cx - X, -cy], indoor: 1, hat: false, tone: [DIM, .1], face: done ? 'laugh' : 'smile', blush: smoother(ramp(u, ...WARM)), blink: done ? 0 : u > top ? 1 : Math.max(wink(t, 5), smoother(ramp(k, .75, .95)))};
    const hy = -personHand('g0', o, 'item')[1], e = clamp((CAM.y - hy - 4) / (ZC - CAM.z), .05, .6), L = lvl(u) - .3 * smoother(ramp(u, SIP[1][0], SIP[3][0]));
    // 先画人，再画杯子，最后把两只手盖回杯子上：杯子在袖子前面、手指后面
    let tl = 0; o.hold = ({tilt}) => { tl = tilt; };
    const hands = ['r', 'l'].map(f => [f, personHand('g0', o, f)]), it = personHand('g0', o, 'item');
    stand(X, 0, Z0, () => { const guest = once(-48, -190, 96, 115, () => person('g0', o)); guest();
      g.save(); g.translate(it[0], it[1]); g.scale(q, q); g.rotate(tl); g.translate(0, CUP.h * .5); cup(u, e, L); g.restore();
      g.save(); g.translate(it[0], it[1]); g.scale(q, q); g.rotate(tl); g.beginPath(); g.moveTo(-CUP.R - .3, -CUP.h * .5 - 1); g.lineTo(CUP.R + .3, -CUP.h * .5 - 1); g.lineTo(CUP.r + 1.3, CUP.h * .5 + 1); g.lineTo(-CUP.r - 1.3, CUP.h * .5 + 1); g.closePath(); g.restore(); g.clip();
      g.beginPath(); for (const [f, [x, y]] of hands) { g.save(); g.translate(x, y); g.rotate(personHandAngle('g0', o, f)); g.scale(.8, .8); g.translate(-.5, 0); for (const [x0, y0, x1, r] of GRIP) { g.moveTo(x0, y0 - r); g.lineTo(x1, y0 - r); g.arc(x1, y0, r, -Math.PI / 2, Math.PI / 2); g.lineTo(x0, y0 + r); g.arc(x0, y0, r, Math.PI / 2, Math.PI * 1.5); g.closePath(); } g.restore(); }
      g.clip(); guest(); });
  }
  function pourer(u, t) {                           // 藏元：站在柜台里面，右手握着瓶身，瓶子画在他手里
    const m = mouth(u), [px, py, q] = onto(u, m.P[0], m.P[1], ZK), X = CX + 60, yE = SY(TOP, ZF), b = wink(t, 4);
    const him = () => person('kuramoto', {pose: 'pour', view: 'q', k: flow(u), headYaw: 40, headPitch: -20, blink: b, tone: [DIM, .08], reach: [X - px, -py], hold: () => { g.scale(-q, q); bottle(u); }});
    g.save(); g.beginPath(); g.rect(-10, -800, W + 20, yE + 800); g.clip();
    if (u > POUR[1] + .4) doll('kura' + b, [-46, -205, 110, 140], 9, X, 0, ZK, him, true); else stand(X, 0, ZK, him, true); g.restore();
  }
  let ready = false;
  function prepare() {                              // 第一次画之前把图都存好，播放时不顿
    ready = true; for (const [X, , R, H, seed, light] of OKE) staves(X, R, H, seed, light);
    const o = g, c = document.createElement('canvas'); c.width = c.height = 8; g = c.getContext('2d');
    for (const [, , who, f] of FOLK) for (let n = 0; n <= STEP + (f.length > 1 ? MORE : 0); n++) bake('hall' + who + n, -46, -205, 110, 212, 2.4, folk(Math.min(n, STEP), Math.max(0, n - STEP), who, f));
    guests(5, 0); g = o;
  }

  shot(3, {
    cam, vin: VIN, vout: VOUT, ball: sugidama,
    moments: d => {
      const hit = s => s + firstAt(a => surfY(s + a) - pos(s, a)[1], 0, 0, .5);                            // s 秒离开瓶口的酒，第几秒碰到杯里的水面
      const on = firstAt(sipAt, LIP, 0, d);
      return [['pour', '酒从瓶口出来，到断', ...POUR], ['pour_in_cup', '酒落进杯里，到断', ...POUR.map(hit)], ['last_drop', '最后一滴离开瓶口，到落进杯里', DROP, hit(DROP)], ['sake_sip', '酒杯碰到嘴边，到离开', on, firstAt(u => -sipAt(u), -LIP, SIP[2][0], d)]];
    },
    hall: (u, t) => { if (!ready) prepare(); hall(u, t); steam(t, -40, 60, 640, 700, 520, 8, .18, 40); hallFolk(u); rays(t, true); hallNear(u, t); },      // 从门外走进来的那段路要用：开头这一间
    draw: (u, d, t) => {
      if (!ready) prepare();
      const k = move(u), low = SX(XP, ZN) < -60, bot = low ? SY(172, ZN) + 6 : H + 400;          // 布帘盖满以后，横木以下的酒藏不用画
      sh = tilt(u); g.translate(0, sh);
      const back = () => { g.save(); g.beginPath(); g.rect(-10, -400, W + 20, bot + 400); g.clip();
        hall(u, t); if (!low) { steam(t, -40, 60, 640, 700, 520, 8, .18, 40); hallFolk(u); } rays(t, !low); if (!low) hallNear(u, t);
        if (k > 0) { fR(-10, -400, W + 20, H + 800, `rgba(34,24,44,${.22 * smoother(ramp(k, .25, .9))})`);
          const top = -sh, q = g.createLinearGradient(0, top, 0, top + 520), a = .5 * smoother(ramp(k, 0, .14)); q.addColorStop(0, `rgba(34,24,44,${a})`); q.addColorStop(.45, `rgba(34,24,44,${a * .9})`); q.addColorStop(1, 'rgba(34,24,44,0)'); g.fillStyle = q; g.fillRect(-10, top, W + 20, 520); }      // 屋顶下的暗处，地名压在这里
        g.restore(); };
      back();
      if (CAM.x < 40) return;
      if (low) steam(t, 470, 300, 470, 260, 380, 6, .10, 60);
      g.save(); if (SX(XE, ZB) < 0) { g.beginPath(); g.rect(-10, -400, W + 20, SY(TOP, ZF) + 402); g.clip(); } partition(u, t); g.restore();      // 柜台挡住的下半截不画
      sugidama(CX + 40, 196, ZN - 16, 10);
      guests(u, t); sipper(u, t); stream(u); pourer(u, t);
      counter(u, t); smallCup(CX + 29, ZT + 15, .8); smallCup(CX - 24, ZT + 12, .8);
    },
  });
})();
