// ======== 时间表：全片唯一的一份。只有总筹划改 ========
// 每一镜、每一段衔接只写自己多长，开始的时刻都是算出来的：改一段，后面整体跟着挪，不用改别处的数字。剧本见 SCRIPT.md
//            苗场早 古町  斋藤  今代司 万代 居酒屋 苗场夜
const DUR  = [2.5,  8.4,  3.8,  6.9,  4.3, 4.9,  4.2];                // 每一镜自己多长（秒），不含衔接
const HOUR = [[7.2, 8.5], [12, 12.6], [13.4, 13.9], [15, 15.6], [16.3, 17], [18.8, 19.6], [21.5, 23]];   // 每一镜里天色从几点走到几点
const TICKET_IN = [[.35, 3.4], [3.2, 6.2], [.6, 4.2], [3.9, 6.8], [.4, 3.75], [1.9, 4.8], [-1.0, 3.1]];   // 票的出、收，从这一镜开始算；负的是还在路上就出
const TITLE_IN = [[0, 0, 4.3], [6, -.7, 4.2]];                       // 片名：[第几镜, 出, 收]，从这一镜开始算。夜里出来以后一直留到片尾，接上片头，早上随车开走才散

// 相邻两镜怎么接（k 是第 k 镜到第 k + 1 镜）：
//   links/ 里登记过的，走那一段路；door 从一间屋走进另一间，写在第 1、2 镜里（见 link.js）；其余是 wipe，近处的东西扫过去
const LINK = DUR.slice(1).map((_, k) => LNK[k] ? 'ride' : k === 1 ? 'door' : 'wipe');
const GAP  = LINK.map((_, k) => LNK[k] ? LNK[k].len : 0);             // 每一段衔接多长
const CUT  = (() => { const c = [0]; DUR.forEach((d, i) => c.push(+(c[i] + d - (LNK[i] && LNK[i].trim || 0) + (GAP[i] || 0)).toFixed(3))); return c; })();   // 每一镜从第几秒开始
const T = CUT[DUR.length];
const TICKET = TICKET_IN.map(([a, b], i) => [CUT[i] + a, CUT[i] + b]), TITLE = TITLE_IN.map(([i, a, b]) => [CUT[i] + a, CUT[i] + b]);
const sceneAt = t => { let i = 0; while (i < CUT.length - 2 && t >= CUT[i + 1]) i++; return i; };          // 衔接的那几秒算在前一镜里
const linkAt = t => { const k = sceneAt(t); return GAP[k] && t >= CUT[k + 1] - GAP[k] ? k : -1; };        // 正在走第几段衔接，没有就是 -1
const hourAt = t => { const i = sceneAt(t), end = CUT[i + 1] - (GAP[i] || 0); if (linkAt(t) >= 0) { const s = t - end, L = LNK[i]; return L.hour ? L.hour(s) : lerp(HOUR[i][1], HOUR[i + 1][0], s / L.len); } return lerp(HOUR[i][0], HOUR[i][1], clamp((t - CUT[i]) / (end - CUT[i]))); };
const PLACE_AT = CUT.map((c, i) => i && LNK[i - 1] ? c - GAP[i - 1] + (LNK[i - 1].place === undefined ? GAP[i - 1] / 2 : LNK[i - 1].place) : c);      // 左上角的地名什么时候换成第 i 镜的
const QUIET = LNK.flatMap((L, k) => L && L.quiet ? [L.quiet.map(s => CUT[k + 1] - GAP[k] + s)] : []);      // 底色太亮、白字看不清的几秒，左上角的地名先收起来
