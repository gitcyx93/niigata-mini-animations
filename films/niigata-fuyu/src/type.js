// ======== 字：全片所有说明文字和片名，内容、样子、出收都在这里。只有「字幕」改 ========
// 一次只出一条，都从左边 86 起。
// 角色：小字（先说一句）、大字（要紧的话）、数。宋体粗字；金色只给小字里的地名、时刻和数。
const GOLD = '#fbd58e', LEFT = 86, ROLE = {lead: [700, 2], big: [900, 2], num: [900, 0]};
// 每一项：[文字, 角色, y（字脚）, 字号, 颜色, 接在前一项后面隔多少]
const CARDS = [
  {from: .35, to: 2.75, items: [['冬天来新潟', 'lead', 270, 60, GOLD], ['不滑雪？', 'big', 440, 168, WHITE]]},
  {from: 2.9, to: 7, items: [['瓢湖', 'lead', 250, 60, GOLD], ['2026 年 11 月 20 日', 'lead', 250, 44, WHITE, 22], ['7,658', 'num', 470, 250, WHITE], ['只野生天鹅', 'lead', 590, 60, WHITE]], count: 7658},
  {from: 9, to: 11.35, items: [['常有人投诉', 'lead', 250, 52, WHITE], ['“天鹅怎么', 'big', 390, 128, WHITE], ['没几只？”', 'big', 540, 128, WHITE]]},
  {from: 11.45, to: 14, items: [['去田里', 'big', 300, 128, WHITE], ['找吃的了', 'big', 450, 128, WHITE], ['清晨、傍晚才满湖', 'lead', 550, 52, WHITE]]},
  {from: 16.1, to: 18.1, items: [['找白鸟大叔', 'big', 330, 128, WHITE], ['就对了', 'big', 480, 128, WHITE]]},
  {from: 18.2, to: 21.4, items: [['“想让动物信任你，', 'big', 290, 84, WHITE], ['一次也不能骗它”', 'big', 400, 84, WHITE], ['初代白鸟大叔', 'lead', 500, 48, WHITE]]},
  {from: 21.5, to: 23.6, items: [['大叔每天喂', 'lead', 250, 60, WHITE], ['9  11  15', 'num', 430, 200, GOLD], ['点', 'lead', 430, 60, GOLD, 18], ['鸟食 100 日元', 'lead', 530, 52, WHITE]]},
  {from: 25.6, to: 28.1, items: [['月冈温泉，日本人叫它', 'lead', 250, 52, WHITE], ['让你更美的', 'big', 390, 128, WHITE], ['温泉', 'big', 540, 128, WHITE]]},
  {from: 28.2, to: 30.95, items: [['1915 年', 'lead', 250, 60, GOLD], ['钻石油时', 'big', 390, 128, WHITE], ['冒出来的', 'big', 540, 128, WHITE]]},
  {from: 32.9, to: 37.2, items: [['月冈住一晚', 'big', 320, 128, WHITE], ['清晨看天鹅', 'big', 470, 128, WHITE], ['新潟站直达月冈的巴士 1,500 日元', 'lead', 572, 48, WHITE]]},
];
const SERIF = '"Source Han Serif SC","Noto Serif SC","Songti SC",serif';
const setSerif = (size, wt, sp) => { g.font = `${wt} ${size}px ${SERIF}`; if ('letterSpacing' in g) g.letterSpacing = sp + 'px'; g.textAlign = 'left'; };
// 镜头抬起时整幅画往下挪多少，和 main.js 的 join 同一条式子：字跟着天一起走
const ride = t => { for (let i = 0; i < LINK.length; i++) { const k = (t - CUT[i + 1] + HALF) / (2 * HALF); if (LINK[i] === 'sky' && k > 0 && k < 1) return (k < .5 ? ease(k * 2) : 1 - ease(k * 2 - 1)) * (H + 800); } return 0; };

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
function drawText(t) {
  const c = CARDS.find(c => t > c.from && t < c.to); if (!c) return;
  g.save(); g.translate(0, ride(t)); g.globalAlpha = Math.min(clamp((t - c.from) / .35), clamp((c.to - t) / .25)); let end = 0;
  c.items.forEach(([str, role, y, size, color, gap]) => {
    const [wt, sp] = ROLE[role]; setSerif(size, wt, sp); g.fillStyle = color;
    const m = g.measureText(str), x = gap ? end + gap : LEFT + (/^“/.test(str) ? size * -.5 : m.actualBoundingBoxLeft);      // 左边按笔画对齐；引号悬在外面
    if (c.count && role === 'num') {                                  // 数跟着起飞往上数，领头那只飞到最高时数满；每一位占定位置，不抖
      const n = Math.round(c.count * easeOut((t - c.from) / 1.7)).toString().padStart(4, '0'), s = n[0] + ',' + n.slice(1); let on = false;
      [...s].forEach((ch, i) => { if (/[1-9]/.test(ch)) on = true; if (on) g.fillText(ch, x + g.measureText(str.slice(0, i)).width, y); });
    } else g.fillText(str, x, y);
    end = x + m.width;
  });
  resetSpacing(); g.restore();
}
