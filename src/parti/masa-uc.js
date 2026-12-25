// Garaj 3B parti — yuvarlak masa sahnesi: Kim Farklı?, Ajan Sensin ve Suç Ortağı (tek telefon ve online).
import { sekil } from '../uc/sekil.js';
import { yerlestir } from '../uc/matris.js';
import { carp4 } from '../oyunlar/gece/motor.js';
import { halkaDuzeni, sigdir } from './figur.js';
import { figur, tabela, huzme, konfeti, sigan, kutucuk, css, birim, kisaAdlar } from './sahne.js';
import { mekan, masa } from './mekan.js';

const PI = Math.PI; const ACI = 0.7; const TEMA = { garaj: { sirt: '#0f7a6c', sirt2: '#0a5f54', im: '?' }, ajan: { sirt: '#8c2431', sirt2: '#6d1a25', im: '★' }, koy: { sirt: '#2a3563', sirt2: '#1f294f', im: '☾' } };
const kartAgi = () => sekil().kutu(0, 0, 0, 1, 1.4, 0.04, 0.02, 0xfff6e0).bitir();
const sirtCiz = (T) => (g, w, h) => { g.fillStyle = '#fff6e0'; g.fillRect(0, 0, w, h); kutucuk(g, 14, 14, w - 28, h - 28, 22, T.sirt); g.save(); g.beginPath(); g.roundRect(26, 26, w - 52, h - 52, 16); g.clip(); g.strokeStyle = T.sirt2; g.lineWidth = 9; for (let i = -h; i < w; i += 30) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + h, h); g.stroke(); } g.restore(); g.beginPath(); g.arc(w / 2, h / 2, w * 0.24, 0, PI * 2); g.fillStyle = '#ffd23f'; g.fill(); g.fillStyle = '#14161b'; g.font = `800 ${w * 0.32}px Manrope,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(T.im, w / 2, h / 2 + 6); };
/** Açık kartın yüzü. Rolden bağımsız aynı renktedir: uzaktan bakan ne çıktığını anlamasın. */
const yuzCiz = (k) => (g, w, h) => { g.fillStyle = '#fffaf0'; g.fillRect(0, 0, w, h); g.strokeStyle = '#14161b'; g.lineWidth = 6; g.beginPath(); g.roundRect(18, 18, w - 36, h - 36, 24); g.stroke(); g.fillStyle = '#5d5a52'; sigan(g, k.ust ?? '', w / 2, 74, w - 80, 60, 40, { kalin: 700 }); g.fillStyle = '#14161b'; const orta = k.alt ? h * 0.36 : h * 0.47; sigan(g, k.buyuk ?? '', w / 2, orta, w - 72, h * 0.34, 96, { enAz: 30 }); if (k.alt) { g.fillStyle = '#efe6d0'; kutucuk(g, 40, h * 0.56, w - 80, h * 0.29, 20, '#efe6d0'); g.fillStyle = '#14161b'; sigan(g, k.alt, w / 2, h * 0.705, w - 112, h * 0.26, 40, { kalin: 700, enAz: 20 }); } g.fillStyle = '#7a766c'; g.font = '700 26px Manrope,sans-serif'; g.fillText('kapatmak için dokun', w / 2, h - 52); };
const tabelaCiz = (b) => (g, w, h) => { g.fillStyle = b.acil ? '#c9281f' : '#14161b'; g.fillRect(0, 0, w, h); g.fillStyle = b.acil ? '#ffe1d6' : '#ffd23f'; if (b.ust) sigan(g, b.ust, w / 2, h * 0.16, w - 40, h * 0.22, 44, { kalin: 700, enAz: 20 }); g.fillStyle = '#ffffff'; sigan(g, b.buyuk, w / 2, b.alt ? h * 0.47 : b.ust ? h * 0.58 : h * 0.5, w - 40, h * (b.alt ? 0.42 : 0.6), b.sayac ? 150 : 92, { enAz: 26 }); if (b.alt) { g.fillStyle = '#d8d4c8'; sigan(g, b.alt, w / 2, h * 0.82, w - 40, h * 0.28, 38, { kalin: 700, enAz: 20 }); } };

/**
 * durum: {tema, gece, kisiler: [{id, ad, alt, altR, olu, cikti, sec, aday, gri, sapka, zip, uyku, kart, saskin, kol, foto}], tabela: {ust, buyuk, alt, acil, sayac} | null,
 *  acik: {kim, ust, buyuk, alt} | null, konfeti, odak: id | null}
 * dokun: kişi id'si ya da 'kart' (açık kart).
 */
export const MASA = {
  kare(K, d) {
    const n = Math.max(3, d.kisiler.length); const boz = Math.min(1.45, Math.max(1, 0.98 / K.oran)); const yer = halkaDuzeni(n, 1.9).map((q) => ({ ...q, z: q.z * boz })); const R = K.y('R', yer[0].r, 5); const T = Math.max(1.05, R - 0.62); const l = []; const dokun = []; const I = mekan(K, l, d.tema, R * boz, d.gece, R); masa(K, l, T, I.cuha, I.cuhaP, boz); const tema = TEMA[d.tema]; const adlar = kisaAdlar(d.kisiler.map((k) => k.ad));
    const egim = K.y('egim', d.gece ? 0.42 : d.tema === 'koy' ? 0.8 : 0.86, 3); const hedef = [0, d.gece ? 1.25 : 0.32, d.gece ? -0.3 : 0.14]; const uz = sigdir((R + 0.66) * 1.06, (R * boz * Math.sin(egim) + 0.8) * 1.02, ACI, K.oran) + R * boz * Math.cos(egim) * 0.7; const goz = [0, hedef[1] + Math.sin(egim) * uz, hedef[2] + Math.cos(egim) * uz];
    if (I.radar) { const a = K.t * 1.2; l.push({ a: K.ag('radar', () => sekil().yuzey(1, 12, (u, w) => [Math.cos(w * 0.7) * u, 0, Math.sin(w * 0.7) * u], 0xffffff).bitir()), m: carp4(yerlestir(0, 0.575, 0, 0, 0, 0, [1, 1, boz]), yerlestir(0, 0, 0, 0, a, 0, [T * 0.88, 1, T * 0.88])), r: 0x37e0c0, s: 0.3, i: 1, g: false }); for (const o of [0.35, 0.62, 0.88]) l.push({ a: birim.simit(K), m: yerlestir(0, 0.565, 0, 0, 0, 0, [T * o, 0.1, T * o * boz]), r: 0x37c6b0, i: 0.7, g: false }); }
    const adayVar = d.kisiler.some((k) => k.aday === false); const acikU = K.y('acik', d.acik ? 1 : 0, 7); if (d.acik) K.sonAcik = { ...d.acik }; const kartA = K.ag('kart', kartAgi); const sirt = K.yazi('sirt', d.tema, 256, 358, sirtCiz(tema));
    d.kisiler.forEach((k, i) => {
      const x = K.y(`x${k.id}`, yer[i].x, 5); const z = K.y(`z${k.id}`, yer[i].z, 5); const sec = K.y(`s${k.id}`, k.sec ? 1 : 0, 9); const dus = K.y(`d${k.id}`, k.olu ? 1 : 0, 3.2); const gri = K.y(`g${k.id}`, k.gri || k.cikti || k.aday === false ? 1 : 0, 6); const bo = K.y(`b${k.id}`, k.cikti ? 0.78 : 1, 5); const p = [x, sec * 0.16, z]; const odak = K.y(`o${k.id}`, k.id === d.odak ? 1 : 0, 7);
      const arka = d.tabela && yer[i].z < -0.42 * yer[0].z; // arkadakilerin adı tabelanın altında kalmasın
      figur(K, l, { i: k.renk ?? i, no: i, p, ry: -x * 0.12, o: bo, gri, dus, mezar: K.y(`m${k.id}`, k.olu ? 1 : 0, dus > 0.5 || !k.olu ? 4 : 0.001), uyku: K.y(`u${k.id}`, k.uyku ? 1 : 0, 4), saskin: k.saskin, zip: k.zip ? 1 : 0, kol: K.y(`k${k.id}`, k.kol ? 1 : 0, 7), ikiKol: k.zip, sapka: k.sapka, foto: k.foto, bak: -0.5 * egim, uzak: goz, ad: d.gece ? '' : adlar[i], alt: k.alt, altR: k.altR, vurgu: k.sec || k.id === d.odak, cizik: k.olu || k.cikti, egim, eo: Math.min(1.22, 1.06 + (yer[0].r - 1.9 > 0 ? 0 : 0.12)), ey: arka ? 1.62 : 0.05, ez: arka ? 0 : 0.62 });
      huzme(K, l, [x, 0.02, z], Math.max(sec, odak * 0.8), k.sec ? 0xffb09a : 0xffe08a); if (sec > 0.05) l.push({ a: K.ag('ok', () => sekil().torna([[0, 0], [0.2, 0.3], [0.08, 0.3], [0.08, 0.6], [0, 0.6]], 0xffffff, 16).bitir()), m: yerlestir(x, (arka ? 2.1 : 1.72) + Math.sin(K.t * 6) * 0.07, z, 0, K.t * 2, 0, sec), r: 0xe5352b, i: 0.4, p: 0.5 });
      if (k.kart && !k.olu) { const u = d.acik?.kim === k.id || (K.sonAcik?.kim === k.id && acikU > 0.02) ? 1 : 0; const rr = (yer[i].r - 0.98) / yer[i].r; const y0 = 0.6 + (k.kart === 'bak' && !u ? Math.abs(Math.sin(K.t * 3)) * 0.1 : 0); if (!u) { const M = yerlestir(x * rr, y0, z * rr, PI / 2, 0, 0, 0.36); l.push({ a: kartA, m: M, p: 0.4 }, { a: birim.levha(K), m: carp4(M, yerlestir(0, 0, -0.024, 0, PI, PI, [0.49, 0.69, 1])), d: sirt, g: false, i: k.kart === 'bak' ? 0.45 : 0.1 }); } }
      dokun.push({ id: k.id, p: [x, 0.62, z], w: 0.55, h: 0.95 });
    });
    if (d.tabela && acikU < 0.6) { const gorun = K.y('tab', 1, 6, 0); const b = d.tabela; const M = yerlestir(0, 1.0, 0.1, -egim * 0.8, 0, 0, gorun * Math.min(1, T / 1.35) * (b.acil ? 1 + Math.sin(K.t * 9) * 0.02 : 1)); l.push({ a: K.ag('direk', () => sekil().silindir(0, 0, 0, 0.07, 0.4, 0x5b3517, 12).silindir(0, 0, 0, 0.3, 0.05, 0x5b3517, 24).bitir()), m: yerlestir(0, 0.56, 0.02), p: 0.5 }); tabela(K, l, 'tabela', JSON.stringify(b), M, 2, 1.12, { px: 256, cerceve: I.tabelaR, isi: 0.5 }, tabelaCiz(b)); }
    if (acikU > 0.02 && K.sonAcik) {
      const kim = Math.max(0, d.kisiler.findIndex((k) => k.id === K.sonAcik.kim)); const yon = [goz[0] - hedef[0], goz[1] - hedef[1], goz[2] - hedef[2]].map((v) => v / uz); const dk = 3; const t = Math.tan(ACI / 2); const o = Math.min(1.5 * dk * t * K.oran, (1.74 * dk * t) / 1.4); const yeri = goz.map((v, i) => v - yon[i] * dk); const rr = (yer[kim].r - 0.98) / yer[kim].r; const y = acikU * acikU * (3 - 2 * acikU); const bas = [yer[kim].x * rr, 0.6, yer[kim].z * rr];
      const M = yerlestir(...[0, 1, 2].map((i) => bas[i] + (yeri[i] - bas[i]) * y + (i === 1 ? Math.sin(y * PI) * 0.5 : 0)), PI / 2 + (-egim - PI / 2) * y, 0, Math.sin(y * PI) * 0.12, 0.36 + (o - 0.36) * y); const e = d.acik ?? { ust: '', buyuk: '', alt: '' };
      l.push({ a: birim.levha(K), m: yerlestir(...goz.map((v, i) => v - yon[i] * (dk + 0.35)), -egim, 0, 0, 6), r: 0x05070c, s: 0.62 * y, i: 1, g: false }, { a: kartA, m: M, p: 0.4, g: false }, { a: birim.levha(K), m: carp4(M, yerlestir(0, 0, -0.024, 0, PI, PI, [0.49, 0.69, 1])), d: sirt, g: false }, { a: birim.levha(K), m: carp4(M, yerlestir(0, 0, 0.024, 0, 0, 0, [0.49, 0.69, 1])), d: K.yazi('yuz', JSON.stringify([e.ust, e.buyuk, e.alt]), 512, 716, yuzCiz(e)), g: false, i: 0.55 });
      dokun.unshift({ id: 'kart', p: yeri, w: 6, h: 6, ust: true });
    } else K.sonAcik = null;
    if (d.konfeti) konfeti(K, l, K.gecen('konfeti', 1, true), [0, 1.2, 0], R + 0.8);
    return { ...I, goz, hedef, aci: ACI, sal: d.acik ? 0 : 0.03, golge: { m: [0, 0.3, -0.3], r: R * boz + 1.9 }, l, dokun };
  },
};
