// Garaj Ligi — oto mod düğmeleri ve antrenman ekranı (yalnız HTML üretir; düğmeleri ui.js dinler).
import { ANTRENMAN } from './antrenman.js';
import { OTO, OTO_ILK, otoTemiz } from './oto.js';
import { elPayi, EL_GUC, kisKurali } from './kis-kural.js';

const otoAcik = (s, h) => s.oto.includes(h) && !s.elle.includes(h);
/** Bir kararın yanındaki Oto anahtarı. */
export const otoDug = (s, h) => `<button class="oto-d" data-oto="${h}" id="oto-${h}" role="switch" aria-checked="${otoAcik(s, h)}" aria-label="${OTO.find(([x]) => x === h)[1]}: oto"><i></i>Oto</button>`;
/** Otonun seçiminin nedeni ya da bugünlük elle seçim notu. */
export function otoNot(s, h) {
  if (!s.oto.includes(h)) return ''; if (s.elle.includes(h)) return '<p class="oto-not elle">Bugün bu seçimi sen yaptın. Oto yarın devam eder.</p>'; return s.neden?.[h] ? `<p class="oto-not">Oto seçti. ${s.neden[h]}</p>` : '';
}
/** Oto anahtarına dokunuldu: elle seçilmişse otoya döner, değilse açılır ya da kapanır. */
export function otoDokun(s, h) { if (s.elle.includes(h)) s.elle = s.elle.replace(h, ''); else s.oto = s.oto.includes(h) ? s.oto.replace(h, '') : otoTemiz(s.oto + h); }
/** Menajer otodaki bir kararı kendisi değiştirdi: oto o gün susar. */
export function elleYap(s, h) { if (s.oto.includes(h)) s.elle = otoTemiz(s.elle + h); }
/** Kulübüm'ün üstünde: sportif kararların kaçı otoda, tek dokunuşla hepsi. */
export function yardimciSerit(s) {
  const n = [...OTO_ILK].filter((h) => otoAcik(s, h)).length; const hepsi = n === OTO_ILK.length;
  const ek = EL_GUC * elPayi(s, s.kulup); const el = !kisKurali(s) ? '' : ` ${ek ? `Elle verdiğin kararlar oyuncularına +${ek.toLocaleString('tr-TR', { maximumFractionDigits: 1 })} güç katıyor` : `Kararları elle verirsen oyuncuların +${EL_GUC} güce kadar güçlenir`} ve doğru taktiğin etkisi büyür.`;
  return `<div class="yardimci"><p><b>Yardımcı antrenör</b>${hepsi ? 'Kadro, taktik ve antrenmanı oto yönetiyor. Her seçimi yerinde değiştirebilirsin.' : `Kadro, taktik ve antrenmandaki ${OTO_ILK.length} kararın ${n || 'hiçbiri'}${n ? '’' + { 1: 'i', 2: 'si', 3: 'ü', 4: 'ü', 5: 'i' }[n] : ''} otoda.`}${el}</p><button data-is="${hepsi ? 'hepsielle' : 'hepsioto'}" id="hepsi">${hepsi ? 'Ben yöneteyim' : 'Hepsini oto yap'}</button></div>`;
}
const IKON = { denge: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="4" r="1.8"/><circle cx="5" cy="16" r="1.8"/><circle cx="19" cy="16" r="1.8"/>', dinlen: '<path d="M4 18h16M6 18v-5h12v5M8 13V9h5v4M16 5h4l-4 4h4"/>', hucum: '<path d="M3 19V6h18v13M3 10h18M8 6v13M16 6v13"/><circle cx="12" cy="15" r="2.4"/>', savunma: '<path d="M12 3l8 3v6q0 6-8 9-8-3-8-9V6Z"/>', pas: '<circle cx="5" cy="17" r="2.4"/><circle cx="19" cy="7" r="2.4"/><path d="M8 15l8-6m-4-.500 4 .500-1 4"/>' };
/** Taktik sekmesindeki Antrenman bölümü. x: {kond: ilk 11'in kondisyonu, tesis, uc: 3B var mı} */
export function antrenmanEkrani(s, { kond, tesis, uc }) {
  const a = ANTRENMAN[s.calisma]; const isaret = (n, ad) => (n ? `<span class="${n > 0 ? 'arti' : 'eksi'}">${ad} ${n > 0 ? '+' : '−'}${Math.abs(n).toLocaleString('tr-TR')}</span>` : '');
  const etki = [isaret(a.huc, 'Hücum'), isaret(a.sav, 'Savunma'), isaret(a.orta, 'Orta saha'), isaret(a.kond, 'Kondisyon')].join('');
  return `<div class="bas"><h2>Bugünün antrenmanı</h2>${otoDug(s, 'a')}</div>${uc ? `<div class="antren3"><div class="uc-yer" data-uc="antrenman" data-c="${s.calisma}"></div><p>${tesis}</p></div>` : ''}
    <div class="calisma">${Object.entries(ANTRENMAN).map(([k, x]) => `<button data-calisma="${k}" id="cal-${k}" aria-pressed="${s.calisma === k}"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">${IKON[k]}</svg>${x.ad}</button>`).join('')}</div>
    ${otoNot(s, 'a')}<div class="etki" role="status"><b>${a.ad}</b><p>${a.not}</p><div>${etki}</div></div><p class="aciklama">İlk 11’in kondisyonu ${Math.round(kond)}. Etki yalnız bugünkü maça sayılır.${s.oto.includes('a') ? '' : ' Oto kapalıyken seçimin yarın da sürer.'}</p>`;
}
