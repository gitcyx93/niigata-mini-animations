// 第 8 镜：雪洞里烤年糕
// 静帧：u = 4.6
// 节拍：年糕鼓起来，夹起来。1.2 秒表面绷紧，2.0 秒「噗」地鼓出来（关键姿势），3.4 秒夹住，3.86 秒丝扯断，4.4 秒吹一口气，5.3 秒咬下，拉出一条丝，5.9 秒断，然后嚼；6.5 秒以后只剩小动作，洞外雪慢慢大
(() => {
// 米。炭炉的圆心在原点，铁丝网面高 GY。人跪在炉子那一边，洞口在右后方。主光只有炭火（从下往上），洞口的暮光只勾一条冷边
const D8 = 8.5;      // 这一镜自己的长度；8.5 秒以后是回到第 1 镜的路，画在 links/7-home.js
const GY = .4, PR = .185, MO = [.05, GY + .002, -.035], FIRE = [.02, GY - .02, .1];
const VIEW = {eye: [.03, .655, -.92], at: [.02, .637, .2], fov: 47};
const {add, sub, mul, dot, len, norm, mix} = v3, keep = {}, once = (k, f) => keep[k] || (keep[k] = f()), sm = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const smin = (a, b, k) => { const h = Math.max(0, k - Math.abs(a - b)) / k; return Math.min(a, b) - h * h * k * .25; }, smax = (a, b, k) => -smin(-a, -b, k);
const C3 = c => c[0] === '#' ? hex(c).slice(0, 3) : c.match(/[\d.]+/g).slice(0, 3).map(Number), M3 = (a, b, k) => { a = Array.isArray(a) ? a : C3(a); b = Array.isArray(b) ? b : C3(b); return [0, 1, 2].map(i => a[i] + (b[i] - a[i]) * k); };
const hyp = (a, b, c = 0) => Math.sqrt(a * a + b * b + c * c);
const rgbs = a => `rgb(${a.map(Math.round)})`;
const hs = (i, j, k) => { let h = Math.imul(i, 374761393) ^ Math.imul(j, 668265263) ^ Math.imul(k, 1274126177); h = Math.imul(h ^ (h >>> 13), 1103515245); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
function n3(x, y, z) { const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z); let u = x - i, v = y - j, w = z - k; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); w = w * w * (3 - 2 * w); const l = (a, b, t) => a + (b - a) * t; return l(l(l(hs(i, j, k), hs(i + 1, j, k), u), l(hs(i, j + 1, k), hs(i + 1, j + 1, k), u), v), l(l(hs(i, j, k + 1), hs(i + 1, j, k + 1), u), l(hs(i, j + 1, k + 1), hs(i + 1, j + 1, k + 1), u), v), w) * 2 - 1; }
const f3 = (x, y, z) => n3(x, y, z) * .6 + n3(x * 2.1 + 5, y * 2.1, z * 2.1) * .3 + n3(x * 4.3, y * 4.3 + 9, z * 4.3) * .15;
// 手拍出来的坑：一格一个掌印，格子错开排
function pats(x, y) { let a = 9, b = 9; const i = Math.floor(x), j = Math.floor(y); for (let J = j - 1; J < j + 2; J++) for (let I = i - 1; I < i + 2; I++) { const dx = I + (J & 1) * .5 + .1 + .45 * hs(I, J, 4) - x, dy = J + .25 + .5 * hs(J, I, 11) - y, d = dx * dx + dy * dy; if (d < a) { b = a; a = d; } else if (d < b) b = d; } return Math.min(1, Math.sqrt(b) - Math.sqrt(a)); }
const GRN = (() => { const n = 256, a = new Float32Array(n * n); for (let i = 0; i < n * n; i++) a[i] = rnd(i, 7) - .5; const o = new Float32Array(n * n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const q = (X, Y) => a[(Y & 255) << 8 | X & 255]; o[y << 8 | x] = q(x, y) * .8 + (q(x + 1, y) + q(x, y + 1)) * .4 - (q(x + 3, y) + q(x, y + 3) + q(x - 3, y) + q(x, y - 3)) * .2; } return o; })();
function step(cols, t, gr, soft = .45) { t = clamp(t, 0, cols.length - 1.001); const k = t | 0, f = t - k, b = clamp(clamp((f - .5) / soft + .5 + gr * .9) * .84 + f * .16), p = cols[k], q = cols[k + 1]; return [p[0] + (q[0] - p[0]) * b, p[1] + (q[1] - p[1]) * b, p[2] + (q[2] - p[2]) * b]; }
const grad = (map, [x, y, z], e) => { const o = map(x, y, z); return norm([map(x + e, y, z) - o, map(x, y + e, z) - o, map(x, y, z + e) - o]); };
const sheet = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); return [c, x, x.createImageData(w, h)]; };
// 逐像素追一块画面。先一大格一大格地走到离东西够近的地方，格子里的像素从那里接着走。paint(点, 颗粒, 画面 x, y) 返回 [r, g, b]
function trace([X, Y, w, h], s, map, paint, near = .5, far = 1.5, slow = .8, eps = .0006) {
  const E = view3(VIEW).eye, F = V3.F, n = Math.round(w * s), m = Math.round(h * s), [c, x, im] = sheet(n, m), d = im.data, B = 10, at = (D, t) => map(E[0] + D[0] * t, E[1] + D[1] * t, E[2] + D[2] * t), cone = (B * .75 + 1.5) / s / F;
  for (let J = 0; J < m; J += B) for (let I = 0; I < n; I += B) {
    let D = ray3(X + (I + B / 2) / s, Y + (J + B / 2) / s), t0 = near, near0 = 0; for (let k = 0; k < 60 && t0 < far; k++) { const q = at(D, t0) - cone * t0; if (q < eps) { near0 = 1; break; } t0 += q * slow; } if (!near0) continue;
    for (let j = J; j < Math.min(m, J + B); j++) for (let i = I; i < Math.min(n, I + B); i++) {
      D = ray3(X + (i + .5) / s, Y + (j + .5) / s); let t = t0, hit = 0, last = 9, tl = t; for (let k = 0; k < 60 && t < far; k++) { const q = at(D, t); if (q < eps) { hit = 1; break; } if (q / t < last) { last = q / t; tl = t; } t += q * slow; }
      const px = last * F * s; if (!hit && px >= 1) continue; if (!hit) t = tl; const o = paint([E[0] + D[0] * t, E[1] + D[1] * t, E[2] + D[2] * t], GRN[(j & 255) << 8 | i & 255], i, j), e = (j * n + i) * 4; d[e] = o[0]; d[e + 1] = o[1]; d[e + 2] = o[2]; d[e + 3] = hit ? 255 : 255 * (1 - px);
    }
  }
  x.putImageData(im, 0, 0); return c;
}

// ---- 雪洞：一个扁圆的壳，往洞口开一段拱形的通道 ----
const DC = [.1, 0, .6], DR = [1.5, 1.5, 2.0], MZ = norm([.13, 0, 1]), MX = [MZ[2], 0, -MZ[0]], M0 = [.1, 0, .6], OUT = 2.5;
const mz = (x, z) => (x - M0[0]) * MZ[0] + (z - M0[2]) * MZ[2], mx = (x, z) => (x - M0[0]) * MX[0] + (z - M0[2]) * MX[2], floorY = (x, z) => .03 * n3(x * 2.2, 3, z * 2.2) + .012 * n3(x * 7, 1, z * 7);
function cave(x, y, z) {
  const a = (x - DC[0]) / DR[0], b = y / DR[1], c = (z - DC[2]) / DR[2], dome = (1 - Math.sqrt(a * a + b * b + c * c)) * 1.45, zz = mz(x, z), X = mx(x, z);
  const tun = Math.min(.55 - (y > .45 ? hyp(X, y - .45) : Math.abs(X)), zz - .6), air = Math.max(smax(dome, tun, .1), zz - OUT); return smin(air, y - floorY(x, z), .16);
}
// 掌印顺着拱排：绕着洞口那根轴转一圈是一排，一排套一排
function bumps(x, y, z) { const X = mx(x, z), Z = mz(x, z), Y = y - .32, r = hyp(X, Y), ph = Math.atan2(Y, X), th = Math.atan2(r, Z), k = 5.2 * Math.max(.35, Math.sin(th)); return cave(x, y, z) - .05 * sm(0, .5, pats(ph * Math.round(k * 2) / 2 + 40, th * 6.4)) * sm(.02, .25, y) - .012 * f3(x * 6, y * 6, z * 6); }
// 挡住炭火的人：几个球，贴着人的雪壁暗一点（人投在壁上的大影子另画，见 wall）
const BLOCK = [[-.24, .72, .92, .13], [-.27, .46, 1.02, .19], [-.27, .2, 1.1, .2], [.46, .78, 1.42, .12], [.5, .5, 1.5, .18], [.5, .2, 1.5, .22]];
const bakeCave = () => once('cave', () => {
  const dk = M3(PAL.eve2, PAL.night, .5), cold = [M3(dk, PAL.night, .35), M3(dk, PAL.eve2, .5), M3(PAL.eve2, PAL.eve, .3), M3(PAL.eve2, PAL.eve, .85), M3(PAL.eve, PAL.sh3, .6)], warm = [M3(PAL.eve2, PAL.wist, .4), M3(M3(PAL.skinSh, PAL.ember, .35), PAL.eve2, .5), M3(M3(PAL.ember, PAL.skinSh, .45), PAL.eve2, .12), M3(PAL.lampO, PAL.ember, .35), M3(PAL.lampO, PAL.emberHi, .5), C3(PAL.emberHi)];
  view3(VIEW); const E = VIEW.eye, F = [0, GY + .04, .1], mouth = add(M0, add(mul(MZ, 2.35), [0, .6, 0])), q = 8, n = W / q + 2, m = H / q + 2, V = new Float32Array(n * m * 3);
  // 光先按大格子算，再摊到像素上收成几档
  for (let j = 0, i = 0; j < m; j++) for (let k = 0; k < n; k++, i += 3) {
    const D = ray3((k - .5) * q, (j - .5) * q); let t = .3, hit = 0; for (let v = 0; v < 60 && t < 6; v++) { const d = cave(E[0] + D[0] * t, E[1] + D[1] * t, E[2] + D[2] * t); if (d < .004) { hit = 1; break; } t += d * .9; }
    const P = [E[0] + D[0] * t, E[1] + D[1] * t, E[2] + D[2] * t], zz = mz(P[0], P[2]); if (!hit || zz > OUT - .03) continue;
    const N = grad(bumps, P, .03), l = sub(F, P), d2 = dot(l, l), L = mul(l, 1 / Math.sqrt(d2)), up = -L[1], thick = sm(1.72, 1.84, zz) * sm(.02, .1, P[1]);
    const fire = clamp(dot(N, L) * .85 + .15) / (d2 + .3) * sm(-.55, .12, up) * 5.4 * (1 - .985 * sm(.5, 1.28, P[1])) * (1 - .8 * thick);
    const M = sub(mouth, P), md = len(M), day = clamp(dot(N, mul(M, 1 / md)) * .85 + .15) / (md * md * .6 + .3); let ao = 1; for (const [x, y, z, r] of BLOCK) ao *= 1 - .5 * sm(r * 2.1, r * .9, hyp(x - P[0], y - P[1], z - P[2]));
    V[i] = 1; V[i + 1] = Math.pow(fire, .72) * 3.5 - .3; V[i + 2] = day * 1.9 * ao + clamp(.35 - N[2] * .3 - N[1] * .35) * 1.15 + .1; if (thick) V[i + 2] = V[i + 2] * (1 - .75 * thick) + thick * (1.7 + 2.1 * sm(-.35, .35, n3(P[0] * 2, P[1] * 32 + .7 * n3(P[0] * 5, P[1] * 5, P[2] * 5), 2)));  // 断面：一层层压实的雪
  }
  // 洞口那边空着的格子，用旁边有数的往外抹三圈，边上才不会缺角
  for (let v = 0; v < 3; v++) { const add1 = []; for (let j = 1; j < m - 1; j++) for (let k = 1; k < n - 1; k++) { const i = (j * n + k) * 3; if (V[i]) continue; let w = 0, a = 0, b = 0; for (const o of [-3, 3, -n * 3, n * 3]) if (V[i + o]) { w++; a += V[i + o + 1]; b += V[i + o + 2]; } if (w) add1.push([i, a / w, b / w]); } for (const [i, a, b] of add1) { V[i] = 1; V[i + 1] = a; V[i + 2] = b; } }
  const s = 2.5, [c, x, im] = sheet(W / s, H / s), [c2, x2, im2] = sheet(W / s, H / s), d = im.data, d2 = im2.data; for (let j = 0, e = 0; j < H / s; j++) for (let i = 0; i < W / s; i++, e += 4) {
    const X = (i + .5) * s / q + .5, Y = (j + .5) * s / q + .5, a = X | 0, b = Y | 0, u = X - a, v = Y - b, o = (b * n + a) * 3, p = o + n * 3, w0 = (1 - u) * (1 - v), w1 = u * (1 - v), w2 = (1 - u) * v, w3 = u * v, S = k => V[o + k] * w0 + V[o + 3 + k] * w1 + V[p + k] * w2 + V[p + 3 + k] * w3, h = S(0); if (h < .02) continue; const D = ray3((i + .5) * s, (j + .5) * s), t = (OUT - mz(E[0], E[2])) / (D[0] * MZ[0] + D[2] * MZ[2]), hx = mx(E[0] + D[0] * t, E[2] + D[2] * t), hy = E[1] + D[1] * t, out = .55 + .012 * n3(hx * 9, hy * 9, 1) - (hy > .45 ? hyp(hx, hy - .45) : Math.abs(hx)), hole = Math.min(out, hy - floorY(E[0] + D[0] * t, E[2] + D[2] * t) - .05) * V3.F / t / s;   // 洞口的边按形状逐像素算，不受大格子影响
   
    const gr = GRN[(j & 255) << 8 | i & 255], f = S(1) / h, cd = step(cold, S(2) / h, gr), r = M3(cd, step(warm, f, gr), clamp((f - .15) / 1.2 + gr * .6)); d[e] = r[0]; d[e + 1] = r[1]; d[e + 2] = r[2]; d[e + 3] = d2[e + 3] = 255 * clamp(.5 - hole); for (let k = 0; k < 3; k++) d2[e + k] = cd[k] + (r[k] - cd[k]) * .12;
  }
  x.putImageData(im, 0, 0); x2.putImageData(im2, 0, 0); return [c, c2];      // 照着火的，和没照着火的
});
const EVE = [-.5, .62, -.4], outH = (x, z) => { const q = Math.max(0, mz(x, z) - 2.4); return -.02 + .05 * q + .1 * Math.sin(x * .8 + 1) * sm(0, 4, q) - .05 * sm(3, 9, q) * q; };
const bakeOut = () => once('out', () => {
  const C = {...snowLook('eve'), paper: PAL.sh2, half: mixc(C3(PAL.sh2), C3(PAL.sh3), .5)}, c = document.createElement('canvas'); c.width = 560; c.height = 760; const old = g; g = c.getContext('2d'); g.translate(-420, -640);
  const q = g.createLinearGradient(0, 700, 0, 1080); q.addColorStop(0, PAL.eve); q.addColorStop(.65, mixc(C3(PAL.sh3), C3(PAL.dusk), .6)); q.addColorStop(1, mixc(C3(PAL.sh2), C3(PAL.rose), .45)); fR(420, 640, 560, 760, q);
  for (let i = 0; i < 26; i++) { const x = -1 + i * .42, z = 46 + rnd(i, 3) * 8, a = P3([x * 6, outH(x * 6, z), z]), h = a[3] * (2 + 1.6 * rnd(i, 4)); fP([[a[0] - h * .24, a[1] + 8], [a[0], a[1] - h], [a[0] + h * .24, a[1] + 8]], mixc(C3(PAL.eve), C3(PAL.sh3), .35 + .3 * rnd(i, 5))); }
  g.drawImage(bakeSnow('cave-out', {view: VIEW, height: outH, sun: EVE, colors: C, scale: .22}), 0, 0, W, H);
  [['cv1', 2.35, 18, 4.2], ['cv2', .45, 30, 2.7], ['cv3', 1.75, 38, 3.4]].sort((a, b) => b[2] - a[2]).forEach(([k, x, z, h]) => snowTree(k, x, z, h, {sun: EVE, height: outH, colors: C, px: 240})); fR(420, 640, 560, 760, PAL.eve2 + '66'); g = old; return c;
});
function outside(u) {
  g.drawImage(bakeOut(), 420, 640); g.save(); g.beginPath(); g.rect(420, 640, 560, 760); g.clip(); g.save(); g.translate(412, 632); g.scale(.55, .55); snowfall(u / .55, {seed: 4, density: 1.6, wind: .12, loop: D8 / .55, color: PAL.sh1, size: 1.15 / .55, near: .5}); g.restore();      // 整幅雪缩到洞口这么大，速度和雪片大小照旧，免得大半画在洞口外面
  const m = sm(5.4, 8.2, u); if (m > .02) { g.fillStyle = PAL.sh2; g.globalAlpha = .34 * m; g.fillRect(420, 640, 560, 760); g.globalAlpha = 1; g.translate(410, 620); g.scale(.52, .52); snowfall(u * 1.2, {seed: 9, density: 2.05, wind: .2, loop: D8 * 1.2, color: PAL.half, size: 2.4, near: 1.4, alpha: m}); }      // 最后雪下大，白茫茫一层
  g.restore();
}

// ---- 炭炉 ----
const coals = [...Array(17)].map((_, i) => { const r = i < 9 ? .115 : i < 15 ? .066 : .015, a = i < 9 ? i / 9 * TAU : i / 6 * TAU + .4, b = rnd(i, 21) * TAU, t = (rnd(i, 22) - .5) * 1.1, d = norm([Math.cos(b), t, Math.sin(b)]); return {c: [Math.cos(a) * r, GY - .055 + (i > 8 ? .012 : 0) + rnd(i, 23) * .012, Math.sin(a) * r], d, l: .024 + rnd(i, 24) * .014, r: .02 + rnd(i, 25) * .006}; });
function coalMap(x, y, z) { let m = 9; if (y > GY + .02) return y - GY - .01; const R = hyp(x, z); if (R > .2) return R - .17; for (const q of coals) { const X = x - q.c[0], Y = y - q.c[1], Z = z - q.c[2]; if (X * X + Y * Y + Z * Z > .0036) { m = Math.min(m, Math.sqrt(X * X + Y * Y + Z * Z) - .045); continue; } const t = X * q.d[0] + Y * q.d[1] + Z * q.d[2], e = Math.sqrt(Math.max(0, X * X + Y * Y + Z * Z - t * t)), a = Math.atan2(Y, X * q.d[2] - Z * q.d[0]); m = Math.min(m, Math.max(e - q.r * (.92 + .08 * Math.cos(a * 5 + q.l * 300)), Math.abs(t) - q.l) - .002); } return m; }
function potMap(x, y, z) { const r = hyp(x, z), Y = y - GY; if (Y > .03) return Y - .008; const wall = .175 + .02 * sm(-.3, 0, Y) - (Y < -.2 ? .03 : 0), outer = r - wall, rim = hyp(r - PR + .004, Math.max(0, Math.abs(Y + .02) - .012)) - .014, shell = Math.max(outer, Math.max(-(r - wall + .032), Y + .018) , -Y - .3), bot = Math.max(r - .16, Math.abs(Y + .13) - .02); return Math.min(rim, Math.max(shell, -.9), bot); }
const HB = [0, 1380, 1080, 540];
const bakePot = () => once('pot', () => {
  const clay = [M3(PAL.night, PAL.bark, .25), M3(PAL.bark, PAL.eve2, .5), M3(M3(PAL.bark, PAL.amber, .3), PAL.eve, .18), M3(M3(PAL.amber, PAL.bark, .3), PAL.skin, .2), M3(PAL.emberHi, PAL.lampO, .5)], ash = [M3(PAL.clothSh, PAL.night, .4), M3(PAL.cloth, PAL.bark, .5), M3(PAL.bark, PAL.sh1, .35), M3(PAL.sh1, PAL.skin, .4), M3(PAL.half, PAL.skin, .3)], hot = [M3(PAL.clothSh, PAL.verm, .35), M3(PAL.verm, PAL.clothSh, .2), M3(PAL.ember, PAL.verm, .35), C3(PAL.ember), C3(PAL.lampO), C3(PAL.emberHi)];
  const map = (x, y, z) => { const a = potMap(x, y, z); return a < .001 || hyp(x, z) > .19 ? a : Math.min(a, coalMap(x, y, z)); };
  return trace(HB, .42, map, (P, gr) => {
    const c = coalMap(...P) < potMap(...P), r = hyp(P[0], P[2]), Y = P[1] - GY;
    if (c) { const n = grad((x, y, z) => coalMap(x, y, z) + .0016 * f3(x * 90, y * 90, z * 90), P, .0012), crack = Math.abs(n3(P[0] * 62, P[1] * 62, P[2] * 62)), deep = sm(-.03, -.085, Y), heat = deep * 2.6 + sm(.17, .02, crack) * 2.8 + sm(.25, -.7, n[1]) * 2.6 + .7 * n3(P[0] * 22, P[1] * 22 + 3, P[2] * 22), sh = .7 + n[1] * 1.5 + f3(P[0] * 70, P[1] * 70, P[2] * 70) * 1.1; return M3(step(ash, sh, gr), step(hot, heat * 1.05, gr), clamp((heat - .45) / .8 + gr * .6)); }
    const n = grad((x, y, z) => potMap(x, y, z) + .0009 * f3(x * 60, y * 60, z * 60), P, .002), inner = r < .172 && Y < -.004; if (inner) { const k = 2.2 + 2.3 * sm(-.12, -.02, Y) - (n[1] > .8 ? 1 : 0); return step(hot, k + .7 * n3(P[0] * 30, P[1] * 30, P[2] * 30), gr); }
    const low = sm(-.03, -.28, Y), lit = 1.35 + n[1] * 1.5 + clamp(-n[0] * .8 + n[2] * -.25) * .9 - low * .9 + .5 * f3(P[0] * 25, P[1] * 25, P[2] * 25) + (r < PR - .004 && Y > -.02 ? 1.8 : 0); const band = sm(.0105, .0085, Math.abs(Y + .088)); return M3(step(clay, lit, gr), step([C3(PAL.clothSh), C3(PAL.cloth), M3(PAL.cloth2, PAL.lampO, .4)], .5 + n[1] * .7 + clamp(-n[0]) + (Y > -.083 ? .8 : 0) + f3(P[0] * 40, 1, P[2] * 40) * .4, gr), band);
  }, .5, 2, .85, .0008);
});
// 铁丝网：外圈和一根根细丝，前面亮一条
function grate(u) {
  const on = (x, z) => [x, GY, z], R = PR - .012, hot = M3(PAL.cloth, PAL.ember, .35), wire = (pts, w, base, hi) => { const q = pts.map(P3); for (const [c, k, o] of [[base, 1, 0], [hi, .38, -.25]]) { g.strokeStyle = c; g.lineCap = 'round'; g.lineWidth = w * q[0][3] * k; g.beginPath(); q.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](p[0], p[1] + o * w * p[3])); g.stroke(); } }, css = a => `rgb(${a.map(Math.round)})`;
  const a = css(M3(PAL.clothSh, PAL.verm, .12)), b = css(M3(PAL.cloth2, PAL.lampO, .35)), t = .27;
  for (const s of [0, 1]) for (let i = -10; i <= 10; i++) { const d = i * .0168, e = Math.sqrt(Math.max(0, R * R - d * d)); if (e < .02) continue; const rot = (x, z) => on(x * Math.cos(t) - z * Math.sin(t), x * Math.sin(t) + z * Math.cos(t)); wire([s ? rot(d, -e) : rot(-e, d), s ? rot(d, e) : rot(e, d)], .0017, a, b); }
  wire([...Array(61)].map((_, i) => on(Math.cos(i / 60 * TAU) * R, Math.sin(i / 60 * TAU) * R)), .0042, a, b);
}

// ---- 时间 ---- 一串 [秒, 数]，两个之间慢起慢停；要快就把两个时刻放近
const key = (u, ...k) => { if (u <= k[0][0]) return k[0][1]; for (let i = 1; i < k.length; i++) if (u < k[i][0]) return lerp(k[i - 1][1], k[i][1], sm(k[i - 1][0], k[i][0], u)); return k[k.length - 1][1]; };
// 软的东西跟在后面：f 过去半秒多里怎么动的，按弹簧的样子叠起来，晚一点、过头、再回来
const drag = (f, u) => { let v = 0; for (let j = 1; j < 14; j++) { const t = j * .055; v -= (f(u - t + .055) - f(u - t)) * Math.exp(-3.2 * t) * Math.cos(7.5 * t - .7); } return v; };
const POP = 2, GRIP = 3.4, SNAP = 3.86, BLOW = [4.36, 4.94], BITE = 5.3, BREAK = 5.9;
// 嚼：一下一下，间隔和轻重都不一样，越来越轻
const chew = u => [[6.14, 1], [6.43, .85], [6.78, .7], [7.28, .42], [7.62, .34], [8.16, .3], [8.74, .5]].reduce((v, [t, a]) => v + a * Math.exp(-Math.pow((u - t) / .085, 2)), 0);
const hump = u => .9 * sm(1.2, 1.95, u) + .05 * sm(1.6, 1.95, u) * Math.sin(u * 38), puffAt = u => key(u, [1.96, 0], [2.0, .1], [2.13, 1.2], [2.3, .92], [2.48, 1.04], [2.7, 1]) - .03 * sm(4.4, 5, u);
const fire = u => .5 * Math.sin(u * 7.3) + .3 * Math.sin(u * 12.1 + 1) + .2 * Math.sin(u * 3.1 + 2) + .9 * sm(1.96, 2.04, u) * (1 - sm(2.05, 2.6, u)), breath = (u, s) => Math.sin(u * 1.9 + s), blow = u => sm(BLOW[0], BLOW[0] + .12, u) * (1 - sm(BLOW[1] - .12, BLOW[1] + .08, u));

// ---- 热气：一缕，越高越宽越淡，往洞口的暗处飘。src(时刻) 是源头在哪：高处的气是早先冒的，所以源头一动，上面的晚一步才跟过来；wind 把它吹歪 ----
function steam(u, src, h, w, dx, a, s = 0, wind) {
  if (a < .01) return; g.save(); g.globalCompositeOperation = 'screen'; const n = 40; for (let i = 0; i < n; i++) { const q = i / n, [x0, y0] = src(u - q * .55), b = wind ? wind(u - q * .22) : 0, y = y0 - q * h * (1 - .4 * b * sm(0, .3, q)), x = x0 + dx * sm(0, .6, q) + Math.sin(q * 6.5 - u * 1.5 + s) * w * q + 300 * b * Math.pow(q, 1.25), r = w * (.28 + 1.1 * q); glowAt(C3(mixc(C3(PAL.emberHi), C3(PAL.half), .35 + q * .6)), a * sm(0, .06, q) * Math.pow(1 - q, 1.2) * (.7 + .3 * Math.sin(q * 12 - u * 2.2 + s)), x, y, r, r * 1.5, 1.7); } g.restore();
}
// 「噗」的那一下：一团热气冲出来，散开
function gush(u, x, y) {
  const t = u - POP; if (t < 0 || t > 1.5) return; g.save(); g.globalCompositeOperation = 'screen'; for (let i = 0; i < 18; i++) { const an = -1.57 + (rnd(i, 61) - .5) * 1.5, sp = 130 + 290 * rnd(i, 62), d = sp * (1 - Math.exp(-4.2 * t)), r = 14 + (40 + 46 * rnd(i, 63)) * (1 - Math.exp(-3 * t)); glowAt(C3(mixc(C3(PAL.emberHi), C3(PAL.half), .4 + .4 * rnd(i, 64))), .5 * sm(0, .05, t) * Math.pow(1 - clamp(t / 1.5), 1.6), x + Math.cos(an) * d + 14 * Math.sin(t * 4 + i), y + Math.sin(an) * d - 40 * t, r, r * 1.15, 1.6); } g.restore();
}

// ---- 两个人 ---- 照静帧的位置画好存起来（画面像素）。头用 heroine.js；身子也只有亮、暗两档，不起颗粒。只有炭火一盏灯，在右下（主角）、左下（朋友）；朝洞口那条边一道冷蓝
const mc = (a, b, k) => rgbs(M3(a, b, k)), rgba = (c, a) => { c = Array.isArray(c) ? c : C3(c); return `rgba(${c.map(Math.round)},${a})`; };
const duo = (a, b) => [a, a, b, b].map(rgbs);
// 洞里的火光：比定妆稿再暗一点、蓝一点，和洞壁合得上。朋友离火远，再暗一档，光从左边来
const GLOW = q => once('fire' + q, () => { const L = HEROINE.light('fire'), d = (p, k) => p.map((c, i) => M3(c, PAL.eve2, k + .1 * i)); return {...L, dir: [q ? -.75 : .75, .8], skin: d(L.skin, .04 + .08 * q), hair: [M3(L.hair[0], PAL.eve2, .15), M3(L.hair[1], PAL.eve2, .2), L.hair[2]], hat: q ? [M3(M3(PAL.wist, PAL.cloth2, .5), PAL.lampO, .2), M3(M3(PAL.wist, PAL.eve2, .55), PAL.cloth, .3)] : d(L.hat, .08)}; });
const skinOf = q => { const [a, b] = GLOW(q).skin; return [a, a, b, b, M3(PAL.eve2, PAL.night, .5)].map(rgbs); };
const YL = [M3(M3(PAL.hero, PAL.heroSh, .3), PAL.lampO, .08), M3(M3(PAL.hero, PAL.heroSh, .78), PAL.lampO, .06), M3(PAL.heroSh, PAL.bark, .3)].map(rgbs), PT = duo(M3(M3(PAL.cloth2, PAL.wist, .25), PAL.lampO, .06), M3(PAL.clothSh, PAL.eve2, .5));
const BL = duo(M3(M3(PAL.sh3, PAL.wist, .45), PAL.lampO, .08), M3(PAL.eve, PAL.eve2, .45)), COLD = mc(PAL.sh3, PAL.sh2, .45);
const loop = (p, shut = true) => { const q = new Path2D(), n = p.length, P = i => shut ? p[(i + n) % n] : p[clamp(i, 0, n - 1)]; q.moveTo(p[0][0], p[0][1]); for (let i = 0; i < (shut ? n : n - 1); i++) { const a = P(i - 1), b = P(i), c = P(i + 1), d = P(i + 2); q.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]); } if (shut) q.closePath(); return q; };
const speck = c => once('sp' + c, () => { const [k, x] = sheet(128, 128); x.fillStyle = c; for (let i = 0; i < 5200; i++) x.fillRect(rnd(i, 1) * 128 | 0, rnd(i, 2) * 128 | 0, 1.7, 1.7); return x.createPattern(k, 'repeat'); });
let plain = 0;                                                                                  // 画人的时候是 1：明暗的边干净，不起颗粒；年糕、炉子照旧
const tone = (p, c, w = 16) => { const q = loop(p); g.fillStyle = c; g.fill(q); if (plain) return; g.strokeStyle = speck(c); g.lineWidth = w; g.lineJoin = 'round'; g.stroke(q); };          // 一大块明暗，边上是颗粒
const form = (p, c, fn) => { const q = loop(p); g.save(); g.fillStyle = c; g.fill(q); g.clip(q); fn && fn(); g.restore(); };
const edge = (p, w = 7, a = .9) => { g.save(); g.globalAlpha *= a; g.strokeStyle = COLD; g.lineWidth = w; g.lineCap = 'round'; g.stroke(loop(p, false)); g.restore(); };       // 朝洞口那条冷边，画在 form 里面，只露出靠里的一半
function ink(p, c, w, a = 1) {                                                                  // 一笔，两头细
  const n = 14, L = [], R = [], P = u => { const f = u * (p.length - 1), i = Math.min(p.length - 2, f | 0), t = f - i, A = p[Math.max(0, i - 1)], B = p[i], C = p[i + 1], D = p[Math.min(p.length - 1, i + 2)]; return [0, 1].map(k => .5 * (2 * B[k] + (C[k] - A[k]) * t + (2 * A[k] - 5 * B[k] + 4 * C[k] - D[k]) * t * t + (3 * B[k] - A[k] - 3 * C[k] + D[k]) * t * t * t)); };
  for (let i = 0; i <= n; i++) { const u = i / n, q = P(u), r = P(Math.min(1, u + .02)), s = P(Math.max(0, u - .02)), l = hyp(r[0] - s[0], r[1] - s[1]) || 1, h = w / 2 * (.2 + .8 * Math.sin(Math.PI * Math.min(1, u * .92 + .05))); L.push([q[0] - (r[1] - s[1]) / l * h, q[1] + (r[0] - s[0]) / l * h]); R.unshift([q[0] + (r[1] - s[1]) / l * h, q[1] - (r[0] - s[0]) / l * h]); }
  g.save(); g.globalAlpha *= a; fP([...L, ...R], c); g.restore();
}
const paintTo = (key, [x, y, w, h], fn) => once(key, () => { const [c, k] = sheet(w, h), old = g; g = k; g.translate(-x, -y); plain = 1; try { fn(); } finally { plain = 0; g = old; } return {c, x, y}; }), put = s => g.drawImage(s.c, s.x, s.y);
// 一根手指：几个关节点，每点多粗。lit 是朝火那一侧（1 或 -1）
function finger(S, p, w, lit = 1) {
  const O = [[], []], n = p.length; p.forEach((q, i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(n - 1, i + 1)], l = hyp(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l; O[0].push([q[0] + nx * w[i] / 2, q[1] + ny * w[i] / 2]); O[1].push([q[0] - nx * w[i] / 2, q[1] - ny * w[i] / 2]); });
  const e = p[n - 1], f = p[n - 2], l = hyp(e[0] - f[0], e[1] - f[1]), tip = [e[0] + (e[0] - f[0]) / l * w[n - 1] * .45, e[1] + (e[1] - f[1]) / l * w[n - 1] * .45], out = [...O[0], tip, ...O[1].slice().reverse()], sd = O[lit > 0 ? 0 : 1];
  g.strokeStyle = S[3]; g.lineWidth = 3.2; g.stroke(loop(out)); form(out, S[0]);      // 一根只有外形和一圈细分界
}
// 主角：跪坐，上身往炉子凑。雪衣：亮黄、深一点的黄、缝线三色；每一截（身子、左臂、右上臂、右前臂、领子）是自己的一个鼓形，暗面都在背着炭火的左上边
const HT = HEROINE.tools, LF = {dir: [.7, .72]}, puff = (p, w, fn) => HT.form(p, HEXC(YL[0]), q => { HT.away(q, LF, w, HEXC(YL[1])); fn && fn(q); }), stitch = (p, w = 6) => ink(p, YL[2], w, .8), HEXC = c => c.match(/[\d.]+/g).slice(0, 3).map(Number);
const heroBody = () => paintTo('hb', [-40, 980, 690, 600], () => {
  form([[-40, 1420], [60, 1400], [300, 1420], [520, 1410], [600, 1440], [560, 1500], [420, 1540], [60, 1580], [40, 1800], [-40, 1820]], PT[2]);
  puff([[60, 1130], [120, 1080], [210, 1052], [330, 1044], [440, 1058], [500, 1100], [528, 1200], [530, 1330], [516, 1540], [70, 1540], [46, 1380], [40, 1240]], 52, () => {      // 身子：横的绗缝往下兜着，拉链顺着前襟
    for (const y of [1206, 1292, 1378]) stitch([[30, y - 26], [150, y + 6], [280, y + 18], [410, y + 10], [540, y - 22]]); stitch([[352, 1150], [362, 1260], [356, 1520]], 7); });
  puff([[430, 1078], [488, 1070], [546, 1104], [592, 1180], [618, 1280], [622, 1380], [606, 1500], [512, 1500], [506, 1390], [490, 1300], [458, 1220], [430, 1150]], 34, () => {      // 左臂：从肩往外垂，手撑在膝上，被炉沿挡住
    for (const p of [[[424, 1176], [490, 1172], [590, 1128]], [[456, 1262], [530, 1262], [622, 1226]], [[490, 1350], [560, 1354], [640, 1330]]]) stitch(p); });
  ink([[432, 1086], [434, 1150], [464, 1224], [494, 1300], [510, 1390], [514, 1500]], YL[2], 8, .9);
  puff([[232, 1076], [290, 1104], [360, 1112], [432, 1078], [456, 1108], [448, 1150], [396, 1180], [312, 1180], [244, 1150], [222, 1110]], 20); ink([[228, 1112], [250, 1154], [314, 1182], [394, 1182], [448, 1152]], YL[2], 7, .9);      // 领子
});
// 身子的动：以坐着的地方为轴，斜一斜（lean，正是往右）、长一长（呼吸）。头、肩膀跟着同一个动
const BASE = 1500, swayPt = (B, [x, y]) => [x + B.lean * (BASE - y), BASE - (BASE - y) * B.sy], sway = (B, fn) => { g.save(); g.transform(1, 0, -B.lean, B.sy, B.lean * BASE, BASE * (1 - B.sy)); fn(); g.restore(); };
const heroB = u => ({lean: key(u, [.4, -.006], [1.9, .022], [2.02, .024], [2.19, -.062], [2.42, -.05], [2.74, -.052], [3.2, .016], [3.5, .018], [4.0, -.004], [4.2, -.014], [4.46, .012], [4.9, .012], [5.04, .002], [5.27, .03], [5.4, .03], [5.84, -.012], [5.97, -.022], [6.4, 0]) + .0016 * breath(u, .4), sy: 1 + .0035 * breath(u, 0) + .012 * key(u, [4.0, 0], [4.28, 1], [4.8, -.3], [5.3, 0])});
const heroP = u => [key(u, [.4, -8], [1.9, 4], [2.05, 6], [2.24, -16], [2.46, -8], [2.78, -10], [3.26, 6], [3.9, 0], [4.2, -8], [4.48, 12], [4.88, 12], [5.04, 4], [5.27, 26], [5.4, 26], [5.84, -8], [5.97, -16], [6.35, 0]), key(u, [.4, -6], [1.9, 8], [2.05, 10], [2.24, -26], [2.46, -14], [2.78, -16], [3.26, 6], [3.9, 0], [4.2, -10], [4.48, 8], [4.88, 8], [5.04, -4], [5.27, 14], [5.4, 16], [5.84, -8], [5.97, -14], [6.35, 0]) + 1.2 * chew(u) + 1.5 * breath(u, -.3)];
const heroAt = u => { const [x, y] = swayPt(heroB(u), [338, 962]), p = heroP(u); return [x + p[0], y + p[1]]; };
const blink = (u, ...t) => Math.min(...t.map(a => Math.abs(u - a) < .11 ? .05 + sm(.03, .11, Math.abs(u - a)) : 9));
// 头的样子一秒画十来次（画一次要好几毫秒），头的位置每帧都走。用哪一格只看时刻，存着的那张只是省得重画
const slot = (u, d, off) => Math.max(0, Math.floor((u - off) / d + 1e-6) * d + off);
// 每 0.04 秒一格：主角的头占双数格，朋友的头和洞壁影子轮着占单数格，一格里最多重画一样。朋友笑的时候单数格都给朋友
const laugh = u => u > 2.4 && u < 3.4 || u > 6.1 && u < 7.1, heroT = u => u > 1.95 && u < 2.4 || u > 5.16 && u < 5.36 || u > 5.86 && u < 6.02 ? slot(u, .04, 0) : slot(u, .08, 0), friendT = u => laugh(u) ? slot(u, .08, .04) : slot(u, .16, .04), wallT = u => slot(u, .16, laugh(u) ? 0 : .12);
// 姿势的每个数都取成有限几档，再拿取整后的数去画；姿势和存着的某张一样就直接贴（存最近 8 张，存不存都是同一张画）
const tidy = o => { for (const k in o) { const v = o[k], q = {yaw: 125, pitch: 125, roll: 160, k: 20, eye: 20, mouth: 25, brow: 2, look: 20, swing: 100, chew: 6, c: 16}[k]; if (q) o[k] = Array.isArray(v) ? v.map(x => Math.round(x * q) / q) : Math.round(v * q) / q; } return o; };
function face(name, o, [x, y], [w, h, ox, oy], sc, fn) {
  const S = once('face' + name, () => []), z = 1.03, id = JSON.stringify(tidy(o)); let e = S.find(e => e.id === id);
  if (!e) { if (S.length < 8) { const c = document.createElement('canvas'); c.width = w; c.height = h; e = {c, k: c.getContext('2d')}; } else e = S.shift(); const old = g, k = e.k; k.setTransform(1, 0, 0, 1, 0, 0); k.globalAlpha = 1; k.globalCompositeOperation = 'source-over'; k.clearRect(0, 0, w, h); k.setTransform(sc * z, 0, 0, sc * z, ox, oy); g = k; try { e.v = fn(o); } finally { g = old; } e.id = id; S.push(e); }
  g.drawImage(e.c, x - ox / z, y - oy / z, w / z, h / z); return e.v;
}
// 把画好的脸往外推：以 (cx, cy) 为中心，一行一行把脸边推出去几像素，上下渐渐归零。轮廓和腮红一起走，所以没有接缝，也没有折点
function bulge(cx, cy, d) {
  const c = g.canvas, [t, k] = once('bulge', () => sheet(150, 100)), X = Math.round(cx - 62), Y = Math.round(cy - 46), n = 92; k.setTransform(1, 0, 0, 1, 0, 0); k.clearRect(0, 0, 150, 100); k.drawImage(c, X, Y, 150, 100, 0, 0, 150, 100);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(X, Y, 116, n);
  for (let j = 0; j < n; j++) { const v = (j + Y - cy) / 45, e = 62 - Math.max(0, j + Y - cy) * .45, q = Math.abs(v) < 1 ? d * Math.pow(Math.cos(v * Math.PI / 2), 2) : 0; g.drawImage(t, 0, j, e, 1, X, Y + j, e + q, 1); g.drawImage(t, e, j, 116 - e, 1, X + e + q, Y + j, 116 - e - q, 1); }
  g.restore();
}
function heroHead(u) { const p = heroAt(u), q = face('h', heroPose(heroT(u)), p, [540, 720, 260, 330], 1.16, heroFace); return [p[0] + q.mouth[0] * 1.16, p[1] + q.mouth[1] * 1.16]; }
function heroPose(u) {
  const sw = .42 * Math.tanh(drag(v => heroAt(v)[0], u) / 42), talk = key(u, [6.75, 0], [7.25, .7], [8.2, .55]), k = key(u, [1.2, .3], [1.9, .08], [2.0, 0], [2.7, 0], [3.0, .95], [3.5, .75], [4.0, .45], [4.16, 0], [4.94, 0], [5.06, .5], [5.22, .5], [5.34, .15], [5.9, .15], [6.12, .9], [8.5, .9], [8.8, 1.1]), m = key(u, [1.2, .1], [1.9, .1], [2.01, .04], [2.09, .7], [2.16, 1], [2.45, .85], [2.64, .6], [2.74, .05], [3.02, .8], [3.5, .5], [4.0, .25], [4.16, .04], [4.23, .45], [4.36, .66], [4.88, .56], [4.95, .04], [5.08, .5], [5.21, 1], [5.27, .9], [5.34, .06], [6, .04]);
  const pitch = key(u, [2.02, .3], [2.2, .12], [2.7, .16], [3.2, .32], [3.9, .24], [4.4, .26], [5.04, .22], [5.27, .34], [5.4, .34], [5.84, .2], [5.97, .16], [6.4, .26]) - .12 * talk + .008 * chew(u), roll = key(u, [.3, .3], [1.9, .36], [2.04, .36], [2.24, .16], [2.7, .2], [3.25, .36], [4.0, .32], [5.04, .33], [5.27, .38], [5.84, .26], [6.4, .31]) - .08 * talk + .006 * breath(u, .8);
  return {chew: chew(u), c: sm(5.97, 6.14, u) * (1 - .4 * sm(7.2, 8.4, u)), yaw: .52 + .2 * talk, pitch, roll, k, mouth: m, eye: Math.min(key(u, [1.2, 1], [1.9, 1.2], [2.0, 1.2], [2.09, 1.9], [2.6, 1.7], [3.0, 1.15], [4.1, 1], [4.3, .62], [4.86, .58], [5.02, 1.1], [5.2, 1], [5.29, .1], [5.5, .1], [5.6, 1.15], [5.9, 1.3], [5.95, 1.5], [6.06, 1.1], [6.16, 0], [7.0, 0], [7.12, .95]), blink(u, .72, 7.95)), round: u > 2.005 && u < 2.75 || u > 4.155 && u < 4.955, brow: key(u, [1.2, 0], [1.9, 3], [2.0, 3], [2.1, 11], [2.6, 9], [3.05, 4], [4.1, 2], [4.35, -1], [4.9, -1], [5.2, 5], [5.34, -1], [5.9, 6], [6.2, 2]), look: [key(u, [3.4, .6], [4.0, .95]) + .05 * talk, key(u, [3.4, .9], [4.0, .75]) - .7 * talk], hat: 1, swing: [.12 + sw, .3 + sw * 1.15]};
}
function heroFace(P) {
  const o = HEROINE.head('hero', {...P, light: GLOW(0)}), {c, roll} = P;
  // 含着一口：嘴抿成小小一弯，往鼓的那边偏一点；远侧的腮从颧骨下鼓出来，嚼的时候上下轻轻动
  if (c > .02) {
    const S = skinOf(0), [mx, my] = o.mouth, h = P.chew, w = lerp(24, 10.5 - 1.5 * h, c); g.save(); g.translate(mx, my); g.rotate(roll); fE(0, 0, 31, 11, S[0]); ink([[4 * c - w, -2.5], [4 * c, 2.5 + 2 * (1 - c) - h], [4 * c + w, -3.5]], rgbs(M3(M3(PAL.verm, PAL.clothSh, .5), PAL.skinSh, .3)), 4.4); g.restore();
    bulge(260 + mx * 1.1948 + 80, 330 + my * 1.1948 - 22 + 3 * h, 11 * c * (.86 + .2 * h));
  }
  return o;
}
// 右臂：从画面左边的肩膀下来，肘弯在身侧，前臂横过身前伸到炉上
const SH = [58, 1130], EL = [92, 1322], WR = [326, 1284];
const upperArm = () => paintTo('ua', [-40, 1060, 224, 350], () => { puff([[-18, 1180], [6, 1110], [58, 1074], [114, 1084], [152, 1140], [166, 1220], [168, 1310], [142, 1376], [92, 1396], [34, 1380], [-6, 1320], [-22, 1250]], 34, () => { stitch([[-30, 1166], [60, 1190], [166, 1160]]); stitch([[-30, 1262], [70, 1286], [176, 1252]]); }); ink([[112, 1082], [152, 1138], [168, 1220], [170, 1300]], YL[2], 8, .9); });
const foreArm = () => paintTo('fa', [28, 1222, 330, 180], () => { puff([[300, 1250], [334, 1250], [346, 1262], [348, 1286], [344, 1310], [332, 1322], [300, 1322]], 12, () => { for (const y of [1268, 1286, 1304]) ink([[318, y], [334, y], [350, y]], YL[2], 4, .7); }); ink([[334, 1250], [347, 1264], [349, 1286], [345, 1309], [332, 1322]], YL[2], 6, .9); const p = [[56, 1268], [120, 1244], [196, 1234], [270, 1236], [320, 1248], [332, 1284], [322, 1322], [266, 1348], [196, 1372], [124, 1392], [66, 1388], [38, 1350], [36, 1304]]; puff(p, 26, () => { for (const x of [118, 188, 254]) stitch([[x - 6, 1226], [x + 16, 1296], [x + 8, 1392]]); stitch([[304, 1236], [318, 1284], [308, 1336]], 7); }); ink([[44, 1290], [70, 1262], [124, 1242], [196, 1232], [270, 1234], [318, 1246]], YL[2], 7, .9); });
const stick = (a, b) => { const d = hyp(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / d, ny = (b[0] - a[0]) / d, L = (w0, w1, o, c) => fP([[a[0] + nx * (o - w0), a[1] + ny * (o - w0)], [a[0] + nx * (o + w0), a[1] + ny * (o + w0)], [b[0] + nx * (o + w1), b[1] + ny * (o + w1)], [b[0] + nx * (o - w1), b[1] + ny * (o - w1)]], c); L(7, 4.4, 0, mc(PAL.amber, PAL.bark, .5)); L(3.4, 2.2, 2.4, mc(PAL.amber, PAL.emberHi, .55)); };
const T1 = [506, 1500], T2 = [562, 1436], B1 = [344, 1185], B2 = [335, 1180];
const farStick = () => paintTo('s2', [322, 1168, 254, 282], () => stick(B2, T2)), nearStick = () => paintTo('s1', [330, 1172, 190, 342], () => stick(B1, T1));
// 拿筷子的手：手背朝我们，拇指在里侧。上面那根夹在拇指、食指、中指之间，下面那根搁在虎口、靠着无名指。
// 每帧现画：op 是筷子张开几度（食指、中指、拇指跟着上面那根走），gr 是夹紧几成（无名指、小指往里收，指节更弯）
const swing2 = (p, a, w) => p.map(([x, y], i) => { const t = a * w[i], c = Math.cos(t), n = Math.sin(t), X = x - B2[0], Y = y - B2[1]; return [B2[0] + X * c - Y * n, B2[1] + X * n + Y * c]; }), blendP = (p, q, k) => p.map((v, i) => [lerp(v[0], q[i][0], k), lerp(v[1], q[i][1], k)]);
const plainly = fn => { const o = plain; plain = 1; try { fn(); } finally { plain = o; } };
const thumbH = (op, gr) => plainly(() => { const S = skinOf(0); finger(S, swing2(blendP([[336, 1268], [360, 1230], [404, 1227], [438, 1266]], [[336, 1268], [360, 1226], [404, 1224], [440, 1264]], gr), -op, [0, .1, .5, .9]), [36, 34, 30, 22]); });
const handH = (op, gr) => plainly(() => {
  const S = skinOf(0), F = (p, q, a, wt, w) => finger(S, swing2(blendP(p, q, gr), -a, wt), w);
  F([[366, 1316], [384, 1332], [380, 1352], [364, 1362]], [[366, 1314], [385, 1328], [377, 1346], [360, 1348]], 0, [0, 0, 0, 0], [24, 23, 20, 16]);                       // 小指
  F([[380, 1300], [408, 1316], [408, 1344], [392, 1364]], [[380, 1300], [410, 1314], [407, 1340], [388, 1355]], 0, [0, 0, 0, 0], [27, 27, 23, 18]);                     // 无名指：下面那根靠着它
  F([[384, 1280], [426, 1290], [437, 1326], [430, 1360]], [[384, 1280], [428, 1286], [440, 1320], [428, 1353]], op, [0, .3, .75, 1], [29, 28, 24, 19]);                 // 中指：在两根中间
  F([[380, 1260], [432, 1264], [456, 1296], [452, 1336]], [[380, 1260], [434, 1263], [460, 1293], [450, 1330]], op, [0, .3, .75, 1], [31, 29, 25, 19]);                 // 食指：搭在上面那根外侧
  // 手背：接着手腕，四个指根都从它的边上出去
  const q = [[300, 1262], [330, 1258], [356, 1246], [384, 1244], [404, 1250], [408, 1272], [402, 1294], [394, 1312], [378, 1328], [358, 1328], [334, 1312], [300, 1308]], top = [[300, 1262], [330, 1258], [356, 1246], [384, 1244], [404, 1249]], low = [[300, 1308], [334, 1312], [358, 1328], [372, 1329]];
  form(q, S[0], () => tone([[296, 1250], [330, 1250], [356, 1238], [410, 1236], [396, 1254], [360, 1262], [334, 1276], [296, 1282]], S[2]));
  g.strokeStyle = S[3]; g.lineWidth = 3.2; g.lineCap = 'round'; g.stroke(loop(top, false)); g.stroke(loop(low, false));
  for (const p of [[[398, 1270], [408, 1272], [420, 1279]], [[390, 1292], [400, 1296], [410, 1304]], [[374, 1312], [384, 1318], [392, 1326]]]) ink(p, S[3], 4.4);              // 指根之间的三道缝
});
const seg = (s, A0, B0, A, B) => { g.save(); g.translate(A[0], A[1]); g.rotate(Math.atan2(B[1] - A[1], B[0] - A[0])); g.scale(hyp(B[0] - A[0], B[1] - A[1]) / hyp(B0[0] - A0[0], B0[1] - A0[1]), 1); g.rotate(-Math.atan2(B0[1] - A0[1], B0[0] - A0[0])); g.translate(-A0[0], -A0[1]); put(s); g.restore(); };
// 手：手腕在哪、手转多少。夹着年糕提起来时手往左收、筷子放平，年糕跟着筷子尖走
const hand = u => { const j = .4 * breath(u, .2); return {x: WR[0] + key(u, [.3, -92], [1.9, -84], [2.06, -82], [2.26, -112], [2.7, -104], [3.04, -112], [3.38, 0], [3.52, 0], [3.8, -46], [4.14, -142], [4.34, -134], [4.94, -134], [5.06, -124], [5.27, -246], [5.4, -245], [5.86, -112], [5.96, -98], [6.2, -118]) + j, y: WR[1] + key(u, [.3, -56], [1.9, -50], [2.06, -48], [2.26, -92], [2.7, -80], [3.04, -92], [3.38, 0], [3.52, 3], [3.8, -44], [4.14, -4], [4.34, 4], [4.94, 4], [5.06, 18], [5.27, -130], [5.4, -126], [5.86, 26], [5.96, 44], [6.2, 26]) + 2.4 * j, r: key(u, [.3, -.08], [2.05, -.06], [2.26, -.2], [2.7, -.16], [3.04, -.2], [3.38, 0], [3.52, 0], [4.12, -.83], [4.34, -.76], [4.6, -.78])}; };
const TM = [(T1[0] + T2[0]) / 2 - WR[0], (T1[1] + T2[1]) / 2 - WR[1]], tipOf = u => { const h = hand(u), c = Math.cos(h.r), n = Math.sin(h.r); return [h.x + TM[0] * c - TM[1] * n, h.y + TM[0] * n + TM[1] * c]; };
const CK = [606, 1478], cakeAt = u => { if (u < 3.52) return CK; const a = tipOf(u), b = tipOf(3.52); return [CK[0] + a[0] - b[0], CK[1] + a[1] - b[1]]; };
const inHand = (h, fn) => { g.save(); g.translate(h.x, h.y); g.rotate(h.r); g.translate(-WR[0], -WR[1]); fn(); g.restore(); }, open = u => key(u, [2.9, .02], [3.2, .075], [3.36, .06], [3.44, 0]);
// 夹紧几成：夹住年糕时收一下，咬着往下扯的时候最紧
const gripAt = u => key(u, [3.3, 0], [3.44, .7], [4.2, .6], [5.0, .6], [5.27, 1], [5.86, 1], [6.1, .55]) + .06 * breath(u, .9);
function heroArm(u, B) { const h = hand(u), m = clamp(h.r / -.78), hx = h.x - WR[0], hy = h.y - WR[1], e = [EL[0] + (hx * .35) * (1 - m) - 104 * m, EL[1] + (hy * .2) * (1 - m) + 34 * m]; seg(upperArm(), SH, EL, swayPt(B, [SH[0] + 38 * (1 - m), SH[1] + 4]), e); const m1 = gripAt(u); inHand(h, () => handH(open(u) * 1.6, m1)); seg(foreArm(), EL, WR, e, [h.x, h.y]); }

// 朋友：侧着跪坐在后面，两手捧茶
const CUP = [812, 1052], friendBody = () => paintTo('fr1', [720, 860, 360, 670], () => {
  for (const [ry, a] of [[52, .3], [40, .35], [28, .5]]) fE(960, 1500, 190 + ry * .6, ry, rgba(M3(PAL.night, PAL.eve2, .25), a));                       // 坐在雪上的暗影
  // 跪坐：小腿平贴在雪上往后收，大腿整条压在上面，两条都从膝盖（左）伸向屁股（右）。火在左下，照亮膝盖和朝火的一面；衣摆底下、两条腿相贴的地方是暗的
  form([[790, 1262], [826, 1216], [900, 1196], [1000, 1200], [1000, 1300], [860, 1330], [796, 1310]], PT[2], () => tone([[776, 1262], [806, 1238], [822, 1256], [812, 1320], [776, 1320]], PT[1], 9));      // 远的那条腿，只露一点膝盖
  form([[776, 1408], [820, 1398], [960, 1402], [1100, 1396], [1100, 1512], [980, 1512], [860, 1508], [796, 1490], [766, 1452]], PT[2], () => { tone([[750, 1440], [800, 1456], [900, 1466], [1000, 1462], [1040, 1478], [980, 1496], [860, 1494], [780, 1490], [750, 1470]], PT[1], 10); ink([[1030, 1452], [1044, 1478], [1040, 1510]], PT[3], 6, .8); });
  form([[1100, 1210], [980, 1226], [880, 1246], [804, 1284], [762, 1342], [758, 1396], [786, 1432], [850, 1446], [960, 1440], [1100, 1424]], PT[2], () => { tone([[740, 1330], [790, 1306], [850, 1296], [930, 1304], [1010, 1330], [1064, 1364], [1030, 1392], [940, 1410], [850, 1418], [790, 1410], [740, 1400]], PT[1], 13); ink([[838, 1290], [822, 1330], [832, 1364]], PT[3], 5, .55); ink([[868, 1300], [862, 1326], [874, 1350]], PT[3], 4, .45); });
  form([[796, 930], [850, 896], [930, 884], [1010, 900], [1072, 950], [1100, 1020], [1100, 1270], [960, 1262], [850, 1258], [812, 1200], [800, 1100], [780, 1010]], BL[2], () => { tone([[770, 1000], [830, 1040], [880, 1130], [900, 1280], [780, 1280]], BL[0]); ink([[838, 950], [828, 1080], [842, 1250]], BL[3], 5, .7); });
  // 围在下巴底下的领子
  form([[806, 880], [850, 900], [920, 890], [958, 866], [968, 900], [930, 940], [860, 950], [808, 926]], BL[2], () => { tone([[790, 910], [850, 922], [900, 920], [860, 970], [790, 950]], BL[1], 9); });
}), friendArms = () => paintTo('fr2', [715, 910, 365, 300], () => {      // 两只手和杯子，晃的时候一起动
  const S = skinOf(1);
  // 远侧的手和袖子
  form([[790, 960], [820, 980], [800, 1050], [776, 1092], [742, 1096], [726, 1066], [744, 1010]], BL[2], () => { tone([[720, 1064], [790, 1050], [800, 1110], [730, 1110]], BL[1], 10); edge([[792, 958], [744, 1010], [724, 1066], [740, 1096]], 9); });
  // 托着的那只：手心朝上垫在杯底，四指从底下伸过去
  finger(S, [[786, 1112], [822, 1120], [858, 1114]], [18, 17, 13], -1); finger(S, [[782, 1102], [822, 1108], [866, 1102]], [22, 20, 15], -1);
  { const q = [[744, 1064], [764, 1066], [780, 1084], [800, 1096], [808, 1108], [798, 1122], [774, 1120], [752, 1104], [738, 1090]]; g.strokeStyle = S[3]; g.lineWidth = 3.2; g.stroke(loop(q)); form(q, S[0], () => tone([[736, 1096], [764, 1104], [790, 1112], [812, 1108], [800, 1130], [750, 1126]], S[2])); }
  // 杯子
  fP([[782, 1012], [844, 1012], [838, 1098], [789, 1098]], mc(PAL.sh3, PAL.eve, .35)); fP([[782, 1012], [800, 1012], [806, 1098], [789, 1098]], mc(PAL.amber, PAL.sh2, .25)); fE(813, 1012, 31, 7.5, mc(PAL.sh2, PAL.sh1, .3)); fE(813, 1013, 26, 5.4, mc(PAL.bark, PAL.eve2, .4));
  // 近侧的胳膊：肩、肘、前臂、手
  { const p = [[950, 940], [990, 922], [1040, 946], [1070, 1010], [1080, 1090], [1064, 1160], [1016, 1194], [956, 1182], [906, 1142], [874, 1110], [880, 1070], [908, 1050], [948, 1072], [966, 1062], [956, 1020], [944, 980]];      // 近侧的袖子：肩、肘、腕连成一条
    HT.form(p, HEXC(BL[0]), q => { HT.away(q, {dir: [-.5, .85]}, 20, HEXC(BL[2])); ink([[976, 1090], [1010, 1112], [1050, 1110]], BL[2], 7, .9); ink([[912, 1046], [900, 1084], [908, 1130]], BL[2], 5, .8); }); g.strokeStyle = BL[2]; g.lineWidth = 4; g.stroke(loop(p)); }
  finger(S, [[762, 1098], [770, 1076], [784, 1060], [794, 1043]], [26, 23, 20, 15]); form([[742, 1072], [758, 1072], [760, 1084], [775, 1090], [784, 1096], [776, 1108], [752, 1100], [742, 1088]], S[0]);                                    // 托着的那只的拇指，贴在杯子这一面
  // 扶着的那只：拇指顺着杯壁往上，四指绕到前面来，中指最长、小指最短
  finger(S, [[874, 1064], [866, 1040], [852, 1024], [838, 1010]], [28, 24, 20, 15]);
  finger(S, [[866, 1094], [846, 1096], [828, 1092]], [17, 16, 12], -1); finger(S, [[868, 1082], [840, 1082], [812, 1075]], [20, 18, 14], -1); finger(S, [[868, 1066], [836, 1064], [800, 1056]], [21, 19, 15], -1); finger(S, [[868, 1050], [838, 1044], [808, 1036]], [21, 19, 15], -1);
  { const q = [[900, 1052], [904, 1100], [882, 1108], [864, 1103], [854, 1086], [852, 1062], [858, 1042], [874, 1038]]; form(q, S[1], () => tone([[886, 1030], [912, 1040], [912, 1112], [880, 1114], [893, 1090], [894, 1062]], S[2]));
    g.strokeStyle = S[3]; g.lineWidth = 3.2; g.lineCap = 'round'; g.stroke(loop([[862, 1103], [882, 1108], [900, 1102]], false)); g.stroke(loop([[876, 1039], [900, 1052]], false)); for (const p of [[[866, 1059], [856, 1058], [846, 1055]], [[866, 1075], [856, 1074], [846, 1073]], [[864, 1090], [856, 1089], [848, 1089]]]) ink(p, S[3], 4); }
  { const p = [[888, 1040], [910, 1036], [930, 1048], [932, 1100], [914, 1116], [892, 1112], [886, 1092], [885, 1060]]; HT.form(p, HEXC(BL[0])); g.strokeStyle = BL[2]; g.lineWidth = 4; g.stroke(loop([[912, 1036], [889, 1040], [885, 1060], [886, 1092], [892, 1112], [914, 1116]], false)); for (const y of [1056, 1074, 1093]) ink([[889, y], [900, y + 1], [911, y + 1]], BL[2], 4, .8); }      // 袖口套在手腕外面
}), friendNeck = () => paintTo('fr3', [832, 840, 120, 90], () => {
  const S = skinOf(1); form([[846, 850], [900, 860], [944, 850], [940, 910], [880, 924], [842, 904]], S[3], () => tone([[838, 890], [890, 890], [880, 930], [838, 920]], S[2], 8));
}), friendCollar = () => paintTo('fr4', [806, 870, 176, 92], () => {
  form([[826, 888], [866, 914], [930, 904], [966, 880], [972, 912], [930, 946], [862, 954], [816, 928]], BL[2], () => { tone([[800, 880], [830, 896], [866, 922], [930, 916], [980, 890], [980, 920], [930, 960], [800, 960]], BL[1], 9); });
});
// 朋友比主角晚一点：先一惊，再笑得肩膀抖，杯子跟着晃；后来睁眼看过去，两人相视一笑
const giggle = u => sm(2.5, 2.75, u) * (1 - sm(3.3, 4.3, u)) + .5 * sm(6.1, 6.25, u) * (1 - sm(6.6, 7.1, u)), shrug = u => Math.exp(-Math.pow((u - 6.26) / .09, 2)) + .75 * Math.exp(-Math.pow((u - 6.56) / .09, 2)), friendB = u => ({lean: key(u, [1.3, 0], [1.95, -.012], [2.14, -.012], [2.34, .022], [2.7, .004], [5.8, 0], [6.4, -.01]) + .0014 * breath(u, 2), sy: 1 + .003 * breath(u, 1.6) + key(u, [2.12, 0], [2.3, .014], [2.6, 0]) + .022 * shrug(u) + .008 * giggle(u) * Math.sin((u - 2.5) * 21)});
const cupTilt = u => -2.2 * drag(v => friendB(v).lean, u) + .016 * giggle(u) * Math.sin((u - 2.62) * 21), turnCup = (u, [x, y]) => { const a = cupTilt(u), c = Math.cos(a), n = Math.sin(a), X = x - 1010, Y = y - 1000; return swayPt(friendB(u), [1010 + X * c - Y * n, 1000 + X * n + Y * c]); };
function friendPose(u) {
  const talk = key(u, [5.0, 0], [5.3, .8], [6.2, 1]), sh = giggle(u);
  return {yaw: -.5 - .1 * talk, pitch: key(u, [2.12, .2], [2.32, .04], [2.75, .14]) - .05 * talk, roll: -.1 + key(u, [2.14, 0], [2.36, .07], [2.85, -.04], [4.2, 0]) + .02 * sh * Math.sin((u - 2.55) * 21) - .03 * talk, k: key(u, [2.1, .45], [2.24, .2], [2.6, .95], [4.2, .9], [5.2, .7], [5.9, .6], [6.15, .98], [7.2, .85], [8.5, .85], [8.8, 1.05]), eye: Math.min(key(u, [2.1, 1], [2.22, 1.5], [2.42, 1.2], [2.58, 0], [5.05, 0], [5.2, .95], [5.9, 1.15], [6.02, 1.1], [6.14, 0], [7.2, 0], [7.34, .9]), blink(u, 1.05, 8.05)), mouth: key(u, [2.1, .1], [2.24, .55], [2.45, .4], [2.7, .7], [3.6, .5], [4.4, .25], [5.9, .3], [6.16, .8], [6.8, .6], [7.4, .25]), look: [-.9, .9 - .75 * talk], brow: key(u, [2.12, 0], [2.26, 7], [2.7, 1]), hat: 1};
}
const friendFace = P => HEROINE.head('friend', {...P, light: GLOW(1)});
function friend(u) {
  const B = friendB(u); sway(B, () => { put(friendBody()); g.save(); g.translate(1010, 1000); g.rotate(cupTilt(u)); g.translate(-1010, -1000); put(friendArms()); g.restore(); put(friendNeck()); });
  const [x, y] = swayPt(B, [880, 794]); face('f', friendPose(friendT(u)), [x + key(u, [2.14, 0], [2.36, 7], [2.8, 0]), y + 1.2 * breath(u, 1.2)], [390, 420, 195, 240], .98, friendFace);
  sway(B, () => put(friendCollar()));
}
// ---- 年糕 ---- 一块厚方块，烤硬的面上有焦斑；朝我们的上沿裂开，里面的软肉从裂口鼓出一个泡。k 鼓到几成，up 提起几成（夹着左头，右头往下坠）
const MC = (b = 1) => { b = Math.round(clamp(b) * 12) / 12; return once('mcol' + b, () => ({top: [M3(PAL.paper, PAL.amber, .34), M3(PAL.amber, PAL.skin, .3), M3(PAL.amber, PAL.bark, .42), M3(M3(PAL.bark, PAL.skinSh, .3), PAL.clothSh, .5)].map((c, i, a) => rgbs(M3(c, a[0], (1 - b) * [0, .85, .92, .92][i]))), side: [M3(PAL.paper, PAL.emberHi, .3), M3(M3(PAL.paper, PAL.skin, .6), PAL.amber, .22), M3(M3(PAL.skinSh, PAL.amber, .3), PAL.eve2, .2)].map(rgbs), rice: [M3(PAL.paper, '#FFFFFF', .4), M3(PAL.paper, PAL.skin, .28), M3(M3(PAL.skin, PAL.amber, .3), PAL.paper, .2), M3(PAL.amber, PAL.paper, .3)].map(rgbs)})); };      // b：烤到几成，生的时候斑和面一个色
const NIB = [[-36, -74, 21], [-13, -86, 21], [12, -101, 20]];      // 三个牙印
// pre 表面绷起来几成（还没裂），brown 烤到几成，droop 右头往下坠几像素，pull 拉长几像素；shade 是底下的影子还剩几成
function cake(cx, cy, sc, k, seed, {pre = 0, brown = 1, droop = 0, pull = 0, shade = 1, pinch = 0, bite = 0} = {}) {
  const C = MC(brown), B = p => p.map(([x, y]) => { const t = clamp((x + 100) / 250); return [cx + x * sc + pull * t - droop * .22 * t * t, cy + y * sc + droop * Math.pow(t, 1.7) + (pinch ? pinch * Math.exp(-Math.pow((x + 88) / 34, 2)) * (y < 20 ? 11 : -7) : 0)]; }), F = (p, c, fn) => form(B(p), c, fn), T = (p, c, w) => tone(B(p), c, w * sc), I = (p, c, w, a) => ink(B(p), c, w * sc, a);
  g.save(); for (let i = 0; i < 4; i++) { g.globalAlpha = .13 * shade; fE(cx + 8 * sc, cy + 62 * sc, (140 + i * 9) * sc, (24 + i * 6) * sc, PAL.night, -.06); } g.restore();
  F([[-146, -6], [-138, -16], [-80, -44], [-66, -48], [66, -52], [82, -48], [142, -20], [150, -10], [150, 34], [142, 42], [-46, 76], [-62, 74], [-140, 40], [-147, 32]], C.side[1], () => {
    T([[-160, -20], [-100, 2], [-58, 20], [-56, 90], [-160, 60]], C.side[2], 8); T([[-50, 30], [40, 20], [120, 4], [130, 24], [40, 46], [-46, 56]], C.side[0], 9);
    // 上面：烤硬的一层，焦黄，中间和边上有焦斑
    T([[-152, -8], [-80, -52], [74, -58], [156, -14], [120, -4], [-40, 24], [-62, 24]], C.top[0], 5);
    T([[-128, -10], [-74, -38], [30, -46], [104, -22], [60, -8], [-44, 12]], C.top[1], 9);
    for (let i = 0; i < 4; i++) { const x = [-92, -28, 30, 92][i] + 20 * (rnd(i, seed) - .5), y = [-10, 2, -30, -16][i] + 10 * (rnd(i, seed + 1) - .5), a = 20 + 20 * rnd(i, seed + 2), b = 6 + 6 * rnd(i, seed + 3); T([[x - a, y + 3], [x - a * .5, y - b], [x + a * .2, y - b * .5], [x + a * .9, y - b], [x + a, y + 1], [x + a * .3, y + b], [x - a * .4, y + b * .6]], C.top[2], 8); if (rnd(i, seed + 4) > .35) T([[x - a * .4, y], [x + a * .1, y - b * .5], [x + a * .4, y + 1], [x, y + b * .5]], C.top[3], 5); }
    I([[-140, -4], [-98, 10], [-60, 26], [-40, 26]], C.top[2], 6, .8); I([[-40, 26], [40, 12], [146, -8]], C.top[2], 5, .7); I([[-56, 30], [-58, 50], [-55, 70]], C.top[1], 6, .7);
  });
  if (pinch) T([[-124, -14], [-96, -20], [-58, -12], [-64, 0], [-104, -2]], C.top[2], 6);      // 筷子压下去的那道凹
  // 表面先绷起来：底下的气顶着，皮还没破
  if (pre > .02 && k < .3) { const h = y => y * pre; F([[-34, 20], [-30, 4 - h(16)], [-4, -8 - h(40)], [40, -16 - h(54)], [86, -18 - h(42)], [116, -10 - h(18)], [126, 6], [84, 18], [24, 28]], C.top[1], () => { T([[-26, 12], [-16, -4 - h(22)], [10, -12 - h(40)], [44, -18 - h(48)], [84, -18 - h(34)], [96, -8 - h(10)], [40, 0], [0, 10]], C.top[0], 9); T([[4, -10 - h(28)], [30, -16 - h(38)], [56, -16 - h(34)], [40, -10 - h(20)], [16, -6 - h(18)]], C.rice[1], 7); }); }
  if (k < .04) return;
  const q = k > 1 ? k : sm(0, 1, k), w = lerp(.5, 1, q), X = x => 44 + (x - 44) * w, Y = y => 4 + (y - 4) * lerp(.12, 1, q);
  // 裂口：壳往两边翻开，里头是暗的
  F([[X(-40), 24], [X(-28), 2], [X(20), -12], [X(80), -18], [X(124), -10], [X(130), 6], [X(90), 24], [X(30), 36], [X(-20), 38]], C.top[3]);
  // 泡：里面的软肉从裂口挤出来，皮连着壳的边；歪着鼓，右边软软地耷过前沿
  F([[X(-30), 26], [X(-46), Y(-10)], [X(-42), Y(-46)], [X(-14), Y(-78)], [X(30), Y(-96)], [X(74), Y(-90)], [X(104), Y(-68)], [X(134), Y(-54)], [X(154), Y(-24)], [X(155), Y(10)], [X(140), 30], [X(114), 38], [X(90), 31], [X(50), 34], [X(8), 36]], C.rice[1], () => {
    T([[X(-60), Y(-60)], [X(-34), Y(-70)], [X(-24), Y(-30)], [X(-14), 40], [X(-60), 40]], C.rice[2], 9); T([[X(20), 44], [X(60), 22], [X(100), 22], [X(140), 14], [X(170), Y(-20)], [X(170), 60]], C.rice[2], 9);
    T([[X(-2), Y(-22)], [X(4), Y(-56)], [X(36), Y(-74)], [X(72), Y(-66)], [X(84), Y(-36)], [X(70), Y(-6)], [X(26), 6]], C.rice[0], 13); T([[X(108), Y(-36)], [X(128), Y(-36)], [X(138), Y(-14)], [X(126), 0], [X(108), Y(-10)]], C.rice[0], 8);
    ink(B([[X(98), Y(-70)], [X(92), Y(-44)], [X(98), Y(-18)], [X(92), 6]]), C.rice[2], 6, .8);
    if (q > .4) { g.globalAlpha = (q - .4) / .6; T([[X(-6), Y(-76)], [X(24), Y(-92)], [X(66), Y(-92)], [X(82), Y(-76)], [X(52), Y(-74)], [X(18), Y(-70)]], C.rice[3], 11); T([[X(2), Y(-76)], [X(16), Y(-88)], [X(34), Y(-88)], [X(26), Y(-80)]], C.top[1], 7); T([[X(48), Y(-80)], [X(62), Y(-86)], [X(74), Y(-79)], [X(60), Y(-77)]], C.top[1], 5); T([[X(118), Y(-52)], [X(134), Y(-46)], [X(142), Y(-34)], [X(126), Y(-42)]], C.rice[3], 6); g.globalAlpha = 1; }
    for (const [x, y] of [[-12, -16], [22, 2], [52, 4]]) I([[X(x), 28], [X(x - 3), Y(y + 6)], [X(x + 2), Y(y - 16)]], C.rice[2], 4.5, .75);          // 口上被扯出来的褶
  });
  // 前面的壳：被顶开一片，翻着，和泡的皮连在一起
  F([[X(-50), 24], [X(-38), 10], [X(-24), 20], [X(-8), 14], [X(10), 27], [X(30), 18], [X(50), 26], [X(74), 20], [X(92), 32], [X(70), 40], [X(10), 48], [X(-36), 46]], C.top[1], () => T([[X(-54), 38], [X(20), 40], [X(96), 34], [X(96), 60], [X(-40), 60]], C.side[0], 6)); I([[X(-49), 23], [X(-24), 19], [X(10), 26], [X(50), 25], [X(90), 31]], C.top[2], 6, .85);
  // 咬掉一口：左上角缺一块，断面是软白的
  if (bite) { const at = (x, y, r, c) => { const [p] = B([[x, y]]); fE(p[0], p[1], r * sc, r * sc, c); }; g.save(); g.globalCompositeOperation = 'source-atop'; for (const [x, y, r] of NIB) at(x + 2, y + 3, r + 9, C.rice[2]); for (const [x, y, r] of NIB) at(x + 1, y + 1, r + 5, C.rice[0]); g.globalCompositeOperation = 'destination-out'; for (const [x, y, r] of NIB) at(x, y, r, '#000'); g.restore(); }
}
// 另外几块：各烤各的，先后上色；左前那块边上轻轻鼓一下，左后那块晚些也鼓一点
const CK2 = [[796, 1470, .42, 7, .6, 6.6], [296, 1478, .62, 11, 0, 5.2], [286, 1560, .7, 5, 1.4, 7.6]], small = (i, b, pre = 0) => { const [x, y, c, sd] = CK2[i]; return paintTo(`ck${i}|${b}|${pre}`, [x - 160 * c | 0, y - 90 * c | 0, 330 * c | 0, 180 * c | 0], () => { plain = 0; cake(x, y, c, 0, sd, {brown: b, pre: pre / 24}); }); };
const cakes = u => CK2.forEach(([, , , , a, z], i) => { const b = sm(a, z, u), pre = Math.round(24 * (i === 2 ? key(u, [2.75, 0], [3.25, .5], [3.45, .4], [3.7, .44]) : i === 1 ? key(u, [6.0, 0], [6.7, .32], [7.0, .27]) : 0)); if (b < 1) put(small(i, .1, pre)); if (b > 0) { g.globalAlpha = b; put(small(i, 1, pre)); g.globalAlpha = 1; } });
// 主角的那块：样子没变就不重画。各个数先取整，再拿取整后的数去画，所以同一刻总是同一张
function bigCake(at, ...a) {
  const q = [200, 60, 12, 2, 2, 24, 8, 1].map((n, i) => Math.round(a[i] * n) / n), id = q.join(), S = once('big', () => { const c = document.createElement('canvas'); c.width = 474; c.height = 340; const k = c.getContext('2d'), old = g;
    // 一档一档的焦色、鼓到几成，用到的纹理和小图在这里先备好，免得放到那一刻才做
    g = k; g.setTransform(1, 0, 0, 1, 190, 170); try { for (let i = 2; i <= 12; i++) { cake(0, 0, 1, 0, 3, {brown: i / 12, pre: .5}); cake(0, 0, 1, 1, 3, {brown: i / 12, pinch: 1, bite: 1}); } for (let i = 0; i <= 12; i++) small(2, .1, i); for (let i = 0; i <= 12; i++) small(2, 1, i); for (let i = 0; i <= 8; i++) small(1, 1, i); } finally { g = old; }
    return {c, k, id: ''}; }), z = 1.03;
  if (S.id !== id) { const old = g, k = S.k; k.setTransform(1, 0, 0, 1, 0, 0); k.globalAlpha = 1; k.globalCompositeOperation = 'source-over'; k.clearRect(0, 0, 474, 340); k.setTransform(z, 0, 0, z, 190, 170); g = k; try { cake(0, 0, 1, q[0], 3, {pre: q[1], brown: q[2], droop: q[3], pull: q[4], shade: q[5], pinch: q[6], bite: q[7]}); } finally { g = old; } S.id = id; }
  g.drawImage(S.c, at[0] - 190 / z, at[1] - 170 / z, 474 / z, 340 / z);
}
// 粘在网上的丝：越拉越细，扯断以后上半截缩回去
function strings(u, [cx, cy], droop, pull) {
  if (u < 3.5 || u > 5.2) return; const c = rgbs(M3(M3(PAL.paper, PAL.skin, .45), PAL.emberHi, .25)); g.fillStyle = c;
  for (const [x, y, w, dt] of [[-52, 62, 20, -.05], [-6, 60, 12, .03], [44, 50, 24, .02], [104, 40, 14, -.02]]) {
    const t = clamp((x + 100) / 250), X = cx + x + pull * t, a = cy + y + droop * Math.pow(t, 1.7) - 6, X1 = CK[0] + x, b = CK[1] + y + 6, L = Math.max(1, b - a), tb = SNAP + dt;
    if (u < tb) { const q = Math.max(1.1, w * Math.exp(-L / 26)), M = [(X + X1) / 2, (a + b) / 2 + L * .06]; g.beginPath(); g.moveTo(X - w, a); g.bezierCurveTo(X - q, a + Math.min(12, L * .3), M[0] - q, M[1], X1 - w * .4, b); g.lineTo(X1 + w * .4, b); g.bezierCurveTo(M[0] + q, M[1], X + q, a + Math.min(12, L * .3), X + w, a); g.fill(); }
    else { const z = u - tb, l = 8 + 58 * Math.exp(-5 * z), k = 1 - sm(.3, 1, z), sx = 16 * Math.sin(z * 13) * Math.exp(-3 * z); if (k > 0) { g.beginPath(); g.moveTo(X - w * k, a); g.quadraticCurveTo(X - 1, a + 8, X + sx, a + l * k + 4); g.quadraticCurveTo(X + 3, a + 8, X + w * k, a); g.fill(); } g.globalAlpha = 1 - sm(.5, 1.25, z); fE(X1, b - 1, w * .42, 3.4, c); g.globalAlpha = 1; }
  }
}
// 嘴里到年糕的那条丝：越拉越细，断了各自缩回去
function thread(u, [mx, my], at, droop, pull) {
  if (u < BITE + .06 || u > 6.9) return; const t = .34, a = [mx + 9, my + 1], b = [at[0] - 17 + pull * t, at[1] - 60 + droop * .16], c = rgbs(M3(M3(PAL.paper, PAL.skin, .3), PAL.emberHi, .12)), e = rgbs(M3(M3(PAL.paper, PAL.skin, .75), PAL.emberHi, .3));
  const band = (p, q, w0, wm, w1, sag) => { const dx = q[0] - p[0], dy = q[1] - p[1], L = Math.max(1, hyp(dx, dy)), nx = -dy / L, ny = dx / L, m = [(p[0] + q[0]) / 2 - nx * 0, (p[1] + q[1]) / 2 + sag], P = (o, k) => { g.beginPath(); g.moveTo(p[0] + nx * w0 * k + o, p[1] + ny * w0 * k + o); g.quadraticCurveTo(m[0] + nx * wm * k + o, m[1] + ny * wm * k + o, q[0] + nx * w1 * k + o, q[1] + ny * w1 * k + o); g.lineTo(q[0] - nx * w1 * k + o, q[1] - ny * w1 * k + o); g.quadraticCurveTo(m[0] - nx * wm * k + o, m[1] - ny * wm * k + o, p[0] - nx * w0 * k + o, p[1] - ny * w0 * k + o); g.fill(); }; g.fillStyle = e; P(1.5, 1.12); g.fillStyle = c; P(0, .9); };
  if (u < BREAK) { const L = hyp(b[0] - a[0], b[1] - a[1]); band(a, b, 2.6 + 6 * Math.exp(-L / 60), 1.3 + 13 * Math.exp(-L / 55), 10 + 8 * Math.exp(-L / 60), 34 * sm(20, 110, L) * (1 - .75 * sm(5.62, 5.88, u))); return; }
  const z = u - BREAK, l = Math.exp(-13 * z), k = 1 - sm(.12, .5, z), sw = Math.sin(z * 16) * Math.exp(-4 * z); if (l > .14) band(a, [lerp(a[0], b[0], .48 * l), lerp(a[1], b[1], .48 * l) + 6], 4.5, 3, .8, 5);
  if (k > 0) { const h = 6 + 60 * Math.exp(-7 * z); band([b[0] - 4 + 26 * sw - 10, b[1] - h * k], b, .8, 3, 9 * k, 0); }
}
// ---- 洞壁：两个人的大影子 ---- 从炭火那里把人放大投到壁上，头动影子动，火一跳影子也跳。影子里露出的是没照着火的那张壁
const WALL = () => once('wall', () => ({a: sheet(W / 2.5, H / 2.5), b: sheet(108, 192), t: null}));
function wall(now) {
  const L = WALL(), u = wallT(now), [c, x] = L.a, [m, y] = L.b; if (L.t !== u) { L.t = u; shade(u, x, m, y); }
  g.drawImage(c, 0, 0, 432, 600, 0, 0, W, 1500); g.drawImage(c, 0, 600, 432, 80, 0, 1500, W, 200); g.drawImage(c, 352, 680, 80, 88, 880, 1700, 200, 220); g.drawImage(c, 0, 680, 40, 88, 0, 1700, 100, 220);      // 底下中间被炉子挡住，不画
}
function shade(u, x, m, y) {
  const [lit, dark] = bakeCave(), f = fire(u), F = [560 + 5 * Math.sin(u * 5.3), 1440], w = W / 2.5, h = H / 2.5, full = k => { k.setTransform(1, 0, 0, 1, 0, 0); k.globalAlpha = 1; k.globalCompositeOperation = 'source-over'; };
  full(y); y.clearRect(0, 0, 108, 192); y.fillStyle = '#000'; y.globalAlpha = clamp(.16 - .16 * f, 0, .42); y.fillRect(0, 0, 108, 192);      // 火暗下去一点，整面壁也暗一点
  const el = (a, b, rx, ry, r = 0) => { y.beginPath(); y.ellipse(a, b, rx, ry, r, 0, TAU); y.fill(); };
  const H0 = heroAt(u), HB0 = heroB(u), FR = swayPt(friendB(u), [880, 794]);
  // 主角的影子落在左边那面亮的壁上，头动一分它动一分半；朋友的在她身后的拱顶上，那里火光弱，只看得出一片暗
  const hx = 172 + (H0[0] - 338) * 1.5, hy = 712 + (H0[1] - 962) * 1.5, ro = .16 + HB0.lean * 2;
  for (const [k, al] of [[1.07, .3], [1, .5], [.94, .75]]) {
    const v = 1 + .03 * f; y.setTransform(.1 * v, 0, 0, .1 * v, .1 * F[0] * (1 - v), .1 * F[1] * (1 - v)); y.globalAlpha = al;
    el(hx, hy, 118 * k, 128 * k, ro); el(hx + 152 * Math.sin(ro + .12), hy - 158 * Math.cos(ro + .12), 46 * k, 44 * k); el(hx + 60, hy + 340, 250 * k, 215 * k, .1); el(hx + 30, hy + 130, 80 * k, 60 * k);
    el(FR[0] + 60, FR[1] - 190, 150 * k, 165 * k); el(FR[0] + 130, FR[1] + 130, 230 * k, 240 * k);
  }
  // 把照着火的那张按影子擦淡，底下垫上没照着火的那张
  full(x); const y0 = 170, hh = 520; if (!keep.wallBase) { keep.wallBase = 1; x.clearRect(0, 0, w, h); x.drawImage(lit, 0, 0); } x.clearRect(0, y0, w, hh); x.drawImage(lit, 0, y0, w, hh, 0, y0, w, hh); x.globalCompositeOperation = 'destination-out'; x.globalAlpha = .78; x.save(); x.beginPath(); x.rect(0, y0, w, hh); x.clip(); x.drawImage(m, 0, 0, w, h); x.restore(); x.globalAlpha = 1; x.globalCompositeOperation = 'destination-over'; x.drawImage(dark, 0, y0, w, hh, 0, y0, w, hh);
}
const push = u => 1 + .032 * (u / D8);                                                          // 镜头很慢地推，全程不停
const lens = u => { const z = push(u); g.translate(560, 1360); g.scale(z, z); g.translate(-560, -1360); };
// 从后到前五层
let mouth = null;
const far = u => { outside(u); wall(u); }, back = () => { view3(VIEW); fR(390, 600, 690, 840, PAL.eve2); };
function mid(u) { friend(u); tea(u); }
function tea(u) { steam(u, t => { const p = turnCup(t, CUP); return [p[0], p[1] - 44]; }, 190, 18, -14, .34, 1); }
function body(u) { const B = heroB(u); sway(B, () => put(heroBody())); mouth = heroHead(u); }
function stove(u) {
  const fl = 1 + .09 * fire(u);
  g.drawImage(bakePot(), HB[0], HB[1], HB[2], HB[3]);
  const c = P3([0, GY - .02, 0]); g.globalCompositeOperation = 'lighter'; glowAt(C3(PAL.ember), .34 * fl, c[0], c[1], 460, 170, 1.5); g.globalCompositeOperation = 'source-over';
  const gr = once('gr', () => { const old = g, c = document.createElement('canvas'); c.width = 920; c.height = 290; g = c.getContext('2d'); g.setTransform(1.03, 0, 0, 1.03, -30 * 1.03, -1420 * 1.03); try { grate(0); } finally { g = old; } return c; }); g.drawImage(gr, 30, 1420, 920 / 1.03, 290 / 1.03); cakes(u);
}
function food(u) {
  const k = puffAt(u), HB1 = heroB(u), at = cakeAt(u), held = sm(3.5, 3.9, u);
  const droop = 24 * held + key(u, [3.5, 0], [3.86, 44], [4.12, 4], [4.3, 26], [4.5, 12], [4.75, 18], [5.27, 6], [5.4, 4], [5.86, -6], [5.95, 26], [6.12, 10], [6.3, 17]), pull = key(u, [3.5, 0], [3.84, 52], [3.96, 8], [4.15, 22], [4.4, 12]), h = hand(u);
  const turnStick = (B, a, s) => inHand(h, () => { g.translate(B[0], B[1]); g.rotate(a); g.translate(-B[0], -B[1]); put(s); }), hold = sm(3.3, 3.42, u);
  inHand(h, () => thumbH(open(u) * 1.6, gripAt(u)));                                       // 拇指在筷子里侧，最先画
  turnStick(B1, .11 - .045 * held + open(u), nearStick());                                  // 底下那根：先画，被年糕压住
  strings(u, at, droop, pull); bigCake(at, k, k > .3 ? 0 : hump(slot(u, .08, .04)), .2 + .8 * sm(.2, 3.2, slot(u, .08, .04)), droop, pull, 1 - held, hold, u > BITE ? 1 : 0);
  turnStick(B2, .12 - open(u) * 1.6, farStick());                                            // 上面那根：压在年糕面上
  thread(u, mouth, at, droop, pull); heroArm(u, HB1);
  vapor(u);
}
function vapor(u) {
  gush(u, 668, 1440); const at = cakeAt(u), top = t => { const p = cakeAt(t); return [p[0] + 56, p[1] - 84]; };
  steam(u, top, 520, 34, 6, .62 * sm(2.05, 2.9, u) * (1 - .75 * sm(5.0, 5.25, u) * (1 - sm(5.6, 6.3, u))) + .16 * sm(1.3, 1.9, u) * (1 - sm(1.95, 2.1, u)), 0, blow);
  if (blow(u) > .02) { g.save(); g.globalCompositeOperation = 'screen'; for (let i = 0; i < 9; i++) { const q = fract(i / 9 + (u - BLOW[0]) * 2.1), r = 10 + 34 * q; glowAt(C3(PAL.half), .16 * blow(u) * sm(0, .15, q) * (1 - q), lerp(mouth[0] + 14, at[0] + 40, q), lerp(mouth[1] + 4, at[1] - 60, q) + 6 * Math.sin(i * 2.3), r, r * .8, 1.6); } g.restore(); }      // 吹出来的那口气
}
function draw(u) {
  if (u > D8) return home(u);
  back(); g.save(); lens(u); far(u); mid(u); body(u); stove(u); food(u); g.restore(); paperGrain();
}
// 洞口的边：洞壁那张图小，放大了边上有台阶。照它的透明处量一圈，磨顺了，推近时洞外沿这圈现画
const rimLine = () => once('rim', () => {
  const [c] = WALL().a, d = c.getContext('2d').getImageData(0, 0, 432, 768).data, A = (x, y) => { const i = x | 0, j = y | 0, a = x - i, b = y - j, v = (p, q) => d[(q * 432 + p) * 4 + 3]; return lerp(lerp(v(i, j), v(i + 1, j), a), lerp(v(i, j + 1), v(i + 1, j + 1), a), b); }, n = 240, R = [];
  for (let i = 0; i < n; i++) { const a = TAU * i / n, X = Math.cos(a), Y = Math.sin(a); let q = 10; while (q < 220 && 320 + X * q < 430 && A(320 + X * q, 430 + Y * q) < 128) q += .25; R.push(320 + X * q >= 430 ? q + 30 : q); }
  return R.map((_, i) => { let v = 0, w = 0; for (let k = -4; k <= 4; k++) { const e = Math.exp(-k * k / 6); v += e * R[(i + k + n) % n]; w += e; } v = v / w + .9; const a = TAU * i / n; return [(320 + Math.cos(a) * v) * 2.5, (430 + Math.sin(a) * v) * 2.5]; });
});
// 8.5 秒以后：雪、火、热气、人都照着时间往下演，一层层交给 HOME 去推
function home(u) {
  const at = fn => () => { view3(VIEW); g.save(); lens(u); fn(u); g.restore(); };
  HOME.draw(u - D8, {far: () => { back(); g.save(); lens(u); wall(u); g.beginPath(); rimLine().forEach(p => g.lineTo(p[0], p[1])); g.closePath(); g.clip(); outside(u); g.restore(); }, friend: at(mid), body: at(body), stove: at(stove), food: at(food)});
}
shot(7, {cam: u => [3, 70, -92 + 3 * (u || 0) / D8], draw, moments: () => [['s8_swell', '年糕表面绷紧，慢慢鼓', 1.2, POP], ['s8_pop', '噗，年糕从裂口鼓出来，热气一冲', POP, POP + .13], ['s8_recoil', '主角往后一缩', 2.02, 2.24, {who: 'hero'}], ['s8_giggle', '朋友笑，杯子一晃', 2.5, 4.3, {who: 'friend'}], ['s8_small', '旁边那块年糕边上轻轻鼓一下', 2.75, 3.25], ['s8_grip', '筷子夹住年糕', GRIP], ['s8_lift', '提起来，拉长', 3.52, 4.14, {who: 'hero'}], ['s8_snap', '粘着网的丝扯断', SNAP], ['s8_blow', '吹一口气', BLOW[0], BLOW[1], {who: 'hero'}], ['s8_bite', '咬下一口', BITE, BITE + .06, {who: 'hero'}], ['s8_thread', '年糕拉出一条丝，断了弹回', BITE + .06, BREAK, {who: 'hero'}], ['s8_chew', '鼓着腮帮子嚼，眯眼笑', 6.05, 7.0, {who: 'hero'}], ['s8_laugh', '朋友看着她笑，肩膀耸两下', 6.14, 6.7, {who: 'friend'}], ['s8_smile', '两人相视一笑', 7.1, 8.2], ['s8_snow', '洞外的雪下大', 5.4, 8.2], ['s8_push', '镜头从两人中间朝洞口推出去', D8, D8 + .7], ['s8_cover', '积雪一道道从下往上厚起来', D8 + .36, D8 + .99], ['s8_trees', '树从雪里露出来', D8 + .7, D8 + .99], ['s8_words', '「妙高」两个字从底下堆起来', D8 + 1, D8 + 1.54]]});
})();
