// 第 8 镜：雪洞里烤年糕
// 静帧：u = 4.6
(() => {
// 米。炭炉的圆心在原点，铁丝网面高 GY。人跪在炉子那一边，洞口在右后方。主光只有炭火（从下往上），洞口的暮光只勾一条冷边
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
// 挡住炭火的人：几个球，给雪壁上投大影子
const BLOCK = [[-.24, .72, .92, .13], [-.27, .46, 1.02, .19], [-.27, .2, 1.1, .2], [.46, .78, 1.42, .12], [.5, .5, 1.5, .18], [.5, .2, 1.5, .22]];
function blocked(P, F) { let v = 1; const d = sub(F, P), L = len(d); for (const [x, y, z, r] of BLOCK) { const q = [x - P[0], y - P[1], z - P[2]], t = dot(q, d) / L; if (t < .02 || t > L) continue; const e = Math.sqrt(Math.max(0, dot(q, q) - t * t)); v = Math.min(v, sm(r * .62, r * 1.25 + t * .07, e)); } return v; }
const bakeCave = () => once('cave', () => {
  const dk = M3(PAL.eve2, PAL.night, .5), cold = [M3(dk, PAL.night, .35), M3(dk, PAL.eve2, .5), M3(PAL.eve2, PAL.eve, .3), M3(PAL.eve2, PAL.eve, .85), M3(PAL.eve, PAL.sh3, .6)], warm = [M3(PAL.eve2, PAL.wist, .4), M3(M3(PAL.skinSh, PAL.ember, .35), PAL.eve2, .5), M3(M3(PAL.ember, PAL.skinSh, .45), PAL.eve2, .12), M3(PAL.lampO, PAL.ember, .35), M3(PAL.lampO, PAL.emberHi, .5), C3(PAL.emberHi)];
  view3(VIEW); const E = VIEW.eye, F = [0, GY + .04, .1], mouth = add(M0, add(mul(MZ, 2.35), [0, .6, 0])), q = 8, n = W / q + 2, m = H / q + 2, V = new Float32Array(n * m * 3);
  // 光先按大格子算，再摊到像素上收成几档
  for (let j = 0, i = 0; j < m; j++) for (let k = 0; k < n; k++, i += 3) {
    const D = ray3((k - .5) * q, (j - .5) * q); let t = .3, hit = 0; for (let v = 0; v < 60 && t < 6; v++) { const d = cave(E[0] + D[0] * t, E[1] + D[1] * t, E[2] + D[2] * t); if (d < .004) { hit = 1; break; } t += d * .9; }
    const P = [E[0] + D[0] * t, E[1] + D[1] * t, E[2] + D[2] * t], zz = mz(P[0], P[2]); if (!hit || zz > OUT - .03) continue;
    const N = grad(bumps, P, .03), l = sub(F, P), d2 = dot(l, l), L = mul(l, 1 / Math.sqrt(d2)), up = -L[1], thick = sm(1.72, 1.84, zz) * sm(.02, .1, P[1]);
    const fire = clamp(dot(N, L) * .85 + .15) / (d2 + .3) * sm(-.55, .12, up) * (.25 + .75 * blocked(P, F)) * 6.4 * (1 - .985 * sm(.5, 1.28, P[1])) * (1 - .8 * thick);
    const M = sub(mouth, P), md = len(M), day = clamp(dot(N, mul(M, 1 / md)) * .85 + .15) / (md * md * .6 + .3); let ao = 1; for (const [x, y, z, r] of BLOCK) ao *= 1 - .5 * sm(r * 2.1, r * .9, hyp(x - P[0], y - P[1], z - P[2]));
    V[i] = 1; V[i + 1] = Math.pow(fire, .72) * 3.5 - .3; V[i + 2] = day * 1.9 * ao + clamp(.35 - N[2] * .3 - N[1] * .35) * 1.15 + .1; if (thick) V[i + 2] = V[i + 2] * (1 - .75 * thick) + thick * (1.7 + 2.1 * sm(-.35, .35, n3(P[0] * 2, P[1] * 32 + .7 * n3(P[0] * 5, P[1] * 5, P[2] * 5), 2)));  // 断面：一层层压实的雪
  }
  // 洞口那边空着的格子，用旁边有数的往外抹三圈，边上才不会缺角
  for (let v = 0; v < 3; v++) { const add1 = []; for (let j = 1; j < m - 1; j++) for (let k = 1; k < n - 1; k++) { const i = (j * n + k) * 3; if (V[i]) continue; let w = 0, a = 0, b = 0; for (const o of [-3, 3, -n * 3, n * 3]) if (V[i + o]) { w++; a += V[i + o + 1]; b += V[i + o + 2]; } if (w) add1.push([i, a / w, b / w]); } for (const [i, a, b] of add1) { V[i] = 1; V[i + 1] = a; V[i + 2] = b; } }
  const s = 2.5, [c, x, im] = sheet(W / s, H / s), d = im.data; for (let j = 0, e = 0; j < H / s; j++) for (let i = 0; i < W / s; i++, e += 4) {
    const X = (i + .5) * s / q + .5, Y = (j + .5) * s / q + .5, a = X | 0, b = Y | 0, u = X - a, v = Y - b, o = (b * n + a) * 3, p = o + n * 3, w0 = (1 - u) * (1 - v), w1 = u * (1 - v), w2 = (1 - u) * v, w3 = u * v, S = k => V[o + k] * w0 + V[o + 3 + k] * w1 + V[p + k] * w2 + V[p + 3 + k] * w3, h = S(0); if (h < .02) continue; const D = ray3((i + .5) * s, (j + .5) * s), t = (OUT - mz(E[0], E[2])) / (D[0] * MZ[0] + D[2] * MZ[2]), hx = mx(E[0] + D[0] * t, E[2] + D[2] * t), hy = E[1] + D[1] * t, out = .55 + .012 * n3(hx * 9, hy * 9, 1) - (hy > .45 ? hyp(hx, hy - .45) : Math.abs(hx)), hole = Math.min(out, hy - floorY(E[0] + D[0] * t, E[2] + D[2] * t) - .05) * V3.F / t / s;   // 洞口的边按形状逐像素算，不受大格子影响
   
    const gr = GRN[(j & 255) << 8 | i & 255], f = S(1) / h, r = M3(step(cold, S(2) / h, gr), step(warm, f, gr), clamp((f - .15) / 1.2 + gr * .6)); d[e] = r[0]; d[e + 1] = r[1]; d[e + 2] = r[2]; d[e + 3] = 255 * clamp(.5 - hole);
  }
  x.putImageData(im, 0, 0); return c;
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
  g.drawImage(bakeOut(), 420, 640); g.save(); g.beginPath(); g.rect(420, 640, 560, 760); g.clip(); snowfall(u, {seed: 4, density: 4.5, wind: .12, loop: DUR[7], color: PAL.sh1, size: 1.15, near: .5}); g.restore();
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

// ---- 年糕：下面是烤硬的方壳，中间那一泡把壳顶开，薄得透光，四边的壳翘起来 ----
// 一块：c 底面中心，a 转角，sz 半长半宽半高，p 鼓了多少（0 到 1）
const OTHERS = [{c: [-.085, GY + .002, .035], a: .5, sz: [.031, .025, .0105], p: 0, s: 3}, {c: [.12, GY + .002, .06], a: -.35, sz: [.031, .025, .0105], p: 0, s: 5}, {c: [-.075, GY + .002, -.085], a: -.2, sz: [.032, .026, .011], p: 0, s: 8}], MAIN = {c: MO, a: .42, sz: [.046, .038, .0145], s: 2};
function local(m, x, y, z) { const c = Math.cos(m.a), s = Math.sin(m.a), X = x - m.c[0], Z = z - m.c[2]; return [X * c + Z * s, y - m.c[1], Z * c - X * s]; }
function crust(m, X, Y, Z) { const [a, b, h] = m.sz, bul = .0025 * (1 - ((Y - h) / h) ** 2), dx = Math.abs(X) - a + .006 - bul, dy = Math.abs(Y - h) - h + .006, dz = Math.abs(Z) - b + .006 - bul; return hyp(Math.max(dx, 0), Math.max(dy, 0), Math.max(dz, 0)) + Math.min(Math.max(dx, dy, dz), 0) - .006 + .0008 * n3(X * 60 + m.s, Y * 60, Z * 60); }
const blob = (x, y, z, a, b, c) => { const l = hyp(x / a, y / b, z / c); return l * (l - 1) / Math.max(1e-4, hyp(x / a / a, y / b / b, z / c / c)); };
function bubble(m, X, Y, Z) {
  const p = m.p, [a, b, h] = m.sz, y = Y - 2 * h + .004, k = .15 * Math.max(0, y);
  return smin(blob(X + .006 + k, y - .011 * p, Z, a * (.28 + .52 * p), .006 + .034 * p, b * (.3 + .58 * p)), blob(X - .021 * p - .004, y - .008 * p, Z + .006 * p, a * (.2 + .3 * p), .005 + .021 * p, b * (.25 + .4 * p)), .009) + .003 * p * n3(X * 40 + 2, Y * 40, Z * 40);
}
// 翘起来的四片壳：根在方块的边上，尖朝里往上翻
function flaps(m, X, Y, Z) { let d = 9; const p = m.p, [a, b, h] = m.sz; for (let i = 0; i < 4; i++) { const s = i & 1 ? 1 : -1, zz = i > 1, u = (zz ? Z : X) * s, v = zz ? X : Z, R = (zz ? b : a) - .004, an = (1.25 + .55 * hs(i, 3, m.s)) * p + .12, c = Math.cos(an), q = Math.sin(an), e = R - u, y = Y - 2 * h + .002, A = e * c + y * q, B = y * c - e * q, ln = (zz ? b : a) * (.42 + .3 * hs(i, 5, 1)) + .009 * n3(v * 90, i, 1), w = (zz ? a : b) * .78 - A * .5; const dx = Math.max(-A, A - ln), dz = Math.abs(v) - w; d = Math.min(d, hyp(Math.max(dx, 0), Math.max(Math.abs(B + .02 * A * A * 20) - .0007, 0), Math.max(dz, 0)) + Math.min(0, Math.max(dx, dz)) - .0016); } return d; }
function mochi(m, x, y, z) { const far = hyp(x - m.c[0], y - m.c[1] - .035, z - m.c[2]) - .078; if (far > .012) return far; const [X, Y, Z] = local(m, x, y, z), k = crust(m, X, Y, Z); if (m.p < .05) return k; const d = Math.min(smin(k, bubble(m, X, Y, Z), .003), m.p > .3 ? flaps(m, X, Y, Z) : 9); return d; }
const mochiCols = () => once('mc', () => ({rice: [M3(PAL.skinSh, PAL.eve2, .35), M3(PAL.skinSh, PAL.lampO, .35), M3(PAL.skin, PAL.lampO, .3), M3(M3(PAL.paper, PAL.skin, .5), PAL.emberHi, .3), M3(PAL.paper, PAL.skin, .14), M3(PAL.paper, '#FFFFFF', .6)], toast: [M3(PAL.skin, PAL.emberHi, .45), M3(PAL.amber, PAL.skin, .25), M3(PAL.amber, PAL.skinSh, .7), M3(M3(PAL.skinSh, PAL.ember, .25), PAL.bark, .45), M3(PAL.bark, PAL.clothSh, .75)]}));
function paintMochi(m, P, gr) {
  const [X, Y, Z] = local(m, ...P), [a, b, h] = m.sz, C = mochiCols(), n = grad((x, y, z) => mochi(m, x, y, z), P, .0011), big = m.p > .05, db = big ? bubble(m, X, Y, Z) : 9, dc = crust(m, X, Y, Z), df = m.p > .3 ? flaps(m, X, Y, Z) : 9, vw = norm(sub(VIEW.eye, P)), fz = 1 - clamp(dot(n, vw));
  const top = clamp(n[1]), low = clamp(-n[1] * .6 + .4) * sm(.05, 0, Y), key = clamp(dot(n, norm([-.45, .55, -.7])) * .6 + .42);
  if (db < dc - .0004 && db < df) {          // 鼓出来的那一泡：最亮，边上透着底下的火
    const sp = Math.pow(clamp(dot(n, norm([-.45, .62, -.65]))), 40); let c = step(C.rice, 2.2 + key * 2.7 + sp * 1.5, gr, .8); return M3(c, M3(PAL.emberHi, PAL.lampO, .35), clamp(.8 * Math.pow(fz, 1.5) * sm(.085, .035, Y) + .7 * sm(.02, 0, Y - 2 * h) + .5 * sm(.004, 0, df)));
  }
  let c = step(C.rice, 1.2 + key * 3.3, gr, .7); c = M3(c, C3(PAL.lampO), .55 * low);
  const N = f3(P[0] * 46 + m.s, P[1] * 46, P[2] * 46), ed = Math.max(Math.abs(X) / a, Math.abs(Z) / b), rimT = sm(h * 1.45, h * 2, Y); let br = rimT * (1.5 + N * 2.6) + sm(.85, 1, Math.abs(X) / a) * sm(.85, 1, Math.abs(Z) / b) * 1.4 + sm(.006, 0, Y) * 2 + sm(.2, .6, N) * .8 * sm(.8, 1, ed);
  if (df < dc) { const s = Math.max(0, Y - 2 * h); br = Math.min(3.5, 1.1 + N * 1.8 + 2.6 * sm(.008, .022, s)); }
  br = clamp(br, 0, 4); return br > .05 ? M3(c, M3(step(C.toast, br, gr, .7), c, .22 * key), clamp(br * .9)) : c;
}
const PUFF = 3, puffAt = u => clamp(sm(1.2, 4.0, u) * (.95 + .05 * Math.sin(u * 2.3))), mainBox = () => { view3(VIEW); const a = P3(MO), k = a[3]; return [Math.round(a[0] - .068 * k), Math.round(a[1] - .1 * k), Math.round(.136 * k), Math.round(.13 * k)]; };
const bakeMain = k => once('main' + k, () => { const m = {...MAIN, p: .1 + .9 * k / PUFF}; return trace(mainBox(), .6, (x, y, z) => mochi(m, x, y, z), (P, gr) => paintMochi(m, P, gr), .7, 1.1, .85, .0006); });
const OB = [180, 1330, 780, 330], bakeOthers = () => once('others', () => trace(OB, .6, (x, y, z) => { let d = 9; for (const m of OTHERS) d = Math.min(d, mochi(m, x, y, z)); return d; }, (P, gr) => paintMochi(OTHERS.reduce((a, b) => mochi(a, ...P) < mochi(b, ...P) ? a : b), P, gr), .6, 1.3, .75, .0005));
// 一共就这几档，档和档之间靠从底下往上撑一撑接过去
function puffy(k) { const B = mainBox(), i = Math.round(k * PUFF), f = k * PUFF - i, y = P3(MO)[1]; g.save(); g.translate(0, y); g.scale(1, 1 + f * .14); g.drawImage(bakeMain(i), B[0], B[1] - y, B[2], B[3]); g.restore(); }

// ---- 热气：一缕，越高越宽越淡，往洞口的暗处飘 ----
function steam(u, x0, y0, h, w, dx, a, s = 0) {
  g.save(); g.globalCompositeOperation = 'screen'; const n = 40; for (let i = 0; i < n; i++) { const q = i / n, y = y0 - q * h, x = x0 + dx * sm(0, .6, q) + Math.sin(q * 6.5 - u * 1.5 + s) * w * q, r = w * (.28 + 1.1 * q); glowAt(C3(mixc(C3(PAL.emberHi), C3(PAL.half), .35 + q * .6)), a * sm(0, .06, q) * Math.pow(1 - q, 1.2) * (.7 + .3 * Math.sin(q * 12 - u * 2.2 + s)), x, y, r, r * 1.5, 1.7); } g.restore();
}

// ---- 两个人 ---- 照静帧的位置一笔一笔画好存起来（画面像素）。只有炭火一盏灯，在右下（主角）、左下（朋友）：朝火的一片亮，往上往外两档就落进暮蓝；朝洞口那条边一道冷蓝
const mc = (a, b, k) => rgbs(M3(a, b, k)), rgba = (c, a) => { c = Array.isArray(c) ? c : C3(c); return `rgba(${c.map(Math.round)},${a})`; };
const skinOf = q => [M3(PAL.skin, PAL.emberHi, .5), M3(M3(PAL.skin, PAL.lampO, .26), PAL.wist, .1 * q), M3(M3(PAL.skinSh, PAL.lampO, .1), PAL.wist, .34 + .12 * q), M3(M3(PAL.skinSh, PAL.wist, .5), PAL.eve2, .5 + .1 * q), M3(PAL.eve2, PAL.night, .5)].map(rgbs);
const YL = [M3(M3(PAL.hero, PAL.heroHi, .3), PAL.lampO, .08), M3(PAL.hero, PAL.heroSh, .5), M3(M3(PAL.heroSh, PAL.wist, .5), PAL.eve2, .36), M3(M3(PAL.heroSh, PAL.wist, .7), PAL.eve2, .52)].map(rgbs), PT = [M3(PAL.cloth2, PAL.lampO, .34), M3(PAL.cloth, PAL.wist, .2), M3(PAL.clothSh, PAL.eve2, .5), M3(PAL.eve2, PAL.night, .55)].map(rgbs);
const BL = [M3(M3(PAL.sh3, PAL.cloth2, .5), PAL.lampO, .42), M3(M3(PAL.sh3, PAL.cloth2, .5), PAL.wist, .3), M3(PAL.eve, PAL.eve2, .5), M3(PAL.eve2, PAL.night, .32)].map(rgbs), COLD = mc(PAL.sh3, PAL.sh2, .45);
const loop = (p, shut = true) => { const q = new Path2D(), n = p.length, P = i => shut ? p[(i + n) % n] : p[clamp(i, 0, n - 1)]; q.moveTo(p[0][0], p[0][1]); for (let i = 0; i < (shut ? n : n - 1); i++) { const a = P(i - 1), b = P(i), c = P(i + 1), d = P(i + 2); q.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]); } if (shut) q.closePath(); return q; };
const speck = c => once('sp' + c, () => { const [k, x] = sheet(128, 128); x.fillStyle = c; for (let i = 0; i < 5200; i++) x.fillRect(rnd(i, 1) * 128 | 0, rnd(i, 2) * 128 | 0, 1.7, 1.7); return x.createPattern(k, 'repeat'); });
const tone = (p, c, w = 16) => { const q = loop(p); g.fillStyle = c; g.fill(q); g.strokeStyle = speck(c); g.lineWidth = w; g.lineJoin = 'round'; g.stroke(q); };          // 一大块明暗，边上是颗粒
const form = (p, c, fn) => { const q = loop(p); g.save(); g.fillStyle = c; g.fill(q); g.clip(q); fn && fn(); g.restore(); };
const edge = (p, w = 7, a = .9) => { g.save(); g.globalAlpha *= a; g.strokeStyle = COLD; g.lineWidth = w; g.lineCap = 'round'; g.stroke(loop(p, false)); g.restore(); };       // 朝洞口那条冷边，画在 form 里面，只露出靠里的一半
function ink(p, c, w, a = 1) {                                                                  // 一笔，两头细
  const n = 14, L = [], R = [], P = u => { const f = u * (p.length - 1), i = Math.min(p.length - 2, f | 0), t = f - i, A = p[Math.max(0, i - 1)], B = p[i], C = p[i + 1], D = p[Math.min(p.length - 1, i + 2)]; return [0, 1].map(k => .5 * (2 * B[k] + (C[k] - A[k]) * t + (2 * A[k] - 5 * B[k] + 4 * C[k] - D[k]) * t * t + (3 * B[k] - A[k] - 3 * C[k] + D[k]) * t * t * t)); };
  for (let i = 0; i <= n; i++) { const u = i / n, q = P(u), r = P(Math.min(1, u + .02)), s = P(Math.max(0, u - .02)), l = hyp(r[0] - s[0], r[1] - s[1]) || 1, h = w / 2 * (.2 + .8 * Math.sin(Math.PI * Math.min(1, u * .92 + .05))); L.push([q[0] - (r[1] - s[1]) / l * h, q[1] + (r[0] - s[0]) / l * h]); R.unshift([q[0] + (r[1] - s[1]) / l * h, q[1] - (r[0] - s[0]) / l * h]); }
  g.save(); g.globalAlpha *= a; fP([...L, ...R], c); g.restore();
}
const paintTo = (key, [x, y, w, h], fn) => once(key, () => { const [c, k] = sheet(w, h), old = g; g = k; g.translate(-x, -y); fn(); g = old; return {c, x, y}; }), put = s => g.drawImage(s.c, s.x, s.y);
// 一根手指：几个关节点，每点多粗。lit 是朝火那一侧（1 或 -1）
function finger(S, p, w, lit = 1) {
  const O = [[], []], n = p.length; p.forEach((q, i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(n - 1, i + 1)], l = hyp(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l; O[0].push([q[0] + nx * w[i] / 2, q[1] + ny * w[i] / 2]); O[1].push([q[0] - nx * w[i] / 2, q[1] - ny * w[i] / 2]); });
  const e = p[n - 1], f = p[n - 2], l = hyp(e[0] - f[0], e[1] - f[1]), tip = [e[0] + (e[0] - f[0]) / l * w[n - 1] * .45, e[1] + (e[1] - f[1]) / l * w[n - 1] * .45], out = [...O[0], tip, ...O[1].slice().reverse()], sd = O[lit > 0 ? 0 : 1];
  g.strokeStyle = S[3]; g.lineWidth = 2.4; g.stroke(loop(out)); form(out, S[1], () => { tone([...sd, tip, ...p.map((q, i) => [lerp(q[0], sd[i][0], .15), lerp(q[1], sd[i][1], .15)]).reverse()], S[0], 5); const os = O[lit > 0 ? 1 : 0]; g.save(); g.globalAlpha *= .55; tone([O[0][0], O[1][0], [lerp(O[1][0][0], O[1][1][0], .7), lerp(O[1][0][1], O[1][1][1], .7)], [lerp(O[0][0][0], O[0][1][0], .7), lerp(O[0][0][1], O[0][1][1], .7)]], S[2], 5); g.restore(); tone([...os.slice(0, n - 1), ...p.slice(0, n - 1).map((q, i) => [lerp(q[0], os[i][0], .5), lerp(q[1], os[i][1], .5)]).reverse()], S[2], 4); });
}
// 头，四分之三侧，脸朝画面右下。原点在两耳中间；朋友左右翻过来用。sm7：0 屏着气看，1 忍不住笑
function head7(o, k) {
  const S = skinOf(o.dim), hr = [mc(M3(PAL.bark, PAL.skinSh, .35), PAL.lampO, .2), mc(PAL.clothSh, PAL.skinSh, .2), mc(PAL.clothSh, PAL.eve2, .5)], HT = o.hat;
  if (o.tail) form([[-40, -70], [-86, -44], [-98, -4], [-84, 40], [-62, 66], [-34, 50], [-20, 0]], hr[2]);
  if (o.tail) form([[-70, -20], [-104, -6], [-132, 40], [-134, 96], [-116, 140], [-104, 116], [-92, 70], [-70, 40]], hr[2], () => { tone([[-90, 60], [-104, 120], [-116, 150], [-70, 130], [-60, 50]], hr[1], 9); });
  else form([[-66, -60], [-92, -10], [-98, 46], [-84, 88], [-52, 100], [-26, 90], [-20, 0]], hr[2], () => tone([[-88, 66], [-54, 74], [-20, 60], [-20, 110], [-80, 116]], hr[1], 10));
  const FACE = [[-56, -60], [0, -92], [66, -76], [86, -30], [83, 0], [89, 26], [87, 54], [77, 82], [58, 103], [36, 110], [10, 102], [-18, 82], [-42, 52], [-56, 14]];
  form(FACE, S[2], () => {
    tone([[-70, -100], [100, -100], [100, -34], [60, -22], [10, -20], [-30, -4], [-70, 20]], S[3], 12);                                  // 帽檐底下和额头：火照不到
    tone([[-30, 66], [-8, 40], [20, 30], [40, 34], [58, 26], [74, 26], [100, 14], [100, 130], [-20, 130]], S[1], 12);                      // 脸的下半：朝火
    tone([[-6, 82], [14, 74], [34, 98], [56, 98], [78, 74], [98, 50], [90, 120], [10, 130]], S[0], 10);                                  // 下巴和腮的下缘最亮
    tone([[6, 58], [22, 48], [36, 56], [32, 70], [14, 72]], S[0], 9); fE(16, 52, 20, 11, rgba(M3(PAL.rose, PAL.ember, .3), .24 + .14 * k), -.2); fE(80, 48, 9, 9, rgba(M3(PAL.rose, PAL.ember, .3), .28));
    tone([[10, -4], [26, -10], [44, -4], [40, 2], [14, 4]], S[1], 5); tone([[68, -6], [80, -8], [86, -2], [72, 0]], S[1], 4);                    // 眉骨底下接到一点火光
  });
  g.save(); if (o.down) g.transform(1, .02, 0, .9, 4, 9);                                       // 低头：五官整个往下巴挤
  // 鼻子：鼻底亮，鼻梁上面反而暗
  ink([[62, 2], [68, 18], [79, 34]], S[2], 5, .8); form([[56, 42], [64, 32], [76, 32], [84, 40], [79, 50], [66, 53], [57, 50]], S[1], () => tone([[52, 47], [66, 47], [86, 42], [84, 60], [56, 60]], S[0], 4)); ink([[56, 44], [56, 51], [62, 53]], S[3], 2.6, .8); ink([[68, 52], [75, 52], [80, 49]], S[3], 2.8, .8);
  // 眼：笑起来下眼皮往上推，弯成月牙
  const eye = (a, b, y, ix, r) => { const M = (a + b) / 2, up = y - 9 - k, lo = y + lerp(8, 3, k);
    if (o.down) {                                                                                 // 眼皮垂下来，眼珠贴着下眼皮，看炉子上
      form([[a, y + 3], [a + 8, y - 8], [M, y - 11], [b - 6, y - 8], [b, y + 2], [M, y + 9]], S[1]); g.save(); g.clip(loop([[a + 2, y + 3], [M, y + 5], [b - 1, y + 1], [b - 4, y + 12], [M, y + 15 - k], [a + 7, y + 11]])); fE(ix + 2, y + 8, r, r, PAL.night); fC(ix + 5, y + 10, 1.9, PAL.emberHi); g.restore();
      ink([[a - 3, y + 1], [a + 9, y + 5], [M + 4, y + 5], [b + 2, y - 1]], PAL.night, 5.4); ink([[a + 2, y - 5], [M, y - 12], [b - 2, y - 7]], S[3], 2.6, .7); ink([[a + 5, y + 17], [M, y + 18 - 2 * k], [b - 3, y + 14]], S[3], 2.6, .3 + .4 * k); return; }
    if (o.shut) { ink([[a - 1, y + 7], [a + 6, y - 2], [M, y - 6], [b - 6, y - 2], [b + 1, y + 6]], PAL.night, 6); ink([[a + 4, y + 13], [M, y + 11], [b - 4, y + 12]], S[3], 2.6, .6); return; }
    g.save(); g.clip(loop([[a + 1, y + 6], [a + 8, up + 5], [M, up], [b - 7, up + 4], [b - 1, y + 5], [M + 7, lo + 3], [M - 7, lo + 3]])); fE(ix + 1, y + 4, r, r * 1.1, PAL.night); fC(ix - 2, y + .5, 2, PAL.emberHi); g.restore();
    ink([[a, y + 5], [a + 7, up + 4], [M, up], [b - 6, up + 4], [b, y + 5]], PAL.night, 5.2); ink([[a + 6, lo + 6], [M, lo + 4.5], [b - 5, lo + 6]], S[3], 2.6, .3 + .4 * k); };
  eye(10, 42, 16, 30, 8.5); eye(66, 85, 13, 78, 6.6);
  ink([[0, -14 - 5 * k], [12, -24 - 5 * k], [28, -26 - 5 * k], [46, -19 - 4 * k]], hr[2], 6); ink([[65, -21 - 4 * k], [76, -26 - 4 * k], [87, -18 - 4 * k]], hr[2], 5);
  // 嘴
  if (k < .3) ink([[38, 78], [54, 82], [68, 77]], S[4], 4.4); else { const m = [[34, 73 - k], [46, 76], [59, 76], [71, 71 - k], [68, 81 + 2 * k], [55, 87 + 4 * k], [41, 83 + 2 * k]]; form(m, mc(PAL.skinSh, PAL.night, .72), () => { form([[30, 68], [46, 74], [60, 74], [76, 66], [69, 77], [55, 80], [40, 78]], mc(PAL.paper, PAL.emberHi, .3)); fE(56, 92, 12, 5, mc(PAL.rose, PAL.verm, .4)); }); ink([[30, 69], [33, 74 - k], [30, 79]], S[3], 2.8, .9); ink([[74, 67], [73, 72 - k], [76, 75]], S[3], 2.4, .8); }
  ink([[46, 97 + 3 * k], [55, 99 + 3 * k], [63, 96 + 3 * k]], S[1], 3, .7);
  g.restore();
  // 鬓发、刘海
  form(o.tail ? [[-60, -50], [-20, -60], [-26, -20], [-36, 14], [-46, 30], [-58, 10]] : [[-66, -56], [-14, -62], [-18, -28], [-28, 6], [-32, 40], [-22, 70], [-14, 88], [-40, 100], [-72, 94], [-92, 62], [-92, 6]], hr[1], () => { tone([[-100, -70], [-10, -70], [-26, -10], [-60, 20], [-96, 40]], hr[2], 10); if (!o.tail) { tone([[-62, 90], [-40, 78], [-16, 72], [-8, 92], [-40, 108]], hr[0], 8); for (const x of [-80, -68, -56, -46, -38]) ink([[x + 10, -40], [x - 2, 24], [x + 8 + (x + 60) * .2, 70], [x + 26, 96]], hr[2], 3.2, .8); } });
  ink([[-22, -50], [-10, -34], [14, -30]], hr[2], 12); ink([[4, -54], [24, -36], [44, -34]], hr[2], 11); if (!o.tail) ink([[82, -46], [90, -14], [88, 14]], hr[2], 9);
  // 帽子：帽身往上融进洞壁，只有卷边下缘接到火光；罗纹顺着帽子的弧
  if (o.pom) { form([[-46, -196], [-28, -220], [2, -224], [26, -206], [28, -178], [8, -158], [-22, -158], [-44, -172]], HT[2], () => { tone([[-40, -166], [-8, -178], [26, -186], [30, -150], [-30, -146]], HT[1], 12); edge([[-6, -224], [22, -210], [30, -184], [18, -162]], 9, .8); }); }
  form([[-88, -50], [-86, -104], [-58, -146], [-10, -168], [40, -160], [80, -124], [94, -76], [92, -48]], HT[3], () => { tone([[-90, -70], [-30, -96], [40, -102], [100, -92], [100, -30], [-90, -30]], HT[2], 16); for (const x of [-60, -30, 2, 34, 64]) ink([[x * 1.12, -56], [x * 1.05 + 1, -100], [x * .6 + 2, -150]], HT[3], 4, .55); edge([[20, -166], [62, -146], [88, -104], [95, -70]], 9); });
  form([[-94, -34], [-90, -72], [-40, -90], [20, -94], [70, -88], [98, -74], [98, -40], [66, -50], [16, -54], [-40, -46], [-82, -22]], HT[2], () => { tone([[-96, -40], [-40, -62], [20, -70], [100, -58], [104, -20], [-96, -10]], HT[1], 10); tone([[0, -58], [40, -62], [100, -52], [100, -30], [0, -40]], HT[0], 8); for (let x = -84; x < 98; x += 13) ink([[x * .97, -36 - 24 * (1 - (x / 100) ** 2)], [x, -58 - 24 * (1 - (x / 100) ** 2)], [x * 1.01, -78 - 14 * (1 - (x / 100) ** 2)]], HT[3], 3, .5); edge([[96, -78], [101, -58], [99, -38]], 7); });
}
const HATS = {hero: [M3(M3(PAL.paper, PAL.lampO, .36), PAL.wist, .12), M3(M3(PAL.sh1, PAL.wist, .4), PAL.lampO, .12), M3(PAL.sh3, PAL.eve, .7), M3(PAL.eve, PAL.eve2, .68)].map(rgbs), friend: [M3(PAL.cloth2, PAL.lampO, .3), M3(PAL.cloth, PAL.wist, .3), M3(PAL.eve2, PAL.cloth, .4), M3(PAL.eve2, PAL.night, .4)].map(rgbs)};

// 主角：跪坐，上身往炉子凑。身子和撑在膝上的左手是一张，头几档表情，右臂分两段、手一张
const heroBody = () => paintTo('hb', [-90, 980, 760, 940], () => {
  g.transform(1, 0, -.12, 1, 168, 0);                                                          // 上身往炉子那边倾
  form([[-40, 1330], [60, 1310], [300, 1330], [520, 1320], [572, 1370], [560, 1460], [420, 1520], [60, 1560], [40, 1800], [-40, 1820]], PT[2], () => { tone([[250, 1372], [380, 1340], [540, 1350], [560, 1480], [300, 1500]], PT[1], 16); tone([[380, 1384], [470, 1356], [548, 1384], [540, 1460], [400, 1460]], PT[0], 14); tone([[-40, 1560], [70, 1520], [60, 1840], [-40, 1840]], PT[3], 14); });
  const T = [[-30, 1210], [10, 1120], [80, 1056], [170, 1020], [300, 1012], [400, 1034], [474, 1086], [520, 1170], [540, 1290], [540, 1460], [430, 1500], [280, 1500], [40, 1520], [-30, 1520]];
  form(T, YL[2], () => {
    tone([[-60, 980], [500, 980], [500, 1080], [380, 1070], [250, 1100], [130, 1130], [176, 1230], [180, 1330], [-60, 1400]], YL[3], 20);
    tone([[196, 1520], [196, 1290], [262, 1180], [350, 1128], [432, 1150], [470, 1240], [490, 1520]], YL[1], 20); tone([[270, 1520], [286, 1320], [336, 1236], [392, 1200], [436, 1260], [450, 1520]], YL[0], 18);
    ink([[326, 1122], [350, 1220], [352, 1450]], YL[3], 6, .8);                                                                  // 拉链
    for (const y of [1196, 1276, 1350]) { ink([[150, y + 24], [240, y + 22], [342, y]], YL[3], 5, .4); ink([[358, y], [420, y + 6], [480, y - 6]], YL[2], 5, .6); }
    edge([[392, 1026], [474, 1080], [526, 1168]], 9); });
  { const S = skinOf(0); form([[200, 1000], [310, 1020], [340, 1110], [250, 1116], [196, 1080]], S[3], () => tone([[250, 1070], [330, 1040], [340, 1120], [250, 1120]], S[2], 8)); }
  // 领子
  form([[176, 1040], [240, 1064], [330, 1070], [388, 1036], [408, 1066], [388, 1118], [326, 1140], [240, 1130], [178, 1090]], YL[2], () => { tone([[250, 1096], [330, 1096], [400, 1060], [420, 1130], [300, 1160]], YL[1], 12); tone([[300, 1112], [350, 1106], [398, 1084], [396, 1130], [320, 1150]], YL[0], 9); });
  // 左臂：肩到肘往外垂，前臂收回来，手撑在膝盖上（膝盖和手被年糕、炉沿挡住）
  form([[420, 1060], [474, 1066], [530, 1112], [572, 1190], [596, 1270], [602, 1360], [590, 1470], [510, 1470], [496, 1370], [476, 1290], [446, 1220], [424, 1140]], YL[2], () => { tone([[440, 1050], [560, 1080], [610, 1220], [560, 1230], [510, 1150]], YL[3], 16); tone([[424, 1190], [462, 1200], [506, 1280], [536, 1370], [540, 1480], [470, 1480], [440, 1320]], YL[1], 14); tone([[470, 1270], [492, 1300], [514, 1380], [510, 1480], [470, 1480]], YL[0], 10); for (const p of [[[436, 1150], [490, 1146], [550, 1130]], [[452, 1226], [510, 1226], [590, 1208]], [[480, 1306], [540, 1312], [606, 1300]]]) ink(p, YL[3], 5, .7); edge([[474, 1064], [532, 1110], [574, 1188], [598, 1270], [604, 1360], [592, 1470]], 9); });
}), heroHead = k => paintTo('hh' + k, [90, 660, 480, 500], () => { g.translate(330, 984); g.rotate(.5); g.scale(1.08, 1.08); head7({hat: HATS.hero, pom: 1, dim: 0, down: 1}, k / 4); });
// 右臂：从画面左边的肩膀下来，肘弯在身侧，前臂横过身前伸到炉上
const SH = [58, 1130], EL = [92, 1322], WR = [326, 1284];
const upperArm = () => paintTo('ua', [-80, 1030, 340, 420], () => form([[-28, 1110], [10, 1062], [56, 1048], [104, 1066], [142, 1124], [156, 1210], [166, 1290], [156, 1362], [104, 1392], [40, 1382], [-12, 1350], [-36, 1230]], YL[2], () => { tone([[-30, 1030], [110, 1040], [84, 1086], [30, 1140], [6, 1250], [-30, 1330]], YL[3], 18); tone([[126, 1236], [146, 1206], [172, 1230], [180, 1300], [150, 1400], [80, 1400], [92, 1310]], YL[1], 16); for (const p of [[[-10, 1150], [70, 1166], [150, 1150]], [[-10, 1234], [80, 1250], [164, 1230]]]) ink(p, YL[3], 6, .8); ink([[104, 1066], [146, 1124], [160, 1210], [168, 1300]], YL[3], 9, .9); }));
const foreArm = () => paintTo('fa', [20, 1210, 340, 200], () => { form([[60, 1262], [130, 1246], [196, 1238], [262, 1238], [316, 1246], [330, 1270], [330, 1304], [318, 1326], [262, 1346], [196, 1366], [124, 1386], [64, 1384], [36, 1340]], YL[1], () => { tone([[20, 1240], [130, 1230], [330, 1226], [330, 1262], [230, 1272], [130, 1296], [60, 1330], [20, 1350]], YL[2], 16); tone([[110, 1366], [190, 1330], [270, 1306], [340, 1296], [340, 1360], [200, 1410], [100, 1410]], YL[0], 15); for (const x of [126, 192, 256]) ink([[x - 8, 1236], [x + 14, 1296], [x + 4, 1378]], YL[2], 6, .85); ink([[300, 1240], [312, 1284], [304, 1334]], YL[2], 5, .9); ink([[312, 1240], [322, 1284], [316, 1332]], YL[2], 4, .7); }); });
const stick = (a, b) => { const d = hyp(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / d, ny = (b[0] - a[0]) / d, L = (w0, w1, o, c) => fP([[a[0] + nx * (o - w0), a[1] + ny * (o - w0)], [a[0] + nx * (o + w0), a[1] + ny * (o + w0)], [b[0] + nx * (o + w1), b[1] + ny * (o + w1)], [b[0] + nx * (o - w1), b[1] + ny * (o - w1)]], c); L(7, 4.4, 0, mc(PAL.amber, PAL.bark, .5)); L(3.4, 2.2, 2.4, mc(PAL.amber, PAL.emberHi, .55)); };
const T1 = [508, 1498], T2 = [560, 1432], B1 = [297, 1191], B2 = [274, 1186];
const farStick = () => paintTo('s2', [200, 1100, 400, 440], () => stick(B2, T2)), handNear = () => paintTo('hn', [200, 1100, 400, 440], () => {
  const S = skinOf(0); finger(S, [[362, 1258], [404, 1282], [430, 1318]], [24, 21, 16], 1); stick(B2, [lerp(B2[0], T2[0], .72), lerp(B2[1], T2[1], .72)]); stick(B1, T1);
  finger(S, [[404, 1266], [446, 1290], [464, 1326]], [25, 22, 16], 1);
  form([[314, 1254], [346, 1240], [386, 1240], [418, 1256], [424, 1284], [410, 1312], [380, 1330], [346, 1326], [316, 1312]], S[2], () => { tone([[306, 1230], [390, 1224], [416, 1244], [370, 1254], [306, 1264]], S[3], 9); tone([[306, 1300], [360, 1290], [430, 1270], [430, 1350], [306, 1350]], S[1], 9); tone([[320, 1320], [366, 1312], [420, 1296], [430, 1350], [320, 1350]], S[0], 7); for (const [x, y] of [[410, 1270], [402, 1290], [388, 1306]]) ink([[342, 1274 + (y - 1270) * .5], [370, 1270 + (y - 1270) * .8], [x - 6, y]], S[3], 3.4, .55); });
  finger(S, [[400, 1286], [434, 1314], [446, 1350]], [24, 21, 16], 1); finger(S, [[384, 1302], [412, 1336], [420, 1368]], [23, 20, 15], 1); finger(S, [[362, 1310], [382, 1342], [386, 1370]], [20, 17, 13], 1);
  for (const [x, y, q] of [[462, 1324, 8], [445, 1350, 8], [419, 1368, 7.5], [386, 1370, 6.5]]) { g.save(); g.globalAlpha = .9; fE(x - 1, y + 1, q * .8, q * 1.1, S[0], -.2); g.restore(); }      // 指腹离火最近
  // 拇指从上面压下来，按在两根筷子上
  finger(S, [[346, 1254], [392, 1250], [424, 1266], [436, 1294]], [30, 27, 24, 18], 1); ink([[429, 1284], [437, 1280], [443, 1286]], S[2], 3, .8);
});
const seg = (s, A0, B0, A, B) => { g.save(); g.translate(A[0], A[1]); g.rotate(Math.atan2(B[1] - A[1], B[0] - A[0])); g.scale(hyp(B[0] - A[0], B[1] - A[1]) / hyp(B0[0] - A0[0], B0[1] - A0[1]), 1); g.rotate(-Math.atan2(B0[1] - A0[1], B0[0] - A0[0])); g.translate(-A0[0], -A0[1]); put(s); g.restore(); };
function heroArm(hx, hy) { const w = [WR[0] + hx, WR[1] + hy], e = [EL[0] + hx * .35, EL[1] + hy * .2]; seg(upperArm(), SH, EL, [SH[0] + 38, SH[1] + 4], e); seg(foreArm(), EL, WR, e, w); g.save(); g.translate(hx, hy); put(handNear()); g.restore(); }

// 朋友：侧着跪坐在后面，两手捧茶
const CUP = [812, 1052], friend = () => paintTo('fr', [600, 560, 480, 1000], () => {
  const S = skinOf(1);
  for (const [ry, a] of [[52, .3], [40, .35], [28, .5]]) fE(960, 1500, 190 + ry * .6, ry, rgba(M3(PAL.night, PAL.eve2, .25), a));                       // 坐在雪上的暗影
  // 垫在屁股底下的小腿和靴子，大腿压在上面
  form([[800, 1420], [880, 1400], [1000, 1396], [1100, 1400], [1100, 1500], [960, 1506], [850, 1498], [800, 1468]], PT[1], () => { tone([[790, 1390], [1100, 1380], [1100, 1446], [900, 1450], [800, 1430]], PT[3], 13); tone([[790, 1450], [830, 1462], [860, 1510], [790, 1510]], PT[0], 10); tone([[960, 1440], [1110, 1430], [1110, 1510], [990, 1510]], PT[2], 14); ink([[900, 1440], [916, 1470], [908, 1504]], PT[3], 5, .7); });
  form([[770, 1290], [830, 1216], [940, 1180], [1100, 1180], [1100, 1430], [960, 1430], [820, 1446], [764, 1390]], PT[2], () => { tone([[750, 1270], [850, 1262], [960, 1290], [1010, 1340], [900, 1372], [820, 1440], [750, 1420]], PT[1], 18); tone([[750, 1310], [790, 1296], [830, 1318], [836, 1366], [810, 1440], [750, 1420]], PT[0], 14); tone([[1010, 1200], [1100, 1190], [1100, 1440], [1040, 1420]], PT[3], 16); ink([[850, 1260], [930, 1284], [990, 1270]], PT[3], 6, .8); });
  form([[796, 930], [850, 896], [930, 884], [1010, 900], [1072, 950], [1100, 1020], [1100, 1270], [960, 1262], [850, 1258], [812, 1200], [800, 1100], [780, 1010]], BL[2], () => { tone([[860, 860], [1100, 860], [1100, 1300], [1010, 1280], [980, 1100], [930, 980], [850, 940]], BL[3], 20); tone([[780, 1090], [850, 1070], [910, 1140], [916, 1270], [800, 1280]], BL[1], 18); tone([[790, 1150], [820, 1130], [838, 1190], [834, 1270], [800, 1270]], BL[0], 12); ink([[838, 950], [828, 1080], [842, 1250]], BL[3], 5, .7); edge([[856, 894], [798, 928], [778, 1010]], 9); });
  // 围在下巴底下的领子
  form([[806, 880], [850, 900], [920, 890], [958, 866], [968, 900], [930, 940], [860, 950], [808, 926]], BL[2], () => { tone([[790, 910], [850, 922], [900, 920], [860, 970], [790, 950]], BL[1], 9); });
  // 远侧的手和袖子
  form([[790, 960], [820, 980], [800, 1050], [776, 1092], [742, 1096], [726, 1066], [744, 1010]], BL[2], () => { tone([[720, 1064], [790, 1050], [800, 1110], [730, 1110]], BL[1], 10); edge([[792, 958], [744, 1010], [724, 1066], [740, 1096]], 9); });
  finger(S, [[768, 1054], [784, 1040], [802, 1036]], [24, 21, 16], 1); finger(S, [[766, 1072], [784, 1062], [804, 1058]], [24, 21, 16], 1); finger(S, [[770, 1090], [786, 1084], [804, 1080]], [22, 19, 15], 1);
  // 杯子
  fP([[782, 1012], [844, 1012], [838, 1098], [789, 1098]], mc(PAL.sh3, PAL.eve, .35)); fP([[782, 1012], [800, 1012], [806, 1098], [789, 1098]], mc(PAL.amber, PAL.sh2, .25)); fE(813, 1012, 31, 7.5, mc(PAL.sh2, PAL.sh1, .3)); fE(813, 1013, 26, 5.4, mc(PAL.bark, PAL.eve2, .4));
  // 近侧的胳膊：肩、肘、前臂、手
  form([[960, 926], [1024, 936], [1066, 1000], [1072, 1090], [1050, 1164], [990, 1190], [936, 1160], [926, 1080], [932, 990]], BL[2], () => { tone([[960, 900], [1100, 930], [1100, 1200], [1030, 1190], [1016, 1080], [980, 990]], BL[3], 18); tone([[920, 1110], [960, 1120], [1010, 1200], [930, 1200]], BL[1], 14); for (const y of [1010, 1080]) ink([[928, y + 10], [990, y + 12], [1068, y]], BL[3], 5, .7); });
  form([[1010, 1090], [1030, 1140], [1000, 1186], [944, 1180], [894, 1136], [872, 1102], [884, 1064], [920, 1056], [970, 1072]], BL[1], () => { tone([[880, 1040], [980, 1050], [1050, 1110], [1040, 1140], [960, 1104], [890, 1086]], BL[2], 13); tone([[864, 1106], [910, 1130], [990, 1170], [980, 1210], [880, 1180]], BL[0], 12); ink([[908, 1056], [896, 1094], [910, 1144]], BL[3], 5, .7); });
  form([[892, 1066], [888, 1106], [862, 1108], [842, 1094], [840, 1052], [860, 1038], [880, 1048]], S[1], () => { tone([[836, 1030], [900, 1036], [896, 1066], [850, 1060]], S[2], 8); tone([[836, 1090], [896, 1090], [896, 1120], [836, 1120]], S[0], 6); });
  for (const [y, w] of [[1046, 20], [1064, 20], [1081, 18], [1096, 15]]) finger(S, [[862, y + 2], [838, y - 2], [816, y + 1]], [w, w - 2, w - 6], -1);
  form([[846, 850], [900, 860], [944, 850], [940, 910], [880, 924], [842, 904]], S[3], () => tone([[838, 890], [890, 890], [880, 930], [838, 920]], S[2], 8));
  g.save(); g.translate(878, 806); g.rotate(-.16); g.scale(-.86, .86); head7({hat: HATS.friend, tail: 1, dim: 1, shut: 1}, .8); g.restore();
  form([[826, 888], [866, 914], [930, 904], [966, 880], [972, 912], [930, 946], [862, 954], [816, 928]], BL[2], () => { tone([[806, 906], [866, 928], [916, 928], [870, 970], [800, 956]], BL[1], 9); edge([[824, 886], [812, 928]], 7); });
});
function draw(u) {
  once('all', () => { for (let k = 0; k <= PUFF; k++) bakeMain(k); for (let k = 0; k < 5; k++) heroHead(k); return 1; });   // 各档第一帧就全画好，播到时不顿
  view3(VIEW); fR(0, 0, W, H, PAL.eve2); outside(u); g.drawImage(bakeCave(), 0, 0, W, H);
  const fl = 1 + .05 * Math.sin(u * 7.3) + .035 * Math.sin(u * 12.1 + 1), lift = sm(3.9, 4.5, u), reach = 1 - sm(2.6, 3.8, u), hx = -70 * reach, hy = -60 * reach - 24 * lift;
  g.save(); g.translate(0, 2.5 * sm(3.4, 4.2, u) * Math.sin(u * 15)); put(friend()); g.restore(); steam(u, CUP[0], CUP[1] - 44, 190, 18, -14, .34, 1);
  const lean = sm(2.6, 3.8, u), sml = Math.round(clamp((u - 2.8) / .9) * 4); put(heroBody()); g.save(); g.translate(-10 * (1 - lean), -8 * (1 - lean) + 2 * lean * Math.sin(u * 9) * sm(3.4, 4.2, u)); put(heroHead(sml)); g.restore();
  g.drawImage(bakePot(), HB[0], HB[1], HB[2], HB[3]);
  const c = P3([0, GY - .02, 0]); g.globalCompositeOperation = 'lighter'; glowAt(C3(PAL.ember), .34 * fl, c[0], c[1], 460, 170, 1.5); g.globalCompositeOperation = 'source-over';
  grate(u); g.drawImage(bakeOthers(), ...OB); g.save(); g.translate(hx, hy); put(farStick()); g.restore();
  // 被提起来一点：底下粘着网，拉出几条软的丝
  const p = P3(MO), rice = rgbs(M3(M3(PAL.paper, PAL.skin, .45), PAL.emberHi, .35)); if (lift > .05) for (const [x, w, y, k] of [[-46, 15, 12, -9], [-8, 7, 24, 5], [40, 19, 22, 12], [78, 6, 10, -6]]) {   // 上头宽、中间细、往一边坠
    const X = p[0] + x, a = p[1] + y - 24 * lift - 10, b = p[1] + y + 13, c = (a + b) / 2 + 5, q = 1.2 + w * .8 * (1 - lift); g.fillStyle = rice; g.beginPath(); g.moveTo(X - w, a); g.bezierCurveTo(X - w * .3, a + 8, X + k - q, c - 6, X + k - q, c); g.quadraticCurveTo(X + k - q, b - 3, X + k * .5 - w * .3, b); g.lineTo(X + k * .5 + w * .3, b); g.quadraticCurveTo(X + k + q, b - 3, X + k + q, c); g.bezierCurveTo(X + k + q, c - 6, X + w * .3, a + 8, X + w, a); g.fill(); }
  g.save(); g.translate(p[0], p[1] - 24 * lift); g.rotate(-.05 * lift); g.translate(-p[0], -p[1]); puffy(puffAt(u)); g.restore(); heroArm(hx, hy);
  steam(u, p[0] + 34, p[1] - 150 - 24 * lift, 520, 34, 6, .62 * sm(2, 4, u)); paperGrain();
}
shot(7, {cam: () => [3, 70, -92], draw});
})();
