// 第 3 镜：酒店里的天然黑汤。静帧：u = 2.6 秒
// 接近正上方往下看：人仰靠着池沿，后脑枕在木头上，一只小臂横搭在沿上，身子往右下斜进黑水里，只再露出两只膝盖顶。
// 池沿、窗、桶、露出水面的人是距离场，逐像素追光线烘焙一次。头型、五官、发色照 people.js 主角的尺寸，明暗也收成同样的三档。
// 水：每个像素先算好「水面要歪多少，才会把灯（或窗）照进眼睛」，水圈歪到那个角度的地方就亮。身体在水下多深，就被茶色吃掉多少。
// 薄雾：贴着水面的几片，边缘散成颗粒；绕开人，也绕开放字的地方
(() => {
  const {add, sub, mul, dot, norm} = v3;
  // 世界：木沿的里边是 z = 0，水面 y = 0，水往 z 负方向伸；x 向右
  const VIEW = {eye: [0, 2.6, -.44], at: [0, 0, -.355], fov: 36, roll: -7};
  const XL = -.405, RIM = .1, RW = .25, WALL = .31;
  const LAMP = [-1.05, .95, -.1], WIN = [.6, .8, WALL], BKT = [.375, RIM, .165, .08, .1];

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
  const group = (c, r, ps) => (x, y, z) => { const d = hy(x - c[0], y - c[1], z - c[2]) - r; if (d > .056) return d; let m = 9; for (const [f, k] of ps) m = m > 8 ? f(x, y, z) : sm(m, f(x, y, z), k); return m; };
  // 身子的走向：从头往右下
  const BD = norm([.4, 0, -.92]), BR = [-BD[2], 0, BD[0]], bod = (o, a, b, y) => [o[0] + BD[0] * a + BR[0] * b, y, o[2] + BD[2] * a + BR[2] * b];
  const HO = [-.135, .208, .072], NK = bod(HO, .165, 0, .012), SL = bod(HO, .2, -.125, -.041), SR = bod(HO, .185, .14, -.022);
  const shoulders = group([NK[0], 0, NK[2]], .24, [[cap(SL, SR, .05, .05)], [cap(bod(HO, .06, 0, .17), NK, .05, .055), .05], [cap(bod(HO, .12, -.03, .07), SL, .03, .034), .05], [cap(bod(HO, .12, .03, .07), SR, .03, .034), .05]]);
  // 搭在木沿上的那只胳膊：肘贴着木头，手指自然蜷着
  const EL = [.15, .1335, .052], WR = [.335, .125, .036], arm = (() => {
    const d = norm([.95, -.1, -.3]), o = norm([-.3, .25, -.95]), n = v3.cross(o, d), at = (a, b, c = 0) => add(WR, add(add(mul(d, a), mul(o, b)), mul(n, c))), up = n[1] > 0 ? 1 : -1, f = v3.mix(EL, WR, .3);
    const hs = [[cap(at(-.01, 0), at(.035, 0), .022, .026)], [cap(at(.03, .017), at(.072, .021, .002 * up), .019, .016), .02], [cap(at(.03, -.015), at(.066, -.021), .018, .0145), .02]];
    [[.029, .062, .22], [.0105, .071, .32], [-.0085, .067, .46], [-.0265, .053, .62]].forEach(([b, l, c], i) => { const a = at(.078 - Math.abs(b - .008) * .3, b, .004 * up), k = add(a, mul(norm(add(add(d, mul(o, b * 7)), mul(n, -.35 * c * up))), l * .52)), e = add(k, mul(norm(add(add(mul(d, 1 - .35 * c), mul(o, -.25 * c)), mul(n, -1.1 * c * up))), l * .48)); hs.push([cap(a, k, .0118, .0106), .007], [cap(k, e, .0106, .009), .004]); });
    hs.push([cap(at(.015, .02), at(.05, .043), .0145, .012), .014], [cap(at(.05, .043), at(.082, .046, -.012 * up), .012, .0095), .005]);
    return group(v3.mix(SR, WR, .55), .3, [[cap(SR, v3.mix(SR, EL, .55), .046, .042)], [cap(v3.mix(SR, EL, .55), EL, .042, .0345), .03], [cap(EL, f, .0345, .037), .03], [cap(f, WR, .037, .023), .03], [group(at(.06, 0), .1, hs), .02]]);
  })();
  // 膝盖：大腿和小腿折起来的那个角，上面一块扁扁的膝盖骨，两边各鼓一点。一高一低
  const KN = [[.11, -.02, -.52], [.25, -.008, -.475]];
  const knee = ([x, y, z], q) => { const th = bod([x, 0, z], -.2, q * .02, y - .2), shn = bod([x, 0, z], .05, 0, y - .2), k = [x, y, z]; return group(k, .09, [[cap(k, th, .036, .062)], [cap(k, shn, .032, .036), .02], [ell(bod(k, -.012, -.023, y + .004), [.024, .026, .026]), .014], [ell(bod(k, -.012, .023, y + .004), [.024, .026, .026]), .014], [ell(bod(k, .004, 0, y + .03), [.019, .0085, .022]), .012]]); };
  const k1 = knee(KN[0], -1), k2 = knee(KN[1], 1);
  // 头：尺寸照 people.js 的主角。里面的坐标 x 往画面右，y 朝天（脸的正面），z 往头顶
  const KH = 1.12, HA = -.3, ca = Math.cos(HA), sa = Math.sin(HA), toH = (x, z) => [((x - HO[0]) * ca - (z - HO[2]) * sa) / KH, ((x - HO[0]) * sa + (z - HO[2]) * ca) / KH], frH = (x, y, z) => [HO[0] + (x * ca + z * sa) * KH, HO[1] + y * KH, HO[2] + (z * ca - x * sa) * KH];
  const h1 = cap([-.012, .022, -.058], [.012, .022, -.058], .07, .07), h2 = cap([0, .1, -.03], [0, .112, -.036], .012, .015), smooth = (x, y, z) => sm(Math.sqrt(x * x + y * y + z * z) - .105, h1(x, y, z), .012), headH = (x, y, z) => sm(smooth(x, y, z), h2(x, y, z), .014);
  const ears = [cap([-.104, -.008, .008], [-.1, -.004, -.022], .017, .013), cap([.104, -.008, .008], [.1, -.004, -.022], .017, .013)];
  const hairD = (x, y, z) => { const edge = .067 - 3.6 * x * x - (y < .02 ? (.02 - y) * 1.5 : 0); return Math.max(Math.sqrt(x * x + y * y + (z - .006) * (z - .006)) - .1135, edge - z); };
  // 毛巾：贴着额头的一层布，折成三层，角垂下来
  const towelD = (x, y, z) => { if (y < 0) return 9; const s = Math.sqrt(x * x + y * y + z * z) - .105, X = x * .985 + (z - .072) * .17, Z = -x * .17 + (z - .072) * .985, w = .0016 * Math.sin(X * 80 + 1.3), box = (hx, hz, ox, oz) => { const p = Math.abs(X - ox) - hx, q = Math.abs(Z - oz) - hz - .002 * Math.sin(X * 45); return hy(Math.max(p + .006, 0), Math.max(q + .006, 0)) - .006 + Math.min(0, Math.max(p, q)); };
    const l = (d, t, b) => Math.max(Math.abs(s - d - w) - t, b); return Math.min(l(.013, .004, box(.066, .031, 0, 0)), l(.023, .004, box(.063, .0265, .001, .004)), l(.032, .0035, box(.031, .025, -.031, .005))); };
  const rbox = (x, y, z, a, b, c, r) => { const X = Math.abs(x) - a + r, Y = Math.abs(y) - b + r, Z = Math.abs(z) - c + r; return hy(Math.max(X, 0), Math.max(Y, 0), Math.max(Z, 0)) + Math.min(0, Math.max(X, Y, Z)) - r; };
  const bucket = (x, y, z) => { const r = hy(x - BKT[0], z - BKT[2]), h = y - BKT[1], R = BKT[3] - .01 + .1 * h; if (r > R + .08) return r - R - .03; return Math.min(Math.max(Math.abs(r - R) - .008, Math.abs(h - BKT[4] / 2) - BKT[4] / 2), hy(r - R - .01, (h - .078) * .7) - .007, Math.max(r - R, Math.abs(h - .036) - .036)); };
  const rims = (x, y, z) => Math.min(rbox(x - XL + .1, y + .05, z + 1.5, .1, RIM + .05, 1.5, .018), rbox(x, y + .05, z - RW / 2, 2, RIM + .05, RW / 2, .018));
  // mat：0 木沿 1 桶 2 皮肤 3 头发 4 毛巾 5 地
  let mat = 0;
  function woods(x, y, z) { let m = rims(x, y, z), b = bucket(x, y, z); mat = 0; if (b < m) { m = b; mat = 1; } if (z > RW - .02 && y - .03 < m) { m = y - .03; mat = 5; } return m; }
  function folk(x, y, z) {
    const h = hy(x - HO[0], y - HO[1], z - HO[2]) - .155; let m = sm(shoulders(x, y, z), arm(x, y, z), .025), hr = 9, tw = 9; mat = 2;
    if (h < .056) { const [X, Z] = toH(x, z), Y = (y - HO[1]) / KH; m = sm(m, headH(X, Y, Z) * KH, .014); m = Math.min(m, ears[0](X, Y, Z) * KH, ears[1](X, Y, Z) * KH); hr = hairD(X, Y, Z) * KH; tw = towelD(X, Y, Z) * KH; } else m = Math.min(m, h);
    if (z < -.2) m = Math.min(m, k1(x, y, z), k2(x, y, z)); if (hr < m) { m = hr; mat = 3; } if (tw < m) { m = tw; mat = 4; } return m;
  }
  const all = (x, y, z) => { const a = folk(x, y, z), i = mat, b = woods(x, y, z); if (a < b) { mat = i; return a; } return b; };
  const bank = x => { const p = (a, c, w, h) => h * Math.exp(-(((x - c) / w) ** 2)) + a; return [Math.max(p(.13, -.42, .15, .07), p(.14, -.05, .2, .04), p(.13, .4, .13, .08)) + .008 * ns(x * 14, 3), Math.max(p(.17, -.22, .1, .1), p(.2, .18, .12, .08), p(.17, .6, .2, .1)) + .008 * ns(x * 12, 8)]; };

  const T5 = {
    wood: [mx(K.black, K.skinSh, .07), mx(K.black, K.skinSh, .26), mx(K.clothSh, K.skinSh, .5), mx(K.skinSh, K.amber, .42), mx(K.amber, K.paper, .3)],
    stone: [K.black, mx(K.black, K.skinSh, .1), mx(K.water2, K.skinSh, .2), mx(K.clothSh, K.skinSh, .34), mx(K.bark, K.amber, .4)],
    skin: [mx(K.skinSh, K.clothSh, .5), mx(mx(K.skin, K.skinSh, .8), K.clothSh, .1), mx(K.skin, K.amber, .14), mx(K.skin, K.paper, .42)],
    hair: [mx(K.clothSh, K.skinSh, .03), mx(K.clothSh, K.skinSh, .24), mx(K.clothSh, K.skinSh, .36)],
    towel: [mx(K.sh3, K.skinSh, .4), mx(K.sh1, K.skin, .35), mx(K.paper, K.skin, .14)],
    snow: [K.eve2, K.eve, K.sh3, K.sh2, K.half],
  };
  // 收成几档：每一档是平的，交界处散成颗粒
  const flat = (v, cuts, cols, gr, w = .075) => { let i = 0; while (i < cuts.length && v > cuts[i] + gr * w) i++; return cols[i]; };
  const lightAt = (X, Y, Z, N, f, n) => { const L = sub(LAMP, [X, Y, Z]), r = v3.len(L), l = mul(L, 1 / r), nl = dot(N, l); let sh = nl > 0 ? 1 : 0, ao = 0; if (sh) for (let k = 0, s = .012; k < n && s < .42; k++) { const m = f(X + l[0] * s, Y + l[1] * s, Z + l[2] * s); sh = Math.min(sh, m * 9 / s); if (sh < .03) break; s += Math.max(.016, m); } for (let k = 1; k < 3; k++) ao += Math.max(0, k * .026 - f(X + N[0] * k * .026, Y + N[1] * k * .026, Z + N[2] * k * .026)); return {l, nl, sh: clamp(sh), ao: clamp(1 - ao * 11), fall: 1.25 / (.35 + r * r)}; };
  let room = null;
  // 不同东西交界的地方和周围匀一匀，去掉锯齿
  function soften(A, ID, w, h) { const S = A.slice(); for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) { const p = j * w + i, v = ID[p]; if (ID[p - 1] === v && ID[p + 1] === v && ID[p - w] === v && ID[p + w] === v) continue; let R = 0, G = 0, B = 0, a = 0; for (let b = -1; b < 2; b++) for (let c = -1; c < 2; c++) { const q = (p + b * w + c) * 4, al = S[q + 3] / 255 * (b ? 1 : 2) * (c ? 1 : 2); R += S[q] * al; G += S[q + 1] * al; B += S[q + 2] * al; a += al; } if (a) { const n = p * 4; A[n] = R / a; A[n + 1] = G / a; A[n + 2] = B / a; A[n + 3] = 255 * a / 16; } } }
  function bakeWood() {
    const q = .7, w = W * q, h = H * q, c = canvas(w, h), x2d = c.getContext('2d'), im = x2d.createImageData(w, h), D = im.data, ID = new Uint8Array(w * h), e = V3.eye;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const d = ray3((i + .5) / q, (j + .5) / q), n = (j * w + i) * 4, gr = grn(i, j), tw = d[2] > 0 ? (WALL - e[2]) / d[2] : 99, tq = (e[1] - RIM) / -d[1], ax = e[0] + d[0] * tq, az = e[2] + d[2] * tq; let t = (e[1] - .215) / -d[1], X, Y, Z, hit = 0, col;
      if (ax > XL + .03 && az < -.04) continue;
      if (hy(ax - BKT[0], az - BKT[2]) > .17) t = tq - .02;
      for (let k = 0; k < 50; k++) { X = e[0] + d[0] * t; Y = e[1] + d[1] * t; Z = e[2] + d[2] * t; if (t > tw || Y < -.002) break; const m = woods(X, Y, Z); if (m < .0009) { hit = 1; break; } t += Math.max(m, .0009); }
      if (t >= tw - .002) {
        const wx = e[0] + d[0] * tw, wy = e[1] + d[1] * tw, fr = wy < .1 || Math.abs(((wx + .3) % .5 + .5) % .5 - .25) > .234; ID[j * w + i] = fr ? 8 : 9;
        if (fr) col = step(.3 + .2 * ss(.05, .1, wy) + .1 * ns(wx * 3, wy * 60) - .12 * wx, T5.wood, gr);
        else { const [h1, h2] = bank(wx), a = h1 - wy, b = h2 - wy; col = a > 0 ? step(1 - a * 4 + .1 * fbm(wx * 9, wy * 9), T5.snow, gr) : b > 0 ? step(.62 - b * 4 + .1 * fbm(wx * 9 + 4, wy * 9), T5.snow, gr) : mx(K.night, K.eve2, .5 + .3 * ns(wx * 2, wy * 3)); }
      } else if (hit) {
        woods(X, Y, Z); const id = mat, E = .0022; ID[j * w + i] = id + 2; const N = id === 0 && Y > RIM - .0015 && Z > .02 ? [0, 1, 0] : norm([woods(X + E, Y, Z) - woods(X - E, Y, Z), woods(X, Y + E, Z) - woods(X, Y - E, Z), woods(X, Y, Z + E) - woods(X, Y, Z - E)]), near = X > -.38 && X < .56 && Z > -.03 && Z < .23, {l, nl, sh, ao, fall} = lightAt(X, Y, Z, N, near ? all : woods, near ? 11 : 6); let I = (.1 + .9 * sh * Math.max(0, nl) * fall) * (.35 + .65 * ao);
        if (id === 1) {
          const a = Math.atan2(Z - BKT[2], X - BKT[0]), rr = hy(X - BKT[0], Z - BKT[2]), hh = Y - BKT[1];
          if (rr < BKT[3] - .012 && hh < .075 && N[1] > .9) col = mx(K.black, K.amber, .1 + .2 * ss(.04, .075, rr) + .3 * ss(.012, 0, Math.abs(rr - .042 - .006 * Math.sin(a * 3))) * ss(-.4, 1, Math.cos(a - 2.9)));
          else { const st = a / TAU * 15, ed = Math.abs(fract(st) - .5) * 2; I *= .88 + .2 * rnd(Math.floor(st), 4); if (ed > .93) I *= .55; I += .07 * ns(st * 9, hh * 14); col = Math.abs(hh - .078) < .01 && rr > BKT[3] - .002 ? step(I * .8, [K.black, K.clothSh, K.bark, K.skinSh, K.amber], gr) : step(I * 1.4, T5.wood, gr); }
        } else if (id === 0) {                                                 // 木沿：顺着长的木纹，几块板，湿的地方深而亮
          const back = Z > -.004, U = back ? X : Z, Q = back ? Z : XL - X, pl = Math.floor(Q / .125), wv = Q + .012 * fbm(U * 1.3, Q * 4 + pl * 9), wet = ss(-.05, .25, fbm(U * 3.2, Q * 9 + 4) + .3 * ss(.06, 0, Q) + .25 * ss(.24, .12, hy(X - HO[0], Z - .09)));
          I = .07 + I * 1.18 * (.94 + .1 * rnd(pl, back ? 3 : 5)) + .06 * ns(U * 1.6 + pl * 13, wv * 170) + .03 * ns(U * 5 + pl * 3, wv * 420); if (Math.abs(Q - pl * .125) < .0018 && pl > 0 && N[1] > .8) I *= .45; I *= 1 - .28 * wet; col = step(I, T5.wood, gr); if (Y < RIM - .03) col = mx(col, K.water, .7 * ss(RIM - .02, 0, Y));
        } else col = step(I * .7 + .06 * fbm(X * 16, Z * 16), T5.stone, gr);
      } else continue;
      D[n] = col[0]; D[n + 1] = col[1]; D[n + 2] = col[2]; D[n + 3] = 255;
    }
    soften(D, ID, w, h); x2d.putImageData(im, 0, 0); return c;
  }
  // 人：只算露出水面的几块，原尺寸
  function bakeFolk(to, [x0, y0, x1, y1]) {
    x0 = Math.max(0, x0 | 0); y0 = Math.max(0, y0 | 0); const w = Math.min(W, x1 | 0) - x0, h = Math.min(H, y1 | 0) - y0, c = canvas(w, h), x2d = c.getContext('2d'), im = x2d.createImageData(w, h), D = im.data, ID = new Uint8Array(w * h), e = V3.eye, bw = Math.ceil(w / 8), bh = Math.ceil(h / 8), T0 = new Float32Array(bw * bh);
    // 先按 8×8 一格粗走一遍：碰不到的整格跳过，碰得到的从那里接着走
    for (let j = 0; j < bh; j++) for (let i = 0; i < bw; i++) { const d = ray3(x0 + i * 8 + 4, y0 + j * 8 + 4); let t = (e[1] - .37) / -d[1]; for (let k = 0; k < 40; k++) { const Y = e[1] + d[1] * t; if (Y < -.012) break; const m = folk(e[0] + d[0] * t, Y, e[2] + d[2] * t); if (m < .009) { T0[j * bw + i] = t; break; } t += m - .006; } }
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const t0 = T0[(j >> 3) * bw + (i >> 3)]; if (!t0) continue; const d = ray3(x0 + i + .5, y0 + j + .5), n = (j * w + i) * 4, gr = grn(x0 + i, y0 + j); let t = t0, X, Y, Z, hit = 0;
      for (let k = 0; k < 40; k++) { X = e[0] + d[0] * t; Y = e[1] + d[1] * t; Z = e[2] + d[2] * t; if (Y < 0 || Z > -.006 && Y < RIM) break; const m = folk(X, Y, Z); if (m < .0008) { hit = 1; break; } t += Math.max(m * .9, .0008); }
      if (!hit) continue; folk(X, Y, Z); const id = mat, E = .002; ID[j * w + i] = id; const N = norm([folk(X + E, Y, Z) - folk(X - E, Y, Z), folk(X, Y + E, Z) - folk(X, Y - E, Z), folk(X, Y, Z + E) - folk(X, Y, Z - E)]), {l, nl, sh, ao} = lightAt(X, Y, Z, N, folk, 11), [hx, hz] = toH(X, Z); let col;
      if (id === 2) { const v = Math.min(nl, sh * 1.1 - .12) - .12 * (1 - ao); col = flat(v, [-.24, .3], T5.skin, gr); if (Y < .012) col = mx(col, mx(K.water, K.skinSh, .5), .5 * ss(.012, 0, Y)); }
      else if (id === 3) col = flat(Math.min(nl, sh) + .1 * ns(Math.atan2(hx, hz) * 14, 3), [.3, .74], T5.hair, gr);
      else col = flat(Math.min(nl, sh * 1.2 - .2) * (.5 + .5 * ao) + .03 * ns(hx * 380, hz * 40) + .03 * ns(hx * 40, hz * 380), [.12, .4], T5.towel, gr);
      D[n] = col[0]; D[n + 1] = col[1]; D[n + 2] = col[2]; D[n + 3] = 255;
    }
    soften(D, ID, w, h); x2d.putImageData(im, 0, 0); to.drawImage(c, x0, y0);
  }
  function bakeRoom() {
    if (room) return room; const f = canvas(W, H), y = f.getContext('2d'), keep = g, box = (ps, m) => { const q = ps.map(P3), a = q.map(p => p[0]), b = q.map(p => p[1]); return [Math.min(...a) - m, Math.min(...b) - m, Math.max(...a) + m, Math.max(...b) + m]; };
    y.imageSmoothingQuality = 'high'; y.drawImage(bakeWood(), 0, 0, W, H); g = y; wetHair(); g = keep;
    { const a = box([HO, SL, SR], 205); a[3] -= 115; bakeFolk(y, a); } { const b = box([EL, WR, add(WR, [.13, 0, -.03])], 70), a = box([HO, SL, SR], 205); b[0] = a[2]; if (b[2] > b[0]) bakeFolk(y, b); } bakeFolk(y, box(KN, 75)); g = y; kneecap(); g = keep; return room = f;
  }

  // ---- 黑水和贴着水面的薄雾 ----
  const WS = .5, WW = W * WS, WH = H * WS, ND = 2048, DMAX = 2, MS = 12, MW = W / MS + 2, MH = H / MS + 2, TEXT = [210, 1360, 820, 260]; let wat = null;
  const body = (x, z) => { const p = clamp((x - SL[0]) * BR[0] + (z - SL[2]) * BR[2], 0, .284); return hy(x - SL[0] - BR[0] * p, z - SL[2] - BR[2] * p) - .035; };
  const kneeD = (x, z) => Math.min(hy(x - KN[0][0], z - KN[0][2]), hy(x - KN[1][0], z - KN[1][2])) - .03;
  function bakeWater() {
    if (wat) return wat; const N = WW * WH, idx = []; for (let j = 0; j < WH; j++) for (let i = 0; i < WW; i++) { const d = ray3((i + .5) / WS, (j + .5) / WS), t = -V3.eye[1] / d[1], x = V3.eye[0] + d[0] * t, z = V3.eye[2] + d[2] * t; if (x > XL - .06 && z < .03) idx.push(j * WW + i, x, z); }
    const M = idx.length / 3, F = () => new Float32Array(M), o = {M, at: new Int32Array(M), br: F(), bg: F(), bb: F(), sr: F(), qx: F(), qz: F(), cx: F(), cz: F(), nx: F(), nz: F(), kx: F(), kz: F(), lx: F(), lz: F(), d3: new Uint16Array(M), d1: new Uint16Array(M), d2: new Uint16Array(M), m1: F(), m2: F(), mb: F(), fw: F(), fc: F(), mi: new Uint16Array(M), mg: F(), mk: F(), c: canvas(WW, WH)}, e = V3.eye;
    for (let k = 0; k < M; k++) {
      const n = idx[k * 3], x = idx[k * 3 + 1], z = idx[k * 3 + 2], i = n % WW, j = (n / WW) | 0, p = [x, 0, z], E = norm(sub(e, p)); o.at[k] = n;
      const need = L => { const v = sub(L, p), r = v3.len(v), a = add(E, mul(v, 1 / r)); return [-a[0] / a[1], -a[2] / a[1], r]; }, a = need(LAMP), b = need(WIN), lampy = 1 / (.5 + .8 * a[2] * a[2]), gr = grn(i, j);
      o.qx[k] = a[0]; o.qz[k] = a[1]; o.cx[k] = b[0]; o.cz[k] = b[1]; o.fw[k] = 1 / (.55 + .5 * a[2] * a[2]); o.fc[k] = 1 / (.6 + .4 * b[2] * b[2]);
      const wob = .012 * fbm(x * 3, z * 3), D1 = body(x, z), D2 = kneeD(x, z), G = (f, D) => { const u = (f(x + .006, z) - D) / .006, v = (f(x, z + .006) - D) / .006, r = hy(u, v) || 1; return [u / r, v / r]; }, g1 = G(body, D1), kn = i => { const a = x - KN[i][0], b = z - KN[i][2], r = hy(a, b) || 1; return [a / r, b / r, r - .03]; }, g2 = kn(0), g3 = kn(1);
      [o.nx[k], o.nz[k]] = g1; [o.kx[k], o.kz[k]] = g2; [o.lx[k], o.lz[k]] = g3; o.d3[k] = clamp((g3[2] + wob) / DMAX) * (ND - 1); o.d1[k] = clamp((D1 + wob) / DMAX) * (ND - 1); o.d2[k] = clamp((g2[2] + wob) / DMAX) * (ND - 1); o.m1[k] = fbm(x * 2.1, z * 3.3); o.m2[k] = fbm(x * 2.1 + 40, z * 3.3 + 9); o.mb[k] = clamp(.95 + 1.5 * ns(x * 8, z * 8) + .5 * ns(x * 21, z * 21), .1, 1.5);
      // 贴着池壁的浅处透出茶色，越深越快黑下去
      const ed = -Math.log(Math.exp(-30 * (x - XL)) + Math.exp(30 * z)) / 30 + .05 * fbm(x * 5, z * 5), dep = .03 + 1.7 * Math.max(0, ed) + .12 * fbm(x * 7 + 3, z * 7); let s = clamp(Math.exp(-dep * 9) * lampy * (1 + .25 * ns(x * 30, z * 30)) + .05 * (1 + fbm(x * 1.5, z * 1.5)) * lampy + gr * .012);
      const tea = mx(K.water, mx(K.skinSh, K.amber, .4), .4); let col = s < .3 ? mx(mx(K.water, K.water2, .3), tea, ss(0, .3, s)) : mx(tea, K.amber, ss(.3, 1, s) * .8);
      // 水下的身体：光线再往下走，碰到多深就被茶色吃掉多少
      if (D1 < .06 || D2 < .05) { const d = mul(E, -1); let t = 0, hit = 0; for (let q = 0; q < 16; q++) { const m = folk(x + d[0] * t, d[1] * t, z + d[2] * t); if (m < .002) { hit = 1; break; } t += Math.max(m * .95, .004); if (t > .09) break; }
        if (hit) { const dry = -d[1] * t; col = mx(col, mx(K.skinSh, K.water, .3), (D2 < .06 ? .3 : .8) * Math.exp(-dry * 60) * (1 + .2 * gr)); col = mx(col, mul(mx(K.skinSh, K.amber, .35), .5), (D2 < .06 ? .22 : .5) * ss(0, .02, dry) * Math.exp(-dry * 34)); } }
      o.br[k] = col[0]; o.bg[k] = col[1]; o.bb[k] = col[2];
      // 雾的格子：每个像素去旁边随机一点的地方取，边缘就散成颗粒
      const sx = i / WS, sy = j / WS, jx = sx + 20 * NT[(n * 13 + 5) & 65535], jy = sy + 12 * NT[(n * 29 + 11) & 65535]; o.mi[k] = clamp(Math.round(jy / MS), 0, MH - 1) * MW + clamp(Math.round(jx / MS), 0, MW - 1); o.mg[k] = .1 * gr;
      const [tx, ty, tw, th] = TEXT, out = hy(Math.max(0, tx - sx, sx - tx - tw), Math.max(0, ty - sy, sy - ty - th)); o.mk[k] = ss(.03, .16, Math.min(D1, D2 + .03)) * ss(10, 150, out);
    }
    o.im = o.c.getContext('2d').createImageData(WW, WH); return wat = o;
  }
  const T1 = new Float32Array(ND), T2 = new Float32Array(ND), T3 = new Float32Array(ND), EXPT = Float32Array.from({length: 1025}, (_, i) => i < 1024 ? Math.exp(-i / 128) : 0), MIST = new Float32Array(MW * MH); let mm = null;
  function mist(u) {
    if (!mm) { mm = {x: new Float32Array(MW * MH), z: new Float32Array(MW * MH)}; for (let j = 0; j < MH; j++) for (let i = 0; i < MW; i++) { const n = j * MW + i, d = ray3(i * MS, j * MS), t = -V3.eye[1] / d[1], x = V3.eye[0] + d[0] * t, z = V3.eye[2] + d[2] * t, D = Math.max(.0, Math.min(body(x, z), kneeD(x, z))), e = .01, D0 = body(x, z), gx = (body(x + e, z) - D0) / e, gz = (body(x, z + e) - D0) / e, p = .1 * Math.exp(-D / .16); mm.x[n] = x - gx * p; mm.z[n] = z - gz * p; } }
    for (let n = 0; n < MIST.length; n++) { const x = mm.x[n] - u * .035, z = mm.z[n], w = .16 * fbm(x * 2.2 + 3, z * 2.2 + u * .06, 2), a = fbm(x * 1.25 + w * 2 + 20.4, (z + w * .6) * 5.2 + 1.7, 3), b = fbm(x * 3.4 + w * 6 + 5, (z + w * .6) * 15 - u * .1, 2); MIST[n] = ss(-.02, .5, a + .3 * b) * (.75 + .6 * b); }
  }
  function water(u) {
    const o = bakeWater(), D = new Uint32Array(o.im.data.buffer), {M, at, br, bg, bb, qx, qz, cx, cz, nx, nz, kx, kz, lx, lz, d3, d1, d2, m1, m2, mb, fw, fc, mi, mg, mk} = o; mist(u);
    // 三处各推各的圈，亮处各算各的再相加，所以两组圈会互相穿过去
    const wave = (d, l, v, amp, dec, sh) => { const ph = d / (l + .03 * d) - u * v, pk = .4 + .6 * Math.pow(.5 + .5 * Math.cos((d - .2 * u) * TAU / .8 + sh), 1.2), s = .5 + .5 * Math.sin(ph * TAU); return amp * Math.exp(-d / dec) * ss(0, .025, d) * pk * (1.4 * Math.pow(s, 12) - .22); };
    for (let i = 0; i < ND; i++) { const d = i / ND * DMAX; T1[i] = wave(d, .08, 1.1, .28, .4, .9); T2[i] = wave(d, .08, 1.1, .25, .28, 2.2); T3[i] = wave(d, .08, 1.1, .36, .2, .4); }
    const c1 = Math.cos(u * .9) * .06, c2 = Math.sin(u * .9) * .06, c3 = Math.cos(u * .7 + 2) * .06, c4 = Math.sin(u * .7 + 2) * .06, [ar, ag, ab] = mx(K.amber, K.paper, .12), [hr, hg, hb] = K.sh3, [fr, fg, fb] = mx(K.half, K.skin, .3);
    for (let k = 0; k < M; k++) {
      const bk = mb[k], s1 = T1[d1[k]] * (1 + 1.4 * m2[k]) * bk, s2 = T2[d2[k]] * (1 + 1.4 * m1[k]) * bk, s3 = T3[d3[k]] * (1 - 1.4 * m1[k]) * bk, wx = s1 * nx[k] + s2 * kx[k] + s3 * lx[k], wz = s1 * nz[k] + s2 * kz[k] + s3 * lz[k], sx = m1[k] * c1 + m2[k] * c2 - wx, sz = m2[k] * c3 + m1[k] * c4 - wz, x = sx - qx[k], z = sz - qz[k], a = x * x + z * z, x2 = sx - cx[k], z2 = sz - cz[k], b = x2 * x2 + z2 * z2, a1 = s1 * (.21 - nx[k] * qx[k] - nz[k] * qz[k]) - .028, a2 = s2 * (.21 - kx[k] * qx[k] - kz[k] * qz[k]) - .028, a3 = s3 * (.21 - lx[k] * qx[k] - lz[k] * qz[k]) - .028, tl = (a1 > 0 ? a1 : 0) + (a2 > 0 ? a2 : 0) + (a3 > 0 ? a3 : 0);
      const i1 = a * 28444, i2 = a * 3765, i3 = b * 4267; let w = (EXPT[i1 < 1024 ? i1 | 0 : 1024] * .7 + EXPT[i2 < 1024 ? i2 | 0 : 1024] * .15 + (tl < .05 ? tl * 15 : .75)) * fw[k]; if (w > .9) w = .9; const c = EXPT[i3 < 1024 ? i3 | 0 : 1024] * .26 * fc[k];
      let r = br[k] + (ar - br[k]) * w + hr * c, q = bg[k] + (ag - bg[k]) * w + hg * c, l = bb[k] + (ab - bb[k]) * w + hb * c, f = MIST[mi[k]] * mk[k]; f = f > .03 ? f + mg[k] : 0;
      if (f > 0) { f = f > 1 ? .52 : f * .52; r += (fr - r) * f; q += (fg - q) * f; l += (fb - l) * f; }
      D[at[k]] = 0xff000000 | (l > 255 ? 255 : l) << 16 | (q > 255 ? 255 : q) << 8 | (r > 255 ? 255 : r);
    }
    o.c.getContext('2d').putImageData(o.im, 0, 0); g.drawImage(o.c, 0, 0, W, H);
  }

  // ---- 每帧画的细处 ----
  const path = (ps, c, wd) => { g.strokeStyle = c; g.lineCap = g.lineJoin = 'round'; g.lineWidth = wd; g.beginPath(); ps.forEach((p, i) => { const q = P3(p); i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); }); g.stroke(); };
  // 一根有粗细的发丝或线：两头尖，中间宽
  const lash = (ps, c, wd, sharp = 1) => { const q = ps.map(P3), n = q.length - 1, L = [], R = []; q.forEach((p, i) => { const a = q[Math.max(0, i - 1)], b = q[Math.min(n, i + 1)], l = hy(b[0] - a[0], b[1] - a[1]) || 1, w = wd / 2 * Math.pow(Math.sin(Math.PI * clamp(i / n * .94 + .03)), sharp * .7), nx = -(b[1] - a[1]) / l * w, ny = (b[0] - a[0]) / l * w; L.push([p[0] + nx, p[1] + ny]); R.unshift([p[0] - nx, p[1] - ny]); }); g.fillStyle = c; g.beginPath(); L.concat(R).forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.fill(); };
  // 脸上一点（主角自己的坐标：x 右、z 往头顶，单位和 people.js 一样）在世界哪里
  const F = (x, z) => { const a = Math.sqrt(Math.max(0, .105 ** 2 - x * x - z * z)), b = .022 + Math.sqrt(Math.max(0, .0745 ** 2 - x * x - (z + .058) ** 2)); return frH(x, Math.max(a, z < -.02 ? b : 0) + .001, z); };
  const curve = (n, f) => Array.from({length: n + 1}, (_, i) => f(i / n)), px = () => P3(HO)[3] * KH;
  // 齐耳的短发湿透了，顺着往后贴，摊在木沿上：一整片，边上分成几绺
  function wetHair() {
    const at = (a, R) => { const p = frH(Math.sin(a) * R, 0, Math.cos(a) * R + .004); p[1] = RIM + .004 + .05 * ss(.14, .1, R); return p; }, edge = [], out = a => .147 + .024 * Math.cos(a * .95) - .02 * ss(1.35, 2.05, Math.abs(a));
    // 几个缺口：[角度, 深]，其余是一条顺的弧
    const nick = [[-1.62, .016], [-1.08, .01], [-.42, .017], [.2, .009], [.72, .016], [1.3, .011], [1.75, .014]]; for (let i = 0; i <= 160; i++) { const a = -2.05 + 4.1 * i / 160; let R = out(a) + .003 * Math.sin(a * 9 + 1); for (const [n, h] of nick) { const q = (a - n) * Math.sign(n), w = q < 0 ? .055 : .2; R -= h * Math.pow(clamp(1 - Math.abs(q) / w), 1.5); } edge.push(at(a, R)); } edge.push(at(2.1, .09)); edge.unshift(at(-2.1, .09));
    const fill = (c, dx = 0, dy = 0) => { g.fillStyle = c; g.beginPath(); edge.forEach((p, i) => { const q = P3(p); i ? g.lineTo(q[0] + dx, q[1] + dy) : g.moveTo(q[0] + dx, q[1] + dy); }); g.closePath(); g.fill(); };
    g.globalAlpha = .55; fill(PAL.water, 13, 5); g.globalAlpha = 1; fill(css(T5.hair[1]));
    // 顺着往后的发丝：从头皮往外，略往两边撇
    const lock = (a, da, r0, r1, c, w, al = 1) => lash(curve(12, t => at(a + da * t * t, lerp(r0, r1, t))), css(c, al), w * px(), 1);
    for (const [a, w] of [[-1.4, .012], [-.85, .02], [-.2, .014]]) lock(a, .1 * Math.sign(a), .1, out(a) - .006, T5.hair[2], w);
    for (const [n] of nick) lock(n - .1 * Math.sign(n), .1 * Math.sign(n), .1, out(n) - .008, T5.hair[0], .0065); for (let i = 0; i < 16; i++) { const a = -1.9 + 3.8 * (i + .5 + .3 * NT[i * 9]) / 16; lock(a, .13 * Math.sign(a), .1, out(a) - .012 - .014 * rnd(i, 2), T5.hair[0], .0028, .8); }
    for (const [a, da, l, w] of [[-1.75, -.16, .02, .006], [-1.2, -.2, .022, .005], [-.62, -.16, .018, .006], [-.12, .14, .02, .005], [.5, .2, .022, .006], [1.02, .2, .02, .005], [1.55, .17, .022, .006]]) lock(a, da * 2.2, .125, out(a) + l * .6, T5.hair[1], w + .001);
  }
  function face(u) {
    const k = px(), ink = css(mx(K.clothSh, K.skinSh, .12)), shd = css(mx(K.skinSh, K.clothSh, .12)), brow = css(T5.hair[1]), out = ss(1.5, 2.3, u) * ss(4.6, 3.3, u), br = ss(.2, 1.4, u) * (1 - out);
    for (const e of [-1, 1]) {
      g.fillStyle = PAL.rose; for (let i = 0; i < 300; i++) { const a = rnd(i, e + 5) * TAU, r = Math.pow(rnd(i, e + 9), .7), q = P3(F(e * .058 + Math.cos(a) * r * .023, -.037 + Math.sin(a) * r * .015)); g.globalAlpha = .6 * (1 - r * .6); g.fillRect(q[0], q[1], 2.4, 2.4); } g.globalAlpha = 1;     // 脸颊热得发红
      path(curve(10, t => { const x = -.0135 + .027 * t; return F(e * .038 + x, -.006 - .0068 * Math.sin(Math.PI * t) + .001); }), ink, .0044 * k);                              // 闭着的眼，往下弯
      path([F(e * (.038 + .0135), -.005), F(e * (.038 + .018), -.0025)], ink, .0032 * k);
      path(curve(8, t => { const x = -.015 + .03 * t; return F(e * .039 + x, .0235 + .0065 * br + .0045 * Math.sin(Math.PI * t) - (x * e > 0 ? .003 * t : 0)); }), brow, .0052 * k);
    }
    path(curve(8, t => F(-.0078 + .0156 * t, -.0455 - .004 * Math.sin(Math.PI * t))), shd, .0036 * k);
    // 嘴：微微张开呼气，嘴角松着往上
    const wd = .0135 - .002 * out, op = .0035 + .0105 * out, up = curve(14, t => F(-wd + 2 * wd * t, -.0735 - .0022 * Math.sin(Math.PI * t))), lo = curve(14, t => F(wd - 2 * wd * t, -.0735 - op * Math.pow(Math.sin(Math.PI * t), .5) - .001));
    g.fillStyle = css(mx(K.clothSh, K.skinSh, .3)); g.beginPath(); up.concat(lo).forEach((p, i) => { const q = P3(p); i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); }); g.fill(); path(up, ink, .003 * k); path(curve(6, t => F(-.007 + .014 * t, -.0795 - op)), shd, .0028 * k);
    // 水痕：额角一滴、肩上一道，全身就这两处高光
    const hi = css(mx(K.paper, K.skin, .15), .9); lash(curve(6, t => F(-.073 - .004 * Math.sin(t * 3), -.004 - .026 * t)), hi, .0052 * k, 1);
  }
  // 膝盖骨下面那道弯
  function kneecap() { for (const n of KN) { const k = P3(n)[3], c = [n[0], n[1] + .036, n[2]]; lash(curve(10, t => { const a = -.9 + 1.8 * t; return bod(c, .021 * Math.cos(a), .024 * Math.sin(a), n[1] + .034 - .006 * Math.abs(a)); }), css(T5.skin[1]), .0055 * k, 1); } }
  function snowing(u) {                                                        // 窗外飘着的雪，只在玻璃里看得见
    g.save(); g.beginPath(); for (const x of [-.8, -.3, .2]) [[x + .016, .1], [x + .484, .1], [x + .484, .9], [x + .016, .9]].forEach(([a, b], i) => { const q = P3([a, b, WALL]); i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); }); g.clip(); g.fillStyle = PAL.half;
    for (let i = 0; i < 60; i++) { const q = P3([-.7 + 1.4 * rnd(i, 1) + .015 * Math.sin(u * 1.4 + i), .12 + .5 * fract(rnd(i, 2) - u * (.12 + .06 * rnd(i, 3))), WALL + .02 + .1 * rnd(i, 4)]); g.globalAlpha = .5 + .45 * rnd(i, 5); g.beginPath(); g.ellipse(q[0], q[1], 1.8 + 2.4 * rnd(i, 6), 1.6 + 2 * rnd(i, 7), i, 0, TAU); g.fill(); } g.restore();
  }
  shot(2, {
    cam: () => VIEW.eye.map(v => v * 100),
    draw(u) {
      view3(VIEW); if (!wat) for (let i = 0; i < 7; i++) water(u + i * .1); water(u); const R = bakeRoom(); g.drawImage(R, 0, 0); snowing(u); face(u); paperGrain(.45);
    },
  });
})();
