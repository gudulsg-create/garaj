// Garaj 3B parti — sahneyi oyun ekranına bağlar. 3B yoksa hiçbir şey değişmez, oyun eski görünümüyle sürer.
import { partiSahnesi } from './sahne.js';

/** oyun: oyunun kök öğesi, icerik: her çizimde yenilenen bölüm; sahne ikisinin arasında kalıcı durur. dokun(id) */
export function sahneBagla(oyun, icerik, sahne, dokun, ek) {
  const yer = document.createElement('div'); yer.className = 'p3'; yer.dataset.boy = 'kurulum'; icerik.before(yer); let s = null; try { s = partiSahnesi(yer, sahne, dokun, ek); } catch (e) { console.warn('3B sahne açılamadı', e); }
  if (!s) { yer.remove(); return null; } oyun.classList.add('uc3');
  return { ...s, goster(d, sus) { yer.dataset.boy = d.boy ?? 'oyun'; s.goster(d, sus); } };
}
/** Sahnedeki dokunuşu ekrandaki gerçek düğmeye iletir. */
export const tikla = (kok, secici) => { const b = kok.querySelector(secici); if (b && !b.disabled) b.click(); return !!b; };
