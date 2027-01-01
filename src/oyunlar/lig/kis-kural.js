// Garaj Ligi — kış güncellemesinin kuralları (saf): transfer dönemi 10. haftaya uzar, Avrupa kulüpleri zayıflamaz, form gerçekten güncellenir, elle yönetim daha etkilidir, cezalar kulvara göredir.
// Süren sezonda oynanmış maçlar değişmesin diye bu günden önce hiçbiri işlemez. Gün 5, 31 Aralık 20.30'da açılır, maçları 1 Ocak 20.30'dadır. Sezon sürerken değiştirilmez.
export const KIS_GUN = 5;
export const kisKurali = (s) => !(s.grup && s.no === 1 && s.gun < KIS_GUN);
/** İlk sezonda transfer hakkı bu andan sonra KIS_GUN'ün açılışından (31 Aralık 20.30) sayılır; önceki alımlar düşmez. Bu andan önce yapılanlar değişmesin diye sayım geriye işlemez. İki saatlik fırsat diliminin başıdır, yayından sonra değiştirilmez. */
export const HAK_AN = Date.parse('2027-01-01T16:30:00+03:00');
/** Kimyadaki yumuşama bir gün önce, 31 Aralık 20.30 kupa gecesinde başlar: o gün yalnız maçı etkiler, geçmişe dokunmaz. */
export const KIMYA_GUN = 4;
export const kimyaKurali = (s) => !(s.grup && s.no === 1 && s.gun < KIMYA_GUN);
/** Transfer ve kimya düzeltmeleri: yeni alınan oyuncu hemen satılamaz, oto hakkını saçmaz, kimya yeni geleni ve yanlış yanda oynayanı ayırır. Gün 6, 1 Ocak 20.30'da açılır, maçı 2 Ocak 20.30'dadır. Yayından sonra değiştirilmez. */
export const DUZEN_GUN = 6;
export const duzenKurali = (s) => !(s.grup && s.no === 1 && s.gun < DUZEN_GUN);
/** Bu kadar hafta oynanınca oyuncuların formu, o günkü gerçek formlarından yeniden okunur. */
export const FORM_HAFTA = [10, 15, 20, 25, 30];

// ---------- Kulvarlar: lig, Avrupa kupası ve Türkiye Kupası'nın kartları ve cezaları ayrı sayılır ----------
/** Oyuncu durumundaki alanlar: [ceza, sarı]. */
export const KULVAR = { lig: ['ceza', 'sari'], avr: ['cezaA', 'sariA'], tk: ['cezaT', 'sariT'] };
const KULVAR_YAZI = { lig: 'ligde', avr: 'Avrupa’da', tk: 'kupada' };
/** Bir kulvardaki sarı kartın cezası: dört sarıda bir maç. Ligde her dördüncü, Avrupa'da ve kupada dördüncüden sonra her ikinci kart. */
export const sariCezasi = (kul, n) => (kul === 'lig' ? n % 4 === 0 : n >= 4 && n % 2 === 0);
/** Durum listesinin o kulvardan görünüşü: ceza ve sari alanları o kulvarınkidir. Yeni kural işlemiyorsa liste olduğu gibi döner. */
export function kulvarda(s, D, kul) { if (kul === 'lig' || !D || !kisKurali(s)) return D; const [c, y] = KULVAR[kul]; return D.map((d) => ({ ...d, ceza: d[c] ?? 0, sari: d[y] ?? 0 })); }
/** Oyuncunun bütün cezaları: "ligde 1 maç, Avrupa’da 2 maç"; cezası yoksa boş. */
export const cezaYaz = (d) => Object.entries(KULVAR).filter(([, [c]]) => d?.[c]).map(([k, [c]]) => `${KULVAR_YAZI[k]} ${d[c]} maç`).join(', ');

// ---------- Kadro dışı: menajerin yedeklerden çıkardığı oyuncular ----------
export const disla = (D, disi) => (disi?.length ? D.map((d, i) => (disi.includes(i) ? { ...d, gitti: true } : d)) : D);

// ---------- Elle yönetim ----------
const KARAR = [...'kdtbsa'];
/** Bütün sportif kararları menajer veriyorsa oyunculara eklenen güç; azı otodaysa azalır. */
export const EL_GUC = 2;
/** m.ant: günde üç antrenman varken o gün girilenler; antrenman kararı girilince elle verilmiş sayılır. */
/** Kararların ne kadarı elle verildi? 0 (hepsi oto) – 1 (hepsi elle). Grupta o gün lige girmeyenin elle payı olmaz. */
export function elPayi(s, k) {
  if (!kisKurali(s)) return 0; const m = s.menajer?.[k] ?? (!s.grup && k === s.kulup ? s : null); if (!m || typeof m.oto !== 'string' || (s.grup && !s.giris?.[k]?.b)) return 0;
  return KARAR.filter((h) => (h === 'a' && m.ant ? m.ant.length > 0 : !m.oto.includes(h) || (m.elle ?? '').includes(h))).length / KARAR.length;
}
/** Hücum edenin taktik çarpanı, menajerlerin elle payıyla. e: onun eşleşmesi, r: rakibinin eşleşmesi, a: onun elle payı, b: rakibinin.
 * Yalnız iki planın birbirine üstünlüğü büyür ya da küçülür: elle kurulan doğru plan daha çok kazandırır, yanlışı daha az kaybettirir. İki tarafa birden pozisyon veren tempo ve baskı bundan pay almaz. */
export function elCarpani(e, r, a, b) { if (!a && !b) return e; const ust = Math.log(e / r) / 2; const kat = ust >= 0 ? (1 + 0.8 * a) * (1 - 0.4 * b) : (1 - 0.4 * a) * (1 + 0.8 * b); return Math.sqrt(e * r) * Math.exp(ust * kat); }
