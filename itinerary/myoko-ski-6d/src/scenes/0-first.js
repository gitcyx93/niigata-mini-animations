// 第 1 镜：第一次下坡，绕过「妙高」两个雪字，一屁股摔进雪里，自己笑倒了
// 节拍：2.4 秒摔，4.9 秒笑着往后倒。0 到 1.6 歪歪扭扭越来越快；1.7 往下一缩，2.0 双手乱抡、板尖交叉；2.4 屁股着地；3.0 两腿朝天（关键姿势）；4.0 抬头眨眼，4.4 忍不住笑，4.7 两臂张开，4.95 倒进雪里；5.2 起斜躺在雪里，板子甩脱，笑得一起一伏
// 静帧：u = 3.1
(() => {
  const V = SLOPE.V, base = SLOPE.height, sun = SLOPE.sunAt(14), HIT = 2.4, LET = 2.14, KEY = 3, UP = 3.95, LAND = 4.95, P0 = SLOPE.FALL, run = P0.run;      // HIT 屁股着地，LET 雪杖脱手，KEY 关键姿势，UP 抬头，LAND 后背着地；P0 摔在哪
  // 摔倒以后雪里多一个坐出来的坑，一圈挤起来的边
  const height = pillow(base, [{x: P0.x, z: P0.z - .1, rx: 1.4, rz: 1.05, h: .14}, {x: P0.x, z: P0.z - .1, rx: .85, rz: .6, h: -.42}]);
  // 滑到整条线的几成：越来越快，到 1.6 秒刹不住，最后一段是横着蹭过去的
  const go = SLOPE.curve([[0, .03], [.35, .11], [.7, .28], [1.05, .53], [1.4, .8], [1.6, .885], [1.95, .955], [HIT, 1]], true);

  // -------- 姿势 --------
  // 坐在雪里四脚朝天：身子往后仰，两腿叉开举着，板子一高一低，左手撑雪，右手扬着、杖飞了
  const OH = {...MOODS.shock, open: 1.25, eye: 1.7};
  const DOWN = pose('sitSnow', {hip: [0, .06, -.12], hipR: [0, -38, 0], chest: [-6, 16, -10], head: [-8, 4, 8], hand: {L: [-.6, .04, -.3], R: [.52, 1.12, .05]}, elbow: {L: [-1, .2, -.4], R: [1, -.3, -.4]},
    foot: {L: [-.56, .86, .22], R: [.58, .72, .32]}, footR: {L: [-62, 58, -20], R: [58, 38, 24]}, knee: {L: [-.5, .5, .6], R: [.5, .7, .4]}, curl: {L: .1, R: 0}, mood: OH});
  const CROUCH = pose('wedge', {hip: [-.1, .56, -.12], chest: [6, 30, -10], head: [-4, -26, 8], hand: {L: [-.5, .62, .1], R: [.5, .56, .05]}, mood: {...MOODS.tense, eye: 1.4}});      // 预备：往下一缩，两手压低
  const FLAIL = pose('wobble', {hip: [.12, .74, -.2], hipR: [0, -10, 12], chest: [-10, -8, 12], head: [6, 0, -14], hand: {L: [-.62, 1.5, .1], R: [.66, 1.42, -.05]}, elbow: {L: [-.8, -.4, -.4], R: [.8, -.4, -.4]},
    foot: {L: [-.1, .14, .1], R: [.12, .26, -.06]}, footR: {L: [34, 0, 6], R: [-36, 10, -6]}, knee: {L: [.2, 0, 1], R: [-.2, .1, 1]}, mood: OH});      // 板尖叉在一起，双手朝天
  const THUMP = pose(DOWN, {hip: [0, -.04, -.1], hipR: [0, -20, 0], chest: [-4, 30, -6], head: [-4, 20, 4], hand: {L: [-.62, .3, -.1], R: [.66, 1.3, .1]}, foot: {L: [-.4, .34, .5], R: [.42, .3, .5]}, footR: {L: [-34, 30, -20], R: [34, 22, 22]}});      // 屁股先到，腿和手还在后面
  const HIGH = pose(DOWN, {hip: [0, .08, -.14], hipR: [0, -44, 0], chest: [-8, 10, -12], head: [-10, -8, 10], foot: {L: [-.54, 1.02, .1], R: [.56, .88, .2]}, hand: {R: [.44, 1.2, .1]}});      // 腿被甩上去，过头一点
  const REST = pose(DOWN, {hip: [0, .05, -.12], hipR: [0, -28, 0], chest: [-4, 20, -8], head: [-6, 22, 6], hand: {L: [-.6, .04, -.3], R: [.6, .5, .1]}, foot: {L: [-.5, .5, .5], R: [.5, .38, .54]}, footR: {L: [-46, 44, -20], R: [46, 32, 22]}, mood: {...MOODS.shock, open: .7, eye: 1.1, brow: .8}});      // 腿慢慢放下来，低着头发懵
  const LOOKUP = pose(REST, {hipR: [0, -22, 0], chest: [0, 16, 0], head: [-4, -10, 4], hand: {L: [-.6, .04, -.28], R: [.62, .06, -.26]}, foot: {L: [-.46, .4, .56], R: [.46, .3, .58]}, mood: {...MOODS.calm, eye: 1.25, open: .25, brow: .7, curve: .4}});
  // 忍不住：肩膀一缩，头一低，笑出来；两臂往两边一张，往后倒；躺平了还在笑
  const HA = {...MOODS.joy, eye: .55, open: .95, wide: 1.3, squint: 1}, GIGGLE = pose(LOOKUP, {hipR: [0, -14, 0], chest: [0, 24, -4], head: [-4, 4, 8], hand: {L: [-.44, .3, .1], R: [.46, .32, .12]}, mood: HA});
  const OPEN = pose(LOOKUP, {hipR: [0, -30, 0], chest: [0, 0, 0], head: [0, -14, 4], hand: {L: [-.8, .86, -.2], R: [.8, .9, -.2]}, foot: {L: [-.44, .44, .58], R: [.44, .36, .6]}, mood: HA});
  const LIE = pose(P0.lie, {mood: HA}), DROP = pose(LIE, {head: [2, -8, 4], hand: {L: [-.76, .5, -.6], R: [.8, .46, -.5]}, foot: {L: [-.34, .62, .5], R: [.44, .54, .5]}});      // 背先着地，手脚还没落下来
  const soft = s => 1 - (1 - s) * (1 - s), SEQ = [[1.6, 'wedge'], [1.8, CROUCH], [2.02, FLAIL, soft], [LET, pose(FLAIL, {hand: {L: [-.72, 1.3, -.2], R: [.74, 1.24, -.24]}, hip: [.1, .66, -.3], hipR: [0, -18, 8]})], [HIT, THUMP, s => s * s], [HIT + .2, HIGH, soft], [HIT + .42, DOWN], [3.35, DOWN], [3.75, REST], [UP, REST], [UP + .26, LOOKUP], [4.36, LOOKUP], [4.52, GIGGLE], [4.6, GIGGLE], [4.76, OPEN, soft], [LAND, DROP, s => s * s], [LAND + .2, LIE, soft]];
  const bell = (u, a, w) => { const s = Math.abs(u - a) / w; return s < 1 ? (1 - s) ** 2 * (1 + 2 * s) : 0; };
  function body(u) {
    let p = seqPose(SEQ, u);
    if (u < 1.95) { const a = lerp(.35, 1, clamp(u / 1.5)) * clamp((1.95 - u) / .3) * clamp(u / .3), s = Math.sin(u * 8.2) * a, c = Math.sin(u * 8.2 - 1) * a; p = pose(p, {hip: [p.hip[0] + .17 * s, p.hip[1] - .04 * Math.abs(s), p.hip[2]], hipR: [p.hipR[0], p.hipR[1], p.hipR[2] + 9 * s], chest: [p.chest[0], p.chest[1], p.chest[2] + 17 * s], head: [p.head[0], p.head[1], p.head[2] - 15 * c], hand: {L: [p.hand.L[0], p.hand.L[1] + .34 * c, p.hand.L[2]], R: [p.hand.R[0], p.hand.R[1] - .34 * c, p.hand.R[2]]}}); }
    if (u > HIT) { const f = u - HIT - .3, w = f > 0 ? Math.exp(-2.4 * f) * Math.sin(f * 13) * .06 : 0; p = pose(p, {foot: {L: [p.foot.L[0], p.foot.L[1] + w, p.foot.L[2]], R: [p.foot.R[0], p.foot.R[1] - w, p.foot.R[2]]}}); }
    if (u > KEY) {
      const lid = 1 - Math.max(bell(u, 4.2, .08), bell(u, 4.33, .07)), br = .8 * Math.sin((u - KEY) * 3.4), j = clamp((u - 4.42) / .1) * lerp(1, .55, clamp((u - 5.2) / .7)) * (1 - .8 * bell(u, 4.86, .2)), ha = Math.abs(Math.sin((u - 4.42) * 10.5)) * j;      // ha：笑得一抖一抖
      p = pose(p, {hip: [p.hip[0], p.hip[1] + .012 * ha, p.hip[2]], chest: [p.chest[0], p.chest[1] + br - 7 * ha, p.chest[2]], head: [p.head[0], p.head[1] + 6 * ha, p.head[2] + 3 * Math.sin((u - 4.42) * 5.2) * j], mood: {...p.mood, eye: p.mood.eye * lid, open: p.mood.open * (1 - .3 * ha)}}); }
    return p;
  }
  const at = u => { const k = go(u), q = trackAt(run, k), e = smoother((u - 2.15) / (HIT - 2.15)); if (k < 0) { const a = trackAt(run, .02), l = Math.hypot(a.x - q.x, a.z - q.z) / .02 * k; q.x += q.dx * l; q.z += q.dz * l; } return {q, e, x: lerp(q.x, P0.x, e), z: lerp(q.z, P0.z, e)}; };
  // 朝向：先跟着路走，刹不住以后整个人转过来，正对着我们坐下
  const man = u => { const {q, e, x, z} = at(u), hit = u - HIT, y = base(x, z) - .1 * e * clamp(hit * 8 + 1) - .13 * smoother((u - LAND) / .12), t0 = Math.atan2(q.dx, q.dz); return {pose: body(u), ...SLOPE.big([x, y, z], 1.3, base), up: [0, .96, -.28], face: lerp(lerp(t0 < 0 ? t0 + TAU : t0, 3.3, smoother((u - 1.85) / (HIT - 1.85))), P0.face, smoother((u - 4.4) / .5)), sun, noPoles: u >= LET, noSkis: u >= OFF, braidFront: 1, look: [0, u < KEY ? -.2 : 0]}; };
  // 镜头从 3 秒起慢慢推近：整张画一起放大，往右下角收，她落到画面中间。4 秒前两个字还完整
  const zoom = SLOPE.curve([[KEY, 1], [4, 1.075], [5.2, 1.21], [6, 1.25]], true), push = u => u < KEY ? 1 : zoom(u);
  // -------- 板子：后背着地那一下甩脱，翻着飞出去 --------
  const OFF = LAND - .04, FLY = .42;
  let kick = null;
  const orth = (a, n) => v3.norm(v3.sub(a, v3.mul(n, v3.dot(a, n))));
  function ski(s, u) {
    const A = kick[s], S = P0.skis[s], t = clamp((u - OFF) / FLY), B = [S.at[0], base(...S.at) + S.y, S.at[1]], q = u - OFF - FLY, wob = q > 0 && s === 'R' ? .12 * Math.exp(-6 * q) * Math.sin(q * 38) : 0;
    const c = A.c.map((v, i) => lerp(v, B[i], t) + (i === 1 ? (s === 'R' ? 3.6 : 1.8) * t * (1 - t) : 0)), f = v3.norm(A.f.map((v, i) => lerp(v, S.f[i], t) + (i === 0 ? wob : 0))), up = orth(A.u.map((v, i) => lerp(v, S.u[i], t)), f), r = v3.cross(up, f), k = P0.s * .98, n = 18;
    const edge = (e, h) => Array.from({length: n + 1}, (_, i) => { const m = i / n, z = lerp(-.74, .86, m), w = .05 * (1 - Math.max(0, Math.abs(m - .5) * 2 - .88) * 5) * k * e, y = (Math.max(0, (z - .6) / .26) ** 2 * .12 + Math.max(0, (-z - .66) / .08) ** 2 * .02 + h) * k; const p = P3([0, 1, 2].map(j => c[j] + r[j] * w + up[j] * y + f[j] * z * k)); return [p[0], p[1]]; });
    const lit = v3.dot(up, v3.sub(V3.eye, c)) > 0, top = lit ? 0 : -.016, bot = lit ? -.02 : 0, strip = (h, col, a, b) => fP([...edge(1, h).slice(a, b), ...edge(-1, h).slice(a, b).reverse()], col), stuck = s === 'R' && t >= 1 ? 2 : 0;
    { const drop = p => { const h = Math.max(0, p[1] - base(p[0], p[2])) / sun[1], x = p[0] - sun[0] * h, z = p[2] - sun[2] * h, q = P3([x, base(x, z) + .01, z]); return [q[0], q[1]]; }, side = w => [-.74, 0, .8].map(z => drop([0, 1, 2].map(j => c[j] + (r[j] * w + f[j] * z) * k))); g.globalAlpha = .8; fP([...side(.05), ...side(-.05).reverse()], PAL.sh2); g.globalAlpha = 1; }
    strip(bot, mixc(PAL.clothSh, PAL.cloth, .4), stuck, n + 1); strip(top, lit ? PAL.cloth : mixc(PAL.lampO, PAL.clothSh, .35), stuck, n + 1); if (lit) { strip(top, PAL.lampO, 12, n + 1); strip(top, PAL.cloth2, 7, 10); } else strip(top, PAL.lampO, 13, n + 1);
    if (q > 0) drawPuff([s === 'R' ? B[0] - S.f[0] * .6 : B[0], base(...S.at) + .05, B[2]], q, {sun, height: base, amount: .3, size: .22, seed: 31});
  }
  // 她躺下以后：先画在单独一张上，影子只要贴着身子窄窄一圈；再盖几小撮雪在边上，人就陷进去了
  // 两张小画布只盖住她那一块 BOX，不用整屏大小：每帧要叠好几层，整屏叠会卡
  let lay = null, dim = null, BOX = null;
  const fresh = c => { const x = (c || (c = document.createElement('canvas'), c.width = BOX[2], c.height = BOX[3], c.getContext('2d'))); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, BOX[2], BOX[3]); return x; };
  function sunk(o, k, k2) {
    if (!BOX) { const p = P3([P0.x, base(P0.x, P0.z), P0.z]), k = p[3]; BOX = [Math.round(p[0] - 2 * k), Math.round(p[1] - 1.9 * k), Math.round(4 * k), Math.round(3.4 * k)]; }
    const [bx, by] = BOX; lay = fresh(lay); dim = fresh(dim); const g0 = g; let r; g = lay; g.save(); g.translate(-bx, -by); try { r = drawPerson(o); if (k2 > 0) tucks(solvePerson(o), k2); } finally { g.restore(); g = g0; }
    dim.drawImage(lay.canvas, 0, 0); dim.globalCompositeOperation = 'source-in'; dim.fillStyle = PAL.sh3; dim.fillRect(0, 0, BOX[2], BOX[3]);
    for (const [d, a] of [[13, .22], [9, .3], [5, .45]]) { g.globalAlpha = a * k; g.drawImage(dim.canvas, bx + d, by + d * .8); g.drawImage(dim.canvas, bx + d * .2, by + d); } g.globalAlpha = 1;
    g.drawImage(lay.canvas, bx, by); return r;
  }
  // 从手脚、腰、帽子的边上啃掉几口，露出底下的雪，看着就是雪埋上来了一点
  function tucks(J, k) {
    const px = P3(J.hip)[3], bite = (a, b, m, side, off, len, wide, seed) => {
      const A = P3(a), B = P3(b), l = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, d = [(B[0] - A[0]) / l, (B[1] - A[1]) / l], e = [-d[1] * side, d[0] * side], o = (off + (1 - k) * .1) * px, x = lerp(A[0], B[0], m) + e[0] * o, y = lerp(A[1], B[1], m) + e[1] * o, n = 14;
      fP(Array.from({length: n}, (_, i) => { const t = i / n * TAU, r = .84 + .32 * rnd(i, seed), u = Math.cos(t) * len * px * r, v = Math.sin(t) * wide * px * r; return [x + d[0] * u + e[0] * v, y + d[1] * u + e[1] * v]; }), '#000'); };
    g.globalCompositeOperation = 'destination-out';
    for (const [i, s] of ['L', 'R'].entries()) { const q = J.side[s], z = s === 'L' ? 1 : -1; bite(q.elb, q.wri, .55, z, .095, .13, .05, 3 + i); bite(q.wri, q.grip, .9, -z, .07, .06, .05, 9 + i); bite(q.knee, q.ank, .75, z, .1, .13, .045, 15 + i); bite(q.hj, q.knee, .7, -z, .12, .1, .04, 21 + i); }
    { const top = v3.add(J.head, v3.mul(J.B.u, .34)), n = v3.add(J.head, v3.mul(J.B.u, .16)); bite(n, top, 1.05, 1, 0, .07, .2, 41); bite(n, top, .35, 1, .2, .12, .05, 42); bite(n, top, .45, -1, .2, .1, .05, 43); }      // 帽子后缘枕在雪里
    bite(J.side.R.sho, J.side.R.elb, .5, 1, .1, .12, .04, 52);
    bite(J.waist, J.hip, .3, 1, .2, .11, .05, 31); bite(J.waist, J.hip, .1, -1, .2, .1, .05, 32); g.globalCompositeOperation = 'source-over';
  }
  let whip = null, away = null, bob = null;
  function setup() { whip = SLOPE.sway(u => solvePerson(man(u)).head, 6.5, {gain: .55, most: 1.5}); bob = SLOPE.sway(u => solvePerson(man(u)).head, 6.5, {gain: .5, most: 1.6, w: 17, z: .2}); { const J = solvePerson(man(OFF)); kick = {}; for (const s of ['L', 'R']) { const q = J.side[s], w = p => V.eye.map((v, i) => v + (p[i] - v) * P0.s); kick[s] = {c: w(v3.sub(q.ank, v3.mul(q.foot.u, .1))), f: q.foot.f, u: q.foot.u}; } } const J = solvePerson({...man(LET), noPoles: false}); away = ['R', 'L'].map(s => { const {grip, pole: d} = J.side[s]; return {at: v3.add(grip, v3.mul(d, .55)), a: Math.atan2(d[1], d[0])}; }); }

  // -------- 雪地 --------
  const CAST = [...SLOPE.casters, ...SLOPE.wordCasters], snow = () => g.drawImage(bakeSnow('s1', {view: V, height: base, sun, casters: CAST}), 0, 0, W, H);
  let whole = null, lain = null;                      // 摔倒以后的雪地：坑、整条轨迹，存成一张，每帧只贴图；lain 是她躺下以后那一小块，和第 4 镜开头的坑是同一个
  const bakeRun = () => {
    const R = SLOPE.dentRect(), spot = (key, h) => { const c = SLOPE.crop(SLOPE.paint(() => g.drawImage(bakeSnow(key, {view: V, height: h, sun, casters: CAST, rect: R, like: 's1'}), 0, 0, W, H)), ...R); SLOPE.dentMask(c.getContext('2d'), 'destination-in', R[0], R[1]); return {c, x: R[0], y: R[1]}; };
    whole = SLOPE.paint(() => { view3(V); snow(); drawTrack(run, {width: P0.width, sun, height: base}); const sat = spot('s1p', height); g.drawImage(sat.c, sat.x, sat.y); }); lain = spot('s1q', SLOPE.dent(base, 0));
  };
  // 脱手的两根雪杖：抛物线，边飞边转；右手那根尖朝下扎进雪里，颤两下；左手那根掉在脚边躺平
  const STICKS = [{to: [P0.x + 1.55, P0.z + .75], up: 1.9, T: .9, a1: -Math.PI / 2 - .2, turns: 1, stick: 1}, {to: [P0.x - 1.9, P0.z - .35], up: .7, T: .5, a1: Math.PI + .06, turns: 0}];
  function pole(i, u) {
    const S = STICKS[i], f = u - LET, t = clamp(f / S.T), A0 = away[i].at, a0 = away[i].a, a1 = a0 + (((S.a1 - a0) % TAU) + TAU) % TAU, y1 = base(...S.to) + (S.stick ? .44 : .05), c = [lerp(A0[0], S.to[0], t), lerp(A0[1], y1, t) + 4 * S.up * t * (1 - t), lerp(A0[2], S.to[1], t)], q = f - S.T, a = lerp(a0, a1 - (S.turns ? 0 : a1 - a0 > Math.PI ? TAU : 0), t) + (q > 0 && S.stick ? .16 * Math.exp(-5 * q) * Math.sin(q * 34) : 0), L = .62;
    // a 是尖朝哪：-90 度朝下
    const d = [Math.cos(a) * L, Math.sin(a) * L, .1], A = P3(v3.sub(c, d)), B = P3(v3.add(c, d)), k = A[3], m = s => [lerp(A[0], B[0], s), lerp(A[1], B[1], s)], end = S.stick ? 1 - .22 * clamp((t - .97) / .03) : 1;
    fP([m(0), m(end)], PAL.cloth, true, .032 * k); fP([m(0), m(.18)], PAL.clothSh, true, .06 * k); const r = m(.86); if (end > .9) fE(r[0], r[1], .075 * k, .035 * k, PAL.cloth, Math.atan2(B[1] - A[1], B[0] - A[0]) + Math.PI / 2);
    if (S.stick && q > 0) drawPuff([S.to[0], base(...S.to) + .05, S.to[1]], q, {sun, height: base, amount: .25, size: .2, seed: 5});
  }
  shot(0, {cam: () => [550, 1420, -680],
    moments: () => [['s1_ride', '内八字刹着滑下来', 0, 1.6, {who: 'hero'}], ['s1_flail', '双手乱抡，板尖交叉', 1.8, HIT, {who: 'hero'}], ['s1_sit', '一屁股坐进雪里', HIT, undefined, {who: 'hero'}], ['s1_puff', '雪粉炸开、落下', HIT, HIT + 1.8], ['s1_pole', '雪杖飞出去', LET, LET + STICKS[0].T], ['s1_stick', '雪杖扎进雪里', LET + STICKS[0].T], ['s1_look', '抬头眨眼', UP, 4.36, {who: 'hero'}], ['s1_laugh', '忍不住笑出来', 4.42, undefined, {who: 'hero'}], ['s1_flop', '两臂张开往后倒进雪里', LAND, undefined, {who: 'hero'}], ['s1_star', '仰面躺着，还在笑', LAND + .25, 6, {who: 'hero'}]],
    draw(u) {
    const C = snowLook('day'); view3(V); if (!whole) { bakeRun(); setup(); } fR(0, 0, W, H, PAL.sky);
    const z0 = push(u); g.save(); g.translate(1080, 1720); g.scale(z0, z0); g.translate(-1080, -1720);
    const hit = u - HIT, P = {sun, height: base}; if (hit < 0) { snow(); drawTrack(run, {width: P0.width, sun, height: base, upto: go(u)}); } else { g.drawImage(whole, 0, 0, W, H); const a = smoother((u - LAND) / .12); if (a > 0) { g.globalAlpha = a; g.drawImage(lain.c, lain.x, lain.y); g.globalAlpha = 1; } }      // 换坑的那一下盖在身子和雪粉底下
    const o = man(u), {q, x, z} = at(u), y = base(x, z), list = SLOPE.TREES.map(([k, X, Z, h]) => [Z, () => snowTree(k, X, Z, h, {sun, height: base, px: k === 't0' ? 1000 : 480})]);
    o.swing = whip(u); o.pom = SLOPE.pom(bob(u), 34); { const k = smoother((u - LAND + .1) / .28); if (k > 0) { const e = o.swing, up = s => [0, 1, 2].map(i => lerp(e[i], V3.r[i] * s * 1.5 + V3.u[i] * 1.6, k)); o.swing = {L: up(1), R: up(-1)}; o.pom = [lerp(o.pom[0], 24, k), lerp(o.pom[1], 16, k)]; } } for (const c of ['妙', '高']) list.push([SLOPE.WORDS[c].z, () => SLOPE.word(c, sun, C)]);
    list.push([z, () => {
      const sink = smoother((u - LAND) / .16); if (sink < 1) personShadow(o).draw(PAL.sh2, 1 - sink);
      // 雪从屁股底下往四周炸开：身后两大团，左右各一股，身前一小圈
      if (hit > 0) { drawPuff([x + .1, y + .1, z + .6], hit, {...P, amount: 1.5, size: .7, spread: 1.4}); for (const [i, s] of [-1, 1].entries()) drawSpray([x + s * .5, y, z + .1], [s * 1.3, .75, .1], hit, {...P, speed: 4.6, dur: .14, amount: 1.1, size: .42, spread: .9, seed: 7 + i}); }
      const flop = u - LAND; if (flop > 0) { drawPuff([x - .1, y + .1, z + 1.2], flop, {...P, amount: .8, size: .45, spread: 1.4, seed: 21}); for (const [i, s] of [-1, 1].entries()) drawSpray([x + s * .7, y, z + .6], [s * 1.2, .7, .3], flop, {...P, speed: 3.6, dur: .12, amount: .8, size: .3, spread: 1.1, seed: 23 + i}); }
      if (u >= LET) pole(0, u); if (u >= OFF) ski('R', u); if (u < LAND) drawPerson(o); else sunk(o, sink, smoother((u - LAND - .06) / .2)); if (u >= OFF) ski('L', u); if (u >= LET) pole(1, u);
      if (hit > 0) for (const [i, s] of [-1.1, -.35, .4, 1.15].entries()) drawSpray([x + s * .5, y - .1, z - .4], [s * .9, .5, -.6], hit, {...P, speed: 3.4 + (i & 1) * .8, dur: .16, amount: .35, size: .17, spread: 1.6, seed: 11 + i});
      else { const a = clamp((u - .3) / 1) * (u > 1.5 ? 1 : .55); drawSpray([x, y + .03, z], [q.dx * .7 + q.dz * Math.sin(u * 8.2) * .6, .45, q.dz * .7 - q.dx * Math.sin(u * 8.2) * .6], .3, {...P, speed: 2.6, dur: .4, amount: .7 * a, size: .28, seed: 3}); }
    }]);
    list.sort((a, b) => b[0] - a[0]).forEach(q => q[1]());
    SLOPE.lift(u, C); g.restore();
    paperGrain();
  }});
})();
