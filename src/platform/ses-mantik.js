// Garaj — sesli oda: hangi masada, kiminle konuşulur (ekransız, bağlantısız kurallar).
export const SES_EN_COK = 8;
const TUR = { oda: 'oda', masa: 'masa', oyun: 'kmasa' };

/** Adresteki oda ya da masa; başka sayfada null. */
export function sesYeri(hash) {
  const [sayfa, ham] = String(hash ?? '').replace(/^#/, '').split('/'); const tur = TUR[sayfa]; if (!tur || !ham || !/^[\w-]{1,40}$/.test(ham)) return null;
  const id = tur === 'oda' ? ham.toUpperCase() : ham; return { tur, id, yol: `ses/${tur}/${id}` };
}
/** Masada oturan üyeler. Misafirlerin kimliği m_ ile başlar, onlar sese girmez. */
export function oturanlariBul(tur, v) {
  if (!v || v.iptal) return []; let l = [];
  if (tur === 'masa') l = [v.kurucu, v.katilim?.uye]; else if (tur === 'kmasa') l = Object.keys(v.oyuncu ?? {}).sort().map((k) => v.oyuncu[k]?.u);
  else l = Object.keys(v.oyuncular ?? {}).filter((u) => v.oyuncular[u]?.ad && !u.startsWith('m_') && (!v.atilan?.[u] || v.kurucu === u));
  return [...new Set(l.filter(Boolean))];
}
/** Seste olan ve hâlâ masada oturan ötekiler. */
export const sesEsleri = (kisiler, oturan, ben) => Object.entries(kisiler ?? {}).filter(([id, k]) => id !== ben && k?.o && oturan.includes(id)).map(([id, k]) => ({ id, o: k.o, kapali: k.k === true }));
export const doluMu = (kisiler, oturan, ben) => sesEsleri(kisiler, oturan, ben).length >= SES_EN_COK;

const ESIK = 0.012; const SUREN = 450;
/** Konuşma ışığı: ses eşiği geçince yanar, kısa aralarda sönmez. */
export function konusmaTakip() { const son = new Map(); return (id, seviye, simdi) => { if (seviye > ESIK) son.set(id, simdi); return son.has(id) && simdi - son.get(id) < SUREN; }; }
export const durumYazi = (durum, kapali) => (durum === 'baglaniyor' ? 'Bağlanıyor…' : durum === 'olmadi' ? 'Bağlantı kurulamadı, birbirinizi duyamıyorsunuz' : kapali ? 'Mikrofonu kapalı' : '');

const TUT = 10_000;
/** Kaydı bir an kaybolan kişi (sunucu bağlantısı koptu) 10 saniye daha bağlı tutulur; masadan kalkan hemen düşer. */
export function sonGorulenler() {
  const son = new Map();
  return (l, oturan, simdi) => { for (const x of l) son.set(x.id, { x, z: simdi }); for (const [id, y] of son) if (!oturan.includes(id) || simdi - y.z > TUT) son.delete(id); return [...son.values()].map((y) => y.x); };
}
export const micHatasi = (e) => (!e ? 'Bu tarayıcıda mikrofon açılamıyor. Garaj\'ı Safari ya da Chrome\'da aç.' : e.name === 'NotAllowedError' || e.name === 'SecurityError' ? 'Mikrofona izin verilmedi. Telefonun ya da tarayıcının ayarından Garaj\'a mikrofon izni ver, sonra yeniden dene.' : e.name === 'NotFoundError' ? 'Mikrofon bulunamadı.' : e.name === 'NotReadableError' ? 'Mikrofonu başka bir uygulama kullanıyor. Onu kapatıp yeniden dene.' : 'Mikrofon açılamadı, yeniden dene.');
