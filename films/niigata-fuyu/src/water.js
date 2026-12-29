// ======== 水：倒影、天色、涟漪。只有「材质」改 ========
// 为什么这么画：静水里的倒影在物体脚下是清楚的，离物体越远越散，而且主要是上下散（水面极小的起伏把同一点的像拉成一条竖线）。
// 所以每样东西的倒影都以它自己的水线为轴，按 1 ± spread 上下缩放画很多遍再平均：贴着水线的地方几遍重合，越远错得越开。不用斜率去切它，就不会碎。
// 用法（一场只用一次）：
//   beginMirror(水线, extra)                               把已经画好的水面以上翻下来当天光；extra 照常正着画，只改水里看到的天光（例如把山压暗一档）
//   reflect(x0, x1, 顶, 水线, draw, {spread, a})           draw 照常正着画那样东西；这里把它翻下去、化开。远的先画，近的后画
//   endMirror(水线, t, L, {...})                           合成，贴回画面，之后画水上的东西
//     deep 看进水里的颜色；rk [脚下, 远处] 映天多少；tint 倒影沉下去的颜色（乘上去的）；haze 远处泛亮的颜色，hazeA 多少、hazeL 往近处伸多长
//     sources 涟漪源；glint [x, 半宽, 多少] 低太阳的光路，gold 它的颜色；fuzz 天光横着糊多少；clear 1：水清，看得见 bed（一张池底的画布，从水线到画面底）；wave 水面皱多少，1 是微风
//   seat(x, y, 半宽, a)                                    东西坐进水里的那一圈暗，在画它之前调用
//     lake 1：换成湖面那一套（见文件末尾「湖面」），只有瓢湖用；calm [x0, y0, x1, y1] 这一块里的倒影少错开一些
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
uniform vec4 uBank;
uniform sampler2D uSky, uObj, uBed; uniform float uWave; uniform float uHazeL, uT, uY0, uClear, uHazeA; uniform vec3 uDeep, uTint, uHaze, uGold, uGl; uniform vec2 uRk, uFz; uniform vec4 uSrc[${NSRC}]; uniform int uN;
const float W = 1080., H = 1920., F = 60000., TAU = 6.2831853, G = 173.;
vec2 plane(vec2 p) { float Z = F / (max(p.y - uY0, 0.) + 30.); return vec2((p.x - 540.) * Z / 900., Z); }
float hash(vec2 p) { p = fract(p * vec2(.1031, .1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + 1.), f.x), f.y); }
// 水面的起伏：二十二道波，波长 2.2–26（一单位约八厘米），大多顺着风往右、往近处走，按各自的波速走；画面上挤成一团看不清的波自己消失。
// 相位被大块噪声推歪，不会排成一行行；风一片一片的，有的地方皱，有的地方平
vec2 waves(vec2 P, float s, float wind) {
  float Z = P.y, pxv = (s + 30.) * (s + 30.) / F; vec2 sl = vec2(0.), q = P + 5. * vec2(noise(P * .045) - .5, noise(P * .05 + 31.) - .5) + 1.6 * vec2(noise(P * .19 + 7.) - .5, noise(P * .17 + 53.) - .5); vec2 k; float seen;
${Array.from({length: 22}, (_, i) => { const lam = 2.2 * 12 ** (i / 21), k = TAU / lam, a = -1.42 + ((i * .618 + .3) % 1 - .5) * 2.3, n = Math.max(3, Math.round(Math.sqrt(173 * k) * T / TAU * .8)), f = v => v.toFixed(5);
    return `  k = vec2(${f(k * Math.cos(a))}, ${f(k * Math.sin(a))}); seen = 1. - smoothstep(.22, .75, length(vec2(k.x * Z / 900., k.y / pxv))); if (seen > 0.) sl += ${f((.45 + .4 * rnd(i, 992)) * (lam > 12 ? .7 : 1))} * seen * normalize(k) * cos(dot(k, q) - TAU * fract(uT * ${n}. / ${T}.) + ${f(TAU * rnd(i, 993))});`; }).join('\n')}
  return sl * wind;
}
float turn(float n, float ph) { return sin(TAU * (uT * n / ${T}. + ph)); }
void main() {
  vec2 p = vec2(gl_FragCoord.x / ${WS}, H - gl_FragCoord.y / ${WS});
  float s = p.y - uY0; if (s < 0.) { gl_FragColor = vec4(0.); return; }
  float v = s / (H - uY0), near = sqrt(v), lg = log(s + 40.);
  if (uClear > 0.) {
    // 小池没有湖面的长浪。用缓慢错动的两层横向细纹折射池底，反射光程更长。
    vec2 uv = p / vec2(W, H);
    vec2 st = vec2(p.x * .014, log(1. + s / 260.) * 23.);
    float broad = noise(st * .53 + vec2(turn(2., .2), turn(3., .5))) - .5;
    float fine = noise(st * vec2(1.4, 2.6) + vec2(turn(4., .6), turn(5., .1)) + broad) - .5;
    vec2 slope = vec2(0.);
    float anchor = 1., depth = 1.;
    // 石阶拐角两边到水面的距离。靠岸的波前逐渐顺着岸线转向。
    vec2 offset = p - uBank.xy;
    float wall = uBank.z * offset.y - offset.x;
    float stepDist = (offset.y - uBank.w * offset.x) * .69;
    float shore = uBank.x > 0. ? max(wall, stepDist) + 3. * broad : 1000.;
    float bankBend = 1. - smoothstep(0., 52., shore);
    // 把水面距离还原到池面。两种波速叠加，迎着摆腿的一侧多推开一层水。
    for (int i = 0; i < 6; i++) {
      if (i >= uN) break;
      vec4 leg = uSrc[i];
      vec2 d = (p - leg.xy) * vec2(1., 2.9 - .86 * v);
      float r = length(d) + .01;
      if (r > 330.) continue;
      depth = min(depth, smoothstep(0., 22., abs(p.y - leg.y)) + smoothstep(leg.z, leg.z + 45., abs(d.x)));
      vec2 n = d / r;
      float h = max(0., r - leg.z + 19. * bankBend * smoothstep(0., 50., r - leg.z));
      anchor = min(anchor, smoothstep(0., 27., h));
      float phase = TAU * (uT * 14. / ${T}. + leg.w);
      float a = phase - .059 * h + .34 * fine;
      float b = 2. * phase - .157 * h + .85 * n.x + .54 * fine;
      float push = 1. + .58 * n.x * sin(phase - .024 * h);
      float wave = (.61 + .39 * abs(n.x)) * sin(a) + .54 * sin(b);
      slope += n * wave * push * smoothstep(.65, 1.24, r / leg.z)
             * exp(-h * .009) * (1. - smoothstep(205., 330., r));
    }
    slope *= smoothstep(1., 33., shore);
    slope *= inversesqrt(1. + .68 * dot(slope, slope));
    // 入水处钉住，向下逐渐显出横向错位。折射与反射分向两边。
    vec2 grain = vec2(broad + .65 * fine, broad + .87 * fine);
    vec2 tilt = slope * mix(.12, 1., anchor);
    float back = 1. - smoothstep(142., 230., s);
    float foot = mix(smoothstep(289., 380., s), smoothstep(42., 133., s), back);
    vec2 refr = p - vec2(9. * tilt.x + 6. * tilt.y, 3. * tilt.y)
                  - grain * vec2(11., 6.);
    refr = mix(p, refr, min(1., depth) * (1. - .33 * back));
    // 随深度扩大取样范围，柔化脚背轮廓。
    vec2 size = vec2(W, H - uY0);
    vec2 bedUV = (refr - vec2(0., uY0)) / size;
    vec2 blur = (.7 + foot * mix(3.2, 1.1, back)) / size;
    vec3 through = .36 * texture2D(uBed, bedUV).rgb
      + .16 * (texture2D(uBed, bedUV + blur).rgb + texture2D(uBed, bedUV - blur).rgb
             + texture2D(uBed, bedUV + vec2(blur.x, -blur.y)).rgb
             + texture2D(uBed, bedUV - vec2(blur.x, -blur.y)).rgb);
    vec2 bend = (tilt * vec2(21., 36.) + grain * vec2(12., 33.)) * smoothstep(0., 65., s);
    vec3 sky = vec3(0.);
    vec4 image = vec4(0.);
    for (int i = -2; i <= 2; i++) {
      float f = float(i), w = (3. - abs(f)) / 9.;
      vec2 delta = bend + vec2(f * 1.6, f * (2. + 10. * v));
      vec2 pos = vec2(p.x, uY0 + max(2., s * (1. + .29 * smoothstep(80., 360., s)) + delta.y));
      sky += w * texture2D(uSky, vec2((pos.x + delta.x) / W, min(pos.y / H, .998))).rgb;
      image += w * texture2D(uObj, uv + delta * .58 / vec2(W, H));
    }
    sky = mix(sky, uHaze, .14 + .86 * smoothstep(.34, .73, v));
    // 木台的倒影在池边最深，离岸后让出水色。灯影随横向细纹明灭。
    float left = 1. - smoothstep(440., 640., p.x);
    float lamp = (1. - smoothstep(525., 590., p.x)) * smoothstep(130., 200., s);
    float face = slope.y + .42 * slope.x;
    float k = mix(uRk.y, uRk.x, smoothstep(0., .92, v)) + .15 * fine - .16 * face;
    k *= 1. - (.38 + .31 * left) * (1. - smoothstep(180., 395., s));
    vec3 water = mix(through, sky * uTint, clamp(k, .05, .55));
    water *= 1. - .23 * exp(-s / 27.);
    float gleam = smoothstep(-.21, .25, fine + .32 * broad);
    float weight = mix(.26, .23 + .72 * gleam, lamp);
    water = water * (1. - weight * image.a) + weight * image.rgb * uTint;
    water = mix(water, vec3(.71,.78,.53), .055 * (1. - smoothstep(.0,.34,v)));
    water += vec3(.055,.075,.058) * (broad + .78 * fine) * near;
    water = mix(water, vec3(.80,.91,.78), (.18 * abs(face) + .42 * smoothstep(.12,.86,-face)
          + .24 * smoothstep(.27,.82,face)) * (.49 + .51 * anchor));
    gl_FragColor = vec4(water, 1.);
    return;
  }
  // 很缓的摆：越近波越长、摆得越开
  vec2 off = vec2((.8 + 1.7 * near) * (turn(7., lg * 5.1 + p.x * .0006) + .6 * turn(11., -lg * 8.3 + p.x * .0011)), (.6 + 2.2 * near) * turn(5., lg * 2.3 + p.x * .0013));
  float lit = 0.;
  if (uN > 0) { vec2 P = plane(p); float pxv = (s + 30.) * (s + 30.) / F; vec2 sl = vec2(0.);
    for (int i = 0; i < ${NSRC}; i++) { if (i >= uN) break; vec4 S = uSrc[i]; vec2 d = P - plane(S.xy); float r = length(d) + .001; if (r > 9. + 7. * S.z) continue; float acc = 0.;
#define RING(lam, a) { float k = TAU / lam, om = sqrt(G * k), u = (r - .5 * om / k * S.z) / (1.5 * lam); acc += a * exp(-u * u) * cos(k * r - om * S.z) * clamp((lam * pxv - 9.) / 10., 0., 1.); }
      RING(6., .8) RING(11., 1.)
      sl += S.w * exp(-S.z / 1.8) / sqrt(1. + r * .3) * acc * d / r; }
    off += clamp(vec2(sl.x * 60., sl.y * 110.), -7., 7.); lit = clamp(sl.y * 1.3, -.09, .09); }
  vec2 PP = plane(p); float gust = smoothstep(.28, .72, noise(PP * vec2(.012, .02) + vec2(.5 * turn(1., 0.), 3.)));
  vec2 wv = waves(PP, s, uWave * mix(.22, 1., gust)); float face = wv.y;                       // face > 0：这一小片朝着人，映得少、看得进水里；< 0 背着人，映远处低低的亮天
  off += wv * vec2(3.2, 5.) * (.35 + near);
  vec2 q = p + off;
  vec3 R = vec3(0.); float ww = 0.;                                  // 天光和远山：上下、左右都化开
  for (int j = -4; j <= 4; j++) { float f = float(j), w = 1. - abs(f) / 5.5; vec2 c = vec2(q.x + (mod(f * 3. + 12., 9.) - 4.) * uFz.x * (.3 + v), uY0 + max(2., s * (1. + f * uFz.y) + off.y + f * (2.5 + 22. * uClear) + face * (20. + 60. * near))); c.y = min(c.y, 2. * uY0 - 3.); R += w * texture2D(uSky, c / vec2(W, H)).rgb; ww += w; }
  R /= ww;
  float far = exp(-s / uHazeL), rk = clamp(mix(uRk.y, uRk.x, pow(v, .55)) - face * .15, .03, 1.);
  R = mix(R, uHaze, uHazeA * far);                                   // 远处贴着看，分不清一道道水，只剩一片泛亮的天色
  vec3 col = mix(uDeep, R, rk); col += (uHaze - col) * .2 * smoothstep(.5, 2., -face); 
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
  gl_FragColor = vec4(clamp(col, 0., 1.), 1.);
}`;
  const sh = (type, code) => { const o = gl.createShader(type); gl.shaderSource(o, code); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); return o; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.bindAttribLocation(pr, 0, 'a'); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(pr));
  gl.useProgram(pr); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const tex = [0, 1, 2].map(i => { const x = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, x); [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v)); return x; });
  const u = {}; for (const n of ['Sky', 'Obj', 'T', 'Y0', 'Clear', 'HazeA', 'HazeL', 'Deep', 'Tint', 'Haze', 'Gold', 'Gl', 'Rk', 'Fz', 'Src', 'N', 'Bed', 'Wave', 'Bank']) u[n] = gl.getUniformLocation(pr, 'u' + n);
  gl.uniform1i(u.Sky, 0); gl.uniform1i(u.Obj, 1); gl.uniform1i(u.Bed, 2);
  const put = (i, c) => { gl.activeTexture(gl.TEXTURE0 + i); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); };
  return {gl, u, put, pr, sh, vs};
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
  const {spread = .16, a = 1, over = 0} = o, M = g, m = 6; x0 = Math.max(-40, x0 - m); x1 = Math.min(W + 40, x1 + m);
  top = Math.max(top - m, yw - (H - yw) / (1 - spread) - 4); if (x1 <= x0 || top >= yw || a <= .01 || yw >= H) return;
  const k = WS * Math.min(1, (rfA.width - 4) / ((x1 - x0) * WS), (rfA.height - 4) / ((yw - top) * WS), Math.sqrt(4e4 / ((x1 - x0) * (yw - top) * WS * WS))), w = Math.ceil((x1 - x0) * k), h = Math.ceil((yw - top) * k);
  g = wreset(rfA, w + 2, h + 2); g.save(); g.beginPath(); g.rect(0, 0, w, h); g.clip(); g.setTransform(k, 0, 0, k, -x0 * k, h - yw * k); draw(); g.restore();
  const hb = Math.ceil(h * (1 + spread)) + 2, B = wreset(rfB, w + 2, hb); B.globalCompositeOperation = 'lighter'; B.imageSmoothingQuality = 'low';
  const NRF = Math.round(clamp(h * spread * 2 / 4.5, 5, 23)), step = NRF > 9 ? 4 : 2;      // 遍数跟着散开的距离走，隔得太开会看出一层层的重影
  let sum = 0; for (let i = 0; i < NRF; i++) sum += 1 - .7 * Math.abs(i / (NRF - 1) * 2 - 1);
  for (let i = 0; i < NRF; i++) { const f = i / (NRF - 1) * 2 - 1, c = 1 + f * spread; B.globalAlpha = (1 - .7 * Math.abs(f)) / sum; B.setTransform(1, 0, 0, -c, ((i * step) % NRF / (NRF - 1) - .5) * spread * 10 * k, h * c); B.drawImage(rfA, 0, 0, w, h, 0, 0, w, h); }
  g = M; g.save(); g.globalAlpha = a; g.imageSmoothingQuality = 'low'; g.drawImage(rfB, 0, 0, w, hb, x0, yw, w / k, hb / k);
  if (over) { const n = Math.min(h, over * k); g.drawImage(rfA, 0, h - n, w, n, x0, yw - n / k, w / k, n / k); }      // 水线上面也留一条它自己：波把取样点推到水线以上时，拿到的还是它，不会露出一道缝
  g.restore();
}
function endMirror(y0, t, L, o) {
  g = TGT; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'medium';
  if (!WATER) { g.drawImage(mirror, 0, y0 * WS, W * WS, (H - y0) * WS, 0, y0, W, H - y0); return; }
  if (o.lake) return endLake(y0, t, L, o);
  const {gl, u, put} = WATER, src = new Float32Array(NSRC * 4), c3 = c => c.map(v => v / 255), on = (o.sources || []).map(s => ({s, age: since(t, s.t0)})).filter(e => e.age >= 0 && e.age < 5).sort((a, b) => b.s.a * Math.exp(-b.age / 1.8) - a.s.a * Math.exp(-a.age / 1.8)).slice(0, NSRC);
  on.forEach((e, i) => src.set([e.s.x, e.s.y, e.age, e.s.a * clamp((5 - e.age) / 1.5)], i * 4));
  // 清池复用波源数组，传入水线中心、半径和摆腿相位。
  if (o.clear && o.contacts) src.set(o.contacts);
  gl.useProgram(WATER.pr); put(0, skyM); put(1, mirror); if (o.bed) put(2, o.bed); gl.uniform1f(u.Wave, o.wave ?? 1); const hh = Math.ceil((H - y0) * WS); gl.viewport(0, 0, W * WS, H * WS); gl.disable(gl.SCISSOR_TEST); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.SCISSOR_TEST); gl.scissor(0, 0, W * WS, hh);
  gl.uniform4fv(u.Bank, o.bank || [0, 0, 0, 0]);
  gl.uniform1f(u.T, t); gl.uniform1f(u.Y0, y0); gl.uniform1f(u.Clear, o.clear || 0); gl.uniform1f(u.HazeA, o.hazeA ?? .5); gl.uniform1f(u.HazeL, o.hazeL || 95); gl.uniform3fv(u.Deep, c3(o.deep)); gl.uniform3fv(u.Tint, c3(o.tint || [205, 218, 240])); gl.uniform3fv(u.Haze, c3(o.haze || mix3(L.mid, L.low, .5)));
  gl.uniform3fv(u.Gold, c3(o.gold || WHITE3)); gl.uniform3fv(u.Gl, o.glint || [0, 1, 0]); gl.uniform2fv(u.Rk, o.rk); gl.uniform2fv(u.Fz, o.fuzz || [5, .05]); gl.uniform4fv(u.Src, src); gl.uniform1i(u.N, o.clear && o.contacts ? o.contacts.length / 4 : on.length);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  g.drawImage(glc, 0, y0 * WS, W * WS, (H - y0) * WS, 0, y0, W, H - y0);
}
// 坐进水里：贴着水线一圈暗，前沿一线反光
function seat(x, y, w, a = .4, rgb = [18, 28, 58]) { glowAt(rgb, a, x, y + w * .035, w * 1.12, Math.max(1.5, w * .1), 1.2); }
// 镜头在水下。y：水面在画面哪一行（≥ H 还没进水）；k 0 → 1：从湖走到温泉，c0、c1 是两边水的颜色
// 紧贴水面下最亮，往下越深越暗；光从水面斜着照进来；刚扎进来带下一串气泡，往上跑
// 水线在 x 处的高度；y 是镜头让它到的那一行
const EDGE_TH = 11, waterEdge = (x, y, t) => y + clamp((H - y) / 90) * (-20 + 9 * Math.sin(TAU * (x / 900 + t * 26 / T)) + 5 * Math.sin(TAU * (x / 390 - t * 41 / T + .3)) + 2.5 * Math.sin(TAU * (x / 170 + t * 60 / T)));      // 刚冒头时是平的，不会一下跳出一截
const BUBBLES = 36;
function bubble(n, k, y) {
  const c = Math.floor(n / 6), v = rnd(n, 822), u = (k - .08 - .14 * rnd(c, 821) - .05 * rnd(n, 826)) * 2.2, r = 1.6 + 15 * v ** 4, Y = y + 330 + 1300 * rnd(c, 823) + 150 * rnd(n, 827) - u * (150 + 230 * v), a = Y < y + 14 ? 0 : clamp(u / .12) * (1 - ramp(u, .8, 1.6));
  return {u, v, r, Y, a: Math.max(0, a)};
}
// 穿过水面的几个时刻（全片的秒数），给动作时刻表用：和 main.js 里 join 的镜头同一条式子
function diveTimes(cut) {
  const at = t => { const k = (t - cut + HALF) / (2 * HALF), e = k < .5 ? ease(k * 2) : 1 - ease(k * 2 - 1); return [k, H + Math.round(e * (H + 800)) * -1]; }, xs = Array.from({length: 91}, (_, i) => i * 12);
  const o = {}, st = 1 / 960; for (let t = cut - HALF; t <= cut + HALF; t += st) { const [k, y] = at(t), E = xs.map(x => waterEdge(x, y, t)), top = Math.min(...E) - 3, bot = Math.max(...E) + EDGE_TH;
    const on = y < H, under = bot < 0; if (on && o.enter === undefined) o.enter = t; if (under && o.under === undefined) o.under = t; if (under) o.back = t + st; if (on) o.out = t + st;
    for (let n = 0; on && n < BUBBLES; n++) { const b = bubble(n, k, y); if (b.a > .1 && b.Y + b.r > 0 && b.Y - b.r < H) { o.bub0 ??= t; o.bub1 = t + st; } } }
  return o;
}
const RAYS = wcv(W / 8, H / 8);
function underwater(y, k, t, c0, c1) {
  if (y >= H) return; const m = ramp(k, .3, .7), c = mix3(mix3(c0, [34, 62, 88], .5), mix3(c1, [30, 86, 62], .6), m), hi = mix3([104, 136, 172], [124, 178, 136], m), lo = mix3([10, 20, 40], [8, 40, 32], m);
  const edge = x => waterEdge(x, y, t);
  g.save(); g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 12) g.lineTo(x, edge(x)); g.lineTo(W, H); g.closePath(); g.clip();
  const q = g.createLinearGradient(0, y, 0, y + 2900); q.addColorStop(0, css(mix3(c, hi, .42))); q.addColorStop(.07, css(mix3(c, hi, .16))); q.addColorStop(.3, css(c)); q.addColorStop(1, css(lo)); g.fillStyle = q; g.fillRect(0, Math.max(0, y - 30), W, H);
  const keep = g; g = wreset(RAYS); g.setTransform(1 / 8, 0, 0, 1 / 8, 0, 0); g.filter = 'blur(3.5px)';                                  // 光柱画在八分之一大的画布上再放大，边是化开的
  for (let i = 0; i < 9; i++) { const x = -260 + i * 165 + 60 * rnd(i, 801) + 26 * Math.sin(TAU * (t * (3 + i % 3) / T + rnd(i, 802))), w = 46 + 90 * rnd(i, 803), l = 1700 + 900 * rnd(i, 804), a = .035 + .06 * rnd(i, 805) + .04 * Math.sin(TAU * (t * (7 + i % 4) / T + rnd(i, 806)));      // 一道道斜光
    g.save(); g.translate(x, y - 20); g.transform(1, 0, .3, 1, 0, 0); for (const [f, o] of [[1, .45], [.66, .35], [.33, .3]]) { const r = g.createLinearGradient(0, 0, 0, l); r.addColorStop(0, css(hi, a * o * 1.6)); r.addColorStop(1, css(hi, 0)); g.fillStyle = r; g.beginPath(); g.moveTo(-w * .5 * f, 0); g.lineTo(w * .5 * f, 0); g.lineTo(w * 1.3 * f, l); g.lineTo(-w * 1.3 * f, l); g.fill(); } g.restore(); }
  g.filter = 'blur(1.1px)';
  for (let i = 0; i < 80; i++) { const v = rnd(i, 831) ** 1.6, d = 26 + 420 * v, tw = .5 + .5 * Math.sin(TAU * (t * (24 + i % 13) / T + rnd(i, 833))), x = rnd(i, 832) * (W + 200) - 100 + 24 * Math.sin(TAU * (t * (9 + i % 5) / T + rnd(i, 834))), w = (34 + 90 * rnd(i, 835)) * (.6 + .8 * v);      // 水面的起伏把光聚成一块块，晃着，越深越散
    g.fillStyle = css(hi, .3 * tw * tw * (1 - v) ** 1.5); g.beginPath(); g.ellipse(x, edge(x) + d, w * (.7 + .5 * tw), w * (.1 + .16 * v), .22 * (rnd(i, 836) - .5), 0, TAU); g.fill(); }
  g.filter = 'none'; g = keep; g.globalCompositeOperation = 'screen'; g.imageSmoothingQuality = 'high'; g.drawImage(RAYS, 0, 0, W, H);
  g.globalCompositeOperation = 'source-over';
  for (let n = 0; n < BUBBLES; n++) { const {u, v, r, Y, a} = bubble(n, k, y), c = Math.floor(n / 6); if (!a) continue;      // 气泡：几小串，大的少、压得扁；只有上沿亮、里头透着，没有描边
    const X = 130 + 820 * rnd(c, 824) + 70 * (rnd(n, 825) - .5) + 10 * Math.sin(TAU * (u * 1.7 + v)), sq = r > 6 ? .66 + .1 * Math.sin(TAU * (u * 3 + v)) : .92;
    g.save(); g.translate(X, Y); g.rotate(.25 * Math.sin(TAU * (u * 1.3 + v))); g.scale(1, sq); const b = g.createRadialGradient(0, r * .42, r * .25, 0, 0, r); b.addColorStop(0, css(hi, .04 * a)); b.addColorStop(.7, css(hi, .16 * a)); b.addColorStop(.93, css(mix3(hi, WHITE3, .3), .5 * a)); b.addColorStop(1, css(hi, 0)); g.fillStyle = b; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); g.restore(); }
  g.restore();
  // 镜头正好卡在水面上：对着半水下的实拍画的。一道细而暗的弯线，厚薄不匀；只有几段沾着天光，亮一下又断开
  const th = x => EDGE_TH * (.35 + .65 * Math.max(0, .5 + .34 * Math.sin(TAU * (x / 640 + t * 17 / T)) + .3 * Math.sin(TAU * (x / 270 - t * 29 / T + .4))) ** 2), lit = x => clamp(1.7 * Math.sin(TAU * (x / 830 + t * 13 / T + .15)) + .8 * Math.sin(TAU * (x / 310 - t * 21 / T)) - .5);
  const band = (f0, f1, col, a) => { g.fillStyle = css(col, a); g.beginPath(); for (let x = 0; x <= W; x += 10) g.lineTo(x, edge(x) + f0(x)); for (let x = W; x >= 0; x -= 10) g.lineTo(x, edge(x) + f1(x)); g.closePath(); g.fill(); };
  band(x => -3, x => th(x) * 1.8, mix3(c, lo, .5), .35); band(x => -2, x => th(x), lo, .8); band(x => th(x) + 1, x => th(x) + 1 + 7 * lit(x), hi, .45); band(x => -2.5, x => -2.5 + 3 * lit(x), mix3(hi, WHITE3, .5), .85);
}

// ======== 湖面：长而缓的涌浪。只有瓢湖用（endMirror 的 lake: 1） ========
// 水面是一张真的高低图：十几道波按透视铺在湖上，一起往近处偏右走。明暗、倒影错开多少、鸟的水线，都从同一张高低图来：
//   背着人的一面映着远处低低的亮天，朝着人的一面映高处的暗天、也看得进深水。远处挤得看不清的波自己消失，只剩细横纹。
// 单位和上面一样（一单位约五厘米）。每道波在 T 秒里走整数圈。
const LWAVE = Array.from({length: 16}, (_, i) => { const lam = 1.35 * 36 ** (i / 15), k = TAU / lam, a = -1.55 + ((i * .618 + .22) % 1 - .5) * (lam > 11 ? .54 : .23);
  return {lam, kx: k * Math.cos(a), kz: k * Math.sin(a), k, n: Math.max(4, Math.round(Math.sqrt(173 * k) * T / TAU * .34)), ph: rnd(i, 1201), a: (lam < 4 ? .021 : lam < 9 ? .019 : lam < 34 ? .026 : .016) * (.75 + .5 * rnd(i, 1202))}; });
const lakeP = (x, y, y0) => { const Z = 60000 / (Math.max(y - y0, 0) + 30), X = (x - 540) * Z / 900; return [X + 4 * Math.sin(Z * .043 + 1) + 1.6 * Math.sin(Z * .117 + X * .05), Z + 1.1 * Math.sin(X * .034 + 2) + .32 * Math.sin(X * .101 - Z * .03), Z]; };      // 推歪一点，波峰不是一条条直线
// 湖面在画面 (x, y) 这一点比平时高多少像素（往上为正）
function lakeRise(x, y, y0, t) { const [X, Z, D] = lakeP(x, y, y0); let h = 0; for (const w of LWAVE) if (w.lam > 9) h += w.a / w.k * Math.sin(w.kx * X + w.kz * Z - TAU * (w.n * t / T - w.ph)); return h * 450 / D; }
// 把局部波峰的高度导数分正负累加，重叠的波可以相消。每个波源只画覆盖到的湖面。
function lakeSlopes(gl, sh, main) {
  const quadBuffer = gl.getParameter(gl.ARRAY_BUFFER_BINDING), texture = gl.createTexture();
  gl.activeTexture(gl.TEXTURE3);
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, `
    attribute vec2 a;
    attribute vec4 source, shape;
    varying highp vec4 S, K;
    void main() { S = source; K = shape; gl_Position = vec4(a, 0., 1.); }`));
  gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, `precision highp float;
    varying vec4 S, K;
    uniform float y0;
    // 高度 exp(-u²) 的导数，波峰的两侧一亮一暗。
    float slope(float u) { return -2. * u * exp(-u*u); }
    void main() {
      vec2 p = gl_FragCoord.xy / ${WS};
      float z = 60000. / (${H}. - p.y - y0 + 30.);
      vec2 d = vec2((p.x - 540.) * z / 900., z) - S.xy;
      float age = S.z, width = K.x;
      vec2 grad;
      if (K.y > 0.) {
        // 胸前的弓接到两肩。水流绕开鸟身，尾端分成高低不一的两道波峰。
        float back = -d.x + .65 * S.x / S.y * d.y;
        float side = sqrt(d.y*d.y + 1.), farSide = smoothstep(-4., 4., d.y);
        float phase = .39 * back - 4. * age + .04 * d.y + .04 * S.x;
        float bend = sin(phase) + .5 * sin(.47 * phase + .21 * d.y);
        float run = max(0., back);
        float spread = mix(.41, .53, farSide);
        float arc = length(vec2(min(0., back), side)) - 10. - K.z;
        float u = (arc - spread * run - 2.65 * bend * smoothstep(0., 12., run)) / (width * mix(.86, .83, farSide));
        float fade = 1. - smoothstep(.52 * K.y, K.y, run);
        vec2 normal = normalize(vec2(max(-back, spread * side), d.y));
        float crest = slope(u) - .54 * slope(1.18*u + 2.8 + .6*bend) + .32 * slope(u - 2.4 + .4*bend);
        grad = normal * fade * (.74 + .26 * sin(phase + 1.)) * mix(.74, 1.95, farSide) * crest;
      } else if (K.w > 0.) {
        // 深水色散：波数随时间的平方增加，滤掉投影后过密的短波。
        float r = length(d) + .01;
        vec2 n = d / r;
        float R = r * (1. + .09*n.x*n.y + .033*sin(.16*d.x + .11*d.y)) + 2.5;
        float k = 312.5 * age * age / (R * R);
        float band = log(max(.001, k * K.w / 6.2831853));
        float pixels = 6.2831853 * 60000. / (z*z*max(.01, k));
        grad = n * cos(k*R) * exp(-2.5*band*band - r/130.) * smoothstep(3.8, 8., pixels)
          * (.8 + .2*sin(.13*d.x - .18*d.y)) * (1. - smoothstep(42.*age, 54.*age + 2., r));
        grad.y *= grad.y > 0. ? .52 : .91;
      } else if (K.w < 0.) {
        // 负值传脚印的横向伸长比。沿弧长让几段波峰散开，内侧只留淡淡的回波。
        vec2 foot = vec2(d.x / -K.w, d.y);
        float r = length(foot) + .01;
        vec2 n = foot / r;
        float phase = .17 * S.x + .23 * S.y;
        float arc = sin(6. * n.x + 3. * n.y + phase) + .65 * sin(8. * n.y - .13 * d.x + phase);
        float patch = mix(.13, 1., smoothstep(-1.18, .05, arc));
        float u = (r - (K.z * age + 4.) * (1. + .1*n.x*n.y) + 1.2 * arc) / width;
        grad = n * (slope(u) - .23 * slope(1.24*u + 2.6 + .7*n.x)) * patch;
        grad.y *= grad.y > 0. ? .56 : .94;
      } else {
        float r = length(d) + .01;
        vec2 n = d/r;
        float radius = K.z * age + 4.;
        float front = smoothstep(.1, .85, -n.y);
        float patch = smoothstep(-.75, .55, sin(7.*n.x + .05*S.x + .8*n.y));
        float u = (r - radius * (1. + .08*n.x*n.y)) / (width * (1. - front * (.38 - .22*patch)));
        float crest = slope(u) - .52 * slope(1.45*u + 2.3 + .6*n.x);
        grad = n * crest * (1. - front * (.84 - .64*patch)) * (.78 + .22*sin(.24*d.x + .17*d.y));
      }
      grad *= S.w;
      gl_FragColor = vec4(max(grad, 0.), max(-grad, 0.));
    }`));
  ['a', 'source', 'shape'].forEach((name, i) => gl.bindAttribLocation(pr, i, name));
  gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(pr));
  const y0 = gl.getUniformLocation(pr, 'y0'), buffer = gl.createBuffer(), fb = gl.createFramebuffer();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, glc.width, glc.height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  return (waves, horizon) => {
    const vertices = [];
    for (const {x, y, age, amp, width, speed, trail = 0, drift = 0, wavelength = 0, stretch = 1} of waves) {
      const z = 60000 / (y - horizon + 30), X = (x - 540) * z / 900;
      const r = trail ? 14 + trail * .64 + drift + 4 * width : 5 + speed * age * 1.05 + 4 * width;
      const left = X - (trail ? trail + 10 + .35 * r : r * stretch), right = X + (trail ? 12 + drift + 4 * width + .35 * r : r * stretch);
      const vertex = (xx, zz) => vertices.push(xx * 900 / zz / 540, 1 - 2 * (horizon - 30 + 60000 / zz) / H,
        X, z, age, amp, width, trail, trail ? drift : speed, stretch > 1 ? -stretch : wavelength);
      const front = Math.max(1, z - r), rear = z + r;
      vertex(left, front); vertex(right, front); vertex(left, rear);
      vertex(left, rear); vertex(right, front); vertex(right, rear);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.disable(gl.SCISSOR_TEST); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(pr); gl.uniform1f(y0, horizon);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.STREAM_DRAW);
    for (let i = 0; i < 3; i++) {
      gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, i ? 4 : 2, gl.FLOAT, false, 40, [0, 8, 24][i]);
    }
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
    gl.drawArrays(gl.TRIANGLES, 0, vertices.length / 10);
    gl.disable(gl.BLEND); gl.disableVertexAttribArray(1); gl.disableVertexAttribArray(2);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.useProgram(main);
    gl.bindBuffer(gl.ARRAY_BUFFER, quadBuffer); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  };
}
const LAKEW = WATER && (() => {
  const {gl, sh, vs} = WATER, f = v => v.toFixed(5);
  const fs = `precision highp float;
uniform sampler2D uSky, uObj; uniform float uT, uY0; uniform vec3 uDeep, uTint, uHaze, uLow; uniform vec4 uCalm; uniform sampler2D uSlope;
const float W = 1080., H = 1920., F = 60000., TAU = 6.2831853;
float hash(vec2 p) { p = fract(p * vec2(.1031, .1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + 1.), f.x), f.y); }
float turn(float n, float ph) { return sin(TAU * (uT * n / ${T}. + ph)); }
vec2 plane(vec2 p) { float Z = F / (max(p.y - uY0, 0.) + 30.); return vec2((p.x - 540.) * Z / 900., Z); }
void main() {
  vec2 p = vec2(gl_FragCoord.x / ${WS}, H - gl_FragCoord.y / ${WS});
  float s = p.y - uY0; if (s < 0.) { gl_FragColor = vec4(0.); return; }
  float v = s / (H - uY0), near = sqrt(v), lg = log(s + 40.);
  vec2 P = plane(p), q = P + vec2(4. * sin(P.y * .043 + 1.) + 1.6 * sin(P.y * .117 + P.x * .05), 1.1 * sin(P.x * .034 + 2.) + .32 * sin(P.x * .101 - P.y * .03));
  float pxv = (s + 30.) * (s + 30.) / F, pxx = 900. / P.y, seen, c; vec2 sl = vec2(0.);
${LWAVE.map(w => `  if (pxv > ${f(6 * Math.abs(w.kz) / TAU)}) { c = ${f(TAU)} / length(vec2(${f(w.kx)} / pxx, ${f(w.kz)} / pxv)); seen = smoothstep(6., mix(12., 22., v), c) * (1. - .78 * smoothstep(70., 190., c)); if (seen > 0.) { c = ${f(w.kx)} * q.x + ${f(w.kz)} * q.y - TAU * (fract(uT * ${w.n}. / ${T}.) - ${f(w.ph)}); sl += ${f(w.a)} * seen * vec2(${f(w.kx / w.k)}, ${f(w.kz / w.k)}) * cos(c + (.55 + .26 * v) * cos(c)); } }`).join('\n')}
  // 风带横穿湖面，带间留少量长波。近处波峰窄，波谷宽。
  float wind = smoothstep(.34, .73, noise(P * vec2(.029, .061) + vec2(.35 * turn(1., 0.), 5.)));
  sl *= mix(.29, .89, wind);
  // 近景的宽波只在局部映亮天光，向两头渐隐。
  if (p.y > 1600.) {
    vec2 a = (p - vec2(236. + 42.*turn(2., .3), 1685. + 13.*turn(3., .1))) / vec2(162., 12.);
    vec2 b = (p - vec2(838. + 36.*turn(2., .7), 1742. + 17.*turn(4., .3))) / vec2(202., 15.);
    vec2 c = (p - vec2(392. + 65.*turn(1., .2), 1828. + 16.*turn(3., .6))) / vec2(245., 17.);
    sl.y -= .027 * (exp(-dot(a,a)) + .85*exp(-dot(b,b)) + exp(-dot(c,c)));
  }
  vec4 slopes = texture2D(uSlope, gl_FragCoord.xy / vec2(W, H) / ${WS});
  vec2 rg = (slopes.xy - slopes.zw) * smoothstep(20., 110., s);
  float churn = min(1., dot(slopes, vec4(.95)));
  sl += .32 * rg / (1. + 1.8 * abs(rg));
  float face = sl.y / .05, dk = smoothstep(.1, 1.9, face), lt = smoothstep(.15, 1.8, -face);
  // 天和山：按坡度上下挪着取样，朝人的一面取到高处，背着的一面取到低处；看不清的细波让它上下化开
  float sy = s + sl.y * mix(260., 900., near), bl = mix(3., 20., near); vec3 R = vec3(0.); float ww = 0.;
  for (int j = -2; j <= 2; j++) { float e = float(j), w = 1. - abs(e) / 3.2; vec2 c = vec2(p.x + sl.x * 420. + (mod(e * 2. + 5., 5.) - 2.) * 3.6 * (.3 + v), uY0 + clamp(sy + e * bl * 1.4, 2., uY0 - 3.)); R += w * texture2D(uSky, c / vec2(W, H)).rgb; ww += w; }
  R /= ww;
  float far = exp(-s / 30.);
  R = mix(R, uHaze, .42 * far);
  float rk = mix(.95, .56, pow(v, .6));
  vec3 col = mix(uDeep, R, clamp(rk - .42 * dk + .1 * lt, .04, 1.));
  col = mix(col, uLow, lt * mix(.16, .34, near));
  float st = noise(vec2(p.x * .010 + 2.5 * turn(1., 0.), lg * 36.)) * .6 + noise(vec2(p.x * .021 - 2. * turn(2., .3), lg * 71.)) * .4 - .5;      // 远处：波挤成细横纹
  col *= 1. + .34 * st * exp(-s / 75.) * smoothstep(3., 16., s);
  col = mix(col, uLow, .5 * exp(-pow((s - 5.) / 4., 2.)) * (.75 + .5 * st));      // 岸脚下一条亮边
  // 东西的倒影：同一套坡度把它拉长、错开；朝人的坡上看到的是它上方的天，所以倒影在那里断开
  vec2 m = smoothstep(uCalm.xy - 50., uCalm.xy + 10., p) * (1. - smoothstep(uCalm.zw - 10., uCalm.zw + 50., p)); float calm = m.x * m.y;
  // 鸟影随细波分片，字影只轻微错开。
  float chop = noise(vec2(p.x * .024 + turn(3., .1), lg * 105. + turn(5., .4))) - .5;
  vec2 off = vec2(sl.x * 310. + sl.y * 95., sl.y * 260.) * (.35 + .9 * near) * mix(1.45, .21, calm);
  off += vec2(11., 23.) * chop * (1. - calm) * smoothstep(60., 200., s);
  vec4 o = texture2D(uObj, (p + off) / vec2(W, H)); vec3 oc = o.a > .003 ? o.rgb / o.a : vec3(0.);
  float oa = o.a * (1. - mix(.68, .09, calm) * smoothstep(.29, 1.48, face + chop * (1. - calm))) * (1. - .45 * min(1., churn));
  col = mix(col, mix(uDeep, oc * uTint, mix(1., .78, near)), oa);
  col += uLow * clamp(-rg.y - .14 * rg.x, -.19, .52) * .63;
  col += (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) - .5) / 220.;
  gl_FragColor = vec4(clamp(col, 0., 1.), 1.);
}`;
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.bindAttribLocation(pr, 0, 'a'); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(pr));
  gl.useProgram(pr); const u = {}; for (const n of ['Sky', 'Obj', 'T', 'Y0', 'Deep', 'Tint', 'Haze', 'Low', 'Calm', 'Slope']) u[n] = gl.getUniformLocation(pr, 'u' + n);
  gl.uniform1i(u.Sky, 0); gl.uniform1i(u.Obj, 1);
  gl.uniform1i(u.Slope, 3);
  return {pr, u, slopes: lakeSlopes(gl, sh, pr)};
})();
function endLake(y0, t, L, o) {
  const {gl, put} = WATER, {pr, u, slopes} = LAKEW, c3 = c => c.map(v => v / 255);
  slopes(o.waves || [], y0);
  gl.useProgram(pr); put(0, skyM); put(1, mirror);
  gl.viewport(0, 0, W * WS, H * WS); gl.disable(gl.SCISSOR_TEST); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.SCISSOR_TEST); gl.scissor(0, 0, W * WS, Math.ceil((H - y0) * WS));
  gl.uniform1f(u.T, t); gl.uniform1f(u.Y0, y0); gl.uniform3fv(u.Deep, c3(o.deep)); gl.uniform3fv(u.Tint, c3(o.tint)); gl.uniform3fv(u.Haze, c3(o.haze)); gl.uniform3fv(u.Low, c3(o.low)); gl.uniform4fv(u.Calm, o.calm || [0, 0, -99, -99]);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  g.drawImage(glc, 0, y0 * WS, W * WS, (H - y0) * WS, 0, y0, W, H - y0);
}

// 喂食：贴水看桥。复用湖面的波谱和局部水环，桥下的横波同时切开倒影和低太阳的光路。
const FEED_WATER = WATER && (() => {
  const {gl, sh, vs, put} = WATER, f = n => n.toFixed(6);
  const fs = `precision highp float;
uniform sampler2D sky, objects, rings;
uniform float horizon, time;
const vec2 size = vec2(1080., 1920.);
const float tau = 6.2831853;
float hash(vec2 p) {
  p = fract(p * vec2(.1031, .1030));
  p += dot(p, p.yx + 33.33);
  return fract((p.x + p.y) * p.x);
}
float noise(vec2 p) {
  vec2 i = floor(p), a = fract(p);
  a *= a * (3. - 2. * a);
  return mix(mix(hash(i), hash(i + vec2(1.,0.)), a.x),
             mix(hash(i + vec2(0.,1.)), hash(i + 1.), a.x), a.y) - .5;
}
void main() {
  vec2 uv = gl_FragCoord.xy / ${WS} / size;
  vec2 p = vec2(uv.x, 1. - uv.y) * size;
  float s = p.y - horizon, v = s / (size.y - horizon), z = 60000. / (s + 30.);
  float x = (p.x - 540.) * z / 900., px = 60000. / (z*z);
  vec2 q = vec2(x, z + sin(x*.034 + 2.) + .32*sin(x*.101 - z*.03));
  float phase, slope = 0.;
  ${LWAVE.map(w => `
  if (px > ${f(7/w.lam)}) {
    phase = dot(q, vec2(${f(w.kx)},${f(w.kz)})) - tau * (${w.n}. * time - ${f(w.ph)});
    slope -= ${f(w.a*18)} * smoothstep(7.,16.,px*${f(w.lam)}) * cos(phase + .62*cos(phase));
  }`).join('')}
  // 细纹按距离压缩，缓慢偏移；近处保留长波之间的平水。
  float a = tau*time, h = log(s+55.);
  float fine = noise(vec2(p.x*.017 + 1.6*sin(3.*a), h*89. + 1.8*sin(4.*a)));
  float broad = noise(vec2(p.x*.008 + sin(2.*a), h*38. + sin(3.*a)));
  float chop = fine + .72*broad;
  vec4 r = texture2D(rings, uv);
  vec2 ring = r.xy - r.zw;
  float face = slope*(.73 + .68*broad) + chop*.83 + 3.*ring.y;
  vec3 deep = vec3(.18,.235,.36), gold = vec3(1.,.882,.69);
  vec3 light = texture2D(sky, vec2(p.x,clamp(p.y+face*52.,horizon+4.,1917.))/size).rgb;
  float lit = smoothstep(.05,1.1,-face);
  float close = smoothstep(.16,.62,v);                              // 近处的亮条收一点，让给远处那片晨光
  vec3 col = mix(deep, light, clamp(.94-.51*sqrt(v)-(.29-.13*close)*face,.08,.96));
  col = mix(col,gold,(.23-.11*close)*lit);
  float reach = smoothstep(14.,195.,s);
  vec2 delta = vec2(24.*fine + 15.*slope + 80.*ring.x, 66.*chop + 38.*face);
  delta *= (.08 + reach*(.68+.55*v));
  vec4 obj = texture2D(objects,(p+delta)/size);
  float gap = smoothstep(.24,1.1,-face-.57*fine);
  float opacity = (1.-.84*gap)*(.97-.19*v);
  col = mix(col,deep,.11*reach*obj.a);
  col = col*(1.-opacity*obj.a) + opacity*(obj.rgb*vec3(.73,.77,.87)+deep*.20*obj.a);
  float dx = (p.x-318.)/(160.+190.*v);
  float path = exp(-dx*dx)*(1.-.66*obj.a*opacity);
  float glint = smoothstep(.24,.53,-fine-.18*broad-.21*face);
  // 桥洞后面远处水面映着低太阳：一大片暖光，中间连着，边上被波纹碎开
  float ex = (p.x-330.)/330., ey = (s-62.)/92.;
  float dawn = exp(-ex*ex-ey*ey)*(1.-.8*obj.a*opacity);
  float broken = smoothstep(-.42+.5*(1.-dawn),.2+.5*(1.-dawn),-chop-.3*face);
  col = mix(col,vec3(1.,.9,.68),clamp(path*(.085+.73*glint)*(1.-.5*close),0.,1.));
  col = mix(col,vec3(1.,.894,.675),clamp(dawn*(.3+.75*broken),0.,.95));
  col -= gold*clamp(ring.y+.23*ring.x,-.37,.25);
  gl_FragColor = vec4(col,1.);
}`;
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs));
  gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs));
  gl.bindAttribLocation(pr, 0, 'a'); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(pr));
  const loc = name => gl.getUniformLocation(pr, name);
  gl.useProgram(pr);
  gl.uniform1i(loc('sky'), 0); gl.uniform1i(loc('objects'), 1); gl.uniform1i(loc('rings'), 3);
  const time = loc('time'), horizon = loc('horizon');
  return (y, t, rings) => {
    LAKEW.slopes(rings, y);
    gl.useProgram(pr); put(0, skyM); put(1, mirror);
    gl.uniform1f(time, t / T); gl.uniform1f(horizon, y);
    gl.viewport(0, 0, glc.width, glc.height);
    gl.enable(gl.SCISSOR_TEST); gl.scissor(0, 0, glc.width, (H-y)*WS);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    g = TGT; g.imageSmoothingQuality = 'medium';
    g.drawImage(glc, 0, y*WS, W*WS, (H-y)*WS, 0, y, W, H-y);
  };
})();
