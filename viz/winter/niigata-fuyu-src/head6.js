// ======== 冬日新潟 v6：四个镜头，一天的行程 ========
// 新潟站的站台（天亮前）→ 瓢湖（清晨）→ 月冈温泉街（傍晚）→ 万代桥（夜）。镜头之间直切，机位不动，动的是画面里的东西。
// 每个镜头都是一个真实的三维场景：x 向右、y 向上、z 往画面深处，用同一套透视投到画面上。
// 片名固定在左下，四个镜头里分别立在站台的雪上、湖水里、足汤里、河水里。
// 天鹅是线索：站台上空飞过一队 → 湖上起飞 → 傍晚从温泉街上空飞回 → 夜里掠过桥，接回开头。
const T = 30, FOCAL = 1500, CY = 760, LOOP = 1e6;
const R = rnd;
const CUTS = [0, 6.6, 14.4, 22, 30];
const X_ONSEN = 0, X_BRIDGE = 0, STW = 5;
let CAM = {x: 0, h: 2, p: 0, cp: 1, sp: 0, hz: 760};
function setCam(h, p) { CAM = {x: 0, h, p, cp: Math.cos(p), sp: Math.sin(p)}; CAM.hz = CY - FOCAL * Math.tan(p); }
function proj(x, y, z) {
  const dy = y - CAM.h, zc = z * CAM.cp - dy * CAM.sp, yc = dy * CAM.cp + z * CAM.sp, s = FOCAL / Math.max(.5, zc);
  return {x: W / 2 + (x - CAM.x) * s, y: CY - yc * s, s, zc};
}
const wrapX = x => x;
const groundY = (z, y = 0) => proj(0, y, z).y;
const PAL = {
  tw:   {skyT: [26, 36, 78],   skyM: [84, 92, 150],  skyH: [226, 160, 160], snowF: [170, 178, 218], snowN: [112, 126, 186], line: [78, 92, 152],  watF: [226, 176, 176], watN: [22, 34, 76],   mt1: [110, 120, 178], mt2: [146, 154, 202], tree: [52, 60, 102],  cedar: [40, 56, 90],  tsnow: [206, 214, 240], swan: [238, 242, 252], shade: [150, 164, 206], ink: 1, glow: .0},
  dawn: {skyT: [92, 120, 182], skyM: [200, 190, 212], skyH: [255, 214, 180], snowF: [230, 222, 232], snowN: [198, 206, 234], line: [140, 154, 200], watF: [252, 216, 192], watN: [62, 86, 140],  mt1: [150, 160, 206], mt2: [192, 196, 226], tree: [74, 82, 118],  cedar: [56, 78, 100], tsnow: [240, 240, 250], swan: [252, 252, 253], shade: [168, 178, 214], ink: 1, glow: .5},
  gold: {skyT: [84, 112, 172], skyM: [206, 176, 176], skyH: [255, 208, 146], snowF: [244, 216, 190], snowN: [206, 198, 218], line: [170, 152, 174], watF: [254, 228, 186], watN: [86, 106, 150], mt1: [140, 132, 176], mt2: [184, 164, 190], tree: [96, 76, 74],   cedar: [62, 72, 70],  tsnow: [255, 244, 228], swan: [255, 248, 236], shade: [204, 172, 150], ink: 0, glow: .8},
  set:  {skyT: [46, 62, 118],  skyM: [150, 128, 170], skyH: [250, 176, 148], snowF: [200, 184, 212], snowN: [136, 142, 194], line: [98, 104, 160], watF: [246, 190, 168], watN: [40, 54, 100],  mt1: [128, 128, 180], mt2: [166, 158, 202], tree: [62, 64, 104],  cedar: [44, 54, 88],  tsnow: [220, 214, 236], swan: [246, 240, 246], shade: [160, 160, 200], ink: 1, glow: .35},
  night: {skyT: [14, 20, 52],  skyM: [44, 52, 104],  skyH: [116, 104, 150], snowF: [130, 140, 190], snowN: [84, 96, 156],  line: [60, 72, 130],  watF: [96, 96, 150],   watN: [12, 20, 52],   mt1: [70, 80, 140],   mt2: [96, 104, 160], tree: [40, 46, 86],   cedar: [30, 42, 74],  tsnow: [190, 198, 230], swan: [232, 236, 250], shade: [140, 152, 198], ink: 1, glow: 0},
};
let PA = PAL.tw;
function palMix(a, b, k) { a = PAL[a]; b = PAL[b]; PA = {}; for (const key in a) PA[key] = Array.isArray(a[key]) ? a[key].map((v, n) => lerp(v, b[key][n], k)) : lerp(a[key], b[key], k); }
const rgb = (c, al = 1) => `rgba(${Math.round(c[0])},${Math.round(c[1])},${Math.round(c[2])},${al})`;
const mix = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
const hazed = (c, z, k = 1) => mix(c, PA.snowF, clamp(Math.pow(z / 520, 1.1)) * .8 * k);
// 片名在这个镜头里的状态：积雪多少、水波多大、有没有倒影、风从几秒吹到几秒
let TST = {snow: 1, amp: .3, refl: true}, GUST0 = -9, GUST1 = -8;
const snowAmt = t => TST.snow, rippleAmt = t => TST.amp;
let lookUp = t => 0;
function skyGrad(hz) {
  const gr = g.createLinearGradient(0, 0, 0, hz + 40);
  gr.addColorStop(0, rgb(PA.skyT)); gr.addColorStop(clamp((hz - 420) / (hz + 40), .05, .8), rgb(PA.skyM)); gr.addColorStop(clamp((hz - 60) / (hz + 40), .1, .97), rgb(PA.skyH)); gr.addColorStop(1, rgb(PA.skyH));
  g.fillStyle = gr; g.fillRect(0, 0, W, hz + 40);
}
function line3(a, b, w, col) { const p = proj(...a), q = proj(...b); g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(q.x, q.y); g.stroke(); }
function flatQuad(x0, x1, z0, z1, y, col) { g.fillStyle = col; quad([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], y); g.fill(); }
