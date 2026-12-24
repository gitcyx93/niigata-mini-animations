// ======== 分镜 5：居酒屋 =====
// 一桌人围着一张厚木桌，碰一次杯。机位比站着的人略高，往下看着桌面。镜头和人都只慢下来，不停住。
// 做法：镜头仍然是平视的投影，画之前把整幅画面往上移 SHIFT，地平线就到了画面上方，等于移轴镜头：桌面摊开，竖的东西不歪。
(() => {
  const SHIFT = -600, CY = 166, TH = 36;                       // 画面上移多少像素；机位高；桌面高
  const ZOOM = 1.22, EYE = [740, 750];                         // 整幅再放大多少；原来画面上 y = EYE[0] 的地方放到 y = EYE[1]
  const Z0 = 258;                                              // 离开这一镜时镜头在这里；菜也按这个角度烘焙
  const ZB = 800, ZC = 662, ZM = 726;                          // 后墙、吧台、老板
  // 这一镜的节拍（进入这一镜后的秒数）。先有导游举杯，别人跟上；碰一次，不摆停，各自先后送到嘴边
  const BEAT = {lead: -.05, follow: [.27, .19, .37], hit: 1.2, hold: 1.5};      // 导游在镜头进窗的时候就开始举
  // 黄开衫喝完，把杯子放下，拿筷子去夹一片刺身：放杯、手收到桌下、伸出去、夹住、提起来
  const PICK = {cup: 2.54, hide: 2.77, out: 3.47, grip: 3.65, up: 4.32};
  const WARM = [255, 206, 134], STEAM = [255, 238, 214];

  // 四个人：x、y、z 是座面，yaw 朝中间转多少，in 是碰杯时往中间探多少，meet 是碰杯时杯子中心在世界里的位置（都换算到 ZT 这个深度），rest 是平时端着杯子的位置（局部厘米）
  // sip 是各自开始喝、喝完的时刻：先后错开
  const ZT = 540;
  // blink：各自眨眼的时刻，避开碰杯；自动眨眼跟着全片时间走，前面的镜头一改长短就会落到碰杯上，所以自己排
  const SEAT = [
    {who: 'g0', seed: 7, x: -67, in: 17.5, y: -3, z: 534, yaw: 64, meet: [-10.2, 66], rest: [17, -47], sip: [1.78, 2.55], blink: [-.7, .1, 3.75, 4.9]},
    {who: 'g1', seed: 5, x: -33, y: 7, z: 556, yaw: 24, meet: [-5.4, 77], rest: [9, -44], sip: [2.24, 3.02], blink: [-1.2, .35, 1.8, 3.5, 4.6]},
    {who: 'g2', seed: 17, x: 32, y: 11, z: 556, yaw: 24, flip: 1, meet: [5.4, 77], rest: [9, -44], sip: [1.52, 2.1], blink: [-.4, 2.5, 3.2, 4.45]},
    {who: 'guide', seed: 22, x: 67, in: 14.5, y: -5, z: 534, yaw: 64, flip: 1, meet: [9.6, 66], rest: [17, -47], sip: [2, 2.8], blink: [-1, -.2, 1.95, 3.75, 5]},
  ];

  // ---- 小工具 ----
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const baked = {};
  // 烘焙一块平面：x0..x1、y0..y1 是厘米（y 向下），s 是每厘米几个像素
  function bake(key, x0, y0, x1, y1, s, fn, blur = 0) {
    if (!baked[key]) {
      const c = canvas(Math.ceil((x1 - x0) * s), Math.ceil((y1 - y0) * s)), keep = g; g = c.getContext('2d');
      g.save(); g.scale(s, s); g.translate(-x0, -y0); fn(); g.restore(); g = keep;
      if (blur) { const d = canvas(c.width, c.height), q = d.getContext('2d'); q.filter = `blur(${blur}px)`; q.drawImage(c, 0, 0); baked[key] = d; } else baked[key] = c;
    }
    g.drawImage(baked[key], x0, y0, x1 - x0, y1 - y0);
  }
  const lin = (x0, y0, x1, y1, ...s) => { const q = g.createLinearGradient(x0, y0, x1, y1); s.forEach((c, i) => q.addColorStop(i / (s.length - 1), c)); return q; };
  const rr = (x, y, w, h, r, c) => { roundRect(x, y, w, h, r); g.fillStyle = c; g.fill(); };
  const add = fn => { g.globalCompositeOperation = 'lighter'; fn(); g.globalCompositeOperation = 'source-over'; };
  // 在桌面上放一样东西：局部厘米，原点在桌面，r 是这个深度上圆被压扁的比例
  const put = (X, Z, fn, h = TH) => stand(X, h, Z, () => fn((CAM.y - h) / (Z - CAM.z)));
  // 不动的菜：按镜头停稳时的角度烘焙成一张图，推近时只缩放
  let dishN = 0;
  // 从窗外走进来的时候（far > 0）角度一直在变，照那时的角度现画，快到了再合到烘焙的那个角度上
  let far = 0;
  function dish(X, Z, w, up, dn, fn) { const key = 'dish' + dishN++ + (fn.v || ''), r = (CY - TH) / (Z - Z0); stand(X, TH, Z, () => far > 0 ? fn(lerp(r, (CAM.y - TH) / (Z - CAM.z), far)) : bake(key, -w, -up, w, dn, 8, () => fn(r))); }
  const shade = (rx, r, a = .42) => { glowAt([38, 14, 5], Math.min(1, a * 2.1), 0, 1.2, rx * 1.42, rx * r * 1.46, .85); };
  // 碰杯那一下带起的一点风：推过去，再晚半拍荡回来。U 是这一镜此刻的秒数，inside 里给
  let U = 0;
  const gust = u => { const a = u - BEAT.hit; return a <= 0 ? 0 : Math.sin(a * 3.4) * Math.exp(-a * 1.25) * smoother(a / .3); };
  // 热气：一团团往上走，越高越散，左右慢慢飘
  function steam(t, x, y, h, w, n, a, seed = 0, drift = 0) {
    for (let i = 0; i < n; i++) {
      const k = fract(t * .2 + i / n + rnd(i, seed) * .4), s = Math.sin(t * .7 + k * 4 + i * 2.1 + seed);
      const bend = w * k * (1.15 * Math.sin(t * 1.05 - k * 4.4 + seed) + .5 * Math.sin(t * 1.9 - k * 8 + seed * 2)) + gust(U - k * .55) * 26 * k;      // 整缕一起弯，弯从下面往上传；碰杯带起的风把它推歪，再荡回来
      const env = Math.pow(Math.sin(Math.PI * Math.min(1, k * 1.05 + .02)), 1.1) * (1 - k * .45);
      fPuff(x + drift * k * k + bend + s * w * (.1 + k * .4) + (rnd(i, seed + 5) - .5) * w * .7, y - k * h, w * (.3 + k * 1.15), a * env, STEAM);
    }
  }

  // ---- 后墙：酒瓶架、木牌菜单、横梁 ----
  const MENU = ['刺身', '焼魚', '枝豆', '寄せ鍋', '栃尾揚げ', 'へぎそば', '地酒'];
  const BOT = [['#3f5b34', '#e9dfc4'], ['#5b3216', '#e6c886'], ['#24476a', '#efe8d6'], ['#d9d2bd', '#a83a24'], ['#2f5147', '#e9dfc4'], ['#6b2a1c', '#efe2c0'], ['#8a6a2a', '#f2ead6']];
  function bottle(x, y, i) {
    const [c, l] = BOT[(i * 5 + 3) % BOT.length], h = 30 + rnd(i, 3) * 6, w = 9.2;
    fP([[x - w / 2, y], [x - w / 2, y - h * .58], [x - w / 2, y - h * .7, x - 1.9, y - h * .78], [x - 1.7, y - h], [x + 1.7, y - h], [x + 1.9, y - h * .78], [x + w / 2, y - h * .7, x + w / 2, y - h * .58], [x + w / 2, y]], c);
    rr(x - 2.1, y - h - 1.5, 4.2, 4, .8, l); rr(x - w / 2 + .7, y - h * .5, w - 1.4, h * .34, .6, l);
    fR(x - 1, y - h * .46, 2, h * .24, i % 3 ? 'rgba(60,30,16,.6)' : 'rgba(168,46,28,.75)');
    fR(x - w / 2 + 1, y - h * .6, 1.1, h * .56, 'rgba(255,232,190,.3)');
  }
  function wallArt() {
    fR(-460, -360, 920, 370, lin(0, -360, 0, 0, '#23110a', '#3c2012', '#5d351b'));
    for (let i = 0; i < 40; i++) { const x = -460 + i * 23 + rnd(i, 7) * 6; fR(x, -300, .8, 300, 'rgba(20,8,3,.34)'); fR(x + .8, -300, .5, 300, 'rgba(255,190,120,.05)'); }
    // 酒瓶架，两层
    for (const y of [-141, -186]) {
      fR(6, y - 42, 430, 42, 'rgba(24,10,4,.42)');
      for (let i = 0; i < 31; i++) { if (rnd(i, y) > .9) continue; bottle(15 + i * 13.6 + rnd(i, y + 1) * 2, y, i + (y < -150 ? 40 : 0)); }
      fR(4, y, 440, 3.6, '#8a5228'); fR(4, y + 3.6, 440, 2, 'rgba(18,7,2,.6)');
    }
    // 木牌菜单：一块块挂在横杆上，长短和高低不齐
    fR(-460, -166, 456, 3, '#241007');
    // 上面的横梁和天花，托住地名小字
    fR(-460, -360, 920, 124, lin(0, -360, 0, -236, '#1c0d07', '#2c170d')); fR(-460, -238, 920, 9, '#472713'); fR(-460, -229, 920, 5, 'rgba(14,5,2,.6)');
    add(() => { glowAt([255, 150, 74], .3, -60, -150, 190, 190, 1.5); glowAt([255, 150, 74], .26, 120, -170, 170, 170, 1.5); });
  }
  // 一块木牌，原点在挂的地方。灯照的亮直接画在牌子上
  function tag(i, x) {
      const w = 14, h = 44 + rnd(i, 22) * 5, s = MENU[(i * 3 + 1) % MENU.length], n = [...s].length;
      fR(-w / 2 + 1.6, 2, w, h, 'rgba(18,7,2,.45)');
      rr(-w / 2, 0, w, h, .9, lin(0, 0, 0, h, fMix('#c78f52', '#a96f3a', rnd(i, 24)), fMix('#dfae70', '#c18a4c', rnd(i, 25))));
      fR(-w / 2 + 2 + rnd(i, 26) * 6, 1, .5, h - 2, 'rgba(90,46,18,.3)'); fC(0, 2.6, .8, '#3a1a0b');
      const sz = Math.min(9.6, (h - 9) / n * .96), st = (h - 7) / Math.max(n, 3); [...s].forEach((c, j) => text(c, 0, 5 + (h - 7 - st * n) / 2 + st * (j + .5) + sz * .36, sz, '#331608', 700, 'center'));
      g.globalCompositeOperation = 'source-atop'; fR(-w, -2, 2 * w, h + 6, `rgba(255,170,96,${.2 * Math.max(0, 1 - Math.abs(x + 60) / 190)})`); g.globalCompositeOperation = 'source-over';
  }
  // 牌子只有上边一个钉子，各晃各的；碰杯以后被带起的风多推一下
  function tags(t, u) {
    plane(ZB, (x0, x1) => { for (let i = 0; i < 22; i++) { const x = -14 - i * 19.4 - rnd(i, 21) * 2; if (x < x0 - 10 || x > x1 + 10) continue;
      g.save(); g.translate(x, -163); g.rotate((rnd(i, 23) - .5) * .035 + .022 * Math.sin(t * (1.5 + .5 * rnd(i, 27)) + i * 1.7) + .05 * gust(u - .25 - .1 * rnd(i, 28))); bake('tag' + i, -9, -2, 11, 52, 4, () => tag(i, x)); g.restore(); } });
  }

  // ---- 灯笼：竹骨一道道，里面有灯，中间亮，边上暗 ----
  function lantern(w, h) {
    const rx = w / 2, ry = h / 2;
    fR(-.5, -ry - 60, 1, 60, '#1c0b05');
    g.save(); g.beginPath(); g.moveTo(-rx * .6, -ry); g.bezierCurveTo(-rx * 1.12, -ry * .7, -rx * 1.12, ry * .7, -rx * .6, ry); g.lineTo(rx * .6, ry); g.bezierCurveTo(rx * 1.12, ry * .7, rx * 1.12, -ry * .7, rx * .6, -ry); g.closePath(); g.clip();
    fR(-rx * 1.2, -ry, rx * 2.4, h, lin(-rx, 0, rx, 0, '#8e2214', '#cf412a', '#ea6440', '#cf412a', '#8e2214'));
    glowAt([255, 196, 110], .6, 0, ry * .22, rx * .95, ry * .8, 1.5);
    const n = 9; for (let i = 1; i < n; i++) { const y = lerp(-ry, ry, i / n); g.strokeStyle = 'rgba(96,18,8,.42)'; g.lineWidth = h * .012; g.beginPath(); g.ellipse(0, y - h * .02, rx * 1.1, h * .035, 0, 0, Math.PI); g.stroke(); }
    g.restore();
    rr(-rx * .66, -ry - h * .05, rx * 1.32, h * .1, h * .02, '#241008'); rr(-rx * .62, ry - h * .05, rx * 1.24, h * .09, h * .02, '#241008');
  }
  // 灯笼：绳子先动，灯笼自己再晚半拍跟上。各自的快慢、先后不一样
  const swing = (t, s) => .024 * Math.sin(t * (1.3 + .11 * s) + s * 2.3) + .012 * Math.sin(t * 2.3 + s * 4.1) + .05 * gust(U - .12 - .05 * s);
  function hang(t, X, Y, Z, w, h, seed) { stand(X, Y, Z, () => { g.translate(0, -h * 1.2); g.rotate(swing(t, seed)); g.translate(0, h * .7); g.rotate(1.4 * (swing(t - .28, seed) - swing(t, seed))); g.translate(0, h * .5); lantern(w, h); }); lit(X, Y, Z, h * 1.7, [255, 92, 44], .34, 1.7); }

  // ---- 吧台：老板在后面烤串 ----
  // 火苗：平时低低的，偶尔窜一下（油滴到炭上）
  const FLARE = [.3, .75, .85, 1.6];                           // 窜起、最高、开始落、落回去
  const flare = u => smoother(ramp(u, FLARE[0], FLARE[1])) * (1 - smoother(ramp(u, FLARE[2], FLARE[3])));
  const grill = t => { const c = fract(t / 1.7), k = smoother(ramp(c, 0, .22)) * (1 - smoother(ramp(c, .26, .62))), s = Math.sin(t * 1.1); return [-15 + k * 3 + s, -108 - k * 6]; };
  function counter(t, u) {
    const f = flare(u);
    // 翻串的手一下一下，不是一直晃；听见碰杯，抬头笑
    const look = smoother(ramp(u, BEAT.hit - .1, BEAT.hit + .3)) * (1 - smoother(ramp(u, 2.9, 3.6)));
    stand(66, 0, ZM, () => person('taisho', {pose: 'stand', yaw: 0, headYaw: -14 * look, headPitch: lerp(-14, 3, look), face: look > .4 ? 'smile' : 'calm', t, indoor: 1, item: '', reach: grill(t), reachL: [17 + .8 * Math.sin(t * .9), -107], soft: {cuff: [0, 1].map(k => clamp((grill(t - .16)[k] - grill(t)[k]) * 1.5, -4, 4) + (k ? 0 : .8 * Math.sin(t * 2.1)))}}));
    // 台面和台上的东西
    quad([[-420, 98, ZC], [420, 98, ZC], [420, 98, ZC + 44], [-420, 98, ZC + 44]], '#a3622f');
    plane(ZC, () => bake('counter', -420, -98, 420, 0, 3, () => {
      fR(-420, -98, 840, 98, lin(0, -98, 0, 0, '#7a441f', '#4d2911', '#2c150a'));
      for (let i = 0; i < 46; i++) { const x = -420 + i * 18.4; fR(x, -89, 1, 89, 'rgba(22,8,2,.45)'); fR(x + 1, -89, .7, 89, 'rgba(255,190,120,.07)'); }
      fR(-420, -98, 840, 7, '#c07a3c'); fR(-420, -98, 840, 1.4, '#e3a45e'); fR(-420, -91, 840, 3.4, 'rgba(20,8,2,.55)');
    }));
    // 烤炉
    stand(66, 98, ZC + 14, () => {
      rr(-34, -11, 68, 13, 1.6, '#2a1a14'); fR(-34, -11, 68, 2, '#54382a'); fR(-31, -10.4, 62, 2.6, '#ff7a2c'); fR(-31, -10.2, 62, 1.1, '#ffd070');
      for (let i = 0; i < 9; i++) { const x = -27 + i * 6.7, n = Math.sin(t * 9 + i * 2.4) * .5 + Math.sin(t * 14.3 + i * 4.1) * .5, h = 3.4 + n * 1.3 + f * (i === 5 ? 24 : i === 4 || i === 6 ? 16 : 4) * (.9 + .1 * n); fP([[x - 2.6, -9], [x - 2.4, -9 - h * .5, x + n * .8, -9 - h], [x + 2.6, -9 - h * .45, x + 2.6, -9]], 'rgba(255,140,50,.9)'); fP([[x - 1.3, -9], [x - 1.1, -9 - h * .3, x + n * .4, -9 - h * .62], [x + 1.4, -9 - h * .3, x + 1.3, -9]], '#ffe09a'); }
      for (let i = 0; i < 7; i++) { const x = -26 + i * 8.4; g.save(); g.translate(x, -12.5); fR(-.4, -5, .8, 15, '#d9b27a'); for (let j = 0; j < 3; j++) rr(-2.7, -4.4 + j * 3.2, 5.4, 2.9, 1.1, j % 2 && i % 2 ? '#7d9a3e' : fMix('#8a4218', '#b8662a', rnd(i, j))); fR(-1.8, -4, 2.4, .7, 'rgba(255,220,160,.5)'); g.restore(); }
    });
    lit(66, 112, ZC + 14, 74 + f * 50, [255, 128, 50], .42 + .06 * Math.sin(t * 7.1) + f * .4);
    plane(ZC + 20, () => { g.translate(66, -112); steam(t, 0, 0, 120, 26, 9, .16 + f * .1, 41); });
    // 台上：叠着的碗碟、一升瓶
    stand(-22, 98, ZC + 16, () => { for (let i = 0; i < 6; i++) { fE(0, -1.6 - i * 2.1, 11 - i * .3, 3, i % 2 ? '#d8cbb2' : '#efe4cc'); fE(0, -2.3 - i * 2.1, 9.6 - i * .3, 2.2, i % 2 ? '#efe4cc' : '#cdbfa4'); } });
    stand(-62, 98, ZC + 12, () => { g.scale(1.25, 1.25); bottle(0, 0, 2); bottle(12.5, 1, 7); });
    stand(136, 98, ZC + 12, () => { g.scale(1.25, 1.25); bottle(0, 0, 4); bottle(12.5, 0, 0); bottle(25, 1, 9); });
  }

  // ---- 桌子：一整块厚板，前后两条边是木头自己长的弯 ----
  const backZ = x => 536 - 24 * Math.pow(Math.abs(x) / 128, 2.4) + Math.sin(x * .06 + 1) * 1.6;
  const frontZ = x => 380 + Math.sin(x * .045 + .6) * 1.4 + Math.sin(x * .11) * .7;
  // 桌面照离开时的机位（Z0）画好一张图。镜头前后漂的时候，按深度切成横条，每条照它自己的远近缩放，等于重新投影，不用每帧重画木纹
  let still = null;
  const BANDS = [...Array.from({length: 37}, (_, i) => 556 - (556 - 378) * i / 36)];
  function table() {
    if (far > 0 || Math.abs(CAM.x) > .001) return tableLive();
    const TOP = 880 - SHIFT, HT = 900;
    if (!still) { still = canvas(W * ZOOM, HT * ZOOM); const keep = g, z = CAM.z; g = still.getContext('2d'); CAM.z = Z0; g.scale(ZOOM, ZOOM); g.translate(0, -TOP); try { tableLive(); } finally { g = keep; CAM.z = z; } }
    const y = (Z, z) => H / 2 + (CY - TH) * FOC / (Z - z);
    const band = (a, b, Z, q) => { const k = (Z - Z0) / (Z - CAM.z), c = y(q, CAM.z), a1 = Math.max(a, TOP), b1 = Math.min(b, TOP + HT); g.drawImage(still, 0, (a1 - TOP) * ZOOM, W * ZOOM, (b1 - a1) * ZOOM, W / 2 - W / 2 * k, c + (a1 - y(q, Z0)) * k, W * k, (b1 - a1) * k); };
    for (let i = 0; i < BANDS.length - 1; i++) band(y(BANDS[i], Z0), y(BANDS[i + 1], Z0) + 1.5, (BANDS[i] + BANDS[i + 1]) / 2, (BANDS[i] + BANDS[i + 1]) / 2);
    band(y(378, Z0), TOP + HT, 380, 380);
  }
  function tableLive() {
    const X = 132, n = 44, up = [], lo = [];
    for (let i = 0; i <= n; i++) { const x = lerp(-X, X, i / n); up.push([SX(x, backZ(x)), SY(TH, backZ(x))]); lo.push([SX(x, frontZ(x)), SY(TH, frontZ(x))]); }
    const face = 8.5 * kZ(380), path = p => { g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); };
    const y0 = up[n >> 1][1], y1 = lo[n >> 1][1], px = Math.min(1, kZ(458) / 5.3);      // px：离得远的时候，线和光跟着变小
    // 前沿的厚度：上棱亮，树皮边往里收
    path([...lo, ...lo.slice().reverse().map(([x, y], i) => [x, y + face * (.94 + .06 * Math.sin(i * 1.3))])]); g.fillStyle = lin(0, y1, 0, y1 + face, '#9a5626', '#6f3916', '#3c1c0a'); g.fill();
    path([...up, ...lo.slice().reverse()]); g.fillStyle = lin(0, y0, 0, y1, '#7d431c', '#ad6a30', '#b26c30', '#8f5022'); g.fill();
    // 木纹：顺着桌子横着长，围着两个节疤绕过去
    g.save(); path([...up, ...lo.slice().reverse()]); g.clip();
    for (let i = 0; i < 24; i++) {
      const z = 382 + i * 6.5 + rnd(i, 61) * 3; g.beginPath();
      for (let j = 0; j <= 22; j++) { const x = lerp(-X, X, j / 22), bend = [[-58, 432], [70, 474]].reduce((s, [a, b]) => { const d = (x - a) / 26, e = (z - b) / 13; return s + Math.sign(z - b) * 6.5 * Math.exp(-d * d - e * e * .5); }, 0), zz = z + bend + Math.sin(x * .021 + i * .33) * 3; j ? g.lineTo(SX(x, zz), SY(TH, zz)) : g.moveTo(SX(x, zz), SY(TH, zz)); }
      g.strokeStyle = i % 3 ? `rgba(84,38,12,${.12 + rnd(i, 62) * .16})` : 'rgba(255,200,130,.13)'; g.lineWidth = (1.6 + rnd(i, 63) * 3.4) * px; g.stroke();
    }
    // 吊灯照下来的一片光
    add(() => glowAt([255, 170, 84], .42, SX(0, 458), lerp(y0, y1, .42), 620 * px, 380 * px * px, 1.3));
    g.restore();
    g.strokeStyle = 'rgba(255,206,140,.55)'; g.lineWidth = 3.5 * px; g.beginPath(); lo.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke();
  }

  // ---- 菜 ----
  const plate = (rx, r, rim, well, h = 2.4) => { shade(rx, r); fE(0, 0, rx * .8, rx * r * .8, 'rgba(30,12,6,.6)'); fE(0, -h * .5, rx, rx * r, fMix(rim, '#120a08', .4)); fE(0, -h, rx, rx * r, rim); fE(0, -h + .2, rx * .88, rx * r * .87, fMix(well, '#1a0d08', .18)); fE(0, -h + .8, rx * .84, rx * r * .82, well); };
  // 一片生鱼：有厚度，切面有纹
  function slice(x, y, w, h, a, top, side, vein) {
    g.save(); g.translate(x, y); g.rotate(a); rr(-w / 2, -h / 2 + 1.1, w, h, h * .34, side); rr(-w / 2, -h / 2, w, h, h * .34, top);
    g.save(); roundRect(-w / 2, -h / 2, w, h, h * .34); g.clip(); for (let i = -2; i < 4; i++) fP([[i * w * .2 - 1.6, -h / 2 - .5], [i * w * .2 + .8, 0, i * w * .2 - .8, h / 2 + .5]], vein, 1, .5); g.restore();
    fP([[-w * .34, -h * .32], [0, -h * .44, w * .3, -h * .32]], 'rgba(255,255,255,.5)', 1, .55); g.restore();
  }
  const leaf = (x, y, s, a, c = '#4c7a34') => { g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s); fP([[0, 0], [-6.2, -1.6, -4.6, -6], [-3.4, -9.4, 0, -11.6], [3.4, -9.4, 4.6, -6], [6.2, -1.6, 0, 0]], c); for (let i = 0; i < 7; i++) for (const m of [-1, 1]) { const q = i / 7; fC(m * (4.9 * Math.sin(Math.PI * (.2 + q * .75)) + .1), -1.8 - q * 8.6, .75, c); } fP([[0, 0], [0, -10]], 'rgba(214,232,150,.6)', 1, .45); for (const k of [-3, -5.6, -8]) { fP([[0, k], [2.2, k - 1.8]], 'rgba(214,232,150,.4)', 1, .3); fP([[0, k], [-2.2, k - 1.8]], 'rgba(214,232,150,.4)', 1, .3); } g.restore(); };
  const lemon = (x, y, s, a) => { g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s); fP([[-4, 0], [-3.6, 4.2, 0, 4.4], [3.6, 4.2, 4, 0]], '#e8b52c'); fP([[-3.4, .2], [-3, 3.3, 0, 3.5], [3, 3.3, 3.4, .2]], '#fbe88a'); for (const k of [-1.7, 0, 1.7]) fP([[0, .2], [k, 3]], '#fff7d0', 1, .3); g.restore(); };
  const daikon = (x, y, w, h, seed) => { fE(x, y, w, h, '#e9e4d6'); for (let i = 0; i < 26; i++) { const a = rnd(i, seed) * 6.28, q = Math.sqrt(rnd(i, seed + 1)) * .8, px = x + Math.cos(a) * w * q, py = y + Math.sin(a) * h * q; fP([[px - 3, py], [px, py - 2.6 - rnd(i, seed + 2) * 1.6, px + 3, py + .4]], i % 3 ? '#fffdf6' : '#d9d6c8', 1, .5); } };
  // 甜虾（新潟叫南蛮虾）：透亮的粉，尾巴留着
  function shrimp(x, y, a, s = 1) {
    g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s); fP([[-5.4, 1.2], [-4, -3.8, 1, -3.4], [5, -3, 6, 1.4], [4.4, 1.2], [3, -.4, .6, -.2], [-2.4, 0, -3.2, 2.2]], '#f0907c'); fP([[-4.4, .2], [-3, -3.1, 1, -2.8], [4, -2.4, 5, .6]], '#ffc9b6', 1, 1.1);
    for (const k of [-2.4, -.2, 2]) fP([[k, -3.2], [k + .7, -1.6, k + .3, -.4]], 'rgba(214,84,66,.65)', 1, .4); fP([[-5.2, 1], [-8.8, -.6], [-8, 1.8], [-8.6, 4], [-4.6, 2.6]], '#d8452f'); g.restore();
  }
  function sashimi(taken) {
    const art = r => {
      g.scale(1.04, 1.04); plate(27.5, r, '#2d4a68', '#3f6486'); g.strokeStyle = 'rgba(214,228,236,.5)'; g.lineWidth = .5; g.beginPath(); g.ellipse(0, -2.2, 25, 25 * r, 0, 0, TAU); g.stroke();
      daikon(-10, -9, 14, 6, 71); daikon(11, -8, 12, 5.4, 75); leaf(-17, -5, 1.25, -.75); leaf(-7, -12, 1.2, -.15, '#5a8a3c'); leaf(18, -8, 1.2, .7); leaf(6, -13, 1.1, .2, '#47732f');
      for (let i = 0; i < (taken ? 4 : 5); i++) slice(-20 + i * 4.7, -7.6 - i * .5, 5.6, 11.5, .32, fMix('#c22a30', '#d8434a', i / 4), '#7e141e', 'rgba(255,170,160,.4)');              // 金枪鱼
      for (let i = 0; i < 5; i++) slice(5 + i * 4.8, -9.4 + i * .5, 5.7, 11.5, .3, fMix('#f08a4c', '#f7a066', i / 4), '#c25a26', 'rgba(255,236,214,.85)');                   // 三文鱼
      for (let i = 0; i < 5; i++) slice(-14.4 + i * 4.8, 5.2 + i * .1, 5.8, 11, .34, fMix('#f6dcd0', '#fbeee4', i / 4), '#d09a88', 'rgba(224,120,110,.42)');                       // 寒鰤
      shrimp(15.6, 2.4, .1, 1.16); shrimp(17.4, 6.9, .05, 1.2); shrimp(13.4, 11, 0, 1.16);
      lemon(-20.4, 2.4, 1.15, -.35); fE(2.6, 13, 2.7, 2.1, '#7fa63c'); fE(2.1, 12.2, 1.6, 1.1, '#a6c862');
    }; art.v = taken ? 'b' : ''; dish(22, 466, 46, 44, 44, art);
  }
  function fish() {
    dish(-34, 432, 42, 30, 30, r => {
      g.scale(.9, .9);
      // 长方的皿，按透视画
      const w = 27, d = 9.4; fP([[-w - 1, d * r + 2.6], [w + 1, d * r + 2.6], [w - 1, -d * r + 1], [-w + 1, -d * r + 1]], 'rgba(46,18,6,.45)');
      fP([[-w, d * r + .6], [w, d * r + .6], [w, d * r - 1.6], [-w, d * r - 1.6]], '#3a4a48'); fP([[-w, d * r - 1.6], [w, d * r - 1.6], [w - 1.6, -d * r - 1.6], [-w + 1.6, -d * r - 1.6]], '#6f8a80'); fP([[-w + 1.6, d * r - 2.6], [w - 1.6, d * r - 2.6], [w - 3, -d * r - .8], [-w + 3, -d * r - .8]], '#8aa598');
      leaf(9, 2.4, 1.3, 1.35, '#4f7a36'); g.translate(-1, -3.4);
      // 盐烤的喉黑鱼：头朝左，皮焦黄带红，尾鳍翘起来
      fE(0, 4, 21, 3, 'rgba(30,20,14,.35)');
      fP([[17, -1], [21, -5, 25.4, -7.6], [23.4, -1.4, 25, 4.6], [20.6, 2.6, 17, 2]], '#a4532c'); fP([[-6, -5.6], [0, -10.6, 9, -7.4], [12, -4], [-4, -4]], '#b8663a');
      fP([[-23.4, .6], [-18, -6.6, -6, -7], [8, -6.6, 18.6, -1], [18.6, 2], [8, 6.2, -6, 6.4], [-18, 6.2, -23.4, .6]], lin(0, -7, 0, 6.4, '#c4562f', '#e08a4c', '#f3cf94'));
      fP([[-13.6, -6], [-10.8, 0, -13.4, 5.8]], 'rgba(120,44,20,.7)', 1, .8); fP([[-9.6, .6], [-6, -1.6, -3.4, 1.4], [-6, 3.4, -9.6, .6]], '#c06a36');
      for (let i = 0; i < 4; i++) fP([[-5 + i * 5.4, -5.4 + i * .3], [-4 + i * 5.4, 0, -6.4 + i * 5.4, 3.8 - i * .3]], 'rgba(92,34,14,.72)', 1, 1.5);
      fC(-18, -1.6, 1.35, 'rgba(110,42,20,.7)'); fC(-18, -1.6, 1, '#f6ead0'); fC(-17.8, -1.4, .42, '#b79a78'); fP([[-23, .9], [-20.6, 1.9, -19.4, 1.5]], 'rgba(110,40,20,.8)', 1, .6);
      for (let i = 0; i < 26; i++) fC(-12 + rnd(i, 81) * 27, -4.4 + rnd(i, 82) * 6, .22 + rnd(i, 83) * .22, 'rgba(255,250,236,.9)');
      fP([[-14, -4.8], [-2, -6.4, 9, -4.6]], 'rgba(255,236,196,.6)', 1, .8);
      fE(21, 6, 4, 2.6, '#e6e1d2'); fE(20.4, 4.6, 3, 2, '#fdfaf0'); lemon(-15.5, 3.6, 1.05, .1); fP([[4, 7.8], [12, 6, 19, 8.6]], '#f08a86', 1, 1.1); fP([[4, 7.8], [8, 6.6]], '#fff0e6', 1, 1.2);
    });
  }
  function nabe(t) {
    put(-50, 484, r => {
      const R = 20.5; shade(R + 2, r, .5);
      // 卡式炉
      fP([[-21, -5], [21, -5], [24, 5], [-24, 5]], '#34251d'); rr(-24, 4.4, 48, 6.6, 1.4, '#20140f'); fR(-24, 4.4, 48, .9, '#5c4333'); fC(17, 7.8, 1.9, '#4a372c'); fR(16.7, 6, .6, 2.2, '#c9a878'); for (let i = 0; i < 11; i++) { const x = -12 + i * 2.4, h = 2.8 + Math.sin(t * 11 + i * 1.9) * .5; fP([[x - 1.1, 3.4], [x, 3.4 - h * 1.7, x + 1.1, 3.4]], 'rgba(255,150,60,.9)'); }
      g.translate(0, -6);
      fP([[-R, -6], [-R * .98, 2.6, -R * .56, 6.2], [0, 9.2, R * .56, 6.2], [R * .98, 2.6, R, -6]], lin(-R, 0, R, 0, '#4a2115', '#8a4a2c', '#5c2a19')); rr(-R - 5, -6.4, 7, 3.6, 1.4, '#5a2918'); rr(R - 2, -6.4, 7, 3.6, 1.4, '#43200f');
      fE(0, -6, R, R * r, '#a5643e'); fE(0, -6.5, R * .94, R * r * .93, '#5a2a18'); fE(0, -5.2, R * .87, R * r * .85, '#dba65a'); fE(0, -4.8, R * .8, R * r * .76, '#e8bd74');
      const q = R * r; g.save(); g.beginPath(); g.ellipse(0, -5.6, R * .88, q * .88, 0, 0, TAU); g.clip(); g.translate(0, -5.4);
      // 料：白菜、葱、豆腐、三文鱼、香菇、胡萝卜花、水菜
      const bob = i => Math.sin(t * 5.2 + i * 1.7) * .28;
      for (let i = 0; i < 5; i++) { g.save(); g.translate(-10 + i * 1.8, -q * .42 + bob(i) + i * .3); g.rotate(-.5 + i * .16); fE(0, 0, 5, 3, i % 2 ? '#cfdc8c' : '#eef0c0'); fP([[-4, .6], [0, -1, 4, .4]], '#fbfae6', 1, .8); g.restore(); }
      for (const [x, y, i] of [[4, -.5, 1], [9.6, -.3, 2], [6.4, -.1, 3]]) { g.save(); g.translate(x, q * y + bob(i)); g.rotate(-.12 + i * .1); rr(-3.4, -1.4, 6.8, 4.8, .8, '#d9ccb0'); rr(-3.4, -2.6, 6.8, 4.4, .8, '#fffaf0'); g.restore(); }
      for (const [x, y, a, i] of [[-9, .06, -.2, 4], [-4.6, .14, -.1, 5]]) { g.save(); g.translate(x, q * y + bob(i)); g.rotate(a); rr(-3.8, -1.8, 7.6, 4.6, 1.8, '#c8653a'); rr(-3.8, -2.6, 7.6, 4.4, 1.8, '#f3935c'); for (const k of [-1.6, .6]) fP([[k, -2.2], [k + .9, 0, k, 1.6]], '#ffd9b8', 1, .5); g.restore(); }
      for (const [x, y, i] of [[3.6, .34, 6], [-1.6, -.2, 7]]) { g.save(); g.translate(x, q * y + bob(i)); fE(0, .7, 3.9, 2.9, '#4b2814'); fE(0, 0, 3.8, 2.7, '#7a4a28'); fP([[-2, 0], [2, 0]], '#f0dcb4', 1, .8); fP([[0, -1.4], [0, 1.4]], '#f0dcb4', 1, .8); g.restore(); }
      for (const [x, y, i] of [[10.4, .3, 8], [-10.6, .48, 9]]) { g.save(); g.translate(x, q * y + bob(i)); for (let k = 0; k < 5; k++) fE(Math.cos(k * 1.257) * 1.4, Math.sin(k * 1.257) * 1, 1.3, 1, '#ee7428'); fC(0, 0, .7, '#ffb060'); g.restore(); }
      for (let i = 0; i < 4; i++) { g.save(); g.translate(-3 + i * 2.6, q * .56 + bob(i + 10)); g.rotate(-.4 + i * .3); rr(-2.6, -.9, 5.2, 2.2, 1, i % 2 ? '#e8eccb' : '#8db04e'); g.restore(); }
      for (let i = 0; i < 6; i++) fP([[-2 + i * .7, -q * .52], [-1 + i * 1.3, -q * .7, 1 + i * 1.7, -q * .5 + bob(i)]], i % 2 ? '#4f8436' : '#6fa446', 1, .8);
      // 冒泡：从汤里鼓起来，涨大，破掉
      for (let i = 0; i < 18; i++) { const k = fract(t * 1.7 + rnd(i, 91)), a = rnd(i, 92) * 6.28, d = .35 + rnd(i, 93) * .55; g.globalAlpha = k < .85 ? .85 : (1 - k) / .15 * .85; fC(Math.cos(a) * R * .8 * d, Math.sin(a) * q * .8 * d, .35 + k * 1.15, 'rgba(255,238,200,.75)'); g.globalAlpha = 1; }
      g.restore();
      g.strokeStyle = 'rgba(255,214,160,.6)'; g.lineWidth = .7; g.beginPath(); g.ellipse(0, -6.2, R * .97, R * r * .96, 0, Math.PI * 1.12, Math.PI * 1.75); g.stroke();
    });
  }
  // 越光米：一粒粒看得见，灯照着的那一面发亮
  function rice(X, Z, s = 1) {
    dish(X, Z, 20, 32, 20, r => {
      g.scale(s, s); const R = 9; shade(R * .8, r, .5); fE(0, -.6, 4.4, 4.4 * r, '#3c0d08');
      fP([[-R, -8.4], [-R * .94, -1.4, -3.8, -.4], [3.8, -.4], [R * .94, -1.4, R, -8.4]], lin(-R, 0, R, 0, '#5a130b', '#a82c1a', '#6a180d')); fP([[-6.6, -6], [-5.8, -3, -3.4, -1.8]], 'rgba(255,190,150,.45)', 1, .9);
      fE(0, -8.4, R, R * r, '#7c1d10'); fE(0, -8.2, R * .9, R * r * .88, '#3a0c07');
      const top = -8.4 - 7.4; fP([[-R * .9, -8], [-R * .84, -13.4, -3.6, top + .7], [0, top - .6, 3.6, top + .7], [R * .84, -13.4, R * .9, -8], [R * .7, -8 + R * r * .72, 0, -8 + R * r * .8], [-R * .7, -8 + R * r * .72, -R * .9, -8]], lin(-4, top, 5, -3, '#fffef9', '#f7f0e2', '#dccbb0'));
      for (let i = 0; i < 64; i++) { const a = rnd(i, 101) * 6.28, q = Math.sqrt(rnd(i, 102)) * .86, x = Math.cos(a) * R * .8 * q, y = -9.8 + Math.sin(a) * 5.4 * q; g.save(); g.translate(x, y); g.rotate(rnd(i, 103) * 3.1); rr(-.95, -.42, 1.9, .84, .42, i % 3 ? '#ffffff' : '#ecdfc8'); g.restore(); }
      add(() => glowAt([255, 246, 224], .55, -1.6, -12.6, 5, 3.6, 1.6));
    });
  }
  function smalls() {
    // 毛豆
    dish(76, 458, 18, 20, 18, r => { plate(10.5, r, '#d8cdb8', '#efe6d2', 3); for (let i = 0; i < 15; i++) { g.save(); g.translate((rnd(i, 111) - .5) * 13, -3 - rnd(i, 112) * 4.6 + (rnd(i, 113) - .5) * 5); g.rotate((rnd(i, 114) - .5) * 2.4); fE(0, .5, 4, 1.5, '#4e7424'); fE(0, 0, 4, 1.4, i % 2 ? '#7da63c' : '#93bb4a'); for (const k of [-2, 0, 2]) fC(k, -.2, .9, 'rgba(206,228,130,.6)'); g.restore(); } });
    // 炸豆皮（栃尾揚げ）：厚，切开，上面葱花
    dish(-83, 452, 20, 20, 18, r => { plate(12, r, '#5b6f3e', '#738a4e', 2.6); for (let i = 0; i < 4; i++) { g.save(); g.translate(-6 + i * 4.2, -4 + i * .4); g.rotate(.22); rr(-2.5, -4.4, 5, 10.4, .8, '#f0dfb4'); rr(-2.5, -5.4, 5, 8.6, .9, i % 2 ? '#c5792c' : '#d48a38'); g.restore(); } for (let i = 0; i < 16; i++) fE(-6 + rnd(i, 121) * 13, -7.4 + rnd(i, 122) * 6, .75, .5, i % 3 ? '#6fa03a' : '#e6efc0'); });
    // 分菜的小碟
    dish(-22, 396, 15, 16, 16, r => { plate(8.4, r, '#cdbb9c', '#e4d6ba', 1.6); g.translate(0, -1.4); plate(8.4, r, '#d8c8aa', '#efe3ca', 1.6); });
    // 清酒壶
    dish(-15, 498, 12, 26, 12, r => { shade(6, r, .5); fP([[-5.2, -.6], [-7.2, -7, -5.4, -11.4], [-4.4, -14, -2.4, -15.4], [-2.3, -18.4], [-3.4, -20.2], [3.4, -20.2], [2.3, -18.4], [2.4, -15.4], [4.4, -14, 5.4, -11.4], [7.2, -7, 5.2, -.6], [0, 2.4, -5.2, -.6]], lin(-6, 0, 6, 0, '#cdbda2', '#fff8ea', '#fbf0dc', '#bfa684')); fE(0, -20.2, 3.5, 3.5 * r * .7, '#fffaf0'); fE(0, -20.1, 2.3, 2.3 * r * .7, '#6d5238'); for (const y of [-9.8, -8.4]) fP([[-6.1, y], [0, y + 3, 6.1, y]], '#34558a', 1, .7); fP([[-3.4, -11.6], [-4.6, -8, -4, -4]], 'rgba(255,255,255,.9)', 1, .9); });
    // 每人一小碟酱油、一双筷子
    for (const [x, z, s] of [[54, 430, 1]]) dish(x, z, 9, 9, 9, r => { g.scale(s, s); shade(4.6, r, .4); fE(0, -.6, 5, 5 * r, '#d9cfbb'); fE(0, -1, 4.8, 4.8 * r, '#f3ebda'); fE(0, -.7, 3.7, 3.7 * r, '#3b160a'); fE(-1.2, -1.2, 1.2, .6, 'rgba(255,214,160,.6)'); });
    for (const [x, z, a] of [[88, 486, .1], [22, 398, .12]]) put(x, z, r => { g.rotate(a * .4); fR(-9, 1, 18, .8, 'rgba(46,18,6,.35)'); fR(-9, -.6, 18, .75, '#3a130a'); fR(-9, .7, 18, .75, '#561c0e'); rr(-8, .2, 2.4, 1.6, .6, '#efe6d2'); });
  }

  // ---- 杯子：白瓷的，比真的大一圈，才看得清 ----
  function cup(t, tilt, sake, wob = 0) {
    g.save(); g.rotate(tilt); g.scale(1.32, 1.32); const R = 4.7, r = .46;
    fP([[-R, -8], [-R * .98, -2, -2.6, 0], [0, .9, 2.6, 0], [R * .98, -2, R, -8]], lin(-R, 0, R, 0, '#d8c6a8', '#fffaf0', '#fff4e0', '#c7ae88')); fP([[-R * .93, -4.6], [0, -1.8, R * .93, -4.6]], '#2f5490', 1, .8);
    fE(0, -8, R, R * r, '#fffdf6'); fE(0, -7.8, R * .84, R * r * .82, '#d6c4a0');
    if (sake > .02) { g.save(); g.beginPath(); g.ellipse(0, -7.8, R * .84, R * r * .82, 0, 0, TAU); g.clip(); g.rotate(-tilt * .8 + wob * .5); fE(0, -7.2 + (1 - sake) * 1.6, R * .9, R * r * .8, '#f4dfa6'); fE(-1.3, -7.8 + (1 - sake) * 1.6, 1.5, .5, 'rgba(255,255,255,.95)'); g.restore(); }
    g.restore();
  }
  // 两边的人碰杯时往中间探过去，碰完坐回来
  const seatX = (i, u) => { const s = SEAT[i], a = i === 3 ? BEAT.lead : BEAT.follow[i]; return s.x + (s.flip ? -1 : 1) * (s.in || 0) * smoother(ramp(u, a, BEAT.hit)) * (1 - smoother(ramp(u, s.sip[0] - .1, s.sip[0] + .6))); };
  // 杯子到嘴边时手在哪。按整数角度记下来，不用每帧重算骨架
  const lips = {}, lipAt = (i, yaw) => { const y = Math.round(yaw), k = i + '|' + y; return lips[k] = lips[k] || personHand(SEAT[i].who, {sit: 'seiza', yaw: y, indoor: 1, pose: 'sip', k: 1}, 'r'); };
  // 黄开衫把杯子放在桌沿里面一点，这是杯底在她自己坐标里的位置
  const setDown = () => { const s = SEAT[2], q = kZ(536.5) / kZ(s.z); return [s.x - CAM.x - (9 - CAM.x) * q, s.y - CY - (TH - CY) * q]; };
  // 头朝哪边：喝完了，先后看向伸去夹刺身的筷子。发梢比头晚半拍
  const look = (i, u) => { const a = [3, 3.15, 9, 3.3][i]; return smoother(ramp(u, a, a + .55)); };
  const headY = (i, u) => { const s = SEAT[i]; if (i === 2 && u > PICK.hide) return lerp(16, 8, smoother(ramp(u, PICK.hide + .2, PICK.out))); return lerp(lerp(s.yaw > 40 ? 32 : 16, i === 2 ? 16 : 10, smoother(ramp(u, s.sip[1] + .1, s.sip[1] + .5))), [52, 44, 0, 50][i], look(i, u)); };
  const headX = (i, u) => (SEAT[i].flip ? -1 : 1) * seatX(i, u) + 12 * Math.sin(headY(i, u) * Math.PI / 180);
  const soft = (i, u, t) => ({hair: [clamp((headX(i, u - .17) - headX(i, u)) * 1.1, -5, 5) + .5 * Math.sin(t * 1.6 + i * 2), .3 * Math.sin(t * 1.2 + i)]});
  const wink = (i, u) => SEAT[i].blink.reduce((m, a) => Math.max(m, Math.sin(ramp(u, a, a + .18) * Math.PI)), 0);
  // 一个人此刻的样子。手的位置全由这里给：端着 → 举到碰点前停一下 → 一起碰上 → 停住 → 嘴边 → 放低
  function pose(i, u, t) {
    const s = SEAT[i], up0 = i === 3 ? BEAT.lead : BEAT.follow[i], q = kZ(ZT) / kZ(s.z), dir = s.flip ? -1 : 1;
    const wx = CAM.x + (s.meet[0] - CAM.x) * q, wy = CAM.y + (s.meet[1] - CAM.y) * q, M = [(wx - seatX(i, u)) * dir, s.y - wy];
    const up = smoother(ramp(u, up0, up0 + .78)), go = Math.pow(ramp(u, BEAT.hit - .2, BEAT.hit), 1.8), back = Math.sin(ramp(u, BEAT.hit, BEAT.hit + .2) * Math.PI) * .03, near = lerp(lerp(.62, .8, ramp(u, up0, BEAT.hit - .1)), 1, go) - back - .34 * smoother(ramp(u, BEAT.hit + .1, s.sip[0] + .35));      // 一路慢慢往前送，碰上弹开一点，接着各自往回收
    const sip = smoother(ramp(u, s.sip[0] - .12, s.sip[0] + .38)), dn = smoother(ramp(u, s.sip[1], s.sip[1] + .5)), drink = sip * (1 - dn);
    const inn = s.in ? Math.abs(seatX(i, u) - s.x) / s.in : 0, yaw = s.in ? lerp(44, s.yaw, inn) : s.yaw;
    const base = {sit: 'seiza', yaw, indoor: 1, t, seed: s.seed};
    const lip = sip > 0 && dn < 1 ? lipAt(i, yaw) : s.rest;
    let h = [0, 1].map(k => lerp(s.rest[k], M[k], up * near)); h[1] += Math.sin(t * 1.3 + i) * .3;
    const low = i === 2 ? [setDown()[0], setDown()[1] - 6] : s.rest;
    h = h.map((v, k) => lerp(lerp(v, lip[k], sip), low[k], dn));
    const happy = smoother(ramp(u, s.sip[1] + .1, s.sip[1] + .5)), sake = u < s.sip[0] + .4 ? 1 : lerp(1, .3, ramp(u, s.sip[0] + .4, s.sip[1]));
    const lean = .1 * up * near * (1 - sip), wob = u > BEAT.hit ? Math.exp(-(u - BEAT.hit) * 3) * Math.sin((u - BEAT.hit) * 22) * .5 : 0;
    
    if (i === 2 && u > PICK.hide) return reachOut(u, t, base);
    if (i === 2 && u > PICK.cup) { const q = smoother(ramp(u, PICK.cup + .03, PICK.hide)); h = h.map((v, k) => lerp(v, [16, 8][k], q)); }
    const o = {...base, pose: 'toast', k: up * (1 - sip), to: {pose: 'sip', k: 1}, mix: drink, reach: h,
      face: drink > .5 ? 'calm' : happy > 0 ? 'smile' : up > .3 && u < s.sip[0] ? (i === 1 || i === 3 ? 'laugh' : 'smile') : 'smile',
      headYaw: headY(i, u), headPitch: lerp(lerp(6 * up * (1 - sip), i === 0 ? 9 : 2, happy), -13, look(i, u)) + .8 * Math.sin(t * .9 + i * 2), blink: 0, soft: soft(i, u, t),
      hold: i === 2 && u > PICK.cup ? () => {} : f => { g.rotate(lerp(lean, f.tilt, drink)); g.translate(0, 6); cup(t + i, 0, sake, wob); }};
    // 红毛衣那位喝完，闭上眼，停一会儿
    const shut = i === 0 ? smoother(ramp(u, s.sip[1] - .3, s.sip[1] - .1)) * (1 - smoother(ramp(u, 3.1, 3.3))) : drink > .9 ? .8 : 0;
    o.blink = Math.max(shut, wink(i, u));
    return o;
  }
  // 夹刺身，用分菜的长筷子：手从桌沿下面拿着筷子抬上来，筷子横着，再转下去到那一片上，夹住，提起来
  const SL = [19, 467], STICK = 39;                            // 要夹的那一片在桌上的位置（世界 x、z）；手心到筷子尖多长
  const bodyY = (i, u) => SEAT[i].y - (i === 2 ? 7 * smoother(ramp(u, PICK.hide, PICK.out)) * (1 - .4 * smoother(ramp(u, PICK.grip, PICK.up))) : 0);
  // 手心和筷子的方向，黄开衫自己的坐标
  function pick(u) {
    const s = SEAT[2], k0 = kZ(s.z), wx = CAM.x + (SL[0] - CAM.x) * kZ(SL[1]) / k0, wy = CAM.y + (TH + 9 - CAM.y) * kZ(SL[1]) / k0, T = [s.x - wx, bodyY(2, u) - wy];
    const rise = smoother(ramp(u, PICK.hide, PICK.hide + .38)), q = smoother(ramp(u, PICK.hide + .2, PICK.out)), l = smoother(ramp(u, PICK.grip, PICK.up));
    const A = lerp(lerp(-.5, 1.26, q), .72, l), H1 = [T[0] - Math.cos(1.26) * STICK, T[1] - Math.sin(1.26) * STICK];
    return {h: [lerp(lerp(-8, H1[0], q), H1[0] - 4, l), lerp(lerp(lerp(8, -32, rise), H1[1], q), H1[1] - 15, l)], a: A, q, l, over: u > PICK.hide + .4};
  }
  const reachOut = (u, t, base) => { const p = pick(u); return {...base, pose: 'toast', k: .2, reach: p.h, headYaw: headY(2, u), headPitch: -17 * p.q + 7 * p.l, blink: wink(2, u), soft: soft(2, u, t), face: 'smile', hold: () => sticks(u, p, -7)}; };
  // 筷子和夹着的那一片，原点在手心。from 是从离手心多远的地方开始画
  function sticks(u, p, from) {
    g.save(); g.rotate(p.a); const open = 1.5 * (1 - smoother(ramp(u, PICK.grip - .16, PICK.grip))) + .7;
    if (u > PICK.grip - .05) { g.save(); g.translate(STICK - 1.5, 0); g.rotate(-p.a + .2 + Math.sin(Math.max(0, u - PICK.grip) * 7) * .1 * p.l); g.scale(1.4, 1.4); slice(0, 2.4 * p.l, 5.2, 10, .2, '#d8434a', '#7e141e', 'rgba(255,170,160,.4)'); g.restore(); }
    const at = (x, a, b) => lerp(a, b, (x + 7) / (STICK + 7)); fP([[from, at(from, -1.1, -open)], [STICK, -open]], '#7d2f26', 1, 1.25); fP([[from, at(from, 1.1, open)], [STICK, open]], '#a5493a', 1, 1.25); g.restore();
  }
  // 碰的那一下溅出来的酒：抛出去，落回桌上
  function splash(u) {
    const a = u - BEAT.hit; if (a < 0 || a > .75) return;
    plane(499, () => { for (let i = 0; i < 13; i++) { const vx = (rnd(i, 131) - .5) * 62, vy = 62 + rnd(i, 132) * 66, x = (rnd(i, 133) - .5) * 9 + vx * a, y = 80 + vy * a - 490 * a * a, s = .55 + rnd(i, 134) * .75; if (y < TH + 1) continue; fE(x, -y, s, s * 1.3, '#fff0c2', Math.atan2(vx, vy - 980 * a)); fC(x - s * .25, -y - s * .3, s * .4, '#fff'); } });
  }

  // ---- 灯：桌子正上方一盏，从上面看见的是灯罩 ----
  function lamp(t) {
    stand(0, 128, 520, () => { g.translate(0, -120); g.rotate(Math.sin(t * .95) * .007 + .012 * gust(U - .1)); g.translate(0, 120); fR(-.5, -140, 1, 128, '#160a05'); fP([[-19, 0], [-17, -8, -7, -12.4], [-4, -16], [4, -16], [7, -12.4], [17, -8, 19, 0]], lin(-19, 0, 19, 0, '#1d0f09', '#5a3219', '#2c170d')); fE(0, 0, 19, 2.6, '#ffdc96'); fE(0, -.7, 19, 2.2, '#3a1f10'); });
    lit(0, 122, 520, 56, WARM, .34, 1.9);
    plane(519, () => add(() => { g.globalAlpha = .1; g.fillStyle = lin(0, -126, 0, -44, 'rgba(255,206,134,1)', 'rgba(255,206,134,0)'); g.beginPath(); g.moveTo(-18, -127); g.lineTo(18, -127); g.lineTo(74, -40); g.lineTo(-74, -40); g.fill(); g.globalAlpha = 1; }));
  }

  // ---- 地：榻榻米。桌子底下是暗的，靠近镜头又亮一点 ----
  function floor() {
    quad([[-420, 0, 330], [420, 0, 330], [420, 0, ZC], [-420, 0, ZC]], '#76502a');
    for (let i = 0; i < 26; i++) { const z = 344 + i * 2.6; g.strokeStyle = i % 2 ? 'rgba(52,32,12,.3)' : 'rgba(255,214,140,.08)'; g.lineWidth = 3; g.beginPath(); g.moveTo(-60, SY(0, z)); g.lineTo(W + 60, SY(0, z)); g.stroke(); }
    for (const x of [-196, 176]) quad([[x - 3, 0, 332], [x + 3, 0, 332], [x + 3, 0, ZC], [x - 3, 0, ZC]], '#3f1c10');
  }
  // 屋里的世界：CAM 是这间屋自己的坐标，不含移轴、放大和四周的压暗。衔接从窗外看进来，画的也是这个。away 是离坐下还有多远（1 在街上，0 坐下了）
  function world(u, t, away = 0) {
    far = away; try { inside(u, t); } finally { far = 0; }
  }
  function inside(u, t) {
    U = u;
    const close = smoother(ramp(u, .55, BEAT.hit)) * (1 - smoother(ramp(u, BEAT.hold, BEAT.hold + .6))), hit = u - BEAT.hit, glint = hit > 0 ? Math.exp(-hit * 3.2) : 0;
    const glow = () => lit(0, 80, ZT, 46 + 8 * glint, [255, 214, 140], close * .3 + .3 * glint, 1.5);
    const spark = () => lit(0, 73, ZT, 15, [255, 236, 190], .45 * glint, 1.6);
    plane(ZB, () => bake('wall', -460, -360, 460, 10, 2.4, wallArt)); tags(t, u);
    counter(t, u);
    floor();
    hang(t, -70, 149, 640, 27, 33, 0); hang(t, -112, 149, 640, 27, 33, 1.3); hang(t, 118, 149, 640, 27, 33, 2.6); hang(t, -196, 149, 640, 27, 33, 3.4); hang(t, 196, 149, 640, 27, 33, 4.4);
    lamp(t);
    glow();
    for (const i of [1, 2, 0, 3]) { const s = SEAT[i]; stand(seatX(i, u), bodyY(i, u), s.z, () => person(s.who, pose(i, u, t)), s.flip); if (i === 2) spark(); }
    table();
    // 桌上的东西由远到近
    dishN = 0;
    smalls(); nabe(t); rice(63, 494, 1.42); fish(); sashimi(u > PICK.grip - .05);
    plane(496, () => { g.translate(-50, -(TH + 14)); steam(t, 0, 0, 108, 17, 12, .27, 5, 66); });
    plane(490, () => { g.translate(63, -(TH + 24)); steam(t + 2, 0, 0, 38, 7, 6, .26, 17); });
    plane(430, () => { g.translate(-34, -(TH + 7)); steam(t + 1, 0, 0, 34, 15, 6, .15, 27); });
    // 黄开衫的杯子：落稳以后才从手里换到桌上，位置和大小跟换之前一样。她手里的筷子伸到桌子上面来，这一段在桌沿前面，再画一遍
    if (u > PICK.cup) { const s = SEAT[2], b = setDown(); stand(s.x, s.y, s.z, () => { g.translate(b[0], b[1]); cup(t, 0, .3); }, s.flip); }
    if (u > PICK.hide) { const s = SEAT[2], p = pick(u); if (p.over) stand(s.x, bodyY(2, u), s.z, () => { g.translate(p.h[0], p.h[1]); sticks(u, p, 5); }, s.flip); }
    splash(u);
  }
  function draw(u, d, t) {
    g.fillStyle = '#1d0e07'; g.fillRect(0, 0, W, H); g.save();
    // 放大以后接缝处的横移也会变快，这里减回去，和前后两镜对齐
    g.translate(W / 2 + CAM.x * kZ(SEAM.plane) * (ZOOM - 1), EYE[1]); g.scale(ZOOM, ZOOM); g.translate(-W / 2, -EYE[0] + SHIFT);
    world(u, t); g.restore(); shade5(1);
  }
  function shade5(a) {
    if (a <= 0) return; g.globalAlpha = a;
    // 离灯越远越暗；四周压一点暖的暗，桌子中间最亮
    g.drawImage(verticalSprite('izTop', [[0, [26, 11, 5, 190]], [1, [26, 11, 5, 0]]]), 0, 0, W, 420);
    g.drawImage(verticalSprite('izBot', [[0, [26, 11, 5, 0]], [1, [26, 11, 5, 200]]]), 0, 1240, W, 680); g.globalAlpha = 1;
  }
  // 镜头不停：从窗外走进来的余速慢慢降到很慢的漂，碰杯的时候也在漂；快离开时在 TURN 秒里转成往后，带着 OUT 的速度交给退出窗的那段路。
  // 起点、终点不随这一镜的长短变，两头的路都从那里接；中间漂多快由剩下的路算出来
  // lens：移轴和放大合起来，等于地平线在画面上的高度 hz、整幅放大 zoom。衔接照这两个数把镜头带过来
  const START = 238, V0 = 22, SETTLE = 1.4, OUT = 16, TURN = 1.1;
  // smoother 从 0 积到 x
  const area = x => x * x * x * x * (2.5 + x * (x - 3));
  const drift = d => (Z0 - START - V0 * SETTLE / 3 + OUT * TURN / 2) / (d - TURN / 2 - SETTLE / 3);
  const track = (u, d) => { d = Math.max(d, SETTLE + TURN); u = clamp(u, 0, d); const D = drift(d), a = Math.min(u, SETTLE) / SETTLE, b = clamp((u - d + TURN) / TURN); return START + D * u + (V0 - D) * SETTLE / 3 * (1 - Math.pow(1 - a, 3)) - (D + OUT) * TURN * area(b); };
  // 四只杯子是同一下到位的。后面两位的真的碰上，前面两位的伸到最近，中间还隔着几厘米
  const moments = () => [['coal_flare', '炭火窜起，到落回去', FLARE[0], FLARE[3]], ['clink_back', '后面两位碰杯', BEAT.hit, undefined, {who: ['g1', 'g2']}], ['clink_front', '前面两位的杯子到位', BEAT.hit, undefined, {who: ['g0', 'guide']}], ['cup_down', '杯子放到桌上', PICK.cup, undefined, {who: 'g2'}], ['chopsticks_grip', '筷子夹住刺身', PICK.grip, undefined, {who: 'g2'}]];
  shot(5, {moments, cam: (u, d) => [0, CY, track(u, d)], vout: [0, 0, -OUT], draw, world, shade: shade5, lens: {zoom: ZOOM, hz: EYE[1] + ZOOM * (H / 2 - EYE[0] + SHIFT)}, speed: V0});
})();
