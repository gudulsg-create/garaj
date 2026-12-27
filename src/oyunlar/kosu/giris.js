// Kaçak Puf — sahne açılışı: gerçekçi sokak hazırlanırken bekletir; dosyalar inmez, uzar ya da telefon kaldırmazsa eski sahneye geçer.
import { kacakSahne } from '../atari/kacak-uc.js';
import { kosuSahne } from './sahne.js';

/** alan: oyun alanı, c: üstteki dokunmatik tuval, ben: {yuz, ayar}. → {ciz, hazir (söz), hazirMi, duz: 3B hiç yok mu, kapat} */
export function kosuKur(alan, c, ben, { yeni = kosuSahne, eski = kacakSahne, sure = 12000 } = {}) {
  const t = document.createElement('canvas'); t.className = 'ks-tuval'; t.setAttribute('aria-hidden', 'true'); alan.insertBefore(t, c); alan.classList.add('ks-yuk'); let sahne = null; let hazir = false; let kapali = false; let bitti = false; let sayac;
  const ac = (x) => { sahne = x; hazir = true; alan.classList.remove('ks-yuk'); }; 
  const don = () => { if (bitti) return; bitti = true; t.remove(); if (!kapali) ac(eski(c, ben.yuz)); };
  const soz = new Promise((tamam) => {
    const son = () => { clearTimeout(sayac); don(); tamam(); }; sayac = setTimeout(son, sure);
    (async () => yeni(t, ben))().then((x) => { if (bitti || kapali) { x?.kapat(); tamam(); return; } if (!x) { son(); return; } bitti = true; clearTimeout(sayac); alan.classList.add('ks-yeni'); ac(x); tamam(); }).catch(son);
  });
  return { ciz: (...x) => { sahne?.ciz(...x); }, hazir: soz, hazirMi: () => hazir, duz: () => hazir && !sahne, kapat: () => { kapali = true; clearTimeout(sayac); sahne?.kapat(); sahne = null; t.remove(); } };
}
