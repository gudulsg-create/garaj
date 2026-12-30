// Garaj Ligi — lig.js'in girişi. Ana sayfadaki çerçevenin içinde çalışır; köprü (window.parent.garajLig) varsa canlı grup sezonu açılır.
// Çerçeve "odul" için açıldıysa ekran kurulmaz, yalnız oynanan maçların coin ödülleri yazılır (src/platform/lig-odul.js).
import { kurOyun } from './ui.js';
import { canliKur, macOdulYatir } from './canli.js';
import { formYukle } from './form.js';

if (document.documentElement.dataset.is === 'odul') { const O = window.parent.garajLigOdul; macOdulYatir(O).then(O.tamam, O.olmadi); } else {
  const G = window.parent?.garajLig ?? null; const ortam = G ? canliKur(G) : null; if (!G) fetch('data/lig-form.json').then((r) => r.json()).then(formYukle).catch(() => {}); // tek başına oyunda en yeni form
  kurOyun(document.getElementById('app'), { ortam });
  if (ortam) window.addEventListener('pagehide', () => ortam.kapat());
}
