// Garaj Ligi — fırsat transferleri (saf): her gün boştaki 2 oyuncu açık artırmaya çıkar. Transfer dönemi kapalıyken de sürer; o günün maçından önce kapanır, oyuncu en yüksek teklifi verene gider.
// s.firsat: {an, l: [{k, i, alici, p, teklif: [[kulüp, fiyat]]}]}, s.firsatDun: dünkü sonuçlar [{k, i, alici, p}].
import { KULUPLER, LIG_N, SERBEST, gencYeri } from './kadro.js';
import { deger, kadrosu, kulupGucu, verebilir, tasi, bosKasa, bagli, kadroSinir, transferHakki, HAK_YOK } from './transfer.js';
import { zar, karistir } from './ortak.js';

export const GUNLUK = 2;
/** Grup sezonunda artırma iki saatte bir kapanır ve yeni oyuncular gelir; bir maç günü 12 dilimdir. İlk sezonda 29 Aralık'ta açılan günden beri geçerlidir, önceki günler günde bir kapanır. */
export const FIRSAT_ARA = 2 * 3600_000;
export const FIRSAT_GUN = 3;
const TUR = 12; const GEC = 20;
export const firsatTurlu = (no, g) => no > 1 || g >= FIRSAT_GUN;
/** Günün açılışından bu yana kaçıncı dilimdeyiz? (0–11) */
export const firsatTur = (ac, simdi) => Math.max(0, Math.min(TUR - 1, Math.floor((simdi - ac) / FIRSAT_ARA)));
export const SON_TUR = TUR - 1;
const SON_GUN = (LIG_N - 1) * 2;
const yuvar = (x) => Math.round(x * 10) / 10;
const anahtar = (s, tur = s.firsat?.tur ?? 0) => `${s.tohum}|${s.hafta}|${s.kg ?? 0}${tur ? `|${tur}` : ''}`;
const oyuncu = (x) => KULUPLER[x.k].oyuncular[x.i];
/** Verilebilecek en düşük teklif: ilk teklifte değerinin %70'i, sonra en az %5 fazlası. */
export const enAz = (x) => (x.alici === null ? Math.max(0.1, yuvar(deger(oyuncu(x)) * 0.7)) : yuvar(x.p + Math.max(0.1, x.p * 0.05)));
export const firsatBul = (s, k, i) => s.firsat?.l.find((x) => x.k === k && x.i === i) ?? null;

/** Gün içi dilimlerde bot kadrosu ancak bu kadar büyür (sezon başında 28, sonunda 32): günde 12 artırma olunca botlar eskisinden hızlı güçlenmez. */
const botKadro = (s) => Math.min(kadroSinir(), 28 + gencYeri() + Math.floor((s.hafta + (s.kg ?? 0)) / 11));
/** Bot kulübün bu oyuncu için bugünkü üst sınırı; ilgilenmiyorsa 0. */
function botSinir(s, b, x) {
  const o = oyuncu(x); const r = zar(`${anahtar(s)}|firsat|${b}|${x.k}|${x.i}`); if (r() < (s.firsat.tur ? 0.85 : 0.55) || transferHakki(s, b) < 1 || o.guc < kulupGucu(b) - 3 || kadrosu(b).length + bagli(s, b).n >= (s.firsat.tur ? botKadro(s) : kadroSinir())) return 0;
  return yuvar(Math.min(deger(o) * (0.7 + r() * 0.6), bosKasa(s, b) * 0.6));
}
const yaz = (x, alici, p) => { x.alici = alici; x.p = p; x.teklif.push([alici, p]); };
/** Botlar içinde sınırı yeten en istekli kulüp fiyatı bir adım yükseltir. */
function botYanit(s, x) {
  const insan = s.insan ?? [s.kulup]; const p = enAz(x); let en = null;
  for (let b = 0; b < LIG_N; b++) { if (insan.includes(b) || b === x.alici) continue; const n = botSinir(s, b, x); if (n >= p && (!en || n > en.n)) en = { b, n }; }
  if (en) yaz(x, en.b, p);
}
/** Günün artırmasını açar; açıksa dokunmaz. Boştaki oyuncular bitince Avrupa kulüplerinin gözden çıkardıkları gelir. */
export function firsatAc(s, tur = 0) {
  const an = anahtar(s, tur); if (s.firsat?.an === an) return; const dun = new Set([...(s.firsatDun ?? []).map((x) => `${x.k}|${x.i}`), ...(s.firsatGec ?? [])]); s.firsat = { an, l: [], ...(tur ? { tur } : {}) }; if (s.hafta >= SON_GUN) return;
  const sira = karistir(KULUPLER[SERBEST].oyuncular.map((o) => o.i), zar(`${s.tohum}|serbest`)).filter((i) => !KULUPLER[SERBEST].oyuncular[i].gitti && !dun.has(`${SERBEST}|${i}`)); const bas = (s.hafta + (s.kg ?? 0)) * GUNLUK;
  const l = tur ? karistir(sira, zar(`${an}|bos`)).slice(0, GUNLUK).map((i) => [SERBEST, i]) : Array.from({ length: Math.min(GUNLUK, sira.length) }, (_, n) => [SERBEST, sira[(bas + n) % sira.length]]);
  if (l.length < GUNLUK) l.push(...karistir(KULUPLER.flatMap((k, n) => (n < LIG_N || n === SERBEST ? [] : k.oyuncular.filter((o) => o.i < k.taban && !o.gitti && o.guc >= 71 && o.guc <= 78 && verebilir(n, o) && !dun.has(`${n}|${o.i}`)).map((o) => [n, o.i]))), zar(`${an}|serbest`)).slice(0, GUNLUK - l.length));
  s.firsat.l = l.map(([k, i]) => ({ k, i, alici: null, p: null, teklif: [] })); for (const x of s.firsat.l) botYanit(s, x);
}
/** Teklif neden olmaz? Olursa null. Önde olduğun teklifler kasandan ve kadrondan ayrılmış sayılır. */
export function firsatEngel(s, alici, k, i, p) {
  const x = firsatBul(s, k, i); if (!x) return 'Bu oyuncu artık artırmada değil.'; if (x.alici === alici) return 'En yüksek teklif zaten senin.'; if (!Number.isFinite(p) || p < enAz(x) || p > 500) return `En az ${enAz(x).toLocaleString('tr-TR')} Mn € vermelisin.`;
  if (transferHakki(s, alici) < 1) return HAK_YOK; if (bosKasa(s, alici) < p) return 'Kasandaki para yetmiyor.'; if (kadrosu(alici).length + bagli(s, alici).n >= kadroSinir()) return `Kadron dolu: en çok ${kadroSinir()} oyuncu.`; return null;
}
export function firsatTeklif(s, alici, k, i, ucret) { const p = yuvar(ucret); const e = firsatEngel(s, alici, k, i, p); if (e) return e; const x = firsatBul(s, k, i); yaz(x, alici, p); botYanit(s, x); return null; }
/** Kulübün bu oyuncuya verdiği bütün teklifleri siler. Öndeyse sıra, parası ve kadrosu hâlâ yeten bir önceki teklife döner. Olmazsa nedenini döner. */
export function firsatCek(s, k0, k, i) {
  const x = firsatBul(s, k, i); if (!x) return 'Bu oyuncu artık artırmada değil.'; if (!x.teklif.some(([b]) => b === k0)) return 'Bu oyuncuya teklifin yok.'; x.teklif = x.teklif.filter(([b]) => b !== k0); if (x.alici !== k0) return null;
  x.alici = null; x.p = null; while (x.teklif.length) { const [b, p] = x.teklif.at(-1); if (bosKasa(s, b) >= p && transferHakki(s, b) > 0 && kadrosu(b).length + bagli(s, b).n < kadroSinir()) { x.alici = b; x.p = p; break; } x.teklif.pop(); } return null;
}
/** Maçtan hemen önce: oyuncular en yüksek teklifi verene geçer. Teklif almayan boşta kalır, başka gün yine çıkabilir. */
export function firsatKapat(s) {
  if (!s.firsat?.tur || s.firsat.an !== anahtar(s)) firsatAc(s); const { l } = s.firsat; s.firsat = { an: s.firsat.an, l: [] }; for (const x of l) if (x.alici !== null) tasi(s, x.k, x.i, x.alici, x.p);
  s.firsatDun = l.map(({ k, i, alici, p }) => ({ k, i, alici, p }));
}
/** Saati gelen dilimleri sırayla kapatıp yenisini açar; her yeni dilimde ac çağrılır (otodaki menajerlerin teklifi). Biten artırmalar en yeniden eskiye s.firsatSon'da durur. */
export function firsatIlerle(s, tur, ac = () => {}) {
  if (s.firsat && !s.firsat.l.length && s.hafta >= SON_GUN) return;
  for (let t = (s.firsat?.tur ?? 0) + 1; t <= tur; t++) { firsatKapat(s); s.firsatGec = [...s.firsatDun.map((x) => `${x.k}|${x.i}`), ...(s.firsatGec ?? [])].slice(0, GEC); s.firsatSon = [...s.firsatDun, ...(s.firsatSon ?? [])].slice(0, 8); firsatAc(s, t); ac(s); }
}
