// Garaj — Kaçak Puf'un kaydırma ve klavye kumandası.
// Piksel. ILK: ilk hareket; AYNI: aynı yöne ikinci şerit; GERI: ters yön; YAN: yatayken dikey, dikeyken yatay.
const ILK = 10; const AYNI = 48; const GERI = 16; const YAN = 20;
const EKSEN = { sag: [1, 0], sol: [-1, 0], yat: [0, 1], zipla: [0, -1] };
const yonu = (x, y) => (Math.abs(x) > Math.abs(y) ? (x > 0 ? 'sag' : 'sol') : y > 0 ? 'yat' : 'zipla');
export const TUS = { ArrowLeft: 'sol', a: 'sol', ArrowRight: 'sag', d: 'sag', ArrowUp: 'zipla', w: 'zipla', ' ': 'zipla', ArrowDown: 'yat', s: 'yat' };
/** Kaydırma parmak kalkmadan sayılır; aynı dokunuşta art arda hareket yapılabilir. Dokunup bırakmak zıplatır. olur(e): dokunuş burada başlayabilir mi. */
export function kaydirma(c, oyna, olur = () => true) {
  let p = null; // son: son yer, bas: son hareketin yeri, uc: parmağın o yönde vardığı en uç yer
  const yap = (h, x, y) => { p.yon = h; p.bas = [x, y]; p.uc = [x, y]; oyna(h); };
  const kay = (e) => {
    if (!p) return; const x = e.clientX; const y = e.clientY; const adim = [x - p.son[0], y - p.son[1]]; p.son = [x, y];
    if (!adim[0] && !adim[1]) return;
    if (!p.yon) { const d = [x - p.bas[0], y - p.bas[1]]; if (Math.hypot(...d) >= ILK) yap(yonu(...d), x, y); return; }
    const [ex, ey] = EKSEN[p.yon];
    if (yonu(...adim) === p.yon) { // aynı yöne gidiyor: geri dönüş ve yana dönüş bu uçtan ölçülür
      if ((x - p.uc[0]) * ex + (y - p.uc[1]) * ey > 0) p.uc = [x, y];
      if ((x - p.bas[0]) * ex + (y - p.bas[1]) * ey >= AYNI) yap(p.yon, x, y); return;
    }
    const u = [x - p.uc[0], y - p.uc[1]]; const h = yonu(...u); if (h === p.yon) return;
    const ters = EKSEN[h][0] === -ex && EKSEN[h][1] === -ey; if (Math.hypot(...u) >= (ters ? GERI : YAN)) yap(h, x, y);
  };
  c.addEventListener('pointerdown', (e) => { if (!olur(e)) return; e.preventDefault(); const y = [e.clientX, e.clientY]; p = { yon: null, son: y, bas: y, uc: y }; c.setPointerCapture(e.pointerId); });
  c.addEventListener('pointermove', kay);
  c.addEventListener('pointerup', (e) => { kay(e); if (p && !p.yon) oyna('zipla'); p = null; }); c.addEventListener('pointercancel', () => { p = null; });
}
