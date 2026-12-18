// ======== 古町的小巷，中午，下着雪 ========
// 两位艺伎沿小巷走，不停步，斜着走进门；镜头跟着她们贴近，顺势升到二楼窗前看表演
const FA = {Z: 520, tDoor: 2.6, open0: 5.0, open1: 5.9, cross: [3.4, 3.76, 4.12], win: [164, 400, 335, 485], door: [-85, 85, 0, 215], floor2: 300};
const DANCE = 3.6;
// 三位客人站在料亭门前，女将在门边鞠躬迎客，客人一个个掀暖帘走进去（背影，越走越远）
function guestIn(u, i) { const d = Math.max(0, 100 * (u - 1.2 - i * .36)); return {x: lerp([-34, 34, -78][i], [-6, 14, -22][i], smoother(clamp(d / 200))), z: 300 + d, d, inside: 300 + d > FA.Z, gone: 300 + d > 716}; }
const FC = {wall: '#2b2d35', wall2: '#30323a', board: '#24262d', wood: '#3b2c25', lat: '#43271f', paper: '#9c8767', stone: '#6d7179', snow: '#f2f5f9', snowSh: '#cbd6e6', tile: '#3a3f4a'};
// 竖格子：一排细木条，后面是纸
function lattice(X0, X1, Y0, Y1, a, b, pitch = 7.2, bar = 3.3, back = FC.paper, col = FC.lat) {
  B(X0, Y0, X1, Y1, back);
  const i0 = Math.max(0, Math.floor((a - X0) / pitch) - 1), i1 = Math.min(Math.floor((X1 - X0) / pitch), Math.ceil((b - X0) / pitch) + 1);
  g.fillStyle = col; for (let i = i0; i <= i1; i++) g.fillRect(X0 + i * pitch, -Y1, bar, Y1 - Y0);
  B(X0, Y1 - 5, X1, Y1, col); B(X0, Y0, X1, Y0 + 5, col); B(X0, (Y0 + Y1) / 2 - 2, X1, (Y0 + Y1) / 2 + 2, col);
}
function boards(X0, X1, Y0, Y1, a, b, pitch = 19) { for (let x = Math.max(X0, Math.floor(a / pitch) * pitch); x < Math.min(X1, b); x += pitch) { g.fillStyle = 'rgba(0,0,0,.26)'; g.fillRect(x, -Y1, 1.5, Y1 - Y0); g.fillStyle = 'rgba(255,255,255,.035)'; g.fillRect(x + 2, -Y1, 1, Y1 - Y0); } }
// 一楼的庇：瓦、压在上面的雪、檐口挂的几根冰柱
function eave(X0, X1, Y, a, b, seed = 0, snowC = FC.snow, shC = FC.snowSh) {
  B(X0, Y, X1, Y + 9, '#1f1b1a'); B(X0, Y + 9, X1, Y + 30, FC.tile);
  g.fillStyle = '#2c3039'; for (let x = Math.max(X0, Math.floor(a / 24) * 24); x < Math.min(X1, b); x += 24) g.fillRect(x, -(Y + 30), 3, 21);
  snowRun(X0 - 4, X1 + 4, Y + 15, 22, seed, shC, 0); snowRun(X0 - 4, X1 + 4, Y + 19, 21, seed, snowC, 0);
  for (let i = 0; i < 40; i++) { const x = X0 + 10 + rnd(i, seed + 8) * (X1 - X0 - 20); if (x < a - 5 || x > b + 5 || rnd(i, seed + 9) > .55) continue; const l = 5 + rnd(i, seed + 10) * 13; fP([[x - 1.3, -Y - 1], [x + 1.3, -Y - 1], [x, -Y + l]], 'rgba(226,236,248,.85)'); }
}
// 门口进去的玄关：石地、一级台阶、里面的墙和行灯
function furuGenkan(t, u) {
  const Z = FA.Z, zb = 800;
  plane(zb, () => { B(-260, 0, 260, 300, '#c2ad86'); B(-260, 186, 260, 196, '#4a382b'); B(-70, 40, 30, 180, '#d9cdb0'); fP([[-40, -70], [-28, -120, -34, -150], [-22, -128, -8, -160]], '#5d6b58', 1, 3); });   // 里墙和一幅挂轴
  quad([[-150, 0, Z], [-150, 300, Z], [-150, 300, zb], [-150, 0, zb]], '#8d7856'); quad([[150, 0, Z], [150, 300, Z], [150, 300, zb], [150, 0, zb]], '#9a8460');
  quad([[-150, 0, Z], [150, 0, Z], [150, 0, 700], [-150, 0, 700]], '#4c443e');
  quad([[-150, 32, 700], [150, 32, 700], [150, 32, zb], [-150, 32, zb]], '#b59c6c');
  plane(700, () => { B(-150, 0, 150, 32, '#5d4230'); B(-150, 28, 150, 32, '#7a583c'); B(-34, 0, 34, 14, '#77797c'); });                         // 上框和踏脚石
  stand(-72, 32, 760, () => { fR(-15, -64, 30, 56, '#fff1cf'); fR(-17, -68, 34, 5, '#3a2c24'); fR(-17, -9, 34, 6, '#3a2c24'); fR(-12, -3, 4, 3, '#3a2c24'); fR(8, -3, 4, 3, '#3a2c24'); });
  lit(-72, 70, 760, 150, [255, 214, 150], .5); lit(0, 90, 700, 260, [255, 206, 140], .22);
  for (const i of [2, 1, 0]) { const q = guestIn(u, i); if (q.inside && !q.gone) stand(q.x, 0, q.z, () => { const w = GUESTS[i]; g.scale(w.s, w.s); guestBack(t, {seed: w.seed, step: q.d, moving: 1}); }); }
  quad([[-150, 300, Z], [150, 300, Z], [150, 150, Z], [-150, 150, Z]], 'rgba(20,16,14,.35)');
}
// 二楼的座敷：金屏风前两位艺伎起舞，后面是弹三味线的，窗边是客人的背影
function furuRoom(t, u) {
  const Z = FA.Z, zb = 830, F2 = FA.floor2, ph = t * TAU / DANCE;
  plane(zb, () => { B(-80, F2, 620, F2 + 260, '#b7a884'); B(-80, F2 + 178, 620, F2 + 188, '#3f3027'); for (let i = 0; i < 8; i++) B(-70 + i * 92, F2 + 188, -65 + i * 92, F2 + 260, '#3f3027'); B(-80, F2 + 188, 620, F2 + 260, 'rgba(40,30,22,.35)'); });
  quad([[-80, F2 + 245, Z], [620, F2 + 245, Z], [620, F2 + 245, zb], [-80, F2 + 245, zb]], '#3a2c22');                                   // 天花
  quad([[-80, F2, Z], [-80, F2 + 245, Z], [-80, F2 + 245, zb], [-80, F2, zb]], '#9c8c6a'); quad([[620, F2, Z], [620, F2 + 245, Z], [620, F2 + 245, zb], [620, F2, zb]], '#a39270');
  quad([[-80, F2, Z], [620, F2, Z], [620, F2, zb], [-80, F2, zb]], '#b3aa7c');                                                           // 榻榻米
  for (const z of [600, 690, 770]) quad([[-80, F2, z], [620, F2, z], [620, F2, z + 5], [-80, F2, z + 5]], '#6b7552');
  plane(806, () => {                                                                                                                      // 金屏风：六扇，折着立
    for (let i = 0; i < 6; i++) { const x = 122 + i * 54, q = g.createLinearGradient(0, -(F2 + 172), 0, -F2); q.addColorStop(0, i % 2 ? '#bd9433' : '#cba441'); q.addColorStop(1, i % 2 ? '#a9822a' : '#b99238'); g.fillStyle = q; g.fillRect(x, -(F2 + 172) + (i % 2) * 2, 54, 172 - (i % 2) * 2); g.fillStyle = 'rgba(60,44,20,.5)'; g.fillRect(x, -(F2 + 172), 1.2, 172); }
    g.save(); g.translate(22, -F2); fP([[112, -40], [160, -92, 210, -70], [262, -52, 300, -108], [330, -140, 392, -128]], 'rgba(92,70,34,.6)', 1, 5); for (let i = 0; i < 11; i++) fE(132 + i * 24, -96 + Math.sin(i * 1.3) * 22 - (i > 7 ? 30 : 0), 23, 7.5, 'rgba(74,104,66,.55)', -.12); g.restore();
    B(120, F2, 448, F2 + 3, '#2a211b'); B(120, F2 + 171, 448, F2 + 174, '#2a211b');
  });
  stand(80, F2, 770, () => { fR(-15, -64, 30, 56, '#fff1cf'); fR(-17, -68, 34, 5, '#3a2c24'); fR(-17, -9, 34, 6, '#3a2c24'); }); lit(80, F2 + 40, 770, 130, [255, 214, 150], .45);
  stand(284, F2, 772, () => jikataFig(t));
  const start = smoother(ramp(u, FA.open0 + .2, FA.open1 + .6));                                          // 窗拉开的时候她们抬手起舞
  const beat = clamp(.5 + 1.5 * Math.sin((u - FA.open1) * TAU / 2.6 - 1.2)) * start;                      // 两位一起抬扇、一起停住，再一起放下
  [[210, '#e6c35a', '#b23a32', 1, 1], [360, '#9fc3d6', '#7a3550', 2, -1]].forEach(([x, kim, obi, sd, s]) => stand(x + s * 10 * beat, F2, 712, () => { g.scale(s, 1); geikoFig(t, {kim, obi, seed: sd, sway: (beat - .5) * .9 * start, lift: beat, fan: 1, fanTurn: beat}); }));
  lit(284, F2 + 120, 700, 330, [255, 232, 190], .16);
  // 窗边的客人：背影。右边那位举起手机
  const up = smoother(ramp(u, 7.0, 7.7));
  stand(192, F2, 588, () => guestFig(t, {seed: 1, lean: -.02}));
  stand(394, F2, 592, () => guestFig(t, {seed: 3, raise: up * .9, hold: r => { if (r > .5) { g.rotate(-.05); fR(-5, -19, 10, 19, '#1c1f28'); fR(-4, -18, 8, 17, '#d9c489'); fC(-1, -11, 1.6, '#e6c35a'); fC(2, -10, 1.4, '#9fc3d6'); } }}));
  // 纸拉窗：两扇往两边拉开
  const o = smoother(ramp(u, FA.open0, FA.open1)), [x0, x1, y0, y1] = FA.win, hw = (x1 - x0) / 2;
  plane(Z + 4, () => { for (const s of [-1, 1]) { const xa = (s < 0 ? x0 : x0 + hw) + s * o * (hw - 6); B(xa, y0, xa + hw, y1, 'rgba(168,162,148,.97)'); g.fillStyle = '#5a4636'; for (let i = 0; i <= 4; i++) g.fillRect(xa + i * (hw - 2.4) / 4, -y1, 2.4, y1 - y0); for (let j = 0; j <= 5; j++) g.fillRect(xa, -y0 - j * (y1 - y0 - 2.4) / 5 - 2.4, hw, 2.4); B(xa, y0, xa + hw, y0 + 26, '#6a5240'); } });
}
function furuFacade(t, u, a, b) {
  const [dx0, dx1, , dh] = FA.door, [wx0, wx1, wy0, wy1] = FA.win;
  // 主屋：二层的料亭。烧杉板的黑墙，上暗下亮
  g.fillStyle = vg(-600, 0, '#22242b', '#34363e'); g.fillRect(-560, -600, 1200, 600); boards(-560, 640, 292, 600, a, b, 23);
  B(-560, 0, 640, 26, FC.stone); B(-560, 24, 640, 27, '#565a62');
  // 一楼左边：竖格子，里面的灯光靠门的一头亮、远的一头暗
  B(-520, 30, dx0 - 26, 222, '#6e5a40'); { const q = g.createLinearGradient(-520, 0, dx0 - 26, 0); q.addColorStop(0, 'rgba(30,22,16,.7)'); q.addColorStop(1, 'rgba(255,206,140,.5)'); g.fillStyle = q; g.fillRect(-520, -222, dx0 - 26 + 520, 192); }
  { const i0 = Math.max(0, Math.floor((a + 520) / 7.2) - 1), i1 = Math.min(Math.floor((dx0 - 26 + 520) / 7.2), Math.ceil((b + 520) / 7.2) + 1); g.fillStyle = FC.lat; for (let i = i0; i <= i1; i++) g.fillRect(-520 + i * 7.2, -222, 3.3, 192); }
  B(-520, 217, dx0 - 26, 222, FC.lat); B(-520, 30, dx0 - 26, 35, FC.lat); B(-520, 124, dx0 - 26, 128, FC.lat);
  // 一楼右边：灰泥墙上一扇圆窗，墙脚一排弯弯的竹篱
  g.fillStyle = vg(-222, -30, '#7d786c', '#a59f90'); g.fillRect(dx1 + 26, -222, 520 - dx1 - 26, 192);
  fC(330, -128, 58, '#2a211b'); fC(330, -128, 51, '#e9d6a8'); { const q = g.createRadialGradient(330, -128, 4, 330, -128, 51); q.addColorStop(0, 'rgba(255,236,190,.6)'); q.addColorStop(1, 'rgba(150,96,40,.25)'); g.fillStyle = q; g.beginPath(); g.arc(330, -128, 51, 0, TAU); g.fill(); }
  g.save(); g.beginPath(); g.arc(330, -128, 51, 0, TAU); g.clip(); g.fillStyle = '#4a382b'; for (const x of [300, 328, 356]) g.fillRect(x, -182, 2.4, 108); for (const y of [-150, -108]) g.fillRect(278, y, 104, 2.4); fP([[292, -80], [318, -122, 310, -170]], '#5d6b58', 1, 2.2); g.restore();
  for (let x = dx1 + 34; x < 516; x += 11) fP([[x, -62], [x + 3, -26, x + 15, 0]], '#7a6a44', 1, 2.6); B(dx1 + 30, 58, 520, 63, '#5a4c30');
  for (const x of [-560, -534, dx0 - 26, dx0 - 12, dx1, dx1 + 14, 520, 546]) B(x, 0, x + 12, 245, FC.wood);
  B(-560, 222, 640, 246, FC.wood); B(dx0, dh, dx1, 224, '#30241e');
  { const q = g.createLinearGradient(0, -246, 0, -120); q.addColorStop(0, 'rgba(12,12,18,.55)'); q.addColorStop(1, 'rgba(12,12,18,0)'); g.fillStyle = q; g.fillRect(Math.max(a, -560), -246, Math.min(b, 640) - Math.max(a, -560), 126); }   // 庇底下的影子
  // 二楼：左边一扇格子窗，中间挂着一幅竹帘，右边是座敷的窗和一扇虫笼窗
  lattice(-470, -250, 340, 480, a, b, 9, 4.5, '#25272e', '#2f3138');
  B(-160, 340, 80, 486, '#2a211b'); g.fillStyle = vg(-480, -340, '#423c2e', '#544c3a'); g.fillRect(-152, -480, 224, 134); g.fillStyle = 'rgba(40,32,20,.35)'; for (let y = 344; y < 480; y += 5) g.fillRect(-152, -y, 224, 1.2); for (const x of [-100, -40, 20]) vlineF(x, 346, 480, 1.6, 'rgba(50,40,26,.6)');
  B(450, 356, 540, 470, '#3b3d45'); for (let x = 460; x < 534; x += 13) { g.fillStyle = '#1b1c22'; g.beginPath(); g.roundRect(x, -462, 7, 98, 3.5); g.fill(); }
  B(wx0 - 10, wy0 - 10, wx1 + 10, wy0, FC.wood); B(wx0 - 10, wy1, wx1 + 10, wy1 + 10, FC.wood); B(wx0 - 10, wy0, wx0, wy1, FC.wood); B(wx1, wy0, wx1 + 10, wy1, FC.wood);
  B(-560, 584, 640, 600, '#1f1b1a');
}
const vlineF = (x, y0, y1, w, c) => { g.fillStyle = c; g.fillRect(x, -y1, w, y1 - y0); };
// 门口地上的行灯
function andonK(x) { fR(x - 13, -52, 26, 52, '#1c1613'); fR(x - 11, -48, 22, 40, '#ffdfa6'); fR(x - 1, -48, 2, 40, '#3a2c22'); snowK(x - 15, x + 15, -52, 8, x); }
function drawFurumachi(t) {
  const u = t, Z = FA.Z, [dx0, dx1, , dh] = FA.door, [wx0, wx1, wy0, wy1] = FA.win;
  // 左边：黑板塀后面是别栋的墙和一棵松
  plane(780, () => { roofK(-1700, -380, -600, 84, {seed: 12, th: 26}); B(-1700, 0, -380, 600, '#32353d'); lattice(-900, -640, 330, 470, -2000, 0, 9, 4.5, '#262830', '#383a42'); });
  stand(-760, 0, 640, () => { fP([[-6, 0], [-10, -120, 4, -200], [14, -250, 2, -300]], '#4a3a30', 1, 16); for (const [x, y, r] of [[-46, -210, 60], [40, -238, 66], [-8, -292, 58], [58, -170, 40]]) { fE(x, y, r, r * .46, '#31503f'); fE(x, y - r * .2, r * .92, r * .32, '#f0f4f8'); fE(x + 4, y - r * .1, r * .8, r * .2, '#d5deea'); } });
  // 房子
  plane(Z, (a, b) => {
    furuFacade(t, u, a, b);
    // 左边的黑板塀，上面一道小瓦顶
    B(-1700, 0, -560, 212, '#26282f'); boards(-1700, -560, 26, 212, a, b, 15); B(-1700, 0, -560, 26, FC.stone); B(-1700, 212, -556, 222, '#1f1b1a'); snowRun(-1700, -552, 222, 20, 5);
  });
  // 墙上的洞：门里的玄关，二楼窗里的座敷
  if (SY(0, Z) > -50) hole(dx0, dx1, 0, dh, Z, () => furuGenkan(t, u));
  hole(wx0, wx1, wy0, wy1, Z, () => furuRoom(t, u));
  plane(Z, (a, b) => {
    // 暖帘：人从底下过去时被带起来，再晃几下停住
    const push = FA.cross.reduce((s, tc) => s + (u > tc - .25 ? Math.exp(-Math.max(0, u - tc) * 1.5) * Math.cos((u - tc) * 6.5) * smoother(ramp(u, tc - .25, tc)) : 0), 0);
    B(dx0 - 4, dh - 4, dx1 + 4, dh, '#2a201b');
    for (let i = 0; i < 4; i++) { const xa = dx0 + 3 + i * 41.5, sw = Math.sin(t * 1.3 + i * 1.7) * 1.2 + push * (i === 1 || i === 2 ? 13 : 4) * (i < 2 ? -1 : 1); fP([[xa, -(dh - 4)], [xa + 40, -(dh - 4)], [xa + 40 + sw, -150 + Math.abs(push) * 5], [xa + sw, -150 + Math.abs(push) * 5]], i % 2 ? '#efe9db' : '#e8e1d0'); }
    roofK(-566, 646, -246, 40, {seed: 1, th: 18, c: '#2c3038'}); for (let i = 0; i < 40; i++) { const x = -556 + rnd(i, 9) * 1190; if (x < a - 5 || x > b + 5 || rnd(i, 10) > .5) continue; const l = 5 + rnd(i, 11) * 13; fP([[x - 1.3, -247], [x + 1.3, -247], [x, -247 + l]], 'rgba(226,236,248,.85)'); }
    // 窗下的栏杆、窗台上的雪
    B(wx0 - 14, wy0 - 4, wx1 + 14, wy0 + 3, '#3b2c25'); snowRun(wx0 - 12, wx1 + 12, wy0 + 3, 7, 9);
    andonK(-108); andonK(108); driftK(-560, -130, 0, 20, 3); driftK(130, 640, 0, 22, 4);
    snowRun(-1700, 640, 0, 11, 7, FC.snowSh); snowRun(-1700, 640, 0, 9, 7);
  });
  lit(-108, 30, Z, 80, [255, 214, 150], .45); lit(108, 30, Z, 80, [255, 214, 150], .45); lit(330, 128, Z, 110, [255, 214, 150], .22);
}
function furuActors(t) {
  if (CAM.y > 330) return; const u = t;
  // 女将：站在门左边，客人走近时鞠躬
  const bow = smoother(ramp(u, 1.3, 2.0)) * (1 - smoother(ramp(u, 4.3, 5.0)));
  footShadow(-128, 506, 24); stand(-128, 0, 506, () => bowFig(() => geikoFig(t, {view: 'f', kim: '#7d8a86', obi: '#3d4450', seed: 9, pattern: 0}), 104, .42 * bow));
  for (const i of [0, 1, 2]) { const q = guestIn(u, i); if (q.inside) continue; footShadow(q.x, q.z, 26, .3); stand(q.x, 0, q.z, () => { const w = GUESTS[i]; g.scale(w.s, w.s); guestBack(t, {seed: w.seed, step: q.d, moving: q.d > 0 ? 1 : 0}); }); }
}
