// Garaj — duygu, dilek ve şikâyet kutusu: not türleri ve kaydın biçimi (firebase/database.rules.json ile aynı sınırlar).
export const NOT_SINIR = 500;
export const TURLER = {
  duygu: { ad: 'Duygu', renk: 0xe56b93, ornek: 'Garaj sana ne hissettiriyor?' },
  dilek: { ad: 'Dilek', renk: 0xf4b52a, ornek: 'Ne eklensin, ne değişsin?' },
  sikayet: { ad: 'Şikâyet', renk: 0x3f8fe0, ornek: 'Ne bozuk, ne canını sıkıyor?' },
};
export const notTemizle = (m) => String(m ?? '').replace(/\r/g, '').replace(/[^\S\n]+/g, ' ').replace(/ ?\n ?/g, '\n').replace(/\n{3,}/g, '\n\n').trim().slice(0, NOT_SINIR).trim();
/** Kutuya atılacak kayıt; gönderilemeyecek notta null. */
export function notKaydi(uye, tur, metin, zaman) { const m = notTemizle(metin); return uye && Object.hasOwn(TURLER, tur) && m ? { u: uye, t: tur, m, z: zaman } : null; }
/** Zamana göre sıralanan kısa kimlik. */
export const notKimligi = (an) => `${an.toString(36).padStart(9, '0')}-${Math.random().toString(36).slice(2, 8).padEnd(6, '0')}`;
