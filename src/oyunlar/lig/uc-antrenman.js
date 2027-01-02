// Garaj Ligi — günde üç antrenman (saf): saatleri menajer seçer, saatinde girmeyen o antrenmanın etkisini alamaz. Menajersiz kulüpler günde bir kez oto çalışır.
// Süren sezonda oynanmış maçlar değişmesin diye ANT_GUN'den önce işlemez. Gün 8, 3 Ocak 2027 20.30'da açılır, maçı 4 Ocak 20.30'dadır. ANT_ ile başlayan sayılar yayından sonra değiştirilmez.
import { kis } from './ortak.js';
import { ANTRENMAN } from './antrenman.js';

export const ANT_GUN = 8;
/** Bir antrenmanın, eski tek antrenmana göre etkisi: üçüne giren 1,2 katını alır. */
export const ANT_PAY = 0.4;
/** Saat seçmeyen menajerin saatleri. */
export const ANT_ILK = [10, 14, 18];
/** Antrenman, saatinden başlayarak bu kadar saat açık kalır. */
export const ANT_ACIK = 1;
const ANT_ARA = 3; const ANT_BAS = 8; const ANT_SON = 18; const ANT_SAAT = 3600_000;
/** Gün 20.30'da açılır; bu kadar saat sonra gece yarısıdır. */
const GECE_YARISI = 3.5;
/** O günün saatleri bu saate kadar seçilir; ilk antrenman bundan önce olamaz. Veritabanı kuralı da aynı anı denetler. */
const SECIM_SON = GECE_YARISI + ANT_BAS;
/** L: {no, ac: günün açılış saati}. Saatsiz provada ve tek kişilik ligde günde bir antrenman sürer. */
export const antrenmanli = (L, g) => !!L?.ac && g >= antGunu(L);
const antGunu = (L) => ((L.no ?? 1) === 1 ? ANT_GUN : 0);
/** "10,14,18" → [10, 14, 18]; kurala uymayan kayıt null. */
export function saatOku(x) { if (typeof x !== 'string' || !/^[1-9]\d?,\d\d,\d\d$/.test(x)) return null; const l = x.split(',').map(Number); return l[0] >= ANT_BAS && l[2] <= ANT_SON && l[1] - l[0] >= ANT_ARA && l[2] - l[1] >= ANT_ARA ? l : null; }
/** Üyenin g. gündeki saatleri: kayıt {gN: '10,14,18'}, N. günden başlayarak geçerlidir. */
export function saatleri(kayit, g) { let en = -1; let l = ANT_ILK; for (const [y, x] of Object.entries(kayit ?? {})) { const n = Number(y.slice(1)); const o = saatOku(x); if (o && n <= g && n > en) { en = n; l = o; } } return [...l]; }
/** i. antrenmanın seçilebilecek saatleri. */
export const saatSecenek = (i) => Array.from({ length: ANT_SON - ANT_BAS - 2 * ANT_ARA + 1 }, (_, n) => ANT_BAS + i * ANT_ARA + n);
/** i. saat değişince ötekiler, arada üç saat kalacak kadar kayar. */
export function saatDuzelt(l, i) { const y = [...l]; for (let n = i + 1; n < 3; n++) y[n] = Math.max(y[n], y[n - 1] + ANT_ARA); for (let n = i - 1; n >= 0; n--) y[n] = Math.min(y[n], y[n + 1] - ANT_ARA); return y; }
/** Saatin o günkü anı; a: günün açılışı. */
const saatAni = (a, h) => a + (GECE_YARISI + h) * ANT_SAAT;
const gecerli = (x, a, h) => !!x && Object.hasOwn(ANTRENMAN, x.c) && x.z >= saatAni(a, h) && x.z < saatAni(a, h + ANT_ACIK);
/** Üyenin o gün girdiği antrenmanların çalışmaları. kayit: {s1: {c, z}, s2, s3} */
export const yoklama = (kayit, saat, a) => saat.flatMap((h, i) => { const x = kayit?.[`s${i + 1}`]; return gecerli(x, a, h) ? [x.c] : []; });
/** L'deki kayıtlardan üyenin o günkü yoklaması. */
export const gunYoklamasi = (L, g, u) => yoklama(L.antrenman?.[g]?.[u], saatleri(L.saat?.[u], g), L.ac(g));
/** Sezon hesabının saklama anahtarına giren kısım: o günü etkileyen kayıtlar. */
export const antAnahtari = (L, g) => (antrenmanli(L, g) ? [L.antrenman?.[g] ?? 0, L.sira.map((u) => saatleri(L.saat?.[u], g))] : 0);
const yuvar = (x) => Math.round(x * 1000) / 1000;
/** Yapılan antrenmanların toplam etkisi. */
export function antrenmanToplami(l) { const t = { huc: 0, sav: 0, orta: 0, kond: 0, risk: 1 }; for (const c of l) { const x = ANTRENMAN[c]; for (const y of ['huc', 'sav', 'orta', 'kond']) t[y] = yuvar(t[y] + x[y] * ANT_PAY); t.risk = yuvar(t.risk * (1 + (x.risk - 1) * ANT_PAY)); } return t; }
/** Antrenmanları yaptırır: kondisyonu yerinde değiştirir, maçtaki etkiyi döner. Hiçbirine girilmediyse ikisi de değişmez. */
export function antrenmanlarYap(durum, l) { const { kond, ...e } = antrenmanToplami(l); if (kond) for (const d of durum) if (!d.gitti && !d.sakat) d.kond = Math.round(kis(d.kond + kond, 30, 100) * 10) / 10; return e; }
/**
 * Ekranın gösterdiği durum; lig saatsizse null. basliyor: üç antrenman henüz başlamadı. hedef: şimdi seçilen saatlerin geçerli olacağı gün, saatler: o gün için seçili olanlar.
 * l: [{n, saat, bas, bit, d: 'bekliyor' | 'acik' | 'yapildi' | 'kacti', c?}]
 */
export function antrenmanDurumu(L, u, g, simdi) {
  if (!L?.ac) return null; const a = L.ac(g); const hedef = Math.max(antGunu(L), simdi < a + SECIM_SON * ANT_SAAT ? g : g + 1); const ortak = { hedef, hedefAn: saatAni(L.ac(hedef), 12), saatler: saatleri(L.saat?.[u], hedef) };
  if (!antrenmanli(L, g)) return { basliyor: true, l: [], yapilan: [], ...ortak }; const kayit = L.antrenman?.[g]?.[u];
  const l = saatleri(L.saat?.[u], g).map((saat, i) => { const bas = saatAni(a, saat); const bit = saatAni(a, saat + ANT_ACIK); const x = kayit?.[`s${i + 1}`]; const var_ = gecerli(x, a, saat); return { n: i + 1, saat, bas, bit, d: var_ ? 'yapildi' : simdi < bas ? 'bekliyor' : simdi < bit ? 'acik' : 'kacti', ...(var_ ? { c: x.c } : {}) }; });
  return { basliyor: false, l, yapilan: l.filter((x) => x.c).map((x) => x.c), ...ortak };
}
/** Bildirim sunucusuna giden plan: {plan: [{z: o günün gece yarısı, h: saatler}], son: sezonun bitişi}. */
export function antrenmanPlani(L, u, g, son) { const ilk = Math.max(g, antGunu(L)); const gunler = Object.keys(L.saat?.[u] ?? {}).map((x) => Number(x.slice(1))).filter((n) => n > ilk && saatOku(L.saat[u][`g${n}`])).sort((x, y) => x - y); return { plan: [ilk, ...gunler].map((n) => ({ z: saatAni(L.ac(n), 0), h: saatleri(L.saat?.[u], n) })), son: L.ac(son) }; }
