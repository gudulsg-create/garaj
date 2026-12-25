// Garaj — şans çarkının 3B sahnesi: lastik kasnak, kabartma dilimler, ödül modelleri, yaylı ibre, ışıklı çerçeve ve saçılan ödül.
import { motorKur } from '../uc/motor.js';
import { sekil, cember, levhaModeli } from '../uc/sekil.js';
import { yerlestir, pencere } from '../uc/matris.js';
import { carp4 } from '../oyunlar/gece/motor.js';
import { GARAJ_ISIK, yaziDokusu } from '../uc/ortak.js';
import { uyanik } from '../uc/sahne.js';
import { CARK_SURE, carkAcisi, cubukNo, ibreItme } from './cark-mantik.js';

const PI = Math.PI; const DER = PI / 180; const YATIK = yerlestir(0, 0, 0, PI / 2); const ALTIN = 0xffc531; const KROM = 0xd5dce2; const KOYU = 0x23272c; const N = 8;
const DILIM_RENK = [0xffd23f, 0x2b3138, 0xf4efe2, 0xd0402f, 0xffd23f, 0x2b3138, 0xffb21a, 0xd0402f]; const YAZI_RENK = ['#191919', '#ffffff', '#191919', '#ffffff', '#191919', '#ffffff', '#191919', '#ffffff'];
const yatir = (s) => sekil().ekle(s.bitir(), YATIK);
const yay = (r, a, b, n) => Array.from({ length: n + 1 }, (_, i) => { const t = (a + ((b - a) * i) / n) * DER; return [Math.cos(t) * r, Math.sin(t) * r]; });

/** Dilim tepede durur; ortası (0, 0). Üstünde ince bir pah ve kabarık yüz var. */
function dilimModeli() { return sekil().levha([[0, 0.02], ...yay(0.9, 68, 112, 14)], 0, 0.14, [0.72, 0.72, 0.72]).levha([[0, 0.12], ...yay(0.865, 70.5, 109.5, 14)], 0.085, 0.05, 0xffffff).bitir(); }
function kasnakModeli() {
  const s = yatir(sekil().torna([[0.9, -0.12], [0.95, -0.17], [1.07, -0.16], [1.13, -0.1], [1.145, 0], [1.13, 0.1], [1.07, 0.16], [0.95, 0.17], [0.91, 0.13]], 0x24272c, 72));
  for (let i = 0; i < 44; i++) for (const y of [-1, 1]) { const a = ((i + (y > 0 ? 0.5 : 0)) / 44) * PI * 2; s.ekle(sekil().kutu(0, 0, 0, 0.06, 0.1, 0.12, 0, 0x353a41).bitir(), yerlestir(Math.cos(a) * 1.13, Math.sin(a) * 1.13, y * 0.075, 0, 0, a)); }
  return s.bitir();
}
function cubukModeli() { const s = yatir(sekil().torna([[0.885, 0.05], [0.9, 0.15], [0.935, 0.18], [0.965, 0.165]], KROM, 72)); for (let i = 0; i < 24; i++) { const a = (7.5 + i * 15) * DER; const [x, y] = [Math.cos(a) * 0.925, Math.sin(a) * 0.925]; s.cubuk([x, y, 0.12], [x, y, 0.27], 0.017, KROM, 10).kure(x, y, 0.275, 0.026, 0.026, 0.026, KROM, 8, 12); } for (let i = 0; i < N; i++) { const a = (22.5 + i * 45) * DER; s.cubuk([Math.cos(a) * 0.2, Math.sin(a) * 0.2, 0.1], [Math.cos(a) * 0.9, Math.sin(a) * 0.9, 0.1], 0.013, KROM, 8); } return s.bitir(); }
const gobekModeli = () => { const s = yatir(sekil().torna([[0.24, 0.05], [0.24, 0.13], [0.2, 0.18], [0.13, 0.2], [0, 0.2]], KROM, 40)); for (let i = 0; i < 5; i++) { const a = (i / 5) * PI * 2 + PI / 2; s.ekle(sekil().levha(cember(6, 0.032), 0, 0.05, 0x6f757c).bitir(), yerlestir(Math.cos(a) * 0.165, Math.sin(a) * 0.165, 0.19)); } return s.bitir(); };
const civataModeli = () => sekil().levha(cember(6, 0.115), 0.23, 0.1, ALTIN).ekle(sekil().torna([[0.085, 0], [0.085, 0.02], [0.05, 0.05], [0, 0.06]], ALTIN, 24).bitir(), carp4(yerlestir(0, 0, 0.27), YATIK)).bitir();
const cerceveModeli = () => yatir(sekil().torna([[1.17, -0.24], [1.37, -0.24], [1.4, -0.2], [1.4, 0.0], [1.36, 0.06], [1.22, 0.06], [1.18, 0.02], [1.17, -0.24]], 0xc22f22, 72).torna([[1.355, 0.05], [1.37, 0.085], [1.395, 0.05]], ALTIN, 72).torna([[1.18, 0.03], [1.2, 0.08], [1.225, 0.055]], ALTIN, 72)).bitir();
const ibreModeli = () => sekil().levha([[-0.12, 0.05], [-0.085, -0.13], [0, -0.44], [0.085, -0.13], [0.12, 0.05]], 0, 0.09, 0xf23a28).levha([[-0.07, 0.03], [-0.048, -0.12], [0, -0.33], [0.048, -0.12], [0.07, 0.03]], 0.05, 0.03, 0xffffff).ekle(sekil().torna([[0.15, -0.06], [0.15, 0.05], [0.11, 0.1], [0, 0.11]], ALTIN, 28).bitir(), YATIK).bitir();
function sahneModeli() {
  const s = sekil(); for (let i = 0; i < 9; i++) s.kutu(0, 1.75 - i * 0.42, -0.95, 10, 0.4, 0.1, 0.04, i % 2 ? 0x3d342b : 0x463c31);
  s.kutu(0, -2.02, 0.5, 10, 0.5, 3.2, 0.03, 0x5c5248).kutu(0, -1.72, -0.3, 1.9, 0.14, 0.8, 0.05, 0xf2b41f).kutu(0, -1.63, -0.3, 1.6, 0.08, 0.6, 0.03, KOYU);
  for (const x of [-1, 1]) { s.cubuk([x * 0.68, -1.62, -0.3], [x * 0.1, 0, -0.32], 0.075, 0xf2b41f, 14); for (let i = 0; i < 3; i++) { const u = 0.03 + i * 0.075; s.cubuk([x * (0.68 - 0.58 * u), -1.62 + 1.62 * u, -0.3], [x * (0.68 - 0.58 * (u + 0.035)), -1.62 + 1.62 * (u + 0.035), -0.3], 0.079, KOYU, 14); } }
  return s.bitir();
}
const paraModeli = () => yatir(sekil().torna([[0, -0.035], [0.1, -0.035], [0.115, -0.02], [0.115, 0.02], [0.1, 0.035], [0.088, 0.035], [0.082, 0.02], [0, 0.02]], [ALTIN, ALTIN, 0xd9971c, ALTIN, ALTIN, 0xd9971c, 0xffd860], 28)).kutu(0, 0, 0.026, 0.026, 0.09, 0.02, 0.008, 0x8a5a10).bitir();
const KALKAN = [[0, -0.17], [0.09, -0.1], [0.13, 0], [0.135, 0.11], [0, 0.155], [-0.135, 0.11], [-0.13, 0], [-0.09, -0.1]];
const ODUL = {
  kalkan: () => sekil().levha(KALKAN, 0, 0.05, KROM).levha(KALKAN.map(([x, y]) => [x * 0.78, y * 0.78]), 0.03, 0.03, 0x2f7fd6).kutu(0, -0.005, 0.05, 0.03, 0.17, 0.02, 0.008, 0xffffff).kutu(0, 0.025, 0.05, 0.13, 0.03, 0.02, 0.008, 0xffffff).bitir(),
  katla: () => sekil().levha([[-0.09, -0.02], [0.035, -0.02], [0.07, 0.17], [-0.03, 0.17]], 0, 0.06, 0xffe066).levha([[-0.05, -0.18], [0.1, 0.045], [-0.03, 0.045], [-0.045, -0.03]], 0, 0.06, 0xffe066).bitir(),
  cerceve: () => { const k = (r) => [[r, -r], [r, r], [-r, r], [-r, -r]]; return sekil().halka(k(0.15), k(0.105), 0, 0.07, ALTIN).levha(k(0.11), -0.015, 0.02, 0xbfe3f5).kure(0, 0.025, 0.01, 0.04, 0.045, 0.03, 0xe9b48a, 10, 14).kure(0, -0.075, 0, 0.075, 0.05, 0.03, 0x2f7fd6, 10, 14).bitir(); },
  bot: () => sekil().kutu(0, 0, 0, 0.27, 0.2, 0.12, 0.04, 0xc9d3dc).kutu(0, 0.005, 0.06, 0.2, 0.1, 0.02, 0.02, KOYU).kure(-0.05, 0.01, 0.075, 0.022, 0.022, 0.012, [0.3, 0.95, 1, 0.8], 8, 12).kure(0.05, 0.01, 0.075, 0.022, 0.022, 0.012, [0.3, 0.95, 1, 0.8], 8, 12).cubuk([0, 0.09, 0], [0, 0.16, 0], 0.01, KROM, 8).kure(0, 0.17, 0, 0.026, 0.026, 0.026, 0xf23a28, 8, 12).bitir(),
};
/** Para sayısı ve yerleri: büyük ödülde yığın büyür. */
const YIGIN = { c250: [[0, 0, 0]], c500: [[-0.06, -0.02, 0], [0.06, 0.02, 0.05]], c1000: [[-0.1, -0.04, 0], [0.1, -0.04, 0.02], [0, 0.05, 0.06]], c2500: [[-0.13, -0.05, 0], [0.13, -0.05, 0], [0, -0.06, 0.05], [-0.07, 0.06, 0.04], [0.07, 0.06, 0.07]] };

/** Kalıcı sahne; 3B yoksa null. dilimler: CARK. ses(ad): 'tik' | 'bitti'. */
export function carkSahnesi(dilimler, ses = () => {}) {
  const el = document.createElement('canvas'); el.className = 'gk-uc'; el.setAttribute('aria-hidden', 'true'); let m = null; try { m = motorKur(el); } catch { m = null; } if (!m) return null;
  const M = { sahne: m.ag(sahneModeli()), cember: m.ag(cerceveModeli()), kasnak: m.ag(kasnakModeli()), cubuk: m.ag(cubukModeli()), dilim: m.ag(dilimModeli()), gobek: m.ag(gobekModeli()), civata: m.ag(civataModeli()), ibre: m.ag(ibreModeli()), para: m.ag(paraModeli()), ampul: m.ag(sekil().kure(0, 0, 0, 0.036, 0.036, 0.036, 0xffffff, 8, 12).bitir()), levha: m.ag(levhaModeli()) };
  for (const [k, f] of Object.entries(ODUL)) M[k] = m.ag(f()); const yazi = yaziDokusu(m, dilimler.map((x) => x.kisa), { en: 256, boy: 96, punto: 80, renk: (i) => YAZI_RENK[i] });
  const sakin = matchMedia('(prefers-reduced-motion: reduce)').matches; let aci = 0; let tur = null; let kazanan = -1; let kazanma = -1e5; let itme = 0; let no = 0; let sonTik = 0; let sonKare = 0; let bak = 0; let bakH = 0; let tut = null; let ucan = []; let davet = false;
  const parca = (l, i, G, { one, sonuk, isi }) => {
    const T = carp4(G, carp4(yerlestir(0, 0, 0, 0, 0, -i * 45 * DER), yerlestir(0, 0, one))); const don = sonuk ? 0x8a8a8a : 0xffffff; const kis = (r) => (sonuk ? ((r >> 1) & 0x7f7f7f) : r);
    l.push({ a: M.dilim, m: T, r: kis(DILIM_RENK[i]), p: 0.6, k: i === 6 ? 0.55 : 0, i: isi }); l.push({ a: M.levha, m: carp4(T, yerlestir(0, 0.715, 0.115, 0, 0, 0, [0.262, 0.0985, 1])), d: yazi.doku, dk: yazi.bolge(i), dm: 2, g: false, p: 0.1, i: 0.15 });
    const x = dilimler[i]; if (x.coin) for (const [a, b, z] of YIGIN[x.id] ?? YIGIN.c250) l.push({ a: M.para, m: carp4(T, yerlestir(a, 0.45 + b, 0.155 + z, -0.15, 0.25)), r: don, p: 0.9, k: 0.45 }); else if (M[x.id]) l.push({ a: M[x.id], m: carp4(T, yerlestir(0, 0.45, 0.17, -0.1, 0.25)), r: don, p: 0.8 });
  };
  const u = uyanik(el, (n) => {
    const dt = Math.min(50, n - sonKare || 16); sonKare = n; let hiz = 0;
    if (tur) { const t = n - tur.bas; const once = aci; aci = carkAcisi(t, tur.dilim, tur.pay, tur.aci); hiz = Math.abs(aci - once) / dt; const y = cubukNo(aci); if (y !== no) { no = y; if (n - sonTik > 42) { sonTik = n; ses('tik'); } } if (t >= CARK_SURE) { const b = tur; tur = null; kazan(b.dilim, n); ses('bitti'); b.bitince(); } }
    const hedef = Math.min(1, ibreItme(aci) + (hiz > 0.12 ? 0.55 : 0)); itme = hedef > itme ? hedef : itme + (hedef - itme) * Math.min(1, dt / 45); bak += (bakH - bak) * Math.min(1, dt / 90);
    const s = (n - kazanma) / 1000; const acik = kazanan >= 0; const cik = acik ? 1 - Math.exp(-Math.max(0, s) * 7) * Math.cos(Math.max(0, s) * 13) : 0; const yakin = tur && !sakin ? Math.min(1, Math.max(0, ((n - tur.bas) / CARK_SURE - 0.62) / 0.3)) : acik && s < 0.9 && !sakin ? 1 - Math.max(0, s) / 0.9 : 0; const zum = yakin * yakin * (3 - 2 * yakin);
    const B = yerlestir(0, 0, 0, -0.07, -0.2 + bak, 0); const G = carp4(B, yerlestir(0, 0, 0, 0, 0, aci * DER)); const l = [{ a: M.sahne, m: yerlestir(0, 0, 0), p: 0.35 }, { a: M.cember, m: B, p: 0.7 }, { a: M.kasnak, m: G, p: 0.35 }, { a: M.cubuk, m: G, p: 0.95, k: 0.85 }, { a: M.gobek, m: G, p: 0.95, k: 0.8 }, { a: M.civata, m: G, p: 0.9, k: 0.5 }];
    for (let i = 0; i < N; i++) { const bu = i === kazanan; parca(l, i, G, { one: bu ? 0.1 * cik : 0, sonuk: acik && !bu, isi: bu ? 0.12 + 0.1 * Math.sin(n / 160) ** 2 : 0 }); }
    for (let i = 0; i < 32; i++) { const a = (i / 32) * PI * 2 + PI / 32; const yanik = acik && s < 6 ? Math.floor(n / 170) % 2 === i % 2 : (i + Math.floor(n / (tur ? 70 : 260))) % 4 === 0; l.push({ a: M.ampul, m: carp4(B, yerlestir(Math.cos(a) * 1.29, Math.sin(a) * 1.29, 0.075)), r: yanik ? 0xfff0b0 : 0x9a7a42, i: yanik ? 0.95 : 0.05, p: 0.9, g: false }); }
    l.push({ a: M.ibre, m: carp4(B, yerlestir(0, 1.33, 0.3, 0, 0, itme * 0.42)), p: 0.85 });
    if (ucan.length) { const g = 4.6; ucan = ucan.filter((x) => n - x.z < 3200); for (const x of ucan) { const t = Math.max(0, (n - x.z) / 1000); let y = x.p[1] + x.h[1] * t - (g * t * t) / 2; const yer = -1.7; if (y < yer) y = yer + Math.abs(Math.sin((y - yer) * 2.2)) * 0.12 * Math.max(0, 1 - (yer - y) / 3); const k = Math.min(1, t * 8, (3200 - (n - x.z)) / 300); l.push({ a: x.a, m: yerlestir(x.p[0] + x.h[0] * t, y, x.p[2] + x.h[2] * Math.min(t, 1.1), x.d[0] * t, x.d[1] * t, x.d[2] * t, Math.max(0.01, k) * x.b), p: 0.9, k: x.a === M.para ? 0.45 : 0 }); } }
    const oran = el.clientWidth / Math.max(1, el.clientHeight); const yk = Math.max(1.78, 1.53 / oran) - 0.62 * zum; const mer = 0.56 * zum - 0.13; const goz = [bak * 0.8, 0.5, 6.4]; m.ciz({ ...GARAJ_ISIK, gun: [-0.55, 0.75, 1.05], gunR: [1.55, 1.4, 1.18], ust: [0.5, 0.54, 0.62], pv: pencere([-yk * oran, yk * oran, mer - yk, mer + yk], goz, 2, 20), goz, golge: { m: [0, -0.1, 0], r: 2.5 }, zemin: 0x2a241e, l });
    if (tur || (acik && s < 6) || ucan.length || Math.abs(bakH - bak) > 0.002 || itme > 0.01) u.uyan(60);
  });
  function kazan(i, n) {
    kazanan = i; kazanma = n; if (sakin) { kazanma = n - 6500; return; } const x = dilimler[i]; const a = x.coin ? M.para : M[x.id] ?? M.para; const adet = x.coin ? Math.min(46, 16 + Math.round(x.coin / 80)) : 14;
    ucan = Array.from({ length: adet }, (_, k) => { const y = (k / adet) * PI * 2 * 5; const h = 0.45 + ((k * 7) % 11) / 11; return { a, z: n + k * 14, p: [Math.cos(y) * 0.12, 0.55, 0.4], h: [Math.cos(y) * h * 1.25, 1.5 + ((k * 5) % 9) / 5, 0.5 + ((k * 3) % 7) / 6], d: [((k * 5) % 7) - 3, ((k * 3) % 9) - 4, ((k * 2) % 5) - 2], b: x.coin ? 1.15 : 0.95 }; });
  }
  const bas = (e) => { tut = [e.clientX, bakH]; el.setPointerCapture?.(e.pointerId); }; const oynat = (e) => { if (!tut) return; bakH = Math.max(-0.45, Math.min(0.65, tut[1] + (e.clientX - tut[0]) / 260)); u.uyan(200); }; const birak = () => { if (!tut) return; tut = null; bakH = 0; u.uyan(700); };
  for (const [k, f] of [['pointerdown', bas], ['pointermove', oynat], ['pointerup', birak], ['pointercancel', birak]]) el.addEventListener(k, f);
  let gorunur = false; const go = new IntersectionObserver((k) => { gorunur = k.at(-1).isIntersecting; if (gorunur) u.uyan(120); }); go.observe(el); const isik = sakin ? 0 : setInterval(() => { if (davet && gorunur && !document.hidden && !tur) u.uyan(20); }, 260);
  return {
    el,
    /** Çarkı çevirir, durunca bitince() çağrılır. */
    cevir(dilim, pay, bitince) { kazanan = -1; ucan = []; if (sakin) { aci = dilim * 45 + pay; kazan(dilim, performance.now()); u.uyan(200); setTimeout(bitince, 250); return; } tur = { dilim, pay, aci, bas: performance.now(), bitince }; no = cubukNo(aci); u.uyan(200); },
    /** Hak varken ışıklar yürür. */
    davet(v) { if (davet !== v) { davet = v; u.uyan(100); } },
    kapat() { clearInterval(isik); go.disconnect(); u.kapat(); m.kapat(); },
  };
}
