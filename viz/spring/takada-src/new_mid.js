// ======== 对岸：分成后面（草坡、三重橹）和前面（水边的樱花、灯笼）两层，各画两遍：没亮灯的、亮了灯的 ========
// 播放时：没亮灯的做底；亮了灯的那张只在「灯够得着的范围」里露出来（每盏灯一个椭圆，按它此刻的亮度）。
// 所以灯一盏盏亮的时候，花是一团一团被照出来的；全亮以后，离灯远的树梢仍然暗。
const BONBORI = Array.from({length: 19}, (_, i) => [18 + i * 58, WATER - 20]);     // 水边一排雪洞灯
const STRING = Array.from({length: 30}, (_, i) => { const x = 10 + i * 36.6, u = (x % 220) / 220; return [x, WATER - 118 + 30 * Math.sin(Math.PI * u)]; });   // 树间拉的一串小灯笼，每 220 一个挂点，中间垂下来
const TREE_LAMPS = BONBORI.map(([x]) => [x, WATER - 60, 120]);
const DUSK = 'rgba(14,22,66,.63)';                // 没亮灯时：只有天光，整体偏蓝、偏暗
const castleLit = hiCanvas(520, 470);
(() => {                                          // 被投光灯从坡脚往上打亮的三重橹：越往上越暗、越冷，墙脚最暖
  const b = hiCtx(castleLit); b.translate(-(CASTLE.x - 260), -(CASTLE.base - 410)); drawCastle(b);
  b.globalCompositeOperation = 'source-atop';
  b.drawImage(verticalSprite('uplight', [[0, [18, 26, 78, 130]], [.45, [18, 26, 78, 62]], [.8, [18, 26, 78, 0]], [1, [255, 222, 170, 56]]]), CASTLE.x - 260, CASTLE.base - 410, 520, 470);
  b.globalCompositeOperation = 'source-over';
})();
function drawBack(b, lit) {
  [[130, 1260, 210, 150], [270, 1220, 250, 170], [395, 1190, 190, 120], [900, 1195, 210, 130], [1020, 1225, 260, 180], [1110, 1260, 180, 130]].forEach(([cx, cy, h, w], i) => darkTree(b, cx, cy, h, w, 500 + i * 7, i % 2 ? '#0d1334' : '#10173a'));
  const mound = new Path2D();                     // 草坡：圆圆的土垒（高田城没有石墙）
  mound.moveTo(0, WATER); mound.lineTo(0, 1370);
  mound.bezierCurveTo(140, 1340, 300, 1200, 455, CASTLE.base + 2);
  mound.bezierCurveTo(540, CASTLE.base - 12, 760, CASTLE.base - 12, 845, CASTLE.base + 2);
  mound.bezierCurveTo(960, 1200, 1010, 1250, W, 1280); mound.lineTo(W, WATER); mound.closePath();
  const gr = b.createLinearGradient(0, CASTLE.base - 10, 0, WATER); gr.addColorStop(0, '#234a2c'); gr.addColorStop(.45, '#183622'); gr.addColorStop(1, '#0c1e14');
  b.fillStyle = gr; b.fill(mound);
  b.save(); b.clip(mound);
  for (let i = 0; i < 3600; i++) { const gx = R(i, 60) * W, gy = CASTLE.base - 14 + R(i, 61) * (WATER - CASTLE.base); b.strokeStyle = R(i, 62) > .5 ? 'rgba(150,220,110,.22)' : 'rgba(8,28,14,.35)'; b.lineWidth = 1.4; b.beginPath(); b.moveTo(gx, gy); b.lineTo(gx + (R(i, 63) - .5) * 4, gy - 4 - R(i, 64) * 6); b.stroke(); }
  if (lit) {                                      // 投光灯放在坡脚，往上打：灯前最亮，沿坡面往上、往两边衰减
    b.globalCompositeOperation = 'lighter';
    [[CASTLE.x - 150, 1330], [CASTLE.x, 1345], [CASTLE.x + 150, 1330]].forEach(([fx, fy]) => { glowB(b, [150, 240, 100], .34, fx, fy - 70, 190, 190, 1.5); glowB(b, [220, 255, 190], .3, fx, fy, 46, 30, 1.2); });
    b.globalCompositeOperation = 'source-over';
    b.strokeStyle = 'rgba(200,255,170,.3)'; b.lineWidth = 2.5; b.stroke(mound);
  }
  b.restore();
  const L = lit ? [[CASTLE.x, CASTLE.base + 40, 240]] : [];
  sakura(b, {x: 330, y: 1215, h: 46, lean: .1, depth: 6, spread: .5, droop: .2, w: 8, fs: 6, fn: 10, cr: 10, seed: 11, lamps: L, sky: true});
  sakura(b, {x: 980, y: 1235, h: 50, lean: -.15, depth: 6, spread: .5, droop: .2, w: 8, fs: 6, fn: 10, cr: 10, seed: 12, lamps: L, sky: true});
  if (lit) b.drawImage(castleLit, CASTLE.x - 260, CASTLE.base - 410, 520, 470); else drawCastle(b, false);
  if (!lit) { b.globalCompositeOperation = 'source-atop'; b.fillStyle = DUSK; b.fillRect(0, FAR_Y0, W, FAR_Y1 - FAR_Y0); b.globalCompositeOperation = 'source-over'; }
}
function drawFront(b, lit) {
  const L = lit ? TREE_LAMPS : [];
  for (let i = 0; i < 11; i++) sakura(b, {x: -20 + i * 110 + R(i, 30) * 30, y: 1470, h: 60 + R(i, 31) * 30, lean: (R(i, 32) - .5) * .6, depth: 6, spread: .5, droop: .3, w: 12, fs: 7, fn: 12, cr: 14, seed: 600 + i, lamps: L, sky: true});
  sakura(b, {x: 70, y: 1490, h: 110, lean: .55, depth: 7, spread: .42, droop: .38, w: 22, fs: 8, fn: 13, cr: 15, seed: 21, lamps: L, sky: true});
  sakura(b, {x: 380, y: 1495, h: 80, lean: .2, depth: 6, spread: .48, droop: .3, w: 15, fs: 8, fn: 12, cr: 14, seed: 22, lamps: L, sky: true});
  sakura(b, {x: 1010, y: 1490, h: 105, lean: -.5, depth: 7, spread: .42, droop: .38, w: 21, fs: 8, fn: 13, cr: 15, seed: 23, lamps: L, sky: true});
  sakura(b, {x: 760, y: 1500, h: 66, lean: -.1, depth: 6, spread: .5, droop: .3, w: 12, fs: 7, fn: 11, cr: 12, seed: 24, lamps: L, sky: true});
  b.globalCompositeOperation = 'source-atop';
  if (lit) {                                      // 纸灯笼的光是暖的：贴着灯的花偏暖白；越往上，光越弱、越冷，树梢只剩天光
    BONBORI.forEach(([lx, ly]) => glowB(b, [255, 190, 120], .4, lx, ly - 40, 110, 130, 1.4));
    b.drawImage(verticalSprite('canopycool2', [[0, [56, 48, 120, 84]], [.5, [56, 48, 120, 30]], [1, [56, 48, 120, 0]]]), 0, 1120, W, 280);
  } else { b.fillStyle = DUSK; b.fillRect(0, FAR_Y0, W, FAR_Y1 - FAR_Y0); }
  b.globalCompositeOperation = 'source-over';
  b.strokeStyle = 'rgba(20,14,18,.8)'; b.lineWidth = 1.2; b.beginPath(); STRING.forEach(([x, y], i) => i ? b.lineTo(x, y - 9) : b.moveTo(x, y - 9)); b.stroke();
  STRING.forEach(([x, y]) => {                    // 树间的小灯笼：圆的，亮了是暖橙色
    if (lit) glowB(b, [255, 170, 90], .5, x, y, 34);
    b.fillStyle = lit ? '#ffd9a0' : '#57546c'; b.beginPath(); b.ellipse(x, y, 6.5, 8.5, 0, 0, TAU); b.fill();
    b.fillStyle = lit ? '#c8452c' : '#3c2c3e'; b.fillRect(x - 4, y - 9.5, 8, 2.4); b.fillRect(x - 4, y + 7, 8, 2.4);
  });
  BONBORI.forEach(([lx, ly]) => {                 // 水边一排雪洞灯：白纸、上下两道红边，亮了是暖黄色
    b.fillStyle = '#2a1e1a'; b.fillRect(lx - 1.5, ly, 3, 20);
    if (lit) glowB(b, [255, 180, 100], .75, lx, ly - 14, 70);
    b.fillStyle = lit ? '#ffe6b4' : '#77748a'; b.fillRect(lx - 10, ly - 27, 20, 27); b.fillStyle = lit ? '#d23a2e' : '#5a2c3a'; b.fillRect(lx - 10, ly - 27, 20, 3.5); b.fillRect(lx - 10, ly - 3.5, 20, 3.5);
    if (lit) { b.fillStyle = 'rgba(255,250,235,.85)'; b.fillRect(lx - 5, ly - 20, 10, 13); }
  });
}
const layer = (draw, lit) => { const c = hiCanvas(W, FAR_Y1 - FAR_Y0); const b = hiCtx(c); b.translate(0, -FAR_Y0); draw(b, lit); return c; };
const backUnlit = layer(drawBack, false), backLit = layer(drawBack, true), frontUnlit = layer(drawFront, false), frontLit = layer(drawFront, true);
const farNow = hiCanvas(W, FAR_Y1 - FAR_Y0), frontNow = hiCanvas(W, FAR_Y1 - FAR_Y0), farTmp = hiCanvas(W, FAR_Y1 - FAR_Y0);   // 后面（草坡、三重橹）和前面（树）分开，树要随风摆
const REACH = {rx: 215, ry: 330, up: 130};        // 一盏灯笼够得着的范围：往上比往两边远（花在灯的上方）
let farKey = '';
function composeFar(t) {                          // 把此刻的对岸合成出来；灯的状态没变就不重画
  const lv = BONBORI.map(([x]) => lampLevel(x, t)), cl = castleLevel(t);
  const key = lv.map(v => Math.round(v * 40)).join(',') + '|' + Math.round(cl * 80);
  if (key === farKey) return false; farKey = key;
  const f = farNow.getContext('2d'), w = farNow.width, h = farNow.height;
  f.setTransform(1, 0, 0, 1, 0, 0); f.globalAlpha = 1; f.globalCompositeOperation = 'source-over'; f.clearRect(0, 0, w, h);
  f.drawImage(backUnlit, 0, 0); if (cl > 0) { f.globalAlpha = cl; f.drawImage(backLit, 0, 0); f.globalAlpha = 1; }
  const f2 = frontNow.getContext('2d'); f2.setTransform(1, 0, 0, 1, 0, 0); f2.globalAlpha = 1; f2.clearRect(0, 0, w, h); f2.drawImage(frontUnlit, 0, 0);
  if (lv.some(v => v > 0)) {
    const m = farTmp.getContext('2d');
    m.setTransform(1, 0, 0, 1, 0, 0); m.globalAlpha = 1; m.globalCompositeOperation = 'source-over'; m.clearRect(0, 0, w, h);
    m.setTransform(SS, 0, 0, SS, 0, -FAR_Y0 * SS);
    BONBORI.forEach(([x, y], i) => { if (lv[i] > 0) { m.globalAlpha = lv[i]; m.drawImage(radialSprite([255, 255, 255], .9), x - REACH.rx, y - REACH.up - REACH.ry, REACH.rx * 2, REACH.ry * 2); } });
    m.setTransform(1, 0, 0, 1, 0, 0); m.globalAlpha = 1; m.globalCompositeOperation = 'source-in'; m.drawImage(frontLit, 0, 0);
    f2.drawImage(farTmp, 0, 0);
  }
  return true;
}
// 水里的倒影：此刻的天空 + 此刻的对岸，上下翻转。灯亮到哪里，水里就亮到哪里。
const RH = NEAR - WATER;
const reflNow = hiCanvas(W, RH, 1);
let reflKey = '';
function composeRefl(t) {
  const changed = composeFar(t), nk = farKey + '|' + Math.round(night(t) * 40);
  if (!changed && nk === reflKey) return; reflKey = nk;
  const b = reflNow.getContext('2d');
  b.setTransform(1, 0, 0, -1, 0, WATER - 4); b.globalAlpha = 1; b.globalCompositeOperation = 'source-over';
  b.drawImage(sky, 0, 0, W, SKY_H);
  b.fillStyle = `rgba(4,6,24,${.42 * night(t)})`; b.fillRect(0, 0, W, SKY_H);
  b.drawImage(farNow, 0, FAR_Y0, W, FAR_Y1 - FAR_Y0); b.drawImage(frontNow, 0, FAR_Y0, W, FAR_Y1 - FAR_Y0);
  b.setTransform(1, 0, 0, 1, 0, 0);
  b.drawImage(verticalSprite('rdark5', [[0, [8, 10, 34, 138]], [.3, [6, 8, 26, 186]], [1, [4, 6, 18, 230]]]), 0, 0, W, RH);
}

