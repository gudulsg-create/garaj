// Garaj 3B — sahnelerin ortak parçaları: ışık takımları, profil fotoğrafı dokusu, yazı dokusu.

/** Sıcak garaj ışığı; sahneler üstüne kendi gölge alanını ekler. */
export const GARAJ_ISIK = { gun: [-0.45, 0.85, 0.75], gunR: [2.1, 1.9, 1.6], ust: [0.62, 0.68, 0.78], alt: [0.34, 0.27, 0.22] };

/** Yukarıdan bakılan masa oyunları: yatay yüzeyler tam ışık aldığı için daha kısık. */
export const MASA_ISIK = { gun: [-0.6, 1, 0.25], gunR: [1.25, 1.14, 0.98], ust: [0.4, 0.44, 0.52], alt: [0.26, 0.21, 0.18] };

/** kafa() çizicisini dokuya basar; fotoğraf sonradan gelirse kendini yeniler. Çağrıldıkça güncel dokuyu döner. */
export function yuzDokusu(m, yuz) {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); let son = null; let d = null;
  return () => { const k = yuz.anahtar(); if (k !== son || !d) { son = k; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 256, 256); g.setTransform(1, 0, 0, 1, 128, 128); yuz.ciz(g, 127); d = m.doku(c, d); } return d; };
}
/** Yazıları tek dokuda toplar; bolge(i) → [u, v, en, boy]. */
export function yaziDokusu(m, l, { en = 256, boy = 64, renk = '#fff', punto = 40 } = {}) {
  const c = document.createElement('canvas'); c.width = en; c.height = boy * l.length; const g = c.getContext('2d'); let d = null;
  const ciz = () => { g.clearRect(0, 0, c.width, c.height); g.textAlign = 'center'; g.textBaseline = 'middle'; l.forEach((y, i) => { g.fillStyle = typeof renk === 'function' ? renk(i) : renk; let p = punto; do { g.font = `800 ${p}px Manrope,sans-serif`; p -= 2; } while (g.measureText(y).width > en - 12 && p > 12); g.fillText(y, en / 2, boy * (i + 0.53)); }); d = m.doku(c, d); };
  ciz(); document.fonts?.ready?.then(() => { try { ciz(); } catch { /* sahne kapanmış */ } }); return { doku: d, bolge: (i) => [0, i / l.length, 1, 1 / l.length] };
}
