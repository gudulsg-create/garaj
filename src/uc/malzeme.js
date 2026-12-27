// Garaj 3B — gerçekçi yüzeyler: sıva, kiremit, kilit taşı, asfalt, çim, cam, kesme taş… Resim dosyası yok; hepsi gölgelendiricide, dünya konumundan üretilir.
// Köşenin ışıma kanalı eksiyse malzeme numarasıdır. motorKur'a `ek` olarak verilir; vermeyen oyunların gölgelendiricisi değişmez.
import { renk } from '../oyunlar/gece/model.js';

export const MALZEME = { siva: 1, kiremit: 2, kilit: 3, asfalt: 4, cim: 5, cam: 6, ahsap: 7, oluklu: 8, dam: 9, yaprak: 10, tas: 11, fayans: 12, toprak: 13, kursun: 14, boya: 15, tartan: 16, kaya: 17 };
/** Rengi malzemeyle birleştirir: mal(0xc9764a, 'kiremit') */
export const mal = (r, ad) => { const c = renk(r); c[3] = -MALZEME[ad]; return c; };

const BILDIRIM = `uniform sampler2D uG; uniform sampler2D uOr; uniform vec4 uOrK;
float rs(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float derz(vec2 w, vec2 b, float e, float f){ vec2 d = min(w, 1. - w) * b; return smoothstep(e - f, e + f, min(d.x, d.y)); }
void main(){`;
const YUZEY = `
  int mk = int(.5 - vR.a); float mp = uMad.x; float ao = 1.; float hh = 0.;
  if (mk > 0) {
    bool yat = n.y > .6; vec2 yz = normalize(vec2(-n.z, n.x) + 1e-5); vec2 q = yat ? vW.xz : vec2(dot(vW.xz, yz), vW.y); vec2 fq = fwidth(q); float f = min(max(fq.x, fq.y), .2);
    vec4 g1 = texture(uG, q * .35); vec4 g2 = texture(uG, q * .061); vec4 g3 = texture(uG, q * .012 + .3); vec4 g4 = texture(uG, vec2(q.x * .22, q.y * .018)); vec4 g5 = texture(uG, q * vec2(.05, .9)); vec4 yer = texture(uOr, (vW.xz - uOrK.xy) * uOrK.zw);
    mp = .06;
    if (mk == 1) { a *= .88 + .24 * g2.g; a *= 1. - .3 * smoothstep(.55, .85, g4.g); a *= mix(.62, 1., smoothstep(0., 1.1, vW.y + g1.g * .6 - .3)); hh = g1.r * .012; }
    else if (mk == 2) { vec2 d = normalize(n.xz + 1e-5); vec2 c = vec2(dot(vW.xz, vec2(-d.y, d.x)) / .27, dot(vW.xz, d) / .33); vec2 id = floor(c); vec2 w = c - id; float k = clamp(1.6 - f * 6., 0., 1.); float oluk = sin(w.x * 3.1416); a *= mix(.66, .46 + .42 * rs(id), .85); a *= mix(1., (.42 + .7 * sqrt(oluk)) * mix(.4, 1.06, smoothstep(0., .2, w.y)), k); a = mix(a, a * vec3(.55, .58, .5), smoothstep(.5, .8, g2.g) * .6); hh = (oluk * .055 + w.y * .04) * k; }
    else if (mk == 3) { vec2 b = vec2(.46, .23); vec2 c = q / b; c.x += .5 * mod(floor(c.y), 2.); vec2 id = floor(c); vec2 w = c - id; float k = clamp(1.6 - f * 9., 0., 1.); float dz = derz(w, b, .017, f); a *= .7 + .32 * mix(.5, rs(id), k); a = mix(a, a * vec3(1.12, .95, .84), step(.72, rs(id + 9.)) * k); a *= mix(1., .45 + .55 * dz, k); a *= .74 + .5 * g2.g; a *= .88 + .24 * g1.r; a = mix(a, a * .62, smoothstep(.55, .85, g3.g)); hh = (dz * .02 + g1.r * .01) * k; mp = .1; }
    else if (mk == 4) { a *= .62 + .76 * g1.r; a *= .74 + .5 * g3.g; a *= .88 + .24 * g2.b; float ct = abs(g2.g - .5); a *= mix(1., mix(.5, 1., smoothstep(.002, .008 + f * .1, ct)), smoothstep(.56, .66, g3.b)); hh = g1.r * .03; mp = .12; }
    else if (mk == 5) { float ot = texture(uG, q * vec2(1.5, .62)).r; a *= mix(.22, 1.35, ot * .65 + g1.r * .35) * (.5 + .75 * g2.g); a = mix(a, vec3(.2, .165, .07) * (.6 + .8 * ot), smoothstep(.52, .86, g3.g * .65 + g2.b * .35) * .62); hh = ot * .06; mp = .02; }
    else if (mk == 6) { float p = .8 + .2 * sin(q.x * 34. + g1.g * 4.); a *= p * (.8 + .4 * g2.b); mp = 1.; }
    else if (mk == 7) { float d = g5.g * .7 + g1.r * .3; a *= .55 + .9 * d; hh = d * .02; mp = .22; }
    else if (mk == 8) { float o = sin(q.y * 26.); a *= (.82 + .2 * o) * (.8 + .4 * g4.g); hh = o * .03; mp = .5; }
    else if (mk == 9) { vec2 b = vec2(1.9, 7.); vec2 w = fract(q / b); a *= .78 + .3 * derz(w, b, .035, f); a *= (.72 + .56 * g2.g) * (.85 + .3 * g1.r); a = mix(a, a * .6, smoothstep(.58, .75, g3.b)); hh = g1.r * .014; }
    else if (mk == 10) { a *= .55 + .9 * g1.a; a *= .8 + .4 * g2.g; mp = .1; }
    else if (mk == 11) { vec2 b = vec2(1.15, .52); vec2 c = q / b; c.x += .5 * mod(floor(c.y), 2.) + rs(vec2(floor(c.y), 3.)) * .2; vec2 id = floor(c); vec2 w = c - id; float dz = derz(w, b, .014, f); a *= .8 + .32 * rs(id); a = mix(a, a * vec3(1.05, .93, .78), rs(id + 5.) * .7); a *= .55 + .45 * dz; a *= (.84 + .32 * g1.g) * (1. - .25 * smoothstep(.55, .85, g4.g)); if (!yat) a *= mix(.68, 1., smoothstep(0., 1.2, vW.y)); hh = dz * .02 + g1.r * .014; }
    else if (mk == 12) { vec2 b = vec2(.95); vec2 c = q / b; vec2 id = floor(c); float dz = derz(c - id, b, .012, f); a *= (.9 + .14 * rs(id)) * (.94 + .12 * g2.b); a *= .55 + .45 * dz; mp = .55; hh = dz * .006; }
    else if (mk == 13) { a *= (.66 + .68 * g1.r) * (.76 + .48 * g2.g); hh = g1.r * .03; mp = .03; }
    else if (mk == 14) { a *= (.74 + .52 * g2.g) * (1. - .25 * smoothstep(.5, .8, g4.g)); hh = g2.g * .05; mp = .5; }
    else if (mk == 15) { a *= .95 + .1 * g1.r; a = mix(a, vec3(.3, .26, .2), .12 * smoothstep(.5, .2, vW.y)); mp = .95; }
    else if (mk == 17) { vec3 b = abs(n); b /= b.x + b.y + b.z; vec4 k = texture(uG, vW.yz * .16) * b.x + texture(uG, vW.xz * .16) * b.y + texture(uG, vW.xy * .16) * b.z; vec4 k2 = texture(uG, vW.yz * .5) * b.x + texture(uG, vW.xz * .5) * b.y + texture(uG, vW.xy * .5) * b.z; a *= (.45 + 1.1 * k.g) * (.7 + .6 * k2.r); a = mix(a, vec3(.075, .1, .04), smoothstep(.5, .75, k.b) * smoothstep(.1, .8, n.y) * .7); hh = k.g * .5 + k2.r * .05; }
    else { a *= .72 + .56 * g1.a; a *= .85 + .3 * g2.g; hh = g1.r * .02; }
    if (vW.y < .5) ao = yat ? yer.r : mix(.7, 1., smoothstep(0., .5, vW.y)); if (n.y < -.3) ao *= .6;
  }
  vec3 px = dFdx(vW); vec3 py = dFdy(vW); vec3 r1 = cross(py, n); vec3 r2 = cross(n, px); float de = dot(px, r1); n = normalize(abs(de) * n - sign(de) * (dFdx(hh) * r1 + dFdy(hh) * r2) + n * 1e-9);
`;
const degis = (s, a, b) => { if (!s.includes(a)) throw new Error(`Malzeme: gölgelendiricide yok: ${a}`); return s.replace(a, () => b); };

const N = 256; let ham = null;
/** Döşenebilir gürültü: R ince tane, G bulut, B başka bulut, A yaprak öbeği. */
function gurultu() {
  if (ham) return ham; let t = 7; const r = () => { t = (t * 1664525 + 1013904223) >>> 0; return t / 4294967296; };
  const kat = (p) => { const k = Float32Array.from({ length: p * p }, r); return (x, y) => { const u = (x / N) * p; const v = (y / N) * p; const i = Math.floor(u); const j = Math.floor(v); const a = u - i; const b = v - j; const s = a * a * (3 - 2 * a); const q = b * b * (3 - 2 * b); const K = (m, n) => k[(m % p) + (n % p) * p]; return (K(i, j) * (1 - s) + K(i + 1, j) * s) * (1 - q) + (K(i, j + 1) * (1 - s) + K(i + 1, j + 1) * s) * q; }; };
  const bulut = () => { const l = [5, 11, 23, 47, 96].map(kat); return (x, y) => { let s = 0; let g = 0.5; for (const f of l) { s += f(x, y) * g; g *= 0.55; } return s / 1.055; }; };
  const [g, b, i1, i2, y] = [bulut(), bulut(), kat(128), kat(64), kat(40)]; const d = new Uint8Array(N * N * 4); const sik = (v, k) => Math.max(0, Math.min(255, (0.5 + (v - 0.5) * k) * 255));
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const o = (j * N + i) * 4; d[o] = sik(r() * 0.35 + i1(i, j) * 0.4 + i2(i, j) * 0.25, 1.5); d[o + 1] = sik(g(i, j), 2); d[o + 2] = sik(b(i, j), 2); d[o + 3] = sik(y(i, j) * 0.6 + i1(i, j) * 0.4, 1.6); }
  return (ham = d);
}

/** Motor eki. ortme: yere vuran temas gölgesi {tuval, x, z, w, d} — dünyayı kuşbakışı kaplayan gri resim. */
export function malzemeEki(ortme) {
  let tg; let to;
  return {
    golge: 2048,
    fs(s) {
      s = degis(s, 'void main(){', BILDIRIM); s = degis(s, 'if (uCim > .5) a = cim(vW.xz);', `if (uCim > .5) a = cim(vW.xz);${YUZEY}`); s = degis(s, 'float par = uMad.x;', 'float par = mp;');
      s = degis(s, '(yari(n) * (.72 + .28 * s) + uGunR * nl)', '(ao * yari(n) * (.72 + .28 * s) + uGunR * nl * (.45 + .55 * ao))'); return degis(s, 'clamp(vR.a + uIsi, 0., 1.)', 'clamp(max(vR.a, 0.) + uIsi, 0., 1.)');
    },
    kur(g) {
      const yap = (yukle, sar) => { const t = g.createTexture(); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, t); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); yukle(); g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); for (const k of [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T]) g.texParameteri(g.TEXTURE_2D, k, sar); return t; };
      tg = yap(() => g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, N, N, 0, g.RGBA, g.UNSIGNED_BYTE, gurultu()), g.REPEAT); to = yap(() => g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, ortme.tuval), g.CLAMP_TO_EDGE);
    },
    bagla(g, u) { g.activeTexture(g.TEXTURE2); g.bindTexture(g.TEXTURE_2D, tg); g.uniform1i(u.uG, 2); g.activeTexture(g.TEXTURE3); g.bindTexture(g.TEXTURE_2D, to); g.uniform1i(u.uOr, 3); g.uniform4f(u.uOrK, ortme.x, ortme.z, 1 / ortme.w, 1 / ortme.d); },
  };
}
