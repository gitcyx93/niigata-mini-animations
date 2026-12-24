// ======== 时间表：全片唯一的一份 ========
// 每一镜、每一段路只写自己多长，开始的时刻都是算出来的：改一段，后面整体跟着挪。几镜、多长，照自己的剧本填
const DUR  = [6, 4.5, 4, 6.5, 6, 4.5, 5, 10.1];                             // 每一镜自己多长（秒），不含路
const HOUR = [[14, 14.6], [19, 19.2], [21, 21.1], [9, 15.5], [15, 15.3], [9.5, 9.6], [13, 13.2], [16.5, 17.2]];   // 每一镜里几点。第 4 镜是两天，自己在镜里走两遍

// 相邻两镜怎么接（k 是第 k 镜到第 k + 1 镜）：links/ 里登记过的走那段路，其余硬切
const LINK = DUR.slice(1).map((_, k) => LNK[k] ? 'ride' : 'cut');
const GAP  = LINK.map((_, k) => LNK[k] ? LNK[k].len : 0);             // 每一段路多长
const CUT  = (() => { const c = [0]; DUR.forEach((d, i) => c.push(+(c[i] + d - (LNK[i] && LNK[i].trim || 0) + (GAP[i] || 0)).toFixed(3))); return c; })();   // 每一镜从第几秒开始
const T = CUT[DUR.length];
const sceneAt = t => { let i = 0; while (i < CUT.length - 2 && t >= CUT[i + 1]) i++; return i; };          // 衔接的那几秒算在前一镜里
const linkAt = t => { const k = sceneAt(t); return GAP[k] && t >= CUT[k + 1] - GAP[k] ? k : -1; };        // 正在走第几段衔接，没有就是 -1
const hourAt = t => { const i = sceneAt(t), end = CUT[i + 1] - (GAP[i] || 0); if (linkAt(t) >= 0) { const s = t - end, L = LNK[i]; return L.hour ? L.hour(s) : lerp(HOUR[i][1], HOUR[i + 1][0], s / L.len); } return lerp(HOUR[i][0], HOUR[i][1], clamp((t - CUT[i]) / (end - CUT[i]))); };
