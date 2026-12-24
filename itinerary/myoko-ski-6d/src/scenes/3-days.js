// 第 4 镜：同一片坡，两天。轨迹一条条多起来，从歪到顺，影子跟着太阳转
// 静帧：u = 5.9
(() => {
  // 两个字塌了，剩几堆软雪和半埋的雪块
  const V = SLOPE.V, heaps = Object.values(SLOPE.WORDS).flatMap((o, j) => [[-2.1, .3, 1.6, .4], [-.4, -.2, 1.9, .32], [1.5, .1, 1.6, .42]].map(([a, b, r, h], i) => ({x: o.x - .7 + a, z: o.z - a * .4 + b, rx: r * (j ? 1 : 1.15), rz: r * .8, h, turn: i}))), height = pillow(SLOPE.bare, heaps);
  // 一条轨迹：bad 1 是头一天的歪，0 是最后的顺；X 滑到坡下时在哪，A 弯多大，L 几米一个弯
  const run = (X, bad, A, L, ph, z0 = 64) => { const p = [], n = 26; for (let i = 0; i <= n; i++) { const z = z0 - i * (z0 + 7.5) / n, s = i / n, w = bad * Math.sin(i * 2.4 + ph * 7) * 1.1; p.push([lerp(X * .85 - 2, X, s) + (A * (.55 + .45 * s) + w * .4) * Math.sin(z / L * TAU + ph + w * .55), z, clamp(bad * (.75 + .5 * Math.sin(i * 1.7 + ph)))]); } return p; };
  const LIVE = [[-2.4, 50], [1.4, 43], [-1.2, 36], [2.7, 28.5], [.7, 20.5], [3.3, 14.2], [1.9, 7.6], [-1.2, 2], [.6, -5]];
  //        从哪一秒滑到哪一秒
  const RUNS = [[0, .8, run(-6.6, 1, .9, 15, 1)], [.7, 1.5, run(-4.9, .9, .9, 13, 4)], [1.4, 2.2, run(5.5, .6, .7, 16, 2.2)], [2.1, 2.9, run(-3.2, .45, .8, 14, 5)],
    [3.1, 3.6, run(-5.8, .15, 1, 15, .3)], [3.5, 4, run(4.9, 0, .7, 15, 3.6)], [3.9, 4.3, run(-2.4, 0, .9, 16, 1.6)], [4.2, 6.5, LIVE]];
  const DAY = 3, day = u => u < DAY ? u / DAY : (u - DAY) / 3.5, LOOK = {width: .42};
  const LOOKS = [['morning', .5], ['day', 0], ['gold', .3]].map(([n, k]) => { const a = snowLook('day'), b = snowLook(n); return Object.fromEntries(Object.keys(a).map(c => [c, fMix(a[c], Array.isArray(b[c]) ? '#' + b[c].map(v => Math.round(v).toString(16).padStart(2, '0')).join('') : b[c], k)])); }), path = {az: [-34, 130], el: [20, 34, 15]}, casters = SLOPE.casters;
  // 滑完的轨迹一层层存起来：第 n 层是前 n 条都在的样子，每帧只贴一张
  const layers = {};
  function layer(n, d) {
    if (!n) return null; if (layers[n]) return layers[n]; const c = document.createElement('canvas'); c.width = W; c.height = H; const under = layer(n - 1, d);
    g.save(); g.clearRect(0, 0, W, H); if (under) g.drawImage(under, 0, 0, W, H); drawTrack(RUNS[n - 1][2], {...LOOK, ...d, height, width: n < 5 ? .75 : LOOK.width, alpha: n < 5 ? .75 : .9}); c.getContext('2d').drawImage(cv, 0, 0, W, H); g.clearRect(0, 0, W, H); g.restore(); return layers[n] = c;
  }
  // 缆椅上远处的人：先画好几张小的，按远近贴；最近的（11 米内）才每帧画
  const SIT = [12, 14.5, 18, 22.5, 29, 38, 50, 66], WHO3 = ['skierA', 'skierB', 'friend'], seat = z => [5.2, SLOPE.bare(5.2, z) + 6.2, z], sits = {};
  function bakeSits() {
    if (sits.done) return; sits.done = 1; const sun = [-.7, .5, .2];
    for (const who of WHO3) SIT.forEach((z, i) => { const p = P3(seat(z)), r = Math.ceil(p[3] * 1.4), c = document.createElement('canvas'); c.width = c.height = r * 4; g.save(); g.clearRect(0, 0, W, H); g.translate(W / 2 - p[0] * 2, H / 2 - p[1] * 2); g.scale(2, 2); drawPerson({who, pose: 'chairSit', at: seat(z), face: 0, sun, lod: 1}); g.restore(); c.getContext('2d').drawImage(cv, W / 2 - r * 2, H / 2 - r * 2, r * 4, r * 4, 0, 0, r * 4, r * 4); sits[who + i] = {c, r, k: p[3]}; });
    g.clearRect(0, 0, W, H);
  }
  function sitter(who, at, sun) {
    if (at[2] < 10.8) return drawPerson({who, pose: 'chairSit', at, face: 0, sun, lod: 1}); let i = 0; while (i < SIT.length - 1 && at[2] > (SIT[i] + SIT[i + 1]) / 2) i++;
    const s = sits[who + i], p = P3(at), r = s.r * p[3] / s.k; g.drawImage(s.c, p[0] - r, p[1] - r, r * 2, r * 2);
  }
  const OTHER = [['skierA', run(-7.6, 0, 1, 16, .5), .2, .075], ['skierB', run(5.2, .1, .7, 17, 3), .02, .05], ['friend', run(-5.4, .1, 1.5, 15, 2), .3, .035]];
  const ride = (who, pts, k, d) => { const q = trackAt(pts, k), y = height(q.x, q.z), a = clamp(q.turn * 1.6, -1, 1), o = {who, lod: who === 'hero' ? undefined : 2, pose: mixPose('carveL', 'carveR', .5 + .5 * a), at: [q.x, y, q.z], up: [0, .96, -.28], face: Math.atan2(q.dx, q.dz), sun: d.sun, height}; return {z: q.z, q, o, shadow: () => personShadow(o).draw(PAL.sh2, 1, who === 'hero' ? .02 : 0), draw: () => drawPerson(o)}; };
  shot(3, {cam: () => [550, 1420, -680], draw(u) {
    view3(V); const n = RUNS.filter(r => u >= r[1]).length, dN = i => { const k = clamp(day(Math.min(6.4, RUNS[i][1]))); const a = lerp(path.az[0], path.az[1], k) * Math.PI / 180; return {sun: [-Math.sin(a), .5, -Math.cos(a)], colors: snowLook('day')}; };
    bakeSits(); for (let i = 1; i <= n; i++) if (!layers[i]) layer(i, dN(i - 1));
    const d = drawDay('s4', clamp(day(u)), {view: V, height, casters, path, colors: LOOKS}), C = {...snowLook('day'), ...d.colors}; view3(V);
    if (n) g.drawImage(layers[n], 0, 0, W, H);
    const men = OTHER.map(([w, p, a, v]) => ride(w, p, (a + v * u) % 1, d));
    RUNS.forEach(([a, b, p], i) => { if (u < a || u >= b) return; const k = .02 + .98 * (u - a) / (b - a), last = i === RUNS.length - 1; drawTrack(p, {...LOOK, ...d, height, upto: k, width: i < 4 ? .75 : last ? .5 : LOOK.width}); const m = ride('hero', p, k, d); m.hero = last; men.push(m); if (i < 3) m.o.pose = mixPose('wedge', 'wobble', .3 + .3 * Math.sin(u * 9)); });
    men.forEach(m => m.shadow());
    const all = [...men.map(m => [m.z, () => { m.draw(); if (m.hero) { const s = Math.sign(m.q.turn) || 1; drawSpray([m.q.x, m.o.at[1] + .05, m.q.z], [-m.q.dz * s * .8 - m.q.dx * .5, .5, m.q.dx * s * .8 - m.q.dz * .5], .35, {speed: 4.4, dur: .5, amount: 1.1, size: .36, sun: d.sun, height, colors: d.colors}); } }]), ...SLOPE.TREES.map(([k, x, z, h]) => [z, () => d.tree(k, x, z, h, {px: k === 't0' ? 1300 : 640})])];
    all.sort((a, b) => b[0] - a[0]).forEach(q => q[1]());
    SLOPE.lift(u + 2.6, C, (id, B, snow) => { const m = ((id % 5) + 5) % 5; if (m === 0 || m === 2 || m === 3) for (const [s, w] of m === 2 ? [[0, 'skierB']] : [[-.4, 'skierA'], [.42, m ? 'friend' : 'skierB']]) sitter(w, B(s, .04, 0), d.sun); snow(); });
    paperGrain();
  }});
})();
