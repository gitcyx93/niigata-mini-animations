// ======== 第 5 版：艺伎体验巴士之旅，全片一个镜头 ========
// 七段排在同一条街上，镜头从头走到尾不切：苗场上车 → 古町 → 旧斋藤家别邸 → 今代司酒造 → 万代 → 居酒屋 → 夜里回到苗场
const T = 47.6;
const DK = [1.3, 6.0, 14.3, 23.0, 29.8, 35.65, 44.6];         // 每一站：人走到门口的时刻
const LK = [2.8, 11.9, 19.6, 27.4, 32.2, 41.2, 999];          // 每一站：镜头离开的时刻
const ORG = [-2900, 0, 1140, 2240, 3340, 4440, 6600];         // 每一站的门在街上的位置（厘米）
const TF = DK[1] - 2.6, TI = DK[5] - 19.0;                    // 古町、居酒屋两站自己的钟和全片的钟差多少
IZ.X0 = ORG[5]; SA.tD = DK[2]; KU.tD = DK[3]; BD.tOn = DK[4] - .2;
// 一天的光：清晨 → 中午 → 午后 → 黄昏 → 夜里。时间由天、太阳和月亮来说，镜头在站与站之间能看到天
const dawnAt = t => 1 - smoother(ramp(t, 1.5, 6)), nightAt = t => smoother(ramp(t, 28, 36.5)), duskAt = t => smoother(ramp(t, 17.5, 30.5)) * (1 - smoother(ramp(t, 32.5, 38)));
// 苗场：巴士停在酒店门口右边，车头朝右，门在靠酒店的那一侧（镜头在马路这边，看不到门）。
// 早上：客人从大门出来往右走，绕到车后面上车，车窗里一个个坐下，车开走。
// 夜里：车从左边开进来停在同一个位置，车窗里的人一个个起身，客人从车后面走出来往左走回大门。
const BUSP = 1160, NWZ = 640;                                  // 巴士停下时前门的位置；客人在酒店门前走的那一排
const mornAt = (t, i) => { const x = 250 - 126 * (DK[0] - t) - i * 66; return {x, z: NWZ, dist: x}; };
const nightWalk = (t, i) => { const d = 127 * (t - (DK[6] - 1.1)) - i * 60; return {x: 250 - d, z: NWZ, dist: d}; };
const busX = t => BUSP + (t > 2.7 ? .5 * 1350 * (t - 2.7) ** 2 : 0), busXn = t => BUSP - (t < DK[6] - 3.2 ? .5 * 700 * (DK[6] - 3.2 - t) * (DK[6] - 3.2 - t) : 0);
const avg = (f, t) => (f(t, 0).x + f(t, 2).x) / 2;
const MID = [t => ORG[0] + 120 + 40 * t, t => (geikoAt(t - TF, 0).x + geikoAt(t - TF, 1).x) / 2, t => ORG[2] + 20, t => ORG[3] - 40,
  t => ORG[5] + avg((u, i) => walkerAt(u - TI, i), t), t => ORG[5] + avg((u, i) => walkerAt(u - TI, i), t), t => ORG[6] + 60];
// 每一站镜头最后停在哪（左右、高度、往前多少）和从跟人到停下用几秒
const ZW = -690, YW = 347;                                   // 站与站之间镜头退到的位置：离房子十来米、三米多高，看得到屋顶、天和远处
const POSE = [null, [284, 414, 246], [ORG[2] + 61, 124, 586], [ORG[3] + 2, 125, 262], [ORG[4] + 230, 150, 70], [ORG[5] + 6, 113, 262], [ORG[6] + 40, 300, -520]], ARC = [0, 3.2, 3.4, 2.3, 1.6, 2.3, 1.6];
// 镜头的目标点。目标匀速地挪，缓急交给镜头自己的重量；每一段都在上一段还没停的时候接上
function camTarget(t) {
  let x = MID[0](Math.min(t, LK[0])), y = 300, z = -520;
  for (let i = 1; i < 7; i++) {
    const L = LK[i - 1], D = DK[i]; if (t <= L) break;
    if (i === 1) {
      // 先贴近伞下的两人，等后面一位也到檐下，才沿窗格上升。
      const follow = ramp(t, L, 4.25), lift = smoother(ramp(t, 7.85, 9.6));
      x = lerp(lerp(x, MID[i](t) + 58 + 230 * (1 - smoother(ramp(t, 4.6, 5.95))), follow), POSE[i][0], lift);
      y = lerp(lerp(y, 127, follow), POSE[i][1], lift);
      z = lerp(lerp(z, 60, follow), POSE[i][2], lift);
      continue;
    }
    x = lerp(x, MID[i](Math.min(t, D + .3)), ramp(t, L + (i === 3 ? 1.5 : 0), D - .5)); y = lerp(y, YW, ramp(t, L + (i === 3 ? 1.2 : 0), L + (i === 3 ? 2.6 : 1.6))); z = lerp(z, ZW, ramp(t, L, L + (i === 3 ? 2.4 : 1.8)));
    const p = POSE[i], h = clamp(t - (D + ARC[i] + 1.2), 0, LK[i] - (D + ARC[i] + 1.2));
    x = lerp(x, p[0], ramp(t, D - .5, D - .5 + ARC[i])) + h * 2.2; y = lerp(y, p[1], ramp(t, D - .7, D - .7 + ARC[i])); z = lerp(z, p[2], ramp(t, D - .7, D - .7 + ARC[i])) + (p[2] > 0 ? h * 2.5 : 0);
  }
  return [x, y, z];
}
const TRK = makeTrack(T, camTarget, [2.3, 1.9, 1.9]);
function camAt(t) { t = ((t % T) + T) % T; const p = TRK(t), q = TRK(t + 1 / 60); return {x: +p[0].toFixed(1), y: +p[1].toFixed(1), z: +p[2].toFixed(1), speed: +(Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) * 60).toFixed(1), night: +nightAt(t).toFixed(2)}; }

// ---- 天、太阳和月亮、远处的山和城市 ----
const SKY = {top: [[92, 106, 134], [80, 74, 118], [15, 18, 32]], hor: [[158, 170, 190], [236, 168, 126], [40, 46, 70]]};
const tri = (c, n, d) => { const a = c[0].map((v, i) => v + (c[2][i] - v) * n); return a.map((v, i) => v + (c[1][i] - v) * d * .85); };
function drawSky(t) {
  const n = nightAt(t), d = duskAt(t), dw = dawnAt(t), top = tri(SKY.top, n, d).map((v, i) => lerp(v, [62, 76, 112][i], dw * .8)), hor = tri(SKY.hor, n, d).map((v, i) => lerp(v, [222, 178, 168][i], dw * .8));
  const q = g.createLinearGradient(0, 0, 0, H / 2 + 80); q.addColorStop(0, `rgb(${top.map(Math.round)})`); q.addColorStop(1, `rgb(${hor.map(Math.round)})`); g.fillStyle = q; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 5; i++) { const cx = ((rnd(i, 81) * 1700 + t * 9 - CAM.x * .03) % 1700 + 1700) % 1700 - 300, cy = 120 + rnd(i, 82) * 560; glowAt(hor.map(v => Math.min(255, v + 26)), .2, cx, cy, 420 + rnd(i, 83) * 260, 70 + rnd(i, 84) * 60, 1.3); }      // 几道很淡的云
  // 太阳：隔着雪云是一个发白的圆。早上低，中午最高，往右下落到城市后面，越低越橙
  const s = ramp(t, 1.5, 33.5), sx = 850 + 160 * s, sy = 800 - 480 * Math.sin(Math.PI * Math.min(1, s / .82)) + 260 * clamp((s - .82) / .18), low = clamp((sy - 520) / 330), sc = [255, Math.round(lerp(246, 172, low)), Math.round(lerp(228, 106, low))];
  if (s < 1) { g.globalCompositeOperation = 'lighter'; glowAt(sc, .45, sx, sy, 300, 300, 1.6); glowAt(sc, .55, sx, sy, 110, 110, 1.4); g.globalCompositeOperation = 'source-over'; g.fillStyle = `rgb(${sc})`; g.beginPath(); g.arc(sx, sy, 34, 0, TAU); g.fill(); }
  const m = smoother(ramp(t, 33.5, 43)), mx = 930 - 70 * m, my = 1010 - 560 * m;                                              // 月亮
  if (m > 0) { glowAt([190, 206, 255], .34 * m, mx, my, 240, 240, 1.6); g.fillStyle = '#eef1fb'; g.beginPath(); g.arc(mx, my, 27, 0, TAU); g.fill(); g.fillStyle = 'rgba(150,164,210,.35)'; for (const [dx, dy, r] of [[-8, -6, 6], [7, 4, 8], [-3, 11, 4]]) { g.beginPath(); g.arc(mx + dx, my + dy, r, 0, TAU); g.fill(); } }
  // 最远的山：苗场一带高，城里只剩天边一线
  const kn = Math.max(n, dw * .55), nearN = x => Math.max(clamp(1 - Math.abs(x - ORG[0] + 300) / 4200), clamp(1 - Math.abs(x - ORG[6] + 300) / 4200));
  plane(9000, (a, b) => { const hgt = x => (700 + 3600 * Math.pow(nearN(x), .7)) * (.8 + .1 * Math.sin(x * .0011 + 1) + .06 * Math.sin(x * .0027 + 2) + .035 * Math.sin(x * .0051) + .015 * Math.sin(x * .011));
    const path = (dx, dy) => { g.beginPath(); g.moveTo(a - 400 + dx, 200); for (let x = Math.floor(a / 160) * 160 - 320; x < b + 480; x += 160) g.lineTo(x + dx, -hgt(x) + dy); g.lineTo(b + 480 + dx, 200); g.closePath(); };
    path(0, 0); g.fillStyle = vg(-4300, 0, mixc([238, 242, 250], [70, 82, 118], kn), mixc([163, 179, 208], [40, 48, 76], kn)); g.fill();
    g.save(); path(0, 0); g.clip(); path(360, 420); g.fillStyle = `rgba(92,116,168,${lerp(.3, .2, kn)})`; g.fill(); g.restore(); });
  // 中景：苗场是长满杉树的雪山和雪道；城里是远处高高低低的屋顶
  plane(2600, (a, b) => { for (const [cv2, cvn, x0, w, h, lt] of MIDS) { if (x0 + w < a || x0 > b) continue; g.globalAlpha = 1; g.drawImage(cv2, x0, -h, w, h); if (kn > 0) { g.globalAlpha = kn; g.drawImage(cvn, x0, -h, w, h); } if (lt && n > .15) { g.globalAlpha = ramp(n, .15, .8); g.drawImage(lt, x0, -h, w, h); } g.globalAlpha = 1; } });
}
// 中景的三张图：先画好（它们很远，镜头再怎么走也只放大一点点），白天和夜里各一张，中间按天色叠
function bake(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g0 = g; g = c.getContext('2d'); g.translate(0, h); fn(); g = g0; return c; }
function bakeHill(night) {
  const S = .4, Wp = 1920, Hp = 960, cx = Wp / 2, hill = x => { const k = clamp(1 - Math.abs(x - cx) / 900), e = Math.pow(k * k * (3 - 2 * k), .6); return 70 + 800 * e * (.8 + .13 * Math.sin(x / 150 + 1) + .07 * Math.sin(x / 66)) + 9 * Math.sin(x / 40); };
  return bake(Wp, Hp, () => {
    g.beginPath(); g.moveTo(0, 0); for (let x = 0; x <= Wp; x += 6) g.lineTo(x, -hill(x)); g.lineTo(Wp, 0); g.closePath(); g.fillStyle = night ? vg(-880, 0, '#55628a', '#2c3552') : vg(-880, 0, '#e3e9f4', '#b8c5dc'); g.fill();
    const runs = (c, w0, w1) => { for (const [dx, sw] of [[-430, 1], [-70, -1], [360, 1]]) { g.strokeStyle = c; g.lineCap = 'round'; for (let i = 0; i < 44; i++) { const k = i / 43, y = -hill(cx + dx) * .93 * (1 - k) - 14, x = cx + dx + sw * Math.sin(k * 5.2) * 80 * (.4 + k) + sw * k * 100; g.lineWidth = w0 + k * w1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + .1, y + 22); g.stroke(); } } };
    runs(night ? '#7482ac' : '#f3f6fb', 26, 44);
    for (let i = 0; i < 3400; i++) { const x = cx + (rnd(i, 1) * 2 - 1) * 900, hh = hill(x), k = rnd(i, 2), y = -hh * (1 - k) * .98 - 2, s = 11 + 15 * k + rnd(i, 3) * 6;
      if (k < .82 && Math.sin(x / 104 + 1) + Math.sin(x / 40 + k * 11) + (k - .5) * 1.2 < .55) continue;
      g.fillStyle = night ? ['#141d30', '#19243a', '#111a2c'][i % 3] : ['#2c435c', '#35506a', '#27394f'][i % 3]; g.beginPath(); g.moveTo(x, y - s * 2.3); g.lineTo(x + s * .6, y); g.lineTo(x - s * .6, y); g.fill();
      g.fillStyle = night ? 'rgba(120,134,176,.7)' : 'rgba(236,242,250,.8)'; g.beginPath(); g.moveTo(x, y - s * 2.3); g.lineTo(x + s * .28, y - s * 1.2); g.lineTo(x - s * .08, y - s * 1.4); g.lineTo(x - s * .34, y - s * 1.0); g.fill(); }
    runs(night ? '#6c7aa6' : '#eef2f9', 13, 28);
    if (night) for (const [dx, sw] of [[-430, 1], [-70, -1], [360, 1]]) for (let i = 2; i < 44; i += 3) { const k = i / 43, y = -hill(cx + dx) * .93 * (1 - k) - 14, x = cx + dx + sw * Math.sin(k * 5.2) * 80 * (.4 + k) + sw * k * 100 + 30; g.fillStyle = '#ffe2a6'; g.beginPath(); g.arc(x, y, 3.2, 0, TAU); g.fill(); }     // 夜场的灯
    for (const [dx, hh2] of [[-520, 90], [-200, 100], [430, 84]]) { const x = cx + dx, y = -hill(x) + 8; g.strokeStyle = 'rgba(58,70,96,.85)'; g.lineWidth = 3; g.beginPath(); g.moveTo(x - 15, y); g.lineTo(x - 3, y - hh2); g.lineTo(x + 3, y - hh2); g.lineTo(x + 15, y); g.moveTo(x - 20, y - hh2 * .62); g.lineTo(x + 20, y - hh2 * .62); g.moveTo(x - 15, y - hh2 * .84); g.lineTo(x + 15, y - hh2 * .84); g.stroke(); }
    g.strokeStyle = 'rgba(40,52,74,.7)'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(cx + 150, -50); g.lineTo(cx - 250, -hill(cx - 250) + 6); g.stroke();
    for (let k = 0; k < 6; k++) { const x = cx + 150 - k * 73, y = -50 - k * (hill(cx - 250) - 56) / 5.45; g.fillStyle = '#3a4a64'; g.fillRect(x - 3, y, 6, 60); g.fillRect(x - 15, y, 30, 5); }
  });
}
function bakeTown(mode) {            // mode 0 白天，1 夜里，2 只有亮着的窗
  const Wp = 2880, Hp = 420;
  return bake(Wp, Hp, () => {
    for (let i = 0; i < 190; i++) { const x = rnd(i, 11) * (Wp - 90), st = x / Wp, tall = clamp((st - .52) / .08) * clamp((.84 - st) / .06);
      const w = 44 + rnd(i, 12) * 66, h = 40 + rnd(i, 13) * 64 + tall * (70 + rnd(i, 14) * 250) * (rnd(i, 15) > .35 ? 1 : .2);
      if (mode < 2) { g.fillStyle = mode ? (rnd(i, 16) > .5 ? '#232b45' : '#1d2540') : (rnd(i, 16) > .5 ? '#7c8aa6' : '#6f7d9a'); g.fillRect(x, -h - 70, w, h + 70); }
      if (h > 130) { if (mode === 2) for (let yy = -h - 54; yy < -84; yy += 22) for (let xx = x + 8; xx < x + w - 10; xx += 17) if (rnd(xx, yy) > .45) { g.fillStyle = rnd(xx, yy + 1) > .3 ? '#ffd08a' : '#cfe0ff'; g.fillRect(xx, yy, 9, 12); } if (mode < 2) { g.fillStyle = mode ? '#6a779e' : '#e6ebf4'; g.fillRect(x - 2, -h - 76, w + 4, 8); } }
      else { if (mode < 2) { g.fillStyle = mode ? '#6a779e' : '#e4e9f3'; g.beginPath(); g.moveTo(x - 8, -h - 68); g.lineTo(x + w / 2, -h - 90 - rnd(i, 17) * 14); g.lineTo(x + w + 8, -h - 68); g.fill(); } else if (rnd(i, 18) > .55) { g.fillStyle = '#ffd08a'; g.fillRect(x + w * .3, -h - 46, 10, 12); } } }
    if (mode < 2) { for (let i = 0; i < 110; i++) bareK(rnd(i, 21) * Wp, -60, 64 + rnd(i, 22) * 64, i, mode ? '#2c3552' : '#55627c'); g.fillStyle = mode ? vg(-84, 0, '#4a5680', '#2a3350') : vg(-84, 0, '#dfe6f2', '#c2cde0'); g.fillRect(0, -74, Wp, 74); }
  });
}
const MIDS = (() => { const hd = bakeHill(0), hn = bakeHill(1); return [[hd, hn, ORG[0] - 300 - 2400, 4800, 2400, null], [hd, hn, ORG[6] - 300 - 2400, 4800, 2400, null], [bakeTown(0), bakeTown(1), -1300, 7200, 1050, bakeTown(2)]]; })();
// 屋顶：朝街的一条瓦斜面，盖着厚雪
function roofSnow(t, list) { plane(520, () => { for (const [x0, x1, y] of list) roofK(x0, x1, -y, 84, {seed: x0, th: 26}); }); }
function drawGround(t) {
  if (CAM.y > 400 || CAM.z > 440) return;
  const n = nightAt(t), y0 = SY(0, 540), q = g.createLinearGradient(0, y0, 0, Math.max(y0 + 1, H));
  q.addColorStop(0, mixc([89, 97, 110], [38, 42, 54], n)); q.addColorStop(1, mixc([61, 68, 82], [23, 26, 36], n)); g.fillStyle = q; g.fillRect(0, y0, W, Math.max(0, H - y0));
  quad([[-19000, 0, 352], [19000, 0, 352], [19000, 0, 322], [-19000, 0, 322]], `rgba(128,92,66,${lerp(.34, .22, n)})`); quad([[-19000, 0, 339], [19000, 0, 339], [19000, 0, 335], [-19000, 0, 335]], mixc([44, 48, 56], [16, 18, 26], n));
  for (let x = Math.floor((CAM.x - 500) / 110) * 110; x < CAM.x + 500; x += 110) { gEll(x, 337, 3.4, 3.4, mixc([154, 163, 176], [90, 97, 112], n)); const k = fract(t * 1.6 + x * .013); gEll(x + 9 + k * 12, 337, 8 + k * 14, 5 + k * 8, `rgba(200,214,236,${.28 * (1 - k)})`); }
}
function drawNear(t) {
  if (CAM.y > 400) return; const n = nightAt(t);
  // 雪松从画面边缘掠过，打破两站之间整齐的水平线。
  KN = n;
  plane(96, (a, b) => {
    for (const [x, h] of [[-2030, 316], [-1900, 204], [5150, 268], [5290, 358], [5510, 222]]) {
      if (x > a - h && x < b + h) cedarK(x, 0, h, x, n > .5 ? '#17212c' : '#243941');
    }
  });
  if (CAM.z > -340) return;
  plane(-250, (a, b) => snowBand(a - 40, b + 40, -20, 30, 11, (y0, y1) => vg(y0, y1 + 40, kc('#dfe6f0', '#7f8cab'), kc('#a9b8d4', '#4f5c84')), 60, .3));
  plane(-276, (a, b) => snowBand(a - 40, b + 40, -26, 30, 4, (y0, y1) => vg(y0, y1 + 60, kc('#f6f8fc', '#a3b0cc'), kc('#bccae2', '#5f6e98')), 80, .3));
}
// 房子之间的横街：往画面深处去，一排街灯越来越小，有人背对着我们往里走
function sideStreet(t, x0, x1, tPass, seed) {
  if (CAM.z > 400 || SX(x1, 520) < -200 || SX(x0, 520) > W + 200) return; const n = nightAt(t), cx = (x0 + x1) / 2;
  quad([[x0, 0, 520], [x1, 0, 520], [x1, 0, 2600], [x0, 0, 2600]], mixc([104, 112, 126], [44, 48, 62], n));
  quad([[x0, 0, 520], [x0 + 26, 0, 520], [x0 + 26, 0, 2600], [x0, 0, 2600]], mixc([226, 232, 240], [120, 132, 160], n)); quad([[x1 - 26, 0, 520], [x1, 0, 520], [x1, 0, 2600], [x1 - 26, 0, 2600]], mixc([226, 232, 240], [120, 132, 160], n));
  for (const z of [2100, 1500, 1050, 740]) { stand(x1 - 34, 0, z, () => { fR(-3, -300, 6, 300, '#262a31'); fP([[0, -296], [0, -318], [-10, -334, -34, -332]], '#262a31', 1, 4.5); fE(-36, -326, 9, 5.5, n > .3 ? '#ffe9b0' : '#aeb4be'); }); if (n > .3) { lit(x1 - 70, 322, z, 110, [255, 222, 160], .5); gGlow(x1 - 80, z, 110, 60, [255, 222, 160], .2); } }
  const d = 78 * (t - tPass + 3.2); if (d > 0) { footShadow(cx - 20, 600 + d, 26, .25); stand(cx - 20, 0, 600 + d, () => guestBack(t, {seed, step: d, moving: 1})); footShadow(cx + 44, 560 + d * .92, 26, .25); stand(cx + 44, 0, 560 + d * .92, () => { g.scale(.94, .94); guestBack(t, {seed: seed + 3, step: d * .92 + 30, moving: 1}); }); }
}
// ---- 街：七段各占一段。xl、xr 是这一段在街上的范围；nb 是这一段的画本来是按多暗的天画的 ----
const BLOCKS = [
  {o: ORG[0], xl: -9000, xr: -1700, nb: 1, back: t => drawNaeba(t, false), draw: t => {}},
  {o: ORG[1], xl: -1700, xr: 640, nb: 0, top: 690, shade: 600, roofs: [[-566, 646, 600]], draw: t => drawFurumachi(t - TF)},
  {o: ORG[2], xl: 640, xr: 1700, nb: 0, back: t => drawSaito(t, 0), draw: t => drawSaito(t, 1)},
  {o: ORG[3], xl: 1700, xr: ORG[3] + 300, nb: .1, top: 740, shade: 520, draw: t => drawKura(t)},
  {o: ORG[4], xl: ORG[4] - 524, xr: ORG[4] + 444, nb: 1, shade: 560, roofs: [[-524, 444, 560]], back: t => drawBandai(t, 0), draw: t => drawBandai(t, 1)},
  {o: ORG[5], xl: ORG[5] - 420, xr: 4990, nb: 1, roofs: [[-420, 374, 560]], draw: t => drawIzakaya(t - TI)},
  {o: ORG[6], xl: 4990, xr: 12000, nb: 1, back: t => drawNaeba(t, true), draw: t => {}},
];
const at = (o, fn) => { CAM.x -= o; fn(); CAM.x += o; };
// 第 13 版：路边的钟去掉了。钟点写在卡片上，时间交给天色、太阳、月亮和灯
const flipAt = (X, Z, fn) => stand(X, 0, Z, fn, true);
function drawActors(t) {
  const inGarden = CAM.z > 440;
  // 苗场，早上
  at(ORG[0], () => { if (t < 7) {
    stand(-196, 0, 664, () => bowFig(() => guestFig(t, {view: 'f', sit: 0, seed: 12, coat: '#2f3a55', acc: '#e8e4da'}), 88, .4 * smoother(ramp(t, .5, 1.1)) * (1 - smoother(ramp(t, 2.2, 2.8)))));     // 门口鞠躬送行的酒店员工
    for (let i = 2; i >= 0; i--) { const q = mornAt(t, i); if (q.x < 262) drawGuest(t, q, i); }
    stand(busX(t), 0, NB.busZ, () => busFig(t, {seats: Math.floor(clamp((t - DK[0] - .1) / .28, 0, 9))})); } });
  if (t > LK[0] && t < LK[1]) at(ORG[1], () => entrancePair(t - TF, false));
  if (t > LK[1] - .5 && !inGarden) at(ORG[2], () => saitoActors(t)); if (t > LK[2] - .5) at(ORG[3], () => kuraActors(t));
  // 万代：两位提着袋子的人迎面往左走过去
  if (t > LK[3] - .5 && t < LK[4] + 2) [[0, 5, 1], [1, 9, 0]].forEach(([i, seed, hat]) => { const x = ORG[4] + 700 - 104 * (t - DK[4] + 2.6) - i * 150, ph = (x * .9 + i * 40) / 70 * Math.PI; footShadow(x, 470 - i * 22, 26, .3); flipAt(x, 470 - i * 22, () => guestSide(t, {seed, ph, hat, bag: 1, coat: i ? '#5a4a58' : '#3d4a5c'})); });
  if (t > LK[3] - .5 && t < LK[4] + 2) { const k = smoother(ramp(t, DK[4] - 1.9, DK[4] + .1)), z = lerp(560, 452, k); footShadow(ORG[4] + 96, z, 26, .3); stand(ORG[4] + 96, 0, z, () => { g.translate(0, -Math.abs(Math.sin(k * 8)) * 1.6 * (k < 1)); guestFig(t, {view: 'f', sit: 0, seed: 10, coat: '#8a6a4a', acc: '#e8e4da', raise: .46 * smoother(ramp(t, DK[4] + .2, DK[4] + .8)), hold: phoneFig}); fR(20, -60, 22, 26, '#c8402c'); fP([[24, -60], [31, -72, 38, -60]], '#e9dfc6', 1, 1.4); }); }
  if (t > LK[3] - .4) at(ORG[5], () => izaActors(t - TI));
  // 苗场，夜里
  at(ORG[6], () => { if (t > LK[5] - 1) {
    stand(-196, 0, 664, () => bowFig(() => guestFig(t, {view: 'f', sit: 0, seed: 12, coat: '#2f3a55', acc: '#e8e4da'}), 88, .4 * smoother(ramp(t, DK[6] - .5, DK[6] + .1)) * (1 - smoother(ramp(t, T - 1.4, T - .8)))));
    for (let i = 2; i >= 0; i--) { const q = nightWalk(t, i); if (q.dist > 0 && q.x > -30) { footShadow(q.x, q.z, 26, .3); flipAt(q.x, q.z, () => { const w = GUESTS[i]; g.scale(w.s, w.s); guestSide(t, {seed: w.seed, ph: q.dist / 70 * Math.PI, hat: w.hat, bag: 1}); }); } }
    stand(busXn(t), 0, NB.busZ, () => busFig(t, {lit: 1, seats: 9 - Math.floor(clamp((t - (DK[6] - 1.25)) / .2, 0, 9))})); } });
}
// ---- 字：公司传单原话的简体中文译文（和第 3 版同一份）。字后面不垫暗带、不加字影 ----
// 片名、地名、每张票上的字都在 trip.js（行程数据）里。这里只管怎么画
// 片名的字号：系列公用代码把标题定成 132 像素、画在 860 宽的画布上，五个字放得下；字多了会被截掉，也会出小红书右边的留白。
// 这里重新定义同名的 titleLayer（后定义的覆盖前面的，只影响这部片子），按字数缩字号：七个字 112 像素
const TITLE_PX = Math.min(132, Math.floor((820 - 6 * ([...TITLE].length - 1)) / [...TITLE].length));
function titleLayer(key, paint) {
  if (!titleLayers[key]) { const c = document.createElement('canvas'); c.width = 860; c.height = 300; const x = c.getContext('2d');
    x.font = `800 ${TITLE_PX}px ${FONTS.cjk}`; if ('letterSpacing' in x) x.letterSpacing = '6px'; paint(x); titleLayers[key] = c; }
  return titleLayers[key];
}
// 小标题：片名下面一行，比片名小一档。卖点之间的点和 NIIGATA 同色（系列的雾蓝）
function drawSubtitle() {
  let x = 80; const y = 492, sz = 46; g.save(); g.shadowColor = 'rgba(6,10,24,.6)'; g.shadowBlur = 12; g.shadowOffsetY = 2;      // 斋藤家那段天很亮，不加这层影子白字看不清
  SUBTITLE.forEach((s, k) => { if (k) { x += text('·', x + 14, y, sz, TYPE.accent, 500, 'left', 0) + 28; } x += text(s, x, y, sz, 'rgba(244,240,232,.96)', 500, 'left', 6); }); g.restore();
}
const HEADER = {title: TITLE, place: '', story: [], sheen: [60, 520, W - 120, 560], reflect: false};
// NIIGATA 旁边的小字：镜头进了哪一段街，就写哪里的地名。换的时候旧的先淡出（.2 秒），新的再淡入（.25 秒）
const PLACE_AT = (() => { const r = [[0, 0]]; let k = 0;
  for (let t = 0; t <= T; t += .02) { const x = TRK(t)[0], j = BLOCKS.findIndex(b => x >= b.xl && x < b.xr); if (j >= 0 && j !== k) { k = j; r.push([t, j]); } }
  return r; })();
function drawPlace(t) {
  let n = 0; while (n + 1 < PLACE_AT.length && PLACE_AT[n + 1][0] <= t) n++;
  const [ts, j] = PLACE_AT[n], u = t - ts, prev = n ? PLACE_AT[n - 1][1] : j;
  const x = 80 + measure('NIIGATA', 26, 500, 8) + 22, put = (k, a) => { if (a <= 0) return; g.save(); g.globalAlpha = a; text(PLACES[k], x, 262, 26, NARRATION, 400, 'left', 4); g.restore(); };
  if (n && u < .2) put(prev, 1 - u / .2); else put(j, n ? clamp((u - .2) / .25) : 1);
}
let titleCap = null;
function drawTourTitle(t) {
  if (!titleLayers.shadow) { const c = document.createElement('canvas'); c.width = 860; c.height = 300; titleLayers.shadow = c; }
  drawHeader(t, {light: 0, lc: [255, 236, 210], x: W / 2}, HEADER); drawPlace(t); drawSubtitle();
  if (titleLayers.mask) { if (!titleCap) titleCap = snowCaps(titleLayers.mask, 13); g.drawImage(titleCap, 74 - TX, 404 - TB); }
}
// ---- 印章：每一站一个符号（STAMPS 在 trip.js 里）。红色，盖在票上 ----
const stampCache = {};
function stampImg(kind) {                // 先在一张小画布上画好：双圈、符号，再随机抠掉一些点，像印泥没印满
  if (stampCache[kind]) return stampCache[kind];
  const c = document.createElement('canvas'); c.width = c.height = 160; const x = c.getContext('2d'), R = 70, ink = '#c0392b';
  x.translate(80, 80); x.strokeStyle = ink; x.fillStyle = ink; x.lineCap = x.lineJoin = 'round';
  x.lineWidth = 6; x.beginPath(); x.arc(0, 0, R, 0, TAU); x.stroke(); x.lineWidth = 2.5; x.beginPath(); x.arc(0, 0, R - 9, 0, TAU); x.stroke();
  x.scale(1.2, 1.2); x.lineWidth = 5; const P = (...pts) => { x.beginPath(); x.moveTo(pts[0], pts[1]); for (let k = 2; k < pts.length; k += 2) x.lineTo(pts[k], pts[k + 1]); x.stroke(); };
  if (kind === 'bus') { x.beginPath(); x.roundRect(-34, -24, 68, 42, 9); x.stroke(); P(-34, -6, 34, -6); P(-12, -24, -12, -6); P(10, -24, 10, -6); x.beginPath(); x.arc(-18, 22, 7, 0, TAU); x.arc(18, 22, 7, 0, TAU); x.fill(); }
  if (kind === 'meal') { P(-36, 0, 36, 0); x.beginPath(); x.arc(0, 0, 30, 0, Math.PI); x.stroke(); P(-12, 30, 12, 30); x.beginPath(); x.arc(-2, 0, 18, Math.PI, TAU); x.stroke(); P(6, -10, 34, -40); P(14, -6, 40, -34);
    x.lineWidth = 3.5; for (const dx of [-20, -8]) { x.beginPath(); x.moveTo(dx, -26); x.quadraticCurveTo(dx - 7, -34, dx, -42); x.quadraticCurveTo(dx + 7, -50, dx, -56); x.stroke(); } }
  if (kind === 'tea') { x.beginPath(); x.moveTo(-36, -4); x.lineTo(36, -4); x.quadraticCurveTo(34, 28, 16, 30); x.lineTo(-16, 30); x.quadraticCurveTo(-34, 28, -36, -4); x.stroke(); P(-14, 30, -14, 36, 14, 36, 14, 30);
    x.lineWidth = 3.5; for (const dx of [-12, 2, 16]) { x.beginPath(); x.moveTo(dx, -14); x.quadraticCurveTo(dx - 6, -24, dx, -32); x.quadraticCurveTo(dx + 6, -40, dx, -48); x.stroke(); } }
  if (kind === 'sake') { x.beginPath(); x.moveTo(-14, -42); x.lineTo(-4, -42); x.lineTo(-4, -30); x.quadraticCurveTo(14, -12, 12, 14); x.quadraticCurveTo(10, 36, -9, 36); x.quadraticCurveTo(-28, 36, -30, 14); x.quadraticCurveTo(-32, -12, -14, -30); x.closePath(); x.stroke();
    P(-30, 0, 11, 0); x.beginPath(); x.moveTo(20, 14); x.lineTo(40, 14); x.lineTo(36, 36); x.lineTo(24, 36); x.closePath(); x.stroke(); }
  if (kind === 'shop') { x.beginPath(); x.moveTo(-30, -14); x.lineTo(30, -14); x.lineTo(34, 38); x.lineTo(-34, 38); x.closePath(); x.stroke(); x.beginPath(); x.arc(0, -14, 15, Math.PI, TAU); x.stroke(); x.lineWidth = 3.5; P(-16, 14, 16, 14); }
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'destination-out';
  for (let n = 0; n < 260; n++) { const r = .6 + rnd(n, 71) * 2.4; x.globalAlpha = .4 + rnd(n, 72) * .6; x.beginPath(); x.arc(rnd(n, 73) * 160, rnd(n, 74) * 160, r, 0, TAU); x.fill(); }
  return stampCache[kind] = c;
}

// ---- 卡片：车票（第 13 版第 4 轮定下来）。只显示到字读得完就收，不一直挂着 ----
const easeIn2 = x => clamp(x) * clamp(x);
const PAL = {name: '#1b2030', line: '#454b5a', rule: 'rgba(27,32,48,.22)', price: '#b23a26'};
// 车票：左边票根写钟点，右边写地方和做什么，右端盖这一站的章
function ticketPath(w, h, sx, r = 13, cr = 10) {
  g.beginPath(); g.moveTo(cr, 0); g.lineTo(sx - r, 0); g.arc(sx, 0, r, Math.PI, 0, true); g.lineTo(w - cr, 0); g.arcTo(w, 0, w, cr, cr); g.lineTo(w, h - cr); g.arcTo(w, h, w - cr, h, cr);
  g.lineTo(sx + r, h); g.arc(sx, h, r, 0, Math.PI, true); g.lineTo(cr, h); g.arcTo(0, h, 0, h - cr, cr); g.lineTo(0, cr); g.arcTo(0, 0, cr, 0, cr); g.closePath();
}
// 车票的尺寸：要矮（250 像素以内），才能整张落在路面和倒影上、不碰到人和门。小动画放在右边，缩到八成
// 小红书：左右各留 8%（86 像素）不放字，底部约 200 像素是点赞、评论那一栏（第三方说法，非官方）。票放在 x 88–992
const TK = {lift: 0, x: 88, pad: 26, name: 54, line: 36, gap: 48, SW: 178, st: 112, bottom: 1620};
const textH = i => TK.name * .86 + 18 + CARDS[i][2].length * TK.gap - 10 + (i === PRICE_ON ? 80 : 0);
const textW = () => Math.max(...CARDS.map(([, nm, ls]) => Math.max(measure(nm, TK.name, 600, 2), ...ls.map(q => measure(q, TK.line, 400, 1.5)))));
function ticketSize(i) { if (!TK.w) TK.w = TK.SW + TK.pad + textW() + 24 + TK.st + TK.pad; return [TK.w, TK.pad * 2 + Math.max(98, textH(i))]; }
function ticket(t, i, x, y, sy, stamp) {
  const SW = TK.SW, [w, h] = ticketSize(i), [tm, name, lines] = CARDS[i], [t0, t1] = tm.split(' – ');
  g.save(); g.translate(x, y + h / 2); g.scale(1, sy); g.translate(0, -h / 2);
  g.save(); g.shadowColor = `rgba(4,6,14,${(.5 - .18 * TK.lift).toFixed(3)})`; g.shadowBlur = 16 + 30 * TK.lift; g.shadowOffsetY = 7 + 26 * TK.lift; g.fillStyle = '#efe7d6'; ticketPath(w, h, SW); g.fill(); g.restore();
  g.save(); ticketPath(w, h, SW); g.clip(); g.fillStyle = '#e3d6bc'; g.fillRect(0, 0, SW, h);
  g.fillStyle = 'rgba(120,100,70,.14)'; for (let n = 0; n < 50; n++) g.fillRect(rnd(n, i * 5 + 1) * w, rnd(n, i * 5 + 2) * h, 1 + rnd(n, 4) * 5, 1);
  if (sy < 1) { g.fillStyle = `rgba(20,24,36,${(.5 * (1 - sy)).toFixed(3)})`; g.fillRect(0, 0, w, h); }        // 折过去时变暗
  g.restore();
  g.fillStyle = 'rgba(90,80,60,.5)'; for (let yy = 20; yy < h - 16; yy += 13) g.fillRect(SW - 1, yy, 2, 6);              // 齿孔线
  const cy = h / 2;                                                                                                 // 票根：钟点
  text(t0, SW / 2, cy + 8, 48, '#1b2030', 600, 'center', 0, 'latin');
  text(t1 ? '至 ' + t1 : '出发', SW / 2, cy + 48, 28, '#5a5f6c', 400, 'center', t1 ? 1 : 2);
  const tx = SW + TK.pad; let yy = (h - textH(i)) / 2 + TK.name * .86;                                             // 地方、做什么
  text(name, tx, yy, TK.name, PAL.name, 600, 'left', 2); yy += 18;
  lines.forEach(q => { yy += TK.gap; text(q, tx, yy - 10, TK.line, PAL.line, 400, 'left', 1.5); });
  if (i === PRICE_ON) { const fy = yy + 40, rw = w - tx - TK.pad - TK.st - 24; g.fillStyle = PAL.rule; g.fillRect(tx, fy - 26, rw, 1.5);
    const w1 = text(PRICE[0], tx, fy + 20, 36, PAL.name, 400, 'left', 2), w2 = text(PRICE[1], tx + w1 + 4, fy + 22, 46, PAL.price, 500, 'left', 1, 'latin'); text(PRICE[2], tx + w1 + w2 + 8, fy + 20, 36, PAL.name, 400, 'left', 2); }
  // 盖章：从大到正好、0.12 秒落下，盖下去那一下有点歪；墨色用「正片叠底」压在纸上
  if (stamp > 0) { const k = 1.45 - .45 * easeOut(stamp), cx = w - TK.pad - TK.st / 2, cy = h / 2, sz = TK.st * 160 / 152;
    g.save(); g.globalAlpha *= clamp(stamp * 3) * .92; g.globalCompositeOperation = 'multiply'; g.translate(cx, cy); g.rotate((i % 2 ? .16 : -.12)); g.scale(k, k); g.drawImage(stampImg(STAMPS[i]), -sz / 2, -sz / 2, sz, sz); g.restore(); }
  g.restore();
}
// 第 7 轮：票像一张纸落到画面底下（借第 4 轮 B 方案「纸片落下、叠上去」的感觉）。不从上方滑下来（试过 180、90 像素，都会扫过门口的人；斜得多了，翘起的那一角也会），
// 而是从镜头这边落下：开始时大一成、往停稳时的反方向斜 2.5 度（这样翘起的角不会比停稳时高）、影子又大又淡（离得远），0.22 秒落到原位、影子变实，弹一下，停在略歪的角度；
// 0.30 秒盖章，票被章压得一顿；收的时候 0.16 秒往下滑出去、淡掉（往下是小红书的按钮栏，不往画面里走）
const REST = [-1.2, 1.0, -.8, 1.3, -1.1, .9, -.6].map(d => d * Math.PI / 180);
function cardsC(t) {
  for (let i = 0; i < 7; i++) { const [a, b] = TICKET_WIN[i]; if (t < a || t > b) continue;
    const age = t - a, e = 1 - clamp((b - t) / .16), [w, h] = ticketSize(i), sgn = -Math.sign(REST[i]), D = Math.PI / 180;
    let y = TK.bottom - h, rot = REST[i], sc = 1, lift = 0, al = clamp(age / .06);
    if (age < .22) { const f = age / .22, q = f * f; rot += 2.5 * D * sgn * (1 - q); sc = 1 + .1 * (1 - q); lift = 1 - q; }
    else { const u = age - .22; y -= 3 * Math.exp(-10 * u) * Math.abs(Math.sin(16 * u)); rot += 1 * D * sgn * Math.exp(-8 * u) * Math.sin(18 * u); lift = .04 * Math.exp(-10 * u); }
    if (age > .42) y += 5 * Math.exp(-14 * (age - .42)) * Math.sin(30 * (age - .42));          // 盖章那一顿
    if (e > 0) { const k = easeIn2(e); y += 120 * k; rot += 4 * D * sgn * k; al *= 1 - k; }
    TK.lift = lift; const cx = TK.x + w / 2, cy = y;          // 以上沿为准放大：放大时只往两边和下面长，不往上压画面
    g.save(); g.globalAlpha = al; g.translate(cx, cy); g.rotate(rot); g.scale(sc, sc); g.translate(-cx, -cy);
    ticket(t, i, TK.x, y, 1, clamp((age - .30) / .12)); g.restore(); TK.lift = 0; TK.last = [TK.x, y, w, h]; }
}
// 车票什么时候出、最晚什么时候收（第 13 版第 4 轮定，第 6 轮第一张提前到 .6 秒）：只放在票所占的那块（x 88–908，y 1414–1620）里只有路面、倒影、
// 墙脚和屋檐积雪的时候；人、门、窗、拿冰淇淋走过的人都不能压。这些时段是逐帧（每 0.5 秒，画出票的框）看出来的：
// 苗场早上整段空；古町进门时（7.5–9 秒）框正好压在进门的人身上，艺伎表演那段框里只有一楼屋檐的雪；斋藤家路面和庭园地面都空；
// 今代司 25 秒起拿冰淇淋的人从框里走过；万代整段空；居酒屋 37.5–38 秒有人进门，之后只有窗下的墙脚；回苗场整段空
const TICKET_START = [.6, 9.4, 14.0, 22.4, 29.4, 38.6, 43.0], TICKET_LIMIT = [4.55, 13.6, 19.9, 24.9, 34.0, 42.4, T - .5];
// 显示多久：读完要的时间，约每秒 9 个字，另加 1 秒反应；最短 2.4 秒，不超过上面的上限
const READ = CARDS.map(([, nm, ls], i) => Math.max(2.4, 1 + ((nm + ls.join('')).replace(/[\s「」，、]/g, '').length + (i === PRICE_ON ? 10 : 0)) / 9));
const TICKET_WIN = TICKET_START.map((a, i) => [a, Math.min(a + READ[i], TICKET_LIMIT[i])]);

function render(t) {
  t = ((t % T) + T) % T;
  const c = TRK(t); CAM.x = c[0]; CAM.y = c[1]; CAM.z = c[2];
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  const n = nightAt(t);
  drawSky(t); drawGround(t);
  if (CAM.z < 400) { const wc = mixc([58, 60, 70], [22, 24, 34], n); sideWall(640, 600, wc); sideWall(ORG[3] + 300, 520, mixc([150, 152, 154], [40, 42, 52], n)); sideWall(ORG[4] - 520, 560, mixc([70, 34, 38], [36, 20, 26], n)); sideWall(ORG[4] + 440, 560, mixc([70, 34, 38], [36, 20, 26], n)); sideWall(ORG[5] - 420, 560, wc); }
  for (const b of BLOCKS) { if (!b.back || Math.abs(b.o - CAM.x) > 4200 || (CAM.z > 440 && b.o !== ORG[2])) continue; KN = Math.max(b.nb, n); at(b.o, () => b.back(t)); }      // 每一站靠后的东西（酒店、庭园、高楼）先画，不裁
  g.setTransform(1, 0, 0, 1, 0, 0);
  sideStreet(t, ORG[3] + 300, ORG[4] - 524, LK[3] + 1.2, 1); sideStreet(t, ORG[4] + 444, ORG[5] - 420, LK[4] + 1.6, 6);
  for (const b of BLOCKS) {
    const deep = CAM.z > 440; if (deep && b.o !== ORG[2]) continue;
    const x0 = deep ? 0 : SX(b.xl, 520), x1 = deep ? W : SX(b.xr, 520); if (x1 < -500 || x0 > W + 500) continue;
    g.save(); g.beginPath(); g.rect(x0, 0, x1 - x0, H); g.clip();
    KN = Math.max(b.nb, n); at(b.o, () => { if (b.roofs) roofSnow(t, b.roofs); b.draw(t); });
    g.setTransform(1, 0, 0, 1, 0, 0);
    if (b.shade && !deep) { const yt = SY(b.shade, 520), yb = SY(0, 520), q = g.createLinearGradient(0, yt, 0, yb); q.addColorStop(0, 'rgba(8,10,18,.3)'); q.addColorStop(.45, 'rgba(8,10,18,0)'); q.addColorStop(.9, 'rgba(8,10,18,0)'); q.addColorStop(1, 'rgba(8,10,18,.28)'); g.fillStyle = q; g.fillRect(x0, yt, x1 - x0, yb - yt); }
    g.setTransform(1, 0, 0, 1, 0, 0);
    if (b.top && n > b.nb) { g.fillStyle = `rgba(14,17,30,${.72 * (n - b.nb)})`; const y0 = SY(b.top, 520); g.fillRect(x0, y0, x1 - x0, SY(0, 520) - y0); }      // 天黑了，白天画的那几段也暗下来
    g.restore();
  }
  KN = n;
  // 这棵松横跨居酒屋和回程雪道，放在街段裁剪之外。
  if (Math.abs(CAM.x - ORG[5] - 443) < 1200) at(ORG[5], () => plane(480, () => {
    pineK(443, 0, 354, 23); driftK(382, 588, 0, 38, 8);
  }));
  if (CAM.z < 400 && CAM.y < 400) {                       // 湿的路面：把路面以上的一截画面倒过来映在地上，拉长、压淡
    const yg = Math.round(SY(0, 520)); if (yg > 300 && yg < H - 40) { const hh = Math.min(420, yg), dh = Math.min(H - yg, hh * 1.7);
      g.save(); g.globalAlpha = lerp(.16, .3, n); g.beginPath(); g.rect(0, yg + 6, W, dh); g.clip(); g.translate(0, yg + 6); g.scale(1, -dh / hh); g.drawImage(cv, 0, yg - hh, W, hh, 0, -hh, W, hh); g.restore();
      const q = g.createLinearGradient(0, yg, 0, yg + dh); q.addColorStop(0, 'rgba(0,0,0,0)'); q.addColorStop(1, mixc([61, 68, 82], [23, 26, 36], n).replace('rgb', 'rgba').replace(')', ',.9)')); g.fillStyle = q; g.fillRect(0, yg, W, dh); } }
  // 电线杆和电线把整条街连起来
  if (CAM.z < 300 && CAM.y < 400) plane(540, (a, b) => { for (let x = Math.floor(a / 760) * 760 - 760 + 170; x < b + 760; x += 760) { const no = v => v < -1500 || v > 5000 || (v > -260 && v < 760) || (v > 900 && v < 1760); if (no(x)) continue; poleK(x, 470); if (!no(x + 760)) wiresK(x, x + 760, -470, 34); } });
  drawActors(t); drawNear(t);
  snow3d(t, 170, [244, 247, 252].map((v, i) => Math.round(lerp(v, [214, 222, 240][i], n))), 22, CAM.z > 300 && Math.abs(CAM.x - ORG[2]) < 300 ? 5000 : 505);
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  { const q = g.createRadialGradient(W / 2, H * .5, H * .36, W / 2, H * .5, H * .72); q.addColorStop(0, 'rgba(6,8,16,0)'); q.addColorStop(1, 'rgba(6,8,16,.3)'); g.fillStyle = q; g.fillRect(0, 0, W, H); }      // 四角略暗
  const dip = Math.max(1 - ramp(t, 0, .4), ramp(t, T - .4, T));             // 首尾压黑：片子从清晨开始、在深夜结束
  if (dip > 0) { g.fillStyle = `rgba(11,13,20,${dip})`; g.fillRect(0, 0, W, H); }
  if (window.NOTEXT) return;
  drawTourTitle(t);
  // 中下方的大字全部去掉（第 6 轮连片头「滑雪之外 发现新潟」也去掉了）；各站由车票代替，价格在最后一张票上
  cardsC(t);
}
boot(render);
