// Garaj — kelime oyunlarının ortak sözlüğü (saf). Liste ilk kullanımda açılır.
import { SIKI } from './kelimeler.js';
import { karma } from './ortak.js';

const acik = {};
/** n harfli bütün kelimeler (küçük harf). */
export function kelimeler(n) {
  if (acik[n]) return acik[n]; const l = []; const s = SIKI[n] ?? ''; let once = '';
  for (let i = 0; i < s.length;) { const k = Number(s[i]); once = once.slice(0, k) + s.slice(i + 1, i + 1 + n - k); i += 1 + n - k; l.push(once); }
  return (acik[n] = l);
}
const kume = {};
export const kelimeMi = (k) => (kume[k.length] ??= new Set(kelimeler(k.length))).has(k);
export const buyuk = (k) => k.toLocaleUpperCase('tr');
export const kucuk = (k) => k.toLocaleLowerCase('tr');
export const HARFLER = 'abcçdefgğhıijklmnoöprsştuüvyz';
/** Tohumdan sayı üreteci: r(n) → 0..n-1 */
export const uretec = (tohum) => { let i = 0; return (n) => Math.floor(karma(`${tohum}#${i++}`) / 4096) % n; };
export const karisik = (l, r) => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = r(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
