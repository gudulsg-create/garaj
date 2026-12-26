// Garaj — ana sayfadaki Garaj Ligi sayacı (saf): sezonun o anki durumu ve hangi saate sayılacağı.
import { ligGunu } from './coin-mantik.js';

const GUN = 86400_000; const LIG_GUN = 47;
/** Kalan süre → ['gün', 'saat', 'dakika', 'saniye'], ikişer haneli. */
export function parcala(ms) { const s = Math.max(0, Math.ceil(ms / 1000)); return [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60].map((x) => String(x).padStart(2, '0')); }
/**
 * sezonlar: lig/sezon kaydı, katilim: sezonlara katılanlar {no: {üye: z}}, ben: bakan üye.
 * → {durum: 'yok' | 'secim' | 'bekle' | 'suruyor' | 'bitti', yazi, dugme, sayac: [{ad, hedef}], son: takım seçiminin son günü mü}
 */
export function ligSayaci(sezonlar, an, katilim, ben) {
  const { no, n } = ligGunu(sezonlar, an); if (!no) return { durum: 'yok', no, yazi: 'İlk sezon yakında başlıyor.', dugme: 'Ligi gör', sayac: [], son: false };
  const { gun } = sezonlar[no]; const ilk = gun.g0.k; const saat = (g) => gun[`g${g}`]?.k ?? ilk + g * GUN; const var_ = !!katilim?.[no]?.[ben]; const git = var_ ? 'Kulübüne git' : 'Ligi izle';
  if (an < gun.g0.a) return { durum: 'secim', no, yazi: var_ ? 'Takım seçimini bekliyorsun.' : `${no === 1 ? 'İlk sezona giriş ücretsiz. ' : ''}Listeni göndermeyen bu sezon oynayamaz.`, dugme: var_ ? 'Listeni gönderdin, değiştir' : 'Kulüp listeni gönder', sayac: [{ ad: 'Takım seçimine', hedef: gun.g0.a }, { ad: 'İlk maçlara', hedef: ilk }], son: gun.g0.a - an < GUN };
  if (n >= LIG_GUN) return { durum: 'bitti', no, yazi: `${no}. sezon bitti. Şampiyonu gör.`, dugme: 'Sonuçlara bak', sayac: [], son: false };
  return n ? { durum: 'suruyor', no, yazi: `${no}. sezon sürüyor, ${n} maç günü oynandı.`, dugme: git, sayac: [{ ad: 'Sıradaki maçlara', hedef: saat(n) }], son: false } : { durum: 'bekle', no, yazi: 'Takımlar belli oldu. Kadronu ve taktiğini hazırla.', dugme: git, sayac: [{ ad: 'İlk maçlara', hedef: ilk }], son: false };
}
