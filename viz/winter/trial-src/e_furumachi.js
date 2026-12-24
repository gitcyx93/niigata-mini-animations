// ======== 第一场：古町的小巷，中午，下着雪 ========
// 镜头跟着两位艺伎沿小巷走 → 她们收伞进门，镜头跟着贴近 → 升到二楼窗前，纸拉窗拉开，看表演
const FA = {len: 18.6, Z: 520, walkZ: 440, v: 85, arrive: 5.6, turn: 5.95, in1: 6.25, in2: 6.8, open0: 9.7, open1: 10.9,
  win: [164, 400, 335, 485], door: [-85, 85, 0, 215], floor2: 300};
const DANCE = 3.6;
// 两位艺伎各自在哪、什么姿势
function geikoAt(u, i) {
  const stopX = i ? -52 : 22, t0 = i ? FA.in2 : FA.in1, v2 = 62;
  if (u < t0) { const left = toGo(FA.v, FA.arrive - u); return {x: stopX - left, z: FA.walkZ, dist: -left, moving: clamp(left / 20), side: u < FA.turn, um: 1 - smoother(ramp(u, FA.arrive - .1, FA.arrive + .5)), turn: 1 - Math.abs(clamp((u - FA.turn) / .22, -1, 1))}; }
  const d = v2 * (u - t0) - v2 * .25 * (1 - Math.exp(-(u - t0) / .25));          // 起步有一点慢
  return {x: lerp(stopX, i ? -14 : 6, smoother(clamp(d / 90))), z: FA.walkZ + d, dist: d, moving: 1, side: false, um: 0, turn: 0, inside: FA.walkZ + d > FA.Z};
}
const furuTrack = makeTrack(FA.len, u => {
  const mid = (geikoAt(Math.min(u, FA.in1), 0).x + geikoAt(Math.min(u, FA.in1), 1).x) / 2, hold = Math.max(0, u - 11.6);
  // 目标匀速地挪，起步和停下的缓急交给镜头自己的重量；三段首尾搭着，中间不停
  return [lerp(mid, 284, ramp(u, 6.2, 11.2)) + hold * 2.2, lerp(142, 414, ramp(u, 6.7, 11.5)), 246 * ramp(u, 5.8, 11.2) + hold * 2.6];
}, [2.3, 1.9, 1.9]);

const FC = {wall: '#2b2d35', wall2: '#30323a', board: '#24262d', wood: '#3b2c25', lat: '#43271f', paper: '#9c8767', stone: '#6d7179', snow: '#f2f5f9', snowSh: '#cbd6e6', tile: '#3a3f4a'};
// 竖格子：一排细木条，后面是纸
function lattice(X0, X1, Y0, Y1, a, b, pitch = 7.2, bar = 3.3, back = FC.paper, col = FC.lat) {
  B(X0, Y0, X1, Y1, back);
  const i0 = Math.max(0, Math.floor((a - X0) / pitch) - 1), i1 = Math.min(Math.floor((X1 - X0) / pitch), Math.ceil((b - X0) / pitch) + 1);
  g.fillStyle = col; for (let i = i0; i <= i1; i++) g.fillRect(X0 + i * pitch, -Y1, bar, Y1 - Y0);
  B(X0, Y1 - 5, X1, Y1, col); B(X0, Y0, X1, Y0 + 5, col); B(X0, (Y0 + Y1) / 2 - 2, X1, (Y0 + Y1) / 2 + 2, col);
}
function boards(X0, X1, Y0, Y1, a, b, pitch = 19) { g.fillStyle = FC.board; for (let x = Math.max(X0, Math.floor(a / pitch) * pitch); x < Math.min(X1, b); x += pitch) g.fillRect(x, -Y1, 1.3, Y1 - Y0); }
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
  for (const i of [1, 0]) { const q = geikoAt(u, i); if (q.inside) { stand(q.x, q.z > 700 ? 32 * smoother(ramp(q.z, 700, 730)) : 0, q.z, () => geikoFig(t, {view: 'b', walk: 1, seed: i * 2 + 1, kim: i ? '#9fc3d6' : '#e6c35a', obi: i ? '#7a3550' : '#b23a32'})); } }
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
  [[210, '#e6c35a', '#b23a32', 1], [360, '#9fc3d6', '#7a3550', 2]].forEach(([x, kim, obi, sd]) => stand(x + Math.sin(ph + sd) * 9 * start, F2, 712, () => geikoFig(t, {kim, obi, seed: sd, sway: Math.sin(ph + sd * 1.3) * start, lift: (.5 + .5 * Math.sin(ph + sd * 2)) * start, fan: 1, fanTurn: .5 + .5 * Math.sin(ph * 2 + sd)})));
  lit(284, F2 + 120, 700, 330, [255, 232, 190], .16);
  // 窗边的客人：背影。右边那位举起手机
  const up = smoother(ramp(u, 12.6, 13.3));
  stand(192, F2, 588, () => guestFig(t, {seed: 1, lean: -.02}));
  stand(394, F2, 592, () => guestFig(t, {seed: 3, raise: up * .9, hold: r => { if (r > .5) { g.rotate(-.05); fR(-5, -19, 10, 19, '#1c1f28'); fR(-4, -18, 8, 17, '#d9c489'); fC(-1, -11, 1.6, '#e6c35a'); fC(2, -10, 1.4, '#9fc3d6'); } }}));
  // 纸拉窗：两扇往两边拉开
  const o = smoother(ramp(u, FA.open0, FA.open1)), [x0, x1, y0, y1] = FA.win, hw = (x1 - x0) / 2;
  plane(Z + 4, () => { for (const s of [-1, 1]) { const xa = (s < 0 ? x0 : x0 + hw) + s * o * (hw - 6); B(xa, y0, xa + hw, y1, 'rgba(205,198,180,.96)'); g.fillStyle = '#5a4636'; for (let i = 0; i <= 4; i++) g.fillRect(xa + i * (hw - 2.4) / 4, -y1, 2.4, y1 - y0); for (let j = 0; j <= 5; j++) g.fillRect(xa, -y0 - j * (y1 - y0 - 2.4) / 5 - 2.4, hw, 2.4); B(xa, y0, xa + hw, y0 + 26, '#6a5240'); } });
}
function furuFacade(t, u, a, b) {
  const [dx0, dx1, , dh] = FA.door, [wx0, wx1, wy0, wy1] = FA.win;
  // 主屋：二层的料亭，烧杉板的黑墙
  B(-560, 0, 640, 900, FC.wall); boards(-560, 640, 292, 900, a, b);
  B(-560, 0, 640, 26, FC.stone); B(-560, 24, 640, 27, '#565a62');
  // 一楼：左右两段竖格子，中间是门洞
  lattice(-520, dx0 - 26, 30, 222, a, b); lattice(dx1 + 26, 520, 30, 222, a, b);
  for (const x of [-560, -534, dx0 - 26, dx0 - 12, dx1, dx1 + 14, 520, 546]) B(x, 0, x + 12, 245, FC.wood);
  B(-560, 222, 640, 246, FC.wood); B(dx0, dh, dx1, 224, '#30241e');
  { const q = g.createLinearGradient(0, -246, 0, -120); q.addColorStop(0, 'rgba(12,12,18,.5)'); q.addColorStop(1, 'rgba(12,12,18,0)'); g.fillStyle = q; g.fillRect(Math.max(a, -560), -246, Math.min(b, 640) - Math.max(a, -560), 126); }   // 庇底下的影子
  // 二楼：两侧是关着的格子窗，中间偏右是座敷的窗
  lattice(-470, -200, 340, 480, a, b, 9, 4.5, '#25272e', '#2f3138'); lattice(446, 540, 340, 480, a, b, 9, 4.5, '#25272e', '#2f3138'); lattice(-150, 100, 340, 480, a, b, 9, 4.5, '#25272e', '#2f3138');
  B(wx0 - 10, wy0 - 10, wx1 + 10, wy0, FC.wood); B(wx0 - 10, wy1, wx1 + 10, wy1 + 10, FC.wood); B(wx0 - 10, wy0, wx0, wy1, FC.wood); B(wx1, wy0, wx1 + 10, wy1, FC.wood);
  B(-560, 690, 640, 706, '#1f1b1a');
}
function sceneFurumachi(t, u) {
  const c = furuTrack(u); CAM.x = c[0]; CAM.y = c[1]; CAM.z = c[2];
  const Z = FA.Z, [dx0, dx1, , dh] = FA.door, [wx0, wx1, wy0, wy1] = FA.win;
  g.fillStyle = '#c3cedc'; g.fillRect(0, 0, W, H);
  // 左边：黑板塀后面是别栋的墙和一棵松
  plane(780, () => { B(-1700, 0, -380, 1000, '#32353d'); lattice(-900, -640, 330, 470, -2000, 0, 9, 4.5, '#262830', '#383a42'); });
  stand(-760, 0, 640, () => { fP([[-6, 0], [-10, -120, 4, -200], [14, -250, 2, -300]], '#4a3a30', 1, 16); for (const [x, y, r] of [[-46, -210, 60], [40, -238, 66], [-8, -292, 58], [58, -170, 40]]) { fE(x, y, r, r * .46, '#31503f'); fE(x, y - r * .2, r * .92, r * .32, '#f0f4f8'); fE(x + 4, y - r * .1, r * .8, r * .2, '#d5deea'); } });
  // 地面：湿的石板路，中间一条消雪管和它留下的锈色
  { const y0 = SY(0, Z + 20), q = g.createLinearGradient(0, y0, 0, Math.max(y0 + 1, H)); q.addColorStop(0, '#59616e'); q.addColorStop(1, '#3d4452'); g.fillStyle = q; g.fillRect(0, y0, W, Math.max(0, H - y0)); }
  if (CAM.y < 330) {
    quad([[-3000, 0, 352], [3000, 0, 352], [3000, 0, 322], [-3000, 0, 322]], 'rgba(132,96,70,.34)'); quad([[-3000, 0, 339], [3000, 0, 339], [3000, 0, 335], [-3000, 0, 335]], '#2c3038');
    for (let x = Math.floor((CAM.x - 500) / 110) * 110; x < CAM.x + 500; x += 110) { gEll(x, 337, 3.4, 3.4, '#9aa3b0'); const k = fract(t * 1.6 + x * .013); gEll(x + 9 + k * 12, 337, 8 + k * 14, 5 + k * 8, `rgba(214,226,240,${.3 * (1 - k)})`); }
    for (let i = 0; i < 26; i++) { const x = -1100 + rnd(i, 21) * 1900, z = 380 + rnd(i, 22) * 110; gEll(x, z, 22 + rnd(i, 23) * 40, 5 + rnd(i, 24) * 6, 'rgba(226,233,243,.2)'); }
  }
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
    const push = [7.55, 8.15].reduce((s, tc) => s + (u > tc - .25 ? Math.exp(-Math.max(0, u - tc) * 1.5) * Math.cos((u - tc) * 6.5) * smoother(ramp(u, tc - .25, tc)) : 0), 0);
    B(dx0 - 4, dh - 4, dx1 + 4, dh, '#2a201b');
    for (let i = 0; i < 4; i++) { const xa = dx0 + 3 + i * 41.5, sw = Math.sin(t * 1.3 + i * 1.7) * 1.2 + push * (i === 1 || i === 2 ? 15 : 5) * (i < 2 ? -1 : 1); fP([[xa, -(dh - 4)], [xa + 40, -(dh - 4)], [xa + 40 + sw, -150 + Math.abs(push) * 5], [xa + sw, -150 + Math.abs(push) * 5]], i % 2 ? '#efe9db' : '#e8e1d0'); }
    eave(-566, 646, 246, a, b, 1);
    // 窗下的栏杆、窗台上的雪
    B(wx0 - 14, wy0 - 4, wx1 + 14, wy0 + 3, '#3b2c25'); snowRun(wx0 - 12, wx1 + 12, wy0 + 3, 7, 9);
    // 门边的方灯
    B(104, 150, 132, 196, '#f3e6c4'); B(102, 196, 134, 201, FC.wood); B(102, 145, 134, 150, FC.wood); B(104, 172, 132, 173.5, 'rgba(90,70,50,.5)'); B(117.3, 150, 118.7, 196, 'rgba(90,70,50,.5)');
    snowRun(-1700, 640, 0, 11, 7, FC.snowSh); snowRun(-1700, 640, 0, 9, 7);
  });
  lit(118, 173, Z, 90, [255, 220, 160], .4);
  if (CAM.y < 330) {
    // 路上的艺伎（还没进门的）
    for (const i of [1, 0]) { const q = geikoAt(u, i); if (q.inside) continue; const kim = i ? '#9fc3d6' : '#e6c35a', obi = i ? '#7a3550' : '#b23a32', umc = i ? '#6a4a7a' : '#b23a32';
      footShadow(q.x, q.z, 24);
      stand(q.x, 0, q.z, () => { g.scale(1 - q.turn * .45, 1);
        if (q.side) geikoSide(t, {kim, obi, seed: i * 2 + 1, ph: q.dist / 38 * Math.PI, amp: q.moving, um: q.um, umc});
        else { geikoFig(t, {view: 'b', walk: u > (i ? FA.in2 : FA.in1) ? 1 : 0, seed: i * 2 + 1, kim, obi}); g.save(); g.translate(29, -98); g.rotate(.12); fP([[-2.6, -8], [0, 60, 2.6, -8]], umc); fP([[0, -8], [0, -22]], '#3a2c22', 1, 1.8); g.restore(); } }); }
    // 近处：路这一边的雪堤和一根路灯杆
    if (CAM.z < 150) plane(232, (a, b) => { B(-340, 0, -332, 900, '#262a31'); B(-343, 0, -329, 40, '#2f343c'); snowRun(a - 40, b + 40, -20, 30, 11, '#d6dfeb', 60, .3); });
    if (CAM.z < 150) plane(206, (a, b) => snowRun(a - 40, b + 40, -26, 30, 4, '#f4f7fa', 80, .3));
  }
  snow3d(t, 170, [244, 247, 252], 22);
}
