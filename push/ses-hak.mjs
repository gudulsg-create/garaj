// Aylık ücretsiz harf hakkının paylaşımı. Haber sesi (elif) aya yayılır ki maç anlatımı (yusuf) ay sonunda susmasın.
export const AYLIK = 325000;
const AVANS = 30000;
export const ayAdi = (z) => new Date(z).toISOString().slice(0, 7);
/** n harf daha üretilebilir mi? harcanan: bu ay üretilen harf. */
export function hakVar(ses, harcanan, n, z) {
  const sinir = ses === 'elif' ? Math.min(AYLIK * 0.9, AVANS + AYLIK * new Date(z).getUTCDate() / 31) : AYLIK;
  return harcanan + n <= sinir;
}
