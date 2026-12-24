// 第 8 镜 → 第 1 镜：片尾回到片头，循环播放时接得上（1.2 秒）
// 贯穿的东西：洞外的雪。镜头从两人中间朝洞口推出去，雪越下越大，一片片落下来，从远到近盖了一层又一层，暮蓝亮成早晨；
//   雪停了，就是第 1 镜那面干净的雪坡。树从尖上往下露出来，「妙高」两个字从底下往上堆起来。最后 0.18 秒交给第 1 镜自己画。
// 后面没有第 9 镜，不走 link 登记，由 scenes/7-cave.js 在 8.5 秒以后来叫：HOME.draw(s, 洞里的各层)
(() => {
  const LEN = 1.2, HAND = 1.02, C = [665, 1000], keep = {}, once = (k, f) => keep[k] || (keep[k] = f()), sm = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
  const canvas = (w = W, h = H) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const into = (c, fn) => { const old = g; g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; try { fn(c); } finally { g = old; } return c; };
  // 洞里的人和炉子停在最后一格，各存一张，只存有东西的那一块
  const still = (key, [x, y, w, h], fn) => once(key, () => ({x, y, c: into(canvas(w, h), () => { g.translate(-x, -y); fn(); })}));

  // ---- 镜头：朝洞口推，越来越快，雪盖上来以后慢下来 ----
  const zoom = s => Math.exp(1.8 * sm(0, .72, s));
  // 近的东西放大得快，也往边上让：p 快多少，tx、ty 往哪边让
  const layer = (z, p, tx, ty, fn) => { const k = Math.pow(z, p); g.save(); g.translate(C[0] + tx * (k - 1), C[1] + ty * (k - 1)); g.scale(k, k); g.translate(-C[0], -C[1]); fn(); g.restore(); };
  const put = q => g.drawImage(q.c, q.x, q.y);

  // ---- 第 1 镜的雪坡 ----
  const sun = () => once('sun', () => SLOPE.sunAt(14));
  const at0 = fn => { const c = {...CAM}, v = V3; [CAM.x, CAM.y, CAM.z] = SCN[0].cam(0, DUR[0]); view3(SLOPE.V); try { fn(); } finally { Object.assign(CAM, c); view3(v || SLOPE.V); } };
  const bare = () => bakeSnow('home', {view: SLOPE.V, height: SLOPE.height, sun: sun(), casters: []});                                               // 什么都没有的雪坡
  const full = () => bakeSnow('s1', {view: SLOPE.V, height: SLOPE.height, sun: sun(), casters: [...SLOPE.casters, ...SLOPE.wordCasters]});      // 有树影、字影，和第 1 镜同一张

  // ---- 雪一片片落下来 ----  先排好每一片落在哪、第几秒落，每个点记下最早被盖住的时刻。远的先落、片小；近的后落、片大；一共七层，层边是一团一团的
  const MW = 270, MH = 480, BANDS = 7, START = .34, DONE = .87;      // 第一片落下、全盖住的时刻
  const lands = () => once('lands', () => {
    const T = new Float32Array(MW * MH).fill(9), N = 9000;
    for (let i = 0; i < N; i++) {
      const q = Math.pow(rnd(i, 71), .8), x = rnd(i, 72) * MW, y = q * MH, r = lerp(2.2, 9.5, q) * (.6 + .8 * rnd(i, 73)), b = clamp(Math.floor(q * BANDS + .5 * Math.sin(x * .05 + q * 9) + .35 * Math.sin(x * .13 + 2)), 0, BANDS - 1), t = START + .056 * b + .11 * rnd(i, 74);
      for (let j = Math.max(0, Math.ceil(y - r)); j <= Math.min(MH - 1, y + r); j++) { const w = Math.sqrt(r * r - (j - y) ** 2) * 1.15; for (let k = Math.max(0, Math.ceil(x - w)); k <= Math.min(MW - 1, x + w); k++) if (t < T[j * MW + k]) T[j * MW + k] = t; }
    }
    for (let j = 0; j < MH; j++) for (let k = 0; k < MW; k++) { const n = j * MW + k; T[n] = Math.min(T[n], START + .11 + .056 * BANDS * j / MH); }      // 没落到的缝，最后也填上
    return T;
  });
  
  const ground = a => { g.drawImage(bare(), 0, 0, W, H); if (a > 0) { g.globalAlpha = a; g.drawImage(full(), 0, 0, W, H); g.globalAlpha = 1; } };      // a：树影和字影出来几成
  // 从上往下到哪一行已经盖严了，下面的洞就不用再画
  const sealed = s => { if (s < START) return 0; const T = lands(), R = once('rows', () => { const o = []; let m = 0; for (let j = 0; j < MH; j++) { for (let k = 0; k < MW; k++) m = Math.max(m, T[j * MW + k]); o.push(m + .035); } return o; }); let j = 0; while (j < MH && R[j] <= s) j++; return j >= MH ? H : Math.max(0, j - 2) * 4; };
  const small = () => once('small', () => into(canvas(W / 2, H / 2), () => g.drawImage(bare(), 0, 0, W / 2, H / 2)));
  function cover(s, a) {      // 落雪这一层在半张大小上合成，雪面柔，放大看不出

    const T = lands(), M = once('mask', () => { const c = canvas(MW, MH), x = c.getContext('2d'); return {c, x, im: x.createImageData(MW, MH)}; }), d = M.im.data; for (let n = 0; n < T.length; n++) d[n * 4 + 3] = 255 * clamp((s - T[n]) / .035); M.x.putImageData(M.im, 0, 0);
    return into(once('tmp', () => canvas(W / 2, H / 2)), () => { g.scale(.5, .5); g.drawImage(small(), 0, 0, W, H); if (a > 0) { g.globalAlpha = a; g.drawImage(full(), 0, 0, W, H); g.globalAlpha = 1; } tint(s); g.globalCompositeOperation = 'destination-in'; g.imageSmoothingEnabled = true; g.drawImage(M.c, 0, 0, W, H); });
  }
  // 天色：暮蓝 → 淡青 → 早晨的暖白
  const SKY = [[.34, [104, 130, 176]], [.54, [132, 164, 206]], [.72, [186, 212, 234]], [.86, [232, 242, 248]], [.98, [255, 255, 255]]];
  function tint(s) { let i = 0; while (i < SKY.length - 2 && s > SKY[i + 1][0]) i++; const [a, A] = SKY[i], [b, B] = SKY[i + 1], k = clamp((s - a) / (b - a)); if (i === SKY.length - 2 && k >= 1) return; g.globalCompositeOperation = 'multiply'; g.fillStyle = mixc(A, B, k); g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; }

  // ---- 空中的雪 ----  落得快，到 0.95 秒停；远中近三层
  const fall = s => { const q = Math.min(s, .95); return 6 * (q - q * q / 1.9); };
  function air(s) {
    const a = sm(0, .3, s) * (1 - sm(.74, .98, s)); if (a < .01) return; const t = fall(s);
    snowfall(t, {seed: 41, density: .9, wind: .25, loop: 40, color: PAL.half, size: 1.5, near: .3, alpha: a}); snowfall(t * 1.25, {seed: 47, density: .5, wind: .35, loop: 40, color: PAL.half, size: 3, near: .3, alpha: a}); snowfall(t * 1.6, {seed: 53, density: .16, wind: .4, loop: 40, color: PAL.paper, size: 6, near: 0, alpha: a * .85});
  }

  // ---- 露出来、堆起来 ----  一条毛边的线：down 从上往下露，up 从底往上堆
  function wipe(x0, x1, top, bottom, e, up, seed, fn) {
    if (e <= 0) return; if (e >= 1) return fn(); const y = up ? lerp(bottom + 30, top - 40, e) : lerp(top - 30, bottom + 40, e), R = 26, n = Math.ceil((x1 - x0) / 30); g.save(); g.beginPath(); up ? g.rect(x0, y, x1 - x0, bottom + 80 - y) : g.rect(x0, top - 80, x1 - x0, y - top + 80);
    for (let i = 0; i <= n; i++) { const r = R * (.7 + .7 * rnd(i, seed)), x = x0 + i * 30, Y = y + 26 * Math.sin(i * .9 + seed) * (up ? 1 : .6); g.moveTo(x + r, Y); g.arc(x, Y, r, 0, TAU); } g.clip(); fn(); g.restore();
  }
  const TREE = {t9: [-120, 140, 120, 470, .6], t3: [40, 240, 320, 640, .63], t2: [-140, 130, 300, 760, .65], t1: [-150, 150, 480, 1000, .67], t0: [-160, 280, 1350, 1960, .7]};
  const WORD = {妙: [230, 700, 260, 780, .8], 高: [100, 620, 730, 1350, .83]};
  function slope(s) {
    const col = snowLook('day'), a = sm(.8, HAND - .01, s), list = []; if (s < DONE) g.drawImage(cover(s, a), 0, 0, W, H); else { ground(a); tint(s); }
    for (const [k, X, Z, h] of SLOPE.TREES) { const [x0, x1, y0, y1, t] = TREE[k]; list.push([Z, () => wipe(x0, x1, y0, y1, sm(t, t + .24, s), false, 3 + Z, () => snowTree(k, X, Z, h, {sun: sun(), height: SLOPE.height, px: k === 't0' ? 1000 : 480}))]); }
    for (const c in WORD) { const [x0, x1, y0, y1, t] = WORD[c]; list.push([SLOPE.WORDS[c].z, () => wipe(x0, x1, y0, y1, sm(t, HAND - .01, s), true, 11 + x0, () => SLOPE.word(c, sun(), col))]); }
    list.sort((a, b) => b[0] - a[0]).forEach(q => q[1]()); wipe(840, W + 80, 0, H, sm(.7, .98, s), false, 23, () => SLOPE.lift(s - LEN, col));
  }

  function draw(s, L) {
    if (s >= HAND) { at0(() => SCN[0].draw(s - LEN, DUR[0], 0)); return; }
    const z = zoom(s);
    if (s < DONE) {
      const y = sealed(s); if (y < H) { g.save(); g.beginPath(); g.rect(0, y, W, H - y); g.clip(); layer(z, 1, 0, 0, () => L.far()); g.restore(); } if (z < 4.4) {
        layer(z, 1.35, 260, 0, () => { put(still('friend', [680, 560, 400, 1000], L.friend)); L.tea(); });
        const hero = fn => layer(z, 1.7, -300, 0, fn); hero(() => put(still('body', [0, 620, 700, 1000], L.body)));
        layer(z, 1.9, 0, 300, () => put(still('stove', [0, 1390, 1080, 530], L.stove))); hero(() => { put(still('food', [0, 900, 800, 600], L.food)); L.steam(); }); }
    }
    if (s > START) at0(() => slope(s));
    air(s); paperGrain();
  }
  window.HOME = {draw, LEN};
})();
