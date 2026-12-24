// ======== 分镜 6：苗场，夜里 ========
// 布景和机位用第 0 镜的（SCN[0].stage）。人从车头后面走出来，酒店的人在门口鞠躬，三位进门前停下抬头看山；
// 最后 1.2 秒钟点从夜里走到清晨，人已经站在早上起步的位置，接回第 0 镜第一帧
(() => {
  const {stage, am, at, len, walked, turn, gaze, staff, NOSE, START, SPOT, BUS, CY, Z0, PUSH} = SCN[0], DAWN = 1.2;
  const LOOK = [3.2, 4.1];                                     // 看山停住的时刻
  function people(u, d) {
    if (u > d - DAWN) return am(0).people;                     // 只剩光在变
    const out = staff(smoother((u - 1.7) / .5) * (1 - smoother((u - 2.9) / .5)));
    for (const [who, a, turnAt] of [['g0', -.3, 0], ['g2', .3, .08], ['g1', .6, .14]]) {
      const pts = [...[...NOSE].reverse(), SPOT[who]], L = len(pts), v = 170, stop = .35, D = walked(u, a, v), dist = D < L - v * stop / 2 ? D : (() => { const s = clamp((D - (L - v * stop / 2)) / (v * stop)); return L - v * stop / 2 * (1 - s) ** 2; })();      // 站住前有 .35 秒减速
      if (dist <= 0) continue; const q = at(pts, dist), left = clamp((L - dist) / 14), look = smoother((u - LOOK[0] + .45 - turnAt) / .45) * (1 - smoother((u - LOOK[1] - turnAt) / .4));
      const base = turn(q.yaw, START, smoother((u - LOOK[0] + .3) / .3));
      out.push({who, X: q.X, Z: q.Z, o: {pose: left > 0 ? 'walk' : 'stand', go: left, ph: dist / 70 * Math.PI, ...gaze(base, look)}});
    }
    out.push({who: 'guide', X: SPOT.guide[0], Z: SPOT.guide[1], o: {pose: 'stand', yaw: 50, face: 'smile'}});
    return out;
  }
  shot(6, {
    cam: (u, d) => [0, CY, Z0 + PUSH * (1 - smoother(u / d))],
    draw: (u, d, t) => {
      const s = clamp((u - d + DAWN) / DAWN), h = s > 0 ? lerp(hourAt(CUT[6] + d - DAWN), 24 + HOUR[0][0], 1 - (1 - s) ** 2) : hourAt(t), tt = t - T;      // tt 到结尾正好是 0，和片头接上
      stage({h, t: tt, busX: BUS.X, people: people(u, d)});
      const a = wdTone(h).night; if (a > .01) snowing(tt, h, {n: 80, a, lights: [[770, 1100, 330]]});
    },
  });
})();
