function snowCaps(src, maxTh) {
  const w = src.width, h = src.height, a = src.getContext('2d').getImageData(0, 0, w, h).data;
  const on = (x, y) => a[(y * w + x) * 4 + 3] > 127;
  const edge = new Uint8Array(w * h), th = new Float32Array(w * h);
  for (let y = 1; y < h; y++) for (let x = 0; x < w; x++) if (on(x, y) && !on(x, y - 1)) edge[y * w + x] = 1;
  const near = (x, y) => edge[y * w + x] ? y : edge[(y - 1) * w + x] ? y - 1 : edge[(y + 1) * w + x] ? y + 1 : -1;
  // 1) 每个上沿点有多「平」：左右 ±10 像素里有多少点也在同一高度附近
  for (let y = 2; y < h - 1; y++) for (let x = 10; x < w - 10; x++) {
    if (!edge[y * w + x]) continue;
    let n = 0; for (let dx = -10; dx <= 10; dx++) if (near(x + dx, y) >= 0) n++;
    th[y * w + x] = maxTh * clamp((n - 9) / 10);
  }
  // 2) 沿着上沿左右平滑，雪檐两头圆圆地收掉，中间略有起伏
  const out = document.createElement('canvas'); out.width = w; out.height = h;
  const o = out.getContext('2d'), img = o.createImageData(w, h), d = img.data;
  for (let y = 2; y < h - 1; y++) for (let x = 10; x < w - 10; x++) {
    if (!edge[y * w + x]) continue;
    let sum = 0, cnt = 0;
    for (let dx = -5; dx <= 5; dx++) { const yy = near(x + dx, y); sum += yy >= 0 ? th[yy * w + x + dx] : 0; cnt++; }
    const t0 = sum / cnt * (.85 + .15 * Math.sin(x * .21) * Math.sin(x * .07));
    if (t0 < .5) continue;
    for (let k = -1; k < Math.ceil(t0); k++) {                  // 往上堆 t0 个像素（多盖住字的上沿一个像素）
      const yy = y - 1 - k; if (yy < 0) break;
      const j = (yy * w + x) * 4, f = clamp(t0 - k), shade = clamp((k + 1) / Math.max(1, t0));
      d[j] = Math.round(196 + 54 * shade); d[j + 1] = Math.round(210 + 42 * shade); d[j + 2] = Math.round(234 + 21 * shade);
      d[j + 3] = Math.max(d[j + 3], Math.round(255 * f));
    }
  }
  o.putImageData(img, 0, 0);
  return out;
}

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
const HEADLINES = [
  [[['滑雪之外 发现', 0], ['新潟', 1]]],
  [[['古町艺伎', 1], ['的专场表演', 0]]],
  [[['旧斋藤家别邸', 1]]],
  [[['今代司酒造', 1]]],
  [[['万代城', 1], ['自由活动', 0]]],
  [[['当地的', 0], ['居酒屋', 1]]],
  null,                                  // 最后一段没有地名，出的是价格，见 priceTag
];

