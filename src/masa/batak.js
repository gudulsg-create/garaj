// Garaj — ihaleli batak (4 kişi, saf). Kart: renk = c/13 (0 maça, 1 kupa, 2 karo, 3 sinek), değer = c%13 (0 → 2 … 12 → As).
import { bol } from './ortak.js';

export const batakDagit = (s, karistir) => { const d = karistir(52); return { e: { 0: d.slice(0, 13), 1: d.slice(13, 26), 2: d.slice(26, 39), 3: d.slice(39) } }; };
const renk = (c) => Math.floor(c / 13);
export function batakKur({ ilk, bahis, ek }) { return { oyun: 'batak', n: 4, ilk, bahis, elSayisi: ek, el: 1, faz: 'dagit', sira: -1, aktif: [true, true, true, true], puan: [0, 0, 0, 0], gecmis: [], bitti: null, kart: null, soz: [], ihale: null, koz: null, masa: [], alinan: [0, 0, 0, 0], kozCikti: false, son: null }; }
export function batakIlerle(s, { deste }) {
  if (s.faz !== 'dagit' || s.bitti || !deste(s.el)) return; const bas = (s.ilk + s.el - 1) % 4;
  Object.assign(s, { faz: 'ihale', bas, sira: bas, soz: [null, null, null, null], ihale: null, koz: null, masa: [], alinan: [0, 0, 0, 0], kozCikti: false, kart: [0, 1, 2, 3].map((i) => Array.from({ length: 13 }, (_, j) => `${i}-${j}`)) });
}
/** Kartı kim alıyor: [{i, c}] ilk kartın rengi, koz üstün. */
export const alan = (m, koz) => m.reduce((a, b) => (renk(b.c) === renk(a.c) ? (b.c > a.c ? b : a) : renk(b.c) === koz ? b : a));
/** Elden oynanabilecek kartlar: renge uy, büyült, rengin yoksa koz çak. */
export function oynanabilir(el, masa, koz, kozCikti) {
  if (!masa.length) { const d = el.filter((c) => renk(c) !== koz); return kozCikti || !d.length ? el : d; }
  const r = renk(masa[0].c); const b = alan(masa, koz); const ayni = el.filter((c) => renk(c) === r);
  if (ayni.length) { const u = renk(b.c) === r ? ayni.filter((c) => c > b.c) : []; return u.length ? u : ayni; }
  const k = el.filter((c) => renk(c) === koz); if (!k.length) return el; const u = renk(b.c) === koz ? k.filter((c) => c > b.c) : []; return u.length ? u : k;
}
export function batakUygula(s, i, h, deger) {
  if (s.sira !== i) throw new Error('Sıra onda değil'); const [k, v] = h.split('|');
  if (s.faz === 'ihale' && (k === 'b' || k === 'p')) {
    const n = Number(v); if (k === 'b' && (!Number.isInteger(n) || n < 5 || n > 13 || n <= (s.ihale?.n ?? 4))) throw new Error('Geçersiz ihale');
    s.soz[i] = k === 'p' ? 'pas' : n; if (k === 'b') s.ihale = { i, n };
    const kalan = [1, 2, 3, 4].map((x) => (i + x) % 4).filter((j) => s.soz[j] !== 'pas');
    if (!kalan.length || n === 13 || (s.ihale && kalan.length === 1 && kalan[0] === s.ihale.i)) { s.ihale ??= { i: s.bas, n: 4 }; s.faz = 'koz'; s.sira = s.ihale.i; } else s.sira = kalan[0]; return;
  }
  if (s.faz === 'koz' && k === 'k') { const r = Number(v); if (![0, 1, 2, 3].includes(r)) throw new Error('Geçersiz koz'); s.koz = r; s.faz = 'oyna'; return; }
  if (s.faz === 'oyna' && k === 'o') {
    if (!s.kart[i].includes(v)) throw new Error('Kart onda değil'); const c = deger(s.el, v); if (c === null) throw new Error('EKSIK');
    s.kart[i] = s.kart[i].filter((x) => x !== v); s.masa.push({ i, c }); s.son = null; if (renk(c) === s.koz) s.kozCikti = true;
    if (s.masa.length < 4) { s.sira = (i + 1) % 4; return; }
    const a = alan(s.masa, s.koz); s.alinan[a.i]++; s.son = { masa: s.masa, alan: a.i }; s.masa = []; s.sira = a.i; if (s.kart[a.i].length) return;
    const p = s.alinan.map((x, j) => (j === s.ihale.i ? (x >= s.ihale.n ? s.ihale.n : -s.ihale.n) : x || -s.ihale.n)); p.forEach((x, j) => { s.puan[j] += x; }); s.gecmis.push({ p, ihale: s.ihale, alinan: s.alinan });
    s.sira = -1; if (s.el >= s.elSayisi) { const m = Math.max(...s.puan); bitir(s, s.puan.map((x, j) => (x === m ? j : -1)).filter((j) => j >= 0), 'puan'); } else { s.el++; s.faz = 'dagit'; } return;
  }
  throw new Error('Geçersiz hamle');
}
function bitir(s, kim, neden) { s.bitti = { pay: bol(4 * s.bahis, kim, 4), kazanan: kim, neden }; s.sira = -1; }
/** Biri ayrılırsa kartlar tamamlanamaz: oyun biter, ortadaki coini kalanlar bölüşür. */
export function batakDus(s, i) { s.aktif[i] = false; bitir(s, [0, 1, 2, 3].filter((j) => j !== i), 'ayrildi'); }
