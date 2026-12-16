// Garaj — pişti (2 kişi ya da 4 kişi eşli, saf). Kart: renk = c/13 (0 maça, 1 kupa, 2 karo, 3 sinek), değer = c%13 (0 → 2 … 9 → Vale, 12 → As).
// Her dörtlü ayrı dağıtılır; dağıtan telefon yalnız daha görülmemiş kartları karıştırır. Yerdeki ilk dört kart açıktır.
import { bol } from './ortak.js';

export const PISTI_HEDEF = { 1: 0, 5: 51, 10: 101 }; // masa kaydındaki "ek" → hedef puan (0: tek deste)
const VALE = 9;
export const kartPuani = (c) => (c === 39 ? 2 : c === 34 ? 3 : c % 13 === 12 || c % 13 === VALE ? 1 : 0); // sinek iki 2, karo on 3, as ve vale 1
export const takimi = (s, i) => (s.n === 4 ? i % 2 : i);

export function pistiKur({ n, ilk, bahis, ek }) { return { oyun: 'pisti', n, bahis, ilk, hedef: PISTI_HEDEF[ek] ?? 0, el: 1, deste: 1, yeni: true, faz: 'dagit', sira: -1, aktif: Array(n).fill(true), cikan: [], yer: [], elde: null, sonAlan: null, puan: [0, 0], alinan: [0, 0], pisti: [0, 0], son: null, gecmis: [], bitti: null }; }
export function pistiDagit(s, karistir) { const kalan = Array.from({ length: 52 }, (_, i) => i).filter((c) => !s.cikan.includes(c)); const l = karistir(kalan.length).map((i) => kalan[i]); return { e: Object.fromEntries(Array.from({ length: s.n }, (_, i) => [i, l.slice(i * 4, i * 4 + 4)])), ...(s.yeni ? { p: l.slice(s.n * 4, s.n * 4 + 4) } : {}) }; }
export function pistiIlerle(s, { deste, deger }) {
  if (s.faz !== 'dagit' || s.bitti || !deste(s.el)) return;
  if (s.yeni) { const p = [0, 1, 2, 3].map((j) => deger(s.el, `p-${j}`)); if (p.includes(null)) return; s.yer = p; s.cikan = [...p]; s.yeni = false; s.son = null; }
  s.elde = Array.from({ length: s.n }, (_, i) => [0, 1, 2, 3].map((j) => `${i}-${j}`)); s.faz = 'oyna'; s.sira = (s.ilk + s.deste - 1) % s.n;
}
export function pistiUygula(s, i, h, deger) {
  if (s.sira !== i || s.faz !== 'oyna') throw new Error('Sıra onda değil'); const [k, ref] = h.split('|'); if (k !== 'o' || !s.elde[i].includes(ref)) throw new Error('Kart onda değil'); const c = deger(s.el, ref); if (c === null) throw new Error('EKSIK');
  s.elde[i] = s.elde[i].filter((x) => x !== ref); s.cikan.push(c); const t = takimi(s, i); const ust = s.yer.at(-1); const ayni = ust !== undefined && ust % 13 === c % 13; const son = { i, c, yer: [...s.yer], aldi: false, pisti: 0 }; s.yer.push(c);
  if (ust !== undefined && (ayni || c % 13 === VALE)) {
    son.aldi = true; if (s.yer.length === 2 && ayni) { son.pisti = c % 13 === VALE ? 20 : 10; s.pisti[t]++; } s.puan[t] += son.pisti + s.yer.reduce((a, x) => a + kartPuani(x), 0); s.alinan[t] += s.yer.length; s.yer = []; s.sonAlan = t;
  } s.son = son; s.sira = (i + 1) % s.n; if (s.elde.some((l) => l.length)) return;
  s.sira = -1; s.el++; s.faz = 'dagit'; if (s.cikan.length < 52) return;
  // deste bitti: yerde kalan son alanındır, çok kart alan 3 puan alır
  if (s.yer.length && s.sonAlan !== null) { s.puan[s.sonAlan] += s.yer.reduce((a, x) => a + kartPuani(x), 0); s.alinan[s.sonAlan] += s.yer.length; } const [a, b] = s.alinan; if (a !== b) s.puan[a > b ? 0 : 1] += 3;
  s.gecmis.push({ puan: [...s.puan], alinan: [a, b] }); s.yer = []; const [x, y] = s.puan; if (!s.hedef || ((x >= s.hedef || y >= s.hedef) && x !== y)) { bitir(s, x === y ? [0, 1] : [x > y ? 0 : 1], 'puan'); return; } s.deste++; s.yeni = true; s.cikan = []; s.alinan = [0, 0]; s.sonAlan = null;
}
function bitir(s, takim, neden) { const kim = s.aktif.map((_, i) => i).filter((i) => takim.includes(takimi(s, i))); s.sira = -1; s.faz = 'son'; s.bitti = { pay: bol(s.n * s.bahis, kim, s.n), kazanan: kim, neden }; }
/** Kalkanın tarafı kaybeder. */
export function pistiDus(s, i) { if (!s.aktif[i]) return; s.aktif[i] = false; bitir(s, [1 - takimi(s, i)], 'kalan'); }
