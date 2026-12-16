// Garaj — İstif (saf): yukarıdan inen yükleri kamyon kasasına diz; aynı maldan en az ESIK kutu yan yana gelince sevk edilir.
// Yük sırası masanın tohumundan çıkar, herkese aynıdır. Her yerleştirme tek harfle yazılır; puan bu harflerden yeniden hesaplanır.
import { karma, bol } from './ortak.js';

export const EN = 7;
export const BOY = 12;
export const ESIK = 8;
export const MAL = ['Lastik', 'Akü', 'Bidon', 'Koli'];
export const VINC = 4;
export const ISTIF_SURE = 600; // bütün oyun için saniye
export const UZUNLUK = { 1: ['40 yük', 40], 2: ['70 yük', 70], 3: ['100 yük', 100] };
/** Yük biçimleri: kutuların [x, y] yerleri (y aşağı doğru). */
const BICIM = [[[0, 0]], [[0, 0], [1, 0]], [[0, 0], [1, 0], [2, 0]], [[0, 0], [0, 1], [1, 1]], [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1]]];
const TORBA = [0, 1, 1, 1, 2, 2, 2, 3, 3, 3, 3, 4];
/** n. yük: {b: biçim, m: mal}. Her 14 yükte bir vinç gelir. */
export function yuk(tohum, n) { if (n % 14 === 13) return { b: 0, m: VINC }; const k = Math.floor(karma(`${tohum}#yuk${n}`) / 64); return { b: TORBA[k % TORBA.length], m: Math.floor(k / 97) % MAL.length }; }
/** Biçimin d kez sağa döndürülmüş kutuları; sol üst köşe 0,0'a çekilir. */
export function kutular(b, d) {
  let l = BICIM[b]; for (let i = 0; i < d % 4; i++) l = l.map(([x, y]) => [-y, x]); const ax = Math.min(...l.map(([x]) => x)); const ay = Math.min(...l.map(([, y]) => y)); return l.map(([x, y]) => [x - ax, y - ay]);
}
export const genislik = (l) => Math.max(...l.map(([x]) => x)) + 1;
export const yukseklik = (l) => Math.max(...l.map(([, y]) => y)) + 1;
export const bosKasa = () => Array.from({ length: EN }, () => []); // her sütun alttan yukarı: mal numaraları
const harf = 'ABCDEFGHIJKLMNOPQRSTUVWXYZab';
export const kodla = (x, d) => harf[x * 4 + d];
export const coz = (c) => { const n = harf.indexOf(c); return n < 0 ? null : [Math.floor(n / 4), n % 4]; };

/** Yük x sütununa yukarıdan bırakılırsa alt kenarının duracağı kat (0 zemin). Boşlukların üstünde durabilir. */
export function konma(kasa, l, x) { const h = yukseklik(l); return Math.max(0, ...l.map(([a, y]) => dolu(kasa[x + a]) - (h - 1 - y))); }
const dolu = (s) => { let h = s.length; while (h && s[h - 1] == null) h--; return h; };
function gruplar(kasa) {
  const g = []; const gor = new Set(); for (let x = 0; x < EN; x++) for (let y = 0; y < kasa[x].length; y++) {
    const m = kasa[x][y]; if (m == null || gor.has(x * 99 + y)) continue; const l = []; const k = [[x, y]]; gor.add(x * 99 + y);
    while (k.length) { const [a, b] = k.pop(); l.push([a, b]); for (const [c, d] of [[a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]]) if (kasa[c]?.[d] === m && !gor.has(c * 99 + d)) { gor.add(c * 99 + d); k.push([c, d]); } }
    if (l.length >= ESIK) g.push(l);
  } return g;
}
const sil = (kasa, l) => { for (const [x, y] of l) kasa[x][y] = null; return kasa.map((s) => s.filter((m) => m != null)); };

/**
 * Yükü yerleştirir: {kasa, puan, tasti, adim: [{kasa, giden, puan, kat}]}. Kasa taşarsa yük konmaz ve oyun biter.
 * Sevkten sonra üsttekiler iner; inince yeni sevk çıkarsa puan katlanır. Vinç, üstüne konduğu malın hepsini kaldırır.
 */
export function yerlestir(kasa0, { b, m }, x, d) {
  const l = kutular(b, d); if (x < 0 || x + genislik(l) > EN) throw new Error('Kasaya sığmıyor'); let kasa = kasa0.map((s) => [...s]); const t = konma(kasa, l, x); const h = yukseklik(l); const adim = []; let puan = 0;
  if (m === VINC) {
    const alt = t ? kasa[x][t - 1] : null; if (alt == null) return { kasa, puan: 0, tasti: false, adim, t };
    const giden = kasa.flatMap((s, a) => s.map((v, c) => (v === alt ? [a, c] : null)).filter(Boolean)); puan = giden.length * 5; adim.push({ kasa: kasa.map((s) => [...s]), giden, puan, kat: 1, vinc: true }); kasa = sil(kasa, giden);
  } else {
    if (t + h > BOY) return { kasa, puan: 0, tasti: true, adim, t };
    for (const [a, y] of l) { const s = kasa[x + a]; const k = t + (h - 1 - y); while (s.length <= k) s.push(null); s[k] = m; }
  }
  for (let kat = adim.length + 1; ; kat++) { const g = gruplar(kasa); if (!g.length) break; const giden = g.flat(); const p = g.reduce((q, y) => q + y.length * 10 + (y.length - ESIK) * 25, 0) * kat; puan += p; adim.push({ kasa: kasa.map((s) => [...s]), giden, puan: p, kat }); kasa = sil(kasa, giden); }
  return { kasa, puan, tasti: false, adim, t };
}

/** Tek oyuncunun durumu: {kasa, n, puan, bitti}. */
export const istifBasla = () => ({ kasa: bosKasa(), n: 0, puan: 0, bitti: false });
export function istifKoy(o, tohum, adet, c) {
  const v = coz(c); if (o.bitti || !v) throw new Error('Geçersiz yerleştirme'); const r = yerlestir(o.kasa, yuk(tohum, o.n), v[0], v[1]);
  o.kasa = r.kasa; o.puan += r.puan; o.n++; if (r.tasti || o.n >= adet) o.bitti = true; return r;
}

// ---------- Masa ----------
export function istifKur({ n, bahis, ek, tohum }) { return { oyun: 'istif', n, bahis, tohum, adet: UZUNLUK[ek][1], faz: 'oyna', sira: -1, aktif: Array(n).fill(true), oyuncu: Array.from({ length: n }, istifBasla), bitti: null }; }
/** y|kaçıncı yükten itibaren|harfler. Aynı paket iki kez gelirse sayılmaz. */
export function istifUygula(s, i, h) {
  const [k, bas, l] = h.split('|'); if (k !== 'y' || !/^[A-Za-b]+$/.test(l ?? '')) throw new Error('Geçersiz hamle'); const o = s.oyuncu[i]; if (Number(bas) !== o.n) return;
  for (const c of l) { if (o.bitti) break; istifKoy(o, s.tohum, s.adet, c); } bak(s);
}
const bak = (s) => { if (s.aktif.every((a, i) => !a || s.oyuncu[i].bitti)) istifBitir(s); };
export function istifBitir(s) { const v = s.aktif.map((a, i) => (a ? s.oyuncu[i].puan : -1)); const m = Math.max(...v); const kim = v.map((x, i) => (x === m ? i : -1)).filter((i) => i >= 0); s.bitti = { pay: bol(s.n * s.bahis, kim, s.n), kazanan: kim, neden: 'istif' }; }
export function istifDus(s, i) { s.aktif[i] = false; const l = s.aktif.map((a, j) => (a ? j : -1)).filter((j) => j >= 0); if (l.length === 1) s.bitti = { pay: bol(s.n * s.bahis, l, s.n), kazanan: l, neden: 'kalan' }; else bak(s); }
