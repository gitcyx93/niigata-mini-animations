// ======== 第 5 版：艺伎体验巴士之旅，全片一个镜头 ========
// 七段排在同一条街上，镜头从头走到尾不切：苗场上车 → 古町 → 旧斋藤家别邸 → 今代司酒造 → 万代 → 居酒屋 → 夜里回到苗场
const T = 49.2;
const DK = [1.3, 6.0, 14.3, 23.6, 30.8, 36.65, 45.6];         // 每一站：人走到门口的时刻
const LK = [2.8, 11.9, 20.2, 28.4, 33.4, 42.2, 999];          // 每一站：镜头离开的时刻
const ORG = [-2900, 0, 1140, 2240, 3340, 4440, 6600];         // 每一站的门在街上的位置（厘米）
const TF = DK[1] - 2.6, TI = DK[5] - 19.0;                    // 古町、居酒屋两站自己的钟和全片的钟差多少
IZ.X0 = ORG[5]; SA.tD = DK[2]; KU.tD = DK[3]; BD.tOn = DK[4] - .2;
// 一天的光：清晨 → 中午 → 午后 → 黄昏 → 夜里。时间由天、太阳和月亮来说，镜头在站与站之间能看到天
const dawnAt = t => 1 - smoother(ramp(t, 1.5, 6)), nightAt = t => smoother(ramp(t, 29, 37.5)), duskAt = t => smoother(ramp(t, 18, 31.5)) * (1 - smoother(ramp(t, 33.5, 39)));
// 苗场：巴士停在酒店门口右边，车头朝右，门在靠酒店的那一侧（镜头在马路这边，看不到门）。
// 早上：客人从大门出来往右走，绕到车后面上车，车窗里一个个坐下，车开走。
// 夜里：车从左边开进来停在同一个位置，车窗里的人一个个起身，客人从车后面走出来往左走回大门。
const BUSP = 1160, NWZ = 640;                                  // 巴士停下时前门的位置；客人在酒店门前走的那一排
const mornAt = (t, i) => { const x = 250 - 110 * (DK[0] - t) - i * 66; return {x, z: NWZ, dist: x}; };
const nightWalk = (t, i) => { const d = 110 * (t - (DK[6] - 2.6)) - i * 66; return {x: 250 - d, z: NWZ, dist: d}; };
const busX = t => BUSP + (t > 2.35 ? .5 * 900 * (t - 2.35) * (t - 2.35) : 0), busXn = t => BUSP - (t < DK[6] - 3.2 ? .5 * 700 * (DK[6] - 3.2 - t) * (DK[6] - 3.2 - t) : 0);
const avg = (f, t) => (f(t, 0).x + f(t, 2).x) / 2;
const MID = [t => ORG[0] + 120 + 40 * t, t => -4, t => ORG[2] + 20, t => ORG[3] - 40,
  t => ORG[5] + avg((u, i) => walkerAt(u - TI, i), t), t => ORG[5] + avg((u, i) => walkerAt(u - TI, i), t), t => ORG[6] + 60];
// 每一站镜头最后停在哪（左右、高度、往前多少）和从跟人到停下用几秒
const POSE = [null, [284, 414, 246], [ORG[2] + 120, 150, 640], [ORG[3] + 2, 125, 262], [ORG[4] + 230, 150, 70], [ORG[5] + 6, 113, 262], [ORG[6] + 120, 170, 0]], ARC = [0, 3.2, 3.4, 2.3, 1.6, 2.3, 1.6];
// 镜头的目标点。目标匀速地挪，缓急交给镜头自己的重量；每一段都在上一段还没停的时候接上
function camTarget(t) {
  let x = MID[0](Math.min(t, LK[0])), y = 170, z = 0;
  for (let i = 1; i < 7; i++) {
    const L = LK[i - 1], D = DK[i]; if (t <= L) break;
    x = lerp(x, MID[i](Math.min(t, D + .3)), ramp(t, L + (i === 3 ? 1.5 : 0), D - .5)); y = lerp(y, i === 6 ? 170 : 142, ramp(t, L, D - .4)); z *= 1 - ramp(t, L, L + (i === 3 ? 1.9 : 1.8));
    const p = POSE[i], h = clamp(t - (D + ARC[i] + 1.2), 0, LK[i] - (D + ARC[i] + 1.2));
    x = lerp(x, p[0], ramp(t, D + .3, D + .3 + ARC[i])) + h * 2.2; y = lerp(y, p[1], ramp(t, D + .5, D + .5 + ARC[i])); z = lerp(z, p[2], ramp(t, D + .3, D + .3 + ARC[i])) + (p[2] ? h * 2.5 : 0);
  }
  return [x, y, z];
}
const TRK = makeTrack(T, camTarget, [2.3, 1.9, 1.9]);
function camAt(t) { t = ((t % T) + T) % T; const p = TRK(t), q = TRK(t + 1 / 60); return {x: +p[0].toFixed(1), y: +p[1].toFixed(1), z: +p[2].toFixed(1), speed: +(Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) * 60).toFixed(1), night: +nightAt(t).toFixed(2)}; }

// ---- 天、太阳和月亮、远处的山和城市 ----
const SKY = {top: [[92, 106, 134], [80, 74, 118], [15, 18, 32]], hor: [[158, 170, 190], [236, 168, 126], [40, 46, 70]]};
const tri = (c, n, d) => { const a = c[0].map((v, i) => v + (c[2][i] - v) * n); return a.map((v, i) => v + (c[1][i] - v) * d * .85); };
function drawSky(t) {
  const n = nightAt(t), d = duskAt(t), dw = dawnAt(t), top = tri(SKY.top, n, d).map((v, i) => lerp(v, [62, 76, 112][i], dw * .8)), hor = tri(SKY.hor, n, d).map((v, i) => lerp(v, [222, 178, 168][i], dw * .8));
  const q = g.createLinearGradient(0, 0, 0, H / 2 + 80); q.addColorStop(0, `rgb(${top.map(Math.round)})`); q.addColorStop(1, `rgb(${hor.map(Math.round)})`); g.fillStyle = q; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 5; i++) { const cx = ((rnd(i, 81) * 1700 + t * 9 - CAM.x * .03) % 1700 + 1700) % 1700 - 300, cy = 120 + rnd(i, 82) * 560; glowAt(hor.map(v => Math.min(255, v + 26)), .2, cx, cy, 420 + rnd(i, 83) * 260, 70 + rnd(i, 84) * 60, 1.3); }      // 几道很淡的云
  // 太阳：隔着雪云是一个发白的圆。早上低，中午最高，往右下落到城市后面，越低越橙
  const s = ramp(t, 1.5, 33.5), sx = 850 + 160 * s, sy = 800 - 480 * Math.sin(Math.PI * Math.min(1, s / .82)) + 260 * clamp((s - .82) / .18), low = clamp((sy - 520) / 330), sc = [255, Math.round(lerp(246, 172, low)), Math.round(lerp(228, 106, low))];
  if (s < 1) { g.globalCompositeOperation = 'lighter'; glowAt(sc, .45, sx, sy, 300, 300, 1.6); glowAt(sc, .55, sx, sy, 110, 110, 1.4); g.globalCompositeOperation = 'source-over'; g.fillStyle = `rgb(${sc})`; g.beginPath(); g.arc(sx, sy, 34, 0, TAU); g.fill(); }
  const m = smoother(ramp(t, 33.5, 43)), mx = 930 - 70 * m, my = 1010 - 560 * m;                                              // 月亮
  if (m > 0) { glowAt([190, 206, 255], .34 * m, mx, my, 240, 240, 1.6); g.fillStyle = '#eef1fb'; g.beginPath(); g.arc(mx, my, 27, 0, TAU); g.fill(); g.fillStyle = 'rgba(150,164,210,.35)'; for (const [dx, dy, r] of [[-8, -6, 6], [7, 4, 8], [-3, 11, 4]]) { g.beginPath(); g.arc(mx + dx, my + dy, r, 0, TAU); g.fill(); } }
  plane(3000, (a, b) => {
    // 山：只在苗场那两头，离城市越近越矮
    const mc = `rgb(${tri([[214, 224, 238], [220, 186, 184], [58, 68, 100]], n, d).map((v, i) => Math.round(lerp(v, [150, 164, 200][i], dw * .7)))})`, amp = x => clamp((-1200 - x) / 1800) + clamp((x - 5200) / 1800);
    if (amp(a) + amp(b) > 0) { g.fillStyle = mc; g.beginPath(); g.moveTo(a - 80, 0); for (let x = Math.floor(a / 80) * 80 - 80; x < b + 160; x += 80) g.lineTo(x, -amp(x) * (2100 + 900 * Math.sin(x * .00093 + 1) + 380 * Math.sin(x * .0031) + 120 * Math.sin(x * .0127))); g.lineTo(b + 160, 0); g.closePath(); g.fill(); }
    // 城市：很远，镜头怎么走它都几乎不动。天黑以后窗一点点亮
    const c = mixc(tri([[128, 142, 166], [150, 120, 138], [24, 28, 46]], n, d), hor, .25);
    for (let i = Math.floor(a / 900) - 1; i * 900 < b + 900; i++) { const x = i * 900 + rnd(i, 61) * 200; if (x < -1300 || x > 5300) continue; const w = 620 + rnd(i, 62) * 520, h = 900 + rnd(i, 63) * 1100 + (rnd(i, 64) > .86 ? 1200 : 0);
      B(x, 0, x + w, h, c); if (rnd(i, 65) > .5) B(x + w * .3, h, x + w * .5, h + 90, c);
      if (n > .2) { g.fillStyle = `rgba(255,214,150,${.7 * ramp(n, .2, .9)})`; for (let j = 0; j < 40; j++) { if (rnd(i * 31 + j, 66) > .5) continue; g.fillRect(x + 40 + Math.floor(rnd(j, i + 67) * ((w - 110) / 70)) * 70, -(h - 90 - Math.floor(rnd(j, i + 68) * ((h - 700) / 110)) * 110), 36, 50); } } }
  });
}
// 屋顶：朝街的一条瓦斜面，盖着厚雪
function roofSnow(t, list) { plane(520, () => { for (const [x0, x1, y] of list) roofK(x0, x1, -y, 84, {seed: x0, th: 26}); }); }
function drawGround(t) {
  if (CAM.y > 340 || CAM.z > 440) return;
  const n = nightAt(t), y0 = SY(0, 540), q = g.createLinearGradient(0, y0, 0, Math.max(y0 + 1, H));
  q.addColorStop(0, mixc([89, 97, 110], [38, 42, 54], n)); q.addColorStop(1, mixc([61, 68, 82], [23, 26, 36], n)); g.fillStyle = q; g.fillRect(0, y0, W, Math.max(0, H - y0));
  quad([[-19000, 0, 352], [19000, 0, 352], [19000, 0, 322], [-19000, 0, 322]], `rgba(128,92,66,${lerp(.34, .22, n)})`); quad([[-19000, 0, 339], [19000, 0, 339], [19000, 0, 335], [-19000, 0, 335]], mixc([44, 48, 56], [16, 18, 26], n));
  for (let x = Math.floor((CAM.x - 500) / 110) * 110; x < CAM.x + 500; x += 110) { gEll(x, 337, 3.4, 3.4, mixc([154, 163, 176], [90, 97, 112], n)); const k = fract(t * 1.6 + x * .013); gEll(x + 9 + k * 12, 337, 8 + k * 14, 5 + k * 8, `rgba(200,214,236,${.28 * (1 - k)})`); }
}
function drawNear(t) {
  if (CAM.z > 150 || CAM.y > 340) return; const n = nightAt(t);
  KN = n; plane(232, (a, b) => snowBand(a - 40, b + 40, -20, 30, 11, (y0, y1) => vg(y0, y1 + 40, kc('#dfe6f0', '#7f8cab'), kc('#a9b8d4', '#4f5c84')), 60, .3));
  plane(206, (a, b) => snowBand(a - 40, b + 40, -26, 30, 4, (y0, y1) => vg(y0, y1 + 60, kc('#f6f8fc', '#a3b0cc'), kc('#bccae2', '#5f6e98')), 80, .3));
}
// 房子之间的横街：往画面深处去，一排街灯越来越小，有人背对着我们往里走
function sideStreet(t, x0, x1, tPass, seed) {
  if (CAM.z > 400 || SX(x1, 520) < -200 || SX(x0, 520) > W + 200) return; const n = nightAt(t), cx = (x0 + x1) / 2;
  quad([[x0, 0, 520], [x1, 0, 520], [x1, 0, 2600], [x0, 0, 2600]], mixc([104, 112, 126], [44, 48, 62], n));
  quad([[x0, 0, 520], [x0 + 26, 0, 520], [x0 + 26, 0, 2600], [x0, 0, 2600]], mixc([226, 232, 240], [120, 132, 160], n)); quad([[x1 - 26, 0, 520], [x1, 0, 520], [x1, 0, 2600], [x1 - 26, 0, 2600]], mixc([226, 232, 240], [120, 132, 160], n));
  for (const z of [2100, 1500, 1050, 740]) { stand(x1 - 34, 0, z, () => { fR(-3, -300, 6, 300, '#262a31'); fP([[0, -296], [0, -318], [-10, -334, -34, -332]], '#262a31', 1, 4.5); fE(-36, -326, 9, 5.5, n > .3 ? '#ffe9b0' : '#aeb4be'); }); if (n > .3) { lit(x1 - 70, 322, z, 110, [255, 222, 160], .5); gGlow(x1 - 80, z, 110, 60, [255, 222, 160], .2); } }
  const d = 78 * (t - tPass + 3.2); if (d > 0) { footShadow(cx - 20, 600 + d, 26, .25); stand(cx - 20, 0, 600 + d, () => guestBack(t, {seed, step: d, moving: 1})); footShadow(cx + 44, 560 + d * .92, 26, .25); stand(cx + 44, 0, 560 + d * .92, () => { g.scale(.94, .94); guestBack(t, {seed: seed + 3, step: d * .92 + 30, moving: 1}); }); }
}
// ---- 街：七段各占一段。xl、xr 是这一段在街上的范围；nb 是这一段的画本来是按多暗的天画的 ----
const BLOCKS = [
  {o: ORG[0], xl: -9000, xr: -1700, nb: 1, draw: t => drawNaeba(t, false)},
  {o: ORG[1], xl: -1700, xr: 640, nb: 0, top: 690, shade: 600, roofs: [[-1700, -560, 600], [-566, 646, 600]], draw: t => drawFurumachi(t - TF)},
  {o: ORG[2], xl: 640, xr: 1700, nb: 0, draw: t => drawSaito(t)},
  {o: ORG[3], xl: 1700, xr: ORG[3] + 300, nb: .1, top: 740, shade: 520, draw: t => drawKura(t)},
  {o: ORG[4], xl: ORG[4] - 524, xr: ORG[4] + 444, nb: 1, shade: 560, roofs: [[-524, 444, 560]], draw: t => drawBandai(t)},
  {o: ORG[5], xl: ORG[5] - 420, xr: 4990, nb: 1, shade: 560, roofs: [[-420, 700, 560]], draw: t => drawIzakaya(t - TI)},
  {o: ORG[6], xl: 4990, xr: 12000, nb: 1, draw: t => drawNaeba(t, true)},
];
const at = (o, fn) => { CAM.x -= o; fn(); CAM.x += o; };
// 路边的钟：立在每一站门口左边，镜头跟着人慢下来的时候正好在画面里，看得清。几点钟是传单上的时刻
const CLOCKS = [[ORG[0] + 150, 9, 0, 0, 600], [-235, 11, 50, 0], [ORG[2] - 215, 13, 30, 0], [ORG[3] - 250, 14, 50, 0], [ORG[4] + 148, 16, 30, .6], [ORG[5] - 250, 18, 30, 1], [ORG[6] + 150, 23, 0, 1, 600]];
const flipAt = (X, Z, fn) => stand(X, 0, Z, fn, true);
function drawActors(t) {
  const inGarden = CAM.z > 440;
  if (!inGarden) for (const [X, hh, mm, nt, Z] of CLOCKS) if (Math.abs(X - CAM.x) < 800) clockPole(X, hh, mm, nt, Z);
  // 苗场，早上
  at(ORG[0], () => { if (t < 7) {
    stand(-196, 0, 664, () => bowFig(() => guestFig(t, {view: 'f', sit: 0, seed: 12, coat: '#2f3a55', acc: '#e8e4da'}), 88, .4 * smoother(ramp(t, .5, 1.1)) * (1 - smoother(ramp(t, 2.2, 2.8)))));     // 门口鞠躬送行的酒店员工
    for (let i = 2; i >= 0; i--) { const q = mornAt(t, i); if (q.x < 262) drawGuest(t, q, i); }
    stand(busX(t), 0, NB.busZ, () => busFig(t, {seats: Math.floor(clamp((t - DK[0] - .1) / .28, 0, 9))})); } });
  at(ORG[1], () => furuActors(t - TF)); if (t > LK[1] - .5 && !inGarden) at(ORG[2], () => saitoActors(t)); if (t > LK[2] - .5) at(ORG[3], () => kuraActors(t));
  // 万代：两位提着袋子的人迎面往左走过去
  if (t > LK[3] - .5 && t < LK[4] + 2) [[0, 5, 1], [1, 9, 0]].forEach(([i, seed, hat]) => { const x = ORG[4] + 700 - 104 * (t - DK[4] + 2.6) - i * 150, ph = (x * .9 + i * 40) / 70 * Math.PI; footShadow(x, 470 - i * 22, 26, .3); flipAt(x, 470 - i * 22, () => guestSide(t, {seed, ph, hat, bag: 1, coat: i ? '#5a4a58' : '#3d4a5c'})); });
  if (t > LK[3] - .5 && t < LK[4] + 2) { const k = smoother(ramp(t, DK[4] - 1.9, DK[4] + .1)), z = lerp(560, 452, k); footShadow(ORG[4] + 96, z, 26, .3); stand(ORG[4] + 96, 0, z, () => { g.translate(0, -Math.abs(Math.sin(k * 8)) * 1.6 * (k < 1)); guestFig(t, {view: 'f', sit: 0, seed: 10, coat: '#8a6a4a', acc: '#e8e4da', raise: .46 * smoother(ramp(t, DK[4] + .2, DK[4] + .8)), hold: phoneFig}); fR(20, -60, 22, 26, '#c8402c'); fP([[24, -60], [31, -72, 38, -60]], '#e9dfc6', 1, 1.4); }); }
  if (t > LK[3] - .4) at(ORG[5], () => izaActors(t - TI));
  // 苗场，夜里
  at(ORG[6], () => { if (t > LK[5] - 1) {
    stand(-196, 0, 664, () => bowFig(() => guestFig(t, {view: 'f', sit: 0, seed: 12, coat: '#2f3a55', acc: '#e8e4da'}), 88, .4 * smoother(ramp(t, DK[6] - 1.2, DK[6] - .6)) * (1 - smoother(ramp(t, T - 1.4, T - .8)))));
    for (let i = 2; i >= 0; i--) { const q = nightWalk(t, i); if (q.dist > 0 && q.x > -30) { footShadow(q.x, q.z, 26, .3); flipAt(q.x, q.z, () => { const w = GUESTS[i]; g.scale(w.s, w.s); guestSide(t, {seed: w.seed, ph: q.dist / 70 * Math.PI, hat: w.hat, bag: 1}); }); } }
    stand(busXn(t), 0, NB.busZ, () => busFig(t, {lit: 1, seats: 9 - Math.floor(clamp((t - (DK[6] - 3.0)) / .2, 0, 9))})); } });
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
const CAPTIONS = [
  ['早上从苗场王子酒店出发', '去新潟体验地道的日本文化'],
  ['中午在「割烹 螢」用传统的日式午餐', '之后看舞蹈、听三味线、玩座敷游戏，和艺伎面对面交流'],
  ['午后来到 1918 年新潟富商建造的宅邸', '看着日式庭园，享用抹茶与和果子'],
  ['下午跟着导览，了解新潟的酒是怎么酿的', '试饮几款清酒，还有清酒味的冰淇淋'],
  ['傍晚在新潟伊势丹一带按自己的节奏逛', '符合条件的店铺可以免税'],
  ['晚上吃新潟当季的海鲜、乡土菜和越光米', '配上本地酿的酒'],
  ['深夜直接送回苗场王子酒店', '全程一天，英语导游随行'],
];
const HEADLINES = [[['滑雪之外 发现', 0], ['新潟', 1]], [['古町艺伎', 1], ['的专场表演', 0]], [['旧斋藤家别邸', 1]], [['今代司酒造', 1]], [['万代城', 1], ['自由活动', 0]], [['当地的', 0], ['居酒屋', 1]], null];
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
// 价格：左对齐的两行，左边一条竖线，不用大字。全片只出现一次
function priceTag(s) {
  rise(s, () => { g.fillStyle = TYPE.accent; g.fillRect(80, 1386, 3, 124);
    const w1 = text('每位 ', 104, 1440, 50, TYPE.text, 300, 'left', 4), w2 = text('28,000', 104 + w1 + 6, 1440, 56, TYPE.gold, 400, 'left', 1);
    text(' 日元', 104 + w1 + w2 + 12, 1440, 50, TYPE.text, 300, 'left', 4); text('含税', 104, 1500, 34, 'rgba(232,239,249,.78)', 400, 'left', 4); });
}
const win = (u, a, b) => u < a || u > b ? 0 : {p: easeOut((u - a) / .55), out: clamp((b - u) / .4), age: u - a};
const TEXT_WINDOWS = DK.map((D, i) => i === 0 ? [.2, 3.9] : i === 1 ? [4.2, D + 3.3] : i === 2 ? [LK[1] + .5, D + 3.6] : i === 3 ? [LK[2] + 1.6, D + 3.2] : i === 4 ? [LK[3] + .5, LK[4] + .2] : i === 6 ? [D - .6, T - .5] : [D - 2.2, D + 3.3]);
const HEAD_WINDOWS = DK.map((D, i) => i === 0 ? [.6, 3.6] : i === 1 ? [D + 5.0, LK[1] + .2] : i === 2 ? [D + 3.9, LK[2] + .3] : i === 4 ? [D - .4, LK[4] + .2] : i === 6 ? [D, T - .5] : [D + 2.7, LK[i] + .3]);

function render(t) {
  t = ((t % T) + T) % T;
  const c = TRK(t); CAM.x = c[0]; CAM.y = c[1]; CAM.z = c[2];
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  const n = nightAt(t);
  drawSky(t); drawGround(t);
  if (CAM.z < 400) { const wc = mixc([58, 60, 70], [22, 24, 34], n); sideWall(640, 600, wc); sideWall(ORG[3] + 300, 520, mixc([150, 152, 154], [40, 42, 52], n)); sideWall(ORG[4] - 520, 560, mixc([70, 34, 38], [36, 20, 26], n)); sideWall(ORG[4] + 440, 560, mixc([70, 34, 38], [36, 20, 26], n)); sideWall(ORG[5] - 420, 560, wc); }
  sideStreet(t, ORG[3] + 300, ORG[4] - 524, LK[3] + 1.2, 1); sideStreet(t, ORG[4] + 444, ORG[5] - 420, LK[4] + 1.6, 6);
  for (const b of BLOCKS) {
    const deep = CAM.z > 440; if (deep && b.o !== ORG[2]) continue;
    const x0 = deep ? 0 : SX(b.xl, 520), x1 = deep ? W : SX(b.xr, 520); if (x1 < -500 || x0 > W + 500) continue;
    g.save(); g.beginPath(); g.rect(x0, 0, x1 - x0, H); g.clip();
    KN = Math.max(b.nb, n); at(b.o, () => { if (b.roofs) roofSnow(t, b.roofs); b.draw(t); });
    g.setTransform(1, 0, 0, 1, 0, 0);
    if (b.shade && !deep) { const yt = SY(b.shade, 520), yb = SY(0, 520), q = g.createLinearGradient(0, yt, 0, yb); q.addColorStop(0, 'rgba(8,10,18,.3)'); q.addColorStop(.45, 'rgba(8,10,18,0)'); q.addColorStop(.9, 'rgba(8,10,18,0)'); q.addColorStop(1, 'rgba(8,10,18,.28)'); g.fillStyle = q; g.fillRect(x0, yt, x1 - x0, yb - yt); }
    g.setTransform(1, 0, 0, 1, 0, 0);
    if (b.top && n > b.nb) { g.fillStyle = `rgba(14,17,30,${.72 * (n - b.nb)})`; const y0 = SY(b.top, 520); g.fillRect(x0, y0, x1 - x0, SY(0, 520) - y0); }      // 天黑了，白天画的那几段也暗下来
    g.restore();
  }
  KN = n;
  if (CAM.z < 400 && CAM.y < 330) {                       // 湿的路面：把路面以上的一截画面倒过来映在地上，拉长、压淡
    const yg = Math.round(SY(0, 520)); if (yg > 300 && yg < H - 40) { const hh = Math.min(420, yg), dh = Math.min(H - yg, hh * 1.7);
      g.save(); g.globalAlpha = lerp(.16, .3, n); g.beginPath(); g.rect(0, yg + 6, W, dh); g.clip(); g.translate(0, yg + 6); g.scale(1, -dh / hh); g.drawImage(cv, 0, yg - hh, W, hh, 0, -hh, W, hh); g.restore();
      const q = g.createLinearGradient(0, yg, 0, yg + dh); q.addColorStop(0, 'rgba(0,0,0,0)'); q.addColorStop(1, mixc([61, 68, 82], [23, 26, 36], n).replace('rgb', 'rgba').replace(')', ',.9)')); g.fillStyle = q; g.fillRect(0, yg, W, dh); } }
  // 电线杆和电线把整条街连起来
  if (CAM.z < 300 && CAM.y < 330) plane(540, (a, b) => { for (let x = Math.floor(a / 760) * 760 - 760 + 170; x < b + 760; x += 760) { const no = v => v < -1500 || v > 5000 || (v > -260 && v < 760) || (v > 900 && v < 1760); if (no(x)) continue; poleK(x, 470); if (!no(x + 760)) wiresK(x, x + 760, -470, 34); } });
  drawActors(t); drawNear(t);
  snow3d(t, 170, [244, 247, 252].map((v, i) => Math.round(lerp(v, [214, 222, 240][i], n))), 22, CAM.z > 300 && Math.abs(CAM.x - ORG[2]) < 300 ? 5000 : 505);
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  { const q = g.createRadialGradient(W / 2, H * .5, H * .36, W / 2, H * .5, H * .72); q.addColorStop(0, 'rgba(6,8,16,0)'); q.addColorStop(1, 'rgba(6,8,16,.3)'); g.fillStyle = q; g.fillRect(0, 0, W, H); }      // 四角略暗
  const dip = Math.max(1 - ramp(t, 0, .4), ramp(t, T - .4, T));             // 首尾压黑：片子从清晨开始、在深夜结束
  if (dip > 0) { g.fillStyle = `rgba(11,13,20,${dip})`; g.fillRect(0, 0, W, H); }
  if (window.NOTEXT) return;
  drawTourTitle(t);
  for (let i = 0; i < 7; i++) { drawCaption(win(t, ...TEXT_WINDOWS[i]), CAPTIONS[i]); const s = win(t, ...HEAD_WINDOWS[i]); if (HEADLINES[i]) headline(s, HEADLINES[i]); else priceTag(s); }
}
boot(render);
