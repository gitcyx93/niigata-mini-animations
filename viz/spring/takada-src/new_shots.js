// ======== 三个镜头共用：水边的高度、月亮、月光在水面上的那条光路 ========
// 每个镜头里近处的水边都在画面的同一个高度（WL），下面四成画面是护城河。标题立在水里，所以三个镜头都有它的倒影。
const MOON = {x: 900, y: 200, r: 42};
// 水面只有一套波（swell）：三列顺着风往右走的波叠在一起。波长越短走得越慢（深水波的规律），所以三列波一直在互相错开，
// 波形不会重复；再加上「波群」（一阵高、一阵低，波群走得比波慢）。每一行水面的相位差一点，所以波峰是斜着的。
// 越近的水面在画面上波越长、起伏越大（透视）。swellAt 给出画面上 (x, y) 这一点水面此刻抬高多少（负数是往上）。
// 用它的有：水面上看得见的波峰（drawSwell）、标题的每一竖条、停在标题上的花瓣、花筏、倒影每一横条的左右晃动（rowShift）。
const TROW = 1492;                                // 标题立在水面上的这一行
const depthOf = y => clamp((y - WL) / (H - WL));
function swell(x, t, wv = 0, y = TROW) {
  const d = depthOf(y), xs = (x - W / 2) / (.5 + .85 * d), ph = y * .021, env = .6 + .4 * Math.sin(xs * .0031 - t * .31 + y * .006);
  return (1 + 1.1 * wv) * (env * (4.2 * Math.sin(xs * .0125 - t * 1.25 + ph) + 1.8 * Math.sin(xs * .031 - t * 1.97 + 1.3 + ph * 1.7)) + .9 * Math.sin(xs * .071 - t * 2.98 + ph * 2.3));
}
const swellAt = (x, y, t, wv = 0) => swell(x, t, wv, y) * (.35 + 1.1 * depthOf(y));
// 镜头推拉时水面跟着放大缩小（三个镜头都以水边为中心）：WZ 是此刻的倍数，swellS 把画面上的点换回水面上的点再取值。
let WZ = 1;
const swellS = (sx, sy, t, wv = 0) => swellAt((sx - W / 2) / WZ + W / 2, (sy - WL) / WZ + WL, t, wv) * WZ;
const rowShift = (y, t, wv = 0) => swell(W / 2, t, 0, WL + y) * (.22 + y * .0013) + wv * Math.sin(t * 5.2 + y * .21) * (1.6 + y * .004);
// 水面上淡淡的波光：一行行水面，只有波峰朝着月亮的那一小段有一点反光，从左往右走。不抢画面，但看得出水在动。
function drawSwell(t, y0, wv = 0) {
  const N = 17, n = .5 + .5 * night(t), amp = 1 + 1.1 * wv;
  g.save(); zoomAt(WZ); g.lineCap = 'round'; g.globalCompositeOperation = 'lighter';
  for (let i = 0; i <= N; i++) {
    const own = i === N, y = own ? (TROW + 9 - WL) / WZ + WL : y0 + 10 + (H - y0 - 10) * Math.pow((i + .5 + (R(i, 540) - .5) * .6) / N, 1.3);
    if (y < y0 + 6) continue;
    const d = depthOf(y), k = .35 + 1.1 * d;
    g.lineWidth = 1 + 1.4 * d; g.strokeStyle = `rgba(200,216,255,${(own ? .2 : .07 + .09 * d) * n})`;
    g.beginPath(); let on = false;
    for (let x = -24; x <= W + 24; x += 12) { const h = swell(x, t, wv, y); if (h < -2.6 * amp) { on ? g.lineTo(x, y + h * k) : g.moveTo(x, y + h * k); on = true; } else on = false; }
    g.stroke();
  }
  g.restore();
}
const skyBack = t => { g.drawImage(sky, 0, WL - WATER, W, SKY_H); g.fillStyle = `rgba(4,6,24,${.42 * night(t)})`; g.fillRect(0, WL - WATER, W, SKY_H); };
function drawMoon(t) {                            // 月亮很远，镜头推拉时它在画面上不动
  const n = night(t);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  glowAt([170, 190, 240], .26 + .16 * n, MOON.x, MOON.y, 330); glowAt([255, 246, 220], .3 + .2 * n, MOON.x, MOON.y, 120);
  g.globalAlpha = .82 + .18 * n; g.fillStyle = '#fffbea'; g.beginPath(); g.arc(MOON.x, MOON.y, MOON.r, 0, TAU); g.fill();
  g.fillStyle = 'rgba(214,204,180,.2)'; [[-12, -8, 12], [11, 6, 9], [-5, 17, 6]].forEach(([dx, dy, r]) => { g.beginPath(); g.arc(MOON.x + dx, MOON.y + dy, r, 0, TAU); g.fill(); });
  g.restore(); g.globalAlpha = 1;
}
function moonPath(t, y0, wv = 0) {                // 月亮正下方，从远处水边一直铺到脚下：每一行水面，波峰朝上的时候反月光（宽、亮），波谷的时候几乎没有；左右的错动也跟着波走
  const n = .4 + .6 * night(t);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'lighter';
  for (let m = 0; m < 40; m++) {
    const y = y0 + 8 + m * 18, w = (14 + m * 2.8) * clamp(.5 - swellS(MOON.x + m * 37, y, t, wv) / 9, .06, 1.25) * (1 + wv * .6);
    g.fillStyle = `rgba(255,246,222,${.22 * n * (1 - m / 46)})`;
    g.fillRect(MOON.x - w / 2 + swellS(MOON.x - 200 + m * 53, y + 40, t, wv) * (.5 + m * .07 + wv * 1.5), y, w, m > 20 ? 3 : 2);
  }
  g.restore();
}
function mirror(c, top, draw) {                   // 把 draw 画的东西以 top 这条水平线为镜面翻到 c 上（c 的第 0 行对应水面 y0）
  const b = c.getContext('2d'); b.setTransform(1, 0, 0, -1, 0, 2 * top - c.y0); const main = g; g = b; draw(b); g = main; b.setTransform(1, 0, 0, 1, 0, 0);
}
function waterStrips(c, t, amp = 1, fast = 0) {   // 倒影分成横条晃动：越近晃得越大
  for (let y = 0; y < c.height; y += 6) {
    const off = rowShift(y, t, fast) * amp;
    g.drawImage(c, 0, y, W, 6, off, c.y0 + y, W, 6);
  }
}
const zoomAt = z => g.setTransform(z, 0, 0, z, W / 2 * (1 - z), WL * (1 - z));   // 以水边为中心推近，水边在画面上不动

// ======== 镜头二：极乐桥 ========
// 从水面这一侧平着看：朱红的桥横过整个画面，桥脚立在水里；后面是对岸亮着灯的樱花和远处的三重橹；头顶是月亮。
// 每根主柱上一盏灯，灯旁边的栏杆最亮；桥、对岸、天各自以自己的水边为镜面翻进水里。
const BRIDGE_SHOT = (() => {
  const T0 = SHOT.b0, T1 = SHOT.c0, FWL = WL - 96;                    // FWL：对岸的水边（更远，所以更高）
  const deckY = x => WL - 228 - 48 * Math.sin(Math.PI * clamp((x + 80) / (W + 160)));
  const POSTS = Array.from({length: 8}, (_, i) => -52 + i * 168), LAMPS = POSTS;
  const farC = hiCanvas(W, FWL, 1);
  (() => { const b = hiCtx(farC);
    for (let i = 0; i < 8; i++) darkTree(b, i * 160 + R(i, 400) * 60, FWL - 8, 150 + R(i, 401) * 70, 150 + R(i, 402) * 50, 700 + i * 5, '#0b1030');
    b.save(); b.translate(800, FWL - 34); b.scale(.36, .36); b.translate(-CASTLE.x, -CASTLE.base);          // 桥通到三重橹所在的本丸
    b.fillStyle = '#1b4026'; b.beginPath(); b.ellipse(CASTLE.x, CASTLE.base + 70, 440, 96, 0, Math.PI, TAU); b.fill();
    b.globalCompositeOperation = 'lighter'; glowB(b, [150, 240, 100], .4, CASTLE.x, CASTLE.base + 40, 300, 70, 1.4); b.globalCompositeOperation = 'source-over';
    b.drawImage(castleLit, CASTLE.x - 260, CASTLE.base - 410, 520, 470); b.restore();
    const L = Array.from({length: 12}, (_, i) => [20 + i * 96, FWL - 34, 62]);
    for (let i = 0; i < 12; i++) { const x = -10 + i * 98 + R(i, 403) * 36; if (Math.abs(x - 800) < 96) continue; sakura(b, {x, y: FWL - 3, h: 34 + R(i, 404) * 22, lean: (R(i, 405) - .5) * .5, depth: 6, spread: .5, droop: .3, w: 7, fs: 6, fn: 10, cr: 10, seed: 300 + i, lamps: L, sky: true}); }
    b.globalCompositeOperation = 'source-atop'; L.forEach(([x, y]) => glowB(b, [255, 218, 180], .3, x, y, 60, 70, 1.4)); b.globalCompositeOperation = 'source-over';
    L.forEach(([x]) => { b.fillStyle = '#fff1d6'; b.fillRect(x - 3, FWL - 13, 6, 8); glowB(b, [255, 214, 160], .5, x, FWL - 9, 22); });
  })();
  const br = hiCanvas(W, WL, 1);
  (() => { const b = hiCtx(br);
    const band = (y0, y1, col) => { b.fillStyle = col; b.beginPath(); for (let x = -10; x <= W + 10; x += 20) b.lineTo(x, deckY(x) + y0); for (let x = W + 10; x >= -10; x -= 20) b.lineTo(x, deckY(x) + y1); b.closePath(); b.fill(); };
    const rail = (dy, w, col) => { b.strokeStyle = col; b.lineWidth = w; b.beginPath(); for (let x = -10; x <= W + 10; x += 20) b.lineTo(x, deckY(x) + dy); b.stroke(); };
    POSTS.forEach(x => { const y = deckY(x);                         // 桥脚：两根圆柱，中间两道横木，立在水里
      [[-24, '#5a180e'], [24, '#8a2616']].forEach(([dx, col]) => { b.fillStyle = col; b.fillRect(x + dx - 8, y + 20, 16, WL - y - 20); });
      b.fillStyle = '#6e1e12'; [.3, .62].forEach(k => b.fillRect(x - 40, y + 20 + (WL - y - 20) * k, 80, 10)); });
    band(26, 40, '#3a100a'); band(0, 26, '#b8321e');                 // 桥面：朱红的梁，下面是暗的桥底
    for (let x = -4; x < W + 10; x += 28) { b.fillStyle = '#cf3c24'; b.fillRect(x - 2.5, deckY(x) - 60, 5, 60); }   // 栏杆的短柱
    rail(-60, 7, '#e8452c'); rail(-32, 4, '#d23e26'); rail(1, 3, '#ff7a52');
    POSTS.forEach(x => { const y = deckY(x); b.fillStyle = '#c23622'; b.fillRect(x - 7, y - 80, 14, 80);       // 主柱和擬宝珠
      b.fillStyle = '#d8b060'; b.beginPath(); b.ellipse(x, y - 88, 8, 10, 0, 0, TAU); b.fill(); });
    b.globalCompositeOperation = 'source-atop';                      // 夜里整座桥是暗的，只有灯旁边的一段被照成暖色
    b.fillStyle = 'rgba(16,10,34,.2)'; b.fillRect(0, 0, W, WL);
    LAMPS.forEach(x => glowB(b, [255, 206, 150], .55, x, deckY(x) - 100, 200, 200, 1.4));
    b.globalCompositeOperation = 'source-over';
    LAMPS.forEach(x => { const y = deckY(x);                         // 灯：主柱上一盏白纸方灯
      b.fillStyle = '#2a1a12'; b.fillRect(x - 2.5, y - 122, 5, 30);
      b.fillStyle = '#fff1d2'; b.fillRect(x - 12, y - 152, 24, 32); b.fillStyle = '#2a1a12'; b.fillRect(x - 14, y - 156, 28, 5);
      b.globalCompositeOperation = 'lighter'; glowB(b, [255, 200, 140], .62, x, y - 136, 96); b.globalCompositeOperation = 'source-over'; });
  })();
  const front = hiCanvas(W, H - 1100, 1); front.getContext('2d').translate(0, -1100);                                   // 这边岸上的一枝樱花，从右下角伸进画面
  sakura(front.getContext('2d'), {x: W + 250, y: H + 150, h: 200, lean: -.5, depth: 7, spread: .45, droop: .4, w: 34, fs: 15, fn: 11, cr: 26, seed: 324, lamps: [[W - 60, H - 300, 300]], sky: true});
  const refl = hiCanvas(W, H - FWL, 1); refl.y0 = FWL;
  mirror(refl, FWL, b => { skyBack(20); b.drawImage(farC, 0, 0); });
  mirror(refl, WL, b => b.drawImage(br, 0, 0));
  refl.getContext('2d').drawImage(verticalSprite('bwater3', [[0, [8, 10, 34, 120]], [.3, [6, 8, 26, 176]], [1, [4, 6, 18, 232]]]), 0, 0, W, H - FWL);
  // 过桥的人：按正常的步子走（每秒约 1 米），两个方向都有；桥中间有人停下来看、拍照
  const CROSS = [[60, 1, 'pair', .1, 1], [250, 1, 'walk', .6, .92], [420, -1, 'child', .35, 1.06], [700, -1, 'walk', .8, 1], [880, 1, 'walk', .25, 1.1], [1010, -1, 'pair', .5, .95], [-140, 1, 'child', .7, 1]];
  const STAY = [[505, 'phone', 1], [585, 'look', -1]];
  const z = t => lerp(1, 1.09, clamp((t - T0) / (T1 - T0)));
  function people(t) {
    RIM = 1;
    STAY.forEach(([x, kind, dir], i) => figure(x, deckY(x) + 2, 104, t, .3 + i * .4, kind, dir));
    CROSS.forEach(([x0, dir, kind, ph, sp]) => {
      const x = -110 + fract((x0 + 110 + dir * (t - T0) * 58 * sp) / (W + 220)) * (W + 220), y = deckY(x) + 2;
      figure(x, y, 104, t, ph, kind === 'child' || kind === 'pair' ? 'walk' : kind, dir);
      if (kind === 'pair') { const x2 = x + 28 * dir; figure(x2, deckY(x2) + 3, 98, t, ph + .5, 'walk', dir); }
      if (kind === 'child') { const x2 = x + 26 * dir; figure(x2, deckY(x2) + 2, 62, t, ph + .25, 'walk', dir); }
    });
  }
  function onWater(t) {                             // 漂在水面上的花瓣：顺着水慢慢往右漂，近的大、漂得快（同样的流速，离得近）
    for (let i = 0; i < 90; i++) {
      const r = R(i, 470), k = Math.pow(r, 1.7), y = FWL + 26 + k * (H - FWL - 30), v = 10 + 34 * k;
      const x = -40 + fract(R(i, 471) + (t - T0) * v / (W + 80)) * (W + 80) + Math.sin(t * .9 + i) * 3, sz = 2.6 + 6.5 * k;
      g.save(); g.translate(x, y + swellS(x, y) * .5); g.rotate(R(i, 472) * TAU + t * .12 * (R(i, 473) - .5)); g.scale(1, .42); g.globalAlpha = .5 + .35 * k; g.drawImage(PETAL, -sz, -sz * 1.3, sz * 2, sz * 2.6); g.restore();
    }
    g.globalAlpha = 1;
  }
  function falling(t) {                             // 空中的花瓣：慢慢落，左右摆
    for (let i = 0; i < 44; i++) {
      const k = R(i, 480), vy = 70 + k * 60, span = H + 120, y = -60 + fract(R(i, 481) + (t - T0) * vy / span) * span;
      const x = fract(R(i, 482) + (t - T0) * (18 + k * 22) / W) * (W + 80) - 40 + Math.sin(t * (1 + k) + i * 2.1) * (18 + k * 16);
      petal(x, y, 4 + k * 7, t * (.8 + k * .8) + i, .85);
    }
    g.globalAlpha = 1;
  }
  function back(t) {
    WZ = z(t); zoomAt(WZ); skyBack(t); drawMoon(t);
    g.fillStyle = '#080d22'; g.fillRect(0, FWL, W, H); waterStrips(refl, t);
    g.save(); g.translate(0, 2 * WL); g.scale(1, -1); g.beginPath(); g.rect(0, -H, W, H + WL - 2); g.clip();   // 桥上的人在水里的倒影（以水面为镜）
    g.globalAlpha = .4; people(t); g.restore(); g.globalAlpha = 1;
    g.globalCompositeOperation = 'lighter';                          // 桥灯在水里拉出的金光：跟着水纹一节一节地晃
    LAMPS.forEach((x, i) => { glowAt([255, 196, 130], .2, x, WL + 150, 34, 190, 1.3); g.globalCompositeOperation = 'lighter';
      for (let m = 0; m < 12; m++) { const w = 12 + m * 1.6 + Math.sin(t * 2.4 + m + i) * 6; g.fillStyle = `rgba(255,214,160,${.3 * (1 - m / 13)})`; g.fillRect(x - w / 2 + Math.sin(t * 1.5 + m * .8 + i) * (2 + m * .5), WL + 20 + m * 22, w, 2.5); } });
    g.globalCompositeOperation = 'source-over';
    moonPath(t, FWL); drawSwell(t, FWL); onWater(t);
  }
  function front_(t) {
    zoomAt(z(t)); swayDraw(farC, 0, 0, W, FWL, t, 1.6, FWL);
    people(t);
    g.drawImage(br, 0, 0); swayDraw(front, 0, 1100, W, H - 1100, t, 5, H, 14);
    g.setTransform(1, 0, 0, 1, 0, 0); falling(t);
    g.globalAlpha = 1;
  }
  return {back, front: front_};
})();

// ======== 镜头三：走在樱花底下 ========
// 护城河边的小路：几棵大樱花的树冠在头顶连成一片，两串纸灯笼挂在树之间，人走在灯下；下面还是那条河。
// 17 秒风从左边来：灯笼先被吹偏、再像钟摆一样晃几下；头顶的花被吹下来。
const CANOPY = (() => {
  const T0 = SHOT.c0, T1 = SHOT.d0;
  const STR = [[WL - 400, 32, WL - 470, 200], [WL - 520, 22, WL - 570, 150]];   // 两串灯笼：[中间高度, 大小, 两端高度, 间距]
  const yAt = ([ym, , ye], x) => ye + (ym - ye) * Math.sin(Math.PI * x / W);
  const L = []; STR.forEach(s => { for (let x = 60; x < W; x += s[3]) L.push([x, yAt(s, x), s[1] * 10]); });
  const base = hiCanvas(W, WL, 1);
  (() => { const b = hiCtx(base);
    for (let i = 0; i < 7; i++) darkTree(b, i * 180 + R(i, 420) * 60, WL - 60, 190 + R(i, 421) * 80, 180 + R(i, 422) * 60, 800 + i * 5, '#0b1030');
    [[250, .1, 85], [520, -.06, 86], [840, .08, 87]].forEach(([x, lean, seed]) => sakura(b, {x, y: WL - 52, h: 210, lean, depth: 7, spread: .5, droop: .04, w: 15, fs: 10, fn: 8, cr: 18, seed, lamps: L, sky: false}));   // 路那一边的树：远一点，暗一点
    b.drawImage(verticalSprite('canshade4', [[0, [10, 8, 34, 120]], [1, [10, 8, 34, 60]]]), 0, 0, W, WL - 50);
    b.fillStyle = '#17141c'; b.fillRect(0, WL - 56, W, 56);          // 小路和石岸
    b.drawImage(verticalSprite('path2', [[0, [96, 80, 72, 255]], [1, [52, 44, 44, 255]]]), 0, WL - 56, W, 34);
    b.globalCompositeOperation = 'lighter'; for (let x = 60; x < W; x += 200) glowB(b, [255, 190, 140], .16, x, WL - 40, 150, 26); b.globalCompositeOperation = 'source-over';
    for (let i = 0; i < 30; i++) { b.fillStyle = i % 2 ? '#2c2a34' : '#24222c'; b.fillRect(i * 38 - 6, WL - 22, 36, 22); }
    for (let i = 0; i < 260; i++) { b.save(); b.translate(R(i, 423) * W, WL - 54 + R(i, 424) * 30); b.rotate(R(i, 425) * TAU); b.scale(1, .5); b.globalAlpha = .75; b.drawImage(PETAL, -3, -4, 6, 8); b.restore(); }
    b.globalAlpha = 1;
    const trees = hiCanvas(W, WL, 1), tb = hiCtx(trees);             // 近处三棵大树：树根在路边，树冠在头顶连成一片
    sakura(tb, {x: 130, y: WL - 30, h: 330, lean: .14, depth: 8, spread: .5, droop: .12, w: 50, fs: 18, fn: 8, cr: 30, seed: 70, lamps: L, sky: false});
    sakura(tb, {x: 610, y: WL - 30, h: 300, lean: -.05, depth: 8, spread: .52, droop: .12, w: 44, fs: 17, fn: 8, cr: 30, seed: 71, lamps: L, sky: false});
    sakura(tb, {x: 1030, y: WL - 30, h: 340, lean: -.16, depth: 8, spread: .5, droop: .12, w: 52, fs: 18, fn: 8, cr: 30, seed: 73, lamps: L, sky: false});
    tb.globalCompositeOperation = 'destination-out';                 // 人头以下不留花枝（垂到地上的花会挡住人），树干重新画
    tb.drawImage(verticalSprite('trunkclear', [[0, [0, 0, 0, 0]], [.2, [0, 0, 0, 255]], [1, [0, 0, 0, 255]]]), 0, WL - 300, W, 300);
    tb.globalCompositeOperation = 'source-over'; tb.fillStyle = '#21151c';
    [[130, .14, 50], [610, -.05, 44], [1030, -.16, 52]].forEach(([x, lean, w]) => { const dx = Math.sin(lean) * 280; tb.beginPath(); tb.moveTo(x - w * .62, WL - 30); tb.lineTo(x + dx - w * .42, WL - 310); tb.lineTo(x + dx + w * .42, WL - 310); tb.lineTo(x + w * .62, WL - 30); tb.closePath(); tb.fill(); });
    tb.globalCompositeOperation = 'source-atop';                     // 灯笼挂得低：灯旁边的花最亮、偏暖，越往树梢越暗
    L.forEach(([x, y, r]) => glowB(tb, [255, 214, 176], .3, x, y - 30, r * .7, r * .7, 1.4));
    tb.drawImage(verticalSprite('treetop2', [[0, [44, 30, 84, 96]], [.6, [44, 30, 84, 30]], [1, [44, 30, 84, 0]]]), 0, 0, W, WL - 620);
    b.drawImage(trees, 0, 0);
    b.globalCompositeOperation = 'lighter'; L.forEach(([x, y, r]) => glowB(b, [255, 150, 190], .07, x, y - 110, r, r * .8, 1.3)); b.globalCompositeOperation = 'source-over';
  })();
  const refl = hiCanvas(W, H - WL, 1); refl.y0 = WL;
  mirror(refl, WL, b => { skyBack(20); b.drawImage(base, 0, 0); });
  refl.getContext('2d').drawImage(verticalSprite('cwater', [[0, [8, 10, 34, 132]], [.3, [6, 8, 26, 184]], [1, [4, 6, 18, 232]]]), 0, 0, W, H - WL);
  const swing = (t, x, i) => { const a = t - GUST.t0 - .15 - x / W * .7; return .035 + .03 * Math.sin(t * 1.3 - x * .0052 + i * .5) + (a > 0 ? .2 * (1 - Math.exp(-a / 1.5) * Math.cos(a * 5.6)) * (1 - Math.exp(-a * 6)) : 0); };
  function lanterns(t) {
    [...STR].reverse().forEach((s, row) => { const r = s[1];
      g.strokeStyle = '#140c10'; g.lineWidth = r * .08; g.beginPath(); for (let x = 0; x <= W; x += 20) g[x ? 'lineTo' : 'moveTo'](x, yAt(s, x) - r * 1.6); g.stroke();
      for (let x = 60, i = 0; x < W; x += s[3], i++) {
        g.save(); g.translate(x, yAt(s, x) - r * 1.6); g.rotate(-swing(t, x, i + row * 7));
        g.strokeStyle = '#140c10'; g.lineWidth = r * .08; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, r * .3); g.stroke();
        chochin(g, 0, r * 1.6, r); g.restore();
      }
    });
  }
  // 约 4,000 棵樱花：一根竹竿横架在树间，挂着四盏大灯笼，一盏写一个字（墨字，写上去就不变）。
  // 从左到右一盏一盏点亮；没点亮的时候是纸本来的颜色，字也看得见。和别的灯笼一样跟着风晃。
  const NUM = {x0: 300, dx: 160, r: 62, y: WL - 286, t0: T0 + .45, gap: .32, ramp: .22, str: '4000'};
  function bigLantern(ch, lv) {                     // 画在 (0, 0)；lv：0 没点 → 1 点亮
    const r = NUM.r, mix = (a, b) => `rgb(${a.map((v, k) => Math.round(v + (b[k] - v) * lv)).join(',')})`;
    if (lv > 0) glowAt([255, 200, 150], .55 * lv, 0, 0, r * 4.2);
    const gr = g.createRadialGradient(-r * .2, -r * .2, r * .1, 0, 0, r * 1.2);
    gr.addColorStop(0, mix([176, 164, 158], [255, 250, 240])); gr.addColorStop(.7, mix([150, 138, 136], [255, 226, 192])); gr.addColorStop(1, mix([112, 100, 104], [242, 184, 144]));
    g.fillStyle = gr; g.beginPath(); g.ellipse(0, 0, r, r * 1.25, 0, 0, TAU); g.fill();
    g.strokeStyle = 'rgba(150,96,76,.45)'; g.lineWidth = 1.5; for (let k = -3; k <= 3; k++) { const yy = k * r * .3, ww = r * Math.sqrt(1 - Math.pow(k * .3 / 1.25, 2)); g.beginPath(); g.moveTo(-ww, yy); g.lineTo(ww, yy); g.stroke(); }
    g.fillStyle = mix([136, 44, 40], [210, 58, 46]); g.fillRect(-r * .8, r * .62, r * 1.6, r * .22);
    g.fillStyle = '#1a1214'; g.fillRect(-r * .5, -r * 1.38, r, r * .24); g.fillRect(-r * .5, r * 1.16, r, r * .24);
    text(ch, 0, r * .42, r * 1.42, '#2a1008', 500, 'center', 0, 'latin');
  }
  function numberLanterns(t) {
    if (!NUMBERS) return;
    const r = NUM.r, py = NUM.y - r * 2.1, xa = NUM.x0 - 190, xb = NUM.x0 + 3 * NUM.dx + 190;
    g.strokeStyle = '#2a2016'; g.lineWidth = 11; g.lineCap = 'round'; g.beginPath(); g.moveTo(xa, py + 4); g.lineTo(xb, py - 4); g.stroke();   // 竹竿
    g.strokeStyle = '#6a5a34'; g.lineWidth = 7; g.beginPath(); g.moveTo(xa, py + 4); g.lineTo(xb, py - 4); g.stroke();
    g.strokeStyle = '#2a2016'; g.lineWidth = 2; for (let x = xa + 70; x < xb; x += 118) { g.beginPath(); g.moveTo(x, py - 6); g.lineTo(x, py + 6); g.stroke(); }   // 竹节
    for (let i = 0; i < 4; i++) {
      const x = NUM.x0 + i * NUM.dx, lv = ease(clamp((t - NUM.t0 - i * NUM.gap) / NUM.ramp));
      g.save(); g.translate(x, py); g.rotate(-swing(t, x, i + 20) * .8);
      g.strokeStyle = '#140c10'; g.lineWidth = 3.5; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, r * .8); g.stroke();
      g.translate(0, r * 2.1); bigLantern(NUM.str[i], lv); g.restore();
    }
    g.shadowColor = 'rgba(20,6,26,.95)'; g.shadowBlur = 16;
    for (let k = 0; k < 2; k++) { text('约', NUM.x0 - r - 22, NUM.y + 16, 42, '#fff6f8', 500, 'right', 0, 'cjk'); text('棵樱花', NUM.x0 + 3 * NUM.dx + r + 22, NUM.y + 16, 42, '#fff6f8', 500, 'left', 3, 'cjk'); }
    g.shadowColor = 'transparent'; g.shadowBlur = 0; g.globalAlpha = 1;
  }
  const PEOPLE = [[.08, 'pair', 1, 1], [.3, 'look', 1, .96], [.42, 'phone', -1, 1], [.58, 'child', 1, 1.02], [.76, 'walk', -1, 1], [.92, 'pair', -1, .97]];
  const z = t => lerp(1, 1.045, clamp((t - T0) / (T1 - T0)));
  function walkers(t) {
    RIM = 1;
    PEOPLE.forEach(([ph, kind, dir, s], i) => {                      // 路上的人：灯在头顶，照出肩膀和头顶的轮廓
      const moving = kind !== 'phone' && kind !== 'look', x = -80 + fract(ph + (moving ? dir * (t - T0) * .058 : 0)) * (W + 160), y = WL - 26 - (i % 2) * 5, h = 150 * s;
      figure(x, y, h, t, ph, kind, dir);
      if (kind === 'pair') figure(x + 40 * dir, y + 3, h * .94, t, ph + .5, 'walk', dir);
      if (kind === 'child') figure(x + 40 * dir, y, h * .58, t, ph + .25, 'walk', dir);
    });
  }
  function back(t) {
    const wv = clamp((t - GUST.t0 - .3) / 1);
    WZ = z(t); zoomAt(WZ); skyBack(t); drawMoon(t);
    g.fillStyle = '#080d22'; g.fillRect(0, WL, W, H); waterStrips(refl, t, 1, wv);
    g.save(); g.translate(0, 2 * WL); g.scale(1, -1); g.beginPath(); g.rect(0, -H, W, H + WL - 2); g.clip();   // 路上的人在水里的倒影
    g.globalAlpha = .26; walkers(t); g.restore(); g.globalAlpha = 1;
    g.globalCompositeOperation = 'lighter';                          // 灯笼在水里的光：灯笼晃，水里的光也跟着移
    L.forEach(([x, y, r], i) => { const dx = Math.sin(swing(t, x, i)) * r * .16; for (let m = 0; m < 7; m++) { const w = r * .09 + Math.sin(t * 2.2 + m + i) * 4 + wv * 5; g.fillStyle = `rgba(255,206,150,${.2 * (1 - m / 8)})`; g.fillRect(x + dx - w / 2 + Math.sin(t * 1.4 + m * .8 + i) * (2 + wv * 6), WL + (WL - y) * .5 + m * 20, w, 2.5); } });
    g.globalCompositeOperation = 'source-over';
    moonPath(t, WL, wv); drawSwell(t, WL, wv);
  }
  function front(t) {
    zoomAt(z(t)); swayDraw(base, 0, 0, W, WL - 300, t, 2.8, WL - 300, 16, WL - 300, x => .15 + x / W * .7); g.drawImage(base, 0, WL - 300, W, 300, 0, WL - 300, W, 300); lanterns(t); numberLanterns(t);
    walkers(t);
    g.setTransform(1, 0, 0, 1, 0, 0);
    for (let i = 0; i < 260; i++) {                                  // 风到了：头顶的花被吹下来一大片，从左上往右下
      const age = t - GUST.t0 - R(i, 440) * 1.1; if (age < 0) continue;
      const px = -80 - R(i, 441) * 500 + age * (620 + R(i, 442) * 420) + Math.sin(age * 5 + i) * 26, py = 200 + R(i, 443) * H * .6 + age * (150 + R(i, 444) * 190);
      if (px > W + 40) continue;
      petal(px, py, 5 + R(i, 445) * 7, age * 2.2 + i, Math.min(1, age * 4) * .9);
    }
    g.globalAlpha = 1;
  }
  return {back, front};
})();

