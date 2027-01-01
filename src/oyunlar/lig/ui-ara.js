// Garaj Ligi — Transfer / Oyuncu ara ekranı (yalnız HTML üretir; süzgeçleri ui.js dinler).
import { KULUPLER, LIG_N, SERBEST } from './kadro.js';
import { ARA_ILK, SAYFA, SIRA, HAT, MEVKI_SEC, oyuncuAra, suzgecVar } from './ara.js';
import { transferHakki } from './transfer.js';

const YAS = [16, 18, 19, 20, 21, 22, 23, 24, 25, 26, 28, 30, 32, 34, 36, 40]; const DEGER = [0.5, 1, 2, 3, 5, 8, 12, 20, 30, 50, 80]; const GUC = [65, 70, 73, 75, 78, 80, 82, 85, 88];
const sec = (ad, id, ic) => `<label for="ar-${id}"><span>${ad}</span><select id="ar-${id}" data-ara="${id}">${ic}</select></label>`; const secenek = (v, ad, on) => `<option value="${v}"${on ? ' selected' : ''}>${ad}</option>`;
const sayilar = (l, deg, bos, ek) => secenek('', bos, deg === null) + [...new Set(deg === null ? l : [...l, deg])].sort((a, b) => a - b).map((x) => secenek(x, `${x.toLocaleString('tr-TR')}${ek}`, x === deg)).join('');

/** Yalnız sonuç bölümü: süzgeç değişince bu yenilenir, yazı kutusu elden gitmez. */
export function araSonuc(s, f, n, { esc, satir }) {
  const { l, genel } = oyuncuAra(s, f); if (!l.length && f.alinir && transferHakki(s, s.kulup) < 1) return '<p class="ar-yok" role="status"><b>Transfer hakkın doldu.</b> Bütün oyuncuları görmek için “Yalnız alabileceklerim” işaretini kaldır.</p>'; if (!l.length) return `<p class="ar-yok" role="status"><b>Uygun oyuncu bulunamadı.</b> Süzgeçlerden birini gevşet.${f.ad.trim() ? ` Aradığın: ${esc(f.ad.trim())}` : ''}</p>`;
  return `<p class="ar-say" role="status"><b>${l.length.toLocaleString('tr-TR')} oyuncu</b>${genel ? ' Avrupa kulüplerinde ayrıntılı mevki bilinmiyor; genel mevkisi uyanlar altta.' : ''}</p>${l.slice(0, n).map((x) => satir(x.k, KULUPLER[x.k].oyuncular[x.i])).join('')}${l.length > n ? `<button data-is="aradaha" id="ar-daha">${Math.min(SAYFA, l.length - n)} oyuncu daha göster</button>` : ''}`;
}
export function araEkrani(s, f, n, y) {
  const kulup = (a, b) => KULUPLER.map((x, i) => ({ x, i })).slice(a, b).filter(({ i }) => i !== s.kulup).sort((p, q) => p.x.ad.localeCompare(q.x.ad, 'tr')).map(({ x, i }) => secenek(i, x.ad, f.kulup === String(i))).join('');
  const mevki = `${secenek('', 'Farketmez', !f.mevki)}<optgroup label="Hat">${Object.entries(HAT).map(([v, h]) => secenek(v, h.ad, f.mevki === v)).join('')}</optgroup><optgroup label="Mevki">${MEVKI_SEC.map(([v, ad]) => secenek(v, ad, f.mevki === v)).join('')}</optgroup>`;
  return `<h3>Oyuncu ara</h3><form class="ara" role="search" onsubmit="return false"><label class="ar-tam" for="ar-ad"><span>Oyuncu ya da kulüp adı</span><input id="ar-ad" data-ara="ad" type="search" autocomplete="off" enterkeyhint="search" maxlength="40" value="${y.esc(f.ad)}"></label>
    ${sec('Mevki', 'mevki', mevki)}${sec('Kulüp', 'kulup', `${secenek('', 'Hepsi', f.kulup === '')}${secenek('lig', 'Süper Lig’in hepsi', f.kulup === 'lig')}${secenek('avrupa', 'Avrupa’nın hepsi', f.kulup === 'avrupa')}<optgroup label="Süper Lig">${kulup(0, LIG_N)}</optgroup><optgroup label="Avrupa">${kulup(LIG_N, SERBEST)}</optgroup>`)}
    ${sec('Yaş, en az', 'yasA', sayilar(YAS, f.yasA, 'Farketmez', ''))}${sec('Yaş, en çok', 'yasU', sayilar(YAS, f.yasU, 'Farketmez', ''))}
    ${sec('Piyasa değeri, en az', 'degA', sayilar(DEGER, f.degA, 'Farketmez', ' Mn €'))}${sec('Piyasa değeri, en çok', 'degU', sayilar(DEGER, f.degU, 'Farketmez', ' Mn €'))}
    ${sec('Güç, en az', 'guc', sayilar(GUC, f.guc, 'Farketmez', ''))}${sec('Sıralama', 'sira', Object.entries(SIRA).map(([v, ad]) => secenek(v, ad, f.sira === v)).join(''))}
    <label class="ar-tam ar-ek" for="ar-alinir"><input id="ar-alinir" data-ara="alinir" type="checkbox"${f.alinir ? ' checked' : ''}><span>Yalnız alabileceklerim</span></label><button type="button" class="ar-tam" data-is="arasil" id="ar-sil"${suzgecVar(f) ? '' : ' hidden'}>Süzgeçleri temizle</button></form><div id="ar-sonuc">${araSonuc(s, f, n, y)}</div>`;
}
/** Ekrandan gelen değeri süzgece çevirir. */
export const suzgecYaz = (f, ad, e) => ({ ...f, [ad]: ad === 'alinir' ? e.checked : ['yasA', 'yasU', 'degA', 'degU', 'guc'].includes(ad) ? (e.value === '' ? null : Number(e.value)) : ad in ARA_ILK ? e.value : undefined });
