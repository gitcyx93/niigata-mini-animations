// ======== 文字：公司传单（Geisha Experience Bus Tour）上的原话，agent 译成简体中文，等主人改 ========
const HEADER = {title: '艺伎体验', place: '品味新潟：清酒、历史风情与当地美食', story: [], storyShadow: 'rgba(4,8,22,.9)', sheen: [60, 520, W - 120, 560], reflect: false};
// 片名是团的正式名字，八个字。系列的标题画布只放得下四个字，所以分两半各画一次，缩小后接成一行
const TITLE2 = ['艺伎体验', '巴士之旅'], TSC = .62, tStash = [{}, {}], tCaps = [null, null];
function drawTourTitle(t) {
  g.save(); g.beginPath(); g.rect(0, 0, W, 275); g.clip(); drawHeader(t, {light: 0, lc: [255, 236, 210], x: W / 2}, HEADER); g.restore();   // 只留顶上那行小字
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
// 字幕（左上，带竖线）：传单上每一站的说明。两行一起出。时间不写钟点，只在句子开头说是一天里的什么时候；
// 几点钟让画面自己说：太阳和月亮在天上走，天色、灯跟着变
const CAPTIONS = [
  ['早上从苗场王子酒店出发', '去新潟体验地道的日本文化'],
  ['中午在「割烹 螢」用传统的日式午餐', '之后看舞蹈、听三味线、玩座敷游戏，和艺伎面对面交流'],
  ['午后来到 1918 年新潟富商建造的宅邸', '看着日式庭园，享用抹茶与和果子'],
  ['下午跟着导览，了解新潟的酒是怎么酿的', '试饮几款清酒，还有清酒味的冰淇淋'],
  ['傍晚在新潟伊势丹一带按自己的节奏逛', '符合条件的店铺可以免税'],
  ['晚上吃新潟当季的海鲜、乡土菜和越光米', '配上本地酿的酒'],
  ['深夜直接送回苗场王子酒店', '全程一天，英语导游随行'],
];
function drawCaption(s, lines) {
  if (!s) return;
  let size = 38; while (size > 30 && Math.max(...lines.map(q => measure(q, size, 500, 1.5))) > 900) size--;
  g.save(); g.globalAlpha = s.out * clamp(s.age / .4);
  g.fillStyle = TYPE.accent; g.fillRect(80, 447, 3, 44 + (lines.length - 1) * 54);
  g.shadowColor = 'rgba(4,8,22,.9)'; g.shadowBlur = 9; g.shadowOffsetY = 1;
  lines.forEach((q, i) => { const y = 480 + i * 54 + 8 * (1 - s.p); text(q, 102, y, size, NARRATION, 500, 'left', 1.5); text(q, 102, y, size, NARRATION, 500, 'left', 1.5); });
  g.restore();
}
// 太阳和月亮：冬天的太阳本来就低，隔着雪云是一个发白的圆
const SUNK = [[-1.4, 120, 1000], [0.8, 300, 800], [2.7, 520, 600], [3.6, 860, 420], [5.4, 950, 300], [10.2, 1000, 335], [15.0, 990, 545], [18.4, 1050, 980]];
const MOONK = [[19.6, 40, 1100], [22.0, 250, 800], [24.6, 520, 640], [28.2, 840, 640], [30.4, 1000, 760]];
function along(K, t) { let i = 0; while (i < K.length - 2 && t > rt(K[i + 1][0])) i++; const A = K[i], B = K[i + 1], k = clamp((t - rt(A[0])) / (rt(B[0]) - rt(A[0]))); return [lerp(A[1], B[1], k), lerp(A[2], B[2], k)]; }
function drawSunMoon(t, over) {
  const ts = t > rt(28.6) ? t - T : t;
  if (over) {                                       // 顶上压暗以后，太阳在空旷的天上时再提亮一次，不然看着像月亮
    const k = clamp((ts - rt(3.1)) / 1) * clamp((rt(16.4) - ts) / 1.4); if (k <= 0) return;
    const [x, y] = along(SUNK, ts), low = clamp((y - 420) / 300), c = [255, Math.round(lerp(244, 170, low)), Math.round(lerp(214, 96, low))];
    g.globalCompositeOperation = 'lighter'; glowAt(c, .55 * k, x, y, 260, 260, 1.5); glowAt(c, .9 * k, x, y, 60, 60, 1.2); g.globalCompositeOperation = 'source-over'; return;
  }
  if (ts < rt(18.6)) {
    const [x, y] = along(SUNK, ts), low = clamp((y - 420) / 300), a = clamp((ts - rt(-1.4)) / 2) * clamp((rt(18.6) - ts) / 1.6);
    const c = [255, Math.round(lerp(246, 176, low)), Math.round(lerp(226, 110, low))];
    glowAt(c, .5 * a, x, y, 330, 330, 1.6); glowAt(c, .7 * a, x, y, 110, 110, 1.4);
    g.globalAlpha = .96 * a; g.fillStyle = css(c); g.beginPath(); g.arc(x, y, 34, 0, TAU); g.fill(); g.globalAlpha = 1;
  }
  if (t > rt(19.6)) {
    const [x, y] = along(MOONK, t), a = clamp((t - rt(19.6)) / 2) * clamp((T - .5 - t) / 2);
    glowAt([190, 206, 255], .34 * a, x, y, 240, 240, 1.6);
    g.globalAlpha = a; g.fillStyle = '#eef1fb'; g.beginPath(); g.arc(x, y, 27, 0, TAU); g.fill();
    g.fillStyle = 'rgba(150,164,210,.35)'; for (const [dx, dy, r] of [[-8, -6, 6], [7, 4, 8], [-3, 11, 4]]) { g.beginPath(); g.arc(x + dx, y + dy, r, 0, TAU); g.fill(); }
    g.globalAlpha = 1;
  }
}
const LINE1 = 1440, LINE2 = 1500;      // 中下方大字的基线（全系列统一，按长冈）
function rich(segs, y, size, weight, sp, P) {
  const ws = segs.map(([s]) => measure(s, size, weight, sp) + sp);
  let x = (W - ws.reduce((p, q) => p + q, 0) + sp) / 2;
  segs.forEach(([s, key], i) => { text(s, x, y, size, key ? P.key : P.head, weight, 'left', sp); x += ws[i]; });
}
const HL = {size: 72, weight: 400, sp: 8}, SUBT = {size: 33, weight: 400, sp: 1.5};
const TP = {head: TYPE.text, key: TYPE.gold, sub: 'rgba(236,241,250,.9)'};
// 价格是“数字”这个角色，不是地名：全片只出现一次，西文数字字体，比地名大一档，自己的位置
const PRICE = {size: 132, weight: 500, sp: 2, unit: 44, label: 36, y: 1452};
function priceTag(s) {
  rise(s, () => {
    g.shadowColor = 'rgba(4,8,22,.8)'; g.shadowBlur = 16; g.shadowOffsetY = 0;
    const wn = measure('28,000', PRICE.size, PRICE.weight, PRICE.sp), wu = measure('日元', PRICE.unit, 400, 4), x = (W - wn - 18 - wu) / 2;
    text('每位 · 含税', W / 2, PRICE.y - PRICE.size - 6, PRICE.label, TP.sub, 400, 'center', 6);
    text('28,000', x, PRICE.y, PRICE.size, TP.key, PRICE.weight, 'left', PRICE.sp);
    text('日元', x + wn + 18, PRICE.y, PRICE.unit, TP.head, 400, 'left', 4);
    g.shadowColor = 'transparent'; g.shadowBlur = 0;
  });
}
function headline(s, segs, sub) {
  if (!segs) return priceTag(s);
  rise(s, () => {
    g.shadowColor = 'rgba(4,8,22,.8)'; g.shadowBlur = 14; g.shadowOffsetY = 0;
    rich(segs, LINE1, HL.size, HL.weight, HL.sp, TP);
    if (sub) { text(sub, W / 2, LINE2 + 10, SUBT.size, TP.sub, SUBT.weight, 'center', SUBT.sp); text(sub, W / 2, LINE2 + 10, SUBT.size, TP.sub, SUBT.weight, 'center', SUBT.sp); }
    g.shadowColor = 'transparent'; g.shadowBlur = 0;
  });
}
const TEXT_WINDOWS = [[T - .3, DWELL[0][1] + .5], ...[1, 2, 3, 4, 5].map(k => [DWELL[k][0] - .4, DWELL[k][1] + .5]), [T - H0 - .3, T - .6]];
const HEADLINES = [
  [[['滑雪之外 发现', 0], ['新潟', 1]]],
  [[['古町艺伎', 1], ['的专场表演', 0]]],
  [[['旧斋藤家别邸', 1]]],
  [[['今代司酒造', 1]]],
  [[['万代城', 1], ['自由活动', 0]]],
  [[['当地的', 0], ['居酒屋', 1]]],
  null,                                  // 最后一段没有地名，出的是价格，见 priceTag
];

// ======== 每一帧 ========
const SKYC = document.createElement('canvas'); SKYC.width = 1; SKYC.height = 256; const sctx = SKYC.getContext('2d');
// 推近：在这几站，镜头往一处凑过去看，再退回来。[这一处在街上的横向位置, 离地多高, 放大到几倍, 凑近后它在屏幕上的高度, 开始推, 推到位, 开始退, 退完]
// 长镜头：到站的时候就已经在往里走，不是停下来再推。第二段数组是继续推到屋里的那一段
const FOC = {1: [-40, 70, 1.9, 1250, -3.6, -1.0, 2.0, 3.4, [-74, 300, 4.3, 1080, -.8, 1.2]], 5: [-8, 80, 1.7, 1160, -2.9, -.7, 1.5, 2.6, [-6, 84, 5.2, 1100, -.6, .7]]};
let CAMT = {z: 1, cx: 540, cy: G, fx: 540, fy: G};
function render(t) {
  t = ((t % T) + T) % T;
  const cam = camX(t), day = dayAt(t), lf = day.lf; AMB = day.amb;
  g = cv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  // 天
  const img = sctx.createImageData(1, 256);
  for (let j = 0; j < 256; j++) { const k = Math.pow(j / 255, 1.5); for (let n = 0; n < 3; n++) img.data[j * 4 + n] = day.top[n] + (day.hor[n] - day.top[n]) * k; img.data[j * 4 + 3] = 255; }
  sctx.putImageData(img, 0, 0); g.imageSmoothingEnabled = true; g.drawImage(SKYC, 0, 0, 1, 256, 0, 0, W, G - 40); g.fillStyle = css(day.hor); g.fillRect(0, G - 42, W, H - G + 42);   // 一直铺到底：推近时地平线往下走，楼缝里不能露出上一帧
  const uOf = k => { let u = t - mid(k); if (u > T / 2) u -= T; if (u < -T / 2) u += T; return u; };
  const zoom = () => { g.save(); g.translate(540, G); g.scale(S, S); g.translate(-540, -G); };
  drawSunMoon(t);
  NOW = t; PCOUNT = 0; CAMT = {z: 1, cx: 0, cy: 0, fx: 0, fy: 0};
  for (const k in FOC) { let [ox, oy, Z, ty, a, b2, c, d, st2] = FOC[k]; const u = uOf(+k), kk = smoother(ramp(u, a, b2)) * (1 - smoother(ramp(u, c, d))); if (st2) { const q = smoother(ramp(u, st2[4], st2[5])) * (1 - smoother(ramp(u, c, d))); ox = lerp(ox, st2[0], q); oy = lerp(oy, st2[1], q); Z = 1 / lerp(1 / Z, 1 / st2[2], q); ty = lerp(ty, st2[3], q); } if (kk > 0) { const cx = 540 + (wrapX(k * D - cam) + ox) * S, cy = G - oy * S; CAMT = {z: W / lerp(W, W / Z, kk), cx: lerp(0, Math.min(W - W / Z, Math.max(0, cx - 540 / Z)), kk), cy: lerp(0, cy - ty / Z, kk), fx: 0, fy: 0}; } }
  let KK5 = 0; { const u = uOf(5), f = FOC[5]; KK5 = smoother(ramp(u, f[4], f[5])) * (1 - smoother(ramp(u, f[6], f[7]))); }
  // 每一层按远近各自放大、各自平移：推近是往前走，不是把一张画放大
  const plane = p => { const z = CAMT.z, zp = 1 + (z - 1) * p, cx = CAMT.cx + W / (2 * z), cy = CAMT.cy + H / (2 * z), px = 540 + (cx - 540) * p, py = H / 2 + (cy - H / 2) * p;
    g.save(); g.translate(W / 2, H / 2); g.scale(zp, zp); g.translate(-px, -py); const L = px - W / (2 * zp); VX0 = 540 + (L - 540) / S - 3; VX1 = 540 + (L + W / zp - 540) / S + 3; };
  plane(.1);
  zoom();
  // 远山、中景
  const cw = ((cam % LOOP) + LOOP) % LOOP, sink = 330 * smoother((Math.min(cw, LOOP - cw) - 500) / 1400);
  const fx = ((540 - cam * .1) % 900 + 900) % 900 - 900;
  for (let x = fx; x < W; x += 900) putB(FAR, null, x, G - 60 - 640 + sink, 900, 640, day, .5, 0);
  g.restore(); g.restore(); plane(.3); zoom();
  const mx = ((540 - cam * .3) % 2700 + 2700) % 2700 - 2700;
  for (let x = mx; x < W; x += 2700) put(MID, x, G - 20 - 640, 2700, 640, day, .3, .9);
  g.restore(); g.restore(); plane(.6); zoom();
  // 每一站的后一层
  const vis = [];
  for (let k = 0; k < 6; k++) { const dx = wrapX(k * D - cam); if (Math.abs(dx) < 1500) vis.push([k, dx]); }
  for (const [k, dx] of vis) { const bx = 540 + dx * .6; put(LAYERS[k].back, bx - BW / 2, G - 10 - BH, BW, BH, day, .16, k === 5 ? 1 - .75 * KK5 : 1); if (DYN[k].back) DYN[k].back(bx, t, uOf(k), lf); }
  g.restore(); g.restore(); plane(1); zoom();
  // 主层：东西本身乘天光，叠上灯，再画人
  for (const [k, dx] of vis) {
    const x = 540 + dx, L = LAYERS[k].main;
    put(L, x - MW / 2, G - MH, MW, MH, day, 0, 1);
    if (DYN[k].b) DYN[k].b(x, t, uOf(k));                       // 人画在灯的前面：背后是亮着的格子窗，人是逆光的
    if (DYN[k].after) DYN[k].after(x, t, uOf(k), lf);
  }
  g.restore();
  road(t, cam, day);
  // 带过的时候按速度拖一点影（相当于快门开着的那一段），不然快速横移会一格一格地跳
  const vel = wrapX(camX(t + .01) - camX(t - .01)) / .02 * S;
  if (vel > 260 && CAMT.z === 1) { const len = vel / 60; for (let j = 1; j <= 3; j++) { g.globalAlpha = 1 / (j + 1); g.drawImage(cv, 0, 0, W, 1790, len * (j / 3 - .5) * (j % 2 ? 1 : -1) * 1.2, 0, W, 1790); } g.globalAlpha = 1; }
  zoom(); drawBus(t, cam, lf); g.restore();
  foreground(t, cam, day);
  g.restore();
  snowfall(t, cam, day.snow, lf);
  // 四角压暗
  g.drawImage(verticalSprite('bottomv', [[0, [4, 6, 16, 0]], [1, [4, 6, 16, 120]]]), 0, H - 260, W, 260);
  if (window.NOTEXT) return;
  // 文字层
  g.drawImage(verticalSprite('topscrim204', [[0, [1, 3, 12, 204]], [1, [1, 3, 12, 0]]]), 0, 0, W, 600);
  drawSunMoon(t, true);
  drawTourTitle(t);
  TEXT_WINDOWS.forEach(([a, b], i) => { const sc = scene(t, a, b); drawCaption(sc, CAPTIONS[i]); headline(sc, ...(HEADLINES[i] || [])); });
}
const renderV3 = render;
function renderD(tau) { tau = ((tau % 16.2) + 16.2) % 16.2; const two = tau >= 8.6, a = two ? 8.6 : 0, b = two ? 16.2 : 8.6; renderV3(two ? 30.4 + tau - 8.6 : 4.0 + tau); const d = Math.max(1 - ramp(tau, a, a + .35), ramp(tau, b - .35, b)); if (d > 0) { g.fillStyle = `rgba(11,13,20,${d})`; g.fillRect(0, 0, W, H); } }
boot(renderD);
