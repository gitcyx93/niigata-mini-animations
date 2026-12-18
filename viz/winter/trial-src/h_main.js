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
const mornAt = (t, i) => { const x = 250 - 110 * (DK[0] - t) - i * 66; return {x, z: NWZ, dist: x}; };
const nightWalk = (t, i) => { const d = 110 * (t - (DK[6] - 2.6)) - i * 66; return {x: 250 - d, z: NWZ, dist: d}; };
const busX = t => BUSP + (t > 2.35 ? .5 * 900 * (t - 2.35) * (t - 2.35) : 0), busXn = t => BUSP - (t < DK[6] - 3.2 ? .5 * 700 * (DK[6] - 3.2 - t) * (DK[6] - 3.2 - t) : 0);
const avg = (f, t) => (f(t, 0).x + f(t, 2).x) / 2;
const MID = [t => ORG[0] + 120 + 40 * t, t => -4, t => ORG[2] + 20, t => ORG[3] - 40,
  t => ORG[5] + avg((u, i) => walkerAt(u - TI, i), t), t => ORG[5] + avg((u, i) => walkerAt(u - TI, i), t), t => ORG[6] + 60];
// 每一站镜头最后停在哪（左右、高度、往前多少）和从跟人到停下用几秒
const ZW = -690, YW = 347;                                   // 站与站之间镜头退到的位置：离房子十来米、三米多高，看得到屋顶、天和远处
const POSE = [null, [284, 414, 246], [ORG[2] + 120, 150, 640], [ORG[3] + 2, 125, 262], [ORG[4] + 230, 150, 70], [ORG[5] + 6, 113, 262], [ORG[6] + 40, 300, -520]], ARC = [0, 3.2, 3.4, 2.3, 1.6, 2.3, 1.6];
// 镜头的目标点。目标匀速地挪，缓急交给镜头自己的重量；每一段都在上一段还没停的时候接上
function camTarget(t) {
  let x = MID[0](Math.min(t, LK[0])), y = 300, z = -520;
  for (let i = 1; i < 7; i++) {
    const L = LK[i - 1], D = DK[i]; if (t <= L) break;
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
  if (CAM.z > -340 || CAM.y > 400) return; const n = nightAt(t);
  KN = n; plane(-250, (a, b) => snowBand(a - 40, b + 40, -20, 30, 11, (y0, y1) => vg(y0, y1 + 40, kc('#dfe6f0', '#7f8cab'), kc('#a9b8d4', '#4f5c84')), 60, .3));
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
  {o: ORG[1], xl: -1700, xr: 640, nb: 0, top: 690, shade: 600, roofs: [[-1700, -560, 600], [-566, 646, 600]], draw: t => drawFurumachi(t - TF)},
  {o: ORG[2], xl: 640, xr: 1700, nb: 0, back: t => drawSaito(t, 0), draw: t => drawSaito(t, 1)},
  {o: ORG[3], xl: 1700, xr: ORG[3] + 300, nb: .1, top: 740, shade: 520, draw: t => drawKura(t)},
  {o: ORG[4], xl: ORG[4] - 524, xr: ORG[4] + 444, nb: 1, shade: 560, roofs: [[-524, 444, 560]], back: t => drawBandai(t, 0), draw: t => drawBandai(t, 1)},
  {o: ORG[5], xl: ORG[5] - 420, xr: 4990, nb: 1, shade: 560, roofs: [[-420, 700, 560]], draw: t => drawIzakaya(t - TI)},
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
  at(ORG[1], () => furuActors(t - TF)); if (t > LK[1] - .5 && !inGarden) at(ORG[2], () => saitoActors(t)); if (t > LK[2] - .5) at(ORG[3], () => kuraActors(t));
  // 万代：两位提着袋子的人迎面往左走过去
  if (t > LK[3] - .5 && t < LK[4] + 2) [[0, 5, 1], [1, 9, 0]].forEach(([i, seed, hat]) => { const x = ORG[4] + 700 - 104 * (t - DK[4] + 2.6) - i * 150, ph = (x * .9 + i * 40) / 70 * Math.PI; footShadow(x, 470 - i * 22, 26, .3); flipAt(x, 470 - i * 22, () => guestSide(t, {seed, ph, hat, bag: 1, coat: i ? '#5a4a58' : '#3d4a5c'})); });
  if (t > LK[3] - .5 && t < LK[4] + 2) { const k = smoother(ramp(t, DK[4] - 1.9, DK[4] + .1)), z = lerp(560, 452, k); footShadow(ORG[4] + 96, z, 26, .3); stand(ORG[4] + 96, 0, z, () => { g.translate(0, -Math.abs(Math.sin(k * 8)) * 1.6 * (k < 1)); guestFig(t, {view: 'f', sit: 0, seed: 10, coat: '#8a6a4a', acc: '#e8e4da', raise: .46 * smoother(ramp(t, DK[4] + .2, DK[4] + .8)), hold: phoneFig}); fR(20, -60, 22, 26, '#c8402c'); fP([[24, -60], [31, -72, 38, -60]], '#e9dfc6', 1, 1.4); }); }
  if (t > LK[3] - .4) at(ORG[5], () => izaActors(t - TI));
  // 苗场，夜里
  at(ORG[6], () => { if (t > LK[5] - 1) {
    stand(-196, 0, 664, () => bowFig(() => guestFig(t, {view: 'f', sit: 0, seed: 12, coat: '#2f3a55', acc: '#e8e4da'}), 88, .4 * smoother(ramp(t, DK[6] - 1.2, DK[6] - .6)) * (1 - smoother(ramp(t, T - 1.4, T - .8)))));
    for (let i = 2; i >= 0; i--) { const q = nightWalk(t, i); if (q.dist > 0 && q.x > -30) { footShadow(q.x, q.z, 26, .3); flipAt(q.x, q.z, () => { const w = GUESTS[i]; g.scale(w.s, w.s); guestSide(t, {seed: w.seed, ph: q.dist / 70 * Math.PI, hat: w.hat, bag: 1}); }); } }
    stand(busXn(t), 0, NB.busZ, () => busFig(t, {lit: 1, seats: 9 - Math.floor(clamp((t - (DK[6] - 3.0)) / .2, 0, 9))})); } });
}
// ---- 字：公司传单原话的简体中文译文（和第 3 版同一份）。字后面不垫暗带、不加字影 ----
// 片名：四个字，按系列原来的大小画（不再把八个字挤成一行）。片名是 agent 暂拟的，等主人定。
// 字不加投影：系列公用的那层投影在这里换成一张空的；字靠自己的明暗和上面的积雪立住。
const HEADER = {title: '新潟一日', place: '苗场出发 · 品味清酒、历史风情与当地美食', story: [], sheen: [60, 520, W - 120, 560], reflect: false};
let titleCap = null;
function drawTourTitle(t) {
  if (!titleLayers.shadow) { const c = document.createElement('canvas'); c.width = 860; c.height = 300; titleLayers.shadow = c; }
  drawHeader(t, {light: 0, lc: [255, 236, 210], x: W / 2}, HEADER);
  if (titleLayers.mask) { if (!titleCap) titleCap = snowCaps(titleLayers.mask, 13); g.drawImage(titleCap, 74 - TX, 404 - TB); }
}
// ---- 行程卡片（第 13 版，代替左上的字幕）：一站一张，写「几点、在哪、做什么」。文字是 agent 写的，等主人改 ----
// [钟点, 地方, 做什么（一到两行）]
const CARDS = [
  ['9:00', '苗场王子酒店', ['坐巴士出发，去新潟市']],
  ['11:50 – 13:25', '古町「割烹 螢」', ['日式午餐，然后看古町艺伎专场', '舞蹈、三味线、座敷游戏']],
  ['13:30 – 14:30', '旧斋藤家别邸', ['1918 年新潟富商的宅邸', '看庭园，喝抹茶、吃和果子']],
  ['14:50 – 16:20', '今代司酒造', ['酒藏导览、清酒试饮', '还有清酒冰淇淋']],
  ['16:30 – 18:20', '新潟伊势丹、万代', ['自由活动', '符合条件的店铺可免税']],
  ['18:30 – 20:00', '当地居酒屋', ['当季海鲜、乡土菜、越光米', '配本地酒']],
  ['20:00 – 23:00', '送回苗场王子酒店', ['英语导游全程随行']],
];
// 卡片（第 13 版第 2 轮挪到下方，代替中下方的大字）：画面下三分之一多是湿路面的倒影，人、门、窗都在中段，卡片放在这里不挡。
// 卡片底边停在 y 1590：再往下是小红书、抖音这类平台叠按钮和文案的地方。
// 深色毛玻璃：底下那一块画面模糊后压暗，颜色还是这一段画面自己的，只是暗到字一定看得清。钟点 Sora 金色；地方名最大；做什么用浅一点的白
const CARD = {x: 80, bottom: 1590, pad: 36, r: 22, time: 44, name: 60, line: 38, gap: 52, img: 172, ig: 30};
// 小动画：只给画面里没拍到、卡上写了的东西。先做两张看样子：古町的午餐（膳）、斋藤家的抹茶和和果子
const VIGNETTE = {1: drawZen, 2: drawMatcha};
// 热气：几缕往上飘、左右轻摆、出生和消失时淡。纸上的卡片用深一点的灰，不然看不见
let VG_DARK = 0;
function steam(t, cx, y0, n, seed) {
  g.lineCap = 'round'; g.lineWidth = 3;
  for (let k = 0; k < n; k++) { const ph = fract(t * .42 + k / n + seed * .13), yy = y0 - ph * 58, sx = cx + (k - (n - 1) / 2) * 12, al = (.55 * Math.sin(Math.PI * ph)).toFixed(3);
    g.strokeStyle = VG_DARK ? `rgba(96,100,112,${al})` : `rgba(236,240,248,${al})`; g.beginPath(); g.moveTo(sx + 5 * Math.sin(ph * 6 + k), yy + 16);
    g.quadraticCurveTo(sx - 7 + 4 * Math.sin(ph * 5 + k), yy + 8, sx + 5 * Math.sin(ph * 7 + k + 1), yy); g.stroke(); }
}
function ell(cx, cy, rx, ry, c) { g.fillStyle = c; g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, TAU); g.fill(); }
function bowl(cx, rimY, rw, depth, footW, c) { g.fillStyle = c; g.beginPath(); g.moveTo(cx - rw, rimY); g.bezierCurveTo(cx - rw, rimY + depth * .8, cx - footW, rimY + depth, cx - footW * .7, rimY + depth); g.lineTo(cx + footW * .7, rimY + depth); g.bezierCurveTo(cx + footW, rimY + depth, cx + rw, rimY + depth * .8, cx + rw, rimY); g.closePath(); g.fill(); }
const bump = (t, period, at, len) => { const u = fract(t / period) * period - at; return u < 0 || u > len ? 0 : Math.sin(Math.PI * u / len); };
function drawZen(t) {                     // 漆盘上一碗饭、一碗汤；筷子每隔一会儿从饭碗里夹起一口，举起来，再放回去
  ell(86, 128, 80, 14, VG_DARK ? 'rgba(120,80,40,.10)' : 'rgba(255,214,150,.10)');
  g.fillStyle = '#4a1e1b'; roundRect(10, 112, 152, 22, 6); g.fill(); g.fillStyle = '#6e2c24'; g.fillRect(14, 112, 144, 4);
  bowl(54, 92, 30, 24, 16, '#e7e0d1'); g.fillStyle = '#3a4a6e'; g.fillRect(28, 100, 52, 4); g.fillStyle = '#cfc6b4'; g.fillRect(41, 112, 26, 3);
  ell(54, 92, 30, 7, '#d8d0bf'); g.fillStyle = '#f7f4ec'; g.beginPath(); g.ellipse(54, 92, 26, 15, 0, Math.PI, TAU); g.fill();
  bowl(118, 92, 28, 22, 15, '#8e2a22'); ell(118, 92, 28, 7, '#3a1a14'); ell(118, 93, 24, 5, '#a8703e'); ell(112, 92, 5, 1.6, '#d9b07a');
  steam(t, 54, 66, 2, 0); steam(t, 118, 80, 3, 1);
  const lift = bump(t, 2.6, .5, 1.5), tipX = 58 + 6 * lift, tipY = 82 - 46 * lift, ang = -.62 + .12 * lift;      // 筷子尖的位置
  if (lift > .05) { ell(tipX, tipY + 3, 7, 5, '#f7f4ec'); ell(tipX - 2, tipY + 1, 3, 2, '#ffffff'); }       // 夹起的一口饭
  g.strokeStyle = '#c9a26a'; g.lineWidth = 3.4; g.lineCap = 'round';
  for (const d of [-3, 3]) { g.beginPath(); g.moveTo(tipX + d * .4, tipY + d); g.lineTo(tipX + Math.cos(ang) * 96 + d * 2.4, tipY + Math.sin(ang) * 96 + d * 2.4); g.stroke(); }
}
function drawMatcha(t) {                  // 一碗抹茶，茶筅在碗里来回刷，面上的沫转；旁边一块和果子
  ell(86, 130, 80, 13, VG_DARK ? 'rgba(120,80,40,.08)' : 'rgba(255,214,150,.08)');
  ell(130, 124, 32, 8, '#e3dccd'); ell(130, 122, 26, 5, '#efe9dc');
  g.fillStyle = '#e8a6b2'; g.beginPath(); g.ellipse(130, 120, 19, 15, 0, Math.PI, TAU); g.lineTo(149, 121); g.lineTo(111, 121); g.fill();
  g.fillStyle = '#f3c9d1'; g.beginPath(); g.ellipse(125, 110, 7, 3.5, -.4, 0, TAU); g.fill();
  g.fillStyle = '#7d9a4a'; g.beginPath(); g.moveTo(132, 105); g.quadraticCurveTo(143, 97, 151, 103); g.quadraticCurveTo(141, 109, 132, 105); g.fill();
  bowl(56, 88, 42, 34, 22, '#3f3934'); g.fillStyle = 'rgba(122,98,72,.75)'; g.beginPath(); g.moveTo(15, 92); g.quadraticCurveTo(56, 108, 97, 92); g.lineTo(95, 100); g.quadraticCurveTo(56, 116, 17, 100); g.fill();
  g.fillStyle = '#8a7a62'; g.fillRect(42, 122, 28, 5);
  ell(56, 88, 42, 9, '#2a2622'); ell(56, 89, 37, 6.5, '#7f9e45');
  const wk = Math.sin(t * 9), on = 1 - bump(t, 4, 3, .9);                                          // 刷几秒，停一下
  g.save(); g.beginPath(); g.ellipse(56, 89, 37, 6.5, 0, 0, TAU); g.clip(); g.strokeStyle = 'rgba(214,230,160,.8)'; g.lineWidth = 2;
  for (let k = 0; k < 3; k++) { const a0 = t * (1.2 + 2 * on) + k * 2.1; g.beginPath(); g.ellipse(56 + wk * 4 * on, 89, 10 + k * 8, 2 + k * 1.3, 0, a0, a0 + 2.2); g.stroke(); }
  for (let k = 0; k < 6; k++) ell(30 + k * 10 + 3 * Math.sin(t * 3 + k), 89 + (k % 2 ? 2 : -2), 1.6, 1.1, 'rgba(232,240,200,.8)'); g.restore();
  const wx = 56 + 17 * wk * on, wy = 50 + 6 * (1 - on);                                                        // 茶筅
  g.strokeStyle = '#d9c38e'; g.lineWidth = 1.6; for (let k = -4; k <= 4; k++) { g.beginPath(); g.moveTo(wx + k * 1.2, wy + 18); g.quadraticCurveTo(wx + k * 3.2, wy + 32, wx + k * 2.4, wy + 40); g.stroke(); }
  g.fillStyle = '#c9ad72'; roundRect(wx - 6, wy - 22, 12, 42, 4); g.fill(); g.fillStyle = '#a88c54'; g.fillRect(wx - 6, wy + 12, 12, 4);
  if (!on) steam(t, 56, 66, 3, 2);
}

// ---- 卡片的三种做法（第 13 版第 3 轮，做来对比）：CARD_VARIANT = 'a' 干脆、'b' 纸片、'c' 车票；不设就是第 2 轮的毛玻璃淡入 ----
const VAR = typeof CARD_VARIANT === 'string' ? CARD_VARIANT : '0';
const easeIn2 = x => clamp(x) * clamp(x), easeBack = x => { x = clamp(x); const c = 1.9; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const PAL = {glass: {time: TYPE.gold, name: '#f6f8fc', line: 'rgba(232,239,249,.9)', rule: 'rgba(214,226,246,.3)', price: TYPE.gold},
  paper: {time: '#c0392b', name: '#1b2030', line: '#454b5a', rule: 'rgba(27,32,48,.22)', price: '#b23a26'}};
// 字：钟点（可不画）、地方名、做什么、价格。rv(j) 给每一行的出场 [透明度, 下沉]：j = 1 钟点、2 地方名、3… 做什么、9 价格
function textBlock(i, tx, y0, w, pal, withTime, rv = () => [1, 0]) {
  const [tm, name, lines] = CARDS[i], C = CARD; let yy = y0, r;
  const put = (j, fn) => { r = rv(j); if (r[0] <= 0) return; g.save(); g.globalAlpha *= r[0]; g.translate(0, r[1]); fn(); g.restore(); };
  if (withTime) { yy += C.time * .78; put(1, () => text(tm, tx, yy, C.time, pal.time, 500, 'left', 1, 'latin')); yy += 28; }
  yy += C.name * .86; put(2, () => text(name, tx, yy, C.name, pal.name, 600, 'left', 2)); yy += 22;
  lines.forEach((q, k) => { yy += C.gap; const y1 = yy - 10; put(3 + k, () => text(q, tx, y1, C.line, pal.line, 400, 'left', 1.5)); });
  if (i === 6) { const fy = yy + 46; put(9, () => { g.fillStyle = pal.rule; g.fillRect(tx, fy - 30, w, 1.5);
    const w1 = text('每位 ', tx, fy + 26, 40, pal.name, 400, 'left', 2), w2 = text('28,000', tx + w1 + 4, fy + 28, 50, pal.price, 500, 'left', 1, 'latin'); text(' 日元（含税）', tx + w1 + w2 + 10, fy + 26, 40, pal.name, 400, 'left', 2); }); }
}
const textH = (i, withTime) => (withTime ? CARD.time * .78 + 28 : 0) + CARD.name * .86 + 22 + CARDS[i][2].length * CARD.gap - 10 + (i === 6 ? 96 : 0);
const textW = withTime => Math.max(...CARDS.map(([tm, nm, ls]) => Math.max(withTime ? measure(tm, CARD.time, 500, 1, 'latin') : 0, measure(nm, CARD.name, 600, 2), ...ls.map(q => measure(q, CARD.line, 400, 1.5)))));
// 毛玻璃底：卡片底下那块画面缩到 1/12 再放大（模糊），再压暗。x、y 是画面上的绝对位置
let cardBuf = null;
function glassBg(x, y, w, h, r) {
  const M = 24, bw = Math.ceil(w) + M * 2, bh = Math.ceil(h) + M * 2, sw = Math.ceil(bw / 12), sh = Math.ceil(bh / 12);
  if (!cardBuf) cardBuf = document.createElement('canvas'); if (cardBuf.width !== sw || cardBuf.height !== sh) { cardBuf.width = sw; cardBuf.height = sh; }
  const bc = cardBuf.getContext('2d'); bc.clearRect(0, 0, sw, sh); bc.imageSmoothingQuality = 'high'; bc.drawImage(cv, x - M, y - M, bw, bh, 0, 0, sw, sh);
  roundRect(x, y, w, h, r); g.save(); g.clip(); g.imageSmoothingQuality = 'high'; g.drawImage(cardBuf, x - M, y - M, bw, bh);
  g.fillStyle = 'rgba(12,16,30,.8)'; g.fillRect(x, y, w, h); g.restore();
  roundRect(x + .5, y + .5, w - 1, h - 1, r); g.strokeStyle = 'rgba(214,226,246,.16)'; g.lineWidth = 1.5; g.stroke();
}
// 毛玻璃卡片（第 2 轮和 A 版共用）。dx 是左右的偏移；rv 控制每一行字和小动画的出场（j = 0 是小动画）
function glassCard(t, i, dx, dy, rv) {
  const C = CARD, vg = VIGNETTE[i];
  if (!C.w) C.w = textW(true) + C.pad * 2 + C.img + C.ig;
  const w = C.w, body = textH(i, true) - (i === 6 ? 96 : 0), h = C.pad * 2 + Math.max(body, vg ? C.img : 0) + (i === 6 ? 96 : 0), x = C.x + dx, y = C.bottom - h + dy;
  CARD.last = [x, y, w, h];
  glassBg(x, y, w, h, C.r);
  let tx = x + C.pad;
  if (vg) { const r = rv(0); if (r[0] > 0) { const cx = x + C.pad + C.img / 2, cy = y + C.pad + (body - C.img) / 2 * (body > C.img) + C.img / 2; g.save(); g.globalAlpha *= r[0]; g.translate(cx, cy); g.scale(r[2] || 1, r[2] || 1); g.translate(-C.img / 2, -C.img / 2); VG_DARK = 0; vg(t); g.restore(); } tx += C.img + C.ig; }
  textBlock(i, tx, y + C.pad, w - (tx - x) - C.pad, PAL.glass, true, rv);
}
// 第 2 轮：淡入、浮起 26 像素
function drawCard(t, s, card, i) {
  if (!s) return; const a = s.out * clamp(s.age / .45); if (a <= 0) return;
  g.save(); g.globalAlpha = a; glassCard(t, i, 0, 26 * (1 - s.p), () => [1, 0]); g.restore();
}
// 现在是第几张卡、换上来多久了
function cardNow(t) { let k = -1; for (let i = 0; i < 7; i++) if (t >= CARD_ON[i]) k = i; return k < 0 ? null : {k, age: t - CARD_ON[k], end: t - (T - .9)}; }

// A 干脆：旧卡往左一抽就没了；新卡从左边甩进来，回弹一下停住；字一行一行跳上来，小动画最后「蹦」出来
function cardsA(t) {
  const c = cardNow(t); if (!c) return; const C = CARD, far = -(C.w || 900) - 160;
  if (c.k > 0 && c.age < .2) glassCard(t, c.k - 1, far * easeIn2(c.age / .2), 0, () => [1, 0, 1]);
  const p = clamp((c.age - .08) / .36); if (p <= 0) return;
  const out = c.end > 0 ? far * easeIn2(c.end / .3) : 0;
  glassCard(t, c.k, far * (1 - easeBack(p)) + out, 0, j => { const q = clamp((c.age - .14 - (j === 0 ? .22 : (j === 9 ? 5 : j) * .04)) / .14); return [q, 18 * (1 - easeOut(q)), j === 0 ? easeBack(q) : 1]; });
}

// B 纸片：一张纸从上面落到画面上（越近越大、影子越远），落地后晃两下停稳；钟点是一枚红色印章，纸停稳后「啪」地盖上去
const REST = [-1.8, 1.3, -1.1, 1.7, -1.4, 1.0, -.6];
function paperCard(t, i, x, y, w, h, rot, sc, lift, stamp) {
  const C = CARD, vg = VIGNETTE[i];
  g.save(); g.translate(x + w / 2, y + h / 2); g.rotate(rot * Math.PI / 180); g.scale(sc, sc); g.translate(-w / 2, -h / 2);
  g.save(); g.shadowColor = 'rgba(4,6,14,.5)'; g.shadowBlur = 14 + 40 * lift; g.shadowOffsetY = 6 + 60 * lift; g.shadowOffsetX = 3 + 20 * lift;
  g.fillStyle = '#f2ece0'; roundRect(0, 0, w, h, 6); g.fill(); g.restore();
  const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, 'rgba(255,255,255,.35)'); q.addColorStop(1, 'rgba(160,140,110,.14)'); g.fillStyle = q; roundRect(0, 0, w, h, 6); g.fill();
  g.fillStyle = 'rgba(120,100,70,.16)'; for (let n = 0; n < 70; n++) g.fillRect(rnd(n, i * 7 + 1) * w, rnd(n, i * 7 + 2) * h, 1 + rnd(n, 3) * 5, 1);        // 纸里的纤维
  let tx = C.pad;
  if (vg) { g.save(); g.translate(C.pad, C.pad + 6); VG_DARK = 1; vg(t); VG_DARK = 0; g.restore(); tx += C.img + C.ig; }
  // 印章：红色细框、字略斜，盖下去时从大到正好，墨色先浓后稳
  const [tm] = CARDS[i];
  if (stamp > 0) { const sw2 = measure(tm, 40, 600, 1, 'latin') + 32, s2 = 1.6 - .6 * easeOut(stamp);
    g.save(); g.translate(tx + sw2 / 2, C.pad + 28); g.rotate(-.06 + .02 * (i % 2)); g.scale(s2, s2); g.globalAlpha *= clamp(stamp * 2.5) * .92;
    g.strokeStyle = PAL.paper.time; g.lineWidth = 3; roundRect(-sw2 / 2, -28, sw2, 56, 6); g.stroke(); text(tm, -sw2 / 2 + 16, 15, 40, PAL.paper.time, 600, 'left', 1, 'latin'); g.restore(); }
  textBlock(i, tx, C.pad + 76, w - tx - C.pad, PAL.paper, false);
  g.restore();
}
function cardsB(t) {
  const c = cardNow(t); if (!c) return; const C = CARD;
  if (!C.wp) C.wp = textW(true) + C.pad * 2 + C.img + C.ig;
  const size = i => { const h = C.pad * 2 + Math.max(76 + textH(i, false), VIGNETTE[i] ? C.img + 12 : 0); return [C.wp, h]; };
  const pose = (i, age) => {          // 落下 .3 秒，落地后弹两下
    const [w, h] = size(i), x = C.x, y = C.bottom - h, sgn = i % 2 ? 1 : -1;
    if (age < .3) { const f = age / .3; return {x: x - 60 * sgn * (1 - f), y: y - 260 * (1 - f * f), rot: REST[i] + 10 * sgn * (1 - f), sc: 1 + .16 * (1 - f * f), lift: 1 - f * f, a: clamp(age / .08), w, h}; }
    const u = age - .3; return {x, y: y - 10 * Math.exp(-9 * u) * Math.abs(Math.sin(15 * u)), rot: REST[i] + 2.4 * sgn * Math.exp(-7 * u) * Math.sin(17 * u), sc: 1, lift: .04 * Math.exp(-9 * u), a: 1, w, h};
  };
  if (c.k > 0 && c.age < .8) { const o = pose(c.k - 1, 9), fa = 1 - clamp((c.age - .45) / .3); if (fa > 0) { g.save(); g.globalAlpha = fa; paperCard(t, c.k - 1, o.x, o.y + 20 * (1 - fa), o.w, o.h, o.rot, 1, 0, 1); g.restore(); } }
  const p = pose(c.k, c.age); let {x, y, rot, a} = p;
  if (c.end > 0) { const e = easeIn2(c.end / .4); y -= 300 * e; rot += 8 * e; a *= 1 - e; }
  g.save(); g.globalAlpha = a; paperCard(t, c.k, x, y, p.w, p.h, rot, p.sc, p.lift, clamp((c.age - .55) / .14)); g.restore();
  CARD.last = [x, y, p.w, p.h];
}

// C 车票：左边票根写钟点（和小动画），右边写地方和做什么。换站时像翻牌：旧票往中间一折，新票翻出来、弹一下；票根上打一个孔，掉出一粒纸屑
function ticketPath(w, h, sx, r = 13, cr = 10) {
  g.beginPath(); g.moveTo(cr, 0); g.lineTo(sx - r, 0); g.arc(sx, 0, r, Math.PI, 0, true); g.lineTo(w - cr, 0); g.arcTo(w, 0, w, cr, cr); g.lineTo(w, h - cr); g.arcTo(w, h, w - cr, h, cr);
  g.lineTo(sx + r, h); g.arc(sx, h, r, 0, Math.PI, true); g.lineTo(cr, h); g.arcTo(0, h, 0, h - cr, cr); g.lineTo(0, cr); g.arcTo(0, 0, cr, 0, cr); g.closePath();
}
const SW = 216;
function ticketSize(i) { const C = CARD; if (!C.wt) C.wt = SW + textW(false) + C.pad * 2; const stubH = (VIGNETTE[i] ? C.img + 8 : 0) + 104; return [C.wt, C.pad * 2 + Math.max(stubH, textH(i, false))]; }
function ticket(t, i, x, y, sy, punch) {
  const C = CARD, [w, h] = ticketSize(i), vg = VIGNETTE[i], [tm] = CARDS[i], [t0, t1] = tm.split(' – ');
  g.save(); g.translate(x, y + h / 2); g.scale(1, sy); g.translate(0, -h / 2);
  g.save(); g.shadowColor = 'rgba(4,6,14,.5)'; g.shadowBlur = 18; g.shadowOffsetY = 8; g.fillStyle = '#efe7d6'; ticketPath(w, h, SW); g.fill(); g.restore();
  g.save(); ticketPath(w, h, SW); g.clip(); g.fillStyle = '#e3d6bc'; g.fillRect(0, 0, SW, h);
  g.fillStyle = 'rgba(120,100,70,.14)'; for (let n = 0; n < 60; n++) g.fillRect(rnd(n, i * 5 + 1) * w, rnd(n, i * 5 + 2) * h, 1 + rnd(n, 4) * 5, 1);
  if (sy < 1) { g.fillStyle = `rgba(20,24,36,${(.5 * (1 - sy)).toFixed(3)})`; g.fillRect(0, 0, w, h); }        // 折过去时变暗
  g.restore();
  g.fillStyle = 'rgba(90,80,60,.5)'; for (let yy = 22; yy < h - 18; yy += 14) g.fillRect(SW - 1, yy, 2, 7);              // 齿孔线
  let sy0 = C.pad;
  if (vg) { g.save(); g.translate((SW - C.img) / 2, sy0 - 6); VG_DARK = 1; vg(t); VG_DARK = 0; g.restore(); sy0 += C.img + 8; } else sy0 = (h - 104) / 2;
  text(t0, SW / 2, sy0 + 44, 50, '#1b2030', 600, 'center', 0, 'latin');
  if (t1) text('至 ' + t1, SW / 2, sy0 + 92, 30, '#5a5f6c', 400, 'center', 1);
  else text('出发', SW / 2, sy0 + 92, 30, '#5a5f6c', 400, 'center', 2);
  textBlock(i, SW + C.pad, C.pad, w - SW - C.pad * 2, PAL.paper, false);
  if (punch > 0) { const px = SW - 34, py = 30; g.fillStyle = 'rgba(14,16,26,.9)'; g.beginPath(); g.arc(px, py, 9 * easeBack(clamp(punch * 3)), 0, TAU); g.fill();
    if (punch < 1) { const f = punch; g.fillStyle = '#e3d6bc'; g.beginPath(); g.arc(px + 14 * f, py + 120 * f * f, 8, 0, TAU); g.fill(); } }       // 打下来的那粒纸屑往下掉
  g.restore();
}
function cardsC(t) {
  const c = cardNow(t); if (!c) return; const C = CARD;
  const at = i => { const [w, h] = ticketSize(i); return [C.x, C.bottom - h, w, h]; };
  if (c.k > 0 && c.age < .14) { const [x, y] = at(c.k - 1); ticket(t, c.k - 1, x, y, 1 - easeIn2(c.age / .14), 0); return; }
  const first = c.k === 0, u = c.age - (first ? 0 : .14); let [x, y, w, h] = at(c.k), sy = easeBack(clamp(u / .34));
  if (first) y += 120 * (1 - easeOut(u / .4));
  if (c.end > 0) sy *= 1 - easeIn2(c.end / .25);
  if (sy <= 0) return;
  ticket(t, c.k, x, y, sy, clamp((u - .45) / .6));
  CARD.last = [x, y, w, h];
}
const HEADLINES = [[['滑雪之外 发现', 0], ['新潟', 1]], [['古町艺伎', 1], ['的专场表演', 0]], [['旧斋藤家别邸', 1]], [['今代司酒造', 1]], [['万代城', 1], ['自由活动', 0]], [['当地的', 0], ['居酒屋', 1]], null];
const HL = {size: 72, weight: 400, sp: 8, y: 1440};
function headline(s, segs) {
  rise(s, () => { const ws = segs.map(([q]) => measure(q, HL.size, HL.weight, HL.sp) + HL.sp); let x = (W - ws.reduce((p, q) => p + q, 0) + HL.sp) / 2;
    segs.forEach(([q, key], i) => { text(q, x, HL.y, HL.size, key ? TYPE.gold : TYPE.text, HL.weight, 'left', HL.sp); x += ws[i]; }); });
}
// 价格：左对齐的两行，左边一条竖线，不用大字。全片只出现一次
function priceTag(s) {
  rise(s, () => { g.fillStyle = TYPE.accent; g.fillRect(80, 1386, 3, 124);
    const w1 = text('每位 ', 104, 1440, 50, TYPE.text, 300, 'left', 4), w2 = text('28,000', 104 + w1 + 6, 1440, 56, TYPE.gold, 400, 'left', 1);
    text(' 日元', 104 + w1 + w2 + 12, 1440, 50, TYPE.text, 300, 'left', 4); text('含税', 104, 1500, 34, 'rgba(232,239,249,.78)', 400, 'left', 4); });
}
const win = (u, a, b) => u < a || u > b ? 0 : {p: easeOut((u - a) / .55), out: clamp((b - u) / .4), age: u - a};
const CAP_WINDOWS = DK.map((D, i) => i === 0 ? [.2, 3.7] : i === 1 ? [3.8, D + 2.6] : i === 4 ? [LK[3] + .4, LK[4] + .2] : i === 6 ? [D - 2.2, T - .5] : [LK[i - 1] + .5, D + 1.5]);
// 卡片写着地名，所以等镜头真的走进这一站的街段（越过这一段左边界 2 米）才换卡，不在上一站的门面上提前出下一站。
// 每张卡一直留到下一张出来前（第 12 版的字幕到门口后 1.5 秒就收了，中间有空档）
const CARD_ON = DK.map((D, i) => { if (!i) return 2.45;     // 片头先出「滑雪之外 发现新潟」（.5–2.4 秒），第一张卡在同一个位置接上
  for (let t = LK[i - 1]; t < D; t += .05) if (TRK(t)[0] >= BLOCKS[i].xl + 200) return t; return D - .3; });
const TEXT_WINDOWS = CARD_ON.map((a, i) => [a, i < 6 ? CARD_ON[i + 1] - .15 : T - .5]);
const HEAD_WINDOWS = DK.map((D, i) => i === 0 ? [.5, 2.4] : i === 1 ? [D + 5.0, LK[1] + .2] : i === 2 ? [D + 3.9, LK[2] + .3] : i === 4 ? [D - .4, LK[4] + .2] : i === 6 ? [D, T - .5] : [D + 2.7, LK[i] + .3]);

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
  headline(win(t, ...HEAD_WINDOWS[0]), HEADLINES[0]);      // 中下方的大字只留片头这一句；各站的大字由卡片代替，价格并进最后一张卡
  if (VAR === 'a') cardsA(t); else if (VAR === 'b') cardsB(t); else if (VAR === 'c') cardsC(t); else for (let i = 0; i < 7; i++) drawCard(t, win(t, ...TEXT_WINDOWS[i]), CARDS[i], i);
}
boot(render);
