// ======== 居酒屋（透视版）：从门口走进去，推到桌边 ========
function sceneIzakaya(t) {
  const u = t - CUT.izakaya, kp = kpAt(t), warm = .9 + .1 * Math.sin(t * 2.3), R = {hw: 330, back: 780, top: 255};
  CAM.f = 1500; CAM.x = lerp(40, 0, smoother(ramp(u, 0, 3))); CAM.y = lerp(132, 112, smoother(ramp(u, 0, 4))); CAM.z = lerp(-240, 130, smoother(ramp(u, -.3, 5.2))); CAM.hy = lerp(930, 1010, smoother(ramp(u, 0, 4)));
  const zn = CAM.z + NEAR;
  faceZ(-R.hw, R.hw, 0, R.top, R.back, lg(0, CAM.hy - 330, 0, CAM.hy + 200, [[0, '#3a2416'], [1, '#6a4326']]));
  floorY(R.top, -R.hw, R.hw, zn, R.back, '#24160f'); floorY(0, -R.hw, R.hw, zn, R.back, '#4a3020');
  for (let z = 100; z < R.back; z += 90) line3([-R.hw, .4, z], [R.hw, .4, z], 1.4, 'rgba(30,18,10,.5)');
  wallX(-R.hw, zn, R.back, 0, R.top, '#55361f'); wallX(R.hw, zn, R.back, 0, R.top, '#55361f');
  // 左墙的菜单条；右墙的窗，外面是夜里的雪
  for (let i = 0; i < 9; i++) { const z = 180 + i * 62; wallX(-R.hw + 1, z, z + 44, 120, 205, '#efe6d0'); wallX(-R.hw + 2, z + 14, z + 30, 135, 190, 'rgba(60,44,30,.55)'); }
  wallX(R.hw - 1, 250, 520, 95, 200, '#16203c'); for (let k = 0; k <= 3; k++) line3([R.hw - 2, 95, 250 + k * 90], [R.hw - 2, 200, 250 + k * 90], 3, '#2a1a10'); line3([R.hw - 2, 148, 250], [R.hw - 2, 148, 520], 3, '#2a1a10');
  // 里面的酒瓶架、柜台、师傅
  for (const y of [150, 195]) { faceZ(20, 310, y - 3, y, R.back - 2, '#24160f'); for (let i = 0; i < 9; i++) bb(40 + i * 31, y, R.back - 4, () => { const c = ['#3d5a3a', '#5a3a22', '#2f4a6a', '#6a5a2a', '#e8e2d2'][(i * 3 + y) % 5]; fR(-6, -26, 12, 26, c); fR(-2.4, -35, 4.8, 10, c); fR(-5, -19, 10, 9, '#efe6d0'); }); }
  for (let i = 0; i < 5; i++) bb(-290 + i * 52, 0, R.back - 3, () => { fR(-18, -210, 36, 62, '#efe6d0'); for (let j = 0; j < 3; j++) fR(-6, -200 + j * 17, 12, 11, 'rgba(60,44,30,.55)'); });
  bb(-120, 0, 720, () => { g.translate(0, -100); fP([[-27, 0], [-25, -52, -10, -58], [10, -58], [25, -52, 27, 0]], '#efeae0'); fP([[-10, -58], [10, -58], [0, -44]], '#d6b59c'); fC(0, -72, 12.5, '#d6b59c'); fP([[-12.5, -74], [-12, -86, 0, -86], [12, -86, 12.5, -74]], '#2b2624'); fR(-13, -80, 26, 5, '#f3f0e8'); fP([[22, -48], [38, -30, 30 + Math.sin(t * 5) * 3, -12]], '#e6e0d4', 1, 10); });
  bb(-30, 104, 700, () => fSteam(t, 0, 0, 120, 34, 9, .34 * warm, 3));
  faceZ(-R.hw, R.hw, 0, 100, 660, '#4a2f1c'); floorY(100, -R.hw, R.hw, 660, 700, '#8a5a34'); faceZ(-R.hw, R.hw, 96, 100, 660, '#a87242');
  bb(60, 100, 680, () => { fR(-30, -8, 60, 8, '#2b2422'); for (let i = 0; i < 5; i++) fR(-26 + i * 11, -12, 8, 4, ['#c8402c', '#e9e2d0', '#7fae6a', '#e0a05a', '#e9e2d0'][i]); });
  // 红灯笼两排
  for (const z of [600, 330]) for (let i = 0; i < 4; i++) { const x = -225 + i * 150; if (z - CAM.z < 60) continue; bb(x, R.top, z, () => { const sw = Math.sin(t * 1.2 + i + z) * 1.2; fR(-.5, 0, 1, 12, '#1c120c'); fE(sw, 30, 13, 16, '#c8402c'); fE(sw, 30, 7.5, 16, '#d9523a'); fR(-7 + sw, 13, 14, 2.6, '#1c120c'); fR(-6 + sw, 45, 12, 2.6, '#1c120c'); }); glow3(x, R.top - 30, z, 50, [255, 140, 80], .5 * warm); }
  // 桌子：对面两位、桌上的锅和菜、近处两位
  const TZ = 440, TY = 72;
  glow3(0, 150, TZ, 190, [255, 196, 120], .5 * warm);
  for (const [x, s, sd] of [[-58, 1, 4], [58, -1, 6]]) bb(x, 44, TZ + 62, () => { if (s < 0) g.scale(-1, 1); guestFig(t, {view: 'f', seed: sd, raise: kp.raise * (.78 + kp.drink * .16), hold: r => { g.rotate(-.5 * r + kp.drink); g.translate(0, 2); mugFig(15, .8 - kp.drink * .25); }}); });
  floorY(TY, -112, 112, TZ - 52, TZ + 52, '#8a5a34'); faceZ(-112, 112, TY - 5, TY, TZ - 52, '#a87242'); for (const x of [-100, 100]) faceZ(x - 5, x + 5, 0, TY - 5, TZ - 48, '#5a3a22');
  bb(0, TY, TZ, () => { fR(-12, -3, 24, 5, '#3a3c44'); nabeFig(t); fSteam(t, 0, -14, 95, 22, 11, .42 * warm, 5); });
  bb(-62, TY, TZ - 8, () => { fE(0, -2, 20, 5, '#e9e4d8'); for (let i = 0; i < 5; i++) fE(-10 + i * 5, -4, 3.6, 1.8, i % 2 ? '#e0705a' : '#f0b8a8', .3); });
  bb(64, TY, TZ - 4, () => { fE(0, -2, 13, 4, '#34506a'); for (let i = 0; i < 8; i++) fE(-7 + (i % 4) * 4.8, -4 - Math.floor(i / 4) * 2, 3, 1.4, '#7fae6a', i); });
  bb(30, TY, TZ - 30, () => { fP([[-4, 0], [-5.5, -9, -2.5, -15], [2.5, -15], [5.5, -9, 4, 0]], '#e9e4d8'); fR(-2.2, -18, 4.4, 4, '#e9e4d8'); });
  for (const [x, s, sd] of [[-64, 1, 8], [64, -1, 11]]) bb(x, 44, TZ - 70, () => { if (s < 0) g.scale(-1, 1); guestFig(t, {seed: sd, raise: kp.raise * .8, hold: r => { g.rotate(.45 * r); mugFig(15, .8); }}); });
  if (kp.clink > 0) glow3(0, 122, TZ, 30, [255, 240, 200], .5 * kp.clink);
  // 门口的暖帘从镜头前分开
  norenPart(ramp(u, 0, .6));
}
