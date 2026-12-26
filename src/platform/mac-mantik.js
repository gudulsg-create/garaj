// Garaj — Maç Merkezi (saf): maçı geleceğe ya da geçmişe koyma, kartta yalnız bilinen ayrıntılar.
/** h: hava tahmini ya da boş → [[ad, değer]]; bilinmeyen satır hiç çıkmaz */
export const macAyrintisi = (m, h) => [m.stadyum && ['Stadyum', m.stadyum], m.hakem && ['Hakem', m.hakem], h && ['Hava', `${h.derece}°C, ${h.durum}, ${h.yagis != null ? `yağış %${h.yagis}, ` : ''}rüzgar ${h.ruzgar} km/s`]].filter(Boolean);
/** Sonucu olmayan maç, başladıktan üç saat sonrasına kadar gelecek sayılır. Geçmişte son 6 maç durur, yeni olan önde. */
export function macAyir(veri, simdi) {
  const gelecek = veri.maclar.filter((m) => !m.skor && !veri.sonuclar?.[m.macId] && (!m.tarih || Date.parse(m.tarih) > simdi - 3 * 3600_000)); return { gelecek, gecmis: veri.maclar.filter((m) => !gelecek.includes(m)).slice(-6).reverse() };
}
