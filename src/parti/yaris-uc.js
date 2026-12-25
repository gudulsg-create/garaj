// Garaj 3B parti — Bilgi Yarışı stüdyosu: soru ekranı, dokunulan dört şık bloğu, takım masaları, büyük düğme.
import { sekil } from '../uc/sekil.js';
import { yerlestir } from '../uc/matris.js';
import { carp4 } from '../oyunlar/gece/motor.js';
import { sigdir, GOVDE } from './figur.js';
import { figur, tabela, huzme, konfeti, sigan, kutucuk, birim, css } from './sahne.js';
import { TAKIM } from './soyleme-uc.js';
import { nesne } from './nesne.js';

const PI = Math.PI; const ACI = 0.6; const EN = 4.9; const HARF = ['A', 'B', 'C', 'D'];
const sikCiz = (h, y, renk) => (g, w, b) => { g.fillStyle = renk; g.fillRect(0, 0, w, b); g.beginPath(); g.arc(b * 0.56, b / 2, b * 0.36, 0, PI * 2); g.fillStyle = '#ffd23f'; g.fill(); g.fillStyle = '#14161b'; g.font = `800 ${b * 0.46}px Manrope,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(h, b * 0.56, b * 0.53); g.fillStyle = '#fff'; sigan(g, y, w / 2 + b * 0.4, b / 2, w - b * 1.3, b * 0.92, b * 0.46, { enAz: 22 }); };
/** durum: {ekran: 'kurulum' | 'hazir' | 'soru' | 'bitti', takimlar: [{ad, puan}], cevaplayan, soru: {no, ust, metin, siklar} | null, elenen: [], dogru: sıra | null, kalan, tabela, son: 'iyi' | 'kotu' | null, konfeti} */
export const YARIS = {
  kare(K, d) {
    const l = []; const dokun = []; const soru = d.ekran === 'soru'; const kur = d.ekran === 'kurulum'; const ust = kur ? 4.3 : 7.35; const hy = K.y('hy', ust / 2 - 0.1, 5); const uz = K.y('uz', sigdir(EN / 2 + 0.14, ust / 2 + 0.06, ACI, K.oran), 5); const hedef = [0, hy, 0]; const goz = [0, hy + 0.3, uz]; const yan = Math.max(3.3, uz * K.oran * 0.33);
    l.push({ a: K.ag('szemin', () => sekil().yuzey(1, 1, (u, w) => [(u - 0.5) * 40, 0, (0.5 - w) * 14], 0xffffff).bitir()), m: yerlestir(0, 0, -3), r: 0x1a2f6b, p: 0.8 }, { a: K.ag('sduvar', () => { const s = sekil().kutu(0, 5, -0.2, 40, 12, 0.3, 0, 0x172a63); for (let i = -9; i <= 9; i++) s.kutu(i * 1.3, 5, 0, 0.5, 12, 0.14, 0.04, i % 2 ? 0x213a85 : 0x1c3274); return s.bitir(); }), m: yerlestir(0, 0, -2.6), p: 0.4 });
    for (let i = 0; i < 9; i++) for (const x of [-1, 1]) { const u = 0.35 + 0.65 * Math.max(0, Math.sin(K.t * 2.2 - i * 0.7)); l.push({ a: birim.kutu(K), m: yerlestir(x * yan, 0.6 + i * 0.85, -2, 0, 0, 0, [0.16, 0.6, 0.1]), r: d.son === 'iyi' ? 0x4be08a : d.son === 'kotu' ? 0xff6a55 : 0xffc94a, i: u, g: false }); }
    // soru ekranı
    const b = soru ? { ust: d.soru.ust, buyuk: d.soru.metin } : d.tabela; const eY = kur ? 3.3 : 6.1; if (b) tabela(K, l, 'ekran', JSON.stringify(b), yerlestir(0, eY, -0.1), EN - 0.16, kur ? 1.1 : 1.95, { px: 200, cerceve: 0xf0b92e, isi: 0.55 }, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#10224f'); q.addColorStop(1, '#0a1533'); g.fillStyle = q; g.fillRect(0, 0, w, h); if (b.ust) { g.fillStyle = '#ffd23f'; sigan(g, b.ust, w / 2 - (soru ? 40 : 0), h * 0.12, w - 190, h * 0.18, 38, { kalin: 700, enAz: 20 }); } g.fillStyle = '#fff'; sigan(g, b.buyuk, w / 2, h * (b.ust ? 0.57 : 0.5), w - 50, h * (b.ust ? 0.7 : 0.8), soru ? 68 : 100, { enAz: 26 }); });
    if (soru && d.kalan != null) { const ac = d.kalan <= 5; const S = yerlestir(EN / 2 - 0.42, eY + 0.86, 0.12, 0, 0, 0, K.az ? 1 : 1 + (ac ? Math.abs(Math.sin(K.t * 6)) * 0.1 : 0)); l.push({ a: K.ag('ssaat', () => sekil().ekle(sekil().torna([[0, 0], [0.4, 0], [0.44, 0.06], [0.38, 0.12], [0, 0.1]], 0xffffff, 36).bitir(), yerlestir(0, 0, -0.1, PI / 2)).bitir()), m: S, r: ac ? 0xd8402f : 0xf0b92e, p: 0.6 }, { a: birim.levha(K), m: carp4(S, yerlestir(0, 0, 0.03, 0, 0, 0, 0.35)), d: K.yazi('sn', `${d.kalan}|${ac}`, 128, 128, (g, w) => { g.beginPath(); g.arc(w / 2, w / 2, w / 2 - 2, 0, PI * 2); g.fillStyle = '#14161b'; g.fill(); g.fillStyle = ac ? '#ff8a75' : '#fff'; sigan(g, `${d.kalan}`, w / 2, w / 2, w - 24, w, 78); }), dm: 2, i: 0.6, g: false }); }
    // şıklar
    if (soru) { const t = K.gecen('soru', d.soru.no, true); d.soru.siklar.forEach((y, i) => {
      const u = K.az ? 1 : Math.min(1, Math.max(0, (t - 0.12 * i) / 0.45)); const gel = 1 - (1 - u) ** 3; const dg = d.dogru === i; const ele = K.y(`e${i}`, d.elenen.includes(i) || (d.dogru != null && !dg) ? 1 : 0, 6, 0); const one = K.y(`d${i}`, dg ? 1 : 0, 6, 0); const yy = 4.62 - i * 0.68; const renk = dg ? '#1f8f55' : d.elenen.includes(i) ? '#6b2a2a' : ['#2a55b8', '#6a3fa8', '#1f7f8f', '#a8482a'][i];
      const M = yerlestir(0, yy, 0.15 + one * 0.4 - ele * 0.35, (1 - gel) * PI * 0.5 + (d.elenen.includes(i) ? ele * -0.35 : 0), 0, 0, 1 + one * (0.03 + (K.az ? 0 : Math.sin(K.t * 6) * 0.012)) - ele * 0.07); tabela(K, l, `sik${i}`, `${y}|${renk}`, M, EN - 0.3, 0.53, { px: 200, cerceve: dg ? 0x4be08a : ele > 0.5 ? 0x3a3f4d : 0xdfe6f5, kalin: 0.26, isi: ele > 0.5 ? 0.05 : 0.45 }, sikCiz(HARF[i], y, renk)); dokun.push({ id: `sik${i}`, p: [0, yy, 0.3], w: EN / 2, h: 0.33 });
    }); } else { K.gecen('soru', -1); if (!kur) { nesne(K, l, d.ekran === 'bitti' ? 'kupa' : 'dugme', yerlestir(0, 3.2, 0.2, 0.12, 0, 0, d.ekran === 'bitti' ? 1.05 : 1.15)); dokun.push({ id: 'dugme', p: [0, 3.4, 0.2], w: 1.3, h: 1.1 }); } }
    // takım masaları
    const n = d.takimlar.length; const ara = Math.min(2.2, (EN - 0.1) / n); const o = Math.min(1, ara / 1.35);
    d.takimlar.forEach((t, i) => {
      const x = (i - (n - 1) / 2) * ara; const sec = K.y(`s${i}`, d.cevaplayan === i ? 1 : 0, 8); const kz = d.birinci?.includes(i); const art = K.gecen(`p${i}`, t.puan); const zp = kz || art < 1.2; const z = 0.35;
      figur(K, l, { i: TAKIM[i], no: `t${i}`, p: [x, 0.18, z - 0.35], zip: zp ? 1 : 0, ikiKol: zp, kol: K.y(`k${i}`, zp || d.cevaplayan === i ? 1 : 0, 9), sapka: kz ? 'tac' : null, saskin: d.son === 'kotu' || (d.birinci && !kz), o: 0.92 * o }); huzme(K, l, [x, 0.2, z - 0.35], sec);
      tabela(K, l, `masa${i}`, `${t.ad}|${t.puan}|${d.cevaplayan === i}|${n}`, yerlestir(x, 0.42 * o + 0.06, z + 0.3, -0.08, 0, 0, 1 + sec * 0.04), ara - 0.26, 0.74 * o, { px: 220, cerceve: GOVDE[TAKIM[i]], kalin: 0.3, isi: 0.5 }, (g, w, h) => { g.fillStyle = d.cevaplayan === i ? '#ffd23f' : '#fffaf0'; g.fillRect(0, 0, w, h); g.fillStyle = '#14161b'; if (t.puan == null) { sigan(g, t.ad, w / 2, h / 2, w - 20, h - 10, 56, { enAz: 20 }); return; } sigan(g, t.ad, w * 0.35, h / 2, w * 0.6, h - 14, 46, { enAz: 18 }); kutucuk(g, w * 0.69, 8, w * 0.29, h - 16, 16, css(GOVDE[TAKIM[i]])); g.fillStyle = '#fff'; sigan(g, `${t.puan}`, w * 0.835, h / 2, w * 0.27, h, 80, { enAz: 20 }); });
      dokun.push({ id: `t${i}`, p: [x, 0.7, z], w: ara / 2, h: 0.8 });
    });
    if (d.konfeti) konfeti(K, l, K.gecen('konfeti', 1, true), [0, 3.6, 0.8], 2.4); else if (d.son === 'iyi') konfeti(K, l, K.gecen('iyi', d.soru?.no, true) * 2, [0, 3.2, 1], 2.2, 26);
    return { gun: [-0.3, 0.7, 1], gunR: [1.35, 1.35, 1.45], ust: [0.46, 0.5, 0.64], alt: [0.24, 0.26, 0.4], zemin: 0x101f4d, goz, hedef, aci: ACI, sal: 0.02, golge: { m: [0, 3, 0], r: 5.4 }, l, dokun };
  },
};
