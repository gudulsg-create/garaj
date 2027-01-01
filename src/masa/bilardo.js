// Garaj — Bilardo (2 kişi, saf): 8 top ve 3 top kuralları. Hareket bilardo-fizik.js'tedir, hamle kaydından yeniden oynatılır.
import { bol } from './ortak.js';
import { EN, BOY, R, MUTFAK, NOKTA, DIZILIS3, dizilis8, vurus } from './bilardo-fizik.js';

/** Masa kaydındaki sayı: 1 = 8 top; 5 ve 10 = 3 topun hedef sayısı. */
export const SEKIZ = 1;
const grubu = (n) => (n > 0 && n < 8 ? 0 : n > 8 ? 1 : null);
export function bilardoKur({ ilk, bahis, ek, tohum }) {
  const sekiz = ek === SEKIZ; return { oyun: 'bilardo', n: 2, bahis, tur: sekiz ? 8 : 3, hedef: sekiz ? 0 : ek, faz: 'oyna', sira: ilk, aktif: [true, true], kacirdi: [0, 0], skor: [0, 0], grup: [null, null], yer: sekiz ? dizilis8(tohum) : DIZILIS3.map((x) => [...x]), acilis: sekiz, elde: sekiz ? 'mutfak' : null, atis: 0, son: null, bitti: null };
}
/** Oyuncunun vurduğu top. */
export const beyazi = (s, o) => (s.tur === 3 ? o : 0);
/** Oyuncunun masada kalan topları (8 hariç); grup belli değilse null. */
export const kalanlar = (s, o) => (s.grup[o] === null ? null : s.yer.flatMap((p, i) => (p && grubu(i) === s.grup[o] ? [i] : [])));
/** Şu an önce değilmesi gereken toplar. */
export const hedefler = (s, o) => { if (s.tur === 3) return [0, 1, 2].filter((i) => i !== o); const k = kalanlar(s, o); if (k) return k.length ? k : [8]; return s.yer.flatMap((p, i) => (p && i && (i !== 8 || s.acilis) ? [i] : [])); };
/** Eldeki beyaz (x, y)'ye konabilir mi? */
export function konur(s, x, y) { if (!(x >= R && x <= EN - R && y >= R && y <= BOY - R) || (s.elde === 'mutfak' && y < MUTFAK)) return false; return s.yer.every((p, i) => { if (!p || !i) return true; const a = p[0] - x; const b = p[1] - y; return a * a + b * b >= 4 * R * R; }); }
/** Boş bir nokta: istenen yer doluysa masanın gerisine doğru ilk boş yer. */
function bosYer(yer, k, [x, y]) { const olur = (a, b) => yer.every((p, i) => { if (!p || i === k) return true; const u = p[0] - a; const v = p[1] - b; return u * u + v * v >= 4 * R * R + 0.01; }); for (const yon of [-1, 1]) for (let b = y; b >= R && b <= BOY - R; b += yon * 0.5) if (olur(x, b)) return [x, b]; return [x, y]; }
const bitir = (s, kim, neden) => { s.sira = -1; s.elde = null; s.bitti = { pay: bol(2 * s.bahis, [kim], 2), kazanan: [kim], neden }; };

/** v|dx|dy|güç|efe x|efe y ve beyaz eldeyse |x|y (yüzde bir cm). Hepsi tam sayı. */
export function bilardoUygula(s, o, h) {
  const l = h.split('|'); const [dx, dy, g, ex, ey, bx, by] = l.slice(1).map(Number); if (s.sira !== o) throw new Error('Sıra onda değil');
  const tasi = l.length === 8; if (l[0] !== 'v' || (!tasi && l.length !== 6) || l.slice(1).some((x) => !/^-?\d{1,5}$/.test(x)) || (dx === 0 && dy === 0) || Math.abs(dx) > 20000 || Math.abs(dy) > 20000 || g < 1 || g > 100 || ex * ex + ey * ey > 100) throw new Error('Geçersiz vuruş');
  if (tasi) { if (!s.elde) throw new Error('Beyaz elinde değil'); if (!konur(s, bx / 100, by / 100)) throw new Error('Beyaz oraya konamaz, yer uygun değil'); s.yer[0] = [bx / 100, by / 100]; }
  const i = beyazi(s, o); const once = { yer: s.yer.map((p) => p && [...p]), skor: [...s.skor], grup: [...s.grup] }; const gecerli = hedefler(s, o); const kalan = kalanlar(s, o); const f = vurus(s.yer, { i, dx, dy, g, ex, ey, acilis: s.acilis }, s.tur === 8); while (!f.dur) f.adimla();
  s.kacirdi[o] = 0; s.atis++; s.yer = f.yer; const son = { ...once, o, i, dx, dy, g, ex, ey, n: s.atis, ilk: f.ilk, giren: f.giren, faul: null, sayi: false, acilis: s.acilis, sonuc: 'bos' }; s.son = son;
  if (s.tur === 3) { if (f.degen.length === 2) { son.sayi = true; son.sonuc = 'sayi'; s.skor[o]++; if (s.skor[o] >= s.hedef) bitir(s, o, 'sayi'); } else s.sira = 1 - o; return; }
  const acilis = s.acilis; s.acilis = false; s.elde = null; const beyaz = f.giren.includes(0); const giren = f.giren.filter((x) => x && x !== 8);
  son.faul = beyaz ? 'beyaz' : f.ilk === null ? 'iska' : !gecerli.includes(f.ilk) ? 'yanlis' : !f.giren.length && !f.bant ? 'bant' : null;
  if (f.giren.includes(8)) { if (acilis) { s.yer[8] = bosYer(s.yer, 8, NOKTA); son.dondu = true; } else { const erken = !kalan || kalan.length > 0; son.sonuc = erken || son.faul ? 'kayip' : 'sekiz'; bitir(s, erken || son.faul ? 1 - o : o, erken ? 'erkensekiz' : son.faul ? 'sekizfaul' : 'sekiz'); return; } }
  if (beyaz) s.yer[0] = bosYer(s.yer, 0, [EN / 2, MUTFAK]);
  if (son.faul) { son.sonuc = 'faul'; s.elde = 'her'; s.sira = 1 - o; return; }
  if (acilis) { if (giren.length) son.sonuc = 'girdi'; else s.sira = 1 - o; return; }
  if (s.grup[o] === null && giren.length) { const k = grubu(giren[0]); s.grup[o] = k; s.grup[1 - o] = 1 - k; son.secti = k; }
  if (giren.some((x) => grubu(x) === s.grup[o])) son.sonuc = 'girdi'; else s.sira = 1 - o;
}
/** Son vuruşun ekranda oynama süresi (ms): ıstakanın gidip gelmesi ve topların durması. */
export const ISTAKA_MS = 420;
export function vurusSuresi(son, tur) { const f = vurus(son.yer, son, tur === 8); while (!f.dur) f.adimla(); return ISTAKA_MS + Math.round((f.n * 1000) / 300) + 500; }
export const BILARDO_KACIRMA = 3;
/** Süresi dolanın sırası geçer; üst üste üçüncüde maçı bırakmış sayılır (true). */
export function bilardoGec(s, o) { s.kacirdi[o]++; if (s.kacirdi[o] >= BILARDO_KACIRMA) { bilardoDus(s, o); return true; } s.sira = 1 - o; if (s.tur === 8 && !s.acilis) s.elde = 'her'; return false; }
export function bilardoDus(s, o) { if (!s.aktif[o]) return; s.aktif[o] = false; bitir(s, 1 - o, 'kalan'); }
