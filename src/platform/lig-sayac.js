// Garaj — Turnuvalar sayfasındaki büyük Garaj Ligi kartı: 3B logo ve her saniye dönen rakam küpleriyle takım seçimine ve maçlara geri sayım.
import { dinle, onlineMumkun } from './bulut.js';
import { aktifUye } from './online.js';
import { coinVerisi, simdi } from './coin.js';
import { simge3 } from './simge-uc.js';
import { ligSayaci, parcala } from './lig-sayac-mantik.js';

const BIRIM = ['gün', 'saat', 'dakika', 'saniye']; let sezonlar; // son okunan kayıt durur, sayfaya dönünce kart boş açılmaz
const tarih = (z) => new Date(z).toLocaleString('tr-TR', { timeZone: 'Europe/Istanbul', day: 'numeric', month: 'long', weekday: 'long', hour: '2-digit', minute: '2-digit' });
const hane = (r) => `<span class="ls-kup" data-r="${r}"><i>${r}</i><i>${r}</i></span>`;
/** Saniyede bir dönen rakam küpleri; Turnuvalar sayfasındaki öteki kartlar da kullanır. */
export const rakamHtml = (hedef, an) => `<div class="ls-rakam" data-hedef="${hedef}" aria-hidden="true">${parcala(hedef - an).map((r, j) => `<span class="ls-birim"><span class="ls-ikili">${[...r].map(hane).join('')}</span><em>${BIRIM[j]}</em></span>`).join('')}</div>`;
export function rakamTazele(kok, an) {
  for (const r of kok.querySelectorAll('.ls-rakam')) {
    const yeni = parcala(r.dataset.hedef - an).join(''); r.querySelectorAll('.ls-kup').forEach((e, i) => { if (e.dataset.r === yeni[i]) return; e.children[0].textContent = e.dataset.r; e.children[1].textContent = yeni[i]; e.dataset.r = yeni[i]; e.classList.remove('don'); void e.offsetWidth; e.classList.add('don'); });
  }
}
/** İlk geri sayım küplerle, sonraki tek satır yazıyla durur. */
const sayacHtml = (x, i, an) => (i ? `<p class="ls-sonra">${x.ad.replace(/[ae]$/, '')}: ${tarih(x.hedef)}</p>` : `<div class="ls-sayac ilk"><p><b>${x.ad} kalan süre</b><small>${tarih(x.hedef)}</small></p>${rakamHtml(x.hedef, an)}</div>`);

export const ligSayacYeri = () => (onlineMumkun() ? '<section class="ls-yer" aria-label="Garaj Ligi"></section>' : '');
/** Kartı kurar; dönen işlev kapatır. Logo için sayfanın simgeCanlandir çağrısından önce kurulmalıdır. */
export function ligSayacKur(kok) {
  const u = aktifUye(); let kapat = null; let bitti = false; let son = '';
  kok.innerHTML = `<a class="ls-kart" href="${u ? '#lig' : '#giris'}"><div class="ls-ust">${simge3('lig')}<div><h3>Garaj Ligi</h3><p class="ls-yazi"></p></div></div><div class="ls-sayaclar"></div><span class="ls-dugme"></span></a>`;
  const kart = kok.firstElementChild; const yaz = (s, y) => { kart.querySelector(s).textContent = y; };
  function ciz() {
    const an = simdi(); const d = coinVerisi();
    const x = u && sezonlar !== undefined ? ligSayaci(sezonlar, an, d.ligKatilim, u.id) : { durum: 'kapali', yazi: 'Süper Lig’den bir kulüp seç, kadronu kur. Her akşam 20.30’da maçın var.', dugme: u ? 'Ligi aç' : 'Giriş yap', sayac: [], son: false };
    const k = JSON.stringify(x); if (k !== son) { son = k; kart.dataset.durum = x.durum; kart.classList.toggle('son', x.son); yaz('.ls-yazi', x.yazi); yaz('.ls-dugme', x.dugme); kart.querySelector('.ls-sayaclar').innerHTML = x.sayac.map((y, i) => sayacHtml(y, i, an)).join(''); return; }
    rakamTazele(kart, an);
  }
  ciz(); const saat = setInterval(() => { if (!document.hidden) ciz(); }, 1000);
  if (u) dinle('lig/sezon', (v) => { sezonlar = v ?? null; if (!bitti) ciz(); }, () => {}).then((f) => { if (bitti) f(); else kapat = f; }).catch(() => {});
  return () => { bitti = true; clearInterval(saat); kapat?.(); };
}
