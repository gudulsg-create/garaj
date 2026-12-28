// Garaj — Kapak Maçı'nın 3B sahnesi: ahşap sehpada çuha saha, cilalı çerçeve, filelı kaleler, gazoz kapakları, cam misket; çevrede çay, çekirdek, gazoz şişesi.
import { EN, BOY, KALE, MISKET, yaricap } from '../masa/kapak.js';
import { motorKur } from '../uc/motor.js';
import { sekil, sakli, levhaModeli, diskModeli, silindirModeli } from '../uc/sekil.js';
import { yerlestir, arasi } from '../uc/matris.js';
import { cayBardagi, DOSEME_MODEL } from '../uc/garaj-esya.js';
import { PAY, TAHTA, YUK, kapakKamera } from './kapak-kamera.js';
import { ahsapDokusu, sahaDokusu, yuzCiz } from './kapak-doku.js';

const DIS = 21; const TAKIM = [0xd8281d, 0x1c5fc0]; const DIK = Math.PI / 2; const PIRINC = 0xe0ae4a; const ALT = -10; // sehpanın üstü
/** Birim gazoz kapağı: üstü hafif bombeli, eteği tırtıklı, +z'ye bakar. */
export const kapakModeli = sakli(() => {
  return sekil().yuzey(9, DIS * 6, (u, w) => { const a = w * Math.PI * 2; const e = Math.max(0, (u - 0.5) / 0.5); const r = u < 0.5 ? u * 1.62 : 0.81 + Math.sin(e * Math.PI / 2) * 0.13 + e ** 2 * 0.045 * Math.cos(a * DIS); return [r * Math.cos(a), r * Math.sin(a), u < 0.5 ? 0.44 - u * u * 0.08 : 0.42 - 0.42 * e ** 1.6]; }, 0xffffff).bitir();
});
/** Çerçeve ve kaleler. İç yüzleri tam oyun sınırındadır. */
export const kenarlar = sakli(() => {
  const s = sekil(); const Z = (YUK + ALT) / 2; const D = YUK - ALT; const AH = 0x6b3416; const tahta = (x0, x1, y0, y1) => s.kutu((x0 + x1) / 2, (y0 + y1) / 2, Z, x1 - x0, y1 - y0, D, 3.2, AH);
  const T = TAHTA; tahta(-T, 0, -BOY - T, T); tahta(EN, EN + T, -BOY - T, T); for (const x of [-T / 2, EN + T / 2]) s.kutu(x, -BOY / 2, YUK, 2.2, BOY + T * 0.9, 1, 0.4, PIRINC);
  for (const [y, yon] of [[0, 1], [-BOY, -1]]) {
    const [a, b] = yon > 0 ? [y, y + T] : [y - T, y]; for (const [p, q] of [[-2, KALE[0] - 4], [KALE[1] + 4, EN + 2]]) { tahta(p, q, a, b); s.kutu((p + q) / 2, y + (yon * T) / 2, YUK, q - p - 4, 2.2, 1, 0.4, PIRINC); }
    s.kutu((KALE[0] + KALE[1]) / 2, y + yon * (PAY + 1), ALT + 9, KALE[1] - KALE[0] + 14, 5, 18, 1.6, AH); for (const x of [KALE[0] - 4.5, KALE[1] + 4.5]) s.kutu(x, y + yon * (PAY / 2 + 4), ALT + 9, 5, PAY - 4, 18, 1.6, AH);
    for (const x of [-T / 2, EN + T / 2]) s.ekle(sekil().silindir(0, 0, 0, 5.4, 2, PIRINC, 20, 0.8).bitir(), yerlestir(x, y + (yon * T) / 2, YUK, DIK));
    const U = 34; const F = 0xf4f6f8; for (const x of KALE) s.cubuk([x, y, -2], [x, y, U], 4.2, 0xffffff, 16).kure(x, y, U, 4.2, 4.2, 4.2, 0xffffff, 8, 12); s.cubuk([KALE[0], y, U], [KALE[1], y, U], 3.6, 0xffffff, 14);
    const ark = (t) => [y + yon * PAY * Math.min(1, 0.35 + t * 0.65), U - 1 - (U - 9) * t ** 1.7]; for (let i = 0; i <= 14; i++) { const x = KALE[0] + (i / 14) * (KALE[1] - KALE[0]); let o = [x, y, U]; for (let k = 0; k <= 4; k++) { const [q, z] = ark(k / 4); const p = [x, q, z]; s.cubuk(o, p, 0.42, F, 4); o = p; } }
    for (let k = 0; k <= 6; k++) { const [q, z] = ark(k / 6); s.cubuk([KALE[0], q, z], [KALE[1], q, z], 0.42, F, 4); } for (const x of KALE) for (let k = 1; k < 5; k++) { const z = (U * k) / 5; s.cubuk([x, y, z], [x, y + yon * PAY * 0.9, z * 0.72 + 3], 0.42, F, 4); }
  }
  return s.bitir();
});
/** Gazoz şişesi: taban y = 0, boyu 1, içi kehribar, etiketli. */
function siseModeli() {
  const G = 0x2f8f5b; return sekil().torna([[0, 0], [0.13, 0], [0.15, 0.02], [0.15, 0.2], [0.152, 0.2], [0.152, 0.46], [0.15, 0.46], [0.145, 0.52], [0.1, 0.66], [0.058, 0.78], [0.052, 0.93], [0.064, 0.935], [0.064, 0.965], [0.05, 0.97], [0.05, 1], [0, 1]], [G, G, G, 0xfff3d6, 0xe8482f, 0xfff3d6, 0x2a8354, 0x2f8f5b, 0x39a068, 0x39a068, 0x2f8f5b, 0x2f8f5b, 0x2f8f5b, 0x2f8f5b, 0x14321f], 32).bitir();
}
/** Pirinç kapak açacağı: yatay, boyu 1. */
function acacakModeli() {
  const s = sekil().kutu(0.5, 0.025, 0, 0.72, 0.05, 0.13, 0.024, 0x8a4f24).kutu(0.12, 0.025, 0, 0.12, 0.042, 0.1, 0.018, PIRINC); for (let i = 0; i < 22; i++) { const a = (i / 22) * Math.PI * 2; const b = ((i + 1) / 22) * Math.PI * 2; s.cubuk([-0.06 + 0.15 * Math.cos(a), 0.03, 0.13 * Math.sin(a)], [-0.06 + 0.15 * Math.cos(b), 0.03, 0.13 * Math.sin(b)], 0.032, PIRINC, 8); }
  for (const x of [0.28, 0.72]) s.silindir(x, 0.045, 0, 0.022, 0.012, PIRINC, 12); return s.bitir();
}
export const sahneEsyasi = sakli(() => ({ bardak: cayBardagi(), cekirdek: DOSEME_MODEL[2](), deste: DOSEME_MODEL[3](), sise: siseModeli(), acacak: acacakModeli() }));
/** Eşyaların yeri: [model, x, y, dönüş, büyüklük, parlaklık, metallik] */
const ESYA = [['bardak', 48, 92, 0.6, 118, 0.85, 0], ['cekirdek', 246, 104, 0.3, 112, 0.35, 0], ['sise', -118, 60, 0, 230, 0.95, 0.05], ['bardak', 62, -BOY - 96, 2.3, 112, 0.85, 0], ['acacak', 176, -BOY - 98, -0.35, 96, 0.8, 0.45], ['deste', 440, -120, 0.5, 130, 0.3, 0], ['cekirdek', -130, -330, 1.4, 120, 0.35, 0], ['sise', 452, 30, 1, 230, 0.95, 0.05], ['bardak', 430, -390, 1.1, 118, 0.85, 0]];
const BOS_KAPAK = [[262, -BOY - 62, 0.4, 0xf2b632], [286, -BOY - 98, 2.2, 0x2f9f68], [156, 88, 1.2, 0xf2b632]];

const KALE_YARI = (KALE[1] - KALE[0]) / 2; // çuha yalnız çerçevenin ve kalelerin içinde görünür
/** Sahneyi kurar; 3B yoksa null. boslukAl(): yazılara ayrılan {ust, alt} pikseli. */
export function kapakSahne(tuval, boslukAl = () => ({})) {
  const m = motorKur(tuval); if (!m) return null; const RB = [0x2faa66, 0xf0a51e, 0xdff3e4]; const E = sahneEsyasi();
  const A = { levha: m.ag(levhaModeli()), disk: m.ag(diskModeli(0.02)), kapak: m.ag(kapakModeli()), kenar: m.ag(kenarlar()), boru: m.ag(silindirModeli()), kure: m.ag(sekil().kure(0, 0, 0, 1, 1, 1, 0xffffff, 8, 12).bitir()), halka: m.ag(sekil().simit(0, 0, 0, 1, 0.075, 0xffffff).bitir()), koni: m.ag(sekil().torna([[0, 0], [1, 0], [0, 1.5]], 0xffffff, 16).bitir()) }; for (const k of Object.keys(E)) A[k] = m.ag(E[k]);
  A.misket = m.ag(sekil().yuzey(20, 28, (u, w) => { const a = u * Math.PI; const b = w * Math.PI * 2; return [Math.sin(a) * Math.cos(b), Math.sin(a) * Math.sin(b), Math.cos(a)]; }, (u, w) => { const k = (((w * 4 + u * 1.6) % 1) + 1) % 1; const c = RB[k < 0.24 ? 0 : k > 0.5 && k < 0.68 ? 1 : 2]; return [(c >> 16 & 255) / 255, (c >> 8 & 255) / 255, (c & 255) / 255, 0.06]; }).bitir());
  const ahsap = m.doku(ahsapDokusu()); let zemin = null; let yagAdi = null; let kamera = null; let kameraAdi = ''; const aci = new Array(MISKET).fill(0); const eski = [];
  // kapak yüzleri; fotoğraf sonradan gelirse yenilenir
  const yuzler = [0, 1, 2, 3].map((n) => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); let son = null; let d = null; return (kafa) => { const k = n % 2 ? '' : kafa?.anahtar() ?? ''; if (k !== son || !d) { son = k; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 256, 256); g.setTransform(1, 0, 0, 1, 128, 128); yuzCiz(g, 127, n >> 1, n % 2 === 0, kafa); d = m.doku(c, d ?? undefined); } return d; }; });
  const kam = () => { const en = tuval.clientWidth || 2; const boy = tuval.clientHeight || 2; const { ust = 0, alt = 0 } = boslukAl(); const ad = `${en}|${boy}|${ust}|${alt}`; if (ad !== kameraAdi) { kameraAdi = ad; kamera = kapakKamera({ en, boy, ust, alt }); } return kamera; };
  const sabit = []; for (const x of [-1, 0, 1]) for (const y of [-1, 0, 1]) sabit.push({ a: A.levha, m: yerlestir(EN / 2 + x * 900, -BOY / 2 + y * 900, ALT, 0, 0, 0, 450), d: ahsap, dk: [x ? 1 : 0, y ? 1 : 0, x ? -1 : 1, y ? -1 : 1], p: 0.08 });
  for (const [k, x, y, a, o, p, me] of ESYA) sabit.push({ a: A[k], m: yerlestir(x, y, ALT, DIK, 0, a, o), p, k: me }); for (const [x, y, a, r] of BOS_KAPAK) sabit.push({ a: A.kapak, m: yerlestir(x, y, ALT + 0.4, 0, 0, a, 15), r, p: 0.9, k: 0.4 }); sabit.push({ a: A.kenar, m: yerlestir(0, 0, 0), p: 0.75 });

  const KALE_ICI = [PAY / 2, -BOY - PAY / 2].map((y) => ({ a: A.levha, m: yerlestir(EN / 2, y, 0, 0, 0, 0, [KALE_YARI, PAY / 2, 1]), r: 0x0c3f22 }));

  /** d: {yer, yag, ters, b, bende, nisan, uzak, kafalar} */
  function ciz(d) {
    const yag = d.yag.join(';'); if (yagAdi !== yag) { yagAdi = yag; zemin = m.doku(sahaDokusu(d.yag), zemin ?? undefined); } const t = d.ters; const yer = ([x, y]) => (t ? [EN - x, y - BOY] : [x, -y]); const orta = BOY / 2; const an = performance.now();
    const l = [...sabit, { a: A.levha, m: yerlestir(EN / 2, -orta, 0, 0, 0, t ? Math.PI : 0, [EN / 2, orta, 1]), d: zemin, dk: [0, PAY / (BOY + 2 * PAY), 1, BOY / (BOY + 2 * PAY)], p: 0.08 }, ...KALE_ICI];
    for (const q of d.yag) { const [x, y] = yer(q); l.push({ a: A.disk, m: yerlestir(x, y, 0.35, 0, 0, 0, [q[2] * 0.97, q[2] * 0.97, 60]), r: 0xffb347, s: 0.16, p: 1, g: false }); }
    for (let i = 0; i < MISKET; i++) {
      const [x, y] = yer(d.yer[i]); const r = yaricap(i); const tk = i < 4 ? 0 : 1; const o = eski[i]; if (o) { const yol = Math.hypot(x - o[0], y - o[1]); if (yol > 0.02 && yol < 40) aci[i] += (x - o[0] >= 0 ? -1 : 1) * yol * 0.035; else if (yol >= 40) aci[i] = 0; if (i % 4 === 0) aci[i] = 0; } // kalecideki yüz hep dik durur
      eski[i] = [x, y];
      const benim = d.bende && tk === d.b; const tut = benim && d.nisan?.i === i % 4; const z = tut ? 3 : 0.4 + (d.yer[i][4] ?? 0); const solgun = d.bende && !benim;
      l.push({ a: A.kapak, m: yerlestir(x, y, z, 0, 0, aci[i], r), r: solgun ? [0xb5453c, 0x3f659c][tk] : TAKIM[tk], p: 0.95, k: 0.45 }, { a: A.disk, m: yerlestir(x, y, z + r * 0.44 + 0.3, 0, 0, aci[i], [r - 3.4, r - 3.4, 20]), d: yuzler[tk * 2 + (i % 4 ? 1 : 0)](d.kafalar?.[tk]), p: 0.8, g: false });
      if (benim && (!d.nisan || tut)) { const n = 0.5 + 0.5 * Math.sin(an / 260); l.push({ a: A.halka, m: yerlestir(x, y, 1.6, 0, 0, 0, [r + 4 + n * 2, r + 4 + n * 2, 14]), r: 0xffd23f, i: 0.7 + n * 0.3, g: false }); }
    }
    const [bx, by] = yer(d.yer[MISKET]); l.push({ a: A.misket, m: yerlestir(bx, by, 10, -by / 10, bx / 10, 0, 10), p: 1 });
    if (d.nisan) {
      const { i, dx, dy } = d.nisan; const g = Math.hypot(dx, dy); if (g >= 6) {
        const [x, y] = yer(d.yer[d.b * 4 + i]); const k = t ? -1 : 1; const ux = (k * dx) / g; const uy = (-k * dy) / g; const r = yaricap(i); const u = r + 14 + g * 0.95; const renk = g > 80 ? 0xff4a36 : g > 45 ? 0xffa928 : 0xffe04a; const z = 14; const kal = 2.6 + g * 0.022;
        l.push({ a: A.boru, m: arasi([x + ux * (r + 4), y + uy * (r + 4), z], [x + ux * u, y + uy * u, z], kal), r: renk, i: 0.45 }, { a: A.koni, m: arasi([x + ux * u, y + uy * u, z], [x + ux * (u + 10), y + uy * (u + 10), z], kal * 2.7), r: renk, i: 0.45 });
        const son = (g * d.uzak) / 100; for (let q = r + 7; q < son; q += 10) l.push({ a: A.kure, m: yerlestir(x - ux * q, y - uy * q, 4, 0, 0, 0, 1.2 + (1.6 * q) / d.uzak), r: 0xffffff, i: 0.85, g: false }); if (son > r + 6) l.push({ a: A.halka, m: yerlestir(x - ux * son, y - uy * son, 4, 0, 0, 0, 9), r: renk, i: 0.8, g: false });
      }
    }
    const { pv, goz } = kam(); m.ciz({ gun: [-0.55, 0.5, 1.05], gunR: [1.75, 1.55, 1.25], ust: [0.5, 0.52, 0.58], alt: [0.36, 0.31, 0.28], pv, goz, golge: { m: [EN / 2, -orta, 0], r: 420 }, zemin: 0x2a160c, l });
  }
  return { ciz, saha: (x, y) => kam().saha(x, y), kapat: m.kapat };
}
