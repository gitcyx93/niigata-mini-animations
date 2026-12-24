(() => {
// ======== 第 0、4 场：瓢湖的清晨和天黑 ========
// 清晨：领头的一只张开翅膀停一下，踩水跑起来，整群一批接一批跟着往右飞走；天黑：一批批朝右落回自己原来的位置，领头那只最后落水。
// 每只白鸟的一切都由 t 算出来，落稳就是开场的姿势，所以首尾直接接上。
const HY = 1000;                                   // 水平线
const sizeAt = y => Math.min(.9, .03 + .00185 * (y - HY));                 // 近大远小：离水平线越远越大
const inTitle = (x, y, s) => y > 1318 && y < 1700 + 190 * s && x < 700 + 130 * s;   // 标题和它的倒影
const inTag = (x, y) => y > 1172 && y < 1345 && x < 640;                   // 地名
// ---- 会飞走的 25 只。px, py 平时浮着的位置；tt 开始助跑；tl 触水；V 飞行时每秒多少像素 ----
const LEAD = {px: 400, py: 1216, s: .47, tt: 1.72, tl: 35.5, prep: .82, ph: 0, V: 560, grow: .25};
const BIRDS = [LEAD];
(() => {
  const waves = [[2.15, 4], [2.75, 6], [3.45, 6], [4.15, 5], [4.85, 3]], back = [[32.5, 5], [33.1, 6], [33.75, 6], [34.2, 5], [34.6, 2]];
  let i = 0; const spots = [];
  while (spots.length < 24 && i < 4000) {
    i++; const y = lerp(HY + 34, 1330, Math.pow(rnd(i, 411), .85)), s = sizeAt(y), x = lerp(-10, 1010, rnd(i, 412));
    if (inTag(x, y) || inTitle(x, y, s)) continue;
    if ([LEAD, ...spots].some(f => Math.abs(f.y - y || f.py - y) < 60 * s + 8 && Math.abs((f.x ?? f.px) - x) < 330 * s)) continue;
    if (Math.abs(y - LEAD.py) < 75 && Math.abs(x - LEAD.px) < 190) continue;                        // 领头那只四周空一点，一眼能找到它
    if (Math.abs(y - LEAD.py) < 26 && x > LEAD.px - 160 && x < LEAD.px + 420) continue;                 // 领头那只前面的水道空着
    spots.push({x, y, s});
  }
  const pick = (list, seed) => { const o = []; list.forEach(([t0, n]) => { for (let k = 0; k < n; k++) o.push(t0 + .62 * (k + .7 * rnd(o.length, seed)) / n); }); return o; };
  const out = pick(waves, 421), inn = pick(back, 422);
  const order = seed => spots.map((_, k) => k).sort((a, b) => rnd(a, seed) - rnd(b, seed)), rankIn = order(432);
  order(431).forEach((k, n) => { const p = spots[k];
    BIRDS.push({px: p.x, py: p.y, s: p.s, tt: out[n], tl: inn[rankIn.indexOf(k)], prep: .3, ph: rnd(k, 433), V: (150 + 880 * p.s) * lerp(.88, 1.14, rnd(k, 434)), grow: .1 + .25 * rnd(k, 435)}); });
})();
// 从身后飞来、贴着镜头掠过去的两只：起点就在画面外，不回来
const PASSERS = [{t0: 3.55, dur: 1.75, y0: 1110, y1: 895, s0: .86, s1: 1.12, ph: .15}, {t0: 5.1, dur: 1.6, y0: 1060, y1: 850, s0: .74, s1: .96, ph: .6}];
const RUN = 1.35;
// 高度：往上爬，但在字还没收走之前，翅膀尖不越过 y 640；镜头抬起来以后才放开
const climb = (yw, h, s, t) => { const top = Math.max(40, yw - 650 - 215 * s); return yw - top * (1 - Math.exp(-h / top)) - 260 * Math.pow(clamp((t - 6.7) / 2), 2) * clamp(h / 200); };
function flight(a, t) {                            // 助跑、离水、飞走
  const q = t - a.tt, Ta = 1.6, dist = a.V * (q < Ta ? .12 * q + .88 * q * q / (2 * Ta) : .12 * q + .88 * (q - Ta / 2));
  const k = clamp(q / RUN), up = Math.max(0, q - RUN * .75), s = a.s * (1 + a.grow * clamp(q / 3.2));
  const h = (12 + 46 * ease(clamp(q / .5)) + 16 * k) * a.s + a.V * .78 * up * up / (up + .55);
  return {mode: 'fly', x: a.px + dist, y: climb(a.py, h, s, t), yw: a.py + 30 * a.grow * clamp(q / 3), s, pitch: -9 - 13 * ramp(q, .5, 1.6) + 9 * ramp(q, 2.2, 3.6), neck: 1 - ramp(q, .05, .75), gear: 1 - ramp(q, RUN, RUN + .5), amp: 1, bias: 0, run: 1};
}
const GLIDE = 1.15, SLIDE = 1.35;
function landing(a, t) {                           // 撑开翅膀滑下来，脚伸到前面
  const q = a.tl - t, x0 = a.px - .3 * a.V * SLIDE, g1 = 1 - ramp(q, GLIDE - .3, GLIDE + .3);
  const h = 58 * a.s + a.V * (.1 * q + .24 * q * q / (q + .8));
  return {mode: 'fly', x: x0 - .9 * a.V * q, y: climb(a.py, h, a.s, 0), yw: a.py, s: a.s, pitch: lerp(3, -20, 1 - ramp(q, 0, GLIDE)), neck: .75 * (1 - ramp(q, 0, .7)), gear: g1, amp: lerp(.95, .16, g1), bias: .5 * g1};
}
function actor(a, t) {
  if (t < a.tt) return {mode: 'swim', x: a.px, y: a.py, yw: a.py, s: a.s, wing: ramp(t, a.tt - a.prep, a.tt - a.prep + .3), pose: 0};
  if (t < a.tt + 8 && t < 12) { const b = flight(a, t); return b.x > W + 330 * b.s ? null : b; }
  if (t < a.tl) { const b = landing(a, t); return b.x < -330 * b.s ? null : b; }
  const k = clamp((t - a.tl) / SLIDE);                                     // 触水：撑着翅膀往右滑，慢下来，收翅
  return {mode: 'swim', x: a.px - .3 * a.V * SLIDE * Math.pow(1 - k, 3), y: a.py, yw: a.py, s: a.s, wing: 1 - ramp(t, a.tl + .75, a.tl + 1.3), pose: 0, tilt: 1 - ramp(k, 0, .5)};
}
function passer(p, t) {
  const k = (t - p.t0) / p.dur; if (k <= 0 || k >= 1) return null;
  const s = lerp(p.s0, p.s1, k); return {mode: 'fly', x: lerp(-330 * s, W + 330 * s, k), y: lerp(p.y0, p.y1, k), yw: 2200, s, pitch: -9, neck: 0, gear: 0, amp: 1, bias: 0};
}

// ---- 飞行的画法：翅膀分臂和手两节，手比臂慢半拍；斜着看，两只翅膀在任何一拍都看得见 ----
function fly(L, b, ph, fine) {
  const body = mix3(L.snow, WHITE3, .6), shade = mix3(L.shade, L.snow, .34), under = mix3(body, shade, .3);
  const e1 = b.bias + b.amp * (.2 + .74 * Math.sin(ph)), e2 = e1 * .75 + b.amp * .62 * Math.sin(ph - 1.15) + b.bias * .1;
  const wing = (near, col) => {
    const hx = near ? -.3 : .2, hy = near ? .36 : -.22, S = near ? [44, -14] : [52, -20], len = near ? 1 : .9;
    const at = (o, l, e) => [o[0] + l * (Math.cos(e) * hx - .1), o[1] + l * (Math.cos(e) * hy - Math.sin(e))];
    const w = at(S, 112 * len, e1), tp = at(w, 138 * len, e2), tip = [tp[0] - 34, tp[1]];
    const wb = [w[0] - 98, w[1] + 14], rb = [S[0] - 122, S[1] + 12];
    const mid = [(tip[0] + wb[0]) / 2 - 16, (tip[1] + wb[1]) / 2 + 5];
    g.fillStyle = col; g.beginPath(); g.moveTo(S[0], S[1]);
    g.quadraticCurveTo((S[0] + w[0]) / 2 + 13, (S[1] + w[1]) / 2, w[0], w[1]);
    g.quadraticCurveTo((w[0] + tp[0]) / 2 + 16, (w[1] + tp[1]) / 2, tip[0], tip[1]);
    const N = 6; let from = tip;                                           // 后缘：手上六根分开的长羽，臂上平一些
    for (let i = 1; i <= N; i++) { const u = i / N, v = 1 - u, to = [v * v * tip[0] + 2 * u * v * mid[0] + u * u * wb[0], v * v * tip[1] + 2 * u * v * mid[1] + u * u * wb[1]];
      if (fine) g.lineTo(lerp(from[0], to[0], .55) - 13 * (1 - u * .6), lerp(from[1], to[1], .55) + 2); g.lineTo(to[0], to[1]); from = to; }
    g.quadraticCurveTo((wb[0] + rb[0]) / 2 - 8, (wb[1] + rb[1]) / 2, rb[0], rb[1]); g.closePath(); g.fill();
    if (!fine || !near) return;
    g.strokeStyle = css(shade, .55); g.lineWidth = 2;                      // 覆羽的边、几根羽轴
    g.beginPath(); g.moveTo(S[0] - 62, S[1] + 6); g.quadraticCurveTo((S[0] + w[0]) / 2 - 46, (S[1] + w[1]) / 2 + 6, w[0] - 46, w[1] + 8); g.quadraticCurveTo((w[0] + tip[0]) / 2 - 22, (w[1] + tip[1]) / 2 + 3, lerp(w[0], tip[0], .8), lerp(w[1], tip[1], .8)); g.stroke();
    for (let i = 1; i <= 9; i++) { const u = i / 10, arm = u < .5, j = arm ? u * 2 : u * 2 - 1, A = arm ? [lerp(S[0], w[0], j), lerp(S[1], w[1], j)] : [lerp(w[0], tip[0], j), lerp(w[1], tip[1], j)], B = arm ? [lerp(rb[0], wb[0], j), lerp(rb[1], wb[1], j)] : [lerp(wb[0], tip[0], j), lerp(wb[1], tip[1], j)];
      g.beginPath(); g.moveTo(lerp(A[0], B[0], .52), lerp(A[1], B[1], .52)); g.lineTo(lerp(A[0], B[0], .94), lerp(A[1], B[1], .94)); g.stroke(); }
  };
  g.lineCap = 'round'; g.lineJoin = 'round';
  wing(false, css(shade));
  g.strokeStyle = '#22232b'; g.lineWidth = 8;                              // 脚：收在尾巴下面，或者放下来踩水、伸到前面刹住
  const foot = (dx, a) => { const x0 = -30 + dx, y0 = 18, kx = lerp(-150, x0 + 58 * Math.cos(a), b.gear), ky = lerp(12, y0 + 58 * Math.sin(a), b.gear); g.beginPath(); g.moveTo(lerp(-90, x0, b.gear), lerp(12, y0, b.gear)); g.lineTo(kx, ky); if (b.gear > .5) g.lineTo(kx + 20, ky + 3); g.stroke(); };
  foot(0, b.run ? 1.5 + .75 * Math.sin(ph * 2) : .8); foot(16, b.run ? 1.5 - .75 * Math.sin(ph * 2) : .65);
  g.fillStyle = css(body); g.beginPath(); g.moveTo(-152, -4); g.bezierCurveTo(-90, -34, 20, -44, 88, -18); g.bezierCurveTo(84, 24, -20, 44, -100, 14); g.lineTo(-150, 6); g.closePath(); g.fill();
  g.save(); g.clip(); g.fillStyle = css(shade, .5); g.beginPath(); g.ellipse(-24, 38, 124, 26, 0, 0, TAU); g.fill(); g.restore();
  const n = b.neck, hx = lerp(216, 138, n), hy = lerp(-40, -140, n);
  g.strokeStyle = css(body); g.lineWidth = 23; g.beginPath(); g.moveTo(66, -12); g.bezierCurveTo(lerp(110, 118, n), lerp(-12, -26, n), lerp(160, 92, n), lerp(-24, -112, n), hx - 6, hy + 2); g.stroke();
  g.save(); g.translate(hx, hy); g.rotate(-.1 + .15 * n);
  g.fillStyle = css(body); g.beginPath(); g.ellipse(0, 0, 21, 14.5, 0, 0, TAU); g.fill();
  g.fillStyle = '#e9b63a'; g.beginPath(); g.moveTo(12, -9); g.lineTo(34, -3); g.lineTo(34, 7); g.lineTo(12, 9); g.fill();
  g.fillStyle = '#1c1d24'; g.beginPath(); g.moveTo(30, -5); g.lineTo(53, 2); g.lineTo(51, 8); g.lineTo(30, 8); g.fill();
  if (fine) { g.beginPath(); g.arc(9, -3, 2.6, 0, TAU); g.fill(); }
  g.restore();
  wing(true, css(e1 > .1 ? under : body));
}
function drawBird(t, L, b, up) {                   // up：1 画本身，-1 画倒影
  const ph = TAU * (FLAP_HZ * t + b.ph);
  g.save(); g.translate(b.x, up > 0 ? b.y + (b.mode === 'swim' ? swell(b.x, b.y, t) * Math.min(1, b.s * 1.4) : 0) : 2 * b.yw - b.y); g.scale(b.s, up * b.s);
  if (b.mode === 'swim') { if (b.tilt) g.rotate(-.16 * b.tilt); swanSwim(L, b.pose, up > 0 && b.s > .2, b.wing, 0); }
  else { g.rotate(b.pitch * Math.PI / 180); fly(L, b, ph, up > 0 && b.s > .3); }
  g.restore();
}

// ---- 涟漪和水花：每只起飞踩三四脚，触水一下。越远越小 ----
const SRC = [];
BIRDS.forEach((a, n) => {
  const u = a.s / .82, lead = a === LEAD;
  for (let i = 0; i < (lead ? 6 : 4); i++) { const ts = a.tt + .1 + i * .2; SRC.push({t0: ts, x: flight(a, ts).x - 16 * a.s, y: a.py, a: (lead ? .07 : .045) * (1 - i / 9), u, k: .9 - i / 12, n: lead ? 26 : a.s > .3 ? 14 : 7, seed: 800 + n * 20 + i}); }
  SRC.push({t0: a.tl, x: a.px - .3 * a.V * SLIDE, y: a.py, a: lead ? .1 : .05, u, k: lead ? 1.4 : 1, n: lead ? 70 : a.s > .3 ? 26 : 12, seed: 1400 + n * 20});
  for (let i = 1; i <= (lead ? 4 : 2); i++) { const ts = a.tl + i * .15; SRC.push({t0: ts, x: actor(a, ts).x - 30 * a.s, y: a.py, a: .03, u, k: .75 - i / 8, n: lead ? 22 : 8, seed: 1401 + n * 20 + i}); }
});

// ---- 一直留在湖上的十几只：让人看出湖空了，但没有死 ----
const STAY = [];
for (let i = 1; STAY.length < 13 && i < 900; i++) {
  const y = lerp(HY + 22, 1880, Math.pow(rnd(i, 41), 1.7)), x = rnd(i, 42) * 1160 - 40, s = sizeAt(y);
  if (inTag(x, y) || inTitle(x, y, s) || STAY.filter(f => f.y > 1400).length > 1 && y > 1400) continue;
  if (BIRDS.some(f => Math.abs(f.py - y) < 60 * s + 8 && Math.abs(f.px - x) < 300 * s) || STAY.some(f => Math.abs(f.y - y) < 70 * s + 8 && Math.abs(f.x - x) < 300 * s)) continue;
  STAY.push({x, y, s, dir: rnd(i, 43) < .6 ? 1 : -1, ph: rnd(i, 44), dip: rnd(i, 45) < .35, n: 1 + Math.floor(rnd(i, 46) * 3)});
}
function drawLake(t, L) {
  drawSky(L, t);
  skein(t, L, (t - 4.6) / 5.2, 850, .17, 7, 301);                          // 先飞起来的已经在远处排成队
  skein(t, L, (t - 31) / 5, 900, .16, 9, 321);                             // 傍晚从远处回来的
  drawRange(L, HY, false);
  glowAt(mix3(L.low, WHITE3, .5), .3, 540, HY - 4, 760, 40, 1.4);          // 水平线上一层薄雾
  const list = STAY.map(f => { const w = Math.max(0, Math.sin(TAU * (f.n * t / T + f.ph))); return {z: f.y, f, pose: f.dip ? w * w : .12 * w, x: f.x + 5 * f.s * Math.sin(TAU * (t / T + f.ph))}; })
    .concat(BIRDS.concat(PASSERS).map(a => { const b = a.dur ? passer(a, t) : actor(a, t); return b && {z: b.yw, b: Object.assign(b, {ph: a.ph})}; }).filter(Boolean)).sort((a, b) => a.z - b.z);
  beginMirror(HY);
  list.forEach(it => it.b ? drawBird(t, L, it.b, -1) : mirrorSwim(it.x, it.f.y, it.f.s, it.f.dir, L, it.pose));
  mirrorTitle();
  endMirror(HY, t, L, {deep: mix3(L.top, [14, 26, 52], .45), rk: [.5, .96], amp: .32, sources: SRC});
  for (const it of list) {
    if (it.b) { drawBird(t, L, it.b, 1); continue; }
    const f = it.f; g.save(); g.translate(it.x, f.y + swell(f.x, f.y, t) * f.s); g.scale(f.s * f.dir, f.s); swanSwim(L, it.pose, f.s > .22); g.restore();
  }
  SRC.forEach(s => splash(s, since(t, s.t0), L));
}
const light = t => t < 20 ? mixL(BLUE, DAWN, ramp(t, 0, 6.6)) : mixL(DUSK, BLUE, ramp(t, 32.4, 36));
const S = {light, deep: [22, 36, 66], draw(u, t) { drawLake(t, light(t)); drawTitle(); }};
shot(0, S); shot(4, S);
})();
