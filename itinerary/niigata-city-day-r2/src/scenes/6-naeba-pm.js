// ======== 分镜 6：苗场，夜里 ========
// 布景和机位用第 0 镜的（SCN[0].stage）。三位客人从车头后面走出来，站定，抬头看山（停住）；
// 导游向他们鞠躬，红帽客人挥手（停住）；酒店的人随后鞠躬。最后 1.1 秒从夜里走到清晨，人已经是第 0 镜第一帧的样子
(() => {
  const {stage, am, at, len, walked, turn, gaze, staff, NOSE, START, SPOT, BUS, CY, Z0, PUSH} = SCN[0], DAWN = 1.1;
  // 天亮时每 .05 秒走到几点。是量了整幅画面的平均亮度反推的：亮度匀着往上走，钟点自己有快有慢（夜色只在 4.8–6.6 点退去）；
  // 最后 .25 秒慢下来走 6.4–7.2 点，让山尖一点点染上光
  const CLOCK = [22.75, 28.959, 29.106, 29.217, 29.307, 29.389, 29.463, 29.538, 29.614, 29.685, 29.758, 29.831, 29.906, 29.981, 30.058, 30.15, 30.247, 30.38, 30.544, 30.708, 30.872, 31.036, 31.2];
  const LOOK = [2.25, 3.05], BOW = [3.65, 4.4], WAVE = [3.85, 4.6], STAFF = [4.7, 5.05];      // 各自停住的起止
  const pulse = (u, [a, b], i = .35, o = .35) => smoother((u - a + i) / i) * (1 - smoother((u - b) / o));
  function people(u, d) {
    if (u > d - DAWN) return am(0).people;                     // 只剩光在变
    const out = staff(pulse(u, STAFF, .4, .35));
    for (const [who, a, turnAt] of [['g0', -.75, 0], ['g2', -.35, .05], ['g1', -.05, .1]]) {
      const pts = [...[...NOSE].reverse(), SPOT[who]], L = len(pts), v = 205, stop = .35, D = walked(u, a, v), dist = D < L - v * stop / 2 ? D : (() => { const s = clamp((D - (L - v * stop / 2)) / (v * stop)); return L - v * stop / 2 * (1 - s) ** 2; })();      // 站住前有 .35 秒减速
      if (dist <= 0) continue; const q = at(pts, dist), left = clamp((L - dist) / 14), look = pulse(u, [LOOK[0], LOOK[1] + turnAt], .4 - turnAt), wave = who === 'g0' ? pulse(u, WAVE) : 0;
      const base = turn(turn(q.yaw, START, smoother((u - LOOK[0] + .3) / .3)), -50, wave);      // 挥手时身子朝镜头侧一点，手和脸都看得见
      out.push({who, X: q.X, Z: q.Z, o: {go: left, ph: dist / 70 * Math.PI, ...gaze(base, look), ...(wave > 0 ? {pose: 'wave', arm: 'r', k: wave, ph: undefined, go: undefined} : {pose: left > 0 ? 'walk' : 'stand'})}});
    }
    // 导游最先下车，绕过车头，在车头边站定，转过身来等客人
    const k = pulse(u, BOW), path = [...[...NOSE].reverse(), SPOT.guide], dg = walked(u, -1.25, 205), q = at(path, dg);
    if (dg > 0) out.push({who: 'guide', X: q.X, Z: q.Z, o: q.end ? {pose: k > 0 ? 'bow' : 'stand', yaw: turn(q.yaw, 50, smoother((dg - len(path)) / 60)), k, face: 'smile'} : {pose: 'walk', yaw: q.yaw, ph: dg / 70 * Math.PI, face: 'smile'}});
    return out;
  }
  let ready = false;
  shot(6, {
    people,                                                    // 给第 5→6 段：u 是负的，人已经在下车
    cam: (u, d) => [0, CY, Z0 + PUSH * (1 - smoother(u / d))],
    draw: (u, d, t) => {
      const s = clamp((u - d + DAWN) / DAWN) * (CLOCK.length - 1), i = Math.min(CLOCK.length - 2, Math.floor(s)), h = s > 0 ? lerp(CLOCK[i], CLOCK[i + 1], s - i) : hourAt(t), tt = t - T;      // tt 到结尾正好是 0，和片头接上
      if (s > 0 && !ready) { ready = true; for (let k = 0; k <= Math.ceil((7.2 - 6.35) / 2.3 * WD_LIT); k++) wdNaebaLit(k); }      // 天亮要用的几张雪山，开播前空画到这里时一次画好，播放时不顿
      stage({h, t: tt, busX: BUS.X, people: people(u, d)});
      const a = wdTone(h).night; if (a > .01) snowing(tt, h, {n: 80, a, lights: [[770, 1100, 330]]});
    },
  });
})();
