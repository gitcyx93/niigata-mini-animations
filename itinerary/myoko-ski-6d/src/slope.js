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
  const V = {eye: [5.5, 14.2, -6.8], at: [1.0, 9.12, 12], fov: 52};
  const bare = slopeSnow(17, 12, {roll: 1.15});
  // -------- 字 --------
  // 字形取自思源黑体（简体，粗细 720，OFL 许可），存成轮廓，不用等字体加载，哪台机器都一样。原字框 100 × 100，y 向下，基线在 0
  const INK = {
    妙: 'M47.7 -67.8L58.9 -65.7Q58.2 -60.1 57 -54.2Q55.9 -48.4 54.5 -43.2Q53 -37.9 51.4 -34Q50.3 -34.8 48.3 -35.7Q46.4 -36.6 44.5 -37.5Q42.6 -38.4 41.1 -38.9Q42.7 -42.5 44 -47.3Q45.3 -52 46.2 -57.4Q47.1 -62.7 47.7 -67.8ZM76.4 -66.7L87 -70.2Q89.3 -65.8 91.2 -60.9Q93.2 -56 94.7 -51.3Q96.3 -46.5 97.1 -42.7L85.8 -38.7Q85.2 -42.5 83.7 -47.3Q82.2 -52.2 80.3 -57.3Q78.5 -62.3 76.4 -66.7ZM82.6 -35.7L94.1 -32.4Q90 -20.5 82.9 -12.5Q75.8 -4.5 65.7 0.5Q55.5 5.5 42 8.5Q41.1 5.9 39.3 2.7Q37.5 -0.5 35.6 -2.6Q47.8 -4.7 57 -8.6Q66.2 -12.5 72.6 -19.1Q78.9 -25.6 82.6 -35.7ZM62.2 -84.9L73.9 -84.9L73.9 -22.9L62.2 -22.9ZM3.8 -65.2L32.5 -65.2L32.5 -53.9L3.8 -53.9ZM30.2 -65.2L32.2 -65.2L34.2 -65.5L41.4 -64.2Q40.3 -44.7 36.6 -30.7Q33 -16.6 26.4 -6.9Q19.9 2.7 10 8.8Q8.9 6.6 6.9 3.7Q4.8 0.9 2.9 -0.8Q11.3 -5.2 17.1 -13.8Q22.8 -22.4 26.1 -34.9Q29.3 -47.3 30.2 -63ZM4.8 -30.2L12.2 -37.9Q15.9 -35.2 20.2 -32Q24.4 -28.8 28.7 -25.4Q32.9 -22 36.6 -18.9Q40.3 -15.7 42.8 -13.1L34.7 -4Q32.3 -6.6 28.8 -10Q25.3 -13.3 21.1 -16.9Q16.9 -20.4 12.7 -23.9Q8.5 -27.3 4.8 -30.2ZM4.8 -30.2Q6.5 -35.5 8.1 -42.1Q9.8 -48.6 11.3 -55.9Q12.7 -63.3 13.9 -70.6Q15.1 -77.9 15.6 -84.6L27.5 -83.9Q26.6 -76.7 25.2 -69Q23.8 -61.2 22.2 -53.5Q20.6 -45.9 18.8 -38.8Q17 -31.8 15.2 -26Z',
    高: 'M5.4 -75.8L94.2 -75.8L94.2 -65.5L5.4 -65.5ZM30.9 -53.5L30.9 -48.3L69.5 -48.3L69.5 -53.5ZM18.7 -61.7L82.5 -61.7L82.5 -40.1L18.7 -40.1ZM8.2 -36.2L88.4 -36.2L88.4 -26.2L20.1 -26.2L20.1 9L8.2 9ZM79.6 -36.2L92 -36.2L92 -2.2Q92 1.9 90.9 3.8Q89.7 5.8 86.8 6.9Q84 7.9 80 8.1Q75.9 8.3 70.6 8.2Q70.2 6.2 69.1 3.7Q68 1.2 67 -0.7Q69 -0.6 71.2 -0.5Q73.5 -0.4 75.3 -0.5Q77.1 -0.5 77.6 -0.5Q79.6 -0.5 79.6 -2.2ZM41.6 -82.7L54.2 -85.7Q55.6 -82.6 57.1 -78.7Q58.6 -74.9 59.4 -72.3L46 -68.6Q45.4 -71.3 44.1 -75.3Q42.8 -79.3 41.6 -82.7ZM34.1 -22.7L71.3 -22.7L71.3 -0.2L34.1 -0.2L34.1 -8.6L60.5 -8.6L60.5 -14.2L34.1 -14.2ZM27.4 -22.7L38.8 -22.7L38.8 3.9L27.4 3.9Z',
  };
  const WORDS = {妙: {x: -3.3, z: 24.5, s: 7.7, ang: .36, deep: 1.25}, 高: {x: -1.35, z: 12.6, s: 5.9, ang: .36, deep: 1}};
  for (const c in WORDS) WORDS[c].y = bare(WORDS[c].x, WORDS[c].z) - .1;
  const N = 260, LO = -20, SP = 140;          // 距离图：字框外多留 20
  // 点阵里每一点离最近的 on 有多远（格）
  function edt(on) { const f = new Float32Array(N * N), v = new Int32Array(N), z = new Float32Array(N + 1), d = new Float32Array(N); for (let i = 0; i < N * N; i++) f[i] = on[i] ? 0 : 1e8; const line = (o, st) => { let k = 0; v[0] = 0; z[0] = -1e9; z[1] = 1e9; for (let i = 0; i < N; i++) d[i] = f[o + i * st]; for (let q = 1; q < N; q++) { let s; do { const r = v[k]; s = (d[q] + q * q - d[r] - r * r) / (2 * q - 2 * r); } while (s <= z[k] && --k > -1); v[++k] = q; z[k] = s; z[k + 1] = 1e9; } k = 0; for (let q = 0; q < N; q++) { while (z[k + 1] < q) k++; f[o + q * st] = (q - v[k]) ** 2 + d[v[k]]; } }; for (let i = 0; i < N; i++) line(i, N); for (let j = 0; j < N; j++) line(j * N, 1); return f.map(Math.sqrt); }
  const inv = a => a.map(v => v ? 0 : 1), signed = on => { const a = edt(on), b = edt(inv(on)), k = SP / (N - 1); return a.map((v, i) => (v > 0 ? v - .5 : .5 - b[i]) * k); };
  const drawInk = (c, w, lo, sp) => { const q = document.createElement('canvas'); q.width = q.height = w; const x = q.getContext('2d'), k = w / sp; x.setTransform(k, 0, 0, k, -lo * k, w - (9.5 + 1 - lo) * k); x.scale(1, 100 / 97); x.fill(new Path2D(INK[c])); return q; };
  // join：先胖 join 再瘦回来，靠得近的笔画就连上，尖角也圆了
  const field = (c, join) => keep('f' + c + join, () => { const d = drawInk(c, N, LO, SP).getContext('2d').getImageData(0, 0, N, N).data, on = new Uint8Array(N * N); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) on[(N - 1 - j) * N + i] = d[(j * N + i) * 4 + 3] > 127 ? 1 : 0; const k = SP / (N - 1), fat = edt(on).map(v => v * k < join ? 1 : 0), back = edt(inv(fat)); let a = signed(back.map(v => v * k > join ? 1 : 0)); for (let n = 0; n < 3; n++) for (const st of [1, N]) a = a.map((v, i) => i < 2 * st || i >= N * N - 2 * st ? v : (a[i - 2 * st] + 2 * a[i - st] + 2 * v + 2 * a[i + st] + a[i + 2 * st]) / 8); return a; });      // 抹平点阵的台阶
  const samp = (a, x, y) => { let u = clamp((x - LO) / SP) * (N - 1.001), v = clamp((y - LO) / SP) * (N - 1.001); const i = u | 0, j = v | 0; u -= i; v -= j; const n = j * N + i; return (a[n] * (1 - u) + a[n + 1] * u) * (1 - v) + (a[n + N] * (1 - u) + a[n + N + 1] * u) * v; };
  const h3 = (i, j, k) => { let n = Math.imul(i, 374761393) + Math.imul(j, 668265263) + Math.imul(k, 1274126177); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 2147483648 - 1; };
  const n3 = (x, y, z) => { const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z); let u = x - i, v = y - j, w = z - k; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); w = w * w * (3 - 2 * w); const L = (a, b, t) => a + (b - a) * t; return L(L(L(h3(i, j, k), h3(i + 1, j, k), u), L(h3(i, j + 1, k), h3(i + 1, j + 1, k), u), v), L(L(h3(i, j, k + 1), h3(i + 1, j, k + 1), u), L(h3(i, j + 1, k + 1), h3(i + 1, j + 1, k + 1), u), v), w); };
  const smin = (a, b, k) => { const h = Math.max(0, k - Math.abs(a - b)) / k; return Math.min(a, b) - h * h * k * .25; };
  // 一个字的实体（局部米：u 横、v 高、w 厚）：砖缝、塌边、顶上一层软雪
  function solid(c, o) {
    const F = field(c, .9), F2 = field(c, 5), k = o.s / 100, R = .13, row = .62, half = o.deep / 2;
    const S = (u, v, w, fine) => {
      const x = u / k + 50, y = v / k, lump = .07 * n3(u * .9 + 3, v * .9, w * .9 + o.z) + (fine ? .025 * n3(u * 3.1, v * 3.1, w * 3.1) : 0);
      const e2 = samp(F2, x, y) * k; if (e2 > 1.2) return Math.max(e2, Math.abs(w) - half) - .35;
      const d2 = samp(F, x, y) * k, box = (d, w0, t) => { const a = d + R, b = Math.abs(w - w0) - t + R; return Math.hypot(Math.max(a, 0), Math.max(b, 0)) + Math.min(0, Math.max(a, b)) - R; };
      let d = box(d2, 0, half) - lump;
      if (fine) { const j = Math.floor(v / row), fy = Math.abs(v / row - j - .5), q = (u + w * .8) / 1.05 + (j & 1) * .5 + .2 * h3(j, 7, 1), fx = Math.abs(q - Math.floor(q) - .5); d += .035 * Math.max(clamp((fy - .455) / .045), clamp((fx - .47) / .03)) * (.2 + .6 * clamp(n3(u * .7, v * .7 + 9, w * .7) + .5)); }
      const cap = box(samp(F, x, y - .2 / k) * k + .04 + .05 * n3(u * 1.7, 4, w * 1.7), 0, half + .05) - lump * .6;      // 顶上的软雪
      const web = box(e2 + .06, half * .45, half * .5) - lump;                                                            // 笔画之间靠后填的一层雪，把悬空的点托住
      return Math.min(smin(d, cap, .16), web);
    };
    S.rim = (u, v) => samp(F, u / k + 50, v / k) * k; return S;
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
      const shadeT = 3.3 - skyl * 1.0 - bounce + ao * .75, litT = .62 * (1 - clamp(lam * 1.35)) + ao * .5 + .48 * (1 - Math.abs(nn[1])), tone = shadeT + (litT - shadeT) * L, gr = h3(x0 + i, y0 + j, 5);
      const col = press(tone, gr * .6, C), a = clamp((gy + .02) / .1), n = (j * w + i) * 4; im.data[n] = col[0]; im.data[n + 1] = col[1]; im.data[n + 2] = col[2]; im.data[n + 3] = 255 * a;
    }
    x.putImageData(im, 0, 0); return {c: cv2, x: x0, y: y0};
  }
  const bakeWord = (c, sun, colors, height) => { const o = WORDS[c]; return bakeSolid(o, solid(c, o), [.6 * o.s, -.08 * o.s, 1.12 * o.s, 1.2], sun, colors, height); };
  // -------- 缆椅 --------
  const LX = z => 5.95, LH = 7.2, GAP = 11;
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
  const flat = c => keep('m' + c, () => drawInk(c, 320, 0, 100));
  const height = pillow(bare, Object.values(WORDS).flatMap(o => [-.32, .02].map((k, i) => ({x: o.x + k * o.s * Math.cos(o.ang), z: o.z - k * o.s * Math.sin(o.ang), rx: 2.7, rz: 1.9, h: .24}))));
  const sunAt = h => { const a = (h < 14 ? lerp(-38, 74, (h - 9) / 5) : lerp(74, 122, (h - 14) / 1.5)) * Math.PI / 180, el = (h < 12 ? lerp(18, 34, (h - 9) / 3) : lerp(34, 14, (h - 12) / 3.5)) * Math.PI / 180; return [-Math.sin(a) * Math.cos(el), Math.sin(el), -Math.cos(a) * Math.cos(el)]; };
  const TREES = [['t0', 1.1, .7, 8.7], ['t1', -8.4, 18.5, 6.4], ['t2', -12, 24.5, 7.6], ['t3', -11, 29, 5.6], ['t9', -21, 40, 8]];
  // 快慢：keys 是 [[秒, 值], …]，中间顺着走，不会冲过头。返回 u → 值
  //   open：两头之外照原来的速度接着走（给站与站之间的路用），不写就停在头尾的值
  function curve(K, open) {
    const n = K.length, d = K.slice(1).map((k, i) => (k[1] - K[i][1]) / (k[0] - K[i][0])), m = K.map((_, i) => i && i < n - 1 ? d[i - 1] * d[i] <= 0 ? 0 : 2 / (1 / d[i - 1] + 1 / d[i]) : i ? d[n - 2] : d[0]);
    return u => { if (u <= K[0][0]) return K[0][1] + (open ? m[0] * (u - K[0][0]) : 0); if (u >= K[n - 1][0]) return K[n - 1][1] + (open ? m[n - 1] * (u - K[n - 1][0]) : 0); let i = 0; while (u >= K[i + 1][0]) i++; const h = K[i + 1][0] - K[i][0], t = (u - K[i][0]) / h, q = t * t, c = q * t; return (2 * c - 3 * q + 1) * K[i][1] + (c - 2 * q + t) * h * m[i] + (3 * q - 2 * c) * K[i + 1][1] + (c - q) * h * m[i + 1]; };
  }
  // 辫子的惯性：at(u) 是头在世界里的位置，从头算一遍存成表，再按 u 查，所以倒着拖也一样。返回 u → swing（drawPerson 用）
  //   gain 多敏感，most 最多甩多大，w 荡得多快，z 停得多快
  function sway(at, d, {gain = 1, most = 1.6, w = 8.5, z = .24} = {}) {
    const h = 1 / 90, n = Math.ceil(d / h) + 1, P = Array.from({length: n + 2}, (_, i) => at(Math.max(0, (i - 1) * h))), T = [], x = [0, 0, 0], v = [0, 0, 0];
    for (let i = 0; i < n; i++) { T.push([...x]); const a = [0, 1, 2].map(j => -(P[i + 2][j] - 2 * P[i + 1][j] + P[i][j]) / h / h / 9.8 * gain), l = Math.hypot(...a), k = l > 0 ? most * Math.tanh(l / most) / l : 0; for (let j = 0; j < 3; j++) { v[j] += (w * w * (a[j] * k - x[j]) - 2 * z * w * v[j]) * h; x[j] += v[j] * h; } }
    return u => { const f = clamp(u / h, 0, n - 1.001), i = f | 0; return T[i].map((q, j) => lerp(q, T[i + 1][j], f - i)); };
  }
  // -------- 她第一次摔的地方：第 1 镜躺下去，第 4 镜一开头就留着这个坑。位置、姿势、路线、坑都只有这一份，两镜对得死死的 --------
  const FALL = {x: 2.3, z: 10.3, s: 1.3, face: 3.72, up: [0, .96, -.28], width: .85,
    // 从坡上下来，绕过「高」的左边，横着蹭到这里
    run: [[.6, 66, .2], [3.7, 55, .8], [1.8, 46, .9], [4.3, 38, 1], [2.6, 31.5, .8], [4.6, 24, 1], [1.5, 18.3, .7], [-2.6, 17.6, .9], [-4.45, 14.5, 1], [-3.9, 11.3, .8], [-3, 9.5, 1.05], [-2.1, 9.15, 1.15], [-1, 9.25, 1.3], [.2, 9.55, 1.45], [1.2, 9.95, 1.6], [2.1, 10.3, 1.75]],
    // 甩脱的两块板最后在哪：at 是板子中间 [x, z]，f 板尖朝哪，u 板面朝哪，y 离雪面多高。一块横在脚边，一块尾巴扎进雪里斜立着
    skis: {L: {at: [1.5, 8.75], y: .05, f: [-1, .02, -.12], u: [0, 1, .1]}, R: {at: [4.0, 10.5], y: .66, f: [.2, .97, .1], u: [-.35, .1, -.9]}},
    // 仰面躺着，人斜在坡上：一只手甩过头顶，一只横着摊开；一条腿伸直，一条屈着，靴尖朝天
    lie: pose('sitSnow', {hip: [0, .1, -.1], hipR: [0, -68, 0], chest: [0, 0, 0], head: [10, -20, 12], hand: {L: [-.66, .1, -.98], R: [.82, .1, -.5]}, elbow: {L: [-.6, -.6, .4], R: [.6, -.6, .4]},
      foot: {L: [-.3, .1, .7], R: [.5, .1, .5]}, footR: {L: [-24, 72, 0], R: [34, 66, 0]}, knee: {L: [-.3, 1, .2], R: [1, .5, .2]}, curl: {L: .05, R: .05}, mood: 'smile'})};
  // 坑：照她躺下的样子压出来的，不是模子刻的。边是软的、深浅不匀；手臂往下划拉过，留一片扇形的浅痕；横着的那块板压出一道，扎着的那块留个窟窿。worn 0 刚压的，1 被新雪磨圆了
  const pit = worn => {
    const P = FALL, e = V.eye, y = bare(P.x, P.z), J = solvePerson({pose: P.lie, ...big([P.x, y, P.z], P.s, bare), up: P.up, face: P.face, noPoles: true}), w = q => { const r = e.map((v, i) => v + (q[i] - v) * P.s); return [r[0], r[2]]; }, L = [], put = (a, b, r, d) => L.push([...a, ...b, r, d]);
    put(w(J.head), w(J.head), .36, .26); put(w(J.neck), w(J.hip), .33, .3); for (const s of ['L', 'R']) { const q = J.side[s], S = w(q.sho), E = w(q.elb), A = w(q.wri), F = w(q.ank); put(S, E, .2, .24); put(E, A, .19, .22); put(w(J.hip), w(q.knee), .23, .28); put(w(q.knee), F, .21, .26);
      const a0 = Math.atan2(A[1] - S[1], A[0] - S[0]), r = Math.hypot(A[0] - S[0], A[1] - S[1]), up = s === 'L' ? 1 : -1, dir = Math.sign(Math.cos(a0)) || up; for (let i = 1; i < 6; i++) { const a = a0 - dir * i * .16, k = 1.02 - .06 * i; put([S[0] + Math.cos(a) * r * .5, S[1] + Math.sin(a) * r * .5], [S[0] + Math.cos(a) * r * k, S[1] + Math.sin(a) * r * k], .15, .12 - .018 * i); } }
    { const {L: a, R: b} = P.skis, m = k => [a.at[0] + a.f[0] * k * P.s, a.at[1] + a.f[2] * k * P.s], t = [b.at[0] - b.f[0] * .6 * P.s, b.at[1] - b.f[2] * .6 * P.s]; put(m(-.74), m(.8), .08, .09); put(t, t, .1, .14); }
    const n = (x, z, f, k) => Math.sin(x * f + 2.1 * Math.sin(z * f * .7 + k)) * Math.sin(z * f * 1.13 + 1.7 * Math.sin(x * f * .6 + k * 2)), soft = worn ? .36 : .24;
    return (x, z) => {
      if (Math.abs(x - P.x) > 2.6 || Math.abs(z - P.z) > 2.6) return 0; const wob = .04 * n(x, z, 3.6, 1) + .014 * n(x, z, 9, 2); let h = 0, near = 9;
      for (const [a, b, c, d, r, D] of L) { const u = c - a, v = d - b, l = u * u + v * v, t = l ? clamp(((x - a) * u + (z - b) * v) / l) : 0, q = Math.hypot(x - a - u * t, z - b - v * t) - r + wob, g0 = D * (1 - smoother((q + soft * .55) / soft)); if (D > .15) near = Math.min(near, q); h += Math.max(0, .1 - Math.abs(h - g0)) ** 2 / .4 + Math.max(0, g0 - h); }      // 两段接得圆，不留折痕
      const rim = (.04 + .03 * n(x, z, 2.6, 4)) * Math.exp(-(((near - .2) / .13) ** 2)); return worn ? -.55 * h + .35 * Math.max(0, rim) : -h + rim;
    };
  };
  const big = (at, s, h) => { const e = V.eye; return {at: at.map((v, i) => e[i] + (v - e[i]) / s), height: (x, z) => e[1] + (h(e[0] + (x - e[0]) * s, e[2] + (z - e[2]) * s) - e[1]) / s}; };
  // 在一片雪上压出这个坑；画面上占 rect 这一块
  // 坑先按 2.5 厘米一格算成表，雪面要问它几百万次
  const pitTab = worn => keep('pit' + worn, () => { const p = pit(worn), n = 212, e = .025, x0 = FALL.x - 2.65, z0 = FALL.z - 2.65, a = new Float32Array(n * n); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) a[j * n + i] = p(x0 + i * e, z0 + j * e); return (x, z) => { const u = (x - x0) / e, v = (z - z0) / e; if (u < 0 || v < 0 || u >= n - 1 || v >= n - 1) return 0; const i = u | 0, j = v | 0, s = u - i, t = v - j, k = j * n + i; return (a[k] * (1 - s) + a[k + 1] * s) * (1 - t) + (a[k + n] * (1 - s) + a[k + n + 1] * s) * t; }; });
  const dent = (h0, worn) => { const p = pitTab(worn), f = (x, z, d) => h0(x, z, d) + p(x, z); f.base = (x, z) => (h0.base || h0)(x, z) + p(x, z); return f; };
  const dentRect = () => { const v = V3; view3(V); const q = []; for (const x of [-2.1, 2.1]) for (const z of [-2.7, 2.3]) q.push(P3([FALL.x + x, bare(FALL.x + x, FALL.z + z), FALL.z + z])); V3 = v; const X = q.map(p => p[0]), Y = q.map(p => p[1]), a = Math.floor(Math.min(...X)), b = Math.floor(Math.min(...Y)); return [a, b, Math.ceil(Math.max(...X)) - a, Math.ceil(Math.max(...Y)) - b]; };
  // 坑的周围一圈软边：op 为 destination-in 时只留坑，destination-out 时把坑挖掉。轨迹到坑边就淡掉，不会压在坑上
  const dentMask = (x, op, dx = 0, dy = 0, k = 1) => { const v = V3; view3(V); const p = P3([FALL.x - .1, bare(FALL.x, FALL.z + .15), FALL.z + .15]); V3 = v; x.save(); x.globalCompositeOperation = op; x.translate(p[0] - dx, p[1] - dy); x.scale(1.95 * k * p[3], 1.75 * k * p[3]); const q = x.createRadialGradient(0, 0, .62, 0, 0, 1); q.addColorStop(0, 'rgba(0,0,0,1)'); q.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = q; x.fillRect(-50, -50, 100, 100); x.restore(); };
  // 绒球：世界里甩的方向 h 换成头上的格子。离帽顶不超过一小截，不然会飞离帽子
  const pom = (h, k) => { const x = k * v3.dot(h, V3.r), y = -k * v3.dot(h, V3.u); return [26 * Math.tanh(x / 26), y < 0 ? 5 * Math.tanh(y / 5) : 20 * Math.tanh(y / 20)]; };
  // 存图：在自己的一张干净画布上画，画完把 g 换回来。直接抄画面上的那张画布会出错：正常打开时预热是在另一张画布上做的。要一个个像素读回来的才写 read，平常贴图写了反而慢
  const paint = (f, read) => { const k = g, v = V3, c = document.createElement('canvas'); c.width = W; c.height = H; g = c.getContext('2d', {willReadFrequently: !!read}); try { f(); } finally { g = k; V3 = v; } return c; };
  const crop = (c, x, y, w, h) => { const q = document.createElement('canvas'); q.width = w; q.height = h; q.getContext('2d').drawImage(c, x, y, w, h, 0, 0, w, h); return q; };
  return {V, paint, crop, pom, height, bare, sunAt, curve, sway, TREES, WORDS, FALL, dent, dentRect, dentMask,
    casters: TREES.map(([k, x, z, h]) => ({tree: k, x, z, h})),
    wordCasters: Object.entries(WORDS).map(([c, o]) => ({mask: flat(c), key: 'w' + c, x: o.x, z: o.z, y: o.y, w: o.s, h: o.s, ang: o.ang, deep: o.deep})),
    word(c, sun, colors, key = '') { const s = keep('w' + c + key, () => bakeWord(c, sun, colors, height)); g.drawImage(s.c, s.x, s.y); },
    lift,
    // 把人画大 s 倍：沿着视线往镜头挪，画面上脚的位置不变。返回 {at, height}，交给 drawPerson 和 personShadow
    big,
    trees(draw) { [...TREES].sort((a, b) => b[2] - a[2]).forEach(t => draw(...t)); },
  };
})();
