// 第 3 镜 → 第 4 镜：热气漫上来，停下来就是雪坡
// 0 到 0.4 秒：她呼出的那口气和水面上已有的几缕，长成一条条往右上斜着卷的长缕，头圆尾散，根连着水面，只有朝左下的边透着暖光；缕和缕之间的黑水慢慢合拢
// 0.4 到 0.65：五层叠成厚厚一片，从左下漫到右上；
// 0.5 起热气从左下开始沉下去，起伏停住的地方就是雪面，树、轨迹、人从里面露出来；夜的蓝灰同时亮成早上的淡青白
// 做法：每个地方有一个「轮到它的先后」p，左下是 0，右上是 1。漫的前沿、散的前沿是同一个 p 上一前一后的两条线，所以永远有方向，不会整屏一起变白。
// 热气在 12 像素一格的粗网格上算，上色时每个像素去旁边随机一点的地方取，边就散成颗粒，和第 3 镜的热气是同一种
(() => {
  const LEN = 1.05, MS = 12, GW = W / MS + 1, GH = H / MS + 1, N = GW * GH, PW = W / 2, PH = H / 2, KEYS = [0, .18, .46];
  const C = c => hex(c).slice(0, 3), mx = (a, b, k) => [0, 1, 2].map(i => a[i] + (b[i] - a[i]) * k), ss = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const NT = (() => { const a = new Float32Array(65536); let s = 5231; for (let i = 0; i < 65536; i++) { s = (s + 0x6D2B79F5) | 0; let q = Math.imul(s ^ (s >>> 15), 1 | s); q = (q + Math.imul(q ^ (q >>> 7), 61 | q)) ^ q; a[i] = ((q ^ (q >>> 14)) >>> 0) / 2147483648 - 1; } return a; })();
  function ns(x, y) { const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const a = (j & 255) << 8, b = (j + 1 & 255) << 8, p = i & 255, q = i + 1 & 255, m = NT[a | p], n = NT[b | p], c = m + (NT[a | q] - m) * u; return c + (n + (NT[b | q] - n) * u - c) * v; }
  // 一朵一朵的：圆鼓鼓的，朵和朵之间是深的缝。每一层转个角度、扭一下，不会看出横平竖直
  const puffs = (x, y) => { const w = ns(x * .7 + 11, y * .7) * .4, X = x * .83 + y * .56 + w, Y = y * .83 - x * .56 + w * .6; return 1.5 * Math.abs(ns(X, Y)) + .75 * Math.abs(ns(X * 1.5 - Y * 1.3 + 7, Y * 1.5 + X * 1.3)) + .34 * Math.abs(ns(X * 4.1 + 1, Y * 4.1 + X)); };

  // -------- 两头的画 -------- 都现调前后两镜。第 4 镜的头一格存一张；第 3 镜接着往下演的 KEYS 三格各存一张，中间匀着过渡，省下时间画热气
  const D = k => CUT[k + 1] - CUT[k] - (GAP[k] || 0), shots = {};
  const scene = (k, u, t) => { SCN[k].draw(u, D(k), t); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; };
  // 就在正片的画布上画一遍、抄下来、擦掉：第 4 镜烘焙时要拿正片的画布当草稿，换一张画布给它会出错。只在第一次要用时做
  function still(key, k, u, t) { if (shots[key]) return shots[key]; const c = canvas(W, H), cam = {...CAM}, p = SCN[k].cam(u, D(k)); CAM.x = p[0]; CAM.y = p[1]; CAM.z = p[2]; g.save(); g.clearRect(0, 0, W, H); g.save(); scene(k, u, t); g.restore(); c.getContext('2d').drawImage(g.canvas, 0, 0); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); g.restore(); Object.assign(CAM, cam); return shots[key] = c; }
  const bath = (t0, h) => still('bath' + h, 2, D(2) + h, t0 + h), snow = t0 => still('snow', 3, 0, t0 + LEN);

  // -------- 热气 --------
  const LAYERS = [0, 1, 2, 3, 4].map(i => ({late: i * .085, size: 1 / (300 + i * 40), up: 520 + i * 130, side: 150 + i * 40, seed: i * 17.3 + 4, shade: i / 4}));      // 0 最远、最先到、最暗；4 最近、最后到、最亮
  const P = new Float32Array(N), CU = new Uint32Array(N * 4), SN = new Float32Array(N * 3); let art = null;
  function setup(t0) {
    if (art) return art; KEYS.forEach(h => bath(t0, h)); art = {c: canvas(PW, PH), at: new Uint16Array(PW * PH), gr: new Uint8Array(PW * PH)}; art.im = art.c.getContext('2d').createImageData(PW, PH); art.px = new Uint32Array(art.im.data.buffer);
    for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) { const x = i * MS, y = j * MS, d = Math.hypot(x - 150, (y - 420) * 1.1); P[j * GW + i] = .74 * (1 - y / H) + .26 * x / W - .3 * Math.exp(-d * d / 78000); }        // 她呼出的那口气在左上，那里早一点起
    for (let j = 0; j < PH; j++) for (let i = 0; i < PW; i++) { const n = j * PW + i, x = clamp(Math.round((i * 2 + 14 * NT[(n * 13 + 5) & 65535]) / MS), 0, GW - 1), y = clamp(Math.round((j * 2 + 14 * NT[(n * 29 + 11) & 65535]) / MS), 0, GH - 1); art.at[n] = y * GW + x; art.gr[n] = (NT[(n * 7 + 3) & 65535] + 1) * 1.999; }
    // 雪坡缩得很小再读出来，只剩大的明暗：热气最后的颜色就是它
    const c = canvas(GW, GH), x = c.getContext('2d', {willReadFrequently: true}); x.imageSmoothingQuality = 'high'; const h = canvas(W / 40, H / 40), y = h.getContext('2d'); y.imageSmoothingQuality = 'high'; y.drawImage(snow(t0), 0, 0, h.width, h.height); x.drawImage(h, 0, 0, GW, GH); const d = x.getImageData(0, 0, GW, GH).data; for (let n = 0; n < N; n++) for (let k = 0; k < 3; k++) SN[n * 3 + k] = d[n * 4 + k];
    return art;
  }
  const NIGHT = [mx(C(PAL.cloth), C(PAL.eve), .3), mx(mx(C(PAL.sh1), C(PAL.steel), .5), C(PAL.skin), .1)], DAWN = [mx(C(PAL.sh2), C(PAL.dusk), .2), mx(C(PAL.sh1), C(PAL.half), .3)], WARM = mx(C(PAL.amber), C(PAL.skin), .7);
  const front = s => -.19 + 1.95 * Math.pow(s / .68, 1.12), clear = s => { const x = clamp((s - .41) / (LEN - .41)); return -.3 + 1.95 * x * (.6 + .4 * x); };       // 漫到哪、散到哪。一头一尾正好都在画外
  // 一条条长缕：[第几层, 几秒起, 长多久, 粗, 根 x, 根 y, 长, 往哪走（度，0 是右，90 是上）, 扭多少, 头往哪边卷]
  // 远的从水面已有的薄雾和她左边那口气里长出来；近的粗，有一整缕从脸前面过去
  const PLUMES = [[0, 0, .4, 92, 520, 1130, 860, 34, 15, 1], [0, .02, .42, 100, 60, 1230, 900, 38, 16, 1],
    [1, 0, .37, 104, -60, 700, 760, 52, -16, 1], [1, .04, .4, 130, 250, 1450, 1050, 40, 15, 1], [1, .08, .38, 110, 700, 1430, 800, 46, -14, 1],
    [2, .07, .37, 160, -120, 1560, 1150, 42, 15, 1], [2, .1, .36, 170, 400, 1830, 1150, 44, -14, 1],
    [3, .13, .33, 230, -120, 2060, 1350, 46, 14, 1], [3, .12, .3, 270, -260, 900, 1350, 25, 10, 1], [3, .16, .32, 230, 560, 2100, 1250, 50, -13, 1],
    [4, .2, .3, 320, -330, 1900, 1650, 42, 13, 1], [4, .2, .3, 330, 250, 2240, 1900, 52, -12, 1], [4, .2, .26, 340, -380, 1010, 1900, 29, 10, 1]].map(([z, at, dur, R, x, y, len, dir, bend, roll], i) => ({z, at, dur, R, x, y, len, dir: dir / 360 * TAU, bend: bend / 360 * TAU, roll, seed: i * 2.4}));
  const PW5 = LAYERS.map(() => new Float32Array(N)), PS5 = LAYERS.map(() => new Float32Array(N)), PT5 = LAYERS.map(() => new Float32Array(N));       // 每层：离边多深、朝左下多少、离根多远
  function grow(s) {
    for (const w of PW5) w.fill(-1);
    for (const {z, at, dur, R, x: x0, y: y0, len, dir, bend, roll, seed} of PLUMES) {
      const u = (s - at) / dur; if (u <= 0) continue; const x = Math.min(1, u), fat = (.5 + .5 * ss(0, 1, x)) * (1 + .9 * Math.max(0, u - 1)), far = len * (.16 + .84 * (1 - Math.pow(1 - x, 1.6))), thin = ss(0, .3, x), W5 = PW5[z], S5 = PS5[z], T5 = PT5[z];
      const put = (X, Y, r, q) => {
        const i0 = Math.max(0, Math.ceil((X - r) / MS)), i1 = Math.min(GW - 1, Math.floor((X + r) / MS)), j0 = Math.max(0, Math.ceil((Y - r) / MS)), j1 = Math.min(GH - 1, Math.floor((Y + r) / MS)), h = 1 / r;
        for (let j = j0; j <= j1; j++) { const v = (j * MS - Y) * h; for (let k = i0; k <= i1; k++) { const e = (k * MS - X) * h, l = e * e + v * v; if (l >= 1) continue; const w = 1 - Math.sqrt(l), o = j * GW + k; if (w > W5[o]) { W5[o] = w; S5[o] = (v - e) * .707; T5[o] = q * thin; } } }
      };
      // 身子：从根一路走到头，走的时候左右扭；根在水面上摊开
      const n = z > 2 ? 52 : 26, st = far / n; let X = x0, Y = y0, a = dir; for (let i = 0; i <= n; i++) { const q = i / n; a = dir + bend * Math.sin(q * far / len * 5.6 + seed - s * 3); put(X, Y, R * fat * (.34 + .5 * Math.pow(q, .8) + .5 * ss(.25, 0, q)), q); X += Math.cos(a) * st; Y -= Math.sin(a) * st; }
      // 头：微微往回卷，越卷越小
      for (let i = 0; i < 7; i++) { a += roll * (.12 + i * .045); const e = R * fat * .3; X += Math.cos(a) * e; Y -= Math.sin(a) * e; put(X, Y, R * fat * (.86 - i * .075), 1); }
    }
  }
  function steam(s) {
    const wisps = s < .62, late = .6 * (1 - ss(.27, .47, s)), bite = lerp(.07, .24, ss(.3, .47, s)); if (wisps) grow(s);
    const young = 1 - ss(.12, .32, s), thick = [1 - .5 * young, 1 - .4 * young, 1 - .2 * young, 1, 1], soft = [.4, .32, .16, 0, 0].map(v => v * young);       // 刚长出来的薄、边软，远的更薄
    // late：整片的热气晚一步才到，只来合拢长缕之间的缝
    const F = front(s) - late, Q = clear(s), go = s - .5 * s * s / LEN, day = ss(.3, .82, s), calm = ss(.45, .98, s);      // go：往上涌的路程，越走越慢，到头正好停住
    for (let j = 0, n = 0; j < GH; j++) for (let i = 0; i < GW; i++, n++) {
      const p = P[n], x = i * MS, y = j * MS; let r = 0, q = 0, b = 0, a = 0;
      if (wisps || F - p > -.45) for (let z = 4; z >= 0 && a < .996; z--) {      // 从近往远叠，盖满了后面的就不用算
        const L = LAYERS[z], room = F - p - L.late, pw = wisps ? PW5[z][n] : -1; if (room < -.3 && pw < 0) continue;
        const v = puffs((x - L.side * go) * L.size + L.seed, (y + L.up * go) * L.size * 1.25 + L.seed), w = room + bite * (v - .7); let d = ss(0, .1, w) * (.4 + .6 * ss(.02, .3, w)), lit = ss(.24, 0, w) * .25, dark = 0;
        if (pw >= 0) { const q = PT5[z][n], al = (x - y) * .7, ac = (x + y) * .7, st = ns(al / 460 - go * 1.6 + L.seed, ac / 105 + .5 * ns(al / 300, ac / 300)) + .45 * ns(al / 260 - go * 2.4, ac / 48 + L.seed), e = pw + st * lerp(.5, .26, q) + .07 * (v - .6), dp = ss(-.04, lerp(.72, .34, q) + soft[z], e) * ss(0, lerp(.7, .3, z / 4), q) * thick[z]; /* st：顺着走向拉长的丝，把边啃开 */ if (dp > d) { d = dp; lit = ss(.12, .6, PS5[z][n]) * ss(.62, .2, pw) * .9; dark = (.55 * (e - .45) - .3 * PS5[z][n]) * (1 - ss(.36, .47, s)); } } if (d <= 0) continue;
        const f = (1 - a) * d, k = clamp(.75 * (v - .15) + .3 * L.shade + dark), warm = (1 - day) * lit * .8; let c0 = 0;
        for (let e = 0; e < 3; e++) { const nt = NIGHT[0][e] + (NIGHT[1][e] - NIGHT[0][e]) * k, dn = DAWN[0][e] + (DAWN[1][e] - DAWN[0][e]) * k; let m = nt + (dn - nt) * day; m += (SN[n * 3 + e] - m) * calm * (.55 + .45 * k); m += (WARM[e] - m) * warm; if (e === 0) r += m * f; else if (e === 1) q += m * f; else b += m * f; }
        a += f;
      }
      // 散：贴着雪面一片片薄下去，高的地方先露
      const pl = .74 * (1 - y / H) + .26 * x / W; let out = 0; if (Q - pl > -.25) { const v = ns(x / 300 + 3, (y + 260 * go) / 170 + 8) * .16 + ns(x / 120, (y + 260 * go) / 80) * .06; out = ss(0, .34, Q - pl + v); }
      const al = a * (1 - out) * 255; if (al < 2) { CU[n * 4] = CU[n * 4 + 1] = CU[n * 4 + 2] = CU[n * 4 + 3] = 0; continue; }
      for (let e = 0; e < 4; e++) { const o = (e - 1.5) * 2.6, h = 1 / a, v = c => { c = c * h + o; return c > 255 ? 255 : c < 0 ? 0 : c; }; CU[n * 4 + e] = (al > 250 ? 255 : al) << 24 | v(b) << 16 | v(q) << 8 | v(r); }      // 每格四种深浅，挑着用就是颗粒
    }
    const px = art.px, at = art.at, gr = art.gr; for (let m = 0; m < px.length; m++) px[m] = CU[at[m] << 2 | gr[m]];
    art.c.getContext('2d').putImageData(art.im, 0, 0);
  }

  link(2, {
    len: LEN,
    cam: s => { const a = SCN[2].cam(D(2) + Math.min(s, KEYS[2]), D(2)), b = SCN[3].cam(0, D(3)), k = mvS(s, .45, LEN); return a.map((v, i) => lerp(v, b[i], k)); },
    moments: () => [['l3_rise', '热气涌上来', 0, .6], ['l3_white', '热气厚成一片，开始露出雪坡', .55], ['l3_snow', '热气停住，就是雪坡', .55, LEN]],
    draw(s, t) {
      const t0 = t - s; if (s >= LEN - 1e-4) return void g.drawImage(snow(t0), 0, 0); setup(t0); steam(s); const Q = clear(s);
      // 底下：还没散到的地方是温泉，散过的地方是雪坡。两边的交界总在最厚的热气后面
      if (Q < .8) { const i = s < KEYS[1] ? 0 : 1, k = clamp((s - KEYS[i]) / (KEYS[i + 1] - KEYS[i])); g.drawImage(bath(t0, KEYS[i]), 0, 0); if (k > 0) { g.globalAlpha = k; g.drawImage(bath(t0, KEYS[i + 1]), 0, 0); g.globalAlpha = 1; } }
      if (s > .41) {
        // p 小于 Q + .24 的那一半：一条斜线切开
        const y = x => H * (1 - (Q + .24 - .26 * x / W) / .74), k = 1 - ss(.5, .97, s); g.save(); g.beginPath(); g.moveTo(0, y(0)); g.lineTo(W, y(W)); g.lineTo(W, H + 9); g.lineTo(0, H + 9); g.clip(); g.drawImage(snow(t0), 0, 0);
        if (k > 0) { g.fillStyle = css(C(PAL.eve), .5 * k); g.fillRect(0, 0, W, H); } g.restore();
      }
      g.imageSmoothingEnabled = true; g.drawImage(art.c, 0, 0, W, H);
    },
  });
  function css(c, a) { return `rgba(${c.map(Math.round).join()},${a})`; }
})();
