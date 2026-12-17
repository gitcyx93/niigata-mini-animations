// ======== 第一场、第七场：苗场王子酒店（大远景）。早上出发，深夜回来，同一个机位 ========
function conifer(h, seed, snowc, dark) {              // 落了雪的针叶树（局部坐标，根在原点）
  rect(-h * .025, -h * .12, h * .05, h * .12, '#3a2f2a');
  for (let i = 0; i < 6; i++) { const y = -h * (.1 + i * .15), w = h * (.26 - i * .036) * (.9 + rnd(seed, i) * .2), hh = h * .24;
    shape([[-w, y], [w, y], [0, y - hh]], dark); shape([[-w * .82, y - hh * .12], [w * .5, y - hh * .2], [0, y - hh], ], snowc); }
}
// 巴士，车头朝右。局部坐标：原点在车尾的地面；车长 1150，高 330
function busDraw(t, o = {}) {
  const {lit = 0, door = 0, pal = {body: '#f1f3f6', stripe: '#2f5fa8', glass: '#2b3a55'}} = o;
  const L = 1150, top = -330, belt = -150;
  shape([[10, -52], [L - 6, -52], [L, -120], [L - 26, top + 6], [L - 60, top], [26, top], [0, top + 30]], pal.body);
  rect(0, -112, L, 26, pal.stripe); rect(0, -80, L, 7, shade(pal.stripe, .3, '#ffffff'));
  rect(18, -58, L - 30, 10, shade(pal.body, .45));
  // 一排车窗：玻璃里看得见人和车里的灯
  for (let i = 0; i < 8; i++) { const x = 46 + i * 118, w = 108;
    rect(x, top + 44, w, 124, pal.glass); if (lit) { g.globalAlpha = lit; rect(x, top + 44, w, 124, '#f0c98a'); g.globalAlpha = 1; }
    if (i > 0 && rnd(i, 71) > .2) { const hx = x + 36 + rnd(i, 72) * 40; circ(hx, top + 118, 15, '#33384a'); shape([[hx - 22, top + 168], [hx + 22, top + 168], [hx + 17, top + 134], [hx - 17, top + 134]], '#3b4050'); rect(x + 6, top + 146, w - 12, 22, shade(pal.glass, .2, '#8090b0')); }
    g.fillStyle = 'rgba(255,255,255,.10)'; g.beginPath(); g.moveTo(x + 8, top + 168); g.lineTo(x + 50, top + 44); g.lineTo(x + 76, top + 44); g.lineTo(x + 34, top + 168); g.fill(); }
  // 前门和挡风玻璃
  rect(L - 150, top + 44, 86, 250, shade(pal.glass, .15)); if (lit) { g.globalAlpha = lit * .8; rect(L - 150, top + 44, 86, 250, '#f0c98a'); g.globalAlpha = 1; }
  rect(L - 108, top + 44, 3, 250, pal.body);
  if (door > 0) rect(L - 150, top + 44, 86 * door, 250, '#1c2233');
  shape([[L - 54, top + 44], [L - 24, top + 50], [L - 4, -150], [L - 54, -150]], shade(pal.glass, .1, '#9fb4d8'));
  // 车顶的雪、车轮
  g.fillStyle = '#fbfcfe'; g.beginPath(); g.moveTo(26, top + 2); for (let i = 0; i <= 12; i++) g.lineTo(26 + (L - 90) * i / 12, top - 12 - Math.sin(i * 1.9) * 4); g.lineTo(L - 62, top + 2); g.fill();
  for (const x of [190, L - 250]) { circ(x, -48, 50, '#1d2029'); circ(x, -48, 26, '#6a6f7c'); circ(x, -48, 9, '#2a2d38'); g.fillStyle = shade(pal.body, .3); g.beginPath(); g.arc(x, -52, 60, Math.PI, TAU); g.lineTo(x + 60, -62); g.arc(x, -52, 51, 0, Math.PI, true); g.fill(); }
  rect(L - 14, -104, 12, 20, '#fff6d8'); rect(0, -108, 8, 22, '#d24a3a');
}
const NAEBA = {busZ: 1500, hotelZ: 11000, mtZ: 36000};
const NP = night => night ? {top: '#060a1a', hor: '#1c2748', snow: '#7f8fbd', snow2: '#56658f', mt: '#232f52', piste: '#5b6c9e', tree: '#141d36', tsnow: '#7888b6', hotel: '#56628c', hsh: '#3d486e', road: '#10141f', air: '#1a2445'}
  : {top: '#6a82a8', hor: '#f3cfae', snow: '#8e9dba', snow2: '#b4c1d6', mt: '#7d8fa8', piste: '#f6f2ee', tree: '#3c5266', tsnow: '#eef2f7', hotel: '#f2efea', hsh: '#c3ccda', road: '#3a4150', air: '#d9c9c0'};
function naeba(t, u, night, busX, o = {}) {
  const p = NP(night), lightsOn = night ? 1 : .22;
  skyFill(p.top, p.hor, CAM.hy + 40);
  // 太阳刚从山后面出来／月亮在高处
  if (!night) { const sx = 850 + u * 10, sy = CAM.hy - 640 - u * 14; glowS(sx, sy, 520, [255, 214, 170], .55); glowS(sx, sy, 150, [255, 240, 215], .9); g.fillStyle = '#fff6e6'; g.beginPath(); g.arc(sx, sy, 44, 0, TAU); g.fill(); }
  else { const mx = 800, my = CAM.hy - 640; glowS(mx, my, 330, [150, 170, 230], .35); g.fillStyle = '#eef1fb'; g.beginPath(); g.arc(mx, my, 40, 0, TAU); g.fill(); g.fillStyle = 'rgba(160,175,215,.5)'; g.beginPath(); g.arc(mx - 12, my - 8, 9, 0, TAU); g.arc(mx + 14, my + 10, 6, 0, TAU); g.fill();
    for (let i = 0; i < 70; i++) { g.globalAlpha = .25 + .5 * rnd(i, 31) * (.7 + .3 * Math.sin(t * 2 + i)); g.fillStyle = '#dfe6ff'; g.fillRect(rnd(i, 32) * W, rnd(i, 33) * (CAM.hy - 300) - 200 + (CAM.hy - 960) * .9, 2.2, 2.2); } g.globalAlpha = 1; }
  // 山：有雪道，有缆车
  bb(-2000, 0, NAEBA.mtZ, () => {
    g.fillStyle = p.mt; g.beginPath(); g.moveTo(-40000, 0); [[-30000, 5200], [-21000, 9800], [-14000, 8200], [-6000, 14800], [-1500, 16800], [3000, 13800], [9000, 15400], [16000, 9000], [24000, 11000], [34000, 5000], [42000, 0]].forEach(([x, y]) => g.lineTo(x, -y)); g.fill();
    // 树林的深色斑块
    for (let i = 0; i < 46; i++) { const x = -26000 + rnd(i, 41) * 54000, y = 800 + rnd(i, 42) * 7600; ell(x, -y, 1700 + rnd(i, 43) * 2400, 700 + rnd(i, 44) * 900, p.tree, -.25); }
    // 雪道：从山顶分几条下来，越往下越宽
    for (const [x0, y0, x1, y1, w0, w1, bend] of [[-1500, 16300, -5200, 600, 300, 1700, -2600], [-1000, 16000, 2800, 500, 250, 1400, 2600], [8800, 14800, 9500, 700, 250, 1300, 3000], [-6200, 14200, -13500, 900, 250, 1200, -2400]]) {
      g.fillStyle = p.piste; g.beginPath(); g.moveTo(x0 - w0, -y0); g.quadraticCurveTo((x0 + x1) / 2 + bend - w1 * .4, -(y0 + y1) / 2, x1 - w1, -y1); g.lineTo(x1 + w1, -y1); g.quadraticCurveTo((x0 + x1) / 2 + bend + w1 * .5, -(y0 + y1) / 2, x0 + w0, -y0); g.fill(); }
    g.fillStyle = p.piste; g.fillRect(-40000, -1300, 82000, 1400);
    // 缆车：一根线、几根柱子、慢慢走的吊椅
    g.strokeStyle = night ? '#3a4672' : '#56657c'; g.lineWidth = 60; g.beginPath(); g.moveTo(4800, -900); g.lineTo(-300, -15600); g.stroke();
    for (let i = 0; i < 6; i++) { const k = i / 5, x = 4800 - 5100 * k, y = 900 + 14700 * k; rect(x - 60, -y, 120, 900, night ? '#3a4672' : '#56657c'); rect(x - 330, -y - 60, 660, 120, night ? '#3a4672' : '#56657c'); }
    for (let i = 0; i < 9; i++) { const k = fract(i / 9 + t * .012), x = 4800 - 5100 * k, y = 900 + 14700 * k; rect(x - 110, -y + 80, 220, 330, night ? '#2c3760' : '#3f4c63'); }
    if (!night) for (let i = 0; i < 14; i++) {       // 滑雪的人：一个个小点，蛇形下来
      const k = fract(i / 14 + t * (.05 + rnd(i, 51) * .03) + rnd(i, 52)), lane = [[-1500, 16300, -5200, 600, -1800, 2200], [-1000, 16000, 2800, 500, 1500, 1800], [8800, 14800, 9500, 700, 2200, 1600]][i % 3];
      const x = lerp(lerp(lane[0], (lane[0] + lane[2]) / 2 + lane[4], k), lerp((lane[0] + lane[2]) / 2 + lane[4], lane[2], k), k) + Math.sin(k * 40 + i) * lane[5] * .32 * (.3 + k), y = lerp(lane[1], lane[3], k * k * .6 + k * .4);
      rect(x - 70, -y - 260, 140, 260, ACC[i % 5]); }
    else for (let i = 0; i < 16; i++) { const k = i / 15, x = lerp(lerp(-1000, 2400, k), lerp(2400, 2800, k), k) + 1500, y = lerp(15000, 600, k); glowAt([255, 225, 170], .9, x, -y, 800 + k * 500); }     // 夜场的灯
  });
  g.fillStyle = css(H3(p.air), night ? .25 : .38); g.fillRect(0, 0, W, CAM.hy + 20);
  // 酒店：几栋高低不一的白色板楼，前面一排低的大堂
  bb(600, 0, NAEBA.hotelZ, () => {
    const blocks = [[-6200, 2500, 3100, 3], [-3500, 2300, 4700, 5], [-1000, 3300, 2700, 7], [2500, 2500, 3700, 11], [5200, 2000, 2300, 13]];
    for (const [x, w, h, sd] of blocks) {
      rect(x, -h, w, h, p.hotel); rect(x + w * .8, -h, w * .2, h, p.hsh); rect(x - 40, -h - 90, w + 80, 110, night ? '#8f9cc4' : '#ffffff');
      const rows = Math.floor(h / 300) - 1, cols = Math.floor(w * .8 / 300);
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const on = rnd(r * 31 + c, sd) < lightsOn * (night ? .62 : 1); rect(x + 110 + c * 300, -h + 190 + r * 300, 190, 150, on ? '#ffd9a0' : (night ? '#2a335a' : '#9fb0c8')); }
    }
    rect(-6600, -760, 14200, 760, shade(p.hotel, .08)); rect(-6700, -830, 14400, 120, night ? '#8f9cc4' : '#ffffff');
    for (let i = 0; i < 26; i++) rect(-6300 + i * 520, -560, 380, 330, '#ffd9a0');
  });
  if (night) bb(600, 380, NAEBA.hotelZ, () => { for (let i = 0; i < 9; i++) glowAt([255, 205, 140], .32, -5600 + i * 1500, 0, 1900); });
  // 中景的树、路边的雪堤、路
  floorY(0, -60000, 60000, 2300, 16000, p.snow2);
  for (let i = 0; i < 16; i++) { const z = 3200 + rnd(i, 61) * 7000, x = (i % 2 ? 1 : -1) * (1500 + rnd(i, 62) * 6500) + (i % 2 ? 900 : -300); bb(x, 0, z, () => conifer(1100 + rnd(i, 63) * 900, i, p.tsnow, fogHex(p.tree, z, p.air))); }
  floorY(0, -60000, 60000, 950, 2300, p.road);
  floorY(1, -60000, 60000, 1560, 1620, night ? '#252b3c' : '#5a6272');
  snowBand(-9000, 9000, 0, 2300, 120, p.snow, 3);
  for (const x of [-2900, 2700]) bb(x, 0, 2380, () => { rect(-9, -620, 18, 620, night ? '#2a3152' : '#59606e'); rect(-9, -620, 150, 14, night ? '#2a3152' : '#59606e'); if (night) glowAt([255, 220, 160], .9, 140, -600, 240); circ(140, -606, 16, night ? '#fff0c8' : '#dfe3ea'); });
  if (night) for (const x of [-2900, 2700]) glow3(x + 140, 120, 2380, 900, [255, 210, 150], .16);
  // 巴士和人
  if (o.before) o.before();
  bb(busX, 0, NAEBA.busZ, () => { g.translate(-575, 0); busDraw(t, {lit: night ? .85 : .25, door: o.door || 0}); if (night || o.beams) { g.globalCompositeOperation = 'lighter'; g.fillStyle = lg(1150, 0, 2300, 0, [[0, 'rgba(255,240,200,.32)'], [1, 'rgba(255,240,200,0)']]); g.beginPath(); g.moveTo(1146, -100); g.lineTo(2300, -260); g.lineTo(2300, 10); g.lineTo(1146, -84); g.fill(); g.globalCompositeOperation = 'source-over'; } });
  if (o.after) o.after();
  // 近处的雪地和雪堤
  if (CAM.z < 900) floorY(0, -60000, 60000, CAM.z + NEAR, 950, lg(0, CAM.hy, 0, H, [[0, p.snow2], [1, p.snow]]));
  snowBand(-9000, 9000, 0, 950, 70, p.snow, 1);
}
const fogHex = (h, z, to) => css(mix(H3(h), H3(to), clamp((z - CAM.z) / 26000)));
