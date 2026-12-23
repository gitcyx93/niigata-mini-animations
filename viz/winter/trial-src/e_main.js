// ======== 试作 E 的文字和每一帧 ========
// 字是公司传单原话的简体中文译文（和第 3 版同一份）。这一版字后面不垫暗带、不加字影：字落在画面里本来就暗的地方。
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
const CAPTIONS = {
  furumachi: ['中午在「割烹 螢」用传统的日式午餐', '之后看舞蹈、听三味线、玩座敷游戏，和艺伎面对面交流'],
  izakaya: ['晚上吃新潟当季的海鲜、乡土菜和越光米', '配上本地酿的酒'],
};
const HEADLINES = {furumachi: [['古町艺伎', 1], ['的专场表演', 0]], izakaya: [['当地的', 0], ['居酒屋', 1]]};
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
// 一段字的出入：p 浮起、out 淡出
const win = (u, a, b) => u < a || u > b ? 0 : {p: easeOut((u - a) / .55), out: clamp((b - u) / .4), age: u - a};

// 两场连着放，中间和首尾压黑 0.4 秒（只是试作的分隔，不是成片的转场）
const T = FA.len + IZ.len;
const TEXT_WINDOWS = [[.4, 6.3], [FA.len + .5, FA.len + 6.6]], HEAD_WINDOWS = [[13.5, FA.len - .5], [FA.len + 10.6, T - .5]];
function sceneOf(t) { t = ((t % T) + T) % T; return t < FA.len ? ['furumachi', t, FA.len] : ['izakaya', t - FA.len, IZ.len]; }
function camAt(t) { const [name, u] = sceneOf(t), tr = name === 'furumachi' ? furuTrack : izaTrack, p = tr(u), q = tr(u + 1 / 60); return {scene: name, u: +u.toFixed(3), x: +p[0].toFixed(1), y: +p[1].toFixed(1), z: +p[2].toFixed(1), speed: +(Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) * 60).toFixed(1)}; }
function render(t) {
  const [name, u, len] = sceneOf(t);
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  if (name === 'furumachi') sceneFurumachi(t, u); else sceneIzakaya(t, u);
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  const dip = Math.max(1 - ramp(u, 0, .4), ramp(u, len - .4, len));
  if (dip > 0) { g.fillStyle = `rgba(11,13,20,${dip})`; g.fillRect(0, 0, W, H); }
  if (window.NOTEXT) return;
  drawTourTitle(t);
  const i = name === 'furumachi' ? 0 : 1, off = i ? FA.len : 0;
  drawCaption(win(u + off, ...TEXT_WINDOWS[i]), CAPTIONS[name]);
  headline(win(u + off, ...HEAD_WINDOWS[i]), HEADLINES[name]);
}
boot(render);
