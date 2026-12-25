// Garaj Ligi — lig.js'in girişi. Ana sayfadaki çerçevenin içinde çalışır; köprü (window.parent.garajLig) varsa canlı grup sezonu açılır.
import { kurOyun } from './ui.js';
import { canliKur } from './canli.js';

const G = window.parent?.garajLig ?? null; const ortam = G ? canliKur(G) : null;
kurOyun(document.getElementById('app'), { ortam });
if (ortam) window.addEventListener('pagehide', () => ortam.kapat());
