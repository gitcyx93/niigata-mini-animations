// 第 1 镜：第一次下坡，绕过「妙高」两个雪字，一屁股摔进雪里
// 静帧：u = 4.3
(() => {
  const V = SLOPE.V, base = SLOPE.height, sun = SLOPE.sunAt(14), FALL = 3.2, HIT = FALL + .82, P0 = {x: 3.3, z: 11.7};      // HIT 屁股着地；P0 摔在哪
  // 摔倒以后雪里多一个坐出来的坑，一圈挤起来的边
  const lumps = Array.from({length: 26}, (_, i) => { const t = (i * .618) % 1, r = (i * .381) % 1 * 2 - 1; return {x: P0.x - 2.1 + 2.5 * t + .3 * r, z: P0.z - 1.0 + .8 * t + 1.0 * r, rx: .16 + .2 * ((i * .27) % 1), rz: .12 + .12 * ((i * .43) % 1), turn: i, h: i % 3 ? .12 : -.12}; });      // 屁股蹭过的那片，雪都翻乱了
  const height = pillow(base, [...lumps, {x: P0.x, z: P0.z + .1, rx: 1.5, rz: 1.15, h: .2}, {x: P0.x, z: P0.z + .1, rx: .85, rz: .6, h: -.5}]);
  const run = [[1, 66, .2], [5, 55, .8], [1.8, 46, .9], [4.8, 38, 1], [2.6, 31.5, .8], [4.6, 24, 1], [1.5, 18.3, .7], [-3, 17.4, .9], [-5.3, 14.2, 1], [-4.9, 9.8, .7], [-3.2, 8.2, 1.05], [-1.9, 8.9, 1.15], [-.7, 10, 1.3], [.8, 10.7, 1.45], [2, 11.2, 1.6], [P0.x - .2, P0.z + .2, 1.75]];
  // 坐在雪里四脚朝天：身子往后仰，两腿叉开举着，板子一高一低，左手撑雪，右手扬着、杖飞了
  const DOWN = pose('sitSnow', {hip: [0, .06, -.12], hipR: [0, -38, 0], chest: [-6, 16, -10], head: [-8, 4, 8], hand: {L: [-.6, .04, -.3], R: [.52, 1.12, .05]}, elbow: {L: [-1, .2, -.4], R: [1, -.3, -.4]},
    foot: {L: [-.56, .86, .22], R: [.58, .72, .32]}, footR: {L: [-62, 58, -20], R: [58, 38, 24]}, knee: {L: [-.5, .5, .6], R: [.5, .7, .4]}, curl: {L: .1, R: 0}, mood: {...MOODS.shock, open: 1.25, eye: 1.7}});
  const FACE = 3.3, SEQ = [[0, 'wedge'], [.45, 'wobble'], [.82, DOWN, s => s * s]];
  const wobbleLeg = f => { const w = Math.exp(-2.2 * Math.max(0, f - .82)) * Math.sin(Math.max(0, f - .82) * 15) * .07; return pose(DOWN, {foot: {L: [-.56, .86 + w, .22], R: [.58, .72 - w, .32]}, hip: [0, .06 - Math.abs(w) * .4, -.12]}); };      // 着地后腿还晃两下
  const snow = () => g.drawImage(bakeSnow('s1', {view: V, height: base, sun, casters: [...SLOPE.casters, ...SLOPE.wordCasters]}), 0, 0, W, H);
  let whole = null;                                   // 摔倒以后的雪地：坑、整条轨迹、乱划的几道，存成一张，每帧只贴图
  const bakeRun = () => { g.drawImage(bakeSnow('s1p', {view: V, height, sun, casters: [...SLOPE.casters, ...SLOPE.wordCasters]}), 0, 0, W, H); drawTrack(run, {width: .85, sun, height: base}); whole = document.createElement('canvas'); whole.width = W; whole.height = H; whole.getContext('2d').drawImage(cv, 0, 0, W, H); };
  // 飞出去的那根雪杖：抛物线，边飞边转，落下就插在雪里
  function flyPole(f) {
    const t = Math.min(f, 1.25), c = [P0.x + 1.0 + 1.3 * t, base(P0.x, P0.z) + 1.35 + 3.3 * t - 4.2 * t * t, P0.z - .1 + .3 * t], a = 1.0 + t * 2.1, L = .62, d = [Math.cos(a) * L, Math.sin(a) * L, .12], A = P3(v3.sub(c, d)), B = P3(v3.add(c, d)), k = A[3], at = s => [lerp(A[0], B[0], s), lerp(A[1], B[1], s)];
    fP([at(0), at(1)], PAL.cloth, true, .032 * k); fP([at(.82), at(1)], PAL.clothSh, true, .06 * k); const r = at(.1); fE(r[0], r[1], .075 * k, .035 * k, PAL.cloth, Math.atan2(B[1] - A[1], B[0] - A[0]) + Math.PI / 2);
  }
  shot(0, {cam: () => [550, 1420, -680], draw(u) {
    const C = snowLook('day'); view3(V); if (!whole) bakeRun(); fR(0, 0, W, H, PAL.sky);
    const f = u - FALL, hit = u - HIT, k = Math.min(1, u / HIT); if (hit < 0) { snow(); drawTrack(run, {width: .85, sun, height: base, upto: k}); } else g.drawImage(whole, 0, 0, W, H);
    SLOPE.trees((k, x, z, h) => snowTree(k, x, z, h, {sun, height: base, px: k === 't0' ? 1000 : 480}));
    SLOPE.word('妙', sun, C); SLOPE.word('高', sun, C);
    const q = trackAt(run, k), e = smoother((f - .3) / .52), x = lerp(q.x, P0.x, e), z = lerp(q.z, P0.z, e), y = base(x, z) - .1 * clamp(hit * 8 + 1) * e, P = {sun, height: base};
    const o = {pose: hit > 0 ? wobbleLeg(f) : f > 0 ? seqPose(SEQ, f) : 'wedge', ...SLOPE.big([x, y, z], 1.3, base), up: [0, .96, -.28], face: lerp(Math.atan2(q.dx, q.dz), FACE, e), sun, noPoles: f > .6, look: [0, -.2]};
    personShadow(o).draw(PAL.sh2, 1);
    // 雪从屁股底下往四周炸开：身后两大团，左右各一股，身前一小圈
    if (hit > 0) { drawPuff([x + .1, y + .2, z + .6], hit, {...P, amount: 1.5, size: .7, spread: 1.4}); for (const [i, s] of [-1, 1].entries()) drawSpray([x + s * .5, y + .1, z + .1], [s * 1.3, .75, .1], hit, {...P, speed: 4.6, dur: .14, amount: 1.1, size: .42, spread: .9, seed: 7 + i}); }
    const m = drawPerson(o); if (hit > -.1 && m && m.mouth) { const r = .04 * m.scale * smoother((hit + .1) * 8); fE(m.mouth[0], m.mouth[1] + r * .3, r, r * 1.3, PAL.clothSh); fE(m.mouth[0], m.mouth[1] + r * .8, r * .6, r * .55, fMix(PAL.rose, PAL.verm, .35)); }      // 嘴张成 O
    if (f > .6) flyPole(f - .6);
    if (hit > 0) for (const [i, s] of [-1.1, -.35, .4, 1.15].entries()) drawSpray([x + s * .5, y, z - .4], [s * .9, .5, -.6], hit, {...P, speed: 3.4 + (i & 1) * .8, dur: .16, amount: .35, size: .17, spread: 1.6, seed: 11 + i});
    SLOPE.lift(u, C);
    paperGrain();
  }});
})();
