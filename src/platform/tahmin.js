// Garaj — maç tahmini: 1 (ev sahibi kazanır), X (berabere), 2 (deplasman kazanır). Doğru tahmin 1 puan.

export const SECENEKLER = ['1', 'X', '2'];

export function macSonucu(skor) {
  if (!skor) return null;
  return skor.ev > skor.dep ? '1' : skor.ev === skor.dep ? 'X' : '2';
}

export function tahminPuani(tahmin, skor) {
  if (!skor || !tahmin) return null;
  return tahmin.sonuc === macSonucu(skor) ? 1 : 0;
}

/** tahminler: {macId: {uyeId: {sonuc}}}, sonuclar: {macId: {ev, dep}} → sıralı puan tablosu (yalnız oynanmış maçlar). */
export function puanTablosu(tahminler, sonuclar) {
  const t = {};
  for (const [macId, uyeler] of Object.entries(tahminler ?? {})) {
    const skor = sonuclar?.[macId];
    if (!skor) continue;
    for (const [uyeId, th] of Object.entries(uyeler ?? {})) {
      const p = tahminPuani(th, skor);
      const s = (t[uyeId] ??= { uyeId, puan: 0, dogru: 0, tahmin: 0 });
      s.puan += p; s.dogru += p; s.tahmin += 1;
    }
  }
  return Object.values(t).sort((a, b) => b.puan - a.puan || a.tahmin - b.tahmin || a.uyeId.localeCompare(b.uyeId));
}

export const kilitliMi = (mac, simdi) => !!mac?.tarih && simdi >= Date.parse(mac.tarih);

export const tahminGecerli = (t) => SECENEKLER.includes(t?.sonuc);
