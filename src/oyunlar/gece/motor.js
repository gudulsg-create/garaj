// Garaj — Gece Postası'nın WebGL2 motoru. Dış kütüphane yok. Işıma şiddeti sahnenin alfa kanalında tutulur, parlama ondan üretilir.
import { KOSE } from './model.js';
import { KUTU, NOKTA } from './sehir.js';

// ---------- 4×4 matrisler (sütun öncelikli) ----------
export function carp4(a, b) { const o = new Float32Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) o[j * 4 + i] = a[i] * b[j * 4] + a[4 + i] * b[j * 4 + 1] + a[8 + i] * b[j * 4 + 2] + a[12 + i] * b[j * 4 + 3]; return o; }
export function perspektif(aci, oran, yakin, uzak) { const f = 1 / Math.tan(aci / 2); const k = 1 / (yakin - uzak); return new Float32Array([f / oran, 0, 0, 0, 0, f, 0, 0, 0, 0, (uzak + yakin) * k, -1, 0, 0, 2 * uzak * yakin * k, 0]); }
export function bakis(g, h) {
  const bir = (v) => { const u = Math.hypot(...v); return v.map((x) => x / u); }; const z = bir(g.map((v, i) => v - h[i])); const x = bir([z[2], 0, -z[0]]); const y = [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]]; const n = (a) => -(a[0] * g[0] + a[1] * g[1] + a[2] * g[2]);
  return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, n(x), n(y), n(z), 1]);
}
/** Taşı · z'de döndür (burun) · x'te döndür (yatış) · ölçekle */
export function yer(x, y, z, burun = 0, yatis = 0, o = 1) { const c = Math.cos(burun); const s = Math.sin(burun); const d = Math.cos(yatis); const e = Math.sin(yatis); return new Float32Array([c * o, s * o, 0, 0, -s * d * o, c * d * o, e * o, 0, s * e * o, -c * e * o, d * o, 0, x, y, z, 1]); }

const BAS = '#version 300 es\nprecision highp float;\n';
const SIS = `
const vec3 UFUK = vec3(.30,.19,.40);
vec3 sisle(vec3 c, float d, float y, out float k){ k = 1. - exp(-pow(max(d - 90., 0.) / 330., 1.25)); k *= mix(1., .5, clamp(y / 260., 0., 1.)); return mix(c, mix(UFUK, vec3(.10,.12,.30), clamp(y / 210., 0., 1.)), k); }
float h1(vec2 p){ p = fract(p * vec2(.1031, .1973)); p += dot(p, p.yx + 33.33); return fract(p.x * p.y * 7.31); }
const vec3 AY = normalize(vec3(-.42,.62,.52));`;

const KUTU_VS = `${BAS}layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec3 k; layout(location=3) in vec3 b; layout(location=4) in vec3 r; layout(location=5) in vec2 t;
uniform mat4 uPV; uniform vec3 uOfs; uniform vec3 uGoz; out vec3 vN; out vec3 vR; out vec3 vY; out vec3 vB; out vec2 vT; out vec3 vW;
void main(){ vY = vec3(p.x + .5, p.y + .5, p.z + .5) * b; vB = b; vW = k + vec3(p.x, p.y + .5, p.z) * b + uOfs; vN = n; vR = r; vT = t; gl_Position = uPV * vec4(vW, 1.); }`;
const KUTU_FS = `${BAS}in vec3 vN; in vec3 vR; in vec3 vY; in vec3 vB; in vec2 vT; in vec3 vW; uniform vec3 uGoz; uniform float uT; uniform vec4 uIsik; out vec4 o;${SIS}
float cizgi(float x, float a, float b, float w){ return smoothstep(a - w, a + w, x) * (1. - smoothstep(b - w, b + w, x)); }
void main(){
  vec3 n = normalize(vN); vec3 c = vR; float isima = 0.; vec3 ek = vec3(0.); int tur = int(vT.x + .5); float d = distance(uGoz, vW); float yan = 1. - abs(n.y);
  float ay = max(dot(n, AY), 0.); float cadde = exp(-max(vW.y, 0.) / 9.) * exp(-abs(vW.z - 17.) / 34.);
  vec3 isik = vec3(.36,.40,.62) * (.55 + .25 * n.y) + vec3(.62,.72,1.) * ay * .75 + vec3(1.,.62,.3) * cadde * (yan * .85 + .35);
  float dl = distance(uIsik.xyz, vW); isik += vec3(1.,.8,.5) * uIsik.w * 34. / (24. + dl * dl);
  if (tur == 2) { c = vR; isik = vec3(1.); isima = 1.; }
  if (tur == 0 && yan > .5) {
    float s = vT.y; vec2 uv = vec2(abs(n.z) > .5 ? vY.x : vY.z, vY.y); float gen = abs(n.z) > .5 ? vB.x : vB.z; float tip = fract(s * 7.13);
    vec2 hc = tip < .45 ? vec2(2.7, 3.3) : tip < .7 ? vec2(1.7, 3.6) : tip < .87 ? vec2(4.6, 3.4) : vec2(2.1, 6.2);
    hc.x = gen / max(1., floor(gen / hc.x)); vec2 q = uv / hc; vec2 id = floor(q); vec2 f = fract(q); vec2 w = fwidth(q); float yakin = 1. - smoothstep(.30, .85, max(w.x, w.y));
    vec2 a = tip < .45 ? vec2(.24,.76) : tip < .7 ? vec2(.10,.90) : tip < .87 ? vec2(.06,.94) : vec2(.28,.72); vec2 dk = tip < .7 ? vec2(.26,.78) : tip < .87 ? vec2(.38,.80) : vec2(.10,.90);
    float cam = cizgi(f.x, a.x, a.y, w.x) * cizgi(f.y, dk.x, dk.y, w.y); float ust = step(uv.y, vB.y - 1.6); float z = h1(id + floor(s * 911.) + n.x * 17.); float oran = .20 + .42 * fract(s * 3.77);
    float yanik = step(z, oran); float kisa = .55 + .45 * fract(z * 57.); vec3 ton = mix(vec3(1.,.70,.34), vec3(1.,.86,.62), fract(z * 91.)); ton = mix(ton, vec3(.55,.82,1.), step(.86, fract(z * 133.))); ton = mix(ton, vec3(1.,.48,.62), step(.965, fract(z * 71.)));
    float titre = step(.992, fract(z * 401.)) * (.6 + .4 * sin(uT * 7. + z * 50.)); float gol = .72 + .5 * (1. - f.y); float alan = (a.y - a.x) * (dk.y - dk.x);
    float pen = mix(alan * oran, cam * yanik, yakin) * ust; vec3 pr = mix(vec3(1.,.74,.44), ton, yakin) * mix(.8, kisa * gol - titre * .5, yakin);
    c = mix(c, c * .42 + vec3(.02,.03,.06), cam * (1. - yanik) * yakin * ust); c *= .86 + .14 * step(.06, f.y); ek = pr * pen * 1.15; isima = pen * .62;
    float zemin = 1. - smoothstep(3.0, 3.3, uv.y); if (vB.y < 9. || abs(vW.z) > 20. ) { float vit = zemin * cizgi(fract(uv.x / 4.2), .08, .92, fwidth(uv.x / 4.2)) * step(.5, uv.y); float vz = h1(vec2(floor(uv.x / 4.2), s * 77.)); vec3 vc = vz < .3 ? vec3(1.,.42,.5) : vz < .55 ? vec3(.3,.92,.9) : vz < .8 ? vec3(1.,.78,.4) : vec3(.72,.5,1.); ek = mix(ek, vc * .85, vit * step(.25, vz)); isima = mix(isima, .6, vit * step(.25, vz)); }
  }
  if (tur == 3 && n.y > .5) { float x = vW.x - uOfsX(); }
  vec3 s = c * isik + ek; float k; s = sisle(s, d, vW.y, k); o = vec4(s, isima * (1. - k * .8)); }`;
const YOL = `if (tur == 3 && n.y > .5) { float y = vY.z / vB.z; float px = fwidth(vY.z); float orta = cizgi(vY.z, vB.z * .5 - .14, vB.z * .5 + .14, px) * step(.45, fract(vY.x / 7.)); float ken = cizgi(vY.z, .5, .8, px) + cizgi(vY.z, vB.z - .8, vB.z - .5, px); c = mix(c, vec3(.85,.8,.62), min(1., orta + ken) * .75); float g = fract(vY.x / 26.) - .5; ek += vec3(1.,.62,.28) * .30 * exp(-g * g * 26.) ; }
  if (tur == 4 && n.y > .5) { float px = fwidth(vY.z); float orta = cizgi(vY.z, vB.z * .5 - .3, vB.z * .5 + .3, px) * step(.42, fract(vY.x / 14.)); float esik = step(5., vY.x) * step(vY.x, 20.) * step(.45, fract(vY.z / 2.4)) * step(1.5, vY.z) * step(vY.z, vB.z - 1.5); float ken = cizgi(vY.z, .7, 1.1, px) + cizgi(vY.z, vB.z - 1.1, vB.z - .7, px); c = mix(c, vec3(.93,.93,.98), min(1., orta + esik + ken) * .9); }`;

const AG_VS = `${BAS}layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec4 r; uniform mat4 uPV; uniform mat4 uM; out vec3 vN; out vec4 vR; out vec3 vW; void main(){ vec4 w = uM * vec4(p, 1.); vW = w.xyz; vN = mat3(uM) * n; vR = r; gl_Position = uPV * w; }`;
const AG_FS = `${BAS}in vec3 vN; in vec4 vR; in vec3 vW; uniform vec3 uGoz; uniform float uSaydam; uniform float uParlak; out vec4 o;${SIS}
void main(){ vec3 g = normalize(uGoz - vW); vec3 n = normalize(vN); if (dot(n, g) < 0.) n = -n; float ay = max(dot(n, AY), 0.); float kenar = pow(1. - max(dot(n, g), 0.), 3.); float par = pow(max(dot(n, normalize(AY + g)), 0.), 42.) * uParlak;
  vec3 c = vR.rgb * (vec3(.42,.44,.62) * (.72 + .28 * n.y) + vec3(.92,.94,1.) * ay * .85 + vec3(1.,.55,.3) * max(-n.y, 0.) * .32) + vec3(.55,.65,1.) * kenar * .34 * (uSaydam < 1. ? .25 : 1.) + par; c = mix(c, vR.rgb * 1.12, vR.a); float k; c = sisle(c, distance(uGoz, vW), vW.y, k);
  if (uSaydam < 1.) { float a = smoothstep(.12, .95, dot(n, g)) * uSaydam; o = vec4(c * a, a); } else o = vec4(c, vR.a * .75); }`;

const NOKTA_VS = `${BAS}layout(location=0) in vec3 p; layout(location=1) in float c; layout(location=2) in vec3 r; layout(location=3) in float y; uniform mat4 uPV; uniform vec3 uOfs; uniform vec3 uGoz; uniform float uT; uniform float uPx; out vec3 vR;
void main(){ vec3 w = p + uOfs; gl_Position = uPV * vec4(w, 1.); float d = max(gl_Position.w, 1.); float s = y > 0. ? smoothstep(.55, .95, sin(uT * 3.2 + y * 2.)) : y < 0. ? .25 + .75 * smoothstep(.7, 1., sin(-uT * 6. - y * 6.5)) : 1.; float sis = exp(-max(d - 140., 0.) / 330.); vR = r * s * sis; gl_PointSize = clamp(c * uPx / d, 1.5, 260.); }`;
const NOKTA_FS = `${BAS}in vec3 vR; out vec4 o; void main(){ float d = length(gl_PointCoord - .5) * 2.; float a = exp(-d * d * 5.5) * (1. - smoothstep(.75, 1., d)); float c = exp(-d * d * 70.); o = vec4(vR * (a * .55 + c * .9), a * .35); }`;

const EKRAN_VS = `${BAS}out vec2 vU; void main(){ vec2 p = vec2(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1.); vU = p * .5 + .5; gl_Position = vec4(p, .99999, 1.); }`;
const GOK_FS = `${BAS}in vec2 vU; uniform mat4 uTers; uniform float uT; uniform float uKay; uniform vec2 uAyKonum; uniform float uOran; out vec4 o;${SIS}
float gur(vec2 p){ vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h1(i), h1(i + vec2(1.,0.)), f.x), mix(h1(i + vec2(0.,1.)), h1(i + 1.), f.x), f.y); }
float fbm(vec2 p){ return gur(p) * .5 + gur(p * 2.1 + 7.) * .27 + gur(p * 4.3 + 3.) * .15 + gur(p * 8.7) * .08; }
vec3 yildiz(vec2 u, float ol, float az){ vec2 q = u * ol; vec2 i = floor(q); vec2 f = fract(q) - .5; float z = h1(i + ol); if (z < az) return vec3(0.); vec2 k = (vec2(h1(i + 3.1), h1(i + 9.7)) - .5) * .7; float d = length(f - k); float r = fract(z * 317.); float par = .55 + .45 * sin(uT * (1.2 + r * 3.) + z * 90.); return mix(vec3(.7,.82,1.), vec3(1.,.86,.7), step(.7, r)) * exp(-d * d * (520. - 330. * r * r)) * par * (.5 + r); }
void main(){
  vec4 a = uTers * vec4(vU * 2. - 1., 1., 1.); vec3 g = normalize(a.xyz / a.w); float y = g.y; vec2 u = vec2(g.x / -g.z, y / -g.z) + vec2(uKay, 0.);
  vec3 c = mix(vec3(.36,.21,.42), vec3(.12,.13,.33), smoothstep(-.05, .24, y)); c = mix(c, vec3(.035,.05,.155), smoothstep(.16, .62, y)); c += vec3(.34,.15,.12) * exp(-max(y + .02, 0.) * 13.);
  float s = smoothstep(.03, .22, y); float bant = exp(-pow((u.y - .5 - u.x * .28 + .1 * gur(u * 3.)) * 3.4, 2.)); c += vec3(.17,.15,.32) * bant * fbm(u * 6. + 2.) * s * 1.1; vec3 yl = (yildiz(u, 26., .80) + yildiz(u + 4., 47., .72) * .7 + yildiz(u + 9., 80., .72 - bant * .25) * .42) * s;
  vec2 m = (vU * 2. - 1. - uAyKonum) * vec2(uOran, 1.); float R = .15; float d = length(m); float isi = .0;
  if (d < R) { vec3 n = vec3(m / R, sqrt(max(0., 1. - d * d / (R * R)))); float kr = fbm(n.xy * 3.1 + 5.); float cuk = smoothstep(.52, .62, kr) * .22 + smoothstep(.62, .5, gur(n.xy * 7. + 2.)) * .08; float isk = clamp(dot(n, normalize(vec3(-.35,.35,.8))) * 1.25, .0, 1.); vec3 ac = vec3(1.,.93,.78) * (1. - cuk) * (.25 + .85 * isk); float ke = smoothstep(R, R - .006, d); c = mix(c, ac, ke); yl *= 1. - ke; isi = .42 * ke * isk; }
  c += vec3(.62,.55,.5) * .22 * exp(-max(d - R, 0.) * 7.) * step(R - .003, d); o = vec4(c + yl, isi + dot(yl, vec3(.25))); }`;
const PARLA_FS = `${BAS}in vec2 vU; uniform sampler2D uS; uniform vec2 uAd; uniform float uIlk; out vec4 o;
vec3 al(vec2 u){ vec4 t = texture(uS, u); return uIlk > .5 ? t.rgb * clamp(t.a, 0., 1.) : t.rgb; }
void main(){ vec3 c = al(vU) * .227; c += (al(vU + uAd * 1.385) + al(vU - uAd * 1.385)) * .316; c += (al(vU + uAd * 3.231) + al(vU - uAd * 3.231)) * .0703; o = vec4(c, 1.); }`;
const SON_FS = `${BAS}in vec2 vU; uniform sampler2D uS; uniform sampler2D uA; uniform sampler2D uB; uniform float uSars; out vec4 o;
void main(){ vec3 c = texture(uS, vU).rgb; c += texture(uA, vU).rgb * .55 + texture(uB, vU).rgb * .85; c = c / (1. + max(vec3(0.), c - .75) * .55); float g = dot(c, vec3(.3,.59,.11)); c = mix(vec3(g), c, 1.12); vec2 q = vU - .5; c *= 1. - dot(q, q) * .55; c = mix(c, vec3(1.,.45,.3), uSars); float z = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453); o = vec4(c + (z - .5) / 160., 1.); }`;
const PUL_VS = `${BAS}uniform mat4 uPV; uniform vec4 uY; out vec2 vU; void main(){ vec2 p = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2. - 1.; vU = p * .5 + .5; gl_Position = uPV * vec4(uY.xyz + vec3(p * uY.w, 0.), 1.); }`;
const PUL_FS = `${BAS}in vec2 vU; uniform sampler2D uS; uniform vec4 uR; out vec4 o; void main(){ float d = length(vU - .5) * 2.; float a = 1. - smoothstep(.96, 1., d); if (uR.a > 0.) { float g = exp(-d * d * 3.5) * uR.a * (1. - smoothstep(.8, 1., d)); o = vec4(uR.rgb * g, 0.); if (g < .004) discard; return; } if (a < .5) discard; vec3 c = texture(uS, vec2(vU.x, 1. - vU.y)).rgb; c = mix(c, vec3(1.,.95,.84), smoothstep(.80, .84, d)); o = vec4(c * .96, .0); }`;

const KUTU_AG = (() => { const v = []; for (const [n, a, b] of [[[0, 0, 1], [1, 0, 0], [0, 1, 0]], [[0, 0, -1], [-1, 0, 0], [0, 1, 0]], [[1, 0, 0], [0, 0, -1], [0, 1, 0]], [[-1, 0, 0], [0, 0, 1], [0, 1, 0]], [[0, 1, 0], [1, 0, 0], [0, 0, -1]]]) for (const [s, t] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) v.push(...[0, 1, 2].map((i) => (n[i] + a[i] * s + b[i] * t) / 2), ...n); return new Float32Array(v); })();

/** Motoru kurar; WebGL2 yoksa null. */
export function motorKur(tuval) {
  const g = tuval.getContext('webgl2', { antialias: false, alpha: false, depth: false, powerPreference: 'high-performance' }); if (!g) return null;
  const derle = (vs, fs) => {
    const p = g.createProgram(); for (const [t, s] of [[g.VERTEX_SHADER, vs], [g.FRAGMENT_SHADER, fs]]) { const h = g.createShader(t); g.shaderSource(h, s); g.compileShader(h); if (!g.getShaderParameter(h, g.COMPILE_STATUS) && !g.isContextLost()) throw new Error(`Gölgelendirici: ${g.getShaderInfoLog(h)}`); g.attachShader(p, h); }
    g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS) && !g.isContextLost()) throw new Error(`Gölgelendirici: ${g.getProgramInfoLog(p)}`); const u = {}; const n = g.getProgramParameter(p, g.ACTIVE_UNIFORMS) ?? 0; for (let i = 0; i < n; i++) { const a = g.getActiveUniform(p, i); u[a.name] = g.getUniformLocation(p, a.name); } return { p, u };
  };
  const P = { kutu: derle(KUTU_VS, KUTU_FS.replace('if (tur == 3 && n.y > .5) { float x = vW.x - uOfsX(); }', YOL)), ag: derle(AG_VS, AG_FS), nokta: derle(NOKTA_VS, NOKTA_FS), gok: derle(EKRAN_VS, GOK_FS), parla: derle(EKRAN_VS, PARLA_FS), son: derle(EKRAN_VS, SON_FS), pul: derle(PUL_VS, PUL_FS) };
  const tampon = (veri, hedef = g.STATIC_DRAW) => { const b = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, b); g.bufferData(g.ARRAY_BUFFER, veri, hedef); return b; };
  const oznitelik = (l, boy, bolen = 0) => { let o = 0; for (const [yer_, n] of l) { g.enableVertexAttribArray(yer_); g.vertexAttribPointer(yer_, n, g.FLOAT, false, boy * 4, o * 4); g.vertexAttribDivisor(yer_, bolen); o += n; } };
  const birim = tampon(KUTU_AG); const bosVao = g.createVertexArray();
  const kutuVao = (veri, h) => { const vao = g.createVertexArray(); g.bindVertexArray(vao); g.bindBuffer(g.ARRAY_BUFFER, birim); oznitelik([[0, 3], [1, 3]], 6); const b = tampon(veri, h); oznitelik([[2, 3], [3, 3], [4, 3], [5, 2]], KUTU, 1); return { vao, b, n: veri.length / KUTU }; };
  const noktaVao = (veri, h) => { const vao = g.createVertexArray(); g.bindVertexArray(vao); const b = tampon(veri, h); oznitelik([[0, 3], [1, 1], [2, 3], [3, 1]], NOKTA); return { vao, b, n: veri.length / NOKTA }; };
  const agKur = (veri) => { const vao = g.createVertexArray(); g.bindVertexArray(vao); const b = tampon(veri); oznitelik([[0, 3], [1, 3], [2, 4]], KOSE); return { vao, b, n: veri.length / KOSE }; };
  const sil = (o) => { if (o) { g.deleteBuffer(o.b); g.deleteVertexArray(o.vao); } };

  // ---------- çizim hedefleri ----------
  let hedef = null; const doku = (w, h) => { const t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA8, w, h, 0, g.RGBA, g.UNSIGNED_BYTE, null); for (const [a, b] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, a, b); const f = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, f); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, t, 0); return { t, f, w, h }; };
  const boyutla = (w, h, ornek) => {
    if (hedef) { for (const d of [hedef.s, ...hedef.k]) { g.deleteTexture(d.t); g.deleteFramebuffer(d.f); } g.deleteRenderbuffer(hedef.rr); g.deleteRenderbuffer(hedef.rd); g.deleteFramebuffer(hedef.mf); }
    tuval.width = w; tuval.height = h; const s = doku(w, h); const k = [4, 4, 12, 12].map((b) => doku(Math.max(2, Math.round(w / b)), Math.max(2, Math.round(h / b)))); const o = Math.min(ornek, g.getParameter(g.MAX_SAMPLES)); const rr = g.createRenderbuffer(); const rd = g.createRenderbuffer(); const mf = g.createFramebuffer();
    g.bindRenderbuffer(g.RENDERBUFFER, rr); g.renderbufferStorageMultisample(g.RENDERBUFFER, o, g.RGBA8, w, h); g.bindRenderbuffer(g.RENDERBUFFER, rd); g.renderbufferStorageMultisample(g.RENDERBUFFER, o, g.DEPTH_COMPONENT24, w, h); g.bindFramebuffer(g.FRAMEBUFFER, mf); g.framebufferRenderbuffer(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.RENDERBUFFER, rr); g.framebufferRenderbuffer(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.RENDERBUFFER, rd); hedef = { w, h, s, k, rr, rd, mf };
  };
  let yuzDoku = null; const yuz = (kaynak) => { yuzDoku ??= g.createTexture(); g.bindTexture(g.TEXTURE_2D, yuzDoku); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, kaynak); g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); };

  /** sahne: {pv, ters, goz, t, kay, ay, isik, kutular: [{o, x}], aglar: [{o, m, saydam, parlak}], noktalar: [{o, x}], pul: [x, y, z, r] | null, golgeler, sars} */
  function ciz(q) {
    const { w, h } = hedef; const kul = (p) => { g.useProgram(p.p); return p.u; }; g.bindFramebuffer(g.FRAMEBUFFER, hedef.mf); g.viewport(0, 0, w, h); g.enable(g.DEPTH_TEST); g.depthMask(true); g.disable(g.BLEND); g.clear(g.DEPTH_BUFFER_BIT);
    let u = kul(P.kutu); g.enable(g.CULL_FACE); g.uniformMatrix4fv(u.uPV, false, q.pv); g.uniform3fv(u.uGoz, q.goz); g.uniform1f(u.uT, q.t); g.uniform4fv(u.uIsik, q.isik); for (const { o, x } of q.kutular) { g.uniform3f(u.uOfs, x, 0, 0); g.bindVertexArray(o.vao); g.drawArraysInstanced(g.TRIANGLES, 0, 30, o.n); }
    u = kul(P.ag); g.disable(g.CULL_FACE); g.uniformMatrix4fv(u.uPV, false, q.pv); g.uniform3fv(u.uGoz, q.goz); g.uniform1f(u.uSaydam, 1); for (const { o, m, saydam, parlak } of q.aglar) { if (saydam) continue; g.uniformMatrix4fv(u.uM, false, m); g.uniform1f(u.uParlak, parlak ?? 0.5); g.bindVertexArray(o.vao); g.drawArrays(g.TRIANGLES, 0, o.n); }
    if (q.pul && yuzDoku) { u = kul(P.pul); g.uniformMatrix4fv(u.uPV, false, q.pv); g.uniform4fv(u.uY, q.pul); g.uniform4f(u.uR, 0, 0, 0, 0); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, yuzDoku); g.uniform1i(u.uS, 0); g.bindVertexArray(bosVao); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); }
    g.depthFunc(g.LEQUAL); g.depthMask(false); u = kul(P.gok); g.uniformMatrix4fv(u.uTers, false, q.ters); g.uniform1f(u.uT, q.t); g.uniform1f(u.uKay, q.kay); g.uniform2fv(u.uAyKonum, q.ay); g.uniform1f(u.uOran, w / h); g.bindVertexArray(bosVao); g.drawArrays(g.TRIANGLES, 0, 3);
    g.enable(g.BLEND); g.blendFuncSeparate(g.ONE, g.ONE_MINUS_SRC_ALPHA, g.ZERO, g.ONE_MINUS_SRC_ALPHA); u = kul(P.ag); for (const { o, m, saydam } of q.aglar) { if (!saydam) continue; g.uniformMatrix4fv(u.uM, false, m); g.uniform1f(u.uSaydam, saydam); g.uniform1f(u.uParlak, 0); g.bindVertexArray(o.vao); g.drawArrays(g.TRIANGLES, 0, o.n); }
    g.blendFunc(g.ONE, g.ONE); u = kul(P.nokta); g.uniformMatrix4fv(u.uPV, false, q.pv); g.uniform1f(u.uT, q.t); g.uniform1f(u.uPx, h * q.odak); for (const { o, x } of q.noktalar) { if (!o.n) continue; g.uniform3f(u.uOfs, x, 0, 0); g.bindVertexArray(o.vao); g.drawArrays(g.POINTS, 0, o.n); }
    g.disable(g.BLEND); g.disable(g.DEPTH_TEST); g.bindFramebuffer(g.READ_FRAMEBUFFER, hedef.mf); g.bindFramebuffer(g.DRAW_FRAMEBUFFER, hedef.s.f); g.blitFramebuffer(0, 0, w, h, 0, 0, w, h, g.COLOR_BUFFER_BIT, g.NEAREST);
    // parlama: iki boyda bulanıklaştır
    u = kul(P.parla); g.activeTexture(g.TEXTURE0); g.uniform1i(u.uS, 0); g.bindVertexArray(bosVao); const gec = (a, b, dx, dy, ilk) => { g.bindFramebuffer(g.FRAMEBUFFER, b.f); g.viewport(0, 0, b.w, b.h); g.bindTexture(g.TEXTURE_2D, a.t); g.uniform2f(u.uAd, dx / b.w, dy / b.h); g.uniform1f(u.uIlk, ilk); g.drawArrays(g.TRIANGLES, 0, 3); };
    const [a, b, c, d] = hedef.k; gec(hedef.s, a, 0.6, 0.6, 1); gec(a, b, 1, 0, 0); gec(b, a, 0, 1, 0); gec(a, c, 1, 0, 0); gec(c, d, 0, 1, 0); gec(d, c, 1.8, 0, 0); gec(c, d, 0, 1.8, 0);
    g.bindFramebuffer(g.FRAMEBUFFER, null); g.viewport(0, 0, w, h); u = kul(P.son); for (const [i, t, l] of [[0, hedef.s.t, u.uS], [1, a.t, u.uA], [2, d.t, u.uB]]) { g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, t); g.uniform1i(l, i); } g.uniform1f(u.uSars, q.sars); g.drawArrays(g.TRIANGLES, 0, 3); g.activeTexture(g.TEXTURE0);
  }
  const yenile = (o, veri, boy) => { g.bindBuffer(g.ARRAY_BUFFER, o.b); g.bufferData(g.ARRAY_BUFFER, veri, g.DYNAMIC_DRAW); o.n = veri.length / boy; };
  return { g, boyutla, ciz, agKur, kutuVao, noktaVao, yenile, sil, yuz, kapat: () => g.getExtension('WEBGL_lose_context')?.loseContext() };
}
