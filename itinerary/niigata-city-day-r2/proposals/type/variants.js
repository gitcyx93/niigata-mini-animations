// ======== 文字提案：片名三种、说明两种。只给提案页用，片子本身没有改 ========
// makeType 来自 build.sh：把 src/type.js 原样包成一个可以换票面内容的函数
const mkCanvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const sm = (t, a, b) => smoother((t - a) / (b - a));
const IN = 1.2, OUT = 1.4;                                     // 片名出和走各多少秒，三个方案一样，好比较
const T_WIN = [[0, 4.3], [50.75, 54.95]];                      // 片名在画面上的起止：早上跟着车开走散掉，夜里跟着天亮散掉
const winAt = t => T_WIN.find(([a, b]) => t >= a && t <= b);

FONTS.serif = '"Source Han Serif SC","Noto Serif SC","Songti SC",serif';
// ---- 毛玻璃：取字后面这一块画面，缩小再放大就糊了，再染上颜色。不用浏览器的滤镜，手机上也能实时算 ----
const G = {x: 40, y: 60, w: 1000, h: 480};
const gs = mkCanvas(84, 40), gm = mkCanvas(250, 120), gw = mkCanvas(G.w, G.h);
const COLORS = {                                                 // [早上：上、下]，[夜里：上、下]
  gold: {name: '晨光金', day: ['#fff0d2', '#ffdcae'], night: ['#ffe9bd', '#f2bd74']},
  pink: {name: '樱粉', day: ['#ffecea', '#ffd0cc'], night: ['#ffdcd8', '#eda3a6']},
  blue: {name: '雾蓝', day: ['#eef6ff', '#d3e6fb'], night: ['#d9e8fb', '#93b7e6']},
};
const TEXTS = {a: ['古町花街', '一日游'], b: ['古町', '一日漫游']};
const PICK = {color: 'gold', text: 'a'};
const inCtx = (c, fn) => { const keep = g; g = c.getContext('2d'); g.save(); try { fn(g); } finally { g.restore(); g = keep; } return c; };
const col = (s, x, y, size, step, wt, fam) => [...s].forEach((c, i) => text(c, x, y + i * step, size, '#fff', wt, 'center', 0, fam));      // 竖排
// 三种排法：big 是毛玻璃大字，small 是跟着一起显隐的小字
const LAYOUT = {
  song: {big([m, n]) { text(m, 76, 322, m.length > 2 ? 168 : 190, '#fff', 500, 'left', 10, 'serif'); text(n, 84, 424, 72, '#fff', 600, 'left', 22, 'serif'); }, small() { text('新潟市', 84, 142, 40, '#fff', 500, 'left', 12); subs(84, 494, 36); }},
  thin: {big([m, n]) { const s = m + n, z = s.length > 6 ? 116 : 128; text(s, 78, 356, z, '#fff', 250, 'left', 10); }, small() { text('新潟市', 84, 212, 44, '#fff', 500, 'left', 14); subs(84, 438, 38); }},
  tate: {big([m, n]) { const k = m.length > 2 ? [102, 106, 148] : [150, 160, 206]; col(m, 930, k[2], k[0], k[1], 500, 'serif'); col(n, 800, 154, 60, 78, 600, 'serif'); }, small() { text('新潟市', 84, 142, 40, '#fff', 500, 'left', 12); subs(84, 204, 36); }},
};
const subs = (x, y, z) => { SUBTITLE.forEach((s, k) => { if (k) x += text('·', x + 12, y, z, '#fff', 500) + 24; x += text(s, x, y, z, '#fff', 500, 'left', 4) + 2; }); };
const glyphs = {};
const glyph = (lay, part) => glyphs[lay + part + PICK.text] = glyphs[lay + part + PICK.text] || inCtx(mkCanvas(G.w, G.h), x => { x.translate(-G.x, -G.y); LAYOUT[lay][part](TEXTS[PICK.text]); });
function drawTitle(lay, t) {
  const n = T_WIN.findIndex(([a, b]) => t >= a && t <= b); if (n < 0) return; const w = T_WIN[n], k = sm(t, w[0], w[0] + IN) * (1 - sm(t, w[1] - OUT, w[1])); if (k <= .002) return;
  const a = gs.getContext('2d'), m = gm.getContext('2d'), x = gw.getContext('2d'), c = COLORS[PICK.color][n ? 'night' : 'day'];
  for (const q of [a, m, x]) { q.setTransform(1, 0, 0, 1, 0, 0); q.globalAlpha = 1; q.globalCompositeOperation = 'source-over'; q.imageSmoothingEnabled = true; q.imageSmoothingQuality = 'high'; }
  m.drawImage(cv, G.x, G.y, G.w, G.h, 0, 0, 250, 120); a.drawImage(gm, 0, 0, 84, 40); m.drawImage(gs, 0, 0, 250, 120);
  x.clearRect(0, 0, G.w, G.h); x.drawImage(gm, 0, 0, G.w, G.h);
  const q = x.createLinearGradient(0, 40, 0, G.h - 60); q.addColorStop(0, c[0]); q.addColorStop(1, c[1]); x.globalAlpha = .86; x.fillStyle = q; x.fillRect(0, 0, G.w, G.h); x.globalAlpha = 1;
  x.globalCompositeOperation = 'destination-in'; x.drawImage(glyph(lay, 'big'), 0, 0);
  g.globalAlpha = k; g.drawImage(gw, G.x, G.y);
  x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, G.w, G.h); x.drawImage(glyph(lay, 'small'), 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = c[0]; x.fillRect(0, 0, G.w, G.h);
  g.drawImage(gw, G.x, G.y); g.globalAlpha = 1;
}

// ---- 说明文字（agent 写的草稿）----
// sell：卖点，[字, 是不是要强调的词]；more：补一句；seg 提案页循环播的这一段；cap 说明起止；tk 票起止
const STOPS = [
  {i: 1, tab: '古町', area: '古町', name: '割烹 螢', sell: [['约', 0], ['200 年', 1], ['的艺伎历史', 0]], more: '在老花街的料理店，边吃边看。', act: ['日式午餐，看艺伎跳舞', '听三味线，玩座敷游戏'], seg: [7, 15], cap: [7.6, 11.4], tk: [11.3, 14.3]},
  {i: 2, tab: '斋藤家', area: '西大畑', name: '旧斋藤家别邸', sell: [['日本', 0], ['国家指定名胜', 1]], more: '1918 年富商建的别墅和庭园。', act: ['看庭园', '喝抹茶，吃和果子'], seg: [15.2, 21.6], cap: [15.7, 21.2], tk: [17.1, 20.7]},
  {i: 3, tab: '今代司', area: '沼垂', name: '今代司酒造', sell: [['250 多年', 1], ['的老酒藏', 0]], more: '1767 年创业，现在只酿纯米酒。', act: ['听藏元导览，试饮', '吃清酒冰淇淋'], seg: [23.4, 32.2], cap: [23.9, 28.7], tk: [28.95, 31.85]},
  {i: 4, tab: '万代', area: '万代', name: '万代桥', sell: [['日本', 0], ['国家重要文化财', 1]], more: '1929 年建成的六连拱桥。', act: ['自由活动，逛伊势丹', '部分店铺可免税'], seg: [33, 38.8], cap: [33.5, 38.35], tk: [35, 38.35]},
  {i: 5, tab: '居酒屋', area: '新潟市', name: '当地居酒屋', sell: [['新潟酒藏', 0], ['日本最多', 1]], more: '今晚就喝本地酒。', act: ['当季海鲜、乡土菜、越光米', '配本地酒'], seg: [40.7, 46.8], cap: [40.95, 46.2], tk: [43.35, 46.25]},
];
const count = a => a.join('').replace(/[\s，。、「」]/g, '').length;
const pick = (base, f) => base.map((v, i) => { const s = STOPS.find(q => q.i === i); return s ? f(s, v) : v; });
const NOW = makeType(CARDS, TICKET, {});
const TK1 = makeType(pick(CARDS, (s, v) => [v[0], s.act[0], s.act.slice(1)]), pick(TICKET, s => s.tk), {name: 44, line: 36});
const stopAt = t => STOPS.find(s => t >= s.seg[0] - .2 && t <= s.seg[1] + .2);
const GOLD = '#ffd48a';
// 三级：地名最大，卖点第二（只有该记住的词是金色、大一号），补充最小
const caption = fam => t => {
  const s = stopAt(t); if (s) { const [a, b] = s.cap, out = 1 - sm(t, b - .5, b), k = d => sm(t, a + d, a + d + .5) * out, serif = fam === 'serif';
    g.globalAlpha = k(0); const nw = text(s.name, 78, 148, 88, TYPE.text, serif ? 700 : 600, 'left', 4, fam); text(s.area, 78 + nw + 28, 146, 40, TYPE.text, 500, 'left', 2);
    g.globalAlpha = k(.2); let x = 80; s.sell.forEach(([q, hot]) => { x += text(q, x, 226, hot ? 58 : 46, hot ? GOLD : TYPE.text, hot || serif ? 700 : 500, 'left', 2, fam) + 12; });
    g.globalAlpha = k(.35); text(s.more, 80, 284, 38, TYPE.text, 400, 'left', 1.5); g.globalAlpha = 1; }
  TK1.ticket(t);
};
const WAYS = {now(t) { NOW.place(t); NOW.ticket(t); }, song: caption('serif'), hei: caption('cjk')};
