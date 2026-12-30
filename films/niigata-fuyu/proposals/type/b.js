// FONTS: Source Han Sans SC|Sora|Source Han Serif SC
const V = (s, x, y, size, color, wt, gap = 0) => { g.font = `${wt} ${size}px "Source Han Serif SC"`; g.textAlign = 'center'; g.fillStyle = color; [...s].forEach((c, i) => c !== ' ' && g.fillText(c, x, y + size * .88 + i * (size + gap))); g.textAlign = 'left'; };
const ttl = document.createElement('canvas'); ttl.width = ttl.height = 1; ttl.y0 = 0;
function prepTitle() {} function drawTitle() {}
function drawText(t) {
  if (t < 2.6) V('冬日新潟', 186, 176, 188, WHITE, 700, 14);
  else if (t < 8) { V('约五千只白鸟', 956, 176, 72, WHITE, 700, 4); V('瓢湖', 840, 176, 50, WHITE, 600, 8); V('十一月下旬最多', 768, 176, 40, WHITE, 500, 8); }
  else if (t < 24) { V('九点', 520, 176, 76, WHITE, 700, 10); V('十一点', 400, 176, 76, WHITE, 700, 10); V('十五点', 280, 176, 76, WHITE, 700, 10); V('白鸟大叔喂食', 640, 176, 50, WHITE, 600, 8); V('鸟食一百日元', 160, 176, 40, WHITE, 500, 8); }
  else { V('喝三杯清酒', 240, 176, 76, WHITE, 700, 10); V('月冈温泉', 356, 176, 50, WHITE, 600, 8); V('试饮五百日元', 130, 176, 40, WHITE, 500, 8); }
}
