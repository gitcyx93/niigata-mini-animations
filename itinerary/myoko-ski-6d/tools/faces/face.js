// 主角的头：一套三维的头骨和五官位置，转到哪个角度都是同一个人。
// 用法（分镜里）：HEROINE.head('A', {yaw, pitch, roll, k, …, light, hair, hat, towel})，画之前先 g.translate / g.scale 到头的位置。
// 单位：脸颊半宽约 90；原点在两耳中间；x 右 y 下 z 朝脸的正前方。yaw 正 = 转向画面右，pitch 正 = 低头，roll 正 = 顺时针歪。
// 表情都是连续的数：k 笑（0 平静 1 大笑）、eye 眼睁多少（0 闭 1 睁）、mouth 嘴张多少（0 到 1）、look [左右, 上下] 眼珠看哪。
// 只用 core.js / palette.js / series.js 里已有的全局：g PAL hex clamp lerp rnd TAU
const HEROINE = (() => {
  const C = c => Array.isArray(c) ? c : hex(PAL[c] || c).slice(0, 3), M = (a, b, k) => { a = C(a); b = C(b); return [0, 1, 2].map(i => a[i] + (b[i] - a[i]) * k); }, css = (c, a = 1) => `rgba(${C(c).map(Math.round)},${a})`;
  const keep = {}, once = (k, f) => keep[k] || (keep[k] = f()), D = Math.PI / 180;

  // ======== 三个人 ========
  // sec：从头顶到下巴一圈圈的 [y, 半宽, 朝前多厚, 朝后多厚]。ex ey ew eh 眼的位置和大小；lid 眼皮；by 眉；ny nw 鼻；my mw 嘴；lip 唇厚
  const PEOPLE = {
    // A 圆脸，短下巴，单眼皮圆眼，齐下巴短发、薄刘海
    A: {sec: [[-132, 6, 10, 14], [-122, 46, 46, 58], [-100, 76, 74, 92], [-62, 92, 88, 108], [-20, 93, 92, 110], [16, 93, 90, 98], [44, 88, 88, 62], [70, 74, 86, 22], [93, 51, 82, 8], [109, 34, 76, 5], [119, 13, 66, 3]],
      ex: 36, ey: 7, ew: 16.6, eh: 8.7, lid: 'mono', tilt: 0, iris: 8.9, by: -23, bw: 18, bt: 7.4, ba: 2, ny: 46, nw: 12.5, my: 75, mw: 19, lip: 4.6, blush: .5, hair: 'bob'},
    // B 鹅蛋脸，内双，眉有一点弯，嘴宽、笑起来有酒窝，中分、两条松辫子
    B: {sec: [[-134, 6, 10, 14], [-124, 45, 46, 58], [-102, 73, 74, 92], [-62, 86, 88, 106], [-20, 88, 92, 108], [16, 87, 90, 96], [46, 80, 88, 60], [71, 65, 86, 20], [92, 44, 83, 8], [109, 33, 77, 5], [118, 13, 66, 3]],
      ex: 36, ey: 11, ew: 17.5, eh: 9.8, lid: 'inner', tilt: 0, iris: 9.6, by: -23, bw: 19, bt: 5.6, ba: 2.4, ny: 46, nw: 11.5, my: 74, mw: 21, lip: 4.4, dimple: 1, blush: .4, hair: 'braids'},
    // C 脸略长，颧骨柔和，眼长一点、单眼皮，平眉，唇厚一点，眼下一颗痣，侧分锁骨发，一边别到耳后
    C: {sec: [[-138, 6, 10, 14], [-127, 44, 46, 58], [-104, 71, 74, 92], [-62, 83, 88, 106], [-20, 85, 92, 108], [18, 85, 90, 96], [50, 78, 88, 58], [78, 65, 87, 18], [100, 46, 84, 8], [117, 35, 78, 5], [126, 14, 66, 3]],
      ex: 37, ey: 12, ew: 19, eh: 8.6, lid: 'mono', tilt: 0, iris: 9.2, by: -21, bw: 21, bt: 6.6, ba: .5, ny: 51, nw: 12.5, my: 80, mw: 18, lip: 6.2, mole: 1, blush: .35, hair: 'long'},
  };

  // ======== 光 ========  skin/hair 从亮到暗四档；from 亮的一侧（-1 画面左，1 右，0 从下往上）
  const LIGHT = {
    sun: () => ({from: -1, skin: [M(M('skin', 'paper', .62), 'rose', .04), M(M('skin', 'paper', .34), 'rose', .08), M(M('skin', 'rose', .32), 'dusk', .17), M(M('rose', 'dusk', .42), 'skinSh', .3)], hair: [M('cloth2', 'skin', .22), M('clothSh', 'skinSh', .2), M('clothSh', 'skinSh', .07), M('clothSh', 'night', .5)], hat: [C('paper'), M('paper', 'sh1', .35), M('sh1', 'dusk', .32), M('sh3', 'dusk', .4)], coat: [M('hero', 'heroHi', .4), C('hero'), M('hero', 'heroSh', .62), M(M('heroSh', 'hero', .12), 'eve', .34)], blush: M('rose', 'verm', .18)}),
    fire: () => ({from: 0, skin: [M(M('skin', 'paper', .45), 'emberHi', .4), M(M('skin', 'emberHi', .42), 'paper', .14), M(M('skin', 'rose', .5), 'wist', .26), M(M('rose', 'wist', .46), 'eve2', .16)], hair: [M(M('clothSh', 'lampO', .32), 'skinSh', .25), M('clothSh', 'skinSh', .2), M('clothSh', 'eve2', .4), M('eve2', 'night', .7)], hat: [M('paper', 'emberHi', .3), M(M('paper', 'emberHi', .42), 'skin', .3), M(M(M('sh2', 'sh3', .3), 'cloth2', .42), 'skin', .2), M('sh3', 'cloth2', .45)], coat: [M(M('hero', 'heroHi', .3), 'lampO', .08), M('hero', 'heroSh', .4), M(M('hero', 'heroSh', .75), 'eve', .3), M(M('heroSh', 'hero', .1), 'eve2', .46)], blush: M('rose', 'ember', .3)}),
    lamp: () => ({from: -1, skin: [M(M('skin', 'paper', .52), 'amber', .1), M(M('skin', 'paper', .22), 'amber', .1), M(M('skin', 'rose', .3), 'wist', .13), M(M('rose', 'wist', .34), 'clothSh', .22)], hair: [M(M('cloth2', 'amber', .35), 'skinSh', .3), M('clothSh', 'skinSh', .2), M('clothSh', 'skinSh', .05), M('clothSh', 'water', .55)], hat: [M('paper', 'amber', .07), M(M('sh1', 'skin', .5), 'paper', .2), M('sh3', 'skinSh', .5), M('clothSh', 'skinSh', .5)], coat: [C('hero'), C('hero'), C('heroSh'), C('heroSh')], blush: M('rose', 'verm', .24)}),
  };

  // ======== 笔 ========
  let GS = 1, FINE = true, LW = 1;                                                              // 颗粒大小跟着缩放走；小脸不要颗粒、线加粗
  const loop = (p, shut = true) => { const q = new Path2D(), n = p.length, P = i => shut ? p[(i + n) % n] : p[clamp(i, 0, n - 1)]; q.moveTo(p[0][0], p[0][1]); for (let i = 0; i < (shut ? n : n - 1); i++) { const a = P(i - 1), b = P(i), c = P(i + 1), d = P(i + 2); q.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]); } if (shut) q.closePath(); return q; };
  const speck = c => { const p = once('sp' + c, () => { const k = document.createElement('canvas'); k.width = k.height = 128; const x = k.getContext('2d'); x.fillStyle = c; for (let i = 0; i < 5200; i++) x.fillRect(rnd(i, 1) * 128 | 0, rnd(i, 2) * 128 | 0, 1.7, 1.7); return x.createPattern(k, 'repeat'); }); p.setTransform(new DOMMatrix().scale(GS)); return p; };
  const tone = (p, c, w = 9, a = 1) => { c = css(c); const q = p instanceof Path2D ? p : loop(p); g.save(); g.globalAlpha *= a; g.fillStyle = c; g.fill(q); if (FINE) { g.strokeStyle = speck(c); g.lineWidth = w; g.lineJoin = 'round'; g.stroke(q); } g.restore(); };
  const form = (p, c, fn) => { const q = p instanceof Path2D ? p : loop(p); g.save(); g.fillStyle = css(c); g.fill(q); g.clip(q); fn && fn(); g.restore(); };
  function ink(p, c, w, a = 1, ends = .2) {                                                     // 一笔，两头细
    const n = 16, L = [], R = [], P = u => { const f = u * (p.length - 1), i = Math.min(p.length - 2, f | 0), t = f - i, A = p[Math.max(0, i - 1)], B = p[i], E = p[i + 1], F = p[Math.min(p.length - 1, i + 2)]; return [0, 1].map(k => .5 * (2 * B[k] + (E[k] - A[k]) * t + (2 * A[k] - 5 * B[k] + 4 * E[k] - F[k]) * t * t + (3 * B[k] - A[k] - 3 * E[k] + F[k]) * t * t * t)); }; w *= LW;
    for (let i = 0; i <= n; i++) { const u = i / n, q = P(u), r = P(Math.min(1, u + .02)), s = P(Math.max(0, u - .02)), l = Math.hypot(r[0] - s[0], r[1] - s[1]) || 1, h = w / 2 * (ends + (1 - ends) * Math.sin(Math.PI * clamp(u * .92 + .04))); L.push([q[0] - (r[1] - s[1]) / l * h, q[1] + (r[0] - s[0]) / l * h]); R.unshift([q[0] + (r[1] - s[1]) / l * h, q[1] - (r[0] - s[0]) / l * h]); }
    g.save(); g.globalAlpha *= a; g.fillStyle = css(c); g.beginPath(); [...L, ...R].forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.fill(); g.restore();
  }
  // 一绺头发：根上宽、梢上尖
  const lock = (p, w, c, tip = .06) => { const n = p.length - 1, L = [], R = []; p.forEach((q, i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(n, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, h = w / 2 * Math.max(tip, Math.pow(1 - i / n, .6)); L.push([q[0] - (b[1] - a[1]) / l * h, q[1] + (b[0] - a[0]) / l * h]); R.unshift([q[0] + (b[1] - a[1]) / l * h, q[1] - (b[0] - a[0]) / l * h]); }); form([...L, ...R], c); };
  const hull = P => { P = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]); const X = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), half = Q => { const s = []; for (const p of Q) { while (s.length > 1 && X(s[s.length - 2], s[s.length - 1], p) <= 0) s.pop(); s.push(p); } s.pop(); return s; }; return [...half(P), ...half(P.slice().reverse())]; };
  // 把一圈点均匀重取，磨掉折角
  const round = (p, n = 34) => { const m = p.length, d = [0]; for (let i = 0; i < m; i++) { const a = p[i], b = p[(i + 1) % m]; d.push(d[i] + Math.hypot(b[0] - a[0], b[1] - a[1])); } let j = 0; return Array.from({length: n}, (_, i) => { const t = d[m] * i / n; while (d[j + 1] < t) j++; const a = p[j], b = p[(j + 1) % m], k = (t - d[j]) / (d[j + 1] - d[j] || 1); return [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]; }); };
  const poly = p => { const q = new Path2D(); p.forEach((a, i) => i ? q.lineTo(a[0], a[1]) : q.moveTo(a[0], a[1])); q.closePath(); return q; };

  // ======== 骨架 ========
  // 下颌越往下，那一圈的中心越往前：下巴长在脸中线上，头转它也跟着转
  const fwd = y => { const t = clamp((y - 34) / 66); return 46 * t * t * (3 - 2 * t); }, flat = y => 1 - .15 * clamp((y + 30) / 60);
  function rig(F, yaw, pitch) {
    const T = F.sec, cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    const at = y => { let i = 0; while (i < T.length - 2 && y > T[i + 1][0]) i++; const A = T[Math.max(0, i - 1)], B = T[i], E = T[i + 1], G = T[Math.min(T.length - 1, i + 2)], t = clamp((y - B[0]) / (E[0] - B[0])), h = E[0] - B[0], r = [0]; for (let k = 1; k < 4; k++) { const m = (E[k] - A[k]) / (E[0] - A[0] || 1) * h, n = (G[k] - B[k]) / (G[0] - B[0] || 1) * h, t2 = t * t, t3 = t2 * t; r[k] = Math.max(1, (2 * t3 - 3 * t2 + 1) * B[k] + (t3 - 2 * t2 + t) * m + (3 * t2 - 2 * t3) * E[k] + (t3 - t2) * n); } return r; };
    const pr = (x, y, z) => { const X = x * cy + z * sy, Z = z * cy - x * sy; return [X, y * cp + Z * sp, Z * cp - y * sp]; };
    // 脸上的点：x 左右、y 上下，贴着脸面；out 往外鼓多少
    const at2 = (x, y, out = 0) => { const [, w, f0] = at(y), z = fwd(y), f = f0 * flat(y) - z, q = clamp(Math.abs(x) / w, 0, .995); return pr(x, y, z + f * Math.pow(1 - Math.pow(q, 2.35), 1 / 2.35) + out); };
    // 绕头一圈的点：a 方位角（0 正前，90 画面右边那只耳朵），s 放大几倍（头发、帽子的厚度）。转到背面的收到轮廓上
    const lim = a => clamp(a, -89 - yaw / D, 89 - yaw / D), az = (a, y, s = 1, free) => { if (!free) a = lim(a); const [, w, f, b] = at(clamp(y, T[0][0], T[T.length - 1][0])), r = a * D, c = Math.cos(r); return pr(Math.sin(r) * w * s, y, fwd(y) + c * (c > 0 ? f * flat(y) - fwd(y) : b) * s); };
    const wrap = (y0, y1, s, wid = 0) => { const P = []; for (let j = 0; j <= 26; j++) for (let i = 0; i < 40; i++) { const y = lerp(y0, y1, j / 26); P.push(az(i * 9 - 180, y, typeof s === 'function' ? s(y) : s, 1)); } return round(hull(P)); };
    return {F, yaw, pitch, at, pr, P: at2, az, lim, wrap, top: T[0][0], chin: T[T.length - 1][0]};
  }

  // ======== 五官 ========
  function eyes(R, o, S, INK) {
    const F = R.F, k = o.k, op = o.eye, sm = clamp(k * 1.15), H = F.eh, W0 = F.ew, [lx, ly] = o.look;
    for (const s of [-1, 1]) {
      const E = (t, v) => R.P(s * (F.ex + t * W0), F.ey + v - F.tilt * t, 1), n = 12, T = Array.from({length: n + 1}, (_, i) => i / n * 2 - 1);
      const up = t => { const b = 1 - Math.pow(Math.abs(t), 2.2), open = -H * b + 1.6 * t * t, rest = 5.2 * (1 - t * t) + 1, arc = -8.5 * (1 - Math.pow(Math.abs(t), 1.9)) + 5; return lerp(lerp(rest, arc, sm), open, op); };
      const lo = t => lerp(up(t), lerp(H * .62, H * .5, sm) * (1 - Math.pow(Math.abs(t), 2.6)) + 1.6 * t * t, clamp(op * 1.6));
      const U = T.map(t => E(t, up(t))), L = T.map(t => E(t, lo(t)));
      if (op > .06) form(poly([...U, ...L.slice().reverse()]), M(M('paper', S[2], .24), S[1], .12), () => {
        const c = E(lx * .34 * s, -1.2 + ly * 5), e = E(lx * .34 * s + .3, -1.2 + ly * 5), sq = clamp(Math.hypot(e[0] - c[0], e[1] - c[1]) / (W0 * .3), .45, 1), r = F.iris * (FINE ? 1 : 1.1);
        g.fillStyle = css(INK); g.beginPath(); g.ellipse(c[0], c[1], r * sq, r, 0, 0, TAU); g.fill();
        if (FINE) { g.fillStyle = css(M('bark', 'skinSh', .45), .5); g.beginPath(); g.ellipse(c[0], c[1] + r * .42, r * sq * .6, r * .38, 0, 0, TAU); g.fill(); g.fillStyle = css('paper'); g.beginPath(); g.arc(c[0] - 3.2 * sq, c[1] - 3.6, 2.3, 0, TAU); g.fill(); }
      });
      ink(U, INK, lerp(4.2, 4.6, op), 1, .3);
      if (!FINE) continue;
      if (F.lid === 'inner' && op > .3) ink(T.filter(t => t > -.55).map(t => E(t, up(t) - 4.4 - 1.2 * t)), S[3], 1.9, .75 * op);
      if (F.lid === 'mono' && op > .3) ink([-.2, .3, .75].map(t => E(t, up(t) - 7.5)), S[2], 2.4, .45 * op);
      if (sm > .25) ink([-.7, 0, .7].map(t => E(t, lo(t) + 6 - 1.6 * t * t)), S[2], 2.6, .75 * sm);                     // 笑的时候下眼皮鼓一点
    }
  }
  function features(R, o, L) {
    const F = R.F, S = L.skin, k = o.k, INK = M('clothSh', 'skinSh', .1), BR = M(M('clothSh', 'skinSh', .32), S[2], .12), sd = L.from || (R.yaw > 0 ? -1 : 1);
    // 腮红：只在颧骨上一点
    g.save(); g.clip(loop(R.wrap(-70, R.chin, 1))); for (const s of [-1, 1]) { const n = FINE ? 520 : 0, B = F.blush * (o.flush || 1); g.fillStyle = css(L.blush, .12 * B); for (const q of [1, .8, .6, .4]) g.fill(loop(Array.from({length: 12}, (_, i) => { const a = i / 12 * TAU; return R.P(s * (F.ex + 12 + Math.cos(a) * 27 * q), F.ey + 27 - 3 * k + Math.sin(a) * 16 * q); }))); g.fillStyle = css(L.blush, .4 * B); for (let i = 0; i < n; i++) { const a = rnd(i, s + 4) * TAU, q = (rnd(i, s + 7) + rnd(i, s + 9) + rnd(i, s + 13)) / 1.9, p = R.P(s * (F.ex + 12 + Math.cos(a) * 30 * q), F.ey + 27 - 3 * k + Math.sin(a) * 18 * q); g.fillRect(p[0], p[1], 2.2 * GS, 2.2 * GS); } }
    g.restore();
    // 鼻：鼻梁不画，鼻头小而圆，鼻底一点影
    const N = (x, y, z = 9) => R.P(x, F.ny + y, z); { const w = F.nw, d = -(L.from || 0); if (FINE) { if (d) tone([N(d * 2, -9, 9), N(d * w * .55, -6, 7), N(d * w * .95, 1, 3), N(d * w * .8, 6, 4), N(d * 3, 6, 8)], S[2], 4, .55); g.fillStyle = css(S[0], .9); g.beginPath(); const h = N(-d * 2.5, -3.5, 11); g.ellipse(h[0], h[1], 4.2, 3.2, 0, 0, TAU); g.fill(); }
      const U = [N(-w * .62, 4.4, 5), N(-w * .25, 6.4, 9), N(0, 7.2, 10), N(w * .25, 6.4, 9), N(w * .62, 4.4, 5), N(w * .34, 8.8, 7), N(0, 10, 7), N(-w * .34, 8.8, 7)]; if (FINE) { tone(U, S[2], 3, .8); ink([N(-w * .4, 7.4, 8), N(0, 8.8, 9), N(w * .4, 7.4, 8)], M(S[2], S[3], .6), 2, .7); { const s = R.yaw > 0 ? -1 : 1; ink([N(s * w * .8, -1, 4), N(s * w * .96, 2.8, 2), N(s * w * .78, 6, 3)], S[2], 2.2, .65); } } else form(U, M(S[2], S[3], .5)); }
    // 眉：平、软
    for (const s of [-1, 1]) { const E = (t, v) => R.P(s * (F.ex + 2 + t * F.bw), F.by + v - 4 * k - (o.brow || 0), 2), p = [E(-1, -.4), E(-.35, -F.ba * .8), E(.35, -F.ba), E(1.05, 3)]; ink(p, BR, F.bt, .9, .3); }
    eyes(R, o, S, INK);
    // 嘴：左右对称。上唇、下唇各一点颜色
    { const m = o.mouth, w = F.mw * (1 + .42 * k) * (1 - .2 * m * (1 - k)), cr = 1 - 17 * Math.sqrt(k) + 5.5 * k, gap = m * lerp(9, 18.5, k), n = 14, T = Array.from({length: n + 1}, (_, i) => i / n * 2 - 1), Q = (t, v) => R.P(t * w, F.my + v - 1.5 * k, 3), u = t => cr * Math.pow(Math.abs(t), 2), d = t => u(t) + gap * (1 - Math.pow(Math.abs(t), 2.9)), LIP = M(M('rose', 'skinSh', .42), 'verm', .16), LU = M(LIP, S[3], .3), th = F.lip * (1 - .25 * k);
      const cup = t => th * (1 - Math.pow(Math.abs(t), 1.6)) * (1 - .22 * Math.exp(-(((t) / .16) ** 2)));
      if (m > .04) form(poly([...T.map(t => Q(t, u(t))), ...T.slice().reverse().map(t => Q(t, d(t)))]), M(M('verm', 'clothSh', .62), 'skinSh', .18), () => {
        const tk = clamp(k * 2 - .3) * clamp(m * 3); if (tk > 0) form(poly([...T.map(t => Q(t, u(t) - 1)), ...T.slice().reverse().map(t => Q(t, u(t) + gap * .42 * tk * (1 - Math.pow(Math.abs(t), 4))))]), M('paper', S[1], .12));
        if (FINE && gap > 9) { const c = Q(0, d(0) + 1); g.fillStyle = css(M('rose', 'verm', .35)); g.beginPath(); g.ellipse(c[0], c[1], w * .5, gap * .3, 0, 0, TAU); g.fill(); } });
      const X = T.filter(t => Math.abs(t) < .97); form(poly([...X.map(t => Q(t, u(t) - cup(t))), ...X.slice().reverse().map(t => Q(t, u(t) + .6))]), LU); form(poly([...X.filter(t => Math.abs(t) < .82).map(t => Q(t, d(t) - .3)), ...X.filter(t => Math.abs(t) < .82).reverse().map(t => Q(t, d(t) + th * 1.25 * (1 - Math.pow(Math.abs(t) / .84, 2))))]), LIP);
      if (m <= .04) ink(T.map(t => Q(t * 1.04, u(t))), M(LIP, INK, .55), FINE ? 2.6 : 3.4, 1, .4);
      if (FINE) { for (const s of [-1, 1]) { ink([Q(s * 1.02, cr + 1.5), Q(s * 1.12, cr - 1), Q(s * 1.15, cr - 5)], S[2], 2.4, .5 + .4 * k); if (F.dimple && k > .12) ink([Q(s * 1.42, cr - 6), Q(s * 1.52, cr), Q(s * 1.42, cr + 6)], S[2], 3.6, clamp(k * 1.6)); } ink([Q(-.42, d(0) + th * 1.25 + 5), Q(0, d(0) + th * 1.25 + 6.5), Q(.42, d(0) + th * 1.25 + 5)], S[2], 3, .6); } }
    if (F.mole && FINE) { const p = R.P(F.ex + 9, F.ey + 22); g.fillStyle = css(M('bark', 'skinSh', .3)); g.beginPath(); g.arc(p[0], p[1], 2.1, 0, TAU); g.fill(); }
  }
  // 脸：皮肤和明暗
  function face(R, o, L) {
    const S = L.skin, F = R.F, ch = R.chin, skin = loop(R.wrap(-70, ch, 1));
    form(skin, S[1], () => {
      if (L.from) {                                                                           // 侧面来的光：背光那边脸颊一片，边缘跟着颧骨收进去
        const s = -L.from, a = y => R.az(s * y[0], y[1]); tone([[46, -90], [52, -50], [59, -10], [64, 18], [58, 40], [46, 62], [30, 82], [12, ch - 6], [0, ch + 1], [60, ch], [110, 60], [110, -90]].map(a), S[2], 9);
        tone([R.P(-s * 20, F.ey + 24), R.P(-s * 40, F.ey + 17), R.P(-s * 60, F.ey + 20), R.P(-s * 62, F.ey + 30), R.P(-s * 40, F.ey + 34)], S[0], 9, .3); tone([R.P(-s * 40, -62), R.P(s * 6, -66), R.P(s * 14, -40), R.P(-s * 24, -36)], S[0], 9);
        tone([R.P(-s * 12, ch - 18), R.P(s * 6, ch - 20), R.P(s * 8, ch - 9), R.P(-s * 6, ch - 7)], S[0], 6, .55);
      } else {                                                                                // 火在下面：下半张脸亮，额头落进影子
        tone([[-100, -100], [100, -100], [100, -40], [58, -26], [22, -31], [-22, -31], [-58, -26], [-100, -40]].map(([x, y]) => R.az(x * .95, y)), S[2], 10);
        for (const s of [-1, 1]) tone([R.P(s * 22, F.ey + 28), R.P(s * 40, F.ey + 22), R.P(s * 62, F.ey + 26), R.P(s * 58, F.ey + 44), R.P(s * 34, F.ey + 50)], S[0], 8); tone([R.P(-20, ch - 20), R.P(0, ch - 22), R.P(20, ch - 20), R.P(14, ch - 6), R.P(-14, ch - 6)], S[0], 7);
        { const s = R.yaw > 0 ? -1 : 1; tone([[72, -60], [78, 0], [74, 40], [64, 70], [120, 80], [120, -60]].map(([a, y]) => R.az(s * a, y)), S[2], 9); }
      }
      if (o.hat) tone([...[-100, -60, -30, 0, 30, 60, 100].map(a => R.az(a, brim(a) + 9)), ...[100, 0, -100].map(a => R.az(a, brim(a) - 40))], S[2], 7);
    });
  }
  const ear = (R, s, L) => { const S = L.skin, c = (a, y, k = 1.03) => R.az(s * a, y, k, 1); if (Math.abs(s * 90 + R.yaw / D) > 104 || s * R.yaw > .5) return; const w = 1; form([c(82, -2), c(87, -11, 1.05), c(95, -10, 1.08), c(99, 4, 1.09), c(97, 17, 1.06), c(91, 30, 1.03), c(84, 32), c(81, 14)], S[s === -L.from ? 2 : 1], () => ink([c(96, 14, 1.05), c(97, 2, 1.07), c(92, -5, 1.05), c(87, 1, 1.03), c(88, 14, 1.02)], S[s === -L.from ? 3 : 2], 5, .8)); };

  // ======== 帽子、雪镜 ========
  const domeS = y => Math.sqrt(Math.max(0, 1 - Math.pow(clamp((-70 - y) / 92), 2.3))) * (y > -80 ? 1 : 1), brim = a => -46 + 26 * (1 - Math.cos(a * D)) / 2 * 1.5;
  function hat(R, o, L) {
    const [, W0, F0, B0] = R.at(-60), dome = (a, y) => { if (y > -70) return R.az(a, y, 1.16, 1); const c = Math.cos(a * D), k = 1.16 * domeS(y); return R.pr(Math.sin(a * D) * W0 * k, y, c * (c > 0 ? F0 : B0) * k); }, K = L.hat, A = Array.from({length: 25}, (_, i) => R.lim(-90 - R.yaw / D + i * 7.5)), E = (dy, s) => A.map(a => R.az(a, brim(a) + dy, s)), dark = L.from ? -L.from : (R.yaw > 0 ? -1 : 1);
    const P = []; for (let j = 0; j <= 10; j++) for (let i = 0; i < 40; i++) { const a = i * 9 - 180, t = j / 10; P.push(dome(a, lerp(brim(a), R.top - 26, t))); }
    const pom = R.pr(0, R.top - 58, -22), H = loop(round(hull(P), 40)), e = E(0, 1.17), clip = new Path2D(); e.forEach((p, i) => i ? clip.lineTo(p[0], p[1]) : clip.moveTo(p[0] - 60, p[1] + (R.pitch > .2 ? 0 : 0)) || clip.lineTo(p[0], p[1])); clip.lineTo(e[e.length - 1][0] + 60, e[e.length - 1][1]); clip.lineTo(400, -500); clip.lineTo(-400, -500); clip.closePath();
    { const r = 33, q = Array.from({length: 22}, (_, i) => { const a = i / 22 * TAU, k = r * (1 + .05 * Math.sin(i * 2.6) + .035 * rnd(i, 3)); return [pom[0] + Math.cos(a) * k, pom[1] + Math.sin(a) * k]; }); form(q, K[1], () => { const d = dark; if (L.from) { tone([[pom[0] + d * 8, pom[1] - 44], [pom[0] + d * 50, pom[1] - 30], [pom[0] + d * 50, pom[1] + 50], [pom[0] - d * 24, pom[1] + 44], [pom[0] + d * 6, pom[1] + 12]], K[2], 9); tone([[pom[0] - d * 24, pom[1] - 22], [pom[0] - d * 4, pom[1] - 28], [pom[0] - d * 8, pom[1] - 6], [pom[0] - d * 26, pom[1]]], K[0], 9); } else { tone([[pom[0] - 50, pom[1] - 50], [pom[0] + 30, pom[1] - 50], [pom[0] + 12, pom[1] - 6], [pom[0] - 14, pom[1] + 40], [pom[0] - 50, pom[1] + 40]], K[2], 9); } }); }
    g.save(); g.clip(clip); form(H, K[1], () => {
      if (L.from) { const c = R.pr(0, R.top - 28, 0), q = [[34, -20], [34, -76], [38, -112], [50, -142]].map(([a, y]) => dome(R.lim(dark * a), y)); tone([...q, c, [c[0] + dark * 190, c[1] - 20], [c[0] + dark * 190, 40]], K[2], 11); tone([[-52, -80], [-46, -116], [-36, -138], [-12, -138], [-16, -108], [-24, -80]].map(([a, y]) => dome(R.lim(dark * a), y)), K[0], 11); }
      else { const p = [[-92, -40], [-54, -84], [-26, -112], [-6, -138]].map(([a, y]) => dome(R.lim(a), y)), c = R.pr(0, R.top - 28, 0); tone([[p[0][0] - 90, p[0][1] + 40], ...p, [c[0] + 6, c[1] - 6], [c[0] - 10, c[1] - 90], [-320, -300]], K[2], 12); }
      if (FINE) for (let a = -120; a <= 120; a += 17) { const b = R.lim(a); if (b === a) ink([dome(a, brim(a) - 34), dome(a, -112), dome(a, -134), dome(a, -150)], K[L.from ? 2 : 3], 3.4, .4); }
      // 卷边
      const lo = E(2, 1.175), hi = E(-31, 1.19); form(poly([...lo, ...hi.slice().reverse()]), K[1], () => { if (L.from) tone([[34, 20], [32, -90], [120, -90], [130, 20]].map(([a, y]) => R.az(dark * a, y, 1.24)), K[2], 9); else { tone([[-130, 20], [-70, 20], [-60, -60], [-130, -60]].map(([a, y]) => R.az(a, y, 1.21)), K[2], 9); tone([[4, 12], [70, 16], [72, -14], [8, -30]].map(([a, y]) => R.az(a, y, 1.19)), K[0], 7); }
        if (FINE) for (let a = -120; a <= 120; a += 8.5) { const b = R.lim(a); if (b === a) ink([R.az(a, brim(a) + 2, 1.175), R.az(a, brim(a) - 15, 1.19), R.az(a, brim(a) - 31, 1.185)], K[3], 2.4, .4); } }); ink(hi, K[3], 4, .6, .8);
    }); g.restore();
    if (o.goggles) {                                                                            // 雪镜推在帽子上
      const G = (a, y, s) => R.az(a, y, s), dk = M('cloth', 'clothSh', .5), gy = -104; for (const s of [-1, 1]) { const p = [40, 56, 72, 88, 104, 120].map(a => s * a); form(poly([...p.map(a => G(a, gy - 10 + Math.abs(a) * .1, 1.18)), ...p.slice().reverse().map(a => G(a, gy + 9 + Math.abs(a) * .1, 1.18))]), dk); }
      const ring = (w, h, s) => [[-w, -2], [-w * .9, -h * .72], [-w * .5, -h * .98], [0, -h], [w * .5, -h * .98], [w * .9, -h * .72], [w, -2], [w * .9, h * .66], [w * .5, h * .94], [w * .16, h * .8], [-w * .16, h * .8], [-w * .5, h * .94], [-w * .9, h * .66]].map(([a, y]) => G(a, gy + y, s)); form(ring(57, 31, 1.27), dk); const lens = M('lampO', 'ember', .35); form(ring(50, 23.5, 1.32), lens, () => { tone([[-60, 8], [0, 14], [60, 6], [60, 40], [-60, 40]].map(([a, y]) => G(a, gy + y, 1.36)), M('ember', 'verm', .4), 6); if (L.from) for (const [a, w] of [[-34, 7], [-20, 3]]) ink([G(a + 6, gy - 26, 1.36), G(a, gy, 1.36), G(a - 5, gy + 22, 1.36)], M('lampO', 'paper', .6), w, .8, .8); });
    }
  }

  // ======== 头发 ========
  // 边上垂下来的一片：in 靠脸的边、out 靠外的边，都是 [方位角, y]
  function panel(R, s, L, inn, out, vol, strands = 6) {
    const Z = (a, y, v) => { const p = R.az(s * a, Math.min(y, 56), v); return y > 56 ? [p[0], p[1] + (y - 56)] : p; }, H = L.hair, I = inn.map(([a, y]) => Z(a, y, 1.05)), O = out.map(([a, y, v]) => Z(a, y, v || vol)), mix = t => I.map((p, i) => { const q = O[Math.round(i / (I.length - 1) * (O.length - 1))]; return [lerp(p[0], q[0], t), lerp(p[1], q[1], t)]; }), away = s === -L.from; if (Math.hypot(I[2][0] - O[2][0], 0) < 1) return;
    const n1 = I.length - 1, tip = [.2, .4, .6, .8].map((t, i) => { const p = mix(t)[n1], q = mix(t)[n1 - 1], l = Math.hypot(p[0] - q[0], p[1] - q[1]) || 1, d = i % 2 ? -5 : 5; return [p[0] + (p[0] - q[0]) / l * d, p[1] + (p[1] - q[1]) / l * d]; });
    form([...I, ...tip, ...O.slice().reverse()], H[away ? 2 : 1], () => { if (!FINE) return;
      if (L.from) { if (!away) { const a = mix(.3), b = mix(.62); tone([...a.slice(1, 4), ...b.slice(1, 4).reverse()], H[0], 6, .6); } } else { const a = mix(0), b = mix(1), n = a.length; tone([a[0], a[1], b[1], b[0]], H[2], 9); tone([a[n - 2], a[n - 1], b[n - 1], b[n - 2]].map(p => [p[0], p[1] + 3]), H[0], 9, .8); }
      for (let i = 0; i < strands; i++) ink(mix((i + .6) / strands).slice(rnd(i, 9) > .5 ? 1 : 0), H[3], 2 + 1.6 * rnd(i, 5), .3 + .35 * rnd(i, 8)); });
  }
  const FL = (p, w, c, tip) => lock(p, w, c, tip);
  function hairBack(R, o, L) {
    const H = L.hair, F = R.F; if (o.up) return;
    if (F.hair === 'bob') { const p = R.wrap(-90, R.chin - 6, y => 1.12 + .1 * clamp((y + 40) / 120)), bot = R.chin - 4; form(loop(p), H[2]); }
    if (F.hair === 'long') { const a = R.az(-88, 30, 1.12), b = R.az(88, 30, 1.12); form([[a[0], -40], [a[0] - 6, 40], [a[0] - 14, 110], [a[0] - 6, 168], [a[0] + 26, 178], [0, 160], [b[0] - 26, 178], [b[0] + 6, 168], [b[0] + 14, 110], [b[0] + 6, 40], [b[0], -40]], H[2]); }
    if (F.hair === 'braids') form(loop(R.wrap(-90, 62, 1.07)), H[2]);
  }
  function braid(p, w, L, away) { const H = L.hair, n = p.length; p.forEach((q, i) => { const r = p[Math.min(n - 1, i + 1)], a0 = p[Math.max(0, i - 1)], an = Math.atan2(r[1] - a0[1], r[0] - a0[0]), s = i % 2 ? 1 : -1, W0 = w * (1 - .35 * i / n); g.save(); g.translate(q[0], q[1]); g.rotate(an - Math.PI / 2); form([[-s * W0 * .62, -W0 * .42], [s * W0 * .1, -W0 * .62], [s * W0 * .6, -W0 * .22], [s * W0 * .5, W0 * .3], [s * W0 * .02, W0 * .72], [-s * W0 * .3, W0 * .4]], H[away ? 2 : 1], () => { if (!FINE) return; tone([[s * W0 * .1, -W0 * .5], [s * W0 * .5, -W0 * .2], [s * W0 * .3, W0 * .1]], H[0], 5, away ? .25 : .55); ink([[-s * W0 * .5, -W0 * .3], [s * W0 * .1, -W0 * .1], [s * W0 * .1, W0 * .6]], H[3], 2.4, .8); }); g.restore(); }); }
  // 贴着头皮的头发，盖住额头发际以上和耳朵后面；up 是湿发挽起
  function scalp(R, o, L) {
    const H = L.hair, F = R.F, top = loop(R.wrap(R.top, 40, y => o.up ? 1.055 + .05 * clamp((20 - y) / 60) : 1.055)), part = F.hair === 'long' ? 26 : F.hair === 'braids' ? 0 : 8, hl = o.up ? -64 : -80, w = new Path2D();
    // 露出脸的那一块
    const E = [[0, hl], [20, hl - 3], [38, hl + 6], [52, hl + 20], [61, hl + 38], [67, -2], [82, 6], [90, 40], [84, 80], [60, R.chin + 30]], q = [...E.map(([a, y]) => R.az(a, y)), ...E.slice(1).reverse().map(([a, y]) => R.az(-a, y))]; const hole = loop(q);
    g.save(); const all = new Path2D(); all.rect(-500, -500, 1000, 1000); all.addPath(hole); g.clip(all, 'evenodd'); form(top, H[1], () => { if (!FINE) return; const d = L.from ? -L.from : (R.yaw > 0 ? -1 : 1);
      tone([[d * 30, -140], [d * 40, -90], [d * 70, -40], [d * 90, 50], [d * 150, 60], [d * 150, -140]].map(([a, y]) => R.az(a, y, 1.06)), H[2], 9); if (L.from) tone([[-d * 60, -78], [-d * 44, -108], [-d * 14, -118], [-d * 26, -100], [-d * 54, -64]].map(([a, y]) => R.az(a, y, 1.06)), H[0], 8, .65);
      for (let i = 0; i < 15; i++) { const a = -98 + i * 14, y0 = a > -40 && a < 40 ? hl - 2 : hl + Math.min(70, (Math.abs(a) - 40) * 1.5), e = o.up ? R.pr(o.bun[0], o.bun[1], o.bun[2]) : R.az(a > part ? a + 40 : a - 40, 30, 1.05); ink([R.az(a, y0, 1.05), R.az(lerp(a, part, .2), y0 - 30, 1.06), R.az(lerp(a, part, .1), y0 - 44, 1.05)], H[3], 2.6, o.up ? 0 : .55); } });
    if (o.up && FINE) form(top, H[1], () => { const b0 = R.pr(...o.bun), c = [b0[0] * .8, b0[1]], d = -L.from || 1, q = (a, y) => R.az(a, y, 1.08); tone([[d * 38, -160], [d * 44, -90], [d * 62, -40], [d * 74, 50], [d * 150, 60], [d * 150, -160]].map(([a, y]) => q(a, y)), H[2], 9);
      for (let i = 0; i < 17; i++) { const a = -104 + i * 13, m = Math.abs(a), y0 = m < 40 ? hl - 3 : Math.min(30, hl + (m - 38) * 1.7), p = q(a, y0), e = [c[0] + (i - 8) * 2.2, c[1] + 8], u = clamp(Math.abs(e[0] - p[0]) / 170); if (i % 2 && i % 4 !== 1) continue; ink([p, [lerp(p[0], e[0], .3), lerp(p[1], e[1], .3) - 40 * u], [lerp(p[0], e[0], .68), lerp(p[1], e[1], .68) - 34 * u], e], i % 4 === 1 && a * d < 20 ? H[0] : H[3], i % 4 === 1 ? 4.5 : 2.4, i % 4 === 1 ? .6 : .55); } });
    g.restore();
    if (o.up) for (const [a, y, da, l, wd] of [[-66, -36, -3, 84, 4.5], [-61, -46, 2, 50, 3], [64, -36, 3, 92, 5], [60, -44, -3, 58, 3.4], [69, -14, 4, 62, 3], ...({bob: [[-30, hl - 4, -12, 34, 11], [-16, hl - 5, -7, 38, 11], [0, hl - 5, 6, 30, 10], [13, hl - 5, 12, 38, 11], [28, hl - 3, 14, 34, 11]], braids: [[2, hl - 5, 26, 34, 8], [-4, hl - 5, -26, 36, 8]], long: [[18, hl - 5, -34, 30, 9], [22, hl - 5, 20, 40, 8]]})[F.hair]].filter(q => !(Math.abs(q[0]) > 55 && q[0] * R.yaw > 10))) FL([R.az(a, y, 1.03), R.az(a + da * .3, y + l * .35, 1.04), R.az(a + da, y + l * .7, 1.03), R.az(a + da * (l > 45 ? .8 : 1.25), y + l, 1.02)], wd, H[1]);      // 掉下来的几根湿发
  }
  const longBack = (R, L) => { const H = L.hair; { const s = 1, p = y => { const q = R.az(98, Math.min(y, 50), 1.12, 1), e = R.az(89, Math.min(y, 50), 1.12); return [Math.max(q[0], e[0] - 12), e[1] + Math.max(0, y - 50)]; }, a = p(20), b = p(90), c = p(170); form([[a[0] - 14, a[1] - 34], [a[0] + 4, a[1] - 20], [b[0] + 10, b[1]], [c[0] + 4, c[1] - 4], [c[0] - 3, c[1] + 10], [c[0] - 9, c[1]], [c[0] - 16, c[1] + 13], [c[0] - 22, c[1] + 1], [c[0] - 28, c[1] + 6], [c[0] - 34, c[1] - 10], [b[0] - 26, b[1]], [a[0] - 12, a[1] + 10]], H[2], () => { if (FINE) for (const k of [-4, -14, -24]) ink([[a[0] + k * .3, a[1]], [b[0] + k, b[1]], [c[0] + k, c[1]]], H[3], 2.4, .6); }); } };
  function hairFront(R, o, L) {
    const H = L.hair, F = R.F, d = L.from || 1; if (o.up) return;
    if (F.hair === 'bob') {
      for (const s of [-1, 1]) panel(R, s, L, [[40, -72], [58, -34], [67, 6], [69, 44], [60, 74], [46, 98]], [[70, -76], [92, -34], [100, 10], [102, 50, 1.22], [92, 84, 1.17], [66, 106, 1.1]], 1.18);
      // 薄刘海：一绺绺的，透出额头
      const FR = (x0, x1, y, c, w, bow = 3) => { const p = [R.P(x0, -80, 5), R.P(lerp(x0, x1, .35) + bow, -60, 8), R.P(lerp(x0, x1, .75) + bow, -42, 7), R.P(x1, y, 4)], n = 3, l = [], q = []; p.forEach((a, i) => { const h = w / 2 * [1, 1.05, .82, .13][i]; l.push([a[0] - h, a[1]]); q.unshift([a[0] + h, a[1]]); }); form([...l, ...q], H[c]); };
      form([R.P(-58, -84, 5), R.P(0, -90, 5), R.P(58, -84, 5), R.P(55, -56, 7), R.P(30, -51, 8), R.P(0, -49, 8), R.P(-30, -51, 8), R.P(-55, -56, 7)], H[1]);
      for (const [a, b, y, w, bow] of [[-50, -58, -6, 19, -4], [-37, -43, -19, 23, -3], [-20, -27, -14, 22, -4], [-9, -15, -21, 11, -2], [5, 1, -16, 26, -1], [18, 18, -23, 9, 1], [28, 27, -17, 21, 3], [43, 47, -21, 17, 4], [53, 61, -7, 18, 4]]) FR(a, b, y, L.from && a * -L.from > 22 ? 2 : 1, w, bow);
      if (FINE) for (const [a, b, y] of [[-26, -36, -17], [8, 7, -16], [34, 39, -15]]) ink([R.P(a, -78, 9), R.P((a + b) / 2, -46, 9), R.P(b, y, 5)], H[2], 2.4, .8); if (FINE && L.from) for (const a of [-30, -18, -5]) ink([R.P(-a * L.from * -1, -72, 9), R.P(-a * L.from * -1.1, -58, 9), R.P(-a * L.from * -1.2, -44, 9)], H[0], 3.6, .55);
    }
    if (F.hair === 'braids') {
      for (const s of [-1, 1]) { const c = H[s === -L.from ? 2 : 1]; FL([R.P(s * 1, -88, 6), R.P(s * 24, -66, 8), R.P(s * 50, -36, 7), R.az(s * 58, -6, 1.06), R.az(s * 66, 22, 1.06), R.az(s * 63, 44, 1.03)], 27, c); FL([R.P(s * 4, -84, 6), R.P(s * 30, -58, 7), R.P(s * 52, -26, 6), R.az(s * 55, 4, 1.04)], 12, H[s === -L.from ? 1 : 0]); if (FINE) ink([R.P(s * 6, -80, 8), R.P(s * 34, -54, 9), R.P(s * 57, -20, 8), R.az(s * 66, 14, 1.07)], H[3], 2.4, .8); }
    }
    if (F.hair === 'long') {
      const a = R.az(-88, 30, 1.12), b = R.az(88, 30, 1.12);
      panel(R, -1, L, [[14, -80], [46, -52], [63, -8], [72, 40], [77, 96], [70, 158]], [[60, -84], [88, -40], [96, 4], [98, 52, 1.17], [98, 116, 1.24], [92, 176, 1.18]], 1.13, 7); if (R.yaw < .2) longBack(R, L);
      // 右边别到耳后：耳朵露一点，头发从耳后下来
      FL([R.P(24, -86, 6), R.P(48, -62, 7), R.az(62, -36, 1.06), R.az(74, -22, 1.08), R.az(84, -16, 1.09)], 24, H[2]); FL([R.P(20, -86, 6), R.P(-14, -64, 8), R.P(-46, -34, 8), R.az(-60, -4, 1.07)], 26, H[1]); if (FINE) ink([R.P(16, -80, 8), R.P(-18, -56, 9), R.P(-50, -26, 8)], H[0], 5, .8);
    }
  }

  // ======== 毛巾、脖子、身子 ========
  function towel(R, L) {                                                                        // 叠成小方块，压在头顶，两边顺着头往下弯
    const K = L.hat, w = 52, d = 38, th = 30, P = (x, h, z) => R.pr(x, R.top + 11 - h + 15 * Math.pow(Math.abs(x) / w, 2.2) + 5 * (z / d) ** 2 + (h > th * .6 ? 5 * (1 - (x / w) ** 2) : 0), z + 2), xs = Array.from({length: 11}, (_, i) => (i / 5 - 1) * w), zs = [1, .5, 0, -.5, -1].map(k => k * d), FO = M('sh3', 'skinSh', .3), s = R.yaw > 0 ? -1 : 1, X = h => xs.map(x => P(x * (1 + .05 * Math.sin(h / th * Math.PI)), h, d));
    form([...xs.map(x => P(x, th, -d)), ...xs.slice().reverse().map(x => P(x, th, d))], K[0]);
    form([...zs.map(z => P(s * w, th, z)), ...zs.slice().reverse().map(z => P(s * w, 0, z))], K[2], () => { for (const h of [10, 20]) ink(zs.map(z => P(s * w, h, z)), FO, 2.4, .7, .8); });
    form([...X(th), ...X(0).reverse()], K[1], () => { const D1 = -L.from || 1; tone([P(D1 * 12, th + 4, d), P(D1 * 70, th + 4, d), P(D1 * 70, -8, d), P(D1 * 22, -8, d)], M(K[1], K[2], .5), 6); tone([P(-D1 * 60, th + 6, d), P(-D1 * 4, th + 6, d), P(-D1 * 12, th - 7, d), P(-D1 * 60, th - 8, d)], K[0], 6); for (const h of [10, 20]) ink(X(h), FO, 2.8, .8, .8); for (const x of [-.62, -.5]) ink([P(x * w, th, d), P(x * w * 1.02, th / 2, d), P(x * w, 0, d)], M('sh3', 'eve', .3), 3.2, .85, .9); });
    ink(X(-1), M(L.skin[3], 'clothSh', .7), 3.4, .7);
  }
  function bun(R, o, L) { const H = L.hair, c = R.pr(...o.bun), r = o.bun[3]; form(Array.from({length: 12}, (_, i) => { const a = i / 12 * TAU; return [c[0] + Math.cos(a) * r * 1.08, c[1] + Math.sin(a) * r * .92]; }), M(H[1], H[0], .3), () => { const d = -L.from || 1; tone([[c[0] + d * r * .1, c[1] - r], [c[0] + d * r * 1.3, c[1] - r], [c[0] + d * r * 1.3, c[1] + r * 1.2], [c[0] - d * r * .4, c[1] + r * 1.2], [c[0] + d * r * .5, c[1] + r * .5], [c[0] + d * r * .85, c[1]]], H[1], 7); for (const q of [.75, .45]) ink(Array.from({length: 7}, (_, i) => { const a = -2.6 + i * .75; return [c[0] + Math.cos(a) * r * q, c[1] + Math.sin(a) * r * q * .9]; }), H[3], 3, .8); }); const arc = (q, a0, a1) => Array.from({length: 7}, (_, i) => { const a = lerp(a0, a1, i / 6); return [c[0] + Math.cos(a) * r * 1.08 * q, c[1] + Math.sin(a) * r * .92 * q]; }), RIM = M('amber', 'skin', .3); ink(arc(.97, -2, .75), RIM, 5, .85); if (FINE) for (const q of [.72, .46]) ink(arc(q, -1.7, .2), H[0], 3, .8); if (FINE) for (const [a, l] of [[-2.2, 1.5], [-.8, 1.45], [2.4, 1.5]]) FL([[c[0] + Math.cos(a) * r * .8, c[1] + Math.sin(a) * r * .8], [c[0] + Math.cos(a + .2) * r * 1.2, c[1] + Math.sin(a + .2) * r * 1.15], [c[0] + Math.cos(a + .5) * r * l, c[1] + Math.sin(a + .5) * r * l]], 6, H[1]); }

  // ======== 整个头 ========
  const FULL = o => ({yaw: 0, pitch: 0, roll: 0, k: .3, eye: 1, mouth: 0, look: [0, 0], light: 'sun', scale: 1, ...o});
  // under：头发后片画完、脸没画时要画的东西（脖子、领子）；坐标不跟着头歪
  function head(who, o = {}, under, over) {
    o = FULL(o); const F = PEOPLE[who], L = once('L' + o.light, LIGHT[o.light]), R = rig(F, o.yaw, o.pitch), old = [GS, FINE, LW]; GS = 1 / o.scale; FINE = !o.small; LW = o.small ? 1.45 : 1; if (o.up && !o.bun) o.bun = {bob: [0, -104, -172, 45], braids: [0, -108, -172, 56], long: [0, -84, -186, 60]}[F.hair];
    const T = fn => { g.save(); g.translate(0, 60); g.rotate(o.roll); g.translate(0, -60); fn(); g.restore(); };
    const braids = near => { if (F.hair === 'braids' && !o.up) for (const s of [-1, 1]) if ((s * o.yaw < .2) === !!near) { const c = Math.cos(o.roll), n = Math.sin(o.roll), a = R.az(s * 95, 50, 1.05), x = a[0] * c - (a[1] - 60) * n, y = a[0] * n + (a[1] - 60) * c + 60, e = [s * 88 + (o.hang || 0), 236]; braid(Array.from({length: 9}, (_, i) => { const t = i / 8; return [lerp(x, e[0], Math.pow(t, .8)) + s * 10 * Math.sin(t * 3), lerp(y, e[1], t)]; }), 34, L, s === -L.from); const q = [e[0], e[1] + 14]; form([[q[0] - 9, q[1] - 6], [q[0] + 9, q[1] - 6], [q[0] + 13, q[1] + 22], [q[0] + 2, q[1] + 40], [q[0] - 12, q[1] + 22]], L.hair[2]); form([[q[0] - 11, q[1] - 10], [q[0] + 11, q[1] - 10], [q[0] + 10, q[1]], [q[0] - 10, q[1]]], M('rose', 'verm', .3)); } };
    T(() => { hairBack(R, o, L); if (o.up) bun(R, o, L); }); under && under(L, R, {form, tone, ink, M, css, braid}); braids(0);
    T(() => { form(loop(R.wrap(R.top, 40, 1.04)), L.hair[2]); face(R, o, L); features(R, o, L); scalp(R, o, L); if (o.up || F.hair !== 'bob') for (const s of [-1, 1]) ear(R, s, L); hairFront(R, o, L); if (o.hat) hat(R, o, L); if (o.towel) towel(R, L); });
    braids(1);
    over && over(L, R, {form, tone, ink, M, css}); [GS, FINE, LW] = old;
  }
  return {head, PEOPLE, LIGHT, tools: {M, css, C}};
})();
