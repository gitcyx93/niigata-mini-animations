// 第 8 镜：雪洞里烤年糕
// 静帧：u = 4.6
(() => {
// 米。炭炉的圆心在原点，铁丝网面高 GY。人跪在炉子那一边，洞口在右后方
const GY = .4, PR = .185, MO = [.035, GY + .003, -.035];
const VIEW = {eye: [.03, .655, -.92], at: [.02, .637, .2], fov: 47};
const {add, sub, mul, dot, len, norm, mix} = v3, keep = {}, once = (k, f) => keep[k] || (keep[k] = f()), sm = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const smin = (a, b, k) => { const h = Math.max(0, k - Math.abs(a - b)) / k; return Math.min(a, b) - h * h * k * .25; }, smax = (a, b, k) => -smin(-a, -b, k);
const C3 = c => c[0] === '#' ? hex(c).slice(0, 3) : c.match(/[\d.]+/g).slice(0, 3).map(Number), M3 = (a, b, k) => { a = Array.isArray(a) ? a : C3(a); b = Array.isArray(b) ? b : C3(b); return [0, 1, 2].map(i => a[i] + (b[i] - a[i]) * k); };
// ---- 三维噪声、坑洼 ----
const hs = (i, j, k) => { let h = Math.imul(i, 374761393) ^ Math.imul(j, 668265263) ^ Math.imul(k, 1274126177); h = Math.imul(h ^ (h >>> 13), 1103515245); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
function n3(x, y, z) { const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z); let u = x - i, v = y - j, w = z - k; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); w = w * w * (3 - 2 * w); const l = (a, b, t) => a + (b - a) * t; return l(l(l(hs(i, j, k), hs(i + 1, j, k), u), l(hs(i, j + 1, k), hs(i + 1, j + 1, k), u), v), l(l(hs(i, j, k + 1), hs(i + 1, j, k + 1), u), l(hs(i, j + 1, k + 1), hs(i + 1, j + 1, k + 1), u), v), w) * 2 - 1; }
const f3 = (x, y, z) => n3(x, y, z) * .6 + n3(x * 2.1 + 5, y * 2.1, z * 2.1) * .3 + n3(x * 4.3, y * 4.3 + 9, z * 4.3) * .15;
// 手拍出来的坑：每一格一个掌印，离最近的那个中心越近越深
function pats(x, y, z) { let a = 9, b = 9; const i = Math.floor(x - .5), j = Math.floor(y - .5), k = Math.floor(z - .5); for (let q = 0; q < 8; q++) { const I = i + (q & 1), J = j + (q >> 1 & 1), K = k + (q >> 2), dx = I + .2 + .6 * hs(I, J, K) - x, dy = J + .2 + .6 * hs(J, K, I + 7) - y, dz = K + .2 + .6 * hs(K, I, J + 3) - z, d = dx * dx + dy * dy + dz * dz; if (d < a) { b = a; a = d; } else if (d < b) b = d; } return Math.min(1, Math.sqrt(b) - Math.sqrt(a)); }
const GRN = (() => { const n = 256, a = new Float32Array(n * n); for (let i = 0; i < n * n; i++) a[i] = rnd(i, 7) - .5; const o = new Float32Array(n * n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const q = (X, Y) => a[(Y & 255) << 8 | X & 255]; o[y << 8 | x] = q(x, y) * .8 + (q(x + 1, y) + q(x, y + 1)) * .4 - (q(x + 3, y) + q(x, y + 3) + q(x - 3, y) + q(x, y - 3)) * .2; } return o; })();
// 一串颜色，t 从 0 到 n − 1：档和档之间用颗粒过渡，不是光滑渐变
function step(cols, t, gr, soft = .45) { t = clamp(t, 0, cols.length - 1.001); const k = t | 0, f = t - k, b = clamp(clamp((f - .5) / soft + .5 + gr * .9) * .84 + f * .16), p = cols[k], q = cols[k + 1]; return [p[0] + (q[0] - p[0]) * b, p[1] + (q[1] - p[1]) * b, p[2] + (q[2] - p[2]) * b]; }
// 逐像素追一块画面。paint(点, 方向, 颗粒, 走了多远) 返回 [r, g, b, a] 或 null
function trace(box, s, map, paint, near = .2, far = 8, slow = .8, eps = .0015) {
  const V = view3(VIEW), [X, Y, w, h] = box, n = Math.round(w * s), m = Math.round(h * s), c = document.createElement('canvas'); c.width = n; c.height = m; const x = c.getContext('2d'), im = x.createImageData(n, m), d = im.data;
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) {
    const D = ray3(X + (i + .5) / s, Y + (j + .5) / s); let t = near, hit = 0, last = 9; for (let k = 0; k < 90 && t < far; k++) { const q = map(V.eye[0] + D[0] * t, V.eye[1] + D[1] * t, V.eye[2] + D[2] * t); if (q < eps) { hit = 1; break; } last = Math.min(last, q / t); t += q * slow; }
    const P = [V.eye[0] + D[0] * t, V.eye[1] + D[1] * t, V.eye[2] + D[2] * t], o = paint(P, D, GRN[(j & 255) << 8 | i & 255], hit, last * V.F * s); if (!o) continue; const e = (j * n + i) * 4; d[e] = o[0]; d[e + 1] = o[1]; d[e + 2] = o[2]; d[e + 3] = o[3] === undefined ? 255 : o[3];
  }
  x.putImageData(im, 0, 0); return c;
}
const grad = (map, [x, y, z], e) => { const o = map(x, y, z); return norm([map(x + e, y, z) - o, map(x, y + e, z) - o, map(x, y, z + e) - o]); };

// ---- 雪洞 ----
const DC = [.1, 0, .6], DR = [1.6, 1.55, 2.1], MZ = norm([.13, 0, 1]), MX = [MZ[2], 0, -MZ[0]], M0 = [.1, 0, .6], OUT = 2.45;
const mz = (x, z) => (x - M0[0]) * MZ[0] + (z - M0[2]) * MZ[2], floorY = (x, z) => .03 * n3(x * 2.2, 3, z * 2.2) + .012 * n3(x * 7, 1, z * 7);
function cave(x, y, z) {
  const a = (x - DC[0]) / DR[0], b = y / DR[1], c = (z - DC[2]) / DR[2], l = Math.sqrt(a * a + b * b + c * c), dome = (1 - l) * 1.5, zz = mz(x, z); if (dome > .25 && y > .3) return Math.min(dome, y) - .12; const X = (x - M0[0]) * MX[0] + (z - M0[2]) * MX[2], wob = .05 * n3(x * 2.4, y * 2.4, 4);
  const tun = Math.min(.5 + wob - (y > .47 ? Math.hypot(X, y - .47) : Math.abs(X)), zz - .6), air = Math.max(smax(dome, tun, .16), zz - OUT); return smin(air + .02 * n3(x * 4, y * 4, z * 4), y - floorY(x, z), .16);
}
// 挡住炭火的人：几个球，给雪壁上投大影子
const BLOCK = [[-.2, .7, .85, .13], [-.24, .46, 1.0, .19], [-.25, .2, 1.1, .2], [.46, .78, 1.42, .12], [.5, .5, 1.5, .18], [.5, .2, 1.5, .22]];
function blocked(P, F) { let v = 1; const d = sub(F, P), L = len(d); for (const [x, y, z, r] of BLOCK) { const q = [x - P[0], y - P[1], z - P[2]], t = dot(q, d) / L; if (t < .02 || t > L) continue; const e = Math.sqrt(Math.max(0, dot(q, q) - t * t)); v = Math.min(v, sm(r * .62, r * 1.25 + t * .07, e)); } return v; }
const COL = () => once('col', () => { const e = snowLook('eve'), dk = M3(PAL.eve2, PAL.night, .45);
  return {cold: [M3(dk, PAL.night, .2), M3(dk, PAL.eve2, .75), M3(PAL.eve2, PAL.eve, .55), M3(PAL.eve, PAL.sh3, .35), M3(PAL.sh3, PAL.sh2, .5)], warm: [M3(PAL.eve2, PAL.wist, .3), M3(M3(PAL.skinSh, PAL.ember, .3), PAL.eve2, .42), M3(M3(PAL.ember, PAL.skinSh, .5), PAL.amber, .2), M3(PAL.lampO, PAL.amber, .4), M3(PAL.emberHi, PAL.lampO, .35), M3(PAL.emberHi, PAL.paper, .35)], e}; });
const bakeCave = () => once('cave', () => {
  const C = COL(), F = [0, GY + .06, 0], mouth = add(M0, add(mul(MZ, 2.3), [0, .6, 0])), bump = (x, y, z) => cave(x, y, z) - .05 * (y > .06 ? sm(0, .55, pats(x * 4.6, y * 4.6, z * 4.6)) : 0) * sm(.02, .25, y) * (1 - .72 * sm(.8, 1.25, y)) - .006 * f3(x * 13, y * 13, z * 13);
  return trace([0, 0, W, H], .5, cave, (P, D, gr, hit) => {
    if (!hit || mz(P[0], P[2]) > OUT - .02) return null;
    const n = grad(bump, P, .012), l = sub(F, P), d2 = dot(l, l), L = mul(l, 1 / Math.sqrt(d2)), up = -L[1];      // up：从火看过去，这一点在多高的方向。炉沿挡住往下的光
    const fire = clamp(dot(n, L) * .82 + .18) * .98 / (d2 + .28) * sm(-.55, .12, up) * (.3 + .7 * blocked(P, F)) * 5.6 * (1 - .975 * sm(.6, 1.2, P[1] + .1 * n3(P[0] * 1.6, P[1] * 1.6, P[2] * 1.6)));
    const m = sub(mouth, P), md = len(m), day = clamp(dot(n, mul(m, 1 / md)) * .8 + .2) * 1.15 / (md * md * .55 + .32), side = clamp(-n[2] * .3 + .3);
    let ao = 1; for (const [x, y, z, r] of BLOCK) { const e = Math.hypot(x - P[0], y - P[1], z - P[2]); ao *= 1 - .5 * sm(r * 2.1, r * .9, e); }
    const f = Math.pow(fire, .72) * 4.3 - .25, c = day * 2.6 * ao + side * .7 + .25, cold = step(C.cold, c, gr), w = clamp((f - .1) / 1.1 + gr * .55);
    return M3(cold, step(C.warm, f, gr), w);
  }, .25, 9, .85, .003);
});
const EVE = [-.5, .62, -.4], outH = (x, z) => { const q = Math.max(0, mz(x, z) - 2.4); return -.02 + .05 * q + .1 * Math.sin(x * .8 + 1) * sm(0, 4, q) - .05 * sm(3, 9, q) * q; };
const bakeOut = () => once('out', () => {
  const C = {...snowLook('eve'), paper: PAL.sh2, half: mixc(C3(PAL.sh2), C3(PAL.sh3), .5)}, c = document.createElement('canvas'); c.width = 560; c.height = 760; const old = g; g = c.getContext('2d'); g.translate(-420, -640);
  const q = g.createLinearGradient(0, 700, 0, 1080); q.addColorStop(0, PAL.eve); q.addColorStop(.65, mixc(C3(PAL.sh3), C3(PAL.dusk), .6)); q.addColorStop(1, mixc(C3(PAL.sh2), C3(PAL.rose), .45)); fR(420, 640, 560, 760, q);
  for (let i = 0; i < 26; i++) { const x = -1 + i * .42, z = 46 + rnd(i, 3) * 8, a = P3([x * 6, outH(x * 6, z), z]), h = a[3] * (2 + 1.6 * rnd(i, 4)); fP([[a[0] - h * .24, a[1] + 8], [a[0], a[1] - h], [a[0] + h * .24, a[1] + 8]], mixc(C3(PAL.eve), C3(PAL.sh3), .35 + .3 * rnd(i, 5))); }
  g.drawImage(bakeSnow('cave-out', {view: VIEW, height: outH, sun: EVE, colors: C, scale: .5}), 0, 0, W, H);
  [['cv1', 2.35, 18, 4.2], ['cv2', .45, 30, 2.7], ['cv3', 1.75, 38, 3.4]].sort((a, b) => b[2] - a[2]).forEach(([k, x, z, h]) => snowTree(k, x, z, h, {sun: EVE, height: outH, colors: C, px: 400})); g = old; return c;
});
function outside(u) {
  g.drawImage(bakeOut(), 420, 640); g.save(); g.beginPath(); g.rect(420, 640, 560, 760); g.clip(); snowfall(u, {seed: 4, density: 4.5, wind: .12, loop: DUR[7], color: PAL.paper, size: 1.15, near: .5}); g.restore();
}

// ---- 炭炉 ----
const coals = [...Array(17)].map((_, i) => { const r = i < 9 ? .115 : i < 15 ? .066 : .015, a = i < 9 ? i / 9 * TAU : i / 6 * TAU + .4, b = rnd(i, 21) * TAU, t = (rnd(i, 22) - .5) * 1.1, d = norm([Math.cos(b), t, Math.sin(b)]); return {c: [Math.cos(a) * r, GY - .055 + (i > 8 ? .012 : 0) + rnd(i, 23) * .012, Math.sin(a) * r], d, l: .024 + rnd(i, 24) * .014, r: .02 + rnd(i, 25) * .006}; });
function coalMap(x, y, z) { let m = 9; if (y > GY + .02) return y - GY - .01; const R = Math.hypot(x, z); if (R > .2) return R - .17; for (const q of coals) { const X = x - q.c[0], Y = y - q.c[1], Z = z - q.c[2]; if (X * X + Y * Y + Z * Z > .0036) { m = Math.min(m, Math.sqrt(X * X + Y * Y + Z * Z) - .045); continue; } const t = X * q.d[0] + Y * q.d[1] + Z * q.d[2], e = Math.sqrt(Math.max(0, X * X + Y * Y + Z * Z - t * t)), a = Math.atan2(Y, X * q.d[2] - Z * q.d[0]); m = Math.min(m, Math.max(e - q.r * (.92 + .08 * Math.cos(a * 5 + q.l * 300)), Math.abs(t) - q.l) - .002); } return m; }
function potMap(x, y, z) { const r = Math.hypot(x, z), Y = y - GY; if (Y > .03) return Y - .008; const wall = .175 + .02 * sm(-.3, 0, Y) - (Y < -.2 ? .03 : 0), outer = r - wall, rim = Math.hypot(r - PR + .004, Math.max(0, Math.abs(Y + .02) - .012)) - .014, shell = Math.max(outer, Math.max(-(r - wall + .032), Y + .018) , -Y - .3), bot = Math.max(r - .16, Math.abs(Y + .13) - .02); return Math.min(rim, Math.max(shell, -.9), bot); }
const HB = [0, 1150, 1080, 770];
const bakePot = () => once('pot', () => {
  const C = COL(), clay = [M3(PAL.night, PAL.bark, .25), M3(PAL.bark, PAL.eve2, .5), M3(M3(PAL.bark, PAL.amber, .3), PAL.eve, .18), M3(M3(PAL.amber, PAL.bark, .3), PAL.skin, .2), M3(PAL.emberHi, PAL.lampO, .5)], ash = [M3(PAL.clothSh, PAL.night, .4), M3(PAL.cloth, PAL.bark, .5), M3(PAL.bark, PAL.sh1, .35), M3(PAL.sh1, PAL.skin, .4), M3(PAL.half, PAL.skin, .3)], hot = [M3(PAL.clothSh, PAL.verm, .35), M3(PAL.verm, PAL.clothSh, .2), M3(PAL.ember, PAL.verm, .35), C3(PAL.ember), C3(PAL.lampO), C3(PAL.emberHi)];
  const map = (x, y, z) => Math.min(potMap(x, y, z), coalMap(x, y, z));
  return trace(HB, .6, map, (P, D, gr, hit) => {
    if (!hit) return null; const c = coalMap(...P) < potMap(...P), r = Math.hypot(P[0], P[2]), Y = P[1] - GY;
    if (c) { const n = grad((x, y, z) => coalMap(x, y, z) + .0016 * f3(x * 90, y * 90, z * 90), P, .0012), crack = Math.abs(n3(P[0] * 62, P[1] * 62, P[2] * 62)), deep = sm(-.03, -.085, Y), heat = deep * 2.6 + sm(.17, .02, crack) * 2.8 + sm(.25, -.7, n[1]) * 2.6 + .7 * n3(P[0] * 22, P[1] * 22 + 3, P[2] * 22), sh = .7 + n[1] * 1.5 + f3(P[0] * 70, P[1] * 70, P[2] * 70) * 1.1; return M3(step(ash, sh, gr), step(hot, heat * 1.05, gr), clamp((heat - .45) / .8 + gr * .6)); }
    const n = grad((x, y, z) => potMap(x, y, z) + .0009 * f3(x * 60, y * 60, z * 60), P, .002), inner = r < .172 && Y < -.004; if (inner) { const k = 2.2 + 2.3 * sm(-.12, -.02, Y) - (n[1] > .8 ? 1 : 0); return step(hot, k + .7 * n3(P[0] * 30, P[1] * 30, P[2] * 30), gr); }
    const low = sm(-.03, -.28, Y), lit = 1.35 + n[1] * 1.5 + clamp(-n[0] * .8 + n[2] * -.25) * .9 - low * .9 + .5 * f3(P[0] * 25, P[1] * 25, P[2] * 25) + (r < PR - .004 && Y > -.02 ? 1.8 : 0); const band = sm(.0105, .0085, Math.abs(Y + .088)); return M3(step(clay, lit, gr), step([C3(PAL.clothSh), C3(PAL.cloth), M3(PAL.cloth2, PAL.lampO, .4)], .5 + n[1] * .7 + clamp(-n[0]) + (Y > -.083 ? .8 : 0) + f3(P[0] * 40, 1, P[2] * 40) * .4, gr), band);
  }, .5, 2, .8, .0008);
});
// 铁丝网：外圈和一根根细丝，前面亮一条
function grate(u) {
  const on = (x, z) => [x, GY, z], R = PR - .012, hot = M3(PAL.cloth, PAL.ember, .35), wire = (pts, w, base, hi) => { const q = pts.map(P3); for (const [c, k, o] of [[base, 1, 0], [hi, .38, -.25]]) { g.strokeStyle = c; g.lineCap = 'round'; g.lineWidth = w * q[0][3] * k; g.beginPath(); q.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](p[0], p[1] + o * w * p[3])); g.stroke(); } }, css = a => `rgb(${a.map(Math.round)})`;
  const a = css(M3(PAL.clothSh, PAL.verm, .12)), b = css(M3(PAL.cloth2, PAL.lampO, .35)), t = .27;
  for (const s of [0, 1]) for (let i = -10; i <= 10; i++) { const d = i * .0168, e = Math.sqrt(Math.max(0, R * R - d * d)); if (e < .02) continue; const rot = (x, z) => on(x * Math.cos(t) - z * Math.sin(t), x * Math.sin(t) + z * Math.cos(t)); wire([s ? rot(d, -e) : rot(-e, d), s ? rot(d, e) : rot(e, d)], .0017, a, b); }
  wire([...Array(61)].map((_, i) => on(Math.cos(i / 60 * TAU) * R, Math.sin(i / 60 * TAU) * R)), .0042, a, b);
}

// ---- 年糕 ----
// 一块：c 底面中心，a 转角，sz 半长半宽半高，p 鼓了多少（0 到 1）
const OTHERS = [{c: [-.085, GY + .002, .035], a: .5, sz: [.031, .022, .0095], p: .1, s: 3}, {c: [.115, GY + .002, .065], a: -.35, sz: [.03, .022, .0095], p: .16, s: 5}, {c: [-.075, GY + .002, -.085], a: -.2, sz: [.032, .023, .01], p: .05, s: 8}, {c: [.02, GY + .002, .1], a: .9, sz: [.03, .021, .0095], p: .03, s: 11}], MAIN = {c: MO, a: .22, sz: [.051, .037, .0145], s: 2};
function local(m, x, y, z) { const c = Math.cos(m.a), s = Math.sin(m.a), X = x - m.c[0], Z = z - m.c[2]; return [X * c + Z * s, y - m.c[1], Z * c - X * s]; }
// 鼓包把表皮从中间撑开：skin 正的地方还是皮，负的地方是绷开以后露出来的白
function skin(m, q) { return Math.abs(q[2] * .9 + .25 * q[0] + .0065 * n3(q[0] * 55 + m.s, q[1] * 25, 1) + .008 * (q[1] / .04) + .004) - .017 * sm(.25, 1, m.p) * sm(.06, .012, Math.abs(q[0] - .002)) * sm(.004, .02, q[1]); }
function mochi(m, x, y, z) {
  const far = Math.hypot(x - m.c[0], y - m.c[1] - .03, z - m.c[2]) - .075; if (far > .01) return far; const [X, Y, Z] = local(m, x, y, z), [a, b, h] = m.sz, sag = 1 + .07 * (1 - Y / h), dx = Math.abs(X) / sag - a + .009, dy = Math.abs(Y - h) - h + .007, dz = Math.abs(Z) / sag - b + .009, box = Math.hypot(Math.max(dx, 0), Math.max(dy, 0), Math.max(dz, 0)) + Math.min(Math.max(dx, dy, dz), 0) - .008;
  const p = m.p, r = [a * (.55 + .36 * p), .008 + .043 * p, b * (.55 + .42 * p)], ex = (X + .003) / r[0], ey = (Y - h * 1.5 - .0165 * p) / r[1], ez = Z / r[2], l = Math.hypot(ex, ey, ez), ball = l * (l - 1) / Math.max(1e-4, Math.hypot(ex / r[0], ey / r[1], ez / r[2])); let d = smin(box, ball, .012 + .006 * p) + .0011 * n3(x * 70, y * 70, z * 70);
  if (p > .3) { const s = skin(m, [X, Y, Z]); d += s < 0 ? -.003 * sm(0, -.009, s) + .0035 * sm(-.004, 0, s) : -.0016 * sm(.008, .001, s); } return d;
}
const mochiCols = () => once('mc', () => ({rice: [M3(M3(PAL.skinSh, PAL.bark, .5), PAL.eve, .2), M3(PAL.skinSh, PAL.lampO, .3), M3(PAL.skin, PAL.lampO, .22), M3(M3(PAL.paper, PAL.skin, .45), PAL.emberHi, .15), M3(PAL.paper, PAL.skin, .16), M3(PAL.paper, '#FFFFFF', .25)], toast: [M3(M3(PAL.skin, PAL.emberHi, .3), PAL.paper, .3), M3(PAL.amber, PAL.skin, .25), M3(PAL.amber, PAL.skinSh, .7), M3(M3(PAL.skinSh, PAL.ember, .2), PAL.bark, .5), M3(PAL.bark, PAL.clothSh, .75)]}));
function paintMochi(m, P, gr, map) {
  const q = local(m, ...P), C = mochiCols(), n = grad(map, P, .0011), F = norm([-.35, -.62, -.7]), K = norm([-.55, .72, -.55]), s = m.p > .3 ? skin(m, q) : 1, open = s < 0;
  const key = clamp(dot(n, K) * .62 + .38), fire = clamp(dot(n, F) * .7 + .3), t = 1.5 + key * 3.5 + (open ? .55 : 0) - sm(.012, .0, q[1]) * .5, sp = Math.pow(clamp(dot(n, norm([-.35, .8, -.75]))), open ? 38 : 22) * (open ? 2.2 : .8);
  let c = step(C.rice, t + sp, gr, .7); c = M3(c, C3(PAL.lampO), .5 * fire * sm(.045, .0, q[1]) + (open ? .1 * sm(-.002, -.0, s) : 0));
  // 焦：绷开的口子两边最深，边角和顶上一块块的斑，底下贴着网的一圈
  const [a, b, h] = m.sz, edge = sm(.68, 1.05, Math.max(Math.abs(q[0]) / a, Math.abs(q[2]) / b)) * sm(.055, .012, q[1]), sp1 = f3(P[0] * 48 + m.s, P[1] * 48, P[2] * 48), top = sm(h * 1.7, h * 2.4 + .02 * m.p, q[1]);
  let br = open ? .0 : edge * (.55 + sp1 * 3.2) + top * (.7 + sp1 * 4.4) + (m.p > .3 ? 2.6 * sm(.0085, .0004, s) : 0) + sm(.006, 0, q[1]) * 2 + sm(.15, .6, sp1) * 1.6; br = clamp(br, 0, 4);
  if (br > .05) c = M3(c, M3(step(C.toast, br, gr, .7), c, .16 + .1 * clamp(key)), clamp(br * .95)); if (open) c = M3(c, C3(PAL.skinSh), .55 * sm(-.0022, 0, s)); return c;
}
const PUFF = 16, puffAt = u => clamp(sm(1.2, 4.3, u) * (.93 + .07 * Math.sin(Math.min(u, 6) * 2.3)));
const bakeMain = k => once('main' + k, () => { const m = {...MAIN, p: .06 + .94 * k / PUFF}, map = (x, y, z) => mochi(m, x, y, z), B = mainBox(); return trace(B, 1, map, (P, D, gr, hit, px) => hit ? paintMochi(m, P, gr, map) : px < 1 ? [...paintMochi(m, P, gr, map), 255 * (1 - px)] : null, .6, 1.2, .7, .0004); });
const mainBox = () => { view3(VIEW); const a = P3(MO), k = a[3]; return [Math.round(a[0] - .075 * k), Math.round(a[1] - .125 * k), Math.round(.15 * k), Math.round(.16 * k)]; };
const bakeOthers = () => once('others', () => { const map = (x, y, z) => { let d = 9; for (const m of OTHERS) d = Math.min(d, mochi(m, x, y, z)); return d; }; return trace([180, 1200, 780, 440], .7, map, (P, D, gr, hit, px) => { if (!hit && px >= 1) return null; const m = OTHERS.reduce((a, b) => mochi(a, ...P) < mochi(b, ...P) ? a : b), c = paintMochi(m, P, gr, (x, y, z) => mochi(m, x, y, z)); return [...M3(c, C3(PAL.eve2), .06), hit ? 255 : 255 * (1 - px)]; }, .6, 1.3, .7, .0004); });

// 筷子有一截在炉子前面：炉子画完再把那一截补上，和人手里的是同一双
function sticks(hp) {
  const q = hp.J.side.R, a = q.grip, e = hp.tool.w; for (const i of [-1, 1]) { const A = P3(mix(add(a, mul(q.td, i * .012)), add(e, mul(q.td, i * .012)), .22)), B = P3(add(e, mul(q.td, i * .012))), d = Math.hypot(B[0] - A[0], B[1] - A[1]), nx = -(B[1] - A[1]) / d, ny = (B[0] - A[0]) / d, wa = .005 * A[3], wb = .003 * B[3];
    fP([[A[0] + nx * wa, A[1] + ny * wa], [B[0] + nx * wb, B[1] + ny * wb], [B[0] - nx * wb, B[1] - ny * wb], [A[0] - nx * wa, A[1] - ny * wa]], mixc(C3(PAL.amber), C3(PAL.bark), .55)); fP([[A[0] + nx * wa, A[1] + ny * wa], [B[0] + nx * wb, B[1] + ny * wb], [B[0] - nx * wb * .2, B[1] - ny * wb * .2], [A[0] - nx * wa * .2, A[1] - ny * wa * .2]], mixc(C3(PAL.amber), C3(PAL.emberHi), .5)); }
}
// ---- 热气：一缕，从口子里出来，越高越宽越淡 ----
function steam(u, a = 1) {
  const p0 = P3(add(MO, [0, .075, 0])); g.save(); g.globalCompositeOperation = 'screen';
  for (const [s, amp, h] of [[0, 34, 520], [2.1, 24, 380]]) for (let i = 0; i < 44; i++) { const q = i / 44, y = p0[1] - q * h, x = p0[0] + Math.sin(q * 5.2 - u * 1.5 + s) * amp * q * 1.7 + 26 * q * (s ? -1.4 : 1), w = 12 + 46 * q; g.globalAlpha = 1; glowAt(C3(mixc(C3(PAL.emberHi), C3(PAL.half), .35 + q * .5)), a * .27 * sm(0, .08, q) * Math.pow(1 - q, 1.3) * (.7 + .3 * Math.sin(q * 11 - u * 2.2 + s)), x, y, w, w * 1.35, 1.7); }
  g.restore();
}

const HERO = pose('kneelGrill', {hip: [0, .3, -.12], hipR: [0, 37, 0], chest: [4, 27, 0], head: [-10, -44, 7], hand: {L: [-.2, .2, .12], R: [.2, .5, .5]}, elbow: {L: [-.35, -.4, -1], R: [.8, -1, -.2]}});
const FRIEND = pose('kneelGrill', {hip: [0, .27, -.16], hipR: [0, 6, 0], chest: [0, 14, 4], head: [12, -4, 10], hand: {L: [-.08, .53, .2], R: [.08, .53, .2]}, elbow: {L: [-.8, -1, -.1], R: [.8, -1, -.1]}, curl: {L: .54, R: .54}});
// 人动得不快：按动作分成一档一档，每档只画一次，存成一张
const still = (key, [x, y, w, h], f) => once(key, () => { const c = document.createElement('canvas'), old = g; c.width = w; c.height = h; g = c.getContext('2d'); g.translate(-x, -y); try { return {c, x, y, o: f()}; } finally { g = old; } }), put = s => (g.drawImage(s.c, s.x, s.y), s.o);
const friendAt = k => still('friend' + k, [620, 560, 460, 1300], () => drawPerson({pose: pose(FRIEND, {hip: [0, .27 + .004 * k, -.16]}), who: 'friend', at: [.47, 0, 1.6], face: -2.6, gloves: false, cup: PAL.sh3, fingers: {L: [-.1, .25, -1], R: [-.6, .25, -1]}, thumb: {L: [-.35, 1, -.3], R: [.35, 1, -.3]}, sun: [-.78, -.3, -.42], noSkis: 1, goggles: 'none', mood: 'smile', look: [.7, -.3], tone: {lit: PAL.lampO, k: .22, shade: PAL.eve2, s: .5}}));
const heroAt = k => still('hero' + k, [0, 520, 720, 1400], () => {
  const u = 2.6 + k * .1, reach = sm(2.6, 4.2, u), tip = add(MO, [-.052 - .03 * (1 - reach), .03 + .05 * (1 - reach), .012]);
  return drawPerson({pose: HERO, who: 'hero', at: [-.24, 0, 1.12], face: 2.86, gloves: false, goggles: 'none', sun: [.6, -.32, -.62], noSkis: 1, mood: mixPose('focus', 'joy', sm(2.8, 3.7, u)), look: [.6, -.9], hold: {kind: 'chopsticks', dir: norm([.42, -.27, -.86]), len: .3}, pin: {tool: tip}, tone: {lit: PAL.lampO, k: .12, shade: PAL.wist, s: .3}});
});
function draw(u) {
  view3(VIEW); fR(0, 0, W, H, PAL.eve2); outside(u); g.drawImage(bakeCave(), 0, 0, W, H);
  const fl = 1 + .05 * Math.sin(u * 7.3) + .035 * Math.sin(u * 12.1 + 1);
  put(friendAt(Math.round(sm(3.4, 4.2, u) * 3 * Math.sin(u * 15))));
  const hp = put(heroAt(Math.round(clamp((u - 2.6) / 1.6) * 16)));
  g.drawImage(bakePot(), HB[0], HB[1], HB[2], HB[3]);
  const c = P3([0, GY - .02, 0]); g.globalCompositeOperation = 'lighter'; glowAt(C3(PAL.ember), .3 * fl, c[0], c[1], 430, 150, 1.5); g.globalCompositeOperation = 'source-over';
  grate(u); g.drawImage(bakeOthers(), 180, 1200, 780, 440); const B = mainBox(); g.drawImage(bakeMain(Math.round(puffAt(u) * PUFF)), B[0], B[1]);
  sticks(hp); steam(u, sm(2, 4, u)); paperGrain();
}
shot(7, {cam: () => [3, 70, -92], draw});
})();
