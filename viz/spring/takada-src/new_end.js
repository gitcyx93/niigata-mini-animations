// ======== 护城河全景的镜头 ========
// 以对岸水边为中心推拉：水边在画面上始终在 WL
function camAt(t) {
  if (t < SHOT.b0) return {x: W / 2, z: lerp(1.04, 1.1, t / SHOT.b0)};                             // 第一幕：一个机位，只是很慢地往前推
  const u = clamp((t - SHOT.d0) / (T - SHOT.d0)), k = .2 * u + .8 * ease(u);                     // 结尾：从近处往后拉
  return {x: W / 2, z: Math.exp(lerp(Math.log(1.12), 0, k))};
}
const setCam = C => g.setTransform(C.z, 0, 0, C.z, W / 2 - C.x * C.z, WL - WATER * C.z);
const PANO = {
  back(t, C) {
    WZ = C.z; setCam(C); g.drawImage(sky, 0, 0, W, SKY_H);
    g.fillStyle = `rgba(4,6,24,${.42 * night(t)})`; g.fillRect(0, 0, W, SKY_H);                     // 灯亮起来的这几秒，天也黑下来
    const dk = dusk(t);
    if (dk > 0) { g.globalAlpha = dk; g.drawImage(verticalSprite('afterglow', [[0, [255, 140, 120, 0]], [.55, [255, 136, 110, 96]], [1, [255, 186, 120, 215]]]), 0, 700, W, 640); g.globalAlpha = 1; }   // 天边的余晖：山和树成了剪影
    drawMoon(t); drawWater(t);
    if (dk > 0) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = dk * .42; g.drawImage(verticalSprite('afterglowR', [[0, [255, 170, 120, 200]], [.5, [255, 130, 110, 70]], [1, [255, 130, 110, 0]]]), 0, WATER, W, 420); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }   // 水里也映着 moonPath(t, WL, windOnWater(t)); drawSwell(t, WL, windOnWater(t));
  },
  front(t, C) {
    setCam(C); drawRaft(t); g.drawImage(farNow, 0, FAR_Y0, W, FAR_Y1 - FAR_Y0);
    swayDraw(frontNow, 0, FAR_Y0, W, FAR_Y1 - FAR_Y0, t, 2.4, WATER - 30);
    if (C.z > 1.5) liveLanterns(t);                // 近景：灯笼重新画一遍，边缘是清楚的（后面的花因为放大而虚，像浅景深）        // 水边的樱花随风摆
    drawWalkers(t); drawFubuki(t);
  },
};

// ======== 文字 ========
// 字分四层。每一层只做一件事，位置固定：
//   1 片名    「高田夜樱」        左下，立在水面上；146，霞鹜文楷。全片都在。
//             具体地点「高田城址公園」只在开头出现一次，贴在片名正上方（54），亮灯前收掉。
//   2 字幕    全片唯一说整句话的地方  左上：一行小字 NIIGATA 新潟县上越市（30），下面是旁白（42，前面一道竖线），一次一句，关键词是樱花粉；
//                                 引用的话下面另起一行写出处（32）。结尾在旁白下面列出怎么去（36，三行）。左上是天，字不用垫底色。
//   3 数字    两个卖点，都是灯的橙色，都自己往上数：
//             约 3,000 盏灯笼：很大（132，细，Sora，自己往上数），被亮灯的前沿从画面左边外面一路拉到右边，在片名上方的水面上。
//             约 4,000 棵樱花：花下镜头里挂在竹竿上的四盏大灯笼，一盏写一个字（墨字，不变），从左到右一盏一盏点亮；风来了跟着别的灯笼一起晃。
//             钟只是报时，不算卖点：小（72，暖白），排在旁白下面。
//   4 记号    岸上的人的反应      没有字：手画的线（！、心、星），和人一样是剪影的深色，灯亮到谁那里，从谁头顶弹出来。
// 颜色：暖白的字 + 樱花粉（关键词、「」、竖线）+ 灯的橙色（只给两个大数字）。字号按手机算：最小 30（手机上约 11 像素），都带深色字影。
const P = {head: '#fff6f8', key: '#ffb3c9', sub: 'rgba(255,236,243,.95)', narr: 'rgba(255,238,244,.97)', accent: '#f2a6bf', num: '#ffc98a', off: 'rgba(190,202,232,.85)'};
const EYEBROW = 250, NARR_Y = 338, CLOCK_Y = 452, INFO_Y = 462, PLACE_Y = 1326, LEFT = 80;
// 旁白：{关键词}，{字|读音} 是在字的上方标读音
const STORY = [                                   // [开始, 结束, 一句话, 出处（引用别人的话时）]
  [0.3, 4.1, '日本人都知道的赏樱地，外国游客还很少。'],
  [4.5, 6.8, '“{日本三大夜樱}”之一。'],
  [7.3, 10.1, '灯一亮，樱花在{水里}再开一遍。'],
  [10.4, 14.1, '“亮灯的樱花映在水面，尤其值得一看。”', '《Time Out Tokyo》'],   // 原文："It's quite a sight to behold, especially with the reflection of the lit-up trees on the water."（Kaila Imada，2026-03-16 更新）
  [14.5, 18.2, '沿着护城河，走在{花底下}。'],
  [19.4, 22.4, '花瓣落满水面，日语叫「{花筏|はないかだ}」。'],
  [22.8, 26.2, '{1926} 年办起，2027 年是第 {102} 届。'],
];
const PLACE = ['高田城址公園', 3.1];               // 具体地点：只出现一次，开头就在，亮灯前收掉
const INFO = [[21.2, '4 月上中旬'], [21.6, '每晚 6 点到 9 点亮灯'], [22.0, '高田站步行约 15 分钟']];
let onBright = false, EB_END = 500;               // 花下这个镜头背景是亮的花：字不变色，字影加重，左上角的花压暗一点
const textShadow = () => { g.shadowColor = onBright ? 'rgba(20,6,26,.95)' : 'rgba(6,4,16,.85)'; g.shadowBlur = onBright ? 20 : 12; };
function drawPlace(t) {
  if (t < PLACE[1]) {                             // 地点贴在片名上面（第 0 秒就在）
    g.globalAlpha = clamp((PLACE[1] - t) / .5); textShadow();
    const bw = text('「', LEFT - 12, PLACE_Y, 54, P.accent, 200, 'left', 0, 'cjk');
    const w = text(PLACE[0], LEFT - 12 + bw - 6, PLACE_Y, 54, P.head, 300, 'left', 8, 'cjk');
    text('」', LEFT - 12 + bw - 6 + w + 4, PLACE_Y, 54, P.accent, 200, 'left', 0, 'cjk');
    g.shadowColor = 'transparent'; g.shadowBlur = 0; g.globalAlpha = 1;
  }
  INFO.forEach(([a, s], i) => {                   // 结尾：怎么去
    if (t < a) return;
    const p = easeOut((t - a) / .5), y = INFO_Y + i * 56;
    g.globalAlpha = p; textShadow(); g.fillStyle = P.accent; g.fillRect(LEFT, y - 30, 3, 38);
    text(s, LEFT + 20, y + 8 * (1 - p), 36, P.sub, 400, 'left', 2, 'cjk');
    g.shadowColor = 'transparent'; g.shadowBlur = 0; g.globalAlpha = 1;
  });
}
// 岸上的人的反应：手画的记号，没有字。灯亮到这个人这里，记号从头顶弹出来，停一秒多，淡掉
const MARKS = [[170, 'bang'], [470, 'heart'], [800, 'star']];   // [大概站在哪里, 画什么]
let MARKED = null;
function drawMarks(t, C) {
  if (t >= SHOT.b0) return;
  if (!MARKED) MARKED = MARKS.map(([tx, m]) => { let best = null; CROWD.forEach(([ph, kind, dir, sc, stand]) => { if (!stand) return; const x = -60 + ph * (W + 120); if (!best || Math.abs(x - tx) < Math.abs(best[0] - tx)) best = [x, 62 * sc]; }); return [...best, m]; });
  MARKED.forEach(([x, h, m], i) => {
    const since = t - lampT(x) - .45, life = 1.7; if (since < 0 || since > life) return;
    const p = easeOut(since / .18), k = (.5 + .5 * p + .1 * Math.sin(Math.min(since / .3, 1) * Math.PI)) * 1.55;
    const sx = (x - C.x) * C.z + W / 2 + 26, sy = WL - (h + 56) * C.z - 10 * p;
    g.save(); g.translate(sx, sy); g.rotate((i - 1) * .14 + .1); g.scale(k, k);
    g.globalAlpha = clamp((life - since) / .3) * clamp(since / .08);
    g.strokeStyle = '#3b3741'; g.fillStyle = '#3b3741'; g.lineWidth = 5.5; g.lineCap = 'round'; g.lineJoin = 'round'; g.shadowColor = 'rgba(255,226,180,.9)'; g.shadowBlur = 7;   // 和人一样的剪影色，外面一圈灯的暖光
    g.beginPath();
    if (m === 'bang') { g.moveTo(1, -30); g.quadraticCurveTo(-2, -10, 0, 6); g.stroke(); g.beginPath(); g.arc(0, 20, 3.4, 0, TAU); g.fill(); }
    else if (m === 'heart') { g.moveTo(0, 20); g.bezierCurveTo(-34, -6, -18, -34, 0, -12); g.bezierCurveTo(20, -36, 32, -4, 0, 20); g.stroke(); }
    else { for (let n = 0; n < 4; n++) { const a = n * TAU / 4, b = a + TAU / 8, c = a + TAU / 4; if (!n) g.moveTo(0, -28); g.quadraticCurveTo(Math.sin(b) * 5, -Math.cos(b) * 5, Math.sin(c) * (n % 2 ? 28 : 22), -Math.cos(c) * (n % 2 ? 28 : 22)); } g.closePath(); g.stroke(); }
    g.restore(); g.globalAlpha = 1; g.shadowColor = 'transparent'; g.shadowBlur = 0;
  });
}
function parseLine(s) {                           // 拆成一个个字，记下哪些是关键词、哪一段上面要标读音
  const out = [], rubies = []; let key = false, start = 0;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (c === '{') { key = true; start = out.length; continue; }
    if (c === '|') { const e = s.indexOf('}', i); rubies.push([start, out.length, s.slice(i + 1, e)]); i = e; key = false; continue; }
    if (c === '}') { key = false; continue; }
    out.push([c, key]);
  }
  return [out, rubies];
}
function drawNarration(t) {
  STORY.forEach(([from, to, raw, src]) => {
    if (t < from || t > to) return;
    const [chars, rubies] = parseLine(raw), plain = chars.map(c => c[0]).join('');
    const out = clamp((to - t) / .5), y = NARR_Y;
    let size = 42; while (size > 34 && measure(plain, size, 500, 1.5) > W - LEFT - 22 - 60) size--;
    g.globalAlpha = out * clamp((t - from) / .3); g.fillStyle = P.accent; g.fillRect(LEFT, y - 36, 3, src ? 100 : 48);
    setFont(size, 500, 1.5); g.textAlign = 'left'; g.shadowColor = onBright ? 'rgba(20,6,26,.95)' : 'rgba(4,6,16,.9)'; g.shadowBlur = onBright ? 18 : 10; g.shadowOffsetY = 1;
    let x = LEFT + 22; const xs = [];
    chars.forEach(([c, key], i) => {
      const p = clamp((t - from - (src ? 0 : i * .04)) / .4), w = g.measureText(c).width; xs.push(x);
      if (p > 0) { g.globalAlpha = ease(p) * out; g.fillStyle = key ? P.key : P.narr; for (let k = 0; k < 2; k++) g.fillText(c, x, y + 8 * (1 - ease(p))); }
      x += w;
    });
    xs.push(x); resetSpacing();
    rubies.forEach(([a, b, r]) => { g.globalAlpha = out * ease(clamp((t - from - a * .04 - .2) / .4)); for (let k = 0; k < 2; k++) text(r, (xs[a] + xs[b]) / 2, y - size - 4, 26, P.key, 500, 'center', 4, 'cjk'); });
    if (src) { g.globalAlpha = out * ease(clamp((t - from) / .4)); for (let k = 0; k < 2; k++) text('—— ' + src, LEFT + 24, NARR_Y + 52, 32, P.accent, 400, 'left', 1.5, 'cjk'); }
    g.shadowColor = 'transparent'; g.shadowBlur = 0; g.shadowOffsetY = 0; g.globalAlpha = 1;
  });
}
// 钟：17:59 翻到 18:00。三个要变的数字像翻页钟那样从下往上滚（分的个位先动，然后十位，最后是时），
// 「18」落定的那一下正好是第一盏灯亮；数字落定的同时由月光的冷色变成暖白。
const CLOCK = {size: 72, wt: 300, roll: .5, gap: .14};
function drawClock(t) {
  if (t >= SHOT.b0) return; const s = scene(t, T - .01, SHOT.b0 - .08); if (!s) return;   // 第 0 秒就在（封面）
  rise(s, () => {
    const a = g.globalAlpha, y = CLOCK_Y, land = LIGHT.t0, warm = clamp((t - land + .1) / .3);
    setFont(CLOCK.size, CLOCK.wt, 0, 'latin'); const dw = g.measureText('0').width + 4, cw = g.measureText(':').width + 10; resetSpacing();
    const cols = [['1', '1'], ['7', '8', 2], [':', ':'], ['5', '0', 1], ['9', '0', 0]];    // [旧, 新, 第几个开始滚]
    g.shadowColor = 'rgba(6,4,16,.75)'; g.shadowBlur = 16;
    let x = LEFT - 4;
    cols.forEach(([o, nw, ord]) => {
      const w = o === ':' ? cw : dw, cx = x + w / 2; x += w;
      const p = ord === undefined ? 0 : ease(clamp((t - (land - CLOCK.roll - (2 - ord) * CLOCK.gap)) / CLOCK.roll)), H1 = CLOCK.size * 1.02;
      const put = (ch, dy, al) => { if (al <= 0) return; g.globalAlpha = a * al * (1 - warm); text(ch, cx, y + dy, CLOCK.size, P.off, CLOCK.wt, 'center', 0, 'latin'); g.globalAlpha = a * al * warm; text(ch, cx, y + dy, CLOCK.size, P.head, CLOCK.wt, 'center', 0, 'latin'); };
      g.save(); g.beginPath(); g.rect(cx - w / 2 - 20, y - CLOCK.size * 1.0, w + 40, CLOCK.size * 1.22); g.clip();
      if (o === nw || p <= 0) put(o, 0, 1); else if (p >= 1) put(nw, 0, 1); else { put(o, -H1 * p, 1 - p * .6); put(nw, H1 * (1 - p), .4 + p * .6); }
      g.restore();
    });
    g.shadowColor = 'transparent'; g.shadowBlur = 0; g.globalAlpha = a;
  });
}
// 灯笼的大数字：数的是亮起来的灯笼，自己往上数。（樱花的数字是花下镜头里的四盏大灯笼，在那个镜头里画）
const BIG = {size: 132, wt: 200, y: 1330};
function drawCount(t, C) {                        // 一行：约 + 大数字 + 盏灯笼。整行的右端贴着亮灯的前沿，被它从画面左边外面拉进来，一路拉到右边
  const end = SHOT.b0 - .08; if (t < LIGHT.t0 || t > end) return;
  const fr = clamp((t - LIGHT.t0) / LIGHT.span), n = fr >= 1 ? 3000 : Math.floor(300 * fr) * 10, fx = (fr * W - C.x) * C.z + W / 2, al = clamp((end - t) / .4);
  const uw = measure('盏灯笼', 40, 400, 3, 'cjk'), right = Math.min(fx - 18, W - 60), nr = right - uw - 18, str = n.toLocaleString('en-US'), nw = measure(str, BIG.size, BIG.wt, 2, 'latin');
  g.globalAlpha = al; g.shadowColor = 'rgba(6,4,16,.85)'; g.shadowBlur = 16;
  text('盏灯笼', nr + 18, BIG.y, 40, P.sub, 400, 'left', 3, 'cjk');
  text(str, nr, BIG.y, BIG.size, P.num, BIG.wt, 'right', 2, 'latin');
  text('约', nr - nw - 16, BIG.y, 40, P.sub, 400, 'right', 0, 'cjk');
  g.shadowColor = 'transparent'; g.shadowBlur = 0;
  if (fr < 1) { g.fillStyle = P.num; g.fillRect(fx - 1.5, 4 * C.z + WL, 3, BIG.y - WL - 4 * C.z); }   // 前沿：一根细线，从水边垂到这行字
  g.globalAlpha = 1;
}

// ======== 渲染 ========
function render(t) {
  t = fract(t / T) * T;
  const C = camAt(t), pano = t < SHOT.b0 || t >= SHOT.d0, S = pano ? PANO : t < SHOT.c0 ? BRIDGE_SHOT : CANOPY;
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  g.fillStyle = '#080c24'; g.fillRect(0, 0, W, H);
  onBright = !pano && t >= SHOT.c0;                // 花下这个镜头背景亮，字要更实的影
  S.back(t, C);                                   // 天、月亮、水和水里的倒影
  g.setTransform(1, 0, 0, 1, 0, 0);
  prepTitle(t, C);
  titleReflection(t);
  S.front(t, C);                                  // 岸上的东西、落在水面上的花瓣、空中的花瓣
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
  if (onBright) { g.globalAlpha = .9; g.drawImage(radialSprite([14, 6, 26], 1.1), -520, -260, 1500, 1100); g.globalAlpha = 1; }   // 花下：左上角的花离灯远，暗一些，托住字
  drawBreeze(t);
  if (pano) drawBokeh(t);
  drawTitle(t);
  drawTitlePetals(t);
  drawPlace(t);
  if (NUMBERS) { if (pano) drawClock(t); drawCount(t, C); }
  if (pano) drawMarks(t, C);
}
boot(render);
