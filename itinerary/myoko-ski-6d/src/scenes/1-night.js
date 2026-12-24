// 第 2 镜：赤仓温泉夜滑。主角自己的眼睛：坐在缆椅上往下看，两条腿和雪板悬在雪道上空
// 静帧：u = 2.4 秒，也是关键姿势
// 节拍：0.8 秒，有人从右边缆车柱后面的暗处滑出来，过粉光；1.6 秒身子先往外让一下，2.0 秒切进橙光，一个急弯，2.4 秒雪粉甩开；3.0 秒收弯，3.4 秒从左边滑出去，雪粉还在光里慢慢落
//       3.3 秒，那人刚出画，主角还在看，两只板尖碰了一下，抖下一块雪，掉了半秒多，从手套后面掉出去；手套跟着握一下
//       粉光 0.2 到 2.1 秒从板尖扫到手上，过去；橙光 2.6 秒起再扫一遍，扫到手上就留住。全长 4.5 秒
// 镜头：整镜坐着缆椅沿坡往前上方走，每秒 1.1 米，方向不变。雪地是在 1.4 秒的位置烘焙的一张图，每帧按坡面的透视一条一条地推近
// 层次：夜空 → 雪道（烘焙，三盏灯）→ 灯杆、缆车柱、钢索 → 树和人 → 雪粉 → 半空里的细雪 → 自己的腿（平涂成两张，每帧只轻轻晃）→ 眼前的几片雪
// 画面上的主光是左边那盏橙灯。腿和手朝左的边染橙，朝右的边染粉
(() => {
  const {add, sub, mul, dot, cross, norm, mix, len} = v3, sst = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
  const rgb = c => Array.isArray(c) ? c.slice(0, 3) : c[0] === '#' ? hex(c).slice(0, 3) : c.match(/[\d.]+/g).slice(0, 3).map(Number), mx = (a, b, k) => mixc(rgb(a), rgb(b), k);     // 两色之间混，混过的还能再混
  const rgbS = c => `rgb(${c.map(v => v | 0).join(',')})`;
  const store = {}, keep = (k, f) => store[k] || (store[k] = f());
  const SUN = norm([-.5, .7, .3]), C = snowLook('night');                     // 夜里的底光：很弱的一点天光
  const hill = keep('hill', () => pillow(slopeSnow(7, 7, {crest: 52, roll: 1.15}), [{x: 6.5, z: 9, rx: 3, rz: 1.6, h: .5}, {x: 5.5, z: 19, rx: 3, rz: 1.8, h: .25}, {x: 3.6, z: 25, rx: 1.3, rz: 1, h: .45}, {x: 3.6, z: 47, rx: 1.3, rz: 1, h: .5}, {x: -6, z: 9.9, rx: .62, rz: .5, h: .24}, {x: -5.75, z: 31, rx: .7, rz: .6, h: .28}]));
  const EYE = [0, hill(0, 0) + 8.75, 0], VIEW = {eye: EYE, at: [-1.75, EYE[1] - 5.1, 10], fov: 69, roll: -2};
  const LAMP = [[-4.3, 9.4, PAL.lampO, 4.4, 15, 1.35], [2.6, 19.5, PAL.lampP, 5, 17, 1.15], [-4.6, 31, PAL.lampC, 4.8, 21, 1.25]];
  const lights = LAMP.map(([x, z, c, up, reach, power]) => lampPool(x, z, c, {height: hill, up, reach, power})), lampAt = i => [LAMP[i][0], hill(LAMP[i][0], LAMP[i][1]) + LAMP[i][3], LAMP[i][1]];
  const TREES = [['s2a', -11.6, 18.5, 6], ['s2b', -13.2, 25, 6], ['s2c', 10.5, 25, 7], ['s2d', 13, 31, 9], ['s2e', -13, 36, 5.2], ['s2f', 9.5, 41, 7.5], ['s2g', -17, 45, 5], ['s2h', 15, 44, 9]].sort((a, b) => b[2] - a[2]);
  const OLD = [{points: [[1, 50], [-3, 41], [2.5, 33], [-2.5, 25], [2.8, 17.5], [1.2, 10], [3.5, 3]]}, {points: [[-7, 48], [-3.5, 39], [-7.5, 31], [-4, 23], [-7.8, 17], [-9, 11]]}, {points: [[4, 41], [.4, 36], [-1.6, 30.5], [.6, 25], [2.7, 20], [5.2, 15.5], [8.5, 12]]}];
  // 滑进橙光里的人：从坡上下来，急弯，再往左滑出画面。速度是米每秒，弯里慢，出弯又快起来
  const RUN = [[8.6, 28], [6.7, 25.4], [4, 21.6], [2.3, 18.2], [1, 15], [-.3, 12.4], [-1.7, 10.7], [-2.92, 9.87], [-3.6, 8.5], [-4.15, 7], [-5, 5.6], [-6.6, 4.3], [-9, 3.4]], KEY = 2.4;
  const speed = u => 10.6 - 6.2 * sst(1.45, 2.3, u) + 1.3 * sst(2.9, 3.8, u);
  const pace = keep('pace', () => {
    const n = 1200, L = [0]; let q = trackAt(RUN, 0), best = 9, k0 = 0; for (let i = 1; i <= n; i++) { const e = trackAt(RUN, i / n); L.push(L[i - 1] + Math.hypot(e.x - q.x, e.z - q.z)); q = e; const d = Math.hypot(e.x + 2.92, e.z - 9.87); if (d < best) { best = d; k0 = i; } }
    const A = [0]; for (let i = 1; i <= 1100; i++) A.push(A[i - 1] + speed(-.5 + (i - .5) * .01) * .01); const at = u => { const f = clamp((u + .5) * 100, 0, 1099.99), i = f | 0; return lerp(A[i], A[i + 1], f - i); }; return {len: L[n], at, off: L[k0] - at(KEY)};
  });
  const runAt = u => clamp((pace.off + pace.at(u)) / pace.len);
  const upAt = (x, z) => norm([hill(x - .4, z) - hill(x + .4, z), .8, hill(x, z - .4) - hill(x, z + .4)]);

  // ---- 细线条和硬的东西：柱、钢索 ----
  const rod = (a, b, r, col, min = 1) => { const p = P3(a), q = P3(b); if (p[2] < .3 || q[2] < .3) return; const w = Math.max(min, r * 2 * p[3]), v = Math.max(min, r * 2 * q[3]), l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, nx = -(q[1] - p[1]) / l / 2, ny = (q[0] - p[0]) / l / 2; fP([[p[0] + nx * w, p[1] + ny * w], [q[0] + nx * v, q[1] + ny * v], [q[0] - nx * v, q[1] - ny * v], [p[0] - nx * w, p[1] - ny * w]], col); };
  const NB = mx(PAL.night, PAL.night2, .35);
  function tower(x, z, h, hit, k) {                                          // 缆车柱：下粗上细，顶上一根横担，两头各一排轮子
    const y = hill(x, z), top = y + h, side = mx(PAL.night2, PAL.steel, .25);
    rod([x, y - .3, z], [x, top, z], .3, NB); for (let q = 0; q < 14; q++) rod([x - .17, y - .1 + (h + .1) * q / 14, z], [x - .17, y - .1 + (h + .1) * (q + 1.05) / 14, z], .08, mx(side, hit, k * (1 - q / 14) ** 1.6)); rod([x - 2.6, top, z], [x + 2.6, top, z], .16, NB); rod([x - 2.6, top + .12, z], [x + 2.6, top + .12, z], .05, side);
    for (const s of [-1, 1]) { rod([x + s * 2.4, top + .1, z - 1], [x + s * 2.4, top + .1, z + 1], .07, side); for (let q = -1; q < 1.1; q += .5) { const p = P3([x + s * 2.4, top + .1, z + q]); fC(p[0], p[1], .12 * p[3], NB); } }
  }
  const SWAY = 1.9;                                                          // 缆椅晃一个来回约 3.3 秒，自己的手脚也跟这个节奏
  const LINE = [[3.6, 4, 10.6], [3.6, 25, 8.2], [3.6, 47, 5.6]], ropeY = z => { const y = i => hill(LINE[i][0], LINE[i][1]) + LINE[i][2]; const i = z < 25 ? 0 : 1, a = LINE[i][1], b = LINE[i + 1][1], k = (z - a) / (b - a); return lerp(y(i), y(i + 1), k) - (i ? .1 : .3) * 4 * k * (1 - k); };
  function lift(u) {                                                         // 上山一条、下山一条，钢索搁在柱顶滑轮上，缆椅从钢索上吊下来
    const x0 = LINE[0][0], c = mx(NB, PAL.sh3, .3), t2 = LINE[2], t1 = LINE[1];
    const rope = (a, b) => { for (const s of [2.4, -2.4]) for (let z = a; z < b - .01; z += 1) rod([x0 + s, ropeY(z) + .22, z], [x0 + s, ropeY(z + 1) + .22, z + 1], .028, mx(PAL.night2, PAL.sh2, .6), 2); };
    tower(t2[0], t2[1], t2[2], PAL.lampC, .2); rope(25, 47);
    for (const [z0, s] of [[38, 1], [31.5, -1], [30, 1]]) {
      const z = z0 + (s < 0 ? -2.4 : 1) * RIDE * (u - KEY), x = x0 + s * 2.4, y = ropeY(z) + .22, a = .1 * Math.sin(u * SWAY + z0), at = (dx, d) => [x + dx + d * Math.sin(a) * .7, y - d * Math.cos(a), z + d * Math.sin(a)];
      rod([x, y, z], at(0, 1.6), .035, c, 1.6); rod(at(-.8, 1.6), at(.8, 1.6), .04, c, 1.5); for (const q of [-.8, .8]) rod(at(q, 1.6), at(q, 2.5), .04, c, 1.5);
      rod(at(-.8, 2.1), at(.8, 2.1), .18, mx(NB, PAL.sh3, .12), 2); rod(at(-.85, 2.5), at(.85, 2.5), .06, mx(NB, PAL.sh1, .45), 2); const p = P3([x, y, z]); fC(p[0], p[1], Math.max(2, .09 * p[3]), c);
    }
    tower(t1[0], t1[1], t1[2], PAL.lampP, .45); rope(10, 25);
  }
  function towerLamp() {                                                     // 近处那根缆车柱半腰伸出一根短臂，挑着粉灯，朝雪道低着头
    const [x, z] = LINE[1], c = LAMP[1][2], y = hill(x, z) + 5.6, hd = [x - 1.15, y, z - .7], p = P3(hd), k = p[3] * 1.25, glow = (a, q, f) => { g.globalCompositeOperation = 'lighter'; glowAt(rgb(c), a, p[0], p[1] + .1 * k, q * k, q * k, f); g.globalCompositeOperation = 'source-over'; };
    glow(.55, 2.4, 2.4); rod([x, y + .15, z], hd, .06, mx(NB, c, .3), 3); rod([x, y - .7, z], [x - .7, y + .02, z - .4], .035, mx(NB, c, .2), 2);
    g.save(); g.translate(p[0], p[1]); g.rotate(.3); fE(0, .12 * k, .29 * k, .13 * k, mx(c, PAL.paper, .75)); fE(0, 0, .32 * k, .15 * k, mx(NB, c, .3)); fE(-.02 * k, -.07 * k, .25 * k, .09 * k, mx(PAL.sh1, PAL.sh2, .5)); g.restore(); glow(.45, .75, 1.8);
  }
  function lampPost(i) {                                                     // 灯杆立在光的外侧，灯头朝雪道低着
    if (i === 1) return;                                                     // 粉灯不立杆，装在缆车柱上，见 towerLamp
    const [lx, lz, c] = LAMP[i], z = lz + [.5, .5, 0][i], dir = i === 1 ? -1 : 1, x = lx - dir * [1.7, 3, 1.15][i], y0 = hill(x, z), y1 = lampAt(i)[1], hd = [x + dir * .55, y1, z - .1], p = P3(hd), k = p[3], glow = (a, r, f) => { g.globalCompositeOperation = 'lighter'; glowAt(rgb(c), a, p[0], p[1] + .08 * k, r * k, r * k, f); g.globalCompositeOperation = 'source-over'; };
    glow(.5, 2.3, 2.4); rod([x, y0 - .1, z], [x, y1 + .1, z], .065, mx(NB, c, .1), 2); rod([x, y1 + .05, z], hd, .045, NB, 2);
    g.save(); g.translate(p[0], p[1]); g.rotate(dir * .3); fE(0, .1 * k, .27 * k, .11 * k, mx(c, PAL.paper, .75)); fE(0, 0, .31 * k, .15 * k, mx(NB, c, .25)); fE(-.02 * k, -.07 * k, .25 * k, .1 * k, mx(PAL.sh2, PAL.night2, .25)); fE(-.05 * k, -.1 * k, .17 * k, .06 * k, PAL.sh1); g.restore(); glow(.38, .7, 1.8);
  }

  // ---- 镜头：坐着缆椅往前上方走 ----
  const RIDE = 1.1, BASE = 1.4, SL = 7 * Math.PI / 180, NUP = [0, Math.cos(SL), -Math.sin(SL)], ride = u => mul([0, Math.sin(SL), Math.cos(SL)], RIDE * (u - KEY));
  const V0 = keep('v', () => { const k = V3, v = view3({...VIEW}); V3 = k; return v; });
  // ======== 自己的腿和手：干净的大形状，只有亮、暗两档，边是利的，不起颗粒 ========
  // 直接按画面坐标画（透视照三维算过的那一版：脚远腿近，板尖交错）。存成左右两张透明图，每帧只各自轻轻晃
  // 光边：左边、上边朝着橙灯，右边朝着粉灯。先铺光的颜色，再把同一个形状挪开几个像素盖上本色，露出来的就是光边
  const TONE = (() => { const n = (c, k) => mx(c, PAL.night2, k); return {
    knee: [mx(mx(PAL.cloth, PAL.eve, .3), PAL.night2, .5), mx(PAL.clothSh, PAL.night2, .5)],      // 手底下的膝盖压暗一档，也不描亮边，让手自己站出来
    pants: [mx(PAL.cloth, PAL.eve, .42), mx(PAL.clothSh, PAL.night2, .5)], boot: [mx(mx(PAL.cloth2, PAL.eve, .35), PAL.night2, .15), mx(PAL.cloth, PAL.night2, .4)], glove: [mx(mx(PAL.cloth2, PAL.eve, .5), PAL.night2, .3), mx(PAL.cloth, PAL.night2, .5)],
    coat: [n(PAL.hero, .1), n(PAL.heroSh, .16)], ski: [mx(PAL.cloth, PAL.night2, .35), mx(PAL.clothSh, PAL.night2, .3)], steel: [n(PAL.sh1, .2), n(PAL.sh3, .25)], snow: [mx(PAL.sh1, PAL.sh2, .7), mx(PAL.sh3, PAL.eve, .5)], stripe: n(PAL.lampO, .3), warm: mx(PAL.lampO, PAL.cloth, .12), pink: mx(PAL.lampP, PAL.night2, .3)}; })();
  const soft = (pts, open) => {                                               // 过这些点的圆顺曲线
    const n = pts.length, q = new Path2D(), at = i => open ? pts[Math.max(0, Math.min(n - 1, i))] : pts[(i + n) % n]; q.moveTo(pts[0][0], pts[0][1]);
    for (let i = 0; i < (open ? n - 1 : n); i++) { const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2); q.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]); } if (!open) q.closePath(); return q;
  };
  // 一块料子：t 亮暗两色，dark 暗面的形状，folds 褶或分线 [点, 粗细]，warm、pink 两边光边挪多少
  function piece(pts, t, {dark = [], folds = [], warm, pink} = {}) {
    const q = soft(pts); g.save(); g.clip(q); g.fillStyle = t[0]; g.fill(q);
    const body = () => { g.fillStyle = t[0]; g.fill(q); g.fillStyle = t[1]; for (const d of dark) g.fill(soft(d)); };
    if (pink) { g.fillStyle = TONE.pink; g.fill(q); g.save(); g.translate(pink[0], pink[1]); g.clip(q); g.translate(-pink[0], -pink[1]); body(); g.restore(); } else body();
    if (warm) { const r = new Path2D(q); const o = new Path2D(); o.rect(-200, 800, 1500, 1400); o.addPath(r, new DOMMatrix([1, 0, 0, 1, warm[0], warm[1]])); g.fillStyle = TONE.warm; g.fill(o, 'evenodd'); }
    g.strokeStyle = t[1]; g.lineCap = 'round'; for (const [f, w] of folds) { g.lineWidth = w; g.stroke(soft(f, true)); } g.restore();
  }
  // 雪板：a 靴子那头的中点，b 板尖，w0、w1 两头的半宽。钢边是一圈亮线，两道橙条，两块雪
  function ski(a, b, w0, w1, snow) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], at = (k, v) => [a[0] + d[0] * l * k - d[1] * v, a[1] + d[1] * l * k + d[0] * v], hw = k => k < .84 ? lerp(w0, w1, k / .84) : w1 * Math.sqrt(Math.max(0, 1 - ((k - .84) / .16) ** 2));
    const shape = o => { const q = new Path2D(), n = 40; for (let i = 0; i <= n; i++) { const k = (1 - (1 - i / n) ** 2) * (1 - o / l), p = at(k, -Math.max(0, hw(k * l / (l - o)) - o)); i ? q.lineTo(p[0], p[1]) : q.moveTo(p[0], p[1]); } for (let i = n; i >= 0; i--) { const k = (1 - (1 - i / n) ** 2) * (1 - o / l), p = at(k, Math.max(0, hw(k * l / (l - o)) - o)); q.lineTo(p[0], p[1]); } q.closePath(); return q; };
    const edge = shape(0), face = shape(5); g.fillStyle = TONE.steel[0]; g.fill(edge); g.save(); g.clip(edge); g.strokeStyle = TONE.warm; g.lineWidth = 7; g.beginPath(); for (let i = 0; i <= 30; i++) { const k = .97 * i / 30, p = at(k, -hw(k)); g[i ? 'lineTo' : 'moveTo'](p[0], p[1]); } g.stroke(); g.restore();
    g.save(); g.clip(face); g.fillStyle = TONE.ski[0]; g.fill(face); g.fillStyle = TONE.ski[1]; fP([at(-.1, w0 * .35), at(1, w1 * .35), at(1, 90), at(-.1, 90)], TONE.ski[1]);
    const bar = (k0, k1) => fP([at(k0, -90), at(k1, -90), at(k1, 90), at(k0, 90)], TONE.stripe); bar(.44, .5); bar(.525, .545);
    const LUMP = [[[0, -1.1], [.05, -.35], [.02, .2], [.14, .62], [.3, 1.15], [.72, 1.1], [.9, .62], [.84, .2], [1, -.3], [.9, -1.1], [.5, -1.2]], [[.1, -1.1], [0, -.5], [.16, .05], [.08, .5], [.2, 1.1], [.6, 1.2], [.82, .8], [1, .3], [.86, -.1], [.8, -.6], [.6, -1.15]]];
    for (const [k0, k1, v] of snow) { const lump = o => soft(LUMP[v].map(([k, y]) => { const e = lerp(k0, k1, k), p = at(e, y * (hw(Math.min(.86, e)) - 7)); return [p[0] + o[0], p[1] + o[1]]; })); g.fillStyle = TONE.snow[1]; g.fill(lump([0, 0])); g.fillStyle = TONE.snow[0]; g.fill(lump([-9, -7])); }                // 两档：亮面往灯那边挪一点，露出来的就是厚度
    g.restore();
  }
  // 图里不透明的地方切成几条贴身的块，每帧只贴这些；多看几行，转起来也不缺角
  const boxes = c => { const w = c.width, h = c.height, d = c.getContext('2d').getImageData(0, 0, w, h).data, o = []; for (let y = 0; y < h; y += 80) { let a = w, b = -1; for (let j = Math.max(0, y - 20); j < Math.min(h, y + 100); j++) for (let i = 0; i < w; i++) if (d[(j * w + i) * 4 + 3]) { if (i < a) a = i; if (i > b) b = i; } if (b >= 0) o.push([Math.max(0, a - 2), y, Math.min(w, b + 3) - Math.max(0, a - 2), Math.min(h - y, 80)]); } return o; };
  // 按当前的转法贴一张图：用图案填屏幕上横平竖直的格子，比转着贴图快三倍。格子之间不重叠
  function stamp(q, how) {
    const pt = q.pt || (q.pt = g.createPattern(q.c, 'no-repeat')), M = g.getTransform(), S = M.translate(q.x, q.y); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); pt.setTransform(S); g.fillStyle = pt;
    for (const [x, y, w, h] of q.box) { const c = [[x, y], [x + w, y], [x, y + h], [x + w, y + h]].map(([X, Y]) => S.a * X + S.c * Y + S.e), y0 = Math.round(S.d * y + S.f), y1 = Math.round(S.d * (y + h) + S.f), a = Math.max(0, Math.floor(Math.min(...c)) - 2), b = Math.min(W, Math.ceil(Math.max(...c)) + 2); if (y0 >= H || b <= a) continue; if (!how) { g.fillRect(a, y0, b - a, Math.min(H, y1) - y0); continue; } for (let k = y0; k < Math.min(H, y1); k += 10) { const e = how(k + 5); if (e > .02) { g.globalAlpha = e; g.fillRect(a, k, b - a, Math.min(10, y1 - k, H - k)); } } } g.restore();
  }
  const bakeLeg = name => keep('leg' + name, () => {
    const c = document.createElement('canvas'), X = name === 'L' ? -60 : 690, Y = 1030, w = name === 'L' ? 840 : 450; c.width = w; c.height = 960; const g0 = g; g = c.getContext('2d'); g.translate(-X, -Y);
    try {
      if (name === 'R') {
        ski([872, 1570], [734, 1050], 37, 40, [[.62, .9, 0], [.12, .36, 1]]);
        piece([[836, 1516], [900, 1506], [914, 1572], [848, 1582]], TONE.boot);
        piece([[842, 1640], [840, 1594], [868, 1560], [916, 1556], [954, 1592], [972, 1660], [970, 1720], [856, 1730]], TONE.boot, {dark: [[[930, 1545], [918, 1610], [926, 1740], [1000, 1740], [1000, 1580]]], warm: [9, -1]});
        piece([[830, 1616], [890, 1592], [958, 1598], [966, 1630], [894, 1626], [838, 1652]], TONE.steel, {dark: [[[930, 1580], [930, 1650], [990, 1650], [990, 1580]]]});
        piece([[822, 1740], [842, 1690], [896, 1660], [966, 1660], [1030, 1700], [1130, 1770], [1140, 2000], [846, 2000], [816, 1880], [810, 1800]], TONE.pants, {warm: [17, 0], pink: [-9, 9], dark: [[[985, 1640], [1000, 1760], [968, 1860], [985, 2010], [1160, 2010], [1160, 1740]]], folds: [[[[836, 1760], [890, 1732], [960, 1738]], 9], [[[832, 1852], [900, 1816], [968, 1822]], 11]]});
      } else {
        ski([600, 1610], [748, 1140], 36, 39, [[.6, .8, 1], [.16, .34, 0]]);
        piece([[566, 1562], [630, 1580], [616, 1640], [550, 1622]], TONE.boot);
        piece([[508, 1690], [520, 1642], [556, 1608], [604, 1610], [634, 1650], [634, 1720], [612, 1770], [510, 1760]], TONE.boot, {dark: [[[612, 1600], [588, 1660], [586, 1770], [660, 1770], [660, 1620]]], warm: [8, -1]});
        piece([[502, 1664], [560, 1640], [624, 1672], [620, 1704], [558, 1676], [504, 1698]], TONE.steel, {dark: [[[592, 1630], [588, 1710], [650, 1710], [650, 1640]]]});
        piece([[322, 1790], [344, 1722], [396, 1678], [470, 1662], [552, 1680], [622, 1726], [654, 1800], [660, 1880], [640, 2000], [240, 2000], [286, 1900]], TONE.knee, {pink: [-8, 0], dark: [[[596, 1690], [606, 1800], [580, 1900], [590, 2010], [700, 2010], [700, 1740]]], folds: [[[[556, 1768], [596, 1764], [622, 1786]], 8], [[[570, 1880], [606, 1866], [640, 1880]], 9]]});
        // 左边的袖子，从左下角伸过来，到手腕为止；袖口那一圈和手套画在一起
        piece([[-90, 1846], [0, 1782], [110, 1744], [214, 1744], [286, 1782], [338, 1828], [384, 1880], [410, 1950], [400, 2010], [-90, 2010]], TONE.coat, {dark: [[[-90, 1930], [40, 1880], [160, 1866], [280, 1884], [400, 1900], [420, 2020], [-90, 2020]]], folds: [[[[96, 1752], [128, 1800], [134, 1868]], 7], [[[206, 1752], [226, 1790], [226, 1836]], 6]], warm: [6, 9]});
      }
    } finally { g = g0; } return {c, x: X, y: Y, box: boxes(c)};
  });
  // 左手单独存：手背朝上，四指顺着大腿往前搭在膝盖上，拇指在右边（靠身体中线）。h 是抓紧膝盖的程度，t 是食指抬起多高，都分成九档
  // 手自己的坐标：x 往拇指那边，y 往指尖，原点在手腕
  const bakeHand = (m, n) => keep(`hand${m}_${n}`, () => {
    const h = m / 8, t = n / 8, c = document.createElement('canvas'), X = 250, Y = 1610; c.width = 400; c.height = 350; const g0 = g; g = c.getContext('2d'); g.translate(-X, -Y);
    const A = 42 * Math.PI / 180, K = 1.14, to = ([x, y]) => [366 + K * (x * Math.cos(A) + y * Math.sin(A)), 1862 + K * (x * Math.sin(A) - y * Math.cos(A))];
    // 一根指头：根在 b，三节，各自的长度和朝向（度，0 是往前，正的往拇指歪），w 是根和尖的半宽。关节处略鼓
    const digit = (b, bones, w, o) => {
      const P = [b]; let p = b; for (const [l, a] of bones) { const q = a * Math.PI / 180; p = [p[0] + l * Math.sin(q), p[1] + l * Math.cos(q)]; P.push(p); } const N = P.length - 1, L = [], R = [];
      P.forEach((q, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(N, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], k = lerp(w[0], w[1], i / N) * (i === 1 ? 1.05 : 1); L.push([q[0] - d[1] * k, q[1] + d[0] * k]); R.push([q[0] + d[1] * k, q[1] - d[0] * k]); if (i === N) L.push([q[0] - d[1] * k * .62 + d[0] * k * .82, q[1] + d[0] * k * .62 + d[1] * k * .82], [q[0] + d[1] * k * .62 + d[0] * k * .82, q[1] - d[0] * k * .62 + d[1] * k * .82]); });
      const off = (v, e) => v.map(([x, y]) => [x + e, y]);
      piece([...L, ...R.reverse()].map(to), TONE.glove, {dark: [[...off(P, w[0] * .42), ...off(P, w[0] * 2).reverse()].map(to)], ...o});
    };
    try {
      const rim = {warm: [5, 6]}, c2 = 1 - .16 * h;
      // 小指、无名指、中指、食指：长短不一，扇形散开一点，指尖往下弯着扣住膝盖
      digit([-50, 82], [[30 * c2, -17], [25 * c2, -8 + 8 * h], [17, 4 + 14 * h]], [19, 15], rim);
      digit([-19, 96], [[42 * c2, -7], [34 * c2, -2 + 6 * h], [21, 6 + 10 * h]], [21, 17], rim);
      digit([15, 100], [[47 * c2, 2], [38 * c2, 5 + 2 * h], [23, 9 + 4 * h]], [22, 17.5], rim);
      if (t) { g.globalAlpha = .55; g.fillStyle = PAL.night; g.fill(soft([[40, 90], [64, 84], [84, 130], [92, 182], [76, 192], [58, 150]].map(([x, y]) => to([x + 12 * t, y - 5 * t])))); g.globalAlpha = 1; }      // 抬起来时底下露出影子
      digit([48, 92], [[41 * c2 * (1 - .06 * t), 11 + 5 * t], [33 * c2 * (1 - .2 * t), 10 + 8 * t], [21 * (1 - .15 * t), 8 + 12 * t]], [21 + 2 * t, 17 + 5 * t], {warm: [5, 6 + 3 * t]});
      // 拇指从掌根侧面长出来，两节，往前斜着贴在大腿内侧
      digit([40, 34], [[54, 46 - 8 * h], [40, 26 - 10 * h], [20, 8 - 10 * h]], [25, 18], {warm: [3, 6], pink: [-5, -4], dark: [[[62, -20], [96, 30], [122, 70], [134, 130], [180, 120], [160, -30]].map(to)]});
      // 手背盖住各指的根
      const back = [[-52, 0], [-62, 34], [-70, 76], [-58, 102], [-36, 112], [-18, 118], [2, 122], [20, 122], [40, 118], [62, 106], [70, 86], [66, 62], [60, 36], [50, 0]];
      piece(back.map(to), TONE.glove, {warm: [7, 5], dark: [[[30, -20], [40, 8], [56, 40], [62, 70], [62, 100], [110, 100], [110, -20]].map(to)], folds: [[[[-36, 108], [-33, 92], [-31, 80]].map(to), 6], [[[0, 118], [0, 100], [-1, 86]].map(to), 6], [[[33, 116], [31, 98], [29, 84]].map(to), 6]]});
      // 黄袖口：一圈箍在手腕上
      piece([[-58, -26], [-64, -8], [-60, 14], [-30, 24], [6, 26], [42, 20], [62, 8], [66, -14], [58, -34], [20, -26], [-24, -22]].map(to), TONE.coat, {warm: [5, 6], dark: [[[30, -60], [36, 0], [44, 50], [100, 50], [100, -60]].map(to)]});
    } finally { g = g0; } return {c, x: X, y: Y, box: boxes(c)};
  });
  // 扫过来的灯光：把整张图另存一份染了灯色的，按横条贴，每条多浓看光带走到哪。亮的地方染得多，暗的地方染得少，两档还是两档
  const litOf = (k, q, c, warm) => keep('lit' + k, () => {
    const e = document.createElement('canvas'), w = e.width = q.c.width, h = e.height = q.c.height, x = e.getContext('2d'); x.drawImage(q.c, 0, 0);
    if (warm) { const im = x.getImageData(0, 0, w, h), d = im.data, L = rgb(c); for (let i = 0; i < d.length; i += 4) { if (!d[i + 3]) continue; const m = Math.max(d[i], d[i + 1], d[i + 2]), a = .16 + .84 * sst(92, 128, m); for (let n = 0; n < 3; n++) { const v = d[i + n], o = 255 - (255 - v * [1, .8, .58][n]) * (1 - L[n] / 255 * [.8, .42, .3][n]); d[i + n] = v + (o - v) * a; } } x.putImageData(im, 0, 0); }      // 橙光只落在亮面上，暗面留着蓝，冷暖才分得开
    else { for (const [op, k, col] of [['overlay', .75, c], ['screen', .34, c], ['multiply', .4, mx(c, PAL.paper, .25)]]) { x.globalCompositeOperation = op; x.globalAlpha = k; x.fillStyle = col; x.fillRect(0, 0, w, h); } x.globalAlpha = 1; x.globalCompositeOperation = 'destination-in'; x.drawImage(q.c, 0, 0); }
    return {c: e, x: q.x, y: q.y, box: q.box}; });
  // 光带从板尖走到手上：粉的在 0.2 到 2.1 秒，橙的在 2.6 秒以后，走到手上就慢慢留住。返回画面高度 y 处的浓淡
  const beam = (y0, y1, a, b) => y => sst(y0 - 420, y0, y) * (1 - sst(y1, y1 + 420, y)) * lerp(a, b, clamp((y - 1040) / 880));
  const pinkAt = u => { const c = lerp(760, 2500, sst(-.2, 2.3, u) * .5 + clamp(u / 2.3) * .5); return u > 2.35 ? null : beam(c - 60, c + 60, .85, .85); };
  const warmAt = u => { if (u < 2.55) return null; const f = lerp(760, 2100, sst(2.4, 4.3, u) * .5 + clamp((u - 2.5) / 2) * .5); return beam(f - 520, f, .75, .66); };
  const KNEE = {L: [500, 1900], R: [930, 1900]};
  // 板尖碰一下：先各自让开一点，再合上，弹开，几下就停。CLACK 是碰上的那一刻
  const CLACK = 3.3, DROP = CLACK + .05;
  const knock = u => { const a = u - CLACK; return a < -.5 ? 0 : a < 0 ? (k => -.55 * Math.sin(Math.PI * Math.min(1, k * 1.25)) * (k < .8 ? 1 : 0) + 1.25 * sst(.72, 1, k))((a + .5) / .5) : 1.25 * Math.exp(-a * 4.6) * Math.cos(a * 15); };
  const grip = u => sst(CLACK - .02, CLACK + .16, u) * (1 - sst(CLACK + .45, CLACK + 1.15, u));
  // 等着的时候食指在膝盖上敲三下
  const tap = u => { let k = 0; for (const a of [1.05, 1.37, 1.69]) { const e = (u - a) / .3; if (e > 0 && e < 1) k = Math.max(k, e < .6 ? sst(0, .6, e) : 1 - sst(.6, 1, e)); } return k; };
  const swing = (n, u) => { const sd = n === 'L' ? 1 : -1; return [(.62 * Math.sin(u * SWAY + (sd > 0 ? .3 : 0)) + sd * knock(u)) * Math.PI / 180, 3.5 * Math.sin(u * SWAY + 1.2)]; };
  function legs(u) {
    const pk = pinkAt(u), wm = warmAt(u), lay = (k, q) => { stamp(q); if (pk) stamp(litOf(k + 'p', q, PAL.lampP), pk); if (wm) stamp(litOf(k + 'o', q, PAL.lampO, 1), wm); };
    for (const n of ['L', 'R']) {
      const q = bakeLeg(n), k = KNEE[n], [a, dy] = swing(n, u); g.save(); g.translate(k[0], k[1]); g.rotate(a); g.translate(-k[0], -k[1] + dy); if (n === 'L') lump(u); lay(n, q); g.restore();
      if (n === 'L') { const hm = Math.round(grip(u) * 8), ht = Math.round(tap(u) * 8), m = bakeHand(hm, ht); g.save(); g.translate(k[0], k[1]); g.rotate(a * .35); g.translate(-k[0], -k[1] + dy); lay(`H${hm}_${ht}`, m); g.restore(); }
    }
  }
  // 左板尖外侧挂着的一小块雪。碰一下就松了，按重力往下掉，越掉越小，从手套后面掉出去。落点在正脚下，画面里看不到
  const BIT = [698, 1186], DEEP = 1.72;
  const clod = (x, y, r, a, k = 0) => { g.save(); g.translate(x, y); g.rotate(a); const q = k => soft([[-1, -.1], [-.55, -.75], [.1, -.68], [.75, -.8], [1, 0], [.5, .72], [-.2, .6], [-.75, .8]].map(([X, Y]) => [X * r * k, Y * r * k])); g.fillStyle = mx(TONE.snow[1], mx(PAL.lampO, PAL.night2, .5), k); g.fill(q(1)); g.translate(-r * .2, -r * .18); g.fillStyle = mx(mx(TONE.snow[0], PAL.lampO, .18), mx(PAL.lampO, PAL.paper, .7), k); g.fill(q(.78)); g.restore(); };
  function lump(u) { if (u < DROP) clod(BIT[0], BIT[1], 18, .3); }
  const fall0 = keep('fall0', () => { const V = {...V0, eye: add(EYE, ride(DROP))}, k = KNEE.L, [a, dy] = swing('L', DROP), X = BIT[0] - k[0], Y = BIT[1] - k[1] + dy, sx = k[0] + X * Math.cos(a) - Y * Math.sin(a), sy = k[1] + X * Math.sin(a) + Y * Math.cos(a), z = DEEP; return add(V.eye, add(mul(V.f, z), add(mul(V.r, (sx - W / 2) / V.F * z), mul(V.u, (H / 2 - sy) / V.F * z)))); });
  function falling(u) {
    const t = u - DROP; if (t < 0 || t > 1.4) return; const vel = [-1, -.67, 1.35 + RIDE], G = 9.8, at = (b, i) => [fall0[0] + (vel[0] + (rnd(i, 41) - .5) * .5 * (i ? 1 : 0)) * b, fall0[1] + (vel[1] + (i ? rnd(i, 42) * .9 : 0)) * b - G / 2 * b * b, fall0[2] + (vel[2] + (rnd(i, 43) - .5) * .6 * (i ? 1 : 0)) * b];
    for (let i = 6; i >= 0; i--) {
      const w = at(t, i), gy = hill(w[0], w[2]), r = i ? .004 + .007 * rnd(i, 44) : .025; if (w[1] > gy) { const p = P3(w); if (p[2] > .5) clod(p[0], p[1], Math.max(1.6, r * p[3]), .3 + t * (i % 2 ? 5 : -3.2), .9 * sst(0, .35, t)); }
    }
  }

  // ---- 半空里的细雪：在三维里飘，靠近哪盏灯就染上哪盏灯的颜色，离灯远的几乎看不见 ----
  const dot1 = c => keep('dot' + c, () => { const k = document.createElement('canvas'); k.width = k.height = 32; const x = k.getContext('2d'), q = x.createRadialGradient(16, 16, 3, 16, 16, 15), r = rgb(c).join(','); q.addColorStop(0, `rgba(${r},1)`); q.addColorStop(.55, `rgba(${r},.8)`); q.addColorStop(1, `rgba(${r},0)`); x.fillStyle = q; x.fillRect(0, 0, 32, 32); return k; });
  function flurry(u) {                                                       // 灯边的细雪：落一趟要几秒，头尾淡进淡出，转回去看不出来
    for (let i = 0; i < 560; i++) {
      const l = i % 3, [lx, lz, c, up] = LAMP[l], r = 5.5 * Math.sqrt(rnd(i, 2)), a = rnd(i, 3) * TAU, hh = up + 1.6, f = fract(rnd(i, 4) + u * (.11 + .05 * rnd(i, 5))), y = (1 - f) * hh, X = lx + Math.cos(a) * r + .35 * Math.sin(u * 1.3 + i), Z = lz + Math.sin(a) * r, p = P3([X, hill(lx, lz) + (Z - lz) * .12 + y, Z]); if (p[2] < 1) continue;
      const dd = Math.hypot(X - lx, y - up, Z - lz), e = clamp(1.25 - dd / 5.5) * (y > up + .3 ? .35 : 1) * clamp(f * 9) * clamp((1 - f) * 9); if (e < .03) continue; disc(i % 5 ? PAL.paper : c, p[0], p[1], .82 * Math.max(2, (.022 + .03 * rnd(i, 6)) * p[3]), e * .85);
    }
    g.globalAlpha = 1;
  }
  // 眼前的雪：离得近，所以大、快、虚，稀稀拉拉几片，跟着缆椅往后退
  function near(u) {
    for (let i = 0; i < 20; i++) {
      const z = 1.6 + 3.4 * rnd(i, 61), f = fract(rnd(i, 62) + u * (.85 + .3 * rnd(i, 63)) / (z * 1.35)), k = V0.F / z, x = (rnd(i, 64) - .5) * 1300 + W / 2 + 26 * Math.sin(u * 1.1 + i * 2.1) + (rnd(i, 64) - .5) * 160 * f, y = -40 + f * (H + 80), r = .0085 * k * (.7 + .6 * rnd(i, 65)); g.globalAlpha = .38 * clamp(f * 8); g.drawImage(dot1(mx(PAL.sh1, y > 900 && x < 600 ? PAL.lampO : PAL.lampP, .25)), x - r, y - r, r * 2, r * 2);
    }
    g.globalAlpha = 1;
  }
  // 板边甩出来的雪：只在急弯里甩，一直甩向弯的外侧（人的右手边）。每一粒的出生时刻、位置、速度只算一次
  // 粗的按抛物线落；细的被空气拖住，升起来就慢下来，在光里飘着往下落。朝灯那面橙，近板处奶白
  const GRAIN = [mx(PAL.lampO, PAL.paper, .9), mx(PAL.lampO, PAL.paper, .6), mx(PAL.lampO, PAL.paper, .25), PAL.lampO, mx(mx(PAL.lampO, PAL.night2, .28), PAL.lampP, .15)], GSH = mx(PAL.lampO, PAL.night2, .42);
  const CUTS = [2, 3], bite = b => sst(CUTS[0], 2.25, b) * (1 - sst(2.66, CUTS[1], b));
  const FLAT = keep('flat', () => { const x = -3, z = 9.6, h = hill(x, z), a = (hill(x + 1, z) - hill(x - 1, z)) / 2, b = (hill(x, z + 1) - hill(x, z - 1)) / 2; return (X, Z) => h + (X - x) * a + (Z - z) * b; });
  const SPRAY = keep('spray', () => { const o = []; for (let i = 0; i < 3600; i++) {
    const b = CUTS[0] + (CUTS[1] - CUTS[0]) * rnd(i, 21); if (rnd(i, 22) > bite(b)) continue; const e = trackAt(RUN, runAt(b)), ox = e.dz, oz = -e.dx, l = rnd(i, 23) * 1.5 - .75, sheet = .5 + .5 * Math.sin(l * 9 + 2 * Math.floor(rnd(i, 30) * 3)), dust = rnd(i, 33) < .42;
    const sp = (1.4 + 4 * rnd(i, 24) ** 1.1) * (.75 + .35 * sheet), vy = (dust ? 2 + 2.6 * rnd(i, 25) : .8 + 1.7 * rnd(i, 25)) * (.7 + .5 * sheet), back = .9 + .9 * rnd(i, 26);
    o.push({b, dust, x: e.x + e.dx * l + ox * .16, z: e.z + e.dz * l + oz * .16, y: FLAT(e.x, e.z) + .05, vx: ox * sp + e.dx * back, vz: oz * sp + e.dz * back, vy, big: rnd(i, 27), q: rnd(i, 28) * .7, sp, low: rnd(i, 29) < .2, n: o.length, life: dust ? 2 + 1.1 * rnd(i, 34) : 9}); } return o; });
  const DRAG = 3.2, SINK = .26, posAt = (d, a) => { if (!d.dust) return [d.x + d.vx * a, d.y + d.vy * a - 4.9 * a * a, d.z + d.vz * a]; const m = (1 - Math.exp(-DRAG * a)) / DRAG; return [d.x + d.vx * m, d.y + d.vy * m - SINK * (a - m), d.z + d.vz * m]; };
  const disc = (c, x, y, r, a) => { g.globalAlpha = a; g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };      // 小圆点直接画，比贴图快一倍
  function edgeSnow(u) {
    if (u < CUTS[0] || u > 5.2) return; const D = [], blob = (c, x, y, rx, ry, a) => { g.globalAlpha = a; g.drawImage(c, x - rx, y - ry, rx * 2, ry * 2); }, S = GRAIN.map(dot1), sh = dot1(GSH);
    for (const d of SPRAY) { const a = u - d.b; if (a <= 0 || a > d.life) continue; const w = posAt(d, a), gy = FLAT(w[0], w[2]), up = w[1] - gy; if (up < .01) continue; const p = P3(w), far = Math.min(1, d.sp * a / 1.8), q = d.q + far * .75, c = d.dust ? (d.q < .42 ? 0 : 1) : up < .12 && d.low ? 4 : q < .45 ? 0 : q < .75 ? 1 : q < 1.05 ? 2 : 3; D.push([p, p[3], d, c, a]); if (d.n % 5 === 0 && !d.dust) { const h = P3([w[0] + .5 * up, gy + .01, w[2] - .15]); blob(sh, h[0], h[1], .075 * p[3], .035 * p[3], .3); } }
    for (const [p, k, d, c, a] of D) if (d.n % 9 === 0 && a < .7) { const f = a / .7; blob(S[Math.min(2, c)], p[0], p[1], (.08 + .14 * f) * k, (.055 + .08 * f) * k, .34 * (1 - f)); }      // 细得看不清的雪雾
    const line = GRAIN.map(() => new Path2D());
    for (const [p, k, d, c, a] of D) {
      if (d.dust) { const r = Math.max(1.5, (.013 + .02 * d.big ** 2) * k); disc(GRAIN[c], p[0], p[1], r * .92, .85 * clamp((d.life - a) / .7)); continue; }
      const r = Math.max(1.3, (.011 + .03 * d.big ** 6) * (1.15 - Math.min(1, a / .62) * .4) * k); if (d.n % 5) { disc(GRAIN[c], p[0], p[1], r * .92, .95); continue; }
      const o = P3(posAt(d, Math.max(0, a - .02))), m = Math.hypot(p[0] - o[0], p[1] - o[1]) || 1, t = Math.min(m, r * 4) / m; line[c].moveTo(p[0], p[1]); line[c].lineTo(p[0] + (o[0] - p[0]) * t, p[1] + (o[1] - p[1]) * t);
    }
    g.globalAlpha = .8; g.lineWidth = 2; g.lineCap = 'round'; line.forEach((q, c) => { g.strokeStyle = GRAIN[c]; g.stroke(q); }); g.globalAlpha = 1;
  }
  // 远处的两个人：各自一个小弯，时间错开，都比近处的慢、小
  const FAR = [{path: [[-1.2, 37], [-3.9, 33.4], [-4.3, 30.6], [-2.6, 28], [.4, 26.4]], from: .04, v: .15, who: 'skierB', turn: 1.1, sd: 1, lamp: PAL.lampC, k: .16}, {path: [[-1.5, 45], [1.4, 42.2], [2.2, 39.6], [.8, 37], [-1.6, 35]], from: .1, v: .1, who: 'skierA', turn: 3.6, sd: -1, lamp: PAL.night2, k: .45}];
  const bump = (u, a, b, c, d) => sst(a, b, u) * (1 - sst(c, d, u));

  // ---- 雪地：在 BASE 那一刻的位置烘焙一张，四周多留一圈；每帧按坡面推近 ----
  // 镜头沿着坡走，坡上的点只会离开地平线往外散，和地平线平行的一条里，放大多少是一样的。所以把图转到地平线放平，一条一条地画
  const OUT = 1.42, GND = keep('gnd', () => { const n = NUP, a = Math.atan2(-dot(n, V0.r), dot(n, V0.u)), c = Math.cos(a), k = Math.sin(a), r = add(mul(V0.r, c), mul(V0.u, k)), up = sub(mul(V0.u, c), mul(V0.r, k)), eye = add(EYE, ride(BASE)); return {a, r, u: up, eye, view: {eye, f: V0.f, r, u: up, F: V0.F / OUT, fov: V0.fov}, h: dot(sub(eye, [0, hill(-2, 11) - 11 * Math.tan(SL), 0]), n)}; });
  const snowMap = () => bakeSnow('s2', {view: GND.view, out: OUT, height: hill, sun: SUN, colors: C, lights, contrast: 1.25, scale: 1 / 3, haze: [mx(PAL.night, PAL.night2, .5), 24, 60, .8], casters: TREES.map(([k, x, z, h]) => ({tree: k, x, z, h})), tracks: OLD});
  function ground(u) {                                                       // 屏幕上每一横条各算一个仿射，用图案填进整数格子里：没有接缝，也不用转着贴图
    const im = snowMap(), cw = im.width, ch = im.height, F = V0.F, T = sub(ride(u), ride(BASE)), G = GND, ca = Math.cos(G.a), sa = Math.sin(G.a), pt = keep('pt', () => g.createPattern(im, 'no-repeat'));
    const f = V0.f, r = G.r, q = G.u, Tz = dot(T, f), Tx = dot(T, r), Ty = dot(T, q), nf = dot(NUP, f), nr = dot(NUP, r), nq = dot(NUP, q);
    const src = (x, y) => { const X = x - W / 2, Y = y - H / 2, a = (X * ca - Y * sa) / F, b = -(X * sa + Y * ca) / F, den = -(nf + a * nr + b * nq), t = den > G.h / 400 ? G.h / den : 400, z = t + Tz; return [cw / 2 + F * (a * t + Tx) / z, ch / 2 - F * (b * t + Ty) / z]; };
    g.save(); g.imageSmoothingEnabled = false; const N = 96, Y0 = 60; for (let i = 0; i < N; i++) {
      const y0 = Math.round(Y0 + (H - Y0) * i / N), y1 = Math.round(Y0 + (H - Y0) * (i + 1) / N), ym = (y0 + y1) / 2, l = src(W * .2, ym), m = src(W * .8, ym), t = src(W / 2, y0), b = src(W / 2, y1), ex = W * .6, ey = y1 - y0, A = (m[0] - l[0]) / ex, B = (m[1] - l[1]) / ex, C2 = (b[0] - t[0]) / ey, D = (b[1] - t[1]) / ey;
      pt.setTransform(new DOMMatrix([A, B, C2, D, t[0] - A * W / 2 - C2 * y0, t[1] - B * W / 2 - D * y0]).inverse()); g.fillStyle = pt; g.fillRect(0, y0, W, ey);
    } g.restore();
  }
  const skyBg = () => keep('sky', () => { const c = document.createElement('canvas'); c.width = 4; c.height = 560; const x = c.getContext('2d'), q = x.createLinearGradient(0, 0, 0, 520); q.addColorStop(0, mx(PAL.night, '#000000', .25)); q.addColorStop(1, mx(PAL.night, PAL.night2, .75)); x.fillStyle = q; x.fillRect(0, 0, 4, 560); return c; });
  // 镜头往前走，橙光会漫到最下面白字的位置：靠近脚下的雪跟着暗一点，字才读得清
  const dusk = () => keep('dusk', () => { const c = document.createElement('canvas'); c.width = 4; c.height = 480; const x = c.getContext('2d'), q = x.createLinearGradient(0, 0, 0, 480), n = rgb(PAL.night2).join(','); q.addColorStop(0, `rgba(${n},0)`); q.addColorStop(.33, `rgba(${n},.36)`); q.addColorStop(1, `rgba(${n},.45)`); x.fillStyle = q; x.fillRect(0, 0, 4, 480); return c; });

  // 滑的人：先直着冲下来，往右收一下，再整个人倒进左弯，起身，顺势往左出画
  const lean = u => -.45 * bump(u, 1.2, 1.7, 1.85, 2.12) + .8 * bump(u, 1.98, 2.5, 2.62, 3.1) - .5 * bump(u, 3, 3.45, 4.6, 5);
  const poseAt = u => { const l = lean(u), low = .5 * (1 - sst(1.9, 2.35, u)) + .42 * sst(2.6, 3, u); return mixPose(mixPose('stand', 'tuck', low), l > 0 ? 'carveL' : 'carveR', Math.abs(l)); };
  function trim(m) {                                                         // 用最简画法省时间，板头的灰色和杖尖自己补上
    if (!m || m.px < 50) return; const J = m.J, c = mx(J.who.board[1], PAL.clothSh, .5);
    for (const k of ['L', 'R']) {
      const q = J.side[k], f = q.foot, at = (x, y, z) => add(q.ank, add(mul(f.r, x * J.S), add(mul(f.u, (y - .105) * J.S), mul(f.f, (z + .02) * J.S)))), l = [], r = [];
      for (let i = 0; i <= 8; i++) { const z = lerp(.4, .86, 1 - (1 - i / 8) ** 1.5), up = Math.max(0, (z - .62) / .24) ** 2 * .1, w = .044 * Math.sqrt(Math.max(.06, 1 - Math.max(0, (z - .78) / .08) ** 2)); l.push(at(-w, up, z)); r.push(at(w, up, z)); }
      const o = [...l, ...r.reverse()].map(P3); if (o.every(p => p[2] > .3)) fP(o.map(p => p.slice(0, 2)), c);
    }
    for (const k of ['L', 'R']) { const q = J.side[k]; if (!q.pole) continue; const a = add(q.grip, mul(q.pole, .92 * J.S)), e = norm(cross(q.pole, [1, .2, .3])), f = cross(q.pole, e), w = P3(a), hp = P3(J.hip); if (w[2] > hp[2] && Math.hypot(w[0] - hp[0], w[1] - hp[1]) < .5 * hp[3]) continue; fP(Array.from({length: 10}, (_, i) => P3(add(a, add(mul(e, .042 * Math.cos(i / 10 * TAU)), mul(f, .042 * Math.sin(i / 10 * TAU))))).slice(0, 2)), PAL.night); }
  }
  function skier(u) {
    const q = trackAt(RUN, runAt(u)), at = [q.x, hill(q.x, q.z), q.z], toL = sub([LAMP[0][0], hill(LAMP[0][0], LAMP[0][1]) + 1.2, LAMP[0][1]], at), d0 = Math.hypot(toL[0], toL[2]), d1 = Math.hypot(LAMP[1][0] - at[0], LAMP[1][1] - at[2]), o0 = clamp(1.5 - d0 / 7), p0 = clamp(1.3 - d1 / 5.5);
    const c = P3([at[0], at[1] + .8, at[2]]); if (u < .5 || u > 3.4 && c[0] < -240) return edgeSnow(u);
    const o = {pose: poseAt(u), who: 'skierA', lod: 2, at, up: upAt(q.x, q.z), face: Math.atan2(q.dx, q.dz), sun: norm(toL), height: hill, tone: {lit: PAL.clothSh, k: .55, shade: PAL.night, s: .5}};
    if (o0 > .02) {                                                          // 影子：画在四分之一大的小图上再放大贴回来，边就软了，也省时间
      const sh = personShadow(o).path, l = Math.min(5, 1.9 * d0 / Math.max(.4, toL[1])), e = P3([at[0] - toL[0] / d0 * l, at[1], at[2] - toL[2] / d0 * l]), f = P3(at), m = .75 * Math.max(f[3], e[3]), x0 = Math.max(0, Math.floor(Math.min(e[0], f[0]) - m)), y0 = Math.max(0, Math.floor(Math.min(e[1], f[1]) - m)), w = Math.ceil((Math.min(W, Math.max(e[0], f[0]) + m) - x0) / 4), h = Math.ceil((Math.min(H, Math.max(e[1], f[1]) + m) - y0) / 4);
      if (w > 0 && h > 0) { const q = keep('shade', () => { const e = document.createElement('canvas'); e.width = W / 4 + 2; e.height = H / 4 + 2; return e; }), x = q.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, w + 2, h + 2); x.setTransform(.25, 0, 0, .25, -x0 / 4, -y0 / 4); x.fillStyle = mx(PAL.night2, PAL.lampO, .08); x.fill(sh); g.globalAlpha = .9 * o0; g.drawImage(q, 0, 0, w, h, x0, y0, w * 4, h * 4); g.globalAlpha = 1; }
    }
    edgeSnow(u);
    // 人只画一遍；朝灯那边的光边是同一个剪影染上灯色、挪开 3 像素垫在底下，用画布自带的投影（不模糊）一次画完
    const R = Math.min(320, Math.ceil(c[3] * 1.5)), X = Math.round(c[0] - R), Y = Math.round(c[1] - R), n = R * 2, a = keep('body', () => { const e = document.createElement('canvas'); e.width = e.height = 640; return e; }), ax = a.getContext('2d'), g0 = g; ax.setTransform(1, 0, 0, 1, 0, 0); ax.globalAlpha = 1; ax.globalCompositeOperation = 'source-over'; ax.clearRect(0, 0, n, n);
    ax.translate(-X, -Y); g = ax; try { trim(drawPerson(o)); } finally { g = g0; }
    const rim = Math.max(o0, p0); g.save(); if (rim > .02) { g.shadowColor = `rgba(${rgb(o0 >= p0 ? PAL.lampO : PAL.lampP).join(',')},${rim})`; g.shadowOffsetX = o0 >= p0 ? -3 : 3; g.shadowOffsetY = -1; } g.drawImage(a, 0, 0, n, n, X, Y, n, n); g.restore();
  }

  function back(u) {
    view3({...V0, eye: add(EYE, ride(u))}); g.drawImage(skyBg(), 0, 0, 4, 560, 0, 0, W, 560); ground(u);
    lift(u); if (u > .5) drawTrack(RUN, {sun: SUN, height: hill, colors: C, upto: runAt(u)});
    if (u > KEY) { g.globalAlpha = sst(KEY, 4.1, u); g.drawImage(dusk(), 0, 0, 4, 480, 0, 1440, W, 480); g.globalAlpha = 1; }
    const things = [...TREES.map(([k, x, z, h]) => [z, () => snowTree(k, x, z, h, {px: 400, sun: SUN, height: hill, colors: C, lights})]), ...LAMP.map((l, i) => [l[1], () => lampPost(i)]), [LINE[1][1] - .5, towerLamp], [trackAt(RUN, runAt(u)).z, () => skier(u)]];
    for (const F of FAR) { const k = F.from + F.v * u, q = trackAt(F.path, k); drawTrack(F.path, {sun: SUN, height: hill, colors: C, upto: k}); things.push([q.z, () => { const y = hill(q.x, q.z), l = F.sd * (-.6 + 1.45 * sst(F.turn - .55, F.turn + .25, u)); drawPerson({pose: mixPose('stand', l > 0 ? 'carveL' : 'carveR', Math.abs(l)), who: F.who, at: [q.x, y, q.z], up: upAt(q.x, q.z), face: Math.atan2(q.dx, q.dz), sun: norm(sub(lampAt(2), [q.x, y, q.z])), tone: {lit: F.lamp, k: F.k, shade: PAL.night, s: .5}}); }]); }
    things.sort((a, b) => b[0] - a[0]).forEach(t => t[1]());
    flurry(u); falling(u);
  }
  const front = u => { legs(u); near(u); }, draw = u => { back(u); front(u); paperGrain(); };       // 分成两层，去第 3 镜的路要把腿单独拿走
  shot(1, {cam: u => mul(add(EYE, ride(u)), 100), draw, back, front, moments: () => [
    ['s2_run', '有人从暗处滑出来', .8, CUTS[0], {who: 'skier'}], ['s2_carve', '急弯，雪粉甩开', CUTS[0], CUTS[1], {who: 'skier'}], ['s2_settle', '雪粉在光里慢慢落', CUTS[1], 4.4], ['s2_leave', '往左滑出画面', CUTS[1], 3.45, {who: 'skier'}],
    ['s2_tap', '食指在膝盖上敲三下', 1.05, 1.99, {who: 'hero'}], ['s2_clack', '两只板尖碰一下', CLACK, undefined, {who: 'hero'}], ['s2_grip', '手套握一下', CLACK - .02, 4.4, {who: 'hero'}], ['s2_drop', '一块雪往下掉', DROP, DROP + .55],
  ]});
})();
