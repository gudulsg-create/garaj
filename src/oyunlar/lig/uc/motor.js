// Garaj 3B — küçük WebGL2 motoru (src/uc/motor.js ile aynı; yalnız çim yüzeyi tam saha çizer): tek güneş, yumuşak gölge, parlak/metal yüzey, dokulu parça. Dış kütüphane yok.
import { carp4, bakis } from './temel.js';
import { dik, normal3 } from './matris.js';

const BAS = '#version 300 es\nprecision highp float;\nprecision highp sampler2DShadow;\n'; const GOLGE = 1024;
const VS = `${BAS}layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec4 r; uniform mat4 uPV; uniform mat4 uM; uniform mat3 uN; uniform mat4 uGM; uniform vec3 uGun; uniform float uPay; out vec3 vN; out vec4 vR; out vec3 vW; out vec2 vU; out vec3 vG; layout(location=3) in vec4 kb; layout(location=4) in vec4 ka; uniform mat4 uKe[11]; uniform float uDe; mat4 govde(){ return uDe < .5 ? uM : uM * (uKe[int(kb.x)] * ka.x + uKe[int(kb.y)] * ka.y + uKe[int(kb.z)] * ka.z + uKe[int(kb.w)] * ka.w); }
void main(){ mat4 gv = govde(); vec4 w = gv * vec4(p, 1.); vW = w.xyz; vN = normalize(uDe < .5 ? uN * n : mat3(gv) * n); vR = r; vU = p.xy * .5 + .5; vec4 g = uGM * vec4(w.xyz + vN * uPay + uGun * uPay, 1.); vG = g.xyz * .5 + .5; gl_Position = uPV * w; }`;
const FS = `${BAS}in vec3 vN; in vec4 vR; in vec3 vW; in vec2 vU; in vec3 vG; uniform vec3 uGoz; uniform vec3 uGun; uniform vec3 uGunR; uniform vec3 uUst; uniform vec3 uAlt; uniform vec4 uRenk; uniform vec2 uMad; uniform float uIsi; uniform sampler2D uS; uniform vec4 uK; uniform float uDoku; uniform vec4 uSis; uniform vec2 uSisY; uniform sampler2DShadow uGo; uniform float uCim; out vec4 o;
vec3 dogru(vec3 c){ return c * c * (c * .305 + .695); }
float golge(){ if (vG.x < .01 || vG.x > .99 || vG.y < .01 || vG.y > .99 || vG.z > 1.) return 1.; float s = 0.; for (int i = 0; i < 5; i++) { vec2 k = i == 0 ? vec2(0.) : i == 1 ? vec2(1.1, .4) : i == 2 ? vec2(-.4, 1.1) : i == 3 ? vec2(-1.1, -.4) : vec2(.4, -1.1); s += texture(uGo, vec3(vG.xy + k / ${GOLGE}., vG.z)); } return s / 5.; }
vec3 yari(vec3 n){ return mix(uAlt, uUst, n.y * .5 + .5); }
vec3 cevre(vec3 r){ vec3 c = mix(uAlt, uUst, smoothstep(-.35, .5, r.y)); c += uUst * 1.6 * smoothstep(.72, .9, dot(r, normalize(vec3(-.45, .75, .5)))); c += uUst * .9 * smoothstep(.12, .0, abs(r.x - .62)) * smoothstep(-.1, .3, r.y); return c; }
float rast(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float gurultu(vec2 p){ vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(rast(i), rast(i + vec2(1., 0.)), f.x), mix(rast(i + vec2(0., 1.)), rast(i + vec2(1., 1.)), f.x), f.y); }
float cz(float d, float g){ return 1. - smoothstep(.065 - g * .3, .065 + g * .9, abs(d)); }
float kutu(vec2 p, vec2 a, vec2 b, float g){ vec2 d = max(a - p, p - b); return cz(max(d.x, d.y), g); }
vec3 cim(vec2 p){ float g = length(fwidth(p)); float ince = gurultu(p * vec2(30., 60.) + gurultu(p * 9.) * 3.); float iri = gurultu(p * .5) * .6 + gurultu(p * .13 + 3.) * .4;
  float t = mix(.5, ince, clamp(1.1 - g * 22., 0., 1.)); float serit = smoothstep(-.1, .1, sin(p.x * .59840)); vec3 c = mix(vec3(.016, .062, .014), vec3(.06, .165, .034), t); c *= mix(.8, 1.18, serit) * mix(.86, 1.12, iri);
  vec2 q = vec2(abs(p.x), p.y); float l = kutu(p, vec2(-52.5, -34.), vec2(52.5, 34.), g); l = max(l, cz(p.x, g) * step(abs(p.y), 34.)); l = max(l, cz(length(p) - 9.15, g)); l = max(l, 1. - smoothstep(.2, .2 + g, length(p)));
  l = max(l, kutu(q, vec2(36., -20.16), vec2(52.5, 20.16), g)); l = max(l, kutu(q, vec2(47., -9.16), vec2(52.5, 9.16), g)); l = max(l, 1. - smoothstep(.2, .2 + g, length(q - vec2(41.5, 0.)))); l = max(l, cz(length(q - vec2(41.5, 0.)) - 9.15, g) * step(q.x, 36.));
  vec2 k = vec2(52.5, 34.) - abs(p); l = max(l, cz(length(k) - 1., g) * step(0., k.x) * step(0., k.y)); return mix(c, vec3(.62, .68, .6), l * clamp(.13 / max(g, .001), .35, 1.) * .92); }
void main(){
  vec3 v = normalize(uGoz - vW); vec3 n = normalize(vN); if (dot(n, v) < 0.) n = -n; vec3 a = dogru(vR.rgb * uRenk.rgb); float al = uRenk.a; if (uCim > .5) a = cim(vW.xz);
  if (uDoku > .5) { vec4 t = texture(uS, uK.xy + vec2(vU.x, 1. - vU.y) * uK.zw); if (uDoku > 1.5) { al *= t.a; a = dogru(t.rgb / max(t.a, .01)); } else a = mix(a, dogru(t.rgb), t.a); }
  float s = golge(); float nl = max(dot(n, uGun), 0.) * s; float nv = max(dot(n, v), 0.); float par = uMad.x; float met = uMad.y; vec3 h = normalize(uGun + v); float us = exp2(3. + par * 6.); float iz = pow(max(dot(n, h), 0.), us) * (us + 8.) / 30. * s * par;
  vec3 f0 = mix(vec3(.04), a, met); vec3 f = f0 + (1. - f0) * pow(1. - nv, 5.) * par; vec3 c = a * (1. - met * .85) * (yari(n) * (.72 + .28 * s) + uGunR * nl) + mix(yari(n), cevre(reflect(-v, n)), par) * f * (met > .5 ? 1.15 : 1.) + uGunR * iz * f0 * 6.;
  c = mix(c, a * 1.6, clamp(vR.a + uIsi, 0., 1.)); c = mix(c, uSis.rgb, uSis.a * smoothstep(uSisY.x, uSisY.y, -vW.z)); c = c * (2.51 * c + .03) / (c * (2.43 * c + .59) + .14); c = pow(clamp(c, 0., 1.), vec3(1. / 2.2)); o = vec4(c * al, al); }`;
const GVS = `${BAS}layout(location=0) in vec3 p; uniform mat4 uPV; uniform mat4 uM; layout(location=3) in vec4 kb; layout(location=4) in vec4 ka; uniform mat4 uKe[11]; uniform float uDe; mat4 govde(){ return uDe < .5 ? uM : uM * (uKe[int(kb.x)] * ka.x + uKe[int(kb.y)] * ka.y + uKe[int(kb.z)] * ka.z + uKe[int(kb.w)] * ka.w); } void main(){ gl_Position = uPV * govde() * vec4(p, 1.); }`; const GFS = `${BAS}out vec4 o; void main(){ o = vec4(1.); }`;
const dogru = (c) => c.map((x) => x * x * (x * 0.305 + 0.695)); const onalti = (h) => [(h >> 16 & 255) / 255, (h >> 8 & 255) / 255, (h & 255) / 255];

/** Motoru kurar; WebGL2 yoksa null (çağıran 2B çizimine düşer). sabit: ekrana konmayan tuval için [en, boy] piksel; saydam: arka plan boş kalır. */
export function motorKur(tuval, sabit = null, saydam = false) {
  const g = tuval.getContext('webgl2', { antialias: true, alpha: saydam, powerPreference: 'high-performance' }); if (!g) return null;
  const derle = (vs, fs) => {
    const p = g.createProgram(); for (const [t, s] of [[g.VERTEX_SHADER, vs], [g.FRAGMENT_SHADER, fs]]) { const h = g.createShader(t); g.shaderSource(h, s); g.compileShader(h); if (!g.getShaderParameter(h, g.COMPILE_STATUS) && !g.isContextLost()) throw new Error(`Gölgelendirici: ${g.getShaderInfoLog(h)}`); g.attachShader(p, h); }
    g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS) && !g.isContextLost()) throw new Error(`Gölgelendirici: ${g.getProgramInfoLog(p)}`); const u = {}; const n = g.getProgramParameter(p, g.ACTIVE_UNIFORMS) ?? 0; for (let i = 0; i < n; i++) { const a = g.getActiveUniform(p, i); u[a.name] = g.getUniformLocation(p, a.name); } return { p, u };
  };
  let P; let hedef; let bos; const aglar = []; const dokular = [];
  const agYukle = (a) => { a.vao = g.createVertexArray(); g.bindVertexArray(a.vao); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, a.veri, g.STATIC_DRAW); let o = 0; for (const [i, n] of [[0, 3], [1, 3], [2, 4]]) { g.enableVertexAttribArray(i); g.vertexAttribPointer(i, n, g.FLOAT, false, 40, o * 4); o += n; } if (a.kemik) { g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, a.kemik, g.STATIC_DRAW); for (const [i, k] of [[3, 0], [4, 4]]) { g.enableVertexAttribArray(i); g.vertexAttribPointer(i, 4, g.UNSIGNED_BYTE, i === 4, 8, k); } g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ELEMENT_ARRAY_BUFFER, a.sira, g.STATIC_DRAW); } g.bindVertexArray(null); };
  const agBas = (n, u) => { g.uniform1f(u.uDe, n.ke ? 1 : 0); if (n.ke) { g.uniformMatrix4fv(u['uKe[0]'], false, n.ke); g.bindVertexArray(n.a.govde.vao); g.drawElements(g.TRIANGLES, n.a.n, g.UNSIGNED_SHORT, n.a.bas * 2); } else { g.bindVertexArray(n.a.vao); g.drawArrays(g.TRIANGLES, 0, n.a.n); } };
  const dokuYukle = (d) => { d.t ??= g.createTexture(); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, d.t); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, d.kaynak); g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); for (const k of [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T]) g.texParameteri(g.TEXTURE_2D, k, g.CLAMP_TO_EDGE); };
  const kur = () => {
    P = { ana: derle(VS, FS), golge: derle(GVS, GFS) }; const t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); g.texStorage2D(g.TEXTURE_2D, 1, g.DEPTH_COMPONENT24, GOLGE, GOLGE); for (const [k, x] of [[g.TEXTURE_COMPARE_MODE, g.COMPARE_REF_TO_TEXTURE], [g.TEXTURE_COMPARE_FUNC, g.LEQUAL], [g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR]]) g.texParameteri(g.TEXTURE_2D, k, x);
    const f = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, f); g.framebufferTexture2D(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.TEXTURE_2D, t, 0); g.drawBuffers([g.NONE]); g.bindFramebuffer(g.FRAMEBUFFER, null); hedef = { t, f }; const c = document.createElement('canvas'); c.width = c.height = 1; bos = { kaynak: c }; dokuYukle(bos); aglar.forEach(agYukle); for (const d of dokular) { d.t = null; dokuYukle(d); }
  };
  kur(); const kayip = (e) => e.preventDefault(); tuval.addEventListener('webglcontextlost', kayip); tuval.addEventListener('webglcontextrestored', kur);

  // çözünürlük: yavaş telefonda kendiliğinden düşer
  let oran = Math.min(2, window.devicePixelRatio || 1); let son = 0; let agir = 0; const boyutla = () => { const [w, h] = sabit ?? [tuval.clientWidth, tuval.clientHeight].map((x) => Math.max(2, Math.round(x * oran))); if (tuval.width !== w || tuval.height !== h) { tuval.width = w; tuval.height = h; } };
  const hizBak = () => { const t = performance.now(); const f = t - son; son = t; if (f > 200) return; agir = agir * 0.96 + (f > 24 ? 1 : 0) * 0.04; if (agir > 0.7 && oran > 1) { oran = Math.max(1, oran - 0.35); agir = 0; } };

  /** kare: {pv, goz, gun: yön, gunR: güç, ust, alt: ortam renkleri, zemin: arka plan, golge: {m: merkez, r: yarıçap}, sis: [renk, güç, yakın, uzak], l: [{a: ağ, m: matris, r: 0xRRGGBB, p: parlaklık, k: metallik, i: ışıma, s: saydamlık, d: doku, dk: [u, v, en, boy], dm: 2 doku saydamlığı, g: false gölgesiz, c: çim yüzeyi}]} */
  function ciz(q) {
    if (g.isContextLost()) return; hizBak(); boyutla(); const gu = Math.hypot(...q.gun); const gun = q.gun.map((x) => x / gu); const { m: M, r: R } = q.golge; const goz = M.map((x, i) => x + gun[i] * R * 2); const gm = carp4(dik(R, R * 4), bakis(goz, M));
    g.enable(g.DEPTH_TEST); g.depthMask(true); g.disable(g.BLEND); g.disable(g.CULL_FACE); g.bindFramebuffer(g.FRAMEBUFFER, hedef.f); g.viewport(0, 0, GOLGE, GOLGE); g.clear(g.DEPTH_BUFFER_BIT); g.useProgram(P.golge.p); let u = P.golge.u; g.uniformMatrix4fv(u.uPV, false, gm); g.enable(g.POLYGON_OFFSET_FILL); g.polygonOffset(1.5, 2);
    for (const n of q.l) { if (n.g === false || n.s !== undefined) continue; g.uniformMatrix4fv(u.uM, false, n.m); agBas(n, u); }
    g.disable(g.POLYGON_OFFSET_FILL); g.bindFramebuffer(g.FRAMEBUFFER, null); g.viewport(0, 0, tuval.width, tuval.height); if (saydam) g.clearColor(0, 0, 0, 0); else g.clearColor(...onalti(q.zemin), 1); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT); g.useProgram(P.ana.p); u = P.ana.u;
    g.uniformMatrix4fv(u.uPV, false, q.pv); g.uniformMatrix4fv(u.uGM, false, gm); g.uniform3fv(u.uGoz, q.goz); g.uniform3fv(u.uGun, gun); g.uniform3fv(u.uGunR, q.gunR); g.uniform3fv(u.uUst, q.ust); g.uniform3fv(u.uAlt, q.alt); g.uniform1f(u.uPay, (R * 2.2) / GOLGE); const [sr, sg, sy, su] = q.sis ?? [0, 0, 0, 1]; g.uniform4f(u.uSis, ...dogru(onalti(sr)), sg); g.uniform2f(u.uSisY, sy, su);
    g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, hedef.t); g.uniform1i(u.uGo, 1); g.activeTexture(g.TEXTURE0); g.uniform1i(u.uS, 0); let eski = null;
    const bas = (n) => {
      const d = n.d ?? bos; if (d !== eski) { g.bindTexture(g.TEXTURE_2D, d.t); eski = d; } g.uniformMatrix4fv(u.uM, false, n.m); g.uniformMatrix3fv(u.uN, false, normal3(n.m)); g.uniform4f(u.uRenk, ...onalti(n.r ?? 0xffffff), n.s ?? 1); g.uniform2f(u.uMad, n.p ?? 0.3, n.k ?? 0); g.uniform1f(u.uIsi, n.i ?? 0); g.uniform1f(u.uCim, n.c ? 1 : 0); g.uniform1f(u.uDoku, n.d ? n.dm ?? 1 : 0); g.uniform4fv(u.uK, n.dk ?? [0, 0, 1, 1]); agBas(n, u);
    };
    for (const n of q.l) if (n.s === undefined && n.dm !== 2) bas(n);
    g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); g.depthMask(false); for (const n of q.l) if (n.s !== undefined || n.dm === 2) bas(n); g.depthMask(true); g.disable(g.BLEND); g.bindVertexArray(null);
  }
  return {
    ciz, ag: (veri) => { const a = { veri, n: veri.length / 10 }; agYukle(a); aglar.push(a); return a; },
    /** Kemikli gövde: {veri, kemik, sira, parca: [[baş, adet]]} → her parça için ağ; çizerken ke: kemik matrisleri. */
    govde: (y) => { const a = { veri: y.veri, kemik: y.kemik, sira: y.sira }; agYukle(a); aglar.push(a); return y.parca.map(([bas, n]) => ({ govde: a, bas, n })); },
    /** Resim ya da tuvali dokuya yükler; aynı dokuyu verirsen yeniler. */
    doku: (kaynak, d) => { if (d) { d.kaynak = kaynak; dokuYukle(d); return d; } const y = { kaynak }; dokuYukle(y); dokular.push(y); return y; },
    kapat: () => { tuval.removeEventListener('webglcontextlost', kayip); tuval.removeEventListener('webglcontextrestored', kur); g.getExtension('WEBGL_lose_context')?.loseContext(); },
  };
}
