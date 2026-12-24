// ======== 文字提案：片名三种、说明两种。只给提案页用，片子本身没有改 ========
// makeType 来自 build.sh：把 src/type.js 原样包成一个可以换票面内容的函数
const mkCanvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const sm = (t, a, b) => smoother((t - a) / (b - a));
const IN = 1.2, OUT = 1.4;                                     // 片名出和走各多少秒，三个方案一样，好比较
const T_WIN = [[0, 4.3], [50.75, 54.95]];                      // 片名在画面上的起止：早上跟着车开走散掉，夜里跟着天亮散掉
const winAt = t => T_WIN.find(([a, b]) => t >= a && t <= b);

// ---- 毛玻璃：取字后面这一块画面，缩小再放大就糊了。不用浏览器的滤镜，手机上也能实时算 ----
const G = {x: 40, y: 270, w: 920, h: 270};
const gs = mkCanvas(77, 23), gm = mkCanvas(230, 68), gw = mkCanvas(G.w, G.h);
const grain = (() => { const c = mkCanvas(G.w, G.h), x = c.getContext('2d'), d = x.createImageData(G.w, G.h); for (let i = 0; i < G.w * G.h; i++) { const v = rnd(i % 977, i / 977 | 0); d.data[i * 4] = d.data[i * 4 + 1] = d.data[i * 4 + 2] = v > .5 ? 255 : 30; d.data[i * 4 + 3] = Math.abs(v - .5) * 34; } x.putImageData(d, 0, 0); return c; })();
function frosted(k, tint) {                                      // 结果在 gw 里：k 是起雾的程度，tint 是玻璃自己有多白
  const a = gs.getContext('2d'), m = gm.getContext('2d'), x = gw.getContext('2d');
  for (const q of [a, m, x]) { q.setTransform(1, 0, 0, 1, 0, 0); q.globalAlpha = 1; q.globalCompositeOperation = 'source-over'; q.imageSmoothingEnabled = true; q.imageSmoothingQuality = 'high'; }
  m.drawImage(cv, G.x, G.y, G.w, G.h, 0, 0, 230, 68); a.drawImage(gm, 0, 0, 77, 23); m.drawImage(gs, 0, 0, 230, 68);
  x.clearRect(0, 0, G.w, G.h); x.globalAlpha = k; x.drawImage(gm, 0, 0, G.w, G.h); x.fillStyle = `rgba(250,250,252,${tint})`; x.fillRect(0, 0, G.w, G.h); x.drawImage(grain, 0, 0); x.globalAlpha = 1; return x;
}
const inCtx = (c, fn) => { const keep = g; g = c.getContext('2d'); g.save(); try { fn(g); } finally { g.restore(); g = keep; } return c; };
const TPX = 112, TX0 = 80 - G.x, TY0 = 404 - G.y, SY0 = 484 - G.y;
const subLine = (x0, y, sz, wt) => { let x = x0; SUBTITLE.forEach((s, k) => { if (k) x += text('·', x + 12, y, sz, TYPE.text, wt) + 24; x += text(s, x, y, sz, TYPE.text, wt, 'left', 5) + 2; }); };
let glyph = null, rim = null;
function bakeGlyph() {
  glyph = inCtx(mkCanvas(G.w, G.h), () => text(TITLE_TEXT, TX0, TY0, TPX, '#fff', 800, 'left', 6));
  rim = inCtx(mkCanvas(G.w, G.h), x => { x.drawImage(glyph, 0, 0); x.globalCompositeOperation = 'destination-out'; x.drawImage(glyph, 1.2, 1.8); });      // 朝光那边一道细亮边，是玻璃的切口
}
// 每个方案：(t) 直接画在当前画布上
const TITLES = {
  A(t) {                                                         // 字是毛玻璃：玻璃起雾，字显出来；雾散了，字就没了
    const w = winAt(t); if (!w) return; if (!glyph) bakeGlyph(); const k = sm(t, w[0], w[0] + IN) * (1 - sm(t, w[1] - OUT, w[1])); if (k <= .002) return;
    const x = frosted(k, .8); x.globalCompositeOperation = 'destination-in'; x.drawImage(glyph, 0, 0); x.globalCompositeOperation = 'source-over'; x.globalAlpha = k * .9; x.drawImage(rim, 0, 0); x.globalAlpha = 1;
    g.drawImage(gw, G.x, G.y); g.globalAlpha = k; subLine(80, 484, 44, 500); g.globalAlpha = 1;
  },
  B(t) {                                                         // 一块毛玻璃牌，白字写在上面：先有玻璃后有字，走时先收字再散玻璃
    const w = winAt(t); if (!w) return; const p = sm(t, w[0], w[0] + .9) * (1 - sm(t, w[1] - .9, w[1])), k = sm(t, w[0] + .4, w[0] + IN) * (1 - sm(t, w[1] - OUT, w[1] - .5)); if (p <= .002) return;
    const x = frosted(p, .1); x.globalCompositeOperation = 'destination-in'; x.fillStyle = '#000'; x.beginPath(); x.roundRect(8, 8, G.w - 16, G.h - 16, 30); x.fill(); x.globalCompositeOperation = 'source-over';
    x.strokeStyle = `rgba(255,255,255,${.34 * p})`; x.lineWidth = 1.5; x.beginPath(); x.roundRect(9, 9, G.w - 18, G.h - 18, 29); x.stroke();
    g.drawImage(gw, G.x, G.y); g.globalAlpha = k; text(TITLE_TEXT, 92, 408, 106, TYPE.text, 600, 'left', 6); subLine(94, 484, 40, 400); g.globalAlpha = 1;
  },
  C(t) {                                                         // 平的白字，没有厚度没有侧面：一个字接一个字慢慢亮起来，走时整行一起淡
    const w = winAt(t); if (!w) return; const out = 1 - sm(t, w[1] - OUT, w[1]); let x = 80;
    [...TITLE_TEXT].forEach((c, i) => { g.globalAlpha = out * sm(t, w[0] + i * .07, w[0] + i * .07 + .75); x += text(c, x, 404, 104, '#fbf6ec', 500) + 14; });
    g.globalAlpha = out * sm(t, w[0] + .5, w[0] + IN); subLine(82, 482, 40, 400); g.globalAlpha = 1;
  },
};

// ---- 说明文字（agent 写的草稿）。chars 只数要读的字 ----
// seg 是提案页循环播的这一段；cap 甲的说明起止；tk 甲的票起止；tk2 乙的票起止
const STOPS = [
  {i: 1, tab: '古町', area: '新潟市 古町', name: '割烹 螢', say: ['开在老花街古町的日本料理店。', '古町艺伎的舞蹈传承了约 200 年。'], act: ['日式午餐，看艺伎跳舞', '听三味线，玩座敷游戏'], seg: [7, 15], cap: [7.6, 11.4], tk: [11.3, 14.3], tk2: [7.9, 14.3], say2: ['开在老花街古町的日本料理店，', '艺伎舞蹈传承了约 200 年。']},
  {i: 2, tab: '斋藤家', area: '新潟市 西大畑', name: '旧斋藤家别邸', say: ['1918 年富商建的别墅，', '庭园造在沙丘的坡地上。'], act: ['看庭园', '喝抹茶，吃和果子'], seg: [15.2, 21.6], cap: [15.7, 21.2], tk: [17.1, 20.7], tk2: [16.6, 20.8]},
  {i: 3, tab: '今代司', area: '新潟市 沼垂', name: '今代司酒造', say: ['1767 年创业的酒藏，', '现在只酿不添加酒精的纯米酒。'], act: ['听藏元导览，试饮', '吃清酒冰淇淋'], seg: [23.4, 32.2], cap: [23.9, 28.7], tk: [28.95, 31.85], tk2: [24.3, 30.8]},
  {i: 4, tab: '万代', area: '新潟市 万代', name: '万代桥', say: ['1929 年建成，是国家的重要文化财。'], act: ['自由活动，逛伊势丹', '部分店铺可免税'], seg: [33, 38.8], cap: [33.5, 38.35], tk: [35, 38.35], tk2: [33.8, 38.35], say2: ['1929 年建成，', '是国家的重要文化财。']},
  {i: 5, tab: '居酒屋', area: '新潟市', name: '当地居酒屋', say: ['下班后喝酒吃饭的小店，', '菜端上来大家分着吃。'], act: ['当季海鲜、乡土菜、越光米', '配本地酒'], seg: [40.7, 46.8], cap: [40.95, 46.2], tk: [43.35, 46.25], tk2: [41.3, 46.25]},
];
const count = a => a.join('').replace(/[\s，。、「」]/g, '').length;
const pick = (base, f) => base.map((v, i) => { const s = STOPS.find(q => q.i === i); return s ? f(s, v) : v; });
const NOW = makeType(CARDS, TICKET, {});
const TK1 = makeType(pick(CARDS, (s, v) => [v[0], s.act[0], s.act.slice(1)]), pick(TICKET, s => s.tk), {name: 44, line: 36});
const TK2 = makeType(pick(CARDS, (s, v) => [v[0], s.name, [...(s.say2 || s.say), ...s.act]]), pick(TICKET, s => s.tk2), {name: 50, line: 34, gap: 46, x: 64, bold: 2});
const stopAt = t => STOPS.find(s => t >= s.seg[0] - .2 && t <= s.seg[1] + .2);
const WAYS = {
  now(t) { NOW.place(t); NOW.ticket(t); },
  jia(t) {                                                       // 甲：左上角说「这是什么地方」，票只说几点、做什么
    const s = stopAt(t); if (s) { const [a, b] = s.cap, out = 1 - sm(t, b - .5, b), k = d => sm(t, a + d, a + d + .5) * out;
      g.globalAlpha = k(0); const nw = text(s.name, 78, 162, 64, TYPE.text, 600, 'left', 4); text(s.area, 78 + nw + 26, 160, 30, TYPE.text, 400, 'left', 3);
      g.globalAlpha = k(.2); s.say.forEach((q, i) => text(q, 80, 224 + i * 54, 40, TYPE.text, 500, 'left', 1.5)); g.globalAlpha = 1; }
    TK1.ticket(t);
  },
  yi(t) { NOW.place(t); TK2.ticket(t); },                        // 乙：全写在票上，一到站就出
};
