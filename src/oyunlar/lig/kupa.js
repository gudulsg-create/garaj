// Garaj Ligi — Avrupa kupaları (saf): kura, grup maçları, eleme eşleşmeleri ve tablolar.
import { KULUPLER, LIG_N } from './kadro.js';
import { zar, karistir } from './ortak.js';

export const KUPA = { sl: { ad: 'Şampiyonlar Ligi', carpan: 1, coin: 5000 }, al: { ad: 'Avrupa Ligi', carpan: 0.5, coin: 2500 }, kl: { ad: 'Konferans Ligi', carpan: 0.3, coin: 1000 } };
export const GECE = ['1. grup maçı', '2. grup maçı', '3. grup maçı', 'Çeyrek final', 'Yarı final', 'Final'];
/** Kupa geceleri lig haftalarının arasındadır: 5, 10, 15, 20, 25 ve 30. haftadan sonra. */
export const ARALIK = 5;
/** İlk sezonda gerçek 2026-27 katılımı, sonra bir önceki sezonun sıralaması (kulüp numaraları, birinciden sona). */
export function katilanlar(onceki) {
  if (!onceki) { const n = (id) => KULUPLER.findIndex((k) => k.id === id); return { sl: [n('gs'), n('fb')], al: [n('bjk')], kl: [n('ts')] }; }
  return { sl: onceki.slice(0, 4), al: onceki.slice(4, 6), kl: onceki.slice(6, 8) };
}
/** Kura: bizim takımlar ayrı gruplara, botlar güç torbalarından. → {sl: {g: [[4 kulüp] × 4], m: []}, …} */
export function kupaKur(tohum, katilan) {
  return Object.fromEntries(Object.keys(KUPA).map((c) => {
    const r = zar(`${tohum}|kura|${c}`); const biz = karistir(katilan[c], r); const g = [[], [], [], []]; biz.forEach((k, i) => g[i].push(k));
    const bot = KULUPLER.map((k, i) => ({ i, k })).filter(({ i, k }) => i >= LIG_N && k.kupa === c).sort((a, b) => b.k.duzey - a.k.duzey || a.i - b.i).slice(0, 16 - biz.length).map((x) => x.i);
    const yer = karistir([0, 1, 2, 3], r); // eksiği çok olan gruptan başlayarak torbalar dolar
    while (bot.length) { const en = Math.min(...g.map((x) => x.length)); const bos = yer.filter((i) => g[i].length === en); const torba = karistir(bot.splice(0, bos.length), r); bos.forEach((i, j) => g[i].push(torba[j])); }
    return [c, { g, m: [] }];
  }));
}
const TUR = [[[0, 1], [2, 3]], [[2, 0], [3, 1]], [[0, 3], [1, 2]]];
export const kazanan = ([e, d, x, y, p, q]) => (x > y || (x === y && p > q) ? e : d);
export function grupTablo(c, gi) {
  const t = new Map(c.g[gi].map((k) => [k, { k, o: 0, a: 0, y: 0, p: 0 }]));
  for (const gece of c.m.slice(0, 3)) for (const [e, d, x, y] of gece) for (const [k, a, b] of [[e, x, y], [d, y, x]]) { const z = t.get(k); if (!z) continue; z.o++; z.a += a; z.y += b; z.p += a > b ? 3 : a === b ? 1 : 0; }
  return [...t.values()].map((z) => ({ ...z, av: z.a - z.y })).sort((a, b) => b.p - a.p || b.av - a.av || b.a - a.a || KULUPLER[b.k].duzey - KULUPLER[a.k].duzey || a.k - b.k);
}
/** Verilen gecenin maçları: [{e, d}]. Önceki geceler oynanmış olmalı. */
export function geceMaclari(c, gece) {
  if (gece < 3) return c.g.flatMap((g) => TUR[gece].map(([a, b]) => ({ e: g[a], d: g[b] })));
  if (gece === 3) { const t = c.g.map((_, i) => grupTablo(c, i)); return [[0, 1], [2, 3], [1, 0], [3, 2]].map(([a, b]) => ({ e: t[a][0].k, d: t[b][1].k })); }
  const w = c.m[gece - 1].map(kazanan); return gece === 4 ? [{ e: w[0], d: w[1] }, { e: w[2], d: w[3] }] : [{ e: w[0], d: w[1] }];
}
export const kupasi = (kupa, k) => Object.keys(KUPA).find((c) => kupa?.[c]?.g.some((g) => g.includes(k))) ?? null;
export const kupaSampiyonu = (c) => (c.m.length === 6 ? kazanan(c.m[5][0]) : null);
/** Kulübün o geceki maçı; yoksa null (elendi ya da kupada değil). */
export function kupaMaci(kupa, k, gece) { const c = kupasi(kupa, k); if (!c || gece > 5) return null; const m = geceMaclari(kupa[c], gece).find((x) => x.e === k || x.d === k); return m ? { ...m, c } : null; }
/** Beraberlikte penaltılar: [ev, dep]. */
export function penaltilar(tohum) { const r = zar(`${tohum}|penalti`); const p = [0, 0]; for (let i = 0; i < 5; i++) { p[0] += r() < 0.76; if (p[0] > p[1] + 5 - i || p[1] > p[0] + 4 - i) break; p[1] += r() < 0.76; if (p[0] > p[1] + 4 - i || p[1] > p[0] + 4 - i) break; } while (p[0] === p[1]) { p[0] += r() < 0.74; p[1] += r() < 0.74; } return p; }
