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

// ---------- Haftanın Kumarbazı ----------
const TR = 3 * 3600_000; // Türkiye saati UTC+3 (yaz saati yok)
const GUN = 24 * 3600_000;

/** Açıklanan hafta: en son salı 00:00'dan (TR) önceki 7 gün. Salı günü yeni kazanan açıklanır. */
export function haftaPenceresi(simdi) {
  const tr = simdi + TR;
  const gunBas = Math.floor(tr / GUN) * GUN;
  const haftaGunu = new Date(gunBas).getUTCDay(); // 0 pazar … 2 salı
  const geri = (haftaGunu - 2 + 7) % 7;
  const bit = gunBas - geri * GUN - TR;
  return { bas: bit - 7 * GUN, bit };
}

/** Penceredeki oynanmış maçlarda en çok doğru tahmin yapan(lar). Hiç doğru yoksa null. */
export function haftaninKumarbazi(maclar, sonuclar, tahminler, simdi) {
  const { bas, bit } = haftaPenceresi(simdi);
  const sayim = {};
  for (const m of maclar ?? []) {
    const t = Date.parse(m.tarih);
    if (!(t >= bas && t < bit) || !sonuclar?.[m.macId]) continue;
    for (const [uyeId, th] of Object.entries(tahminler?.[m.macId] ?? {})) {
      if (tahminPuani(th, sonuclar[m.macId]) === 1) sayim[uyeId] = (sayim[uyeId] ?? 0) + 1;
    }
  }
  const enFazla = Math.max(0, ...Object.values(sayim));
  if (!enFazla) return null;
  return { kazananlar: Object.keys(sayim).filter((id) => sayim[id] === enFazla).sort(), dogru: enFazla, bas, bit };
}
