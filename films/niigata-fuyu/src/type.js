// ======== 字：全片所有说明文字和片名，内容、样子、出收都在这里。只有「字幕」改 ========
// 做法：片名在天上，画在天空之后、山和鸟之前：山脊挡住字脚，白鸟从字前面飞过，湖里的倒影由水自己算。
// 别的字也在天上，但画在最上面、不进倒影；镜头抬起落下时跟着景一起走。
// 角色：片名、大字（一句话或一个数）、地名、说明。一次只出一条，都从左边 86 起。金色只给要记下来的时刻和价格。
const LEFT = 86, WIDE = W - LEFT * 2;
const ROLE = {title: [800, 8], big: [700, 2], num: [400, -4], place: [700, 4], info: [500, 2]};
// 每一项：[文字, 角色, y（字脚）, 字号或 'fit'（撑满左右）, 颜色, x]
const GOLD = TYPE.gold;
const CARDS = [
  {from: 36.4, to: 2.55, items: [['冬日新潟', 'title', 764, 'fit', WHITE]]},                       // 跨过首尾：片尾出来，片头还在
  {from: 2.8, to: 7, items: [['瓢湖', 'place', 258, 64, WHITE], ['约有', 'info', 258, 52, WHITE, 240], ['5,000', 'num', 532, 300, WHITE], ['只白鸟，11 月下旬最多', 'info', 636, 52, WHITE]]},
  {from: 9.2, to: 11.3, items: [['白天去湖边', 'big', 316, 128, WHITE], ['可能看不到', 'big', 476, 128, WHITE]]},
  {from: 11.5, to: 13.9, items: [['想看，早上', 'info', 236, 52, WHITE], ['7 点', 'num', 406, 190, GOLD], ['左右，或者傍晚去', 'info', 508, 52, WHITE]]},
  {from: 16.2, to: 18.7, items: [['白鸟大叔', 'big', 316, 128, WHITE], ['一喊就来', 'big', 476, 128, WHITE]]},
  {from: 18.95, to: 23.4, items: [['喂食时间', 'place', 222, 64, WHITE], ['9  11  15', 'num', 426, 230, GOLD], ['点', 'place', 426, 64, GOLD, 850], ['鸟食一份 100 日元', 'info', 526, 52, WHITE]]},
  {from: 25.7, to: 27.3, items: [['泡着脚', 'big', 316, 128, WHITE], ['喝清酒', 'big', 476, 128, WHITE]]},
  {from: 27.5, to: 30.95, items: [['月冈温泉', 'place', 222, 64, WHITE], ['试饮 3 杯', 'info', 222, 52, WHITE, 380], ['500', 'num', 436, 230, GOLD], ['日元', 'place', 436, 64, GOLD, 570], ['新发田站有接驳巴士', 'info', 526, 52, WHITE]]},
  {from: 33, to: 36.2, items: [['水原站到瓢湖，打车约', 'info', 236, 52, WHITE], ['5 分钟', 'num', 426, 190, WHITE], ['走路约 30 分钟，停车免费', 'info', 528, 52, WHITE]]},
];
const famOf = s => latinOnly(s) ? 'latin' : 'cjk';
function sizeOf(it) {                                // 撑满：按左右留白算字号，算一次
  if (it[3] !== 'fit') return it[3]; if (it.fit) return it.fit; const [wt, sp] = ROLE[it[1]];
  setFont(200, wt, sp, famOf(it[0])); const m = g.measureText(it[0]); resetSpacing(); return it.fit = 200 * WIDE / (m.actualBoundingBoxRight + m.actualBoundingBoxLeft);
}
function inkLeft(str, size, wt, sp) { setFont(size, wt, sp, famOf(str)); const l = g.measureText(str).actualBoundingBoxLeft; resetSpacing(); return l; }      // 大小字的左边按笔画对齐，不按字框
function drawCards(t, title) {
  CARDS.filter(c => (c.items[0][1] === 'title') === title).forEach(c => {
    const age = since(t, c.from), dur = since(c.to, c.from); if (age > dur) return;
    const a = Math.min(clamp(age / .45), clamp((dur - age) / .3)); if (a <= 0) return;
    c.items.forEach(it => { const [str, role, y, , color, x = LEFT] = it, size = sizeOf(it), [wt, sp] = ROLE[role]; g.globalAlpha = a; text(str, x + inkLeft(str, size, wt, sp), y, size, color, wt, 'left', sp); });
    g.globalAlpha = 1;
  });
}
// 天空画完就画字。最好由分镜在 drawSky 之后自己调用 drawCards(t, true)；在那之前先在这里接上，不改别人的文件
{ const sky = drawSky; drawSky = (L, t, moon) => { sky(L, t, moon); if (sceneAt(t) % 4 === 0) drawCards(t, true); }; }

// main.js 和 base.js 还会来取这几样：片名不再立在水上，这张图是空的
const ttl = document.createElement('canvas'); ttl.width = ttl.height = 1; ttl.y0 = 0;
function prepTitle() {}
function drawTitle() {}
const ride = t => { for (let i = 0; i < LINK.length; i++) { const k = (t - CUT[i + 1] + HALF) / (2 * HALF); if (LINK[i] === 'sky' && k > 0 && k < 1) return (k < .5 ? ease(k * 2) : 1 - ease(k * 2 - 1)) * (H + 800); } return 0; };      // 镜头抬起时整幅画往下挪多少，和 main.js 的 join 同一条式子
function drawText(t) { g.save(); g.translate(0, ride(t)); drawCards(t, false); g.restore(); }
