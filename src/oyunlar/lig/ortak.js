// Garaj Ligi — küçük yardımcılar (saf). karma, Garaj'daki src/masa/ortak.js ile aynıdır; birleştirirken o kullanılacak.

/** Metinden 53 bitlik karma (cyrb53). */
export function karma(metin) {
  let a = 0xdeadbeef; let b = 0x41c6ce57;
  for (let i = 0; i < metin.length; i++) { const c = metin.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return 4294967296 * (2097151 & b) + (a >>> 0);
}
/** Aynı metinden her telefonda aynı sayıları veren zar: 0 ≤ x < 1. */
export function zar(metin) {
  let s = karma(metin) >>> 0;
  return () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export const kis = (x, a, b) => Math.max(a, Math.min(b, x));
export function karistir(l, r) { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
/** Ağırlıklı seçim. */
export function sec(l, agirlik, r) { const w = l.map(agirlik); let x = r() * w.reduce((a, b) => a + b, 0); for (let i = 0; i < l.length; i++) { x -= w[i]; if (x < 0) return l[i]; } return l.at(-1); }
