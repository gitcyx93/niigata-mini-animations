// 第 4 镜：同一片坡，两天。轨迹一条条多起来，从歪到顺，影子跟着太阳转
// 静帧：u = 5.65
(() => {
  const V = SLOPE.V;
  // 五条轨迹从左到右：第一天歪、宽、断断续续，越往后越细越匀。lane(第几条, z) 是中线，顺着视线散开，画面上才分得匀
  const lane = (i, z) => lerp([.1, 2.7, 3.7, 4.8, 5.8][i], [-13.8, -9.8, -4.8, -6.4, -.4][i], (z - 3) / 49);
  const run = (i, bad, A, L, ph, z0, z1) => { const p = [], n = Math.ceil((z0 - z1) / 2.6); for (let j = 0; j <= n; j++) { const z = lerp(z0, z1, j / n), e = 1 + (z - 8) * .01, w = bad * Math.sin(z * 1.31 + ph * 7); p.push([lane(i, z) + e * (A * Math.sin(z / L * TAU + ph + w * .7) + .4 * w), z, clamp(bad * (.8 + .5 * Math.sin(z * .9 + ph)))]); } return p; };
  // 每条都从坡顶外面下来。[从哪秒, 到哪秒, 线, 雪痕宽, 深浅]：越旧越淡。第一条停在摔出来的坑里
  const DIP = {x: lane(0, 15) - .1, z: 14.1}, FAR = 150;
  const RUNS = [[0, .9, [...run(0, 1, .55, 12, 1, FAR, 20), [DIP.x - .85, DIP.z + 2.55, 1]], .95, .5], [.8, 1.8, run(1, .7, .5, 13, 4, FAR, -8), .8, .56],
    [1.7, 2.8, run(2, .3, .6, 13.5, 2.9, FAR, -8), .55, .64], [3, 4.1, run(3, .06, .7, 15.5, 3.9, FAR, -8), .42, .74], [4, 6.5, run(4, 0, .9, 15, 3.3, FAR, -8), .5, 1]];
  // 远处那一段（画面最上面，很淡）一下就到，人从看得清的地方开始滑
  const along = s => .57 * smoother(s / .1) + .43 * s;
  // 人形坑：一个「大」字。圆头、躯干、两臂斜张、两腿叉开，连成一个圆软的凹坑，边上一圈薄雪边。.41 是这里视线的斜度，顺着它摆，画面上才正
  const LIMBS = [[0, 1.8, 0, 1.75, .43], [0, .7, 0, -.5, .4], [0, .6, -1.35, 1.1, .24], [0, .6, 1.35, 1.1, .24], [-.12, -.5, -.95, -2.3, .29], [.12, -.5, .95, -2.3, .29]];
  const pit = (x, z) => {
    const Z = (z - DIP.z) / 1.08, X = (x - DIP.x) / 1.08 + .41 * Z; if (Math.abs(X) > 2.6 || Math.abs(Z) > 3.2) return 0; let d = 9;
    for (const [a, b, c, e, r] of LIMBS) { const u = c - a, v = e - b, t = clamp(((X - a) * u + (Z - b) * v) / (u * u + v * v)), q = Math.hypot(X - a - u * t, Z - b - v * t) - r, h = clamp(.5 + .5 * (d - q) / .14); d = lerp(d, q, h) - .14 * h * (1 - h); }
    return -.27 * (1 - smoother((d + .2) / .3)) + .06 * Math.exp(-(((d - .24) / .13) ** 2));
  };
  const height = (x, z, d) => SLOPE.bare(x, z, d) + pit(x, z); height.base = (x, z) => (SLOPE.bare.base || SLOPE.bare)(x, z) + pit(x, z);
  const DAY = 3, day = u => clamp(u < DAY ? u / DAY : (u - DAY) / 3.1), LAST = RUNS.length - 1;
  const LOOKS = [['morning', .5], ['day', 0], ['gold', .62]].map(([n, k]) => { const a = snowLook('day'), b = snowLook(n); return Object.fromEntries(Object.keys(a).map(c => [c, fMix(a[c], Array.isArray(b[c]) ? '#' + b[c].map(v => Math.round(v).toString(16).padStart(2, '0')).join('') : b[c], k)])); }), path = {az: [-34, 116], el: [20, 34, 18]}, casters = SLOPE.casters;
  // 旧的淡：不是变透明（透出暖的雪会发绿），是颜色往雪的浅影里退
  const num = c => c[0] === '#' ? hex(c) : c.match(/\d+/g).map(Number), faded = (C, k) => k >= 1 ? C : {...C, ...Object.fromEntries(['half', 'sh1', 'sh2', 'sh3'].map(n => [n, mixc([232, 226, 232], num(C[n]), k)]))};
  const pass = ([, , pts, width, fade], k, d) => { drawTrack(pts, {...d, colors: k < 1 ? d.colors : faded(d.colors, fade), height, width, upto: k}); return [pts, k]; };
  // 槽里的颜色：gold 的影子偏粉紫，轨迹用它会像贴了胶条。还是雪的蓝，只暖一点
  const TR = LOOKS.map((L, i) => ({...L, half: mixc(hex(PAL.sh1), [250, 232, 226], .36), sh1: fMix(PAL.sh1, PAL.dusk, i === 2 ? .1 : 0), sh2: fMix(PAL.sh2, PAL.dusk, i === 2 ? .15 : 0), sh3: fMix(PAL.sh3, PAL.sh2, .35)}));
  // 滑完的轨迹一层层存起来：第 n 层是前 n 条都在的样子，每帧只贴一张。画在纸上，没轨迹的地方换成白，贴的时候取暗的那个（树影里只略深一点，不黑两次）
  const layers = {}, TOP = 0, WIDE = 900;          // 只留有轨迹的那块，叠得快（前四条都在里面）
  function layer(n, warm) {
    const id = n + (warm ? 'w' : ''); if (!n) return null; if (layers[id]) return layers[id];
    const d = {sun: warm ? [-.93, .36, .25] : [-.35, .55, -.7], colors: TR[warm ? 2 : 1]}, paper = d.colors.paper, rgb = paper.match(/\d+/g).map(Number), c = document.createElement('canvas'), x = c.getContext('2d'); c.width = W; c.height = H;
    g.save(); fR(0, 0, W, H, paper); for (let i = 0; i < n; i++) pass(RUNS[i], 1, d); x.drawImage(cv, 0, 0, W, H); g.clearRect(0, 0, W, H); g.restore();
    const im = x.getImageData(0, 0, W, H), D = im.data; for (let i = 0; i < D.length; i += 4) { const q = Math.abs(D[i] - rgb[0]) + Math.abs(D[i + 1] - rgb[1]) + Math.abs(D[i + 2] - rgb[2]), t = q > 26 ? 1 : q < 6 ? 0 : (q - 6) / 20; for (let j = 0; j < 3; j++) D[i + j] = 255 + (D[i + j] - 255) * t; } x.putImageData(im, 0, 0);
    const o = document.createElement('canvas'); o.width = WIDE; o.height = H - TOP; o.getContext('2d').drawImage(c, 0, -TOP); return layers[id] = o;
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
  const EDGE = Array.from({length: 22}, (_, i) => { const z = 60 - i * 2.8; return [lane(0, z) - 1.9 - z * .03 + .6 * Math.sin(z / 2.4), z]; }), MID = Array.from({length: 22}, (_, i) => { const z = 60 - i * 2.8; return [lane(3, z) - .8 + .5 * Math.sin(z / 2.6 + 1), z]; });
  const OTHER = [['skierA', EDGE, .2, .07], ['skierB', MID, .02, .05]];
  const ride = (who, pts, k, d) => { const q = trackAt(pts, k), y = height(q.x, q.z), a = clamp(q.turn * 1.6, -1, 1), hero = who === 'hero', o = {who, lod: hero ? 1 : 2, pose: mixPose('carveL', 'carveR', .5 + .5 * a), ...SLOPE.big([q.x, y, q.z], hero ? 1.3 : 1.1, height), up: [0, .96, -.28], face: Math.atan2(q.dx, q.dz), sun: d.sun}; return {z: q.z, q, y, o, shadow: () => personShadow(o).draw(mixc(hex(PAL.sh2), hex(PAL.dusk), .25), 1, hero ? .02 : 0), draw: () => drawPerson(o)}; };
  const calm = p => pose(p, {head: [p.head[0], p.head[1] - 36, p.head[2]], mood: 'smile'});      // 抬着头往前看
  shot(3, {cam: () => [550, 1420, -680], draw(u) {
    view3(V); const n = RUNS.filter(r => u >= r[1]).length, warm = u >= DAY; bakeSits(); const tracks = layer(n, warm);
    const d = drawDay('s4', clamp(day(u)), {view: V, height, casters, path, colors: LOOKS}), C = {...snowLook('day'), ...d.colors}; view3(V);
    if (tracks) { g.globalCompositeOperation = 'multiply'; g.globalAlpha = .3; g.drawImage(tracks, 0, TOP); g.globalAlpha = 1; g.globalCompositeOperation = 'darken'; g.drawImage(tracks, 0, TOP); g.globalCompositeOperation = 'source-over'; }
    const men = OTHER.map(([w, p, a, v]) => ride(w, p, (a + v * u) % 1, d));
    RUNS.forEach((r, i) => { const [a, b] = r; if (u < a || u >= b) return; const at = pass(r, along((u - a) / (b - a)), {...d, colors: {...TR[warm ? 2 : 1], paper: d.colors.paper}}), m = ride('hero', at[0], at[1], d); m.hero = i === LAST; m.o.pose = i < 2 ? mixPose('wedge', 'wobble', .3 + .3 * Math.sin(u * 9)) : calm(m.o.pose); men.push(m); });
    men.forEach(m => m.shadow());
    const all = [...men.map(m => [m.z, () => { m.draw(); if (m.hero) { const s = Math.sign(m.q.turn) || 1; drawSpray([m.q.x, m.y + .05, m.q.z], [-m.q.dz * s * .8 - m.q.dx * .5, .5, m.q.dx * s * .8 - m.q.dz * .5], .35, {speed: 4.4, dur: .5, amount: .8, size: .36, sun: d.sun, height, colors: d.colors}); } }]), ...SLOPE.TREES.map(([k, x, z, h]) => [z, () => k === 't0' ? snowTree('t0' + (warm ? 'w' : ''), x, z, h, {shape: 't0', sun: [-.8, .5, -.2], colors: LOOKS[warm ? 2 : 1], height, px: 1000}) : d.tree(k, x, z, h, {px: 420})])];
    all.sort((a, b) => b[0] - a[0]).forEach(q => q[1]());
    SLOPE.lift(u + 4.6, C, (id, B, snow) => { const m = ((id % 5) + 5) % 5; if (m === 0 || m === 2 || m === 3) for (const [s, w] of m === 2 ? [[0, 'skierB']] : [[-.4, 'skierA'], [.42, m ? 'friend' : 'skierB']]) sitter(w, B(s, .04, 0), d.sun); snow(); });
    paperGrain();
  }});
})();
