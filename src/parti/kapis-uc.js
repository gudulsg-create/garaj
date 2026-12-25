// Garaj 3B parti — Kapış! müzayede salonu: tabelada satıştaki seçenek, sahnede teklif verenler, satışta inen tokmak, sonunda kürsü.
import { sekil } from '../uc/sekil.js';
import { yerlestir } from '../uc/matris.js';
import { carp4 } from '../oyunlar/gece/motor.js';
import { siraDuzeni, sigdir } from './figur.js';
import { figur, tabela, huzme, konfeti, sigan, kutucuk, birim, kisaAdlar } from './sahne.js';
import { perde, sahneZemini, SALON_ISIK } from './mekan.js';
import { nesne, NESNE } from './nesne.js';

const PI = Math.PI; const ACI = 0.6;
const tabelaCiz = (b) => (g, w, h) => { g.fillStyle = b.satis ? '#8c1f18' : '#14161b'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffd23f'; if (b.ust) sigan(g, b.ust, w / 2, h * 0.13, w - 40, h * 0.18, 44, { kalin: 700, enAz: 22 }); g.fillStyle = '#fff'; sigan(g, b.buyuk, w / 2, h * (b.alt ? 0.47 : 0.55), w - 50, h * 0.46, 150, { enAz: 34 }); if (b.alt) { const v = b.vurgu; if (v) kutucuk(g, w * 0.08, h * 0.74, w * 0.84, h * 0.2, 20, '#ffd23f'); g.fillStyle = v ? '#14161b' : '#cfcabd'; sigan(g, b.alt, w / 2, h * 0.845, w * 0.8, h * 0.18, 56, { enAz: 22 }); } };

/** durum: {ekran, tabela: {ust, buyuk, alt, vurgu}, kisiler: [{id, ad, alt, para: 0–1, takim, boy, lider, teklif, sirada, cikti, puan: 0–1 | null, birinci, foto}], satis: {no, sec, kime, fiyat} | null, dusun, konfeti} */
export const KAPIS = {
  kare(K, d) {
    const l = []; const dokun = []; const n = d.kisiler.length; const genis = K.oran > 1.45; const yer = siraDuzeni(n, genis ? 8 : n <= 4 ? 4 : Math.min(5, Math.ceil(n / 2)), 1.2); const arka = Math.max(...yer.map((p) => p.sira)); const kursu = d.kisiler.some((k) => k.puan != null); const ky = K.y('kursu', kursu ? 1 : 0, 3); const adlar = kisaAdlar(d.kisiler.map((k) => k.ad));
    const by = 3.12 + arka * 0.62 + ky * (0.75 + arka * 0.5); const bz = -1.9 - arka * 0.95; const yb = Math.max(2.55, ...yer.map((p) => Math.abs(p.x) + 0.66)); const ust = by + 1.15; const hy = (ust - 0.45) / 2; const uz = sigdir(yb * 1.03, (ust + 0.72) / 2, ACI, K.oran) + 0.7; const egim = 0.15; const hedef = [0, hy + 0.05, 0]; const goz = [0, hedef[1] + Math.sin(egim) * uz, Math.cos(egim) * uz];
    perde(K, l, bz - 0.8, 0xa32a2f, 18, 10); sahneZemini(K, l, 2.1); for (const x of [-1, 1]) l.push({ a: K.ag('direk', () => sekil().torna([[0, 0], [0.34, 0], [0.34, 0.2], [0.2, 0.32], [0.2, 6], [0.34, 6.2], [0, 6.2]], 0xe3c98d, 24).bitir()), m: yerlestir(x * (yb + 0.55), 0, bz - 0.2), p: 0.5 });
    // satış: tabela önce satılanı gösterir, sonra çevrilip yeni seçeneğe geçer
    const s = K.gecen('satis', d.satis?.no ?? 0); const satiliyor = d.satis && s < 1.7; const don = d.satis && s < 2 ? Math.min(1, Math.max(0, (s - 1.7) / 0.3)) : 1; const b = satiliyor ? { satis: true, ust: d.satis.kime ? 'SATILDI!' : 'SATILMADI', buyuk: d.satis.sec, alt: d.satis.kime ? `${d.satis.kime} · ${d.satis.fiyat} TL` : '', vurgu: !!d.satis.kime } : d.tabela;
    if (b) { const vur = satiliyor && s > 0.42 && s < 0.62 ? Math.sin(s * 90) * 0.035 : 0; const tw = genis ? 5 : 4.5; const M = yerlestir(vur, by, bz, -0.1 + (don < 1 && !satiliyor ? (1 - don) * PI * 0.5 : 0), 0, vur); tabela(K, l, 'pano', JSON.stringify(b), M, tw, 1.9, { px: 200, cerceve: 0xc99a3c, kalin: 0.18, isi: 0.55 }, tabelaCiz(b)); for (const x of [-1, 1]) l.push({ a: birim.kutu(K), m: yerlestir(x * tw * 0.36, by / 2 - 0.4, bz - 0.12, 0, 0, 0, [0.12, by - 0.8, 0.1]), r: 0x7a431f }); }
    if (satiliyor) { const u = Math.min(1, s / 0.3) * Math.min(1, (1.7 - s) / 0.25); const v = s < 0.3 ? s / 0.3 : s < 0.45 ? 1 - ((s - 0.3) / 0.15) ** 2 : 0; const M = yerlestir(0.1, 1.75 + arka * 0.5, 1.1, 0, -0.25, 0, 0.62 * u); l.push({ a: K.ag('n:tokmak:altlik', () => NESNE.tokmak.parca().altlik), m: carp4(M, yerlestir(-0.35, 0, 0)), p: 0.6 }, { a: K.ag('n:tokmak:bas', () => NESNE.tokmak.parca().bas), m: carp4(M, carp4(yerlestir(1.25, 0.4, 0, 0, 0, -v * 0.95), yerlestir(-1.6, 0, 0))), p: 0.6 }); } else if (d.dusun || !kursu) nesne(K, l, 'tokmak', yerlestir(0.1, by + 1.3, bz + 0.2, 0, -0.35, 0, 0.42), d.dusun ? K.t : 0.02);
    d.kisiler.forEach((k, i) => {
      const x = K.y(`x${k.id}`, yer[i].x, 5); const h = K.y(`p${k.id}`, k.puan == null ? 0 : 0.16 + 1.15 * k.puan + yer[i].sira * 0.95, 2.2, 0); const y = K.y(`y${k.id}`, yer[i].y, 5) + h; const z = K.y(`z${k.id}`, yer[i].z, 5) + 0.75; const lider = K.y(`l${k.id}`, k.lider ? 1 : 0, 9); const sira = K.y(`s${k.id}`, k.sirada ? 1 : 0, 8); const gri = K.y(`g${k.id}`, k.cikti || k.bos ? 1 : 0, 6);
      if (y > 0.02) l.push({ a: birim.kutu(K), m: yerlestir(x, y / 2, z - 0.05, 0, 0, 0, [kursu ? 0.98 : 1.24, y, 0.95]), r: k.birinci ? 0xf0b92e : kursu ? 0x3f6fb5 : 0x8a4f24, p: 0.5 });
      figur(K, l, { i, p: [x, y, z], ry: -x * 0.06, gri: gri * 0.85, kol: lider, ikiKol: k.birinci, zip: k.birinci || (k.sirada && !d.sakin) ? (k.birinci ? 1 : 0.35) : 0, sapka: k.birinci ? 'tac' : null, saskin: k.cikti, foto: k.foto, ad: adlar[i], alt: k.alt, altR: k.sirada || k.birinci ? '#ffd23f' : '#f2ead8', vurgu: k.lider || k.birinci, egim, ey: kursu ? -0.16 : yer[i].sira ? 1.68 : 0.3, ez: yer[i].sira && !kursu ? 0 : 0.6, eo: 1.14 });
      huzme(K, l, [x, y + 0.02, z], sira); if (k.para != null) { const c = K.y(`c${k.id}`, k.para, 5); if (c > 0.01) l.push({ a: K.ag('para', () => { const m = sekil(); for (let j = 0; j < 9; j++) m.silindir((j % 2) * 0.012, j / 9, 0, 1, 0.1, j % 2 ? 0xf4bd2f : 0xe0a41f, 20); return m.bitir(); }), m: yerlestir(x + 0.5, y, z + 0.18, 0, 0, 0, [0.11, 0.85 * c, 0.11]), p: 0.7, k: 0.5 }); }
      if (k.boy && !kursu) for (let j = 0; j < k.boy; j++) { const dolu = j < k.takim; const o = K.y(`k${k.id}:${j}`, dolu ? 1 : 0, 7); l.push({ a: birim.kutu(K), m: yerlestir(x + (j - (k.boy - 1) / 2) * 0.13, y + 0.07 + Math.sin(Math.min(1, o) * PI) * 0.2, z + 0.44, 0, 0, 0, 0.1), r: dolu ? 0x3fb37a : 0x4b3524, i: dolu ? 0.25 : 0, p: 0.4 }); }
      if (lider > 0.02) { const M = yerlestir(x + 0.5, y + 1.25 + (lider - 1) * 0.7, z + 0.2, 0, 0, Math.sin(K.t * 5) * 0.05 * (K.az ? 0 : 1), lider); l.push({ a: K.ag('raket', () => sekil().cubuk([0, -0.1, 0], [0, 0.3, 0], 0.035, 0x7a431f, 8).ekle(sekil().silindir(0, 0, 0, 0.34, 0.06, 0xd8402f, 28).bitir(), yerlestir(0, 0.58, -0.03, PI / 2)).bitir()), m: M, p: 0.5 }); if (k.teklif) l.push({ a: birim.levha(K), m: carp4(M, yerlestir(0, 0.58, 0.04, 0, 0, 0, [0.31, 0.31, 1])), d: K.yazi('raket', `${k.teklif}`, 160, 160, (g, w) => { g.fillStyle = '#fff'; sigan(g, `${k.teklif}`, w / 2, w / 2, w - 24, w, 100); }), dm: 2, i: 0.6, g: false }); }
      dokun.push({ id: k.id, p: [x, y + 0.65, z], w: 0.5, h: 0.9 });
    });
    if (d.konfeti) konfeti(K, l, K.gecen('konfeti', d.konfeti, true), [0, by - 0.4, 0.6], yb); else if (satiliyor && d.satis.kime) { const i = d.kisiler.findIndex((k) => k.ad === d.satis.kime); if (i >= 0) konfeti(K, l, s * 2, [yer[i].x, yer[i].y + 0.9, 1.1], 0.7, 16); }
    return { ...SALON_ISIK, zemin: 0x4a1518, goz, hedef, aci: ACI, golge: { m: [0, 1.4, 0], r: yb + 2 }, l, dokun };
  },
};
