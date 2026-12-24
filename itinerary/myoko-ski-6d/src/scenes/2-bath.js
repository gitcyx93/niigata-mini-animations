// 第 3 镜：酒店里的天然黑汤。静帧：u = 2.6 秒
// 接近正上方往下看：人仰靠着池沿，后脑枕在木头上，胳膊搭在沿上，胸口以下化进黑水，远一点露出两只膝盖。
// 池沿、窗、桶、人是一个距离场，逐像素追光线烘焙一次（人的形体也在这里捏，不用 people.js）；五官、头发每帧画。
// 水：每个像素先算好「水面要歪多少，才会把灯（或窗）照进眼睛」，水圈歪到那个角度的地方就亮。身体在水下多深，就被茶色吃掉多少。
// 薄雾：贴着水面的几片，边缘散成颗粒；绕开人，也绕开放字的地方
(() => {
  const {add, sub, mul, dot, norm} = v3;
  // 世界：木沿的里边是 z = 0，水面 y = 0，水往 z 负方向伸；x 向右
  const VIEW = {eye: [-.03, 2.6, -.53], at: [-.03, 0, -.44], fov: 40.5, roll: -7};
  const XL = -.47, RIM = .1, RW = .25, WALL = .31;
  const LAMP = [-1.05, .95, -.1], WIN = [.6, .8, WALL], BKT = [-.415, RIM, .155, .088, .1];

  // ---- 小工具 ----
  const NT = (() => { const a = new Float32Array(65536); let s = 9173; for (let i = 0; i < 65536; i++) { s = (s + 0x6D2B79F5) | 0; let q = Math.imul(s ^ (s >>> 15), 1 | s); q = (q + Math.imul(q ^ (q >>> 7), 61 | q)) ^ q; a[i] = ((q ^ (q >>> 14)) >>> 0) / 2147483648 - 1; } return a; })();
  function ns(x, y) { const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const a = (j & 255) << 8, b = (j + 1 & 255) << 8, p = i & 255, q = i + 1 & 255, m = NT[a | p], n = NT[b | p], c = m + (NT[a | q] - m) * u; return c + (n + (NT[b | q] - n) * u - c) * v; }
  const fbm = (x, y, o = 3) => { let s = 0, a = .5; for (let i = 0; i < o; i++) { s += a * ns(x, y); const t = x * 1.6 - y * 1.2 + 7.3; y = x * 1.2 + y * 1.6 + 3.1; x = t; a *= .5; } return s; };
  const ss = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
  const mx = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], C = c => hex(c).slice(0, 3), css = (c, a = 1) => `rgba(${c.map(Math.round).join()},${a})`;
  const K = {}; for (const k in PAL) K[k] = C(PAL[k]); K.black = K.water;
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const step = (l, cols, gr) => { const n = cols.length - 1, x = clamp(l) * n, i = Math.min(n - 1, Math.floor(x)), f = ss(.3, .7, x - i + gr * .3); return mx(cols[i], cols[i + 1], f); };
  const grn = (i, j) => NT[(j * 379 + i * 7 + (i * j & 1023)) & 65535];

  const hy = (a, b, c = 0) => Math.sqrt(a * a + b * b + c * c);               // 比 Math.hypot 快很多

  // ---- 形体 ----
  const sm = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; };
  // 一节：从 a 到 b，粗细 ra 到 rb
  const cap = (a, b, ra, rb) => { const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], q = 1 / (dx * dx + dy * dy + dz * dz || 1); return (x, y, z) => { x -= a[0]; y -= a[1]; z -= a[2]; let h = (x * dx + y * dy + z * dz) * q; h = h < 0 ? 0 : h > 1 ? 1 : h; x -= dx * h; y -= dy * h; z -= dz * h; return Math.sqrt(x * x + y * y + z * z) - ra - (rb - ra) * h; }; };
  const ell = (c, r, lo = Math.min(...r)) => (x, y, z) => { x = (x - c[0]) / r[0]; y = (y - c[1]) / r[1]; z = (z - c[2]) / r[2]; return (Math.sqrt(x * x + y * y + z * z) - 1) * lo; };
  const group = (c, r, ps) => (x, y, z) => { const d = hy(x - c[0], y - c[1], z - c[2]) - r; if (d > .03) return d; let m = 9; for (const [f, k] of ps) m = m > 8 ? f(x, y, z) : sm(m, f(x, y, z), k); return m; };
  const torso = group([0, -.06, -.2], .36, [
    [cap([-.12, .004, -.1], [.12, .004, -.1], .05, .05)], [cap([-.055, -.085, -.2], [.055, -.085, -.2], .088, .088), .07], [cap([-.045, -.2, -.33], [.045, -.2, -.33], .095, .095), .09],
    [cap([0, .02, -.09], [0, .125, .0], .05, .043), .055], [cap([-.105, .022, -.085], [-.02, .08, -.045], .03, .027), .05], [cap([.105, .022, -.085], [.02, .08, -.045], .03, .027), .05],
    [cap([-.016, .036, -.133], [-.128, .049, -.108], .0085, .0095), .016], [cap([.016, .036, -.133], [.128, .049, -.108], .0085, .0095), .016],              // 锁骨
    [cap([-.022, .1, -.02], [-.011, .044, -.125], .011, .0075), .016], [cap([.022, .1, -.02], [.011, .044, -.125], .011, .0075), .016]]);               // 颈子两边的筋
  // 胳膊：肩、肘、腕，再加一只松开的手。dir 手指往哪垂，out 拇指那一侧
  function arm(S, E, Wr, dir, out) {
    const m = v3.mix(S, E, .5), f = v3.mix(E, Wr, .32), d = norm(dir), o = norm(sub(out, mul(d, dot(out, d)))), n = v3.cross(o, d), at = (a, b, c = 0) => add(Wr, add(add(mul(d, a), mul(o, b)), mul(n, c))), dn = [0, -1, 0];
    const ps = [[ell(S, [.052, .05, .052])], [cap(S, m, .041, .038), .035], [cap(m, E, .038, .034), .03], [cap(E, f, .034, .034), .02], [cap(f, Wr, .034, .0215), .03]], hs = [[cap(at(.0, 0), at(.035, 0), .024, .027), .02], [cap(at(.035, .016), at(.075, .019), .018, .016), .018], [cap(at(.035, -.014), at(.072, -.019), .018, .015), .018]];
    [[.03, .074], [.0105, .084], [-.0095, .078], [-.028, .06]].forEach(([b, l], i) => { const a = at(.078 - Math.abs(b) * .25, b), k = add(a, mul(norm(add(add(d, mul(o, b * 5)), mul(dn, .06 + .08 * i))), l * .58)), e = add(k, mul(norm(add(add(d, mul(o, b * 3)), mul(dn, .42 + .16 * i))), l * .54)); hs.push([cap(a, k, .0105, .0095), .008], [cap(k, e, .0095, .0078), .005]); });
    const t0 = at(.02, .022), t1 = at(.055, .046), t2 = at(.088, .052); hs.push([cap(t0, t1, .014, .0115), .014], [cap(t1, t2, .0115, .009), .006]);
    ps.push([group(at(.07, 0), .1, hs), .02]); const c = v3.mix(S, Wr, .5); return group(c, Math.max(v3.len(sub(S, c)), v3.len(sub(E, c)), v3.len(sub(at(.15, 0), c))) + .075, ps);
  }
  const armL = arm([-.15, .014, -.092], [-.29, .131, .05], [-.375, .122, -.12], [-.22, -.22, -1], [1, .1, -.1]), armR = arm([.15, .014, -.092], [.28, .131, .075], [.4, .128, -.075], [.45, -.25, -1], [-1, .1, -.4]);
  const KN = [[-.07, -.012, -.545], [.125, -.027, -.585]];
  const legs = (() => { const one = ([x, y, z], hx) => { const a = cap([hx, -.17, -.25], [x, y - .012, z + .01], .07, .046), b = cap([x, y, z], [x * .8, -.42, z - .12], .05, .042), c = ell([x, y + .006, z + .014], [.037, .036, .062]); return (X, Y, Z) => sm(sm(a(X, Y, Z), b(X, Y, Z), .03), c(X, Y, Z), .045); }, L = one(KN[0], -.055), R = one(KN[1], .085); return (x, y, z) => Math.min(L(x, y, z), R(x, y, z)); })();
  // 头：往一边歪一点。里面的坐标 x 往画面右，y 朝天（脸的正面），z 往头顶
  const HO = [0, .19, .062], HA = .17, ca = Math.cos(HA), sa = Math.sin(HA), toH = (x, z) => [(x - HO[0]) * ca - (z - HO[2]) * sa, (x - HO[0]) * sa + (z - HO[2]) * ca], frH = (x, y, z) => [HO[0] + x * ca + z * sa, HO[1] + y, HO[2] - x * sa + z * ca];
  const hp = [[ell([0, 0, .03], [.086, .09, .1])], [ell([0, .012, -.024], [.068, .066, .06]), .05], [ell([0, .028, -.069], [.027, .034, .025]), .04], [ell([-.04, .046, -.025], [.026, .024, .028]), .03], [ell([.04, .046, -.025], [.026, .024, .028]), .03],
    [cap([0, .076, .012], [0, .09, -.014], .007, .0105), .018], [cap([-.0088, .08, -.018], [.0088, .08, -.018], .006, .006), .008], [cap([-.013, .069, -.0455], [.013, .069, -.0455], .0055, .0055), .012], [cap([-.009, .066, -.056], [.009, .066, -.056], .006, .006), .012]];
  const headH = (x, y, z) => { let m = hp[0][0](x, y, z); for (let i = 1; i < hp.length; i++) m = sm(m, hp[i][0](x, y, z), hp[i][1]); return m; };
  const ears = [cap([-.086, -.012, .012], [-.082, -.016, -.014], .015, .011), cap([.086, -.012, .012], [.082, -.016, -.014], .015, .011)];
  const smooth = (x, y, z) => sm(hp[0][0](x, y, z), hp[1][0](x, y, z), .05);
  const hairD = (x, y, z) => { const edge = .062 + .012 * Math.sin(x * 60 + 1) - 3.2 * x * x - (y < .03 ? (.03 - y) * 1.1 : 0); return Math.max(smooth(x, y, z) - .008 - .0022 * Math.sin(Math.atan2(x, z + .02) * 40), edge - z); };
  // 毛巾：贴着额头的一层薄布，折成两层，角垂下来
  const towelD = (x, y, z) => { const s = smooth(x, y, z), a = .16, X = x * Math.cos(a) + (z - .066) * Math.sin(a), Z = -x * Math.sin(a) + (z - .066) * Math.cos(a), w = .0022 * Math.sin(X * 95 + 1.3) * ss(.03, .09, Math.abs(X)), box = (hx, hz, ox, oz) => { const p = Math.abs(X - ox) - hx, q = Math.abs(Z - oz) - hz - .003 * Math.sin(X * 40); return hy(Math.max(p + .006, 0), Math.max(q + .006, 0)) - .006 + Math.min(0, Math.max(p, q)); }; if (y < -.03) return 9;
    const l = (d, t, b) => Math.max(Math.abs(s - d - w) - t, b); return Math.min(l(.013, .0045, box(.061, .033, 0, 0)), l(.0235, .0045, box(.058, .0285, .002, .004)), l(.033, .004, box(.028, .027, -.029, .005))); };
  const rbox = (x, y, z, a, b, c, r) => { const X = Math.abs(x) - a + r, Y = Math.abs(y) - b + r, Z = Math.abs(z) - c + r; return hy(Math.max(X, 0), Math.max(Y, 0), Math.max(Z, 0)) + Math.min(0, Math.max(X, Y, Z)) - r; };
  const bucket = (x, y, z) => { const r = hy(x - BKT[0], z - BKT[2]), h = y - BKT[1], R = BKT[3] - .01 + .1 * h; if (r > R + .08) return r - R - .03; return Math.min(Math.max(Math.abs(r - R) - .008, Math.abs(h - BKT[4] / 2) - BKT[4] / 2), hy(r - R - .01, (h - .078) * .7) - .007, Math.max(r - R, Math.abs(h - .036) - .036)); };
  const rims = (x, y, z) => Math.min(rbox(x - XL + .1, y + .05, z + 1.5, .1, RIM + .05, 1.5, .018), rbox(x, y + .05, z - RW / 2, 2, RIM + .05, RW / 2, .018));
  // m：0 木沿 1 桶 2 皮肤 3 头发 4 毛巾 5 地
  let mat = 0;
  let lite = 0;                                                                // 1：离人远，只算木头和桶
  function map(x, y, z) {
    let m = rims(x, y, z), b = bucket(x, y, z); mat = 0; if (b < m) { m = b; mat = 1; }
    b = y < -.01 || z > RW ? y - .03 : 9; if (z > RW && b < m) { m = b; mat = 5; } if (lite) return m;
    const h = hy(x - HO[0], y - HO[1], z - HO[2] - .02) - .15; let sk = torso(x, y, z), hr = 9, tw = 9;
    if (h < .04) { const [X, Z] = toH(x, z), Y = y - HO[1]; sk = sm(sk, headH(X, Y, Z), .02); sk = Math.min(sk, ears[0](X, Y, Z), ears[1](X, Y, Z)); hr = hairD(X, Y, Z); tw = towelD(X, Y, Z); } else sk = Math.min(sk, h);
    sk = sm(sk, x < 0 ? armL(x, y, z) : armR(x, y, z), .022); if (z < -.35) sk = Math.min(sk, legs(x, y, z)); if (sk < m) { m = sk; mat = 2; } if (hr < m) { m = hr; mat = 3; } if (tw < m) { m = tw; mat = 4; } return m;
  }
  const bank = x => { const p = (a, c, w, h) => h * Math.exp(-(((x - c) / w) ** 2)) + a; return [Math.max(p(.13, -.42, .15, .07), p(.14, -.05, .2, .04), p(.13, .4, .13, .08)) + .008 * ns(x * 14, 3), Math.max(p(.17, -.22, .1, .1), p(.2, .18, .12, .08), p(.17, .6, .2, .1)) + .008 * ns(x * 12, 8)]; };

  const T5 = {
    wood: [mx(K.black, K.skinSh, .07), mx(K.black, K.skinSh, .26), mx(K.clothSh, K.skinSh, .5), mx(K.skinSh, K.amber, .42), mx(K.amber, K.paper, .3)],
    stone: [K.black, mx(K.black, K.skinSh, .1), mx(K.water2, K.skinSh, .2), mx(K.clothSh, K.skinSh, .34), mx(K.bark, K.amber, .4)],
    skin: [mx(K.water, K.skinSh, .42), mx(K.clothSh, K.skinSh, .62), mx(K.skinSh, K.skin, .12), mx(K.skinSh, K.skin, .66), mx(K.skin, K.amber, .08), mx(K.skin, K.paper, .42)],
    hair: [K.water, mx(K.water, K.clothSh, .8), mx(K.clothSh, K.skinSh, .16), mx(K.clothSh, K.skinSh, .36), mx(K.bark, K.amber, .4)],
    towel: [mx(K.clothSh, K.skinSh, .5), mx(K.sh3, K.skinSh, .5), mx(K.sh2, K.skin, .42), mx(K.sh1, K.skin, .5), mx(K.paper, K.skin, .22), K.paper],
    snow: [K.eve2, K.eve, K.sh3, K.sh2, K.half],
  };
  const h2o = (x, y, z) => hy(x - HO[0], z - HO[2]) > .12;
  let room = null;
  function bakeRoom() {
    if (room) return room; const q = .75, w = W * q, h = H * q, c = canvas(w, h), x2d = c.getContext('2d'), im = x2d.createImageData(w, h), D = im.data, im2 = x2d.createImageData(w, h), D2 = im2.data, ID = new Uint8Array(w * h), e = V3.eye;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const d = ray3((i + .5) / q, (j + .5) / q), n = (j * w + i) * 4, gr = grn(i, j); let t = (e[1] - .32) / -d[1], X, Y, Z, hit = 0, col, who = 0;
      const tw = d[2] > 0 ? (WALL - e[2]) / d[2] : 99, tq = (e[1] - .1) / -d[1], ax = e[0] + d[0] * tq, az = e[2] + d[2] * tq, arms = ax > -.47 && ax < .52 && az > -.3 && az < .3, kn = az < -.47 && az > -.7 && ax > -.17 && ax < .22;
      if (!arms && !kn && ax > XL + .03 && az < -.04) { D[n + 3] = 0; continue; } lite = !(arms || kn);
      for (let k = 0; k < 60; k++) { X = e[0] + d[0] * t; Y = e[1] + d[1] * t; Z = e[2] + d[2] * t; if (t > tw || Y < -.002) break; const m = map(X, Y, Z); if (m < .0009) { hit = 1; break; } t += Math.max(m * .82, .0008); }
      if (t >= tw - .002) {
        const wx = e[0] + d[0] * tw, wy = e[1] + d[1] * tw, fr = wy < .1 || Math.abs(((wx + .3) % .5 + .5) % .5 - .25) > .234;
        ID[j * w + i] = fr ? 8 : 9; if (fr) col = step(.3 + .2 * ss(.05, .1, wy) + .1 * ns(wx * 3, wy * 60) - .12 * wx, T5.wood, gr);
        else { const [h1, h2] = bank(wx), a = h1 - wy, b = h2 - wy; col = a > 0 ? step(1 - a * 4 + .1 * fbm(wx * 9, wy * 9), T5.snow, gr) : b > 0 ? step(.62 - b * 4 + .1 * fbm(wx * 9 + 4, wy * 9), T5.snow, gr) : mx(K.night, K.eve2, .5 + .3 * ns(wx * 2, wy * 3)); }
      } else if (hit) {
        map(X, Y, Z); const id = mat; ID[j * w + i] = id + 2; who = id > 1 && id < 5; const E = id === 2 ? .0016 : .0022, N = id === 0 && Y > RIM - .0015 && Z > .02 ? [0, 1, 0] : norm([map(X + E, Y, Z) - map(X - E, Y, Z), map(X, Y + E, Z) - map(X, Y - E, Z), map(X, Y, Z + E) - map(X, Y, Z - E)]), L = sub(LAMP, [X, Y, Z]), r = v3.len(L), l = mul(L, 1 / r); let sh = 1, ao = 0;
        for (let k = 0, s = .01; k < 11 && s < .4; k++) { const m = map(X + l[0] * s, Y + l[1] * s, Z + l[2] * s); sh = Math.min(sh, m * 8 / s); if (sh < .02) break; s += Math.max(.014, m); } sh = clamp(sh);
        for (let k = 1; k < 4; k++) ao += Math.max(0, k * .02 - map(X + N[0] * k * .02, Y + N[1] * k * .02, Z + N[2] * k * .02)); ao = clamp(1 - ao * 9);
        const nl = Math.max(0, dot(N, l)), fall = 1.25 / (.35 + r * r); let I = (.1 + .9 * sh * nl * fall) * (.35 + .65 * ao); const hv = norm(sub(l, d)), sp = (p, b = 0) => Math.pow(Math.max(0, dot(b ? norm([N[0] + b * ns(X * 160, Z * 160), N[1], N[2] + b * ns(X * 160 + 9, Z * 160)]) : N, hv)), p) * sh;
        if (id === 2) {                                                        // 皮肤：受热发红，湿的地方一点高光
          const wrap = clamp((dot(N, l) + .25) / 1.25), S = (.2 + .12 * N[1] + .92 * (.14 + .86 * sh) * wrap * Math.min(1, fall * 1.05)) * (.5 + .5 * ao); col = step(S * 1.03, T5.skin, gr);
          const warm = ss(.4, .15, sh) * .16 + .14 * ss(-.03, -.16, Z) * ss(.0, .06, Y); col = mx(col, K.rose, warm); col = mx(col, K.paper, (h2o(X, Y, Z) ? .7 : .22) * ss(.35, .75, sp(95, .035) + gr * .12)); if (Y < .014) col = mx(col, mx(K.black, K.skinSh, .6), .22 * ss(.014, 0, Y));
        } else if (id === 3) { const [hx, hz] = toH(X, Z); col = step(.12 + I * .75 + .16 * ns(Math.atan2(hx, hz + .02) * 24, hz * 9) + .5 * sp(26), T5.hair, gr); }
        else if (id === 4) { const [hx, hz] = toH(X, Z), s = (.36 + 1.0 * (.3 + .7 * sh) * clamp((dot(N, l) + .2) / 1.2) * Math.min(1.1, fall)) * (.4 + .6 * ao); col = step(s + .04 * ns(hx * 420, hz * 60) + .04 * ns(hx * 60, hz * 420), T5.towel, gr); }
        else if (id === 1) {
          const a = Math.atan2(Z - BKT[2], X - BKT[0]), rr = hy(X - BKT[0], Z - BKT[2]), hh = Y - BKT[1];
          if (rr < BKT[3] - .012 && hh < .075 && N[1] > .9) col = mx(K.black, K.amber, .1 + .24 * ss(.045, .08, rr) + .3 * ss(.012, 0, Math.abs(rr - .045 - .006 * Math.sin(a * 3))) * ss(-.4, 1, Math.cos(a - 2.9)));
          else { const st = a / TAU * 15, ed = Math.abs(fract(st) - .5) * 2; I *= .88 + .2 * rnd(Math.floor(st), 4); if (ed > .93) I *= .55; I += .07 * ns(st * 9, hh * 14); col = Math.abs(hh - .078) < .01 && rr > BKT[3] - .002 ? step(I * .8, [K.black, K.clothSh, K.bark, K.skinSh, K.amber], gr) : step(I * 1.25, T5.wood, gr); }
        } else if (id === 0) {                                                 // 木沿：顺着长的木纹，几块板，湿的地方深而亮
          const back = Z > -.004, U = back ? X : Z, V = back ? Z : XL - X, pl = Math.floor(V / .125), wv = V + .012 * fbm(U * 1.3, V * 4 + pl * 9), wet = ss(-.05, .25, fbm(U * 3.2, V * 9 + 4) + .3 * ss(.06, 0, V) + .25 * ss(.2, .08, hy(X, Z - .09)));
          I = .07 + I * 1.18 * (.94 + .1 * rnd(pl, back ? 3 : 5)) + .06 * ns(U * 1.6 + pl * 13, wv * 170) + .03 * ns(U * 5 + pl * 3, wv * 420); if (Math.abs(V - pl * .125) < .0018 && pl > 0 && N[1] > .8) I *= .45; I *= 1 - .28 * wet; col = step(I, T5.wood, gr); col = mx(col, mx(K.amber, K.paper, .4), .5 * sp(60, .1) * wet); if (Y < RIM - .03) col = mx(col, K.water, .7 * ss(RIM - .02, 0, Y));
        } else col = step(I * .7 + .06 * fbm(X * 16, Z * 16), T5.stone, gr);
      } else { D[n + 3] = 0; continue; }
      D[n] = col[0]; D[n + 1] = col[1]; D[n + 2] = col[2]; D[n + 3] = 255; if (who) { D2[n] = col[0]; D2[n + 1] = col[1]; D2[n + 2] = col[2]; D2[n + 3] = 255; }
    }
    // 不同东西交界的地方和周围匀一匀，去掉锯齿
    for (const A of [D, D2]) { const S = A.slice(); for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) { const p = j * w + i, v = ID[p]; if (ID[p - 1] === v && ID[p + 1] === v && ID[p - w] === v && ID[p + w] === v) continue; let R = 0, G = 0, B = 0, a = 0, t = 0; for (let b = -1; b < 2; b++) for (let c = -1; c < 2; c++) { const q = (p + b * w + c) * 4, k = (b ? 1 : 2) * (c ? 1 : 2), al = S[q + 3] / 255 * k; R += S[q] * al; G += S[q + 1] * al; B += S[q + 2] * al; a += al; t += k; } if (a) { const n = p * 4; A[n] = R / a; A[n + 1] = G / a; A[n + 2] = B / a; A[n + 3] = 255 * a / t; } } }
    x2d.putImageData(im, 0, 0); const f = canvas(W, H), y = f.getContext('2d'); y.imageSmoothingQuality = 'high'; y.drawImage(c, 0, 0, W, H);
    const keep = g; g = y; strands(); g = keep; x2d.putImageData(im2, 0, 0); y.drawImage(c, 0, 0, W, H); return room = f;
  }

  // ---- 黑水和贴着水面的薄雾 ----
  const WS = .5, WW = W * WS, WH = H * WS, ND = 2048, DMAX = 2, MS = 12, MW = W / MS + 2, MH = H / MS + 2, TEXT = [210, 1360, 820, 260]; let wat = null;
  const body = (x, z) => { const p = Math.max(-.075, Math.min(.075, x)); return hy(x - p, z + .115) - .085; };
  const kneeD = (x, z) => Math.min(hy(x - KN[0][0], z - KN[0][2]), hy(x - KN[1][0], z - KN[1][2])) - .038;
  function bakeWater() {
    if (wat) return wat; const N = WW * WH, idx = []; for (let j = 0; j < WH; j++) for (let i = 0; i < WW; i++) { const d = ray3((i + .5) / WS, (j + .5) / WS), t = -V3.eye[1] / d[1], x = V3.eye[0] + d[0] * t, z = V3.eye[2] + d[2] * t; if (x > XL - .06 && z < .03) idx.push(j * WW + i, x, z); }
    const M = idx.length / 3, F = () => new Float32Array(M), o = {M, at: new Int32Array(M), br: F(), bg: F(), bb: F(), sr: F(), qx: F(), qz: F(), cx: F(), cz: F(), nx: F(), nz: F(), kx: F(), kz: F(), lx: F(), lz: F(), d3: new Uint16Array(M), d1: new Uint16Array(M), d2: new Uint16Array(M), m1: F(), m2: F(), fw: F(), fc: F(), mi: new Uint16Array(M), mg: F(), mk: F(), c: canvas(WW, WH)}, e = V3.eye;
    for (let k = 0; k < M; k++) {
      const n = idx[k * 3], x = idx[k * 3 + 1], z = idx[k * 3 + 2], i = n % WW, j = (n / WW) | 0, p = [x, 0, z], E = norm(sub(e, p)); o.at[k] = n;
      const need = L => { const v = sub(L, p), r = v3.len(v), a = add(E, mul(v, 1 / r)); return [-a[0] / a[1], -a[2] / a[1], r]; }, a = need(LAMP), b = need(WIN), lampy = 1 / (.5 + .8 * a[2] * a[2]), gr = grn(i, j);
      o.qx[k] = a[0]; o.qz[k] = a[1]; o.cx[k] = b[0]; o.cz[k] = b[1]; o.fw[k] = 1 / (.55 + .5 * a[2] * a[2]); o.fc[k] = 1 / (.6 + .4 * b[2] * b[2]);
      const wob = .012 * fbm(x * 3, z * 3), D1 = body(x, z), D2 = kneeD(x, z), G = (f, D) => { const u = (f(x + .006, z) - D) / .006, v = (f(x, z + .006) - D) / .006, r = hy(u, v) || 1; return [u / r, v / r]; }, g1 = G(body, D1), kn = i => { const a = x - KN[i][0], b = z - KN[i][2], r = hy(a, b) || 1; return [a / r, b / r, r - .038]; }, g2 = kn(0), g3 = kn(1);
      [o.nx[k], o.nz[k]] = g1; [o.kx[k], o.kz[k]] = g2; [o.lx[k], o.lz[k]] = g3; o.d3[k] = clamp((g3[2] + wob) / DMAX) * (ND - 1); o.d1[k] = clamp((D1 + wob) / DMAX) * (ND - 1); o.d2[k] = clamp((g2[2] + wob) / DMAX) * (ND - 1); o.m1[k] = fbm(x * 2.1, z * 3.3); o.m2[k] = fbm(x * 2.1 + 40, z * 3.3 + 9);
      // 贴着池壁的浅处透出茶色，越深越快黑下去
      const ed = -Math.log(Math.exp(-30 * (x - XL)) + Math.exp(30 * z)) / 30 + .05 * fbm(x * 5, z * 5), dep = .03 + 1.7 * Math.max(0, ed) + .12 * fbm(x * 7 + 3, z * 7); let s = clamp(Math.exp(-dep * 9) * lampy * (1 + .25 * ns(x * 30, z * 30)) + .05 * (1 + fbm(x * 1.5, z * 1.5)) * lampy + gr * .012);
      const tea = mx(K.water, mx(K.skinSh, K.amber, .4), .4); let col = s < .3 ? mx(mx(K.water, K.water2, .3), tea, ss(0, .3, s)) : mx(tea, K.amber, ss(.3, 1, s) * .8);
      // 水下的身体：光线再往下走，碰到多深就被茶色吃掉多少
      if ((z > -.42 && x > -.25 && x < .25) || D2 < .2) { const d = mul(E, -1); let t = 0, hit = 0; for (let q = 0; q < 26; q++) { const X = x + d[0] * t, Y = d[1] * t, Z = z + d[2] * t, m = Math.min(torso(X, Y, Z), armL(X, Y, Z), armR(X, Y, Z), legs(X, Y, Z)); if (m < .0015) { hit = 1; break; } t += Math.max(m * .9, .002); if (t > .3) break; }
        if (hit) { const X = x + d[0] * t, Y = d[1] * t, Z = z + d[2] * t, f = (a, b, c) => Math.min(sm(torso(a, b, c), armL(a, b, c), .03), legs(a, b, c)), v = norm([f(X + .004, Y, Z) - f(X - .004, Y, Z), f(X, Y + .004, Z) - f(X, Y - .004, Z), f(X, Y, Z + .004) - f(X, Y, Z - .004)]), li = clamp(.5 + .6 * dot(v, norm(sub(LAMP, p)))), dry = Math.max(0, -Y); col = mx(col, step(li * .52 + .04, T5.skin, gr), .88 * Math.exp(-dry * 32)); col = mx(col, mul(mx(K.skinSh, K.amber, .35), .55), .6 * ss(0, .05, dry) * Math.exp(-dry * 25)); } }
      o.br[k] = col[0]; o.bg[k] = col[1]; o.bb[k] = col[2];
      // 雾的格子：每个像素去旁边随机一点的地方取，边缘就散成颗粒
      const sx = i / WS, sy = j / WS, jx = sx + 20 * NT[(n * 13 + 5) & 65535], jy = sy + 12 * NT[(n * 29 + 11) & 65535]; o.mi[k] = clamp(Math.round(jy / MS), 0, MH - 1) * MW + clamp(Math.round(jx / MS), 0, MW - 1); o.mg[k] = .1 * gr;
      const [tx, ty, tw, th] = TEXT, out = hy(Math.max(0, tx - sx, sx - tx - tw), Math.max(0, ty - sy, sy - ty - th)); o.mk[k] = ss(.03, .16, Math.min(D1, D2 + .03, hy(x, z - clamp(z, -.55, -.12)) - .1)) * ss(10, 150, out);
    }
    o.im = o.c.getContext('2d').createImageData(WW, WH); return wat = o;
  }
  const T1 = new Float32Array(ND), T2 = new Float32Array(ND), EXPT = Float32Array.from({length: 1025}, (_, i) => i < 1024 ? Math.exp(-i / 128) : 0), MIST = new Float32Array(MW * MH); let mm = null;
  function mist(u) {
    if (!mm) { mm = {x: new Float32Array(MW * MH), z: new Float32Array(MW * MH)}; for (let j = 0; j < MH; j++) for (let i = 0; i < MW; i++) { const n = j * MW + i, d = ray3(i * MS, j * MS), t = -V3.eye[1] / d[1], x = V3.eye[0] + d[0] * t, z = V3.eye[2] + d[2] * t, D = Math.max(.0, Math.min(body(x, z), kneeD(x, z))), e = .01, D0 = body(x, z), gx = (body(x + e, z) - D0) / e, gz = (body(x, z + e) - D0) / e, p = .1 * Math.exp(-D / .16); mm.x[n] = x - gx * p; mm.z[n] = z - gz * p; } }
    for (let n = 0; n < MIST.length; n++) { const x = mm.x[n] - u * .035, z = mm.z[n], w = .16 * fbm(x * 2.2 + 3, z * 2.2 + u * .06, 2), a = fbm(x * 1.25 + w * 2 + 20.4, (z + w * .6) * 5.2 + 1.7, 3), b = fbm(x * 3.4 + w * 6 + 5, (z + w * .6) * 15 - u * .1, 2); MIST[n] = ss(-.02, .5, a + .3 * b) * (.75 + .6 * b); }
  }
  function water(u) {
    const o = bakeWater(), D = new Uint32Array(o.im.data.buffer), {M, at, br, bg, bb, qx, qz, cx, cz, nx, nz, kx, kz, lx, lz, d3, d1, d2, m1, m2, fw, fc, mi, mg, mk} = o; mist(u);
    const wave = (d, l, v, amp, dec, sh) => { const ph = d / (l + .03 * d) - u * v, pk = .35 + .65 * Math.pow(.5 + .5 * Math.cos((d - .2 * u) * TAU / .8 + sh), 1.2); return amp * Math.exp(-d / dec) * ss(0, .03, d) * pk * (Math.sin(ph * TAU) + .42 * Math.sin(2 * ph * TAU + .6) + .16 * Math.sin(3 * ph * TAU + 1.2)); };
    for (let i = 0; i < ND; i++) { const d = i / ND * DMAX; T1[i] = wave(d, .085, 1.3, .12, .4, .9); T2[i] = wave(d, .066, 1.5, .25, .34, 2.2); }
    const c1 = Math.cos(u * .9) * .06, c2 = Math.sin(u * .9) * .06, c3 = Math.cos(u * .7 + 2) * .06, c4 = Math.sin(u * .7 + 2) * .06, [ar, ag, ab] = mx(K.amber, K.paper, .12), [hr, hg, hb] = K.sh3, [fr, fg, fb] = mx(K.half, K.skin, .3);
    for (let k = 0; k < M; k++) {
      const v = 1 + 1.4 * m1[k], s1 = T1[d1[k]] * v, s2 = T2[d2[k]] * v, s3 = T2[d3[k]] * v * .45, wx = s1 * nx[k] + s2 * kx[k] + s3 * lx[k], wz = s1 * nz[k] + s2 * kz[k] + s3 * lz[k], sx = m1[k] * c1 + m2[k] * c2 - wx, sz = m2[k] * c3 + m1[k] * c4 - wz, x = sx - qx[k], z = sz - qz[k], a = x * x + z * z, x2 = sx - cx[k], z2 = sz - cz[k], b = x2 * x2 + z2 * z2, tl = -(wx * qx[k] + wz * qz[k]) - .015;
      const i1 = a * 28444, i2 = a * 3765, i3 = b * 4267; let w = (EXPT[i1 < 1024 ? i1 | 0 : 1024] * .7 + EXPT[i2 < 1024 ? i2 | 0 : 1024] * .3 + (tl > 0 ? tl < .062 ? tl * tl * 150 : .577 : 0)) * fw[k]; if (w > .9) w = .9; const c = EXPT[i3 < 1024 ? i3 | 0 : 1024] * .26 * fc[k];
      let r = br[k] + (ar - br[k]) * w + hr * c, q = bg[k] + (ag - bg[k]) * w + hg * c, l = bb[k] + (ab - bb[k]) * w + hb * c, f = MIST[mi[k]] * mk[k]; f = f > .03 ? f + mg[k] : 0;
      if (f > 0) { f = f > 1 ? .62 : f * .62; r += (fr - r) * f; q += (fg - q) * f; l += (fb - l) * f; }
      D[at[k]] = 0xff000000 | (l > 255 ? 255 : l) << 16 | (q > 255 ? 255 : q) << 8 | (r > 255 ? 255 : r);
    }
    o.c.getContext('2d').putImageData(o.im, 0, 0); g.drawImage(o.c, 0, 0, W, H);
  }

  // ---- 每帧画的细处 ----
  const path = (ps, c, wd) => { g.strokeStyle = c; g.lineCap = g.lineJoin = 'round'; g.lineWidth = wd; g.beginPath(); ps.forEach((p, i) => { const q = P3(p); i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); }); g.stroke(); };
  // 一根有粗细的发丝或线：两头尖，中间宽
  const lash = (ps, c, wd, sharp = 1) => { const q = ps.map(P3), n = q.length - 1, L = [], R = []; q.forEach((p, i) => { const a = q[Math.max(0, i - 1)], b = q[Math.min(n, i + 1)], l = hy(b[0] - a[0], b[1] - a[1]) || 1, w = wd / 2 * Math.pow(Math.sin(Math.PI * clamp(i / n * .94 + .03)), sharp * .7), nx = -(b[1] - a[1]) / l * w, ny = (b[0] - a[0]) / l * w; L.push([p[0] + nx, p[1] + ny]); R.unshift([p[0] - nx, p[1] - ny]); }); g.fillStyle = c; g.beginPath(); L.concat(R).forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.fill(); };
  const top = {}, faceY = (x, z) => { const k = Math.round(x * 2000) + '|' + Math.round(z * 2000); if (top[k]) return top[k]; let y = .16; for (let i = 0; i < 40; i++) { const m = headH(x, y, z); if (m < .0005) break; y -= m; } return top[k] = y; }, F = (x, z) => frH(x, faceY(x, z) + .001, z);
  const curve = (n, f) => Array.from({length: n + 1}, (_, i) => f(i / n)), px = () => P3(HO)[3];
  function strands() {                                                         // 湿头发散在木沿上：先铺一层，头盖在上面
    const all = []; for (let i = 0; i < 88; i++) { const a = (i * 37 % 88 + .5) / 88 * 2 - 1, r = NT[i * 11 + 3], q = NT[i * 7 + 1], lock = Math.round(a * 5.5) / 5.5, len = .052 + .016 * Math.cos(a * 1.4) + .011 * r + .012 * NT[Math.round(lock * 50 + 90)]; all.push([curve(14, t => { const th = lerp(a, lock, .5 * t) * 1.95 + (lock > 0 ? 1 : -1) * (.1 + .34 * Math.abs(lock)) * t * t + .07 * Math.sin(t * 5 + lock * 9) * t, R = .066 + len * t, p = frH(Math.sin(th) * R, 0, .03 + Math.cos(th) * R); p[1] = lerp(.18, RIM + .003, ss(0, .6, t)); return p; }), i, r]); }
    g.save(); g.translate(7, 5); for (const [p] of all) lash(p, css(K.water, .28), .024 * px(), 1.4); g.restore();                                       // 压在木头上的影子
    for (const [p, i, r] of all) lash(p, css(mx(K.clothSh, K.skinSh, i % 6 === 0 ? .36 : .04 + .1 * Math.abs(r))), (.0155 + .007 * Math.abs(r)) * px(), 1.4);
    for (const [p, i] of all) if (i % 5 === 1) lash(p.slice(3, 10).map(q => [q[0] - .001, q[1], q[2]]), css(mx(K.bark, K.amber, .45), .7), .0016 * px());
  }
  function face(u) {
    const k = px(), ink = css(mx(K.clothSh, K.skinSh, .16)), out = ss(1.5, 2.3, u) * ss(4.6, 3.3, u), br = ss(.2, 1.4, u) * (1 - out);
    for (const e of [-1, 1]) {                                                 // 脸颊热得发红：一粒一粒的，越往外越疏
      g.fillStyle = PAL.rose; for (let i = 0; i < 260; i++) { const a = rnd(i, e + 5) * TAU, r = Math.pow(rnd(i, e + 9), .8), q = P3(F(e * .046 + Math.cos(a) * r * .024, -.028 + Math.sin(a) * r * .017)); g.globalAlpha = .55 * (1 - r * .75); g.beginPath(); g.arc(q[0], q[1], 1.3 + 1.4 * rnd(i, 3), 0, TAU); g.fill(); } g.globalAlpha = 1;
      lash(curve(12, t => { const x = e * (.0165 + .032 * t); return F(x, .0035 - .0085 * Math.sin(Math.PI * clamp(t * .92 + .05)) - .002 * t); }), ink, .0042 * k, .7);      // 闭着的眼：往下弯
      for (let i = 0; i < 4; i++) { const t = .45 + i * .16, x = e * (.0165 + .032 * t), z = .0035 - .0085 * Math.sin(Math.PI * clamp(t * .92 + .05)) - .002 * t; path([F(x, z), F(x + e * (.0015 + .001 * i), z - .0042)], ink, .0014 * k); }
      lash(curve(8, t => F(e * (.019 + .028 * t), .0115 - .0022 * Math.sin(Math.PI * t))), css(mx(K.skinSh, K.clothSh, .2), .55), .0016 * k);   // 眼皮的折
      lash(curve(10, t => { const x = e * (.014 + .038 * t); return F(x, .0245 + .005 * br + .0055 * Math.sin(Math.PI * t * .75) - .007 * t * t); }), css(mx(K.clothSh, K.skinSh, .3)), .0052 * k, .8);
      path([F(e * .006, -.0235), F(e * .0085, -.0225)], css(mx(K.skinSh, K.clothSh, .35)), .0028 * k);
    }
    lash(curve(8, t => F(.0105 - .003 * t, .004 - .0225 * t)), css(mx(K.skinSh, K.clothSh, .15), .5), .0032 * k); lash(curve(8, t => F(-.0095 + .019 * t, -.0232 - .0022 * Math.sin(Math.PI * t))), css(mx(K.skinSh, K.clothSh, .2), .7), .0022 * k);
    // 嘴：呼气时松松地张开一点，嘴角往上化开
    const op = .0012 + .0034 * out, mo = curve(16, t => { const x = -.0125 + .025 * t; return F(x, -.0505 - .0035 * Math.sin(Math.PI * t) + .001 * out); }), lo = curve(16, t => { const x = .0125 - .025 * t; return F(x, -.0505 - (.0035 + op * 1.5) * Math.pow(Math.sin(Math.PI * t), .8)); });
    g.fillStyle = css(mx(K.clothSh, K.skinSh, .32)); g.beginPath(); mo.concat(lo).forEach((p, i) => { const q = P3(p); i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); }); g.fill();
    lash(mo, ink, .0024 * k, .5); lash(curve(8, t => F(-.01 + .02 * t, -.0605 - op - .002 * Math.sin(Math.PI * t))), css(mx(K.skinSh, K.rose, .3), .8), .0028 * k);
    for (const e of [-1, 1]) lash(curve(5, t => F(e * (.0125 + .0045 * t), -.0505 + .0036 * t)), ink, .002 * k);
    // 贴在鬓角、脸边的几缕湿发
    for (const [x, z, dx, dz, w] of [[-.066, .05, -.012, -.05, .0042], [-.058, .052, -.012, -.034, .003], [.066, .046, .013, -.052, .0044], [.058, .05, .015, -.03, .003], [.071, .03, .008, -.045, .0026]]) lash(curve(9, t => { const X = x + dx * t + .004 * Math.sin(t * 4), Z = z + dz * t, r = Math.min(.083, Math.abs(X)); return F(Math.sign(X) * r, Z); }), css(mx(K.clothSh, K.skinSh, .1)), w * k);
  }
  function snowing(u) {                                                        // 窗外飘着的雪，只在玻璃里看得见
    g.save(); g.beginPath(); for (const x of [-.8, -.3, .2]) [[x + .016, .1], [x + .484, .1], [x + .484, .9], [x + .016, .9]].forEach(([a, b], i) => { const q = P3([a, b, WALL]); i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); }); g.clip(); g.fillStyle = PAL.half;
    for (let i = 0; i < 60; i++) { const q = P3([-.7 + 1.4 * rnd(i, 1) + .015 * Math.sin(u * 1.4 + i), .12 + .5 * fract(rnd(i, 2) - u * (.12 + .06 * rnd(i, 3))), WALL + .02 + .1 * rnd(i, 4)]); g.globalAlpha = .5 + .45 * rnd(i, 5); g.beginPath(); g.ellipse(q[0], q[1], 1.8 + 2.4 * rnd(i, 6), 1.6 + 2 * rnd(i, 7), i, 0, TAU); g.fill(); } g.restore();
  }
  shot(2, {
    cam: () => VIEW.eye.map(v => v * 100),
    draw(u) {
      view3(VIEW); if (!wat) for (let i = 0; i < 12; i++) water(u + i * .1); water(u); const R = bakeRoom(); g.drawImage(R, 0, 0); snowing(u); face(u); paperGrain(.45);
    },
  });
})();
