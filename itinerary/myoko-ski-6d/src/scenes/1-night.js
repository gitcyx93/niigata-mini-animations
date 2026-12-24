// 第 2 镜：赤仓温泉夜滑。主角自己的眼睛：坐在缆椅上往下看，两条腿和雪板悬在雪道上空
// 静帧：u = 2.4 秒
// 层次：夜空 → 雪道（烘焙，三盏灯）→ 灯杆、缆车柱、钢索 → 树和人 → 雪粉 → 半空里的细雪 → 自己的腿（烘焙成两张，每帧只轻轻晃）→ 眼前的几片雪
// 画面上的主光是左边那盏橙灯。腿的受光也按这三盏灯在世界里的方向算，不另外编
(() => {
  const {add, sub, mul, dot, cross, norm, mix, len} = v3, sst = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
  const rgb = c => Array.isArray(c) ? c.slice(0, 3) : c[0] === '#' ? hex(c).slice(0, 3) : c.match(/[\d.]+/g).slice(0, 3).map(Number), mx = (a, b, k) => mixc(rgb(a), rgb(b), k);     // 两色之间混，混过的还能再混
  const rgbS = c => `rgb(${c.map(v => v | 0).join(',')})`;
  const store = {}, keep = (k, f) => store[k] || (store[k] = f());
  const SUN = norm([-.5, .7, .3]), C = snowLook('night');                     // 夜里的底光：很弱的一点天光
  const hill = keep('hill', () => pillow(slopeSnow(7, 7, {crest: 52, roll: 1.15}), [{x: 6.5, z: 9, rx: 3, rz: 1.6, h: .5}, {x: 5.5, z: 19, rx: 3, rz: 1.8, h: .25}, {x: 3.6, z: 25, rx: 1.3, rz: 1, h: .45}, {x: 3.6, z: 47, rx: 1.3, rz: 1, h: .5}, {x: -6.05, z: 11.2, rx: .62, rz: .5, h: .24}, {x: 6.75, z: 21, rx: .6, rz: .5, h: .24}, {x: -6.65, z: 34, rx: .7, rz: .6, h: .28}]));
  const EYE = [0, hill(0, 0) + 8.75, 0], VIEW = {eye: EYE, at: [-1.75, EYE[1] - 5.1, 10], fov: 71, roll: -2};
  const LAMP = [[-4.9, 11.2, PAL.lampO, 4.4, 14, 1.3], [5.6, 21, PAL.lampP, 5, 14, 1], [-5.5, 34, PAL.lampC, 4.2, 17, 1.1]];
  const lights = LAMP.map(([x, z, c, up, reach, power]) => lampPool(x, z, c, {height: hill, up, reach, power})), lampAt = i => [LAMP[i][0], hill(LAMP[i][0], LAMP[i][1]) + LAMP[i][3], LAMP[i][1]];
  const TREES = [['s2a', -11.6, 18.5, 6], ['s2b', -13.2, 25, 6], ['s2c', 10.5, 25, 7], ['s2d', 13, 31, 9], ['s2e', -13, 36, 5.2], ['s2f', 9.5, 41, 7.5], ['s2g', -17, 45, 5], ['s2h', 15, 44, 9]].sort((a, b) => b[2] - a[2]);
  const OLD = [{points: [[1, 50], [-3, 41], [2.5, 33], [-2.5, 25], [2.8, 17.5], [1.2, 10], [3.5, 3]]}, {points: [[-7, 48], [-3.5, 39], [-7.5, 31], [-4, 23], [-7.8, 17], [-9, 11]]}];
  // 滑进橙光里的人：一路弯下来
  const RUN = [[4, 41], [.4, 36], [-1.6, 30.5], [.6, 25], [2.6, 19.8], [-1.7, 15.2], [-3.3, 12], [-2.1, 8], [1, 4.5]], runAt = u => .745 + .035 * (u - 2.4);
  const upAt = (x, z) => norm([hill(x - .4, z) - hill(x + .4, z), .8, hill(x, z - .4) - hill(x, z + .4)]);

  // ---- 细线条和硬的东西：柱、钢索 ----
  const rod = (a, b, r, col, min = 1) => { const p = P3(a), q = P3(b); if (p[2] < .3 || q[2] < .3) return; const w = Math.max(min, r * 2 * p[3]), v = Math.max(min, r * 2 * q[3]), l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, nx = -(q[1] - p[1]) / l / 2, ny = (q[0] - p[0]) / l / 2; fP([[p[0] + nx * w, p[1] + ny * w], [q[0] + nx * v, q[1] + ny * v], [q[0] - nx * v, q[1] - ny * v], [p[0] - nx * w, p[1] - ny * w]], col); };
  const NB = mx(PAL.night, PAL.night2, .35);
  function tower(x, z, h, hit, k) {                                          // 缆车柱：下粗上细，顶上一根横担，两头各一排轮子
    const y = hill(x, z), top = y + h, side = mx(PAL.night2, PAL.steel, .25);
    rod([x, y - .3, z], [x, top, z], .3, NB); for (let q = 0; q < 14; q++) rod([x - .17, y - .1 + (h + .1) * q / 14, z], [x - .17, y - .1 + (h + .1) * (q + 1.05) / 14, z], .08, mx(side, hit, k * (1 - q / 14) ** 1.6)); rod([x - 2.6, top, z], [x + 2.6, top, z], .16, NB); rod([x - 2.6, top + .12, z], [x + 2.6, top + .12, z], .05, side);
    for (const s of [-1, 1]) rod([x + s * 2.4, top - .15, z - 1.1], [x + s * 2.4, top - .15, z + 1.1], .13, NB);
  }
  const LINE = [[3.6, 4, 10.6], [3.6, 25, 8.2], [3.6, 47, 7.2]], ropeY = z => { const y = i => hill(LINE[i][0], LINE[i][1]) + LINE[i][2]; const i = z < 25 ? 0 : 1, a = LINE[i][1], b = LINE[i + 1][1], k = (z - a) / (b - a); return lerp(y(i), y(i + 1), k) - (i ? .1 : .3) * 4 * k * (1 - k); };
  function lift(u) {
    const x0 = LINE[0][0];
    for (const s of [2.4, -2.4]) for (let z = 8; z < 60; z += 1.5) rod([x0 + s, ropeY(z), z], [x0 + s, ropeY(z + 1.5), z + 1.5], .025, mx(PAL.night2, PAL.sh3, .55), 1.6);
    for (let i = 2; i >= 0; i--) for (const s of [1, -1]) {                   // 前后的空缆椅，一条上山一条下山
      const z = 17 + i * 15 + s * .9 * (u - 2.4) + (s < 0 ? 0 : 6); if (z > 58) continue; const x = x0 + s * 2.4, y = ropeY(z), c = mx(NB, PAL.sh3, .2);
      rod([x, y, z], [x, y - 1.7, z], .035, c, 1.5); for (const q of [-.75, .75]) rod([x + q, y - 1.7, z], [x + q, y - 2.5, z], .04, c, 1.4); rod([x - .75, y - 1.7, z], [x + .75, y - 1.7, z], .04, c, 1.4); rod([x - .8, y - 2.15, z], [x + .8, y - 2.15, z], .16, NB, 2); rod([x - .8, y - 2.5, z], [x + .8, y - 2.5, z], .06, mx(NB, PAL.sh1, .45), 2);
    }
  }
  function lampPost(i) {                                                     // 灯杆立在光的外侧，灯头朝雪道低着
    const [lx, z, c] = LAMP[i], dir = i === 1 ? -1 : 1, x = lx - dir * 1.15, y0 = hill(x, z), y1 = lampAt(i)[1], hd = [x + dir * .55, y1, z - .1], p = P3(hd), k = p[3], glow = (a, r, f) => { g.globalCompositeOperation = 'lighter'; glowAt(rgb(c), a, p[0], p[1] + .08 * k, r * k, r * k, f); g.globalCompositeOperation = 'source-over'; };
    glow(.5, 2.3, 2.4); rod([x, y0 - .1, z], [x, y1 + .1, z], .065, mx(NB, c, .1), 2); rod([x, y1 + .05, z], hd, .045, NB, 2);
    g.save(); g.translate(p[0], p[1]); g.rotate(dir * .3); fE(0, .1 * k, .27 * k, .11 * k, mx(c, PAL.paper, .75)); fE(0, 0, .31 * k, .15 * k, mx(NB, c, .25)); fE(-.02 * k, -.07 * k, .25 * k, .1 * k, mx(PAL.sh2, PAL.night2, .25)); fE(-.05 * k, -.1 * k, .17 * k, .06 * k, PAL.sh1); g.restore(); glow(.38, .7, 1.8);
  }

  // ======== 自己的腿：真的按三维算一遍，存成两张图 ========
  // 坐标：原点在眼睛，x 右、y 上、z 缆椅往前。长度米
  const N3 = (x, y, z) => { const f = Math.floor, i = f(x), j = f(y), k = f(z), e = t => t * t * (3 - 2 * t), u = e(x - i), v = e(y - j), w = e(z - k), h = (a, b, c) => { let q = Math.imul(a, 374761393) ^ Math.imul(b, 668265263) ^ Math.imul(c, 1274126177); q = Math.imul(q ^ (q >>> 13), 1103515245); return ((q ^ (q >>> 16)) >>> 0) / 2147483648 - 1; }; const m = (a, b, t) => a + (b - a) * t; return m(m(m(h(i, j, k), h(i + 1, j, k), u), m(h(i, j + 1, k), h(i + 1, j + 1, k), u), v), m(m(h(i, j, k + 1), h(i + 1, j, k + 1), u), m(h(i, j + 1, k + 1), h(i + 1, j + 1, k + 1), u), v), w); };
  const smin = (a, b, k) => { const h = clamp(.5 + .5 * (b - a) / k); return b + (a - b) * h - k * h * (1 - h); };
  const cap = (p, a, b, r0, r1) => { const x = p[0] - a[0], y = p[1] - a[1], z = p[2] - a[2], X = b[0] - a[0], Y = b[1] - a[1], Z = b[2] - a[2], h = clamp((x * X + y * Y + z * Z) / (X * X + Y * Y + Z * Z)); return Math.hypot(x - X * h, y - Y * h, z - Z * h) - r0 - (r1 - r0) * h; };
  const box = (a, b, c, A, B, D, r) => { const x = Math.abs(a) - A + r, y = Math.abs(b) - B + r, z = Math.abs(c) - D + r; return Math.hypot(Math.max(x, 0), Math.max(y, 0), Math.max(z, 0)) + Math.min(0, Math.max(x, y, z)) - r; };
  const LEG = {
    L: {hip: [-.13, -.98, -.12], knee: [-.17, -.82, .35], ank: [-.16, -1.12, .71], toe: 10, tip: 3, roll: -5, seed: 3, hand: true},
    R: {hip: [.13, -.98, -.12], knee: [.17, -.83, .34], ank: [.17, -1.07, .74], toe: -12, tip: 7, roll: 6, seed: 8},
  };
  // 材质：0 雪裤 1 靴壳 2 钢扣 3 板面 4 板上的橙条 5 板边的钢刃 6 雪 7 手套 8 雪衣袖子
  const MAT = [[mx(PAL.cloth, PAL.cloth2, .55), PAL.cloth, PAL.clothSh], [PAL.cloth2, mx(PAL.cloth2, PAL.cloth, .55), PAL.clothSh], [PAL.half, PAL.steel, PAL.steel2], [mx(PAL.cloth, PAL.steel, .4), mx(PAL.cloth, PAL.clothSh, .4), PAL.clothSh], [PAL.lampO, mx(PAL.lampO, PAL.cloth, .4), mx(PAL.lampO, PAL.clothSh, .7)], [PAL.half, PAL.steel, PAL.steel2], [PAL.half, mx(PAL.sh1, PAL.sh2, .6), PAL.sh3], [PAL.cloth2, mx(PAL.cloth2, PAL.cloth, .5), PAL.clothSh], [PAL.hero, mx(PAL.hero, PAL.heroSh, .6), mx(PAL.heroSh, PAL.night2, .5)]].map(a => a.map(rgb));
  function shape(o) {
    const a = o.toe * Math.PI / 180, b = o.tip * Math.PI / 180, c = o.roll * Math.PI / 180, F = [Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)], r0 = norm(cross([0, 1, 0], F)), u0 = cross(F, r0), R = add(mul(r0, Math.cos(c)), mul(u0, Math.sin(c))), U = cross(F, R), A = o.ank, sh = norm(sub(o.knee, A)), cuffT = add(A, mul(sh, .13)), hemB = add(A, mul(sh, .075)), S = o.seed;
    const hand = o.hand && {w: add(o.knee, [-.075, .125, -.03]), k: add(o.knee, [-.005, .1, .055])};
    let mt = 0; const f = (p, want) => {
      const x = p[0] - A[0], y = p[1] - A[1], z = p[2] - A[2], s = x * F[0] + y * F[1] + z * F[2], l = x * R[0] + y * R[1] + z * R[2], n = x * U[0] + y * U[1] + z * U[2]; let d = 9, e; mt = 0;
      const put = (v, m) => { if (v < d) { d = v; mt = m; } };
      // 雪裤：裤腿肥，盖住靴口，膝盖那里鼓起来，有几道横褶
      e = smin(cap(p, o.hip, o.knee, .115, .098), cap(p, o.knee, hemB, .098, .1), .04); if (e < .06) { const q = (p[0] - hemB[0]) * sh[0] + (p[1] - hemB[1]) * sh[1] + (p[2] - hemB[2]) * sh[2]; e += .012 * N3(p[0] * 9 + S, q * 26, p[2] * 9) + .006 * N3(p[0] * 24, q * 40 + S, p[2] * 24); e = Math.max(e, -q - .012 + .012 * N3(p[0] * 14, S, p[2] * 14)); } put(e * .8, 0);
      // 靴
      const far = Math.hypot(s - .04, l, n) - .3; let shell = 9; if (far > .05) put(far, 1); else {                 // 离得远就只用一个大球估，不细算
      shell = smin(Math.hypot(Math.max(Math.abs(s - .045) - .095, 0), l * 1.02, (n + .055) * 1.02) - .052, cap(p, A, cuffT, .06, .068), .035); const pull = Math.max(shell - .007, Math.min(Math.max(Math.abs(s - .055) - .011, -n - .06), Math.max(Math.abs(s - .112) - .01, -n - .07)), Math.abs(l + .01) - .05);
      put(shell, 1); if (want || shell < .03) { put(pull, 2); put(box(s - .055, l + .05, n + .035, .017, .012, .012, .004), 2); put(box(s - .112, l + .05, n + .045, .015, .012, .01, .004), 2); }
      put(box(s - .035, l, n + .108, .165, .042, .012, .006), 1);
      put(box(s - .225, l, n + .094, .03, .034, .026, .012), 1); put(box(s - .2, l, n + .078, .008, .038, .012, .005), 2); put(box(s + .17, l, n + .086, .045, .03, .034, .014), 1); }
      // 雪板：前宽中窄，板尖翘起来
      if (s > -.85 && s < 1.02) {
        const t = clamp((s + .7) / 1.65), hw0 = .034 + .024 * Math.pow(Math.abs(t - .42) / .58, 1.7), tipK = clamp((.95 - s) / .12), hw = hw0 * Math.sqrt(Math.max(0, 1 - (1 - tipK) ** 2)) * Math.sqrt(clamp((s + .7) / .03)), cu = s > .68 ? .085 * ((s - .68) / .27) ** 2 : 0, m = n + .13 - cu, q = Math.abs(l) - hw, over = Math.max(0, s - .95, -.7 - s);
        e = Math.hypot(Math.max(q, 0), Math.max(Math.abs(m) - .008, 0), over) + Math.min(0, Math.max(q, Math.abs(m) - .008)); if (e < d) { d = e; mt = q > -.0045 || m < -.004 ? 5 : (s > .52 && s < .56) || (s > .585 && s < .6) || (s > .78 && Math.abs(l) < .012 + (s - .78) * .12 && s < .88) ? 4 : 3; }
        // 板上积的雪：一小堆一小堆，边塌下去
        if (e < .08) { const w = clamp(1 - (l / (hw * .84 + .001)) ** 2), e2 = s + .06 * N3(l * 24, S, s * 5) + l * (S > 5 ? .6 : -.7), hump = .6 * sst(.24, .34, e2) * sst(.56, .4, e2) + .75 * sst(.6, .72, e2) * sst(.95, .82, e2) + .5 * sst(-.24, -.3, s), th = (hump * (.8 + .5 * N3(s * 8, l * 7, S)) - .4 + .05 * N3(s * 16, l * 14, S + 4)) * (1 + .07 * N3(s * 60, l * 60, S)) * .1 * Math.sqrt(w); if (th > .001) put(Math.max(q + .003, m - .008 - th, -m) * .65, 6); }
      }
      if (shell < .06) { const th = .5 + .5 * N3(s * 22, l * 22, S + 9); put(Math.max(Math.hypot((s - .095) / 1.9, l * .95, (n + .012 + .012 * th) * 1.9) - .036 * (.75 + .4 * th), -.1) * .55, 6); }   // 靴头上也压着一点
      if (hand) {
        const {w, k} = hand, el = [w[0] - .16, w[1] + .1, w[2] - .3], hf = cap(p, k, el, .19, .15); if (hf > .04) { put(hf, 7); return d; } e = Math.hypot((p[0] - k[0]) / 1.05, (p[1] - k[1]) / .62, (p[2] - k[2]) / 1.15) * .7 - .038; e = smin(e, cap(p, w, k, .036, .042), .03);
        for (let i = 0; i < 4; i++) { const X = -.042 + i * .028, a1 = [k[0] + X, k[1] + .008, k[2] + .035], b1 = [k[0] + X * 1.15, k[1] - .02, k[2] + .1 - Math.abs(i - 1.4) * .008], c1 = [b1[0], b1[1] - .05, b1[2] + .018]; e = smin(e, Math.min(cap(p, a1, b1, .0185, .0175), cap(p, b1, c1, .0175, .015)), .009); }
        e = smin(e, cap(p, [k[0] + .03, k[1] - .01, k[2] - .04], [k[0] + .085, k[1] - .035, k[2] + .02], .02, .017), .015); put(e, 7);
        put(cap(p, add(w, [-.012, .004, -.02]), add(w, [.0, .006, .005]), .052, .05), 7);
        const q = ((p[0] - w[0]) * -.16 + (p[1] - w[1]) * .1 + (p[2] - w[2]) * -.3) / .354; put((cap(p, add(w, [-.02, .012, -.045]), el, .062, .1) - .012 * Math.abs(Math.sin(q * 38)) + .005 * N3(p[0] * 30, p[1] * 30, p[2] * 30)) * .8, 8);
      }
      return d;
    }; return {f, mat: () => mt, box: [o.hip, o.knee, add(A, mul(F, -.75)), add(A, mul(F, 1)), add(o.knee, [.12, .2, .05]), add(o.knee, [-.12, .2, .05])]};
  }
  const V0 = keep('v', () => { const k = V3, v = view3({...VIEW}); V3 = k; return v; });
  const grain = (x, y) => { const h = (a, b) => { let q = Math.imul(a, 374761393) ^ Math.imul(b, 668265263); q = Math.imul(q ^ (q >>> 13), 1274126177); return ((q ^ (q >>> 16)) >>> 0) / 2147483648 - 1; }; return (h(x, y) + .6 * (h(x + 1, y) + h(x, y + 1)) - .25 * (h(x - 2, y) + h(x, y - 2) + h(x + 3, y) + h(x, y + 3))) * .42; };
  const bakeLeg = name => keep('leg' + name, () => {
    const M = shape(LEG[name]), f = M.f, v = V0, pts = M.box.map(p => { const z = Math.max(.25, dot(p, v.f)); return [W / 2 + dot(p, v.r) / z * v.F, H / 2 - dot(p, v.u) / z * v.F]; }), x0 = Math.max(-40, Math.floor(Math.min(...pts.map(p => p[0])) - 150)), x1 = Math.min(W + 40, Math.ceil(Math.max(...pts.map(p => p[0])) + 150)), y0 = Math.max(0, Math.floor(Math.min(...pts.map(p => p[1])) - 60)), y1 = H + 50, w = x1 - x0, h = y1 - y0;
    const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), im = x.createImageData(w, h), D = im.data, px = 1 / v.F;
    const LD = lights.map((l, i) => ({d: norm(add(sub(lampAt(i), EYE), [0, i ? 3 : 5.8, 0])), c: rgb(LAMP[i][2]), k: [1.05, .6, .42][i]}));
    const top = norm([-.35, .85, .15]), dir = (i, j) => { const a = (i + x0 + .5 - W / 2) * px, b = (H / 2 - j - y0 - .5) * px; return norm([v.f[0] + v.r[0] * a + v.u[0] * b, v.f[1] + v.r[1] * a + v.u[1] * b, v.f[2] + v.r[2] * a + v.u[2] * b]); };
    const B = 8, gw = Math.ceil(w / B) + 1, gh = Math.ceil(h / B) + 1, G = new Float32Array(gw * gh);          // 先隔 8 点走一遍，记下最近能走到哪，空的地方直接跳过
    for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) { const d = dir(i * B, j * B); let t = .25; for (let q = 0; q < 60 && t < 2.6; q++) { const e = f(mul(d, t)) - t * px * 14; if (e < .002) break; t += e * .9; } G[j * gw + i] = t; }
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const a = i >> 3, b = j >> 3, t0 = Math.min(G[b * gw + a], G[b * gw + a + 1], G[b * gw + gw + a] || 9, G[b * gw + gw + a + 1] || 9); if (t0 >= 2.6) continue;
      const d = dir(i, j); let t = t0 * .97, best = 9, bt = t, hit = 0; for (let q = 0; q < 70 && t < 2.6; q++) { const e = f([d[0] * t, d[1] * t, d[2] * t]), r = e / (t * px); if (r < best) { best = r; bt = t; } if (r < .25) { hit = 1; break; } t += e * .85; }
      const cov = hit ? 1 : clamp(1.15 - best); if (cov <= 0) continue; if (!hit) t = bt;
      const p = mul(d, t); f(p, 1); const m = M.mat(), E = .0022, k0 = f(p), n = norm([f([p[0] + E, p[1], p[2]]) - k0, f([p[0], p[1] + E, p[2]]) - k0, f([p[0], p[1], p[2] + E]) - k0]);
      let ao = 0; for (const s of [.02, .05, .1]) ao += clamp(1 - f(add(p, mul(n, s))) / s) * .33; const gr = grain(i + x0, j + y0), T3 = MAT[m];
      let tn = clamp(1.05 - 1.1 * dot(n, top), 0, 1.7) + ao * .8; tn = clamp(tn, 0, 1.999); const q = tn | 0, fr = tn - q; let bl = clamp((fr - .5) / .4 + .5 + gr * .8); bl = bl * .85 + fr * .15; const o = [0, 1, 2].map(e => T3[q][e] + (T3[q + 1][e] - T3[q][e]) * bl);
      for (let e = 0; e < 3; e++) o[e] = lerp(o[e] * [.62, .66, .86][e], [20, 27, 60][e], .12);                      // 夜里整个压暗、偏蓝
      for (const L of LD) { let e = clamp(dot(n, L.d) * 1.05 + .02), sd = 1; if (e > .02) { for (let z = .03, q = 0; q < 8; q++) { const y = f(add(add(p, mul(n, .006)), mul(L.d, z))); sd = Math.min(sd, clamp(.5 + y / z * 7)); if (sd < .05) break; z += Math.max(.02, y); if (z > .7) break; } } e *= sd * L.k * (m === 6 ? 1 : m === 2 || m === 5 ? .95 : .74); let z = e * 4, k = z | 0; z = z - k; z = clamp((z - .5) / .42 + .5 + gr * .9); e = clamp((k + z * .85 + (e * 4 - k) * .15) / 4, 0, .92); for (let q = 0; q < 3; q++) { const base = MAT[m][0][q] / 255, to = L.c[q] * lerp(.35 + .65 * base, 1, m === 6 ? .9 : .35); o[q] += (to - o[q]) * e; } }
      const k = (j * w + i) * 4; D[k] = o[0]; D[k + 1] = o[1]; D[k + 2] = o[2]; D[k + 3] = 255 * cov;
    }
    x.putImageData(im, 0, 0); return {c, x: x0, y: y0};
  });
  const eyeP = p => P3(add(EYE, p));
  function legs(u) {
    for (const [n, ph, amp] of [['L', 0, .75], ['R', 1.9, .9]]) {                                       // 各晃各的，绕着膝盖
      const q = bakeLeg(n), k = eyeP(LEG[n].knee), a = amp * Math.PI / 180 * Math.sin(u * 1.9 + ph + 1.2); g.save(); g.translate(k[0], k[1]); g.rotate(a); g.translate(-k[0], -k[1] + 5 * Math.sin(u * 1.45 + ph)); g.drawImage(q.c, q.x, q.y); g.restore();
    }
  }

  // ---- 半空里的细雪：在三维里飘，靠近哪盏灯就染上哪盏灯的颜色，离灯远的几乎看不见 ----
  const dot1 = c => keep('dot' + c, () => { const k = document.createElement('canvas'); k.width = k.height = 32; const x = k.getContext('2d'), q = x.createRadialGradient(16, 16, 3, 16, 16, 15), r = rgb(c).join(','); q.addColorStop(0, `rgba(${r},1)`); q.addColorStop(.55, `rgba(${r},.8)`); q.addColorStop(1, `rgba(${r},0)`); x.fillStyle = q; x.fillRect(0, 0, 32, 32); return k; });
  function flurry(u) {
    for (let i = 0; i < 620; i++) {
      const l = i % 3, [lx, lz, c, up] = LAMP[l], r = 5.5 * Math.sqrt(rnd(i, 2)), a = rnd(i, 3) * TAU, hh = up + 1.6, y = (1 - fract(rnd(i, 4) + u * (.11 + .05 * rnd(i, 5)))) * hh, X = lx + Math.cos(a) * r + .35 * Math.sin(u * 1.3 + i), Z = lz + Math.sin(a) * r, p = P3([X, hill(X, Z) + y, Z]); if (p[2] < 1) continue;
      const dd = Math.hypot(X - lx, y - up, Z - lz), e = clamp(1.25 - dd / 5.5) * (y > up + .3 ? .35 : 1); g.globalAlpha = e * .85; const s = Math.max(2, (.022 + .03 * rnd(i, 6)) * p[3]); g.drawImage(dot1(i % 5 ? PAL.paper : c), p[0] - s, p[1] - s, s * 2, s * 2);
    }
    g.globalAlpha = 1;
  }
  const far = [[-3.2, 29, 'carveR', 'skierB', 2.6], [1.2, 40, 'carveL', 'skierA', 3.5]];
  const LITSNOW = {paper: mx(PAL.lampO, PAL.paper, .78), half: mx(PAL.lampO, PAL.paper, .45), sh1: PAL.lampO, sh2: mx(PAL.lampO, PAL.night2, .4), sh3: mx(PAL.lampO, PAL.night2, .65)};

  function draw(u) {
    view3(V0);
    const sky = g.createLinearGradient(0, 0, 0, 520); sky.addColorStop(0, mx(PAL.night, '#000000', .25)); sky.addColorStop(1, mx(PAL.night, PAL.night2, .75)); fR(0, 0, W, H, sky);
    g.drawImage(bakeSnow('s2', {view: V0, height: hill, sun: SUN, colors: C, lights, contrast: 1.25, haze: [mx(PAL.night, PAL.night2, .5), 24, 60, .8], casters: TREES.map(([k, x, z, h]) => ({tree: k, x, z, h})), tracks: OLD}), 0, 0, W, H);
    lift(u); LINE.slice(1).reverse().forEach(([x, z, h], i) => tower(x, z, h, i ? PAL.lampP : PAL.lampC, i ? .45 : .2));
    drawTrack(RUN, {sun: SUN, height: hill, colors: C, upto: runAt(u)});
    const things = [...TREES.map(([k, x, z, h]) => [z, () => snowTree(k, x, z, h, {sun: SUN, height: hill, colors: C, lights})]), ...LAMP.map((l, i) => [l[1], () => lampPost(i)])];
    far.forEach(([x, z, pose, who, face]) => things.push([z, () => { const near = z < 35, zz = z - 1.2 * (u - 2.4), xx = x + .5 * (u - 2.4); drawPerson({pose, who, at: [xx, hill(xx, zz), zz], up: upAt(xx, zz), face, sun: norm(sub(lampAt(2), [xx, hill(xx, zz), zz])), tone: {lit: near ? PAL.lampC : PAL.night2, k: near ? .16 : .45, shade: PAL.night, s: .5}}); }]));
    const q = trackAt(RUN, runAt(u)), at = [q.x, hill(q.x, q.z), q.z], toL = sub([LAMP[0][0], hill(LAMP[0][0], LAMP[0][1]) + 1.45, LAMP[0][1]], at);
    things.push([q.z, () => {
      const o = {pose: mixPose('carveR', 'carveL', clamp(.5 - q.turn * 4)), who: 'skierA', at, up: upAt(q.x, q.z), face: Math.atan2(q.dx, q.dz), sun: norm(toL), height: hill, tone: {lit: PAL.lampO, k: .24, shade: PAL.night, s: .6}};
      personShadow(o).draw(mx(PAL.night2, PAL.lampO, .08), .95, .04); const body = () => drawPerson(o);
      const s = q.turn > 0 ? -1 : 1                        /* 雪往弯的外侧甩 */, back = b => { const e = trackAt(RUN, runAt(u - .5 + b)); return [e.x, hill(e.x, e.z) + .06, e.z]; };
      drawSpray(back, [q.dz * s * .9 + q.dx * .2, .8, -q.dx * s * .9 + q.dz * .2], .5, {speed: 5, dur: .5, amount: 1.3, size: .2, sun: norm(toL), backlit: true, height: hill, colors: LITSNOW}); body();
    }]);
    things.sort((a, b) => b[0] - a[0]).forEach(t => t[1]());
    flurry(u); legs(u);
    paperGrain();
  }
  shot(1, {cam: () => [0, 875, 0], draw});
})();
