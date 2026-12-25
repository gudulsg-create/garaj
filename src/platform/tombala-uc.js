// Garaj — tombalanın 3B çekilişi: telli küre, içinde dönen toplar, öne yuvarlanan sayı. Pencere 360 × 120.
import { motorKur } from '../uc/motor.js';
import { sekil, diskModeli } from '../uc/sekil.js';
import { yerlestir, pencere } from '../uc/matris.js';
import { carp4 } from '../oyunlar/gece/motor.js';
import { GARAJ_ISIK } from '../uc/ortak.js';
import { uyanik } from '../uc/sahne.js';

const RENK = [0xd8322a, 0xe8792b, 0xf2b41f, 0x3f9d4b, 0x1f8f9a, 0x2a66c4, 0x7a45b8, 0xc43f86, 0x7a4a2a]; const KURE = [292, -58, 0];
function sayiDokusu(m) { // 0–90, 10 × 10 göz
  const c = document.createElement('canvas'); c.width = c.height = 960; const g = c.getContext('2d'); let d = null; const ciz = () => { g.clearRect(0, 0, 960, 960); g.textAlign = 'center'; g.textBaseline = 'middle'; for (let i = 0; i <= 90; i++) { const x = (i % 10) * 96 + 48; const y = Math.floor(i / 10) * 96 + 48; g.fillStyle = '#fffaf0'; g.beginPath(); g.arc(x, y, 46, 0, 7); g.fill(); g.fillStyle = '#141210'; g.font = '800 56px Manrope,sans-serif'; g.fillText(String(i), x, y + 3); if (i === 6 || i === 9 || i === 66 || i === 68 || i === 89 || i === 86) g.fillRect(x - 14, y + 27, 28, 4); } d = m.doku(c, d ?? undefined); };
  ciz(); document.fonts?.ready?.then(() => { try { ciz(); } catch { /* sahne kapanmış */ } }); return { doku: d, bolge: (i) => [(i % 10) / 10, Math.floor(i / 10) / 10, 0.1, 0.1] };
}
/** Kalıcı sahne; 3B yoksa null. guncelle({sayi, son: [önceki sayılar], sayac}) */
export function tombalaSahne() {
  const el = document.createElement('canvas'); el.className = 'tb-uc'; el.setAttribute('aria-hidden', 'true'); const m = motorKur(el); if (!m) return null; const kafes = sekil(); for (let i = 0; i < 4; i++) kafes.ekle(sekil().simit(0, 0, 0, 49, 1, 0xe8c04a).bitir(), yerlestir(0, 0, 0, 0, (i * Math.PI) / 4)); for (const y of [-26, 0, 26]) kafes.ekle(sekil().simit(0, 0, 0, Math.sqrt(49 * 49 - y * y), 1, 0xe8c04a).bitir(), yerlestir(0, y, 0, Math.PI / 2));
  const ayak = sekil().kutu(150, -124, -30, 760, 10, 170, 2, 0x127a4a).kutu(292, -116, 0, 76, 8, 44, 3, 0x5a2f16); for (const x of [-55, 55]) ayak.cubuk([292 + x, -114, 0], [292 + x, -58, 0], 3.4, 0x8a4a20, 12).kure(292 + x, -58, 0, 6, 6, 6, 0xe8c04a, 8, 12); ayak.cubuk([347, -58, 0], [358, -58, 0], 2.6, 0xe8c04a, 8).cubuk([356, -58, 0], [356, -34, 8], 2.6, 0xe8c04a, 8).kure(356, -32, 8, 5, 5, 5, 0xc9281f, 8, 12).kutu(178, -114, 4, 126, 5, 26, 2, 0x5a2f16);
  const M = { ayak: m.ag(ayak.bitir()), kafes: m.ag(kafes.bitir()), top: m.ag(sekil().kure(0, 0, 0, 1, 1, 1, 0xffffff, 16, 24).bitir()), disk: m.ag(diskModeli(0.37)) }; const sayi = sayiDokusu(m); let d = null; let an = -1e4; let eski = null; let aci = 0; let sonKare = 0;
  const ic = Array.from({ length: 30 }, (_, i) => { const r = 14 + ((i * 7) % 24); const a = i * 2.4; const y = (((i * 5) % 30) - 15) * 1.3; return [Math.cos(a) * r, y * 0.8 - 6, Math.sin(a) * r, RENK[i % 9], 0.7 + ((i * 3) % 7) / 9]; });
  const top = (l, n, x, y, z, r, don = 0, renk = null) => { const q = yerlestir(x, y, z, don * 0.4, don, 0, r); l.push({ a: M.top, m: q, r: renk ?? RENK[Math.min(8, Math.floor(n / 10))], p: 0.95 }, { a: M.disk, m: carp4(q, yerlestir(0, 0, 0.8, 0, 0, 0, 0.62)), d: sayi.doku, dk: sayi.bolge(n), p: 0.8, g: false }); };
  const u = uyanik(el, (n) => {
    if (!d) return; const dt = Math.min(50, n - sonKare); sonKare = n; const t = (n - an) / 1000; const hiz = t < 1.6 ? 1 : Math.max(0, 1 - (t - 1.6) / 0.9); aci += dt * 0.0032 * hiz; const l = [{ a: M.ayak, m: yerlestir(0, 0, 0), p: 0.4 }, { a: M.kafes, m: yerlestir(...KURE, aci, 0, Math.PI / 2), p: 0.8, k: 0.8 }];
    for (const [x, y, z, r, f] of ic) { const a = aci * f * 1.5; const c = Math.cos(a); const s = Math.sin(a); const zip = Math.abs(Math.sin(aci * 3 * f + x)) * 12 * hiz; l.push({ a: M.top, m: yerlestir(KURE[0] + x * c - z * s, KURE[1] + y + zip, x * s + z * c, 0, 0, 0, 8), r, p: 0.8 }); }
    const k = Math.min(1, Math.max(0, t / 0.85)); const e = 1 - (1 - k) ** 3; if (d.sayi) top(l, d.sayi, 285 + (58 - 285) * e, -96 + 34 * e + Math.sin(k * Math.PI) * 26, 20 + 14 * e, 11 + 35 * e, (1 - e) * 12); else top(l, Math.min(90, d.sayac), 58, -62, 34, 46, Math.sin(n / 500) * 0.12, 0xffd23f);
    d.son.slice(0, 5).forEach((x, i) => top(l, x, 128 + (i + (d.sayi ? e - 1 : 0)) * 25, -100, 6, 11.2)); l.push({ a: M.top, m: yerlestir(...KURE, 0, 0, 0, 48), r: 0xdff1fa, s: 0.13, p: 1 }); const goz = [180, -20, 520]; m.ciz({ ...GARAJ_ISIK, gun: [-0.5, 0.9, 0.9], pv: pencere([0, 360, -120, 0], goz, 60, 900), goz, golge: { m: [180, -60, 0], r: 200 }, zemin: 0x0f4f35, l });
  });
  return { el, guncelle(y) { d = y; if (y.sayi !== eski) { an = eski === null && y.sayi ? -1e4 : performance.now(); eski = y.sayi; } u.uyan(2600); }, kapat: () => { u.kapat(); m.kapat(); } };
}
