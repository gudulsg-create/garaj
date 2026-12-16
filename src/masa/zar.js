// Garaj — zar atma (2–10 kişi, saf). Herkes iki zar atar, toplamı en yüksek olan turu alır; eşit kalanlar yeniden atar.
// Zar, düğmeye basılan anın sunucu saatinden çıkar: önceden bilinmez, sonradan değişmez.
import { karma, bol } from './ortak.js';

export function zarKur({ n, bahis, ek, tohum }) { return { oyun: 'zar', n, bahis, tohum, turSayisi: ek, tur: 1, faz: 'at', sira: -1, aktif: Array(n).fill(true), atan: Array.from({ length: n }, (_, i) => i), zar: Array(n).fill(null), atis: 0, puan: Array(n).fill(0), gecmis: [], bitti: null }; }
export const zarBekleyen = (s) => s.atan.filter((i) => s.aktif[i] && !s.zar[i]);
export const toplami = (z) => z[0] + z[1];
const bitir = (s, kim, neden) => { s.bitti = { pay: bol(s.n * s.bahis, kim, s.n), kazanan: kim, neden }; };
/** Sıradaki herkes attıysa turu sonuçlandırır. */
function degerlendir(s) {
  const l = s.atan.filter((i) => s.aktif[i]); if (s.bitti || l.some((i) => !s.zar[i])) return; const m = Math.max(...l.map((i) => toplami(s.zar[i]))); const kim = l.filter((i) => toplami(s.zar[i]) === m);
  s.gecmis.push({ tur: s.tur, zar: s.zar.map((z, i) => (l.includes(i) ? z : null)), kim }); s.zar = Array(s.n).fill(null); s.atis++; if (kim.length > 1) { s.atan = kim; return; }
  s.puan[kim[0]]++; if (s.tur >= s.turSayisi) { const p = Math.max(...s.puan.filter((_, i) => s.aktif[i])); const b = s.puan.map((x, i) => (s.aktif[i] && x === p ? i : -1)).filter((i) => i >= 0); if (b.length === 1) { bitir(s, b, 'zar'); return; } s.atan = b; } else s.atan = s.aktif.map((a, i) => (a ? i : -1)).filter((i) => i >= 0); s.tur++;
}
export function zarUygula(s, i, h, deger, z) { if (h !== 'z' || !s.atan.includes(i) || s.zar[i]) throw new Error('Geçersiz hamle'); s.zar[i] = [0, 1].map((k) => 1 + (Math.floor(karma(`${k}#${s.tohum}|${z}|${s.atis}|${i}`) / 4096) % 6)); degerlendir(s); }
/** Süresi dolanın zarı onun yerine atılır. */
export function zarGec(s, i, z) { zarUygula(s, i, 'z', null, z); return false; }
export function zarDus(s, i) { if (!s.aktif[i]) return; s.aktif[i] = false; const l = s.aktif.map((a, k) => (a ? k : -1)).filter((k) => k >= 0); if (l.length === 1) { bitir(s, l, 'kalan'); return; } s.atan = s.atan.filter((k) => k !== i); if (!s.atan.length) s.atan = l; degerlendir(s); }
