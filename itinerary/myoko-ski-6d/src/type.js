// ======== 字：一站一张票 ========
// 写什么在 trip.js，这里只管长什么样、放哪、什么时候进出。
// 样子照 itinerary/niigata-city-day 的车票（主人点名）：左边票根写几号，右边写地方和做什么，右端盖这一站的章。
// 字都在纸上：地方 54 半粗近黑，说明 36 深灰，日期 Sora 48，价钱朱红；中文思源黑体。画面上不直接写字。只有纸有影子，字没有。
// 位置：默认左上角，第一行顶在 y 120 以下。第 1 镜左上是雪字，票放进「高」的影子里；第 3 镜上面是脸，票放在水上。
// 进：从镜头这边落下，0.22 秒贴住，0.30 秒盖章，票一顿。出：0.2 秒往上抽走；下半边的往下沉。
const drawType = (() => {
  const INK = {name: '#1b2030', line: '#454b5a', stub: '#5a5f6c', rule: 'rgba(27,32,48,.22)', price: '#b23a26'};
  const K = {pad: 26, stub: 178, name: 54, line: 36, gap: 48, st: 112, gut: 24, price: 66}, D = Math.PI / 180;
  const at = i => CUT[i], easeIn2 = x => clamp(x) ** 2;
  const canvas = (w, h, fn) => { const c = document.createElement('canvas'), keep = g; c.width = w; c.height = h; g = c.getContext('2d'); try { fn(g); } finally { g = keep; } return c; };

  // -------- 每张票：[写什么, 左上角 x、y, 大小, 歪几度, 进, 出, 往哪边走]。秒数是全片的 --------
  const [s1, s2, s3, s4, s5, s6, s7, s8] = STOPS, pop = at(7) + 2;          // 年糕鼓起来那一下换成价钱
  const LIST = [
    [TITLE, 80, 104, .85, -.5, at(8) - .5, 3.3, -1],                          // 绕回第一格时已经贴好、盖好
    [s1, 536, 1016, .86, .8, 3.6, 6.4, 1],
    [s2, 80, 124, 1, -.9, at(1) - .35, at(2) - .85, -1],
    [s3, 96, 1200, 1, .8, at(2) - .2, at(3) - 1, 1],
    [s4, 76, 122, 1, -.6, at(3) - .05, at(4) - .82, -1],
    [s5, 80, 104, .94, .6, at(4) - .1, at(4) + 5.35, -1],
    [s6, 80, 124, 1, -.9, at(5) - .1, at(6) - .95, -1],
    [s7, 40, 112, .88, .7, at(6) - .05, at(7) - 1.05, -1],
    [s8, 80, 124, 1, -.8, at(7) - .4, pop - .02, -1],
    [PRICE, 76, 124, .92, .6, pop + .1, at(7) + 8.95, -1],
  ];

  // -------- 印章：双圈、一个符号，抠掉些点，像印泥没印满 --------
  const stamps = {};
  const stamp = kind => stamps[kind] = stamps[kind] || canvas(320, 320, x => {
    const ink = '#c0392b', R = 70; x.scale(2, 2); x.translate(80, 80); x.strokeStyle = x.fillStyle = ink; x.lineCap = x.lineJoin = 'round';
    x.lineWidth = 6; x.beginPath(); x.arc(0, 0, R, 0, TAU); x.stroke(); x.lineWidth = 2.5; x.beginPath(); x.arc(0, 0, R - 9, 0, TAU); x.stroke(); x.scale(1.2, 1.2); x.lineWidth = 5;
    const P = (...p) => { x.beginPath(); x.moveTo(p[0], p[1]); for (let k = 2; k < p.length; k += 2) x.lineTo(p[k], p[k + 1]); x.stroke(); }, steam = (dx, y, s) => { x.beginPath(); x.moveTo(dx, y); x.quadraticCurveTo(dx - 7 * s, y - 9 * s, dx, y - 17 * s); x.quadraticCurveTo(dx + 7 * s, y - 25 * s, dx, y - 32 * s); x.stroke(); };
    if (kind === 'ski') for (const m of [-1, 1]) { x.save(); x.scale(m, 1); x.rotate(.5); x.lineWidth = 8; P(0, 36, 0, -26); x.beginPath(); x.moveTo(0, -26); x.quadraticCurveTo(0, -38, 7, -40); x.stroke(); x.lineWidth = 13; P(0, 0, 0, 7); x.restore(); }
    if (kind === 'night') { x.beginPath(); x.arc(-4, 0, 30, .75, TAU - .75 - .35); x.quadraticCurveTo(-2, 0, -4 + 30 * Math.cos(.75), 30 * Math.sin(.75)); x.closePath(); x.stroke(); for (const [a, b, r] of [[22, -14, 8], [32, 12, 5]]) { P(a - r, b, a + r, b); P(a, b - r, a, b + r); } }
    if (kind === 'bath') { x.beginPath(); x.moveTo(-19, -4); x.bezierCurveTo(-46, 4, -40, 32, 0, 32); x.bezierCurveTo(40, 32, 46, 4, 19, -4); x.stroke(); steam(-14, 14, 1.25); steam(0, 14, 1.5); steam(14, 14, 1.25); }
    if (kind === 'lift') { P(-38, -30, 38, -38); P(0, -34, 0, -6); x.beginPath(); x.moveTo(-26, -6); x.lineTo(26, -6); x.stroke(); P(-26, -6, -26, 20, 26, 20, 26, -6); P(-26, 8, 26, 8); P(-16, 20, -16, 34, -6, 34); P(10, 20, 10, 34, 20, 34); }
    if (kind === 'peak') { P(-40, 26, -10, -20, 4, 0, 14, -12, 40, 26, -40, 26); P(-20, -4, -11, 3, -4, -5, 3, 2); x.beginPath(); x.arc(24, -26, 8, 0, TAU); x.fill(); }
    if (kind === 'tunnel') { x.beginPath(); x.arc(0, 0, 36, Math.PI * .86, Math.PI * 2.14); x.stroke(); x.beginPath(); x.arc(0, 0, 22, Math.PI, TAU); x.stroke(); P(-36, 2, 36, 2); x.lineWidth = 4; P(-24, 14, 24, 14); P(-14, 25, 14, 25); }
    if (kind === 'kimono') { P(-12, -32, -40, -22, -40, 14, -20, 14, -20, 36, 20, 36, 20, 14, 40, 14, 40, -22, 12, -32); P(-12, -32, 6, -2); P(12, -32, -6, -2); P(-20, -2, 20, -2); P(-20, 10, 20, 10); }
    if (kind === 'mochi') { x.beginPath(); x.roundRect(-28, -4, 56, 22, 6); x.stroke(); x.beginPath(); x.moveTo(-18, -4); x.bezierCurveTo(-26, -34, 20, -38, 18, -4); x.stroke(); P(-40, 28, 40, 28); P(-22, 28, -22, 36); P(0, 28, 0, 36); P(22, 28, 22, 36); }
    if (kind === 'bus') { x.beginPath(); x.roundRect(-34, -24, 68, 42, 9); x.stroke(); P(-34, -6, 34, -6); P(-12, -24, -12, -6); P(10, -24, 10, -6); x.beginPath(); x.arc(-18, 22, 7, 0, TAU); x.arc(18, 22, 7, 0, TAU); x.fill(); }
    x.setTransform(2, 0, 0, 2, 0, 0); x.globalCompositeOperation = 'destination-out'; for (let n = 0; n < 260; n++) { x.globalAlpha = .4 + rnd(n, 72) * .6; x.beginPath(); x.arc(rnd(n, 73) * 160, rnd(n, 74) * 160, .6 + rnd(n, 71) * 2.4, 0, TAU); x.fill(); }
  });

  // -------- 票面：按两倍大小画一次存着。量字宽要等字体装好，所以第一次画的时候才做 --------
  const cards = [];
  function shape(w, h, r = 13, c = 10) {
    const s = K.stub; g.beginPath(); g.moveTo(c, 0); g.lineTo(s - r, 0); g.arc(s, 0, r, Math.PI, 0, true); g.lineTo(w - c, 0); g.arcTo(w, 0, w, c, c); g.lineTo(w, h - c); g.arcTo(w, h, w - c, h, c);
    g.lineTo(s + r, h); g.arc(s, h, r, 0, Math.PI, true); g.lineTo(c, h); g.arcTo(0, h, 0, h - c, c); g.lineTo(0, c); g.arcTo(0, 0, c, 0, c); g.closePath();
  }
  function card(i) {
    if (cards[i]) return cards[i];
    const q = LIST[i][0], lines = q.lines || [], big = q.big || K.name, P = q.price, room = q.stamp ? K.gut + K.st : 0;
    const top = P ? K.price * .8 + 28 : big * .86, body = top + (lines.length ? 18 + lines.length * K.gap - 10 : 0);
    const nameW = P ? measure(P[0], K.line, 400, 2) + 14 + measure(P[1], K.price, 600, 0, 'latin') + 14 + measure(P[2], K.line, 400, 2) : measure(q.name, big, 600, 2);
    const w = Math.ceil(K.stub + K.pad + Math.max(nameW, ...lines.map(s => measure(s, K.line, 400, 1.5))) + room + K.pad), h = Math.ceil(Math.max(98, body) + K.pad * 2);
    const img = canvas(w * 2, h * 2, x => {
      x.scale(2, 2); shape(w, h); x.clip(); fR(0, 0, w, h, '#efe7d6'); fR(0, 0, K.stub, h, '#e3d6bc');
      x.fillStyle = 'rgba(120,100,70,.14)'; for (let n = 0; n < 50; n++) x.fillRect(rnd(n, i * 5 + 1) * w, rnd(n, i * 5 + 2) * h, 1 + rnd(n, 4) * 5, 1);
      x.fillStyle = 'rgba(90,80,60,.5)'; for (let y = 20; y < h - 16; y += 13) x.fillRect(K.stub - 1, y, 2, 6);
      text(q.date, K.stub / 2, h / 2 + 8, 48, INK.name, 600, 'center', 0, 'latin'); text(q.sub, K.stub / 2, h / 2 + 48, 28, INK.stub, 400, 'center', 1);
      const tx = K.stub + K.pad; let y = (h - body) / 2 + (P ? K.price * .8 : top);
      if (P) { let X = tx; X += text(P[0], X, y, K.line, INK.name, 400, 'left', 2) + 14; X += text(P[1], X, y, K.price, INK.price, 600, 'left', 0, 'latin') + 14; text(P[2], X, y, K.line, INK.name, 400, 'left', 2); y += 28; fR(tx, y - 4, w - tx - K.pad - room, 1.5, INK.rule); }
      else text(q.name, tx, y, big, INK.name, 600, 'left', 2);
      y += 18; for (const s of lines) { y += K.gap; text(s, tx, y - 10, K.line, INK.line, 400, 'left', 1.5); }
    });
    return cards[i] = {img, w, h, stamp: q.stamp && stamp(q.stamp)};
  }
  function ticket(i, age, left) {
    const [, x0, y0, k, tilt, , , way] = LIST[i], c = card(i), {w, h} = c, sgn = -Math.sign(tilt); let y = y0, rot = tilt, sc = 1, lift = 0, al = clamp(age / .06);
    if (age < .22) { const q = (age / .22) ** 2; rot += 2.5 * sgn * (1 - q); sc = 1 + .1 * (1 - q); lift = 1 - q; }
    else { const u = age - .22; y -= 3 * Math.exp(-10 * u) * Math.abs(Math.sin(16 * u)); rot += sgn * Math.exp(-8 * u) * Math.sin(18 * u); lift = .04 * Math.exp(-10 * u); }
    if (c.stamp && age > .42) y += 5 * Math.exp(-14 * (age - .42)) * Math.sin(30 * (age - .42));
    if (left < .2) { const q = easeIn2(1 - left / .2); y += way * 130 * q; rot += 3 * sgn * q; al *= 1 - q; }
    g.save(); g.globalAlpha = al; g.translate(x0 + w * k / 2, y + h * k / 2); g.rotate(rot * D); g.scale(k * sc, k * sc); g.translate(-w / 2, -h / 2);
    g.shadowColor = `rgba(20,28,60,${(.34 - .14 * lift).toFixed(3)})`; g.shadowBlur = 16 + 30 * lift; g.shadowOffsetY = 7 + 26 * lift; g.drawImage(c.img, 0, 0, w, h); g.shadowColor = 'transparent';
    const s = clamp((age - .3) / .12);
    if (c.stamp && s > 0) { const z = K.st * 160 / 152; g.globalAlpha *= clamp(s * 3) * .92; g.globalCompositeOperation = 'multiply'; g.translate(w - K.pad - K.st / 2, h / 2); g.rotate(i % 2 ? .16 : -.12); const q = 1.45 - .45 * easeOut(s); g.scale(q, q); g.drawImage(c.stamp, -z / 2, -z / 2, z, z); }
    g.restore();
  }
  // 跨过片尾的那张（进在片尾、出在片头）：绕回来以后把时刻往后挪一整圈
  const local = (i, t) => { let [, , , , , a, b] = LIST[i]; if (a > b) { b += T; if (t < a) t += T; } return t >= a && t < b ? [t - a, b - t] : null; };
  const draw = t => LIST.forEach((_, i) => { const m = local(i, t); if (m) ticket(i, ...m); });
  // 此刻哪几张票在画面上：[x, y, 宽, 高]。查有没有压到人用
  draw.boxes = t => LIST.flatMap((q, i) => local(i, t) ? [[q[1], q[2], card(i).w * q[3], card(i).h * q[3]].map(Math.round)] : []);
  draw.list = LIST;
  return draw;
})();
// 直接写在画面上的字占哪几块。现在一块也没有：字都在自己带底色的票上，不用和画面比对比度
function textBoxes() { return []; }
