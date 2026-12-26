// Garaj — masadan çıkış penceresi: masayı kapat, açık bırak ya da masada kal.
import { sonraSorulur } from './masa-cikis-mantik.js';
import { simge3, simgeCanlandir } from './simge-uc.js';

/** soru(): o anki soru ya da null (masa-cikis-mantik.js). uygula(soru): masayı kapatır, olmazsa hata verir. → masa ekranı kapanırken çağrılacak işlev. */
export function masaCikisi(soru, uygula) {
  let acik = null; let karar = false; const yer = location.hash;
  function sor(q, git) {
    acik?.close(); const cikti = git === null; const k = document.createElement('dialog'); k.className = 'mc'; k.setAttribute('aria-labelledby', 'mc-b'); let kapatSimge = null;
    k.innerHTML = `${simge3('masakapat', '', 'surekli')}<h3 id="mc-b">${q.baslik}</h3><p>${q.yazi}</p><button class="ana" data-c="kapat">${q.tus}</button><button data-c="kalsin">${q.kalsin}</button><button class="kucuk" data-c="don">${cikti ? 'Masaya dön' : 'Masada kal'}</button><p class="hata" role="alert"></p>`;
    k.addEventListener('close', () => { kapatSimge?.(); k.remove(); if (acik === k) acik = null; });
    k.addEventListener('click', async (e) => {
      if (e.target === k) { k.close(); return; } const is = e.target.closest('[data-c]')?.dataset.c; if (!is) return;
      if (is === 'don') { k.close(); if (cikti) location.hash = yer; return; } if (is === 'kalsin') { karar = true; k.close(); if (!cikti) location.hash = git; return; }
      const tuslar = k.querySelectorAll('button'); tuslar.forEach((b) => { b.disabled = true; }); try { await uygula(q); karar = true; k.close(); if (!cikti) { if (location.hash === yer) location.hash = git; } else if (q.tip === 'bot') window.dispatchEvent(new HashChangeEvent('hashchange')); /* yarım oyunlar listesi yenilensin */ } catch { tuslar.forEach((b) => { b.disabled = false; }); k.querySelector('.hata').textContent = 'Kapatılamadı. Masa bu arada başlamış ya da bağlantın kopmuş olabilir.'; }
    });
    document.body.append(k); acik = k; k.showModal(); kapatSimge = simgeCanlandir(k);
  }
  const tikla = (e) => {
    const a = e.target.closest?.('a[href^="#"]'); if (!a || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || a.target === '_blank') return; const git = a.getAttribute('href'); if (git === location.hash) return;
    const q = soru(); if (!q) return; e.preventDefault(); e.stopPropagation(); sor(q, git); a.blur();
  };
  document.addEventListener('click', tikla, true);
  return () => { document.removeEventListener('click', tikla, true); acik?.close(); if (karar || !sonraSorulur(location.hash)) return; const q = soru(); if (q?.sonradan) sor(q, null); };
}
