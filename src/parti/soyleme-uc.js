// Garaj 3B parti — Söyleme! tiyatro sahnesi: iplerle inen dev kelime kartı, saat, iki takımın kürsüsü.
import { sekil } from '../uc/sekil.js';
import { yerlestir, arasi } from '../uc/matris.js';
import { carp4 } from '../oyunlar/gece/motor.js';
import { sigdir, GOVDE } from './figur.js';
import { figur, tabela, huzme, konfeti, sigan, kutucuk, birim, css } from './sahne.js';
import { perde, sahneZemini, SALON_ISIK } from './mekan.js';
import { nesne } from './nesne.js';

const PI = Math.PI; const ACI = 0.6;
// Takım figürleri: mavi, kırmızı, yeşil, sarı figür
export const TAKIM = [1, 0, 3, 2];
const kartCiz = (k) => (g, w, h) => {
  g.fillStyle = '#fffaf0'; g.fillRect(0, 0, w, h); g.fillStyle = '#1f56a8'; g.fillRect(0, 0, w, h * 0.27); g.fillStyle = '#fff'; sigan(g, k.kelime, w / 2, h * 0.14, w - 50, h * 0.24, 110, { enAz: 36 }); g.fillStyle = '#c9281f'; sigan(g, 'SÖYLEME!', w / 2, h * 0.315, w, h * 0.07, 34); const n = k.yasak.length; const y0 = 0.37; const b = (0.98 - y0) / n;
  k.yasak.forEach((y, i) => { kutucuk(g, 34, h * (y0 + i * b) + 4, w - 68, h * b - 10, 16, i % 2 ? '#ffe3d6' : '#fff0df'); g.fillStyle = '#c9281f'; g.font = `800 ${h * b * 0.5}px Manrope,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('✕', 70, h * (y0 + (i + 0.5) * b)); g.fillStyle = '#14161b'; sigan(g, y, w / 2 + 18, h * (y0 + (i + 0.5) * b), w - 190, h * b * 0.8, 60, { enAz: 26 }); });
};
/** durum: {ekran: 'kurulum' | 'sira' | 'el' | 'bitti', takimlar: [{ad, puan}], sira, kart: {no, kelime, yasak}, say: {dogru, yasak, pas}, kalan, tabela, konfeti} */
export const SOYLEME = {
  kare(K, d) {
    const l = []; const el = d.ekran === 'el'; const hy = 2.42; const uz = sigdir(el ? 2.72 : 2.55, 2.78, ACI, K.oran); const hedef = [0, hy, 0]; const goz = [0, hy + 0.35, uz]; perde(K, l, -2.4, 0x8a1f3a, 18, 10); sahneZemini(K, l, 1.75, 0xa86f3e);
    for (const x of [-1, 1]) l.push({ a: K.ag('yanperde', () => sekil().yuzey(40, 12, (u, w) => { const k = 0.55 + 0.45 * Math.abs(w - 0.42) ** 0.8; return [(u - 0.5) * 2.6 * k, w * 8, 0.16 * Math.sin(u * 34)]; }, 0xffffff).bitir()), m: yerlestir(x * Math.max(3.05, uz * K.oran * 0.29), 0, -0.9), r: 0xc2314a, p: 0.4 });
    const e = K.gecen('kart', el ? d.kart.no : -1, true); if (el && K.kartNo !== d.kart.no) { const q = K.say; K.eski = K.kart ? { ...K.kart, yon: !q ? '' : d.say.dogru > q.dogru ? 'dogru' : d.say.yasak > q.yasak ? 'yasak' : d.say.pas > q.pas ? 'pas' : '' } : null; K.kartNo = d.kart.no; K.yuva = 1 - (K.yuva ?? 1); K.kart = { ...d.kart, yuva: K.yuva }; K.say = { ...d.say }; }
    if (!el) { K.kartNo = null; K.kart = null; K.eski = null; K.say = null; }
    const cizKart = (k, M) => tabela(K, l, `kart${k.yuva}`, `${k.no}|${k.kelime}`, M, 2.95, 3.35, { px: 210, cerceve: k.yon === 'dogru' ? 0x2f9e64 : k.yon === 'yasak' ? 0xd8402f : 0xf0b92e, kalin: 0.14, isi: 0.5 }, kartCiz(k)); const ky = 3.28;
    if (el && K.kart) {
      const u = K.az ? 1 : Math.min(1, e / 0.55); const s = 1 - (1 - u) ** 3; const y = ky + (1 - s) * 4.2 + Math.sin(u * PI) * 0.12; const sal = K.az ? 0 : Math.sin(K.t * 1.6) * 0.012 + Math.sin(e * 9) * 0.04 * Math.exp(-e * 2.4); const M = yerlestir(0, y, 0.35, -0.03, sal * 1.5, sal); cizKart(K.kart, M); for (const x of [-1.1, 1.1]) l.push({ a: K.ag('ip', () => sekil().torna([[1, 0], [1, 1]], 0xe3c98d, 8).bitir()), m: arasi([x, y + 1.7, 0.33], [x, 9, 0.2], 0.03) });
      const q = K.eski; if (q && e < 0.7 && !K.az && q.yon) { const w = e / 0.7; cizKart(q, q.yon === 'dogru' ? yerlestir(w * 5, ky + w * 2.2, 0.8 + w, 0, -w * 1.2, -w * 0.7, 1 - w * 0.5) : q.yon === 'pas' ? yerlestir(-w * 6, ky, 0.8, 0, w * 1.6, w * 0.3) : yerlestir(Math.sin(w * 30) * 0.12 * (1 - w), ky - w * w * 5.5, 0.9, w * 1.1, 0, w * 0.5)); }
      const ac = d.kalan <= 10; const sy = K.az ? 1 : 1 + (ac ? Math.abs(Math.sin(K.t * 6)) * 0.09 : 0); const S = yerlestir(1.72, 5.0, 0.75, 0, -0.12, 0, sy); l.push({ a: K.ag('saat', () => sekil().ekle(sekil().torna([[0, 0], [0.5, 0], [0.54, 0.05], [0.54, 0.13], [0.46, 0.17], [0.44, 0.13], [0, 0.13]], 0xffffff, 40).bitir(), yerlestir(0, 0, -0.14, PI / 2)).bitir()), m: S, r: ac ? 0xd8402f : 0xf0b92e, p: 0.6 }, { a: birim.levha(K), m: carp4(S, yerlestir(0, 0, 0.03, 0, 0, 0, 0.42)), d: K.yazi('sn', `${d.kalan}|${ac}`, 160, 160, (g, w) => { g.beginPath(); g.arc(w / 2, w / 2, w / 2 - 2, 0, PI * 2); g.fillStyle = '#14161b'; g.fill(); g.fillStyle = ac ? '#ff8a75' : '#fff'; sigan(g, `${d.kalan}`, w / 2, w / 2, w - 30, w, 96); }), dm: 2, i: 0.6, g: false });
    } else {
      if (d.tabela) { const b = d.tabela; tabela(K, l, 'pano', JSON.stringify(b), yerlestir(0, 4.35, -0.3), 3.9, 1.3, { px: 200, cerceve: 0xf0b92e, isi: 0.5 }, (g, w, h) => { g.fillStyle = '#14161b'; g.fillRect(0, 0, w, h); if (b.ust) { g.fillStyle = '#ffd23f'; sigan(g, b.ust, w / 2, h * 0.2, w - 40, h * 0.3, 44, { kalin: 700 }); } g.fillStyle = '#fff'; sigan(g, b.buyuk, w / 2, h * (b.ust ? 0.62 : 0.52), w - 50, h * 0.62, 96, { enAz: 34 }); }); }
      nesne(K, l, d.ekran === 'bitti' ? 'kupa' : 'megafon', yerlestir(d.ekran === 'bitti' ? 0 : 0.05, 2.05, 0.2, 0, 0, 0, d.ekran === 'kurulum' ? 0.95 : 0.85));
    }
    d.takimlar.forEach((t, i) => {
      const x = i ? 1.52 : -1.52; const z = 0.95; const sec = K.y(`s${i}`, d.sira === i ? 1 : 0, 7); const kz = d.birinci === i; const art = K.gecen(`p${i}`, t.puan); const zp = kz || art < 0.9;
      figur(K, l, { i: TAKIM[i], no: `t${i}`, p: [x, 0.42, z - 0.5], ry: -x * 0.12, zip: zp ? 1 : 0, ikiKol: zp, kol: K.y(`k${i}`, zp ? 1 : 0, 9), sapka: kz ? 'tac' : null, saskin: d.birinci != null && !kz, o: 0.92 }); huzme(K, l, [x, 0.44, z - 0.5], sec); l.push({ a: birim.kutu(K), m: yerlestir(x, 0.21, z - 0.42, 0, 0, 0, [1.5, 0.42, 0.9]), r: 0x7a431f, p: 0.5 });
      tabela(K, l, `kursu${i}`, `${t.ad}|${t.puan}|${d.sira === i}`, yerlestir(x, 0.36, z + 0.05, -0.1, 0, 0, 1 + sec * 0.04), 1.72, 0.66, { px: 200, cerceve: GOVDE[TAKIM[i]], isi: 0.5 }, (g, w, h) => { g.fillStyle = d.sira === i ? '#ffd23f' : '#fffaf0'; g.fillRect(0, 0, w, h); g.fillStyle = '#14161b'; if (t.puan == null) { sigan(g, t.ad, w / 2, h / 2, w - 24, h - 10, 60, { enAz: 24 }); return; } sigan(g, t.ad, w * 0.34, h / 2, w * 0.58, h - 14, 50, { enAz: 22 }); kutucuk(g, w * 0.66, 8, w * 0.32, h - 16, 18, css(GOVDE[TAKIM[i]])); g.fillStyle = '#fff'; sigan(g, `${t.puan}`, w * 0.82, h / 2, w * 0.28, h, 84); });
    });
    if (d.konfeti) konfeti(K, l, K.gecen('konfeti', 1, true), [0, 3, 0.8], 2.4);
    const y = K.eski && e < 0.45 ? K.eski.yon : ''; return { ...SALON_ISIK, ...(y === 'yasak' ? { gunR: [2.2, 0.8, 0.7] } : y === 'dogru' ? { gunR: [1, 2.1, 1.1] } : {}), zemin: 0x3b0f20, goz, hedef, aci: ACI, sal: 0.025, golge: { m: [0, 2.2, 0], r: 4.6 }, l, dokun: [{ id: 't0', p: [-1.52, 0.7, 0.8], w: 0.8, h: 0.9 }, { id: 't1', p: [1.52, 0.7, 0.8], w: 0.8, h: 0.9 }] };
  },
};
