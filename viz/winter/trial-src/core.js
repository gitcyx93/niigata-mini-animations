// ======== 艺伎体验巴士之旅 第 4 版 ========
// 每个地方是一场戏，有自己的机位。场景按真实尺寸（厘米）摆在三维里，镜头在里面走：往前推、俯仰、穿过门帘。
// 换场不切：巴士从镜头前开走、穿过暖帘、拉门合上再拉开、推进一个圆再从另一个圆退出来、走出门、伞从镜头前过、热气漫上来。
const T = 40;
const smoother = s => { s = clamp(s); return s * s * s * (s * (s * 6 - 15) + 10); };
const ramp = (x, a, b) => clamp((x - a) / (b - a));
const mix = (a, b, k) => [0, 1, 2].map(i => Math.round(a[i] + (b[i] - a[i]) * k));
const css = (c, a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
const H3 = h => hex(h).slice(0, 3);
const shade = (h, k, to = '#000000') => css(mix(H3(h), H3(to), k));       // 往某个颜色靠 k

// ---- 镜头 ----
// 世界：X 向右，Y 向上，Z 向里；单位厘米。镜头看向 +Z。俯仰用移动地平线来做（移轴），竖线保持竖直。
const CAM = {x: 0, y: 150, z: 0, f: 1500, hy: 960};
const NEAR = 12;
function P(X, Y, Z) { const d = Math.max(NEAR, Z - CAM.z), k = CAM.f / d; return [540 + (X - CAM.x) * k, CAM.hy - (Y - CAM.y) * k, k]; }
function clipNear(pts) {                               // 把伸到镜头后面的多边形在近平面截掉
  const zn = CAM.z + NEAR, out = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length], ia = a[2] >= zn, ib = b[2] >= zn;
    if (ia) out.push(a);
    if (ia !== ib) { const k = (zn - a[2]) / (b[2] - a[2]); out.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, zn]); }
  }
  return out;
}
function path3(pts) { const q = clipNear(pts); if (q.length < 3) return false; g.beginPath(); q.forEach((p, i) => { const [x, y] = P(p[0], p[1], p[2]); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.closePath(); return true; }
function poly3(pts, fill) { if (path3(pts)) { g.fillStyle = fill; g.fill(); } }
const faceZ = (x0, x1, y0, y1, z, fill) => poly3([[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], fill);   // 正对镜头的面
const wallX = (x, z0, z1, y0, y1, fill) => poly3([[x, y0, z0], [x, y0, z1], [x, y1, z1], [x, y1, z0]], fill);   // 侧墙
const floorY = (y, x0, x1, z0, z1, fill) => poly3([[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], fill);  // 地面、天花
function line3(a, b, w, c) { const q = clipNear([a, b, b]); if (q.length < 2) return; const A = P(...q[0]), B = P(...q[1]); g.strokeStyle = c; g.lineWidth = Math.max(.6, w * (A[2] + B[2]) / 2); g.beginPath(); g.moveTo(A[0], A[1]); g.lineTo(B[0], B[1]); g.stroke(); }
// 立牌：在 (X,Y,Z) 立一张正对镜头的画，里面用厘米画，原点在脚下，y 向下
function bb(X, Y, Z, fn) { if (Z - CAM.z < NEAR * 2) return; const [x, y, k] = P(X, Y, Z); if (x < -3000 * k - 600 || x > W + 3000 * k + 600) return; g.save(); g.translate(x, y); g.scale(k, k); fn(k); g.restore(); }
const fogc = (h, z, far, to) => css(mix(H3(h), H3(to), clamp((z - CAM.z) / far)));     // 越远越靠近空气的颜色
// 画里用的小工具（局部坐标）
const rect = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
const circ = (x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
const ell = (x, y, rx, ry, c, rot = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, TAU); g.fill(); };
const shape = (pts, c) => { g.fillStyle = c; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); };
const lg = (x0, y0, x1, y1, stops) => { const q = g.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, c]) => q.addColorStop(o, c)); return q; };
function skyFill(top, hor, yh = CAM.hy) { g.fillStyle = lg(0, 0, 0, Math.max(200, yh), [[0, top], [1, hor]]); g.fillRect(0, 0, W, H); }
const glowS = (x, y, r, rgb, a, fall = 1.5) => { g.globalCompositeOperation = 'lighter'; glowAt(rgb, a, x, y, r, r, fall); g.globalCompositeOperation = 'source-over'; };
function glow3(X, Y, Z, rcm, rgb, a, fall) { if (Z - CAM.z < NEAR * 2) return; const [x, y, k] = P(X, Y, Z); glowS(x, y, rcm * k, rgb, a, fall); }

// ---- 雪 ----
function snowfall(t, amount, col = [240, 245, 252], wind = 40) {
  if (amount <= 0) return;
  for (let L = 0; L < 3; L++) {
    const n = Math.round([70, 40, 14][L] * amount), sz = [2.2, 4, 9][L], sp = [150, 260, 430][L], al = [.55, .6, .28][L];
    for (let i = 0; i < n; i++) {
      const x = ((rnd(i, L * 7 + 1) * 1300 + t * wind * (1 + L * .6) + Math.sin(t * 1.3 + i) * 14) % 1300 + 1300) % 1300 - 110;
      const y = ((rnd(i, L * 7 + 2) * 2100 + t * sp * (.8 + rnd(i, L * 7 + 3) * .4)) % 2100) - 90;
      if (L === 2) glowAt(col, al, x, y, sz * 2.2); else { g.globalAlpha = al * (.6 + rnd(i, 9) * .4); g.fillStyle = css(col); g.beginPath(); g.arc(x, y, sz * (.6 + rnd(i, 4) * .5), 0, TAU); g.fill(); }
    }
  }
  g.globalAlpha = 1;
}
function puff(x, y, r, a, rgb = [240, 244, 250]) { glowAt(rgb, a, x, y, r, r, 1.2); }
// 一股往上走的热气或白气（局部坐标）：n 团，高 h，每团从底下生出来、往上飘、散开
function steam(t, x, y, h, w, n, a, seed = 0, rgb = [245, 245, 248]) {
  for (let i = 0; i < n; i++) { const k = fract(t * .42 + i / n + rnd(i, seed)), s = Math.sin(t * 1.1 + i * 2.3 + seed); puff(x + s * w * (.2 + k) + (rnd(i, seed + 5) - .5) * w * .5, y - k * h, w * (.35 + k * .9), a * Math.sin(Math.PI * Math.min(1, k * 1.15)) * (1 - k * .5), rgb); }
}

// ---- 人：深灰的衣服（不用纯黑），围巾、帽子带一点颜色。局部坐标，脚在原点 ----
const COAT = ['#3b4050', '#454a58', '#34394a', '#4a4651', '#3d4548'], ACC = ['#c8553d', '#d9a441', '#5e8fc4', '#7fae8e', '#c97a9a', '#e8e4da'];
// view: 'b' 背对镜头，'f' 面对，'s' 侧面（dir=1 朝右）
function person(t, o = {}) {
  const {view = 'b', seed = 0, h = 168, walk = 0, dir = 1, coat = COAT[Math.floor(rnd(seed, 1) * COAT.length)], acc = ACC[Math.floor(rnd(seed, 2) * ACC.length)], hat = rnd(seed, 3) > .45, arm = 0, bag = 0, breathe = 1, skin = '#d9b9a0', sit = 0} = o;
  const ph = t * 5.6 * (walk ? 1 : 0) + seed * 3, sw = walk ? Math.sin(ph) : 0, bob = walk ? -Math.abs(Math.cos(ph)) * 2.2 : Math.sin(t * 1.4 + seed) * .5;
  const hip = sit ? 46 : 88, sh = sit ? 46 + 56 : 142, hw = 21;
  g.save(); g.translate(0, bob);
  // 腿
  if (!sit) { const leg = '#2e3240';
    if (view === 's') { for (const s of [-1, 1]) { g.save(); g.translate(0, -hip); g.rotate(s * sw * .42 * dir); rect(-7, 0, 14, hip - 4, leg); rect(-7 + (dir > 0 ? 0 : -6), hip - 8, 20, 8, '#22252e'); g.restore(); } }
    else { rect(-15, -hip, 13, hip - 4 - Math.max(0, sw) * 5, leg); rect(2, -hip, 13, hip - 4 - Math.max(0, -sw) * 5, leg); rect(-17, -8 - Math.max(0, sw) * 5, 16, 8, '#22252e'); rect(1, -8 - Math.max(0, -sw) * 5, 16, 8, '#22252e'); } }
  // 身体（大衣，下摆略宽）
  const bw = view === 's' ? 15 : hw;
  shape([[-bw, -sh], [bw, -sh], [bw + 4, -hip + (sit ? 8 : 26)], [-bw - 4, -hip + (sit ? 8 : 26)]], coat);
  // 胳膊
  const armc = shade(coat, .12);
  if (view === 's') { g.save(); g.translate(0, -sh + 8); g.rotate(-sw * .5 * dir - arm * dir * 2.4); rect(-6, 0, 12, 52, armc); circ(0, 54, 6, skin); if (bag) { rect(-14, 58, 28, 30, acc); } g.restore(); }
  else { for (const s of [-1, 1]) { g.save(); g.translate(s * (bw + 2), -sh + 6); g.rotate(s * (.08 + (s > 0 ? arm * 2.6 : 0)) + sw * .12 * s); rect(-6, 0, 12, 52, armc); circ(0, 55, 6, skin); if (bag && s < 0) rect(-13, 58, 26, 30, acc); g.restore(); } }
  // 围巾、头、帽子
  rect(-bw + 2, -sh - 3, bw * 2 - 4, 11, acc);
  circ(0, -sh - 16, 14, view === 'b' ? '#3a2f2b' : skin);
  if (view === 's') { g.fillStyle = '#3a2f2b'; g.beginPath(); g.arc(-dir * 3, -sh - 18, 14, 0, TAU); g.fill(); circ(dir * 5, -sh - 14, 11, skin); }
  if (view === 'f') { g.fillStyle = '#3a2f2b'; g.beginPath(); g.arc(0, -sh - 19, 14.5, Math.PI, TAU); g.fill(); }
  if (hat) { g.fillStyle = shade(acc, .25); g.beginPath(); g.arc(0, -sh - 20, 15, Math.PI * .98, TAU * 1.01); g.fill(); rect(-15.5, -sh - 22, 31, 6, shade(acc, .35)); circ(0, -sh - 36, 5, shade(acc, .1, '#ffffff')); }
  // 白气
  if (breathe && view !== 'b') { const k = fract(t / 2.6 + seed * .37); if (k < .5) puff((view === 's' ? dir : 0) * (18 + k * 50), -sh - 12 - k * 26, 10 + k * 34, .5 * Math.sin(Math.PI * k / .5)); }
  g.restore();
}
// 艺伎。view 'b'：背影（看得见后颈、发髻、太鼓结），'f'：正面跳舞。kim 是和服的颜色
function geiko(t, o = {}) {
  const {view = 'f', kim = '#e6c35a', obi = '#b23a32', seed = 0, walk = 0, sway = 0, fan = 0, turn = 0} = o;
  const ph = t * 6.2 * (walk ? 1 : 0) + seed, bob = walk ? -Math.abs(Math.cos(ph)) * 1.2 : 0, sw = Math.sin(t * TAU / 3.6 + seed * 2.1) * sway;
  g.save(); g.translate(sw * 9, bob); g.rotate(sw * .05);
  const dk = shade(kim, .22);
  // 下摆：直筒，拖到脚面；走路时小步
  shape([[-21, -96], [21, -96], [24 + Math.sin(ph) * 2, -3], [-24 + Math.sin(ph) * 2, -3]], kim);
  shape([[2, -96], [8, -96], [10 + Math.sin(ph) * 2, -3], [1, -3]], dk);                         // 前襟的线
  rect(-15 + Math.sin(ph) * 4, -5, 12, 5, '#f2efe8'); rect(4 - Math.sin(ph) * 4, -5, 12, 5, '#f2efe8');   // 白足袋
  // 上身
  shape([[-23, -146], [23, -146], [21, -94], [-21, -94]], kim);
  // 袖子：长长垂下；跳舞时一只手抬起
  const sleeve = (s, lift) => { g.save(); g.translate(s * 22, -142); g.rotate(-s * (.12 + lift * 1.9)); shape([[-9, 0], [9, 0], [13, 62], [-13, 62]], kim); shape([[-13, 40], [13, 40], [13, 62], [-13, 62]], dk);
    if (lift > .05 || fan) { g.translate(0, 64); circ(0, 0, 5, '#f4ece6'); if (fan) { g.rotate(s * (-.6 + turn * 1.2)); g.fillStyle = '#f6f1e4'; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 40, -Math.PI * .88, -Math.PI * .12); g.closePath(); g.fill(); g.fillStyle = '#c9a23c'; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 40, -Math.PI * .88, -Math.PI * .62); g.closePath(); g.fill(); g.strokeStyle = 'rgba(120,90,40,.5)'; g.lineWidth = .8; for (let i = 0; i < 6; i++) { const a = -Math.PI * (.88 - i * .152); g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * 40, Math.sin(a) * 40); g.stroke(); } } }
    g.restore(); };
  const l1 = fan ? .32 + .22 * Math.sin(t * TAU / 3.6 + seed) : 0, l2 = fan ? .1 + .1 * Math.sin(t * TAU / 3.6 + seed + 2) : 0;
  sleeve(-1, l2); sleeve(1, l1);
  // 腰带
  rect(-22, -124, 44, 27, obi); rect(-22, -113, 44, 4, shade(obi, .3, '#f0d9a0'));
  if (view === 'b') { rect(-16, -134, 32, 34, shade(obi, .1, '#ffffff')); rect(-16, -134, 32, 5, shade(obi, .25)); }   // 太鼓结
  // 领子、后颈、头
  if (view === 'b') { shape([[-10, -150], [10, -150], [6, -138], [-6, -138]], '#f4ece6'); shape([[-12, -148], [-5, -150], [0, -139], [-7, -137]], '#b23a32'); shape([[12, -148], [5, -150], [0, -139], [7, -137]], '#b23a32'); }
  else { shape([[-9, -148], [9, -148], [0, -132]], '#f4ece6'); shape([[-12, -147], [-6, -149], [1, -131], [-3, -130]], '#b23a32'); shape([[12, -147], [6, -149], [-1, -131], [3, -130]], '#b23a32'); }
  rect(-4, -156, 8, 9, '#f4ece6');
  circ(0, -166, 12.5, view === 'b' ? '#26211f' : '#f6efe9');
  // 日本发：前面两鬓，顶上一个髻
  g.fillStyle = '#26211f';
  if (view === 'f') { g.beginPath(); g.arc(0, -169, 13.5, Math.PI * .95, TAU * 1.025); g.fill(); ell(-13, -166, 5, 8, '#26211f'); ell(13, -166, 5, 8, '#26211f'); circ(0, -162, .1, '#000'); rect(-2.2, -160.5, 4.4, 2, '#c33a34'); rect(-7, -167, 4, 1.4, '#3a302c'); rect(3, -167, 4, 1.4, '#3a302c'); }
  else { ell(-12, -165, 6, 9, '#26211f'); ell(12, -165, 6, 9, '#26211f'); }
  ell(0, -181, 11, 7, '#26211f'); rect(-13, -178, 26, 2.2, '#c9a23c'); circ(11, -180, 3, '#d9544a');
  g.restore();
}
function janome(x, y, r, c = '#b8352c') {             // 蛇目伞（侧面看）
  rect(x - .8, y - r * .1, 1.6, r * 1.25, '#3a2c22');
  g.fillStyle = c; g.beginPath(); g.moveTo(x - r, y); g.quadraticCurveTo(x, y - r * .95, x + r, y); g.closePath(); g.fill();
  g.fillStyle = '#f1ece0'; g.beginPath(); g.moveTo(x - r * .62, y - r * .28); g.quadraticCurveTo(x, y - r * .72, x + r * .62, y - r * .28); g.quadraticCurveTo(x, y - r * .5, x - r * .62, y - r * .28); g.fill();
  g.fillStyle = 'rgba(245,248,252,.95)'; g.beginPath(); g.moveTo(x - r * .8, y - r * .22); g.quadraticCurveTo(x, y - r * 1.05, x + r * .8, y - r * .22); g.quadraticCurveTo(x, y - r * .86, x - r * .8, y - r * .22); g.fill();   // 伞上的雪
}
// 一条雪：上沿起伏的白带（世界里正对镜头）
function snowBand(x0, x1, y, z, th, c = '#f3f6fa', seed = 0) {
  const n = Math.max(2, Math.round((x1 - x0) / 60)), pts = [[x0, y, z]];
  for (let i = 0; i <= n; i++) pts.push([x0 + (x1 - x0) * i / n, y + th * (.75 + .25 * Math.sin(i * 1.7 + seed)), z]);
  pts.push([x1, y, z]); poly3(pts, c);
}
