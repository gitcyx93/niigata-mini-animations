// 第 1 镜：第一次下坡，绕过「妙高」两个雪字，摔进雪里
// 静帧：u = 4.25
(() => {
  const V = SLOPE.V, height = SLOPE.height, sun = SLOPE.sunAt(14), FALL = 3.3;
  const run = [[1, 66, .2], [5, 55, .8], [1.8, 46, .9], [4.8, 38, 1], [2.6, 31.5, .8], [4.6, 24, 1], [1.5, 18.3, .7], [-3, 17.4, .9], [-5.3, 14.2, 1], [-4.9, 9.8, .7], [-2.2, 7.9, 1], [.8, 10.2, .7], [2.4, 11, .8], [3.7, 10.2, 1]];
  shot(0, {cam: () => [550, 1420, -680], draw(u) {
    const C = snowLook('day'); view3(V); fR(0, 0, W, H, PAL.sky);
    g.drawImage(bakeSnow('s1', {view: V, height, sun, casters: [...SLOPE.casters, ...SLOPE.wordCasters]}), 0, 0, W, H);
    const k = Math.min(1, u / (FALL + .9)); drawTrack(run, {width: .85, sun, height, upto: k});
    SLOPE.trees((k, x, z, h) => snowTree(k, x, z, h, {sun, height, px: k === 't0' ? 1300 : 640}));
    SLOPE.word('妙', sun, C); SLOPE.word('高', sun, C);
    const q = trackAt(run, k), y = height(q.x, q.z), f = u - FALL, o = {pose: f > 0 ? fallPose(f) : 'wedge', at: [q.x, y, q.z], up: [0, .96, -.28], face: Math.atan2(q.dx, q.dz), sun, height}, P = {sun, height};
    personShadow(o).draw(PAL.sh2, 1);
    if (f > .7) drawPuff([q.x + .5, y + .1, q.z + .7], f - .7, {...P, amount: 2.2, size: .6, spread: 1.3});
    drawPerson(o);
    if (f > .7) drawPuff([q.x + .3, y, q.z - .5], f - .7, {...P, amount: .5, size: .22, seed: 5});
    SLOPE.lift(u, C);
    paperGrain();
  }});
})();
