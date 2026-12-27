// Garaj — önemli günler (saf): geri sayımı televizyonda duran, günü gelince odayı süsleyen ve iki kat coin veren günler.
// Yeni bir gün için GUNLER listesine satır eklenir. Kişiye ait günlerde ad değil üye kimliği yazılır; ad kayıttan okunur.
const an = (s) => Date.parse(`${s}+03:00`);
/** hedef: sayılan an; sus: oda ve televizyonun süslendiği aralık; kat: aynı aralıkta kazanılan coinin katı; uye: günün sahibi. */
export const GUNLER = [
  { id: 'yilbasi', hedef: an('2027-01-01T00:00:00'), sus: [an('2026-12-29T00:00:00'), an('2027-01-04T00:00:00')], kat: 2 },
  { id: 'dugun', uye: 'u13', hedef: an('2027-03-15T00:00:00'), sus: [an('2027-03-08T00:00:00'), an('2027-03-16T00:00:00')], kat: 1 },
];
export const EN_KISA_OYUN = 60_000; // bundan kısa süren masa katlanmaz: bilerek yenilip coin basılmasın
const suslu = (g, z) => z >= g.sus[0] && z < g.sus[1];
/** z anında kazanılan coinin katı. */
export const coinKati = (z) => Math.max(1, ...GUNLER.filter((g) => suslu(g, z)).map((g) => g.kat));
/** Masadan kazanılana eklenecek coin. kazanc: ortaya koyduğunun üstünde aldığı; bas ve son: oyunun başladığı ve bittiği an. */
export const katEki = (kazanc, bas, son) => (kazanc > 0 && son - bas >= EN_KISA_OYUN ? kazanc * (coinKati(son) - 1) : 0);
/** "Ada" → "Ada'nın", "Cem" → "Cem'in" */
export function iyelik(ad) { const h = ad.toLocaleLowerCase('tr'); const s = [...h].findLast((c) => 'aıoueiöü'.includes(c)) ?? 'e'; const e = { a: 'ı', ı: 'ı', o: 'u', u: 'u', e: 'i', i: 'i', ö: 'ü', ü: 'ü' }[s]; return `${ad}’${'aıoueiöü'.includes(h.at(-1)) ? 'n' : ''}${e}n`; }
/** Bitmemiş günler, yakından uzağa: [{id, uye, hedef, geldi, sus, kat}]. Sahibi üye değilse gün gösterilmez. */
export const onemliGunler = (z, uyeler) => GUNLER.filter((g) => z < g.sus[1] && (!g.uye || uyeler?.[g.uye])).sort((a, b) => a.hedef - b.hedef).map((g) => ({ id: g.id, uye: g.uye ?? null, hedef: g.hedef, geldi: z >= g.hedef, sus: suslu(g, z), kat: g.kat }));
/** Odanın o günkü süsü ya da null. */
export const odaSusu = (z, uyeler) => onemliGunler(z, uyeler).find((g) => g.sus)?.id ?? null;
/** Günün yazıları. ad: günün sahibinin adı; kısaltılmış soyadı ("Cem S.") atılır. → {etiket, baslik, alt, kisa: televizyon ekranındaki başlık} */
export function gunYazisi(g, tam = '') {
  const ad = tam.split(' ')[0];
  if (g.id === 'yilbasi') return g.geldi ? { etiket: 'Yılbaşı', baslik: 'Mutlu yıllar, Garaj!', alt: 'Oyunlarda iki kat coin sürüyor, son gün 3 Ocak.', kisa: 'Mutlu yıllar!' } : { etiket: 'Yılbaşı', baslik: 'Yeni yıla kalan süre', alt: g.sus ? 'Oyunlarda iki kat coin başladı, son gün 3 Ocak.' : '29 Aralık’tan 3 Ocak’a kadar oyunlarda iki kat coin var.', kisa: 'Yeni yıla' };
  return g.geldi ? { etiket: `${iyelik(ad)} düğünü`, baslik: `Bugün ${iyelik(ad)} düğünü!`, alt: 'Garaj’dan bir ömür mutluluklar.', kisa: 'Bugün düğün var' } : { etiket: `${iyelik(ad)} düğünü`, baslik: 'Düğüne kalan süre', alt: 'Büyük gün 15 Mart’ta. Takım elbiseni hazırla.', kisa: 'Düğüne' };
}
/** Masa kurulan ve oyun seçilen yerlerde, iki kat coin sürerken görünen haber; öteki günlerde boş. */
export const katHaberi = (z) => (coinKati(z) > 1 ? 'Üyelerle coinli masada ve günlük turnuvada kazancın ikiye katlanır. Son gün 3 Ocak.' : '');
