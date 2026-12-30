// Garaj — gezinti düzeni (saf mantık): dört sekme, hangi sayfa hangi sekmede, kaldırılan adreslerin yeni yeri, geri düğmesinin hedefi.
/** [kimlik, adres, ad, 3B simge] */
export const SEKMELER = [['garaj', '#', 'Garaj', 'garaj'], ['oyunlar', '#oyunlar', 'Oyunlar', 'salon'], ['turnuvalar', '#turnuvalar', 'Turnuvalar', 'sampiyonkupa'], ['grup', '#grup', 'Grup', 'bulusma']];
const SAYFA = { '': 'garaj', hediye: 'garaj', oyunlar: 'oyunlar', salon: 'oyunlar', turnuvalar: 'turnuvalar', turnuva: 'turnuvalar', mac: 'turnuvalar', onbir: 'turnuvalar', grup: 'grup', sohbet: 'garaj', bulusma: 'grup', siralama: 'grup', nasil: 'grup', bildirim: null, gunluk: null, profil: null, dokum: null };
const ESKI = { salon: '#oyunlar', 'salon/sohbet': '#sohbet', 'salon/sira': '#siralama/coin', online: '#oyunlar', misafir: '#oyunlar', istatistik: '#siralama/istatistik' };
const yol = (hash) => String(hash ?? '').replace(/^#/, '');
/** Alt menü bu sayfada görünür mü, hangi sekme seçili? Oyunların içinde menü yoktur. */
export function sekmeDurumu(hash) { const id = yol(hash).split('/')[0]; return id in SAYFA ? { goster: true, sekme: SAYFA[id] } : { goster: false, sekme: null }; }
/** Kaldırılan sayfanın yeni adresi; adres hâlâ geçerliyse null. Eski bildirimler ve paylaşılmış linkler çalışsın diye. */
export const eskiYol = (hash) => ESKI[yol(hash)] ?? null;
/** Geri düğmesi: bir gezinti sayfasından gelindiyse oraya, yoksa verilen yere. */
export const geriYolu = (onceki, simdiki, yoksa) => (onceki !== null && onceki !== undefined && yol(onceki) !== yol(simdiki) && sekmeDurumu(onceki).goster ? `#${yol(onceki)}` : yoksa);
/** Gezilen sayfaların yığını: bir önceki sayfaya dönülünce son sayfa düşer, geri düğmesi iki sayfa arasında dönüp durmaz. */
export function yolEkle(yigin, hash) { const h = yol(hash); if (yigin.length && yol(yigin.at(-1)) === h) return yigin; if (yigin.length > 1 && yol(yigin.at(-2)) === h) return yigin.slice(0, -1); return [...yigin, hash].slice(-20); }
let yigin = [];
/** Yönlendirici her sayfa değişiminde çağırır. */
export function yolDegisti(hash) { yigin = yolEkle(yigin, hash); }
export const geriHedefi = (yoksa) => geriYolu(yigin.at(-2), yigin.at(-1), yoksa);
