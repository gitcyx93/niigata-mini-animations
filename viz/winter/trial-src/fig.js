// ======== 人物和道具（三个方案共用）。局部坐标：厘米，脚或座位在原点，y 向下 ========
const fR = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
const fC = (x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
const fE = (x, y, rx, ry, c, rot = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, TAU); g.fill(); };
// 路径：[x,y] 直线；[cx,cy,x,y] 二次曲线
function fP(pts, c, stroke, lw) { g.beginPath(); pts.forEach((p, i) => { if (i === 0) g.moveTo(p[0], p[1]); else if (p.length === 2) g.lineTo(p[0], p[1]); else g.quadraticCurveTo(p[0], p[1], p[2], p[3]); }); if (stroke) { g.strokeStyle = c; g.lineWidth = lw; g.lineCap = 'round'; g.stroke(); } else { g.closePath(); g.fillStyle = c; g.fill(); } }
const fMix = (a, b, k) => { const A = hex(a), B = hex(b); return `rgb(${[0, 1, 2].map(i => Math.round(A[i] + (B[i] - A[i]) * k)).join(',')})`; };
const fPuff = (x, y, r, a, rgb = [246, 244, 240]) => glowAt(rgb, a, x, y, r, r, 1.2);
function fSteam(t, x, y, h, w, n, a, seed = 0, rgb) { for (let i = 0; i < n; i++) { const k = fract(t * .4 + i / n + rnd(i, seed)), s = Math.sin(t * 1.1 + i * 2.3 + seed); fPuff(x + s * w * (.15 + k * .8) + (rnd(i, seed + 5) - .5) * w * .5, y - k * h, w * (.3 + k), a * Math.sin(Math.PI * Math.min(1, k * 1.2)) * (1 - k * .55), rgb); } }

// 舞扇：轴在原点，朝上打开。open 0~1
function fFan(r, open = 1, gold = '#c9a23c', paper = '#f7f2e6') {
  const a = Math.PI * .43 * open;
  g.fillStyle = paper; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, r, -Math.PI / 2 - a, -Math.PI / 2 + a); g.closePath(); g.fill();
  g.fillStyle = gold; g.beginPath(); g.arc(0, 0, r * .62, -Math.PI / 2 - a, -Math.PI / 2 + a); g.arc(0, 0, r * .3, -Math.PI / 2 + a, -Math.PI / 2 - a, true); g.closePath(); g.fill();
  fC(r * .12, -r * .8, r * .13, '#c8402c');
  g.strokeStyle = 'rgba(90,66,30,.55)'; g.lineWidth = r * .018; for (let i = 0; i <= 8; i++) { const q = -Math.PI / 2 - a + 2 * a * i / 8; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(q) * r, Math.sin(q) * r); g.stroke(); }
  fC(0, 0, r * .05, '#3a2c22');
}
// 日本发（岛田髻）和脸。view 'f' 正面，'b' 背面
function fHead(view, t, seed) {
  const HAIR = '#231e1c';
  if (view === 'f') {
    fE(0, -180, 15, 10.5, HAIR); fE(-12.5, -168, 6, 10, HAIR); fE(12.5, -168, 6, 10, HAIR);              // 后面的髻和两鬓
    fR(-4.5, -157, 9, 10, '#f4ece6');
    fE(0, -166, 10.4, 12.6, '#f8f2ec');                                                                  // 脸
    fP([[-10.6, -167], [-10, -180, 0, -180], [10, -180, 10.6, -167], [6, -175, 0, -174.5], [-6, -175, -10.6, -167]], HAIR);   // 额前的发际
    fP([[-6.6, -167.4], [-4.4, -166.2, -2.4, -167.2]], '#3a2f2b', 1, .9); fP([[2.4, -167.2], [4.4, -166.2, 6.6, -167.4]], '#3a2f2b', 1, .9);   // 垂着的眼
    fP([[-7, -171], [-4.6, -172.2, -2.2, -171.3]], '#5a4a44', 1, .6); fP([[2.2, -171.3], [4.6, -172.2, 7, -171]], '#5a4a44', 1, .6);
    fE(0, -159.6, 1.9, 1.1, '#c2362f'); fE(-6.4, -163, 2.6, 1.6, 'rgba(230,150,150,.35)'); fE(6.4, -163, 2.6, 1.6, 'rgba(230,150,150,.35)');
  } else {
    fP([[-7, -150], [-4, -160, 0, -160], [4, -160, 7, -150]], '#f4ece6');                               // 后颈
    fE(0, -170, 13, 12.5, HAIR); fE(-12.5, -167, 6, 10, HAIR); fE(12.5, -167, 6, 10, HAIR);
  }
  fE(0, -186, 10.5, 7, HAIR); fE(0, -192, 6, 4, HAIR);                                                   // 顶髻
  fR(-14, -183.6, 28, 1.8, '#c9a23c'); fC(11.5, -185, 3.2, '#d9544a'); fC(11.5, -185, 1.2, '#f3d9a0');
  for (let i = 0; i < 3; i++) { const s = Math.sin(t * 2.2 + seed + i) * 1.2; fP([[13 + i * 1.6, -182], [13 + i * 1.6 + s, -172 - i]], '#e7c2c0', 1, .7); }   // 垂下来的花簪
}
// 艺伎。view 'f' 正面起舞，'b' 背影走路。lift：右手抬起的程度 0~1；fan：拿不拿扇子
function geikoFig(t, o = {}) {
  const {view = 'f', kim = '#e6c35a', obi = '#b23a32', seed = 0, walk = 0, sway = 0, lift = 0, fan = 0, fanTurn = 0, pattern = 1} = o;
  const dk = fMix(kim, '#5a4030', .22), lt = fMix(kim, '#ffffff', .25), ph = t * 6 * (walk ? 1 : 0) + seed, st = Math.sin(ph);
  g.save(); g.translate(sway * 7, walk ? -Math.abs(Math.cos(ph)) * 1.1 : 0); g.rotate(sway * .045);
  // 下身：直筒，下摆略收，前襟一条斜线
  fP([[-21, -100], [21, -100], [25, -40, 22 + st * 1.5, -3], [0, 1, -22 + st * 1.5, -3], [-25, -40, -21, -100]], kim);
  fP([[3, -100], [9, -100], [13, -50, 12 + st * 1.5, -2.5], [4, -2], [6, -50, 3, -100]], dk);
  if (pattern) for (let i = 0; i < 7; i++) { const x = -15 + rnd(i, seed + 3) * 30, y = -12 - rnd(i, seed + 4) * 34; fC(x, y, 2.6, lt); fC(x + 2.4, y - 2, 1.6, '#f6efe2'); }   // 下摆的花
  fR(-13 + st * 3.5, -4, 11, 4.5, '#f6f3ec'); fR(3 - st * 3.5, -4, 11, 4.5, '#f6f3ec');
  // 上身：溜肩
  fP([[-24, -141], [-14, -151, 0, -151], [14, -151, 24, -141], [22, -98], [-22, -98]], kim);
  // 袖子和手。手的位置决定袖子的走向
  const arm = (s, hx, hy, fanA) => {
    const sx = s * 22, sy = -143, dx = hx - sx, dy = hy - sy, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L, drop = 46;
    fP([[sx - nx * 6 * s, sy - ny * 6 * s - 3], [hx - nx * 5 * s, hy - ny * 5 * s], [hx + 2, hy + 9], [hx + (sx - hx) * .1 + s * 2, hy + drop + 8, hx + (sx - hx) * .42, hy + drop * .9 + Math.abs(dx) * .12], [sx + s * 1, sy + 34]], kim);
    fP([[hx + 2, hy + 9], [hx + (sx - hx) * .1 + s * 2, hy + drop + 8, hx + (sx - hx) * .42, hy + drop * .9 + Math.abs(dx) * .12], [hx + (sx - hx) * .3, hy + drop * .55, hx + 2, hy + 9]], dk);
    fE(hx + s * 2.5, hy + 2, 4.2, 3.2, '#f8f2ec');
    if (fanA !== undefined) { g.save(); g.translate(hx + s * 4, hy + 1); g.rotate(fanA); fFan(36, 1); g.restore(); }
  };
  if (view === 'f') { arm(-1, -34 - lift * 6, -112 + lift * 8, fan ? -.9 - fanTurn * .5 : undefined); arm(1, 30 + lift * 26, -112 - lift * 46, fan ? .35 + fanTurn * .9 : undefined); }
  else { arm(-1, -27, -100); arm(1, 27, -100); }
  // 腰带、带缔；背面是太鼓结
  fR(-22.5, -126, 45, 28, obi); fR(-22.5, -114, 45, 3, fMix(obi, '#f3dca8', .7)); fR(-22.5, -126, 45, 5, fMix(obi, '#000000', .18));
  if (view === 'b') { fP([[-17, -138], [17, -138], [18, -100], [-18, -100]], fMix(obi, '#ffffff', .1)); fR(-17, -138, 34, 6, fMix(obi, '#000000', .22)); for (let i = 0; i < 4; i++) fC(-9 + i * 6, -116 + (i % 2) * 5, 2.4, fMix(obi, '#f3dca8', .6)); }
  // 领子
  if (view === 'f') { fP([[-10, -151], [10, -151], [0, -131]], '#f8f2ec'); fP([[-13, -150], [-7, -152], [1.5, -131], [-2.5, -129.5]], '#b23a32'); fP([[13, -150], [7, -152], [-1.5, -131], [2.5, -129.5]], '#b23a32'); fP([[-16, -148], [-11, -151], [-1, -128], [-5, -126]], kim); fP([[16, -148], [11, -151], [1, -128], [5, -126]], kim); }
  else { fP([[-13, -150], [0, -139, 13, -150], [10, -143], [0, -134, -10, -143]], '#f8f2ec'); fP([[-15, -148], [0, -134, 15, -148], [13, -141], [0, -129, -13, -141]], '#b23a32'); }
  fHead(view, t, seed);
  g.restore();
}
// 客人：深灰的剪影（不用纯黑），围巾或帽子带一点颜色。sit：坐着；view 'b' 背影，'f' 正面，'s' 侧面
function guestFig(t, o = {}) {
  const {view = 'b', sit = 1, seed = 0, coat = ['#3b4050', '#454a58', '#34394a', '#4a4651'][seed % 4], acc = ['#c8553d', '#d9a441', '#5e8fc4', '#7fae8e', '#c97a9a'][seed % 5], raise = 0, hold, hair = ['#2b2624', '#3a2f2b', '#4a3a2e', '#2f2a30'][seed % 4], scarf = 1, lean = 0} = o;
  const hip = sit ? 0 : 88, top = -(hip + 58);
  g.save(); g.rotate(lean); g.translate(0, Math.sin(t * 1.5 + seed) * .5);
  if (!sit) { fR(-15, -hip, 13, hip - 3, '#2e3240'); fR(2, -hip, 13, hip - 3, '#2e3240'); }
  fP([[-25, top + 10], [-22, top - 2, -9, top - 3], [9, top - 3], [22, top - 2, 25, top + 10], [29, -hip + 2], [-29, -hip + 2]], coat);       // 圆肩的上身
  if (sit && view !== 's') fP([[-32, -hip + 2], [-30, -hip - 16, -22, -hip - 18], [22, -hip - 18], [30, -hip - 16, 32, -hip + 2]], fMix(coat, '#000000', .12));   // 盘着的腿
  if (scarf) fP([[-13, top - 1], [0, top + 6, 13, top - 1], [12, top + 7], [0, top + 13, -12, top + 7]], acc);
  fR(-4, top - 9, 8, 9, view === 'b' ? hair : '#d6b59c');
  fC(0, top - 19, 13, view === 'b' ? hair : '#d6b59c');
  if (view !== 'b') fP([[-13, top - 19], [-13, top - 34, 0, top - 33], [13, top - 34, 13, top - 19], [6, top - 27, -13, top - 19]], hair);
  // 胳膊：raise 0~1 抬起；hold 是抬手时画在手上的东西
  const side = view === 'b' ? 1 : -1;
  for (const s of [-1, 1]) { const r = s === side ? raise : 0, sx = s * 23, sy = top + 9, hx = sx + s * (4 - r * 16), hy = sy + 46 - r * 78;
    fP([[sx, sy], [sx + s * (8 - r * 2), (sy + hy) / 2 + 6, hx, hy]], fMix(coat, '#000000', .1), 1, 12); fC(hx, hy, 5.5, '#d6b59c'); if (r > .02 && hold) { g.save(); g.translate(hx, hy); hold(r); g.restore(); } }
  g.restore();
}
// 啤酒杯（把手在右），原点在杯底中间
function mugFig(h = 15, fill = .8) { fR(-5, -h, 10, h, 'rgba(235,240,245,.35)'); fR(-4.2, -h * fill, 8.4, h * fill - .8, '#e2a53a'); fR(-4.2, -h * fill - 2.6, 8.4, 3.2, '#fbf6ea'); fC(-2.4, -h * fill - 2.8, 1.8, '#fbf6ea'); fC(1.6, -h * fill - 3.2, 2.1, '#fbf6ea'); g.strokeStyle = 'rgba(235,240,245,.6)'; g.lineWidth = 1.6; g.beginPath(); g.arc(6, -h * .5, 3.6, -1.3, 1.3); g.stroke(); fR(-3.4, -h + 1.5, 1.3, h - 4, 'rgba(255,255,255,.4)'); }
// 砂锅（冒着泡）
function nabeFig(t) { fE(0, -3, 21, 5, '#2b2422'); fP([[-20, -4], [-18, -15, 0, -15], [18, -15, 20, -4]], '#6b3d2c'); fE(0, -13.5, 17.5, 4, '#d9b88a'); for (let i = 0; i < 6; i++) { const k = fract(t * 1.3 + i * .37); fC(-12 + i * 4.8, -13.6, 1 + k * 1.3, 'rgba(255,250,235,' + (.8 - k * .7) + ')'); } fE(-7, -13.8, 4, 1.6, '#f3efe4'); fE(6, -13.4, 3.4, 1.5, '#7fae6a'); fE(0, -12.9, 3, 1.3, '#e0705a'); fR(-26, -9, 7, 3, '#2b2422'); fR(19, -9, 7, 3, '#2b2422'); }

// 碰杯的节拍：举起 → 碰 → 喝 → 放下
const KP = 3.4, kpAt = t => { const k = fract(t / KP); return {k, raise: smoother(ramp(k, .02, .2)) * (1 - smoother(ramp(k, .66, .9))), clink: Math.max(0, 1 - Math.abs(k - .235) / .05), drink: smoother(ramp(k, .34, .46)) * (1 - smoother(ramp(k, .58, .68)))}; };
