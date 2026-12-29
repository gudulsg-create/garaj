// Garaj Ligi — Türkiye Kupası sayfası: 3D kupa, beş turun eşleşmeleri ve kulübün kupadaki yeri.
import { KULUPLER } from './kadro.js';
import { KUPA, KUPALAR, TK_TUR, kazanan, kupasi, katilanlar } from './kupa.js';
import { ikiMac, yedekOn, kupaOn, sezonSirasi } from './sezon.js';
import { TK_GECE, TK_ODUL, TK_FINAL, tkMaclari, tkMaci, tkKaybi, tkSampiyonu } from './turkiye.js';
import { GUNLER } from './takvim.js';
import { MAC_ODUL } from './grup.js';
import { takimAc } from './ui-takim.js';

const gunu = (tur) => GUNLER.find((x) => x.gece === TK_GECE[tur]).gun; const coin = (n) => n.toLocaleString('tr-TR');
/** Bugünkü sırayla gelecek sezonun Avrupa biletleri: kulüpten kupaya. Kupa şampiyonu final oynanınca eklenir. */
export const biletler = (s) => new Map(Object.entries(katilanlar(sezonSirasi(s))).flatMap(([c, l]) => l.map((k) => [k, c])));
/** Puan durumundaki renklerin karşılığı. */
export const biletNotu = () => `<div class="blt-not"><b>Gelecek sezon</b><ul>${[['sl', '1. ve 2.'], ['al', '3.'], ['kl', '4.']].map(([c, y]) => `<li class="blt-${c}">${y} ${KUPA[c].ad}</li>`).join('')}</ul><p>Türkiye Kupası’nı kazanan da Avrupa Ligi’ne katılır.</p></div>`;
/** Kulübün kupadaki durumu, tek cümle. */
export function tkDurumu(s, k) {
  const K = s.tk; if (!K) return null; if (tkSampiyonu(K) === k) return 'Türkiye Kupası şampiyonusun! Gelecek sezonun Avrupa bileti cebinde.'; const y = tkKaybi(K, k);
  if (y >= 0) return `Türkiye Kupası yolculuğun ${['ön elemede', 'son 16 turunda', 'çeyrek finalde', 'yarı finalde', 'finalde'][y]} bitti.`;
  const n = K.m.length; const m = tkMaci(K, k, n); if (!m) return 'Türkiye Kupası’na son 16 turundan katılacaksın; kura ön elemeden sonra çekilir.'; return `Türkiye Kupası ${TK_TUR[n].toLocaleLowerCase('tr')} rakibin ${KULUPLER[m.e === k ? m.d : m.e].ad}.`;
}
function macKarti(m, ben, { arma, esc, menAd }) {
  const [e, d, x, y, p, q] = m; const w = x === undefined ? null : kazanan(m); const taraf = (k, gol, pen) => `<span class="${w === null ? '' : w === k ? 'gecti' : 'elendi'}">${takimAc(k, `${arma(k, 'mini')}<b>${esc(KULUPLER[k].ad)}${menAd(k) ? `<small>${esc(menAd(k))}</small>` : ''}</b>`)}${gol === undefined ? '' : `<strong>${gol}${pen === undefined ? '' : `<small>(${pen})</small>`}</strong>`}</span>`;
  return `<li class="tk-mac${e === ben || d === ben ? ' ben' : ''}">${taraf(e, x, p)}${taraf(d, y, q)}</li>`;
}
/** y: {arma, esc, menAd, tarih, uc}. Telefonda sıradaki tur üstte, geniş ekranda turlar yan yana. */
export function tkEkrani(s, y) {
  const K = s.tk; const n = K.m.length; const w = tkSampiyonu(K); const o = MAC_ODUL.tk;
  const tur = (t) => { const l = K.m[t] ?? tkMaclari(K, t).map(({ e, d }) => [e, d]); const g = y.tarih(gunu(t)); return `<section class="tk-tur${t === Math.min(n, TK_FINAL) ? ' sirada' : ''}" style="--s:${t === Math.min(n, TK_FINAL) ? 0 : t < n ? 1 + n - t : 10 + t}"><h3>${TK_TUR[t]}<small>${t < n ? 'Oynandı' : g || `Ligde ${GUNLER.find((x) => x.gun > gunu(t) && x.hafta !== undefined).hafta}. haftadan sonra`}</small></h3>${l.length ? `<ul>${l.map((m) => macKarti(m, s.kulup, y)).join('')}</ul>` : `<p>Kura, ${TK_TUR[t - 1].toLocaleLowerCase('tr')} bitince çekilir.</p>`}</section>`; };
  return `<div class="tk"><div class="tk-bas">${y.uc ? '<div class="uc-yer toren" data-uc="toren" data-tk="1"></div>' : ''}${w === null ? `<p>${s.kulup < 0 ? '18 takım, tek maç, kaybeden elenir.' : tkDurumu(s, s.kulup)}</p>` : `<div class="yildiz">${y.arma(w, 'iri')}<div><small>Türkiye Kupası şampiyonu</small><b>${y.esc(KULUPLER[w].ad)}</b></div></div>`}</div>
    <div class="tk-agac">${TK_TUR.map((_, t) => tur(t)).join('')}</div>
    <p class="aciklama">Tek maç, beraberlikte penaltılar. Avrupa’da oynayan takımlar son 16 turundan katılır; aynı gece Avrupa maçı da olan takım kupaya ayrı kadroyla çıkabilir, Avrupa’da oynayanlar yorgundur. Final tarafsız sahadadır. Galibiyet ${coin(o.g)}, yenilgi ${coin(o.m)} coin; şampiyona ayrıca ${coin(TK_ODUL[0])}, finaliste ${coin(TK_ODUL[1])} coin.</p><p class="bilgi">Kupayı kazanan, lig sırasından bağımsız olarak gelecek sezon Avrupa Ligi’ne katılır. Ligi ilk ikide bitirirse Şampiyonlar Ligi’nde oynar.</p></div>`;
}
/** Kupa kadrosu nasıl seçildi: 'oto', 'ayni', 'yedek' ya da 'ozel'. */
export function kadroTuru(s) {
  if (!s.on2) return s.donus ? 'oto' : 'ayni'; const es = (l) => [...s.on2].sort().join() === [...l].sort().join(); return es(s.on) ? 'ayni' : es(yedekOn(s, s.kulup, s.taktik.dizilis, s.on)) ? 'yedek' : 'ozel';
}
const TUR_NOT = { oto: 'Yardımcı antrenör, ilk maçta yorulanları dinlendirir. Bu tahmini kadro; son hâli ilk maçın ardından belli olur.', ayni: 'Kupaya Avrupa maçındaki kadroyla, yorgun çıkarsın.', yedek: 'Avrupa’da oynayanlar kupada dinlenir.', ozel: 'Kupaya kendi seçtiğin kadroyla çıkarsın.' };
/** Aynı gece iki maç varsa Taktik ekranının üstü: hangi maçın kadrosu kuruluyor. acik: kupa kadrosu. */
export function kupaKadroSec(s, acik, { arma, esc }) {
  const m = ikiMac(s, s.kulup); if (!m) return ''; const r = m.e === s.kulup ? m.d : m.e; const t = kadroTuru(s); const dinc = new Set(kupaOn(s).filter((i) => i !== null && !s.on.includes(i))).size;
  return `<div class="kk"><div class="kk-sec" role="group" aria-label="Kadrosu kurulan maç">${[[0, KUPALAR[kupasi(s.kupa, s.kulup)].ad, 'Gecenin ilk maçı'], [1, KUPALAR.tk.ad, `İkinci maç, ${esc(KULUPLER[r].ad)}`]].map(([v, ad, alt]) => `<button data-kk="${v}" id="kk-${v}" aria-pressed="${!!v === acik}"><b>${ad}</b><small>${alt}</small></button>`).join('')}</div>
    ${acik ? `<div class="kk-ayar">${arma(r, 'orta')}<p><b>${dinc ? `${dinc} dinlenmiş oyuncu` : 'Aynı kadro'}</b><span>${TUR_NOT[t]}</span></p></div><div class="sec">${[['kkyedek', 'Yedeklerle çık', 'yedek'], ['kkayni', 'Aynı kadroyla çık', 'ayni'], ...(s.donus ? [['kkoto', 'Yardımcı antrenör seçsin', 'oto']] : [])].map(([d, ad, v]) => `<button data-is="${d}" id="${d}" aria-pressed="${t === v}">${ad}</button>`).join('')}</div>` : ''}</div>`;
}
