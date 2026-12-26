// Garaj — sudoku (saf). Bulmaca, masanın başlama anından üretilir: herkes aynı bulmacayı çözer, kimse önceden göremez.
import { karma, bol } from './ortak.js';
const KOMSU = Array.from({ length: 81 }, (_, i) => { const r = Math.floor(i / 9); const c = i % 9; const l = []; for (let j = 0; j < 81; j++) { const x = Math.floor(j / 9); const y = j % 9; if (j !== i && (x === r || y === c || (Math.floor(x / 3) === Math.floor(r / 3) && Math.floor(y / 3) === Math.floor(c / 3)))) l.push(j); } return l; });
const bitSay = (x) => { let n = 0; for (; x; x &= x - 1) n++; return n; };
/** En çok "sinir" çözüm sayar; ilkini coz dizisine yazar. sira: rakam deneme sırası. */
function cozumSay(t, sinir, sira, coz) {
  const b = [...t]; let n = 0;
  const git = () => {
    let k = -1; let az = 10; let mk = 0;
    for (let i = 0; i < 81; i++) { if (b[i]) continue; let m = 0; for (const j of KOMSU[i]) m |= 1 << b[j]; m = ~m & 0x3fe; const s = bitSay(m); if (s < az) { az = s; k = i; mk = m; if (s < 2) break; } }
    if (k < 0) { if (!n++ && coz) b.forEach((x, i) => { coz[i] = x; }); return n >= sinir; } if (!az) return false;
    for (const d of sira) if (mk >> d & 1) { b[k] = d; if (git()) return true; } b[k] = 0; return false;
  };
  git(); return n;
}
export const ZORLUK = { 1: ['Kolay', 42], 2: ['Orta', 34], 3: ['Zor', 28] };
export function sudokuUret(tohum, zorluk) {
  let x = karma(tohum) >>> 0 || 1; const rnd = (n) => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x % n; };
  const kar = (l) => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const cozum = Array(81).fill(0); const ilk = Array(81).fill(0); const r9 = [1, 2, 3, 4, 5, 6, 7, 8, 9]; kar(r9).forEach((d, i) => { ilk[i] = d; }); cozumSay(ilk, 1, kar(r9), cozum);
  const t = [...cozum]; let kalan = 81; const hedef = ZORLUK[zorluk]?.[1] ?? 34;
  for (const i of kar(Array.from({ length: 81 }, (_, k) => k))) { if (kalan <= hedef) break; const d = t[i]; t[i] = 0; if (cozumSay(t, 2, r9) > 1) t[i] = d; else kalan--; }
  return { t, cozum };
}
const bellek = {};
export function sudokuKur({ n, bahis, ek, tohum }) { const k = `${tohum}/${ek}`; const b = (bellek[k] ??= sudokuUret(tohum, ek)); return { oyun: 'sudoku', n, bahis, ek, faz: 'oyna', sira: -1, el: 1, aktif: Array(n).fill(true), dolu: Array(n).fill(0), hata: Array(n).fill(0), bulmaca: b.t, cozum: b.cozum, bitti: null }; }
const kazan = (s, i, neden) => { s.bitti = { pay: bol(s.n * s.bahis, [i], s.n), kazanan: [i], neden }; };
export function sudokuUygula(s, i, h) {
  if (!s.aktif[i]) throw new Error('Oyunda değil'); const [k, v] = h.split('|');
  if (k === 'i') { const x = Number(v); if (!Number.isInteger(x) || x < 0 || x > 81) throw new Error('Geçersiz'); s.dolu[i] = x; return; }
  if (k === 'b') { if (v === s.cozum.join('')) { s.dolu[i] = 81; kazan(s, i, 'cozdu'); } else s.hata[i]++; return; }
  throw new Error('Geçersiz hamle');
}
export function sudokuDus(s, i) { if (!s.aktif[i]) return; s.aktif[i] = false; const k = s.aktif.map((a, j) => (a ? j : -1)).filter((j) => j >= 0); if (k.length === 1) kazan(s, k[0], 'kalan'); else if (!k.length) s.bitti = { pay: Array(s.n).fill(s.bahis), kazanan: [], neden: 'yarim' }; /* tek başına oynarken */ }
export function sudokuSureBitti(s) { s.bitti = { pay: Array(s.n).fill(s.bahis), kazanan: [], neden: 'suredoldu' }; }
