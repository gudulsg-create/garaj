// Garaj Ligi — Fikstür sayfası: haftanın bütün maçları ve seçilen kulübün bütün sezonu, lig ve Avrupa maçları oynanacakları sırayla.
import { KULUPLER, LIG_N } from './kadro.js';
import { KUPA, geceAdi } from './kupa.js';
import { takvim, bekleyen, haftaMaclari } from './takvim.js';
import { tesisi } from './tesis.js';
import { FIKSTUR } from './sezon.js';
import { takimAc } from './ui-takim.js';

const HARF = { 1: 'G', 0: 'B', '-1': 'M' };
export function fiksturEkrani(s, k, { arma, esc, stat3, statSatir, tarih }) {
  const l = takvim(s, k); const sirada = l.find((x) => !x.skor); const ev = (x) => x.e === k;
  const satir = (x) => {
    const r = ev(x) ? x.d : x.e; const f = x.skor && Math.sign((x.skor[0] - x.skor[1]) * (ev(x) ? 1 : -1) || (x.pen ? (x.pen[0] - x.pen[1]) * (ev(x) ? 1 : -1) : 0)); const t = tarih(x.gun); const final = x.kupa && geceAdi(x.kupa, x.gece) === 'Final';
    return `<li class="${x.kupa ? 'kupali' : ''} ${x === sirada ? 'sira' : ''}"><time>${t ? `<b>${t}</b>` : ''}<span>${x.kupa ? KUPA[x.kupa].ad : `${x.hafta + 1}. hafta`}</span></time>${arma(r, 'orta')}<div>${takimAc(r, `<b>${esc(KULUPLER[r].ad)}</b>`)}<small>${x.kupa ? `${geceAdi(x.kupa, x.gece)}, ` : ''}${final ? 'tarafsız saha' : ev(x) ? 'iç saha' : `deplasman, ${esc(tesisi(KULUPLER[r]).stat)}`}</small></div>${x.skor ? `<strong class="frmler">${x.skor[0]}-${x.skor[1]}<i class="${HARF[f]}">${HARF[f]}</i>${x.pen ? `<small>pen. ${x.pen.join('-')}</small>` : ''}</strong>` : x === sirada ? '<em>Sırada</em>' : ''}</li>`;
  };
  const b = bekleyen(s, k); const son = [...l.map((x) => ({ gun: x.gun, h: satir(x) })), ...b.map((x) => ({ gun: x.gun, h: `<li class="kupali belirsiz"><time>${tarih(x.gun) ? `<b>${tarih(x.gun)}</b>` : ''}<span>${KUPA[x.kupa].ad}</span></time><i></i><div><b>${geceAdi(x.kupa, x.gece)}</b><small>Kulüp çıkarsa rakibi burada görünür</small></div></li>` }))].sort((x, y) => x.gun - y.gun);
  return `<h2>Fikstür</h2><label class="secici" for="fx-kulup">Kulüp</label><select id="fx-kulup">${KULUPLER.slice(0, LIG_N).map((x, i) => ({ x, i })).sort((x, y) => x.x.ad.localeCompare(y.x.ad, 'tr')).map(({ x, i }) => `<option value="${i}" ${i === k ? 'selected' : ''}>${x.ad}${i === s.kulup ? ' (senin)' : ''}</option>`).join('')}</select>
    ${sirada ? `<div class="fx-sira"><h3>Sıradaki maç: ${esc(KULUPLER[sirada.e].ad)} - ${esc(KULUPLER[sirada.d].ad)}</h3>${stat3(sirada)}${statSatir(sirada.e)}</div>` : ''}
    <ol class="fikstur">${son.map((x) => x.h).join('')}</ol><p class="aciklama">Lig ve Avrupa lig aşaması eşleşmeleri gerçek 2026-27 fikstüründendir (TFF ve UEFA programı). Sonuçlar bu oyunundur. Avrupa’da eleme eşleşmeleri oyundaki tabloya göre belirlenir.</p>`;
}
/** Haftanın bütün Süper Lig maçları. h: hafta, 0'dan; boşsa son oynanan hafta. */
export function haftaEkrani(s, h0, { arma, esc, tarih, menAd }) {
  const son = FIKSTUR.length - 1; const h = Math.max(0, Math.min(son, h0 ?? s.hafta - 1)); const { gun, l } = haftaMaclari(s, h); const t = tarih(gun); const yon = (n, ad, d) => `<button data-fxh="${n}" id="fxh-${d}" aria-label="${ad}" ${n < 0 || n > son ? 'disabled' : ''}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d === 'geri' ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'}"/></svg></button>`;
  const takim = (k) => takimAc(k, `${arma(k, 'orta')}<b>${esc(KULUPLER[k].ad)}</b>${menAd(k) ? `<small>${esc(menAd(k))}</small>` : ''}`); const oynandi = l.every((m) => m.skor);
  return `<div class="hf-bas">${yon(h - 1, 'Önceki hafta', 'geri')}<div aria-live="polite"><h2>${h + 1}. hafta</h2><p>${[t, oynandi ? 'Bütün sonuçlar' : h === s.hafta ? 'Sıradaki hafta' : 'Oynanmadı'].filter(Boolean).join(', ')}</p></div>${yon(h + 1, 'Sonraki hafta', 'ileri')}</div>
    <ol class="hf-mac">${l.map((m) => `<li${m.e === s.kulup || m.d === s.kulup ? ' class="ben"' : ''}>${takim(m.e)}${m.skor ? `<strong class="skor-k">${m.skor[0]} - ${m.skor[1]}</strong>` : '<strong>20.30</strong>'}${takim(m.d)}</li>`).join('')}</ol><p class="aciklama">Eşleşmeler gerçek 2026-27 fikstüründendir, sonuçlar bu oyunundur.</p>`;
}
