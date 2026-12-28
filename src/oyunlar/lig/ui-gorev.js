// Garaj Ligi — Taktik sekmesindeki Görevler bölümü: kaptan, duran topçular ve forma numaraları (yalnız HTML üretir; ui.js dinler).
import { KULUPLER } from './kadro.js';
import { GOREV, gorevli, noYaz, yeniKural } from './gorev.js';
import { mevkiKod } from './mevki.js';
import { kisaAd } from './anlatim.js';

const NEDIR = { kaptan: 'Pazu bandını takar.', pen: 'Penaltıları o atar.', frikik: 'Kaleye frikikleri o vurur.', korner: 'Kornerleri o kullanır.' };
const IKON = {
  kaptan: '<path d="M3 8.500q9-3.500 18 0v7q-9-3.500-18 0Z"/><path d="M14.200 10.300a2.400 2.400 0 1 0 0 3.200"/>', pen: '<path d="M3 17V6h18v11"/><circle cx="12" cy="18" r="2.500"/>',
  frikik: '<path d="M4 20q2-14 16-15m-4.500-2L20 5l-3 4"/><circle cx="4.500" cy="19.500" r="2"/><path d="M11 20v-5m3.500 5v-5m3.500 5v-5"/>', korner: '<path d="M6 21V4l10 3.500L6 11"/><path d="M12 21a6 6 0 0 0-6-6"/>',
};
/** Ekranda duran oyuncu: seçilen, yoksa kaptan. */
export function gorevYuzu(s, oy) { const l = KULUPLER[s.kulup].oyuncular.filter((o) => !o.gitti); return l.find((o) => o.i === oy) ?? l.find((o) => o.i === kaptani(s, s.kulup)) ?? l[0]; }
/** Kulübün kaptanı: ilk 11'deki seçilen oyuncu; ilk 11 bilinmiyorsa bütün kadrodan. */
export function kaptani(s, k) { const K = KULUPLER[k].oyuncular; const on = k === s.kulup ? (s.on ?? []).filter((i) => i !== null).map((i) => K[i]) : []; return gorevli(s, k, 'kaptan', on.length ? on : K.filter((o) => !o.gitti)); }

export function gorevEkrani(s, { esc, uc, oy = null, sirt = false }) {
  const K = KULUPLER[s.kulup]; const l = K.oyuncular.filter((o) => !o.gitti); const on = s.on.filter((i) => i !== null).map((i) => K.oyuncular[i]); const y = gorevYuzu(s, oy); const kp = kaptani(s, s.kulup);
  const secenek = (o, sec) => `<option value="${o.i}"${o.i === sec ? ' selected' : ''}>${noYaz(o)} ${esc(o.ad)}, ${mevkiKod(o)}</option>`; const yedek = l.filter((o) => !on.includes(o));
  const liste = (uygun, sec) => [['İlk 11', on.filter(uygun)], ['Yedekler', yedek.filter(uygun)]].filter(([, x]) => x.length).map(([ad, x]) => `<optgroup label="${ad}">${x.map((o) => secenek(o, sec)).join('')}</optgroup>`).join('');
  const satir = ([g, ad]) => { const sec = s.gorev?.[g] ?? null; const oto = gorevli({ kulup: s.kulup, gorev: null }, s.kulup, g, on); const simdi = gorevli(s, s.kulup, g, on); const disarda = sec !== null && simdi !== sec && K.oyuncular[sec] && !K.oyuncular[sec].gitti;
    return `<div class="gr-is"><svg viewBox="0 0 24 24" aria-hidden="true">${IKON[g]}</svg><div><label for="gr-${g}">${ad}</label><small>${disarda ? `İlk 11’de değil; ${esc(kisaAd(K.oyuncular[simdi].ad))} üstlenir.` : NEDIR[g]}</small></div><select id="gr-${g}" data-gorev="${g}"><option value="">Otomatik${oto === null ? '' : `: ${esc(kisaAd(K.oyuncular[oto].ad))}`}</option>${liste((o) => g === 'kaptan' || o.mv !== 'K', sec)}</select></div>`; };
  const sahibi = new Map(l.map((o) => [noYaz(o), o]));
  const no = (n) => { const o = sahibi.get(n); return `<button data-fno="${n}" id="fno-${n}" aria-pressed="${o === y}"${o && o !== y ? ` class="dolu" aria-label="${n}, şimdi ${esc(o.ad)} giyiyor; değişirler"` : ''}><b>${n}</b>${o ? `<small>${esc(kisaAd(o.ad))}</small>` : ''}</button>`; };
  return `<div class="gr"><div class="vitrin gr-vit">${uc ? `<div class="uc-yer" data-uc="vitrin" data-k="${s.kulup}" data-no="${noYaz(y)}" data-kap="${y.i === kp ? 1 : 0}"${y.mv === 'K' ? ' data-kal="1"' : ''}${sirt ? ' data-sirt="1"' : ''}></div>` : ''}<div class="gr-ad"><strong>${noYaz(y)}</strong><div><b>${esc(y.ad)}</b><span>${[mevkiKod(y), y.i === kp ? 'takım kaptanı' : ''].filter(Boolean).join(', ')}</span></div></div></div>
    <div class="gr-yan"><section><h2>Kaptan ve duran toplar</h2>${Object.entries(GOREV).map(satir).join('')}<p class="aciklama">Seçtiğin oyuncu sahada değilse görevi sahadaki en uygun oyuncu alır. Bu seçimler skoru değiştirmez; golü ve asisti kimin yazdıracağını belirler.${yeniKural(s) ? '' : ' Duran toplar üçüncü maç gününde başlar.'}</p></section>
    <section><h2>Forma numaraları</h2><div class="gr-oy"><label for="gr-oy">Oyuncu</label><select id="gr-oy">${liste(() => true, y.i)}</select></div><p class="aciklama">Yeni numarasına dokun. Numara başkasındaysa ikisi değişir.</p><div class="gr-no" role="group" aria-label="${esc(y.ad)} için forma numarası">${Array.from({ length: 99 }, (_, i) => no(i + 1)).join('')}</div></section></div></div>`;
}
