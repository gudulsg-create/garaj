// Garaj Ligi — sahadaki yerler (saf): her yerin adı, oyuncuların elle yer değiştirmesi, ekran noktasının sahadaki karşılığı.
import { DIZILIS, yerler } from './motor.js';

/** Hattaki kişi sayısına göre soldan sağa yer adları [ad, kısa]. OO: 4-2-3-1'in öndeki orta hattı. */
const YERAD = {
  D: { 3: [['Sol stoper', 'STP'], ['Orta stoper', 'STP'], ['Sağ stoper', 'STP']], 4: [['Sol bek', 'SLB'], ['Sol stoper', 'STP'], ['Sağ stoper', 'STP'], ['Sağ bek', 'SĞB']], 5: [['Sol bek', 'SLB'], ['Sol stoper', 'STP'], ['Orta stoper', 'STP'], ['Sağ stoper', 'STP'], ['Sağ bek', 'SĞB']] },
  O: { 2: [['Sol orta saha', 'SLO'], ['Sağ orta saha', 'SĞO']], 3: [['Sol orta saha', 'SLO'], ['Merkez orta saha', 'MOF'], ['Sağ orta saha', 'SĞO']], 4: [['Sol kanat', 'SLK'], ['Sol orta saha', 'SLO'], ['Sağ orta saha', 'SĞO'], ['Sağ kanat', 'SĞK']], 5: [['Sol kanat', 'SLK'], ['Sol orta saha', 'SLO'], ['Merkez orta saha', 'MOF'], ['Sağ orta saha', 'SĞO'], ['Sağ kanat', 'SĞK']] },
  OO: { 3: [['Sol kanat', 'SLK'], ['Oyun kurucu', 'OOF'], ['Sağ kanat', 'SĞK']] },
  F: { 1: [['Santrfor', 'SF']], 2: [['Sol forvet', 'SLF'], ['Sağ forvet', 'SĞF']], 3: [['Sol açık', 'SO'], ['Santrfor', 'SF'], ['Sağ açık', 'SA']] },
};
const yerleri = (d) => [['Kaleci', 'KL'], ...DIZILIS[d].flatMap(([m, n], i) => YERAD[m === 'O' && DIZILIS[d][i - 1][0] === 'O' ? 'OO' : m][n])];
export const yerAdi = (d, ix) => yerleri(d)[ix][0];
export const yerKisa = (d, ix) => yerleri(d)[ix][1];

/** Sahadaki yerde tam verim veren ayrıntılı mevkiler (mevki.js). */
const ORTADA = ['DOS', 'MO', 'OK']; const UYAR = { KL: ['KL'], STP: ['STP'], SLB: ['SLB'], SĞB: ['SĞB'], SLO: ORTADA, SĞO: ORTADA, MOF: ORTADA, OOF: ['OK', 'MO'], SLK: ['SLK', 'SLB'], SĞK: ['SĞK', 'SĞB'], SF: ['SNT'], SLF: ['SNT', 'SLK'], SĞF: ['SNT', 'SĞK'], SO: ['SLK'], SA: ['SĞK'] };
const HARF = Object.fromEntries(Object.keys(DIZILIS).map((d) => [d, yerler(d)])); const KISALAR = Object.fromEntries(Object.keys(DIZILIS).map((d) => [d, yerleri(d).map((x) => x[1])]));
/** Oyuncu o yere ne kadar uygun? 1: kendi yeri, 0,5: kendi hattı ama başka yer, 0: başka hat. Ayrıntılı mevkisi bilinmeyende hattı yeter. */
export function yerPuani(o, d, ix) { if (!o.mv.includes(HARF[d][ix])) return 0; return !o.yer || o.yer.split(' ').some((y) => UYAR[KISALAR[d][ix]].includes(y)) ? 1 : 0.5; }
/** On biri, aynı hattın içinde herkes kendi yanına gelecek biçimde dizer; kim oynuyor değişmez. Daha iyisi yoksa sıra aynı kalır. */
export function yanDuzen(k, on, d) {
  const l = [...on]; for (const h of ['D', 'O', 'F']) {
    const yer = HARF[d].flatMap((y, n) => (y === h ? [n] : [])); const P = yer.map((n) => yer.map((m) => (on[m] === null ? 0 : yerPuani(k.oyuncular[on[m]], d, n)))); let en = null; let puan = -1;
    const dene = (sira, t) => { const n = sira.length; if (n === yer.length) { if (t > puan) { puan = t; en = sira; } return; } for (let m = 0; m < yer.length; m++) if (!sira.includes(m)) dene([...sira, m], t + P[n][m]); };
    dene([], 0); const ayni = yer.reduce((t, _, n) => t + P[n][n], 0); if (puan > ayni) yer.forEach((n, j) => { l[n] = on[yer[en[j]]]; });
  } return l;
}

/** Kaynağı hedefe koyar: {yer: sahadaki yer} ya da {o: yedek oyuncu}. Yeni on biri döner; olmayacak değişiklikte null. */
export function yerDegis(on, a, b, { kaleci, oynar }) {
  if (a.yer === undefined) { if (b.yer === undefined || on.includes(a.o) || !oynar(a.o) || kaleci(a.o) !== (b.yer === 0)) return null; const l = [...on]; l[b.yer] = a.o; return l; }
  if (b.yer === undefined) return yerDegis(on, b, a, { kaleci, oynar });
  if (a.yer === b.yer || on[a.yer] === null || a.yer === 0 || b.yer === 0) return null; const l = [...on]; [l[a.yer], l[b.yer]] = [on[b.yer], on[a.yer]]; return l;
}
/** Noktaya en yakın yerin sırası; hepsi sınırdan uzaksa -1. */
export function enYakinYer(l, [x, y], sinir) { let e = -1; let u = sinir; l.forEach((p, i) => { const d = Math.hypot(p[0] - x, p[1] - y); if (d < u) { u = d; e = i; } }); return e; }
/** Tuvaldeki yüzde noktanın (x, y) h yüksekliğindeki düzlemde karşılığı: [dünya x, dünya z]. */
export function yerNoktasi(pv, x, y, h = 0) {
  const X = x / 50 - 1; const Y = 1 - y / 50; const r = (i, q) => [0, 4, 8, 12].map((s) => pv[s + i] - q * pv[s + 3]); const a = r(0, X); const b = r(1, Y); const p = -(a[1] * h + a[3]); const q = -(b[1] * h + b[3]); const d = a[0] * b[2] - a[2] * b[0];
  return [(p * b[2] - a[2] * q) / d, (a[0] * q - p * b[0]) / d];
}
