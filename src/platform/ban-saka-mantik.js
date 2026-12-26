// Garaj — arkadaş şakası (saf): listeden çıkan üyeyle maç yapmış olanlar bir kez, 15 dakika "30 gün banlandınız" ekranı görür. Coin ve kayıtlara dokunmaz.
import { oturanlar } from '../masa/kmasa-mantik.js';

export const HEDEF = 'u12';
export const SURE = 15 * 60_000;
export const BASI = 1798317000000; // 26 Aralık 2026 23.30
export const SON = BASI + 3 * 86400_000; // bu tarihe kadar girmeyene artık çıkmaz

const kisiler = (m) => (m.oyuncu ? oturanlar(m).map((x) => x.u) : [m.kurucu, m.katilim?.uye]);
/** u, hedefle en az bir maç bitirmiş mi? sonuc: oda oyunlarının kaydı (oyunsonu). */
export function oynadiMi(u, { masalar, kmasalar, sonuc }) {
  if (!u || u === HEDEF) return false; const ikisi = (l) => l.includes(u) && l.includes(HEDEF);
  return [...Object.values(masalar ?? {}), ...Object.values(kmasalar ?? {})].some((m) => m?.sonuc && ikisi(kisiler(m))) || Object.values(sonuc ?? {}).some((x) => ikisi(Object.keys(x?.k ?? {})));
}
/** baslangic: banın bu telefonda başladığı an ya da null. → 'baslat' | 'ban' | 'bitti' */
export const banDurumu = (baslangic, simdi) => (baslangic === null ? (simdi < SON ? 'baslat' : 'bitti') : simdi < baslangic + SURE ? 'ban' : 'bitti');
/** Ban sırasında da açık kalan sayfa: turnuva ve oyuncunun süren masası; kimsenin coini şaka yüzünden yanmaz. */
export function banAcik(hash, u, { masalar, kmasalar }) {
  const [s, id] = hash.replace(/^#/, '').split('/'); if (s === 'turnuva') return true; const m = s === 'masa' ? masalar?.[id] : s === 'oyun' ? kmasalar?.[id] : null;
  return !!m && !m.sonuc && !m.iptal && !!(m.basla ?? m.katilim) && kisiler(m).includes(u);
}
/** Ekrandaki sayaç: 30 günden geri sayar. gecen: ban başlayalı kaç ms oldu. */
export function sahteKalan(gecen) { const s = 30 * 86400 - Math.floor(Math.max(0, gecen) / 1000); return `${Math.floor(s / 86400)} gün ${Math.floor((s % 86400) / 3600)} saat ${Math.floor((s % 3600) / 60)} dakika ${s % 60} saniye`; }
