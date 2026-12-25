// ======== 水：倒影、天色、涟漪。只有「材质」改 ========
// 为什么这么画：静水里的倒影在物体脚下是清楚的，离物体越远越散，而且主要是上下散（水面极小的起伏把同一点的像拉成一条竖线）。
// 所以每样东西的倒影都以它自己的水线为轴，按 1 ± spread 上下缩放画很多遍再平均：贴着水线的地方几遍重合，越远错得越开。不用斜率去切它，就不会碎。
// 用法（一场只用一次）：
//   beginMirror(水线, extra)                               把已经画好的水面以上翻下来当天光；extra 照常正着画，只改水里看到的天光（例如把山压暗一档）
//   reflect(x0, x1, 顶, 水线, draw, {spread, a})           draw 照常正着画那样东西；这里把它翻下去、化开。远的先画，近的后画
//   endMirror(水线, t, L, {...})                           合成，贴回画面，之后画水上的东西
//     deep 看进水里的颜色；rk [脚下, 远处] 映天多少；tint 倒影沉下去的颜色（乘上去的）；haze 远处泛亮的颜色，hazeA 多少、hazeL 往近处伸多长
//     sources 涟漪源；glint [x, 半宽, 多少] 低太阳的光路，gold 它的颜色；fuzz 天光横着糊多少；clear 0–1：水清，留出透明，让下面先画好的池底透上来
//   seat(x, y, 半宽, a)                                    东西坐进水里的那一圈暗，在画它之前调用
// 水是静的：倒影只有很缓、很宽的左右摆，幅度两三个像素；另有两道极淡的宽亮带。频率都是整数圈 / T，首尾接得上。
// 尺度：离水平线 s 像素的一行，距离 Z = 60000 / (s + 30)。涟漪：每个源头发出两种波长的波包，按各自的群速度往外走。
const SWELL_PX = 1.2;
const swell = (x, y, t) => SWELL_PX * (Math.sin(TAU * (t * 33 / T + x * .0021 + y * .004)) + .6 * Math.sin(TAU * (t * 43 / T - x * .0034 + y * .006)));   // 浮着的东西跟着长波升降的那一点点
const WS = .5;                                     // 倒影本来就是软的，半分辨率足够
const wcv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const mirror = wcv(W * WS, H * WS), skyM = wcv(W / 4, H / 4), rfA = wcv(W * WS + 8, H * WS + 8), rfB = wcv(W * WS + 8, H * WS + 8), glc = wcv(W * WS, H * WS);
const NSRC = 12;
const WATER = (() => {
  const gl = glc.getContext('webgl', {preserveDrawingBuffer: true, antialias: false, premultipliedAlpha: true}); if (!gl) return null;
  const vs = 'attribute vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }';
  const fs = `precision highp float;
uniform sampler2D uSky, uObj; uniform float uHazeL, uT, uY0, uClear, uHazeA; uniform vec3 uDeep, uTint, uHaze, uGold, uGl; uniform vec2 uRk, uFz; uniform vec4 uSrc[${NSRC}]; uniform int uN;
const float W = 1080., H = 1920., F = 60000., TAU = 6.2831853, G = 173.;
vec2 plane(vec2 p) { float Z = F / (max(p.y - uY0, 0.) + 30.); return vec2((p.x - 540.) * Z / 900., Z); }
float hash(vec2 p) { p = fract(p * vec2(.1031, .1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + 1.), f.x), f.y); }
float turn(float n, float ph) { return sin(TAU * (uT * n / ${T}. + ph)); }
void main() {
  vec2 p = vec2(gl_FragCoord.x / ${WS}, H - gl_FragCoord.y / ${WS});
  float s = p.y - uY0; if (s < 0.) { gl_FragColor = vec4(0.); return; }
  float v = s / (H - uY0), near = sqrt(v), lg = log(s + 40.);
  // 很缓的摆：越近波越长、摆得越开
  vec2 off = vec2((.8 + 1.7 * near) * (turn(7., lg * 5.1 + p.x * .0006) + .6 * turn(11., -lg * 8.3 + p.x * .0011)), (.6 + 2.2 * near) * turn(5., lg * 2.3 + p.x * .0013));
  float lit = 0.;
  if (uN > 0) { vec2 P = plane(p); float pxv = (s + 30.) * (s + 30.) / F; vec2 sl = vec2(0.);
    for (int i = 0; i < ${NSRC}; i++) { if (i >= uN) break; vec4 S = uSrc[i]; vec2 d = P - plane(S.xy); float r = length(d) + .001; if (r > 9. + 7. * S.z) continue; float acc = 0.;
#define RING(lam, a) { float k = TAU / lam, om = sqrt(G * k), u = (r - .5 * om / k * S.z) / (1.5 * lam); acc += a * exp(-u * u) * cos(k * r - om * S.z) * clamp((lam * pxv - 9.) / 10., 0., 1.); }
      RING(6., .8) RING(11., 1.)
      sl += S.w * exp(-S.z / 1.8) / sqrt(1. + r * .3) * acc * d / r; }
    off += clamp(vec2(sl.x * 60., sl.y * 110.), -7., 7.); lit = clamp(sl.y * 1.3, -.09, .09); }
  vec2 q = p + off;
  vec3 R = vec3(0.); float ww = 0.;                                  // 天光和远山：上下、左右都化开
  for (int j = -4; j <= 4; j++) { float f = float(j), w = 1. - abs(f) / 5.5; vec2 c = vec2(q.x + (mod(f * 3. + 12., 9.) - 4.) * uFz.x * (.3 + v), uY0 + max(2., s * (1. + f * uFz.y) + off.y + f * 2.5)); c.y = min(c.y, 2. * uY0 - 3.); R += w * texture2D(uSky, c / vec2(W, H)).rgb; ww += w; }
  R /= ww;
  float far = exp(-s / uHazeL), rk = mix(uRk.y, uRk.x, pow(v, .55));
  R = mix(R, uHaze, uHazeA * far);                                   // 远处贴着看，分不清一道道水，只剩一片泛亮的天色
  vec3 col = mix(uDeep, R, rk);
  float fine = noise(vec2(p.x * .012 + 3. * turn(1., 0.), lg * 34.)) - .5; col *= 1. + .11 * fine * exp(-s / 60.) * smoothstep(4., 24., s);      // 只有远处有细密的横纹
  float b1 = v - .30 - .012 * sin(p.x * .0042 + 1.) - .01 * turn(1., .1), b2 = v - .66 - .02 * sin(p.x * .0031 + 4.) - .014 * turn(1., .6);      // 两道很宽、极淡的亮带
  float lane = exp(-b1 * b1 / .0011) * smoothstep(1250., 300., p.x) * (.8 + .2 * turn(2., .3)) + .8 * exp(-b2 * b2 / .0028) * smoothstep(-150., 900., p.x) * (.8 + .2 * turn(2., .8));
  col += (uHaze - col) * .12 * lane;
  col += lit * uHaze;
  vec4 o = texture2D(uObj, q / vec2(W, H)); vec3 oc = o.a > .003 ? o.rgb / o.a : vec3(0.);
  float ok = mix(1., .74, near); col = mix(col, mix(uDeep, oc * uTint, ok), o.a);
  float g = 0.;
  if (uGl.z > 0.) { float x = (p.x - uGl.x) / (uGl.y * (.55 + .9 * v)), m = exp(-x * x), z = lg * 26.;      // 低太阳：远处连成一片，越近越断成细长的碎光
    float n = noise(vec2(p.x * mix(.03, .012, near) + 2.2 * turn(3., floor(z) * .37), z)) * .62 + noise(vec2(p.x * .007 + 9., z * .43 + turn(2., .2))) * .38;
    float th = mix(.3, .56, clamp(near * 1.25, 0., 1.)) + .17 * (1. - m); g = uGl.z * m * (1. - o.a * .75) * (smoothstep(th, th + .13, n) * mix(.75, .5, v) + .22 * (1. - near)); }
  col = mix(col, uGold, clamp(g, 0., 1.));
  col += (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) - .5) / 220.;                       // 打散 8 位颜色的台阶
  if (uClear > 0.) {                                                // 清水：只留映上去的那一层，池底从下面透上来；灯影是加上去的光
    vec3 on = R * rk * (1. - .5 * o.a) + o.rgb * uTint * .8 + max(lit, 0.) * uHaze; float A = clamp(max(rk, max(on.r, max(on.g, on.b))), 0., 1.);
    gl_FragColor = vec4(min(on, vec3(A)), A); return; }
  gl_FragColor = vec4(clamp(col, 0., 1.), 1.);
}`;
  const sh = (type, code) => { const o = gl.createShader(type); gl.shaderSource(o, code); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); return o; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.bindAttribLocation(pr, 0, 'a'); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(pr));
  gl.useProgram(pr); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const tex = [0, 1].map(i => { const x = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, x); [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v)); return x; });
  const u = {}; for (const n of ['Sky', 'Obj', 'T', 'Y0', 'Clear', 'HazeA', 'HazeL', 'Deep', 'Tint', 'Haze', 'Gold', 'Gl', 'Rk', 'Fz', 'Src', 'N']) u[n] = gl.getUniformLocation(pr, 'u' + n);
  gl.uniform1i(u.Sky, 0); gl.uniform1i(u.Obj, 1);
  const put = (i, c) => { gl.activeTexture(gl.TEXTURE0 + i); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); };
  return {gl, u, put};
})();
let TGT = null;                                    // 这一场正画在哪张画布上（溶接时第二场画在缓冲里）
// 只擦要用的那一块，四边多擦 12 像素：缩放取样会碰到边外面，留着上一样东西的残影，同一帧就会差一点
const wreset = (c, w, h) => { const m = c.getContext('2d'); m.setTransform(1, 0, 0, 1, 0, 0); m.globalAlpha = 1; m.globalCompositeOperation = 'source-over'; m.lineCap = 'butt'; m.lineJoin = 'miter'; m.imageSmoothingEnabled = true; m.imageSmoothingQuality = 'high'; m.clearRect(0, 0, w ? w + 12 : c.width, h ? h + 12 : c.height); return m; };
function beginMirror(y0, extra) {
  const k = skyM.width / W, h = Math.min(y0, H - y0 + 420), m = wreset(skyM); m.setTransform(k, 0, 0, -k, 0, 2 * y0 * k); m.drawImage(TGT.canvas, 0, y0 - h, W, h, 0, y0 - h, W, h); if (extra) { g = m; g.save(); extra(); g.restore(); }
  g = wreset(mirror); g.setTransform(WS, 0, 0, WS, 0, 0);
}
// 把一样东西翻到它的水线下面。x0–x1、top–yw 是它在画面上占的地方；spread 越大散得越开
function reflect(x0, x1, top, yw, draw, o = {}) {
  const {spread = .16, a = 1} = o, M = g, m = 6; x0 = Math.max(-40, x0 - m); x1 = Math.min(W + 40, x1 + m);
  top = Math.max(top - m, yw - (H - yw) / (1 - spread) - 4); if (x1 <= x0 || top >= yw || a <= .01 || yw >= H) return;
  const k = WS * Math.min(1, (rfA.width - 4) / ((x1 - x0) * WS), (rfA.height - 4) / ((yw - top) * WS), Math.sqrt(4e4 / ((x1 - x0) * (yw - top) * WS * WS))), w = Math.ceil((x1 - x0) * k), h = Math.ceil((yw - top) * k);
  g = wreset(rfA, w + 2, h + 2); g.save(); g.beginPath(); g.rect(0, 0, w, h); g.clip(); g.setTransform(k, 0, 0, k, -x0 * k, h - yw * k); draw(); g.restore();
  const hb = Math.ceil(h * (1 + spread)) + 2, B = wreset(rfB, w + 2, hb); B.globalCompositeOperation = 'lighter'; B.imageSmoothingQuality = 'low';
  const NRF = Math.round(clamp(h * spread * 2 / 4.5, 5, 23)), step = NRF > 9 ? 4 : 2;      // 遍数跟着散开的距离走，隔得太开会看出一层层的重影
  let sum = 0; for (let i = 0; i < NRF; i++) sum += 1 - .7 * Math.abs(i / (NRF - 1) * 2 - 1);
  for (let i = 0; i < NRF; i++) { const f = i / (NRF - 1) * 2 - 1, c = 1 + f * spread; B.globalAlpha = (1 - .7 * Math.abs(f)) / sum; B.setTransform(1, 0, 0, -c, ((i * step) % NRF / (NRF - 1) - .5) * spread * 10 * k, h * c); B.drawImage(rfA, 0, 0, w, h, 0, 0, w, h); }
  g = M; g.save(); g.globalAlpha = a; g.imageSmoothingQuality = 'low'; g.drawImage(rfB, 0, 0, w, hb, x0, yw, w / k, hb / k); g.restore();
}
function endMirror(y0, t, L, o) {
  g = TGT; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'medium';
  if (!WATER) { g.drawImage(mirror, 0, y0 * WS, W * WS, (H - y0) * WS, 0, y0, W, H - y0); return; }
  const {gl, u, put} = WATER, src = new Float32Array(NSRC * 4), c3 = c => c.map(v => v / 255), on = (o.sources || []).map(s => ({s, age: since(t, s.t0)})).filter(e => e.age >= 0 && e.age < 5).sort((a, b) => b.s.a * Math.exp(-b.age / 1.8) - a.s.a * Math.exp(-a.age / 1.8)).slice(0, NSRC);
  on.forEach((e, i) => src.set([e.s.x, e.s.y, e.age, e.s.a * clamp((5 - e.age) / 1.5)], i * 4));
  put(0, skyM); put(1, mirror); const hh = Math.ceil((H - y0) * WS); gl.viewport(0, 0, W * WS, H * WS); gl.disable(gl.SCISSOR_TEST); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.SCISSOR_TEST); gl.scissor(0, 0, W * WS, hh);
  gl.uniform1f(u.T, t); gl.uniform1f(u.Y0, y0); gl.uniform1f(u.Clear, o.clear || 0); gl.uniform1f(u.HazeA, o.hazeA ?? .5); gl.uniform1f(u.HazeL, o.hazeL || 95); gl.uniform3fv(u.Deep, c3(o.deep)); gl.uniform3fv(u.Tint, c3(o.tint || [205, 218, 240])); gl.uniform3fv(u.Haze, c3(o.haze || mix3(L.mid, L.low, .5)));
  gl.uniform3fv(u.Gold, c3(o.gold || WHITE3)); gl.uniform3fv(u.Gl, o.glint || [0, 1, 0]); gl.uniform2fv(u.Rk, o.rk); gl.uniform2fv(u.Fz, o.fuzz || [5, .05]); gl.uniform4fv(u.Src, src); gl.uniform1i(u.N, on.length);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  g.drawImage(glc, 0, y0 * WS, W * WS, (H - y0) * WS, 0, y0, W, H - y0);
}
// 坐进水里：贴着水线一圈暗，前沿一线反光
function seat(x, y, w, a = .4, rgb = [18, 28, 58]) { glowAt(rgb, a, x, y + w * .035, w * 1.12, Math.max(1.5, w * .1), 1.2); }
