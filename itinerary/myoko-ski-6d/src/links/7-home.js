// 第 8 镜 → 第 1 镜：片尾回到片头，循环播放时接得上（1.6 秒）
// 贯穿的东西：洞外的雪。镜头从两人中间朝洞口推出去，积雪一道脊一道脊从下往上厚起来，一层比一层亮，暮蓝亮成早晨；
//   最亮的那层就是第 1 镜的雪坡。树从尖上往下露出来，「妙高」从底下往上堆，最后一点雪从顶上落下来。
//   1 秒以后底下已经是第 1 镜自己在画（u 小于 0），还没堆到的地方用没有字的雪坡盖着，人隔着落雪慢慢看清。
// 后面没有第 9 镜，不走 link 登记，由 scenes/7-cave.js 在 8.5 秒以后来叫：HOME.draw(s, 洞里的各层)
(() => {
  const LEN = 1.6, C = [665, 1000], keep = {}, once = (k, f) => keep[k] || (keep[k] = f()), sm = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
  const PUSH = .7, HAND = 1;                                                                   // 推到头；底下换成第 1 镜自己画
  const canvas = (w = W, h = H) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const into = (c, fn) => { const old = g; g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; try { fn(c); } finally { g = old; } return c; };

  // ---- 镜头：朝洞口推，越来越快，雪盖上来以后慢下来 ----
  const zoom = s => Math.exp(1.8 * sm(0, PUSH + .04, s));
  // 近的东西放大得快，也往边上让：p 快多少，tx、ty 往哪边让
  const layer = (z, p, tx, ty, fn) => { const k = Math.pow(z, p); g.save(); g.translate(C[0] + tx * (k - 1), C[1] + ty * (k - 1)); g.scale(k, k); g.translate(-C[0], -C[1]); fn(); g.restore(); };

  // ---- 第 1 镜的雪坡 ----
  const sun = () => once('sun', () => SLOPE.sunAt(14)), day = () => once('day', () => snowLook('day'));
  const at0 = fn => { const c = {...CAM}, v = V3; [CAM.x, CAM.y, CAM.z] = SCN[0].cam(0, DUR[0]); view3(SLOPE.V); try { fn(); } finally { Object.assign(CAM, c); view3(v || SLOPE.V); } };
  const ground = () => bakeSnow('home', {view: SLOPE.V, height: SLOPE.height, sun: sun(), casters: SLOPE.casters});      // 有树影，没有字影

  // ---- 积雪：一道道软的雪坡脊，从画面下方升起来 ----  每道一张图：脊线大起伏带小起伏，边是细颗粒，脊上受光、往下暗一点
  const RW = 540, RH = 1130, LIP = 90, BAND = 330, TINT = [[124, 150, 192], [144, 170, 206], [166, 191, 218], [190, 210, 228], [214, 227, 236], [240, 241, 238]], RIDGES = TINT.length;
  const ridge = i => once('ridge' + i, () => {
    const c = canvas(RW, RH), x = c.getContext('2d'), im = x.createImageData(RW, RH), d = im.data, base = TINT[i], a = [34, 20, 9].map(v => v * (.8 + .5 * rnd(i, 81))), f = [.006 + .004 * rnd(i, 82), .017 + .008 * rnd(i, 83), .043 + .02 * rnd(i, 84)], q = [0, 1, 2].map(k => TAU * rnd(i, 85 + k));
    for (let X = 0; X < RW; X++) {
      const y0 = LIP + a[0] * Math.sin(X * f[0] + q[0]) + a[1] * Math.sin(X * f[1] + q[1]) + a[2] * Math.sin(X * f[2] + q[2]), sl = a[0] * f[0] * Math.cos(X * f[0] + q[0]) + a[1] * f[1] * Math.cos(X * f[1] + q[1]);
      for (let Y = 0; Y < RH; Y++) {
        const e = Y - y0, n = (Y * RW + X) * 4; if (e < -8) continue; const r = rnd(Y * RW + X, 88 + i);
        d[n + 3] = e > 7 ? 255 : 255 * clamp((e + 7) / 14 * 1.7 - r * .9 + .1);                                                    // 边上一粒一粒地稀下去
        // 脊上亮，背着光的那半边发蓝，再往下一条淡淡的风纹
        const lit = 15 * Math.exp(-Math.max(0, e) / 20) - 9 * sm(16, 90, e) * (1 - sm(120, 520, e)) - 24 * sl * Math.exp(-Math.max(0, e) / 110) + 3 * Math.sin(e * .05 + X * .012 + 2 * Math.sin(X * .02 + i)) * sm(30, 120, e) + 7 * (r - .5);
        d[n] = base[0] + lit * 1.1; d[n + 1] = base[1] + lit; d[n + 2] = base[2] + lit * .55;
      }
    }
    x.putImageData(im, 0, 0); return c;
  });
  const T0 = i => .36 + .061 * i, RISE = .32, up = (i, s) => { const x = clamp((s - T0(i)) / RISE); return 1 - Math.pow(1 - x, 1.7) * (1 + .7 * x); };      // 第几道升到几成
  const topOf = (i, s) => lerp(H + 40, -300, up(i, s)), sealed = s => topOf(0, s) + BAND;                               // sealed：这一行往下都盖严了
  function pile(s) {
    let first = 0; for (let i = 0; i < RIDGES; i++) if (up(i, s) >= 1) first = i; if (up(RIDGES - 1, s) >= 1) return;
    for (let i = first; i < RIDGES; i++) if (s > T0(i)) {      // 只画露在外面的那一截
      const y = topOf(i, s), a = Math.max(0, Math.floor(-y / 2)), n = i < RIDGES - 1 && s > T0(i + 1) ? topOf(i + 1, s) + BAND : H, b = Math.min(RH, Math.ceil((Math.min(H, n) - y) / 2)); if (b > a) g.drawImage(ridge(i), 0, a, RW, b - a, 0, y + a * 2, W, (b - a) * 2);
    }
  }

  // ---- 空中的雪 ----  落得快，快到第 1 镜时停
  const fall = s => { const q = Math.min(s, 1.5); return 5.6 * (q - q * q / 3.1); };
  function air(s) {
    const a = sm(0, .3, s) * (1 - sm(1.2, 1.5, s)); if (a < .01) return; const t = fall(s), b = sm(.8, .94, s);      // 地亮了以后，雪花带一点蓝才看得见
    const three = (color, k) => { if (k < .02) return; snowfall(t, {seed: 41, density: .8, wind: .25, loop: 40, color, size: 1.5, near: .3, alpha: a * k}); snowfall(t * 1.25, {seed: 47, density: .45, wind: .35, loop: 40, color, size: 3, near: .3, alpha: a * k}); snowfall(t * 1.6, {seed: 53, density: .14, wind: .4, loop: 40, color, size: 6, near: 0, alpha: a * k * (1 - b) * .85}); };
    three(PAL.half, 1 - b); three(PAL.sh1, b * .7);
  }

  // ---- 树露出来 ----  雪从尖上往下褪
  function wipe(x0, x1, top, bottom, e, seed, fn) {
    if (e <= 0) return; if (e >= 1) return fn(); const y = lerp(top - 30, bottom + 40, e); g.save(); g.beginPath(); g.moveTo(x0, top - 80); g.lineTo(x1, top - 80); for (let x = x1; x >= x0; x -= 6) g.lineTo(x, y + 14 * Math.sin(x * .031 + seed) + 6 * Math.sin(x * .11 + seed) + 5 * rnd(x, 7)); g.closePath(); g.clip(); fn(); g.restore();
  }
  const TREE = {t9: [-120, 140, 120, 470, .855], t3: [40, 240, 320, 640, .835], t2: [-140, 130, 300, 760, .82], t1: [-150, 150, 480, 1000, .8], t0: [-160, 280, 1350, 1960, .7]};      // 最亮那层盖过它的根，才轮到它
  const trees = s => SLOPE.trees((k, X, Z, h) => { const [x0, x1, y0, y1, t] = TREE[k]; wipe(x0, x1, y0, y1, sm(t, t + .14, s), 3 + Z, () => snowTree(k, X, Z, h, {sun: sun(), height: SLOPE.height, px: k === 't0' ? 1000 : 480})); });
  const lift = s => SLOPE.lift(s - LEN, day());

  // ---- 「妙高」堆起来 ----  每个点先排好第几成堆到：字按高低，底下先厚；影子跟着字长，越往影子尖上越晚
  const PX = 0, PY = 0, PW = 1080, PH = 1420, MW = PW / 2, MH = PH / 2, WORD = {妙: [PY, 900, 1.0, 1.46], 高: [900, PH, 1.06, 1.54]}, HER = [720, 0, 1080, 420];
  const order = () => once('order', () => {
    const o = new Float32Array(MW * MH), who = new Uint8Array(MW * MH); at0(() => {
      for (const c in WORD) {
        const m = into(canvas(MW, MH), () => { g.scale(.5, .5); g.translate(-PX, -PY); SLOPE.word(c, sun(), day()); }).getContext('2d').getImageData(0, 0, MW, MH).data, [y0, y1] = WORD[c]; let a = MH, b = 0, l = MW, r = 0;
        for (let j = 0; j < MH; j++) for (let k = 0; k < MW; k++) if (m[(j * MW + k) * 4 + 3] > 120) { a = Math.min(a, j); b = Math.max(b, j); l = Math.min(l, k); r = Math.max(r, k); }
        once('box' + c, () => [PX + l * 2, PY + a * 2, PX + r * 2, PY + b * 2]);
        for (let j = 0; j < MH; j++) for (let k = 0; k < MW; k++) {
          const n = j * MW + k, w = m[n * 4 + 3] > 20, Y = PY + j * 2; if (!w && (Y < y0 || Y >= y1)) continue; const lump = .045 * Math.sin(k * .05 + a) + .025 * Math.sin(k * .13 + 1 + j * .02), gr = .035 * rnd(n, 91);
          who[n] = c === '妙' ? 0 : 1; o[n] = clamp(w ? .06 + .86 * (b - j) / (b - a) + lump + gr : .06 + .84 * (k - l) / (MW - l) + .03 * Math.sin(j * .07) + .02 * Math.sin(j * .19 + k * .03) + 2 * gr, .01, .97);
        }
      }
    }); return {o, who};
  });
  const grown = (c, s) => { const [, , a, b] = WORD[c], x = clamp((s - a) / (b - a)); return 1 - Math.pow(1 - x, 1.6); };      // 底下堆得快，越往上越慢
  // 没有字、没有人的雪坡，盖在第 1 镜上面，堆到哪里就擦到哪里
  function hide(s) {
    const e = [grown('妙', s), grown('高', s)], h = 1 - sm(1.22, 1.56, s); if (e[1] >= 1 && h <= 0) return; const {o: O, who} = order(), M = once('mask', () => { const c = canvas(MW, MH), x = c.getContext('2d'); return {c, x, im: x.createImageData(MW, MH)}; }), d = M.im.data;
    for (let n = 0; n < O.length; n++) d[n * 4 + 3] = 255 * clamp((O[n] - e[who[n]] * 1.03) / .03 + 1);
    for (let j = 0; j < (HER[3] - PY) / 2; j++) for (let k = (HER[0] - PX) / 2; k < MW; k++) d[(j * MW + k) * 4 + 3] = 255 * h;
    M.x.putImageData(M.im, 0, 0);
    const c = into(once('patch', () => canvas(PW, PH)), () => { g.translate(-PX, -PY); g.drawImage(ground(), 0, 0, W, H); SLOPE.trees((k, X, Z, h) => snowTree(k, X, Z, h, {sun: sun(), height: SLOPE.height, px: k === 't0' ? 1000 : 480})); lift(s); paperGrain(); g.globalCompositeOperation = 'destination-in'; g.imageSmoothingEnabled = true; g.drawImage(M.c, PX, PY, PW, PH); });
    g.drawImage(c, PX, PY);
  }
  // 落在字上的雪：一小撮一小撮，落到当时堆到的高度就没了；最后几粒落在顶上
  function crumbs(s) {
    order(); let i = 0; for (const c in WORD) { const [x0, y0, x1, y1] = keep['box' + c], [, , a, b] = WORD[c];
      for (let k = 0; k < 90; k++, i++) { const t1 = lerp(a + .07, Math.min(b + .05, LEN - .02), Math.pow((k + .5) / 90, .8)), D = .16, q = (s - t1 + D) / D; if (q < 0 || q > 1) continue; const top = lerp(y1, y0, grown(c, t1)) + 14, x = lerp(x0 + 20, x1 - 20, rnd(i, 95)), r = 3 + 6 * rnd(i, 96) * rnd(i, 97); g.globalAlpha = sm(0, .25, q); fE(x + 8 * (1 - q), top - (1 - q) * (150 + 60 * rnd(i, 98)), r + 1.5, r + 1.5, PAL.sh2); fE(x + 8 * (1 - q) - 1, top - (1 - q) * (150 + 60 * rnd(i, 98)) - 1.5, r, r, PAL.half); } }
    g.globalAlpha = 1;
  }

  // 第一次画到这段时把要用的图全备好，预热时就做完，免得放到那一刻才做
  const ready = () => once('ready', () => { at0(() => { ground(); order(); }); for (let i = 0; i < RIDGES; i++) ridge(i); once('band', () => canvas(W, BAND + 2)); once('patch', () => canvas(PW, PH)); return 1; });
  function draw(s, L) {
    ready();
    if (s >= HAND) { at0(() => { SCN[0].draw(s - LEN, DUR[0], 0); hide(s); }); crumbs(s); air(s); return; }
    const z = zoom(s), y = sealed(s), last = RIDGES - 1;
    if (y > 0 && up(0, s) < 1) { g.save(); g.beginPath(); g.rect(0, 0, W, Math.min(H, y)); g.clip();
      layer(z, 1, 0, 0, () => L.far()); if (z < 4.4) { layer(z, 1.35, 260, 0, L.friend); layer(z, 1.7, -300, 0, L.body); layer(z, 1.9, 0, 300, L.stove); layer(z, 1.7, -300, 0, L.food); } g.restore(); }
    pile(s);
    // 最亮的那层变成第 1 镜的雪坡：起伏和树影慢慢显出来，树跟着露
    if (s > T0(last)) at0(() => {
      const a = sm(T0(last) + .02, .95, s), Y = topOf(last, s); if (a > 0) {
        g.save(); g.globalAlpha = a; const y = Math.max(0, Math.round(Y + BAND)), im = ground(), k = im.height / H; if (y < H) g.drawImage(im, 0, y * k, im.width, (H - y) * k, 0, y, W, H - y);
        if (y > 0) g.drawImage(into(once('band', () => canvas(W, BAND + 2)), () => { g.clearRect(0, 0, W, BAND + 2); g.translate(0, BAND - y); g.drawImage(im, 0, 0, W, H); g.globalCompositeOperation = 'destination-in'; g.drawImage(ridge(last), 0, Y, W, RH * 2); }), 0, 0, W, BAND, 0, y - BAND, W, BAND);
        g.restore();
      }
      trees(s); wipe(840, W + 80, 0, H, sm(.82, .99, s), 23, () => lift(s));
    });
    if (s > .85) at0(() => crumbs(s)); air(s); paperGrain();
  }
  window.HOME = {draw, LEN};
})();
