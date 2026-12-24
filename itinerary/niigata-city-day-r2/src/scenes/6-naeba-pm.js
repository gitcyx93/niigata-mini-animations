// ======== 分镜 6：苗场，夜里 ========
// 布景和机位用第 0 镜的（SCN[0].stage）。人从车头后面走出来，走到早上起步的位置站住；最后 1.2 秒夜色转成清晨，接回第 0 镜第一帧
(() => {
  const A = SCN[0], {SPOT, BUS, CY, Z0, PUSH} = A, DAWN = 1.2;
  const BOW = [2.5, 3.7], WAVE = [3.0, 4.6];                   // 导游鞠躬、g1 回身挥手
  const hold = (u, a, b) => smoother((u - a) / .4) * (1 - smoother((u - b + .4) / .4));
  function people(u, d) {
    if (u > d - DAWN) return A.am(0).people;                   // 已经是早上站着的样子，只剩光在变
    const out = [];
    for (const [who, a] of [['g0', .05], ['g2', .5], ['g1', .85]]) {
      const pts = [[-60, 1100], [48, 1070], [62, 930], SPOT[who]], len = pts.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0), dist = Math.min(len, A.walked(u, a, 215));
      if (dist <= 0) continue; const [X, Z] = A.along(pts, dist), still = dist >= len, w = who === 'g1' ? hold(u, ...WAVE) : 0;
      out.push({who, X, Z, flip: w > .01, o: w > .01 ? {pose: 'wave', view: 'q', k: w, face: 'smile'} : {pose: still ? 'stand' : 'walk', view: still ? 'b' : 's', ph: dist / 70 * Math.PI}});
    }
    const k = hold(u, ...BOW); out.push({who: 'guide', X: SPOT.guide[0], Z: SPOT.guide[1], o: {pose: k > .01 ? 'bow' : 'stand', view: 'q', k}});
    return out;
  }
  let sheet = null;
  shot(6, {
    cam: (u, d) => [0, CY, Z0 + PUSH * (1 - smoother(u / d))],
    draw: (u, d, t) => {
      A.stage({n: 1, h: hourAt(t), sun: 0, busX: BUS.X, people: people(u, d), u});
      snowing(t, hourAt(t), {n: 90});
      const s = smoother((u - d + DAWN) / DAWN); if (s <= 0) return;
      sheet = sheet || Object.assign(document.createElement('canvas'), {width: W, height: H});      // 每次整张重画，不留上一帧
      const keep = g; g = sheet.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
      try { A.stage(A.am(0)); } finally { g = keep; }
      g.globalAlpha = s; g.drawImage(sheet, 0, 0); g.globalAlpha = 1;
    },
  });
})();
