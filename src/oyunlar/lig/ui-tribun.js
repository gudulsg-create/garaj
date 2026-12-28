// Garaj Ligi — Taktik sekmesindeki Taraftar bölümü: motivasyon, tribün baskısı ve Sevap Coin'le yapılan destekler.
import { KULUPLER } from './kadro.js';
import { tesisi } from './tesis.js';
import { HARCA, STAT_ADIM, STAT_BASKI, ATES_BASKI, BASKI_TAVAN, destegi, harcaEngel } from './tribun.js';
import { evBaskisi } from './sezon.js';

const say = (n) => n.toLocaleString('tr-TR'); const IKON = {
  yemek: '<path d="M4 11h16a8 8 0 0 1-16 0ZM9 20h6M8 7q-1-2 0-4m4 4q-1-2 0-4m4 4q-1-2 0-4"/>', bilet: '<path d="M3 7h18v3.500a1.500 1.500 0 0 0 0 3V17H3v-3.500a1.500 1.500 0 0 0 0-3ZM14 7v2m0 2v2m0 2v2"/>',
  ates: '<path d="M12 3q1 4 4 6.500 2 2 2 5a6 6 0 0 1-12 0q0-2.500 2-4 .5 2 2 2 0-5 2-9.500Z"/>', prim: '<circle cx="12" cy="12" r="8.500"/><path d="M14.800 9A4 4 0 1 0 14.800 15"/>', stat: '<ellipse cx="12" cy="8" rx="9" ry="4"/><path d="M3 8v7q0 4 9 4t9-4V8M8 12v6.500m8-6.500v6.500"/>',
};
/** Harcama düğmesinin üstünde yazan etki. */
const etkisi = (t, i) => (HARCA[t].mot ? `Motivasyon +${HARCA[t].mot[i]}` : t === 'prim' ? `Takım morali +${HARCA.prim.moral[i]}` : t === 'ates' ? `Baskı +${Math.round(ATES_BASKI * 100)}` : `Baskı +${Math.round(STAT_BASKI * 100)}`);
/** x: {coin, gercek: Garaj bakiyesi mi, uc: 3B var mı, soru, mesaj, kapali: sezon bitti} */
export function tribunEkrani(s, { coin, gercek, uc, soru, mesaj }) {
  const k = s.kulup; const d = destegi(s, k); const baski = Math.round(evBaskisi(s, k) * 100); const mot = Math.round(d.mot);
  const kart = ([t, h]) => {
    const l = h.fiyat.map((n, i) => ({ n, i })).filter(({ i }) => t !== 'stat' || i === d.stat); const e = l.length ? harcaEngel(s, k, t, l[0].n) : harcaEngel(s, k, t, h.fiyat.at(-1));
    const dug = l.map(({ n, i }) => { const az = !e && coin < n; return `<button data-harca="${t}|${n}" id="hr-${t}-${n}"${e || az ? ' disabled' : ''}>${h.secim ? `<small>${h.secim[i]}</small>` : ''}<b>${say(n)} coin</b><em>${etkisi(t, i)}</em>${az ? '<small>Coinin yetmiyor</small>' : ''}</button>`; }).join('');
    const basamak = t === 'stat' ? `<ol class="tr-stat">${STAT_ADIM.map((x, i) => `<li class="${i < d.stat ? 'var' : i === d.stat ? 'sira' : ''}">${x}</li>`).join('')}</ol>` : '';
    return `<article class="tr-kart ${t}${e ? ' kapali' : ''}"><h3><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${IKON[t]}</svg>${h.ad}</h3><p>${h.not}</p>${basamak}<div class="tr-dug">${dug}</div>${e ? `<p class="tr-durum">${e}</p>` : ''}</article>`;
  };
  const onay = soru?.tur === 'harca' ? `<div class="onay" role="alertdialog" aria-label="Onay"><p>${soru.yazi}</p><div><button class="ana" data-is="onayla" id="onayla">${soru.evet}</button><button data-is="vazgec">Vazgeç</button></div></div>` : '';
  const olcer = (ad, n, en, not) => `<div class="tr-olcer"><span>${ad}</span><b>${n}</b><i><s style="width:${Math.round((n / en) * 100)}%"></s></i><small>${not}</small></div>`;
  return `${uc ? `<div class="stat3 tr-sahne"><div class="uc-yer" data-uc="tribun" data-m="${mot}" data-a="${d.ates}"></div><p>${tesisi(KULUPLER[k]).stat.replace(/&/g, '&amp;')}</p></div>` : ''}
    <div class="tr-olc">${olcer('Taraftar motivasyonu', mot, 100, 'Her maç gününde yavaşça 50’ye döner.')}${olcer('Tribün baskısı', baski, BASKI_TAVAN * 100, 'İç sahada golünü kolaylaştırır, rakibi zorlar.')}</div>
    ${mesaj && mesaj !== 'menu' ? `<p class="bilgi" role="status">${mesaj}</p>` : ''}${onay}<p class="tr-coin">${gercek ? 'Sevap Coin bakiyen' : 'Deneme bakiyen, Sevap Coin’ine dokunmaz'}: <b>${say(coin)}</b></p>
    <div class="tr-kartlar">${Object.entries(HARCA).map(kart).join('')}</div>`;
}
