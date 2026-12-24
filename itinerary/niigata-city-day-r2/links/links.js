// ======== 镜头衔接的草样：只用来看想法。画面直接用成片的七个分镜，衔接是粗画的 ========
// LINKS[k].draw(s)：s 是离换景那一刻的秒数（负数在前）。成片不引用这个文件
const S1 = (s, a, b) => smoother((s - a) / (b - a));
const newC = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
const clean = () => { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.shadowColor = 'transparent'; g.filter = 'none'; };
// 画第 i 镜在 u 秒的样子，不带接缝的横移、不带字。cam 可以整个换掉；pre 在画之前加的变换
function scene(i, u, o = {}) {
  const d = CUT[i + 1] - CUT[i], c = o.cam || SCN[i].cam(clamp(u, 0, d), d); [CAM.x, CAM.y, CAM.z] = c;
  const t = CUT[i] + u; KN = clamp((hourAt(CUT[i] + clamp(u, 0, d - .01)) - 15.5) / 2.5);
  g.save(); if (o.pre) o.pre(); SCN[i].draw(clamp(u, 0, d), d, t); g.restore(); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
}
const bufs = {};
function toBuf(key, fn) { const c = bufs[key] ||= newC(), k = g; g = c.getContext('2d'); clean(); g.clearRect(0, 0, W, H); try { fn(); } finally { clean(); g = k; } return c; }
const mix3 = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));

// ---------------- 1 山上的晨光 → 金屏风 ----------------
// 屏风正中两折的画，就是刚才的苗场。金底和画好的山各存一张，每帧只管金光走到哪
const GP = 1080 / 98, GW = Math.round(294 * GP), GX = 98 * GP; let gold0 = null, giltC = null, maskC = null, plate1 = null;
function goldBase(plate) {
  const c = document.createElement('canvas'); c.width = GW; c.height = H; const x = c.getContext('2d');
  const G = x.createLinearGradient(0, 0, 0, H); G.addColorStop(0, '#ecc868'); G.addColorStop(.5, '#dfb350'); G.addColorStop(1, '#c0903a'); x.fillStyle = G; x.fillRect(0, 0, GW, H);
  x.globalCompositeOperation = 'multiply'; x.filter = 'grayscale(1) brightness(1.95) contrast(1.25)'; x.drawImage(plate, GX, 0, W, H); x.filter = 'none'; x.globalCompositeOperation = 'source-over';
  x.globalAlpha = .3; x.drawImage(cut(plate, 230, 420), GX, 0, W, H); x.globalAlpha = 1;                        // 山和树留一点原来的石青和雪白，天全是金
  x.fillStyle = 'rgba(120,70,16,.12)'; for (let i = 60; i < GW; i += 150) x.fillRect(i, 0, 3, H); for (let j = 60; j < H; j += 150) x.fillRect(0, j, GW, 3);
  const cloud = (cx, cy, rw, n) => { for (let i = 0; i < n; i++) { const a = cx + (i - n / 2) * rw * .5, r = rw * (.34 + .16 * Math.sin(i * 2.3)); const q = x.createLinearGradient(0, cy - r, 0, cy + r); q.addColorStop(0, '#f8e09a'); q.addColorStop(1, '#d9aa46'); x.fillStyle = q; x.beginPath(); x.ellipse(a, cy, rw * .55, r * .62, 0, 0, TAU); x.fill(); } };
  for (const [cx, cy, r, n] of [[GX - 60, 1540, 230, 7], [GX + 1140, 1590, 230, 7], [GX - 280, 900, 220, 5], [GX + 1370, 820, 220, 5], [GX - 160, 360, 170, 4], [GX + 1270, 330, 170, 4]]) cloud(cx, cy, r, n);
  return c;
}
function cut(plate, y0, y1) { const c = maskC ||= newC(), x = c.getContext('2d'); x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, W, H); x.drawImage(plate, 0, 0); x.globalCompositeOperation = 'destination-in'; const q = x.createLinearGradient(0, y0, 0, y1); q.addColorStop(0, 'rgba(0,0,0,0)'); q.addColorStop(1, '#000'); x.fillStyle = q; x.fillRect(0, 0, W, H); return c; }
function gilt(k) { if (k >= 1) return gold0; const c = giltC ||= Object.assign(document.createElement('canvas'), {width: GW, height: H}), x = c.getContext('2d'); x.drawImage(gold0, 0, 0); const e = -200 + 2400 * k; x.drawImage(cut(plate1, e - 300, e + 200), GX, 0); return c; }
function link1(s) {
  if (s < -1) return scene(0, 4.5 + s - .35);
  if (!gold0) { plate1 = toBuf('p0', () => scene(0, 3.15)); gold0 = goldBase(plate1); }
  const m = S1(s, -.45, 1.2), fold = S1(s, -.5, .1), ZS = lerp(628, 635.5, fold), z0 = 1150 / (1920 / 168);
  Object.assign(window, {BYOBU: gilt(S1(s, -1, -.1)), JK: S1(s, .0, .35), FOLD: fold, HZ_: lerp(960, 660, S1(s, -.2, 1.15))});
  fR(0, 0, W, H, '#2a1a12');
  try { scene(1, Math.max(0, s - .1) * .75, {cam: [0, lerp(84, 86, m), ZS - Math.exp(lerp(Math.log(z0), Math.log(ZS - 147), m))]}); } finally { window.BYOBU = window.HZ_ = window.JK = window.FOLD = undefined; }
  const fl = Math.exp(-Math.pow((s + .1) / .28, 2)); if (fl > .02) { g.globalCompositeOperation = 'lighter'; fR(0, 0, W, H, `rgba(255,190,80,${.22 * fl})`); g.globalCompositeOperation = 'source-over'; }
}
function ghost(a, fn) { if (a <= 0) return; if (a >= 1) return fn(); const m = g.getTransform(), c = toBuf('gh', () => { g.setTransform(m); fn(); }); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = a; g.drawImage(c, 0, 0); g.restore(); }

// ---------------- 2 扇子的骨 → 雪吊的绳 ----------------
function link2(s) {
  const TOP2 = u => { const c = SCN[2].cam(u, 6), k = 1150 / (880 - c[2]); return [540 + 84 * k, 960 - (682 - c[1]) * k, k]; };
  const u2 = Math.max(0, s + .5) * .8, near = S1(s, -1.15, -.25), op = S1(s, -.45, .35);
  if (op < 1) { window.NOFAN = s >= -1.2 && 'geikoA'; try { scene(1, Math.min(8.75, 9.5 + s - .1)); } finally { window.NOFAN = undefined; } } else return scene(2, u2), ropes(1);
  const tp = TOP2(u2), P0 = [322, 868], P = [lerp(P0[0], tp[0], near), lerp(P0[1], tp[1], near) - 260 * Math.sin(near * Math.PI)], R = lerp(150, 1150, near) + 1500 * op, rot = Math.PI * S1(s, -1.15, -.42) - .42 * (1 - near);
  if (s < -1.2) return;
  const half = lerp(Math.PI * .44, Math.PI, op), A = -Math.PI / 2 + rot, paper = 1 - S1(s, -.5, 0);
  // 扇面里面，已经是庭园
  const gar = toBuf('p2', () => scene(2, u2));
  g.save(); g.beginPath(); g.moveTo(P[0], P[1]); g.arc(P[0], P[1], R, A - half, A + half); g.closePath(); g.clip();
  g.globalAlpha = S1(s, -.72, -.4); g.drawImage(gar, 0, 0); g.globalAlpha = 1;
  if (paper > 0) { g.globalAlpha = paper; const arc = (r0, r1, c) => { g.fillStyle = c; g.beginPath(); g.arc(P[0], P[1], r1, A - half, A + half); g.arc(P[0], P[1], r0, A + half, A - half, true); g.closePath(); g.fill(); };
    arc(R * .42, R, '#fbf3df'); arc(R * .42, R * .52, '#d9ae48'); arc(R * .95, R, '#d9ae48'); const a = A + .28; fC(P[0] + Math.cos(a) * R * .76, P[1] + Math.sin(a) * R * .76, R * .17, '#d04a38');
    for (let i = 0; i < 12; i++) if (i % 2) { const v = half * 2 / 12, w = A - half + v * i; g.fillStyle = 'rgba(120,80,50,.12)'; g.beginPath(); g.arc(P[0], P[1], R, w, w + v); g.arc(P[0], P[1], R * .42, w + v, w, true); g.closePath(); g.fill(); } g.globalAlpha = 1; }
  g.restore(); const all = S1(s, -.3, -.02); if (all > 0) { g.globalAlpha = all; g.drawImage(gar, 0, 0); g.globalAlpha = 1; } ropes(op);
  function ropes(op) {
    const tp = TOP2(u2), k = tp[2], L = [], P = [lerp(322, tp[0], near), lerp(868, tp[1], near) - 260 * Math.sin(near * Math.PI)], fade = 1 - S1(s, .45, .95); if (fade <= 0) return;
    for (const [x, y, r] of window.PADS_) for (const v of [-.5, .72]) L.push([(x + v * r - 6) * k, (682 - y - 4) * k]);
    L.sort((a, b) => Math.atan2(b[1], b[0]) - Math.atan2(a[1], a[0])); g.lineCap = 'round';
    L.forEach(([x, y], i) => { const a1 = Math.atan2(y, x), l1 = Math.hypot(x, y), a0 = A0(i, L.length), a = lerp(a0, a1, S1(s, -.5, .2)), l = lerp(R0() * .5, l1, S1(s, -.5, .2)); g.strokeStyle = `rgba(${mix3([138, 95, 58], [205, 170, 104], S1(s, -.5, .2)).map(Math.round)},${fade})`; g.lineWidth = lerp(11 * near + 2, 2, S1(s, -.4, .3)); g.beginPath(); g.moveTo(P[0], P[1]); g.lineTo(P[0] + Math.cos(a) * l, P[1] + Math.sin(a) * l); g.stroke(); });
  }
  function R0() { return lerp(150, 1150, near); }
  function A0(i, n) { const rot = Math.PI * S1(s, -1.15, -.42) - .42 * (1 - near); return -Math.PI / 2 + rot + Math.PI * .44 * (1 - 2 * i / (n - 1)); }
}

// ---------------- 3 枝头的雪 → 蒸好的米 ----------------
function puffs(cx, cy, k, a, col = [250, 251, 253]) { for (let i = 0; i < 26; i++) { const an = rnd(i, 5) * TAU, r = (120 + 620 * rnd(i, 6)) * k; glowAt(col, a * (.5 + .5 * rnd(i, 7)), cx + Math.cos(an) * r, cy + Math.sin(an) * r * .8, 420 * k + 160, 380 * k + 140, 1.1); } }
// 枝头那一捧雪，朝镜头落下来
function clump(s) {
  const q = (s + 1.32) / .95; if (q <= 0) return; const y = lerp(640, 1500, q * q), x = lerp(215, 540, smoother(q)), r = lerp(46, 760, Math.pow(clamp(q), 2.3)); g.globalAlpha = clamp(q * 6);
  for (const [dx, dy, k, c] of [[.1, .16, 1, '#b9cbe6'], [-.55, .1, .62, '#c6d5ec'], [.6, .08, .58, '#bccde8'], [-.1, -.08, .92, '#eef4fc'], [-.5, -.04, .54, '#f6f9fe'], [.5, -.06, .5, '#f1f6fd'], [.05, -.26, .6, '#ffffff']]) fE(x + dx * r, y + dy * r, r * k, r * k * .62, c);
  for (let i = 0; i < 26; i++) { const a = rnd(i, 41) * TAU, d = r * (1.05 + .7 * rnd(i, 42)); fE(x + Math.cos(a) * d, y - r * .3 * rnd(i, 43) + Math.sin(a) * d * .55, r * .05 * (.4 + rnd(i, 44)) + 2, r * .04 * (.4 + rnd(i, 44)) + 2, i % 3 ? '#f4f8fe' : '#c9d8ee'); }
  g.globalAlpha = 1;
}
function link3(s) {
  const f = S1(s, -1.5, -.3);
  if (s < -.12) {
    const u = 3.6 + (s + 1.55), c0 = SCN[2].cam(3, 6);
    fR(0, 0, W, H, '#fbfcfe'); scene(2, Math.max(0, u), {cam: [lerp(c0[0], -150, f), lerp(c0[1], 74, f), lerp(c0[2], 470, f)], pre: () => g.translate(0, -330 * f)});
    clump(s); const w = S1(s, -.6, -.2); if (w > 0) { puffs(540, 1150, .3 + w, w); fR(0, 0, W, H, `rgba(250,251,253,${S1(s, -.5, -.16)})`); }
  } else {
    const m = S1(s, -.2, 1.45);
    scene(3, Math.max(0, s - .35), {cam: [lerp(-128, 0, m), lerp(196, 280, m), lerp(96, -55, m)], pre: () => g.translate(0, lerp(-330, 0, m))});
    const w = 1 - S1(s, -.05, .75); if (w > 0) { puffs(540, 1000 - 500 * S1(s, -.1, .8), 1.3, w * .8, [255, 250, 240]); fR(0, 0, W, H, `rgba(252,249,243,${1 - S1(s, -.12, .3)})`); }
  }
}

// ---------------- 4 杯里的酒面 → 河面的夕阳 ----------------
function link4(s) {
  const u = 7 + s - .1, m = S1(s, -1, .1), r = S1(s, -.3, .5), LX = 480, LY = 1262;                // LX LY：酒面中心在画面上的位置
  if (r < 1) {
    const z = Math.exp(Math.log(6.4) * m); g.save(); scene(3, Math.min(u, 6.1), {pre: () => { g.translate(lerp(LX, 540, m), lerp(LY, 1050, m)); g.scale(z, z); g.translate(-LX, -LY); }}); g.restore();
    const cx = lerp(LX, 540, m), cy = lerp(LY, 1050, m), gl = S1(s, -.9, -.2); if (gl > 0) { g.save(); g.beginPath(); g.ellipse(cx, cy, 92 * z, 36 * z, 0, 0, TAU); g.clip(); const q = g.createLinearGradient(0, cy - 36 * z, 0, cy + 36 * z); q.addColorStop(0, `rgba(236,140,74,${.85 * gl})`); q.addColorStop(1, `rgba(120,56,96,${.85 * gl})`); g.fillStyle = q; g.fillRect(0, 0, W, H); glowAt([255, 226, 140], .95 * gl, cx - 40, cy - 8 * z, 30 * z, 14 * z, 1.2); g.restore(); }
  }
  if (r > 0) {
    const zo = Math.exp(Math.log(2.6) * (1 - S1(s, -.3, 1.3))), fx = 386, fy = 1290, b = toBuf('p4', () => scene(4, Math.max(0, s * .8), {pre: () => { g.translate(lerp(fx, 540, clamp((zo - 1) / 1.6)), lerp(fy, 1050, clamp((zo - 1) / 1.6))); g.scale(zo, zo); g.translate(-fx, -fy); }}));
    const RX = 60 + 2100 * r, RY = 26 + 2100 * r * lerp(.42, 1, r); g.save(); g.beginPath(); g.ellipse(540, 1050, RX, RY, 0, 0, TAU); g.clip(); g.drawImage(b, 0, 0); g.restore();
    // 抿那一下荡开的一圈圈水纹
    for (let i = 0; i < 4; i++) { const q = 1 - i * .16, a = (1 - r) * (.75 - .15 * i); if (a > .02) { g.strokeStyle = `rgba(255,236,200,${a})`; g.lineWidth = 16 - 3 * i; g.beginPath(); g.ellipse(540, 1050, RX * q, RY * q, 0, 0, TAU); g.stroke(); } }
  }
}

// ---------------- 5 三个人下桥、掀帘进门 ----------------
function front(s) {                                 // 居酒屋的门面，画面坐标
  fR(-200, -200, W + 1600, H + 400, '#2b1a20'); for (let x = -200; x < W + 1400; x += 54) fR(x, -200, 5, H + 400, 'rgba(10,4,8,.45)');
  fR(-200, 250, W + 1600, 60, '#1d1014'); fP([[-200, 180], [300, 150, 700, 172], [1100, 190, 1500, 165], [2400, 180], [2400, 262], [1500, 270], [900, 256, 500, 268], [-200, 262]], '#c3c6df');
  // 门洞里的暖光
  const q = g.createLinearGradient(0, 420, 0, 1700); q.addColorStop(0, '#ffcf7e'); q.addColorStop(.6, '#d9843a'); q.addColorStop(1, '#7a3a1c'); g.fillStyle = q; g.fillRect(190, 420, 700, 1260);
  fR(160, 380, 34, 1320, '#4a2a20'); fR(886, 380, 34, 1320, '#4a2a20'); fR(140, 370, 800, 52, '#55301f'); fR(-200, 1680, W + 1600, 700, '#574a72'); glowAt([255, 170, 80], .5, 540, 1730, 620, 150, 1.4);
}
function noren(up) {                                // up：正中那一幅被掀起几成
  for (let i = 0; i < 5; i++) { const x = 196 + i * 138, w = 134, k = i === 3 ? up : i === 2 ? up * .6 : i === 4 ? up * .25 : 0, hgt = 560 * (1 - .62 * k), sw = i === 3 ? 34 * up : i === 2 ? -20 * up : 0; const q = g.createLinearGradient(x, 0, x + w, 0); q.addColorStop(0, '#7e2320'); q.addColorStop(.5, '#a8352b'); q.addColorStop(1, '#76201e'); g.fillStyle = q; g.beginPath(); g.moveTo(x, 420); g.lineTo(x + w, 420); g.quadraticCurveTo(x + w + 6, 420 + hgt * .6, x + w + sw, 420 + hgt); g.lineTo(x + sw, 420 + hgt + 10 * Math.sin(i * 2)); g.quadraticCurveTo(x - 4, 420 + hgt * .6, x, 420); g.fill(); }
  for (const x of [86, 994]) { const w = 74, y = 560; glowAt([255, 90, 50], .55, x, y + 90, 230, 250, 1.4); const q = g.createLinearGradient(x - w, 0, x + w, 0); q.addColorStop(0, '#8f1f18'); q.addColorStop(.5, '#ff6a44'); q.addColorStop(1, '#8f1f18'); g.fillStyle = q; g.beginPath(); g.roundRect(x - w, y, w * 2, 200, 66); g.fill(); fR(x - 34, y - 10, 68, 16, '#1b0d0c'); fR(x - 34, y + 194, 68, 16, '#1b0d0c'); }
}
function link5(s) {
  const pan = S1(s, -1.5, -.35), into = S1(s, .05, .95), X = lerp(1500, 0, pan);
  if (X > 0) scene(4, 5 + Math.min(s, -.05) - .2, {pre: () => g.translate(-Math.min(400, (1 - X / 1500) * 520), 0)});
  if (into < 1) {
    const z = Math.exp(Math.log(4.2) * into); g.save(); g.translate(X, 0); g.translate(540, 900); g.scale(z, z); g.translate(-540, -900);
    front(s);
    const walk = (who, x, u0, hgt, lift) => { const k = S1(s, u0, u0 + .75), sc = lerp(5.9, 5, k), y = lerp(1790, 1690, k); g.save(); g.translate(x + (1 - k) * 60, y); g.scale(sc, sc); if (k > .8) { g.globalAlpha = 1 - S1(k, .85, 1) * .0; } person(who, {view: 'b', pose: lift ? 'wave' : 'walk', ph: s * 5.5, go: lift ? 0 : 1 - .6 * k, k: lift || 0, shadow: 0, tone: ['#3a1d2c', .22]}); g.restore(); };
    const up = S1(s, -.45, 0); glowAt([255, 200, 120], .25, 540, 900, 500, 700, 1.4);
    walk('g2', 760, -.9); noren(up); walk('g1', 560, -1.3, 0, up || .01); walk('g0', 330, -1.0);
    g.restore();
  }
  // 从帘子底下过去：布从头顶掠过，盖住换景
  if (into > .02) { const v = S1(s, .28, .62), o = S1(s, .55, 1.1);
    if (v > 0) { const y = lerp(-2300, 0, v) - 2400 * o; if (o > 0 || v >= 1) scene(5, Math.max(0, s - .5)); if (o < 1) { const q = g.createLinearGradient(0, 0, W, 0); for (let i = 0; i <= 10; i++) q.addColorStop(i / 10, i % 2 ? '#7a2220' : '#ad382d'); g.fillStyle = q; g.beginPath(); g.moveTo(-20, y - 100); g.lineTo(W + 20, y - 100); g.lineTo(W + 20, y + 2250); g.quadraticCurveTo(540, y + 2420, -20, y + 2230); g.fill(); fR(0, y + 2140, W, 14, 'rgba(255,220,180,.25)'); } } }
}

// ---------------- 6 锅里的热气 → 夜里的雪 ----------------
function link6(s) {
  const GAP = 620, m = S1(s, -1, .75), y = (H + GAP) * m;
  if (y < H) scene(5, Math.min(6.45, 6.5 + s - .1), {pre: () => g.translate(0, y)});
  // 天花板、梁、屋顶上的积雪
  g.save(); g.translate(0, y - GAP); const q = g.createLinearGradient(0, 0, 0, GAP); q.addColorStop(0, '#0f0a14'); q.addColorStop(1, '#1d0e07'); fR(0, 0, W, GAP + 4, q); fR(0, 380, W, 74, '#33190d'); fR(0, 380, W, 8, '#5c3018'); for (let x = 40; x < W; x += 210) fR(x, 180, 40, 210, '#241109');
  g.beginPath(); g.moveTo(-10, 150); g.lineTo(-10, 20); for (let i = 0; i <= 12; i++) g.quadraticCurveTo(i * 96 - 48, -46 + 26 * rnd(i, 3), i * 96, -10 + 22 * rnd(i, 4)); g.lineTo(W + 10, 150); for (let i = 12; i >= 0; i--) g.quadraticCurveTo(i * 96 + 48, 180 + 22 * rnd(i, 8), i * 96, 142 + 16 * rnd(i, 9)); const w = g.createLinearGradient(0, -40, 0, 180); w.addColorStop(0, '#8f9cc8'); w.addColorStop(1, '#4d5a90'); g.fillStyle = w; g.fill(); g.restore();
  if (y > GAP) { const b = toBuf('p6', () => scene(6, Math.max(0, s + .3))); g.drawImage(b, 0, y - GAP - H); }
  // 热气跟着镜头一起往上走，越走越散，变成雪粒
  const st = S1(s, -1.5, -.9) * (1 - S1(s, .1, .9)), sn = S1(s, -.35, .4);
  for (let i = 0; i < 22; i++) { const p = fract(rnd(i, 21) + (s + 2) * .32), yy = 1500 - 1700 * p, xx = 260 + 420 * rnd(i, 22) + Math.sin(p * 5 + i) * 70 * p * 2; glowAt([255, 236, 214], .2 * st * Math.sin(p * Math.PI), xx, yy, 130 + 210 * p, 190 + 170 * p, 1.3); }
  if (sn > 0 && s < 1.6) for (let i = 0; i < 90; i++) { const v = 90 + 130 * rnd(i, 31), yy = (rnd(i, 32) * 2100 + s * v + y * .22) % 2000 - 40, xx = (rnd(i, 33) * W + Math.sin(s * 1.3 + i) * 26); fC(xx, yy, 2 + 5 * rnd(i, 34) * rnd(i, 35) + 1, `rgba(236,240,252,${.75 * sn * (1 - S1(s, 1.1, 1.6))})`); }
}

const LINKS = [
  {a: -2, b: 2.2, draw: link1}, {a: -2.1, b: 1.9, draw: link2}, {a: -2.4, b: 2.1, draw: link3},
  {a: -2, b: 2, draw: link4}, {a: -2.1, b: 2.1, draw: link5}, {a: -2, b: 1.9, draw: link6},
];
function drawLink(k, s) { clean(); g.clearRect(0, 0, W, H); LINKS[k].draw(s); clean(); }
