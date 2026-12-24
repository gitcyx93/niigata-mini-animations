// ======== 合成。只有总筹划改 ========
const WIPE_HALF = .42;                       // 遮挡物从进画面到出画面，前后各多少秒
function render(t) {
  t = ((t % T) + T) % T;
  const c = camFor(t); CAM.x = c.x; CAM.y = c.y; CAM.z = c.z;
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W, H);
  KN = clamp((hourAt(t) - 15.5) / 2.5);
  const reset = () => { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.shadowColor = 'transparent'; g.filter = 'none'; };
  if (!window.WIPE_ONLY) { g.save(); SCN[c.i].draw(c.u, c.d, t); g.restore(); reset(); }
  for (let k = 0; k < CUT.length - 2; k++) { const p = (t - CUT[k + 1]) / WIPE_HALF; if (Math.abs(p) < 1) { g.save(); wipe(k, p, t); g.restore(); reset(); } }
  if (!window.NOTEXT && !window.WIPE_ONLY) { g.save(); drawType(t); g.restore(); reset(); }
}
window.PLAN = CUT.slice(0, -1).map((a, i) => [a, CUT[i + 1]]);
boot(render);
