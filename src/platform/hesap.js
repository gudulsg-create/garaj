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
