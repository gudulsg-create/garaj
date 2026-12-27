// Garaj — sabit duyurunun ana sayfadaki şeridi. Yazılar duyuru-mantik.js'te.
import { sabitDuyuru } from './duyuru-mantik.js';
import { simdi } from './coin.js';
import { simge3, simgeBas } from './simge-uc.js';

const IGNE = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M15.500 2.500l6 6-1.500 1.500-1-.3-4 4 .3 3.800-1.500 1.500-4-4L4.500 20.300l-.8-.8L9 14.200l-4-4 1.500-1.500 3.800.3 4-4-.3-1z"/></svg>';
/** yer: boş kutu. Duyuru yokken gizli durur. Dönen işlev kapatır. */
export function duyuruKur(yer) {
  let son = null; const bak = () => {
    const d = sabitDuyuru(simdi()); const h = d ? `<a class="ev-duyuru" href="${d.href}" aria-label="Sabit duyuru: ${d.baslik}. ${d.alt}">${simge3(d.simge)}<span><b>${d.baslik}</b><small>${d.alt}</small></span>${IGNE}</a>` : '';
    if (h === son) return; son = h; yer.hidden = !d; yer.innerHTML = h; if (d) simgeBas([yer.querySelector('.s3')]);
  };
  bak(); const saat = setInterval(bak, 5000); return () => clearInterval(saat);
}
