// Garaj — önemli günler (saf): geri sayımı televizyonda duran, günü gelince odayı süsleyen ve coini katlayan günler.
// Yeni bir gün için GUNLER listesine satır eklenir. Kişiye ait günlerde ad değil üye kimliği yazılır; ad kayıttan okunur.
const an = (s) => Date.parse(`${s}+03:00`);
/** hedef: sayılan an; sus: oda ve televizyonun süslendiği aralık; kat: aynı aralıkta kazanılan coinin katı; katlar: [[an, kat]] o andan sonraki kat, önce kazanılan değişmez; uye: günün sahibi. */
export const GUNLER = [
  { id: 'yilbasi', hedef: an('2027-01-01T00:00:00'), sus: [an('2026-12-29T00:00:00'), an('2027-01-04T00:00:00')], kat: 2, katlar: [[an('2026-12-31T00:00:00'), 3]] },
  { id: 'dugun', uye: 'u13', hedef: an('2027-03-15T00:00:00'), sus: [an('2027-03-08T00:00:00'), an('2027-03-16T00:00:00')], kat: 1 },
];
export const EN_KISA_OYUN = 60_000; // bundan kısa süren masa katlanmaz: bilerek yenilip coin basılmasın
const suslu = (g, z) => z >= g.sus[0] && z < g.sus[1];
const gunKati = (g, z) => g.katlar?.findLast(([a]) => z >= a)?.[1] ?? g.kat;
/** z anında kazanılan coinin katı. */
export const coinKati = (z) => Math.max(1, ...GUNLER.filter((g) => suslu(g, z)).map((g) => gunKati(g, z)));
/** Katın yazısı: 2 → "iki", 3 → "üç". */
export const katYazi = (n) => ({ 2: 'iki', 3: 'üç' }[n] ?? String(n));
/** Masadan kazanılana eklenecek coin. kazanc: ortaya koyduğunun üstünde aldığı; bas ve son: oyunun başladığı ve bittiği an. */
export const katEki = (kazanc, bas, son) => (kazanc > 0 && son - bas >= EN_KISA_OYUN ? kazanc * (coinKati(son) - 1) : 0);
const UCUS_BAS = an('2027-01-01T22:49:00'); const UCUS_SON = an('2027-01-02T00:00:00'); // uçuş oyunları yalnız bu aralıkta sonuçlanırsa katlanır (1 Ocak gecesi); değişirse eski bakiyeler de değişir
/** Uçuş oyunlarında (Gece Postası ve Yüksek İrtifa birlikte) bir üyenin günde alabileceği en çok ek coin. */
export const UCUS_SINIR = 25_000;
/** Üyenin günlük ek coin sınırı; yöneticide sınır yoktur (kullanıcının kararı). */
export const ucusSiniri = (uye) => (uye?.yonetici ? Infinity : UCUS_SINIR);
/** Uçuşta kazanılana eklenecek coin. z: uçuşun sonuçlandığı an; alinan: üyenin o gün aldığı ek coin; sinir: ucusSiniri(üye). */
export const ucusEki = (kazanc, z, alinan, sinir = UCUS_SINIR) => (z < UCUS_BAS || z >= UCUS_SON || kazanc <= 0 ? 0 : Math.min(kazanc * (coinKati(z) - 1), Math.max(0, sinir - alinan)));
/** "Ada" → "Ada'nın", "Cem" → "Cem'in" */
export function iyelik(ad) { const h = ad.toLocaleLowerCase('tr'); const s = [...h].findLast((c) => 'aıoueiöü'.includes(c)) ?? 'e'; const e = { a: 'ı', ı: 'ı', o: 'u', u: 'u', e: 'i', i: 'i', ö: 'ü', ü: 'ü' }[s]; return `${ad}’${'aıoueiöü'.includes(h.at(-1)) ? 'n' : ''}${e}n`; }
/** Bitmemiş günler, yakından uzağa: [{id, uye, hedef, geldi, sus, kat}]. Sahibi üye değilse gün gösterilmez. */
export const onemliGunler = (z, uyeler) => GUNLER.filter((g) => z < g.sus[1] && (!g.uye || uyeler?.[g.uye])).sort((a, b) => a.hedef - b.hedef).map((g) => ({ id: g.id, uye: g.uye ?? null, hedef: g.hedef, geldi: z >= g.hedef, sus: suslu(g, z), kat: gunKati(g, z) }));
/** Odanın o günkü süsü ya da null. */
export const odaSusu = (z, uyeler) => onemliGunler(z, uyeler).find((g) => g.sus)?.id ?? null;
/** Günün yazıları. ad: günün sahibinin adı; kısaltılmış soyadı ("Cem S.") atılır. → {etiket, baslik, alt, kisa: televizyon ekranındaki başlık} */
export function gunYazisi(g, tam = '') {
  const ad = tam.split(' ')[0];
  if (g.id === 'yilbasi') return g.geldi ? { etiket: 'Yılbaşı', baslik: 'Mutlu yıllar, Garaj!', alt: `Oyunlarda ${katYazi(g.kat ?? 3)} kat coin sürüyor, son gün 3 Ocak.`, kisa: 'Mutlu yıllar!' } : { etiket: 'Yılbaşı', baslik: 'Yeni yıla kalan süre', alt: g.sus ? `Oyunlarda ${katYazi(g.kat)} kat coin var, son gün 3 Ocak.` : '29 Aralık’tan 3 Ocak’a kadar oyunlarda iki kat coin var.', kisa: 'Yeni yıla' };
  return g.geldi ? { etiket: `${iyelik(ad)} düğünü`, baslik: `Bugün ${iyelik(ad)} düğünü!`, alt: 'Garaj’dan bir ömür mutluluklar.', kisa: 'Bugün düğün var' } : { etiket: `${iyelik(ad)} düğünü`, baslik: 'Düğüne kalan süre', alt: 'Büyük gün 15 Mart’ta. Takım elbiseni hazırla.', kisa: 'Düğüne' };
}
/** Masa kurulan ve oyun seçilen yerlerde, coin katlanırken görünen haber; öteki günlerde boş. */
export const katHaberi = (z) => (coinKati(z) > 1 ? `Üyelerle coinli masada, günlük turnuvada ve Garaj Ligi maçlarında kazancın ${katYazi(coinKati(z))} katına çıkar.${z >= UCUS_BAS && z < UCUS_SON ? ' Gece Postası ve Yüksek İrtifa da bu gece 23.59’a kadar katlanır, ikisinden en çok 25.000 ek coin gelir.' : ''} Son gün 3 Ocak.` : '');
