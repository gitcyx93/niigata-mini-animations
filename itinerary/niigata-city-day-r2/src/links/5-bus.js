// ======== 5→6 坐巴士回苗场 ========
// 一台镜头：从居酒屋的窗里慢慢退到街对面，格子窗关严了，停在门口左边的巴士才整辆露出来，窗里坐着三位客人。车往右开，镜头跟着，
// 街灯和招牌往后滑，换成黑下来的雪田、远处几点灯，再到酒店；车停在第 6 镜的位置，镜头停在第 6 镜的机位。
// 往后退只有一次，从头退到尾，先快后慢；横着走全程跟车，不自己甩。车速最高约每小时 50 公里，所以这条路画得短。
// 坐标用第 0、6 镜的世界。居酒屋的门面立在 (D, 0, F)，用第 4 段的那一面。
(() => {
  const LEN = 5.1, TRIM = .6, F = 1330, D = -3400, GO = .95, STOP = 4.55;      // TRIM：车票一收镜头就动，第 5 镜尾巴上不动的那段剪掉；门面多深；窗的正中；车几秒起步、几秒停稳
  const S0 = () => SCN[0], mv = (s, a, b) => smoother((s - a) / (b - a));
  // 离门面多远：从 70（第 5 镜的机位）退到 1816（第 6 镜的机位）。按倍数退：门面在画面里缩小的快慢，就是看的人觉得的快慢。
  // 缩小的快慢从 0 升起来，匀一小段，再一直慢下来，到头正好是 0
  const back = (() => { const n = 560, v = s => smoother(s / .7) * Math.pow(1 - clamp((s - 1.1) / (LEN - 1.5)), 2.6), a = [0]; for (let i = 1; i <= n; i++) a.push(a[i - 1] + v((i - .5) / 100)); return s => { const x = clamp(s * 100, 0, n - 1), i = Math.floor(x); return 70 * Math.pow(1816 / 70, lerp(a[i], a[i + 1], x - i) / a[n]); }; })();
  // 车开了多远：慢慢起步，匀着开，慢慢停。速度积分成一张表
  const RUN = (() => { const n = 560, v = s => mv(s, GO, GO + 1.4) * (1 - mv(s, STOP - 1.8, STOP)), a = [0]; for (let i = 1; i <= n; i++) a.push(a[i - 1] + v((i - .5) / 100)); return s => { const x = clamp(s * 100, 0, n - 1), i = Math.floor(x); return lerp(a[i], a[i + 1], x - i) / a[n]; }; })();
  // 镜头自己横着走的快慢：也只有一次起、一次落，比车晚动、晚停
  const PAN = (() => { const n = 560, v = s => mv(s, 1.05, 2.45) * (1 - mv(s, 2.6, LEN)), a = [0]; for (let i = 1; i <= n; i++) a.push(a[i - 1] + v((i - .5) / 100)); return s => { const x = clamp(s * 100, 0, n - 1), i = Math.floor(x); return lerp(a[i], a[i + 1], x - i) / a[n]; }; })();
  const NOSE0 = D - 118, busX = s => lerp(NOSE0, S0().BUS.X, RUN(s));
  const eye = s => ({
    x: D * (1 - PAN(s)),      // 车先动，镜头再跟，整辆车都在画面里；车刹住的时候镜头慢慢赶上来
    y: 226 + 134 * mv(s, .9, 4.5),
    z: F - back(s)});

  // ---- 夜里的老街。白天的画法压成夜色，再把亮着的窗、门、灯笼点上 ----
  const dusk = a => { g.globalCompositeOperation = 'source-atop'; fR(-2000, -2000, 6000, 4000, `rgba(13,17,48,${a})`); g.globalCompositeOperation = 'source-over'; };
  function house(w, h, seed) {
    const {rr, bars} = LNK[0], mid = -h * .5, dx = seed % 2 ? w * .58 : w * .12, dw = w * .3, lx = seed % 2 ? w * .5 : w * .52, uh = h * .5 - 92, wood = '#24182a';
    LNK[0].house(w, h, seed); dusk(.62); roofK(-10, w + 10, mid + 20, 34, {seed: seed + 3, th: 17}); roofK(-16, w + 16, -h, 96, {seed, th: 30}); driftK(-6, w * .5, 0, 26, seed);
    if (seed % 3) { fR(28, -h + 44, w - 56, uh, seed % 3 === 1 ? '#c98d52' : '#8a5f48'); g.fillStyle = vg(-h + 44, -h + 44 + uh, 'rgba(70,34,40,.5)', 'rgba(255,214,140,.25)'); g.fillRect(28, -h + 44, w - 56, uh); bars(28, w - 30, -h + 44, -h + 44 + uh, 15, wood); fR(28, -h + 42 + uh / 2, w - 56, 4, wood); }
    fR(dx, mid + 106, dw, -mid - 106, '#e2a55c'); g.fillStyle = vg(mid + 106, 0, 'rgba(255,232,170,.35)', 'rgba(120,56,40,.45)'); g.fillRect(dx, mid + 106, dw, -mid - 106); for (const q of [0, .5, .98]) fR(dx + dw * q, mid + 42, 5, -mid - 42, wood);
    rr(lx, mid + 52, 24, 40, 7, '#ffdf9e'); fR(lx + 3, mid + 47, 18, 6, wood); fR(lx + 3, mid + 91, 18, 5, wood);
  }
  const lampX = (w, seed) => (seed % 2 ? w * .5 : w * .52) + 12;
  function farm(sd) { LNK[0].farm(sd); dusk(.6); roofK(-14, 434, -166, 150, {seed: sd, th: 40}); driftK(-40, 460, 6, 40, sd); for (const i of [1, 3]) { fR(24 + i * 80, -128, 52, 74, '#f0b566'); fR(24 + i * 80 + 25, -128, 3, 74, '#3a2a34'); } }
  // [左边 X, 宽, 檐高, 编号]：居酒屋左边一间，右边一条街，最后一间过去就是田
  const ROW = [[D - 578, 400, 480, 4], [D + 366, 340, 400, 1], [D + 736, 400, 480, 7]], END = D + 1150;
  // 墙脚的雪、路灯
  function lampPost() { fR(-4, -330, 8, 330, '#1b2040'); fP([[0, -330], [2, -352, 40, -350]], '#1b2040', 1, 6); fP([[22, -350], [58, -350], [64, -338], [16, -338]], '#1b2040'); fR(20, -338, 40, 6, '#fff0c8'); snowK(-6, 6, -330, 6, 2); snowK(18, 62, -350, 8, 4); }
  const LAMPS = [D + 345, D + 1145, D + 1845];

  let now = 0, clock = 0;
  const close = s => mv(s, .6, 1.4);                                      // 格子窗拉上了几成
  function izakaya() {
    const s = now, L = LNK[4], w = L.win, k = close(s);
    g.save(); if (F - CAM.z > 120) { g.beginPath(); g.rect(-W, SY(606, F), 3 * W, 4 * H); g.clip(); }
    const y = CAM.y; CAM.y += L.at.G;                                     // 第 4 段的街面在 G，门面里的高度都从那里量
    try { L.front({X: D, Y: L.at.G, Z: F, u: DUR[5] - TRIM + s, t: clock, away: mv(s, .1, .8), inside: k < .999}); } finally { CAM.y = y; }
    g.restore();
    // 两扇窗从两边往中间拉上，纸后面还亮着
    if (k > 0) hole(D - w.w, D + w.w, w.y0, w.y1 - 24, F, () => plane(F, () => { g.translate(D, 0); const hw = w.w, h = w.y1 - w.y0;
      for (const d of [-1, 1]) { g.save(); g.translate(d * (hw - 26) * (1 - k), 0); const x = d < 0 ? -hw : 0; fR(x, -w.y1, hw, h, '#472a20'); g.fillStyle = vg(-w.y1, -w.y0, '#f0b468', '#d98f4c'); g.fillRect(x + 4, -w.y1, hw - 8, h - 6); for (let i = 1; i < 7; i++) fR(x + i * hw / 7 - 1.2, -w.y1, 2.4, h, '#472a20'); for (let i = 1; i < 5; i++) fR(x, -w.y1 + i * h / 5, hw, 2.2, '#472a20'); g.restore(); } }));
    plane(F - 2, () => { g.translate(D, 0); S0().baked('izroof', -230, 390, -820, -560, 1, () => roofK(-186, 346, -596, 120, {seed: 4, th: 34})); });
  }
  function road() {
    const b = S0().baked, see = (a, z, Z) => SX(z, Z) > -80 && SX(a, Z) < W + 80;
    // 街后面更高的屋顶，田那头的杉和农家的灯
    if (see(D - 500, END, 2300)) plane(2300, () => { for (let i = 0; i < 3; i++) { g.save(); g.translate(D - 560 + i * 560, 0); b('nback' + i % 3, -40, 560, -900, 0, .5, () => { const h = 560 + 110 * (i % 3); fR(0, -h, 500, h, '#a9b3c4'); dusk(.72); for (let r = 0; r < 4; r++) for (let q = 0; q < 6; q++) fR(34 + q * 76, -h + 50 + r * 84, 44, 46, rnd(i * 7 + q, r + 3) < .3 ? '#d9a462' : '#1a2246'); snowK(-8, 508, -h, 24, i % 3); }); g.restore(); } });
    for (const [x, sd, Z] of [[END + 20, 1, 2500]]) if (see(x - 60, x + 560, Z)) { plane(Z, () => { g.translate(x, 0); b('nfarm' + sd, -60, 560, -430, 24, .7, () => farm(sd)); }); lit(x + 230, 90, Z, 260, [255, 178, 92], .3); }
    // 街上的房子
    if (see(D - 330, D + 480, F)) izakaya();
    for (const [x, w, h, sd] of ROW) if (see(x - 60, x + w + 60, F)) { plane(F, () => { g.translate(x, 0); b('nhouse' + sd + w, -40, w + 40, -h - 170, 24, 1.1, () => house(w, h, sd)); });
      lit(x + lampX(w, sd), h * .5 - 72, F, 120, [255, 180, 96], .5); gGlow(x + w * (sd % 2 ? .73 : .27), F - 60, 170, 70, [255, 170, 92], .4); }
    if (see(D - 700, END + 60, 1295)) plane(1295, () => { for (let n = 0; n < 3; n++) { g.save(); g.translate(D - 340 + n * 560, 0); b('nkerb', -290, 290, -60, 24, .8, () => driftK(-270, 270, 4, 36, 12)); g.restore(); } });
    // 路灯，过了街口还有一盏；再往后只有电线杆
    for (const X of LAMPS) if (see(X - 420, X + 420, 1290)) { plane(1290, () => { g.translate(X, 0); b('nlamp', -20, 80, -370, 10, 1.4, lampPost); }); lit(X + 40, 332, 1290, 190, [255, 214, 150], .62); gGlow(X + 40, 1230, 330, 130, [255, 200, 136], .42); }
    for (let X = -2320; X < -900; X += 700) if (see(X - 80, X + 780, 1290)) plane(1290, () => { g.translate(X, 0); b('pole', -60, 60, -470, 10, 1, () => poleK(0, 440)); g.translate(0, -440); if (X < -1000) wiresK(0, 700, 0, 26); });      // 到第 6 镜的画面左边为止，不伸进去
  }
  // 门面把整个画面都挡住了，天和山就不用画
  const walled = () => { const r = W / 2 / kZ(F); return CAM.x - r > D - 160 && CAM.x + r < D + 320 && CAM.y + (H / 2 + 200) / kZ(F) < 590; };

  link(5, {
    len: LEN, trim: TRIM, place: 3, quiet: [.45, 1.9],                        // 出窗时布帘上有字，地名先收起来
    cam: s => { if (s <= 0) { const c = SCN[5].cam(DUR[5], DUR[5]); return [D + c[0], c[1] + LNK[4].at.LIFT, F - LNK[4].at.ZI + c[2]]; } if (s >= LEN) return SCN[6].cam(0, DUR[6]); const e = eye(s); return [e.x, e.y, e.z]; },
    draw(s, t) {
      now = s; clock = t; g.save(); LNK[4].lens(1 - mv(s, .1, 2.3));
      if (F - CAM.z < 200) izakaya();
      else {
        const u = s - LEN, off = i => mv(s, STOP - .62 + i * .07, STOP - .2 + i * .07);      // 车快停稳时三位一起起身
        S0().stage({h: hourAt(t), t: t - T, busX: busX(s), people: s > STOP - 1.2 ? SCN[6].people(u, DUR[6], S0().BUS.X - busX(s)) : [], road, wall: walled(), plain: clamp(-CAM.x / 900), seats: 1, up: s > STOP - .62 ? off : null, spray: clamp((RUN(s + .02) - RUN(s - .02)) * 40), sink: 420 * (1 - mv(s, 2.4, 3.8))});
      }
      g.restore();
      const a = mv(s, 1.9, 3.9); if (a > 0) snowing(t - T, hourAt(t), {n: 80, a, lights: [[770, 1100, 330]]});
      SCN[5].shade(1 - smoother(s / 1.1));
    },
    busX, eye, RUN,
  });
})();
