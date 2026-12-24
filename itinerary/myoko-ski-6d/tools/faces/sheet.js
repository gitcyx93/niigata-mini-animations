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
