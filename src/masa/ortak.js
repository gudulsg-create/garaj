// Garaj — oyunların ortak küçük yardımcıları.

/** Metinden 53 bitlik karma (cyrb53). */
export function karma(metin) {
  let a = 0xdeadbeef; let b = 0x41c6ce57;
  for (let i = 0; i < metin.length; i++) { const c = metin.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return 4294967296 * (2097151 & b) + (a >>> 0);
}

/** Ortadaki coini kazananlara böler; küsurat ilk sıradakilere gider. */
export function bol(top, kim, n) { const pay = Array(n).fill(0); kim.forEach((i, x) => { pay[i] = Math.floor(top / kim.length) + (x < top % kim.length ? 1 : 0); }); return pay; }
