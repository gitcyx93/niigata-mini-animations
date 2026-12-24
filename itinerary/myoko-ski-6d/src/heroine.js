// 主角的头：一套三维的头骨和五官位置，转到哪个角度都是同一个人。画法是干净的大形状：不描边、不起颗粒，明暗只有两档
// HEROINE.head('hero', {yaw, pitch, roll, k, eye, …}, 垫在头发和脸之间要画的（脖子、领子）)，画之前先 g.translate / g.scale 到头的位置
// 单位：脸颊半宽约 90；原点在两耳中间；x 右 y 下 z 朝脸的正前方。yaw 正 = 转向画面右，pitch 正 = 低头，roll 正 = 顺时针歪（弧度）
// 表情都是连续的数：k 笑（0 平静 1 大笑）、eye 眼睁多少（0 闭 1 睁）、mouth 嘴张多少（0 到 1）、look [左右, 上下] 眼珠看哪、brow 眉抬多少、flush 脸红几倍
// 穿戴：hat 毛线帽、goggles 雪镜推在帽子上、up 头发挽起来、towel 头顶叠好的毛巾
// swing 辫子往哪甩：一个数，或 [左辫, 右辫]，1 约等于辫梢横着甩出半个头宽；lift 辫梢扬起多少（0 垂着 1 平着飞）
// light 'sun' | 'fire' | 'lamp'，或 HEROINE.light('fire', {dir, hat, …}) 改几项；small 小到脸不足 90 像素时写 1，笔画加粗
const HEROINE = (() => {
  const C = c => Array.isArray(c) ? c : hex(PAL[c] || c).slice(0, 3), M = (a, b, k) => { a = C(a); b = C(b); return [0, 1, 2].map(i => a[i] + (b[i] - a[i]) * k); }, css = (c, a = 1) => `rgba(${C(c).map(Math.round)},${a})`, D = Math.PI / 180;

  // ======== 人 ========  sec：从头顶到下巴一圈圈的 [y, 半宽, 朝前多厚, 朝后多厚]；ex ey 眼的位置，er 眼的半宽半高；by 眉；ny 鼻底；my mw 嘴
  const PEOPLE = {
    hero: {sec: [[-134, 6, 10, 14], [-124, 45, 46, 58], [-102, 74, 74, 92], [-62, 88, 88, 106], [-20, 91, 92, 108], [16, 91, 90, 96], [46, 85, 88, 60], [70, 73, 86, 20], [91, 55, 83, 8], [105, 40, 77, 5], [113, 21, 68, 3], [115, 9, 62, 3]], ex: 36, ey: 13, er: [6.8, 10.2], by: -21, ny: 44, my: 69, mw: 17, hair: 'braids'},
    // 朋友：圆脸、齐下巴短发、厚刘海
    friend: {sec: [[-130, 6, 10, 14], [-120, 48, 46, 58], [-98, 79, 74, 92], [-60, 95, 88, 108], [-20, 99, 92, 110], [16, 100, 90, 98], [42, 95, 88, 62], [64, 82, 86, 22], [84, 62, 82, 8], [97, 45, 77, 5], [104, 24, 68, 3], [106, 10, 62, 3]], ex: 40, ey: 16, er: [6.6, 9], by: -9, ny: 43, my: 64, mw: 15, hair: 'bob'},
  };

  // ======== 光 ========  每样两档 [亮, 暗]，hair 多一档反光；dir 光从画面哪边来 [x, y]；under 光从下往上
  const LIGHT = {
    sun: () => ({dir: [-1, -.6], skin: [M(M('skin', 'paper', .42), 'rose', .05), M(M('skin', 'rose', .4), 'dusk', .16)], hair: [M('clothSh', 'skinSh', .13), M('clothSh', 'night', .4), M('cloth2', 'skinSh', .25)], hat: [M('paper', 'sh1', .1), M('sh1', 'dusk', .3)], coat: [C('hero'), M('hero', 'heroSh', .62), M('heroSh', 'eve', .2)], blush: M('rose', 'verm', .2)}),
    fire: () => ({dir: [.75, .8], under: 1, skin: [M(M('skin', 'emberHi', .4), 'paper', .2), M(M('skin', 'rose', .5), 'wist', .26)], hair: [M('clothSh', 'skinSh', .2), M('clothSh', 'eve2', .45), M(M('clothSh', 'lampO', .32), 'skinSh', .3)], hat: [M(M('paper', 'emberHi', .4), 'skin', .25), M(M(M('sh2', 'sh3', .3), 'cloth2', .4), 'skin', .2)], coat: [M('hero', 'heroHi', .2), M('hero', 'heroSh', .7), M('heroSh', 'eve2', .4)], blush: M('rose', 'ember', .35)}),
    lamp: () => ({dir: [-1, -.35], skin: [M(M('skin', 'paper', .3), 'amber', .08), M(M('skin', 'rose', .34), 'wist', .13)], hair: [M('clothSh', 'skinSh', .24), M('clothSh', 'skinSh', .05), M(M('cloth2', 'amber', .3), 'skinSh', .4)], hat: [M('paper', 'amber', .06), M(M('sh1', 'skinSh', .3), 'dusk', .2)], coat: [C('hero'), C('heroSh'), C('heroSh')], blush: M('rose', 'verm', .28), rim: M('amber', 'skin', .3)}),
  }, made = {}, light = (n, over) => over ? {...light(n), ...over} : made[n] || (made[n] = LIGHT[n]());

  // ======== 笔 ========
  let LW = 1;
  const loop = (p, shut = true) => { const q = new Path2D(), n = p.length, P = i => shut ? p[(i + n) % n] : p[clamp(i, 0, n - 1)]; q.moveTo(p[0][0], p[0][1]); for (let i = 0; i < (shut ? n : n - 1); i++) { const a = P(i - 1), b = P(i), c = P(i + 1), d = P(i + 2); q.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]); } if (shut) q.closePath(); return q; };
  const form = (p, c, fn) => { const q = p instanceof Path2D ? p : loop(p); g.fillStyle = css(c); g.fill(q); if (fn) { g.save(); g.clip(q); fn(q); g.restore(); } };
  // 一样东西的暗面：形状本身，减去朝光那边挪开的同一个形状，剩下一弯月牙
  const away = (q, L, w, c) => { const n = Math.hypot(...L.dir), b = new Path2D(); b.rect(-4000, -4000, 8000, 8000); b.addPath(q, new DOMMatrix([1, 0, 0, 1, L.dir[0] / n * w, L.dir[1] / n * w])); g.fillStyle = css(c); g.fill(b, 'evenodd'); };
  function ink(p, c, w, a = 1, ends = .2) {                                                     // 一笔，两头细
    const n = 16, L = [], R = [], P = u => { const f = u * (p.length - 1), i = Math.min(p.length - 2, f | 0), t = f - i, A = p[Math.max(0, i - 1)], B = p[i], E = p[i + 1], F = p[Math.min(p.length - 1, i + 2)]; return [0, 1].map(k => .5 * (2 * B[k] + (E[k] - A[k]) * t + (2 * A[k] - 5 * B[k] + 4 * E[k] - F[k]) * t * t + (3 * B[k] - A[k] - 3 * E[k] + F[k]) * t * t * t)); }; w *= LW;
    for (let i = 0; i <= n; i++) { const u = i / n, q = P(u), r = P(Math.min(1, u + .02)), s = P(Math.max(0, u - .02)), l = Math.hypot(r[0] - s[0], r[1] - s[1]) || 1, h = w / 2 * (ends + (1 - ends) * Math.sin(Math.PI * clamp(u * .92 + .04))); L.push([q[0] - (r[1] - s[1]) / l * h, q[1] + (r[0] - s[0]) / l * h]); R.unshift([q[0] + (r[1] - s[1]) / l * h, q[1] - (r[0] - s[0]) / l * h]); }
    g.save(); g.globalAlpha *= a; g.fillStyle = css(c); g.beginPath(); [...L, ...R].forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.fill(); g.restore();
  }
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
  function features(R, o, L) {
    const F = R.F, k = o.k, op = o.eye, m = o.mouth, sm = smoother((k - .35) / .4), S = L.skin, INK = M('clothSh', 'skinSh', .08), LINE = M(M('verm', 'clothSh', .5), 'skinSh', .3);
    g.save(); g.clip(loop(R.wrap(-70, R.chin, 1)));
    for (const s of [-1, 1]) form(Array.from({length: 10}, (_, i) => { const a = i / 10 * TAU; return R.P(s * (F.ex + 15 + Math.cos(a) * 17), F.ey + 27 - 4 * k + Math.sin(a) * 10); }), M(S[0], L.blush, .3 * (o.flush || 1)));
    g.restore();
    for (const s of [-1, 1]) {
      const E = (x, y) => R.P(s * F.ex + x, F.ey + y, 1), c = E(0, 0), sq = clamp(Math.hypot(E(6, 0)[0] - E(-6, 0)[0], E(6, 0)[1] - E(-6, 0)[1]) / 12, .5, 1), [rx, ry] = F.er, x = c[0] + o.look[0] * 5, y = c[1] + o.look[1] * 4;
      if (op > .3) { const h = ry * lerp(.42, 1, clamp((op - .3) / .7)); g.fillStyle = css(INK); g.beginPath(); g.ellipse(x, y, rx * Math.max(sq, .72) * LW ** .5, h, 0, 0, TAU); g.fill(); g.fillStyle = css('paper'); g.beginPath(); g.arc(x - 2.2 * sq, y - h * .42, 2.5 * Math.min(1, h / ry + .2), 0, TAU); g.fill(); }
      else { const w = 14.5, b = lerp(6.5, -9.5, sm); ink([-1, -.5, 0, .5, 1].map(t => E(t * w, b * (1 - t * t) - b * .4)), INK, 6, 1, .55); }      // 闭着是一道往下弯的弧，笑起来往上弯
      const B = (t, v) => R.P(s * (F.ex + 1 + t * 12), F.by + v - 5 * k - (o.brow || 0), 2); ink([B(-1, 1), B(0, -2.4), B(1, 1.6)], M(INK, S[1], .3), 5.4, 1, .5);
    }
    { const d = R.yaw > .12 ? 1 : R.yaw < -.12 ? -1 : 0, N = (x, y) => R.P(x, F.ny + y, 8); ink([N(-5 + d * 2, 0), N(d * 2, 2.6), N(5 + d * 2, -.6 * Math.abs(d))], M(S[1], 'skinSh', .5), 4.4, 1, .45); }      // 鼻子只有一小笔影
    const w = F.mw * (1 + .55 * k) * (1 - .3 * m * (1 - k)), cr = -(6 + 6 * k) * clamp(k * 6), gap = m * lerp(10, 25, k), T = Array.from({length: 13}, (_, i) => i / 6 - 1), Q = (t, v) => R.P(t * w, F.my + v - 2 * k, 3), u = t => cr * t * t, dn = t => u(t) + gap * Math.pow(1 - Math.pow(Math.abs(t), 2.6), .8);
    if (gap > 3) form(hullless([...T.map(t => Q(t, u(t))), ...T.slice(1, -1).reverse().map(t => Q(t, dn(t)))]), LINE, () => {
      if (gap > 9) { const c = Q(0, dn(0) + 2); g.fillStyle = css(M('rose', 'verm', .4)); g.beginPath(); g.ellipse(c[0], c[1], w * .62, gap * .36, 0, 0, TAU); g.fill(); if (k > .3) form(hullless([...T.map(t => Q(t, u(t) - 2)), ...T.slice().reverse().map(t => Q(t, u(t) + gap * .3 * (1 - t ** 4)))]), M('paper', S[1], .06)); } });
    else ink([-1, -.5, 0, .5, 1].map(t => Q(t, u(t) - cr * .4)), LINE, 5.2, 1, .35);
  }
  const hullless = p => { const q = new Path2D(); p.forEach((a, i) => i ? q.lineTo(a[0], a[1]) : q.moveTo(a[0], a[1])); q.closePath(); return q; };
  function face(R, o, L) {
    const S = L.skin, ch = R.chin; form(R.wrap(-70, ch, 1), S[0], () => {
      if (L.under) { const s = R.yaw > 0 ? -1 : 1; form([[-100, -100], [100, -100], [100, -46], [50, -34], [0, -36], [-50, -34], [-100, -46]].map(([x, y]) => R.az(x * .95, y)), S[1]); form([[60, -90], [66, -50], [70, -8], [70, 20], [64, 44], [54, 64], [44, 84], [40, ch + 6], [90, ch], [120, 60], [120, -90]].map(([a, y]) => { const p = R.az(s * a, y); return a > 85 ? [p[0] + s * 40, p[1]] : p; }), S[1]); }
      else { const s = L.dir[0] < 0 ? 1 : -1; form([[50, -90], [56, -50], [62, -8], [64, 20], [57, 42], [44, 64], [26, 86], [8, ch - 3], [0, ch + 4], [60, ch + 6], [120, 60], [120, -90]].map(([a, y]) => { const p = R.az(s * a, y); return a > 85 ? [p[0] + s * 40, p[1]] : p; }), S[1]); }
      if (o.hat) form([...[-100, -50, 0, 50, 100].map(a => R.az(a, brim(a) + 9)), ...[100, 0, -100].map(a => R.az(a, brim(a) - 40))], S[1]);
    });
  }
  const ear = (R, s, L) => { if (s * R.yaw > .25) return; const S = L.skin, c = (a, y, k = 1.03) => R.az(s * a, y, k, 1), dk = s * L.dir[0] < 0 && !L.under; form([c(82, -2), c(87, -11, 1.06), c(95, -10, 1.1), c(99, 4, 1.11), c(97, 17, 1.07), c(91, 30, 1.03), c(84, 32), c(81, 14)], S[dk ? 1 : 0]); ink([c(95, 14, 1.05), c(96, 2, 1.07), c(90, -3, 1.05)], M(S[1], 'skinSh', dk ? .5 : .15), 5, 1, .6); };

  // ======== 帽子、雪镜、毛巾 ========
  const brim = a => -44 + 26 * (1 - Math.cos(a * D)) / 2 * 1.5;
  function hat(R, o, L) {
    const [, W0, F0, B0] = R.at(-60), K = L.hat, big = R.F.hair === 'braids', y1 = R.top - 30, dome = (a, y) => { if (y > -70) return R.az(a, y, 1.19, 1); const c = Math.cos(a * D), k = 1.19 * Math.sqrt(Math.max(0, 1 - Math.pow(clamp((-70 - y) / (-70 - y1)), 2.4))); return R.pr(Math.sin(a * D) * W0 * k, y, c * (c > 0 ? F0 : B0) * k); }, A = Array.from({length: 21}, (_, i) => R.lim(-95 - R.yaw / D + i * 9.5)), E = (dy, s) => A.map(a => R.az(a, brim(a) + dy, s));
    if (o.pom !== 0 && big) { const p = R.pr(0, R.top - 66, -20), r = 47; form(Array.from({length: 18}, (_, i) => { const a = i / 18 * TAU, k = r * (i % 2 ? 1.05 : .96); return [p[0] + Math.cos(a) * k, p[1] + Math.sin(a) * k]; }), K[0], q => away(q, L, 22, K[1])); }
    const P = []; for (let j = 0; j <= 10; j++) for (let i = 0; i < 30; i++) P.push(dome(i * 12 - 180, lerp(Math.min(-54, brim(i * 12 - 180) - 16), y1, j / 10)));
    const rib = M(K[1], 'sh3', .3); form(round(hull(P), 36), K[0], q => { away(q, L, 44, K[1]); for (const a of [-75, -38, 0, 38, 75]) { const b = R.lim(a); if (b === a) ink([dome(a, -84), dome(a, -122), dome(a, -148)], rib, 4.5, .55, .5); } });
    const lo = E(3, 1.2), hi = E(-32, 1.22), n = lo.length - 1, cap = (a, b, s) => [[a[0] + s * 5, lerp(a[1], b[1], .25)], [a[0] + s * 5, lerp(a[1], b[1], .75)]];
    form([...lo, ...cap(lo[n], hi[n], 1), ...hi.slice().reverse(), ...cap(hi[0], lo[0], -1)], K[0], q => { away(q, {dir: [L.dir[0], 0]}, 34, K[1]); if (L.under) form([...E(-40, 1.25), ...E(-22, 1.2).reverse()], K[1]); for (let a = -108; a <= 108; a += 18) if (R.lim(a) === a) ink([R.az(a, brim(a) - 3, 1.2), R.az(a, brim(a) - 27, 1.22)], rib, 5, .55, .7); });
    if (o.goggles) {
      const G = (a, y, s) => R.az(a, y, s), dk = M('cloth', 'clothSh', .5), gy = -101; for (const s of [-1, 1]) { const p = [40, 60, 80, 100, 120].map(a => s * a); form([...p.map(a => G(a, gy - 11 + Math.abs(a) * .1, 1.21)), ...p.slice().reverse().map(a => G(a, gy + 11 + Math.abs(a) * .1, 1.21))], dk); }
      const ring = (w, h, s) => [[-w, -2], [-w * .9, -h * .74], [-w * .5, -h], [0, -h], [w * .5, -h], [w * .9, -h * .74], [w, -2], [w * .9, h * .7], [w * .5, h], [w * .14, h * .82], [-w * .14, h * .82], [-w * .5, h], [-w * .9, h * .7]].map(([a, y]) => G(a, gy + y, s));
      form(ring(58, 31, 1.29), dk); form(ring(50, 23.5, 1.34), M('lampO', 'ember', .3), q => { away(q, L, 13, M('ember', 'verm', .35)); ink([G(-24, gy - 22, 1.34), G(-31, gy, 1.34), G(-36, gy + 18, 1.34)], M('lampO', 'paper', .65), 9, 1, .8); });
    }
  }
  function towel(R, L) {                                                                        // 叠成厚厚一方，压在头顶：前面看得见三层，右边是折过去的圆边
    const K = L.hat, w = 60, d = 34, th = 60, P = (x, h, z) => R.pr(x, R.top + 10 - h + 11 * Math.pow(Math.abs(x) / w, 2) + 5 * (z / d) ** 2, z + 2), xs = [-1, -.6, -.2, .2, .6, 1].map(k => k * w), t3 = th / 3;
    form([...xs.map(x => P(x, th, -d)), P(w + 2, th, 0), ...xs.slice().reverse().map(x => P(x, th, d)), P(-w - 2, th, 0)], K[0]);
    form(round(hull([0, .33, .66, 1].flatMap(h => [-d, d].flatMap(z => [w * .3, w + 4].map(x => P(x, h * th, z))))), 24), K[1]); form([...xs.map(x => P(x * .97, th, -d * .8)), ...xs.slice().reverse().map(x => P(x * .97, th, d))], K[0]);      // 侧面压暗一档
    for (let i = 0; i < 3; i++) { const a = i * t3, b = a + t3, e = [4, 7, 3][i]; form([...xs.map(x => P(x, b, d)), P(w + e, (a + b) / 2, d), ...xs.slice().reverse().map(x => P(x, a, d)), P(-w - e, (a + b) / 2, d)], K[0], () => { form(hullless([...xs.map(x => P(x * 1.2, a + t3 * .36, d)), ...xs.slice().reverse().map(x => P(x * 1.2, a - 6, d))]), K[1]); }); }
  }

  // ======== 头发 ========  几大块，发丝线最多两三根
  const bunAt = {braids: [0, -108, -172, 58], bob: [0, -100, -168, 44]};
  function scalp(R, o, L) {
    const H = L.hair, top = loop(R.wrap(R.top, 40, y => o.up ? 1.055 + .05 * clamp((20 - y) / 60) : 1.055)), hl = o.up ? -66 : -80, far = s => o.up && s * R.yaw > .1;
    const E = [[0, hl], [20, hl - 2], [38, hl + 6], [52, hl + 20], [61, hl + 38], [67, -2], [80, 8], [90, 40], [84, 80], [60, R.chin + 30]], side = s => E.map(([a, y], i) => { const p = R.az(s * a, y); return far(s) && i > 3 ? [p[0] + s * 40, p[1]] : p; }), all = new Path2D(); all.rect(-500, -500, 1000, 1000); all.addPath(loop([...side(1), ...side(-1).slice(1).reverse()]));      // 远的那侧，脸颊外面不留头发
    g.save(); g.clip(all, 'evenodd'); form(top, H[0], q => { away(q, L, 40, H[1]); if (o.up) { const c = R.pr(...bunAt[R.F.hair]); for (const [a, y, b, t] of [[-26, hl - 8, 46, 2], [16, hl - 8, 30, 1], [54, hl + 20, 14, 1]]) { const p = R.az(a, y, 1.08); ink([p, [lerp(p[0], c[0], .35), lerp(p[1], c[1], .35) - b], [lerp(p[0], c[0], .75), lerp(p[1], c[1], .75) - b * .7]], H[t], t === 2 ? 7 : 4, .8, .4); } } }); g.restore();
    if (o.up) { const s = R.yaw > 0 ? -1 : 1, p = (a, y) => R.az(s * a, y, 1.04); lock([p(63, -40), p(66, -14), p(67, 14), p(62, 38)], 13, H[0], .1); lock([R.az(2 * s, hl - 6, 1.05), R.az(20 * s, hl + 4, 1.06), R.az(36 * s, hl + 28, 1.04)], 13, H[0], .1); }      // 额前、鬓边各掉下来一缕
  }
  function bun(R, o, L) { const H = L.hair, b = bunAt[R.F.hair], c = R.pr(b[0], b[1], b[2]), r = b[3], arc = (q, a0, a1) => Array.from({length: 7}, (_, i) => { const a = lerp(a0, a1, i / 6); return [c[0] + Math.cos(a) * r * 1.06 * q, c[1] + Math.sin(a) * r * .95 * q]; }); form(Array.from({length: 14}, (_, i) => arc(1, i / 14 * TAU, 0)[0]), M(H[0], H[2], .22), q => { away(q, L, 26, H[0]); ink(arc(.55, -2.6, 1.2), H[1], 5, .9, .5); if (L.rim) ink(arc(.95, -1.9, .7), L.rim, 7, .9, .3); }); }
  // 辫子：五节胖鼓鼓的，一节压一节。从耳朵后面出来，跟着头走，往下垂；swing、lift 是动画用的
  function braid(R, o, s, L) {
    const H = L.hair, c = Math.cos(o.roll), n = Math.sin(o.roll), a = R.az(s * 97, 44, 1.08, 1), x0 = a[0] * c - (a[1] - 60) * n, y0 = a[0] * n + (a[1] - 60) * c + 60, sw = Array.isArray(o.swing) ? o.swing[s > 0 ? 1 : 0] : o.swing || 0, li = o.lift || 0, N = 5, step = 37, dk = s * L.dir[0] < 0;
    const at = i => { const t = i / N, v = Math.min(1.35, Math.abs(sw) * t * .9 + li * t * 1.3), d = sw < 0 || !sw && s < 0 ? -1 : 1; let x = x0, y = y0; for (let j = 0; j < 8; j++) { const q = (j + .5) / 8 * i, w = v * q / Math.max(.01, i) * 1.4; x += Math.sin(w) * d * step * i / 8; y += Math.cos(w) * step * i / 8; } return [x + s * 12 * Math.sin(Math.min(1, t * 1.3) * Math.PI) * (1 - li), y, v * d]; };
    const seg = (i, w, h, col, up) => { const p = at(i), q = at(i + .3), an = Math.atan2(q[1] - p[1], q[0] - p[0]) - Math.PI / 2, z = i % 2 ? 1 : -1; g.save(); g.translate(p[0], p[1]); g.rotate(an); up(w, h, z, col); g.restore(); };
    const e = at(N + .1), e2 = at(N + .62), an = Math.atan2(e2[1] - e[1], e2[0] - e[0]) - Math.PI / 2; g.save(); g.translate(e[0], e[1]); g.rotate(an); form([[-7, 0], [7, 0], [17, 22], [8, 44], [0, 38], [-9, 46], [-17, 22]], H[dk ? 1 : 0]); form([[-11, -5], [11, -5], [11, 3], [-11, 3]], M('verm', 'rose', .3)); g.restore();
    for (let i = N - 1; i >= 0; i--) seg(i + .35, 28 - i * 1.4, 27, 0, (w, h, z) => { g.translate(z * 6, 0); g.rotate(z * .5); form([[-w * .86, -h * .5], [-w * .2, -h * .95], [w * .7, -h * .72], [w * 1.04, h * .05], [w * .7, h * .74], [w * .05, h * .98], [-w * .7, h * .66], [-w * 1.02, h * .05]], H[dk ? 1 : 0], q => { g.rotate(-z * .5); away(q, {dir: [L.dir[0] * .5, -1]}, 13, dk ? M(H[1], 'night', .45) : H[1]); if (!dk) form([[-w * .5, -h * .3], [-w * .1, -h * .55], [w * .3, -h * .42], [0, -h * .1]], H[2]); ink([[z * w * .85, -h * .25], [z * w * .1, h * .1], [-z * w * .35, h * .75]], dk ? M(H[1], 'night', .5) : H[1], 4, .9, .3); }); });
  }
  function hairFront(R, o, L) {
    const H = L.hair, dk = s => s * L.dir[0] < 0; if (o.up) return;
    if (R.F.hair === 'braids') for (const s of [-1, 1]) { const c = H[dk(s) ? 1 : 0]; form([R.P(s * -4, -92, 6), R.P(s * 34, -88, 6), R.az(s * 64, -60, 1.06), R.az(s * 78, -20, 1.07), R.az(s * 84, 20, 1.07), R.az(s * 82, 52, 1.05), R.az(s * 72, 34, 1.05), R.az(s * 62, 4, 1.06), R.P(s * 46, -26, 6), R.P(s * 26, -46, 7), R.P(s * 6, -56, 7)], c); if (!dk(s)) ink([R.P(s * 24, -66, 9), R.P(s * 48, -44, 8), R.az(s * 64, -12, 1.08)], H[2], 6, .8, .3); }
    else {
      for (const s of [-1, 1]) { const Z = (a, y, v) => R.az(s * a, y, v); form([Z(44, -80, 1.05), Z(60, -34, 1.06), Z(68, 6, 1.06), Z(70, 44, 1.06), Z(62, 70, 1.12), Z(52, 88, 1.2), Z(80, 94, 1.3), Z(98, 78, 1.34), Z(104, 40, 1.24), Z(100, -10, 1.17), Z(86, -70, 1.1)], H[dk(s) ? 1 : 0]); }
      form([R.P(-60, -88, 5), R.P(60, -88, 5), R.az(66, -34, 1.05), R.P(50, -18, 6), R.P(30, -27, 8), R.P(22, -20, 8), R.P(0, -28, 9), R.P(-20, -20, 8), R.P(-30, -27, 8), R.P(-50, -18, 6), R.az(-66, -34, 1.05)], H[0], () => { for (const x of [-18, 26]) ink([R.P(x * .9, -70, 9), R.P(x, -44, 9), R.P(x * 1.1, -26, 9)], H[1], 4, .8, .4); });
    }
  }

  // ======== 整个头 ========
  function head(who, o = {}, under, over) {
    o = {yaw: 0, pitch: 0, roll: 0, k: .3, eye: 1, mouth: 0, look: [0, 0], light: 'sun', swing: 0, ...o}; const F = PEOPLE[who], L = typeof o.light === 'string' ? light(o.light) : o.light, R = rig(F, o.yaw, o.pitch), old = LW, braids = F.hair === 'braids' && !o.up; LW = o.small ? 1.35 : 1;
    const T = fn => { g.save(); g.translate(0, 60); g.rotate(o.roll); g.translate(0, -60); fn(); g.restore(); };
    T(() => { if (o.up) bun(R, o, L); else form(R.wrap(-90, braids ? 58 : R.chin - 16, y => braids ? 1.07 : 1.12 + .1 * clamp((y + 40) / 120)), L.hair[1]); }); under && under(L, R);
    if (braids) for (const s of [-1, 1]) if (s * o.yaw >= .2) braid(R, o, s, L);
    T(() => { if (!o.up) form(R.wrap(R.top, 40, 1.04), L.hair[1]); face(R, o, L); features(R, o, L); scalp(R, o, L); if (o.up || braids) for (const s of [-1, 1]) ear(R, s, L); hairFront(R, o, L); if (o.hat) hat(R, o, L); if (o.towel) towel(R, L); });
    if (braids) for (const s of [-1, 1]) if (s * o.yaw < .2) braid(R, o, s, L);
    over && over(L, R); LW = old;
  }
  return {head, light, PEOPLE, tools: {M, css, C, form, ink, lock, loop, away}};
})();
