// 第 4 镜：同一片坡，两天。轨迹一条条多起来，从歪到顺，影子跟着太阳转
// 节拍：第一天 0 到 2.7，她画两条，宽、歪；2.7 到 3.4 天黑一次又亮，落一层新雪；第二天 3.3 到 6.5 再画两条，越来越细、匀。最后一条放慢，5.65 稳稳压住一个弯（关键姿势）
// 静帧：u = 5.65
(() => {
  const V = SLOPE.V;
  // 五条轨迹从左到右：第一天歪、宽、断断续续，越往后越细越匀。lane(第几条, z) 是中线，顺着视线散开，画面上才分得匀
  const lane = (i, z) => lerp([.1, 2.7, 3.7, 4.8, 5.8][i], [-13.8, -9.8, -4.8, -6.4, -.4][i], (z - 3) / 49);
  const run = (i, bad, A, L, ph, z0, z1) => { const p = [], n = Math.ceil((z0 - z1) / 2.6); for (let j = 0; j <= n; j++) { const z = lerp(z0, z1, j / n), e = 1 + (z - 8) * .01, w = bad * Math.sin(z * 1.31 + ph * 7); p.push([lane(i, z) + e * (A * Math.sin(z / L * TAU + ph + w * .7) + .4 * w), z, clamp(bad * (.8 + .5 * Math.sin(z * .9 + ph)))]); } return p; };
  // 每条都从坡顶外面下来。{线, 雪痕宽, 深浅（越旧越淡）, 她滑到画面多高：[秒, 像素]}。第 0 条是上一镜摔的那次，一开头就在，停在坑里
  const DIP = {x: lane(0, 15) - .1, z: 14.1}, FAR = 150, KEY = 5.65;
  const RUNS = [{pts: [...run(0, 1, .55, 12, 1, FAR, 20), [DIP.x - .85, DIP.z + 2.55, 1]], width: .95, fade: .42}, {pts: run(1, .7, .5, 13, 4, FAR, -8), width: .8, fade: .48, y: [[0, 235], [.3, 330], [.62, 690], [.9, 850], [1.1, 1130], [1.42, 2150]]},
    {pts: run(2, .3, .6, 13.5, 2.9, FAR, -8), width: .55, fade: .56, y: [[1.3, -70], [1.6, 270], [1.95, 720], [2.2, 940], [2.65, 2150]]}, {pts: run(3, .06, .7, 15.5, 3.9, FAR, -8), width: .42, fade: .66, y: [[3.25, -70], [3.6, 330], [3.95, 800], [4.2, 1150], [4.5, 2150]]}, {pts: run(4, 0, .9, 15, 3.3, FAR, -8), width: .5, fade: 1, y: [[4.4, -70], [4.75, 330], [5.15, 760], [KEY, 1012], [6.1, 1170], [6.5, 1300]]}];
  // 人形坑：一个「大」字。圆头、躯干、两臂斜张、两腿叉开，连成一个圆软的凹坑，边上一圈薄雪边。.41 是这里视线的斜度，顺着它摆，画面上才正
  const LIMBS = [[0, 1.8, 0, 1.75, .43], [0, .7, 0, -.5, .4], [0, .6, -1.35, 1.1, .24], [0, .6, 1.35, 1.1, .24], [-.12, -.5, -.95, -2.3, .29], [.12, -.5, .95, -2.3, .29]];
  // worn：被新雪磨圆，坑浅了，边塌了
  const pit = worn => (x, z) => {
    const Z = (z - DIP.z) / 1.08, X = (x - DIP.x) / 1.08 + .41 * Z; if (Math.abs(X) > 2.6 || Math.abs(Z) > 3.2) return 0; let d = 9;
    for (const [a, b, c, e, r] of LIMBS) { const u = c - a, v = e - b, t = clamp(((X - a) * u + (Z - b) * v) / (u * u + v * v)), q = Math.hypot(X - a - u * t, Z - b - v * t) - r, h = clamp(.5 + .5 * (d - q) / .14); d = lerp(d, q, h) - .14 * h * (1 - h); }
    return worn ? -.13 * (1 - smoother((d + .3) / .52)) + .02 * Math.exp(-(((d - .24) / .16) ** 2)) : -.27 * (1 - smoother((d + .2) / .3)) + .06 * Math.exp(-(((d - .24) / .13) ** 2));
  };
  const dug = worn => { const p = pit(worn), f = (x, z, d) => SLOPE.bare(x, z, d) + p(x, z); f.base = (x, z) => (SLOPE.bare.base || SLOPE.bare)(x, z) + p(x, z); return f; }, height = SLOPE.bare, PATCH = {scale: .7, table: [DIP.x - 6, DIP.x + 6, DIP.z - 7, DIP.z + 7, .06], rect: [60, 1020, 360, 380], heights: [dug(0), dug(1)]};

  // -------- 两天的光 --------
  // 0 到 1 是第一天，1 到 2 是夜里，2 到 3 是第二天
  const DARK = [2.62, 3.05, 3.48], sun3 = SLOPE.curve([[0, 0], [2.9, 1], [3.2, 2], [KEY, 2.855], [6.5, 3]]);
  const dusk = u => { const [a, m, b] = DARK; return u < m ? smoother((u - a) / (m - a)) : 1 - smoother((u - m) / (b - m)); }, cast = u => 1 - smoother((u - 2.6) / .3) + smoother((u - 3.2) / .3);
  const wear = SLOPE.curve([[0, 0], [2.6, .22], [3.4, .6], [6.5, .85]]);
  const LOOKS = [['morning', .5], ['day', 0], ['gold', .62]].map(([n, k]) => { const a = snowLook('day'), b = snowLook(n); return Object.fromEntries(Object.keys(a).map(c => [c, fMix(a[c], Array.isArray(b[c]) ? '#' + b[c].map(v => Math.round(v).toString(16).padStart(2, '0')).join('') : b[c], k)])); }), path = {az: [-34, 116], el: [20, 34, 18]}, casters = SLOPE.casters;

  // -------- 轨迹 --------
  // 每条先整条画好存成一张透明的小图，只记深浅，颜色照雪自己的几档重上（冷、暖两套）。每帧贴到她滑到的地方为止，所以颜色从头到尾不跳，也不发绿
  const num = c => c[0] === '#' ? hex(c) : c.match(/\d+/g).map(Number), lum = c => .3 * c[0] + .59 * c[1] + .11 * c[2], cvs = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const INK = [LOOKS[1], LOOKS[2]].map((L, i) => { const c = ['paper', 'half', 'sh1', 'sh2', 'sh3'].map(k => num(L[k])); return i ? c.map((v, j) => j ? [0, 1, 2].map(q => lerp(v[q], num(LOOKS[1][['paper', 'half', 'sh1', 'sh2', 'sh3'][j]])[q] * [1, .97, 1][q], j > 2 ? .4 : .22)) : v) : c; }).map(c => c.map((v, j) => j === 1 ? [v[0] + 3, v[1] - 4, v[2]] : j === 2 ? [v[0] + 6, v[1] - 4, v[2]] : v));      // 浅的两档绿压低一点：盖在暖的雪上，绿比红多就发灰绿
  function bakeRuns() {
    const d = {sun: [-.55, .5, -.55], colors: LOOKS[1], height}, P0 = num(LOOKS[1].paper), L0 = lum(P0), step = ['paper', 'half', 'sh1', 'sh2', 'sh3'].map(k => 1 - lum(num(LOOKS[1][k])) / L0), box = cvs(W, H), x = box.getContext('2d', {willReadFrequently: true});
    RUNS.forEach(r => {
      // 滑到第几成时在画面多高；两边各让出一点，剪到她脚下
      r.edge = Array.from({length: 401}, (_, i) => { const q = trackAt(r.pts, i / 400), m = r.width * .5 + .55, y = height(q.x, q.z), p = e => P3([q.x + q.dz * e, y, q.z - q.dx * e]); return {c: P3([q.x, y, q.z]), a: p(-m), b: p(m)}; });
      const xs = r.edge.flatMap(e => [e.a[0], e.b[0]]), L = Math.max(0, Math.floor(Math.min(...xs)) - 50), wide = Math.min(W, Math.ceil(Math.max(...xs)) + 50) - L;
      g.save(); fR(0, 0, W, H, LOOKS[1].paper); drawTrack(r.pts, {...d, width: r.width}); x.drawImage(cv, 0, 0, W, H); g.restore(); const im = x.getImageData(L, 0, wide, H), D = im.data; let l = W, t = H, R = 0, b = 0;
      const dark = new Float32Array(wide * H); for (let i = 0, j = 0; i < wide * H; i++, j += 4) { const v = 1 - (.3 * D[j] + .59 * D[j + 1] + .11 * D[j + 2]) / L0; if (v > .012) { dark[i] = v; const X = i % wide, Y = i / wide | 0; if (X < l) l = X; if (X > R) R = X; if (Y < t) t = Y; if (Y > b) b = Y; } }
      const w = R - l + 1, h = b - t + 1; r.x = l + L; r.y0 = t; r.img = INK.map(C => { const c = cvs(w, h), q = c.getContext('2d'), o = q.createImageData(w, h), A = o.data; for (let Y = 0; Y < h; Y++) for (let X = 0; X < w; X++) { const v = dark[(Y + t) * wide + X + l], k = (Y * w + X) * 4; if (!v) continue; let s = 0; while (s < 3 && v > step[s + 1]) s++; const f = clamp((v - step[s]) / (step[s + 1] - step[s])), a = C[Math.max(1, s)], e = C[s + 1]; for (let j = 0; j < 3; j++) A[k + j] = a[j] + (e[j] - a[j]) * f; A[k + 3] = 255 * (s ? 1 : f); } q.putImageData(o, 0, 0); return c; });
      if (r.y) { const at = r.at = SLOPE.curve(r.y), E = r.edge; r.k = u => { const v = at(u); let i = 1; while (i < 400 && E[i].c[1] < v) i++; return (i - 1 + clamp((v - E[i - 1].c[1]) / (E[i].c[1] - E[i - 1].c[1] || 1))) / 400; }; r.from = r.y[0][0]; r.to = r.y[r.y.length - 1][0]; }
    });
    g.clearRect(0, 0, W, H);
  }
  // 树影里只比影子深一点：先淡淡地压一遍，再取暗的那个。只贴到画面 y1 这么高为止：坡一路朝下，线头以上的都是滑过的
  function lay(im, x, y, y1, a = 1) { const h = Math.min(im.height, Math.round(y1) - y); if (h <= 0) return; for (const [op, k] of [['multiply', .3], ['darken', 1]]) { g.globalCompositeOperation = op; g.globalAlpha = a * k; g.drawImage(im, 0, 0, im.width, h, x, y, im.width, h); } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
  // 滑完的几条叠成一张；深浅和冷暖分成小格，变了才重叠
  let done = null;
  function drawRuns(u, warm) {
    const w = Math.round(warm * 12) / 12, L = RUNS.map((r, i) => { if (r.to > u) return null; const old = i ? lerp(1, r.fade, smoother((u - r.to) / 1.2)) : r.fade, night = i < 3 ? 1 - .18 * smoother((u - 2.8) / .6) : 1; return Math.round(old * night * 25) / 25; }), id = w + '|' + L.join();
    if (!done) { const l = Math.min(...RUNS.map(r => r.x)), R = Math.max(...RUNS.map(r => r.x + r.img[0].width)); done = {id: null, l, c: cvs(R - l, H)}; }
    if (done.id !== id) { const x = done.c.getContext('2d'); x.globalAlpha = 1; x.clearRect(0, 0, done.c.width, H); RUNS.forEach((r, i) => { if (L[i]) for (const [m, k] of [[0, 1], [1, w]]) { if (k < .02 || !m && w > .98) continue; x.globalAlpha = L[i] * k; x.drawImage(r.img[m], r.x - done.l, r.y0); } }); done.id = id; }
    lay(done.c, done.l, 0, H);
    for (const r of RUNS) if (r.y && u >= r.from && u < r.to) { const y = r.at(u) + 4; if (w < .98) lay(r.img[0], r.x, r.y0, y); if (w > .02) lay(r.img[1], r.x, r.y0, y, w); }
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
  const EDGE = Array.from({length: 22}, (_, i) => { const z = 60 - i * 2.8; return [lane(0, z) - 1.9 - z * .03 + .6 * Math.sin(z / 2.4), z]; }), MID = Array.from({length: 22}, (_, i) => { const z = 60 - i * 2.8; return [lane(4, z) + 2.6 + .5 * Math.sin(z / 2.6 + 1), z]; });
  const OTHER = [['skierA', EDGE, .1, .06], ['skierB', MID, .02, .05]];
  const shade = mixc(hex(PAL.sh2), hex(PAL.dusk), .25);
  const ride = (who, pts, k, d) => { const q = trackAt(pts, k), y = height(q.x, q.z), a = clamp(q.turn * 1.6, -1, 1), hero = who === 'hero', o = {who, lod: hero ? 1 : 2, pose: mixPose('carveL', 'carveR', .5 + .5 * a), ...SLOPE.big([q.x, y, q.z], hero ? 1.3 : 1.05, height), up: [0, .96, -.28], face: Math.atan2(q.dx, q.dz), sun: d.sun}; return {z: q.z, q, y, o, shadow: () => hero ? personShadow(o).draw(shade, cast(d.u), .02) : castShadow(q.x, q.z, {w: .85, h: 1.75, sun: d.sun, height, colors: d.colors, alpha: cast(d.u)}), draw: () => drawPerson(o)}; };
  const calm = p => pose(p, {head: [p.head[0], p.head[1] - 36, p.head[2]], mood: 'smile'});      // 抬着头往前看
  // 她：第一条还是内八字，晃来晃去；第二条半生不熟；后两条并着板压弯
  function hero(i, u, d) {
    const r = RUNS[i], k = r.k(u), m = ride('hero', r.pts, k, d), q = m.q, late = trackAt(r.pts, Math.max(0, r.k(Math.max(r.from, u - .13)))), t = clamp(late.turn * 1.6, -1, 1), v = u - r.from, wob = Math.sin(v * 9.5), p = m.o.pose;
    if (i === 1) { const w = mixPose('wedge', 'wobble', .3 + .3 * wob); m.o.pose = pose(w, {chest: [w.chest[0], w.chest[1], w.chest[2] - 9 * wob], hand: {L: [w.hand.L[0], w.hand.L[1] + .16 * wob, w.hand.L[2]], R: [w.hand.R[0], w.hand.R[1] - .2 * wob, w.hand.R[2]]}}); }
    else m.o.pose = calm(i === 2 ? mixPose(p, 'wedge', .4 + .12 * wob) : p);
    // 辫子晚一点才跟上：弯往哪边压，它就往外甩，还拖在身后
    const go = i === 4 ? 1 - .45 * smoother((u - 5.2) / .8) : 1, out = -(i === 1 ? .7 * Math.sin((v - .13) * 9.5) : 1.05 * t); m.o.swing = [q.dz * out - q.dx * .6 * go, .3 * go, -q.dx * out - q.dz * .6 * go];
    // 雪粉的小图按颜色存：一趟只用一套颜色，不然天色一变就每帧重做
    m.spray = () => { const s = Math.sign(q.turn) || 1, a = i === 1 ? .35 : i === 2 ? .5 : lerp(.35, .8, clamp(Math.abs(q.turn) * 2.2)); drawSpray([q.x, m.y + .05, q.z], [-q.dz * s * .8 - q.dx * .5, .5, q.dx * s * .8 - q.dz * .5], .35, {speed: 4.4, dur: .5, amount: a, size: i < 3 ? .28 : .36, sun: d.sun, height, colors: LOOKS[i % 2 ? 1 : 2]}); };
    return m;
  }
  shot(3, {cam: () => [550, 1420, -680],
    moments: () => [...[1, 2, 3, 4].map(i => ['s4_run' + i, `滑第 ${i} 条`, Math.max(0, RUNS[i].y[0][0]), RUNS[i].y[RUNS[i].y.length - 1][0], {who: 'hero'}]), ['s4_night', '天黑一次又亮', DARK[0], DARK[2]], ['s4_key', '稳稳压住一个弯', KEY, undefined, {who: 'hero'}]],
    draw(u) {
    view3(V); bakeSits(); if (!RUNS[0].img) bakeRuns();
    const K = sun3(u), k = K <= 2 ? K : K - 2, two = K >= 2, dk = dusk(u), t0 = K <= 1 ? 0 : K >= 2 ? 1 : K - 1;
    const d = drawDay('s4', k, {view: V, height, casters, path, n: 5, table: [-45, 30, 2, 130, .3], colors: LOOKS, cast: cast(u), patch: {...PATCH, k: wear(u)}}), C = {...snowLook('day'), ...d.colors}; d.u = u; view3(V);
    drawRuns(u, k <= 1 ? smoother(k * 2 - 1) : 1 - (k - 1));
    const men = OTHER.map(([w, p, a, v]) => ride(w, p, (a + v * u) % 1, d));
    RUNS.forEach((r, i) => { if (r.y && u >= r.from && u < r.to) men.push(hero(i, u, d)); });
    if (cast(u) > .01) men.forEach(m => m.shadow());
    const near = (id, look) => { const [, x, z, h] = SLOPE.TREES[0]; snowTree(id, x, z, h, {shape: 't0', sun: [-.8, .5, -.2], colors: LOOKS[look], height, px: 1000}); };
    const all = [...men.map(m => [m.z, () => { m.draw(); if (m.spray) m.spray(); }]), ...SLOPE.TREES.map(([k, x, z, h]) => [z, () => { if (k !== 't0') return d.tree(k, x, z, h, {px: 420}); if (t0 < 1) near('t0', 1); if (t0 > 0) { g.save(); g.globalAlpha = t0; near('t0w', 2); g.restore(); } }])];
    all.sort((a, b) => b[0] - a[0]).forEach(q => q[1]());
    SLOPE.lift(u + 4.6, C, (id, B, snow) => { const m = ((id % 5) + 5) % 5; if (m === 0 || m === 2 || m === 3) for (const [s, w] of m === 2 ? [[0, 'skierB']] : [[-.4, 'skierA'], [.42, m ? 'friend' : 'skierB']]) sitter(w, B(s, .04, 0), d.sun); snow(); });
    // 天黑一次：整片坡沉进夜蓝，飘一阵新雪，再亮起来
    if (dk > .002) { g.globalCompositeOperation = 'multiply'; g.globalAlpha = .82 * dk; fR(0, 0, W, H, PAL.eve); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.save(); g.globalAlpha = dk; snowfall(u, {seed: 4, density: .5, wind: .15, loop: 6.5, near: .3}); g.restore(); }
    paperGrain();
  }});
})();
