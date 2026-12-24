// ======== 字、车票、章。只有「字」这一位改。文字内容在 trip.js，时刻在 plan.js ========
// 对外只有 drawType(t)，其余都收在函数里。字一律不加投影、发光、描边，字后不垫暗带；只有纸做的车票有影子
const drawType = (() => {
  // ---- 地名小字 ----
  // 系列里 NIIGATA 用雾蓝。这里底色有亮有暗，雾蓝在亮底上不够清楚，所以全片都用白，靠字重分主次
  function place(t) {
    let q = 1; for (const [a, b] of QUIET) q = Math.min(q, Math.max(1 - clamp((t - a) / .3), clamp((t - b) / .3)));
    if (q <= 0) return; g.globalAlpha = q;
    const x = 80 + text('NIIGATA', 80, 262, 26, TYPE.text, 600, 'left', 8) + 22;
    const last = PLACES.length - 1; let i = 0; while (i < last && t >= PLACE_AT[i + 1]) i++; const u = t - PLACE_AT[i], left = PLACE_AT[i + 1] - t;
    // 换镜那一刻遮挡物盖满画面：旧的在这之前 .2 秒走完，新的在这之后才来
    const a = Math.min(i ? clamp((u - .08) / .22) : 1, i < last ? clamp((left - .04) / .2) : 1);
    if (a > 0) { g.globalAlpha = a * q; text(PLACES[i], x, 262, 26, TYPE.text, 400, 'left', 4); }
    g.globalAlpha = 1;
  }

  // ---- 片名 ----
  // 一排有厚度的字，立在主体平面上：侧面朝画面中心收进去（一点透视），哪一面朝着光哪一面就亮。
  // 早上的光从右边来，照到哪里字才显出来；夜里是酒店和雪场的灯从下面照上来，灯灭了字就没了。
  // 离开第 0 镜时跟着镜头往左走，被近处掠过的东西挡住带走
  const CW = 900, CH = 290, BX = 20, BY = 150, OX = 76 - BX, OY = 404 - BY;      // 小画布的大小、字在里面的位置、小画布在画面上的位置
  const PX = Math.min(112, Math.floor((800 - 6 * [...TITLE_TEXT].length) / [...TITLE_TEXT].length));
  const DEPTH = .0095, STEPS = 11, VP = [W / 2, H / 2];
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const on = (c, fn) => { const keep = g; g = c.getContext('2d'); g.save(); try { fn(g); } finally { g.restore(); g = keep; } return c; };
  const LOOK = {
    dawn:  {L: [.86, -.5], face: [[255, 250, 243], [246, 226, 214]], hi: [255, 255, 250], lo: [176, 150, 168], side: {hi: [206, 140, 116], mid: [122, 92, 116], lo: [88, 80, 118]}},
    night: {L: [.25, .97], face: [[226, 231, 243], [255, 232, 190]], hi: [255, 248, 222], lo: [150, 158, 190], side: {hi: [168, 118, 84], mid: [88, 80, 104], lo: [54, 62, 100]}},
  };
  const baked = {};
  function bake(name) {
    if (baked[name]) return baked[name];
    const m = on(canvas(CW, CH), () => text(TITLE_TEXT, BX, BY, PX, '#fff', 800, 'left', 6)).getContext('2d').getImageData(0, 0, CW, CH).data;
    const soft = new Float32Array(CW * CH); for (let i = 0; i < soft.length; i++) soft[i] = m[i * 4 + 3] / 255;
    blurF(soft, CW, CH, 1);
    const K = LOOK[name], face = canvas(CW, CH), side = canvas(CW, CH), fx = face.getContext('2d'), sx = side.getContext('2d'), F = fx.createImageData(CW, CH), S = sx.createImageData(CW, CH), top = BY - PX * .86;
    for (let y = 2; y < CH - 2; y++) for (let x = 2; x < CW - 2; x++) {
      const i = y * CW + x, j = i * 4, a = m[j + 3]; if (!a) continue;
      const gx = soft[i - 1] - soft[i + 1], gy = soft[i - CW] - soft[i + CW], n = Math.hypot(gx, gy), d = n > .01 ? (gx * K.L[0] + gy * K.L[1]) / n : 0;      // d：这条边朝着光还是背着光
      const v = clamp((y - top) / PX), e = clamp(n * 1.5) * Math.abs(d) * .8, edge = d > 0 ? K.hi : K.lo, sd = d > 0 ? K.side.hi : K.side.lo;
      for (let c = 0; c < 3; c++) { F.data[j + c] = lerp(lerp(K.face[0][c], K.face[1][c], v), edge[c], e); S.data[j + c] = lerp(K.side.mid[c], sd[c], Math.abs(d)); }
      F.data[j + 3] = S.data[j + 3] = a;
    }
    fx.putImageData(F, 0, 0); sx.putImageData(S, 0, 0); return baked[name] = {face, side};
  }
  // 只有侧面，正面在 title 里再盖上去。dx 是跟着镜头横移了多少；横移时侧面露出的多少跟着变
  let moving = null;
  function solid(name, dx) {
    const b = bake(name), still = Math.abs(dx) < .5; if (still && b.at0) return b.at0;
    const c = on(still ? canvas(CW, CH) : moving = moving || canvas(CW, CH), x => {
      x.clearRect(0, 0, CW, CH);
      for (let k = STEPS; k >= 1; k--) { const s = 1 - DEPTH * k / STEPS, vx = VP[0] - OX - dx, vy = VP[1] - OY; x.setTransform(s, 0, 0, s, vx * (1 - s), vy * (1 - s)); x.drawImage(b.side, 0, 0); }
    });
    if (still) b.at0 = c; return c;
  }
  function subtitle() {
    let x = 80 - OX; const y = 492 - OY, sz = 44;
    SUBTITLE.forEach((s, k) => { if (k) x += text('·', x + 12, y, sz, TYPE.text, 500) + 24; x += text(s, x, y, sz, TYPE.text, 500, 'left', 5) + (k < SUBTITLE.length - 1 ? 2 : 0); });
  }
  let work = null;
  function title(t) {
    const n = TITLE.findIndex(([a, b]) => t >= a && t <= b); if (n < 0) return;
    const [a, b] = TITLE[n], morning = n === 0, i = sceneAt(t); 
    const c = camFor(t), dx = c.k >= 0 ? 0 : -(c.x - SCN[c.i].cam(c.u, c.d)[0]) * kZ(SEAM.plane);                      // 只跟接缝的横移，不跟分镜自己的推拉
    work = work || canvas(CW, CH);
    on(work, x => {
      x.clearRect(0, 0, CW, CH); const look = morning ? 'dawn' : 'night', age = t - a; x.drawImage(bake(look).face, 0, 0);
      if (morning) {
        const warm = .4 * (1 - smoother(ramp(age, .9, 3.2)));                                            // 太阳升起来，字面从橙粉慢慢变白
        x.globalCompositeOperation = 'source-atop'; if (warm > .003) { x.fillStyle = `rgba(255,170,122,${warm})`; x.fillRect(0, 0, CW, CH); }
        x.globalCompositeOperation = 'destination-over'; x.drawImage(solid(look, dx), 0, 0); x.globalCompositeOperation = 'source-over'; subtitle();
        const q = ramp(age, 0, 1.2); if (q < 1) { const f = lerp(CW + 40, -330, ease(q)), m = x.createLinearGradient(f, 0, f + 260, 60); m.addColorStop(0, 'rgba(0,0,0,0)'); m.addColorStop(1, '#000'); x.globalCompositeOperation = 'destination-in'; x.fillStyle = m; x.fillRect(0, 0, CW, CH); }
      } else {
        x.globalCompositeOperation = 'destination-over'; x.drawImage(solid(look, dx), 0, 0); x.globalCompositeOperation = 'source-over'; subtitle();
        const q = ease(ramp(age, 0, .6));
        if (q < 1) { const f = lerp(CH, -300, q), m = x.createLinearGradient(0, f, 0, f + 300); m.addColorStop(0, 'rgba(0,0,0,0)'); m.addColorStop(1, '#000'); x.globalCompositeOperation = 'destination-in'; x.fillStyle = m; x.fillRect(0, 0, CW, CH); }
      }
      if (morning && t > b - .7) { const f = lerp(-330, CW + 40, ease(ramp(t, b - .7, b))), m = x.createLinearGradient(f, 0, f + 260, 60); m.addColorStop(0, 'rgba(0,0,0,0)'); m.addColorStop(1, '#000'); x.globalCompositeOperation = 'destination-in'; x.fillStyle = m; x.fillRect(0, 0, CW, CH); }      // 走的时候光从左到右扫过去，字跟着没
    });
    if (!morning) g.globalAlpha = 1 - ease(ramp(t, b - .45, b));                                        // 灯灭
    g.drawImage(work, OX + dx, OY); g.globalAlpha = 1;
  }

  // ---- 印章：每一站一个符号（STAMPS 在 trip.js 里），样子同旧片：双圈、符号，再抠掉一些点，像印泥没印满 ----
  const stamps = {};
  function stampImg(kind) {
    if (stamps[kind]) return stamps[kind];
    const c = canvas(320, 320), x = c.getContext('2d'), R = 70, ink = '#c0392b';
    x.scale(2, 2); x.translate(80, 80); x.strokeStyle = ink; x.fillStyle = ink; x.lineCap = x.lineJoin = 'round';
    x.lineWidth = 6; x.beginPath(); x.arc(0, 0, R, 0, TAU); x.stroke(); x.lineWidth = 2.5; x.beginPath(); x.arc(0, 0, R - 9, 0, TAU); x.stroke();
    x.scale(1.2, 1.2); x.lineWidth = 5; const P = (...p) => { x.beginPath(); x.moveTo(p[0], p[1]); for (let k = 2; k < p.length; k += 2) x.lineTo(p[k], p[k + 1]); x.stroke(); };
    // 热气：一条竖的波纹，从 y0 往上 34
    const steam = (dx, y0, s) => { x.beginPath(); x.moveTo(dx, y0); x.quadraticCurveTo(dx - 7 * s, y0 - 9 * s, dx, y0 - 17 * s); x.quadraticCurveTo(dx + 7 * s, y0 - 25 * s, dx, y0 - 32 * s); x.stroke(); };
    if (kind === 'bus') { x.beginPath(); x.roundRect(-34, -24, 68, 42, 9); x.stroke(); P(-34, -6, 34, -6); P(-12, -24, -12, -6); P(10, -24, 10, -6); x.beginPath(); x.arc(-18, 22, 7, 0, TAU); x.arc(18, 22, 7, 0, TAU); x.fill(); }
    if (kind === 'meal') { x.translate(0, 5); P(-36, 0, 36, 0); x.beginPath(); x.arc(0, 0, 30, 0, Math.PI); x.stroke(); P(-12, 30, 12, 30); x.beginPath(); x.arc(-4, 0, 17, Math.PI, TAU); x.stroke(); P(6, -8, 30, -35); P(15, -5, 37, -28); x.lineWidth = 3.5; steam(-14, -23, .75); steam(-2, -23, .75); }
    if (kind === 'tea') { x.translate(0, 4); x.beginPath(); x.moveTo(-36, -4); x.lineTo(36, -4); x.quadraticCurveTo(34, 28, 16, 30); x.lineTo(-16, 30); x.quadraticCurveTo(-34, 28, -36, -4); x.stroke(); P(-14, 30, -14, 36, 14, 36, 14, 30); x.lineWidth = 3.5; steam(-14, -13, .9); steam(0, -13, .9); steam(14, -13, .9); }
    if (kind === 'sake') { x.beginPath(); x.moveTo(-14, -42); x.lineTo(-4, -42); x.lineTo(-4, -30); x.quadraticCurveTo(14, -12, 12, 14); x.quadraticCurveTo(10, 36, -9, 36); x.quadraticCurveTo(-28, 36, -30, 14); x.quadraticCurveTo(-32, -12, -14, -30); x.closePath(); x.stroke();
      P(-30, 0, 11, 0); x.beginPath(); x.moveTo(20, 14); x.lineTo(40, 14); x.lineTo(36, 36); x.lineTo(24, 36); x.closePath(); x.stroke(); }
    if (kind === 'shop') { x.translate(0, -4); x.beginPath(); x.moveTo(-30, -14); x.lineTo(30, -14); x.lineTo(34, 38); x.lineTo(-34, 38); x.closePath(); x.stroke(); x.beginPath(); x.arc(0, -14, 15, Math.PI, TAU); x.stroke(); x.lineWidth = 3.5; P(-16, 14, 16, 14); }
    x.setTransform(2, 0, 0, 2, 0, 0); x.globalCompositeOperation = 'destination-out';
    for (let n = 0; n < 260; n++) { x.globalAlpha = .4 + rnd(n, 72) * .6; x.beginPath(); x.arc(rnd(n, 73) * 160, rnd(n, 74) * 160, .6 + rnd(n, 71) * 2.4, 0, TAU); x.fill(); }
    return stamps[kind] = c;
  }

  // ---- 车票：左边票根写钟点，右边写地方和做什么，右端盖这一站的章 ----
  const INK = {name: '#1b2030', line: '#454b5a', stub: '#5a5f6c', rule: 'rgba(27,32,48,.22)', price: '#b23a26'};
  const K = {x: 88, bottom: 1626, pad: 26, stub: 178, name: 54, line: 36, gap: 48, st: 112, price: 58};
  const LAND = .30, HIT = .56, GO = .30;                              // 落定、章碰到纸、收走用多久（秒）
  const REST = [-1.0, .9, -.8, 1.0, -1.0, .8, -.6].map(d => d * Math.PI / 180);
  const textH = i => K.name * .86 + 18 + CARDS[i][2].length * K.gap - 10 + (i === PRICE_ON ? 76 : 0);
  let wide = 0; const cards = {};
  function size(i) {
    if (!wide) wide = Math.ceil(K.stub + K.pad + Math.max(...CARDS.map(([, nm, ls]) => Math.max(measure(nm, K.name, 600, 2), ...ls.map(q => measure(q, K.line, 400, 1.5))))) + 24 + K.st + K.pad);
    return [wide, Math.ceil((i === PRICE_ON ? 16 : K.pad) * 2 + Math.max(98, textH(i)))];
  }
  function shape(w, h, r = 13, cr = 10) {
    const sx = K.stub; g.beginPath(); g.moveTo(cr, 0); g.lineTo(sx - r, 0); g.arc(sx, 0, r, Math.PI, 0, true); g.lineTo(w - cr, 0); g.arcTo(w, 0, w, cr, cr); g.lineTo(w, h - cr); g.arcTo(w, h, w - cr, h, cr);
    g.lineTo(sx + r, h); g.arc(sx, h, r, 0, Math.PI, true); g.lineTo(cr, h); g.arcTo(0, h, 0, h - cr, cr); g.lineTo(0, cr); g.arcTo(0, 0, cr, 0, cr); g.closePath();
  }
  // 票面先按两倍大小画好，之后每帧只贴图。inked：盖过章的那一面
  function card(i, inked) {
    const key = i + (inked ? 'i' : ''); if (cards[key]) return cards[key];
    const [w, h] = size(i), [tm, name, lines] = CARDS[i], [t0, t1] = tm.split(' – ');
    return cards[key] = on(canvas(w * 2, h * 2), x => {
      x.scale(2, 2); shape(w, h); x.clip(); fR(0, 0, w, h, '#efe7d6'); fR(0, 0, K.stub, h, '#e3d6bc');
      x.fillStyle = 'rgba(120,100,70,.14)'; for (let n = 0; n < 50; n++) x.fillRect(rnd(n, i * 5 + 1) * w, rnd(n, i * 5 + 2) * h, 1 + rnd(n, 4) * 5, 1);
      x.fillStyle = 'rgba(90,80,60,.5)'; for (let y = 20; y < h - 16; y += 13) x.fillRect(K.stub - 1, y, 2, 6);
      text(t0, K.stub / 2, h / 2 + 7, 43, INK.name, 600, 'center', 0, 'latin'); text(t1 ? '至 ' + t1 : '出发', K.stub / 2, h / 2 + 48, 28, INK.stub, 400, 'center', t1 ? 1 : 2);
      const tx = K.stub + K.pad; let y = (h - textH(i)) / 2 + K.name * .86;
      text(name, tx, y, K.name, INK.name, 600, 'left', 2); y += 18; lines.forEach(q => { y += K.gap; text(q, tx, y - 10, K.line, INK.line, 400, 'left', 1.5); });
      if (i === PRICE_ON) { const by = y + 62; fR(tx, y + 6, w - tx - K.pad - K.st - 24, 1.5, INK.rule); let px = tx; px += text(PRICE[0].trim(), px, by, K.line, INK.name, 400, 'left', 2) + 12; px += text(PRICE[1], px, by + 1, K.price, INK.price, 600, 'left', 0, 'latin') + 12; text(PRICE[2].trim(), px, by, K.line, INK.name, 400, 'left', 2); }
      if (inked) mark(i, 1, .92);
    });
  }
  function mark(i, k, a) { const [w, h] = size(i), s = K.st * 160 / 152; g.save(); g.globalAlpha *= a; g.globalCompositeOperation = 'multiply'; g.translate(w - K.pad - K.st / 2, h / 2 - (i === PRICE_ON ? 30 : 0)); g.rotate(i % 2 ? .16 : -.12); g.scale(k, k); g.drawImage(stampImg(STAMPS[i]), -s / 2, -s / 2, s, s); g.restore(); }
  // 从画面底下甩上来，越滑越慢；左边先贴住，右边那一头还翘着，随后拍下去。停稳后盖章，章碰到纸的那一刻票一沉。
  // 收的时候右边先被掀起，整张往下抽出画面。全程不淡入淡出：纸不会变透明
  let flex = null;
  function ticket(t, i) {
    const [a, b] = TICKET[i]; if (t < a || t > b) return;
    const [w, h] = size(i), age = t - a, out = ramp(t, b - GO, b), sgn = Math.sign(REST[i]), y0 = K.bottom - h, far = H + 70 - y0;
    const f = 1 - ramp(age, 0, LAND), slide = f * f * f, go = out * out * out;                          // 滑进来由快到停，抽出去由停到快
    let curl = 46 * (age < LAND ? .35 + .65 * f : .35 * Math.pow(1 - ramp(age, LAND, LAND + .1), 2)) + 40 * ease(clamp(out * 2.2));      // 右端翘起多高（像素）
    const u = age - HIT, jolt = u > 0 ? Math.exp(-15 * u) * Math.cos(34 * u) : 0;
    const y = y0 + far * (slide + go) + 5 * jolt, rot = REST[i] + sgn * (.11 * slide - .10 * go) + .006 * jolt;
    const img = card(i, u >= 0), lift = clamp(curl / 46);
    g.save(); g.translate(K.x + w / 2, y + h / 2); g.rotate(rot); g.translate(-w / 2, -h / 2);
    g.shadowColor = `rgba(4,6,14,${(.42 - .16 * lift).toFixed(3)})`; g.shadowBlur = 14 + 26 * lift; g.shadowOffsetY = 6 + 20 * lift;          // 影子跟着纸的实际形状走，弯起来也对
    if (curl < .3) g.drawImage(img, 0, 0, w, h);
    else {                                           // 纸弯着：切成竖条，越靠右抬得越高、离镜头越近；弯上去的那一段受光变亮
      const N = 48, M = 60; flex = flex || canvas(w + 40, 300 + 2 * M);
      on(flex, x => { x.clearRect(0, 0, flex.width, flex.height); 
        for (let k = 0; k < N; k++) { const x0 = Math.round(k * w / N), x1 = Math.round((k + 1) * w / N), s = clamp((k / N - .3) / .7), up = curl * s * s, grow = 1 + up / 900; x.drawImage(img, x0 * 2, 0, (x1 - x0) * 2, h * 2, x0, M + h * (1 - grow) / 2 - up * .35, x1 - x0, h * grow); }
        x.globalCompositeOperation = 'source-atop'; const q = x.createLinearGradient(w * .3, 0, w, 0); q.addColorStop(0, 'rgba(255,252,240,0)'); q.addColorStop(.55, `rgba(90,74,50,${.16 * lift})`); q.addColorStop(1, `rgba(255,252,240,${.3 * lift})`); x.fillStyle = q; x.fillRect(0, 0, w, h + 2 * M);
      });
      g.drawImage(flex, 0, -M);
    }
    g.shadowColor = 'transparent';
    if (u < 0 && u > -.1) { const q = 1 + u / .1; mark(i, 1.5 - .5 * q * q, .35 + .5 * q); }              // 章落下来，越落越快
    g.restore();
  }

  // 第一次画的时候把要用的图全部烘焙好，免得播到一半卡一下
  let ready = false;
  const prepare = () => { ready = true; ['dawn', 'night'].forEach(n => solid(n, 0)); CARDS.forEach((_, i) => { card(i, false); card(i, true); }); };
  return t => { if (!ready) prepare(); title(t); place(t); TICKET.forEach((_, i) => ticket(t, i)); };
})();
