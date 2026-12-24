// ======== 字、车票、章。只有「字」这一位改。文字内容在 trip.js，时刻在 plan.js ========
// 占位：签名已定
function drawType(t) {
  const i = sceneAt(t); text('NIIGATA', 80, 262, 26, TYPE.accent, 500, 'left', 8); text(PLACES[i], 290, 262, 26, NARRATION, 400, 'left', 4);
  if (TITLE.some(([a, b]) => t >= a && t <= b)) text(TITLE_TEXT, 80, 404, 112, '#eef2f8', 800, 'left', 6);
  TICKET.forEach(([a, b], k) => { if (t < a || t > b) return; g.fillStyle = '#efe7d6'; g.fillRect(88, 1390, 820, 230); text(CARDS[k][1], 290, 1480, 54, '#1b2030', 600); });
}
