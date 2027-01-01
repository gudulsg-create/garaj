// Garaj Haber — magazin bölümü (saf): geceki coin hareketlerini haber diline çevirir. Sayılar kayıttan gelir; kimsenin ağzından söz, neden ya da duygu yazılmaz.
import { KULUPLER } from './kadro.js';
import { karma } from './ortak.js';
import { macOdulleri } from './grup.js';
import { katYazi } from '../../platform/onemli-gun.js';

const SOZ = {
  kayip: {
    baslik: ['Olay, olay, olay! {m} {g} {n} coin kaybetti', 'Flaş! {m}, kasadan uçan {n} coin', 'Gecenin ağır faturası: {m}, eksi {n} coin', '{m} cüzdanında {n} coinlik delik', 'Rakamlar kırmızı: {m} {n} coin ekside', 'Magazin sallandı: {m} {g} {n} coin bıraktı'],
    ozet: ['{t}, {z} {o} oynarken {kac} {n} coin kaybetti.', '{z_} {o} oynayan {t}, {kac} sonunda {n} coin eksiye düştü.'],
    son: ['Coinler gitti, koltuktaki yeri duruyor.', 'Çaylar bu akşam kimden, Garaj merakla bekliyor.', 'Bilanço ortada, gözler sıradaki turda.', 'Uçak kalktı, coinler geri dönmedi.'],
  },
  kazanc: { baslik: ['Kasaya bereket! {m} {g} {n} coin kazandı', '{m} coinleri topladı: artı {n}', 'Rakamlar yeşil: {m} {n} coin artıda', 'Cüzdan ağırlaştı: {m}, {n} coin'], ozet: ['{t}, {z} {o} oynarken {kac} {n} coin kazandı.'], son: ['Garaj’da çaylar ondan beklenir.', 'Hesap tamam, kasa gülüyor.'] },
  masa: { baslik: ['Dostluk başka, hesap başka: {m} {n} coin kaybetti', 'Masada hesap kesildi: {m} eksi {n} coin', 'Dostlar masasında {n} coin el değiştirdi'], ozet: ['{t}, {z} {o} masasında {n} coin kaybetti. Kazanan: {r}.'], son: ['Koltuklar aynı, kasalar farklı.', 'Rövanş için masalar açık.'] },
  yatan: { baslik: ['Kupon yattı: {m}, {n} coin', '{m} kuponundan {n} coin yandı', 'Tahminler tutmadı: {m} {n} coin ekside'], ozet: ['{t} için sonuçlanan kuponun bedeli {n} coin oldu.'], son: ['Kupon defteri bir sayfa daha çevirdi.'] },
  tutan: { baslik: ['Kupon tuttu: {m}, artı {n} coin', '{m} kuponu güldürdü: {n} coin', 'Tahminler tam isabet: {m}, {n} coin'], ozet: ['{t}, tutan kuponundan {n} coin kazandı.'], son: ['Kupon elde, kasa dolu.'] },
};
const ve = (l) => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} ve ${l.at(-1)}`); const sayi = (n) => n.toLocaleString('tr-TR');
/** Menajerlerin son maç gününde ve sezon boyunca ligden aldığı Sevap Coin. kat(gün): o gün ödüllerin kaç katı verildi. Haber yoksa null. */
function ligCoinHaberi(s, { ad, kat = () => 1 }) {
  if (!s.sahip || !s.gun) return null; const son = {}; const top = {}; for (const x of macOdulleri(s)) { const n = x.n * kat(x.gun); top[x.u] = (top[x.u] ?? 0) + n; if (x.gun === s.gun - 1) son[x.u] = (son[x.u] ?? 0) + n; }
  const dizi = (o) => Object.entries(o).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)); const l = dizi(son); if (!l.length) return null; const grup = [...new Set(l.map(([, n]) => n))].map((n) => ({ n, u: l.filter((x) => x[1] === n).map(([u]) => u) })); const [ilk, ...oteki] = grup; const K = KULUPLER[s.sahip[ilk.u[0]]].ad; const tek = ilk.u.length === 1; const k = kat(s.gun - 1);
  return { etiket: 'Magazin', bolum: 'magazin', k: s.sahip[ilk.u[0]], baslik: tek ? `Ligin kasası açıldı: ${K} menajerine ${sayi(ilk.n)} coin` : `Ligin kasası açıldı: ${ilk.u.length} menajere kişi başı ${sayi(ilk.n)} coin`,
    ozet: tek ? `Garaj Ligi’nde son maç gününün en çok kazananı ${K} menajeri ${ad(ilk.u[0])}: ${sayi(ilk.n)} Sevap Coin.` : `Garaj Ligi’nde son maç gününde kişi başı ${sayi(ilk.n)} Sevap Coin alanlar: ${ve(ilk.u.map(ad))}.`,
    govde: [...oteki.map((g) => `${sayi(g.n)} coin alanlar: ${ve(g.u.map(ad))}.`), ...(k > 1 ? [`Özel gün olduğu için ödüller ${katYazi(k)} kat verildi.`] : []), `Sezonun toplamında ${dizi(top).slice(0, 3).map(([u, n]) => `${ad(u)} ${sayi(n)}`).join(', ')} coin ile önde.`] };
}
/** M: magazin-mantik.js'in olayları ya da null. ad(u): üyenin adı; kulup(u): yönettiği kulübün sırası, yoksa undefined; kat(gün): lig ödülünün o günkü katı. */
export function magazinHaberleri(s, M, { ad, kulup, kat }) {
  const lig = ligCoinHaberi(s, { ad, kat }); if (!M || (lig && !M.l.length)) return lig ? [lig] : []; const ne = M.gece ? 'gece' : 'gün'; const z = M.once ? `önceki ${ne}` : M.gece ? 'dün gece' : 'dün'; const buyut = (x) => x[0].toLocaleUpperCase('tr') + x.slice(1);
  if (!M.l.length) return [{ etiket: 'Magazin', bolum: 'magazin', baslik: 'Magazin masası boş kaldı', ozet: `${buyut(z)} Garaj’da haber olacak coin hareketi olmadı.`, govde: [], k: s.kulup }];
  const kim = (u) => { const k = kulup(u); return k === undefined ? [ad(u), ad(u)] : [`${KULUPLER[k].ad} menajeri`, `${KULUPLER[k].ad} menajeri ${ad(u)}`]; };
  return [...M.l.map((x) => {
    const [m, t] = kim(x.u); const c = SOZ[x.tur]; const sec = (l, ne2) => l[karma(`${s.tohum}|magazin|${M.gun}|${x.tur}|${x.u}|${ne2}`) % l.length]; const v = { m, t, r: x.r ? kim(x.r)[1] : '', o: x.oyun, n: x.n.toLocaleString('tr-TR'), g: M.gece ? 'bir gecede' : 'bir günde', z, z_: buyut(z), kac: `${x.kac ?? 1} turda` };
    const koy = (y) => y.replace('{kac} sonunda', `${x.kac ?? 1} tur sonunda`).replace(/\{(\w+)\}/g, (_, a) => v[a]); const kisa = c.baslik.filter((y) => koy(y).length < 80 && (M.gece || !y.includes('Gecenin')));
    return { etiket: 'Magazin', bolum: 'magazin', baslik: koy(sec(kisa.length ? kisa : ['{n} coinlik olay'], 'b')), ozet: koy(sec(c.ozet, 'o')), govde: [sec(c.son, 's')], k: kulup(x.u) ?? s.kulup };
  }), ...(lig ? [lig] : [])];
}
