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

// ---- 近景的手：画面上的位置（像素），z 朝里。前臂从左边横着进来，手背朝着我们，拇指在上，两根筷子从虎口穿出来 ----
const T1 = [508, 1498, 0], T2 = [560, 1432, 60], G1 = [398, 1322, -4], G2 = [366, 1308, 10], B1 = [262, 1140, 30], B2 = [232, 1150, 30];
const cap = (x, y, z, a, b, ra, rb) => { const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], t = clamp(((x - a[0]) * dx + (y - a[1]) * dy + (z - a[2]) * dz) / (dx * dx + dy * dy + dz * dz)); return hyp(x - a[0] - t * dx, y - a[1] - t * dy, z - a[2] - t * dz) - ra - (rb - ra) * t; };
const chain = (...p) => p.slice(1).map((b, i) => [p[i], b, p[i][3], b[3]]);
const PALM = [[[205, 1238, 0], [262, 1240, 0], 33, 36], [[262, 1226, 2], [326, 1230, 0], 30, 25], [[262, 1256, 4], [312, 1272, 2], 30, 23]];
const FING = [chain([326, 1222, -4, 19], [384, 1240, -20, 16.5], [414, 1282, -20, 14.5], [411, 1318, -10, 12.5]), chain([322, 1246, -8, 19], [368, 1276, -26, 16.5], [392, 1318, -20, 14.5], [388, 1350, -4, 12.5]), chain([312, 1268, -6, 18], [344, 1306, -22, 15.5], [360, 1344, -10, 14], [352, 1366, 8, 12]), chain([298, 1284, 0, 16], [318, 1322, -14, 13.5], [326, 1354, 2, 12], [316, 1370, 16, 10.5])], THUMB = chain([252, 1214, 14, 24], [318, 1196, 24, 19], [372, 1236, 22, 17], [402, 1290, 12, 14]);
const parts = (S, x, y, z) => { let d = 999; for (const [a, b, ra, rb] of S) d = Math.min(d, cap(x, y, z, a, b, ra, rb)); return d; };
function skinD(x, y, z) { let d = 999; for (const c of PALM) d = smin(d, cap(x, y, z, ...c), 16); d = smin(d, parts(THUMB, x, y, z), 12); for (const f of FING) d = smin(d, parts(f, x, y, z), 5); return d; }
function sleeveD(x, y, z) { const t = x + (y - 1240) * .12, puff = 7 * Math.abs(Math.sin((t - 208) / 84 * Math.PI)); return Math.max(cap(x, y, z, [-60, 1262, 0], [170, 1240, 0], 88, 52) - puff + 4 + 3 * n3(x * .02, y * .02, z * .02), t - 206); }
const stickD = (x, y, z, far) => Math.min(cap(x, y, z, B1, T1, 7, 4.6), far ? cap(x, y, z, B2, T2, 7, 4.6) : 999);
const bakeHand = () => once('hand', () => {
  const X = 0, Y = 1080, s = .7, n = 600 * s, m = 440 * s, [c, x, im] = sheet(n, m), [c2, x2, im2] = sheet(n, m), d = im.data, d2 = im2.data, far = true, map = (x, y, z) => { const a = Math.min(sleeveD(x, y, z), stickD(x, y, z, far)), b = hyp(Math.max(0, 200 - x, x - 415), Math.max(0, 1172 - y, y - 1382)); return b > 30 ? Math.min(a, b) : Math.min(a, skinD(x, y, z)); };
  const sk = [M3(PAL.skinSh, PAL.eve2, .55), M3(PAL.skinSh, PAL.eve2, .18), M3(PAL.skinSh, PAL.skin, .5), M3(PAL.skin, PAL.lampO, .28), M3(PAL.skin, PAL.emberHi, .6)], sl = [M3(PAL.heroSh, PAL.eve2, .82), M3(PAL.heroSh, PAL.eve2, .55), M3(PAL.heroSh, PAL.hero, .35), C3(PAL.hero), M3(PAL.hero, PAL.heroHi, .5)], wd = [M3(PAL.bark, PAL.eve2, .4), M3(PAL.amber, PAL.bark, .6), C3(PAL.amber), M3(PAL.amber, PAL.emberHi, .7), C3(PAL.emberHi)];
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = X + (i + .5) / s, b = Y + (j + .5) / s; let z = -110, hit = 0, last = 9; for (let k = 0; k < 40 && z < 100; k++) { const q = map(a, b, z); if (q < .5) { hit = 1; break; } last = Math.min(last, q); z += q * .9; } if (!hit && last * s > 1) continue;
    const A = skinD(a, b, z), B = sleeveD(a, b, z), C = stickD(a, b, z, far), o = map(a, b, z), N = norm([map(a + 1.5, b, z) - o, map(a, b + 1.5, z) - o, map(a, b, z + 1.5) - o]), l = [600 - a, 1600 - b, -30 - z], ld = len(l), I = clamp((dot(N, l) / ld) * .72 + .28) * 2.5 / (1 + (ld / 400) ** 2), gr = GRN[(j & 255) << 8 | i & 255], cold = sm(-.72, -.95, N[1]) * sm(-.5, -.1, N[2]);
    const own = Math.min(A, B, C), oc = own === C ? 1 : 1 - .3 * sm(7, 0, C) - (own === A ? .35 * sm(16, 0, B) : 0), t = I * 4.6 * oc - .35, r = M3(step(own === C ? wd : own === B ? sl : sk, t + (own === B ? -.25 : own === C ? .6 : 1.15), gr, .6), C3(PAL.sh3), .55 * cold), e = (j * n + i) * 4; d[e] = r[0]; d[e + 1] = r[1]; d[e + 2] = r[2]; d[e + 3] = hit ? 255 : 255 * (1 - last * s); if (own !== C || stickD(a, b, z, false) < C + 1) for (let k = 0; k < 4; k++) d2[e + k] = d[e + k]; }
  x.putImageData(im, 0, 0); x2.putImageData(im2, 0, 0); return [c, c2];
});
// ---- 热气：一缕，越高越宽越淡，往洞口的暗处飘 ----
function steam(u, x0, y0, h, w, dx, a, s = 0) {
  g.save(); g.globalCompositeOperation = 'screen'; const n = 40; for (let i = 0; i < n; i++) { const q = i / n, y = y0 - q * h, x = x0 + dx * sm(0, .6, q) + Math.sin(q * 6.5 - u * 1.5 + s) * w * q, r = w * (.28 + 1.1 * q); glowAt(C3(mixc(C3(PAL.emberHi), C3(PAL.half), .35 + q * .6)), a * sm(0, .06, q) * Math.pow(1 - q, 1.2) * (.7 + .3 * Math.sin(q * 12 - u * 2.2 + s)), x, y, r, r * 1.5, 1.7); } g.restore();
}

// ---- 人：炭火一盏灯，照亮下巴、手心、前襟，往上往外落进暮蓝 ----
const night = (m, f) => m.map((c, i) => m[1] === PAL.skin && i > 1 ? mixc(C3(c), C3(PAL.eve2), i === 2 ? .2 : .52) : c ? i === 0 ? mixc(C3(f < 1 && m[1] !== PAL.skin ? m[1] : c), C3(PAL.emberHi), .5 * f * f) : i === 1 ? mixc(C3(c), C3(PAL.lampO), .24 * f) : i === 2 ? mixc(C3(c), C3(PAL.eve2), .46) : mixc(C3(c), C3(PAL.eve2), .8) : c);
const still = (key, [x, y, w, h], f) => once(key, () => { const c = document.createElement('canvas'), old = g; c.width = w; c.height = h; g = c.getContext('2d'); g.translate(-x, -y); try { return {c, x, y, o: f()}; } finally { g = old; } }), put = s => (g.drawImage(s.c, s.x, s.y), s.o), RIM = {color: PAL.sh3, w: .0055, on: /hat|pom|torso|tail/};
const HERO = pose('kneelGrill', {hip: [0, .3, -.12], hipR: [0, 37, 0], chest: [4, 27, 0], head: [-12, -36, 6], hand: {L: [-.2, .2, .12], R: [.2, .5, .5]}, elbow: {L: [-.35, -.4, -1], R: [1, -.5, .2]}});
const FRIEND = pose('kneelGrill', {hip: [0, .27, -.16], hipR: [0, 6, 0], chest: [0, 14, 4], head: [14, 6, 8], hand: {L: [-.08, .53, .2], R: [.08, .53, .2]}, elbow: {L: [-.8, -1, -.1], R: [.8, -1, -.1]}, curl: {L: .54, R: .54}});
const friendAt = k => still('friend' + k, [620, 560, 460, 1300], () => drawPerson({pose: pose(FRIEND, {hip: [0, .27 + .004 * k, -.16]}), who: 'friend', at: [.47, 0, 1.6], face: -2.6, gloves: false, cup: PAL.sh3, fingers: {L: [-.1, .25, -1], R: [-.6, .25, -1]}, thumb: {L: [-.35, 1, -.3], R: [.35, 1, -.3]}, sun: [-.78, -.3, -.42], noSkis: 1, goggles: 'none', headScale: .87, chin: .014, mood: {...MOODS.smile, eye: .72, open: .34, wide: 1.25, blush: .4}, look: [.8, -1.1], fire: {at: FIRE, r: 1.15, gain: 1.45, fade: [.6, 1.1], dim: .6}, folds: .4, paint: m => night(m, .7), rim: {...RIM, dir: [-.9, .35, .3]}}));
const heroAt = k => still('hero' + k, [0, 500, 720, 1420], () => drawPerson({pose: HERO, who: 'hero', at: [-.27, 0, 1.12], face: 2.86, gloves: false, goggles: 'none', sun: [.4, -.7, -.6], noSkis: 1, headScale: .85, chin: .016, mood: mixPose({...MOODS.focus, eye: .8}, {...MOODS.joy, eye: .74, brow: .8, open: .36, wide: 1.4, blush: .5}, k / 5), look: [1, -1.3], pin: {handR: [-.27, .5, .72]}, hide: /handR|fingR|thumbR/, fire: {at: FIRE, r: .72, gain: 1.2, fade: [.46, .9], dim: .74}, folds: .5, quilt: .13, paint: m => night(m, 1), rim: {...RIM, dir: [.9, .35, .3]}}));
function draw(u) {
  once('all', () => { for (let k = 0; k <= PUFF; k++) bakeMain(k); view3(VIEW); for (let k = 0; k < 6; k++) heroAt(k); for (let k = -3; k < 4; k++) friendAt(k); return 1; });   // 各档第一帧就全画好，播到时不顿
  view3(VIEW); fR(0, 0, W, H, PAL.eve2); outside(u); g.drawImage(bakeCave(), 0, 0, W, H);
  const fl = 1 + .05 * Math.sin(u * 7.3) + .035 * Math.sin(u * 12.1 + 1), lift = sm(3.9, 4.5, u), reach = 1 - sm(2.6, 3.8, u), hx = -70 * reach, hy = -60 * reach - 24 * lift;
  const fp = put(friendAt(Math.round(sm(3.4, 4.2, u) * 3 * Math.sin(u * 15)))); if (fp && fp.cup) steam(u, fp.cup.x, fp.cup.y - 4, 190, 18, -14, .34, 1);
  put(heroAt(Math.round(clamp((u - 2.8) / .9) * 5)));
  g.drawImage(bakePot(), HB[0], HB[1], HB[2], HB[3]);
  const c = P3([0, GY - .02, 0]); g.globalCompositeOperation = 'lighter'; glowAt(C3(PAL.ember), .34 * fl, c[0], c[1], 460, 170, 1.5); g.globalCompositeOperation = 'source-over';
  grate(u); g.drawImage(bakeOthers(), ...OB); g.drawImage(bakeHand()[0], hx, 1080 + hy, 600, 440);
  // 被提起来一点：底下粘着网，拉出几条软的丝
  const p = P3(MO), rice = rgbs(M3(M3(PAL.paper, PAL.skin, .45), PAL.emberHi, .35)); if (lift > .05) for (const [x, w, y, k] of [[-46, 15, 12, -9], [-8, 7, 24, 5], [40, 19, 22, 12], [78, 6, 10, -6]]) {   // 上头宽、中间细、往一边坠
    const X = p[0] + x, a = p[1] + y - 24 * lift - 10, b = p[1] + y + 13, c = (a + b) / 2 + 5, q = 1.2 + w * .8 * (1 - lift); g.fillStyle = rice; g.beginPath(); g.moveTo(X - w, a); g.bezierCurveTo(X - w * .3, a + 8, X + k - q, c - 6, X + k - q, c); g.quadraticCurveTo(X + k - q, b - 3, X + k * .5 - w * .3, b); g.lineTo(X + k * .5 + w * .3, b); g.quadraticCurveTo(X + k + q, b - 3, X + k + q, c); g.bezierCurveTo(X + k + q, c - 6, X + w * .3, a + 8, X + w, a); g.fill(); }
  g.save(); g.translate(p[0], p[1] - 24 * lift); g.rotate(-.05 * lift); g.translate(-p[0], -p[1]); puffy(puffAt(u)); g.restore(); g.drawImage(bakeHand()[1], hx, 1080 + hy, 600, 440);
  steam(u, p[0] + 34, p[1] - 150 - 24 * lift, 520, 34, 6, .62 * sm(2, 4, u)); paperGrain();
}
shot(7, {cam: () => [3, 70, -92], draw});
})();
