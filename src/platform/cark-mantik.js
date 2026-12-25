// Garaj — şans çarkının hareketi (saf). Açılar derece; pozitif açı saat yönünün tersi. 0. dilim tepede başlar, dilimler saat yönünde dizilir.
export const CARK_SURE = 7200;
/** Kasnaktaki çubukların aralığı ve ibreye değdiği yarı açı. */
export const CUBUK = 15;
export const DEGME = 2.2;
const GERI = 420; const GERI_ACI = 9; const TUR = 7;

/** İbrenin dilim içinde duracağı sapma: r 0–1 rastgele sayı. Hiçbir çubuğun üstünde durmaz, dilimden taşmaz. */
export function durakPayi(r) { const u = r * 30; return u < 10 ? u - 20 : u < 20 ? (u - 15) : u - 10; }
/** t ms sonra çarkın açısı. Önce hafifçe geri gerilir, sonra saat yönünde döner ve yavaşlayarak durur. bas: başlangıç açısı. */
export function carkAcisi(t, dilim, pay, bas = 0) {
  const son = dilim * 45 + pay; const donus = -(360 * TUR + ((((bas - son) % 360) + 360) % 360)); const hedef = bas + donus;
  if (t <= 0) return bas; if (t >= CARK_SURE) return hedef; if (t < GERI) return bas + GERI_ACI * Math.sin((t / GERI) * Math.PI / 2);
  const u = (t - GERI) / (CARK_SURE - GERI); return bas + GERI_ACI + (donus - GERI_ACI) * (1 - (1 - u) ** 3.2);
}
/** Tepedeki dilimin sırası. */
export const tepedeki = (aci) => ((Math.round(aci / 45) % 8) + 8) % 8;
/** Tepeden geçen çubukların sayacı; değişince ibre tıklar. */
export const cubukNo = (aci) => Math.floor((aci + CUBUK / 2) / CUBUK);
/** Çubuğun ibreyi itme oranı, 0–1 (0: değmiyor). */
export function ibreItme(aci) { const f = ((((aci + CUBUK / 2) % CUBUK) + CUBUK) % CUBUK); const d = f > CUBUK / 2 ? f - CUBUK : f; return Math.abs(d) >= DEGME ? 0 : (DEGME - d) / (2 * DEGME); }
