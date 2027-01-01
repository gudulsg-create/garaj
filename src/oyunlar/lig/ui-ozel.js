// Garaj Ligi — Antrenman bölümünün altı: bireysel antrenör ve rehabilitasyon (yalnız HTML üretir; düğmeleri ui.js dinler).
import { KULUPLER } from './kadro.js';
import { kadrosu } from './transfer.js';
import { mevkiKod, mevkiGruplari } from './mevki.js';
import { fiyatlari } from './tribun.js';
import { BIREY_GUN, OYUNCU_EN, YARI_HAK, AYNI_ANDA, kisalan, rehabdaki, bireydekiler, bireyTuru, bireyKalan, bireyGucu, bireyHakki, rehabEngel, bireyEngel } from './birey.js';

const yaz = (n) => n.toLocaleString('tr-TR');
const HAC = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6Z" fill="currentColor"/></svg>';
/** Antrenörle çalışacak oyuncu: seçilen uygunsa o, değilse başlayabilecek en güçlü isim. */
function bireySecili(s, oy) { const l = kadrosu(s.kulup); const uygun = (o) => !bireyEngel(s, s.kulup, o.i); return l.find((o) => o.i === oy && !bireydekiler(s, s.kulup).includes(oy)) ?? [...l].sort((a, b) => b.guc - a.guc || a.i - b.i).find(uygun) ?? l[0]; }
/** x: {coin, gercek: Garaj bakiyesi mi, soru, mesaj, oy: seçilen oyuncu, esc} */
export function ozelEkrani(s, { coin, gercek, soru, mesaj, oy, esc }) {
  const k = s.kulup; const O = KULUPLER[k].oyuncular; const D = s.durum[k]; const dug = (t, n, i, ad) => `<button class="ana" data-harca="${t}|${n}|${i}" id="hr-${t}-${i}"${coin < n ? ' disabled' : ''}><b>${yaz(n)} coin</b><small>${coin < n ? 'Coinin yetmiyor' : ad}</small></button>`;
  const b = bireydekiler(s, k); const hak = bireyHakki(s, k); const o = bireySecili(s, oy); const neden = bireyEngel(s, k, o.i); const art = bireyGucu(s, k, o.i);
  const suren = (i) => { const kal = bireyKalan(s, k, i); return `<div class="oz-suren"><b>${esc(O[i].ad)}</b><span>${kal} maç günü sonra +1 güç</span><i role="img" aria-label="${BIREY_GUN} maç gününün ${BIREY_GUN - kal} tanesi bitti">${Array.from({ length: BIREY_GUN }, (_, n) => `<s${n < BIREY_GUN - kal ? ' class="var"' : ''}></s>`).join('')}</i></div>`; };
  const sec = () => `<div class="oz-sec"><label for="oz-oy">Çalışacak oyuncu</label><select id="oz-oy">${mevkiGruplari(kadrosu(k).filter((x) => !b.includes(x.i))).map((g) => `<optgroup label="${g.ad}">${g.l.map((x) => `<option value="${x.i}"${x.i === o.i ? ' selected' : ''}>${esc(x.ad)}, ${mevkiKod(x)}, güç ${x.guc}</option>`).join('')}</optgroup>`).join('')}</select>${neden ? `<p class="tr-durum">${neden}</p>` : dug(bireyTuru(s, k), fiyatlari(s, k, 'birey')[0], o.i, 'Çalışmayı başlat')}</div>${art ? `<p class="aciklama">${esc(o.ad)} bu sezon +${art} güç kazandı.</p>` : ''}`;
  const gelisen = D.map((_, i) => ({ i, n: bireyGucu(s, k, i) })).filter((x) => x.n && !O[x.i].gitti);
  const r = rehabdaki(s, k); const sakat = kadrosu(k).filter((x) => D[x.i].sakat).sort((x, y) => D[y.i].sakat - D[x.i].sakat || y.guc - x.guc);
  const satir = (x) => { const n = D[x.i].sakat; const e = rehabEngel(s, k, x.i); const ks = kisalan(n); return `<li${x.i === r ? ' class="var"' : ''}>${HAC}<span><b>${esc(x.ad)}</b><small>${mevkiKod(x)}, ${n} maç oynayamaz</small>${e ? `<small>${e}</small>` : ''}</span>${e ? '' : dug('rehab', fiyatlari(s, k, 'rehab')[ks - 1], x.i, `${n - ks} maça insin`)}</li>`; };
  const onay = soru?.tur === 'harca' ? `<div class="onay" role="alertdialog" aria-label="Onay"><p>${soru.yazi}</p><div><button class="ana" data-is="onayla" id="onayla">${soru.evet}</button><button data-is="vazgec">Vazgeç</button></div></div>` : '';
  return `<div class="oz">${mesaj && mesaj !== 'menu' ? `<p class="bilgi" role="status">${mesaj}</p>` : ''}${onay}
    <div class="oz-iki"><section><h3 class="tr-bas">Bireysel antrenör</h3><p class="aciklama">Seçtiğin oyuncuyla ${BIREY_GUN} maç günü çalışır. Sonunda oyuncu sezon sonuna kadar +1 güç kazanır. Aynı anda ${AYNI_ANDA} oyuncu çalışabilir. Bir oyuncu en çok ${OYUNCU_EN} kez çalışır.</p>${b.map(suren).join('')}${b.length < AYNI_ANDA ? sec() : ''}
      <p class="oz-hak">Bu yarı sezonda <b>${hak} hakkın</b> kaldı, toplam ${YARI_HAK}.</p>${gelisen.length ? `<p class="oz-hak">Gelişenler: ${gelisen.map((x) => `${esc(O[x.i].ad)} +${x.n}`).join(', ')}</p>` : ''}</section>
    <section><h3 class="tr-bas">Rehabilitasyon</h3><p class="aciklama">Sakat oyuncunun kalan süresini yarıya indirir. Aynı anda tek oyuncuya yapılır.</p>${sakat.length ? `<ul class="oz-sakat">${sakat.map(satir).join('')}</ul>` : '<p class="oz-bos">Sakat oyuncun yok.</p>'}</section></div>
    <p class="tr-coin">${gercek ? 'Sevap Coin bakiyen' : 'Deneme bakiyen, Sevap Coin’ine dokunmaz'}: <b>${yaz(coin)}</b></p><p class="aciklama">Fiyatlar kulübünün gücüne ve kadro değerine göre değişir.</p></div>`;
}
