// ======== 第 5 版：轨道摄影机，全片一个镜头 ========
// 世界：X 沿街向右，Y 向上，Z 往房子那边；单位厘米。镜头永远正对房子，焦距不变（不变焦）。
// 所有东西画在各自深度的平面上（矢量，实时画），镜头走到哪，每一层按透视各自缩放、平移。
const smoother = s => { s = clamp(s); return s * s * s * (s * (s * 6 - 15) + 10); };
const ramp = (x, a, b) => clamp((x - a) / (b - a));
const FOC = 1150;                                   // 焦距（像素），全片固定
const CAM = {x: 0, y: 142, z: 0};
const kZ = Z => FOC / Math.max(24, Z - CAM.z);     // 深度 Z 处一厘米是几个像素
const SX = (X, Z) => W / 2 + (X - CAM.x) * kZ(Z), SY = (Y, Z) => H / 2 - (Y - CAM.y) * kZ(Z);
// 在深度 Z 的平面上画：里面用厘米，x 是世界 X，y 向下（高度 h 画在 y = -h）
function plane(Z, fn) { if (Z - CAM.z < 30) return; const k = kZ(Z); g.save(); g.translate(W / 2 - CAM.x * k, H / 2 + CAM.y * k); g.scale(k, k); fn(CAM.x - W / 2 / k, CAM.x + W / 2 / k, k); g.restore(); }
// 在 (X, Y, Z) 立一个人或物：局部厘米，原点在脚下
function stand(X, Y, Z, fn, flip) { if (Z - CAM.z < 40) return; plane(Z, () => { g.translate(X, -Y); if (flip) g.scale(-1, 1); fn(); }); }
// 平面里的矩形：从高度 Y0 到 Y1
const B = (X0, Y0, X1, Y1, c) => { g.fillStyle = c; g.fillRect(X0, -Y1, X1 - X0, Y1 - Y0); };
// 跨深度的四边形（地面、屋里的地板和侧墙）
function quad(pts, c) { if (pts.every(p => p[2] - CAM.z < 30)) return; g.fillStyle = c; g.beginPath(); pts.forEach(([X, Y, Z0], i) => { const Z = Math.max(Z0, CAM.z + 30), x = SX(X, Z), y = SY(Y, Z); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.closePath(); g.fill(); }
// 只在墙上的一个洞里画（门洞、窗洞）
function hole(X0, X1, Y0, Y1, Z, fn) { if (Z - CAM.z < 30) return; g.save(); g.beginPath(); g.rect(SX(X0, Z), SY(Y1, Z), (X1 - X0) * kZ(Z), (Y1 - Y0) * kZ(Z)); g.clip(); fn(); g.restore(); }
// 地面上的一摊（雪、水、光）：按透视压扁的椭圆
function gEll(X, Z, rx, rz, c) { const d = Z - CAM.z; if (d < 60) return; const k = FOC / d; g.fillStyle = c; g.beginPath(); g.ellipse(SX(X, Z), SY(0, Z), rx * k, Math.max(.5, rz * CAM.y * FOC / (d * d)), 0, 0, TAU); g.fill(); }
function gGlow(X, Z, rx, rz, rgb, a) { const d = Z - CAM.z; if (d < 60) return; const k = FOC / d; g.globalCompositeOperation = 'lighter'; glowAt(rgb, a, SX(X, Z), SY(0, Z), rx * k, Math.max(1, rz * CAM.y * FOC / (d * d)), 1.4); g.globalCompositeOperation = 'source-over'; }
const lit = (X, Y, Z, r, rgb, a, fall = 1.5) => { if (Z - CAM.z < 40) return; const k = kZ(Z); g.globalCompositeOperation = 'lighter'; glowAt(rgb, a, SX(X, Z), SY(Y, Z), r * k, r * k, fall); g.globalCompositeOperation = 'source-over'; };
// 上沿起伏的一条雪（平面里）：从 X0 到 X1，底在 Y，厚 th。起伏按世界坐标算，镜头动它不变形
function snowBand(X0, X1, Y, th, seed = 0, c = '#f2f5f9', under = 0, amp = 1) {
  const st = 7, n = Math.ceil((X1 - X0) / st), top = x => Y + th * (.72 + amp * (.2 * Math.sin(x * .031 + seed) + .1 * Math.sin(x * .083 + seed * 2.3)));
  g.fillStyle = typeof c === 'string' ? c : c(-Y - th, -Y + under); g.beginPath(); g.moveTo(X0, -Y + under);
  g.quadraticCurveTo(X0 - th * .35, -Y - th * .4, X0 + 2, -top(X0 + 2));
  for (let i = 1; i <= n; i++) { const x = Math.min(X1, X0 + i * st); g.lineTo(x - 2 * (i === n), -top(x)); }
  g.quadraticCurveTo(X1 + th * .35, -Y - th * .4, X1, -Y + under); g.closePath(); g.fill();
}
// 盖在一条边上的雪（长度固定的那种）：带明暗、两头收圆
function snowRun(X0, X1, Y, th, seed = 0) { snowK(X0, X1, -Y, Math.max(6, th * .9), seed); }
// 有重量的跟随：镜头追着一个目标点走。临界阻尼，所以起步慢、停得慢、会落在目标后面一点，速度永远连续。
// 目标 target(u) 给出 [x, y, z]；w 是三个方向各自的“灵敏度”（越小越重）。开场前先跑一段，进画面时已经在匀速走。
function makeTrack(len, target, w, pre = 6) {
  const dt = 1 / 120, n = Math.ceil((len + pre) / dt) + 3, P = new Float64Array(n * 3);
  const p = target(-pre).slice(), t1 = target(-pre + dt), v = [0, 1, 2].map(i => (t1[i] - p[i]) / dt);
  for (let i = 0; i < 3; i++) p[i] -= 2 * v[i] / w[i];
  for (let j = 0; j < n; j++) {
    const tg = target(-pre + j * dt);
    for (let i = 0; i < 3; i++) { P[j * 3 + i] = p[i]; v[i] += (w[i] * w[i] * (tg[i] - p[i]) - 2 * w[i] * v[i]) * dt; p[i] += v[i] * dt; }
  }
  return u => { const f = clamp((u + pre) / dt, 0, n - 2), j = Math.floor(f), k = f - j; return [0, 1, 2].map(i => P[j * 3 + i] * (1 - k) + P[(j + 1) * 3 + i] * k); };
}
// 走到一个地方停下：匀速走，最后 d 秒减速。返回离终点还有多远
const toGo = (v, r, d = .7) => r <= 0 ? 0 : r > d ? v * (r - d / 2) : v * r * r / (2 * d);

// ---- 雪：每一片有自己的深度，镜头一动，近的雪比远的雪挪得多 ----
function snow3d(t, n, col, wind = 26, zFar = 505) {
  const RX = 900, RY = 760, RZ = 470;
  for (let i = 0; i < n; i++) {
    const dz = 46 + ((rnd(i, 3) * RZ - CAM.z) % RZ + RZ) % RZ; if (CAM.z + dz > zFar) continue;
    const k = FOC / dz, fall = 62 + rnd(i, 4) * 46;
    const wx = rnd(i, 1) * RX + t * wind * (.7 + rnd(i, 5) * .6) + Math.sin(t * 1.1 + i) * 5, wy = rnd(i, 2) * RY - t * fall;
    const x = W / 2 + ((((wx - CAM.x) % RX) + RX) % RX - RX / 2) * k, y = H / 2 - ((((wy - CAM.y) % RY) + RY) % RY - RY / 2) * k;
    if (x < -40 || x > W + 40 || y < -40 || y > H + 40) continue;
    const r = (.55 + rnd(i, 6) * .5) * k;
    if (r > 5.5) glowAt(col, .3, x, y, r * 2.4); else { g.globalAlpha = .5 + rnd(i, 7) * .4; g.fillStyle = `rgb(${col})`; g.beginPath(); g.arc(x, y, Math.max(1, r), 0, TAU); g.fill(); }
  }
  g.globalAlpha = 1;
}
// 沿一条折线走了 d 厘米以后在哪：pts 是 [x, z] 的列表，d 从第二个点起算（负数是还没走到）
function pathAt(pts, d) {
  if (d <= 0) return {x: pts[1][0] + d, z: pts[1][1]};
  for (let i = 1; i < pts.length - 1; i++) { const L = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]); if (d <= L || i === pts.length - 2) { const k = d / L; return {x: lerp(pts[i][0], pts[i + 1][0], k), z: lerp(pts[i][1], pts[i + 1][1], k)}; } d -= L; }
}
const mixc = (a, b, k) => `rgb(${[0, 1, 2].map(i => Math.round(a[i] + (b[i] - a[i]) * k)).join(',')})`;
