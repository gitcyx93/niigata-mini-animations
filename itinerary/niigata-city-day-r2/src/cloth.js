// ======== 软的布：布帘、横幅、垂下来的布，还有挂着轻摆的东西。只有转场改，各处都调用它 ========
// cloth(x, y, w, h, o)：一幅布，上边挂死在 (x, y)，往下垂 h。坐标就是当前平面里的坐标（厘米），y 往下为正
//   t 秒；seed 每幅不同；wind 风，-1 到 1，正的往右；lift 掀起几成，0 到 1：布往镜头这边翻、往上折，到六成以上看得见一条暗的背面；cols [暗, 中, 亮] 三个颜色
//   paint(w, h) 布上的字和花纹，以布的左上角为原点画，跟着布一起弯。它只画一次存成图，所以里面不要画随时间变的东西；字不同的布要给不同的 seed
//   lift、wind 可以是数，也可以是函数 时刻 => 几成。给函数，布就会晚半拍跟上，放下以后来回荡几下才停；给数，是多少就摆成多少，没有余荡
// 同一时刻、同样的输入，画出来一定一样，不记上一格。摆多快由布多长决定，和真的一样：长的慢，短的快
// hang(t, seed, len, amp)：挂着的灯笼、招牌、鱼此刻歪多少（弧度）。len 是挂绳到重心多长（厘米），amp 大约最多歪多少
const hang = (t, seed = 0, len = 40, amp = .02) => { const w = Math.sqrt(980 / len), q = seed * 2.399; return amp * (.62 * Math.sin(w * t + q) + .38 * Math.sin(w * .83 * t + q * 1.7 + 1)) * (.7 + .3 * Math.sin(t * .47 + q)); };
const cloth = (() => {
  const J = 10, R = 10, papers = new Map(), num = c => (Array.isArray(c) ? c : c[0] === '#' ? hex(c) : c.match(/[\d.]+/g).map(Number)).slice(0, 3);
  // 有重量的东西被带着走：推它的力是 f(时刻)，自己有固有的快慢 w，慢慢停下。返回最近几格走到哪里，好让下摆去取早一点的那一格
  const DT = 1 / 50, PAST = 150;
  function follow(f, t, w, damp) {
    const o = new Float32Array(PAST + 1); let x = f(t - PAST * DT), v = 0; o[0] = x;
    for (let i = 1; i <= PAST; i++) { v += (w * w * (f(t - (PAST - i) * DT) - x) - 2 * damp * w * v) * DT; x += v * DT; o[i] = x; }
    return lag => { const p = clamp(PAST - lag / DT, 0, PAST - .001), i = Math.floor(p); return lerp(o[i], o[i + 1], p - i); };
  }
  // 字和花纹先平着画好。按现在有多大，存大中小几张；顺便记下哪几格是空的
  function paper(paint, w, h, seed, px) {
    const sc = Math.min(Math.pow(2, Math.round(Math.log2(Math.max(.5, px)) + .2)), 1400 / Math.max(w, h)), key = [seed, w.toFixed(1), h.toFixed(1), sc.toFixed(2), paint].join('|'); let p = papers.get(key); if (p) return p;
    const keep = g, mk = (a, b) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(a)); c.height = Math.max(1, Math.ceil(b)); return c; }, c = mk(w * sc, h * sc), m = mk(48, 32);
    g = c.getContext('2d'); g.scale(c.width / w, c.height / h); try { paint(w, h); } finally { g = keep; }
    const q = m.getContext('2d'); q.drawImage(c, 0, 0, 48, 32); const d = q.getImageData(0, 0, 48, 32).data;
    const any = (u0, u1, v0, v1) => { for (let y = Math.floor(v0 * 32); y < Math.ceil(v1 * 32); y++) for (let x = Math.floor(u0 * 48); x < Math.ceil(u1 * 48); x++) if (d[(y * 48 + x) * 4 + 3]) return true; return false; };
    p = {c, any}; papers.set(key, p); return p;
  }
  return function (x, y, w, h, {t = 0, seed = 0, wind = .2, lift = 0, cols = ['#1b2b5c', '#22386f', '#33508f'], paint} = {}) {
    const m = g.getTransform(), px = Math.hypot(m.a, m.b), wide = w * px; if (wide < 1) return;
    { const M = h * .4 * px, l = m.a * x + m.c * y + m.e, tp = m.b * x + m.d * y + m.f; if (!m.b && (l + wide < -M || l > g.canvas.width + M || tp + h * px * 1.1 < 0 || tp - M > g.canvas.height)) return; }      // 不在画面里
    const W0 = Math.sqrt(1470 / h), late = .26 / W0 * 2, q = seed * 2.399 + 1;                                          // 一块垂着的布摆一个来回：长 70 厘米约 1.4 秒
    const up = typeof lift === 'function' ? follow(lift, t, W0 * 1.25, .2) : () => lift, blow = typeof wind === 'function' ? follow(wind, t, W0, .3) : () => wind;
    const N = Math.round(clamp(wide / 14, 12, 28)), P = [];                                                              // P[列][行]：布上每个点到了哪里
    const n = Math.max(1.2, w / 20), wn = blow(0), sway = (a, u) => { const s = t - a - u * .16; return .62 * Math.sin(W0 * s + q) + .38 * Math.sin(W0 * .71 * s + q * 1.7); }, gust = .65 + .35 * Math.sin(t * .8 + q);
    const row = []; for (let j = 0; j <= J; j++) { const v = j / J, b = blow(late * v); row.push({v, up: up(late * v), side: b * .15, amp: (.014 + .06 * Math.abs(b)) * gust}); }
    const fold = u => TAU * n * u + q * 3 + .5 * Math.sin(TAU * .8 * u + q) + .55 * Math.sin(t * .9 + q) + 1.5 * sway(late, u) * (.25 + Math.abs(wn)) + 5 * wn * .3;       // 褶在布上的位置，跟着摆动慢慢移
    // 掀起：越往下折得越多，折过头的那一截（第 F 行往下）往回翻上来，看见的是背面
    for (const o of row) { o.L = 1.05 * Math.tanh(o.up * 1.35) / Math.tanh(1.35) * (o.up < 0 ? .5 : 1); o.th = o.L * (.75 + 1.6 * o.v * o.v); } let F = J; while (F > 1 && Math.cos(row[F].th) < 0) F--;
    const flat = 1 - .6 * clamp(Math.abs(row[J].L));
    for (let i = 0; i <= N; i++) {
      const u = i / N, f = fold(u), c = [[x + u * w, y]], edge = 1.02 - .07 * (2 * u - 1) * (2 * u - 1); let X = 0, Y = 0, Zz = 0;
      for (let j = 1; j <= J; j++) { const r = row[j], free = .35 + .65 * r.v, th = r.th * edge + .05 * Math.sin(f * .5 + W0 * (t - late * r.v)) * r.v * flat, a = (r.side + r.amp * sway(late * r.v, u)) * free * 1.4, d = h / J;
        X += d * Math.sin(a); Y += d * Math.cos(th) * Math.cos(a); Zz += d * Math.sin(th);
        const s = 1 / (1 - clamp(Zz, -60, 110) / 440), wave = r.v * r.v * flat; c.push([x + w / 2 + ((u - .5) * w * (1 - .025 * r.v) + X + .018 * w * Math.cos(f) * r.v) * s, y + Y + (.011 * Math.sin(f) + .006 * Math.sin(f * .37 + q)) * Math.min(h, 1.8 * w) * wave]); }
      P.push(c);
    }
    const E = (i, j) => P[clamp(i, 0, N)][j], along = (j, i0, i1) => { const d = i1 > i0 ? 1 : -1; g.lineTo(...E(i0, j)); for (let i = i0 + d; i !== i1; i += d) { const a = E(i, j), b = E(i + d, j); g.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); } g.lineTo(...E(i1, j)); };
    const sheet = (a, b) => { g.beginPath(); g.moveTo(...E(0, a)); if (a) along(a, 0, N); else g.lineTo(...E(N, 0)); for (let j = a + 1; j <= b; j++) g.lineTo(...E(N, j)); along(b, N, 0); for (let j = b - 1; j > a; j--) g.lineTo(...E(0, j)); g.closePath(); }, shape = () => sheet(0, F);
    const [c0, c1, c2] = cols.map(num), dusk = clamp(row[J].L) * .22;
    // 褶子的明暗：一道横着的渐变，顺着布此刻歪的方向斜过去。向光的一面亮，褶子里暗；暗的那层等字画完再压，字也跟着褶子走明暗
    const mid = P[N >> 1], dx = mid[F][0] - mid[0][0], dy = Math.max(1, mid[F][1] - y), len = Math.hypot(dx, dy), ax = dy / len, ay = -dx / len, on = c => (c[F >> 1][0] - x) * ax + (c[F >> 1][1] - y) * ay, a0 = on(P[0]), a1 = Math.max(a0 + .01, on(P[N]));
    const tone = i => { const f = fold(i / N) + .6; return Math.sin(f) * (.75 + .25 * Math.sin(f * .41 + q)); };
    const folds = col => { const l = g.createLinearGradient(x + ax * a0, y + ay * a0, x + ax * a1, y + ay * a1); for (let i = 0; i <= N; i++) l.addColorStop(clamp((on(P[i]) - a0) / (a1 - a0)), col(tone(i))); return l; };
    const light = v => clamp(v * .5 + .4) * (1 - dusk), dark = v => clamp(.25 - v) * .5 + dusk;
    shape(); g.fillStyle = folds(paint ? v => mixc(c1, c2, light(v)) : v => mixc([0, 1, 2].map(o => lerp(c1[o], c2[o], light(v))), c0, dark(v))); g.fill();
    if (paint) { const p = paper(paint, w, h, seed, px), M = 8, iw = p.c.width, ih = p.c.height, at = (a, b) => { const f = b * J, j = Math.min(J - 1, Math.floor(f)), k = Math.min(N - 1, Math.floor(a * N)), e = a * N - k, L = P[k], Q = P[k + 1], l = f - j; return [0, 1].map(o => lerp(lerp(L[j][o], L[j + 1][o], l), lerp(Q[j][o], Q[j + 1][o], l), e)); };
      g.save(); if (F < J) { shape(); g.clip(); }
      for (let a = 0; a < M; a++) for (let b = 0; b < F; b++) { const u0 = a / M, u1 = (a + 1) / M, v0 = b / R, v1 = (b + 1) / R; if (!p.any(u0, u1, v0, v1)) continue; const A = at(u0, v0), B1 = at(u1, v0), C = at(u0, v1), D = at(u1, v1), sw = iw / M, sh = ih / R;
        g.save(); g.transform((B1[0] - A[0] + D[0] - C[0]) / 2 / sw, (B1[1] - A[1] + D[1] - C[1]) / 2 / sw, (C[0] - A[0] + D[0] - B1[0]) / 2 / sh, (C[1] - A[1] + D[1] - B1[1]) / 2 / sh, A[0], A[1]); const o1 = .5 * iw / w / px, ex = Math.min(o1, iw - (a + 1) * sw), ey = Math.min(o1, ih - (b + 1) * sh); g.drawImage(p.c, a * sw, b * sh, sw + ex, sh + ey, 0, 0, sw + ex, sh + ey); g.restore(); } g.restore(); }
    if (paint) { shape(); g.fillStyle = folds(v => `rgba(${c0},${dark(v).toFixed(3)})`); g.fill(); }
    // 上边一道压着的影子，下边一道缝边
    const k = g.createLinearGradient(0, y, 0, y + h * .3); k.addColorStop(0, `rgba(${c0},.55)`); k.addColorStop(1, `rgba(${c0},0)`); shape(); g.fillStyle = k; g.fill();
    if (F < J) { sheet(F, J); const e = mid[J][1], b = mid[F][1], l = g.createLinearGradient(0, e, 0, Math.max(e + .1, b)), back = c0.map(v => v * .8); l.addColorStop(0, mixc(back, c1, .45)); l.addColorStop(1, mixc(back, [0, 0, 0], .15)); g.fillStyle = l; g.fill(); }
    const hem = F < J ? -Math.min(.012 * h, Math.max(0, mid[F][1] - mid[J][1]) * .4) : .014 * h; g.beginPath(); for (let i = 0; i <= N; i++) { const p = E(i, J); if (!i) g.moveTo(p[0], p[1] - hem); else { const q = E(i + 1, J); g.quadraticCurveTo(p[0], p[1] - hem, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2 - hem); } } g.strokeStyle = F < J ? `rgba(${c2},.35)` : `rgba(${c0},.6)`; g.lineWidth = Math.max(.5 / px, .008 * h); g.stroke();
  };
})();
