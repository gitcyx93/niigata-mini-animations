// ======== 导演：每场戏的时间、镜头和换场 ========
// 各场开始的时刻。换场的遮挡（巴士、暖帘、拉门……）跨在两场之间
const CUT = {alley: 4.9, zashiki: 9.3, saito: 13.6, kura: 18.9, bandai: 24.3, izakaya: 29.0, night: 34.7};
const BUS0 = -100, BUSGO = 3.0, BUSA = 520;
const busXat = u => BUS0 + (u > BUSGO ? .5 * BUSA * (u - BUSGO) * (u - BUSGO) : 0);
function sceneNaebaMorning(t) {
  const u = t, bx = busXat(u), dolly = smoother(ramp(u, 3.3, 4.75));
  CAM.f = 1500; CAM.z = 1300 * dolly; CAM.y = lerp(150, 190, dolly); CAM.x = lerp(0, bx - 150, smoother(ramp(u, 3.3, 4.5)));
  CAM.hy = lerp(1200, 960, dolly) + 620 * (1 - smoother(ramp(u, -.2, 1.25)));
  const doorX = BUS0 - 575 + 1043, pz = NAEBA.busZ - 70;
  naeba(t, u, false, bx, {door: 1 - smoother(ramp(u, 2.55, 2.9)), beams: 0, after: () => {
    // 三位客人走向车门上车；酒店的人在车门边挥手、鞠躬送行
    for (let i = 0; i < 3; i++) { const arrive = 1.0 + i * .62, x = doorX - 20 - Math.max(0, arrive - u) * 118, inn = ramp(u, arrive, arrive + .32); if (inn >= 1) continue;
      bb(x, inn * 34, pz + inn * 60, () => { g.globalAlpha = 1 - inn; person(t, {view: 's', dir: 1, walk: u < arrive, seed: 3 + i * 5, bag: i === 1}); g.globalAlpha = 1; }); }
    const bow = smoother(ramp(u, 3.0, 3.4)) * (1 - smoother(ramp(u, 3.9, 4.3)));
    bb(doorX + 190, 0, pz + 10, () => { g.translate(0, -88); g.rotate(-bow * .5); g.translate(0, 88); person(t, {view: 'b', seed: 40, coat: '#2f3a55', acc: '#e8e4da', hat: false, arm: u > 1.6 && u < 3.0 ? .75 + .22 * Math.sin(t * 9) : 0}); });
  }});
  snowfall(t, .8);
}
function bloom(a, c = [255, 250, 240]) { if (a > 0) { g.fillStyle = css(c, clamp(a)); g.fillRect(0, 0, W, H); } }

function render(t) {
  t = ((t % T) + T) % T; let DIP = 0; if (typeof SAMPLE !== 'undefined') { const tau = t % 14.2; DIP = Math.max(1 - ramp(tau, 0, .35), ramp(tau, 7.35, 7.7) * (1 - ramp(tau, 7.7, 8.05)), ramp(tau, 13.85, 14.2)); t = tau < 7.7 ? 5.5 + tau : CUT.izakaya + tau - 7.7; }
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.fillStyle = '#0b1224'; g.fillRect(0, 0, W, H);
  if (t < CUT.alley) sceneNaebaMorning(t);
  else if (t < CUT.zashiki) sceneAlley(t);
  else if (t < CUT.saito) sceneZashiki(t);
  else if (t < CUT.kura) sceneSaito(t);
  else if (t < CUT.bandai) sceneKura(t);
  else if (t < CUT.izakaya) sceneBandai(t);
  else if (t < CUT.night) sceneIzakaya(t);
  else sceneNaebaNight(t);
  if (DIP > 0) { g.fillStyle = `rgba(11,13,20,${DIP})`; g.fillRect(0, 0, W, H); }
  // 文字层
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
  g.drawImage(verticalSprite('bottomv', [[0, [4, 6, 16, 0]], [1, [4, 6, 16, 120]]]), 0, H - 260, W, 260);
  g.drawImage(verticalSprite('topscrim204', [[0, [1, 3, 12, 204]], [1, [1, 3, 12, 0]]]), 0, 0, W, 600);
  drawTourTitle(t);
  TEXT_WINDOWS.forEach(([a, b], i) => { drawCaption(scene(t, a, b), CAPTIONS[i]); const hw = HEAD_WINDOWS[i]; headline(scene(t, hw[0], hw[1]), ...(HEADLINES[i] || [])); });
}
// 字幕和大字出现的时间
const TEXT_WINDOWS = [[.5, 4.4], [5.4, 13.2], [14.0, 18.2], [19.6, 23.8], [24.8, 28.6], [29.5, 34.2], [35.2, 39.4]];
const HEAD_WINDOWS = [[1.3, 4.2], [9.9, 13.0], [14.3, 17.6], [20.2, 23.6], [25.2, 28.4], [29.9, 34.0], [35.8, 39.2]];
boot(render);
