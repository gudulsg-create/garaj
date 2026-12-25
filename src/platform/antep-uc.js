// Garaj — Antep Turu'nun 3B tahtası. Ölçü birimi piksel: duraklar ekrandaki düğmelerin tam altına oturur, yazılar düğmelerde kalır.
import { DURAK } from '../masa/antep.js';
import { CIZIM } from './antep-cizim.js';
import { motorKur } from '../uc/motor.js';
import { sekil, levhaModeli, diskModeli } from '../uc/sekil.js';
import { yerlestir, pencere } from '../uc/matris.js';
import { carp4 } from '../oyunlar/gece/motor.js';
import { GARAJ_ISIK, yaziDokusu } from '../uc/ortak.js';
import { uyanik } from '../uc/sahne.js';

const OYUNCU = [0xc22a24, 0x2465b8, 0x12804e, 0x8340b5, 0x3a332e, 0x128292]; const DIK = Math.PI / 2; const EGIK = 0.95; const ZEMIN = -14; const T = 0xf4dfae; const Y = 0xa8743c; const K = 0x2b1a12; const A = 0xf0b429;
/** Binalar y yukarı kurulur, tabanları 0'da: pansiyon, konak, otel (piksel). */
export function binaModelleri() {
  const pen = (s, x, y, z, w = 5, h = 6) => s.kutu(x, y, z, w, h, 1.2, 0.3, A); const p = sekil().kutu(0, 11, 0, 21, 22, 16, 1, T).kutu(0, 23, 0, 25, 3, 19, 0.8, Y).kutu(-4, 6, 8, 7, 12, 1.4, 0.4, 0x8f4420).kutu(6, 13, 8, 6, 6, 1.4, 0.4, 0x2f7f93);
  const k = sekil().kutu(0, 17, 0, 23, 34, 17, 1, T).kutu(0, 24, 8, 17, 12, 6, 0.8, 0x8f4420).kutu(0, 7, 8.5, 8, 14, 1.4, 0.4, K); for (const x of [-4.5, 4.5]) pen(k, x, 24, 11.2, 5, 8); k.ekle(sekil().torna([[17, 0], [17, 1.5], [0, 10]], 0xc8322a, 4).bitir(), yerlestir(0, 34, 0, 0, Math.PI / 4, 0, [1, 1, 1]));
  const o = sekil().kutu(0, 25, 0, 24, 50, 18, 1, T).kutu(0, 51, 0, 28, 4, 21, 0.8, 0xc8322a).kutu(0, 7, 9.2, 10, 14, 1.4, 0.4, K).kutu(0, 15.500, 12, 16, 2, 7, 0.5, 0xc8322a).cubuk([0, 52, 0], [0, 68, 0], 0.8, K, 6).kutu(5, 64.500, 0, 9, 6, 0.8, 0.2, A); for (const y of [23, 32, 41]) for (const x of [-7.5, 0, 7.5]) pen(o, x, y, 9.2, 4.6, 5.500); return [p, k, o].map((x) => x.bitir());
}
/** Piyon: ağzı açık Antep fıstığı, boyu 28. Kabuk beyaz kurulur, oyuncu rengine boyanır. */
export function fistikModeli() {
  const kabuk = sekil(); for (const y of [-1, 1]) kabuk.ekle(sekil().yuzey(14, 14, (u, w) => { const b = w * Math.PI; const r = 9.5 * Math.sin(Math.min(1, u * 1.02) * Math.PI) ** 0.62 * (1 - 0.25 * u); return [r * Math.sin(b), u * 27, r * Math.cos(b) * 0.9]; }, 0xffffff).bitir(), yerlestir(y * 0.6, 0, 0, 0, y > 0 ? 0 : Math.PI, -y * 0.09)); return { kabuk: kabuk.bitir(), ic: sekil().kure(0, 16, 0, 5.500, 11.5, 5.500, 0xa9c94f, 12, 14).bitir() };
}
const ADLAR = [...new Set(DURAK.map((d) => d.ad))]; const SUT = 5; const HW = 192; const HH = 150;
/** Durak resimlerini açık kenarlı kesme karton gibi tek dokuya basar. */
function resimDokusu(m, hazir) {
  const c = document.createElement('canvas'); c.width = SUT * HW; c.height = Math.ceil(ADLAR.length / SUT) * HH; const g = c.getContext('2d'); const d = m.doku(c); let n = 0;
  ADLAR.forEach((ad, i) => {
    const r = new Image(); r.onload = () => {
      const t = document.createElement('canvas'); t.width = HW; t.height = HH; const h = t.getContext('2d'); h.drawImage(r, 6, 6, HW - 12, HH - 9); h.globalCompositeOperation = 'source-in'; h.fillStyle = '#fffaf0'; h.fillRect(0, 0, HW, HH); const x = (i % SUT) * HW; const y = Math.floor(i / SUT) * HH; for (let a = 0; a < 16; a++) g.drawImage(t, x + Math.cos(a * 0.3927) * 4, y + Math.sin(a * 0.3927) * 4 - 1); g.drawImage(r, x + 6, y + 6, HW - 12, HH - 9);
      if (++n === ADLAR.length) { try { m.doku(c, d); hazir(); } catch { /* sahne kapanmış */ } }
    }; r.src = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${HW - 12}" height="${HH - 9}" viewBox="0 -2 64 50">${CIZIM[ad]}</svg>`)}`;
  });
  return { doku: d, bolge: (ad) => { const i = ADLAR.indexOf(ad); return [((i % SUT) * HW) / c.width, (Math.floor(i / SUT) * HH) / c.height, HW / c.width, HH / c.height]; } };
}
/** Kızıl toprak, taş kenarlı yol ve ağaçlar; durakların ölçüsüne göre bir kez kurulur. */
function araziModeli(W, H, yer) {
  const s = sekil().kutu(W / 2, -H / 2, ZEMIN - 6, W + 500, H + 700, 10, 0, 0xa14a29); const orta = yer.map((r) => [r.x + r.w / 2, -(r.y + r.h / 2)]);
  orta.forEach(([x, y], i) => { const [a, b] = orta[(i + 1) % orta.length]; const yatay = Math.abs(a - x) > Math.abs(b - y); const u = Math.hypot(a - x, b - y); const [ox, oy] = [(a + x) / 2, (b + y) / 2]; s.kutu(ox, oy, ZEMIN + 0.5, yatay ? u + 26 : 26, yatay ? 26 : u + 26, 3, 0, 0xe6cd98); for (let k = 0; k < u; k += 9) for (const e of [-1, 1]) { const q = k - u / 2 + 4.5; s.kutu(ox + (yatay ? q : e * 13), oy + (yatay ? e * 13 : q), ZEMIN + 2, yatay ? 8.5 : 4, yatay ? 4 : 8.5, 5, 0, Math.round(k / 9) % 2 ? 0x2b1a12 : 0xfffaf0); } });
  const bos = (x, y) => x > 6 && x < W - 6 && y < -8 && y > -H + 4 && !yer.some((r) => x > r.x - 11 && x < r.x + r.w + 11 && y < -r.y + 14 && y > -r.y - r.h - 11) && !orta.some(([a, b], i) => { const [c, d] = orta[(i + 1) % orta.length]; return x > Math.min(a, c) - 24 && x < Math.max(a, c) + 24 && y > Math.min(b, d) - 24 && y < Math.max(b, d) + 24; });
  let n = 7; const rast = () => { n = (n * 16807) % 2147483647; return n / 2147483647; }; for (let i = 0; i < 500; i++) { const x = rast() * W; const y = -rast() * H; if (!bos(x, y)) continue; const b = 5 + rast() * 4; s.cubuk([x, y, ZEMIN], [x, y, ZEMIN + 7], 1.4, 0x6b3a1c, 5).kure(x, y, ZEMIN + 7 + b * 0.7, b, b, b, rast() > 0.5 ? 0x7d9c3c : 0x5f7f2f, 6, 9); }
  return s.bitir();
}
/** Kalıcı sahne; 3B yoksa null. tak(tahta): tuvali tahtaya yerleştirir. guncelle({s, gider, secili, adlar, yuruyen, adim}) */
export function antepSahne() {
  const el = document.createElement('canvas'); el.className = 'at-uc'; el.setAttribute('aria-hidden', 'true'); const m = motorKur(el); if (!m) return null; const F = fistikModeli(); const M = { bina: binaModelleri().map((v) => m.ag(v)), kabuk: m.ag(F.kabuk), ic: m.ag(F.ic), kutu: m.ag(sekil().kutu(0, 0, 0, 1, 1, 1, 0.07, 0xffffff).bitir()), tas: m.ag(sekil().silindir(0, 0, -0.5, 1, 1, 0xffffff, 28).bitir()), levha: m.ag(levhaModeli()), disk: m.ag(diskModeli(0.02)), halka: m.ag(sekil().simit(0, 0, 0, 1, 0.13, 0xffffff).bitir()) };
  let u = null; const resim = resimDokusu(m, () => u?.uyan(300)); let d = null; let olcu = ''; let arazi = null; let yer = []; let W = 1; let H = 1; let harf = null;
  const olc = () => { const t = el.parentNode; if (!t) return; const l = [...t.querySelectorAll('[data-durak]')]; if (l.length !== DURAK.length) return; const y = `${t.clientWidth}x${t.clientHeight}`; if (y === olcu) return; olcu = y; W = t.clientWidth; H = t.clientHeight; yer = l.map((x) => ({ x: x.offsetLeft, y: x.offsetTop, w: x.offsetWidth, h: x.offsetHeight })); arazi = m.ag(araziModeli(W, H, yer)); };
  const ayak = (i, k) => { const r = yer[i]; return [r.x + 9 + k * 15, -(r.y + 23)]; };
  u = uyanik(el, (n) => {
    olc(); if (!d || !arazi) return; const { s } = d; const l = [{ a: arazi, m: yerlestir(0, 0, 0), p: 0.12 }]; let hareket = false;
    DURAK.forEach((x, i) => {
      const r = yer[i]; const cx = r.x + r.w / 2; const cy = -(r.y + r.h / 2); const y = s.yer[i]; const sec = d.gider.has(i); const parlak = sec || d.secili === i; const g = x.tur === 'mekan';
      if (g) { l.push({ a: M.kutu, m: yerlestir(cx, cy, -7, 0, 0, 0, [r.w, r.h, 14]), r: parlak ? 0xffd23f : 0xf6e6c0, i: sec ? 0.3 + 0.15 * Math.sin(n / 200) : 0, p: 0.25 }); if (y || sec) l.push({ a: M.kutu, m: yerlestir(cx, cy, -9, 0, 0, 0, [r.w + 8, r.h + 8, 12]), r: y ? OYUNCU[y.o] : 0x2b1a12, p: 0.4 }); } else { l.push({ a: M.kutu, m: yerlestir(cx, cy + 4, -9, 0, 0, 0, [r.w * 0.94, r.h * 0.8, 11]), r: parlak ? 0xffd23f : 0xcdb38a, i: sec ? 0.3 + 0.15 * Math.sin(n / 200) : 0, p: 0.2 }); }
      if (sec) hareket = true; const w = g ? 25 : 31; const h = w * 0.78; const kay = y?.k ? -9 : 0; const ay = -(r.y + (g ? 19 : 38)); l.push({ a: M.disk, m: yerlestir(cx + kay, ay - 1, 0.6, 0, 0, 0, [w * 0.8, 5, 1]), r: 0x1b0f08, s: 0.35, p: 0 }, { a: M.levha, m: yerlestir(cx + kay, ay + Math.cos(EGIK) * h, Math.sin(EGIK) * h + 0.5, EGIK, 0, 0, [w, h, 1]), d: resim.doku, dk: resim.bolge(x.ad), dm: 2, i: 0.25, g: false, p: 0.1 });
      if (y?.k) l.push({ a: M.bina[y.k - 1], m: yerlestir(r.x + r.w - 9, -(r.y + r.h - 25), 0, DIK), p: 0.25 });
    });
    const yan = new Map(); harf ??= yaziDokusu(m, d.adlar.map((x) => x || ' '), { en: 64, renk: '#ffffff', punto: 38 });
    s.aktif.forEach((a, o) => {
      if (!a) return; const i = s.yerim[o]; const k = yan.get(i) ?? 0; yan.set(i, k + 1); let [x, y] = ayak(i, k); let z = 0.5; const yu = d.yuruyen?.[o];
      if (yu) { const N = yu.iz.length - 1; const q = ((performance.now() - yu.t) / (d.adim * Math.max(3, N))) * N; if (q >= N) delete d.yuruyen[o]; else { hareket = true; const j = Math.max(0, Math.floor(q)); const f = q - j; const A1 = ayak(yu.iz[j], j ? 0 : k); const B1 = j + 1 === N ? [x, y] : ayak(yu.iz[j + 1], 0); x = A1[0] + (B1[0] - A1[0]) * f; y = A1[1] + (B1[1] - A1[1]) * f; z += Math.sin(f * Math.PI) * (N === 1 ? 60 : 16); } }
      const sira = s.sira === o && !s.bitti; const q = yerlestir(x, y, z, DIK - 0.3, 0, 0, sira ? 1.12 : 1); l.push({ a: M.kabuk, m: q, r: OYUNCU[o], p: 0.7 }, { a: M.ic, m: q, p: 0.4 }, { a: M.levha, m: carp4(q, yerlestir(0, 9, 9.4, 0, 0, 0, 7.5)), d: harf.doku, dk: harf.bolge(o), dm: 2, i: 0.8, g: false }); if (sira) l.push({ a: M.halka, m: yerlestir(x, y, z + 0.4, 0, 0, 0, 12), r: 0xffd23f, i: 0.7, g: false });
    });
    const goz = [W / 2, -H / 2 - 560, 900]; m.ciz({ ...GARAJ_ISIK, gun: [-0.7, -0.2, 1], gunR: [1.05, 0.97, 0.82], ust: [0.4, 0.42, 0.48], alt: [0.36, 0.31, 0.27], pv: pencere([0, W, -H, 0], goz, 120, 1300), goz, golge: { m: [W / 2, -H / 2, 0], r: H / 2 + 40 }, zemin: 0xa14a29, l }); if (hareket) u.uyan(120);
  });
  return { el, tak(t) { if (el.parentNode !== t) t.prepend(el); u.uyan(700); }, guncelle(y) { d = y; u.uyan(700); }, kapat: () => { u.kapat(); m.kapat(); } };
}
