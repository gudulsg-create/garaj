// Garaj — yılbaşı hediye paketleri (saf): ağacın altında her üyenin bir paketi durur. Paketler yeni yıla girince açılır, içlerinden 1.000–9.900 coin çıkar; bir üyeninkinden 10.000.
// Hiçbir yere ödül yazılmaz. Kura, bütün üyelerin 31 Aralık'taki giriş saatlerinden (sunucu saati, milisaniye) çekilir: gün bitmeden kimse sonucu bilemez, gün bitince de değişmez ve her telefonda aynı çıkar.
import { gunNo } from './gunluk-mantik.js';

export const HEDIYE_AN = Date.parse('2027-01-01T00:00:00+03:00');
/** Sayfa bu ana kadar ana ekrandan açılır; coin sonra da hesapta kalır. */
export const HEDIYE_SON = Date.parse('2027-01-04T00:00:00+03:00');
export const EN_AZ_HEDIYE = 1000;
export const BUYUK_HEDIYE = 10_000;
const ADIM = 100; const KURA_GUN = gunNo(HEDIYE_AN - 1);

/** 0–1 arası, yazıya bağlı sayı. */
function sans(x) { let h = 2166136261; for (const c of x) h = Math.imul(h ^ c.codePointAt(0), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13; h = Math.imul(h, 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; }
/** O gün gerçekten yazılmış giriş saati; yoksa null. */
const giris = (kayit, gun) => { const z = kayit?.[gun]; return typeof z === 'number' && gunNo(z) === gun ? z : null; };
/**
 * uyeler: {üye: …}, gunluk: {üye: {gün no: giriş saati}} → {pay: {üye: coin}, buyuk: 10.000 çıkan üye}. Üye yoksa buyuk null.
 * Büyük hediyeye, yılbaşından önce en az bir kez girmiş üyeler katılır; sonradan üye olan kurayı değiştirmez.
 */
export function yilbasiHediyeleri(uyeler, gunluk) {
  const l = Object.keys(uyeler ?? {}).sort(); if (!l.length) return { pay: {}, buyuk: null };
  const kura = Object.keys(gunluk ?? {}).sort().flatMap((u) => { const z = giris(gunluk[u], KURA_GUN); return z ? [`${u}:${z}`] : []; }).join('|') || 'garaj-2027';
  const eski = l.filter((u) => Object.entries(gunluk?.[u] ?? {}).some(([g, z]) => Number(g) <= KURA_GUN && gunNo(z) === Number(g))); const aday = eski.length ? eski : l;
  const buyuk = aday[Math.floor(sans(`${kura}|buyuk`) * aday.length)]; const kademe = (BUYUK_HEDIYE - EN_AZ_HEDIYE) / ADIM;
  return { pay: Object.fromEntries(l.map((u) => [u, u === buyuk ? BUYUK_HEDIYE : EN_AZ_HEDIYE + Math.floor(sans(`${kura}|${u}`) * kademe) * ADIM])), buyuk };
}
