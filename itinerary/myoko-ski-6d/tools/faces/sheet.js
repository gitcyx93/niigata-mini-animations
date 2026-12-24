// 定妆稿：主角一行五格（小脸那格左边原尺寸，右边同一张放大三倍）；朋友一行。只给 faces.cjs 用，脸在 src/heroine.js
window.FACES = (whos, only) => {
  const {M, css, form, ink, away} = HEROINE.tools, SC = 2.2, CW = 780, CH = 960, N = only ? only.length : 5, cv = document.createElement('canvas'); cv.width = N * CW; cv.height = whos.length * CH; const x = cv.getContext('2d'), old = g; g = x;
  // 雪衣：立领、鼓、肩收着
  const coat = (dx = 0, dy = 0) => L => { const K = L.coat; g.save(); g.translate(dx, dy);
    form([[-80, 100], [-40, 86], [40, 86], [80, 100], [86, 150], [-86, 150]], K[2]); form([[-31, 60], [31, 60], [35, 134], [-35, 134]], L.skin[1]);
    form([[-84, 148], [-150, 158], [-204, 200], [-232, 290], [-240, 480], [240, 480], [232, 290], [204, 200], [150, 158], [84, 148]], K[0], q => { away(q, L, 70, K[1]); for (const y of [254, 344]) ink([[-240, y - 6], [-120, y + 14], [0, y], [120, y + 14], [240, y - 6]], K[2], 7, .55, .7); });
    form([[-88, 108], [-58, 126], [0, 136], [58, 126], [88, 108], [106, 140], [98, 182], [50, 202], [0, 206], [-50, 202], [-98, 182], [-106, 140]], K[0], q => away(q, L, 34, K[1])); ink([[0, 138], [1, 260], [0, 480]], K[2], 6, .9, .9); g.restore(); };
  // 泡汤：细脖子、窄肩，水到锁骨
  const bare = L => { const S = L.skin; form([[-20, 40], [70, 26], [58, 62], [44, 92], [42, 126], [70, 146], [110, 164], [138, 196], [150, 300], [-108, 300], [-98, 206], [-76, 172], [-42, 150], [-22, 128], [-17, 96]], S[0], q => { form([[-40, 40], [90, 20], [80, 90], [34, 108], [0, 106], [-40, 88]], S[1]); away(q, L, 46, S[1]); });
    g.fillStyle = css(M('water', 'skinSh', .1)); g.beginPath(); g.moveTo(-400, 224); g.bezierCurveTo(-120, 204, 120, 200, 400, 192); g.lineTo(400, 500); g.lineTo(-400, 500); g.fill(); ink([[-104, 210], [-40, 206], [50, 203], [146, 199]], M('amber', 'paper', .4), 3, .8); };
  const small = who => { for (const [f, x, y] of [[1, -270, -60], [3, 60, -40]]) { g.save(); g.translate(x / SC, y / SC); g.scale(.375 / SC * f, .375 / SC * f); HEROINE.head(who, {yaw: .42, pitch: .06, roll: .06, k: .45, look: [.3, 0], hat: 1, goggles: 1, small: 1}, coat(0, 4)); g.restore(); } };
  const CELL = [
    who => HEROINE.head(who, {yaw: .48, pitch: .03, roll: .04, k: .35, look: [.25, 0], hat: 1, goggles: 1}, coat(0, 4)),
    who => HEROINE.head(who, {pitch: -.04, roll: -.05, k: 1, eye: 0, mouth: 1, hat: 1, goggles: 1}, coat(0, 4)),
    who => HEROINE.head(who, {yaw: .5, pitch: .3, roll: .26, k: .6, eye: .85, mouth: .45, look: [.4, .8], hat: 1, light: 'fire'}, coat(-24, 10)),
    who => HEROINE.head(who, {yaw: -.5, pitch: -.16, roll: .16, k: .25, eye: 0, mouth: .3, brow: 2, up: 1, towel: 1, light: 'lamp', flush: 1.5}, bare),
    small,
  ], BG = [['sh2', 'sh1'], ['sh2', 'sh1'], ['eve2', 'eve2'], ['clothSh', 'bark'], ['sh2', 'half']];
  whos.forEach((w, r) => (only || [0, 1, 2, 3, 4]).forEach((c, i) => { g.save(); g.translate(i * CW, r * CH); g.beginPath(); g.rect(0, 0, CW - 6, CH - 6); g.clip(); const q = g.createLinearGradient(0, 0, 0, CH); q.addColorStop(0, css(BG[c][0])); q.addColorStop(1, css(c === 2 ? M('skinSh', 'eve2', .45) : c === 3 ? M('clothSh', 'skinSh', .3) : BG[c][1])); g.fillStyle = q; g.fillRect(0, 0, CW, CH); g.translate(CW / 2 - (c === 3 ? 60 : 0), c === 4 ? CH / 2 : c === 3 ? 480 : 565); g.scale(SC, SC); CELL[c](w); g.restore(); }));
  g = old; return cv.toDataURL('image/png');
};

// 转面表：每行一个低头角度（低 25、平、仰 25，最后一行大笑），每列左右 0、20、40、60、80 度。o 里可以再加穿戴
window.TURNS = (who, o = {}, yaws = [0, 20, 40, 60, 80], rows = [[25, {}], [0, {}], [-25, {}], [0, {k: 1, eye: 0, mouth: 1}]], z = 1.35) => {
  const c = document.createElement('canvas'), w = 270 * z, h = 300 * z, old = g; c.width = w * yaws.length; c.height = h * rows.length; const x = c.getContext('2d'); g = x; x.fillStyle = PAL.sh1; x.fillRect(0, 0, c.width, c.height);
  rows.forEach(([p, e], r) => yaws.forEach((a, i) => { x.save(); x.beginPath(); x.rect(i * w, r * h, w - 3, h - 3); x.clip(); x.translate((i + .5) * w, (r + .56) * h); x.scale(z, z); HEROINE.head(who, {k: .3, yaw: a * Math.PI / 180, pitch: p * Math.PI / 180, ...o, ...e}); x.restore(); }));
  g = old; return c.toDataURL();
};
// 连着 12 格：上面左转到右，中间低头到仰头（转 30 度的脸），下面是朋友左转到右
window.SWEEP = () => {
  const c = document.createElement('canvas'), n = 12, w = 260, h = 330, old = g; c.width = n * w; c.height = 3 * h; g = c.getContext('2d'); g.fillStyle = PAL.sh1; g.fillRect(0, 0, c.width, c.height);
  for (let r = 0; r < 3; r++) for (let i = 0; i < n; i++) { const t = i / (n - 1) * 2 - 1; g.save(); g.beginPath(); g.rect(i * w, r * h, w - 2, h - 2); g.clip(); g.translate((i + .5) * w, (r + .6) * h); g.scale(1.05, 1.05); HEROINE.head(r > 1 ? 'friend' : 'hero', {hat: 1, goggles: r < 2 ? 1 : 0, yaw: r === 1 ? .52 : t * 1.4, pitch: r === 1 ? -t * .5 : 0}); g.restore(); }
  g = old; return c.toDataURL();
};
// 每一镜的脸放大到 600 高
window.CROPPED = list => {
  const n = 600, c = document.createElement('canvas'), col = 4, m = list.length + 2, x = c.getContext('2d'), old = g; c.width = col * n; c.height = Math.ceil(m / col) * n; x.imageSmoothingQuality = 'high'; x.fillStyle = PAL.sh1; x.fillRect(0, 0, c.width, c.height); window.NOTEXT = true;
  for (const [i, o] of [{yaw: .42, pitch: .06, k: .3}, {yaw: .7, k: .3}].entries()) { g = x; g.save(); g.beginPath(); g.rect(i * n, 0, n - 4, n - 4); g.clip(); g.translate((i + .5) * n, 350); g.scale(1.9, 1.9); HEROINE.head('hero', {hat: 1, goggles: 1, ...o}); g.restore(); } g = old;
  list.forEach(([name, t, cx, cy, s], k) => { render(t); const i = k + 2, X = i % col * n, Y = (i / col | 0) * n; x.drawImage(document.getElementById('c'), cx - s / 2, cy - s / 2, s, s, X, Y, n - 4, n - 4); x.fillStyle = '#c22'; x.font = '26px sans-serif'; x.fillText(name, X + 12, Y + 34); });
  return c.toDataURL();
};
