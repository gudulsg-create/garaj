// Garaj Dövüşü — gerçekçi görüntü motoru (WebGL2): dokulu ve kemikli insan, pişmiş oda ışığı, yumuşak gölge, alan derinliği, ışık taşması. Dış kütüphane yok.
// Yüzey dokuları (tuğla, beton, ahşap, kumaş, deri, sıva, metal) hazır resimlerden gelir; üreten: araclar/dovus-yuzey.js.
import { bakis, carp4 } from '../gece/motor.js';
import { dik, normal3 } from '../../uc/matris.js';

const BAS = '#version 300 es\nprecision highp float;\nprecision highp sampler2DShadow;\n'; const GOLGE = 2048; const LAMBA_SAY = 5;
const BOY = { tugla: 1.5, beton: 3, ahsap: 1.2, kumas: 0.36, deri: 0.5, siva: 2, metal: 0.8 };

const ORTAK = `uniform vec3 uGoz; uniform vec3 uGun; uniform vec3 uGunR; uniform mat4 uGM; uniform sampler2DShadow uGo; uniform vec4 uHavuz; uniform vec4 uLa[${LAMBA_SAY}]; uniform vec3 uLaR[${LAMBA_SAY}]; uniform float uPay; uniform float uPoz;
vec3 dogru(vec3 c){ return c * c * (c * .305 + .695); }
float ign(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }
const vec2 YOL[8] = vec2[8](vec2(-.326, -.406), vec2(-.840, -.074), vec2(-.696, .457), vec2(-.203, .621), vec2(.962, -.195), vec2(.473, -.480), vec2(.519, .767), vec2(.185, -.893));
float golge(vec3 w, vec3 n, float yay){ vec4 g = uGM * vec4(w + (n + uGun) * uPay, 1.); vec3 q = g.xyz * .5 + .5; if (any(lessThan(q.xy, vec2(.005))) || any(greaterThan(q.xy, vec2(.995))) || q.z > 1.) return 1.; float a = ign(gl_FragCoord.xy) * 6.283; mat2 R = mat2(cos(a), sin(a), -sin(a), cos(a)) * (yay / ${GOLGE}.); float s = 0.; for (int i = 0; i < 8; i++) s += texture(uGo, vec3(q.xy + R * YOL[i], q.z)); return s / 8.; }
float havuz(vec3 w){ vec2 d = (w.xz - uHavuz.xy) / vec2(1.25, 1.); return mix(uHavuz.w, 1., smoothstep(uHavuz.z, uHavuz.z * .3, length(d))); }
float ggx(vec3 n, vec3 v, vec3 l, float r){ vec3 h = normalize(l + v); float a = r * r; float nh = max(dot(n, h), 0.); float d = nh * nh * (a * a - 1.) + 1.; float lh = max(dot(l, h), .1); return a * a / (4. * d * d * lh * lh * (r * 4. + 2.)); }
vec3 ton(vec3 c){ c *= uPoz; c = (c * (2.51 * c + .03)) / (c * (2.43 * c + .59) + .14); return pow(clamp(c, 0., 1.), vec3(1. / 2.2)) + (ign(gl_FragCoord.xy) - .5) / 255.; }
`;
const KEMIKLI = (n) => `layout(location=3) in vec4 kb; layout(location=4) in vec4 ka; uniform mat4 uKe[${n}]; mat4 deri(){ return uKe[int(kb.x)] * ka.x + uKe[int(kb.y)] * ka.y + uKe[int(kb.z)] * ka.z + uKe[int(kb.w)] * ka.w; }`;
// Oda, eşya, parçacıklar ve yedek gövde
const EVS = `${BAS}layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec4 r; layout(location=5) in vec3 isk; ${KEMIKLI(11)} uniform float uDe; uniform mat4 uPV; uniform mat4 uM; uniform mat3 uN; out vec3 vN; out vec4 vR; out vec3 vW; out vec2 vU; out vec3 vI;
void main(){ mat4 g = uDe < .5 ? uM : uM * deri(); vec4 w = g * vec4(p, 1.); vW = w.xyz; vN = uDe < .5 ? uN * n : mat3(g) * n; vR = r; vU = p.xy * .5 + .5; vI = isk; gl_Position = uPV * w; }`;
const EFS = `${BAS}in vec3 vN; in vec4 vR; in vec3 vW; in vec2 vU; in vec3 vI; out vec4 o; ${ORTAK}
uniform vec4 uRenk; uniform vec2 uMad; uniform float uIsi; uniform sampler2D uS; uniform vec4 uK; uniform float uDoku; uniform sampler2D uMa; uniform sampler2D uMn; uniform float uMal; uniform vec3 uOrt[4]; uniform float uPis; uniform float uKis; uniform vec4 uEz[6]; uniform vec2 uNet;
void main(){
  vec3 v = normalize(uGoz - vW); vec3 n = normalize(vN); if (dot(n, v) < 0.) n = -n; vec3 a = dogru(vR.rgb * uRenk.rgb); float al = uRenk.a; float puruz = 1. - uMad.x * .8; float met = uMad.y;
  if (uMal > 0.) { vec3 b = abs(n); vec2 q; vec3 T; vec3 B; if (b.y > max(b.x, b.z)) { q = vW.xz; T = vec3(1., 0., 0.); B = vec3(0., 0., 1.); } else if (b.x > b.z) { q = vW.zy; T = vec3(0., 0., 1.); B = vec3(0., 1., 0.); } else { q = vW.xy; T = vec3(1., 0., 0.); B = vec3(0., 1., 0.); }
    q /= uMal; vec3 t = texture(uMa, q).rgb; vec3 yz = texture(uMn, q).xyz; vec2 e = (yz.xy - .5) * 2.; a *= t * t * 4.4; puruz = clamp(yz.z * (1.35 - uMad.x), .06, 1.); n = normalize(n - (T * e.x + B * e.y)); }
  if (uDoku > .5) { vec4 t = texture(uS, uK.xy + vec2(vU.x, 1. - vU.y) * uK.zw); if (uDoku > 1.5) { al *= t.a; a = dogru(t.rgb / max(t.a, .01)) * dogru(uRenk.rgb); } else a = mix(a, dogru(t.rgb), t.a); }
  vec3 on = vec3(1.); if (uPis > .5) { float k = 1.; for (int i = 0; i < 6; i++) { vec3 d = uEz[i].xyz - vW; float m = length(d); k *= 1. - clamp(dot(n, d) / m, 0., 1.) * min(1., uEz[i].w * uEz[i].w / (m * m)) * .8; } on = vec3(k); }
  vec3 orta = uPis > .5 ? vI * vI * 8. * on : max(vec3(0.), uOrt[0] + uOrt[1] * n.x + uOrt[2] * n.y + uOrt[3] * n.z); orta *= uKis;
  float nl = max(dot(n, uGun), 0.); float s = nl > 0. ? golge(vW, normalize(vN), 3.2) * havuz(vW) : 0.; vec3 f0 = mix(vec3(.04), a, met); float nv = max(dot(n, v), 0.); vec3 fr = f0 + (max(vec3(1. - puruz), f0) - f0) * pow(1. - nv, 5.);
  vec3 c = a * (1. - met) * (orta + uGunR * nl * s); vec3 pr = uGunR * s * nl * ggx(n, v, uGun, puruz); vec3 yan = reflect(-v, n);
  for (int i = 0; i < ${LAMBA_SAY}; i++) { vec3 d = uLa[i].xyz - vW; float m = length(d); vec3 l = d / m; pr += uLaR[i] * uKis * max(dot(n, l), 0.) * ggx(n, v, l, max(puruz, .16)) / (m * m) * min(1., on.x + .2); }
  c += pr * f0 * 12. + fr * orta * mix(1.3, .35, puruz) * (.55 + .45 * yan.y);
  c = mix(c, a * (1. + 1.6 * step(.99, vR.a) + .25 * uIsi), clamp(vR.a + uIsi, 0., 1.)); o = vec4(ton(c) * al, uDoku > 1.5 || al < 1. ? al : smoothstep(uNet.x, uNet.y, -vW.z)); }`;
// Dokulu insan
const IVS = `${BAS}layout(location=0) in vec4 p; layout(location=1) in vec4 n; layout(location=2) in vec2 u; ${KEMIKLI(20)} uniform mat4 uPV; uniform mat4 uM; out vec3 vN; out vec3 vW; out vec2 vU; out vec3 vB; out float vOn;
void main(){ mat4 g = uM * deri(); vec4 w = g * vec4(p.xyz * 3.2767, 1.); vW = w.xyz; vN = mat3(g) * n.xyz; vU = u; vB = p.xyz * 3.2767; vOn = n.z; gl_Position = uPV * w; }`;
const IFS = `${BAS}in vec3 vN; in vec3 vW; in vec2 vU; in vec3 vB; in float vOn; out vec4 o; ${ORTAK}
uniform sampler2D uT; uniform sampler2D uTn; uniform sampler2D uTm; uniform sampler2D uS; uniform float uAyr; uniform vec3 uForma; uniform vec3 uTen; uniform vec3 uSac; uniform float uBas; uniform vec4 uYuz; uniform vec3 uOrt[4]; uniform float uKis; uniform vec3 uArkaR; uniform vec3 uVurgu; uniform float uKoc; uniform float uInce;
void main(){
  vec4 t = texture(uT, vU); float ort_ = clamp((t.a - .42) / max(fwidth(t.a), .02) + .5, 0., 1.); if (uInce > .5 ? ort_ < .05 : t.a < .4) discard; vec3 a = t.rgb; vec3 n0 = normalize(vN); vec3 v = normalize(uGoz - vW); if (dot(n0, v) < 0. && t.a < .999) n0 = -n0; vec3 n = n0; float yr = a.g / max(a.r, .001); float ten = uBas > .5 ? 1. : smoothstep(.02, .10, a.r - a.b) * smoothstep(.10, .22, a.r) * smoothstep(.24, .4, yr) * smoothstep(.82, .66, yr); float giysi = 0.; float par = .06; float sac = 0.;
  if (uAyr > .5) { vec3 e = texture(uTn, vU).xyz; vec3 m = texture(uTm, vU).rgb; par = e.z; ten = m.b; giysi = m.r; sac = m.g;
    vec3 dx = dFdx(vW); vec3 dy = dFdy(vW); vec2 ux = dFdx(vU); vec2 uy = dFdy(vU); vec3 px = cross(dy, n0); vec3 py = cross(n0, dx); vec3 T = px * ux.x + py * uy.x; vec3 B = px * ux.y + py * uy.y; float k = inversesqrt(max(max(dot(T, T), dot(B, B)), 1e-20)); vec2 q = (e.xy * 2. - 1.) * 1.25; n = normalize(T * k * q.x - B * k * q.y + n0 * sqrt(max(.1, 1. - dot(q, q))));
    a = mix(a, a / .305 * uForma, giysi); a = mix(a, a * uTen, ten); a = mix(a, a * uSac, sac); }
  if (uYuz.w > 0. && uBas > .5) { vec2 f = vec2(vB.x / .18 + .5, (uYuz.x - vB.y) / .23); if (all(greaterThan(f, vec2(0.))) && all(lessThan(f, vec2(1.)))) { vec4 y = texture(uS, f); float g = y.a * smoothstep(.05, .4, vOn) * uYuz.w; a = mix(a, dogru(y.rgb / max(y.a, .01)), g); ten = max(ten, g); n = normalize(mix(n, n0, g * .6)); par *= 1. - .5 * g; } }
  float nv = max(dot(n, v), 0.); float hl = dot(n, uGun); float s = hl > -.35 ? golge(vW, n0, 2.4) * havuz(vW) : 0.; vec3 tr = mix(vec3(0.), vec3(.42, .16, .09), ten); vec3 nl = clamp((hl + tr) / (1. + tr), 0., 1.) * mix(s, 1., .14); vec3 orta = max(vec3(0.), uOrt[0] + uOrt[1] * n.x + uOrt[2] * n.y + uOrt[3] * n.z) * uKis; orta *= .62 + .38 * smoothstep(-.6, .5, n.y + .25);
  float pu = mix(mix(.86, .62, giysi * .4), .46, ten); pu = mix(pu, .5, sac); vec3 c = a * (orta + uGunR * nl); float gk = mix(.35 + par * 2.2, .55 + par * 3.4, ten);
  vec3 pr = uGunR * s * max(hl, 0.) * ggx(n, v, uGun, pu); for (int i = 0; i < ${LAMBA_SAY}; i++) { vec3 d = uLa[i].xyz - vW; float m = length(d); vec3 l = d / m; pr += uLaR[i] * uKis * max(dot(n, l), 0.) * ggx(n, v, l, pu) / (m * m); }
  vec3 ark = normalize(vec3(-sign(uKoc) * .55, .5, -.75)); float ka = pow(1. - nv, 2.6) * smoothstep(-.1, .6, dot(n, ark)); c += pr * .04 * 12. * gk + uArkaR * ka * (a * .8 + .12) * uKis + orta * pow(1. - nv, 5.) * .16 * gk; c += (1. - ten) * (1. - sac) * a * orta * pow(1. - nv, 3.) * .7;
  c += uVurgu * (.10 + .9 * pow(1. - nv, 2.)); o = vec4(ton(c), uInce > .5 ? ort_ : uKoc == 0. ? 1. : 0.); }`;
const GVS1 = `${BAS}layout(location=0) in vec3 p; ${KEMIKLI(11)} uniform float uDe; uniform mat4 uPV; uniform mat4 uM; void main(){ gl_Position = uPV * (uDe < .5 ? uM : uM * deri()) * vec4(p, 1.); }`; const GVS2 = `${BAS}layout(location=0) in vec4 p; ${KEMIKLI(20)} uniform mat4 uPV; uniform mat4 uM; void main(){ gl_Position = uPV * uM * deri() * vec4(p.xyz * 3.2767, 1.); }`; const GFS = `${BAS}out vec4 o; void main(){ o = vec4(1.); }`;
const PVS = `${BAS}out vec2 vU; void main(){ vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); vU = p; gl_Position = vec4(p * 2. - 1., 0., 1.); }`;
const BULAN = `${BAS}in vec2 vU; uniform sampler2D uA; uniform vec4 uAd; out vec4 o; void main(){ vec4 s = vec4(0.); float t = 0.; if (uAd.w < .5) { for (int i = 0; i < 22; i++) { float r = sqrt((float(i) + .5) / 22.); float a = float(i) * 2.399963; vec4 c = texture(uA, vU + vec2(cos(a), sin(a)) * r * uAd.xy); float w = (.35 + c.a) * (1. + 3. * smoothstep(.75, 1., max(c.r, max(c.g, c.b)))); s += c * w; t += w; } } else if (uAd.w < 1.5) { for (int i = 0; i < 4; i++) { vec4 c = texture(uA, vU + (vec2(i & 1, i >> 1) - .5) * uAd.xy * 2.); float l = max(c.r, max(c.g, c.b)); s += vec4(c.rgb * smoothstep(uAd.z, 1., l), 1.); } t = 4.; } else { for (int i = -6; i <= 6; i++) { float w = exp(-float(i * i) / 14.); s += texture(uA, vU + uAd.xy * float(i)) * w; t += w; } } o = s / t; }`;
const SON = `${BAS}in vec2 vU; uniform sampler2D uA; uniform sampler2D uB; uniform sampler2D uC; uniform vec4 uAd; uniform vec3 uKar; out vec4 o; void main(){ vec4 c = texture(uA, vU); vec3 b = texture(uB, vU).rgb; vec3 r = mix(c.rgb, b, smoothstep(.0, .55, c.a) * uAd.x); vec3 t = texture(uC, vU).rgb; r = 1. - (1. - r) * (1. - t * uAd.y); float l = dot(r, vec3(.3, .59, .11)); r = mix(vec3(l), r, .9); r = mix(r, r * r * (3. - 2. * r), .22); r *= mix(vec3(.985, .99, 1.03), vec3(1.02, 1., .965), smoothstep(.1, .8, l)); vec2 d = (vU - .5) * uKar.xy; r *= 1. - uKar.z * smoothstep(.28, 1., dot(d, d) * 2.); o = vec4(r, 1.); }`;
const onalti = (h) => [(h >> 16 & 255) / 255, (h >> 8 & 255) / 255, (h & 255) / 255];
export const dogruR = (h) => onalti(h).map((x) => x * x * (x * 0.305 + 0.695));

let bilinen = null; // bu telefona uyan çözünürlük: sonraki dövüş aramaya baştan başlamaz
/** Motoru kurar; WebGL2 yoksa null. */
export function gercekMotor(tuval, enAz = 1) { // enAz: çözünürlüğü düşük ekranda da kenarlar ince çizilir
  const g = tuval.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' }); if (!g) return null;
  const derle = (vs, fs) => {
    const p = g.createProgram(); for (const [t, s] of [[g.VERTEX_SHADER, vs], [g.FRAGMENT_SHADER, fs]]) { const h = g.createShader(t); g.shaderSource(h, s); g.compileShader(h); if (!g.getShaderParameter(h, g.COMPILE_STATUS) && !g.isContextLost()) throw new Error(`Gölgelendirici: ${g.getShaderInfoLog(h)}`); g.attachShader(p, h); }
    g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS) && !g.isContextLost()) throw new Error(`Gölgelendirici: ${g.getProgramInfoLog(p)}`); const u = {}; const n = g.getProgramParameter(p, g.ACTIVE_UNIFORMS) ?? 0; for (let i = 0; i < n; i++) { const a = g.getActiveUniform(p, i); u[a.name] = g.getUniformLocation(p, a.name); } return { p, u };
  };
  let P; let H = null; let golgeH; let bos; const mal = {}; const aglar = []; const dokular = []; const aniz = g.getExtension('EXT_texture_filter_anisotropic');
  const tampon = (hedef, veri, tur = g.STATIC_DRAW) => { const b = g.createBuffer(); g.bindBuffer(hedef, b); g.bufferData(hedef, veri, tur); return b; }; const oz = (i, n, tur, nrm, adim, yer) => { g.enableVertexAttribArray(i); g.vertexAttribPointer(i, n, tur, nrm, adim, yer); };
  const agYukle = (a) => {
    a.vao = g.createVertexArray(); g.bindVertexArray(a.vao); a.kose = tampon(g.ARRAY_BUFFER, a.veri, a.insan ? g.DYNAMIC_DRAW : g.STATIC_DRAW);
    if (a.insan) { oz(0, 4, g.SHORT, true, 24, 0); oz(1, 4, g.BYTE, true, 24, 8); oz(2, 2, g.UNSIGNED_SHORT, true, 24, 12); oz(3, 4, g.UNSIGNED_BYTE, false, 24, 16); oz(4, 4, g.UNSIGNED_BYTE, true, 24, 20); } else { oz(0, 3, g.FLOAT, false, 40, 0); oz(1, 3, g.FLOAT, false, 40, 12); oz(2, 4, g.FLOAT, false, 40, 24); }
    if (a.isik) { tampon(g.ARRAY_BUFFER, a.isik); oz(5, 3, g.UNSIGNED_BYTE, true, 4, 0); } if (a.kemik) { tampon(g.ARRAY_BUFFER, a.kemik); oz(3, 4, g.UNSIGNED_BYTE, false, 8, 0); oz(4, 4, g.UNSIGNED_BYTE, true, 8, 4); } if (a.sira) tampon(g.ELEMENT_ARRAY_BUFFER, a.sira); g.bindVertexArray(null);
  };
  const agBas = (n, u) => { const a = n.a.govde ?? n.a; if (u.uDe) g.uniform1f(u.uDe, n.ke ? 1 : 0); if (n.ke) g.uniformMatrix4fv(u['uKe[0]'], false, n.ke); g.bindVertexArray(a.vao); if (a.sira) g.drawElements(g.TRIANGLES, n.a.n, a.sira instanceof Uint32Array ? g.UNSIGNED_INT : g.UNSIGNED_SHORT, (n.a.bas ?? 0) * a.sira.BYTES_PER_ELEMENT); else g.drawArrays(g.TRIANGLES, 0, a.n); };
  const suz = (min, tekrar) => { g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, min); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR); for (const k of [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T]) g.texParameteri(g.TEXTURE_2D, k, tekrar ? g.REPEAT : g.CLAMP_TO_EDGE); if (aniz && min !== g.LINEAR) g.texParameterf(g.TEXTURE_2D, aniz.TEXTURE_MAX_ANISOTROPY_EXT, 4); };
  const dokuYukle = (d) => { d.t ??= g.createTexture(); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, d.t); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !d.dogrusal && !d.srgb); g.texImage2D(g.TEXTURE_2D, 0, d.srgb ? g.SRGB8_ALPHA8 : g.RGBA, g.RGBA, g.UNSIGNED_BYTE, d.kaynak); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); g.generateMipmap(g.TEXTURE_2D); suz(g.LINEAR_MIPMAP_LINEAR, !!d.tekrar); };
  const bagla = (yer, t) => { g.activeTexture(g.TEXTURE0 + yer); g.bindTexture(g.TEXTURE_2D, t); };
  const kur = () => {
    P = { ev: derle(EVS, EFS), in: derle(IVS, IFS), g1: derle(GVS1, GFS), g2: derle(GVS2, GFS), bul: derle(PVS, BULAN), son: derle(PVS, SON) }; H = null;
    const t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); g.texStorage2D(g.TEXTURE_2D, 1, g.DEPTH_COMPONENT24, GOLGE, GOLGE); for (const [k, x] of [[g.TEXTURE_COMPARE_MODE, g.COMPARE_REF_TO_TEXTURE], [g.TEXTURE_COMPARE_FUNC, g.LEQUAL], [g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR]]) g.texParameteri(g.TEXTURE_2D, k, x);
    const f = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, f); g.framebufferTexture2D(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.TEXTURE_2D, t, 0); g.drawBuffers([g.NONE]); g.bindFramebuffer(g.FRAMEBUFFER, null); golgeH = { t, f };
    const c = document.createElement('canvas'); c.width = c.height = 1; bos = { kaynak: c }; dokuYukle(bos); P.bosVao = g.createVertexArray(); aglar.forEach(agYukle); for (const d of dokular) { d.t = null; dokuYukle(d); }
  };
  kur(); const kayip = (e) => e.preventDefault(); tuval.addEventListener('webglcontextlost', kayip); tuval.addEventListener('webglcontextrestored', kur);

  // çözünürlük ve etkiler: yavaş telefonda kendiliğinden düşer
  let oran = Math.min(bilinen?.oran ?? 2, Math.max(enAz, window.devicePixelRatio || 1)); let son = 0; let agir = 0; let sade = bilinen?.sade ?? false;
  const hizBak = () => { const t = performance.now(); const f = t - son; son = t; if (f > 1500) return; const pay = f > 40 ? 0.12 : 0.05; agir = agir * (1 - pay) + (f > 24 ? pay : 0); if (agir > 0.7) { if (oran > 1.3) oran = Math.max(1.3, oran - 0.35); else if (!sade) sade = true; else if (oran > 0.8) oran = Math.max(0.8, oran - 0.25); agir = 0; bilinen = { oran, sade }; } };
  const katman = (w, h) => { const t = g.createTexture(); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, t); g.texStorage2D(g.TEXTURE_2D, 1, g.RGBA8, w, h); suz(g.LINEAR, false); const f = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, f); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, t, 0); return { t, f, w, h }; };
  const hedefKur = (w, h) => {
    if (H?.w === w && H.h === h) return; if (H) { for (const k of [H.a, H.b, H.c, H.d]) { g.deleteTexture(k.t); g.deleteFramebuffer(k.f); } g.deleteRenderbuffer(H.r); g.deleteRenderbuffer(H.z); g.deleteFramebuffer(H.ms); }
    const y = (n) => Math.max(2, Math.round(n)); H = { w, h, a: katman(w, h), b: katman(y(w / 2), y(h / 2)), c: katman(y(w / 4), y(h / 4)), d: katman(y(w / 4), y(h / 4)), r: g.createRenderbuffer(), z: g.createRenderbuffer(), ms: g.createFramebuffer() };
    g.bindRenderbuffer(g.RENDERBUFFER, H.r); g.renderbufferStorageMultisample(g.RENDERBUFFER, 4, g.RGBA8, w, h); g.bindRenderbuffer(g.RENDERBUFFER, H.z); g.renderbufferStorageMultisample(g.RENDERBUFFER, 4, g.DEPTH_COMPONENT24, w, h); g.bindFramebuffer(g.FRAMEBUFFER, H.ms); g.framebufferRenderbuffer(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.RENDERBUFFER, H.r); g.framebufferRenderbuffer(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.RENDERBUFFER, H.z);
  };
  const coz = () => { g.bindFramebuffer(g.READ_FRAMEBUFFER, H.ms); g.bindFramebuffer(g.DRAW_FRAMEBUFFER, H.a.f); g.blitFramebuffer(0, 0, H.w, H.h, 0, 0, H.w, H.h, g.COLOR_BUFFER_BIT, g.NEAREST); };
  const gecir = (p, hedef, ad, kaynak) => { g.bindFramebuffer(g.FRAMEBUFFER, hedef?.f ?? null); g.viewport(0, 0, hedef?.w ?? tuval.width, hedef?.h ?? tuval.height); g.useProgram(p.p); g.bindVertexArray(P.bosVao); g.uniform4f(p.u.uAd, ...ad); kaynak.forEach((t, i) => { bagla(i, t); g.uniform1i(p.u[['uA', 'uB', 'uC'][i]], i); }); g.drawArrays(g.TRIANGLES, 0, 3); };

  /** kare: {pv, goz, gun, gunR, golge: {m, r}, havuz: [x, z, yarıçap, dışı], lamba: [[x,y,z],[r,g,b]]…, ort: küresel ortam ışığı (12 sayı), kis: ortam ışığı payı, arkaR, poz: pozlama, net: [yakın, uzak], bulan: arka plan bulanıklığı (0: her şey net), tasma, kar, zemin, ez: temas gölgesi topları, l: parçalar}
      Parça: {a, m, r, p, k, i, s, d, dk, dm, g, ke} · mt: yüzey dokusu · pis: pişmiş ışık · arka: bulanıklaşan plan · in: {t, n, m, forma, ten, sac, bas, yuz, yuzY, ort, koc, vurgu} */
  function ciz(q) {
    if (g.isContextLost()) return; hizBak(); const w = Math.max(2, Math.round(tuval.clientWidth * oran)); const h = Math.max(2, Math.round(tuval.clientHeight * oran)); if (tuval.width !== w || tuval.height !== h) { tuval.width = w; tuval.height = h; } hedefKur(w, h);
    const gu = Math.hypot(...q.gun); const gun = q.gun.map((x) => x / gu); const { m: M, r: R } = q.golge; const gm = carp4(dik(R, R * 4), bakis(M.map((x, i) => x + gun[i] * R * 2), M));
    g.enable(g.DEPTH_TEST); g.depthMask(true); g.disable(g.BLEND); g.disable(g.CULL_FACE); g.bindFramebuffer(g.FRAMEBUFFER, golgeH.f); g.viewport(0, 0, GOLGE, GOLGE); g.clear(g.DEPTH_BUFFER_BIT); g.enable(g.POLYGON_OFFSET_FILL); g.polygonOffset(1.5, 2);
    for (const [p, insan] of [[P.g1, false], [P.g2, true]]) { g.useProgram(p.p); g.uniformMatrix4fv(p.u.uPV, false, gm); for (const n of q.l) { if (!!n.in !== insan || n.g === false || n.s !== undefined) continue; g.uniformMatrix4fv(p.u.uM, false, n.m); agBas(n, p.u); } } g.disable(g.POLYGON_OFFSET_FILL);
    const lp = new Float32Array(LAMBA_SAY * 4).fill(99); const lr = new Float32Array(LAMBA_SAY * 3); q.lamba.slice(0, LAMBA_SAY).forEach(([p, r], i) => { lp.set(p, i * 4); lr.set(r, i * 3); });
    const ortak = (p) => { const u = p.u; g.useProgram(p.p); g.uniformMatrix4fv(u.uPV, false, q.pv); g.uniformMatrix4fv(u.uGM, false, gm); g.uniform3fv(u.uGoz, q.goz); g.uniform3fv(u.uGun, gun); g.uniform3fv(u.uGunR, q.gunR); g.uniform4fv(u.uHavuz, q.havuz); g.uniform1f(u.uPay, (R * 2.4) / GOLGE); g.uniform1f(u.uPoz, q.poz); g.uniform4fv(u['uLa[0]'], lp); g.uniform3fv(u['uLaR[0]'], lr); g.uniform1f(u.uKis, q.kis); bagla(1, golgeH.t); g.uniform1i(u.uGo, 1); g.uniform3fv(u['uOrt[0]'], q.ort); g.uniform1i(u.uS, 0); return u; };
    const ez = new Float32Array(24); q.ez.slice(0, 6).forEach((e, i) => ez.set(e, i * 4)); let simdi = null; let u = null;
    const gecis = (p) => { if (simdi === p) return; simdi = p; u = ortak(p); if (p === P.ev) { g.uniform1i(u.uMa, 2); g.uniform1i(u.uMn, 3); g.uniform4fv(u['uEz[0]'], ez); g.uniform2f(u.uNet, ...q.net); } else { g.uniform1i(u.uT, 2); g.uniform1i(u.uTn, 3); g.uniform1i(u.uTm, 4); g.uniform3fv(u.uArkaR, q.arkaR); } };
    const bas = (n) => {
      gecis(n.in ? P.in : P.ev); g.uniformMatrix4fv(u.uM, false, n.m);
      if (n.in) { const y = n.in; bagla(2, (y.t ?? bos).t); bagla(3, (y.n ?? bos).t); bagla(4, (y.m ?? bos).t); bagla(0, (y.yuz ?? bos).t); g.uniform1f(u.uAyr, y.n ? 1 : 0); g.uniform3fv(u.uForma, y.forma ?? [1, 1, 1]); g.uniform3fv(u.uTen, y.ten ?? [1, 1, 1]); g.uniform3fv(u.uSac, y.sac ?? [1, 1, 1]); g.uniform1f(u.uBas, y.bas ? 1 : 0); g.uniform4f(u.uYuz, y.yuzY ?? 0, 0, 0, y.yuz ? 1 : 0); g.uniform3fv(u['uOrt[0]'], y.ort ?? q.ort); g.uniform1f(u.uKoc, y.koc ?? 0); g.uniform1f(u.uInce, y.ince ? 1 : 0); if (y.ince) g.enable(g.SAMPLE_ALPHA_TO_COVERAGE); g.uniform3fv(u.uVurgu, y.vurgu ?? [0, 0, 0]); agBas(n, u); if (y.ince) g.disable(g.SAMPLE_ALPHA_TO_COVERAGE); return; }
      bagla(0, (n.d ?? bos).t); g.uniformMatrix3fv(u.uN, false, normal3(n.m)); g.uniform4f(u.uRenk, ...onalti(n.r ?? 0xffffff), n.s ?? 1); g.uniform2f(u.uMad, n.p ?? 0.3, n.k ?? 0); g.uniform1f(u.uIsi, n.i ?? 0); g.uniform1f(u.uDoku, n.d ? n.dm ?? 1 : 0); g.uniform4fv(u.uK, n.dk ?? [0, 0, 1, 1]); g.uniform1f(u.uPis, n.pis ? 1 : 0); g.uniform1f(u.uMal, mal[n.mt] ? BOY[n.mt] : 0); if (mal[n.mt]) { bagla(2, mal[n.mt][0].t); bagla(3, mal[n.mt][1].t); } agBas(n, u);
    };
    const say = (arka) => { const l = q.l.filter((n) => !!n.arka === arka); const saydam = (n) => n.s !== undefined || n.dm === 2; g.disable(g.BLEND); g.depthMask(true); for (const n of l) if (!saydam(n)) bas(n); g.enable(g.BLEND); g.depthMask(false); for (const n of l) if (saydam(n)) { g.blendFuncSeparate(g.ONE, n.ek ? g.ONE : g.ONE_MINUS_SRC_ALPHA, g.ZERO, arka ? g.ONE : g.ONE_MINUS_SRC_ALPHA); bas(n); } g.depthMask(true); g.disable(g.BLEND); };
    g.bindFramebuffer(g.FRAMEBUFFER, H.ms); g.viewport(0, 0, w, h); g.clearColor(...onalti(q.zemin), 1); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT); say(true);
    const ol = h / 812; const net = sade || !q.bulan; if (!net) { coz(); g.disable(g.DEPTH_TEST); gecir(P.bul, H.b, [(q.bulan * ol) / w, (q.bulan * ol) / h, 0, 0], [H.a.t]); g.enable(g.DEPTH_TEST); g.bindFramebuffer(g.FRAMEBUFFER, H.ms); g.viewport(0, 0, w, h); simdi = null; }
    say(false); coz(); g.disable(g.DEPTH_TEST);
    gecir(P.bul, H.c, [1 / w, 1 / h, 0.8, 1], [H.a.t]); const yay = Math.max(1, ol * 1.4); for (let i = 0; i < 2; i++) { gecir(P.bul, H.d, [(yay * (1 + i)) / H.c.w, 0, 0, 2], [H.c.t]); gecir(P.bul, H.c, [0, (yay * (1 + i)) / H.c.h, 0, 2], [H.d.t]); }
    g.useProgram(P.son.p); g.uniform3f(P.son.u.uKar, 1, 1, q.kar ?? 0.35); gecir(P.son, null, [net ? 0 : 1, q.tasma ?? 0.6, 0, 0], [H.a.t, H.b.t, H.c.t]); g.bindVertexArray(null);
  }
  return {
    ciz, ag: (veri, isik) => { const a = { veri, isik, n: veri.length / 10 }; agYukle(a); aglar.push(a); return a; },
    /** Sıralı ağ: veri (10 float), sıra, pişmiş ışık (köşe başına 4 bayt) */
    sirali: (veri, sira, isik) => { const a = { veri, sira, isik, n: sira.length }; agYukle(a); aglar.push(a); return a; },
    govde: (y) => { const a = { veri: y.veri, kemik: y.kemik, sira: y.sira }; agYukle(a); aglar.push(a); return y.parca.map(([bas, n]) => ({ govde: a, bas, n })); },
    insan: (y) => { const a = { insan: true, veri: y.veri, sira: y.sira }; agYukle(a); aglar.push(a); return y.parca.map(([bas, n]) => ({ govde: a, bas, n })); },
    /** İnsan ağının köşelerini bu karenin duruşuyla değiştirir (yüzü ve parmakları işlemcide bükülen spiker). */
    yenile: (parca, veri) => { const a = parca.govde; a.veri = veri; g.bindVertexArray(null); g.bindBuffer(g.ARRAY_BUFFER, a.kose); g.bufferSubData(g.ARRAY_BUFFER, 0, veri); },
    doku: (kaynak, d) => { if (d) { d.kaynak = kaynak; dokuYukle(d); return d; } const y = { kaynak }; dokuYukle(y); dokular.push(y); return y; },
    /** srgb: renk resmi, değilse ham veri (yüzey ayrıntısı, maske) */
    resim: (kaynak, srgb) => { const y = { kaynak, srgb, dogrusal: !srgb }; dokuYukle(y); dokular.push(y); return y; },
    /** Yüzey dokusu: renk ve ayrıntı (eğim x, eğim y, pürüz) resmi; ikinci çağrı aynı resimleri kullanır. */
    malzeme: (ad, resimler) => { mal[ad] ??= resimler.map((kaynak) => { const y = { kaynak, dogrusal: true, tekrar: true }; dokuYukle(y); dokular.push(y); return y; }); },
    durum: () => ({ oran, sade }),
    kapat: () => { tuval.removeEventListener('webglcontextlost', kayip); tuval.removeEventListener('webglcontextrestored', kur); g.getExtension('WEBGL_lose_context')?.loseContext(); },
  };
}
