function fq(x0, x1, z0, z1, y, col) { g.fillStyle = col; g.beginPath(); [[x0, z0], [x1, z0], [x1, z1], [x0, z1]].forEach(([x, z], i) => { const p = proj(x, y, Math.max(.7, z)); i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y); }); g.closePath(); g.fill(); }
function titleAt(t) { drawTitle(t, {x: 80 + 4.45 * 83, y: 1610}, 83); }
function nearSwans(u, list) {                                    // 贴着镜头飞过的几只：u 是离切换点的秒数
  list.forEach(([ox, y, s], i) => swanFlying(W / 2 + ox + 860 * u * (.9 + i * .04), y - 70 * u + 12 * Math.sin(u * 3 + i), s, 1, Math.sin(TAU * 2.4 * u + i * 2.1), rgb(PA.swan), .05));
}
function skeinSide(t, n, lead, v, seed, sc = .64) {              // 一队「人」字，从侧面看
  for (let i = n - 1; i >= 0; i--) { const r = Math.ceil(i / 2), sd = i % 2 ? 1 : -1, p = proj(lead[0] + v * t - r * 2.1, lead[1] + sd * r * .55 + .25 * Math.sin(t * 1.9 + i), lead[2] - sd * r * .5);
    swanFlying(p.x, p.y, p.s * sc, 1, Math.sin(TAU * 2.7 * t + R(i, seed) * TAU), rgb(hazed(PA.swan, lead[2], .4)), .03); }
}
function snowfall(t, k, wind = 1) {
  g.lineCap = 'round';
  for (let i = 0; i < 170; i++) { const L = i % 3, y = fract(R(i, 2) + (3 + L * 2 + Math.floor(R(i, 3) * 2)) * t / T) * (H + 120) - 60;
    const x = fract(R(i, 1) + .03 * Math.sin(TAU * (2 * t / T + R(i, 4))) + wind * (1 + L) * t / T) * (W + 160) - 80, r = (1.3 + L * 1.3) * (.7 + R(i, 5) * .7);
    g.fillStyle = `rgba(255,255,255,${k * (.4 + L * .2)})`; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
}

// ======== 镜头一：新潟站的站台，天亮前 ========
// 站在站台露天的那一头往里看：右边是亮着窗的电车，头顶是雨棚和一排灯，一直排到远处；左边是铁轨和还没醒的城。
const PF_L = -4.6, PF_R = 2.9, ROOF_Z = 15, ROOF_Y = 4.3, TR_X = 3.15;
function shotStation(t) {
  setCam(1.7, 0); palMix('tw', 'dawn', ease(clamp(t / 9)) * .35); const hz = CAM.hz;
  skyGrad(hz); g.globalCompositeOperation = 'lighter'; glowAt([255, 190, 150], .35, 120, hz - 10, 620, 240); g.globalCompositeOperation = 'source-over';
  ridgeLine(hz, 90, 2.2, PA.mt2, .2);
  for (let i = 0; i < 16; i++) { const o = {x: -150 + i * 9.5 + R(i, 3) * 4, z: 130 + R(i, 4) * 160, w: 12 + R(i, 5) * 14, h: 14 + R(i, 6) * 40, seed: i}; if (o.x > -14) continue; const p = proj(o.x, -1.1, o.z); drawBldg(o, p, p.s); }
  fq(-200, PF_L, 1, 600, -1.1, rgb(mix(PA.snowN, PA.snowF, .4)));                                  // 左边的线路：雪盖着道砟
  for (let k = 0; k < 3; k++) [0, 1.07].forEach(dx => { line3([-7.4 - k * 4.6 - dx, -1, 1.5], [-7.4 - k * 4.6 - dx, -1, 600], 3, rgb(PA.line)); });
  for (let z = 300; z > 8; z -= 25) { const a = proj(-5.9, -1.1, z), s = a.s; g.fillStyle = rgb(hazed([58, 64, 88], z)); g.fillRect(a.x - s * .1, a.y - s * 7.6, s * .2, s * 7.6); g.fillRect(a.x - s * 4.6, a.y - s * 7.2, s * 4.7, s * .14); g.fillStyle = rgb(PA.tsnow, .8); g.fillRect(a.x - s * 4.6, a.y - s * 7.3, s * 4.7, s * .1); }
  line3([-8, 4.9, 8], [-8, 4.9, 600], 1.5, rgb(PA.line, .7));
  skeinSide(t, 9, [-52, 26, 80], 9, 7);                                                              // 天上飞过的一队天鹅，往瓢湖的方向去
  // 站台
  g.fillStyle = rgb(mix([54, 58, 84], PA.line, .3)); wall(PF_L, -1.1, 0, 1.2, 400);
  fq(PF_L, PF_R, .7, 400, 0, rgb(mix([74, 80, 108], PA.line, .2)));
  fq(PF_L, PF_R, .7, ROOF_Z + 1.5, 0, rgb(mix(PA.snowN, PA.tsnow, .35)));                             // 露天这一头积了雪
  fq(PF_L, PF_R, ROOF_Z + 1.5, ROOF_Z + 4, 0, rgb(mix(PA.snowN, PA.tsnow, .35), .45));
  [PF_L + .55, PF_R - .75].forEach(x => fq(x, x + .3, .7, 400, .005, 'rgba(232,190,60,.75)'));        // 黄色的盲道
  for (let k = 0; k < 16; k++) { const z = 2.2 + k * .8, p = proj(-.9 + (k % 2 ? .18 : -.18) + k * .03, 0, z); g.fillStyle = rgb(PA.line, .55); g.beginPath(); g.ellipse(p.x, p.y, p.s * .12, p.s * .035, 0, 0, TAU); g.fill(); }   // 脚印
  // 电车：停在右边，2.4 秒时关门开出，照真车的加速度慢慢走远
  const zt = 9.5 + .5 * 1.0 * Math.pow(Math.max(0, t - 2.4), 2), lit = 'rgb(255,226,170)';
  fq(PF_R, 9, .7, 400, -1.1, rgb(mix([40, 44, 66], PA.line, .3)));
  for (let c = 3; c >= 0; c--) { const z0 = zt + c * 20.4, z1 = z0 + 20;
    g.fillStyle = rgb(mix([196, 202, 214], PA.snowN, .35)); wall(TR_X, .05, 2.75, z0, z1);
    g.fillStyle = 'rgb(236,196,62)'; wall(TR_X, .78, .98, z0, z1); g.fillStyle = 'rgb(238,150,176)'; wall(TR_X, .62, .78, z0, z1);
    g.fillStyle = lit; for (let w = 0; w < 6; w++) wall(TR_X, 1.15, 2.05, z0 + 1.3 + w * 3.1, z0 + 3.6 + w * 3.1);
    g.fillStyle = rgb(mix([150, 156, 172], PA.snowN, .3)); for (let d = 0; d < 3; d++) { wall(TR_X, .05, 2.3, z0 + 3.9 + d * 6.2, z0 + 5.1 + d * 6.2); g.fillStyle = lit; wall(TR_X, 1.2, 2.0, z0 + 4.05 + d * 6.2, z0 + 4.95 + d * 6.2); g.fillStyle = rgb(mix([150, 156, 172], PA.snowN, .3)); }
    g.fillStyle = rgb(PA.tsnow); wall(TR_X, 2.75, 2.95, z0, z1); }
  g.fillStyle = rgb(mix([170, 176, 190], PA.snowN, .4)); face(TR_X, TR_X + 2.9, .05, 2.75, zt);       // 车尾
  g.fillStyle = lit; face(TR_X + .35, TR_X + 2.55, 1.2, 2.1, zt); g.fillStyle = 'rgb(236,196,62)'; face(TR_X, TR_X + 2.9, .78, .98, zt);
  [.45, 2.45].forEach(dx => { const p = proj(TR_X + dx, .5, zt); g.fillStyle = '#ff5a48'; g.beginPath(); g.arc(p.x, p.y, p.s * .11, 0, TAU); g.fill(); g.globalCompositeOperation = 'lighter'; glowAt([255, 80, 60], .6, p.x, p.y, p.s * .7); g.globalCompositeOperation = 'source-over'; });
  g.globalCompositeOperation = 'lighter'; for (let z = zt + 4; z < zt + 80; z += 6) { const p = proj(TR_X - 1.2, 0, z); glowAt([255, 200, 130], .16, p.x, p.y, p.s * 2.2, p.s * .5); } g.globalCompositeOperation = 'source-over';   // 车窗的光落在站台上
  // 雨棚：柱子、棚底的一排灯、挂着的站名牌
  for (let z = ROOF_Z + 81; z >= ROOF_Z + 1; z -= 8) { g.fillStyle = rgb(hazed([70, 76, 104], z)); face(PF_L + .9, PF_L + 1.2, 0, ROOF_Y, z); }
  fq(PF_L - .4, PF_R + .6, ROOF_Z, 400, ROOF_Y, rgb(mix([40, 44, 70], PA.line, .25)));
  for (let z = ROOF_Z + 120; z >= ROOF_Z + 2; z -= 6) { fq(-1.3, -.1, z, z + 2.6, ROOF_Y - .02, 'rgb(255,240,206)'); const p = proj(-.7, ROOF_Y, z + 1.3); g.globalCompositeOperation = 'lighter'; glowAt([255, 222, 170], .5, p.x, p.y, p.s * 1.6, p.s * .8); const q = proj(-.7, 0, z + 1.3); glowAt([255, 214, 160], .13, q.x, q.y, p.s * 3, p.s * .6); g.globalCompositeOperation = 'source-over'; }
  g.fillStyle = rgb(mix([52, 56, 84], PA.line, .2)); face(PF_L - .4, PF_R + .6, ROOF_Y, ROOF_Y + .55, ROOF_Z);
  { const a = proj(PF_L - .4, ROOF_Y + .55, ROOF_Z); snowRoof(a.x, a.y, a.s * (PF_R - PF_L + 1), a.s * .2, 4); }
  { const z = ROOF_Z + 6, a = proj(-2.5, 3.5, z), s = a.s; g.fillStyle = '#3a3e58'; g.fillRect(a.x + s * .3, a.y - s * .8, s * .05, s * .8); g.fillRect(a.x + s * 2.4, a.y - s * .8, s * .05, s * .8);
    g.fillStyle = '#f7f5ee'; roundRect(a.x, a.y, s * 2.8, s * .95, s * .05); g.fill(); g.fillStyle = '#2f7d4f'; g.fillRect(a.x, a.y + s * .62, s * 2.8, s * .1);
    text('新潟', a.x + s * 1.4, a.y + s * .5, s * .46, '#1c2030', 700, 'center', s * .2); text('にいがた', a.x + s * 1.4, a.y + s * .9, s * .17, '#1c2030', 500, 'center', s * .04); }
  // 站台上的人
  [{x: -.8, z: 12, dir: 1, seed: 5, bag: 1, zdir: 1, t0: 0}, {x: 1.1, z: 26, dir: -1, seed: 6, zdir: 1, t0: 0}, {x: -2.2, z: 34, dir: 1, seed: 2, still: 1, t0: 0}, {x: .2, z: 44, dir: 1, seed: 3, zdir: -1, t0: 0}].sort((a, b) => b.z - a.z).forEach(o => drawWalker(o, null, 0, t));
  snowfall(t, .8);
  // 片名立在站台的雪上
  TST = {snow: 1, amp: 0, refl: false}; GUST0 = -9; GUST1 = -8;
  g.fillStyle = rgb(PA.line, .4); g.beginPath(); g.ellipse(470, 1622, 430, 26, 0, 0, TAU); g.fill();
  titleAt(t);
  g.fillStyle = rgb(mix(PA.snowN, PA.tsnow, .6)); for (let k = 0; k < 14; k++) { g.beginPath(); g.ellipse(90 + k * 60 + R(k, 9) * 30, 1616 + R(k, 8) * 10, 34 + R(k, 7) * 26, 9 + R(k, 6) * 5, 0, 0, TAU); g.fill(); }
}

// ======== 镜头二：瓢湖，清晨 ========
// 贴着水面往对岸看：近处是枯了的莲梗和大只的天鹅，远处是对岸的树、晨雾和五头连峰，太阳刚从山后出来。
const LAKE_BIRDS = Array.from({length: 74}, (_, i) => { const z = 7.5 + 105 * Math.pow(i / 74, 1.35), half = .33 * z - 1.1;
  return {i, x: (fract(i * .618 + .3) * 2 - 1) * half, z, ph: R(i, 34), dir: R(i, 33) < .5 ? -1 : 1, stays: i % 4 === 3, ta: 2.5 + (i % 4) * .55 + R(i, 60) * .6}; });
const LOTUS = Array.from({length: 90}, (_, i) => { const c = i % 5, cx = [2.9, -12, 14, -30, 34][c], cz = [5.2, 20, 34, 60, 70][c], sp = [2.2, 7, 8, 14, 14][c]; return {x: cx + (R(i, 71) - .5) * sp, z: cz + (R(i, 72) - .5) * sp * .7, h: .35 + R(i, 73) * .7, lean: (R(i, 74) - .5) * 1.1, pod: R(i, 75) < .45, seed: i}; });
const RUN = 1.4, V0 = 11;
function lakeBird(b, t) {
  if (b.stays || t < b.ta) return {mode: 'water', pos: [b.x, 0, b.z], dir: b.dir};
  const flap = Math.sin(TAU * 2.7 * t + b.ph * TAU), a0 = t - b.ta;
  if (a0 < RUN) return {mode: 'run', pos: [b.x + V0 * a0 * a0 / RUN / 2, .15 + .5 * a0 / RUN, b.z], flap, a: a0, x0: b.x};
  const a = a0 - RUN; return {mode: 'fly', pos: [b.x + V0 * RUN / 2 + V0 * a + .8 * a * a, .65 + 3.0 * a, b.z + 1.2 * a], flap, pitch: .16 * (1 - ease(clamp(a / 2))) + .03};
}
function shotLake(t) {
  setCam(3, .1); palMix('dawn', 'gold', 0); const hz = CAM.hz, SH = 150, shore = groundY(SH), sunX = 770;
  skyGrad(hz); g.globalCompositeOperation = 'lighter'; glowAt([255, 220, 160], .75, sunX, hz - 150, 560, 380); glowAt([255, 244, 214], .9, sunX, hz - 176, 90); g.globalCompositeOperation = 'source-over';
  ridgeLine(hz, 250, 1.3, PA.mt1, .6); ridgeLine(hz, 140, 4.1, PA.mt2, .35);
  // 水面：映着天，越近越深；山和太阳倒在水里
  const gw = g.createLinearGradient(0, shore, 0, H); gw.addColorStop(0, rgb(PA.watF)); gw.addColorStop(.12, rgb(mix(PA.watF, PA.skyM, .5))); gw.addColorStop(.5, rgb(mix(PA.watN, PA.skyM, .45))); gw.addColorStop(1, rgb(PA.watN));
  g.fillStyle = gw; g.fillRect(0, shore, W, H - shore);
  g.save(); g.beginPath(); g.rect(0, shore, W, H); g.clip(); g.translate(0, 2 * shore); g.scale(1, -1.5); g.translate(0, shore * (1 / 1.5 - 1)); g.globalAlpha = .28; ridgeLine(hz, 250, 1.3, PA.mt1, 0); g.globalAlpha = .2; ridgeLine(hz, 140, 4.1, PA.mt2, 0); g.restore(); g.globalAlpha = 1;
  g.globalCompositeOperation = 'lighter';
  for (let k = 0; k < 70; k++) { const d = Math.pow(R(k, 80), 1.5), y = shore + 6 + d * (H - shore), w = (14 + R(k, 81) * 40) * (1 + d * 5), x = sunX + (R(k, 82) - .5) * (60 + d * 520) + 8 * Math.sin(TAU * (2 * t / T + R(k, 83)));     // 太阳在水里的一条碎光
    g.fillStyle = `rgba(255,226,170,${(.1 + .22 * (.5 + .5 * Math.sin(TAU * (6 * t / T + R(k, 84))))) * (1 - d * .5)})`; g.fillRect(x - w / 2, y, w, 2 + d * 5); }
  g.globalCompositeOperation = 'source-over';
  for (let k = 0; k < 60; k++) { const z = 3 + 140 * Math.pow(R(k, 50), 1.8), p = proj((R(k, 51) - .5) * .8 * z + .4 * Math.sin(TAU * (t / T + R(k, 52))), 0, z), w = (.6 + R(k, 53) * 2.4) * p.s;                   // 细的水纹
    g.fillStyle = rgb(PA.skyH, .08 + .12 * (.5 + .5 * Math.sin(TAU * (3 * t / T + R(k, 54))))); g.fillRect(p.x - w / 2, p.y, w, Math.max(1, p.s * .012)); }
  // 对岸：雪堤、树、观察小屋，贴着水一层晨雾
  for (let i = 0; i < 26; i++) { const x = -78 + i * 6.2 + (R(i, 40) - .5) * 4, z = SH + 2 + R(i, 41) * 10, p = proj(x, 0, z), ced = R(i, 42) < .35, hh = (ced ? 9 + R(i, 43) * 4 : 8 + R(i, 43) * 6);
    g.save(); g.globalAlpha = .22; g.translate(0, 2 * shore); g.scale(1, -1); if (ced) cedar(p.x, p.y, hh * p.s, rgb(PA.cedar), rgb(PA.tsnow)); else bareTree(p.x, p.y, hh * p.s * 1.7, rgb(PA.tree), i, 3); g.restore();
    if (ced) cedar(p.x, p.y, hh * p.s, rgb(hazed(PA.cedar, z)), rgb(hazed(PA.tsnow, z, .4))); else bareTree(p.x, p.y, hh * p.s * 1.7, rgb(hazed(PA.tree, z)), i, 3); }
  { const p = proj(-22, 0, SH + 1), s = p.s; g.fillStyle = rgb(hazed([92, 76, 70], SH)); g.fillRect(p.x - s * 5, p.y - s * 3.2, s * 10, s * 3.2); g.fillStyle = rgb(hazed([255, 214, 150], SH, .4)); for (let k = 0; k < 4; k++) g.fillRect(p.x - s * 4.2 + k * s * 2.3, p.y - s * 2.3, s * 1.5, s * 1.0); snowRoof(p.x - s * 5.6, p.y - s * 3.3, s * 11.2, s * .7, 31); }
  g.fillStyle = rgb(mix(PA.snowF, PA.tsnow, .5)); g.fillRect(0, shore - 5, W, 7);
  const mist = g.createLinearGradient(0, shore - 46, 0, shore + 70); mist.addColorStop(0, 'rgba(255,244,236,0)'); mist.addColorStop(.45, 'rgba(255,244,236,.5)'); mist.addColorStop(1, 'rgba(255,244,236,0)'); g.fillStyle = mist; g.fillRect(0, shore - 46, W, 116);
  // 远处成群的野鸭：一个个小黑点
  for (let k = 0; k < 60; k++) { const z = 40 + R(k, 90) * 90, p = proj((R(k, 91) - .5) * .7 * z + .3 * Math.sin(t * .4 + k), 0, z); g.fillStyle = rgb(mix([60, 52, 50], PA.watF, .3)); g.beginPath(); g.ellipse(p.x, p.y - p.s * .08, p.s * .22, p.s * .1, 0, 0, TAU); g.fill(); g.beginPath(); g.arc(p.x + (k % 2 ? 1 : -1) * p.s * .2, p.y - p.s * .2, p.s * .07, 0, TAU); g.fill(); }
  // 天鹅和枯莲梗，由远到近
  const list = LOTUS.map(o => ({z: o.z, o})).concat(LAKE_BIRDS.map(b => ({z: lakeBird(b, t).pos[2], b}))).sort((a, b) => b.z - a.z);
  for (const d of list) {
    if (d.o) { const o = d.o, p = proj(o.x, 0, o.z), s = p.s, sway = .03 * Math.sin(TAU * (2 * t / T + o.seed * .13)), tx = p.x + (o.lean + sway) * o.h * s * .5, ty = p.y - o.h * s;
      g.lineCap = 'round'; g.strokeStyle = rgb(mix([120, 96, 70], PA.watF, .15), .3); g.lineWidth = Math.max(1, s * .025); g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(tx, p.y + o.h * s * .8); g.stroke();
      g.strokeStyle = rgb(hazed([112, 88, 62], o.z)); g.beginPath(); g.moveTo(p.x, p.y); g.quadraticCurveTo(p.x, p.y - o.h * s * .7, tx, ty); if (!o.pod) g.lineTo(tx + Math.sign(o.lean || 1) * s * .12, ty + s * .16); g.stroke();
      if (o.pod) { g.fillStyle = rgb(hazed([96, 74, 54], o.z)); g.beginPath(); g.moveTo(tx - s * .07, ty - s * .08); g.lineTo(tx + s * .07, ty - s * .08); g.lineTo(tx + s * .02, ty + s * .05); g.lineTo(tx - s * .02, ty + s * .05); g.fill(); g.fillStyle = rgb(PA.tsnow); g.fillRect(tx - s * .07, ty - s * .11, s * .14, s * .04); }
      continue; }
    const b = d.b, st = lakeBird(b, t), [x, y, z] = st.pos, P = proj(x, y, z); if (P.x < -400 || P.x > W + 400 || P.y < -300) continue;
    const s = P.s * (st.mode === 'water' ? .75 : .64), tintc = rgb(hazed(PA.swan, z, .5));
    if (st.mode === 'water') { const bobk = Math.sin(TAU * (2 * t / T + b.ph)), dip = Math.sin(TAU * (t / T + b.ph)) > .9 ? .8 : 0, Q = proj(x + (b.stays ? .5 * Math.sin(TAU * (t / T + b.ph * 3)) : 0), 0, z);
      g.strokeStyle = rgb(PA.watF, .3); g.lineWidth = 1.2; g.beginPath(); g.ellipse(Q.x, Q.y + s * .1, s * (1.5 + .2 * bobk), s * .22, 0, 0, TAU); g.stroke(); swanOnWater(Q.x, Q.y + bobk * s * .03, s, st.dir, tintc, dip); }
    else if (st.mode === 'run') { const G = proj(x, 0, z); for (let k = 0; k < 7; k++) { const tt = Math.floor(st.a / .12) * .12 - k * .12; if (tt <= 0) break; const sx = proj(st.x0 + V0 * tt * tt / RUN / 2 - .5, 0, z); splash(sx.x, sx.y, s, st.a - tt); }
      g.fillStyle = rgb(PA.watN, .18); g.beginPath(); g.ellipse(G.x, G.y, s, s * .12, 0, 0, TAU); g.fill(); swanFlying(P.x, P.y, s, 1, st.flap, tintc, .16, .6); }
    else { if (y < 12) { const M = proj(x, -y, z); g.globalAlpha = .18 * (1 - y / 12); swanFlying(M.x, M.y, s, 1, st.flap, tintc, st.pitch, 0, -1); g.globalAlpha = 1; } swanFlying(P.x, P.y, s, 1, st.flap, tintc, st.pitch, 0); }
  }
  snowfall(t, .45, .6);
  TST = {snow: keys(t, [[0, 1], [3, 1], [4, 0], [9, 0]]), amp: keys(t, [[0, .25], [2.6, .25], [3.5, 1], [9, 1]]), refl: true}; GUST0 = CUTS[1] + 3; GUST1 = CUTS[1] + 4;
  titleAt(t + CUTS[1]);
}

// ======== 镜头三：月冈温泉街，傍晚 ========
// 坐在街口的足汤边上：脚下是翡翠绿的水，前面一条街往深处去，两边的铺面亮着灯，天鹅顺着街从头顶飞回去。
const SHOPS = []; for (let i = 0; i < 8; i++) [-1, 1].forEach(side => SHOPS.push({z0: 9 + i * 8, side, h: 6.3 + R(i, 140 + side) * 1.3, seed: i + (side > 0 ? 1 : 0)}));
function shotOnsen(t) {
  setCam(1.55, -.035); palMix('gold', 'set', ease(clamp(t / 7))); const hz = CAM.hz, T0 = t + CUTS[2];
  skyGrad(hz); g.globalCompositeOperation = 'lighter'; glowAt([255, 200, 140], PA.glow * .6, 540, hz - 40, 520, 300); g.globalCompositeOperation = 'source-over';
  ridgeLine(hz, 230, 3.3, PA.mt1, .5);
  for (let i = 0; i < 14; i++) { const dx = -44 + i * 6.8 + (R(i, 60) - .5) * 3, z = 78 + R(i, 61) * 26; const p = proj(dx, 0, z); cedar(p.x, p.y, (12 + R(i, 62) * 8) * p.s, rgb(hazed(PA.cedar, z)), rgb(hazed(PA.tsnow, z, .4))); }
  { const o = {x: 0, z: 76, w: 30, h: 17, seed: 1}, p = proj(0, 0, 76); drawRyokan(o, p, p.s); }
  fq(-STW, STW, 8, 76, 0, rgb(mix(PA.snowN, PA.line, .25))); [-1, 1].forEach(sd => fq(sd * STW, sd * (STW - .9), 8, 76, .02, rgb(PA.tsnow, .85)));
  g.globalCompositeOperation = 'lighter'; for (let k = 0; k < 8; k++) [-1, 1].forEach(sd => { const m = proj(sd * 3.3, 0, 13 + k * 8); glowAt([255, 180, 110], .22, m.x, m.y, m.s * 2.6, m.s * .5); }); g.globalCompositeOperation = 'source-over';
  g.strokeStyle = rgb(PA.line, .4); g.lineWidth = 2; for (let k = 0; k < 2; k++) { g.beginPath(); for (let z = 5; z <= 76; z += 3) { const q = proj(-.9 + k * 1.8 + .25 * Math.sin(z * .23 + k), 0, z); z === 5 ? g.moveTo(q.x, q.y) : g.lineTo(q.x, q.y); } g.stroke(); }
  const things = SHOPS.map(o => ({z: o.z0 + 4, shop: o}));
  for (let i = 0; i < 8; i++) things.push({z: 12.9 + i * 8, str: {z: 12.9 + i * 8}});
  [{x: 1.6, z: 44, dir: 1, seed: 1, umb: 1, zdir: -1, t0: 0}, {x: 3, z: 12, dir: -1, seed: 2, umb: 1, zdir: 1, t0: 0}, {x: -.8, z: 58, dir: -1, seed: 3, zdir: -1, t0: 0}, {x: -2.6, z: 20, dir: 1, seed: 4, umb: 1, zdir: 1, t0: 0}, {x: .6, z: 30, dir: 1, seed: 6, zdir: 1, t0: 0}].forEach(o => things.push({z: o.z + (o.zdir || 0) * 1.1 * t, w: o}));
  things.sort((a, b) => b.z - a.z).forEach(d => { if (d.shop) drawShopZ(d.shop); else if (d.str) drawString(d.str); else drawWalker(d.w, null, 0, t); });
  // 顺着街迎面飞来的天鹅：越来越大，从头顶过去
  for (let i = 8; i >= 0; i--) { const r = Math.ceil(i / 2), sd = i % 2 ? 1 : -1, z = 70 - 15 * (t - 1.6) + r * 2.6, p = proj(1.2 + sd * r * 1.6 + (sd > 0 ? .7 : 0), 9.4 - .25 * (t - 1.6) + .2 * Math.sin(t * 2 + i), z); if (p.zc < 2.5 || z > 110) continue;
    swanFront(p.x, p.y, p.s * .85, Math.sin(TAU * 2.7 * t + i * 1.7), rgb(PA.swan)); }
  // 足汤：对面的池沿上坐着人，池沿上有雪、木桶；近处整片是水
  const WY = .32, RZ = 7.6;
  fq(-9, 9, RZ, RZ + .75, .58, rgb(mix([132, 130, 146], PA.line, .2)));
  { const a = proj(-9, .58, RZ + .7); snowRoof(a.x, a.y, a.s * 18, a.s * .1, 41); }
  lookUp = tt => ease(clamp((tt - 3.6) / .5)) * (1 - ease(clamp((tt - 6.2) / .6)));
  [{x: 1.7, z: RZ + .35, seed: 0}, {x: 2.5, z: RZ + .35, seed: 4}, {x: -2.3, z: RZ + .35, seed: 1}].forEach(o => { const p = proj(o.x, .58, o.z); drawSitter(o, p, p.s, t); });
  g.fillStyle = rgb(mix([92, 92, 112], PA.line, .2)); face(-9, 9, WY, .58, RZ);
  const wy = groundY(RZ, WY), gw = g.createLinearGradient(0, wy, 0, H); gw.addColorStop(0, '#bdeedd'); gw.addColorStop(.18, '#62cfa8'); gw.addColorStop(.6, '#22a086'); gw.addColorStop(1, '#127868');
  g.fillStyle = gw; g.fillRect(0, wy, W, H - wy);
  g.globalCompositeOperation = 'lighter'; glowAt([255, 190, 120], .22, 560, wy + 60, 520, 120); g.globalCompositeOperation = 'source-over';      // 街灯映在水里
  [{x: 1.7, seed: 0}, {x: 2.5, seed: 4}, {x: -2.3, seed: 1}].forEach(o => [-1, 1].forEach(sd => { const a = proj(o.x + sd * .17, .56, RZ), b = proj(o.x + sd * .15, WY, RZ - .5), c = proj(o.x + sd * .15 + .02 * Math.sin(t * 1.3 + o.seed), WY - .32, RZ - .62);
    g.strokeStyle = '#e8c4a8'; g.lineCap = 'round'; g.lineWidth = a.s * .11; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke(); g.globalAlpha = .45; g.strokeStyle = '#bfe6cf'; g.beginPath(); g.moveTo(b.x, b.y); g.lineTo(c.x, c.y); g.stroke(); g.globalAlpha = 1;
    g.strokeStyle = 'rgba(236,255,248,.6)'; g.lineWidth = 2; g.beginPath(); g.ellipse(b.x, b.y, b.s * (.15 + .03 * Math.sin(t * 1.6 + o.seed + sd)), b.s * .04, 0, 0, TAU); g.stroke(); }));
  for (let k = 0; k < 46; k++) { const z = .9 + 6.5 * Math.pow(R(k, 91), 1.3), p = proj((R(k, 90) - .5) * .8 * z + .05 * Math.sin(t * .6 + k), WY, z), w = (.12 + R(k, 92) * .3) * p.s;
    g.fillStyle = `rgba(232,255,246,${.1 + .16 * (.5 + .5 * Math.sin(t * 1.4 + k))})`; g.fillRect(p.x - w / 2, p.y, w, Math.max(2, p.s * .006)); }
  for (let k = 0; k < 12; k++) { const age = fract(R(k, 95) + t * .7), m = Math.floor(R(k, 95) + t * .7), z = 1 + 3 * R(k, m + 5), p = proj((R(k, m) - .5) * .7 * z, WY, z);                               // 雪落在水面上，化开一圈
    g.strokeStyle = `rgba(240,255,250,${.5 * (1 - age)})`; g.lineWidth = 2; g.beginPath(); g.ellipse(p.x, p.y, p.s * (.03 + age * .12), p.s * (.01 + age * .035), 0, 0, TAU); g.stroke(); }
  { const p = proj(-.6, .58, RZ + .35), s = p.s; g.fillStyle = '#b08458'; g.beginPath(); g.moveTo(p.x - s * .2, p.y - s * .26); g.lineTo(p.x + s * .2, p.y - s * .26); g.lineTo(p.x + s * .17, p.y); g.lineTo(p.x - s * .17, p.y); g.fill(); g.fillStyle = '#d9b382'; g.beginPath(); g.ellipse(p.x, p.y - s * .26, s * .2, s * .06, 0, 0, TAU); g.fill(); g.fillStyle = '#6c4c30'; g.fillRect(p.x - s * .19, p.y - s * .17, s * .38, s * .03); }
  TST = {snow: keys(t, [[0, .5], [6, 0]]), amp: .55, refl: true}; GUST0 = -9; GUST1 = -8;
  titleAt(T0);
  const sp = radialSprite([255, 255, 255], 1.3);                                                       // 热气从水面升起来，漫过片名
  for (let i = 0; i < 40; i++) { const age = fract(R(i, 160) + t * .14), z = 1 + 3 * R(i, 162), p = proj((R(i, 161) - .5) * .75 * z + age * .3 + .08 * Math.sin(t * .7 + i), WY + .05 + age * 1.3, z), r = p.s * (.22 + age * .5);
    g.globalAlpha = .3 * Math.sin(Math.PI * age) * (.6 + .4 * R(i, 163)); g.drawImage(sp, p.x - r, p.y - r * .8, r * 2, r * 1.6); }
  g.globalAlpha = 1; snowfall(t, .5, .4);
}

// ======== 镜头四：万代桥，夜 ========
// 站在信浓川边，水就在脚下：桥从近处的右岸斜着伸到远处的左岸，灯一盏一盏变小，倒影拖在水里。
const CITY = Array.from({length: 22}, (_, i) => ({x: -180 + i * 17 + (R(i, 150) - .5) * 6, z: 250 + R(i, 151) * 70, w: 14 + R(i, 152) * 14, h: i === 7 ? 110 : 24 + R(i, 153) * 50, seed: 60 + i})).sort((a, b) => b.z - a.z);
function shotBridge(t) {
  setCam(2.2, 0); palMix('night', 'tw', .25); const hz = CAM.hz, far = groundY(241);
  skyGrad(hz); g.globalCompositeOperation = 'lighter'; glowAt([255, 170, 130], .22, 400, hz, 700, 200); g.globalCompositeOperation = 'source-over';
  g.fillStyle = rgb(mix(PA.snowF, PA.line, .5)); g.fillRect(0, groundY(420), W, far - groundY(420) + 2);
  CITY.forEach(o => { const p = proj(o.x, 0, o.z); drawBldg(o, p, p.s); });
  const gw = g.createLinearGradient(0, far, 0, H); gw.addColorStop(0, rgb(mix(PA.watN, PA.skyH, .5))); gw.addColorStop(.1, rgb(mix(PA.watN, PA.skyM, .4))); gw.addColorStop(1, rgb(mix(PA.watN, [8, 14, 40], .6)));
  g.fillStyle = gw; g.fillRect(0, far, W, H - far);
  g.globalCompositeOperation = 'lighter';
  for (let k = 0; k < 130; k++) { const d = Math.pow(R(k, 172), 2.2), px = fract(R(k, 170) + .004 * Math.sin(TAU * (2 * t / T + R(k, 171)))) * W, py = far + 6 + d * (H - far), w = (6 + R(k, 173) * 16) * (1 + d * 6);      // 对岸的灯火碎在水里
    g.fillStyle = `rgba(255,${Math.round(190 + R(k, 174) * 46)},150,${(.06 + .16 * (.5 + .5 * Math.sin(TAU * (5 * t / T + R(k, 175))))) * (1 - d * .6)})`; g.fillRect(px - w / 2, py, w, 2 + d * 6); }
  g.globalCompositeOperation = 'source-over';
  drawBridge(null, null, 0, t);
  for (let k = 0; k < 7; k++) { const dir = k % 2 ? 1 : -1, d = fract(R(k, 200) + dir * t * 11 / 240) * 240 - 14, q = brP(d, DECK + 1.6), col = dir > 0 ? [255, 90, 70] : [255, 244, 214];     // 桥上来往的车灯
    g.fillStyle = rgb(col); g.beginPath(); g.arc(q.x, q.y, Math.max(2, q.s * .22), 0, TAU); g.fill(); g.globalCompositeOperation = 'lighter'; glowAt(col, .5, q.x, q.y, Math.max(10, q.s * 1.6)); g.globalCompositeOperation = 'source-over'; }
  for (let k = 0; k < 40; k++) { const z = 2.5 + 60 * Math.pow(R(k, 50), 1.8), p = proj((R(k, 51) - .5) * .8 * z + .3 * Math.sin(TAU * (t / T + R(k, 52))), 0, z), w = (.5 + R(k, 53) * 2) * p.s;
    g.fillStyle = rgb(PA.skyH, .05 + .08 * (.5 + .5 * Math.sin(TAU * (3 * t / T + R(k, 54))))); g.fillRect(p.x - w / 2, p.y, w, Math.max(1, p.s * .01)); }
  skeinSide(t, 7, [-34, 9, 46], 7.5, 17, .7);                                                           // 夜里还有一队贴着河面飞
  snowfall(t, .75, .8);
  TST = {snow: keys(t, [[0, 0], [2, .34], [8, 1]]), amp: .7, refl: true}; GUST0 = -9; GUST1 = -8;
  titleAt(t + CUTS[3]);
}

// ======== 文字 ========
// 画面上的句子都是占位（AI 起的草稿），等主人改。层级：
//   片名（左下，190，四个镜头都在同一个位置）
//   站名（左上，30 + 54）  第几站 + 景点名
//   字幕（站名下面，42）  一个镜头一句
//   实用信息（字幕下面，34，两行）  怎么去、几点、多少钱
//   卖点数字（瓢湖，实用信息的位置，132）  5,000 只，跟着起飞往上数
const STOPS = [
  ['新潟站', '不滑雪的冬天，从{新潟站}坐电车出发。', ['JR 新潟站 → 水原站', '出站步行 30 分钟，到「瓢湖」']],
  ['「瓢湖」', '清晨，{天鹅}一群一群从湖面起飞。', ['10 月上旬来，3 月下旬走', '喂食 9:00 · 11:00 · 15:00']],
  ['月冈温泉', '傍晚泡着{翡翠绿}的足汤，看天鹅飞回去。', ['足汤「湯足美」免费 · 可以住一晚', '新潟站直达巴士约 60 分钟']],
  ['万代桥', '不住温泉，就回新潟看{亮着灯的桥}。', ['新潟站万代口步行约 15 分钟', '住在车站或万代一带']],
];
const LEFT = 80;
let DIMT = null;
function drawText(t, n) {
  const a = CUTS[n], b = CUTS[n + 1], u = t - a, [name, raw, info] = STOPS[n], N = '#fff8f2', K = '#bfe6ff', A = '#a9dcf2';
  if (!DIMT) { DIMT = mk(W, 760); const x = DIMT.getContext('2d'), gv = x.createLinearGradient(0, 0, 0, 760); gv.addColorStop(0, 'rgba(12,20,48,.55)'); gv.addColorStop(.6, 'rgba(12,20,48,.36)'); gv.addColorStop(1, 'rgba(12,20,48,0)'); x.fillStyle = gv; x.fillRect(0, 0, W, 760);
    x.globalCompositeOperation = 'destination-in'; const gh = x.createLinearGradient(0, 0, W, 0); gh.addColorStop(0, '#000'); gh.addColorStop(.6, 'rgba(0,0,0,.8)'); gh.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gh; x.fillRect(0, 0, W, 760); }
  const al = clamp((u - .15) / .35) * clamp((b - t - .1) / .3);
  g.globalAlpha = al; g.drawImage(DIMT, 0, 0);
  g.shadowColor = 'rgba(10,18,44,.9)'; g.shadowBlur = 14;
  text(`0${n + 1} / 04`, LEFT, 178, 30, A, 600, 'left', 5);
  for (let k = 0; k < 2; k++) text(name, LEFT - (name[0] === '「' ? 14 : 0), 252, 54, N, 700, 'left', 3);
  { let x = LEFT, key = false, i = 0; setFont(42, 500, 1.5); g.textAlign = 'left';
    for (const c of raw) { if (c === '{') { key = true; continue; } if (c === '}') { key = false; continue; }
      const p = ease(clamp((u - .4 - i * .04) / .35)); g.globalAlpha = p * al; g.fillStyle = key ? K : N; for (let k = 0; k < 2; k++) g.fillText(c, x, 334 + 8 * (1 - p)); x += g.measureText(c).width; i++; }
    resetSpacing(); }
  let iy = 412;
  if (n === 1) {                                                 // 卖点数字：跟着起飞往上数；粉笔白的文楷，下面一道浅蓝的粉笔线
    const fr = clamp((u - 3) / 1.8), num = (fr >= 1 ? 5000 : Math.floor(500 * easeOut(fr)) * 10).toLocaleString('en-US'), nw = measure('5,000', 132, 700, 0, 'kai');
    g.globalAlpha = al * clamp((u - 2.7) / .4);
    text(num, LEFT + nw, 500, 132, CHALK, 700, 'right', 0, 'kai'); text('只', LEFT + nw + 18, 500, 54, CHALK, 700, 'left', 4, 'kai'); text('11 月下旬最多', LEFT + nw + 110, 500, 36, CHALK, 700, 'left', 2, 'kai');
    g.strokeStyle = CHALK_Y; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(LEFT + 4, 518); g.quadraticCurveTo(LEFT + nw / 2, 512, LEFT + nw - 4, 520); g.stroke();
    iy = 590; }
  g.globalAlpha = al * clamp((u - 1.2) / .4); g.fillStyle = A; g.fillRect(LEFT, iy - 30, 3, 88);
  info.forEach((ln, i) => { g.globalAlpha = al * clamp((u - 1.2 - i * .2) / .4); for (let k = 0; k < 2; k++) text(ln, LEFT + 22, iy + i * 52, 34, N, 500, 'left', 1.5); });
  g.globalAlpha = 1; g.shadowColor = 'transparent'; g.shadowBlur = 0;
}

// ======== 渲染 ========
const PLAN = [{name: '新潟站的站台，天亮前', from: 0, to: 6.6}, {name: '瓢湖，天鹅起飞', from: 6.6, to: 14.4}, {name: '月冈温泉街的足汤', from: 14.4, to: 22}, {name: '万代桥，夜', from: 22, to: 30}];
const NEAR = [[-240, 560, 96], [120, 900, 120], [-60, 1240, 104], [200, 1420, 84], [-320, 380, 76], [70, 700, 80], [-180, 1060, 70]];
function shotIndex(t) { let n = 0; while (n < 3 && t >= CUTS[n + 1]) n++; return n; }
function inspectAt(t) { t = fract(t / T) * T; const n = shotIndex(t); return {time: t, shot: PLAN[n].name, shotTime: t - CUTS[n], stop: STOPS[n][0], narration: STOPS[n][1], titleSnow: TST.snow}; }
function render(t) {
  t = fract(t / T) * T;
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.shadowColor = 'transparent'; g.shadowBlur = 0;
  g.lineCap = 'butt'; g.lineJoin = 'miter'; g.lineWidth = 1; g.textAlign = 'left'; resetSpacing();      // 上一帧留下的画笔状态不能带进这一帧
  g.fillStyle = '#10182c'; g.fillRect(0, 0, W, H);      // 先铺满底色：拼接的面之间有发丝缝，不铺底会透出上一帧
  const n = shotIndex(t), u = t - CUTS[n];
  [shotStation, shotLake, shotOnsen, shotBridge][n](u);
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  // 首尾相接：结尾几只天鹅贴着镜头飞过桥，开头接着飞出站台
  const w = t > 28.3 ? t - 30 : t; if (w < 1.75) nearSwans(w, NEAR);
  drawText(t, n);
}
boot(render);
