// Garaj Online — saf yardımcılar: PIN, oda kodu, üye listesi.

const HARFLER = 'ABCDEFGHJKLMNPQRSTUVWXYZ'; // I ve O yok (1 ve 0 ile karışmasın)

export const pinGecerli = (pin) => typeof pin === 'string' && /^\d{4}$/.test(pin);

/** PIN düz metin saklanmaz: SHA-256(üyeId + ':' + PIN), hex. */
export async function pinHash(uyeId, pin) {
  const veri = new TextEncoder().encode(`${uyeId}:${pin}`);
  const ozet = await globalThis.crypto.subtle.digest('SHA-256', veri);
  return [...new Uint8Array(ozet)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export function odaKodu(rastgele = Math.random) {
  return Array.from({ length: 4 }, () => HARFLER[Math.floor(rastgele() * HARFLER.length)]).join('');
}

export function kodGecerli(metin) {
  const k = String(metin ?? '').trim().toUpperCase();
  return k.length === 4 && [...k].every((c) => HARFLER.includes(c)) ? k : null;
}

export function uyeSirala(uyeler) {
  return Object.entries(uyeler ?? {})
    .map(([id, u]) => ({ id, ad: u.ad, sira: u.sira ?? 99, yonetici: !!u.yonetici }))
    .sort((a, b) => a.sira - b.sira);
}

// ---------- Profil fotoğrafı ----------
export const FOTO_SINIR = 40000; // karakter; 128×128 JPEG genelde 6–15 bin
export const FOTO_ONEK = 'data:image/jpeg;base64,';

/** Resmin ortasından en büyük kare. */
export function kirpmaAlani(w, h) {
  const s = Math.min(w, h);
  return { sx: Math.round((w - s) / 2), sy: Math.round((h - s) / 2), s };
}

export const fotoGecerli = (v) => typeof v === 'string' && v.startsWith(FOTO_ONEK) && v.length < FOTO_SINIR && /^[A-Za-z0-9+/=]*$/.test(v.slice(FOTO_ONEK.length));

/** Oda verisinden gelen sayı alanı: sonlu sayı değilse 0. Ekrana basmadan önce kullanılır. */
export const sayi = (v) => { const n = typeof v === 'number' || typeof v === 'string' ? Number(v) : NaN; return Number.isFinite(n) ? n : 0; };
