// 第 1 镜：第一次下坡，绕过「妙高」两个雪字，摔进雪里
// 静帧：u = 4.2
(() => {
  const V = SLOPE.V, height = SLOPE.height, sun = SLOPE.sunAt(14), FALL = 3.3;
  const run = [[1, 66, .2], [5, 55, .8], [1.8, 46, .9], [4.8, 38, 1], [2.6, 31.5, .8], [4.6, 24, 1], [1.5, 18.3, .7], [-3, 17.4, .9], [-5.3, 14.2, 1], [-4.9, 9.8, .7], [-2.2, 7.9, 1], [.8, 10.2, .7], [2.4, 11, .8], [3.7, 10.2, 1]];
  const FACE = 2.7, tip = f => { const p = fallPose(f); return pose(p, {head: [p.head[0], p.head[1] - 34 * smoother(f / .6), p.head[2]]}); };      // 摔的时候仰起脸
  const snow = () => g.drawImage(bakeSnow('s1', {view: V, height, sun, casters: [...SLOPE.casters, ...SLOPE.wordCasters]}), 0, 0, W, H);
  let whole = null;                                   // 雪地加滑完的整条轨迹存成一张，摔倒以后每帧只贴图
  const bakeRun = () => { snow(); drawTrack(run, {width: .85, sun, height}); whole = document.createElement('canvas'); whole.width = W; whole.height = H; whole.getContext('2d').drawImage(cv, 0, 0, W, H); };
  shot(0, {cam: () => [550, 1420, -680], draw(u) {
    const C = snowLook('day'); view3(V); if (!whole) bakeRun(); fR(0, 0, W, H, PAL.sky);
    const k = Math.min(1, u / (FALL + .9)); if (k < 1) { snow(); drawTrack(run, {width: .85, sun, height, upto: k}); } else g.drawImage(whole, 0, 0, W, H);
    SLOPE.trees((k, x, z, h) => snowTree(k, x, z, h, {sun, height, px: k === 't0' ? 1000 : 480}));
    SLOPE.word('妙', sun, C); SLOPE.word('高', sun, C);
    const q = trackAt(run, k), y = height(q.x, q.z), f = u - FALL, o = {pose: f > 0 ? tip(f) : 'wedge', ...SLOPE.big([q.x, y, q.z], 1.3, height), up: [0, .96, -.28], face: lerp(Math.atan2(q.dx, q.dz), FACE, smoother(f / .8)), sun, mood: f > .5 ? 'shock' : undefined}, P = {sun, height};
    personShadow(o).draw(PAL.sh2, 1);
    if (f > .7) drawPuff([q.x + .5, y + .1, q.z + .7], f - .7, {...P, amount: 1.9, size: .75, spread: 1.3});
    drawPerson(o);
    if (f > .7) drawPuff([q.x + .3, y, q.z - .5], f - .7, {...P, amount: .5, size: .22, seed: 5});
    SLOPE.lift(u, C);
    paperGrain();
  }});
})();
