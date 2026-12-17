// ======== 第 5 版新画的四站：苗场王子酒店和巴士、旧斋藤家别邸、今代司酒造、万代 ========
// 每一站用自己的坐标（门在 X = 0），由 g_main.js 摆到街上各自的位置。天光由 g_main.js 统一压暗。
const vline = (x, y0, y1, w, c) => { g.fillStyle = c; g.fillRect(x, -y1, w, y1 - y0); };
// 一排人走一条折线：lead 到折线第二个点的时刻是 tD，后面的人各隔 gap 厘米
function troupe(t, pts, tD, v, i, gap = 68) { const d = v * (t - tD) - i * gap, p = pathAt(pts, d); return {x: p.x, z: p.z, dist: d}; }
const GUESTS = [{seed: 2, hat: 0, bag: 0, s: 1}, {seed: 4, hat: 1, bag: 1, s: .93}, {seed: 1, hat: 0, bag: 0, s: 1.04}];
function drawGuest(t, q, i, o = {}) { const w = GUESTS[i]; footShadow(q.x, q.z, 26, .3); stand(q.x, 0, q.z, () => { g.scale(w.s, w.s); guestSide(t, Object.assign({seed: w.seed, ph: q.dist / 70 * Math.PI, hat: w.hat, bag: w.bag}, o)); }); }

// ---- 巴士（侧面，车头朝右）。原点在前门下沿的中间 ----
function busFig(t, o = {}) {
  const {door = 0, lit = 0} = o, L = 1010, x0 = -L + 86;
  fE(x0 + L / 2, 4, L * .5, 7, 'rgba(8,10,18,.3)');
  fP([[x0, -52], [x0, -318, x0 + 26, -334], [56, -334], [86, -300, 86, -52], [80, -40], [x0 + 6, -40]], '#e9edf2');      // 车身
  fR(x0, -128, L, 12, '#3f6fb4'); fR(x0, -112, L, 4, '#c9a23c'); fR(x0, -64, L, 24, '#c7ced8');
  for (let i = 0; i < 9; i++) { const x = x0 + 34 + i * 92; fR(x, -292, 84, 132, lit ? '#f1d9a6' : '#44546c'); if ((i * 7 + 3) % 5 < 3) { fC(x + 30, -196, 13, lit ? '#6a5a48' : '#2c3648'); fR(x + 14, -186, 32, 26, lit ? '#6a5a48' : '#2c3648'); } fR(x, -292, 84, 20, 'rgba(255,255,255,.12)'); }
  fP([[58, -300], [84, -292, 84, -170], [58, -170]], lit ? '#e6d4ae' : '#55667f');                                     // 前窗
  fR(-27, -276, 54, 228, '#2a3140'); fR(-25 + door * 2, -274, 24 - door * 20, 224, '#7d8da6'); fR(1 + door * 18, -274, 24 - door * 20, 224, '#7d8da6');   // 前门
  if (door > .5) fR(-22, -56, 44, 8, '#8a8f98');
  for (const x of [x0 + 150, x0 + 250, -110]) { fC(x, -42, 44, '#1d2029'); fC(x, -42, 22, '#8b93a0'); fC(x, -42, 8, '#3a404c'); fP([[x - 50, -52], [x - 46, -96, x, -96], [x + 46, -96, x + 50, -52]], '#d4dae2', 1, 5); }
  snowRun(x0 + 20, 60, 334, 9, 3, '#f2f5f9');
  fR(78, -92, 9, 16, lit ? '#fff3c8' : '#f3ead0'); fR(x0 - 2, -110, 6, 26, '#c8402c');
}
// ---- 苗场王子酒店：白色的板式高楼，一层是亮着的大堂，门廊在左；右边是雪墙和杉树 ----
// late：夜里回来。busX 是巴士前门的位置
const NB = {Z: 700, busZ: 520, walkZ: 470};
function cedar(x, h, seed) { fR(x - 7, -h * .25, 14, h * .25, '#3a2f2a'); for (let i = 0; i < 4; i++) { const y = h * (.18 + i * .2), w = h * (.3 - i * .055); fP([[x - w, -y], [x, -y - h * .34], [x + w, -y]], '#274436'); fP([[x - w * .5, -y - h * .14], [x, -y - h * .34], [x + w * .5, -y - h * .14]], '#e6ecf3'); } }
function drawNaeba(t, late) {
  plane(860, (a, b) => { for (let x = Math.floor(a / 150) * 150; x < b + 150; x += 150) if (x > 420 || x < -1500) cedar(x + rnd(x, 3) * 40, 470 + rnd(x, 4) * 260, x); });
  plane(NB.Z, (a, b) => {
    const wall = late ? '#2c3550' : '#6b7c9c', band = late ? '#1c2236' : '#42516e';
    B(-1400, 0, 400, 3200, wall);
    for (let y = 330; y < 3200; y += 112) { B(-1400, y, 400, y + 56, band); for (let x = Math.max(-1390, Math.floor(a / 62) * 62); x < Math.min(390, b); x += 62) { const r = rnd(Math.round(x / 62), Math.round(y / 112)); if (y > 780 && r < (late ? .34 : .16)) B(x + 4, y + 4, x + 54, y + 52, late ? '#f0cc8c' : '#e9d3a4'); } }
    B(-1400, 0, 400, 300, late ? '#1a2032' : '#33405a'); B(-1380, 20, 380, 280, '#f0cf96');                                   // 一层大堂的玻璃
    { const q = g.createLinearGradient(0, -280, 0, -20); q.addColorStop(0, 'rgba(150,90,40,.35)'); q.addColorStop(1, 'rgba(255,244,220,.2)'); g.fillStyle = q; g.fillRect(Math.max(a, -1380), -280, Math.min(b, 380) - Math.max(a, -1380), 260); }
    for (let x = Math.max(-1380, Math.floor(a / 120) * 120); x < Math.min(380, b); x += 120) vline(x, 20, 280, 6, '#33405a');
    for (let i = 0; i < 9; i++) { const x = -1300 + i * 190 + Math.sin(t * .5 + i * 2) * 6; if (Math.abs(x + 60) < 110) continue; fE(x, -150, 13, 15, 'rgba(70,46,30,.4)'); fP([[x - 22, -20], [x - 20, -128, x, -134], [x + 20, -128, x + 22, -20]], 'rgba(70,46,30,.4)'); }
    B(-150, 20, 30, 250, '#fbe6ba'); vline(-62, 20, 250, 4, '#33405a');                                                       // 大门
    B(-260, 300, 140, 326, late ? '#141a2a' : '#2a3448'); vline(-250, 0, 300, 14, '#2a3448'); vline(116, 0, 300, 14, '#2a3448'); snowRun(-266, 146, 326, 20, 2, late ? '#9aa8c6' : '#e9eef5');
    snowRun(-1500, -170, 0, 26, 5, late ? '#8a98b8' : '#dfe6f0'); snowRun(50, 2600, 0, 60, 6, late ? '#8a98b8' : '#dfe6f0', 0, .5); snowRun(420, 2600, 40, 120, 9, late ? '#9aa8c6' : '#eef2f7', 0, .4);   // 路边推起来的雪墙
  });
  lit(-60, 150, NB.Z, 260, [255, 206, 140], late ? .34 : .2); gGlow(-60, 640, 260, 60, [255, 206, 140], late ? .3 : .14);
}
// ---- 旧斋藤家别邸：白灰墙、瓦顶的门，门里是铺石的前庭、带雪吊的松、缘侧上喝抹茶的人 ----
const SA = {Z: 520, tD: 0, path: [[-3000, 440], [-64, 440], [14, 640], [420, 690]]};
function yukitsuri(x, h) { fP([[x, 0], [x, -h]], '#6b5a44', 1, 5); g.strokeStyle = 'rgba(196,170,120,.85)'; g.lineWidth = 1.1; for (let i = 0; i < 11; i++) { const q = (i / 10 - .5) * 2; g.beginPath(); g.moveTo(x, -h); g.lineTo(x + q * h * .42, -h * .32 - Math.abs(q) * 6); g.stroke(); } fC(x, -h, 4, '#8a7448'); }
function pine(x, h, seed) { fP([[x - 4, 0], [x - 10, -h * .5, x + 6, -h * .8]], '#4a3a30', 1, 13); for (const [dx, dy, r] of [[-h * .2, .62, .24], [h * .17, .74, .26], [-h * .02, .92, .22], [h * .24, .5, .17]]) { fE(x + dx, -h * dy, h * r, h * r * .46, '#2f4d3d'); fE(x + dx, -h * dy - h * r * .2, h * r * .9, h * r * .3, '#eef2f7'); } yukitsuri(x + 6, h * 1.24); }
function drawSaito(t) {
  const Z = SA.Z, kp = kpAt(t);
  // 里面：主屋、庭园（先画，墙后画，墙会挡住下半截）
  plane(900, () => {
    B(-460, 0, 520, 330, '#3a2f28'); B(-460, 0, 520, 46, '#5d4636'); B(-460, 42, 520, 50, '#8a6a4a');                         // 主屋和缘侧
    B(-250, 50, 250, 236, '#d9c79f'); for (const x of [-250, -170, 170, 244]) vline(x, 50, 236, 6, '#4a382b'); B(-330, 50, -250, 236, '#e6dcc4'); B(250, 50, 330, 236, '#e6dcc4'); for (let j = 0; j < 4; j++) { B(-330, 50 + j * 46, -250, 53 + j * 46, '#5a4636'); B(250, 50 + j * 46, 330, 53 + j * 46, '#5a4636'); }
    B(-140, 110, 140, 114, '#4a382b'); B(-470, 236, 530, 262, '#2a211b');
    fP([[-500, -262], [560, -262], [470, -372], [-410, -372]], '#3a3f4a'); snowRun(-506, 566, 262, 24, 3, '#e9eef5', 0, .5); fP([[-470, -282], [530, -282], [462, -372], [-402, -372]], '#dfe6f0'); snowRun(-404, 464, 366, 18, 7, '#eef2f7', 0, .5);
  });
  lit(0, 150, 900, 240, [255, 220, 170], .22);
  [[-62, 1, 4], [58, -1, 6]].forEach(([x, s, sd]) => stand(x, 50, 880, () => { if (s < 0) g.scale(-1, 1); const r = .34 + .3 * kp.drink; guestFig(t, {view: 'f', seed: sd, raise: r, hold: () => { fE(0, -2, 7.5, 5, '#3f5a48'); fE(0, -5, 6.5, 2, '#9fba6a'); }}); }));
  plane(880, () => { g.save(); g.translate(0, -112); fSteam(t, -44, 0, 60, 14, 6, .5, 2); fSteam(t, 44, 0, 60, 14, 6, .5, 8); g.restore(); });
  quad([[-900, 0, Z], [900, 0, Z], [900, 0, 900], [-900, 0, 900]], '#e4eaf2');                                               // 庭园的雪地
  quad([[-110, 0, Z], [110, 0, Z], [130, 0, 880], [-130, 0, 880]], '#4d525b');                                               // 铺石的前庭，扫过雪
  for (const z of [590, 670, 760]) quad([[-116, 0, z], [116, 0, z], [117, 0, z + 4], [-117, 0, z + 4]], '#3c4048');
  plane(720, () => { pine(-250, 300, 1); pine(300, 340, 2); fR(170, -70, 22, 70, '#8a8d92'); fP([[156, -70], [206, -70], [196, -92], [166, -92]], '#7a7d84'); fR(170, -118, 22, 26, '#8a8d92'); fP([[150, -118], [212, -118], [181, -150]], '#7a7d84'); snowRun(150, 212, 128, 12, 4, '#f2f5f9'); });
  for (let i = 2; i >= 0; i--) { const q = troupe(t, SA.path, SA.tD, 110, i); if (q.z > Z && q.x < 110) drawGuest(t, q, i, {breath: 0}); }
  // 临街：白灰墙，石墙脚，瓦墙帽；中间是瓦顶的门
  plane(Z, (a, b) => {
    for (const [x0, x1] of [[-560, -96], [96, 620]]) { B(x0, 0, x1, 34, '#6d7179'); B(x0, 34, x1, 206, '#d6d3cb'); B(x0, 196, x1, 206, '#bdb9af'); B(x0 - 4, 206, x1 + 4, 224, '#3a3f4a'); snowRun(x0 - 6, x1 + 6, 222, 20, x0, '#f2f5f9'); snowRun(x0, x1, 0, 13, x1, '#e6ecf4'); }
    for (const s of [-1, 1]) { vline(s < 0 ? -96 : 80, 0, 222, 16, '#3b2c25'); }
    B(-108, 214, 108, 232, '#30241e'); fP([[-140, -232], [140, -232], [104, -336], [-104, -336]], '#3a3f4a');
    g.fillStyle = '#2c3039'; for (let x = -100; x < 104; x += 22) g.fillRect(x, -334, 3, 102);
    snowRun(-110, 110, 332, 20, 5, '#f2f5f9', 0, .5); snowRun(-146, 146, 226, 9, 6, '#f2f5f9', 0, .5);
    B(104, 60, 124, 170, '#c9b99a');
    fP([[-470, -150], [-430, -250, -330, -292], [-250, -318, -196, -300]], '#4a3a30', 1, 12); for (const [x, y, r] of [[-330, -300, 64], [-236, -312, 52], [-410, -262, 46]]) { fE(x, y, r, r * .42, '#2f4d3d'); fE(x, y - r * .18, r * .9, r * .28, '#eef2f7'); }
  });
}
function saitoActors(t) { for (let i = 2; i >= 0; i--) { const q = troupe(t, SA.path, SA.tD, 110, i); if (q.z <= SA.Z) drawGuest(t, q, i); } }
// ---- 今代司酒造：白墙黑板裙的酒藏，门上一大幅蓝布，白暖帘，杉玉；门里是试饮的柜台 ----
const KU = {Z: 520, tD: 0, path: [[-3000, 440], [-70, 440], [-20, 560], [300, 580]]};
function drawKura(t) {
  const Z = KU.Z, kp = kpAt(t - .8), warm = .92 + .08 * Math.sin(t * 2.1);
  plane(Z, (a, b) => {
    B(-520, 0, 440, 520, '#c9cac8'); B(-520, 0, 440, 462, '#2b2929'); g.fillStyle = '#211f20'; for (let x = Math.max(-520, Math.floor(a / 17) * 17); x < Math.min(440, b); x += 17) g.fillRect(x, -462, 1.3, 462);
    B(-520, 462, 440, 468, '#3a3636'); B(-520, 0, 440, 14, '#6d7179');
    for (const x of [-420, 300]) { B(x, 330, x + 90, 430, '#2b2929'); B(x + 8, 338, x + 82, 422, '#3d3a38'); B(x - 6, 430, x + 96, 438, '#3a3f4a'); }                 // 藏的小窗
    B(-200, 212, 200, 410, '#1f2f5c'); B(-200, 404, 200, 410, '#16224a'); g.fillStyle = 'rgba(255,255,255,.05)'; for (let x = -200; x < 200; x += 50) g.fillRect(x, -404, 1.5, 192);   // 蓝布
    B(-104, 0, -90, 212, '#30241e'); B(90, 0, 104, 212, '#30241e'); B(-104, 204, 104, 214, '#30241e');
    fP([[-520, -520], [440, -520], [-40, -720]], '#c9cac8'); fP([[-540, -512], [-40, -722], [460, -512]], '#2a2c33', 1, 20); fP([[-534, -528], [-40, -736], [454, -528]], '#e9eef5', 1, 16);
    B(-70, 560, -10, 630, '#2b2929'); B(-524, 504, 444, 520, '#1f1b1a');
    snowRun(-524, -104, 0, 26, 3, '#e6ecf4', 0, 1.6); snowRun(104, 444, 0, 22, 4, '#e6ecf4', 0, 1.6);
  });
  hole(-90, 90, 0, 204, Z, () => {
    plane(840, () => { const q = g.createLinearGradient(0, -260, 0, 0); q.addColorStop(0, '#2a1d14'); q.addColorStop(1, '#5a3f28'); g.fillStyle = q; g.fillRect(-400, -260, 800, 260);
      for (let r = 0; r < 3; r++) { fR(-240, -70 - r * 52, 480, 3.5, '#24160f'); for (let i = 0; i < 20; i++) { const x = -232 + i * 23.5, y = -70 - r * 52, c = ['#3d5a3a', '#5a3a22', '#2f4a6a', '#3d5a3a', '#e8e2d2'][(i * 3 + r) % 5]; fR(x, y - 34, 11, 34, c); fR(x + 3.4, y - 45, 4.2, 12, c); fR(x + 1, y - 24, 9, 11, '#efe6d0'); } } });
    quad([[-400, 0, Z], [400, 0, Z], [400, 0, 840], [-400, 0, 840]], '#3a332c');
    stand(-150, 0, 760, () => { for (let i = 0; i < 2; i++) { g.save(); g.translate(i * 64, -i * 0); fE(0, -3, 30, 6, '#8a7a5a'); fR(-30, -62, 60, 60, '#e6dcc0'); fE(0, -62, 30, 6, '#d9cdae'); fR(-30, -44, 60, 5, '#b89a5a'); fR(-30, -22, 60, 5, '#b89a5a'); fC(0, -33, 11, '#c8402c'); g.restore(); } });   // 菰樽
    stand(0, 0, 720, () => { g.translate(0, -2); guestFig(t, {view: 'f', sit: 0, seed: 5, coat: '#2a4a7a', acc: '#e8e4da', raise: .5 + .2 * Math.sin(t * 1.6), hold: () => { g.rotate(-1.1 - .3 * Math.sin(t * 1.6)); fR(-4, -26, 8, 26, '#3d5a3a'); fR(-1.6, -36, 3.2, 11, '#3d5a3a'); fR(-3.4, -18, 6.8, 9, '#efe6d0'); }}); });                    // 柜台里倒酒的人
    plane(670, () => { B(-160, 0, 160, 98, '#4a3524'); B(-160, 92, 160, 100, '#7a5636'); for (let i = 0; i < 9; i++) vline(-150 + i * 37, 4, 90, 1.5, '#3a281a'); for (let i = 0; i < 5; i++) { fR(-36 + i * 18, -108, 7, 8, '#f3efe6'); } });
    lit(0, 170, 700, 230, [255, 206, 140], .42 * warm);
    [[-66, 1, 8], [70, -1, 11]].forEach(([x, s, sd]) => stand(x, 0, 612, () => { if (s < 0) g.scale(-1, 1); guestBack(t, {seed: sd, raise: kp.raise * .86, hold: q => { g.rotate(.3 * q + kp.drink * .5); fR(-3.4, -7, 6.8, 7, '#f3efe6'); }}); }));
    if (kp.clink > 0) lit(0, 150, 620, 30, [255, 240, 200], .4 * kp.clink);
    for (let i = 2; i >= 0; i--) { const q = troupe(t, KU.path, KU.tD, 110, i); if (q.z > Z && q.x < 150) drawGuest(t, q, i, {breath: 0}); }
  });
  plane(Z, () => {
    const push = [0, .62, 1.24].reduce((s, d) => { const tc = KU.tD + .72 + d; return s + (t > tc - .25 ? Math.exp(-Math.max(0, t - tc) * 1.6) * Math.cos((t - tc) * 6.5) * smoother(ramp(t, tc - .25, tc)) : 0); }, 0);
    for (let i = 0; i < 4; i++) { const xa = -88 + i * 44.2, sw = Math.sin(t * 1.3 + i * 1.7) * 1.2 + push * (i === 1 ? 13 : 4); fP([[xa, -204], [xa + 43, -204], [xa + 43 + sw, -160 + Math.abs(push) * 4], [xa + sw, -160 + Math.abs(push) * 4]], i % 2 ? '#f1ede2' : '#e9e4d6'); }
    const sw = Math.sin(t * .9) * 2; fP([[150, -262], [150 + sw * .4, -236]], '#3a2c22', 1, 1.6); fC(150 + sw, -208, 29, '#5d5a34'); fC(150 + sw - 6, -214, 22, '#6d6a3e'); snowRun(150 + sw - 22, 150 + sw + 22, 226, 9, 2, '#f2f5f9');    // 杉玉
  });
  gGlow(0, 470, 110, 50, [255, 206, 140], .2);
}
function kuraActors(t) { for (let i = 2; i >= 0; i--) { const q = troupe(t, KU.path, KU.tD, 110, i); if (q.z <= KU.Z) drawGuest(t, q, i); } }
// ---- 万代：百货店的橱窗和门，暗红色的墙板，后面是亮着窗的高楼。檐下一排灯从左到右亮起来 ----
const BD = {Z: 520, tOn: 0};
function drawBandai(t) {
  const Z = BD.Z;
  plane(1000, (a, b) => { B(-420, 0, 330, 2900, '#3a3148'); for (let y = 640; y < 2900; y += 96) for (let x = -400; x < 310; x += 58) { const r = rnd(Math.round(x / 58), Math.round(y / 96) + 7); B(x, y, x + 42, y + 58, r < .5 ? '#f0cc8c' : '#2a2438'); } });
  plane(Z, (a, b) => {
    B(-520, 0, 440, 560, '#57292c'); g.fillStyle = '#4a2226'; for (let x = Math.max(-520, Math.floor(a / 60) * 60); x < Math.min(440, b); x += 60) g.fillRect(x, -560, 2, 290); for (let y = 330; y < 560; y += 78) B(-520, y, 440, y + 2, '#4a2226');
    B(-520, 0, 440, 24, '#55585f');
    for (const [x0, x1, kind] of [[-490, -300, 0], [-270, -80, 1], [170, 380, 2]]) {                                            // 橱窗
      B(x0, 30, x1, 232, '#f6ead0'); { const q = g.createLinearGradient(0, -232, 0, -30); q.addColorStop(0, 'rgba(255,255,255,.3)'); q.addColorStop(1, 'rgba(210,150,90,.25)'); g.fillStyle = q; g.fillRect(x0, -232, x1 - x0, 202); }
      const cx = (x0 + x1) / 2;
      if (kind !== 1) for (const dx of [-48, 40]) { g.save(); g.translate(cx + dx, -30); fP([[-20, 0], [-22, -88, -15, -132], [15, -132], [22, -88, 20, 0]], kind ? '#b8443a' : '#3d5a78'); fC(0, -146, 10, '#e6d6c2'); fR(-2.5, -138, 5, 8, '#e6d6c2'); fR(-14, -134, 28, 9, kind ? '#e9dfc6' : '#c9a23c'); g.restore(); }
      else for (let i = 0; i < 5; i++) { const w = 30 - i * 3; fR(cx - 60 + i * 28 - w / 2, -30 - 26 - (i % 2) * 22, w, 26 + (i % 2) * 22, ['#c8402c', '#e9dfc6', '#3d5a78', '#c9a23c', '#7fae8e'][i]); fR(cx - 60 + i * 28 - 1.5, -30 - 26 - (i % 2) * 22, 3, 26 + (i % 2) * 22, '#f6f1e4'); }
      B(x0 - 5, 24, x1 + 5, 30, '#2a1c1e'); B(x0 - 5, 232, x1 + 5, 238, '#2a1c1e'); vline(x0 - 5, 24, 238, 5, '#2a1c1e'); vline(x1, 24, 238, 5, '#2a1c1e'); }
    B(-50, 24, 140, 236, '#fbe9c2'); for (const x of [-50, 43, 136]) vline(x, 24, 236, 4, '#2a1c1e');                                                                   // 大门
    for (let i = 0; i < 3; i++) { const x = -20 + i * 54 + Math.sin(t * .6 + i * 2.2) * 5; fE(x, -150, 12, 14, 'rgba(80,50,40,.4)'); fP([[x - 20, -24], [x - 19, -130, x, -136], [x + 19, -130, x + 20, -24]], 'rgba(80,50,40,.4)'); }
    B(-530, 250, 450, 270, '#2a1c1e'); snowRun(-534, 454, 268, 18, 6, '#d5dcea', 0, .5);
    for (let i = 0; i < 40; i++) { const x = -516 + i * 24.4, on = clamp((t - BD.tOn - i * .045) / .18); fC(x, -244, 3.2, on > 0 ? '#ffe9b0' : '#5a4a44'); }
    B(400, 290, 432, 520, '#2a1c1e'); B(404, 294, 428, 516, '#e9dfc6');
    B(-524, 546, 444, 560, '#1f1b1a'); snowRun(-524, 444, 0, 10, 8, '#cfd8e6');
  });
  g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 40; i += 2) { const on = clamp((t - BD.tOn - i * .045) / .18); if (on > 0) glowAt([255, 220, 150], .32 * on, SX(-516 + i * 24.4, Z), SY(244, Z), 26 * kZ(Z)); } g.globalCompositeOperation = 'source-over';
  for (const [x, r] of [[-395, 120], [-175, 120], [45, 110], [275, 120]]) gGlow(x, 480, r, 44, [255, 214, 150], .22);
}
// ---- 路边的钟（上面带一盏街灯）：钟面没有数字，只有刻度和两根针；天暗了灯才亮 ----
function clockPole(X, hh, mm, night) {
  const Z = 492; footShadow(X, Z, 20, .25);
  stand(X, 0, Z, () => {
    fR(-3.2, -236, 6.4, 236, '#262a31'); fR(-7, -14, 14, 14, '#2f343c'); snowRun(-12, 12, 0, 9, X, '#eef2f7');
    fP([[0, -290], [0, -326], [10, -344, 34, -342]], '#262a31', 1, 4.5); fP([[24, -342], [46, -342], [42, -326], [28, -326]], '#262a31'); fE(35, -324, 8, 5, night > .3 ? '#ffe9b0' : '#aeb4be');   // 街灯
    fC(0, -264, 31, '#262a31'); fC(0, -264, 26.5, night > .3 ? '#fff3d2' : '#f1f3f5');
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; fP([[Math.sin(a) * 21, -264 - Math.cos(a) * 21], [Math.sin(a) * 24.5, -264 - Math.cos(a) * 24.5]], '#3a3f4a', 1, i % 3 ? 1.1 : 2.2); }
    const ha = (hh % 12 + mm / 60) / 12 * TAU, ma = mm / 60 * TAU;
    fP([[0, -264], [Math.sin(ha) * 13, -264 - Math.cos(ha) * 13]], '#20242c', 1, 3.4); fP([[0, -264], [Math.sin(ma) * 20, -264 - Math.cos(ma) * 20]], '#20242c', 1, 2.2); fC(0, -264, 2.4, '#c8402c');
    snowRun(-22, 22, 290, 8, X + 1, '#eef2f7');
  });
  if (night > .3) { lit(X + 35, 322, Z, 120, [255, 222, 160], .5 * ramp(night, .3, .7)); gGlow(X + 30, Z - 30, 120, 50, [255, 222, 160], .22 * ramp(night, .3, .7)); }
}
// 房子的侧墙（在两栋房子之间的空当里看得到，往里收）
function sideWall(X, h, c, zb = 1150) { quad([[X, 0, 520], [X, h, 520], [X, h, zb], [X, 0, zb]], c); }
