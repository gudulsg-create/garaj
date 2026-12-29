// Garaj Ligi — Avrupa kupaları (saf): gerçek 2026-27 lig aşaması fikstürü, 36 takımlı tablo, eleme eşleşmeleri.
import { KULUPLER, LIG_N } from './kadro.js';
import { AVRUPA } from './gercek-fikstur.js';
import { zar } from './ortak.js';

export const KUPA = { sl: { ad: 'Şampiyonlar Ligi', carpan: 1, coin: 5000 }, al: { ad: 'Avrupa Ligi', carpan: 0.5, coin: 2500 }, kl: { ad: 'Konferans Ligi', carpan: 0.3, coin: 1000 } };
/** Ad gereken yerler için: Avrupa kupaları ve Türkiye Kupası. */
export const KUPALAR = { tk: { ad: 'Türkiye Kupası' }, ...KUPA };
export const TK_TUR = ['Ön eleme', 'Son 16 turu', 'Çeyrek final', 'Yarı final', 'Final'];
/** Lig aşaması 8 gecedir, sonra 5 eleme gecesi gelir. */
export const LIG_GECE = 8;
export const ELEME = ['Play-off turu', 'Son 16 turu', 'Çeyrek final', 'Yarı final', 'Final'];
export const GECE_SAYISI = LIG_GECE + ELEME.length;
/** Her kupa gecesi, gerçek takvimdeki gibi, bu lig haftasından sonra oynanır. */
export const KUPA_HAFTA = [4, 7, 8, 10, 12, 14, 17, 18, 21, 24, 28, 30, 33];
/** Gecenin adı; Konferans Ligi daha geç başladığı için kendi maçını sayar. Türkiye Kupası'nda gece, turun numarasıdır. */
export const geceAdi = (c, gece) => (c === 'tk' ? TK_TUR[gece] : gece >= LIG_GECE ? ELEME[gece - LIG_GECE] : `${AVRUPA[c].slice(0, gece + 1).filter(Boolean).length}. hafta maçı`);

const NO = new Map(KULUPLER.map((k, i) => [k.id, i]));
const MAC = Object.fromEntries(Object.entries(AVRUPA).map(([c, l]) => [c, l.map((g) => (g ? g.split(' ').map((x) => x.split('-')) : []))]));
/** Gerçek fikstürdeki Türk takımlarının yerleri. Avrupa Ligi'ndeki ikinci yer (Ararat-Armenia'nınki; Beşiktaş'ın yeriyle hiç eşleşmez) yalnız Türkiye Kupası şampiyonu ayrıca katılınca dolar. */
const YER = { sl: ['gs', 'fb'], al: ['bjk', 'e20024'], kl: ['ts'] };
/** İlk sezonda gerçek 2026-27 katılımı; sonra bir önceki sezonun sırası (kulüp numaraları, birinciden sona): ilk iki Şampiyonlar Ligi'ne, üçüncü Avrupa Ligi'ne, dördüncü Konferans Ligi'ne.
 * Sıranın sonunda, 18 kulüpten sonra, Türkiye Kupası şampiyonu yazılıysa ve ilk üçte değilse Avrupa Ligi'ne ayrıca katılır; dördüncüyse Konferans Ligi bileti beşinciye geçer. */
export function katilanlar(onceki) {
  const l = onceki?.slice(0, LIG_N) ?? ['gs', 'fb', 'bjk', 'ts'].map((id) => NO.get(id)); const w = onceki?.[LIG_N]; const ek = l.indexOf(w) > 2 ? [w] : []; return { sl: l.slice(0, 2), al: [l[2], ...ek], kl: [l[3] === w ? l[4] : l[3]] };
}
/** Kupalar: {c, yer: gerçek fikstürdeki Türk takımının yerine kimin oynadığı, cek: eleme kurası, m: oynanan geceler}. */
export function kupaKur(tohum, katilan) {
  return Object.fromEntries(Object.keys(KUPA).map((c) => { const r = zar(`${tohum}|kura|${c}`); return [c, { c, yer: Object.fromEntries(katilan[c].map((k, i) => [YER[c][i], k])), cek: Array.from({ length: 8 }, () => (r() < 0.5 ? 0 : 1)), m: [] }]; }));
}
const kim = (K, id) => K.yer[id] ?? NO.get(id);
export const kupaKulupleri = (K) => MAC[K.c][1].flatMap((m) => m.map((id) => kim(K, id)));
export const kazanan = ([e, d, x, y, p, q]) => (x > y || (x === y && p > q) ? e : d);
/** Lig aşamasının 36 takımlı tablosu. İlk 8 doğrudan son 16'ya, 9-24 play-off'a çıkar. */
export function ligTablo(K) {
  const t = new Map(kupaKulupleri(K).map((k) => [k, { k, o: 0, a: 0, y: 0, p: 0 }]));
  for (const gece of K.m.slice(0, LIG_GECE)) for (const [e, d, x, y] of gece) for (const [k, a, b] of [[e, x, y], [d, y, x]]) { const z = t.get(k); z.o++; z.a += a; z.y += b; z.p += a > b ? 3 : a === b ? 1 : 0; }
  return [...t.values()].map((z) => ({ ...z, av: z.a - z.y })).sort((a, b) => b.p - a.p || b.av - a.av || b.a - a.a || KULUPLER[b.k].duzey - KULUPLER[a.k].duzey || a.k - b.k);
}
/** Verilen gecenin maçları: [{e, d}]. Lig aşaması baştan bellidir; elemede önceki geceler oynanmış olmalı. Eleme tek maçtır, ligi üstte bitiren evinde oynar. */
export function geceMaclari(K, gece) {
  if (gece < LIG_GECE) return MAC[K.c][gece].map(([e, d]) => ({ e: kim(K, e), d: kim(K, d) }));
  const T = ligTablo(K).map((z) => z.k); if (gece === LIG_GECE) return [0, 1, 2, 3].flatMap((i) => [0, 1].map((j) => ({ e: T[14 - 2 * i + j], d: T[16 + 2 * i + (j ^ K.cek[i])] })));
  const w = K.m[gece - 1].map(kazanan); if (gece === LIG_GECE + 1) return w.map((k, n) => ({ e: T[2 * (n >> 1) + ((n & 1) ^ K.cek[4 + (n >> 1)])], d: k }));
  const es = gece === LIG_GECE + 2 ? [[0, 6], [2, 4], [1, 7], [3, 5]] : gece === LIG_GECE + 3 ? [[0, 1], [2, 3]] : [[0, 1]]; return es.map(([a, b]) => (T.indexOf(w[a]) < T.indexOf(w[b]) ? { e: w[a], d: w[b] } : { e: w[b], d: w[a] }));
}
export const kupasi = (kupa, k) => Object.keys(KUPA).find((c) => kupa?.[c] && kupaKulupleri(kupa[c]).includes(k)) ?? null;
/** Kulübün kupadaki yeri: lig aşaması sırası, bitip bitmediği, elenip elenmediği (kaybettiği eleme gecesiyle). */
export function kupaYeri(K, k) { const bitti = K.m.length >= LIG_GECE; const sira = ligTablo(K).findIndex((z) => z.k === k) + 1; const kayip = K.m.slice(LIG_GECE).findIndex((l) => l.some((m) => (m[0] === k || m[1] === k) && kazanan(m) !== k)); return { sira, bitti, kayip, elendi: (bitti && sira > 24) || kayip >= 0 }; }
export const kupaSampiyonu = (K) => (K.m.length === GECE_SAYISI ? kazanan(K.m.at(-1)[0]) : null);
/** Kulübün o geceki maçı; yoksa null (elendi, o gece maçı yok ya da kupada değil). */
export function kupaMaci(kupa, k, gece) { const c = kupasi(kupa, k); if (!c || gece >= GECE_SAYISI) return null; const m = geceMaclari(kupa[c], gece).find((x) => x.e === k || x.d === k); return m ? { ...m, c } : null; }
/** Beraberlikte penaltılar: [ev, dep]. */
export function penaltilar(tohum) { const r = zar(`${tohum}|penalti`); const p = [0, 0]; for (let i = 0; i < 5; i++) { p[0] += r() < 0.76; if (p[0] > p[1] + 5 - i || p[1] > p[0] + 4 - i) break; p[1] += r() < 0.76; if (p[0] > p[1] + 4 - i || p[1] > p[0] + 4 - i) break; } while (p[0] === p[1]) { p[0] += r() < 0.74; p[1] += r() < 0.74; } return p; }
/** İki Avrupa kulübünün kendi arasındaki maçı izlenmez; skoru düzey farkından çıkar. */
export function hizliSkor(tohum, e, d, tarafsiz) {
  const r = zar(`${tohum}|hizli`); const f = (KULUPLER[e].duzey - KULUPLER[d].duzey) * 0.055 + (tarafsiz ? 0 : 0.14); const gol = (l) => { let n = 0; let p = Math.exp(-l); let t = p; const u = r(); while (u > t && n < 9) { n++; p *= l / n; t += p; } return n; }; return [gol(1.32 * Math.exp(f)), gol(1.32 * Math.exp(-f))];
}
