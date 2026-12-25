// FONTS: Source Han Sans SC|Sora|LXGW WenKai
const ttl = document.createElement('canvas'); ttl.width = ttl.height = 1; ttl.y0 = 0;
function prepTitle() {} function drawTitle() {}
const flat = document.createElement('canvas'); flat.width = W; flat.height = 700;
// 平铺在水面上：先正着画，再一行行贴，远窄近宽
function lay(y0, y1, k0, k1, cx, fn) { const keep = g, b = flat.getContext('2d'); b.clearRect(0, 0, W, 700); g = b; fn(); g = keep; g.globalAlpha = .94;
  for (let y = y0; y < y1; y++) { const u = (y - y0) / (y1 - y0), k = lerp(k0, k1, u), v = u * k0 / lerp(k1, k0, u) ; const sy = 700 * (u * (k1 + k0) / 2 / lerp(k1, k0, 1 - u) > 1 ? 1 : u); g.drawImage(flat, 0, Math.min(698, sy), W, 1.6, cx - cx * k, y, W * k, 1.6); } g.globalAlpha = 1; }
const K = (s, x, y, z, c = WHITE, wt = 700) => text(s, x, y, z, c, wt, 'left', 2);
const M = (s, y, z, x = 0) => { g.font = `700 ${z}px "LXGW WenKai"`; g.fillStyle = WHITE; g.fillText(s, x, y); };
function drawText(t) {
  if (t < 2.6) lay(1290, 1640, .72, 1, 540, () => { g.save(); g.scale(1, 2.1); M('冬日新潟', 262, 226, 86); g.restore(); });
  else if (t < 8) lay(1290, 1620, .78, 1, 540, () => { g.save(); g.scale(1, 1.8); K('约', 90, 230, 60, WHITE, 600); K('5,000', 160, 230, 250); g.restore(); g.save(); g.scale(1, 1.8); K('只白鸟，11 月下旬最多', 90, 340, 60, WHITE, 600); g.restore(); });
  else if (t < 24) { K('喂食 9、11、15 点', 86, 1326, 50); K('一份 100 日元', 640, 1326, 46, TYPE.gold); }
  else lay(1530, 1800, .86, 1, 200, () => { g.save(); g.scale(1, 2.1); K('三杯清酒', 60, 130, 140); K('月冈温泉试饮 500 日元', 64, 260, 60, WHITE, 600); g.restore(); });
}
