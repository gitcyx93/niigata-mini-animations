// 第 3 镜 → 第 4 镜：热气漫上来，停下来就是雪坡
// 0 到 0.12 秒：贴着水面的薄雾沿水面横着变厚；0.12 到 0.45：三层雾墙一层接一层往右上推，每层是连着的一整片，只有上沿看得见云头，最后合上右上角的木桶
// 0.32 到 0.45：雾墙交给五层圆朵的热气，厚成一片；
// 0.5 起热气从左下开始沉下去，起伏停住的地方就是雪面，树、轨迹、人从里面露出来；灯照的暖白同时凉成早上的淡青白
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

  // -------- 两头的画 -------- 都现调前后两镜。第 4 镜的头一格存一张，只用来取雪的颜色；第 3 镜接着往下演的 KEYS 三格各存一张，中间匀着过渡，省下时间画热气
  const D = k => CUT[k + 1] - CUT[k] - (GAP[k] || 0), shots = {};
  const scene = (k, u, t) => { SCN[k].draw(u, D(k), t); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; };
  // 就在正片的画布上画一遍、抄下来、擦掉：第 4 镜烘焙时要拿正片的画布当草稿，换一张画布给它会出错。只在第一次要用时做
  function still(key, k, u, t) { if (shots[key]) return shots[key]; const c = canvas(W, H), cam = {...CAM}, p = SCN[k].cam(u, D(k)); CAM.x = p[0]; CAM.y = p[1]; CAM.z = p[2]; g.save(); g.clearRect(0, 0, W, H); g.save(); scene(k, u, t); g.restore(); c.getContext('2d').drawImage(g.canvas, 0, 0); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); g.restore(); Object.assign(CAM, cam); return shots[key] = c; }
  const bath = (t0, h) => still('bath' + h, 2, D(2) + h, t0 + h), snow = t0 => still('snow', 3, 0, t0 + LEN);

  // 末段的雪坡每格现画：她、影子、缆椅在交接之前就在动，走到第 4 镜的 0 秒正好接上。第 4 镜最早从 -0.3 秒画起，再早就停在那一格，那时还埋在热气里
  function live(s, t) { const u = Math.max(-.3, Math.min(0, s - LEN)); delete shots.live; const c = still('live', 3, u, t - s + LEN + u); return c; }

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
  const NIGHT = [mx(C(PAL.cloth), C(PAL.eve), .3), mx(mx(C(PAL.sh1), C(PAL.steel), .5), C(PAL.skin), .1)], LAMP = [mx(C(PAL.sh1), C(PAL.skin), .5).map(v => v * .9), mx(C(PAL.paper), C(PAL.skin), .16)], DAWN = [mx(C(PAL.sh2), C(PAL.dusk), .2), mx(C(PAL.sh1), C(PAL.half), .3)], WARM = mx(C(PAL.amber), C(PAL.skin), .7);
  const front = s => -.19 + 1.95 * Math.pow(s / .68, 1.12), clear = s => { const x = clamp((s - .41) / (LEN - .41)); return -.3 + 1.95 * x * (.6 + .4 * x); };       // 漫到哪、散到哪。一头一尾正好都在画外
  // 雾墙，从远到近三层：[什么时候推到哪, 小起伏多高, 多宽, 边上半透明那一圈宽, 自己的明暗, 云头：沿着上沿的位置、探出多少、半径]。远的小而清楚、先到；近的大而软、慢
  const WALLS = [{k: [[.05, -.25], [.12, .1], [.2, .43], [.28, .58], [.36, .74], [.45, 1.25]], amp: 150, wide: 270, rim: 60, lit: .3, seed: 3.7, tops: [[60, 0, 130], [270, 30, 210], [455, 120, 70], [690, -20, 120], [900, 70, 270], [1150, 10, 65], [1235, -10, 95], [1500, 90, 300], [1745, 60, 80], [1890, 10, 190]]}, {k: [[.09, -.3], [.15, .02], [.21, .4], [.27, .7], [.35, .87], [.45, 1.35]], amp: 240, wide: 400, rim: 95, lit: .5, seed: 41.3, tops: [[150, 50, 350], [480, 170, 115], [610, 20, 160], [930, 120, 330], [1200, -10, 95], [1390, 30, 200], [1700, 80, 400]]}, {k: [[.14, -.4], [.22, .02], [.3, .5], [.36, .7], [.42, 1.0], [.47, 1.35]], amp: 340, wide: 600, rim: 170, lit: .76, seed: 88.9, tops: [[70, -20, 280], [430, 130, 500], [840, 60, 150], [1020, 40, 250], [1450, 150, 580], [1900, 0, 260]]}];
  // 按时刻表走，中间圆顺，不倒退
  function at(k, s) { let i = 0; if (s <= k[0][0]) return k[0][1]; if (s >= k[k.length - 1][0]) return k[k.length - 1][1]; while (s > k[i + 1][0]) i++; const sl = j => j < 0 || j > k.length - 2 ? 0 : (k[j + 1][1] - k[j][1]) / (k[j + 1][0] - k[j][0]), m = j => { const a = sl(j - 1), b = sl(j); return a && b ? 2 * a * b / (a + b) : a || b; }, h = k[i + 1][0] - k[i][0], x = (s - k[i][0]) / h, y = x * x, z = y * x; return (2 * z - 3 * y + 1) * k[i][1] + (z - 2 * y + x) * h * m(i) + (3 * y - 2 * z) * k[i + 1][1] + (z - y) * h * m(i + 1); }
  // 雾的边：离上沿多深（像素，正的在雾里）。圆顶、窄缝的起伏大小三级，每一级自己又时强时弱，云头就有大有小、疏密不匀；取样跟着往前走、又慢一点，云头就往前翻
  const lobes = [0, 0, 0];       // 顺手带出来的：小起伏、朝上多少、没加小起伏的深度
  function wall(L, F, x, y, s) {
    const go = (.74 * (1 - y / H) + .26 * x / W) * 2200, w = L.wide, S = L.seed, a0 = go - F * 2200 * .8, q0 = x * .848 + y * .53, tw = s * 2.2, wa = ns(q0 / w * .9 + S, a0 / w * .8 - tw), wb = ns(q0 / w * .9 - S, a0 / w * .8 + tw + 9), q = q0 + wa * w * .34, a = a0 + wb * w * .3;
    let f = F * 2200 - go, up = 0; for (let i = 0; i < L.tops.length; i++) { const c = L.tops[i], r = c[2], dq = q0 + wa * r * .25 - c[0] - r * .3 * Math.sin(tw * 1.6 + i * 2.3), da = go + wb * r * .25 - F * 2200 - c[1] + r * .52 - r * .16 * Math.cos(tw * 1.6 + i * 2.3), e = r - Math.sqrt(dq * dq + da * da), k = r * .62, h = Math.max(k - Math.abs(f - e), 0) / k; if (e > f) up = (da * .95 - dq * .3) / r; f = Math.max(f, e) + h * h * k * .25; }
    const m2 = ss(-.35, .5, ns(q / (w * 1.4) + S * 3, a / (w * 2))), m3 = ss(-.1, .6, ns(q / (w * .9) + S * 4, a / w + 5)), b = .8 * m2 * Math.abs(ns(q / (w * .5) + S, a / (w * .62) + 3)) + .3 * m3 * Math.abs(ns(q / (w * .19), a / (w * .24) + S)); lobes[0] = b; lobes[1] = up; lobes[2] = f; return f + (b - .3) * L.amp;
  }
  const WA = new Float32Array(N), WC = new Float32Array(N * 3);       // 雾墙叠好以后：盖住多少、什么颜色
  function walls(s) {
    const glow = 1 - .2 * ss(.33, .5, s), F = WALLS.map(L => at(L.k, s)), ember = (1 - ss(.18, .3, s)) * .6, mist = .62 * ss(0, .15, s), left = [0, 0, 0];
    for (let j = 0; j < GH; j += 2) { left.fill(-1e4); for (let i = 0; i < GW; i += 2) {      // 雾很软，隔一格算一格，中间的补
      const n = j * GW + i, x = i * MS, y = j * MS; let a = 0, r = 0, q = 0, b = 0;
      const near = Math.exp(-((x - 620) ** 2 + (y - 420) ** 2) / 800000), lamp = (.72 + .26 * near) * glow;       // 浴池的灯照着：离她和木桶越近越暖
      const add = (d, k, wm) => { const f = (1 - a) * d; for (let e = 0; e < 3; e++) { let m = NIGHT[0][e] + (NIGHT[1][e] - NIGHT[0][e]) * k; m += (LAMP[0][e] + (LAMP[1][e] - LAMP[0][e]) * k - m) * lamp; m += (WARM[e] - m) * wm; if (e === 0) r += m * f; else if (e === 1) q += m * f; else b += m * f; } a += f; };
      for (let z = 2; z >= 0; z--) {
        if (F[z] < -.24) continue; const L = WALLS[z], f = wall(L, F[z], x, y, s), v = lobes[0], up = lobes[1], side = left[z] < -9e3 ? 0 : (lobes[2] - left[z]) / MS / 2; left[z] = lobes[2]; if (f <= 0 || a > .995) continue;
        const d = .42 * ss(0, L.rim * .7, f) + .58 * ss(L.rim * .35, L.rim * 1.7, f), deep = ss(0, L.wide * 1.5, f), k = clamp(L.lit + .5 * (v - .3) + (.34 - .06 * z) * up * (1 - .5 * deep) + .06 - .14 * deep);
        add(d, k, ember * ss(-.15, .45, side) * ss(0, L.rim * .4, f) * (1 - ss(L.rim * .5, L.rim * 1.3, f)));
      }
      // 贴着水面的薄雾：横的，从左边先厚
      if (mist > 0 && a < .99) { const o = ss(700, 1000, y) * ss(30, 190, x - (y - 700) * .05), u = ns(x / 520 - s * .8, y / 74) * .6 + ns(x / 210 - s * 1.4, y / 30 + 4) * .4, d = mist * o * ss(-.35, .55, u + .5 * ss(.02, .2, s - .05 * x / W) - .25); if (d > .004) add(d, .35 + .25 * u, 0); }
      WA[n] = a; WC[n * 3] = r; WC[n * 3 + 1] = q; WC[n * 3 + 2] = b;
    } }
    const mid = (n, o) => { WA[n] = (WA[n - o] + WA[n + o]) / 2; for (let e = 0; e < 3; e++) WC[n * 3 + e] = (WC[(n - o) * 3 + e] + WC[(n + o) * 3 + e]) / 2; };
    for (let j = 0; j < GH; j += 2) for (let i = 1; i < GW; i += 2) mid(j * GW + i, 1);
    for (let j = 1; j < GH; j += 2) for (let i = 0; i < GW; i++) mid(j * GW + i, GW);
  }
  function steam(s) {
    const early = s < .56, give = ss(.32, .45, s); if (early) walls(s);       // give：雾墙交给圆朵的热气，交了多少
    const F = front(s), Q = clear(s), go = s - .5 * s * s / LEN, day = ss(.3, .82, s), calm = ss(.45, .98, s);      // go：往上涌的路程，越走越慢，到头正好停住
    for (let j = 0, n = 0; j < GH; j++) for (let i = 0; i < GW; i++, n++) {
      const p = P[n], x = i * MS, y = j * MS; let r = 0, q = 0, b = 0, a = 0;
      if (give > 0 && F - p > -.45) for (let z = 4; z >= 0 && a < .996; z--) {      // 从近往远叠，盖满了后面的就不用算
        const L = LAYERS[z], room = F - p - L.late; if (room < -.3) continue;
        const v = puffs((x - L.side * go) * L.size + L.seed, (y + L.up * go) * L.size * 1.25 + L.seed), w = room + .24 * (v - .7), d = ss(0, .1, w) * (.4 + .6 * ss(.02, .3, w)), lit = ss(.24, 0, w) * .25;
        if (d <= 0) continue;
        const f = (1 - a) * d, k = clamp(.75 * (v - .15) + .3 * L.shade), warm = (1 - day) * lit * .8; let c0 = 0;
        for (let e = 0; e < 3; e++) { const n0 = NIGHT[0][e] + (NIGHT[1][e] - NIGHT[0][e]) * k, nt = n0 + (LAMP[0][e] + (LAMP[1][e] - LAMP[0][e]) * k - n0) * .74, dn = DAWN[0][e] + (DAWN[1][e] - DAWN[0][e]) * k; let m = nt + (dn - nt) * day; m += (SN[n * 3 + e] - m) * calm * (.55 + .45 * k); m += (WARM[e] - m) * warm; if (e === 0) r += m * f; else if (e === 1) q += m * f; else b += m * f; }
        a += f;
      }
      if (early) { const w = WA[n], o = give * a, h = w + (1 - w) * o, u = a > 0 ? 1 / a : 0; if (h > 0) { const m = a > .01 ? give * Math.min(1, a) : 0, g0 = w > 0 ? 1 / w : 0, mix = (c, e) => { const near = w > 0 ? WC[n * 3 + e] * g0 : c * u; return (near + ((a > 0 ? c * u : near) - near) * (w > 0 ? m : 1)) * h; }; r = mix(r, 0); q = mix(q, 1); b = mix(b, 2); } a = h; }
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
      const t0 = t - s; setup(t0); const slope = s > .41 ? live(s, t) : null; if (s >= LEN - 1e-4) return void g.drawImage(slope, 0, 0); steam(s); const Q = clear(s);
      // 底下：还没散到的地方是温泉，散过的地方是雪坡。两边的交界总在最厚的热气后面
      if (Q < .8) { const i = s < KEYS[1] ? 0 : 1, k = clamp((s - KEYS[i]) / (KEYS[i + 1] - KEYS[i])); g.drawImage(bath(t0, KEYS[i]), 0, 0); if (k > 0) { g.globalAlpha = k; g.drawImage(bath(t0, KEYS[i + 1]), 0, 0); g.globalAlpha = 1; } }
      if (s > .41) {
        // p 小于 Q + .24 的那一半：一条斜线切开
        const y = x => H * (1 - (Q + .24 - .26 * x / W) / .74), k = 1 - ss(.5, .97, s); g.save(); g.beginPath(); g.moveTo(0, y(0)); g.lineTo(W, y(W)); g.lineTo(W, H + 9); g.lineTo(0, H + 9); g.clip(); g.drawImage(slope, 0, 0);
        if (k > 0) { g.fillStyle = css(C(PAL.eve), .5 * k); g.fillRect(0, 0, W, H); } g.restore();
      }
      g.imageSmoothingEnabled = true; g.drawImage(art.c, 0, 0, W, H);
    },
  });
  function css(c, a) { return `rgba(${c.map(Math.round).join()},${a})`; }
})();
