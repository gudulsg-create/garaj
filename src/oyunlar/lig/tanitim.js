// Garaj Ligi — tanıtım filmi. Dosyalar sitede ayrı durur (tanitim/), film ancak oynata basılınca iner.
export const TANITIM = { film: 'tanitim/garaj-ligi.mp4', kapak: 'tanitim/garaj-ligi.jpg' };
export const tanitimHtml = () => `<figure class="tanitim"><video controls playsinline preload="none" width="720" height="1280" poster="${TANITIM.kapak}" src="${TANITIM.film}" aria-label="Garaj Ligi tanıtım filmi"></video></figure>`;
/** Film oynarken ekran yeniden çizilmez; çizilirse film baştan başlar. */
export const filmOynuyor = (kok) => { const v = kok.querySelector('.tanitim video'); return !!v && !v.paused && !v.ended; };
