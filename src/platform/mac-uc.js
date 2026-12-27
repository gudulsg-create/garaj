// Garaj — Maç Merkezi'nin 3B yayın stüdyosu: ışık duvarı, parlak zemin, logoların durduğu iki kürsü ve ortada dönen top.
import { motorKur } from '../uc/motor.js';
import { sekil, levhaModeli } from '../uc/sekil.js';
import { yerlestir } from '../uc/matris.js';
import { carp4, perspektif, bakis } from '../oyunlar/gece/motor.js';
import { uyanik } from '../uc/sahne.js';
import { topModeli } from './penalti-uc.js';

const PI = Math.PI; const ACI = 0.62; const GOZ = [0, 2.35, 8.6]; const HEDEF = [0, 1.32, 0]; const SUTUN = 23;
const renk = (a, b, t) => [16, 8, 0].reduce((s, k) => s | Math.round(((a >> k) & 255) * (1 - t) + ((b >> k) & 255) * t) << k, 0);
/** Kürsünün x'i: ekran genişledikçe açılır, çok geniş ekranda ortada toplu kalır. */
export const kursuX = (oran) => Math.min(2.7, Math.tan(ACI / 2) * Math.hypot(GOZ[2], GOZ[1] - HEDEF[1]) * oran * 0.54);

const kursu = () => sekil().torna([[0, 0], [0.98, 0], [0.98, 0.1], [0.86, 0.16], [0.86, 0.44], [0.78, 0.5], [0, 0.5]], [0x140b2b, 0x2b1a55, 0x2b1a55, 0x38236d, 0x4a2f8c, 0x241549], 40).bitir();
const halka = (r, k) => sekil().torna([[r - k, 0], [r, 0], [r, 0.05], [r - k, 0.05]], 0xffffff, 48).bitir();
function parilti() { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); for (const [t, a] of [[0, 0.8], [0.25, 0.34], [0.6, 0.09], [1, 0]]) r.addColorStop(t, `rgba(255,255,255,${a})`); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return c; }

/** Sahne; 3B yoksa null. Yalnız ekranda görünürken döner; az hareket isteyene durağan kare çizer. */
export function macStudyosu() {
  const el = document.createElement('canvas'); el.className = 'mm-uc'; el.setAttribute('aria-hidden', 'true'); const m = motorKur(el); if (!m) return null;
  const A = { kutu: m.ag(sekil().kutu(0, 0, 0, 1, 1, 1, 0, 0xffffff).bitir()), sutun: m.ag(sekil().kutu(0, 0, 0, 0.5, 1, 0.16, 0.05, 0xffffff).bitir()), zemin: m.ag(sekil().yuzey(1, 1, (u, w) => [w * 40 - 20, 0, 12 - u * 24], 0xffffff).bitir()), kursu: m.ag(kursu()), halka: m.ag(halka(1.06, 0.07)), genis: m.ag(halka(3.9, 0.06)), top: m.ag(topModeli()), levha: m.ag(levhaModeli()) };
  const isik = m.doku(parilti()); const az = matchMedia('(prefers-reduced-motion: reduce)').matches; let gorunur = false; let son = 0;
  const ayna = (M) => carp4(new Float32Array([1, 0, 0, 0, 0, -1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]), M);
  const u = uyanik(el, (n) => {
    if (gorunur && !az) u.uyan(120); if (n - son < 30) return; son = n; const en = el.clientWidth; const boy = el.clientHeight; if (!en || !boy) return; const t = az ? 1.4 : n / 1000; const oran = en / boy; const X = kursuX(oran); const l = [];
    const goz = [Math.sin(t * 0.22) * 0.5, GOZ[1], GOZ[2]]; const pv = carp4(perspektif(ACI, oran, 0.5, 60), bakis(goz, HEDEF));
    // ışık duvarı ve zemindeki yansıması
    for (let i = 0; i < SUTUN; i++) {
      const k = i - (SUTUN - 1) / 2; const a = k * 0.115; const x = Math.sin(a) * 8.6; const z = 3.4 - Math.cos(a) * 8.6; const d = 0.5 + 0.5 * Math.sin(t * 1.3 - Math.abs(k) * 0.55); const h = 3.1 + Math.abs(k) * 0.13 + d * 0.5; const c = renk(0xff2f86, 0x5a2be0, Math.min(1, Math.abs(k) / 8)); const M = yerlestir(x, h / 2 + 0.1, z, 0, -a, 0, [1, h, 1]);
      l.push({ a: A.sutun, m: M, r: c, i: 0.3 + d * 0.55, p: 0.2, g: false }, { a: A.sutun, m: ayna(M), r: c, i: 0.22 + d * 0.4, p: 0, g: false });
    }
    for (const s of [-1, 1]) { const M = yerlestir(s * X, 0, 0.3, 0, 0, 0, 0.92); l.push({ a: A.kursu, m: M, p: 0.7, k: 0.3 }, { a: A.kursu, m: ayna(M), p: 0, i: 0.05, g: false }, { a: A.halka, m: yerlestir(s * X, 0.02, 0.3), r: s < 0 ? 0xff3d8f : 0xffbc00, i: 0.95, g: false }, { a: A.halka, m: yerlestir(s * X, 0.44, 0.3, 0, 0, 0, [0.78, 0.7, 0.78]), r: s < 0 ? 0xff3d8f : 0xffbc00, i: 0.95, g: false }); }
    const ty = 1.5 + (az ? 0 : Math.sin(t * 1.5) * 0.09); const T = carp4(yerlestir(0, ty, -0.5), yerlestir(0, 0, 0, 0.35, t * 0.8, 0.2, 0.46)); l.push({ a: A.top, m: T, p: 0.75 }, { a: A.top, m: ayna(T), p: 0, i: 0.08, g: false }, { a: A.halka, m: yerlestir(0, 0.02, -0.5, 0, 0, 0, [0.62, 1, 0.62]), r: 0xffffff, i: 0.9, g: false }, { a: A.genis, m: yerlestir(0, 0.01, -0.2), r: 0x8b5cff, i: 0.8, g: false });
    // parlak zemin, ışık havuzları ve tepeden inen huzmeler
    l.push({ a: A.zemin, m: yerlestir(0, 0, 0), r: 0x160b30, s: 0.72, p: 0.8, g: false });
    for (const [x, z, c, o] of [[-X, 0.3, 0xff3d8f, 1.9], [X, 0.3, 0xffbc00, 1.9], [0, -0.5, 0xb79bff, 1.5]]) l.push({ a: A.levha, m: yerlestir(x, 0.03, z, -PI / 2, 0, 0, [o, o, 1]), r: c, d: isik, dm: 2, i: 1, s: 0.55, g: false });
    for (let i = 0; i < 4; i++) { const s = i < 2 ? -1 : 1; const e = s * (0.3 + (i % 2) * 0.28) + (az ? 0 : Math.sin(t * 0.7 + i * 1.7) * 0.13); l.push({ a: A.levha, m: yerlestir(s * (1.5 + (i % 2) * 2.2), 3.6, -3.4, 0, 0, e, [0.75, 4.4, 1]), r: i % 2 ? 0xb79bff : 0xff8fc0, d: isik, dm: 2, i: 1, s: 0.34, g: false }); }
    m.ciz({ gun: [-0.3, 1, 0.7], gunR: [2.2, 2, 2.3], ust: [0.46, 0.38, 0.72], alt: [0.3, 0.14, 0.34], sis: [0x120726, 0.5, 9, 20], pv, goz, golge: { m: [0, 0.6, 0], r: 4.6 }, zemin: 0x120726, l });
    // logolar kürsülerin üstünde durur
    const w = pv[3] * X + pv[7] * 0.46 + pv[11] * 0.3 + pv[15]; const px = (pv[0] * X + pv[4] * 0.46 + pv[8] * 0.3 + pv[12]) / w; const wq = -pv[3] * X + pv[7] * 0.46 + pv[11] * 0.3 + pv[15]; const qx = (-pv[0] * X + pv[4] * 0.46 + pv[8] * 0.3 + pv[12]) / wq; const py = (pv[1] * X + pv[5] * 0.46 + pv[9] * 0.3 + pv[13]) / w;
    const k = el.parentNode; if (k) { k.style.setProperty('--sag', `${(px + 1) * 50}%`); k.style.setProperty('--sol', `${(qx + 1) * 50}%`); k.style.setProperty('--ust', `${(1 - py) * 50}%`); }
  });
  const io = new IntersectionObserver(([e]) => { gorunur = e.isIntersecting; if (gorunur) u.uyan(200); }); io.observe(el);
  return { el, kapat: () => { io.disconnect(); u.kapat(); m.kapat(); el.remove(); } };
}
