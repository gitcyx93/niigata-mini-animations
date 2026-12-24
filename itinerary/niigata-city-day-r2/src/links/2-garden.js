// ======== 第 2 镜 → 第 3 镜：出庭园，进酒藏 ========
// 从缘侧走进庭园，从大松左边过去，越过矮矮的土墙；墙外一条街，对面就是酒藏，低头从布帘底下进去，里面是第 3 镜开头的高木桶。
// 全程一台镜头、一套坐标（斋藤家的）。酒藏的 (X, Y, Z) 就是斋藤家的 (X + DX, Y, Z + DZ)
(() => {
  const LEN = 4.2, TRIM = .35;                                            // TRIM：车票一收镜头就动，第 2 镜尾巴上不动的那段剪掉
  const DX = -340, ZT = 1175, ZW = 1200, ZF = 1430, DZ = ZF + 260;      // 酒藏的位置；墙里一排松、土墙、酒藏门面的深度
  const DW = 128, DH = 226, ZH = ZF - 84;                                  // 门的半宽、高；门口小披檐伸出来的边
  const seg = (s, a, b) => smoother((s - a) / (b - a));
  // ---- 走法 ----
  // 平面上的路先排好，再按走了多少路来定快慢：斜着绕过大松时也不会忽然变快。起步利落，早早开始收，一直柔到停
  const ease = (s, a, b) => { const q = clamp((s - a) / (b - a)); return q * q * (6 - 8 * q + 3 * q * q); };      // 进门后抬高：接着往前的势头，一路慢下来，不另起一次
  const xAt = z => DX * seg(z, -60, 900), Z1 = DZ - 55;
  const zOf = (() => {
    const N = 840, run = [0], way = [0], v = s => seg(s, 0, .95) * (1 - seg(s, 1.5, LEN + .1)); for (let i = 0; i < N; i++) { run.push(run[i] + v((i + .5) / N * LEN)); const a = lerp(-176, Z1, i / N), b = lerp(-176, Z1, (i + 1) / N); way.push(way[i] + Math.hypot(b - a, xAt(b) - xAt(a))); }
    const tab = run.map((q, i) => { const want = q / run[N] * way[N]; let a = 0, b = N; while (b - a > 1) { const m = (a + b) >> 1; way[m] <= want ? a = m : b = m; } return lerp(-176, Z1, (a + (want - way[a]) / (way[b] - way[a])) / N); });
    return s => { const q = clamp(s / LEN) * N, i = Math.min(N - 1, Math.floor(q)); return lerp(tab[i], tab[i + 1], q - i); };
  })();
  const when = z => { let a = 0, b = LEN; for (let i = 0; i < 30; i++) { const m = (a + b) / 2; zOf(m) < z ? a = m : b = m; } return a; };
  const tWall = when(ZW), tDoor = when(ZF);
  // 高低：平着走过庭园（微微抬 8 厘米，让开墙头的雪），到门口低一次头，进门以后慢慢抬起来看高桶
  const cam = s => { const z = zOf(s); return [xAt(z), 170 + 8 * seg(z, 100, 1000) - 38 * seg(s, tWall - .35, tDoor + .02) + 140 * ease(s, tDoor - .1, LEN), z]; };
  const drop = s => 60 * seg(s, tDoor - .3, LEN);                          // 第 3 镜开头整幅画往下移 60，路上慢慢移过去
  const at = (dx, dz, fn) => { const k = [CAM.x, CAM.z]; CAM.x -= dx; CAM.z -= dz; try { fn(); } finally { [CAM.x, CAM.z] = k; } };

  // ---- 烘焙：box = [x, 高, 宽, 高] 厘米；haze 是蒙在远处的那层天色，另存一张 ----
  const baked = {};
  function bake(key, [x, y, w, h], sc, fn, haze) {
    let c = baked[key]; if (!c) { c = baked[key] = document.createElement('canvas'); c.width = Math.ceil(w * sc); c.height = Math.ceil(h * sc); const o = g; g = c.getContext('2d'); g.scale(sc, sc); g.translate(-x, -y); fn(); if (haze) { g.globalCompositeOperation = 'source-in'; g.fillStyle = haze; g.fillRect(x, y, w, h); } g = o; }
    g.drawImage(c, x, y, w, h);
  }
  const HAZE = '#b4cbe6';
  // m 是最远时蒙多浓。远到底的时候用蒙好的一张，走近了才两张叠着、慢慢褪掉
  function far(key, Z, x0, box, sc, fn, m) {
    const a = m ? hz(Z, m) : 0; plane(Z, () => { g.translate(x0, 0);
      if (m && a > m - .002) return bake(key + 'm', box, sc, () => { fn(); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = m; g.fillStyle = HAZE; g.fillRect(...box); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; });
      bake(key, box, sc, fn); if (a > .01) { g.globalAlpha = a; bake(key + 'h', box, sc / 2, fn, HAZE); g.globalAlpha = 1; } });
  }

  // ---- 酒藏的门面：下半截焦杉板，上半截白灰墙，瓦顶压着雪 ----
  const EV = 346, RG = 452;
  function front(detail) {
    const x0 = -760, x1 = 560;
    g.fillStyle = vg(-EV, -180, '#cfd3dc', '#f3efe6'); g.fillRect(x0, -EV, x1 - x0, EV);
    fR(x0, -188, x1 - x0, 188, '#4b3630'); for (let x = x0; x < x1; x += 15) { fR(x, -188, 14, 188, `rgba(${rnd(x, 3) > .5 ? '120,84,62' : '34,22,24'},${.12 + .3 * rnd(x, 4)})`); fR(x + 13.6, -188, 1.4, 188, '#2c1f20'); }
    for (const y of [188, 96]) { fR(x0, -y - 4, x1 - x0, 8, '#33242a'); fR(x0, -y - 4, x1 - x0, 1.4, '#7a5a48'); }
    for (const x of [-740, -530, -342, -158, 147, 300, 450]) fR(x, -EV, 11, EV - 188, '#5a4138');
    fR(x0, -EV, x1 - x0, 12, '#4a352f'); g.fillStyle = vg(-EV + 12, -EV + 44, 'rgba(70,82,120,.5)', 'rgba(70,82,120,0)'); g.fillRect(x0, -EV + 12, x1 - x0, 32);      // 檐影
    for (const x of [-620, -430, -240, 330]) { fR(x - 6, -306, 82, 68, '#4a352f'); fR(x, -300, 70, 56, '#26202c'); for (let i = 0; i < 8; i++) fR(x + 3 + i * 8.6, -300, 4, 56, '#7d5b45'); fR(x - 8, -244, 86, 5, '#eef3fa'); }      // 虫笼窗
    for (const x of [-330, 190]) { fR(x - 5, -166, 126, 104, '#2c1f20'); fR(x, -161, 116, 94, '#d9a868'); g.fillStyle = vg(-161, -67, 'rgba(255,228,170,.5)', 'rgba(110,60,40,.45)'); g.fillRect(x, -161, 116, 94); for (let i = 0; i < 13; i++) fR(x + 2 + i * 9, -161, 4.4, 94, '#53392e'); fR(x, -116, 116, 4, '#53392e'); }      // 格子窗，屋里亮着灯
    if (detail) for (let i = 0; i < 260; i++) fR(lerp(-300, 300, rnd(i, 11)), -188 * rnd(i, 12), .7, 8 + 16 * rnd(i, 13), rnd(i, 14) > .5 ? 'rgba(160,118,88,.3)' : 'rgba(20,14,18,.35)');
    driftK(-560, -DW - 20, 4, 34, 3); driftK(DW + 20, 520, 4, 40, 8);
    // 门洞
    g.clearRect(-DW, -DH, DW * 2, DH + 6);
    for (const x of [-DW - 13, DW]) { fR(x, -DH - 12, 13, DH + 12, '#6d4a38'); fR(x, -DH - 12, 4, DH + 12, '#9a6d50'); fR(x + 10, -DH - 12, 3, DH + 12, '#3a2728'); } fR(-DW - 20, -DH - 14, DW * 2 + 40, 15, '#6d4a38'); fR(-DW - 20, -DH - 14, DW * 2 + 40, 3, '#a4775a');
  }
  const roof = () => roofK(-790, 590, -EV, RG - EV, {th: 26, seed: 4, eave: 12});
  // 门口的小披檐：薄薄一片瓦顶，雪压在上面
  function under() {
    quad([[DX - 205, 300, ZF], [DX + 205, 300, ZF], [DX + 205, 290, ZH], [DX - 205, 290, ZH]], '#3d2a26');
    for (let x = -196; x <= 196; x += 28) quad([[DX + x, 298, ZF], [DX + x + 7, 298, ZF], [DX + x + 7, 288, ZH], [DX + x, 288, ZH]], '#7c573f');
  }
  function canopy() {
    plane(ZH, () => { g.translate(DX, 0); const box = [-240, -370, 480, 110], fn = () => { roofK(-205, 205, -298, 26, {th: 24, seed: 9, eave: 9}); }, a = hz(ZF, .72); bake('canopy', box, 3, fn); if (a > .01) { g.globalAlpha = a; bake('canopyh', box, 1.5, fn, HAZE); g.globalAlpha = 1; } });
  }
  // 布帘：四幅，风从左边来，先鼓起来，中间两幅掀得高
  function noren(t, lift) {
    const Z = ZF - 5; plane(Z, () => { g.translate(DX, 0); const w = 60, top = 218, L = 70;
      fR(-DW - 6, -top - 3, DW * 2 + 12, 4, '#8a6144');
      for (let i = 0; i < 4; i++) { const x = -121 + i * 61, k = lift * [.55, 1, .92, .5][i], sw = 2.4 * Math.sin(t * 2.1 + i * 1.3) + 22 * k + 4 * k * Math.sin(t * 7 + i), len = L * (1 - .36 * k) - 1.5 * Math.sin(t * 1.7 + i), wv = 5 * k * Math.sin(t * 6 + i * 2);
        const P = [[x, -top], [x + w, -top], [x + w + sw * .3, -top + len * .5, x + w + sw, -top + len * (1 - .1 * k)], [x + w * .5 + sw, -top + len + 3 + wv, x + sw, -top + len + 2 * k], [x + sw * .3, -top + len * .5, x, -top]];
        fP(P, rg(x, x + w + sw, [[0, '#1b2b5c'], [.18, '#2f4a8c'], [.45, '#22386f'], [.7, '#33508f'], [1, '#182650']]));
        g.save(); g.clip(); fR(x - 10, -top + len * .56, w + 60, 5, 'rgba(236,240,246,.86)'); fR(x - 10, -top + len * .69, w + 60, 1.8, 'rgba(236,240,246,.8)'); g.restore();
        fP([[x + 10, -top - 4], [x + 18, -top - 4], [x + 18, -top + 1], [x + 10, -top + 1]], '#22386f'); fP([[x + 42, -top - 4], [x + 50, -top - 4], [x + 50, -top + 1], [x + 42, -top + 1]], '#22386f'); }
    });
  }
  const rg = (x0, x1, st) => { const q = g.createLinearGradient(x0, 0, x1, 0); st.forEach(([p, c]) => q.addColorStop(p, c)); return q; };
  // 土墙：黄土抹面，瓦顶，一道雪
  function wall() {
    g.fillStyle = vg(-122, 0, '#dcc39a', '#b4946c'); g.fillRect(-1500, -122, 3000, 126); for (let i = 0; i < 120; i++) fE(-1500 + 3000 * rnd(i, 21), -110 * rnd(i, 22), 14 + 30 * rnd(i, 23), 3 + 5 * rnd(i, 24), i % 2 ? 'rgba(255,240,206,.2)' : 'rgba(120,84,54,.14)');
    for (const y of [40, 78]) fR(-1500, -y, 3000, 2.2, 'rgba(255,246,226,.6)');
    fR(-1500, -134, 3000, 13, '#343844'); for (let x = -1500; x < 1500; x += 13) fC(x, -124, 4.2, '#4b505e');
    snowK(-1500, 1500, -133, 17, 5); driftK(-1500, 1500, 4, 30, 14);
  }
  // 从缘侧看，松林挡住对面的酒藏，只从一道缝里露出一点布帘；路正对着那道缝（x 约 -380 到 -300），走过去不碰枝叶。
  // [x, 高, 种子, 杉]。松半宽约 .73 倍高，杉约 .35 倍高
  const TREES = [[-1010, 440, 60, 1], [-860, 380, 61], [-690, 400, 62], [-538, 430, 63, 1], [-142, 430, 66, 1], [12, 400, 64], [200, 440, 67], [330, 400, 66, 1], [490, 400, 68], [640, 440, 64], [790, 410, 69, 1], [930, 420, 65]];
  const trees = () => TREES.forEach(([x, h, n, c]) => c ? cedarK(x, 0, h, n, '#2b5049') : pineK(x, 0, h, n));

  // 墙外的一切，由远到近。第 2 镜的庭园在坡和假山之间画它；路上接着用
  const hz = (Z, a) => a * smoother(ramp(Z - CAM.z, 420, 1300));
  let ready = false;
  function prepare() {                              // 近看的图也先烤好，走到跟前不顿
    ready = true; const o = g, c = document.createElement('canvas'), k = [CAM.x, CAM.y, CAM.z]; c.width = c.height = 8; g = c.getContext('2d');
    for (const z of [-176, 300, 1150]) { CAM.x = DX; CAM.y = 170; CAM.z = z; beyond(0); } g = o; [CAM.x, CAM.y, CAM.z] = k;
  }
  function beyond(t, o = {}) {
    if (!ready) prepare();
    const near = CAM.z > ZT - 420;
    if (near) { const y = SY(0, ZF); fR(0, y - 2, W, 2 * H, '#e9eff8'); quad([[-2600, 0, ZF - 40], [2000, 0, ZF - 40], [2000, 0, ZW + 34], [-2600, 0, ZW + 34]], '#8d93a3'); for (const z of [ZF - 85, ZF - 130, ZW + 70]) quad([[-2600, 0, z], [2000, 0, z], [2000, 0, z - 12], [-2600, 0, z - 12]], '#dfe6f1'); }
    if (near) inner(t, o); else plane(ZF + 1, () => fR(DX - DW, -DH, DW * 2, DH, '#2e2430'));
    if (ZF - CAM.z >= 30) {
      far('roof', ZF + 6, DX, [-840, -RG - 60, 1480, RG - EV + 100], 1, roof, .8);
      if (ZF - CAM.z > 330) far('front', ZF, DX, [-760, -EV, 1320, EV + 6], 1.2, () => front(false), .8); else far('front+', ZF, DX, [-330, -EV, 660, EV + 6], 3.6, () => front(true), 0);
      under(); if (ZH - CAM.z < 1500 && SCN[3].ball) { g.save(); g.beginPath(); g.rect(-10, SY(294, ZH), W + 20, 2 * H); g.clip(); at(DX, 0, () => SCN[3].ball(0, 258, ZH + 14, 21)); g.restore(); } noren(t, o.lift || 0); const a = hz(ZF, .76); if (a > .01) plane(ZF - 5, () => { const [r, q, b] = hex(HAZE), c = `rgba(${r},${q},${b},${a})`; fR(DX - DW, -DH, DW * 2, DH, c); g.globalAlpha = .75; fC(DX, -257, 23, c); g.globalAlpha = 1; }); canopy();
    }
    if (CAM.z < ZW) far('wall', ZW, 0, [-1500, -160, 3000, 166], 1.2, wall, .42);
    if (CAM.z < ZT) far('trees', ZT, 0, [-1330, -560, 2660, 570], 1, trees, .6);
  }
  const prints = () => { if (CAM.z < 1060) for (let i = 0; i < 14; i++) for (const e of [-1, 1]) { const z = 700 + i * 30 + e * 7; gEll(lerp(-262, DX, smoother(i / 13)) + e * 9, z, 6, 8, `rgba(150,176,212,${.55 * ramp(i, -1, 7)})`); } };      // 有人走过，留下一行脚印
  // 门里：第 3 镜的酒藏。外面亮，里面先是暗的，走近了才看清
  function inner(t, o) {
    const s = o.s || 0, d = ZF - CAM.z, draw = () => { at(DX, DZ, () => SCN[3].hall(s - LEN, t)); quad([[DX - DW, 0, ZF], [DX + DW, 0, ZF], [DX + DW * 1.5, 0, ZF + 290], [DX - DW * .7, 0, ZF + 290]], vg(SY(0, ZF + 290), SY(0, Math.max(ZF, CAM.z + 60)), 'rgba(196,212,240,0)', 'rgba(214,226,246,.2)')); const a = .5 * (1 - seg(s, tDoor - .35, tDoor + .35)); if (a > .004) fR(0, -200, W, H + 400, `rgba(26,18,34,${a})`); };
    d < 60 ? draw() : hole(DX - DW, DX + DW, 0, DH, ZF, draw);
  }

  link(2, {
    len: LEN, trim: TRIM, cam, beyond, prints, place: tDoor, quiet: [.6, tDoor + .15],
    draw: (s, t) => {
      g.translate(0, drop(s)); const o = {s, lift: seg(s, tWall - .45, tDoor - .12)};
      if (CAM.z < ZW - 30) return SCN[2].world(t - CUT[2], t, {snow: true, people: 1, beyond: o});
      SCN[2].sky(); beyond(t, o);
      if (ZF - CAM.z > 60) { g.save(); g.beginPath(); g.rect(-10, -100, W + 20, H + 200); g.rect(SX(DX - DW, ZF), SY(DH, ZF), DW * 2 * kZ(ZF), DH * kZ(ZF)); g.clip('evenodd'); snowing(t, hourAt(t), {n: 34, far: true}); g.restore(); }
    },
  });
})();
