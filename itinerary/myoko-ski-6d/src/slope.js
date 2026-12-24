// ======== 同一片坡：第 1 镜和第 4 镜共用的坡、机位、树、缆椅，还有「妙」「高」两个雪砌的字 ========
// 用法（两镜一样）：
//   view3(SLOPE.V); 天 → 雪面（bakeSnow 或 drawDay，height: SLOPE.height，casters: SLOPE.casters）→ 轨迹、影子 → SLOPE.trees(draw) → SLOPE.word('妙', …) → 人 → SLOPE.lift(u, …)
//   SLOPE.V        机位：站在坡下高处，斜着往坡上看
//   SLOPE.sunAt(h) 几点钟的太阳（从地面指向太阳）。这里的坡朝东南，早上太阳在我们背后，过午在左手，傍晚落到坡顶后面偏左
//   SLOPE.word(字, sun, colors)    画一个雪字；SLOPE.wordCasters 是它们的影子，放进 casters
//   SLOPE.TREES    树的位置，t0 是左下角最近的一棵，px 给大一点
//   SLOPE.lift(u, colors, seats)   右边的缆椅，位置从 u 算，一直往上走。seats(第几张椅子, B, 画椅背上的雪)：要坐人时自己画，B(横, 高, 远) 是椅面旁边的点
const SLOPE = (() => {
  const {add, sub, mul, dot, cross, norm, mix} = v3, css = c => `rgb(${c.map(v => v | 0).join(',')})`;
  const cache = {}, keep = (k, f) => cache[k] || (cache[k] = f());
  const rgbOf = c => Array.isArray(c) ? c : c[0] === '#' ? hex(c).slice(0, 3) : c.match(/[\d.]+/g).slice(0, 3).map(Number);
  const V = {eye: [5.5, 14.2, -6.8], at: [1.0, 8.5, 12], fov: 52};
  const bare = slopeSnow(17, 12, {roll: 1.15});
  // -------- 字 --------
  // 每一笔是一段段有宽度的条：[x0, y0, x1, y1, 粗]，字框 100 × 100，y 向上
  const INK = {
    妙: [[25, 97, 17, 66, 10], [17, 68, 8, 41, 10], [8, 43, 43, 7, 10], [37, 71, 31, 41, 9.5], [32, 43, 19, 20, 9.5], [21, 22, 2, 3, 9], [0, 67, 47, 72, 9.5],
      [74, 98, 74, 43, 10.5], [61, 80, 51, 55, 9], [87, 82, 98, 58, 9], [95, 45, 82, 24, 10], [84, 26, 49, 2, 9.5]],
    高: [[50, 100, 50, 84, 11], [3, 84, 97, 84, 9.5], [26, 73.5, 74, 73.5, 7.5], [26, 56.5, 74, 56.5, 7.5], [29.5, 77, 29.5, 53, 8], [70.5, 77, 70.5, 53, 8],
      [7, 46, 93, 46, 9], [11.5, 50, 11.5, -4, 9.5], [88.5, 50, 88.5, -4, 9.5], [32, 31, 68, 31, 7.5], [32, 10, 68, 10, 7.5], [35.5, 34, 35.5, 6, 8], [64.5, 34, 64.5, 6, 8]],
  };
  const WORDS = {妙: {x: -1.9, z: 26, s: 7.4, ang: .42, deep: 1.15}, 高: {x: -1.3, z: 12.3, s: 6, ang: .4, deep: .95}};
  for (const c in WORDS) WORDS[c].y = bare(WORDS[c].x, WORDS[c].z) - .1;
  const seg = (p, x, y) => { const dx = p[2] - p[0], dy = p[3] - p[1], l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l, X = x - (p[0] + p[2]) / 2, Y = y - (p[1] + p[3]) / 2, a = Math.abs(X * ux + Y * uy) - l / 2, b = Math.abs(Y * ux - X * uy) - p[4] / 2; return Math.hypot(Math.max(a, 0), Math.max(b, 0)) + Math.min(0, Math.max(a, b)); };
  const N = 260, LO = -20, SP = 140;          // 距离图：字框外多留 20
  const field = c => keep('f' + c, () => { const a = new Float32Array(N * N); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { let d = 1e9; const x = LO + i / (N - 1) * SP, y = LO + j / (N - 1) * SP; for (const p of INK[c]) d = Math.min(d, seg(p, x, y)); a[j * N + i] = d; } return a; });
  const samp = (a, x, y) => { let u = clamp((x - LO) / SP) * (N - 1.001), v = clamp((y - LO) / SP) * (N - 1.001); const i = u | 0, j = v | 0; u -= i; v -= j; const n = j * N + i; return (a[n] * (1 - u) + a[n + 1] * u) * (1 - v) + (a[n + N] * (1 - u) + a[n + N + 1] * u) * v; };
  const h3 = (i, j, k) => { let n = Math.imul(i, 374761393) + Math.imul(j, 668265263) + Math.imul(k, 1274126177); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 2147483648 - 1; };
  const n3 = (x, y, z) => { const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z); let u = x - i, v = y - j, w = z - k; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); w = w * w * (3 - 2 * w); const L = (a, b, t) => a + (b - a) * t; return L(L(L(h3(i, j, k), h3(i + 1, j, k), u), L(h3(i, j + 1, k), h3(i + 1, j + 1, k), u), v), L(L(h3(i, j, k + 1), h3(i + 1, j, k + 1), u), L(h3(i, j + 1, k + 1), h3(i + 1, j + 1, k + 1), u), v), w); };
  const smin = (a, b, k) => { const h = Math.max(0, k - Math.abs(a - b)) / k; return Math.min(a, b) - h * h * k * .25; };
  // 一个字的实体（局部米：u 横、v 高、w 厚）：砖缝、塌边、顶上一层软雪
  function solid(c, o) {
    const F = field(c), k = o.s / 100, R = .16, row = .62;
    return (u, v, w, fine) => {
      const x = u / k + 50, y = v / k, lump = .11 * n3(u * .9 + 3, v * .9, w * .9 + o.z) + (fine ? .035 * n3(u * 3.1, v * 3.1, w * 3.1) : 0);
      let d2 = samp(F, x, y) * k; if (d2 > 1.2) return Math.max(d2, Math.abs(w) - o.deep / 2) - .35;
      const box = (d, t) => { const a = d + R, b = Math.abs(w) - t + R; return Math.hypot(Math.max(a, 0), Math.max(b, 0)) + Math.min(0, Math.max(a, b)) - R; };
      let d = box(d2, o.deep / 2) - lump;
      if (fine) { const j = Math.floor(v / row), fy = Math.abs(v / row - j - .5), q = (u + w * .8) / 1.05 + (j & 1) * .5 + .2 * h3(j, 7, 1), fx = Math.abs(q - Math.floor(q) - .5); d += .05 * Math.max(clamp((fy - .455) / .045), clamp((fx - .47) / .03)) * (.35 + .65 * clamp(n3(u * .7, v * .7 + 9, w * .7) + .6)); }
      const cap = box(samp(F, x, y - .27 / k) * k + .02 + .06 * n3(u * 1.7, 4, w * 1.7), o.deep / 2 + .07) - lump * .6;      // 顶上的软雪
      return smin(d, cap, .2);
    };
  }
  const press = (t, gr, C) => { t = Math.min(3.999, Math.max(0, t)); const k = t | 0, f = t - k; let b = (f - .5) / .42 + .5 + gr * .55; b = clamp(b) * .84 + f * .16; return [0, 1, 2].map(i => C[k][i] + (C[k + 1][i] - C[k][i]) * b); };
  // 把一个实体照现在的镜头画成雪：o {x, y, z, ang}，S(u, v, w, 细) 是离表面几米，box [横半宽, 底, 顶, 半厚]
  function bakeSolid(o, S, box, sun0, colors, height) {
    const sun = norm(sun0), C = ['paper', 'half', 'sh1', 'sh2', 'sh3'].map(n => rgbOf(colors[n])), R = [Math.cos(o.ang), 0, -Math.sin(o.ang)], D = [Math.sin(o.ang), 0, Math.cos(o.ang)], [bu, b0, b1, bw] = box;
    const loc = p => { const q = sub(p, [o.x, o.y, o.z]); return [dot(q, R), q[1], dot(q, D)]; }, ld = d => [dot(d, R), d[1], dot(d, D)];
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const u of [-bu, bu]) for (const v of [b0, b1]) for (const w of [-bw, bw]) { const p = P3(add(add([o.x, o.y + v, o.z], mul(R, u)), mul(D, w))); x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0)); x1 = Math.min(W, x1); y1 = Math.min(H, y1); const w = Math.max(1, Math.ceil(x1 - x0)), h = Math.max(1, Math.ceil(y1 - y0)), cv2 = document.createElement('canvas'); cv2.width = w; cv2.height = h; const x = cv2.getContext('2d'), im = x.createImageData(w, h), E = loc(V3.eye), ls = ld(sun), e = .035, lo3 = [-bu, b0, -bw], hi3 = [bu, b1, bw];
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const rd = ld(ray3(x0 + i + .5, y0 + j + .5)); let t = .2, tEnd = 1e9, d = 1, hit = false;
      for (let k = 0; k < 3; k++) { const a = (lo3[k] - E[k]) / rd[k], b = (hi3[k] - E[k]) / rd[k]; t = Math.max(t, Math.min(a, b)); tEnd = Math.min(tEnd, Math.max(a, b)); }
      for (let n = 0; n < 70 && t < tEnd; n++) { d = S(E[0] + rd[0] * t, E[1] + rd[1] * t, E[2] + rd[2] * t, true); if (d < .012) { hit = true; break; } t += Math.max(.015, d * .8); }
      if (!hit) continue;
      const p = [E[0] + rd[0] * t, E[1] + rd[1] * t, E[2] + rd[2] * t], f = (a, b, c2) => S(p[0] + a, p[1] + b, p[2] + c2, true), nn = norm([f(e, 0, 0) - f(-e, 0, 0), f(0, e, 0) - f(0, -e, 0), f(0, 0, e) - f(0, 0, -e)]);
      const wp = [o.x + p[0] * R[0] + p[2] * D[0], o.y + p[1], o.z + p[0] * R[2] + p[2] * D[2]], gy = wp[1] - height(wp[0], wp[2]); if (gy < 0) continue;
      let lam = dot(nn, ls), sh = 1; if (lam > 0) { let s = .1; for (let n = 0; n < 26 && s < 9; n++) { const q = S(p[0] + nn[0] * .05 + ls[0] * s, p[1] + nn[1] * .05 + ls[1] * s, p[2] + nn[2] * .05 + ls[2] * s, false); sh = Math.min(sh, q / s * 14); if (sh < .02) { sh = 0; break; } s += Math.max(.06, q * .85); } }
      let ao = 0; for (const s of [.15, .4, .9]) ao += Math.max(0, s - S(p[0] + nn[0] * s, p[1] + nn[1] * s, p[2] + nn[2] * s, false)) / s / 3;
      const L = clamp(lam * 2.1) * clamp(sh), skyl = .5 + .5 * nn[1], bounce = clamp(1 - gy / 1.6) * .35;      // 背光处：朝天的亮，靠近雪地的被雪地映亮
      const shadeT = 3.3 - skyl * 1.0 - bounce + ao * .75, litT = .62 * (1 - clamp(lam * 1.35)) + ao * .5 + .34 * (1 - Math.abs(nn[1])), tone = shadeT + (litT - shadeT) * L, gr = h3(x0 + i, y0 + j, 5);
      const col = press(tone, gr * .6, C), a = clamp((gy + .02) / .1), n = (j * w + i) * 4; im.data[n] = col[0]; im.data[n + 1] = col[1]; im.data[n + 2] = col[2]; im.data[n + 3] = 255 * a;
    }
    x.putImageData(im, 0, 0); return {c: cv2, x: x0, y: y0};
  }
  const bakeWord = (c, sun, colors, height) => { const o = WORDS[c]; return bakeSolid(o, solid(c, o), [.6 * o.s, -.08 * o.s, 1.12 * o.s, 1.2], sun, colors, height); };
  // -------- 缆椅 --------
  const LX = z => 5.2, LH = 7.2, GAP = 11;
  const cable = z => { const n = Math.floor((z + 4) / 26), k = (z + 4) / 26 - n, a = -4 + n * 26; return lerp(bare(LX(a), a), bare(LX(a + 26), a + 26), k) + LH + 1.6 - 3.2 * k * (1 - k); };
  // riders(i) 返回这张椅子上坐谁 [角色, …]；ride(who, at) 由镜头自己画人
  function lift(u, C, seats) {
    const ln = (a, b, w, c) => { const p = P3(a), q = P3(b); if (p[2] < .5 || q[2] < .5) return; g.strokeStyle = c; g.lineWidth = Math.max(1, w * (p[3] + q[3]) / 2); g.lineCap = 'round'; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.stroke(); };
    const st = css(mix(rgbOf(PAL.steel), rgbOf(C.sh1), .45)), sd = css(mix(rgbOf(PAL.steel2), rgbOf(C.sh2), .42)), L = 9, list = [];
    for (const z of [48, 22]) list.push([z, () => { const x = LX(z) + .85, y = bare(x, z), t = cable(z); ln([x, y - .2, z], [x, t + .5, z], .34, sd); ln([x - .1, y, z], [x - .1, t + .5, z], .2, st); ln([x + .8, t + .35, z], [LX(z) - .35, t + .2, z], .26, sd); ln([x + .8, t + .5, z], [LX(z) - .35, t + .36, z], .16, css(rgbOf(C.paper))); }]);
    const off = (u * 1.9 + 3) % GAP; for (let i = -1; i < 8; i++) { const z = i * GAP + off, id = i - Math.floor((u * 1.9 + 3) / GAP); list.push([z, () => {
      const x = LX(z), t = cable(z), y = t - 2.5, B = (a, b, c) => [x + a, y + b, z + c];
      ln([x, t, z], B(0, 1.2, .1), .07, sd); ln(B(-.85, 1.2, .1), B(.85, 1.2, .1), .07, sd); for (const s of [-.85, .85]) ln(B(s, 1.2, .1), B(s, 0, -.1), .07, sd);
      const f = (pts, c) => { const q = pts.map(p => P3(p).slice(0, 3)); if (q.some(p => p[2] < .6)) return; fP(q.map(p => p.slice(0, 2)), c); };
      f([B(-.85, .55, -.3), B(.85, .55, -.3), B(.85, .08, -.25), B(-.85, .08, -.25)], sd); f([B(-.85, 0, -.25), B(.85, 0, -.25), B(.85, .02, .3), B(-.85, .02, .3)], st);
      if (seats) seats(id, B, () => { ln(B(-.8, .56, -.3), B(.8, .56, -.3), .1, css(rgbOf(C.paper))); }); else { ln(B(-.75, .1, 0), B(.75, .1, 0), .22, css(rgbOf(C.half))); ln(B(-.8, .6, -.3), B(.8, .6, -.3), .11, css(rgbOf(C.paper))); }
    }]); }
    for (let z = 78; z > -4; z -= 2) list.push([z, () => ln([LX(z), cable(z), z], [LX(z - 2), cable(z - 2), z - 2], .045, sd)]);
    list.sort((a, b) => b[0] - a[0]).forEach(q => q[1]());
  }
  const flat = c => keep('m' + c, () => { const q = document.createElement('canvas'); q.width = q.height = 320; const x = q.getContext('2d'); x.lineCap = 'butt'; for (const p of INK[c]) { x.lineWidth = p[4] * 3.2; x.beginPath(); x.moveTo(p[0] * 3.2, 320 - p[1] * 3.2); x.lineTo(p[2] * 3.2, 320 - p[3] * 3.2); x.stroke(); } return q; });
  const height = pillow(bare, Object.values(WORDS).flatMap(o => [-.32, .02].map((k, i) => ({x: o.x + k * o.s * Math.cos(o.ang), z: o.z - k * o.s * Math.sin(o.ang), rx: 2.7, rz: 1.9, h: .24}))));
  const sunAt = h => { const a = (h < 14 ? lerp(-38, 74, (h - 9) / 5) : lerp(74, 122, (h - 14) / 1.5)) * Math.PI / 180, el = (h < 12 ? lerp(18, 34, (h - 9) / 3) : lerp(34, 14, (h - 12) / 3.5)) * Math.PI / 180; return [-Math.sin(a) * Math.cos(el), Math.sin(el), -Math.cos(a) * Math.cos(el)]; };
  const TREES = [['t0', 1.1, .7, 8.7], ['t1', -8.4, 18.5, 6.4], ['t2', -12, 24.5, 7.6], ['t3', -11, 29, 5.6], ['t5', 13.5, 34, 8.5], ['t9', -21, 40, 8]];
  return {V, height, bare, sunAt, TREES, WORDS,
    casters: TREES.map(([k, x, z, h]) => ({tree: k, x, z, h})),
    wordCasters: Object.entries(WORDS).map(([c, o]) => ({mask: flat(c), key: 'w' + c, x: o.x, z: o.z, y: o.y, w: o.s, h: o.s, ang: o.ang, deep: o.deep})),
    word(c, sun, colors, key = '') { const s = keep('w' + c + key, () => bakeWord(c, sun, colors, height)); g.drawImage(s.c, s.x, s.y); },
    lift,
    trees(draw) { [...TREES].sort((a, b) => b[2] - a[2]).forEach(t => draw(...t)); },
  };
})();
