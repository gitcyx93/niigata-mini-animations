// ======== 合成。只有总筹划改 ========
const WIPE_HALF = .42;                       // 遮挡物从进画面到出画面，前后各多少秒
// 播放前先把全片每半秒空画一格，让背景图都烘焙好，播到接缝时才不会顿一下。
// 空画在一张看不见的画布上做，这时画面停在第一格；画完才从头开始走时间。逐帧检查和录制（?record）不需要，直接画
const WARM = .5; // window.CLIP：只放开头这么多秒，放完暗一下再从头来（给人看片段用，正片不设）
const END = window.CLIP || T;
let warmAt = params.has('record') ? END : 0, skew = 0, off = null;
function render(t) {
  if (warmAt >= END) { if (skew === null) skew = t; const s = params.has('record') ? t : (t - skew) % END; frame(s); if (window.CLIP) { const a = Math.max(clamp(1 - s / .35), clamp((s - END + .35) / .35)); if (a > 0) fR(0, 0, W, H, `rgba(14,16,28,${a})`); } return; }
  if (!off) { off = document.createElement('canvas'); off.width = W; off.height = H; return frame(0); }
  const keep = g, t0 = performance.now(); g = off.getContext('2d');
  try { while (warmAt < END && performance.now() - t0 < 60) { frame(warmAt); warmAt += WARM; } } finally { g = keep; }
  if (warmAt >= END) { off = null; skew = null; }
}
function frame(t) {
  t = ((t % T) + T) % T;
  const c = camFor(t); CAM.x = c.x; CAM.y = c.y; CAM.z = c.z;
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W, H);
  KN = clamp((hourAt(t) - 15.5) / 2.5);
  const reset = () => { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.shadowColor = 'transparent'; g.filter = 'none'; };
  if (!window.WIPE_ONLY) { g.save(); c.k >= 0 ? LNK[c.k].draw(c.s, t) : SCN[c.i].draw(c.u, c.d, t); g.restore(); reset(); }
  for (let k = 0; k < CUT.length - 2; k++) { const p = (t - CUT[k + 1]) / WIPE_HALF; if (LINK[k] === 'wipe' && Math.abs(p) < 1) { g.save(); wipe(k, p, t); g.restore(); reset(); } }
  if (!window.NOTEXT && !window.WIPE_ONLY) { g.save(); drawType(t); g.restore(); reset(); }
}
window.PLAN = CUT.slice(0, -1).map((a, i) => [a, CUT[i + 1]]);
// 手机内存吃紧时，浏览器会把画布清空，烘焙好的山和屋子就没了。清空过就重新来一遍
document.getElementById('c').addEventListener('contextrestored', () => location.reload());
boot(render);
