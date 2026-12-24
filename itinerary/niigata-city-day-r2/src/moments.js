// ======== 动作时刻表 ========
// 声音照这张表对。数字不在这里写：每一镜、每段路在自己的文件里用 moments(d) 把画动画的那几个数登记出来，这里只收齐、换算。
// moments(d) 返回一串 [编号, 是什么, 起, 止, 别的]，起止从那一镜或那段路开始算（秒），一下子的事不写止；别的里可以写 who（谁）、drawn: false（画面里看不见，是推出来的）。
// 编号定了就不改、不挪作他用：声音那边按编号认。画面播放用不到这个文件，tools/moments.cjs 和 tools/check.cjs 才调用
const LIP = .9;                                                          // 端到嘴边算碰到：端起的动作做到九成，碗沿正好碰上嘴唇（看图量的，抹茶碗和酒杯都合）
// f(u) 在 [a, b] 里第一次够到 v 是什么时候。没有就是 undefined
function firstAt(f, v, a, b) {
  for (let i = 0, n = Math.ceil((b - a) / .005), p = a; i <= n; i++) { const u = Math.min(b, a + i * .005); if (f(u) >= v) { if (!i) return a; let lo = p, hi = u; for (let j = 0; j < 40; j++) { const m = (lo + hi) / 2; f(m) >= v ? hi = m : lo = m; } return hi; } p = u; }
}
// 走路的落脚：每走 STRIDE 厘米一步（people.js 的 footAt，脚跟在相位整圈时着地）。dist(u) 是走过的厘米，走到 L 为止；stand：走到头是站住的，悬着的那只脚也放下来
function footfalls(id, who, dist, L, a, b, stand) {
  const out = []; for (let n = 1; n * STRIDE < L; n++) out.push([`${id}_${who}_${n}`, '落脚', firstAt(dist, n * STRIDE, a, b), undefined, {who}]);
  if (stand) out.push([`${id}_${who}_stand`, '站住，收脚', firstAt(dist, L, a, b), undefined, {who}]); return out;
}
function momentsAll(fps = 30) {
  const N = DUR.length, r3 = v => +v.toFixed(3), from = k => CUT[k + 1] - GAP[k];
  const scenes = DUR.map((_, i) => ({scene: i, start: r3(CUT[i]), end: r3(i < N - 1 ? from(i) : T)}));
  // 第 1 到第 2 镜是走过一扇门：这段路占着第 1 镜的尾和第 2 镜的头，不另算时间
  const links = GAP.map((n, k) => n ? {link: k, start: r3(from(k)), end: r3(CUT[k + 1])} : LINK[k] === 'door' ? {link: k, start: r3(DOOR.GO), end: r3(DOOR.GO + DOOR.LEN), inside: 'scenes'} : null).filter(Boolean);
  // 落在外面的（比如第 6 镜的人在路上就下车了）换到它真正所在的那一段
  const line = DUR.flatMap((_, i) => [{k: 'scene', i, a: CUT[i], z: i < N - 1 ? from(i) : T, def: SCN[i]}, ...(GAP[i] ? [{k: 'link', i, a: from(i), z: CUT[i + 1], def: LNK[i]}] : [])]), moments = [], seen = new Set();
  line.forEach((L, j) => { for (const [id, what, at, end, more] of L.def.moments ? L.def.moments(L.z - L.a) : []) {
    if (!Number.isFinite(at) || end !== undefined && !(end >= at)) throw Error(`时刻表：${id} 的时刻不对（${at}，${end}）`); if (seen.has(id)) throw Error(`时刻表：编号 ${id} 重了`); seen.add(id);
    let n = j; const t = L.a + at; if (at < 0) while (n > 0 && t < line[n].a) n--; else if (at >= L.z - L.a) while (n < line.length - 1 && t >= line[n].z) n++;
    if (t < 0 || t >= T) throw Error(`时刻表：${id} 在片子外面`); const q = line[n], d = L.a - q.a; moments.push({t, o: {id, [q.k]: q.i, at: r3(at + d), end: end === undefined ? null : r3(end + d), what, ...more}}); } });
  moments.sort((a, b) => a.t - b.t);
  const frames = []; for (let i = 0; i < T * fps; i++) { const c = camFor(i / fps); frames.push([c.x, c.y, c.z].map(v => +v.toFixed(2) + 0)); }
  return {length: r3(T), scenes, links, moments: moments.map(m => m.o), camera: {fps, frames}};
}
