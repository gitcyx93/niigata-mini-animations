// 第 4 镜 → 第 5 镜：沿着她刚画出的那条轨迹，从高处落到坡下、人的高度
// 贯穿的东西是这条轨迹：上头翻过坡顶，下头一直连着她。从头到尾是同一条，只是弯慢慢变成第 5 镜的样子
//   0～0.3 镜头先抬头，她从画面下边出去，坡顶后面露出天、山和太阳 → 0.2～0.7 镜头往坡下退着落，雪面从脚下往前飞 → 0.5 往后她又在轨迹那一头出现，越来越远 → 0.9 落稳，就是第 5 镜第一格
// 坐标用第 5 镜的（米）。第 4 镜的坡往远处挪 SHIFT 米，让两镜里的她站在同一个地方；坡的高低、轨迹的左右、镜头都从那边匀着走到这边，所以两头正好对上
// 雪面逐像素算：每一点落在坡上哪里，再到两镜烘焙好的雪面里取颜色，先取第 4 镜的，慢慢换成第 5 镜的。画面以外没有烘焙到的地方，取最近的边，顺着飞的方向拉长
(() => {
  const LEN = .9, Q = .35, QW = W * Q, QH = H * Q, DEG = Math.PI / 180, SWAP = .2;      // SWAP：她在画面外，从第 4 镜那一刻换到第 5 镜那一刻
  // Q：雪面用多大的画布算，W、H 乘上它都要是整数
  const cvs = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; c.x = c.getContext('2d', {willReadFrequently: true}); return c; };
  const sst = (a, b, x) => smoother((x - a) / (b - a));
  // 第 4 镜正好到头的那一刻她已经不画了，所以取早一丝的那一格
  // 第 4 镜最后一条轨迹的中线，和 3-days.js 里第 5 条是同一个式子
  const laneA = z => lerp(5.8, -.4, (z - 3) / 49) + (1 + (z - 8) * .01) * .9 * Math.sin(z / 15 * TAU + 3.3) + .35 * Math.exp(-(((z - 10) / 5.5) ** 2));

  // 画面下边左右两组旧轨迹的中线，和 3-days.js 里第 2、3 条（左）、第 4 条（右）同一个式子。没有烘焙到的近处照它接着弯，不在接缝上折一下
  const old = (a, b, A, L, ph, dg) => z => lerp(a, b, (z - 3) / 49) + dg * Math.exp(-(((z - 10) / 5.5) ** 2)) + (1 + (z - 8) * .01) * A * Math.sin(z / L * TAU + ph);
  const o1 = old(2.7, -9.8, .5, 13, 4, -2.1), o2 = old(3.7, -4.8, .6, 13.5, 2.9, -2.9), oldL = z => (o1(z) + o2(z)) / 2, oldR = old(4.8, -6.4, .7, 15.5, 3.9, 1.35);

  let P = null;
  function parts() {
    if (P) return P;
    const g0 = g, v0 = V3, K = SCN[4].kit, dA = CUT[4] - GAP[3] - CUT[3] - .001, A = SLOPE.V, big = SLOPE.big, lift = SLOPE.lift, trees = [...SLOPE.TREES], M = cvs(W, H);
    let only = null, seats = null, count = 0, her = null;
    // 第 4 镜最后一格拆开：雪面、每棵树、另外两个滑雪的人、她。让它自己画，一次少画一样，相减就是那一样
    const shoot = (who, tree) => { only = who; count = 0; SLOPE.TREES.length = 0; if (tree) SLOPE.TREES.push(tree); M.x.setTransform(1, 0, 0, 1, 0, 0); M.x.clearRect(0, 0, W, H); g = M.x; SCN[3].draw(dA, dA, CUT[4] - GAP[3]); return M.x.getImageData(0, 0, W, H); };
    let snowA, bits;
    try {
      SCN[3].draw(dA, dA, CUT[4] - GAP[3]);      // 两镜先各自画一遍，把它们自己的底图、小图存好
      SCN[4].draw(0, DUR[4], CUT[4]);
      SLOPE.TREES.length = 0; SLOPE.lift = (u, C, f) => { seats = [u, C, f]; };
      SLOPE.big = (at, s, h) => { const i = count++; if (s === 1.3) her = at; if (only === i) spots[i] = at; return only === i ? big(at, s, h) : {at: [0, -900, -900], height: () => -900}; };
      const spots = []; snowA = shoot(null); const base = snowA.data;
      const cut = (im, at) => { const d = im.data; let a = W, b = H, x1 = -1, y1 = -1; for (let i = 0, n = 0; n < d.length; i++, n += 4) { if (Math.abs(d[n] - base[n]) + Math.abs(d[n + 1] - base[n + 1]) + Math.abs(d[n + 2] - base[n + 2]) < 4) d[n + 3] = 0; else { const x = i % W, y = i / W | 0; if (x < a) a = x; if (x > x1) x1 = x; if (y < b) b = y; if (y > y1) y1 = y; } } if (x1 < 0) return null; const c = cvs(x1 - a + 1, y1 - b + 1); c.x.putImageData(im, -a, -b); view3(A); const p = P3(at); return {c, at, x: a - p[0], y: b - p[1], k: p[3], z: p[2]}; };
      bits = trees.map(t => cut(shoot(null, t), [t[1], SLOPE.bare(t[1], t[2]), t[2]])); for (let i = 0; i < 3; i++) { const im = shoot(i); bits.push(cut(im, spots[i])); }
      bits.forEach((b, i) => { if (b) { b.her = i === bits.length - 1; if (!i) b.near = trees[0][3]; } });      // 最近那棵在第 4 镜里下半截在画面外，相减抠不全，改用它现成的小图 bits = bits.filter(Boolean);
    } finally { SLOPE.lift = lift; SLOPE.big = big; SLOPE.TREES.length = 0; SLOPE.TREES.push(...trees); g = g0; }
    // 第 5 镜：雪面一张，天和山一张
    const B = cvs(W, H); B.x.drawImage(K.ground(), 0, 0, W, H); const snowB = B.x.getImageData(0, 0, W, H), sky = cvs(W, H); g = sky.x; try { K.air(); } finally { g = g0; }
    const top = new Int32Array(W); for (let x = 0; x < W; x++) { let y = 0; while (y < H - 1 && snowB.data[(y * W + x) * 4 + 3] < 255) y++; top[x] = y + 1; }
    const f0 = K.at(0), f1 = K.at(.05), SHIFT = f0.z - her[2], road = Array.from({length: 1200}, (_, i) => trackAt(K.PATH, i / 1199));
    const laneB = z => { if (z >= road[0].z) return road[0].x; let a = 0, b = 1199; while (b - a > 1) { const m = a + b >> 1; road[m].z > z ? a = m : b = m; } return lerp(road[a].x, road[b].x, (road[a].z - z) / (road[a].z - road[b].z || 1)); };
    const kA = Math.tan(17 * DEG), up = K.prof(f0.z) - kA * her[2], hillA = z => kA * (z - SHIFT) + up;
    // 飞过去时脚下的雪纹：一张循环的小图
    const NN = 256, grit = new Float32Array(NN * NN); { const v = (x, y, m, k, s) => { const i = Math.floor(x), j = Math.floor(y), a = smoother(x - i), b = smoother(y - j), h = (p, q) => rnd((p % m) * 7.13 + s, (q % k) * 3.71) - .5; return lerp(lerp(h(i, j), h(i + 1, j), a), lerp(h(i, j + 1), h(i + 1, j + 1), a), b); }; for (let y = 0; y < NN; y++) for (let x = 0; x < NN; x++) grit[y * NN + x] = v(x / NN * 24, y / NN * 9, 24, 9, 1) + .7 * v(x / NN * 60, y / NN * 22, 60, 22, 9) + .5 * v(x / NN * 128, y / NN * 64, 128, 64, 5); }
    const c = cvs(QW, QH), im = c.x.createImageData(QW, QH);
    const pitch = (e, a) => Math.asin(v3.norm(v3.sub(a, e))[1]), yaw = (e, a) => { const d = v3.sub(a, e); return Math.atan2(d[0], d[2]); };
    V3 = v0; return P = {K, A, seats, snowA: new Uint32Array(snowA.data.buffer), snowB: new Uint32Array(snowB.data.buffer), top, sky, bits, her, f0, f1, SHIFT, up, hillA, laneB, grit, c, im, px: new Uint32Array(im.data.buffer),
      from: {x: A.eye[0], z: A.eye[2] + SHIFT, up: A.eye[1] - kA * A.eye[2], pitch: pitch(A.eye, A.at), yaw: yaw(A.eye, A.at), fov: A.fov}, to: {x: K.VIEW.eye[0], z: K.VIEW.eye[2], up: K.VIEW.eye[1] - K.prof(K.VIEW.eye[2]), pitch: pitch(K.VIEW.eye, K.VIEW.at), yaw: 0, fov: K.VIEW.fov}};
  }

  // 镜头：先抬头，再落，再退；三样错开，落稳时一起慢下来
  function look(s) {
    const {from: a, to: b, hillA, K} = parts(), t = clamp(s / LEN), late = (t0, p) => { const q = clamp((t - t0) / (1 - t0)); return q; };
    const go = e => e * e * (3 - 2 * e), tilt = 1 - (1 - go(clamp(t / .72))) ** 1.15, fall = go(late(.04)) , back = go(late(.02)), q = go(clamp((t - .05) / .8));
    const hill = z => lerp(hillA(z), K.prof(z), q), z = lerp(a.z, b.z, back), pitch = lerp(a.pitch, b.pitch, tilt), yaw = lerp(a.yaw, b.yaw, go(clamp(t / .8))), eye = [lerp(a.x, b.x, back), hill(z) + a.up * (b.up / a.up) ** fall, z];
    return {t, q, hill, back, view: {eye, at: v3.add(eye, [Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)]), fov: lerp(a.fov, b.fov, t)}};
  }
  const NZ = 700, NM = 2048, M0 = -3, M1 = 1.2, hitZ = new Float32Array(NM), T = {}, proj = v => { view3(v); return {...V3}; };
  for (const k of ['sh', 'ya', 'yb', 'za', 'zb', 'ol', 'or']) T[k] = new Float32Array(NM);

  function snowfield(L, cam) {
    const {SHIFT, hillA, K, A, laneB, snowA, snowB, top, grit, c, im, px} = parts(), {t, q, hill} = L, [ex, ey, ez] = cam.eye;
    // 视线斜多少，落在坡上多远：先列成表。过了坡顶就看不见了
    hitZ.fill(0); let pm = -1e9, pz = ez + .3, best = 0; for (let i = 0; i <= NZ; i++) { const z = ez + .3 + 520 * (i / NZ) ** 3, m = (hill(z) - ey) / (z - ez); if (m > pm) { const a = Math.max(0, Math.ceil((pm - M0) / (M1 - M0) * NM)), b = Math.min(NM - 1, Math.floor((m - M0) / (M1 - M0) * NM)); for (let j = a; j <= b; j++) hitZ[j] = lerp(pz, z, clamp(((j / NM) * (M1 - M0) + M0 - pm) / (m - pm))); pm = m; } pz = z; } best = pm;
    // 两张底图最下边一行落在坡上多远。比这更近的没有烘焙到，就沿着坡把那一行拉长
    const vA = proj(A), vB = proj(K.VIEW), {sh, ya, yb, za, zb, ol, or} = T, bx = new Float32Array(NM), low = (v, h) => { V3 = v; let o = 0; for (const x of [2, W - 3]) { const d = ray3(x, H - 5); let a = 0, b = 60; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; v.eye[1] + d[1] * m > h(v.eye[2] + d[2] * m) ? a = m : b = m; } o = Math.max(o, v.eye[2] + d[2] * a); } return o; }, lowA = low(vA, z => Math.tan(17 * DEG) * z), lowB = low(vB, K.prof), xL = oldL(lowA), xR = oldR(lowA), on = sst(0, .1, L.t);
    for (let j = 0; j < NM; j++) { const z = hitZ[j]; if (!z) continue; const zf = Math.max(z, 30), a = laneA(zf - SHIFT), b = laneB(zf), x = lerp(a, b, q); sh[j] = x - a; bx[j] = x - b; za[j] = Math.max(z - SHIFT, lowA - 3 * (1 - sst(0, .1, L.t))); ya[j] = Math.tan(17 * DEG) * za[j]; zb[j] = Math.max(z, lowB); yb[j] = K.prof(zb[j]); const n = Math.min(lowA, Math.max(z - SHIFT, -8)); ol[j] = (oldL(n) - xL) * on; or[j] = (oldR(n) - xR) * on; }
    const w = sst(.12, .62, t), w1 = Math.round(w * 256), w0 = 256 - w1, rush = Math.sin(Math.PI * clamp((t - .06) / .94)) ** 1.2, {f, r, u, F} = cam, kM = NM / (M1 - M0), iF = 1 / F;
    const [arx, , arz] = vA.r, [afx, afy, afz] = vA.f, [aux, auy, auz] = vA.u, aF = vA.F, [aex, aey, aez] = vA.eye, [, bfy, bfz] = vB.f, [, buy, buz] = vB.u, bF = vB.F, [bex, bey, bez] = vB.eye, G = 46 * rush, LOW = H / 2 - 4, edge = F * Q * .7;
    for (let j = 0, n = 0; j < QH; j++) { const sy = (H / 2 - (j + .5) / Q) * iF, ax = f[0] + u[0] * sy, ay = f[1] + u[1] * sy, az = f[2] + u[2] * sy;
      for (let i = 0; i < QW; i++, n++) {
        const sx = ((i + .5) / Q - W / 2) * iF, dz = 1 / (az + r[2] * sx), m = ay * dz; let e = (m - M0) * kM | 0; if (e < 0) e = 0; if (e >= NM || m >= best) { px[n] = 0; continue; } if (!hitZ[e]) e--; const rim = (best - m) * edge;
        const e1 = e + 1 < NM && hitZ[e + 1] ? e + 1 : e, fr = (m - M0) * kM - e, z = hitZ[e] + (hitZ[e1] - hitZ[e]) * fr, x = ex + (ax + r[0] * sx) * dz * (z - ez); let ra = 0, ga = 0, ba = 0;
        if (w0 > 0) { const x0 = x - sh[e], s0 = (x0 - xL - ol[e]) / (xR - xL + or[e] - ol[e]), X = x0 - aex - (s0 <= 0 ? ol[e] : s0 >= 1 ? or[e] : ol[e] + (or[e] - ol[e]) * s0), Y = ya[e] + (ya[e1] - ya[e]) * fr - aey, Z = za[e] + (za[e1] - za[e]) * fr - aez, d = X * afx + Y * afy + Z * afz, k = aF / (d > 3 ? d : 3); let vx = (X * arx + Z * arz) * k, vy = -(X * aux + Y * auy + Z * auz) * k; if (vy > LOW) vy = LOW; let a = W / 2 + vx | 0, b = H / 2 + vy | 0; if (a < 2) a = 2; else if (a > W - 3) a = W - 3; if (b < 2) b = 2; else if (b > H - 3) b = H - 3; const c = snowA[b * W + a]; ra = c & 255; ga = c >> 8 & 255; ba = c >> 16 & 255; }
        if (w1 > 0) { const Y = yb[e] + (yb[e1] - yb[e]) * fr - bey, Z = zb[e] + (zb[e1] - zb[e]) * fr - bez, d = Y * bfy + Z * bfz, k = bF / (d > .3 ? d : .3); let vx = (x - bx[e] - bex) * k, vy = -(Y * buy + Z * buz) * k; if (vy > LOW) vy = LOW; let a = W / 2 + vx | 0, b = H / 2 + vy | 0; if (a < 2) a = 2; else if (a > W - 3) a = W - 3; if (b < top[a]) b = top[a]; else if (b > H - 3) b = H - 3; const c = snowB[b * W + a]; ra = ra * w0 + (c & 255) * w1 >> 8; ga = ga * w0 + (c >> 8 & 255) * w1 >> 8; ba = ba * w0 + (c >> 16 & 255) * w1 >> 8; }
        if (G > 1) { const D = z - ez, v = (grit[((z * 11 | 0) & 255) << 8 | (x * 26 | 0) & 255] * (D > 9 ? 9 / D : D < 5 ? D / 5 : 1) + (D < 7 ? grit[((z * 37 | 0) & 255) << 8 | (x * 90 | 0) & 255] * (1 - D / 7) : 0)) * G; ra += v * 1.15; ga += v; ba += v * .6; if (ra > 255) ra = 255; else if (ra < 0) ra = 0; if (ga > 255) ga = 255; else if (ga < 0) ga = 0; if (ba > 255) ba = 255; else if (ba < 0) ba = 0; }
        px[n] = (rim < 1 ? rim * 255 | 0 : 255) << 24 | ba << 16 | ga << 8 | ra;
      } }
    c.x.putImageData(im, 0, 0); sky(cam, best); g.drawImage(c, 0, 0, W, H);
  }
  // 天和山：只跟着镜头转。山脚总压在坡顶后面，坡顶升起来多少，山就跟着露多少
  const MB = 814;      // 第 5 镜里山脚的高度，要和 scenes/4-last.js 里 bakeMountain 的位置一致（314 + 500）
  function sky(cam, best) {
    const {sky: S, to} = parts(), k = cam.F / (H / 2 / Math.tan(to.fov * DEG / 2)), y = Math.atan2(cam.f[0], cam.f[2]), w = W * k, X = clamp((W - w) / 2 - Math.tan(y) * cam.F, Math.min(0, W - w), 0);
    const crest = x => { const sx = (x - W / 2) / cam.F, m = best, a = cam.f[1] - m * (cam.f[2] + cam.r[2] * sx), b = cam.u[1] - m * cam.u[2]; return H / 2 + a / b * cam.F; }, foot = Math.max(crest(0), crest(W)) + 12 * (1 - sst(.6, .95, k)), Y = Math.max(foot, H / 2 + (MB - H / 2) * k + Math.tan(Math.asin(cam.f[1]) - to.pitch) * cam.F) - MB * k; if (foot < -20) return;
    g.drawImage(S, 0, 0, W, 2, -2, -2, W + 4, Math.max(0, Y) + 4); g.drawImage(S, 0, 0, W, MB, X, Y, w, MB * k);
  }

  // 轨迹：两道细槽，从坡顶一直连到她脚下
  const mix = (a, b, k) => mixc(rgbOf(a), rgbOf(b), k), rgbOf = c => Array.isArray(c) ? c : c[0] === '#' ? hex(c) : c.match(/\d+/g).map(Number);
  const middle = (z, q) => lerp(laneA(z - P.SHIFT), P.laneB(z), q);
  function track(L, zh, alpha) {
    const pts = [], {q, hill} = L, {K} = P; let lx = -1e4, ly = 0;
    for (let i = 0; i <= 260; i++) { const z = zh + (100 - zh) * (i / 260) ** 1.5, x = middle(z, q), p = P3([x, hill(z), z]); if (p[2] < .7) continue; const e = .1, p2 = P3([middle(z + e, q), hill(z + e), z + e]), l = Math.hypot(p2[0] - p[0], p2[1] - p[1]) || 1, m = (hill(z) - V3.eye[1]) / (z - V3.eye[2]), m2 = (hill(z + .5) - V3.eye[1]) / (z + .5 - V3.eye[2]); if (m2 < m) break; pts.push([p[0], p[1], -(p2[1] - p[1]) / l, (p2[0] - p[0]) / l, p[3]]); }
    if (pts.length < 3) return;
    const band = (c, off, wd) => { g.fillStyle = c; g.beginPath(); const E = pts.map((p, i) => { const k = p[4], o = off(k), w = wd(k) * (.75 + .5 * rnd(i, 3)); return [p[0] + p[2] * (o - w), p[1] + p[3] * (o - w), p[0] + p[2] * (o + w), p[1] + p[3] * (o + w)]; }); E.forEach((e, i) => i ? g.lineTo(e[0], e[1]) : g.moveTo(e[0], e[1])); for (let i = E.length - 1; i >= 0; i--) g.lineTo(E[i][2], E[i][3]); g.fill(); };
    g.globalAlpha = alpha; const C = K.LOOK, day = snowLook('day');
    for (const sg of [-1, 1]) { const o = k => sg * Math.max(1.6, k * .2), w = k => Math.max(.7, k * lerp(.05, .07, q)); band(mix(day.sh1, C.sh2, q), o, w); band(mix(day.sh2, C.sh3, q), k => o(k) - w(k) * .4, k => w(k) * .45); band(mix(day.paper, [255, 244, 214], q), k => o(k) + w(k) * 1.2, k => w(k) * lerp(.12, .3, q)); }
    g.globalAlpha = 1;
  }
  // 飞过镜头的雪：停在半空的几粒，镜头从它们中间穿过去，拖一小道
  function dust(s, cam) {
    const a = Math.sin(Math.PI * clamp((s / LEN - .05) / .95)) ** .8; if (a <= .01) return; const v1 = proj(look(Math.max(0, s - .022)).view); view3(cam); const now = [], n = 150;
    for (let i = 0; i < n; i++) { const z = lerp(0, 34, rnd(i, 61)) + 1.5, x = (rnd(i, 62) - .5) * 14 + lerp(0, 5, z / 34), y = look(s).hill(z) + 5 * rnd(i, 63) ** 1.6 + .05; now.push([x, y, z, i]); }
    g.lineCap = 'round'; for (const [x, y, z, i] of now) { V3 = cam; const p = P3([x, y, z]); if (p[2] < .5) continue; V3 = v1; const o = P3([x, y, z]); if (o[2] < .3) continue; const r = Math.min(5.5, Math.max(1.2, p[3] * (.008 + .012 * rnd(i, 64)))); g.strokeStyle = i % 3 ? 'rgb(255,252,242)' : 'rgb(255,238,200)'; g.globalAlpha = a * .7; g.lineWidth = r; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(p[0] + clamp((o[0] - p[0]) * .5, -70, 70), p[1] + clamp((o[1] - p[1]) * .5, -70, 70) + .1); g.stroke(); }
    V3 = cam; g.globalAlpha = 1;
  }

  function draw(s) {
    const {K, bits, seats, her, f0, f1, SHIFT, up} = parts(), v0 = V3;
    if (s <= 0) { const d = CUT[4] - GAP[3] - CUT[3] - .001; SCN[3].draw(d, d, CUT[4] - GAP[3]); return; }
    const L = look(s), {t, q, hill} = L, cam = proj(L.view), spread = 30 * t * t;
    snowfield(L, cam); view3(cam);
    // 她在哪：先接着第 4 镜往下滑一点；到画面外以后，换成第 5 镜那一刻往前倒
    const first = s < SWAP, left = LEN - s, zh = first ? f0.z - 3.2 * s : f0.z - (f1.z - f0.z) / .05 * left * Math.exp(-left / .12);
    track(L, zh, sst(.22, .55, t));
    // 第 4 镜的树和人往两边让开，第 5 镜的树从两边合进来；远的先画
    const all = [];
    for (const b of bits) { if (b.her && !first) continue; const [x, y, z] = b.at, side = b.her ? 0 : Math.sign(x - laneA(z)) * spread * (1 + z / 30), Z = b.her ? zh : z + SHIFT, X = b.her ? middle(Z, q) : x + side, Y = hill(Z) + (b.at[1] - Math.tan(17 * DEG) * z) * (1 - q), p = P3([X, Y, Z]); if (p[2] < .6) continue; if (b.near) { all.push([Z, () => snowTree('t0w', X, Z, b.near, {y: Y, shape: 't0', colors: K.LOOK})]); continue; } const k = p[3] / b.k; all.push([Z, () => g.drawImage(b.c, p[0] + b.x * k, p[1] + b.y * k, b.c.width * k, b.c.height * k)]); }
    const come = 26 * (1 - sst(.15, .95, t)) ** 1.5; if (t > .15) for (const T of K.TREES) all.push([T.z, () => snowTree(T.key, T.x + Math.sign(T.x) * come, T.z, T.h, {y: hill(T.z), sun: K.SUN, height: K.height, colors: K.LOOK})]);
    if (!first) { const x = middle(zh, q), y = hill(zh), me = K.rider({...f0, x, y, z: zh}), big = lerp(1.3, 1, sst(SWAP, .6, s)), near = K.rider({...f0, ...Object.fromEntries(['x', 'y', 'z'].map((c, i) => [c, cam.eye[i] + ([x, y, zh][i] - cam.eye[i]) / big]))}), p = P3([x, y + .8, zh]); if (p[2] > .9 && p[0] > -200 && p[0] < W + 200 && p[1] < H + 300) { me.shade(sst(SWAP, .42, s)); all.push([zh, () => near.draw()]);      // 第 4 镜里她画大了 1.3 倍，在这里慢慢收回来
 } }
    all.sort((a, b) => b[0] - a[0]).forEach(a => a[1]());
    if (t > .7) K.plume(sst(.7, .92, t));
    // 缆椅在头顶，往右让出去
    if (t < .5) { view3({eye: [cam.eye[0] - 160 * t * t, cam.eye[1] - up + (hillAt0(L)), cam.eye[2] - SHIFT], at: v3.add([cam.eye[0] - 160 * t * t, cam.eye[1] - up + hillAt0(L), cam.eye[2] - SHIFT], cam.f), fov: L.view.fov}); SLOPE.lift(seats[0] + s, seats[1], seats[2]); }
    view3(cam); dust(s, cam);
    // 最后几格镜头几乎不动了，换上第 5 镜自己的那一张，细节在这时变清楚
    const end = sst(.92, .998, t); if (end > 0) { const c = P.last || (P.last = cvs(W, H)); if (!P.lastOk) { const g0 = g; g = c.x; try { SCN[4].draw(0, DUR[4], CUT[4]); } finally { g = g0; } P.lastOk = 1; } g.globalAlpha = end; g.drawImage(c, 0, 0); g.globalAlpha = 1; }
    else paperGrain(); V3 = v0;
  }
  // 坡的高低变了，缆椅跟着抬起或放下同样多
  const hillAt0 = L => { const z = L.view.eye[2]; return P.hillA(z) - L.hill(z); };
  link(3, {
    len: LEN, draw,
    cam: s => { const a = SCN[3].cam(DUR[3], DUR[3]), b = SCN[4].cam(0, DUR[4]), k = smoother(s / LEN); return a.map((v, i) => lerp(v, b[i], k)); },
    moments: () => [['l4_tilt', '抬头，坡顶后面露出天', .05, .4], ['l4_dive', '沿轨迹往坡下落，雪面飞过去', .12, .75], ['l4_land', '落稳在人的高度', LEN]],
  });
})();
