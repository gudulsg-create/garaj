// Garaj — maç skor tahmini puanlaması. Tam skor 3, doğru sonuç (galibiyet/beraberlik/mağlubiyet) 1.

const isaret = (s) => Math.sign(s.ev - s.dep);

export function tahminPuani(tahmin, skor) {
  if (!skor || !tahmin) return null;
  if (tahmin.ev === skor.ev && tahmin.dep === skor.dep) return 3;
  return isaret(tahmin) === isaret(skor) ? 1 : 0;
}

/** tahminler: {macId: {uyeId: {ev, dep}}}, sonuclar: {macId: {ev, dep}} → sıralı puan tablosu (yalnız oynanmış maçlar). */
export function puanTablosu(tahminler, sonuclar) {
  const t = {};
  for (const [macId, uyeler] of Object.entries(tahminler ?? {})) {
    const skor = sonuclar?.[macId];
    if (!skor) continue;
    for (const [uyeId, th] of Object.entries(uyeler ?? {})) {
      const p = tahminPuani(th, skor);
      const s = (t[uyeId] ??= { uyeId, puan: 0, tam: 0, dogru: 0, tahmin: 0 });
      s.puan += p; s.tahmin += 1;
      if (p === 3) s.tam += 1; else if (p === 1) s.dogru += 1;
    }
  }
  return Object.values(t).sort((a, b) => b.puan - a.puan || b.tam - a.tam || a.uyeId.localeCompare(b.uyeId));
}

export const kilitliMi = (mac, simdi) => !!mac?.tarih && simdi >= Date.parse(mac.tarih);

export const tahminGecerli = (t) => [t?.ev, t?.dep].every((x) => Number.isInteger(x) && x >= 0 && x <= 20);
