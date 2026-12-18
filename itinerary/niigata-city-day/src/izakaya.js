// ======== 居酒屋，晚上，下着雪。和料亭在同一条街上，往右 12 米 ========
// 三位客人沿街走来，不停步，拉开玻璃门斜着走进去；镜头跟着贴近玻璃门，降到坐着的人的高度
const IZ = {X0: 1200, Z: 520, v: 110, tDoor: 19.0, slide0: 18.9, slide1: 19.45, shut0: 21.3, shut1: 21.9, door: [-90, 90, 0, 200]};
const WK = [{z: 442, seed: 2, hat: 0, bag: 0, s: 1}, {z: 456, seed: 4, hat: 1, bag: 1, s: .93}, {z: 434, seed: 1, hat: 0, bag: 0, s: 1.04}];
// 三位客人各自在哪（居酒屋自己的坐标）：一路侧面走，从拉开的左半扇门斜着进去，进去以后接着往右走到墙后面
function walkerAt(t, i) {
  const w = WK[i], d = IZ.v * (t - IZ.tDoor) - i * 68, p = pathAt([[-3000, w.z], [-76, w.z], [-42, 540], [260, 548]], d);
  return {x: p.x, z: p.z, dist: d, inside: p.z > IZ.Z, gone: p.z > IZ.Z && p.x > 135};
}
IZ.cross = WK.map((w, i) => IZ.tDoor + (i * 68 + Math.hypot(34, 540 - w.z) * (IZ.Z - w.z) / (540 - w.z)) / IZ.v);
const IC = {wall: '#1b1d25', wood: '#33261e', woodD: '#261c16', snow: '#aab6ce', snowSh: '#7f8cab', warm: [255, 196, 120]};
function redLantern(t, X, Y, s = 1, seed = 0) { const sw = Math.sin(t * 1.2 + seed) * 1.6; g.save(); g.translate(X, -Y); g.scale(s, s); fR(-.7 + sw * .3, 0, 1.4, 8, '#1c120c'); fE(sw, 34, 19, 25, '#c8402c'); fE(sw, 34, 11, 25, '#d9523a'); fE(sw, 34, 3.5, 25, '#e0644a'); fR(-10 + sw, 8, 20, 4, '#1c120c'); fR(-8.5 + sw, 57, 17, 4, '#1c120c'); g.restore(); }
// 店里：小上がり（架高的榻榻米）上一张矮桌，五个人围着一口锅
function izaInside(t, u) {
  const Z = IZ.Z, zb = 800, PF = 35, T0 = IZ.tDoor + 3.3, on = u > T0, kp = on ? kpAt(u - T0) : {k: 0, raise: 0, clink: 0, drink: 0}, burst = Math.exp(-Math.max(0, u - T0) * 1.1) * smoother(ramp(u, T0 - .1, T0 + .15)), warm = .9 + .1 * Math.sin(t * 2.3);
  plane(zb, () => {
    const q = g.createLinearGradient(0, -260, 0, 0); q.addColorStop(0, '#2a1a12'); q.addColorStop(1, '#6a4326'); g.fillStyle = q; g.fillRect(-420, -260, 840, 260);
    for (let i = 0; i < 12; i++) { const x = -250 + i * 22; fR(x, -150, 16, 52, '#efe6d0'); for (let j = 0; j < 3; j++) fR(x + 5.5, -144 + j * 13, 5, 9, 'rgba(50,36,26,.55)'); if (i % 3 === 0) fR(x + 4, -106, 8, 5, '#c8402c'); }    // 墙上的菜单条
    fR(40, -152, 230, 3.5, '#24160f'); fR(40, -100, 230, 3.5, '#24160f');
    for (let r = 0; r < 2; r++) for (let i = 0; i < 11; i++) { const x = 48 + i * 20, y = -152 + r * 52, c = ['#3d5a3a', '#5a3a22', '#2f4a6a', '#6a5a2a', '#e8e2d2'][(i * 3 + r) % 5]; fR(x, y - 34, 11, 34, c); fR(x + 3.4, y - 45, 4.2, 12, c); fR(x + 1, y - 25, 9, 12, '#efe6d0'); }                                    // 酒瓶
    for (let i = 0; i < 3; i++) redLantern(t, -200 + i * 120, 200, .8, i);
  });
  quad([[-420, 0, Z], [420, 0, Z], [420, 0, 556], [-420, 0, 556]], '#3b2c22');
  quad([[-420, PF, 556], [420, PF, 556], [420, PF, zb], [-420, PF, zb]], '#8d8056');
  plane(556, () => { B(-420, 0, 420, PF, '#573b26'); B(-420, PF - 4, 420, PF, '#7a5636'); });
  for (let i = 0; i < 3; i++) lit(-200 + i * 120, 172, zb, 70, [255, 140, 80], .42 * warm);
  // 吊灯
  plane(636, () => { B(-19, 190, -17, 260, '#1c120c'); fP([[-37, -176], [-29, -193, -18, -194], [-7, -193, 1, -176]], '#24160f'); });
  lit(-18, 150, 636, 250, IC.warm, .5 * warm); lit(-18, 172, 636, 44, [255, 226, 170], .6);
  // 对面的三位：举杯、碰、喝
  [[-78, 1, 4], [34, -1, 6]].forEach(([x, s, sd], i) => stand(x, PF, 680, () => { if (s < 0) g.scale(-1, 1); const r = kp.raise;
    guestFig(t, {view: 'f', seed: sd, lean: r * .05, raise: r * (.78 + kp.drink * .16), hold: q => { g.rotate(-.5 * q + kp.drink * 1.0); g.translate(0, 2); mugFig(15, .8 - kp.drink * .25); }}); }));
  // 矮桌、锅、菜
  quad([[-98, PF + 33, 612], [62, PF + 33, 612], [62, PF + 33, 658], [-98, PF + 33, 658]], '#9a6638');
  plane(612, () => { B(-98, PF + 28, 62, PF + 33, '#a87242'); B(-92, PF, -84, PF + 28, '#6a4426'); B(48, PF, 56, PF + 28, '#6a4426'); });
  stand(-44, PF + 33, 636, () => { fR(-12, -3, 24, 5, '#3a3c44'); if (on) { g.translate(0, -3); nabeFig(t); } });
  stand(-84, PF + 33, 626, () => { fE(0, -2, 17, 4, '#e9e4d8'); fE(0, -3, 14, 3, '#f6f2ea'); for (let i = 0; i < 5; i++) fE(-9 + i * 4.5, -4.2, 3.2, 1.6, i % 2 ? '#e0705a' : '#f0b8a8', .3); });
  stand(34, PF + 33, 628, () => { fE(0, -2, 13, 3.6, '#34506a'); for (let i = 0; i < 8; i++) fE(-7 + (i % 4) * 4.6, -3.6 - Math.floor(i / 4) * 1.8, 3, 1.3, '#7fae6a', i); });
  stand(8, PF + 33, 622, () => { fP([[-4, 0], [-5.5, -9, -2.5, -15], [2.5, -15], [5.5, -9, 4, 0]], '#e9e4d8'); fR(-2.2, -18, 4.4, 4, '#e9e4d8'); });
  if (on) plane(636, () => { g.translate(-44, -(PF + 48)); fSteam(t, 0, 0, 120, 30, 16, .8 * warm, 5); fSteam(t + 1.3, 0, 0, 84, 22, 9, .6, 12); for (let i = 0; i < 9; i++) fPuff((rnd(i, 91) - .5) * 70 * (1.4 - burst), -20 - (1 - burst) * 110 - rnd(i, 92) * 40, 26 + (1 - burst) * 46, .75 * burst); });   // 锅一上桌，掀盖的那一大团热气
  // 店员端着锅从里面走过来（越走越近），放到桌上
  { const k = smoother(ramp(u, T0 - 1.5, T0 - .15)), out = 1 - smoother(ramp(u, T0 + .1, T0 + 1.2)); if (k > 0 && out > 0) stand(lerp(150, 24, k) + (1 - out) * 150, PF, lerp(792, 716, k) + (1 - out) * 60, () => { g.translate(0, -Math.abs(Math.sin(k * 9)) * 1.6); guestFig(t, {view: 'f', sit: 0, seed: 3, coat: '#efeae0', acc: '#2f3a55', hair: '#2b2624', raise: on ? 0 : .5, hold: () => { g.rotate(.9); g.translate(-10, 6); nabeFig(t); }}); fR(-13, -168, 26, 5, '#f3f0e8'); }); }
  if (kp.clink > 0) lit(-18, PF + 104, 646, 46, [255, 240, 200], .5 * kp.clink);
  // 近处两位的背影
  [[-106, 1, 8], [72, -1, 11]].forEach(([x, s, sd]) => stand(x, PF, 592, () => { if (s < 0) g.scale(-1, 1); guestFig(t, {seed: sd, lean: kp.raise * .04, raise: kp.raise * .8, hold: q => { g.rotate(.45 * q); mugFig(15, .8); }}); }));
  // 刚进门的客人
  for (let i = 2; i >= 0; i--) { const q = walkerAt(t, i), w = WK[i]; if (!q.inside || q.gone) continue;
    stand(q.x, 0, q.z, () => { g.scale(w.s, w.s); guestSide(t, {seed: w.seed, ph: q.dist / 70 * Math.PI, hat: w.hat, bag: w.bag, breath: 0}); }); }
  // 玻璃门：两扇，左边那扇往右拉开。下半截蒙着水汽
  const o = smoother(ramp(u, IZ.slide0, IZ.slide1)) * (1 - smoother(ramp(u, IZ.shut0, IZ.shut1)));
  for (const s of [1, -1]) plane(Z + (s < 0 ? 3 : 6), () => { const xa = s < 0 ? -90 + o * 84 : 0;
    { const q = g.createLinearGradient(0, -84, 0, -35); q.addColorStop(0, 'rgba(255,244,226,0)'); q.addColorStop(1, 'rgba(255,244,226,.3)'); g.fillStyle = q; g.fillRect(xa + 4, -84, 82, 49); }
    B(xa + 4, 35, xa + 86, 196, 'rgba(255,226,180,.06)');
    B(xa, 0, xa + 90, 35, '#3d2c20'); B(xa + 6, 6, xa + 84, 29, '#33241a'); B(xa, 0, xa + 4.5, 200, '#3d2c20'); B(xa + 85.5, 0, xa + 90, 200, '#3d2c20'); B(xa, 195, xa + 90, 200, '#3d2c20');
    B(xa, 60, xa + 90, 62.5, '#3d2c20'); B(s < 0 ? xa + 78 : xa + 8, 70, s < 0 ? xa + 82 : xa + 12, 84, '#33241a'); });
  return o;
}
function drawIzakaya(t) {
  const u = t, Z = IZ.Z, [dx0, dx1, , dh] = IZ.door, warm = .9 + .1 * Math.sin(t * 2.3);
  let o = 0;
  plane(Z, (a, b) => {
    // 整面墙；左边是关了门的铺子。料亭的墙到 X = 640 为止，这边从那里接上
    B(-420, 0, 366, 560, IC.wall);
    B(366, 0, 550, 235, '#22252e');
    roofK(366, 550, -235, 44, {seed: 31, th: 17});
    B(-900, 0, -380, 232, '#22252e'); g.fillStyle = '#1b1e26'; for (let y = 8; y < 228; y += 11) g.fillRect(-880, -y - 4, 480, 2.2); B(-900, 232, -380, 262, '#2a2d37'); B(-906, 262, -374, 270, '#15171d'); snowRun(-910, -370, 270, 20, 2, IC.snowSh); B(-380, 0, -366, 306, '#15171d');
    B(-1500, 0, -920, 250, '#20222b'); B(-1380, 0, -1290, 205, '#2b2620'); B(-1180, 90, -980, 190, '#3a3226'); B(-1180, 138, -980, 141, '#20222b'); B(-1082, 90, -1079, 190, '#20222b');
    // 居酒屋：木板墙
    B(-366, 0, 366, 306, IC.wood); g.fillStyle = IC.woodD; for (let x = Math.max(-366, Math.floor(a / 16) * 16); x < Math.min(366, b); x += 16) g.fillRect(x, -306, 1.2, 306);
    B(-366, 0, 366, 12, '#4a4c52');
    // 窗：格子后面是毛玻璃，映着里面的人影
    B(-326, 82, -116, 194, '#f0c684'); { const q = g.createLinearGradient(0, -194, 0, -82); q.addColorStop(0, 'rgba(120,60,20,.35)'); q.addColorStop(1, 'rgba(255,240,210,.25)'); g.fillStyle = q; g.fillRect(-326, -194, 210, 112); }
    for (let i = 0; i < 4; i++) { const x = -296 + i * 50 + Math.sin(t * .7 + i * 2) * 3, hh = 124 + (i % 2) * 9; fE(x, -hh, 12, 14, 'rgba(70,40,20,.42)'); fP([[x - 24, -82], [x - 22, -hh + 18, x, -hh + 14], [x + 22, -hh + 18, x + 24, -82]], 'rgba(70,40,20,.42)'); }
    g.fillStyle = '#2c1f17'; for (let x = -326; x <= -118; x += 13) g.fillRect(x, -194, 2.6, 112); B(-332, 76, -110, 84, '#2c1f17'); B(-332, 192, -110, 200, '#2c1f17'); B(-326, 136, -116, 139, '#2c1f17');
    snowRun(-330, -112, 84, 7, 6, IC.snow); for (let i = 0; i < 3; i++) redLantern(t, -292 + i * 70, 258, .62, i + 2);
    // 门框、门上的横板、庇
    B(dx0 - 12, 0, dx0, 212, IC.woodD); B(dx1, 0, dx1 + 12, 212, IC.woodD); B(dx0 - 12, dh, dx1 + 12, 214, IC.woodD);
    B(-366, 262, 366, 276, '#16110e'); B(-372, 276, 372, 293, '#2a2d37'); snowRun(-378, 378, 284, 24, 4, IC.snowSh); snowRun(-378, 378, 288, 22, 4, IC.snow);
    for (let i = 0; i < 30; i++) { const x = -360 + rnd(i, 48) * 720; if (rnd(i, 49) > .5 || Math.abs(x - 10) < 150) continue; const l = 5 + rnd(i, 50) * 12; fP([[x - 1.2, -263], [x + 1.2, -263], [x, -263 + l]], 'rgba(190,206,236,.7)'); }
    // 右边：品书板、啤酒箱、排气管
    B(168, 88, 304, 172, '#4a3626'); for (let i = 0; i < 7; i++) { B(176 + i * 18, 96, 189 + i * 18, 164, '#e9dfc6'); for (let j = 0; j < 4; j++) B(180.5 + i * 18, 103 + j * 14, 184.5 + i * 18, 113 + j * 14, 'rgba(50,36,26,.55)'); }
    for (const [x, y] of [[262, 12], [262, 44], [318, 12]]) { B(x, y, x + 52, y + 30, '#8a7430'); B(x + 4, y + 8, x + 48, y + 24, '#5e4f20'); for (let i = 0; i < 5; i++) B(x + 6 + i * 9, y + 24, x + 11 + i * 9, y + 33, '#3d4a3a'); }
    snowRun(260, 316, 78, 9, 8, IC.snow); snowRun(316, 372, 46, 9, 9, IC.snow);
    B(-228, 204, -216, 262, '#3a3d46'); B(-232, 200, -206, 212, '#3a3d46');
    // 二楼
    g.fillStyle = '#181a21'; for (let y = 318; y < 560; y += 17) g.fillRect(-420, -y, 786, 1.3);
    B(-300, 372, -190, 462, '#2c2a26'); B(150, 372, 260, 462, '#33302a'); B(-246, 372, -243, 462, IC.wall); B(204, 372, 207, 462, IC.wall);
    snowRun(-2000, -366, 0, 12, 12, IC.snowSh); snowRun(110, 2400, 0, 10, 13, IC.snowSh);
  });
  lit(-220, 140, Z, 200, IC.warm, .3 * warm); lit(236, 150, Z, 110, IC.warm, .16); for (let i = 0; i < 3; i++) lit(-292 + i * 70, 236, Z, 46, [255, 130, 76], .4 * warm);
  // 门洞里
  hole(dx0, dx1, 0, dh, Z, () => { o = izaInside(t, u); });
  // 门口漏到地上的光
  gGlow(0, 462, 120, 56, IC.warm, .42 * warm + .2 * o); gGlow(0, 400, 150, 80, IC.warm, .16); gGlow(-220, 480, 130, 40, IC.warm, .16); gGlow(110, 478, 34, 40, [255, 110, 64], .4);
  plane(Z, () => {
    // 暖帘（藏青）：有人进门时被带起来
    const push = IZ.cross.reduce((s, tc) => { return s + (u > tc - .25 ? Math.exp(-Math.max(0, u - tc) * 1.6) * Math.cos((u - tc) * 6.5) * smoother(ramp(u, tc - .25, tc)) : 0); }, 0);
    B(dx0 - 6, dh + 2, dx1 + 6, dh + 6, '#15100d');
    for (let i = 0; i < 4; i++) { const xa = dx0 + 2 + i * 44.2, sw = Math.sin(t * 1.3 + i * 1.7) * 1.2 + push * (i === 1 ? 13 : i === 0 ? 8 : 3); fP([[xa, -(dh + 3)], [xa + 43, -(dh + 3)], [xa + 43 + sw, -148 + Math.abs(push) * 5], [xa + sw, -148 + Math.abs(push) * 5]], i % 2 ? '#22305a' : '#1e2a50'); }
    redLantern(t, 110, 204, 1, 5);
  });
  lit(110, 170, Z, 105, [255, 130, 76], .5 * warm);
  // 热气：门开着的时候从门里涌出来；排气管一直在冒
  plane(Z - 6, () => { g.save(); g.translate(-40, -150); fSteam(t, 0, 0, 130, 46, 9, .34 * o, 3); g.restore(); g.save(); g.translate(-222, -214); fSteam(t, 0, 0, 170, 40, 9, .3, 9); g.restore(); g.save(); g.translate(74, -206); fSteam(t, 0, 0, 96, 24, 8, .22, 17, [255, 226, 200]); g.restore(); });
}
function izaActors(t) {
  // 路上的客人：领头的走到门前伸手拉门
  for (let i = 2; i >= 0; i--) { const q = walkerAt(t, i), w = WK[i]; if (q.inside) continue;
    footShadow(q.x, q.z, 26, .4);
    stand(q.x, 0, q.z, () => { g.scale(w.s, w.s); guestSide(t, {seed: w.seed, ph: q.dist / 70 * Math.PI, hat: w.hat, bag: w.bag}); }); }
  // 近处：电线杆
  if (CAM.z < 150) plane(232, () => { B(-532, 0, -516, 900, '#1d2029'); B(-533, 60, -515, 92, '#b8963a'); for (let i = 0; i < 3; i++) fP([[-533 + i * 7, -92], [-529 + i * 7, -92], [-526 + i * 7, -60], [-530 + i * 7, -60]], '#1d2029'); });
}
