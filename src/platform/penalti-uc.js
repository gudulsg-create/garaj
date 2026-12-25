// Garaj — Penaltı'nın 3B sahnesi. Kale düzlemi (z = 0) ekrandaki 320 × 210'luk SVG'yle birebir örtüşür; bölge düğmeleri SVG'de kalır.
import { motorKur } from '../uc/motor.js';
import { sekil, lastikModeli } from '../uc/sekil.js';
import { yerlestir, pencere } from '../uc/matris.js';
import { carp4 } from '../oyunlar/gece/motor.js';
import { GARAJ_ISIK } from '../uc/ortak.js';
import { uyanik } from '../uc/sahne.js';

const ZEMIN = -152; const TOP = [160, ZEMIN + 8, 161]; const yumusak = (t) => 1 - (1 - t) ** 2.4;
function kale() {
  const s = sekil(); s.kutu(160, ZEMIN - 3, 120, 700, 6, 420, 0, 0x8b877c); for (let r = 0; r < 9; r++) for (let i = -1; i < 12; i++) s.kutu(i * 34 + (r % 2 ? 17 : 0), ZEMIN + 10 + r * 19, -64, 32.6, 17.6, 6, 1.2, [0xb7ab95, 0xada28d, 0xbfb49e][(i * 5 + r * 3 + 15) % 3]); s.kutu(160, -70, -68, 460, 200, 4, 0, 0x7f7768);
  for (const [x, y, w, h] of [[25, -88, 9, 136], [295, -88, 9, 136]]) for (let i = 0; i < 8; i++) s.kutu(x, y - h / 2 + (i + 0.5) * (h / 8) + 4, 0, w, h / 8, 9, 1, i % 2 ? 0x1d1b19 : 0xffd23f); for (let i = 0; i < 16; i++) s.kutu(20.500 + (i + 0.5) * 17.44, -18, 0, 17.44, 9, 9, 1, i % 2 ? 0x1d1b19 : 0xffd23f);
  const F = 0xf4f0e2; const Z = -34; for (let i = 0; i <= 16; i++) { const x = 28 + i * 16.5; s.cubuk([x, -22, Z], [x, ZEMIN, Z], 0.55, F, 4).cubuk([x, -20, 0], [x, -22, Z], 0.55, F, 4); } for (let i = 0; i <= 8; i++) { const y = -22 - i * 16.2; s.cubuk([28, y, Z], [292, y, Z], 0.55, F, 4); for (const x of [28, 292]) s.cubuk([x, y, 0], [x, y, Z], 0.55, F, 4); } for (const x of [28, 292]) for (const z of [-11, -23]) s.cubuk([x, -20, z], [x, ZEMIN, z], 0.55, F, 4);
  s.kutu(160, ZEMIN + 0.2, 2, 700, 0.6, 5, 0, 0xf4f1e6).ekle(sekil().silindir(0, 0, 0, 7, 0.7, 0xf4f1e6, 20).bitir(), yerlestir(160, ZEMIN, 161)); for (const x of [40, 280]) s.kutu(x, ZEMIN + 0.2, 60, 4, 0.6, 116, 0, 0xf4f1e6); s.kutu(160, ZEMIN + 0.2, 118, 244, 0.6, 4, 0, 0xf4f1e6); return s.bitir();
}
/** Kaleci: gövde ve şapka boyanır (beyaz), kalanı sabit. Merkez göğsün altı. */
function kaleci() {
  const forma = sekil().kutu(0, -6, 0, 27, 34, 14, 6, 0xffffff).cubuk([-11, 7, 0], [-27, 27, 3], 5, 0xffffff, 10).cubuk([11, 7, 0], [27, 27, 3], 5, 0xffffff, 10).kure(0, 31, 0, 12.4, 9, 12.4, 0xffffff, 8, 14).kutu(0, 30, 11, 17, 2.4, 12, 1, 0xffffff).bitir(); const t = sekil().kure(0, 24, 0, 11, 11.5, 10.5, 0xf0c79c, 10, 16).kure(-4, 24.500, 9.8, 1.5, 1.9, 1, 0x1d1b19, 5, 8).kure(4, 24.500, 9.8, 1.5, 1.9, 1, 0x1d1b19, 5, 8).cubuk([-3.5, 18.500, 9.8], [3.5, 18.500, 9.8], 0.8, 0x8d3b2a, 6).kutu(0, -24, 0, 27, 10, 14, 4, 0x3b4a57);
  for (const x of [-1, 1]) t.cubuk([x * 7, -26, 0], [x * 9, -40, 1], 5, 0xf0c79c, 10).cubuk([x * 9, -36, 1], [x * 9.5, -47, 1], 5.2, 0xfffaf0, 10).kutu(x * 9.5, -49, 4, 10, 6, 18, 2.5, 0x22252a).kure(x * 30, 31, 4, 8.5, 9.5, 6, 0xffd23f, 9, 14).kutu(x * 27, 25, 3, 9, 5, 9, 2, 0x1d1b19); return { forma, ten: t.bitir() };
}
export const topModeli = () => top();
function top() { const s = sekil().kure(0, 0, 0, 1, 1, 1, 0xfffaf0, 16, 24); const f = (1 + Math.sqrt(5)) / 2; for (const a of [-1, 1]) for (const b of [-f, f]) for (const p of [[0, a, b], [a, b, 0], [b, 0, a]]) { const u = Math.hypot(...p); s.kure(...p.map((x) => (x / u) * 0.8), 0.31, 0.31, 0.31, 0x1d1b19, 7, 10); } return s.bitir(); }

/** Kalıcı sahne; 3B yoksa null. guncelle({g: {atis bilgisi, hx, hy, kx, ky, aci}, renk, gec}) */
export function penaltiSahne() {
  const el = document.createElement('canvas'); el.className = 'pn-uc'; el.setAttribute('aria-hidden', 'true'); const m = motorKur(el); if (!m) return null; const KL = kaleci(); const L = lastikModeli(5, 0.7, 14); const A = { kale: m.ag(kale()), forma: m.ag(KL.forma), ten: m.ag(KL.ten), top: m.ag(top()), kaucuk: m.ag(L.kaucuk), jant: m.ag(L.jant) }; let d = null; let bas = 0;
  const topYeri = (t) => {
    const g = d.g; if (!g) return [TOP, 0]; const sure = g.sert ? 420 : 620; const u = Math.min(1, t / sure); const k = u ** 0.92; const h = [g.hx, -g.hy, g.sonuc === 'kurtardi' ? 16 : 0]; const kavis = g.sert ? 6 : 20; const p = [0, 1, 2].map((i) => TOP[i] + (h[i] - TOP[i]) * k + (i === 1 ? Math.sin(u * Math.PI) * kavis * (g.sonuc === 'aut' ? 0.3 : 1) : 0)); if (u < 1) return [p, t / 55]; const s = (t - sure) / 1000;
    if (g.sonuc === 'aut') return [[h[0] + (h[0] - TOP[0]) * s * 1.6, h[1] + 40 * s, -160 * s], t / 55]; const y0 = h[1]; const dus = Math.max(ZEMIN + 8, y0 - 230 * s * s); if (g.sonuc === 'gol') return [[h[0], dus, -Math.min(24, s * 260)], sure / 55 + Math.min(24, s * 260) / 9]; return [[h[0] + (h[0] - 160) * 0.35 * s, Math.max(ZEMIN + 8, y0 + 34 * s - 230 * s * s), 16 + Math.min(70, 130 * s)], sure / 55 - s * 9];
  };
  const u = uyanik(el, (n) => {
    if (!d) return; const t = n - bas; const g = d.g; const a = g ? yumusak(Math.min(1, Math.max(0, (t - 120) / 480))) : 0; const nefes = g ? 0 : Math.sin(n / 420) * 1.5; const x = 160 + ((g?.kx ?? 160) - 160) * a; const y = -104 + (-(g?.ky ?? 112) + 6 + 104) * a + nefes; const dus = g && t > 900 ? Math.min(1, (t - 900) / 350) ** 2 : 0; const yk = y + (Math.max(ZEMIN + 26, y - 60) - y) * dus * (g?.aci ? 1 : 0); const q = yerlestir(x, yk, 10, 0, g ? 0 : Math.sin(n / 900) * 0.12, (-(g?.aci ?? 0) * a * Math.PI) / 180); const l = [{ a: A.kale, m: yerlestir(0, 0, 0), p: 0.2 }, { a: A.forma, m: q, r: d.renk, p: 0.35 }, { a: A.ten, m: q, p: 0.3 }];
    for (const [tx, ty, z] of [[4, 0, -10], [4, 1, -10], [2, 2, -10], [318, 0, -10], [317, 1, -10]]) { const w = yerlestir(tx, ZEMIN + 7 + ty * 13, z, Math.PI / 2, 0, 0, [20, 20, 18]); l.push({ a: A.kaucuk, m: w }, { a: A.jant, m: w, r: 0xd8d2c0, p: 0.7, k: 0.4 }); }
    const [p, don] = topYeri(t); l.push({ a: A.top, m: carp4(yerlestir(...p), yerlestir(0, 0, 0, -don, don * 0.3, 0, 8)), p: 0.6 }); const goz = [160, -70, 420]; m.ciz({ ...GARAJ_ISIK, pv: pencere([0, 320, -210, 0], goz, 40, 900), goz, golge: { m: [160, -90, 40], r: 215 }, zemin: 0xa39a86, l });
  });
  return { el, guncelle: (y) => { d = y; bas = performance.now() - (y.gec ?? 0); u.uyan(y.g ? 1900 : 1200); }, kapat: () => { u.kapat(); m.kapat(); } };
}
