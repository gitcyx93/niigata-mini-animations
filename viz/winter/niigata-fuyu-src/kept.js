function swanOnWater(x, y, s, dir, tint, dip = 0) {
  g.globalAlpha = .26; g.fillStyle = tint; g.beginPath(); g.ellipse(x, y + s * .42, s, s * .3, 0, 0, TAU); g.fill();           // 水里的倒影
  g.strokeStyle = tint; g.lineWidth = s * .14; g.lineCap = 'round'; g.beginPath(); g.moveTo(x + dir * s * .72, y + s * .5); g.lineTo(x + dir * s * (.9 + dip * .3), y + s * (1.3 - dip * .7)); g.stroke(); g.globalAlpha = 1;
  g.fillStyle = rgb(PA.watN, .3); g.beginPath(); g.ellipse(x, y + s * .12, s * 1.1, s * .12, 0, 0, TAU); g.fill();
  g.fillStyle = tint; g.beginPath(); g.ellipse(x, y - s * .16, s, s * .36, 0, 0, TAU); g.fill();
  g.beginPath(); g.moveTo(x - dir * s * .7, y - s * .3); g.lineTo(x - dir * s * 1.3, y - s * .62); g.lineTo(x - dir * s * .5, y - s * .05); g.fill();
  g.fillStyle = rgb(PA.shade, .55); g.beginPath(); g.ellipse(x - dir * s * .1, y - s * .02, s * .82, s * .18, 0, 0, Math.PI); g.fill();   // 身子下半截背光
  const nx = x + dir * s * .72, ny = y - s * .3, hx = nx + dir * s * (.16 + dip * .5), hy = ny - s * (1.0 - dip * .9);
  g.strokeStyle = tint; g.lineWidth = s * .17; g.beginPath(); g.moveTo(nx, ny); g.quadraticCurveTo(nx + dir * s * .3, ny - s * .5 * (1 - dip), hx, hy); g.stroke();
  head(hx, hy, s, dir, tint);
}
function head(hx, hy, s, dir, tint) {
  g.fillStyle = tint; g.beginPath(); g.arc(hx, hy, s * .13, 0, TAU); g.fill();
  g.fillStyle = '#f2c23a'; g.beginPath(); g.moveTo(hx + dir * s * .08, hy - s * .05); g.lineTo(hx + dir * s * .3, hy + s * .04); g.lineTo(hx + dir * s * .08, hy + s * .08); g.fill();
  g.fillStyle = '#1c1c22'; g.beginPath(); g.moveTo(hx + dir * s * .2, hy); g.lineTo(hx + dir * s * .34, hy + s * .05); g.lineTo(hx + dir * s * .2, hy + s * .07); g.fill();
}
function swanStanding(x, y, s, dir, tint, peck) {                // 站在雪地里：低头在雪下面找落穗
  g.fillStyle = rgb(PA.line, .35); g.beginPath(); g.ellipse(x + s * .2, y + s * .04, s * 1.1, s * .16, 0, 0, TAU); g.fill();
  g.strokeStyle = '#2a2a30'; g.lineWidth = Math.max(1, s * .07); g.beginPath(); g.moveTo(x - s * .1, y - s * .35); g.lineTo(x - s * .1, y); g.moveTo(x + s * .15, y - s * .35); g.lineTo(x + s * .15, y); g.stroke();
  g.fillStyle = tint; g.beginPath(); g.ellipse(x, y - s * .62, s * .9, s * .38, -dir * .12, 0, TAU); g.fill();
  g.fillStyle = rgb(PA.shade, .6); g.beginPath(); g.ellipse(x - dir * s * .05, y - s * .5, s * .75, s * .2, -dir * .12, 0, Math.PI); g.fill();
  const nx = x + dir * s * .68, ny = y - s * .75, hx = nx + dir * s * (.2 + peck * .4), hy = ny - s * .95 * (1 - peck) + peck * s * .62;
  g.strokeStyle = tint; g.lineWidth = s * .17; g.lineCap = 'round'; g.beginPath(); g.moveTo(nx, ny); g.quadraticCurveTo(nx + dir * s * .35, ny - s * .4 * (1 - peck * 2), hx, hy); g.stroke();
  head(hx, hy, s, dir, tint);
}
function swanFlying(x, y, s, dir, flap, tint, pitch, gear = 0, flip = 1) {
  g.save(); g.translate(x, y); g.scale(dir, flip); g.rotate(-pitch);
  g.fillStyle = rgb(PA.shade, .8); g.beginPath(); g.moveTo(-s * .3, 0); g.quadraticCurveTo(-s * .1, -flap * s * .7 + s * .1, s * .12, -flap * s * 1.2 + s * .1); g.quadraticCurveTo(s * .3, -flap * s * .5, s * .38, 0); g.fill();   // 远侧的翅膀
  g.fillStyle = '#2a2a30'; if (gear > 0) { g.save(); g.translate(-s * .35, s * .12); g.rotate(-1.1 * gear); g.fillRect(-s * .5, -s * .03, s * .5, s * .07); g.fillRect(-s * .62, -s * .06, s * .16, s * .14); g.restore(); } else g.fillRect(-s * 1.25, s * .02, s * .5, s * .07);
  g.fillStyle = tint; g.beginPath(); g.ellipse(0, 0, s * .85, s * .24, 0, 0, TAU); g.fill();
  g.fillStyle = rgb(PA.shade, .5); g.beginPath(); g.ellipse(-s * .05, s * .06, s * .72, s * .14, 0, 0, Math.PI); g.fill();
  g.strokeStyle = tint; g.lineWidth = s * .14; g.lineCap = 'round'; g.beginPath(); g.moveTo(s * .7, -s * .04); g.lineTo(s * 1.75, -s * .12); g.stroke();
  g.fillStyle = tint; g.beginPath(); g.arc(s * 1.76, -s * .12, s * .1, 0, TAU); g.fill();
  g.fillStyle = '#f2c23a'; g.beginPath(); g.moveTo(s * 1.8, -s * .2); g.lineTo(s * 2.04, -s * .1); g.lineTo(s * 1.8, -s * .03); g.fill();
  g.fillStyle = '#1c1c22'; g.beginPath(); g.moveTo(s * 1.94, -s * .15); g.lineTo(s * 2.08, -s * .1); g.lineTo(s * 1.94, -s * .06); g.fill();
  // 近侧的翅膀：两节，翅尖比翅根慢半拍，往下拍的时候翅尖还留在上面
  const tip = flap * .78 + .22 * Math.sin(Math.asin(clamp(flap, -1, 1)) - .9);
  g.fillStyle = tint; g.beginPath(); g.moveTo(-s * .5, -s * .04); g.quadraticCurveTo(-s * .45, -flap * s * .6, -s * .25, -flap * s * .85); g.quadraticCurveTo(-s * .2, -tip * s * 1.3, -s * .02, -tip * s * 1.6);
  g.quadraticCurveTo(s * .22, -tip * s * 1.05, s * .2, -flap * s * .7); g.quadraticCurveTo(s * .5, -flap * s * .4, s * .55, -s * .04); g.fill();
  g.restore();
}
function splash(x, y, s, age, col = '255,255,255') {
  if (age < 0 || age > .5) return; const p = age / .5;
  g.fillStyle = `rgba(${col},${.85 * (1 - p)})`;
  for (let k = 0; k < 5; k++) { const a = (k - 2) * .5; g.beginPath(); g.arc(x + Math.sin(a) * s * (.3 + p * .9), y - Math.cos(a) * s * p * .8 + p * p * s * .7, s * .09 * (1 - p * .5), 0, TAU); g.fill(); }
  g.strokeStyle = `rgba(${col},${.5 * (1 - p)})`; g.lineWidth = 1.5; g.beginPath(); g.ellipse(x, y, s * (.3 + p * 1.2), s * (.08 + p * .2), 0, 0, TAU); g.stroke();
}
function ridgeLine(hz, amp, seed, col, snowK) {                  // 远山（五头连峰那个方向）：离得太远，镜头怎么走它都不动
  const f = x => hz - amp * (.5 + .5 * Math.sin(x * .004 + seed) * Math.cos(x * .0017 + seed * 2.3)) - amp * .22 * Math.sin(x * .013 + seed * 5) - amp * .06 * Math.sin(x * .041 + seed);
  g.fillStyle = rgb(col); g.beginPath(); g.moveTo(0, hz + 4); for (let x = 0; x <= W; x += 18) g.lineTo(x, f(x)); g.lineTo(W, hz + 4); g.closePath(); g.fill();
  if (snowK) { g.fillStyle = rgb(mix(col, PA.tsnow, .5), snowK); g.beginPath(); for (let x = 0; x <= W; x += 18) g.lineTo(x, f(x)); for (let x = W; x >= 0; x -= 18) g.lineTo(x, f(x) + amp * (.1 + .12 * (.5 + .5 * Math.sin(x * .05 + seed)))); g.fill(); }
}
function quad(pts, y = 0) { g.beginPath(); pts.forEach(([x, z], i) => { const p = proj(x, y, Math.max(3, z)); i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y); }); g.closePath(); }
function bareTree(x, y, h, col, seed, depth) {
  g.strokeStyle = col; g.lineCap = 'round';
  const br = (x, y, a, len, w, d) => { const x2 = x + Math.sin(a) * len, y2 = y - Math.cos(a) * len; g.lineWidth = Math.max(.8, w); g.beginPath(); g.moveTo(x, y); g.lineTo(x2, y2); g.stroke(); if (d > 0) for (let k = -1; k <= 1; k += 2) br(x2, y2, a + k * (.34 + R(seed, d * 3 + k) * .3), len * .68, w * .62, d - 1); };
  br(x, y, (R(seed, 1) - .5) * .2, h * .42, h * .05, depth);
}
function cedar(x, y, h, col, snowCol) {
  for (let k = 0; k < 4; k++) { const w = h * (.26 - k * .045), yy = y - h * (.14 + k * .2);
    g.fillStyle = col; g.beginPath(); g.moveTo(x - w, yy); g.lineTo(x, yy - h * .34); g.lineTo(x + w, yy); g.closePath(); g.fill();
    g.fillStyle = snowCol; g.beginPath(); g.moveTo(x - w * .78, yy - h * .07); g.lineTo(x, yy - h * .34); g.lineTo(x + w * .5, yy - h * .12); g.quadraticCurveTo(x, yy - h * .17, x - w * .78, yy - h * .07); g.fill(); }
  g.fillStyle = col; g.fillRect(x - h * .02, y - h * .16, h * .04, h * .16);
}
function snowRoof(x, y, w, th, seed) {                           // 屋顶、墙头上厚厚的一层雪：圆鼓鼓的，下沿发蓝
  [[PA.line, .5, 0, 1.04], [PA.tsnow, 1, -.2, .98], [[255, 255, 255], PA.ink ? .5 : 1, -.4, .86]].forEach(([c, al, up, k]) => { g.fillStyle = rgb(c, al); g.beginPath();
    const n = Math.max(3, Math.round(w / (th * 1.5))); for (let i = 0; i <= n; i++) { const u = i / n, r = th * (.7 + .5 * R(seed, i)) * Math.pow(Math.sin(Math.PI * clamp(u * .96 + .02)), .35) * k; g.moveTo(x + u * w + r, y + r * up); g.ellipse(x + u * w, y + r * up - r * .2, r, r * .8, 0, 0, TAU); } g.fill(); });
}
function drawRyokan(o, p, s) {
  const w = o.w * s, h = o.h * s, x0 = p.x - w / 2, fl = Math.round(o.h / 3.6);
  g.fillStyle = rgb(hazed([226, 220, 208], o.z, .5)); g.fillRect(x0, p.y - h, w, h);
  g.fillStyle = rgb(hazed([78, 60, 50], o.z, .5)); for (let f = 0; f <= fl; f++) g.fillRect(x0, p.y - h + f * h / fl - s * .25, w, s * .5); for (let c = 0; c <= 6; c++) g.fillRect(x0 + c * w / 6 - s * .12, p.y - h, s * .24, h);
  for (let f = 0; f < fl; f++) for (let c = 0; c < 6; c++) { const lit = R(o.seed * 9 + f, c) < .6; g.fillStyle = lit ? 'rgba(255,214,150,.9)' : rgb(hazed([104, 116, 136], o.z, .5)); g.fillRect(x0 + c * w / 6 + w * .03, p.y - h + f * h / fl + h / fl * .22, w / 6 - w * .06, h / fl * .5); }
  g.fillStyle = rgb(hazed([64, 56, 58], o.z, .5)); g.beginPath(); g.moveTo(x0 - w * .06, p.y - h); g.lineTo(x0 + w * .1, p.y - h - s * 2.4); g.lineTo(x0 + w * .9, p.y - h - s * 2.4); g.lineTo(x0 + w * 1.06, p.y - h); g.fill();
  g.fillStyle = rgb(hazed(PA.tsnow, o.z, .3)); g.beginPath(); g.moveTo(x0 - w * .06, p.y - h - s * .3); g.lineTo(x0 + w * .1, p.y - h - s * 3.1); g.lineTo(x0 + w * .9, p.y - h - s * 3.1); g.lineTo(x0 + w * 1.06, p.y - h - s * .3); g.lineTo(x0 + w, p.y - h + s * .15); g.lineTo(x0, p.y - h + s * .15); g.fill();
}
function face(x0, x1, y0, y1, z) { const a = proj(x0, y0, z), b = proj(x1, y1, z); g.fillRect(Math.min(a.x, b.x), b.y, Math.abs(b.x - a.x), a.y - b.y); }
function wall(X, y0, y1, za, zb) { za = Math.max(za, 1.2); zb = Math.max(zb, 1.25); const a = proj(X, y0, za), b = proj(X, y0, zb), c = proj(X, y1, zb), d = proj(X, y1, za); g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.lineTo(c.x, c.y); g.lineTo(d.x, d.y); g.closePath(); g.fill(); }
function poly3(pts) { g.beginPath(); pts.forEach(([x, y, z], i) => { const p = proj(x, y, Math.max(1.2, z)); i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y); }); g.closePath(); g.fill(); }
function paperLantern(x, y, z, k = 1) { const p = proj(x, y, z), s = p.s * k; if (p.zc < 1.5) return; g.fillStyle = '#f6e8c8'; roundRect(p.x - s * .2, p.y - s * .3, s * .4, s * .6, s * .17); g.fill(); g.fillStyle = '#b23a32'; g.fillRect(p.x - s * .2, p.y - s * .04, s * .4, s * .08); g.fillStyle = '#3a2a22'; g.fillRect(p.x - s * .12, p.y - s * .34, s * .24, s * .05);
  g.globalCompositeOperation = 'lighter'; glowAt([255, 190, 110], .42, p.x, p.y, s * 1.5); g.globalCompositeOperation = 'source-over'; }
function drawShopZ(o) {
  const xo = wrapX(X_ONSEN), sd = o.side, X = xo + sd * STW, z0 = o.z0, z1 = z0 + 8, h = o.h, dk = sd < 0 ? 1 : .86, wood = (o.seed % 2 ? [84, 58, 42] : [98, 68, 48]).map(v => v * dk);
  if (proj(X, 0, z0).zc < 1) return;
  if (sd * (CAM.x - (X + sd * 7)) > 0) { g.fillStyle = rgb(mix(wood, PA.line, .35)); wall(X + sd * 7, 0, h, z0, z1); }               // 镜头在街外面时看到的背墙
  g.fillStyle = rgb(mix(wood, [40, 30, 30], .35)); face(X, X + sd * 7, 0, h, z0);                                                   // 朝镜头的山墙
  g.fillStyle = rgb(PA.tsnow); poly3([[X - sd * .9, h, z0], [X + sd * 3.5, h + 1.9, z0], [X + sd * 7.6, h, z0], [X + sd * 7.6, h - .25, z0], [X - sd * .9, h - .25, z0]]);
  g.fillStyle = rgb(wood); wall(X, 0, h, z0, z1);                                                                                    // 临街的墙
  g.fillStyle = 'rgb(255,208,142)'; wall(X, 0, 2.5, z0 + .7, z1 - .7);                                                               // 一楼敞开的店面
  g.fillStyle = 'rgba(150,90,50,.55)'; for (let k = 0; k < 3; k++) wall(X, 0, 1.1, z0 + 1.2 + k * 2.1, z0 + 2.6 + k * 2.1);           // 柜台、货架
  g.fillStyle = rgb(wood); for (let k = 1; k < 4; k++) wall(X, 0, 2.5, z0 + .7 + k * 1.65 - .08, z0 + .7 + k * 1.65 + .08);
  g.fillStyle = ['#27406e', '#7a2f2a', '#2f5a4c'][o.seed % 3]; for (let k = 0; k < 4; k++) wall(X, 1.65, 2.5, z0 + .78 + k * 1.65, z0 + 2.27 + k * 1.65);   // 门帘
  g.fillStyle = 'rgba(255,255,255,.85)'; { const p = proj(X, 2.08, z0 + 3.95); g.beginPath(); g.ellipse(p.x, p.y, p.s * .13, p.s * .24, 0, 0, TAU); g.fill(); }
  g.fillStyle = 'rgb(255,216,156)'; wall(X, 3.9, h - .8, z0 + 1, z1 - 1);                                                            // 二楼的格子窗
  g.fillStyle = rgb(mix(wood, [30, 20, 16], .4)); for (let k = 0; k <= 12; k++) wall(X, 3.9, h - .8, z0 + 1 + k * .5 - .05, z0 + 1 + k * .5 + .05);
  g.fillStyle = rgb(mix(wood, [30, 20, 16], .5)); poly3([[X, 3.2, z0], [X - sd * 1.3, 2.85, z0], [X - sd * 1.3, 2.85, z1], [X, 3.2, z1]]);           // 一楼的屋檐，伸到街上
  g.fillStyle = rgb(PA.tsnow); poly3([[X, 3.5, z0], [X - sd * 1.35, 3.08, z0], [X - sd * 1.35, 3.08, z1], [X, 3.5, z1]]);
  g.fillStyle = rgb(mix(PA.tsnow, PA.shade, .25)); poly3([[X - sd * .9, h, z0], [X - sd * .9, h, z1], [X + sd * 3.5, h + 1.9, z1], [X + sd * 3.5, h + 1.9, z0]]);   // 屋顶的雪
  g.fillStyle = rgb(mix(wood, [30, 20, 16], .5)); poly3([[X - sd * .9, h, z0], [X - sd * .9, h, z1], [X - sd * .9, h - .28, z1], [X - sd * .9, h - .28, z0]]);
  paperLantern(X - sd * 1.3, 2.4, z0 + 1.4); paperLantern(X - sd * 1.3, 2.4, z0 + 5.6);
}
function drawString(o) {                                         // 横在街上的一串灯笼
  const xo = wrapX(X_ONSEN), a = proj(xo - STW, 5.6, o.z), b = proj(xo + STW, 5.6, o.z), m = proj(xo, 4.9, o.z); if (a.zc < 1.5) return;
  g.strokeStyle = 'rgba(40,30,30,.7)'; g.lineWidth = Math.max(1, a.s * .025); g.beginPath(); g.moveTo(a.x, a.y); g.quadraticCurveTo(m.x, 2 * m.y - (a.y + b.y) / 2, b.x, b.y); g.stroke();
  for (let k = 1; k < 6; k++) { const u = k / 6; paperLantern(xo - STW + u * 2 * STW, 5.6 - 2.8 * u * (1 - u) - .35 + .03 * Math.sin(1.3 * (o.z + k)), o.z, .8); }
}
function drawSitter(o, p, s, t) {                                // 坐在池沿上泡脚：膝盖朝前，小腿伸进水里
  const up = lookUp(t), c = COATS[o.seed % 9], sw = Math.sin(t * 1.3 + o.seed * 2) * s * .015, w = proj(wrapX(o.x), .25, o.z - .55);
  g.strokeStyle = 'rgba(236,255,248,.55)'; g.lineWidth = 2; [-1, 1].forEach(sd => { g.beginPath(); g.ellipse(w.x + sd * w.s * .15 + sw, w.y, w.s * (.15 + .03 * Math.sin(t * 1.6 + o.seed + sd)), w.s * .05, 0, 0, TAU); g.stroke(); });
  g.strokeStyle = '#e8c4a8'; g.lineWidth = s * .11; g.lineCap = 'round'; [-1, 1].forEach(sd => { g.beginPath(); g.moveTo(p.x + sd * s * .17, p.y - s * .05); g.lineTo(w.x + sd * w.s * .15 + sw, w.y); g.stroke(); });
  g.fillStyle = '#39405a'; [-1, 1].forEach(sd => { roundRect(p.x + sd * s * .17 - s * .1, p.y - s * .17, s * .2, s * .2, s * .08); g.fill(); });        // 卷起的裤腿、膝盖
  g.fillStyle = c; roundRect(p.x - s * .3, p.y - s * .82, s * .6, s * .74, s * .16); g.fill();
  g.fillStyle = 'rgba(0,0,0,.16)'; g.fillRect(p.x - s * .02, p.y - s * .74, s * .04, s * .6);
  g.fillStyle = '#f4efe6'; roundRect(p.x - s * .2, p.y - s * .9, s * .4, s * .14, s * .06); g.fill();
  const hy = p.y - s * 1.05 - up * s * .03; g.fillStyle = '#efcbb0'; g.beginPath(); g.arc(p.x, hy, s * .16, 0, TAU); g.fill();
  g.fillStyle = '#2d2a30'; g.beginPath(); g.arc(p.x, hy - s * .02 - up * s * .05, s * .17, Math.PI * (1 + up * .12), TAU * (1 - up * .06)); g.fill();
}
function drawWalker(o, p0, s0, t) {                              // 走路的人：正常的步子，每秒约 1.1 米
  const mv = o.still ? 0 : 1.1 * (t - o.t0), p = proj(wrapX(o.x + (o.zdir ? 0 : o.dir * mv)), 0, o.z + (o.zdir || 0) * mv), s = p.s, c = COATS[o.seed % 9], ph = o.still ? 0 : Math.sin(TAU * .9 * t + o.seed);
  if (p.zc < 2 || p.x < -200 || p.x > W + 200) return;
  g.fillStyle = rgb(PA.line, .35); g.beginPath(); g.ellipse(p.x, p.y, s * .34, s * .07, 0, 0, TAU); g.fill();
  g.strokeStyle = '#2c3044'; g.lineWidth = s * .13; g.lineCap = 'round'; [-1, 1].forEach(sd => { g.beginPath(); g.moveTo(p.x + (o.zdir ? sd * s * .08 : 0), p.y - s * .8); o.zdir ? g.lineTo(p.x + sd * s * .09, p.y - s * (.04 + .1 * Math.max(0, sd * ph))) : g.lineTo(p.x + sd * ph * s * .26, p.y - s * .04); g.stroke(); });
  g.fillStyle = c; roundRect(p.x - s * .24, p.y - s * 1.42, s * .48, s * .76, s * .14); g.fill();
  g.fillStyle = '#efcbb0'; g.beginPath(); g.arc(p.x, p.y - s * 1.56, s * .14, 0, TAU); g.fill(); g.fillStyle = '#2d2a30'; g.beginPath(); if (o.zdir > 0) g.arc(p.x, p.y - s * 1.57, s * .15, 0, TAU); else g.arc(p.x - o.dir * s * .03, p.y - s * 1.58, s * .15, Math.PI * .95, TAU * 1.02); g.fill();
  if (o.bag) { g.fillStyle = '#6a7088'; roundRect(p.x - o.dir * s * .52, p.y - s * .6, s * .28, s * .52, s * .05); g.fill(); g.fillRect(p.x - o.dir * s * .4, p.y - s * .95, s * .03, s * .38); }
  if (o.umb) { const ux = p.x + o.dir * s * .1, uy = p.y - s * 1.82; g.strokeStyle = '#3a3038'; g.lineWidth = Math.max(1, s * .03); g.beginPath(); g.moveTo(ux, uy); g.lineTo(ux, p.y - s * 1.1); g.stroke();
    g.fillStyle = o.seed % 2 ? '#b23a32' : '#2f4f86'; g.beginPath(); g.ellipse(ux, uy, s * .62, s * .26, 0, Math.PI, TAU); g.fill(); g.fillStyle = rgb(PA.tsnow, .9); g.beginPath(); g.ellipse(ux, uy - s * .15, s * .42, s * .1, 0, Math.PI, TAU); g.fill(); }
}
function swanFront(x, y, s, flap, tint) {
  g.fillStyle = tint; [-1, 1].forEach(sd => { g.beginPath(); g.moveTo(x, y - s * .1); g.quadraticCurveTo(x + sd * s * .8, y - s * (.25 + flap * .5), x + sd * s * 1.7, y - flap * s * .9); g.quadraticCurveTo(x + sd * s * .9, y + s * (.16 - flap * .3), x, y + s * .14); g.fill(); });
  g.beginPath(); g.ellipse(x, y, s * .26, s * .22, 0, 0, TAU); g.fill(); g.fillStyle = rgb(PA.shade, .5); g.beginPath(); g.ellipse(x, y + s * .06, s * .22, s * .12, 0, 0, Math.PI); g.fill();
  g.fillStyle = tint; g.beginPath(); g.arc(x, y - s * .06, s * .11, 0, TAU); g.fill(); g.fillStyle = '#f2c23a'; g.beginPath(); g.arc(x, y - s * .03, s * .05, 0, TAU); g.fill(); g.fillStyle = '#1c1c22'; g.beginPath(); g.arc(x, y - s * .01, s * .03, 0, TAU); g.fill();
}
function bridgePath(sign) {
  const d0 = -14, d1 = 5 * ARCH; g.beginPath(); [[d0, 0], [d1, 0], [d1, DECK + 1], [d0, DECK + 1]].forEach(([d, y], i) => { const q = brP(d, sign * y); i ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y); }); g.closePath();
  for (let j = 0; j < 5; j++) { const da = j * ARCH + 3.5, db = (j + 1) * ARCH - 3.5; let q = brP(da, 0); g.moveTo(q.x, q.y);
    for (let i = 0; i <= 24; i++) { const u = i / 24; q = brP(lerp(da, db, u), sign * (1.6 + 7.2 * Math.sqrt(Math.sin(Math.PI * u)))); g.lineTo(q.x, q.y); } q = brP(db, 0); g.lineTo(q.x, q.y); g.closePath(); }
}
function drawBridge(o, p, s, t) {
  g.save(); g.globalAlpha = .16; g.fillStyle = 'rgb(232,196,150)'; bridgePath(-1); g.fill('evenodd'); g.restore();                 // 倒影
  g.fillStyle = 'rgb(226,192,150)'; bridgePath(1); g.fill('evenodd');
  g.fillStyle = 'rgb(250,224,180)'; g.beginPath(); [[-14, DECK - 1.2], [220, DECK - 1.2], [220, DECK + 1], [-14, DECK + 1]].forEach(([d, y], i) => { const q = brP(d, y); i ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y); }); g.fill();     // 栏杆那一道，被灯照得最亮
  g.fillStyle = rgb(PA.tsnow); g.beginPath(); [[-14, DECK + .9], [220, DECK + .9], [220, DECK + 1.25], [-14, DECK + 1.25]].forEach(([d, y], i) => { const q = brP(d, y); i ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y); }); g.fill();
  g.fillStyle = 'rgba(120,84,70,.4)'; for (let j = 0; j <= 5; j++) { g.beginPath(); [[j * ARCH - 3.5, 0], [j * ARCH + 3.5, 0], [j * ARCH + 3.5, 1.6], [j * ARCH - 3.5, 1.6]].forEach(([d, y], i) => { const q = brP(d, y); i ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y); }); g.fill(); }
  for (let k = 19; k >= -1; k--) { const q = brP(k * 11 + 2, DECK + 1), w = brP(k * 11 + 2, 0), hy = q.y - q.s * 4.2, ss = q.s;                 // 桥上的灯，和它们在水里拖长的倒影
    g.fillStyle = '#4a4658'; g.fillRect(q.x - Math.max(1, ss * .08), hy, Math.max(2, ss * .16), ss * 4.2); g.fillStyle = '#fff0c8'; g.beginPath(); g.arc(q.x, hy, Math.max(2.5, ss * .36), 0, TAU); g.fill();
    g.globalCompositeOperation = 'lighter'; glowAt([255, 208, 140], .5, q.x, hy, Math.max(14, ss * 3));
    const n = Math.round(clamp(ss * 2.2, 8, 40)), st = clamp(ss * .7, 4, 16);
    for (let r = 0; r < n; r++) { const yy = w.y + 4 + r * st, off = Math.sin(r * .7 + TAU * 4 * t / T + k) * (1 + r * .04 * ss), ww = clamp(ss * 1.1, 5, 40) * (1 - r / n * .4); g.fillStyle = `rgba(255,206,140,${.32 * (1 - r / n) * (.6 + .4 * Math.sin(r * 1.3 + TAU * 6 * t / T + k * 2))})`; g.fillRect(q.x - ww / 2 + off, yy, ww, st * .42); }
    g.globalCompositeOperation = 'source-over'; }
}
function drawSign(p, s) {
  if (!SIGN) SIGN = woodBoard('onsenSign', 330, 120, 19, {thick: 10, nails: [[22, 20], [308, 22]], paint: () => text('月岡温泉', 165, 82, 66, CHALK, 700, 'center', 6, 'kai')});
  const k = 3 * s / 330, top = p.y - 2.3 * s; g.fillStyle = rgb(PA.line, .35); g.beginPath(); g.ellipse(p.x, p.y, s * 1.6, s * .14, 0, 0, TAU); g.fill();
  g.fillStyle = '#5a3f2c'; g.fillRect(p.x - 1.15 * s, top, s * .12, 2.3 * s); g.fillRect(p.x + 1.05 * s, top, s * .12, 2.3 * s);
  g.save(); g.translate(p.x - 1.5 * s, top - .2 * s); g.scale(k, k); g.drawImage(SIGN, -SIGN.M, -SIGN.M); g.restore();
  snowRoof(p.x - 1.5 * s, top - .16 * s, 3 * s, s * .17, 11);
}
function drawBldg(o, p, s) {
  const w = o.w * s, h = o.h * s, x0 = p.x - w / 2, nc = Math.max(3, Math.round(o.w / 3)), nf = Math.max(3, Math.round(o.h / 3.4));
  [-1, 1].forEach(sd => { const X = wrapX(o.x) + sd * o.w / 2; if (sd * (CAM.x - X) > 0) { g.fillStyle = rgb(hazed([36, 42, 76], o.z, .55)); wall(X, 0, o.h, o.z, o.z + 14); } });
  g.fillStyle = rgb(hazed([50, 58, 96], o.z, .55)); g.fillRect(x0, p.y - h, w, h);
  g.fillStyle = rgb(hazed([255, 214, 150], o.z, .3), .85); for (let f = 0; f < nf; f++) for (let c = 0; c < nc; c++) if (R(o.seed * 13 + f, c) < .38) g.fillRect(x0 + w * (c + .25) / nc, p.y - h + h * (f + .3) / nf, w * .5 / nc, h * .42 / nf);
  g.fillStyle = rgb(hazed(PA.tsnow, o.z, .4)); g.fillRect(x0 - 1, p.y - h - s * .5, w + 2, s * .7);
}
function drawStreetLamp(o, p, s) {
  const fl = o.flip > 0 ? -1 : 1, hh = o.h * s, hx = p.x + fl * s * .9, hy = p.y - hh;
  g.globalCompositeOperation = 'lighter'; glowAt([255, 206, 140], .2, hx, p.y, s * 5.5, s * 1.3); g.globalCompositeOperation = 'source-over';      // 灯照在雪地上的一圈
  g.strokeStyle = '#3c3a48'; g.lineWidth = Math.max(1.5, s * .11); g.lineCap = 'round'; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x, hy + s * .4); g.quadraticCurveTo(p.x, hy, hx, hy); g.stroke();
  g.fillStyle = '#3c3a48'; g.fillRect(hx - s * .3, hy - s * .1, s * .6, s * .12); g.fillStyle = '#ffe9b8'; g.beginPath(); g.ellipse(hx, hy + s * .1, s * .26, s * .14, 0, 0, TAU); g.fill();
  snowRoof(hx - s * .3, hy - s * .1, s * .6, s * .1, o.seed);
  g.globalCompositeOperation = 'lighter'; glowAt([255, 210, 150], .5, hx, hy + s * .1, s * 1.7); g.globalCompositeOperation = 'source-over';
}
function titleParts() {
  if (TL) return TL;
  const font = `800 ${TF}px ${FONTS.cjk}`, draw = (fill, dx = 0, dy = 0) => { const c = mk(TW, TH), x = c.getContext('2d'); x.font = font; if ('letterSpacing' in x) x.letterSpacing = '14px'; x.fillStyle = fill; x.fillText(TITLE, TLEFT + dx, TBASE + dy); return c; };
  const mask = draw('#fff'), side = mk(TW, TH), sx = side.getContext('2d');
  for (let d = 9; d >= 1; d--) sx.drawImage(mask, d * .7, d * .55);
  sx.globalCompositeOperation = 'source-in'; sx.fillStyle = '#fff'; sx.fillRect(0, 0, TW, TH);
  const caps = [4, 8, 13].map(th => snowCaps(mask, th));
  const m = mask.getContext('2d').getImageData(0, 0, TW, TH).data, tops = [];                  // 字顶上能积雪的点：给吹散的雪沫用
  for (let x = TLEFT; x < TW - 20; x += 7) for (let y = 30; y < TBASE; y++) if (m[(y * TW + x) * 4 + 3] > 127) { tops.push([x, y]); break; }
  return TL = {mask, side, caps, tops};
}
function drawTitle(t, p, s) {
  const L = titleParts(), k = s / 83, x0 = p.x - 4.45 * s, y0 = p.y - TBASE * k, amp = rippleAmt(t);
  if (x0 > W + 50 || x0 + TW * k < -50) return;
  // 倒影：一条一条横着错开
  const face = tint(L.mask, rgb(mix(PA.swan, PA.skyH, .25)));
  g.save(); g.translate(x0, p.y); g.scale(k, k);
  for (let r = 0; r < (TST.refl ? 190 : 0); r += 5) { const off = Math.sin(r * .09 + TAU * 3 * t / T) * (2 + r * .05) * (1 + amp * 3) + Math.sin(r * .31 + TAU * 7 * t / T) * 2.5 * amp;
    g.globalAlpha = .3 * (1 - r / 200) * (1 - amp * .35); g.drawImage(face, 0, TBASE - r - 5, TW, 5, off, r + 6, TW, 5.6); }
  g.restore(); g.globalAlpha = 1;
  g.save(); g.translate(x0, y0); g.scale(k, k);
  g.drawImage(tint(L.side, rgb(mix(PA.shade, PA.watN, .45))), 0, 0);
  g.drawImage(tint(L.mask, rgb(mix(PA.swan, PA.skyH, .22))), 0, 0);
  // 下半截背光，贴水的地方被打湿发暗
  const c = tint.c.getContext('2d'); c.globalCompositeOperation = 'source-atop'; const sh = c.createLinearGradient(0, TBASE - TF * .9, 0, TBASE); sh.addColorStop(0, rgb(PA.shade, 0)); sh.addColorStop(.8, rgb(PA.shade, .5)); sh.addColorStop(1, rgb(PA.watN, .75)); c.fillStyle = sh; c.fillRect(0, 0, TW, TH); c.globalCompositeOperation = 'source-over';
  g.drawImage(tint.c, 0, 0);
  // 积雪：厚度分三档，中间交叠着过渡。被风吹掉的时候从左往右（天鹅起飞的方向）一段一段没掉
  const sa = snowAmt(t), gust = t > GUST0 - .1 && t < GUST1 + .1;
  if (sa > .01) { const lv = sa * 3, i = Math.min(2, Math.floor(lv - .001)), f = lv - i;
    if (gust) { g.save(); g.beginPath(); g.rect(TW * (1 - sa) - 30, 0, TW, TH); g.clip(); g.drawImage(L.caps[2], 0, 0); g.restore(); }
    else { if (i > 0) g.drawImage(L.caps[i - 1], 0, 0); g.globalAlpha = clamp(f); g.drawImage(L.caps[i], 0, 0); g.globalAlpha = 1; } }
  // 吹散的雪沫：从字顶被掀起来，往右飘，慢慢落下去
  L.tops.forEach(([tx, ty], n) => { const t0 = GUST0 + (tx / TW) * (GUST1 - GUST0) + R(n, 7) * .15, a = t - t0; if (a < 0 || a > 1.5) return;
    for (let q = 0; q < 3; q++) { const vx = 150 + R(n, q) * 260, vy = -60 - R(n, q + 3) * 120, px = tx + vx * a * (1 - .25 * a), py = ty + vy * a + 190 * a * a;
      g.fillStyle = `rgba(255,255,255,${.85 * (1 - a / 1.5)})`; g.beginPath(); g.arc(px, py, 2.2 + R(n, q + 6) * 3.2 + a * 3, 0, TAU); g.fill(); } });
  // 每个字贴水的地方一圈水纹
  g.strokeStyle = rgb(PA.skyH, .35); g.lineWidth = 2; for (let n = 0; n < (TST.refl ? 4 : 0); n++) { const cx0 = TLEFT + 95 + n * 204, pr = fract(TAU * 0 + (2 * t / T + n * .23)); g.globalAlpha = .7 * (1 - pr); g.beginPath(); g.ellipse(cx0, TBASE + 4, 100 + pr * 40, 9 + pr * 6, 0, 0, TAU); g.stroke(); }
  g.globalAlpha = 1; g.restore();
}

const COATS = ['#b4533f', '#3f5d8a', '#c9a24a', '#5a7a5c', '#8a4a6a', '#d8d2c4', '#44506e', '#a3482f', '#2f4a66'];
const ARCH = 44, DECK = 10.5, BRA = [34, 24], BRU = [-.454, .891];
const brP = (d, y) => proj(wrapX(X_BRIDGE) + BRA[0] + d * BRU[0], y, BRA[1] + d * BRU[1]);
let SIGN = null;
const TITLE = '冬日新潟', TF = 190, TW = 900, TH = 320, TBASE = 250, TLEFT = 26;
let TL = null;
const tint = (img, col) => { const c = tint.c || (tint.c = mk(TW, TH)), x = c.getContext('2d'); x.globalCompositeOperation = 'copy'; x.drawImage(img, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, TW, TH); x.globalCompositeOperation = 'source-over'; return c; };
