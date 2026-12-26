// Garaj — masadan çıkarken ne sorulur: bekleyen masa kapatılır, süren oyunda çekilinir, bot oyunu silinir.
const sayi = (n) => Math.round(n).toLocaleString('tr-TR');
/** durum: acik | oyun | bitti | iptal; oyunda: hâlâ oynuyor ve kalkabilir; kisi: oyundaki kişi. → null ya da {tip, baslik, yazi, tus, kalsin, sonradan} */
export function cikisSorusu({ m, u, durum, bot = false, oyunda = false, kisi = 2 }) {
  if (!m || !u || m.tur) return null;
  if (bot) return durum === 'oyun' ? { tip: 'bot', baslik: 'Oyun yarım kalıyor', yazi: 'Kaldığın yerden sonra devam edebilirsin.', tus: 'Oyunu sil', kalsin: 'Sonra devam ederim', sonradan: true } : null;
  if (m.kurucu !== u) return null;
  if (durum === 'acik') return { tip: 'iptal', baslik: 'Masan açık duruyor', yazi: 'Açık bırakırsan Oyunlar sayfasında görünür, isteyen oturabilir.', tus: 'Masayı kapat', kalsin: 'Açık kalsın', sonradan: true };
  if (durum !== 'oyun' || !oyunda) return null;
  if (kisi <= 2) return { tip: 'cekil', baslik: 'Oyun sürüyor', yazi: m.bahis ? `Kapatırsan çekilmiş sayılırsın, ${sayi(m.bahis)} coini rakibin alır.` : 'Kapatırsan çekilmiş sayılırsın, oyunu rakibin kazanır.', tus: 'Çekil ve kapat', kalsin: 'Açık kalsın', sonradan: false };
  return { tip: 'kalk', baslik: 'Oyun sürüyor', yazi: m.bahis ? `Kalkarsan ${sayi(m.bahis)} coinin ortada kalır.` : 'Kalkarsan bu oyuna geri dönemezsin.', tus: 'Masadan kalk', kalsin: 'Açık kalsın', sonradan: false };
}
/** Penceredeki tuşlar: [iş, yazı, sınıf]. Oyunu koruyan tuş ilk ve sarıdır; kapatan ya da silen en altta kırmızı yazıdır. cikti: sayfadan çıkılmış. */
export const cikisTuslari = (q, cikti) => [['kalsin', q.kalsin, 'ana'], ['don', cikti ? 'Masaya dön' : 'Masada kal', ''], ['kapat', q.tus, 'mc-sil']];
/** Telefonun geri tuşuyla çıkıldığında soru yalnız oyun olmayan sayfalarda açılır. */
export const sonraSorulur = (hash) => { const [s, p] = hash.replace(/^#/, '').split('/'); return ['', 'oyunlar', 'turnuvalar', 'grup', 'bildirim', 'sohbet', 'salon', 'profil', 'siralama', 'istatistik', 'bulusma', 'mac', 'onbir', 'nasil', 'dokum', 'turnuva', 'gunluk'].includes(s) || (s === 'misafir' && !p); };
