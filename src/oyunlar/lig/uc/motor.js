// Garaj 3B — küçük WebGL2 motoru (src/uc/motor.js ile aynı; yalnız çim yüzeyi tam saha çizer): tek güneş, yumuşak gölge, parlak/metal yüzey, dokulu parça. Dış kütüphane yok.
import { carp4, bakis } from './temel.js';
import { dik, normal3 } from './matris.js';

const BAS = '#version 300 es\nprecision highp float;\nprecision highp sampler2DShadow;\n'; const GOLGE = 1024;
const VS = `${BAS}layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec4 r; uniform mat4 uPV; uniform mat4 uM; uniform mat3 uN; uniform mat4 uGM; uniform vec3 uGun; uniform float uPay; uniform vec4 uFile; out vec3 vN; out vec4 vR; out vec3 vW; out vec2 vU; out vec3 vG; layout(location=3) in vec4 kb; layout(location=4) in vec4 ka; uniform mat4 uKe[11]; uniform float uDe; mat4 govde(){ return uDe < .5 ? uM : uM * (uKe[int(kb.x)] * ka.x + uKe[int(kb.y)] * ka.y + uKe[int(kb.z)] * ka.z + uKe[int(kb.w)] * ka.w); }
void main(){ mat4 gv = govde(); vec4 w = gv * vec4(p, 1.); if (uFile.w != 0. && r.w < -.5) { vec3 f = w.xyz - uFile.xyz; w.xyz += vec3(sign(uFile.x) * .9, .12, 0.) * uFile.w * exp(-dot(f, f) * .55) * r.z; } vW = w.xyz; vN = normalize(uDe < .5 ? uN * n : mat3(gv) * n); vR = r; vU = p.xy * .5 + .5; vec4 g = uGM * vec4(w.xyz + vN * uPay + uGun * uPay, 1.); vG = g.xyz * .5 + .5; gl_Position = uPV * w; }`;
const FS = `${BAS}in vec3 vN; in vec4 vR; in vec3 vW; in vec2 vU; in vec3 vG; uniform vec3 uGoz; uniform vec3 uGun; uniform vec3 uGunR; uniform vec3 uUst; uniform vec3 uAlt; uniform vec4 uRenk; uniform vec2 uMad; uniform float uIsi; uniform sampler2D uS; uniform vec4 uK; uniform float uDoku; uniform vec4 uSis; uniform vec2 uSisY; uniform sampler2DShadow uGo; uniform float uCim; uniform vec3 uT[4]; uniform vec2 uTz; uniform float uCimG; uniform sampler2D uCD; uniform sampler2D uCN; uniform float uCV; out vec4 o;
vec3 dogru(vec3 c){ return c * c * (c * .305 + .695); }
float golge(){ if (vG.x < .01 || vG.x > .99 || vG.y < .01 || vG.y > .99 || vG.z > 1.) return 1.; float s = 0.; for (int i = 0; i < 5; i++) { vec2 k = i == 0 ? vec2(0.) : i == 1 ? vec2(1.1, .4) : i == 2 ? vec2(-.4, 1.1) : i == 3 ? vec2(-1.1, -.4) : vec2(.4, -1.1); s += texture(uGo, vec3(vG.xy + k / ${GOLGE}., vG.z)); } return s / 5.; }
vec3 yari(vec3 n){ return mix(uAlt, uUst, n.y * .5 + .5); }
vec3 cevre(vec3 r){ vec3 c = mix(uAlt, uUst, smoothstep(-.35, .5, r.y)); c += uUst * 1.6 * smoothstep(.72, .9, dot(r, normalize(vec3(-.45, .75, .5)))); c += uUst * .9 * smoothstep(.12, .0, abs(r.x - .62)) * smoothstep(-.1, .3, r.y); return c; }
float rast(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float gurultu(vec2 p){ vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(rast(i), rast(i + vec2(1., 0.)), f.x), mix(rast(i + vec2(0., 1.)), rast(i + vec2(1., 1.)), f.x), f.y); }
float cz(float d, float g){ return 1. - smoothstep(.065 - g * .3, .065 + g * .9, abs(d)); }
float kutu(vec2 p, vec2 a, vec2 b, float g){ vec2 d = max(a - p, p - b); return cz(max(d.x, d.y), g); }
float cok(vec2 p, float f, float g){ return mix(.5, gurultu(p * f), clamp(1.25 - g * f * 1.5, 0., 1.)); }
/* Her uzaklıkta piksel boyunda kalan sap dokusu: iki komşu ölçek arasında geçer. */
float tane(vec2 p, float g){ float L = clamp(log2(.42 / max(g, .0005)), 1., 6.6); float a = exp2(floor(L)); return mix(gurultu(p * a * vec2(1.25, .8)), gurultu(p * a * 2. * vec2(1.25, .8)), fract(L)); }
/* Çim: biçme yönü bakışa göre parlar, sap dokusu yakında görünür, uzakta ortalamaya yumuşar; kale önü ve orta alan yıpranır. */
vec3 cim(vec2 p){ float g = length(fwidth(p)); bool ant = uCim > 2.5; float uc = ant ? 9. : 52.5; vec2 bk = normalize(uGoz.xz - p + .001); float egik = clamp(uGoz.y / max(length(uGoz.xz - p), .1), 0., 1.);
  vec3 dk = vec3(1.); if (uCV > .5) { vec2 q = p * .55; vec3 t1 = dogru(texture(uCD, q).rgb); vec3 t2 = dogru(texture(uCD, mat2(.8, -.6, .6, .8) * p * .17).rgb); dk = mix(t1, t2, .35) / vec3(.062, .098, .026); dk = mix(vec3(dot(dk, vec3(.33))), dk, .35); }
  float sap = cok(p + gurultu(p * 5.) * .12, 46., g) * .5 + cok(p.yx * vec2(1., .32) + 9., 88., g) * .5; float obek = cok(p, 11., g) * .55 + cok(p + 31., 4.6, g) * .45; float iri = gurultu(p * .62) * .5 + gurultu(p * .17 + 3.) * .5; float kuru = smoothstep(.56, .86, gurultu(p * .34 + 17.) * .6 + obek * .4);
  vec2 pj = p + (gurultu(p * 2.3) - .5) * .16; float w = .05 + g; float sx = smoothstep(-w, w, sin(pj.x * .59840)) * 2. - 1.; float sy = smoothstep(-w, w, sin(pj.y * .46200)) * 2. - 1.; float serit = sx * (.05 + .13 * abs(bk.y)) + (ant ? 0. : sy * (.012 + .075 * abs(bk.x)));
  vec3 c = mix(vec3(.0095, .033, .0085), vec3(.044, .102, .024), clamp(.1 + sap * .4 + obek * .3 + (tane(p, g) - .32) * .62, 0., 1.)); if (uCV > .5) c = mix(vec3(.026, .07, .0165) * mix(vec3(1.), dk, .85), c, .22); c = mix(c, c * vec3(1.28, 1.05, .92), kuru * .4); c *= (1. + serit) * mix(.86, 1.12, iri) * mix(1.1, .97, egik); c = mix(c, vec3(dot(c, vec3(.3, .6, .1))) * vec3(.9, 1.14, .66), .1);
  vec2 kd = vec2(abs(p.x) - 49.8, p.y); float as = max(exp(-dot(kd * vec2(.42, .2), kd * vec2(.42, .2))), .55 * exp(-dot(p, p) * .06)); as = max(as, .5 * exp(-pow(abs(abs(p.x) - 41.5) * .9, 2.) - p.y * p.y * .5)); if (ant && p.x > 9.) as = 0.; float yam = smoothstep(.38, .72, gurultu(p * 1.9 + 5.) * .55 + obek * .45); c = mix(c, mix(vec3(.052, .052, .021), vec3(.078, .062, .034), sap), as * yam * .5);
  float iz = smoothstep(.8, .9, cok(p + 71., 3.1, g)) * smoothstep(.45, .7, gurultu(p * .21 + 40.)); c = mix(c, vec3(.045, .045, .02), iz * .25);
  vec2 ds = vec2(p.x > 0. ? p.x - uc : -52.5 - p.x, abs(p.y) - 34.); float dis = max(ds.x, ds.y);
  if (!ant) { float yol = smoothstep(3.6, 3.6 + max(g, .05), dis); vec3 z = mix(vec3(.028, .03, .05), vec3(.042, .044, .07), gurultu(p * 3.)); c = mix(c, z, yol); }
  else { float dg = smoothstep(2.4, 3.6, dis + obek * .8); vec3 z = mix(vec3(.018, .038, .01), vec3(.056, .085, .026), obek * .6 + sap * .4) * mix(.8, 1.15, iri); c = mix(c, z, dg); }
  vec2 q = vec2(ant ? -p.x : abs(p.x), p.y); float l = ant ? kutu(p, vec2(-52.5, -34.), vec2(9., 34.), g) : kutu(p, vec2(-52.5, -34.), vec2(52.5, 34.), g); l = max(l, cz(p.x, g) * step(abs(p.y), 34.)); l = max(l, cz(length(p) - 9.15, g) * step(p.x, uc)); l = max(l, 1. - smoothstep(.2, .2 + g, length(p)));
  l = max(l, kutu(q, vec2(36., -20.16), vec2(52.5, 20.16), g)); l = max(l, kutu(q, vec2(47., -9.16), vec2(52.5, 9.16), g)); l = max(l, 1. - smoothstep(.2, .2 + g, length(q - vec2(41.5, 0.)))); l = max(l, cz(length(q - vec2(41.5, 0.)) - 9.15, g) * step(q.x, 36.));
  vec2 k = vec2(52.5, 34.) - vec2(ant ? -p.x : abs(p.x), abs(p.y)); l = max(l, cz(length(k) - 1., g) * step(0., k.x) * step(0., k.y)); return mix(c, vec3(.5, .54, .47) * (.72 + sap * .5), l * clamp(.13 / max(g, .001), .35, 1.) * mix(.72, .95, smoothstep(.25, .6, obek * .5 + sap * .5))); }
/* Tribün: r.x yol boyu metre, r.y sıra, r.z deplasman. Her koltukta bir seyirci; uzakta ortalama renge yumuşar. */
vec3 tribun(vec4 r){ float en = .6; vec3 a = r.z > .5 ? uT[2] : uT[0]; vec3 b = r.z > .5 ? uT[3] : uT[1]; float sr = floor(r.y); float x = r.x / en + mod(sr, 2.) * .5; vec2 id = vec2(floor(x), sr); vec2 f = vec2(fract(x), fract(r.y)); float h = rast(id + 3.); float h2 = rast(id * 1.7 + 41.);
  float g = max(fwidth(r.x / en), fwidth(r.y)); float ko = mod(r.x, 13.8); float bos = uCim > 3.5 ? 1. : max(step(ko, 1.15), step(.95, h2)); vec3 zem = mix(a * .22 + .012, vec3(.02, .022, .035), .55); if (ko < 1.15) zem = vec3(.16, .165, .19) * (.6 + .4 * step(.5, f.y));
  if (uCim > 3.5 && ko >= 1.15) { float kl = smoothstep(.44, .38, abs(f.x - .5)); zem = mix(vec3(.05, .052, .062), a * (.34 + .2 * h), kl * step(.12, f.y) * step(f.y, .62)) * mix(.55, 1., smoothstep(0., .4, f.y)); zem = mix(zem, mix(vec3(.05, .052, .062), a * .38, .45), smoothstep(.4, 1., g)); return zem; }
  float zip = uTz.y * abs(sin(uTz.x * (5. + h * 3.) + h * 19. + r.x * .15)) * .26; float y = f.y - zip * .7; vec3 giy = h < .36 ? a : h < .6 ? b : h < .68 ? vec3(.42, .43, .47) : h < .9 ? vec3(.02, .024, .04) : vec3(.12, .09, .07); giy *= .75 + h2 * .5; vec3 ten = mix(vec3(.5, .27, .16), vec3(.72, .46, .32), h2);
  float gov = smoothstep(.4, .33, abs(f.x - .5)) * step(-.3, y) * smoothstep(.6, .54, y); float bas = 1. - smoothstep(.17, .22, length(vec2((f.x - .5) * .9, y - .72))); float kol = step(1. - uTz.y * .55, h) * smoothstep(.09, .05, abs(abs(f.x - .5) - .33)) * step(.3, y) * step(y, 1.);
  vec3 c = mix(zem, giy, gov * (1. - bos)); c = mix(c, ten, max(bas, kol) * (1. - bos)); if (h2 < .13) c = mix(c, abs(fract(f.x * 3.) - .5) < .25 ? a : b, step(.5, y) * step(y, .62) * (1. - bos)); c *= .55 + .45 * smoothstep(0., .5, f.y);
  float l1 = rast(floor(vec2(x * .5, r.y * .5)) + 9.); float l2 = rast(floor(vec2(x * .22, r.y * .3)) + 5.); vec3 uzak = mix(mix(a, b, clamp(.1 + .62 * step(.62, rast(vec2(floor(r.x / 13.8), 3.))) + .22 * l1, 0., 1.)), vec3(.05, .05, .065), .34) * (.62 + .2 * l2) + ten * .035; if (ko < 1.15) uzak = mix(uzak, zem, .7); return mix(c, uzak, smoothstep(.42, 1.1, g)); }
void main(){
  vec3 v = normalize(uGoz - vW); vec3 n = normalize(vN); if (dot(n, v) < 0.) n = -n; if (uCV > .5 && uCim > .5 && uCim < 1.5) { vec3 t = texture(uCN, vW.xz * .55).xyz * 2. - 1.; n = normalize(vec3(t.x * .55, 1., -t.y * .55)); } vec3 a = dogru(vR.rgb * uRenk.rgb); float al = uRenk.a; if (uCim > .5) a = uCim > 3.5 || (uCim > 1.5 && uCim < 2.5) ? tribun(vR) : cim(vW.xz);
  if (uDoku > .5) { vec4 t = texture(uS, uK.xy + vec2(vU.x, 1. - vU.y) * uK.zw); if (uDoku > 1.5) { al *= t.a; a = dogru(t.rgb / max(t.a, .01)); } else a = mix(a, dogru(t.rgb), t.a); }
  if (vR.a < -.5) { vec2 q = vR.xy * 7.5; vec2 f = fwidth(q); vec2 e = abs(fract(q - .5) - .5); float ip = max(1. - smoothstep(.06, .06 + f.x * 1.1, e.x), 1. - smoothstep(.06, .06 + f.y * 1.1, e.y)); al = mix(ip, .2, clamp(max(f.x, f.y) * 1.6 - .5, 0., 1.)) * .92; a = vec3(.78, .8, .84); }
  float s = uCimG > .5 && uCim > .5 ? 1. : golge(); float nl = max(dot(n, uGun), 0.) * s; float nv = max(dot(n, v), 0.); float par = uMad.x; float met = uMad.y; vec3 h = normalize(uGun + v); float us = exp2(3. + par * 6.); float iz = pow(max(dot(n, h), 0.), us) * (us + 8.) / 30. * s * par;
  vec3 f0 = mix(vec3(.04), a, met); vec3 f = f0 + (1. - f0) * pow(max(1. - nv, 0.), 5.) * par; vec3 c = a * (1. - met * .85) * (yari(n) * (.72 + .28 * s) + uGunR * nl) + mix(yari(n), cevre(reflect(-v, n)), par) * f * (met > .5 ? 1.15 : 1.) + uGunR * iz * f0 * 6.;
  c = mix(c, a * 1.6, clamp(max(vR.a, 0.) + uIsi, 0., 1.)); c = mix(c, uSis.rgb, uSis.a * smoothstep(uSisY.x, uSisY.y, -vW.z)); c = c * (2.51 * c + .03) / (c * (2.43 * c + .59) + .14); c = pow(clamp(c, 0., 1.), vec3(1. / 2.2)); o = vec4(c * al, al); }`;
const GVS = `${BAS}layout(location=0) in vec3 p; uniform mat4 uPV; uniform mat4 uM; layout(location=3) in vec4 kb; layout(location=4) in vec4 ka; uniform mat4 uKe[11]; uniform float uDe; mat4 govde(){ return uDe < .5 ? uM : uM * (uKe[int(kb.x)] * ka.x + uKe[int(kb.y)] * ka.y + uKe[int(kb.z)] * ka.z + uKe[int(kb.w)] * ka.w); } void main(){ gl_Position = uPV * govde() * vec4(p, 1.); }`; const GFS = `${BAS}uniform float uKoyu; out vec4 o; void main(){ o = vec4(0., 0., 0., uKoyu); }`;
const dogru = (c) => c.map((x) => x * x * (x * 0.305 + 0.695)); const onalti = (h) => [(h >> 16 & 255) / 255, (h >> 8 & 255) / 255, (h & 255) / 255];

const DIREK = [[62, 50], [-62, 50], [62, -50], [-62, -50]];
/** Noktadaki dört projektör gölgesi: [yere yassılaştıran matris, koyuluk]. Yakın direğin gölgesi kısa ve koyudur. */
export function yassi(x, z) { const l = DIREK.map(([a, b]) => { const dx = a - x; const dz = b - z; const u2 = dx * dx + dz * dz + 2500; return [new Float32Array([1, 0, 0, 0, -dx / 50, 0, -dz / 50, 0, 0, 0, 1, 0, 0, 0.014, 0, 1]), 1 / u2]; }); const t = l.reduce((a, b) => a + b[1], 0); return l.map(([m, k]) => [m, Math.min(0.5, (k / t) * 0.8)]); }
/** '#rrggbb' → doğrusal renk (tribün renkleri). */
export const dogruRenk = (h) => dogru(onalti(parseInt(h.slice(1), 16)));
/** Motoru kurar; WebGL2 yoksa null (çağıran 2B çizimine düşer). sabit: ekrana konmayan tuval için [en, boy] piksel; saydam: arka plan boş kalır. */
export function motorKur(tuval, sabit = null, saydam = false) {
  const g = tuval.getContext('webgl2', { antialias: true, alpha: saydam, powerPreference: 'high-performance', stencil: true }); if (!g) return null;
  const derle = (vs, fs) => {
    const p = g.createProgram(); for (const [t, s] of [[g.VERTEX_SHADER, vs], [g.FRAGMENT_SHADER, fs]]) { const h = g.createShader(t); g.shaderSource(h, s); g.compileShader(h); if (!g.getShaderParameter(h, g.COMPILE_STATUS) && !g.isContextLost()) throw new Error(`Gölgelendirici: ${g.getShaderInfoLog(h)}`); g.attachShader(p, h); }
    g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS) && !g.isContextLost()) throw new Error(`Gölgelendirici: ${g.getProgramInfoLog(p)}`); const u = {}; const n = g.getProgramParameter(p, g.ACTIVE_UNIFORMS) ?? 0; for (let i = 0; i < n; i++) { const a = g.getActiveUniform(p, i); u[a.name] = g.getUniformLocation(p, a.name); } return { p, u };
  };
  let P; let hedef; let bos; const aglar = []; const dokular = []; const ekler = [];
  const agYukle = (a) => { a.vao = g.createVertexArray(); g.bindVertexArray(a.vao); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, a.veri, g.STATIC_DRAW); let o = 0; for (const [i, n] of [[0, 3], [1, 3], [2, 4]]) { g.enableVertexAttribArray(i); g.vertexAttribPointer(i, n, g.FLOAT, false, 40, o * 4); o += n; } if (a.kemik) { g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, a.kemik, g.STATIC_DRAW); for (const [i, k] of [[3, 0], [4, 4]]) { g.enableVertexAttribArray(i); g.vertexAttribPointer(i, 4, g.UNSIGNED_BYTE, i === 4, 8, k); } g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ELEMENT_ARRAY_BUFFER, a.sira, g.STATIC_DRAW); } g.bindVertexArray(null); };
  const agBas = (n, u) => { g.uniform1f(u.uDe, n.ke ? 1 : 0); if (n.ke) { g.uniformMatrix4fv(u['uKe[0]'], false, n.ke); g.bindVertexArray(n.a.govde.vao); g.drawElements(g.TRIANGLES, n.a.n, g.UNSIGNED_SHORT, n.a.bas * 2); } else { g.bindVertexArray(n.a.vao); g.drawArrays(g.TRIANGLES, 0, n.a.n); } };
  const dokuYukle = (d) => { d.t ??= g.createTexture(); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, d.t); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, d.kaynak); g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); for (const k of [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T]) g.texParameteri(g.TEXTURE_2D, k, g.CLAMP_TO_EDGE); };
  const kur = () => {
    P = { ana: derle(VS, FS), golge: derle(GVS, GFS) }; const t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); g.texStorage2D(g.TEXTURE_2D, 1, g.DEPTH_COMPONENT24, GOLGE, GOLGE); for (const [k, x] of [[g.TEXTURE_COMPARE_MODE, g.COMPARE_REF_TO_TEXTURE], [g.TEXTURE_COMPARE_FUNC, g.LEQUAL], [g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR]]) g.texParameteri(g.TEXTURE_2D, k, x);
    const f = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, f); g.framebufferTexture2D(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.TEXTURE_2D, t, 0); g.drawBuffers([g.NONE]); g.bindFramebuffer(g.FRAMEBUFFER, null); hedef = { t, f }; const c = document.createElement('canvas'); c.width = c.height = 1; bos = { kaynak: c }; dokuYukle(bos); aglar.forEach(agYukle); for (const d of dokular) { d.t = null; dokuYukle(d); } for (const f of ekler) f();
  };
  kur(); const kayip = (e) => e.preventDefault(); tuval.addEventListener('webglcontextlost', kayip); tuval.addEventListener('webglcontextrestored', kur);

  // çözünürlük: yavaş telefonda kendiliğinden düşer
  let oran = Math.min(2, window.devicePixelRatio || 1); let son = 0; let agir = 0; const boyutla = () => { const [w, h] = sabit ?? [tuval.clientWidth, tuval.clientHeight].map((x) => Math.max(2, Math.round(x * oran))); if (tuval.width !== w || tuval.height !== h) { tuval.width = w; tuval.height = h; } };
  const hizBak = () => { const t = performance.now(); const f = t - son; son = t; if (f > 200) return; agir = agir * 0.96 + (f > 24 ? 1 : 0) * 0.04; if (agir > 0.7 && oran > 1) { oran = Math.max(1, oran - 0.35); agir = 0; } };

  /** Dört projektörün çime düşürdüğü gölge: gövdeler yere yassılaştırılır, üst üste binen parçalar ışık başına bir kez koyulaşır. */
  function yerGolge(q) {
    g.enable(g.BLEND); g.blendFunc(g.SRC_ALPHA, g.ONE_MINUS_SRC_ALPHA); g.depthMask(false); g.enable(g.STENCIL_TEST); g.stencilOp(g.KEEP, g.KEEP, g.REPLACE); const isik = (i) => { g.stencilMask(1 << i); g.stencilFunc(g.NOTEQUAL, 1 << i, 1 << i); };
    g.useProgram(P.golge.p); const u = P.golge.u; for (const n of q.yg ?? []) yassi(n.m[12], n.m[14]).forEach(([y, k], i) => { isik(i); g.uniformMatrix4fv(u.uPV, false, carp4(q.pv, y)); g.uniform1f(u.uKoyu, k); g.uniformMatrix4fv(u.uM, false, n.m); agBas(n, u); });
    q.h.yere(q.pv, isik); g.stencilMask(255); g.disable(g.STENCIL_TEST); g.depthMask(true); g.disable(g.BLEND);
  }
  /** kare: {pv, goz, gun: yön, gunR: güç, ust, alt: ortam renkleri, zemin: arka plan, golge: {m: merkez, r: yarıçap}, sis: [renk, güç, yakın, uzak], l: [{a: ağ, m: matris, r: 0xRRGGBB, p: parlaklık, k: metallik, i: ışıma, s: saydamlık, d: doku, dk: [u, v, en, boy], dm: 2 doku saydamlığı, g: false gölgesiz, c: 1 maç çimi, 2 tribün, 3 antrenman çimi}], tr: {renk: 12 sayı, z, cos}} */
  function ciz(q) {
    if (g.isContextLost()) return; hizBak(); boyutla(); const gu = Math.hypot(...q.gun); const gun = q.gun.map((x) => x / gu); const { m: M, r: R } = q.golge; const goz = M.map((x, i) => x + gun[i] * R * 2); const gm = carp4(dik(R, R * 4), bakis(goz, M));
    g.enable(g.DEPTH_TEST); g.depthMask(true); g.disable(g.BLEND); g.disable(g.CULL_FACE); g.bindFramebuffer(g.FRAMEBUFFER, hedef.f); g.viewport(0, 0, GOLGE, GOLGE); g.clear(g.DEPTH_BUFFER_BIT); g.useProgram(P.golge.p); let u = P.golge.u; g.uniformMatrix4fv(u.uPV, false, gm); g.enable(g.POLYGON_OFFSET_FILL); g.polygonOffset(1.5, 2);
    for (const n of q.l) { if (n.g === false || n.s !== undefined) continue; g.uniformMatrix4fv(u.uM, false, n.m); agBas(n, u); } q.h?.golge(gm);
    g.disable(g.POLYGON_OFFSET_FILL); g.bindFramebuffer(g.FRAMEBUFFER, null); g.viewport(0, 0, tuval.width, tuval.height); if (saydam) g.clearColor(0, 0, 0, 0); else g.clearColor(...onalti(q.zemin), 1); g.clearStencil(0); g.stencilMask(255); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT | g.STENCIL_BUFFER_BIT); g.useProgram(P.ana.p); u = P.ana.u; g.uniform1f(u.uCimG, q.h ? 1 : 0);
    g.uniformMatrix4fv(u.uPV, false, q.pv); g.uniformMatrix4fv(u.uGM, false, gm); g.uniform3fv(u.uGoz, q.goz); g.uniform3fv(u.uGun, gun); g.uniform3fv(u.uGunR, q.gunR); g.uniform3fv(u.uUst, q.ust); g.uniform3fv(u.uAlt, q.alt); g.uniform1f(u.uPay, (R * 2.2) / GOLGE); const [sr, sg, sy, su] = q.sis ?? [0, 0, 0, 1]; g.uniform4f(u.uSis, ...dogru(onalti(sr)), sg); g.uniform2f(u.uSisY, sy, su);
    if (q.tr) { g.uniform3fv(u['uT[0]'], q.tr.renk); g.uniform2f(u.uTz, q.tr.z, q.tr.cos); }
    if (q.cim) { g.activeTexture(g.TEXTURE2); g.bindTexture(g.TEXTURE_2D, q.cim[0]); g.activeTexture(g.TEXTURE3); g.bindTexture(g.TEXTURE_2D, q.cim[1]); } g.uniform1i(u.uCD, 2); g.uniform1i(u.uCN, 3); g.uniform1f(u.uCV, q.cim ? 1 : 0); g.uniform4fv(u.uFile, q.file ?? [0, 0, 0, 0]);
    g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, hedef.t); g.uniform1i(u.uGo, 1); g.activeTexture(g.TEXTURE0); g.uniform1i(u.uS, 0); let eski = null;
    const bas = (n) => {
      const d = n.d ?? bos; if (d !== eski) { g.bindTexture(g.TEXTURE_2D, d.t); eski = d; } g.uniformMatrix4fv(u.uM, false, n.m); g.uniformMatrix3fv(u.uN, false, normal3(n.m)); g.uniform4f(u.uRenk, ...onalti(n.r ?? 0xffffff), n.s ?? 1); g.uniform2f(u.uMad, n.p ?? 0.3, n.k ?? 0); g.uniform1f(u.uIsi, n.i ?? 0); g.uniform1f(u.uCim, n.c === true ? 1 : n.c ?? 0); g.uniform1f(u.uDoku, n.d ? n.dm ?? 1 : 0); g.uniform4fv(u.uK, n.dk ?? [0, 0, 1, 1]); agBas(n, u);
    };
    for (const n of q.l) if (n.s === undefined && n.dm !== 2) bas(n); if (q.h) { yerGolge(q); q.h.ciz({ ...q, gun, gm, golgeDoku: hedef.t, pay: (R * 2.2) / GOLGE }); g.useProgram(P.ana.p); g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, hedef.t); if (q.cim) { g.activeTexture(g.TEXTURE2); g.bindTexture(g.TEXTURE_2D, q.cim[0]); } g.activeTexture(g.TEXTURE0); eski = null; }
    g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); g.depthMask(false); for (const n of q.l) if (n.s !== undefined || n.dm === 2) bas(n); g.depthMask(true); g.disable(g.BLEND); g.bindVertexArray(null);
  }
  return {
    g, derle, /** Ekran kartı sıfırlanınca da yeniden çağrılan kurulum. */ kurulum: (f) => { ekler.push(f); f(); }, /** Yavaşlık: 0 akıcı, çözünürlük en alttayken hâlâ takılıyorsa 1'e çıkar. */ yuk: () => (oran <= 1 ? agir : 0),
    ciz, ag: (veri) => { const a = { veri, n: veri.length / 10 }; agYukle(a); aglar.push(a); return a; },
    /** Kemikli gövde: {veri, kemik, sira, parca: [[baş, adet]]} → her parça için ağ; çizerken ke: kemik matrisleri. */
    govde: (y) => { const a = { veri: y.veri, kemik: y.kemik, sira: y.sira }; agYukle(a); aglar.push(a); return y.parca.map(([bas, n]) => ({ govde: a, bas, n })); },
    /** Resim ya da tuvali dokuya yükler; aynı dokuyu verirsen yeniler. */
    doku: (kaynak, d) => { if (d) { d.kaynak = kaynak; dokuYukle(d); return d; } const y = { kaynak }; dokuYukle(y); dokular.push(y); return y; },
    kapat: () => { tuval.removeEventListener('webglcontextlost', kayip); tuval.removeEventListener('webglcontextrestored', kur); g.getExtension('WEBGL_lose_context')?.loseContext(); },
  };
}
