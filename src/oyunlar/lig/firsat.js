// Garaj Ligi — fırsat transferleri (saf): her gün boştaki 2 oyuncu açık artırmaya çıkar. Transfer dönemi kapalıyken de sürer; o günün maçından önce kapanır, oyuncu en yüksek teklifi verene gider.
// s.firsat: {an, l: [{k, i, alici, p, teklif: [[kulüp, fiyat]]}]}, s.firsatDun: dünkü sonuçlar [{k, i, alici, p}].
import { KULUPLER, LIG_N, SERBEST } from './kadro.js';
import { deger, kadrosu, kulupGucu, verebilir, tasi, bosKasa, bagli, KADRO_SINIR } from './transfer.js';
import { zar, karistir } from './ortak.js';

export const GUNLUK = 2;
const SON_GUN = (LIG_N - 1) * 2;
const yuvar = (x) => Math.round(x * 10) / 10;
const anahtar = (s) => `${s.tohum}|${s.hafta}|${s.kg ?? 0}`;
const oyuncu = (x) => KULUPLER[x.k].oyuncular[x.i];
/** Verilebilecek en düşük teklif: ilk teklifte değerinin %70'i, sonra en az %5 fazlası. */
export const enAz = (x) => (x.alici === null ? Math.max(0.1, yuvar(deger(oyuncu(x)) * 0.7)) : yuvar(x.p + Math.max(0.1, x.p * 0.05)));
export const firsatBul = (s, k, i) => s.firsat?.l.find((x) => x.k === k && x.i === i) ?? null;

/** Bot kulübün bu oyuncu için bugünkü üst sınırı; ilgilenmiyorsa 0. */
function botSinir(s, b, x) {
  const o = oyuncu(x); const r = zar(`${anahtar(s)}|firsat|${b}|${x.k}|${x.i}`); if (r() < 0.55 || o.guc < kulupGucu(b) - 3 || kadrosu(b).length + bagli(s, b).n >= KADRO_SINIR) return 0;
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
export function firsatAc(s) {
  const an = anahtar(s); if (s.firsat?.an === an) return; const dun = new Set((s.firsatDun ?? []).map((x) => `${x.k}|${x.i}`)); s.firsat = { an, l: [] }; if (s.hafta >= SON_GUN) return;
  const sira = karistir(KULUPLER[SERBEST].oyuncular.map((o) => o.i), zar(`${s.tohum}|serbest`)).filter((i) => !KULUPLER[SERBEST].oyuncular[i].gitti && !dun.has(`${SERBEST}|${i}`)); const bas = (s.hafta + (s.kg ?? 0)) * GUNLUK;
  const l = Array.from({ length: Math.min(GUNLUK, sira.length) }, (_, n) => [SERBEST, sira[(bas + n) % sira.length]]);
  if (l.length < GUNLUK) l.push(...karistir(KULUPLER.flatMap((k, n) => (n < LIG_N || n === SERBEST ? [] : k.oyuncular.filter((o) => o.i < k.taban && !o.gitti && o.guc >= 71 && o.guc <= 78 && verebilir(n, o) && !dun.has(`${n}|${o.i}`)).map((o) => [n, o.i]))), zar(`${an}|serbest`)).slice(0, GUNLUK - l.length));
  s.firsat.l = l.map(([k, i]) => ({ k, i, alici: null, p: null, teklif: [] })); for (const x of s.firsat.l) botYanit(s, x);
}
/** Teklif neden olmaz? Olursa null. Önde olduğun teklifler kasandan ve kadrondan ayrılmış sayılır. */
export function firsatEngel(s, alici, k, i, p) {
  const x = firsatBul(s, k, i); if (!x) return 'Bu oyuncu artık artırmada değil.'; if (x.alici === alici) return 'En yüksek teklif zaten senin.'; if (!Number.isFinite(p) || p < enAz(x) || p > 500) return `En az ${enAz(x).toLocaleString('tr-TR')} Mn € vermelisin.`;
  if (bosKasa(s, alici) < p) return 'Kasandaki para yetmiyor.'; if (kadrosu(alici).length + bagli(s, alici).n >= KADRO_SINIR) return `Kadron dolu: en çok ${KADRO_SINIR} oyuncu.`; return null;
}
export function firsatTeklif(s, alici, k, i, ucret) { const p = yuvar(ucret); const e = firsatEngel(s, alici, k, i, p); if (e) return e; const x = firsatBul(s, k, i); yaz(x, alici, p); botYanit(s, x); return null; }
/** Kulübün bu oyuncuya verdiği bütün teklifleri siler. Öndeyse sıra, parası ve kadrosu hâlâ yeten bir önceki teklife döner. Olmazsa nedenini döner. */
export function firsatCek(s, k0, k, i) {
  const x = firsatBul(s, k, i); if (!x) return 'Bu oyuncu artık artırmada değil.'; if (!x.teklif.some(([b]) => b === k0)) return 'Bu oyuncuya teklifin yok.'; x.teklif = x.teklif.filter(([b]) => b !== k0); if (x.alici !== k0) return null;
  x.alici = null; x.p = null; while (x.teklif.length) { const [b, p] = x.teklif.at(-1); if (bosKasa(s, b) >= p && kadrosu(b).length + bagli(s, b).n < KADRO_SINIR) { x.alici = b; x.p = p; break; } x.teklif.pop(); } return null;
}
/** Maçtan hemen önce: oyuncular en yüksek teklifi verene geçer. Teklif almayan boşta kalır, başka gün yine çıkabilir. */
export function firsatKapat(s) {
  firsatAc(s); const { l } = s.firsat; s.firsat = { an: s.firsat.an, l: [] }; for (const x of l) if (x.alici !== null) tasi(s, x.k, x.i, x.alici, x.p);
  s.firsatDun = l.map(({ k, i, alici, p }) => ({ k, i, alici, p }));
}
