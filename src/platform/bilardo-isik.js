// Garaj — bilardonun ışığı ve yüzeyleri: masanın üstündeki üç lamba, topların yumuşak gölgesi ve gerçek yansımaları, çuha, cilalı ceviz, parke.
// motorKur'a `ek` olarak verilir; öteki oyunların gölgelendiricisi değişmez. Köşenin ışıma kanalı eksiyse yüzey numarasıdır.
import { EN, BOY, R, DELIK } from '../masa/bilardo-fizik.js';

export const LAMBA = 92;
export const LAMBALAR = [[0, LAMBA, -64], [0, LAMBA, 0], [0, LAMBA, 64]];
export const YUZEY = { cuha: -1, ceviz: -2, top: -3, parke: -4, delik: -5, pirinc: -6, istaka: -7, golge: -8 };
export const GOLGE_YARI = 14; // topun altındaki gölge levhasının yarı eni; gölge yalnız burada hesaplanır
export const ZEMIN_Y = -78;
/** Masadaki toplar: [x, y, z, var mı] × 16, sahne yerinde. */
export const topDizisi = (yer) => { const d = new Float32Array(64); yer.slice(0, 16).forEach((p, i) => { if (p) d.set([p[0] - EN / 2, R, p[1] - BOY / 2, 1], i * 4); }); return d; };
export const delikDizisi = (delikli) => { const d = new Float32Array(18); if (delikli) DELIK.forEach(([x, y, q], i) => d.set([x - EN / 2, y - BOY / 2, q], i * 3)); return d; };

const FS = `#version 300 es
precision highp float;
precision highp sampler2DShadow;
in vec3 vN; in vec4 vR; in vec3 vW; in vec2 vU; in vec3 vG; uniform vec3 uGoz; uniform vec4 uRenk; uniform vec2 uMad; uniform float uIsi; uniform sampler2D uS; uniform float uDoku; uniform sampler2DShadow uGo; uniform vec4 uTop[16]; uniform vec3 uDel[6]; uniform vec3 uLa[3]; uniform vec3 uCuha; uniform sampler2D uG; out vec4 o;
const float R = ${R.toFixed(3)}; const vec3 ISIK = vec3(1., .87, .68);
vec3 dogru(vec3 c){ return c * c * (c * .305 + .695); }
float rast(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float gur(vec2 p){ return texture(uG, (p + .5) / 256.).r; }
float harita(){ if (vG.x < .01 || vG.x > .99 || vG.y < .01 || vG.y > .99 || vG.z > 1.) return 1.; float s = 0.; for (int i = 0; i < 5; i++) { vec2 k = i == 0 ? vec2(0.) : i == 1 ? vec2(1.6, .6) : i == 2 ? vec2(-.6, 1.6) : i == 3 ? vec2(-1.6, -.6) : vec2(.6, -1.6); s += texture(uGo, vec3(vG.xy + k / 1536., vG.z)); } return s / 5.; }
/** Üç lambanın P noktasına verdiği ışık; topların yumuşak gölgesi hesapla bulunur. */
float isik(vec3 P, vec3 n, float sar, bool golgeli){
  vec3 g = vec3(1.); if (golgeli) for (int i = 0; i < 16; i++) { vec4 t = uTop[i]; if (t.w < .5) continue; vec3 c = t.xyz - P; if (dot(c.xz, c.xz) > 200.) continue; for (int k = 0; k < 3; k++) { vec3 d = uLa[k] - P; float u = length(d); d /= u; float b = dot(c, d); if (b < .1) continue; float h = length(c - d * b); float w = .35 + 15. * b / u; g[k] *= smoothstep(R - w, R + w, h); } }
  float t = 0.; for (int k = 0; k < 3; k++) { vec3 d = uLa[k] - P; float u2 = dot(d, d); d /= sqrt(u2); t += max((dot(n, d) + sar) / (1. + sar), 0.) * smoothstep(.42, .9, d.y) * min(8464. / u2, 3.) * g[k]; } return t; }
/** Masa düzleminde yansıyan çuhanın rengi. */
vec3 masaRengi(vec2 q){ vec2 a = abs(q); float ic = (1. - smoothstep(-1.5, 1.5, max(a.x - 50., a.y - 100.))); float l = 0.; for (int k = 0; k < 3; k++) { vec2 d = uLa[k].xz - q; l += 8464. / (8464. + dot(d, d) * 2.); } return mix(vec3(.018, .01, .006), uCuha * l * .8 * ISIK, ic); }
/** P'den r yönüne bakınca görülen: lambalar, loş oda ya da çuha. */
vec3 yansi(vec3 P, vec3 r, float bula){
  if (r.y < 0.) { vec2 q = P.xz - r.xz * (P.y / min(r.y, -.02)); return masaRengi(q) * smoothstep(0., R * 1.3, length(q - P.xz) + bula); }
  vec3 c = mix(vec3(.055, .04, .03), vec3(.012, .012, .016), smoothstep(0., .8, r.y)); c += vec3(.20, .11, .05) * (1. - smoothstep(0., .16, abs(r.y - .14))) * (.5 + .5 * sin(atan(r.x, r.z) * 3.));
  for (int k = 0; k < 3; k++) { vec2 q = P.xz + r.xz * ((uLa[k].y - P.y) / max(r.y, .02)) - uLa[k].xz; float d = length(q); c += ISIK * (12. * (1. - smoothstep(18. - bula, 20. + bula, d)) + 1.6 * (1. - smoothstep(24., 52., d))); } return c; }
vec3 agac(float u, float v, vec3 acik, vec3 koyu, float ince){ float e = gur(vec2(u * .035, v * .32)) * 5. + gur(vec2(u * .11 + 9., v * .9)) * 1.2; float h = .5 + .5 * sin((v * .75 + e) * 2.4); float i = gur(vec2(u * .5, v * 11.)); return mix(koyu, acik, clamp(h * .62 + mix(.5, i, ince) * .42, 0., 1.)) * (.82 + .3 * gur(vec2(u * .02, v * .1 + 4.))); }
void main(){
  int y = int(.5 - vR.a);
  if (y == 8) { // topun çuhaya düşen gölgesi: üç lambanın yumuşak gölgesi ve değme karanlığı
    vec2 yer = (vU * 2. - 1.) * vec2(14., -14.); float m = dot(yer, yer); if (m > 196.) discard; for (int i = 0; i < 6; i++) if (uDel[i].z > 0. && distance(vW.xz, uDel[i].xy) < uDel[i].z) discard;
    vec3 C = vec3(-yer.x, R, -yer.y); float acik = 0.; float hep = .22; for (int k = 0; k < 3; k++) { vec3 d = uLa[k] - vW; float u = length(d); d /= u; float b = dot(C, d); float h = length(C - d * b); float w = .35 + 15. * max(b, 0.) / u; float l = d.y * smoothstep(.42, .9, d.y) * min(8464. / (u * u), 3.); hep += l; acik += l * (b < .1 ? 1. : smoothstep(R - w, R + w, h)); }
    o = vec4(0., 0., 0., 1. - (acik + .22) / hep * (1. - .72 * exp(-m * .2))); return; } vec3 v = normalize(uGoz - vW); vec3 n = normalize(vN); if (dot(n, v) < 0.) n = -n; vec3 a = dogru(vR.rgb * uRenk.rgb); float al = uRenk.a; float f = max(length(dFdx(vW)), length(dFdy(vW)));
  if (uDoku > .5) { vec4 t = texture(uS, vec2(vU.x, 1. - vU.y)); a = mix(a, dogru(t.rgb / max(t.a, .01)), t.a); }
  vec3 c; float nv = max(dot(n, v), 0.); float fr = pow(1. - nv, 5.);
  if (y == 1) { // çuha
    bool duz = vW.y < .2; if (duz) for (int i = 0; i < 6; i++) if (uDel[i].z > 0. && distance(vW.xz, uDel[i].xy) < uDel[i].z) discard;
    vec2 p = duz ? vW.xz : vec2(vW.x + vW.z, vW.y * 1.5); float ip = mix(.5, gur(p * vec2(7., 3.2)) * .6 + gur(p * vec2(15., 6.)) * .4, clamp(1.3 - f * 5., 0., 1.)); a *= .74 + .52 * ip; a *= .9 + .2 * gur(p * vec2(.07, .045)); float ao = 1.;
    if (duz) { vec2 e = vec2(50., 100.) - abs(vW.xz); ao *= mix(.42, 1., smoothstep(-.5, 5., min(e.x, e.y))); }
    else ao = mix(.55, 1., smoothstep(0., 3., vW.y));
    float l = isik(vW, n, .12, false) * mix(.45, 1., harita()); c = a * (l * 1.02 * ISIK + vec3(.13, .13, .15)) * ao; c += (uCuha * .6 + .012) * pow(1. - nv, 3.) * l * ao;
  } else if (y == 3) { // top: reçine gibi parlak; lambaları ve çuhayı yansıtır
    float l = isik(vW, n, .22, true); float alt = .5 - .5 * n.y; vec3 sek = masaRengi(vW.xz) * alt * alt * 1.1; float otur = mix(1., smoothstep(-.1, 1., vW.y / R), alt); c = a * (l * .8 * ISIK + vec3(.10, .095, .105) + sek * 1.6) * otur; vec3 r = reflect(-v, n); c += yansi(vW, r, 1.2) * (.045 + .8 * fr) * (r.y < 0. ? otur : 1.);
  } else if (y == 2 || y == 7) { // cilalı ceviz ve ıstaka
    if (y == 2) { vec2 e = abs(vW.xz) - vec2(50., 100.); bool boyu = e.x > e.y; float u = boyu ? vW.z : vW.x; float w = boyu ? vW.x : vW.z; if (n.y < .5) w = vW.y * 1.3 + 7.; a = agac(u, w, vec3(.150, .056, .021), vec3(.046, .016, .007), clamp(1.4 - f * 9., 0., 1.)); }
    float l = isik(vW, n, .1, false) * mix(.35, 1., harita()); float ao = y == 2 ? smoothstep(-70., -4., vW.y) * .8 + .2 : 1.; c = a * (l * 1.15 * ISIK + vec3(.17, .14, .13) * ao); vec3 r = reflect(-v, n); if (r.y > 0.) c += min(yansi(vW, r, 9.), vec3(7.)) * (.03 + .55 * fr) * (y == 2 ? 1. : .6);
  } else if (y == 4) { // parke ve kilim
    vec2 p = vW.xz; float sr = floor(p.x / 13.); float uz = p.y / 96. + rast(vec2(sr, 2.)) * 7.; float id = rast(vec2(sr, floor(uz))); vec2 w = vec2(fract(p.x / 13.) * 13., fract(uz) * 96.); float dz = smoothstep(.0, .35 + f, min(min(w.x, 13. - w.x), min(w.y, 96. - w.y))); a = agac(p.y + id * 300., p.x + id * 40., vec3(.17, .078, .032), vec3(.060, .024, .010), clamp(1.2 - f * 9., 0., 1.)) * (.65 + .6 * id) * mix(.3, 1., dz); float ci = 1.;
    vec2 e = abs(p) - vec2(112., 166.); float d = max(e.x, e.y); if (d < 0.) { ci = 0.; float ip = .8 + .4 * mix(.5, gur(p * vec2(1.6, 3.5)), clamp(1.3 - f * 2., 0., 1.)); a = d > -4. ? vec3(.030, .010, .009) : d > -5.2 ? vec3(.34, .20, .07) : d > -17. ? vec3(.120, .016, .015) : d > -18.2 ? vec3(.34, .20, .07) : vec3(.082, .012, .013); if (d > -16. && d < -6.2) { vec2 q = e.x > e.y ? p.yx : p; vec2 h = vec2(abs(mod(q.x, 14.) - 7.), abs(d + 11.1)); a = mix(a, vec3(.30, .17, .06), (1. - smoothstep(-.35, .35, h.x * .9 + h.y - 3.6)) * smoothstep(-.3, .3, h.x * .9 + h.y - 1.9)); } a *= ip; }
    vec2 g = abs(p) - vec2(60., 110.); float ma = mix(.34, 1., smoothstep(-6., 52., max(g.x, g.y))); float oda = .5 + .5 * (1. - smoothstep(60., 420., length(p))); c = a * (vec3(.50, .40, .34) * ma * oda + .35 * ISIK * smoothstep(20., 140., max(g.x, g.y)) * (1. - smoothstep(120., 330., length(p)))); vec3 r = reflect(-v, n); c += vec3(.10, .07, .05) * fr * ci;
  } else if (y == 5) { float d = smoothstep(-11., 1.5, vW.y); c = a * (.02 + d * d * (.25 + .6 * isik(vec3(vW.x, .5, vW.z), vec3(0., 1., 0.), .2, false))); }
  else if (y == 6) { float l = isik(vW, n, .15, true) * harita(); vec3 r = reflect(-v, n); c = a * (l * .55 * ISIK + .12) + a * yansi(vW, r.y < 0. ? vec3(r.x, -r.y, r.z) : r, 7.) * 1.1; }
  else { float l = isik(vW, n, .2, false); float uz = (1. - smoothstep(120., 560., length(vW.xz))); c = a * (l * .5 * ISIK + mix(vec3(.20, .18, .22), vec3(.56, .42, .30), .5 + .5 * n.y) * (.55 + .75 * uz)); c += vec3(.16, .11, .07) * fr * uMad.x; }
  c = mix(c, a * 1.7, clamp(max(vR.a, 0.) + uIsi, 0., 1.)); c = c * (2.51 * c + .03) / (c * (2.43 * c + .59) + .14); c = pow(clamp(c, 0., 1.), vec3(1. / 2.2)); c += (rast(gl_FragCoord.xy) - .5) / 255.; o = vec4(c * al, al); }`;

/** Yinelenen gürültü; gölgelendiricide hesaplamak yerine buradan okunur. */
function gurultuKur(g) { const B = 256; const v = new Uint8Array(B * B * 4); let t = 20270101; for (let i = 0; i < v.length; i++) { t = (t * 16807) % 2147483647; v[i] = t >> 8 & 255; } const d = g.createTexture(); g.bindTexture(g.TEXTURE_2D, d); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, B, B, 0, g.RGBA, g.UNSIGNED_BYTE, v); g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.REPEAT); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.REPEAT); return d; }
const dogru = (c) => [c >> 16 & 255, c >> 8 & 255, c & 255].map((x) => { const v = x / 255; return v * v * (v * 0.305 + 0.695); });
/** Motorun eki. cuha: çuhanın rengi; toplar(yer) her karede çağrılır. */
export function bilardoIsik(delikli, cuha = 0x0f7048) {
  let yer = new Float32Array(64); const delik = delikDizisi(delikli); const lamba = new Float32Array(LAMBALAR.flat()); const renk = dogru(cuha); let gl = null; let gurultu = null;
  return { golge: 1536, fs: () => FS, kur: (g) => { gl = g; gurultu = gurultuKur(g); }, toplar: (y) => { yer = topDizisi(y); }, bagla: (g, u) => { g.uniform4fv(u['uTop[0]'], yer); g.uniform3fv(u['uDel[0]'], delik); g.uniform3fv(u['uLa[0]'], lamba); g.uniform3fv(u.uCuha, renk); g.activeTexture(g.TEXTURE2); g.bindTexture(g.TEXTURE_2D, gurultu); g.uniform1i(u.uG, 2); },
    /** Eğik bakışta dokunun bulanmasını azaltır. */ keskin: (d) => { const e = gl?.getExtension('EXT_texture_filter_anisotropic'); if (e && d?.t) { gl.bindTexture(gl.TEXTURE_2D, d.t); gl.texParameterf(gl.TEXTURE_2D, e.TEXTURE_MAX_ANISOTROPY_EXT, 8); } return d; } };
}
