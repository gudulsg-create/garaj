// Garaj Ligi — Taktik sekmesindeki Taraftar bölümü: motivasyon, tribün baskısı ve Sevap Coin'le yapılan destekler.
import { KULUPLER } from './kadro.js';
import { tesisi } from './tesis.js';
import { HARCA, SATILAN, HOCA, ORANLI, fiyatlari, STAD_ADIM, SAHA_ADIM, STAD_BASKI, SAHA_ETKI, ATES_BASKI, BASKI_TAVAN, destegi, harcaEngel, ikiStad, hocaGrubu } from './tribun.js';
import { kadrosu } from './transfer.js';
import { evBaskisi, hocaKati } from './sezon.js';

const say = (n) => n.toLocaleString('tr-TR'); const IKON = {
  yemek: '<path d="M4 11h16a8 8 0 0 1-16 0ZM9 20h6M8 7q-1-2 0-4m4 4q-1-2 0-4m4 4q-1-2 0-4"/>', bilet: '<path d="M3 7h18v3.500a1.500 1.500 0 0 0 0 3V17H3v-3.500a1.500 1.500 0 0 0 0-3ZM14 7v2m0 2v2m0 2v2"/>',
  ates: '<path d="M12 3q1 4 4 6.500 2 2 2 5a6 6 0 0 1-12 0q0-2.500 2-4 .5 2 2 2 0-5 2-9.500Z"/>', prim: '<circle cx="12" cy="12" r="8.500"/><path d="M14.800 9A4 4 0 1 0 14.800 15"/>', stat: '<ellipse cx="12" cy="8" rx="9" ry="4"/><path d="M3 8v7q0 4 9 4t9-4V8M8 12v6.500m8-6.500v6.500"/>',
};
IKON.oprim = IKON.prim; IKON.oates = IKON.ates; IKON.stad = IKON.stat; IKON.saha = '<path d="M3 5h18v14H3zM12 5v14M3 9h3v6H3m18-6h-3v6h3"/><circle cx="12" cy="12" r="2.500"/>'; const DUDUK = '<path d="M3 9h11l7-2v4l-4 .5a5.500 5.500 0 1 1-10.500 1.500L3 12Z"/><circle cx="11.500" cy="14.500" r="1.500"/>';
const ADIM = { stad: STAD_ADIM, saha: SAHA_ADIM }; const SIRALI = new Set(['stad', 'saha']);
/** Harcama düğmesinin üstünde yazan etki. */
const etkisi = (t, i) => (HARCA[t].mot ? `Motivasyon +${HARCA[t].mot[i]}` : t === 'oprim' ? `Takım morali +${HARCA.oprim.moral[i]}` : t === 'oates' ? `Baskı +${Math.round(ATES_BASKI * 100)}` : t === 'saha' ? `Çalışma etkisi +%${Math.round(SAHA_ETKI * 100)}, kondisyon +1` : `Baskı +${Math.round(STAD_BASKI[i] * 100)}`);
const BOLUM = [['Taraftar', ['yemek', 'bilet', 'oates']], ['Takım ve tesisler', ['oprim', 'saha', 'stad']]];
/** x: {coin, gercek: Garaj bakiyesi mi, uc: 3B var mı, soru, mesaj, kapali: sezon bitti} */
export function tribunEkrani(s, { coin, gercek, uc, soru, mesaj }) {
  const k = s.kulup; const d = destegi(s, k); const baski = Math.round(evBaskisi(s, k) * 100); const mot = Math.round(d.mot);
  const kart = (t) => { const h = HARCA[t]; const f = fiyatlari(s, k, t); const ek = t === 'stad' && ikiStad(s); const y = ek && d.gun.stad ? 'stadb' : t;
    const l = f.map((n, i) => ({ n, i })).filter(({ i }) => !SIRALI.has(t) || i === (d[t] ?? 0)); const e = harcaEngel(s, k, y, l.length ? l[0].n : f.at(-1));
    const dug = l.map(({ n, i }) => { const az = !e && coin < n; return `<button data-harca="${y}|${n}" id="hr-${y}-${n}"${e || az ? ' disabled' : ''}>${h.secim ? `<small>${h.secim[i]}</small>` : ''}<b>${say(n)} coin</b><em>${etkisi(t, i)}</em>${az ? '<small>Coinin yetmiyor</small>' : ''}</button>`; }).join('');
    const basamak = SIRALI.has(t) ? `<ol class="tr-stat">${ADIM[t].map((x, i) => `<li class="${i < (d[t] ?? 0) ? 'var' : i === (d[t] ?? 0) ? 'sira' : ''}">${x}</li>`).join('')}</ol>${t === 'stad' && d.stat ? `<p class="tr-durum">Önceki ${d.stat} basamağının etkisi sürüyor.</p>` : ''}` : '';
    return `<article class="tr-kart ${ORANLI[t] ?? t}${e ? ' kapali' : ''}"><h3><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${IKON[t]}</svg>${h.ad}</h3><p>${h.not}</p>${basamak}${ek && !e ? '<p class="tr-durum">Bugüne özel: saat 20.30’a kadar iki basamak yükseltebilirsin.</p>' : ''}<div class="tr-dug">${dug}</div>${e ? `<p class="tr-durum">${e}</p>` : ''}</article>`;
  };
  const hoca = (t) => { const n = fiyatlari(s, k, t)[0]; const e = harcaEngel(s, k, t, n); const az = !e && coin < n; const say2 = kadrosu(k).filter((o) => hocaGrubu(o) === ORANLI[t]).length;
    return `<li class="${e ? 'var' : ''}"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${DUDUK}</svg><span><b>${HARCA[t].ad}</b><small>${HOCA[ORANLI[t]]}, ${say2} oyuncu</small></span>${e ? '<strong>Takımda</strong>' : `<button data-harca="${t}|${n}" id="hr-${t}-${n}"${az ? ' disabled' : ''}><b>${say(n)} coin</b>${az ? '<small>Coinin yetmiyor</small>' : ''}</button>`}</li>`; };
  const onay = soru?.tur === 'harca' ? `<div class="onay" role="alertdialog" aria-label="Onay"><p>${soru.yazi}</p><div><button class="ana" data-is="onayla" id="onayla">${soru.evet}</button><button data-is="vazgec">Vazgeç</button></div></div>` : '';
  const olcer = (ad, n, en, not) => `<div class="tr-olcer"><span>${ad}</span><b>${n}</b><i><s style="width:${Math.round((n / en) * 100)}%"></s></i><small>${not}</small></div>`;
  return `${uc ? `<div class="stat3 tr-sahne"><div class="uc-yer" data-uc="tribun" data-m="${mot}" data-a="${d.ates}"></div><p>${tesisi(KULUPLER[k]).stat.replace(/&/g, '&amp;')}</p></div>` : ''}
    <div class="tr-olc">${olcer('Taraftar motivasyonu', mot, 100, 'Her maç gününde yavaşça 50’ye döner.')}${olcer('Tribün baskısı', baski, BASKI_TAVAN * 100, 'İç sahada golünü kolaylaştırır, rakibi zorlar.')}</div>
    ${mesaj && mesaj !== 'menu' ? `<p class="bilgi" role="status">${mesaj}</p>` : ''}${onay}<p class="tr-coin">${gercek ? 'Sevap Coin bakiyen' : 'Deneme bakiyen, Sevap Coin’ine dokunmaz'}: <b>${say(coin)}</b></p><p class="aciklama">Tribün ateşleme, prim ve hoca fiyatları kulübünün gücüne ve kadro değerine göre değişir: kadron güçlendikçe artar. Yeni fiyat her maç gününden sonra belli olur.</p>
    ${BOLUM.map(([ad, l]) => `<h3 class="tr-bas">${ad}</h3><div class="tr-kartlar">${l.map(kart).join('')}</div>`).join('')}
    <h3 class="tr-bas">Özel hocalar</h3><p class="aciklama">Her hoca kendi mevkisindeki oyunculara +${hocaKati(s, k).toLocaleString('tr-TR')} güç verir ve sezon sonuna kadar kalır. Kadrosu zayıf takımda hoca daha etkilidir.</p><ul class="tr-hoca">${SATILAN.filter((t) => Object.hasOwn(HOCA, ORANLI[t] ?? '')).map(hoca).join('')}</ul>`;
}
