// ======== 平面镜头（方案 A、C 用）：每张是一幅 1080×1920 的平面构图，镜头只做小幅的推和移 ========
const fig = (x, y, k, fn) => { g.save(); g.translate(x, y); g.scale(k, k); fn(); g.restore(); };
const layer = (cx, cy, s, dx, fn) => { g.save(); g.translate(cx + dx, cy); g.scale(s, s); g.translate(-cx, -cy); fn(); g.restore(); };   // 一层：绕 (cx,cy) 放大 s，横移 dx
const vgrad = (y0, y1, c0, c1) => { const q = g.createLinearGradient(0, y0, 0, y1); q.addColorStop(0, c0); q.addColorStop(1, c1); return q; };
const DANCE = 3.6;
// —— 古町·中景：座敷正面。金屏风前两位艺伎起舞，右边弹三味线，前景是客人的背影 ——
function shotZashiki(t, u) {
  const push = 1 + .07 * clamp(u / 4.5), dx = -8 + 16 * clamp(u / 4.5);
  layer(540, 1100, push, dx * .4, () => {
    fR(-80, 0, 1240, 660, '#2a211b'); g.fillStyle = vgrad(640, 1300, '#cbbd9c', '#d6caa9'); g.fillRect(-80, 640, 1240, 660);
    fR(-80, 610, 1240, 34, '#3a2c22'); for (let i = 0; i < 9; i++) fR(-60 + i * 150, 470, 6, 140, '#3f3027'); fR(-80, 462, 1240, 10, '#3f3027');
    // 左：壁龛，挂轴和花；右：纸拉门，白天的光
    fR(-80, 644, 214, 650, '#b3a583'); fR(134, 644, 16, 650, '#3a2c22'); fR(18, 690, 78, 360, '#efe7d2'); fR(30, 760, 54, 190, '#cdd3c6'); fP([[40, 930], [52, 860, 46, 800], [58, 840, 70, 790]], '#5d6b58', 1, 3); fR(12, 682, 90, 8, '#5a4636'); fR(12, 1050, 90, 8, '#5a4636');
    fig(70, 1296, 3, () => { fP([[-9, 0], [-11, -20, -6, -26], [6, -26], [11, -20, 9, 0]], '#4c5c68'); for (let i = 0; i < 5; i++) { fP([[0, -26], [-10 + i * 5, -52, -20 + i * 10, -70 - (i % 2) * 12]], '#4e3a2c', 1, 1.2); fC(-20 + i * 10, -72 - (i % 2) * 12, 4, i % 2 ? '#d9544a' : '#f3ebe4'); } });
    fR(912, 644, 248, 650, '#f6efdc'); for (let i = 0; i <= 4; i++) fR(912 + i * 58, 644, 6, 650, '#4a382b'); for (let j = 0; j <= 6; j++) fR(912, 644 + j * 106, 248, 6, '#4a382b'); fR(900, 644, 14, 650, '#3a2c22');
    glowAt([255, 246, 224], .3, 1000, 960, 520, 620);
    // 金屏风
    for (let i = 0; i < 6; i++) { g.fillStyle = vgrad(740, 1280, i % 2 ? '#d2a73c' : '#e3bc50', i % 2 ? '#c2952f' : '#d6ad42'); g.fillRect(176 + i * 119, 742 + (i % 2) * 5, 119, 536 - (i % 2) * 5); fR(176 + i * 119, 742, 3, 536, 'rgba(60,44,20,.5)'); }
    fR(170, 736, 726, 8, '#2a211b'); fR(170, 1274, 726, 8, '#2a211b'); fR(170, 736, 7, 546, '#2a211b'); fR(889, 736, 7, 546, '#2a211b');
    fP([[200, 1150], [330, 1010, 470, 1060], [600, 1100, 700, 960], [760, 880, 860, 900]], 'rgba(92,70,34,.6)', 1, 14);
    for (let i = 0; i < 11; i++) fE(250 + i * 58, 1010 - Math.sin(i * 1.3) * 70 + (i > 7 ? -90 : 0), 62, 20, 'rgba(74,104,66,.55)', -.12);
    // 榻榻米
    g.fillStyle = vgrad(1290, 1920, '#b7ae80', '#a59c70'); g.fillRect(-80, 1290, 1240, 700); fR(-80, 1288, 1240, 6, '#5d6748');
    for (const [x0, x1] of [[330, 250], [750, 830]]) fP([[x0, 1292], [x1, 1990]], '#6b7552', 1, 5); fR(-80, 1540, 1240, 5, '#6b7552');
    // 行灯、弹三味线的艺伎
    fig(232, 1330, 3, () => { fR(-15, -64, 30, 56, '#fff1cf'); fR(-17, -68, 34, 5, '#3a2c24'); fR(-17, -9, 34, 6, '#3a2c24'); fR(-12, -3, 4, 3, '#3a2c24'); fR(8, -3, 4, 3, '#3a2c24'); }); glowAt([255, 214, 150], .45, 232, 1220, 260);
    fig(812, 1392, 3.1, () => { fR(-46, -6, 92, 7, '#7a3540'); fP([[-34, -6], [-30, -40, -22, -62], [22, -62], [30, -40, 34, -6]], '#39405a'); fR(-23, -50, 46, 12, '#8a6a3a'); fP([[-10, -63], [10, -63], [0, -50]], '#f8f2ec'); g.save(); g.translate(0, 104); fHead('f', t, 7); g.restore();
      g.save(); g.translate(-2, -34); g.rotate(-.68); fR(-2, -84, 4, 90, '#5a3d26'); fR(-3.5, -90, 7, 8, '#3a2618'); g.restore(); fP([[-4, -46], [22, -46], [24, -22], [-2, -22]], '#efe6d2'); fP([[-24, -58], [-30, -44, -18, -70 + 0]], '#39405a', 1, 9); fE(-16, -72, 4, 3, '#f8f2ec');
      g.save(); g.translate(22, -36); g.rotate(.5 + Math.sin(t * 7.2) * .3); fP([[0, 0], [16, -3], [19, 3], [0, 3]], '#e9dfc9'); g.restore(); fP([[24, -58], [34, -44, 22, -36]], '#39405a', 1, 9); });
    // 两位艺伎
    const ph = t * TAU / DANCE;
    for (const [x, y, kim, obi, sd] of [[402, 1408, '#e6c35a', '#b23a32', 1], [672, 1420, '#9fc3d6', '#7a3550', 2]]) fig(x + Math.sin(ph + sd) * 26, y, 3.35, () => geikoFig(t, {kim, obi, seed: sd, sway: Math.sin(ph + sd * 1.3), lift: .5 + .5 * Math.sin(ph + sd * 2), fan: 1, fanTurn: .5 + .5 * Math.sin(ph * 2 + sd)}));
  });
  // 前景的客人（镜头推近时动得比后面多）
  layer(540, 1500, 1 + (push - 1) * 2.4, dx * 1.6, () => {
    const up = smoother(ramp(u, .8, 1.4));
    fig(170, 1990, 5.4, () => guestFig(t, {seed: 1, lean: -.02}));
    fig(545, 2050, 5.7, () => guestFig(t, {seed: 2, raise: Math.sin(t * 8.5) > .1 ? .36 : .3}));
    fig(905, 1990, 5.4, () => guestFig(t, {seed: 3, raise: up * .92, hold: r => { if (r > .5) { g.rotate(-.05); fR(-5, -19, 10, 19, '#1c1f28'); fR(-4, -18, 8, 17, '#d9c489'); fC(-1, -11, 1.6, '#e6c35a'); fC(2, -10, 1.4, '#9fc3d6'); } }}));
  });
}
// —— 古町·特写：扇子和侧过来的脸 ——
function shotFan(t, u) {
  const ph = t * TAU / DANCE, dx = -14 + 28 * clamp(u / 3);
  layer(540, 960, 1.03, dx * .3, () => { for (let i = 0; i < 4; i++) { g.fillStyle = vgrad(0, 1920, i % 2 ? '#d2a73c' : '#e3bc50', i % 2 ? '#b98c2c' : '#cfa43c'); g.fillRect(-90 + i * 330, 0, 330, 1920); fR(-90 + i * 330, 0, 5, 1920, 'rgba(60,44,20,.45)'); }
    fP([[-80, 1500], [300, 1100, 620, 1240], [900, 1340, 1180, 900]], 'rgba(92,70,34,.5)', 1, 40); for (let i = 0; i < 7; i++) fE(60 + i * 170, 1090 - Math.sin(i * 1.3) * 150, 170, 56, 'rgba(74,104,66,.45)', -.12); });
  layer(540, 960, 1.05, dx * .7, () => fig(1010 + Math.sin(ph + 2) * 40, 2260, 6.6, () => geikoFig(t, {kim: '#9fc3d6', obi: '#7a3550', seed: 2, sway: Math.sin(ph + 2.6), lift: .5 + .5 * Math.sin(ph + 4), fan: 1, fanTurn: .5 + .5 * Math.sin(ph * 2 + 2)})));
  layer(540, 960, 1.08, dx, () => fig(400 + Math.sin(ph + 1) * 46, 2420, 8.4, () => geikoFig(t, {kim: '#e6c35a', obi: '#b23a32', seed: 1, sway: Math.sin(ph + 1.3), lift: .5 + .5 * Math.sin(ph + 2), fan: 1, fanTurn: .5 + .5 * Math.sin(ph * 2 + 1)})));
  glowAt([255, 244, 214], .16, 900, 700, 900);
}
// —— 居酒屋·中景：隔着桌子看过去。对面两位、近处两位，后面是柜台和师傅 ——
function shotIzakaya(t, u) {
  const push = 1 + .08 * clamp(u / 4.5), kp = kpAt(t), warm = .9 + .1 * Math.sin(t * 2.3);
  layer(540, 1200, push, 0, () => {
    g.fillStyle = vgrad(0, 1500, '#2a1a12', '#6a4326'); g.fillRect(-80, 0, 1240, 1920);
    for (let i = 0; i < 9; i++) fR(-70 + i * 140, 560, 5, 760, 'rgba(30,18,10,.35)');
    fR(-80, 600, 1240, 26, '#24160f');
    // 红灯笼一排
    for (let i = 0; i < 5; i++) { const x = 120 + i * 210, sw = Math.sin(t * 1.2 + i) * 4; fR(x - 1.5 + sw * .3, 626, 3, 34, '#1c120c'); fE(x + sw, 720, 52, 64, '#c8402c'); fE(x + sw, 720, 30, 64, '#d9523a'); fR(x - 26 + sw, 654, 52, 9, '#1c120c'); fR(x - 22 + sw, 778, 44, 9, '#1c120c'); g.globalCompositeOperation = 'lighter'; glowAt([255, 140, 80], .5 * warm, x + sw, 720, 190); g.globalCompositeOperation = 'source-over'; }
    // 墙上的菜单条、酒瓶架
    for (let i = 0; i < 9; i++) { fR(70 + i * 58, 850, 44, 150, '#efe6d0'); for (let j = 0; j < 4; j++) fR(86 + i * 58, 868 + j * 28, 12, 18, 'rgba(50,36,26,.55)'); if (i % 3 === 0) fR(82 + i * 58, 972, 20, 14, '#c8402c'); }
    fR(620, 880, 440, 8, '#24160f'); fR(620, 1010, 440, 8, '#24160f');
    for (let r = 0; r < 2; r++) for (let i = 0; i < 9; i++) { const x = 640 + i * 46, y = 880 + r * 130, c = ['#3d5a3a', '#5a3a22', '#2f4a6a', '#6a5a2a', '#e8e2d2'][(i * 3 + r) % 5]; fR(x, y - 86, 26, 86, c); fR(x + 8, y - 112, 10, 28, c); fR(x + 2, y - 62, 22, 30, '#efe6d0'); }
    // 柜台里的师傅，锅里的热气
    fig(300, 1200, 4.2, () => { fP([[-27, 0], [-25, -52, -10, -58], [10, -58], [25, -52, 27, 0]], '#efeae0'); fP([[-10, -58], [10, -58], [0, -44]], '#d6b59c'); fC(0, -72, 12.5, '#d6b59c'); fP([[-12.5, -74], [-12, -86, 0, -86], [12, -86, 12.5, -74]], '#2b2624'); fR(-13, -80, 26, 5, '#f3f0e8'); fP([[22, -48], [38, -30, 30 + Math.sin(t * 5) * 3, -12]], '#e6e0d4', 1, 10); });
    fSteam(t, 420, 1180, 420, 120, 9, .34 * warm, 3); fSteam(t, 150, 1180, 360, 90, 7, .22, 9);
    fR(-80, 1196, 1240, 34, '#3a2416'); fR(-80, 1230, 1240, 300, '#4a2f1c'); fR(-80, 1196, 1240, 6, '#8a5a34');
    fig(520, 1196, 4, () => { fR(-30, -8, 60, 8, '#2b2422'); for (let i = 0; i < 5; i++) fR(-26 + i * 11, -12, 8, 4, ['#c8402c', '#e9e2d0', '#7fae6a', '#e0a05a', '#e9e2d0'][i]); }); fig(760, 1196, 4, () => { fR(-5, -22, 10, 22, '#e8e2d2'); fR(-2.5, -30, 5, 9, '#e8e2d2'); fR(12, -9, 8, 9, '#e8e2d2'); });
    // 吊灯和它照下来的一圈暖光
    fR(538, 600, 4, 500, '#1c120c'); fP([[490, 1140], [510, 1096, 540, 1094], [570, 1096, 590, 1140]], '#24160f'); g.globalCompositeOperation = 'lighter'; glowAt([255, 196, 120], .55 * warm, 540, 1160, 620, 560); glowAt([255, 220, 160], .5, 540, 1146, 110); g.globalCompositeOperation = 'source-over';
    // 对面的两位：举杯、碰、喝
    for (const [x, s, sd] of [[350, 1, 4], [730, -1, 6]]) fig(x, 1552, 5.6, () => { if (s < 0) g.scale(-1, 1); guestFig(t, {view: 'f', seed: sd, lean: kp.raise * .05, raise: kp.raise * (.78 + kp.drink * .16), hold: r => { g.rotate(-.5 * r + kp.drink * 1.0); g.translate(0, 2); mugFig(15, .8 - kp.drink * .25); }}); });
  });
  // 桌子和桌上的菜
  layer(540, 1500, 1 + (push - 1) * 1.6, 0, () => {
    fP([[90, 1530], [990, 1530], [1230, 1990], [-150, 1990]], '#8a5a34'); fP([[90, 1530], [990, 1530], [1000, 1548], [80, 1548]], '#a87242');
    for (let i = 0; i < 6; i++) fP([[150 + i * 160, 1548], [40 + i * 200, 1990]], 'rgba(60,36,18,.25)', 1, 3);
    g.globalCompositeOperation = 'lighter'; glowAt([255, 200, 130], .28 * warm, 540, 1640, 520, 200); g.globalCompositeOperation = 'source-over';
    fig(540, 1660, 6.2, () => { fR(-12, -3, 24, 5, '#3a3c44'); nabeFig(t); }); fSteam(t, 540, 1570, 520, 130, 12, .42 * warm, 5);
    fig(250, 1650, 6, () => { fE(0, -2, 24, 6, '#e9e4d8'); fE(0, -3, 20, 4.4, '#f6f2ea'); for (let i = 0; i < 5; i++) fE(-12 + i * 6, -4.5, 4.2, 2, i % 2 ? '#e0705a' : '#f0b8a8', .3); fE(15, -4, 3, 2, '#7fae6a'); });
    fig(820, 1640, 6, () => { fE(0, -2, 15, 4.4, '#34506a'); for (let i = 0; i < 8; i++) fE(-8 + (i % 4) * 5.5, -4 - Math.floor(i / 4) * 2, 3.4, 1.5, '#7fae6a', i); });
    fig(690, 1720, 6.4, () => { fP([[-4, 0], [-5.5, -9, -2.5, -15], [2.5, -15], [5.5, -9, 4, 0]], '#e9e4d8'); fR(-2.2, -18, 4.4, 4, '#e9e4d8'); fE(11, -2, 3.6, 2, '#e9e4d8'); fE(-12, -2, 3.6, 2, '#e9e4d8'); });
    fig(380, 1740, 6.4, () => { fE(0, -2, 9, 3, '#2b2422'); fE(0, -4, 7, 3.4, '#f6f2ea'); });
  });
  // 近处两位的背影，也举杯
  layer(540, 1700, 1 + (push - 1) * 2.6, 0, () => { for (const [x, s, sd] of [[150, 1, 8], [930, -1, 11]]) fig(x, 2140, 7, () => { if (s < 0) g.scale(-1, 1); guestFig(t, {seed: sd, lean: s * 0 + kp.raise * .04, raise: kp.raise * .8, hold: r => { g.rotate(.45 * r); mugFig(15, .8); }}); }); });
  if (kp.clink > 0) { g.globalCompositeOperation = 'lighter'; glowAt([255, 240, 200], .5 * kp.clink, 540, 1330, 150); g.globalCompositeOperation = 'source-over'; }
}
// —— 居酒屋·特写：几只杯子从四面伸过来碰在一起，下面是冒着热气的锅 ——
function shotKanpai(t, u) {
  const kp = kpAt(t), warm = .9 + .1 * Math.sin(t * 2.3);
  g.fillStyle = vgrad(0, 1920, '#3a2214', '#7a4a26'); g.fillRect(0, 0, W, H);
  g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 9; i++) glowAt(i % 3 ? [255, 150, 80] : [255, 210, 150], .22 + .1 * rnd(i, 3), 80 + rnd(i, 1) * 920 + Math.sin(t * .5 + i) * 10, 520 + rnd(i, 2) * 500, 110 + rnd(i, 4) * 120); g.globalCompositeOperation = 'source-over';
  // 桌面、锅、菜
  fP([[-40, 1560], [1120, 1560], [1120, 1920], [-40, 1920]], '#8a5a34'); fR(-40, 1560, 1160, 16, '#a87242');
  fig(540, 1830, 15, () => { fR(-13, -3, 26, 5, '#3a3c44'); nabeFig(t); }); fig(150, 1800, 12, () => { fE(0, -2, 24, 6, '#e9e4d8'); for (let i = 0; i < 5; i++) fE(-12 + i * 6, -4.5, 4.2, 2, i % 2 ? '#e0705a' : '#f0b8a8', .3); }); fig(960, 1790, 12, () => { fE(0, -2, 15, 4.4, '#34506a'); for (let i = 0; i < 8; i++) fE(-8 + (i % 4) * 5.5, -4 - Math.floor(i / 4) * 2, 3.4, 1.5, '#7fae6a', i); });
  fSteam(t, 540, 1620, 900, 240, 14, .4 * warm, 5);
  // 杯子：从四个方向举到中间
  const cx = 540, cy = 1080, far = 1 - kp.raise;
  [[-1, .9, 0, '#3b4050'], [1, .9, 1, '#454a58'], [-1, -.75, 2, '#4a4651'], [1, -.75, 3, '#34394a']].forEach(([sx, sy, i, coat]) => {
    const d = 150 + far * 760 - kp.clink * 26 + kp.drink * 240, x = cx + sx * d * .92 + sx * (i > 1 ? 40 : 0), y = cy + sy * d * .62 + (i > 1 ? -60 : 110), rot = sx * (.32 + kp.drink * .5) * (sy > 0 ? 1 : -1) * -1;
    fP([[x + sx * 1200, y + sy * 520 + 200], [x + sx * 420, y + sy * 180 + 120, x + sx * 60, y + 30]], coat, 1, 150); fE(x + sx * 44, y + 26, 54, 44, '#d6b59c');
    fig(x, y + 150, 21, () => { g.rotate(rot); if (sx < 0) g.scale(-1, 1); mugFig(15, .8 - kp.drink * .3); });
  });
  if (kp.clink > 0) { g.globalCompositeOperation = 'lighter'; glowAt([255, 244, 210], .75 * kp.clink, cx, cy + 40, 260); g.globalCompositeOperation = 'source-over'; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, r = 90 + (1 - kp.clink) * 190; fC(cx + Math.cos(a) * r, cy - 60 + Math.sin(a) * r * .7 + (1 - kp.clink) * 60, 7 * kp.clink + 2, '#fbf6ea'); } }
}
