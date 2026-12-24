// ======== 分镜 0：苗场，早上 ========
// 早晚两镜共用一个机位和一套布景，都写在这个文件里；第 6 镜通过 SCN[0].stage 来用，不往全局留名字。
// 布景（世界厘米）：地面后沿是杉林和高楼（Z 3000），长楼（Z 2300），门厅（Z 1600），车道和巴士（Z 980），
// 客人（Z 700–900），近处的雪堤（Z 40）和压雪的杉枝（Z -90）。
(() => {
  const CY = 360, Z0 = -520, PUSH = 34;                       // 机位高度；Z0 + PUSH 是两头接路的地方
  // 早晚两镜是同一口气的慢漂，从夜里一直漂到早上，不停、横着不回头：横着每秒 9 厘米一路往右，前后先退远一点、再慢慢靠回来。
  // q 从片尾那一刻算起（夜里是负的，早上是正的），所以片尾接片头，位置和速度都是连着的
  const DZ = DUR[6] - DUR[0], drift = q => [9 * q, CY, Z0 + PUSH + 1.4 * (q * q + DZ * q - DUR[6] * DUR[0])], driftV = q => [9, 0, 1.4 * (2 * q + DZ)];
  const BASE = 1092;                                          // 山脚的屏幕 y
  const BUS = {X: -26, Z: 1060, L: 620, s: .86};                        // X 是车头。日本的车门在左侧，车头朝右时门在背面，人从车头绕过去上车
  const SPOT = {g0: [245, 845], g1: [125, 885], g2: [190, 925], guide: [-78, 985]};      // 早上起步的位置，也是夜里最后站住的位置
  const DOOR = {X: 424, Z: 1600};
  let N = 0;                                                  // 夜的成分：0 早上，1 夜里，中间是天亮的过程
  let M = 0, AL = 1;                                          // M：白天的成分，坐车去新潟市的路上天亮透了；AL：贴图时另外乘的浓淡
  const airy = v => { const l = (v[0] + v[1] + v[2]) / 3, k = .52 * clamp((l - 95) / 60); return [lerp(v[0], 252, k), lerp(v[1], 253, k), lerp(v[2], 255, k), v[3]]; };      // 晨光里的雪偏紫，太阳高了就白了
  const mixMemo = {}, rgba = c => c[0] === '#' ? [...hex(c).slice(0, 3), 1] : c.match(/[\d.]+/g).map(Number);
  const C = (day, night) => { if (M > 0 && typeof day !== 'string') return Array.isArray(day) ? day.map(c => C(c, c)) : day; if (M > 0) { const k = Math.round(M * 50) / 50, key = day + '|' + k; return mixMemo[key] || (mixMemo[key] = (() => { const a = rgba(day), b = airy(a), v = a.map((x, i) => lerp(x, b[i], k)); return v[3] === 1 ? '#' + v.slice(0, 3).map(x => Math.round(x).toString(16).padStart(2, '0')).join('') : `rgba(${v.slice(0, 3).map(Math.round)},${v[3].toFixed(3)})`; })()); } if (N <= 0) return day; if (N >= 1) return night; const k = Math.round(N * 50) / 50, key = day + night + k; return mixMemo[key] || (mixMemo[key] = (() => { const a = rgba(day), b = rgba(night), v = a.map((x, i) => lerp(x, b[i], k)); return `rgba(${v.slice(0, 3).map(Math.round)},${v[3].toFixed(3)})`; })()); };
  const canvasOf = (w, h) => { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; };
  const onto = (c, fn) => { const keep = g; g = c.getContext('2d'); g.save(); try { fn(); } finally { g.restore(); g = keep; } return c; };
  // 烘焙：平面里 x0–x1、y0–y1（厘米，y 向下）这一块，早晚各存一张，中间的时刻叠起来。
  // warm：[从左到右受光的强弱…]，另存一张被晨光照到的，按 SUN 淡进来
  const store = {}, SHADE = [176, 172, 222];
  let SUN = 0;
  function baked(name, x0, x1, y0, y1, s, fn, warm) {
    const m0 = M; M = 0; try { bakedAt(name, x0, x1, y0, y1, s, fn, warm, m0); } finally { M = m0; }
  }
  function bakedAt(name, x0, x1, y0, y1, s, fn, warm, day) {
    const make = n => store[name + n] || (store[name + n] = onto(canvasOf((x1 - x0) * s, (y1 - y0) * s), () => { const k = N, kn = KN; N = KN = n; g.scale(s, s); g.translate(-x0, -y0); n ? fn() : wdTinted(SHADE, .62, fn); N = k; KN = kn; }));
    const m = g.getTransform(), px = [[x0, y0], [x1, y0], [x0, y1], [x1, y1]].map(([x, y]) => m.a * x + m.c * y + m.e); if (Math.max(...px) < -2 || Math.min(...px) > W + 2) return;      // 整张在画面外就不画
    // 只贴 f 往右的部分（没受光的左边不用再贴一遍）
    const put = (im, a, f = 0) => { if (a <= .004) return; const c = Math.floor(im.width * f); g.globalAlpha = a * AL; g.drawImage(im, c, 0, im.width - c, im.height, x0 + (x1 - x0) * c / im.width, y0, (x1 - x0) * (1 - c / im.width), y1 - y0); g.globalAlpha = 1; };
    if (N < 1 && day < 1) put(make(0), 1);
    if (warm && N < 1 && day < 1) put(store[name + 'w'] || (store[name + 'w'] = onto(canvasOf((x1 - x0) * s, (y1 - y0) * s), () => {
      const im = make(0), w = im.width, h = im.height, grad = (rgb, m) => { const q = g.createLinearGradient(0, 0, w, 0); warm.forEach(([p, a]) => q.addColorStop(p, `rgba(${rgb},${a * m})`)); return q; };
      g.drawImage(im, 0, 0); g.globalCompositeOperation = 'overlay'; g.fillStyle = grad('255,170,112', .95); g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'source-over'; g.fillStyle = grad('255,186,142', .34); g.fillRect(0, 0, w, h);
      g.globalCompositeOperation = 'destination-in'; g.drawImage(im, 0, 0);
    })), SUN * (1 - N), warm.reduce((f, [p, a]) => a ? f : p, 0));
    if (day > 0) put(store[name + 'd'] || (store[name + 'd'] = onto(canvasOf((x1 - x0) * s, (y1 - y0) * s), () => { const k = N, kn = KN, sn = SNOW_SUN; N = KN = 0; M = 1; SNOW_SUN = -1; g.scale(s, s); g.translate(-x0, -y0); fn(); M = 0; N = k; KN = kn; SNOW_SUN = sn; })), day);
    if (N > 0) put(make(1), N);
  }
  const rr = (x, y, w, h, r, c) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
  const wob = (x, s) => Math.sin(x * .011 + s) * .5 + Math.sin(x * .027 + s * 2.3) * .3 + Math.sin(x * .061 + s * 4.1) * .2;

  // ---- 高楼：白色的板式楼。一层层阳台的横线，窗有宽有窄，中间一条没有窗的楼梯间 ----
  const TW = {x0: 470, x1: 1420, h: 1500};
  function tower() {
    const {x0, x1, h} = TW, side = 120, f = 78;
    g.fillStyle = vg(-h, 0, C('#a3a9d6', '#3f4a78'), C('#7480b8', '#2a3361')); g.fillRect(x0, -h, x1 - x0, h);
    g.fillStyle = vg(-h, 0, C('#efd3d0', '#333d69'), C('#a9acd2', '#222a52')); g.fillRect(x1 - side, -h, side, h);
    for (let j = 0, y = -h + 60; y < -200; y += f, j++) {
      fR(x0, y + 50, x1 - side - x0, 9, C('#bcc1e4', '#53608f')); fR(x0, y + 59, x1 - side - x0, 7, C('#626ea8', '#1d2550'));
      for (let x = x0 + 26, i = 0; x < x1 - side - 40; i++) {
        const w = 34 + Math.floor(rnd(i, j + 3) * 3) * 16;
        if (x + w > x0 + 330 && x < x0 + 410) { x = x0 + 414; continue; }
        if (x + w > x1 - side - 14) break;
        const on = rnd(i * 3 + 1, j * 5 + 2) < C(.05, .3), dim = rnd(i, j + 40);
        rr(x, y + 10, w, 40, 3, on ? C('#ffdca6', dim > .5 ? '#ffd48c' : '#d9a765') : C(dim > .6 ? '#50609a' : '#5c6ca6', dim > .6 ? '#1b2348' : '#232c56'));
        x += w + 14 + rnd(i, j + 9) * 26;
      }
    }
    fR(x0 + 338, -h, 66, h, C('#b3b8de', '#465183'));
    fR(x0 + 300, -h - 84, 190, 90, C('#8d98c6', '#2a3360')); snowK(x0 + 296, x0 + 494, -h - 84, 24, 3); snowK(x0 - 8, x1 + 8, -h, 30, 5);
  }
  // ---- 长楼：接在高楼左边，两段高低不同，斜屋顶上一层厚雪 ----
  function wing() {
    const seg = (x0, x1, h, seed) => {
      g.fillStyle = vg(-h, 0, C('#a9b3d6', '#323d6b'), C('#7c8abb', '#222b55')); g.fillRect(x0, -h, x1 - x0, h);
      for (let y = -h + 34, j = 0; y < -70; y += 92, j++) for (let x = x0 + 34, i = 0; x < x1 - 60; i++) {
        const w = 40 + Math.floor(rnd(i + seed, j) * 3) * 22; if (x + w > x1 - 20) break;
        const on = rnd(i * 7 + seed, j * 3 + 1) < C(.08, .36);
        rr(x, y, w, 50, 4, on ? C('#ffdba4', '#ffcf86') : C('#56669b', '#1a2247')); x += w + 24 + rnd(i, seed + j) * 44;
      }
      fP([[x0 - 26, -h + 4], [x0 + 40, -h - 86], [x1 - 40, -h - 86], [x1 + 26, -h + 4]], C('#7481b0', '#252e58'));
        const a = x0 - 36, b = x1 + 36, xs = spread(a, b, 84, 40), top = xs.map(x => { const e = capEnd((x - a) / (b - a), b - a, 84); return [x, lerp(-h - 34, -h - 112 - 7 * Math.sin(x / 130 + seed), e)]; }), bot = xs.map(x => { const e = capEnd((x - a) / (b - a), b - a, 84); return [x, lerp(-h - 34, -h + 2 + 6 * wob(x, seed), Math.pow(e, .6))]; });
      snowBody(top, bot, seed, {r: 40, tilt: .45, rough: .7, wave: 260});
    };
    seg(-1010, -330, 330, 4); seg(-350, 420, 440, 9);
  }
  // ---- 门厅：落地玻璃里一片暖光，前面伸出一块雨棚 ----
  function lobby() {
    const x0 = 120, x1 = 900, h = 300;
    fR(x0, -h - 40, x1 - x0, h + 40, C('#7e8cba', '#28315c'));
    g.fillStyle = vg(-h, 0, C('#c9a7a4', '#eeb062'), C('#e6c9b8', '#ffd998')); g.fillRect(x0 + 24, -h + 24, x1 - x0 - 48, h - 34);
    const warm = C('rgba(120,78,66,.42)', 'rgba(116,62,36,.55)');
    fR(x0 + 24, -h + 24, x1 - x0 - 48, 40, C('rgba(150,96,70,.35)', 'rgba(150,80,40,.4)'));
    for (const x of [200, 640, 800]) { fC(x, -h + 92, 13, C('#fff0cf', '#fff3cf')); fR(x - 1, -h + 24, 2, 56, warm); }
    rr(630, -96, 170, 86, 6, warm); fE(660, -118, 13, 15, warm); rr(646, -106, 28, 30, 8, warm); rr(178, -58, 92, 48, 12, warm);
    for (const x of [144, 262, 340, 508, 600, 716, 838]) fR(x - 4, -h + 24, 8, h - 24, C('#53639a', '#222a52'));
    fR(344, -234, 160, 8, C('#53639a', '#222a52')); fR(348, -226, 152, 226, C('#efd9c6', '#fff0c4')); fR(422, -226, 4, 226, C('#a0826e', '#8a5c38'));
    snowK(x0 - 14, x1 + 14, -h - 40, 34, 7);
    rr(286, -h - 6, 278, 34, 5, C('#5f6fa3', '#1f274d')); fR(300, -h + 28, 13, h - 28, C('#6a79aa', '#2a3360')); fR(538, -h + 28, 13, h - 28, C('#6a79aa', '#2a3360'));
    fR(296, -h + 24, 258, 5, C('#ffe6bd', '#ffe9b4')); snowK(276, 574, -h - 6, 30, 12);
  }
  // ---- 巴士，车头朝右，原点在车头下沿 ----
  function bus() {
    const L = BUS.L, body = vg(-276, -40, C('#ccd0e8', '#8b96bf'), C('#98a4cf', '#525e92')), glass = C('#46568a', '#e9b873');
    rr(-L + 30, -44, L - 60, 42, 10, C('#4b588c', '#141a38'));      // 底盘的暗处，挡住车后面人的脚
    fP([[-L, -50], [-L, -256, -L + 24, -272], [-40, -272], [-10, -268, -4, -226], [2, -150], [4, -50], [-4, -36], [-L + 8, -36]], body);
    fP([[-L, -104], [3, -104], [4, -84], [-L, -84]], C('#5876b4', '#35508f')); fR(-L, -80, L + 3, 4, C('#d8b46a', '#a88a54'));
    rr(-L + 20, -238, L - 76, 100, 14, glass);
    if (N) { g.fillStyle = vg(-238, -138, 'rgba(150,84,40,.5)', 'rgba(255,236,190,.25)'); g.beginPath(); g.roundRect(-L + 20, -238, L - 76, 100, 14); g.fill(); }
    else fP([[-L + 210, -238], [-L + 300, -238], [-L + 236, -138], [-L + 146, -138]], 'rgba(255,255,255,.14)');
    for (const x of [-L + 72, -L + 158, -L + 332, -132]) { fC(x, -176, 13, C('#33416f', '#8a5a38')); rr(x - 17, -163, 34, 25, 9, C('#33416f', '#8a5a38')); }
    for (const x of [-L + 124, -L + 228, -L + 332 + 60, -L + 470]) fR(x, -238, 6, 100, C('#a9b3d6', '#5a669a'));
    fP([[-46, -240], [-20, -240], [-10, -228, 0, -132], [-46, -132]], C('#5f70a6', '#c99a62'));
    for (const x of [-L + 128, -112]) { fP([[x - 54, -36], [x - 52, -98, x, -98], [x + 52, -98, x + 54, -36]], C('#6c79a8', '#2b355f')); fC(x, -38, 38, C('#333c62', '#171d3a')); fC(x, -38, 19, C('#a4aed0', '#5e6a98')); fC(x, -38, 6, C('#56618f', '#2b355f')); }
    rr(-14, -74, 16, 20, 6, C('#fff3d8', '#fff0c4')); rr(-L - 1, -104, 7, 28, 3, '#c4553f'); fP([[-14, -244], [14, -246, 14, -214]], C('#4a5788', '#222a52'), 1, 5); rr(8, -218, 12, 34, 5, C('#4a5788', '#222a52'));
    snowK(-L + 14, -34, -270, 26, 21);
  }
  // 三位客人坐在窗边，只画窗里露出来的那一截
  function seats() {
    const L = BUS.L; g.save(); g.beginPath(); g.roundRect(-L + 20, -238, L - 76, 100, 14); g.clip();
    for (const [who, x, yaw] of [['g1', -L + 176, 40], ['g2', -L + 280, 30], ['g0', -L + 432, 48]]) { g.save(); g.translate(x, -92); person(who, {sit: 'chair', pose: 'chair', yaw, headYaw: yaw - 14, face: 'smile', shadow: 0}); g.restore(); }
    for (const x of [-L + 124, -L + 228, -L + 392, -L + 470]) fR(x, -238, 6, 100, C('#a9b3d6', '#5a669a'));
    fP([[-L + 210, -238], [-L + 300, -238], [-L + 236, -138], [-L + 146, -138]], 'rgba(255,255,255,.12)'); g.restore();
  }
  // 夜里到了，一个个起身往车头走。up(i)：第几位走了几成
  function riders(up) {
    const L = BUS.L; g.save(); g.beginPath(); g.roundRect(-L + 20, -238, L - 76, 100, 14); g.clip();
    for (const [i, who, x, yaw] of [[2, 'g1', -L + 176, 40], [1, 'g2', -L + 280, 30], [0, 'g0', -L + 432, 48]]) { const k = up(i); if (k >= 1) continue; g.save(); g.globalAlpha = 1 - smoother((k - .45) / .55); g.translate(x + 74 * k * k, -92 - 26 * smoother(k / .6)); person(who, {sit: 'chair', pose: 'chair', yaw: yaw + 30 * k, headYaw: yaw - 14 + 40 * k, face: 'smile', shadow: 0}); g.restore(); }
    g.globalAlpha = 1 - clamp(up(2));                          // 人都下去了，压在人前面的窗框和反光也一起淡掉，底下的车本来就有
    for (const x of [-L + 124, -L + 228, -L + 392, -L + 470]) fR(x, -238, 6, 100, C('#a9b3d6', '#5a669a'));
    fP([[-L + 210, -238], [-L + 300, -238], [-L + 236, -138], [-L + 146, -138]], 'rgba(255,255,255,.12)'); g.restore();
  }
  // ---- 雪堤：犁雪车推到路边的雪，顶上高低不平，脚下化进地里。deep 是往下画多深，fade 是最下面多高化开 ----
  function bank(x0, x1, h, seed, deep, fade, o) {
    const n = Math.round((x1 - x0) / (h * .22)), top = [], bot = [];
    for (let i = 0; i <= n; i++) { const x = lerp(x0, x1, i / n), e = smoother(clamp(Math.min(x - x0, x1 - x) / (h * 1.6))); top.push([x, -h * (.72 + .5 * wob(x * 60 / h, seed)) * e]); bot.push([x, 1 + deep * Math.pow(e, .5)]); }
    snowBody(top, bot, seed, {r: h * .8, tilt: .4, rough: .75, wave: h * 3.2, fade, ...o});
  }
  // ---- 压着雪的杉枝：从左往右伸，枝头被雪压得往下垂 ----
  function bough(seed) {
    const P = k => [k * 330, 10 + 74 * k * k + 6 * Math.sin(k * 5 + seed)], sprig = (x, y, a, len, w, c) => { const ex = x + Math.cos(a) * len, ey = y + Math.sin(a) * len + len * .2, nx = -Math.sin(a) * w, ny = Math.cos(a) * w, mx = x + Math.cos(a) * len * .5, my = y + Math.sin(a) * len * .5; fP([[x, y], [mx + nx, my + ny, ex, ey], [mx - nx, my - ny, x, y]], c); };
    const cols = C(['#1d2f50', '#263d60', '#33506f'], ['#0c1430', '#111b3c', '#1a274c']);
    for (let pass = 0; pass < 3; pass++) for (let i = 0; i < 46; i++) {
      const k = (i + rnd(i, seed + pass)) / 46, [x, y] = P(k), up = i % 3 === 0 ? -1 : 1, len = (30 + 46 * (1 - k * .55)) * (.7 + .5 * rnd(i, seed + 20 + pass)) * (up < 0 ? .5 : 1), a = up < 0 ? -.5 + .3 * rnd(i, 4) : 1.25 - .75 * rnd(i, seed + 5 + pass);
      sprig(x, y, a, len, 5.5, cols[pass]); for (let j = 1; j < 5; j++) { const q = j / 5, sx = x + Math.cos(a) * len * q, sy = y + Math.sin(a) * len * q + len * .2 * q * q; sprig(sx, sy, a - .55, len * .34, 3.2, cols[pass]); sprig(sx, sy, a + .55, len * .34, 3.2, cols[pass]); }
    }
    fP([[0, 8], [170, 14, 322, 82]], C('#2b2c48', '#0c1026'), 1, 6);
    for (const [k0, k1, h] of [[0, .3, 17], [.27, .55, 21], [.6, .8, 15], [.84, 1, 10]]) {       // 雪顺着枝条积，厚薄不一，断口处露出枝
      const up = [], dn = [], n = 14; for (let i = 0; i <= n; i++) { const q = i / n, [x, y] = P(lerp(k0, k1, q)), e = Math.pow(Math.max(0, Math.sin(Math.PI * q)), .6); up.push([x, y - h * e * (.8 + .45 * rnd(i, seed + k0 * 50))]); dn.push([x, y + 1 + 9 * e * rnd(i, seed + 3 + k0 * 50)]); }
      snowBody(up, dn, seed + k0 * 20, {r: h * .6, tilt: .3, rough: .5, wave: 60});
    }
    for (let i = 0; i < 9; i++) {                             // 小枝上零星挂着的雪，大小、斜度都不一样
      const k = .05 + .9 * rnd(i, seed + 31), [x, y] = P(k), d = 18 + 34 * rnd(i, seed + 32), w = 6 + 13 * rnd(i, seed + 33) ** 2, tilt = w * (.25 + .5 * rnd(i, seed + 34)), h = 4 + 4 * rnd(i, seed + 35);
      fP([[x - w, y + d - tilt * .3], [x - w * .7, y + d - h - tilt * .4, x - w * .1, y + d - h * .8], [x + w * .5, y + d - h * .3, x + w, y + d + tilt], [x + w * .2, y + d + h * .5 + tilt * .5, x - w, y + d - tilt * .3]], C('#aeb8df', '#52609a'));
    }
  }
  // ---- 地面：雪地、压实的车道、车辙、脚印 ----
  const strip = (pts, w, c) => { g.fillStyle = c; g.beginPath(); pts.forEach(([X, Z], i) => i ? g.lineTo(SX(X, Z), SY(0, Z)) : g.moveTo(SX(X, Z), SY(0, Z))); [...pts].reverse().forEach(([X, Z], i) => { const j = pts.length - 1 - i, a = pts[Math.max(0, j - 1)], b = pts[Math.min(pts.length - 1, j + 1)], dx = b[0] - a[0], dz = b[1] - a[1], n = Math.hypot(dx, dz) || 1; const X2 = X - dz / n * w, Z2 = Z + dx / n * w; g.lineTo(SX(X2, Z2), SY(0, Z2)); }); g.closePath(); g.fill(); };
  const curve = (p, off) => { const out = []; for (let i = 0; i <= 40; i++) { const s = i / 40, q = 1 - s, b = [q * q * q, 3 * q * q * s, 3 * q * s * s, s * s * s], d = [-3 * q * q, 3 * q * q - 6 * q * s, 6 * q * s - 3 * s * s, 3 * s * s]; const X = p.reduce((v, a, j) => v + a[0] * b[j], 0), Z = p.reduce((v, a, j) => v + a[1] * b[j], 0), dx = p.reduce((v, a, j) => v + a[0] * d[j], 0), dz = p.reduce((v, a, j) => v + a[1] * d[j], 0), n = Math.hypot(dx, dz) || 1; out.push([X - dz / n * off, Z + dx / n * off]); } const e = out[40], f = out[39]; for (let i = 1; i < 9; i++) out.push([e[0] - 130 * i, e[1] + 130 * i * (f[0] - e[0] ? (e[1] - f[1]) / (f[0] - e[0]) : 0) * (1 - i * .03)]); return out; };      // 尾巴接着走，并进车道里
  function ground(top) {
    const X0 = Math.round(CAM.x / 720) * 720, G = g.createLinearGradient(0, top, 0, H); G.addColorStop(0, C('#cbc8e4', '#4c5a90')); G.addColorStop(.25, C('#a3add8', '#3a477c')); G.addColorStop(1, C('#7484bb', '#1d2652')); g.fillStyle = G; g.fillRect(0, top, W, H + 400 - top);
    if (M > 0) { const q = g.createLinearGradient(0, top, 0, H); q.addColorStop(0, `rgba(255,253,248,${.35 * M})`); q.addColorStop(.3, `rgba(254,251,245,${.72 * M})`); q.addColorStop(1, `rgba(244,245,250,${.62 * M})`); g.fillStyle = q; g.fillRect(0, top, W, H + 400 - top); }      // 太阳高了，朝光的雪是暖白的，蓝只留给影子
    snowField(CAM.z, 2300, N > .5 ? [24, 34, 82] : M > .5 ? [122, 152, 214] : [92, 108, 178], N > .5 ? [116, 134, 190] : M > .5 ? [255, 252, 244] : [250, 226, 226], .45 + .8 * Math.abs((N > 0 ? N : M) - .5), [830, 1150]);
    // 长影子。清晨太阳低，在右边：画面外的杉和电线杆，影子一道道往左铺过来。到了老街太阳在镜头背后偏左，对面的影子铺到路上
    if (SUN > .02 && N < 1) { const a = .7 * SUN * (1 - N) * (1 - smoother((CAM.x - 60) / 380)); if (a > .01) for (const [X, Z, l, w, dz] of [[1240, 660, 1500, 46, -.1], [1500, 470, 1650, 60, -.06], [1100, 300, 1200, 26, .05], [1300, 1290, 1300, 50, -.05]]) snowCast(X, Z, l, w, [84, 92, 172], a, dz); }
    if (M > .02 && CAM.x > 500) for (let n = Math.floor((CAM.x - 1500) / 940); n <= Math.ceil((CAM.x + 700) / 940); n++) { const X = n * 940 + 200 * rnd(n, 51), a = .95 * M, c = [96, 128, 204]; snowCast(X, -620, 640, 32, c, a, 2.1); if (n % 2) { snowCast(X + 252, -90, 230, 19, c, a, .75); snowCast(X + 330, 80, 120, 15, c, a, 5); snowCast(X + 402, 225, 210, 13, c, a, .9); } else snowCast(X + 300, -80, 330, 13, c, a, 1.75); }
    const road = []; for (let X = X0 - 2400; X <= X0 + 2400; X += 120) road.push([X, 840 + 14 * wob(X, 2)]); strip(road, 300, C('rgba(126,140,192,.42)', 'rgba(22,29,66,.42)'));
    const dark = C('rgba(88,104,162,.55)', 'rgba(12,17,46,.6)'), lite = C('rgba(246,226,228,.6)', 'rgba(118,134,190,.4)');
    for (const z of [868, 1034]) { const r = []; for (let X = X0 - 2400; X <= X0 + 2400; X += 90) r.push([X, z + 7 * wob(X, z)]); strip(r, 30, dark); strip(r.map(([X, Z]) => [X, Z + 30]), 7, lite); }
    if (CAM.x > 700) return;
    const arc = [[-150, -80], [-60, 330], [-330, 700], [-1150, 860]];                   // 早先一辆车拐进来压的弯辙，从画面下边带到巴士
    for (const o of [-84, 84]) { strip(curve(arc, o), 34, dark); strip(curve(arc, o + 25), 9, C('rgba(70,84,150,.4)', 'rgba(6,10,34,.45)')); strip(curve(arc, o + 34), 8, lite); strip(curve(arc, o - 5), 5, C('rgba(226,220,240,.35)', 'rgba(96,112,170,.3)')); }
    for (let i = 0; i < 46; i++) { const k = i / 45, X = lerp(DOOR.X - 6, 205, k) + 46 * Math.sin(k * 3) + (i % 2 ? 9 : -9) + rnd(i, 61) * 26, Z = lerp(DOOR.Z - 40, 900, k) + rnd(i, 62) * 14; gEll(X, Z, 9, 15, dark); }
  }
  const foot = (X, Z) => { gEll(X - 10, Z + 2, 28, 13, C('rgba(66,70,136,.3)', 'rgba(8,12,36,.34)')); if (SUN > 0 && N < 1) snowCast(X - 6, Z + 2, 260, 24, [78, 84, 164], .62 * SUN * (1 - N), -.04); };      // 晨光低，影子往左拖得长

  // 坐车离开或回来时，雪山这张图的边会进画面，边是直的：裁成一道慢慢下去的山脊。早上裁右边，夜里裁左边
  function shoulder(far) {
    const L = CAM.x < 0, x = L ? -238 - CAM.x * .36 : 1082 - CAM.x * .36, w = L ? 640 * smoother((-CAM.x - 660) / 520) : -420 * smoother((CAM.x - 60) / 760), out = L ? 2400 : -2400;
    g.save(); g.beginPath(); g.moveTo(x, far + 60);
    for (let i = 0; i <= 30; i++) { const k = i / 30; g.lineTo(x + w * (Math.pow(k, .7) + .05 * Math.sin(k * 11) * (1 - k) + .03 * (rnd(i, 5) - .5)), far + 40 - 620 * k); }
    g.lineTo(x + w, -200); g.lineTo(x + out, -200); g.lineTo(x + out, far + 60); g.closePath(); g.clip();
  }
  // ======== 整个布景。o：{h 钟点（可以传 23 → 31.2，走过半夜到早上）, t, busX 巴士车头, people} ========
  function stage(o) {
    const keepSun = SNOW_SUN, keepM = M, keepN = N, keepKN = KN, keepS = SUN, tone = wdTone(o.h), H24 = wdHour(o.h);
    N = KN = tone.night; M = wdStep(H24, 8.7, 11) * (1 - N) * (H24 <= 14 ? 1 : 0); SUN = H24 < 12.1 ? smoother((H24 - 6.2) / 2.5) * (1 - M) : 0;      // SUN：晨光照到几成
    const far = H / 2 + CAM.y * FOC / 3726;                   // 雪地的后沿在画面上多高；山脚比它低一点
    if (!o.wall) { sky(o.h, {hz: 1400, t: o.t}); if (o.road && o.plain !== 0) { g.globalAlpha = o.plain === undefined ? 1 : o.plain; mountains('plain', o.h, far + 14, {par: 0, far: .2, s: 1.35}); g.globalAlpha = 1; } if (CAM.x < 3600) { const cut = CAM.x < -660 || CAM.x > 60; if (cut) shoulder(far); mountains('naeba', o.h, far + BASE - 1071, {t: o.t, dx: -CAM.x * .36}); if (cut) g.restore(); } }                 // wall：一面墙把天和山全挡住了
    SNOW_SUN = M > .5 ? -1 : 1;                               // 苗场的清晨太阳在右边；到了老街换成下午那一边
    ground(far - 1); SNOW_SUN = 1;
    plane(3300, () => baked('woods', -3000, 3400, -760, 30, .34, () => { for (let i = 0; i < 44; i++) { const x = -2900 + i * 142 + rnd(i, 2) * 80; if (x > 640 && x < 1300) continue; cedarK(x, 0, 330 + 300 * rnd(i, 3) * (x > 1300 || x < -900 ? 1.2 : .7), i, C('#4d628f', '#141f2c')); } }));
    plane(3000, () => { if (CAM.x > 400) g.translate(-.5 * (CAM.x - 400), 0); baked('tower', 440, 1450, -1640, 10, .42, tower, [[0, 0], [.42, 0], [.82, .4], [.84, 1], [1, 1]]); });      // 车开出去以后高楼走得快一点，老街进画面时已经看不见它
    plane(2300, () => baked('wing', -1060, 470, -600, 10, .5, wing, [[0, .12], [1, .5]]));
    plane(1900, () => baked('mid', -2300, 2300, -640, 30, .5, () => { for (const [x, h] of [[-1960, 420], [-1700, 520], [-1420, 380], [-1190, 300], [1020, 330], [1190, 500], [1420, 400], [1660, 560], [1930, 430], [2160, 500]]) cedarK(x, 0, h, x, C('#3d527f', '#121c2a')); }));
    plane(1600, () => baked('lobby', 90, 930, -400, 10, .62, lobby, [[0, .1], [1, .4]]));
    if (N > 0) { lit(DOOR.X, 130, 1590, 470, [255, 168, 80], .34 * N); gGlow(DOOR.X, 1400, 360, 300, [255, 176, 92], .72 * N); gGlow(DOOR.X - 90, 1060, 360, 360, [255, 170, 90], .42 * N); }
    if (o.road) { SNOW_SUN = -1; o.road(); SNOW_SUN = 1; }
    plane(1240, () => baked('bankB', -2000, 2000, -170, 34, .75, () => { bank(-2000, 250, 78, 3, 26, 30); bank(600, 2000, 96, 6, 26, 30); }, [[0, 0], [.4, 0], [.7, 1], [1, 1]]));
    // 巴士和人，按远近排
    const list = o.people.map(p => ({Z: p.Z, f: () => { foot(p.X, p.Z); stand(p.X, 0, p.Z, () => person(p.who, {shadow: 0, t: o.t, tone: ['#4c5288', .16 + .1 * N], ...p.o})); }}));
    list.push({Z: BUS.Z, f: () => {
      const L = BUS.L * BUS.s; gEll(o.busX - L / 2 - 14, BUS.Z - 8, L * .53, 56, C('rgba(62,70,136,.46)', 'rgba(8,12,36,.5)'));
      plane(BUS.Z, () => { g.translate(o.busX, 0); g.scale(BUS.s, BUS.s); baked('bus', -BUS.L - 20, 40, -320, 6, 1.35, bus, [[0, 0], [.4, 0], [.7, .25], [.92, 1], [1, 1]]);
        if (o.up) riders(o.up); else if (o.seats) { AL = o.seats; baked('seats', -BUS.L + 20, -40, -240, -136, 1.35, seats); AL = 1; }
        for (const x of [-BUS.L + 128, -112]) for (let i = 0; i < 5; i++) { const a = o.busX / BUS.s / 38 + i * TAU / 5; fC(x + Math.cos(a) * 12.5, -38 + Math.sin(a) * 12.5, 2.6, C('#56618f', '#2b355f')); } });
      if (o.spray) for (let i = 0; i < 9; i++) { const q = fract(o.t * 2.3 + i / 9), x = o.busX - 90 - (i % 2) * 330 - q * 190; lit(x, 14 + 46 * q * (.5 + .5 * rnd(i, 3)), BUS.Z - 30, 34 + 60 * q, [240, 244, 255], (.17 - .1 * M) * o.spray * Math.sin(q * Math.PI), 1.2); }      // 车轮带起来的雪
      if (N > 0) gGlow(o.busX - 280, BUS.Z - 120, 270, 90, [255, 190, 110], .16 * N);
    }});
    list.sort((a, b) => b.Z - a.Z).forEach(p => p.f());
    // 近处：雪堤和杉枝
    if (SUN > 0 && N < 1) { const a = SUN * (1 - N); glowAt([255, 178, 172], .66 * a, 1040, 1350, 640, 170, 1.2); glowAt([255, 204, 176], .55 * a, 1100, 1290, 440, 80, 1.1); }      // 晨光落在雪地右边
    const near = CAM.z + 40 - (Z0 + PUSH);                      // 坐车的时候，近处的雪堤跟镜头保持一样远
    for (let n = Math.floor((CAM.x + 1000) / 1560); n >= Math.floor((CAM.x + 660) / 1560); n--) plane(o.road ? near : 40, () => { g.translate(n * 1560, o.sink || 0); baked(n ? 'bankN' : 'bankF', -900, 900, -130, 260, 1.4, () => { bank(-900, 900, 62, 11, 258, 0, {r: 46, tilt: .12, rough: 1.45, wave: 260}); g.globalCompositeOperation = 'source-atop'; g.fillStyle = vg(-60, 200, C('rgba(96,104,176,.1)', 'rgba(34,52,142,.56)'), C('rgba(84,94,168,.6)', 'rgba(16,26,84,.82)')); g.fillRect(-900, -130, 1800, 400); const q = g.createLinearGradient(770, 0, 900, 0); q.addColorStop(0, 'rgba(0,0,0,0)'); q.addColorStop(1, '#000'); g.globalCompositeOperation = 'destination-out'; g.fillStyle = q; g.fillRect(770, -130, 140, 400); g.globalCompositeOperation = 'source-over'; }, n ? [[0, .42], [1, .42]] : [[0, 0], [.44, 0], [.7, .3], [1, .42]]); });
    if (CAM.x < 1100) for (const [X, Y, sd, fl, sc, r] of [[-700, 104, 3, 0, 1, 0], [-250, 118, 1, 0, .8, .06], [-262, 62, 2, 0, 1, .02], [258, 92, 2, 1, .72, .1], [270, 46, 3, 1, 1, .02], [640, 100, 1, 1, 1, .05], [250, 96, 3, 0, .86, .04], [262, 48, 1, 0, 1, .03], [626, 98, 2, 0, 1, .05]])      // 后三枝平时在画外，车开起来镜头扫过去才看见，把前面几枝的断头接上
      stand(X, Y, -90, () => { g.rotate(r + .011 * Math.sin(o.t * 1.5 + sd * 1.9 + X) + .005 * Math.sin(o.t * 2.7 + X)); g.scale(sc, sc); baked('bough' + sd, -10, 380, -50, 180, 2.4, () => bough(sd)); }, fl);
    N = keepN; KN = keepKN; SUN = keepS; M = keepM; SNOW_SUN = keepSun;
  }

  // ======== 早上的动作 ========
  // 导游站在车头边招手；三位一起走过来，边走边抬头看山，绕过车头上车；导游跟着上，人齐了车起步
  const at = (pts, d) => { for (let i = 1; i < pts.length; i++) { const [ax, az] = pts[i - 1], [bx, bz] = pts[i], n = Math.hypot(bx - ax, bz - az); if (d <= n || i === pts.length - 1) { const k = clamp(d / n); return {X: lerp(ax, bx, k), Z: lerp(az, bz, k), end: d >= n && i === pts.length - 1, yaw: Math.atan2(bx - ax, -(bz - az)) * 180 / Math.PI}; } d -= n; } };
  const len = pts => pts.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);
  const walked = (u, a, v) => { const s = Math.max(0, u - a), r = .3; return s < r ? v * s * s / (2 * r) : v * (s - r / 2); };     // 起步有 .3 秒加速
  const NOSE = [[4, 1010], [0, 1110], [-80, 1120]];           // 绕过车头的路
  const turn = (a, b, k) => a + ((((b - a) % 360) + 540) % 360 - 180) * k;
  // 抬头看山：身体转向左后方，头仰起来，脸还看得见。k 是做到几成
  const gaze = (yaw, k) => ({yaw: turn(yaw, -132, k), headYaw: turn(yaw, -72, k), headPitch: 24 * k, face: k > .5 ? 'wow' : 'smile'});
  const staff = k => [DOOR.X - 128, DOOR.X + 128].map((X, i) => ({who: 'hotel', X, Z: 1500, o: {pose: k > .01 ? 'bow' : 'stand', yaw: i ? -38 : -18, k}}));
  const START = -92;                                          // 起步前面朝巴士（朝左）
  const WALK = [['g1', .02, 250], ['g2', .06, 250], ['g0', .1, 285]], LAST_ON = [1.35, 250];      // 谁、第几秒动身、每秒走多少厘米；LAST_ON 是导游，最后一个上车
  function morning(u) {
    const out = staff(0);
    // 三位一起动身，边走边抬头看一眼山；离车头远的走得快一点，到车头正好前后脚
    for (const [who, a, v] of WALK) {
      const dist = walked(u, a, v), q = at([SPOT[who], ...NOSE], dist); if (q.end) continue;
      const go = clamp((u - a) / .2), look = smoother((u - .1) / .3) * (1 - smoother((u - .75) / .3)), yaw = turn(START, q.yaw, smoother((u - a) / .3));
      out.push({who, X: q.X, Z: q.Z, o: {pose: go > 0 ? 'walk' : 'stand', go, ph: dist / STRIDE * Math.PI, yaw, headYaw: turn(yaw, -72, look), headPitch: 24 * look, face: look > .5 ? 'wow' : 'smile'}});
    }
    // 导游招手，看他们都过去了，最后一个上车
    const dg = walked(u, ...LAST_ON), q = at([SPOT.guide, ...NOSE], dg), wave = smoother((u - .05) / .3) * (1 - smoother((u - 1.0) / .3));
    if (!q.end) out.push({who: 'guide', X: q.X, Z: q.Z, o: dg > 0 ? {pose: 'walk', yaw: turn(50, q.yaw, smoother((u - LAST_ON[0]) / .3)), ph: dg / STRIDE * Math.PI} : {pose: wave > .01 ? 'wave' : 'stand', yaw: 50, k: wave, face: 'smile'}});
    return out;
  }
  const am = u => ({h: lerp(...HOUR[0], clamp(u / DUR[0])), t: u, busX: BUS.X, people: morning(u)});

  shot(0, {
    cam: u => drift(u), vout: driftV(DUR[0]),
    draw: u => stage(am(u)),
    // 车门在背面，画面里没有关门的动作：导游上了车就算关门
    moments: d => {
      const who = [...WALK, ['guide', ...LAST_ON]], path = w => len([SPOT[w], ...NOSE]), end = d + 1;
      return [...who.flatMap(([w, ...q]) => footfalls('step_am', w, u => walked(u, ...q), path(w), 0, end)), ['bus_door_close', '人齐了，关车门', firstAt(u => walked(u, ...LAST_ON), path('guide'), 0, end), undefined, {drawn: false}]];
    },
    // 给第 6 镜用
    stage, baked, am, at, len, walked, turn, gaze, staff, NOSE, START, SPOT, BUS, drift, driftV,
  });
})();
