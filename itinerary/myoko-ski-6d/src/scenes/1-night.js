// 第 2 镜：赤仓温泉夜滑。主角自己的眼睛：坐在缆椅上往下看，两条腿和雪板悬在雪道上空
// 静帧：u = 2.4 秒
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
  const OLD = [{points: [[1, 50], [-3, 41], [2.5, 33], [-2.5, 25], [2.8, 17.5], [1.2, 10], [3.5, 3]]}, {points: [[-7, 48], [-3.5, 39], [-7.5, 31], [-4, 23], [-7.8, 17], [-9, 11]]}];
  // 滑进橙光里的人：一路弯下来
  const RUN = [[4, 41], [.4, 36], [-1.6, 30.5], [.6, 25], [2.6, 19.3], [-.7, 13.4], [-3, 9.6], [-2.6, 6], [.2, 2.8]], runAt = u => .81 + .035 * (u - 2.4);
  const upAt = (x, z) => norm([hill(x - .4, z) - hill(x + .4, z), .8, hill(x, z - .4) - hill(x, z + .4)]);

  // ---- 细线条和硬的东西：柱、钢索 ----
  const rod = (a, b, r, col, min = 1) => { const p = P3(a), q = P3(b); if (p[2] < .3 || q[2] < .3) return; const w = Math.max(min, r * 2 * p[3]), v = Math.max(min, r * 2 * q[3]), l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, nx = -(q[1] - p[1]) / l / 2, ny = (q[0] - p[0]) / l / 2; fP([[p[0] + nx * w, p[1] + ny * w], [q[0] + nx * v, q[1] + ny * v], [q[0] - nx * v, q[1] - ny * v], [p[0] - nx * w, p[1] - ny * w]], col); };
  const NB = mx(PAL.night, PAL.night2, .35);
  function tower(x, z, h, hit, k) {                                          // 缆车柱：下粗上细，顶上一根横担，两头各一排轮子
    const y = hill(x, z), top = y + h, side = mx(PAL.night2, PAL.steel, .25);
    rod([x, y - .3, z], [x, top, z], .3, NB); for (let q = 0; q < 14; q++) rod([x - .17, y - .1 + (h + .1) * q / 14, z], [x - .17, y - .1 + (h + .1) * (q + 1.05) / 14, z], .08, mx(side, hit, k * (1 - q / 14) ** 1.6)); rod([x - 2.6, top, z], [x + 2.6, top, z], .16, NB); rod([x - 2.6, top + .12, z], [x + 2.6, top + .12, z], .05, side);
    for (const s of [-1, 1]) { rod([x + s * 2.4, top + .1, z - 1], [x + s * 2.4, top + .1, z + 1], .07, side); for (let q = -1; q < 1.1; q += .5) { const p = P3([x + s * 2.4, top + .1, z + q]); fC(p[0], p[1], .12 * p[3], NB); } }
  }
  const LINE = [[3.6, 4, 10.6], [3.6, 25, 8.2], [3.6, 47, 5.6]], ropeY = z => { const y = i => hill(LINE[i][0], LINE[i][1]) + LINE[i][2]; const i = z < 25 ? 0 : 1, a = LINE[i][1], b = LINE[i + 1][1], k = (z - a) / (b - a); return lerp(y(i), y(i + 1), k) - (i ? .1 : .3) * 4 * k * (1 - k); };
  function lift(u) {                                                         // 上山一条、下山一条，钢索搁在柱顶滑轮上，缆椅从钢索上吊下来
    const x0 = LINE[0][0], c = mx(NB, PAL.sh3, .3), t2 = LINE[2], t1 = LINE[1];
    const rope = (a, b) => { for (const s of [2.4, -2.4]) for (let z = a; z < b - .01; z += 1) rod([x0 + s, ropeY(z) + .22, z], [x0 + s, ropeY(z + 1) + .22, z + 1], .028, mx(PAL.night2, PAL.sh2, .6), 2); };
    tower(t2[0], t2[1], t2[2], PAL.lampC, .2); rope(25, 47);
    for (const [z0, s] of [[43, -1], [38, 1], [34.5, -1], [30, 1]]) {
      const z = z0 + s * .7 * (u - 2.4), x = x0 + s * 2.4, y = ropeY(z) + .22;
      rod([x, y, z], [x, y - 1.6, z], .035, c, 1.6); rod([x - .8, y - 1.6, z], [x + .8, y - 1.6, z], .04, c, 1.5); for (const q of [-.8, .8]) rod([x + q, y - 1.6, z], [x + q, y - 2.5, z], .04, c, 1.5);
      rod([x - .8, y - 2.1, z], [x + .8, y - 2.1, z], .18, mx(NB, PAL.sh3, .12), 2); rod([x - .85, y - 2.5, z], [x + .85, y - 2.5, z], .06, mx(NB, PAL.sh1, .45), 2); const p = P3([x, y, z]); fC(p[0], p[1], Math.max(2, .09 * p[3]), c);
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

  const V0 = keep('v', () => { const k = V3, v = view3({...VIEW}); V3 = k; return v; });
  // ======== 自己的腿和手：干净的大形状，只有亮、暗两档，边是利的，不起颗粒 ========
  // 直接按画面坐标画（透视照三维算过的那一版：脚远腿近，板尖交错）。存成左右两张透明图，每帧只各自轻轻晃
  // 光边：左边、上边朝着橙灯，右边朝着粉灯。先铺光的颜色，再把同一个形状挪开几个像素盖上本色，露出来的就是光边
  const TONE = (() => { const n = (c, k) => mx(c, PAL.night2, k); return {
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
        piece([[470, 1760], [520, 1712], [580, 1702], [626, 1734], [652, 1800], [658, 1880], [640, 2000], [280, 2000], [318, 1890], [390, 1800]], TONE.pants, {pink: [-8, 0], dark: [[[596, 1690], [606, 1800], [580, 1900], [590, 2010], [700, 2010], [700, 1740]]], folds: [[[[556, 1768], [596, 1764], [622, 1786]], 8], [[[570, 1880], [606, 1866], [640, 1880]], 9]]});
        // 袖子、手套：手搭在膝盖上，拇指在右边扣着
        piece([[-90, 1822], [0, 1764], [90, 1732], [180, 1736], [250, 1776], [292, 1850], [300, 1940], [280, 2010], [-90, 2010]], TONE.coat, {dark: [[[-90, 1920], [30, 1870], [130, 1868], [220, 1900], [310, 1880], [310, 2020], [-90, 2020]]], folds: [[[[70, 1744], [104, 1800], [112, 1880]], 7]], warm: [6, 9]});
        // 分指手套：四个指头各是一个圆鼓包，指缝从鼓包之间往下走；拇指搭在右边。整只手朝右歪一点，顺着胳膊
        const tilt = ([x, y]) => { const a = .2, X = x - 410, Y = y - 1790; return [410 + X * Math.cos(a) - Y * Math.sin(a), 1790 + X * Math.sin(a) + Y * Math.cos(a)]; };
        const TIP = [[322, 1718, 28], [376, 1676, 31], [436, 1660, 32], [495, 1680, 31]], out = [];
        TIP.forEach(([x, y, q], f) => { for (let k = 0; k <= 12; k++) { const a = Math.PI * (f ? 1.02 : .92) + Math.PI * (f < 3 ? .96 : 1.06) * k / 12, X = x + q * Math.cos(a), Y = y + q * Math.sin(a); if (!TIP.some((b, m) => m !== f && Math.hypot(X - b[0], Y - b[1]) < b[2] + 1)) out.push([X, Y]); } });
        const gap = f => { const a = TIP[f], b = TIP[f + 1]; return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; }, slit = (f, len) => { const [x, y] = gap(f); return [[[x, y - 16], [x + (f - 1) * -2, y + len * .5], [x + (f - 1) * -7, y + len]].map(tilt), 8]; };
        piece([...out, [526, 1740], [516, 1800], [486, 1862], [430, 1900], [350, 1906], [300, 1880], [288, 1820], [290, 1766]].map(tilt), TONE.glove, {warm: [11, 4], dark: [[[540, 1690], [512, 1752], [470, 1810], [400, 1850], [330, 1866], [320, 1960], [560, 1960], [580, 1720]].map(tilt)], folds: [slit(0, 58), slit(1, 74), slit(2, 72)]});
        piece([[452, 1838], [478, 1790], [520, 1752], [562, 1738], [592, 1754], [596, 1788], [568, 1820], [526, 1846], [490, 1880], [456, 1880]], TONE.glove, {warm: [-3, 6], pink: [-6, 4], dark: [[[430, 1850], [470, 1846], [506, 1838], [548, 1808], [610, 1776], [620, 1880], [540, 1920], [430, 1920]]]});
        // 收口：一圈箍在袖子和手套之间
        piece([[246, 1782], [268, 1764], [292, 1778], [318, 1828], [338, 1886], [340, 1924], [318, 1938], [294, 1920], [276, 1872], [254, 1820]], TONE.boot, {warm: [6, 6], dark: [[[270, 1880], [310, 1862], [360, 1866], [360, 1960], [280, 1960]]]});
      }
    } finally { g = g0; } return {c, x: X, y: Y};
  });
  const KNEE = {L: [500, 1900], R: [930, 1900]};
  function legs(u) {
    for (const [n, ph, amp] of [['L', 0, .75], ['R', 1.9, .9]]) {                                       // 各晃各的，绕着膝盖
      const q = bakeLeg(n), k = KNEE[n], a = amp * Math.PI / 180 * Math.sin(u * 1.9 + ph + 1.2); g.save(); g.translate(k[0], k[1]); g.rotate(a); g.translate(-k[0], -k[1] + 5 * Math.sin(u * 1.45 + ph)); g.drawImage(q.c, q.x, q.y); g.restore();
    }
  }

  // ---- 半空里的细雪：在三维里飘，靠近哪盏灯就染上哪盏灯的颜色，离灯远的几乎看不见 ----
  const dot1 = c => keep('dot' + c, () => { const k = document.createElement('canvas'); k.width = k.height = 32; const x = k.getContext('2d'), q = x.createRadialGradient(16, 16, 3, 16, 16, 15), r = rgb(c).join(','); q.addColorStop(0, `rgba(${r},1)`); q.addColorStop(.55, `rgba(${r},.8)`); q.addColorStop(1, `rgba(${r},0)`); x.fillStyle = q; x.fillRect(0, 0, 32, 32); return k; });
  function flurry(u) {
    for (let i = 0; i < 620; i++) {
      const l = i % 3, [lx, lz, c, up] = LAMP[l], r = 5.5 * Math.sqrt(rnd(i, 2)), a = rnd(i, 3) * TAU, hh = up + 1.6, y = (1 - fract(rnd(i, 4) + u * (.11 + .05 * rnd(i, 5)))) * hh, X = lx + Math.cos(a) * r + .35 * Math.sin(u * 1.3 + i), Z = lz + Math.sin(a) * r, p = P3([X, hill(X, Z) + y, Z]); if (p[2] < 1) continue;
      const dd = Math.hypot(X - lx, y - up, Z - lz), e = clamp(1.25 - dd / 5.5) * (y > up + .3 ? .35 : 1); g.globalAlpha = e * .85; const s = Math.max(2, (.022 + .03 * rnd(i, 6)) * p[3]); g.drawImage(dot1(i % 5 ? PAL.paper : c), p[0] - s, p[1] - s, s * 2, s * 2);
    }
    g.globalAlpha = 1;
  }
  // 板边甩出来的雪：每一粒从板的内刃出发，往弯的外侧飞，按抛物线落。近板处密、成片，越远越散；快的拉成短线。朝灯那面橙，背灯和贴地的发紫
  const GRAIN = [mx(PAL.lampO, PAL.paper, .9), mx(PAL.lampO, PAL.paper, .6), mx(PAL.lampO, PAL.paper, .25), PAL.lampO, mx(mx(PAL.lampO, PAL.night2, .28), PAL.lampP, .15)];
  const GSH = mx(PAL.lampO, PAL.night2, .42);
  function edgeSnow(u) {
    const Q = trackAt(RUN, runAt(u)), h0 = hill(Q.x, Q.z), sx = (hill(Q.x + .6, Q.z) - hill(Q.x - .6, Q.z)) / 1.2, sz = (hill(Q.x, Q.z + .6) - hill(Q.x, Q.z - .6)) / 1.2, flat = (x, z) => h0 + (x - Q.x) * sx + (z - Q.z) * sz;      // 就在人身边两米内，雪面当成一片斜的平面
    const n = 1900, life = .62, D = [], blob = (c, x, y, rx, ry, a) => { g.globalAlpha = a; g.drawImage(dot1(c), x - rx, y - ry, rx * 2, ry * 2); };
    for (let i = 0; i < n; i++) {
      const a = fract(rnd(i, 21) + u / life) * life, e = trackAt(RUN, runAt(u - a)), amt = clamp(Math.abs(e.turn) * 9); if (rnd(i, 22) > amt) continue;
      const sd = e.turn > 0 ? -1 : 1, ox = e.dz * sd, oz = -e.dx * sd, l = rnd(i, 23) * 1.5 - .75, sheet = .5 + .5 * Math.sin(l * 9 + 2 * Math.floor(rnd(i, 30) * 3)), sp = (1.4 + 4 * rnd(i, 24) ** 1.1) * (.75 + .35 * sheet), vy = (.8 + 1.6 * rnd(i, 25)) * (.7 + .5 * sheet), back = .9 + .9 * rnd(i, 26);
      const vx = ox * sp + e.dx * back, vz = oz * sp + e.dz * back, y0 = flat(e.x, e.z) + .05, at = b => [e.x + e.dx * l + ox * .16 + vx * b, y0 + vy * b - 4.9 * b * b, e.z + e.dz * l + oz * .16 + vz * b];
      const w = at(a), gy = flat(w[0], w[2]), up = w[1] - gy; if (up < .01) continue; const p = P3(w), k = p[3], big = rnd(i, 27), out = sp * a / 1.8, q = rnd(i, 28) * .7 + clamp(out) * .75, c = up < .12 && rnd(i, 29) < .2 ? 4 : q < .45 ? 0 : q < .75 ? 1 : q < 1.05 ? 2 : 3;
      D.push([p, k, big, c, a / life, i, P3(at(Math.max(0, a - .02)))]);
      if (i % 2) { const h = P3([w[0] + .5 * up, gy + .01, w[2] - .15]); blob(GSH, h[0], h[1], .06 * k, .028 * k, .3); }
    }
    for (const [p, k, , c, f, i] of D) if (i % 5 === 0) blob(GRAIN[Math.min(2, c)], p[0], p[1], (.07 + .12 * f) * k, (.05 + .07 * f) * k, .34 * (1 - f * .8));      // 细得看不清的雪雾，只贴着板边
    for (const [p, k, big, c, f, i, o] of D) {
      const r = Math.max(1.3, (.011 + .03 * big ** 6) * (1.15 - f * .4) * k); if (i % 4) { blob(GRAIN[c], p[0], p[1], r, r, .95); continue; }
      const m = Math.hypot(p[0] - o[0], p[1] - o[1]) || 1, t = Math.min(m, r * 4) / m; g.globalAlpha = .8; g.strokeStyle = GRAIN[c]; g.lineWidth = r * .9; g.lineCap = 'round'; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(p[0] + (o[0] - p[0]) * t, p[1] + (o[1] - p[1]) * t); g.stroke();
    }
    g.globalAlpha = 1;
  }
  const far = [[-3.2, 29, 'carveR', 'skierB', 2.6], [1.2, 40, 'carveL', 'skierA', 3.5]];

  // 每帧都一样的：夜空、雪地、树、灯杆，合成一张
  const still = () => keep('still', () => {
    const c = document.createElement('canvas'); c.width = W; c.height = H; const g0 = g; g = c.getContext('2d');
    try {
      const sky = g.createLinearGradient(0, 0, 0, 520); sky.addColorStop(0, mx(PAL.night, '#000000', .25)); sky.addColorStop(1, mx(PAL.night, PAL.night2, .75)); fR(0, 0, W, H, sky);
      g.drawImage(bakeSnow('s2', {view: V0, height: hill, sun: SUN, colors: C, lights, contrast: 1.25, scale: 1 / 3, haze: [mx(PAL.night, PAL.night2, .5), 24, 60, .8], casters: TREES.map(([k, x, z, h]) => ({tree: k, x, z, h})), tracks: OLD}), 0, 0, W, H);
      [...TREES.map(([k, x, z, h]) => [z, () => snowTree(k, x, z, h, {px: 400, sun: SUN, height: hill, colors: C, lights})]), ...LAMP.map((l, i) => [l[1], () => lampPost(i)])].sort((a, b) => b[0] - a[0]).forEach(t => t[1]());
    } finally { g = g0; } return c;
  });
  function draw(u) {
    view3(V0);
    g.drawImage(still(), 0, 0);
    lift(u);
    drawTrack(RUN, {sun: SUN, height: hill, colors: C, upto: runAt(u)});
    const things = [];
    far.forEach(([x, z, pose, who, face]) => things.push([z, () => { const near = z < 35, zz = z - 1.2 * (u - 2.4), xx = x + .5 * (u - 2.4); drawPerson({pose, who, at: [xx, hill(xx, zz), zz], up: upAt(xx, zz), face, sun: norm(sub(lampAt(2), [xx, hill(xx, zz), zz])), tone: {lit: near ? PAL.lampC : PAL.night2, k: near ? .16 : .45, shade: PAL.night, s: .5}}); }]));
    const q = trackAt(RUN, runAt(u)), at = [q.x, hill(q.x, q.z), q.z], toL = sub([LAMP[0][0], hill(LAMP[0][0], LAMP[0][1]) + 1.2, LAMP[0][1]], at);
    things.push([q.z, () => {
      const o = {pose: mixPose(mixPose('carveR', 'carveL', clamp(.5 - q.turn * 4)), 'stand', .35), who: 'skierA', at, up: upAt(q.x, q.z), face: Math.atan2(q.dx, q.dz), sun: norm(toL), height: hill, tone: {lit: PAL.clothSh, k: .55, shade: PAL.night, s: .5}};
      personShadow(o).draw(mx(PAL.night2, PAL.lampO, .08), .95, .04); const body = () => {                            // 只画一遍；朝灯那边的橙边是同一张剪影染橙、挪开 3 像素垫在底下
        const c = P3([at[0], at[1] + .8, at[2]]), R = Math.ceil(c[3] * 1.9), X = Math.round(c[0] - R), Y = Math.round(c[1] - R), n = R * 2, mk = k => { const q = keep('body' + k, () => document.createElement('canvas')); if (q.width !== 640) q.width = q.height = 640; const x = q.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, 640, 640); return [q, x]; }, m = Math.min(n, 640);
        const [a, ax] = mk(0), [b, bx] = mk(1), g0 = g; ax.translate(-X, -Y); g = ax; try { drawPerson(o); } finally { g = g0; }
        bx.drawImage(a, 0, 0); bx.globalCompositeOperation = 'source-in'; bx.fillStyle = PAL.lampO; bx.fillRect(0, 0, m, m); g.drawImage(b, 0, 0, m, m, X - 3, Y - 1, m, m); g.drawImage(a, 0, 0, m, m, X, Y, m, m);
      };
      edgeSnow(u); body();
    }]);
    things.push([LINE[1][1] - .5, towerLamp]);
    things.sort((a, b) => b[0] - a[0]).forEach(t => t[1]());
    flurry(u); legs(u);
    paperGrain();
  }
  shot(1, {cam: () => [0, 875, 0], draw});
})();
