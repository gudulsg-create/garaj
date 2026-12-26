// Garaj — odadaki kişilerin kartı: alttan açılır, sekme değişmez. Tek kişi: ne yaptığı ve tek düğme; liste: online olan herkes.
import { avatarHtml } from './online.js';
import { kisiDugmesi } from './garajda-mantik.js';
import { meydanKur } from './davet.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
/** kisiler(): güncel online listesi; id: seçili kişi ya da null (liste). Kart kapanınca kendini siler. */
export function kisiKarti(kisiler, ben, id = null) {
  const k = document.createElement('dialog'); k.className = 'alt-kart'; let secili = id; const kapat = () => k.close();
  const ciz = () => {
    const x = secili && kisiler().find((y) => y.id === secili); const d = x && kisiDugmesi(x, ben); k.setAttribute('aria-label', x ? x.ad : 'Kim online');
    k.innerHTML = `<button type="button" class="ak-kapat" data-kapat aria-label="Kapat">×</button>${x ? `<div class="ak-kisi">${avatarHtml(x.id, x.ad, 'buyuk')}<h3>${esc(x.ad)}</h3><p><i class="nokta acik"></i>${esc(x.uzun)}</p></div>${d ? `<a class="dugme ana" href="${d.href}">${d.yazi}</a>` : ''}`
      : `<h3>Kim online?</h3><ul>${kisiler().map((y) => `<li><button type="button" data-k="${esc(y.id)}">${avatarHtml(y.id, y.ad)}<span><b>${esc(y.ad)}${y.id === ben ? ' (sen)' : ''}</b><small>${esc(y.uzun)}</small></span></button></li>`).join('')}</ul>`}`;
  };
  k.addEventListener('click', (e) => {
    if (e.target === k || e.target.closest('[data-kapat]')) { kapat(); return; } const b = e.target.closest('[data-k]'); if (b) { secili = b.dataset.k; ciz(); return; }
    if (e.target.closest('a.ana')) { const d = kisiDugmesi(kisiler().find((y) => y.id === secili) ?? { id: ben }, ben); if (d?.cagir) meydanKur(null, [d.cagir]); kapat(); }
  });
  window.addEventListener('hashchange', kapat); k.addEventListener('close', () => { window.removeEventListener('hashchange', kapat); k.remove(); }); ciz(); document.body.append(k); k.showModal(); return kapat;
}
