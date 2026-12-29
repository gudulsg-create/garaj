// Garaj Ligi — Fikstür sayfası: haftanın bütün maçları ve seçilen kulübün bütün sezonu, lig ve Avrupa maçları oynanacakları sırayla.
import { KULUPLER, LIG_N } from './kadro.js';
import { KUPALAR, geceAdi } from './kupa.js';
import { takvim, bekleyen, haftaMaclari } from './takvim.js';
import { tesisi } from './tesis.js';
import { FIKSTUR, ozetAdi } from './sezon.js';
import { takimAc } from './ui-takim.js';

const OK = '<svg class="fx-ok" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9l7 7 7-7"/></svg>';
const TOP = '<svg class="mo-top" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="m12 7 4.800 3.500-1.800 5.600H9l-1.800-5.600Z"/></svg>';
const SIMGE = { gol: TOP, penalti: TOP, sari: '<i class="mo-kart"></i>', ikinci: '<i class="mo-kart k"></i>', kirmizi: '<i class="mo-kart k"></i>', sakat: '<i class="mo-sakat"></i>' };
const DEGIS = '<svg class="mo-deg" viewBox="0 0 24 24" aria-hidden="true"><path class="g" d="M8 20V5M3.500 9.500 8 5l4.500 4.500"/><path class="c" d="M16 4v15m-4.500-4.500L16 19l4.500-4.500"/></svg>';
/** Oynanmış maçın özeti: golleri, kartları, sakatları ve değişiklikleri, iki takım iki yanda. */
function macOzeti(s, m, { esc, oranli }) {
  const z = s.ozet[ozetAdi(m)]; const sk = [0, 0]; const dk_ = (n) => `${n > 90 ? `90+${n - 90}` : n}’`; const ad = (t, i) => esc(KULUPLER[t ? m.d : m.e].oyuncular[i]?.ad ?? '');
  const satir = ([dk, t, tur, i, j, n]) => { const gol = tur === 'gol' || tur === 'penalti'; if (gol) sk[t]++; const not = { gol: [n ? { frikik: 'Frikikten', korner: 'Kornerden' }[n] : '', j === null ? '' : `${n ? 'asist' : 'Asist'}: ${ad(t, j)}`].filter(Boolean).join(', '), penalti: 'Penaltı', sari: 'Sarı kart', ikinci: 'İkinci sarıdan kırmızı', kirmizi: 'Kırmızı kart', sakat: 'Sakatlandı' }[tur]; return `<li class="t${t} ${tur}"><span class="mo-dk"><time>${dk_(dk)}</time>${gol ? `<em>${sk[0]}-${sk[1]}</em>` : ''}</span><div>${SIMGE[tur]}<p><b>${ad(t, i)}</b>${not ? `<small>${not}</small>` : ''}</p></div></li>`; };
  const olay = z.o.filter((x) => x[2] !== 'degis'); const deg = z.o.filter((x) => x[2] === 'degis'); const degL = (t) => `<ul class="t${t}">${deg.filter((x) => x[1] === t).map(([n, , , i, j]) => `<li><b>${ad(t, i)}</b><small>${dk_(n)} çıkan: ${ad(t, j)}</small></li>`).join('')}</ul>`;
  return `<div class="mo" id="mo-${ozetAdi(m)}">${olay.length ? `<ol>${olay.map(satir).join('')}</ol>` : '<p class="mo-bos">Golsüz ve kartsız geçti.</p>'}<div class="istler">${oranli('Topa sahip olma', z.topa, 100 - z.topa, '%')}${oranli('Şut', ...z.sut)}${oranli('İsabetli şut', ...z.isabet)}</div>${deg.length ? `<h4>${DEGIS}Oyuna girenler</h4><div class="mo-giren">${degL(0)}${degL(1)}</div>` : ''}</div>`;
}
/** Maç satırı: özeti varsa bütün satır onu açan düğmedir. */
const macDugme = (s, m, acik, ic, y) => { const a = ozetAdi(m); if (!m.skor || !s.ozet?.[a]) return null; return `<button class="mac-ac" data-fxm="${a}" id="fxm-${a}" aria-expanded="${acik === a}"${acik === a ? ` aria-controls="mo-${a}"` : ''}>${ic}</button>${acik === a ? macOzeti(s, m, y) : ''}`; };

const HARF = { 1: 'G', 0: 'B', '-1': 'M' };
export function fiksturEkrani(s, k, y) {
  const { arma, esc, stat3, statSatir, tarih, acik } = y;
  const l = takvim(s, k); const sirada = l.find((x) => !x.skor); const ev = (x) => x.e === k;
  const satir = (x) => {
    const r = ev(x) ? x.d : x.e; const f = x.skor && Math.sign((x.skor[0] - x.skor[1]) * (ev(x) ? 1 : -1) || (x.pen ? (x.pen[0] - x.pen[1]) * (ev(x) ? 1 : -1) : 0)); const t = tarih(x.gun); const final = x.kupa && geceAdi(x.kupa, x.gece) === 'Final';
    const satirIc = (kulupAd, ok) => `<time>${t ? `<b>${t}</b>` : ''}<span>${x.kupa ? KUPALAR[x.kupa].ad : `${x.hafta + 1}. hafta`}</span></time>${arma(r, 'orta')}<div>${kulupAd}<small>${x.kupa ? `${geceAdi(x.kupa, x.gece)}, ` : ''}${final ? 'tarafsız saha' : ev(x) ? 'iç saha' : `deplasman, ${esc(tesisi(KULUPLER[r]).stat)}`}</small></div>${x.skor ? `<strong class="frmler">${x.skor[0]}-${x.skor[1]}<i class="${HARF[f]}">${HARF[f]}</i>${x.pen ? `<small>pen. ${x.pen.join('-')}</small>` : ''}${ok}</strong>` : x === sirada ? '<em>Sırada</em>' : ''}`; const isim = `<b>${esc(KULUPLER[r].ad)}</b>`;
    return `<li class="${x.kupa ? 'kupali' : ''} ${x === sirada ? 'sira' : ''}">${macDugme(s, x, acik, satirIc(isim, OK), y) ?? satirIc(takimAc(r, isim), '')}</li>`;
  };
  const b = bekleyen(s, k); const son = [...l.map((x) => ({ gun: x.gun, h: satir(x) })), ...b.map((x) => ({ gun: x.gun, h: `<li class="kupali belirsiz"><time>${tarih(x.gun) ? `<b>${tarih(x.gun)}</b>` : ''}<span>${KUPALAR[x.kupa].ad}</span></time><i></i><div><b>${geceAdi(x.kupa, x.gece)}</b><small>${x.kupa === 'tk' && x.gece === 1 && !s.tk.on.includes(k) ? 'Kura ön elemeden sonra çekilir' : 'Kulüp çıkarsa rakibi burada görünür'}</small></div></li>` }))].sort((x, y) => x.gun - y.gun);
  return `<h2>Fikstür</h2><label class="secici" for="fx-kulup">Kulüp</label><select id="fx-kulup">${KULUPLER.slice(0, LIG_N).map((x, i) => ({ x, i })).sort((x, y) => x.x.ad.localeCompare(y.x.ad, 'tr')).map(({ x, i }) => `<option value="${i}" ${i === k ? 'selected' : ''}>${x.ad}${i === s.kulup ? ' (senin)' : ''}</option>`).join('')}</select>
    ${sirada ? `<div class="fx-sira"><h3>Sıradaki maç: ${esc(KULUPLER[sirada.e].ad)} - ${esc(KULUPLER[sirada.d].ad)}</h3>${stat3(sirada)}${statSatir(sirada.e)}</div>` : ''}
    <ol class="fikstur">${son.map((x) => x.h).join('')}</ol><p class="aciklama">Lig ve Avrupa lig aşaması eşleşmeleri gerçek 2026-27 fikstüründendir (TFF ve UEFA programı). Sonuçlar bu oyunundur. Avrupa’da eleme eşleşmeleri oyundaki tabloya göre belirlenir, Türkiye Kupası’nın kuraları oyunda çekilir.</p>`;
}
/** Haftanın bütün Süper Lig maçları. h: hafta, 0'dan; boşsa son oynanan hafta. */
export function haftaEkrani(s, h0, y) {
  const { arma, esc, tarih, menAd, acik } = y;
  const son = FIKSTUR.length - 1; const h = Math.max(0, Math.min(son, h0 ?? s.hafta - 1)); const { gun, l } = haftaMaclari(s, h); const t = tarih(gun); const yon = (n, ad, d) => `<button data-fxh="${n}" id="fxh-${d}" aria-label="${ad}" ${n < 0 || n > son ? 'disabled' : ''}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d === 'geri' ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'}"/></svg></button>`;
  const kim = (k) => `${arma(k, 'orta')}<b>${esc(KULUPLER[k].ad)}</b>${menAd(k) ? `<small>${esc(menAd(k))}</small>` : ''}`; const skor = (m) => (m.skor ? `<strong class="skor-k">${m.skor[0]} - ${m.skor[1]}</strong>` : '<strong>20.30</strong>'); const oynandi = l.every((m) => m.skor);
  return `<div class="hf-bas">${yon(h - 1, 'Önceki hafta', 'geri')}<div aria-live="polite"><h2>${h + 1}. hafta</h2><p>${[t, oynandi ? 'Bütün sonuçlar' : h === s.hafta ? 'Sıradaki hafta' : 'Oynanmadı'].filter(Boolean).join(', ')}</p></div>${yon(h + 1, 'Sonraki hafta', 'ileri')}</div>
    <ol class="hf-mac">${l.map((m) => `<li${m.e === s.kulup || m.d === s.kulup ? ' class="ben"' : ''}>${macDugme(s, { ...m, hafta: h }, acik, `<span>${kim(m.e)}</span><span class="hf-orta">${skor(m)}<small>Özet ${OK}</small></span><span>${kim(m.d)}</span>`, y) ?? `${takimAc(m.e, kim(m.e))}${skor(m)}${takimAc(m.d, kim(m.d))}`}</li>`).join('')}</ol><p class="aciklama">Eşleşmeler gerçek 2026-27 fikstüründendir, sonuçlar bu oyunundur.</p>`;
}
