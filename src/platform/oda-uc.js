// Garaj 3B — ana ekranın odası: solda herkesin kendi yüzüyle oturduğu kanepe, sağda ona dönük Garaj TV. Kamera köşeden, çeyrek açıyla bakar; televizyona dokununca ekrana girer.
import { sekil } from '../uc/sekil.js';
import { yerlestir, uygula } from '../uc/matris.js';
import { ESYALAR, pervaneler, bizimKanepe, plastikKoltuk, parkeZemin, DUVAR, YESIL, MOR } from '../uc/bizim-garaj.js';
import { koltukAgi } from '../uc/garaj-esya.js';
import { carp4 } from '../oyunlar/gece/motor.js';
import { sigdir } from '../parti/figur.js';
import { figur, huzme, birim } from '../parti/sahne.js';
import { televizyon, EKRAN_ORTA } from './tv-duvar-uc.js';
import { odaSusle, susRengi } from './gun-uc.js';

const PI = Math.PI; const ACI = 0.5; const ARA = 1.2; const DERIN = 1.25; const YUKSEK = 1.42; const OTUR = 0.56; const KOSE = PI / 4; const TV_BOY = 0.8;
/** Ad levhasının eni; yan yana oturanların levhaları birbirine değmez. */
export const AD_EN = 1.16;
const RENK = [[0x2f2622, 0x9a5c32], [0x4a3568, 0x6b4a94], [0x3f7a35, 0x63b053], [0x4f4a44, 0x8a8175]];
/** n kişiyi kanepelere böler: sıralar arkaya doğru yükselir; dar ekranda sıralar kısa, tribün yüksek olur. → {kisi: [{x, y, z}], sira: [{n, en, y, z}]} */
export function koltukYerleri(n, genis = false) {
  const enCok = genis ? (n <= 9 ? 3 : n <= 12 ? 4 : 5) : n <= 12 ? 3 : 4; const adet = Math.max(1, Math.ceil(n / enCok)); const kisi = []; const sira = []; let kalan = n;
  for (let k = 0; k < adet; k++) { const m = Math.ceil(kalan / (adet - k)); kalan -= m; const y = k * YUKSEK; const z = -k * DERIN; sira.push({ n: m, en: Math.max(2.4, m * ARA), y, z }); for (let i = 0; i < m; i++) kisi.push({ x: (i - (m - 1) / 2) * ARA, y, z }); }
  return { kisi, sira };
}
/** Kameranın uzaklığı ve baktığı yer: koltuklar ve televizyon sığar, boş duvar ve zemin kalmaz. */
export function odaKadraj(n, oran) {
  const genis = oran > 1.35; const { sira } = koltukYerleri(n, genis); const son = sira.length - 1; const en = Math.max(...sira.map((s) => s.en));
  const W = genis ? 4.4 + (en - 2.4) * 0.3 : Math.max(3.4, 3.5 + (en - 3.6) * 0.45); const ust = Math.max(3.05, son * (YUKSEK * 0.955 + DERIN * 0.29) + 2.05); const alt = -0.9;
  return { W, uz: sigdir(W, (ust - alt) / 2, ACI, oran), orta: [0, (ust + alt) / 2 / 0.955, 0] };
}
const duvarAgi = () => sekil().kutu(0, 4, -0.1, 30, 10, 0.2, 0, DUVAR).kutu(0, 0.09, 0.02, 30, 0.18, 0.05, 0, 0xbdb49d).bitir();
/** durum: {ben, kisi: [{id, i: renk, ad, kisa}], tv: televizyonun yayını, gir: ekrana giriliyor, sus: önemli günün süsü ya da null} */
export const ODA = {
  kare(K, d) {
    const l = []; const dokun = []; const genis = K.oran > 1.35; const { kisi, sira } = koltukYerleri(d.kisi.length, genis); const son = sira.length - 1; const en = Math.max(...sira.map((s) => s.en));
    // Odanın köşesi arkada; iki duvar köşeden kameraya doğru açılır
    const kose = -3.1 - son * 1.7; const D = K.ag('odaduvar', duvarAgi); l.push({ a: D, m: yerlestir(0, 0, kose, 0, KOSE), p: 0.05 }, { a: D, m: yerlestir(0, 0, kose, 0, -KOSE), p: 0.05 }, { a: K.ag('odazemin', () => sekil().yuzey(1, 1, (u, w) => [(u - 0.5) * 60, 0, (0.5 - w) * 60], 0xffffff).bitir()), m: yerlestir(0, -0.05, 0), r: 0x3c3936, p: 0.2 }, { a: K.ag('odaparke', () => parkeZemin(14, 14)), m: yerlestir(0, 0, 0.4, 0, KOSE), p: 0.28 });
    const { W, uz, orta } = odaKadraj(d.kisi.length, K.oran); const don = en > 2.4 ? 0.5 : 0.8; // koltuğun sol ucu ekranın soluna, televizyon sağına yaslanır
    const S = yerlestir(genis ? -1.62 - (en - 2.4) * 0.26 : -W + 0.62 + (en / 2 + 0.45) * Math.cos(don), 0, 0.1, 0, don); const tvx = genis ? 1.72 : W - 1.85 + (en > 4 ? 0.18 : 0); const T = yerlestir(tvx, 0, -0.35, 0, -0.62, 0, TV_BOY); const yer = (M, p) => uygula(M, p);
    const hali = K.ag('odahali', () => sekil().torna([[1, 0], [0.99, 0.02], [0, 0.02]], 0xffffff, 64).bitir()); l.push({ a: hali, m: yerlestir(0.05, 0.002, 1.35, 0, 0, 0, [1.75, 1, 1.45]), r: 0xb5482f, p: 0.05 }, { a: hali, m: yerlestir(0.05, 0.012, 1.35, 0, 0, 0, [1.55, 1, 1.26]), r: 0xd9643f, p: 0.05 });
    const esya = (ad, p, ry = 0, o = 1, parlak = 0.3) => l.push({ a: K.ag(`oda:${ad}`, ESYALAR[ad]), m: yerlestir(...p, 0, ry, 0, o), p: parlak }); esya('masa', [0.05, 0.02, 1.4], 0.1, 0.8); if (d.sus) odaSusle(K, l, d.sus, { kose, o: 1 + son * 0.28 }); else esya('koliler', [0.45, 0, kose + 0.95], 0, 0.95); pervaneler(K, l, yerlestir(...(genis ? [3.62, 0, 0.75] : [W - 0.86, 0, 1.05]), 0, genis ? -0.25 : -0.95, 0, genis ? 1.12 : 0.92)); if (genis) esya('motor', [5.5, 0, -0.9], -0.9, 1.05, 0.6);
    for (const [r, x, z, y] of [[YESIL, tvx - 0.35, 2.45, -2.2], ...(genis ? [[MOR, 2.7, 2.6, -1.7]] : [])]) l.push({ a: K.ag(`oda${r}`, () => plastikKoltuk(r)), m: yerlestir(x, 0, z, 0, y, 0, 0.95), p: 0.4 });
    sira.forEach((s, k) => {
      const [g, m] = RENK[k % RENK.length]; if (k) l.push({ a: K.ag(`oset${k}:${s.en.toFixed(2)}`, () => sekil().kutu(0, s.y / 2, s.z, s.en + 0.7, s.y, DERIN, 0.05, 0x9a6a3c).kutu(0, s.y - 0.03, s.z + DERIN / 2, s.en + 0.74, 0.09, 0.08, 0.03, 0xffd98a).bitir()), m: S, p: 0.3 });
      l.push({ a: K.ag(`oknp${k}:${s.en.toFixed(2)}`, () => (k ? koltukAgi(s.en, g, m, []) : bizimKanepe(s.en))), m: carp4(S, yerlestir(0, s.y, s.z)), p: 0.08 });
    });
    televizyon(K, l, T, d.tv);
    const isik = susRengi(d.sus) ?? [0xffd98a, 0xff9d7a, 0xa9e0c0]; for (const y of [-1, 1]) for (let i = 0; i < 9; i++) { const u = i / 8; const p = 0.3 + u * 6.2; l.push({ a: birim.kure(K), m: yerlestir(y * p * Math.cos(KOSE), 4.55 - Math.sin(((u * 2) % 1) * PI) * 0.42, kose + 0.25 + p * Math.sin(KOSE), 0, 0, 0, 0.085), r: isik[i % isik.length], i: 0.75 + (K.az ? 0 : 0.25 * Math.sin(K.t * 2 + i)), g: false }); }
    const egim = 0.3; const hepsi = d.kisi.length <= 12;
    const kam = d.gir ? { goz: yer(T, [EKRAN_ORTA[0], EKRAN_ORTA[1], EKRAN_ORTA[2] + 3.2]), hedef: yer(T, EKRAN_ORTA) } : { goz: [orta[0], orta[1] + Math.sin(egim) * uz, Math.cos(egim) * uz], hedef: orta };
    d.kisi.forEach((p, n) => {
      const g = K.gecen(`gel:${p.id}`, 1, true); const u = K.az ? 1 : 1 - (1 - Math.min(1, g / 0.55)) ** 3; const [x, Y, z] = yer(S, ['x', 'y', 'z'].map((e) => K.y(`${e}:${p.id}`, kisi[n][e], 6))); const selam = !K.az && g < 3;
      figur(K, l, { i: p.i, no: `g:${p.id}`, p: [x + 0.09, Y + OTUR + (1 - u) * 1.8, z + 0.08], ry: 0.42, o: 0.9 * Math.min(1, u * 1.3), foto: p.id, sapka: d.sus === 'yilbasi' ? 'noel' : null, ad: hepsi || n < sira[0].n || p.id === d.ben ? p.ad : '', alt: p.kisa === 'Garajda' || d.kisi.length > 3 ? '' : p.kisa, vurgu: p.id === d.ben, kol: K.y(`s:${p.id}`, selam ? 1 : 0, 6, 0), ey: 0.2, ez: 0.62, eo: AD_EN, punto: 64 });
      dokun.push({ id: p.id, p: [x + 0.09, Y + OTUR + 0.65, z + 0.1], w: 0.5, h: 0.8 }); if (g < 1.6 && !K.az) huzme(K, l, [x, Y + OTUR, z], 1 - g / 1.6, 0xffe08a, 0.5);
    });
    dokun.push({ id: 'tv', p: yer(T, EKRAN_ORTA), w: 1.7, h: 1.45 });
    return { ...kam, aci: ACI, sal: d.gir ? 0 : 0.05, gun: [-0.35, 1, 0.8], gunR: [1.42, 1.28, 1.08], ust: [0.5, 0.5, 0.55], alt: [0.36, 0.28, 0.22], zemin: DUVAR, golge: { m: [0, 1.4, 0.3], r: 5 + son }, l, dokun };
  },
};
