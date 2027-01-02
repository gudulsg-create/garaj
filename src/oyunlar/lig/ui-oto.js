// Garaj Ligi — oto mod düğmeleri ve antrenman ekranı (yalnız HTML üretir; düğmeleri ui.js dinler).
import { ANTRENMAN } from './antrenman.js';
import { antrenmanToplami, saatSecenek, ANT_ACIK } from './uc-antrenman.js';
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
  return `<div class="yardimci"><p><b>Yardımcı antrenör</b>${hepsi ? `${s.menajer?.[s.kulup]?.ant ? 'Kadroyu ve taktiği oto yönetiyor, antrenmanda çalışma öneriyor.' : 'Kadro, taktik ve antrenmanı oto yönetiyor.'} Her seçimi yerinde değiştirebilirsin.` : `Kadro, taktik ve antrenmandaki ${OTO_ILK.length} kararın ${n || 'hiçbiri'}${n ? '’' + { 1: 'i', 2: 'si', 3: 'ü', 4: 'ü', 5: 'i' }[n] : ''} otoda.`}${el}</p><button data-is="${hepsi ? 'hepsielle' : 'hepsioto'}" id="hepsi">${hepsi ? 'Ben yöneteyim' : 'Hepsini oto yap'}</button></div>`;
}
const IKON = { denge: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="4" r="1.8"/><circle cx="5" cy="16" r="1.8"/><circle cx="19" cy="16" r="1.8"/>', dinlen: '<path d="M4 18h16M6 18v-5h12v5M8 13V9h5v4M16 5h4l-4 4h4"/>', hucum: '<path d="M3 19V6h18v13M3 10h18M8 6v13M16 6v13"/><circle cx="12" cy="15" r="2.4"/>', savunma: '<path d="M12 3l8 3v6q0 6-8 9-8-3-8-9V6Z"/>', pas: '<circle cx="5" cy="17" r="2.4"/><circle cx="19" cy="7" r="2.4"/><path d="M8 15l8-6m-4-.500 4 .500-1 4"/>' };
const isaret = (n, ad) => (n ? `<span class="${n > 0 ? 'arti' : 'eksi'}">${ad} ${n > 0 ? '+' : '−'}${Math.abs(n).toLocaleString('tr-TR')}</span>` : '');
const etkiYaz = (a) => [isaret(a.huc, 'Hücum'), isaret(a.sav, 'Savunma'), isaret(a.orta, 'Orta saha'), isaret(a.kond, 'Kondisyon')].join('');
const calismaDug = (s) => `<div class="calisma">${Object.entries(ANTRENMAN).map(([k, x]) => `<button data-calisma="${k}" id="cal-${k}" aria-pressed="${s.calisma === k}"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">${IKON[k]}</svg>${x.ad}</button>`).join('')}</div>`;
const antSahne = (uc, c, tesis, ek = '') => (uc ? `<div class="antren3${ek}"><div class="uc-yer" data-uc="antrenman" data-c="${c}"></div><p>${tesis}</p></div>` : '');
const saat00 = (h) => `${String(h).padStart(2, '0')}.00`;
/** Antrenman saatlerinin seçimi. antS: ekranda değiştirilen, henüz kaydedilmemiş saatler. */
function saatSecimi(ant, antS) {
  if (ant.secilir === false) return ''; const l = antS ?? ant.saatler; const ayni = l.join() === ant.saatler.join(); const gun = new Date(ant.hedefAn).toLocaleDateString('tr-TR', { timeZone: 'Europe/Istanbul', day: 'numeric', month: 'long', weekday: 'long' });
  return `<section class="ant-saat"><h3>Antrenman saatlerin</h3><p class="aciklama">${gun} gününden başlayarak geçerli. Aralarında en az üç saat olur.</p><div>${l.map((h, i) => `<label for="ant-s${i}">${i + 1}. antrenman<select id="ant-s${i}" data-antsaat="${i}">${saatSecenek(i).map((x) => `<option value="${x}"${x === h ? ' selected' : ''}>${saat00(x)}</option>`).join('')}</select></label>`).join('')}</div><button class="ana" data-is="antsaat" id="ant-kaydet"${ayni ? ' disabled' : ''}>${ayni ? 'Saatlerin kayıtlı' : 'Saatleri kaydet'}</button></section>`;
}
/** Açık antrenmanın kapanış saati: "11.00’de kapanır". */
export const kapanis = ({ saat }) => { const h = saat + ANT_ACIK; return `${saat00(h)}’${{ 9: 'da', 10: 'da', 13: 'te', 14: 'te', 15: 'te', 16: 'da', 19: 'da' }[h] ?? 'de'} kapanır`; };
const ANT_YAZI = { bekliyor: () => 'Başlamadı', acik: (x) => `Açık, ${kapanis(x)}`, yapildi: (x) => `${ANTRENMAN[x.c].ad} çalışıldı`, kacti: () => 'Kaçtı, etkisi yok' };
/** Günde üç antrenman: saatler, açık olana giriş ve günün toplam etkisi. */
function ucAntrenman(s, { kond, tesis, uc, ant, antS }) {
  const acik = ant.l.find((x) => x.d === 'acik'); const t = etkiYaz(antrenmanToplami(ant.yapilan));
  return `<div class="bas"><h2>Antrenmanlar</h2>${acik ? otoDug(s, 'a') : ''}</div><ol class="ant-l">${ant.l.map((x) => `<li class="${x.d}"><b>${saat00(x.saat)}</b><span>${ANT_YAZI[x.d](x)}</span></li>`).join('')}</ol>${antSahne(uc, acik ? s.calisma : ant.yapilan.at(-1) ?? 'denge', tesis, acik ? ' kisa' : '')}
    ${acik ? `${calismaDug(s)}${otoNot(s, 'a')}<div class="etki ant-sec">${etkiYaz(antrenmanToplami([s.calisma]))}</div><button class="ana ant-gir" data-antgir="${acik.n}" id="ant-gir">${ANTRENMAN[s.calisma].ad} antrenmanına çık</button><p class="aciklama">Antrenmanın sonunda Garaj Haber beş soru sorar. Soruları yanıtlamadan antrenmana katılmış sayılmazsın.</p>` : ''}
    <div class="etki" role="status"><b>Bu akşamki maça etkisi</b><div>${t || 'Henüz yok'}</div></div><p class="aciklama">İlk 11’in kondisyonu ${Math.round(kond)}. Her antrenman bir saat açık kalır. Girmediğin antrenmanın etkisi olmaz, kondisyonun düşmez.</p>${saatSecimi(ant, antS)}`;
}
/** Taktik sekmesindeki Antrenman bölümü. x: {kond: ilk 11'in kondisyonu, tesis, uc: 3B var mı, ant: antrenmanDurumu, antS} */
export function antrenmanEkrani(s, { kond, tesis, uc, ant = null, antS = null }) {
  if (ant && !ant.basliyor) return ucAntrenman(s, { kond, tesis, uc, ant, antS }); const a = ANTRENMAN[s.calisma];
  return `<div class="bas"><h2>Bugünün antrenmanı</h2>${otoDug(s, 'a')}</div>${antSahne(uc, s.calisma, tesis)}
    ${calismaDug(s)}
    ${otoNot(s, 'a')}<div class="etki" role="status"><b>${a.ad}</b><p>${a.not}</p><div>${etkiYaz(a)}</div></div><p class="aciklama">İlk 11’in kondisyonu ${Math.round(kond)}. Etki yalnız bugünkü maça sayılır.${s.oto.includes('a') ? '' : ' Oto kapalıyken seçimin yarın da sürer.'}</p>${ant ? `<p class="bilgi">Yakında antrenman günde üç kez: saatlerini sen seçersin, saatinde girip takımı çalıştırırsın.</p>${saatSecimi(ant, antS)}` : ''}`;
}
