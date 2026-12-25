// ======== 水：倒影、细浪、涟漪。只有「材质」改 ========
// 做法：先把水面以上的东西画好，翻下去得到一张「理想镜面」（mirror），白鸟和标题各自按自己的水线翻进同一张图；
// 然后着色器对水面上每一点算出此刻的斜率，按斜率偏移去取镜面里的颜色。看到的晃动全部来自倒影被折弯，没有另外画的波纹。
// 尺度：画面上离水平线 s 像素的一行，距离 Z = 60000 / (s + 30)；1 米 ≈ 17.7 个单位（按白鸟身长 1.5 米定的）。
// 水是静的。微风的细浪：5 组平面波，波长 0.17–1.2 米、斜率不到百分之一，角频率取深水色散关系 ω² = gk 最接近的、能整除 T 的值。
// 涟漪：每个源头（白鸟的一脚、触水的一下）发出三种波长的波包，各按自己的群速度 ½·√(gλ/2π) 往外走（约 0.2–0.4 米/秒），长波在前。
const SWELL_PX = 1.2;
const swell = (x, y, t) => SWELL_PX * (Math.sin(TAU * (t * 33 / T + x * .0021 + y * .004)) + .6 * Math.sin(TAU * (t * 43 / T - x * .0034 + y * .006)));   // 浮着的东西跟着长波升降的那一点点
// 镜面和水面按全分辨率算：成品是逐帧渲染成视频的，不用迁就实时播放的帧率。?half 可以切到一半分辨率，在慢的机器上预览用
const WS = params.has('half') ? .5 : 1;
const mirror = document.createElement('canvas'); mirror.width = W * WS; mirror.height = H * WS;
const glc = document.createElement('canvas'); glc.width = W * WS; glc.height = H * WS;
const NSRC = 24;
const WATER = (() => {
  const gl = glc.getContext('webgl', {preserveDrawingBuffer: true, antialias: false}); if (!gl) return null;
  const vs = 'attribute vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }';
  const fs = `precision highp float;
uniform sampler2D uRefl; uniform float uT, uY0, uAmp; uniform vec3 uDeep, uSpec; uniform vec2 uRk; uniform vec4 uSrc[${NSRC}];
const float W = 1080., H = 1920., F = 60000., TAU = 6.2831853, G = 173.;
vec2 plane(vec2 p) { float Z = F / (max(p.y - uY0, 0.) + 30.); return vec2((p.x - 540.) * Z / 900., Z); }
void main() {
  vec2 p = vec2(gl_FragCoord.x / ${WS.toFixed(1)}, H - gl_FragCoord.y / ${WS.toFixed(1)});
  float s = p.y - uY0; if (s < 0.) { gl_FragColor = vec4(0.); return; }
  vec2 P = plane(p); float pxv = (s + 30.) * (s + 30.) / F;      // 沿视线方向，一个单位在画面上占几个像素
  vec2 sl = vec2(0.);
#define WAVE(lam, n, dx, dz, a, ph) { float w = clamp((lam * pxv - 2.) / 4., 0., 1.); sl += a * uAmp * w * vec2(dx, dz) * cos(TAU / lam * (P.x * dx + P.y * dz) - TAU * n / ${T}. * uT + ph); }
  WAVE(3., 115., .5, -.87, .006, 5.) WAVE(5., 89., .3, .95, .008, 0.) WAVE(8., 71., -.2, .98, .007, 1.3)
  WAVE(13., 56., .14, .99, .004, 2.1) WAVE(21., 43., -.3, .95, .0015, .7)
  for (int i = 0; i < ${NSRC}; i++) {
    vec4 S = uSrc[i]; if (S.w <= 0.) continue;
    vec2 d = P - plane(S.xy); float r = length(d) + .001, age = S.z, acc = 0.;
#define RING(lam, a) { float k = TAU / lam, om = sqrt(G * k), u = (r - .5 * om / k * age) / (1.6 * lam); acc += a * exp(-u * u) * cos(k * r - om * age) * clamp((lam * pxv - 2.) / 4., 0., 1.); }
    RING(3.5, .9) RING(6., 1.) RING(10., .8)
    sl += S.w * exp(-age / 2.4) / sqrt(1. + r * .3) * acc * d / r;
  }
  float v = s / (H - uY0);
  vec2 q = p + vec2(.5 * sl.x * s, 2200. * sl.y * (1. - .5 * v));    // 斜率把反射光线折偏：主要是沿视线方向把倒影拉长；越近看得越陡，折得越少
  float soft = 2. + .012 * s;                                        // 水面细小的起伏分辨不出来，合起来就是倒影沿竖直方向变糊，越近越糊
  vec3 R = vec3(0.);
  for (int j = -3; j <= 3; j++) { float fj = float(j); vec2 qq = q + vec2(0., fj * soft); qq.y = clamp(qq.y, uY0 + 1., H - 1.); R += texture2D(uRefl, qq / vec2(W, H)).rgb * (1. - abs(fj) / 4.) / 4.; }
  float rk = mix(uRk.y, uRk.x, pow(v, .6));                          // 越远越像镜子，脚下能看进水里
  vec3 col = mix(uDeep, R * .93, rk);
  gl_FragColor = vec4(col, 1.);
}`;
  const sh = (type, code) => { const o = gl.createShader(type); gl.shaderSource(o, code); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); return o; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(pr));
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(pr, 'a'), 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v));
  const U = n => gl.getUniformLocation(pr, n);
  return {gl, u: {t: U('uT'), y0: U('uY0'), amp: U('uAmp'), deep: U('uDeep'), spec: U('uSpec'), rk: U('uRk'), src: U('uSrc')}};
})();
let TGT = null;                                    // 这一场正画在哪张画布上（溶接时第二场画在缓冲里）
// 第一步：把水面以上的画面翻下去。之后往 mirror 里画的东西，都是「水里看到的」
function beginMirror(y0) {
  const m = mirror.getContext('2d'); m.setTransform(1, 0, 0, 1, 0, 0); m.globalAlpha = 1; m.globalCompositeOperation = 'source-over';
  m.lineCap = 'butt'; m.lineJoin = 'miter'; m.imageSmoothingEnabled = true; m.imageSmoothingQuality = 'high';
  m.clearRect(0, 0, W, H); m.setTransform(WS, 0, 0, -WS, 0, 2 * y0 * WS); m.drawImage(TGT.canvas, 0, 0); m.setTransform(WS, 0, 0, WS, 0, 0);
  g = m;
}
// 第二步：算水面，贴回画面。o = {deep 水体的颜色, rk [脚下, 远处] 的反射率, amp 细浪的大小, sources 涟漪源}
function endMirror(y0, t, L, o) {
  g = TGT;
  if (!WATER) { g.drawImage(mirror, 0, y0 * WS, W * WS, (H - y0) * WS, 0, y0, W, H - y0); return; }
  const {gl, u} = WATER, src = new Float32Array(NSRC * 4);
  (o.sources || []).map(s => ({s, age: since(t, s.t0)})).filter(e => e.age < 7).sort((a, b) => b.s.a * Math.exp(-b.age / 2.4) - a.s.a * Math.exp(-a.age / 2.4)).slice(0, NSRC)
    .forEach((e, i) => src.set([e.s.x, e.s.y, e.age, e.s.a], i * 4));
  gl.viewport(0, 0, W * WS, H * WS);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, mirror);
  gl.uniform1f(u.t, t); gl.uniform1f(u.y0, y0); gl.uniform1f(u.amp, o.amp); gl.uniform3fv(u.deep, o.deep.map(v => v / 255));
  gl.uniform3fv(u.spec, mix3(L.low, WHITE3, .5).map(v => v / 255)); gl.uniform2fv(u.rk, o.rk); gl.uniform4fv(u.src, src);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(glc, 0, y0 * WS, W * WS, (H - y0) * WS, 0, y0, W, H - y0);
}
