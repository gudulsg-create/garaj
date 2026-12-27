// Garaj Ligi — sahadaki yerler (saf): her yerin adı, oyuncuların elle yer değiştirmesi, ekran noktasının sahadaki karşılığı.
import { DIZILIS } from './motor.js';

/** Hattaki kişi sayısına göre soldan sağa yer adları [ad, kısa]. OO: 4-2-3-1'in öndeki orta hattı. */
const YERAD = {
  D: { 3: [['Sol stoper', 'STP'], ['Orta stoper', 'STP'], ['Sağ stoper', 'STP']], 4: [['Sol bek', 'SLB'], ['Sol stoper', 'STP'], ['Sağ stoper', 'STP'], ['Sağ bek', 'SĞB']], 5: [['Sol bek', 'SLB'], ['Sol stoper', 'STP'], ['Orta stoper', 'STP'], ['Sağ stoper', 'STP'], ['Sağ bek', 'SĞB']] },
  O: { 2: [['Sol orta saha', 'SLO'], ['Sağ orta saha', 'SĞO']], 3: [['Sol orta saha', 'SLO'], ['Merkez orta saha', 'MO'], ['Sağ orta saha', 'SĞO']], 4: [['Sol kanat', 'SLK'], ['Sol orta saha', 'SLO'], ['Sağ orta saha', 'SĞO'], ['Sağ kanat', 'SĞK']], 5: [['Sol kanat', 'SLK'], ['Sol orta saha', 'SLO'], ['Merkez orta saha', 'MO'], ['Sağ orta saha', 'SĞO'], ['Sağ kanat', 'SĞK']] },
  OO: { 3: [['Sol kanat', 'SLK'], ['Oyun kurucu', 'OK'], ['Sağ kanat', 'SĞK']] },
  F: { 1: [['Santrfor', 'SNT']], 2: [['Sol forvet', 'SLF'], ['Sağ forvet', 'SĞF']], 3: [['Sol açık', 'SLA'], ['Santrfor', 'SNT'], ['Sağ açık', 'SĞA']] },
};
const yerleri = (d) => [['Kaleci', 'KL'], ...DIZILIS[d].flatMap(([m, n], i) => YERAD[m === 'O' && DIZILIS[d][i - 1][0] === 'O' ? 'OO' : m][n])];
export const yerAdi = (d, ix) => yerleri(d)[ix][0];
export const yerKisa = (d, ix) => yerleri(d)[ix][1];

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
