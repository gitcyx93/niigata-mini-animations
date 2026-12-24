// ======== 酒藏 → 万代：离开柜台往右走，墙上开着一扇门，走出去就是信浓川边 ========
// 门洞里画的就是第 4 镜自己的世界。两边的坐标只差一个平移：酒藏的 (X, Y, Z) 就是河边的 (X + D[0], Y + D[1], Z + D[2])
(() => {
  const LEN = 2.4, TRIM = .45, A = [403, 141, 70], E = [600, 172, 300], RIVER = [0, -178, -240], TILT = -250;      // A 酒藏停稳的机位，E 出门后站定的地方，RIVER 第 4 镜的起点；TILT 酒藏那边的移轴
  const D = E.map((v, i) => RIVER[i] - v), sm = (s, a, b) => smoother((s - a) / (b - a));
  const Z = 227, Z1 = 251, XW = 520, X0 = 546, X1 = 654, HT = 206;                                      // 墙的里外两面；墙的左头；门洞的左右和高
  const CE = 516, TOP = 92, ZF = 184, ZB = 130;                                                       // 柜台到这里为止；台面的高度和前后沿
  const tiltAt = s => TILT * (1 - sm(s, 0, LEN * .9));
  const go = (s, a, b) => { const q = clamp((s - a) / (b - a)); return q * q * (6 - 8 * q + 3 * q * q); };      // 起步利落、收尾柔：三分之一处最快，后面一路慢下来
  const walk = s => [lerp(A[0], E[0], go(s, 0, 1.8)), lerp(A[1], E[1], go(s, .4, LEN)), lerp(A[2], E[2], go(s, .35, LEN))];
  const across = (x0, x1, st) => { const l = g.createLinearGradient(x0, 0, x1, 0); st.forEach(([p, c]) => l.addColorStop(p, c)); return l; };
  const wood = (x0, x1, y0, y1) => { g.fillStyle = across(x0, x1, [[0, '#4a3231'], [.5, '#7d563d'], [.85, '#a3754f'], [1, '#5a3d30']]); g.fillRect(x0, y0, x1 - x0, y1 - y0); };
  const P = (X, Y, z) => { const q = Math.max(z, CAM.z + 30); return [SX(X, q), SY(Y, q)]; };
  const trace = pts => { pts.forEach((p, i) => { const [x, y] = P(...p); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.closePath(); };

  function river(s, t) {
    const k = [CAM.x, CAM.y, CAM.z]; [CAM.x, CAM.y, CAM.z] = k.map((v, i) => v + D[i]);
    try {
      SCN[4].draw(s - LEN, CUT[5] - CUT[4] - (GAP[4] || 0), t);
      // 门口到河边的雪地：浅浅的起伏和一行走向河边的脚印。走到头时都已经在镜头脚下，画面里看不见
      CAM.y += 424;
      for (let i = 0; i < 12; i++) gEll(-260 + 620 * rnd(i, 41), -270 + 250 * rnd(i, 42), 60 + 50 * rnd(i, 43), 7, 'rgba(52,38,100,.16)');
      for (let i = 0; i < 11; i++) { const X = -96 + i * 5 + (i % 2 ? 9 : -9), z = -290 + i * 27; gEll(X, z, 5.2, 10, 'rgba(44,30,88,.42)'); gEll(X + 1.4, z + 3, 3.4, 6, 'rgba(255,190,190,.12)'); }
    } finally { [CAM.x, CAM.y, CAM.z] = k; }
  }
  // 门洞的厚度：两边、上面和门槛，都被外面的光照亮
  function reveal() {
    quad([[X0, 0, Z], [X0, HT, Z], [X0, HT, Z1], [X0, 0, Z1]], '#c98350'); quad([[X1, 0, Z], [X1, HT, Z], [X1, HT, Z1], [X1, 0, Z1]], '#a8643f');
    quad([[X0, HT, Z], [X1, HT, Z], [X1, HT, Z1], [X0, HT, Z1]], '#96573c'); quad([[X0, 0, Z], [X1, 0, Z], [X1, 0, Z1], [X0, 0, Z1]], '#e0a068');
    for (const x of [X0, X1]) quad([[x, 0, 236], [x, HT, 236], [x, HT, 241], [x, 0, 241]], '#7c4a34'); quad([[X0, HT, 236], [X1, HT, 236], [X1, HT, 241], [X0, HT, 241]], '#6b3f30');      // 拉门走的槽
  }
  function wall(s) {
    const near = sm(s, .1, 1.1);
    plane(Z, () => {
      g.beginPath(); g.rect(XW, -700, 460, 700); g.rect(X0, -HT, X1 - X0, HT); g.fillStyle = vg(-300, 0, '#4c3638', '#7a5647'); g.fill('evenodd');
      fR(XW, -30, X0 - XW, 30, '#4c3533'); fR(X1, -30, 300, 30, '#4c3533');
      wood(XW, XW + 14, -700, 0); wood(X0 - 11, X0, -HT, 0); wood(X1, X1 + 11, -HT, 0);
      g.fillStyle = vg(-HT - 15, -HT, '#8a6142', '#5a3d30'); g.fillRect(X0 - 22, -HT - 15, X1 - X0 + 44, 15);
      for (const x of [X0 - 1.6, X1]) fR(x, -HT, 1.6, HT, `rgba(255,196,124,${.35 + .5 * near})`); fR(X0, -HT - 1.4, X1 - X0, 1.4, `rgba(255,186,116,${.3 + .4 * near})`);
    });
  }
  function floor(s) {
    const near = sm(s, .1, 1.1), a = .3 + .45 * near;
    quad([[XW - 120, 0, Z], [980, 0, Z], [980, 0, 80], [XW - 120, 0, 80]], '#54434a');
    quad([[X0, 0, Z], [X1, 0, Z], [X1 - 40, 0, 80], [X0 - 60, 0, 80]], `rgba(255,160,88,${a})`);
  }
  let pin = null; const cam = s => (pin = pin || pinned(3, walk, [0, 0, 0], D.map(v => -v)))(s);
  link(3, {
    len: LEN, trim: TRIM, cam,                                    // 车票一收镜头就动，第 3 镜尾巴上不动的那段剪掉
    draw: (s, t) => {
      const k = tiltAt(s); g.translate(0, k);
      const edge = SX(XW, Z), clear = z => SX(X0, z) < 0 && SX(X1, z) > W && SY(HT, z) + k < 0 && SY(0, z) + k > H;      // 门框整个到了镜头外面
      if (CAM.z > Z - 32 || (clear(Z) && clear(Z1))) return river(s, t);
      floor(s);
      hole(X0, X1, 0, HT, Z, () => { river(s, t); }); reveal(); wall(s);
      const a = .24 * sm(s, .1, .8) * (1 - sm(s, .8, 1.35)), glow = () => { if (a > .004) lit((X0 + X1) / 2, 110, Z, 165, [255, 150, 84], a, 1.6); };      // 门外的光漫进来，照到门框、柜台的右头；走到门口就淡掉
      if (edge < 0 && SX(CE, ZF) < 0) return glow();
      // 柜台右头以外、布帘和地面露出来的一小块
      plane(Z, x0 => { g.fillStyle = '#1e3066'; g.fillRect(XW - 70, -172, 70, 158); });
      quad([[CE, 0, ZB], [CE, TOP, ZB], [CE, TOP, ZF], [CE, 0, ZF]], '#5a3d30');
      g.save(); g.beginPath(); g.rect(-20, -900, Math.max(0, edge + 20), H + 1800); trace([[0, TOP, ZF], [CE, TOP, ZF], [CE, TOP, ZB], [CE, -5, ZB], [0, -5, ZB]]); g.clip();
      g.beginPath(); g.rect(-9000, -9000, 20000, 20000); trace([[CE, TOP, ZF], [1100, TOP, ZF], [1100, TOP, ZB], [1100, -5, ZB], [CE, -5, ZB], [CE, TOP, ZB]]); g.clip('evenodd');
      g.save(); g.translate(0, -TILT); SCN[3].draw(CUT[4] - LEN - CUT[3] + s, CUT[4] - LEN - CUT[3], t); g.restore();
      fR(-20, -k - 20, W + 40, k - TILT + 20, 'rgba(34,24,44,.5)'); g.restore();      // 酒藏屋顶的暗处跟着移轴往下走，把上面空出来的一条补成一样暗
      glow();
    },
  });
})();
