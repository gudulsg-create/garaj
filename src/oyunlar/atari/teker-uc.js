// Garaj — Koliye Düşür'ün 3B sahnesi: halının üstünde taşınma kolisi, arkada koltuklu garaj, eşyayı tutan oyuncak kıskaç.
import { W, H, CIZGI, BIRAKMA_Y, TEKER, sigdir } from './teker.js';
import { motorKur } from '../../uc/motor.js';
import { sekil, silindirModeli } from '../../uc/sekil.js';
import { yerlestir, pencere, arasi } from '../../uc/matris.js';
import { GARAJ_ISIK } from '../../uc/ortak.js';
import { carp4 } from '../gece/motor.js';
import { YUVARLAK_MODEL, salonParcasi } from '../../uc/garaj-esya.js';

const ARKA = -84; const KARTON = 0xc9955c; const KOYU_K = 0xb07f49; const BANT = 0xe8cf9f; const ISARET = 0x8a5a30;
/** Önü açık karton koli: arka yüz, yanlar, dışa kıvrık kapaklar. */
function koli() {
  const s = sekil(); const boy = H - CIZGI - 14; const y = -CIZGI - 14 - boy / 2;
  s.kutu(W / 2, y, ARKA - 4, W + 20, boy, 8, 1, KARTON).kutu(W / 2, y, ARKA + 0.6, 34, boy, 1.2, 0, BANT).kutu(W / 2, -H - 6, -24, W + 28, 12, 150, 2, KOYU_K); for (let i = 0; i < 24; i++) s.kutu(i * 16 - 4, y, ARKA + 0.4, 1, boy, 0.8, 0, KOYU_K);
  for (const x of [-1, 1]) { s.kutu(W / 2 + x * (W / 2 + 7), y, -24, 14, boy, 128, 2, x < 0 ? 0xbd8950 : 0xc08d55); s.ekle(sekil().kutu(x * 34, 0, 0, 70, 7, 124, 2, 0xd6a46c).bitir(), yerlestir(W / 2 + x * (W / 2 + 8), -CIZGI - 14, -24, 0, 0, x * -0.5)); }
  s.ekle(sekil().kutu(0, 26, 0, W + 10, 54, 6, 1, 0xd6a46c).bitir(), yerlestir(W / 2, -CIZGI - 14, ARKA - 4, -0.9));
  for (const x of [66, 98]) s.levha([[x - 13, -300], [x + 13, -300], [x, -276]], ARKA + 1, 1, ISARET).kutu(x, -314, ARKA + 1, 9, 28, 1, 0, ISARET); s.kutu(82, -334, ARKA + 1, 70, 5, 1, 0, ISARET); // bu yüz yukarı
  s.torna([[0, 0], [15, 0], [15, 1], [0, 1]], ISARET, 24, 0, 0, 0); return s.bitir();
}
const kiskac = () => sekil().kutu(0, 0, 0, 34, 13, 26, 5, 0xffc531).kutu(0, -8, 0, 20, 6, 16, 2, 0xd8432f).kure(0, 9, 0, 6, 6, 6, 0x2a2f38, 8, 12).kure(-9, 1, 13, 3, 3, 2, 0x2a2f38, 6, 8).kure(9, 1, 13, 3, 3, 2, 0x2a2f38, 6, 8).bitir();
const parmak = () => sekil().cubuk([0, 0, 0], [0.62, -0.42, 0], 0.085, 0xffc531, 10).kure(0.62, -0.42, 0, 0.1, 0.1, 0.1, 0xd8432f, 6, 10).cubuk([0.62, -0.42, 0], [0.56, -1, 0], 0.07, 0xffc531, 10).kure(0.56, -1, 0, 0.09, 0.09, 0.09, 0x2a2f38, 6, 10).bitir();

/** Sahneyi kurar; 3B yoksa null. ciz(s, x, elde): x parmağın yeri, elde bırakılabilirse true. */
export function tekerSahne(tuval) {
  const m = motorKur(tuval); if (!m) return null; const M = YUVARLAK_MODEL.map((f) => m.ag(f()));
  const A = { salon: m.ag(salonParcasi()), koli: m.ag(koli()), kiskac: m.ag(kiskac()), parmak: m.ag(parmak()), boru: m.ag(silindirModeli()), kure: m.ag(sekil().kure(0, 0, 0, 1, 1, 1, 0xffffff, 6, 10).bitir()) };
  let kx = W / 2; let hizi = 0; let ac = 0; const dogus = new Map(); let son = performance.now();
  function ciz(s, x, elde) {
    const n = performance.now(); const dt = Math.min(0.05, (n - son) / 1000); son = n; const sar = Math.sin(n / 24) * (s.sarsinti ?? 0) * 9; const T = yerlestir(sar, 0, 0, 0, 0, sar * 0.0016);
    const l = [{ a: A.salon, m: yerlestir(-70, -192, -330, 0, 0, 0, 62), p: 0.12 }, { a: A.koli, m: T, p: 0.08 }];
    const koy = (k, tx, ty, aci, o = 1, ez = 0) => { const { r } = TEKER[k]; const d = k === 0 || k === 6 ? Math.min(r, 50) : k === 9 ? r * 1.3 : Math.min(r, 42 + r * 0.2); l.push({ a: M[k], m: carp4(T, carp4(yerlestir(tx, -ty, k === 6 ? -16 : -4, 0, 0, 0, [r * o * (1 + ez * 0.1), r * o * (1 - ez * 0.12), d * o]), yerlestir(0, 0, 0, 0, 0, -aci))), p: k === 5 || k === 0 ? 0.85 : k === 1 || k === 3 ? 0.65 : 0.2, k: k === 1 ? 0.35 : 0 }); };
    for (const t of s.teker) { if (!dogus.has(t.id)) dogus.set(t.id, n); const y = Math.min(1, (n - dogus.get(t.id)) / 260); koy(t.k, t.x, t.y, t.aci, t.yas < 0.05 && t.y < CIZGI ? 1 : 0.62 + 0.38 * Math.sin(y * 2.3) / Math.sin(2.3), t.ez ?? 0); }
    if (dogus.size > 200) dogus.clear();
    // Kıskaç: yaylı takip eder, savrulur, bırakınca parmakları açılır
    const hedef = sigdir(s, x); hizi += ((hedef - kx) * 420 - hizi * 34) * dt; kx += hizi * dt; const { r } = TEKER[s.eldeki]; const tut = elde && s.bekle <= 0; ac += ((tut ? 0 : 1) - ac) * Math.min(1, dt * 16); const by = tut ? BIRAKMA_Y - r * 0.55 - 14 : 6; const egim = Math.max(-0.35, Math.min(0.35, -hizi * 0.0009)); const K = yerlestir(kx, -by, -8, 0, 0, egim);
    l.push({ a: A.kiskac, m: K, p: 0.55 }, { a: A.boru, m: arasi([kx - Math.sin(egim) * 10, -by + 8, -8], [kx, 60, -8], 1.7), r: 0x4a4f57, p: 0.4 }); for (const y of [0, 1, 2]) l.push({ a: A.parmak, m: carp4(K, carp4(yerlestir(0, -8, 0, 0, y * 2.094 + 0.52), yerlestir(0, 0, 0, 0, 0, 0.1 + ac * 0.5, Math.max(15, Math.min(30, r * 0.9))))), p: 0.5 });
    if (tut) { koy(s.eldeki, hedef, BIRAKMA_Y, egim * -1.5); for (let y = BIRAKMA_Y + r + 14; y < H - 8; y += 22) l.push({ a: A.kure, m: yerlestir(hedef, -y, -40, 0, 0, 0, 2.3), r: 0xfff6e0, i: 0.8, g: false }); }
    const kotu = s.tasma > 0.2; const nabiz = kotu ? 0.6 + 0.4 * Math.sin(n / 60) : 0.55; for (let i = 0; i < 12; i++) l.push({ a: A.boru, m: carp4(T, arasi([i * 30 + 6, -CIZGI, 24], [i * 30 + 24, -CIZGI, 24], kotu ? 2.6 : 1.6)), r: kotu ? 0xff3226 : 0xf4b52a, i: nabiz, g: false });
    for (const p of s.pat) { const o = Math.min(1, p.t / 0.6); const say = 12 + Math.min(8, (p.kat ?? 1) * 2); for (let i = 0; i < say; i++) { const a = (i / say) * Math.PI * 2 + p.k; const d = p.r * 0.8 + (1 - (1 - o) ** 3) * (40 + (i % 3) * 16); l.push({ a: A.kure, m: yerlestir(p.x + Math.cos(a) * d, -p.y + Math.sin(a) * d - o * o * 26, 30, 0, 0, 0, (4 + (i % 3)) * (1 - o)), r: [0xffd23f, 0xff8a5a, 0x7fe0d0, 0xfff6e0][i % 4], i: 0.8, g: false }); } }
    const goz = [W / 2 + (kx - W / 2) * 0.12, -H * 0.36, 720]; m.ciz({ ...GARAJ_ISIK, gun: [-0.22, 0.5, 1], gunR: [1.95, 1.72, 1.4], pv: pencere([0, W, -H, 0], goz, 80, 1600), goz, golge: { m: [W / 2, -H / 2, -40], r: 350 }, zemin: 0x3c5a58, l });
  }
  return { ciz, kapat: m.kapat };
}
