// Garaj — ana sayfada oda ile sohbet arasındaki sınır (saf hesap): üç durak, sürükleme ve bırakma.
/** Küçük odadan büyük odaya. */
export const DURAKLAR = ['sohbet', 'orta', 'oda'];
/** Odanın her duraktaki boyu. yuk: alt menünün üstünde kalan yükseklik, ust: başlığın kapladığı, sira: koltuk sırası. */
export function duraklar(yuk, ust, sira = 1) {
  const oda = Math.round(yuk - 158); const sohbet = Math.round(Math.min(ust + 136, yuk * 0.4));
  return { sohbet, orta: Math.round(Math.max(sohbet + 40, Math.min(Math.max(364, yuk * 0.56) + (sira - 1) * 48, yuk - 212))), oda };
}
export const sinirla = (h, d) => Math.max(d.sohbet, Math.min(d.oda, h));
export const komsuDurak = (durum, yon) => DURAKLAR[Math.max(0, Math.min(2, DURAKLAR.indexOf(durum) + yon))];
/** Parmak kalkınca gidilecek durak. hiz: piksel/ms, aşağı artı. */
export function durakSec(h, hiz, d) {
  if (Math.abs(hiz) > 0.4) { const l = hiz > 0 ? DURAKLAR.filter((k) => d[k] > h) : DURAKLAR.filter((k) => d[k] < h).reverse(); return l[0] ?? (hiz > 0 ? 'oda' : 'sohbet'); }
  return DURAKLAR.reduce((a, b) => (Math.abs(d[b] - h) < Math.abs(d[a] - h) ? b : a));
}
/** Mesaj listesinde başlayan harekette sınır mı oynasın (true), mesajlar mı kaysın (false)? tepede: liste en baştaki mesajda. */
export const bolmeAlir = ({ dy, durum, tepede }) => (dy < 0 ? durum !== 'sohbet' : dy > 0 && tepede && durum !== 'oda');
