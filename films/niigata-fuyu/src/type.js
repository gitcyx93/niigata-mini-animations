// ======== 字：全片所有说明文字和片名，内容、样子、出收都在这里。只有「字幕」改 ========
const HEADER = ['NIIGATA', '新潟县'];
const TAGS = [[.5, 6.6, '「瓢湖」', '阿贺野市'], [16.3, 23.2, '「瓢湖」', '下午 3 点'], [25.8, 30.7, '「月冈温泉」', '新发田市']];
// 以下文字是 agent 起草的，等主人改
const STORY = [
  [.6, 6.8, '天一亮，白鸟就成群起飞'],
  [9.1, 13.8, '白天，它们在附近田里捡落下的稻谷'],
  [16.1, 23.3, '1954 年，日本第一次喂熟野生白鸟，就在这里'],
  [25.6, 30.8, '月冈温泉的泉水，是翡翠绿的'],
  [33.1, 37.5, '天黑前，白鸟回到湖上过夜'],
];
const NARR_Y = 318, HEAD_Y = 462;
const HEADS = [       // parts：0 普通字，1 金色重点，2 金色的数、从 0 数上来
  {from: .9, to: 6.7, parts: [['约 ', 0], ['5,000', 2], [' 只白鸟', 0]], sub: ['11 月下旬最多，早上 7 点左右来'], count: [0, 5000, .9, 2.6]},
  {from: 9.4, to: 13.7, parts: [['这时去湖边 ', 0], ['可能看不到', 1]], sub: ['想看就清晨或傍晚去']},
  {from: 16.6, to: 23.2, parts: [['白鸟大叔', 1], ['一喊就来', 0]], sub: ['喂食 9 点、11 点、15 点，自己喂一份 100 日元']},
  {from: 26, to: 30.7, parts: [['泡完脚，喝 ', 0], ['三杯清酒', 1]], sub: ['试饮 500 日元 3 杯，新发田站有接驳巴士']},
  {from: 33.4, to: 37.4, parts: null, sub: ['水原站打车约 5 分钟，走路约 30 分钟', '开车来可以免费停车']},
];

// ---- 片名 ----
const TITLE = {text: '冬日新潟', x: 76, base: TROW, size: 146, gap: 12, pad: 64, font: '"LXGW WenKai Regular"'};
const ttl = document.createElement('canvas'); ttl.width = W; ttl.height = 340; ttl.y0 = 1240;
let TCH = null;
function titleChars() {
  if (TCH) return TCH;
  const font = `400 ${TITLE.size}px ${TITLE.font},${FONTS.cjk}`, PAD = TITLE.pad, by = PAD + TITLE.size;
  const mk = w => { const c = document.createElement('canvas'); c.width = w + PAD * 2; c.height = TITLE.size + 40 + PAD * 2; const b = c.getContext('2d'); b.font = font; return [c, b]; };
  const mctx = mk(10)[1];
  let x = TITLE.x;
  return TCH = [...TITLE.text].map((ch, i) => {
    const w = Math.ceil(mctx.measureText(ch).width);
    const [mask, mb] = mk(w); mb.fillStyle = '#fff'; mb.fillText(ch, PAD, by);
    const [gc, b] = mk(w);                                           // 字面：上白，往下一点点冷
    b.drawImage(mask, 0, 0); b.globalCompositeOperation = 'source-in';
    const gr = b.createLinearGradient(0, by - TITLE.size, 0, by + 12); [[0, '#ffffff'], [.6, '#f6f8fd'], [1, '#dde5f4']].forEach(([k, c]) => gr.addColorStop(k, c));
    b.fillStyle = gr; b.fillRect(0, 0, gc.width, gc.height);
    const [ec, e] = mk(w);                                           // 侧边：左下一道，颜色取雪的暗面
    for (let d = 1; d <= 5; d++) e.drawImage(mask, -1.2 * d, 1.6 * d); e.globalCompositeOperation = 'source-in'; e.fillStyle = '#7d8fb8';   // v10：侧边加厚，字是一块有厚度的雪，靠这道边从亮的水面上分出来 e.fillRect(0, 0, ec.width, ec.height);
    e.globalCompositeOperation = 'source-over'; e.drawImage(gc, 0, 0);
    const [oc, o] = mk(w);                                           // 贴着字的一圈很淡的暗影，只为了在亮的水面上也读得出来
    o.drawImage(ec, 0, 0);                                         // v10：不再有贴着字的暗影
    const c = {ch, i, x, w, cx: x + w / 2, off: oc, tilt: (rnd(i, 760) - .5) * .04, lift: (rnd(i, 761) - .5) * 7}; x += w + TITLE.gap; return c;
  });
}
function prepTitle(t) {                             // 先把四个字画到一张图上：各场的水面要拿它去做倒影
  const b = ttl.getContext('2d');
  b.setTransform(1, 0, 0, 1, 0, 0); b.globalAlpha = 1; b.clearRect(0, 0, W, ttl.height);
  titleChars().forEach(c => {
    b.setTransform(1, 0, 0, 1, c.cx, TITLE.base - ttl.y0 + 5 + c.lift - swell(c.cx, TROW, t)); b.rotate(c.tilt);
    b.drawImage(c.off, -c.w / 2 - TITLE.pad, -(TITLE.pad + TITLE.size));
  });
  b.setTransform(1, 0, 0, 1, 0, 0);
}
function drawTitle() {
  g.drawImage(ttl, 0, ttl.y0);
}

// ---- 画字：main.js 每帧在画面和雪之后调用 drawText(t)，开头调用 prepTitle(t) ----
const fadeWin = (t, from, to, d = .4) => t < from || t > to ? 0 : Math.min(clamp((t - from) / d), clamp((to - t) / d));
function drawText(t) {
  { const ew = text(HEADER[0], 80, 236, 32, TYPE.accent, 600, 'left', 8); text(HEADER[1], 80 + ew + 24, 236, 32, WHITE, 500, 'left', 4); }
  TAGS.forEach(([from, to, tag, sub]) => { const a = fadeWin(t, from, to, .5); if (!a) return; g.globalAlpha = a; const w = text(tag, 60, 1322, 56, WHITE, 500, 'left', 6); text(sub, 60 + w + 14, 1318, 32, WHITE, 500, 'left', 4); });
  g.globalAlpha = 1;
  STORY.forEach(([from, to, str]) => { const a = fadeWin(t, from, to, .45); if (!a) return; let size = 48; while (size > 38 && measure(str, size, 600, 2) > W - 104 - 86) size--;
    g.globalAlpha = a; g.fillStyle = TYPE.accent; g.fillRect(80, NARR_Y - 46, 4, 56); text(str, 104, NARR_Y, size, WHITE, 600, 'left', 2); g.globalAlpha = 1; });
  HEADS.forEach(h => { const s = scene(t, h.from, h.to); if (!s) return; rise(s, () => {
    const parts = (h.parts || []).map(([str, kind]) => { if (kind === 0) return [str, 70, WHITE, 500, 4]; if (kind === 1) return [str, 78, TYPE.gold, 700, 4]; const [a, b, t0, t1] = h.count;
      return [Math.round(lerp(a, b, easeOut(clamp((t - t0) / (t1 - t0))))).toLocaleString('en-US'), 136, TYPE.gold, 400, -3, str]; });
    if (parts.length) line(parts, HEAD_Y); h.sub.forEach((str, j) => text(str, W / 2, HEAD_Y + 72 + 58 * j, 42, WHITE, 500, 'center', 1)); }); });
}
