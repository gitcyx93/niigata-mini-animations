// ======== 底层：镜头投影和画笔基本件。只有总筹划改 ========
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
const fR = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
const fC = (x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
const fE = (x, y, rx, ry, c, rot = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, TAU); g.fill(); };
// 路径：[x,y] 直线；[cx,cy,x,y] 二次曲线
function fP(pts, c, stroke, lw) { g.beginPath(); pts.forEach((p, i) => { if (i === 0) g.moveTo(p[0], p[1]); else if (p.length === 2) g.lineTo(p[0], p[1]); else g.quadraticCurveTo(p[0], p[1], p[2], p[3]); }); if (stroke) { g.strokeStyle = c; g.lineWidth = lw; g.lineCap = 'round'; g.stroke(); } else { g.closePath(); g.fillStyle = c; g.fill(); } }
const fMix = (a, b, k) => { const A = hex(a), B = hex(b); return `rgb(${[0, 1, 2].map(i => Math.round(A[i] + (B[i] - A[i]) * k)).join(',')})`; };
const fPuff = (x, y, r, a, rgb = [246, 244, 240]) => glowAt(rgb, a, x, y, r, r, 1.2);
const mixc = (a, b, k) => `rgb(${[0, 1, 2].map(i => Math.round(a[i] + (b[i] - a[i]) * k)).join(',')})`;

// ======== 分镜登记 ========
// 每个分镜文件整个包在一个函数里，只通过 shot(编号, {cam, draw}) 登记，不往全局留任何名字。
//   cam(u, d)  → [x, y, z]   这一镜自己的机位。u 是进入这一镜后的秒数，d 是这一镜的长度
//   vin、vout                [x, y, z]，镜头进这一镜那一刻、离开那一刻的速度，厘米每秒，不写就是 0。写了，前后两段路会自动带着这个速度交接，
//                            cam 自己在 u = 0 和 u = d 时也要正好是这个速度，这样接缝上不会停死一下
//   draw(u, d, t)            画这一镜。画之前 CAM 已经放好；t 是全片时间
//   moments(d)               这一镜里要对声音的动作和时刻，见 moments.js。路（link）也一样写
const SCN = [];
const shot = (i, def) => { SCN[i] = def; };
const STRIDE = 70;                        // 走路一步多少厘米。走路的相位 = 走过的厘米 / STRIDE × π
// ======== 衔接登记 ========
// 第 k 镜走到第 k + 1 镜的一段路，每段一个文件 links/k-名字.js，整个包在函数里，只调用 link(k, {…})。这几秒整幅画面都归它画：
//   len        这段路多少秒；trim 前一镜的尾巴剪掉多少秒（可不写）
//   cam(s, t)  → [x, y, z]，s 是走上这段路后的秒数；draw(s, t) 画整幅。画之前 CAM 已经放好
//   hour(s)    天色几点，不写就从前一镜的尾匀着走到后一镜的头；place 第几秒换左上角的地名；quiet [起, 止] 这几秒把地名收起来
// 头一帧要和前一镜最后一帧一样，最后一帧要和后一镜第一帧一样，镜头的速度也接得上。check.cjs 会量
const LNK = [];
const link = (k, def) => { LNK[k] = def; };
// 接缝：每一镜进来时镜头还在往右走，由快到停；离开时又从停到快。这段位移由这里统一加，分镜不用管，
// 所以相邻两镜在接缝上的横向速度一定相同（主体平面 Z = 520 上，都是每秒 SEAM.px 像素）
const SEAM = {px: 1500, settle: 1.1, go: .8, plane: 520};
// 停顿不停死（moving hold）：路的两头本来都刹到 0，这里补上分镜写的速度。只动 EASE 秒，两头的位置不变
const EASE = .8;
function carry(p, k, s) {
  const a = SCN[k].vout, b = SCN[k + 1].vin, q = s / EASE, r = 1 - (LNK[k].len - s) / EASE;
  if (a && q < 1) for (let i = 0; i < 3; i++) p[i] += a[i] * EASE * q * (1 - q) * (1 - q);
  if (b && r > 0) for (let i = 0; i < 3; i++) p[i] += b[i] * EASE * r * r * (r - 1);
}
function camFor(t) {
  const i = sceneAt(t), k = linkAt(t), d = CUT[i + 1] - CUT[i] - (GAP[i] || 0), u = t - CUT[i];
  if (k >= 0) { const p = [...LNK[k].cam(u - d, t)]; carry(p, k, u - d); return {i, k, u, d, s: u - d, x: p[0], y: p[1], z: p[2]}; }
  const p = SCN[i].cam(u, d);
  const v = SEAM.px * (SEAM.plane - p[2]) / FOC; let x = p[0];
  if (i > 0 && LINK[i - 1] === 'wipe' && u < SEAM.settle) x -= v * SEAM.settle / 3 * Math.pow(1 - u / SEAM.settle, 3);
  if (i < SCN.length - 1 && LINK[i] === 'wipe' && u > d - SEAM.go) x += v * SEAM.go / 3 * Math.pow((u - d + SEAM.go) / SEAM.go, 3);
  return {i, k, u, d, x, y: p[1], z: p[2]};
}
