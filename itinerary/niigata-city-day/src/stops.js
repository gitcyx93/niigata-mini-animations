// ======== 第 5 版新画的四站：苗场王子酒店和巴士、旧斋藤家别邸、今代司酒造、万代 ========
// 每一站用自己的坐标（门在 X = 0），由 g_main.js 摆到街上各自的位置。天光由 g_main.js 统一压暗。
const vline = (x, y0, y1, w, c) => { g.fillStyle = c; g.fillRect(x, -y1, w, y1 - y0); };
// 一排人走一条折线：lead 到折线第二个点的时刻是 tD，后面的人各隔 gap 厘米
function troupe(t, pts, tD, v, i, gap = 68) { const d = v * (t - tD) - i * gap, p = pathAt(pts, d); return {x: p.x, z: p.z, dist: d}; }
const GUESTS = [{seed: 2, hat: 0, bag: 0, s: 1}, {seed: 4, hat: 1, bag: 1, s: .93}, {seed: 1, hat: 0, bag: 0, s: 1.04}];
function drawGuest(t, q, i, o = {}) { const w = GUESTS[i]; footShadow(q.x, q.z, 26, .3); stand(q.x, 0, q.z, () => { g.scale(w.s, w.s); guestSide(t, Object.assign({seed: w.seed, ph: q.dist / 70 * Math.PI, hat: w.hat, bag: w.bag}, o)); }); }

// ---- 巴士（侧面，车头朝右）。原点在前门下沿的中间 ----
function busFig(t, o = {}) {
  const {door = 0, lit = 0, seats = 9} = o, L = 1010, x0 = -L + 86;
  fE(x0 + L / 2, 4, L * .5, 7, 'rgba(8,10,18,.3)');
  fP([[x0, -52], [x0, -318, x0 + 26, -334], [56, -334], [86, -300, 86, -52], [80, -40], [x0 + 6, -40]], '#e9edf2');      // 车身
  fR(x0, -128, L, 12, '#3f6fb4'); fR(x0, -112, L, 4, '#c9a23c'); fR(x0, -64, L, 24, '#c7ced8');
  for (let i = 0; i < 9; i++) { const x = x0 + 34 + i * 92; fR(x, -292, 84, 132, lit ? '#f1d9a6' : '#44546c'); if (i < seats && (i * 7 + 3) % 5 < 4) { fC(x + 30, -196, 13, lit ? '#6a5a48' : '#2c3648'); fR(x + 14, -186, 32, 26, lit ? '#6a5a48' : '#2c3648'); } fR(x, -292, 84, 20, 'rgba(255,255,255,.12)'); }
  fP([[58, -300], [84, -292, 84, -170], [58, -170]], lit ? '#e6d4ae' : '#55667f');                                     // 前窗
    for (const x of [x0 + 150, x0 + 250, -110]) { fC(x, -42, 44, '#1d2029'); fC(x, -42, 22, '#8b93a0'); fC(x, -42, 8, '#3a404c'); fP([[x - 50, -52], [x - 46, -96, x, -96], [x + 46, -96, x + 50, -52]], '#d4dae2', 1, 5); }
  snowRun(x0 + 20, 60, 334, 9, 3, '#f2f5f9');
  fR(78, -92, 9, 16, lit ? '#fff3c8' : '#f3ead0'); fR(x0 - 2, -110, 6, 26, '#c8402c');
}
// ---- 苗场王子酒店：白色的板式高楼，一层是亮着的大堂，门廊在左；右边是雪墙和杉树 ----
// late：夜里回来。busX 是巴士前门的位置
const NB = {Z: 700, busZ: 520, walkZ: 470};
function cedar(x, h, seed) { return cedarK(x, 0, h * 1.25, seed); }
function cedarOld(x, h, seed) { fR(x - 7, -h * .25, 14, h * .25, '#3a2f2a'); for (let i = 0; i < 4; i++) { const y = h * (.18 + i * .2), w = h * (.3 - i * .055); fP([[x - w, -y], [x, -y - h * .34], [x + w, -y]], '#274436'); fP([[x - w * .5, -y - h * .14], [x, -y - h * .34], [x + w * .5, -y - h * .14]], '#e6ecf3'); } }
function drawNaeba(t, late) {
  plane(860, (a, b) => { for (let x = Math.floor(a / 150) * 150; x < b + 150; x += 150) if ((x > 420 && x < 1250) || (x < -1500 && x > -2400)) cedar(x + rnd(x, 3) * 40, 250 + rnd(x, 4) * 90, x); });
  plane(NB.Z, (a, b) => {
    const wall = late ? '#2c3550' : '#6b7c9c', band = late ? '#1c2236' : '#42516e';
    g.fillStyle = vg(-1600, -300, wall, band); g.fillRect(-1400, -3200, 1800, 3200);
    for (let y = 340; y < 3200; y += 112) { B(-1400, y - 6, 400, y, late ? '#3a4462' : '#8494b2'); for (let x = -1388; x <= 304; x += 124) { const r = rnd(Math.round(x / 62), Math.round(y / 112)), on = r < (late ? .18 : .07); B(x, y + 8, x + 96, y + 70, on ? (late ? '#f0cc8c' : '#e9d3a4') : band); B(x + 46, y + 8, x + 50, y + 70, wall); if (on) { g.fillStyle = 'rgba(150,90,40,.25)'; g.fillRect(x, -(y + 70), 96, 22); } B(x - 4, y + 2, x + 100, y + 8, late ? '#1c2236' : '#55647f'); } }
    g.fillStyle = 'rgba(255,255,255,.1)'; g.fillRect(-1400, -3200, 14, 3200); g.fillStyle = 'rgba(10,14,30,.28)'; g.fillRect(360, -3200, 40, 3200);
    B(-1400, 0, 400, 300, late ? '#1a2032' : '#33405a'); B(-1380, 20, 380, 280, '#f0cf96');                                   // 一层大堂的玻璃
    { const q = g.createLinearGradient(0, -280, 0, -20); q.addColorStop(0, 'rgba(150,90,40,.35)'); q.addColorStop(1, 'rgba(255,244,220,.2)'); g.fillStyle = q; g.fillRect(-1380, -280, 1760, 260); }
    for (let x = -1380; x < Math.min(380, b); x += 120) vline(x, 20, 280, 6, '#33405a');
    for (let i = 0; i < 9; i++) { const x = -1300 + i * 190 + Math.sin(t * .5 + i * 2) * 6; if (Math.abs(x + 60) < 110) continue; fE(x, -150, 13, 15, 'rgba(70,46,30,.4)'); fP([[x - 22, -20], [x - 20, -128, x, -134], [x + 20, -128, x + 22, -20]], 'rgba(70,46,30,.4)'); }
    B(-150, 20, 30, 250, '#fbe6ba'); vline(-62, 20, 250, 4, '#33405a');                                                       // 大门
    B(-260, 300, 140, 326, late ? '#141a2a' : '#2a3448'); text('NAEBA PRINCE HOTEL', -60, -306, 15, late ? '#ffe9bf' : '#e9e4d6', 600, 'center', 3, 'latin'); vline(-250, 0, 300, 14, '#2a3448'); vline(116, 0, 300, 14, '#2a3448'); snowRun(-266, 146, 326, 20, 2, late ? '#9aa8c6' : '#e9eef5');
    snowRun(-1500, -170, 0, 26, 5, late ? '#8a98b8' : '#dfe6f0'); snowRun(50, 2600, 0, 60, 6, late ? '#8a98b8' : '#dfe6f0', 0, .5); snowRun(420, 2600, 40, 120, 9, late ? '#9aa8c6' : '#eef2f7', 0, .4);   // 路边推起来的雪墙
  });
  plane(630, () => {
    pineK(-494, 0, 326, 8); pineK(-758, 0, 226, 4);
    driftK(-920, -300, 0, 42, 6);
  });
  lit(-60, 150, NB.Z, 260, [255, 206, 140], late ? .34 : .2); gGlow(-60, 640, 260, 60, [255, 206, 140], late ? .3 : .14);
}
// ---- 旧斋藤家别邸：白灰墙、瓦顶的门。镜头跟着两位客人走进门，里面是庭园：池、假山、带雪吊的松，左边是主屋的缘侧 ----
const SA = {Z: 520, tD: 0};
function yukitsuri(x, h) { fP([[x, 0], [x, -h]], '#6b5a44', 1, 5); g.strokeStyle = 'rgba(196,170,120,.85)'; g.lineWidth = 1.1; for (let i = 0; i < 11; i++) { const q = (i / 10 - .5) * 2; g.beginPath(); g.moveTo(x, -h); g.lineTo(x + q * h * .42, -h * .32 - Math.abs(q) * 6); g.stroke(); } fC(x, -h, 4, '#8a7448'); }
function pine(x, h, seed) { return pineK(x, 0, h * 1.15, seed + 2, true); }
function pineOld(x, h, seed) { fP([[x - 4, 0], [x - 10, -h * .5, x + 6, -h * .8]], '#4a3a30', 1, 13); for (const [dx, dy, r] of [[-h * .2, .62, .24], [h * .17, .74, .26], [-h * .02, .92, .22], [h * .24, .5, .17]]) { fE(x + dx, -h * dy, h * r, h * r * .46, '#2f4d3d'); fE(x + dx, -h * dy - h * r * .2, h * r * .9, h * r * .3, '#eef2f7'); } yukitsuri(x + 6, h * 1.24); }
const phoneFig = () => { g.rotate(-.05); fR(-5, -19, 10, 19, '#1c1f28'); fR(-4, -18, 8, 17, '#cfd9e6'); };
// 走进门的两位：背影，往里走，走到池边停下，一位举起手机拍假山，一位抬手指给同伴看
function saitoPair(t, i) { const d = clamp(108 * (t - SA.tD + 1.5 - i * .25), 0, 545 - i * 30); return {x: (i ? 62 : -8) - (i ? 20 : 50) * smoother(clamp((d - 330) / 200)), z: 462 + d, d, stop: d >= 545 - i * 30 ? 1 : 0, since: t - SA.tD + 1.5 - i * .25 - (545 - i * 30) / 108}; }
function drawSaito(t, part) {
  const Z = SA.Z, kp = kpAt(t);
  if (part === 0) {
  // 最里面：围墙和树
  plane(1700, () => { B(-1100, 0, 1300, 190, '#cfccc4'); B(-1100, 190, 1300, 206, '#3a3f4a'); snowRun(-1100, 1300, 204, 16, 3, '#eef2f7'); for (let i = 0; i < 6; i++) { const x = -950 + i * 400 + rnd(i, 71) * 150; cedar(x, 360 + rnd(i, 72) * 120, i); } });
  quad([[-1500, 0, Z], [1500, 0, Z], [1500, 0, 1700], [-1500, 0, 1700]], '#e6ebf3');                                           // 雪地
  // 假山：盖着雪的土丘，露出几块石头；上面三棵松，一座石灯笼，一道结了冰的小瀑布
  plane(1340, () => { g.translate(-20, 0); g.scale(1.25, 1.25);
    fP([[10, 0], [70, -120, 190, -168], [300, -214, 420, -176], [540, -120, 640, 0]], '#d5deea'); fP([[40, 0], [90, -104, 200, -150], [300, -192, 410, -158], [520, -108, 600, 0]], '#f1f4f8');
    for (const [x, y, w, h] of [[120, -40, 64, 46], [250, -92, 80, 54], [390, -70, 70, 50], [470, -24, 56, 36], [200, -16, 50, 30]]) { fP([[x - w / 2, y + h * .4], [x - w * .3, y - h * .5, x, y - h * .56], [x + w * .36, y - h * .4, x + w / 2, y + h * .4]], '#5a5f68'); fP([[x - w * .34, y - h * .3], [x - w * .1, y - h * .62, x + w * .12, y - h * .56], [x + w * .3, y - h * .36, x - w * .34, y - h * .3]], '#f4f7fa'); }
    fP([[318, -150], [322, -100, 312, -56], [318, -20, 306, 0], [336, 0], [330, -60, 338, -104], [334, -150]], '#bcd2e6');
    pine(150, 250, 1); pine(430, 290, 2); g.save(); g.translate(0, -150); pine(290, 210, 3); g.restore();
    g.save(); g.translate(545, 0); fR(-9, -70, 18, 70, '#8a8d92'); fP([[-22, -70], [22, -70], [14, -90], [-14, -90]], '#7a7d84'); fR(-10, -116, 20, 26, '#8a8d92'); fR(-4, -108, 8, 10, '#f3e6c4'); fP([[-28, -116], [28, -116], [0, -146]], '#7a7d84'); snowRun(-28, 28, 126, 12, 4, '#f2f5f9'); g.restore();
  });
  // 池：结了薄冰，边上一圈石头，一座小石桥
  gEll(300, 1200, 270, 96, '#f4f7fa'); gEll(300, 1200, 250, 84, '#44505c'); gEll(250, 1190, 150, 40, 'rgba(210,224,238,.28)');
  plane(1128, () => { for (let i = 0; i < 9; i++) { const x = 70 + i * 58 + rnd(i, 75) * 20; fE(x, -5, 16 + rnd(i, 76) * 10, 9, '#5a5f68'); fE(x, -11, 13 + rnd(i, 76) * 8, 5, '#f4f7fa'); } });
  // 左边：主屋。大广间朝庭园敞着，两位坐着喝抹茶
  plane(1260, () => {
    B(-900, 0, -150, 320, '#3a2f28'); B(-900, 0, -150, 46, '#5d4636'); B(-900, 42, -150, 50, '#8a6a4a');
    B(-760, 50, -210, 236, '#d9c79f'); for (const x of [-760, -580, -400, -216]) vline(x, 50, 236, 6, '#4a382b'); B(-760, 120, -210, 124, '#4a382b'); B(-910, 236, -140, 262, '#2a211b');
    fP([[-930, -262], [-110, -262], [-180, -344], [-900, -344]], '#3a3f4a'); snowRun(-936, -104, 262, 22, 3, '#e9eef5', 0, .5); fP([[-908, -282], [-132, -282], [-186, -344], [-900, -344]], '#dfe6f0');
  });
  lit(-480, 150, 1260, 260, [255, 220, 170], .22);
  [[-520, 1, 4], [-400, -1, 6]].forEach(([x, s, sd]) => stand(x, 50, 1240, () => { if (s < 0) g.scale(-1, 1); guestFig(t, {view: 'f', seed: sd, raise: .34 + .3 * kp.drink, hold: () => { fE(0, -2, 7.5, 5, '#3f5a48'); fE(0, -5, 6.5, 2, '#9fba6a'); }}); }));
  plane(1240, () => { g.save(); g.translate(-460, -112); fSteam(t, -44, 0, 60, 14, 6, .5, 2); fSteam(t, 44, 0, 60, 14, 6, .5, 8); g.restore(); });
  // 从门口到池边的铺石，扫过雪
  quad([[-120, 0, Z], [120, 0, Z], [330, 0, 1080], [-170, 0, 1080]], '#4d525b');
  for (const z of [600, 700, 810, 930]) quad([[-400, 0, z], [400, 0, z], [400, 0, z + 4], [-400, 0, z + 4]], 'rgba(60,64,72,.5)');
  quad([[-120, 0, Z], [-170, 0, 1080], [-1500, 0, 1080], [-1500, 0, Z]], '#e6ebf3'); quad([[120, 0, Z], [330, 0, 1080], [1500, 0, 1080], [1500, 0, Z]], '#e6ebf3');
  // 池边本来就有一对：一位站在假山前面摆姿势，一位背对我们给她拍
  stand(154, 0, 1118, () => { guestFig(t, {view: 'f', sit: 0, seed: 7, coat: '#7a3d48', acc: '#e8e4da', raise: .62 + .04 * Math.sin(t * 3), hold: () => { fP([[0, -2], [-3, -12]], '#d6b59c', 1, 2.4); fP([[0, -2], [3.4, -12]], '#d6b59c', 1, 2.4); }}); });
  const flash = Math.max(0, 1 - Math.abs(fract(t / 2.9) - .5) / .035);
  stand(219, 0, 1030, () => guestBack(t, {seed: 5, raise: .86, hold: phoneFig}));
  if (flash > 0) lit(233, 150, 1028, 40, [255, 255, 255], .7 * flash);
  // 刚走进来的两位
  for (const i of [1, 0]) { const q = saitoPair(t, i); if (q.z <= Z + 6) continue; const up = smoother(clamp(q.since / .5));
    footShadow(q.x, q.z, 26, .25); stand(q.x, 0, q.z, () => guestBack(t, {seed: i ? 4 : 2, step: q.d, moving: 1 - q.stop, raise: q.stop ? up * (i ? .55 : .86) : 0, hold: i ? undefined : phoneFig})); }
  return; }
  // 临街：白灰墙，石墙脚，瓦墙帽；中间是瓦顶的门；墙头探出一枝松
  plane(Z, (a, b) => {
    g.translate(38, 0); // 门洞对准两位游客和镜头，外墙边界不动
    for (const [x0, x1] of [[-598, -96], [96, 582]]) { B(x0, 0, x1, 34, '#6d7179'); B(x0, 34, x1, 206, '#d6d3cb'); B(x0, 196, x1, 206, '#bdb9af'); B(x0 - 4, 206, x1 + 4, 224, '#3a3f4a'); snowRun(x0 - 6, x1 + 6, 222, 20, x0, '#f2f5f9'); snowRun(x0, x1, 0, 22, x1, '#e6ecf4', 0, 1.6); }
    for (const s of [-1, 1]) { vline(s < 0 ? -96 : 80, 0, 222, 16, '#3b2c25'); }
    B(-108, 214, 108, 232, '#30241e'); fP([[-140, -232], [140, -232], [104, -336], [-104, -336]], '#3a3f4a');
    g.fillStyle = '#2c3039'; for (let x = -100; x < 104; x += 22) g.fillRect(x, -334, 3, 102);
    snowRun(-110, 110, 332, 20, 5, '#f2f5f9', 0, .5); snowRun(-146, 146, 226, 9, 6, '#f2f5f9', 0, .5);
    B(104, 60, 124, 170, '#c9b99a');
    fP([[-470, -150], [-430, -250, -330, -292], [-250, -318, -196, -300]], '#4a3a30', 1, 12); for (const [x, y, r] of [[-330, -300, 64], [-236, -312, 52], [-410, -262, 46]]) { fE(x, y, r, r * .42, '#2f4d3d'); fE(x, y - r * .18, r * .9, r * .28, '#eef2f7'); }
  });
}
function saitoActors(t) { for (const i of [1, 0]) { const q = saitoPair(t, i); if (q.z > SA.Z + 6 || q.d <= 0) continue; footShadow(q.x, q.z, 26, .25); stand(q.x, 0, q.z, () => guestBack(t, {seed: i ? 4 : 2, step: q.d, moving: 1})); } }
// ---- 今代司酒造：白墙黑板裙的酒藏，门上一大幅蓝布，白暖帘，杉玉；门里是试饮的柜台 ----
const KU = {Z: 520, tD: 0, out: [[60, 640], [20, 590], [-46, 446], [-3000, 446]]};
const kuraOut = t => { const d = 96 * (t - KU.tD - .2), p = pathAt(KU.out, d); return {x: p.x, z: p.z, dist: d}; };
function iceGuest(t, q) { footShadow(q.x, q.z, 26, .3); stand(q.x, 0, q.z, () => { guestSide(t, {seed: 3, ph: q.dist / 70 * Math.PI, hat: 1, coat: '#4a4651', acc: '#7fae8e'}); g.save(); g.translate(21, -126 - Math.abs(Math.sin(q.dist / 70 * Math.PI)) * 2); fP([[-4, 0], [4, 0], [0, 15]], '#c9a05a'); fC(0, -3, 5.4, '#f6f1e6'); fC(1.5, -8, 3.8, '#f6f1e6'); g.restore(); }, true); }
function drawKura(t) {
  const Z = KU.Z, kp = kpAt(t - .8), warm = .92 + .08 * Math.sin(t * 2.1);
  plane(Z, (a, b) => {
    // 上半截是鼠灰色的灰泥墙，两扇白框的藏窗；下半截是黑板墙；中间一道短短的瓦庇
    g.fillStyle = vg(-520, -290, '#4b4d54', '#62646b'); g.fillRect(-520, -520, 960, 230);
    g.fillStyle = vg(-290, 0, '#232122', '#302d2d'); g.fillRect(-520, -290, 960, 290); for (let x = Math.max(-520, Math.floor(a / 21) * 21); x < Math.min(440, b); x += 21) { g.fillStyle = 'rgba(0,0,0,.26)'; g.fillRect(x, -290, 1.5, 290); g.fillStyle = 'rgba(255,255,255,.03)'; g.fillRect(x + 2, -290, 1, 290); }
    B(-520, 0, 440, 16, '#6d7179');
    for (const x of [-410, 168]) { B(x - 8, 352, x + 98, 452, '#8d8f95'); B(x, 360, x + 90, 444, '#26272c'); B(x + 43, 360, x + 47, 444, '#3a3b42'); B(x - 14, 452, x + 104, 460, '#3a3f4a'); snowK(x - 16, x + 106, -460, 9, x); }
    fP([[-520, -520], [300, -520], [-108, -720]], '#56585f'); fP([[-540, -512], [-108, -722], [300, -512]], '#2a2c33', 1, 20); B(-524, 504, 300, 520, '#1f1b1a');
    roofK(-528, 448, -290, 16, {th: 12, eave: 6, seed: 3});
    // 左边：从庇上斜拉下来的遮阳暖帘，藏青底一个“酒”字
    fP([[-432, -284], [-150, -284], [-136, -44], [-418, -44]], '#1f2f5c'); g.fillStyle = 'rgba(255,255,255,.06)'; for (let i = 1; i < 4; i++) fP([[-432 + i * 70.5, -284], [-430 + i * 70.5, -284], [-416 + i * 70.5, -44], [-418 + i * 70.5, -44]], 'rgba(255,255,255,.07)');
    fP([[-418, -44], [-136, -44], [-136, -36], [-418, -36]], '#16224a'); text('酒', -284, -128, 104, '#e6e2d6', 700, 'center');
    // 门：门框，上面一块木匾；两边各一只提灯
    B(-104, 0, -90, 214, '#30241e'); B(90, 0, 104, 214, '#30241e'); B(-104, 204, 104, 214, '#30241e'); g.fillStyle = vg(-280, -222, '#4a3a2a', '#5e4a34'); g.fillRect(-96, -280, 192, 58); B(-96, 222, 96, 226, '#2a2018'); B(-96, 276, 96, 280, '#2a2018');
    for (const x of [-124, 124]) { fP([[x, -226], [x, -206]], '#1c1612', 1, 1.6); fE(x, -178, 15, 24, '#efe3c6'); fR(x - 8, -204, 16, 4, '#1c1612'); fR(x - 7, -156, 14, 4, '#1c1612'); }
    // 右边：摆着酒瓶的橱窗
    B(150, 56, 294, 204, '#2a2018'); g.fillStyle = vg(-198, -62, '#f3d9a0', '#e2bd7c'); g.fillRect(158, -198, 128, 136); for (let i = 0; i < 5; i++) { const x = 172 + i * 25, c = ['#2f4a34', '#4a3220', '#2f4a34', '#27405a', '#5a4a20'][i % 5], h = 58 + (i % 3) * 8; fR(x, -64 - h, 13, h, c); fR(x + 4, -64 - h - 16, 5, 17, c); fR(x + 1.5, -64 - h * .62, 10, 16, 'rgba(240,232,210,.9)'); } B(158, 62, 286, 66, '#5a4632');
    snowK(148, 296, -204, 8, 5); driftK(-520, -110, 0, 26, 3); driftK(110, 440, 0, 22, 4);
  });
  for (const x of [-124, 124]) lit(x, 178, Z, 70, [255, 220, 160], .4);
  lit(224, 130, Z, 170, [255, 210, 150], .22);
  hole(-90, 90, 0, 204, Z, () => {
    plane(840, () => { const q = g.createLinearGradient(0, -260, 0, 0); q.addColorStop(0, '#2a1d14'); q.addColorStop(1, '#5a3f28'); g.fillStyle = q; g.fillRect(-400, -260, 800, 260);
      for (let r = 0; r < 3; r++) { fR(-240, -70 - r * 52, 480, 3.5, '#24160f'); for (let i = 0; i < 20; i++) { const x = -232 + i * 23.5, y = -70 - r * 52, c = ['#3d5a3a', '#5a3a22', '#2f4a6a', '#3d5a3a', '#e8e2d2'][(i * 3 + r) % 5]; fR(x, y - 34, 11, 34, c); fR(x + 3.4, y - 45, 4.2, 12, c); fR(x + 1, y - 24, 9, 11, '#efe6d0'); } } });
    quad([[-400, 0, Z], [400, 0, Z], [400, 0, 840], [-400, 0, 840]], '#3a332c');
    stand(-150, 0, 760, () => { for (let i = 0; i < 2; i++) { g.save(); g.translate(i * 64, -i * 0); fE(0, -3, 30, 6, '#8a7a5a'); fR(-30, -62, 60, 60, '#e6dcc0'); fE(0, -62, 30, 6, '#d9cdae'); fR(-30, -44, 60, 5, '#b89a5a'); fR(-30, -22, 60, 5, '#b89a5a'); fC(0, -33, 11, '#c8402c'); g.restore(); } });   // 菰樽
    stand(0, 0, 720, () => { g.translate(0, -2); guestFig(t, {view: 'f', sit: 0, seed: 5, coat: '#2a4a7a', acc: '#e8e4da', raise: .5 + .2 * Math.sin(t * 1.6), hold: () => { g.rotate(-1.1 - .3 * Math.sin(t * 1.6)); fR(-4, -26, 8, 26, '#3d5a3a'); fR(-1.6, -36, 3.2, 11, '#3d5a3a'); fR(-3.4, -18, 6.8, 9, '#efe6d0'); }}); });                    // 柜台里倒酒的人
    plane(670, () => { B(-160, 0, 160, 98, '#4a3524'); B(-160, 92, 160, 100, '#7a5636'); for (let i = 0; i < 9; i++) vline(-150 + i * 37, 4, 90, 1.5, '#3a281a'); for (let i = 0; i < 5; i++) { fR(-36 + i * 18, -108, 7, 8, '#f3efe6'); } });
    lit(0, 170, 700, 230, [255, 206, 140], .42 * warm);
    [[-57, 1, 8], [58, -1, 11]].forEach(([x, s, sd]) => stand(x, 0, 612, () => { if (s < 0) g.scale(-1, 1); guestBack(t, {seed: sd, raise: kp.raise * .86, hold: q => { g.rotate(.3 * q + kp.drink * .5); fR(-3.4, -7, 6.8, 7, '#f3efe6'); }}); }));
    if (kp.clink > 0) lit(0, 150, 620, 30, [255, 240, 200], .4 * kp.clink);
    { const q = kuraOut(t); if (q.dist > -60 && q.z > Z) iceGuest(t, q); }
  });
  plane(Z, () => {
    const push = [0].reduce((s, d) => { const tc = KU.tD + 1.1; return s + (t > tc - .25 ? Math.exp(-Math.max(0, t - tc) * 1.6) * Math.cos((t - tc) * 6.5) * smoother(ramp(t, tc - .25, tc)) : 0); }, 0);
    for (let i = 0; i < 4; i++) { const xa = -88 + i * 44.2, sw = Math.sin(t * 1.3 + i * 1.7) * 1.2 + push * (i === 1 ? 13 : 4); fP([[xa, -204], [xa + 43, -204], [xa + 43 + sw, -182 + Math.abs(push) * 4], [xa + sw, -182 + Math.abs(push) * 4]], i % 2 ? '#f1ede2' : '#e9e4d6'); }
    const sw = Math.sin(t * .9) * 2; fP([[150, -262], [150 + sw * .4, -236]], '#3a2c22', 1, 1.6); fC(150 + sw, -208, 29, '#5d5a34'); fC(150 + sw - 6, -214, 22, '#6d6a3e'); snowRun(150 + sw - 22, 150 + sw + 22, 226, 9, 2, '#f2f5f9');    // 杉玉
  });
  gGlow(0, 470, 110, 50, [255, 206, 140], .2);
}
function kuraActors(t) { const q = kuraOut(t); if (q.z <= KU.Z && q.dist < 900) iceGuest(t, q); }
// ---- 万代：百货店的橱窗和门，暗红色的墙板，后面是亮着窗的高楼。檐下一排灯从左到右亮起来 ----
const BD = {Z: 520, tOn: 0};
function drawBandai(t, part) {
  const Z = BD.Z;
  if (part === 0) {
  plane(1000, (a, b) => { B(-420, 0, 330, 2900, '#3a3148'); for (let y = 640; y < 2900; y += 96) for (let x = -400; x < 310; x += 58) { const r = rnd(Math.round(x / 58), Math.round(y / 96) + 7); B(x, y, x + 42, y + 58, r < .5 ? '#f0cc8c' : '#2a2438'); } });
  return; }
  plane(Z, (a, b) => {
    // 红砖色的老百货店：石头墙脚，一根根壁柱，拱顶的橱窗，檐下一排灯
    g.fillStyle = vg(-560, 0, '#431e22', '#62302f'); g.fillRect(-520, -560, 960, 560); B(-520, 0, 440, 30, '#6a6560'); B(-520, 28, 440, 32, '#4a4642');
    for (const x of [-520, -286, -66, 150, 394]) { g.fillStyle = vg(-560, -30, '#52262a', '#6f3936'); g.fillRect(x, -560, 30, 530); g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(x + 30, -560, 4, 530); }
    for (const cx of [-388, -170, 56, 286]) { g.fillStyle = '#2e1418'; g.beginPath(); g.moveTo(cx - 44, -330); g.lineTo(cx - 44, -470); g.ellipse(cx, -470, 44, 44, 0, Math.PI, TAU); g.lineTo(cx + 44, -330); g.closePath(); g.fill(); fR(cx - 1.5, -512, 3, 182, '#52262a'); fR(cx - 44, -424, 88, 3, '#52262a'); fR(cx - 50, -330, 100, 6, '#7a4a44'); }
    const arch = (x0, x1, kind) => { const cx = (x0 + x1) / 2, rw = (x1 - x0) / 2, path = () => { g.beginPath(); g.moveTo(x0, -34); g.lineTo(x0, -186); g.ellipse(cx, -186, rw, 44, 0, Math.PI, TAU); g.lineTo(x1, -34); g.closePath(); };
      g.fillStyle = '#24100f'; g.save(); g.translate(0, 0); g.beginPath(); g.moveTo(x0 - 7, -30); g.lineTo(x0 - 7, -186); g.ellipse(cx, -186, rw + 7, 51, 0, Math.PI, TAU); g.lineTo(x1 + 7, -30); g.closePath(); g.fill(); g.restore();
      path(); g.fillStyle = vg(-232, -34, '#fff1d2', '#f0d6a8'); g.fill(); g.save(); path(); g.clip();
      if (kind === 0 || kind === 2) for (const dx of [-46, 40]) { g.save(); g.translate(cx + dx, -34); fP([[-20, 0], [-22, -88, -15, -132], [15, -132], [22, -88, 20, 0]], kind ? '#b8443a' : '#3d5a78'); fC(0, -146, 10, '#e6d6c2'); fR(-2.5, -138, 5, 8, '#e6d6c2'); fR(-14, -134, 28, 9, kind ? '#e9dfc6' : '#c9a23c'); g.restore(); }
      if (kind === 1) for (let i = 0; i < 5; i++) { const w = 30 - i * 3; fR(cx - 60 + i * 28 - w / 2, -34 - 26 - (i % 2) * 22, w, 26 + (i % 2) * 22, ['#c8402c', '#e9dfc6', '#3d5a78', '#c9a23c', '#7fae8e'][i]); fR(cx - 60 + i * 28 - 1.5, -34 - 26 - (i % 2) * 22, 3, 26 + (i % 2) * 22, '#f6f1e4'); }
      if (kind === 3) for (let i = 0; i < 3; i++) { const x = cx - 54 + i * 54 + Math.sin(t * .6 + i * 2.2) * 5; fE(x, -150, 12, 14, 'rgba(80,50,40,.4)'); fP([[x - 20, -30], [x - 19, -130, x, -136], [x + 19, -130, x + 20, -30]], 'rgba(80,50,40,.4)'); }
      g.fillStyle = 'rgba(120,70,30,.18)'; g.fillRect(x0, -232, x1 - x0, 70); fR(cx - 1.5, -232, 3, 198, '#24100f'); g.restore(); };
    arch(-482, -294, 0); arch(-258, -78, 1); arch(-34, 142, 3); arch(188, 384, 2);
    // 大门上的雨棚：红白相间的布，下沿是一排小圆弧
    for (let i = 0; i < 10; i++) { const x = -44 + i * 19.6; fP([[x, -262], [x + 19.6, -262], [x + 19.6, -238], [x + 9.8, -230, x, -238]], i % 2 ? '#efe6d2' : '#a8322c'); }
    B(-530, 250, 450, 268, '#2a1c1e'); snowK(-534, 454, -268, 18, 6);
    for (let i = 0; i < 40; i++) { const x = -516 + i * 24.4, on = clamp((t - BD.tOn - i * .045) / .18); fC(x, -244, 3.2, on > 0 ? '#ffe9b0' : '#5a4a44'); }
    B(400, 300, 432, 520, '#2a1c1e'); B(404, 304, 428, 516, '#e9dfc6');
    B(-524, 546, 444, 560, '#1f1b1a'); driftK(-520, -300, 0, 18, 8); driftK(200, 440, 0, 16, 9);
  });
  g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 40; i += 2) { const on = clamp((t - BD.tOn - i * .045) / .18); if (on > 0) glowAt([255, 220, 150], .32 * on, SX(-516 + i * 24.4, Z), SY(244, Z), 26 * kZ(Z)); } g.globalCompositeOperation = 'source-over';
  for (const [x, r] of [[-395, 120], [-175, 120], [45, 110], [275, 120]]) gGlow(x, 480, r, 44, [255, 214, 150], .22);
}
// ---- 路边的钟（上面带一盏街灯）：钟面没有数字，只有刻度和两根针；天暗了灯才亮 ----
function clockPole(X, hh, mm, night, Z = 470) {
  const CY = -246, R = 40; footShadow(X, Z, 20, .25);
  stand(X, 0, Z, () => {
    fR(-3.6, -330, 7.2, 330, '#262a31'); fR(-8, -16, 16, 16, '#2f343c'); snowRun(-13, 13, 0, 9, X, '#eef2f7');
    fP([[0, -326], [0, -350], [12, -372, 40, -370]], '#262a31', 1, 5); fP([[28, -370], [54, -370], [50, -352], [32, -352]], '#262a31'); fE(41, -350, 9, 5.5, night > .3 ? '#ffe9b0' : '#aeb4be');   // 街灯
    fC(0, CY, R + 5.5, '#262a31'); fC(0, CY, R, night > .3 ? '#fff3d2' : '#f1f3f5');
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; fP([[Math.sin(a) * (R - 8), CY - Math.cos(a) * (R - 8)], [Math.sin(a) * (R - 3), CY - Math.cos(a) * (R - 3)]], '#3a3f4a', 1, i % 3 ? 1.5 : 3); }
    const ha = (hh % 12 + mm / 60) / 12 * TAU, ma = mm / 60 * TAU;
    fP([[0, CY], [Math.sin(ha) * R * .5, CY - Math.cos(ha) * R * .5]], '#20242c', 1, 4.6); fP([[0, CY], [Math.sin(ma) * R * .78, CY - Math.cos(ma) * R * .78]], '#20242c', 1, 3); fC(0, CY, 3.4, '#c8402c');
    snowRun(-30, 30, -CY + R + 2, 8, X + 1, '#eef2f7');
  });
  if (night > .3) { lit(X + 41, 348, Z, 140, [255, 222, 160], .5 * ramp(night, .3, .7)); gGlow(X + 30, Z - 30, 120, 50, [255, 222, 160], .22 * ramp(night, .3, .7)); }
}
// 房子的侧墙（在两栋房子之间的空当里看得到，往里收）
function sideWall(X, h, c, zb = 1150) { quad([[X, 0, 520], [X, h, 520], [X, h, zb], [X, 0, zb]], c); }
