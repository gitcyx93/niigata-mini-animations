// ======== 分镜 6：苗场，夜里 ========
// 布景和机位用第 0 镜的（SCN[0].stage）。车一停，三位客人和导游一起从车头后面出来，站定；导游鞠躬、红帽客人挥手、酒店的人鞠躬，前后叠着做（停住）。
// 票和片名在车进站时就出了。最后 1.1 秒从夜里走到清晨，人已经是第 0 镜第一帧的样子
(() => {
  const {stage, am, at, len, walked, turn, staff, NOSE, START, SPOT, BUS, drift, driftV} = SCN[0], DAWN = 1.1;
  // 天亮时每 .05 秒走到几点。是量了整幅画面的平均亮度反推的：亮度匀着往上走，钟点自己有快有慢（夜色只在 4.8–6.6 点退去）；
  // 最后 .25 秒慢下来走 6.4–7.2 点，让山尖一点点染上光
  const CLOCK = [lerp(...HOUR[6], 1 - DAWN / DUR[6]), 28.959, 29.106, 29.217, 29.307, 29.389, 29.463, 29.538, 29.614, 29.685, 29.758, 29.831, 29.906, 29.981, 30.058, 30.15, 30.247, 30.38, 30.544, 30.708, 30.872, 31.036, 31.2];
  const BOW = [1.45, 2.45], WAVE = [1.65, 2.7], STAFF = [1.9, 2.65];      // 各自停住的起止
  const pulse = (u, [a, b], i = .35, o = .35) => smoother((u - a + i) / i) * (1 - smoother((u - b) / o));
  const WALK = [['g0', -1.0, 255], ['g2', -.78, 255], ['g1', -.56, 255]], LAST_OFF = [-.3, 240], BRAKE = .35;      // 谁、第几秒下车、每秒走多少厘米；LAST_OFF 是导游，最后一个下车；BRAKE 站住前减速多少秒
  const path = who => [...[...NOSE].reverse(), SPOT[who]];
  const gone = (u, a, v, L) => { const D = walked(u, a, v); if (D < L - v * BRAKE / 2) return D; const s = clamp((D - (L - v * BRAKE / 2)) / (v * BRAKE)); return L - v * BRAKE / 2 * (1 - s) ** 2; };      // 从 a 秒走起，此刻走了多少厘米，走到 L 站住
  function people(u, d, lag = 0) {                           // lag：车离停稳还差多少厘米，刚下车的人跟着车走
    if (u > d - DAWN) return am(0).people;                     // 只剩光在变
    const out = staff(pulse(u, STAFF, .4, .35));
    for (const [who, a, v] of WALK) {
      const pts = path(who), L = len(pts), dist = gone(u, a, v, L);
      if (dist <= 0) continue; const q = at(pts, dist), left = clamp((L - dist) / 14), wave = who === 'g0' ? pulse(u, WAVE) : 0;
      const base = turn(turn(q.yaw, START, 1 - smoother(left)), -50, wave);      // 挥手时身子朝镜头侧一点，手和脸都看得见
      out.push({who, X: q.X - lag, Z: q.Z, o: {go: left, ph: dist / STRIDE * Math.PI, yaw: base, face: 'smile', ...(wave > 0 ? {pose: 'wave', arm: 'r', k: wave, ph: undefined, go: undefined} : {pose: left > 0 ? 'walk' : 'stand'})}});
    }
    // 导游最后一个下车，绕过车头就在车头边站定，和往酒店走的客人不交叉
    const k = pulse(u, BOW), way = path('guide'), dg = walked(u, ...LAST_OFF), q = at(way, dg);
    if (dg > 0) out.push({who: 'guide', X: q.X - lag, Z: q.Z, o: q.end ? {pose: k > 0 ? 'bow' : 'stand', yaw: turn(q.yaw, 50, smoother((dg - len(way)) / 60)), k, face: 'smile'} : {pose: 'walk', yaw: q.yaw, ph: dg / STRIDE * Math.PI, face: 'smile'}});
    return out;
  }
  let ready = false;
  shot(6, {
    // 车门在背面，画面里没有开门的动作：第一位客人出来就算开门
    moments: d => {
      const last = d - DAWN, L = w => len(path(w));
      return [['bus_door_open', '开车门，第一位出来', Math.min(...WALK.map(w => w[1])), undefined, {drawn: false}], ...WALK.flatMap(([w, a, v]) => footfalls('step_pm', w, u => gone(u, a, v, L(w)), L(w), a, last, true)), ...footfalls('step_pm', 'guide', u => walked(u, ...LAST_OFF), L('guide'), LAST_OFF[0], last, true)];
    },
    people,                                                    // 给第 5→6 段：u 是负的，人已经在下车
    cam: (u, d) => drift(u - d), vin: driftV(-DUR[6]),
    draw: (u, d, t) => {
      const s = clamp((u - d + DAWN) / DAWN) * (CLOCK.length - 1), i = Math.min(CLOCK.length - 2, Math.floor(s)), h = s > 0 ? lerp(CLOCK[i], CLOCK[i + 1], s - i) : hourAt(t), tt = t - T;      // tt 到结尾正好是 0，和片头接上
      if (s > 0 && !ready) { ready = true; for (let k = 0; k <= Math.ceil((7.2 - 6.35) / 2.3 * WD_LIT); k++) wdNaebaLit(k); }      // 天亮要用的几张雪山，开播前空画到这里时一次画好，播放时不顿
      stage({h, t: tt, busX: BUS.X, people: people(u, d)});
      const a = wdTone(h).night; if (a > .01) snowing(tt, h, {n: 80, a, lights: [[770, 1100, 330]]});
    },
  });
})();
