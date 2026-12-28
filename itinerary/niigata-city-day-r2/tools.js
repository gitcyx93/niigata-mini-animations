// 只给 ../tools/ 里的工具看，不进成片
const MOMENTS_NOTE = ['link 1 是走过一扇门，占着第 1 镜的尾和第 2 镜的头，不另算时间。'];
// 要查底色的两块字：到站说明、片名
const textBoxes = t => [...Object.entries(SAY).filter(([k, {at: [a, b]}]) => t >= CUT[k] + a + .4 && t <= CUT[k] + b - .4).map(() => [80, 84, 600, 160]), ...(TITLE.some(([a, b]) => t >= a && t <= b) ? [[80, 130, 820, 360]] : [])];
