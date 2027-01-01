// Garaj Ligi 3B — maçın gerçekçi futbolcularını çizer: dokulu gövde, boyanan forma, sırt adı ve numarası, dört projektörlü ışık. motor.js'in karesine eklenir (q.h).
import { insanCoz3, kemik3, yakinlik } from './insan3.js';
import { yassi, dogruRenk } from './motor.js';
import { carp4 } from './temel.js';

const BAS = '#version 300 es\nprecision highp float;\nprecision highp sampler2DShadow;\n';
const DERI = 'layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec2 u; layout(location=3) in vec4 kb; layout(location=4) in vec4 ka; uniform vec4 uKe[60]; uniform mat4 uM; mat3x4 deri(){ ivec4 b = ivec4(kb) * 3; mat3x4 m = mat3x4(0.); for (int i = 0; i < 4; i++) { float w = ka[i]; m[0] += uKe[b[i]] * w; m[1] += uKe[b[i] + 1] * w; m[2] += uKe[b[i] + 2] * w; } return m; }';
const GV = `${BAS}${DERI} uniform mat4 uPV; void main(){ vec3 q = vec4(p * 3.2767, 1.) * deri(); gl_Position = uPV * uM * vec4(q, 1.); }`; const GF = `${BAS}uniform float uKoyu; out vec4 o; void main(){ o = vec4(0., 0., 0., uKoyu); }`;
const VS = `${BAS}${DERI} uniform mat4 uPV; uniform mat4 uGM; uniform vec3 uGun; uniform float uPay; out vec3 vN; out vec3 vW; out vec2 vU; out vec3 vG; out vec3 vP; out vec3 vB;
void main(){ mat3x4 m = deri(); vec3 b = p * 3.2767; vec3 q = vec4(b, 1.) * m; vec4 w = uM * vec4(q, 1.); vW = w.xyz; vN = mat3(uM) * (vec4(n, 0.) * m); vU = u; vP = b; vB = n; vec3 k = normalize(vN); vec4 g = uGM * vec4(w.xyz + (k + uGun) * uPay, 1.); vG = g.xyz * .5 + .5; gl_Position = uPV * w; }`;
const FS = `${BAS}in vec3 vN; in vec3 vW; in vec2 vU; in vec3 vG; in vec3 vP; in vec3 vB; uniform vec3 uGoz; uniform vec3 uGun; uniform vec3 uGunR; uniform vec3 uUst; uniform vec3 uAlt; uniform sampler2D uD; uniform sampler2D uNr; uniform sampler2D uMs; uniform sampler2D uNo; uniform sampler2DShadow uGo; uniform float uBas; uniform float uAy; uniform vec3 uA; uniform vec3 uB; uniform vec3 uSo; uniform vec3 uCo; uniform vec3 uKr; uniform vec3 uTen; uniform vec3 uSac; uniform float uDe; uniform vec4 uNk; uniform vec3 uNr2; uniform vec3 uKo; uniform vec3 uSy; uniform float uAt; uniform float uKap; uniform float uBi; out vec4 o;
vec3 dogru(vec3 c){ return c * c * (c * .305 + .695); }
float golge(){ if (vG.x < .01 || vG.x > .99 || vG.y < .01 || vG.y > .99 || vG.z > 1.) return 1.; float s = 0.; for (int i = 0; i < 5; i++) { vec2 k = i == 0 ? vec2(0.) : i == 1 ? vec2(1.1, .4) : i == 2 ? vec2(-.4, 1.1) : i == 3 ? vec2(-1.1, -.4) : vec2(.4, -1.1); s += texture(uGo, vec3(vG.xy + k / 1024., vG.z)); } return s / 5.; }
float kes(float d){ float f = fwidth(d) + .0004; return smoothstep(-f, f, d); }
/* Forma: çizgi, yarım ya da düz; kol ağzı, yaka ve etek öteki renkle biter. */
vec3 forma(vec3 p){ float ax = abs(p.x); float kol = kes(ax - .215 - max(0., 1.36 - p.y) * .25); vec3 c = uA; if (uDe > .5 && uDe < 1.5) { float t = abs(fract((p.x + 5.0275) / .11 * .5) - .5) * 2. - .5; c = mix(uA, uB, kes(t * .055) * (1. - kol)); } else if (uDe > 1.5 && uDe < 2.5) c = mix(uB, uA, kes(p.x)); else if (uDe > 2.5) c = mix(uA, uB, kol);
  vec3 k = uDe > 2.5 ? uA : uB; c = mix(c, k, kes(.088 - length(vec2(p.x, (p.z - .012) * 1.15))) * step(1.4, p.y)); float ag = dot(vec2(ax, p.y), vec2(.707, -.707)) + .58; c = mix(c, k, kes(ag - .047) * kol); if (uKap > .5) c = mix(c, vec3(.9, .62, .02), kol * step(0., p.x) * kes(.026 - abs(ag - .0))); return c; }
/* Hücrenin üst bölümü ad, altı numara; göğüste ve şortta yalnız numara ya da yazı. */
vec2 yazi(vec3 p, vec3 n){ vec2 dx = dFdx(p.xy); vec2 dy = dFdy(p.xy); vec2 q = vec2(-1.); vec2 k = vec2(0.); vec2 yr = uNk.xy; vec2 zw = uNk.zw; if (uNk.x < 0.) return vec2(0.);
  if (n.z < -.1 && p.y > 1.02) { k = vec2(-1., -1.) / .36; q = vec2(.5, 1.475 / .36) + p.xy * k; }
  else if (n.z > .1 && p.y > 1.1) { k = vec2(1. / .24, -1. / .06); q = vec2(.5, 1.315 / .06) + p.xy * k; yr = vec2(0., .9375); zw = vec2(.25, .0625); }
  else if (n.z > .1 && p.y < .86 && p.y > .6) { k = vec2(.76, -.7) / .085; q = vec2(.12 + .76 * .5 + .115 * k.x, .28 + .76 * .7 / .085) + p.xy * k; if (q.y < .28) return vec2(0.); }
  if (q.x < .01 || q.x > .99 || q.y < .01 || q.y > .985) return vec2(0.); return textureGrad(uNo, yr + q * zw, dx * k * zw, dy * k * zw).rg; }
float parla(vec3 n, vec3 h, float us){ return pow(max(dot(n, h), 0.), us) * (us + 8.) / 25.; }
void main(){
  vec4 t = texture(uD, vU); if (uAt > .5 && t.a < .42) discard; vec3 v = normalize(uGoz - vW); vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n; vec3 m = texture(uMs, vU).rgb; vec3 c = dogru(t.rgb); vec3 nr = vec3(.5, .5, .2);
  if (uAy > .5) { nr = texture(uNr, vU).rgb; vec3 a = dFdx(vW); vec3 b = dFdy(vW); vec2 e = dFdx(vU); vec2 f = dFdy(vU); vec3 bt = cross(b, n); vec3 at = cross(n, a); vec3 T = bt * e.x + at * f.x; vec3 B = bt * e.y + at * f.y; float u = inversesqrt(max(max(dot(T, T), dot(B, B)), 1e-12)); vec2 q = nr.xy * 2. - 1.; n = normalize(T * u * q.x - B * u * q.y + n * sqrt(max(.1, 1. - dot(q, q)))); }
  float ten; float pu = nr.z; float ku = 0.;
  if (uBas > .5) { ten = m.b * step(m.g, .5); c = mix(c * mix(vec3(1.), uTen, m.b), c * uSac, m.g); }
  else { float kr = min(m.r, m.b); float fo = clamp(m.r - kr, 0., 1.); float co = clamp(m.b - kr, 0., 1.); float kolda = step(-.572, (abs(vP.x) - vP.y) * .707) * step(.28, abs(vP.x)); float cip = max(kolda, step(vP.y, .64) * step(.4, vP.y) * fo); c = mix(c, dogru(vec3(.66, .46, .365)), cip * max(max(fo, co), m.g)); fo *= 1. - cip; co *= 1. - cip; float so = m.g * (1. - kolda); ten = clamp(1. - fo - kr - so - co, 0., 1.); vec3 kg = c / .62; vec3 fc = forma(vP); vec2 y = yazi(vP, vB); fc = mix(mix(fc, uKo, y.x), uNr2, y.y); vec3 sc = mix(uSo, uSy, y.y); vec3 cc = mix(uCo, uA, kes(.012 - abs(abs(vP.y - .395) - .02)) * .9); vec3 el = mix(c * uTen, vec3(.72, .78, .8) * (kg.g * .6 + .4), kes((abs(vP.x) - vP.y) * .707 - uBi) * step(.28, abs(vP.x))); c = el * ten + kg * (fc * fo + sc * so + cc * co) + c * uKr * kr; ku = fo + so + co; }
  float s = golge(); float nv = max(dot(n, v), 0.); float nl = dot(n, uGun); vec3 yari = mix(uAlt, uUst, n.y * .5 + .5); vec3 wr = mix(vec3(0.), vec3(.34, .13, .07), ten); vec3 key = uGunR * clamp((vec3(nl) + wr) / (1. + wr), 0., 1.) * mix(vec3(s), vec3(1.), wr * .35);
  vec3 is = yari * .82 + key * .62; float us = mix(14., 46., ten); vec3 pr = uGunR * parla(n, normalize(uGun + v), us) * s * .6; for (int i = 0; i < 3; i++) { vec3 L = normalize(i == 0 ? vec3(.8, .75, -.6) : i == 1 ? vec3(-.8, .75, -.65) : vec3(.75, .75, .7)); float k = max(dot(n, L), 0.); is += uGunR * k * .2; pr += uGunR * parla(n, normalize(L + v), us) * .22; }
  float fr = pow(1. - nv, 4.); c = c * is + pr * (pu * .2 + fr * .12) * mix(vec3(1.), c * 2., ku * .5) + yari * fr * (ku * .1 + .05) * (c + .05); c *= .86 + .14 * smoothstep(0., .5, vW.y);
  c = c * (2.51 * c + .03) / (c * (2.43 * c + .59) + .14); o = vec4(pow(clamp(c, 0., 1.), vec3(1. / 2.2)), 1.); }`;

const DESEN_NO = { duz: 0, cubuk: 1, yarim: 2, kol: 3 }; const KRAMP = ['#f4f6f8', '#16181c', '#ff4d2e', '#d7f205', '#2f6bff', '#f4f6f8'].map(dogruRenk); const YAZI = [1, 1, 1]; const KARA = [0.012, 0.014, 0.02];
const resim = (ad) => fetch(`mac/${ad}`).then((r) => { if (!r.ok) throw new Error(`${ad}: ${r.status}`); return r.blob(); }).then((b) => createImageBitmap(b, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }));
const DOKU = ['g.webp', 'g-n.jpg', 'g-m.jpg', ...['kisa', 'rasta', 'sakal', 'dalga'].flatMap((b) => [`${b}.webp`, `${b}-n.jpg`, `${b}-m.jpg`]), 'tel.webp', 'cim.webp', 'cim-n.webp']; let paket = null;
/** Model ve dokular bir kez iner; olmazsa çağıran eski oyuncularla sürer. */
export const macYukle = () => { paket ??= Promise.all([fetch('mac/futbolcu.bin').then((r) => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then(insanCoz3), ...DOKU.map(resim)]).then(([V, ...d]) => ({ V, d: Object.fromEntries(DOKU.map((a, i) => [a, d[i]])) })).catch((e) => { paket = null; throw e; }); return paket; };

const acik = (c) => c[0] * 0.3 + c[1] * 0.6 + c[2] * 0.1; const iki = (f) => f.desen === 'cubuk' || f.desen === 'yarim';
/** Yazı: açık düz formada siyah, ötekilerde beyaz; iki renkli formada koyu konturlu. */
const yaziRengi = (f) => { const a = acik(dogruRenk(f.a)); const b = iki(f) ? acik(dogruRenk(f.b)) : a; const siyah = Math.min(a, b) > 0.25; return { Y: siyah ? KARA : YAZI, K: iki(f) ? (siyah ? YAZI : KARA) : dogruRenk(f.a) }; };
/** m: motorKur'un motoru, P: macYukle'nin paketi. */
export function futbolKur(m, P) {
  const { g } = m; const { V } = P; const el_ = V.eklem[V.no['L Hand']]; const BILEK = (el_[0] - el_[1]) * 0.707 - 0.03; let R = null; const [gb, gn] = V.parca.govde[2]; const [kb, kn] = V.parca.kisa[2]; const sira = new Uint16Array(V.sira.length + gn + kn); sira.set(V.sira); sira.set(V.sira.subarray(gb, gb + gn), V.sira.length); sira.set(V.sira.subarray(kb, kb + kn), V.sira.length + gn); const TEK = [V.sira.length, gn + kn]; // gölge: gövde ve baş tek çizimde
  const yazi = document.createElement('canvas'); yazi.width = 2048; yazi.height = 1024; let yaziVar = null;
  const doku = (k, tekrar = false) => { const t = g.createTexture(); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, t); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, k); g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); const a = g.getExtension('EXT_texture_filter_anisotropic'); if (a && tekrar) g.texParameterf(g.TEXTURE_2D, a.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, g.getParameter(a.MAX_TEXTURE_MAX_ANISOTROPY_EXT))); return t; };
  m.kurulum(() => {
    R = { g: m.derle(GV, GF), a: m.derle(VS, FS), vao: g.createVertexArray(), d: {} }; g.bindVertexArray(R.vao); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, V.veri, g.STATIC_DRAW); for (const [i, n, t, nr, o] of [[0, 3, g.SHORT, true, 0], [1, 3, g.BYTE, true, 8], [2, 2, g.UNSIGNED_SHORT, true, 12], [3, 4, g.UNSIGNED_BYTE, false, 16], [4, 4, g.UNSIGNED_BYTE, true, 20]]) { g.enableVertexAttribArray(i); g.vertexAttribPointer(i, n, t, nr, 24, o); }
    g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ELEMENT_ARRAY_BUFFER, sira, g.STATIC_DRAW); g.bindVertexArray(null); for (const [ad, k] of Object.entries(P.d)) R.d[ad] = doku(k, ad.startsWith('cim')); R.yazi = doku(yazi); R.taze = true;
  });
  /** Maçın sırt yazıları: l = [{ad, no}], sıra oyuncunun hücresidir. Göğüste takımın yazısı durur. */
  function adlar(l) {
    yaziVar = l; const c = yazi.getContext('2d'); c.globalCompositeOperation = 'source-over'; c.fillStyle = '#000'; c.fillRect(0, 0, 2048, 1024); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; const yaz = (y, a, b, k) => { c.strokeStyle = '#f00'; c.lineWidth = k; c.strokeText(y, a, b); c.fillStyle = '#ff0'; c.fillText(y, a, b); };
    l.forEach(({ ad, no }, i) => { const x = (i % 10) * 204.8 + 102.4; const y = Math.floor(i / 10) * 232; let p = 42; const A = ad.toLocaleUpperCase('tr'); do { c.font = `700 ${p}px Barlow,sans-serif`; p -= 2; } while (c.measureText(A).width > 186 && p > 14); yaz(A, x, y + 30, 7); c.font = '800 172px Barlow,sans-serif'; yaz(no, x, y + 142, 13); });
    c.font = '800 56px Barlow,sans-serif'; if ('letterSpacing' in c) c.letterSpacing = '8px'; yaz('GARAJ', 256, 994, 9); if ('letterSpacing' in c) c.letterSpacing = '0px'; if (R) R.taze = true;
  }
  document.fonts?.load?.('800 40px Barlow').then(() => yaziVar && adlar(yaziVar), () => {});
  const hucre = (i) => (i < 0 ? [-1, 0, 0.1, 0.2266] : [((i % 10) * 204.8) / 2048, (Math.floor(i / 10) * 232) / 1024, 0.1, 0.2266]);
  let L = []; const M = Array.from({ length: 48 }, () => new Float32Array(240)); const tek = (x) => g.drawElements(g.TRIANGLES, x[1], g.UNSIGNED_SHORT, x[0] * 2);
  const gorunur = (pv, x) => { const a = x.m; const w = pv[3] * a[12] + pv[7] * 1 + pv[11] * a[14] + pv[15]; if (w < -1) return false; const q = pv[0] * a[12] + pv[4] * 1 + pv[8] * a[14] + pv[12]; return Math.abs(q) < w + 3; };
  return {
    V, cim: () => [R.d['cim.webp'], R.d['cim-n.webp']], adlar,
    /** Karenin insanları: {m: yer matrisi, T: duruş, f: forma renkleri, y: yüz (yuzSec), no: yazı hücresi ya da −1}. */
    kare(l) { L = l.slice(0, 48); L.forEach((x, i) => { x.ke = kemik3(V, x.T, M[i]); }); },
    golge(gm) { g.useProgram(R.g.p); const u = R.g.u; g.uniformMatrix4fv(u.uPV, false, gm); g.bindVertexArray(R.vao); for (const x of L) { if (!gorunur(gm, x)) continue; g.uniform4fv(u['uKe[0]'], x.ke); g.uniformMatrix4fv(u.uM, false, x.m); tek(TEK); } g.bindVertexArray(null); },
    yere(pv, isik) { g.useProgram(R.g.p); const u = R.g.u; g.bindVertexArray(R.vao); for (const x of L) { if (!gorunur(pv, x)) continue; g.uniform4fv(u['uKe[0]'], x.ke); g.uniformMatrix4fv(u.uM, false, x.m); yassi(x.m[12], x.m[14]).forEach(([y, k], i) => { isik(i); g.uniformMatrix4fv(u.uPV, false, carp4(pv, y)); g.uniform1f(u.uKoyu, k); tek(TEK); }); } g.bindVertexArray(null); },
    ciz(q) {
      if (R.taze) { R.taze = false; g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, R.yazi); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, yazi); g.generateMipmap(g.TEXTURE_2D); }
      g.useProgram(R.a.p); const { u } = R.a; g.uniformMatrix4fv(u.uPV, false, q.pv); g.uniformMatrix4fv(u.uGM, false, q.gm); g.uniform1f(u.uPay, q.pay); for (const [a, b] of [['uGoz', q.goz], ['uGun', q.gun], ['uGunR', q.gunR], ['uUst', q.ust], ['uAlt', q.alt]]) g.uniform3fv(u[a], b); ['uD', 'uNr', 'uMs', 'uNo', 'uGo'].forEach((a, i) => g.uniform1i(u[a], i)); const bag = (i, t) => { g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, t); }; bag(3, R.yazi); bag(4, q.golgeDoku); g.bindVertexArray(R.vao);
      const l = L.filter((x) => gorunur(q.pv, x)).map((x) => ({ x, d: q.duz ?? yakinlik(Math.hypot(x.m[12] - q.goz[0], 1 - q.goz[1], x.m[14] - q.goz[2]), q.aci ?? 0.7) + (q.sade ?? 0) })); const govde = (ad) => { bag(0, R.d[`${ad}.webp`]); bag(1, R.d[`${ad}-n.jpg`]); bag(2, R.d[`${ad}-m.jpg`]); }; const kisi = ({ x, d }) => { g.uniform4fv(u['uKe[0]'], x.ke); g.uniformMatrix4fv(u.uM, false, x.m); g.uniform1f(u.uAy, d < 2 ? 1 : 0); g.uniform3fv(u.uTen, x.y.ten); return Math.min(2, d); };
      govde('g'); g.uniform1f(u.uBas, 0); g.uniform1f(u.uAt, 0); for (const y of l) { const { x } = y; const d = kisi(y); const { f } = x; g.uniform3fv(u.uA, f.A); g.uniform3fv(u.uB, f.B); g.uniform3fv(u.uSo, f.S); g.uniform3fv(u.uCo, f.C); g.uniform3fv(u.uNr2, f.Y); g.uniform3fv(u.uKo, f.K); g.uniform3fv(u.uSy, f.Z); g.uniform1f(u.uDe, f.D); g.uniform1f(u.uKap, x.kap ? 1 : 0); g.uniform1f(u.uBi, x.f.kaleci ? BILEK : 9); g.uniform3fv(u.uKr, KRAMP[x.y.kramp]); g.uniform4fv(u.uNk, hucre(x.no)); tek(V.parca.govde[d]); }
      g.uniform1f(u.uBas, 1); for (const b of ['kisa', 'rasta', 'sakal', 'dalga']) { const k = l.filter(({ x }) => x.y.bas === b); if (!k.length) continue; govde(b); for (const y of k) { const d = kisi(y); g.uniform3fv(u.uSac, b === 'rasta' ? [0.35, 0.35, 0.35] : y.x.y.sac); tek(V.parca[b][d]); } if (b === 'rasta') { bag(0, R.d['tel.webp']); g.uniform1f(u.uAt, 1); for (const y of k) { const d = kisi(y); g.uniform1f(u.uAy, 0); g.uniform3fv(u.uSac, [0.8, 0.8, 0.8]); tek(V.parca.tel[d]); } g.uniform1f(u.uAt, 0); } }
      g.bindVertexArray(null);
    },
  };
}
/** oyuncu3.js'teki forma tanımı → çizimdeki renkler. */
export const formaRengi = (f) => { const A = dogruRenk(f.a); const B = dogruRenk(f.b); return { A, B: f.kaleci ? A.map((x) => x * 0.45) : B, S: dogruRenk(f.sort ?? f.a), C: f.kaleci || f.desen === 'duz' ? A : B, D: DESEN_NO[f.desen] ?? 0, ...yaziRengi(f), Z: acik(dogruRenk(f.sort ?? f.a)) > 0.3 ? KARA : YAZI, kaleci: !!f.kaleci }; };
