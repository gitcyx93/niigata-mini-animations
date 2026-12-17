const figAt = (x, y, k, fn) => { g.save(); g.translate(x, y); g.scale(k, k); fn(); g.restore(); };
// ======== 会动的东西 ========
const wind = (t, x) => .6 * Math.sin(TAU * 2 * t / T - x / 700) + .4 * Math.sin(TAU * 7 * t / T - x / 230);   // 一阵阵从右往左吹过整条街的风
const ramp = (t, a, b) => clamp((t - a) / (b - a));

function umbrella(x, y, r, c, janome) {
  g.strokeStyle = lit('#2a2622'); g.lineWidth = 2.5; g.beginPath(); g.moveTo(x, y - r * .5); g.lineTo(x, y + 46); g.stroke();
  g.fillStyle = lit(c); g.beginPath(); g.moveTo(x - r, y); g.quadraticCurveTo(x - r * .62, y - r * .62, x, y - r * .62); g.quadraticCurveTo(x + r * .62, y - r * .62, x + r, y);
  for (let i = 3; i >= 0; i--) { const x1 = x - r + i * r / 2; g.quadraticCurveTo(x1 + r / 4, y - r * .13, x1, y); }
  g.fill();
  if (janome) { g.strokeStyle = lit('#f3efe6'); g.lineWidth = r * .13; g.beginPath(); g.ellipse(x, y - r * .02, r * .6, r * .36, 0, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
  g.fillStyle = lit('#f4f7fc'); g.beginPath(); g.ellipse(x, y - r * .55, r * .52, r * .1, 0, Math.PI, TAU); g.ellipse(x, y - r * .55, r * .52, r * .05, 0, 0, Math.PI); g.fill();
}
// 人：深灰的剪影，每人只留一处颜色（围巾、帽子、伞或袋子）。ph 是走路的相位，不给就是站着
let NOW = 0, PCOUNT = 0;
function breath(x, y, dir, seed) {                   // 呼出的白气
  const a = fract(NOW / 2.7 + seed); if (a > .5) return; const k = a / .5;
  puff(x + dir * (12 + k * 30), y - 2 - k * 16, 7 + k * 24, .3 * (1 - k) * Math.min(1, k * 6));
}
function person(x, y, o = {}) {
  const s = o.s || 1, dir = o.dir || 1, ph = o.ph, walking = ph != null;
  const sw = walking ? Math.sin(ph) : 0, bob = walking ? Math.abs(Math.cos(ph)) * 2.5 * s : 0;
  const body = lit(o.coat || '#3c404c'), dark = lit('#2b2e38');
  g.lineCap = 'round'; g.strokeStyle = dark; g.lineWidth = 8.5 * s;
  for (const sg of [1, -1]) { const lift = walking ? Math.max(0, sg * Math.cos(ph)) * 6 * s : 0; g.beginPath(); g.moveTo(x + sg * 3.5 * s, y - 64 * s - bob); g.lineTo(x + dir * sg * sw * 17 * s, y - 4 * s - lift); g.stroke(); }
  g.fillStyle = body; g.beginPath(); g.moveTo(x - 13 * s, y - 118 * s - bob); g.quadraticCurveTo(x, y - 125 * s - bob, x + 13 * s, y - 118 * s - bob); g.lineTo(x + 19 * s, y - 50 * s - bob); g.lineTo(x - 19 * s, y - 50 * s - bob); g.closePath(); g.fill();
  const hx = x + dir * 1.5 * s, hy = y - 134 * s - bob;
  g.fillStyle = lit(o.head || '#4b4e5a'); g.beginPath(); g.arc(hx, hy, 12 * s, 0, TAU); g.fill();
  if (o.hat) { g.fillStyle = lit(o.hat); g.beginPath(); g.arc(hx, hy - 2 * s, 12.8 * s, Math.PI, TAU); g.fill(); g.beginPath(); g.arc(hx, hy - 15 * s, 4.2 * s, 0, TAU); g.fill(); }
  if (o.scarf) { g.fillStyle = lit(o.scarf); g.fillRect(x - 12 * s, y - 124 * s - bob, 24 * s, 9 * s); g.fillRect(x - dir * 12 * s - 3 * s, y - 120 * s - bob, 7 * s, 22 * s); }
  const sx = x + dir * 2 * s, sy = y - 112 * s - bob; let hand;
  if (o.arm === 'phone') hand = [sx + dir * 20 * s, sy + lerp(46, -24, o.k ?? 1) * s];
  else if (o.arm === 'cup') hand = [sx + dir * lerp(17, 9, o.k ?? 0) * s, sy + lerp(38, -10, o.k ?? 0) * s];
  else hand = [sx - dir * sw * 12 * s, sy + 48 * s];
  g.strokeStyle = body; g.lineWidth = 8 * s; g.beginPath(); g.moveTo(sx, sy); g.quadraticCurveTo(sx + dir * 11 * s, (sy + hand[1]) / 2 + 9 * s, hand[0], hand[1]); g.stroke();
  if (o.arm === 'phone') { g.fillStyle = lit('#14161b'); g.fillRect(hand[0] - 4 * s, hand[1] - 13 * s, 8 * s, 15 * s); }
  if (o.arm === 'cup') { g.fillStyle = lit('#f1ede2'); g.fillRect(hand[0] - 4 * s, hand[1] - 8 * s, 8 * s, 7 * s); }
  if (o.bag) { const bx = x + dir * sw * 12 * s - dir * 3 * s, by = y - 62 * s - bob; g.fillStyle = lit(o.bag); g.fillRect(bx - 12 * s, by, 24 * s, 28 * s); g.strokeStyle = lit(o.bag); g.lineWidth = 1.6 * s; g.beginPath(); g.moveTo(bx - 6 * s, by); g.lineTo(bx, by - 12 * s); g.lineTo(bx + 6 * s, by); g.stroke(); }
  if (o.ski) { g.strokeStyle = lit(o.ski); g.lineWidth = 4 * s; g.beginPath(); g.moveTo(x - dir * 18 * s, y - 40 * s - bob); g.lineTo(x + dir * 22 * s, y - 196 * s - bob); g.stroke(); }
  if (o.umb) umbrella(x + dir * 9 * s, y - 152 * s - bob, 50 * s, o.umb, o.janome);
  breath(hx, hy + 4 * s, dir, (++PCOUNT) * .37);
}
// 艺伎：黑色的正装和服、裾上的纹样、金色的带、白色的脸和后颈，撑一把蛇目伞
function geisha(x, y, ph, o = {}) {
  const bob = Math.abs(Math.cos(ph)) * 1.4, sw = Math.sin(ph), k = o.kimono || '#1c1b22';
  g.fillStyle = lit('#f2efe8'); g.fillRect(x + sw * 6 - 2, y - 7, 12, 6); g.fillRect(x - sw * 6 - 8, y - 7, 12, 6);
  g.fillStyle = lit(k); g.beginPath(); g.moveTo(x - 13, y - 118 - bob); g.lineTo(x + 13, y - 118 - bob); g.lineTo(x + 16, y - 44); g.lineTo(x + 20 + sw * 3, y - 5); g.lineTo(x - 18 + sw * 3, y - 5); g.lineTo(x - 16, y - 44); g.closePath(); g.fill();
  for (let i = 0; i < 9; i++) { g.fillStyle = lit(i % 3 ? '#d9b45a' : '#e9e2d0'); g.beginPath(); g.arc(x - 12 + rnd(i, 71) * 28 + sw * 2, y - 10 - rnd(i, 72) * 26, 1.8 + rnd(i, 73) * 1.6, 0, TAU); g.fill(); }
  g.fillStyle = lit(o.obi || '#b98a34'); g.fillRect(x - 15, y - 98 - bob, 30, 24); g.fillRect(x - 25, y - 106 - bob, 12, 34);
  g.fillStyle = lit(k); g.fillRect(x + 2, y - 114 - bob, 15, 54); g.fillStyle = lit('#a5302a'); g.fillRect(x + 2, y - 62 - bob, 15, 3);
  g.fillStyle = lit('#f4f1ea'); g.beginPath(); g.arc(x + 2, y - 133 - bob, 10.5, 0, TAU); g.fill(); g.fillRect(x - 4, y - 124 - bob, 9, 8);
  g.fillStyle = lit('#a5302a'); g.fillRect(x - 6, y - 119 - bob, 13, 2.5);
  g.fillStyle = lit('#17161b'); g.beginPath(); g.ellipse(x - 2, y - 140 - bob, 15, 10.5, 0, 0, TAU); g.fill(); g.beginPath(); g.ellipse(x - 7, y - 151 - bob, 8.5, 6, 0, 0, TAU); g.fill();
  g.fillStyle = lit(o.pin || '#d9b45a'); g.beginPath(); g.arc(x + 9, y - 146 - bob, 2.6, 0, TAU); g.fill();
  umbrella(x + 12, y - 158 - bob, 60, o.umb || '#b3312b', true);
}
function puff(x, y, r, a, rgb = [235, 240, 250]) { g.globalAlpha = a; g.drawImage(radialSprite(rgb, 1.2), x - r, y - r, r * 2, r * 2); g.globalAlpha = 1; }

// 每一站的动态。at(t)：离这一站停留正中的秒数。dynB 画在主层上（会被天光染色的东西），dynL 是光
const DYN = [];
DYN[0] = {
  b(x, t, u) {
    // 清晨：住客从大堂往右走向巴士（门在车的另一侧，人走到车后面就看不见了）；夜里：下了车往左走回大堂
    const night = u < -1.6;
    for (let i = 0; i < 4; i++) {
      const o = [{hat: '#c8402c'}, {scarf: '#e0b040'}, {hat: '#3f6fb0', s: .96}, {scarf: '#c8402c', s: .92}][i];
      if (night) { const px = 330 - (u + 5.0 - i * .3) * 110; if (px < 330 && px > 30) person(x + px, G + 10, {...o, dir: -1, ph: px / 19, bag: i === 1 ? '#e9e4d8' : 0}); }
      else { const px = 20 + (u + 1.2 - i * .3) * 120; if (px > 20 && px < 330) person(x + px, G + 10, {...o, ph: px / 19}); }
    }
    if (u > -.7) { const sx = -40 - (u + .7) * 100;                                          // 天亮以后：扛着雪板去雪场的两个人，往左走
      person(x + sx, G + 12, {dir: -1, ph: sx / 19, ski: '#d9534a', hat: '#e9e4d8', s: .98}); person(x + sx + 52, G + 10, {dir: -1, ph: sx / 19 + 1.6, ski: '#3f6fb0', scarf: '#e0b040'}); }
  },
};
DYN[1] = {
  b(x, t, u) {
    // 柳：细枝垂过黑板墙的墙头，跟着风摆
    g.lineCap = 'round'; g.strokeStyle = lit('#3a332e'); g.lineWidth = 13; g.beginPath(); g.moveTo(x - 470, G - 160); g.quadraticCurveTo(x - 480, G - 300, x - 450, G - 400); g.stroke();
    g.lineWidth = 6; for (const [dx, dy] of [[-90, -70], [70, -80], [10, -110]]) { g.beginPath(); g.moveTo(x - 452, G - 392); g.quadraticCurveTo(x - 452 + dx * .4, G - 400 + dy, x - 452 + dx, G - 400 + dy * .9); g.stroke(); }
    for (let i = 0; i < 46; i++) {
      const bx = x - 560 + rnd(i, 81) * 210, by = G - 470 + Math.abs(bx - (x - 452)) * .55 + rnd(i, 82) * 30, len = 110 + rnd(i, 83) * 130, w = wind(t, bx + i * 9) * len * .14;
      g.strokeStyle = lit(i % 3 ? '#57503f' : '#6d6650'); g.globalAlpha = .85; g.lineWidth = 1.5; g.beginPath(); g.moveTo(bx, by); g.quadraticCurveTo(bx + w * .3, by + len * .6, bx + w, by + len); g.stroke();
    }
    g.globalAlpha = 1;
    // 艺伎和振袖从左边走向料亭的门；右边两位游客看见了，一位举起手机
    const gx = lerp(-300, -70, ramp(u, -3.3, -.9)), ga = 1 - ramp(u, -1.25, -.9);          // 走到暖帘下面，进门
    if (ga > 0) { g.globalAlpha = ga; geisha(x + gx - 62, G + 10, gx / 8 + 1.5, {kimono: '#d9b24e', obi: '#7a2f3f', umb: '#c9a24a', pin: '#e36a5a'}); geisha(x + gx, G + 12, gx / 8, {kimono: '#a9c9d2', obi: '#c8483e'}); g.globalAlpha = 1; }
    const k = ease(ramp(u, -2.6, -2.0)) * (1 - ease(ramp(u, -.8, -.3))) + ease(ramp(u, .9, 1.5));   // 先拍走过来的艺伎，窗开了再举起来
    person(x + 88, G + 12, {dir: -1, hat: '#3f6fb0', arm: 'phone', k});
    person(x + 132, G + 10, {dir: -1, scarf: '#e0b040', s: .95});
  },
  after(x, t, u, lf) {
    // 二楼的座敷：金屏风前两位艺伎在跳舞，右边是弹三味线的地方，左边坐着客人。纸拉窗先关着，透出一点影子，然后往两边拉开
    const X0 = x - 350, Y0 = G - 388, RW = 572, RH = 126, FL = G - 262;
    g.save(); g.beginPath(); g.rect(X0, Y0, RW, RH); g.clip();
    g.fillStyle = vg(Y0, FL, '#d8c79c', '#c2ad7c'); g.fillRect(X0, Y0, RW, RH);
    g.fillStyle = vg(Y0, FL, '#e2bd52', '#b98c2c'); g.fillRect(x - 190, Y0 + 8, 260, RH - 26); g.fillStyle = 'rgba(120,84,20,.35)'; for (let i = 1; i < 6; i++) g.fillRect(x - 190 + i * 43.3, Y0 + 8, 2, RH - 26);
    g.fillStyle = '#2a2019'; g.fillRect(x - 194, Y0 + 4, 268, 4);
    g.fillStyle = '#b3a165'; g.fillRect(X0, FL - 18, RW, 18); g.fillStyle = '#a3302b'; g.fillRect(x + 84, FL - 18, 150, 18);
    const a = TAU * t / 3.6;
    const seat = (px, c, face) => { g.fillStyle = c; g.beginPath(); g.moveTo(px - 24, FL - 14); g.quadraticCurveTo(px - 20, FL - 62, px, FL - 66); g.quadraticCurveTo(px + 20, FL - 62, px + 24, FL - 14); g.fill(); g.fillStyle = face; g.beginPath(); g.arc(px, FL - 76, 10, 0, TAU); g.fill(); g.fillStyle = '#17161b'; g.beginPath(); g.ellipse(px, FL - 82, 11.5, 7.5, 0, 0, TAU); g.fill(); };
    [[-312, 1, 0], [-262, 2, 0], [-214, 3, 1]].forEach(([px, sd, ph]) => figAt(x + px, FL - 18, .52, () => guestFig(t, {seed: sd, raise: ph ? smoother(ramp(u, .2, .9)) * .9 : 0, hold: r => { if (r > .5) { fR(-5, -19, 10, 19, '#1c1f28'); fR(-4, -18, 8, 17, '#d9c489'); } }})));
    seat(x + 150, '#1c1b22', '#f2efe8');                                                          // 地方（弹三味线的）
    g.strokeStyle = '#5a3a22'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(x + 134, FL - 34); g.lineTo(x + 196, FL - 78 + Math.sin(a * 3) * 1.5); g.stroke(); g.fillStyle = '#e9e2d0'; g.fillRect(x + 122, FL - 42, 20, 16);
    const dancer = (px, kim, obi, ph) => {
      const dx = px + Math.sin(a + ph) * 16, tilt = Math.sin(a + ph + .6) * .12;
      g.save(); g.translate(dx, FL - 14); g.rotate(tilt);
      g.fillStyle = kim; g.beginPath(); g.moveTo(-17, 0); g.lineTo(-12, -64); g.lineTo(12, -64); g.lineTo(18, 0); g.fill();
      g.fillStyle = '#a8322c'; g.fillRect(-17, -5, 35, 5); g.fillStyle = obi; g.fillRect(-13, -52, 26, 15);
      g.fillStyle = '#f4f1ea'; g.beginPath(); g.arc(1, -74, 9, 0, TAU); g.fill(); g.fillStyle = '#17161b'; g.beginPath(); g.ellipse(-1, -81, 12, 7.5, 0, 0, TAU); g.fill(); g.fillStyle = '#e36a5a'; g.beginPath(); g.arc(8, -84, 2.6, 0, TAU); g.fill();
      g.rotate(-.5 + Math.sin(a * 2 + ph) * .5); g.fillStyle = kim; g.fillRect(6, -62, 34, 9); g.fillRect(24, -62, 12, 24);
      g.translate(42, -58); g.rotate(-.9 + Math.sin(a * 2 + 1 + ph) * .4); g.fillStyle = '#f3ead2'; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 26, -1.1, .2); g.closePath(); g.fill(); g.strokeStyle = '#c9a24a'; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, 26, -1.1, .2); g.stroke();
      g.restore();
    };
    [[-118, '#e6c35a', '#b23a32', 1], [-30, '#9fc3d6', '#7a3550', 2]].forEach(([px, kim, obi, sd]) => figAt(x + px + Math.sin(a + sd) * 12, FL - 18, .5, () => geikoFig(t, {kim, obi, seed: sd, sway: Math.sin(a + sd * 1.3), lift: .5 + .5 * Math.sin(a + sd * 2), fan: 1, fanTurn: .5 + .5 * Math.sin(a * 2 + sd)})));
    g.fillStyle = `rgba(20,14,10,${.34 * (1 - lf * .6)})`; g.fillRect(X0, Y0, RW, RH);              // 白天屋里比外面暗一点
    // 纸拉窗：六扇，三扇往左、三扇往右叠到两头
    const op = smoother(ramp(u, -.4, .9)), PW = RW / 6;
    for (let i = 0; i < 6; i++) {
      const left = i < 3, home = left ? 0 : 5, px = X0 + lerp(i, home, op) * PW;
      g.globalAlpha = .9; g.fillStyle = `rgb(${Math.round(lerp(214, 255, lf))},${Math.round(lerp(206, 232, lf))},${Math.round(lerp(190, 186, lf))})`; g.fillRect(px, Y0, PW, RH); g.globalAlpha = 1;
      g.fillStyle = '#2e2621'; g.fillRect(px, Y0, 4, RH); g.fillRect(px + PW - 4, Y0, 4, RH); for (let r = 1; r < 3; r++) g.fillRect(px, Y0 + r * RH / 3 - 1, PW, 2); for (let c = 1; c < 3; c++) g.fillRect(px + c * PW / 3 - 1, Y0, 2, RH); g.fillRect(px, FL - 26, PW, 26);
    }
    g.restore();
    g.fillStyle = lit('#2e2621'); g.fillRect(X0 - 4, Y0 - 5, RW + 8, 6); g.fillRect(X0 - 4, Y0, 5, RH); g.fillRect(X0 + RW - 1, Y0, 5, RH);
  },
};
DYN[2] = {
  b(x, t, u) {
    { const px = -760 + (u + 2.4) * 112; person(x + px, G + 12, {ph: px / 19, umb: '#3f5a8a', s: .97}); }       // 墙外路过的人
    // 一团雪从松枝上滑下来：先是一小撮，接着整团往下掉，砸在墙头散开
    const te = u + .5;
    if (te > 0 && te < 1.6) {
      const y0 = G - 560, fall = Math.min(te, .82), y = y0 + 450 * fall * fall, hit = te > .82;
      if (!hit) { g.fillStyle = lit('#f4f7fc'); g.beginPath(); g.ellipse(x - 250, y, 17 - te * 5, 12, 0, 0, TAU); g.fill(); for (let i = 0; i < 9; i++) { g.globalAlpha = .7; g.beginPath(); g.arc(x - 250 + (rnd(i, 91) - .5) * 30, y - 20 - rnd(i, 92) * 80 * te, 2 + rnd(i, 93) * 2, 0, TAU); g.fill(); } g.globalAlpha = 1; }
      else { const k = (te - .82) / .78; for (let i = 0; i < 16; i++) { const a = Math.PI * (1 + rnd(i, 94)), sp = 30 + rnd(i, 95) * 70; puff(x - 250 + Math.cos(a) * sp * k, G - 258 + Math.sin(a) * sp * k * .6 + 60 * k * k, 10 + 18 * k, .5 * (1 - k)); } }
    }
  },
  after(x, t, u, lf) {
    // 座敷里跪坐着喝茶的两个人：亮着灯的屋里只看得见剪影。左边那位把茶碗端到嘴边
    g.fillStyle = `rgba(46,30,20,${.5 + .3 * lf})`;
    const sit = (px, k) => { g.beginPath(); g.moveTo(px - 30, G - 62); g.quadraticCurveTo(px - 26, G - 128, px - 4, G - 134); g.quadraticCurveTo(px + 20, G - 128, px + 26, G - 62); g.fill(); g.beginPath(); g.arc(px - 6, G - 148, 13, 0, TAU); g.fill();
      g.save(); g.strokeStyle = g.fillStyle; g.lineWidth = 9; g.lineCap = 'round'; const hx = px - 26, hy = G - lerp(92, 136, k); g.beginPath(); g.moveTo(px - 8, G - 120); g.quadraticCurveTo(px - 34, G - 96, hx, hy); g.stroke(); g.fillRect(hx - 9, hy - 7, 16, 9); g.restore(); };
    sit(x + 204, ease(ramp(u, -.2, .3)) * (1 - ease(ramp(u, 1.0, 1.4)))); sit(x + 330, 0);
    g.fillRect(x + 140, G - 70, 24, 7); g.fillRect(x + 262, G - 70, 24, 7);                      // 放和果子的小碟
  },
};
DYN[3] = {
  b(x, t, u) {
    person(x - 128, G + 6, {coat: '#27386a', head: '#4b4e5a', s: .98});                           // 穿法被的店员
    const k = .5 - .5 * Math.cos(clamp((u + .6) / 1.6) * TAU);
    person(x + 96, G + 12, {dir: -1, scarf: '#c8402c', arm: 'cup', k});
    person(x + 150, G + 10, {dir: -1, hat: '#e0b040', arm: 'cup', k: .5 - .5 * Math.cos(clamp((u + .1) / 1.6) * TAU), s: .94});
    person(x - 236, G + 12, {hat: '#3f6fb0', arm: 'phone', k: ease(ramp(u, -1.2, -.6))});         // 拍杉玉的人
    const px = -720 + (u + 2.4) * 112; person(x + px, G + 14, {ph: px / 19, umb: '#8a3a34'});
  },
};
const PIER = i => -420 + i * 140;
DYN[4] = {
  back(bx, t, u, lf) {                               // 桥上的灯从左到右一盏盏亮起来，桥洞被打成暖色，水里拖出一道道光
    g.globalCompositeOperation = 'lighter';
    for (let i = 0; i <= 6; i++) {
      const on = ramp(u, -.9 + i * .13, -.78 + i * .13); if (on <= 0) continue;
      const lx = bx + PIER(i), ly = G - 10 - 428;
      glowAt([255, 222, 170], .95 * on, lx, ly, 9); glowAt([255, 205, 140], .5 * on, lx, ly, 70);
      g.globalAlpha = .3 * on; g.drawImage(verticalSprite('streak', [[0, [255, 200, 130, 255]], [1, [255, 200, 130, 0]]]), lx - 3, G - 10 - 236, 6, 170); g.globalAlpha = 1;
      glowAt([255, 190, 120], .3 * on, lx, G - 10 - 300, 46, 80);
      if (i < 6) { glowAt([255, 150, 70], .6 * on, lx + 70, G - 10 - 252, 62, 50); glowAt([255, 150, 70], .3 * on, lx + 70, G - 10 - 196, 56, 64); }
    }
    for (let i = 0; i < 5; i++) { const cx = bx - 520 + ((t * (40 + i * 13) + i * 230) % 1040); glowAt([255, 240, 210], .8, cx, G - 10 - 352, 5); glowAt([255, 90, 70], .6, cx - 16, G - 10 - 352, 4); }   // 桥上过的车
    g.globalCompositeOperation = 'source-over';
  },
  b(x, t, u) {
    const k = ease(ramp(u, -.5, 0));
    person(x + 70, G - 2, {dir: 1, scarf: '#c8402c', arm: 'phone', k, head: '#3c404c'});
    person(x + 118, G - 2, {dir: -1, hat: '#e0b040', s: .95, head: '#3c404c'});
    for (let i = 0; i < 3; i++) { const px = -420 + (u + 2.0) * (104 + i * 14) + i * 170; person(x + px, G + 14, {ph: px / 19 + i, bag: ['#e9e4d8', '#b3312b', '#e9e4d8'][i], hat: i === 1 ? '#3f6fb0' : 0, scarf: i === 0 ? '#e0b040' : 0, s: 1 - i * .03}); }
  },
};
DYN[5] = {
  b(x, t, u) {
    const px = -700 + (u + 2.4) * 112; person(x + px, G + 14, {ph: px / 19, umb: '#2f3f6a'});
    { const qx = 620 - (u + 2.0) * 104; person(x + qx, G + 16, {dir: -1, ph: qx / 19, scarf: '#c8402c', s: 1.02}); person(x + qx + 46, G + 14, {dir: -1, ph: qx / 19 + 2, hat: '#e0b040', s: .97}); }   // 两个结伴往回走的人
    person(x + 566, G + 8, {scarf: '#e0b040', bag: '#e9e4d8'});                                    // 在站前下了车的人
    const k = ease(ramp(u, .2, .6));
    if (k < 1) person(x + lerp(150, 146, k), G + 10, {dir: -1, hat: '#c8402c', s: .96}); 
  },
  after(x, t, u, lf) {
    // 玻璃门里的三个人：一轮一轮地举杯、碰一下、放下；笑的时候肩膀一耸一耸
    const cyc = fract((u + 2.6) / 1.9), k = Math.sin(clamp(cyc / .7) * Math.PI), clink = Math.exp(-Math.pow((cyc - .35) / .05, 2));
    g.globalCompositeOperation = 'lighter'; glowAt([255, 176, 96], .16 * lf * (1 + .25 * Math.sin(t * 2.3)), x - 8, G - 96, 330, 200); g.globalCompositeOperation = 'source-over';
    g.save(); g.beginPath(); g.rect(x - 106, G - 178, 196, 164); g.clip();
    g.fillStyle = `rgba(48,28,16,${.5 + .3 * lf})`; g.strokeStyle = g.fillStyle; g.lineWidth = 9; g.lineCap = 'round';
    { const kp = kpAt(t); g.fillStyle = '#6a4326'; g.fillRect(x - 106, G - 178, 196, 164);
      for (let i = 0; i < 4; i++) { g.fillStyle = '#efe6d0'; g.fillRect(x - 96 + i * 22, G - 172, 15, 40); }
      [[-62, 1, 4], [0, 1, 6], [58, -1, 9]].forEach(([hx, d, sd]) => figAt(x + hx, G - 56, .62, () => { if (d < 0) g.scale(-1, 1); guestFig(t, {view: 'f', seed: sd, raise: kp.raise * (.78 + kp.drink * .16), hold: r => { g.rotate(-.5 * r + kp.drink); mugFig(15, .8 - kp.drink * .25); }}); }));
      g.fillStyle = '#8a5a34'; g.fillRect(x - 106, G - 62, 196, 10); g.fillStyle = '#5a3a22'; g.fillRect(x - 106, G - 52, 196, 40);
      figAt(x - 6, G - 62, .62, () => nabeFig(t)); figAt(x - 62, G - 62, .5, () => { fE(0, -2, 20, 5, '#e9e4d8'); for (let i = 0; i < 5; i++) fE(-10 + i * 5, -4, 3.6, 1.8, i % 2 ? '#e0705a' : '#f0b8a8', .3); }); figAt(x + 54, G - 62, .5, () => { fE(0, -2, 13, 4, '#34506a'); fE(0, -4, 9, 2.4, '#7fae6a'); }); }
    g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 7; i++) { const a2 = fract(t / 2.2 + i / 7); puff(x - 20 + Math.sin(i * 3.1) * 50 + Math.sin(a2 * 4 + i) * 6, G - 70 - a2 * 100, 10 + a2 * 30, .3 * (1 - a2) * Math.min(1, a2 * 5), [255, 236, 210]); }   // 桌上锅子的热气
    g.globalCompositeOperation = 'source-over'; g.restore();
    if (clink > .02) { g.globalCompositeOperation = 'lighter'; glowAt([255, 244, 214], clink * .9, x - 10, G - 160, 26); g.globalCompositeOperation = 'source-over'; }
    // 门口的蒸笼：一摞三层，白气一团团往上冒，被风带着偏
    g.fillStyle = lit('#4a382a', .5); g.fillRect(x - 190, G - 44, 56, 44); for (let i = 0; i < 3; i++) { g.fillStyle = lit(i % 2 ? '#c9a66a' : '#d8b87c', .45); g.fillRect(x - 194, G - 66 - i * 22, 64, 20); g.fillStyle = lit('#8a6a3a', .45); g.fillRect(x - 194, G - 48 - i * 22, 64, 2); }
    for (let i = 0; i < 22; i++) { const a2 = fract(t / 2.6 + i / 22), w = wind(t, x); puff(x - 162 - a2 * 50 * (w + 1.2) + Math.sin(i * 2.1 + a2 * 6) * 12, G - 112 - a2 * 260, 18 + a2 * 70, .62 * (1 - a2) * Math.min(1, a2 * 8), [255, 240, 222]); }
    // 暖帘底下漏出来的热气
    g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 6; i++) { const a2 = fract(t / 1.9 + i / 6); puff(x + 144 + Math.sin(i * 1.7) * 22 - a2 * 30, G - 110 - a2 * 120, 14 + a2 * 40, .3 * lf * (1 - a2) * Math.min(1, a2 * 6), [255, 214, 170]); } g.globalCompositeOperation = 'source-over';
    // 烤串的烟：从排烟口出来，被风带着往左上飘
    g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 10; i++) { const a = fract(t / 2.5 + i / 10), w = wind(t, x); puff(x + 305 - a * (50 + 40 * (w + 1)) + Math.sin(i * 2.4 + a * 5) * 8, G - 215 - a * 150, 12 + a * 44, .3 * lf * (1 - a) * Math.min(1, a * 6), [255, 214, 180]); }
    g.globalCompositeOperation = 'source-over';
  },
};

// ======== 巴士：小型巴士（约 7 米），在靠人行道的车道上往右开；门在车的另一侧 ========
const BUS = {len: 560, h: 205};
function drawBus(t, cam, lf) {
  const bw = busX(t), x = 540 + wrapX(bw - cam); if (Math.abs(x - 540) > 540 + 420) return;
  const v = (busX(t + .02) - busX(t - .02)) / .04 * (Math.abs(busX(t + .02) - busX(t - .02)) > 4000 ? 0 : 1), yb = G + 52, L = -280, R_ = 280;
  const sway = Math.sin(t * 9) * Math.min(1, v / 300) * .8, top = yb - BUS.h + sway;
  // 湿路面上的影子和倒影
  g.drawImage(verticalSprite('busrefl', [[0, [8, 10, 18, 190]], [1, [8, 10, 18, 0]]]), x + L + 6, yb - 2, BUS.len - 12, 78);
  // 车轮
  for (const wx of [-172, 176]) { g.fillStyle = lit('#15171c'); g.beginPath(); g.arc(x + wx, yb - 28, 30, 0, TAU); g.fill(); g.fillStyle = lit('#8f95a3'); g.beginPath(); g.arc(x + wx, yb - 28, 15, 0, TAU); g.fill();
    g.strokeStyle = lit('#3a3e4a'); g.lineWidth = 3; const a = bw / 30; for (let k = 0; k < 5; k++) { g.beginPath(); g.moveTo(x + wx, yb - 28); g.lineTo(x + wx + Math.cos(a + k * TAU / 5) * 14, yb - 28 + Math.sin(a + k * TAU / 5) * 14); g.stroke(); } }
  // 车身
  const body = () => { g.beginPath(); g.moveTo(x + L + 16, top); g.lineTo(x + R_ - 46, top); g.quadraticCurveTo(x + R_ - 8, top + 6, x + R_, top + 96); g.lineTo(x + R_, yb - 34); g.quadraticCurveTo(x + R_, yb - 26, x + R_ - 10, yb - 26); g.lineTo(x + L + 10, yb - 26); g.quadraticCurveTo(x + L, yb - 26, x + L, yb - 36); g.lineTo(x + L, top + 16); g.quadraticCurveTo(x + L, top, x + L + 16, top); g.closePath(); };
  body(); g.fillStyle = vg(top, yb - 26, lit('#f1f3f6'), lit('#c4cad6')); g.fill();
  g.save(); body(); g.clip();
  g.fillStyle = lit('#5b6374'); g.fillRect(x + L, yb - 62, BUS.len, 40); g.fillStyle = lit('#2f5aa8'); g.fillRect(x + L, yb - 96, BUS.len, 13); g.fillStyle = lit('#d7b25c'); g.fillRect(x + L, yb - 80, BUS.len, 3);
  for (const wx of [-172, 176]) { g.fillStyle = lit('#20232b'); g.beginPath(); g.arc(x + wx, yb - 28, 37, Math.PI, TAU); g.fill(); }
  // 车窗：里面亮着灯，看得见乘客的头
  const gy = top + 26, gh = 74;
  g.fillStyle = lit('#27304a'); g.fillRect(x + L + 22, gy, 440, gh); g.beginPath(); g.moveTo(x + R_ - 86, gy); g.lineTo(x + R_ - 44, gy); g.quadraticCurveTo(x + R_ - 14, gy + 6, x + R_ - 6, gy + gh + 8); g.lineTo(x + R_ - 86, gy + gh + 8); g.fill();
  g.globalAlpha = .25 + .55 * lf; g.fillStyle = '#ffd596'; g.fillRect(x + L + 22, gy, 440, gh); g.globalAlpha = 1;
  g.fillStyle = `rgba(36,30,34,${.75})`; for (let i = 0; i < 6; i++) if (i !== 3) { g.beginPath(); g.arc(x + L + 62 + i * 74, gy + 44 + Math.sin(t * 3 + i) * 1.2, 13, 0, TAU); g.fill(); g.fillRect(x + L + 44 + i * 74, gy + 56, 36, 30); }
  g.fillStyle = lit('#e7eaf0'); for (let i = 1; i < 6; i++) g.fillRect(x + L + 22 + i * 74 - 4, gy, 8, gh);
  g.fillStyle = 'rgba(255,255,255,.12)'; g.beginPath(); g.moveTo(x + L + 60, gy); g.lineTo(x + L + 130, gy); g.lineTo(x + L + 90, gy + gh); g.lineTo(x + L + 20, gy + gh); g.fill();
  g.restore();
  // 车顶的雪
  g.fillStyle = vg(top - 12, top + 4, lit('#f6f8fc'), lit('#b9c6df')); g.beginPath(); g.moveTo(x + L + 8, top + 3);
  smooth([[x + L + 14, top - 6], [x + L + 120, top - 11], [x - 20, top - 8], [x + 120, top - 12], [x + R_ - 60, top - 7], [x + R_ - 40, top + 3]]); g.closePath(); g.fill();
  g.fillStyle = lit('#20232b'); g.fillRect(x + R_ - 16, top + 60, 22, 5); g.fillRect(x + R_ + 2, top + 54, 6, 26);         // 后视镜
  // 灯：车头的大灯照亮前面的雪，尾灯
  g.globalCompositeOperation = 'lighter';
  const beam = .35 + .65 * lf;
  g.fillStyle = `rgba(255,244,214,${.9})`; g.fillRect(x + R_ - 8, yb - 70, 9, 14);
  glowAt([255, 236, 190], .7 * beam, x + R_ + 4, yb - 62, 60);
  const q = g.createLinearGradient(x + R_, 0, x + R_ + 520, 0); q.addColorStop(0, `rgba(255,236,190,${.34 * beam})`); q.addColorStop(1, 'rgba(255,236,190,0)');
  g.fillStyle = q; g.beginPath(); g.moveTo(x + R_ + 2, yb - 70); g.lineTo(x + R_ + 520, yb - 150); g.lineTo(x + R_ + 520, yb + 60); g.lineTo(x + R_ + 2, yb - 54); g.fill();
  glowAt([255, 228, 180], .3 * beam, x + R_ + 220, yb + 30, 260, 46);
  const brake = v < 40 ? 1 : .55; g.fillStyle = `rgba(255,70,50,${.9 * brake})`; g.fillRect(x + L - 1, yb - 78, 5, 18); glowAt([255, 60, 40], .5 * brake * (.4 + .6 * lf), x + L, yb - 68, 46);
  glowAt([255, 60, 40], .22 * brake * lf, x + L - 10, yb + 30, 70, 40);
  // 冷天的尾气：停着的时候慢慢往上冒，被风带向左边；开动时被甩在车后
  for (let i = 0; i < 6; i++) { const a = fract(t / 1.6 + i / 6); puff(x + L - 8 - a * (30 + v * .25) - (wind(t, x) + 1) * 14 * a, yb - 34 - a * (46 - Math.min(30, v * .1)), 8 + a * 26, .16 * (1 - a) * Math.min(1, a * 5), [200, 210, 230]); }
  // 开起来以后车轮带起的水雾（路是湿的）
  if (v > 60) for (const wx of [-172, 176]) for (let i = 0; i < 6; i++) { const a = fract(t * 3 + i / 6 + wx); puff(x + wx - 30 - a * 70, yb - 12 - a * 22, 8 + a * 20, .16 * Math.min(1, v / 300) * (1 - a), [200, 212, 235]); }
  g.globalCompositeOperation = 'source-over';
}
