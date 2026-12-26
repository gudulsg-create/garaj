// Garaj — dokunmatik kumanda: yön kolu ve ateş tuşları. Garaj Dövüşü'ndeki parmak takibini kullanır, parmak kaçsa da kol takılı kalmaz.
import { parmakKur } from '../dovus/parmak.js';

export const ATES = 1;
export const BUYUK = 2;
/** Parmağın yuvanın ortasına uzaklığından yön ve hız (−1..1) ile topuzun yerini bulur. Ortadaki küçük boşlukta durur. */
export function kolOku(dx, dy, R) {
  const u = Math.hypot(dx, dy); const k = u > R ? R / u : 1; const tx = dx * k; const ty = dy * k; const bos = R * 0.2; const v = Math.min(u, R); if (v <= bos) return { x: 0, y: 0, tx, ty };
  const g = (v - bos) / (R - bos); return { x: (dx / u) * g, y: (dy / u) * g, tx, ty };
}
/** Küçük ateş: tuş basılı, klavye basılı ya da otomatik kilitli. */
export const atesVar = (tus, klavye, oto) => !!(tus & ATES) || klavye || oto;

/** alan: içinde [data-kol] (ortasında [data-topuz]) ve [data-tus="bit"] düğmeleri olan kutu. basildi(bit): yeni basılan tuşlar. */
export function kumandaKur(alan, basildi) {
  const yuva = alan.querySelector('[data-kol]'); const topuz = yuva.querySelector('[data-topuz]'); const dugmeler = [...alan.querySelectorAll('[data-tus]')]; const P = parmakKur(); const isaretci = new Map(); let dokunan = []; let orta = null; const d = { x: 0, y: 0, tus: 0 }; const kapat = [];
  const dinle = (h, ad, f, ek) => { h.addEventListener(ad, f, ek); kapat.push(() => h.removeEventListener(ad, f, ek)); };
  const yerlestir = (x, y) => { topuz.style.transform = `translate(${x}px,${y}px) rotateX(${-y * 0.5}deg) rotateY(${x * 0.5}deg)`; };
  const isle = () => {
    const s = P.esle([...dokunan, ...isaretci.values()]); d.tus = s.tus; for (const b of dugmeler) b.classList.toggle('basili', !!(s.tus & Number(b.dataset.tus))); if (s.basildi) basildi(s.basildi);
    if (!s.kol) { orta = null; d.x = 0; d.y = 0; yerlestir(0, 0); return; } const r = yuva.getBoundingClientRect(); const R = r.width * 0.33; if (orta?.id !== s.kol.id) { const x = r.left + r.width / 2; const y = r.top + r.height / 2; orta = Math.hypot(s.kol.x - x, s.kol.y - y) < r.width * 0.75 ? { id: s.kol.id, x, y } : { ...s.kol }; }
    const o = kolOku(s.kol.x - orta.x, s.kol.y - orta.y, R); d.x = o.x; d.y = o.y; yerlestir(o.tx, o.ty);
  };
  const birak = () => { dokunan = []; isaretci.clear(); isle(); }; const bolge = yuva.parentElement; const yeri = (h) => { const b = h.closest?.('[data-tus]'); return b ? Number(b.dataset.tus) : bolge.contains(h) ? 'kol' : null; };
  for (const a of ['touchstart', 'touchmove', 'touchend', 'touchcancel']) dinle(alan, a, (e) => { if (yeri(e.target) === null) return; if (e.cancelable) e.preventDefault(); dokunan = [...e.touches].filter((p) => alan.contains(p.target)).map((p) => ({ id: `d${p.identifier}`, yer: yeri(p.target), x: p.clientX, y: p.clientY })).filter((p) => p.yer !== null); isle(); }, { passive: false });
  const benim = (e) => !('ontouchstart' in window) || e.pointerType === 'mouse'; // dokunuşlar yukarıda; burası fare içindir
  dinle(alan, 'pointerdown', (e) => { const yer = yeri(e.target); if (!benim(e) || yer === null) return; e.preventDefault(); try { e.target.setPointerCapture(e.pointerId); } catch { /* çoktan kalktı */ } isaretci.set(e.pointerId, { id: `i${e.pointerId}`, yer, x: e.clientX, y: e.clientY }); isle(); });
  dinle(alan, 'pointermove', (e) => { const q = isaretci.get(e.pointerId); if (!q) return; if (!e.buttons) isaretci.delete(e.pointerId); else { q.x = e.clientX; q.y = e.clientY; } isle(); }); for (const a of ['pointerup', 'pointercancel', 'lostpointercapture']) dinle(alan, a, (e) => { if (isaretci.delete(e.pointerId)) isle(); });
  dinle(window, 'blur', birak); dinle(alan, 'contextmenu', (e) => e.preventDefault());
  return { durum: d, birak, kapat: () => kapat.forEach((f) => f()) };
}
