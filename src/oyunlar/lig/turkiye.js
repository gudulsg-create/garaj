// Garaj Ligi — Türkiye Kupası (saf): 18 takım, tek maç üzerinden eleme. Maçlar Avrupa gecelerinde oynanır; her turun kurası bir önceki tur bitince çekilir.
import { LIG_N } from './kadro.js';
import { TK_TUR, kazanan } from './kupa.js';
import { zar, karistir } from './ortak.js';

/** Turların oynandığı Avrupa geceleri (0'dan). Sezon sürerken değiştirilmez. */
export const TK_GECE = [1, 4, 7, 9, 11];
/** Tur kazananın kasasına giren para (milyon €). */
export const TK_PRIM = [1, 1.5, 2, 3, 5];
/** Şampiyonun ve finalistin ayrıca aldığı Sevap Coin. */
export const TK_ODUL = [20_000, 10_000];
export const TK_FINAL = TK_TUR.length - 1;
/** O gece kupada kaçıncı tur var? Yoksa -1. */
export const tkTuru = (gece) => TK_GECE.indexOf(gece);
/** Kupa: {t: tohum, on: ön eleme oynayanlar, m: oynanan turlar}. sira: kulüpler güçlüden zayıfa; Avrupa'da oynayanlar son 16'dan başlar. */
export function tkKur(tohum, sira, avrupa) { return { t: tohum, on: sira.filter((k) => !avrupa.includes(k)).slice(-4), m: [] }; }
/** Turun eşleşmeleri [{e, d}]; kurası daha çekilmediyse boş. */
export function tkMaclari(K, tur) {
  if (!K || tur < 0 || tur > TK_FINAL || tur > K.m.length) return []; const gelen = tur ? K.m[tur - 1].map(kazanan) : K.on; const l = tur === 1 ? [...gelen, ...Array.from({ length: LIG_N }, (_, k) => k).filter((k) => !K.on.includes(k))] : gelen;
  const c = karistir(l, zar(`${K.t}|tk|${tur}`)); return Array.from({ length: c.length / 2 }, (_, i) => ({ e: c[2 * i], d: c[2 * i + 1] }));
}
/** Kulübün o turdaki maçı; yoksa null. */
export const tkMaci = (K, k, tur) => tkMaclari(K, tur).find((m) => m.e === k || m.d === k) ?? null;
/** Kulübün elendiği tur; elenmediyse -1. */
export const tkKaybi = (K, k) => K.m.findIndex((l) => l.some((m) => (m[0] === k || m[1] === k) && kazanan(m) !== k));
export const tkSampiyonu = (K) => (K?.m.length > TK_FINAL ? kazanan(K.m[TK_FINAL][0]) : null);
export const tkFinalisti = (K) => { const w = tkSampiyonu(K); return w === null ? null : K.m[TK_FINAL][0].slice(0, 2).find((k) => k !== w); };
