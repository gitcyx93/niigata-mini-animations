// ======== 材质。四场共用，只有总筹划改 ========
// 真实感先靠光和体积（受光面、背光面、厚度、接触的影子），纹理只是最后一层，淡淡的，离远了几乎看不见。
// MAT.fill(种类, {a 浓淡, s 大小, rot 转角, x, y 纹理的原点})   把纹理盖在「当前路径」上（先 g.fill() 底色，再调用；路径不用重画）
// MAT.fill(种类, {path: Path2D, ...})                          盖在给定的 Path2D 上
// 种类：snow 雪粒（只有细颗粒和零星反光，不要成团，成团就像大理石）；wood 顺着 x 方向的木纹（竖木板 rot: Math.PI / 2）；stone 石头麻点；cloth 斜纹布；down 羽绒服的细褶（竖着的短褶，垂直于绗缝线）；wool 毛线针脚；plume 细羽
// s = 1 时一个纹理像素等于一个当前坐标单位。让它落到画面上约 1:1 最清楚：在 g.scale(k, k) 里画就用 s ≈ 1 / k
// 纹理跟着坐标系走：东西会动就在它自己的坐标系里盖，不要在画面坐标里盖（会像从纹理上滑过去）
// MAT.glints(t, [x0, y0, x1, y1], 个数, 种子, 颜色)            雪面上零星的反光，很小、很慢地明暗，不要多
// MAT.soft(x, y, rx, ry, a, rgb)                              接触影：东西压在雪上、木板上的那一圈暗
const MAT = (() => {
  const N = 256, tiles = {};
  const pn = (x, y, cx, cy, seed) => {                                     // 首尾相接的平滑噪声：横着 cx 格，竖着 cy 格
    x = x / N * cx; y = y / N * cy; const x0 = Math.floor(x), y0 = Math.floor(y), f = v => v * v * (3 - 2 * v), u = f(x - x0), v = f(y - y0);
    const h = (i, j) => rnd(((i % cx) + cx) % cx + (((j % cy) + cy) % cy) * 313, seed);
    return lerp(lerp(h(x0, y0), h(x0 + 1, y0), u), lerp(h(x0, y0 + 1), h(x0 + 1, y0 + 1), u), v) * 2 - 1;
  };
  const field = {                                                          // 返回 -1（暗）~ 1（亮）
    snow: (x, y) => .08 * pn(x, y, 7, 9, 901) + .3 * pn(x, y, 128, 128, 902) + .3 * (rnd(x + y * N, 903) * 2 - 1) + (rnd(x + y * N, 904) > .993 ? .9 : 0),
    wood: (x, y) => { const w = y + 9 * pn(x, y, 3, 5, 911) + 3 * pn(x, y, 6, 16, 912); return .45 * Math.sin(TAU * w / N * 15) ** 3 + .45 * pn(x, y, 5, 90, 913) + .3 * pn(x, y, 14, 128, 914) - (pn(x, y, 7, 118, 915) > .72 ? .5 : 0); },
    stone: (x, y) => .4 * pn(x, y, 8, 8, 921) + .4 * pn(x, y, 40, 40, 922) + .5 * pn(x, y, 120, 120, 923) + (rnd(x + y * N, 924) > .97 ? -.6 : 0),
    cloth: (x, y) => .45 * Math.sin(TAU * (x + y) / 4) * (.6 + .4 * pn(x, y, 60, 60, 931)) + .35 * pn(x, y, 100, 100, 932) + .3 * pn(x, y, 10, 8, 933),
down: (x, y) => .7 * pn(x, y, 34, 5, 941) * (.5 + .5 * pn(x, y, 6, 4, 944)) + .35 * pn(x, y, 60, 9, 942) + .2 * pn(x, y, 8, 6, 943)
  };
  const mk = () => { const c = document.createElement('canvas'); c.width = c.height = N; return [c, c.getContext('2d')]; };
  const strokes = {                                                        // 用笔画出来的两种
    wool: b => { b.lineCap = 'round'; for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) { const x = i * 16, y = j * 16; for (const [dx, dy, c, w] of [[0, 3, 'rgba(24,18,44,.75)', 7.5], [0, 0, 'rgba(255,250,240,.55)', 3.4]]) { b.strokeStyle = c; b.lineWidth = w; for (const oy of [0, -N, N]) { b.beginPath(); b.moveTo(x + 2 + dx, y + 1 + dy + oy); b.lineTo(x + 7.4 + dx, y + 13 + dy + oy); b.moveTo(x + 14 + dx, y + 1 + dy + oy); b.lineTo(x + 8.6 + dx, y + 13 + dy + oy); b.stroke(); } } } },
    plume: b => { b.lineCap = 'round'; b.lineWidth = 1.3; for (let i = 0; i < 620; i++) { const x = rnd(i, 951) * N, y = rnd(i, 952) * N, l = 7 + 9 * rnd(i, 953), lit = rnd(i, 954) > .5; b.strokeStyle = lit ? 'rgba(255,255,255,.8)' : 'rgba(90,112,160,.6)'; for (const ox of [0, N]) for (const oy of [0, -N]) { b.beginPath(); b.moveTo(x + ox, y + oy); b.quadraticCurveTo(x + ox - l * .5, y + oy + l * .2, x + ox - l, y + oy + l * .55); b.stroke(); } } }
  };
  function tile(kind) {
    if (tiles[kind]) return tiles[kind]; const [c, b] = mk();
    if (strokes[kind]) strokes[kind](b);
    else { const d = b.createImageData(N, N), f = field[kind]; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const v = clamp((f(x, y) + 1) / 2) * 2 - 1, i = (y * N + x) * 4, w = v > 0; const sn = kind === 'snow'; d.data[i] = w ? 255 : sn ? 112 : 26; d.data[i + 1] = w ? 252 : sn ? 132 : 32; d.data[i + 2] = w ? 246 : sn ? 186 : 62; d.data[i + 3] = Math.abs(v) * 255; } b.putImageData(d, 0, 0); }
    return tiles[kind] = b.createPattern(c, 'repeat');
  }
  function fill(kind, o = {}) {
    const p = tile(kind), k = o.s || 1; p.setTransform(new DOMMatrix().translate(o.x || 0, o.y || 0).rotate((o.rot || 0) * 180 / Math.PI).scale(k, k));
    const a = g.globalAlpha; g.globalAlpha = a * (o.a === undefined ? .2 : o.a); g.fillStyle = p; o.path ? g.fill(o.path) : g.fill(); g.globalAlpha = a;
  }
  function glints(t, [x0, y0, x1, y1], n, seed, rgb = [255, 255, 255]) {
    for (let i = 0; i < n; i++) { const m = Math.sin(TAU * (t * (3 + i % 4) / T + rnd(i, seed + 2))), k = clamp((m - .55) / .45); if (!k) continue; const v = rnd(i, seed + 1), x = lerp(x0, x1, rnd(i, seed)), y = lerp(y0, y1, v), r = 1 + 1.6 * v;
      g.fillStyle = css(rgb, .85 * k); g.beginPath(); g.moveTo(x, y - r * 2); g.lineTo(x + r * .6, y); g.lineTo(x, y + r * 2); g.lineTo(x - r * .6, y); g.fill(); g.beginPath(); g.moveTo(x - r * 2, y); g.lineTo(x, y + r * .6); g.lineTo(x + r * 2, y); g.lineTo(x, y - r * .6); g.fill(); }
  }
  const soft = (x, y, rx, ry, a = .35, rgb = [44, 56, 96]) => glowAt(rgb, a, x, y, rx, ry, 1.3);
  return {fill, glints, soft, tile};
})();
