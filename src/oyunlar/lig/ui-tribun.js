// Garaj Ligi — Taktik sekmesindeki Taraftar bölümü: motivasyon, tribün baskısı ve Sevap Coin'le yapılan destekler.
import { KULUPLER } from './kadro.js';
import { tesisi } from './tesis.js';
import { STAD_KAP, stadKapasitesi, seyirciSayisi, tribunDurumu } from './koreografi.js';
import { HARCA, SATILAN, HOCA, ORANLI, fiyatlari, STAD_ADIM, SAHA_ADIM, STAD_BASKI, SAHA_ETKI, ATES_BASKI, BASKI_TAVAN, destegi, harcaEngel, ikiStad, hocaGrubu, GRUP_HARF, GRUP_ADIM, GRUP_EV, GRUP_DEP, PANKART_MOT, grupSeviyesi } from './tribun.js';
import { kadrosu } from './transfer.js';
import { evBaskisi, hocaKati } from './sezon.js';

const esc = (x) => String(x).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const say = (n) => n.toLocaleString('tr-TR'); const IKON = {
  yemek: '<path d="M4 11h16a8 8 0 0 1-16 0ZM9 20h6M8 7q-1-2 0-4m4 4q-1-2 0-4m4 4q-1-2 0-4"/>', bilet: '<path d="M3 7h18v3.500a1.500 1.500 0 0 0 0 3V17H3v-3.500a1.500 1.500 0 0 0 0-3ZM14 7v2m0 2v2m0 2v2"/>',
  ates: '<path d="M12 3q1 4 4 6.500 2 2 2 5a6 6 0 0 1-12 0q0-2.500 2-4 .5 2 2 2 0-5 2-9.500Z"/>', prim: '<circle cx="12" cy="12" r="8.500"/><path d="M14.800 9A4 4 0 1 0 14.800 15"/>', stat: '<ellipse cx="12" cy="8" rx="9" ry="4"/><path d="M3 8v7q0 4 9 4t9-4V8M8 12v6.500m8-6.500v6.500"/>',
};
IKON.oprim = IKON.prim; IKON.oates = IKON.ates; IKON.stad = IKON.stat; IKON.saha = '<path d="M3 5h18v14H3zM12 5v14M3 9h3v6H3m18-6h-3v6h3"/><circle cx="12" cy="12" r="2.500"/>'; const DUDUK = '<path d="M3 9h11l7-2v4l-4 .5a5.500 5.500 0 1 1-10.500 1.500L3 12Z"/><circle cx="11.500" cy="14.500" r="1.500"/>';
const ADIM = { stad: STAD_ADIM, saha: SAHA_ADIM }; const SIRALI = new Set(['stad', 'saha']);
/** Harcama düğmesinin üstünde yazan etki. */
const etkisi = (t, i) => (HARCA[t].mot ? `Motivasyon +${HARCA[t].mot[i]}` : t === 'oprim' ? `Takım morali +${HARCA.oprim.moral[i]}` : t === 'oates' ? `Baskı +${Math.round(ATES_BASKI * 100)}` : t === 'saha' ? `Çalışma etkisi +%${Math.round(SAHA_ETKI * 100)}, kondisyon +1` : `Baskı +${Math.round(STAD_BASKI[i] * 100)}, kapasite ${STAD_KAP[i + 1].toLocaleString('tr-TR')} kat`);
const BOLUM = [['Taraftar', ['yemek', 'bilet', 'oates']], ['Takım ve tesisler', ['oprim', 'saha', 'stad']]];
const yuzde = (x) => (Math.round(x * 1000) / 10).toLocaleString('tr-TR');
/** Taraftar grupları: her biri kendi basamağında ilerler, kendi pankartını açar; sonda yeni grubun adı yazılır. grup: {l: {a: {ad, p}}, yazi: {a: yazılan ad, pa: yazılan söz}} */
function gruplarHtml(s, { coin, grup }) {
  const k = s.kulup; const { l = {}, yazi = {} } = grup ?? {}; const kurulu = GRUP_HARF.filter((h) => grupSeviyesi(s, k, h)); const yeni = GRUP_HARF.find((h) => !grupSeviyesi(s, k, h));
  const dug = (t, n, ust, etki) => { const e = harcaEngel(s, k, t, n); const az = !e && coin < n; return `<button data-harca="${t}|${n}" id="hr-${t}-${n}"${e || az ? ' disabled' : ''}><small>${ust}</small><b>${say(n)} coin</b><em>${etki}</em>${az ? '<small>Coinin yetmiyor</small>' : ''}</button>`; };
  const alan = (h, id, ad, ornek, v) => `<label for="${id}">${ad}</label><input id="${id}" data-gyazi="${h}" maxlength="24" autocomplete="off" placeholder="${ornek}" value="${esc(v)}">`; const etki = (i) => `Baskı +${yuzde(GRUP_EV[i])}`;
  const kart = (h, no) => {
    const i = grupSeviyesi(s, k, h); const x = l[h] ?? {}; const f = HARCA[`tg${h}`].fiyat; const e = i < f.length ? harcaEngel(s, k, `tg${h}`, f[i]) : 'Grup son basamakta.'; const pe = harcaEngel(s, k, `pk${h}`, HARCA[`pk${h}`].fiyat[0]);
    return `<article class="tr-kart tr-grup"><h3>${esc(x.ad || `${no + 1}. grup`)}</h3>${x.p ? `<p class="tr-pank">“${esc(x.p)}”</p>` : '<p>Henüz pankartı yok.</p>'}<ol class="tr-stat">${GRUP_ADIM.map((a, n) => `<li class="${n < i ? 'var' : n === i ? 'sira' : ''}">${a}</li>`).join('')}</ol>
      ${i < f.length ? `<div class="tr-dug">${dug(`tg${h}`, f[i], GRUP_ADIM[i], etki(i))}</div>` : ''}${e ? `<p class="tr-durum">${e}</p>` : ''}
      <div class="tr-yazi">${alan(`p${h}`, `pk-${h}`, 'Pankart sözü', 'Örnek: Hep beraber!', yazi[`p${h}`] ?? '')}<div class="tr-dug">${dug(`pk${h}`, HARCA[`pk${h}`].fiyat[0], 'Pankart aç', `Motivasyon +${PANKART_MOT}`)}</div>${pe ? `<p class="tr-durum">${pe}</p>` : ''}</div>
      ${grup ? `<div class="tr-yazi tr-ad">${alan(h, `tg-${h}`, 'Grubun adı', 'Grubun yeni adı', yazi[h] ?? x.ad ?? '')}<button data-gad="${h}" id="gad-${h}">Adı değiştir</button></div>` : ''}</article>`;
  };
  const ekle = yeni ? `<article class="tr-kart tr-grup"><h3>Yeni taraftar grubu</h3><p>Adını sen koy. ${kurulu.length ? `${kurulu.length} grubun var, en çok dört grup kurabilirsin.` : 'En çok dört grup kurabilirsin.'}</p><div class="tr-yazi">${alan(yeni, `tg-${yeni}`, 'Grubun adı', 'Örnek: Göz Göz', yazi[yeni] ?? '')}<div class="tr-dug">${dug(`tg${yeni}`, HARCA[`tg${yeni}`].fiyat[0], GRUP_ADIM[0], etki(0))}</div></div></article>` : '';
  return `<h3 class="tr-bas">Taraftar grupları</h3><p class="aciklama">Her grup ayrı güçlenir, günde bir basamak. Gruplar iç sahada baskıyı artırır, deplasmanda ev sahibinin baskısını azaltır; son basamaktaki bir grup deplasmanda baskıyı ${yuzde(GRUP_DEP.reduce((a, b) => a + b, 0))} düşürür. Ad ve pankart maçta tribünde görünür.</p><div class="tr-kartlar">${kurulu.map(kart).join('')}${ekle}</div>`;
}
/** x: {coin, gercek: Garaj bakiyesi mi, uc: 3B var mı, soru, mesaj, kapali: sezon bitti} */
export function tribunEkrani(s, { coin, gercek, uc, soru, mesaj, grup }) {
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
  const kap = stadKapasitesi(s, k); const gelen = seyirciSayisi(KULUPLER[k], tribunDurumu(s, k, evBaskisi(s, k)));
  return `${uc ? `<div class="stat3 tr-sahne"><div class="uc-yer" data-uc="tribun" data-m="${mot}" data-a="${d.ates}"></div><p>${tesisi(KULUPLER[k]).stat.replace(/&/g, '&amp;')}</p></div>` : ''}
    <p class="tr-kap"><b>${say(kap)}</b> kişilik stat. Sıradaki iç saha maçına <b>${say(gelen)}</b> taraftar bekleniyor.</p>
    <div class="tr-olc">${olcer('Taraftar motivasyonu', mot, 100, 'Her maç gününde yavaşça 50’ye döner.')}${olcer('Tribün baskısı', baski, BASKI_TAVAN * 100, 'İç sahada golünü kolaylaştırır, rakibi zorlar.')}</div>
    ${mesaj && mesaj !== 'menu' ? `<p class="bilgi" role="status">${mesaj}</p>` : ''}${onay}<p class="tr-coin">${gercek ? 'Sevap Coin bakiyen' : 'Deneme bakiyen, Sevap Coin’ine dokunmaz'}: <b>${say(coin)}</b></p><p class="aciklama">Tribün ateşleme, prim ve hoca fiyatları kulübünün gücüne ve kadro değerine göre değişir: kadron güçlendikçe artar. Yeni fiyat her maç gününden sonra belli olur.</p>
    ${BOLUM.map(([ad, l]) => `<h3 class="tr-bas">${ad}</h3><div class="tr-kartlar">${l.map(kart).join('')}</div>`).join('')}
    ${gruplarHtml(s, { coin, grup })}
    <h3 class="tr-bas">Özel hocalar</h3><p class="aciklama">Her hoca kendi mevkisindeki oyunculara +${hocaKati(s, k).toLocaleString('tr-TR')} güç verir ve sezon sonuna kadar kalır. Kadrosu zayıf takımda hoca daha etkilidir.</p><ul class="tr-hoca">${SATILAN.filter((t) => Object.hasOwn(HOCA, ORANLI[t] ?? '')).map(hoca).join('')}</ul>`;
}
