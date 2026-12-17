// ======== 合成 ========
const TMP = document.createElement('canvas'); TMP.width = 2700; TMP.height = Math.ceil(MH * S); const tctx = TMP.getContext('2d');
// 把一张图层乘上此刻的天光；远的图层再蒙一层天色（越远越淡）
function tinted(src, amb, haze, ha, sx = 0, sw = src.width) {
  const h = src.height;
  tctx.clearRect(sx - 8, 0, 8, TMP.height); tctx.clearRect(sx + sw, 0, 8, TMP.height);   // 两侧留一圈空的，缩放取样时碰不到上一次剩下的
  tctx.save(); tctx.beginPath(); tctx.rect(sx, 0, sw, TMP.height); tctx.clip();      // 只算看得见的那一段
  tctx.globalAlpha = 1; tctx.globalCompositeOperation = 'copy'; tctx.drawImage(src, sx, 0, sw, h, sx, 0, sw, h);
  tctx.globalCompositeOperation = 'multiply'; tctx.fillStyle = css(amb); tctx.fillRect(sx, 0, sw, h);
  if (ha) { tctx.globalCompositeOperation = 'source-over'; tctx.globalAlpha = ha; tctx.fillStyle = css(haze); tctx.fillRect(sx, 0, sw, h); tctx.globalAlpha = 1; }
  tctx.globalCompositeOperation = 'destination-in'; tctx.drawImage(src, sx, 0, sw, h, sx, 0, sw, h);
  tctx.restore();
  return TMP;
}
let VX0 = 540 - 540 / S - 2, VX1 = 540 + 540 / S + 2;                     // 放大以后屏幕上看得见的横向范围
function putB(src, lsrc, x, y, w, h, day, haze, la) {
  const k = src.width / w, s0 = Math.max(0, Math.floor((VX0 - x) * k)), s1 = Math.min(src.width, Math.ceil((VX1 - x) * k));
  if (s1 <= s0) return; const sw = s1 - s0, sh = src.height;
  const t0 = Math.max(0, s0 - 16), t1 = Math.min(src.width, s1 + 16);            // 多算几个像素的边，缩放取样时不会带进上一帧剩下的
  g.drawImage(tinted(src, day.amb, day.hor, haze, t0, t1 - t0), s0, 0, sw, sh, x + s0 / k, y, sw / k, h);
  if (lsrc && day.lf * la > .004) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = day.lf * la; g.drawImage(lsrc, s0, 0, sw, sh, x + s0 / k, y, sw / k, h); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
}
function put(layer, x, y, w, h, day, haze = 0, la = 1) { putB(layer.b, layer.l, x, y, w, h, day, haze, la); }

// ---- 路：消雪管的水把雪冲掉了，路面是湿的、深色的，映着街上的灯 ----
const RF = document.createElement('canvas'); RF.width = 270; RF.height = 16; const rctx = RF.getContext('2d');
const CURB = G + 46;                                   // 人行道的外沿
function road(t, cam, day) {
  rctx.clearRect(0, 0, 270, 16); { const m = CAMT; rctx.drawImage(cv, m.fx - m.cx * m.z, m.fy + (G - 620 - m.cy) * m.z, W * m.z, 620 * m.z, 0, 0, 270, 16); }
  g.fillStyle = vg(G, CURB, lit('#aab0bd'), lit('#8b92a2')); g.fillRect(0, G - 2, W, CURB - G + 2);              // 人行道
  g.fillStyle = vg(CURB, H, lit('#353c4b'), lit('#1b202d')); g.fillRect(0, CURB, W, H - CURB);
  g.save(); g.beginPath(); g.rect(0, CURB, W, H - CURB); g.clip(); g.globalAlpha = .42; g.imageSmoothingQuality = 'high';
  g.translate(0, 2 * CURB); g.scale(1, -1); g.drawImage(RF, 0, 0, 270, 16, 0, CURB - 760, W, 760); g.restore();
  g.drawImage(verticalSprite('roadfade', [[0, [20, 24, 38, 30]], [.3, [18, 22, 34, 150]], [.7, [14, 17, 28, 225]], [1, [12, 15, 26, 240]]]), 0, CURB, W, H - CURB);
  // 路面上横着的水光，近处移动得快
  for (let i = 0; i < 60; i++) {
    const d = rnd(i, 101), y = CURB + 20 + d * d * 460, p = S * (1 + (y - G) / 900), x = ((rnd(i, 102) * 2400 - cam * p) % 2400 + 2400) % 2400 - 600, w = 60 + rnd(i, 103) * 220;
    g.fillStyle = css(day.hor, .03 + rnd(i, 104) * .05); g.fillRect(x, y, w, 1.5 + d * 2);
  }
  // 路中间的消雪管：一排小喷头，各喷出两小股水；水里的铁把路面染出一道锈色
  const cy = 1612, p = S * 1.3;
  g.fillStyle = lit('#7a4f38'); g.globalAlpha = .2; g.fillRect(0, cy - 5, W, 12); g.globalAlpha = 1;
  const first = Math.floor(cam / 130 - 540 / p / 130) - 1;
  for (let n = first; n < first + 10; n++) {
    const x = 540 + (n * 130 - cam) * p, pulse = .8 + .2 * Math.sin(t * 7 + n * 1.7);
    g.fillStyle = lit('#8f95a1'); g.fillRect(x - 4, cy - 1, 8, 3);
    for (const s of [-1, 1]) for (let j = 0; j < 5; j++) { const k = fract(t * 2.2 + j / 5 + n * .37), px = x + s * 24 * k, py = cy - 46 * pulse * k * (1 - k); puff(px, py, 3 + 5 * k, .26 * (1 - k * .6), [226, 236, 250]); }
  }
  // 人行道边上铲出来的雪
  g.fillStyle = vg(CURB - 22, CURB + 14, lit('#f2f5fa'), lit('#a8b7d4')); g.beginPath(); g.moveTo(-10, CURB + 14);
  for (let x = -10; x <= W + 10; x += 12) { const wx = (x - 540) / S + cam; g.lineTo(x, CURB - 8 - 9 * Math.sin(wx / 47) * Math.sin(wx / 131 + 1) - 5 * Math.sin(wx / 19)); }
  g.lineTo(W + 10, CURB + 14); g.closePath(); g.fill();
}
// ---- 前景：贴着镜头的雪堆和雪杆，带过时比街上的东西快 ----
function foreground(t, cam, day) {
  const p = S * 1.5, yb = x => { const w = x + cam * p; return 1790 - 30 * Math.sin(w / 330) - 46 * Math.pow(Math.abs(Math.sin(w / 173 + 1)), 1.6) - 5 * Math.sin(w / 43); };
  for (const wx of [-1050, -640, 640, 1050, 2250, 3750, 5250, 6750, 8250]) {
    const x = 540 + wrapX(wx - cam) * p; if (x < -80 || x > W + 80) continue;
    g.save(); g.translate(x, yb(x) + 20); g.rotate(.05 * Math.sin(wx));
    for (let k = 0; k < 7; k++) { g.fillStyle = lit(k % 2 ? '#e9ecf2' : '#c23b30'); g.fillRect(-6, -k * 52 - 52, 12, 52); }
    g.fillStyle = lit('#f4f7fc'); g.beginPath(); g.ellipse(0, -366, 10, 7, 0, 0, TAU); g.fill(); g.restore();
  }
  g.fillStyle = vg(1700, H, lit('#f4f7fb'), lit('#8c9fc4')); g.beginPath(); g.moveTo(-10, H);
  for (let x = -10; x <= W + 10; x += 10) g.lineTo(x, yb(x));
  g.lineTo(W + 10, H); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 2; g.beginPath(); for (let x = -10; x <= W + 10; x += 10) g.lineTo(x, yb(x) + 1); g.stroke();
}
// ---- 雪：三层，远的小而慢，近的大而虚；镜头往右走，雪就往左退 ----
function snowfall(t, cam, amount, lf) {
  const LAY = [[150, .2667, 1.2, 2.4, 3, .5], [90, .5333, 2, 3.6, 4, .7], [26, 1.0667, 5, 10, 6, .5]];
  LAY.forEach(([n, pf, r0, r1, loops, a], li) => {
    const cnt = Math.round(n * amount);
    for (let i = 0; i < cnt; i++) {
      const lp = loops + Math.floor(rnd(i, li + 31) * 3), y = (rnd(i, li + 32) * 2000 + lp * 2000 * t / T) % 2000 - 40;
      const x = (((rnd(i, li + 33) * 1200 - cam * pf - 1200 * t / T * (1 + li) + Math.sin(TAU * (2 + i % 3) * t / T + i) * 14) % 1200) + 1200) % 1200 - 60;
      const r = lerp(r0, r1, rnd(i, li + 34));
      if (li === 2) puff(x, y, r * 1.6, a * (.5 + .5 * rnd(i, 35)));
      else { g.globalAlpha = a * (.55 + .45 * rnd(i, li + 36)); g.fillStyle = '#f2f6fc'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
    }
  });
  g.globalAlpha = 1;
}
