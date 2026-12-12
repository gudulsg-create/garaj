// Garaj — ana sayfa ve oyunlar arası yönlendirme (#kapis, #soyleme ...).
import { OYUNLAR, YAKINDA } from './oyunlar.js';

const $app = document.getElementById('app');
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// Claude yeteneği (claude.ai görünümünde); GitHub Pages'te null olur.
const sample = new Promise((r) => r(window.claude?.use?.('sample'))).catch(() => null);
let temizle = null;

function anaSayfa() {
  $app.innerHTML = `<section class="karsilama"><h2>Bugün ne oynuyoruz?</h2><p>Tek ekran, tüm grup. Bir oyun seç, telefonu ya da laptopu ortaya koy.</p></section>
  <div class="vitrin">
    ${OYUNLAR.map((o) => `<a class="kart oyunkart" href="#${o.id}"><div class="resim">${o.resim}</div><h3>${esc(o.ad)}</h3><p>${esc(o.aciklama)}</p><span class="rozet">${esc(o.oyuncu)}</span></a>`).join('')}
    ${YAKINDA.map((y) => `<div class="kart oyunkart yakinda"><h3>${esc(y.ad)}</h3><p>${esc(y.aciklama)}</p><span class="rozet">Yakında</span></div>`).join('')}
  </div>`;
}

function yonlendir() {
  if (temizle) { try { temizle(); } catch { /* yok say */ } temizle = null; }
  const id = location.hash.replace(/^#/, '');
  const oyun = OYUNLAR.find((o) => o.id === id);
  document.title = oyun ? `${oyun.ad} · Garaj` : 'Garaj';
  if (!oyun) { anaSayfa(); return; }
  $app.innerHTML = '';
  const kok = document.createElement('div');
  $app.appendChild(kok);
  temizle = oyun.baslat(kok, { sample, anaSayfa: () => { location.hash = ''; } }) || null;
  window.scrollTo(0, 0);
}

window.addEventListener('hashchange', yonlendir);
yonlendir();

// Ana ekrana eklenen uygulama için çevrimdışı önbellek (yalnızca https sitede; artifact içinde sessizce atlanır).
if ('serviceWorker' in navigator && location.protocol === 'https:' && location.hostname.endsWith('github.io')) {
  navigator.serviceWorker.register('sw.js').catch(() => { /* desteklenmiyor */ });
}
