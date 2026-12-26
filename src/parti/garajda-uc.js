// Garaj 3B — ana sayfadaki koltuklar: uygulaması açık olan herkes kendi yüzüyle garajdaki kanepede oturur.
import { sekil } from '../uc/sekil.js';
import { yerlestir } from '../uc/matris.js';
import { sigdir } from './figur.js';
import { figur, huzme } from './sahne.js';
import { mekan } from './mekan.js';
import { koltukAgi } from '../uc/garaj-esya.js';
import { ESYALAR, bizimKanepe } from '../uc/bizim-garaj.js';

const ACI = 0.5; const ARA = 1.16; const DERIN = 1.3; const YUKSEK = 1.36; const OTUR = 0.56;
const RENK = [[0x2f2622, 0x9a5c32], [0x4a3568, 0x6b4a94], [0x3f7a35, 0x63b053], [0x4f4a44, 0x8a8175]];
/** n kişiyi kanepelere böler: sıralar arkaya doğru yükselir. → {kisi: [{x, y, z}], sira: [{n, en, y, z}]} */
export function koltukYerleri(n) {
  const enCok = n <= 12 ? 4 : 5; const adet = Math.max(1, Math.ceil(n / enCok)); const kisi = []; const sira = []; let kalan = n;
  for (let k = 0; k < adet; k++) { const m = Math.ceil(kalan / (adet - k)); kalan -= m; const y = k * YUKSEK; const z = -k * DERIN; sira.push({ n: m, en: Math.max(3, m) * ARA, y, z }); for (let i = 0; i < m; i++) kisi.push({ x: (i - (m - 1) / 2) * ARA, y, z }); }
  return { kisi, sira };
}
/** durum: {ben, kisi: [{id, i: renk, ad, kisa}]} */
export const GARAJDA = {
  kare(K, d) {
    const l = []; const dokun = []; const { kisi, sira } = koltukYerleri(d.kisi.length); const son = sira.length - 1; const en = Math.max(...sira.map((s) => s.en)); const R = 0.9 + son * DERIN;
    const arka = []; const isik = mekan(K, arka, 'garaj', R, 0, Math.max(1.6, en / 2 - 0.1)); const eski = K.ag('kanepe', () => []); l.push(...arka.filter((x) => x.a !== eski)); // kanepelerini bu sahne kendisi koyar
    sira.forEach((s, k) => {
      const [g, m] = RENK[k % RENK.length]; if (k) l.push({ a: K.ag(`set${k}:${s.en.toFixed(2)}`, () => sekil().kutu(0, s.y / 2, s.z, s.en + 0.9, s.y, DERIN, 0.05, 0x9a6a3c).kutu(0, s.y - 0.03, s.z + DERIN / 2, s.en + 0.94, 0.09, 0.08, 0.03, 0xffd98a).bitir()), m: yerlestir(0, 0, 0), p: 0.3 });
      l.push({ a: K.ag(`knp${k}:${s.en.toFixed(2)}`, () => (k ? koltukAgi(s.en, g, m, []) : bizimKanepe(s.en))), m: yerlestir(0, s.y, s.z), p: 0.08 });
    });
    d.kisi.forEach((p, n) => {
      const y = kisi[n]; const g = K.gecen(`gel:${p.id}`, 1, true); const u = K.az ? 1 : 1 - (1 - Math.min(1, g / 0.55)) ** 3; const x = K.y(`x:${p.id}`, y.x, 6); const Y = K.y(`y:${p.id}`, y.y, 6); const z = K.y(`z:${p.id}`, y.z, 6); const selam = !K.az && g < 3;
      figur(K, l, { i: p.i, no: `g:${p.id}`, p: [x, Y + OTUR + (1 - u) * 1.8, z + 0.12], o: 0.9 * Math.min(1, u * 1.3), foto: p.id, ad: p.ad, alt: p.kisa, altR: p.kisa === 'Garajda' ? '#bfe8cf' : '#ffd23f', vurgu: p.id === d.ben, kol: K.y(`s:${p.id}`, selam ? 1 : 0, 6, 0), ey: 0.32, ez: 0.62, eo: 1.12 });
      dokun.push({ id: p.id, p: [x, Y + OTUR + 0.65, z + 0.2], w: 0.55, h: 0.85 }); if (g < 1.6 && !K.az) huzme(K, l, [x, Y + OTUR, z + 0.1], 1 - g / 1.6, 0xffe08a, 0.5);
    });
    l.push({ a: K.ag('bg:masa', ESYALAR.masa), m: yerlestir(0, 0, 2.15, 0, 0, 0, 0.72), p: 0.3 }); // herkes masanın çevresinde
    const ust = son * YUKSEK + 2.25; const uz = sigdir(en / 2 + 0.5, ust / 2 + 0.16, ACI, K.oran) + 1.15; return { ...isik, goz: [0, ust / 2 + 0.75 + son * 0.5, uz], hedef: [0, ust / 2 - 0.12, -son * DERIN * 0.4], aci: ACI, sal: 0.05, golge: { m: [0, ust / 2, -son * DERIN * 0.5], r: Math.max(4, en * 0.75 + son) }, l, dokun };
  },
};
