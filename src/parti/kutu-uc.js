// Garaj 3B — sehpanın üstündeki dilek kutusu: yazdıkça kâğıtta görünür, gönderince kâğıt katlanıp yarıktan içeri düşer.
import { sekil } from '../uc/sekil.js';
import { yerlestir } from '../uc/matris.js';
import { mekan, masa } from './mekan.js';
import { birim, css, konfeti, kutucuk, sigan, tabela } from './sahne.js';

const MASA = 0.56; const EN = 1.7; const BOY = 1.12; const DERIN = 1.1;
/** Kutu kapağının yüksekliği. */
export const KUTU_UST = MASA + BOY + 0.1;
const KAGIT = 1.2; const HAVADA = KUTU_UST + 0.82; const YENI = 1.7;
const yum = (u) => { const x = Math.min(1, Math.max(0, u)); return x * x * (3 - 2 * x); };
/** t: gönderildikten sonra geçen saniye. → {y: kâğıdın ortası, boy, icerde} */
export function kagitYolu(t) {
  const boy = KAGIT * (1 - 0.5 * yum(t / 0.4)); const dus = Math.min(1, Math.max(0, (t - 0.5) / 0.5)); const son = MASA + 0.42;
  return { y: HAVADA + 0.12 * yum(t / 0.4) * (1 - dus) - (HAVADA - son) * dus * dus, boy, icerde: t >= 1 };
}
const kutuAgi = () => {
  const s = sekil().kutu(0, BOY / 2, 0, EN, BOY, DERIN, 0.06, 0xa9682f); for (const y of [0.2, BOY - 0.16]) s.kutu(0, y, 0, EN + 0.05, 0.1, DERIN + 0.05, 0.03, 0x6d3d18);
  for (const x of [-1, 1]) for (const z of [-1, 1]) s.kutu(x * (EN / 2 - 0.04), BOY / 2, z * (DERIN / 2 - 0.04), 0.16, BOY, 0.16, 0.04, 0x7f4a1f);
  s.kutu(0, BOY + 0.04, 0, EN + 0.18, 0.12, DERIN + 0.18, 0.05, 0xc07f40).kutu(0, BOY + 0.1, 0, 1.24, 0.035, 0.26, 0.015, 0xe9c46a).kutu(0, BOY + 0.112, 0, 1.08, 0.025, 0.12, 0, 0x120b06);
  return s.kure(0, 0.2, DERIN / 2 + 0.05, 0.09, 0.09, 0.06, 0xe9c46a, 10, 16).bitir();
};
/** durum: {tur: {ad, renk}, metin, no: atılan not sayısı, atilan: {tur, metin}} */
export const KUTU = {
  kare(K, d) {
    const l = []; const isik = mekan(K, l, 'garaj', 1.5, 0, 2.2); masa(K, l, 1.35, 0xf0dfc0); const t = d.no ? K.gecen('at', d.no, true) : Infinity; const c = css(d.tur.renk);
    const vur = K.az || t < 0.95 || t > 1.6 ? 0 : Math.sin((t - 0.95) * 26) * Math.exp(-(t - 0.95) * 7); const M = yerlestir(0, MASA, 0, 0, 0, vur * 0.03, [1 + vur * 0.03, 1 - vur * 0.05, 1 + vur * 0.03]);
    l.push({ a: K.ag('dkutu', kutuAgi), m: M, p: 0.4 });
    tabela(K, l, 'dk', d.tur.ad, yerlestir(0, MASA + 0.6, DERIN / 2 + 0.04), 1.3, 0.42, { px: 260, cerceve: 0x6d3d18, kalin: 0.08, isi: 0.4 }, (g, w, h) => { kutucuk(g, 0, 0, w, h, 0, c); g.fillStyle = '#17130f'; sigan(g, d.tur.ad.toLocaleUpperCase('tr'), w / 2, h / 2, w - 30, h - 16, 74); });
    const yeni = t > YENI; const gosteri = yeni || !d.atilan ? d : d.atilan; const gir = yeni && Number.isFinite(t) && !K.az ? 1 - yum((t - YENI) / 0.6) : 0; const y = yeni || K.az ? { y: HAVADA + gir * 1.6, boy: KAGIT, icerde: false } : kagitYolu(t);
    if (!y.icerde) {
      const r = css(gosteri.tur.renk); const sal = yeni && !K.az ? Math.sin(K.t * 1.6) : 0; const Y = y.y + sal * 0.04;
      const D = K.yazi('kagit', `${gosteri.tur.ad}|${gosteri.metin}`, 400, 480, (g, w, h) => { kutucuk(g, 0, 0, w, h, 0, '#fffaf0'); kutucuk(g, 0, 0, w, 62, 0, r); g.fillStyle = '#17130f'; sigan(g, gosteri.tur.ad, w / 2, 32, w - 30, 56, 40); g.fillStyle = gosteri.metin ? '#26211b' : '#7b7266'; const m = gosteri.metin || 'Yaz, kutuya at'; sigan(g, m.length > 150 ? `${m.slice(0, 150).trim()}…` : m, w / 2, 270, w - 44, h - 110, 58, { kalin: 700, enAz: 26 }); });
      l.push({ a: birim.kutu(K), m: yerlestir(0, Y, 0, 0, sal * 0.06, sal * 0.02, [1, y.boy, 0.03]), r: 0xfffaf0, p: 0.1 }, { a: birim.levha(K), m: yerlestir(sal * 0.0012, Y, 0.022, 0, sal * 0.06, sal * 0.02, [0.5, y.boy / 2, 1]), d: D, i: 0.45, g: false, p: 0 });
    }
    if (t > 1 && t < 4) konfeti(K, l, t - 1, [0, KUTU_UST, 0.4], 1.8, 34);
    return { ...isik, goz: [0.5, 2.75, 5.9], hedef: [0, 1.62, 0], aci: Math.min(0.95, Math.max(0.56, 0.62 / Math.min(1, K.oran * 1.05))), sal: 0.05, golge: { m: [0, 1.2, 0], r: 3.4 }, l, dokun: [{ id: 'yaz', p: [0, 1.7, 0.4], w: 0.95, h: 1.3 }] };
  },
};
