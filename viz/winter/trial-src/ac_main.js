// ======== 方案 A / C 的两场试作：古町、居酒屋。两场之间压黑一下（只是试作的分隔，不是成片的转场） ========
const mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
const V3CV = mk(), SH1 = mk(), SH2 = mk();
function into(c, fn) { const g0 = g; g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W, H); fn(); g = g0; }
// 把一张画绕 (cx,cy) 放大 z 画出来，透明度 a
function blit(c, z, cx, cy, a) { if (a <= 0) return; g.save(); g.globalAlpha = clamp(a); g.translate(cx, cy); g.scale(z, z); g.translate(-cx, -cy); g.drawImage(c, 0, 0); g.restore(); }
// 一段：[开始, 结束, 画法]。相邻两段重叠的那一小段里，前一张继续往里推、后一张从略小的地方接上来，连成一个推镜头
const X = .5;
const PLAN = MODE === 'A' ? {len: 18.4, segs: [
  [0, 3.5, 'v3', 5.2, [540, 1000]], [3.5, 7.3, shotZashiki, 0, [420, 1050]], [7.3, 9.2, shotFan, 0, [540, 960]],
  [9.7, 12.2, 'v3', 31.2, [540, 1150]], [12.2, 16.0, shotIzakaya, 0, [540, 1330]], [16.0, 18.0, shotKanpai, 0, [540, 1100]]], text: [[0, 9.2, 1], [9.7, 18.0, 5]]}
  : {len: 15.4, segs: [
  [0, 3.4, 'v3', 5.2, [540, 1000]], [3.4, 5.0, shotFan, 0, [540, 1000]], [5.0, 7.7, 'v3', 10.2, [540, 1000]],
  [8.2, 11.4, 'v3', 30.2, [540, 1150]], [11.4, 13.2, shotKanpai, 0, [540, 1150]], [13.2, 15.0, 'v3', 35.0, [540, 1150]]], text: [[0, 7.7, 1], [8.2, 15.0, 5]]};
function drawSeg(seg, tau, c) {
  const [a, b, what, t0] = seg;
  if (what === 'v3') { window.NOTEXT = 1; renderV3(t0 + (tau - a)); window.NOTEXT = 0; c.getContext('2d').drawImage(cv, 0, 0); }
  else into(c, () => what(tau, tau - a));
}
function render(tau) {
  tau = ((tau % PLAN.len) + PLAN.len) % PLAN.len;
  const S = PLAN.segs, i = S.findIndex(s => tau >= s[0] && tau < s[1]);
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  if (i < 0) { g.fillStyle = '#0b0d14'; g.fillRect(0, 0, W, H); }
  else {
    const cur = S[i], nxt = S[i + 1], k = nxt && Math.abs(nxt[0] - cur[1]) < .01 ? smoother(ramp(tau, cur[1] - X, cur[1])) : 0;
    drawSeg(cur, tau, SH1); if (k > 0) drawSeg([nxt[0] - X, nxt[1], nxt[2], nxt[3] - (nxt[2] === 'v3' ? X : 0)], tau, SH2);
    g.fillStyle = '#0b0d14'; g.fillRect(0, 0, W, H);
    const back = nxt && cur[2] !== 'v3' && nxt[2] === 'v3';          // 从特写退回街上：反过来，往外拉
    blit(SH1, back ? 1 : 1 + 1.3 * k, cur[4][0], cur[4][1], 1);
    if (k > 0) blit(SH2, back ? 1 + .6 * (1 - k) : 1, nxt[4][0], nxt[4][1], k);
    // 一场的头尾压黑
    const first = !S[i - 1] || S[i - 1][1] < cur[0] - .01, last = !nxt || nxt[0] > cur[1] + .01;
    const d = Math.max(first ? 1 - ramp(tau, cur[0], cur[0] + .35) : 0, last ? ramp(tau, cur[1] - .35, cur[1]) : 0);
    if (d > 0) { g.fillStyle = `rgba(11,13,20,${d})`; g.fillRect(0, 0, W, H); }
  }
  g.drawImage(verticalSprite('bottomv', [[0, [4, 6, 16, 0]], [1, [4, 6, 16, 120]]]), 0, H - 260, W, 260);
  g.drawImage(verticalSprite('topscrim204', [[0, [1, 3, 12, 204]], [1, [1, 3, 12, 0]]]), 0, 0, W, 600);
  drawTourTitle(tau);
  for (const [a, b, n] of PLAN.text) if (tau >= a && tau < b) { const sc = {p: easeOut((tau - a - .3) / .55), out: clamp((b - tau) / .35), age: Math.max(0, tau - a - .3)}; drawCaption(sc, CAPTIONS[n]); const sh = {p: easeOut((tau - a - 1) / .55), out: clamp((b - .3 - tau) / .35), age: Math.max(0, tau - a - 1)}; if (tau > a + 1) headline(sh, ...HEADLINES[n]); }
}
boot(render);
