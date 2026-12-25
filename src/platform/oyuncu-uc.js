// Garaj 3B — Haftanın 11'i sahneleri: dönen forma, süre halkası, gol topları, kartlar; bir de tribünlü saha resmi.
import { motorKur } from '../uc/motor.js';
import { sekil } from '../uc/sekil.js';
import { yerlestir } from '../uc/matris.js';
import { perspektif, bakis, carp4 } from '../oyunlar/gece/motor.js';
import { topModeli } from './penalti-uc.js';

const IKIPI = Math.PI * 2; const US = 2.7; const kuv = (a) => Math.sign(a) * Math.abs(a) ** (2 / US);
/** Forma kesiti: u 0 etek, 1 yaka → [yarı en, yarı derinlik, y] */
const kesit = (u) => { const omuz = Math.max(0, (u - 0.8) / 0.2); return [(0.64 + 0.07 * u) * (1 - omuz ** 2.2 * 0.62), 0.33 * (1 - omuz ** 2 * 0.36), -0.95 + u * 1.85 - omuz ** 2 * 0.05]; };
const RENK = { gs: { govde: (x) => (x < 0 ? 0xb3152f : 0xf8b81f), sol: 0xb3152f, sag: 0xf8b81f, yaka: 0xf8b81f }, fb: { govde: (x) => (Math.floor((x + 5.11) / 0.22) % 2 ? 0x16306b : 0xf9d71c), sol: 0x16306b, sag: 0x16306b, yaka: 0xf9d71c }, bjk: { govde: (x) => (Math.floor((x + 5.11) / 0.22) % 2 ? 0x17171a : 0xfafafa), sol: 0x17171a, sag: 0x17171a, yaka: 0xfafafa }, kaleci: { govde: () => 0x1fa477, sol: 0x178560, sag: 0x178560, yaka: 0x0d3b2c } };
const ON = (h) => [(h >> 16 & 255) / 255, (h >> 8 & 255) / 255, (h & 255) / 255, 0];
export function formaModeli(t) {
  const R = RENK[t]; const s = sekil().yuzey(26, 84, (u, w) => { const [a, d, y] = kesit(u); const b = w * IKIPI; return [a * kuv(Math.cos(b)), y, -d * kuv(Math.sin(b))]; }, (u, w) => ON(u < 0.035 ? R.yaka : R.govde(0.68 * kuv(Math.cos(w * IKIPI)))));
  for (const [y, c] of [[-1, R.sol], [1, R.sag]]) { const A = [y * 0.5, 0.56, 0]; const B = [y * 1.0, 0.1, 0]; s.yuzey(10, 22, (u, w) => { const b = w * IKIPI; const r = 0.27 - u * 0.03; const e = [-(B[1] - A[1]), (B[0] - A[0])].map((q) => q / 0.68); return [A[0] + (B[0] - A[0]) * u + e[0] * r * Math.cos(b), A[1] + (B[1] - A[1]) * u + e[1] * r * Math.cos(b), r * 0.95 * Math.sin(b)]; }, (u) => ON(u > 0.88 ? R.yaka : c)).kure(...A, 0.27, 0.26, 0.255, c, 10, 18); }
  return s.ekle(sekil().simit(0, 0, 0, 0.235, 0.05, R.yaka).bitir(), yerlestir(0, 0.86, 0, Math.PI / 2, 0, 0, [1, 0.86, 1])).bitir();
}
/** Formanın eğimine oturan yazı yüzeyi: x, y −1..1 doku koordinatı olur. */
const YAZI = { en: 0.5, boy: 0.56, y: 0.0 };
const yaziYuzeyi = () => sekil().yuzey(14, 20, (u, w) => { const px = w * 2 - 1; const py = u * 2 - 1; const [a, d] = kesit((YAZI.y + py * YAZI.boy + 0.95) / 1.85); return [px, py, d * Math.max(0, 1 - Math.abs((px * YAZI.en) / a) ** US) ** (1 / US) + 0.012]; }, 0xffffff).bitir();
function yaziResmi(o, t) {
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'); const [ic, dis] = t === 'fb' ? ['#fff', '#0c1c45'] : t === 'bjk' ? ['#ffffff', '#d0021b'] : t === 'gs' ? ['#fff', '#4d0a16'] : ['#fff', '#0d3b2c'];
  return { c, ciz() { g.clearRect(0, 0, 512, 512); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.fillStyle = ic; g.strokeStyle = dis; let p = 88; do { g.font = `800 ${p}px Manrope,sans-serif`; p -= 3; } while (g.measureText(o.kisa).width > 470 && p > 26); g.lineWidth = 16; g.strokeText(o.kisa, 256, 84); g.fillText(o.kisa, 256, 84); g.font = '800 330px Manrope,sans-serif'; g.lineWidth = 30; g.strokeText(o.no || '', 256, 320); g.fillText(o.no || '', 256, 320); } };
}
const TUR = { yildiz: 0xffd23f, altin: 0xffc02e, gumus: 0xcfdbe6, bronz: 0xe08a4a, yok: 0x9aa0a8 };
const yumusak = (u) => 1 - (1 - Math.min(1, Math.max(0, u))) ** 3;

/** o: {t, no, kisa, kaleci}, s: haftanın istatistiği ya da boş, tur: kart türü. WebGL2 yoksa null. */
export function oyuncuSahnesi(tuval, { o, s, tur }) {
  let m; try { m = motorKur(tuval, null, true); } catch { m = null; } if (!m) return null; const t = o.kaleci ? 'kaleci' : o.t; const R = TUR[tur]; const yazi = yaziResmi(o, t); yazi.ciz(); let doku = m.doku(yazi.c); document.fonts?.ready?.then(() => { if (!kapandi) { yazi.ciz(); doku = m.doku(yazi.c, doku); uyan(); } });
  const A = { forma: m.ag(formaModeli(t)), yazi: m.ag(yaziYuzeyi()), taban: m.ag(sekil().torna([[0, 0], [1.5, 0], [1.56, 0.05], [1.5, 0.2], [1.4, 0.24], [0, 0.24]], 0x23262e, 60).bitir()), cizgi: m.ag(sekil().simit(0, 0, 0, 1.42, 0.022, 0xffffff).bitir()), dilim: m.ag(sekil().kutu(0, 0, 0, 0.09, 0.07, 0.2, 0.02, 0xffffff).bitir()), top: m.ag(topModeli()), kart: m.ag(sekil().kutu(0, 0, 0, 0.3, 0.44, 0.045, 0.02, 0xffffff).bitir()), huni: m.ag(sekil().torna([[1, 0], [0.1, 1]], 0xffffff, 30).bitir()), kup: m.ag(sekil().kutu(0, 0, 0, 1, 1, 0.2, 0, 0xffffff).bitir()) };
  const sakin = matchMedia('(prefers-reduced-motion: reduce)').matches; const bas = performance.now(); let aci = 0; let hiz = 0; let tut = null; let no = 0; let kapandi = false; const DILIM = 45; const gol = Math.min(5, s?.gol ?? 0); const kartlar = [...Array(Math.min(2, s?.sari ?? 0)).fill(0xffd23f), ...Array(s?.kir ? 1 : 0).fill(0xe5352b)];
  const uyan = () => { if (!no && !kapandi) no = requestAnimationFrame(kare); };
  function kare(n) {
    no = 0; if (kapandi) return; const z = sakin ? 9 : (n - bas) / 1000; if (!tut) { aci += hiz; hiz *= 0.94; if (Math.abs(hiz) < 0.002) aci *= 0.97; } const oran = (tuval.clientWidth || 1) / (tuval.clientHeight || 1); const goz = [0, 1.75, 6.6]; const l = [];
    const don = Math.PI + (1 - yumusak(z / 1.5)) * -Math.PI * 1.5 + (sakin ? 0 : Math.sin(Math.max(0, z - 1.4) * 0.8) * 0.42) + aci; const F = yerlestir(0, 1.62 + Math.sin(z * 1.7) * 0.035, 0, 0, don, 0, 1.12 * (0.6 + 0.4 * yumusak(z / 0.9)));
    l.push({ a: A.taban, m: yerlestir(0, 0, 0), p: 0.7 }, { a: A.cizgi, m: yerlestir(0, 0.245, 0, Math.PI / 2), r: R, i: 0.9 }, { a: A.forma, m: F, p: 0.28 }, { a: A.yazi, m: carp4(F, yerlestir(0, YAZI.y, 0, 0, Math.PI, 0, [YAZI.en, YAZI.boy, 1])), d: doku, dm: 2, p: 0.2, g: false });
    const dolu = ((s?.dk ?? 0) / 90) * DILIM * yumusak((z - 0.5) / 1.3); for (let i = 0; i < DILIM; i++) { const a = Math.PI / 2 - ((i + 0.5) / DILIM) * IKIPI; const v = i < dolu; l.push({ a: A.dilim, m: yerlestir(Math.cos(a) * 1.78, 0.05 + (v ? 0.04 : 0), Math.sin(a) * 1.78, 0, Math.PI / 2 - a), r: v ? R : 0x454b57, i: v ? 0.75 : 0, g: false }); }
    for (let i = 0; i < gol; i++) { const u = Math.min(1, Math.max(0, (z - 1.1 - i * 0.22) / 0.7)); if (!u) continue; const x = (i - (gol - 1) / 2) * 0.5; const zip = Math.abs(Math.cos(u * Math.PI * 1.5)) * (1 - u); l.push({ a: A.top, m: yerlestir(x, 0.46 + zip * 1.8, 1.02 - Math.abs(x) * 0.12, z * 0.7 * (1 - u) + 0.4, z * 0.5 + i, 0, 0.22), p: 0.5 }); }
    kartlar.forEach((r, i) => { const u = yumusak((z - 1.3 - i * 0.2) / 0.6); l.push({ a: A.kart, m: yerlestir(1.02 + i * 0.13, 0.24 + 0.24 * u, 0.72 - i * 0.16, -0.12, -0.35 + (1 - u) * 5, 0, Math.max(0.01, u)), r, p: 0.6 }); });
    for (const y of [-1, 1]) l.push({ a: A.huni, m: yerlestir(0, 0.25, -0.3, 0, 0, y * 0.4, [1.2, 5.4, 1.2]), r: R, s: 0.07 * yumusak(z / 0.8), i: 1, g: false });
    if (tur === 'yildiz' || gol) for (let i = 0; i < 34; i++) { const u = (z * 0.22 + i * 0.137) % 1; l.push({ a: A.kup, m: yerlestir(Math.sin(i * 12.9) * 2.3, 4.2 - u * 4.4, Math.cos(i * 7.7) * 1.1 - 0.4, z * 3 + i, z * 2 + i, 0, 0.055), r: [R, 0xffffff, 0xd8402f, 0x4f8fe8][i % 4], i: 0.3, g: false }); }
    const aciK = oran > 1.05 ? 0.6 : 2 * Math.atan(Math.tan(0.3) / Math.max(0.55, oran / 1.05)); m.ciz({ gun: [-0.5, 0.9, 0.9], gunR: [1.75, 1.65, 1.5], ust: [0.62, 0.66, 0.76], alt: [0.3, 0.27, 0.27], pv: carp4(perspektif(aciK, oran, 1, 30), bakis(goz, [0, 1.42, 0])), goz, golge: { m: [0, 1.1, 0], r: 2.6 }, zemin: 0, l }); if (!sakin || tut) uyan();
  }
  const bas2 = (e) => { tut = { x: e.clientX }; hiz = 0; try { tuval.setPointerCapture(e.pointerId); } catch { /* yok say */ } uyan(); }; const cek = (e) => { if (!tut) return; hiz = (e.clientX - tut.x) * 0.012; aci += hiz; tut.x = e.clientX; }; const birak = () => { tut = null; };
  tuval.addEventListener('pointerdown', bas2); tuval.addEventListener('pointermove', cek); tuval.addEventListener('pointerup', birak); tuval.addEventListener('pointercancel', birak); uyan();
  return { kapat: () => { kapandi = true; cancelAnimationFrame(no); m.kapat(); } };
}

/** Tribünlü 3B saha: bir kez çizilir, resim olarak döner (Promise<adres | null>). */
let sahaSozu = null;
export function sahaResmi() {
  sahaSozu ??= new Promise((coz) => {
    try {
      const c = document.createElement('canvas'); const W = 760; const H = 1160; const m = motorKur(c, [W, H]); if (!m) { coz(null); return; } const B = 0xf4fff4; const s = sekil().kutu(0, -0.2, 0, 40, 0.3, 50, 0, 0x1d5b34); const cim = sekil(); for (let i = 0; i < 12; i++) cim.kutu(0, -0.02, -7.33 + i * 1.333, 10.8, 0.06, 1.333, 0, i % 2 ? 0x2f9a4c : 0x268a42);
      const cz = (x, z, w, d) => cim.kutu(x, 0.02, z, w, 0.02, d, 0, B); for (const y of [-1, 1]) { cz(y * 5, 0, 0.07, 15); cz(0, y * 7.5, 10.07, 0.07); cz(0, y * 5.3, 5.6, 0.06); cz(-2.8, y * 6.4, 0.06, 2.2); cz(2.8, y * 6.4, 0.06, 2.2); cz(0, y * 6.7, 2.6, 0.05); cz(-1.3, y * 7.1, 0.05, 0.8); cz(1.3, y * 7.1, 0.05, 0.8); } cz(0, 0, 10, 0.06); cim.ekle(sekil().simit(0, 0, 0, 1.45, 0.032, B).bitir(), yerlestir(0, 0.01, 0, Math.PI / 2)).kure(0, 0.02, 0, 0.1, 0.03, 0.1, B, 6, 10);
      const kale = sekil(); for (const x of [-1, 1]) kale.cubuk([x, 0, 0], [x, 0.85, 0], 0.045, 0xffffff, 10).cubuk([x, 0.85, 0], [x, 0, -0.7], 0.02, 0xffffff, 6); kale.cubuk([-1, 0.85, 0], [1, 0.85, 0], 0.045, 0xffffff, 10); for (let i = 0; i <= 10; i++) kale.cubuk([-1 + i * 0.2, 0.85, 0], [-1 + i * 0.2, 0, -0.7], 0.008, 0xe8eef2, 4); for (let i = 1; i < 6; i++) kale.cubuk([-1, 0.85 - i * 0.14, -i * 0.117], [1, 0.85 - i * 0.14, -i * 0.117], 0.008, 0xe8eef2, 4);
      const trib = sekil(); const seyir = sekil(); const TON = [0xd8302f, 0xf8c62a, 0x1c3a86, 0xf5f5f5, 0x1b1b1f, 0xf8c62a]; let n = 7; const rast = () => { n = (n * 16807) % 2147483647; return n / 2147483647; }; for (let k = 0; k < 7; k++) { const z = -8.9 - k * 0.62; const y = 0.35 + k * 0.42; trib.kutu(0, y / 2, z, 17, y, 0.62, 0, k % 2 ? 0x5c6675 : 0x6b7686); for (let i = 0; i < 44; i++) { if (rast() < 0.12) continue; const x = -8.2 + i * 0.38 + rast() * 0.12; seyir.kure(x, y + 0.17, z, 0.13, 0.19, 0.12, TON[Math.floor(rast() * 6)], 5, 7).kure(x, y + 0.42, z, 0.085, 0.095, 0.085, 0xe9b48b, 5, 7); } } trib.kutu(0, 0.28, -8.35, 12.5, 0.5, 0.1, 0.02, 0x15171c); for (let i = 0; i < 6; i++) trib.kutu(-5 + i * 2, 0.29, -8.28, 1.7, 0.3, 0.03, 0, [0.95, 0.78, 0.2, 0.55]);
      for (const x of [-6.6, 6.6]) { trib.cubuk([x, 0, -8.6], [x, 6.2, -9.2], 0.1, 0x9aa5b1, 10).kutu(x, 6.4, -9.1, 1.9, 1, 0.18, 0.05, 0x2a2f38); for (let i = 0; i < 8; i++) trib.kure(x - 0.66 + (i % 4) * 0.44, 6.18 + (i >> 2) * 0.44, -8.98, 0.16, 0.16, 0.06, [1, 0.97, 0.82, 1], 6, 10); }
      const goz = [0, 16.5, 15.4]; const l = [s, cim, trib, seyir].map((x) => ({ a: m.ag(x.bitir()), m: yerlestir(0, 0, 0), p: 0.15 })); const k = m.ag(kale.bitir()); l.push({ a: k, m: yerlestir(0, 0, -7.5), p: 0.4 }, { a: k, m: yerlestir(0, 0, 7.5, 0, Math.PI), p: 0.4 });
      m.ciz({ gun: [-0.55, 1, 0.45], gunR: [1.35, 1.3, 1.12], ust: [0.42, 0.47, 0.55], alt: [0.24, 0.24, 0.2], pv: carp4(perspektif(0.79, W / H, 2, 70), bakis(goz, [0, 0, -1.55])), goz, golge: { m: [0, 0, -1], r: 11 }, zemin: 0x16264d, sis: [0x16264d, 0.25, 0, 30], l }); c.toBlob((b) => { coz(b ? URL.createObjectURL(b) : null); m.kapat(); }, 'image/jpeg', 0.86);
    } catch { coz(null); }
  }); return sahaSozu;
}
