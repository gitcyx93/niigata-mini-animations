// 第 1 镜：第一次下坡，绕过「妙高」两个雪字，一屁股摔进雪里
// 节拍：2.4 秒，摔。0 到 1.6 歪歪扭扭越来越快；1.7 往下一缩，2.0 双手乱抡、板尖交叉；2.4 屁股着地；3.0 两腿朝天（关键姿势）；4.1 抬头眨眼，4.8 抖掉帽子上的雪
// 静帧：u = 3.1
(() => {
  const V = SLOPE.V, base = SLOPE.height, sun = SLOPE.sunAt(14), HIT = 2.4, LET = 2.14, KEY = 3, UP = 4.1, SHAKE = 4.75, P0 = {x: 3.3, z: 11.9};      // HIT 屁股着地，LET 雪杖脱手，KEY 关键姿势，UP 抬头，SHAKE 抖雪；P0 摔在哪
  // 摔倒以后雪里多一个坐出来的坑，一圈挤起来的边
  const lumps = Array.from({length: 26}, (_, i) => { const t = (i * .618) % 1, r = (i * .381) % 1 * 2 - 1; return {x: P0.x - 2.1 + 2.5 * t + .3 * r, z: P0.z - 1.2 + .8 * t + 1.0 * r, rx: .16 + .2 * ((i * .27) % 1), rz: .12 + .12 * ((i * .43) % 1), turn: i, h: i % 3 ? .08 : -.05}; });      // 屁股蹭过的那片，雪都翻乱了
  const height = pillow(base, [...lumps, {x: P0.x, z: P0.z - .1, rx: 1.5, rz: 1.15, h: .2}, {x: P0.x, z: P0.z - .1, rx: .85, rz: .6, h: -.5}]);
  const run = [[.6, 66, .2], [3.7, 55, .8], [1.8, 46, .9], [4.3, 38, 1], [2.6, 31.5, .8], [4.6, 24, 1], [1.5, 18.3, .7], [-2.6, 17.6, .9], [-4.45, 14.5, 1], [-3.75, 11.4, .8], [-2.6, 9.8, 1.05], [-1.8, 10.2, 1.15], [-.6, 10.65, 1.3], [.8, 11.15, 1.45], [2, 11.55, 1.6], [P0.x - .2, P0.z, 1.75]];
  // 滑到整条线的几成：越来越快，到 1.6 秒刹不住，最后一段是横着蹭过去的
  const go = SLOPE.curve([[0, .03], [.35, .11], [.7, .28], [1.05, .53], [1.4, .8], [1.6, .885], [1.95, .955], [HIT, 1]]);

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
  const SMILE = pose(LOOKUP, {head: [-6, -12, 9], mood: {...MOODS.smile, open: .35}});
  const soft = s => 1 - (1 - s) * (1 - s), SEQ = [[1.6, 'wedge'], [1.8, CROUCH], [2.02, FLAIL, soft], [LET, pose(FLAIL, {hand: {L: [-.72, 1.3, -.2], R: [.74, 1.24, -.24]}, hip: [.1, .66, -.3], hipR: [0, -18, 8]})], [HIT, THUMP, s => s * s], [HIT + .2, HIGH, soft], [HIT + .42, DOWN], [3.35, DOWN], [3.95, REST], [UP - .02, REST], [UP + .34, LOOKUP], [4.95, LOOKUP], [5.35, SMILE]];
  const bell = (u, a, w) => { const s = Math.abs(u - a) / w; return s < 1 ? (1 - s) ** 2 * (1 + 2 * s) : 0; };
  function body(u) {
    let p = seqPose(SEQ, u);
    if (u < 1.95) { const a = lerp(.35, 1, clamp(u / 1.5)) * clamp((1.95 - u) / .3) * clamp(u / .3), s = Math.sin(u * 8.2) * a, c = Math.sin(u * 8.2 - 1) * a; p = pose(p, {hip: [p.hip[0] + .17 * s, p.hip[1] - .04 * Math.abs(s), p.hip[2]], hipR: [p.hipR[0], p.hipR[1], p.hipR[2] + 9 * s], chest: [p.chest[0], p.chest[1], p.chest[2] + 17 * s], head: [p.head[0], p.head[1], p.head[2] - 15 * c], hand: {L: [p.hand.L[0], p.hand.L[1] + .34 * c, p.hand.L[2]], R: [p.hand.R[0], p.hand.R[1] - .34 * c, p.hand.R[2]]}}); }
    if (u > HIT) { const f = u - HIT - .3, w = f > 0 ? Math.exp(-2.4 * f) * Math.sin(f * 13) * .06 : 0; p = pose(p, {foot: {L: [p.foot.L[0], p.foot.L[1] + w, p.foot.L[2]], R: [p.foot.R[0], p.foot.R[1] - w, p.foot.R[2]]}}); }
    if (u > KEY) { const sh = u - SHAKE, y = sh > 0 && sh < .55 ? Math.sin(sh / .55 * Math.PI * 5) * 24 * Math.sin(Math.min(1, sh / .55 * 1.15) * Math.PI) : 0, nod = -10 * bell(u, SHAKE - .12, .14), br = .8 * Math.sin((u - KEY) * 3.4), lid = 1 - Math.max(bell(u, 4.42, .09), bell(u, 4.64, .09), .8 * bell(u, SHAKE + .24, .34));
      p = pose(p, {chest: [p.chest[0], p.chest[1] + br, p.chest[2]], head: [p.head[0] + y, p.head[1] - nod, p.head[2]], mood: {...p.mood, eye: p.mood.eye * lid}}); }
    return p;
  }
  const at = u => { const q = trackAt(run, go(u)), e = smoother((u - 2.15) / (HIT - 2.15)); return {q, e, x: lerp(q.x, P0.x, e), z: lerp(q.z, P0.z, e)}; };
  // 朝向：先跟着路走，刹不住以后整个人转过来，正对着我们坐下
  const man = u => { const {q, e, x, z} = at(u), hit = u - HIT, y = base(x, z) - .1 * e * clamp(hit * 8 + 1), t0 = Math.atan2(q.dx, q.dz); return {pose: body(u), ...SLOPE.big([x, y, z], 1.3, base), up: [0, .96, -.28], face: lerp(t0 < 0 ? t0 + TAU : t0, 3.3, smoother((u - 1.85) / (HIT - 1.85))), sun, noPoles: u >= LET, braidFront: 1, look: [0, u < KEY ? -.2 : 0]}; };
  let whip = null, away = null;
  function setup() { whip = SLOPE.sway(u => solvePerson(man(u)).head, 6, {gain: .55, most: 1.5}); const J = solvePerson({...man(LET), noPoles: false}); away = ['R', 'L'].map(s => { const {grip, pole: d} = J.side[s]; return {at: v3.add(grip, v3.mul(d, .55)), a: Math.atan2(d[1], d[0])}; }); }

  // -------- 雪地 --------
  const CAST = [...SLOPE.casters, ...SLOPE.wordCasters], snow = () => g.drawImage(bakeSnow('s1', {view: V, height: base, sun, casters: CAST}), 0, 0, W, H);
  let whole = null;                                   // 摔倒以后的雪地：坑、整条轨迹、乱划的几道，存成一张，每帧只贴图
  const bakeRun = () => { g.drawImage(bakeSnow('s1p', {view: V, height, sun, casters: CAST}), 0, 0, W, H); drawTrack(run, {width: .85, sun, height: base}); whole = document.createElement('canvas'); whole.width = W; whole.height = H; whole.getContext('2d').drawImage(cv, 0, 0, W, H); };
  // 脱手的两根雪杖：抛物线，边飞边转；右手那根尖朝下扎进雪里，颤两下；左手那根掉在脚边躺平
  const STICKS = [{to: [P0.x + 1.55, P0.z + .75], up: 1.9, T: .9, a1: -Math.PI / 2 - .2, turns: 1, stick: 1}, {to: [P0.x - 1.9, P0.z - .35], up: .7, T: .5, a1: Math.PI + .06, turns: 0}];
  function pole(i, u) {
    const S = STICKS[i], f = u - LET, t = clamp(f / S.T), A0 = away[i].at, a0 = away[i].a, a1 = a0 + (((S.a1 - a0) % TAU) + TAU) % TAU, y1 = base(...S.to) + (S.stick ? .44 : .05), c = [lerp(A0[0], S.to[0], t), lerp(A0[1], y1, t) + 4 * S.up * t * (1 - t), lerp(A0[2], S.to[1], t)], q = f - S.T, a = lerp(a0, a1 - (S.turns ? 0 : a1 - a0 > Math.PI ? TAU : 0), t) + (q > 0 && S.stick ? .16 * Math.exp(-5 * q) * Math.sin(q * 34) : 0), L = .62;
    // a 是尖朝哪：-90 度朝下
    const d = [Math.cos(a) * L, Math.sin(a) * L, .1], A = P3(v3.sub(c, d)), B = P3(v3.add(c, d)), k = A[3], m = s => [lerp(A[0], B[0], s), lerp(A[1], B[1], s)], end = S.stick ? 1 - .22 * clamp((t - .97) / .03) : 1;
    fP([m(0), m(end)], PAL.cloth, true, .032 * k); fP([m(0), m(.18)], PAL.clothSh, true, .06 * k); const r = m(.86); if (end > .9) fE(r[0], r[1], .075 * k, .035 * k, PAL.cloth, Math.atan2(B[1] - A[1], B[0] - A[0]) + Math.PI / 2);
    if (S.stick && q > 0) drawPuff([S.to[0], base(...S.to) + .05, S.to[1]], q, {sun, height: base, amount: .25, size: .2, seed: 5});
  }
  // 落在帽子上的雪：炸开的雪粉落下来积的，抖头时甩掉
  function cap(m, u) {
    const a = smoother((u - 2.9) / .9), off = u - SHAKE - .1, s = m.scale; if (a <= 0) return; const x = lerp(m.top.x, m.head.x, .3), y = lerp(m.top.y, m.head.y, .3);
    if (off < 0) { for (const [dx, dy, r] of [[-.075, .02, .04], [-.02, -.016, .054], [.045, -.008, .044], [.085, .026, .034]]) { fE(x + dx * s, y + (dy + .008) * s, r * s * a, r * .62 * s * a, PAL.sh1); fE(x + dx * s, y + dy * s, r * .95 * s * a, r * .5 * s * a, PAL.paper); } return; }
    for (let i = 0; i < 22; i++) { const b = off - rnd(i, 3) * .16, d = i % 2 ? 1 : -1; if (b < 0) { fE(x + (rnd(i, 4) - .5) * .2 * s, y + (-.02 + .04 * rnd(i, 5)) * s, .02 * s, .015 * s, PAL.paper); continue; } const X = x + ((rnd(i, 4) - .5) * .16 + d * (.5 + .9 * rnd(i, 6)) * b) * s, Y = y + (-.01 - (.5 + .9 * rnd(i, 7)) * b + 2.6 * b * b) * s, r = (.012 + .022 * rnd(i, 8)) * s * clamp((.75 - b) * 4); if (r > .3) { fE(X, Y + r * .3, r, r * .8, PAL.sh1); fE(X, Y, r * .9, r * .7, PAL.paper); } }
  }
  shot(0, {cam: () => [550, 1420, -680],
    moments: () => [['s1_ride', '内八字刹着滑下来', 0, 1.6, {who: 'hero'}], ['s1_flail', '双手乱抡，板尖交叉', 1.8, HIT, {who: 'hero'}], ['s1_sit', '一屁股坐进雪里', HIT, undefined, {who: 'hero'}], ['s1_puff', '雪粉炸开、落下', HIT, HIT + 1.8], ['s1_pole', '雪杖飞出去', LET, LET + STICKS[0].T], ['s1_stick', '雪杖扎进雪里', LET + STICKS[0].T], ['s1_look', '抬头眨眼', UP, 4.75, {who: 'hero'}], ['s1_shake', '抖掉帽子上的雪', SHAKE, SHAKE + .55, {who: 'hero'}]],
    draw(u) {
    const C = snowLook('day'); view3(V); if (!whole) { bakeRun(); setup(); } fR(0, 0, W, H, PAL.sky);
    const hit = u - HIT, P = {sun, height: base}; if (hit < 0) { snow(); drawTrack(run, {width: .85, sun, height: base, upto: go(u)}); } else g.drawImage(whole, 0, 0, W, H);
    const o = man(u), {q, x, z} = at(u), y = base(x, z), list = SLOPE.TREES.map(([k, X, Z, h]) => [Z, () => snowTree(k, X, Z, h, {sun, height: base, px: k === 't0' ? 1000 : 480})]);
    o.swing = whip(u); for (const c of ['妙', '高']) list.push([SLOPE.WORDS[c].z, () => SLOPE.word(c, sun, C)]);
    list.push([z, () => {
      personShadow(o).draw(PAL.sh2, 1);
      // 雪从屁股底下往四周炸开：身后两大团，左右各一股，身前一小圈
      if (hit > 0) { drawPuff([x + .1, y + .1, z + .6], hit, {...P, amount: 1.5, size: .7, spread: 1.4}); for (const [i, s] of [-1, 1].entries()) drawSpray([x + s * .5, y, z + .1], [s * 1.3, .75, .1], hit, {...P, speed: 4.6, dur: .14, amount: 1.1, size: .42, spread: .9, seed: 7 + i}); }
      if (u >= LET) pole(0, u); const m = drawPerson(o); if (m) cap(m, u); if (u >= LET) pole(1, u);
      if (hit > 0) for (const [i, s] of [-1.1, -.35, .4, 1.15].entries()) drawSpray([x + s * .5, y - .1, z - .4], [s * .9, .5, -.6], hit, {...P, speed: 3.4 + (i & 1) * .8, dur: .16, amount: .35, size: .17, spread: 1.6, seed: 11 + i});
      else { const a = clamp((u - .3) / 1) * (u > 1.5 ? 1 : .55); drawSpray([x, y + .03, z], [q.dx * .7 + q.dz * Math.sin(u * 8.2) * .6, .45, q.dz * .7 - q.dx * Math.sin(u * 8.2) * .6], .3, {...P, speed: 2.6, dur: .4, amount: .7 * a, size: .28, seed: 3}); }
    }]);
    list.sort((a, b) => b[0] - a[0]).forEach(q => q[1]());
    SLOPE.lift(u, C);
    paperGrain();
  }});
})();
