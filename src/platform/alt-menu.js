// Garaj — alttaki sabit menü: dört sekme. Oyunların içinde gizlenir.
import { SEKMELER, sekmeDurumu } from './gezinti.js';
import { simge3, simgeBas } from './simge-uc.js';

/** Menüyü kurar. → {goster(hash): sayfaya göre gösterir ve seçer, say(sekme, n): sekmenin rozeti} */
export function altMenuKur() {
  const m = document.createElement('nav'); m.className = 'alt-menu'; m.setAttribute('aria-label', 'Sayfalar'); m.hidden = true;
  m.innerHTML = `<div>${SEKMELER.map(([id, yol, ad, simge]) => `<a href="${yol}" data-sekme="${id}">${simge3(simge)}<span>${ad}</span></a>`).join('')}</div>`; document.body.append(m); let cizildi = false;
  return {
    goster(hash) { const { goster, sekme } = sekmeDurumu(hash); m.hidden = !goster; document.body.classList.toggle('menulu', goster); document.body.dataset.sayfa = hash.replace(/^#/, '').split('/')[0] || 'garaj'; for (const a of m.querySelectorAll('a')) { if (a.dataset.sekme === sekme) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); } if (goster && !cizildi) { cizildi = true; simgeBas([...m.querySelectorAll('.s3')]); } },
    say(sekme, n) { const a = m.querySelector(`[data-sekme="${sekme}"]`); let e = a.querySelector('em'); if (!n) { e?.remove(); return; } if (!e) { e = document.createElement('em'); a.append(e); } if (e.textContent !== `${n}`) { e.textContent = n; e.title = `${n} oyunun sürüyor`; } },
  };
}
