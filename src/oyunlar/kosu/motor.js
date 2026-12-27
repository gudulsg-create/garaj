// Kaçak Puf — gün ışığında sokak motoru (WebGL2): dokulu sokak, bakır yansıması, yumuşak gölge, pus, kemikli insan, toz. Dış kütüphane yok.
// Bütün yüzeyler tek doku dizisindedir; bir sokak parçası tek çizimle basılır. Köşe 32 bayt: yer f32×3, normal i8×4, doku f32×2, renk+gölge u8×4, katman+metal+ışıma+salınım u8×4.
import { bakis, carp4 } from '../gece/motor.js';
import { normal3 } from '../../uc/matris.js';

const BAS = '#version 300 es\nprecision highp float;\nprecision highp sampler2DShadow;\nprecision highp sampler2DArray;\n';
const ORTAK = `uniform vec3 uGoz; uniform vec3 uGun; uniform vec3 uGunR; uniform mat4 uGM; uniform sampler2DShadow uGo; uniform float uPay; uniform float uGb; uniform float uPoz; uniform vec4 uSis; uniform float uSade;
vec3 dogru(vec3 c){ return c * c * (c * .305 + .695); }
float ign(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }
const vec2 YOL[8] = vec2[8](vec2(-.326, -.406), vec2(-.840, -.074), vec2(-.696, .457), vec2(-.203, .621), vec2(.962, -.195), vec2(.473, -.480), vec2(.519, .767), vec2(.185, -.893));
float uzakG(vec3 w){ float h = w.y + (4.4 - sign(uGun.x) * w.x) / max(abs(uGun.x), .01) * uGun.y; return smoothstep(7.2, 8., h); }
float golge(vec3 w, vec3 n){ vec4 g = uGM * vec4(w + (n + uGun) * uPay, 1.); vec3 q = g.xyz * .5 + .5; vec2 k = abs(g.xy); float d = smoothstep(.86, .98, max(k.x, k.y)); if (d >= 1. || q.z > 1.) return uzakG(w); float s = 0.; float a = ign(gl_FragCoord.xy) * 6.283; mat2 R = mat2(cos(a), sin(a), -sin(a), cos(a)) * (1.7 / uGb); int m = uSade > .5 ? 4 : 8; for (int i = 0; i < m; i++) s += texture(uGo, vec3(q.xy + R * YOL[i], q.z)); return mix(s / float(m), uzakG(w), d); }
float ggx(vec3 n, vec3 v, vec3 l, float r){ vec3 h = normalize(l + v); float a = r * r; float nh = max(dot(n, h), 0.); float d = nh * nh * (a * a - 1.) + 1.; float lh = max(dot(l, h), .1); return a * a / (4. * d * d * lh * lh * (r * 4. + 2.)); }
vec3 gok(vec3 d){ float y = max(d.y, 0.); vec3 c = mix(vec3(.60, .74, .90), vec3(.10, .27, .64), pow(y, .5)); float g = max(dot(d, uGun), 0.); return c + vec3(1., .82, .55) * (pow(g, 7.) * .35 + pow(g, 60.) * .5); }
vec3 ortam(vec3 w, vec3 n){ float ac = mix(.42, 1., smoothstep(0., 7., w.y)); vec3 c = mix(vec3(.40, .33, .25), vec3(.62, .72, .92), smoothstep(-.7, .9, n.y)) * ac; float du = max(0., dot(n, normalize(vec3(uGun.x, .1, 0.)))); float ya = max(0., -dot(n, normalize(vec3(uGun.x, .0, 0.)))); return c + vec3(.62, .48, .32) * ya * .1 + vec3(.72, .55, .36) * du * .42 * (.5 + .5 * ac); }
vec3 yansi(vec3 r, float p){ vec3 g = gok(r) * 1.25; vec3 d = vec3(.62, .47, .31); vec3 z = vec3(.24, .19, .14); float b = .10 + p * .5; float u = r.y + abs(r.x) * -.55; vec3 c = mix(d, g, smoothstep(.1 - b, .1 + b, u)); return mix(z, c, smoothstep(-.12 - b, .08 + b, r.y)); }
vec3 pus(vec3 c, vec3 w){ vec3 d = w - uGoz; float m = length(d); float k = 1. - exp(-pow(m / uSis.w, 1.55)); float g = pow(max(dot(d / m, uGun), 0.), 5.); return mix(c, uSis.rgb + vec3(.5, .34, .14) * g, k); }
vec3 ton(vec3 c){ c *= uPoz; c = (c * (2.51 * c + .03)) / (c * (2.43 * c + .59) + .14); return pow(clamp(c, 0., 1.), vec3(1. / 2.2)) + (ign(gl_FragCoord.xy) - .5) / 255.; }
vec3 teget(vec3 n0, vec3 w, vec2 u, vec2 q){ vec3 dx = dFdx(w); vec3 dy = dFdy(w); vec2 ux = dFdx(u); vec2 uy = dFdy(u); vec3 px = cross(dy, n0); vec3 py = cross(n0, dx); vec3 T = px * ux.x + py * uy.x; vec3 B = px * ux.y + py * uy.y; float k = inversesqrt(max(max(dot(T, T), dot(B, B)), 1e-20)); return normalize(T * k * q.x - B * k * q.y + n0 * sqrt(max(.08, 1. - dot(q, q)))); }
`;
const SAL = 'uniform float uSa; vec3 salin(vec3 w, float s){ return s <= 0. ? w : w + s * vec3(sin(uSa * 2.1 + w.z * 1.3 + w.y), sin(uSa * 1.7 + w.z * 1.9 + w.x) * .5, sin(uSa * 1.3 + w.y * 1.7) * .6) * .11; }';
const SVS = `${BAS}layout(location=0) in vec3 p; layout(location=1) in vec4 n; layout(location=2) in vec2 u; layout(location=3) in vec4 r; layout(location=4) in vec4 k; uniform mat4 uPV; uniform mat4 uM; uniform mat3 uN; ${SAL} out vec3 vN; out vec3 vW; out vec2 vU; out vec4 vR; flat out float vK; out vec3 vE;
void main(){ vec3 w = salin((uM * vec4(p, 1.)).xyz, k.w); vW = w; vN = uN * n.xyz; vU = u; vR = r; vK = k.x * 255.; vE = k.yzw; gl_Position = uPV * vec4(w, 1.); }`;
const SFS = `${BAS}in vec3 vN; in vec3 vW; in vec2 vU; in vec4 vR; flat in float vK; in vec3 vE; out vec4 o; ${ORTAK} uniform sampler2DArray uA; uniform sampler2DArray uB; uniform vec4 uRenk; uniform float uIsi;
void main(){
  vec4 t = texture(uA, vec3(vU, vK)); if (t.a < .5) discard; vec3 e = texture(uB, vec3(vU, vK)).xyz; vec3 v = normalize(uGoz - vW); vec3 n0 = normalize(vN); if (dot(n0, v) < 0.) n0 = -n0;
  vec3 n = teget(n0, vW, vU, (e.xy * 2. - 1.) * 1.1); vec3 a = t.rgb * dogru(vR.rgb) * dogru(uRenk.rgb); float pu = clamp(e.z, .08, 1.); float met = vE.x; pu *= 1. - .62 * met * step(.8, pu); float ao = vR.a;
  float nl = dot(n, uGun); float yap = vE.z > .3 ? .35 : 0.; float s = nl > 0. || yap > 0. ? golge(vW, n0) : 0.; float isik = max(nl, 0.) + yap * max(-nl, 0.) * .8; vec3 orta = ortam(vW, n) * ao;
  float nv = max(dot(n, v), 0.); vec3 f0 = mix(vec3(.04), a, met); vec3 fr = f0 + (max(vec3(1. - pu), f0) - f0) * pow(1. - nv, 5.);
  vec3 c = a * (1. - met * .8) * (orta + uGunR * isik * s); c += uGunR * s * max(nl, 0.) * ggx(n, v, uGun, max(pu, .14)) * f0 * 9.; c += fr * yansi(reflect(-v, n), pu) * mix(ao * ao * mix(.55, .06, pu), ao, met) * (.45 + .55 * s * step(0., nl) + .2 * met);
  c = mix(c, a * 1.5, clamp(vE.y + uIsi, 0., 1.)); c = pus(c, vW); o = vec4(ton(c), uRenk.a < 1. ? uRenk.a + pow(1. - nv, 3.) * .55 : 1.); }`;
const KEMIKLI = 'layout(location=3) in vec4 kb; layout(location=4) in vec4 ka; uniform mat4 uKe[20]; mat4 deri(){ return uKe[int(kb.x)] * ka.x + uKe[int(kb.y)] * ka.y + uKe[int(kb.z)] * ka.z + uKe[int(kb.w)] * ka.w; }';
const IVS = `${BAS}layout(location=0) in vec4 p; layout(location=1) in vec4 n; layout(location=2) in vec2 u; ${KEMIKLI} uniform mat4 uPV; uniform mat4 uM; out vec3 vN; out vec3 vW; out vec2 vU; out vec3 vB; out float vOn;
void main(){ mat4 g = uM * deri(); vec4 w = g * vec4(p.xyz * 3.2767, 1.); vW = w.xyz; vN = mat3(g) * n.xyz; vU = u; vB = p.xyz * 3.2767; vOn = n.z; gl_Position = uPV * w; }`;
const IFS = `${BAS}in vec3 vN; in vec3 vW; in vec2 vU; in vec3 vB; in float vOn; out vec4 o; ${ORTAK} uniform sampler2D uT; uniform sampler2D uTn; uniform sampler2D uTm; uniform sampler2D uS; uniform vec3 uForma; uniform vec3 uTen; uniform vec3 uSac; uniform float uBas; uniform vec2 uYuz; uniform float uAl;
void main(){
  vec4 t = texture(uT, vU); if (t.a < .4 || ign(gl_FragCoord.xy) > uAl) discard; vec3 a = t.rgb; vec3 n0 = normalize(vN); vec3 v = normalize(uGoz - vW); vec3 e = texture(uTn, vU).xyz; vec3 m = texture(uTm, vU).rgb; float par = e.z; float ten = m.b; float giysi = m.r; float sac = m.g; vec3 n = teget(n0, vW, vU, (e.xy * 2. - 1.) * 1.25);
  a = mix(a, a / .305 * uForma, giysi); a = mix(a, a * uTen, ten); a = mix(a, a * uSac, sac);
  if (uYuz.y > 0. && uBas > .5) { vec2 f = vec2(vB.x / .18 + .5, (uYuz.x - vB.y) / .23); if (all(greaterThan(f, vec2(0.))) && all(lessThan(f, vec2(1.)))) { vec4 y = texture(uS, f); float g = y.a * smoothstep(.05, .4, vOn); a = mix(a, dogru(y.rgb / max(y.a, .01)), g); ten = max(ten, g); n = normalize(mix(n, n0, g * .6)); par *= 1. - .5 * g; } }
  float hl = dot(n, uGun); float s = hl > -.35 ? golge(vW, n0) : 0.; vec3 tr = mix(vec3(0.), vec3(.42, .16, .09), ten); vec3 nl = clamp((hl + tr) / (1. + tr), 0., 1.) * s; float nv = max(dot(n, v), 0.); vec3 orta = ortam(vW + vec3(0., 1.4, 0.), n) * (.7 + .3 * smoothstep(-.6, .5, n.y));
  float pu = mix(mix(.86, .62, giysi * .4), .46, ten); pu = mix(pu, .5, sac); vec3 c = a * (orta + uGunR * nl); float gk = mix(.35 + par * 2.2, .55 + par * 3.4, ten); c += uGunR * s * max(hl, 0.) * ggx(n, v, uGun, pu) * .04 * 10. * gk; c += gok(reflect(-v, n)) * pow(1. - nv, 5.) * .22 * gk; c += (1. - ten) * (1. - sac) * a * orta * pow(1. - nv, 3.) * .7;
  c = pus(c, vW); o = vec4(ton(c), 1.); }`;
const G1 = `${BAS}layout(location=0) in vec3 p; layout(location=2) in vec2 u; layout(location=4) in vec4 k; uniform mat4 uPV; uniform mat4 uM; ${SAL} out vec2 vU; flat out float vK; void main(){ vU = u; vK = k.x * 255.; gl_Position = uPV * vec4(salin((uM * vec4(p, 1.)).xyz, k.w), 1.); }`;
const G1F = `${BAS}in vec2 vU; flat in float vK; uniform sampler2DArray uA; uniform float uYa; out vec4 o; void main(){ if (abs(vK - uYa) < .5 && texture(uA, vec3(vU, vK)).a < .5) discard; o = vec4(1.); }`;
const G2 = `${BAS}layout(location=0) in vec4 p; ${KEMIKLI} uniform mat4 uPV; uniform mat4 uM; void main(){ gl_Position = uPV * uM * deri() * vec4(p.xyz * 3.2767, 1.); }`;
const GF = `${BAS}out vec4 o; void main(){ o = vec4(1.); }`;
const PVS = `${BAS}out vec2 vU; void main(){ vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); vU = p; gl_Position = vec4(p * 2. - 1., 1., 1.); }`;
const GOK = `${BAS}in vec2 vU; out vec4 o; ${ORTAK} uniform mat4 uTe; uniform float uSa;
float h(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); } float g(vec2 p){ vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1., 0.)), f.x), mix(h(i + vec2(0., 1.)), h(i + 1.), f.x), f.y); }
void main(){ vec4 a = uTe * vec4(vU * 2. - 1., 1., 1.); vec3 d = normalize(a.xyz / a.w - uGoz); vec3 c = gok(d); if (d.y > .02) { vec2 q = d.xz / (d.y + .12) * 1.4 + uSa * .008; float b = 0.; float w = .5; for (int i = 0; i < 5; i++) { b += g(q) * w; q = q * 2.03 + 7.1; w *= .5; } float k = smoothstep(.5, .82, b) * smoothstep(.02, .22, d.y); c = mix(c, vec3(1.2, 1.17, 1.12), k * .85); } c = mix(c, uSis.rgb, exp(-max(d.y, 0.) * 13.) * .85); o = vec4(ton(c), 1.); }`;
const TVS = `${BAS}layout(location=0) in vec4 y; layout(location=1) in vec4 r; uniform mat4 uPV; uniform vec3 uSag; uniform vec3 uUst; out vec2 vU; out vec4 vR; void main(){ vec2 k = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2. - 1.; vU = k; vR = r; gl_Position = uPV * vec4(y.xyz + (uSag * k.x + uUst * k.y) * y.w, 1.); }`;
const TFS = `${BAS}in vec2 vU; in vec4 vR; out vec4 o; void main(){ float a = smoothstep(1., .15, length(vU)) * vR.a; o = vec4(vR.rgb * a, a); }`;
const EVS = `${BAS}uniform mat4 uPV; uniform vec4 uYe; uniform vec2 uBo; uniform vec3 uSag; uniform vec3 uUst; out vec2 vU; void main(){ vec2 k = vec2(gl_VertexID & 1, gl_VertexID >> 1); vU = vec2(k.x, 1. - k.y); k = k * 2. - 1.; gl_Position = uPV * vec4(uYe.xyz + uSag * k.x * uBo.x + uUst * k.y * uBo.y, 1.); }`;
const EFS = `${BAS}in vec2 vU; uniform sampler2D uT; uniform float uAl; out vec4 o; void main(){ o = texture(uT, vU) * uAl; }`;
const BUL = `${BAS}in vec2 vU; uniform sampler2D uT; uniform vec4 uAd; out vec4 o; void main(){ vec4 s = vec4(0.); float t = 0.; if (uAd.w < 1.5) { for (int i = 0; i < 4; i++) { vec4 c = texture(uT, vU + (vec2(i & 1, i >> 1) - .5) * uAd.xy * 2.); float l = max(c.r, max(c.g, c.b)); s += vec4(c.rgb * smoothstep(uAd.z, 1., l), 1.); } t = 4.; } else for (int i = -5; i <= 5; i++) { float w = exp(-float(i * i) / 12.); s += texture(uT, vU + uAd.xy * float(i)) * w; t += w; } o = s / t; }`;
const SON = `${BAS}in vec2 vU; uniform sampler2D uT; uniform sampler2D uU; uniform vec4 uAd; uniform vec2 uOr; out vec4 o; void main(){ vec2 d = vU - uOr; float r = dot(d * vec2(uAd.w, 1.), d * vec2(uAd.w, 1.)); vec3 c = texture(uT, vU).rgb; if (uAd.x > 0.) { float g = smoothstep(.02, .3, r) * uAd.x; c *= .25; for (int i = 1; i < 6; i++) c += texture(uT, vU - d * g * float(i) * .2).rgb * .15; } c = 1. - (1. - c) * (1. - texture(uU, vU).rgb * uAd.y); float l = dot(c, vec3(.3, .59, .11)); c = mix(vec3(l), c, 1.08); c = mix(c, c * c * (3. - 2. * c), .28); c *= mix(vec3(.97, .99, 1.04), vec3(1.03, 1., .95), smoothstep(.15, .8, l)); vec2 k = vU - .5; c *= 1. - .3 * smoothstep(.2, .75, dot(k, k) * 1.6); o = vec4(c, 1.); }`;
const onalti = (h) => [(h >> 16 & 255) / 255, (h >> 8 & 255) / 255, (h & 255) / 255];
export const ENB = 512;
let bilinen = null; // bu telefona uyan çözünürlük sonraki koşuya kalır

/** Motoru kurar; WebGL2 yoksa null. katman: doku dizisindeki yüzey sayısı, yaprak: saydam delikli katmanın numarası. */
export function sokakMotoru(tuval, katman, yaprak) {
  const g = tuval.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' }); if (!g) return null;
  const derle = (vs, fs) => {
    const p = g.createProgram(); for (const [t, s] of [[g.VERTEX_SHADER, vs], [g.FRAGMENT_SHADER, fs]]) { const h = g.createShader(t); g.shaderSource(h, s); g.compileShader(h); if (!g.getShaderParameter(h, g.COMPILE_STATUS) && !g.isContextLost()) throw new Error(`Gölgelendirici: ${g.getShaderInfoLog(h)}`); g.attachShader(p, h); }
    g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS) && !g.isContextLost()) throw new Error(`Gölgelendirici: ${g.getProgramInfoLog(p)}`); const u = {}; const n = g.getProgramParameter(p, g.ACTIVE_UNIFORMS) ?? 0; for (let i = 0; i < n; i++) { const a = g.getActiveUniform(p, i); u[a.name] = g.getUniformLocation(p, a.name); } return { p, u };
  };
  let P; let H = null; let golgeH; let dizi; let bos; let tozVao; let tozT; const aglar = []; const dokular = []; const yuzeyler = []; const aniz = g.getExtension('EXT_texture_filter_anisotropic'); const GB = 2048;
  const oz = (i, n, tur, nrm, adim, yer) => { g.enableVertexAttribArray(i); g.vertexAttribPointer(i, n, tur, nrm, adim, yer); };
  const agYukle = (a) => {
    a.vao = g.createVertexArray(); g.bindVertexArray(a.vao); a.vt = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, a.vt); g.bufferData(g.ARRAY_BUFFER, a.veri, g.STATIC_DRAW); a.st = g.createBuffer(); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, a.st); g.bufferData(g.ELEMENT_ARRAY_BUFFER, a.sira, g.STATIC_DRAW); a.tip = a.sira instanceof Uint32Array ? g.UNSIGNED_INT : g.UNSIGNED_SHORT;
    if (a.insan) { oz(0, 4, g.SHORT, true, 24, 0); oz(1, 4, g.BYTE, true, 24, 8); oz(2, 2, g.UNSIGNED_SHORT, true, 24, 12); oz(3, 4, g.UNSIGNED_BYTE, false, 24, 16); oz(4, 4, g.UNSIGNED_BYTE, true, 24, 20); } else { oz(0, 3, g.FLOAT, false, 32, 0); oz(1, 4, g.BYTE, true, 32, 12); oz(2, 2, g.FLOAT, false, 32, 16); oz(3, 4, g.UNSIGNED_BYTE, true, 32, 24); oz(4, 4, g.UNSIGNED_BYTE, true, 32, 28); }
    g.bindVertexArray(null);
  };
  const suz = (hedef, min, tekrar) => { g.texParameteri(hedef, g.TEXTURE_MIN_FILTER, min); g.texParameteri(hedef, g.TEXTURE_MAG_FILTER, g.LINEAR); for (const k of [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T]) g.texParameteri(hedef, k, tekrar ? g.REPEAT : g.CLAMP_TO_EDGE); if (aniz && min !== g.LINEAR) g.texParameterf(hedef, aniz.TEXTURE_MAX_ANISOTROPY_EXT, 6); };
  const dokuYukle = (d) => { d.t ??= g.createTexture(); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, d.t); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !!d.carpik); g.texImage2D(g.TEXTURE_2D, 0, d.srgb ? g.SRGB8_ALPHA8 : g.RGBA, g.RGBA, g.UNSIGNED_BYTE, d.kaynak); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); g.generateMipmap(g.TEXTURE_2D); suz(g.TEXTURE_2D, g.LINEAR_MIPMAP_LINEAR, false); };
  const bagla = (yer, t, hedef = g.TEXTURE_2D) => { g.activeTexture(g.TEXTURE0 + yer); g.bindTexture(hedef, t); };
  const diziYaz = () => { for (const [e, t] of dizi.entries()) { bagla(0, t, g.TEXTURE_2D_ARRAY); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); yuzeyler.forEach((y, i) => { if (y) g.texSubImage3D(g.TEXTURE_2D_ARRAY, 0, 0, 0, i, ENB, ENB, 1, g.RGBA, g.UNSIGNED_BYTE, y[e]); }); g.generateMipmap(g.TEXTURE_2D_ARRAY); } };
  const kur = () => {
    P = { so: derle(SVS, SFS), in: derle(IVS, IFS), g1: derle(G1, G1F), g2: derle(G2, GF), gok: derle(PVS, GOK), toz: derle(TVS, TFS), et: derle(EVS, EFS), bul: derle(PVS, BUL), son: derle(PVS, SON) }; H = null;
    const t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); g.texStorage2D(g.TEXTURE_2D, 1, g.DEPTH_COMPONENT24, GB, GB); for (const [k, x] of [[g.TEXTURE_COMPARE_MODE, g.COMPARE_REF_TO_TEXTURE], [g.TEXTURE_COMPARE_FUNC, g.LEQUAL], [g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR]]) g.texParameteri(g.TEXTURE_2D, k, x);
    const f = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, f); g.framebufferTexture2D(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.TEXTURE_2D, t, 0); g.drawBuffers([g.NONE]); g.bindFramebuffer(g.FRAMEBUFFER, null); golgeH = { t, f };
    dizi = [g.SRGB8_ALPHA8, g.RGBA8].map((b) => { const d = g.createTexture(); bagla(0, d, g.TEXTURE_2D_ARRAY); g.texStorage3D(g.TEXTURE_2D_ARRAY, 10, b, ENB, ENB, katman); suz(g.TEXTURE_2D_ARRAY, g.LINEAR_MIPMAP_LINEAR, true); return d; }); if (yuzeyler.length) diziYaz();
    const c = document.createElement('canvas'); c.width = c.height = 1; bos = { kaynak: c }; dokuYukle(bos); P.bosVao = g.createVertexArray(); aglar.forEach(agYukle); for (const d of dokular) { d.t = null; dokuYukle(d); }
    tozVao = g.createVertexArray(); g.bindVertexArray(tozVao); tozT = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, tozT); oz(0, 4, g.FLOAT, false, 32, 0); oz(1, 4, g.FLOAT, false, 32, 16); g.vertexAttribDivisor(0, 1); g.vertexAttribDivisor(1, 1); g.bindVertexArray(null);
  };
  kur(); const kayip = (e) => e.preventDefault(); tuval.addEventListener('webglcontextlost', kayip); tuval.addEventListener('webglcontextrestored', kur);
  let oran = Math.min(bilinen?.oran ?? 2, window.devicePixelRatio || 1); let son = 0; let agir = 0; let sade = bilinen?.sade ?? 0;
  const hizBak = () => { const t = performance.now(); const f = t - son; son = t; if (f > 1500) return; const pay = f > 40 ? 0.12 : 0.05; agir = agir * (1 - pay) + (f > 24 ? pay : 0); if (agir > 0.7) { if (oran > 1.35) oran = Math.max(1.35, oran - 0.35); else if (sade < 1) sade = 1; else if (oran > 0.9) oran = Math.max(0.9, oran - 0.2); else sade = 2; agir = 0; bilinen = { oran, sade }; } };
  const katmanKur = (w, h) => { const t = g.createTexture(); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, t); g.texStorage2D(g.TEXTURE_2D, 1, g.RGBA8, w, h); suz(g.TEXTURE_2D, g.LINEAR, false); const f = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, f); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, t, 0); return { t, f, w, h }; };
  const hedefKur = (w, h) => {
    if (H?.w === w && H.h === h) return; if (H) { for (const k of [H.a, H.c, H.d]) { g.deleteTexture(k.t); g.deleteFramebuffer(k.f); } g.deleteRenderbuffer(H.r); g.deleteRenderbuffer(H.z); g.deleteFramebuffer(H.ms); }
    const y = (n) => Math.max(2, Math.round(n / 4)); H = { w, h, a: katmanKur(w, h), c: katmanKur(y(w), y(h)), d: katmanKur(y(w), y(h)), r: g.createRenderbuffer(), z: g.createRenderbuffer(), ms: g.createFramebuffer() };
    g.bindRenderbuffer(g.RENDERBUFFER, H.r); g.renderbufferStorageMultisample(g.RENDERBUFFER, 4, g.RGBA8, w, h); g.bindRenderbuffer(g.RENDERBUFFER, H.z); g.renderbufferStorageMultisample(g.RENDERBUFFER, 4, g.DEPTH_COMPONENT24, w, h); g.bindFramebuffer(g.FRAMEBUFFER, H.ms); g.framebufferRenderbuffer(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.RENDERBUFFER, H.r); g.framebufferRenderbuffer(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.RENDERBUFFER, H.z);
  };
  const gecir = (p, hedef, ad, kaynak) => { g.bindFramebuffer(g.FRAMEBUFFER, hedef?.f ?? null); g.viewport(0, 0, hedef?.w ?? tuval.width, hedef?.h ?? tuval.height); g.useProgram(p.p); g.bindVertexArray(P.bosVao); g.uniform4f(p.u.uAd, ...ad); kaynak.forEach((t, i) => { bagla(i, t); g.uniform1i(p.u[['uT', 'uU'][i]], i); }); g.drawArrays(g.TRIANGLES, 0, 3); };
  const agBas = (n) => { g.bindVertexArray(n.a.vao); const bas = n.a.bas ?? 0; const say = n.sade ? n.a.temel ?? n.a.n : n.a.n; g.drawElements(g.TRIANGLES, say, n.a.tip ?? n.a.govde.tip, bas * (n.a.govde ?? n.a).sira.BYTES_PER_ELEMENT); };

  /** kare: {pv, ters, goz, gun, gunR, golge: {m: matris, pay}, poz, sis: [r, g, b, uzaklık], sure, hizli: bulanıklık, orta: [x, y], l: parçalar, kisi: insanlar, toz: Float32Array, tozN, etiket}
      Parça: {a, m, r: renk, s: saydamlık, i: ışıma, g: gölge düşürsün, sade} · Kişi: {parca, m, ke, forma, ten, sac, yuz, yuzY, al} */
  function ciz(q) {
    if (g.isContextLost()) return; hizBak(); const w = Math.max(2, Math.round(tuval.clientWidth * oran)); const h = Math.max(2, Math.round(tuval.clientHeight * oran)); if (tuval.width !== w || tuval.height !== h) { tuval.width = w; tuval.height = h; } hedefKur(w, h); const gu = Math.hypot(...q.gun); const gun = q.gun.map((x) => x / gu); const gm = q.golge.m;
    g.enable(g.DEPTH_TEST); g.depthMask(true); g.disable(g.BLEND); g.disable(g.CULL_FACE); g.bindFramebuffer(g.FRAMEBUFFER, golgeH.f); g.viewport(0, 0, GB, GB); g.clear(g.DEPTH_BUFFER_BIT); g.enable(g.POLYGON_OFFSET_FILL); g.polygonOffset(2, 3);
    g.useProgram(P.g1.p); g.uniformMatrix4fv(P.g1.u.uPV, false, gm); g.uniform1f(P.g1.u.uSa, q.sure); g.uniform1f(P.g1.u.uYa, yaprak); bagla(0, dizi[0], g.TEXTURE_2D_ARRAY); g.uniform1i(P.g1.u.uA, 0); for (const n of q.l) { if (n.g === false || n.s !== undefined) continue; g.uniformMatrix4fv(P.g1.u.uM, false, n.m); agBas(n); }
    g.useProgram(P.g2.p); g.uniformMatrix4fv(P.g2.u.uPV, false, gm); for (const k of q.kisi) { g.uniformMatrix4fv(P.g2.u.uM, false, k.m); g.uniformMatrix4fv(P.g2.u['uKe[0]'], false, k.ke); for (const p of k.parca) agBas(p); } g.disable(g.POLYGON_OFFSET_FILL);
    g.bindFramebuffer(g.FRAMEBUFFER, H.ms); g.viewport(0, 0, w, h); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT);
    const ortak = (p) => { const u = p.u; g.useProgram(p.p); g.uniformMatrix4fv(u.uPV, false, q.pv); g.uniformMatrix4fv(u.uGM, false, gm); g.uniform3fv(u.uGoz, q.goz); g.uniform3fv(u.uGun, gun); g.uniform3fv(u.uGunR, q.gunR); g.uniform1f(u.uPay, q.golge.pay); g.uniform1f(u.uGb, GB); g.uniform1f(u.uPoz, q.poz); g.uniform4fv(u.uSis, q.sis); g.uniform1f(u.uSade, sade ? 1 : 0); bagla(1, golgeH.t); g.uniform1i(u.uGo, 1); return u; };
    let u = ortak(P.in); g.uniform1i(u.uT, 2); g.uniform1i(u.uTn, 3); g.uniform1i(u.uTm, 4); g.uniform1i(u.uS, 0);
    for (const k of q.kisi) { g.uniformMatrix4fv(u.uM, false, k.m); g.uniformMatrix4fv(u['uKe[0]'], false, k.ke); g.uniform3fv(u.uForma, k.forma); g.uniform3fv(u.uTen, k.ten); g.uniform3fv(u.uSac, k.sac); g.uniform1f(u.uAl, k.al ?? 1); bagla(0, (k.yuz ?? bos).t); for (const p of k.parca) { bagla(2, p.t.t); bagla(3, p.nr.t); bagla(4, p.ms.t); g.uniform1f(u.uBas, p.bas_ ? 1 : 0); g.uniform2f(u.uYuz, k.yuzY, k.yuz ? 1 : 0); agBas(p); } }
    u = ortak(P.so); g.uniform1f(u.uSa, q.sure); bagla(2, dizi[0], g.TEXTURE_2D_ARRAY); bagla(3, dizi[1], g.TEXTURE_2D_ARRAY); g.uniform1i(u.uA, 2); g.uniform1i(u.uB, 3);
    const bas = (n) => { g.uniformMatrix4fv(u.uM, false, n.m); g.uniformMatrix3fv(u.uN, false, normal3(n.m)); g.uniform4f(u.uRenk, ...onalti(n.r ?? 0xffffff), n.s ?? 1); g.uniform1f(u.uIsi, n.i ?? 0); agBas(n); };
    for (const n of q.l) if (n.s === undefined) bas(n);
    ortak(P.gok); g.uniformMatrix4fv(P.gok.u.uTe, false, q.ters); g.uniform1f(P.gok.u.uSa, q.sure); g.bindVertexArray(P.bosVao); g.depthFunc(g.LEQUAL); g.depthMask(false); g.drawArrays(g.TRIANGLES, 0, 3); g.depthFunc(g.LESS);
    g.enable(g.BLEND); const sy = q.l.filter((n) => n.s !== undefined); if (sy.length) { g.useProgram(P.so.p); g.blendFunc(g.SRC_ALPHA, g.ONE_MINUS_SRC_ALPHA); u = P.so.u; for (const n of sy) bas(n); }
    g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); const yon = (p) => { g.useProgram(p.p); g.uniformMatrix4fv(p.u.uPV, false, q.pv); g.uniform3fv(p.u.uSag, q.sag); g.uniform3fv(p.u.uUst, q.ust); };
    if (q.tozN) { yon(P.toz); g.bindVertexArray(tozVao); g.bindBuffer(g.ARRAY_BUFFER, tozT); g.bufferData(g.ARRAY_BUFFER, q.toz.subarray(0, q.tozN * 8), g.DYNAMIC_DRAW); g.drawArraysInstanced(g.TRIANGLE_STRIP, 0, 4, q.tozN); }
    if (q.etiket?.length) { yon(P.et); g.bindVertexArray(P.bosVao); g.uniform1i(P.et.u.uT, 0); for (const e of q.etiket) { bagla(0, e.d.t); g.uniform4f(P.et.u.uYe, e.p[0], e.p[1], e.p[2], 1); g.uniform2f(P.et.u.uBo, e.b[0], e.b[1]); g.uniform1f(P.et.u.uAl, e.al ?? 1); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); } }
    g.disable(g.BLEND); g.depthMask(true); g.bindFramebuffer(g.READ_FRAMEBUFFER, H.ms); g.bindFramebuffer(g.DRAW_FRAMEBUFFER, H.a.f); g.blitFramebuffer(0, 0, w, h, 0, 0, w, h, g.COLOR_BUFFER_BIT, g.NEAREST); g.disable(g.DEPTH_TEST);
    if (!sade) { gecir(P.bul, H.c, [1 / w, 1 / h, 0.8, 1], [H.a.t]); gecir(P.bul, H.d, [1.3 / H.c.w, 0, 0, 2], [H.c.t]); gecir(P.bul, H.c, [0, 1.3 / H.c.h, 0, 2], [H.d.t]); }
    g.useProgram(P.son.p); g.uniform2f(P.son.u.uOr, ...q.orta); gecir(P.son, null, [sade > 1 ? 0 : q.hizli, sade ? 0 : 0.55, 0, w / h], [H.a.t, sade ? bos.t : H.c.t]); g.bindVertexArray(null);
  }
  return {
    ciz,
    /** Doku dizisini doldurur: [[renk, ayrıntı], …] ENB×ENB resimler */
    yuzeyKoy: (l) => { yuzeyler.length = 0; yuzeyler.push(...l); diziYaz(); },
    ag: (a) => { a.n = a.sira.length; agYukle(a); aglar.push(a); return a; },
    insan: (y) => { const a = { insan: true, veri: y.veri, sira: y.sira }; agYukle(a); aglar.push(a); return y.parca.map(([bas, n]) => ({ a: { govde: a, get vao() { return a.vao; }, bas, n } })); },
    doku: (kaynak, d) => { if (d) { d.kaynak = kaynak; dokuYukle(d); return d; } const y = { kaynak, carpik: true }; dokuYukle(y); dokular.push(y); return y; },
    resim: (kaynak, srgb) => { const y = { kaynak, srgb }; dokuYukle(y); dokular.push(y); return y; },
    durum: () => ({ oran, sade }),
    kapat: () => { tuval.removeEventListener('webglcontextlost', kayip); tuval.removeEventListener('webglcontextrestored', kur); g.getExtension('WEBGL_lose_context')?.loseContext(); },
  };
}
/** Güneşin gözünden dikdörtgen gölge alanı: yarı en × yarı boy (metre). */
export function gunesten(gun, m, en, boy) { const u = Math.hypot(...gun); const y = gun.map((x) => x / u); const R = 40; const o = new Float32Array([1 / en, 0, 0, 0, 0, 1 / boy, 0, 0, 0, 0, -1 / R, 0, 0, 0, -1, 1]); return carp4(o, bakis(m.map((x, i) => x + y[i] * R), m)); }
