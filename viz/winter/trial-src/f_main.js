// ======== 试作 F 的公共部分：一条镜头轨迹、天和时间、屋顶和远处的城市、地面、字 ========
const T = 27.6;
// 一天里走到哪了：0 是中午，1 是夜里。镜头从料亭升过屋顶往居酒屋去的那几秒里，天从中午走到晚上
// （只有两站的试作里这一段压得很短；全片里中间还隔着三站，天是一站一站暗下去的）
const nightAt = t => smoother(ramp(t, 12.2, 15.2)), duskAt = t => smoother(ramp(t, 11.6, 13.4)) * (1 - smoother(ramp(t, 13.8, 15.6)));
// 镜头的目标点。目标匀速地挪，缓急交给镜头自己的重量；每一段都在上一段还没停的时候接上
const guestMid = t => IZ.X0 + (walkerAt(t, 0).x + walkerAt(t, 2).x) / 2;
function camTarget(t) {
  const gm = (geikoAt(Math.min(t, 2.9), 0).x + geikoAt(Math.min(t, 2.9), 1).x) / 2;
  const h1 = clamp(t - 7.6, 0, 3.2), h2 = Math.max(0, t - 23.1), go = ramp(t, 10.8, 16.4);
  let x = lerp(gm, 284, ramp(t, 2.9, 6.6)) + h1 * 2.2;
  if (t > 10.8) x = lerp(x, guestMid(Math.min(t, 19.1)), go);
  x = lerp(x, IZ.X0 + 6, ramp(t, 18.9, 21.7)) + h2 * 1.2;
  const y = lerp(lerp(lerp(lerp(142, 414, ramp(t, 3.1, 6.7)), 800, ramp(t, 10.8, 13.4)), 142, ramp(t, 13.9, 17.4)), 113, ramp(t, 19.5, 22.3));
  const z = (246 * ramp(t, 2.9, 6.6) + h1 * 2.6) * (1 - ramp(t, 10.8, 12.8)) + 262 * ramp(t, 19.0, 22.5) + h2 * 2.2;
  return [x, y, z];
}
const TRK = makeTrack(T, camTarget, [2.3, 1.9, 1.9]);
function camAt(t) { t = ((t % T) + T) % T; const p = TRK(t), q = TRK(t + 1 / 60); return {x: +p[0].toFixed(1), y: +p[1].toFixed(1), z: +p[2].toFixed(1), speed: +(Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) * 60).toFixed(1), night: +nightAt(t).toFixed(2)}; }

// ---- 天、太阳和月亮、远处的城市 ----
const SKY = {top: [[112, 130, 158], [86, 80, 126], [15, 18, 32]], hor: [[198, 209, 223], [240, 172, 128], [40, 46, 70]]};
const tri = (c, n, d) => { const a = c[0].map((v, i) => v + (c[2][i] - v) * n); return a.map((v, i) => v + (c[1][i] - v) * d * .85); };
function drawSky(t) {
  const n = nightAt(t), d = duskAt(t), top = tri(SKY.top, n, d), hor = tri(SKY.hor, n, d);
  const q = g.createLinearGradient(0, 0, 0, H / 2 + 80); q.addColorStop(0, `rgb(${top.map(Math.round)})`); q.addColorStop(1, `rgb(${hor.map(Math.round)})`); g.fillStyle = q; g.fillRect(0, 0, W, H);
  // 太阳：隔着雪云是一个发白的圆，往右下落到城市后面，越低越橙
  const k = ramp(t, 10.8, 14.4), sx = 850 + 130 * k, sy = 430 + 620 * k * k, low = clamp((sy - 560) / 380), sc = [255, Math.round(lerp(246, 170, low)), Math.round(lerp(228, 104, low))];
  if (k < 1) { g.globalCompositeOperation = 'lighter'; glowAt(sc, .5, sx, sy, 300, 300, 1.6); glowAt(sc, .6, sx, sy, 110, 110, 1.4); g.globalCompositeOperation = 'source-over'; g.fillStyle = `rgb(${sc})`; g.beginPath(); g.arc(sx, sy, 34, 0, TAU); g.fill(); }
  // 月亮：天黑以后从城市后面升起来
  const m = smoother(ramp(t, 14.2, 17.2)), mx = 930 - 40 * m, my = 1010 - 420 * m;
  if (m > 0) { glowAt([190, 206, 255], .34 * m, mx, my, 240, 240, 1.6); g.fillStyle = '#eef1fb'; g.beginPath(); g.arc(mx, my, 27, 0, TAU); g.fill(); g.fillStyle = 'rgba(150,164,210,.35)'; for (const [dx, dy, r] of [[-8, -6, 6], [7, 4, 8], [-3, 11, 4]]) { g.beginPath(); g.arc(mx + dx, my + dy, r, 0, TAU); g.fill(); } }
  // 远处的城市：很远，镜头怎么走它都几乎不动。天黑以后窗一点点亮
  plane(3000, (a, b) => {
    const c = mixc(tri([[150, 164, 186], [150, 120, 138], [24, 28, 46]], n, d), hor, .25);
    for (let i = Math.floor(a / 900) - 1; i * 900 < b + 900; i++) { const x = i * 900 + rnd(i, 61) * 200, w = 620 + rnd(i, 62) * 520, h = 900 + rnd(i, 63) * 1100 + (rnd(i, 64) > .86 ? 1200 : 0);
      B(x, 0, x + w, h, c); if (rnd(i, 65) > .5) B(x + w * .3, h, x + w * .5, h + 90, c);
      if (n > .3) { g.fillStyle = `rgba(255,214,150,${.7 * ramp(n, .3, .9)})`; for (let j = 0; j < 40; j++) { if (rnd(i * 31 + j, 66) > .5) continue; g.fillRect(x + 40 + Math.floor(rnd(j, i + 67) * ((w - 110) / 70)) * 70, -(h - 90 - Math.floor(rnd(j, i + 68) * ((h - 700) / 110)) * 110), 36, 50); } } }
  });
}
// 屋顶：从正面看是檐口上面一片斜的瓦面，冬天整片盖着雪
function drawRoofs(t) {
  if (SY(590, 520) < -40) return;
  const n = nightAt(t), d = duskAt(t), snow = tri([[186, 198, 216], [214, 180, 176], [112, 124, 158]], n, d), sh = tri([[160, 174, 196], [180, 148, 156], [84, 96, 130]], n, d), wall = tri([[43, 45, 53], [40, 38, 50], [24, 26, 34]], n, d);
  plane(520, () => { for (const [x0, x1, y] of [[640, 3200, 640], [-1700, -560, 600], [-566, 646, 600]]) {
    snowRun(x0 + 14, x1 - 14, y + 4, 92, y, `rgb(${sh.map(Math.round)})`, 6, .22); snowRun(x0 - 6, x1 + 6, y, 78, y + 3, `rgb(${snow.map(Math.round)})`, 2, .22);
    B(x0, y - 16, x1, y, `rgb(${wall.map(v => Math.round(v * .7))})`); } });
}
// 地面：湿的路，中间一条消雪管和它留下的锈色；近处是路这一边的雪堤
function drawGround(t) {
  if (CAM.y > 340) return;
  const n = nightAt(t), y0 = SY(0, 540), q = g.createLinearGradient(0, y0, 0, Math.max(y0 + 1, H));
  q.addColorStop(0, mixc([89, 97, 110], [38, 42, 54], n)); q.addColorStop(1, mixc([61, 68, 82], [23, 26, 36], n)); g.fillStyle = q; g.fillRect(0, y0, W, Math.max(0, H - y0));
  quad([[-9000, 0, 352], [9000, 0, 352], [9000, 0, 322], [-9000, 0, 322]], `rgba(128,92,66,${lerp(.34, .22, n)})`); quad([[-9000, 0, 339], [9000, 0, 339], [9000, 0, 335], [-9000, 0, 335]], mixc([44, 48, 56], [16, 18, 26], n));
  for (let x = Math.floor((CAM.x - 500) / 110) * 110; x < CAM.x + 500; x += 110) { gEll(x, 337, 3.4, 3.4, mixc([154, 163, 176], [90, 97, 112], n)); const k = fract(t * 1.6 + x * .013); gEll(x + 9 + k * 12, 337, 8 + k * 14, 5 + k * 8, `rgba(200,214,236,${.28 * (1 - k)})`); }
}
function drawNear(t) {
  if (CAM.z > 150 || CAM.y > 340) return; const n = nightAt(t);
  plane(232, (a, b) => snowRun(a - 40, b + 40, -20, 30, 11, mixc([214, 223, 235], [111, 124, 156], n), 60, .3));
  plane(206, (a, b) => snowRun(a - 40, b + 40, -26, 30, 4, mixc([244, 247, 250], [143, 156, 186], n), 80, .3));
}

// ---- 字：公司传单原话的简体中文译文（和第 3 版同一份）。字后面不垫暗带、不加字影 ----
const HEADER = {title: '艺伎体验', place: '品味新潟：清酒、历史风情与当地美食', story: [], sheen: [60, 520, W - 120, 560], reflect: false};
const TITLE2 = ['艺伎体验', '巴士之旅'], TSC = .62, tStash = [{}, {}], tCaps = [null, null];
function drawTourTitle(t) {
  g.save(); g.beginPath(); g.rect(0, 0, W, 275); g.clip(); drawHeader(t, {light: 0, lc: [255, 236, 210], x: W / 2}, HEADER); g.restore();
  let adv = 0;
  TITLE2.forEach((s, i) => {
    for (const k in titleLayers) delete titleLayers[k]; Object.assign(titleLayers, tStash[i]);
    g.save(); g.translate(74, 380); g.scale(TSC, TSC); g.translate(-74 + adv, -404);
    g.beginPath(); g.rect(-200, 276, 1400, 400); g.clip();
    drawHeader(t, {light: 0, lc: [255, 236, 210], x: W / 2}, Object.assign({}, HEADER, {title: s}));
    if (titleLayers.mask) { if (!tCaps[i]) tCaps[i] = snowCaps(titleLayers.mask, 9); g.drawImage(tCaps[i], 74 - TX, 404 - TB); }
    g.restore();
    tStash[i] = Object.assign({}, titleLayers);
    const x = titleLayers.mask.getContext('2d'); adv += x.measureText(s).width + 6;
  });
}
const CAPTIONS = [['中午在「割烹 螢」用传统的日式午餐', '之后看舞蹈、听三味线、玩座敷游戏，和艺伎面对面交流'], ['晚上吃新潟当季的海鲜、乡土菜和越光米', '配上本地酿的酒']];
const HEADLINES = [[['古町艺伎', 1], ['的专场表演', 0]], [['当地的', 0], ['居酒屋', 1]]];
function drawCaption(s, lines) {
  if (!s) return;
  let size = 38; while (size > 30 && Math.max(...lines.map(q => measure(q, size, 500, 1.5))) > 900) size--;
  g.save(); g.globalAlpha = s.out * clamp(s.age / .4);
  g.fillStyle = TYPE.accent; g.fillRect(80, 447, 3, 44 + (lines.length - 1) * 54);
  lines.forEach((q, i) => text(q, 102, 480 + i * 54 + 8 * (1 - s.p), size, '#f1f4f9', 500, 'left', 1.5));
  g.restore();
}
const HL = {size: 72, weight: 400, sp: 8, y: 1440};
function headline(s, segs) {
  rise(s, () => { const ws = segs.map(([q]) => measure(q, HL.size, HL.weight, HL.sp) + HL.sp); let x = (W - ws.reduce((p, q) => p + q, 0) + HL.sp) / 2;
    segs.forEach(([q, key], i) => { text(q, x, HL.y, HL.size, key ? TYPE.gold : TYPE.text, HL.weight, 'left', HL.sp); x += ws[i]; }); });
}
const win = (u, a, b) => u < a || u > b ? 0 : {p: easeOut((u - a) / .55), out: clamp((b - u) / .4), age: u - a};
const TEXT_WINDOWS = [[.4, 6.0], [17.2, 22.8]], HEAD_WINDOWS = [[7.9, 10.9], [23.3, T - .5]];

function render(t) {
  t = ((t % T) + T) % T;
  const c = TRK(t); CAM.x = c[0]; CAM.y = c[1]; CAM.z = c[2];
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  const n = nightAt(t), edge = SX(640, 520);              // 料亭和右边那排房子的交界在画面上的位置
  drawSky(t); drawRoofs(t); drawGround(t);
  if (edge > -60) {
    drawFurumachi(t);
    if (n > 0) { g.fillStyle = `rgba(14,17,30,${.72 * n})`; const y0 = SY(600, 520); g.fillRect(0, y0, Math.min(W, edge), SY(0, 520) - y0); }     // 天黑了，料亭这边也暗下来
  }
  if (edge < W + 60) { CAM.x -= IZ.X0; drawIzakaya(t); CAM.x += IZ.X0; }
  drawNear(t);
  snow3d(t, 170, [244, 247, 252].map((v, i) => Math.round(lerp(v, [214, 222, 240][i], n))), 22);
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  const dip = Math.max(1 - ramp(t, 0, .4), ramp(t, T - .4, T));             // 只有首尾压黑（试作从中午开始、在晚上结束，接不成循环）
  if (dip > 0) { g.fillStyle = `rgba(11,13,20,${dip})`; g.fillRect(0, 0, W, H); }
  if (window.NOTEXT) return;
  drawTourTitle(t);
  for (const i of [0, 1]) { drawCaption(win(t, ...TEXT_WINDOWS[i]), CAPTIONS[i]); headline(win(t, ...HEAD_WINDOWS[i]), HEADLINES[i]); }
}
boot(render);
