// Garaj — Yüksek İrtifa'nın 3B sahnesi: gün batımında dağların üstünden yükselen jet. Uçuş düzlemi z = 0, sahne yüksekliği 240 birim.
import { AZAMI, KOSU } from '../ucus/tur.js';
import { motorKur } from '../../uc/motor.js';
import { sekil, levhaModeli } from '../../uc/sekil.js';
import { yerlestir, pencere, arasi } from '../../uc/matris.js';
import { carp4 } from '../gece/motor.js';

const H = 240; const BOL = 900; const YER = -206; const ARKA = -1000; const GOZ = 420; const TUR = Math.PI * 2;
const yumusak = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const kar = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
/** Arazi yüksekliği; x yönünde BOL ile tekrarlar, pist çevresi (z ≥ -90) düzdür. */
export function yukselti(x, z) {
  const a = (x / BOL) * TUR; const g = yumusak(-90, -420, z); const sivri = (v) => 1 - Math.abs(Math.sin(v)); if (g === 0) return 0;
  return g * (26 + 74 * sivri(a * 1.5 + z * 0.006) * (0.6 + 0.4 * Math.sin(a + z * 0.011)) + 52 * sivri(a * 3.5 - z * 0.012 + 1) + 20 * sivri(a * 8 + z * 0.03) + 9 * Math.sin(a * 13 - z * 0.05)) * (0.75 + 0.75 * yumusak(-300, -900, z));
}
/** Pist başından beri alınan yol (birim), s: saniye. Önce yavaş, sonra sabit hız. */
export const yol = (s) => 480 * (s - 4 * (1 - Math.exp(-s / 4)));
function arazi() {
  const renk = (u, w) => { const z = 260 + (ARKA - 260) * w; const h = yukselti(u * BOL, z); let c = kar([0.2, 0.36, 0.27], [0.3, 0.27, 0.42], yumusak(10, 90, h)); c = kar(c, [1, 0.86, 0.82], yumusak(128, 165, h) * 0.9); return [...kar(c, [0.86, 0.5, 0.5], 0.62 * yumusak(-250, ARKA, z)), 0]; };
  return sekil().yuzey(90, 60, (u, w) => { const z = 260 + (ARKA - 260) * w; return [u * BOL, yukselti(u * BOL, z), z]; }, renk).bitir();
}
function pist() { const s = sekil().kutu(420, 0.6, 0, 1400, 1.6, 74, 0, 0x3a3f55); for (let x = -240; x < 1100; x += 46) s.kutu(x, 1.6, 0, 24, 0.8, 2.6, 0, 0xfff3d6); for (let x = -260; x < 1110; x += 40) for (const z of [-39, 39]) s.kure(x, 2.4, z, 2, 2, 2, [1, 0.82, 0.35, 0.9], 4, 6); s.kutu(-120, 14, -92, 90, 28, 44, 2, 0xe9dcc8).kutu(-120, 30, -92, 98, 5, 50, 1, 0xd8563f).kutu(-20, 26, -96, 14, 52, 14, 1, 0xe9dcc8).kutu(-20, 56, -96, 24, 11, 24, 2, [0.55, 0.85, 1, 0.45]); return s.bitir(); }
function bulut() { const s = sekil(); for (const [x, y, z, r] of [[0, 0, 0, 20], [23, -3, 4, 15], [-24, -4, 2, 16], [10, 8, -6, 15], [-10, 6, 5, 14], [40, -7, 0, 9], [-42, -8, 0, 9]]) s.kure(x, y, z, r * 1.25, r * 0.72, r, 0xfff0ea, 9, 14); return s.bitir(); }
/** Jet +x yönüne bakar, boyu yaklaşık 62. Tekerlekler ayrı durur, kalkışta toplanır. */
export function jet() {
  const s = sekil(); const yatir = yerlestir(-30, 0, 0, 0, 0, -Math.PI / 2); s.ekle(sekil().torna([[0, 0], [3.6, 0], [5.4, 9], [6.4, 22], [6.2, 38], [4.6, 50], [2.2, 58], [0, 61]], 0xfff6de, 24).bitir(), yatir).ekle(sekil().torna([[4.7, 0], [6.55, 17], [6.75, 24], [6.5, 24]], 0xfa6a48, 24).bitir(), yatir);
  s.kure(13, 4.4, 0, 9.5, 4.2, 4, 0x1c3566, 10, 16).kutu(-7, 0, 0, 1, 1, 1, 0, 0xfff6de); const kanat = [[7, 0], [-9, 34], [-17, 34], [-13, 0]]; const kuyruk = [[-19, 0], [-27, 15], [-32, 15], [-29, 0]];
  for (const y of [1, -1]) for (const [l, yy, kalin, c, u] of [[kanat, -1.5, 1.7, 0xffb337, 34], [kuyruk, 1.5, 1.3, 0xfa6a48, 15]]) { const p = l.map(([x, z]) => [x, y * z]); if (y < 0) p.reverse(); s.ekle(sekil().levha(p, 0, kalin, c).bitir(), yerlestir(0, yy, 0, Math.PI / 2 + y * 0.09)); if (u === 34) s.kure(-13, -1.5 - 3, y * 33.5, 4.5, 1.2, 1.2, 0xfa6a48, 6, 8); }
  s.levha([[-16, 4], [-29, 21], [-34, 21], [-30, 3]], -0.8, 1.6, 0xfa6a48).kutu(-30, 17, 0, 6, 2.4, 1.8, 0.4, 0xfff6de); for (const z of [-7.4, 7.4]) s.ekle(sekil().torna([[2.6, 0], [3.6, 2], [3.8, 13], [3, 16], [2.4, 15], [0, 14]], 0x34406b, 16).bitir(), yerlestir(-22, -1, z, 0, 0, -Math.PI / 2)); return s.bitir();
}
const teker = () => { const s = sekil(); for (const [x, z] of [[17, 0], [-9, 7], [-9, -7]]) s.cubuk([x, -4, z], [x, -10, z], 0.8, 0xb9c3cc, 6).ekle(sekil().silindir(0, -1.2, 0, 2.8, 2.4, 0x22252a, 14).bitir(), yerlestir(x, -10.5, z, Math.PI / 2)); return s.bitir(); };
function gokDokusu(m) {
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'); const f = g.createLinearGradient(0, 0, 0, 512); for (const [k, r] of [[0, '#0d1540'], [0.3, '#27357c'], [0.52, '#7a4f93'], [0.68, '#d8687c'], [0.82, '#ff9a6c'], [1, '#ffc58a']]) f.addColorStop(k, r); g.fillStyle = f; g.fillRect(0, 0, 512, 512);
  let n = 11; const rast = () => { n = (n * 16807) % 2147483647; return n / 2147483647; }; for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(255,255,255,${0.25 + rast() * 0.6})`; g.fillRect(rast() * 512, rast() * 190, 1.4, 1.4); } return m.doku(c);
}
function gunesDokusu(m) { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); const f = g.createRadialGradient(128, 128, 0, 128, 128, 128); for (const [k, r] of [[0, 'rgba(255,240,200,1)'], [0.3, 'rgba(255,214,150,1)'], [0.33, 'rgba(255,190,130,.5)'], [1, 'rgba(255,170,120,0)']]) f.addColorStop(k, r); g.fillStyle = f; g.fillRect(0, 0, 256, 256); return m.doku(c); }
const BULUT = Array.from({ length: 14 }, (_, i) => [(i * 397) % 1500, 95 + ((i * 53) % 330), -130 - ((i * 97) % 420), 0.7 + ((i * 7) % 5) * 0.16]);

/** Sahneyi kurar; 3B yoksa null. kare(durum) her ekran karesinde çağrılır. */
export function irtifaSahne(alan) {
  const el = document.createElement('canvas'); el.setAttribute('aria-hidden', 'true'); const m = motorKur(el); if (!m) return null; alan.replaceChildren(el);
  const A = { arazi: m.ag(arazi()), pist: m.ag(pist()), bulut: m.ag(bulut()), jet: m.ag(jet()), teker: m.ag(teker()), levha: m.ag(levhaModeli()), top: m.ag(sekil().kure(0, 0, 0, 1, 1, 1, 0xffffff, 10, 14).bitir()), boru: m.ag(sekil().silindir(0, 0, 0, 1, 1, 0xffffff, 8).bitir()) }; const gok = gokDokusu(m); const gunes = gunesDokusu(m); let iz = []; let eskiYol = 0; let eskiAlt = 0; let eskiNo = null; let egim = 0; let son = performance.now();
  return {
    kapat: () => m.kapat(),
    kare(d) {
      const n = performance.now(); const dt = Math.min(0.1, (n - son) / 1000); son = n; const W = H * Math.max(0.6, (el.clientWidth || 360) / (el.clientHeight || 240)); const biten = d.ad === 'bitti' ? d.gecen / 1000 : 0; const s = Math.max(0, (d.ms + KOSU) / 1000) + biten; const D = yol(s); if (d.n !== eskiNo) { eskiNo = d.n; iz = []; eskiYol = D; egim = 0; }
      const ucuyor = d.ad === 'havada' || d.ad === 'bitti'; const t = ucuyor ? Math.log(Math.max(1, d.kat / 100)) / Math.log(AZAMI / 100) : 0; const kalk = ucuyor ? yumusak(0, 2.4, d.ms / 1000) : 0; const alt = 40 * kalk + 420 * t; const kacis = biten * biten * 260;
      const x = W * (0.24 + 0.1 * kalk + 0.36 * t) + kacis; const y = YER + 14 + 62 * kalk + 34 * t + kacis * 0.62 + (ucuyor ? Math.sin(n / 700) * 1.6 : 0); const z = -kacis * 0.7; const hedef = kalk > 0.02 ? 0.12 + 0.3 * Math.sin(Math.min(1, kalk) * Math.PI) + 0.16 * t + (biten ? 0.4 : 0) : 0; egim += (hedef - egim) * Math.min(1, dt * 5);
      const G = yerlestir(x, y, z, ucuyor ? Math.sin(n / 1100) * 0.1 - 0.16 * kalk : 0, 0.16, egim); const zemin = YER - alt; const l = [{ a: A.levha, m: yerlestir(W / 2, -150, -1300, 0, 0, 0, [W * 2.6 + 200, 520, 1]), d: gok, i: 0.62, p: 0, g: false }, { a: A.levha, m: yerlestir(W * 0.5 + 330 - t * 60, -40 - alt * 0.35, -1200, 0, 0, 0, [230, 230, 1]), d: gunes, dm: 2, i: 0.8, p: 0, g: false }];
      const yari = (W / 2) * ((GOZ - ARKA) / GOZ) + 40; for (let i = Math.floor((D + W / 2 - yari) / BOL); i * BOL - D < W / 2 + yari; i++) l.push({ a: A.arazi, m: yerlestir(i * BOL - D, zemin, 0), p: 0.08 }); if (D < 1500) l.push({ a: A.pist, m: yerlestir(W * 0.24 - D, zemin, 0), p: 0.2 });
      for (const [bx, by, bz, b] of BULUT) { const k = W * 1.4 + 500; l.push({ a: A.bulut, m: yerlestir(((((bx - D * 0.9 + 200) % k) + k) % k) - 250, zemin + by, bz, 0, bx, 0, b * 1.5), r: 0xffd9d2, p: 0.1, i: 0.18, g: false }); }
      l.push({ a: A.jet, m: G, p: 0.75 }); if (kalk < 1) l.push({ a: A.teker, m: carp4(G, yerlestir(0, 9 * yumusak(0.3, 0.95, kalk), 0)), p: 0.4 }); const guc = d.ad === 'giris' || d.ad === 'acik' ? 0.25 : biten ? 1.7 : 1; for (const q of [-7.4, 7.4]) { l.push({ a: A.top, m: carp4(G, yerlestir(-23, -1, q, 0, 0, 0, [2.2, 2.1, 2.1])), r: 0xffe9a8, i: 1, g: false }); const b = (9 + Math.sin(n / 23 + q) * 2.4) * guc; l.push({ a: A.top, m: carp4(G, yerlestir(-23 - b * 0.8, -1, q, 0, 0, 0, [b, 2, 2])), r: 0xff9a3c, i: 1, s: 0.75, g: false }); }
      const kay = D - eskiYol; eskiYol = D; const dus = alt - eskiAlt; eskiAlt = alt; for (const p of iz) { p[0] -= kay * 0.55; p[1] -= dus * 0.4; } if (ucuyor && !(iz.length && Math.hypot(iz.at(-1)[0] - x, iz.at(-1)[1] - y) < 7)) iz.push([x - 25 * Math.cos(egim), y - 25 * Math.sin(egim), z]); while (iz.length && (iz[0][0] < -160 || iz.length > 90)) iz.shift();
      for (let i = 1; i < iz.length; i++) if (Math.hypot(iz[i][0] - iz[i - 1][0], iz[i][1] - iz[i - 1][1]) > 0.5) l.push({ a: A.boru, m: arasi(iz[i - 1], iz[i], 0.6 + (iz.length - i) * 0.035), r: 0xffe6b0, i: 0.7, s: Math.max(0.04, 0.55 * (i / iz.length)), g: false });
      const goz = [W / 2, -104 + Math.sin(n / 2600) * 5, GOZ]; m.ciz({ gun: [0.35, 0.8, 0.6], gunR: [1.55, 1.15, 0.85], ust: [0.46, 0.45, 0.66], alt: [0.5, 0.32, 0.34], pv: pencere([0, W, -H, 0], goz, 40, 2600), goz, golge: { m: [x, y - 20, 0], r: 150 }, zemin: 0x27357c, l });
    },
  };
}
