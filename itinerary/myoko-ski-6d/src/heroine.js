// 主角的头：一套三维的头骨和五官位置，转到哪个角度都是同一个人。画法是干净的大形状：不描边、不起颗粒，明暗只有两档
// HEROINE.head('hero', {yaw, pitch, roll, k, eye, …}, 垫在头发和脸之间要画的（脖子、领子）)，画之前先 g.translate / g.scale 到头的位置
// 单位：脸颊半宽约 90；原点在两耳中间；x 右 y 下 z 朝脸的正前方。yaw 正 = 转向画面右，pitch 正 = 低头，roll 正 = 顺时针歪（弧度）
// 表情都是连续的数：k 笑（0 平静 1 大笑）、eye 眼睁多少（0 闭 1 睁）、mouth 嘴张多少（0 到 1）、look [左右, 上下] 眼珠看哪、brow 眉抬多少、flush 脸红几倍
// 穿戴：hat 毛线帽、goggles 雪镜推在帽子上、up 头发挽起来、towel 头顶叠好的毛巾
// bun [x, y, z, 半径] 把发髻挪到别处（露得多一点），耳前两边再各留一缕软的碎发
// slim 下巴收窄多少（0 到 .3），脖子和下巴挨着、看着显方的时候用
// pom   绒球晚一拍甩开多少：[横, 竖]，头自己的格子（绒球半径 47，竖着往下是正，跟着头一起歪），不写就在帽顶正中；写 0 不画绒球
// swing 辫子往哪甩：一个数，或 [左辫, 右辫]，1 约等于辫梢横着甩出半个头宽；lift 辫梢扬起多少（0 垂着 1 平着飞）
// light 'sun' | 'fire' | 'lamp'，或 HEROINE.light('fire', {dir, hat, …}) 改几项；small 小到脸不足 90 像素时写 1，笔画加粗
const HEROINE = (() => {
  const C = c => Array.isArray(c) ? c : /^rgb/.test(c) ? c.match(/[\d.]+/g).slice(0, 3).map(Number) : hex(PAL[c] || c).slice(0, 3), M = (a, b, k) => { a = C(a); b = C(b); return [0, 1, 2].map(i => a[i] + (b[i] - a[i]) * k); }, css = (c, a = 1) => `rgba(${C(c).map(Math.round)},${a})`, D = Math.PI / 180;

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
  let LW = 1, FAR = 0;                                                                          // FAR：人很远，省掉细笔，头型不变
  const loop = (p, shut = true) => { const q = new Path2D(), n = p.length, P = i => shut ? p[(i + n) % n] : p[clamp(i, 0, n - 1)]; q.moveTo(p[0][0], p[0][1]); for (let i = 0; i < (shut ? n : n - 1); i++) { const a = P(i - 1), b = P(i), c = P(i + 1), d = P(i + 2); q.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]); } if (shut) q.closePath(); return q; };
  const form = (p, c, fn) => { const q = p instanceof Path2D ? p : loop(p); g.fillStyle = css(c); g.fill(q); if (fn) { g.save(); g.clip(q); fn(q); g.restore(); } };
  // 一样东西的暗面：形状本身，减去朝光那边挪开的同一个形状，剩下一弯月牙
  const away = (q, L, w, c) => { const n = Math.hypot(...L.dir), b = new Path2D(); b.rect(-4000, -4000, 8000, 8000); b.addPath(q, new DOMMatrix([1, 0, 0, 1, L.dir[0] / n * w, L.dir[1] / n * w])); g.fillStyle = css(c); g.fill(b, 'evenodd'); };
  function ink(p, c, w, a = 1, ends = .2) { if (FAR && w < 5) return;                                                   // 一笔，两头细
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


  // ======== 脸：每个角度手调的样子 ========
  // 平涂的脸不能把五官贴在球上硬转：一到大侧脸、仰头、低头就挤到边上。这里 0、20、40、60、80 度各画好一张（朝画面右），中间平滑过渡；朝左就翻过来
  // out 是脸的外形，从额头右边（远侧）顺时针到额头左边；ne fe 近眼、远眼的 x，fw 远眼的宽窄；nx 鼻子 x，bump 鼻头露在轮廓外多少；mx mw 嘴；nb fb 近、远两片腮红的 x，fbw 远的宽窄
  const TURN = [
    {out: [[52, -90], [84, -50], [90, 0], [87, 42], [67, 82], [32, 108], [0, 115], [-32, 108], [-67, 82], [-87, 42], [-90, 0], [-84, -50], [-52, -90]], ne: -36, fe: 36, fw: 1, nx: 0, bump: 0, mx: 0, mw: 1, nb: -51, fb: 51, fbw: 1},
    {out: [[60, -90], [87, -50], [88, 2], [89, 40], [73, 81], [44, 107], [15, 115], [-23, 111], [-64, 88], [-84, 46], [-90, 4], [-86, -50], [-50, -90]], ne: -20, fe: 49, fw: .96, nx: 17, bump: 0, mx: 16, mw: .97, nb: -37, fb: 63, fbw: .8},
    {out: [[67, -90], [89, -50], [84, 0], [89, 36], [79, 77], [57, 105], [31, 114], [-9, 112], [-53, 91], [-73, 52], [-83, 8], [-83, -50], [-45, -90]], ne: 0, fe: 60, fw: .86, nx: 35, bump: 0, mx: 33, mw: .88, nb: -20, fb: 72, fbw: .5},
    {out: [[71, -90], [90, -50], [81, 0], [87, 34], [81, 74], [66, 103], [45, 113], [6, 111], [-38, 91], [-57, 54], [-70, 12], [-75, -50], [-39, -90]], ne: 22, fe: 68, fw: .62, nx: 55, bump: 0, mx: 50, mw: .74, nb: 1, fb: 77, fbw: 0},
    {out: [[74, -90], [90, -50], [81, 0], [84, 36], [82, 73], [73, 101], [56, 112], [20, 110], [-20, 90], [-41, 54], [-54, 14], [-62, -50], [-32, -90]], ne: 44, fe: 76, fw: 0, nx: 82, bump: 1, mx: 70, mw: .56, nb: 21, fb: 82, fbw: 0},
  ];
  // 低头、仰头 25 度时，正面那条中线上每样东西往下（往上）挪多少；越靠边挪得越少。下巴的宽度不变，只有下巴尖稍微收、放
  const NOD = {down: {brow: 18, eye: 19, blush: 17, nose: 18, mouth: 13, chin: -5, cheek: 4}, up: {brow: -17, eye: -19, blush: -18, nose: -22, mouth: -17, chin: -5, cheek: -9}};
  const mixIn = (a, b, c, d, t) => typeof a === 'number' ? .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t) : a.map((v, i) => mixIn(v, b[i], c[i], d[i], t));
  const flip = K => ({out: K.out.map(([x, y]) => [-x, y]).reverse(), ne: -K.fe, fe: -K.ne, fw: K.fw, nx: -K.nx, bump: 0, mx: -K.mx, mw: K.mw, nb: -K.fb, fb: -K.nb, fbw: K.fbw});
  // 这个角度的脸。a 是 |yaw|（弧度），p 是低头（弧度）；返回朝右的那张，sg 是要不要翻
  function pose(F, yaw, pitch) {
    const sg = yaw < 0 ? -1 : 1, deg = Math.min(80, Math.abs(yaw) / D), i = Math.min(3, deg / 20 | 0), t = deg / 20 - i, A = i ? TURN[i - 1] : flip(TURN[1]), B = TURN[i], E = TURN[i + 1], G = TURN[Math.min(4, i + 2)], q = {}; for (const n in B) q[n] = mixIn(A[n], B[n], E[n], G[n], t);
    const n = pitch >= 0 ? NOD.down : NOD.up, v = clamp(Math.abs(pitch) / D / 25, 0, 1.25), wd = F.at0[1] / 91, hy = F.chin0 / 115, away = Math.max(0, Math.abs(yaw) / D - 80) * 1.7;
    const out = q.out.map(([x, y], j) => [x * wd - away, y > 0 ? (y + (j > 3 && j < 9 ? n.chin * v : j === 3 || j === 9 ? n.cheek * v : j === 4 || j === 8 ? n.cheek * v * .5 : 0)) * hy : y]);
    // 主角的脸比朋友长一点、下巴窄一点：眼睛以下慢慢拉长，两腮往下巴收
    const slim = F.hair === 'braids'; if (slim) { const cx = out[6][0]; for (const [j, k] of [[3, .03], [4, .09], [5, .15], [7, .11], [8, .035], [9, .01]]) out[j][0] = lerp(out[j][0], cx, k); for (const p of out) p[1] += 11 * clamp((p[1] - 10) / 95); }
    const Y = (k, y, x) => y + (slim ? {nose: 2, mouth: 5}[k] || 0 : 0) + n[k] * v * Math.sqrt(1 - Math.min(.75, (x / 105) ** 2));
    return {...q, out, sg, Y, v: pitch < 0 ? -v : v, wd, away, bump: clamp(q.bump), fw: Math.max(0, q.fw), fbw: clamp(q.fbw)};
  }
  const SG = (q, p) => q.sg > 0 ? p : p.map(([x, y]) => [-x, y]);
  function features(R, o, L) {
    const F = R.F, Q0 = R.q, k = o.k, op = o.eye, m = o.mouth, sm = smoother((k - .35) / .4), S = L.skin, INK = M('clothSh', 'skinSh', .08), LINE = M(M('verm', 'clothSh', .5), 'skinSh', .3); if (Q0.away > 34) return;
    g.save(); g.clip(loop(Q0.out)); g.scale(1, 1); const T = (x, y) => [x * Q0.wd - Q0.away, y];
    for (const [x, w] of [[Q0.nb, 1], [Q0.fb, Q0.fbw]]) if (w > .05) { const c = T(x, Q0.Y('blush', F.ey + 27 - 4 * k, x)); g.fillStyle = css(M(S[0], L.blush, .3 * (o.flush || 1))); g.beginPath(); g.ellipse(c[0], c[1], 16 * w, 9.5, 0, 0, TAU); g.fill(); }
    const ex = F.ex / 36, mid = (Q0.ne + Q0.fe) / 2, [rx, ry] = F.er, look = o.look[0] * Q0.sg;
    for (const [e, sq, s] of [[Q0.ne, 1, -1], [Q0.fe, Q0.fw, 1]]) {
      if (sq < .06) continue; const x0 = mid + (e - mid) * ex, c = T(x0, Q0.Y('eye', F.ey, x0)), x = c[0] + look * 3.5 * sq, y = c[1] + o.look[1] * 5.5;
      if (op > .3) { const h = ry * lerp(.42, 1, clamp((op - .3) / .7)) * (op > 1 ? 1 + (op - 1) * .3 : 1), w = rx * Math.min(1, .25 + .75 * sq) * LW ** .5; g.fillStyle = css(INK); g.beginPath(); g.ellipse(x, y, w, h, 0, 0, TAU); g.fill(); g.fillStyle = css('paper'); g.beginPath(); g.arc(x - 2.2 * sq * Q0.sg, y - h * .42, 2.5 * Math.min(1, h / ry + .2) * Math.min(1, sq + .15), 0, TAU); g.fill(); }
      else { const w = 14.5 * sq, b = lerp(6.5, -9.5, sm); ink([-1, -.5, 0, .5, 1].map(t => [c[0] + t * w, c[1] + b * (1 - t * t) - b * .4]), INK, 6, 1, .55); }      // 闭着是一道往下弯的弧，笑起来往上弯
      const by = Q0.Y('brow', F.by, x0) - 5 * k - (o.brow || 0), bw = 12 * Math.max(.3, sq); ink([[c[0] - bw + s, by + (s < 0 ? 1.6 : 1)], [c[0] + s, by - 2.4], [c[0] + bw + s, by + (s < 0 ? 1 : 1.6)]], M(INK, S[1], .3), 5.4, 1, .5);
    }
    { const x = Q0.nx, y = Q0.Y('nose', F.ny, x), c = T(x, y), a = 1 - clamp(Q0.bump * 1.6); if (a > .02) ink([[c[0] - 5, y], [c[0], y + 2.6], [c[0] + 5, y - .6 * clamp(Q0.nx / 20)]], M(S[1], 'skinSh', .5), 4.4, a, .45); }      // 鼻子只有一小笔影；到全侧才变成轮廓上的小圆鼻头
    const w = F.mw * Q0.mw * (1 + .4 * k) * (1 - .3 * m * (1 - k)), cr = o.frown ? 6 * o.frown : -(6 + 6 * k) * clamp(k * 6), gap = m * lerp(10, 25, k), Ts = Array.from({length: 13}, (_, i) => i / 6 - 1), my = Q0.Y('mouth', F.my, Q0.mx) - 2 * k, mx = T(Q0.mx, 0)[0], Q = (t, v) => [mx + t * w, my + v], u = t => cr * t * t, dn = t => u(t) + gap * Math.pow(1 - Math.pow(Math.abs(t), 2.6), .8);
    Q0.mouth = [mx * Q0.sg, my + gap * .4];
    if (o.round && m > .1) form(Array.from({length: 12}, (_, i) => [mx + Math.cos(i / 12 * TAU) * 10.5 * Math.min(1, m) * Q0.mw, my + 3 + Math.sin(i / 12 * TAU) * 13 * Math.min(1, m)]), LINE);      // 惊叫：嘴张成一个小圆
    else if (gap > 3) form(hullless([...Ts.map(t => Q(t, u(t))), ...Ts.slice(1, -1).reverse().map(t => Q(t, dn(t)))]), LINE, () => {
      if (gap > 9) { const c = Q(0, dn(0) + 2); g.fillStyle = css(M('rose', 'verm', .4)); g.beginPath(); g.ellipse(c[0], c[1], w * .62, gap * .36, 0, 0, TAU); g.fill(); if (k > .3) form(hullless([...Ts.map(t => Q(t, u(t) - 2)), ...Ts.slice().reverse().map(t => Q(t, u(t) + gap * .3 * (1 - t ** 4)))]), M('paper', S[1], .06)); } });
    else ink([-1, -.5, 0, .5, 1].map(t => Q(t, u(t) - cr * .4)), LINE, 5.2, 1, .35);
    g.restore();
  }
  const hullless = p => { const q = new Path2D(); p.forEach((a, i) => i ? q.lineTo(a[0], a[1]) : q.moveTo(a[0], a[1])); q.closePath(); return q; };
  function face(R, o, L) {                                                                       // 在朝右的那张里画，朝左的话外面已经翻过来；光的方向也跟着翻
    const S = L.skin, q = R.q, l = {dir: [L.dir[0] * q.sg, L.dir[1]]}, p = loop(q.out); if (q.away > 60) return;
    if (q.v < 0 && !o.slim) form(q.out.map(([x, y], j) => j > 2 && j < 10 ? [x * .97, y - q.v * 9 * clamp((y - 40) / 60)] : [x, y - 6]), S[1]);      // 仰头：下颌底下露出窄窄一条暗面
    if (q.bump > .02) { const y = q.Y('nose', R.F.ny - 4, 70), x = q.out[3][0] - 1; form([[x - 14, y - 22], [x - 1, y - 13], [x + 8 * q.bump, y - 5], [x + 10 * q.bump, y + 3], [x + 4 * q.bump, y + 9], [x - 12, y + 12]], S[l.dir[0] < 0 && !L.under ? 1 : 0]); }
    form(p, S[0], () => { away(p, L.under ? {dir: [l.dir[0], .15]} : {dir: [l.dir[0], l.dir[1] * .7]}, 21, S[1]); });
  }
  // 帽檐落在额头上的影：从帽檐的下边量起，窄窄一道，低头仰头都跟着帽檐走
  const brimShade = (R, o, L) => { if (!o.hat || R.q.away > 34) return; const A = Array.from({length: 13}, (_, i) => R.lim(-96 - R.yaw / D + i * 16)); g.save(); g.clip(loop(SG(R.q, R.q.out))); form([...A.map(a => { const p = R.az(a, brim(a) + 3, 1.2); return [p[0], p[1] + 13]; }), ...A.slice().reverse().map(a => { const p = R.az(a, brim(a) - 30, 1.2); return [p[0], p[1] - 20]; })], M(L.skin[1], 'skinSh', .22)); g.restore(); };
  const ear = (R, s, L, far = .25) => { if (s * R.yaw > far) return; const S = L.skin, c = (a, y, k = 1.03) => R.az(s * a, y, k, 1), dk = s * L.dir[0] < 0 && !L.under; form([c(82, -2), c(87, -11, 1.06), c(95, -10, 1.1), c(99, 4, 1.11), c(97, 17, 1.07), c(91, 30, 1.03), c(84, 32), c(81, 14)], S[dk ? 1 : 0]); ink([c(95, 14, 1.05), c(96, 2, 1.07), c(90, -3, 1.05)], M(S[1], 'skinSh', dk ? .5 : .15), 5, 1, .6); };

  // ======== 帽子、雪镜、毛巾 ========
  let BR = 0;                                                                                   // 帽檐往上提多少：低头时多提一点，眉毛总露在帽檐的影子下面
  const brim = a => -44 - BR + 26 * (1 - Math.cos(a * D)) / 2 * 1.5;
  function hat(R, o, L) {
    const [, W0, F0, B0] = R.at(-60), K = L.hat, big = R.F.hair === 'braids', y1 = R.top - 30 - BR * .5, dome = (a, y) => { if (y > -70) return R.az(a, y, 1.19, 1); const c = Math.cos(a * D), k = 1.19 * Math.sqrt(Math.max(0, 1 - Math.pow(clamp((-70 - y) / (-70 - y1)), 2.4))); return R.pr(Math.sin(a * D) * W0 * k, y, c * (c > 0 ? F0 : B0) * k); }, A = Array.from({length: 21}, (_, i) => R.lim(-95 - R.yaw / D + i * 9.5)), E = (dy, s) => A.map(a => R.az(a, brim(a) + dy, s));
    if (o.pom !== 0 && big) { const pm = Array.isArray(o.pom) ? o.pom : [0, 0], p0 = R.pr(0, R.top - 66 - BR * .5, -20), p = [p0[0] + pm[0], p0[1] + pm[1]], r = 47; form(Array.from({length: 18}, (_, i) => { const a = i / 18 * TAU, k = r * (i % 2 ? 1.05 : .96); return [p[0] + Math.cos(a) * k, p[1] + Math.sin(a) * k]; }), K[0], q => away(q, L, 22, K[1])); }
    const P = []; for (let j = 0; j <= 10; j++) for (let i = 0; i < 30; i++) P.push(dome(i * 12 - 180, lerp(brim(i * 12 - 180) - 16, y1, j / 10)));
    const rib = M(K[1], 'sh3', .3), lo = E(3, 1.2), hi = E(-32, 1.22), n = lo.length - 1, cap = (a, b, s) => [[a[0] + s * 5, lerp(a[1], b[1], .25)], [a[0] + s * 5, lerp(a[1], b[1], .75)]];
    g.save(); g.clip(poly([[lo[0][0] - 40, lo[0][1] - 8], ...lo.map(p => [p[0], p[1] - 8]), [lo[n][0] + 40, lo[n][1] - 8], [400, -500], [-400, -500]])); form(round(hull(P), 36), K[0], q => { away(q, L, 44, K[1]); for (const a of [-75, -38, 0, 38, 75]) { const b = R.lim(a); if (b === a) ink([dome(a, -84), dome(a, -122), dome(a, -148)], rib, 4.5, .55, .5); } });
    g.restore();
    form([...lo, ...cap(lo[n], hi[n], 1), ...hi.slice().reverse(), ...cap(hi[0], lo[0], -1)], K[0], q => { away(q, {dir: [L.dir[0], 0]}, 34, K[1]); if (L.under) form([...E(-40, 1.25), ...E(-22, 1.2).reverse()], K[1]); for (let a = -108; a <= 108; a += 18) if (R.lim(a) === a) ink([R.az(a, brim(a) - 3, 1.2), R.az(a, brim(a) - 27, 1.22)], rib, 5, .55, .7); });
    if (o.goggles) { g.save(); g.translate(0, -BR * .8);
      const G = (a, y, s) => R.az(a, y, s), dk = M('cloth', 'clothSh', .5), gy = -101; for (const s of [-1, 1]) { const p = [40, 60, 80, 100, 120].map(a => s * a); form([...p.map(a => G(a, gy - 11 + Math.abs(a) * .1, 1.21)), ...p.slice().reverse().map(a => G(a, gy + 11 + Math.abs(a) * .1, 1.21))], dk); }
      const ring = (w, h, s) => [[-w, -2], [-w * .9, -h * .74], [-w * .5, -h], [0, -h], [w * .5, -h], [w * .9, -h * .74], [w, -2], [w * .9, h * .7], [w * .5, h], [w * .14, h * .82], [-w * .14, h * .82], [-w * .5, h], [-w * .9, h * .7]].map(([a, y]) => R.az(a, gy + y, s, 1));
      const shell = (w, h, s) => round(hull(ring(w, h, s)), 30); form(shell(58, 31, 1.29), dk); form(shell(50, 23.5, 1.34), L.lens ? L.lens[0] : M('lampO', 'ember', .3), q => { away(q, L, 13, L.lens ? L.lens[1] : M('ember', 'verm', .35)); ink([G(-24, gy - 22, 1.34), G(-31, gy, 1.34), G(-36, gy + 18, 1.34)], L.lens ? M(L.lens[0], 'paper', .5) : M('lampO', 'paper', .65), 9, 1, .8); }); g.restore();
    }
  }
  function towel(R, L) {                                                                        // 叠成厚厚一方，压在头顶：前面看得见三层，右边是折过去的圆边
    const K = L.hat, w = 60, d = 34, th = 60, P = (x, h, z) => R.pr(x, R.top + 10 - h + 11 * Math.pow(Math.abs(x) / w, 2) + 5 * (z / d) ** 2, z + 2), xs = [-1, -.6, -.2, .2, .6, 1].map(k => k * w), t3 = th / 3;
    form([...xs.map(x => P(x, th, -d)), P(w + 2, th, 0), ...xs.slice().reverse().map(x => P(x, th, d)), P(-w - 2, th, 0)], K[0]);
    form(round(hull([0, .33, .66, 1].flatMap(h => [-d, d].flatMap(z => [w * .3, w + 4].map(x => P(x, h * th, z))))), 24), K[1]); form([...xs.map(x => P(x * .97, th, -d * .8)), ...xs.slice().reverse().map(x => P(x * .97, th, d))], K[0]);      // 侧面压暗一档
    for (let i = 0; i < 3; i++) { const a = i * t3, b = a + t3, e = [4, 7, 3][i]; form([...xs.map(x => P(x, b, d)), P(w + e, (a + b) / 2, d), ...xs.slice().reverse().map(x => P(x, a, d)), P(-w - e, (a + b) / 2, d)], K[0], () => { form(hullless([...xs.map(x => P(x * 1.2, a + t3 * .36, d)), ...xs.slice().reverse().map(x => P(x * 1.2, a - 6, d))]), K[1]); }); }
  }

  // ======== 头发 ========  几大块，发丝线最多两三根
  const bunAt = {braids: [0, -104, -138, 58], bob: [0, -96, -138, 44]};
  // 远侧脸颊外面不留头发：正面时脸两边都有头发，越侧越收
  const farClip = R => { const q = R.q, t = R.F.hair === 'braids' ? smoother((Math.abs(R.yaw) - .04) / .3) : smoother((Math.abs(R.yaw) - .08) / .5); if (t < .01 || q.away > 0) return; const e = (1 - t) * 26 - 1, A = q.out, P = [[A[0][0] + e + 27, A[0][1]]]; for (let i = 1; i < 5; i++) for (let j = 0; j < 6; j++) { const p = mixIn(A[i - 1], A[i], A[i + 1], A[i + 2], j / 6); P.push([p[0] + e + 6 * t * clamp((56 - p[1]) / 34), p[1]]); } P.push([A[5][0] + e, A[5][1]]); const all = new Path2D(); all.rect(-500, -500, 1000, 1000); all.addPath(poly(SG(q, [...P, [P[P.length - 1][0], 200], [260, 200], [260, -90]]))); g.clip(all, 'evenodd'); };
  function scalp(R, o, L) {
    const H = L.hair, q = R.q, top = loop(R.wrap(R.top, 40, y => o.up ? 1.055 + .05 * clamp((20 - y) / 60) : 1.055)), hl = o.up ? -70 : -80, all = new Path2D();
    if (q.away > 60) { form(top, H[0], z => away(z, L, 40, H[1])); return; }      // 背过去了：整片头发
    // 发际：额头一道，两鬓贴着脸的外形往里收一点
    const c = q.out, hx = clamp(q.nx, 0, 60) * .8, y0 = hl + (q.v > 0 ? 14 : 10) * q.v, I = [[c[1][0] - 9 + 9 * clamp(q.nx / 30), -46 + 8 * q.v], [c[2][0] + 14, -4], [c[3][0] + 20, 40], [c[4][0] + 30, 100], [0, 190], [c[8][0] - 10, 100], [c[9][0] + 9, 46], [c[10][0] + 15, 6], [c[11][0] + 20, -40 + 6 * q.v], [hx - 34, y0 + 4], [hx, y0 - 2], [hx + 30, y0 + 4]]; all.rect(-500, -500, 1000, 1000); all.addPath(loop(SG(q, I)));
    g.save(); farClip(R); g.clip(all, 'evenodd'); form(top, H[0], z => { away(z, L, 40, H[1]); if (o.up) { const c = R.pr(...(o.bun || bunAt[R.F.hair])); for (const [a, y, b, t] of [[-26, hl - 8, 46, 2], [16, hl - 8, 30, 1]]) { const p = R.az(a, y, 1.08); ink([p, [lerp(p[0], c[0], .35), lerp(p[1], c[1], .35) - b], [lerp(p[0], c[0], .75), lerp(p[1], c[1], .75) - b * .7]], H[t], t === 2 ? 7 : 4, .8, .4); } } }); g.restore();
  }
  function bun(R, o, L) { const H = L.hair, b = (o.bun || bunAt[R.F.hair]), c = R.pr(b[0], b[1], b[2]), r = b[3], arc = (q, a0, a1) => Array.from({length: 7}, (_, i) => { const a = lerp(a0, a1, i / 6); return [c[0] + Math.cos(a) * r * 1.06 * q, c[1] + Math.sin(a) * r * .95 * q]; }); form(Array.from({length: 14}, (_, i) => arc(1, i / 14 * TAU, 0)[0]), M(H[0], H[2], .22), q => { away(q, L, 26, H[0]); ink(arc(.55, -2.6, 1.2), H[1], 5, .9, .5); if (L.rim) ink(arc(.95, -1.9, .7), L.rim, 7, .9, .3); }); }
  // 辫子：五节胖鼓鼓的，一节压一节。从耳朵后面出来，跟着头走，往下垂；swing、lift 是动画用的
  function braid(R, o, s, L) {
    const H = L.hair, c = Math.cos(o.roll), n = Math.sin(o.roll), a = R.az(s * 97, 44, 1.08, 1), x0 = a[0] * c - (a[1] - 60) * n, y0 = a[0] * n + (a[1] - 60) * c + 60, sw = Array.isArray(o.swing) ? o.swing[s > 0 ? 1 : 0] : o.swing || 0, li = o.lift || 0, N = 5, step = 37, dk = s * L.dir[0] < 0;
    const at = i => { const t = i / N, v = Math.min(1.35, Math.abs(sw) * t * .9 + li * t * 1.3), d = sw < 0 || !sw && s < 0 ? -1 : 1; let x = x0, y = y0; for (let j = 0; j < 8; j++) { const q = (j + .5) / 8 * i, w = v * q / Math.max(.01, i) * 1.4; x += Math.sin(w) * d * step * i / 8; y += Math.cos(w) * step * i / 8; } return [x + s * 12 * Math.sin(Math.min(1, t * 1.3) * Math.PI) * (1 - li), y, v * d]; };
    const seg = (i, w, h, col, up) => { const p = at(i), q = at(i + .3), an = Math.atan2(q[1] - p[1], q[0] - p[0]) - Math.PI / 2, z = i % 2 ? 1 : -1; g.save(); g.translate(p[0], p[1]); g.rotate(an); up(w, h, z, col); g.restore(); };
    const e = at(N + .1), e2 = at(N + .62), an = Math.atan2(e2[1] - e[1], e2[0] - e[0]) - Math.PI / 2; g.save(); g.translate(e[0], e[1]); g.rotate(an); form([[-7, 0], [7, 0], [17, 22], [8, 44], [0, 38], [-9, 46], [-17, 22]], H[dk ? 1 : 0]); form([[-11, -5], [11, -5], [11, 3], [-11, 3]], M('verm', 'rose', .3)); g.restore();
    for (let i = N - 1; i >= 0; i--) seg(i + .35, 28 - i * 1.4, 27, 0, (w, h, z) => { g.translate(z * 6, 0); g.rotate(z * .5); form([[-w * .86, -h * .5], [-w * .2, -h * .95], [w * .7, -h * .72], [w * 1.04, h * .05], [w * .7, h * .74], [w * .05, h * .98], [-w * .7, h * .66], [-w * 1.02, h * .05]], H[dk ? 1 : 0], q => { g.rotate(-z * .5); away(q, {dir: [L.dir[0] * .5, -1]}, 13, dk ? M(H[1], 'night', .45) : H[1]); if (!dk) form([[-w * .5, -h * .3], [-w * .1, -h * .55], [w * .3, -h * .42], [0, -h * .1]], H[2]); ink([[z * w * .85, -h * .25], [z * w * .1, h * .1], [-z * w * .35, h * .75]], dk ? M(H[1], 'night', .5) : H[1], 4, .9, .3); }); });
  }
  function hairFront(R, o, L) {
    const H = L.hair, dk = s => s * L.dir[0] < 0;
    const q = R.q, c = q.out; if (q.away > 34) return;
    if (R.F.hair === 'braids') {      // 中分：两缕从同一条缝分开，斜着扫过太阳穴，收在耳朵前面；侧过去远的那缕跟着变窄
      g.save(); farClip(R); const hx = clamp(q.nx, 0, 70) * .9, dy = q.v * 11, e0 = R.az(-q.sg * 81, 10, 1.03, 1)[0] * q.sg, P = (x, y) => [x, y + dy], w = 1 - clamp(q.nx / 62), fx = c[2][0], y3 = c[3][0], n1 = Math.max(c[10][0] + 17, e0 + 12), n2 = Math.max(c[9][0] + 9, e0 + 7), f1 = fx - lerp(7, 17, w), f2 = y3 - lerp(4, 9, w);
      const near = [P(hx - 1, -100), P(hx - 1, -70), P(lerp(hx, n1, .3), -57), P(lerp(hx, n1, .68), -36), [lerp(hx, n1, .94), -10], [n1 - 1, 12], [n2 - 2, 36], [n2 - 8, 54], [c[10][0] - 8, 24], [c[11][0] - 10, -20], [c[12][0] - 20, -80]];
      const far = [P(hx + 1, -100), P(hx + 1, -70), P(lerp(hx, f1, .3), -58), P(lerp(hx, f1, .68), -39), [lerp(hx, f1, .95), -14], [f1 + 2, 6], [f2, 26], [y3 + 2, lerp(40, 54, w)], [y3 + 8, 14], [fx + 9, -24], [c[0][0] + 20, -84]];
      for (const [p, s] of [[near, -1], [far, 1]]) { const d = dk(s * q.sg); form(SG(q, p), d ? M(H[0], H[1], .6) : H[0]); if (s < 0) ink(SG(q, [P(lerp(hx, n1, .12), -72), P(lerp(hx, n1, .55), -52), [lerp(hx, n1, .97), -14]]), d ? H[0] : H[2], 5, .8, .3); } g.restore(); }
    else {
      const w = 1 - clamp(q.nx / 62), dy = q.v * 9, X = (n, d, y) => [c[n][0] + d, y + dy], near = [X(12, 6, -92), X(11, 22, -44), X(10, 20, 2), X(9, 15, 42), X(8, 6, 74), X(8, -4, 96), X(9, -20, 88), X(10, -24, 44), X(11, -20, -20), X(12, -30, -80)], far = [X(0, -4, -92), X(1, -22 * w, -44), X(2, -19 * w, 2), X(3, -14 * w, 42), X(4, -5 * w, 72), X(4, 6 * w, 94), X(3, 20 * w, 86), X(2, 22 * w, 44), X(1, 18 * w, -20), X(0, 28, -80)];
      g.save(); farClip(R); for (const [p, s] of [[near, -1], [far, 1]]) if (s < 0 || w > .12) form(SG(q, p), H[dk(s * q.sg) ? 1 : 0]); g.restore();
      form([R.P(-60, -88, 5), R.P(60, -88, 5), R.az(66, -34, 1.05), R.P(50, -18, 6), R.P(30, -27, 8), R.P(22, -20, 8), R.P(0, -28, 9), R.P(-20, -20, 8), R.P(-30, -27, 8), R.P(-50, -18, 6), R.az(-66, -34, 1.05)], H[0], () => { for (const x of [-18, 26]) ink([R.P(x * .9, -70, 9), R.P(x, -44, 9), R.P(x * 1.1, -26, 9)], H[1], 4, .8, .4); });
    }
  }

  // ======== 整个头 ========
  function head(who, o = {}, under, over) {
    o = {yaw: 0, pitch: 0, roll: 0, k: .3, eye: 1, mouth: 0, look: [0, 0], light: 'sun', swing: 0, ...o}; const F = PEOPLE[who], P0 = o.pitch, L = typeof o.light === 'string' ? light(o.light) : o.light, R = rig(F, o.yaw, clamp(P0, -.6, .6) * .7), old = LW, braids = F.hair === 'braids' && !o.up, tails = braids && o.tails !== 0; LW = o.small ? 1.35 : 1; BR = braids ? 13 + 15 * clamp(P0 / .45, -.4, 1.2) : 7 + 8 * clamp(P0 / .45, 0, 1); FAR = o.far; F.at0 = [0, R.at(0)[1]]; F.chin0 = R.chin; R.q = pose(F, o.yaw, P0); if (o.slim) { const c = R.q.out; for (const [j, k] of [[3, .4], [4, 1], [5, .9], [7, .7], [8, .12]]) c[j][0] = lerp(c[j][0], c[6][0], o.slim * k); } if (o.up) { const c = R.q.out; c[7][0] += 7; c[8][0] += 13; c[8][1] -= 3; c[9][0] += 7; } const turned = fn => { g.save(); g.scale(R.q.sg, 1); fn(); g.restore(); };
    const T = fn => { g.save(); g.translate(0, 60); g.rotate(o.roll); g.translate(0, -60); fn(); g.restore(); };
    T(() => { if (o.up) bun(R, o, L); else { g.save(); farClip(R); form(R.wrap(-90, braids ? 58 : R.chin - 22, y => braids ? 1.07 : 1.09 + .07 * clamp((y + 40) / 120)), L.hair[1]); g.restore(); } }); under && under(L, R);
    if (tails) for (const s of [-1, 1]) if (s * o.yaw >= .2) braid(R, o, s, L);
    T(() => { if (!o.up) { g.save(); farClip(R); form(R.wrap(R.top, 40, 1.04), L.hair[1]); for (const s of [-1, 1]) if (s * o.yaw > 0) ear(R, s, L, .34); g.restore(); } turned(() => face(R, o, L)); brimShade(R, o, L); turned(() => features(R, o, L)); scalp(R, o, L); hairFront(R, o, L); if (F.hair === 'braids' && R.q.away < 34) for (const s of [-1, 1]) ear(R, s, L, 0); if (o.hat) hat(R, o, L); if (o.towel) towel(R, L); });
    if (tails) for (const s of [-1, 1]) if (s * o.yaw < .2) braid(R, o, s, L);
    over && over(L, R); LW = old; FAR = 0; const mp = R.q.mouth || [0, 69], c = Math.cos(o.roll), n = Math.sin(o.roll); return {mouth: [mp[0] * c - (mp[1] - 60) * n, mp[0] * n + (mp[1] - 60) * c + 60]};
  }
  return {head, light, PEOPLE, tools: {M, css, C, form, ink, lock, loop, away}};
})();
