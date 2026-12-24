// ======== 0→1 坐巴士到古町 ========
// 一台镜头跟着巴士往右走：酒店和雪山滑出去，换成雪盖的田，再进老街；车在一家料理屋前停下，镜头升到二楼窗前，微微仰着，
// 等车出了画，纸窗拉开，镜头一口气跟进去，一边俯下来，落到膳前。同一批人不会车里、楼上同时看见。车速最高约每小时 75 公里，往前走全程只有一次。
// 坐标用第 0 镜的世界。第 1 镜的座敷摆在这个世界里：(X, Y, Z) = 座敷的 (x + D, y + FL, z + F)。
(() => {
  const LEN = 4.8, STOP = 3.4, F = 1330, FL = 330, TOWN = 2560, D = TOWN + 1665;             // F：街边那排房子的门面有多深；FL：二楼的地板多高；D：窗的正中；STOP：车第几秒停稳
  const WIN = {x: 165, y0: 18, y1: 214};                                   // 二楼的窗，用座敷的坐标
  const rr = (x, y, w, h, r, c) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
  // 雪堆的底边化进地里，不留一条平直的线。y 往下到底，慢慢没有
  const feather = (fn, x0, x1, y) => { fn(); const q = g.createLinearGradient(0, y, 0, 6); q.addColorStop(0, 'rgba(0,0,0,0)'); q.addColorStop(.85, '#000'); g.globalCompositeOperation = 'destination-out'; g.fillStyle = q; g.fillRect(x0 - 40, y, x1 - x0 + 80, 60); g.globalCompositeOperation = 'source-over'; };
  const S0 = () => SCN[0], mv = (s, a, b) => smoother((s - a) / (b - a));
  // 车开了多远：慢慢起步，匀着开，慢慢停。速度积分成一张表
  const RUN = (() => { const n = 640, v = s => mv(s, 0, 1) * (1 - mv(s, STOP - 1.5, STOP)), a = [0]; for (let i = 1; i <= n; i++) a.push(a[i - 1] + v((i - .5) / 100)); return s => { const x = clamp(s * 100, 0, n - 1), i = Math.floor(x); return lerp(a[i], a[i + 1], x - i) / a[n]; }; })();
  const busX = s => lerp(S0().BUS.X, D + 250, RUN(s));
  // 往前走分两口气：车停下时已经升到窗前，慢慢靠近，等窗拉开；窗开到能过人，一口气冲进去，落到膳前收住。按离屏风（窗里 7 米）还有多远、一秒缩短几成来算，看的人觉得的快慢才是匀的。全程只往前一次，中间不停死
  const GOZ = (() => { const n = 640, v = s => (.09 * mv(s, .6, 1.8) + .2 * mv(s, 1.7, 2.8) + .67 * mv(s, 3.4, 3.85)) * (1 - mv(s, 3.85, LEN)), a = [0]; for (let i = 1; i <= n; i++) a.push(a[i - 1] + v((i - .5) / 100)); const R = F + 700, d0 = R + 486, d1 = R - F - 147; return s => { const x = clamp(s * 100, 0, n - 1), i = Math.floor(x); return R - d0 * Math.pow(d1 / d0, lerp(a[i], a[i + 1], x - i) / a[n]); }; })();
  const eye = s => { const x0 = S0().BUS.X; return {
    x: busX(s) - x0 - (D + 250 - x0 - D) * mv(s, .4, 2.9),
    y: lerp(360, FL + 136, mv(s, 1.7, 3.6)) - 50 * mv(s, 3.75, LEN),
    z: GOZ(s),
    hz: H / 2 + 130 * mv(s, 1.9, 3.2) + (SCN[1].path(CUT[1]).hz - H / 2 - 130) * mv(s, 3.4, 4.65)}; };

  // ---- 一间老街上的房子：两层，瓦顶压雪。w 宽，h 檐高，门面朝着街 ----
  const WALLS = [['#cdbb9c', '#5a4636'], ['#8c6d52', '#46342a'], ['#d9d2c4', '#4d4038'], ['#6f5745', '#3a2c25'], ['#b9a182', '#54402f']];
  const bars = (x0, x1, y0, y1, gap, c) => { for (let x = x0; x <= x1; x += gap) fR(x, y0, 3.4, y1 - y0, c); };
  function house(w, h, seed) {
    const [wall, wood] = WALLS[seed % 5], mid = -h * .5;
    fR(0, -h, w, h, wall); fR(0, mid, w, -mid, fMix(wall, '#6b5240', .35)); for (const x of [0, w * .5, w - 11]) fR(x, -h, 11, h, wood); fR(0, -h, w, 12, wood);
    // 楼上：一排格子窗，里头亮着
    rr(28, -h + 44, w - 56, -mid - 0 > 0 ? h * .5 - 92 : 60, 3, '#e9d3a2'); g.fillStyle = vg(-h + 44, mid - 48, 'rgba(120,150,190,.5)', 'rgba(255,240,205,.1)'); g.fillRect(28, -h + 44, w - 56, h * .5 - 92); bars(28, w - 30, -h + 44, mid - 48, 15, wood); fR(28, (-h + mid - 4) / 2, w - 56, 4, wood);
    // 楼下：格子和门。布帘和灯会动，在 soft 里每帧画
    const dx = seed % 2 ? w * .58 : w * .12, dw = w * .3; fR(26, mid + 42, w - 52, -mid - 62, '#4a3a30'); bars(26, w - 28, mid + 42, -20, 9.5, wood); fR(dx, mid + 42, dw, -mid - 42, '#e8cf98'); fR(dx, -90, dw, 90, '#cda66a'); for (const q of [0, .5]) fR(dx + dw * q, mid + 42, 5, -mid - 42, wood);
    roofK(-10, w + 10, mid + 20, 34, {seed: seed + 3, th: 17}); roofK(-16, w + 16, -h, 96, {seed, th: 30}); driftK(-6, w * .5, 0, 26, seed);
  }
  // 门口的布帘、檐下的灯。night：夜里的颜色
  const DYE = [[47, 74, 124], [142, 58, 48], [75, 106, 88]], shades = (c, n) => [.68, .96, 1.2].map(k => c.map((v, i) => Math.round(lerp(v * k, [13, 17, 48][i], .5 * n))));
  function lantern(x, y, seed, t, c, cap) { g.save(); g.translate(x + 12, y); g.rotate(hang(t, seed, 34, .035)); fR(-1, -6, 2, 8, cap); rr(-12, 5, 24, 40, 7, c); fR(-9, 0, 18, 6, cap); fR(-9, 44, 18, 5, cap); g.restore(); }
  function soft(w, h, seed, t, night, wind) {
    const mid = -h * .5, dx = seed % 2 ? w * .58 : w * .12, p = w * .1, cols = shades(DYE[seed % 3], night);
    fR(dx, mid + 42, w * .3, 3, night ? '#24182a' : '#46342a'); for (let i = 0; i < 3; i++) cloth(dx + 1 + i * p, mid + 44, p - 1.5, 61, {t, seed: seed * 5 + i, wind, cols});
    lantern(seed % 2 ? w * .5 : w * .52, mid + 47, seed, t, night ? '#ffdf9e' : '#f6dca4', night ? '#24182a' : '#3a2c25');
  }
  // 巴士开过去带起一阵风：车头过了 X 以后，布才被吹起来
  const gust = X => t => { const s = t - CUT[1] + LEN, v = clamp((RUN(s + .02) - RUN(s - .02)) * 40), d = (busX(s) - 260 - X) / 280; return .12 + .75 * v * Math.exp(-d * d); };
  // ---- 停车的那家料理屋：窗的地方留空，看得见里面 ----
  function inn() {
    const L = -470, R = 470, top = -640, wood = '#4a3226', wall = '#b98f5e';
    fR(L, top, R - L, -top, wall); g.fillStyle = vg(top, -300, 'rgba(70,44,26,.45)', 'rgba(255,226,170,.12)'); g.fillRect(L, top, R - L, 340);
    // 楼下：深色的板墙，细格子，门口暖光
    fR(L, -300, R - L, 300, '#5c4232'); bars(L + 20, -150, -262, -24, 9, '#3a281f'); bars(150, R - 24, -262, -24, 9, '#3a281f'); fR(-130, -262, 260, 262, '#f0cf8e'); fR(-130, -90, 260, 90, '#d9ab66'); for (const x of [-130, -45, 40, 122]) fR(x, -262, 7, 262, wood);
    // 楼上：柱子、窗两边的板壁和小窗
    for (const x of [L, -WIN.x - 14, WIN.x, R - 14]) fR(x, top, 14, 340, wood); fR(L, top, R - L, 30, wood); fR(L, -FL - WIN.y0, R - L, 18, wood);
    for (const s of [-1, 1]) { const x = s < 0 ? L + 62 : WIN.x + 74; rr(x, -520, 172, 118, 4, '#efdcae'); bars(x, x + 170, -520, -402, 14.2, wood); fR(x, -464, 172, 4, wood); fR(x - 6, -526, 184, 7, wood); fR(x - 6, -403, 184, 8, wood); }
    g.clearRect(-WIN.x, -FL - WIN.y1, WIN.x * 2, WIN.y1 - WIN.y0);
    roofK(L - 20, R + 20, -300, 40, {seed: 8, th: 20}); roofK(L - 34, R + 34, top, 128, {seed: 5, th: 38});
  }
  function innSoft(t) {
    for (let i = 0; i < 4; i++) cloth(-124 + i * 62, -260, 60, 86, {t, seed: 40 + i, wind: gust(D - 90 + i * 62), cols: [[84, 28, 30], [125, 47, 43], [152, 66, 56]]});
    for (const x of [-WIN.x - 46, WIN.x + 22]) { fR(x + 11, -590, 2, 14, '#2c1d16'); lantern(x, -571, x, t, '#ffe6ae', '#2c1d16'); }      // 窗两边的灯
  }
  // 楼上那两扇纸窗。k：拉开了几成
  function shoji(k) {
    const lit = '#f7ecd2', w = WIN.x;
    for (const s of [-1, 1]) { const x = s < 0 ? -w - w * k : w * k; fR(x, -WIN.y1, w, WIN.y1 - WIN.y0, '#6a4630'); g.fillStyle = vg(-WIN.y1, -WIN.y0, '#ffe9b8', lit); g.fillRect(x + 6, -WIN.y1 + 7, w - 12, WIN.y1 - WIN.y0 - 44); fR(x + 6, -WIN.y0 - 33, w - 12, 27, '#8a5f3e');
      for (let i = 1; i < 5; i++) fR(x + i * w / 5 - 1, -WIN.y1 + 7, 2, WIN.y1 - WIN.y0 - 44, '#8a6242'); for (let y = -WIN.y1 + 32; y < -WIN.y0 - 44; y += 25) fR(x + 6, y, w - 12, 2, '#8a6242'); }
  }
  // 田里的一户农家
  function farm(sd) { fR(0, -170, 420, 170, '#8f8578'); for (let i = 0; i < 5; i++) fR(24 + i * 80, -128, 52, 74, i % 2 ? '#e6cf9c' : '#55617c'); fR(0, -40, 420, 40, '#6d6258'); roofK(-14, 434, -166, 150, {seed: sd, th: 40}); cedarK(500, 6, 330, sd, '#4a6480'); driftK(-40, 460, 6, 40, sd); }
  // 街上每一间：[左边 X, 宽, 檐高, 编号]
  const ROW = [[TOWN, 340, 380, 1], [TOWN + 372, 420, 470, 2], [TOWN + 830, 330, 400, 3], [D + 560, 380, 430, 6], [D + 970, 420, 500, 7], [D + 1420, 360, 420, 3]];

  // ---- 路边的一切，从远到近 ----
  let now = 0, clock = 0;
  function road() {
    const b = S0().baked, see = (a, z, Z) => SX(z, Z) > -80 && SX(a, Z) < W + 80;
    // 田那头一排防风的杉和两户农家
    if (see(2500, 8600, 3100)) plane(3100, () => { for (let n = 0; n < 4; n++) { g.save(); g.translate(2500 + n * 1500, 0); b('grove', 0, 1500, -420, 30, .4, () => { for (let i = 0; i < 15; i++) { const h = 150 + 170 * rnd(i, 21) * (.4 + .6 * Math.abs(Math.sin(i * .7))); cedarK(30 + i * 100 + 40 * rnd(i, 22), 0, h, i % 5, '#4a6480'); } }); g.restore(); } });
    if (see(2100, 5000, 2300)) plane(2300, () => { for (const [x, sd] of [[1850, 1], [2450, 4]]) { g.save(); g.translate(x, 0); b('farm' + sd, -60, 560, -430, 24, .7, () => farm(sd)); g.restore(); } });
    // 田埂上一排老树
    if (see(1200, 4200, 1800)) for (let i = 0; i < 5; i++) { const X = 1330 + i * 300 + 60 * rnd(i, 31); if (see(X - 200, X + 200, 1800)) plane(1800, () => { g.translate(X, 0); b('hasa' + i % 3, -190, 190, -420, 24, .9, () => bareK(0, 0, 330 + 40 * (i % 3), 5 + i % 3)); }); }
    // 街后面更高的屋顶
    if (see(TOWN + 200, 9900, 2300)) plane(2300, () => { for (let i = 0; i < 8; i++) { g.save(); g.translate(TOWN + 360 + i * 560, 0); b('back' + i % 3, -40, 560, -900, 0, .5, () => { const h = 560 + 110 * (i % 3); fR(0, -h, 500, h, ['#a9b3c4', '#b8b1aa', '#9aa5b6'][i % 3]); for (let r = 0; r < 4; r++) for (let q = 0; q < 6; q++) fR(34 + q * 76, -h + 50 + r * 84, 44, 46, 'rgba(76,96,130,.5)'); snowK(-8, 508, -h, 24, i % 3); }); g.restore(); } });
    // 门面。座敷先画，隔着窗才看得见
    const s = now, e = eye(s);
    if (see(D - 520, D + 520, F) && F - CAM.z > 30) {
      const k = mv(s, 3.25, 3.75), hx = [D - WIN.x, D + WIN.x, FL + WIN.y0, FL + WIN.y1, F];
      if (k > .002) hole(...hx, () => room(s, e));
      hole(...hx, () => { plane(F, () => { g.translate(D, -FL); shoji(k); }); });
      plane(F, () => { g.translate(D, 0); b('inn', -530, 530, -850, 30, 1.5, inn); innSoft(clock); });
      stand(D + 545, 0, F + 40, () => b('pine', -330, 330, -620, 20, 1, () => { pineK(-20, 0, 480, 4); fR(-120, -170, 260, 170, '#4d4038'); roofK(-126, 146, -166, 26, {seed: 2, th: 16}); }));
    }
    for (const [x, w, h, sd] of ROW) if (see(x - 60, x + w + 60, F)) plane(F, () => { g.translate(x, 0); b('house' + sd + w, -40, w + 40, -h - 170, 24, 1.1, () => house(w, h, sd)); soft(w, h, sd, clock, 0, gust(x + w / 2)); });
    // 电线杆：田里到街口
    for (let X = 1560; X < TOWN; X += 760) if (see(X - 800, X + 800, 1290)) plane(1290, () => { g.translate(X, 0); b('pole', -60, 60, -470, 10, 1, () => poleK(0, 440)); g.save(); g.translate(0, -440); wiresK(0, 760, 0, 26); g.restore(); });
    // 街上走着的人
    for (const [X, v, sd] of [[TOWN + 640, 60, 3], [TOWN + 1100, -55, 8], [D + 420, -50, 12]]) { const x = X + v * s; if (see(x - 60, x + 60, 1255)) stand(x, 0, 1255, () => person('extra', {seed: sd, pose: 'walk', ph: Math.abs(v) * s / 70 * Math.PI, yaw: v > 0 ? 80 : -80, shadow: 0})); }
    if (see(1500, TOWN, 1240)) plane(1240, () => { { g.save(); g.translate(1920, 0); b('ditch', -620, 620, -120, 34, .75, () => feather(() => driftK(-600, 600, 6, 78, 9), -600, 600, -22)); g.restore(); } });
    if (see(TOWN - 100, 9500, 1245)) plane(1245, () => { for (let n = 0; n < 6; n++) { g.save(); g.translate(TOWN + 240 + n * 700, 0); b('kerb', -260, 260, -50, 20, .8, () => feather(() => driftK(-240, 240, 4, 32, 12), -240, 240, -11)); g.restore(); } });
  }
  // 从街上看进二楼的座敷：画的就是第 1 镜
  function room(s, e) {
    const k = [CAM.x, CAM.y, CAM.z]; CAM.x -= D; CAM.y -= FL; CAM.z -= F; g.save(); g.translate(0, H / 2 - e.hz);
    try { SCN[1].inside(s - LEN, CUT[1] + s - LEN, e.hz); } finally { [CAM.x, CAM.y, CAM.z] = k; g.restore(); }
  }

  // 收尾的视平线也照第 1 镜开头的来
  let pin = null; const pinned0 = s => (pin = pin || pinned(0, s => { const e = eye(s); return [e.x, e.y, e.z]; }, [0, 0, 0], [D, FL, F]))(s);
  link(0, {
    len: LEN, place: 2.2, quiet: [2.9, 4], hour: s => lerp(HOUR[0][1], HOUR[1][0], mv(s, .2, 3)),
    cam: pinned0,
    draw(s, t) {
      now = s; clock = t; const e = eye(s); g.translate(0, e.hz - H / 2);
      if (F - CAM.z <= 30) return room(s, e);                              // 已经进了窗
      S0().stage({h: hourAt(t), t, busX: busX(s), people: s < 1.6 ? S0().am(DUR[0] + s).people : [], road, seats: mv(s, 0, .5), up: s > STOP - .1 ? i => mv(s, STOP - .05 + i * .13, STOP + .4 + i * .13) : null, spray: clamp((RUN(s + .02) - RUN(s - .02)) * 40), sink: 420 * mv(s, 1.6, 3)});
      const top = Math.ceil(e.hz - H / 2); if (top > 0) { const c = g.canvas, q = c.width / W; g.drawImage(c, 0, (top + 3) * q, c.width, 1, 0, -top, W, top + 4); }      // 仰看二楼时天空不够高，把最上面一行往上补
    },
    busX, eye, D, F, FL,
    house, soft, feather, farm, bars, rr,                                             // 给第 5→6 段夜里用
  });
})();
