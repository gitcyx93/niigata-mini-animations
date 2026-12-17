// ======== 第二场：古町的小巷（顺着巷子看进去，跟在艺伎身后走）→ 穿过暖帘 → 座敷里看表演 ========
const AL = {hw: 190, end: 2950, seg: 560, n: 5, z0: 150};
function alleySide(s, t) {                              // s=-1 左排，+1 右排；从远到近画
  for (let i = AL.n - 1; i >= 0; i--) {
    const z0 = AL.z0 + i * AL.seg, z1 = z0 + AL.seg, x = s * AL.hw, dark = (i + (s > 0 ? 1 : 0)) % 2 === 0;
    if (z1 < CAM.z + NEAR) continue;
    const f = c => fogc(c, (z0 + z1) / 2, 5200, '#cfd8e4');
    const up = dark ? '#4a3a30' : '#d6cab4', lo = '#3a2c24';
    wallX(x, z0, z1, 285, 560, f(up));                               // 二楼
    wallX(x, z0, z1, 0, 285, f(lo));                                 // 一楼：格子
    wallX(x, z0, z1, 0, 34, f('#6d6a68'));                           // 石头的墙脚
    // 二楼的纸窗，里面亮着
    wallX(x, z0 + 90, z1 - 90, 350, 500, f('#f1dfb6'));
    for (let k = 0; k <= 6; k++) { const z = z0 + 90 + (AL.seg - 180) * k / 6; line3([x, 350, z], [x, 500, z], 2.4, f('#3a2c24')); }
    for (const y of [350, 425, 500]) line3([x, y, z0 + 90], [x, y, z1 - 90], 2.4, f('#3a2c24'));
    // 一楼的细格子
    const door = i % 2 === (s > 0 ? 0 : 1);
    for (let z = z0 + 14; z < z1 - 6; z += 19) { if (door && z > z0 + 200 && z < z0 + 340) continue; line3([x, 44, z], [x, 262, z], 3.2, f('#221a16')); }
    if (door) { wallX(x, z0 + 200, z0 + 340, 34, 230, f('#2a2019')); wallX(x, z0 + 208, z0 + 332, 150, 226, f('#22305a')); }     // 门和短暖帘
    line3([x, 0, z0], [x, 560, z0], 5, f('#241b17'));
    // 一楼的屋檐、二楼的屋檐，上面压着雪
    const e1 = x - s * 62, e2 = x - s * 84;
    poly3([[x, 285, z0], [x, 285, z1], [e1, 268, z1], [e1, 268, z0]], f('#2b2420'));
    poly3([[x, 300, z0], [x, 300, z1], [e1, 283, z1], [e1, 283, z0]], f('#f6f8fb'));
    poly3([[e1, 268, z0], [e1, 268, z1], [e1, 284, z1], [e1, 284, z0]], f('#e3e9f1'));
    poly3([[x, 575, z0], [x, 575, z1], [e2, 552, z1], [e2, 552, z0]], f('#2b2420'));
    poly3([[e2, 552, z0], [e2, 552, z1], [e2, 590, z1], [e2, 590, z0]], f('#eef2f7'));
    // 门口的行灯
    if (door) { const lz = z0 + 180; bb(x - s * 34, 0, lz, () => { rect(-11, -52, 22, 44, '#fff1cf'); rect(-13, -56, 26, 5, '#3a2c24'); rect(-13, -9, 26, 5, '#3a2c24'); rect(-12, -66, 24, 10, '#f6f8fb'); glowAt([255, 214, 150], .55, 0, -30, 70); }); }
  }
}
function alleyEnd(t, sway) {                           // 巷子尽头的料亭：正对着镜头的门脸
  const z = AL.end, f = c => fogc(c, z, 5200, '#cfd8e4');
  faceZ(-700, 700, 285, 640, z, f('#d9cdb6')); faceZ(-700, 700, 0, 285, z, f('#3a2c24'));
  for (let x = -690; x < 700; x += 19) { if (Math.abs(x) < 96) continue; line3([x, 44, z], [x, 262, z], 3.2, f('#221a16')); }
  faceZ(-700, 700, 0, 34, z, f('#6d6a68'));
  for (const x0 of [-330, 110]) { faceZ(x0, x0 + 220, 360, 520, z, f('#f1dfb6')); for (let k = 0; k <= 5; k++) line3([x0 + k * 44, 360, z], [x0 + k * 44, 520, z], 2.4, f('#3a2c24')); line3([x0, 440, z], [x0 + 220, 440, z], 2.4, f('#3a2c24')); }
  faceZ(-90, 90, 0, 236, z, '#1d1713'); faceZ(-78, 78, 0, 222, z + 4, '#5a3f26');                 // 门洞，里面透出暖光
  glow3(0, 110, z, 150, [255, 200, 130], .5);
  // 屋檐和雪
  poly3([[-760, 300, z], [760, 300, z], [760, 272, z - 70], [-760, 272, z - 70]], f('#2b2420')); snowBand(-760, 760, 286, z - 70, 26, f('#f6f8fb'), 2);
  poly3([[-800, 660, z], [800, 660, z], [800, 630, z - 90], [-800, 630, z - 90]], f('#2b2420')); snowBand(-800, 800, 640, z - 90, 44, f('#f3f6fa'), 5);
  // 暖帘：三幅，藏青，中间一个圈；有人进门时被带起来
  for (let i = 0; i < 3; i++) { const x0 = -78 + i * 52, sw = Math.sin(t * 1.7 + i) * 3 + sway * (i === 1 ? 46 : 26) * (i === 0 ? -1 : 1);
    poly3([[x0, 222, z - 6], [x0 + 50, 222, z - 6], [x0 + 50 + sw, 104 + Math.abs(sway) * 30, z - 6], [x0 + sw, 104 + Math.abs(sway) * 30, z - 6]], '#22305a'); }
  bb(0, 168, z - 7, () => { g.strokeStyle = '#e9e4d6'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 13, 0, TAU); g.stroke(); });
  for (const s of [-1, 1]) bb(s * 122, 0, z - 30, () => { rect(-13, -62, 26, 52, '#fff1cf'); rect(-15, -66, 30, 5, '#3a2c24'); rect(-15, -11, 30, 6, '#3a2c24'); rect(-14, -78, 28, 12, '#f6f8fb'); glowAt([255, 214, 150], .6, 0, -36, 90); });
}
function sceneAlley(t) {
  const u = t - CUT.alley;
  CAM.f = 1500; CAM.x = Math.sin(u * 1.1) * 4; CAM.y = 150 + Math.sin(u * 5.6) * 1.2; CAM.hy = 1010 - 40 * smoother(ramp(u, 2.6, 4.4));
  CAM.z = lerp(1500, AL.end - 22, Math.pow(smoother(ramp(u, -.4, 4.42)), 1.25));
  // 天：中午，巷子上面窄窄的一条，太阳在高处
  skyFill('#9fb3cf', '#e4ebf3', CAM.hy - 100);
  glowS(596, CAM.hy - 520, 420, [255, 246, 226], .6); g.fillStyle = '#fffaf0'; g.beginPath(); g.arc(596, CAM.hy - 520, 34, 0, TAU); g.fill();
  // 地：中间是化了雪的湿石板，映着天光；两边堆着雪
  floorY(0, -700, 700, CAM.z + NEAR, AL.end + 10, '#454a56');
  floorY(.5, -46, 46, CAM.z + NEAR, AL.end, 'rgba(214,224,238,.16)');
  for (let z = 200; z < AL.end; z += 70) line3([-125, .6, z], [125, .6, z], .9, 'rgba(20,22,30,.35)');
  for (const s of [-1, 1]) { floorY(1, s * 118, s * 190, CAM.z + NEAR, AL.end, '#eef2f7'); floorY(1.2, s * 104, s * 124, CAM.z + NEAR, AL.end, '#d5deea'); }
  alleyEnd(t, smoother(ramp(u, 3.0, 3.5)) * (1 - smoother(ramp(u, 3.9, 4.25))));
  alleySide(-1, t); alleySide(1, t);
  // 人：两位艺伎撑着蛇目伞往里走，客人跟在后面；巷子边有人在扫雪
  const gz = 2440 + 112 * u, enter = ramp(u, 3.35, 3.9);
  bb(-150, 0, 2330, () => { person(t, {view: 's', dir: 1, seed: 21, coat: '#4a4651', acc: '#e8e4da', arm: .12 + .1 * Math.sin(t * 4.2), hat: true}); g.save(); g.translate(26, -78); g.rotate(.5 + .22 * Math.sin(t * 4.2)); rect(-2, -60, 4, 120, '#7a5c3a'); shape([[-12, 60], [12, 60], [18, 84], [-18, 84]], '#a98a55'); g.restore(); });
  for (const [x, dz, kim, obi, sd] of [[-42, 30, '#e6c35a', '#b23a32', 1], [44, 0, '#9fc3d6', '#7a3550', 2]]) {
    const z = Math.min(gz + dz, AL.end + 40), xx = x * (1 - smoother(ramp(u, 2.3, 3.4)) * .75);
    if (enter < 1) bb(xx, 0, z, () => { g.globalAlpha = 1 - enter; geiko(t, {view: 'b', kim, obi, seed: sd, walk: 1}); if (u < 3.1) janome(sd === 1 ? 16 : -16, -196, 62, sd === 1 ? '#b8352c' : '#5a3a78'); g.globalAlpha = 1; });
  }
  for (const [x, z0, sd] of [[-128, 2180, 5], [126, 2120, 9]]) bb(x, 0, z0 + 108 * u, () => person(t, {view: 'b', walk: 1, seed: sd, bag: sd === 9, arm: sd === 5 && u > 1.2 && u < 3 ? .55 : 0}));
  snowfall(t, .45);
  // 开头：巴士从镜头前开走，露出巷子
  const br = 150 + 988 * u + 260 * u * u;
  if (br < 1500) { const z0 = CAM.z, hy0 = CAM.hy; bb(CAM.x + br, CAM.y - 190, CAM.z + 200, () => { g.translate(-575, 0); busDraw(t, {lit: .25}); }); }
  // 结尾：镜头钻进暖帘，藏青色盖满画面
  bloom(smoother(ramp(u, 4.2, 4.4)), [34, 48, 90]);
}
// 暖帘从镜头前分开（下一场开头用）
function norenPart(k) { if (k >= 1) return; const dx = smoother(k) * 620; g.fillStyle = '#22305a'; for (const s of [-1, 1]) { g.save(); g.translate(540 + s * dx, -200); g.rotate(s * smoother(k) * .22); g.fillRect(s > 0 ? 0 : -700, 0, 700, 2600); g.restore(); } }
// 拉门从两边合上／拉开：纸是亮的，外面的松枝把影子投在纸上
function shojiWipe(k, glowc = '#f4ecd8', shadow = 0, t = 0) {
  if (k <= 0) return;
  const w = 560 * smoother(k);
  for (const s of [-1, 1]) {
    const x0 = s < 0 ? w - 560 : W - w;
    g.fillStyle = glowc; g.fillRect(x0, 0, 560, H);
    if (shadow) { g.save(); g.beginPath(); g.rect(x0, 0, 560, H); g.clip(); g.globalAlpha = shadow * .22; g.fillStyle = '#4d5a4a';
      for (let i = 0; i < 9; i++) { const bx = (s < 0 ? x0 : x0) + 60 + rnd(i, 81 + s) * 440 + Math.sin(t * .8 + i) * 6, by = 300 + rnd(i, 82 + s) * 900; g.beginPath(); g.ellipse(bx, by, 150 + rnd(i, 83) * 90, 26 + rnd(i, 84) * 16, -.25 + rnd(i, 85) * .3, 0, TAU); g.fill(); }
      g.globalAlpha = shadow * .3; g.lineWidth = 16; g.strokeStyle = '#4d463c'; g.beginPath(); g.moveTo(x0 + (s < 0 ? 560 : 0), 1500); g.quadraticCurveTo(x0 + 280, 900, x0 + (s < 0 ? 40 : 520), 420); g.stroke(); g.restore(); g.globalAlpha = 1; }
    g.fillStyle = '#3a2c22'; for (let i = 0; i <= 4; i++) g.fillRect(x0 + i * 137 - 4, 0, 9, H); for (let j = 0; j <= 9; j++) g.fillRect(x0, 60 + j * 200, 560, 8);
    g.fillRect(x0 + (s < 0 ? 540 : 0), 0, 22, H); g.fillStyle = '#2b2019'; g.fillRect(x0, 1560, 560, 360);
    g.fillStyle = '#3a2c22'; g.fillRect(x0, 1550, 560, 14);
  }
}
const ROOM = {hw: 380, back: 860, top: 265};
function sceneZashiki(t) {
  const u = t - CUT.zashiki;
  CAM.f = 1500; CAM.x = lerp(-26, 22, smoother(ramp(u, 0, 4.3))); CAM.y = 108; CAM.z = lerp(120, 205, ramp(u, 0, 4.3)); CAM.hy = 1000;
  const R = ROOM;
  // 墙、天花、榻榻米
  faceZ(-R.hw, R.hw, 0, R.top, R.back, '#cdbf9f');
  floorY(R.top, -R.hw, R.hw, CAM.z + NEAR, R.back, lg(0, 0, 0, CAM.hy - 300, [[0, '#2e241d'], [1, '#5a4636']]));
  floorY(0, -R.hw, R.hw, CAM.z + NEAR, R.back, '#b9b182');
  for (let x = -285; x <= 285; x += 190) line3([x, .4, CAM.z + 120], [x, .4, R.back], 2.2, '#77805a');
  for (let z = 280; z < R.back; z += 190) line3([-R.hw, .4, z], [R.hw, .4, z], 2.2, '#77805a');
  // 左墙：壁龛里挂着轴、插着花；右墙：纸拉门，白天的光透进来
  wallX(-R.hw, CAM.z + NEAR, R.back, 0, R.top, '#b8aa8a');
  wallX(-R.hw + 1, 520, 800, 0, 232, '#a49673'); wallX(-R.hw + 2, 610, 700, 60, 215, '#efe7d2'); wallX(-R.hw + 3, 625, 685, 95, 180, '#c9cfc4');
  bb(-R.hw + 46, 0, 560, () => { rect(-10, -26, 20, 26, '#4a5a66'); for (let i = 0; i < 5; i++) { g.strokeStyle = '#4e3a2c'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(0, -26); g.quadraticCurveTo(-10 + i * 6, -60, -22 + i * 11, -86 - (i % 2) * 14); g.stroke(); circ(-22 + i * 11, -88 - (i % 2) * 14, 4.5, i % 2 ? '#d9544a' : '#f1e9e2'); } });
  wallX(R.hw, CAM.z + NEAR, R.back, 0, R.top, '#f6efdc');
  for (let z = 240; z <= R.back; z += 62) line3([R.hw - 1, 8, z], [R.hw - 1, 216, z], 2.2, '#4a382b'); for (const y of [8, 60, 112, 164, 216]) line3([R.hw - 1, y, CAM.z + NEAR], [R.hw - 1, y, R.back], 2.2, '#4a382b');
  wallX(R.hw - 1, CAM.z + NEAR, R.back, 216, R.top, '#b8aa8a');
  glow3(R.hw, 120, 560, 420, [255, 246, 224], .22);
  // 金屏风：六扇，一折一折的
  for (let i = 0; i < 6; i++) { const x0 = -228 + i * 76, zz = R.back - 24 - (i % 2 ? 0 : 20), z2 = R.back - 24 - (i % 2 ? 20 : 0); poly3([[x0, 4, zz], [x0 + 76, 4, z2], [x0 + 76, 176, z2], [x0, 176, zz]], i % 2 ? '#cfa43a' : '#e0b84c'); line3([x0, 4, zz], [x0, 176, zz], 2.5, '#2a211b'); }
  line3([-228, 176, R.back - 44], [228, 176, R.back - 24], 3, '#2a211b');
  bb(-40, 40, R.back - 40, () => { g.strokeStyle = 'rgba(90,70,30,.55)'; g.lineWidth = 5; g.beginPath(); g.moveTo(-170, -10); g.quadraticCurveTo(-60, -70, 30, -40); g.quadraticCurveTo(110, -20, 190, -90); g.stroke(); for (let i = 0; i < 8; i++) ell(-150 + i * 44, -52 - Math.sin(i * 1.3) * 26, 30, 11, 'rgba(70,96,62,.5)'); });
  // 弹三味线的地方（坐着的艺伎）
  bb(262, 0, 720, () => { rect(-44, -9, 88, 9, '#7a3540'); shape([[-30, -8], [30, -8], [22, -62], [-22, -62]], '#3d4459'); rect(-22, -52, 44, 12, '#8a6a3a'); circ(0, -78, 12, '#f6efe9'); ell(0, -92, 11, 7, '#26211f'); ell(-11, -80, 5, 8, '#26211f'); ell(11, -80, 5, 8, '#26211f');
    g.save(); g.translate(-4, -40); g.rotate(-.62); rect(-2.2, -78, 4.4, 84, '#5a3d26'); g.restore(); rect(-2, -48, 26, 24, '#efe6d2'); g.save(); g.translate(20, -40); g.rotate(Math.sin(t * 7.4) * .28); rect(-2, -4, 20, 5, '#e9dfc9'); g.restore(); });
  bb(-300, 0, 760, () => { rect(-16, -68, 32, 60, '#fff1cf'); rect(-18, -72, 36, 5, '#3a2c24'); rect(-18, -10, 36, 6, '#3a2c24'); glowAt([255, 214, 150], .5, 0, -38, 110); });
  // 两位艺伎拿着扇子跳舞
  for (const [s, kim, obi, sd] of [[-1, '#e6c35a', '#b23a32', 1], [1, '#9fc3d6', '#7a3550', 2]]) { const ph = t * TAU / 3.6; bb(s * (78 - 22 * Math.sin(ph)), 0, 610 + s * 26 * Math.cos(ph), () => geiko(t, {view: 'f', kim, obi, seed: sd, sway: 1, fan: 1, turn: .5 + .5 * Math.sin(ph + sd)})); }
  // 侧面坐着的客人和他的膳（漆盘上的午餐）
  bb(-250, 0, 450, () => { rect(-34, -14, 68, 4, '#7a1f1c'); rect(-28, -10, 6, 10, '#2a1513'); rect(22, -10, 6, 10, '#2a1513'); ell(-14, -17, 11, 5, '#2a1513'); ell(12, -17, 9, 4, '#e9e2d0'); rect(-3, -22, 7, 6, '#efe9da'); });
  bb(-312, 0, 470, () => { const clap = Math.sin(t * 9) > .2; person(t, {view: 's', dir: 1, sit: 1, seed: 31, breathe: 0, arm: .28 + (clap ? .03 : 0), hat: false}); });
  // 前景：两位客人的背影，一位举起手机在拍
  const ph = smoother(ramp(u, .9, 1.5));
  bb(-172, 0, CAM.z + 300, () => { person(t, {view: 'b', sit: 1, seed: 33, breathe: 0, hat: false, coat: '#3b4050', acc: '#c8553d'}); });
  bb(178, 0, CAM.z + 310, () => { person(t, {view: 'b', sit: 1, seed: 36, breathe: 0, hat: false, coat: '#454a58', acc: '#d9a441', arm: ph * .86}); if (ph > .5) { g.globalAlpha = (ph - .5) * 2; rect(30, -168, 22, 36, '#1c1f28'); rect(32, -166, 18, 32, '#d8c79a'); g.globalAlpha = 1; } });
  norenPart(ramp(u, 0, .55));
  shojiWipe(ramp(u, 3.65, 4.25), '#f4ecd8', ramp(u, 3.9, 4.3), t);
}
