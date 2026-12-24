// ======== 预先画好的静态图层 ========
// 每个场景两张：东西本身（b）和发光的部分（l）。坐标：x 以这一站为 0，y 以街面为 0、往上为负。
function makeLayer(w, h, ox, draw, res = 1) {       // res：按几倍的分辨率画（主层要放大，按放大后的尺寸画才清楚）
  const out = {};
  for (const pass of ['b', 'l']) {
    const c = document.createElement('canvas'); c.width = Math.round(w * res); c.height = Math.round(h * res);
    const keep = g; g = c.getContext('2d'); PASS = pass; g.scale(res, res); g.translate(ox, h); draw(); g = keep; out[pass] = c;
  }
  PASS = 'b'; return out;
}
const MW = 1800, MH = 940, BW = 1000, BH = 940;      // 主层和后一层（视差 0.6）的画布

// ---- 最远的山（视差 0.1，一圈 900 像素）：苗场一带高，城里只剩天边一线 ----
const farEnv = x => { const d = Math.abs(x - 900 * Math.round(x / 900)); const k = clamp(1 - d / 430); return 90 + 250 * Math.pow(k * k * (3 - 2 * k), .5); };
const ridge = x => { const a = x / 900 * TAU; return farEnv(x) * (.8 + .1 * Math.sin(a * 3 + 1) + .06 * Math.sin(a * 7 + 2) + .035 * Math.sin(a * 13) + .015 * Math.sin(a * 29)); };
const FAR = (() => {
  const c = document.createElement('canvas'); c.width = 900; c.height = 640; const b = c.getContext('2d');
  const path = (dx = 0, dy = 0) => { b.beginPath(); b.moveTo(-20 + dx, 640); for (let x = -20; x <= 920; x += 6) b.lineTo(x + dx, 640 - ridge(x) + dy); b.lineTo(920 + dx, 640); b.closePath(); };
  const q = b.createLinearGradient(0, 60, 0, 640); q.addColorStop(0, '#eef2fa'); q.addColorStop(.6, '#c3d0e6'); q.addColorStop(1, '#a3b3d0');
  path(); b.fillStyle = q; b.fill();
  b.save(); path(); b.clip(); b.fillStyle = 'rgba(92,116,168,.32)'; path(26, 34); b.fill(); b.restore();
  return c;
})();

// ---- 中景（视差 0.3，一圈 2700，每站 450）：苗场是长满杉树的雪山和雪道，城里是远处的屋顶和楼 ----
const MID = (() => {
  const zone = x => { const d = x - 2700 * Math.round(x / 2700); return d; };       // 离苗场多远
  const hill = x => { const d = Math.abs(zone(x)); const k = clamp(1 - d / 440), e = Math.pow(k * k * (3 - 2 * k), .6); return 60 + 470 * e * (.8 + .13 * Math.sin(x / 83 + 1) + .07 * Math.sin(x / 37)) + 6 * Math.sin(x / 23); };
  return makeLayer(2700, 640, 0, () => {
    if (B()) {
      g.beginPath(); g.moveTo(0, 0); for (let x = 0; x <= 2700; x += 6) g.lineTo(x, -hill(x)); g.lineTo(2700, 0); g.closePath();
      g.fillStyle = vg(-540, 0, '#dfe6f2', '#b8c5dc'); g.fill();
      // 雪道：三条从山上弯下来的白带子
      for (const [cx, sw] of [[-250, 1], [-40, -1], [210, 1]]) for (const base of [0, 2700]) {
        g.strokeStyle = '#f3f6fb'; g.lineCap = 'round';
        for (let i = 0; i < 40; i++) { const k = i / 39, y = -hill(base + cx) * .93 * (1 - k) - 10, x = base + cx + sw * Math.sin(k * 5.2) * 46 * (.4 + k) + sw * k * 60; g.lineWidth = 16 + k * 26; g.beginPath(); g.moveTo(x, y); g.lineTo(x + .1, y + 14); g.stroke(); }
      }
      // 杉树：密密地长满山坡，越靠近山脚越大
      for (let i = 0; i < 4200; i++) {
        const d = (rnd(i, 1) * 2 - 1) * 450, x = ((d + 2700) % 2700), hh = hill(x);
        const k = rnd(i, 2), y = -hh * (1 - k) * .98 - 2, s = 7 + 9 * k + rnd(i, 3) * 4;
        if (k < .82 && Math.sin(x / 61 + 1) + Math.sin(x / 23 + k * 11) + (k - .5) * 1.2 < .55) continue;   // 山上大片是白的雪面，树一丛一丛
        g.fillStyle = ['#2c435c', '#35506a', '#27394f'][i % 3]; g.beginPath(); g.moveTo(x, y - s * 2.3); g.lineTo(x + s * .6, y); g.lineTo(x - s * .6, y); g.fill();
        g.fillStyle = 'rgba(236,242,250,.8)'; g.beginPath(); g.moveTo(x, y - s * 2.3); g.lineTo(x + s * .28, y - s * 1.2); g.lineTo(x - s * .08, y - s * 1.4); g.lineTo(x - s * .34, y - s * 1.0); g.fill();
      }
      for (const [cx, sw] of [[-250, 1], [-40, -1], [210, 1]]) for (const base of [0, 2700]) {     // 雪道压在树上面再描一遍中间
        g.strokeStyle = '#eef2f9'; g.lineCap = 'round';
        for (let i = 0; i < 40; i++) { const k = i / 39, y = -hill(base + cx) * .93 * (1 - k) - 10, x = base + cx + sw * Math.sin(k * 5.2) * 46 * (.4 + k) + sw * k * 60; g.lineWidth = 8 + k * 16; g.beginPath(); g.moveTo(x, y); g.lineTo(x + .1, y + 14); g.stroke(); }
      }
      for (const base of [0, 2700]) for (const [dx, hh2] of [[-300, 54], [-120, 60], [250, 50]]) {   // 山脊上的高压线塔
        const x = base + dx, y = -hill(x) + 6; g.strokeStyle = 'rgba(58,70,96,.85)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x - 9, y); g.lineTo(x - 2, y - hh2); g.lineTo(x + 2, y - hh2); g.lineTo(x + 9, y); g.moveTo(x - 12, y - hh2 * .62); g.lineTo(x + 12, y - hh2 * .62); g.moveTo(x - 9, y - hh2 * .84); g.lineTo(x + 9, y - hh2 * .84); g.moveTo(x - 7, y - hh2 * .3); g.lineTo(x + 5, y - hh2 * .62); g.moveTo(x + 7, y - hh2 * .3); g.lineTo(x - 5, y - hh2 * .62); g.stroke();
      }
      for (const base of [0, 2700]) {                 // 缆车线和支柱
        g.strokeStyle = 'rgba(40,52,74,.7)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(base + 90, -30); g.lineTo(base - 150, -hill(base - 150) + 4); g.stroke();
        for (let k = 0; k < 6; k++) { const x = base + 90 - k * 44, y = -30 - k * (hill(base - 150) - 34) / 5.45; g.fillStyle = '#3a4a64'; g.fillRect(x - 2, y, 4, 36); g.fillRect(x - 9, y, 18, 3); }
      }
    }
    // 城里：远处高高低低的屋顶；万代和车站一带是楼，夜里亮着窗
    for (let i = 0; i < 150; i++) {
      const x = 430 + rnd(i, 11) * 1800, st = x / 450, tall = clamp((st - 3.3) / .5) * clamp((5.6 - st) / .4);
      const w = 34 + rnd(i, 12) * 50, h = 30 + rnd(i, 13) * 50 + tall * (60 + rnd(i, 14) * 250) * (rnd(i, 15) > .35 ? 1 : .2);
      R(x, -h - 60, w, h + 60, rnd(i, 16) > .5 ? '#7c8aa6' : '#6f7d9a');
      if (h > 110) { for (let yy = -h - 48; yy < -70; yy += 17) for (let xx = x + 6; xx < x + w - 8; xx += 13) if (rnd(xx, yy) > .45) LR(xx, yy, 7, 9, rnd(xx, yy + 1) > .3 ? '#ffd08a' : '#cfe0ff', .85); R(x - 2, -h - 64, w + 4, 6, '#e6ebf4'); }
      else if (B()) { g.fillStyle = '#e4e9f3'; g.beginPath(); g.moveTo(x - 6, -h - 58); g.lineTo(x + w / 2, -h - 76 - rnd(i, 17) * 10); g.lineTo(x + w + 6, -h - 58); g.fill(); if (rnd(i, 18) > .6) LR(x + w * .3, -h - 40, 8, 9, '#ffd08a', .8); }
    }
    if (B()) for (let i = 0; i < 120; i++) { const x = 440 + rnd(i, 21) * 1820; bare(x, -52, 50 + rnd(i, 22) * 50, i, '#55627c'); }
    if (B()) { g.fillStyle = vg(-70, 0, '#dfe6f2', '#c2cde0'); g.fillRect(430, -62, 1840, 62); }
  });
})();

// ======== 六个场景 ========
const SC = [];
// ---- 0 苗场王子酒店 ----
SC[0] = {
  back() {                                           // 一排高矮不一的客房楼
    for (let i = 0; i < 26; i++) cedar(-490 + i * 40 + rnd(i, 1) * 20, -4, 130 + rnd(i, 2) * 80, i, '#243a4c');
    // 白色的板式楼：左边一栋高的，往右是一排越来越矮、越来越长的。每层一条横着的窗带
    const slab = (x, w, h, n, step = 24) => {
      wall(x, -h, w, h, '#eceae5', '#b6b8c2'); R(x + w - 12, -h, 12, h, 'rgba(30,36,60,.2)'); R(x, -h, 6, h, 'rgba(255,255,255,.25)');
      for (let yy = -h + 16; yy < -30; yy += step) { R(x + 6, yy, w - 18, step * .42, '#566079'); for (let xx = x + 8; xx < x + w - 24; xx += 15) if (rnd(xx + n, yy) > .5) LR(xx, yy + 1, 11, step * .42 - 2, '#ffcd86', .9); }
      snow(x - 4, x + w + 4, -h, 14, n); glow(x + w / 2, -h * .5, w * 1.1, [255, 200, 130], .1, h * .6);
    };
    slab(250, 250, 196, 5); R(404, -232, 80, 40, '#e2e0db'); snow(400, 488, -232, 10, 7);
    slab(140, 120, 236, 4); slab(-40, 176, 300, 3); slab(-170, 110, 240, 2);
    slab(-350, 150, 500, 1, 21); R(-330, -514, 110, 16, '#d4d3d0'); snow(-334, -216, -514, 9, 8);
  },
  main() {
    for (let i = 0; i < 9; i++) cedar(-880 + i * 62 + rnd(i, 3) * 26, -8, 230 + rnd(i, 4) * 130, i + 20);
    for (let i = 0; i < 7; i++) cedar(-860 + i * 80 + rnd(i, 5) * 30, 0, 250 + rnd(i, 6) * 150, i + 40, '#1a2c38');
    // 大堂和门口的雨棚
    wall(-330, -200, 560, 200, '#c9c5be', '#a09fa6'); R(-330, -208, 560, 10, '#8b8a92'); snow(-336, 236, -208, 20, 3);
    for (let i = 0; i < 6; i++) win(-306 + i * 88, -168, 70, 132, {cols: 2, rows: 3, frame: '#3a3b44', a: .95, seed: i});
    glow(-40, -90, 420, [255, 200, 130], .28, 200);
    R(-150, -150, 380, 16, '#55565f'); R(-150, -134, 380, 4, '#2c2d34'); R(-130, -134, 10, 134, '#55565f'); R(200, -134, 10, 134, '#55565f'); snow(-156, 236, -150, 16, 5);
    LR(-120, -130, 320, 3, '#ffe2b0', .9); glow(40, -70, 300, [255, 214, 160], .3, 110);
    if (B()) text('NAEBA PRINCE HOTEL', 40, -164, 15, '#efe8d8', 600, 'center', 3, 'latin');
    lamp(-420, 0, 230); lamp(330, 0, 230);
    drift(-900, -330, 0, 34, 1); drift(236, 520, 0, 22, 2);
    for (let i = 0; i < 7; i++) cedar(520 + i * 58 + rnd(i, 7) * 24, -8, 320 + rnd(i, 8) * 230, i + 60);
    for (let i = 0; i < 5; i++) cedar(560 + i * 76 + rnd(i, 9) * 30, 0, 240 + rnd(i, 10) * 140, i + 80, '#1a2c38');
    drift(500, 900, 0, 36, 4);
  },
};
// ---- 1 古町：料亭、黑板墙、见越松、柳 ----
SC[1] = {
  back() {
    for (let i = 0; i < 12; i++) { const x = -500 + i * 84 + rnd(i, 1) * 20, h = 250 + rnd(i, 2) * 120, w = 96; wall(x, -h, w, h, '#8b8a8e', '#6e7180'); roof(x - 6, x + w + 6, -h, 26, {c: '#4a4e5a', th: 12, seed: i}); if (rnd(i, 3) > .4) win(x + 20, -h + 26, 36, 28, {lit: .7, seed: i, fw: 3}); }
    for (let i = 0; i < 7; i++) bare(-460 + i * 150 + rnd(i, 4) * 40, 0, 330 + rnd(i, 5) * 80, i + 3, '#4c4a52');
  },
  main() {
    pole(-750, 0); wires(-750, 318, -330, 22); pole(318, 0, 340); wires(318, 750, -330, 26);
    // 黑板墙和探出墙头的松
    pine(-660, -100, 300, 1);
    boards(-900, -150, 500, 150, '#201d1c', 15); R(-900, -160, 500, 12, '#2f3239'); R(-900, -30, 500, 30, '#3a3531'); snow(-904, -398, -160, 15, 11);
    R(-560, -185, 96, 185, '#2a2421'); roof(-574, -450, -185, 26, {th: 12, seed: 2}); boards(-548, -168, 72, 168, '#3a2e27', 12);
    // 料亭：一楼格子和门，二楼一排纸窗
    wall(-380, -400, 620, 400, '#3b312b', '#2a2320');
    wall(-380, -400, 620, 150, '#d6cdbb', '#b9b0a2');
    R(-350, -388, 572, 126, '#3a2c20'); LR(-350, -388, 572, 126, '#ffd9a0', .5); glow(-64, -325, 330, [255, 200, 130], .22, 120);     // 二楼的座敷，里面的东西在动态里画
    R(-380, -262, 620, 8, '#2a221d');
    for (let i = 0; i < 31; i++) R(-378 + i * 20, -262, 5, 44, '#2a221d');            // 二楼的栏杆
    R(-380, -224, 620, 5, '#2a221d');
    roof(-392, 252, -196, 34, {th: 15, seed: 4, c: '#2c3038'});
    koshi(-366, -180, 200, 180, 9); koshi(-6, -180, 232, 180, 9);
    R(-158, -188, 144, 188, '#17120f'); LR(-150, -110, 128, 110, '#ffb866', .55); noren(-150, -182, 128, 78, 4, '#1f2c52', 1);
    R(-380, -18, 620, 18, '#4a4540');
    roof(-398, 258, -400, 72, {th: 26, seed: 5, c: '#2c3038'});
    andon(-188, 0); andon(22, 0);
    glow(-86, -60, 260, [255, 190, 110], .35, 130);
    // 隔壁的町家：红殻格子
    wall(380, -360, 420, 360, '#3a2b25', '#2a201c'); wall(380, -360, 420, 130, '#cfc6b6', '#b3aa9c');
    for (let i = 0; i < 3; i++) koshi(402 + i * 132, -338, 112, 86, 7, '#3a2a24', '#4a3a30', .6);
    roof(368, 812, -206, 30, {th: 14, seed: 7}); koshi(396, -186, 250, 186, 8, '#4a1f1a', '#5a3028', .85);
    R(664, -190, 110, 190, '#17120f'); LR(672, -100, 94, 100, '#ffb866', .5); noren(672, -184, 94, 64, 3, '#7a2a22', 0);
    roof(362, 818, -360, 64, {th: 24, seed: 8}); chochin(652, -150, 17, '#e9dcc0');
    drift(240, 380, 0, 18, 6); drift(-900, -600, 0, 16, 8); drift(800, 900, 0, 20, 9);
  },
};
// ---- 2 旧斋藤家别邸：黑板墙、带雪吊的松、对着庭园的座敷 ----
SC[2] = {
  back() {
    if (B()) for (let i = 0; i < 16; i++) { const x = -500 + i * 66 + rnd(i, 1) * 30, r = 90 + rnd(i, 2) * 60, y = -150 - rnd(i, 3) * 190; g.fillStyle = i % 2 ? '#34463f' : '#2c3d39'; g.beginPath(); g.ellipse(x, y, r, r * .62, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(243,246,251,.92)'; g.beginPath(); g.ellipse(x - r * .08, y - r * .3, r * .78, r * .3, 0, Math.PI, TAU); g.ellipse(x - r * .08, y - r * .3, r * .78, r * .1, 0, 0, Math.PI); g.fill(); }
    wall(-500, -150, 1000, 150, '#3a4a46', '#2f3b3c');
    for (let i = 0; i < 6; i++) bare(-470 + i * 190 + rnd(i, 4) * 50, 0, 380 + rnd(i, 5) * 90, i + 13, '#46424a');
  },
  main() {
    pine(-730, -110, 360, 3, true); pine(-330, -110, 400, 4, true); pine(-110, -40, 300, 5, true);
    // 白灰墙：石头的墙脚，瓦的墙帽
    wall(-900, -150, 860, 150, '#ebe6db', '#c6c2bc'); R(-900, -36, 860, 36, '#8f8d8a'); for (let x = -900; x < -40; x += 86) R(x, -36, 2, 36, 'rgba(50,50,56,.35)');
    roof(-904, -36, -150, 15, {th: 12, seed: 21, c: '#4a4f5a', eave: 5});
    // 门：两根木柱，白墙的袖壁，瓦顶；门里看得见庭园
    R(-620, -236, 210, 236, '#ebe6db'); R(-620, -90, 210, 90, '#5a4234');
    R(-568, -214, 106, 214, '#263430'); if (B()) { g.fillStyle = '#31443c'; g.beginPath(); g.ellipse(-515, -120, 60, 50, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(243,246,251,.9)'; g.beginPath(); g.ellipse(-520, -150, 44, 14, 0, 0, TAU); g.fill(); }
    R(-578, -236, 11, 236, '#4a3327'); R(-463, -236, 11, 236, '#4a3327'); R(-578, -226, 126, 13, '#4a3327'); R(-568, -52, 106, 5, '#6b5a48'); R(-568, -78, 106, 4, '#6b5a48');
    roof(-650, -380, -236, 46, {th: 17, seed: 3, c: '#4a4f5a'});
    R(-392, -104, 20, 104, '#bdbbb6'); R(-396, -14, 28, 14, '#9a9894'); snow(-396, -368, -104, 8, 22);            // 门边的石标
    // 石灯笼和裹着稻草的矮树
    if (B()) { g.fillStyle = '#8f8f92'; g.fillRect(8, -74, 14, 74); g.fillRect(-4, -100, 38, 26); g.fillStyle = '#6f7074'; g.beginPath(); g.moveTo(-18, -100); g.lineTo(15, -128); g.lineTo(48, -100); g.fill(); }
    LR(4, -94, 22, 14, '#ffd596', .7); glow(15, -86, 70, [255, 200, 130], .35); snow(-20, 50, -112, 14, 31); snow(8, 22, -128, 8, 32);
    for (const [x, s] of [[-36, 1], [62, .8], [760, 1.1], [840, .85]]) if (B()) { g.fillStyle = '#b79a5e'; g.beginPath(); g.moveTo(x - 30 * s, 0); g.lineTo(x, -96 * s); g.lineTo(x + 30 * s, 0); g.fill(); g.strokeStyle = 'rgba(90,70,40,.6)'; g.lineWidth = 2; for (const k of [.3, .55, .8]) { g.beginPath(); g.moveTo(x - 30 * s * k, -96 * s * (1 - k)); g.lineTo(x + 30 * s * k, -96 * s * (1 - k)); g.stroke(); } g.fillStyle = '#f4f7fc'; g.beginPath(); g.moveTo(x - 9 * s, -70 * s); g.lineTo(x, -104 * s); g.lineTo(x + 9 * s, -70 * s); g.fill(); }
    // 主屋
    R(100, -30, 620, 30, '#6a6661'); wall(110, -430, 600, 400, '#3a302a', '#2c2521');
    wall(110, -430, 600, 160, '#d3cab8', '#b6ad9f');
    for (let i = 0; i < 4; i++) win(138 + i * 142, -400, 116, 98, {cols: 4, rows: 3, frame: '#2e2621', shoji: true, a: .7, fw: 5, lit: .8, seed: i + 2});
    R(110, -286, 600, 6, '#2a221d'); for (let i = 0; i < 30; i++) R(112 + i * 20, -286, 4, 34, '#2a221d');
    roof(92, 728, -232, 38, {th: 17, seed: 11, c: '#2c3038'});
    R(124, -214, 572, 184, '#2a2019'); LR(124, -214, 572, 184, '#ffc477', .8);
    R(124, -72, 572, 42, '#9a8a5c'); LR(124, -72, 572, 42, '#c9a060', .18);               // 榻榻米
    R(560, -206, 110, 134, '#3a2c22'); R(596, -196, 36, 96, '#e8dfc8'); LR(596, -196, 36, 96, '#fff0d0', .12);   // 床之间和挂轴
    for (const x of [124, 268, 410, 552, 690]) { R(x - 3, -214, 7, 184, '#2a221d'); K(x - 3, -214, 7, 184); }
    R(124, -214, 572, 7, '#2a221d'); R(110, -36, 600, 8, '#3b2f28');
    glow(400, -110, 420, [255, 200, 130], .3, 200);
    roof(84, 736, -430, 84, {th: 30, seed: 12, c: '#2c3038'});
    drift(-900, -600, 0, 16, 41); drift(-430, -60, 0, 18, 42); drift(720, 900, 0, 26, 43);
  },
};
// ---- 3 今代司酒造：白墙黑板的酒藏、杉玉、暖帘、菰樽 ----
SC[3] = {
  back() {
    for (let i = 0; i < 10; i++) { const x = -500 + i * 100 + rnd(i, 1) * 20, h = 230 + rnd(i, 2) * 150, w = 110; wall(x, -h, w, h, '#b9b6b0', '#8c8d96'); R(x, -h * .45, w, h * .45, '#55525a'); roof(x - 8, x + w + 8, -h, 30, {c: '#4a4e5a', th: 13, seed: i + 5}); }
    for (let i = 0; i < 6; i++) bare(-440 + i * 180 + rnd(i, 4) * 40, 0, 340 + rnd(i, 5) * 90, i + 23, '#4c4a52');
  },
  main() {
    pole(-750, 0); wires(-750, 420, -330, 30); pole(420, 0, 340); wires(420, 750, -330, 22);
    // 左边山墙朝街的仓
    wall(-880, -330, 330, 330, '#e6e2da', '#bdbcc2'); boards(-880, -120, 330, 120, '#24201e', 15);
    poly([[-900, -330], [-715, -452], [-530, -330]], '#dedad2'); poly([[-910, -326], [-715, -462], [-520, -326], [-538, -326], [-715, -438], [-892, -326]], '#2c3038');
    win(-740, -300, 50, 60, {frame: '#1f1c1b', fw: 9, lit: .0});
    if (B()) { g.fillStyle = vg(-490, -330, '#f6f8fc', '#bcc9e2'); g.beginPath(); g.moveTo(-916, -322); smooth([[-900, -340], [-800, -420], [-715, -486], [-630, -420], [-530, -340], [-514, -322]]); g.lineTo(-540, -330); g.lineTo(-715, -450); g.lineTo(-890, -330); g.fill(); }
    // 菰樽
    for (let j = 0; j < 2; j++) for (let i = 0; i < 3 - j; i++) { const x = -500 + i * 62 + j * 31, y = -j * 60;
      if (B()) { g.fillStyle = vg(y - 60, y, '#efe6cf', '#c9bd9c'); g.beginPath(); g.ellipse(x, y - 30, 30, 31, 0, 0, TAU); g.fill(); g.strokeStyle = '#8a7648'; g.lineWidth = 2.5; g.beginPath(); g.ellipse(x, y - 30, 30, 31, 0, 0, TAU); g.stroke(); g.fillStyle = '#b3352b'; g.beginPath(); g.arc(x, y - 30, 12, 0, TAU); g.fill(); g.fillStyle = '#efe6cf'; g.fillRect(x - 7, y - 32, 14, 4); } }
    snow(-532, -346, -58, 12, 51); snow(-500, -376, -118, 12, 52);
    // 主屋
    wall(-340, -390, 680, 390, '#f0ece4', '#cfccca'); R(-340, -44, 680, 44, '#6f6b68');
    win(-250, -350, 60, 74, {frame: '#1f1c1b', fw: 10, lit: 0}); win(190, -350, 60, 74, {frame: '#1f1c1b', fw: 10, lit: 0});
    R(-340, -222, 680, 12, '#2b2623');
    roof(-356, 356, -222, 36, {th: 16, seed: 14, c: '#2c3038'});
    R(-286, -204, 134, 8, '#2a221d'); R(-280, -196, 122, 150, '#1d5c96');                          // 墙上挂的大蓝布
    if (B()) { g.strokeStyle = '#f1efe8'; g.lineWidth = 7; g.beginPath(); g.arc(-219, -124, 30, 0, TAU); g.stroke(); g.fillStyle = '#f1efe8'; g.beginPath(); g.moveTo(-219, -142); g.lineTo(-201, -124); g.lineTo(-219, -106); g.lineTo(-237, -124); g.fill(); g.fillStyle = '#1d5c96'; g.fillRect(-221, -138, 4, 28); g.fillRect(-233, -126, 28, 4); }
    R(150, -180, 160, 130, '#17120f'); LR(156, -174, 148, 118, '#ffc87a', .85);                 // 摆酒的橱窗
    for (let i = 0; i < 7; i++) { R(166 + i * 20, -112, 9, 44, '#22382f'); K(166 + i * 20, -112, 9, 44); R(169 + i * 20, -124, 3, 14, '#22382f'); K(169 + i * 20, -124, 3, 14); }
    K(156, -66, 148, 4); R(156, -66, 148, 4, '#3a2c22');
    R(-96, -190, 192, 190, '#17120f'); LR(-88, -116, 176, 116, '#ffc070', .75);                  // 门里
    for (let i = 0; i < 5; i++) K(-80 + i * 36, -112, 26, 5);
    noren(-88, -184, 176, 72, 4, '#ebe6da', 0);
    R(-340, -16, 680, 16, '#55504a');
    roof(-362, 362, -390, 84, {th: 30, seed: 15, c: '#2c3038'});
    // 杉玉：今年的新酒出来了就换上青的
    R(-2, -292, 4, 30, '#2a221d'); if (B()) { g.fillStyle = vg(-296, -224, '#5f7a44', '#33492c'); g.beginPath(); g.arc(0, -252, 36, 0, TAU); g.fill(); for (let i = 0; i < 90; i++) { const a = rnd(i, 1) * TAU, r = Math.sqrt(rnd(i, 2)) * 34; g.fillStyle = rnd(i, 3) > .5 ? 'rgba(130,160,90,.5)' : 'rgba(30,50,30,.4)'; g.fillRect(Math.cos(a) * r - 1, -252 + Math.sin(a) * r - 3, 2, 6); } }
    snow(-30, 30, -276, 13, 55);
    chochin(-124, -150, 18, '#e9dcc0'); chochin(124, -150, 18, '#e9dcc0');
    glow(0, -60, 300, [255, 190, 110], .4, 140);
    // 右边：板墙和落叶树
    bare(520, -10, 420, 61); bare(700, -10, 360, 62);
    boards(380, -170, 520, 170, '#2a2624', 15); R(376, -180, 528, 12, '#30333b'); snow(374, 904, -180, 15, 56);
    drift(-900, -560, 0, 20, 57); drift(340, 900, 0, 20, 58);
  },
};
// ---- 4 万代：信浓川边的步道，对面是万代桥 ----
SC[4] = {
  back() {
    // 河和桥。桥面 -330，水面 -236
    if (B()) { g.fillStyle = vg(-236, 0, '#8f9dba', '#53607e'); g.fillRect(-500, -236, 1000, 236); }
    const pier = i => -420 + i * 140;
    if (B()) {
      g.fillStyle = vg(-340, -236, '#bcb6ae', '#8f8a88'); g.fillRect(-500, -330, 1000, 94);
      g.fillStyle = vg(-300, -236, '#6f7890', '#8f9dba');
      for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(pier(i) + 14, -236); g.ellipse(pier(i) + 70, -236, 56, 62, 0, Math.PI, TAU); g.fill(); }
      g.fillStyle = '#a39d96'; g.fillRect(-500, -344, 1000, 14); g.fillStyle = 'rgba(60,58,62,.5)'; for (let x = -500; x < 500; x += 9) g.fillRect(x, -360, 2.5, 16); g.fillStyle = '#b3ada5'; g.fillRect(-500, -364, 1000, 5);
      for (let i = 0; i <= 6; i++) { g.fillStyle = vg(-344, -236, '#c6c0b8', '#8d8886'); g.fillRect(pier(i) - 13, -344, 26, 108); g.fillStyle = '#9d978f'; g.fillRect(pier(i) - 17, -372, 34, 30); g.fillStyle = '#2b2e36'; g.fillRect(pier(i) - 2, -424, 4, 52); }
      g.fillStyle = 'rgba(244,247,252,.95)'; g.fillRect(-500, -368, 1000, 5); for (let i = 0; i <= 6; i++) g.fillRect(pier(i) - 18, -376, 36, 5);
      // 水里的桥：倒过来、淡一些、被横着的水纹打断
      g.save(); g.globalAlpha = .34; g.fillStyle = '#c0bab2'; g.fillRect(-500, -236, 1000, 60);
      g.fillStyle = '#8f9dba'; for (let i = 0; i < 6; i++) { g.beginPath(); g.ellipse(pier(i) + 70, -236, 56, 54, 0, 0, Math.PI); g.fill(); }
      g.restore();
      for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(214,224,240,${.05 + rnd(i, 1) * .09})`; g.fillRect(-500 + rnd(i, 2) * 1000, -232 + rnd(i, 3) * 228, 40 + rnd(i, 4) * 120, 1.5); }
    }
  },
  main() {
    // 左边是百货店：一楼的橱窗最亮
    wall(-900, -560, 700, 560, '#bdb7ae', '#8d8a8f'); R(-212, -560, 12, 560, 'rgba(30,36,60,.2)');
    for (let j = 0; j < 5; j++) { R(-900, -520 + j * 84, 700, 5, 'rgba(60,60,74,.3)'); for (let i = 0; i < 10; i++) win(-880 + i * 68, -506 + j * 84, 46, 56, {cols: 1, rows: 2, frame: '#6a6870', lit: .55, seed: i * 3 + j, a: .7, fw: 3}); }
    for (let j = 0; j < 5; j++) R(-330, -520 + j * 84 - 8, 118, 72, '#7c2f3a');
    R(-262, -470, 46, 290, '#f1f0ec'); LR(-262, -470, 46, 290, '#f4f6ff', .55); R(-262, -196, 46, 16, '#1c3f9c');
    'ISETAN'.split('').forEach((ch, i) => { if (B()) text(ch, -239, -430 + i * 42, 34, '#1c3f9c', 700, 'center', 0, 'latin'); if (Lp()) text(ch, -239, -430 + i * 42, 34, '#000', 700, 'center', 0, 'latin'); });
    R(-900, -150, 700, 150, '#33313a'); R(-906, -162, 712, 14, '#7a2630'); snow(-908, -192, -162, 12, 68); snow(-904, -196, -560, 24, 69);
    for (let i = 0; i < 5; i++) { const wx = -884 + i * 136; R(wx, -136, 116, 124, '#4a4b55'); LR(wx, -136, 116, 124, '#ffe2b0', .95);
      for (const dx of [32, 82]) { K(wx + dx - 9, -90, 18, 78); if (Lp()) { g.fillStyle = '#000'; g.beginPath(); g.arc(wx + dx, -102, 8, 0, TAU); g.fill(); } } }
    glow(-560, -70, 560, [255, 214, 160], .42, 170);
    // 栏杆、长椅、落叶树
    bare(-150, 0, 420, 71); bare(410, 0, 430, 72);
    for (let x = -190; x <= 450; x += 60) R(x - 4, -70, 8, 70, '#3a3d46');
    R(-194, -72, 648, 7, '#30333b'); R(-194, -40, 648, 4, '#3a3d46'); snow(-196, 456, -72, 9, 63);
    R(190, -34, 130, 7, '#5a4636'); R(190, -58, 130, 6, '#5a4636'); R(200, -34, 7, 34, '#2e2f36'); R(303, -34, 7, 34, '#2e2f36'); snow(186, 324, -58, 10, 64); snow(186, 324, -34, 9, 65);
    lamp(-60, 0, 250); lamp(380, 0, 250);
    drift(-200, -90, 0, 16, 66); drift(330, 470, 0, 16, 67);
    // 右边的楼
    wall(470, -470, 430, 470, '#a9a7a6', '#7f8089');
    for (let j = 0; j < 4; j++) for (let i = 0; i < 5; i++) win(492 + i * 82, -440 + j * 86, 62, 58, {cols: 2, rows: 1, frame: '#55565f', lit: .6, seed: i + j * 7, a: .8});
    R(470, -100, 430, 100, '#2c2d34'); for (let i = 0; i < 3; i++) { R(490 + i * 138, -90, 118, 76, '#4a4b55'); LR(490 + i * 138, -90, 118, 76, '#ffd9a0', .85); }
    R(464, -108, 446, 10, '#6d2f2a'); snow(462, 908, -470, 22, 61); snow(462, 908, -108, 10, 62);
    glow(690, -50, 300, [255, 205, 140], .3, 120);
  },
};
// ---- 5 居酒屋一条街，尽头是新潟站 ----
SC[5] = {
  back() {
    for (let i = 0; i < 9; i++) { const x = -500 + i * 112 + rnd(i, 1) * 10, h = 290 + rnd(i, 2) * 180, w = 104; wall(x, -h, w, h, '#77809a', '#5a627c'); snow(x - 3, x + w + 3, -h, 13, i);
      for (let yy = -h + 18; yy < -30; yy += 24) for (let xx = x + 10; xx < x + w - 14; xx += 19) if (rnd(xx, yy + i) > .5) LR(xx, yy, 10, 13, rnd(xx + 1, yy) > .35 ? '#ffd08a' : '#d6e4ff', .9);
      if (i % 3 === 1) { const c = ['#ff6a5a', '#6ad0ff', '#ffd05a'][i % 3 + (i > 4 ? 1 : 0)] || '#ff6a5a'; R(x + w - 16, -h + 40, 12, 150, '#2a2d38'); LR(x + w - 16, -h + 40, 12, 150, c, .8); glow(x + w - 10, -h + 115, 90, [255, 120, 100], .22, 130); } }
  },
  main() {
    pole(-750, 0); wires(-750, 214, -330, 28); pole(214, 0, 340); wires(214, 750, -330, 26);
    // 左边的杂居楼：一条条竖着的招牌
    wall(-900, -520, 460, 520, '#6f7284', '#4d5062');
    for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) win(-880 + i * 84, -492 + j * 84, 60, 54, {cols: 2, rows: 1, frame: '#3a3c48', lit: .55, seed: i + j * 5});
    [['#ff7a5a', -470], ['#ffd27a', -380], ['#7ad0ff', -290]].forEach(([c, y], i) => { R(-470, y, 30, 80, '#22242c'); LR(-466, y + 4, 22, 72, c, .9); glow(-455, y + 40, 80, i === 2 ? [120, 200, 255] : [255, 150, 100], .3); });
    R(-900, -86, 460, 86, '#2a2b33'); LR(-880, -76, 180, 64, '#ffcf8a', .6); snow(-904, -436, -520, 22, 81);
    // 三家小店
    const shop = (x, w, h, c, seed) => { wall(x, -h, w, h, c, '#221c1a'); roof(x - 8, x + w + 8, -h, 50, {th: 22, seed, c: '#2c3038'}); R(x, -14, w, 14, '#4b4641'); };
    shop(-420, 280, 330, '#3b2f29', 82);
    win(-396, -300, 232, 70, {cols: 6, rows: 2, frame: '#2a221d', shoji: true, a: .8, fw: 5});
    roof(-430, -130, -196, 26, {th: 13, seed: 83}); koshi(-400, -172, 120, 172, 9, '#2a211c', '#3d2f26', .9); R(-272, -180, 118, 180, '#17120f'); LR(-264, -106, 102, 106, '#ffb866', .7); noren(-264, -174, 102, 62, 3, '#6d2a24', 0);
    chochin(-414, -120, 24); chochin(-150, -120, 24);
    shop(-124, 320, 300, '#40352e', 84);
    R(-124, -236, 320, 44, '#1f1a17'); LR(-112, -230, 296, 32, '#ffe0a8', .9);                                    // 亮着的店招（不写字）
    for (let i = 0; i < 6; i++) K(-90 + i * 50, -222, 30, 16);
    R(-106, -178, 196, 164, '#2a2019'); LR(-106, -178, 196, 164, '#ffbf70', .9);                                   // 一整面玻璃拉门，里面坐着人
    for (const x of [-106, -8, 88]) { R(x - 3, -178, 6, 164, '#2a221d'); K(x - 3, -178, 6, 164); } R(-106, -92, 196, 4, '#2a221d'); K(-106, -92, 196, 4);
    R(104, -178, 80, 178, '#17120f'); noren(108, -172, 72, 56, 3, '#1f2c52', 1); LR(110, -100, 68, 100, '#ffb866', .6);
    chochin(-112, -120, 26); for (let i = 0; i < 4; i++) chochin(-70 + i * 46, -262, 13, '#c8402c', .8);
    R(-46, -52, 44, 52, '#c9a23a'); R(-46, -52, 44, 26, '#b08a2a'); R(6, -26, 44, 26, '#c9a23a'); snow(-48, 0, -52, 9, 85); snow(4, 52, -26, 8, 86);   // 啤酒箱
    shop(210, 264, 340, '#372c27', 87);
    win(236, -312, 212, 74, {cols: 5, rows: 2, frame: '#2a221d', shoji: true, a: .7, fw: 5});
    roof(200, 484, -200, 28, {th: 13, seed: 88}); koshi(232, -176, 150, 122, 8, '#4a1f1a', '#5a3028', .9); R(232, -54, 150, 40, '#2a2019');
    R(392, -182, 70, 182, '#17120f'); LR(398, -100, 58, 100, '#ffb866', .6); noren(398, -176, 58, 56, 2, '#22305a', 0); chochin(480, -130, 22);
    R(300, -208, 10, 30, '#55504a');                                                                                // 烤串的排烟口
    glow(-20, -70, 520, [255, 170, 90], .42, 170); glow(-280, -70, 260, [255, 150, 80], .3, 140); glow(340, -70, 280, [255, 160, 90], .3, 140);
    // 新潟站：亮着白光的大厅和站名
    wall(500, -300, 400, 300, '#b4bac8', '#70778c');
    for (let j = 0; j < 6; j++) R(500, -292 + j * 15, 400, 8, '#3d4560');                        // 高架站房上半截一条条横的百叶
    LR(540, -196, 210, 34, '#eaf2ff', .95); if (Lp()) text('新潟駅', 645, -172, 24, '#18223c', 700, 'center', 10); if (B()) { R(540, -196, 210, 34, '#2a3148'); text('新潟駅', 645, -172, 24, '#dfe7f6', 700, 'center', 10); }
    for (let i = 0; i < 5; i++) { R(516 + i * 78, -150, 62, 150, '#39415a'); LR(516 + i * 78, -150, 62, 144, '#dce8ff', .75); }
    R(470, -158, 440, 9, '#e6eaf2'); for (const x of [486, 640, 794]) R(x, -150, 6, 150, '#c9cfdb'); snow(468, 912, -158, 11, 89); snow(496, 904, -300, 20, 90);   // 白色的雨棚
    glow(690, -90, 440, [190, 215, 255], .4, 160);
    R(540, -150, 5, 150, '#3a3d46'); if (B()) { g.fillStyle = '#e9edf5'; g.beginPath(); g.arc(542, -164, 20, 0, TAU); g.fill(); g.fillStyle = '#2f5aa8'; g.fillRect(526, -168, 32, 8); } snow(524, 560, -184, 7, 91);   // 巴士站牌
    drift(-440, -400, 0, 12, 92); drift(480, 510, 0, 12, 93);
  },
};
// 把十二张图层画好
const LAYERS = SC.map(s => ({main: makeLayer(MW, MH, MW / 2, s.main, S), back: makeLayer(BW, BH, BW / 2, s.back)}));
