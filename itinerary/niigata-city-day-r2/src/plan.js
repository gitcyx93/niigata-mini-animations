// ======== 时间表：全片唯一的一份。只有总筹划改 ========
const T = 47.2;
//            苗场早  古町   斋藤  今代司  万代  居酒屋  苗场夜
const CUT  = [0,     4.9,  16.2, 22.2,  29.2, 34.2,  40.7,  T];        // 每一镜从第几秒开始
const HOUR = [[7.2, 8.6], [12, 12.6], [13.4, 13.9], [15, 15.6], [16.3, 17], [18.8, 19.6], [21.5, 23]];   // 每一镜里天色从几点走到几点
const TICKET = [[1.0, 3.7], [10.7, 14.0], [17.4, 21.8], [25.4, 28.5], [30.0, 33.7], [37.1, 40.0], [42.5, 46.7]];   // 每张票的出、收时刻
const TITLE = [[0, 4.2], [41.8, 46.8]];                             // 片名只在开头和结尾
const sceneAt = t => { let i = 0; while (i < CUT.length - 2 && t >= CUT[i + 1]) i++; return i; };
const hourAt = t => { const i = sceneAt(t), k = clamp((t - CUT[i]) / (CUT[i + 1] - CUT[i])); return lerp(HOUR[i][0], HOUR[i][1], k); };
const QUIET = [[3.85, 5.65]];                                       // 画面整个是金的，白字看不清，左上角的地名先收起来
// 相邻两镜怎么接：paint 从金屏风的画里退出来；door 从一间屋走进另一间；wipe 近处的东西扫过去（见 link.js）
const LINK = ['paint', 'door', 'wipe', 'wipe', 'wipe', 'wipe'];
