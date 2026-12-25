// Garaj — Kaçak Lastik'in kaydırma ve klavye kumandası.
const ESIK = 22;
export const TUS = { ArrowLeft: 'sol', a: 'sol', ArrowRight: 'sag', d: 'sag', ArrowUp: 'zipla', w: 'zipla', ' ': 'zipla', ArrowDown: 'yat', s: 'yat' };
/** Kaydırma parmak kalkmadan sayılır; aynı dokunuşta art arda hareket yapılabilir. Dokunup bırakmak zıplatır. */
export function kaydirma(c, oyna) {
  let ilk = null;
  c.addEventListener('pointerdown', (e) => { e.preventDefault(); ilk = { x: e.clientX, y: e.clientY, n: 0 }; c.setPointerCapture(e.pointerId); });
  c.addEventListener('pointermove', (e) => { if (!ilk) return; const x = e.clientX - ilk.x; const y = e.clientY - ilk.y; if (Math.max(Math.abs(x), Math.abs(y)) < ESIK * (ilk.n ? 1.7 : 1)) return; oyna(Math.abs(x) > Math.abs(y) ? (x > 0 ? 'sag' : 'sol') : y > 0 ? 'yat' : 'zipla'); ilk = { x: e.clientX, y: e.clientY, n: ilk.n + 1 }; });
  c.addEventListener('pointerup', () => { if (ilk && !ilk.n) oyna('zipla'); ilk = null; }); c.addEventListener('pointercancel', () => { ilk = null; });
}
