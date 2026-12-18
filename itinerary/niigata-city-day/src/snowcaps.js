function snowCaps(src, maxTh) {
  const w = src.width, h = src.height, a = src.getContext('2d').getImageData(0, 0, w, h).data;
  const on = (x, y) => a[(y * w + x) * 4 + 3] > 127;
  const edge = new Uint8Array(w * h), th = new Float32Array(w * h);
  for (let y = 1; y < h; y++) for (let x = 0; x < w; x++) if (on(x, y) && !on(x, y - 1)) edge[y * w + x] = 1;
  const near = (x, y) => edge[y * w + x] ? y : edge[(y - 1) * w + x] ? y - 1 : edge[(y + 1) * w + x] ? y + 1 : -1;
  // 1) 每个上沿点有多「平」：左右 ±10 像素里有多少点也在同一高度附近
  for (let y = 2; y < h - 1; y++) for (let x = 10; x < w - 10; x++) {
    if (!edge[y * w + x]) continue;
    let n = 0; for (let dx = -10; dx <= 10; dx++) if (near(x + dx, y) >= 0) n++;
    th[y * w + x] = maxTh * clamp((n - 9) / 10);
  }
  // 2) 沿着上沿左右平滑，雪檐两头圆圆地收掉，中间略有起伏
  const out = document.createElement('canvas'); out.width = w; out.height = h;
  const o = out.getContext('2d'), img = o.createImageData(w, h), d = img.data;
  for (let y = 2; y < h - 1; y++) for (let x = 10; x < w - 10; x++) {
    if (!edge[y * w + x]) continue;
    let sum = 0, cnt = 0;
    for (let dx = -5; dx <= 5; dx++) { const yy = near(x + dx, y); sum += yy >= 0 ? th[yy * w + x + dx] : 0; cnt++; }
    const t0 = sum / cnt * (.85 + .15 * Math.sin(x * .21) * Math.sin(x * .07));
    if (t0 < .5) continue;
    for (let k = -1; k < Math.ceil(t0); k++) {                  // 往上堆 t0 个像素（多盖住字的上沿一个像素）
      const yy = y - 1 - k; if (yy < 0) break;
      const j = (yy * w + x) * 4, f = clamp(t0 - k), shade = clamp((k + 1) / Math.max(1, t0));
      d[j] = Math.round(196 + 54 * shade); d[j + 1] = Math.round(210 + 42 * shade); d[j + 2] = Math.round(234 + 21 * shade);
      d[j + 3] = Math.max(d[j + 3], Math.round(255 * f));
    }
  }
  o.putImageData(img, 0, 0);
  return out;
}
